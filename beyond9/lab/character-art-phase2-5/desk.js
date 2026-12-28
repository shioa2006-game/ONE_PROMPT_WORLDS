/* 画面操作と再生時計。デモの状態はページを閉じると消える。 */
((C)=>{
  'use strict';
  const $=id=>document.getElementById(id),canvas=$('picture'),ctx=canvas.getContext('2d');
  const s=C.state(),{roster:D,ids,groups,lines}=C;
  const tabs={group:'集合',one:'個人',faces:'顔比べ',sheet:'表情',dialog:'会話',field:'探索',show:'実演',bench:'計測'};
  const titles=['学院と町の人々','一人の肖像','九人の顔','表情の研究','交わす言葉','冒険の風景','魔法のある日常','描画性能'];
  const subs=['並べる人物','人物手帳','並べる人物','表情の一覧','会話の組み合わせ','舞台と隊列','短い場面','計測条件'];
  const hints=[
    '名前のボタンで自由に組み合わせられます。絵を押すと個人の画面へ。ドラッグで移動、ホイールで拡大。',
    '動作を選び、時間つまみで気になる瞬間を確認できます。← → で人物を切り替えます。',
    '顔幅と目線を揃えて比較。持ち物と名前を隠し、白黒や影絵で違いを探せます。',
    '表情を押すと顔を拡大します。表情一覧では時刻を固定しています。',
    '画面を押すか Enter で次の台詞へ。すべて検証用の仮の会話です。',
    '人物を押して選び、ドラッグで配置。足元の高さで重なりが変わります。物も選べます。下の操作盤は見本です。',
    '授業と決闘を短く再現した検証用の演出です。時間つまみで一瞬ずつ確認できます。',
    'タブを前面にして測ります。舞台の人数は場面ごとに固定。数値はブラウザの更新間隔と描画命令の時間です。'
  ];
  const icons={play:'M6 4v16l13-8Z',pause:'M7 5h3v14H7ZM14 5h3v14h-3Z',hide:'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6',show:'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6',rewind:'M4 5v14M20 5L8 12l12 7Z',png:'M4 15v6h16v-6M12 3v12m-5-5 5 5 5-5',plus:'M4 12h16M12 4v16',minus:'M4 12h16'};
  const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  for(const key in icons)if($(key)){$(key).innerHTML=icon(key)+(key==='png'?'PNG':'');$(key).ariaLabel=$(key).title;}
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,raf=0,dirty=true,projection,drag,timer;
  const runTime=()=>s.mode==='show'?(s.show===2?8:5):s.mode==='bench'&&s.task==='duel'?8:4;
  const q=['Light','Standard','High'], version=['High','Standard','Light'];
  const btn=(key,value,label,yes,attr='')=>`<button data-key="${key}" data-value="${value}" ${yes==null?'':'aria-pressed="'+yes+'"'} ${attr}>${label}</button>`;
  const entries=(values,fn)=>Object.entries(values).map(([k,v])=>fn(k,v)).join('');
  const buttons=(k,items,value=s[k])=>entries(items,(x,title)=>btn(k,x,title,x===String(value)));
  const names=list=>Object.fromEntries(list.map(id=>[id,D[id].name]));
  const choose=(k,caption,items,val=s[k])=>`<label>${caption}<select aria-label="${caption}" id="f-${k}" data-key="${k}">${entries(items,(x,v)=>`<option value="${x}" ${x===String(val)?'selected':''}>${v}</option>`)}</select></label>`;
  const box=(caption,html)=>`<div class="box"><div class="label">${caption}</div>${html}</div>`;
  const row=(...items)=>`<div class="line">${items.join('')}</div>`;
  const ticks=(...items)=>`<div class="switch">${items.join('')}</div>`;
  const tick=(k,name)=>btn(k,'!',name,s[k]);
  const range=(k,label,a,b,step,val=s[k],unit='%')=>`<label class="box"><span id="v-${k}" data-unit="${unit}">${val}${unit}</span>${label}<input type="range" aria-label="${label}" data-key="${k}" min="${a}" max="${b}" step="${step}" value="${val}"></label>`;
  const pick=()=>`<div class="page">${btn('next',-1,'‹',null,'aria-label="前の人物"')}${choose('id','人物',names(ids))}${btn('next',1,'›',null,'aria-label="次の人物"')}</div>`;
  const bg={ivory:'生成り',white:'白',night:'夜色',alpha:'透過',...C.places};
  const levels=()=>box('描画品質','<div class="choices">'+version.map((name,i)=>btn('lod',2-i,name,s.lod===2-i)).join('')+'</div>');
  const rosterKey=()=>Object.keys(groups).find(k=>groups[k].join()===s.roster.join());
  function controls(){
    const m=s.mode,n=Object.keys(tabs).indexOf(m),group=m==='group'||m==='faces',a=D[s.id],game=C.stageModes.includes(m),bench=m==='bench';
    $('tabs').innerHTML=buttons('mode',tabs,m);
    $('plate').textContent='Plate 0'+(n+1);
    $('title').textContent=m==='one'?a.name:m==='faces'&&s.roster.length!==9?'顔の描き分け':titles[n];
    $('subtitle').textContent=subs[n];
    $('note').textContent=hints[n];
    $('stats').hidden=!bench;
    document.querySelector('section').classList.toggle('scene',game);
    $('mat').className=game||bench||s.bg==='night'?'dark':s.bg==='alpha'?'alpha':'';
    $('views').innerHTML=group||m==='sheet'?buttons('view',{color:'カラー',gray:'白黒',shadow:'影絵'}):m==='one'?buttons('trim',{full:'全身',upper:'上半身',face:'顔'}):
      m==='field'?buttons('size',{100:'100%',105:'105%',110:'110%',115:'115%',120:'120%'}):
      m==='dialog'?`<small class="count">${lines[s.pair][3]}</small>`:'';
    let h='';
    if(group){
      h+='<div class="choices">'+buttons('group',{all:'全員',students:'生徒',teachers:'教師',adults:'大人',new:'新しい六人',party:'原点の三人'},rosterKey())+'</div>';
      h+='<div class="tags">'+ids.map(id=>btn('roster',id,`<b style="--dot:${D[id].color}"></b>${D[id].name}`,s.roster.includes(id))).join('')+'</div>';
    }
    if(m==='sheet'||m==='one'){
      h+=pick();
      h+=`<div class="bio" style="--dot:${a.color}"><em>${a.job}</em><h4>${a.name}</h4>${m==='one'?'<p>'+a.description+'</p><p>'+a.design+'</p>':''}<p>固有表情　${a.expression}<br>固有動作　${a.action}</p></div>`;
    }
    if(m==='dialog'){
      const scene=lines[s.pair];
      h+=row(choose('pair','二人を選ぶ',lines.map(([l,r])=>D[l].name+' × '+D[r].name)));
      h+='<div class="page">'+btn('line',-1,'前へ')+`<b>${s.line+1} / ${scene[4].length}</b>`+btn('line',1,'次の台詞',null,'class="primary"')+'</div>';
      h+=row(choose('place','舞台',C.places));
    }
    if(m==='field'){
      const p=C.position(s,s.selected);
      h+=row(choose('place','場所',C.places),choose('people','登場人数',{3:'3人',6:'6人',9:'9人'}));
      h+=range('space','人物の間隔',70,135,5);
      h+=row(choose('selected','位置を調整する人物',names(C.members(s))));
      h+=range('posX','左右',60,1540,1,Math.round(p.x),'')+range('posY','前後',335,637,1,Math.round(p.y),'');
      h+=ticks(tick('names','名前'),btn('home',1,'配置を戻す'));
    }
    if(m==='show')h+=row(choose('show','演出',C.shows));
    if(group||m==='one'||m==='field'){
      const solo=m==='one'||m==='field', d=m==='field'?D[s.selected]:a;
      h+=row(choose('mood','表情',{...C.moods,unique:solo?d.expression:'固有表情'}),choose('pose','動作',{...C.poses,unique:solo?d.action:'固有動作',...(group?{mixed:'一人ずつ別の動作'}:{})}));
    }
    if(!game&&!bench){
      h+=row(choose('bg','背景',bg),group?choose('arrange','並べ方',{auto:'自動',row:'一列',wrap:'二段'}):choose('turn','顔の向き',{0:'正面','-1':'左',1:'右'}));
      h+=ticks(tick('gear','装備'),...(m==='group'?[tick('align','身長統一')]:[]),...(m==='one'?[]:[tick('names','名前')]),tick('flip','反転'));
    }
    if(bench){
      const dims=['1280×720','1366×768','1920×1080','2560×1440','844×390','390×844'];
      h+=row(choose('task','場面',C.tasks),choose('res','解像度',Object.fromEntries(dims.map(x=>[x,x])),s.w+'×'+s.h));
      if(!C.staged[s.task]){
        h+=row(choose('castType','人物',{varied:'九人から順に',clone:'フィンを複製',previous:'Phase 2 の三人'}),choose('n','人数',{1:'1人',3:'3人',6:'6人',9:'9人',12:'12人'}));
        h+=ticks(tick('back','森の背景'),tick('cache','再利用'));
      }
      h+=ticks(btn('again',1,'再計測'),btn('copy',1,'結果をコピー'));
    }
    $('controls').innerHTML=h+levels();
    sync();
  }
  function sync(){
    $('play').innerHTML=icon(playing&&s.mode!=='sheet'?'pause':'play');
    $('play').ariaLabel=playing?'一時停止':'再生';
    $('fit').textContent=Math.round(s.z*100)+'%';$('time').max=1000*runTime();
    for(const key of ['time','rewind','play','speed'])$(key).disabled=s.mode==='sheet';
    for(const key of ['fit','plus','minus'])$(key).disabled=s.mode==='bench';
  }
  function message(str){
    clearTimeout(timer);$('message').textContent=str;$('message').hidden=false;
    timer=setTimeout(()=>$('message').hidden=true,2300);
  }
  let delta=[],cost=[],report='',samples=0;
  function resetMeter(){
    C.clearBench();delta=[];cost=[];samples=0;report='';$('stats').textContent='再生して計測';
  }
  function meter(dt,js){
    if(!dt||samples++<6)return;
    delta.push(dt);cost.push(js);
    if(delta.length>240){delta.shift();cost.shift();}
    if(samples%10||delta.length<10)return;
    const a=delta.slice().sort((a,b)=>a-b), mean=v=>v.reduce((x,y)=>x+y,0)/v.length;
    const pick=p=>a[Math.ceil(p*a.length)-1].toFixed(2);
    report=`${(1000/mean(a)).toFixed(1)} fps　${mean(a).toFixed(2)} ms
中央値 ${pick(.5)}　p95 ${pick(.95)} ms
最長 ${pick(1)} ms　33.3ms 超 ${(100*a.filter(v=>v>33.3).length/a.length).toFixed(1)}%
JS 描画平均 ${mean(cost).toFixed(2)} ms
${s.w}×${s.h}　${a.length}区間
${q[s.lod]}　${C.tasks[s.task]}　${C.staged[s.task]||s.n}人
${C.staged[s.task]?'舞台':({varied:'九人順',clone:'同一人物',previous:'Phase 2'})[s.castType]+(s.back?'／森':'／背景なし')}
画像換算 ${(C.stats().bytes/1048576).toFixed(1)} MiB
再利用 ${C.stats().hits}回`;
    $('stats').textContent=report;
  }
  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const bench=s.mode==='bench';
    const r=Math.min(2.25,4000/w,3000/h,Math.max(devicePixelRatio,s.lod===2?1.9:1.35));
    const W=bench?s.w:Math.round(w*r),H=bench?s.h:Math.round(h*r);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    ctx.setTransform(bench?1:W/w,0,0,bench?1:H/h,0,0);
    if(bench)C.bench(ctx,s);else projection=C.art(ctx,w,h,s);
    $('time').value=Math.round(s.t*1000);$('clock').textContent=s.t.toFixed(2)+' s';dirty=false;
  }
  function refresh(){dirty=true;if(!raf)raf=requestAnimationFrame(step);}
  function step(now){
    raf=0;const run=playing&&s.mode!=='sheet'&&!document.hidden,dt=run&&last?now-last:0;last=run?now:0;
    if(dt>0){
      s.still=false;s.t+=Math.min(dt/1000,.1)*Number($('speed').value);
      if(s.t>=runTime()){
        if(s.mode==='dialog'){s.t=runTime();playing=false;sync();}
        else s.t%=runTime();
      }
    }
    if(dirty||run){
      const before=performance.now();paint();if(run&&s.mode==='bench')meter(dt,performance.now()-before);
    }
    if(run&&playing)raf=requestAnimationFrame(step);
  }
  function play(b){playing=b;last=0;if(b&&s.t>=runTime())s.t=0;sync();refresh();}
  function fit(){s.z=1;s.dx=0;s.dy=0;}
  function zoom(f,x=0,y=0){
    if(s.mode==='bench')return;
    const z=HV.clamp(s.z*f,.42,6);
    s.dx=x+(s.dx-x)*z/s.z;s.dy=y+(s.dy-y)*z/s.z;s.z=z;
    sync();refresh();
  }
  function resetStage(){
    s.positions={};s.selected='fin';s.focus='';s.mood='normal';s.pose='idle';
  }
  function updated(){
    last=0;resetMeter();if(s.view==='color')C.clearLayer();
    controls();refresh();
  }
  function change(k,v){
    if(k==='mode'){
      const chosen=s.roster,id=s.id;
      const mood=s.mood,gear=s.gear,names=s.names,previous=s.mode;
      Object.assign(s,C.state({mode:v,id,roster:chosen}));
      if(C.stageModes.includes(v)||v==='bench'){
        s.lod=v==='field'||v==='bench'?1:2;s.names=false;playing=true;
      }else if(!C.stageModes.includes(previous)&&previous!=='bench'){
        s.gear=gear;s.names=names;
        if((previous==='faces'&&v==='group')||(previous==='group'&&v==='faces'))s.mood=mood;
      }
      $('controls').parentElement.scrollTop=0;
      // 舞台を往復する場合は直近二枚の背景を保つ。計測に切り替えるときは破棄。
      if(v==='bench'||previous==='bench')Atelier.clearBoards();
    }else if(k==='roster'){
      if(s.roster.length===1&&s.roster[0]===v){message('一人以上選んでください');return;}
      s.roster=ids.filter(id=>id===v?!s.roster.includes(id):s.roster.includes(id));fit();
    }else if(k==='group'){s.roster=groups[v];fit();}
    else if(k==='next'||k==='id'){s.id=k==='id'?v:ids[(ids.indexOf(s.id)+Number(v)+ids.length)%ids.length];fit();}
    else if(k==='res'){[s.w,s.h]=v.split('×').map(Number);}
    else if(k==='home'){resetStage();s.space=105;}
    else if(k==='again'){s.t=0;playing=true;}
    else if(k==='copy'){
      if(!report){message('再生してからコピーしてください');return;}
      const failed=()=>message('数値欄の文字を選択してコピーできます');
      if(!navigator.clipboard)failed();
      else navigator.clipboard.writeText(report).then(()=>message('計測結果をコピーしました'),failed);
      return;
    }else if(k==='line'||k==='pair'){
      if(k==='pair'){s.pair=Number(v);s.line=0;s.place=lines[s.pair][2];}
      else{const count=lines[s.pair][4].length;s.line=(s.line+count+Number(v))%count;}
      s.t=0;playing=true;
    }else{
      s[k]=typeof s[k]==='boolean'?!s[k]:typeof s[k]==='number'?Number(v):v;
      if(k==='place'||k==='people')resetStage();
      if(k==='selected')s.focus=v;
      if(k==='trim'||k==='arrange')fit();
      if(['pose','show','task'].includes(k)){s.t=0;s.still=false;playing=true;}
    }
    updated();
  }
  function move(id,x,y){
    const pt=s.positions[id]={x:Math.round(HV.clamp(x,60,1540)),y:Math.round(HV.clamp(y,335,637))};
    for(const k of ['posX','posY']){
      const a=document.querySelector('input[data-key="'+k+'"]');
      if(a)a.value=$('v-'+k).textContent=pt[k==='posX'?'x':'y'];
    }
    refresh();
  }
  function inspect(pt){
    if(!pt)return;
    const sheet=s.mode==='sheet';
    change('mode','one');s.id=pt.id;
    if(sheet){s.trim='face';s.mood=pt.mood;playing=false;}
    updated();
  }
  function point(evt){
    const r=canvas.getBoundingClientRect(),x=evt.clientX-r.left,y=evt.clientY-r.top;
    return {x,y,u:(x-projection.ox)/projection.k,v:(y-projection.oy)/projection.k};
  }
  function hud(b){document.body.classList.toggle('clean',b);$('show').hidden=!b;refresh();}
  function save(){
    paint();
    canvas.toBlob(blob=>{
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='Finn-26-'+s.mode+'-'+s.id+'.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),4000);message('PNG 保存　'+canvas.width+' × '+canvas.height);
    });
  }
  canvas.onpointerdown=e=>{
    if(s.mode==='bench'||!projection)return;
    const p=point(e),target=projection.hit.slice().reverse().find(r=>p.u>=r.x&&p.u<r.x+r.w&&p.v>=r.y&&p.v<r.y+r.h);
    const person=s.mode==='field'&&target&&D[target.id];
    if(person){
      s.selected=target.id;s.focus=target.id;
      controls();refresh();
    }
    drag={...p,target,dx:s.dx,dy:s.dy,pos:person?C.position(s,target.id):null,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const p=point(e),x=p.x-drag.x,y=p.y-drag.y;
    if(Math.hypot(x,y)<5&&!drag.moved)return;
    drag.moved=true;
    if(drag.pos)move(s.selected,drag.pos.x+x/projection.k,drag.pos.y+y/projection.k);
    else{s.dx=drag.dx+x/canvas.clientWidth;s.dy=drag.dy+y/canvas.clientHeight;refresh();}
  };
  canvas.onpointerup=()=>{
    if(!drag)return;
    const {moved,target}=drag;drag=null;if(moved)return;
    if(s.mode==='field'){s.focus=target?.id||'';refresh();}
    if(s.mode==='dialog')change('line',1);
    if(['sheet','group','faces'].includes(s.mode))inspect(target);
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onwheel=e=>{
    if(e.ctrlKey||s.mode==='bench')return;
    e.preventDefault();const p=point(e);
    zoom(Math.exp(-e.deltaY*.0012),p.x/canvas.clientWidth-.5,p.y/canvas.clientHeight-.5);
  };
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-key]');if(btn)change(btn.dataset.key,btn.dataset.value);
  });
  $('controls').onchange=e=>{if(e.target.matches('select'))change(e.target.dataset.key,e.target.value);};
  $('controls').oninput=e=>{
    const k=e.target.dataset.key,v=Number(e.target.value);if(!e.target.matches('input'))return;
    if(k==='space'){
      s.space=v;s.positions={};const p=C.position(s,s.selected);
      move(s.selected,p.x,p.y);delete s.positions[s.selected];
      $('v-space').textContent=v+'%';
    }else{
      const {x,y}=C.position(s,s.selected);
      move(s.selected,k==='posX'?v:x,k==='posY'?v:y);
    }
  };
  $('time').oninput=e=>{s.t=Number(e.target.value)/1000;s.still=!s.t;play(false);};
  $('rewind').onclick=()=>{s.t=0;s.still=true;play(false);};
  $('play').onclick=()=>play(!playing);
  $('reset').onclick=()=>{const m=s.mode;Object.assign(s,C.state());$('speed').value='1';change('mode',m);};
  $('fit').onclick=()=>{fit();sync();refresh();};$('plus').onclick=()=>zoom(1.2);$('minus').onclick=()=>zoom(1/1.2);
  $('hide').onclick=()=>hud(true);$('show').onclick=()=>hud(false);$('png').onclick=save;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')hud(false);
    if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select'))return;
    if(e.key.toLowerCase()==='h')hud(!document.body.classList.contains('clean'));
    if(e.key==='0')$('fit').click();
    if(e.key===' '){e.preventDefault();$('play').click();}
    if(e.key==='Enter'&&s.mode==='dialog'){e.preventDefault();change('line',1);}
    if(['one','sheet'].includes(s.mode)&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();change('next',e.key==='ArrowLeft'?-1:1);
    }
  });
  new ResizeObserver(refresh).observe(canvas);
  document.addEventListener('visibilitychange',()=>{last=0;refresh();});
  window.lab={s,paint,change,render(data={}){
    playing=false;Object.assign(s,C.state(data));updated();paint();
  },get projection(){return projection;}};
  // QA の再現条件。通常の起動と同じ操作盤で、ここから往復・低速再生できる。
  const key=new URLSearchParams(location.search).get('issue');
  const take=(id,t)=>({mode:'one',trim:'upper',pose:'unique',still:false,id,t});
  const issueShots={
    'P25-001':take('axel',1.56),'P25-002':take('morten',1.50),
    'P25-003':take('mirea',2),'P25-004':{mode:'one',id:'mirea',trim:'face'},
    'P25-005':take('tera',2),
    'P25-007':{mode:'faces',roster:groups.new,pose:'unique',t:3.4,still:false},
    'P25-008':{mode:'show',show:2,t:8,still:false}
  };
  if(Object.hasOwn(issueShots,key))window.lab.render(issueShots[key]);
  else updated();
})(Cast);
