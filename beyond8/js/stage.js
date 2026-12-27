/* 舞台の時間はセーブしない。配役と前後の姿から声・身ぶりを描く。 */
(function (root) {
  'use strict';
  const V=Valley, W=World, A=Art, G=Giant, TAU=Math.PI*2;
  const el=document.getElementById('view'), c=el.getContext('2d',{alpha:false}), game=document.getElementById('game');
  const clamp=x=>Math.max(0,Math.min(x,1)), smooth=x=>x*x*(3-2*x);
  const lerp=(a,b,t)=>a+(b-a)*t;
  let bg, name, g, w, actors={}, clock=0, t=0, last=0, dt=0, rate=1, reduce=false;
  let cue=null, halos=[], motes=[], talking='', focus='', idle=0, awakeAt=-10, walkOff=0;
  let narrow=[], flight=0, rain=0, welcome=0, cheer=-10;
  let party=null, releaseAt=null, offerAt=null, glowing=1, farPeak=null;
  const tint={
    dusk:['#e58058',.14],stars:['#243255',.28],night:['#243255',.44],
    mist:['#536f94',.22],mill:['#547f83',.08],ford:['#445788',.22],flood:['#374881',.28],
    cottages:['#ee6b66',.14],windows:['#39326e',.34],clifftop:['#e97858',.14],duet:['#352473',.31],
    straw:['#f3ca6b',.08],petal:['#ffbf91',.07],tuning:['#7cbabd',.06],fair:['#f4a24f',.09],
    sunset:['#dd585b',.23],moonfest:['#31286f',.37],
    backtrail:['#213466',.35],nest:['#265872',.29],burden:['#322d61',.28],twinkling:['#433879',.23]
  };
  let width=0, height=0, widthPx=0;
  const get=id=>W.get(w,id);
  const pos = id => {
    const a=actors[id];
    if(id==='peak')return [a.x-(a.lean||0)*a.h*.51,a.y-a.h*.51];
    if(id==='giant'&&w.stage>=26)return g.hidden?[g.x,g.y]:[g.x,g.y-g.vis.sky*46];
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
        a.from=a.x; a.fromY=a.y; a.owner=e.owner; a.move=clock;
        if(e.owner) a.thread=e.owner;
      }
    }
  }
  function place(world,asleep=false,entry=false) {
    actors={}; halos=[]; motes=[]; cue=null; focus=''; talking=''; idle=clock+3; walkOff=0;
    narrow=[];flight=0;welcome=clock;cheer=-10;rain=W.raining(world)?1:0;
    sync(world);
    // 呼びかけ中の瞬間は保存せず、再開時には今の広場にふさわしい立ち位置に戻す。
    party=w.stage>=17&&w.stage<=22?{
      coming:null,signals:[],hurt:-10,delight:-10,muffle:-10,
      reunion:w.stage===22&&V.won(w)?clock-5:null
    }:null;
    releaseAt=null;offerAt=null;glowing=1;farPeak=null;
    const next=w.stage?V.scene(w.stage).bg:'title';
    if(next!==name) {
      name=next;
      bg=BG.paint(name,widthPx>1450?1.4:1);
    }
    g=G.make(); g.vis=actors.giant.v; g.lid=g.awake=asleep?0:1;
    g.mouth=asleep?'rest':'smile';g.mw=0.78; g.look=[get('me').x,405];
    if(!w.stage) Object.assign(g,{x:883,y:283,scale:1.02,blush:.82});
    if(w.stage===17||w.stage===21)Object.assign(g,{scale:.875,y:268});
    if(w.stage===22)Object.assign(g,{scale:.84,y:256,look:pos('moon')});
    if(w.stage>=23)Object.assign(g,{x:get('giant').x,scale:.76,y:240,reduce});
    if(w.stage===25)Object.assign(g,{scale:.63,look:W.peakFree(w)?pos('me'):pos('peak')});
    if(w.stage>=26){g.small=+(get('giant').size===0);g.grow=+(get('giant').size>3);g.lightClap=-10;}
    const tone=tint[name];
    if(tone){g.amb=A.hex(tone[0]);g.ambK=tone[1];}
    if(entry) actors.me.x=32;
    for(const e of w.ents) {
      const a=actors[e.id]; a.h=W.SPECIES[e.sp].h*a.scale;
      if(e.a.sky) a.y=e.sy||204;
      if(w.stage===22&&!e.a.sky){
        if(e.id==='moon'&&(!e.owner||party.reunion!==null))a.x=640;
        if(party.reunion!==null&&ring[e.id]&&e.a.living)[a.x,a.y]=ring[e.id];
      }
    }
    if(w.stage>=23){
      makeRoom(w.ents.filter(e=>!e.ghost&&e.id!=='giant'));
      for(const e of w.ents)if(e.id!=='giant'&&!(entry&&e.id==='me'))actors[e.id].x=actors[e.id].mark;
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
    h.track=id; h.tx=x; h.ty=y-85;h.support=false;
  }
  function lower(){
    for(const h of g.hands){h.reachT=0;h.track='';}
  }
  function lightRing(id,span) { halos.push({id,born:clock,span}); }
  async function speak(event,world,display) {
    const {speaker,tokens,targets,kind}=event;
    const a=actors[speaker];
    const before=w;
    const descend=w.stage===22&&get('moon').a.sky&&!W.get(world,'moon').a.sky;
    const reunion=w.stage===22&&!V.won(w)&&V.won(world);
    const release=w.stage===25&&!W.peakFree(w)&&W.peakFree(world);
    const phrase=Lang.parse(tokens);
    // 作用前の世界だけを照合する。ヌ単独ではまだ前の輪を消さない。
    const showFilter=phrase.np.length>1&&(!phrase.err||phrase.err==='noPred');
    const reply=speaker==='giant';
    talking=speaker; focus=reply?'me':speaker; a.mood=''; g.mouth=reply?'o':'rest';
    g.tiltT=pos(speaker)[0]<640?-.47:.47; g.browT=.47;
    const duration=tokens.length>5?.26:.34;
    for(let i=0;i<tokens.length;i++){
      const id=tokens[i], [x,y]=pos(speaker);
      if(showFilter){
        const p=Lang.parse(tokens.slice(0,i+1));
        if(!p.err&&!p.hasRa)narrow=W.match(w,p.np,speaker).map(e=>e.id);
      }
      display(i);
      if(reply)g.mouth=i%2?'sing':'o';
      else g.ear=1;
      cue={id,x:x+(speaker==='me'?30:0),y:reply?y+g.scale*85-10:y-13,born:clock,span:duration,reply};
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
      if(reply&&look&&targets.some(q=>q.id==='giant')){
        // 同じ「イオ」。自分の胸を示してから、持ち物のほうへ目を移す。
        const h=g.hands[1];
        h.tx=g.x+67;h.ty=g.y+65;h.x=g.x+246;h.y=380;
        h.reachT=1;h.pointT=1;h.curlT=.05;h.support=false;
        g.mouth='smile';g.look=[h.tx,h.ty];focus='';
        await wait(reduce?.06:.41);
        h.reachT=0;focus=others[0]?.id||'me';
      }
      if(w.stage===17&&look&&targets.some(q=>q.id==='scare'))actors.scare.rustle=clock;
      const attended=act&&others.some(q=>q.changed)?others.filter(q=>q.changed):others;
      if(descend){
        focus='moon';g.browT=.72;
        const i=+(actors.moon.x>640);
        hand('moon',false,i);
        g.hands[i].support=true;
      }else if(w.stage===23||w.stage===24){
        // 向こう側の手は離せない。岩山を見る前には、いつも同じ手が戻ってくる。
        const q=attended.find(x=>x.id==='snail')||attended[0];
        if(q)hand(q.id,look,1);
      }else if(attended.length<=2) {
        attended.sort((u,v)=>pos(u.id)[0]-pos(v.id)[0]).forEach((q,i)=>{
          hand(q.id,look,attended.length===2?i:+(pos(q.id)[0]>g.x));
        });
      } else if(party&&attended.length===3){
        const row=attended.slice().sort((x,y)=>pos(x.id)[0]-pos(y.id)[0]);
        hand(row[0].id,look,0);hand(row[2].id,look,1);
        focus=row[1].id;
      } else {
        g.hands.forEach(h=>{
          h.tx=640+h.side*94;h.ty=372;h.pointT=0;h.curlT=.36;h.reachT=1;
          h.x=640+h.side*292;h.y=374;h.support=false;
        });
        Sound.play('clap');
      }
      g.mouth=look?'smile':'o';
      await wait(descend&&!reduce?.55:.34);
      if(act){
        for(const h of g.hands) {h.press=1;h.curlT=.7;}
        sync(world);
        if(release)releaseAt=clock;
        if(w.stage===26&&(get('flower').owner==='giant')!==(W.get(before,'flower').owner==='giant'))offerAt=clock;
        if(party)festivalResponse(event,before,descend,reunion);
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
        if(targets.some(o=>o.cant)&&!release) {
          g.strainT=1;g.mouth='strain';Sound.play('rumble');await wait(.34);g.strainT=0;
        }
        await wait(.34);
        if(first&&!party) {
          const pal=actors.girl||actors.kid||actors.farmer||actors.me;
          pal.hop=clock; pal.mood=V.won(w)?'happy':'o';
        }
        g.mouth=first?'smile':'puzz';
        if(release){
          lower();
          await wait(reduce?.04:.40);
          Sound.play('release');
          spray('peak',39,'#fff4b5',1.8);
          await wait(reduce?.13:1.72);
          g.look=pos('me');g.blush=1;g.mouth='laugh';
          actors.me.hop=clock;actors.me.mood='happy';
          await wait(reduce?.19:1.18);
        }
        if(w.stage===26&&first&&targets.some(q=>q.id==='flower'&&q.before.owner==='giant'&&q.after.owner==='me')){
          g.blush=1;g.look=pos('me');g.mouth='smile';
          await wait(reduce?.07:.42);spray('flower',18,'#fff4c1');
          actors.me.hop=clock; actors.me.mood='happy';
        }
        if(w.stage===26&&V.won(w)&&!V.won(before)){
          lower();g.blush=1;g.mouth='laugh';g.look=pos('me');
          g.lightClap=clock;
          await wait(reduce?.09:1.03);
        }
        if(descend){
          // 手のひらで支えた月が石畳へ。低い位置から最後のひと転がりは月に任せる。
          g.mouth='o';
          await wait(reduce?.08:.88);
          lower();
          await wait(reduce?.05:.52);
        }
        if(reunion){
          party.reunion=clock;
          focus='moon';g.mouth='laugh';g.blush=1;
          spray('moon',37,'#fff5bc',1.54);
          Sound.play('moonfall');
          await wait(reduce?.36:1.34);
          focus='me';
        }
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
    g.browT=0;g.tiltT=0;focus='';idle=clock+1.6;g.look=pos(reply?'me':speaker);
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
  // 願いごとに責任を持つ住民が返事をする。成功と、その後の取り消しを区別する。
  function festivalResponse(event,previous,descend,reunion) {
    const changed=event.targets.filter(q=>q.changed);
    if(descend)party.coming={from:actors.moon.x,y:actors.moon.y,since:clock,span:reduce?.32:1.72};
    if(w.stage===22&&!V.won(w))party.reunion=null;
    if(!changed.length)return;
    const respond=(id,mood)=>{
      const a=actors[id];
      if(!a||!get(id).a.living)return;
      a.mood=mood;a.hop=clock;
    };
    if(changed.some(q=>q.id==='tree'&&!q.before.a.living&&q.after.a.living)){
      respond('kid','o');party.hurt=clock;
    }
    if(changed.some(q=>q.id==='bread'&&q.after.a.sound&&!q.before.a.sound)){
      respond('baker','o');party.hurt=party.muffle=clock;
    }
    if(w.stage===17)for(const q of changed){
      if(q.after.a.water&&!q.before.a.water)spray(q.id,16,'#72dbf8',1.27);
    }
    const bell=get('bell');
    if(bell&&changed.some(q=>q.id==='bell')&&(bell.a.fluffy||!bell.a.stone)){
      party.muffle=clock;party.hurt=clock;
      if(bell.a.sound)Sound.play('felt');
      respond('ringer','sad');
    }
    if(event.speaker!=='me'||reunion)return;
    const was=V.wishes(previous), now=V.wishes(w);
    const replies=new Map();
    for(const q of now){
      const lost=was.find(p=>p.id===q.id)?.ok;
      if(lost===q.ok||!actors[q.by])continue;
      if(q.ok){
        if(!replies.has(q.by))replies.set(q.by,true);
        party.delight=clock;
      }else{
        replies.set(q.by,false);party.hurt=clock;
      }
    }
    for(const [id,ok] of replies){
      if(!get(id).a.living)continue;
      respond(id,ok?'happy':'o');
      if(ok)party.signals.push({id,born:clock});
    }
    if(party.hurt===clock)g.browT=.79;
    if(party.delight===clock)g.blush=1;
  }
  // 月のまわりで前列と奥の列を互い違いにする。位置は踊りの演出で、言葉の対象や持ち主は変更しない。
  const ring={baker:[287,451],gardener:[378,498],me:[523,514],kid:[448,431],
    girl:[735,422],scare:[872,498],ringer:[785,518]};
  const gathered=()=>!party||party.reunion===null?0:smooth(clamp((clock-party.reunion)/(reduce?.29:1.26)));
  function dance(e,a){
    const id=e.id, m=actors.moon, living=a.v.living, onGround=1-a.v.sky;
    const duet=w.stage===18&&['rock','flower','gardener'].includes(id);
    const evening=w.stage===21&&['scare','gardener','flower'].includes(id);
    const joins=w.stage===22&&ring[id];
    const beat=Math.sin(t*7.33+a.seed*.3);
    const level=joins?gathered():duet?(id==='gardener'?actors.flower.v.living:1):evening?(id==='gardener'?actors.scare.v.living:1):0;
    a.dance=level*living*onGround*(reduce?0:1);
    a.shadow=id==='kid'&&w.stage===21?actors.tree.v.light*(1-actors.tree.v.living)*(1-actors.tree.v.sky)*living*onGround:0;
    a.hush=id==='baker'&&w.stage===20?Math.max(talking==='baker'?1:0,clamp(1-(clock-party.muffle)/1.3)):0;
    a.floor=e.y;
    if(joins&&e.a.living&&onGround>.5){
      const [x,y]=ring[id],f=level*onGround;
      // 隣り合わせの仲間と足元が重ならないよう、横に歩いてから前後へ。
      a.floor=lerp(e.y,y,f);
      a.y+=a.floor-e.y;
      if(level>.99&&Math.abs(a.x-x)<8)a.walk=false;
    }
    if(id==='moon'){
      const q=party.coming;
      if(q){
        const u=clamp((clock-q.since)/q.span);
        const land=e.owner&&!e.a.light?e.x:640;
        a.x=lerp(q.from,land,smooth(clamp((u-.34)/.66)));
        a.y=lerp(q.y,e.y,smooth(clamp(u*1.21)));
        if(!reduce)a.y-=Math.sin(clamp((u-.81)/.19)*Math.PI)*8;
        if(u===1)party.coming=null;
      }
    }
    if(!reduce){
      if(id==='tree'&&living>.01){
        a.x+=Math.sin(t*3.66)*1.32*living;
        a.y-=Math.max(0,beat)*11*living*onGround;
      }
      if(a.dance){
        a.y-=Math.max(0,beat)*a.dance*(id==='rock'?8:13);
        if(W.SPECIES[e.sp].person)a.arms=Math.max(a.arms,(.63+.25*beat)*a.dance);
      }
    }
    if(m&&a.dance>.2&&W.SPECIES[e.sp].person&&!a.mood)a.mood='happy';
  }
  // 大きな家や何人もの友をいっぺんに呼んだら、同じ高さの顔どうしが隠れないようにする。
  // 所有者の座標や判定は動かさず、立ち絵の間隔だけを広げる。
  function makeRoom(live){
    const me=get('me');
    const half=e=>W.SPECIES[e.sp].w*actors[e.id].scale*(W.SPECIES[e.sp].person?.70:.60)+5;
    for(const e of live)actors[e.id].mark=e.x;
    if(w.stage>=23){arrange(live);return;}
    if(w.stage>=13&&live.some(e=>e.owner==='me')){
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
    if(w.stage===20&&!get('bird').a.sky&&!get('bird').owner)actors.bird.mark=360;
    if(w.stage===22){
      const f=gathered(),moon=get('moon');
      for(const e of live)if(!e.a.sky){
        const home=actors[e.id].mark;
        if(e.id==='moon'&&(!e.owner||party.reunion!==null))actors.moon.mark=640;
        else if(e.id==='bird'&&(!e.owner||f))actors.bird.mark=169;
        else if(e.id==='bell'&&(!e.owner||f))actors.bell.mark=1100;
        else if(ring[e.id]){
          // 月を暗いまま降ろした場合も、子どもたちは着地点を空ける。
          const room=(moon.a.sky||moon.owner||e.owner)?home:({kid:534,girl:735}[e.id]||home);
          actors[e.id].mark=lerp(room,ring[e.id][0],e.a.living?f:0);
        }
      }
      if(!get('bird').a.sky&&!get('baker').owner)actors.baker.mark=Math.max(285,actors.baker.mark);
    }
  }
  // あそび野の実験は全員が同時に大きくなったり、同じ肩に集まったりする。
  // 空にいる相手は顔の両脇に。混み合う列だけカメラを引き、判定の座標には触れない。
  function arrange(live){
    const small=get('giant').size===0;
    const pack=(row,l,r)=>{
      const need=row.reduce((n,a)=>n+a.space,0),fit=Math.min(1,(r-l)/Math.max(need,1));
      let left=l,right=r;
      for(const a of row){
        a.fit=fit;
        a.mark=Math.max(a.mark,left+a.space*fit*.5);left=a.mark+a.space*fit*.5;
      }
      for(let i=row.length-1;i>=0;i--){
        const a=row[i];
        a.mark=Math.min(a.mark,right-a.space*fit*.5);right=a.mark-a.space*fit*.5;
      }
    };
    for(const air of [false,true]){
      const row=[];
      for(const e of live){
        if(e.id==='peak'||!!e.a.sky!==air)continue;
        const a=actors[e.id],s=W.SPECIES[e.sp],z=1.18*(s.person?1.13:e.sp==='rock'?.91:1)*a.scale;
        a.zoom=Math.min(1,(air?187:259)/(s.h*z));
        if(w.stage===24&&e.id==='snail'&&V.won(w)&&!air&&!e.owner)a.mark=764;
        if(w.stage===26&&e.id==='flower'&&e.owner==='giant'&&!air){
          a.mark=517;
          if(!small)a.zoom=Math.min(a.zoom,116/(s.h*z));
        }
        a.space=(s.w+(s.person?16:0)+a.v.fluffy*23)*a.zoom*z+17;
        row.push(a);
      }
      if(small&&!!get('giant').a.sky===air){
        Object.assign(actors.giant,{mark:640,space:138});row.push(actors.giant);
      }
      row.sort((a,b)=>a.mark-b.mark);
      if(!air||small)pack(row,5,w.stage===25?724:1275);
      else if(w.stage===25)pack(row,5,358);
      else{
        // 左右の幅に対して片側だけ極端に混み合ったときは、中央の一つを反対へ。
        let n=row.filter(a=>a.mark<640).length;
        const size=(l,r)=>row.slice(l,r).reduce((sum,a)=>sum+a.space,0);
        while(n>1&&size(0,n)>435&&size(n-1)<size(0,n))n--;
        while(n<row.length-1&&size(n)>435&&size(0,n+1)<size(n))n++;
        pack(row.slice(0,n),8,442);pack(row.slice(n),838,1272);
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
    else a.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*(walkOff?1980:w.stage===22?(reduce?2200:605):
      w.stage>=23&&e.id!=='snail'?(reduce?2600:910):265));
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
    if(a.zoom)a.z*=a.zoom*a.fit;
    a.h=W.SPECIES[e.sp].h*a.z;
    const air=e.sp==='river'?72:Math.max(a.h+(w.stage>=23?54:e.owner?29:18),e.sy||((e.x>400&&e.x<825)?175:222));
    const nest=seat?501-115*A.scaleOf(get('rock'))+a.z*9:e.y;
    a.y=lerp(seat?lerp(e.y,nest,clamp(1-Math.abs(dx)/171)):e.y,air,a.v.sky);
    if(w.stage===26&&e.id==='flower'){
      // 相手が空へ行ったり、小さくなれば、花は手を離れて石畳に。ひもは残す。
      const hold=e.owner==='giant'&&get('giant').size>0&&!get('giant').a.sky;
      a.floor=hold?402:e.homeY;
      a.y=lerp(a.floor+(hold?Math.sin(t*1.8)*3:0),air,a.v.sky);
      if(a.move)a.y=lerp(a.fromY,a.y,smooth(moving));
    }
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
    if(party)dance(e,a);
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
    if(party&&party.reunion!==null)fireworks();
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
  // 夜空の左右に、一輪ずつ開く花。破裂時の白いフラッシュは使わない。
  function fireworks(){
    c.save();
    for(let j=0;j<2;j++){
      const age=reduce?.58:((clock-party.reunion)*.29+(j?.64:.93))%1;
      if(age>.84||(!reduce&&clock-party.reunion<(j?1.24:.24)))continue;
      const x=j?985:194,y=j?169:217;
      const hue=j?'#ffc684':'#ffbba4', edge=j?'#fff1bc':'#d7fff9';
      const u=clamp(age/.84), k=1-(1-u)**3;
      const alpha=Math.min(1,k*4)*clamp((1-u)*2.24);
      c.save();c.translate(x,y+u*u*76);c.globalAlpha=.68*alpha;
      glow(0,0,91,.3);
      for(let i=0;i<32;i++){
        c.rotate(TAU/32);
        const r=(i%2===0?119:69)*(.88+.12*Math.cos(i*1.17))*k;
        const d=(1-u)*.5;
        c.strokeStyle=i%2===0?edge:hue;c.lineWidth=1.8+d;
        c.beginPath();c.moveTo(0,r*(1-d));c.lineTo(0,r);c.stroke();
        star(0,r,(3.6+2*Math.sin(i+t*4))*alpha,i%4===0?hue:edge,t+i);
        ellipse(0,r*.62,1.5,1.5,edge);
      }
      c.restore();
    }
    c.restore();
  }
  function festivalSet(){
    const b=actors.bell,k=actors.kid;
    if(b&&b.v.sky>.02){
      // 飾り紐も鐘に追従。地上へ降ろすとほどける。
      c.save();c.globalAlpha=b.v.sky;c.translate(b.x,b.y-80*b.z);
      c.lineCap='round';
      c.lineWidth=7;c.strokeStyle='#854639';c.beginPath();c.moveTo(0,0);c.lineTo(0,-280);c.stroke();
      c.lineWidth=3;c.strokeStyle='#ffda8d';c.beginPath();
      for(let i=0;i<29;i++){c.moveTo(-2,-10*i);c.lineTo(2,-10*i-3);}
      c.stroke();
      for(const d of [-1,1]){
        c.save();c.scale(d,1);c.rotate(.045*Math.sin(t*2.1+d));
        c.beginPath();c.moveTo(0,-19);c.quadraticCurveTo(30,-19,41,5);
        c.lineTo(29,-1);c.lineTo(27,6);c.quadraticCurveTo(23,-10,0,-14);
        c.fillStyle='#b93c40';c.fill();
        c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(29,-51,46,-12,0,-16);
        c.fillStyle='#ed5556';c.fill();c.strokeStyle='#ffb05f';c.lineWidth=2;c.stroke();
        c.restore();
      }
      ellipse(0,-17,7,7,'#ffcb60');c.restore();
    }
    if(k?.shadow>.03){
      // 木が根を張って光れば、揺れない灯りの下に小さな影絵が生まれる。
      c.save();c.translate(k.x-72,k.y+17);c.globalAlpha=k.shadow;
      glow(0,0,66,.53,'255,222,119');
      c.globalAlpha*=.76;c.fillStyle='#4a3047';
      c.beginPath();c.moveTo(63,-20);c.lineTo(17,2);c.lineTo(4,-10);c.closePath();c.fill();
      c.rotate(Math.sin(t*3)*.08);c.beginPath();
      for(const [x,y,r,s,a] of [[0,-3,17,10,0],[-13,-7,11,10,0],[-9,-23,4,13,.31],[1,-24,4,15,.72],[17,-5,5,5,0]]){
        c.moveTo(x,y);c.ellipse(x,y,r,s,a,0,TAU);
      }
      c.fill();ellipse(-17,-9,1.7,1.7,'#ffcc72');c.restore();
    }
    if(w.stage===22){
      const f=gathered();
      c.save(); c.translate(640,492);
      if(f>.01){
        c.globalAlpha=.54*f;c.lineWidth=2;c.strokeStyle='#ffe2ad';
        c.beginPath();c.ellipse(-26,-17,318,60,0,0,TAU);c.stroke();
        for(let i=0;i<45;i++){
          const ang=TAU*i/45;
          ellipse(-26+Math.cos(ang)*324,Math.sin(ang)*64-17,3.6,1.8,'#ffefa6');
        }
      }
      c.globalAlpha=.46+.44*f;
      for(let i=0;i<24;i++){
        const ang=i*TAU/24;
        const x=Math.sin(ang)*(104+28*f), y=Math.cos(ang)*(22+9*f);
        star(x,y,3.7+1.7*f*Math.sin(t*3+i),i%2?'#ffd384':'#ffedab',ang);
      }
      c.restore();
    }
  }
  function festivalGlow(){
    party.signals=party.signals.filter(q=>clock-q.born<1.38);
    for(const {id,born} of party.signals){
      const a=actors[id],u=(clock-born)/1.38;
      c.save();c.globalAlpha=Math.sin(Math.PI*u);
      const x=a.x-38,y=a.y-a.h-10-(reduce?10:31*u);
      c.translate(x,y);c.rotate(-.2);
      c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-35,-8,-8,-21,0,-7);c.bezierCurveTo(9,-21,33,-8,0,14);
      c.fillStyle='#ee5659';c.fill();c.lineWidth=2.5;c.strokeStyle='#fff5d1';c.stroke();
      ellipse(-7,-6,3,2,'#ffdcb3');c.restore();
    }
    if(w.stage!==22||party.reunion===null)return;
    const f=gathered();
    c.save();
    for(let i=0;i<39;i++){
      const u=(i/39+t*.043)%1;
      const x=640+Math.cos(u*TAU)*365,y=474+Math.sin(u*TAU)*45-19*Math.sin(i+t*1.5);
      c.globalAlpha=f*(.41+.34*Math.sin(i*9+t*2.1));
      if(i%6===0)glow(x,y,21,.48);
      star(x,y,2.1+A.hash(i)*4,i%2?'#fff5ab':'#ffccb2',t+u);
    }
    c.restore();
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
      const gift=owner==='giant'&&w.stage===26&&g.offer>.5;
      const x=gift?a.x+42:owner==='giant'?g.x+(g.hidden?83*head.z:134)*d:head.x+d*21*head.z,
        y=gift?a.y+5:owner==='giant'?g.y+(g.hidden?(g.flying?56:77)*head.z:79):head.y-(27+head.arms*20)*head.z;
      const [tx,ty]=A.P[e.sp].top;
      const endX=a.x+tx*a.z,endY=a.y+(ty-(A.P[e.sp].person||e.sp==='bird'?14:3))*a.z;
      const bend=Math.abs(x-endX)*.26+8*Math.sin(t*2);
      const path=u=>[lerp(x,endX,u)-d*4*u*(1-u)*bend,lerp(y,endY,u)+u*(1-u)*bend*1.45];
      const color=A.ownerColor(owner);
      // 広い野で一度にたくさん呼んだとき、長い紐は引っ込めても結び目は残す。
      const distance=Math.abs(endX-x);
      if(w.stage>=23&&distance>425)continue;
      c.save();c.globalAlpha*=a.v.mine*(w.stage>=23?clamp((425-distance)/155):1);c.lineCap='round';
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
    if(!reduce&&a.rustle){
      const pulse=clamp((clock-a.rustle)/1.3);
      c.rotate(Math.sin(pulse*TAU*2)*.092*(1-pulse));
    }
    if(a.dance)c.rotate(.058*Math.sin(t*3.66+a.seed*.3)*a.dance);
    c.scale(z,z);
    const r=actors.river, flow=r?r.v.water*(1-r.v.sky):0;
    A.draw(c,e.sp,v,t,{seed:a.seed,blink:a.blink,walk:a.walk&&v.sky<.5,owner:e.owner||a.thread,
      arms:a.arms,seated:a.seated,tip:a.tip,talk:talking===e.id?1:0,look:dir,horn:talking==='me'?1:0,
      flood:rain,flow:flow*(1-v.sky),sub:rain*flow*clamp(1-Math.max(0,a.scale-1)*2)*(1-v.sky),
      tail:Math.max(0,(743-a.y)/z-84),baggage:w.stage===12?clamp((a.scale-1)*2):0,
      stage:w.stage,still:reduce,dance:a.dance||0,hush:a.hush||0,shadow:a.shadow||0,fete:gathered(),
      noGlow:glowing<.74||party&&party.lightScale<.74&&e.id!=='moon'&&e.id!=='tree',
      mood:a.mood,ground:Math.max(0,((a.floor??e.y)-a.y)/z),tilt:a.mood==='o'?.12:0});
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
    const radius=g.flying?121:g.hidden?64:232*g.scale;
    const rx=giant?radius:id==='peak'?a.h*.5:Math.max(47,W.SPECIES[e.sp].w*.56*a.z)+ex;
    const ry=giant?(g.flying?137:g.hidden?83:190*g.scale):Math.max(35,(id==='river'?58:a.h*(id==='peak'?.51:.65)))+ex;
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
    if(party)festivalGlow();
    halos=halos.filter(h=>clock-h.born<h.span);
    for(const id of narrow)circle(id,0,true);
    for(const h of halos)circle(h.id,(clock-h.born)/h.span);
    motes=motes.filter(m=>clock<m.born+m.span);
    for(const m of motes){
      const d=clock-m.born;
      star(m.x+m.vx*d,m.y+m.vy*d+60*d*d,m.r*(1-d/m.span),m.color,d*3);
    }
    if(cue){
      const {x,y,born,span,id,reply}=cue,p=clamp((clock-born)/span), side=Math.sign(x-g.x);
      const to=reply?pos('me'):[g.x+side*(g.hidden?45:g.scale*222),g.y];
      const path=u=>[lerp(x,to[0],u),lerp(y,to[1],u)-Math.sin(u*3.14)*120];
      if(reply){
        c.save();c.lineWidth=4;c.strokeStyle='#9fffe6';c.globalAlpha=1-p;
        for(let r=22;r<75;r+=24){c.beginPath();c.arc(x,y,r+p*53,2.35,3.48);c.stroke();}
        c.restore();
      }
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
    if(party){
      const dance=w.stage===18?actors.flower.v.living:w.stage===21?actors.scare.v.living:gathered();
      const hurt=clock-party.hurt, joy=clock-party.delight;
      g.tap=reduce?0:dance;
      if(!reduce)g.bob+=Math.sin(t*7.33)*3.8*dance;
      g.moonlight=actors.moon?actors.moon.v.light*(.1+.9*(1-actors.moon.v.sky)):0;
      g.wink=0;
      // 不意の出来事には左右で違う眉、願いが通じたときは主人公にだけ目配せ。
      if(!focus){
        if(hurt<1.16&&hurt<=joy){
          g.mouth='puzz';g.tiltT=Math.sin(Math.PI*hurt/1.16)*.7;
        }else if(joy<1.53){
          g.mouth='smile';g.tiltT=0;
          if(!reduce)g.wink=Math.sin(Math.PI*clamp((joy-.64)/.39))**2;
        }else g.tiltT=0;
        if(party.reunion!==null){
          g.look=pos((clock-party.reunion)%6<2.5?'me':'moon');
          if(!reduce&&clock-party.reunion<2.08)g.wink=Math.sin(Math.PI*clamp((clock-party.reunion-1.43)/.42))**2;
        }else if(w.stage===22&&since<1.86&&!reduce){
          g.look=since<.63||since>1.29?pos('moon'):[640,490];
        }
      }
    }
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
  // いつもは丘の下に隠れている肘から手のひらまで。手首の付け根までをつなぐ。
  function openArm(side,shoulder,elbow,palm,angle,z,curl,peel=0,point=0){
    const [x,y]=palm, wrist=[x+Math.sin(angle)*31*z,y-Math.cos(angle)*31*z];
    const skin=G.pal(g,G.SK);
    G.limb(c,g,shoulder,elbow,100*z,80*z,skin);
    G.limb(c,g,elbow,wrist,81*z,66*z,skin);
    c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);
    G.hand(c,g,{side,curl,peel,point});c.restore();
  }
  // 第六章。力をかけていた手がほどけてから、目と手が初めて離れる。
  function posture(){
    const a=actors.peak,free=W.peakFree(w);
    if(!free)releaseAt=null;
    const age=free?(reduce||releaseAt===null?10:clock-releaseAt):0;
    const ease=(delay,length)=>smooth(clamp((age-delay)/length));
    const roll=ease(.22,1.57),letGo=ease(.84,1.09),stretch=ease(1.93,.81)-ease(2.86,.92);
    const breath=ease(1.03,.55)-ease(1.6,.73);
    const tremble=reduce?0:Math.sin(t*1.46)*(1-roll)*3.7;
    // どの方法で離れたかは、岩山の姿そのものと、二人の間に開いた隙間に残す。
    a.lean=.58*(1-roll);
    a.x=950+101*roll+tremble;
    a.z=Math.min(1.05,.965*a.scale)*(1-.29*a.v.sky);
    a.y=493-151*a.v.sky+(reduce?0:a.v.sky*Math.sin(t*2)*8);
    a.h=a.z*420;
    g.x=545-41*letGo;
    g.y=263-47*letGo-16*stretch+24*breath+tremble;
    g.scale=.63+letGo*.065;
    g.grow=clamp((actors.giant.scale-1)/.60);
    g.y+=36*g.grow;
    g.moonlight=.4+.42*letGo;
    g.noRest=true;
    g.hands[0].busy=g.hands[1].busy=true;
    g.awake=1-breath;
    if(!free&&!focus){
      g.tiltT=.81;g.browT=-.52;g.mouth='flat';
      if(clock-welcome<2.4)g.look=clock-welcome<1.5?[724,142]:pos('me');
    }else if(free&&age<3.7){
      g.tiltT=lerp(.81,-.39,letGo);
      g.look=age<.87?pos('peak'):age<2.57?[833,336-stretch*207]:pos('me');
      g.mouth=age<1.92?'o':age<2.48?'smile':'laugh';
      g.browT=.83;g.blush=1;
    }else if(!focus)g.tiltT=0;
    g.relief={age,roll,letGo,stretch,breath,peel:ease(.12,1.05)*(1-ease(1.52,.58))};
  }
  function mountain(){
    const a=actors.peak,{roll}=g.relief;
    glow(741,234,310,.09+roll*.36,'162,220,255');
    const x=a.x;
    ellipse(x,490,183*a.z,16,'#231c475e');
    c.save();c.transform(a.z,0,a.z*a.lean,a.z,x,a.y);
    A.draw(c,'peak',a.v,t,{lean:a.lean,ground:(510-a.y)/a.z,blink:a.blink,look:-1,seed:a.seed,still:reduce});
    c.restore();
    if(!reduce&&roll>0){
      for(let i=0;i<32;i++){
        const q=(A.hash(i+40)+t*.23)%1,r=roll*4*Math.sin(q*Math.PI);
        star(718+A.hash(i)*173+17*Math.sin(t+3*i),430-q*350,r,'#fff4be',i+t);
      }
    }
  }
  function shoulders(){
    if(g.hidden||g.vis.sky>.96)return;
    const burden=w.stage===25,back=burden?(1-g.relief.letGo):0;
    c.save();c.translate(g.x,g.y+97);c.scale(g.scale*1.43*(1+.17*g.grow),1);
    c.globalAlpha=1-g.vis.sky;
    A.solid(c,q=>A.blob(q,[[-228,184],[-236,54],[-188,17],[-88,-18],[88,-18],[190,-3-78*back],[232,24],[234,202]]),
      G.pal(g,G.SK),[-236,-78,470,289],{hi:.12,lo:.47});
    for(let i=0;i<17;i++){
      const x=-192+i*24,y=29+Math.cos(i*.7)*7-6*back*Math.max(0,i-8),r=20+A.hash(i+342)*10;
      const green=G.pal(g,A.mix(G.MOSSD,G.MOSS,.2+.68*A.hash(i+867)));
      A.solid(c,q=>A.E(q,x,y,r,17+A.hash(i+48)*6),green,[x-r,y-22,r*2,44]);
      for(let n=0;n<5;n++)ellipse(x-11+18*A.hash(n*67+i),y-13+12*A.hash(341+i*n),3.8,2.5,'#e5e68866');
    }
    c.restore();
  }
  function unburden(){
    const {age,letGo,stretch,peel,breath}=g.relief;
    const leaf=reduce?0:Math.sin(t*1.74)*5;
    const right=g.hands[1],left=g.hands[0];
    // 確かめる間は掌を自分に向け、伸ばした後は小さな友達に向けて開く。
    const inspect=Math.sin(Math.PI*clamp((age-1.08)/1.69));
    const px=lerp(754,770,letGo)+stretch*54-inspect*26, py=lerp(249,352+leaf,letGo)-stretch*202-inspect*44;
    const x=g.x,y=g.y;
    const reach=right.reach*(age===0?1:0);
    openArm(1,[x+125,y+116],[x+162+36*letGo,y+145-stretch*57],[px-7*reach,py-22*reach],
      lerp(-2.22,-2.57,letGo)+inspect*.54-stretch*.5,.94,.12*letGo,peel,reach*right.point);
    const k=left.reach,dx=clamp((160-left.tx)/90);
    openArm(-1,[x-95,y+121],[x-184,y+129-stretch*61],
      [lerp(x-264-50*stretch,left.tx+45+dx*31,k),lerp(322-leaf-stretch*155,Math.max(103,left.ty),k)],
      lerp(.92+1.29*letGo+.71*stretch,.57,k),.85,.12*(1-stretch),0,left.point*k);
    if(breath>.01){
      c.save();c.globalAlpha=.39*breath;
      for(let i=0;i<4;i++)ellipse(x-58-i*17,y+58-9*i,22-i*3,10-i,'#ebffff');
      c.restore();
    }
  }
  function freeGiant(){
    if(w.stage<23)return;
    g.reduce=reduce;
    if(w.stage===25){posture();return;}
    g.grow=clamp((actors.giant.scale-1)/.60);
    g.moonlight=actors.moon?actors.moon.v.light*.61:0;
    if(w.stage===23||w.stage===24){
      g.hands[0].busy=true;
      const weight=reduce?0:Math.pow(Math.max(0,Math.sin(t*1.15)),4);
      g.bob+=weight*10;
      if(!focus&&clock-cheer>1.5){g.browT=-weight*.42;g.tiltT=.36+weight*.46;}
      if(w.stage===23)g.moonlight=actors.lantern.v.light;
      return;
    }
    const a=actors.giant;
    g.small=lerp(g.small,+(get('giant').size===0),1-Math.exp(-dt*7));
    g.hidden=g.small>.68;
    const f=1-smooth(clamp((g.small-.68)/.32));
    // 風景の奥から広場へ。小さくなる途中でも選択の輪と声は顔に追従する。
    g.scale=(.81-.06*g.grow-.15*g.vis.sky)*(1-g.small*.84);
    g.x=lerp(640,a.mark||640,g.small);
    g.y=lerp(248+12*g.grow,362-155*g.vis.sky,g.small);
    g.noRest=g.vis.sky>.48;
    a.z=(.65+.24*f)*(a.fit||1);
    a.y=494-177*g.vis.sky;
    g.flying=!g.hidden&&g.vis.sky>.45;
    if(g.flying){
      g.hidden=true;
      a.z=(1.31+.13*g.grow)*(1-g.small*.70);
      a.y=379+(reduce?0:Math.sin(t*1.8)*10);
    }
    if(g.hidden)g.y=a.y-142*a.z;
    a.x=g.x;
    const e=get('flower');
    g.offer=w.stage===26&&!g.hidden&&e?
      (e.owner==='giant'?1:0)+(offerAt===null?0:(e.owner==='giant'?-1:1)*(1-smooth(clamp((clock-offerAt)/.76)))):0;
    g.offer*=1-(actors.flower?.v.sky||0);
    for(const h of g.hands)h.busy=g.offer>.02||clock-g.lightClap<1.05;
    if(g.offer>.3&&!focus){g.look=pos((clock-welcome)%4<2?'me':'flower');g.mouth='smile';}
    if(g.vis.sky>.05&&!reduce)g.bob+=g.vis.sky*Math.sin(t*1.71)*11;
    if(w.stage===27&&!reduce){
      g.tap=g.vis.living;
      g.bob+=g.vis.living*3.2*Math.sin(t*7.33);
    }
  }
  function offering(){
    const a=actors.flower,k=g.offer;
    if(g.hidden)return;
    const age=clock-g.lightClap;
    if(age<1.05){
      const show=reduce?.76:Math.sin(Math.PI*age/1.05);
      const out=reduce?.5:Math.cos(age*TAU*2)*.5+.5;
      for(const s of [-1,1]){
        const x=g.x+lerp(248,38+80*out,show)*s,y=409-show*35;
        openArm(s,[g.x+168*s,378],[g.x+253*s,398],[x,y],s*(1.67+.67*out),.82,.25);
        glow(x,y,145,.65*show);
      }
      star(g.x,373,24*show,'#fff1ac',t);
      return;
    }
    if(k<.02)return;
    for(const s of [-1,1]){
      const x=lerp(g.x+236*s,a.x+46*s,k),y=lerp(385,a.y+3,k);
      openArm(s,[g.x+155*s,371],[g.x+238*s,394],[x,y],(2.08+.24*k)*s,.83,.36);
    }
    glow(a.x,a.y-50,106,k*.32,'255,213,103');
  }
  function littleFriend(){
    const a=actors.giant;
    ellipse(a.x,491,74*a.z,10,'#32264c4d');
    if(g.vis.light>.02)glow(g.x,g.y,149,.65*g.vis.light);
    G.small(c,g,a.x,a.y,a.z,t,{flying:g.flying,arms:g.vis.living*clamp(g.hands[0].reach+g.hands[1].reach+(g.flying?.54:.19)),
      dance:reduce?0:g.vis.sound*g.vis.living*.74});
  }
  function distantPeak(){
    const p=w.memory;
    if(!p)return;
    // 遠景は解放時のスケッチを一枚だけ使い、地面にいる場合は麓を夕霧に沈める。
    if(!farPeak){
      farPeak=document.createElement('canvas');farPeak.width=240;farPeak.height=280;
      const pen=farPeak.getContext('2d');
      pen.setTransform(.5,0,0,.5,120,254);
      A.draw(pen,'peak',A.visOf(p),0,{seed:4,still:true,noFx:true,look:-1});
      if(!p.a.sky){
        pen.globalCompositeOperation='destination-in';
        const fog=pen.createLinearGradient(0,-188,0,1);
        fog.addColorStop(0,'#fff');fog.addColorStop(1,'#fff0');
        pen.fillStyle=fog;pen.fillRect(-240,-508,480,560);
      }
    }
    c.save();c.translate(924,p.a.sky?186+6*Math.sin(t):307);
    const z=.30*Math.sqrt(A.scaleOf(p));c.scale(z,z);c.globalAlpha=.62;
    c.drawImage(farPeak,-240,-508,480,560);
    c.restore();
  }
  const speakerColor=id=>id==='me'?'#ffb248':id==='granny'?'#edc8fa':id==='giant'?'#acffdf':'#fff3a9';
  function frame(now) {
    requestAnimationFrame(frame);
    if(!g||!width||document.hidden||game?.hidden){last=now;return;}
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
      const [x,y]=pos(h.track);h.tx=x;
      h.ty=h.support?actors.moon.y-54*g.scale/.92:Math.max(50,y-actors[h.track].h*.46-(h.pointT?94:54));
    }
    g.grow=get('giant').size-3;
    friendship();
    freeGiant();
    G.update(g,dt);
    const h=el.height, target=Math.max(540,Math.min(720,h/widthPx*1280));
    c.setTransform(widthPx/1280,0,0,h/target,0,0);
    c.drawImage(bg.back,0,0,1280,720); BG.wind(c,name,t,false,w);sky();
    if(w.stage===26||w.stage===27)distantPeak();
    if(w.stage>=23)shoulders();
    G.drawBack(c,g,t);duet(); c.drawImage(bg.front,0,0,1280,720); BG.wind(c,name,t,true,w);
    G.drawRest(c,g,t,bg.ridge);
    if(w.stage>=23){
      glowing=2.6/Math.max(2.6,live.reduce((sum,e)=>sum+actors[e.id].v.light,0));
      if(w.stage===25){mountain();unburden();}
      if(w.stage===26)offering();
      if(g.flying)littleFriend();
      G.drawFront(c,g,t);
    }
    if(party){
      // 大勢が立つ広場。鐘を握った手で変化が隠れたり、全員の光で画面が白く飛んだりしないように。
      G.drawFront(c,g,t);
      party.lightScale=2.6/Math.max(2.6,live.reduce((sum,e)=>sum+actors[e.id].v.light,0));
    }
    if(w.stage===5||w.stage===6) {c.fillStyle=w.stage===6?'#131a4229':'#26174418';c.fillRect(0,0,1280,720);}
    for(const e of live) {
      if(e.id==='peak')continue;
      const a=actors[e.id], [x,y]=pos(e.id);
      if(a.v.light>.02) {
        const power=a.v.light*(party?party.lightScale:glowing);
        glow(x,y,175*a.scale,.54*power);
        glow(x,487,250*a.scale,.37*power);
      }
      const R=W.SPECIES[e.sp].w*a.z*(1-a.v.sky*.6);
      const floor=a.floor??e.y;
      ellipse(x,floor-2,R*.63,Math.min(13,R*.13),'#39243332');
      ellipse(x,floor-1,R*.45,Math.min(8,R*.08),'#45273030');
    }
    road();if(party)festivalSet();threads(live);
    const zIndex=e=>(actors[e.id].floor??e.y)+(e.id==='me'&&walkOff?150:actors[e.id].seated?120:e.id==='snail'&&e.owner==='me'?-5:0);
    for(const e of live.sort((a,b)=>zIndex(a)-zIndex(b)))if(e.id!=='peak')drawActor(e);
    if(g.hidden&&!g.flying)littleFriend();
    if(!party&&w.stage<23)G.drawFront(c,g,t);
    downpour();effects();
  }
  requestAnimationFrame(frame);
  root.Stage={cover,place,drop,sync,speak,wake,settle,leave,depart,wait,speed,wordCurve,lightRing};
})(window);
