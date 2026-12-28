/* 画面と操作。街の計算（Town）を動かし、結果を描かせる。街への変更は、すべて Town.do を通す。
   街の内容はこのページを開いている間だけ保たれる。［街を控える］を押したときだけ、本編とは別の名前でブラウザに残す。 */
const Lab=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),{floor:F,round:R,min,max,abs,hypot}=Math;
 const S=Scene.S,view=$('view'),q=new URLSearchParams(location.search),towns=new Map();
 const FACE=['基本の向き（上が北）','右へ90°（上が西）','180°（上が南）','左へ90°（上が東）'],KEEP='littlelieve-lab-town-life';
 let town=null,stage='life',size=64,paused=false,speed=1,follow=false,editing=false,tool=null,cat='家具',styleOf={},quiet=0,lastMove=0,bare=false,glide=null,ready=0,cold=false,hold='',rush=null,dash=true;
 const opts={len:10,seed:1,hour:7.5,day:1};let pacer=new Clock.Pacer();
 // 街への操作は一つの入口から。できなかった理由は、そのまま画面に出す。
 const act=op=>{Probe.act('建築');const no=town.do(op);if(no)toast(no);return !no};

 // ---- 街の切り替え
 // tag は、同じ条件の街を別にもう一つ持つための印。性能の測定が、編集中の街に触れないようにする。
 function open(st,sz,fresh,tag='',more){
  const key=st+sz+tag;if(fresh)towns.delete(key);
  if(!towns.has(key))towns.set(key,Scenes.town(st,sz,{...opts,auto:town?town.auto:undefined,...more}));
  show(towns.get(key),st,sz)
 }
 function show(t,st,sz){
  const first=!S.board;town=t;stage=st;size=sz;pacer=new Clock.Pacer();rush=null;Words.town=t;cancel();select(null);
  Scene.use(t.board);Crowd.use(t);sky();
  if(!first&&S.cam.fit)Scene.setScale('fit');
  explain('');Probe.clear(12);ready=0;sync();fillPlaces();Panels.reset()
 }

 // ---- 場面へ移る。ふつうに計算を進めた街から、その様子になった瞬間をさがす。
 function moment(k,seed){
  const e=Moments.of(k),r=e&&Moments.seek(e,seed);if(!r){toast('この場面は見つかりませんでした');return false}
  const st=e.town||'life';towns.set(st+64,r.t);show(r.t,st,64);phase=r.t.council.phase;wait=0;Panels.council();
  const o=r.o,at=e.at||o&&[o.ci??Board.I(o.a),o.cj??Board.J(o.a)];S.view=e.front?openView(o,e.front):e.view||0;
  Scene.setScale(e.zoom/dpr());if(at){S.cam.i=at[0];S.cam.j=at[1];Scene.clamp()}
  closePanels();select(o&&o.ci!==undefined&&!e.at&&k!=='council'?{object:o}:null);quiet=performance.now();explain(e.name,`${e.note}（${r.t.day}日目 ${Clock.text(r.t.t)}）`);sync();return true
 }
 // 物が手前の建物に隠れない向きを選ぶ。faces は、見せたい正面の向き（画面で）を望ましい順に。
 function openView(o,faces){
  let best=0,v=1e9;for(const [n,q] of [...faces,...[0,1,2,3].filter(q=>!faces.includes(q))].entries()){
   S.view=(q-o.f+4)&3;const p=View.project(o.ci,o.cj,S.view),hid=new Set();Scene.cover([[-12,-20],[0,-24],[12,-20],[-8,-8],[8,-8]].map(([x,y])=>[p.x+x,p.y+y]),Scene.rank().obj.get(o.id),new Set([o.id]),hid);
   const s=hid.size*3+n;if(s<v){v=s;best=S.view}
  }
  return best
 }
 // 描画を見比べるための見本。自然に起きた場面ではないことを、画面にも書く。
 function sample(){const t=Moments.sample();towns.set('sample64',t);show(t,'life',64);phase='lord';S.view=0;Scene.setScale(2/dpr());S.cam.i=28.5;S.cam.j=10.5;Scene.clamp();closePanels();S.selected=null;explain('ベンチの見本','絵を確かめるために人を並べた場面です。自然に起きたものではありません。左から、空席・一人・一人・二人・会話中。Q・E で向きを変えて見比べられます。');sync()}
 function explain(a,b){$('scenes').hidden=!a;$('sceneName').textContent=a;$('sceneNote').textContent=b||''}

 // ---- 選択
 function select(s){S.selected=s;if(!s?.person)follow=false;Panels.card()}
 function jump(i,j){S.cam.i=i;S.cam.j=j;if(S.cam.fit){Scene.setScale(2/dpr());S.cam.i=i;S.cam.j=j}Scene.clamp();quiet=performance.now()}
 function meet(id,go=true){const f=Crowd.of(id);if(!f)return;select({person:f});if(go){follow=true;jump(f.i,f.j);Panels.card()}}
 const dpr=()=>window.devicePixelRatio||1;
 function turn(n){Probe.act('回転');Scene.turn(n);sync();Panels.card()}
 function spinPlaced(o){
  // その場で回す。長方形の物は、中心がずれない置き方を順に試す。
  const c=Specs.of[o.k];
  for(let n=1;n<c.turns;n++){
   const t=recenter(o.k,o.ci,o.cj,(o.f+n)%c.turns,o.s);
   for(const [x,y] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){const s=S.board.shape(o.k,t.i+x,t.j+y,t.f,o.s);if(!S.board.refuse(s,o.id)){move(o,s);return}}
  }
  toast('ここでは回せません')
 }
 const move=(o,n)=>{if(act({k:'move',id:o.id,i:n.i,j:n.j,f:n.f,s:n.s}))select({object:S.board.objects.get(o.id)})};
 const recolor=o=>move(o,{...o,s:(o.s+1)%Specs.of[o.k].styles});
 // 撤去。だれかのお気に入りだったら、そのことを知らせる（取り消しで元に戻せる）。
 function remove(o){
  const fans=Census.place(town,o).fans.map(e=>town.ids.get(e.id)?.name).filter(Boolean),name=Specs.of[o.k].name;
  if(!act({k:'take',id:o.id}))return;select(null);sync();
  toast(fans.length?`${name}を撤去しました。${fans.slice(0,2).join('と')}${fans.length>2?`ほか${fans.length-2}人`:''}のお気に入りの場所でした`:name+'を撤去しました',fans.length?4200:0)
 }

 // ---- 建築
 const recenter=(k,ci,cj,f,s)=>{const o=S.board.shape(k,0,0,f,s);return S.board.shape(k,R(ci-(o.w-1)/2),R(cj-(o.h-1)/2),f,s)};
 function check(){
  const G=S.ghost;if(!G)return;
  G.reason=S.board.refuse(G.o,G.from?.id||0);
  const c=Specs.of[G.o.k],shut=!G.reason&&S.board.doors(G.o).some(([i,j])=>!S.board.open(i,j)&&S.board.obj(i,j)?.id!==G.from?.id);
  // いすは、正面か両脇のどこかに立てないと座れない。
  const stuck=!G.reason&&c.seat&&!S.board.approach(G.o).length;
  $('hand').hidden=false;$('hand').classList.toggle('no',!!G.reason);$('handName').textContent=c.name;
  $('handNote').textContent=G.reason||(shut?'置けますが、入口の前がふさがっています':stuck?'置けますが、正面も両脇もふさがっていて座れません':c.doors.length?`入口は${Panels.WAY[G.o.f]}向き（矢印）`:'ここに置けます');
  $('spin').hidden=c.turns<2;$('hue').hidden=c.styles<2;$('place').hidden=false;$('place').disabled=!!G.reason
 }
 function startPlace(k){
  tool={kind:'put',k};const c=Specs.of[k],s=styleOf[k]||0,at=S.ghost?S.ghost.o:{ci:S.cam.i,cj:S.cam.j},f=S.ghost?S.ghost.o.f:c.turns>1?1:0;
  S.selected=null;S.paint=null;S.ghost={o:recenter(k,at.ci,at.cj,f%max(1,c.turns),s)};check();Panels.card();sync()
 }
 function startMove(o){
  if(!editing)edit(true);
  tool={kind:'move',from:o};S.ghost={o:S.board.shape(o.k,o.i,o.j,o.f,o.s),from:o};check();Panels.card();sync()
 }
 function startPave(f){cancel();tool={kind:'pave',f};$('hand').hidden=false;$('hand').classList.remove('no');$('handName').textContent=f?Specs.floors[f].name:'道をはがす';$('handNote').textContent='なぞって敷きます';for(const e of ['spin','hue','place'])$(e).hidden=true;sync()}
 function startTake(){cancel();tool={kind:'take'};$('hand').hidden=false;$('hand').classList.remove('no');$('handName').textContent='撤去する';$('handNote').textContent='撤去するものを選んでください';for(const e of ['spin','hue','place'])$(e).hidden=true;sync()}
 function cancel(){tool=null;S.ghost=null;S.paint=null;$('hand').hidden=true;if(S.board){Panels.card();sync()}}
 function moveGhost(w){
  const G=S.ghost;if(!G)return;const o=G.o,n=recenter(o.k,w.i,w.j,o.f,o.s);
  if(n.i!==o.i||n.j!==o.j){G.o=n;check()}
 }
 function spinGhost(){const G=S.ghost;if(!G)return;const o=G.o,c=Specs.of[o.k];if(c.turns>1){G.o=recenter(o.k,o.ci+.01,o.cj+.01,(o.f+1)%c.turns,o.s);check()}}
 function hueGhost(){const G=S.ghost;if(!G)return;const o=G.o,c=Specs.of[o.k];o.s=(o.s+1)%c.styles;styleOf[o.k]=o.s;fillItems()}
 function commit(){
  const G=S.ghost;if(!G)return;check();if(G.reason){toast(G.reason);return}
  const o=G.o,at={i:o.i,j:o.j,f:o.f,s:o.s};
  if(G.from){
   if(o.i!==G.from.i||o.j!==G.from.j||o.f!==G.from.f||o.s!==G.from.s)act({k:'move',id:G.from.id,...at});
   const n=S.board.objects.get(G.from.id);cancel();select({object:n});toast('移動しました')
  }else{act({k:'put',what:o.k,...at});S.ghost.o={...o,id:0};check()}
  sync()
 }
 function brush(w){
  const i=F(w.i+.5),j=F(w.j+.5),P=S.paint||(S.paint={cells:[],ok:true,set:new Set()});
  const [a,b]=P.last||[i,j],n=max(abs(i-a),abs(j-b),1);
  for(let k=0;k<=n;k++){
   const x=R(a+(i-a)*k/n),y=R(b+(j-b)*k/n),key=x+','+y;if(P.set.has(key))continue;
   const why=S.board.refusePave(x,y,tool.f);if(why){if(!P.cells.length)P.why=why;continue}
   P.set.add(key);P.cells.push([x,y])
  }
  P.last=[i,j]
 }
 function layPaint(){
  const P=S.paint;S.paint=null;if(!P||!P.cells.length){if(P?.why)toast(P.why);return}
  // 一筆ごとに一回の操作として積み、まとめて取り消せるようにする。
  act({k:'pave',cells:P.cells.map(([i,j])=>[i,j,tool.f])});sync()
 }
 function undo(){
  if(!S.board.undoing.length){toast('戻せる操作はありません');return}
  act({k:'undo'});
  if(S.selected?.object&&!S.board.objects.has(S.selected.object.id))select(null);else if(S.selected?.object)select({object:S.board.objects.get(S.selected.object.id)});
  if(S.ghost?.from&&!S.board.objects.has(S.ghost.from.id))cancel();check();toast('ひとつ戻しました');sync()
 }
 function edit(on){editing=on;document.body.classList.toggle('editing',on);$('palette').hidden=!on;if(on){closePanels();fillItems()}else cancel();sync()}

 // ---- 一覧の絵
 function thumb(g,k,s,w,h,face){
  const c=Specs.of[k],e=Art.base(k,s,face??(c.turns>2?1:c.turns===2?1:0),false,false),img=Art.tint(e,'noon',0),fit=min((w-4)/e.w,(h-4)/e.h),z=fit>1?min(3,F(fit)):fit;
  g.imageSmoothingEnabled=z<1;g.imageSmoothingQuality='high';g.drawImage(img,(w-e.w*z)/2,(h-e.h*z)/2,e.w*z,e.h*z)
 }
 const CATS=[['家具','家具'],['景観','飾り'],['家','住まい'],['店','店'],['仕事','仕事場'],['農','農地'],['公共','公共'],['港','港と船'],['自然','木と岩'],['開拓','開拓'],['道','道と床']];
 function fillItems(){
  $('cats').innerHTML='';
  const special=document.createElement('button');special.textContent='撤去';special.className=tool?.kind==='take'?'on':'';special.onclick=()=>{startTake();fillItems()};
  for(const [k,name] of CATS){const e=document.createElement('button');e.textContent=name;e.className=k===cat?'on':'';e.onclick=()=>{cat=k;fillItems()};$('cats').append(e)}
  $('cats').append(special);
  const box=$('items'),keep=box.scrollLeft,same=box.dataset.cat===cat;box.innerHTML='';box.dataset.cat=cat;
  const item=(name,note,on,fn,paint)=>{const e=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span'),m=document.createElement('small');e.className='item'+(on?' on':'');c.width=152;c.height=116;n.textContent=name;m.textContent=note;e.append(c,n,m);const g=c.getContext('2d');paint(g);e.onclick=()=>{fn();fillItems()};box.append(e)};
  if(cat==='道'){
   const tone=['#8fc84a','#efb266','#d3c1a4','#b06a55','#c98849','#a9a3a6','#b87540','#a89ba0'];
   [1,2,3,4,5,6,7,0].forEach(f=>item(f?Specs.floors[f].name:'はがす','',tool?.kind==='pave'&&tool.f===f,()=>startPave(f),g=>{g.fillStyle='#143639';for(let y=0;y<76;y++){const w=y<38?y*2:(75-y)*2;g.fillStyle=y%12<2&&f>1?'#00000055':tone[f];g.fillRect(76-w,20+y,w*2,1)}}))
  }else for(const c of Object.values(Specs.of))if(c.cat===cat||cat==='港'&&c.cat==='船')
   item(c.name,c.W+'×'+c.D,tool?.kind==='put'&&tool.k===c.k,()=>startPlace(c.k),g=>thumb(g,c.k,styleOf[c.k]||0,152,116));
  if(same)box.scrollLeft=keep
 }
 function fillPlaces(){
  const l=$('momentList');if(!l.children.length)for(const e of Moments.LIST){const b=document.createElement('button');b.textContent=e.name;b.onclick=()=>{toast('場面をさがしています…');setTimeout(()=>moment(e.k),30)};l.append(b)}
  const box=$('placeList');box.innerHTML='';
  for(const [name,i,j,dense] of Towns.SPOTS[Scenes.of[stage].base]){const e=document.createElement('button');e.textContent=name;if(dense){const s=document.createElement('small');s.textContent='密集';e.append(s)}e.onclick=()=>{follow=false;jump(i,j)};box.append(e)}
 }
 const PANELS=['people','places','settings','pulse'],closePanels=(but='')=>{for(const p of PANELS)if(p!==but)$(p).hidden=true};
 const toggle=(id,on=$(id).hidden)=>{closePanels(id);$(id).hidden=!on;if(on)Panels.opened(id);sync()};

 // ---- 時計
 // 空の色は時計に従う。hold は、性能の測定や見比べのために時間帯の絵を固定するとき。
 function sky(){const t=hold||Clock.sky(town.hour);if(S.time===t)return;if(S.board)Probe.act('時刻');S.time=t;ready=0;Art.forget(t)}
 // 早送り。計算は飛ばさず、同じ一歩をまとめて進める。seconds は、だいたい何秒で着くか。
 function rushTo(at,seconds,then){rush={at,per:max(1,Math.ceil((at-town.t)/town.stride/(seconds*60))),then};sync()}
 function nextBand(){
  if(town.still){toast(town.council.phase==='meeting'?'会議を終えると、時計が進みます':'眠ると、朝になります');return}
  const h=town.hour,b=Clock.BANDS.map(e=>e[0]).find(x=>x>h+.02);rushTo(b?Clock.at(town.day,b):Clock.at(town.day+1,Clock.BANDS[0][0]),2.5)
 }
 let phase='day',wait=0;
 // 会議と領主の時間を自動で進めるときに、見せておく長さ（実時間のミリ秒）。計算には影響しない。
 const SHOW={meeting:6000,lord:8000};
 function advance(gap){
  if(rush){
   // 早送りの間も、1コマの計算時間に上限を置いて、画面を止めない。
   const end=performance.now()+11;for(let k=0;k<rush.per&&town.t<rush.at&&!town.still;k++){if(k===rush.per-1||town.t+town.stride>=rush.at)Crowd.before();town.step();if(!(k&7)&&performance.now()>end)break}
   if(town.t>=rush.at||town.still){const f=rush.then;rush=null;f?.();sync()}
   pacer.left=0;return 1
  }
  if(paused)return -1;
  if(town.still){
   // 止まっている間は、街の計算を呼ばない。自動の設定なら、帰り道を見せ終えてから次へ進める。
   pacer.left=0;const c=town.council.phase;
   if(c==='meeting'?town.auto.council:town.auto.sleep){wait+=min(200,gap)*speed;if(wait>=SHOW[c]&&!(c==='lord'&&Crowd.playing)){wait=0;town.step()}}
   return 1
  }
  wait=0;
  // 1コマで進めるのは4歩（2倍速は8歩）まで。遅いPCでは計算を飛ばさず、街の時計のほうを遅らせる。
  // 別のタブから戻ったときの長い空白は、数えない。
  const n=pacer.take(gap>2000?0:gap,speed);for(let k=0;k<n;k++){if(k===n-1)Crowd.before();town.step()}
  return min(1,pacer.left)
 }
 // 会議・領主の時間・就寝の切り替わりを見つけて、案内を出す。
 function watchCouncil(){
  const p=town.council.phase;if(p===phase)return;phase=p;Panels.council();
  if(p==='night'&&dash&&!hold)rushTo(Clock.at(town.hour>12?town.day+1:town.day,5),5,()=>toast(`${town.day}日目の朝です`));
  sync()
 }

 // ---- 表示の同期
 const mark=(id,v)=>{for(const e of $(id).children)e.classList.toggle('on',e.dataset.v===String(v)),e.setAttribute('aria-pressed',e.dataset.v===String(v))};
 let toastAt=0;
 function toast(s,ms){const e=$('toast');e.textContent=s;e.classList.add('seen');clearTimeout(toastAt);toastAt=setTimeout(()=>e.classList.remove('seen'),ms||1900)}
 function sync(){
  if(!town)return;
  mark('steps',stage);mark('stage',stage);mark('size',size);mark('mode',S.mode);mark('speed',rush?'rush':paused?0:speed);mark('len',town.len);
  $('shade').classList.toggle('on',S.shadowPeople);$('grid').classList.toggle('on',S.grid);
  for(const [b,p] of [['folk','people'],['spots','places'],['more','settings'],['state','pulse']])$(b).classList.toggle('on',!$(p).hidden);
  for(const [id,v] of [['autoCouncil',town.auto.council],['autoSleep',town.auto.sleep],['dash',dash]])$(id).classList.toggle('on',v);
  for(const e of $('lands').children)e.classList.toggle('on',S.board.lands.includes(e.dataset.v));
  $('rose').style.transform=`rotate(${spinAngle()}deg)`;for(const e of $('rose').children)if(e.tagName==='I')e.style.transform=`rotate(${-spinAngle()}deg)`;
  $('facing').textContent=FACE[S.view];
  const s=S.cam.scale*dpr();$('scale').textContent=S.cam.fit?'全体':(abs(s-R(s))<.01?R(s):s.toFixed(1))+'倍';$('whole').classList.toggle('on',S.cam.fit);
  const n=town.people.filter(p=>p.kind==='home').length;$('count').value=n;$('countOut').textContent=n+' 人';$('guests').value=town.guests;$('guestsOut').textContent=town.guests+' 人まで';
  $('undo').disabled=!S.board?.undoing.length;view.classList.toggle('hand',!!tool);Panels.clock()
 }
 // 羅針盤は最短の向きへ回す。
 let angle=0;function spinAngle(){const want=S.view*90,d=((want-angle)%360+540)%360-180;return angle+=d}

 // ---- 指とマウス
 const fingers=new Map();let press=null,pinch=null;
 const at=e=>({x:e.clientX,y:e.clientY});
 function hoverAt(p){
  S.pointer=p;const w=Scene.toWorld(p.x,p.y),i=F(w.i+.5),j=F(w.j+.5),old=S.hover;
  const t=Scene.toPixel(p.x,p.y);
  S.hover={i,j,x:R(t.x),y:R(t.y),since:old&&old.i===i&&old.j===j?old.since:performance.now()}
 }
 view.addEventListener('pointerdown',e=>{
  view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,at(e));lastMove=quiet=performance.now();
  if(fingers.size===2){const [a,b]=[...fingers.values()];pinch={d:hypot(a.x-b.x,a.y-b.y),s:S.cam.scale,x:(a.x+b.x)/2,y:(a.y+b.y)/2};press=null;S.paint=null;return}
  if(fingers.size>2)return;
  press={...at(e),x0:e.clientX,y0:e.clientY,button:e.button,touch:e.pointerType!=='mouse',moved:false,paint:tool?.kind==='pave'&&e.button===0};
  if(e.pointerType!=='mouse')hoverAt(at(e));
  if(press.paint)brush(Scene.toWorld(e.clientX,e.clientY));
  if(press.touch&&S.ghost){const w=Scene.toWorld(e.clientX,e.clientY);press.carry=S.board.cells(S.ghost.o).some(([i,j])=>i===F(w.i+.5)&&j===F(w.j+.5))}
 });
 view.addEventListener('pointermove',e=>{
  lastMove=performance.now();
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,at(e));
  if(pinch&&fingers.size===2){
   const [a,b]=[...fingers.values()],d=hypot(a.x-b.x,a.y-b.y),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
   Scene.pan(x-pinch.x,y-pinch.y);pinch.x=x;pinch.y=y;follow=false;quiet=lastMove;
   if(d/pinch.d>1.35){Scene.zoom(1,{x,y});pinch.d=d;sync()}else if(d/pinch.d<.74){Scene.zoom(-1,{x,y});pinch.d=d;sync()}
   return
  }
  hoverAt(at(e));
  if(press){
   if(press.paint){brush(Scene.toWorld(e.clientX,e.clientY));return}
   if(!press.moved&&hypot(e.clientX-press.x0,e.clientY-press.y0)>(press.touch?9:4)){press.moved=true;view.classList.add('drag')}
   if(press.moved){
    if(press.carry)moveGhost(Scene.toWorld(e.clientX,e.clientY));
    else{Scene.pan(e.clientX-press.x,e.clientY-press.y);follow=false;quiet=lastMove}
    press.x=e.clientX;press.y=e.clientY
   }
  }else if(S.ghost&&e.pointerType==='mouse')moveGhost(Scene.toWorld(e.clientX,e.clientY));
 });
 function lift(e){
  fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;view.classList.remove('drag');
  const p=press;press=null;if(!p||e.type==='pointercancel'){S.paint=null;return}
  if(p.paint){layPaint();return}
  if(p.moved)return;
  if(p.button===2){if(tool)cancel();else select(null);return}
  if(p.button!==0)return;
  const w=Scene.toWorld(e.clientX,e.clientY);
  if(S.ghost){if(p.touch)moveGhost(w);else{moveGhost(w);commit()}return}
  const hit=Scene.pick(e.clientX,e.clientY,Crowd.list);
  if(tool?.kind==='take'){if(hit.thing)remove(hit.thing);return}
  const f=choose(hit,e.clientX,e.clientY);
  select(f?{person:f}:hit.object?{object:hit.object}:null)
 }
 // ---- 人が重なった所の選び方。カーソルに近い人から選び、同じ場所をもう一度押すと次の人へ移る。
 // named は、いま名前を出している人。名前を見てから押したとき、別の人が選ばれることを防ぐ。
 let named=null,round=null;
 const still=(m,x,y,d)=>m&&hypot(x-m.x,y-m.y)<d;
 const first=(hit,x,y)=>still(named,x,y,4)&&hit.people.includes(named.f)?named.f:hit.person;
 function choose(hit,x,y){
  const l=hit.people;if(!l.length){round=null;return null}
  const again=still(round,x,y,6)&&S.selected?.person===round.f;
  if(!again)round={x,y,seen:new Set()};
  let f=again?l.find(e=>!round.seen.has(e)):first(hit,x,y);
  if(!f){round.seen.clear();f=l.find(e=>e!==round.f)||l[0]}
  round.seen.add(f);round.f=f;named={f,x,y};return f
 }
 view.addEventListener('pointerup',lift);view.addEventListener('pointercancel',lift);
 view.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!press){S.pointer=null;S.hover=null}});
 view.addEventListener('contextmenu',e=>e.preventDefault());
 let wheel=0;
 view.addEventListener('wheel',e=>{e.preventDefault();wheel+=e.deltaY;if(abs(wheel)>=60){Scene.zoom(wheel<0?1:-1,at(e));wheel=0;quiet=performance.now();sync();hoverAt(at(e))}},{passive:false});

 // ---- キー
 const held=new Set();
 addEventListener('keydown',e=>{
  if(e.target.matches('input[type=search]')){if(e.key==='Escape')e.target.blur();return}
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();undo();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){if(e.target.matches('input'))return;held.add(k);e.preventDefault();return}
  if(e.repeat)return;
  const f={q:()=>turn(-1),e:()=>turn(1),'0':()=>home(),r:()=>S.ghost?spinGhost():S.selected?.object&&editing?spinPlaced(S.selected.object):0,c:()=>hueGhost(),g:()=>{S.grid=!S.grid},x:()=>{S.shadowPeople=!S.shadowPeople},h:()=>hide(!bare),
   f:()=>whole(),b:()=>edit(!editing),'1':()=>setMode('normal'),'2':()=>setMode('fade'),'3':()=>setMode('low'),'4':()=>setMode('peek'),'+':()=>Scene.zoom(1),';':()=>Scene.zoom(1),'=':()=>Scene.zoom(1),'-':()=>Scene.zoom(-1),
   ' ':()=>{if(!e.target.matches('button'))setSpeed(paused?speed:0)},',':()=>setSpeed(1),'.':()=>setSpeed(2),n:nextBand,l:()=>toggle('people'),enter:()=>{if(!e.target.matches('button'))commit()},p:()=>$('perf').click(),
   delete:()=>{const o=S.selected?.object;if(o&&!S.ghost)remove(o)},
   escape:()=>{if(bare)hide(false);else if(tool){cancel();if(editing)fillItems()}else if(S.selected)select(null);else if(editing)edit(false);else closePanels()}}[k];
  if(f){if(k===' '&&e.target.matches('button'))return;e.preventDefault();f();sync()}
 });
 addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));addEventListener('blur',()=>held.clear());

 // ---- ボタン
 const home=()=>turn(-S.view),setMode=m=>{if(m===S.mode)return;if((m==='low')!==(S.mode==='low'))Ground.flush();S.mode=m;sync()};
 function setSpeed(n){if(rush)rush=null;paused=!n;if(n)speed=n;sync()}
 const whole=()=>{if(S.cam.fit)Scene.setScale(2/dpr());else Scene.setScale('fit');sync()};
 function setTime(t){hold=t;sky();sync()}
 function hide(v){bare=v;$('ui').hidden=v;$('show').hidden=!v;S.chrome=!v;if(v){cancel();$('show').classList.add('seen');setTimeout(()=>$('show').classList.remove('seen'),1800)}}
 const on=(id,fn)=>$(id).addEventListener('click',fn),pickOf=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)fn(b.dataset.v)});
 for(const [id,fn] of [['stage',v=>open(v,size)],['steps',v=>open(v,size)],['size',v=>open(stage,+v)],['mode',setMode],['speed',v=>v==='next'?nextBand():setSpeed(+v)],
  ['len',v=>{opts.len=+v;town.do({k:'len',n:+v});toast(`一日を${v}分にしました（1倍速での実際の時間）`);sync()}],
  ['lands',v=>{if(v==='core')return;const l=S.board.lands;town.do({k:'lands',list:l.includes(v)?l.filter(k=>k!==v):[...l,v]});sync()}]])pickOf(id,fn);
 on('left',()=>turn(-1));on('right',()=>turn(1));on('home',home);on('in',()=>{Scene.zoom(1);sync()});on('out',()=>{Scene.zoom(-1);sync()});on('whole',whole);
 on('sample',sample);on('sceneClose',()=>explain(''));
 on('hide',()=>hide(true));on('show',()=>hide(false));on('more',()=>toggle('settings'));on('folk',()=>toggle('people'));on('spots',()=>toggle('places'));on('state',()=>toggle('pulse'));
 on('shade',()=>{S.shadowPeople=!S.shadowPeople;sync()});on('build',()=>edit(true));on('done',()=>edit(false));on('undo',undo);on('grid',()=>{S.grid=!S.grid;sync()});
 on('spin',spinGhost);on('hue',hueGhost);on('place',commit);on('cancel',()=>{cancel();if(editing)fillItems()});on('cardClose',()=>select(null));
 for(const e of document.querySelectorAll('[data-close]'))e.addEventListener('click',()=>{$(e.dataset.close).hidden=true;sync()});
 $('count').addEventListener('input',e=>{town.do({k:'pop',n:+e.target.value});if(S.selected?.person&&!town.ids.has(S.selected.person.id))select(null);Crowd.before();sync()});
 $('guests').addEventListener('input',e=>{town.do({k:'guests',n:+e.target.value});sync()});
 on('autoCouncil',()=>{town.do({k:'auto',set:{council:!town.auto.council}});sync();Panels.council()});on('autoSleep',()=>{town.do({k:'auto',set:{sleep:!town.auto.sleep}});sync();Panels.council()});on('dash',()=>{dash=!dash;sync()});
 on('perf',()=>{const v=$('stats').hidden;$('stats').hidden=!v;$('perf').classList.toggle('on',v)});
 on('reset',()=>{open(stage,size,true);toast('この街を最初の状態に戻しました')});
 // 街を控える・戻す。本編のセーブデータとは別の名前で、このブラウザの中だけに置く。
 on('store',()=>{try{localStorage.setItem(KEEP,JSON.stringify({stage,size,at:Date.now(),town:town.save()}));toast(`${town.day}日目 ${Clock.text(town.t)} の街を控えました`)}catch(e){toast('このブラウザでは控えられません')}});
 on('load',()=>{try{const d=JSON.parse(localStorage.getItem(KEEP));if(!d){toast('控えた街はありません');return}const t=Town.load(d.town),st=Scenes.of[d.stage]?d.stage:'life';towns.set(st+d.size,t);show(t,st,d.size);phase=town.council.phase;Panels.council();toast(`控えた街に戻しました（${t.day}日目 ${Clock.text(t.t)}）`)}catch(e){toast('控えた街を読めませんでした。前の版で控えたものは使えません',3600)}});
 addEventListener('pointermove',()=>{if(bare){$('show').classList.add('seen');clearTimeout(hide.t);hide.t=setTimeout(()=>$('show').classList.remove('seen'),1500)}});
 addEventListener('resize',()=>{Scene.resize(innerWidth,innerHeight);sync()});

 // ---- 繰り返し
 let before=0,noteAt=0,slowAt=0,alpha=1;
 function tick(now){
  requestAnimationFrame(tick);
  const gap=now-before,dt=min(.1,gap/1000||0);before=now;const t0=performance.now(),late=pacer.late;
  Probe.open(now,paused||rush?null:gap);
  if(!paused||rush)S.t+=dt;
  const a=advance(gap||0);if(a>=0)alpha=a;Probe.late((pacer.late-late)*100/speed);
  sky();Crowd.sync(alpha,paused&&!rush?0:dt*(town.still?speed:1));
  Probe.lap(0);
  if(glide){Scene.pan(-glide[0]*dt,-glide[1]*dt);quiet=now}
  if(held.size){
   const v=dt*620,x=(held.has('d')||held.has('arrowright')?1:0)-(held.has('a')||held.has('arrowleft')?1:0),y=(held.has('s')||held.has('arrowdown')?1:0)-(held.has('w')||held.has('arrowup')?1:0);
   if(x||y){Scene.pan(-x*v,-y*v);follow=false;quiet=now;if(S.pointer)hoverAt(S.pointer);if(S.ghost&&S.pointer)moveGhost(Scene.toWorld(S.pointer.x,S.pointer.y))}
  }
  const f=S.selected?.person;
  if(f&&!town.ids.has(f.id))select(null);
  else if(follow&&f&&!S.cam.fit){const k=1-Math.exp(-dt*5);S.cam.i+=(f.i-S.cam.i)*k;S.cam.j+=(f.j-S.cam.j)*k;Scene.clamp()}
  Probe.lap(7);
  Scene.render(Crowd.list,now);
  Probe.drawn(Scene.perf);
  const ms=performance.now()-t0;
  // 空の色が変わる前（実時間で約40秒前、早送り中はいつでも）に、次の色の絵を少しずつ用意する。変わる瞬間の停止を防ぐ。
  const [turn,next]=Clock.turnOf(town.hour),soon=!hold&&!cold&&!town.still&&S.time!==next&&(rush||(turn-town.hour)*Clock.HOUR/town.stride/Clock.RATE/speed<40);
  if(soon&&ms<11&&(rush||gap<24&&(Lab.ready||now-quiet>900))&&!Scene.ahead(next,rush?5:Math.max(1.5,Math.min(4,12-ms))));
  else if(ms<9&&(gap<24||now-quiet>900)&&!cold&&!rush){
   const c=Scene.camera(S.view),here=S.cam.fit||Ground.prepare([[S.view,{...c,w:c.w+300,h:c.h+300}]],S.time,3);
   if(!here||now-quiet<260||press||held.size);
   else if(Scene.warm(3)&&(S.cam.fit||Ground.prepare([1,3,2].map(n=>[(S.view+n)&3,Scene.camera((S.view+n)&3)]),S.time,3)))ready||=now
  }
  Probe.lap(6);
  if(!$('stats').hidden)Probe.show(now);
  if(now-noteAt>250){noteAt=now;watchCouncil();Panels.clock();Panels.note();tip()}
  if(now-slowAt>1000){slowAt=now;Panels.slow()}
  Probe.lap(7);Probe.close(!Scene.perf.late)
 }
 function tip(){
  // 指しているものの名前と、していること。人が重なっていれば、ほかに何人いるかも出す。
  const e=$('tip');if(!S.pointer||S.ghost||press||tool&&tool.kind!=='take'||bare||glide){named=null;e.hidden=true;view.classList.remove('over');return}
  const {x,y}=S.pointer,h=Scene.pick(x,y,Crowd.list),take=!!tool,f=take?null:first(h,x,y),o=take?h.thing:h.object;
  named=f?{f,x,y}:null;
  const n=f?f.name+'　'+Words.doing(f.p).replace(/です$|ます$/,m=>m)+(h.people.length>1?`（ほか${h.people.length-1}人。もう一度押すと次の人）`:''):o?(Specs.of[o.k].role||Specs.of[o.k].seat?Panels.brief(o):Specs.of[o.k].name):'';
  e.hidden=!n;view.classList.toggle('over',!!n&&!tool);if(n){e.textContent=n;e.style.left=S.pointer.x+'px';e.style.top=S.pointer.y-12+'px'}
 }

 // ---- はじまり。アドレスの後ろで場面を指定できる（README に一覧）。
 function start(){
  const n=(k,lo,hi,d)=>q.get(k)!==null&&q.get(k)!==''&&Number.isFinite(+q.get(k))?min(hi,max(lo,+q.get(k))):d;
  S.view=n('view',0,3,0)&3;if(Scene.MODES[q.get('mode')])S.mode=q.get('mode');
  if(Clock.LENGTHS.includes(n('len',0,99,10)))opts.len=n('len',0,99,10);
  opts.hour=n('hour',4,23.9,({morning:7.5,noon:12.4,dusk:17.6,night:20})[q.get('time')]??7.5);opts.day=R(n('day',1,20,1));opts.seed=R(n('seed',1,1e6,1));
  if(n('speed',0,2,1)===2)speed=2;dash=q.get('dash')!=='0';
  const st=Scenes.fromURL(q);Scene.init($('land'));
  const auto=q.get('auto');opts.auto={council:auto==='1',sleep:auto==='1'};
  open(st,[48,56,64].includes(+q.get('size'))?+q.get('size'):64,true,'',{auto:{council:true,sleep:true}});
  // 指定の時刻までは自動で進め、そのあとは設定に従う。
  town.do({k:'auto',set:opts.auto});phase=town.council.phase;
  Scene.resize(innerWidth,innerHeight);
  const spot=Towns.SPOTS[Scenes.of[stage].base].find(e=>e[0]===q.get('spot'))||(stage==='life'?[0,26,27]:[0,24.5,25]);
  Scene.setScale(q.get('zoom')==='fit'?'fit':(+q.get('zoom')||2)/dpr()*(dpr()>1.6?R(dpr()):1));
  if(!S.cam.fit){S.cam.i=q.has('i')?+q.get('i'):spot[1];S.cam.j=q.has('j')?+q.get('j'):spot[2];Scene.clamp()}
  if(q.has('perf'))$('perf').click();if(q.has('grid'))S.grid=true;if(q.has('shade'))S.shadowPeople=true;if(q.has('pause'))paused=true;cold=q.has('cold');
  const w=q.get('who'),p=w&&town.people.find(e=>e.name===w);if(p){Crowd.sync(1,0);meet(p.id)}
  const o=q.get('at')?.split(',').map(Number),t=o&&S.board.obj(o[0],o[1]);if(t){select({object:t});jump(t.ci,t.cj)}
  if(PANELS.includes(q.get('open')))toggle(q.get('open'),true);
  if(q.get('scene')==='sample')sample();else if(q.get('scene'))moment(q.get('scene'),opts.seed);
  if(q.has('scene')){if(q.has('view'))S.view=n('view',0,3,0)&3;if(q.has('zoom')){Scene.setScale(q.get('zoom')==='fit'?'fit':+q.get('zoom')/dpr())}if(q.has('pause'))paused=true}
  sync();Panels.council();if(q.get('ui')==='0')hide(true);requestAnimationFrame(tick)
 }
 // 測定の前に今の状態を控え、終わったら戻す。
 const state=()=>({stage,size,town,paused,speed,view:S.view,mode:S.mode,shadow:S.shadowPeople,grid:S.grid,cam:{...S.cam}});
 function prepareState(){edit(false);select(null);glide=null;rush=null;paused=false;speed=1;S.pointer=S.hover=null;S.shadowPeople=S.grid=false;S.quick=false;setMode('normal');setTime('noon');closePanels();$('stats').hidden=true;$('perf').classList.remove('on');sync()}
 function restore(k){
  hold='';show(k.town,k.stage,k.size);for(const key of [...towns.keys()])if(key.endsWith('bench'))towns.delete(key);
  S.view=k.view;setMode(k.mode);S.shadowPeople=k.shadow;S.grid=k.grid;paused=k.paused;speed=k.speed;phase=town.council.phase;Panels.council();
  Scene.setScale(k.cam.fit?'fit':k.cam.scale);if(!k.cam.fit){S.cam.i=k.cam.i;S.cam.j=k.cam.j;Scene.clamp()}sync()
 }
 return {start,open,show,moment,sample,choose,state,prepareState,restore,select,meet,turn,edit,startPlace,startMove,startPave,startTake,commit,cancel,undo,remove,recolor,jump,brush,layPaint,home,whole,setTime,setMode,setSpeed,hide,sync,toast,thumb,toggle,moveGhost,spinGhost,spinPlaced,nextBand,rushTo,
  get town(){return town},get board(){return S.board},get ready(){return ready},get editing(){return editing},set glide(v){glide=v},set cold(v){cold=v},get stage(){return stage},get size(){return size},get paused(){return paused},set paused(v){paused=v;sync()},get speed(){return paused?0:speed},get rush(){return rush},get dash(){return dash},set dash(v){dash=v},get late(){return pacer.late},get follow(){return follow},set follow(v){follow=v;Panels.card()}}
})();
