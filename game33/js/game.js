(() => {
  'use strict';
  const {spells,stages,names,beasts,laws,board,walk,score}=Starlit;
  const {rune,burst}=Paint;
  const $=id=>document.getElementById(id);
  const game=$('game'),canvas=$('field'),screen=$('screen'),veil=$('veil'),bar=$('toolbar');
  const saveKey='opw33.starRoad.v1';
  let data={current:0,started:false,records:[],mute:false,fast:false,drafts:[],ending:false},persistent=true;
  try{
    const v=JSON.parse(localStorage.getItem(saveKey));
    if(v && stages[v.current] && Array.isArray(v.records)&&Array.isArray(v.drafts))Object.assign(data,v);
  }catch{persistent=false}
  const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{persistent=false}};
  const s={mode:'title',pointer:{x:0,y:0},hover:-1,drag:false};
  let scale=1,elapsed=0,stamp=0,lastHit=-1,toastTimer,tooltipTimer;
  const fit=()=>{
    scale=Math.min(innerWidth/1440,innerHeight/810);
    game.style.transform='scale('+scale+') translate(-50%, -50%)';
  };
  fit();window.addEventListener('resize',fit);
  const art=name=>$('scenery').style.backgroundImage='url("art/'+name+'.png")';
  const glyph={
    sound:'M3 9h4l5-5v16l-5-5H3Z M16 8q4 4 0 8 M19 5q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3Z M16 9l6 6m0-6-6 6',
    menu:'M3 5h18M3 12h18M3 19h18',
    book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5Q16 3 12 6v14',
    back:'M9 5 3 11l6 6 M4 11h10q7 0 7 5t-7 5',
    clear:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
    close:'M5 5 19 19 M19 5 5 19',
    fast:'M3 5 12 12 3 19Z M12 5 21 12 12 19Z',
    pause:'M8 4v16 M16 4v16',
    atlas:'m4 6 7 6 7-8 2 14-9-6-7 8Z M2 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M9 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    arrow:'M3 12h17 M13 5l7 7-7 7'
  };
  const icon=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyph[key]+'"/></svg>';
  const crest='<div class="crest"><svg viewBox="-50 -45 100 90" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 -35 A35 35 0 1 0 35 4 A30 30 0 1 1 12 -35 M-20 27L0 42 20 27M-41 5H-50 M41 5H50"/><path fill="currentColor" d="M8 -28 12 -10 25 -6 12 -2 8 15 4 -2 -9 -6 4 -10ZM30 -28 32 -23 37 -21 32 -19 30 -14 28 -19 23 -21 28 -23Z"/></svg></div>';
  const btn=(command,text,kind='plain',symbol='',disabled=false)=>'<button class="'+kind+'" data-do="'+command+'" '+(disabled?'disabled':'')+'>'+(symbol?icon(symbol):'')+text+'</button>';
  const ctrl=(key,title,command=key,extra='')=>'<button data-do="'+command+'" title="'+title+'" aria-label="'+title+'" class="ctrl '+extra+'">'+icon(key)+'</button>';
  const action=(key,text,disabled=false)=>btn(key,text,'action','',disabled);
  const num=i=>String(i+1).padStart(2,'0');
  const stars=(r=0)=>'<span class="gemLine">'+[1,2,4].map(m=>'<span class="'+(m&r?'':'darkStar')+'">✦</span>').join('')+'</span>';
  const countStars=()=>data.records.reduce((sum,r)=>sum+[1,2,4].filter(m=>m&r?.stars).length,0);
  function toolbar(){
    bar.innerHTML=(s.mode==='plan'?ctrl('book','魔法手帳'): '')+ctrl(data.mute?'mute':'sound',data.mute?'音を出す':'消音','mute')+
      (s.mode==='plan'?ctrl('menu','メニュー'):s.mode==='battle'?ctrl('pause','一時停止','menu'):'');
  }
  function toast(text){
    clearTimeout(toastTimer);$('notice').textContent=text;$('notice').classList.add('on');
    toastTimer=setTimeout(()=>$('notice').classList.remove('on'),1700);
  }
  function hideTip(){
    clearTimeout(tooltipTimer);
    if(s.mode==='plan'&&$('message')&&s.score)$('message').textContent=guidance();
  }
  function dismiss(){
    veil.hidden=true;veil.innerHTML='';hideTip();
    $('notice').classList.remove('on');s.drag=false;s.hover=-1;canvas.style.cursor='default';
  }
  function title(){
    dismiss();s.mode='title';s.battle=null;s.stage=null;
    art('title');Music.scene('title');toolbar();
    screen.innerHTML='<section class="home full arrive"><div class="front">'+crest+
      '<h1><i>帰</i>り道<span>の</span>魔法使い</h1><div class="divider kicker">THE STARWEAVER’S RETURN</div>'+
      '<p>行きに描いたひと筋の道が、<br>帰りには、魔法の旋律になる。</p>'+
      btn('start',data.started?'つづきから':'旅をはじめる','action start')+
      '<div class="row">'+(data.started?btn('atlas','星図をひらく','plain','atlas'):'')+btn('book','遊び方','plain','book')+'</div></div>'+
      '<div class="signature">ONE PROMPT WORLDS　/　33</div></section>';
  }
  function panel(kicker,title,body){
    s.drag=false;s.hover=-1;hideTip();veil.hidden=false;
    veil.innerHTML='<section class="panel">'+ctrl('close','閉じる','close','close')+'<div class="kicker">'+kicker+'</div><h2>'+title+'</h2>'+body+'</section>';
  }
  function manual(){
    const i=s.stage?.index??data.current,reverse=stages[i].rule==='reverse';
    const ids=reverse?[0,2,1,0]:[0,1,2,0];
    const unlocked=i===0?2:i===1?3:i===2?4:i<10?5:6;
    const contents=spells.slice(0,unlocked).map(({name,color,desc},id)=>{
      if(!i&&!id)desc='水撃で8。次が雷なら感電。';
      if(reverse&&id<3)desc=['8の水撃。雷のあとなら32。','10の雷撃。炎のあとなら34。','12の火球。雫のあとなら36。'][id];
      return '<div class="row"><b class="row" style="color:'+color+'">'+rune(id)+name+'</b><span>'+desc+'</span></div>';
    }).join('');
    panel('GRIMOIRE','魔法手帳','<div class="manual"><p>入口から右の星へ、線でつながる魔法陣をドラッグかクリックでたどる。<br>星を取ると自動で引き返し、<b class="gold">逆順に発動</b>。帰り着くまでに守護者のHPを削りきろう。</p>'+
      '<p>通った陣を押せばそこまで戻る。右クリックで一手戻る。譜面は左から発動。</p>'+
      '<div class="defs">'+contents+'</div>'+
      '<div class="combo">'+(reverse?'逆の空':'帰りの共鳴')+'　'+ids.slice(0,i?4:2).map(id=>'<span class="row" style="color:'+spells[id].color+'">'+rune(id)+spells[id].name+'</span>').join(' → ')+'　＋24</div>'+
      (i>=3?'<p>増幅と反響は属性の流れを保つ。反響の元は、守護者の特性が働く前の一撃。</p>':'')+
      (i>=5?'<p>星筆で譜面の音符をひとつ変更。押すたび'+(i>=10?'雫 → 増幅 → 元の色と切り替わる。':'雫と元の色が切り替わる。')+'</p>':'')+
      (i>=7?'<p>共鳴が2回続くごとに、星降りでさらに40ダメージ。</p>':'')+
      (i>0?'<p>余った枠の「＋」は残光。最後にまとめて当たる。予想威力には計算済み。</p>':'')+
      '<p class="gold">✦ 小星の陣を通る、追加目標の威力に届く。達成すると帰還時に星が増える。</p></div>');
  }
  // 各地でいちばん強かった譜面を、実際に引いた線の形の星座として残す。
  function constellation(stage,record){
    if(!record?.path)return '<div class="constellation blank">✧</div>';
    const map=board(stage);
    const dots=record.path.map(k=>map.nodes[k]).filter(Boolean);
    const points=dots.map(n=>[Math.round(n.x/9),Math.round((n.y-180)/10)]);
    const line=points.map(p=>p.join(',')).join(' ');
    const gems=points.map(([x,y],j)=>{
      const tint=spells[record.song?.[dots.length-j-2]]?.color||'#fff5bf';
      return '<circle cx="'+x+'" cy="'+y+'" r="3.1" fill="'+tint+'" stroke="#eef5ff" stroke-width=".7"/>';
    }).join('');
    return '<svg class="constellation" viewBox="0 0 156 46"><polyline fill="none" stroke="#e8ce90" stroke-width="1.3" points="'+line+'"/>'+gems+'</svg>';
  }
  function atlas(){
    const tiles=stages.map((v,i)=>{
      const open=i===0||data.records[i-1]?.stars,here=data.current===i;
      const r=data.records[i];
      return btn('stage'+i,'<span class="land"><small>'+num(i)+'</small> '+(open?v.name:'？？？')+'</span>'+constellation(v,r)+'<span class="scorecard">'+stars(r?.stars)+(r?'最高 '+r.high:'')+'</span>',here?'here':'','',!open);
    }).join('');
    panel('ATLAS OF STARS','集めた星　'+countStars()+' / 45','<p>いちばん強い道が星座になる。星は何度かに分けても集められるよ。</p><div class="atlas">'+tiles+'</div>'+
      '<p class="gold">✦ 帰還　　✦ 小星を通って帰還　　✦ 目標威力で帰還</p>'+
      (data.records[14]?action('ending','結末をもう一度'):''));
  }
  function menu(){
    panel('THE STARWEAVER’S RETURN',s.battle?'ひと休み':'旅の記録','<div class="menu">'+btn('close',s.battle?'戦闘を再開':'探索に戻る')+(s.battle?btn('retry','この道を引き直す'):btn('book','魔法手帳','plain','book'))+btn('atlas','星図　'+countStars()+' / 45','plain','atlas')+btn('title','タイトルへ')+'</div><p style="margin-top:19px;color:#c4d6ed">'+(persistent?'旅の記録は自動で保存されます':'この環境ではページを閉じると記録が消えます')+'</p>');
  }
  function tip(k){
    if(s.mode!=='plan'||s.drag||!veil.hidden||k<0)return;
    const n=s.map.nodes[k],e=s.score.events.find(e=>e.k===k),id=e?.id??n.id;
    const a=spells[id],box=$('message');
    let desc=a?.desc;
    if(s.stage.index===0&&id===0)desc='水撃で8。次が雷なら感電するよ。';
    if(s.stage.rule==='reverse'&&id>=0&&id<3)desc=['雷のあとなら32','炎のあとなら34','雫のあとなら36'][id];
    let line=k===0?'入口まで道を戻す':id<0?'星の秘宝までつないだら、右下から帰ろう。':
      '<b style="color:'+a.color+'">'+a.name+'</b>'+desc+(s.stage.shard===k?'<br><span class="gold">✦ 小星を連れて帰れる</span>':'');
    if(e)line='<b style="color:'+a.color+'">'+a.name+'</b>'+desc+'<br><span class="gold">帰りの'+e.order+'番目　'+describe(e)+(s.stage.shard===k?'　✦ 小星':'')+'</span>';
    box.innerHTML=line;
  }
  const describe=e=>{
    if(e.id===3)return '次の一撃 ×'+e.boost;
    if(e.repeat&&e.element===-1)return '反響する一撃なし';
    if(!e.power)return '防がれた';
    return (e.repeat?'反響・'+spells[e.element].name:e.combo||spells[e.id].name)+(e.boost>1?' ×'+e.boost:'')+'　'+e.power+(e.meteor?' ＋ 星降り 40':'');
  };
  function enter(i,restore=true){
    dismiss();
    const stage=stages[i],map=board(stage);
    const draft=restore&&data.drafts[i];
    let path=[0],ink=null;
    if(draft?.path){
      for(const k of draft.path.slice(1)){
        const step=walk(map,stage,path,k);
        if(!Array.isArray(step))break;
        path=step;
      }
      if(draft.ink && path.includes(draft.ink.k) && map.nodes[draft.ink.k].id>=0)ink=draft.ink;
    }
    Object.assign(s,{mode:'plan',stage,map,path,ink,person:null,battle:null});
    data.current=i;data.started=true;data.ending=false;
    art(['lake','bell','sky'][stage.chapter]);Music.scene('plan',stage.chapter);toolbar();
    screen.innerHTML='<div class="topshade"></div><div class="mapLabel"><span class="seal">'+num(i)+'</span><div><small>'+names[stage.chapter]+'</small><h2>'+stage.name+'</h2></div></div>'+
      '<div class="catLine"><div class="portrait"></div><p id="message"></p></div>'+
      '<div class="foe"><div class="row"><b>'+beasts[stage.beast]+'</b><em id="health"></em></div><div class="hp"><i id="bar"></i></div><div class="law">'+(laws[stage.rule]||'帰り道で守護者を倒そう')+'</div></div><div class="ribbon" id="ribbon"></div>';
    refresh();health(stage.hp);
    if(!persistent)toast('このブラウザでは記録を保存できません');
  }
  function health(n){
    $('health').textContent='HP '+Math.max(0,n)+' / '+s.stage.hp;
    $('bar').style.width=100*Math.max(0,n)/s.stage.hp+'%';
    if(n<=0&&s.mode==='battle'){
      const msg=document.querySelector('.law');
      msg.textContent='撃破　✦　残りの魔法は星へ';
      msg.style.color='#ffe49c';
    }
  }
  function guidance(){
    const {stage,path,score:r,map}=s,n=path.length-1,done=path.at(-1)===map.goal.k;
    if(done)return r.total>=stage.hp?'星に届いた！　右下のボタンで、帰りの魔法を奏でよう。':'守護者のHPまであと '+(stage.hp-r.total)+'。通った陣を押すと、そこから描き直せるよ。';
    if(!r.free&&!map.nodes[path.at(-1)].links.includes(map.goal.k))return '枠を使い切ったね。通った陣を押して、少し戻ってみよう。';
    if(stage.index===0){
      if(!n)return '落ちた星を迎えに行こう。右の星まで陣をドラッグかクリックでつないでね。';
      if(n===1)return '帰りは逆順。陣をつなぐと、譜面の左に音が増えるよ。';
      if(r.events.some(e=>e.combo))return '感電！　帰りに雫から雷へつながる。星まで進もう。';
    }
    return stage.hint;
  }
  function refresh(added=false){
    const {stage,path,map,ink,battle:b}=s,i=stage.index;
    const reached=path.at(-1)===map.goal.k;
    if(!b){
      s.score=score(stage,map,path,ink);
      data.drafts[i]={path,ink};save();$('message').textContent=guidance();
    }
    const r=s.score,ok=r.total>=stage.hp;
    const notes=Array.from({length:stage.limit},(_,j)=>{
      const e=r.events[j];
      if(!e)return '<div class="note"><i class="empty">'+(i?(stage.rule==='rush'?'+30':'+6'):'·')+'</i><span>　</span></div>';
      const change=!b&&i>=5;
      const amount=e.id===3?'×'+e.boost:e.power+(e.meteor?'✦':'');
      const style='note round '+(e.combo||e.meteor||e.boost>1?'hot ':'')+(e.k===ink?.k?'ink ':'')+(added&&!j?'in ':'')+(b?.step===j?'active ':b?.step>j?'done ':'');
      const tag=change?'button':'div';
      return '<'+tag+' class="'+style+'" data-note="'+e.k+'" style="--tone:'+spells[e.id].color+'" '+(change?'aria-label="'+(j+1)+'番目の'+spells[e.id].name+'を書き換え" data-do="ink'+e.k+'"':'')+'><i>'+rune(e.id)+'</i><span>'+amount+'</span></'+tag+'>';
    }).join('');
    const badge=(got,text)=>'<span class="'+(got?'gold':'')+'">'+(got?'✦ ':'✧ ')+text+'</span>';
    const status=badge(path.includes(stage.shard),'小星')+'　 '+badge(ok&&r.total>=stage.par,'追加目標 '+stage.par);
    const caption=b?'帰り道　'+(b.step<0?'覚醒':Math.min(b.step+1,r.events.length)+' / '+r.events.length):'行きの道';
    const trail='<div class="trail"><div class="infoLine"><h3>'+caption+'</h3>'+(b?'':'<strong>'+r.events.length+' / '+stage.limit+'</strong>')+'</div><div class="row">'+
      (b?btn('menu','停止','plain','pause')+btn('speed',data.fast?'2 倍速':'1 倍速','plain','fast'):btn('undo','一手戻る','plain','back',path.length<2)+btn('clear','消す','plain','clear',path.length<2))+'</div></div>';
    const left=b?'<span>発動中　</span>':'<span>発動順　</span>';
    const desc=b?'余った光 ＋'+r.bonus:i>=5?'星筆　音符を押して変更':'';
    $('ribbon').innerHTML=trail+'<div class="track"><div class="infoLine"><h3>帰りの魔法　'+left+'→</h3><span class="gold">'+desc+'</span><span>'+status+'</span></div><div class="noteRow">'+notes+'</div></div>'+
      '<div class="commit"><div class="power '+(ok?'ready':'')+'">'+(b?'累計威力':'予想威力')+'<strong id="power">'+(b?b.dealt:r.total)+'</strong> / '+stage.hp+'</div>'+
      (b?'<h3 style="margin-top:19px">自動で帰還中</h3>':action('take',reached?'星を持ち帰る':'星までつなぐ',!reached))+'</div>';
  }
  function modify(k,dragging=false){
    const {map,stage,path}=s,n=map.nodes[k];
    if(!n||path.at(-1)===k)return;
    if(dragging&&path.includes(k)&&path.at(-2)!==k)return;
    const p=walk(map,stage,path,k);
    if(!Array.isArray(p)){
      if(!dragging){Music.play('invalid');toast(p)}
      return;
    }
    $('notice').classList.remove('on');hideTip();s.path=p;
    if(s.ink&&!p.includes(s.ink.k))s.ink=null;
    const add=p.length>path.length,finish=n===map.goal;
    if(add)burst(n,finish?'#ffd173':spells[n.id].color,finish?30:15,finish?89:59);
    Music.play(!add?'undo':finish?'ready':'link',Math.max(n.id,0));
    refresh(add&&!finish);
  }
  function rewrite(k){
    if(s.mode!=='plan'||s.stage.index<5||!s.path.includes(k))return;
    const ids=[null,0,...(s.stage.index>=10?[3]:[])].filter(id=>id!==s.map.nodes[k].id);
    const now=s.ink?.k===k?s.ink.id:null;
    if(ids.length===1){toast('元から雫の音だよ。別の音を選ぼう');return}
    const id=ids[(ids.indexOf(now)+1)%ids.length];
    s.ink=id==null?null:{id,k};
    burst(s.map.nodes[k],spells[id??s.map.nodes[k].id].color,22,71);
    Music.play('link',id??s.map.nodes[k].id);hideTip();refresh();
  }
  function begin(){
    if(s.mode!=='plan'||s.path.at(-1)!==s.map.goal.k)return;
    dismiss();s.mode='battle';
    const b=s.battle={step:-1,elapsed:0,t:0,speed:data.fast?2:1,impact:0,finish:0,dealt:0,won:s.score.total>=s.stage.hp,bonus:s.score.bonus};
    b.from=b.to=s.map.goal;s.person=s.map.goal;
    Music.scene('battle',s.stage.chapter);Music.play('awaken');
    $('message').textContent='秘宝が輝いた。来た道を逆にたどろう！';
    burst({...s.map.goal,y:s.map.goal.y-60},'#ffbd57',55,162);
    refresh();toolbar();
  }
  function nextBeat(b){
    b.step++;b.t=0;b.hit=false;b.fallen=false;
    b.from=b.to;
    b.ev=s.score.events[b.step];
    const e=b.ev;
    b.to=e?s.map.nodes[e.k]:s.map.start;
    if(e){
      b.strength=e.meteor||e.power>=60?2:e.combo||e.repeat?1:0;
      Music.play('cast',e.id,b.strength);
      $('message').innerHTML='<b style="color:'+spells[e.id].color+'">'+e.order+'　'+spells[e.id].name+'</b>　'+describe(e);
      burst(b.to,spells[e.id].color,12,57);
    }else $('message').textContent=b.bonus?'余った光を束ねて、最後の一撃！':'入口へ！';
    refresh();
  }
  function damage(b,val){
    if(b.dealt<s.stage.hp && b.dealt+val>=s.stage.hp){
      b.defeated=elapsed;Music.play('break');
      if(b.enemy)burst(b.enemy,'#ffdb87',55,175);
    }
    b.dealt+=val;
    health(s.stage.hp-b.dealt);$('power').textContent=b.dealt;
  }
  function fight(dt){
    const b=s.battle;
    dt*=b.speed;b.elapsed+=dt;b.impact=Math.max(0,b.impact-dt*4.1);
    if(b.finish){
      b.finish+=dt;
      if(b.finish>1.12)result(b);
      return;
    }
    if(b.step===-1){
      if(b.elapsed>1.21)nextBeat(b);
      return;
    }
    const e=b.ev;
    b.t+=dt/(e?(e.meteor||e.power>=60?1.17:e.combo?1.01:e.id===3?.71:.86):.68);
    if(b.t>=.52&&!b.hit){
      b.hit=true;
      if(e){
        damage(b,e.power);
        if(e.power>0){
          b.impact=[.27,.56,1][b.strength];Music.play('hit',e.id,b.strength);
        }else if(e.id!==3)Music.play('invalid');
      }else if(b.bonus){
        damage(b,b.bonus);Music.play('hit',5,1);b.impact=.45;
        burst(b.enemy,'#ffe39a',32,107);
      }
    }
    if(e?.meteor&&b.t>=.78&&!b.fallen){
      b.fallen=true;damage(b,e.meteor);Music.play('hit',5,2);b.impact=.85;
    }
    if(b.t>=1){
      if(e)nextBeat(b);
      else{
        b.finish=.001;b.t=1;
        if(b.won){burst(b.enemy,'#ffda7b',82,181)}
        else Music.play('lose');
      }
    }
  }
  const gifts=[
    ['新しい魔法　炎','雷のあとの炎、炎のあとの雫。次の道からは、余った枠も最後の一撃になるよ。'],
    ['新しい魔法　増幅','次の一撃の威力を倍にする。共鳴の途中にも挟めるよ。'],
    ['新しい魔法　反響','ひとつ前の攻撃をもう一度。強い音のあとに置いてみよう。'],
    ['ノアの足あと','次は湖底の主。守護者のHPの下に、特別な力が表示されるよ。'],
    ['星筆を手に入れた','下の譜面の音符を押すと、ひとつだけ雫に変えられる。押し直すと元通り。'],
    ['時計塔の砂時計','時計の針が進んでいく。次は余った魔法の枠に、特別な光がたまるよ。'],
    ['新しい力　星降り','共鳴が2回続くごとに流星が降り注ぐ。増幅と反響は途中に挟んでも大丈夫。'],
    ['ノアの羽根','あったかい羽根だね。あれ、鏡の向こうからは音が返ってこない……。'],
    ['十三番目の音','ねえ、ひとつ多く鐘が鳴ったよ。次は発動する番号に注目しよう。'],
    ['星筆が成長した','音符を押すたび、雫・増幅・元の色に切り替わる。次の庭には、どの属性とも響き合う月の陣が待っているよ。'],
    ['ノアのひげ','星の実が落ちてきたよ。……ねえ、このしっぽ、ほのかに光ってない？'],
    ['雲の切符','時計塔の砂が空にも舞ってる。帰りの足音を軽くしてみようか。'],
    ['鏡のかけら','見て、空がひっくり返った！　次の共鳴の順番は、手帳にも写しておくね。'],
    ['十五番目の星','最後の星から、ぼくたちを呼ぶ声がする。さあ、迎えに行こう。'],
    ['星をつなぐ魔法','星が、ひとつずつ歌いはじめた。ぼくたちが歩いてきた道の、あの音だよ。']
  ];
  function result(b){
    s.mode='result';bar.innerHTML='';
    const {stage:v,path,score:r}=s,i=v.index;
    const mask=1|(path.includes(v.shard)?2:0)|(r.total>=v.par?4:0),old=data.records[i];
    if(b.won){
      const song=r.events.map(e=>e.id);
      const best=old?.high>r.total?old:{high:r.total,path:[...path],song};
      data.records[i]={...best,stars:(old?.stars||0)|mask};
      if(i===14)data.song=song;
      if(stages[i+1])data.current=i+1;
      else data.ending=true;
      save();Music.scene('win',v.chapter);Music.play(old?'win':'grow');
    }else Music.scene('plan',v.chapter);
    const medals='<div class="trophies">'+['秘宝と帰還','小星を通る','威力 '+v.par+' 以上'].map((title,j)=>'<div class="'+(mask&1<<j?'gold':'darkStar')+'">'+rune(6)+title+'</div>').join('')+'</div>';
    const [header,detail]=gifts[i];
    const stats='<div class="record">総威力 <b>'+r.total+'</b>　最大の一撃 <b>'+Math.max(...r.events.map(e=>e.power))+'</b>　共鳴 <b>'+r.events.filter(e=>e.combo).length+' 回</b></div>';
    screen.innerHTML='<div class="results full"><div class="panel"><div class="kicker">'+(b.won?'STAR RECOVERED':'TRY AGAIN')+'</div>'+
      '<h2>'+(b.won?'星を連れて帰った':'あと '+(v.hp-r.total)+' の魔力')+'</h2>'+(b.won?medals:'')+stats+
      '<div class="gift"><div class="portrait"></div><p><strong>'+(b.won?header:'ノアのひとこと')+'</strong>'+(b.won?detail:v.hint+'　前の道はそのまま残っているよ。')+'</p></div>'+
      '<div class="row">'+(b.won?btn('retry','もう一度','plain','clear')+action('next',i===14?'空を見上げる':'次の星へ')+btn('atlas','星図','plain','atlas'):btn('fresh','最初から描く','plain','clear')+action('retry','道を直す'))+'</div></div></div>';
  }
  function ending(){
    dismiss();s.mode='ending';s.battle=null;s.songStart=elapsed+1.3;s.songIndex=-1;art('morning');Music.scene('ending',3);toolbar();
    screen.innerHTML='<div class="ending full arrive"><div class="front"><div class="kicker divider">EPILOGUE</div><h2>ただいま、星の街。</h2>'+
      '<p>屋根の上で杖を振ると、<br>十五の星が、ひとつずつ空へ駆けた。</p>'+
      '<p>「ねえ、ノア。帰り道、覚えてる？」<br>黒猫は答える代わりに、<br>最後の音から、順に歌った。</p>'+
      '<div class="divider kicker">FIN　 ✦　 '+countStars()+' / 45</div><div class="row">'+btn('sing','歌を聴く','plain','sound')+action('title','タイトルへ')+btn('atlas','星図','plain','atlas')+'</div></div></div>';
  }
  function sing(){
    const song=data.song||data.records[14]?.song||[];
    const i=Math.floor((elapsed-s.songStart)/.53);
    if(i>=0 && i<song.length && i>s.songIndex){
      s.songIndex=i;
      const n=song[i],x=736+i*54,y=227-n*29+Math.cos(i)*16;
      Music.play('link',n);burst({x,y},spells[n].color,24,67);
    }
  }
  const commands={
    sing(){s.songStart=elapsed+.1;s.songIndex=-1},
    start:()=>data.ending?ending():enter(data.current),
    close:dismiss,menu,atlas,book:manual,title,take:begin,ending,
    mute(){data.mute=!data.mute;Music.mute(data.mute);toolbar();save()},
    undo(){if(s.mode==='plan'&&s.path.length>1)modify(s.path.at(-2))},
    clear(){if(s.mode==='plan')modify(0)},
    retry(){enter(s.stage.index)},
    fresh(){enter(s.stage.index,false)},
    next(){if(s.stage.index===14)ending();else enter(s.stage.index+1)},
    speed(){data.fast=!data.fast;save();s.battle.speed=data.fast?2:1;refresh()}
  };
  game.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]');
    if(!el){if(e.target===veil)dismiss();return}
    const cmd=el.dataset.do;
    Music.unlock();
    if(cmd.startsWith('ink'))return rewrite(+cmd.slice(3));
    Music.play('click');
    if(cmd.startsWith('stage'))return enter(+cmd.slice(5));
    commands[cmd]?.();
  });
  game.addEventListener('pointerover',e=>{
    const n=e.target.closest('[data-note]');
    if(n&&s.mode==='plan'){
      hideTip();s.hover=+n.dataset.note;
      tooltipTimer=setTimeout(()=>tip(s.hover),180);
    }else if(e.target.closest('button'))Music.play('hover');
  });
  game.addEventListener('pointerout',e=>{
    if(e.target.closest('[data-note]')){hideTip();s.hover=-1}
  });
  const coords=e=>{
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale};
  };
  const at=p=>{
    const dx=(n,x=n.x,y=n.y)=>Math.hypot(p.x-x,p.y-y);
    for(const n of s.map.nodes){
      if(n.id<0?dx(n,n.x,n.y-49)<83:dx(n)<(s.stage.index<2?56:47))return n.k;
    }
    return -1;
  };
  game.addEventListener('pointerdown',()=>Music.unlock(),true);
  canvas.addEventListener('pointerdown',e=>{
    if(s.mode!=='plan'||!veil.hidden)return;
    hideTip();e.preventDefault();
    if(e.button===2){commands.undo();return}
    if(e.button!==0)return;
    s.pointer=coords(e);
    let k=at(s.pointer);
    // 道を描く手を離した後は、主人公を直接つかんでも続きを描ける。
    const tail=s.map.nodes[s.path.at(-1)];
    if(k<0 && tail.id>=0 && Math.hypot(s.pointer.x-tail.x,s.pointer.y-tail.y+62)<45)k=tail.k;
    if(k<0)return;
    canvas.setPointerCapture(e.pointerId);lastHit=k;s.drag=true;
    modify(k);
  });
  canvas.addEventListener('pointermove',e=>{
    if(s.mode!=='plan'||!veil.hidden)return;
    const p=coords(e),k=at(p);
    if(s.drag){
      const from=s.pointer,dx=p.x-from.x,dy=p.y-from.y,steps=Math.ceil(Math.hypot(dx,dy)/15);
      for(let i=1;i<=steps;i++){
        const h=at({x:from.x+i*dx/steps,y:from.y+i*dy/steps});
        if(h!==lastHit&&h>=0)modify(h,true);
        lastHit=h;
      }
    }
    s.pointer=p;
    if(s.hover!==k){
      hideTip();s.hover=k;canvas.style.cursor=k>=0?'pointer':'default';
      if(k>=0&&!s.drag){
        tooltipTimer=setTimeout(()=>tip(k),240);
      }
    }
  });
  function stopDrag(){
    if(s.drag&&s.mode==='plan'){
      if(!s.score.free&&s.path.at(-1)!==s.map.goal.k&&!s.map.nodes[s.path.at(-1)].links.includes(s.map.goal.k))toast('魔法の枠がいっぱい。通った陣を押して戻ろう');
    }
    s.drag=false;lastHit=-1;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,stopDrag);
  canvas.addEventListener('pointerleave',()=>{s.hover=-1;hideTip()});
  window.addEventListener('blur',stopDrag);
  game.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{
    Music.unlock();
    if(e.key==='Escape'){
      if(!veil.hidden)dismiss();
      else if(s.mode==='plan'||s.mode==='battle')menu();
    }else if(!veil.hidden||e.target.closest('button'))return;
    else if(s.mode==='plan'&&(e.key==='Backspace'||e.key.toLowerCase()==='z')){e.preventDefault();commands.undo()}
    else if(e.key==='Enter'&&!e.repeat&&s.mode==='plan')begin();
    else if(e.key===' '&&!e.repeat&&s.mode==='battle')commands.speed();
  });
  function frame(ms){
    const dt=Math.min(.085,(ms-stamp)/1000);stamp=ms;
    if(veil.hidden&&!document.hidden){
      elapsed+=dt;
      if(s.mode==='battle')fight(dt);
      if(s.mode==='ending')sing();
      Paint.render(s,elapsed,dt);
    }
    requestAnimationFrame(frame);
  }
  Music.mute(data.mute);
  Paint.init().then(()=>{
    $('loading').hidden=true;title();requestAnimationFrame(frame);
  }).catch(err=>{$('loading').textContent='星の絵を読み込めませんでした。ページを再読み込みしてください。';console.error(err)});
})();
