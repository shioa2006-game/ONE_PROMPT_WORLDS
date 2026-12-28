/* 画面と操作。
   街の内容はこのページを開いている間だけ保たれ、どこにも保存しない（本編のセーブデータには触れない）。 */
const Lab=(()=>{
 'use strict';
 const $=id=>document.getElementById(id),{floor:F,round:R,min,max,abs,hypot}=Math;
 const S=Scene.S,view=$('view'),q=new URLSearchParams(location.search),towns=new Map();
 const FACE=['基本の向き（上が北）','右へ90°（上が西）','180°（上が南）','左へ90°（上が東）'];
 let stage='port',size=64,paused=false,follow=false,editing=false,tool=null,cat='家',styleOf={},quiet=0,lastMove=0,bare=false,glide=null,ready=0,cold=false;
 const counts=Object.fromEntries(Object.entries(Scenes.of).map(([k,s])=>[k,Scenes.people(s)]));
 const build=(...a)=>{Probe.act('建築');return S.board.edit(...a)};

 // ---- 街の切り替え
 // tag は、同じ条件の街を別にもう一つ持つための印。性能の測定が、編集中の街に触れないようにする。
 function open(st,sz,fresh,tag=''){
  const key=st+sz+tag;if(fresh)towns.delete(key);
  if(!towns.has(key))towns.set(key,Scenes.make(st,sz));
  const first=!S.board,b=towns.get(key);stage=st;size=sz;cancel();select(null);
  for(const o of b.list()){o.sitter=null;o.booked=null}
  Scene.use(b);Folk.use(b,counts[st]);if(gatherOn())Folk.gather(true);
  if(!first&&S.cam.fit)Scene.setScale('fit');
  Probe.clear(12);ready=0;sync();fillPlaces()
 }
 const gatherOn=()=>$('gather').classList.contains('on');

 // ---- 選択
 function select(s){S.selected=s;if(!s?.person)follow=false;card()}
 function jump(i,j){S.cam.i=i;S.cam.j=j;if(S.cam.fit){Scene.setScale(2/dpr());S.cam.i=i;S.cam.j=j}Scene.clamp();quiet=performance.now()}
 const dpr=()=>window.devicePixelRatio||1;
 function turn(n){Probe.act('回転');Scene.turn(n);sync();card()}
 const WAY=['南東','南西','北西','北東'];
 function card(){
  const s=S.selected,box=$('card');box.hidden=!s||editing&&!!S.ghost;if(box.hidden)return;
  const acts=$('cardActs');acts.innerHTML='';
  const add=(label,fn,cls='')=>{const e=document.createElement('button');e.textContent=label;e.className=cls;e.onclick=fn;acts.append(e);return e};
  const g=$('face').getContext('2d');g.clearRect(0,0,64,64);g.imageSmoothingEnabled=true;
  if(s.person){
   const f=s.person;$('cardName').textContent=f.name;$('cardSub').textContent=f.job+(f.hero?'（本編の登場人物）':'');$('cardNote').textContent=Folk.describe(f);
   if(!f.cart){g.imageSmoothingEnabled=false;const p=People.pose(f.who,0,'down','idle');g.drawImage(p.img,0,0,32,32,0,2,64,64)}
   else thumb(g,'wagon',0,64,64);
   add(follow?'追うのをやめる':'追いかける',()=>{follow=!follow;card()},follow?'on':'');
   add('いる場所を映す',()=>jump(f.i,f.j))
  }else{
   const o=s.object,c=Specs.of[o.k];$('cardName').textContent=c.name;$('cardSub').textContent=`${c.cat}・${c.W}×${c.D}マス`;
   $('cardNote').textContent=(c.turns>1?`正面は${WAY[o.f]}`:'')+(o.sitter?`　${o.sitter.name}が座っています`:'');
   thumb(g,o.k,o.s,64,64,(o.f+S.view)&3);
   add('移動',()=>startMove(o));
   if(c.turns>1)add('向きを変える',()=>spinPlaced(o));
   if(c.styles>1)add('配色',()=>recolor(o));
   add('撤去',()=>{build('take',o);select(null);toast(c.name+'を撤去しました')});
   add('いる場所を映す',()=>jump(o.ci,o.cj))
  }
 }
 function refreshNote(){const f=S.selected?.person;if(f&&!$('card').hidden)$('cardNote').textContent=Folk.describe(f)}
 function spinPlaced(o){
  // その場で回す。長方形の物は、中心がずれない置き方を順に試す。
  const c=Specs.of[o.k];
  for(let n=1;n<c.turns;n++){
   const t=recenter(o.k,o.ci,o.cj,(o.f+n)%c.turns,o.s);
   for(const [x,y] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){const s=S.board.shape(o.k,t.i+x,t.j+y,t.f,o.s);if(!S.board.refuse(s,o.id)){build('move',o,s);select({object:s});return}}
  }
  toast('ここでは回せません')
 }
 function recolor(o){const n=S.board.shape(o.k,o.i,o.j,o.f,(o.s+1)%Specs.of[o.k].styles);build('move',o,n);select({object:n})}

 // ---- 建築
 const recenter=(k,ci,cj,f,s)=>{const o=S.board.shape(k,0,0,f,s);return S.board.shape(k,R(ci-(o.w-1)/2),R(cj-(o.h-1)/2),f,s)};
 function check(){
  const G=S.ghost;if(!G)return;
  G.reason=S.board.refuse(G.o,G.from?.id||0);
  const c=Specs.of[G.o.k],shut=!G.reason&&S.board.doors(G.o).some(([i,j])=>!S.board.open(i,j)&&S.board.obj(i,j)?.id!==G.from?.id);
  $('hand').hidden=false;$('hand').classList.toggle('no',!!G.reason);$('handName').textContent=c.name;
  $('handNote').textContent=G.reason||(shut?'置けますが、入口の前がふさがっています':c.doors.length?`入口は${WAY[G.o.f]}向き（矢印）`:'ここに置けます');
  $('spin').hidden=c.turns<2;$('hue').hidden=c.styles<2;$('place').hidden=false;$('place').disabled=!!G.reason
 }
 function startPlace(k){
  tool={kind:'put',k};const c=Specs.of[k],s=styleOf[k]||0,at=S.ghost?S.ghost.o:{ci:S.cam.i,cj:S.cam.j},f=S.ghost?S.ghost.o.f:c.turns>1?1:0;
  S.selected=null;S.paint=null;S.ghost={o:recenter(k,at.ci,at.cj,f%max(1,c.turns),s)};check();card();sync()
 }
 function startMove(o){
  if(!editing)edit(true);
  tool={kind:'move',from:o};S.ghost={o:S.board.shape(o.k,o.i,o.j,o.f,o.s),from:o};check();card();sync()
 }
 function startPave(f){cancel();tool={kind:'pave',f};$('hand').hidden=false;$('hand').classList.remove('no');$('handName').textContent=f?Specs.floors[f].name:'道をはがす';$('handNote').textContent='なぞって敷きます';for(const e of ['spin','hue','place'])$(e).hidden=true;sync()}
 function startTake(){cancel();tool={kind:'take'};$('hand').hidden=false;$('hand').classList.remove('no');$('handName').textContent='撤去する';$('handNote').textContent='撤去するものを選んでください';for(const e of ['spin','hue','place'])$(e).hidden=true;sync()}
 function cancel(){tool=null;S.ghost=null;S.paint=null;$('hand').hidden=true;if(S.board){card();sync()}}
 function moveGhost(w){
  const G=S.ghost;if(!G)return;const o=G.o,n=recenter(o.k,w.i,w.j,o.f,o.s);
  if(n.i!==o.i||n.j!==o.j){G.o=n;check()}
 }
 function spinGhost(){const G=S.ghost;if(!G)return;const o=G.o,c=Specs.of[o.k];if(c.turns>1){G.o=recenter(o.k,o.ci+.01,o.cj+.01,(o.f+1)%c.turns,o.s);check()}}
 function hueGhost(){const G=S.ghost;if(!G)return;const o=G.o,c=Specs.of[o.k];o.s=(o.s+1)%c.styles;styleOf[o.k]=o.s;fillItems()}
 function commit(){
  const G=S.ghost;if(!G)return;check();if(G.reason){toast(G.reason);return}
  if(G.from){
   if(G.o.i!==G.from.i||G.o.j!==G.from.j||G.o.f!==G.from.f||G.o.s!==G.from.s)build('move',G.from,G.o);
   const o=S.board.objects.get(G.from.id);cancel();select({object:o});toast('移動しました')
  }else{const o=S.board.shape(G.o.k,G.o.i,G.o.j,G.o.f,G.o.s);build('put',o);S.ghost.o={...o,id:0};check()}
  sync()
 }
 // 敷けないマスの判定。水の上は桟橋・岸壁・橋だけ、草地と土は何でも敷ける。
 function paveWhy(i,j,f){
  const b=S.board;if(!b.inside(i,j))return '地図の外です';
  if(b.road(i,j)&&f!==2&&f!==0)return '街道には石畳だけを敷けます';
  if(b.road(i,j)&&b.waterAt(i,j))return '街道の橋はそのまま残します';
  if(b.waterAt(i,j)){if(f&&!Specs.floors[f].water)return '水の上には桟橋・岸壁・橋を架けます';const o=b.obj(i,j);if(o&&!!Specs.of[o.k].water===f>=4)return Specs.of[o.k].name+'があります'}
  return ''
 }
 function brush(w,done){
  const i=F(w.i+.5),j=F(w.j+.5),P=S.paint||(S.paint={cells:[],ok:true,set:new Set()});
  const [a,b]=P.last||[i,j],n=max(abs(i-a),abs(j-b),1);
  for(let k=0;k<=n;k++){
   const x=R(a+(i-a)*k/n),y=R(b+(j-b)*k/n),key=x+','+y;if(P.set.has(key))continue;
   const why=paveWhy(x,y,tool.f);if(why){if(!P.cells.length)P.why=why;continue}
   P.set.add(key);P.cells.push([x,y])
  }
  P.last=[i,j]
 }
 function layPaint(){
  const P=S.paint;S.paint=null;if(!P||!P.cells.length){if(P?.why)toast(P.why);return}
  // 一筆ごとに一回の操作として積み、まとめて取り消せるようにする。
  build('pave',P.cells.map(([i,j])=>[i,j,tool.f]));sync()
 }
 function undo(){
  if(!S.board.undoing.length){toast('戻せる操作はありません');return}
  Probe.act('建築');S.board.undo();
  if(S.selected?.object&&!S.board.objects.has(S.selected.object.id))select(null);else if(S.selected?.object)select({object:S.board.objects.get(S.selected.object.id)});
  if(S.ghost?.from&&!S.board.objects.has(S.ghost.from.id))cancel();check();toast('ひとつ戻しました');sync()
 }
 function edit(on){editing=on;document.body.classList.toggle('editing',on);$('palette').hidden=!on;if(on){for(const p of ['people','places','settings'])$(p).hidden=true;fillItems()}else cancel();sync()}

 // ---- 一覧の絵
 function thumb(g,k,s,w,h,face){
  const c=Specs.of[k],e=Art.base(k,s,face??(c.turns>2?1:c.turns===2?1:0),false,false),img=Art.tint(e,'noon',0),fit=min((w-4)/e.w,(h-4)/e.h),z=fit>1?min(3,F(fit)):fit;
  g.imageSmoothingEnabled=z<1;g.imageSmoothingQuality='high';g.drawImage(img,(w-e.w*z)/2,(h-e.h*z)/2,e.w*z,e.h*z)
 }
 const CATS=[['家','住まい'],['店','店'],['仕事','仕事場'],['農','農地'],['公共','公共'],['港','港と船'],['景観','飾り'],['家具','家具'],['自然','木と岩'],['開拓','開拓'],['道','道と床']];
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

 // ---- 住民と名所
 let peopleSig='';
 function fillPeople(){
  const word=$('find').value.trim(),l=Folk.list.filter(f=>!word||(f.name+f.job).includes(word)),sig=word+l.length+stage;
  $('peopleCount').textContent=Folk.list.filter(f=>!f.cart).length+' 人';
  if(sig!==peopleSig){
   peopleSig=sig;const box=$('peopleList');box.innerHTML='';
   for(const f of l){
    const e=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span'),m=document.createElement('small');c.width=c.height=32;t.textContent=f.name;m.textContent=f.job;t.append(m);e.append(c,t);
    if(!f.cart)c.getContext('2d').drawImage(People.pose(f.who,0,'down','idle').img,0,0);else thumb(c.getContext('2d'),'wagon',0,32,32);
    e.onclick=()=>{select({person:f});follow=true;jump(f.i,f.j);card();if(innerWidth<=860)$('people').hidden=true};box.append(e)
   }
   if(!l.length)box.textContent='見つかりません'
  }
 }
 function fillPlaces(){
  const box=$('placeList');box.innerHTML='';
  for(const [name,i,j,dense] of Towns.SPOTS[Scenes.of[stage].base]){const e=document.createElement('button');e.textContent=name;if(dense){const s=document.createElement('small');s.textContent='密集';e.append(s)}e.onclick=()=>{follow=false;jump(i,j);if(innerWidth<=860)$('places').hidden=true};box.append(e)}
 }
 const toggle=(id,on=$(id).hidden)=>{for(const p of ['people','places','settings'])if(p!==id)$(p).hidden=true;$(id).hidden=!on;if(id==='people'&&on){peopleSig='';fillPeople()}sync()};

 // ---- 表示の同期
 const mark=(id,v)=>{for(const e of $(id).children)e.classList.toggle('on',e.dataset.v===String(v)),e.setAttribute('aria-pressed',e.dataset.v===String(v))};
 let toastAt=0;
 function toast(s){const e=$('toast');e.textContent=s;e.classList.add('seen');clearTimeout(toastAt);toastAt=setTimeout(()=>e.classList.remove('seen'),1900)}
 function sync(){
  mark('stage',stage);mark('steps',stage);mark('size',size);mark('time',S.time);mark('mode',S.mode);
  $('shade').classList.toggle('on',S.shadowPeople);$('grid').classList.toggle('on',S.grid);$('pause').classList.toggle('on',paused);$('pause').textContent=paused?'再開':'停止';
  for(const [b,p] of [['folk','people'],['spots','places'],['more','settings']])$(b).classList.toggle('on',!$(p).hidden);
  $('rose').style.transform=`rotate(${spinAngle()}deg)`;for(const e of $('rose').children)if(e.tagName==='I')e.style.transform=`rotate(${-spinAngle()}deg)`;
  $('facing').textContent=FACE[S.view];
  const s=S.cam.scale*dpr();$('scale').textContent=S.cam.fit?'全体':(abs(s-R(s))<.01?R(s):s.toFixed(1))+'倍';$('whole').classList.toggle('on',S.cam.fit);
  $('count').value=counts[stage];$('countOut').textContent=counts[stage]+' 人';$('share').value=R(Folk.share*100);$('shareOut').textContent=R(Folk.share*100)+' %';
  $('undo').disabled=!S.board?.undoing.length;view.classList.toggle('hand',!!tool)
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
  const hit=Scene.pick(e.clientX,e.clientY,Folk.list);
  if(tool?.kind==='take'){const o=hit.thing;if(o){build('take',o);toast(Specs.of[o.k].name+'を撤去しました');sync()}return}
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
   ' ':()=>{if(!e.target.matches('button'))setPause(!paused)},enter:()=>{if(!e.target.matches('button'))commit()},p:()=>$('perf').click(),
   delete:()=>{const o=S.selected?.object;if(o&&!S.ghost){build('take',o);select(null);toast(Specs.of[o.k].name+'を撤去しました')}},
   escape:()=>{if(bare)hide(false);else if(tool){cancel();if(editing)fillItems()}else if(S.selected)select(null);else if(editing)edit(false);else for(const p of ['people','places','settings'])$(p).hidden=true}}[k];
  if(f){if(k===' '&&e.target.matches('button'))return;e.preventDefault();f();sync()}
 });
 addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));addEventListener('blur',()=>held.clear());

 // ---- ボタン
 const home=()=>turn(-S.view),setMode=m=>{if(m===S.mode)return;if((m==='low')!==(S.mode==='low'))Ground.flush();S.mode=m;sync()},setPause=v=>{paused=v;sync()};
 const whole=()=>{if(S.cam.fit)Scene.setScale(2/dpr());else Scene.setScale('fit');sync()};
 function setTime(t){if(S.time===t)return;Probe.act('時刻');S.time=t;ready=0;Art.forget(t);sync()}
 function hide(v){bare=v;$('ui').hidden=v;$('show').hidden=!v;S.chrome=!v;if(v){cancel();$('show').classList.add('seen');setTimeout(()=>$('show').classList.remove('seen'),1800)}}
 const on=(id,fn)=>$(id).addEventListener('click',fn);
 for(const [id,fn] of [['stage',v=>open(v,size)],['steps',v=>open(v,size)],['size',v=>open(stage,+v)],['time',setTime],['mode',setMode]])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)fn(b.dataset.v)});
 on('left',()=>turn(-1));on('right',()=>turn(1));on('home',home);on('in',()=>{Scene.zoom(1);sync()});on('out',()=>{Scene.zoom(-1);sync()});on('whole',whole);
 on('pause',()=>setPause(!paused));on('hide',()=>hide(true));on('show',()=>hide(false));on('more',()=>toggle('settings'));on('folk',()=>toggle('people'));on('spots',()=>toggle('places'));
 on('shade',()=>{S.shadowPeople=!S.shadowPeople;sync()});on('build',()=>edit(true));on('done',()=>edit(false));on('undo',undo);on('grid',()=>{S.grid=!S.grid;sync()});
 on('spin',spinGhost);on('hue',hueGhost);on('place',commit);on('cancel',()=>{cancel();if(editing)fillItems()});on('cardClose',()=>select(null));
 for(const e of document.querySelectorAll('[data-close]'))e.addEventListener('click',()=>{$(e.dataset.close).hidden=true;sync()});
 $('find').addEventListener('input',fillPeople);
 $('count').addEventListener('input',e=>{counts[stage]=+e.target.value;Folk.setCount(counts[stage]);if(S.selected?.person&&!Folk.list.includes(S.selected.person))select(null);sync()});
 $('share').addEventListener('input',e=>{Folk.share=e.target.value/100;sync()});
 on('gather',()=>{const v=!gatherOn();$('gather').classList.toggle('on',v);Folk.gather(v)});
 on('perf',()=>{const v=$('stats').hidden;$('stats').hidden=!v;$('perf').classList.toggle('on',v)});
 on('reset',()=>{open(stage,size,true);toast('この街を最初の状態に戻しました')});
 addEventListener('pointermove',()=>{if(bare){$('show').classList.add('seen');clearTimeout(hide.t);hide.t=setTimeout(()=>$('show').classList.remove('seen'),1500)}});
 addEventListener('resize',()=>{Scene.resize(innerWidth,innerHeight);sync()});

 // ---- 繰り返し
 let before=0,noteAt=0;
 function tick(now){
  requestAnimationFrame(tick);
  const gap=now-before,dt=min(.1,gap/1000||0);before=now;const t0=performance.now();
  Probe.open(now,paused?null:dt*1000);
  if(!paused){S.t+=dt;Folk.update(dt)}
  Probe.lap(0);
  if(glide){Scene.pan(-glide[0]*dt,-glide[1]*dt);quiet=now}
  if(held.size){
   const v=dt*620,x=(held.has('d')||held.has('arrowright')?1:0)-(held.has('a')||held.has('arrowleft')?1:0),y=(held.has('s')||held.has('arrowdown')?1:0)-(held.has('w')||held.has('arrowup')?1:0);
   if(x||y){Scene.pan(-x*v,-y*v);follow=false;quiet=now;if(S.pointer)hoverAt(S.pointer);if(S.ghost&&S.pointer)moveGhost(Scene.toWorld(S.pointer.x,S.pointer.y))}
  }
  const f=S.selected?.person;
  if(follow&&f&&!S.cam.fit){const k=1-Math.exp(-dt*5);S.cam.i+=(f.i-S.cam.i)*k;S.cam.j+=(f.j-S.cam.j)*k;Scene.clamp()}
  Probe.lap(7);
  Scene.render(Folk.list,now);
  Probe.drawn(Scene.perf);
  const ms=performance.now()-t0;
  // 止まって眺めている間に、ほかの三方向の絵を少しずつ用意する。
  if(ms<9&&(gap<24||now-quiet>900)&&!cold){
   const c=Scene.camera(S.view),here=S.cam.fit||Ground.prepare([[S.view,{...c,w:c.w+300,h:c.h+300}]],S.time,3);
   if(!here||now-quiet<260||press||held.size);
   else if((S.cam.fit||Ground.prepare([1,3,2].map(n=>[(S.view+n)&3,Scene.camera((S.view+n)&3)]),S.time,3))&&Scene.warm(3))ready||=now
  }
  Probe.lap(6);
  if(!$('stats').hidden)Probe.show(now);
  if(now-noteAt>300){noteAt=now;refreshNote();if(!$('people').hidden)fillPeople();tip()}
  Probe.lap(7);Probe.close(!Scene.perf.late)
 }
 function tip(){
  // 指しているものの名前。人が重なっていれば、ほかに何人いるかも出す。
  const e=$('tip');if(!S.pointer||S.ghost||press||tool&&tool.kind!=='take'||bare||glide){named=null;e.hidden=true;view.classList.remove('over');return}
  const {x,y}=S.pointer,h=Scene.pick(x,y,Folk.list),take=!!tool,f=take?null:first(h,x,y),o=take?h.thing:h.object;
  named=f?{f,x,y}:null;
  const n=f?f.name+(h.people.length>1?`　ほか${h.people.length-1}人（もう一度押すと次の人）`:''):o?Specs.of[o.k].name:'';
  e.hidden=!n;view.classList.toggle('over',!!n&&!tool);if(n){e.textContent=n;e.style.left=S.pointer.x+'px';e.style.top=S.pointer.y-12+'px'}
 }

 // ---- はじまり。アドレスの後ろで場面を指定できる（README に一覧）。
 S.view=(+q.get('view')||0)&3;if(['morning','noon','dusk','night'].includes(q.get('time')))S.time=q.get('time');if(Scene.MODES[q.get('mode')])S.mode=q.get('mode');
 const start=Scenes.fromURL(q);if(start==='url')counts.url=Scenes.people(Scenes.of.url);
 Scene.init($('land'));
 open(start,[48,56,64].includes(+q.get('size'))?+q.get('size'):64);
 Scene.resize(innerWidth,innerHeight);
 const spot=Towns.SPOTS[Scenes.of[stage].base].find(e=>e[0]===q.get('spot'))||[0,24.5,25];
 Scene.setScale(q.get('zoom')==='fit'?'fit':(+q.get('zoom')||(innerWidth>700?2:2))/dpr()*(dpr()>1.6?R(dpr()):1));
 if(!S.cam.fit){S.cam.i=q.has('i')?+q.get('i'):spot[1];S.cam.j=q.has('j')?+q.get('j'):spot[2];Scene.clamp()}
 if(q.has('perf'))$('perf').click();if(q.has('grid'))S.grid=true;if(q.has('shade'))S.shadowPeople=true;if(q.has('pause'))paused=true;cold=q.has('cold');
 // 見始めたときに全員が同じ動きで始まらないよう、少し先まで進めておく。
 for(let n=0;n<500;n++)Folk.update(.05);
 sync();if(q.get('ui')==='0')hide(true);requestAnimationFrame(tick);
 // 測定の前に今の状態を控え、終わったら戻す。
 const state=()=>({stage,size,paused,view:S.view,time:S.time,mode:S.mode,shadow:S.shadowPeople,grid:S.grid,cam:{...S.cam}});
 function prepareState(){edit(false);select(null);glide=null;paused=false;S.pointer=S.hover=null;S.shadowPeople=S.grid=false;S.quick=false;setMode('normal');setTime('noon');for(const p of ['people','places','settings'])$(p).hidden=true;$('stats').hidden=true;$('perf').classList.remove('on');sync()}
 function restore(k){
  open(k.stage,k.size);for(const key of [...towns.keys()])if(key.endsWith('bench'))towns.delete(key);
  S.view=k.view;setTime(k.time);setMode(k.mode);S.shadowPeople=k.shadow;S.grid=k.grid;paused=k.paused;
  Scene.setScale(k.cam.fit?'fit':k.cam.scale);if(!k.cam.fit){S.cam.i=k.cam.i;S.cam.j=k.cam.j;Scene.clamp()}sync()
 }
 return {open,choose,state,prepareState,restore,select,turn,edit,startPlace,startMove,startPave,commit,cancel,undo,jump,brush,layPaint,home,whole,setTime,setMode,hide,sync,moveGhost,spinGhost,spinPlaced,get board(){return S.board},get ready(){return ready},get editing(){return editing},set glide(v){glide=v},set cold(v){cold=v},get stage(){return stage},get size(){return size},get paused(){return paused},set paused(v){paused=v;sync()},get follow(){return follow},set follow(v){follow=v;card()}}
})();
