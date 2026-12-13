/* 盤面を切り替えてもカメラと画素倍率は共通。編集はこのページのメモリ内だけ。 */
const Lab=(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const canvas=$('sea'),g=canvas.getContext('2d',{alpha:false});
 const {ground,specs,house,districts}=Plan;
 const names=['リコ','フィン','ガルド','ミナ','スイ','ノア'];
 const boards=new Map(),cam={x:12,y:-8};
 const e={cam,board:null,actors:[],hits:[],night:0,quiet:false,shade:1,grid:false,foot:false,flash:0};
 let tab=0,scale,fit=false,dark=false,turn=0,style=0,pointer,drag,notice,timeout;
 const keys=new Set();
 const icons={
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
 for(const btn of document.querySelectorAll('[data-icon]'))btn.insertAdjacentHTML('afterbegin',icon(btn.dataset.icon));
 const on=(btn,flag)=>{btn.classList.toggle('on',flag);btn.setAttribute('aria-pressed',!!flag)};
 function say(msg){
  clearTimeout(notice);$('toast').textContent=msg;$('toast').hidden=e.quiet;
  notice=setTimeout(()=>$('toast').hidden=true,1700)
 }
 function button(parent,text,id,action){
  const btn=document.createElement('button');btn.textContent=text;btn.id=id;btn.onclick=action;
  $(parent).append(btn);return btn
 }
 // 盤面の投影中心を画面上の基準にする。全景はツールの占める高さを避ける。
 function position(x,y){
  cam.x=Math.max(-780,Math.min(780,x));cam.y=Math.max(-412,Math.min(412,y));
  cam.l=Math.round(cam.x-cam.w/2);cam.top=Math.round(cam.y-cam.h/2)
 }
 const base=()=>Math.min(innerWidth/705,innerHeight/400);
 const fitScale=()=>Math.min((innerWidth-32)/1540,(innerHeight-(e.quiet?24:304))/770);
 function zoom(s,x=innerWidth/2,y=innerHeight/2){
  const next=Math.min(8,Math.max(.34,Math.max(Math.min(.5,fitScale()),s)));
  const offset=1/scale-1/next;
  scale=next;cam.w=canvas.width=Math.round(innerWidth/scale);cam.h=canvas.height=Math.round(innerHeight/scale);
  position(cam.x+(x-innerWidth/2)*offset,cam.y+(y-innerHeight/2)*offset);
  $('ratio').textContent=Math.round(scale*100)+'%';fit=false
 }
 function all(){
  zoom(fitScale());position(0,e.quiet?0:34/scale);fit=true
 }
 function jump(n){
  if(!n)return all();
  const [,i,j]=districts[n],q=Plan.project(i,j);
  zoom(base()*(n===6?1.13:n===5?1.28:1.83));position(q.x,q.y+(n===6?-13:n===5?22:n===3?6:1))
 }
 scale=base();zoom(scale);
 addEventListener('resize',()=>fit?all():zoom(scale));
 for(const [n,d] of districts.entries()){
  if(n)$('places').append(document.createElement('i'));
  button('places',d[0],'area'+n,()=>jump(n))
 }
 $('fit').onclick=all;$('plus').onclick=()=>zoom(scale*1.25);$('minus').onclick=()=>zoom(scale/1.25);
 $('ratio').onclick=()=>zoom(base());

 function clear(){
  e.tool='select';e.moving=e.watch=e.sel=e.target=e.ghost=e.hover=null;
  e.reason='';turn=style=0
 }
 function rebuild(){
  e.floor=null;e.actors=Parade.build(e.board);e.hits=[];
  if(e.watch)e.watch=e.actors.find(f=>f.id===e.watch.id)
 }
 function load(step,blank,flash=true){
  const key=step+'-'+blank;
  if(!boards.has(key))boards.set(key,makeQuarter(step,blank));
  e.board=boards.get(key);clear();rebuild();
  if(flash){
   e.flash=performance.now()+1200;
   say((step===1?'B　32×16':'A　64×32')+'　／　'+e.board.n+'×'+e.board.n+' マス　・　'+(blank?'更地':'モデル地区'))
  }
  palette();ui()
 }
 function choose(k){
  clear();e.tool=k;ui()
 }
 function palette(){
  $('items').replaceChildren();
  const list=tab===4?['bakery','cottage',...Object.keys(specs).filter(k=>specs[k].tab===4)]:tab===3?['deck','pier','boat','barrel','crate','stall','lamp']:
   Object.keys(specs).filter(k=>specs[k].tab===tab);
  for(const k of list){
   const btn=button('items','','item-'+k,()=>choose(k));
   const img=document.createElement('canvas');img.width=140;img.height=102;
   const dim=document.createElement('small');
   btn.append(img,specs[k].name,dim);
   Paint.icon(img,k)
  }
  for(let n=0;n<Plan.groups.length;n++)on($('tab'+n),n===tab)
 }
 Plan.groups.forEach((label,n)=>button('tabs',label,'tab'+n,()=>{tab=n;clear();palette();ui()}));
 function canTurn(k){return k&&(house(k)||['chair','bench','table','stall','boat','sign','fence','hedge','flower'].includes(k))}
 function canStyle(k){return k&&!['fence','barrel'].includes(k)}
 const dims=p=>p.w+'×'+p.h;
 const title=p=>p.tag||specs[p.k].name;
 function link(p){
  const d=e.board.entry(p);
  return d?('　'+(d.left?'左前':'右前')+'・'+(d.linked?'接道':'未接続')):''
 }
 function ui(){
  const {board:b,sel,tool,watch}=e;
  for(const [id,yes] of Object.entries({a:b.step===2,b:b.step===1,model:!b.blank,blank:b.blank,grid:e.grid,foot:e.foot,
   select:tool==='select'&&!watch,erase:tool==='erase',people:!!watch,night:dark}))on($(id),yes);
  $('night').innerHTML=icon(dark?'moon':'sun')+(dark?'夜':'昼');
  $('shade').innerHTML=icon('cut')+['通常表示','自動透過','低層表示'][e.shade];
  $('undo').disabled=!b.history.length;
  const kind=sel?.k||specs[tool]?.kind;
  $('rotate').disabled=!canTurn(kind);$('color').disabled=!canStyle(kind);
  for(const btn of $('items').children){
   const k=btn.id.slice(5),active=tool===k;
   on(btn,active);
   const p=b.make(k,0,0,active?turn:0,active?style:0);
   btn.lastChild.textContent=dims(p);Paint.icon(btn.firstChild,k,p.s,p.turn)
  }
  const inspect=$('inspect'),hint=$('hint');
  inspect.replaceChildren();inspect.hidden=!(sel||watch);hint.hidden=!inspect.hidden;
  if(sel||watch){
   const label=document.createElement('span');
   label.textContent=sel?title(sel)+'　'+dims(sel)+link(sel):names[watch.who]+'　'+(watch.seat?title(watch.seat)+'で休憩':'散歩中');
   inspect.append(label);
   if(sel){
    if(!ground(sel.k))button('inspect','移動','move',()=>{e.moving=sel;e.sel=null;e.tool=sel.k;turn=sel.turn;style=sel.s;ui()});
    if(['chair','bench'].includes(sel.k)){
     const used=e.actors.some(f=>f.seat===sel);
     button('inspect',used?'空席にする':'座らせる','sit',()=>replace({...sel,sitter:used?null:2}))
    }
    button('inspect','撤去','remove',()=>erase(sel))
   }else{
    if(watch.seat)button('inspect','家具を選択','seat',()=>{clear();e.sel=watch.seat;ui()});
    button('inspect','ここへ移動','locate',()=>position(watch.x,watch.y))
   }
   button('inspect','解除','cancel',()=>choose('select'))
  }else if(tool==='select'){
   hint.textContent=tab===4?'原型の絵を A は 1×1、B は 2×2 に配置　／　「建物」の増築版と並べて比較':'A・B で同じ場所を比較　／　下の絵で建築　・　ドラッグで移動　・　ホイールで拡縮'
  }else if(tool==='erase')hint.textContent='撤去するものをクリック　／　右クリックで終了';
  else hint.textContent=(e.moving?'移動先を選択　':ground(tool)?'ドラッグで連続配置　':'クリックで配置　')+specs[tool].name+'　'+dims(b.make(tool,0,0,turn))+
    (canTurn(tool)?'　R 向き':'')+(canStyle(tool)?'　C 外観':'')+'　／　Esc で終了';
  canvas.style.cursor=e.quiet||tool==='select'?'grab':'crosshair';
  updatePointer()
 }
 function undo(){
  const b=e.board;if(!b.history.length)return;
  b.restore(b.history.pop());clear();rebuild();ui();say('ひとつ前に戻しました')
 }
 function erase(p){
  if(!p)return;
  const b=e.board,before=b.snapshot();
  if(!b.remove(p))return say('桟橋の上の家具を先に移してください');
  b.remember(before);e.sel=null;rebuild();ui()
 }
 function replace(p){
  const b=e.board,old=e.sel||e.moving,error=b.check(p,old);
  if(error)return say(error);
  b.remember(b.snapshot());
  if(old)b.remove(old);
  b.add(p);
  if(old){clear();e.sel=p}
  rebuild();ui()
 }
 function change(rotation){
  const {board:b,tool,sel}=e,k=sel?.k||tool;
  if(!specs[k]||!(rotation?canTurn(k):canStyle(k)))return;
  const n=((sel?.turn??turn)+Number(rotation))%(k==='chair'?4:2);
  const s=((sel?.s??style)+Number(!rotation))%3;
  if(sel)replace({...sel,...b.make(k,sel.i,sel.j,n,s,sel.tag)});
  else{turn=n;style=s;ui()}
 }
 function follow(f){
  clear();e.watch=f;
  if(f){zoom(Math.max(scale,base()*1.6));position(f.x,f.y)}
  ui()
 }
 function cycle(){
  const actors=e.actors;
  if(!actors.length)return say('椅子かベンチを置き、選択して「座らせる」');
  follow(actors[(actors.indexOf(e.watch)+1)%actors.length])
 }

 function cell(x,y){
  const a=cam.l+x*cam.w/innerWidth,c=cam.top+y*cam.h/innerHeight;
  const {i,j}=e.board.key(a,c);
  return {i,j,...e.board.point(i,j),wx:a,wy:c}
 }
 function updatePointer(){
  const b=e.board,label=$('hover');
  e.hover=e.ghost=e.target=null;e.reason='';label.hidden=true;
  if(!pointer||e.quiet||drag?.pan)return;
  const {clientX:x,clientY:y,altKey}=pointer,q=cell(x,y),{i,j}=q;
  if(i<0||j<0||i>=b.n||j>=b.n)return;
  e.hover=q;
  let text='';
  if(specs[e.tool]){
   const m=e.moving,p=e.ghost={...m,...b.make(e.tool,i,j,turn,style,m?.tag)};
   e.reason=b.check(p,m);
   text=e.reason||dims(p)+link(p)
  }else{
   const item=b.obj(i,j),road=b.road(i,j),body=altKey?null:Paint.pick(e,q.wx,q.wy,false,true);
   const p=e.target=altKey||e.shade===2?item||road:
    e.shade===1?item||road||body:body||item||road;
   if(p)text=title(p)+'　'+dims(p)+link(p)
  }
  if(text){
   label.hidden=false;label.classList.toggle('warn',!!e.reason);
   if(label.textContent!==text)label.textContent=text;
   label.style.left=Math.min(x+17,innerWidth-label.offsetWidth-8)+'px';
   label.style.top=(y>innerHeight-210?y-40:y+22)+'px'
  }
 }
 function click(){
  updatePointer();
  if(!e.hover||e.quiet)return;
  if(e.tool==='erase')erase(e.target);
  else if(e.ghost)replace(e.ghost);
  else{
   const {wx,wy,i,j}=e.hover;
   const f=!pointer.altKey&&Paint.pick(e,wx,wy,true),p=e.target;
   clear();
   if(f&&!f.seat&&!e.board.obj(i,j))e.watch=f;
   else e.sel=p||f?.seat;
   ui()
  }
 }
 // 一筆の途中は舗装だけ更新し、経路の再探索と履歴の確定を指を離すまで待つ。
 function pave(q){
  const b=e.board;let {i,j}=drag.last||q;
  do{
   if(Math.abs(q.i-i)>Math.abs(q.j-j))i+=Math.sign(q.i-i);
   else j+=Math.sign(q.j-j);
   const p=b.make(e.tool,i,j,turn,style),old=b.road(i,j);
   if(!b.check(p)&&!(old?.k===p.k&&old.s===p.s)){
    drag.before??=b.snapshot();b.add(p);e.floor=null
   }
  }while(i!==q.i||j!==q.j);
  drag.last=q
 }
 canvas.oncontextmenu=ev=>ev.preventDefault();
 canvas.onpointerleave=()=>{if(!drag){pointer=null;updatePointer()}};
 canvas.onpointerdown=ev=>{
  if(drag)return;
  pointer=ev;canvas.setPointerCapture(ev.pointerId);
  const road=ev.button===0&&ground(e.tool)&&!e.quiet;
  drag={road,x:ev.clientX,y:ev.clientY,cx:cam.x,cy:cam.y};
  updatePointer();
  if(road&&e.hover)pave(e.hover)
 };
 canvas.onpointermove=ev=>{
  pointer=ev;
  if(drag&&!drag.road){
   const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
   if(Math.hypot(dx,dy)>4||drag.pan){
    drag.pan=true;fit=false;position(drag.cx-dx/scale,drag.cy-dy/scale);canvas.style.cursor='grabbing'
   }
  }
  updatePointer();
  if(drag?.road&&e.hover)pave(e.hover);
  if(e.quiet)wake()
 };
 function finish(ev){
  if(!drag)return;
  const d=drag;drag=null;
  if(d.road){
   if(d.before){e.board.remember(d.before);rebuild()}
   else if(e.reason)say(e.reason);
   ui()
  }else if(!ev||d.pan||e.quiet)ui();
  else if(ev.button===0)click();
  else choose('select')
 }
 canvas.onpointerup=ev=>{pointer=ev;finish(ev)};
 canvas.onpointercancel=()=>finish();
 canvas.onwheel=ev=>{
  ev.preventDefault();if(drag)return;
  zoom(scale*Math.pow(1.18,-Math.sign(ev.deltaY)),ev.clientX,ev.clientY);
  pointer=ev;updatePointer()
 };
 function wake(){
  clearTimeout(timeout);document.body.classList.add('awake');
  timeout=setTimeout(()=>document.body.classList.remove('awake'),1650)
 }
 function hide(){
  e.quiet=!e.quiet;$('ui').hidden=e.quiet;$('return').hidden=!e.quiet;$('toast').hidden=true;
  if(e.quiet)wake();if(fit)all();ui()
 }
 const actions={
  a:()=>load(2,e.board.blank),b:()=>load(1,e.board.blank),
  blank:()=>load(e.board.step,true),model:()=>load(e.board.step,false),
  reset:()=>{
   const b=e.board,fresh=makeQuarter(b.step,b.blank);
   b.remember(b.snapshot());b.restore(fresh.snapshot());clear();rebuild();ui();
   say('この盤面を復元しました　／　「戻す」で取り消せます')
  },
  grid:()=>{e.grid=!e.grid;ui()},foot:()=>{e.foot=!e.foot;ui()},
  shade:()=>{e.shade=(e.shade+1)%3;ui()},
  night:()=>{dark=!dark;ui()},quiet:hide,return:hide,help:()=>$('guide').showModal(),
  select:()=>choose('select'),erase:()=>choose('erase'),undo,
  rotate:()=>change(true),color:()=>change(false),people:cycle
 };
 for(const [id,action] of Object.entries(actions))$(id).onclick=action;
 const arrows={arrowleft:'a',arrowup:'w',arrowdown:'s',arrowright:'d'};
 addEventListener('keydown',ev=>{
  if($('guide').open)return;
  const k=ev.key.toLowerCase();
  if(ev.metaKey||ev.ctrlKey){
   if(k==='z'&&!drag&&!e.quiet){ev.preventDefault();undo()}
   return
  }
  if(drag)return;
  if('wasd'.includes(k)||arrows[k]){keys.add(arrows[k]||k);ev.preventDefault();return}
  if(ev.repeat)return;
  if(k==='escape'){if(e.quiet)hide();else choose('select');return}
  const name={h:'quiet',g:'grid',f:'foot',t:'shade',r:'rotate',c:'color',n:'night',p:'people'}[k];
  if(name&&(!e.quiet||k==='n'||k==='h'))actions[name]()
 });
 addEventListener('keyup',ev=>{const k=ev.key.toLowerCase();keys.delete(arrows[k]||k)});
 addEventListener('blur',()=>{keys.clear();finish()});
 Shore.init(Plan.type);load(1,false,false);
 let last=performance.now();
 function frame(ms){
  const dt=Math.max(0,Math.min(.1,(ms-last)/1000));last=ms;
  if(keys.size&&!drag){
   const v=dt*540/scale;
   position(cam.x+v*(keys.has('d')-keys.has('a')),cam.y+v*(keys.has('s')-keys.has('w')));
   fit=false;updatePointer()
  }
  e.night=dark?Math.min(1,e.night+dt*1.6):Math.max(0,e.night-dt*1.6);
  Parade.update(e.actors,ms*.001,e.board.step);
  Paint.draw(g,e,ms*.001);
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 return {e}
})();
