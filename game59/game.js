/* 表示と入力。お手本は配達中の状態を変更しない。 */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {names,signs,colors,item,mark,cover,action,parse,speak,tokens,fresh,toggle}=Letters;
const key='opw59.letters.v1', soundKey='opw59.quiet';
let mode='title', run=null, demo=null, anim=null, quiet=false, panel='', saved=true;
let hint=0, focusReturn, timers=[], pending=false, selectedTab=0;
const paths={
  mail:'M2 5H26V23H2ZM3 6L14 15L25 6M3 22L11 13M25 22L17 13',
  sound:'M3 10H8L14 5V23L8 18H3ZM18 10Q22 14 18 18M21 6Q29 14 21 22',
  mute:'M3 10H8L14 5V23L8 18H3ZM18 10L26 18M26 10L18 18',
  hint:'M10 20C10 16 5 15 5 10A9 9 0 1 1 23 10C23 15 18 16 18 20ZM11 24H17M13 27H15',
  menu:'M4 7H24M4 14H24M4 21H24',
  undo:'M9 5L3 11L9 17M4 11H18A6 6 0 1 1 18 23H14',
  close:'M6 6L22 22M6 22L22 6',
  talk:'M13 3Q25 3 26 12Q27 22 14 22L8 26V21Q2 19 2 12T13 3ZM8 13H8.5M14 13H14.5M20 13H20.5',
  play:'M7 4L23 14L7 24Z',
  redo:'M6 5V12H13M6 12A10 10 0 1 1 6 20',
  next:'M2 14H25L16 5M25 14L16 23',
  book:'M14 7Q9 3 2 5V24Q9 22 14 25Q20 22 26 24V5Q19 3 14 7V25',
  home:'M2 13L14 3L26 13M6 10V25H22V10M12 24V16H16V24',
  erase:'M11 6H26V22H11L2 14ZM14 10L22 18M22 10L14 18',
  post:'M3 5H25M3 12H25M14 13V25',
};
const glyphs={
  r:'M4 20L11 5L18 20L24 8M8 14H15M23 22h.5',
  b:'M4 7H14Q25 7 21 16T6 19L15 11M7 12H7.5',
  y:'M6 5L14 13L22 5M14 13V23M5 12L14 21L23 12',
  s:'M3 19Q6 3 14 12T25 8M5 23Q9 13 15 20L21 20M10 5H10.5',
  m:'M6 20L12 5L18 20ZM17 6L23 21M4 10H4.5',
  l:'M5 7H23L14 22ZM4 15H24M14 4V10',
  a:'M4 16L14 5L24 16M7 21L14 14L21 21M14 22H14.5',
  c:'M6 6Q17 12 6 22M22 6Q11 12 22 22M14 6H14.5M14 21H14.5',
  w:'M14 4L23 13L14 22L5 13ZM5 7V21M14 13H14.5',
  g:'M4 5L10 15L16 5L23 15M4 13L10 23L16 13L23 23',
  e:'M5 14A9 9 0 1 0 14 5V14H22M6 6L14 14L8 20'
};
const svg=d=>'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const icon=k=>svg(paths[k]);
const button=(cmd,label,style='btn',ico)=>'<button type="button" class="'+style+'" data-do="'+cmd+'">'+(ico?icon(ico):'')+label+'</button>';
const ico=(cmd,label,sym)=>'<button class="icon" type="button" data-do="'+cmd+'" title="'+label+'" aria-label="'+label+'">'+icon(sym)+'</button>';
const pad=n=>String(n).padStart(2,'0');
const voice=q=>[...q].map(k=>'<span>'+svg(glyphs[k])+names[k]+'</span>').join('');
const stamp=i=>'<div class="seal"><span>配 達 済</span>'+svg(glyphs['rbslyacwmge'[i]]||paths.post)+'<b>POST '+pad(i+1)+'</b></div>';
const now=()=>performance.now()/1000;
const allWords=i=>Stops.slice(0,i+1).map(v=>v.add).join('');
const caption=s=>{$('caption').innerHTML=s};
const show=(id,b)=>{$(id).hidden=!b};
function later(s,f){timers.push(setTimeout(f,1000*s))}
function clear(){timers.forEach(clearTimeout);timers=[];pending=false;anim=null}
function fit(){
  const scale=Math.min(innerWidth/1600,innerHeight/900);
  $('game').style.transform='translate(-50%,-50%) scale('+scale+')';
}
window.addEventListener('resize',fit);fit();
try{
  quiet=localStorage.getItem(soundKey)==='1';
  const r=JSON.parse(localStorage.getItem(key));
  if(r&&Stops[r.i]&&r.state?.birds&&typeof r.phrase==='string'&&Array.isArray(r.history))run=r;
}catch{saved=false}
Sound.set(quiet,false);
function save(){
  try{localStorage.setItem(key,JSON.stringify(run));saved=true}catch{saved=false}
}
function nav(){
  const inGame=mode==='play'&&!demo;
  const studio=inGame&&run.state.free;
  $('nav').innerHTML=(studio?button('sky','空を替える','btn','redo')+button('photo','絵はがきを見る','btn primary','mail'):inGame&&!run.state.done?ico('help','ヒント','hint'):'')+
    ico('sound',quiet?'音を出す':'音を消す',quiet?'mute':'sound')+
    (studio?ico('restore','戻る','undo'):demo?ico('return','お手本を閉じる','close'):mode==='play'?ico('menu','メニュー','menu'):'');
}
function page(id){
  clear();demo=null;mode=id;
  for(const n of ['title','play','ending'])show(n,id===n||(id==='end'&&n==='ending'));
  nav()
}
function title(){
  page('title');
  $('launch').innerHTML=button(run?'resume':'new',run?'つづきから':'はじめる','btn primary','mail')+
    '<div class="under">'+(run?button('confirm','はじめから'):'')+(run?.count?button('album','消印帳','btn','book'):'')+button('guide','遊び方','btn','hint')+'</div>';
}
function freshStop(i,count=0,returnTo=null){
  run={i,count,state:fresh(Stops[i]),history:[],phrase:'',end:false,seen:!Stops[i].scenes.length,returnTo};
  hint=0;save();resume()
}
function resume(){
  if(run.end)return end();
  page('play');
  if(!run.seen)watch(run.i);
  else render();
}
function end(){
  page('end');run.end=true;save();Sound.ring(true);
  $('ending').innerHTML='<section class="paper">'+stamp(11)+'<small>雲の上のことば便</small><h1>はじめての返事</h1><p>次の朝、きみの窓をたたいたのは<br>赤い帽子と、小さな手紙。<br>宛名のところに、きみの名前。</p><div class="row">'+button('studio','絵はがきを作る','btn primary','mail')+button('album','消印帳','btn blue','book')+'</div>'+button('title','タイトルへ','flat','home')+'</section>';
}
function studio(){
  const state=fresh({start:'sml',map:'sar mcb lwy'});
  state.free=true;state.sky=0;
  run={i:11,count:12,state:run.drawing||state,history:[],phrase:'',seen:true,returnTo:run};
  save();resume();
}
function preview(){
  const src=Art.postcard(run.state);
  dialog('photo','きみの絵はがき','<img alt="いまの空の絵はがき" id="postcard">',button('close','描き直す')+button('download','画像を保存','btn blue','mail'));
  $('postcard').src=src;
}
function header(i){
  if(!demo&&run.state.free){
    $('number').textContent='おまけ';
    $('stop').textContent='絵はがきの庭';
    $('aim').textContent='好きな色と並びで、きみだけの一枚を。';return
  }
  $('number').textContent='第 '+pad(i+1)+' 便';
  $('stop').textContent=Stops[i].name;
  $('aim').textContent=demo?'お手本　／　先輩つばめの記憶':Stops[i].aim;
}
function goals(state){
  const p=Art.positions(state);
  $('goals').classList.toggle('sync',state.sync);
  if(state.free){$('goals').innerHTML='';return}
  $('goals').innerHTML=state.isles.map(o=>{
    const ok=state.sync?(state.done||state.hits?.includes(o.s)):o.ink===o.target;
    const info=o.block?cover[o.block.slice(-1)]:o.ink&&!ok?(o.ink===o.target?'合図待ち':'今は'+colors[o.ink]):'';
    return '<div class="goal'+(ok?' ok':'')+'" style="left:'+p[o.s].x+'px;--col:'+Art.palette[o.target]+'"><b></b>'+colors[o.target]+'の'+item[o.d]+(info?'<small>'+info+'</small>':'')+'</div>'
  }).join('')
}
const suggestions=[
  '下の<b>ことば</b>を選んで、風の子に話しかけよう。ひとことからでも大丈夫。',
  '今度は風の子の場所が逆だ。選んだ語は残るよ。もう一度押すと外せる。',
  '島の札を見て、さっきの呼びかけを変えてみよう。',
  '新しい音は赤い点が目印。お手本はいつでも見返せるよ。',
  '雲の下に何かある。まずは、あの子たちの力を借りよう。',
  '今度は<b>名前を二つ</b>並べられるよ。もう一度押すと一語だけ外せる。',
  'いっせいに鳴った島にだけ、チェックがつくよ。',
  '願いの色を、ひと声で。風の子の立ち位置にも注目。',
  '今度は一島ずつで大丈夫。何かが眠っているみたい。',
  '風の子の頭の上に、小さなしるしが残るようになった。',
  'いっせいに響いた島にだけ、チェックがつくよ。',
  'きみの声を、みんなが待っている。'
];
function render(){
  header(run.i);nav();$('bubble').innerHTML='';
  goals(run.state);show('cinema',false);
  show('desk',!run.state.done);show('reward',run.state.done);
  if(run.state.done)return reward();
  if(run.history.length){
    const prev=run.history.at(-1);
    caption(observation(speak(prev.state,prev.phrase),prev.state))
  }else caption(run.state.free?'風の子に話して、島を自由に染めよう。三人を集めると、どんな色になるかな？':suggestions[run.i]);
  $('toolbar').innerHTML=button('examples','お手本','replay','book')+ico('undo','ひとつ前に戻す','undo')+
  '<div id="phrase"></div>'+ico('erase','文を消す','erase')+'<button id="speak" class="btn primary" data-do="send">'+icon('talk')+'話す</button>';
  $('words').innerHTML=[...allWords(run.i)].map((k,index)=>'<button aria-label="'+names[k]+'" data-word="'+k+'" class="'+(Stops[run.i].add.includes(k)&&run.i?'new':'')+'"><small>'+('1234567890-'[index])+'</small>'+svg(glyphs[k])+names[k]+'</button>').join('');
  sentence()
}
function sentence(){
  const q=run.phrase;
  $('phrase').innerHTML=q?[...q].map(k=>'<button data-word="'+k+'" title="この音を外す">'+names[k]+'</button>').join(''):'ことばを選ぼう';
  for(const el of $('words').children)el.setAttribute('aria-pressed',q.includes(el.dataset.word));
  $('speak').disabled=!q||pending;
  document.querySelector('[data-do="undo"]').disabled=!run.history.length;
  document.querySelector('[data-do="erase"]').disabled=!q;
}
function choose(k){
  if(!allWords(run.i).includes(k))return;
  run.phrase=toggle(run.phrase,k,run.i>=5);
  if(run.phrase.includes(k))Sound.call(k);else Sound.tap();
  sentence();save()
}
function observation(result,old){
  const {who,where,how,effects,results,state,hit}=result;
  const cast=[...who].map(k=>colors[k]).join('と');
  if(result.absent)return cast+'の子が<b>'+mark[where]+'の札</b>を探している。ここからは見えないみたい。';
  const lead=cast+'の子'+(where?'が'+mark[where]+'の島へ。':'が応えた。');
  if(!how)return lead+(where?'　次は何をしてもらおう？':'　こちらを見ているよ。');
  const out=results.map(r=>{
    const is=state.isles.find(q=>q.s===r.s);
    const f=effects.filter(e=>e.s===r.s).map(e=>action[e.a]||'？').join('と');
    const reason=old.isles.find(q=>q.s===r.s).block.slice(-1);
    const barrier={a:'まだ燃えている',c:'まだ眠っている',w:'雲は動かない'};
    const cleared={a:'炎が消えた',c:'目を覚ました',w:'雲が飛んだ'};
    const desc={
      clear:cleared[reason]+(is.block?'。奥に'+cover[is.block.slice(-1)]+'がある':'！'),
      miss:reason?barrier[reason]:item[is.d]+'は反応しない',
      hit:colors[is.ink]+'の'+item[is.d]+'に届いた！',
      dye:colors[is.ink]+'に染まった。ほしいのは'+colors[is.target]+'だ',
      empty:'まだ覚えている声がない'
    };
    if(results.length>1){
      const brief={...desc,dye:colors[is.ink]+'に変化',empty:'記憶なし',hit:'成功！'};
      return mark[is.s]+'に<b>'+f+'</b>　'+brief[r.outcome]
    }
    return '<b>'+f+'</b>　'+desc[r.outcome]
  });
  if(state.done)return '手紙が届いた！';
  if(state.sync&&hit)return '今のひと声で <b>'+hit+' / '+state.isles.length+' 島</b> が響いた。みんなで同時に届けよう。';
  return (out.length===1?lead+'　':'')+out.join('　／　')
}
function perform(old,q,result){
  const travel=!result.absent&&result.where&&[...result.who].some(id=>old.birds[id].at!==result.where);
  const duration=travel?.64:.31;
  anim={...result,old,time:now(),duration};
  [...q].forEach((k,i)=>Sound.call(k,i*.082));
  later(duration,()=>result.effects.forEach((f,i)=>Sound.respond(f.a,i)));
  return duration+.38;
}
function send(){
  const q=run.phrase;
  if(!q||pending||run.state.done)return;
  clear();const old=run.state,result=speak(old,q);
  run.history.push({state:old,phrase:q});
  if(run.history.length>60)run.history.shift();
  run.state=result.state;
  if(run.state.done)run.count=Math.max(run.count,run.i+1);
  save();pending=true;sentence();
  caption('「 '+tokens(q)+' 」');
  const duration=perform(old,q,result);
  later(duration,()=>{
    goals(result.state);
    caption(observation(result,old));
    if(result.state.done){
      Sound.ring(true);
      later(.77,()=>{pending=false;reward()})
    }else{
      pending=false;sentence();
      if(result.hit||result.results.some(o=>o.outcome==='clear'))Sound.ring(false);
    }
  })
}
function reward(){
  const i=run.i,v=Stops[i];show('desk',false);show('reward',true);nav();
  caption('<b>配達完了</b>　消印 '+run.count+' / '+Stops.length);
  const onward=run.returnTo?button('restore','元の配達に戻る','btn primary','undo'):button('next',i===11?'手紙を開く':'次の島へ','btn primary',i===11?'mail':'next');
  $('reward').innerHTML=stamp(i)+'<div><small>'+v.from+' から</small><p>'+v.letter+'</p></div><div class="actions">'+onward+button('album','消印帳を見る','flat','book')+'</div>'
}
function watch(i){
  clear();
  const [map,start,...lines]=Stops[i].scenes[0];
  demo={i,map,start,lines,n:0,state:fresh({map,start})};nav();
  header(i);show('desk',false);show('reward',false);show('cinema',true);
  $('goals').innerHTML='';caption('');
  $('goals').classList.remove('sync');
  demoLine()
}
function demoLine(){
  clear();
  const q=demo.lines[demo.n], old=demo.state;
  const i=demo.i, first=i===0&&run.i===0&&!run.seen;
  const more=demo.n+1<demo.lines.length;
  const note=first?'きみは新人の郵便屋。\n先輩のポストが、風の子を呼ぶよ。':'ポストの声を聞いた風の子は、\nどこで、何をしたかな？';
  $('cinema').innerHTML='<div><small>お手本　'+(demo.n+1)+' / '+demo.lines.length+'</small><p>'+note+'</p></div><div class="voice">'+voice(q)+'</div><div class="actions">'+button(more?'line':'return',more?'次のひと声':run.seen?'配達に戻る':'話してみる','btn primary',more?'next':'talk')+'<div class="row">'+button('replay','もう一度','flat','redo')+(more?button('return','閉じる','flat'):'')+'</div></div>';
  $('bubble').classList.toggle('solo',i===0);
  $('bubble').textContent=tokens(q);
  demo.before=old;
  later(.24,()=>{
    const result=speak(old,q);
    demo.state=result.state;
    const duration=perform(old,q,result);
    later(duration,()=>{
      if(result.hit)Sound.ring(false);
      if(first)caption('赤い子が応えて、つぼみが開いた！　きみも、呼んでみよう。')
    })
  })
}
function leaveDemo(){
  clear();demo=null;run.seen=true;save();render()
}
function close(){
  if(!panel)return;
  $('modal').close();panel='';
  for(const id of ['title','play','ending','nav'])$(id).inert=false;
  focusReturn?.focus({preventScroll:true});
}
function dialog(type,title,body,footer=''){
  if(!panel)focusReturn=document.activeElement;
  panel=type;
  for(const id of ['title','play','ending','nav'])$(id).inert=true;
  const m=$('modal');
  m.innerHTML=ico('close','閉じる','close')+'<h2>'+title+'</h2>'+body+(footer?'<div class="actions">'+footer+'</div>':'');
  if(!m.open)m.show();
  m.scrollTop=0;m.firstElementChild.focus({preventScroll:true});
}
function menu(){
  const tools=[button('guide','遊び方','btn','hint'),button('album','消印帳','btn','book'),button('retry','この島をやり直す','btn','redo'),button('title','タイトルへ','btn','home')].join('');
  dialog('menu','配達かばん','<div class="list">'+tools+'</div><p class="subtle">'+(saved?'このブラウザに自動で記録しています。':'保存できません。ページを閉じると記録が消えます。')+'</p>',(run.returnTo?button('restore','元の配達に戻る','btn','undo'):'')+button('close','閉じる','btn blue'))
}
function examples(){
  const buttons=Stops.map((s,i)=>{
    if(!s.scenes.length||i>run.i)return '';
    const words=s.scenes[0].slice(2).map(p=>tokens(p).replaceAll('　',' '));
    return button('watch'+i,'<b>'+pad(i+1)+'</b><div>'+s.name+'<span>'+words.map(q=>'<em>'+q+'</em>').join(' ／ ')+'</span></div>','')
  });
  dialog('examples','ポストのお手本','<div class="entries">'+buttons.join('')+'</div><p class="subtle">何度でも見返せます。今の島の様子や文はそのままです。</p>')
}
function album(){
  const buttons=Stops.map((s,i)=>i<run.count?button('read'+i,'<b>'+pad(i+1)+'</b>'+s.name,'','mail'):'');
  dialog('album','消印帳　'+run.count+' / 12',run.count?'<div class="entries">'+buttons.join('')+'</div>':'<p>手紙を届けると、ここに消印と返事が集まります。</p>')
}
function read(i){
  const v=Stops[i];
  dialog('read',v.name,'<div class="archive">'+stamp(i)+'<div><small>'+v.from+' から</small><p>'+v.letter+'</p></div></div>',button('album','消印帳へ')+button('visit'+i,'もう一度遊ぶ','btn blue','redo'))
}
function guide(){
  const advanced=mode==='play';
  dialog('guide','雲の上の配達案内','<p>きみは新人の郵便屋。先輩つばめのポストをまねて、風の子に話しかけよう。島の上に浮かぶ願いがかなうと、手紙が届くよ。</p><p>下のことばをクリックして文を作り、「話す」で伝えよう。順番は自動で整うよ。選んだ音をもう一度押すと、その音だけ外せる。</p>'+
    (advanced?'<p>名前を省くと足元に黄色の印がある子が応えるよ。'+(run.i>=2?'場所を省くと、その場で応える。':'')+(run.i>=5?'名前は二つまで並べられるよ。':'')+'困ったら、右上の電球を開こう。</p>':'')+
    '<p class="subtle">数字 1〜0 と − で音を選択　／　Enter で話す<br>Backspace で文を消す　／　Z で一手戻す　／　Esc でメニュー</p>',button('close','わかった','btn blue'))
}
function help(){
  const tips=Stops[run.i].tip;
  dialog('help',Stops[run.i].name+' のヒント','<div class="tip">'+tips.slice(0,hint+1).join('<br><br>')+'</div>',(hint?'':button('more','もう少し聞く'))+button('close','試してみる','btn blue'))
}
function command(cmd){
  if(cmd==='sound'){
    quiet=!quiet;
    try{localStorage.setItem(soundKey,quiet?'1':'0')}catch{}
    Sound.set(quiet);nav();return
  }
  Sound.enable();if(cmd!=='send')Sound.tap();
  if(cmd==='close')return close();
  if(cmd==='photo')return preview();
  if(cmd==='download'){
    const a=document.createElement('a');a.download='雲の上のことば便.png';a.href=$('postcard').src;a.click();return
  }
  if(cmd==='confirm')return dialog('confirm','最初の島から出発する？','<p>今の配達記録と集めた消印が消えます。</p>',button('close','やめる')+button('new','はじめから','btn primary'));
  if(cmd==='guide')return guide();
  if(cmd==='menu')return menu();
  if(cmd==='help')return help();
  if(cmd==='more'){hint=1;return help()}
  if(cmd==='examples')return examples();
  if(cmd==='album')return album();
  if(cmd.startsWith('read'))return read(+cmd.slice(4));
  if(cmd.startsWith('visit')){
    selectedTab=+cmd.slice(5);
    return dialog('visit','「'+Stops[selectedTab].name+'」で遊び直す？','<p>配達の記録と消印は残ります。右上のメニューから元の配達に戻れます。</p>',button('album','やめる')+button('jump','出発する','btn primary'))
  }
  if(cmd==='retry')return dialog('retry','この島の最初に戻る？','<p>今の島だけをやり直します。集めた消印は残ります。</p>',button('close','やめる')+button('reset','やり直す','btn primary'));
  close();
  if(cmd.startsWith('watch'))return watch(+cmd.slice(5));
  switch(cmd){
    case 'title':title();break;
    case 'resume':resume();break;
    case 'new':freshStop(0);break;
    case 'jump':freshStop(selectedTab,run.count,run.returnTo||run);break;
    case 'restore':
      if(run.state.free)run.returnTo.drawing=run.state;
      run=run.returnTo;hint=0;save();resume();break;
    case 'studio':studio();break;
    case 'sky':run.state.sky=(run.state.sky+1)%5;save();break;
    case 'reset':freshStop(run.i,run.count,run.returnTo);break;
    case 'next':if(run.i===11)end();else freshStop(run.i+1,run.count);break;
    case 'replay':demo.state=demo.before;demoLine();break;
    case 'line':
      if(!anim)demo.state=speak(demo.before,demo.lines[demo.n]).state;
      demo.n++;demoLine();break;
    case 'return':leaveDemo();break;
    case 'send':send();break;
    case 'erase':run.phrase='';sentence();save();break;
    case 'undo':{
      if(!run.history.length)return;
      clear();const old=run.history.pop();run.state=old.state;run.phrase=old.phrase;
      save();render();caption('ひとつ前に戻したよ。');break
    }
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn){
    if(panel&&!e.target.closest('dialog'))close();
    return
  }
  if(panel&&!btn.closest('dialog'))return;
  if(btn.dataset.word){Sound.enable();choose(btn.dataset.word)}
  else if(btn.dataset.do)command(btn.dataset.do)
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key;
  if(k==='Escape'){
    e.preventDefault();
    if(panel)close();else if(demo)leaveDemo();else if(mode==='play'){
      if(run.state.free)command('restore');else menu();
    }
    return;
  }
  if(panel||mode!=='play')return;
  if(k==='Enter'&&!e.target.closest('button')){
    if(demo||run.state.done){
      e.preventDefault();
      if(!pending)document.querySelector(demo?'#cinema .primary':'#reward .primary')?.click();
      return
    }
  }
  if(demo||run.state.done)return;
  const j='1234567890-'.indexOf(k);
  if(j>=0&&j<allWords(run.i).length){e.preventDefault();Sound.enable();choose(allWords(run.i)[j]);$('words').children[j].focus({preventScroll:true})}
  if(k==='Enter'&&(!e.target.closest('button')||e.target.matches('[data-word],#speak'))){e.preventDefault();command('send')}
  if(k==='Backspace'){e.preventDefault();command('erase')}
  if(k.toLowerCase()==='z'){e.preventDefault();command('undo')}
});
function frame(){
  const t=now();
  const state=demo?.state||run?.state;
  Art.frame(t,{mode,state,anim,demo,level:demo?.i??run?.i??0,postTalk:!!demo&&(!anim||t-anim.time<.55),postHappy:!demo&&state?.done&&!pending});
  requestAnimationFrame(frame);
}
title();frame()
})();
