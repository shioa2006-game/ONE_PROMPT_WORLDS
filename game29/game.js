// 画面は「選んだ場所でいま決めること」から作る。
(()=>{
'use strict';
const R=Realm,$=id=>document.getElementById(id),num=v=>v.toLocaleString('ja-JP');
const saveKey='kaiten1582.29.1',audioKey='kaiten1582.sound';
function read(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
function load(){
 const x=read(saveKey);
 if(!x||![1,2].includes(x.ch)||!Array.isArray(x.land)||x.land.length!==R.maps[x.ch].cities.length)return null;
 if(!x.land.every(l=>l&&['home','free','friend','ally','trade'].includes(l.status)&&Number.isFinite(l.wear)&&Array.isArray(l.build)&&l.build.every(k=>Object.hasOwn(R.works,k))))return null;
 if(!x.land[x.pos]||!R.home(x,x.pos)||!Array.isArray(x.policies))return null;
 if(!['pos','month','ap','g','f','n','built','levies','wins'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0))return null;
 if(x.ch===2&&(!x.jp?.land||!x.jp.income||!['g','f','n'].every(k=>Number.isFinite(x.jp.income[k]))))return null;
 return x;
}
let sound=read(audioKey)!==false,available=true,notice;
const g={s:R.start(),sel:0,title:true,busy:false,overlay:'',mode:'city',choose,march,cancel};
const map=new Atlas($('terrain'),$('sky'),g);
const my=()=>R.home(g.s,g.sel),place=()=>R.city(g.s,g.sel),area=()=>g.s.land[g.sel];
const I={
  volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M10 11h2v6m-2 0h4m-2-10v.3"/>',
  zoom:'<circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6M7 10h6m-3-3v6"/>',
  map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  next:'<path d="M5 4l8 8-8 8M13 4l8 8-8 8"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  north:'<circle cx="12" cy="12" r="10" stroke-width=".45"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2" stroke-width=".7"/><path d="M12 5l3.5 10L12 13l-3.5 2z" stroke="none" fill="#ffd677"/><path d="M12 19l-3.5-4 3.5-2 3.5 2z" fill="#ba503c" stroke="none"/>',
  build:'<path d="M3 20h18M6 20v-7m12 7v-7M3 12l5-4h8l5 4H3zM6 6l6-4 6 4H6zm4 14v-4h4v4"/>',
  flag:'<path d="M5 22V2m0 2h14l-3 5 3 5H5M8 10l3-3 3 3"/>',
  helm:'<path d="M5 13c0-10 14-10 14 0l3 5-5-1v4l-5-3-5 3v-4l-5 1 3-5zm0 0h14M3 3l9 7 9-7"/>',
  g:'<g stroke="#724216" stroke-width=".8" fill="#efae29"><path d="M3 8v10c0 4 14 4 14 0V8M3 11q7 4 14 0M3 14q7 4 14 0M3 17q7 4 14 0"/><ellipse cx="10" cy="8" rx="7" ry="3.5" fill="#ffda65"/><circle cx="16.5" cy="14.5" r="6.5"/><circle cx="16.5" cy="14" r="5.6" fill="#ffdc65"/><path d="M15 12h3v3h-3z" fill="#8a4c13"/></g>',
  f:'<g transform="rotate(-24 12 12)" stroke="#643c1a" stroke-width=".75"><path d="M2 7q0-4 14-3v15Q2 20 2 16z" fill="#eabd62"/><path d="M3 8h13M3 11h13M3 14h13M3 17h13"/><ellipse cx="16" cy="11.5" rx="5" ry="7.5" fill="#ffe193"/><ellipse cx="16" cy="11.5" rx="3" ry="5" fill="#d9a550"/><path d="M5 6q-2 5 0 12M10 5q-2 6 0 13" stroke-width="2" stroke="#a16a32"/></g>',
  n:'<g stroke-width="1" stroke="#101929"><path d="M5 13C5 3 19 3 19 13l3 6-6-1-4 3-4-3-6 1z" fill="#a04432"/><path d="M7 13q0 9 5 8 5 1 5-8" fill="#334357"/><path d="M3 2q1 8 9 7 8 1 9-7-3 4-9 4-6 0-9-4M3 13h18l-9-3z" fill="#ffdc68"/></g>',
  trade:'<path d="M12 16V2L3 14h8m3-9 6 8h-6M2 17h20l-4 4H6z"/>',
  ally:'<path d="M2 10l6-5 5 2 3-1 6 5-6 7-3 1-4-1-7-8zm11-3-5 5q2 2 5-1l5 5"/>'
};
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+I[id]+'</svg>';}
function btn(act,label,css='',sub='',disabled=false){
  return '<button data-act="'+act+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+label+(sub?'<small>'+sub+'</small>':'')+'</button>';
}
const square=(a,label,ic,cls='')=>'<button title="'+label+'" aria-label="'+label+'" class="square '+cls+'" data-act="'+a+'">'+icon(ic)+'</button>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const record=(...values)=>'<div class="record">'+values.map(x=>'<span>'+x+'</span>').join('')+'</div>';
const seal='<img src="mon.svg" alt="">',date=()=>R.date(g.s).join('年　')+'月';
const lord=i=>R.lords[g.s.land[i].status==='home'?'oda':R.city(g.s,i).clan];
const face=i=>'<img class="face" alt="'+lord(i)[1]+'" src="portraits/'+(g.s.land[i].status==='home'?'oda':R.city(g.s,i).clan)+'.svg">';
const costs=t=>'金 '+num(t.g)+'　兵糧 '+num(t.f);
const commands=(...buttons)=>'<div class="commands">'+buttons.join('')+'</div>';
const stack=(...buttons)=>'<div class="stack">'+buttons.join('')+'</div>';
const hint=x=>'<div class="tips">'+x+'</div>';
const back=()=>btn('back','戻る','back');
const subhead=(a,b='')=>'<div class="subhead">'+a+'<small>'+b+'</small>'+back()+'</div>';
const closeButton=()=>btn('close','閉じる','quiet');
function save(){available=write(saveKey,g.s);if(!available)toast('自動保存できません','この画面のまま遊べます');}
function toast(title,text='',duration=2600){
 clearTimeout(notice);
 $('toast').hidden=false;
 $('toast').innerHTML='<strong>'+title+'</strong>'+(text?'<span>'+text+'</span>':'');
 notice=setTimeout(()=>$('toast').hidden=true,duration);
}
function system(){
 $('system').innerHTML=square('sound',sound?'消音する':'音を出す',sound?'volume':'muted')+(g.title?'':square('menu','メニュー','menu'));
}
function modal(id,heading,body,big=false){
 g.overlay=id;map.drag=null;$('veil').hidden=false;
 $('dialog').className=big?'finale':'';
 $('dialog').innerHTML=(big?seal:'')+'<h2>'+heading+'</h2>'+body;
 $('dialog').scrollTop=0;
}
function close(){g.overlay='';$('veil').hidden=true;}
function title(){
 g.title=true;close();system();document.body.className='title';$('play').hidden=true;$('front').hidden=false;
 const saved=load();
 $('start').innerHTML=(saved?btn('resume','続きから','major',R.date(saved).join('年 ')+'月　'+(saved.ch===1?'日本統一編':'東アジア編')):'')+btn('start','はじめから',saved?'quiet':'major');
 map.reset('title',0);
}
async function launch(s,restore=false){
 close();g.busy=true;g.s=s;g.sel=s.pos;g.mode='city';g.title=false;
 Music.set(sound);Music.chapter(s.ch);Music.play('build');
 $('front').hidden=true;$('loading').hidden=false;$('toast').hidden=true;document.body.className='';
 try{await map.switch(s.ch);}
 catch{g.busy=false;$('loading').hidden=true;title();modal('error','地図を読み込めません','<p>通信環境や地形ファイルを確認して、もう一度お試しください。</p>'+closeButton());return;}
 map.reset(s.ch===1&&!restore?'start':'all',s.ch===1&&!restore?640:0);
 if(restore&&s.ch!==1&&!s.end)map.focus(s.pos);
 $('loading').hidden=true;$('play').hidden=false;g.busy=false;system();save();render();events();
}
function goal(){
 const s=g.s,j=s.ch===1;
 modal('goal',j?'第一部　日本統一':'第二部　東アジアの覇権',
  '<p>'+(j?'徳川とともに、すべての城を織田の旗の下に。<br>味方の城と道でつながる敵城を選ぼう。':'<b class="gold">北京と南京</b>を含む20都市を結ぼう。<br>領土に加え、同盟を結んだ都市も数える。')+'</p>'+
  row(j?'味方の城':'自領と同盟都市',R.count(s)+' / '+(j?s.land.length:R.goal))+
  (j?'':R.special.map(i=>row(R.city(s,i).name,R.home(s,i)?'確保':btn('go-'+i,'地図で見る','back'))).join(''))+
  '<p class="minor">'+(j?'黄色は自領、水色は味方。城を押すと詳しい状況がわかる。':'明の隣接都市を取ると守りが薄くなる。赤い輪は明の増援で、3か月ごとに配備先を見直す。')+'</p>'+btn('overview','全図を見る','major')+closeButton());
}
function stats(){
 const s=g.s,z=R.income(s);
 modal('stats','国力　'+date(),
   row('金',num(s.g)+'　毎月 ＋'+num(z.g))+row('兵糧',num(s.f)+'　毎月 ＋'+num(z.f))+
   row('兵力',num(s.n)+'　募兵 ＋'+num(z.n))+
   row('城下の施設',s.built+' か所')+
   (s.ch===2?row('国内からの収入',costs(s.jp.income))+row('援軍',num(z.b))+
    s.land.map((l,i)=>['trade','ally'].includes(l.status)?row(R.city(s,i).name+'　'+R.deal(s,i).name,benefit(R.yieldAt(s,i))):'').join('')+
    s.policies.map((k,i)=>{const q=R.council({...s,policies:s.policies.slice(0,i)}).find(x=>Array.isArray(x)&&x[0]===k);return row(q[1],q[2]);}).join(''):'')+
    '<p class="minor">金と兵糧は翌月に徴収。兵は全国から一つの軍に集まる。</p>'+closeButton());
}
const cityTitle=c=>g.s.ch===2?c.name:({甲府:'甲府の館',府内:'府内の大友館',内城:'内城'})[c.name]||c.name+'城';
function story(){
 const s=g.s,i=g.sel,c=place(),l=area(),z=R.yieldAt(s,i);
 modal('story',cityTitle(c),
   '<div class="info">'+face(i)+'<div><h2>'+lord(i)[1]+'</h2><p>'+c.desc+'</p></div></div>'+
   (my()?row('毎月の収入',costs(z))+(z.n?row('募兵への加算','＋'+num(z.n)):'')+
    (l.status==='home'?row('施設',l.build.map(x=>R.works[x]).join('・')||'未開発'):'')+
    (s.ch===2&&i===0?row('統一時の城下',s.jp.land.length+'城 ・ 施設'+s.jp.built+'か所'):''):'')+
   row('道の先',c.near.map(j=>R.city(s,j).name).join('・'))+
    btn('detail','近くで眺める','major')+(s.ch===2&&i===0?btn('memory','統一の日の日本を眺める'):'')+closeButton());
}
// 統一したときの町並みを閲覧する間、現在の世界とカメラをそのまま預かる。
async function memory(){
 const s=g.s;close();g.busy=true;
 if(!g.archive){
  try{await map.load(1);}catch{g.busy=false;toast('日本の地図を読み込めません');return;}
  g.archive={s,cam:{...map.cam}};
  g.s={...s,ch:1,month:s.jp.month,land:s.jp.land,pos:s.jp.pos??0,n:s.jp.n??s.n,end:true};
  g.sel=0;g.mode='city';await map.switch(1);map.reset('all',520);
 }else{
  g.s=g.archive.s;g.sel=0;g.mode='city';await map.switch(2);map.go(g.archive.cam,0);
  g.archive=null;
 }
 g.busy=false;render();
}
function benefit(z){
 return [['g','金'],['f','兵糧'],['n','募兵'],['b','援軍']].filter(([k])=>z[k]).map(([k,v])=>v+'＋'+num(z[k])).join('　');
}
function tip(){
 const s=g.s,i=g.sel,l=area();
 if(!s.ap)return '今月の行動は完了。<b>翌月へ</b>進むと収入が入ります。';
 if(s.ch===1){
   if(!s.built&&!s.levies&&!s.wins&&l.status==='home')return 'まずは<b>建設</b>で市を開き、毎月の金を増やそう。';
   if(!s.levies&&!s.wins)return '<b>募兵</b>で、信長の軍に兵を集めよう。';
   if(!s.wins)return '<b>進軍</b>で攻める城を選ぼう。西の備中高松は手薄。';
   if(l.status==='friend')return '徳川は盟友。街道を通って東国へ進めます。';
 }else{
   if(R.count(s)===1)return '南の<b>首里</b>や<b>釜山</b>を選び、海の向こうへ。';
   if(l.status==='ally')return '同盟都市も味方の領土として数えます。';
 }
 if(s.ch===2&&R.count(s)>=R.goal&&!R.done(s))return '<b>'+remaining(s)+'</b>を押さえれば覇権を確立。日付から場所を確認。';
 const front=targets();
 if(front.length&&!front.some(c=>c.win))return '敵の守りが厚い。兵舎を増やすと募兵がはかどります。';
 if(l.build.length===0&&l.status==='home')return 'この土地は<b>'+R.works[place().good]+'</b>の効果が1.5倍。';
 return '城を選んで開発するか、進軍先を探そう。';
}
function targets(){
 const s=g.s;
 return R.cities(s).filter(c=>!R.home(s,c.id)&&R.path(s,c.id)).map(c=>({...c,...R.battle(s,c.id)})).sort((a,b)=>a.def-b.def);
}
const remaining=s=>R.special.filter(i=>!R.home(s,i)).map(i=>R.city(s,i).name).join('・');
const forecastLabel=b=>!b.win?'劣勢':b.power>b.def*1.5?'圧倒':'優勢';
function faceTop(){
 const s=g.s,i=g.sel,l=area(),t=lord(i),c=place();
 let caption=l.status==='home'?(s.ch===2?i===0?'統一国家':'日本':t[0]):t[0];
 if(l.status==='friend'||l.status==='ally')caption+='・同盟';
 if(l.status==='trade')caption+='・交易中';
 return '<div class="topline">'+face(i)+'<div class="place"><h2>'+cityTitle(c)+'<small>'+caption+'</small></h2><p>'+t[1]+(s.pos===i?'　<span class="gold">本隊駐留</span>':'')+'</p></div>'+square('story','土地と君主の詳細','info')+'</div>';
}
function problems(t){
 const s=g.s;
 if(!s.ap)return '行動を使い切りました。翌月へ進めます。';
 const need=[['g','金'],['f','兵糧']].filter(([k])=>t[k]>s[k]).map(([k,v])=>v+'が'+num(t[k]-s[k])+'不足');
 return need.length?need.join('、')+'。翌月に収入が入ります。':'';
}
function building(k){
 const t=R.build(g.s,g.sel,k);
 return '<button data-act="build-'+k+'" '+(problems(t)?'disabled':'')+'><img class="thumb" src="'+thumbs[k]+'" alt=""><span>'+R.works[k]+(t.good?' <small class="gold" style="display:inline">適地 ×1.5</small>':'')+'<small>'+({market:'毎月の金',farm:'毎月の兵糧',camp:'募兵1回の兵力'})[k]+' ＋'+num(t.amount)+'</small></span><em>金 '+t.g+'</em></button>';
}
function view(){
 const s=g.s,c=place(),i=g.sel,l=area(),j=s.ch===1,d=R.deal(s,i),open=R.path(s,i);
 const thisOne=faceTop(),a=R.recruit(s),m=R.recruit(s,true);
 if(s.end)return thisOne+hint(g.archive?(l.build.length?'城下の施設　'+l.build.map(x=>R.works[x]).join('・'):c.desc):'覇権を確立しました。各地を自由に眺められます。')+commands(btn('detail','近くで眺める'),btn('all','全図を見る'));
 const title=j?'城':'都市';
 if(g.mode==='build'){
  const list=Object.keys(R.works);
  return subhead(c.name+'に建設',l.build.length+' / '+R.slots(s,i)+'区画')+
    stack(...list.map(building))+(list.some(k=>problems(R.build(s,i,k)))?hint('灰色の施設は金が不足。翌月の収入で補えます。'):'');
 }
 if(g.mode==='recruit'){
  return subhead('募兵','全国から本隊へ')+hint('兵力 '+num(s.n)+'　→　<b>'+num(s.n+a.n)+'</b>')+
   stack(btn('raise','兵を集める　＋'+num(a.n),'major',costs(a),!!problems(a)),
   j?'':btn('mass','大募兵　＋'+num(m.n),'',costs(m)+' ・ 一度に2倍',!!problems(m)))+
   (problems(a)?hint(problems(a)):j?'':hint('大軍になるほど費用も増えます。'));
 }
 if(g.mode==='march'){
   const first=targets()[0];
   return subhead('進軍先を選ぶ',num(s.n)+' 人')+
    hint('矢印のある'+title+'を選ぼう。味方へは無料で移動。')+
    (first?commands(btn('go-'+first.id,first.name+'を見る','','最も手薄 ・ '+forecastLabel(first)),btn('all','全図を見る')):commands(btn('all','全図を見る')));
 }
 if(my()){
  const full=l.build.length>=R.slots(s,i);
  return thisOne+hint(tip())+
   commands(l.status==='home'?btn('build',icon('build')+'建設',s.ap&&!s.built&&!s.levies&&!s.wins?'major':'',full?'開発済み':'空き '+(R.slots(s,i)-l.build.length)+'区画',!s.ap||full):btn('move','移動','','費用なし',i===s.pos),
    btn('recruit',icon('helm')+'募兵',s.ap&&s.built&&!s.levies&&!s.wins?'major':'','兵 ＋'+num(a.n),!s.ap),
    btn('march',icon('flag')+'進軍',s.ap&&s.levies&&!s.wins?'major':'',s.ap?'行き先を選ぶ':'行き先の確認'));
 }
 if(!open){
   const path=findRoad(i);
   return thisOne+hint('まだ道がつながっていません。'+(path?'まずは<b>'+path.name+'</b>を味方に。':''))+
    commands(path?btn('go-'+path.id,path.name+'を見る','major'):'',btn('home','本隊へ戻る'));
 }
 if(g.mode==='pact'||g.mode==='deal'){
   const ally=g.mode==='pact',cost=ally?d.pact:d.fee;
   return subhead(c.name+'と'+(ally?'同盟':'交易'),lord(i)[1])+
    '<div class="proposal">'+face(i)+'<span>'+({
     ryukyu:'「島々を結ぶ航路を、ともに拓きましょう」',
     korea:'「海峡を隔てた隣国同士。使いの船を通しましょう」',
     mongol:'「平原の果てまで、わが騎馬は道を知っている」',
     ayutthaya:'「季節風の吹くたび、南の珍しい品をお届けしよう」'
    })[c.clan]+'</span></div>'+
    hint(ally?'交易を維持して街道を開く。<br>味方の都市 ＋1　<b>常に援軍 ＋'+num(d.b)+'</b>':'<b>'+d.name+'</b>を輸入。続けて同盟を提案できます。<br>'+benefit(R.yieldAt({...s,land:s.land.map((l,k)=>i===k?{...l,status:'trade'}:l)},i)))+
    commands(btn(ally?'ally':'trade',ally?'同盟を結ぶ':'交易を始める','major','金 '+num(cost),!!problems({g:cost})))+
    (problems({g:cost})?hint(problems({g:cost})):'');
 }
 const b=R.battle(s,i);
 if(d&&g.mode!=='attack'){
   const ally=l.status==='trade';
   return thisOne+hint(!s.ap?'翌月へ進むと行動できます。':ally?'<b>'+d.name+'</b>を交易中。同盟なら戦わずに進めます。':'守備 '+num(b.def)+'　特産の<b>'+d.name+'</b>で国を豊かに。')+
    commands(btn(ally?'pact':'deal',icon(ally?'ally':'trade')+(ally?'外交':'交易'),'green',ally?'同盟を提案':'金 ＋'+num(s.policies.includes('convoy')?Math.round(d.g*1.5):d.g)+' / 月'),btn('attack','進軍','',forecastLabel(b)),btn('home','本隊へ'));
 }
 const forecast='<div class="vs">自軍 '+num(b.power)+'<b class="'+(b.win?'':'bad')+'">'+forecastLabel(b)+'</b>守備 '+num(b.def)+'</div>';
 const explain=b.win?'勝利確実　兵 −'+num(b.loss):'守備を '+num(b.wear)+' 削って撤退　兵 −'+num(b.loss);
 return thisOne+forecast+hint((b.reserve?'<span class="bad">明の増援 ＋32,000　あと'+(s.until-s.month)+'か月で再配置</span><br>':'')+
 (b.help>b.reserve?'隣接援軍 '+num(b.help-b.reserve)+'　':'')+(b.support?'味方援軍 '+num(b.support):'')+(b.help>b.reserve||b.support?'<br>':'')+
 (l.status==='trade'?'<span class="bad">勝利すると交易を失う。</span><br>':'')+explain+
 (problems({f:b.f})?'<br><b>'+problems({f:b.f})+'</b>':''))+
 commands(btn('assault',b.win?'攻める':'守備を削る',b.win?'hot':'', (b.ship?'渡海 ・ ':'')+'兵糧 '+num(b.f),!!problems({f:b.f})),
 btn('recruit','募兵',b.win?'':'major','兵 ＋'+num(a.n),!s.ap),btn(d?'back':'home',d?'戻る':'本隊へ'));
}
function findRoad(i){
 const s=g.s,seen=new Set([i]),q=[i];
 for(const v of q){
  if(R.path(s,v))return R.city(s,v);
  for(const j of R.city(s,v).near)if(!seen.has(j)){seen.add(j);q.push(j);}
 }
}
function render(){
 const s=g.s,z=R.income(s),j=s.ch===1;
 document.querySelector('header').hidden=!!g.archive;
 $('system').hidden=!!g.archive;
 if(g.archive){
  $('turn').innerHTML='<p>統一の日の日本</p>'+btn('memory','東アジアへ','major');
  $('actions').innerHTML=g.mode==='empty'?'':view();map.changed();return;
 }
 const enough=!j&&R.count(s)>=R.goal;
 const aim=s.end?'覇権達成':j?'日本統一':enough?remaining(s)+'へ':'両京を含む20都市';
 $('objective').innerHTML=seal+'<div><small>'+date()+'</small><strong>'+aim+'<em>'+R.count(s)+(enough?'都市':' / '+(j?s.land.length:R.goal))+'</em></strong></div>';
 $('stock').innerHTML=[['g','金'],['f','兵糧'],['n','兵力']].map(([k,v])=>'<span>'+icon(k)+'<small>'+v+'</small><b>'+num(s[k])+(k==='n'?'':'<i>+'+num(z[k])+'</i>')+'</b></span>').join('');
 $('turn').innerHTML=s.end?btn('ending','結末を見る','major'):'<p>今月の行動 '+[1,2].map(k=>'<b class="'+(k<=s.ap?'on':'')+'"></b>').join('')+'</p>'+btn('next','翌月へ'+icon('next'),s.ap?'':'major');
 $('actions').innerHTML=g.mode==='empty'?'':view();
 map.changed();
}
function choose(i){
 if(g.busy)return;
 if(g.mode==='march'&&R.home(g.s,i)&&g.s.pos!==i){execute('move',i);return;}
 g.mode='city';g.sel=i;map.focus(i);Music.play('tap');render();
}
function march(){
 if(g.busy||g.s.end)return;
 g.mode='march';g.sel=g.s.pos;map.reset('all');render();
}
function cancel(){
 if(g.busy)return;
 if(g.mode==='city'){g.mode='empty';render();}
 else{g.mode='city';render();}
}
function events(){
 const s=g.s;
 if(R.done(s)){
  if(s.ch===1){
   Music.play('end');
   modal('united','天下統一','<p>'+date()+'。最後の城に、金の旗が立つ。<br>安土に集う諸侯の前で、信長は海図を広げた。</p>'+
    record(s.land.length+'城',s.built+'施設','兵力 '+num(s.n))+
    '<p>城と町の稼ぎは、ひとつの日本へ。<br>いま、海の向こうに道がひらく。</p>'+btn('cross','海の向こうへ','major'),true);
  }else{
   s.end=true;save();render();ending();
  }
  return;
 }
 const q=R.council(s);
 if(q)modal('council',q[1],'<small class="gold">安土の評定　・　'+date()+'</small><p>'+q[2]+'</p>'+stack(...q.slice(3).map(([k,t,d])=>btn('policy-'+k,t,'',d))));
}
function ending(){
 const s=g.s,allies=s.land.filter(l=>l.status==='ally').length;
 Music.play('end');
 modal('ending','海天一統','<p>'+date()+'。北京と南京から、安土に使節が届いた。<br>'+
  (allies>=4?'港から港へ、盟友たちの船が新しい海図を運んでゆく。':allies?'海を渡った軍と盟友たちが、ひとつの秩序を築いた。':'朱の城門が開き、遠い平原に金の旗がひるがえる。')+
  '<br>琵琶湖のほとりに始まった夢が、海と空を結んだ。</p>'+
  record('統一まで '+s.jp.month+'か月','全 '+s.month+'か月','領土 '+(R.count(s)-allies)+'都市','同盟 '+allies+'都市','施設 '+s.built+'か所')+
  btn('admire','国を眺める','major')+btn('restart','もう一度','quiet'),true);
}
function execute(type,i=g.sel,k){
 const s=g.s,c=R.city(s,i),old=R.income(s),soldiers=s.n,b=type==='attack'?R.battle(s,i):null;
 const route=type==='move'?R.path(s,i):b?.p;
 const prev=s.land[i].status;
 const finish=()=>{
   g.busy=false;document.body.classList.remove('busy');
   if(!R.order(s,type,i,k)){render();return;}
   const z=R.income(s);
   g.mode='city';map.focus(i);g.sel=i;
   switch(type){
    case 'move': Music.play('tap');toast('本隊、'+c.name+'へ','領内の移動は無料');break;
    case 'build':{
      const name=R.works[k];const u={market:'g',farm:'f',camp:'n'}[k];
      const label={g:'毎月の金',f:'毎月の兵糧',n:'募兵1回の兵力'}[u];
      toast(c.name+'に'+name+'が完成',label+'　'+num(old[u])+' → '+num(z[u]));
      Music.play('build');map.spark(i,'build');break;
    }
    case 'recruit':
     Music.play('recruit');map.spark(s.pos);toast('兵力 ＋'+num(s.n-soldiers),'本隊 '+num(soldiers)+' → '+num(s.n));break;
    case 'attack':
     if(b.win){
      Music.play('win');map.spark(i);
      toast(c.name+'を制圧','兵 −'+num(b.loss)+'　'+(prev==='trade'?'交易終了　':'')+'毎月の金 '+num(old.g)+' → '+num(z.g)+'　兵糧 '+num(old.f)+' → '+num(z.f),3100);
     }else{
      Music.play('fail');map.spark(i,'fail');
      toast('本隊は撤退','兵 −'+num(b.loss)+'　敵の守備 −'+num(b.wear)+'。募兵して再び挑めます。');
     }break;
    case 'trade':
     Music.play('trade');map.spark(i);toast(c.name+'から'+R.deal(s,i).name+'が届く',benefit(R.yieldAt(s,i))+'　外交で同盟を結べます');break;
    case 'ally':
     Music.play('win');map.spark(i);toast(c.name+'と同盟','新たな街道が開通　援軍 ＋'+num(R.deal(s,i).b));break;
    case 'policy':
     Music.play('build');break;
   }
   save();map.changed(['attack','trade','ally'].includes(type));render();events();
 };
 if(route&&route.length>1){
   g.busy=true;document.body.classList.add('busy');Music.play('march');map.animate(route,finish);
 }else finish();
}
async function cross(){
 g.busy=true;close();$('toast').hidden=true;$('play').hidden=true;
 Music.chapter(2);Music.play('end');
 const ready=map.load(2);map.reset('all',780);
 try {await Promise.all([ready,new Promise(r=>setTimeout(r,850))]);}
 catch {
  g.busy=false;Music.chapter(1);$('play').hidden=false;
  modal('united','東アジアの地図を読み込めません','<p>統一の記録を保持しています。通信環境や地形ファイルをご確認ください。</p>'+btn('cross','再読み込み','major')+btn('restart','はじめから'));return;
 }
 $('system').hidden=true;
 R.cross(g.s);g.sel=0;g.mode='city';await map.switch(2);
 const home=R.city(g.s,0);
 map.go({x:home.x,y:home.y,a:.23,z:1.08},0);map.reset('all',2200);
 save();render();
 await new Promise(r=>setTimeout(r,2260));
 $('play').hidden=false;$('system').hidden=false;g.busy=false;
 modal('east','第二部　東アジア','<div class="info"><img src="portraits/ming.svg" alt="万暦帝"><div><h2>海の先の大国</h2><p>明の両京、<b class="gold">北京と南京</b>を含む20都市を味方にし、覇権を握ろう。</p></div></div>'+
  '<p class="left">琉球や朝鮮とは交易ができる。同盟を結べば、戦わずに都市と援軍が手に入る。</p>'+
  row('日本から毎月',costs(g.s.jp.income))+row('統一の祝い','兵 ＋25,000　金 ＋800　兵糧 ＋900')+
  btn('close','新しい地図へ','major'));
}
function menu(){
 modal('menu','海天一統　1582',
   '<p class="minor">'+(available?'行動ごとに自動保存':'自動保存を利用できません')+'</p>'+
   btn('close','ゲームに戻る','major')+btn('help','操作を見る')+btn('sound',sound?'音を消す':'音を出す')+
   btn('restart','はじめから')+
   '<p class="minor">地形　Natural Earth / Mapzen・USGS・NOAA<br><a href="GEOGRAPHY.md" target="_blank" rel="noopener">地形資料</a>　<a href="PORTRAITS.md" target="_blank" rel="noopener">肖像資料</a>　<a href="HISTORY.md" target="_blank" rel="noopener">歴史資料</a></p>');
}
function help(){
 modal('help','操作と見方',row('場所を選択','城や名前をクリック')+row('進軍先を選ぶ','進軍 または 地図上の本隊')+
 row('地図を移動','ドラッグ')+row('回転','右ドラッグ ／ Q・E')+row('拡大・縮小','ホイール ／ ＋・－')+
 row('全図を表示','地図ボタン ／ F')+row('翌月へ','右下のボタン ／ Space')+row('閉じる・戻る','Esc')+
 '<p class="left">毎月2回行動できます。上の資源欄を押すと収入の詳細、日付を押すと目標が開きます。</p>'+btn('menu','メニューに戻る'));
}
function confirmNew(){
 modal('confirm','新しい歴史を始める','<p>現在の自動保存を上書きし、1582年の安土から始めます。</p>'+btn('new','はじめから','hot')+btn('cancelNew','戻る'));
}
function action(act){
 if(g.busy)return;
 const s=g.s;
 if(act==='sound'){sound=!sound;write(audioKey,sound);Music.set(sound);Music.play('tap');system();if(g.overlay==='menu')menu();return;}
 if(act==='restart'||act==='start'){if(load()||!g.title)confirmNew();else launch(R.start());return;}
 if(act==='cancelNew'){if(g.title)close();else if(s.end)ending();else menu();return;}
 if(act==='new'){launch(R.start());return;}
 if(act==='resume'){launch(load()||R.start(),true);return;}
 if(g.title){if(act==='close')close();return;}
 if(act.startsWith('go-')){close();choose(Number(act.slice(3)));return;}
 if(act.startsWith('build-')){execute('build',g.sel,act.slice(6));return;}
 if(act.startsWith('policy-')){close();execute('policy',g.sel,act.slice(7));return;}
 switch(act){
  case 'close':if(g.overlay==='east')map.reset('east',860);close();break;
  case 'memory':memory();break;
  case 'overview':close();map.reset('all');break;
  case 'menu':menu();break;
  case 'help':help();break;
  case 'goal':goal();break;
  case 'stats':stats();break;
  case 'story':story();break;
  case 'detail':close();map.focus(g.sel,true);break;
  case 'cross':cross();break;
  case 'ending':ending();break;
  case 'admire':close();map.reset('all');g.mode='empty';render();break;
  case 'all':map.reset('all');break;
  case 'north':map.go({...map.cam,a:Math.round(map.cam.a/(Math.PI*2))*Math.PI*2},410);break;
  case 'zoomin':map.zoom(1.34);break;
  case 'zoomout':map.zoom(1/1.34);break;
  case 'next':{
   if(!R.next(s))return;
   Music.play('next');const z=R.income(s);
   const mobilized=s.until===s.month+3;
   toast(date(),'金 ＋'+num(z.g)+'　兵糧 ＋'+num(z.f)+(mobilized?'<br>明が'+R.city(s,s.reserve).name+'に増援 32,000を派遣':' '),mobilized?2850:1650);
   if(g.mode==='empty')g.mode='city';save();render();break;
  }
  case 'raise':case 'mass':execute('recruit',g.sel,act);break;
  case 'assault':execute('attack');break;
  case 'trade':case 'ally':case 'move':execute(act);break;
  case 'home':choose(s.pos);break;
  case 'march':march();break;
  case 'back':g.mode='city';render();break;
  case 'build':case 'recruit':case 'attack':case 'deal':case 'pact':
   if(act==='build'&&map.zoomed<1.6)map.focus(g.sel,true);
   g.mode=act;Music.play('tap');render();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');
 if(!b||b.disabled||g.overlay&&!b.closest('#dialog'))return;
 b.blur();action(b.dataset.act);
});
function escape(){
 if(g.busy)return;
 if(g.overlay){
  if(g.overlay==='confirm')action('cancelNew');
  else if(!['united','council'].includes(g.overlay))close();
 }else if(g.archive)memory();
 else if(!g.title){if(g.mode==='empty')menu();else cancel();}
}
$('veil').addEventListener('click',e=>{if(e.target===$('veil'))escape();});
const held=new Set();
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Escape'){escape();return;}
 if(g.overlay||g.title||g.busy||e.target.closest('button'))return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)action('next');}
 if(e.code==='KeyF')action('all');
 if(['KeyQ','KeyE'].includes(e.code))held.add(e.code);
 if(e.key==='='||e.key==='+')action('zoomin');
 if(e.key==='-')action('zoomout');
});
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>held.clear());
let last=0,previousAngle;
function rotate(t){
 if(held.size&&!g.overlay&&!g.title&&!g.busy)map.turn((Number(held.has('KeyE'))-Number(held.has('KeyQ')))*Math.min(t-last,55)*.0017);
 if(map.cam.a!==previousAngle){previousAngle=map.cam.a;document.querySelector('.north svg').style.transform='rotate('+map.cam.a+'rad)';}
 last=t;requestAnimationFrame(rotate);
}
$('lens').innerHTML=square('north','北を上に戻す ・ 回転は右ドラッグか Q / E','north','north')+square('zoomin','拡大','plus')+square('zoomout','縮小','minus')+square('all','全図（F）','map');
requestAnimationFrame(rotate);
const thumbs={};
for(const k of Object.keys(R.works)){
 const c=document.createElement('canvas');c.width=144;c.height=115;Mini.draw(c.getContext('2d'),k,72,79,130,.3,'#ffa934');thumbs[k]=c.toDataURL();
}
map.switch(1).then(()=>{$('loading').hidden=true;title();}).catch(e=>{$('loading').textContent='地図を読み込めません。ファイルをご確認ください。';console.error(e);});
})();
