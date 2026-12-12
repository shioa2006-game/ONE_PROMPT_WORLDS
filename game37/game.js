// 風渡りの王国
'use strict';
(()=>{
const R=Realm, $=id=>document.getElementById(id), icon=Icon, ctx=$('sky').getContext('2d');
const {work,types,people,letters,goods,names,lv,price,can}=R;
const key='opw37_wind_1';
let storage=true, mute=false;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{storage=false;return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{storage=false}}
function load(){
  const a=read(key);
  return a?.version===1&&a.lots&&a.stock&&a.rank>=1&&a.rank<=5?a:null;
}
let resume=load(),s=resume||R.fresh();
mute=!!read(key+'mute');Music.mute(mute);
function save(){resume=s;write(key,s)}
let mode='title',route=[],placing='',modal='',trip=null,birth=null,hover='',zoom=1,pan=[0,0],album=0,daylight=0;
let width,height,scale,clock=0,cam={},tick=0,drag=null,notice,die=0,lastViewMove=0,paid=null;
const demo=R.fresh();
demo.rank=5;
types.forEach((k,i)=>demo.lots[k]=[[4,5,8,6,9,1,11,7,0,3,2,10][i],i%2+2]);
function frameState(){
  if(mode==='title')return demo;
  if(mode==='view'&&album!==s.rank){
    if(album===0)return R.fresh();
    const a=s.history[album-1];return {...R.fresh(),...a,done:Array(a.completed||0)};
  }
  return s;
}
function camera(){
  if(mode==='title')return {x:width*.401,y:height*.312,z:Math.min(width/1280,height/690)};
  if(mode==='view'||mode==='end')return {x:width/4+pan[0],y:height*.23+pan[1],z:Math.min(width/1140,height/780)*zoom};
  return {x:Math.round((width-315)/4),y:Math.round(height/4-3),z:Math.min((width-342)/1000,(height-222)/529)};
}
function layout(){
  scale=Math.min(innerWidth/1360,innerHeight/788);
  width=Math.round(innerWidth/scale);height=Math.round(innerHeight/scale);
  Object.assign($('ui').style,{width:width+'px',height:height+'px',transform:'scale('+scale+')'});
  $('sky').width=Math.round(width/2);$('sky').height=Math.round(height/2);
  cam=camera();if(mode==='play')places();
  hideTip();
}
const pos=([x,y])=>[2*Math.round(cam.x+x*cam.z),2*Math.round(cam.y+y*cam.z)];
const point=k=>pos(k==='hall'?Land.bell:Land.plots[s.lots[k][0]]);
function fill(id,html) {
  const el=$(id);el.innerHTML=html;
  for(const tag of el.querySelectorAll('[data-face]'))tag.appendChild(face(tag.dataset.face));
  for(const tag of el.querySelectorAll('canvas[data-art]'))Buildings.draw(tag.getContext('2d'),tag.dataset.art,tag.width/2,tag.height-6,Number(tag.dataset.lv),1,1);
}
const art=(k,n=1)=>'<canvas width="64" height="60" class="art" data-art="'+k+'" data-lv="'+n+'"></canvas>';
const portrait=(i)=>'<span class="portrait" data-face="'+i+'"></span>';
const btn=(action,text,cls='',desc='',off=false)=>'<button class="'+cls+'" data-do="'+action+'" '+(desc?'title="'+desc+'" aria-label="'+desc+'"':'')+(off?' disabled':'')+'>'+text+'</button>';
const round=(a,ic,title)=>btn(a,icon(ic),'round dark',title);
const nums=(a,cost=false,plus=false)=>'<span class="nums">'+a.map((n,i)=>n?'<span class="num '+(cost&&s.stock[i]<n?'short':'')+'" title="'+goods[i]+(cost?'　所持 '+s.stock[i]:'')+'">'+icon(i)+(plus?'+':'')+n+'</span>':'').join('')+'</span>';
const short=a=>a.map((n,i)=>n>s.stock[i]?goods[i]+' '+(n-s.stock[i]):'').filter(Boolean).join('・');
function toast(text,time=2300){
  clearTimeout(notice);
  $('toast').innerHTML=text;$('toast').className='show dark';notice=setTimeout(()=>$('toast').className='',time);
}
function pop(x,y,v,color=''){
  const b=document.createElement('div');b.className='pop '+color;b.innerHTML=v;
  b.style.left=x+'px';b.style.top=y+'px';$('effects').appendChild(b);
  setTimeout(()=>b.remove(),1480);
}
function burst(k,n=15){
  const [x,y]=point(k);
  for(let i=0;i<n;i++){
    const b=document.createElement('i');b.className='spark';
    b.style.cssText='left:'+x+'px;top:'+(y-22)+'px;--x:'+(Math.cos(6.283*i/n)*(55+Math.random()*66))+'px;--y:'+(-38+Math.sin(6.283*i/n)*(35+Math.random()*70))+'px;background:'+['#fff39d','#fb9950','#fff','#91ffcb'][i%4];
    $('effects').appendChild(b);setTimeout(()=>b.remove(),1000);
  }
}
function sound(id,n=0){Music.play(id,n)}
function controls(){
  fill('controls',(mode==='play'?round('view','view','島を眺める（V）'):'')+round('sound',mute?'off':'sound',mute?'音を出す':'音を消す')+(mode==='play'?round('menu','menu','メニュー（Esc）'):round('help','book','遊び方')));
  $('controls').hidden=mode==='view'||mode==='end';
}
const emblem='<svg class="emblem" viewBox="0 0 256 74" fill="#fff8ca" stroke="#453952" stroke-width="2" stroke-linejoin="round"><defs><g id="wing"><path d="M103 39C78 11 50 39 4 10Q32 35 49 34L29 34Q50 49 67 43L48 48Q62 56 85 48L68 57Q88 60 105 47Z"/><path d="M100 42C80 26 61 46 29 24" fill="none" stroke="#cc9855"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(256) scale(-1 1)"/><path d="M128 1 139 25 157 15 148 45 128 71 108 45 99 15 117 25Z" fill="#ffca53"/><path d="M128 15 142 41 128 60 114 41Z" fill="#22858c"/><path d="M128 23 132 38 138 41 132 44 128 54 124 44 118 41 124 38Z" stroke="none"/></svg>';
function title(){
  fill('title','<div class="name">'+emblem+'<h1>風渡り<span>の</span>王国</h1><div class="en">WINDBORNE KINGDOM</div><div class="starts">'+btn(resume?'continue':'new',icon(resume?'flag':'mail')+(resume?'つづきから':'はじめる')+icon('arrow'),'primary big')+
  (resume?btn('reset','はじめから','link'):'')+'</div></div><div class="series">ONE PROMPT WORLDS　<span>37</span></div>');
}
function show(which){
  mode=which;cam=camera();hideTip();close();
  for(const [id,key] of [['title','title'],['game','play'],['sight','view'],['ending','end']])$(id).hidden=mode!==key;
  $('effects').innerHTML='';$('toast').className='';
  controls();
  if(mode==='title'){title();Music.stage(0)}
  if(mode==='play'){ui();Music.stage(s.rank)}
  if(mode==='view')sight();
  if(mode==='end')ending();
}
function start(fresh){
  if(fresh){s=R.fresh();save()}
  else s=resume;
  route=[];placing='';trip=null;birth=null;daylight=0;paid=null;
  show('play');sound('go');
  if(!storage)toast('保存できない環境です。この画面を閉じるまで遊べます。',5300);
}
function header(){
  const fest=s.day%5===0, produced=['麦畑・風車パン屋など','木こり小屋・職人工房など','風車パン屋・職人工房・青空市場など','空中庭園・星見の塔など'];
  fill('status',btn('rank','<span class="badge">'+icon('crown')+'</span><span>'+names[s.rank]+'<small>'+icon('people')+'住民 '+R.population(s)+'人</small></span>','domain dark')+
    '<div class="time dark">'+(fest?'祝祭　':'第 ')+s.day+' 日'+(fest?'':'目')+'</div>'+
    '<div class="stock dark">'+goods.map((n,i)=>'<div title="'+n+'は'+produced[i]+'で獲得">'+icon(i)+'<span>'+n+'</span><b>'+s.stock[i]+'</b><small></small></div>').join('')+'</div>');
}
function places(){
  const winds=R.wind(s),sel=R.plan(s,route);
  let html='';
  const plate=k=>{
    const [x,y]=point(k),b=k==='hall',i=route.indexOf(k),chosen=i>=0,wind=winds.includes(k),link=sel.stops[i]?.link;
    const name=b?(s.rank===5?'王城':'鐘の広場'):work[k][0];
    const follows=!b&&!chosen&&route.length<=s.rank&&work[k][4].some(t=>route.includes(t));
    const value='<span class="tag">'+(wind?'<i>'+icon('wind')+'</i>':'')+name+(lv(s,k)>1?'<b>'+['','','Ⅱ','Ⅲ'][lv(s,k)]+'</b>':'')+'</span>';
    html+='<button aria-label="'+name+'" style="left:'+x+'px;top:'+y+'px" data-lot="'+k+'" class="place '+(chosen?'chosen ':'')+(link?'combo ':'')+(wind?'wind ':'')+(follows?'follows ':'')+(b?'castle ':'')+'">'+
      (chosen?'<strong>'+ (i+1) +'</strong>':follows?'<span class="relay">連携</span>':'')+value+'</button>';
  };
  plate('hall');
  for(const k of Object.keys(s.lots))plate(k);
  if(placing){
    Land.plots.forEach((p,i)=>{
      if(Object.values(s.lots).some(l=>l[0]===i))return;
      const [x,y]=pos(p);
      html+='<button class="empty" data-do="place-'+i+'" style="left:'+x+'px;top:'+y+'px" aria-label="ここに建てる '+(i+1)+'">'+art(placing)+'<span>'+icon('plus')+'</span></button>';
    });
  }
  $('places').className=placing?'locating':trip?'busy':'';
  fill('places',html);
}
const rankTitle=()=>s.rank===5?'王国の記録':names[s.rank+1]+'へ';
function letterView(i){
  if(i<0)return '<div class="complete">'+icon('mail')+'<h3>すべての手紙に返信済み</h3>'+(s.ended?'みんなの新しい一日が始まります。':rankTitle()+'、島を育てよう。')+'</div>';
  const [,who,title,text,cost,,gift]=letters[i],a=R.check(s,i),soon=!a.ok&&R.check(s,i,route).ok;
  return '<div class="author">'+portrait(who)+'<div><small>'+people[who][1]+'の'+people[who][0]+' より</small><h3>'+title+'</h3></div></div>'+
   '<p class="message">'+text+'</p><div class="requirements">'+
   (a.desc?'<div class="condition '+(a.ok?'met':soon?'soon':'')+'">'+(a.ok?icon('tick'):soon?icon('bell'):icon('flag'))+'<span>'+a.desc+(soon&&i?'（出発で達成）':'')+'</span></div>':'')+
   (cost.some(Boolean)?'<div>渡す'+nums(cost,true)+'</div>':'')+'</div>'+
   '<div class="gift">お礼'+nums(gift)+' <span class="num">'+icon('people')+'+3</span></div>'+
   (a.ready?btn('deliver','手紙に応える'+icon('arrow'),'wide green','',!!trip):'<div class="passive wide">'+(soon?'画面下の鐘を鳴らそう':i===0&&route.length?'あと1軒 選ぼう':!a.ok?'条件を満たそう':'品物を集めよう')+'</div>');
}
function side(){
  const ids=R.open(s);
  if(!ids.includes(s.active))s.active=ids[0]??-1;
  const i=s.active,ready=ids.filter(n=>R.check(s,n).ready).length;
  const [a,b,c]=R.need[s.rank]||[];
  const ok=R.levelReady(s);
  const help=R.types.some(k=>!lv(s,k)&&R.available(s,k)&&can(s,price(s,k)));
  const letter='<article class="letter paper"><div class="letterhead">'+icon('mail')+'手紙'+(ready?'<em>返信可 '+ready+'</em>':'')+btn('inbox','一覧 '+ids.length+icon('arrow'),'mini')+'</div>'+
    letterView(i)+'</article>';
  const goal=btn('rank','<span class="target">'+icon('crown')+rankTitle()+icon('arrow')+'</span>'+
    (s.ended?'<span>手紙 '+s.done.length+' / '+letters.length+' 通</span>':ok?'<span class="shine">発展の準備が整いました</span>':
      '<span class="goalrow"><span class="'+(s.done.length>=a?'yes':'')+'">返信 '+s.done.length+'/'+a+'</span><span class="'+(R.count(s)>=b?'yes':'')+'">仕事場 '+R.count(s)+'/'+b+'</span></span>'+nums(c,true)),'goal dark '+(ok?'ready':''));
  fill('side',letter+goal+btn('build',icon('hammer')+'建設・増築'+(help?'<em>建設可</em>':'')+icon('arrow'),'primary construction'));
}
function rounds(){
  const forecast=R.plan(s,route);
  const gain=route.length?forecast.total:paid;
  document.querySelectorAll('.stock small').forEach((tag,i)=>{
    tag.hidden=!gain?.[i]||placing;
    tag.textContent=gain?.[i]?'+'+gain[i]:'';
    tag.className=route.length?'':'collected';
  });
  if(placing){
    fill('rounds','<div class="tray choose dark">'+art(placing)+'<div><b>'+work[placing][0]+'を建設</b><br>島の「＋」を選んでください</div>'+nums(price(s,placing))+btn('cancel','やめる','sub')+'</div>');
    return;
  }
  const p=forecast,full=route.length===s.rank+1;
  let slots='';
  for(let i=0;i<=s.rank;i++){
    const k=route[i],l=p.stops[i]?.link;
    slots+=btn('slot-'+i,k?art(k,lv(s,k))+'<span>'+(i+1)+'</span>':(i+1),'slot '+(l?'linked':''),k?work[k][0]+'を外す':'',!k||!!trip);
  }
  let hint=route.length? (s.day===1&&!full?'あと1軒　'+(route[0]==='wood'?'麦畑':'木こり小屋')+'を選ぼう':p.combos?'連携 × '+p.combos:'収穫予想'):s.day===1?'麦畑と木こり小屋をクリック':'巡る仕事場を順にクリック';
  const detail=route.length?nums(p.total,false,true):s.day===1?'順番はどちらからでも大丈夫':(s.day%5===0?'祝祭日は全仕事場で収穫＋1':icon('wind')+' 追い風で収穫＋2');
  fill('rounds','<div class="tray dark"><div class="slots">'+slots+'</div><div class="summary"><b>'+(trip?'巡回中…':hint)+'</b><small>'+detail+'</small></div>'+
   '<div class="routebuttons">'+btn('repeat',icon('repeat')+'前回','tiny','前回の道順にする（R）',!s.last.length||!!trip)+
   btn('undo',icon('back')+'戻す','tiny','一つ戻す（Backspace）',!route.length||!!trip)+'</div>'+
   btn('go',icon('bell')+'<span>鐘を鳴らす<small>'+ (trip?'配達中':route.length+' / '+(s.rank+1)+' 軒で出発')+'</small></span>','primary go '+(full?'full':''),'巡回に出発（Space）',!route.length||!!trip||s.day===1&&!full)+'</div>');
}
function ui(){
  header();places();side();rounds();
}
function tip(k){
  if(mode!=='play'||trip||modal||placing)return;
  hover=k;
  let html='';
  if(k==='hall'){
    html='<b>'+names[s.rank]+'</b><div>'+rankTitle()+'　クリックで詳細</div>';
  }else{
    const i=route.indexOf(k),next=i<0?route.concat(k):route;
    const stop=R.plan(s,next).stops[i<0?route.length:i],from=work[k][4];
    html='<b>'+work[k][0]+'　Lv.'+lv(s,k)+'</b><div class="earn">収穫計 '+nums(stop.items,false,true)+'</div>'+
    (from.length?'<div class="linkhint">'+(stop.link?'うち '+work[stop.link][0]+' と連携 ':from.map(f=>work[f][0]).join(' か ')+' を先に巡ると')+nums(work[k][5],false,true)+'</div>':'')+
    (stop.wind?'<div>追い風の分 各＋2 込み</div>':'')+'<small>'+(i>=0?'もう一度選ぶと外す':route.length>s.rank?'満員です。選んだ建物で解除':'クリックで巡回先に追加')+(s.rank>1?'　右クリックで増築':'')+'</small>';
  }
  fill('tip',html);
  let [x,y]=point(k),el=$('tip');el.hidden=false;
  const h=el.offsetHeight,w=el.offsetWidth;
  el.style.left=Math.max(10,Math.min(width-w-316,x-w/2))+'px';el.style.top=(y-h-115<84?y+58:y-h-115)+'px';
}
function hideTip(){hover='';$('tip').hidden=true}


function open(kind,name,html,wide=false){
  hideTip();modal=kind;drag=null;$('toast').className='';
  $('dialog').className='paper dialog '+(wide?'broad':'');
  fill('dialog','<div class="heading"><h2>'+name+'</h2>'+btn('close',icon('cross'),'x','閉じる')+'</div>'+html);
  $('shade').hidden=false;$('dialog').scrollTop=0;
}
function close(){modal='';$('shade').hidden=true}
function help(){
  open('help','島の育て方','<div class="guide">'+[
    ['bell','仕事場を選んで鐘を鳴らす','島の仕事場をクリックして一日の道順を作ります。2日目からは少ない軒数でも出発できます。何日かかっても大丈夫。'],
    ['wind','順番を工夫して収穫を増やす','麦畑の後に風車パン屋を巡ると連携。途中に別の建物が入っても有効です。建物にカーソルを合わせて確認しましょう。追い風の印は各産物＋2、5日ごとの祝祭は各＋1です。'],
    ['mail','住民の手紙に応える','「一覧」から選べます。巡回の条件は一度満たせば記録されます。「手紙に応える」で品物を渡し、新しい住民を迎えましょう。'],
    ['hammer','仕事場を増やす','「建設・増築」で建物を選び、好きな空き地に建てます。場所は収穫に影響しません。増築で各産物＋1。金貨は風車パン屋か職人工房、星晶は空中庭園から手に入ります。'],
    ['crown','鐘の広場から王国へ','返信数・仕事場・資源をそろえ、発展させましょう。島を眺める画面で創村の頃を振り返れます。']
  ].map(([ic,a,b])=>'<div>'+icon(ic)+'<div><h3>'+a+'</h3>'+b+'</div></div>').join('')+'</div><p class="fine">Space　出発　 /　R　前回の道順　 /　Backspace　戻す<br>右クリック　増築　 /　V　眺める　 /　Esc　閉じる</p>'+btn('close','わかった','green wide'));
}
function menu(){
  open('menu','旅の手帳','<div class="menu">'+btn('close','島に戻る','green')+btn('help','遊び方')+btn('view','島を眺める・成長の記録')+btn('title','タイトルに戻る')+btn('reset','はじめから遊ぶ')+'</div><p class="fine">'+(storage?'巡回・建設などのたびに自動で保存します。':'ブラウザで保存が制限されています。')+'</p>');
}
function archive(){
  open('archive','島からの便り','<div class="tabs">'+btn('inbox','届いた手紙')+btn('archive','返信のあとで','active')+'</div><div class="memories">'+
    (s.done.slice().reverse().map(i=>'<article>'+portrait(letters[i][1])+'<div><small>第 '+(s.dates?.[i]||'—')+' 日　'+people[letters[i][1]][0]+'　「'+letters[i][2]+'」</small>'+R.replies[i]+'</div></article>').join('')||'<p>手紙に応えるとその後の暮らしが記録されます。</p>')+'</div>');
}
function inbox(){
  open('inbox','届いた手紙　'+R.open(s).length+' 通','<div class="tabs">'+btn('inbox','届いた手紙','active')+btn('archive','返信のあとで')+'</div><p>選んだ手紙を島に表示します。順番は自由です。</p><div class="inbox">'+
    (R.open(s).map(i=>{
      const [,p,title,,cost]=letters[i],a=R.check(s,i);
      return btn('read-'+i,portrait(p)+'<span><b>'+title+'</b><small>'+people[p][0]+'　'+(a.ok?'':a.desc)+'</small></span>'+(a.ready?'<em>返信可</em>':nums(cost,true))+icon('arrow'),'row '+(s.active===i?'active':''));
    }).join('')||'<p>いま届いている手紙はありません。</p>')+'</div>');
}
function catalogue(upgrade=false){
  let list=types.filter(k=>upgrade?lv(s,k):!lv(s,k)&&work[k][1]<=s.rank+1);
  let html='<div class="tabs">'+btn('build','新しく建てる',upgrade?'':'active')+btn('up','増築する',upgrade?'active':'')+'</div>';
  html+='<p>'+(upgrade?'増築すると毎回の収穫が各＋1。最大 Lv.3 です。':'場所は自由です。収穫は巡回の順番で変わります。')+'</p>';
  html+='<div class="catalogue">'+list.map(k=>{
    const n=lv(s,k),cost=price(s,k),locked=n>=s.rank||!R.available(s,k),max=n>=3;
    const [name,t,,items,from,extra]=work[k];
    const lock=max?'最大レベル':locked?names[Math.max(n+1,t)]+'で解放':'';
    return btn('inspect-'+k,art(k,Math.min(3,n+1))+'<div><h3>'+name+(n?' Lv.'+Math.min(3,n+1):'')+'</h3>'+
      '<small>収穫 '+nums(items.map(x=>x?x+Math.min(2,n):0))+'</small>'+
      (lock?'<span class="lock">'+lock+'</span>':'<small>費用 '+nums(cost,true)+'</small>')+'</div>','card '+(lock?'locked':''),'',max);
  }).join('')+'</div>';
  if(!list.length)html+='<p>すべての仕事場が建ちました。</p>';
  open('catalogue','建設・増築',html,true);
}
function inspect(k){
  const n=lv(s,k),cost=price(s,k),locked=n>=s.rank||!R.available(s,k),max=n>=3;
  const [name,t,,items,from,extra,desc]=work[k],ok=!max&&!locked&&can(s,cost);
  const lock=max?'最大レベルです':locked?names[Math.max(n+1,t)]+'で解放':!ok?'不足　'+short(cost):'';
  const next=items.map(x=>x?x+Math.min(2,n):0);
  open('inspect',name+'　Lv.'+Math.min(n+1,3),'<div class="detail">'+art(k,Math.min(n+1,3))+
   '<div>'+desc+'<h3>巡回の収穫　'+nums(next,false,true)+'</h3>'+
   (from.length?'<p>'+from.map(f=>work[f][0]).join(' か ')+' を先に巡ると<br>連携でさらに '+nums(extra,false,true)+'</p>':'')+'</div></div>'+
   (!max?'<div class="cost">費用 '+nums(cost,true)+'</div>':'')+(lock?'<p class="warning">'+lock+'</p>':'')+
   '<div class="actions">'+btn(n?'up':'build','一覧へ','sub')+btn('make-'+k,n?'増築する':'建てる場所を選ぶ','green','',!ok)+'</div>');
}
function rank(){
  if(s.ended){
    open('rank','王国の記録','<div class="records">'+icon('crown')+'<h2>第 '+s.day+' 日　住民 '+R.population(s)+' 人</h2><p>返信した手紙　'+s.done.length+' / '+letters.length+' 通<br>仕事場　'+R.count(s)+' / 12 軒</p>'+s.perks.map((v,j)=>R.boons[j+1][v].join('　')).join('<br>')+'</div><div class="actions">'+btn('view','成長の記録','sub')+btn('ending','祝典をもう一度','green')+'</div>');
    return;
  }
  const [a,b,c]=R.need[s.rank],ok=R.levelReady(s);
  const source=!s.lots.garden&&c[3]&&s.stock[3]<c[3]?'星晶は空中庭園を建てると集められます。':'';
  const unlock=types.filter(k=>work[k][1]===s.rank+1);
  const line=(l,r,check)=>'<div class="req '+(check?'met':'')+'">'+(check?icon('tick'):icon('flag'))+l+'<b>'+r+'</b></div>';
  open('rank',rankTitle(),'<div class="unlocks">'+unlock.map(k=>'<div>'+art(k)+'<small>'+work[k][0]+'</small></div>').join('')+
  '<div><strong>巡回先が '+(s.rank+2)+' 軒に</strong><small>'+(s.rank===1?'仕事場の増築が解放':s.rank===2?'Lv.3の増築が解放':s.rank===4?'王国の誕生を祝おう':'王国へ、あと一歩')+'</small></div></div>'+
  line('手紙に返信',s.done.length+' / '+a+' 通',s.done.length>=a)+line('仕事場を建設',R.count(s)+' / '+b+' 軒',R.count(s)>=b)+line('発展の費用',nums(c,true),can(s,c))+
  '<p>'+(ok?'島に残す歌を一つ選んで発展させましょう。':source||'発展すると、次の歌を一つ選べます。')+'</p><div class="perks">'+
  R.boons[s.rank].map(([n,text],i)=>btn('ascend-'+i,'<b>'+n+'</b><small>'+text+'</small>','perk','',!ok)).join('')+'</div>'+
  (s.perks.length?'<div class="fine">これまでの歌　'+s.perks.map((v,j)=>R.boons[j+1][v][0]).join('・')+'</div>':''));
}
function wakeView(){lastViewMove=clock;$('sight').classList.remove('quiet')}
function sight(){
  wakeView();
  const a=frameState(),current=album===s.rank;
  fill('sight','<div class="viewtitle dark">'+(current?'いまの島':album?'第 '+a.day+' 日の記録':'はじまりの朝')+'　'+names[a.rank]+'　'+(a.pop||R.population(a))+' 人</div>'+
   '<div class="viewnote">ドラッグで移動　・　ホイールで拡大縮小　・　静止すると案内が消えます</div><div class="viewer dark"><span>島の歩み</span>'+Array.from({length:s.rank+1},(_,i)=>btn('album-'+i,i===0?'初日':i===s.rank?'現在':names[i],i===album?'active':'')).join('')+'</div>'+
   '<div class="perspective">'+btn('light',daylight?'朝にする':'夕暮れ','dark')+btn('out','−','dark','縮小')+btn('in','＋','dark','拡大')+btn('return','戻る','primary')+'</div>');
}
function ending(){
  Music.stage(6);sound('end');die=clock;
  fill('ending','<div class="theend">'+emblem+'<h2>風渡りの王国</h2><p>あの朝、たった6人の村に響いた鐘。<br>今日は '+R.population(s)+' 人が、あなたと一緒に鳴らします。</p><div>建国 '+s.day+' 日目　◆　届けた返事 '+s.done.length+' 通</div><div class="actions">'+btn('view','歩みを眺める','sub')+btn('continue','王国を育てる','primary')+'</div></div>');
}
function select(k,add=false){
  if(trip||modal||mode!=='play'||placing)return;
  if(k==='hall'){if(!add)rank();return}
  const j=route.indexOf(k);
  if(j>=0){
    if(add)return;
    route.splice(j,1);sound('undo');
  }else{
    if(route.length>=s.rank+1){if(!add){sound('error');toast('巡回先は '+route.length+' 軒まで。選んだ仕事場をもう一度押すと外せます。')}return}
    route.push(k);sound('pick',route.length-1);
  }
  hideTip();places();rounds();side();
}
function go(){
  if(s.day===1&&route.length!==2)return;
  if(!route.length||trip||modal||placing||mode!=='play')return;
  hideTip();drag=null;$('toast').className='';
  trip={plan:R.plan(s,route),t:clock,i:0,dt:route.length<4?.39:.305};
  sound('go');ui();
}
function travel(t){
  if(!trip)return null;
  const d=(t-trip.t)/trip.dt;
  while(trip.i<Math.floor(d)&&trip.i<route.length){
    const i=trip.i++,stop=trip.plan.stops[i],[x,y]=point(stop.k);
    pop(x,y-66,(stop.link?'<b>連携！</b>':'')+nums(stop.items,false,true),stop.link?'special':'');
    burst(stop.k,stop.link?20:9);sound(stop.link?'combo':'get',i);
  }
  if(d>=route.length+.62){
    const prev=R.open(s).filter(i=>R.check(s,i).ready);
    const old=R.levelReady(s);
    const p=R.trip(s,route);
    trip=null;route=[];
    paid=p.total;setTimeout(()=>{if(paid===p.total)paid=null},1200);
    const fresh=R.open(s).filter(i=>R.check(s,i).ready&&!prev.includes(i));
    if(fresh.length&&(s.active<0||!R.check(s,s.active).ready))s.active=fresh[0];
    if(R.levelReady(s)&&!old)toast('発展の準備が整いました　'+rankTitle());
    else if(fresh.length)toast(icon('mail')+' 手紙に応えられます');
    else if(s.day%5===0)toast('今日は祝祭！ 全仕事場で収穫＋1');
    if(p.bonus.some(Boolean))pop(500,130,'歌 '+nums(p.bonus,false,true));
    save();ui();return null;
  }
  return d;
}
function deliver(){
  let i=s.active;
  if(!R.deliver(s,i))return;
  paid=null;placing='';
  let next=R.open(s).find(j=>R.check(s,j).ready);
  if(next!=null)s.active=next;
  sound('wish');burst('hall',28);
  const [x,y]=point('hall');
  pop(x,y-32,icon('people')+' 住民＋3　'+nums(letters[i][6],false,true),'special');
  const who=letters[i][1];
  toast('<span class="voice">'+portrait(who)+'<span>'+R.replies[i]+'</span></span>',4900);
  $('toast').querySelector('[data-face]').appendChild(face(who));
  save();ui();
}
function build(k,idx){
  const n=lv(s,k);
  if(!R.build(s,k,idx)){toast('建設条件を確認してください');return}
  paid=null;
  placing='';close();sound('build');birth={k,t:clock};burst(k,30);
  const [x,y]=point(k);
  pop(x,y-30,work[k][0]+(n?'　Lv.'+(n+1):' 完成！')+'　'+icon('people')+'+'+(n?4:5),'special');
  if(!n&&work[k][4].length)toast(work[k][4].map(f=>work[f][0]).join(' か ')+' → '+work[k][0]+' で連携',3600);
  save();ui();
}
function ascend(i){
  if(!R.ascend(s,i))return;
  paid=null;
  close();save();route=[];placing='';birth={k:'hall',t:clock};Music.stage(s.rank);
  if(s.ended){pan=[0,0];zoom=1;show('end');return}
  ui();burst('hall',65);sound('level');
  const [x,y]=point('hall');pop(x,y-20,names[s.rank]+' に発展！','special');
  toast(icon('crown')+' 巡回が '+(s.rank+1)+' 軒に！　新しい建物と手紙が届きました',4000);
}


function action(id){
  let [a,arg]=id.split('-');
  if(trip&&a!=='sound')return;
  if(mode==='view')wakeView();
  hideTip();drag=null;
  if(!['go','deliver','new','continue','undo','ascend','place','sound'].includes(a))sound('tap');
  switch(a){
    case 'new':start(true);break;
    case 'continue':start(false);break;
    case 'reset':open('reset','はじめから','<p>今の島の記録を消して、小さな村から始めますか？</p><div class="actions">'+btn('close','戻る','sub')+btn('new','新しく始める','green')+'</div>');break;
    case 'title':show('title');break;
    case 'sound':mute=!mute;Music.mute(mute);write(key+'mute',mute);controls();if(!mute)sound('tap');break;
    case 'menu':menu();break;
    case 'close':close();break;
    case 'help':help();break;
    case 'view':album=s.rank;pan=[0,0];zoom=1;daylight=0;show('view');Music.stage(s.rank);break;
    case 'in':case 'out':zoom=Math.min(2.5,Math.max(.7,zoom+(a==='in'?.25:-.25)));cam=camera();break;
    case 'light':daylight=1-daylight;sight();break;
    case 'album':album=+arg;sight();break;
    case 'return':daylight=0;show('play');break;
    case 'ending':show('end');break;
    case 'rank':rank();break;
    case 'build':case 'up':catalogue(a==='up');break;
    case 'inspect':inspect(arg);break;
    case 'make':if(lv(s,arg))build(arg);else{placing=arg;close();ui()}break;
    case 'cancel':placing='';ui();break;
    case 'place':if(placing)build(placing,+arg);break;
    case 'inbox':inbox();break;
    case 'archive':archive();break;
    case 'read':s.active=+arg;close();side();save();break;
    case 'deliver':deliver();break;
    case 'slot':select(route[+arg]);break;
    case 'repeat':if(!placing&&s.last.length){route=s.last.slice();ui()}break;
    case 'undo':if(!placing&&route.length){route.pop();ui();sound('undo')}break;
    case 'go':go();break;
    case 'ascend':ascend(+arg);break;
  }
}
function lot(e){return e.target.closest('[data-lot]')?.dataset.lot}
document.addEventListener('pointerdown',e=>{
  Music.start();
  if(e.button||trip||modal||e.target.closest('[data-do]'))return;
  const k=lot(e);
  if(mode==='play'&&k&&!placing){
    e.preventDefault();select(k);if(k!=='hall')drag={k};
  }else if(mode==='view')drag={x:e.clientX,y:e.clientY,x0:pan[0],y0:pan[1]};
});
document.addEventListener('pointermove',e=>{
  if(mode==='view')wakeView();
  if(trip||modal)return;
  const k=lot(e);
  if(drag&&e.buttons===1){
    if(mode==='view'){
      pan=[Math.max(-width*.32,Math.min(width*.32,drag.x0+(e.clientX-drag.x)/scale/2)),Math.max(-height*.31,Math.min(height*.31,drag.y0+(e.clientY-drag.y)/scale/2))];cam=camera();
    }else if(k&&k!==drag.k){drag.k=k;select(k,true)}
  }else if(k&&k!==hover)tip(k);
  else if(!k&&hover)hideTip();
});
window.addEventListener('pointerup',()=>drag=null);
window.addEventListener('blur',()=>{drag=null;hideTip()});
window.addEventListener('click',e=>{
  if(e.target===$('shade'))return close();
  const b=e.target.closest('[data-do]');
  if(b&&!b.disabled)action(b.dataset.do);
  else if(!e.detail&&lot(e))select(lot(e));
});
window.addEventListener('contextmenu',e=>{
  e.preventDefault();
  const k=lot(e);
  if(placing&&!modal)action('cancel');
  else if(k&&k!=='hall'&&mode==='play'&&!modal&&!trip)inspect(k);
});
window.addEventListener('wheel',e=>{if(mode==='view')action(e.deltaY>0?'out':'in')},{passive:true});
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  Music.start();
  if(e.key==='Escape'){
    if(modal)close();
    else if(mode==='view')action('return');
    else if(mode==='end')action('continue');
    else if(mode==='play')action(placing?'cancel':'menu');
    return;
  }
  if(modal)return;
  if(mode==='view'&&e.code==='KeyV')action('return');
  else if(mode==='play'){
    const key={Space:'go',KeyR:'repeat',Backspace:'undo',KeyV:'view',KeyB:'build'}[e.code];
    if(key){e.preventDefault();action(key)}
  }
});
window.addEventListener('resize',layout);
function skyEffects(w,h,t){
  if(mode==='view'&&daylight||mode==='end'){
    ctx.fillStyle='rgba(31,30,88,.43)';ctx.fillRect(0,0,w,h);
    const g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#291e65aa');g.addColorStop(.42,'#a2548721');g.addColorStop(.8,'#ff97435a');g.addColorStop(1,'#ffd99569');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    Land.evening(ctx,frameState(),cam,t);
    for(let i=0;i<160;i++){
      const x=Math.round(w*(.5+.49*Math.sin(i*127))),y=Math.round(h*(.4+.38*Math.cos(i*77)) + 4*Math.sin(i+t));
      ctx.fillStyle='rgba(255,251,155,'+(.55+.45*Math.sin(i+t*2))+')';ctx.fillRect(x,y,2,2);
    }
  }
  if(mode==='end'){
    for(let i=0;i<6;i++){
      const u=((t-die+i*.79)%2.8)/2.8;
      const x=w*(.12+(i%3)*.38),y=h*(i<3?.15:.38);
      for(let j=0;j<38;j++){
        const a=j*2.4,d=(j%2?65:43)*(1-(1-u)**4);
        ctx.fillStyle=['#fff8a6','#ff95ae','#92fff6'][i%3];ctx.globalAlpha=1-u*u;
        ctx.fillRect(Math.round(x+d*Math.cos(a)),Math.round(y+d*Math.sin(a)+55*u*u),2,2);
      }
    }
    ctx.globalAlpha=1;
  }
}
function frame(ms){
  requestAnimationFrame(frame);
  if(ms-tick<30)return;
  clock+=Math.min(.12,(ms-tick)/1000);tick=ms;
  if(mode==='view'&&clock-lastViewMove>4)$('sight').classList.add('quiet');
  const travelPos=travel(clock),w=$('sky').width,h=$('sky').height;
  Land.draw(ctx,w,h,clock,frameState(),cam,mode,route,travelPos,birth);
  skyEffects(w,h,clock);
}
layout();show('title');requestAnimationFrame(frame);
})();
