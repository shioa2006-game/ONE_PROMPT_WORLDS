/* 展示の状態はこのタブ内だけに保持する。R ペインだけが比較用原画を読む。 */
((U,A)=>{
  'use strict';
  const $=x=>document.getElementById(x);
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
  $('loop').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 11V8a2 2 0 0 1 2-2h15l-3-3m3 3-3 3m4 4v3a2 2 0 0 1-2 2H4l3 3m-3-3 3-3"/></svg>';
  const tabs={trio:'全身',solo:'個別',face:'顔',sheet:'表情',field:'探索',dialog:'会話',magic:'魔法',battle:'戦闘',bench:'計測'};
  const titles=['学院の三人','一人ずつ見比べる','瞳と髪の造形','十八の表情','探索の風景','交わす言葉','言葉の軌跡','仲間との戦い','描画性能'];
  const versions={R:'提供原画',A:'本編 v0.1.0',B:'Phase 1 全身',C:'Phase 1 低頭身',D:'Phase 2.1 共通制服'};
  // Dotsの再現条件。時刻を止めた左右比較から、そのまま同時再生できる。
  const cues={
    '001':['solo',1,'study',2,'腰に手'],
    '002':['solo',2,'watch',1.4,'読む'],
    '003':['solo',1,'ready',2,'担ぐ'],
    '004':['trio',0,'walk',.25,'歩く'],
    '005':['trio',1,'down',3.5,'うつむく']
  };
  function cue(id){
    const [mode,i,pose,t]=cues[id];
    const {speed}=s;
    Object.assign(s,structuredClone(init),{id:i,mode,pose,t,still:false,layout:'fix',speed});
    playing=false;last=0;update();
    if($('folio').getBoundingClientRect().top<0)window.scrollTo(0,0);
  }
  const stops={
    hip:[.6,.8,2,3.1,3.4],
    book:[.8,1.1,1.2,1.4,2,2.5,3.2,3.5],
    walk:[0,.25,.5,.75,1,1.25,1.5,3.99,4],
    down:[3.3,3.4,3.5,3.6,3.7,3.8,3.9]
  };
  function times(){
    const key=s.pose==='study'?'hip':s.pose==='ready'&&s.id===1?'hip':
      ['watch','cast','ready'].includes(s.pose)?'book':s.pose;
    if(!stops[key])return '';
    return '<span class="stops" role="group" aria-label="秒数を選んで停止">'+stops[key]
      .map(t=>btn('seek',t,t.toFixed(2)+' s')).join('')+'</span>';
  }
  const quality=['Light','Standard','High'],places={court:'学院の中庭',forest:'シダルの森',class:'ウル語教室',library:'大図書館',town:'町'};
  const bg={paper:'生成り',white:'白',dark:'夜色',alpha:'透過',...places};
  const gears=keys=>Object.fromEntries(keys.map(k=>[k,HV.gear.EQ[k].name]));
  const init={mode:'trio',id:0,v:'D',left:'R',layout:'single',pose:'idle',mood:'normal',lod:2,gear:{...U.gear},
    bg:'paper',t:0,still:true,turn:0,flip:false,align:false,loop:true,speed:1,zoom:1,dx:0,dy:0,
    place:'court',size:100,space:100,x:0,y:0,target:-1,pair:0,line:0,solo:false,spell:0,
    n:3,w:1280,h:720,task:'idle',clone:false,cache:true};
  const s=structuredClone(init);
  let playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,raf,last=0,dirty=true,reference,ref=0,panels=[],timer;
  const game=()=>['field','dialog','magic','battle'].includes(s.mode);
  const eq=()=>s.id===3&&['solo','face','sheet'].includes(s.mode);
  const choices=()=>eq()||s.mode==='sheet'?['D']:game()||s.mode==='bench'?['A','B','C','D']:Object.keys(versions);
  const btn=(key,value,caption,active)=>`<button type="button" data-key="${key}" data-value="${value}" aria-pressed="${active===value}">${caption}</button>`;
  const group=(name,html)=>`<div class="group"><div class="label">${name}</div>${html}</div>`;
  const row=(...html)=>'<div class="pair">'+html.join('')+'</div>';
  const val=k=>k in s.gear?s.gear[k]:s[k];
  const sel=(key,label,map,current=val(key))=>`<div><label for="f-${key}">${label}</label><select data-key="${key}" id="f-${key}">${Object.entries(map).map(([k,t])=>`<option value="${k}" ${String(k)===String(current)?'selected':''}>${t}</option>`).join('')}</select></div>`;
  const tick=(key,name)=>btn(key,'!',`<i></i>${name}`,val(key)?'!':'');
  const ticks=(...items)=>'<div class="ticks">'+items.join('')+'</div>';
  const numbers=(key,label,min,max,unit='%',step=1)=>group(label+`<output id="out-${key}">${s[key]}${unit}</output>`,`<input type="range" aria-label="${label}" data-key="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${s[key]}">`);
  const selectVersions=()=>Object.fromEntries(choices().map(v=>[v,(v==='R'?'◇':v)+'　'+versions[v]]));
  const dims=['1280×720','1366×768','1920×1080','2560×1440','844×390','390×844'];
  const tasks={idle:'待機',static:'静止',talk:'発話',cast:'発動動作',field:'探索',dialog:'二人会話',magic:'魔法',battle:'戦闘'};
  const pairs=['フィン × ロッタ','フィン × ニルス','ロッタ × ニルス'];
  const sceneTask=()=>['field','dialog','battle','magic'].includes(s.task);
  function controls(){
    const m=s.mode,bench=m==='bench',art=!bench&&!game(),sheet=m==='sheet',dialog=m==='dialog';
    $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>btn('mode',k,v,m)).join('');
    const idx=Object.keys(tabs).indexOf(m);
    $('no').textContent='Plate 0'+(idx+1);$('heading').textContent=titles[idx];
    const layout=sheet||bench?{}:{single:'単独',...(!eq()?{split:'比較',grid:'歴代'}:{}),lod:'精度'};
    $('modes').innerHTML=Object.entries(layout).map(([k,v])=>btn('layout',k,icon(k==='lod'?'grid':k)+v,s.layout)).join('');
    let h='';
    if(art&&m!=='trio')h+=group('人物','<div class="choices people">'+U.names.map((n,j)=>btn('id',j,n,s.id)).join('')+'</div>');
    if((art&&!sheet&&!eq())||m==='field'){
      const on=s.layout==='fix';
      h+='<div class="fixes">'+btn('layout',on?'single':'fix',on?'修正前後を閉じる':'修正前後を比べる',on?'single':'')+
        '<span>'+Object.entries(cues).map(([k,[mode,i,pose,t,name]])=>btn('qa',k,`${k}　${name}`,on&&s.pose===pose&&(s.mode==='trio'||s.mode==='field'||s.id===i)?k:'')).join('')+'</span>'+(on?times():'')+'</div>';
    }
    if(s.layout==='split')h+=row(sel('left','比較元',selectVersions()),sel('v','比較先',selectVersions()));
    if(!eq()&&!sheet&&s.layout==='single'){
      if(art)h+=group('描画バージョン','<div class="choices version">'+['D','R','A','B','C'].map(v=>btn('v',v,`<b>${v==='R'?'◇':v}</b>${versions[v]}`,s.v)).join('')+'</div>');
      else h+=group('描画バージョン',sel('v','',selectVersions()));
    }
    if(s.layout!=='lod'&&list().some(p=>p.v==='D'))h+=group('描画品質','<div class="choices">'+[2,1,0].map(l=>btn('lod',l,quality[l],s.lod)).join('')+'</div>');
    if(bench){
      h+=row(sel('task','場面',tasks),sel('res','描画解像度',Object.fromEntries(dims.map(x=>[x,x])),s.w+'×'+s.h));
      h+=row(sceneTask()?'<div>舞台の人数は固定</div>':sel('n','人数',{1:'1人',3:'3人',6:'6人',10:'10人'}),sel('place','背景',sceneTask()?places:{none:'なし',...places}));
      if(!sceneTask())h+=ticks(tick('clone','同じ人物'),tick('cache','キャッシュ'));
      h+=row(btn('run','1','再計測'),btn('copy','1','結果をコピー'));
    }
    if(game())h+=group('舞台',sel('place','',places));
    if(dialog){
      const count=U.dialogues[s.pair].length;
      h+=row(sel('pair','会話',pairs),sel('mood','話者の表情',{...U.moods,normal:'台本に従う'}));
      h+=ticks(tick('solo','話者のみ'));
      h+=`<div class="speech">${btn('line',-1,'前へ')}<b>${s.line+1} / ${count}</b>${btn('line',1,'次の台詞')}</div>`;
    }
    if(m==='magic')h+=group('魔法の実験',sel('spell','',U.spells));
    if((art&&!sheet)||m==='field')h+=row(sel('mood','表情',U.moods),sel('pose','動作',U.poses));
    if(m==='field'){
      h+=numbers('size','人物の大きさ',80,130,'%',5)+numbers('space','人物の間隔',65,150)+numbers('x','左右の位置',-100,800,'')+numbers('y','前後の位置',-155,40,'');
    }
    if(art&&!(s.layout==='single'&&s.v==='R')){
      if(!sheet)h+=row(sel('turn','顔の向き',{'-1':'左','0':'正面','1':'右'}),sel('bg','背景',bg));
      else h+=group('背景',sel('bg','',bg));
      h+=ticks(tick('flip','左右反転'),...(['trio','solo'].includes(m)&&!eq()&&!list().some(p=>p.v==='R')?[tick('align','身長を揃える')]:[]));
    }
    if(!bench&&list().some(p=>p.v==='D')&&!eq()){
      const all=game()||m==='trio';
      h+='<details id="gear" '+(document.querySelector('#gear')?.open?'open':'')+'><summary>制服と持ち物</summary>';
      if(all||!s.id)h+=row(sel('staff','杖',{none:'なし',crystal:'原画の杖',...gears(['mebae','kashi','hiuchi','kazakiri','inazuma'])}),sel('robe','外套',gears(['seifuku','tabi','koke'])));
      h+=ticks(...(all||!s.id?[tick('bag','ポーチ')]:[]),...(all||s.id===1?[tick('hat','帽子'),tick('hammer','金槌')]:[]));
      if(all||s.id===2)h+=sel('book','魔法書',{auto:'動作に連動',closed:'閉じる',open:'開く',none:'なし'});
      h+='</details>';
    }
    $('controls').innerHTML=h;
    $('stat').hidden=!bench;
    $('notes').textContent=s.layout==='fix'?'修正前と修正後を同時再生。時間つまみで両方を止めて、同じ位置を拡大できます。':({field:'人物の位置と倍率を変えて、小物に触れてみてください。',dialog:'画面を押すか Enter で次の台詞に進みます。',magic:'時間を動かして、杖先から届く光を追えます。',battle:'4秒に圧縮した戦闘演出の見本です。',bench:'計測中はタブを開いたままにしてください。画面の数値は直近のフレーム間隔です。',sheet:'顔を押すと拡大します。'})[m]||'R と D で原画と制服版を切り替え。ドラッグで移動、ホイールで拡大。H で操作欄を隠します。';
  }
  const list=()=>s.layout==='fix'?['P','D'].map(v=>({v,lod:s.lod})):s.layout==='grid'?['A','B','C','D'].map(v=>({v,lod:s.lod})):s.layout==='lod'?[2,1,0].map(lod=>({v:'D',lod})):(s.layout==='split'?[s.left,s.v]:[s.v]).map(v=>({v,lod:s.lod}));
  function sync(){
    const frozen=s.mode==='sheet'||list().every(k=>k.v==='R');
    for(const key of ['play','rewind','time','loop','rate'])$(key).disabled=frozen;
    $('play').innerHTML=icon(playing&&!frozen?'pause':'play');$('play').ariaLabel=playing?'一時停止':'再生';
    $('fit').textContent=Math.round(s.zoom*100)+'%';$('rate').value=s.speed;
    $('loop').setAttribute('aria-pressed',s.loop);
    $('png').disabled=list().every(p=>p.v==='R');
    for(const k of ['fit','minus','plus'])$(k).disabled=s.mode==='bench';
  }
  function update(){
    controls();sync();const host=$('panes');
    host.className=(s.layout==='fix'?'split':s.layout)+(['solo','face'].includes(s.mode)?' portrait':'');
    host.replaceChildren();
    panels=list().map(({v,lod})=>{
      const d=document.createElement('div');
      d.className='pane '+(game()||s.mode==='bench'?'game':s.mode);d.dataset.bg=v==='R'?'paper':s.bg;
      const label=s.layout==='fix'?(v==='P'?'修正前　2':'修正後　2.1'):versions[v];
      d.innerHTML=`<canvas aria-label="${label}"></canvas><div class="badge"><b>${v==='R'?'◇':v==='P'?'D':v}</b> ${label}${v==='D'||v==='P'?'　'+quality[lod]:''}</div>`;
      host.appendChild(d);const el=d.firstChild;
      return {el,v,lod,c:el.getContext('2d')};
    });
    if(panels.some(p=>p.v==='R')&&!reference){
      reference=new Image();
      reference.onload=()=>{ref=1;refresh();};reference.onerror=()=>{ref=-1;refresh();};
      reference.src='reference.png';
    }
    resetMeter();refresh();
  }
  // 原画と D は原寸の同じカメラ。A〜C はモデルごとに余白を取る。
  const pastFace={A:[[0,650,685],[0,650,685],[0,650,685]],B:[[23,889,211],[0,816,211],[-35,899,211]],C:[[15,764,435],[-26,650,435],[-7,782,435]]};
  function portrait(c,w,h,v,lod,model){
    const trio=s.mode==='trio',face=s.mode==='face',i=s.id,d=U.bodies[i],raw=v==='R',now=raw||v==='D';
    const action=!['idle','talk','nod','tilt','down'].includes(s.pose);
    const [cx,cy,span]=now?[d.x, d.eye-32,300]:pastFace[v][i];
    const step=(now?460:v==='B'?545:808)+(action?250:0);
    const compareHeight=s.align&&(trio||s.mode==='solo')&&!panels.some(p=>p.v==='R');
    // 杖を振り切ると中心から約480。両端に余白を取り、反転時も同じカメラで見る。
    const soloWidth=now?(action?1058:596):v==='A'?Math.max(968,step+64):step+64;
    const bw=face?span:compareHeight?(trio?3:1)*(action?1058:trio?820:968):
      trio?(now?(action?step*2+1058:1536):step*3):soloWidth;
    const bh=face?span*.93:action?1150:1032;
    const k=Math.min(w/bw,h/bh)*s.zoom;
    c.save();c.translate(w*(.5+s.dx),h*(.5+s.dy));c.scale(k,k);
    if(now)c.translate(trio?-768:-cx,face?-cy:-512);
    else c.translate(face?-cx:0,face?cy:494);
    if(raw){
      if(ref===1){
        const div=[0,514,1029,1536],x=trio?0:div[i],width=trio?1536:div[i+1]-x;
        c.drawImage(reference,x,0,width,1024,x,0,width,1024);
      }
    }else{
      for(const j of trio?[0,1,2]:[i]){
        const natural=now?U.bodies[j].x:0;
        const x=trio?(now&&!action?natural:(now?768:0)+(j-1)*step):natural;
        // 描かれたシルエットの頂点（帽子・跳ね毛を含む）から靴底までを揃える。
        const rel={A:[1.006,.960,.960],B:[.990,.980,.988],C:[.986,.912,.990],D:[.992,.986,.984]};
        const z=compareHeight?980/(rel[v][j]||1):1000;
        model.actor(c,j,v,{...s,lod},x,now?1004:0,z,s.flip);
      }
    }
    c.restore();
    if(raw&&ref!==1){c.fillStyle='#765b4e';c.textAlign='center';c.font='14px sans-serif';c.fillText(ref<0?'比較用原画がありません':'原画を読み込み中',w/2,h/2);}
  }
  function sheet(c,w,h,lod){
    const cols=w/h<1?3:6,cw=w/cols,ch=h/(18/cols),i=s.id,d=U.bodies[i];
    Object.entries(U.moods).forEach(([key,label],j)=>{
      const x=cw*(j%cols),y=ch*Math.floor(j/cols),k=Math.min(cw/330,ch/347)*s.zoom;
      c.save();c.beginPath();c.rect(x+2,y+2,cw-4,ch-4);c.clip();
      c.fillStyle=j%2?'#9373510e':'#bc924514';c.fillRect(x,y,cw,ch);
      U.actor(c,i,'D',{...s,t:0,still:true,lod,pose:'idle',mood:key},x+cw*(.5+s.dx),y+ch*(.46+s.dy)+(1004-d.eye+36)*k,1000*k,s.flip);
      const size=Math.max(10,Math.min(17,ch*.088,cw*.114)),ty=y+ch-size*1.1;
      HV.pen.rr(c,x+cw*.5-size*2.45,ty-size*.78,size*4.9,size*1.54,size*.8,'#292743ef','#e7ca8d',1);
      c.fillStyle='#fff6da';c.textAlign='center';c.textBaseline='middle';c.font='600 '+size+'px sans-serif';c.fillText(label,x+cw*.5,ty);c.restore();
    });
  }
  function renderPane(c,w,h,v,lod){
    const before=v==='P';
    if(before)v='D';
    c.save();c.clearRect(0,0,w,h);
    if(game()){
      const k=Math.min(w/1600,h/900)*s.zoom;
      c.fillStyle='#151726';c.fillRect(0,0,w,h);
      c.translate(w*(.5+s.dx),h*(.5+s.dy));c.scale(k,k);c.translate(-800,-450);
      c.beginPath();c.rect(0,0,1600,900);c.clip();
      U.stage(c,v,{...s,lod,before});
    }else{
      if(v==='R'||s.bg==='paper'){c.fillStyle='#fefaf6';c.fillRect(0,0,w,h);}
      else if(s.bg in places){
        c.save();const k=Math.max(w/1600,h/900);
        c.translate((w-1600*k)/2,(h-900*k)/2);c.scale(k,k);A.land(c,s.bg,s.t);c.restore();
      }else A.paper(c,w,h,s.bg,s.t);
      if(s.mode==='sheet')sheet(c,w,h,lod);else portrait(c,w,h,v,lod,before?U.before:U);
    }
    c.restore();
  }
  function paint(force=true){
    for(const {el,c,v,lod} of panels){
      if(!force&&v==='R')continue;
      const w=el.clientWidth,h=el.clientHeight;if(!w||!h)continue;
      const k=Math.min(3840/w,2700/h,Math.max(devicePixelRatio,lod===2||s.layout==='lod'?2:1.35),2.5);
      const bench=s.mode==='bench',ww=bench?s.w:Math.round(w*k),hh=bench?s.h:Math.round(h*k);
      if(el.width!==ww||el.height!==hh){el.width=ww;el.height=hh;}
      if(bench){U.bench(c,s);continue;}
      c.setTransform(el.width/w,0,0,el.height/h,0,0);renderPane(c,w,h,v,lod);
    }
    $('time').value=Math.round(1000*s.t);$('seconds').textContent=s.t.toFixed(2)+' s';dirty=false;
  }
  let dt=[],cost=[],report='',samples=0;
  function resetMeter(){
    U.clearBench();dt=[];cost=[];report='';samples=0;
    $('stat').textContent='再生中に計測します';
  }
  function sample(ms,js){
    if(!ms||samples++<6)return;
    dt.push(ms);cost.push(js);
    if(dt.length>240){dt.shift();cost.shift();}
    if(dt.length<10||samples%10)return;
    const seq=[...dt].sort((a,b)=>a-b),n=dt.length,mean=a=>a.reduce((x,y)=>x+y,0)/n;
    const q=p=>seq[Math.ceil(p*n)-1].toFixed(2);
    report=`${(1000/mean(dt)).toFixed(1)} fps   /   ${mean(dt).toFixed(2)} ms
中央値 ${q(.5)}　p95 ${q(.95)} ms
最長 ${q(1)} ms　33.3ms 超 ${(100*dt.filter(d=>d>33.3).length/n).toFixed(1)}%
JS 描画平均 ${mean(cost).toFixed(2)} ms
${s.w}×${s.h}　${n} フレーム
${s.v} ${s.v==='D'?quality[s.lod]:''}　${tasks[s.task]}　${sceneTask()?'舞台':s.n+'人 '+(s.clone?'複製':'別表情')+' '+(s.cache?'再利用':'直接')}
${places[s.place]||'背景なし'}`;
    $('stat').textContent=report;
  }
  function refresh(){dirty=true;if(!raf)raf=requestAnimationFrame(step);}
  function step(now){
    raf=0;const run=playing&&!$('time').disabled&&!document.hidden;
    const delta=run&&last?now-last:0;last=run?now:0;
    if(delta>0){
      s.t+=Math.min(.1,delta/1000)*s.speed;s.still=false;
      if(s.t>=4){
        if(s.loop)s.t%=4;
        else{s.t=4;playing=false;sync();}
      }
    }
    if(dirty||run){
      const start=performance.now();paint(dirty);
      if(run&&s.mode==='bench')sample(delta,performance.now()-start);
    }
    if(run&&playing)raf=requestAnimationFrame(step);
  }
  function fit(){Object.assign(s,{zoom:1,dx:0,dy:0});}
  function zoom(f,x=0,y=0){
    if(s.mode==='bench')return;
    const z=HV.clamp(s.zoom*f,.4,6);s.dx=x+(s.dx-x)*z/s.zoom;s.dy=y+(s.dy-y)*z/s.zoom;s.zoom=z;sync();refresh();
  }
  function msg(text){clearTimeout(timer);$('message').textContent=text;$('message').hidden=false;timer=setTimeout(()=>$('message').hidden=true,2700);}
  function play(b){playing=b;last=0;if(b&&s.t>=4)s.t=0;sync();refresh();}
  function set(k,value){
    if(k==='qa')return cue(value);
    if(k==='seek'){
      s.t=Number(value);s.still=!s.t;play(false);
      if($('folio').getBoundingClientRect().top<0)window.scrollTo(0,0);
      return;
    }
    if(k==='mode'){
      if(value!=='bench')A.clearBoards();
      Object.assign(s,{mode:value,layout:'single',v:'D',left:'R',id:Math.min(2,s.id),pose:'idle',mood:'normal',t:0,still:true,loop:value!=='dialog',target:-1});
      fit();last=0;
      if(game()||value==='bench'){
        Object.assign(s,{lod:value==='field'||value==='battle'?1:2,place:value==='bench'?(sceneTask()?'forest':'none'):value==='battle'?'forest':'court',left:'A',flip:false});
        playing=true;
      }else s.lod=2;
    }else if(k==='layout'){
      s.layout=value;
      if(value==='fix')s.v='D';
      if(value==='split'&&s.v==='R'){s.v='D';s.left='R';}
      if(value==='split'&&s.v===s.left)s.left=s.v==='D'?choices()[0]:'D';
    }else if(k==='v'||k==='left'){
      const other=k==='v'?'left':'v';if(s[other]===value)s[other]=s[k];s[k]=value;
    }else if(k==='res'){[s.w,s.h]=value.split('×').map(Number);}
    else if(k==='line'){
      const n=U.dialogues[s.pair].length;s.line=(s.line+(+value)+n)%n;s.mood='normal';s.t=0;playing=true;
    }else if(k==='run'){s.t=0;playing=true;}
    else if(k==='copy'){
      if(!report){msg('再生してからコピーしてください');return;}
      if(!navigator.clipboard){msg('計測欄の文字を選択してコピーできます');return;}
      navigator.clipboard.writeText(report).then(()=>msg('計測結果をコピーしました'),()=>msg('計測欄の文字を選択してコピーできます'));return;
    }else{
      const obj=k in s.gear?s.gear:s;
      obj[k]=typeof obj[k]==='boolean'?!obj[k]:typeof obj[k]==='number'?+value:value;
      if(k==='task'&&sceneTask()&&s.place==='none')s.place='forest';
      if(k==='id'&&s.id===3){s.v='D';s.layout='single';}
      if(k==='pair'){s.line=0;s.mood='normal';}
      if(['pose','pair','spell'].includes(k)){s.t=0;s.still=false;playing=true;}
      if(k==='place')s.target=-1;
    }
    update();
  }
  function hide(){ $('show').hidden=!document.body.classList.toggle('clean');refresh(); }
  function png(){
    const a=panels.filter(p=>p.v!=='R');if(!a.length)return;
    const cols=a.length===4?2:a.length, rows=a.length===4?2:1;
    const {clientWidth:w,clientHeight:h}=a[0].el, k=Math.min(2.5,5200/(cols*w),4000/(rows*h));
    const cv=s.mode==='bench'?a[0].el:HV.pen.canvas(Math.round(w*k)*cols,Math.round(h*k)*rows);
    const c=cv.getContext('2d');
    if(s.mode!=='bench')a.forEach(({v,lod},i)=>{
      c.save();c.translate(i%cols*cv.width/cols,Math.floor(i/cols)*cv.height/rows);c.scale(cv.width/cols/w,cv.height/rows/h);
      c.beginPath();c.rect(0,0,w,h);c.clip();renderPane(c,w,h,v,lod);c.restore();
    });
    cv.toBlob(b=>{const link=document.createElement('a');link.href=URL.createObjectURL(b);link.download='Finn-2-'+s.mode+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);msg('PNG 保存　'+cv.width+' × '+cv.height);});
  }
  document.addEventListener('click',e=>{const b=e.target.closest('button[data-key]');if(b)set(b.dataset.key,b.dataset.value);});
  $('controls').onchange=e=>{if(e.target.matches('select'))set(e.target.dataset.key,e.target.value);};
  $('controls').oninput=e=>{if(e.target.type==='range'){const k=e.target.dataset.key;s[k]=+e.target.value;$('out-'+k).value=s[k]+e.target.dataset.unit;refresh();}};
  $('time').oninput=e=>{s.t=+e.target.value/1000;s.still=!s.t;play(false);};
  $('play').onclick=()=>play(!playing);
  $('rewind').onclick=()=>{s.t=0;s.still=true;play(false);};
  $('rate').onchange=e=>s.speed=+e.target.value;
  $('loop').onclick=()=>{s.loop=!s.loop;sync();};
  $('plus').onclick=()=>zoom(1.25);$('minus').onclick=()=>zoom(.8);$('fit').onclick=()=>{fit();sync();refresh();};
  $('hide').onclick=$('show').onclick=hide;$('png').onclick=png;
  $('reset').onclick=()=>{const m=s.mode;Object.assign(s,structuredClone(init));set('mode',m);};
  const area=$('panes');
  area.onwheel=e=>{
    if(e.ctrlKey||!e.target.matches('canvas')||s.mode==='bench')return;
    e.preventDefault();const r=e.target.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY*.0012),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
  };
  let drag;
  area.onpointerdown=e=>{
    if(!e.target.matches('canvas')||s.mode==='bench')return;
    drag={x:e.clientX,y:e.clientY,a:s.dx,b:s.dy,r:e.target.getBoundingClientRect()};
    e.target.setPointerCapture(e.pointerId);
  };
  area.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<5)return;
    s.dx=drag.a+dx/drag.r.width;s.dy=drag.b+dy/drag.r.height;refresh();
  };
  area.onpointerup=e=>{
    if(!drag)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
      const {r}=drag,x=e.clientX-r.left,y=e.clientY-r.top;
      if(s.mode==='dialog')set('line',1);
      if(s.mode==='sheet'){
        const n=r.width/r.height<1?3:6;
        s.mood=Object.keys(U.moods)[Math.floor(y/r.height*18/n)*n+Math.floor(x/r.width*n)]||'normal';
        s.mode='face';s.pose='idle';s.t=0;s.still=true;playing=false;fit();update();
      }
      if(s.mode==='field'){
        const z=Math.min(r.width/1600,r.height/900)*s.zoom;
        const X=(x-r.width*(.5+s.dx))/z+800,Y=(y-r.height*(.5+s.dy))/z+450;
        s.target=U.targets.findIndex(p=>Math.hypot(X-p.x,Y-p.y)<p.r);refresh();
      }
    }
    drag=null;
  };
  area.onpointercancel=()=>drag=null;
  document.addEventListener('keydown',e=>{
    const k=e.key.toUpperCase();
    if(k==='ESCAPE'&&document.body.classList.contains('clean'))hide();
    if(e.target.matches('select,input')||e.metaKey||e.ctrlKey||e.altKey)return;
    if(k==='H')hide();
    if(k==='0')$('fit').click();
    if(k===' '){e.preventDefault();$('play').click();}
    if(k==='ENTER'&&s.mode==='dialog'){e.preventDefault();set('line',1);}
    if(choices().includes(k)){s.layout='single';s.v=k;update();}
  });
  new ResizeObserver(refresh).observe(area);
  document.addEventListener('visibilitychange',()=>{last=0;refresh();});
  window.lab={s,render(data={}){
    playing=false;last=0;Object.assign(s,structuredClone(init),data,{gear:{...U.gear,...data.gear}});update();paint();
  },paint,panels:()=>panels,get ref(){return ref;}};
  const id=new URLSearchParams(location.search).get('pose');
  if(Object.hasOwn(cues,id))cue(id);else update();
})(Uniform,Atelier);
