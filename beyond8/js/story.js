/* 本の表紙、旅の進行と机。盤面は発言の連鎖が終わった時だけ保存する。 */
(() => {
  'use strict';
  const V=Valley, W=World, J=Journal, L=Lang, $=id=>document.getElementById(id);
  const icon=id=>'<svg aria-hidden="true" class="ico"><use href="#'+id+'"/></svg>';
  for(const b of document.querySelectorAll('[data-icon]')) b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));
  const key='beyond8.valley.1';
  const blank=()=>({stage:0,latest:0,done:false,book:J.create(),history:[],models:{},line:[],undo:[],previous:[],
    mute:false,gloss:true,fast:false,still:matchMedia('(prefers-reduced-motion: reduce)').matches});
  function read(){
    try {
      const data=JSON.parse(localStorage.getItem(key));
      if(data?.book?.pages && Array.isArray(data.history) && (!data.stage||
        (V.stages[data.stage] && W.get(data.world,'me') && W.get(data.world,'giant'))))return data;
    }catch{}
    return blank();
  }
  let s=read(), locked=false, sel=-1, mode='title', noteTimer, quick=false, pinned=null;
  const story=()=>V.stages[s.stage];
  const ids=()=>V.words(s.stage);
  const modal=$('paper'), body=$('bodyText');
  function say(text) {
    $('notice').textContent=text;$('notice').hidden=false;
    clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('notice').hidden=true,2700);
  }
  function save(){
    if(locked)return;
    try { localStorage.setItem(key,JSON.stringify(s)); }
    catch{say('保存できません。この画面を閉じると進み具合が失われます。');}
  }
  function sound() {
    Sound.st.mute=s.mute;Sound.vol();
    for(const id of ['audio','titleSound']){
      $(id).innerHTML=icon(s.mute?'soundoff':'music');
      $(id).title=s.mute?'音を出す':'音を消す';
      $(id).setAttribute('aria-label',$(id).title);
    }
  }
  function tempo(){Stage.speed(quick||s.fast,s.still);}
  function toggle(){s.mute=!s.mute;sound();save();if(!s.mute)Sound.play('pick');}
  $('audio').onclick=$('titleSound').onclick=toggle;
  document.addEventListener('pointerdown',()=>Sound.init(),{capture:true});
  function add(parent,tag,text='',cls=''){
    const item=document.createElement(tag);item.className=cls;item.textContent=text;parent.append(item);return item;
  }
  function btn(parent,text,fn,cls='soft'){
    const b=add(parent,'button',text,cls);b.onclick=fn;return b;
  }
  function paper(title,close=true){
    $('paperTitle').textContent=title;$('closePaper').hidden=!close;
    body.replaceChildren();if(!modal.open)modal.showModal();
    modal.scrollTop=0;Sound.play('page');
  }
  const close=()=>modal.close();
  $('closePaper').onclick=close;
  modal.oncancel=e=>{if($('closePaper').hidden)e.preventDefault();};
  const para=(str,cls)=>add(body,'p',str,cls);
  const row=()=>add(body,'div','','row');
  const primary=(str,fn)=>btn(body,str,fn,'primary');
  function title(){
    close(); mode='title';$('game').className='cover';tempo();sound();
    Sound.theme('title'); Stage.cover();
    const a=$('actions');a.replaceChildren();
    if(s.stage)btn(a,s.done?'旅のしおりを開く':'つづきから　›',()=>s.done?finish():resume(),'');
    btn(a,s.stage?'はじめから':'はじめる　›',letter,s.stage?'secondary':'');
    if(s.stage)btn(a,'場面を選ぶ',choose,'secondary');
  }
  function letter(){
    const opening=mode==='title';
    paper('おばあちゃんの手紙');
    Sound.theme('letter');
    para('おばあちゃんが、わたしに残してくれたもの。\n小さな角笛と、読めないことばの手紙。','lettertext');
    const lines=add(body,'div','','inset');
    for(const line of ['bo tam','io ra tio','io nu bo tam ra pin']){
      const tokens=line.split(' ');
      btn(lines,L.kana(tokens),async()=>{
        const n=++reading;
        for(const id of tokens){
          if(n!==reading||!modal.open)return;
          Sound.voice(id,'granny',.35);await Stage.wait(.39);
        }
      },'letterline').insertAdjacentHTML('beforeend',icon('music'));
    }
    if(opening) {
      para(s.stage?'ことば帖と旅の記録を残して、最初の場面から遊びます。':'……ひとことも、分からない。だから、わたしはこの谷へ来た。','lettertext');
      primary('角笛を持って、谷へ　›',()=>begin(1));
    }else primary('そっとしまう',close);
  }
  let reading=0;
  modal.addEventListener('close',()=>{reading++; music();});
  function music(){Sound.theme(mode==='title'?'title':s.stage<4?'morning':s.stage===4?'gold':'night');}
  function book(){
    close();s.fresh=false;$('notes').classList.remove('fresh');save();
    J.open(s.book,V.words(s.latest),save,s.book.last||ids()[0]);
  }
  function choose(){
    paper('旅のしおり');
    para('出会った場面を、初めの姿から遊び直せます。ことば帖と発言履歴は残ります。');
    for(let i=1;i<=s.latest;i++){
      const a=row();btn(a,(i<=3?'第一章':'第二章')+'　'+V.stages[i].name+'　›',()=>begin(i));
    }
    if(s.done)primary('第二章のあとがき',finish);
  }
  function finish(){
    s.done=true;save();
    paper('第二章　おしまい',false);
    para('角笛をしまうと、森の向こうから、かすかな川の音。\nボータムは、わたしを見て、そっと笑った。\n「ねえ、ボータム。あしたも、わたしの声を聞いてね」','lettertext');
    para('この先の旅は次の章へ。v0.1.0 の収録はここまでです。','hinttext');
    const a=row();btn(a,'ことば帖を開く',()=>J.open(s.book,V.words(s.latest),save));
    btn(a,'場面を選ぶ',choose);btn(a,'表紙へ',title);
    primary('もう一度、谷へ',()=>begin(1));
  }
  function menu() {
    paper('谷の旅じたく');
    para(story().name+'　'+story().intro,'hinttext');
    const a=row();btn(a,'おばあちゃんの手紙',letter);btn(a,'ことば帖',book);btn(a,'発言の履歴',()=>log(false));
    const b=row();
    btn(b,'一手戻す',()=>{close();undo();}).disabled=!s.undo.length;
    btn(b,'この場面をやり直す',()=>begin(s.stage,s.carry));
    btn(b,'場面を選ぶ',choose);
    if(s.carry)btn(b,'標準に戻す',()=>begin(s.stage));
    const o=row();
    for(const [prop,label] of [['gloss','札の説明'],['fast','早送り'],['still','動きを減らす']]){
      const show=()=>label+'　'+(s[prop]?'入':'切');
      const button=btn(o,show(),()=>{s[prop]=!s[prop];button.textContent=show();tempo();tiles();save();});
    }
    para('数字 1〜8 で札を追加。文の札を選んで別の札を押すと交換。Enter でふく、Backspace で一枚消す。Z 戻す、O お手本、N ことば帖、H ヒント。');
    btn(row(),'表紙へ戻る',title);
  }
  function hints(){
    paper('何に困っている？');
    const a=row(), sc=story(), prev=s.previous;
    const answer=V.advice(s.world);
    const text=add(body,'p',V.status(s.world),'hinttext');
    const info=[
      ['願い',sc.goal+'。'+V.status(s.world)],
      ['どの札？',sc.clue],
      ['組み立て方',sc.shape],
      ['いまの結果',prev.length?prev.map(e=>V.names[e.speaker]+'　'+V.report(e)).join('\n')+'\n'+V.status(s.world):'まだきみはふいていないよ。'+sc.prompt],
      ['こじれたら','一手戻すと、ほかの人の返事も含めて発言前の姿に戻るよ。場面を初めからやり直しても、ことば帖は残るよ。']
    ];
    for(const [label,help] of info)btn(a,label,()=>text.textContent=help);
    if(!answer.done) primary('一手の全文と理由を見る',()=>{
      paper('次の一手');
      if(answer.restore){
        para(answer.why);primary('標準に戻す',()=>begin(s.stage));return;
      }
      s.seenExample=answer.tokens.join();save();
      para(L.kana(answer.tokens),'answerline');para(answer.why);
      primary('机にならべる',()=>loadLine(answer.tokens));
    });
    const b=row();btn(b,'一手戻す',()=>{close();undo();}).disabled=!s.undo.length;
    btn(b,'標準に戻す',()=>begin(s.stage));
  }
  function pic(parent,snap) {
    const canvas=add(parent,'canvas');
    canvas.width=184;canvas.height=136;
    const c=canvas.getContext('2d');
    Art.thumb(c,snap,0,0,184,136,0,{});
  }
  function pair(parent,c){
    pic(parent,c.before);
    if(c.changed){parent.insertAdjacentHTML('beforeend',icon('right'));pic(parent,c.after);}
  }
  function log(demos) {
    paper(demos?'お手本を選ぶ':'発言の履歴');
    para('絵はそのときの姿。今の谷で同じことばをふくと、届く相手が変わることも。');
    const a=row();btn(a,demos?'自分の発言と返事へ':'住民のお手本へ',()=>log(!demos));
    const list=demos?Object.values(s.models).reverse():s.history;
    if(!list.length)para('まだ記録がないよ。角笛をふいてみよう。');
    for(const e of list){
      const entry=add(body,'div','','entry');
      add(entry,'small',V.stages[e.stage].name+'　／　'+V.names[e.speaker]+(e.helped?'（一手例を見た文）':''));
      add(entry,'div',L.kana(e.tokens),'answerline');
      add(entry,'p',V.report(e));
      for(const r of e.targets) {
        const t=add(entry,'div','','trace');
        add(t,'span',V.names[r.id]+'　'+(e.kind==='look'?'指さし':V.describe(r))+(r.cant&&r.changed?'（一部届かず）':''));
        pair(t,r);
      }
      const b=add(entry,'div','','row');
      const available=e.tokens.every(id=>ids().includes(id));
      if(available){
        btn(b,'机にならべる',()=>loadLine(e.tokens));btn(b,'見本に留める',()=>{pinned=e;close();render();});
      }else add(b,'small','この場面ではまだ手に入らない札があるよ。');
      btn(b,'声を聞く',async()=>{
        const n=++reading;
        for(const id of e.tokens){
          if(!modal.open||n!==reading)return;
          Sound.voice(id,e.speaker,.32);await Stage.wait(.36);
        }
      });
    }
  }
  function model() {
    const m=s.models;
    return pinned||[null,m['1:1'],m['1:1'],m['2:0'],m['4:0'],m['5:0'],m['6:0']][s.stage];
  }
  function showModel(e) {
    const examples=$('examples');
    examples.replaceChildren();
    const head=add(examples,'span','','panel-head');
    add(head,'span',e?.speaker==='me'?'きみの記録':'お手本');
    add(head,'small',e?V.names[e.speaker]+'　›':'旅のひとこま');
    if(!e){add(examples,'span','耳をすませて……');return;}
    const line=add(examples,'span');line.id='modelWords';
    for(const id of e.tokens)add(line,'b',L.WORDS[id].kana).dataset.id=id;
    const p=add(examples,'div','','pictures');
    const changed=e.targets.find(r=>r.changed);
    if(changed)pair(p,changed);
    else for(const r of e.targets.slice(0,2)) pic(p,r.before);
  }
  function result(heading,text) {
    const r=$('result');r.replaceChildren();
    const title=add(r,'span','','panel-head');
    add(title,'span',heading);add(title,'small',locked?'':'履歴 ›');
    add(r,'span',text,'message');
    // 過去の絵をお手本側から分け、直前の自分の文を明記する。
    const [last,reply]=s.previous;
    if(!locked&&last) {
      const badge=add(r,'span','','recent');
      add(badge,'small','きみ　'+L.kana(last.tokens));
      if(reply)add(badge,'small','返事　'+L.kana(reply.tokens));
      else {
        const changed=last.targets.find(q=>q.changed);
        if(changed)add(badge,'small',V.names[changed.id]+'　'+V.describe(changed));
      }
    }
  }
  function tiles(){
    const tiles=$('tiles');tiles.replaceChildren();
    ids().forEach((id,i)=>{
      const k=L.WORDS[id];
      const tile=btn(tiles,'',()=>pick(id),'tile');tile.dataset.id=id;
      add(tile,'small',i+1);add(tile,'b',k.kana);
      const points=Stage.wordCurve(id,.62).map(([x,y])=>[x*64+2,y+8].join(',')).join(' ');
      tile.insertAdjacentHTML('beforeend','<svg viewBox="0 0 68 16" class="tone" aria-hidden="true"><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      if(s.gloss)add(tile,'em',J.short(s.book,id));
      tile.disabled=locked;
    });
  }
  function phrase(tokens=s.line,active=-1) {
    const l=$('line');l.replaceChildren();
    l.classList.toggle('long',tokens.length>6);
    if(!tokens.length)add(l,'span',locked?'耳をすませて……':s.stage===2&&!s.previous.length?'「ムル」一枚で指さし':'下の札を選んで、ことばをつくろう','placeholder');
    tokens.forEach((id,i)=>{
      const b=btn(l,L.WORDS[id].kana,()=>{sel=sel===i?-1:i;phrase();},'word'+(active===i?' active':sel===i?' sel':''));
      b.dataset.id=id;b.disabled=locked;
    });
    if(l.scrollWidth>l.clientWidth){
      const b=l.children[active>=0?active:sel>=0?sel:tokens.length-1];
      if(b)l.scrollLeft=b.offsetLeft-l.offsetLeft-l.clientWidth/2;
    }
    const ask=tokens.length&&!tokens.includes('ra');
    $('blow').classList.toggle('ask',!!ask);
    $('blow').querySelector('b').textContent=locked?'……':ask?'指さし':'ふく';
    $('erase').disabled=locked||!s.line.length;
    $('blow').disabled=locked;
  }
  function pick(id){
    if(locked)return;
    if(sel>=0){s.line[sel]=id;sel=-1;}
    else if(s.line.length<9)s.line.push(id);
    else return say('一度に九枚まで。文の札を押すと交換できるよ。');
    Sound.play('pick');phrase();save();
  }
  function erase(){
    if(locked)return;
    s.line.splice(sel<0?-1:sel,1);sel=-1;Sound.play('unpick');phrase();save();
  }
  function loadLine(tokens){
    if(locked)return;
    close();s.line=[...tokens];sel=-1;phrase();save();Sound.play('page');
    if(s.stage===2&&tokens.join()==='gat,ra,tio') result('一枚だけ替える','文の「ガト」を押して、下の札を選ぼう。浮かせる部分は残してね。');
  }
  function render(){
    const sc=story(), n=s.stage, win=!locked&&V.won(s.world);
    $('chapter').innerHTML='<b>第'+(n<4?'一':'二')+'章</b>'+sc.name;
    $('wish').innerHTML=icon('flag')+sc.goal;
    $('rail').classList.toggle('done',win);$('next').hidden=!win;
    $('next').textContent=n===6?'森をぬける　›':n===3?'第二章へ　›':'次の場面へ　›';
    const e=model(); showModel(e);
    $('copy').textContent=locked?(quick?'早送り中':'早送り　»'):'ならべる';
    $('copy').disabled=!locked&&!e;
    for(const id of ['settings','notes','hint','examples','result'])$(id).disabled=locked;
    $('undo').disabled=locked||!s.undo.length;
    $('notes').classList.toggle('fresh',!locked&&!!s.fresh);
    tiles();phrase();
    if(locked)return;
    const [last,reply]=s.previous;
    if(reply){
      const lit=reply.targets.map(c=>V.names[c.id]);
      result('きみ → おばあさん',(lit.length>2?lit.length+'つ':lit.join('と'))+'が光った。\n枕まで届き、おばあさんが消したよ。');
    }
    else if(win)result('できた！',V.after(s.world));
    else if(!last)result('やってみよう',sc.prompt);
    else if(n===2&&last.kind==='look'&&last.tokens.join()==='mur')result('羊と雲を指した！',pinned?'岩を浮かせた文の、頭の札だけ替えてみよう。':'「ならべる」で岩の文を写そう。頭の札だけ替えられるよ。');
    else if(n===2&&last.kind==='none'&&last.tokens[0]==='gat')result('ここには岩がない','「ムル」だけでふいて、羊を指せるか試そう。');
    else if(last.targets.some(c=>c.id==='cloud'&&c.changed&&!c.before.a.stone&&c.after.a.stone))
      result('ずしん……？','雲が石になった！　'+(W.get(s.world,'cloud').a.sky?'重くても、空の仲間のままだ。':'石の雲が地面にごろん。'));
    else if(last.targets.some(c=>c.id==='me'&&c.changed&&!c.before.a.stone&&c.after.a.stone))
      result('こつん、こつん','きみまで石みたいにかたい！　一手戻して、相手を調べてみよう。');
    else result(last.kind==='look'?'指さし':'きみの声',V.report(last)+(n===6&&last.kind==='act'?'\n'+V.status(s.world):''));
  }
  function lock(){
    locked=true;quick=false;sel=-1;tempo();render();
  }
  function unlock(){
    locked=false;quick=false;tempo();render();save();
  }
  function showStage(){
    mode='play';$('game').className='';pinned=null;sel=-1;
    sound();tempo();music();
  }
  async function speak(event,world){
    result(V.names[event.speaker]+'の声',L.kana(event.tokens));
    await Stage.speak(event,world,i=>phrase(event.tokens,i));
    const before=ids().map(id=>J.comment(s.book,id));
    J.record(s.book,event);
    if(ids().some((id,i)=>J.comment(s.book,id)!==before[i]))s.fresh=true;
    result(V.names[event.speaker],V.report(event));
  }
  async function begin(n,carry=null){
    close();s.stage=n;s.done=false;s.latest=Math.max(s.latest,n);
    s.carry=carry?V.copy(carry):null;s.world=V.setup(n,carry);
    s.line=[];s.previous=[];s.undo=[];s.seenExample=null;
    showStage();lock();
    Stage.place(s.world,n===1,true);result(n===1?'しずかな谷':n===4?'ねむれないおばあさん':'道のつづき',story().intro);
    await Stage.wait(n===3?2.7:1.85);
    for(const [i,[speaker,str]] of story().demo.entries()){
      const ev=V.execute(s.world,str.split(' '),speaker);
      showModel(ev);
      await speak(ev,s.world);
      s.models[n+':'+i]=ev;
      if(n===1&&i===0){
        result('目が合った！','「ボー タム」……手紙の最初と同じだ。山のひとが、こっちを見てる。');
        await Stage.wait(2.05);
      }
      if(n===6){W.get(s.world,'granny').a.living=false;Stage.sync(s.world);}
      await Stage.wait(.48);
    }
    if(n===1){
      W.get(s.world,'rock').ghost=false;Stage.drop(s.world);
      result('ごろごろ！','あっ、もう一つ。今度はきみが角笛をふく番だ。');
      await Stage.wait(1.15);
    }
    unlock();
  }
  function resume(){
    showStage();Stage.place(s.world);render();
  }
  async function blow(){
    if(locked)return;
    if(!s.line.length)return say('下の札を一枚、選んでみよう。');
    const tokens=s.line;
    s.undo.unshift({world:V.copy(s.world),line:tokens,previous:s.previous});
    s.undo.length=Math.min(s.undo.length,20);
    s.line=[];lock();
    const first=V.copy(s.world);
    V.execute(first,tokens);
    const events=V.turn(s.world,tokens);
    if(s.seenExample===tokens.join())events[0].helped=true;
    await speak(events[0],first);
    if(events.length>1){
      await Stage.wait(.65);
      W.get(first,'granny').a.living=true;
      result('そのあと……','光が枕に届いて、おばあさんが目を覚ました！');
      await Stage.wake(first);
      const second=V.copy(s.world);W.get(second,'granny').a.living=true;
      await speak(events[1],second);
      await Stage.wait(.32);
    }
    s.previous=events;s.history.unshift(...events);s.history.length=Math.min(48,s.history.length);
    Stage.settle(s.world,V.won(s.world));
    unlock();
  }
  function undo(){
    if(locked||!s.undo.length)return;
    const back=s.undo.shift();Object.assign(s,back);sel=-1;
    Stage.place(s.world);Sound.play('unpick');render();save();say('一手戻したよ。ことば帖の記録は残るよ。');
  }
  async function next(){
    if(locked||!V.won(s.world))return;
    if(s.stage===6){Sound.play('clear');finish();return;}
    if(s.stage<=2){
      lock();result('さあ、先へ',V.after(s.world));await Stage.leave();
    }
    begin(s.stage+1,s.stage===4?s.world:null);
  }
  $('next').onclick=next;
  $('copy').onclick=()=>{
    if(locked){quick=true;tempo();$('copy').textContent='早送り中';return;}
    if(model())loadLine(model().tokens);
  };
  $('settings').onclick=menu;$('notes').onclick=book;$('hint').onclick=hints;
  $('examples').onclick=()=>log(true);$('result').onclick=()=>log(false);
  $('erase').onclick=erase;$('undo').onclick=undo;$('blow').onclick=blow;
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey||modal.open||J.isOpen())return;
    Sound.init();
    if(mode!=='play'||locked)return;
    const k=e.key.toLowerCase();
    const fn={n:book,h:hints,o:()=>log(true),escape:menu,z:undo,enter:blow,backspace:erase}[k];
    if(k==='enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!e.target.matches('.tile,.word'))return;
    if(fn){e.preventDefault();fn();}
    else if(/^[1-8]$/.test(k)&&ids()[+k-1]){e.preventDefault();pick(ids()[+k-1]);}
  });
  title();
})();
