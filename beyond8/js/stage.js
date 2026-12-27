/* 舞台の時間はセーブしない。配役と前後の姿から声・身ぶりを描く。 */
(function (root) {
  'use strict';
  const V=Valley, W=World, A=Art, G=Giant, TAU=Math.PI*2;
  const el=document.getElementById('view'), c=el.getContext('2d',{alpha:false});
  const clamp=x=>Math.max(0,Math.min(x,1)), smooth=x=>x*x*(3-2*x);
  const lerp=(a,b,t)=>a+(b-a)*t;
  let bg, name, g, w, actors={}, clock=0, t=0, last=0, dt=0, rate=1, reduce=false;
  let cue=null, halos=[], motes=[], talking='', focus='', idle=0, awakeAt=-10, walkOff=0;
  let narrow=[], flight=0, rain=0, welcome=0, cheer=-10;
  const tint={
    dusk:['#e58058',.14],stars:['#243255',.28],night:['#243255',.44],
    mist:['#536f94',.22],mill:['#547f83',.08],ford:['#445788',.22],flood:['#374881',.28],
    cottages:['#ee6b66',.14],windows:['#39326e',.34],clifftop:['#e97858',.14],duet:['#352473',.31]
  };
  let width=0, height=0, widthPx=0;
  const get=id=>W.get(w,id);
  const pos = id => {
    const a=actors[id];
    return id==='giant'?[g.x,g.y]:id==='river'?[a.x,a.y+27]:[a.x,a.y-a.h*.51];
  };
  function resize(){
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const d=Math.min(devicePixelRatio||1,2,2100/r.width);
    width=r.width; height=r.height;
    el.width=widthPx=Math.round(width*d); el.height=Math.round(height*d);
  }
  new ResizeObserver(resize).observe(el);
  const jobs=[];
  function wait(sec){return new Promise(done=>jobs.push({end:clock+sec,done}));}
  function speed(fast,still){rate=fast?2.35:1; reduce=still;}
  function actor(e) {
    const v=A.visOf(W.snap(e));
    return {v,x:e.x,y:e.y,scale:A.scaleOf(e),h:W.SPECIES[e.sp].h,seed:A.hash(e.x)*10,
      blink:0,next:clock+1+A.hash(e.x)*4,hop:-10,drop:0,mood:'',arms:0,owner:e.owner};
  }
  function sync(world) {
    const prior=w;
    w=V.copy(world);
    for(const e of w.ents) {
      if(!actors[e.id]||(!e.ghost&&prior&&W.get(prior,e.id)?.ghost)) actors[e.id]=actor(e);
      const a=actors[e.id];
      if(e.owner!==a.owner){
        a.from=a.x; a.owner=e.owner; a.move=clock;
        if(e.owner) a.thread=e.owner;
      }
    }
  }
  function place(world,asleep=false,entry=false) {
    actors={}; halos=[]; motes=[]; cue=null; focus=''; talking=''; idle=clock+3; walkOff=0;
    narrow=[];flight=0;welcome=clock;cheer=-10;rain=W.raining(world)?1:0;
    sync(world);
    const next=w.stage?V.stages[w.stage].bg:'title';
    if(next!==name) {
      name=next;
      bg=BG.paint(name,widthPx>1450?1.4:1);
    }
    g=G.make(); g.vis=actors.giant.v; g.lid=g.awake=asleep?0:1;
    g.mouth=asleep?'rest':'smile';g.mw=0.78; g.look=[get('me').x,405];
    if(!w.stage) Object.assign(g,{x:883,y:283,scale:1.02,blush:.82});
    const tone=tint[name];
    if(tone){g.amb=A.hex(tone[0]);g.ambK=tone[1];}
    if(entry) actors.me.x=32;
    for(const e of w.ents) {
      const a=actors[e.id]; a.h=W.SPECIES[e.sp].h*a.scale;
      if(e.a.sky) a.y=e.sy||204;
    }
    resize();
  }
  function cover() {
    place({stage:0,ents:[W.make('giant','giant',883,430),W.make('me','me',636,508),
      W.make('sheep','sheep',1065,508)]});
  }
  function spray(id,n,color,big=1) {
    if(reduce)return;
    const [x,y]=pos(id);
    for(let i=0;i<n;i++) {
      const theta=Math.random()*TAU, speed=(36+Math.random()*106)*big;
      motes.push({x,y,vx:Math.sin(theta)*speed,vy:-35-Math.cos(theta)*speed,born:clock,
        span:.56+Math.random()*.63,color,r:2+Math.random()*5});
    }
  }
  function drop(world) {
    sync(world); actors.rock.drop=clock; Sound.play('thud');
    actors.kid.hop=clock; actors.kid.mood='o'; g.look=[757,440];
    spray('rock',18,'#f8d097');
  }
  function wordCurve(id,amp=1) {
    const tune=Lang.WORDS[id].tune;
    let total=tune.reduce((a,v)=>a+v[1],0), start=0;
    const points=[];
    for(const [y,len] of tune){
      points.push([start/total,(5-y)*amp]);start+=len;
      points.push([(start-.16)/total,(5-y)*amp]);
    }
    return points;
  }
  function hand(id,point,i){
    const [x,y]=pos(id), h=g.hands[i];
    if(h.reach<.05){ h.x=g.x+h.side*310; h.y=380; }
    h.reachT=1; h.curlT=point?.05:.34; h.pointT=point?1:0;
    h.track=id; h.tx=x; h.ty=y-85;
  }
  function lower(){
    for(const h of g.hands){h.reachT=0;h.track='';}
  }
  function lightRing(id,span) { halos.push({id,born:clock,span}); }
  async function speak(event,world,display) {
    const {speaker,tokens,targets,kind}=event;
    const a=actors[speaker];
    const phrase=Lang.parse(tokens);
    // 作用前の世界だけを照合する。ヌ単独ではまだ前の輪を消さない。
    const showFilter=phrase.np.length>1&&(!phrase.err||phrase.err==='noPred');
    talking=speaker; focus=speaker; a.mood=''; g.mouth='rest';
    g.tiltT=pos(speaker)[0]<640?-.47:.47; g.browT=.47;
    const duration=tokens.length>5?.26:.34;
    for(let i=0;i<tokens.length;i++){
      const id=tokens[i], [x,y]=pos(speaker);
      if(showFilter){
        const p=Lang.parse(tokens.slice(0,i+1));
        if(!p.err&&!p.hasRa)narrow=W.match(w,p.np,speaker).map(e=>e.id);
      }
      display(i);
      g.ear=1;
      cue={id,x:x+(speaker==='me'?30:0),y:y-13,born:clock,span:duration};
      Sound.voice(id,speaker,Math.max(.135,duration/rate),{x});
      await wait(duration);
    }
    talking=''; cue=null; narrow=[]; g.tiltT=0;
    if(!g.awake) {
      g.awake=1; g.mouth='o';g.browT=1;awakeAt=clock;
      Sound.play('wake'); focus='me'; await wait(.92);
    }
    const others=targets.filter(o=>o.id!=='giant');
    focus=(others.find(q=>q.changed)||others[0]||{}).id||speaker;
    const look=kind==='look', act=kind==='act';
    if(look||act) {
      for(const q of targets)lightRing(q.id,look?1.65:1.28);
      const attended=act&&others.some(q=>q.changed)?others.filter(q=>q.changed):others;
      if(attended.length<=2) {
        attended.sort((u,v)=>pos(u.id)[0]-pos(v.id)[0]).forEach((q,i)=>{
          hand(q.id,look,attended.length===2?i:+(pos(q.id)[0]>640));
        });
      } else {
        g.hands.forEach(h=>{
          h.tx=640+h.side*94;h.ty=372;h.pointT=0;h.curlT=.36;h.reachT=1;
          h.x=640+h.side*292;h.y=374;
        });
        Sound.play('clap');
      }
      g.mouth=look?'smile':'o';
      await wait(.34);
      if(act){
        for(const h of g.hands) {h.press=1;h.curlT=.7;}
        sync(world);
        const first=targets.find(o=>o.changed);
        const p=first?.did[0];
        Sound.play(p?(p.neg?({sky:'land',light:'dark',big:'small',living:'sleep',fluffy:'shear',stone:'soft',water:'drop',mine:'unpick',sound:'nod',house:'thud'})[p.attr]:p.attr):'nod');
        for(const q of targets.filter(o=>o.changed)){
          const a=actors[q.id];a.hop=clock;a.mood='o';
          if(q.before.a.water&&!q.after.a.water)spray(q.id,20,'#b5f3ff',1.3);
          if(q.id==='sheep'&&q.after.a.living&&
            (q.before.a.water&&!q.after.a.water||!q.before.a.light&&q.after.a.light))Sound.play('bleat');
          spray(q.id,17,q.after.a.light?'#fff387':q.after.a.fluffy?'#fff7e7':'#ffd363');
        }
        if(targets.some(o=>o.cant)) {
          g.strainT=1;g.mouth='strain';Sound.play('rumble');await wait(.34);g.strainT=0;
        }
        await wait(.34);
        if(first) {
          const pal=actors.girl||actors.kid||actors.farmer||actors.me;
          pal.hop=clock; pal.mood=V.won(w)?'happy':'o';
        }
        g.mouth=first?'smile':'puzz';
      }else{
        Sound.play('nod');g.blush=1;
        if(w.stage===12&&speaker==='kid'&&targets.some(q=>q.id==='snail')&&targets.some(q=>q.id==='giant')){
          actors.snail.hop=clock;actors.snail.mood='happy';g.mouth='laugh';g.browT=.94;
          await wait(.51);
        }
        await wait(.37);
      }
      lower();
    } else {
      g.mouth='puzz';g.tiltT=1;g.browT=1;Sound.play('hm');await wait(.43);
      g.tiltT=-.48;await wait(.15);
    }
    g.browT=0;g.tiltT=0;focus='';idle=clock+1.6;g.look=pos(speaker);
    await wait(targets.some(q=>q.before.owner!==q.after.owner)?.53:.19);
  }
  async function wake(world) {
    sync(world); actors.granny.hop=clock;actors.granny.mood='o';focus='granny';g.mouth='o';
    Sound.play('wake');await wait(.72);
  }
  function settle(world,success=false){
    sync(world);
    if(success){
      cheer=clock;
      g.mouth='laugh';g.blush=1;g.browT=.4;g.look=pos('me');idle=clock+1;
      actors.me.hop=clock;actors.me.mood='happy';spray('me',24,'#ffdd64');
      Sound.play('wish');
    }
  }
  async function leave(){walkOff=clock;focus='me';await wait(1.01);}
  // 手を振る子をひもが引き上げる。旅立ちは実演後で、発言の作用には含めない。
  async function depart(){
    flight=clock;focus='kid';actors.kid.mood='happy';actors.kid.hop=clock;
    await wait(1.47);
    flight=0;focus='';g.look=pos('me');idle=clock+1.2;
  }
  // 大きな家や何人もの友をいっぺんに呼んだら、同じ高さの顔どうしが隠れないようにする。
  // 所有者の座標や判定は動かさず、立ち絵の間隔だけを広げる。
  function makeRoom(live){
    const me=get('me');
    const half=e=>W.SPECIES[e.sp].w*actors[e.id].scale*(W.SPECIES[e.sp].person?.70:.60)+5;
    for(const e of live)actors[e.id].mark=e.x;
    if(w.stage<13||!live.some(e=>e.owner==='me'))return;
    for(const air of [false,true]){
      let edge=me.x+(!!me.a.sky===air?half(me):0);
      const group=live.filter(e=>e.owner==='me'&&!!e.a.sky===air&&e.x>me.x).sort((a,b)=>a.x-b.x);
      for(const e of group){
        const r=half(e);
        const x=Math.min(1270-r,Math.max(e.x,edge+r));
        actors[e.id].mark=x;edge=x+r;
      }
    }
  }
  function updateActor(e){
    const a=actors[e.id], k=1-Math.exp(-dt*6.5);
    for(const key of W.ATTRS) a.v[key]=lerp(a.v[key],+e.a[key],k);
    a.v.mine=lerp(a.v.mine,+!!e.owner,k);
    a.scale=lerp(a.scale,A.scaleOf(e),k);
    if(e.id==='giant')return;
    const seat=!e.a.sky&&((w.stage===3&&e.id==='girl'&&V.won(w))||
      (w.stage===9&&e.id==='farmer'&&cheer>=0&&V.won(w)&&!get('rock').a.sky))&&W.canWalk(e);
    let x=seat?get('rock').x:(a.mark??e.x);
    if(e.id==='me' && walkOff) x+=smooth(clamp((clock-walkOff)/.9))*(1320-x);
    const dx=x-a.x;
    const moving=a.move?clamp((clock-a.move)/.78):1;
    if(moving<1)a.x=lerp(a.from,x,smooth(moving));
    else a.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*(walkOff?1980:265));
    a.seated=seat&&Math.abs(dx)<3;
    if(e.id==='farmer')a.tip=lerp(a.tip||0,+(a.seated||!!walkOff&&W.canWalk(e)),k);
    a.walk=!seat&&Math.abs(dx)>2;
    let hop=Math.max(0,1-(clock-a.hop)/.65);
    if(!hop)a.mood='';
    a.arms=lerp(a.arms,(a.mood==='happy'||talking===e.id&&e.id!=='me'||flight&&e.id==='kid')?1:0,k);
    const jump=Math.sin(Math.PI*hop);
    a.z=(w.stage===0?1.53:1.18)*(W.SPECIES[e.sp].person?1.13:1)*a.scale;
    if(e.sp==='rock')a.z*=.91;
    if(W.SPECIES[e.sp].fixed)a.z=1.13*Math.pow(a.scale,.57);
    a.h=W.SPECIES[e.sp].h*a.z;
    const air=e.sp==='river'?72:Math.max(a.h+(e.owner?29:18),e.sy||((e.x>400&&e.x<825)?175:222));
    const nest=seat?501-115*A.scaleOf(get('rock'))+a.z*9:e.y;
    a.y=lerp(seat?lerp(e.y,nest,clamp(1-Math.abs(dx)/171)):e.y,air,a.v.sky);
    if(w.stage===11&&walkOff&&e.id==='me'&&!e.a.sky&&Math.abs(a.x-860)<208){
      const cross=(a.x-652)/416;
      a.y-=Math.sin(cross*Math.PI)*(8+Math.abs(Math.sin(cross*Math.PI*4))*25);
    }
    if(flight&&(e.id==='hut'||e.id==='kid')){
      const sec=clock-flight,p=smooth(clamp((sec-.34)/1.1));
      a.x=x+1150*p;
      if(e.id==='kid')a.y=lerp(e.y,211,smooth(clamp(sec/.53)));
      a.y-=104*p; a.walk=false;
    }
    if(!reduce) {
      if(a.drop) a.y-=smooth(1-clamp((clock-a.drop)/.55))*425;
      a.y+=Math.sin(t*1.68+a.seed)*8*a.v.sky-jump*(seat?51:18);
      a.y-=Math.sin(Math.PI*moving)*69;
      if(a.v.sky>.45)a.x+=Math.sin(t*1.25+a.seed)*1.9;
    }
    if(a.next<clock){a.blink=1;a.next=clock+2+Math.random()*4;}
    a.blink=Math.max(0,a.blink-6*dt);
  }
  function ellipse(x,y,r,s,color){
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,r,s,0,0,TAU); c.fill();
  }
  function glow(x,y,r,alpha,col='255,194,72') {
    const k=c.createRadialGradient(x,y,1,x,y,r);
    k.addColorStop(0,'rgba('+col+','+alpha+')');k.addColorStop(1,'rgba('+col+',0)');
    c.fillStyle=k; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(x,y,r,color,rot=0) {
    c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=color;c.beginPath();
    for(let j=0;j<8;j++){
      const a=j*TAU/8, d=j%2?.28*r:r;
      c.lineTo(Math.sin(a)*d,Math.cos(a)*d*1.25);
    }c.fill();c.restore();
  }
  function sky(){
    if(w.stage===5||w.stage===6) {
      const s=w.stage===5;
      c.save();c.globalAlpha=s?.92-.7*Math.max(actors.cloud.v.light,actors.lantern.v.light):.55;
      for(let j=0;j<(s?165:48);j++){
        const x=A.hash(j+40)*1280,y=A.hash(j+170)*310;
        const r=(1+Math.sin(t*1.3+j)*.43)*(1+A.hash(j+30)*1.7);
        if(j%7===2)star(x,y,r*1.65,'#ffefb0');else ellipse(x,y,r*.73,r*.73,'#fffae3');
      }
      if(s){
        const stars=[[116,130],[176,150],[246,138],[294,98],[310,55],[349,112],[388,142],[310,162],[217,180],[116,130]];
        c.beginPath();
        for(const [x,y] of stars){c.lineTo(x,y);}
        c.strokeStyle='#fad89682';c.lineWidth=2;c.stroke();
        for(const [x,y] of stars){glow(x,y,20,.42);star(x,y,5+Math.sin(x+t),'#fff5b6');}
      }c.restore();
    }
    if(!reduce&&clock-awakeAt<2)for(let j=0;j<7;j++){
      const p=clock-awakeAt,x=520+j*34+(j-3)*44*p,y=100+35*Math.sin(j)-p*104;
      c.beginPath();c.moveTo(x-10,y-7*Math.sin(t*17+j));c.quadraticCurveTo(x-5,y-5,x,y+2);
      c.quadraticCurveTo(x+4,y-6,x+9,y-7*Math.sin(t*17+j));c.strokeStyle='#274952';c.lineWidth=3;c.stroke();
    }
  }
  function road() {
    if(w.stage===4||w.stage===5){
      const lit=W.lit(w,1060,494,0);
      if(lit) glow(1060,425,148,.41);
      c.lineWidth=8;c.strokeStyle='#643b39';c.beginPath();c.moveTo(1060,494);c.lineTo(1060,339);c.stroke();
      ellipse(1060,337,8,9,'#f5cb75');
      c.beginPath();c.moveTo(1060,348); c.bezierCurveTo(1094,337,1110,362,1156,347+Math.sin(t*3)*8);
      c.lineTo(1135,377);c.lineTo(1155,407);c.quadraticCurveTo(1104,392,1060,404);
      c.fillStyle=lit?'#ff7941':'#924754';c.fill();star(1094,373,12,lit?'#fff6ad':'#c28e74');
    }
    if(w.stage===6) {
      for(let x=420;x<800;x+=8){
        const illuminated=W.lit(w,x,494,0);
        c.fillStyle=illuminated?'#fedc81':'#222947';
        c.fillRect(x,514,8.5,4);
      }
      for(let i=0;i<=8;i++){
        const x=420+i*47,y=511+Math.sin(i*3.65)*4,lit=W.lit(w,x,494,0);
        if(lit)glow(x,y,47,.37);
        ellipse(x,y,20,7,lit?'#ffda8b':'#4d6586');
        ellipse(x,y-2,18,5,lit?'#fff2b1':'#89a5b7');
      }
      const gr=get('granny');
      if(V.pillow(w))glow(gr.x,gr.y-20,93,.69);
      // 自分が光ると、灯りを連れていける。今の敷石の明暗は書き換えない。
      if(get('me').a.light&&V.won(w)) {
        const step=actors.me.x;
        glow(step,497,84,.66);
        c.save();
        for(let i=0;i<9;i++){
          const x=step+28+i*55,y=487+(i%2)*6;
          c.globalAlpha=.56+.41*Math.cos(i*.64-t*3);
          ellipse(x,y,8,4,'#fffab8');ellipse(x-11,y+1,3,3,'#ffd471');
        }
        c.restore();
      }
    }
  }
  function threads(live){
    for(const e of live){
      const a=actors[e.id],owner=e.owner||a.thread;
      if(!owner||a.v.mine<.03||get(owner).ghost)continue;
      const head=actors[owner],d=Math.sign(a.x-head.x);
      const x=head.x+d*21*head.z,y=head.y-(27+head.arms*20)*head.z;
      const [tx,ty]=A.P[e.sp].top;
      const endX=a.x+tx*a.z,endY=a.y+(ty-(A.P[e.sp].person||e.sp==='bird'?14:3))*a.z;
      const bend=Math.abs(x-endX)*.26+8*Math.sin(t*2);
      const path=u=>[lerp(x,endX,u)-d*4*u*(1-u)*bend,lerp(y,endY,u)+u*(1-u)*bend*1.45];
      const color=A.ownerColor(owner);
      c.save();c.globalAlpha*=a.v.mine;c.lineCap='round';
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+endX)/2-d*2*bend,(y+endY)/2+bend*.725,endX,endY);
      c.strokeStyle='#ffedb6';c.lineWidth=7;c.stroke();
      c.strokeStyle=color;c.lineWidth=4;c.stroke();
      star(...path((t*.52)%1),7,'#fff8b2');
      c.restore();
    }
  }
  function downpour(){
    if(rain<.02)return;
    c.save();c.globalAlpha=rain;
    // 空の水源から落ちる長い雨脚は各対象側で描く。地上にも風に流される小雨を重ねる。
    for(let p=0;p<2;p++){
      c.lineWidth=1.7+p;c.strokeStyle=p?'#ccf2ff75':'#dbf3ff53';c.beginPath();
      for(let i=p;i<97;i+=2){
        const y=(t*(440+108*p)+A.hash(i)*658)%658-54;
        const x=1320*A.hash(121+i)-y*.17;
        c.moveTo(x,y);c.lineTo(x-2-p,y+11+p*5);
      }
      c.stroke();
    }
    for(let i=0;i<19;i++){
      const u=(t*1.35+A.hash(i+26))%1;
      const x=A.hash(i+11)*1280,y=466+A.hash(i+41)*71;
      c.strokeStyle=A.css([191,239,255],(1-u)*.91); c.lineWidth=1.7;
      c.beginPath(); c.ellipse(x,y,14*u,4*u,0,0,TAU);c.stroke();
    }
    c.restore();
  }
  function drawActor(e) {
    const a=actors[e.id], [x,y]=pos(e.id), {z,v}=a;
    const dir=focus&&focus!==e.id?Math.sign(pos(focus)[0]-x):Math.sign(g.x-x);
    c.save();
    c.translate(a.x,a.y);
    if(a.walk&&e.id==='me') c.rotate(.065);
    c.scale(z,z);
    const r=actors.river, flow=r?r.v.water*(1-r.v.sky):0;
    A.draw(c,e.sp,v,t,{seed:a.seed,blink:a.blink,walk:a.walk&&v.sky<.5,owner:e.owner||a.thread,
      arms:a.arms,seated:a.seated,tip:a.tip,talk:talking===e.id?1:0,look:dir,horn:talking==='me'?1:0,
      flood:rain,flow:flow*(1-v.sky),sub:rain*flow*clamp(1-Math.max(0,a.scale-1)*2)*(1-v.sky),
      tail:Math.max(0,(743-a.y)/z-84),baggage:w.stage===12?clamp((a.scale-1)*2):0,
      mood:a.mood,ground:Math.max(0,(e.y-a.y)/z),tilt:a.mood==='o'?.12:0});
    c.restore();
    if(a.mood==='o'&&e.a.living&&!reduce){
      c.save();c.font='bold 34px Georgia';c.lineWidth=5;c.strokeStyle='#80392e';
      const yy=y-a.h*.55-6;
      c.strokeText('!',x+16,yy);c.fillStyle='#fffad6';c.fillText('!',x+16,yy);c.restore();
    }
    if(e.id==='granny'&&!e.a.living) {
      c.fillStyle='#ebf6ff';c.font='bold 23px Georgia';
      c.fillText('z',x+49,y-25+Math.cos(t)*5);c.fillText('Z',x+68,y-44+Math.sin(t)*6);
    }
  }
  function circle(id,age,filter=false){
    const [x,y]=pos(id), e=get(id), a=actors[id], giant=id==='giant';
    const ex=reduce?0:Math.sin(age*3)*13;
    const rx=giant?214:Math.max(47,W.SPECIES[e.sp].w*.56*a.z)+ex;
    const ry=giant?175:Math.max(35,(id==='river'?58:a.h*.65))+ex;
    c.save();
    c.globalAlpha=clamp((1-age)*3);
    c.setLineDash(filter?[5,6]:[12,9]); c.lineDashOffset=-age*40;
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
    c.strokeStyle='#5f403457';c.lineWidth=7;c.stroke();
    c.strokeStyle=filter?'#99ffed':'#fff8af';c.lineWidth=4;c.stroke();
    star(x,Math.max(12,y-ry-12),11,filter?'#b3ffee':'#ffcd53');
    c.restore();
  }
  function effects(){
    halos=halos.filter(h=>clock-h.born<h.span);
    for(const id of narrow)circle(id,0,true);
    for(const h of halos)circle(h.id,(clock-h.born)/h.span);
    motes=motes.filter(m=>clock<m.born+m.span);
    for(const m of motes){
      const d=clock-m.born;
      star(m.x+m.vx*d,m.y+m.vy*d+60*d*d,m.r*(1-d/m.span),m.color,d*3);
    }
    if(cue){
      const {x,y,born,span,id}=cue,p=clamp((clock-born)/span), side=Math.sign(x-g.x);
      const path=u=>[lerp(x,g.x+side*205,u),lerp(y,g.y,u)-Math.sin(u*3.14)*120];
      c.save();c.lineWidth=6;c.lineCap='round'; c.beginPath();
      const end=path(p);
      for(const [q,v] of wordCurve(id,1.4)){
        const [a,b]=path(Math.max(0,p-(1-q)*.6));
        c.lineTo(a,b+v);
      }
      c.strokeStyle=speakerColor(talking);c.stroke();glow(...end,34,.6);star(...end,12,'#fff8ca');
      c.restore();
    }
    if(w.stage===6||w.stage===4||!w.stage) {
      for(let i=0;i<31;i++){
        const x=A.hash(120+i)*1280+16*Math.sin(t*.55+i),y=300+A.hash(32+i)*245+13*Math.cos(t+i);
        c.save();c.globalAlpha=.41+.38*Math.sin(i*27+t*1.5);
        if(i%3===0)glow(x,y,12,.55);
        ellipse(x,y,2,2,'#ffefa2');c.restore();
      }
    }
  }
  // 峠で声が重なったら、二筋の旋律が星の道になる。合唱の人数は頭上の音符でも分かる。
  function duet(){
    if(w.stage!==16||!V.won(w))return;
    const left=pos('me')[0], right=pos('snail')[0];
    const start=Math.min(278,left),end=Math.max(974,right);
    c.save();
    const color=c.createLinearGradient(start,0,end,0);
    color.addColorStop(0,'#ffc395');color.addColorStop(.48,'#fff6b3');color.addColorStop(1,'#b1ffeb');
    const path=(p,d)=>{
      const a=p*Math.PI;
      const x=lerp(start,end,p)-Math.sin(2*a)*41;
      const y=302-252*Math.pow(Math.sin(a),.82)+d*21*Math.sin(a*5+t*.83);
      return [x,y];
    };
    for(const side of [-1,1]){
      c.strokeStyle=color;
      c.beginPath();for(let i=0;i<=50;i++)c.lineTo(...path(i/50,side));
      c.globalAlpha=.12;c.lineWidth=12;c.stroke();
      c.globalAlpha=.59;c.lineWidth=2;c.stroke();
      for(let i=0;i<54;i++){
        let p=(t*.075+A.hash(i+3))%1;
        if(side===1)p=1-p;
        const [x,y]=path(p,side);
        c.globalAlpha=Math.sin(p*Math.PI)*(.56+.38*Math.sin(i*7+t*2));
        star(x,y+23*Math.sin(i*6.4+t),2+4*A.hash(i+3),i%2?'#fff6a6':'#ffcea8');
      }
      for(let i=0;i<5;i++){
        let p=(t*.109+i*.2)%1;
        if(side===1)p=1-p;
        const [x,y]=path(p,side);
        c.globalAlpha=.58;
        glow(x,y,33,.74);
        A.note(c,x,y+7,1.24,.95,side===1?'#cefff5':'#fff5bb',i%2);
      }
    }
    c.restore();
  }
  function friendship(){
    const song=w.stage===16&&V.won(w), since=clock-welcome;
    g.tap=song?.96:w.stage===16?.39:0;
    if(g.vis.sound>.5&&!focus)g.mouth='sing';
    g.bob=song&&!reduce?Math.sin(t*7.33)*4:0;
    if(w.stage===15&&since<2.1&&!reduce){
      // 見送りの前、一瞬だけ背中に重みがかかる。
      g.bob=17*Math.pow(Math.sin(since*1.5),4);
      g.browT=-g.bob*.027;
    }
    if(w.stage>=7&&!focus&&clock-cheer<1.5){
      g.bob+=Math.pow(Math.sin((clock-cheer)*Math.PI/1.5),2)*10;
      g.look=pos('me');
    }
  }
  const speakerColor=id=>id==='me'?'#ffb248':id==='granny'?'#edc8fa':'#fff3a9';
  function frame(now) {
    requestAnimationFrame(frame);
    if(!g||!width||document.hidden){last=now;return;}
    const raw=Math.min(.09,(now-last)/1000);
    if(raw<.013)return;
    last=now;dt=raw*rate;clock+=dt;t+=reduce?raw*.12:raw;
    for(let i=jobs.length-1;i>=0;i--)if(clock>=jobs[i].end)jobs.splice(i,1)[0].done();
    const live=w.ents.filter(e=>!e.ghost&&e.sp!=='giant');
    rain=lerp(rain,+W.raining(w),1-Math.exp(-dt*5));
    makeRoom(live);
    for(const e of w.ents)updateActor(e);
    if(focus) g.look=pos(focus);
    else if(idle<clock){
      g.look=pos(Math.random()>.4?'me':live[Math.floor(Math.random()*live.length)].id);
      idle=clock+2+Math.random()*2;g.mouth='smile';g.browT=.08;
    }
    for(const h of g.hands) if(h.track){
      const [x,y]=pos(h.track);h.tx=x;h.ty=Math.max(50,y-actors[h.track].h*.46-(h.pointT?94:54));
    }
    g.grow=get('giant').size-3;
    friendship();
    G.update(g,dt);
    const h=el.height, target=Math.max(540,Math.min(720,h/widthPx*1280));
    c.setTransform(widthPx/1280,0,0,h/target,0,0);
    c.drawImage(bg.back,0,0,1280,720); BG.wind(c,name,t,false,w);sky();
    G.drawBack(c,g,t);duet(); c.drawImage(bg.front,0,0,1280,720); BG.wind(c,name,t,true,w);
    G.drawRest(c,g,t,bg.ridge);
    if(w.stage===5||w.stage===6) {c.fillStyle=w.stage===6?'#131a4229':'#26174418';c.fillRect(0,0,1280,720);}
    for(const e of live) {
      const a=actors[e.id], [x,y]=pos(e.id);
      if(a.v.light>.02) {
        glow(x,y,175*a.scale,.54*a.v.light);
        glow(x,487,250*a.scale,.37*a.v.light);
      }
      const R=W.SPECIES[e.sp].w*a.z*(1-a.v.sky*.6);
      ellipse(x,e.y-2,R*.63,Math.min(13,R*.13),'#39243332');
      ellipse(x,e.y-1,R*.45,Math.min(8,R*.08),'#45273030');
    }
    road();threads(live);
    const zIndex=e=>e.y+(e.id==='me'&&walkOff?150:actors[e.id].seated?120:e.id==='snail'&&e.owner==='me'?-5:0);
    for(const e of live.sort((a,b)=>zIndex(a)-zIndex(b)))drawActor(e);
    G.drawFront(c,g,t);downpour();effects();
  }
  requestAnimationFrame(frame);
  root.Stage={cover,place,drop,sync,speak,wake,settle,leave,depart,wait,speed,wordCurve,lightRing};
})(window);
