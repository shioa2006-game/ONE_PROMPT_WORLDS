// 正式開発版。到着前、設営中、営業中を区別し、試作のセーブには触れない。
// 画面は「いま触っているもの」に合わせて下段を切り替える。地図をふさぐ常設の一覧は置かない。
const Play=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),canvas=$('land'),g=canvas.getContext('2d',{alpha:false});
 const {make,key,point,pos,I,J,name,specs,seat,tent,turnable,permanent,colorable}=Ground;
 const {day,hour,hh,names,roles,label}=Camp;
 const {esc,act:action,face}=Panels;
 const storageKey='opw.beyond5.frontier.v1',backupKey=storageKey+'.backup-v0.2',book=$('book');
 const cam={x:55,y:-25};
 const e={cam,quiet:false,grid:false,auto:true,effects:[],hits:[],mode:'menu',shelf:'camp',
  filter:{tree:true,rock:true,bloom:true},unmark:false};
 let saved=false,lastRecord=null,newsUntil=0;
 let reader=null,returnTo=null,pan=null,blockedUntil=0,guardUntil=0;
 let bulletin=null,chapter='memories',events=[],mealAt=0,ideaAfter=0,autoAfter=0;
 const down=new Set();
 let w,s,b,speed=1,pointer,drag,scale,wide=false,notice,wakeTimer,safe=true,lastNews,tab=null;
 let draft={buy:{},sell:{}},supplyRoute=null,plan=null,arrival=null,shopGood='',recalled=null;
 const member=id=>id===-1?s.horse:s.roster.find(f=>f.id===id);
 const pressed=new Set();
 const icons={
  steps:'M4 8Q3 3 6 2T11 9L10 13L5 12ZM6 15L10 16L9 19L6 18ZM14 14Q12 6 17 5T19 16L14 17ZM14 20L18 19L18 22H15Z',
  pause:'M7 5h3v14H7z M15 5h3v14h-3z',play:'M6 4l13 8-13 8Z',
  home:'M2 20L12 4l10 16ZM8 20l4-7 4 7M12 4V1h6v3h-6',
  mail:'M2 5h20v14H2ZM2 6l10 8L22 6M3 19l6-7M21 19l-6-7',
  audio:'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M2 9h4l6-5v16l-6-5H2ZM16 9l6 6m0-6-6 6',
  grid:'M3 3H21V21H3Z M9 3V21 M15 3V21 M3 9H21 M3 15H21',
  eye:'M1 12Q12 -3 23 12Q12 27 1 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  cut:'M3 13V9l9-7 9 7v12h-7V14h-4v7H3Z M1 13h22',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2l-2 2v1 M12 17v.5',
  plus:'M4 12H20M12 4V20',minus:'M4 12H20',
  fit:'M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5M5 12l7-4 7 4-7 4Z',
  pick:'M4 2l16 11h-7l4 7-3 2-4-7-5 5z',
  erase:'M3 14l11-11 7 7-11 11H8l-5-5Z M7 10l7 7M8 21h13',
  undo:'M9 5l-6 6 6 6 M4 11h10q7 0 7 8',
  turn:'M6 19A9 8 0 1 1 21 12M21 7v6h-6 M7 12l5-3 5 3-5 3Z',
  style:'M3 20q4-1 3-5c3-5 9-1 6 3-2 3-7 3-9 2Z M9 12 19 2l3 3-10 10',
  close:'M5 5L19 19M19 5L5 19'
 };
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
 for(const el of document.querySelectorAll('[data-i]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));
 Glyphs.fill(document);
 function on(id,yes){
  const el=typeof id==='string'?$(id):id;if(!el)return;
  el.classList.toggle('on',!!yes);el.setAttribute('aria-pressed',!!yes)
 }
 // 顔・建物の絵・素材のドット絵を、差し替えた HTML の中だけ描く。
 function portraits(parent){
  for(const el of parent.querySelectorAll('[data-face]')){
   const ctx=el.getContext('2d'),n=+el.dataset.face;
   if(n===8)Caravan.portrait(ctx);else People.portrait(ctx,n,0,!!+el.dataset.smile)
  }
  for(const el of parent.querySelectorAll('[data-art]'))Scene.icon(el,el.dataset.art,+el.dataset.style||0,+el.dataset.r||0);
  Glyphs.fill(parent)
 }
 function render(el,html){
  if(el.dataset.view===html)return false;
  el.dataset.view=html;el.innerHTML=html;portraits(el);return true
 }
 function save(){
  if(stage!=='play'||!safe)return;
  try{
   // 別タブが先に保存した街を古い状態で塗り戻さない。
   if(localStorage.getItem(storageKey)!==lastRecord){
    safe=false;$('save').hidden=false;
    $('save').textContent='別の画面で記録が変わりました。上書きせず一時プレイ中';
    return
   }
   Supply.store(s,plan,draft);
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
  // v0.2 までの記録は、初めて新しい形式で上書きする前に別の鍵へ控えておく。
  if(safe&&data){
   try{
    if(JSON.parse(data).v===1&&localStorage.getItem(backupKey)===null)localStorage.setItem(backupKey,data)
   }catch{
    safe=false;$('save').hidden=false;
    $('save').textContent='旧版の記録を控えられません。上書きせず一時プレイ中'
   }
  }
  saved=!!data;s=w.s;b=w.b;e.world=w;e.effects=[];e.pat=0;
  ({draft,plan}=Supply.restore(s));supplyRoute=arrival=null;shopGood='';
  bulletin=e.diner=null;mealAt=ideaAfter=autoAfter=0;chapter='memories';events=[];
  lastNews=s.news;newsUntil=0;$('news').hidden=true;
  reader=returnTo=pan=e.landmark=null;e.fireside=false;$('visit').hidden=true;
  w.fx=(type,f)=>{
   const now=performance.now();
   if(type==='food'||type==='stay'){
    const loc=type==='stay'?b.objects.get(f.bed):w.position(f);
    const first=type==='food'&&s.total.food===8?f:null;
    if(first)mealAt=now;
    e.effects.push({x:loc.x,y:loc.y,time:now,value:type==='food'?8:16,first});
    Music.fx(first?'firstMeal':'ready')
   }else if(type==='firstFire'){
    // 事実は操作中でも成立する。読書と視点移動はフレームの安全な区切りで始める。
    if(!drag)save()
   }else if(type==='gain')e.effects.push({x:f.x,y:f.y,time:now,gain:f.gain});
   else if(type==='discover'){ideaAfter=Math.max(ideaAfter,now+850);Music.fx('wish')}
   else if(type==='delivery'){
    arrival={buy:f.gain,sell:f.sell,time:s.time};
    const q=w.position(s.horse);
    e.effects.push({x:q.x,y:q.y,time:now,gain:f.gain});
    if(f.income)e.effects.push({x:q.x,y:q.y-14,time:now+300,value:f.income});
    Music.fx('arrival')
   }else Music.fx(type)
  };
  Music.mute(s.muted)
 }
 function say(text){
  $('toast').textContent=text;$('toast').hidden=e.quiet;
  clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,2600)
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
  e.peek=e.guided=recalled=null;
  e.sel=e.person=e.moving=e.ghost=e.target=e.hover=e.bloom=e.harvest=e.rest=null;
  e.tool=e.mode==='wilds'?'wilds':'select';e.r=0;e.s=0;e.error='';e.caution=false
 }
 function choose(k){clear();if(k!=='select')e.tool=k;ui()}
 function clearSel(){e.sel=e.person=e.bloom=null;ui()}
 // タイトルの背景には初期地形を使う。保存した街は「つづきから」まで進めない。
 let stage='title',continued=null,ride=0;
 const arrivalTime=6.6;
 const smooth=u=>u*u*(3-2*u);
 function title(){
  pressed.clear();clear();pointer=null;drag=null;e.quiet=true;tab=null;
  $('ui').hidden=$('back').hidden=$('arrival').hidden=$('toast').hidden=true;
  $('title').hidden=false;stage='title';wide=false;
  load();continued=safe&&saved?w:null;
  if(continued){
   const q=continued.s;
   $('record').textContent=day(q.time)+'日目　'+(q.open?hh(q.time):'設営中')+'　／　銀貨 '+q.cash+'枚'
  }
  $('record').hidden=$('resume').hidden=!continued;
  // 読めない記録は消さずに残す。表紙でもそのことを伝え、遊ぶなら一時プレイになる。
  $('record').classList.toggle('warn',!safe);
  if(!safe){$('record').hidden=false;$('record').textContent=$('save').textContent+'（記録は消さずに残しています）'}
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
  const arriving=stage==='ride';
  $('veil').classList.remove('light');
  void $('veil').offsetWidth;$('veil').classList.add('light');
  stage='play';e.world=w;e.journey=null;e.quiet=false;
  $('title').hidden=$('arrival').hidden=true;$('ui').hidden=false;
  pointer=null;drag=null;pressed.clear();speed=1;tab=null;
  // 設営の朝は建築から。営業中の街に戻ったときは地図を広く見せる。
  e.mode=s.open?'menu':'build';e.shelf='camp';
  clear();home();ui();save();
  if(arriving)read('arrival')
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
  const error=w.openCamp();if(error){say(error);return}
  speed=1;e.mode='menu';clear();home();ui();save();Music.fx('ready');
  // 開営直後は席と鍋を窓の上に見せる。地図はそのまま営業の眺めになる。
  position(cam.x,cam.y+Math.min(42,98/scale));
  read('opening',{opening:true});
 }
 // 建築の品を選ぶ。置いた持参品や一つしかない物は、置いてあるものの移動になる。
 function tool(k){
  if(!Panels.revealed(s,k))return;
  const item=permanent(k)&&b.find(k);
  if(!item&&!Craft.price(s,k)){
   const p=b.list().find(q=>q.k===k);
   if(p){focus(p);say('持参品はすべて置きました。選んだものは移動できます');return}
   say('まだ作り方を知りません');return
  }
  e.mode='build';clear();
  if(item){e.moving=item;e.r=item.r;e.s=item.s}
  e.tool=k;e.shelf=Craft.shelf(k)||e.shelf;
  seen(k);ui();reveal()
 }
 // 選んだ品を棚の見える位置へ。棚の外に隠れていたら中央に寄せる。
 function reveal(){
  const box=$('items'),el=box.querySelector('.item.on');
  if(!el)return;
  const r=el.getBoundingClientRect(),q=box.getBoundingClientRect();
  if(r.left<q.left||r.right>q.right)box.scrollLeft+=r.left-q.left-(q.width-r.width)/2
 }
 function seen(k){
  const i=s.fresh.indexOf(k);
  if(i<0)return;
  s.fresh.splice(i,1);
  save()
 }
 function focus(p){zoom(Math.max(scale,base()));position(p.x,p.y+25);select(p)}
 function kit(k){
  if(k==='log')return b.objects.get(w.readiness().seatId)||b.list().find(p=>seat(p.k));
  if(k==='hearth')return w.fire||b.find('fire');
  return b.find(k)
 }
 for(const el of document.querySelectorAll('[data-kit]'))el.onclick=()=>{
  const k=el.dataset.kit,item=kit(k);
  if(item)focus(item);
  else tool(k==='hearth'&&!Craft.price(s,'hearth')?'fire':k)
 };
 const facing=p=>Ground.turns(p.k)===4?'・'+Ground.directions[Ground.front(p)]:'';

 // 下段の案内。設営の手順、撤去、選んだ品の置き方だけを一行で出す。
 function hint(){
  const bar=$('status');
  let msg='';
  if(e.tool==='erase')msg='<strong>撤去</strong>　クリックしたものを片付けます。使った素材と持参品は荷馬車に戻ります　<small>Esc 終了</small>';
  else if(specs[e.tool]){
   // 新しく置くのか移動なのか、何をどの向きで置くのか、やめ方を一行に。
   const k=e.tool,many=!e.moving&&!permanent(k);
   const dir=Ground.turns(k)===4?'<small>'+Ground.directions[Ground.front({k,r:e.r})]+'向き</small>':'';
   const short=!e.moving&&Supply.materials(s,k).some(q=>q.missing);
   const tip=short?'':k==='path'?'なぞって敷く。草地より早く歩けます':k==='hearth'?'緑は受け渡し口、金は料理人の場所。両方を空けましょう':
    k==='fire'&&!w.fire?'暖を取る火です。あとで「見る」から調理鍋をかけられます':
    k==='royal'?'緑の印が入口です':seat(k)?'前か横を一歩空け、鍋から通れる場所へ':'';
   msg='<strong>'+(e.moving?'移動':'新しく置く')+'　'+esc(k==='tree'?'若木':name(k))+'</strong>'+dir+'　'+
    (e.moving?'置き場所をクリック':short?'候補地をクリックして調達へ':many?'クリックで置く・続けて置けます':'クリックで置く')+(tip?'　'+tip:'')+
    '　<small>'+(turnable(k)?'R 向き　':'')+(colorable(k)?'C 外観　':'')+'右クリック・Esc '+(e.moving?'移動をやめる':'置くのをやめる')+'</small>'
  }else if(e.mode==='wilds'&&e.guided&&e.filter[e.guided]){
   const x=Wilds.kinds[e.guided],marks=s.marks.filter(m=>m.kind===e.guided);
   const doing=s.roster.filter(f=>f.markKind===e.guided&&marks.some(m=>m.id===f.mark));
   const status=doing.map(f=>label(f)+' '+(f.task===x.task?'作業中':'移動中')).join('・');
   const have=Object.keys(x.gain).map(g=>Craft.names[g]+s.stock[g]).join('・');
   msg='<strong>'+x.label+'を選ぶ</strong>　'+Wilds.yieldText(e.guided)+'　｜　手持ち '+have+
    '　<small>待ち '+Math.max(0,marks.length-doing.length)+(status?'　'+esc(status):'')+'</small>'+
    (e.guided==='tree'?action('sourceMill','加工へ'):'')
  }else if(e.mode==='wilds')msg='';
  else if(!s.open&&!e.sel&&!e.person&&!e.bloom){
   const r=w.readiness();
   msg=r.ready?'<strong>準備が整いました</strong>　上の「旅人を迎える」で商いが始まります。':!r.tent&&!r.fire&&!r.seat?
    '<strong>最初の野営地</strong>　上の三つのボタンで置くものを選べます。好きな草地へ、どれからでも。':
    '<strong>設営中</strong>　'+(!w.fire&&b.find('fire')?'上の「鍋をかける火を選ぶ」から、置いた焚き火に調理鍋をかけられます。':esc(r.reason))
  }
  render(bar,msg);bar.hidden=!msg
 }
 // 選んだ人・物・自然の札。下段のバーの上に重ね、地図の中央を空ける。
 function card(){
  // 伐採や撤去で消えたもの、回転で置き換わったものを選び直す。
  if(e.sel&&b.objects.get(e.sel.id)!==e.sel)e.sel=b.objects.get(e.sel.id)||null;
  const el=$('card'),p=e.sel,f=e.person&&member(e.person),bl=e.bloom;
  let html='',cls='';
  if(f){
   cls='person';
   const t=s.theo,last=s.events.find(a=>a.who===f.who);
   const memo=f.who===4?'立ち寄り '+t.visits+'回・食事 '+t.meals+'杯・泊まり '+t.stays+'回'+(t.memories[0]?'<br>'+esc(t.memories[0].text):''):
    f.visitor?(f.paid?'スープを味わった旅人'+(f.place?'。'+f.place+'の席で':''):'街道を旅する人'):
    f.who===8?'荷を運び、草をはむ開拓団の栗毛':last?'最近のひとこと「'+esc(last.text)+'」':'';
   html=face(f.who,f.task==='eat'||f.task==='welcome',96)+'<div class="who"><strong>'+esc(label(f))+'</strong><small>'+roles[f.who]+'</small>'+
    '<p>'+esc(Camp.status(f,s))+'</p>'+(memo?'<p class="memo">'+memo+'</p>':'')+'</div><div class="acts">'+
    (f.task!=='sleep'&&!f.away?action('talk',f.who===8?'ふれあう':'話す','','gold'):'')+
    (f.who===4&&Trade.theo(w)&&s.shop?action('shop','取引'):'')+
    (f.seat||f.bed?action('use','利用先'):'')+action('follow','居場所')+action('cancel','閉じる')+'</div>'
  }else if(e.person){e.person=null;say('街道の先へ旅立ちました')}
  else if(p&&Wilds.wild(p)){
   cls='nature';
   const m=Wilds.marked(s,p);
   html='<div class="what">'+Panels.art(p.k,96,72)+'</div><div class="who"><strong>'+(p.k==='tree'?'森の木':'岩')+'</strong><small>自然</small>'+
    '<p>'+(p.k==='tree'?'伐ると':'割ると')+Wilds.yieldText(p.k)+'。'+(m?'開拓の印がついています。':'')+'</p>'+
    '<p class="memo">印を付けると、バルドとシオンが日中の手の空いたときに作業します。</p></div><div class="acts">'+
    action('mark',m?'印を外す':'開拓の印を付ける','',m?'':'gold')+action('menu','範囲で開拓','wilds')+action('cancel','閉じる')+'</div>'
  }else if(p){
   cls='thing';
   const user=w.reserved(p.id),busy=user?.task==='sleep'&&user.checkDay===day(s.time);
   const back=[p.kit?'持参品':'',Craft.text(p.use||{}),p.paid?'銀貨'+p.paid:''].filter(Boolean).join('・');
   html='<div class="what">'+Panels.art(p.k,96,72)+'</div><div class="who"><strong>'+esc(name(p.k))+'</strong><small>'+p.w+'×'+p.h+facing(p)+'</small>'+
    '<p>'+esc(w.info(p))+'</p>'+(busy?'<p class="memo">朝より前に移動・撤去すると、宿代16枚を返金します。</p>':'')+
    (back&&w.canRemove(p)?'<p class="memo">撤去すると '+esc(back)+' が戻ります</p>':'')+'</div><div class="acts">'+
    (user?action('guest',esc(label(user))+'を見る'):'')+
    (p.k==='wagon'?action('tab','資材を見る','stock','gold'):'')+
    (p.k==='fire'&&!w.fire&&s.carried.kettle?action('cook','調理鍋をかける','','gold'):'')+
    (p.k==='hearth'&&!s.open&&p.use?.kettle?action('uncook','鍋を下ろす'):'')+
    (p.k==='sawmill'?action('sourceMill','加工画面を開く','','gold'):'')+
    (p.k!=='path'?action('move','移動'):'')+(turnable(p.k)?action('rotate','向き'):'')+(colorable(p.k)?action('color','外観'):'')+
    (w.canRemove(p)?action('remove','撤去'):'')+action('cancel','閉じる')+'</div>'
  }else if(bl){
   cls='nature';
   const m=Wilds.marked(s,bl),open=Wilds.blooming(s,b,bl);
   html='<div class="what">'+Glyphs.html('bloom',64)+'</div><div class="who"><strong>野花の群れ</strong><small>自然</small>'+
    '<p>'+(open?'摘むと'+Wilds.yieldText('bloom')+'。二日ほどで咲き戻ります。':'摘んだばかり。しばらくすると咲き戻ります。')+'</p>'+
    '<p class="memo">印を付けると、エルナとシオンが日中に摘みに行きます。</p></div><div class="acts">'+
    (open?action('mark',m?'印を外す':'摘む印を付ける','',m?'':'gold'):'')+action('menu','範囲で開拓','wilds')+action('cancel','閉じる')+'</div>'
  }
  el.className='bar '+cls;render(el,html);el.hidden=!html
 }
 // 建築の棚。品の絵と、素材の足りなさだけを一覧に出し、詳しい説明は右の欄へ。
 function buildPanel(){
  if(e.mode!=='build')return;
  render($('shelves'),Panels.shelves(w,e.shelf));
  const k=specs[e.tool]?e.tool:e.peek;
  if(!down.size&&render($('items'),Panels.items(w,e.shelf,e.tool)))paintActive();
  if(!down.size)render($('detail'),Panels.detail(w,k,e.moving&&k===e.tool,k===e.tool));
  $('undo').disabled=!w.undo.length
 }
 function paintActive(){
  const el=document.querySelector('#items .item.on canvas');
  if(el)Scene.icon(el,e.tool,e.s,e.r)
 }
 function wildsBar(){
  if(e.mode!=='wilds')return;
  const n={tree:0,rock:0,bloom:0};for(const m of s.marks)n[m.kind]++;
  const filter=(k,t)=>'<button data-act="filter" data-arg="'+k+'" class="'+(e.filter[k]?'on':'')+'">'+Glyphs.html(k==='tree'?'timber':k==='rock'?'stone':'bloom',24)+t+'</button>';
  const html='<strong>'+Glyphs.html('wilds',32)+'開拓</strong><div class="group">'+filter('tree','木')+filter('rock','岩')+filter('bloom','野花')+'</div>'+
   '<div class="group">'+action('unmark','印を付ける','on',e.unmark?'':'on')+action('unmark','印を外す','off',e.unmark?'on':'')+'</div>'+
   '<p>クリックで一つ、ドラッグで範囲に印を'+(e.unmark?'外します':'付けます')+'。<small>印　木 '+n.tree+'・岩 '+n.rock+'・野花 '+n.bloom+'　｜　木と岩はバルドとシオン、野花はエルナとシオンが日中に</small></p>'+
   (s.marks.length?action('clearMarks','印をすべて外す'):'')+action('menu','閉じる','wilds');
  render($('wildsbar'),html)
 }
 // 比べる素材（g）と、実際に注文する素材（focus）は原木を経由する場合に異なる。
 function showStock(part='',g='',k=null,focus=g){
  supplyRoute=part?{part,k,g,focus}:null;
  tab='stock';shown=null;pointer=null;ui()
 }
 function inspectGood(g,cell=null){
  if(!specs[e.tool]||e.moving||!Supply.materials(s,e.tool).some(x=>x.g===g))return;
  // 他の棚を眺めた場合も、対象は実際に選んだ品。以前クリックした候補地を上書きしない。
  const same=plan?.k===e.tool;
  const target=cell??(same?plan.cell:null);
  // すでに開いた台帳で素材を切り替えても、細くなった棚の位置では上書きしない。
  const keep=same&&supplyRoute?.k===e.tool&&cell===null;
  plan=Supply.plan(s,e,keep?plan.view:view(),keep?plan.left:$('items').scrollLeft,target);
  if(!plan)return;
  plan.shelf=Craft.shelf(plan.k);
  showStock('compare',g,plan.k);save()
 }
 function comparePlan(){
  if(!plan)return;
  const rows=Supply.materials(s,plan.k),g=(rows.find(x=>x.missing)||rows[0])?.g;
  if(g)showStock('compare',g,plan.k);else resumePlan()
 }
 function supplyStep(part,focus=''){
  const r=tab==='stock'?supplyRoute:null;
  showStock(part,r?.g,r?.k,focus)
 }
 function beginHarvest(kind){
  if(!Object.hasOwn(Wilds.kinds,kind))return;
  tab=null;e.mode='wilds';clear();e.unmark=false;
  for(const key in e.filter)e.filter[key]=key===kind;
  e.guided=kind;pointer=null;ui()
 }
 function beginTrade(g=''){
  if(!Trade.theo(w)||!s.shop){
   if(g)showStock('compare',g,supplyRoute?.k);
   else{showStock();$('shopStatus').scrollIntoView({block:'start'})}
   return
  }
  shopNote=null;shopGood=g;modal('shop')
 }
 function resumePlan(){
  if(!plan||drag)return;
  if(book.open)closeBook();
  const {k,shelf,r,style,left,cell,view:camera}=plan;
  if(!Craft.price(s,k)||permanent(k)&&b.find(k)){
   plan=null;tab=null;ui();save();say('今は新しく置けません。棚から選び直してください');return
  }
  if(returnTo)leavePlace(false);
  pointer=null;tab=null;supplyRoute=null;e.mode='build';clear();
  e.tool=k;e.shelf=shelf;e.r=r;e.s=style;setView(camera);
  recalled=cell;ui();$('items').scrollLeft=left;paintActive();
  if(e.error)say('候補地　'+e.error);
  else if(cell!=null)say('前に選んだ場所です。置きたいところをクリック')
 }
 function progress(){
  const el=$('blueprint');
  el.hidden=!plan||e.flow>0||!!returnTo||(!s.open&&!!tab)||(tab==='stock'&&!!supplyRoute?.k);
  if(!el.hidden&&!down.size)render(el,Supply.ribbon(w,plan))
 }
 function ledger(){
  const el=$('ledger');
  el.hidden=!tab||e.quiet;
  $('ui').classList.toggle('side',!!tab);
  if(tab!=='stock')supplyRoute=null;
  if(!tab){shown=null;return}
  for(const btn of document.querySelectorAll('#ledgertabs [data-arg]'))on(btn,btn.dataset.arg===tab);
  // 押してから離すまでの間に新着で履歴の添字がずれないよう、描画した行と対応づける。
  if((tab==='journal'||tab==='stock')&&down.size&&shown===tab)return;
  const html=tab==='stock'?(supplyRoute?Supply.page(w,draft,supplyRoute,arrival):Panels.stock(w,draft)):tab==='people'?Panels.people(w):tab==='money'?Panels.money(w):Panels.journal(w,chapter);
  const sheet=$('sheet'),top=shown===tab?sheet.scrollTop:0;
  if(render(sheet,html)||shown!==tab){
   if(tab==='journal')events=s.events.slice();
   sheet.scrollTop=top
  }
  shown=tab
 }
 let shown=null;
 function showChapter(id){
  if(chapter!==id)shown=null;
  tab='journal';chapter=id;ui()
 }
 function trafficPanel(){
  const visible=s.open&&!!e.flow;
  $('flowbar').hidden=!visible;
  $('flowinfo').hidden=!visible;
  if(!visible)return;
  $('before').disabled=!s.previous;on('before',e.flow===2);on('current',e.flow===1);
  const rec=e.flow===2?s.previous:s.tracks,daily=e.flow===2?s.yesterday:s.today;
  const reasons=Talk.reasons(rec).map(([k,n])=>Talk.why[k]+' '+n+'人').join('・');
  render($('flowinfo'),'<b>食事 '+(daily.food/8)+'杯　見送り '+rec.missed+'人</b>'+(reasons?'<br><small>'+reasons+'</small>':'')+
   '<br><i>◆</i> 歩いた回数　<em>1</em> 席の場所ごとの杯数<br><small>よく通るほど印が大きくなります</small>')
 }
 function badges(){
  const fresh=s.fresh.some(k=>Craft.listed(s,k)&&Panels.revealed(s,k)),unseen=s.finds.some(f=>!f.seen);
  const list={build:fresh,journal:unseen||Stories.unread(s),stock:s.trip?.phase==='unload'};
  for(const el of document.querySelectorAll('#mainmenu [data-arg]')){
   const id=el.dataset.arg;
   el.classList.toggle('dot',!!list[id]);
   on(el,id===e.mode||id===tab||id==='steps'&&!!e.flow)
  }
 }
 // 日常の声は一枚だけ。声を開く時には表示中の全文を渡し、直近の別の発言で差し替えない。
 function bulletins(now){
  const a=s.news,news=$('news');
  if(a&&a!==lastNews){
   lastNews=a;
   if(!a.moment&&!e.quiet&&!e.flow&&!book.open&&
      (now>=newsUntil||a.important&&!bulletin?.important&&!news.matches(':hover'))){
    bulletin=a;newsUntil=now+Math.min(11200,Math.max(6500,a.text.length*170));
    // お客さんを見た感想を読み取れるよう、最初の発見を少し待つ。
    if(!s.finds.length)ideaAfter=Math.max(ideaAfter,now+3500);
    const brief=a.text.length>42?a.text.slice(0,38)+'…':a.text;
    const quote=esc(brief).replace(/^(.{8,16}?[。！？])　?(?=.{7,17}$)/,'$1<br>');
    render(news,face(a.who,a.smile??a.important,92)+'<span><strong>'+names[a.who]+
     '<small>全文を読む 〉</small></strong><span class="quote">'+quote+'</span></span>')
   }
  }
  news.hidden=!bulletin||!!e.flow||now>=newsUntil&&!news.matches(':hover')&&!$('finds').matches(':hover');
  const invite=$('invitation'),id=['advice','firstStay'].find(k=>{
   const m=Stories.entry(s,k);return m&&!m.read&&!m.shown
  });
  invite.hidden=!id;
  if(id){
   invite.dataset.arg=id;
   render(invite,face(id==='advice'?4:3,true,48)+(id==='advice'?'テオからの相談':'初めての宿泊')+' 〉')
  }
  // 初回の答えを、本人が話すより先に札で明かさない。作業で保留中なら件数だけは残す。
  const list=s.finds.filter(f=>!f.seen);
  const first=s.finds.at(-1);
  const waiting=first?.shown===false&&!first.seen;
  render($('finds'),waiting?action('discover',Glyphs.html('spark',24)+names[first.who]+'のひらめきを聞く 〉',first.id,'more'):Panels.finding(list,!!e.flow));
  $('finds').hidden=!list.length||tab==='journal'&&chapter==='ideas';
  $('bulletins').classList.toggle('tracking',!!e.flow)
 }
 function hud(){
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
  // 日付は朝6時に変わる。0〜6時は前日の夜の続きであることを日付の脇に添える（幅は変えない）。
  $('today').toggleAttribute('data-late',s.open&&h<6);
  const count=Stories.unread(s);
  $('letter').hidden=!Stories.ids(s).length;
  $('unread').hidden=!count;
  if($('unread').textContent!==String(count))$('unread').textContent=count;
  $('shortage').hidden=!s.open||w.pantry();
  const reason=s.stock.food?'予約分のみ':'食材切れ';
  if($('shortage').textContent!==reason)$('shortage').textContent=reason;
  $('theo').hidden=!(s.open&&Trade.theo(w)&&s.shop);
  if(!down.size)bulletins(performance.now());
  badges();buildPanel();wildsBar();card();hint();ledger();progress()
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
   for(const el of document.querySelectorAll('[data-kit]')){
    const k=el.dataset.kit,item=kit(k),label=k==='log'?'席':name(k);
    const pot=item?.k==='fire';
    el.classList.toggle('done',flags[k]);
    el.textContent=pot?'鍋をかける火を選ぶ':label+(flags[k]?'を見る':item?'を確認':'を選ぶ');
    el.title=pot?'焚き火を選んで、調理鍋をかけられます':item&&!flags[k]?w.info(item):el.textContent
   }
  }
  $('sound').innerHTML=icon(s.muted?'mute':'audio');
  $('pause').innerHTML=icon(speed?'pause':'play');
  $('pause').setAttribute('aria-label',speed?'一時停止':'再開');
  for(const [id,v] of Object.entries({pause:!speed,normal:speed===1,fast:speed===2,rush:speed===4,
   grid:e.grid,fade:e.auto,select:e.tool==='select',erase:e.tool==='erase'}))on(id,v);
  $('mainmenu').hidden=e.mode!=='menu';$('build').hidden=e.mode!=='build';$('wildsbar').hidden=e.mode!=='wilds';
  $('items').dataset.view='';
  canvas.style.cursor=e.quiet||e.tool==='select'?'grab':'crosshair';
  hud();preview()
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
 // 開拓の対象。絵の上を優先し、なければ足元のマス。野花は地表の群れ。
 function wildAt(q){
  const hit=Scene.pick(e,q.wx,q.wy),p=hit.p&&Wilds.wild(hit.p)?hit.p:b.obj(q.a);
  if(p&&Wilds.wild(p)&&e.filter[p.k])return {p};
  const bl=Wilds.bloomAt(w,q.a);
  if(bl&&e.filter.bloom)return {bloom:bl};
  return {}
 }
 function preview(){
  const label=$('hover');
  e.target=e.hover=e.ghost=e.previewPath=null;e.error='';e.caution=false;label.hidden=true;
  if(stage!=='play'||e.quiet||drag?.pan||book.open)return;
  if(!pointer){
   if(recalled!=null&&specs[e.tool]){
    const p=e.ghost=make(e.tool,I(recalled),J(recalled),e.r,e.s);
    e.error=w.check(p);e.caution=!e.error&&w.survey(p).warn
   }
   return
  }
  recalled=null;
  const q=e.hover=aim(pointer);if(!q)return;
  const {a,wx,wy}=q,k=e.tool;
  // 置いた直後は、カーソルが別のマスへ移るまで次の予告を出さず、同じ場所の再クリックも受け付けない。
  if(e.rest&&(e.rest.a!==a||e.rest.k!==k))e.rest=null;
  let text='',state='';
  if(e.rest){text=e.rest.text;state='done'}
  else if(specs[k]){
   const p=e.ghost=make(k,I(a),J(a),e.r,e.s,e.moving?.id||0);
   e.error=w.check(p,e.moving);
   // 緑は置けて使える、黄は置けるが使いにくい、赤は置けない。
   const note=e.error?null:w.survey(p,e.moving);
   e.caution=!!note?.warn;state=e.error?'warn':e.caution?'caution':'ok';
   text=e.error||note.text||(e.moving?'ここへ移動できます':'設置できます');
   if(!e.moving&&/^(素材|銀貨)が足りません/.test(e.error)){
    text+='　クリックで調達へ'
   }
   if(!e.error&&(seat(k)||tent(k)||['hearth','desk','wagon','sawmill'].includes(k)))e.previewPath=w.sample?.path;
  }else if(k==='wilds'){
   const z=e.target=wildAt(q),x=z.p||z.bloom;
   canvas.style.cursor='crosshair';
   if(x){
    const kind=Wilds.kindOf(x);
    const had=Wilds.marked(s,x);canvas.style.cursor=(e.unmark?had:!had)?'pointer':'crosshair';
    text=(kind==='tree'?'木　伐ると':kind==='rock'?'岩　割ると':'野花　摘むと')+Wilds.yieldText(kind)+
     (e.unmark?(had?'　印あり・クリックで外す':'　印なし'):(had?'　印あり':'　クリックで印'))
   }
  }else{
   const hit=Scene.pick(e,wx,wy),p=b.obj(a);
   if(pointer.altKey)e.target={p};
   else if(hit.f&&k==='select')e.target=hit;
   else if(e.auto&&p)e.target={p};
   else e.target=hit.p?hit:{p};
   const z=e.target;
   if(z.f)text=Camp.label(z.f)+'　'+Camp.status(z.f,s);
   else if(z.p)text=(Wilds.wild(z.p)?(z.p.k==='tree'?'森の木':'岩'):name(z.p.k))+(k==='erase'&&w.canRemove(z.p)?'　撤去':'');
   else if(k==='select'&&Wilds.bloomAt(w,a))text='野花の群れ'
  }
  if(text){
   label.hidden=false;label.className=state;label.textContent=text;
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
 function select(p){
  clear();e.sel=p;
  // 荷馬車は倉庫。選ぶと資材の欄を開く。
  if(p?.k==='wagon'){tab='stock';supplyRoute=null;shown=null}
  ui()
 }
 function person(f,center=false){
  clear();e.person=f.id;
  if(center){const q=w.position(f);zoom(Math.max(scale,base()));position(q.x,q.y)}
  ui()
 }
 function edited(error,p=null){
  if(error){say(error);return false}
  if(p&&!e.moving&&!e.sel&&e.tool===p.k){
   if(plan?.k===p.k){plan=null;if(supplyRoute?.k){supplyRoute=null;tab=null}}
   recalled=null
  }
  if(p)e.effects.push({...p,time:performance.now(),placed:true});
  Music.fx(p?'build':'undo',p?.k);save();
  if(e.moving||e.sel)select(p);else if(p&&permanent(p.k))choose('select');
  else{
   if(p&&e.tool===p.k)e.rest={a:key(p.i,p.j),k:p.k,text:p.k==='path'?'小道を敷きました':p.k==='tree'?'若木を植えました':name(p.k)+'を置きました'};
   ui()
  }
  return true
 }
 function erase(p){if(p)edited(w.remove(p))}
 function change(rotation){
  const p=e.sel,k=p?.k||e.tool;
  if(!specs[k]||!(rotation?turnable(k):colorable(k)))return;
  const current=p?.r??e.r;
  const r=rotation?Ground.rotate(k,current):current;
  const s0=((p?.s??e.s)+Number(!rotation))%3;
  if(p){
   const q=make(k,p.i,p.j,r,s0,p.id);
   edited(w.put(q,p),q)
  }else{e.s=s0;e.r=r;e.rest=null;ui();paintActive()}
 }
 // 「付ける」は印のない物にだけ、「外す」は印のある物にだけ効く。ドラッグの範囲指定と同じ規則。
 function markAt(){
  const x=e.target?.p||e.target?.bloom;if(!x)return;
  const on=!e.unmark,had=Wilds.marked(s,x);
  if(on===had){say(on?'すでに印が付いています':'印は付いていません');return}
  const error=Wilds.mark(w,x,on);
  if(error){say(error);return}
  e.effects.push({...pos(key(x.i,x.j)),time:performance.now(),mark:on});
  Music.fx(on?'select':'undo');save();ui()
 }
 function click(){
  preview();if(!e.hover||e.rest)return;
  if(e.tool==='erase')erase(e.target.p);
  else if(e.tool==='wilds')markAt();
  else if(e.ghost){
   const p=e.ghost;
   if(!e.moving&&/^(素材|銀貨)が足りません/.test(e.error)){
    const row=Supply.materials(s,p.k).find(x=>x.missing);
    if(row){inspectGood(row.g,e.hover.a);return}
   }
   edited(w.put(p,e.moving),p)
  }else if(e.target.f){person(e.target.f);Music.fx('talk')}
  else if(e.target.p)select(e.target.p);
  else{
   const bl=Wilds.bloomAt(w,e.hover.a);
   if(bl){clear();e.bloom=bl;ui()}else clearSel()
  }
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
 function region(h){
  const kinds=Object.keys(e.filter).filter(k=>e.filter[k]);
  const n=Wilds.region(w,I(h.a),J(h.a),I(h.b),J(h.b),kinds,!e.unmark);
  say(n?(e.unmark?n+'か所の印を外しました':n+'か所に開拓の印を付けました'):'範囲に'+(e.unmark?'印のついた':'選んだ種類の')+'自然がありません');
  if(n){save();Music.fx(e.unmark?'undo':'select')}
 }
 function finish(ev){
  if(!drag)return;
  const d=drag;drag=null;
  if(d.road){
   if(d.after.length){
    w.undo.push({before:d.before,after:d.after,delta:d.delta});edited('',d.after.at(-1))
   }else if(d.error)say(d.error)
  }else if(d.region&&e.harvest){
   const h=e.harvest;e.harvest=null;region(h);ui()
  }else if(!ev||d.pan||e.quiet)ui();
  else if(ev.button===0)click();
  else if(specs[e.tool]||e.tool==='erase')choose('select');
  else clearSel()
 }
 canvas.oncontextmenu=ev=>ev.preventDefault();
 canvas.onpointerleave=()=>{if(!drag){
  pointer=null;preview()
 }};
 canvas.onpointerdown=ev=>{
  if(drag||book.open||performance.now()<blockedUntil)return;
  pointer=ev;canvas.setPointerCapture(ev.pointerId);
  const road=e.tool==='path'&&ev.button===0&&!e.quiet;
  const area=e.tool==='wilds'&&ev.button===0&&!e.quiet;
  drag={road,region:area,x:ev.clientX,y:ev.clientY,cx:cam.x,cy:cam.y,touched:new Set(),delta:0,before:[],after:[]};
  preview();
  if(road&&e.hover)pathTool(e.hover.a);
  if(area&&e.hover)drag.start=e.hover.a
 };
 canvas.onpointermove=ev=>{
  pointer=ev;
  if(e.tool!=='select')guardUntil=performance.now()+1150;
  if(drag&&!drag.road&&!drag.region){
   const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
   if(Math.hypot(dx,dy)>4||drag.pan){
    drag.pan=true;wide=false;position(drag.cx-dx/scale,drag.cy-dy/scale);canvas.style.cursor='grabbing'
   }
  }
  preview();
  if(drag?.road&&e.hover)pathTool(e.hover.a);
  if(drag?.region&&e.hover&&drag.start!==undefined&&(e.harvest||Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>8))
   e.harvest={a:drag.start,b:e.hover.a};
  if(e.quiet)wake()
 };
 canvas.onpointerup=ev=>{pointer=ev;finish(ev)};
 canvas.onpointercancel=()=>finish();
 canvas.onwheel=ev=>{
  ev.preventDefault();if(drag)return;
  guardUntil=performance.now()+700;
  zoom(scale*Math.pow(1.18,-Math.sign(ev.deltaY)),ev.clientX,ev.clientY);
  pointer=ev;preview()
 };
 // 建築の棚の上では、指した品の説明を右の欄に出す。
 $('items').addEventListener('pointerover',ev=>{
  const k=ev.target.closest('[data-item]')?.dataset.item;
  if(k&&e.peek!==k){
   e.peek=k;buildPanel();
   // 説明を読める間だけ指した品は「見た」ことにして NEW を外す。通りすがりは数えない。
   clearTimeout(peekTimer);
  if(s.fresh.includes(k))peekTimer=setTimeout(()=>{if(!book.open&&e.peek===k&&e.mode==='build'&&(!specs[e.tool]||e.tool===k)){seen(k);hud()}},700)
  }
 });
 let peekTimer=0;
 $('items').addEventListener('pointerleave',()=>{if(e.peek){e.peek=null;buildPanel()}});
 $('items').addEventListener('wheel',ev=>{
  if(Math.abs(ev.deltaY)>Math.abs(ev.deltaX)){$('items').scrollLeft+=ev.deltaY;ev.preventDefault()}
 },{passive:false});
 // 視点を一時的に借りる。建築の選択や台帳・足あとの状態は一切触らない。
 const view=()=>({x:cam.x,y:cam.y,z:scale,wide});
 function setView(q){
  if(scale!==q.z)zoom(q.z);
  position(q.x,q.y);wide=!!q.wide
 }
 function visitPlace(){
  const {m,id}=reader;
  if(!m||id==='advice'||reader.live)return;
  const p=make(m.k,I(m.cell),J(m.cell),m.r);
  returnTo??=view();
  closeBook();
  const z=Math.max(base()*1.15,Math.min(4,scale));
  setView({x:p.x+(tab?185:0)/z,y:p.y+(e.mode==='menu'?-16:28)/z,z});
  e.landmark={cell:m.cell,k:m.k,r:m.r,time:performance.now()};
  $('memoryName').innerHTML='<b>'+Stories.titles[id]+'</b>　'+esc(Stories.date(m))+
   '<small>当時の'+esc(name(m.k))+(id==='firstMeal'?'　・　'+esc(m.guest)+'さんの席':'')+'</small>';
  $('visit').hidden=false;$('visit').classList.add('marking')
 }
 function leavePlace(restore){
  if(restore&&returnTo)setView(returnTo);
  returnTo=e.landmark=null;$('visit').hidden=true;
  pointer=null;preview()
 }
 function moveView(to,duration,done){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setView(to);done();return}
  pan={from:view(),to,duration,done,start:performance.now()}
 }
 function glide(ms){
  const {from,to,start,duration,done}=pan;
  const u=Math.min(1,Math.max(0,(ms-start)/duration)),mix=k=>from[k]+(to[k]-from[k])*smooth(u);
  if(u<1)setView({x:mix('x'),y:mix('y'),z:mix('z')});
  else{pan=null;setView(to);done()}
 }
 // 強制演出は一度に一つ。ドラッグ以外にも購入・選択・調整が続く間は割り込まない。
 function presentMoment(now){
  if(book.open||e.quiet||e.flow||e.moving||drag||down.size||pressed.size||e.landmark||
     document.hidden||tab||now<guardUntil||now<autoAfter)return;
  const kind=Stories.automatic(w,!mealAt||now-mealAt>=530,now>=ideaAfter&&e.tool==='select');
  if(kind==='idea'&&now<ideaAfter+1600&&($('news').matches(':hover')||$('finds').matches(':hover')))return;
  if(!kind)return;
  if(kind==='idea'){discover(s.finds.at(-1),true);return}
  const fire=kind==='firstFire',guest=!fire&&w.firstDiner();
  if(!fire&&!guest){
   if(now<autoAfter+3500)return;
   // 既に席を立った後。別の旅人や今の建物にカメラを向けず、当時の記録を開く。
   read(kind,{recall:true});return
  }
  e.fireside=fire;e.diner=guest;
  read(kind,{live:true});
  if(fire)Music.fx('fireside');
  const z=fire?Math.min(innerWidth/365,innerHeight/202):Math.min(innerWidth/320,innerHeight/181);
  const p=fire?w.fire:w.position(guest);
  moveView({z,x:p.x,y:p.y+camOffset(z)},fire?760:540,()=>book.classList.remove('arriving'))
 }
 // 火の輪を、会話窓より上の空間の中央に収める。
 function camOffset(z){return (book.getBoundingClientRect().height/2+innerHeight*.015)/z-8}
 function openBook(mode){
  pressed.clear();pointer=null;preview();clearTimeout(peekTimer);
  if(mode.startsWith('conversation')||mode==='inbox'){
   bulletin=null;newsUntil=0;$('news').hidden=true
  }
  book.className=mode;
  if(!book.open)book.showModal();
  book.scrollTop=0
 }
 function showPage(){
  const el=$('pages'),folio=reader.find&&reader.index===1;
  if(reader.find)book.className=folio?'discovery':'conversation inspired';
  el.innerHTML=folio?Discovery.page(s,reader.find,b):Stories.speech(reader);
  portraits(el);
  if(folio)Discovery.paint(el);
  el.querySelector('[data-act="next"]').focus({preventScroll:true});
  book.scrollTop=0
 }
 function read(id,options={}){
  if(e.quiet||drag||reader)return;
  const m=Stories.entry(s,id);
  if(!m&&id!=='arrival')return;
  const {live}=options;
  reader={id,m,lines:Stories.pages(id,m),index:0,...options,origin:live?view():null};
  openBook('conversation'+(live?(id==='firstFire'?' fireside':' firstCup')+' arriving':'')+(id==='advice'?' epistle':''));
  showPage();
  if(m&&!m.shown){m.shown=true;save()}
 }
 function letters(){
  const ids=Stories.ids(s);
  if(ids.length===1){read(ids[0]);return}
  if(!ids.length||e.quiet||drag)return;
  $('pages').innerHTML=Stories.list(s);portraits($('pages'));openBook('inbox');
  $('pages').querySelector('button').focus({preventScroll:true})
 }
 function recall(a){
  if(!a||e.quiet||drag||book.open)return;
  reader={id:'voice',index:0,voice:a,lines:[{...a,smile:a.smile??a.important}]};
  openBook('conversation');showPage()
 }
 function discover(f,automatic=false){
  if(!f||e.quiet||drag||book.open)return;
  const who=f.who;
  reader={id:'idea',index:0,find:f,lines:[{who,text:f.text,smile:true}],
   recall:automatic&&(!s.roster.some(a=>a.who===who&&!a.away&&!a.done&&a.task!=='sleep')||day(s.time)!==f.day)};
  openBook('conversation inspired');showPage();
  if(!f.shown){f.shown=true;save()}
 }
 function talk(f,guide=false){
  if(!f||f.task==='sleep'||f.away||drag||book.open)return;
  const line=Talk.speak(w,f,guide);
  if(line.found){discover(line.found);hud();return}
  if(line.pet)e.pat=performance.now()+2500;
  const who=f.who,name=label(f),last=s.events[0];
  if(!line.pet&&(last?.text!==line.text||last.who!==who||last.name!==name))
   Camp.line(s,who,line.text,false,false,{name,smile:line.smile});
  reader={id:'talk',index:0,lines:[{...line,who,name}]};
  openBook('conversation');showPage();save();hud();
  Music.fx('talk')
 }
 function next(){
  if(!reader||book.classList.contains('leaving'))return;
  const {find,m}=reader;
  if(reader.index<(find?1:reader.lines.length-1)){
   reader.index++;showPage();return
  }
  if(find&&!find.seen){find.seen=true;save()}
  if(m&&!m.read){m.read=true;save()}
  closeBook()
 }
 function closeBook(){
  if(book.classList.contains('leaving'))return;
  const end=()=>{
   const now=performance.now();
   // 4倍速でもひらめきの直後に次のページを強制しない。夜の火と実際の着席は優先する。
   if(reader){
    autoAfter=now+(reader.opening?750:1600);
    ideaAfter=Math.max(ideaAfter,now+5500)
   }
   if(e.diner)e.effects=e.effects.filter(a=>a.first!==e.diner);
   e.diner=null;e.fireside=false;reader=null;
   blockedUntil=performance.now()+295;
   guardUntil=performance.now()+450;
   book.close();book.className='';pointer=null;preview()
  };
  if(reader?.live){
   book.classList.remove('arriving');book.classList.add('leaving');
   moveView(reader.origin,510,end)
  }else end()
 }
 book.addEventListener('cancel',ev=>{ev.preventDefault();closeBook()});
 book.addEventListener('click',ev=>{
  if(!reader)return;
  if(ev.detail>1||book.classList.contains('leaving')){
   ev.preventDefault();ev.stopPropagation();return
  }
  if(!ev.target.closest('button')&&ev.target.closest('.speech'))next()
 });
 book.addEventListener('keydown',ev=>{
  if(!reader||!['Enter',' ','ArrowLeft','ArrowRight'].includes(ev.key))return;
  ev.preventDefault();ev.stopPropagation();
  if(ev.repeat||book.classList.contains('leaving'))return;
  if(ev.key==='ArrowLeft')actions.prev();
  else if(ev.key==='ArrowRight'||!ev.target.closest('button'))next();
  else ev.target.closest('button').click()
 });
 book.addEventListener('close',()=>{if(stage==='play'&&!book.open)hud()});
 function modal(mode){
  if(e.quiet&&mode!=='reset'||drag||reader)return;
  const body=$('pages');
  let title='',html='';
  if(mode==='shop'){
   if(!Trade.theo(w)||!s.shop){if(book.open)closeBook();say('テオとはいま取引できません。'+Trade.absence(w));return}
   title='テオの店';html=Panels.market(w,shopNote,shopGood,Supply.gap(w,supplyRoute?.k,shopGood),!!supplyRoute?.k)
  }else if(mode==='reset'){
   title='新しい領地で始めますか？';
   html='<p>この開発版の旅の記録を置き換えます。今の旅には戻れません。</p>'+action('begin','新しい旅を始める')
  }else{
   title='LITTLE LIEVE';
   html='<h3>リーヴェの街角　開拓のはじまり</h3><p>王国から領地を授かったシオンたちが、森を抜けて街道へ。通りかかる旅人に、ミルカのスープをどうぞ。</p>'+
   '<p>設営の朝は時が止まっています。持参品と荷馬車の素材で、領主のテント・調理用焚き火・席を好きな順で置き「旅人を迎える」で出発します。</p>'+
   '<p><b>建築</b>　棚から品を選んで置きます。右の欄で材料の手持ちと必要数を比べられます。置いたものは「見る」で選んで移動・撤去でき、撤去すると使った素材と持参品が戻ります。</p>'+
   '<p><b>開拓</b>　木・岩・野花に印を付けると、仲間が日中の手の空いたときに伐ったり摘んだりします。ドラッグで範囲をまとめて指示できます。</p>'+
   '<p><b>調達</b>　棚で選んだ品の材料を押すと、値段と時間を比べられます。足りないまま候補地をクリックすれば、その場所も覚えます。上の控えから配置に戻れます。別の品で調べると控えは入れ替わります。</p>'+
   '<p><b>資材</b>　加工、テオの店、荷駄隊、朝の仕入れもここから。荷駄隊は注文確定で支払い、出発前まで取り消せます。加工・輸送中の材料は入庫した分から使えます。</p>'+
   '<p><b>仲間・経営・足あと・旅日誌</b>　仲間と話すと、その時の一言や、温めていた思いつきが聞けます。経営では売上と仕入れ、建築への投資を分けて見られます。足あとは旅人が歩いたマスと、見送った理由を残します。</p>'+
   '<p><b>便り</b>　右上の封筒と旅日誌に思い出や手紙が残ります。読む間は時間が止まります。本文クリックか矢印キーでページを送り、Enter・Space で選択。「あとで」や Esc なら未読のままです。</p>'+
   '<p><b>仲間のひとこと</b>　左上の顔を押すと、時間を止めて全文を読めます。J で旅日誌を開き、ひとことや作り方をもう一度聞けます。</p>'+
   '<p><b>ひらめき</b>　仲間の話に続いて、品物と材料を確かめられます。「あとで」なら未確認のまま。建築棚の「新」は、まだ棚で見ていない品の印です。品物を選ぶか、指して説明を読むと消えます。</p>'+
   '<p>普通の焚き火は暖を取る火です。設営中は「見る」で選び、調理鍋をかければスープを出せます。</p>'+
   '<p>鍋の緑の印は受け渡し口、金は料理人の場所。赤は通れない場所です。席の前か横に一歩分の空きを。夕方には寝床を探す人もいます。</p>'+
   '<p>置く前の足元は、緑なら置けてそのまま使えます。黄は置けますが、入口や席、作業場所が使えなくなります。赤は置けません。</p>'+
   '<p class="note">B 建築　X 開拓　I 資材　P 仲間　E 経営　F 足あと　J 旅日誌<br>R 向き　C 外観　Del 撤去　G 格子　T 自動透過　H 鑑賞<br>ドラッグ・WASDで移動　ホイールで拡縮　M 全景　Home 帰還<br>Space 停止・再開　1／2／4 倍速　Ctrl＋Z 戻す　右クリック・Esc 解除</p>'+
   '<p class="note">正式開発版 v'+document.documentElement.dataset.version+' の自動保存。設営の完了時と再開時に、取り消し履歴はリセットされます。</p><div class="actions">'+action('toTitle','タイトルへ')+action('save','今すぐ保存')+'</div>'
  }
  body.innerHTML='<h2 id="subject">'+title+'</h2>'+html+'<div class="actions">'+action('close',stage==='title'?'戻る':mode==='shop'&&supplyRoute?'調達に戻る':'地図に戻る')+'</div>';
  portraits(body);
  if(!book.open)openBook(mode==='shop'?'market':'')
 }
 // 求めた数のうち実際に動いた数と銀貨を知らせる。一部だけ動いたときも成功として示す。
 function trade(side,arg){
  const [g,n]=arg.split(':'),r=Trade.deal(w,g,+n,side),u=Craft.units[g]||'つ';
  if(r.error)shopNote={text:r.error,warn:true};
  else{
   const partial=r.short?side==='buy'?r.short==='have'?'（在庫の残り全部）':'（銀貨で買える分）':r.short==='have'?'（手持ちの全部）':'（テオの銀貨で買い取れる分）':'';
   shopNote={text:Craft.names[g]+'を'+r.n+u+(side==='buy'?'購入しました'+partial+'　銀貨−':'売りました'+partial+'　銀貨＋')+r.value};
   Music.fx('select')
  }
  save();modal('shop')
 }
 let shopNote=null;
 function menu(id){
  if(id==='build'||id==='wilds'){
   e.mode=e.mode===id?'menu':id;clear();ui();return
  }
  if(id==='steps'){actions.flow();return}
  if(id==='stock'&&tab===id&&supplyRoute){showStock();return}
  tab=tab===id?null:id;ui()
 }
 function tempo(n){if(s.open){speed=n;ui()}else say('設営中です。「旅人を迎える」で時が動きます')}
 const actions={
  flow:()=>{if(s.open){e.flow=e.flow?0:1;ui()}else say('足あとは旅人を迎えたあとに残ります')},
  current:()=>{e.flow=1;ui()},before:()=>{if(s.previous){e.flow=2;ui()}},
  pause:()=>tempo(speed?0:1),normal:()=>tempo(1),fast:()=>tempo(2),rush:()=>tempo(4),
  quiet:hide,back:hide,fit,home,plus:()=>zoom(scale*1.25),minus:()=>zoom(scale/1.25),
  grid:()=>{e.grid=!e.grid;ui()},fade:()=>{e.auto=!e.auto;ui()},
  money:()=>menu('money'),letter:letters,help:()=>modal('help'),close:closeBook,
  read:id=>read(id),next,prev:()=>{if(reader?.index){reader.index--;showPage()}},
  visitPlace,returnView:()=>leavePlace(true),stayHere:()=>leavePlace(false),
  toFarm:()=>{showStock();$('farmSettings')?.scrollIntoView({block:'start'})},
  theo:()=>beginTrade(),
  begin,welcome,toTitle:()=>{
   save();if($('save').hidden){book.close();title()}else say('保存できませんでした。')
  },
  sound:()=>{s.muted=!s.muted;Music.mute(s.muted);ui();save()},
  save:()=>{save();closeBook();if($('save').hidden)say('旅の続きを保存しました')},
  select:()=>choose('select'),cancel:()=>clearSel(),erase:()=>choose(e.tool==='erase'?'select':'erase'),
  buildclose:()=>menu('build'),
  move:()=>{const p=e.sel;if(!p)return;e.mode='build';clear();e.moving=p;e.tool=p.k;e.r=p.r;e.s=p.s;e.shelf=Craft.shelf(p.k)||e.shelf;ui()},
  remove:()=>{if(e.sel)erase(e.sel)},rotate:()=>change(true),color:()=>change(false),
  talk:()=>talk(member(e.person)),
  follow:()=>{const f=member(e.person);if(f)person(f,true)},
  guest:()=>{const f=w.reserved(e.sel.id);if(f)person(f)},
  use:()=>{const f=member(e.person);if(f)select(b.objects.get(f.seat||f.bed))},
  undo:()=>{const error=w.back();if(!error)clear();edited(error)},
  menu,shelf:id=>{e.shelf=id;e.peek=null;ui()},
  tab:id=>{if(id==='stock')showStock();else{tab=id;ui()}},ledgerclose:()=>{tab=null;ui()},
  locate:id=>{const f=member(+id);if(f)person(f,true)},
  talkTo:id=>talk(member(+id)),
  inspectGood:g=>inspectGood(g),comparePlan,resumePlan,
  forgetPlan:()=>{plan=null;save();ui()},
  stockHome:()=>showStock(),stockGood:g=>g==='food'?actions.toFarm():showStock('compare',g),
  compareGood:g=>showStock('compare',g,supplyRoute?.k),
  backCompare:()=>showStock('compare',supplyRoute.g,supplyRoute.k),
  sourceTrip:g=>supplyStep('trip',g),
  sourceMill:()=>{
   if(e.guided==='tree'&&plan?.k&&Supply.materials(s,plan.k).some(q=>q.g==='lumber'))showStock('mill','lumber',plan.k);
   else supplyStep('mill')
  },
  sourceShop:beginTrade,
  sourceSell:()=>beginTrade(supplyRoute?.k?'coin':''),
  openTheo:()=>beginTrade(),
  sourceWild:beginHarvest,
  tool:k=>{tab=null;tool(k)},
  fillDraft:g=>{
   const msg=Orders.fill(w,draft,g,Supply.gap(w,supplyRoute?.k,g,supplyRoute?.g));
   if(msg)say(msg);else save();ui()
  },
  make:n=>{s.make=Math.max(0,Math.min(Trade.maxBatches,s.make+Number(n)));save();ui()},
  buyDraft:arg=>{const [g,n]=arg.split(':');draft.buy[g]=Math.max(0,Math.min(Trade.capacity,(draft.buy[g]||0)+Number(n)));save();ui()},
  sellDraft:arg=>{const [g,n]=arg.split(':');draft.sell[g]=Math.max(0,Math.min(Trade.capacity,s.stock[g],(draft.sell[g]||0)+Number(n)));save();ui()},
  order:()=>{
   const error=Trade.order(w,draft.buy,draft.sell);
   if(error)say(error);else{draft.buy={};draft.sell={};arrival=null;shown=null;save();say('荷駄隊の注文を受けました。代金は前払いです');Music.fx('ready')}
   ui()
  },
  clearOrder:()=>{draft.buy={};draft.sell={};save();ui()},
  cancelTrip:()=>{const error=Trade.cancel(w);say(error||'注文を取り消し、代金と売り荷を戻しました');save();ui()},
  shop:()=>beginTrade(),
  buy:arg=>trade('buy',arg),sell:arg=>trade('sell',arg),
  pattern:k=>{
   const error=Trade.learnPattern(w,k);
   shopNote=error?{text:error,warn:true}:{text:Craft.title(k)+'の型紙を買いました　銀貨−'+Trade.pattern};
   save();modal('shop')
  },
  farm:()=>{s.farm=!s.farm;save();ui()},
  farmTarget:v=>{s.farmTarget=Math.max(0,Math.min(48,(s.farmTarget??16)+Number(v)));save();ui()},
  news:()=>{if(!$('news').hidden)recall(bulletin)},
  invitation:()=>read($('invitation').dataset.arg),
  chapter:showChapter,allIdeas:()=>showChapter('ideas'),
  arrivalAgain:()=>read('arrival',{replay:true}),
  recall:i=>recall(events[+i]),
  discover:id=>discover(s.finds.find(f=>f.id===id)),
  recipe:k=>{tab=null;tool(k)},
  tryItem:k=>{
   const f=reader?.find;
   if(!f?.items.includes(k)||reader.index!==1||!Craft.known(s,k))return;
   f.seen=true;save();closeBook();tab=null;tool(k)
  },
  cook:()=>{const p=e.sel;if(p&&edited(w.cook(p)))select(w.fire)},
  uncook:()=>{const p=e.sel;if(p&&edited(w.uncook(p)))select(b.objects.get(p.id))},
  mark:()=>{
   const x=e.sel&&Wilds.wild(e.sel)?e.sel:e.bloom;if(!x)return;
   const on=!Wilds.marked(s,x),error=Wilds.mark(w,x,on);
   if(error)say(error);else{say(on?'開拓の印を付けました。手の空いた仲間が向かいます':'印を外しました');save()}
   ui()
  },
  filter:k=>{e.filter[k]=!e.filter[k];ui()},
  unmark:v=>{e.unmark=v==='off';ui()},
  clearMarks:()=>{for(const m of [...s.marks])Wilds.drop(w,m);save();say('開拓の印をすべて外しました');ui()}
 };
 for(const [id,fn] of Object.entries(actions))if($(id)&&!$(id).dataset.act)$(id).onclick=()=>fn();
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('button');if(!btn)return;
  if(ev.detail>1&&['order','cancelTrip','buy','sell','pattern','fillDraft'].includes(btn.dataset.act))return;
  if(btn.dataset.act&&actions[btn.dataset.act])actions[btn.dataset.act](btn.dataset.arg);
  if(btn.dataset.item){if(supplyRoute)tab=null;tool(btn.dataset.item);Music.fx('select')}
 });
 function escape(){
  if(e.quiet){hide();return}
  if(tab==='stock'&&supplyRoute){tab=null;ui();return}
  if(returnTo){leavePlace(true);return}
  if(e.harvest){e.harvest=null;drag=null;return}
  if(e.sel||e.person||e.bloom){clearSel();return}
  if(specs[e.tool]||e.tool==='erase'){choose('select');return}
  if(e.mode!=='menu'){menu(e.mode);return}
  if(tab){tab=null;ui();return}
  if(e.flow){e.flow=0;ui()}
 }
 const arrows={arrowleft:'a',arrowup:'w',arrowdown:'s',arrowright:'d'};
 const keys={h:'quiet',f:'flow',g:'grid',t:'fade',r:'rotate',c:'color',m:'fit',home:'home',' ':'pause',1:'normal',2:'fast',4:'rush',delete:'remove'};
 const menus={b:'build',x:'wilds',i:'stock',p:'people',e:'money',j:'journal'};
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
  if(k==='escape'){escape();return}
  if(menus[k]&&!e.quiet){menu(menus[k]);return}
  const id=keys[k];
  if(id&&(!e.quiet||['quiet','pause','normal','fast','rush','home','fit'].includes(id)))actions[id]()
 });
 addEventListener('keyup',ev=>{const k=ev.key.toLowerCase();pressed.delete(arrows[k]||k)});
 // 指を離し、直前の操作が終わってから物語を始める。閉じた直後の連打は地図に渡さない。
 const inputDelay=()=>e.mode==='menu'?430:1450;
 addEventListener('pointerdown',ev=>down.add(ev.pointerId),true);
 for(const type of ['pointerup','pointercancel'])addEventListener(type,ev=>{
  down.delete(ev.pointerId);guardUntil=performance.now()+inputDelay()
 },true);
 addEventListener('keydown',ev=>{
  guardUntil=performance.now()+inputDelay();
  if(ev.repeat&&['Enter',' ','Escape'].includes(ev.key))ev.preventDefault()
 },true);
 addEventListener('click',ev=>{
  if(!book.open&&ev.detail>1&&performance.now()<blockedUntil){ev.preventDefault();ev.stopPropagation()}
 },true);
 addEventListener('blur',()=>{down.clear();pressed.clear();finish()});
 addEventListener('resize',()=>{
  if(stage!=='play'){travel(stage==='title'?0:ride/arrivalTime);return}
  if(wide)fit();else zoom(scale);
  if(reader?.find&&reader.index===1)Discovery.paint($('pages'))
 });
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
  if(pan)glide(ms);
  if(e.landmark&&ms-e.landmark.time>=5000){e.landmark=null;$('visit').classList.remove('marking')}
  if(s.open&&!book.open&&!document.hidden){
   presentMoment(ms);
   let step=dt*speed;
   while(step>0&&!book.open){
    const slice=Math.min(.05,step);w.tick(slice);step-=slice;
    if(s.moments?.firstFire&&!s.moments.firstFire.shown)presentMoment(ms)
   }
  }
  const h=hour(s.time);Music.scene(h>=18||h<6?'night':'day');
  // 早送りで同じ瞬間に重なった表示は、新しいものから数件だけ残す。
  e.effects=e.effects.filter(z=>z.first&&z.first===e.diner||ms-z.time<(z.first?3500:1600)).slice(-10);
  Scene.draw(g,e,s.open?s.time:ms/1000);
  if(ms-lastHud>=105){lastHud=ms;hud();if(pointer&&!drag)preview()}
  if(ms-lastSave>2400&&!drag){save();lastSave=ms}
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 return {e,get speed(){return speed},get world(){return w}}
})();
