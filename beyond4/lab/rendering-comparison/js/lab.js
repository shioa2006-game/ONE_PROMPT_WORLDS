// 表示中のビューだけを同じ時計から更新する。セーブ・本体の初期化は行わない。
window.Lab=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),Q=Math.PI/2;
  const titles={A:'360° 積層模型',B:'固定ドット絵',C:'4方向ドット絵'};
  const points=[
    ['安土城',0,0,1.96,106],['城下町',3.45,3.65,1.75,45],['田畑',2.2,11.6,1.82,16],
    ['湖と橋',-3,6.6,1.61,26],['山林',3.1,-7,1.6,76],['行軍',2.8,5.55,1.93,19],
    ['全景',2.1,3,1.03,37],['作戦',1.5,2,.64,41],['地域',0,0,.75,0],['世界',0,0,0,0]
  ];
  const initial={x:1.15,y:1.55,zoom:2+Math.log2(1.5/1.05),lift:69,px:0,py:0};
  const s={...initial,a:0,q:0,lock:false,time:7,stage:3,armies:true,labels:false,help:false,paused:false,
    meter:false,task:0,built:false,gallery:0,mode:'A',point:-1};
  const scenery=()=>s.gallery||s.zoom>1;
  let panels=[],moving=null,pausedLoop=false,last=performance.now(),measureTime=last,frames=0,dur=0,dirty=true;
  let notice='',messageUntil=0;
  const enable=(el,on)=>el.setAttribute('aria-pressed',!!on);
  function notify(text,ms=3200){
    notice=text;messageUntil=performance.now()+ms;hint();
  }
  function hint(){
    const message=performance.now()<messageUntil?notice:
      s.task?$('task').selectedOptions[0].text+'　·　H 補助　 Esc 終了':'';
    $('hint').textContent=message;
    $('hint').hidden=!message||!!s.gallery;
  }
  function group(id,arr,fn) {
    $(id).replaceChildren(...arr.map((name,i)=>{
      const b=document.createElement('button');b.textContent=name;
      b.onclick=()=>{fn(i);sync()};
      return b;
    }));
  }
  function pressed(id,index){[...$(id).children].forEach((a,i)=>enable(a,i===index))}
  const modes=['A','B','C','AB','BC','AC','ABC'];
  group('modes',modes.map(a=>a.split('').join(' / ')),i=>switchView(modes[i]));
  group('places',points.map(a=>a[0]),preset);
  group('stages',['発展前','発展中','大都市'],i=>{
    if(s.gallery)culture(0);s.stage=i+1;s.task=0;clearSelection();notice='';
  });
  group('locks',['同一方向','回転を試す'],i=>s.lock=!i);
  const cultures=['安土へ','中国','イスラム','欧州'];
  for(const id of ['sub','cultures'])group(id,cultures,culture);
  function culture(n){
    s.gallery=n;
    $('panel').hidden=true;
    if(n&&!s.galleryBack){s.galleryBack=s.mode;switchView('ABC')}
    if(!n&&s.galleryBack){switchView(s.galleryBack);delete s.galleryBack}
  }
  function clearSelection(){s.selected=null;s.dest=null;s.built=false;s.done=false}
  function preset(i) {
    if(s.gallery) culture(0);
    s.px=s.py=0;s.point=i;
    const [,x,y,z,lift]=points[i];
    if(i<8){
      Object.assign(s,{x,y,lift,zoom:2+Math.log2(z/1.05)});
    }else s.zoom=z;
    if(s.zoom<=1&&i<8)s.zoom=1.08;
    $('panel').hidden=true;
  }
  function reset() {
    if(s.gallery)culture(0);
    Object.assign(s,initial,{a:0,q:0,point:-1,task:0});clearSelection();notify('安土城　·　初期視点',1200);
  }
  function sync(){
    dirty=true;
    for(const key of ['armies','labels','help','meter'])enable($(key),s[key]);
    $('task').value=s.task;
    $('sub').hidden=!s.gallery;
    $('lock').textContent=s.lock?'同一方向':'回転を試す';
    enable($('lock'),s.lock);
    pressed('modes',modes.indexOf(s.mode));pressed('stages',s.stage-1);pressed('places',s.gallery?-1:s.point);
    pressed('locks',s.lock?0:1);pressed('cultures',s.gallery);pressed('sub',s.gallery);
    $('panelBtn').setAttribute('aria-expanded',!$('panel').hidden);
    $('pause').textContent=s.paused?'▶':'Ⅱ';enable($('pause'),s.paused);
    $('readout').hidden=!s.meter;
    $('in').disabled=$('out').disabled=!!s.gallery;
    $('left').disabled=$('right').disabled=!scenery()||s.lock||s.mode==='B';
    hint();
  }
  function rotate(dir){
    if(!scenery()||s.lock||s.mode==='B'){notify(s.lock?'「同一方向」を解除すると回転できます':'固定の視点です');return}
    if(s.mode.includes('A'))s.a=(s.a+dir*(s.mode.includes('C')?Q:Q/6)+4*Q)%(4*Q);
    if(s.mode.includes('C'))s.q=(s.q+dir+4)%4;
    dirty=true;
  }
  function zoom(by) {
    if(s.gallery)return;
    const before=s.zoom;s.zoom=Azuchi.clamp(s.zoom+by,0,4.08);
    if(before>1&&s.zoom<=1){s.px=s.py=0;notify('地域図へ　·　北が上です',1500)}
    if(before<=1&&s.zoom>1)notify('安土　·　直前の視点に戻りました',1400);
    s.point=-1;sync();
  }
  function select(cam,x,y){
    if(s.gallery||s.zoom<=1)return;
    const o=Render.pick(cam,x,y);
    if(s.selected&&s.dest===null&&s.lastArmy&&s.selected===s.lastArmy&&(!o||s.task===4)){
      s.dest=cam.unproject(x,y);
      notify('移動先を指定　'+s.dest.x.toFixed(1)+' / '+s.dest.y.toFixed(1));
      if(s.task===4)s.done=true;
      dirty=true;return;
    }
    if(!o){s.selected=null;dirty=true;return}
    s.selected=o.id;
    if(o.enemy!=null){s.lastArmy=o.id;s.dest=null}
    const ok=s.task&&o.id===['','hidden','lot','forest','oda','smith','ambush'][s.task];
    if(o.id==='lot'&&s.task===2)s.built=true;
    s.done=ok&&s.task!==4;
    const t=s.built&&o.id==='lot'?'蔵を仮配置':o.name;
    notify((s.done?'達成　':'')+t+(o.enemy!=null?'　·　次に地面を選択':''));
    dirty=true;
  }
  function bind(p){
    const c=p.canvas;
    c.oncontextmenu=e=>e.preventDefault();
    c.addEventListener('wheel',e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*.15)},{passive:false});
    c.onpointerdown=e=>{
      if(![0,2].includes(e.button))return;
      c.setPointerCapture(e.pointerId);moving={x:e.clientX,y:e.clientY,d:0,right:e.button===2};
    };
    c.onpointermove=e=>{
      if(!moving||!p.cam)return;
      const dx=e.clientX-moving.x,dy=e.clientY-moving.y;
      moving.d+=Math.abs(dx)+Math.abs(dy);moving.x=e.clientX;moving.y=e.clientY;
      if(moving.right){
        if(p.mode==='A'&&!s.lock&&scenery())s.a=(s.a+dx*.008+8*Q)%(4*Q);
      }else if(!s.gallery&&moving.d>3){
        if(s.zoom<=1){s.px+=dx;s.py+=dy}
        else{
          const [u,v]=p.cam.delta(dx,dy);
          s.x=Azuchi.clamp(s.x-u,-12,17);s.y=Azuchi.clamp(s.y-v,-17,19);
        }
        s.point=-1;pressed('places',-1);
      }
      dirty=true;
    };
    c.onpointerup=e=>{
      if(moving&&!moving.right&&moving.d<=3&&p.cam)select(p.cam,e.offsetX,e.offsetY);
      moving=null;
    };
    c.onpointercancel=()=>moving=null;
  }
  function switchView(mode){
    s.mode=mode;
    panels=[...mode].map(m=>{
      const wrap=document.createElement('section');
      wrap.innerHTML='<canvas></canvas><div class="badge"><b>'+m+'</b><span>'+titles[m]+'</span><small></small></div><button class="compass" title="基準方向に戻す">N<i></i></button>';
      const canvas=wrap.querySelector('canvas'),compass=wrap.querySelector('button');
      compass.onclick=()=>{s.a=s.q=s.px=s.py=0;dirty=true};
      const p={mode:m,wrap,canvas,compass,badge:wrap.querySelector('small'),g:canvas.getContext('2d',{alpha:false})};
      bind(p);return p;
    });
    $('views').replaceChildren(...panels.map(p=>p.wrap));
    resize();sync();
  }
  function resize(){
    for(const p of panels){
      p.canvas.width=p.wrap.clientWidth;p.canvas.height=p.wrap.clientHeight;
    }
    dirty=true;
  }
  window.addEventListener('resize',resize);
  function draw() {
    // 分割してもタイルの大きさとシーン時刻は全列共通。
    const fit=Math.min(1.36,innerHeight/755,Math.max(.55,panels[0].canvas.width/900));
    s.scale=1.05*2**(s.zoom-2)*fit;
    Render.reset();
    for(const p of panels) {
      const c=p.canvas;
      const wide=!s.gallery&&s.zoom<=1;
      if(p.wide!==undefined&&p.wide!==wide&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        c.animate([{opacity:.42},{opacity:1}],{duration:260,easing:'ease-out'});
      }
      p.wide=wide;
      p.cam=Render.paint(p.g,p.mode,s,c.width,c.height);
      const label=s.gallery?'様式比較':s.zoom<=.5?'L0 世界':s.zoom<=1?'L1 地域':s.zoom<1.65?'L2 作戦':'L3 安土';
      if(p.badge.textContent!==label)p.badge.textContent=label;
      const angle=scenery()?Math.atan2(p.cam.si,.5*p.cam.co):0;
      p.compass.querySelector('i').style.transform='rotate('+angle+'rad)';
    }
    dirty=false;
  }
  function update(now){
    if(pausedLoop)return;
    const dt=now-last;last=now;
    if(!s.paused)s.time+=Math.max(0,Math.min(dt*.001,.2));
    const start=performance.now();
    if(dirty||!s.paused&&!s.gallery)draw();
    dur+=performance.now()-start;frames++;
    if(now-measureTime>500){
      if(s.meter){
        const mem=Render.memory();
        $('readout').textContent=s.mode+'  '+(frames*1000/(now-measureTime)).toFixed(1)+' Hz　描画 '+(dur/frames).toFixed(1)+' ms\n保持画像 '+(mem.image/1e6).toFixed(1)+' MB　'+mem.entries+' 枚\n'+(s.paused?'停止中':panels.length>1?'並列表示の合計':'単独表示')+'　'+Math.round(s.scale*64)+' px / 菱形';
      }
      measureTime=now;frames=dur=0;hint();
    }
    frameId=requestAnimationFrame(update);
  }
  function task(n) {
    s.task=n;clearSelection();notice='';
    if(n){
      s.stage=3;s.labels=s.help=false;s.armies=true;
      preset([0,0,1,4,5,1,4][n]);
      if(n===2){s.x=4.6;s.y=-1.5}
      if(n===4){s.x=.3;s.y=6.9;s.lift=20}
    }
    sync();
  }
  function download(blob,name){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  function shot(){
    draw();
    const c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;
    const g=c.getContext('2d');let x=0;
    for(const p of panels){g.drawImage(p.canvas,x,0);x+=p.canvas.width+2}
    c.toBlob(b=>download(b,'azuchi-'+s.mode+'-'+Date.now()+'.png'));
  }
  function hide(){
    $('restore').hidden=!document.body.classList.toggle('clean');
  }
  $('task').onchange=e=>task(+e.target.value);
  for(const id of ['armies','labels','meter','help'])$(id).onclick=()=>{s[id]=!s[id];sync()};
  const actions={pause:()=>s.paused=!s.paused,reset,left:()=>rotate(-1),right:()=>rotate(1),in:()=>zoom(.25),out:()=>zoom(-.25),
    lock:()=>s.lock=!s.lock,panelBtn:()=>$('panel').hidden=!$('panel').hidden,close:()=>$('panel').hidden=true,
    hide,restore:hide,shot,gallery:()=>culture(s.gallery?0:1)};
  for(const [id,fn] of Object.entries(actions))$(id).onclick=()=>{fn();sync()};
  window.addEventListener('keydown',e=>{
    if(pausedLoop||$('bench').open||e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(k==='escape'){
      if(!$('panel').hidden)$('panel').hidden=true;
      else if(s.gallery)culture(0);else task(0);
      sync();return;
    }
    if(e.target.tagName==='SELECT'&&e.target.offsetParent)return;
    const id={q:'left',e:'right',r:'reset',m:'armies',n:'labels',u:'hide',f:'meter',h:'help',s:'shot',' ':'pause'}[k];
    if(id){e.preventDefault();if(!e.repeat||k==='q'||k==='e')$(id).click()}
    if(/^[123]$/.test(k))switchView('ABC'[+k-1]);
  });
  switchView(new URLSearchParams(location.search).get('mode')?.match(/^(A|B|C|AB|BC|AC|ABC)$/)?.[0]||'A');
  draw();
  const first=performance.now();
  let frameId=requestAnimationFrame(update);
  return {s,first,switchView,preset,task,sync,draw,download,get panels(){return panels},
    stop(){pausedLoop=true;cancelAnimationFrame(frameId)},
    start(){if(pausedLoop){pausedLoop=false;dirty=true;last=performance.now();frameId=requestAnimationFrame(update)}}};
})();
