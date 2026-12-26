/* 舞台の時間はセーブしない。配役と前後の姿から声・身ぶりを描く。 */
(function (root) {
  'use strict';
  const V=Valley, W=World, A=Art, G=Giant, TAU=Math.PI*2;
  const el=document.getElementById('view'), c=el.getContext('2d',{alpha:false});
  const clamp=x=>Math.max(0,Math.min(x,1)), smooth=x=>x*x*(3-2*x);
  const lerp=(a,b,t)=>a+(b-a)*t;
  let bg, name, g, w, actors={}, clock=0, t=0, last=0, dt=0, rate=1, reduce=false;
  let cue=null, halos=[], motes=[], talking='', focus='', idle=0, awakeAt=-10, walkOff=0;
  let width=0, height=0, widthPx=0;
  const get=id=>W.get(w,id);
  const pos = id => {
    const a=actors[id];
    return id==='giant'?[g.x,g.y]:[a.x,a.y-a.h*.51];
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
      blink:0,next:clock+1+A.hash(e.x)*4,hop:-10,drop:0,mood:'',arms:0};
  }
  function sync(world) {
    w=V.copy(world);
    for(const e of w.ents) if(!actors[e.id]) actors[e.id]=actor(e);
  }
  function place(world,asleep=false,entry=false) {
    actors={}; halos=[]; motes=[]; cue=null; focus=''; talking=''; idle=clock+3; walkOff=0;
    sync(world);
    const next=w.stage?V.stages[w.stage].bg:'title';
    if(next!==name) {
      name=next;
      bg=BG.paint(name,widthPx>1450?1.4:1);
    }
    g=G.make(); g.vis=actors.giant.v; g.lid=g.awake=asleep?0:1;
    g.mouth=asleep?'rest':'smile';g.mw=0.78; g.look=[get('me').x,405];
    if(!w.stage) Object.assign(g,{x:883,y:283,scale:1.02,blush:.82});
    if(w.stage>=4){
      g.amb=A.hex(w.stage===4?'#e58058':'#243255');
      g.ambK=[.14,.28,.44][w.stage-4];
    }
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
    talking=speaker; focus=speaker; a.mood=''; g.mouth='rest';
    g.tiltT=pos(speaker)[0]<640?-.47:.47; g.browT=.47;
    const duration=tokens.length>5?.26:.34;
    for(let i=0;i<tokens.length;i++){
      const id=tokens[i], [x,y]=pos(speaker);
      display(i);
      g.ear=1;
      cue={id,x:x+(speaker==='me'?30:0),y:y-13,born:clock,span:duration};
      Sound.voice(id,speaker,Math.max(.135,duration/rate),{x});
      await wait(duration);
    }
    talking=''; cue=null; g.tiltT=0;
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
        Sound.play(p?(p.neg?({sky:'land',light:'dark',big:'small',living:'sleep',fluffy:'shear',stone:'soft'})[p.attr]:p.attr):'nod');
        for(const q of targets.filter(o=>o.changed)){
          const a=actors[q.id];a.hop=clock;a.mood='o';
          spray(q.id,17,q.after.a.light?'#fff387':q.after.a.fluffy?'#fff7e7':'#ffd363');
        }
        if(targets.some(o=>o.cant)) {
          g.strainT=1;g.mouth='strain';Sound.play('rumble');await wait(.34);g.strainT=0;
        }
        await wait(.34);
        if(first) {
          const pal=actors.girl||actors.kid||actors.me;
          pal.hop=clock; pal.mood=V.won(w)?'happy':'o';
        }
        g.mouth=first?'smile':'puzz';
      }else{Sound.play('nod');g.blush=1;await wait(.37);}
      lower();
    } else {
      g.mouth='puzz';g.tiltT=1;g.browT=1;Sound.play('hm');await wait(.43);
      g.tiltT=-.48;await wait(.15);
    }
    g.browT=0;g.tiltT=0;focus='';idle=clock+1.6;g.look=pos(speaker);
    await wait(.19);
  }
  async function wake(world) {
    sync(world); actors.granny.hop=clock;actors.granny.mood='o';focus='granny';g.mouth='o';
    Sound.play('wake');await wait(.72);
  }
  function settle(world,success=false){
    sync(world);
    if(success){
      g.mouth='laugh';g.blush=1;g.browT=.4;g.look=pos('me');idle=clock+1;
      actors.me.hop=clock;actors.me.mood='happy';spray('me',24,'#ffdd64');
      Sound.play('wish');
    }
  }
  async function leave(){walkOff=clock;await wait(.9);}
  function updateActor(e){
    const a=actors[e.id], k=1-Math.exp(-dt*6.5);
    for(const key of W.ATTRS) a.v[key]=lerp(a.v[key],+e.a[key],k);
    a.scale=lerp(a.scale,A.scaleOf(e),k);
    if(e.id==='giant')return;
    const seat=w.stage===3&&V.won(w)&&e.id==='girl'&&!e.a.sky&&W.canWalk(e);
    let x=seat?get('rock').x:e.x;
    if(e.id==='me' && walkOff) x+=smooth(clamp((clock-walkOff)/.9))*(1320-x);
    const dx=x-a.x;
    a.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*(walkOff?1560:265));
    a.seated=seat&&Math.abs(dx)<3;
    a.walk=!seat&&Math.abs(dx)>2;
    let hop=Math.max(0,1-(clock-a.hop)/.65);
    if(!hop)a.mood='';
    a.arms=lerp(a.arms,(a.mood==='happy'||talking===e.id&&e.id!=='me')?1:0,k);
    const jump=Math.sin(Math.PI*hop);
    a.z=(w.stage===0?1.53:1.18)*(W.SPECIES[e.sp].person?1.13:1)*a.scale;
    if(e.sp==='rock')a.z*=.91;
    a.h=W.SPECIES[e.sp].h*a.z;
    const air=Math.max(a.h+18,e.sy||((e.x>400&&e.x<825)?175:222));
    const nest=seat?501-115*A.scaleOf(get('rock'))+a.z*9:e.y;
    a.y=lerp(seat?lerp(e.y,nest,clamp(1-Math.abs(dx)/171)):e.y,air,a.v.sky);
    if(!reduce) {
      if(a.drop) a.y-=smooth(1-clamp((clock-a.drop)/.55))*425;
      a.y+=Math.sin(t*1.68+a.seed)*8*a.v.sky-jump*(seat?51:18);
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
    }
  }
  function drawActor(e) {
    const a=actors[e.id], [x,y]=pos(e.id), {z,v}=a;
    const dir=focus&&focus!==e.id?Math.sign(pos(focus)[0]-x):Math.sign(g.x-x);
    c.save();
    c.translate(a.x,a.y);
    if(a.walk&&e.id==='me') c.rotate(.065);
    c.scale(z,z);
    A.draw(c,e.sp,v,t,{seed:a.seed,blink:a.blink,walk:a.walk&&v.sky<.5,
      arms:a.arms,seated:a.seated,talk:talking===e.id?1:0,look:dir,horn:talking==='me'?1:0,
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
  function effects(){
    halos=halos.filter(h=>clock-h.born<h.span);
    for(const h of halos){
      const [x,y]=pos(h.id),age=(clock-h.born)/h.span;
      const r=h.id==='giant'?194:Math.max(55,actors[h.id].h*.59,W.SPECIES[get(h.id).sp].w*.71*actors[h.id].scale);
      c.save();c.globalAlpha=clamp((1-age)*3);c.strokeStyle='#fff8af';c.lineWidth=4;
      c.setLineDash([10,9]); c.lineDashOffset=-age*40;c.beginPath();c.arc(x,y,r+Math.sin(age*3)*14,0,TAU);c.stroke();
      star(x,y-r-18,12,'#ffcd53');c.restore();
    }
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
  const speakerColor=id=>id==='me'?'#ffb248':id==='granny'?'#edc8fa':'#fff3a9';
  function frame(now) {
    requestAnimationFrame(frame);
    if(!g||!width||document.hidden){last=now;return;}
    const raw=Math.min(.09,(now-last)/1000);
    if(raw<.013)return;
    last=now;dt=raw*rate;clock+=dt;t+=reduce?raw*.12:raw;
    for(let i=jobs.length-1;i>=0;i--)if(clock>=jobs[i].end)jobs.splice(i,1)[0].done();
    const live=w.ents.filter(e=>!e.ghost&&e.sp!=='giant');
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
    G.update(g,dt);
    const h=el.height, target=Math.max(540,Math.min(720,h/widthPx*1280));
    c.setTransform(widthPx/1280,0,0,h/target,0,0);
    c.drawImage(bg.back,0,0,1280,720); BG.wind(c,name,t,false);sky();
    G.drawBack(c,g,t); c.drawImage(bg.front,0,0,1280,720); BG.wind(c,name,t,true);
    G.drawRest(c,g,t,bg.ridge);
    if(w.stage>=5) {c.fillStyle=w.stage===6?'#131a4229':'#26174418';c.fillRect(0,0,1280,720);}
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
    road();
    for(const e of live.sort((a,b)=>+!!actors[a.id].seated-+!!actors[b.id].seated||a.y-b.y))drawActor(e);
    G.drawFront(c,g,t);effects();
  }
  requestAnimationFrame(frame);
  root.Stage={cover,place,drop,sync,speak,wake,settle,leave,wait,speed,wordCurve,lightRing};
})(window);
