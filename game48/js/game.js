(()=>{
'use strict';
const W=World,{icon:I,crown}=Art, $=sel=>document.querySelector(sel);
const stage=$('#stage'),ui=$('#ui'),overlay=$('#overlay'),ctx=$('#scene').getContext('2d');
const key='onePrompt.game48.kinTree.v1';
let s=null,view='title',selected=[],pick=null,hover=null,motion=null,walking=false,route=[],page=0,modal='',returnTo='',memoryPage=0,journeyMsg='',mute=false,toastTimer,portraitList=[],sparks=[],lastTime=0,history=[];
let volatileSave=null,shadeVisit=null,ghost=null,floats=[];
const get=id=>W.kid(s,id),ids=()=>view==='scout'?selected:s.run.party;
const b=(act,label,cls='btn',attrs='')=>'<button class="'+cls+'" data-act="'+act+'" '+attrs+'>'+label+'</button>';
const circle=(a,i,label)=>b(a,I(i),'circle','title="'+label+'" aria-label="'+label+'"');
const soundBtn=()=>circle('audio',mute?'silent':'audio',mute?'音を出す':'音を消す');
const controls=()=>'<div class="topright">'+circle('help','help','遊び方')+soundBtn()+'</div>';
const primary=(a,l,disabled=false,cls='')=>b(a,l+I('next'),'action '+cls,disabled?'disabled':'');
const join=arr=>arr.map(i=>get(i).name).join('・');
const tags=k=>k.genes.map(i=>'<span class="tag g'+i+'">'+W.genes[i]+'</span>').join('');
const twist=k=>W.combo(k)?'<span class="tag fusion">'+W.combo(k).name+'</span>':'';
const hr='<div class="hr"></div>';
const num=(n,max)=>'<b>'+n+'</b> / '+max;
function save(){
  s.selected=selected.slice();
  const data=JSON.stringify(s);
  try{localStorage.setItem(key,data);volatileSave=null}
  catch{volatileSave=data;$('#error').textContent='このブラウザでは記録できません。タブを閉じると旅の記録が消えます。'}
}
function read(){
  try{
    const data=JSON.parse(volatileSave||localStorage.getItem(key));
    if(data?.v===1&&data.roster.length===6&&Array.isArray(data.road)&&Array.isArray(data.plots))return data;
  }catch{}
  return null;
}
function fit(){
  const ratio=Math.min(innerWidth/1440,innerHeight/810);
  stage.style.transform='translate(-50%,-50%) scale('+ratio+')';
}
window.addEventListener('resize',fit);fit();
function notice(line){
  const el=$('#notice');el.textContent=line;el.className='show';
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',2300);
}
function portrait(k,height=114,pose='idle',kind='kid'){
  let n=portraitList.push({k,height,pose,kind});
  return '<canvas class="portrait" data-art="'+(n-1)+'" width="'+height*2+'" height="'+Math.ceil(height*2.16)+'" style="width:'+height+'px;height:'+height*1.08+'px" aria-hidden="true"></canvas>';
}
function paintPortraits(t,init=false){
  for(const cv of document.querySelectorAll('.portrait')){
    const a=portraitList[+cv.dataset.art];
    if(!a||(!init&&a.kind==='tree'))continue;
    const c=cv.getContext('2d');
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,cv.width,cv.height);
    Flora[a.kind](c,a.k,a.height/2,a.height*1.034,a.height,t,a.pose);
  }
}
function burst(x,y,count=24){
  for(let j=0;j<count;j++){
    const a=6.283*j/count,v=60+Math.random()*138;
    sparks.push({x,y,dx:Math.sin(a)*v,dy:Math.cos(a)*v-44,start:performance.now(),r:Math.random()*4+2});
  }
}
function floatAt(p,text,tone){
  const [x,y]=Board.points[p];
  floats=floats.filter(f=>Math.abs(f.x-x)>92||Math.abs(f.y-y)>30);
  floats.push({x,y,text,tone,start:performance.now()});
}
function drawFloats(ms){
  ctx.save();ctx.font='bold 17px Meiryo,sans-serif';
  ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';
  floats=floats.filter(f=>{
    const a=(ms-f.start)/1100;
    if(a>=1)return false;
    ctx.globalAlpha=Math.min(1,(1-a)*3);ctx.strokeStyle='#153d39';ctx.fillStyle=f.tone;
    const y=Math.max(111,f.y-42-39*Math.sqrt(a));
    ctx.strokeText(f.text,f.x,y);ctx.fillText(f.text,f.x,y);return true;
  });
  ctx.restore();
}
function frame(ms){
  requestAnimationFrame(frame);
  if(ms-lastTime<31)return;
  lastTime=ms;
  const t=ms/1000;
  ctx.save();
  if(['walk','song','root','scout','awakening'].includes(view)){
    Board.draw(ctx,t,s,{reading:view==='scout',ending:view==='awakening',ids:ids(),hover,motion});
    drawFloats(ms);
  }else if(view==='title'||view==='intro'||view==='ending'){
    Land.draw(ctx,view==='ending'?'end':'title',t,s?.trees.length||0);
    const actors=view==='ending'?W.members(s):W.members(s,[1,2,3]);
    const positions=[[869,733,200],[716,708,161],[1022,711,164]];
    [1,2,0].forEach(i=>{
      if(!actors[i])return;
      const [x,y,h]=positions[i];
      ctx.save();ctx.translate(x,y);if(i!==2)ctx.scale(-1,1);
      Flora.kid(ctx,actors[i],0,0,h,t,view==='ending'?'happy':'back');ctx.restore();
    });
  }else{
    Land.draw(ctx,'hill',t,s.trees.length);
    if(view==='plant'||view==='grove')drawGrove(t);
  }
  sparks=sparks.filter(e=>{
    const d=(ms-e.start)/1000;
    if(d>.89)return false;
    ctx.globalAlpha=1-d/.89;ctx.fillStyle=e.r>4?'#ffdd55':'#ffffde';
    const x=e.x+e.dx*d,y=e.y+e.dy*d+105*d*d;
    ctx.beginPath();ctx.moveTo(x,y-e.r*2);ctx.lineTo(x+e.r,y);ctx.lineTo(x,y+e.r*2);ctx.lineTo(x-e.r,y);ctx.fill();
    return true;
  });
  ctx.restore();
  if(ms%132<36)paintPortraits(t);
}
function header(title){
  const n=s.tuned.length;
  return '<header><div class="brand"><span class="round">'+I('tree',32)+'</span>'+title+'<b>第 '+s.trip+' の旅</b></div>'+
    '<span class="stat" title="雨音を六つ以上、丘に届けよう">'+I('song')+'雨音 '+(n>W.goal?n+' つ '+I('tick',18):num(n,W.goal))+'</span>'+
    '<span class="stat" title="持ち帰ったしずく4つごとに、水筒の容量＋1（最大16）">'+I('drop')+'丘のしずく <b>'+s.bank+'</b></span>'+
    '<span class="stat">'+I('tree')+'丘の木 <b>'+s.trees.length+'</b></span>'+
    '<nav>'+b('book',I('book',22)+'一族の記録')+circle('help','help','遊び方')+soundBtn()+circle('menu','menu','メニュー')+'</nav></header>';
}
function title(){
  const has=read();
  return controls()+'<section class="logo">'+crown+'<h1>家系樹</h1><div class="sub">― きみの木陰で、また会おう ―</div>'+
    '<p>旅から帰った子は木になり、<br>その実から、面影を継いだ子が生まれる。</p>'+
    (has?primary('resume','つづきから')+b('new','はじめから','secondary btn'):primary('new','はじめる'))+'</section>';
}
function intro(){
  return controls()+'<section class="intro paper">'+crown+'<h2>雨を忘れた丘</h2>'+
    '<p>最後に雨が降ったのは、<br>おばあちゃんがまだ歩いていた頃。<br>今では、丘でいちばん大きな木だ。</p>'+
    '<p>芽吹き族の長であるあなたは、<br>三人ずつ、芽の子を荒野に送り出す。</p>'+
    '<p>遺跡に眠る<b class="ochre">六つの雨音</b>を丘に持ち帰り、<br>子孫の手で、東の源泉に雨を呼ぼう。</p>'+
    primary('team','芽の子たちに会う')+'</section>';
}
function card(k){
  const on=selected.includes(k.id),power=k.genes.map(g=>W.powers[g]).join('・');
  return b('choose:'+k.id,'<div class="sky" style="--tint:'+Flora.colors[k.genes[0]]+'5a">'+portrait(k,127,on?'happy':'idle')+'</div>'+
    '<span class="born">'+(s.born.includes(k.id)?'新芽 ・ ':'')+k.gen+'代目</span><span class="check">'+I(on?'tick':'plus',21)+'</span>'+
    '<h3>'+k.name+'</h3>'+tags(k)+twist(k)+'<div class="powers">'+power+'</div>',
    'card paper'+(on?' chosen':''),'data-kid="'+k.id+'" aria-pressed="'+on+'"');
}
function clue(){
  if(s.tuned.length>=6)return '東の源泉へ、二つの特徴を継いだ子を連れていこう。';
  const left=W.ruins.filter(r=>s.seen.includes(r.p)&&!s.tuned.includes(r.p));
  if(!left.length)return '霧の中の金色の光が遺跡の目印。新しい道をひらこう。';
  return left.slice(0,2).map(r=>'<b class="goldtext">'+r.name+'</b>　'+(r.need.length?r.need.map(i=>W.genes[i]).join('・'):'誰でも歌える')).join('<br>');
}
function team(){
  return header('故郷の丘')+'<section class="team"><div class="heading paper line"><h2>旅に出る三人を選ぼう</h2><span>探索隊　'+num(selected.length,3)+'</span></div>'+
    '<div class="deck">'+W.members(s,s.roster).map(card).join('')+'</div></section>'+
    '<section class="dark panel"><div class="line"><h2>旅の支度</h2><span>'+I('drop')+' 水筒 '+W.capacity(s)+'</span></div>'+
    '<div class="order">'+[0,1,2].map(i=>{const k=get(selected[i]);return k?b('choose:'+k.id,portrait(k,68)+'<small>'+k.name+'</small>','slot filled','title="探索隊から外す"'):'<span class="slot">'+(i+1)+'</span>'}).join('')+'</div>'+
    '<p>'+(s.tuned.length>=6?'六つの雨音がそろった。':'遺跡で雨音を聴き、丘へ帰ろう。<br>仲間の力で通れる道が変わるよ。')+'</p>'+
    '<div class="hint" style="margin-top:12px">'+clue()+'</div>'+
    '<div id="bio">'+(selected.length?bio(get(selected.at(-1))):'芽の子にカーソルを合わせると、家族のことやひと言が読めます。')+'</div>'+
    '<div class="actions">'+b('scout',I('map')+' 荒野の地図を見る','btn flat')+primary('depart','荒野へ旅立つ',selected.length!==3,'gold wide')+'</div></section>';
}
function bio(k){
  const f=W.combo(k);
  return '<b>'+k.name+'</b>「'+W.sayings[k.voice]+'」<br>'+(k.parents.length?'親木　'+join(k.parents):'丘の古い種から生まれた子')+(f?'<br><b>'+f.name+'</b>　'+f.effect:'');
}
function render(){
  portraitList=[];hover=null;
  Music.scene(view);
  if(!['walk','song','root','scout'].includes(view))motion=null;
  const parts={title,intro,team,scout:mapView,walk:mapView,root:mapView,song:mapView,plant:grove,grove,birth,awakening,ending};
  ui.innerHTML=parts[view]();
  if(['walk','song','root','scout'].includes(view))Board.stamp(s,ids());
  if(view==='awakening')Board.stamp(s,[],true);
  paintPortraits(performance.now()/1000,true);
  if(view==='song'||view==='root')show(view);
}
function go(next){view=next;modal='';overlay.innerHTML='';floats=[];ghost=null;shadeVisit=null;$('#notice').className='';render()}
function enter(){
  selected=s.phase==='team'?(s.selected||[]):[];pick=s.run?.party[0];history=[];journeyMsg='';
  if(s.phase==='plant')setupPlant();
  go(s.phase);
}
// 荒野では、マスに触れた時点で費用と行き先を同時に見せる。
function terrain(p){
  const c=W.map[p],r=s.run,party=ids(),field=view!=='scout',visited=s.road.includes(p);
  if(!s.seen.includes(p))return [c.ruin?'遠い遺跡':p===W.spring?'涸れた源泉':'霧の向こう',c.ruin?'金色に光る場所から、かすかな音がする。':p===W.spring?'六つの雨音を丘に届け、二つの特徴を継ぐ子と訪れよう。':'近くを歩くと、霧の下の地形が見えます。'];
  let note=[];
  const g=W.gate(s,p,party),shade=s.wild.filter(t=>t.p===p),restore=field?W.refill(s,p):0;
  if(shade.length)note.push(join(shade.slice(0,3).map(t=>t.id))+(shade.length>3?'たち':'')+'の木陰');
  if(g)note.push(g);
  else if(typeof c.kind==='number'&&!visited)note.push(W.has(s,c.kind,party).name+'の'+W.genes[c.kind]+'で道を開けます');
  else if(c.kind==='arch'&&!visited)note.push('花合わせで門を開けます');
  else if(c.kind==='ruin'){
    const need=W.need(s,p,party);
    note.push(s.tuned.includes(p)?'歌碑に響く、丘に届けた雨音':r?.song!=null?'雨音は一旅にひとつ':need.length?need.join('・')+'があれば歌える':'雨音を聴けます');
  }else if(p===W.home)note.push('帰った子は丘の木になります');
  else if(p===W.spring)note.push(W.ready(s,party)||'雨を呼ぶ準備ができました');
  else if(c.drop&&!s.looted.includes(p)&&!r?.found.includes(p))note.push('しずく＋1。丘に持ち帰ろう');
  else if(c.kind==='well'&&!field)note.push('一旅に一度、水＋3');
  else if(visited&&c.kind!=='well')note.push('かつて歩いた道');
  else if(c.kind==='plain')note.push('見晴らしのよい草原');
  if(restore)note.push('水＋'+restore);
  if(r?.used.includes(p)&&!restore&&(shade.length||c.kind==='well'||s.tuned.includes(p)))note.push('休憩済み');
  return [W.tileName(p),note.join('　')];
}
function hint(p){
  let a,d,cost='',cls='';
  if(p===null){
    a=view==='scout'?'旅の下見':'歩き方';
    d=view==='scout'?'地形にカーソルを合わせて、必要な力を調べよう。':'光る隣のマスをクリック。歩いた道は、遠くを押してまとめて移動。';
  }else{
    [a,d]=terrain(p);
    if(view!=='scout'){
      const r=s.run,path=W.path(s,r.p,p);
      if(path.length){
        const f=W.predict(s,path),dry=f.stopped<path.length||(!f.water&&p!==W.home);
        const back=W.path(s,p,W.home);
        const homeward={...s,run:{...r,water:f.water,used:r.used.concat(path)}};
        const danger=W.predict(homeward,back).stopped<back.length;
        cls=dry||danger?'warn':'';
        cost=path.length+'歩　'+(dry?'水切れ注意':'残り水 '+f.water);
        if(p===W.spring&&!W.ready(s))cost=path.length+'歩　雨を呼べる';
        else if(p!==W.home&&!dry)cost+='<br><small>そこから丘まで '+back.length+'歩'+(danger?'・補給が必要':'')+'</small>';
      }else cost=p===r.p?'現在地':!s.seen.includes(p)?'未探索':W.gate(s,p)?'通れません':'手前から進もう';
    }
  }
  return '<div><h3>'+a+'</h3><span>'+d+'</span></div><b class="'+cls+'">'+cost+'</b>';
}
function mapView(){
  const r=s.run,read=view==='scout';
  const map='<section id="map">'+W.map.map(c=>{
    const [x,y]=Board.points[c.p];
    const name=s.seen.includes(c.p)?W.tileName(c.p):'霧';
    return '<button class="hex" data-p="'+c.p+'" aria-label="'+name+'" style="left:'+(x-33)+'px;top:'+(y-38)+'px"></button>';
  }).join('')+'</section><div id="forecast" class="paper line">'+hint(null)+'</div>';
  const heading=header(read?'旅の下見':'荒野の地図');
  if(read)return heading+map+'<section class="dark panel narrow"><h2>遺跡を探そう</h2><p>霧の中の金の光は、雨音が眠る遺跡。<br>好きな六つの音を丘へ届けよう。</p>'+hr+
    '<h3>選んだ仲間の力</h3><p>'+(selected.map(id=>tags(get(id))).join(' ')||'まだ誰も選んでいません')+'</p>'+
    '<div class="hint">'+clue()+'</div>'+hr+'<p>今の仲間で通れる難所は緑の札、ほかの力がいる場所は赤い札です。</p><div class="actions">'+b('team',I('back')+' 編成に戻る','action gold')+'</div></section>';
  const homePath=W.path(s,r.p,W.home),back=W.predict(s,homePath);
  const risk=back.stopped<homePath.length,song=r.song!==null;
  const msg=journeyMsg||(s.tuned.length>=6?W.ready(s)||'いよいよ東の源泉へ。これまでに届けた雨音を響かせよう。':!r.steps?'光る隣のマスから進もう。金色の遺跡に雨音が眠っている。':song?'雨音は一旅にひとつ。無事に丘まで届けよう。':'霧の中の光をたどり、遺跡で雨音を聴こう。');
  const backLine=!r.steps?'出発前なら編成に戻れます':risk?'歩いた道は'+homePath.length+'歩・途中で水切れ<br><small>近道か、水場を探してみよう</small>':'既知の道で'+homePath.length+'歩　帰還時の水 '+back.water;
  const rest=shadeVisit&&get(shadeVisit.id);
  const text=rest?b('person:'+rest.id,portrait(rest,76,'idle','tree')+
    '<span><small>第 '+shadeVisit.trip+' の旅の若木</small><br><b class="goldtext">'+rest.name+'の木陰で水＋'+shadeVisit.heal+'</b><br><small>思い出を読む '+I('next',17)+'</small></span>','remember'):msg;
  return heading+map+'<aside class="dark panel narrow travel"><div class="line"><h2>水筒</h2><span class="water '+(risk?'goldtext':'')+'">'+num(r.water,r.max)+'</span></div>'+
    '<div class="gauge">'+Array.from({length:r.max},(_,i)=>'<i class="'+(i<r.water?'wet':'')+'"></i>').join('')+'</div>'+
    '<div class="line"><small>一歩ごとに水 −1</small><small>水場で回復</small></div>'+
    '<div class="travelers">'+W.members(s).map(k=>b('person:'+k.id,portrait(k,76)+'<b>'+k.name+'</b><small>'+k.genes.map(i=>W.genes[i]).join('・')+'</small>','traveler')).join('')+'</div>'+
    '<div class="line haul"><span>'+I('drop',23)+' しずく <b>'+r.bag+'</b></span><span class="goldtext">'+I('song',22)+' '+(song?W.map[r.song].ruin.song:'まだ空っぽ')+'</span></div>'+
    '<div class="hint" id="journey">'+text+'</div>'+
    '<div class="actions"><div class="center '+(risk?'danger':'')+'">'+backLine+'</div>'+
    (r.steps?b('home',I('home')+' 丘へ帰る','action gold'):b('change',I('back')+' 編成に戻る','btn flat'))+'</div></aside>';
}
function startWalk(p,force=false){
  if(walking||s.phase!=='walk')return;
  const r=s.run;
  if(p===r.p&&W.map[p].ruin&&r.song===null&&!s.tuned.includes(p)&&!W.need(s,p).length){
    s.phase='song';save();go('song');return;
  }
  const path=W.path(s,r.p,p);
  if(!path.length){notice(p===r.p?'今、ここにいます。':s.seen.includes(p)&&W.gate(s,p)||'光る隣のマスから進みましょう。');return}
  const f=W.predict(s,path);
  if(!force&&(f.stopped<path.length||(!f.water&&p!==W.home&&(p!==W.spring||W.ready(s))))) {
    show('risk',p);return;
  }
  walking=true;route=path;shadeVisit=null;walkOne();
}
function walkOne(){
  const r=s.run,from=r.p,p=route.shift(),result=W.step(s,p);
  if(!result){walking=false;return}
  const len=route.length?93:192;
  motion={from,at:performance.now(),len};
  if(result.pick||result.heal||result.guide)burst(...Board.points[p],18);
  if(result.shade)shadeVisit={...result.shade,heal:result.heal};
  if(result.heal)floatAt(p,'水 ＋'+result.heal,'#9bffff');
  else if(result.pick)floatAt(p,'しずく ＋1','#fff3a7');
  else if(result.guide)floatAt(p,'開通！','#fff9ba');
  Music.sound(result.guide?'gate':result.pick?'drop':result.heal?'heal':'step');
  if(result.notes.length)journeyMsg=result.notes.join('　');
  else if(!route.length){
    if(!W.ready(s))journeyMsg='東の源泉へ。これまでに届けた雨音を響かせよう。';
    else if(r.song!==null)journeyMsg='雨音を手に入れた。丘で待つ仲間に届けよう。';
    else if(result.isNew&&r.steps%4===0){
      const k=W.members(s)[r.steps%r.party.length];journeyMsg=k.name+'「'+W.sayings[k.voice]+'」';
    }else journeyMsg='金の光は遺跡。しずくは丘に4つ届けるごとに、水筒の容量が1増えるよ。';
  }
  save();
  if(s.phase==='walk'){
    render();
    if(!route.length){walking=false;return}
    setTimeout(walkOne,len);
  }else{
    route=[];
    Board.stamp(s,r.party);
    setTimeout(()=>{
      walking=false;
      if(s.phase==='plant'){setupPlant();Music.sound('land')}
      if(s.phase==='song')Music.sound('song',p);
      if(s.phase==='root')Music.sound('root');
      if(s.phase==='ending'){Music.sound('finish');go('awakening');Music.finale(s.tuned);return}
      go(s.phase);
    },len+60);
  }
}
const plotPos=slot=>[92+slot%7*132+Math.floor(slot/7)%2*34,290+Math.floor(slot%35/7)*109];
function setupPlant(){
  history=[];page=W.page(s);
  pick=s.run.party.find(i=>!s.plots.some(t=>t.id===i))??s.run.party.at(-1);
}
function drawGrove(t){
  const all=(view==='plant'?[...s.trees,...s.plots]:s.trees).filter(a=>Math.floor(a.slot/35)===page).sort((a,b)=>a.slot-b.slot);
  if(ghost!==null&&!modal&&pick&&view==='plant'&&!all.some(a=>a.slot===ghost)){
    const [x,y]=plotPos(ghost);
    ctx.save();ctx.globalAlpha=.63;
    Flora.tree(ctx,get(pick),x,y+10,100,t);
    ctx.lineWidth=4;ctx.strokeStyle='#fff6a4';ctx.setLineDash([6,5]);
    for(const a of all)if(a.id!==pick&&W.near(a.slot,ghost)){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...plotPos(a.slot));ctx.stroke();
    }
    ctx.restore();
  }
  for(const a of view==='plant'?s.plots:[]){
    const partner=W.matches(s,a)[a.choice];
    if(!partner)continue;
    const other=all.find(v=>v.id===partner.id);
    if(!other)continue;
    const [x,y]=plotPos(a.slot),[xx,yy]=plotPos(other.slot);
    ctx.save();ctx.lineWidth=6;ctx.strokeStyle='#fff9b0';ctx.shadowColor='#fb7121';ctx.shadowBlur=7;
    ctx.setLineDash([7,4]);ctx.lineDashOffset=t*-10;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();ctx.restore();
  }
  for(const a of all){
    const [x,y]=plotPos(a.slot);
    Flora.tree(ctx,get(a.id),x,y+11,view==='plant'&&pick===a.id?105:94,t);
  }
}
function plantRow(id){
  const a=get(id),t=s.plots.find(o=>o.id===id),options=t?W.matches(s,t):[];
  let desc='空いた場所に植えよう',image=a,trait=tags(a);
  if(t){
    image={...a,...W.preview(s,id)};
    desc=options.length?get(options[t.choice].id).name+' と実を結ぶ':'単独で実を結ぶ';
    trait=tags(image)+twist(image)+(W.combo(image)?'<small class="ability">'+W.combo(image).effect+'</small>':'');
  }
  return '<div class="plantRow '+(pick===id?'sel':'')+'">'+b('select:'+id,portrait(image,71)+'<div><strong>'+a.name+(t?' の子':'')+'</strong><small>'+desc+'</small>'+trait+'</div>','')+
    (options.length>1?b('pair:'+id,I('swap',21),'circle','aria-label="継ぐ特徴を切り替える" title="継ぐ相手や特徴を切り替える"'):'')+'</div>';
}
function grove(){
  const planting=view==='plant',r=s.run,all=planting?[...s.trees,...s.plots]:s.trees,log=s.logs.at(-1),lost=planting&&!r.party.length;
  let head='',side='',buttons='';
  const last=Math.floor((s.trees.at(-1)?.slot||0)/35);
  if(planting){
    const gain=W.capacity(s)-r.max;
    head='<h2>'+(lost?'荒野に根を下ろした':'おかえり、芽の子たち')+'</h2><p>'+
      (lost?'三人の木が、次の旅の目印になります。':(log.song!==null?'「'+W.map[log.song].ruin.song+'」を届けた　':'')+'しずく ＋'+r.bag+'　'+(gain?'水筒の容量 ＋'+gain:r.max===16?'水筒は最大容量':'次の水筒まで あと'+(4-s.bank%4)+'つ'))+'<br>'+
      (s.wild.filter(o=>o.trip===s.trip).map(o=>get(o.id).name).join('・')?(s.wild.filter(o=>o.trip===s.trip).map(o=>get(o.id).name).join('・')+'は荒野の木に。'):r.steps+'歩の旅を終えた。')+'</p>';
    const done=s.plots.length===r.party.length;
    side=lost?'<h2>次の春へ</h2><p>雨音としずくは荒野に残った。<br>けれど、開いた道は消えない。</p>'+hr+'<p>丘に眠る種が、空いた場所を埋めてくれます。</p><div class="order">'+W.members(s,r.start).map(k=>portrait(k,101,'idle','tree')).join('')+'</div><div class="actions">'+primary('bloom','眠る種を起こす',false,'gold')+'</div>':
      '<div class="line"><h2>木を植えよう</h2><span>'+num(s.plots.length,r.party.length)+'</span></div><p>子を選んで、丘の空き地をクリック。<br>上下左右の木からも特徴を継ぎます。</p>'+
      '<div class="plantList">'+r.party.map(plantRow).join('')+'</div>'+
      '<p>'+(done?(s.plots.some(t=>W.matches(s,t).length>1)?I('swap',20)+' で隣から継ぐ特徴を選べます。<br>':'')+'子の姿を見ながら植え直せます。':'親の最初の特徴は必ず継ぎます。明るい空き地は隣に木があります。')+'</p>'+
      '<div class="actions"><div class="row">'+b('undo',I('back',18)+' 一つ戻す','btn flat',history.length?'':'disabled')+b('auto',I('leaf',19)+' おまかせ','btn flat',done?'disabled':'')+'</div>'+primary('bloom','春を迎える',!done,'gold')+'</div>';
  }else{
    head='<h2>一族の森</h2><p>木を選ぶと旅の思い出を読めます。'+(last?'　区画 '+(page+1)+' / '+(last+1):'')+'</p>';
    const active=get(pick);
    side=(active?details(active):'<h2>はじまりの丘</h2><p>旅を終えた子はここに根づきます。</p>')+
      '<div class="actions">'+(last?'<div class="row">'+b('prevGrove','前の区画','btn flat',page?'':'disabled')+b('nextGrove','次の区画','btn flat',page===last?'disabled':'')+'</div>':'')+b('leaveGrove',I('back')+' 戻る','btn flat')+'</div>';
  }
  for(let i=page*35;i<(page+1)*35;i++){
    const tree=all.find(o=>o.slot===i),[x,y]=plotPos(i);
    if(tree){
      const a=get(tree.id);
      buttons+=b(s.plots.includes(tree)?'select:'+a.id:planting?'person:'+a.id:'tree:'+a.id,'<span>'+a.name+'</span>','plot'+(pick===a.id?' mark':''),'style="left:'+(x-57)+'px;top:'+(y-44)+'px"');
    }else if(planting&&!lost)buttons+=b('put:'+i,I('plus',26),'plot empty'+(all.some(t=>W.near(t.slot,i))?' near':''),'aria-label="空き地 '+(i+1)+'" style="left:'+(x-47)+'px;top:'+(y-27)+'px"');
  }
  return header(planting?'帰還と植樹':'故郷の丘')+'<div class="groveHead paper line">'+head+'</div>'+buttons+'<aside class="dark panel plant">'+side+'</aside>';
}
function put(slot,auto=false){
  if(!pick)return;
  const prev=JSON.stringify(s.plots);
  if(W.place(s,pick,slot)){
    if(!auto)history.push(prev);
    pick=s.run.party.find(id=>!s.plots.some(t=>t.id===id))||pick;
    burst(...plotPos(slot));
    if(!auto){Music.sound('plant');save();render()}
  }
}
function autoPlant(){
  history.push(JSON.stringify(s.plots));
  for(const i of s.run.party){
    if(s.plots.some(t=>t.id===i))continue;
    pick=i;
    const trees=[...s.trees,...s.plots];
    const choices=[];
    for(let slot=page*35;slot<(page+1)*35;slot++){
      if(trees.some(t=>t.slot===slot))continue;
      const near=trees.filter(t=>W.near(t.slot,slot));
      const [x,y]=plotPos(slot);
      choices.push({slot,score:near.length*600-Math.abs(x-500)-Math.abs(y-490)});
    }
    put(choices.sort((a,b)=>b.score-a.score)[0].slot,true);
  }
  Music.sound('plant');save();render();
}
function birth(){
  return header('芽吹きの春')+'<section class="birth"><h2>新しい命が、芽を出した</h2><p>親の木をクリックすると、その子の旅の記憶をたどれます。</p><div class="birthCards">'+
    W.members(s,s.born).map((k,n)=>'<div class="paper baby" style="animation-delay:'+(.12*n)+'s"><div class="parents row">'+
      (k.parents.length?k.parents.map(i=>b('person:'+i,portrait(get(i),59,'idle','tree')+get(i).name,'')).join(I('plus',16)):I('leaf',32)+' 丘に眠っていた種')+'</div>'+
      '<span class="sparkle">'+I('star',27)+'</span>'+portrait(k,150,'happy')+'<h2>'+k.name+'</h2>'+tags(k)+twist(k)+
      '<p>'+k.genes.map(i=>W.powers[i]).join('・')+'<br><span class="ochre">'+(W.combo(k)?.effect||'第 '+k.gen+' 代')+'</span></p>'+
      '<div class="words">「'+W.sayings[k.voice]+'」</div></div>').join('')+'</div>'+primary('next','次の旅を計画する')+'</section>';
}
function awakening(){
  return '<section class="awake dark"><div class="row">'+W.members(s).map(k=>portrait(k,90,'happy')).join('')+'</div><h2>雨が、降る。</h2><p>'+join(s.run.party)+'が<br>丘で覚えた雨音を歌う。<br>荒野のすべての根が、こたえる。</p>'+hr+'<div class="choir">'+s.tuned.map(p=>'<span>'+I('song',17)+' '+W.map[p].ruin.song+'</span>').join('')+'</div>'+primary('ending','雨を追いかけて',false,'gold')+'</section>';
}
function ending(){
  const ancestor=get(s.trees[0]?.id),wild=get(s.wild[0]?.id);
  return controls()+'<section class="epilogue paper">'+crown+'<h2>きみの木陰で、また会おう</h2>'+
    '<p>雨は、歩いた道をなぞって丘まで帰った。<br>'+(wild?'荒野の'+wild.name+'の枝を、ゆっくり揺らし、':'草の間の、小さな足跡を満たし、')+'<br>最初の春に植えた'+(ancestor?.name||'みんな')+'の葉を鳴らした。</p>'+
    '<p>「ねえ、聞こえる？　おかえり、だって」<br>今度は、どの木の下で生まれよう。</p>'+hr+
    '<h3>'+s.trip+' 度の旅　'+s.trees.length+' 本の家系樹</h3><p>荒野の若木 '+s.wild.length+' 本　雨音 '+s.tuned.length+' つ</p>'+
    '<div class="row">'+b('book',I('book')+'一族の記録')+b('title','タイトルへ','btn')+'</div></section>';
}
function details(k){
  const family=k.parents.map(i=>b('person:'+i,get(i).name,'btn')).join(' ');
  const a=s.trees.find(t=>t.id===k.id)||s.wild.find(t=>t.id===k.id);
  return '<div class="treeInfo"><div class="row">'+portrait(k,106)+(a?portrait(k,128,'idle','tree'):'')+'</div>'+
    '<h2>'+k.name+'</h2><small>第 '+k.gen+' 代'+(a?'　・　第 '+a.trip+' の旅':'')+'</small><p>'+tags(k)+twist(k)+'</p>'+
    '<p>'+k.genes.map(g=>W.powers[g]).join('・')+'<br>'+(W.combo(k)?.effect||'')+'</p>'+
    '<p class="serif">「'+W.sayings[k.voice]+'」</p><p>'+(k.memory||'')+(k.rest||'')+'</p>'+
    (family?'<div class="row">親木 '+family+'</div>':'丘の古い種から生まれた子')+'</div>';
}
function book(){
  const logs=s.logs.slice().reverse(),part=logs.slice(memoryPage*4,memoryPage*4+4);
  return '<h2>一族の記録</h2><div class="row">'+b('grove',I('tree')+'丘を眺める')+b('songs',I('song')+'雨音の記憶')+'</div>'+
    '<h3>旅の日記</h3><div class="history">'+(part.map(l=>'<article><b>第 '+l.trip+' の旅</b><div>'+l.steps+'歩　しずく '+l.bag+' つ<br>'+(l.song!==null?W.map[l.song].ruin.song:'帰還 '+l.back.length+' 人')+'</div>'+
    l.ids.map(i=>b('person:'+i,(l.back.includes(i)?'':I('tree',17))+get(i).name,'btn','title="'+(l.back.includes(i)?'帰還':'荒野の木')+'"')).join('')+'</article>').join('')||'初めての旅が終わると、ここに記録が残ります。')+'</div>'+
    (logs.length>4?'<div class="row">'+b('older','もっと前へ','btn',logs.length<=memoryPage*4+4?'disabled':'')+b('newer','最近の旅へ','btn',memoryPage?'':'disabled')+'</div>':'')+
    '<small>名前から親木をたどれます。木の印は荒野の若木です。</small>';
}
function help(){
  return '<h2>旅の手引き</h2><div class="help"><section><h3>一　雨を呼ぶには</h3><p>金色に光る遺跡で雨音を聴き、丘に帰ります。一旅にひとつ、八つのうち六つ集めたら、二つの特徴を継いだ子と東の源泉へ。</p>'+
    '<h3>二　荒野を歩く</h3><p>光る隣のマスへ一歩で水を1消費。難所は一度突破すると、後の旅でも通れます。歩いた道は行き先を押して一気に移動。水場や響く遺跡では一旅に一度ずつ水が戻ります。</p>'+
    '<h3>三　引き返す目安</h3><p>「丘へ帰る」は最短経路を自動で歩きます。水が尽きたら一人が若木になり、水を4残します。次の旅では木陰のあるマスで水＋2。全員が木になると今回の荷物は失います。</p></section>'+
    '<section><h3>四　丘と世代交代</h3><p>しずくを4つ持ち帰るたび水筒の容量＋1、最大16。帰った子を上下左右に並べて植えると、親の最初の特徴に、隣の木の特徴と顔立ちを受け継ぎます。荒野に残った子の分は丘の貯え種が芽吹きます。</p>'+
    '<h3>五　特別な花合わせ</h3><p>一人の中で次の二つがそろうと、星の門を開く力と特技が宿ります。</p>'+
    W.combos.map((f,i)=>'<div style="margin-top:9px">'+tags({genes:[i*2,i*2+1]})+' <b>'+f.name+'</b><br>'+f.effect+'</div>').join('')+
    '</section></div>';
}
const fixed=['root','song'];
let breadcrumb=[];
function show(type,id=0){
  const r=s.run;
  modal=type;
  let content='',wide=false;
  const cancel=b('close','やめる','btn plain');
  if(type==='menu')content='<h2>旅のひと休み</h2><p>行動ごとにこのブラウザに自動保存します。<br>続きはタイトルから再開できます。</p><div class="actions">'+b('close','旅に戻る','action')+b('title','タイトルへ戻る')+'</div>';
  if(type==='new')content='<h2>新しい一族を育てますか？</h2><p>今の一族の記録を上書きします。</p><div class="row">'+cancel+b('begin','はじめから','action')+'</div>';
  if(type==='risk')content='<h2>水が尽きそうです</h2><p>進むと、丘に戻る前に水が尽きます。<br>'+(r.party.length>1?'一人がこの地に根づき、残る仲間に水を4託します。':'最後の一人が根づくと、荷物を持ち帰れません。')+'</p><div class="row">'+cancel+b('force:'+id,'それでも進む','action')+'</div>';
  if(type==='help'){content=help();wide=true}
  if(type==='book'){content=book();wide=true}
  if(type==='songs'){
    content='<h2>雨音の記憶</h2><div class="history">'+(s.tuned.map(p=>{const a=W.map[p].ruin;return '<article><div><b>'+a.name+'　・　'+a.song+'</b><br>'+a.story+'</div>'+b('play:'+p,I('audio')+'聴く')+'</article>'}).join('')||'まだ雨音を持ち帰っていません。')+'</div>'+b('backBook','記録に戻る');wide=true;
  }
  if(type==='person'){
    const kids=s.people.filter(k=>k.parents.includes(id));
    content=details(get(id))+(kids.length?hr+'<h3>この木から生まれた子</h3><div class="row children">'+kids.map(k=>b('person:'+k.id,portrait(k,62)+k.name,'')).join('')+'</div>':'')+
      (breadcrumb.length?hr+b('crumb',I('back')+'戻る','btn plain'):'');
  }
  if(type==='song'){
    const a=W.map[r.p].ruin;
    content='<div class="ochre">'+I('song',42)+'</div><h2>'+a.name+'</h2><h3>「'+a.song+'」</h3><p class="serif">'+a.story.replace('。','。<br>')+'</p>'+
      '<p class="explain note">雨音は一旅にひとつ。丘に帰ると記録され、<br>次の旅からここで水を補給できます。<br>しずく＋2'+(W.gift(s,2)?'　星鳴りで水＋3':'')+'</p>'+
      '<div class="row">'+b('decline','あとにする','btn plain')+b('listen',I('song')+'雨音を預かる','action')+'</div>';
  }
  if(type==='root'){
    content='<h2>ここで、木になるよ</h2><p>水が尽きました。'+(r.party.length>1?'この場所に根を下ろし、<br>仲間に水を4残す子を選んでください。':'最後の子も荒野に根を下ろします。<br>荷物は失いますが、開いた道は残ります。')+'</p>'+
      '<div class="row">'+W.members(s).map(k=>b('root:'+k.id,portrait(k,112)+'<b>'+k.name+'</b>'+tags(k)+'<small>木になる</small>','sacrifice')).join('')+'</div>'+
      '<p class="note">次の旅から、この場所の木陰で水＋2。<br>丘では同じ系統の古い種が目を覚まします。</p>';
  }
  overlay.innerHTML='<div class="veil"><section class="popup '+(wide?'wider':'')+'" role="dialog" aria-modal="true">'+(fixed.includes(type)?'':b('close',I('close'),'circle x','aria-label="閉じる"'))+content+'</section></div>';
  paintPortraits(performance.now()/1000,true);
}
function close(){
  if(fixed.includes(modal))return;
  modal='';overlay.innerHTML='';breadcrumb=[];
}
function act(action){
  const [a,str]=action.split(':'),v=+str;
  if(a==='audio'){
    mute=!mute;Music.mute(mute);
    try{localStorage.setItem(key+'.mute',String(mute))}catch{}
    document.querySelectorAll('[data-act="audio"]').forEach(el=>el.outerHTML=soundBtn());
    if(!mute)Music.sound('pick');return;
  }
  Music.start();
  if(walking)return;
  switch(a){
    case 'new': if(read())show('new');else act('begin');break;
    case 'begin':s=W.fresh();selected=[];save();Music.sound('go');go('intro');break;
    case 'team':go('team');break;
    case 'resume':s=read();if(s)enter();break;
    case 'title':s=read()||W.fresh();selected=[];go('title');break;
    case 'help':case 'menu':show(a);break;
    case 'book':memoryPage=0;show(a);break;
    case 'older':memoryPage++;show('book');break;
    case 'newer':memoryPage--;show('book');break;
    case 'songs':show('songs');break;
    case 'play':Music.sound('song',v);break;
    case 'backBook':show('book');break;
    case 'grove':
      if(view!=='grove'){returnTo=view;historyPick=pick}
      pick=s.trees.at(-1)?.id;page=Math.floor((s.trees.at(-1)?.slot||0)/35);go('grove');break;
    case 'prevGrove':case 'nextGrove':
      page+=a==='prevGrove'?-1:1;pick=s.trees.find(t=>Math.floor(t.slot/35)===page)?.id;render();break;
    case 'tree':pick=v;render();break;
    case 'leaveGrove':pick=historyPick;if(returnTo==='plant')page=W.page(s);go(returnTo);break;
    case 'person':
      if(modal==='book')breadcrumb=['book'];
      else if(modal==='person')breadcrumb.push(detailId);
      else breadcrumb=[];
      detailId=v;show('person',v);break;
    case 'crumb':{
      const i=breadcrumb.pop();if(i==='book')show('book');else{detailId=i;show('person',i)}break;
    }
    case 'close':close();break;
    case 'choose':
      if(selected.includes(v)){selected=selected.filter(i=>i!==v);Music.sound('back')}
      else if(selected.length<3){selected.push(v);Music.sound('pick',get(v).genes[0])}
      else{notice('ひとり外すと、別の子を選べます。');break}
      save();render();break;
    case 'scout':go('scout');break;
    case 'depart':
      if(W.depart(s,selected)){journeyMsg='';Music.sound('go');save();go('walk')}break;
    case 'change':if(!s.run.steps){selected=s.run.party.slice();s.phase='team';s.run=null;save();go('team')}break;
    case 'home':startWalk(W.home);break;
    case 'force':close();startWalk(v,true);break;
    case 'listen':case 'decline':
      W.listen(s,a==='listen');save();
      if(a==='listen'){Music.sound('drop');burst(...Board.points[s.run.p]);journeyMsg='雨音としずく二つを預かった。丘へ帰ると、この遺跡は次の旅の休憩所に。'}
      else journeyMsg='今いる遺跡を押すと、もう一度聴けます。';
      go(s.phase);break;
    case 'root':
      W.root(s,v);save();Music.sound('root');burst(...Board.points[s.run.p]);
      journeyMsg=get(v).name+'がここに根を張った。次の旅では、木陰に寄っていこう。';
      if(s.phase==='plant')setupPlant();
      go(s.phase);break;
    case 'select':pick=v;render();break;
    case 'put':put(v);break;
    case 'pair':{
      const t=s.plots.find(t=>t.id===v);history.push(JSON.stringify(s.plots));
      t.choice=(t.choice+1)%W.matches(s,t).length;pick=v;
      Music.sound('pick',W.preview(s,v).genes[1]);save();render();break;
    }
    case 'auto':autoPlant();break;
    case 'undo':if(history.length){s.plots=JSON.parse(history.pop());pick=s.run.party.find(i=>!s.plots.some(t=>t.id===i))||s.plots.at(-1).id;Music.sound('back');save();render()}break;
    case 'bloom':
      if(W.bloom(s)){Music.sound('birth');save();go('birth')}
      break;
    case 'next':W.next(s);selected=[];save();go('team');break;
    case 'ending':go('ending');break;
  }
}
let detailId,historyPick;
stage.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el){if(e.target.classList.contains('veil'))close();return}
  if(el.disabled||(modal&&!overlay.contains(el)))return;
  if(el.dataset.act)act(el.dataset.act);
  else if(el.dataset.p!==undefined&&view==='walk'){Music.start();startWalk(+el.dataset.p)}
});
function focus(e){
  const el=e.target.closest?.('button');
  if(modal||walking)return;
  ghost=el?.dataset.act?.startsWith('put:')?Number(el.dataset.act.split(':')[1]):null;
  if(el?.dataset.kid)$('#bio').innerHTML=bio(get(+el.dataset.kid));
  const p=el?.dataset.p;
  if($('#forecast')&&(p!==undefined?+p:null)!==hover){
    hover=p!==undefined?+p:null;
    $('#forecast').innerHTML=hint(hover);
    if(el&&view==='walk'&&hover!==null)el.classList.toggle('open',!!W.path(s,s.run.p,hover).length||hover===s.run.p);
  }
}
stage.addEventListener('pointerover',focus);stage.addEventListener('focusin',focus);
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!walking){
    if(modal)close();
    else if(view==='grove')act('leaveGrove');
    else if(view==='scout')act('team');
    else if(!['title','intro','ending','awakening'].includes(view))show('menu');
  }
});
try{mute=localStorage.getItem(key+'.mute')==='true'}catch{}
if(mute)Music.mute(true);
s=W.fresh();go('title');requestAnimationFrame(frame);
})();
