(() => {
'use strict';
const $=id=>document.getElementById(id),R=ClockRules,L=Floors;
const pars=[1,2,2,4,3,5,1,4,4,6,5,5];
const notes=[
 '盾兵の突きは、命中した相手を奥へ押す。隊長の向こうを通る赤い線を調べよう。',
 '砲弾は最初の相手で止まる。怪盗が射線をふさいでいないか、確かめよう。',
 '鉤は遠くの相手を隣まで引ける。隊長の反撃も一度なら耐えられる。',
 '射線上の兵をどけると、奥まで弾が届く。盾兵のいる場所から隊長を狙える。',
 '鏡は相手と自分をそっくり交換する。いま自分の足元を狙っているのは誰だろう。',
 '鏡兵の位置を変えると、鏡が狙う相手も変わる。次に横の列へ隊長を迎えよう。',
 '隊長の向こう側で、二つの砲口が向かい合っている。',
 '最初の砲撃で場所が空く。横一列に鉤の届く位置へ、一歩で近づこう。',
 '怪盗と兵の位置も交換できる。遠い隊長に近づく足場にしてみよう。',
 '隊長を引く場所を考えよう。盾兵に突かせた後も、鉤の出番がある。',
 '隊長と砲兵を結ぶ列に注目。鉤で引き、押し戻し、もう一度引く。',
 '最初は兵の配置を崩そう。怪盗と鉤兵の位置を交換すると、何が動くだろう。'
];
const scenes=[
 '街の片隅で、噴水のしずくが一粒、落ちた。',
 '止まっていた路面電車が、ひと駅ぶん走った。',
 'パン屋の窓から、焼きたての匂いが昇ってきた。',
 '屋根の上の風見鶏が、くるりと東を向いた。',
 'ショーウィンドウの中で、音楽人形が踊りだす。',
 '六つの鐘。遠くの港から、汽笛が応えた。',
 '塔を追い越して、気球が雲の向こうへ消えた。',
 '雲がほどけた。あの赤い屋根が、ぼくの家だ。',
 '屋根裏で、小さな子猫が寝返りを打った。',
 '朝の仕度を始めた鳥たちの声がする。',
 '最後の針が、金色の王冠に縫いつけられている。',
 '冠から針がほどけ、十二の音がひとつになった。'
];
const icons={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.2',
 menu:'M3 6h18M3 12h18M3 18h18',
 undo:'M4 11l5-5M4 11l5 5M4 11h10q7 0 7 8',
 retry:'M4 11a8 8 0 1 1 1.6 6M4 5v6h6',
 crown:'M3 7l5 4 4-7 4 7 5-4-2 10H5z M5 20h14',
 hint:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4z M10 21h4',
 next:'M3 12h17m-7-7 7 7-7 7',close:'M5 5l14 14M19 5L5 19',
 fast:'M3 5l9 7-9 7zM13 5l9 7-9 7z',
 star:'M12 1l3.1 7.6L23 12l-7.9 3.3L12 23l-3-7.7L1 12l8-3.4z',
 heart:'M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13z',
 up:'M12 21V3m-7 7 7-7 7 7',all:'M12 22V2M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 tower:'M4 21h16M6 21l2-14h8l2 14M6 7l6-6 6 6zM11 11h2m-2 4h2',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};
function icon(key,size=21,fill='none',turn=0){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" style="transform:rotate('+turn*90+'deg)" fill="'+fill+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
}
const btn=(a,text,cl='',title='')=>'<button type="button" class="'+cl+'" data-cmd="'+a+'"'+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+text+'</button>';
const portrait=u=>'<canvas data-unit="'+u+'" width="108" height="108"></canvas>';
function faces(parent){
 for(const c of parent.querySelectorAll('[data-unit]'))Actors.draw(c.getContext('2d'),c.dataset.unit,54,55,101,.2,{idle:false})
}
// 末尾は保存形式の版。表示バージョンや作品名の変更では変えない。
const KEY='onePromptWorlds.beyond6.v1';
let data={record:{},sound:true,fast:false,index:0,path:[],started:false,ended:false},canSave=true;
try{
 const raw=JSON.parse(localStorage.getItem(KEY));
 if(raw&&Number.isInteger(raw.index)&&L[raw.index]&&Array.isArray(raw.path)&&raw.path.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isInteger))&&raw.record&&typeof raw.record==='object')data={...data,...raw};
}catch{canSave=false}
let idx=data.index,state,history=[],select=0,hover=-1,rowHover=0;
let mode='title',modal='',returnTo='',anim=null,log=[],noticeTimer,winTime=0;
const count=()=>Object.values(data.record).filter(t=>t.gold).length;
const cleared=i=>!!data.record[i],available=i=>i===0||cleared(i-1);
const fx=(name,n)=>Music.fx(name,n);
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(data))}catch{canSave=false}
}
function toast(msg){
 clearTimeout(noticeTimer);$('notice').textContent=msg;
 noticeTimer=setTimeout(()=>$('notice').textContent='',2400)
}
function resize(){
 const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);
 for(const id of ['sky','cover']){
   const c=$(id);c.width=Math.round(w*d);c.height=Math.round(h*d);c.getContext('2d').scale(d,d)
 }
 const style=document.documentElement.style;
 style.setProperty('--scale',Math.min((w-36)/1100,(h-20)/770));
 style.setProperty('--ts',Math.min(w/1190,h/705))
}
function soundButton(){
 return btn('sound',icon(data.sound?'sound':'mute',23),'solo dark sound',data.sound?'音を消す（M）':'音を出す（M）')
}
function toggle(){
 data.sound=!data.sound;Music.mute(!data.sound);save();
 document.querySelectorAll('button.sound').forEach(b=>b.outerHTML=soundButton());
 if(data.sound)fx('select')
}
function hide(){
 $('shade').hidden=true;modal='';$('dialog').innerHTML='';$('shade').className=''
}
function show(key,html,cls='',closable=false){
 modal=key;$('shade').hidden=false;
 $('shade').className=key==='end'?'ending':'';
 const el=$('dialog');el.className='plate '+cls;
 el.innerHTML=html+(closable?btn('close',icon('close'),'close no-bg','閉じる'):'');
 faces(el);hover=-1;rowHover=0;
}
const eye=t=>'<div class="eyebrow">'+t+'</div>';
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
function title(){
 hide();anim=null;mode='title';$('game').hidden=true;$('title').hidden=false;
 $('title').innerHTML=soundButton()+
 '<small class="version">v'+document.documentElement.dataset.version+'</small>'+
 '<div id="marque"><canvas id="crest" width="690" height="212"></canvas>'+eye('CLOCKWORK CAPER')+
 '<h1><span class="wordmark">一手泥棒</span> <span class="subtitle">― 黒猫は夜明けを盗み返す ―</span></h1>'+
 btn('begin',(data.ended?'最初から遊ぶ':data.started?'つづきから':'盗みに入る')+icon('next',25),'gold')+
 '<div class="sub">'+(data.started?btn('map',icon('tower')+'階を選ぶ','dark'):'')+
 btn('help',icon('help')+'遊び方','dark')+'</div></div>';
 Art.crest($('crest'));Music.scene('title',data.index+1)
}
function intro(){
 show('intro',eye('PROLOGUE')+'<h2>朝を盗んだ時計塔</h2>'+
 '<p class="scene">時計塔の王が、街の十二時間を盗んだ。<br>夜は明けず、子猫たちも目を覚まさない。</p>'+
 '<p class="scene">「盗みなら、こっちが本職さ」</p>'+
 '<p>黒猫の怪盗は、丸腰で塔を駆け上がる。<br><strong>敵の技を盗み、各階の隊長を倒そう。</strong></p>'+
 actions(btn('first','第1階へ '+icon('next'),'gold')),'',true)
}
function help(){
 returnTo=modal;
 show('help','<h2>怪盗の手引き</h2><div class="explain">'+
 '<div><b>一手を盗む</b>盤上の敵か右の技を選び、水色の範囲をクリック。<br>怪盗から技を放ち、その敵は今回休み。次の手だけ同じ敵からは盗めない。</div>'+
 '<div><b>一歩動く</b>盗む代わりに、怪盗の隣の光る印をクリック。</div>'+
 '<div><b>赤は敵の予告</b>狙うと、怪盗の行動直後の射線に更新。敵は番号順に技を使う。動いた兵は新しい位置から同じ向きを狙う。歯車は通れず、倒れた兵は休み。</div></div>'+
 '<div class="skilllist">'+['push','gun','king','hook','swap'].map(k=>'<span>'+portrait(k)+'<b>'+R.info[k][1]+'</b>'+R.info[k][2]+'</span>').join('')+'</div>'+
 '<div class="explain"><div><b>勝利条件</b>体力・手数が尽きる前に隊長を倒せば勝利。他の兵の体力は1。隊長に敵の攻撃を一度以上当て、目標手数以内で勝つと金の印を獲得。</div>'+
 '<div>数字で敵を選択、矢印で発動・移動。右クリックか Esc で解除。<br>Z で一手戻し、R でやり直し、Space で演出を早送り。</div></div>'+
 actions(btn('close','わかった','gold')),'help',true)
}
function map(){
 returnTo=modal;
 show('map',eye('THE CLOCK TOWER')+'<h2>階を選ぶ</h2><div class="map">'+L.map((l,i)=>{
   const r=data.record[i],unlocked=available(i);
   return '<button '+(unlocked?'data-cmd="floor-'+i+'"':'disabled')+' class="'+(idx===i?'here':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+
    (unlocked?l.name:icon('lock'))+'<small>'+(r?(r.gold?icon('star',15,'currentColor')+' ':'')+'最短 '+r.steps+'手':unlocked?'未突破':'')+'</small></button>'
 }).join('')+'</div><p>金の印　'+count()+' / 12</p><div>各階は最初の配置から。移動すると現在の手順は上書きされます。</div>'+
 actions(btn('close','戻る'),cleared(11)?btn('ending','結末を観る','gold'):''),'wide',true)
}
function menu(){
 show('menu',eye('PAUSE')+'<h2>時計塔の踊り場</h2><p>'+(canSave?'今の一手まで自動保存しています。':'この環境では保存が利用できません。')+'</p>'+
 actions(btn('backtitle','タイトル'),btn('map','階を選ぶ'),btn('close','続ける','gold')),'',true)
}
function close(){
 const old=modal;hide();if((old==='map'||old==='help')&&returnTo){
  const key=returnTo;returnTo='';
  if(key==='menu')menu();else if(key==='end')ending();else if(key==='win'||key==='lose')result()
 }
 if(mode==='play'&&!modal)updateUI()
}
function endText(){
 return '<p class="scene">街中の時計が、いっせいに動きだした。<br>屋根裏の窓から、朝の光がこぼれる。</p>'+
 '<p class="scene">「おはよう。ごはん、まだ？」</p>'+
 '<p class="scene">十二時間を取り返した怪盗は、<br>子猫たちにベッドを盗まれていた。</p>'
}
function ending(){
 mode='end';if(idx===11&&state?.out==='win')data.ended=true;save();$('game').hidden=true;$('title').hidden=true;
 Music.scene('end',12);
 show('end',eye('FIN')+'<h2>おはよう、泥棒さん</h2>'+endText()+
 '<div class="medal">'+icon('star',23,'currentColor')+' 金の印　'+count()+' / 12'+(count()===12?'　時を極めし怪盗':'')+'</div>'+
 actions(btn('backtitle','タイトル'),btn('map','階を選ぶ','gold')),'end')
}
function enter(i,path=[]){
 hide();mode='play';idx=i;data.index=i;data.started=true;data.ended=false;data.path=[];
 state=R.start(L[i]);history=[];log=[];anim=null;select=0;hover=-1;rowHover=0;
 for(const [src,d] of path){
  if(!R.moves(state).some(a=>a.source===src&&a.d===d))break;
  history.push({state,log});data.path.push([src,d]);const r=R.play(state,src,d);state=r.s;log=r.events
 }
 $('title').hidden=true;$('game').hidden=false;
 $('floorName').textContent=L[i].name;
 $('floorNo').textContent='第 '+String(i+1).padStart(2,'0')+' 階　/　12';
 $('hours').innerHTML=L.map((_,k)=>'<span class="'+(k===i?'now':k<i?'past':'')+'"></span>').join('');
 $('nav').innerHTML=btn('speed',icon('fast',18)+(data.fast?'×2':'×1'),'dark','演出速度を変更')+
 btn('help',icon('help',20)+'遊び方','dark')+soundButton()+btn('menu',icon('menu',23),'solo dark','メニュー');
 Art.dial($('clock'),i,i);updateUI();Music.scene('play',i+1);save();
 if(!canSave)toast('保存できない環境です。閉じると進行が失われます。');
 if(state.out)result()
}
function back(){
 if(!history.length)return;
 anim=null;hide();const h=history.pop();state=h.state;log=h.log;data.path.pop();select=0;hover=-1;rowHover=0;
 updateUI();Music.scene('play',idx+1);fx('undo');save()
}
function result(){
 const won=state.out==='win',s=state;
 if(won){
  const old=data.record[idx]||{},gold=s.turn<=pars[idx]&&s.cross>0;
  data.record[idx]={steps:Math.min(old.steps||Infinity,s.turn),gold:old.gold||gold};save();
  winTime=performance.now();
  show('win',eye('FLOOR '+String(idx+1).padStart(2,'0')+'  /  12')+'<canvas id="dial" width="320" height="320"></canvas>'+
   '<h2>時を取り戻した</h2><p class="scene">'+scenes[idx]+'</p>'+
   '<div class="tally"><span>手数<b>'+s.turn+'</b></span><span>隊長への同士討ち<b>'+s.cross+'</b></span><span>被弾<b>'+(2-s.units[0].hp)+'</b></span></div>'+
   '<div class="medal '+(gold?'':'dim')+'">'+icon('star',21,gold?'currentColor':'none')+(gold?'金の印を獲得':'金の印の条件')+'  ·  敵の攻撃を隊長に当て、'+pars[idx]+'手以内</div>'+
   '<p class="next">'+(idx===11?'頂上　最後の鐘':'次の階　'+L[idx+1].name)+'</p>'+
   actions(btn('retry','もう一度'),btn('next',(idx===11?'塔の頂上へ':'次の階へ')+icon('next'),'gold'))+btn('replay','一手を再生','plain')+btn('map','階を選ぶ','plain'));
  Art.dial($('dial'),idx,idx);
 }else{
  const death=state.out==='ko',e=log.at(-1);
  const why=death?e.actor+'番・'+R.info[state.units[e.actor].kind][0]+'の「'+R.info[e.kind][1]+'」で体力が尽きた。':'隊長の体力は、あと'+R.king(s).hp+'。';
  show('lose',eye('REWIND')+'<h2>'+(death?'怪盗、捕まる':'鐘が鳴った')+'</h2><p>'+why+'</p><p>時計を戻して、別の一手を試そう。</p>'+
   actions(btn('retry','やり直す'),btn('undo',icon('undo')+'一手戻す','gold'))+
   btn('replay','一手を再生','plain')+btn('map','階を選ぶ','plain'))
 }
 Music.scene(won?'win':'lose',idx+1);fx(won?'clear':'fail')
}

function status(s){
 const lives=(u,who)=>'<span class="'+u.kind+'"><label>'+who+'</label>'+Array.from({length:u.max},(_,i)=>icon('heart',18,i<u.hp?'currentColor':'none')).join('')+'</span>';
 $('stats').innerHTML='<div class="bar"><div class="goal">'+icon('crown',26)+'隊長を倒せ</div><span class="remain '+(s.left===1?'last':'')+'">残り <b>'+s.left+'</b> 手</span></div>'+
 '<div class="life">'+lives(s.units[0],'怪盗')+lives(R.king(s),'隊長')+'</div>'+
 '<div class="contract">'+icon('star',14,s.cross&&s.turn<=pars[idx]?'currentColor':'none')+' 金の印　敵の攻撃を隊長に当て、'+pars[idx]+'手以内</div>'
}
function forecastText(u,s=state){
 const a=R.forecast(s,u.id),hit=a.hits.map(h=>R.info[s.units[h.id].kind][0]).join('・');
 return (a.d===4?'四方':R.dirs[a.d])+'へ'+R.info[u.kind][1]+'　'+(hit||'空振り')
}
function queue(s){
 const alive=s.units.slice(1).filter(u=>u.hp);
 const simple={push:'隣に一撃、奥へ押す',gun:'直線の先頭に一撃',hook:'直線の先頭を隣へ',swap:'直線の先頭と交換',king:'四方の隣に一撃'};
 $('queue').className='count'+alive.length;
 $('queue').innerHTML='<div class="qtitle"><span>敵の行動順</span><small>赤い矢印は今回の予告</small>'+(history.length&&!anim?btn('replay','直前の一手を見る','review'):'')+'</div><div class="order">'+alive.map(u=>{
   const current=R.bearing(s,u),other=u.pattern.length>1;
   const info=R.info[u.kind];
   return '<button class="row" data-id="'+u.id+'" aria-label="'+u.id+'番 '+info[0]+' '+forecastText(u,s)+'">'+
    '<span class="num">'+u.id+'</span>'+portrait(u.kind)+'<span class="skill">'+info[1]+(alive.length<=4?'<small>'+simple[u.kind]+'</small>':'')+'</span>'+
    '<span class="dir">'+icon(current===4?'all':'up',22,'none',current)+
    (other?'<span class="then">次'+icon('up',17,'none',+u.pattern[(s.turn+1)%2])+'</span>':'')+
    '</span><span class="pick"></span></button>'
 }).join('')+'</div>';
 faces($('queue'))
}
function view(){
 const s=anim?anim.board:state;
 const actions=anim?[]:R.moves(s).filter(a=>a.source===select);
 const aim=actions.find(a=>a.cells.includes(hover));
 const hot=anim?0:rowHover||(!aim&&R.at(s,hover)?.id)||0;
 return {s,actions,aim,hot,hover,select,active:anim?.active,off:anim?.source,progress:anim?.progress||0,steal:anim?.steal,combo:anim?.combo||0}
}
function guide(title,body,cl='',cancel=false){
 const value='<h3 class="'+cl+'">'+title+(cancel?btn('cancel','解除  ×','cancel'):'')+'</h3><p>'+body+'</p>';
 if($('guide').innerHTML!==value)$('guide').innerHTML=value
}
function reminder(){
 if(idx===0&&state.turn===0)return '盤上の敵か、右の「盗む」を選ぼう。<br>敵の攻撃は、敵同士でも当たる。';
 if(idx===1&&!state.turn)return '怪盗の隣の光る印で一歩移動。<br>砲弾は最初の相手に当たって止まる。';
 if(idx===2&&!state.turn)return '鉤は離れた相手を手前まで引き寄せる。<br>歯車のマスは通れない。';
 if(idx===3&&!state.turn)return '「次」の矢印がある兵は、毎手、二つの向きを交互に狙う。盗まれても向きは変わる。';
 if(idx===4&&!state.turn)return '鏡を盗むと、直線上の相手と入れ替わる。<br>敵は移動先から同じ方向に技を放つ。';
 if(state.turn===1&&idx<=2&&state.stolen>0)return '同じ敵からは連続で盗めない。<br>次の一手で、鍵が外れる。';
 if(state.left===1)return '最後の一手。隊長を倒せば即座に勝利。<br>間に合わなくても一手戻せる。';
 return '敵から技を一つ盗むか、隣の光る印へ移動。<br>敵を指すと技の効果と狙いを確認できる。'
}
function refresh(){
 if(mode!=='play')return;
 const {s,actions,aim,hot,active}=view();
 $('queue').querySelector('.qtitle small').textContent=anim?'番号順に行動中':aim?'赤は操作直後の予告':'赤い矢印は今回の予告';
 for(const row of $('queue').querySelectorAll('.row')){
  const id=+row.dataset.id,lock=id===s.stolen,off=id===(anim?.source||select);
  row.className='row'+(id===hot?' over':'')+(off?' chosen':'')+(id===active?.actor?' current':'')+(lock?' locked':'')+(!s.units[id].hp?' spent':'');
  row.querySelector('.pick').textContent=!s.units[id].hp?'撃破':off?'休み':anim?(active?.actor===id?'発動':active?.actor>id?'完了':'待機'):lock?'施錠':'盗む';
 }
 for(const cell of $('cells').children){
  const p=+cell.dataset.p,u=R.at(s,p);
  cell.className=!anim&&(u?.id||actions.some(a=>a.cells.includes(p))||select&&p===s.units[0].p)?'go':''
 }
 if(anim)return;
 if(select){
  const u=s.units[select],info=R.info[u.kind];
  let body=info[2];
  if(aim){
   const hit=aim.hits[0];
   if(!hit)body='ここに撃つと空振り。盗んだ相手の行動は止まる。';
   else{
    const v=s.units[hit.id];
    if(aim.kind==='push')body=R.info[v.kind][0]+'に1ダメージ。'+(v.hp===1?'この一撃で撃破。':hit.p===hit.to?'奥がふさがっているため押せない。':R.dirs[aim.d]+'へ1マス押し出す。');
    else if(aim.kind==='king')body=aim.hits.map(h=>R.info[s.units[h.id].kind][0]).join('・')+'に1ダメージ。';
   }
  }
  guide(select+'番の「'+info[1]+'」を盗む',body+'<br><strong>水色のマスをクリックで発動</strong>','',true);return
 }
 if(hot){
  const u=s.units[hot],info=R.info[u.kind];
  guide(hot+'番 '+info[0]+'　'+(hot===s.stolen?'次の手で解錠':'クリックで盗む'),info[2]+'<br><strong>予告　'+forecastText(u)+'</strong>');return
 }
 if(aim){
  const after=R.preview(s,aim);
  const threat=after.units.slice(1).filter(u=>u.hp&&R.forecast(after,u.id).cells.includes(hover));
  guide('一歩移動　'+R.dirs[aim.d]+'へ','この手は盗まず、すべての敵が動く。<br>'+(threat.length?'このマスを狙うのは '+threat.map(u=>u.id+'番').join('・')+'。':'クリックで移動する。'));return
 }
 guide(state.left===1?'残り一手':state.turn?'次の一手を選ぼう':'技を盗むか、一歩動く',reminder(),state.left===1?'bad':'')
}
function updateUI(){
 status(state);queue(state);
 $('tools').innerHTML=btn('undo',icon('undo',19)+'一手戻す <kbd>Z</kbd>')+
 btn('retry',icon('retry',18)+'やり直す <kbd>R</kbd>')+btn('hint',icon('hint',18)+'ヒント','hint');
 $('tools').firstChild.disabled=!history.length;
 for(const el of $('cells').children){
  const p=+el.dataset.p,u=R.at(state,p);
  el.setAttribute('aria-label',(Math.floor(p/5)+1)+'行'+(p%5+1)+'列 '+(u?(u.id?u.id+'番 ':'')+R.info[u.kind][0]+' 残り体力'+u.hp:state.walls.includes(p)?'歯車':'空き'))
 }
 refresh()
}
function pick(id){
 const u=state.units[id];
 if(!u?.hp)return;
 if(id===state.stolen){toast('同じ敵からは連続で盗めません。次の一手で解錠します。');return}
 select=select===id?0:id;fx(select?'select':'cancel');hover=-1;refresh()
}
function clickCell(p){
 const a=R.moves(state).find(a=>a.source===select&&a.cells.includes(p));
 if(a){commit(a);return}
 const u=R.at(state,p);
 if(u?.id){pick(u.id);return}
 if(select){pick(0);return}
 if(u)toast('怪盗の隣の光る印を選ぶと、一歩移動できます。');
 else if(state.walls.includes(p))toast('歯車は通れません。射線もここで止まります。');
 else toast('敵を選んで技を盗むか、怪盗の隣の光る印で移動します。')
}
// 作戦メモでは、今の局面から一手だけ尋ねられる。
function suggest(){
 let layer=[{s:state,first:null}];
 for(let i=0;i<state.left;i++){
  const next=[],seen=new Set();
  for(const {s,first} of layer){
   const effects=new Set();
   for(const a of R.moves(s)){
    const effect=a.source+':'+(a.source?a.hits.map(h=>h.id).join(','):a.d);
    if(effects.has(effect))continue;
    effects.add(effect);
    const b=R.play(s,a.source,a.d,false).s;
    if(b.out==='win')return first||a;
    if(b.out)continue;
    const k=b.units.map(u=>u.hp?u.p+u.hp*25:-1).join(',')+':'+b.stolen;
    if(seen.has(k))continue;
    seen.add(k);next.push({s:b,first:first||a})
   }
  }
  layer=next
 }
}
function hint(more=false){
 let msg=notes[idx];
 if(more){
   const a=suggest();
   msg=a?(a.source?a.source+'番の「'+R.info[a.kind][1]+'」を盗み、'+(a.d===4?'水色の隣のマスで':R.dirs[a.d]+'に向けて')+'発動してみよう。':R.dirs[a.d]+'へ一歩、移動してみよう。'):
   '今の配置からは手数内に届かない。<br>一手ずつ戻して、別の作戦を試そう。'
 }
 show('hint',eye('HINT')+'<h2>'+(more?'次の一手の例':'作戦メモ')+'</h2><p>'+msg+'</p>'+
 actions(more?'':btn('more','一手だけ見る'),btn('close','盤面へ戻る','gold')),'',true)
}
function replay(){
 if(!history.length||anim)return;
 hide();Music.scene('play',idx+1);
 select=0;hover=-1;rowHover=0;
 anim={replaying:true,source:log[0].source,queue:[...(log[0].source?[null]:[]),...log],board:history.at(-1).state,final:state,combo:0};
 queue(anim.board);phase(performance.now())
}
function commit(a){
 const result=R.play(state,a.source,a.d);
 history.push({state,log});data.path.push([a.source,a.d]);save();
 select=0;hover=-1;rowHover=0;log=result.events;
 anim={source:a.source,queue:[...(a.source?[null]:[]),...log],board:state,final:result.s,combo:0};
 $('tools').firstChild.disabled=false;
 phase(performance.now())
}
function phase(now){
 const v=anim;
 if(!v.queue.length){
  state=v.final;anim=null;updateUI();
  if(state.out)result();else fx('tick');
  return
 }
 const a=v.queue.shift();v.active=a;v.steal=a?0:v.source;v.time=now;v.progress=0;v.impacted=false;
 status(v.board);refresh();
 if(!a){
   fx('steal');v.ms=360;
   guide('一手拝借！',v.source+'番の「'+R.info[v.board.units[v.source].kind][1]+'」を盗んだ。<br>この兵は今回休み。');return
 }
 const target=a.hits.map(h=>R.info[v.board.units[h.id].kind][0]).join('・');
 const ff=a.actor&&a.hits.some(h=>h.id&&h.damage);
 if(a.hits.some(h=>h.damage&&v.board.units[h.id].kind==='king'))v.combo++;
 const over=a.after.out;
 v.ms=a.kind==='cat'?280:!a.hits.length?210:over?860:ff?675:535;
 fx(a.kind==='cat'?'step':!a.hits.length?'tick':a.kind);
 const text=a.kind==='cat'?'怪盗が'+R.dirs[a.d]+'に一歩移動。':!target?'空振り。':a.kind==='swap'?target+'と位置を交換。':a.kind==='hook'?target+'を手前まで引き寄せた。':target+'に1ダメージ。';
 guide((a.actor?a.actor+'番 '+R.info[v.board.units[a.actor].kind][0]:'怪盗')+'　'+R.info[a.kind][1],
 (ff?'<strong>同士討ち！</strong> ':'')+text+(v.combo>=2?'<br>隊長に'+v.combo+'連撃！':''))
}
function tick(now){
 if(!anim)return;
 const v=anim,a=v.active;
 v.progress=Math.min(1,(now-v.time)/v.ms*(data.fast&&!v.replaying?2:1));
 if(v.progress>=.43&&a&&!v.impacted){
   v.impacted=true;status(a.after);
   if(a.hits.some(h=>h.damage)){
    if(a.hits.some(h=>!h.id))fx('hurt');
    else if(a.actor)fx('chain',v.combo||1);
    else fx('hit');
    if(a.after.out==='win')fx('break');
   }
 }
 if(v.progress>=1){if(a)v.board=a.after;phase(now)}
}
function skip(){
 if(!anim)return;
 anim.queue=[];phase(performance.now())
}

function command(a){
 if(a==='sound'){toggle();return}
 if(a==='speed'){
   data.fast=!data.fast;save();fx('select');$('nav').firstElementChild.innerHTML=icon('fast',18)+(data.fast?'×2':'×1');return
 }
 if(anim&&a==='replay')return;
 if(anim&&!['undo','retry'].includes(a)){skip();if(modal)return}
 if(a!=='undo')fx('select');
 switch(a){
  case 'begin':if(data.ended)intro();else if(data.started)enter(data.index,data.path);else intro();break;
  case 'first':fx('start');enter(0);break;
  case 'help':help();break;
  case 'menu':menu();break;
  case 'hint':hint();break;
  case 'more':hint(true);break;
  case 'map':map();break;
  case 'close':close();break;
  case 'cancel':pick(0);break;
  case 'undo':back();break;
  case 'replay':replay();break;
  case 'retry':enter(idx);fx('undo');break;
  case 'backtitle':title();break;
  case 'ending':fx('final');ending();break;
  case 'next':if(idx===11){fx('final');ending()}else enter(idx+1);break;
  default:if(a.startsWith('floor-'))enter(+a.slice(6));
 }
}
$('cells').innerHTML=Array.from({length:25},(_,i)=>'<button type="button" data-p="'+i+'"></button>').join('');
function hoverOn(el){
 if(modal||mode!=='play'||anim)return;
 const p=el?.closest('[data-p]'),r=el?.closest('[data-id]');
 const q=p?+p.dataset.p:-1,id=r?+r.dataset.id:0;
 if(hover===q&&rowHover===id)return;
 hover=q;rowHover=id;refresh()
}
document.addEventListener('pointerover',e=>hoverOn(e.target));
document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hoverOn(null)});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hoverOn(e.target)});
document.addEventListener('pointerdown',()=>Music.unlock());
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||modal&&!$('dialog').contains(b))return;
 Music.unlock();
 if(b.dataset.cmd){command(b.dataset.cmd);return}
 if(mode!=='play'||anim||modal)return;
 if(b.dataset.p!=null)clickCell(+b.dataset.p);
 else if(b.dataset.id)pick(+b.dataset.id)
});
document.addEventListener('contextmenu',e=>{
 if(mode==='play'&&!modal){e.preventDefault();if(select&&!anim)pick(0)}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 Music.unlock();
 const k=e.key.toLowerCase();
 if(k==='m'){toggle();return}
 if(k==='tab'&&modal){
  const items=Array.from($('dialog').querySelectorAll('button:enabled'));
  e.preventDefault();let j=items.indexOf(document.activeElement);
  items[(j<0?0:(j+items.length+(e.shiftKey?-1:1))%items.length)].focus();return
 }
 if(k==='enter'&&document.activeElement.matches('button:focus-visible')&&(!modal||$('dialog').contains(document.activeElement)))return;
 if(k==='enter'||k===' ')e.preventDefault();
 if(modal){
   if(k==='escape'&&$('dialog').querySelector('.close'))close();
   else if(k==='enter')$('dialog').querySelector('.gold')?.click();
   else if(k==='z'&&modal==='lose')back();
   else if(k==='r'&&['win','lose'].includes(modal))enter(idx);
   return
 }
 if(mode==='title'){if(k==='enter')command('begin');return}
 if(k==='z'){back();return}
 if(k==='r'){command('retry');return}
 if(anim){if(k===' ')skip();return}
 if(k==='escape'){if(select)pick(0);else menu();return}
 if(k==='h'){hint();return}
 if(/^[1-5]$/.test(k)){pick(+k);return}
 const d=['arrowup','arrowright','arrowdown','arrowleft'].indexOf(k);
 if(d>=0||k==='enter'){
   const a=R.moves(state).find(a=>a.source===select&&(a.d===d||a.d===4));
   if(a)commit(a)
 }
});
function scene(now){
 const w=innerWidth,h=innerHeight,t=now/1000;
 Scenery.draw($('sky').getContext('2d'),w,h,t,mode==='title'?data.index+1:idx+1,mode);
 const c=$('cover').getContext('2d');c.clearRect(0,0,w,h);
 if(mode==='title'||mode==='end'){
   if(mode==='title')Actors.hero(c,w*.713,h*.511+Math.sin(t*1.75)*h*.006,Math.min(w*.47,h*.75),t);
   else Morning(c,w*.739,h*.52,Math.min(w*.488,h*.83),t)
 }else{
   tick(now);
   const vm=view();
   Art.draw($('board'),vm,t);Art.effects($('effects'),vm,t);
   if(modal==='win'){
     const k=Art.ease((now-winTime)/950);
     Art.dial($('dial'),idx+k,idx+1);Art.dial($('clock'),idx+k,idx+1)
   }
 }
}
let lastFrame=0;
function frame(now){
 if(now-lastFrame>(anim?12:30)){
   lastFrame=now;scene(now)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',resize);
resize();Music.mute(!data.sound);title();requestAnimationFrame(frame)
})();
