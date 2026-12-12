// 操作盤の絵記号と、編成・走行の各表示。
const UI=(()=>{
  const {types,stages,num}=LT;
  const symbol={
    sound:'M3 9H7L13 4V20L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
    mute:'M3 9H7L13 4V20L7 15H3Z M17 9L23 15M23 9L17 15',
    help:'M3 20V4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20ZM12 6V22M6 9L9 10M15 10L18 9M6 13L9 14M15 14L18 13',
    menu:'M3 6H21M3 12H21M3 18H21',
    zoom:'M10 3A7 7 0 1 0 10.1 3M15 15L22 22M7 10H13M10 7V13',
    steam:'M3 18A10 10 0 1 1 21 18M5 11L7 12M12 5V8M19 11L17 12M11 15L16 9M10 16A2 2 0 1 0 10 15.9M5 21H19',
    shield:'M12 2L21 6V11Q20 18 12 22Q4 18 3 11V6ZM8 12H16M12 8V16',
    hp:'M12 21L3 12C-2 4 7 0 12 7C17 0 26 4 21 12Z M4 12H8L10 9L13 15L15 12H20',
    arrow:'M2 12H21M14 5L21 12L14 19',
    coin:'M12 2A10 10 0 1 0 12.01 2ZM12 6L16 12L12 18L8 12Z',
    flip:'M2 8H21L16 3M22 16H3L8 21',
    change:'M3 11A9 9 0 0 1 19 6L21 9M21 3V9H15M21 13A9 9 0 0 1 5 18L3 15M3 21V15H9',
    wrench:'M21 4L16 9L14 7L19 2Q10 0 10 10L2 18L6 22L14 14Q23 15 21 4Z',
    link:'M13 16L9 20A4 4 0 0 1 3 14L7 10Q10 7 13 10M11 8L15 4A4 4 0 0 1 21 10L17 14Q14 17 11 14M8 16L16 8',
    play:'M6 4L20 12L6 20Z',
    pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
    horn:'M4 11C9 11 15 7 18 4V20Q12 14 4 14ZM6 15L8 21H11L9 15M21 9Q24 12 21 15',
    close:'M5 5L19 19M5 19L19 5',
    train:'M2 18H22L19 14V7H16V11H9V5H3V15H2ZM3 4H10M17 4Q16 1 12 2M5 20A2 2 0 1 0 5.1 20M15 20A2 2 0 1 0 15.1 20',
    plus:'M5 12H19M12 5V19',
    star:'M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z',
    chart:'M4 21V12H8V21ZM10 21V4H14V21ZM16 21V8H20V21Z'
  };
  function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" class="ic ${k}"><path d="${symbol[k]}"/></svg>`;}
  function wing(){
    const half=`<g fill="url(#metal)">
      <path d="M-29-10Q-80-27-142-19L-129-11Q-75-16-33-2Z M-36 3Q-88-10-119-6L-106 1Q-66-1-35 9Z M-36 14Q-70 4-96 5L-78 12Q-59 12-32 20Z M-28 23L-69 17L-53 24L-20 29Z"/>
      <path d="M-66 -22L-59 -32L-52 -21L-60 -14Z M-143 -23L-165 -16L-144 -15Z"/>
      <path d="M-34-18Q-72-35-156-25" stroke="#ffdf90" fill="none" />
    </g>`;
    return `<svg viewBox="-180 -54 360 108" class="emblem" aria-hidden="true">
      <defs><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fffbd7"/><stop offset=".54" stop-color="#ffdc83"/><stop offset="1" stop-color="#b57537"/></linearGradient></defs>
      ${half}<g transform="scale(-1 1)">${half}</g>
      <circle r="35" stroke="url(#metal)" stroke-width="3" fill="#172039"/><circle r="30" fill="none" stroke="#fcd785"/>
      <circle r="24" fill="none" stroke="#fcd785" stroke-width="4" stroke-dasharray="1.5 4.77"/>
      <path fill="url(#metal)" d="M0-52L7-10L22-21L10-5L33 0L10 5L22 21L6 10L0 51L-6 10L-22 21L-10 5L-33 0L-10-5L-22-21L-7-10Z"/>
      <path d="M0-15L6 0L0 15L-6 0Z" fill="#116479" stroke="#fdfbc1" stroke-width="2"/>
    </svg>`;
  }
  const money=n=>`<span class="gold">${icon('coin')}${n}</span>`;
  const heat=n=>`<span class="heat">${icon('steam')}+${n}</span>`;
  const btn=(id,body,cls='',disabled=false,title='')=>`<button data-act="${id}" class="${cls}" ${disabled?'disabled':''} ${title?'title="'+title+'" aria-label="'+title+'"':''}>${body}</button>`;
  const thumb=(k,w=110)=>`<canvas class="thumb" data-art="${k}" width="${w*2}" height="${Math.round(w*1.6)}" style="width:${w}px"></canvas>`;
  function paint(root){
    root.querySelectorAll('[data-art]').forEach(el=>{
      const w=el.width,h=el.height,k=el.dataset.art;
      RailArt.draw(el.getContext('2d'),k,w/2,h-2,w/(k==='engine'?228:124),1.5,18,0,1);
    });
  }
  const menu=u=>`<div class="controls">${btn('sound',icon(u.mute?'mute':'sound'),'circle',false,u.mute?'音を出す':'消音')}${btn('help',icon('help'),'circle',false,'旅の手引き')}${u.mode==='title'?'':btn('menu',icon('menu'),'circle',false,'メニュー')}</div>`;
  const edge=()=>`<div class="frameEdge">${[0,1,2,3].map(n=>`<svg class="edge${n}" width="132" height="92" viewBox="0 0 132 92"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M0 92V0H132M6 53V23L23 6H106M1 39L39 1M1 30L30 1M9 34V62L1 78M39 10H73L93 0"/><path fill="currentColor" d="M10 2L12 9L19 11L12 13L10 20L8 13L1 11L8 9ZM6 48L10 41L14 48L10 55ZM62 6L75 10L62 14L49 10Z"/></svg>`).join('')}</div>`;
  function title(u){
    return `${edge()}<div class="logo">${wing()}<h1>LAST TRAIN</h1><div class="sub">暁を運ぶ列車</div></div>
      <div class="start">${u.save?btn('continue','旅を続ける　'+icon('arrow'),'main jewel'):btn('start','旅をはじめる　'+icon('arrow'),'main jewel')}
      ${u.save?btn('new','新しい旅','quiet'):btn('help',icon('help')+'旅の手引き','quiet')}</div>
      <div class="imprint">ONE PROMPT WORLDS　 /　 34</div>${menu(u)}`;
  }
  function header(u){
    const {s,b,op,pred}=u,n=s.stage,station=u.mode==='station',r=10-s.heat;
    const hp=Math.ceil(station?s.hp:b.hp);
    const progress=Array.from({length:11},(_,i)=>`<i class="${i<n?'past':i===n?'now':''}"></i>`).join('');
    const press=station?Array.from({length:10},(_,i)=>`<i class="${i<s.heat?'used':i<(pred?.next.heat||0)?'new':''}"></i>`).join(''):'';
    return `<div class="header">
      <div class="route"><div><b>${station?'第 '+String(n+1).padStart(2,'0')+' 駅　'+stages[n][0]:stages[n][1]}</b><span>${icon('arrow')} ${stages[n+1][0]}</span></div><div class="track">${progress}</div></div>
      <div class="gauge health"><div>${icon('hp')} 耐久　<strong id="hp">${hp}</strong> / ${s.max}</div><div class="bar"><i id="hpbar" style="width:${hp/s.max*100}%"></i></div></div>
      <div class="wallet">${icon('coin')}<strong id="gold">${Math.floor((station?s.gold:b.gold)+.000001)}</strong>${station&&op&&pred.cost?' <small>−'+pred.cost+'</small>':''}</div>
      ${station?`<div class="gauge pressure"><div>${icon('steam')} 蒸気圧　<strong>${s.heat}${op?' → '+pred.next.heat:''}</strong> / 10</div><div class="pip">${press}</div></div>
      <div class="reserve"><strong>出発時の余力</strong><div>防壁 +${(op?10-pred.next.heat:r)*5}　作動速度 +${(op?10-pred.next.heat:r)*3}%</div></div>`:
      `<div class="combatStat"><span>${icon('shield')} 防壁 <strong id="barrier">0</strong></span><span>撃破 <strong id="kills">0</strong></span><span>連携 <strong id="links">0</strong></span></div>`}
      </div>${menu(u)}`;
  }
  const shorts={bolt:'単体を速射',arc:'最大4体に雷撃',flare:'最大3体を焼く',frost:'3体を遅延攻撃',sun:'装甲貫通の光線',dynamo:'両隣を追加作動',lens:'右の出力＋70%',bell:'右から左へ追奏',repair:'耐久を回復',ward:'防壁を張る',mint:'金貨を生産',coach:'両隣の出力＋30%'};
  function card(o,i,s){
    if(!o)return `<div class="card sold">${icon('link')}連結済み</div>`;
    const cars=o.cars.map(k=>`<div class="offer" data-tip="${k}">${thumb(k,125)}<b style="color:${types[k].color}">${types[k].name}</b><span>${shorts[k]}</span></div>`);
    return btn('buy:'+i,`<div class="duo">${cars.join('<div class="bind">'+icon('link')+'</div>')}</div>
      <div class="price">${money(o.cost)}${heat(o.heat)}<em>${s.gold<o.cost?'資金不足':s.heat+o.heat>=10?'自動出発':'仮配置 '+icon('arrow')}</em></div>`,'card'+(o.cost>s.gold?' poor':''));
  }
  const shortName=a=>({engine:'機関',dynamo:'魔炉',bell:'共鳴'})[a.k]||a.name.replace('車','');
  function carriageRow(u){
    const {cars,sel,op}=u, pos=World.layout(cars,'station'),n=(cars.length-1)/2;
    let html='';
    for(let i=0;i<n;i++){
      const x=pos[2*i].x-pos[0].w/2,w=pos[0].w*2;
      const tag=cars.slice(i*2,i*2+2).map(a=>`<span data-car="${a.i}" style="color:${a.color}">${w<125?shortName(a):a.name.replace('車','')}${w>=156&&a.lv>1?' '+['','Ⅰ','Ⅱ','Ⅲ'][a.lv]:''}</span>`).join('');
      html+=`<button class="pair ${sel===i?'chosen':''} ${w<115?'tiny':''}" style="left:${x}px;width:${w}px;height:${minHeight(pos[0].z)}px" data-act="pair:${i}" aria-label="第${i+1}組の再編成"><div class="touch"><span data-car="${i*2}"></span><span data-car="${i*2+1}"></span></div><div class="names">${tag}</div></button>`;
    }
    if(op&&['buy','move'].includes(op.kind)){
      for(let i=0;i<n;i++){
        const x=pos[i*2].x+pos[0].w/2;
        const w=Math.min(i===sel?94:55,2*pos[0].w-5);
        html+=`<button data-act="slot:${i}" aria-label="左から${i+1}番目に仮配置" class="slot ${i===sel?'chosen':''}" style="width:${w}px;left:${x}px;bottom:${434+minHeight(pos[0].z)-56}px">${i===sel?(w<82?'仮':'仮配置'):icon('arrow')}</button>`;
      }
    }
    const tail=pos.at(-1);
    return html+`<div class="engineArea" data-car="${cars.length-1}" style="left:${tail.x}px;width:${tail.w}px;height:${tail.z*120}px"></div><div class="loco" data-car="${cars.length-1}" style="left:${tail.x}px;width:${tail.w}px">${tail.w>110?'機関車':'機関'} ${tail.w>=76?['','Ⅰ','Ⅱ','Ⅲ'][cars.at(-1).lv]:''}</div>`;
  }
  function minHeight(z){return Math.round(100*z+46);}
  function station(u){
    const {s,op}=u;
    return header(u)+`<div class="sceneinfo">
      <div>${icon('star')}次の区間　<b>${stages[s.stage][1]}</b><i>◆</i>${stages[s.stage][2]}</div>
      ${!op?`<p>${stages[s.stage][3]}</p>`:''}</div>
      ${carriageRow(u)}<section class="dock">${op?editing(u):shop(u)}</section>`;
  }
  function shop(u){
    const {s}=u;
    return `<div class="shop">
      <div class="strip"><h2>${icon('link')}連結市場</h2><span>2両セットを選んで仮配置　｜　列車を選んで再編成</span>
      ${btn('reroll',icon('change')+'入替 '+money(1)+heat(1),'slim',s.gold<1)}</div>
      <div class="offers">${s.shop.map((o,i)=>card(o,i,s)).join('')}</div>
    </div>
    <aside><div class="count">${icon('train')} 編成　<b>${s.pairs.length*2+1} 両</b> ${btn('list','一覧','slim')}</div>
    ${s.last?btn('log',icon('chart')+'前区間　'+s.last.kills+'撃破　'+s.last.links+'連携','report'):`<p>余った蒸気は防壁と作動速度に。<br>蒸気圧が10になると自動出発。</p>`}
    ${btn('heal',icon('wrench')+'修復 +42　'+money(3)+heat(2),'repair',s.gold<3||s.hp>=s.max)}
    ${btn('depart','出発する　'+icon('arrow'),'main depart')}</aside>`;
  }
  function editing(u){
    const {s,op,cars,sel,pred:p}=u;
    const pair=sel==null?[]:cars.slice(sel*2,sel*2+2);
    const buying=op.kind==='buy',moving=op.kind==='move',up=op.kind==='up';
    const name=({buy:'購入して連結',move:'再編成を確定',up:'2両を改造',heal:'車体を修復',reroll:'商品を入替'})[op.kind];
    let links=[];
    for(const a of cars)for(const l of a.links){
      if(pair.includes(a)||pair.includes(cars[l.j]))links.push( (a.i+1)+' '+a.name+' → '+(l.j+1)+' '+cars[l.j].name+'　'+l.label);
    }
    const old=LT.lineup(s).reduce((v,c)=>v+c.links.length,0);
    const now=cars.reduce((v,c)=>v+c.links.length,0);
    return `<div class="editing">
      <div class="strip"><h2>${buying?'購入前の仮配置':moving?'再編成の仮配置':up?'改造の確認':op.kind==='heal'?'修復の確認':'入れ替えの確認'}</h2>
      ${pair.length?`<span>左から ${sel+1} 組目　·　連携反映済み</span>`:''}
      ${movable(op)?btn('prev','◀','slim',sel===0,'左へ')+btn('flip',icon('flip')+' 反転','flipbtn')+btn('next','▶','slim',sel===(cars.length-3)/2,'右へ'):''}
      ${moving||up?btn(up?'revert':'up',up?'位置変更へ':'2両を改造 '+money(s.pairs[op.index].lv+4)+heat(3),'slim',!up&&s.pairs[op.index].lv>=3):''}</div>
      ${pair.length?`<div class="comparison"><div class="specs">${pair.map(a=>`<div>${thumb(a.k,93)}<div><b style="color:${a.color}">${a.name}　Lv.${a.lv}</b><p>${LT.detail(a)}</p></div></div>`).join('')}</div>
        <div class="effects"><b>${icon('link')} 連携箇所　${old} → ${now}</b><div>${links.map(l=>'<p>'+l+'</p>').join('')||'この2両に関わる連携はありません'}</div></div></div>`:
        `<div class="confirmText">${op.kind==='heal'?'耐久　'+Math.ceil(s.hp)+' → '+Math.ceil(p.next.hp):'店頭の商品をすべて入れ替えます。'}<p>出発時の防壁　+${(10-p.next.heat)*5}　／　作動速度　+${(10-p.next.heat)*3}%</p></div>`}
    </div><aside class="checkout">
      <div class="cost">${money(p.cost)}　${heat(p.heat)}　${s.heat} → ${p.next.heat} / 10</div>
      <p class="${p.auto?'warn':''}">${p.err||(p.auto?'確定すると自動出発します':'確定するまで費用はかかりません')}</p>
      ${btn('commit',name+(p.auto?'・出発':''),'main '+(p.auto?'auto':''),!!p.err)}
      ${btn('cancel','取り消す','cancel')}</aside>`;
  }
  const movable=op=>op&&['buy','move'].includes(op.kind);
  function status(a){
    return a.attack?'与ダメージ '+Math.round(a.value):a.k==='repair'?'修復 '+num(a.value):a.k==='ward'?'防壁 '+num(a.value):a.k==='mint'?'金貨 '+num(a.value):a.value+' 回連携';
  }
  function ride(u){
    const {b,paused,speed,focus}=u;
    return header(u)+`<section class="ride">
      <div class="ridebar">
        <b id="wave">第 1 波</b><div class="timeline"><i id="line"></i></div>
        <span id="ridehint">魔物を選んで集中攻撃</span>
        ${btn('blast',icon('horn')+'<span id="charge">汽笛</span>','whistle',false,'満タンで全車を6秒間加速')}
        ${btn('auto',b.auto?'自動':'手動','slim '+(b.auto?'aqua':''),false,'汽笛の自動・手動切替')}
        ${btn('pause',icon(paused?'play':'pause')+(paused?'再開':'停止'),'slim')}
        ${btn('speed','× '+speed,'slim',false,'再生速度')}
      </div>
      <div class="ridecars">${btn('all',icon('train')+'全景','all '+(focus<0?'aqua':''))}
      ${b.cars.map((a,i)=>btn('focus:'+i,`<div data-car="${i}" style="--t:${a.color}">${thumb(a.k,78)}<span>${b.cars.length>25?shortName(a):a.name.replace('車','').replace('暁の機関','機関')}</span><i id="meter${i}"></i></div>`,'tile '+(focus===i?'focus':''))).join('')}</div>
    </section>${paused?`<div class="pausebanner">一時停止中　${btn('log','区間の記録','slim')}</div>`:''}`;
  }
  const find=id=>document.getElementById(id);
  function gauges(u){
    const {b}=u,hp=Math.ceil(b.hp);
    if(!find('hp')||!find('wave'))return;
    const set=(k,v)=>{if(String(v)!==find(k).textContent)find(k).textContent=v;};
    set('hp',hp);set('gold',Math.floor(b.gold+1e-6));set('barrier',Math.ceil(b.shield));set('kills',b.kills);set('links',b.links);
    set('wave','第 '+Math.max(1,b.wave)+' / 9 波');
    set('ridehint',b.stormIn<3?'天候ダメージまで '+Math.ceil(b.stormIn)+' 秒':b.target!=null?'集中攻撃中　再選択で解除':b.t<b.notice?.until?b.notice.text:b.boost?'全車加速中　×1.8':b.weather?'天候による被害に注意':'魔物を選んで集中攻撃');
    set('charge',b.boost?'加速 '+Math.ceil(b.boost)+'秒':'汽笛 '+Math.floor(b.whistle)+'%');
    find('hpbar').style.width=hp/u.s.max*100+'%';
    find('line').style.width=Math.min(100,b.t/51*100)+'%';
    for(const a of b.cars){
      const p=a.cd?Math.max(0,Math.min(1,1-a.wait/a.cd)):a.links.length?1:0;
      find('meter'+a.i).style.transform='scaleX('+p+')';
    }
  }
  function end(u){
    const {s}=u;
    return `${edge()}<div class="epilogue">${wing()}<h2>世界に、朝が帰ってきた。</h2>
      <p>終点、曙の灯台。最後の火種が空に昇る。<br>「朝の色、知ってるよ。みんなの窓の色だ」<br>そう言った子の手には、明日の始発の切符があった。</p>
      <div>${s.pairs.length*2+1} 両　◇　${s.kills} 体撃破　◇　${s.links} 回の連携</div></div>
      <div class="endcontrols">${btn('log',icon('chart')+'走行記録')}${btn('watch','車窓を眺める')}${btn('title','タイトルへ','main')}</div>${menu(u)}`;
  }
  function fail(u){
    return `<div class="veil"><div class="box failure"><h2>灯が消える前に</h2><p>${stages[u.s.stage][1]} で耐久が尽きました。<br>${u.b.kills} 体撃破　／　防壁で ${num(u.b.blocked)} 軽減　／　修復 ${num(u.b.healed)}</p>
      <p>${u.b.weather?'道中の天候にも備えて、防壁や修復を増やしてみましょう。':'一度に多くの敵に襲われたら、範囲攻撃や出力の連携が役立ちます。'}</p>
      ${btn('retry','駅から再編成　金貨 +3','main')}${btn('log','区間の記録')}${btn('title','タイトルへ')}</div></div>`;
  }
  function display(u){
    const root=find('ui');root.innerHTML=({title,station,ride,fail,end})[u.mode](u);
    find('frame').className=u.mode;
    paint(root);
    if(u.mode==='ride')gauges(u);
  }
  function report(u,list){
    const live=u.mode==='ride'||u.mode==='fail',d=live?u.b:u.s.last;
    const cars=list?u.cars:d.cars;
    const rows=cars.map((a,i)=>{
      const obj=types[a.k];
      return `<div class="row">${thumb(a.k,74)}<b style="color:${obj.color}">${i+1}　${obj.name}</b>
      <span>${list?LT.detail(a):status({...obj,...a})+(a.extra?'　追加作動 '+a.extra+'回':'')+(a.shatter?'　氷砕 '+a.shatter+'回':'')}</span>${list&&i<cars.length-1?btn('pair:'+Math.floor(i/2),'再編成','slim'):''}</div>`;
    });
    return `<h2>${list?'現在の編成':'区間の記録'}${cars.length>7?'<span class="scrollHint">全'+cars.length+'両　↓ スクロール</span>':''}</h2>
      ${list?'左が最後尾、右が機関車。上から2両ずつが1組です。':`<p>撃破 ${d.kills}　連携 ${d.links}　被害 ${num(d.taken)}　軽減 ${num(d.blocked)}　修復 ${num(d.healed)}　鋳造 ${num(d.earned)}</p>`}
      <div class="rows">${rows.join('')}</div>`;
  }
  function dialog(u,key){
    const book=`<h2>旅の手引き</h2>
      <h3>十の区間を越えて、最後の朝を灯台へ</h3>
      <p>駅に時間制限はありません。市場で2両を選び、左右の位置と向きを試してから連結します。組の中は切り離せません。列車を選ぶと再編成や改造ができます。</p>
      <h3>左が最後尾、右が機関車</h3>
      <p>車両にカーソルを置いて能力を確認。攻撃・修復・防壁・鋳造・機関車が「実働車」です。魔導炉は隣の実働車を追加作動。共鳴鐘は右の実働車か魔導炉に合わせて左の実働車を動かします。改造で出力が上がります。</p>
      <h3>蒸気圧が10で自動出発</h3>
      <p>余力1につき、その区間だけ防壁＋5、基本の作動速度に＋3%。防壁の上限は80です。金貨と耐久は次の駅へ持ち越し、到着時に補給と耐久18の修復を受けます。</p>
      <h3>道中は自動戦闘</h3>
      <p>敵の赤い目盛りは耐久、下の線が満ちると攻撃されます。敵を選んで集中攻撃、車両を選んで拡大。汽笛で6秒間加速します。スペースで一時停止、Escで戻ります。</p>`;
    const body=key==='help'?book:key==='log'||key==='list'?report(u,key==='list'):
      key==='new'?`<h2>新しい旅</h2><p>これまでの駅の保存を上書きします。</p>${btn('start','新しい旅をはじめる','main')}`:
      `<h2>LAST TRAIN</h2><p>${u.mode==='end'?'旅を終えました。':u.save?'駅で自動保存します。走行中は出発時点から再開します。':'この環境では記録を保存できません。'}</p>${btn('help','旅の手引き')}${btn('title','タイトルへ')}`;
    const root=find('modal');
    root.innerHTML=`<div class="veil" data-back><div class="box ${key}">${btn('close',icon('close'),'close',false,'閉じる')}${body}</div></div>`;
    paint(root);
  }
  function tip(e,u,el){
    const k=el.dataset.tip;
    const a=k?{...types[k],lv:1,mul:1,power:types[k].pow}:u.cars[Number(el.dataset.car)];
    if(!a)return;
    const box=find('tip'),rect=find('frame').getBoundingClientRect();
    const x=(e.clientX-rect.left)*1600/rect.width,y=(e.clientY-rect.top)*900/rect.height;
    const sig=a.k+'-'+a.i;
    if(!box.innerHTML||box.dataset.sig!==sig){
      box.dataset.sig=sig;
      box.innerHTML=`${thumb(a.k,121)}<div><b style="color:${a.color}">${a.name}　Lv.${a.lv}</b><p>${LT.detail(a)}</p>${a.value!=null?'<small>'+status(a)+'</small>':''}</div>`;
      paint(box);
    }
    box.style.left=Math.max(12,Math.min(1110,x-218))+'px';box.style.top=Math.max(95,y-198)+'px';
  }
  return {display,dialog,gauges,tip,movable};
})();
