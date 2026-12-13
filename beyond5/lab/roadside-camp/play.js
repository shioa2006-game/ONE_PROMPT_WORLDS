// 街道のキャンプ専用の画面と入力。自動保存は本体や縮尺検証と共有しない。
const Play=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),canvas=$('land'),g=canvas.getContext('2d',{alpha:false});
 const {make,key,point,pos,area,I,J,name,cost,specs,seat,tent,turnable,colorable,permanent}=Ground;
 const {day,hour,hh,names,roles,profit,label}=Camp;
 const storageKey='opw.beyond5.roadside-camp.v1',book=$('book');
 const cam={x:55,y:-25},e={cam,quiet:false,grid:false,auto:true,effects:[],hits:[]};
 const tabs=[['path','chair','bench','table','guest','guide','lamp','flower','tree'],
  ['log','pot','parasol','hedge','fence','crate','barrel','flag','sign']];
 let w,s,b,speed=1,tab=0,pointer,drag,scale,wide=false,notice,wakeTimer,safe=true;
 let lastNews;
 const pressed=new Set();
 const icons={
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
  for(const el of parent.querySelectorAll('[data-face]'))People.portrait(el.getContext('2d'),+el.dataset.face,0,!!+el.dataset.smile)
 }
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const action=(id,label)=>'<button data-act="'+id+'">'+label+'</button>';
 function save(){
  if(!safe)return;
  try{localStorage.setItem(storageKey,w.pack());$('save').hidden=true}
  catch{$('save').hidden=false;$('save').textContent='保存できません。この画面では続けられます'}
 }
 function load(fresh=false){
  let data;safe=true;
  try{if(!fresh)data=localStorage.getItem(storageKey);w=data?Camp.World.unpack(data):Camp.fresh()}
  catch{
   w=Camp.fresh();safe=false;$('save').hidden=false;
   $('save').textContent='保存を読み込めません。上書きせず一時プレイ中'
  }
  s=w.s;b=w.b;e.world=w;e.effects=[];lastNews=null;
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
 const base=()=>Math.min(innerWidth/484,innerHeight/267);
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
 function home(){zoom(base());position(55,-26)}
 function fit(){
  zoom(Math.min((innerWidth-35)/1540,(innerHeight-(e.quiet?14:222))/790));
  position(0,e.quiet?0:36/scale);wide=true
 }
 function clear(){
  e.sel=e.person=e.moving=e.ghost=e.target=e.hover=null;e.tool='select';e.r=0;e.s=0;e.error=''
 }
 function choose(k){clear();e.tool=k;ui()}
 function palette(){
  const out=$('items');out.replaceChildren();
  for(const k of tabs[tab]){
   const btn=document.createElement('button');btn.id='item-'+k;
   btn.innerHTML='<canvas width="140" height="102"></canvas>'+name(k)+'<small>'+cost(k)+'</small>';
   btn.title=specs[k][4];btn.onclick=()=>{choose(k);Music.fx('select')};
   out.append(btn)
  }
 }
 function remark(f){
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
 function status(){
  const bar=$('status'),p=e.sel,f=e.person&&s.roster.find(a=>a.id===e.person);
  let msg='';
  if(f){
   const text=remark(f);
   msg=face(f.who,f.task==='eat'||f.task==='welcome')+'<div><strong>'+label(f)+'</strong>　<small>'+roles[f.who]+'　／　'+Camp.status(f)+'</small><p>'+esc(text)+'</p></div>';
   if(f.seat||f.bed)msg+=action('use','利用先');
   msg+=action('follow','居場所')+action('cancel','閉じる')
  }else if(e.person){e.person=null;say('街道の先へ旅立ちました')}
  else if(p){
   const user=w.reserved(p.id),busy=user?.task==='sleep'&&user.checkDay===day(s.time);
   msg='<div><strong>'+name(p.k)+'</strong>　'+p.w+'×'+p.h+'　'+w.info(p);
   if(busy)msg+='<p>朝より前に移動・撤去すると、宿代16枚を返金します。</p>';
   msg+='</div>';
   if(user)msg+=action('guest',label(user)+'を見る');
   if(p.k!=='path')msg+=action('move','移動');
   if(!permanent(p.k))msg+=action('remove','撤去'+(p.paid?' ＋'+p.paid:''));
   msg+=action('cancel','閉じる')
  }else if(e.tool==='erase')msg='撤去するものをクリック　・　購入額をお返しします　／　Esc で終了';
  else if(specs[e.tool]){
   const k=e.tool,q=make(k,0,0,e.r);
   msg='<strong>'+(e.moving?'移動　':'')+name(k)+'　'+q.w+'×'+q.h+'</strong>　'+
    (k==='path'?'なぞって敷く　・　草地より早く歩けます':specs[k][4])+'　<small>'+(turnable(k)?'R 向き　':'')+'Esc 終了</small>'
  }
  if(bar.dataset.view!==msg){bar.dataset.view=msg;bar.innerHTML=msg;portraits(bar)}
  bar.hidden=!msg
 }
 function hud(){
  const h=hour(s.time),phase=h<5||h>=19?'☽':h<8||h>=16?'◒':'☀';
  for(const [id,str] of Object.entries({today:day(s.time)+'日目',hour:hh(s.time),cash:String(s.cash),phase})){
   if($(id).textContent!==str)$(id).textContent=str
  }
  $('orb').style.background=phase==='☽'?'#3e3e6c':phase==='◒'?'#ac5635':'#397975';
  $('letter').hidden=!(s.advice&&!s.advice.read);
  const a=s.news;
  if(a&&a!==lastNews){
   lastNews=a;$('news').innerHTML=face(a.who,a.important)+'<div><strong>'+names[a.who]+'</strong>'+esc(a.text)+'</div>';portraits($('news'))
  }
  $('news').hidden=!a||a.until<s.time;
  for(const k of tabs[tab])$('item-'+k).classList.toggle('poor',s.cash<cost(k));
  status()
 }
 function ui(){
  const k=e.sel?.k||e.tool;
  $('rotate').disabled=!turnable(k);$('color').disabled=!colorable(k);
  $('undo').disabled=!w.undo.length;
  $('sound').innerHTML=icon(s.muted?'mute':'audio');
  $('pause').innerHTML=icon(speed?'pause':'play');
  $('pause').setAttribute('aria-label',speed?'一時停止':'再開');
  for(const [id,v] of Object.entries({pause:!speed,normal:speed===1,fast:speed===2,rush:speed===4,
   grid:e.grid,fade:e.auto,select:e.tool==='select',erase:e.tool==='erase',tab0:!tab,tab1:tab}))on(id,v);
  for(const kind of tabs[tab]){
   const active=kind===e.tool;on('item-'+kind,active);
   Scene.icon($('item-'+kind).firstChild,kind,active?e.s:0,active?e.r:0)
  }
  canvas.style.cursor=e.tool==='select'||e.quiet?'grab':'crosshair';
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
 function preview(){
  const label=$('hover');
  e.target=e.hover=e.ghost=null;e.error='';label.hidden=true;
  if(!pointer||e.quiet||drag?.pan||book.open)return;
  const q=e.hover=aim(pointer);if(!q)return;
  const {a,wx,wy}=q,k=e.tool;
  let text='';
  if(specs[k]){
   const p=e.ghost=make(k,I(a),J(a),e.r,e.s,e.moving?.id||0);
   e.error=w.check(p,e.moving);
   text=e.error||(tent(k)||k==='hearth'?(b.preview(p,e.moving)(Ground.door(p))?'入口・通行可':'入口を確認'):'');
  }else{
   const hit=Scene.pick(e,wx,wy),p=b.obj(a);
   if(pointer.altKey)e.target={p};
   else if(hit.f&&k==='select')e.target=hit;
   else if(e.auto&&p)e.target={p};
   else e.target=hit.p?hit:{p};
   const z=e.target;
   if(z.f)text=Camp.label(z.f)+'　'+Camp.status(z.f);
   else if(z.p)text=name(z.p.k)+(k==='erase'&&!permanent(z.p.k)?'　＋'+z.p.paid:'')
  }
  if(text){
   label.hidden=false;label.classList.toggle('warn',!!e.error);label.textContent=text;
   label.style.left=Math.min(innerWidth-label.offsetWidth-10,pointer.clientX+19)+'px';
   label.style.top=(pointer.clientY>innerHeight-199?pointer.clientY-39:pointer.clientY+19)+'px'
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
  if(e.moving||e.sel)select(p);else ui();
  return true
 }
 function erase(p){if(p)edited(w.remove(p))}
 function change(rotation){
  const p=e.sel,k=p?.k||e.tool;
  if(!(rotation?turnable(k):colorable(k)))return;
  const r=((p?.r??e.r)+Number(rotation))%(k==='chair'?4:2);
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
 function modal(mode){
  if(e.quiet)return;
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
    '<p class="note">一杯8枚、仕入れ3枚は自動精算。一泊16枚。日付は朝6時に変わります。移動は無料、撤去時に購入額が戻ります。</p>'
  }else if(mode==='journal'){
   title='街道の旅日誌';
   if(s.advice)html+=action('letter','テオからの相談を読む');
   html+='<h3>行商人 テオ</h3><p>立ち寄り '+t.visits+'回　／　食事 '+t.meals+'杯　／　泊まった夜 '+t.stays+'回</p>';
   html+=t.memories.map(a=>'<div class="date">'+a.day+'日目　'+esc(a.text)+'</div>').join('');
   html+='<h3>キャンプの便り</h3>'+s.events.map(a=>'<article class="record">'+face(a.who,a.important)+'<div><div class="date">'+a.day+'日目　'+a.at+'　'+names[a.who]+'</div>'+esc(a.text)+'</div></article>').join('')
  }else if(mode==='letter'&&s.advice){
   const a=s.advice;a.read=true;save();hud();title='テオからの相談';
   html='<article class="paper">'+face(4,true)+'<b>'+a.day+'日目　'+a.at+'　リーヴェにて</b><p>'+esc(a.first)+'</p><p>'+esc(a.text)+'</p>行商人　テオ</article><p class="note">この話は旅日誌に残ります。今はこのまま宿場づくりを続けられます。</p>'
  }else if(mode==='group'){
   title='開拓団と旅人';
   for(const f of s.roster)html+='<button class="people" data-person="'+f.id+'">'+face(f.who,f.task==='eat')+'<span>'+label(f)+'　'+roles[f.who]+'<small>'+Camp.status(f)+'</small></span></button>'
  }else if(mode==='reset'){
   title='新しい旅を始めますか？';
   html='<p>街道のキャンプの建築、所持金、旅日誌を初日に戻します。今の旅には戻れません。</p>'+action('begin','新しい旅を始める')
  }else{
   title='LITTLE LIEVE';
   html='<h3>リーヴェの街角　旅のはじまり</h3><p>王国から領地を授かったシオンたちが、森を抜けて街道へ。通りかかる旅人に、ミルカのスープをどうぞ。</p>'+
   '<p>草地を歩き、小道で足取りが軽くなります。席を選ぶと鍋からの道筋が見えます。鍋の緑の印は受け渡し口、金は料理人の場所。赤は通れない場所です。席の前か横に一歩分の空きを。夕方には寝床を探す人もいます。</p>'+
   '<p>下の絵で建築。小道はなぞって敷けます。「見る」で人や物をクリック。移動・撤去は物件を選んで操作。Alt で足元を優先します。</p>'+
   '<p class="note">R 向き　C 外観　G 格子　T 自動透過　H 鑑賞　J 旅日誌<br>ドラッグ・WASDで移動　ホイールで拡縮　M 全景　Home 帰還<br>Space 停止・再開　1／2／4 倍速　Ctrl＋Z 戻す　右クリック・Esc 解除</p>'+
   '<p class="note">街道のキャンプ専用の自動保存。次回は同じブラウザでこのページを開いてください。取り消し履歴は再開時にリセットされます。</p><div class="actions">'+action('reset','最初から…')+action('save','今すぐ保存')+'</div>'
  }
  body.innerHTML='<h2>'+title+'</h2>'+html+'<div class="actions">'+action('close','キャンプに戻る')+'</div>';
  portraits(body);if(!book.open)book.showModal();book.scrollTop=0
 }

 function tempo(n){speed=n;ui()}
 const actions={
  pause:()=>tempo(speed?0:1),normal:()=>tempo(1),fast:()=>tempo(2),rush:()=>tempo(4),
  quiet:hide,back:hide,fit,home,plus:()=>zoom(scale*1.25),minus:()=>zoom(scale/1.25),
  grid:()=>{e.grid=!e.grid;ui()},fade:()=>{e.auto=!e.auto;ui()},
  money:()=>modal('money'),journal:()=>modal('journal'),news:()=>modal('journal'),letter:()=>modal('letter'),
  help:()=>modal('help'),group:()=>modal('group'),close:()=>book.close(),
  reset:()=>modal('reset'),begin:()=>{load(true);book.close();home();clear();speed=1;tab=0;palette();ui();save()},
  sound:()=>{s.muted=!s.muted;Music.mute(s.muted);ui();save()},
  save:()=>{save();book.close();if($('save').hidden)say('旅の続きを保存しました')},
  tab0:()=>{tab=0;palette();choose('select')},tab1:()=>{tab=1;palette();choose('select')},
  select:()=>choose('select'),cancel:()=>choose('select'),erase:()=>choose('erase'),
  move:()=>{const p=e.sel;clear();e.moving=p;e.tool=p.k;e.r=p.r;e.s=p.s;ui()},
  remove:()=>erase(e.sel),rotate:()=>change(true),color:()=>change(false),
  follow:()=>{const f=s.roster.find(a=>a.id===e.person);if(f)person(f,true)},
  guest:()=>{const f=w.reserved(e.sel.id);if(f)person(f)},
  use:()=>{const f=s.roster.find(a=>a.id===e.person);if(f)select(b.objects.get(f.seat||f.bed))},
  undo:()=>{const error=w.back();if(!error)clear();edited(error)}
 };
 for(const [id,fn] of Object.entries(actions))if($(id))$(id).onclick=fn;
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('button');if(!btn)return;
  if(btn.dataset.act)actions[btn.dataset.act]();
  if(btn.dataset.person){
   const f=s.roster.find(a=>a.id===+btn.dataset.person);book.close();if(f)person(f,true)
  }
 });
 const arrows={arrowleft:'a',arrowup:'w',arrowdown:'s',arrowright:'d'};
 addEventListener('keydown',ev=>{
  if(book.open||drag)return;
  const k=ev.key.toLowerCase();
  if(ev.ctrlKey||ev.metaKey){if(k==='z'&&!e.quiet){ev.preventDefault();actions.undo()}return}
  if('wasd'.includes(k)||arrows[k]){pressed.add(arrows[k]||k);ev.preventDefault();return}
  if(k===' ')ev.preventDefault();
  if(ev.repeat)return;
  if(k==='escape'){if(e.quiet)hide();else choose('select');return}
  const id={h:'quiet',g:'grid',t:'fade',r:'rotate',c:'color',m:'fit',home:'home',j:'journal',' ':'pause',1:'normal',2:'fast',4:'rush'}[k];
  if(id&&(!e.quiet||['quiet','pause','normal','fast','rush','home','fit'].includes(id)))actions[id]()
 });
 addEventListener('keyup',ev=>{const k=ev.key.toLowerCase();pressed.delete(arrows[k]||k)});
 addEventListener('blur',()=>{pressed.clear();finish()});
 addEventListener('resize',()=>wide?fit():zoom(scale));
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 for(const type of ['pointerdown','keydown'])addEventListener(type,()=>Music.start(),{once:true});
 Land.init();load();scale=base();home();clear();palette();ui();save();
 let last=performance.now(),lastHud=0,lastSave=last;
 function frame(ms){
  const dt=Math.max(0,Math.min(.16,(ms-last)/1000));last=ms;
  if(pressed.size&&!drag&&!book.open){
   const v=dt*580/scale;
   position(cam.x+v*(pressed.has('d')-pressed.has('a')),cam.y+v*(pressed.has('s')-pressed.has('w')));
   wide=false;preview()
  }
  if(!book.open&&!document.hidden){
   let step=dt*speed;
   while(step>0){const slice=Math.min(.05,step);w.tick(slice);step-=slice}
  }
  const h=hour(s.time);Music.scene(h>=18||h<6?'night':'day');
  e.effects=e.effects.filter(z=>ms-z.time<1310);
  Scene.draw(g,e,s.time);
  if(ms-lastHud>=105){lastHud=ms;hud();if(pointer&&!drag)preview()}
  if(ms-lastSave>2400&&!drag){save();lastSave=ms}
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 return {e,get speed(){return speed}}
})();
