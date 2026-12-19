(() => {
'use strict';
const $=id=>document.getElementById(id),R=ClockRules,L=Floors;
const pars=[1,2,2,4,3,5,1,4,4,6,5,5];
const notes=[
 '槍突きで、影の主をひとマス押せるよ。その先を通る、赤い矢印が見えるかい？',
 '火球は最初の相手に当たる。リラ、きみがその道をふさいでない？',
 '糸引きなら、遠くの影の主も隣までひとっ飛び。反撃は一度なら平気さ。',
 '火球の道をふさぐ敵をどけよう。重装騎士のいる場所から、影の主を狙えるね。',
 '鏡渡りで相手と場所を交換できる。いま、きみの足元を狙ってるのは誰かな？',
 '鏡狐を動かすと、入れ替わる相手も変わるよ。次は同じ横の列に影の主を迎えよう。',
 '影の主の向こうで、魔女が二人、お互いを狙ってる。間に何か挟んだら……？',
 '最初の火球で道があくよ。ひと足で、横に糸を伸ばせる場所へ行こう。',
 '鏡渡りで敵の居場所を借りてみよう。遠くの影の主まで、ぐっと近づけるよ。',
 'どこに影の主を引くか、考えよう。騎士に突かせた後も、まだ糸の出番はあるよ。',
 '影の主と魔女を結ぶ列に注目。引いて、押し戻して、もう一度引くのさ。',
 'まずは相手の並びを崩そう。糸蜘蛛ときみが場所を入れ替えたら、どうなるかな？'
];
const scenes=[
 '村の小さな窓に、ひとつ、またひとつ。\n家族の灯りがともった。',
 '梢を抜けた月明かりの下で、\n眠っていた小鳥が羽をふるわせた。',
 '白い繭がそっとほどけて、\n星に似た蛾が、ふたりの先を飛んでいく。',
 '水車が、ことりと動いた。\n川下から、焼きたてのパンの匂い。',
 '波紋が消えると、湖の中にも\nもうひとつの星空が広がった。',
 '帰り道を見つけた小舟が、\n忘れかけていた舟歌を運んできた。',
 '丘を渡る風が、草の穂といっしょに\nノクスのひげをくすぐった。',
 'こぼれた花びらが、空へ、空へ。\n一枚だけ、リラの髪にとまった。',
 '雲の向こうで、橋のランタンが灯る。\nその先に、王城の尖塔が見えた。',
 '重い門がひらき、門番の足元に\nお辞儀をする影が戻った。',
 '廊下を走る、ふたりぶんの足音。\n「リラ。もう、ひと縫いだよ」',
 '王の足元で、最後の結び目がほどけた。\n窓の向こうで、黒い月が欠けてゆく。'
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
 map:'M2 5L8 2L16 5L22 2V19L16 22L8 19L2 22ZM8 2V19M16 5V22',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'
};
function icon(key,size=21,fill='none',turn=0){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" style="transform:rotate('+turn*90+'deg)" fill="'+fill+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
}
const btn=(a,text,cl='',title='')=>'<button type="button" class="'+cl+'" data-cmd="'+a+'"'+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+text+'</button>';
const portrait=u=>'<canvas data-unit="'+u+'" width="108" height="108"></canvas>';
function faces(parent){
 for(const c of parent.querySelectorAll('[data-mood]'))Storybook.nox(c.getContext('2d'),96,97,182,0,c.dataset.mood);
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
 const compact=w/h<=.84;
 style.setProperty('--scale',compact?Math.min((w-12)/660,(h-12)/1290):Math.min((w-32)/1100,(h-20)/770));
 style.setProperty('--ds',Math.min((w-20)/550,(h-24)/730));
 style.setProperty('--wide',Math.min((w-20)/(w<=790?555:760),(h-24)/(w<=790?840:745)));
 style.setProperty('--ts',w<h?Math.min(w/650,h/1190):Math.min(w/1250,h/715));
 style.setProperty('--end',w<h?Math.min((w-16)/550,h/1230):Math.min((w-20)/1130,(h-30)/550))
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
// 表紙の月と針。金の糸で結んだ二つの輪をロゴの上に置く。
const crest='<svg id="crest" viewBox="0 0 410 114" aria-hidden="true">'+
 '<defs><linearGradient id="foil" x1=".2" y1="0" x2=".1" y2="1"><stop stop-color="#fff9c9"/><stop offset=".48" stop-color="#efb358"/><stop offset=".76" stop-color="#fffccb"/><stop offset="1" stop-color="#fdb058"/></linearGradient></defs>'+
 '<g stroke="url(#foil)" fill="none"><path d="M5 78Q37 54 89 71C180 108 197 25 144 49C108 68 198 119 264 55S263 105 322 75Q361 55 405 78" stroke-width="2.3"/>'+
 '<path d="M48 70C124 130 150 13 207 54S308 95 361 70M115 72Q166 19 200 31" stroke-dasharray="3 4"/>'+
 '<path d="M206 13A43 43 0 1 0 246 73A39 39 0 0 1 206 13" fill="url(#foil)"/>'+
 '<path d="M0 79Q20 59 55 69Q30 68 0 79M410 79Q390 59 351 69Q380 68 410 79" fill="#ffd982"/>'+
 '<path d="M26 70l9 -13l-2 11M44 65l13 -12l-4 14M384 70l-9 -13l2 11M365 65l-13 -12l4 14" fill="#b1ebe8"/>'+
 '<g transform="rotate(42 219 50)"><path d="M217 99L211 2Q218 -16 224 2Z M215 4L218 27L221 4Q218 -4 215 4" fill-rule="evenodd" fill="url(#foil)"/></g></g>'+
 '<path fill="#fff7c3" d="M213 22Q214 42 228 43Q214 45 213 65Q212 45 198 43Q212 42 213 22M101 36l3 11l9 3l-9 3l-3 11l-3 -11l-9 -3l9 -3M302 29l3 12l10 3l-10 3l-3 12l-3 -12l-10 -3l10 -3"/>'+
 '<path d="M207 85l9 12l-9 14l-9 -14Z" fill="#79fbd4" stroke="#fff4a8" stroke-width="2"/></svg>';
const nox=(mood='guide')=>'<canvas class="nox" data-mood="'+mood+'" width="192" height="162" aria-label="ノクス"></canvas>';
function title(){
 hide();cancelAction();mode='title';$('game').hidden=true;$('title').hidden=false;
 $('title').innerHTML=soundButton()+
 '<small class="version">v'+document.documentElement.dataset.version+'</small>'+
 '<div id="marque">'+crest+
 '<h1><span>影縫</span><span class="kana">いの</span><span>少女</span></h1>'+eye('SHADOW STITCH')+
 '<p>敵の影を奪い、その技をわが手に。</p>'+
 btn('begin',(data.ended?'最初から遊ぶ':data.started?'つづきから':'旅をはじめる')+icon('next',25),'gold')+
 '<div class="sub">'+(data.started?btn('map',icon('map')+'ステージ選択','dark'):'')+
 btn('help',icon('help')+'遊び方','dark')+'</div></div>';
 Music.scene('title',data.index+1)
}
function intro(){
 show('intro',eye('PROLOGUE')+'<h2>影のない少女</h2>'+
 '<p class="scene">黒い月が昇った夜、王国の影は暴れだし、<br>持ち主たちを操りはじめた。</p>'+
 '<p class="scene">影を持たない少女リラは、金の針を手にした。<br>「私の足元になら、みんなの影を縫える」</p>'+
 '<div class="advice">'+nox('wink')+'<div><b>ノクス</b>影には持ち主の技が宿るんだ。<br>きみの<strong>影縫い</strong>で借りちゃおう。<br>さあ、影の王がいる王城へ！</div></div>'+
 actions(btn('first','星灯りの村へ '+icon('next'),'gold')),'intro',true)
}
function help(){
 returnTo=modal;
 show('help','<h2>'+nox('wink')+'ノクスの手引き</h2><div class="explain">'+
 '<div><b>影縫い</b>敵か技を選び、水色のマスを押すと、リラの位置から技を使えるよ。影を奪われた敵はこの手ではお休み。次の一手だけ同じ敵の影は奪えない。</div>'+
 '<div><b>一歩動く</b>影を使わずに動くなら、隣の光る星を押そう。</div>'+
 '<div><b>赤い予告</b>影は本体より先に動く。狙うとリラの行動直後の予告に変わるよ。敵は番号順に、移動後も同じ向きで攻撃。封晶は移動も技も遮るよ。</div></div>'+
 '<div class="skilllist">'+['push','gun','hook','swap','king'].map(k=>'<span>'+portrait(k)+'<em>'+R.info[k][0]+'</em><b>'+R.info[k][1]+'</b>'+R.info[k][2]+'</span>').join('')+'</div>'+
 '<div class="explain"><div><b>勝利条件</b>体力・手数が尽きる前に影の主を倒すと全員を解放できる。ほかの敵の体力は1。敵の攻撃を影の主に当て、目標手数以内で勝てば金の印！</div>'+
 '<div>数字で敵を選び、矢印で発動・移動。右クリックか Esc で解除。<br>Z で一手戻す、R でやり直す、Space で演出を送る。</div></div>'+
 actions(btn('close','わかった','gold')),'help',true)
}
function map(){
 returnTo=modal;
 show('map',eye('THE JOURNEY')+'<h2>ステージ選択</h2><div class="map">'+L.map((l,i)=>{
   const r=data.record[i],unlocked=available(i);
   return '<button '+(unlocked?'data-cmd="floor-'+i+'"':'disabled')+' class="'+(idx===i?'here':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+
    (unlocked?l.name:icon('lock'))+'<small>'+(r?(r.gold?icon('star',15,'currentColor')+' ':'')+'最短 '+r.steps+'手':unlocked?'未クリア':'')+'</small></button>'
 }).join('')+'</div><p>金の印　'+count()+' / 12</p><div>選んだステージの最初から始まり、いまの手順は上書きされます。</div>'+
 actions(btn('close','戻る'),cleared(11)?btn('ending','結末を観る','gold'):''),'wide',true)
}
function menu(){
 show('menu',eye('PAUSE')+'<h2>旅のひと休み</h2><p>'+(canSave?'今の一手まで自動保存しています。':'この環境では保存が利用できません。')+'</p>'+
 actions(btn('backtitle','タイトル'),btn('map','ステージ選択'),btn('close','続ける','gold')),'menu',true)
}
function close(){
 const old=modal;hide();if((old==='map'||old==='help')&&returnTo){
  const key=returnTo;returnTo='';
  if(key==='menu')menu();else if(key==='end')ending();else if(key==='win'||key==='lose')result()
 }
 if(mode==='play'&&!modal)updateUI()
}
function endText(){
 return '<p class="scene">王国に朝が来た。\n人も、魔物も、自分の影と歩きだす。</p>'+
 '<p class="scene">「ねえ、ノクス。私にも影ができたみたい」\n「失礼な。ぼくは、きみの相棒だろ？」</p>'+
 '<p class="scene">リラの腕の中で、黒いしっぽが揺れた。</p>'
}
function ending(){
 cancelAction();mode='end';if(idx===11&&state?.out==='win')data.ended=true;save();$('game').hidden=true;$('title').hidden=true;
 Music.scene('end',12);
 show('end',eye('EPILOGUE')+'<h2>ふたりの帰り道</h2>'+endText()+
 '<div class="medal">'+icon('star',23,'currentColor')+' 金の印　'+count()+' / 12'+(count()===12?'　星を縫う少女':'')+'</div>'+
 actions(btn('backtitle','タイトル'),btn('map','ステージ選択','gold')),'end')
}
function enter(i,path=[]){
 hide();mode='play';idx=i;data.index=i;data.started=true;data.ended=false;data.path=[];
 state=R.start(L[i]);history=[];log=[];cancelAction();select=0;hover=-1;rowHover=0;
 for(const [src,d] of path){
  if(!R.moves(state).some(a=>a.source===src&&a.d===d))break;
  history.push({state,log});data.path.push([src,d]);const r=R.play(state,src,d);state=r.s;log=r.events
 }
 $('title').hidden=true;$('game').hidden=false;
 $('floorName').textContent=L[i].name;
 $('floorNo').textContent='STAGE '+String(i+1).padStart(2,'0')+'　/　12';
 $('hours').innerHTML=L.map((_,k)=>'<span class="'+(k===i?'now':k<i?'past':'')+'"></span>').join('');
 $('nav').innerHTML=btn('speed',icon('fast',18)+(data.fast?'×2':'×1'),'dark','演出速度を変更')+
 btn('help',icon('help',20)+'遊び方','dark')+soundButton()+btn('menu',icon('menu',23),'solo dark','メニュー');
 Art.dial($('clock'),i,i);updateUI();Music.scene('play',i+1);save();
 if(!canSave)toast('保存できない環境です。閉じると進行が失われます。');
 if(state.out)result()
}
function back(){
 if(!history.length)return;
 cancelAction();hide();const h=history.pop();state=h.state;log=h.log;data.path.pop();select=0;hover=-1;rowHover=0;
 updateUI();Music.scene('play',idx+1);fx('undo');save()
}
function result(){
 const won=state.out==='win',s=state;
 if(won){
  const old=data.record[idx]||{},gold=s.turn<=pars[idx]&&s.cross>0;
  data.record[idx]={steps:Math.min(old.steps||Infinity,s.turn),gold:old.gold||gold};save();
  winTime=performance.now();
  show('win',eye('STAGE '+String(idx+1).padStart(2,'0')+'  /  12')+'<div class="celebration"><canvas id="dial" width="320" height="320"></canvas>'+nox('joy')+'</div>'+
   '<h2>影の支配を解いた</h2><p class="scene">'+scenes[idx]+'</p>'+
   '<div class="tally"><span>手数<b>'+s.turn+'</b></span><span>主への同士討ち<b>'+s.cross+'</b></span><span>被弾<b>'+(2-s.units[0].hp)+'</b></span></div>'+
   '<div class="medal '+(gold?'':'dim')+'">'+icon('star',21,gold?'currentColor':'none')+(gold?'金の印を獲得':'金の印の条件')+'　敵の攻撃を影の主に当て、'+pars[idx]+'手以内</div>'+
   '<p class="next">'+(idx===11?'黒い月の向こうへ':'次の舞台　'+L[idx+1].name)+'</p>'+
   actions(btn('retry','もう一度'),btn('next',(idx===11?'結末を観る':'次へ進む')+icon('next'),'gold'))+btn('replay','一手を再生','plain')+btn('map','ステージ選択','plain'),'win');
  Art.dial($('dial'),idx,idx);
 }else{
  const death=state.out==='ko',e=log.at(-1);
  const why=death?e.actor+'番・'+R.info[state.units[e.actor].kind][0]+'の「'+R.info[e.kind][1]+'」で体力が尽きた。':'手数切れ。影の主の体力はあと'+R.king(s).hp+'。';
  show('lose',eye('TRY AGAIN')+'<h2>'+(death?'リラ、ひと休み':'影が満ちた')+'</h2><p>'+why+'</p>'+
   '<div class="advice">'+nox('wink')+'<div><b>ノクス</b>糸が絡まったら、ひと目ほどこう。<br>ほら、まだ別の手があるさ。</div></div>'+
   actions(btn('retry','やり直す'),btn('undo',icon('undo')+'一手戻す','gold'))+
   btn('replay','一手を再生','plain')+btn('map','ステージ選択','plain'),'lose')
 }
 Music.scene(won?'win':'lose',idx+1);fx(won?'clear':'fail')
}

function status(s){
 const lives=(u,who)=>'<span class="'+u.kind+'"><label>'+who+'</label>'+Array.from({length:u.max},(_,i)=>icon('heart',18,i<u.hp?'currentColor':'none')).join('')+'</span>';
 $('stats').innerHTML='<div class="bar"><div class="goal">'+icon('crown',26)+'影の主を倒そう</div><span class="remain '+(s.left===1?'last':'')+'">残り <b>'+s.left+'</b> 手</span></div>'+
 '<div class="life">'+lives(s.units[0],'リラ')+lives(R.king(s),'影の主')+'</div>'+
 '<div class="contract">'+icon('star',14,s.cross&&s.turn<=pars[idx]?'currentColor':'none')+' 金の印　敵の攻撃を影の主に当て、'+pars[idx]+'手以内</div>'
}
function forecastText(u,s=state){
 const a=R.forecast(s,u.id),hit=a.hits.map(h=>R.info[s.units[h.id].kind][0]).join('・');
 return (a.d===4?'四方':R.dirs[a.d])+'へ'+R.info[u.kind][1]+'　'+(hit||'空振り')
}
function queue(s){
 const alive=s.units.slice(1).filter(u=>u.hp);
 const simple={push:'隣に一撃、奥へ押す',gun:'直線の先頭に一撃',hook:'直線の先頭を隣へ',swap:'直線の先頭と交換',king:'四方の隣に一撃'};
 $('queue').className='count'+alive.length;
 $('queue').innerHTML='<div class="qtitle"><span>敵の行動順</span><small>赤い矢印は今回の予告</small>'+(history.length&&!anim?btn('replay','一手を再生','review'):'')+'</div><div class="order">'+alive.map(u=>{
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
 return {s,actions,aim,hot,hover,select,active:anim?.active,off:anim?.source,motion:anim?.motion,progress:anim?.motion.progress||0,spell:anim?.steal?anim.queue[0]:null,steal:anim?.steal,combo:anim?.combo||0}
}
function guide(title,body,cl='',cancel=false){
 const value='<h3 class="'+cl+'">'+title+(cancel?btn('cancel','解除  ×','cancel'):'')+'</h3><p>'+body+'</p>';
 if($('guide').innerHTML!==value)$('guide').innerHTML=value
}
function reminder(){
 if(idx===0&&state.turn===0)return '敵か「影を奪う」を選んでみよう。<br>敵の攻撃は、ほかの敵にも当たるよ。';
 if(idx===1&&!state.turn)return '隣の光る星で一歩移動。<br>火球は最初の相手に当たって止まるよ。';
 if(idx===2&&!state.turn)return '糸引きで遠くの相手も隣に呼べるよ。<br>紫の封晶は、移動も技も通さない。';
 if(idx===3&&!state.turn)return '「次」の矢印がある敵は毎手、交互に向きを変えるよ。影を奪われてもね。';
 if(idx===4&&!state.turn)return '鏡渡りで相手と入れ替わろう。<br>移動した敵は元と同じ向きに撃つよ。';
 if(state.turn===1&&idx<=2&&state.stolen>0)return '戻った影は、しばらく持ち主と強く結ばれるよ。次の一手で鍵が外れるんだ。';
 if(state.left===1)return '影の支配が完成する前に主を倒そう。<br>間に合わなくても一手戻せるよ。';
 return '敵の影を奪うか、光る星で一歩移動。<br>敵を指すと技と狙いがわかるよ。'
}
function refresh(){
 if(mode!=='play')return;
 const {s,actions,aim,hot,active}=view();
 $('queue').querySelector('.qtitle small').textContent=anim?'番号順に行動中':aim?'赤は操作直後の予告':'赤い矢印は今回の予告';
 for(const row of $('queue').querySelectorAll('.row')){
  const id=+row.dataset.id,lock=!anim&&id===s.stolen,off=id===(anim?.source||select);
  row.className='row'+(id===hot?' over':'')+(off?' chosen':'')+(id===active?.actor?' current':'')+(lock?' locked':'')+(!s.units[id].hp?' spent':'');
  row.querySelector('.pick').textContent=!s.units[id].hp?'撃破':off?'休み':anim?(active?.actor===id?'発動':active?.actor>id?'完了':'待機'):lock?'奪えない':'影を奪う';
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
   if(!hit)body='ここに撃つと空振り。相手の動きは止まる。';
   else{
    const v=s.units[hit.id];
    if(aim.kind==='push')body=R.info[v.kind][0]+'に1ダメージ。'+(v.hp===1?'この一撃で撃破。':hit.p===hit.to?'奥がふさがっているため押せない。':R.dirs[aim.d]+'へ1マス押し出す。');
    else if(aim.kind==='king')body=aim.hits.map(h=>R.info[s.units[h.id].kind][0]).join('・')+'に1ダメージ。';
   }
  }
  guide(select+'番の「'+info[1]+'」を使う',body+'<br><strong>水色のマスを選んで発動</strong>','',true);return
 }
 if(hot){
  const u=s.units[hot],info=R.info[u.kind];
  guide(hot+'番 '+info[0]+'　'+(hot===s.stolen?'次の手で解錠':'影を奪う'),info[2]+'<br><strong>予告　'+forecastText(u)+'</strong>');return
 }
 if(aim){
  const after=R.preview(s,aim);
  const threat=after.units.slice(1).filter(u=>u.hp&&R.forecast(after,u.id).cells.includes(hover));
  guide('一歩移動　'+R.dirs[aim.d]+'へ','影を奪わず、すべての敵が動く。<br>'+(threat.length?'このマスを狙うのは '+threat.map(u=>u.id+'番').join('・')+'。':'選ぶと移動する。'));return
 }
 guide(state.left===1?'残り一手':state.turn?'次の一手を選ぼう':'影を奪うか、一歩動く',reminder(),state.left===1?'bad':'')
}
function updateUI(){
 status(state);queue(state);
 $('tools').innerHTML=btn('undo',icon('undo',19)+'一手戻す <kbd>Z</kbd>')+
 btn('retry',icon('retry',18)+'やり直す <kbd>R</kbd>')+btn('hint',icon('hint',18)+'ヒント','hint');
 $('tools').firstChild.disabled=!history.length;
 for(const el of $('cells').children){
  const p=+el.dataset.p,u=R.at(state,p);
  el.setAttribute('aria-label',(Math.floor(p/5)+1)+'行'+(p%5+1)+'列 '+(u?(u.id?u.id+'番 ':'')+R.info[u.kind][0]+' 残り体力'+u.hp:state.walls.includes(p)?'封晶':'空き'))
 }
 refresh()
}
function pick(id){
 const u=state.units[id];
 if(!u?.hp)return;
 if(id===state.stolen){toast('同じ敵の影は続けて奪えません。次の一手で解錠します。');return}
 select=select===id?0:id;if(select)Music.battle('ready',null,0,data.fast);else fx('cancel');hover=-1;refresh()
}
function clickCell(p){
 const a=R.moves(state).find(a=>a.source===select&&a.cells.includes(p));
 if(a){commit(a);return}
 const u=R.at(state,p);
 if(u?.id){pick(u.id);return}
 if(select){pick(0);return}
 if(u)toast('リラの隣の光る星を選ぶと、一歩移動できます。');
 else if(state.walls.includes(p))toast('封晶は通れません。射線もここで止まります。');
 else toast('敵の影を奪うか、リラの隣の光る星で移動します。')
}
// ノクスには、今の局面から一手だけ尋ねられる。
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
   msg=a?(a.source?a.source+'番の影を奪って「'+R.info[a.kind][1]+'」を'+(a.d===4?'水色の隣のマスで':R.dirs[a.d]+'に向けて')+'発動してみよう。':R.dirs[a.d]+'へ一歩、移動してみよう。'):
   '今の配置からは手数内に届かないよ。<br>一手ずつ戻して、別の作戦を試そう。'
 }
 show('hint',eye('NOX')+'<h2>'+(more?'次の一手の例':'ノクスのヒント')+'</h2><div class="advice">'+nox(more?'wink':'guide')+'<div>'+msg+'</div></div>'+
 actions(more?'':btn('more','一手だけ見る'),btn('close','盤面へ戻る','gold')),'',true)
}
function cancelAction(){
 Music.cancel();
 anim=null;
 Art.clearEffects($('effects'))
}
function begin(board,final,replaying){
 const source=log[0].source;
 select=0;hover=-1;rowHover=0;
 anim={replaying,source,queue:source?[null,...log]:[...log],board,final,combo:0,elapsed:0,last:performance.now()};
 if(replaying)queue(board);
 const review=$('queue').querySelector('.review');
 if(review)review.disabled=true;
 $('tools').firstChild.disabled=false;
 phase()
}
function replay(){
 if(!history.length||anim)return;
 Music.cancel();hide();Music.scene('play',idx+1);
 begin(history.at(-1).state,state,true)
}
function commit(a){
 const result=R.play(state,a.source,a.d);
 history.push({state,log});data.path.push([a.source,a.d]);save();
 log=result.events;
 begin(state,result.s,false)
}
function finish(){
 state=anim.final;anim=null;updateUI();
 if(state.out)result();else fx('tick')
}
function fast(v){return data.fast&&!v.replaying}
function cue(v,name){
 Music.battle(name,v.active||v.queue[0],v.combo,fast(v))
}
function phase(){
 const v=anim,a=v.queue.shift();
 v.active=a;v.steal=a?0:v.source;
 v.plan=Motion.plan(a);
 v.motion=Motion.sample(v.plan,v.elapsed,fast(v));
 v.played=-1;
 // 大幅に遅れたフレームで、過ぎた行動の効果音をまとめて鳴らさない。
 if(a?.hits.some(h=>h.damage&&v.board.units[h.id].kind==='king'))v.combo++;
 if(v.elapsed>=v.plan.total)return;
 status(v.board);refresh();
 if(!a){
   cue(v,'pluck');
   guide('影縫い！',v.source+'番の影を奪い、「'+R.info[v.queue[0].kind][1]+'」を使う。<br>この敵は今回お休み。');return
 }
 if(a.kind==='cat'){
   fx('step');guide('リラ　一歩','リラが'+R.dirs[a.d]+'に一歩移動。');return
 }
 if(v.elapsed<v.plan.launch)cue(v,a.actor?'charge':'take');
 v.heading=(a.actor?a.actor+'番 '+R.info[a.kind][0]:'リラ')+'　'+R.info[a.kind][1];
 guide(v.heading,(a.actor?'':'影の分身が')+(a.d===4?'四方':R.dirs[a.d])+'へ技を放つ。')
}
function contact(v,a){
 status(a.after);
 if(!a.hits.length){
   guide(v.heading,a.actor?'空振り。':'空振り。'+a.source+'番はこの手ではお休み。');return
 }
 const target=a.hits.map(h=>R.info[v.board.units[h.id].kind][0]).join('・');
 const ff=a.actor&&a.hits.some(h=>h.id&&h.damage);
 const text=a.kind==='swap'?target+'と位置を交換。':
   a.kind==='hook'?(a.hits[0].p===a.hits[0].to?target+'はすでに隣。':target+'を手前まで引き寄せた。'):
   target+'に1ダメージ。';
 const chain=v.combo>=2&&a.hits.some(h=>h.damage&&v.board.units[h.id].kind==='king');
 guide(v.heading,(ff?'<strong>同士討ち！</strong> ':'')+text+(chain?'<br>影の主に'+v.combo+'連撃！':''));
 cue(v,'impact')
}
// 倍率変更前の区間はその時点の倍率で確定する。再生は設定にかかわらず等速。
function advance(now){
 if(!anim||now<=anim.last)return;
 anim.elapsed+=(now-anim.last)*(fast(anim)?2:1);
 anim.last=now
}
function tick(now){
 if(!anim||document.hidden)return;
 advance(now);
 const v=anim;
 while(v.elapsed>=v.plan.total){
   v.elapsed-=v.plan.total;
   if(v.active)v.board=v.active.after;
   if(!v.queue.length){finish();return}
   phase()
 }
 const a=v.active,m=v.motion=Motion.sample(v.plan,v.elapsed,fast(v));
 // 吸い込みは金糸の初音と分け、途中で速度を変えても取得区間の中間で一度だけ鳴らす。
 if(v.steal&&v.played<m.total*.5&&m.progress>=.5)cue(v,'pull');
 if(a&&a.kind!=='cat'){
   if(v.played<m.launch&&m.ms>=m.launch&&m.ms<m.impact)cue(v,'launch');
   if(v.played<m.impact&&m.ms>=m.impact)contact(v,a);
   const end=m.impact+94;
   if(!a.actor&&v.played<end&&m.ms>=end&&v.played>=m.impact)cue(v,'unravel')
 }
 v.played=m.ms
}
document.addEventListener('visibilitychange',()=>{
 if(anim)anim.last=performance.now()
});
function skip(){
 if(!anim)return;
 Music.cancel();Art.clearEffects($('effects'));finish()
}

function command(a){
 if(a==='sound'){toggle();return}
 if(a==='speed'){
   advance(performance.now());data.fast=!data.fast;save();fx('select');$('nav').firstElementChild.innerHTML=icon('fast',18)+(data.fast?'×2':'×1');return
 }
 if(anim&&a==='replay')return;
 if(anim&&!['undo','retry'].includes(a)){skip();if(modal)return}
 if(a!=='undo')fx('select');
 switch(a){
  case 'begin':if(data.ended)intro();else if(data.started)enter(data.index,data.path);else intro();break;
  case 'first':enter(0);fx('start');break;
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
  case 'ending':ending();fx('final');break;
  case 'next':if(idx===11){ending();fx('final')}else enter(idx+1);break;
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
   const vertical=w<h,end=mode==='end';
   const x=vertical?w*.51:w*.725, y=vertical?h*.288:h*.519;
   const size=vertical?Math.min(w*.91,h*(end?.468:.504)):Math.min(w*.474,h*(end?.804:.918));
   Storybook.draw(c,x,y,size,t,end)
 }else{
   tick(now);
   const vm=view();
   const health=Art.draw($('board'),vm,t);
   Art.effects($('effects'),vm,t,health);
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
