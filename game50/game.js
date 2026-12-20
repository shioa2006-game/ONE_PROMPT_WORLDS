'use strict';
(()=>{
  const $=id=>document.getElementById(id),world=$('world'),mini=$('mini');
  const {X,Y,things,combos,homes,peak,pier,paths,crafts,cells,names,group,clan,colors,edges}=Town;
  const {min,max,abs,round,hypot,floor,sin}=Math;
  const sprites={
    sound:'M3 9h4l5-5v16l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
    help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.5',
    pause:'M8 5v14M16 5v14',play:'M6 4L20 12L6 20Z',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15 M5 9l4 .5 M15 9l4-.5 M5 13l4 .5 M15 13l4-.5',
    trails:'M5 4q-3 2-1 8l6-1q1-5-2-7z M5 15l5-1q0 6-5 1 M19 7q3 2 1 8l-6-1q-1-5 2-7z M19 18l-5-1q0 6 5 1',
    bell:'M4 17h16l-2-4v-3a6 6 0 0 0-12 0v3zM12 4V2 M10 20q2 3 4 0 M2 8l1-3 M21 5l1 3',
    settings:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M15 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
    undo:'M9 5l-6 6 6 6M4 11h10q7 0 6 9',
    remove:'M2 13L10 5q2-2 4 0l6 6q2 2 0 4l-5 5H8z M8 8l10 10 M8 20h14',
    fit:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5 M10 12h4M12 10v4',
    sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0 M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',
    moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11 M17 3v6M14 6h6'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(k==='pause'?4:1.9)+'"><path d="'+sprites[k]+'"/></svg>';
  const close='<button class="close" aria-label="閉じる" data-do="close">×</button>';
  const key='astra.fumiato.1';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  let muted=!!read(key+'.mute'),saved=read(key),g=null,u=null,modal='',drag=null,mouse=null,last=0,lastSave=0,lastUI=0,lastSfx=0,lastFire=0,toastTimer,storageOK=true,keys={};
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
  function sound(){Bard.mute(muted);$('titleSound').innerHTML=icon(muted?'mute':'sound')+(muted?'音なし':'音あり')}
  function toggle(){muted=!muted;sound();Bard.start();write(key+'.mute',muted)}
  function title(){
    g=null;modal='';$('veil').hidden=$('hud').hidden=true;$('opening').hidden=false;
    sound();
    $('startButtons').innerHTML=saved?'<button class="primary" data-do="resume">つづきから</button><button class="secondary" data-do="restart">新しい町をつくる</button>':'<button class="primary" data-do="new">町をつくる</button>';
    Bard.scene(0,false,true)
  }
  function save(){
    if(!g)return;
    saved={town:g.s,cam:u.cam};
    storageOK=write(key,saved);lastSave=performance.now();
    return storageOK
  }
  function start(resume){
    Bard.start();Bard.play('bell');
    g=new Town.Game(resume?saved.town:null,event);
    u={time:0,cam:resume?{...saved.cam}:{x:215,y:-116,z:zoomDefault()},tool:null,person:null,selected:null,vision:null,follow:false,rate:1,paused:false,hover:null,fx:[],network:false,trails:false,clean:false};
    lastSfx=0;
    $('hud').className='';$('hud').hidden=false;$('opening').hidden=true;$('inspector').hidden=true;
    $('toast').hidden=true;$('veil').hidden=true;modal='';lastFire=0;
    if(g.s.market)u.panMarket=true;
    selectTool(null);refresh();bounds();
    if(!save())notify('この環境では記録できません。ブラウザの保存設定をご確認ください。')
  }
  function notify(text,n=null,delay=3800){
    const el=$('toast');clearTimeout(toastTimer);el.hidden=false;el.textContent=text;
    el.onclick=()=>{el.hidden=true;if(n!=null)focus(n)};
    toastTimer=setTimeout(()=>el.hidden=true,delay)
  }
  function burst(type,n,text=''){
    const {x,y}=View.center(n);
    u.fx.push({x,y:y-(type==='text'?31:0),a:0,len:type==='text'?3.8:.72,type,text})
  }
  function event(type,n,data,sub){
    let m=g?.s.market;
    if(!u)return;
    const {x}=View.center(n);
    const pan=max(-1,min(1,(x-u.cam.x)*u.cam.z/innerWidth*2));
    if(type==='wish'){notify(data,n,5800);Bard.play('discover',pan)}
    else if(type==='special')burst('text',n,data);
    else if(type==='build'){
      Bard.play(paths[n]?'road':'build',pan);burst('dust',n);
      if(paths[n]){if(u.network)u.reachTime=25}
      g.s.intro=max(1,g.s.intro);
    }else if(type==='remove'||type==='undo'){Bard.play('undo',pan);burst('dust',n)}
    else if(type==='memo'){
      if(['flag','recipe'].includes(sub)){notify(data,n,5200);Bard.play('discover',pan);burst('dust',n)}
      if(sub==='meet')Bard.play('meet',pan);
      if(sub==='end')Bard.play('end');
    }else if(type==='float')burst('text',n,data);
    else if(type==='pair'){burst('text',n,combos[sub][2]);burst('dust',data)}
    else if(type==='show'){Bard.play('bell');u.panMarket=true}
  }
  function zoomDefault(){return min(3.3,max(1.4,min(innerHeight/366,innerWidth/600)))}
  function zoomAll(){return min((innerWidth-90)/1610,(innerHeight-135)/813)}
  function bounds(){
    let a=u.cam;
    a.z=max(zoomAll(),min(4.6,a.z));
    let {w,h}=View.frame(a);
    a.x=max(min(754,w*.23),min(max(754,1508-w*.23),a.x));
    a.y=max(min(-330,-714+h*.26),min(max(-330,12-h*.26),a.y));
    if(a.z<=zoomAll()+.01){a.x=754;a.y=-330}
    View.frame(a)
  }
  function manual(){u.follow=false;u.panMarket=false;u.returnCam=null}
  function zoom(f,x=innerWidth/2,y=innerHeight/2){
    const a=u.cam,p=View.local(x,y);
    a.z=max(zoomAll(),min(4.6,a.z*f));
    a.x=p.x-(x-innerWidth/2)/a.z;a.y=p.y-(y-innerHeight/2)/a.z;
    manual();bounds();updateHover()
  }
  function fit(){
    if(u.returnCam){u.cam=u.returnCam;u.returnCam=null}
    else{manual();u.returnCam={...u.cam};u.cam={x:754,y:-330,z:zoomAll()}}
    bounds();updateHover()
  }
  function focus(n,off=false){
    const {x,y}=View.center(n);
    manual();u.cam.z=max(u.cam.z,zoomDefault());
    u.cam.x=x-(off?114/u.cam.z:0);u.cam.y=y;bounds();updateHover()
  }
  function portrait(el,id){
    const q=el.getContext('2d');q.imageSmoothingEnabled=false;
    q.scale(2,2);Folk.draw(q,id,15,29,0,'idle',1)
  }
  function portraits(){document.querySelectorAll('[data-folk]').forEach(a=>portrait(a,+a.dataset.folk))}
  function face(i){return '<canvas width="60" height="60" data-folk="'+i+'"></canvas>'}
  function setText(id,html){let a=$(id);if(a._content!==html){a.innerHTML=html;a._content=html}}
  const tools=['road','bridge','lift',...crafts,'remove','undo'];
  const name=k=>things[k]?.[0]||({remove:'撤去',undo:'戻す'}[k]);
  function belt(){
    $('tools').innerHTML=tools.map((k,i)=>([3,11].includes(i)?'<div class="break"></div>':'')+'<button data-tool="'+k+'">'+(i<11?'<canvas width="104" height="86"></canvas>':icon(k))+name(k)+'</button>').join('');
    for(let b of $('tools').querySelectorAll('button')){
      const k=b.dataset.tool,can=b.querySelector('canvas');
      if(can){
        let q=can.getContext('2d');Land.set(q);
        if(crafts.includes(k))Houses.draw(q,k,52,84,1.6,0,true);
        else{
          if(k==='bridge'){q.scale(.89,1.4);q.translate(-464,126);Land.road('b40',0,0)}
          if(k==='road'){q.translate(52,82);q.scale(1.12,.72);q.translate(-232,0);Land.road('r4',0,0)}
          if(k==='lift'){q.translate(52,89);q.scale(1.5,.49);q.translate(-232,0);Land.road('l4',1,0,-89)}
        }
      }
      b.onclick=()=>{if(k==='undo')undo();else selectTool(k===u.tool?null:k)};
      b.onmouseenter=()=>detail(k);b.onmouseleave=()=>detail(u.tool);
    }
  }
  function detail(k){
    const a=$('detail');a.hidden=!k;
    if(!k)return;
    let text=things[k]?.[1]|| (k==='remove'?'建物や道を選んで取り外す。無料で建て直せます。':'直前の建設・撤去を取り消す（Ctrl + Z）');
    a.innerHTML='<b>'+name(k)+'</b>'+text+(u.tool===k?'　<small style="display:inline">右クリックで終了</small>':'')
  }
  function hideInfo(){
    u.person=null;u.selected=null;u.follow=false;u.vision=null;
    $('inspector').hidden=true
  }
  function selectTool(k){
    if(g.s.market&&k)return;
    u.dreamer=k&&u.vision?.kind===k?u.person:null;
    hideInfo();u.sketch=null;u.tool=k;u.hover=null;u.overPerson=null;
    if(k){Bard.play('select');$('toast').hidden=true}
    for(let el of $('tools').querySelectorAll('button'))el.classList.toggle('on',k===el.dataset.tool);
    detail(k);refreshGuide();updateHover()
  }
  function undo(){
    if(!g.s.history.length||g.s.market)return;
    hideInfo();g.undo();refresh();updateHover()
  }
  function target(p){
    if(p.atMarket)return '夜市で踊っている';
    if(p.lantern)return p.lantern==='seek'?'夜市の灯りを迎えに東の灯台へ':'灯台の光を家に持ち帰っている';
    if(p.ship)return name(g.kind(p.to))+'へ'+things[p.goods][3]+'を配達中';
    let k=g.kind(p.to),place=k?name(k):'岩棚';
    if(p.via||p.to!==p.n)return (p.action==='climb'?'よじ登って ':'')+place+'へ'+(p.goods?'・'+things[p.goods][3]+'を運ぶ':'');
    return place+'で'+({talk:'おしゃべり',work:'仕事中',idle:'ひと息',rest:'休憩中',walk:'散歩中',climb:'休憩中'}[p.action]||'ひと息')
  }
  function see(id){
    selectTool(null);u.person=id;u.follow=true;u.returnCam=null;
    let p=g.s.people.find(p=>p.id===id);
    u.vision=g.imagine(p);
    if(g.s.intro===1)g.s.intro=2;
    Bard.play('select');panel();refreshGuide()
  }
  function inspect(n){
    selectTool(null);u.selected=n;Bard.play('select');panel();refreshGuide()
  }
  function panel(){
    const a=$('inspector'),s=g.s,n=u.selected,k=g.kind(n),o=s.buildings[n];
    if(u.person==null&&n==null){a.hidden=true;return}
    a.hidden=false;
    let html=close;
    if(u.person!=null){
      let p=s.people.find(p=>p.id===u.person),v=u.vision;
      html+='<div class="row">'+face(p.id)+'<div><small style="color:'+colors[group(p)]+'">'+clan[group(p)]+'の目線</small><h3>'+names[p.id]+'</h3></div></div><p>'+target(p)+'</p><blockquote>'+v.quote+'</blockquote>';
      if(p.memory)html+='<p><small>'+p.memory.day+'日目　'+p.memory.title+'の思い出</small>「'+p.memory.words+'」</p>';
      if(v.kind)html+='<small>白い絵からも建物を選べます。場所は自由です。</small>';
      html+='<div class="row" style="margin-top:12px"><button class="secondary" data-do="follow">'+(u.follow?'追跡をやめる':'追いかける')+'</button>'+(v.kind?'<button class="secondary" data-do="dream">'+name(v.kind)+'を選ぶ</button>':'')+'</div>'
    }else if(paths[n]){
      const e=paths[n],built=s.roads[n],v=s.traffic[n];
      html+='<h3>'+(built?name(e.type):'岩のふみあと')+'</h3><p>通った回数　'+(v?.total||0)+' 回</p>';
      if(!built)html+='<p>階段なら約3.5倍の速さで登れます。</p><button class="primary" data-do="direct">階段を架ける</button>';
      else html+='<button class="secondary" data-do="remove">取り外す</button>'
    }else if(k){
      html+='<h3>'+name(k)+'</h3><p>'+things[k][1]+'</p>';
      if(o){
        const c=things[k][2];
        let on=s.people.filter(p=>p.to===n);
        html+='<small>'+(g.safe.has(n)?'鐘楼まで道が開通':'鐘楼までの道はまだ途中')+'</small>';
        html+='<b>訪問 '+o.visits+' 回</b>　'+(o.worked?names[o.worked.id]+'が担当':c<0?'みんなの憩いの場':clan[c]+'の仕事場')+'<p>'+(on.map(p=>names[p.id]+(p.via||p.n!==n?'が向かっています':'が滞在中')).join('・')||'今は静かです')+'</p>';
        for(let v of View.potential(g,n,k))html+='<p class="good">'+v.title+' と '+(s.recipes[v.k]?combos[v.k][2]:'新しい名物の予感')+'</p>';
        if(!['garden','dry'].includes(k))html+='<div class="row swatch"><small>色替え</small>'+['#ebe1be','#fc6643','#48b2e3','#82c64f','#e471af','#f6b742'].map((col,i)=>'<button aria-label="'+['元の色','朱','海','若葉','薔薇','蜂蜜'][i]+'" class="'+(i===o.variant?'chosen':'')+'" style="background:'+col+'" data-paint="'+i+'"></button>').join('')+'</div>';
        html+='<div class="row"><button class="secondary" data-do="decor">'+(o.decor?'旗を外す':'旗を飾る')+'</button><button class="secondary" data-do="remove">取り外す</button></div>'
      }else if(n===peak||n===pier)html+='<button class="secondary" data-do="goal">夜市の支度</button>';
      else html+='<button class="secondary" data-do="people">住民名簿</button>'
    }else{hideInfo();return}
    if(a.innerHTML!==html&&a._content!==html){setText('inspector',html);portraits()}
  }

  function refreshGuide(){
    const el=$('guide'),i=g.s.intro;
    el.hidden=!!u.tool||u.person!=null||u.selected!=null||i>2||!!g.s.market;
    if(!el.hidden)setText('guide','<button class="close" data-do="skip">×</button>'+[
      '<b>風の大工さん、ようこそ</b>金色のふみあとをクリックして、岩を登る人に階段を。崖の上で三つの一族の夜市を開きましょう。<small>ドラッグで移動 ・ ホイールで拡大縮小</small>',
      '<b>あの人、どこへ行くのかな</b>住民をクリックすると、その人の目線で建てたいものが見えます。',
      '<b>仕事場をつくってみよう</b>下の建物を選び、緑の印に重ねてクリック。右上の「夜市」で町の様子を確かめられます。'
    ][i])
  }
  function progress(){
    const s=g.s;
    return [Object.keys(s.flags).length,g.menu().length,g.connected().filter(Boolean).length]
  }
  function refresh(){
    if(!g)return;
    const s=g.s,m=s.market;
    const hour=m?20:floor(s.clock*24)%24;
    setText('clockFace',icon(hour>=6&&hour<18?'sun':'moon'));
    setText('date',s.day+' 日目<small>'+String(hour).padStart(2,'0')+'時 ・ '+(hour<5?'夜':hour<9?'朝':hour<16?'昼':hour<19?'夕':'夜')+'</small>');
    setText('rate',u.rate+'×');setText('pause',icon(u.paused?'play':'pause'));
    $('pause').classList.toggle('on',u.paused);
    $('trails').classList.toggle('on',u.trails);
    $('goal').classList.toggle('ready',g.ready());
    setText('goal',icon('bell')+(g.ready()?'夜市を開く':'夜市の支度'));
    setText('region',(u.cam.z<=zoomAll()+.02?'町の全景':u.cam.y<-505?'星の広場':u.cam.y<-327?'風の丘':u.cam.y<-150?'熾火の岩棚':u.cam.x>935?'東の港':'貝殻の浜')+' <span>⌖</span>');
    $('tools').lastChild.disabled=!s.history.length;
    $('hud').classList.toggle('market',!!m);
    $('hud').classList.toggle('clean',u.clean);$('showUI').hidden=!u.clean;
    $('parade').hidden=!m;
    if(m){
      let a=s.people.filter(p=>p.atMarket).length;
      setText('parade',m.end?'<button class="primary" data-do="ending">夜市の物語を読む</button>　<button data-do="clean">景色だけ見る</button>':m.show?'星の夜市　・　'+m.menu.length+' 種の名物が並びました':'灯りの行列　　星の広場に '+a+' / '+s.people.length+' 人');
      if(m.end&&!m.read&&!modal){m.read=true;dialog('ending')}
    }
    panel();refreshGuide();View.map(g,u,mini)
  }
  function dialog(id){
    if(!id){modal='';$('veil').hidden=true;return}
    modal=id;keys={};drag=null;mouse=null;updateHover();Bard.play('book');
    let s=g?.s,t='',h='';
    const btn=(key,title,cl='secondary')=>'<button class="'+cl+'" data-do="'+key+'">'+title+'</button>';
    const here=(n,content)=>'<button class="tile" data-n="'+n+'">'+content+'</button>';
    if(['memories','people','recipes'].includes(id)){
      t='町の思い出帳';
      h+='<div class="tabs row">'+['memories','people','recipes'].map((k,j)=>btn(k,['できごと','住民名簿','名物図鑑'][j],k===id?'on':'tab')).join('')+'</div>'
    }
    switch(id){
      case 'restart':
        t='新しい町をつくりますか？';h='<p>今の町の記録は、新しい町で上書きされます。</p><div class="row">'+btn('close','やめておく')+btn('new','最初から遊ぶ','primary')+'</div>';break;
      case 'settings':
        t='風の大工の道具箱';
        h='<p>'+(storageOK?'このブラウザへ自動保存中です。':'この環境では保存できません。')+'</p><div class="row">'+btn('mute',muted?'音を入れる':'音を消す')+btn('save','今すぐ保存')+btn('clean','景色だけ見る（Tab）')+'</div><div class="line"></div><div class="row">'+btn('title','タイトルに戻る')+btn('restart','新しい町をつくる')+btn('close','町に戻る','primary')+'</div>';break;
      case 'help':
        t='風の大工の手引き';
        h='<h3>ふみあとをたどる</h3><p>金色の靴跡は、よく使われるほど濃くなります。岩登りに階段を架けたり、吊り橋で谷を越えたり。滑車は二段直通です。右上の足跡ボタンで通行回数を見られます。</p><h3>住民の目を借りる</h3><p>住民をクリックすると、空想が白い線で浮かびます。家や工房は人のいない部分をクリックすると調べられます。思い出帳の名簿からも住民を追えます。</p><h3>町をつくる</h3><p>下の道具を選び、緑の印に合わせてクリック。金の印は名物の予感。職人と客が訪れる頃にのぞいてみてください。建設は何度でも無料。撤去と「戻す」で試し直せます。</p><div class="line"></div><p>ドラッグ・矢印・WASD で移動　／　ホイールで拡大縮小<br>右クリック・Esc で解除　／　Ctrl + Z でひとつ戻す<br>M で全景　／　T でふみあと　／　B で思い出帳<br>Space で一時停止　／　F で倍速　／　Tab で景色だけ見る</p><div class="row">'+btn('goal','夜市の支度')+btn('close','町に戻る','primary')+'</div>';break;
      case 'goal':{
        t='星の夜市の支度';
        let [f,r,a]=progress(),safe=g.connected();a+=Number(g.safe.has(pier));
        h='<p>崖のてっぺんで三つの一族が店を開きます。支度が整ったら鐘を鳴らしましょう。</p><h3>一族の出店　'+f+' / 3　　　荷運びの道　'+a+' / 4</h3><small>一族の仕事場に職人とよその客が来れば出店。各家と東の灯台から、岩を登らずに鐘楼まで歩ける道をつなごう。</small><div class="list">';
        for(let i=0;i<3;i++){
          let v=s.flags[i];
          h+=here(homes[i],'<span style="color:'+colors[i]+'">'+clan[i]+'</span>　<span style="flex:1">'+(v?'出店決定 ・ '+v.title:crafts[i*2]&&name(crafts[i*2])+' か '+name(crafts[i*2+1]))+'</span><span class="'+(safe[i]?'done':'')+'">'+(safe[i]?'道が開通':'道の途中')+'　›</span>')
        }
        h+=here(pier,'<span style="color:#ffdc95">東の灯台</span>　<span style="flex:1">夜市を照らす灯りの港</span><span class="'+(g.safe.has(pier)?'done':'')+'">'+(g.safe.has(pier)?'道が開通':'道の途中')+'　›</span>');
        h+='</div><h3>夜市に運べる名物　'+r+' 種　（目標 4 種）</h3><p>隣や上下の施設で仕事が始まり、材料が届くと名物が誕生。両方の施設から鐘楼まで道が通れば、夜市に運べます。</p><div class="row">'+btn('recipes','名物図鑑')+btn('network','つながった道を見る')+(g.ready()?btn('begin','鐘を鳴らす','primary'):btn('peak','鐘楼を見る'))+'</div>';
        break
      }
      case 'people':
        h+='<div class="grid">'+s.people.slice().sort((a,b)=>a.id-b.id).map(p=>'<button class="tile" data-id="'+p.id+'">'+face(p.id)+'<span>'+names[p.id]+'<small>'+target(p)+'</small></span></button>').join('')+'</div>';break;
      case 'memories':
        h+='<small>これまでに '+Object.keys(s.friends).length+' 組が初めて出会いました。記録を選ぶとその場所へ移動します。</small><div class="list">'+s.journal.map(e=>here(e.n,'<small style="flex:none">'+e.day+'日目</small><span'+(['recipe','flag'].includes(e.type)?' class="done"':'')+'>'+e.text+'</span>')).join('')+'</div>';
        if(!s.journal.length)h+='<p>新しい建物を初めて訪れた人や、道での出会いをここに記します。</p>';break;
      case 'recipes':
        h+='<small>発見 '+Object.keys(s.recipes).length+' 種 ／ 夜市に運べる名物 '+g.menu().length+' 種。左右の隣、真上や真下、斜め隣も届きます。熱や風を送るときは、送る側を一段下に。</small><div class="grid">';
        combos.forEach(([a,b,text,say,up],i)=>{
          const v=s.recipes[i];
          let description='<span><b>'+text+'</b><small>'+say+'</small>';
          if(v){
            const pair=g.pairs.find(pair=>pair.k===i);
            let delivered=g.menu().includes(i);
            const n=pair?!g.safe.has(pair.a)?pair.a:pair.b:v.a;
            h+=here(n,description+'<small class="'+(delivered?'good':'')+'">'+(delivered?'夜市へ ・ '+v.trips+' 回配達':pair?'道を確認する ›':'元の施設があった場所 ›')+'</small></span>');
          }else h+='<div class="tile">？　'+name(a)+(up?' の上に ':' と ')+name(b)+'</div>'
        });
        h+='</div><br>'+btn('goal','夜市の支度');break;
      case 'ending':{
        t='海と火と蔦の、最初の夜市';
        let [a,b,c]=Object.values(s.flags);
        h='<p>'+a.owner+'の屋台の前で、'+b.owner+'が'+c.owner+'に手を振りました。昼間にはあれほど遠かった海の音が、今日は広場まで届きます。</p><p>風の大工が見上げると、星の下に小さな靴跡がいくつも重なっていました。明日の朝、誰かがまた、知らない道を歩き始めます。</p><div class="tile"><div><b>'+s.day+' 日目　・　'+s.people.length+' 人の町　・　'+Object.keys(s.friends).length+' 組の出会い</b><small>今夜のお品書き　'+s.market.menu.map(i=>combos[i][2]).join('、')+'</small></div></div><br><div class="row">'+btn('close','夜市を眺める','primary')+btn('continue','町づくりを続ける')+btn('restart','最初から')+'</div>';
        break
      }
    }
    $('dialog').innerHTML=close+'<h2>'+t+'</h2>'+h;$('dialog').scrollTop=0;$('veil').hidden=false;portraits()
  }
  function act(id){
    switch(id){
      case 'close':if(modal)dialog('');else selectTool(null);break;
      case 'new':start(false);break;
      case 'resume':start(true);break;
      case 'skip':g.s.intro=3;refreshGuide();break;
      case 'direct':{let n=u.selected;if(!g.build('road',n))notify(g.can('road',n));selectTool(null);break}
      case 'decor':{const o=g.s.buildings[u.selected];o.decor=!o.decor;Bard.play('select');save();panel();break}
      case 'remove':g.build('remove',u.selected);selectTool(null);break;
      case 'dream':{let v=u.vision;selectTool(v.kind);u.sketch=v.n;break}
      case 'follow':u.follow=!u.follow;panel();break;
      case 'peak':dialog('');selectTool(null);focus(peak);break;
      case 'network':dialog('');selectTool(null);u.network=true;u.reachTime=26;if(u.cam.z>zoomAll()+.01)fit();notify('緑の道は鐘楼まで開通。各家と灯台、名物を作る施設まで延ばそう。');break;
      case 'mute':toggle();dialog('settings');break;
      case 'save':dialog('');notify(save()?'町を保存しました':'このブラウザでは保存できません');break;
      case 'title':save();title();break;
      case 'begin':dialog('');selectTool(null);$('toast').hidden=true;u.trails=u.network=u.paused=false;u.rate=1;u.panMarket=true;u.clean=false;g.festival();Bard.play('bell');save();refresh();break;
      case 'continue':dialog('');g.finish();u.panMarket=false;u.clean=false;refresh();save();break;
      case 'clean':dialog('');u.clean=!u.clean;refresh();break;
      default:dialog(id)
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.do)act(b.dataset.do);
    if(b.dataset.paint!=null){g.s.buildings[u.selected].variant=+b.dataset.paint;Bard.play('select');save();panel()}
    if(b.dataset.id!=null){dialog('');see(+b.dataset.id)}
    if(b.dataset.n!=null){dialog('');selectTool(null);focus(+b.dataset.n)}
  });
  $('veil').addEventListener('click',e=>{if(e.target===$('veil'))dialog('')});
  function toggleTrail(){
    u.trails=!u.trails;
    if(u.trails)notify('濃い金色ほど最近よく通った道です。回数はこれまでの合計です。');
    refresh()
  }
  function speed(){u.rate=u.rate===4?1:u.rate*2;u.paused=false;refresh()}
  function pause(){u.paused=!u.paused;refresh()}
  for(let [id,fn] of Object.entries({pause,rate:speed,help:()=>dialog('help'),settings:()=>dialog('settings'),book:()=>dialog('memories'),goal:()=>dialog('goal'),trails:toggleTrail,fit,region:fit,in:()=>zoom(1.25),out:()=>zoom(.8),titleSound:toggle,showUI:()=>act('clean')})){
    $(id).onclick=fn;
    if(sprites[id])$(id).innerHTML=icon(id)+({book:'<span class="wide">思い出帳</span>',trails:'<span class="wide">ふみあと</span>'}[id]||'')
  }
  $('showUI').innerHTML=icon('fit')+' 戻る';

  function lookup(x,y){
    const {x:a,y:b}=View.local(x,y),tool=u.tool;
    let best=Infinity,n=null,person=null;
    if(!tool){
      for(let p of g.s.people){
        const v=g.pos(p),d=hypot(v.x-a,(v.y-12-b)*.73);
        if(d<=max(11,12/u.cam.z)&&d<best){person=p.id;best=d}
      }
      if(person!=null)return {person,n}
    }
    if(!tool&&u.vision?.kind&&abs(a-X(u.vision.n))<=53&&abs(b-Y(u.vision.n)+39)<44)return {n:u.vision.n,person,dream:true};
    const onlyRoad=['road','lift','bridge'].includes(tool);
    for(let e of edges){
      if(onlyRoad?e.type!==tool:e.type==='walk'||tool&&tool!=='remove'||!g.s.roads[e.id]&&!(e.type==='road'&&!tool&&g.s.traffic[e.id]?.total))continue;
      const p=View.center(e.id);
      let dx=abs(p.x-a),dy=abs(p.y-b);
      if(!onlyRoad&&g.s.roads[e.id]&&e.type==='road')dx=abs(p.x-a+(p.y-b)*Town.slope(e)*.47);
      let rx=e.type==='bridge'?(X(e.b)-X(e.a))*.5:onlyRoad?44:tool?19:18;
      let ry=e.type==='bridge'?(onlyRoad?35:17):e.type==='road'?45:87;
      if(dx<=rx&&dy<=ry&&dx/rx+dy/ry<best){n=e.id;best=dx/rx+dy/ry}
    }
    if(n==null&&!onlyRoad)for(let i of cells){
      if(!tool&&!g.kind(i))continue;
      if(abs(X(i)-a)<=(tool?57:47)&&b>=Y(i)-(tool?88:75)&&b<Y(i)+8){n=i;break}
    }
    return {person,n}
  }
  function updateHover(){
    const tip=$('tip');tip.hidden=true;
    if(!g)return;
    u.hover=null;u.overPerson=null;
    if(drag||!mouse||modal||u.clean||g.s.market)return;
    let {x,y}=mouse,{person,n,dream}=lookup(x,y);
    u.hover=n;u.overPerson=person;
    world.style.cursor=u.tool?'crosshair':person!=null||n!=null?'pointer':'grab';
    let msg='';
    if(u.tool){
      const k=u.tool,why=g.can(k,n);
      if(why)msg=why;
      else if(k==='remove')msg=name(paths[n]?.type||g.kind(n))+'を取り外す';
      else if(paths[n])msg=name(k)+'を架ける　・　'+(g.s.traffic[n]?.total||0)+' 回通行';
      else{
        const pairs=View.potential(g,n,k);
        msg=name(k)+'を建てる'+(pairs.length?'\n'+[...new Set(pairs.map(a=>a.title))].join('、')+'と名物の予感':'')
      }
    }else if(dream)msg=name(u.vision.kind)+'を選ぶ';
    else if(person!=null)msg=names[person]+'の目線をのぞく';
    else if(paths[n])msg=(g.s.roads[n]?name(paths[n].type):'ふみあと ・ 階段を架ける')+'　'+(g.s.traffic[n]?.total||0)+' 回';
    else if(n!=null&&g.kind(n))msg=name(g.kind(n))+'を調べる';
    if(msg){
      if(tip.textContent!==msg)tip.textContent=msg;
      tip.style.left=max(8,x+(x>innerWidth-322?-284:51))+'px';
      tip.style.top=min(innerHeight-78,max(y-55,12))+'px';
      tip.style.color=u.tool&&g.can(u.tool,n)?'#ffc4a6':'#fff0bf';tip.hidden=false
    }
  }
  function click(x,y){
    if(u.clean||g.s.market)return;
    let {n,person,dream}=lookup(x,y);
    if(dream){act('dream');return}
    if(u.tool){
      let reason=g.can(u.tool,n);
      if(reason){Bard.play('error');notify(reason);return}
      if(g.build(u.tool,n,false,u.dreamer)){
        if(u.dreamer!=null)notify(names[u.dreamer]+'に、'+name(u.tool)+'ができたことを伝えました。',n);
        u.sketch=null;u.dreamer=null;
        if(!paths[n]&&u.tool!=='remove'&&g.s.intro===2)g.s.intro=3;
        refresh();save()
      }
    }else if(person!=null)see(person);
    else if(n!=null)inspect(n);
    else selectTool(null)
  }
  world.oncontextmenu=e=>e.preventDefault();
  world.onpointerdown=e=>{
    if(!g||modal)return;
    if(e.button===2){selectTool(null);return}
    drag={x:e.clientX,y:e.clientY,cx:u.cam.x,cy:u.cam.y,move:false};
    world.setPointerCapture(e.pointerId);updateHover()
  };
  world.onpointermove=e=>{
    if(!g||modal)return;
    let x=e.clientX,y=e.clientY;mouse={x,y};
    if(drag){
      if(hypot(x-drag.x,y-drag.y)>5)drag.move=true;
      if(drag.move){
        manual();u.cam.x=drag.cx-(x-drag.x)/u.cam.z;u.cam.y=drag.cy-(y-drag.y)/u.cam.z;
        world.style.cursor='grabbing';bounds()
      }
    }else updateHover()
  };
  world.onpointerup=e=>{
    if(!drag)return;
    const m=drag.move;drag=null;
    if(!m)click(e.clientX,e.clientY);updateHover()
  };
  world.onpointercancel=()=>drag=null;
  world.onpointerleave=()=>{mouse=null;updateHover()};
  world.addEventListener('wheel',e=>{if(!g||modal)return;e.preventDefault();zoom(e.deltaY>0?.86:1/.86,e.clientX,e.clientY)},{passive:false});
  function mapJump(e){
    let b=mini.getBoundingClientRect();
    manual();u.cam.z=max(u.cam.z,zoomDefault());
    u.cam.x=((e.clientX-b.x)/b.width*156-6)*1640/156;
    u.cam.y=((e.clientY-b.y)/b.height*85-71)*1640/156;
    bounds()
  }
  mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);mapJump(e)};
  mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))mapJump(e)};
  addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(modal){if(k==='escape')dialog('');return}
    if(!g)return;
    if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();undo()}return}
    if(k===' '||k==='tab'||k.startsWith('arrow'))e.preventDefault();
    keys[k]=true;
    if(e.repeat)return;
    if(k==='escape'){if(u.clean)act('clean');else{selectTool(null);u.trails=false;u.network=false}}
    if(k==='tab')act('clean');
    if(k===' ')pause();
    if(k==='f')speed();
    if(k==='m')fit();
    if(g.s.market||u.clean)return;
    if(k==='b')dialog('memories');
    if(k==='h')dialog('help');
    if(k==='t')toggleTrail();
    if(/^[1-9]$/.test(k))selectTool(tools[+k-1])
  });
  addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
  addEventListener('blur',()=>{keys={};drag=null;if(g)save()});
  addEventListener('resize',()=>{if(g)bounds()});
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)save()});
  function animate(dt){
    let s=g.s,a=u.cam,m=s.market;
    let dx=+(keys.arrowright||keys.d||0)-(keys.arrowleft||keys.a||0);
    let dy=+(keys.arrowdown||keys.s||0)-(keys.arrowup||keys.w||0);
    if(dx||dy){manual();a.x+=dx*dt*540/a.z;a.y+=dy*dt*540/a.z;bounds()}
    function glide(x,y,z,k){
      a.x+=(x-a.x)*k;a.y+=(y-a.y)*k;a.z+=(z-a.z)*k;bounds()
    }
    if(u.follow){
      let p=s.people.find(p=>p.id===u.person),v=u.vision,n=v.n,{x,y}=g.pos(p);
      let k=min(1,dt*5.4),z=min(zoomDefault()*1.21,(innerWidth-380)/(abs(X(n)-x)+160),(innerHeight-224)/(abs(Y(n)-y)+160));
      z=max(zoomAll()*1.15,z);
      glide((x+X(n))*.5-148/z,(y+Y(n))*.5-22,z,k)
    }
    if(m&&u.panMarket){
      const z=m.show?min(innerWidth/525,innerHeight/315):zoomAll()*1.04;
      glide(m.show?X(peak):754,m.show?Y(peak)-26:-330,z,min(1,dt*(m.show?1.44:1.95)))
    }
    if(u.network&&(u.reachTime-=dt)<0)u.network=false;
    if(!u.paused&&!modal){
      let d=dt*u.rate;u.time+=d;
      while(d>.00001){let h=min(d,.066);g.tick(h);d-=h}
      for(let f of u.fx)f.a+=dt;
      u.fx=u.fx.filter(f=>f.a<f.len);
      if(m?.show&&u.time-lastFire>1.08){
        let k=floor(u.time*5);lastFire=u.time;
        u.fx.push({x:X(peak)+sin(k*2)*184,y:Y(peak)-115+23*sin(k),type:'firework',a:0,len:1.42,k});Bard.play('firework',sin(k)*.65)
      }
      if(u.time-lastSfx>2.9){
        lastSfx=u.time;
        if(s.people.some(p=>p.action==='work'&&p.goods==='forge'&&abs(X(p.n)-a.x)<innerWidth/a.z/2&&abs(Y(p.n)-a.y)<innerHeight/a.z/2))Bard.play('hammer');
        else if(a.y>-175&&floor(u.time)%4===0)Bard.play('wave')
      }
    }
    Bard.scene(View.light(s)[0],!!m,u.paused||!!modal)
  }
  function loop(now){
    const dt=last?min((now-last)/1000,.15):.016;last=now;
    if(g){
      animate(dt);
      View.render(g,u);
      if(now-lastUI>160){lastUI=now;refresh();updateHover()}
      if(now-lastSave>5000)save()
    }else View.title(now/1000);
    requestAnimationFrame(loop)
  }
  belt();title();requestAnimationFrame(loop)
})();
