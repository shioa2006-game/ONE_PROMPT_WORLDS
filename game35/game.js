// 星鯨鉄道　画面、セーブ、入力、走行演出
(()=>{
  'use strict';
  const $=id=>document.getElementById(id), ui=$('ui'),modal=$('modal'),app=$('app');
  const scene=$('scene').getContext('2d'),fx=$('effects').getContext('2d');
  const R=Rail,F=Furnace,A=RailSound;
  const key='opw35-trip-1';
  const paintNames=['青緑','茜','瑠璃','象牙','菫','若葉'];
  const paints=['#138c88','#d43943','#386acf','#ffe7b4','#9d57be','#72a854'];
  let data=load(),s=null,muted=false,view=false,box='',horn=false;
  let vista=0,hideTimer=0,front=0;
  let t=0,x=0,speed=50,boost=0,hover=-1,preview=null,anim=null,particles=[],fly=[],flash=[],lock=0;
  let pending=false,sceneMode='title',messageTimer=0,selected='',exchange='',hasSave=true;
  try{muted=localStorage.getItem(key+'-mute')==='yes'}catch{hasSave=false}
  A.mute(muted);
  function load(){
    try{
      const z=JSON.parse(localStorage.getItem(key));
      if(z&&R.legs[z.stage]&&z.cells.length===45&&z.garage&&z.ice.length===45&&['station','play','end','fail'].includes(z.mode))return z;
    }catch{}
    return null;
  }
  function save(){
    if(!s)return;
    data=s;
    try{localStorage.setItem(key,JSON.stringify(s));hasSave=true}
    catch{if(hasSave)toast('保存できません。この画面のまま旅を続けられます');hasSave=false}
  }
  const pad=n=>('0'+n).slice(-2);
  const esc=name=>String(name).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function toast(text,ms=2150){
    clearTimeout(messageTimer);$('toast').textContent=text;$('toast').className='show';
    messageTimer=setTimeout(()=>$('toast').className='',ms);
  }
  function resize(){
    app.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720));
  }
  resize();addEventListener('resize',resize);
  const paths={
    sound:'M3 9h4l5-4v14l-5-4H3Z M15 8q4 4 0 8 M18 5q7 7 0 14',
    mute:'M3 9h4l5-4v14l-5-4H3Z M16 9l6 6 M22 9l-6 6',
    menu:'M3 6h18 M3 12h18 M3 18h18',
    book:'M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20Z M12 6V21 M5 9L9 10 M5 13L9 14 M15 10L19 9 M15 14L19 13',
    eye:'M2 12Q12 -3 22 12Q12 27 2 12Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
    edit:'M4 16L17 3L21 7L8 20L3 21Z M14 6L18 10 M4 16L8 20',
    close:'M5 5L19 19 M5 19L19 5',
    lock:'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 14V17',
    next:'M5 12H19 M13 5L20 12L13 19',
    horn:'M2 11H5L17 6V18L5 13H2Z M6 14V20H10V15 M20 8L22 6 M20 12H23 M20 16L22 18',
    map:'M2 6L9 3L15 6L22 3V18L15 21L9 18L2 21Z M9 3V18 M15 6V21',
    back:'M5 8H16A6 6 0 0 1 16 20H8 M10 3L5 8L10 13',
    star:'M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z'
  };
  const icon=(name,d=24)=>`<svg width="${d}" height="${d}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const button=(id,label,cls='',extra='')=>`<button class="btn ${cls}" data-do="${id}" ${extra}>${label}</button>`;
  const tool=(id,label,p=id)=>`<button class="icon" title="${label}" aria-label="${label}" data-do="${id}">${icon(p)}</button>`;
  const tools=()=>`<div class="tools">${s?tool('view','車窓を眺める [V]','eye')+tool('map','路線図'):''}${tool('help','遊び方','book')}${tool('sound',muted?'音を出す [M]':'消音 [M]',muted?'mute':'sound')}${s?tool('menu','メニュー [Esc]'):''}</div>`;
  const sprite=(id,d=36)=>`<canvas aria-hidden="true" class="sprite" data-gem="${id}" width="32" height="32" style="width:${d}px;height:${d}px"></canvas>`;
  const coachArt=(id,w=90)=>`<canvas aria-hidden="true" class="sprite" data-coach="${id}" width="90" height="62" style="width:${w}px"></canvas>`;
  function drawSprites(parent){
    parent.querySelectorAll('[data-gem]').forEach(el=>el.getContext('2d').drawImage(F.gem(+el.dataset.gem),0,0));
    parent.querySelectorAll('[data-coach]').forEach(el=>Loco.car(el.getContext('2d'),el.dataset.coach,0,61,t));
  }
  function title(){
    const crest=`<svg class="crest" width="270" height="54" viewBox="0 0 270 54">
      <g stroke="#1a3750" stroke-width="3" stroke-linejoin="round" fill="#ffdc82">
      <path id="wing" d="M116 22 5 7 19 17 103 27 34 23 47 31 106 33 67 35 78 41 117 37Z"/>
      <use href="#wing" transform="translate(270 0) scale(-1 1)"/>
      <path d="M135 1 142 20 162 27 142 34 135 53 128 34 108 27 128 20Z" fill="#fff1b3"/>
      <path d="M135 11 139 23 150 27 139 31 135 43 131 31 120 27 131 23Z" fill="#f2ae3f" stroke="none"/></g></svg>`;
    return `<div class="intro"><div class="logo">${crest}<h1 data-logo="星鯨鉄道">星鯨鉄道</h1><div class="eng">THE STARWHALE EXPRESS</div></div>
      <div class="startrow">${data?button('continue',data.mode==='end'?'旅の記録':'つづきから','main')+button('new','新しい旅','secondary'):button('new','旅をはじめる','main')}</div></div>`;
  }
  function gauge(){
    let marks='';
    for(let i=-12;i<=12;i++){
      marks+=`<path transform="rotate(${i*6.85} 130 118)" d="M130 13v${i%3===0?12:7}" stroke="${i<-7?'#ff8760':'#f8dc8d'}" stroke-width="${i%3?2:3}"/>`;
    }
    return `<div class="gauge"><svg width="260" height="138" viewBox="0 0 260 138">
      <path d="M12 130V119A118 118 0 0 1 248 119V130Z" fill="#0b1a29" stroke="#071621" stroke-width="3"/>
      <path d="M17 123A113 113 0 1 1 243 123" fill="none" stroke="#926138" stroke-width="7"/>
      <path d="M17 123A113 113 0 1 1 243 123" fill="none" stroke="#f3ca79" stroke-width="3"/>
      ${marks}
      <path d="M40 117A90 90 0 0 1 220 117" fill="none" stroke="#273846" stroke-width="8"/>
      <path id="remaining" d="M40 117A90 90 0 0 1 220 117" pathLength="100" fill="none" stroke="#76dfc8" stroke-width="8"/>
      <path d="M7 127H253M33 132H227" stroke="#ca9758" stroke-width="2"/>
      <g id="pointer"><path d="M130 13L123 40H137Z" fill="#ff7d49" stroke="#ffd29d" stroke-width="1.4"/></g>
      </svg><div class="coal">残り手数<strong id="left"></strong></div></div>`;
  }
  function play(){
    const a=R.legs[s.stage];
    return `<div class="plate"><div class="station-id"><small>STOP</small>${pad(s.stage+1)}</div>
    <div class="dest"><small>次の駅</small>${a.name}</div>
    <div class="distance"><small>走行距離</small><strong id="km"></strong> / ${a.goal} km
    <div class="track"><span id="progress"></span><i id="needle"></i></div></div>
    ${a.mail?`<button data-do="help" class="mail" title="星便を下まで落とすか、星釜で巻き込む">${sprite(7,43)}<div><small>星便</small><span id="mail"></span> / ${a.mail}</div></button>`:''}</div>
    <div class="deck"><div class="frame boiler bolts">${gauge()}
      <div class="hint" id="hint"></div>
      <button class="plaque horn" data-do="horn" id="horn"></button></div>
    <div class="board" id="board" aria-label="魔鉱炉　隣り合う同じ色をクリック"></div>
    <div class="frame crew bolts"><button class="crew-head" data-do="paint" title="名前と塗装を変更"><b>${esc(s.name)}号</b>${icon('edit',17)}</button>
    <div id="coaches" class="coaches"></div></div></div>`;
  }
  function coaches(){
    if(!s.cars.length)return `<div class="first"><div class="demo">${sprite(0)}${sprite(0)}${sprite(0)}${sprite(0)}${sprite(0)}${icon('next',18)}${sprite(5,42)}</div>
      <b class="caption">5個以上で 星釜が出現</b>星釜を押すと 周囲も消える<br>8個以上なら 大星釜に！<p>次の駅で <b>最初の車両</b> を<br>連結しよう</p></div>`;
    let rows=s.cars.map((id,j)=>{
      const a=R.carInfo(id,s.garage[id]),q=s.charge[id],tint=F.sets[a.color]?.[3]||'#f5c561';
      return `<button data-do="details" data-id="${id}" class="coach" id="car${j}" style="--tint:${tint}">${coachArt(id,87)}
        <div><i>${q}/${a.need}</i><strong>${a.name}</strong><small>${a.text}</small>
        <div class="bar"><span style="width:${100*q/a.need}%"></span></div></div></button>`;
    }).join('');
    for(let i=s.cars.length;i<4;i++)rows+=i<R.slots(s)?'<div class="lock">空き枠 ・ 駅で連結できます</div>':`<div class="lock">${icon('lock',18)}第 ${[1,2,5,9][i]} 駅で連結枠を解放</div>`;
    return rows;
  }
  function update(){
    if(!$('km'))return;
    const a=R.legs[s.stage], f=Math.min(1,s.km/a.goal), gauge=Math.min(1,s.left/a.moves);
    $('km').textContent=s.km;
    $('progress').style.width=f*100+'%';$('needle').style.left='calc('+f*100+'% - 6px)';
    if($('mail'))$('mail').textContent=s.mail;
    $('remaining').setAttribute('stroke-dasharray',gauge*100+' 100');
    $('remaining').setAttribute('stroke',s.left<=3?'#ff8467':'#76dfc8');
    $('pointer').style.transformOrigin='130px 118px';$('pointer').style.transition='transform .24s';
    $('pointer').style.transform='rotate('+(gauge*164-82)+'deg)';
    $('left').textContent=s.left;$('left').parentNode.classList.toggle('warn',s.left<=3);
    $('coaches').innerHTML=coaches();drawSprites($('coaches'));setHorn();hint();
  }
  function setHorn(){
    const ready=s.horn===R.cap(s);
    $('horn').className='plaque horn '+(horn?'armed':ready?'ready':'');
    $('horn').setAttribute('aria-pressed',String(horn));
    $('horn').innerHTML=icon('horn',38)+`<div>${horn&&s.left?'汽笛をやめる':'星鯨の汽笛'}<span class="desc">${horn?'消す色を選んでください':ready?'手数を使わず1色消す':'充填中　'+s.horn+' / '+R.cap(s)}</span></div>`;
  }
  function hint(){
    if(!s||!$('hint'))return;
    let str='';
    const q=preview, a=R.legs[s.stage];
    for(const [j,id] of s.cars.entries()){
      const el=$('car'+j);
      if(!el)continue;
      const a=R.carInfo(id,s.garage[id]),gain=q?.freq[a.color]||0;
      el.classList.toggle('preview',!!gain);
      el.classList.toggle('willFire',!!q?.active.includes(id));
      el.querySelector('i').textContent=s.charge[id]+(gain?'+'+gain:'')+'/'+a.need;
    }
    if(q){
      const msg=q.chain?'星釜の連鎖で ＋10 km 込み':q.mail?'星便 '+q.mail+' 通を配達！':q.make?(q.make===6?'大星釜':'星釜')+' が残る！':q.active.length?q.active.map(id=>R.carInfo(id).name).filter((v,i,a)=>a.indexOf(v)===i).slice(0,2).join('・')+' 作動':q.thaw.length?'氷を '+q.thaw.length+' 個解かす':horn?'手数を使わず一気に進む':q.blast?'星釜を点火！':'クリックで炉にくべる';
      str=`<div>${q.hits.length} 個　<strong class="gain">+${q.km} km</strong></div><div>${msg}</div>`;
    }else if(horn)str='<strong>好きな色を選ぼう</strong>同じ色がすべて消える';
    else if(!s.left)str='<strong>まだ汽笛が使える！</strong>手数 0 でも1色を消せる';
    else if(hover>=0&&s.ice[hover])str='<strong>氷で凍っている</strong>隣を消すか、汽笛で消そう';
    else if(s.cells[hover]===7)str='<strong>星便を届けよう</strong>最下段へ落とすか、星釜で消す';
    else if(hover>=0)str='<strong>同じ色を2個以上</strong>上下左右につながった石を押す';
    else if(s.mail<a.mail)str='<strong>星便を届けよう</strong>最下段へ落とすか、星釜で消す';
    else if(!s.used&&a.ice)str='<strong>氷は隣を消して解かす</strong>汽笛や星釜でも消せる';
    else if(!s.used&&!s.stage)str='<strong>同じ色をクリック</strong>縦横2個から・1個で 1 km';
    else if(s.cells.some(v=>v===5||v===6))str='<strong>星釜を押して点火！</strong>'+(s.stage>=12?'星釜の連鎖でさらに ＋10 km':'範囲内の星釜にも引火する');
    else str='<strong>あと '+Math.max(0,a.goal-s.km)+' km</strong>5個以上で星釜、8個で大星釜';
    if($('hint').innerHTML!==str)$('hint').innerHTML=str;
  }
  const award=mark=>mark&&!mark.tries&&mark.left>=5;
  const level=l=>['Ⅰ','Ⅱ','Ⅲ'][l];
  const need=a=>['炎','水','葉','雷','月','全色','5個以上','星釜','2〜3個'][a.color];
  function detail(id,l){
    const a=R.carInfo(id,l);
    const condition=a.color===6?'同色5個以上の塊を消すたび':a.color===8?'同色2〜3個の塊を消すたび':a.color===7?'星釜を点火するたび':a.color===5?'鉱石を1個消すたび':R.colors[a.color]+'の鉱石を1個消すたび';
    return `<div class="detail-art">${coachArt(id,180)}</div><h3>${a.name}　${level(l)}</h3><p>${condition}に 1 ずつ充填。<br>${a.need} たまるたびに <b>${a.text.replace(/^.+?で /,'')}</b>。<br>充填は次の駅でリセットされます。</p>`;
  }
  function card(id){
    const l=(s.garage[id]??-1)+1,a=R.carInfo(id,l);
    const old=l>0?R.carInfo(id,l-1):null;
    let kind=a.color===6?'5個以上の塊 × ':a.color===7?'星釜の点火 × ':a.color===8?'2〜3個の塊 × ':need(a)+'の石 × ';
    return `<button class="choice" data-do="take" data-id="${id}">
      <span class="kind ${l?'improve':''}">${l?'改造 '+level(l-1)+' → '+level(l):'新車'}</span>
      ${coachArt(id,140)}
      <strong>${a.name}</strong><span class="condition">${a.color<5?sprite(a.color,24):''}${kind}${old&&old.need!==a.need?old.need+' → ':''}${a.need}</span>
      <b>${old&&old.text!==a.text?'<small>'+old.text.replace(/^.+?で /,'')+' → </small>':''}${a.text.replace(/^.+?で /,'')}</b>
      <small>${l&&!s.cars.includes(id)?'車庫で改造':l?'連結中の車両を改造':s.cars.length<nextSlots()?'すぐに連結':'入れ替え先を選択'}</small></button>`;
  }
  const nextSlots=()=>R.slots({stage:s.stage+1});
  function arrive(){
    const a=R.legs[s.stage],next=R.legs[s.stage+1],m=s.marks[s.stage];
    const upgrade=next.world>a.world;
    const active=s.cars.map((id,j)=>{
      const z=R.carInfo(id,s.garage[id]);
      return `<button class="unit" data-do="unit" data-id="${id}">${coachArt(id,108)}<strong>${z.name} ${level(s.garage[id])}</strong><small>${z.text}</small></button>`;
    }).join('');
    const outside=Object.keys(s.garage).filter(id=>!s.cars.includes(id));
    return `<div class="plate"><div class="station-id"><small>STOP</small>${pad(s.stage+1)}</div><div class="dest"><small>${R.chapters[a.world]}　到着</small>${a.name}</div>
      <div class="result">${m.km} km　残り ${m.left} 手${a.mail?'　星便 '+a.mail+' 通':''} ${award(m)?'<b>　特急印 獲得</b>':''}</div></div>
    <div class="deck"><div class="frame station">
      <section class="letter"><h2>${s.picked?'次は '+next.name:'駅からの便り'}</h2>
      ${s.picked?`<p><b>${next.goal} km</b>　${next.moves} 手${next.mail?'　星便 '+next.mail+' 通':''}</p><p>${nextInfo(next)}</p>`:`<p>${a.line}</p>`}
      <div class="mod">${upgrade?`<b>機関車が進化！</b><br>${R.upgrades[next.world]}`:nextSlots()>s.cars.length?`<b>連結枠を解放</b>　最大 ${nextSlots()} 両`:`<b>${esc(s.name)}号</b>　${s.cars.length} 両連結中`}</div>
      ${button('paint',icon('edit',19)+' 名前と塗装','small')}</section>
      <section class="shop">${s.picked?`
        <div class="shop-head"><h2>${esc(s.name)}号 の編成</h2><small>車両を押して詳細・入れ替え</small></div>
        <div class="formation">${active}</div>
        <div class="depart">${button('garage','車庫　'+outside.length+' 両','small')}${button('depart','出発する '+icon('next'),'main')}</div>`:
        `<div class="shop-head"><h2>車両をひとつ選ぼう</h2><small>鉱石を消すと、走行中に自動で作動</small></div><div class="choices">${s.offers.map(card).join('')}</div>`}
      </section></div></div>`;
  }
  function nextInfo(next){
    if(s.stage===2)return '星便を最下段に落とすか、星釜で消して届けよう。';
    if(s.stage===5)return '新しい鉱石「月」が現れる。5色の中から塊を見つけよう。';
    if(s.stage===8)return '凍った石は隣を消すと解ける。汽笛と星釜なら氷ごと消せる。';
    if(s.stage===11)return 'ここからは、星釜を2つ以上まとめて点火すると ＋10 km！';
    if(next.ice&&next.mail)return '氷を解かしながら、星便も忘れずに届けよう。';
    if(next.mail)return '星便の下を狙おう。届けると1通につき 5 km ボーナス。';
    return '初回に5手以上残して到着すると、路線図に金の特急印がつく。';
  }
  function failure(){
    const a=R.legs[s.stage],m=a.mail-s.mail;
    return `<div class="deck"><div class="frame fail"><h2>峠でひと休み</h2>
      <p>残り手数がなくなりました。<b>${s.km} / ${a.goal} km${a.mail?'　星便 '+s.mail+' / '+a.mail+' 通':''}</b></p>
      <p>${m?'星便があと '+m+' 通。鞄の下を消すか、星釜で巻き込むと届けられます。':'星釜に別の星釜を巻き込むと、1手で遠くまで走れます。'}</p>
      <em>次の挑戦は ${a.moves+Math.min(12,(s.tries+1)*3)} 手。編成はそのまま、鉱石を入れ替えます。</em>
      <div class="actions">${button('help','遊び方')}${button('retry','この区間を再挑戦','main')}</div></div></div>`;
  }
  function ending(){
    return `<div class="ending"><div class="finalPoem"><h2>星鯨の渡る朝</h2>
      <p>ひときわ高い声がした。<br>小さな尾が、最後に一度だけ<br>汽笛の調子で空を叩いた。</p></div>
      <div class="finalCard"><h3>${esc(s.name)}号　全18駅 走破</h3>
      <p>総走行 ${s.total} km　　最高のひと押し ${s.best} km　　特急印 ${s.marks.filter(award).length} / 18</p>
      <div class="actions">${button('map','旅の記録')}${button('view','車窓を眺める')}${button('title','タイトルへ','main')}</div></div></div>`;
  }
  // すでに通った沿線を現在の編成で走る。盤面・運行記録はそのまま。
  function reveal(){
    const el=$('vista');
    if(!el)return;
    el.classList.remove('hidden');clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>el.classList.add('hidden'),2800);
  }
  function render(){
    if(view){
      const leg=R.legs[vista];
      A.scene(leg.world,'play');
      ui.innerHTML=`<div id="vista"><div class="vista-place">${s.stage?tool('prev','ひとつ前の風景 [←]','back'):''}<div><small>${R.chapters[leg.world]}</small><br>${leg.name}</div>${s.stage?tool('next','次の風景 [→]','next'):''}</div>${button('view','戻る　V','view-back')}</div>`;
      reveal();return;
    }
    const mode=s?.mode||'title';
    sceneMode=mode;
    const w=s?R.legs[s.stage].world:0;
    A.scene(w,mode==='station'||mode==='fail'?'stop':mode);
    ui.innerHTML=tools()+(s?({play,station:arrive,fail:failure,end:ending}[mode]()) :title());
    drawSprites(ui);if(mode==='play')update();
  }
  function dashboard(){
    return `<h2>乗務員メニュー</h2><p>${esc(s.name)}号 ・ 第 ${s.stage+1} 駅　${R.legs[s.stage].name}</p>
      <div class="actions">${button('help','遊び方')}${button('map','路線図')}${button('paint','名前と塗装')}</div>
      <div class="actions">${button('title','タイトルへ')}${button('close','旅に戻る','main')}</div>
      <small>${hasSave?'操作ごとに自動保存しています。':'この環境では保存が使えません。'}</small>`;
  }
  function guide(){
    return `<h2>乗務の手引き</h2><p>迷子の星鯨を群れのもとへ。<b>全18駅</b>を走り、鯨の渡り場をめざします。</p>
    <div class="instructions">
    <div>${sprite(0,58)}<p><b>縦横につながる同じ色を2個からクリック</b><br>1個につき 1 km 走ります。手数内に駅までの距離を走り切ろう。</p></div>
    <div>${sprite(5,58)}<p><b>5個以上で星釜、8個以上で大星釜</b><br>押した位置に星釜が残って落下。星釜を押すと周囲の3×3、大星釜なら5×5を消し、別の星釜にも連鎖します。</p></div>
    <div><span>${icon('horn',41)}</span><p><b>「星鯨の汽笛」を押し、好きな色をひとつ選択</b><br>手数を使わず同じ色を全部消します。鉱石を消すと再びたまります。</p></div>
    <div>${sprite(7,58)}<p><b>星便のある区間は、すべて届けることも必要</b><br>鞄を一番下まで落とすか星釜で消すと、1通につき＋5 km。凍った石は隣を消して解かすか、星釜や汽笛で氷ごと消せます。</p></div>
    <div>${coachArt('rose',65)}<p><b>駅で車両を選んで連結・改造</b><br>条件を満たすと自動で作動。車両を押すと説明が読めます。初回に5手以上残すと金の特急印。失敗しても同じ駅から手数を増やして再挑戦できます。</p></div></div>
    <small>V　車窓　 ／　M　音　 ／　Esc　戻る・メニュー</small>`;
  }
  function route(){
    return `<h2>星鯨鉄道　路線図</h2><p>${esc(s.name)}号　${s.marks.length} / 18 駅　　<b>特急印 ${s.marks.filter(award).length} 個</b></p>
    <div class="map">${R.chapters.map((world,i)=>`<div class="region"><b>${world}</b>${R.legs.slice(i*3,i*3+3).map((a,j)=>{
      const k=i*3+j,m=s.marks[k];
      return `<button class="station-label ${m?'done':s.stage===k?'now':''}" data-do="visit" data-id="${k}" ${k>s.stage?'disabled':'title="車窓を眺める"'}>${award(m)?icon('star',19):pad(k+1)}　${a.name}</button>`;
    }).join('')}</div>`).join('')}</div>
    <small>初回に5手以上残すと金の特急印。通った駅を押すと今の編成でその風景を走れます。</small>`;
  }
  function paint(){
    return `<h2>わたしの機関車</h2><div class="paint-art"><canvas class="sprite" width="206" height="76" id="model" style="width:412px"></canvas></div>
      <label>名前　<input maxlength="8" id="name" autocomplete="off" value="${esc(s.name)}"> 号</label>
      <div class="actions">${paints.map((col,i)=>`<button data-do="color" class="swatch" aria-label="${paintNames[i]}" title="${paintNames[i]}" data-id="${i}" style="background:${col}"></button>`).join('')}</div>
      ${button('confirm','これで決定','main')}`;
  }
  function model(){
    const ctx=$('model').getContext('2d');
    ctx.clearRect(0,0,206,76);
    Loco.draw(ctx,{front:198,rail:73,speed:0,t:0,x:0,level:Math.floor((s.stage+ +(s.mode==='station'))/3),paint:+selected});
    modal.querySelectorAll('.swatch').forEach(el=>el.classList.toggle('chosen',+el.dataset.id===+selected));
  }
  function chooseCar(){
    const available=Object.keys(s.garage).filter(id=>s.cars.includes(id)===(box!=='unit'&&box!=='garage'));
    const action=box==='garage'?'reserve':'swap';
    const heading=box==='garage'?'車庫':box==='take'?'どの車両と入れ替える？':box==='unit'?'車庫から入れ替え':'連結する位置を選ぶ';
    return `${box==='unit'?detail(exchange,s.garage[exchange]):''}<h2>${heading}</h2>
      <p>${box==='take'?'選んだ車両は車庫に移ります。次の出発まで何度でも入れ替えられます。':available.length?'車両を押して選択':'今は車庫に車両がありません。'}</p>
      <div class="pick">${available.map(id=>`<button data-do="${action}" data-id="${id}" class="unit">${coachArt(id,93)}<strong>${R.carInfo(id).name} ${level(s.garage[id])}</strong><small>${R.carInfo(id,s.garage[id]).text}</small></button>`).join('')}</div>
      ${box==='take'?button('store','新車を車庫に置く'):box==='reserve'&&s.cars.length<nextSlots()?button('add','空き枠に連結','main'):''}`;
  }
  function show(id){
    box=id;clearHover();
    if(id==='paint')selected=s.paint;
    const body={
      help:guide,map:route,menu:dashboard,paint,
      take:chooseCar,garage:chooseCar,unit:chooseCar,reserve:chooseCar,
      details:()=>detail(exchange,s.garage[exchange]),
      new:()=>`<h2>新しい旅を始めますか？</h2><p>今の旅の記録が上書きされます。</p><div class="actions">${button('close','戻る')}${button('start','新しい旅へ','main')}</div>`
    }[id]();
    modal.innerHTML=`<div class="dialog ${id}" role="dialog" aria-modal="true" aria-label="星鯨鉄道">${tool('close','閉じる')}${body}
       ${['help','map','details'].includes(id)?'<div class="actions">'+button('close','閉じる','main')+'</div>':''}</div>`;
    drawSprites(modal);if(id==='paint')model();
  }
  function close(){
    box='';modal.innerHTML='';exchange='';selected='';
  }
  function clearHover(){
    hover=-1;preview=null;app.style.cursor='';hint();
  }
  function reset(){
    x=0;anim=null;pending=false;particles=[];fly=[];flash=[];boost=0;lock=0;horn=false;
    $('toast').className='';close();view=false;clearHover();
    if(s?.mode==='play'&&!s.left)horn=true;
    render();save();
  }
  function choose(id,swap){
    if(!R.take(s,id,swap))return;
    close();A.fx(s.garage[id]?'upgrade':'attach');save();render();
    const j=s.cars.indexOf(id);if(j>=0)flash[j]=1;
    toast(R.carInfo(id).name+(s.garage[id]?'　改造完了':j<0?'　車庫に到着':'　連結完了'),1500);
  }
  function toggleHorn(){
    if(!s||s.mode!=='play'||pending||view||box||t<lock)return;
    if(s.horn<R.cap(s)){
      toast('鉱石をあと '+(R.cap(s)-s.horn)+' 個消すと使えます');A.fx('deny');return;
    }
    if(s.left===0&&horn){toast('手数は 0。好きな色を消そう');return}
    horn=!horn;clearHover();setHorn();
  }
  function action(id,sub){
    A.unlock();
    if(id==='sound'){
      muted=!muted;A.mute(muted);
      try{localStorage.setItem(key+'-mute',muted?'yes':'no')}catch{}
      const el=ui.querySelector('[data-do="sound"]');
      if(el)el.outerHTML=tool('sound',muted?'音を出す [M]':'消音 [M]',muted?'mute':'sound');
      if(!muted){A.unlock();A.fx('click')}return;
    }
    if(pending)return;
    if(id==='horn'){toggleHorn();return}
    if(id==='close'){A.fx('click');close();return}
    if(id==='visit'){
      close();view=true;vista=+sub;render();return;
    }
    if(id==='next'||id==='prev'){
      vista=(vista+s.stage+1+(id==='next'?1:-1))%(s.stage+1);render();return;
    }
    if(id==='view'){
      if(!s||box)return;
      view=!view;vista=s.stage;clearHover();render();return;
    }
    if(id==='new'&&!data)id='start';
    if(id==='start'||id==='continue'||id==='title'){
      s=id==='title'?null:id==='continue'?data:R.create();
      reset();A.fx(s?'whistle':'click');return;
    }
    if(id==='depart'||id==='retry'){
      if(id==='depart'){if(!R.depart(s))return}
      else R.start(s,true);
      reset();A.fx(s.stage%3===0&&id==='depart'?'upgrade':'whistle');
      if(s.stage%3===0&&s.stage>0&&id==='depart')toast('機関車進化　'+R.upgrades[R.legs[s.stage].world],2400);
      return;
    }
    if(id==='take'){
      if(sub in s.garage||s.cars.length<nextSlots())choose(sub);
      else{exchange=sub;show('take')}
      return;
    }
    if(id==='store'){choose(exchange);return}
    if(id==='add'){
      if(s.cars.length<nextSlots()&&!s.cars.includes(exchange)){
        s.cars.push(exchange);flash[s.cars.length-1]=1;
        close();A.fx('attach');save();render();
      }
      return;
    }
    if(id==='swap'){
      if(box==='take')choose(exchange,sub);
      else{
        const [out,incoming]=box==='unit'?[exchange,sub]:[sub,exchange];
        const j=s.cars.indexOf(out);s.cars[j]=incoming;flash[j]=1;
        close();A.fx('attach');save();render();
      }
      return;
    }
    if(id==='color'){selected=+sub;A.fx('click');model();return}
    if(id==='confirm'){
      s.paint=+selected;s.name=$('name').value.trim().replace(/号$/,'')||s.name;
      close();save();render();A.fx('attach');return;
    }
    if(['unit','details','reserve'].includes(id))exchange=sub;
    A.fx('click');show(id);
  }
  function pos(e){
    const b=app.getBoundingClientRect();
    return F.index((e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height);
  }
  function point(i){
    if(i===hover)return;
    if(i===-1){clearHover();return}
    hover=i;preview=R.inspect(s,i,horn);
    app.style.cursor=preview?'pointer':'default';
    hint();
  }
  app.addEventListener('pointermove',e=>{
    if(view)reveal();
    if(!s||view||s.mode!=='play'||pending||box||t<lock)return;
    point(pos(e));
  });
  app.addEventListener('pointerleave',clearHover);
  app.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]');
    if(el){
      if(box&&!modal.contains(el))return;
      action(el.dataset.do,el.dataset.id);return;
    }
    if(box){if(e.target===modal)close();return}
    if(view){reveal();return}
    if(!s||s.mode!=='play'||view||t<lock)return;
    const i=pos(e);if(i<0)return;
    A.unlock();input(i);
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){
      if(box)action('close');
      else if(view)action('view');
      else if(horn&&s.left)toggleHorn();
      else if(s)action('menu');
    }else if(e.target.tagName==='INPUT'){
      if(e.key==='Enter')action('confirm');
    }else if(view&&e.code==='ArrowLeft')action('prev');
    else if(view&&e.code==='ArrowRight')action('next');
    else if(e.code==='KeyM')action('sound');
    else if(e.code==='KeyV'&&!box)action('view');
    else if(e.code==='KeyH'&&!box)action('horn');
  });
  function burst(i,v,big){
    const from=F.X(i)+31, y=F.Y(i)+31;
    for(let j=0;j<(big?13:6);j++){
      const a=Math.random()*Math.PI*2,v0=60+Math.random()*190;
      particles.push({x:from,y,t,dx:Math.sin(a)*v0,dy:Math.cos(a)*v0-95,size:3+Math.random()*7,
        col:j%4===0?'#fffde1':(F.sets[v]||F.sets[5])[3+j%3]});
    }
  }
  function input(i){
    const cells=s.cells.slice(),before=s.horn;
    const r=R.move(s,i,horn);
    if(!r){point(i);A.fx('deny');return}
    clearHover();horn=s.mode==='play'&&!s.left;
    const big=r.km>=8||r.blast||r.horn;
    boost=Math.max(boost,Math.min(1,r.km/11));
    anim={t,r};pending=s.mode!=='play';lock=t+(r.horn?.39:big?.31:.26);
    r.hits.forEach(k=>burst(k,cells[k],big));
    r.delivered.forEach(k=>burst(k,7,true));
    const ct=r.hits.reduce((acc,k)=>acc+F.X(k)+31,0)/r.hits.length;
    const msg=r.chain?r.freq[7]+' 連鎖！ ＋10 km 込み':r.mail?'星便 '+r.mail+' 通 配達':r.freq[7]>1?r.freq[7]+' 連鎖！':r.make?(r.make===6?'大星釜':'星釜')+' 誕生':r.horn?'汽笛！':r.blast?'星釜 点火':'';
    const fuel=r.hits.slice(0,8).map(k=>({x:F.X(k)+31,y:F.Y(k)+31,col:F.sets[cells[k]]?.[4]||'#ffdb69'}));
    fly.push({t,km:r.km,big,msg,x:ct,fuel});
    if(r.horn){A.fx('whistle');A.fx('whale')}
    else if(r.blast)A.fx('boom');else A.fx('pop',r.hits.length);
    if(r.make===6||r.km>=15)A.fx('boost');
    if(r.rescue)toast('星鯨が星釜をひとつ置いてくれた！');
    if(r.active.length)A.fx('car');
    update();save();
    for(const id of new Set(r.active)){
      const j=s.cars.indexOf(id);
      flash[j]=1;
      const el=$('car'+j);el.classList.add('active');
      const a=R.carInfo(id,s.garage[id]);
      el.insertAdjacentHTML('beforeend',`<span class="charged">${a.text.replace(/^.+?で /,'').replace('を作る','')}</span>`);
    }
    if(!pending&&s.horn===R.cap(s)&&before<R.cap(s))$('horn').animate([{filter:'brightness(2)'},{filter:'brightness(1)'}],550);
    if(!pending&&s.km>=R.legs[s.stage].goal&&s.mail<R.legs[s.stage].mail)toast('距離は達成！ 残りの星便を下へ落とそう');
  }
  function effects(){
    fx.clearRect(0,0,1280,720);
    if(sceneMode==='play'&&!view){
      F.draw(fx,s,t,hover,preview,anim,horn);
      particles=particles.filter(p=>t-p.t<.46);
      for(const p of particles){
        const dt=t-p.t, d=p.size*(1-dt/.46);
        fx.fillStyle=p.col;fx.fillRect(p.x+p.dx*dt,p.y+p.dy*dt+dt*dt*395,d,d);
      }
      fly=fly.filter(p=>t-p.t<1.04);
      for(const p of fly){
        const dt=t-p.t;
        // 炉から機関車の焚き口へ、消した石の色で火の粉が飛ぶ
        if(dt<.52)for(const [i,stone] of p.fuel.entries()){
          const u=(dt-i*.012)*2.4;
          if(u<0||u>1)continue;
          for(let n=0;n<7;n++){
            const a=Math.max(0,u-n*.019),f=a*(2-a);
            const xx=stone.x+(front*2-206-stone.x)*f;
            const yy=stone.y+(252-stone.y)*a-68*Math.sin(a*Math.PI);
            fx.fillStyle=n?stone.col:'#ffffde';
            fx.fillRect(Math.round(xx),Math.round(yy),7-n,7-n);
          }
        }
        const y=348-44*(1-(1-dt)**3);
        fx.save();fx.globalAlpha=Math.min(1,(1.04-dt)*2.2);
        fx.translate(p.x,y);const z=.9+.24*Math.sin(Math.min(1,dt*3)*Math.PI);
        fx.scale(z,z);fx.lineJoin='round';fx.lineWidth=7;fx.strokeStyle='#15233e';fx.textAlign='center';
        const text=(str,h,sz,color)=>{
          fx.fillStyle=color;fx.font='bold '+sz+'px "Yu Gothic",Meiryo,sans-serif';
          fx.strokeText(str,0,h);fx.fillText(str,0,h);
        };
        text('+'+p.km+' km',0,p.big?39:29,p.big?'#ffdf73':'#e5ffff');
        if(p.msg)text(p.msg,-43,22,'#fff8ce');
        fx.restore();
      }
    }
  }
  let prev=performance.now();
  function tick(now){
    const dt=Math.min(.06,(now-prev)/1000);prev=now;
    if(!document.hidden){
      t+=dt;
      if(anim){
        const age=t-anim.t;
        if(!anim.fell&&age>.22){anim.fell=true;A.fx('fall')}
        if(pending&&age>1.03){
          pending=false;anim=null;flash=[];
          A.fx(s.mode==='end'?'finish':s.mode==='station'?'arrive':'fail');render();
          if(s.mode==='end')A.fx('whale');
        }else if(!pending&&age>1.05){
          anim=null;
          for(const el of ui.querySelectorAll('.charged')){el.parentNode.classList.remove('active');el.remove()}
        }
      }
      const target=view||!s?50:sceneMode==='end'?58:sceneMode==='play'?pending?15:36+boost*91:0;
      speed+=(target-speed)*(1-Math.exp(-dt*(speed<target?9:3.4)));if(speed<.2)speed=0;
      boost=Math.max(0,boost-dt*.71);flash=flash.map(f=>Math.max(0,(f||0)-dt));
      x+=speed*dt;A.speed(speed);
      const stage=view?vista:s?s.stage:0;
      const mode=view&&vista!==17?'play':sceneMode;
      front=Journey.draw(scene,{mode,t,x,speed,stage,level:s?Math.floor(s.stage/3):4,paint:s?s.paint:0,cars:s?s.cars:['rose','tide','star'],boost,flash,dt,view,arrival:pending});
      effects();
    }
    requestAnimationFrame(tick);
  }
  render();requestAnimationFrame(tick);
})();
