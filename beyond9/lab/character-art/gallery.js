/* 展示の状態はこのタブ内だけに保持する。R ペインだけが比較用原画を読む。 */
((A)=>{
  'use strict';
  const $=x=>document.getElementById(x), $$=x=>Array.from(document.querySelectorAll(x));
  const icons={
    hide:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    show:'M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6',
    plus:'M4 12h16M12 4v16',minus:'M4 12h16',
    png:'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',rewind:'M4 4v16M20 5 8 12l12 7Z',
    pause:'M8 5v14m8-14v14',play:'M6 4v16l14-8Z',
    single:'M3 4h18v16H3Z',split:'M2 4h20v16H2ZM12 4v16',grid:'M2 3h20v18H2ZM12 3v18M2 12h20'
  };
  const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  for(const k of ['hide','show','png','minus','plus','rewind']){
    $(k).innerHTML=icon(k)+(k==='png'?'PNG':'');
    $(k).ariaLabel=$(k).title;
  }
  const tabs={
    trio:['全身','三人の見習い魔法使い'],solo:['個別','一人ずつ見比べる'],
    face:['顔','顔の造形'],sheet:['表情','十の表情'],field:['フィールド','探索の風景'],
    dialog:['会話','会話の構図'],magic:['魔法','杖先と魔法の軌跡']
  };
  const layouts={single:'単独',split:'比較',grid:'一覧'};
  const labels={R:'原画',A:'現行版',B:'高精細・全身',C:'デフォルメ',D:'会話用・胸上'};
  const dialogLabels={A:'現行の会話',B:'デフォルメ拡大',C:'高精細・胸上',D:'二人の対話'};
  const versions={trio:'RABC',solo:'RABCD',face:'RABCD',sheet:'ABCD',field:'ABC',magic:'ABC',dialog:'ABCD'};
  const backgrounds={white:'白',gray:'ライトグレー',dark:'夜色',alpha:'透過',court:'学院の中庭',forest:'シダルの森'};
  const chips=['white','#e4e7eb','#142334','repeating-conic-gradient(#acb4b4 0 25%,#fff 0 50%) 0 0/12px 12px','linear-gradient(140deg,#9ad9f7 32%,#edd09f 35% 65%,#628941 65%)','linear-gradient(140deg,#0b3645,#438b70 66%,#bfe156)'];
  const defaults={mode:'trio',v:'B',left:'R',layout:'single',id:0,mood:'normal',pose:'idle',t:0,still:true,zoom:1,dx:0,dy:0,quality:'detail',bg:'white',place:'court',size:100,space:100};
  const s={...defaults};
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,dirty=true,last=0,raf,timer,panels=[],reference,refStatus=0;
  const scene=()=>['field','magic','dialog'].includes(s.mode);
  const names=()=>s.mode==='dialog'?dialogLabels:labels;
  const choices=()=>Object.fromEntries([...versions[s.mode]].map(k=>[k,names()[k]]));
  const button=(key,k,label,val,extra='')=>`<button type="button" data-key="${key}" data-value="${k}" aria-pressed="${String(val)===String(k)}" ${extra}>${label}</button>`;
  const group=(label,body)=>`<div class="group"><div class="label">${label}</div>${body}</div>`;
  const buttons=(key,dict,cls='')=>`<div class="choices ${cls}" ${cls?'':'style="grid-template-columns:repeat('+Object.keys(dict).length+',1fr)"'}>${Object.entries(dict).map(([k,t])=>button(key,k,(cls==='version'?`<b>${k==='R'?'◇':k}</b>`:'')+t,s[key])).join('')}</div>`;
  const select=(key,desc,options)=>`<div><label for="f-${key}">${desc}</label><select id="f-${key}" data-key="${key}">${Object.entries(options).map(([k,label])=>`<option value="${k}" ${k===s[key]?'selected':''}>${label}</option>`).join('')}</select></div>`;
  const range=(key,label,min,max)=>group(`${label} <output id="${key}">${s[key]}%</output>`,`<input data-key="${key}" type="range" min="${min}" max="${max}" aria-label="${label}" value="${s[key]}">`);
  function controls(){
    const dialog=s.mode==='dialog',game=scene(),sheet=s.mode==='sheet';
    $('nav').innerHTML=Object.entries(tabs).map(([k,[label]])=>button('mode',k,label,s.mode)).join('');
    $('no').textContent='No. 0'+(Object.keys(tabs).indexOf(s.mode)+1);
    $('heading').textContent=tabs[s.mode][1];
    $('modes').innerHTML=Object.entries(layouts).filter(([k])=>k!=='grid'||['trio','dialog','face'].includes(s.mode))
      .map(([k,v])=>button('layout',k,icon(k)+v,s.layout)).join('');
    let h='';
    if(['solo','face','sheet','dialog'].includes(s.mode))h+=group(dialog?'話す人':'人物',buttons('id',A.names));
    if(s.layout==='split')h+=`<div class="pair">${select('left','比較元',choices())}${select('v','比較先',choices())}</div>`;
    if(s.layout==='single')h+=group(dialog?'会話の構成':'描画バージョン',buttons('v',choices(),'version'));
    if(game){
      h+=group('場所',buttons('place',{court:'学院の中庭',forest:'シダルの森'}));
      if(!dialog)h+=range('size','人物の大きさ',60,184)+range('space','人物の間隔',68,135);
      if(dialog)h+=select('mood','表情',A.moods);
    }else{
      if(!sheet)h+=`<div class="pair">${select('mood','表情',A.moods)}${select('pose','動作',A.poses)}</div>`;
      h+=group(`背景　<span style="font-weight:400">${backgrounds[s.bg]}</span>`,
        `<div class="swatches">${Object.entries(backgrounds).map(([k,v],i)=>button('bg',k,'',s.bg,`title="${v}" aria-label="${v}" style="background:${chips[i]}"`)).join('')}</div>`);
    }
    if(s.layout!=='single'||s.v!=='R')h+=group('描画精度',buttons('quality',{detail:'高精細',native:'端末等倍'}));
    $('controls').innerHTML=h;
    let note=game?(dialog?'第一章の森で交わす三人の言葉。話す人と構図を替えて、表情と台詞の読みやすさを比較できます。':
      s.mode==='magic'?'時間のつまみを動かすと、構えから「ルフ」の着弾までを一コマずつ追えます。':'大きさと間隔を動かして、仲間や調べられるものとの重なりを確認できます。'):
      sheet?'同じ人物の十の表情。顔を押すと、個別に拡大して動きを確認できます。':
      s.layout==='single'&&s.v==='R'?'提供された比較用原画です。背景は固定です。B キーで高精細版へ切り替えられます。':
      'ホイールで拡大、ドラッグで移動。R / B キーで原画と高精細版を同じ位置で切り替えられます。';
    if(!game&&!sheet&&s.pose==='study')note='フィンは文字を観察し、ロッタは快活に笑い、ニルスは本を開きます。';
    $('notes').innerHTML=`<strong>${game?'本編の構図で試す':'見比べ方'}</strong>${note}`;
    if(s.layout!=='single'&&!game&&!sheet)$('notes').innerHTML+=' 原画の背景は固定です。';
    sync();
  }
  function resetCamera(){Object.assign(s,{zoom:1,dx:0,dy:0});}
  function set(key,val){
    if(key==='mode'){
      if(s.mode===val)return;
      const from=s.v;
      Object.assign(s,{mode:val,layout:'single',left:versions[val][0],v:versions[val].includes(from)&&s.mode!=='dialog'?from:'B',t:0,still:true,pose:'idle'});
      if(val==='dialog')Object.assign(s,{v:'C',id:1,mood:'wow',place:'forest'});
      if(val==='magic'){s.t=1.97;s.still=false;playing=true;}
      if(val==='field')s.place='court';
      if(val==='face'||val==='sheet')s.v='B';
      if(val==='sheet')s.left='A';
      if(['field','magic','dialog'].includes(val))s.left='A';
      resetCamera();
    }else if(key==='layout'){
      s.layout=val;
      if(val==='split'&&s.left===s.v)s.left=s.v===versions[s.mode][0]?'B':versions[s.mode][0];
      if(val==='split'&&s.v==='R'){s.left='R';s.v='B';}
    }else if(key==='v'||key==='left'){
      const opp=key==='v'?'left':'v';
      if(s.layout==='split'&&s[opp]===val)s[opp]=s[key];
      s[key]=val;
    }else if(key==='pose'){
      s.pose=val;s.t=0;s.still=val==='idle';playing=true;
    }else if(key==='id'){
      s.id=+val; if(s.mode==='dialog')s.mood=['normal','wow','smile'][s.id];
    }else{
      s[key]=val;
      if(key==='mood'){s.t=0;s.still=true;}
    }
    update();
  }
  function list(){
    if(s.layout==='grid')return s.mode==='face'?['R','B','C','D']:[...versions[s.mode]];
    return s.layout==='single'?[s.v]:[s.left,s.v];
  }
  function update(){
    controls();
    const parent=$('panes');
    parent.className=s.layout+(['solo','face'].includes(s.mode)?' portrait':'');
    parent.replaceChildren();
    panels=list().map(v=>{
      const d=document.createElement('div');
      d.className='pane '+(scene()?'game':s.mode);d.dataset.bg=v==='R'?'white':s.bg;
      d.innerHTML=`<canvas aria-label="${names()[v]}"></canvas><div class="badge"><b>${v==='R'?'◇':v}</b> ${names()[v]}</div>`;
      parent.appendChild(d);
      const el=d.firstChild;
      return {el,v,c:el.getContext('2d'),fresh:true};
    });
    if(list().includes('R')&&!reference){
      reference=new Image();
      reference.onload=()=>{refStatus=1;refresh();};
      reference.onerror=()=>{refStatus=-1;refresh();};
      reference.src='reference.png';
    }
    $('png').disabled=list().every(v=>v==='R');
    refresh();
  }
  function showRef(c,w,h){
    c.clearRect(0,0,w,h);c.fillStyle='#fefaf7';c.fillRect(0,0,w,h);
    if(refStatus<1){
      c.font='16px sans-serif';c.fillStyle='#534327';c.textAlign='center';
      c.fillText(refStatus===0?'原画を読み込み中':'比較用原画がありません',w/2,h/2);return;
    }
    A.layout(c,w,h,'R',s,()=>{
      if(s.mode==='trio')c.drawImage(reference,-768,-1000);
      else{
        const x=[0,522,1016,1536],a=x[s.id],b=x[s.id+1];
        c.drawImage(reference,a,0,b-a,1024,a-A.centers[s.id],-1000,b-a,1024);
      }
    });
  }
  function paint(force=false){
    const dpr=Math.min(2.5,Math.max(devicePixelRatio||1, s.quality==='detail'?2:1));
    for(const panel of panels){
      const {v,c,el}=panel;
      if(!force&&!panel.fresh&&(v==='R'||s.mode==='sheet'))continue;
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)continue;
      const r=Math.min(dpr,3840/w,2700/h);
      if(el.width!==Math.round(w*r)||el.height!==Math.round(h*r)){
        el.width=Math.round(w*r);el.height=Math.round(h*r);
      }
      c.setTransform(el.width/w,0,0,el.height/h,0,0);
      if(v==='R')showRef(c,w,h);
      else A.paint(c,w,h,v,s.mode==='sheet'?{...s,t:0,still:true,pose:'idle'}:s);
      panel.fresh=false;
    }
    dirty=false;
  }
  function sync(){
    const frozen=s.mode==='sheet'||(s.layout==='single'&&s.v==='R');
    for(const k of ['time','play','rewind'])$(k).disabled=frozen;
    $('play').innerHTML=icon(playing&&!frozen?'pause':'play');
    $('play').ariaLabel=playing?'一時停止':'再生';
    $('fit').textContent=Math.round(s.zoom*100)+'%';
    $('minus').disabled=s.zoom<=.45;$('plus').disabled=s.zoom>=6;
  }
  function step(now){
    raf=0;
    const live=playing&&!$('time').disabled&&!document.hidden;
    if(live&&last&&now>last){s.t+=Math.min(.1,(now-last)/1000);s.still=false;}
    last=live?now:0;
    if(dirty||live){
      paint(dirty);$('time').value=Math.floor((s.t%3.6)*1000);$('seconds').textContent=(s.t%3.6).toFixed(2)+' s';
    }
    if(live)raf=requestAnimationFrame(step);
  }
  function refresh(){dirty=true;if(!raf)raf=requestAnimationFrame(step);}
  function msg(t){clearTimeout(timer);$('message').textContent=t;$('message').hidden=false;timer=setTimeout(()=>$('message').hidden=true,2600);}
  function zoom(f,x=0,y=0){
    const next=HV.clamp(s.zoom*f,.45,6),d=next/s.zoom;
    s.dx=x+(s.dx-x)*d;s.dy=y+(s.dy-y)*d;s.zoom=next;sync();refresh();
  }
  function hide(){
    $('show').hidden=!document.body.classList.toggle('clean');
    refresh();
  }
  function exportPng(){
    const a=panels.filter(k=>k.v!=='R');
    if(!a.length)return;
    const w=a[0].el.clientWidth,h=a[0].el.clientHeight;
    const cols=a.length>1?2:1,rows=Math.ceil(a.length/cols);
    const scale=Math.min(4,5200/(w*cols),4200/(h*rows),Math.max(2,1780/Math.max(w,h)));
    const cv=HV.pen.canvas(Math.round(w*scale)*cols,Math.round(h*scale)*rows),c=cv.getContext('2d');
    a.forEach(({v},j)=>{
      c.save();c.translate((j%cols)*cv.width/cols,Math.floor(j/cols)*cv.height/rows);
      c.scale(cv.width/cols/w,cv.height/rows/h);c.beginPath();c.rect(0,0,w,h);c.clip();
      A.paint(c,w,h,v,s.mode==='sheet'?{...s,t:0,still:true,pose:'idle'}:s);
      c.restore();
    });
    cv.toBlob(blob=>{
      const link=document.createElement('a');link.href=URL.createObjectURL(blob);
      link.download='Finn-'+s.mode+'-'+a.map(k=>k.v).join('')+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),10000);
      msg('コード描画を保存　'+cv.width+' × '+cv.height);
    });
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-key]');if(b)set(b.dataset.key,b.dataset.value);
  });
  $('controls').addEventListener('change',e=>{if(e.target.matches('select'))set(e.target.dataset.key,e.target.value);});
  $('controls').addEventListener('input',e=>{
    if(e.target.type==='range'){const k=e.target.dataset.key;s[k]=+e.target.value;$(k).value=s[k]+'%';refresh();}
  });
  $('time').oninput=e=>{playing=false;s.t=+e.target.value/1000;s.still=!s.t;sync();refresh();};
  $('play').onclick=()=>{playing=!playing;last=0;sync();refresh();};
  $('rewind').onclick=()=>{playing=false;s.still=true;s.t=last=0;sync();refresh();};
  $('plus').onclick=()=>zoom(1.25);$('minus').onclick=()=>zoom(.8);
  $('fit').onclick=()=>{resetCamera();sync();refresh();};
  $('png').onclick=exportPng;
  $('show').onclick=$('hide').onclick=hide;
  $('reset').onclick=()=>{const mode=s.mode;Object.assign(s,defaults,{mode:''});set('mode',mode);};
  const area=$('panes');
  area.onwheel=e=>{
    if(!e.target.matches('canvas')||e.ctrlKey)return;
    e.preventDefault();const r=e.target.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY*.0012),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
  };
  let drag;
  area.onpointerdown=e=>{
    if(!e.target.matches('canvas'))return;
    const r=e.target.getBoundingClientRect();
    drag={x:e.clientX,y:e.clientY,a:s.dx,b:s.dy,r};
    e.target.setPointerCapture(e.pointerId);
  };
  area.onpointermove=e=>{
    if(!drag)return;
    s.dx=drag.a+(e.clientX-drag.x)/drag.r.width;s.dy=drag.b+(e.clientY-drag.y)/drag.r.height;
    refresh();
  };
  area.onpointerup=e=>{
    if(drag&&s.mode==='sheet'&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<5){
      const r=drag.r,n=r.width/r.height<.94?2:5;
      const j=Math.floor((e.clientY-r.top)/r.height*10/n)*n+Math.floor((e.clientX-r.left)/r.width*n);
      s.mode='face';s.mood=Object.keys(A.moods)[j]||'normal';s.layout='single';
      s.v=panels.find(p=>p.el===e.target)?.v||'B';resetCamera();update();
    }drag=null;
  };
  area.onpointercancel=()=>drag=null;
  document.addEventListener('keydown',e=>{
    if(e.target.matches('select,input')||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.key.toUpperCase();
    if(k==='H'||(k==='ESCAPE'&&document.body.classList.contains('clean')))hide();
    if(k===' '&&!e.target.matches('button')){e.preventDefault();$('play').click();}
    if(k==='0')$('fit').click();
    if(versions[s.mode].includes(k)){s.layout='single';s.v=k;update();}
  });
  new ResizeObserver(refresh).observe(area);
  document.addEventListener('visibilitychange',()=>{last=0;refresh();});
  // 同じ描画関数を比較撮影・計測から時刻指定で呼ぶ。
  window.lab={s,render(params){playing=false;Object.assign(s,defaults,params);update();paint(true);},get ref(){return refStatus},paint,panels:()=>panels};
  update();
})(Atelier);
