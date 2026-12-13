/* 画面と入力。保存するのは島に残るものだけ。 */
(()=>{
'use strict';
const $=id=>document.getElementById(id),{cells,items,catalog,root}=Town,{cast,active,phase,here,names}=Story;
const shapes={
 water:'<path stroke="#227c95" d="M1 6q3 3 6 0t6 0 5 0 5 0M1 12q3 3 6 0t6 0 5 0 5 0M1 18q3 3 6 0t6 0 5 0 5 0"/>',
 star:'<path fill="currentColor" d="M12 1l3 7 8 .7-6 5.4 1.8 8L12 18l-7 4.1 2-8-6-5.4L9 8z"/>',
 spark:'<path fill="currentColor" d="M12 1Q13 10 22 12Q13 13 12 23Q10 13 2 12Q10 10 12 1Z"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
 sun:'<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 moon:'<path fill="currentColor" d="M16 3C8-1 0 9 4 17s15 6 18-3C13 19 7 8 16 3Z"/>',
 home:'<path d="M2 11 12 2l10 9M5 10v11h5v-7h4v7h5V10M16 5V3h3v5"/>',
 menu:'<path d="M4 5h16M4 12h16M4 19h16"/>',
 eye:'<path d="M1 12q11-16 22 0-11 16-22 0Z"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
 cursor:'<path d="M4 3l16 9-7 1 5 7-3 2-5-7-5 5Z" fill="currentColor"/>',
 book:'<path d="M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15M5 8l4 1m6 0 4-1"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 sound:'<path d="M2 9h4l6-5v16l-6-5H2Z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M2 9h4l6-5v16l-6-5H2Z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/>',
 question:'<path d="M6.5 8a5.5 5.5 0 1 1 8.5 4.6q-3 1.8-3 3.4"/><circle cx="12" cy="21" r="1" fill="currentColor"/>',
 tower:'<path d="m8 8 4-7 4 7H8v13m8-13v13M2 21V10l3 3 3-3m8 0 3 3 3-3v11H2Zm10-9v2m0 4v3"/>',
 tree:'<path d="M12 2 5 11h3l-5 6h18l-5-6h3zM12 17v5"/>',
 flag:'<path d="M5 22V3q4-2 7 0t8 0v11q-4 2-8 0t-7 0"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v3"/>',
 undo:'<path d="m8 4-6 6 6 6M2 10h11q8 0 8 10"/>',
 erase:'<path d="M10 21 2 13 13 2l9 9-10 10zm-4-12 9 9m-3 3h10"/>',
 check:'<path d="m4 12 5 6L21 6" stroke-width="3"/>',
 center:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 play:'<path d="M6 3v18l14-9z" fill="currentColor"/>'
};
const ico=(k,cls='')=>'<svg class="ico '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[k]+'</svg>';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(cmd,label,cls='',tip='')=>'<button data-do="'+cmd+'" class="'+cls+'"'+(tip?' data-tip="'+esc(tip)+'"'+(label.startsWith('<svg')?' aria-label="'+esc(tip)+'"':''):'')+'>'+label+'</button>';
const icon=(cmd,k,tip,cls='')=>btn(cmd,ico(k),cls,tip);
const face=(i,smile=false)=>'<canvas width="64" height="64" class="portrait" data-face="'+i+'" data-smile="'+(+smile)+'"></canvas>';
const item=(k,style=0)=>'<canvas width="78" height="72" data-item="'+k+'" data-style="'+style+'"></canvas>';
const actions=(...list)=>'<div class="actions">'+list.join('')+'</div>';
const closeBtn=icon('close','close','閉じる','close');
const store='opw.beyond5.lieve.v1',soundKey=store+'.mute';
let s=null,tab=1,fold=false,muted=false,history=[],unsaved=false,night=false,pending=null,moving=null,preferred,detail=null,modal='',lastClock=0,lastSave=0,ride=null,endTime=0;
const e={tool:'look',hover:null,style:0,quiet:false,speak,freeze:false,tick,festival:false};
const world=$('world'),pressed={},styles={},bubbles=[];
const nametag=document.createElement('div');
nametag.hidden=true;nametag.id='nametag';document.body.append(nametag);
let chat=null;
let saveState;
function load(){
 try{
  muted=localStorage.getItem(soundKey)==='1';
  let v=JSON.parse(localStorage.getItem(store));
  if(v&&v.plots[root]?.k==='sacred'&&v.hearts.length<=18&&cast[v.who]&&Object.keys(v.plots).every(k=>cells[k]&&items[v.plots[k].k])&&v.hearts.every(h=>v.plots[h.place]&&cast[h.who]?.wishes[h.chapter]))saveState=v;
 }catch{}
}
function save(){
 if(!s)return;
 saveState=structuredClone(s);
 try{localStorage.setItem(store,JSON.stringify(s));unsaved=false}
 catch{if(!unsaved)toast('端末に保存できません。この画面を閉じると街が消えます',4800);unsaved=true}
}
function paint(node){
 for(const b of node.querySelectorAll('canvas[data-face]'))People.portrait(b.getContext('2d'),+b.dataset.face,b.dataset.smile==='1');
 for(const b of node.querySelectorAll('canvas[data-item]')){
  const k=b.dataset.item,h=Meadow.height(k),g=b.getContext('2d'),w=Math.min(1.15,70/(h+16));
  g.imageSmoothingEnabled=false;
  const a=Meadow.sprite(k,+b.dataset.style,k==='path'?5:0);
  g.drawImage(a,Math.round(39-41*w),Math.round(37+(.5*h-7-114)*w),Math.round(82*w),Math.round(132*w))
 }
}
let statusTimer;
function toast(message,ms=2200){
 clearTimeout(statusTimer);$('toast').textContent=message;$('toast').hidden=false;
 statusTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
function speak(f,pos){
 if(e.quiet&&!e.festival||e.freeze||!s)return;
 const b=bubbles[f.i];b.hidden=false;b.textContent=f.say;
 b.style.left=pos.x+'px';b.style.top=(pos.y-6)+'px'
}
function tick(dt,dark,at){
 lastClock=at;
 for(const b of bubbles)b.hidden=true;
 if(night!==(dark>.54)){night=dark>.54;townbar();if(!e.festival)Music.scene(night?'night':'day')}
 e.watching=ride;
 if(document.hidden||modal)return;
 if(ride!=null){
  const p=View.folk[ride];
  if(p)View.center(p.x+View.cam.w*.02,p.y+View.cam.h*.03)
 }
 const dx=+!!(pressed.KeyA||pressed.ArrowLeft)-!!(pressed.KeyD||pressed.ArrowRight),dy=+!!(pressed.KeyW||pressed.ArrowUp)-!!(pressed.KeyS||pressed.ArrowDown);
 if(dx||dy){ride=null;View.pan(dx*dt*500,dy*dt*500);e.hover=null}
 if(e.festival&&endTime&&at>endTime)finish();
 if(at>lastSave+20){lastSave=at;save()}
}
function soundButton(){return icon('sound',muted?'mute':'sound',muted?'音を出す':'音を消す')}
function controls(){
 $('controls').innerHTML=icon('out','minus','縮小')+icon('in','plus','拡大')+icon('center','center','星の樹へ戻る')+'<hr>'+icon('quiet','eye','景色だけを眺める（H）')+soundButton()+icon('menu','menu','メニュー・遊び方');
 $('titletools').innerHTML=soundButton()+icon('help','question','遊び方');
 $('restore').innerHTML=ico('undo')+' 戻る'
}
function title(){
 if(s)save();
 s=null;ride=null;e.watching=null;e.quiet=false;e.festival=false;night=false;Music.scene('day');
 $('title').hidden=false;$('hud').hidden=true;
 $('titleactions').innerHTML=saveState?btn('continue',ico('play')+'つづきから','primary')+btn('new','新しい街をつくる','resume'):btn('new',ico('play')+'街づくりを始める','primary');
 controls();hide();View.change('title');
 for(const b of bubbles)b.hidden=true;
}
function start(cont){
 hide();history=[];s=cont?structuredClone(saveState):Town.fresh();
 night=false;fold=false;detail=null;preferred=null;ride=null;moving=null;e.festival=false;
 $('title').hidden=true;$('hud').hidden=false;
 $('hud').classList.remove('quiet');e.quiet=false;
 View.change('game',s);e.hover=null;tab=1;Music.scene('day');
 if(!active(s))s.who=Story.next(s);
 setTool(s.hearts.length?'look':'bakery');
 save();if(s.celebrating)festival()
}
function townbar(){
 if(!s)return;
 const count=s.hearts.length;
 $('townbar').innerHTML='<div class="chip">'+btn('rename',ico('tower')+esc(s.name),'','街に名前をつける')+btn('stars',ico('star')+'<b>'+count+'</b><small>/ 18</small>','','星灯りの集め方')+icon('time',night?'moon':'sun','昼夜を切り替える ・ '+['自動','昼に固定','夜に固定'][s.manual])+'</div>'+
 btn('book',ico('book')+'住民手帳<span>'+cast.map((c,i)=>here(s,i)?face(i):'').join('')+'</span>'+(s.hearts.some(h=>!h.seen)?'<b class=badge>寄り道</b>':''),'booktab','住民の願いと、街に残した思い出');
 paint($('townbar'))
}
function update(){
 const q=active(s);
 e.follow=s.who;
 e.candidates=q?Town.check(s,q):[];
 const list=e.candidates;
 // 明示的に選んだ候補は、別の区画が条件を満たしても保持する。
 let current=list.find(a=>a.id===preferred);
 if(!current){preferred=null;current=list[0]}
 e.chosen=current?.id;e.showNear=!!q?.needs.some(n=>n.near?.includes(e.tool))||!!q&&e.tool==='pond';
 e.water=!!q?.needs.some(n=>n.water)&&q.place.includes(e.tool);
 e.road=q?.needs.find(n=>n.road)?.road;
 e.legal=!Town.allowed(s,e.hover,e.tool);
 e.focus=current;
 return current
}
function relevant(){
 const q=active(s);if(!q)return [];
 if(!e.focus)return q.place;
 return q.needs.flatMap((n,j)=>e.focus.counts[j]<n.count?(n.near||n.road&&['path']||[]):[])
}
function goal(){
 const c=cast[s.who],q=active(s),a=e.focus,node=$('request');
 if(fold){node.innerHTML=btn('fold',ico('star')+(q?q.title:'星祭り')+ico('down'),'goalFold');return}
 if(!q){
  node.innerHTML='<div class="paper"><div class="reqtop">星灯りの街'+icon('fold','minus','小さくする','fold')+'</div><div class="intro">'+face(s.hearts.at(-1)?.who||0,true)+'<b>'+esc(s.name)+'の星祭り</b></div><p class="speech">みんなの願いが灯ったね。これからも、好きなだけ街を育ててね。</p>'+btn('festival','もう一度、星祭りを開く','cta fulfill')+'</div>';paint(node);return
 }
 const row=(cmd,k,label,ok,end,tip)=>btn(cmd,(ok?ico('check'):k==='water'?ico('water'):item(k))+'<span>'+label+'</span><i>'+end+'</i>','need'+(ok?' met':''),tip);
 let rows=row('goal:0',q.place[0],q.place.map(k=>items[k].name).join('か')+(q.place.length===1&&q.place[0]==='tree'?'を植える':'を置く'),!!a,a?'':'＋',a?'星印の場所を見に行く':'押すと建築を選べます');
 q.needs.forEach((n,i)=>{
  let k=n.near?.[0]||(n.water?'water':'path');
  const count=a?.counts[i]||0;
  rows+=row('goal:'+(i+1),k,Story.need(n),count>=n.count,n.count>1?count+' / '+n.count:count?'':'＋',n.water?'川・海・泉に接する場所。押すと水辺を表示':n.road?'小道を1マス以上、辺と辺でつなぎます。橋も使えます':'主役の周り8マス。'+names(n.near)+' から選べます')
 });
 const left=e.candidates.length;
 const more=left>1?btn('cycle','候補 '+(e.candidates.indexOf(a)+1)+'/'+left+' ›'):(a?btn('locate','星印を見る'):'');
 node.innerHTML='<div class="paper"><div class="reqtop"><span>'+ico('star')+'いまの願い &nbsp; '+(phase(s,s.who)+1)+' / 3</span>'+icon('fold','minus','小さくする','fold')+'</div>'+
 btn('person:'+s.who,face(s.who,a?.left===0)+'<div><small style="color:'+c.color+'">'+c.job+'・'+c.name+'</small><b>'+q.title+'</b></div>','intro')+
 '<p class="speech">'+q.speech+'</p><div class="needs">'+rows+'</div>'+
 '<div class="reqfoot"><span>'+(a?.left===0?'願いがかないました！':!a?'項目を押すと建築を選べます':q.needs.some(n=>n.near)?'「周り」は星印を囲む8マス':'小道は辺どうしをつなごう')+'</span>'+more+'</div>'+
 (a?.left===0?btn('fulfill',ico('star')+c.name+'をここに呼ぶ','cta fulfill'):'')+'</div>';
 paint(node)
}
function dock(){
 const list=relevant(),tabs=catalog.map((t,i)=>btn('tab:'+i,ico(['tree','home','tower','flag'][i])+t.name+(list.some(k=>items[k].tab===i)?'<i class="dot"></i>':''),'tab'+(tab===i?' on':''))).join('');
 const buttons=catalog[tab].items.map(([k,label,at,hint])=>{
  const open=s.hearts.length>=at;
  return btn(open?'tool:'+k:'lock:'+k,(open?item(k,styles[k]||0):ico('lock'))+label+(open?list.includes(k)?ico('star','suggest'):'':'<small>'+ico('star')+at+'</small>'),'slot'+(e.tool===k?' on':'')+(open?'':' lock'),open?hint:label+' ・ 星灯りを'+at+'個集めると使えます')
 }).join('');
 $('dock').innerHTML='<div class="edit">'+btn('look',ico('cursor')+'見回す',''+(e.tool==='look'?'on':''),'人や建物をクリック ・ ドラッグで移動')+'</div>'+
 '<div class="tray"><div class="tabrow">'+tabs+(items[e.tool]&&!moving?'<button id="palette" data-do="palette" data-tip="選択中の色や形を変えます（R）"><i></i>変える '+(e.style+1)+'/3</button>':'')+'</div>'+buttons+'</div>'+
 '<div class="edit">'+btn('erase',ico('erase')+'消す',e.tool==='erase'?'on':'','区画を空ける')+btn('undo',ico('undo')+'戻す','','直前の編集を戻す（Ctrl+Z）')+'</div>';
 $('dock').querySelector('[data-do=undo]').disabled=!history.length;paint($('dock'))
}
function advice(){
 const q=active(s),c=e.focus,k=e.tool;
 let a='';
 if(moving!=null)a='<b>'+items[k].name+'を移す</b>　空いた区画を選ぶ　・　右クリックで中止';
 else if(k==='erase')a='区画の中心をクリックで消す　・　右クリックで終了';
 else if(c?.left===0)a='<b>星印の場所に招待できます</b>　願いの欄から呼んでみよう';
 else if(k==='look')a=ride!=null?'<b>'+cast[ride].name+'を見守っています</b>　ドラッグで解除':!s.hearts.length?'下の建築帳か、願いの項目から選んでね':'';
 else if(q&&e.road&&(k==='path'||k==='bridge'))a='<b>'+names(q.place)+' → '+names(e.road)+'</b>　光る辺から小道をつなぐ ・ 川には橋';
 else if(q&&e.water&&q.place.includes(k))a='<b>水辺</b>　水に接した、光る草地に置こう';
 else if(!s.hearts.length&&k==='bakery'&&!c)a='<b>パン屋</b>　好きな草地をクリックして建てよう';
 else if(k==='flower'&&!s.hearts.length&&c)a='<b>花壇</b>　パン屋の周りの光るマスをクリック';
 else a='<b>'+items[k].name+'</b>　'+(brush(k)?'ドラッグで連続配置':'クリックで配置')+'　・　右クリックで終了';
 $('advice').innerHTML=a
}
function redraw(){
 update();townbar();goal();dock();advice();inspect();
 world.className=e.tool==='look'?'':'building'
}
function setTool(k,fromMove=false){
 if(!fromMove)moving=null;
 world.style.cursor='';nametag.hidden=true;e.tool=k;e.style=styles[k]||0;e.hover=null;ride=null;detail=null;
 if(items[k])tab=items[k].tab;
 redraw()
}
const brush=k=>['path','flower','wheat','fence','erase','bridge'].includes(k);
function go(id,snap=false){
 const c=cells[id];ride=null;
 if(c)View.center(c.x+View.cam.w*.07,c.y+View.cam.h*.06,snap)
}
function chooseGoal(idx){
 const q=active(s),c=e.focus,n=q.needs[idx-1];
 if(!idx&&c){go(c.id);return}
 if(n?.water){
  if(n&&c&&c.counts[idx-1]){go(c.id);return}
  if(c&&s.hearts.length>=11)setTool('pond');
  else setTool(q.place[0]);
  toast(e.tool==='pond'?'周りの空き地に泉を置けます':'海・川のそばに設置。見回す → 移す で引っ越せます');return
 }
 if(n&&c&&c.counts[idx-1]>=n.count){go(c.id);return}
 const kinds=idx===0?q.place:n.near||['path'];
 const j=kinds.indexOf(e.tool);
 setTool(kinds[(j+1)%kinds.length]);
 if(kinds.length>1)toast(names(kinds)+' から自由に選べます')
}
function snapshot(){return {plots:structuredClone(s.plots),ids:s.hearts.map(m=>m.place)}}
function remember(before){if(history.length>=64)history.shift();history.push(before)}
function place(id,gesture){
 const k=e.tool;
 if(k==='look')return;
 if(moving===id){setTool('look');return}
 if(gesture.tried.has(id))return;
 gesture.tried.add(id);
 const error=Town.allowed(s,id,k)||(moving!=null&&s.plots[id]?'空き地を選びましょう':'');
 if(error){if(gesture.tried.size===1)toast(error,1700);return}
 if(s.plots[id]?.k===k&&s.plots[id].s===e.style){if(gesture.tried.size===1)toast('同じものがあります。「変える」で色や形を変更できます');return}
 if(!gesture.edited){remember(snapshot());gesture.edited=true}
 if(moving!=null){
  delete s.plots[moving];
  for(const m of s.hearts)if(m.place===moving)m.place=id;
  View.redirect(moving,id)
  if(preferred===moving)preferred=id;
 }
 Town.put(s,id,k,e.style);View.build(id,brush(k));
 Music.fx(k==='erase'?'undo':brush(k)?'paint':'build');
 const done=e.focus?.left===0;
 const q=active(s);
 if(q?.place.includes(k)){
  const supporting=e.focus&&q.needs.some(n=>n.near?.includes(k))&&cells[e.focus.id].near.includes(id);
  if(!supporting)preferred=id
 }
 update();
 if(!done&&e.focus?.left===0){
  Music.fx('ready');fold=false;
  if(!s.hearts.length)setTool('look')
 }else if(!s.hearts.length&&k==='bakery'&&e.focus)setTool('flower');
 if(moving!=null)setTool('look');
 goal();dock();advice();save()
}
function undo(){
 if(moving!=null)return setTool('look');
 const p=history.pop();
 if(!p){toast('願いをかなえた後の編集を戻せます');return}
 s.plots=p.plots;
 s.hearts.forEach((h,i)=>{
  if(h.place!==p.ids[i])View.redirect(h.place,p.ids[i]);
  h.place=p.ids[i]
 });
 detail=null;preferred=null;
 Music.fx('undo');save();redraw()
}
function inspect(){
 const node=$('inspect');node.innerHTML='';
 if(detail==null||e.tool!=='look')return;
 const {id,who}=detail;
 if(who!=null){
  const c=cast[who],f=View.folk[who],h=s.hearts.find(m=>m.who===who&&m.place===f.last);
  const desc=f.act==='walk'?'街を散歩している':h?c.wishes[h.chapter].doing:f.last===root?'星の樹の下でひと休み':(items[s.plots[f.last]?.k]?.name||'丘')+'で過ごしている';
  node.innerHTML='<div class="paper mini">'+icon('dismiss','close','閉じる','close')+'<div class="intro">'+face(who,true)+'<div><small>'+c.job+'</small><b>'+c.name+'</b></div></div><p>'+desc+'</p>'+actions(btn('person:'+who,'手帳を開く','secondary'),btn('ride:'+who,'見守る','dark'))+'</div>'
 }else if(s.plots[id]){
  const k=s.plots[id].k,h=s.hearts.find(m=>m.place===id);
  const description=h?'<p>'+cast[h.who].name+'「'+cast[h.who].wishes[h.chapter].thanks+'」</p>':'<p>'+items[k].hint+'</p>';
  const extra=h?btn('memory:'+s.hearts.indexOf(h),'思い出','secondary'):btn('delete:'+id,'消す','danger');
  node.innerHTML='<div class="paper mini">'+icon('dismiss','close','閉じる','close')+'<small>'+(h?items[k].name+'・'+cast[h.who].name+'との思い出':'街の風景')+'</small><b>'+esc(h?.name||items[k].name)+'</b>'+description+actions(btn('move:'+id,'移す','dark'),btn('recolor:'+id,'変える','secondary'),extra)+(h?btn('meet:'+s.hearts.indexOf(h),cast[Visits(h)[0]].name+'と寄り道する','cta gather'):'')+'</div>'
 }
 paint(node)
}
function show(type,html,wide=false,soft=false,locked=false){
 clearKeys();$('hud').inert=true;$('title').inert=true;
 modal=type;e.freeze=!soft;nametag.hidden=true;$('toast').hidden=true;
 $('tooltip').hidden=true;
 $('overlay').hidden=false;$('overlay').className=soft?'soft':'';
 $('modal').className='paper'+(wide?' wide':'');
 $('modal').innerHTML=(locked?'':closeBtn)+html;$('modal').scrollTop=0;
 if(soft)$('hud').classList.add('quiet');
 paint($('modal'))
}
function hide(){
 $('hud').inert=false;$('title').inert=false;
 modal='';e.freeze=false;
 $('overlay').hidden=true;$('modal').innerHTML='';
 $('hud').classList.toggle('quiet',e.quiet);
}
function close(){
 if(modal==='chat')return endChat();
 if(modal==='arrival')return accept();
 if(modal==='ending')return after();
 hide()
}
function help(){
 show('help','<h2>この島での暮らし方</h2>'+
 '<h3>願いを聞いて、街をつくろう</h3><p>右の願いの項目を押すか、下の建築帳で選び、草地をクリック。建築は無料。自生している木の上にも置けます。R キーで色や姿を変えられます。</p>'+
 '<h3>星印を目印に</h3><p>「周り」は主役の区画を囲む8マス。周りの木には自生木も含みます。海・川・泉に接すると水辺です。小道は建物の辺から辺へ、1マス以上つなげます。角だけではつながりません。川には橋を置きましょう。</p>'+
 '<h3>みんなの思い出を残そう</h3><p>条件が揃ったら右のボタンで住民を招きます。思い出の場所はほかの願いの主役にはできません。「住民手帳」では別の願いを選んだり、ふたりの寄り道を見たりできます。星灯りを18個集めると、街はお祭りに。</p>'+
 '<div class="gift">移動　ドラッグ・方向キー・WASD ／ 拡大縮小　ホイール<br>連続で小道を敷く　左ドラッグ ／ 視点移動　右ドラッグ<br>建築をやめる　右クリック・Esc ／ 戻す　Ctrl + Z<br>人・場所を調べる　見回す → クリック ／ 鑑賞　H</div>'+actions(btn(s?'menu':'close',s?'メニューへ':'閉じる','dark')),true)
}
function meet(j){
 const m=s.hearts[j],scene=Visits(m),v=View.cam;
 if(!chat){
  setTool('look');
  chat={j,step:0,zoom:v.zoom};
  View.visit(m.place,m.who,scene[0]);
  v.zoom=Math.max(v.zoom,1.43);View.resize();
  const c=cells[m.place];View.center(c.x,c.y+v.h*.09,true)
 }
 const index=chat.step,who=index===1?m.who:scene[0];
 Music.fx('talk');
 show('chat','<div class="lineside"><div class="'+(index===1?'':'dim')+'">'+face(m.who,index>0)+'</div><div><small>'+esc(m.name)+' ・ '+scene[1]+'</small><h3>'+cast[who].name+'</h3><p>'+scene[index+2]+'</p></div><div class="right '+(index===1?'dim':'')+'">'+face(scene[0],index===2)+'</div></div><div class="dialogue"><small>ふたりの寄り道　'+(index+1)+' / 3</small>'+btn('line',index<2?'次へ '+ico('arrow'):'街に戻る','cta')+'</div>',true,true);
 $('overlay').className='scene';$('modal').classList.add('scene');
 if(index===2&&!m.seen){
  m.seen=true;save();Music.fx('ready');View.build(m.place)
 }
}
function endChat(){
 View.cam.zoom=chat.zoom;View.resize();View.leave();chat=null;hide();redraw()
}
function menu(){
 save();
 show('menu','<h2>'+esc(s.name)+'の街</h2><div class="stack">'+
 btn('close','街に戻る','dark')+btn('help','遊び方と操作','secondary')+
 btn('stars','街の育て方','secondary')+btn('rename','街の名前を変える','secondary')+
 btn('time','昼夜の切り替え　・　'+['自動','昼に固定','夜に固定'][s.manual],'secondary')+
 btn('title','タイトルへ戻る','secondary')+'</div><div class="gift">'+(unsaved?'この端末では記録を保存できません':'このブラウザに自動保存済み')+'</div>')
}
function stars(){
 const n=s.hearts.length,at=Object.values(items).filter(x=>x.at>n).sort((a,b)=>a.at-b.at);
 show('stars','<h2>星の樹に灯る願い</h2><p>遠くの灯台が消え、旅人が寄らなくなった島。あなたは、この樹の灯守です。住民の願いをひとつかなえると、街に星灯りがひとつ。</p><p>6人の願いがすべて灯れば、島じゅうの光を空に届ける星祭りを開けます。</p><div class="gift">'+ico('star')+' '+n+' / 18　・　住民 '+cast.filter((_,i)=>here(s,i)).length+'人</div>'+
 (at.length?'<p>次の贈り物　星灯り '+at[0].at+' 個<br>'+at.filter(x=>x.at===at[0].at).map(x=>x.name).join('、')+'</p>':'')+
 actions(btn('book','住民手帳','secondary'),btn(n===18?'festival':'close',n===18?'星祭りを開く':'街に戻る','dark')))
}
function rename(){
 show('rename','<h2>街の名前</h2><label>街の名<input id="newname" value="'+esc(s.name)+'" maxlength="10" autocomplete="off"></label>'+actions(btn('named','この名前にする','cta')));
 $('newname').select()
}
function book(){
 const rows=cast.map((c,i)=>{
  const count=phase(s,i),q=active(s,i),r=here(s,i);
  const fresh=s.hearts.some(h=>h.who===i&&!h.seen);
  const text=q?'願い「'+q.title+'」':count===3?'思い出が3つあります':'星灯り '+c.wishes[count].at+' 個で'+(r?'次の願い':'やって来ます');
  return '<button class="member '+(s.who===i?'sel':'')+'" '+(r?'data-do="person:'+i+'"':'disabled')+'>'+(r?face(i,count===3):ico('lock'))+'<div><b>'+(r?c.name+'　'+count+' / 3'+(fresh?'<span class=badge>寄り道</span>':''):'まだ見ぬ住民')+'</b><small>'+text+'</small></div></button>'
 }).join('');
 show('book','<h2>住民手帳</h2><div class="pages">'+rows+'</div><div class="gift">顔 → 大切な場所を押して、ふたりの寄り道を見届けよう。</div>'+actions(btn('close','街に戻る','dark')),true)
}
function person(i){
 const p=cast[i],q=active(s,i),count=phase(s,i);
 const rows=s.hearts.map((m,j)=>{
  if(m.who!==i)return '';
  const w=p.wishes[m.chapter];
  return btn('memory:'+j,item(s.plots[m.place].k,s.plots[m.place].s)+'<div><small>'+w.title+'</small><b>'+esc(m.name)+'</b>'+w.doing+(m.seen?'':'<span class=badge>寄り道</span>')+'</div>'+ico('arrow'),'member')
 }).join('');
 show('person','<div class="quote">'+face(i,count===3)+'<div><small>'+p.job+'</small><h3>'+p.name+'</h3><p>'+(q?q.speech:count===3?p.wishes[2].thought:'星灯りが '+p.wishes[count].at+' 個になると、新しい願いが生まれます。')+'</p></div></div>'+
 (q?actions(btn('follow:'+i,ico('star')+'「'+q.title+'」を手伝う','cta')):'')+'<div class="gift">大切な場所　'+count+' / 3</div><div class="memories">'+rows+'</div>'+
 actions(btn('book','手帳に戻る','secondary'),btn('ride:'+i,p.name+'を見守る','dark')),true)
}
function memory(j){
 const m=s.hearts[j],p=cast[m.who],q=p.wishes[m.chapter];
 show('memory','<h2>'+esc(m.name)+'</h2><div class="quote">'+face(m.who,true)+'<div><small>'+p.name+' ・ '+q.title+'</small><p>'+q.thanks+'</p></div></div><div class="gift">'+p.name+'が'+q.doing+'</div>'+actions(btn('person:'+m.who,'戻る','secondary'),btn('visit:'+j,'ここへ行く','dark'),btn('meet:'+j,cast[Visits(m)[0]].name+'と寄り道'+(m.seen?'（再会）':''),'cta')),true)
}
function fulfill(){
 const q=active(s),a=e.focus,i=s.who,chapter=phase(s,i);
 if(!q||!a||a.left)return;
 const n=s.hearts.length+1;
 history=[];preferred=null;
 const m={who:i,chapter,place:a.id,name:q.name};s.hearts.push(m);
 pending={m,newcomer:cast.findIndex(p=>p.wishes[0].at===n)};
 if(pending.newcomer>=0)View.join(pending.newcomer,true);
 if(n===18)s.celebrating=true;
 Music.fx('wish');if(pending.newcomer>=0)Music.fx('arrival');
 s.who=Story.next(s);save();detail=null;ride=null;moving=null;world.className='';e.tool='look';e.chosen=null;
 View.center(cells[a.id].x,cells[a.id].y+View.cam.h*.17);View.celebrate(a.id,i);
 const gift=Object.values(items).filter(x=>x.at===n).map(x=>x.name);
 const newFace=pending.newcomer>=0?cast[pending.newcomer].name+'が島に到着！　':'';
 show('arrival','<div class="quote">'+face(i,true)+'<div><small>'+cast[i].name+'　・　'+q.title+'</small><p>'+q.thanks+'</p></div></div><label>この場所の名前<input id="placename" value="'+q.name+'" maxlength="16" aria-label="この場所の名前" autocomplete="off"></label>'+
 '<div class="gift">'+ico('star')+' 星灯り '+n+' / 18　'+newFace+(gift.length?'<br>新しい建築　'+gift.join('・'):'')+'</div>'+
 actions(btn('accept',n===18?'星祭りを始める':pending.newcomer>=0?cast[pending.newcomer].name+'に会う':'手帳に残して街へ','cta')),true,true,true)
}
function accept(){
 const {m,newcomer}=pending;
 m.name=$('placename').value.trim()||m.name;pending=null;hide();
 if(newcomer>=0)s.who=newcomer;
 save();fold=false;setTool('look');
 if(s.celebrating)return festival();
 if(s.hearts.length===1)toast('住民手帳に思い出を記しました。パン屋を見回すと、ふたりの寄り道が見られます。',4200);
 if(newcomer>=0){
  const f=View.folk[newcomer];f.say='はじめまして！';f.until=lastClock+3.2;
  go(root)
 }
}
function festival(){
 hide();e.festival=true;s.celebrating=true;save();ride=null;detail=null;setTool('look');quiet(true);
 $('restore').innerHTML='星祭りの手紙を読む '+ico('arrow');
 View.cam.zoom=.88;View.resize();View.center(0,-28);View.party();
 Music.scene('festival');Music.fx('festival');endTime=lastClock+8;
 toast(s.name+'の星祭り',3000)
}
function finish(){
 endTime=0;const first=s.hearts[0],last=s.hearts.at(-1);
 show('ending','<h2>'+esc(s.name)+'に、星が降る夜</h2><div class="quote">'+face(0,true)+'<div><small>リコから灯守へ</small><p>「'+esc(first.name)+'」を覚えてる？　あれから「'+esc(last.name)+'」まで、こんなにたくさんの灯りがついたね。</p><p>今夜、沖をゆく船から返事の光が見えたよ。明日は早起きして、パンをひとつ多く焼かなくちゃ。</p></div></div><div class="gift">18の願いが、海を照らす光になりました。　終</div>'+
 actions(btn('after','この街で暮らし続ける','cta'),btn('endtitle','タイトルへ','secondary')),true,true,true)
}
function after(){
 e.festival=false;s.celebrating=false;save();endTime=0;hide();quiet(false);controls();Music.scene(night?'night':'day');fold=true;redraw()
}
function quiet(on){
 e.quiet=on;$('hud').classList.toggle('quiet',on);$('restore').hidden=!on;
 nametag.hidden=true;e.hover=null;if(on){moving=null;e.tool='look';world.className=''}else redraw()
}
function command(cmd){
 const [k,arg]=cmd.split(':'),j=Number(arg);
 $('tooltip').hidden=true;
 if(!['fulfill','accept','sound','close','ride','person','look','festival','undo','endtitle'].includes(k))Music.fx('select');
 switch(k){
  case 'sound':muted=!muted;Music.mute(muted);try{localStorage.setItem(soundKey,+muted)}catch{}controls();return;
  case 'new':
   if(saveState)show('new','<h2>新しい街をつくる</h2><p>保存された「'+esc(saveState.name)+'」と住民手帳を上書きして、新しく始めますか？</p>'+actions(btn('close','戻る','secondary'),btn('reset','新しく始める','danger')));
   else start(false);return;
  case 'reset':start(false);return;
  case 'continue':start(true);return;
  case 'title':title();return;
  case 'meet':meet(j);return;
  case 'line':if(chat.step===2)endChat();else{chat.step++;meet(chat.j)}return;
  case 'menu':menu();return;
  case 'help':help();return;
  case 'close':close();return;
  case 'book':book();return;
  case 'person':Music.fx('talk');person(j);return;
  case 'memory':memory(j);return;
  case 'rename':rename();return;
  case 'named':s.name=$('newname').value.trim()||s.name;save();hide();townbar();return;
  case 'stars':stars();return;
  case 'time':s.manual=(s.manual+2)%3;save();townbar();if(modal==='menu')menu();else toast(['昼夜を自動で巡らせます','昼に固定しました','夜に固定しました'][s.manual]);return;
  case 'follow':hide();s.who=j;preferred=null;fold=false;setTool('look');save();if(e.focus)go(e.focus.id);return;
  case 'ride':hide();setTool('look');ride=j;advice();return;
  case 'visit':hide();setTool('look');go(s.hearts[j].place);detail={id:s.hearts[j].place};inspect();return;
  case 'dismiss':detail=null;inspect();return;
  case 'move':moving=j;setTool(s.plots[j].k,true);e.style=s.plots[j].s;return;
  case 'recolor':remember(snapshot());s.plots[j].s=(s.plots[j].s+1)%3;View.build(j);save();redraw();return;
  case 'delete':remember(snapshot());delete s.plots[j];View.build(j,true);detail=null;save();redraw();return;
  case 'fold':fold=!fold;goal();return;
  case 'goal':chooseGoal(j);return;
  case 'cycle':preferred=e.candidates[(e.candidates.indexOf(e.focus)+1)%e.candidates.length].id;update();goal();dock();advice();go(e.chosen);return;
  case 'locate':go(e.chosen);return;
  case 'tab':tab=j;setTool('look');return;
  case 'tool':setTool(arg);return;
  case 'lock':toast(items[arg].name+'は星灯り '+items[arg].at+' 個で開放されます');return;
  case 'palette':if(items[e.tool]&&moving==null){styles[e.tool]=e.style=(e.style+1)%3;dock()}return;
  case 'erase':case 'look':setTool(k);return;
  case 'undo':undo();return;
  case 'center':View.cam.zoom=1;View.resize();ride=null;View.center(31,3);advice();return;
  case 'in':case 'out':View.zoom(k==='in'?1.19:1/1.19);return;
  case 'fulfill':fulfill();return;
  case 'accept':accept();return;
  case 'festival':festival();return;
  case 'quiet':if(e.festival)finish();else quiet(!e.quiet);return;
  case 'after':after();return;
  case 'endtitle':after();title();return
 }
}
/* クリックは離した瞬間に確定。塗る道具はひと筆を一回で元に戻せる。 */
let drag=null;
function clearKeys(){for(const k in pressed)delete pressed[k];drag=null}
function aim(x,y){
 e.hover=View.key(x,y);
 e.legal=!Town.allowed(s,e.hover,e.tool)&&!(moving!=null&&s.plots[e.hover])
}
function examine(x,y){
 const p=View.hit(x,y);
 if(p.id===root)return stars();
 if(p.who!=null)Music.fx('talk');
 if(s.plots[p.id]&&e.candidates.some(c=>c.id===p.id)){
  preferred=p.id;update();goal();dock();advice()
 }
 detail=p;inspect()
}
function stroke(d,id){
 const c=cells[id],prev=cells[d.prev];
 if(c&&prev&&['path','bridge'].includes(e.tool)){
  let {i,j}=prev;
  while(i!==c.i||j!==c.j){
   if(Math.abs(i-c.i)>=Math.abs(j-c.j))i+=Math.sign(c.i-i);
   else j+=Math.sign(c.j-j);
   place(Town.coord(i,j),d)
  }
 }else place(id,d);
 d.prev=id
}
world.addEventListener('pointerdown',ev=>{
 if(!s||modal||drag)return;
 nametag.hidden=true;
 const x=ev.clientX,y=ev.clientY;
 drag={button:ev.button,x,y,a:x,b:y,moved:false,tried:new Set(),paint:ev.button===0&&!e.quiet&&moving==null&&brush(e.tool)&&!pressed.Space};
 world.setPointerCapture(ev.pointerId);aim(x,y);
});
world.addEventListener('pointermove',ev=>{
 if(!s||modal)return;
 const x=ev.clientX,y=ev.clientY,d=drag;
 if(d){
  if(!d.moved&&Math.hypot(d.a-x,d.b-y)>5){
   d.moved=true;
   if(d.paint)stroke(d,View.key(d.a,d.b));
   else{world.className='drag';ride=null;advice()}
  }
  if(d.moved){
   if(d.paint)stroke(d,View.key(x,y));
   else View.pan(x-d.x,y-d.y);
   d.x=x;d.y=y
  }
 }
 aim(x,y);
 if(e.tool==='look'&&!d&&!e.quiet){
  const p=View.hit(x,y);
  world.style.cursor=p.who!=null||s.plots[p.id]?'pointer':'grab';
  const h=s.hearts.find(m=>m.place===p.id);
  const name=p.who!=null?cast[p.who].name:h?h.name+'　・　'+cast[h.who].name:items[s.plots[p.id]?.k]?.name;
  nametag.hidden=!name;
  if(name){nametag.textContent=name;nametag.style.left=Math.max(130,Math.min(innerWidth-130,x))+'px';nametag.style.top=Math.max(34,y-20)+'px'}
 }else{world.style.cursor='';nametag.hidden=true}
});
world.addEventListener('pointerup',ev=>{
 if(!drag||!s||modal){drag=null;return}
 const d=drag;drag=null;world.className=e.tool==='look'?'':'building';
 if(d.moved||e.quiet||d.button===1)return;
 if(d.button===2){setTool('look');return}
 const x=ev.clientX,y=ev.clientY;
 if(e.tool==='look')examine(x,y);
 else{aim(x,y);place(e.hover,d);e.hover=null}
});
world.addEventListener('pointercancel',()=>{drag=null});
world.addEventListener('pointerleave',()=>{e.hover=null;nametag.hidden=true});
world.addEventListener('contextmenu',ev=>ev.preventDefault());
world.addEventListener('wheel',ev=>{
 if(!s||modal)return;
 ev.preventDefault();View.zoom(ev.deltaY<0?1.1:1/1.1,ev.clientX,ev.clientY);aim(ev.clientX,ev.clientY)
},{passive:false});
document.addEventListener('pointerdown',()=>Music.start(),{once:true});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-do]');
 if(b&&!b.disabled){Music.start();command(b.dataset.do)}
 else if(ev.target===$('overlay')&&!['ending','arrival'].includes(modal))close()
});
document.addEventListener('pointerover',ev=>{
 const b=ev.target.closest('[data-tip]'),el=$('tooltip');
 if(!b||b.disabled){el.hidden=true;return}
 el.textContent=b.dataset.tip;el.hidden=false;
 const box=b.getBoundingClientRect();
 if(b.closest('#request')){
  el.style.left=Math.max(6,box.left-el.offsetWidth-26)+'px';el.style.top=box.top+'px';return
 }
 el.style.left=Math.round(Math.min(innerWidth-el.offsetWidth-8,Math.max(8,box.x+box.width/2-el.offsetWidth/2)))+'px';
 el.style.top=Math.round(box.top>el.offsetHeight+15?box.top-el.offsetHeight-7:box.bottom+7)+'px'
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){
  if(modal)close();
  else if(s){
   if(e.quiet)command('quiet');
   else if(detail||e.tool!=='look'||ride!=null)setTool('look');
   else menu()
  }
  return
 }
 if(modal){
  if(modal==='chat'&&!ev.repeat&&['Enter',' '].includes(ev.key)){ev.preventDefault();command('line');return}
  if(ev.key==='Enter'&&!ev.isComposing&&ev.target.tagName==='INPUT'){if(modal==='arrival')accept();if(modal==='rename')command('named')}
  return
 }
 if(!s)return;
 if(ev.code==='Space'&&ev.target.tagName!=='BUTTON')ev.preventDefault();
 pressed[ev.code]=true;
 if(ev.repeat)return;
 if(ev.code==='KeyH'&&!e.festival)command('quiet');
 if(e.quiet)return;
 if(ev.code==='KeyZ'&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault();undo()}
 if(ev.code==='KeyR')command('palette');
 if(/^Digit[1-4]$/.test(ev.code))command('tab:'+(Number(ev.code.slice(-1))-1))
});
document.addEventListener('keyup',ev=>{delete pressed[ev.code]});
addEventListener('blur',clearKeys);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearKeys();save()}});
for(let i=0;i<6;i++){
 const el=document.createElement('div');el.className='bubble';el.hidden=true;$('lines').append(el);bubbles.push(el)
}
const dust=document.createElement('div');dust.className='dust';
for(let i=0;i<42;i++){
 const b=document.createElement('i');b.style.cssText='left:'+(i*37%47)+'%;top:'+(i*71%100)+'%;animation-delay:-'+i*1.721+'s';dust.append(b)
}
$('title').prepend(dust);
load();Music.mute(muted);View.init(e);title()
})();
