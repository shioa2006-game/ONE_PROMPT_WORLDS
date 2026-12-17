(() => {
  'use strict';
  const canvas=document.querySelector('canvas');
  const c=canvas.getContext('2d',{alpha:false});
  const N=Night, {W,H}=N, X=46,Y=108, pi=Math.PI, tau=2*pi;
  const gold='#ffd983',cream='#fff6dc',pale='#b9cede',red='#ff705d',teal='#7bfff0';
  const navy='#091427',ink='#130f21',border='#a4814d';
  const serif='"Yu Mincho",YuMincho,"BIZ UDMincho","Hiragino Mincho ProN","MS PMincho",serif';
  const sans='"Yu Gothic",Meiryo,"Hiragino Kaku Gothic ProN",sans-serif';
  const storeKey='suzugitsune_v1';
  let save=null,muted=false,best=0,storageOk=true;
  try{
    const data=JSON.parse(localStorage.getItem(storeKey));
    if(data){ save=data.save;muted=!!data.muted;best=data.best||0; }
  }catch{ storageOk=false; }
  Oto.mute(muted);
  let state,screen='title',overlay='',time=0,age=0,flash=0,shake=0;
  let aim=null,power=false,angle=0,adjusted=false,flight=null,results=null;
  let effects=[],swoosh=[],hits=[],hover='',inside='',info=null;
  const mouse={x:-1,y:-1};
  const chapter=()=>state?Math.floor(state.level/6)+1:1;
  const pad=i=>('0'+i).slice(-2);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const at=(x,y,w,h)=>mouse.x>=x&&mouse.x<=x+w&&mouse.y>=y&&mouse.y<=y+h;
  function text(s,x,y,size=22,color=cream,align='center',font=sans,weight=700,max=1400){
    c.font=weight+' '+size+'px '+font;
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.fillText(s,x,y,max);
  }
  function line(pts,col,width=1,fill=false){
    c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(fill){c.fillStyle=col;c.fill();}else{c.lineWidth=width;c.strokeStyle=col;c.stroke();}
  }
  function ball(x,y,r,col,edge,w=1){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(col){c.fillStyle=col;c.fill();}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
  }
  function box(x,y,w,h,r,col,edge,lw=1){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(col){c.fillStyle=col;c.fill();}
    if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke();}
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((col,k)=>g.addColorStop(k/(cols.length-1),col));return g;
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');ball(x,y,r,g);
  }
  function diamond(x,y,r,col,fill=true){line([x,y-r,x+r,y,x,y+r,x-r,y,x,y-r],col,1.6,fill);}
  function rule(x,y,w,col=border){
    line([x-w/2,y,x+w/2,y],col);diamond(x-w/2,y,3,col);diamond(x+w/2,y,3,col);
  }
  function ornament(x,y,w,h,col=border) {
    for(let i=0;i<4;i++){
      c.save();c.translate(x+(i%2)*w,y+(i>1?h:0));c.scale(i%2?-1:1,i>1?-1:1);
      line([0,40,0,16,16,0,40,0],col,2);diamond(5,5,4,col);line([8,31,8,16,16,8,31,8],col);
      c.restore();
    }
  }
  function panel(x,y,w,h,alpha=true) {
    box(x,y,w,h,9,alpha?'#091427f7':'#0b1528',border,2);
    box(x+6,y+6,w-12,h-12,5,null,'#a380514c');
    ornament(x+6,y+6,w-12,h-12,'#c19b5f');
  }
  function heart(x,y,r,col) {
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    c.fillStyle=col;c.fill(new Path2D('M0 9 C-4 5 -12 0 -10 -5 Q-7 -12 0 -6 Q7 -12 10 -5 C12 0 4 5 0 9'));
    c.restore();
  }
  function region(id,x,y,w,h,action,disabled=false) {
    if(disabled)return false;
    hits.push({id,x,y,w,h,action});
    if(at(x,y,w,h)){inside=id;return true;}
    return false;
  }
  function button(id,label,cx,cy,w,h,fn,main=false,sz=22) {
    const x=cx-w/2,y=cy-h/2,on=region(id,x,y,w,h,fn);
    c.save();
    if(main||on){c.shadowColor=on?'#ffb45688':'#f2392433';c.shadowBlur=on?22:12;}
    box(x,y+(on?-1:0),w,h,6,main?grad(0,y,0,y+h,on?'#fa6842':'#dd3c28',on?'#b62926':'#871624'):on?'#2a3a4f':'#0a192cf7',on?'#fff2b3':main?gold:border,1.8);
    c.shadowBlur=0;
    box(x+5,y+5,w-10,h-10,3,null,main?'#ffcf797d':'#cda36852');
    if(w>160){diamond(x+18,cy,4,gold);diamond(x+w-18,cy,4,gold);}
    text(label,cx,cy,sz,on?'white':cream,'center',serif,800,w-43);
    c.restore();
  }
  function soundButton(x,y){
    const on=region('sound',x-26,y-26,52,52,toggleMute);
    ball(x,y,23,on?'#433544':navy,on?gold:border,1.5);
    line([x-13,y-5,x-8,y-5,x,y-12,x,y+12,x-8,y+5,x-13,y+5],muted?pale:gold,1,true);
    if(muted){
      line([x+5,y-5,x+14,y+5],red,2);line([x+5,y+5,x+14,y-5],red,2);
    }else for(let r of [7,13]){
      c.beginPath();c.arc(x,y,r,-.78,.78);c.strokeStyle=gold;c.lineWidth=2.2;c.stroke();
    }
  }
  function toggleMute(){ muted=!muted;Oto.mute(muted);if(!muted)Oto.play('equip');persist(); }
  function persist(){
    try{localStorage.setItem(storeKey,JSON.stringify({save,best,muted}));}
    catch{storageOk=false;}
  }
  function checkpoint(){
    save={state:JSON.parse(JSON.stringify(state)),screen,results};persist();
  }
  function music(){
    Oto.scene(overlay?'pause':screen==='play'?state.boss?'boss':'battle':
      screen==='title'?'title':screen==='end'?'end':'reward',chapter());
  }
  function clearMotion(){
    aim=flight=null;power=adjusted=false;effects=[];swoosh=[];shake=flash=0;
  }
  function change(next){
    hits=[];clearMotion();screen=next;overlay='';age=0;music();
    if(next!=='title')checkpoint();
  }
  function modal(name){
    hits=[];overlay=name;aim=null;adjusted=false;music();Oto.play('ui');
  }
  function home(){state=null;change('title');}
  function resume(){({state,results}=JSON.parse(JSON.stringify(save)));change(save.screen);Oto.play('start');}
  function start(){state=N.start();results=null;change('play');Oto.play('start');}
  function advance(id){
    if(state.tour&&!state.guard)return album();
    if(id){N.equip(state,id);Oto.play('equip');}else Oto.play('ui');
    if(state.level===17&&state.boss){
      state.journey={...state.stats};change('end');Oto.play('finish');return;
    }
    state=state.guard?N.enter(state,state.level,false,true):N.enter(state,state.level+1);
    change('play');
  }
  function album(){ Oto.play('ui');change('album'); }
  function revisit(level){
    state=N.enter({...state,tour:true,streak:0},level);
    state.hp=N.maxHp(state);
    state.charge=N.cap(state);
    change('play');Oto.play('start');
  }
  function retry(){state=N.enter(state,state.level,true);change('play');Oto.play('start');}
  function togglePower(){
    if(state.charge<N.cap(state)){Oto.play('hover');return;}
    power=!power;
    if(aim)aim=N.cast(state,angle,power);
    Oto.play(power?'power':'ui');
  }
  function point(e){
    const b=canvas.getBoundingClientRect();
    mouse.x=(e.clientX-b.left)*1440/b.width;mouse.y=(e.clientY-b.top)*810/b.height;
  }
  function active(){return !overlay&&screen==='play'&&!flight;}
  function target(){
    const x=mouse.x-X-state.x,y=mouse.y-Y-state.y;
    if(!at(X,Y,W,H)||Math.hypot(x,y)<13){aim=null;return;}
    angle=Math.atan2(y,x);aim=N.cast(state,angle,power);
  }
  function adjust(n){
    if(!active()||!aim)return;
    adjusted=true;angle+=n*.0025;aim=N.cast(state,angle,power);
  }
  canvas.onpointermove=e=>{
    const x=mouse.x,y=mouse.y;point(e);
    if(active()&&(mouse.x!==x||mouse.y!==y)){
      adjusted=false;target();
    }
  };
  canvas.onpointerleave=()=>{mouse.x=mouse.y=-1;if(active())aim=null;};
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{e.preventDefault();adjust(Math.sign(e.deltaY));};
  canvas.onpointerdown=e=>{
    Oto.unlock();
    const x=mouse.x,y=mouse.y;point(e);
    if(e.button===2){if(active())togglePower();return;}
    if(e.button!==0)return;
    const item=hits.findLast(h=>at(h.x,h.y,h.w,h.h));
    if(item){hits=[];item.action();return;}
    if(active()&&at(X,Y,W,H)){
      if(!adjusted||Math.hypot(mouse.x-x,mouse.y-y)>1)target();
      if(aim)launch();
    }
  };
  window.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(['Space','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault();
    Oto.unlock();
    if(e.code==='ArrowLeft'||e.code==='KeyA')return adjust(-1);
    if(e.code==='ArrowRight'||e.code==='KeyD')return adjust(1);
    if(e.repeat)return;
    if(e.code==='KeyM')return toggleMute();
    if(e.code==='Escape'){
      if(overlay)return modal(overlay==='retry'||overlay==='manual'?'pause':'');
      if(screen==='play')modal('pause');
      return;
    }
    if(overlay)return;
    if(active()){
      if(e.code==='Space')togglePower();
      if(e.code==='Enter'&&aim)launch();
    }else if(screen==='title'&&e.code==='Enter'){if(save)resume();else start();}
    else if(screen==='lost'&&e.code==='Enter')retry();
    else if(screen==='won'){
      if(hasLoot()){
        const k=Number(e.key)-1;
        if(k>=0&&k<=2)advance(N.choices(state)[k]);
      }else if(e.code==='Enter')advance();
    }else if(screen==='end'&&e.code==='Enter')home();
    else if(screen==='album'&&e.code==='Enter')change('end');
  };
  const bg=document.createElement('canvas'),floor=document.createElement('canvas');
  let bgKey='';
  function scenery(ch=1,end=false){
    const key=ch+'-'+end;
    if(bgKey!==key){
      bgKey=key;bg.width=1440;bg.height=810;
      Art.sky(bg.getContext('2d'),ch,end);makeFloor(ch);
    }
    c.drawImage(bg,0,0);Art.wind(c,time,ch);
  }
  function makeFloor(ch){
    floor.width=W;floor.height=H;
    const g=floor.getContext('2d');
    const base=['#102442','#12354a','#2a1e46'][ch-1];
    g.drawImage(bg,0,0,W,H);g.fillStyle=base+'f0';g.fillRect(0,0,W,H);
    g.translate(500,310);
    // 青海波と飾り紋
    for(let i=-9;i<12;i++) for(let j=-9;j<10;j++){
      const x=i*71+(j%2)*35.5,y=j*37;
      for(let k=0;k<4;k++){
        g.beginPath();g.arc(x,y,10+k*7,pi,tau);g.strokeStyle='#91d9f80b';g.stroke();
      }
    }
    g.strokeStyle='#bce5e91b';g.lineWidth=1.4;
    for(let r of [109,116,160,168,171,206,233,236,275]){
      g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
    }
    for(let i=0;i<24;i++){
      g.rotate(tau/24);
      if(i%3===0)g.stroke(new Path2D('M0 32 Q-78 111 0 160 Q78 111 0 32 M0 169 L-22 190 L0 210 L22 190Z'));
      g.stroke(new Path2D('M0 223 L0 245 M0 253 L-5 260 L0 267 L5 260 Z'));
    }
    const vg=g.createRadialGradient(0,0,149,0,0,569);
    vg.addColorStop(0,'#020a1600');vg.addColorStop(1,'#0209128c');
    g.fillStyle=vg;g.fillRect(-500,-310,1000,620);
  }
  function title(){
    scenery();
    const k=1-Math.pow(1-Math.min(age/.72,1),3);
    Art.hero(c,959+(1-k)*160,438-(1-k)*58,.943,time);
    for(let [x,y,r] of [[596,478,21],[764,228,15],[902,642,32],[1297,577,18]]){
      Art.flame(c,x,y+Math.sin(time*2+x)*8,r,time);
    }
    c.save();
    c.shadowColor='#050414';c.shadowBlur=14;c.shadowOffsetY=6;
    text('す ず ぎ つ ね　 や こ う',339,177,21,gold,'center',serif,700);
    for(let [i,char] of [...'鈴狐夜行'].entries()){
      c.save();
      c.translate(138+i*133,274+(i%2?8:-5));c.rotate(i===1?.045:-.048);
      const color=grad(0,-63,0,65,'#ffffed','#fff1ca','#efb962');
      text(char,0,0,i===0?150:138,color,'center',serif,900);
      c.restore();
    }
    c.restore();
    c.save();c.translate(610,334);c.rotate(.13);
    box(-17,-29,34,58,4,'#b3211a','#ff6541',2);
    text('夜',0,-12,22,cream,'center',serif);text('行',0,12,22,cream,'center',serif);c.restore();
    rule(343,381,438,'#b6814d');
    text('白狐を弾き、夜に灯を取り戻せ。',342,416,23,cream,'center',serif);
    if(save){
      button('resume',save.screen==='end'?'夜明けをみる':save.screen==='album'?'灯の記録':'続きから　'+pad(save.state.level+1)+' / 18',342,515,338,70,resume,true,27);
      button('new','はじめから',255,606,164,55,()=>modal('new'),false,19);
      button('help','遊び方',431,606,164,55,()=>modal('help'),false,19);
    }else{
      button('start','夜 行 を 始 め る',342,519,332,72,start,true,28);
      button('help','遊 び 方',342,615,232,56,()=>modal('help'),false,21);
    }
    if(best>0)text('歴代最高　'+best+' 連撃',342,685,19,gold,'center',serif);
    if(!storageOk)text('保存領域が使えないため、この画面を閉じるまで遊べます。',350,730,17,cream);
    soundButton(1383,57);
  }

  function burst(x,y,col,n,label='',big=false){
    effects.push({x,y,col,kind:'ring',r:big?98:57,t:0,life:.34});
    if(label)effects.push({x,y,col,label,kind:'text',big,t:0,life:.82});
    for(let i=0;i<n;i++){
      const a=Math.random()*tau,d=40+120*Math.random();
      effects.push({kind:'spark',x,y,col:i%3?col:cream,dx:Math.cos(a)*d,dy:Math.sin(a)*d,t:0,life:.27+Math.random()*.44});
    }
  }
  function launch(){
    Oto.play('launch');shake=power?7:1;
    flight={shot:aim,index:0,d:0,x:state.x,y:state.y,freeze:0,after:0,
      hp:state.enemies.map(e=>e.hp),damaged:{},used:[],sung:[],hits:0,kills:0,bonus:0};
    burst(state.x,state.y,power?gold:teal,14);swoosh=[];aim=null;
  }
  function impact(f,e){
    if(e.kind==='hit'){
      const o=state.enemies[e.id],kill=!e.hp;
      f.hp[e.id]=e.hp;f.hits=e.hit;f.damaged[e.id]=time;
      if(kill)f.kills++;
      Oto.play(kill?'kill':'hit',e.hit);
      f.freeze=kill?.061:.039;shake=kill?6:3;
      burst(o.x,o.y,kill?gold:cream,kill?23:12,'−'+e.damage,kill);
    }else if(e.kind==='wall'){
      Oto.play('wall');burst(e.x,e.y,'#aadbff',5);
    }else if(e.kind==='gate'){
      Oto.play('bell');burst(e.x,e.y,'#e5b1ff',7);
      f.x=e.toX;f.y=e.toY;burst(f.x,f.y,'#e5b1ff',7);
      swoosh=[];
    }else if(e.kind==='bell'||e.kind==='fire'){
      const bell=e.kind==='bell',obj=(bell?state.bells:state.fires).find(v=>v.id===e.id);
      (bell?f.sung:f.used).push(e.id);Oto.play(e.plus?'bell':'wall');
      f.bonus+=e.plus||0;
      burst(obj.x,obj.y,bell?gold:teal,11,e.plus?'威力 ＋'+e.plus:'');
    }
  }
  function settle(f){
    const prev=state.hp,wasReady=state.charge===N.cap(state);
    const outcome=N.resolve(state,f.shot);
    best=Math.max(best,f.hits);
    flight=null;aim=null;power=adjusted=false;swoosh=[];
    if(outcome==='play'){
      if(f.shot.hurt)burst(state.x,state.y,red,6,'体力 −'+f.shot.hurt);
      if(state.charge===N.cap(state)&&(!wasReady||f.shot.power))Oto.play('heal');
      checkpoint();
      if(at(X,Y,W,H))target();
    }else{
      results={recovery:state.hp-prev,turns:state.turn-1};
      change(outcome);Oto.play(outcome==='won'?'win':'lose');
    }
  }
  function tick(dt){
    if(overlay)return;
    age+=dt;shake=Math.max(0,shake-dt*26);flash=Math.max(0,flash-dt*3);
    effects=effects.filter(e=>(e.t+=dt)<e.life);
    const f=flight;
    if(!f)return;
    if(f.freeze>0){f.freeze-=dt;return;}
    if(f.finished){
      f.after+=dt;
      if(f.after>.26&&f.shot.danger&&!f.struck){
        f.struck=true;flash=f.shot.hurt?.84:0;shake=f.shot.hurt?8:1;
        Oto.play(f.shot.hurt?'hurt':'heal');
        burst(f.x,f.y,f.shot.hurt?red:teal,18,f.shot.hurt?'':'防いだ');
      }
      if(f.after>(f.shot.danger?.64:f.hp.some(Boolean)?.105:.5))settle(f);
      return;
    }
    f.d+=dt*(power?2150:1730);
    const events=f.shot.events;
    while(f.index<events.length){
      const e=events[f.index];
      if(f.d<e.at){
        const last=events[f.index-1];
        const start=last?.at||0;
        const p=(f.d-start)/(e.at-start);
        const x=last?(last.toX??last.x):state.x,y=last?(last.toY??last.y):state.y;
        f.x=x+(e.x-x)*p;f.y=y+(e.y-y)*p;
        break;
      }
      f.x=e.x;f.y=e.y;f.index++;
      swoosh.push([e.x,e.y]);impact(f,e);
      if(f.freeze>0){f.d=e.at;break;}
    }
    if(f.index===events.length)f.finished=true;
    swoosh.push([f.x,f.y]);while(swoosh.length>10)swoosh.shift();
  }
  function fx(){
    for(const e of effects){
      const p=e.t/e.life;
      c.globalAlpha=1-p;
      if(e.kind==='ring')ball(e.x,e.y,e.r*Math.sqrt(p),null,e.col,3*(1-p));
      if(e.kind==='spark'){
        const x=e.x+e.dx*p,y=e.y+e.dy*p+42*p*p;
        line([x,y,x+e.dx*.11,y+e.dy*.11],e.col,3*(1-p));
      }
      if(e.kind==='text'){
        c.globalAlpha=Math.min(1,(1-p)*4);
        c.save();c.shadowColor=ink;c.shadowBlur=4;c.shadowOffsetY=2;
        const y=Math.max(26,e.y-35-69*p);
        const x=Math.min(W-50,Math.max(50,e.x));
        text(e.label,x,y,e.big?44:27,e.col);
        c.restore();
      }
      c.globalAlpha=1;
    }
  }
  function route(){
    const col=power?gold:teal;
    let from=state;
    for(const ev of aim.events){
      const x=from.toX??from.x,y=from.toY??from.y;
      const pts=[x,y,ev.x,ev.y];
      line(pts,'#061329a3',6);
      line(pts,col+'5f',3.2);
      c.setLineDash([6,10]);c.lineDashOffset=-56*time;
      line(pts,col,2.8);c.setLineDash([]);
      if(Math.hypot(ev.x-x,ev.y-y)>130){
        c.save();c.translate((x+ev.x)/2,(y+ev.y)/2);
        c.rotate(Math.atan2(ev.y-y,ev.x-x));
        line([-6,-6,5,0,-6,6],col,2.5);c.restore();
      }
      if(ev.kind==='gate')diamond(ev.x,ev.y,9,'#efc4ff');
      else if(ev.kind==='wall')diamond(ev.x,ev.y,6,col);
      else if(ev.kind==='hit')ball(ev.x,ev.y,6,cream,gold,1.6);
      from=ev;
    }
    ball(aim.x,aim.y,12,null,col,1.6);ball(aim.x,aim.y,3,col);
  }
  function portal(g){
    const {x,y}=g;
    glow(x,y,63,'#c17aff88');
    ball(x,y,37,'#291944','#dda2ff',2.5);
    ball(x,y,33,null,'#a880e4');
    c.save();c.translate(x,y);c.rotate(time*(g.id?1:-1));
    for(let i=0;i<8;i++){c.rotate(pi/4);diamond(37,0,4,'#f4beff');}
    c.restore();
    for(let f of [-1,1])line([x+f*11,y-13,x+f*13,y+17],'#ffa995',5);
    line([x-20,y-16,x,y-14,x+20,y-16],'#ffdec2',5);
    line([x-18,y-5,x+18,y-5],'#ffc18e',3);
    diamond(x,y+6,6,'#f5c3ff');
  }
  function enemy(e){
    const {x,y,r,id}=e,hp=flight?flight.hp[id]:e.hp;
    if(!hp)return;
    const targeted=aim&&aim.hp[id]<hp,dead=targeted&&!aim.hp[id],hot=e.cd===1&&!dead;
    const watch=hot?red:dead?gold:targeted?teal:null;
    if(watch){
      glow(x,y,r+45,watch+'75');
      ball(x,y,r+6+2*Math.sin(time*6),null,watch,2.4);
    }
    if(hot)for(let i=0;i<3;i++){
      const a=time*1.4+i*tau/3;diamond(x+(r+8)*Math.cos(a),y+(r+8)*Math.sin(a),4,red);
    }
    ball(x,y+3,r+2,'#020b1c99','#02091aaa',5);
    const hurt=flight&&flight.damaged[id]!=null?Math.max(0,1-(time-flight.damaged[id])/.19):0;
    drawYokai(c,e.type,x,y+Math.sin(time*2+id)*1.9,r,time,hurt);
    // 左に残り体力、右に次の反撃。予告中も元の値を残す。
    const lift=!flight&&Math.abs(state.x-x)<92&&Math.abs(state.y-y-r-15)<44;
    const cy=y+(lift?-1:1)*(r+15);
    if(dead&&Math.abs(state.y-(y+(lift?1:-1)*(r+19)))+Math.abs(state.x-x)>64){
      const top=y+(lift?1:-1)*(r+19);
      box(x-25,top-12,50,24,5,gold);text('退治',x,top,16,ink);
    }
    const left=targeted?83:47,right=e.atk>1?69:45;
    const lx=x-(left+right)/2;
    box(lx,cy-14,left+right,28,7,'#060f21',dead?gold:hot?red:'#7798b5',1.3);
    if(hot)box(lx+left,cy-13,right-1,26,5,'#a1212d');
    heart(lx+11,cy,6.6,dead?gold:cream);
    if(targeted)text(hp+'→'+aim.hp[id],lx+22,cy,17,dead?gold:teal,'left',sans,800,left-25);
    else text(hp,lx+30,cy,18,cream);
    line([lx+left,cy-10,lx+left,cy+10],'#64849b');
    const q=lx+left;
    ball(q+12,cy,7,null,hot?cream:'#ffb477',1.8);
    line([q+12,cy-4,q+12,cy,q+15,cy+2],hot?cream:'#ffb477',1.7);
    text(e.cd,q+31,cy,18,hot?cream:'#ffca96');
    if(e.atk>1)text('×'+e.atk,q+53,cy,15,hot?cream:'#ff9974');
  }
  function player(x,y){
    const col=power?gold:teal;
    if(flight){
      for(let i=1;i<swoosh.length;i++){
        const pts=swoosh[i-1].concat(swoosh[i]);
        line(pts,col+'42',i*4.6);line(pts,col+'e6',i*1.5);
      }
    }
    glow(x,y,70,col+'8a');ball(x,y,25,'#143957',col,2.6);
    ball(x,y,30+Math.sin(time*4)*2,null,col+'72',1.4);
    Art.foxHead(c,x,y+3,24,time,true,flight?.12*Math.sin(time*15):0);
    if(aim){
      c.save();c.translate(x,y);c.rotate(angle);line([45,0,32,-8,34,0,32,8],col,1,true);c.restore();
    }
  }
  function board(){
    box(X-9,Y-9,W+18,H+18,13,'#201c2c','#a16a42',3);
    c.save();c.translate(X,Y);c.drawImage(floor,0,0);
    box(0,0,W,H,5,null,'#ffcc77',2);box(6,6,W-12,H-12,4,null,'#d99a513e');
    ornament(6,6,W-12,H-12,'#d69b5f');
    for(let i=1;i<10;i++){diamond(i*100,0,4,gold);diamond(i*100,H,4,gold);}
    for(let i=1;i<6;i++){diamond(0,i*H/6,4,gold);diamond(W,i*H/6,4,gold);}
    for(const o of state.gates)portal(o);
    for(const o of state.fires)if(!flight||!flight.used.includes(o.id)){
      Art.flame(c,o.x,o.y,20,time);
      if(aim?.events.some(e=>e.kind==='fire'&&e.id===o.id))ball(o.x,o.y,33,null,teal,2);
    }
    for(const o of state.bells){
      const lit=aim?.events.some(e=>e.kind==='bell'&&e.id===o.id);
      ball(o.x,o.y,32,'#3c2935',lit?gold:'#70442d',lit?3:1.6);
      const used=flight?.sung.includes(o.id);
      if(used)c.globalAlpha=.55;
      Art.bell(c,o.x,o.y+1,o.r,.09*Math.sin(time*3)+Number(!!used)*Math.sin(time*30)*.35);
      c.globalAlpha=1;
    }
    if(aim)route();
    const f=flight;
    if(f?.finished&&f.shot.danger){
      const p=Math.min(1,f.after/.26);
      for(const o of f.shot.attackers){
        const x=o.x*(1-p)+p*f.x,y=o.y*(1-p)+p*f.y;
        line([o.x,o.y,x,y],'#ff776450',6);glow(x,y,38,'#f72e23');ball(x,y,9,'#fff8ba',red,3);
      }
    }
    for(const e of state.enemies)enemy(e);
    player(f?f.x:state.x,f?f.y:state.y);
    if(f?.hits>=2){
      box(422,15,156,49,10,'#181429e6',gold);
      text(f.hits+' 連 撃',500,40,29,gold,'center',serif);
    }
    fx();
    if(!f&&!overlay&&state.level===0&&state.turn===1){
      text('あなた',185,242,18,teal);
      if(!aim?.hits){
        c.globalAlpha=.7+.2*Math.sin(time*4);
        for(let i=0;i<6;i++){
          const x=287+i*47+10*Math.sin(time*4);line([x-10,300,x,310,x-10,320],gold,3.3);
        }
        c.globalAlpha=1;
      }
      const ok=aim?.hits;
      box(513,156,304,54,8,ok?'#9c2424':'#081428ef',gold,2);
      text(ok?'そのままクリック！':'提灯にカーソルを合わせる',665,183,21,cream);
      line([656,210,665,222,674,210],gold,1,true);
    }
    c.restore();
  }

  const lampKind=i=>state.lamps[i]>=N.goal(i)?2:state.lamps[i]?1:0;
  function topbar(){
    box(36,19,1019,66,9,'#071325eb','#947147',1.4);
    text('第 '+['一','二','三'][chapter()-1]+' 章',66,51,19,gold,'left',serif);
    text(N.regions[chapter()-1],164,51,26,cream,'left',serif);
    line([327,34,327,69],border);
    text(pad(state.level+1),352,51,28,gold,'left',serif);
    text('／18',394,52,16,pale,'left');
    text(state.name,461,51,26,cream,'left',serif);
    for(let i=0;i<6;i++){
      const x=773+i*49,here=state.level%6;
      const idx=state.level-here+i;
      if(i===here)box(x-21,24,42,56,7,'#6c2526',gold,1.5);
      drawLamp(c,x,52,47,lampKind(idx),chapter(),time+i);
    }
    soundButton(1100,51);
    button('manual','遊び方',1202,51,124,48,()=>modal('direct'),false,18);
    button('pause','中 断',1338,51,124,48,()=>modal('pause'),false,18);
  }
  function recommend(){
    const s=state;
    if(info)return info;
    if(at(749,18,293,66))return ['夜道の灯','勝利すると提灯に火がともる。','この夜は一射で'+N.goal(s.level)+'撃あてると','金の灯に変わる。'];
    if(s.level===0)return s.turn===1?['最初の一射','白狐で妖怪をすべて退治。','マウスで狙いをつけて','クリックで放とう。']:['もう一度狙おう','白狐は止まった所から飛ぶ。','提灯にカーソルを合わせ、','金の枠が出たらクリック。'];
    if(s.level===1&&!s.fires.length)return ['返り討ちに注意','敵の下は 体力 と 反撃までの手数。','時計が赤い敵は、この一射で','倒さないと攻撃してくる。'];
    if(s.level===2&&s.turn===1)return ['金の鈴','鈴で跳ね返ると、その先の','威力が１つ上がる。','１射につき、鈴１つに１回。'];
    if(s.level===6&&s.turn<=2)return ['紫の鳥居','くぐると対の鳥居へ移動。','進む向きはそのまま。','通り抜けた先の線を見よう。'];
    if(s.level===7&&s.turn===1)return ['太鼓の一撃','時計の横の「×２」は、','体力を２つ奪うしるし。','反撃前に倒せば無傷で済む。'];
    if(s.level<4&&s.fires.length)return ['残った狐火','青い火を通り抜けると、','その先の威力が上がる。','使うまでこの場に残る。'];
    if(s.charge===N.cap(s))return ['奥義・天駆け','次の一射が伸び、威力が'+(N.has(s,'moon')?'３':'２')+'倍に。','右クリックかスペースで準備。','もう一度押すと解除。'];
    if(s.guard)return ['門番の陣','門番を退治すれば、','この地の主が姿を現す。','奥義の力は持ち越せる。'];
    if(s.boss)return ['主のいる夜','大きな妖怪は反撃も強い。','小さな妖怪が残す狐火で','大きな一撃を狙おう。'];
    if(s.level>=4&&s.turn===1)return ['金の灯を狙うなら','一射で'+N.goal(s.level)+'撃以上あてて勝つと、','この夜の提灯が金色に。','連撃なしでも先へ進める。'];
    if(s.fires.length>=2)return ['狐火をつなぐ','いくつも拾えば威力も重なる。','跳ね返る前に通れる火も','探してみよう。'];
    return ['狙いを微調整','マウスで大まかに狙ったら、','ホイールか ← → で微調整。','クリックか Enter で放つ。'];
  }
  function side(){
    const s=state;
    panel(1073,99,328,638);
    info=null;
    const cx=1237;
    ball(1135,166,40,'#162e46',border,1.6);
    Art.foxHead(c,1135,168,36,time,false,-.1);
    text('鈴 狐',1193,143,25,cream,'left',serif);
    text(s.hp+' / '+N.maxHp(s),1374,145,22,cream,'right');
    for(let i=0;i<N.maxHp(s);i++){
      const x=1200+i*169/(N.maxHp(s)-1);
      const gone=aim&&i>=s.hp-aim.hurt&&i<s.hp;
      heart(x,181,N.maxHp(s)>8?7:9,i>=s.hp?'#3a4152':gone?'#ffac7b':red);
      if(gone)line([x-7,174,x+7,188],ink,2);
    }
    if(s.shield)text('護り ＋2',1341,208,15,teal);
    const ready=s.charge===N.cap(s);
    const over=region('power',1094,226,286,108,()=>{if(active())togglePower();},!ready||!!flight);
    if(at(1094,226,286,108))info=['奥義・天駆け','妖怪に命中するたび力がたまる。','発動すると次の一射が伸び、','威力が'+(N.has(s,'moon')?'３':'２')+'倍になる。'];
    box(1094,226,286,108,8,power?'#922126':ready?'#513222':'#121f36',ready?gold:over?cream:'#4a6072',ready?2:1);
    Art.flame(c,1128,270,18,time,ready);
    text(ready?'威力'+(N.has(s,'moon')?'３':'２')+'倍・飛距離増':'天駆け',1158,255,ready?17:23,ready?gold:cream,'left',serif,700,ready?143:100);
    text(s.charge+' / '+N.cap(s),1357,255,20,ready?gold:pale,'right');
    for(let i=0;i<N.cap(s);i++){
      const w=204/N.cap(s);
      box(1157+i*w,276,w-4,7,2,i>=s.charge?'#3e4c62':ready?gold:teal);
    }
    text(power?'次の一射で発動　もう一度で解除':ready?'右クリック / スペースで準備':'命中でたまる奥義',cx,308,17,ready?gold:pale,'center',sans,700,269);
    text('御 守 り',cx,366,21,gold,'center',serif);
    rule(1135,367,61);rule(1339,367,61);
    for(let i=0;i<8;i++){
      const x=1136+i%4*68,y=420+Math.floor(i/4)*81,id=s.items[i];
      if(id){
        const on=at(x-31,y-35,62,80);
        const lit=(aim||flight?.shot)?.skills.includes(id);
        if(lit){
          box(x-30,y-36,60,76,7,'#62411d91',gold,1.5);
          glow(x,y,41,'#ffb64461');
        }
        if(on){
          const d=N.charms[id];
          info=[d[0],d[1],'',id==='feast'?'勝利した時に発動。':id==='life'?'体力上限に反映済み。':'効く一射では金枠で表示。'];
          glow(x,y,48,'#ffbf4f77');
        }
        drawCharm(c,id,x,y-6,on?62:54);
        text(N.charms[id][0],x,y+28,15,on||lit?gold:cream);
      }else{
        diamond(x,y,16,'#3a495b',false);diamond(x,y,4,'#43536a');
      }
    }
    rule(cx,552,256);
    const advice=recommend();
    text(advice[0],cx,588,22,gold,'center',serif);
    advice.slice(1).forEach((v,i)=>text(v,cx,630+29*i,17.5,cream,'center',sans,600,286));
  }
  function bottom(){
    const s=state;
    box(37,750,1364,50,8,'#061326f7','#836744');
    text('第 '+s.turn+' 手',68,775,19,gold,'left',serif);
    line([159,761,159,789],border);
    if(flight){
      const f=flight;
      text(f.finished&&f.shot.danger?'妖怪の反撃！':f.hits?f.hits+' 撃　　退治 '+f.kills+' 体':'飛翔中',204,775,22,f.finished&&f.shot.danger?red:cream,'left');
      if(f.bonus)text('威力 ＋'+f.bonus,600,775,19,teal);
      if(f.shot.skills.length)text('御守り　'+f.shot.skills.map(id=>N.charms[id][0]).join('・'),1366,775,18,gold,'right',sans,700,585);
    }else if(aim){
      text('予 告',196,775,18,pale,'left');
      text('命中　'+aim.hits+' 撃',300,775,20,aim.hits?teal:pale,'left');
      text('退治　'+aim.kills+' 体',481,775,20,aim.kills?gold:pale,'left');
      text(aim.hurt?'受ける傷　−'+aim.hurt:'受ける傷　なし',679,775,20,aim.hurt?red:cream,'left');
      if(s.level>0)text(s.streak>=N.goal(s.level)?'金の灯 達成':N.goal(s.level)+'連撃で金の灯',1026,775,17,Math.max(aim.hits,s.streak)>=N.goal(s.level)?gold:pale);
      text(aim.hurt>=s.hp?'体力が尽きる！':aim.hits?'クリックで放つ':'妖怪に当たりません',1358,775,19,aim.hurt>=s.hp?red:aim.hits?gold:pale,'right');
    }else{
      text('マウスで狙い、クリックで放つ',199,775,19,cream,'left');
      heart(665,775,9,cream);text('妖怪の体力',688,775,18,pale,'left');
      ball(886,775,9,null,'#ffb477',2);line([886,769,886,775,891,778],'#ffb477',1.8);
      text('反撃までの手数',908,775,18,'#ffcb95','left');
      text('赤い時計に注意',1359,775,18,red,'right');
    }
  }
  function play(){
    scenery(chapter());
    rect(0,0,1440,810,'#01061d52');
    c.save();
    if(shake)c.translate(shake*Math.sin(time*158),shake*Math.cos(time*148));
    board();c.restore();
    topbar();side();bottom();
    if(flash>0){
      c.globalAlpha=flash;
      rect(0,0,1440,810,grad(0,0,0,810,'#fc372093','#ff000000','#f73c2766'));
      c.globalAlpha=1;
    }
  }

  const tale=[
    '提灯の中から、小さな鈴の音。消えた灯がひとつ戻った。',
    '家々の軒に赤い灯。道の先で、金色の鈴が鳴っている。',
    '「あの子の鈴だ」　寝ぼけた声が、雨戸の奥から聞こえた。',
    '川面に灯が映り、向こう岸まで光の橋が架かった。',
    '烏が落とした文には、ひとこと。『天の鈴を、もういちど。』',
    '大門の向こうは、まっ白な雪。水の都は凍っていた。',
    '鈴の音が氷を伝う。薄い月が二つ、三つと割れた。',
    '雪の下でも、太鼓の音を覚えていた足が踊り出す。',
    '運河を流れる花灯に、願いが書いてある。『朝が来ますように』',
    '小さなかまくらの窓が、ほう、と橙色に染まった。',
    '水門がきしむ。御殿の白い影が、静かに振り向いた。',
    '「空へお行き」　溶けた氷の中から、天へ続く糸が伸びた。',
    '糸の下に、灯をともした町が二つ。遠くまで来た。',
    'ひとつ星が流れるたび、地上にまた灯がひとつ。',
    '千の柱に、千の鈴。どれも鳴らずに夜を待っていた。',
    '太鼓の最後の響きが消えると、どこかで子供が狐を呼んだ。',
    '雲が切れた。夜のてっぺんで、天の鈴が揺れている。',
    '白狐の胸の鈴が、天の鈴と、同じ音で鳴った。'
  ];
  const hasLoot=()=>!state.tour&&!state.guard&&state.level%2===1&&state.level<17;
  function inventory(){
    if(!state.items.length)return;
    panel(14,36,143,737);
    text('手持ち',85,83,22,gold,'center',serif);
    rule(85,115,86);
    let inspect;
    state.items.forEach((id,k)=>{
      const cy=164+k*84,on=at(24,cy-39,122,79);
      if(on){
        box(25,cy-37,120,75,6,'#57392a',gold);
        inspect=N.charms[id];
      }
      drawCharm(c,id,54,cy,65);
      text(N.charms[id][0],108,cy,17,on?gold:cream,'center',serif,700,57);
    });
    text('のせて確認',85,743,16,pale);
    if(inspect){
      box(348,319,744,60,8,'#1e3544',gold,1.3);
      text('手持ちの'+inspect[0]+'　　'+inspect[1],720,349,21,cream);
    }
  }
  function result(){
    const won=screen==='won',s=state,loot=won&&hasLoot(),last=s.boss&&s.level===17;
    scenery(chapter());
    rect(0,0,1440,810,'#04092083');
    const name=s.guard?N.stages[s.level][0]:(N.guards[s.level+1]||N.stages[s.level+1])?.[0];
    const y=loot?36:133;
    panel(loot?172:280,y,loot?1096:880,loot?737:541);
    if(won){
      const special=s.streak>=N.goal(s.level);
      if(!s.guard){
        const k=special?2:1;
        const x=loot?322:395;
        for(const xx of [x,1440-x]){
          const cy=y+107;
          glow(xx,cy,113,special?'#ffb42958':'#ff4c3444');
          c.save();c.translate(xx,cy);
          c.rotate(.075*Math.sin(time*2+xx));
          drawLamp(c,0,0,133+11*Math.exp(-age*4),k,chapter(),time);
          c.restore();
          for(let i=0;i<12;i++){
            const t=(age*.57+i*.1)%1;
            c.globalAlpha=Math.sin(pi*t);
            diamond(xx+Math.cos(19*i+time*.7)*(45+27*t),cy+75-155*t,2+i%3,gold);
          }
          c.globalAlpha=1;
        }
      }
      text('第 '+pad(s.level+1)+' 夜　　'+s.name,720,y+52,21,gold,'center',serif);
      text(s.guard?'門 が 開 い た':s.boss?'主 を 鎮 め た':special?'金 の 灯 が と も っ た':'夜 道 に 灯 が 戻 っ た',720,y+119,42,special?gold:cream,'center',serif);
      rule(720,y+168,502);
      text(s.guard?'空気が変わった。門の向こうに、大きな気配がある。':tale[s.level],720,y+209,22,cream,'center',serif,700,821);
      text(results.turns+' 手　　今夜の最高 '+s.streak+' 連撃　　 体力 '+s.hp+' / '+N.maxHp(s)+(results.recovery?' （＋'+results.recovery+'）':''),720,y+262,18,teal);
      if(loot){
        text('御守りを一つ選んで、次の夜道へ',720,y+324,24,gold,'center',serif);
        N.choices(s).forEach((id,i)=>{
          const d=N.charms[id],x=390+330*i,cy=548;
          const on=region('pick'+id,x-153,cy-160,306,320,()=>advance(id));
          c.save();c.translate(x,cy+(on?-6:0));
          box(-153,-160,306,320,10,grad(0,-160,0,160,on?'#39425a':'#1c2a45','#0e182b'),on?gold:'#907147',on?2.5:1.3);
          ornament(-146,-153,292,306);
          glow(0,-50,125,on?'#ffb44b5a':'#f5b95b24');
          drawCharm(c,id,0,-53+Math.sin(time*2+i)*3,166);
          text(d[0],0,64,28,cream,'center',serif);
          text(d[1],0,115,18,on?gold:pale,'center',sans,700,282);
          text(i+1,-120,-127,17,gold);
          c.restore();
        });
        text('次の道　'+name,720,741,18,pale);
        inventory();
      }else{
        if(s.tour&&!s.guard)text('記録　'+s.lamps[s.level]+' 連撃　／　金の灯は '+N.goal(s.level)+' 連撃から',720,y+341,22,gold,'center',serif);
        else if(last)Art.bell(c,720,476,37,.22*Math.sin(time*3));
        else text('次の道　　'+name,720,y+341,24,gold,'center',serif);
        button('next',s.guard?'主に挑む':s.tour?'灯の記録へ':last?'夜明けへ':'先 に 進 む',720,y+434,322,68,()=>advance(),true,26);
      }
    }else{
      Art.foxHead(c,720,249,63,time,false,.18);
      text('鈴 の 音 が 遠 の い た',720,356,39,cream,'center',serif);
      text('体力と奥義が満ちた状態で、この戦いから再挑戦できます。',720,433,20,pale);
      text('赤い時計の妖怪を倒せば、反撃を防げます。',720,473,20,gold);
      button('retry','も う 一 度',720,558,286,65,retry,true,25);
    }
    button('home',s.tour?'灯の記録':'表題へ',1328,59,108,49,s.tour?album:home,false,18);soundButton(1328,120);
  }
  function ending(){
    scenery(3,true);
    const s=state.journey;
    rect(0,0,1440,810,grad(0,0,1440,0,'#080d22bc','#070a1e7e','#17101f00'));
    Art.hero(c,1017,458,.81,time);
    text('鈴 狐 夜 行',349,158,26,gold,'center',serif);rule(349,200,362);
    text('夜 明 け の 音',349,272,55,cream,'center',serif,900);
    ['天の鈴がひとたび鳴ると、','千の鈴が、千の朝を連れてきた。','一番早起きの子供だけが、','屋根を渡る白い尾を見たという。'].forEach((v,i)=>text(v,349,366+i*41,23,cream,'center',serif));
    text(s.shots+' 手　　'+s.kills+' 体退治　　最高 '+s.best+' 連撃',349,573,19,gold);
    button('album','灯 の 記 録',226,679,232,64,album,true,23);
    button('home','表 題 へ',476,679,214,64,home,false,23);soundButton(1372,62);
  }
  function collection(){
    scenery(3,true);
    panel(126,30,1188,750);
    const count=state.lamps.filter((n,i)=>n>=N.goal(i)).length;
    text('灯 の 記 録',720,87,38,gold,'center',serif);
    text(count===18?'すべての灯が金に輝き、町じゅうの鈴が鳴り響く。':'金の灯　'+count+' / 18　　提灯を選ぶと、今の御守りでその夜をもう一度遊べます。',720,145,20,cream);
    for(let row=0;row<3;row++){
      const cy=248+row*164;
      text(N.regions[row],263,cy-15,24,cream,'center',serif);
      text('金の灯　'+(row===2?'４撃':'３撃')+(row?'':' ※'),263,cy+23,17,gold);
      for(let j=0;j<6;j++){
        const i=row*6+j,x=449+143*j;
        const on=region('night'+i,x-66,cy-74,132,154,()=>revisit(i));
        if(on)box(x-66,cy-74,132,154,9,'#5743398c',gold);
        drawLamp(c,x,cy-15,on?116:104,lampKind(i),row+1,time+j);
        text(pad(i+1)+' 夜　'+state.lamps[i]+' 撃',x,cy+57,16,on?gold:cream);
      }
    }
    rule(720,670,994);
    text('※ 第一夜は１撃、第二夜は２撃。１射での最高連撃を記録。',505,720,17,pale);
    button('ending','夜明けへ',944,722,173,51,()=>change('end'),false,19);
    button('home','表題へ',1140,722,173,51,home,false,19);
    soundButton(1365,68);
  }
  function manual(){
    panel(240,52,960,706,false);
    text('夜 行 の 手 引 き',720,123,37,gold,'center',serif);rule(720,171,588);
    const rows=[
      ['一射','白狐で妖怪をすべて退治し、十八の夜道に灯を戻そう。','マウスで狙い、クリックで放つ。白狐は壁や妖怪で跳ね返る。'],
      ['照準','線は実際の軌道。下の予告に命中数と受ける傷が出る。','ホイールか ← → で微調整。Enter でも放てる。'],
      ['反撃','妖怪の左の数は体力。１撃の基本威力は２。','右の時計が赤い妖怪は、この一射で倒さないと反撃する。'],
      ['威力','敵が残す青い狐火を拾うか、金の鈴で跳ねると以後の威力が＋１。','効果はその一射の間、１つにつき１回。紫の鳥居は対の出口へ。'],
      ['奥義','命中で力がたまると、右クリックかスペースで奥義を準備・解除。','次の一射が伸び、威力が２倍に。御守りはカーソルをのせて確認。']
    ];
    rows.forEach(([head,a,b],i)=>{
      const y=220+i*89;
      text(head,350,y+12,23,gold,'center',serif);
      text(a,432,y,19,cream,'left',sans,700,718);
      text(b,432,y+31,18,pale,'left',sans,600,718);
    });
    button('back','戻 る',720,689,250,57,()=>modal(overlay==='manual'?'pause':''),true);
  }
  function menu(){
    hits=[];inside='';rect(0,0,1440,810,'#03091ec2');
    if(['manual','direct','help'].includes(overlay)){manual();return;}
    if(overlay==='pause'){
      panel(462,112,516,590,false);
      text('ひ と 休 み',720,188,36,cream,'center',serif);rule(720,233,278);
      button('back','夜行に戻る',720,296,300,63,()=>modal(''),true);
      button('manual','遊び方',720,378,300,57,()=>modal('manual'));
      button('retry','この戦いをやり直す',720,455,300,57,()=>modal('retry'),false,20);
      button('home',state.tour?'灯の記録へ':'表題へ',720,532,300,57,state.tour?album:home);
      text(storageOk?'一射ごとに自動保存':'保存領域を利用できません',720,603,17,pale);
      text('Esc で戻る　　 M で音の切替',720,644,17,pale);
    }else{
      panel(350,218,740,375,false);
      const fresh=overlay==='new';
      text(fresh?'はじめから遊びますか？':'この戦いをやり直しますか？',720,310,32,gold,'center',serif);
      text(fresh?'前の旅の記録は、最高連撃を残して上書きされます。':'御守りはそのまま、体力と奥義を満たして再挑戦します。',720,396,20,cream);
      button('cancel','やめる',566,495,232,61,()=>modal(fresh?'':'pause'));
      button('confirm',fresh?'はじめる':'やり直す',874,495,232,61,fresh?start:retry,true);
    }
  }
  let prev=performance.now();
  function frame(now){
    const dt=Math.max(0,Math.min(.06,(now-prev)/1000));prev=now;
    time+=dt;tick(dt);hits=[];inside='';
    c.lineCap=c.lineJoin='round';
    if(screen==='title')title();
    else if(screen==='play')play();
    else if(screen==='end')ending();
    else if(screen==='album')collection();
    else result();
    if(overlay)menu();
    if(hover!==inside){hover=inside;if(hover)Oto.play('hover');}
    canvas.style.cursor=inside?'pointer':active()&&at(X,Y,W,H)?'crosshair':'default';
    requestAnimationFrame(frame);
  }
  music();requestAnimationFrame(frame);
})();
