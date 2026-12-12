// 空街ベーカリー　画面・入力・島ごとの記録
(()=>{
  'use strict';
  const T=Town,V=View,S=BakeryAudio;
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const icons={
    pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',
    sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 4q7 8 0 16',
    mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
    menu:'M4 6h16M4 12h16M4 18h16',close:'M5 5l14 14M5 19L19 5',
    left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
    book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
    map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15m8-12v15',
    blocks:'M2 3h8v8H2z M2 14h8v7H2z M14 14h8v7h-8z M15 6l3-3 4 4-4 4-4-4Z',
    rotate:'M20 10a8 8 0 1 0 0 5M20 4v6h-6',
    route:'M5 18L18 5M9 5h3M5 9v3 M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    undo:'M3 10l6-6M3 10l6 6M3 10h11q7 0 7 6v3',
    feather:'M3 21L16 8M6 18Q3 9 13 4q4-2 8-1 0 6-2 9l-5 1 3 2q-5 5-11 3Z',
    eye:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    yes:'M4 12l5 6L20 6',home:'M2 11l10-8 10 8M5 9v12h14V9M10 21v-7h4v7',
    lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    alert:'M12 3l10 18H2zM12 9v5M12 17v.5'
  };
  const icon=key=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='pause'?4:2.2)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[key]+'"/></svg>';
  all('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
  const pollen=document.createElement('div');
  pollen.className='pollen';
  pollen.innerHTML=Array.from({length:39},(_,i)=>'<i style="--x:'+i*59%100+'%;--y:'+i*17%100+'%;--delay:-'+(i*.841%5)+'s"></i>').join('');
  $('#title').prepend(pollen);
  const recordKey='skytown-bakery-v1', state=load();
  let s=null,l=null,g=null, ui={}, speed=1, paused=false, modal='',page=0,
    w,h,z, clock=0, last=0,stored=0, toastTimer, countdown=-1;
  function load(){
    try{
      const save=JSON.parse(localStorage.getItem(recordKey));
      if(save?.islands?.length===4&&save.stars?.length===4)return save;
    }catch{}
    return {current:0,islands:[null,null,null,null],stars:[0,0,0,0],muted:false}
  }
  function save(){
    try{localStorage.setItem(recordKey,JSON.stringify(state))}
    catch{$('#saveNotice').hidden=false}
  }
  function sound(){
    S.mute(state.muted);
    $('#sound').innerHTML=icon(state.muted?'mute':'sound');
    $('#sound').title=state.muted?'音を出す（M）':'音を消す（M）'
  }
  document.addEventListener('pointerdown',()=>S.unlock(),true);
  document.addEventListener('keydown',()=>S.unlock(),true);
  $('#sound').onclick=()=>{state.muted=!state.muted;sound();save();S.play('click')};
  sound();
  function resize(){
    z=Math.min(innerWidth/1240,innerHeight/720);
    w=Math.min(1550,innerWidth/z);h=Math.min(890,innerHeight/z);
    Object.assign($('#stage').style,{width:w+'px',height:h+'px',transform:'translate(-50%,-50%) scale('+z+')'});
    $('#game').classList.toggle('observing',!!ui.observe);
    V.resize(w,h,z*devicePixelRatio,l,ui.observe);
    if(s&&!ui.observe)rack()
  }
  window.addEventListener('resize',resize);
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)save()});
  function toast(str){
    clearTimeout(toastTimer);
    const e=$('#toast');e.textContent=str;e.classList.add('on');
    toastTimer=setTimeout(()=>e.classList.remove('on'),1850)
  }
  const num=i=>'0'+(i+1);
  function title(){
    close();save();
    s=l=g=null;ui={};S.scene(-1);
    $('#game').hidden=true;$('#title').hidden=false;
    document.body.className='cover';delete document.body.dataset.level;
    const progress=state.islands.some(Boolean);
    $('#start').innerHTML=icon('play')+(progress?'つづきから':'はじめる');
    $('#choose').hidden=!progress;
    $('#titleContent').style.top=progress?'48%':'50%';
    resize()
  }
  function enter(index,fresh=false){
    close();V.reset();
    const newGame=fresh||!state.islands[index];
    if(newGame)state.islands[index]=T.create(index);
    state.current=index;s=state.islands[index];l=T.levels[index];g=T.rebuild(s);
    ui={pick:-1,r:0,hover:null,grab:0,routes:false};
    page=0;paused=false;speed=1;countdown=-1;
    document.body.className='';document.body.dataset.level=index;
    $('#game').hidden=false;$('#title').hidden=true;
    $('#toast').classList.remove('on');
    S.scene(index);resize();
    ui.pick=available()[0]??-1;
    update();save();
    if(newGame)intro();
    else if(g.clear&&!s.cleared)finish()
  }
  $('#start').onclick=()=>{S.play('click');enter(state.current)};
  $('#choose').onclick=()=>map('title');
  $('#guideTitle').onclick=()=>guide('title');
  function clockUI(){
    $('#pause').classList.toggle('active',paused);
    $('#pause').innerHTML=icon(paused?'play':'pause');
    $('#pause').title=paused?'再開（スペース）':'時間を止める（スペース）';
    all('[data-speed]').forEach(b=>b.classList.toggle('active',!paused&&+b.dataset.speed===speed));
    if(s)info()
  }
  $('#pause').onclick=()=>{S.play('click');paused=!paused;clockUI()};
  for(const btn of all('[data-speed]'))btn.onclick=()=>{S.play('click');paused=false;speed=+btn.dataset.speed;clockUI()};
  const available=()=>s.poses.map((pose,i)=>pose?-1:i).filter(i=>i>=0);
  const moving=()=>ui.pick>=0&&s.poses[ui.pick];
  const pageCount=()=>Math.max(1,Math.ceil(available().length/3));
  const inHand=()=>available().slice(page*3,page*3+3);
  function report(t){
    const homes=l.houses.filter(n=>n.t===t);
    const linked=homes.filter(n=>g.by[n.id]?.ok).length;
    const placed=homes.filter(n=>g.by[n.id]).length;
    const sent=homes.reduce((sum,n)=>sum+s.units[n.id].count,0);
    const need=homes.length*l.quota;
    const good=T.needs[t];
    const source=[...T.needs[good]].map(key=>T.goods[key]).join(' ＋ ');
    return '<b>'+T.goods[good]+'　'+sent+' / '+need+' 個</b>'+
      '<div class="track"><span style="width:'+100*sent/need+'%"></span></div>'+
      '<small>'+source+' → '+T.names[good]+'</small>'+
      '<small>'+T.names[t]+'　接続 '+linked+' / '+homes.length+' 軒'+(homes.length>placed?'（未配置 '+(homes.length-placed)+'）':'')+'</small>'
  }
  function records(){
    for(const slot of all('[data-report]')){
      const t=slot.dataset.report, str=report(t);
      if(slot.dataset.msg!==str){
        slot.innerHTML=str;slot.dataset.msg=str
      }
      slot.parentElement.classList.toggle('highlighted',t===ui.filter)
    }
  }
  function note(t){
    const card=document.createElement('button');
    card.className='dispatch';
    card.innerHTML='<canvas width="125" height="121"></canvas><div data-report="'+t+'"></div>';
    V.mini(card.querySelector('canvas'),[{x:0,y:0,t}]);
    card.onclick=()=>{
      S.play('select');
      if(!ui.routes)network(t);
      else{ui.filter=ui.filter===t?null:t;records();info()}
    };
    return card
  }
  function rack(){
    const free=available(), count=pageCount();
    page=Math.max(0,Math.min(page,count-1));
    $('#rack header b').textContent=ui.routes?'配達ノート':'建築ピース';
    $('#remaining').textContent=ui.routes?s.total+' 個':'残り '+free.length;
    $('#ledger').hidden=!ui.routes;
    $('#rack').classList.toggle('read',ui.routes);
    $('#routes').classList.toggle('active',ui.routes);
    $('#undo').disabled=!s.undo.length;
    $('#recipes').replaceChildren();
    const pieces=$('#pieces');pieces.replaceChildren();
    if(ui.routes){
      for(const type of l.types)$('#recipes').appendChild(note(type));
      records();return
    }
    const extra=l.types.slice().sort((a,b)=>{
      const missing=t=>l.houses.filter(n=>n.t===t&&s.units[n.id].count<l.quota).length;
      return missing(b)-missing(a)
    });
    for(let j=0;j<3;j++){
      const i=inHand()[j];
      if(i==null){
        if(extra.length)pieces.appendChild(note(extra.shift()));
        else{
          const empty=document.createElement('div');empty.className='advice';
          empty.innerHTML=j===1?icon('route')+'<b>配達を見守ろう</b>家の数字は残りの注文数。<br>全て届くと旗が立ちます。':
            icon('rotate')+'<b>配置を変えるには</b>動かす施設をクリックして<br>移動先を選びます。';
          pieces.appendChild(empty)
        }
        continue
      }
      const b=document.createElement('button'), selected=i===ui.pick;
      b.className='piece'+(selected?' selected':'');
      b.dataset.index=i;
      const group=T.cells(s.level,i,{x:0,y:0,r:selected?ui.r:0});
      b.innerHTML='<canvas></canvas><b class="num">'+(j+1)+'</b><span>'+group.map(n=>T.names[n.t]).join('・')+'</span>';
      pieces.appendChild(b);
      const el=b.querySelector('canvas');
      el.width=el.clientWidth*2;el.height=el.clientHeight*2;
      V.mini(el,group);
      b.onclick=()=>select(i===ui.pick?-1:i);
    }
    $('#prev').disabled=$('#next').disabled=count<=1;
    $('#pages').innerHTML=count===1?'1 / 1':Array.from({length:count},(_,j)=>'<button class="'+(j===page?'active':'')+'" title="'+(j+1)+'ページ目"></button>').join('');
    all('#pages button').forEach((b,i)=>b.onclick=()=>changePage(i));
    $('#rotate').disabled=$('#cancel').disabled=ui.pick<0;
    records()
  }
  function changePage(p){
    const count=pageCount();page=(p+count)%count;select(inHand()[0]??-1)
  }
  $('#prev').onclick=()=>changePage(page-1);
  $('#next').onclick=()=>changePage(page+1);
  function quest(){
    const i=s.level, max=l.houses.length, left=l.houses.filter(n=>!g.by[n.id]).length;
    const html='<div class="isle">浮島 '+num(i)+'<span>'+T.levels.map((v,j)=>'<em class="'+(i===j?'on':state.stars[j]?'past':'')+'"></em>').join('')+'</span></div>'+
      '<h2>'+l.name+'</h2><div class="goal">全ての家に '+l.quota+' 回ずつ配達</div>'+
      '<div class="goalrow"><span>満腹の家</span><b class="bigcount">'+g.served+' / '+max+'</b></div>'+
      '<div class="track"><span style="width:'+100*g.served/max+'%"></span></div>'+
      '<small class="spread">配達可能 '+g.connected+' 軒<span>手札の家 '+left+' 軒</span></small>'+
      '<button class="bonus '+(g.gold?'won':'')+'">'+icon('feather')+'金の羽<span>強化 '+g.buffs+' / '+l.bonus+'</span>'+icon('right')+'</button>';
    if($('#quest').dataset.msg!==html){
      $('#quest').dataset.msg=html;
      $('#quest').innerHTML=html;
      $('#quest .bonus').onclick=bonus
    }
    $('#completed').hidden=!s.cleared&&!g.clear
  }
  function describe(n){
    const {t,u}=n, name=T.names[t], range=n.range+'マス';
    if(T.home(t)){
      const shop=T.names[T.needs[t]],want=T.goods[T.needs[t]];
      const status=u.count>=l.quota?'満腹！ 旗が立ったよ':n.ok?'配達待ち':n.from.length?shop+'の材料が足りません':range+'以内に'+shop+'が必要です';
      return [name+'　'+want+'  '+u.count+' / '+l.quota+' 回',status]
    }
    if(T.raw(t)){
      return [name+'　'+T.goods[t]+'の在庫 '+u.stock+' / 2　・　届け先 '+n.to.length+' 店',
        !n.ok?'花畑が隣にないため休止中':(n.boost?(t==='h'?'花畑で稼働中':'収穫速度 2 倍'):T.names[T.benefits[t]]+'の隣で収穫速度 2 倍')+'　／　配達 '+range]
    }
    if(T.shop(t)){
      return [name+'　'+T.goods[t]+'の在庫 '+u.stock+' / 2　・　届け先 '+n.to.length+' 軒',
        !n.ok?'不足中　'+n.missing.map(v=>T.goods[v]).join('・')+'　／　'+range+'以内に材料の生産地が必要です':
          [...T.needs[t]].map(v=>T.goods[v]+(u.bag[v]?' あり':T.incoming(s,n,v)?' 輸送中':' 待ち')).join('　')+'　／　配達 '+range]
    }
    return [name,({s:'隣の麦畑の収穫速度が2倍',f:'隣の養蜂場が稼働し、りんご園の収穫速度が2倍',m:'隣の施設は配達が届く範囲が2マスから3マスに拡大',t:'島に根を張る大樹。ツバメは上を飛んで通れます'})[t]]
  }
  function info(){
    if(!s)return;
    let big='',sub='',tone='',sym='blocks';
    const n=ui.hover&&g.grid.get(ui.hover.x+','+ui.hover.y);
    const action=moving()?'<button class="milky" id="stash">手元に戻す</button>':'';
    if(ui.ghost){
      if(ui.bad){
        big=ui.bad;tone='bad';sym='alert';sub='空き地で回転するか、別の場所を試そう。右クリックでも回転できます。'
      }else{
        const p=ui.preview, change=p.connected-g.connected, bonus=p.buffs-g.buffs;
        const sign=x=>x>0?'＋'+x:x<0?'−'+Math.abs(x):'±0';
        const warnings=[];
        const lost=g.nodes.filter(n=>T.home(n.t)&&n.ok&&!p.by[n.id]?.ok);
        if(lost.length)warnings.push('今の配達先が '+lost.length+' 軒外れます');
        for(const cell of ui.ghost){
          const a=p.by[cell.id];
          if(a.ok)continue;
          if(T.home(a.t)&&!lost.some(n=>n.id===a.id))warnings.push(T.names[a.t]+'に'+T.goods[T.needs[a.t]]+'が届かない');
          else if(T.shop(a.t))warnings.push(T.names[a.t]+'に'+a.missing.map(k=>T.goods[k]).join('・')+'が必要');
          else if(a.t==='h')warnings.push('養蜂場の隣に花畑が必要')
        }
        big='配達可能 '+p.connected+' 軒（'+sign(change)+'）　強化 '+p.buffs+'（'+sign(bonus)+'）';
        tone=lost.length?'bad':change>0||bonus>0?'good':'';
        const unused=ui.ghost.find(cell=>T.raw(cell.t)&&!p.by[cell.id].to.length);
        sub=warnings.length?warnings.slice(0,2).join('　／　'):change>0?'新しい配達ルートが開通！　クリックでここに配置':
          unused?T.names[unused.t]+'の届け先がありません。あとから近くに店を置けます。':
          'クリックで配置　／　右クリック・R キーで回転';
        sym=warnings.length?'alert':change>0?'yes':'route'
      }
    }else if(n){
      [big,sub]=describe(n);
      sub+=n.piece<0?'　・　固定':'　・　クリックで移動';
      sym=T.home(n.t)?'home':'route'
    }else if(ui.pick>=0){
      const types=l.shapes[ui.pick].map(n=>n.t);
      big=(moving()?'移動中　':'')+types.map(t=>T.names[t]).join(' ＋ ');
      sym=moving()?'rotate':'blocks';
      sub=moving()?'空き地をクリックで移設　／　回転 R　／　取り消し Esc':
        !s.level&&!s.poses.some(Boolean)?'赤い家から2マス以内にパン屋を置こう。空き地をクリックで配置、右クリックで回転。':
        types.includes('h')?'養蜂場は花畑の隣へ。ケーキ屋には小麦とはちみつを送ろう。':
        types.includes('p')?'パイ屋には小麦とりんごが必要。青い家にパイを送ろう。':
        types.includes('m')?'風車に接する施設は、配達の範囲が2マスから3マスに伸びます。':
        'クリックで配置　／　右クリック・R で回転　／　配置済みの施設をクリックで移動'
    }else{
      big=ui.routes?(ui.filter?T.goods[T.needs[ui.filter]]+' の配達網':'街全体の配達網'):'配置した施設をクリックして移動';
      sym='route';sub=ui.routes?'右の注文を選んで経路を絞り込み。もう一度選ぶと全体表示に戻ります。':
        available().length?'施設にカーソルを合わせて稼働状況を確認。右のピースを選ぶと建設できます。':'全てのピースを配置しました。配達網を開くと、注文別にルートを確認できます。'
    }
    if(paused)big='一時停止中　'+big;
    const html='<span class="medal">'+icon(sym)+'</span><div class="infoText"><b class="'+tone+'">'+big+'</b><div class="sub">'+sub+'</div></div>'+action;
    if($('#info').dataset.html!==html){
      $('#info').dataset.html=html;$('#info').innerHTML=html;
      if(action)$('#stash').onclick=stash
    }
  }

  function inspect(pos){
    Object.assign(ui,{hover:pos,preview:null,ghost:null,bad:''});
    const n=pos&&g.grid.get(pos.x+','+pos.y);
    let cursor=n&&n.piece>=0?'grab':'default';
    if(pos&&ui.pick>=0&&(!n||n.piece===ui.pick)&&l.ground.has(pos.x+','+pos.y)){
      const p={...pos,r:ui.r};
      const anchor=T.cells(s.level,ui.pick,p)[ui.grab];
      p.x+=pos.x-anchor.x;p.y+=pos.y-anchor.y;
      ui.pose=p;
      ui.ghost=T.cells(s.level,ui.pick,p);
      ui.bad=T.check(s,g,ui.pick,p);
      if(!ui.bad)ui.preview=T.graph(s,ui.pick,p);
      cursor=ui.bad?'not-allowed':'pointer'
    }
    $('#world').style.cursor=cursor;
    info()
  }
  function update(){
    rack();quest();clockUI();inspect(null)
  }
  function select(i,grab=0){
    S.play('select');
    Object.assign(ui,{pick:i,grab,r:s.poses[i]?.r||0,routes:false,filter:null});
    rack();inspect(null)
  }
  function rotate(d=1){
    if(ui.pick<0)return;
    ui.r=(ui.r+d+4)%4;S.play('rotate',ui.r);rack();inspect(ui.hover)
  }
  $('#rotate').onclick=()=>rotate();
  $('#cancel').onclick=()=>select(-1);
  function network(t){
    ui.routes=!ui.routes;
    ui.filter=t;
    if(ui.routes){
      ui.saved=ui.pick;ui.pick=-1
    }else{
      ui.pick=ui.saved??-1
    }
    rack();inspect(null)
  }
  $('#routes').onclick=$('#backRack').onclick=()=>{
    S.play('click');network(null)
  };
  function claimed(){
    if(g.gold&&state.stars[s.level]===1){
      state.stars[s.level]=2;S.play('grow');toast('金の羽を獲得！');save()
    }
    if(g.clear&&!s.cleared&&countdown<0)countdown=1.35;
    if(!g.clear)countdown=-1
  }
  function place(){
    const i=ui.pick, movingNow=moving();
    if(ui.bad){S.play('invalid');toast(ui.bad);return}
    if(!ui.preview)return;
    const diff=ui.preview.connected-g.connected;
    g=T.put(s,i,ui.pose);
    for(const n of ui.ghost)V.event('place',n);
    S.play('place',Math.max(0,diff));
    if(diff>0)toast('新しく '+diff+' 軒に届きます！');
    else if(diff<0)toast('配達可能な家が '+(-diff)+' 軒減りました');
    else if(!s.level&&i===0&&!g.connected)toast('パン屋をクリックして赤い家の近くへ移そう');
    page=Math.min(page,pageCount()-1);
    ui.pick=movingNow?-1:inHand()[0]??-1;ui.r=0;ui.grab=0;
    claimed();update();save()
  }
  function stash(){
    if(!moving())return;
    const i=ui.pick;g=T.put(s,i,null);
    page=Math.floor(available().indexOf(i)/3);ui.grab=0;
    S.play('undo');claimed();update();save()
  }
  function undo(){
    if(!s.undo.length)return;
    if(ui.routes)network(null);
    const i=s.undo[s.undo.length-1].i;
    g=T.undo(s);S.play('undo');ui.pick=s.poses[i]?-1:i;
    if(ui.pick>=0)page=Math.floor(available().indexOf(i)/3);
    ui.grab=0;ui.r=0;claimed();update();save()
  }
  $('#undo').onclick=undo;
  const board=$('#world');
  function observe(){
    S.play('click');
    if(ui.routes)network(null);
    ui.observe=!ui.observe;
    ui.pick=-1;ui.grab=0;ui.r=0;
    inspect(null);resize();
    if(ui.observe&&s.cleared){speed=1;paused=false;clockUI()}
  }
  $('#observe').onclick=$('#exitView').onclick=observe;
  function pointer(e){
    const r=board.getBoundingClientRect();
    return V.hit((e.clientX-r.left)/z,(e.clientY-r.top)/z,g,ui.pick<0)
  }
  board.onpointermove=e=>{
    if(ui.observe)return;
    const p=pointer(e);
    if(p.x!==ui.hover?.x||p.y!==ui.hover?.y)inspect(p)
  };
  board.onpointerleave=()=>{if(s)inspect(null)};
  board.oncontextmenu=e=>{e.preventDefault();if(!modal)rotate()};
  board.onwheel=e=>{e.preventDefault();if(!modal)rotate(e.deltaY>0?1:-1)};
  board.onclick=e=>{
    if(modal||ui.observe)return;
    const p=pointer(e);inspect(p);
    if(ui.ghost){place();return}
    const n=g.grid.get(p.x+','+p.y);
    if(n&&n.piece>=0){
      select(n.piece,l.shapes[n.piece].findIndex(x=>x.id===n.id));return
    }
    if(n){S.play('invalid');toast(T.names[n.t]+'は島に固定されています')}
    else if(ui.pick<0&&available().length)toast('右の建築ピースを選んでください')
  };
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){
      if(modal){const btn=$('.closeX')||$('#sheet [data-escape]');btn?.click()}
      else if(s){if(ui.observe)observe();else if(ui.routes)network(null);else if(ui.pick>=0)select(-1);else menu()}
      return
    }
    if(modal)return;
    if(e.code==='KeyM'){$('#sound').click();return}
    if(!s)return;
    if(['Space','Tab'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyV'){observe();return}
    if(e.code==='Space'){$('#pause').click();return}
    if(ui.observe)return;
    if(e.code==='KeyR')rotate(e.shiftKey?-1:1);
    if(e.code==='KeyZ')undo();
    if(e.code==='Tab')$('#routes').click();
    if(e.code==='KeyE')changePage(page+1);
    if(e.code==='KeyQ')changePage(page-1);
    if(e.code==='Delete'||e.code==='Backspace')stash();
    if(/^[123]$/.test(e.key)&&inHand()[+e.key-1]!=null)select(inHand()[+e.key-1])
  });
  function close(){
    modal='';$('#dialog').hidden=true;
    $('#sheet').replaceChildren();last=0
  }
  function show(key,html,actions,back=null,wide=false){
    modal=key;
    if(s)inspect(null);
    $('#dialog').hidden=false;
    const sheet=$('#sheet');sheet.classList.toggle('wide',wide);
    sheet.innerHTML=(back?'<button class="closeX" title="閉じる">'+icon('close')+'</button>':'')+html;
    if(back)$('.closeX').onclick=()=>{S.play('click');back()};
    for(const [id,fn] of Object.entries(actions)){
      const btn=$('#sheet [data-do="'+id+'"]');
      if(btn)btn.onclick=()=>{S.play('click');fn()}
    }
  }
  const btn=(id,txt,cls='simple',esc=false)=>'<button data-do="'+id+'" class="'+cls+'" '+(esc?'data-escape':'')+'>'+txt+'</button>';
  function intro(){
    const codes=['wbr','apu','hkv','bpk'][s.level];
    const labels=['麦畑　→　パン屋　→　赤い家','りんご園 ＋ 麦畑　→　パイ屋　→　青い家','養蜂場 ＋ 麦畑　→　ケーキ屋　→　紫の家','食パン　・　アップルパイ　・　蜜ケーキ'];
    show('intro','<div class="label">浮島 '+num(s.level)+'　/　04</div><h2>'+l.name+'</h2>'+
      '<canvas class="introArt" width="908" height="256"></canvas><h3>'+labels[s.level]+'</h3><p>'+l.intro+'</p>'+
      '<div class="note">'+(s.level===0?'ツバメは縦横に合計2マスまで自動で運びます。手札の家も建てよう。家の数字は残りの注文数です。<br>':'')+l.lesson+'</div>'+
      '<div class="row">'+btn('go','街をつくる '+icon('right'),'primary',true)+'</div>',{go:close});
    V.intro($('.introArt'),[...codes])
  }
  function menu(){
    S.play('click');
    show('menu','<div class="label">浮島 '+num(s.level)+'</div><h2>'+l.name+'</h2><div class="stack">'+
      btn('resume',icon('play')+'街へ戻る','primary')+btn('guide',icon('book')+'遊び方と施設一覧')+
      btn('map',icon('map')+'島をえらぶ')+btn('reset',icon('rotate')+'この島をやり直す')+
      btn('title',icon('home')+'タイトルへ')+'</div><p>進み具合は島ごとに自動保存されます。</p>',
      {resume:close,guide:()=>guide('menu'),map:()=>map('menu'),reset:()=>reset(menu),title},close)
  }
  function reset(back){
    show('reset','<h2>'+l.name+'をやり直す？</h2><p>この島の建物と配達状況を初期化します。<br>獲得した羽とほかの島の記録は残ります。</p><div class="row">'+
      btn('back','戻る')+btn('reset','やり直す','primary')+'</div>',{back,reset:()=>enter(s.level,true)},back)
  }
  function map(origin){
    const back=origin==='menu'?menu:origin==='end'?ending:close;
    const actions={};
    let html='<div class="label">SKYTOWN BAKERY</div><h2>島をえらぶ</h2><div class="stack">';
    T.levels.forEach((level,i)=>{
      const open=!i||state.stars[i-1], star=state.stars[i];
      html+='<button data-do="isle'+i+'" class="island '+(star?'done ':'')+(s&&i===s.level?'current':'')+'" '+(!open?'disabled':'')+'>'+
        num(i)+'　'+(open?level.name:'雲の向こう')+'<small>'+(star===2?'金の羽':star?'配達完了':state.islands[i]?'建築中':open?'出発':'未開放')+'</small>'+icon(star?'feather':open?'right':'lock')+'</button>';
      actions['isle'+i]=()=>enter(i)
    });
    show('map',html+'</div>',actions,back)
  }
  function guide(origin){
    const back=origin==='menu'?menu:close;
    const tip=(t,name,desc)=>'<div><div class="row"><canvas width="144" height="132" data-tip="'+t+'"></canvas><span><b>'+name+'</b>'+desc+'</span></div></div>';
    show('guide','<div class="label">ツバメの手引き</div><h2>街のつくり方</h2>'+
      '<div class="guidegrid"><div><b>① ピースを回して置く</b>右から選んで空き地をクリック。右クリック・R で回転。矢印で手札のページをめくれます。</div>'+
      '<div><b>② 全ての家を満腹にする</b>手札の家も全て建てよう。ツバメは縦横に合計2マスまで運びます。斜め隣は2マスです。</div>'+
      tip('b','パン屋 → 赤い家','麦畑から小麦を運び、食パンを焼きます。')+
      tip('p','パイ屋 → 青い家','小麦とりんご園のりんごを合わせてパイに。')+
      tip('k','ケーキ屋 → 紫の家','小麦とはちみつで蜜ケーキ。養蜂場には隣に花畑が必要。')+
      tip('m','風車と強化','風車の隣は配達が3マスに。麦畑は水、りんご園は花の隣で収穫速度2倍。隣は辺を共有する4マス。')+
      '<div><b>③ うまく届かないとき</b>赤い「!」は不足の印。施設にカーソルを合わせて原因を調べ、配達網でルートを確認。家の数字は残りの注文数です。</div>'+
      '<div><b>④ 何度でも引っ越し</b>建物をクリックしてピースごと移動。下の「手元に戻す」で保管できます。Z で配置を戻し、スペースで時間を止められます。</div></div>'+
      '<div class="row">'+btn('back','閉じる','primary')+'</div>',{back},back,true);
    all('[data-tip]').forEach(c=>V.mini(c,[{x:0,y:0,t:c.dataset.tip}]))
  }
  function bonus(){
    show('bonus','<div class="stamp">'+icon('feather')+'</div><h2>金の羽</h2><p>満腹になった後も、全ての家に同時に届く<br>配達網をつくると特別な羽がもらえます。</p>'+
      '<div class="note">満腹の家　'+g.served+' / '+l.houses.length+' 軒<br>配達可能　'+g.connected+' / '+l.houses.length+' 軒<br>生産地の強化　'+g.buffs+' / '+l.bonus+' か所以上</div>'+
      '<p>麦畑は湧き水、りんご園と養蜂場は花畑が隣にあると強化されます。金の羽は次の島に進むための条件には含まれません。</p>'+
      btn('ok','街へ戻る','primary'),{ok:close},close)
  }
  $('#menu').onclick=menu;$('#guide').onclick=()=>guide('game');

  function finish(){
    countdown=-1;
    if(ui.observe)observe();
    if(g.clear){
      s.cleared=true;
      state.stars[s.level]=Math.max(state.stars[s.level],g.gold?2:1);
      save();quest()
    }
    const final=s.level===3;
    const gold=state.stars[s.level]===2;
    S.play('clear');
    const stories=['パンの香りを追って、りんごの島から小さな注文が届いた。','青い屋根の煙突から立つ甘い煙が、遠くの花の島まで届いた。','ツバメたちが運んできたのは、三つの街の味を一度に楽しめるお祭りの招待状。','どの窓にも明かりが灯った。お祭りのはじまりを告げる鐘が鳴っている。'];
    show('finish','<div class="stamp">'+icon('feather')+' '+(gold?'金の羽':'配達完了')+'</div><h2>'+l.name+'の食卓</h2>'+
      '<h3>'+l.houses.length+' 軒の家が満腹になりました！</h3><p>'+stories[s.level]+'</p>'+
      (gold?'<div class="note">全ての家を結び、生産地を強化できました。金の羽が島の記録に加わりました。</div>':'<div class="note">さらに挑戦　全ての家につなぎ、'+l.bonus+' か所以上の生産地を強化すると金の羽がもらえます。</div>')+
      '<div class="row">'+btn('back','街を眺める','simple',true)+btn('next',(final?'お祭りへ':'次の島へ')+icon('right'),'primary')+'</div>',
      {back:()=>{close();observe()},next:()=>final?ending():enter(s.level+1)})
  }
  function ending(){
    S.scene(4);S.play('finish');
    const gold=state.stars.filter(v=>v===2).length;
    const total=state.islands.reduce((k,v)=>k+(v?.total||0),0);
    show('end','<div class="label">空街ベーカリー</div><h2>雲の上のパン祭り</h2>'+
      '<div class="festival"></div><p>パンの香りに包まれた、四つの空の街。<br>最後のひと切れは、今日も空を飛び回った<br>小さな配達員のために。</p>'+
      '<h3>届けたお菓子とパン　'+total+' 個　｜　金の羽　'+gold+' / 4</h3><p>'+(gold===4?'四枚の金の羽が、虹色の航路を描いている。':'また明日も、空の道で会いましょう。')+'</p>'+
      '<div class="row">'+btn('map','島をえらぶ')+btn('title','タイトルへ','primary',true)+'</div>',{map:()=>map('end'),title},null,true)
  }
  $('#completed').onclick=finish;
  function signal(kind,n){
    V.event(kind,n);
    if(['grow','send','deliver','bake'].includes(kind))S.play(kind,n.u.count);
    if(kind==='grow'){quest();save()}
    if(kind==='deliver'||kind==='grow'||kind==='extra'){
      if(ui.routes)$('#remaining').textContent=s.total+' 個';
      records()
    }
  }
  function frame(now){
    const dt=last?Math.min(.125,(now-last)/1000):0;
    last=now;
    if(s&&!modal&&!document.hidden){
      if(!paused){
        let left=dt*speed;
        while(left>.00001){
          const part=Math.min(.05,left);T.step(s,g,part,signal);left-=part
        }
        clock+=dt*(1+(speed-1)*.28);
        claimed();
        if(countdown>=0){
          countdown-=dt;
          if(countdown<=0)finish()
        }
      }
      if(now-stored>2500){save();stored=now}
      if(ui.hover&&now%200<dt*1000)info()
    }
    if(s)V.draw(s,g,ui,clock,modal?0:dt);
    requestAnimationFrame(frame)
  }
  title();requestAnimationFrame(frame)
})();
