// 正式開発版。到着前、設営中、営業中を区別し、試作のセーブには触れない。
const Play=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),canvas=$('land'),g=canvas.getContext('2d',{alpha:false});
 const {make,key,point,pos,area,I,J,name,cost,specs,seat,tent,turnable,permanent,colorable}=Ground;
 const {day,hour,hh,names,roles,profit,label}=Camp;
 const storageKey='opw.beyond5.frontier.v1',book=$('book');
 const cam={x:55,y:-25},e={cam,quiet:false,grid:false,auto:true,effects:[],hits:[]};
 const tabs=[
  ['royal','hearth','log','path','crew','desk','flag','hitch','guest'],
  ['chair','bench','table','guest','path','guide','log','lamp','parasol'],
  ['flower','pot','tree','hedge','fence','crate','barrel','flag','sign']
 ];
 const itemName={hitch:'馬つなぎ場',royal:'領主の幕',hearth:'焚き火',log:'丸太の席',crew:'仲間の幕',desk:'帳簿机',guest:'客用テント'};
 let saved=false,lastRecord=null;
 let w,s,b,speed=1,tab=0,pointer,drag,scale,wide=false,notice,wakeTimer,safe=true;
 let lastNews,kitCount;
 const member=id=>id===-1?s.horse:s.roster.find(f=>f.id===id);
 const tools=()=>tabs[tab].filter(k=>Company.available(s,k));
 const pressed=new Set();
 const icons={
  steps:'M4 8Q3 3 6 2T11 9L10 13L5 12ZM6 15L10 16L9 19L6 18ZM14 14Q12 6 17 5T19 16L14 17ZM14 20L18 19L18 22H15Z',
  pause:'M7 5h3v14H7z M15 5h3v14h-3z',play:'M6 4l13 8-13 8Z',
  home:'M2 20L12 4l10 16ZM8 20l4-7 4 7M12 4V1h6v3h-6',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M6 9h2M6 13h2M16 9h2M16 13h2',
  mail:'M2 5h20v14H2ZM2 6l10 8L22 6M3 19l6-7M21 19l-6-7',
  audio:'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M2 9h4l6-5v16l-6-5H2ZM16 9l6 6m0-6-6 6',
  reset:'M4 10a8 8 0 1 1 1 7 M4 4v6h6',
  grid:'M3 3H21V21H3Z M9 3V21 M15 3V21 M3 9H21 M3 15H21',
  floor:'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  eye:'M1 12Q12 -3 23 12Q12 27 1 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  cut:'M3 13V9l9-7 9 7v12h-7V14h-4v7H3Z M1 13h22',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2l-2 2v1 M12 17v.5',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  moon:'M21 15A9 9 0 0 1 9 3 9.5 9.5 0 1 0 21 15Z M17 3v6m-3-3h6',
  plus:'M4 12H20M12 4V20',minus:'M4 12H20',
  fit:'M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5M5 12l7-4 7 4-7 4Z',
  pick:'M4 2l16 11h-7l4 7-3 2-4-7-5 5z',
  erase:'M3 14l11-11 7 7-11 11H8l-5-5Z M7 10l7 7M8 21h13',
  undo:'M9 5l-6 6 6 6 M4 11h10q7 0 7 8',
  turn:'M6 19A9 8 0 1 1 21 12M21 7v6h-6 M7 12l5-3 5 3-5 3Z',
  style:'M3 20q4-1 3-5c3-5 9-1 6 3-2 3-7 3-9 2Z M9 12 19 2l3 3-10 10',
  people:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21q0-8 8-8t8 8Z'
 };
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';

 for(const el of document.querySelectorAll('[data-i]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));
 function on(id,yes){
  $(id).classList.toggle('on',!!yes);$(id).setAttribute('aria-pressed',!!yes)
 }
 const face=(i,smile=false)=>'<canvas class="face" data-face="'+i+'" data-smile="'+(+smile)+'" width="64" height="64"></canvas>';
 function portraits(parent){
  for(const el of parent.querySelectorAll('[data-face]')){
   const ctx=el.getContext('2d'),n=+el.dataset.face;
   if(n===8)Caravan.portrait(ctx);else People.portrait(ctx,n,0,!!+el.dataset.smile)
  }
 }
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const action=(id,label)=>'<button data-act="'+id+'">'+label+'</button>';
 function save(){
  if(stage!=='play'||!safe)return;
  try{
   // 別タブが先に保存した街を古い状態で塗り戻さない。
   if(localStorage.getItem(storageKey)!==lastRecord){
    safe=false;$('save').hidden=false;
    $('save').textContent='別の画面で記録が変わりました。上書きせず一時プレイ中';
    return
   }
   const data=w.pack();
   if(data!==lastRecord)localStorage.setItem(storageKey,data);
   lastRecord=data;$('save').hidden=true
  }
  catch{$('save').hidden=false;$('save').textContent='保存できません。この画面では続けられます'}
 }
 function load(fresh=false){
  let data;safe=true;
  try{
   if(!fresh){data=localStorage.getItem(storageKey);lastRecord=data}
   w=data===undefined||data===null?Camp.fresh():Camp.World.unpack(data)
  }
  catch{
   w=Camp.fresh();safe=false;$('save').hidden=false;
   $('save').textContent='保存を読み込めません。上書きせず一時プレイ中'
  }
  saved=!!data;s=w.s;b=w.b;e.world=w;e.effects=[];e.pat=0;lastNews=null;
  w.fx=(type,f)=>{
   const loc=type==='stay'?b.objects.get(f.bed):w.position(f);
   if(type==='food'||type==='stay'){
    e.effects.push({x:loc.x,y:loc.y,time:performance.now(),value:type==='food'?8:16});
    Music.fx('ready')
   }else Music.fx(type)
  };
  Music.mute(s.muted)
 }
 function say(text){
  $('toast').textContent=text;$('toast').hidden=e.quiet;
  clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,2200)
 }
 const base=()=>Math.min(innerWidth/535,innerHeight/289);
 function position(x,y){
  const mx=Math.min(760,1795-cam.w/2),my=Math.min(412,1040-cam.h/2);
  cam.x=Math.max(-mx,Math.min(mx,x));cam.y=Math.max(-my,Math.min(my,y));
  cam.l=Math.round(cam.x-cam.w/2);cam.top=Math.round(cam.y-cam.h/2)
 }
 function zoom(z,x=innerWidth/2,y=innerHeight/2){
  z=Math.max(innerWidth/3300,innerHeight/1920,Math.min(8,z));
  const d=1/scale-1/z;
  scale=z;cam.w=canvas.width=Math.round(innerWidth/z);cam.h=canvas.height=Math.round(innerHeight/z);
  position(cam.x+(x-innerWidth/2)*d,cam.y+(y-innerHeight/2)*d);wide=false
 }
 function home(){
  const p=w.fire||b.find('royal')||b.find('wagon'),q=b.find('royal')||p;
  const offset=(a,b,limit)=>Math.min(limit,Math.max(-limit,(b-a)*.38));
  zoom(base());position(p.x+offset(p.x,q.x,64),p.y+offset(p.y,q.y,38)+6)
 }
 function fit(){
  zoom(Math.min((innerWidth-35)/1540,(innerHeight-(e.quiet?14:222))/790));
  position(0,e.quiet?0:36/scale);wide=true
 }
 function clear(){
  e.sel=e.person=e.moving=e.ghost=e.target=e.hover=null;e.tool='select';e.r=0;e.s=0;e.error=''
 }
 function choose(k){clear();e.tool=k;ui()}
 function palette(){
  const out=$('items');out.replaceChildren();kitCount=s.learned.length;
  for(const k of tools()){
   const btn=document.createElement('button');btn.id='item-'+k;
   btn.classList.toggle('issued',!cost(k));
   btn.innerHTML='<canvas width="140" height="102"></canvas>'+(itemName[k]||name(k))+'<small>'+(cost(k)||(permanent(k)?'持参品':'無料'))+'</small>';
   btn.title=specs[k][4];btn.onclick=()=>{tool(k);Music.fx('select')};
   out.append(btn)
  }
  // 未入手の品を並べず、相談できる仲間と別の入手経路だけを示す。
  if(!tab)return;
  for(const [id,q] of Object.entries(Company.kits)){
   if(s.learned.includes(id)||!tabs[tab].some(k=>q.items.includes(k)))continue;
   const who=id==='cargo'?8:q.who,btn=document.createElement('button');
   const tip={wood:'開営でも入手',garden:'初売上でも入手',goods:'宿泊か翌朝',cargo:'荷運びか夕方'}[id];
   btn.className='hint';btn.title=q.items.map(name).join('・')+'　／　'+tip;
   btn.innerHTML=face(who)+q.title+'<small>'+tip+'</small>';
   btn.onclick=()=>{
    const f=who===8?s.horse:s.roster.find(a=>a.who===who);
    if(f&&f.task!=='sleep')talk(f,id==='cargo'?'home':'hello');
    else say('テオが立ち寄った時に相談できます。宿泊か翌朝にも届きます。')
   };
   out.append(btn)
  }
  portraits(out)
 }
 // タイトルの背景には初期地形を使う。保存した街は「つづきから」まで進めない。
 let stage='title',continued=null,ride=0;
 const arrivalTime=6.6;
 const smooth=u=>u*u*(3-2*u);
 function title(){
  pressed.clear();clear();pointer=null;drag=null;e.quiet=true;
  $('ui').hidden=$('back').hidden=$('arrival').hidden=$('toast').hidden=true;
  $('title').hidden=false;stage='title';wide=false;
  load();continued=safe&&saved?w:null;
  if(continued){
   const q=continued.s;
   $('record').textContent=day(q.time)+'日目　'+(q.open?hh(q.time):'設営中')+'　／　銀貨 '+q.cash+'枚'
  }
  $('record').hidden=$('resume').hidden=!continued;
  $('newGame').textContent=continued?'新しい領地で始める':'開拓を始める';
  $('resume').classList.toggle('primary',!!continued);
  $('newGame').classList.toggle('primary',!continued);
  $('titleSound').innerHTML=icon(s.muted?'mute':'audio');
  e.world=continued?.fire?continued:Camp.fresh();e.flow=0;
  travel(0)
 }
 function travel(progress){
  if(stage==='title'&&continued&&w.fire){
   // 再訪時の表紙は、このプレイヤーが育てた今の野営地。
   const fire=w.fire,tent=b.find('royal');
   const z=Math.min(innerWidth/529,innerHeight/306);
   if(scale!==z)zoom(z);
   const dx=Math.min(67,Math.max(-67,(tent.x-fire.x)*.47));
   const dy=Math.min(47,Math.max(-47,(tent.y-fire.y)*.47));
   position(fire.x+dx-cam.w*.205,fire.y+dy-8);
   e.journey=null;return
  }
  // 橋を渡り終えるころに視野を広げ、川の行き先と海岸を一度見渡す。
  const moving=Math.min(1,progress*arrivalTime/4.6),a=smooth(moving);
  const pan=smooth(Math.max(0,Math.min(1,(progress*arrivalTime-2.6)/2.4)));
  const q=point(stage==='title'?14.6:7.6+13.8*a,23.5);
  const z=Math.min(innerWidth/(403+pan*850),innerHeight/(225+pan*482));
  if(scale!==z)zoom(z);
  position(q.x-cam.w*.207*(1-a),q.y+cam.h*(.015+.074*a));
  e.journey={x:Math.round(q.x),y:Math.round(q.y),pace:Math.sin(Math.PI*moving)}
 }
 function begin(){
  const muted=s.muted;
  const invalid=!safe;
  load(true);s.muted=muted;Music.mute(muted);
  if(invalid)safe=false;
  if(book.open)book.close();
  continued=null;stage='ride';ride=0;e.quiet=true;
  $('ui').hidden=$('title').hidden=$('back').hidden=true;
  $('arrival').hidden=false;
  Music.fx('arrival');travel(0)
 }
 function enter(){
  if(stage==='play')return;
  $('veil').classList.remove('light');
  void $('veil').offsetWidth;$('veil').classList.add('light');
  stage='play';e.world=w;e.journey=null;e.quiet=false;
  $('title').hidden=$('arrival').hidden=true;$('ui').hidden=false;
  pointer=null;drag=null;pressed.clear();speed=1;
  clear();tab=s.open?1:0;palette();home();ui();save()
 }
 $('resume').onclick=()=>{if(continued)enter()};
 $('skip').onclick=enter;
 $('newGame').onclick=()=>{if(continued)modal('reset');else begin()};
 $('titleSound').onclick=()=>{
  s.muted=!s.muted;Music.mute(s.muted);
  $('titleSound').innerHTML=icon(s.muted?'mute':'audio');
  if(!s.muted)Music.fx('select')
 };
 function welcome(){
  const learned=s.learned.includes('wood');
  const error=w.openCamp();if(error){say(error);return}
  speed=1;clear();tab=1;palette();home();ui();save();Music.fx('ready');
  if(!learned)say('バルドの椅子や長卓が「宿と食事」に並びました')
 }
 function tool(k){
  clear();
  const item=permanent(k)&&b.find(k);
  if(item){
   e.moving=item;e.r=item.r;e.s=item.s
  }
  e.tool=k;ui()
 }
 for(const el of document.querySelectorAll('[data-kit]'))el.onclick=()=>{
  const k=el.dataset.kit,item=k==='log'?b.list().find(p=>seat(p.k)):b.find(k);
  if(item){zoom(base());position(item.x,item.y+25);select(item)}
  else{tab=0;palette();tool(k)}
 };
 function remark(f){
  if(f.who===8)return f.loaded?'鞍に積んだ荷物が、こつこつと鳴っている。':'栗毛のたてがみが風に揺れている。';
  if(!s.open)return ['あの海まで、いつか僕たちの街が続くんだね。','ここから先がリーヴェ領。最初の一筆は、どこに引きましょう。','幕を張るなら、大きな木を残してもいいな。','お鍋を下ろしたら、一番に豆のスープを作るね。'][f.who];
  if(f.task==='night')return ['ここから見える星を、町の旗に縫い取りたいな。','今日はもう、帳簿を閉じてもいいわね。','こいつはいい火だ。明日は何を作ろうか。'][f.who];
  if(f.task==='sleep')return 'すう、すう……';
  if(f.task==='seek')return 'スープを飲んでいきたいな。座れるところはあるかな？';
  if(f.task==='bed')return '今夜はもう、荷を下ろそう。';
  if(f.task==='eat'&&f.who!==4)return ({川辺:'川の音と、あったかいスープ。いい旅だなあ。',食卓:'卓があると、荷をほどいてゆっくりできるね。','花のそば':'ここ、風がいい香りだね。','焚き火のそば':'火にあたると、足の疲れも抜けてくよ。'})[f.place]||'ほっ。お腹の底から温まるよ。';
  if(f.who===3&&f.act==='serve')return 'はい、熱いから気をつけてね。';
  if(f.who===2&&f.task==='finish')return 'ほら、これでぐらつかねえぞ。';
  if(f.who===0&&f.task==='welcome')return 'リーヴェへようこそ。よかったら、ひと休みどうぞ。';
  return f.words||['この街道の先に、どんな町ができるだろう。','お代は帳簿につけておくわ。','ここの木は目が詰まってて、いい板になるぞ。','ゆっくり煮込むと、お豆が甘くなるんだ。','荷物をおろして、ひと息つきたいな。','川辺に咲く花を探してるの。','一曲どうだい？','ゆっくり行こうかね。'][f.who]
 }
 const facing=p=>Ground.turns(p.k)===4?'・'+Ground.directions[Ground.front(p)]:'';
 function status(){
  const bar=$('status'),p=e.sel,f=e.person&&member(e.person);
  let msg='';
  if(f){
   const text=remark(f);
   msg=face(f.who,f.task==='eat'||f.task==='welcome')+'<div><strong>'+label(f)+'</strong>　<small>'+roles[f.who]+'　／　'+Camp.status(f)+'</small><p>'+esc(text)+'</p></div>';
   if(f.task!=='sleep')msg+='<button class="gold" data-act="talk">'+(f.who===8?'ふれあう':'話す')+'</button>';
   if(f.seat||f.bed)msg+=action('use','利用先');
   msg+=action('follow','居場所')+action('cancel','閉じる')
  }else if(e.person){e.person=null;say('街道の先へ旅立ちました')}
  else if(p){
   const user=w.reserved(p.id),busy=user?.task==='sleep'&&user.checkDay===day(s.time);
   msg='<div><strong>'+name(p.k)+'</strong>　'+p.w+'×'+p.h+facing(p)+'　'+w.info(p);
   if(busy)msg+='<p>朝より前に移動・撤去すると、宿代16枚を返金します。</p>';
   msg+='</div>';
   if(user)msg+=action('guest',label(user)+'を見る');
   if(p.k!=='path')msg+=action('move','移動');
   if(w.canRemove(p))msg+=action('remove','撤去'+(p.paid?' ＋'+p.paid:''));
   msg+=action('cancel','閉じる')
  }else if(e.tool==='erase')msg='撤去するものをクリック　・　購入額をお返しします　／　Esc で終了';
  else if(specs[e.tool]){
   const k=e.tool,q=make(k,0,0,e.r);
   msg='<strong>'+(e.moving?'移動　':'')+name(k)+'　'+q.w+'×'+q.h+facing(q)+'</strong>　'+
    (k==='path'?'なぞって敷く　・　草地より早く歩けます':
     k==='hearth'?'緑は受け渡し口、金は料理人の場所。両方を空けましょう。':
     k==='royal'?'緑の印が入口です。外観も変えられます。':
     seat(k)?'前か横を一歩空けると座れます。鍋からの道を確かめましょう。':specs[k][4])+'　<small>'+(turnable(k)?'R 向き　':'')+(colorable(k)?'C 外観　':'')+'Esc 終了</small>'
  }
  if(!msg&&!s.open){
   const r=w.readiness();
   msg=r.ready?'<strong>準備が整いました</strong>　上の「旅人を迎える」で商いが始まります。':!r.tent&&!r.fire&&!r.seat?
    '<strong>最初の野営地</strong>　好きな草地に幕・焚き火・席を。右下の「仲間」から話せます。':
    '<strong>設営中</strong>　'+esc(r.reason)
  }
  if(bar.dataset.view!==msg){bar.dataset.view=msg;bar.innerHTML=msg;portraits(bar)}
  bar.hidden=!msg
 }
 function trafficPanel(){
  const visible=s.open&&!!e.flow;
  $('flowbar').hidden=!s.open;
  $('flowinfo').hidden=$('current').hidden=$('before').hidden=!visible;
  on('flow',visible);
  if(!visible)return;
  $('before').disabled=!s.previous;on('before',e.flow===2);on('current',e.flow===1);
  const rec=e.flow===2?s.previous:s.tracks,book=e.flow===2?s.yesterday:s.today;
  const summary='食事 '+(book.food/8)+'杯　見送り '+rec.missed+'人';
  if($('flowinfo').dataset.stats!==summary){
   $('flowinfo').dataset.stats=summary;
   $('flowinfo').innerHTML='<b>'+summary+'</b><br><i>◆</i> 歩いた回数　<em>1</em> 席の場所ごとの杯数<br><small>よく通るほど印が大きくなります</small>'
  }
 }
 function hud(){
  if(kitCount!==s.learned.length){
   const additions=s.learned.slice(kitCount).map(id=>Company.kits[id].title);
   palette();paintItems();
   if(additions.length&&!book.open)say('使える道具が増えました　'+additions.join('・'))
  }
  trafficPanel();
  const h=hour(s.time),phase=h<5||h>=19?'☽':h<8||h>=16?'◒':'☀';
  for(const [id,str] of Object.entries({today:day(s.time)+'日目',hour:hh(s.time),cash:String(s.cash),phase})){
   if($(id).textContent===str)continue;
   // 桁の幅は CSS で固定。Georgia が等幅数字に非対応でも時刻を動かさない。
   if(id==='hour'){
    $(id).replaceChildren(...Array.from(str,d=>{const span=document.createElement('span');span.textContent=d;return span}))
   }else $(id).textContent=str
  }
  $('orb').style.background=phase==='☽'?'#3e3e6c':phase==='◒'?'#ac5635':'#397975';
  $('letter').hidden=!(s.advice&&!s.advice.read);
  const a=s.news;
  if(a&&a!==lastNews){
   lastNews=a;$('news').innerHTML=face(a.who,a.important)+'<div><strong>'+names[a.who]+'</strong>'+esc(a.text)+'</div>';portraits($('news'))
  }
  $('news').hidden=!!e.flow||!a||a.until<s.time;
  for(const k of tools()){
   const el=$('item-'+k);
   el.classList.toggle('poor',s.cash<cost(k));
   if(permanent(k)){
    const placed=!!b.find(k),small=el.querySelector('small');
    el.classList.toggle('placed',placed);
    const txt=placed?'配置済・移動':'持参品';
    if(small.textContent!==txt)small.textContent=txt
   }
  }
  status()
 }
 function ui(){
  const k=e.sel?.k||e.tool;
  $('rotate').disabled=!turnable(k);$('color').disabled=!colorable(k);
  $('undo').disabled=!w.undo.length;
  $('tempo').hidden=!s.open;
  $('planning').hidden=$('found').hidden=s.open;
  if(!s.open){
   const result=w.readiness();
   $('welcome').disabled=!result.ready;$('welcome').title=result.reason;
   const flags={royal:result.tent,hearth:result.fire,log:result.seat};
   for(const el of document.querySelectorAll('[data-kit]'))el.classList.toggle('done',flags[el.dataset.kit])
  }
  $('sound').innerHTML=icon(s.muted?'mute':'audio');
  $('pause').innerHTML=icon(speed?'pause':'play');
  $('pause').setAttribute('aria-label',speed?'一時停止':'再開');
  for(const [id,v] of Object.entries({pause:!speed,normal:speed===1,fast:speed===2,rush:speed===4,
   grid:e.grid,fade:e.auto,select:e.tool==='select',erase:e.tool==='erase',tab0:!tab,tab1:tab===1,tab2:tab===2}))on(id,v);
  paintItems();
  canvas.style.cursor=e.tool==='select'||e.quiet?'grab':'crosshair';
  hud();preview()
 }
 function paintItems(){
  for(const kind of tools()){
   const active=kind===e.tool;on('item-'+kind,active);
   Scene.icon($('item-'+kind).firstChild,kind,active?e.s:0,active?e.r:0)
  }
 }
 function wake(){
  clearTimeout(wakeTimer);document.body.classList.add('awake');
  wakeTimer=setTimeout(()=>document.body.classList.remove('awake'),1550)
 }
 function hide(){
  e.quiet=!e.quiet;$('ui').hidden=e.quiet;$('back').hidden=!e.quiet;
  if(e.quiet)wake();if(wide)fit();ui()
 }

 function aim(q){
  const x=cam.l+q.clientX*cam.w/innerWidth,y=cam.top+q.clientY*cam.h/innerHeight;
  const a=Ground.tile(x,y);
  if(a<0)return;
  return {a,...pos(a),wx:x,wy:y}
 }
 function preview(){
  const label=$('hover');
  e.target=e.hover=e.ghost=e.previewPath=null;e.error='';label.hidden=true;
  if(stage!=='play'||!pointer||e.quiet||drag?.pan||book.open)return;
  const q=e.hover=aim(pointer);if(!q)return;
  const {a,wx,wy}=q,k=e.tool;
  let text='';
  if(specs[k]){
   const p=e.ghost=make(k,I(a),J(a),e.r,e.s,e.moving?.id||0);
   e.error=w.check(p,e.moving);
   text=e.error||w.survey(p,e.moving);
   if(!e.error&&(seat(k)||tent(k)||['hearth','desk','wagon'].includes(k)))e.previewPath=w.sample?.path;
  }else{
   const hit=Scene.pick(e,wx,wy),p=b.obj(a);
   if(pointer.altKey)e.target={p};
   else if(hit.f&&k==='select')e.target=hit;
   else if(e.auto&&p)e.target={p};
   else e.target=hit.p?hit:{p};
   const z=e.target;
   if(z.f)text=Camp.label(z.f)+'　'+Camp.status(z.f);
   else if(z.p)text=name(z.p.k)+(k==='erase'&&w.canRemove(z.p)?'　＋'+z.p.paid:'')
  }
  if(text){
   label.hidden=false;label.classList.toggle('warn',!!e.error);label.textContent=text;
   // 入口の印は物件の外周まで張り出す。案内を原画と重ねない。
   const item=e.ghost||(e.target?.p===e.sel?e.sel:null);
   let x=pointer.clientX+19,y=pointer.clientY>innerHeight-199?pointer.clientY-39:pointer.clientY+19;
   if(item&&Ground.turns(item.k)===4){
    const center=(item.x-cam.l)*innerWidth/cam.w;
    const gap=(10+16*Math.max(item.w,item.h))*scale+12;
    x=center+gap+label.offsetWidth<innerWidth?center+gap:center-gap-label.offsetWidth
   }
   label.style.left=Math.max(8,Math.min(innerWidth-label.offsetWidth-10,x))+'px';
   label.style.top=y+'px'
  }
 }
 function select(p){clear();e.sel=p;ui()}
 function person(f,center=false){
  clear();e.person=f.id;
  if(center){const q=w.position(f);zoom(Math.max(scale,base()));position(q.x,q.y)}
  ui()
 }
 function edited(error,p=null){
  if(error){say(error);return false}
  if(p)e.effects.push({...p,time:performance.now()});
  Music.fx(p?'build':'undo');save();
  if(e.moving||e.sel)select(p);else if(p&&permanent(p.k))choose('select');else ui();
  return true
 }
 function erase(p){if(p)edited(w.remove(p))}
 function change(rotation){
  const p=e.sel,k=p?.k||e.tool;
  if(!(rotation?turnable(k):colorable(k)))return;
  const current=p?.r??e.r;
  const r=rotation?Ground.rotate(k,current):current;
  const s0=((p?.s??e.s)+Number(!rotation))%3;
  if(p){
   const q=make(k,p.i,p.j,r,s0,p.id);
   edited(w.put(q,p),q)
  }else{e.s=s0;e.r=r;ui()}
 }
 function click(){
  preview();if(!e.hover)return;
  if(e.tool==='erase')erase(e.target.p);
  else if(e.ghost){
   const p=e.ghost;edited(w.put(p,e.moving),p)
  }else if(e.target.f){person(e.target.f);Music.fx('talk')}
  else select(e.target.p)
 }
 function pathTool(a){
  let i=I(drag.last??a),j=J(drag.last??a);
  do{
   if(Math.abs(I(a)-i)>Math.abs(J(a)-j))i+=Math.sign(I(a)-i);else j+=Math.sign(J(a)-j);
   const k=key(i,j),p=make('path',i,j,0,e.s),old=b.paths.get(k);
   if(!drag.touched.has(k)&&old?.s!==e.s){
    const error=w.put(p);
    if(error)drag.error=error;
    else{
     drag.touched.add(k);
     const entry=w.undo.pop();
     drag.delta+=entry.delta;drag.after.push(p);if(old)drag.before.push(old)
    }
   }
  }while(i!==I(a)||j!==J(a));
  drag.last=a
 }
 function finish(ev){
  if(!drag)return;
  const d=drag;drag=null;
  if(d.road){
   if(d.after.length){
    w.undo.push({before:d.before,after:d.after,delta:d.delta});edited('',d.after.at(-1))
   }else if(d.error)say(d.error)
  }else if(!ev||d.pan||e.quiet)ui();
  else if(ev.button===0)click();else choose('select')
 }
 canvas.oncontextmenu=ev=>ev.preventDefault();
 canvas.onpointerleave=()=>{if(!drag){pointer=null;preview()}};
 canvas.onpointerdown=ev=>{
  if(drag)return;
  pointer=ev;canvas.setPointerCapture(ev.pointerId);
  const road=e.tool==='path'&&ev.button===0&&!e.quiet;
  drag={road,x:ev.clientX,y:ev.clientY,cx:cam.x,cy:cam.y,touched:new Set(),delta:0,before:[],after:[]};
  preview();if(road&&e.hover)pathTool(e.hover.a)
 };
 canvas.onpointermove=ev=>{
  pointer=ev;
  if(drag&&!drag.road){
   const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
   if(Math.hypot(dx,dy)>4||drag.pan){
    drag.pan=true;wide=false;position(drag.cx-dx/scale,drag.cy-dy/scale);canvas.style.cursor='grabbing'
   }
  }
  preview();if(drag?.road&&e.hover)pathTool(e.hover.a);if(e.quiet)wake()
 };
 canvas.onpointerup=ev=>{pointer=ev;finish(ev)};
 canvas.onpointercancel=()=>finish();
 canvas.onwheel=ev=>{
  ev.preventDefault();if(drag)return;
  zoom(scale*Math.pow(1.18,-Math.sign(ev.deltaY)),ev.clientX,ev.clientY);
  pointer=ev;preview()
 };
 function talk(f,topic='hello',earned=null){
  if(!f||f.task==='sleep')return;
  pressed.clear();pointer=null;preview();
  const page=Talk.page(w,f,topic,remark(f)),body=$('pages');
  book.classList.add('conversation');
  body.innerHTML='<article class="speech">'+face(f.who,page.smile)+
   '<div><h2>'+esc(label(f))+' <small>'+roles[f.who]+'</small>'+
   (earned?'<span class="earned">✦ '+Company.kits[earned].title+' が増えました</span>':'')+
   '</h2><p aria-live="polite">'+esc(page.text)+'</p></div></article><div class="answers"></div>';
  const answers=body.querySelector('.answers');
  page.choices.forEach((choice,i)=>{
   const btn=document.createElement('button');
   btn.innerHTML='<kbd>'+(i+1)+'</kbd>'+choice.text;
   btn.onclick=()=>{
    const gain=choice.learn&&!s.learned.includes(choice.learn)?choice.learn:null;
    Talk.respond(s,f,choice);save();hud();
    if(choice.to==='pet')e.pat=performance.now()+2500;
    const [to,id]=choice.to.split(':');
    if(to==='close'){book.close();return}
    Music.fx(gain?'ready':'select');
    if(to==='book'){modal(id);return}
    if(to==='build'){
     book.close();tab=tabs.findIndex(list=>list.includes(id));palette();tool(id);return
    }
    talk(f,to,gain)
   };
   answers.append(btn)
  });
  portraits(body);if(!book.open)book.showModal();
  answers.firstChild.focus({preventScroll:true});book.scrollTop=0;
  Music.fx('talk')
 }
 book.addEventListener('keydown',ev=>{
  if(!book.classList.contains('conversation')||ev.ctrlKey||ev.metaKey||ev.altKey)return;
  const buttons=[...book.querySelectorAll('.answers button')];
  const d={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[ev.key];
  if(d){
   ev.preventDefault();buttons[(buttons.indexOf(document.activeElement)+buttons.length+d)%buttons.length].focus()
  }else if(/^[1-5]$/.test(ev.key)){
   ev.preventDefault();ev.stopPropagation();if(!ev.repeat)buttons[Number(ev.key)-1]?.click()
  }else if(ev.key==='Enter'||ev.key===' '){
   ev.stopPropagation();if(ev.repeat)ev.preventDefault()
  }
 });
 function modal(mode){
  book.classList.remove('conversation');
  if(e.quiet&&mode!=='reset')return;
  pressed.clear();
  const body=$('pages'),t=s.theo;
  let title='',html='';
  if(mode==='money'){
   title='開拓団の帳簿';
   const values=[s.today,s.yesterday,s.total];
   const row=(label,fn,cls='')=>'<tr class="'+cls+'"><th>'+label+'</th>'+values.map(v=>'<td>'+(v?fn(v):'—')+'</td>').join('')+'</tr>';
   html='<table><tr><th>銀貨</th><th>今日</th><th>昨日</th><th>累計</th></tr>'+
    row('スープ',q=>q.food)+row('宿泊',q=>q.stay)+row('食材の仕入れ',q=>'−'+q.supply)+row('商いの利益',profit,'total')+
    row('建築費',q=>'−'+q.build)+row('撤去・取り消し',q=>q.refund)+'</table>'+
    '<p>本日の食事 '+s.today.food/8+' 杯　／　宿泊 '+s.today.stay/16+' 人<br>開拓資金 84枚　　現在の所持金 <b>'+s.cash+'枚</b></p>'+
    (s.firstRest?'<p>初めての宿泊客を見送った記念に、領主の幕に祝いの旗を飾りました。</p>':'')+
   '<p class="note">一杯8枚、仕入れ3枚は自動精算。一泊16枚。日付は朝6時に変わります。移動は無料、撤去時に購入額が戻ります。</p>'
  }else if(mode==='journal'){
   title='街道の旅日誌';
   if(s.advice)html+=action('letter','テオからの相談を読む');
   if(!s.open)html+='<p>開拓団は王国から授かった領地に到着しました。いまは朝の設営中。幕を張る場所を探しましょう。</p>';
   if(t.visits)html+='<h3>行商人 テオ</h3><p>立ち寄り '+t.visits+'回　／　食事 '+t.meals+'杯　／　泊まった夜 '+t.stays+'回</p>';
   html+=t.memories.map(a=>'<div class="date">'+a.day+'日目　'+esc(a.text)+'</div>').join('');
   if(s.events.length)html+='<h3>キャンプの便り</h3>'+s.events.map(a=>'<article class="record">'+face(a.who,a.important)+'<div><div class="date">'+a.day+'日目　'+a.at+'　'+names[a.who]+'</div>'+esc(a.text)+'</div></article>').join('')
  }else if(mode==='letter'&&s.advice){
   const a=s.advice;a.read=true;save();hud();title='テオからの相談';
   html='<article class="paper">'+face(4,true)+'<b>'+a.day+'日目　'+a.at+'　リーヴェにて</b><p>'+esc(a.first)+'</p><p>'+esc(a.text)+'</p>行商人　テオ</article><p class="note">この話は旅日誌に残ります。今はこのまま宿場づくりを続けられます。</p>'
  }else if(mode==='group'){
   title='開拓団と旅人';
   for(const f of [...s.roster.slice(0,4),s.horse,...s.roster.slice(4)]){
    html+='<div class="people">'+face(f.who,f.task==='eat')+'<span>'+esc(label(f))+'　'+roles[f.who]+'<small>'+Camp.status(f)+'</small></span>'+
     '<button data-person="'+f.id+'">居場所</button>'+
     (f.task==='sleep'?'':'<button class="gold" data-talk="'+f.id+'">'+(f.who===8?'ふれあう':'話す')+'</button>')+'</div>'
   }
  }else if(mode==='reset'){
   title='新しい領地で始めますか？';
   html='<p>この開発版の旅の記録を置き換えます。今の旅には戻れません。</p>'+action('begin','新しい旅を始める')
  }else{
   title='LITTLE LIEVE';
   html='<h3>リーヴェの街角　旅のはじまり</h3><p>王国から領地を授かったシオンたちが、森を抜けて街道へ。通りかかる旅人に、ミルカのスープをどうぞ。</p>'+
   '<p>設営の朝は時が止まっています。領主の幕・焚き火・席を好きな順で置き「旅人を迎える」で出発。幕と焚き火は移動できます。道しるべがあれば街道から遠い鍋にも気づきます。</p>'+
   '<p>「仲間」や人物を選んで「話す」。会話中は時間が止まり、数字か矢印と Enter で返事を選べます。道具は会話のほか営業でも増えます。馬つなぎ場を置くと、開営後にマロンが荷を運びます。</p>'+
   '<p>草地を歩き、小道で足取りが軽くなります。席を選ぶと鍋からの道筋が見えます。鍋の緑の印は受け渡し口、金は料理人の場所。赤は通れない場所です。席の前か横に一歩分の空きを。夕方には寝床を探す人もいます。</p>'+
   '<p>開営後の「足あと」では旅人が歩いたマスと、どの位置で何杯食べたかを今日・昨日で比べられます。見送りは、食事を希望しても席に案内できなかった人数です。</p>'+
   '<p>下の絵で建築。小道はなぞって敷けます。「見る」で人や物をクリック。移動・撤去は物件を選んで操作。Alt で足元を優先します。矢印は正面、緑は入口や利用位置、金は料理人、赤は通行不可です。</p>'+
   '<p class="note">R 向き　C 外観　G 格子　T 自動透過　H 鑑賞　J 旅日誌<br>ドラッグ・WASDで移動　ホイールで拡縮　M 全景　Home 帰還<br>Space 停止・再開　1／2／4 倍速　Ctrl＋Z 戻す　右クリック・Esc 解除</p>'+
   '<p class="note">正式開発版 v'+document.documentElement.dataset.version+' の自動保存。設営の完了時と再開時に、取り消し履歴はリセットされます。</p><div class="actions">'+action('toTitle','タイトルへ')+action('save','今すぐ保存')+'</div>'
  }
  body.innerHTML='<h2>'+title+'</h2>'+html+'<div class="actions">'+action('close',stage==='title'?'戻る':'地図に戻る')+'</div>';
  portraits(body);if(!book.open)book.showModal();book.scrollTop=0
 }

 function tempo(n){if(s.open){speed=n;ui()}else say('設営中です。「旅人を迎える」で時が動きます')}
 const actions={
  flow:()=>{if(s.open){e.flow=e.flow?0:1;ui()}},
  current:()=>{e.flow=1;ui()},before:()=>{if(s.previous){e.flow=2;ui()}},
  pause:()=>tempo(speed?0:1),normal:()=>tempo(1),fast:()=>tempo(2),rush:()=>tempo(4),
  quiet:hide,back:hide,fit,home,plus:()=>zoom(scale*1.25),minus:()=>zoom(scale/1.25),
  grid:()=>{e.grid=!e.grid;ui()},fade:()=>{e.auto=!e.auto;ui()},
  money:()=>modal('money'),journal:()=>modal('journal'),news:()=>modal('journal'),letter:()=>modal('letter'),
  help:()=>modal('help'),group:()=>modal('group'),close:()=>book.close(),
  begin,welcome,toTitle:()=>{
   save();if($('save').hidden){book.close();title()}else say('保存できませんでした。')
  },
  sound:()=>{s.muted=!s.muted;Music.mute(s.muted);ui();save()},
  save:()=>{save();book.close();if($('save').hidden)say('旅の続きを保存しました')},
  tab0:()=>{tab=0;palette();choose('select')},tab1:()=>{tab=1;palette();choose('select')},tab2:()=>{tab=2;palette();choose('select')},
  select:()=>choose('select'),cancel:()=>choose('select'),erase:()=>choose('erase'),
  move:()=>{const p=e.sel;clear();e.moving=p;e.tool=p.k;e.r=p.r;e.s=p.s;ui()},
  remove:()=>erase(e.sel),rotate:()=>change(true),color:()=>change(false),
  talk:()=>talk(member(e.person)),
  follow:()=>{const f=member(e.person);if(f)person(f,true)},
  guest:()=>{const f=w.reserved(e.sel.id);if(f)person(f)},
  use:()=>{const f=member(e.person);if(f)select(b.objects.get(f.seat||f.bed))},
  undo:()=>{const error=w.back();if(!error)clear();edited(error)}
 };
 for(const [id,fn] of Object.entries(actions))if($(id))$(id).onclick=fn;
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('button');if(!btn)return;
  if(btn.dataset.act)actions[btn.dataset.act]();
  if(btn.dataset.talk)talk(member(+btn.dataset.talk));
  if(btn.dataset.person){
   const f=member(+btn.dataset.person);book.close();if(f)person(f,true)
  }
 });
 const arrows={arrowleft:'a',arrowup:'w',arrowdown:'s',arrowright:'d'};
 addEventListener('keydown',ev=>{
  if(book.open||drag)return;
  const k=ev.key.toLowerCase();
  if(stage!=='play'){
   if(ev.repeat)return;
   if(stage==='ride'&&['escape','enter',' '].includes(k)){ev.preventDefault();enter()}
   else if(stage==='title'&&k==='enter'&&ev.target===document.body){ev.preventDefault();$(continued?'resume':'newGame').click()}
   return
  }
  if(ev.ctrlKey||ev.metaKey){if(k==='z'&&!e.quiet){ev.preventDefault();actions.undo()}return}
  if('wasd'.includes(k)||arrows[k]){pressed.add(arrows[k]||k);ev.preventDefault();return}
  if(k===' ')ev.preventDefault();
  if(ev.repeat)return;
  if(k==='escape'){
   if(e.quiet)hide();else if(e.flow&&!e.sel&&!e.person&&e.tool==='select'){e.flow=0;ui()}
   else choose('select');return
  }
  const id={h:'quiet',f:'flow',g:'grid',t:'fade',r:'rotate',c:'color',m:'fit',home:'home',j:'journal',' ':'pause',1:'normal',2:'fast',4:'rush'}[k];
  if(id&&(!e.quiet||['quiet','pause','normal','fast','rush','home','fit'].includes(id)))actions[id]()
 });
 addEventListener('keyup',ev=>{const k=ev.key.toLowerCase();pressed.delete(arrows[k]||k)});
 addEventListener('blur',()=>{pressed.clear();finish()});
 addEventListener('resize',()=>stage==='play'?(wide?fit():zoom(scale)):travel(stage==='title'?0:ride/arrivalTime));
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 for(const type of ['pointerdown','keydown'])addEventListener(type,()=>Music.start(),{once:true});
 Land.init();scale=base();zoom(scale);title();
 let last=performance.now(),lastHud=0,lastSave=last;
 function frame(ms){
  const dt=Math.max(0,Math.min(.16,(ms-last)/1000));last=ms;
  if(stage!=='play'){
   if(stage==='ride'&&!document.hidden){
    ride=Math.min(arrivalTime,ride+dt);travel(ride/arrivalTime)
   }
   if(stage==='ride'&&ride>=arrivalTime)enter();
   else{
    const cover=stage==='title'&&continued&&w.fire;
    Scene.draw(g,e,cover?s.time:ms/1000);
    const h=cover?hour(s.time):10;
    Music.scene(h>=18||h<6?'night':'day');
    requestAnimationFrame(frame);return
   }
  }
  if(pressed.size&&!drag&&!book.open){
   const v=dt*580/scale;
   position(cam.x+v*(pressed.has('d')-pressed.has('a')),cam.y+v*(pressed.has('s')-pressed.has('w')));
   wide=false;preview()
  }
  if(s.open&&!book.open&&!document.hidden){
   let step=dt*speed;
   while(step>0){const slice=Math.min(.05,step);w.tick(slice);step-=slice}
  }
  const h=hour(s.time);Music.scene(h>=18||h<6?'night':'day');
  e.effects=e.effects.filter(z=>ms-z.time<1310);
  Scene.draw(g,e,s.open?s.time:ms/1000);
  if(ms-lastHud>=105){lastHud=ms;hud();if(pointer&&!drag)preview()}
  if(ms-lastSave>2400&&!drag){save();lastSave=ms}
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 return {e,get speed(){return speed}}
})();
