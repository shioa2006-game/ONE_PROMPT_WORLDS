/* 本の表紙、旅の進行と机。盤面は発言の連鎖が終わった時だけ保存する。 */
(() => {
  'use strict';
  const V=Valley, W=World, J=Journal, L=Lang, $=id=>document.getElementById(id);
  const icon=id=>'<svg aria-hidden="true" class="ico"><use href="#'+id+'"/></svg>';
  for(const b of document.querySelectorAll('[data-icon]')) b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));
  const key='beyond8.valley.1', meadowKey='beyond8.meadow.1';
  let mainSave=null;
  const preferences=['fast','still','mute','gloss'];
  const finalStage=V.stages.length-1, keys='1234567890-^¥';
  const chapter=n=>'第'+'〇一二三四五六七'[V.stages[n].chapter]+'章';
  const blank=()=>({format:4,ends:{},stage:0,latest:0,done:false,book:J.create(),history:[],models:{},line:[],undo:[],previous:[],cleared:[],wins:{},
    mute:false,gloss:true,fast:false,still:matchMedia('(prefers-reduced-motion: reduce)').matches});
  function migrate(data){
    if(data.format===4)return data;
    // 前版の巻末は、続きの章の入口にする。再生中の盤面は新章を開くまで残す。
    const state={...blank(),...data,format:4,done:false};
    if(!Array.isArray(data.cleared))state.cleared=V.stages.slice(1,data.latest).map(s=>s.id);
    if(data.stage&&V.won(data.world)&&!state.cleared.includes(V.stages[data.stage].id))
      state.cleared.push(V.stages[data.stage].id);
    const continuation=data.continuation||(data.third?7:data.done?data.stage+1:0);
    if(continuation&&V.stages[continuation]){
      state.continuation=continuation;
      state.latest=Math.max(data.latest,continuation);
    }
    delete state.third;
    return state;
  }
  function read(){
    try {
      const data=JSON.parse(localStorage.getItem(key));
      if(data?.book?.pages && Array.isArray(data.history) && (!data.stage||
        (V.stages[data.stage] && W.get(data.world,'me') && W.get(data.world,'giant'))))return migrate(data);
    }catch{}
    return blank();
  }
  let s=read(), locked=false, sel=-1, insertion=0, mode='title', noteTimer, quick=false, pinned=null;
  const story=()=>V.scene(s.stage);
  const outside=()=>s.stage===28;
  const unlocked=()=>Object.keys(s.ends).length>0;
  const ids=()=>V.words(s.stage);
  const modal=$('paper'), body=$('bodyText');
  function say(text) {
    $('notice').textContent=text;$('notice').hidden=false;
    clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('notice').hidden=true,2700);
  }
  function save(){
    if(locked)return;
    try {
      localStorage.setItem(outside()?meadowKey:key,JSON.stringify(s));
      // 消音などは場所を行き来しても同じ。実験と本編で共有するのはこの四項目だけ。
      if(mainSave&&preferences.some(k=>s[k]!==mainSave[k])){
        for(const k of preferences)mainSave[k]=s[k];
        localStorage.setItem(key,JSON.stringify(mainSave));
      }
    }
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
    if(mainSave)leaveField();
    close(); mode='title';$('game').className='cover';tempo();sound();
    music(); Stage.cover();
    const a=$('actions');a.replaceChildren();
    if(s.stage)btn(a,s.inFinale?'ふたりの続きへ　›':s.continuation?chapter(s.continuation)+'から　›':s.done?'旅の余韻をひらく':'つづきから　›',continueMain,'');
    btn(a,s.stage?'はじめから':'はじめる　›',letter,s.stage?'secondary':'');
    if(s.stage)btn(a,'場面を選ぶ',choose,'secondary');
    if(unlocked())btn(a,'あそび野へ',enterField,'secondary');
  }
  function letter(crossing=false){
    crossing=crossing===true;
    const opening=mode==='title';
    paper('おばあちゃんの手紙',!crossing);
    Sound.theme('letter');
    const familiar=s.world?.stage===15 && s.previous[0]?.tokens.join()==='io,ra,tio';
    para(crossing?(familiar?'鞄から、紙の角がのぞいた。\nいま、わたしが吹いたのは……。':'男の子が崖の上でもう一度、角笛を鳴らした。\n鞄の中で、紙がかさりと鳴った。'):'おばあちゃんが、わたしに残してくれたもの。\n小さな角笛と、読めないことばの手紙。','lettertext');
    letterLines(crossing);
    if(opening) {
      para(s.stage?'ことば帖と旅の記録を残して、最初の場面から遊びます。':'……ひとことも、分からない。だから、わたしはこの谷へ来た。','lettertext');
      primary('角笛を持って、谷へ　›',()=>begin(1));
    }else if(crossing)primary('手紙をしまって、峠へ　›',()=>begin(16));
    else primary('そっとしまう',close);
  }
  function letterLines(crossing=false){
    const lines=add(body,'div','','inset foldpaper');
    for(const line of Afterglow.lines){
      const tokens=line.split(' ');
      btn(lines,L.kana(tokens),async()=>{
        const n=++reading;
        for(const id of tokens){
          if(n!==reading||!modal.open)return;
          Sound.voice(id,'granny',.35);await new Promise(done=>setTimeout(done,390));
        }
      },'letterline'+(crossing&&line==='io ra tio'?' fold':'')).insertAdjacentHTML('beforeend',icon('music'));
    }
  }
  let reading=0;
  modal.addEventListener('close',()=>{reading++; if(mode!=='finale')music();});
  function music(){
    const n=s.stage;
    Sound.theme(mode==='title'?'title':n>=17?['morning','petals','tuning','plaza','dusk','moonlight','ridge','night','wide','dusk','feast','gold'][n-17]:
      n<=3?'morning':n===4?'gold':n<=6?'night':n<=8?'morning':n<=11?'rain':n===14?'night':n===16?'feast':'gold');
    Sound.valley(mode==='title'?null:s.world);
  }
  function book(){
    close();s.fresh=false;$('notes').classList.remove('fresh');save();
    J.open(s.book,V.words(s.latest),save,s.book.last||ids()[0]);
  }
  function choose(fromAlbum=false){
    const returnToAlbum=fromAlbum===true;
    paper('旅のしおり',!returnToAlbum);
    if(returnToAlbum)btn(row(),'思い出に戻る',()=>album());
    para('出会った場面を、初めの姿から遊び直せます。ことば帖と発言履歴は残ります。');
    for(let i=1;i<=s.latest;i++){
      const sc=V.stages[i];
      if(sc.chapter!==V.stages[i-1]?.chapter)add(body,'h3',chapter(i)+'　'+V.chapters[sc.chapter]);
      const a=row();btn(a,(s.cleared.includes(sc.id)?'✓　':'')+sc.name+'　›',()=>begin(i));
    }
    if(unlocked()&&!returnToAlbum)primary('旅の余韻をひらく',()=>album());
  }
  function continueMain(){
    if(mainSave)leaveField();
    if(s.inFinale)return beginFinale(s.inFinale.route,s.inFinale.phase);
    if(s.continuation)return begin(s.continuation);
    if(s.done){resume();return album();}
    resume();
  }
  // 朗読と呼びかけは世界に作用しない。思い出の項目には実在する発言しか使わない。
  function oldVoices(){
    const seen=new Set(), list=add(body,'div','','remember');
    for(const [i,ids] of [[0,[1,12,27]],[1,[13,14,15,23]],[2,[16,18,21,26]]]){
      const part=add(list,'section');add(part,'strong',L.kana(Afterglow.lines[i].split(' ')));
      const match=e=>ids.includes(e.stage)&&e.targets.length&&e.tokens.some(t=>t!=='ra'&&t!=='nu'&&Afterglow.lines[i].split(' ').includes(t));
      const records=s.book.records.map(r=>r.event).filter(match);
      const picks=[records.find(e=>e.tokens.join(' ')===Afterglow.lines[i]),records.find(e=>e.speaker==='me'),
        records.find(e=>e.speaker!=='me')];
      for(const e of picks){
        if(!e||seen.has(e))continue;
        seen.add(e);
        const p=add(part,'div','','memoryItem');
        add(p,'small',V.scene(e.stage).name+' ／ '+V.names[e.speaker]);
        add(p,'b',L.kana(e.tokens));
        add(p,'small','→ '+e.targets.map(t=>V.names[t.id]).join('・'));
        const q=e.targets.find(t=>t.changed)||e.targets[0];
        const pictures=add(p,'div','','trace');
        pair(pictures,q);
      }
      if(!records.length)add(part,'small','この行は、耳をすませてみよう。');
    }
  }
  function lastLetter(done){
    paper('おばあちゃんの手紙',false);
    para('あの朝と同じ、三行。\n今度は、きみの速さで読んでみて。','lettertext');
    letterLines();
    const a=row(), memories=btn(a,'旅の声と重ねる',()=>{
      memories.disabled=true;oldVoices();body.querySelector('.remember').scrollIntoView({block:'nearest'});
    });
    if(!done){
      const translate=btn(a,'手紙の読み方をひらく',()=>{
        translate.disabled=true;
        const p=para('「ボー タム」　大きな、生きているひとへ。\n「イオ ラ ティオ」　わたしは、空へ行きます。\n「イオ ヌ ボー タム ラ ピノ」　わたしの小さな生きものを、歌わせてあげて。\n\n紙の上の「わたし」は、おばあちゃん。小さな生きものは、この手紙を運んだきみのこと。\n\n「イオ ヌ ボー タム」\n今度は、ボータムの声。おばあちゃんが大切に呼んだように、「わたしの、ちいさなひと」と、きみを呼んでくれたんだね。','lettertext inset');
        p.scrollIntoView({block:'nearest'});
      });
      btn(a,'返事をもう一度聞く',()=>listen(Afterglow.reply.split(' '),'giant'));
    }
    primary(done?'返事を待つ　›':'思い出に戻る',()=>{
      reading++;
      if(done){close();done();}else album();
    });
  }
  async function listen(tokens,speaker){
    const id=++reading;
    for(const word of tokens){
      if(!modal.open||id!==reading)return;
      Sound.voice(word,speaker,.4);await new Promise(resolve=>setTimeout(resolve,445));
    }
  }
  function beginFinale(route,phase='meet',replay=false){
    const memory=replay?s.ends[route]:{world:V.copy(s.world),words:s.invitation?.tokens||s.previous[0]?.tokens||[]};
    if(!memory)return;
    close();mode='finale';sound();tempo();
    Afterglow.start({route,phase,world:memory.world,settings:s,read:lastLetter,
      store:page=>{if(!replay)s.inFinale={route,phase:page};save();},
      done:()=>{
        if(!replay){
          s.ends[route]=memory;s.lastEnd=route;s.done=true;s.inFinale=null;save();
        }
        // 鑑賞だけなら本編の再開位置、下書き、直前の発言もそのまま。
        resume();album(route);
      }
    });
  }
  function album(which=s.lastEnd){
    const names={A:'石畳の足あと',B:'丘の上の灯り'};
    paper('ねえ、ボータム　　おしまい',false);
    Sound.theme('farewell');
    para('あの日、いちばん最初に覚えたことば。\n今なら、何度だって呼べる。','lettertext');
    if(s.ends[which])para('きみの角笛　　'+L.kana(s.ends[which].words),'answerline');
    const a=row();
    for(const route of Object.keys(s.ends))btn(a,'もう一度見る　'+names[route],()=>beginFinale(route,'meet',true));
    const b=row();
    btn(b,'手紙を読み返す',()=>lastLetter(null));btn(b,'ことば帖',()=>J.open(s.book,V.words(s.latest),save));
    if(Object.keys(s.ends).length===1)para('もうひとつ、いっしょに踊る方法があるみたい。','hinttext');
    const c=row();btn(c,'もう一度誘う',()=>begin(27));btn(c,'場面を選ぶ',()=>choose(true));btn(c,'表紙へ',title);
    if(!s.done)btn(c,'旅に戻る',continueMain);
    primary('あそび野へ　›',enterField);
  }
  // あそび野は本編と保存先を分ける。履歴を借りても、本編の盤面には書き込まない。
  function enterField(){
    if(!unlocked()||mainSave)return;
    close();mainSave=s;
    let stored;
    try{stored=JSON.parse(localStorage.getItem(meadowKey));}catch{}
    s=stored?.stage===28&&stored.world?.stage===28&&V.areas[stored.world.area]?stored:
      {...blank(),stage:28,latest:28,book:V.copy(mainSave.book),skipped:{},encore:{}};
    for(const k of preferences)s[k]=mainSave[k];
    if(!s.world)s.world=V.setup(28);
    resume();
  }
  function leaveField(){
    save();s=mainSave;mainSave=null;close();
  }
  function changeArea(i){
    close();s.world=V.setup(28,{area:i});s.line=[];s.previous=[];s.undo=[];s.lastBorrowed=null;
    resume();say('初めの姿に戻ったよ。記録は残るよ。');
  }
  function meadowMenu(){
    paper('あそび野　｜　'+V.areas[s.world.area].name);
    para('全部の札で自由に実験しよう。場所を選ぶと舞台は最初の姿に戻るよ。本編の続きと記録はそのまま。','hinttext');
    const places=row();V.areas.forEach((area,i)=>btn(places,i===s.world.area?'ここを初めに戻す':area.name,()=>changeArea(i)));
    const a=row();
    btn(a,'旅の声を借りる',borrow);
    btn(a,'あそび野の履歴',()=>log(false));
    btn(a,'ことば帖',book);
    const b=row();
    btn(b,s.skipped[s.world.area]?'お願いを聞く':'お願いをしまう',()=>{
      s.skipped[s.world.area]=!s.skipped[s.world.area];close();save();render();
    });
    btn(b,'一手戻す',()=>{close();undo();}).disabled=!s.undo.length;
    settings();
    const c=row();btn(c,'本編に戻る',continueMain);btn(c,'表紙へ戻る',title);
  }
  function borrow(){
    paper('旅の声を借りる');
    para('本編で実際にふいた文だよ。今は誰に届くかな？','hinttext');
    const cards=add(body,'div','','references'),seen=new Set();
    for(const {event:e} of mainSave.book.records){
      if(e.speaker!=='me'||seen.has(e.tokens.join())||!e.targets.length)continue;
      seen.add(e.tokens.join());
      const section=add(cards,'section','','reference');
      add(section,'small',V.scene(e.stage).name+' ／ きみ');group(section,e.tokens);
      add(section,'div','あのとき　'+e.targets.map(t=>V.names[t.id]).join('・'));
      btn(add(section,'div','','row'),'この声を写す',()=>{
        loadLine(e.tokens);s.lastBorrowed={tokens:e.tokens,who:e.targets.map(t=>V.names[t.id]).join('・')};save();
      });
    }
    btn(row(),'広場へ戻る',close);
  }
  function playResult(e){
    const area=V.areas[s.world.area];
    if(!e)return result('どんなお願いにする？',story().prompt);
    if(e.thanks)return result(V.names[area.who]+'がにっこり！','「ありがとう！」ボータムのほっぺも、ほんのり赤い。');
    if(e.borrowed)return result('同じことばで……','あのとき　'+e.borrowed+'\n今　'+(e.targets.map(t=>V.names[t.id]).join('・')||'だれもいない'));
    if(e.kind==='act'&&e.targets.some(t=>t.changed&&t.id==='giant'))return result('ボータムも！',V.report(e));
    return result(e.kind==='look'?'指さし':'きみの実験',V.report(e));
  }
  function menu() {
    if(outside())return meadowMenu();
    paper('谷の旅じたく');
    para(story().name+'　'+story().intro,'hinttext');
    const a=row();btn(a,'おばあちゃんの手紙',letter);btn(a,'ことば帖',book);btn(a,'発言の履歴',()=>log(false));
    const b=row();
    btn(b,'一手戻す',()=>{close();undo();}).disabled=!s.undo.length;
    btn(b,s.stage>=20&&s.stage<=22?'この時刻をやり直す':'この場面をやり直す',()=>begin(s.stage,s.carry));
    btn(b,'場面を選ぶ',choose);
    if(unlocked())btn(row(),'旅の余韻とあそび野',()=>album());
    if(s.carry&&s.stage<17)btn(b,'標準に戻す',()=>begin(s.stage));
    settings();
    btn(row(),'表紙へ戻る',title);
  }
  function settings(){
    const o=row();
    for(const [prop,label] of [['gloss','札の説明'],['fast','早送り'],['still','動きを減らす']]){
      const show=()=>label+'　'+(s[prop]?'入':'切');
      const button=btn(o,show(),()=>{s[prop]=!s[prop];button.textContent=show();tempo();tiles();save();});
    }
    para('1〜9、0、-、^、¥（または Y）で札を追加。文の札を選んで交換、または前後に挿入。ラがあれば「前だけ指さし」で下書きを残して調べられるよ。Enter でふく、Backspace で消す。Z 戻す、O お手本、N ことば帖、H ヒント。');
  }
  function hints(){
    if(outside()){
      paper('ためしてみよう');
      para('何も決めず、すきな札を選んでみよう。身につけた性質は、次に呼ぶ名前にもなるよ。小さなお願いを聞かなくても大丈夫。');
      para('一枚で指さし → ラを入れて光を贈る → 光るものを指してみよう。絵が重なったら「一手戻す」や場所の選び直しも使えるよ。','hinttext');
      const r=row();btn(r,'旅の声を借りる',borrow);btn(r,'場所を選ぶ',meadowMenu);return;
    }
    paper('何に困っている？');
    const a=row(), sc=story(), prev=s.previous;
    const answer=V.advice(s.world);
    const text=add(body,'p',answer.done?answer.why:sc.observe||V.status(s.world),'hinttext');
    if(sc.observe)btn(a,'見直す',()=>text.textContent=sc.observe);
    const info=[
      [sc.observe?'どうしたい？':'願い',sc.goal+'。'+V.status(s.world)],
      ['どの札？',answer.clue||sc.clue],
      ['組み立て方',answer.shape||sc.shape],
      ['いまの結果',prev.length?prev.map(e=>V.names[e.speaker]+'　'+V.report(e)).join('\n')+'\n'+V.status(s.world):'まだきみはふいていないよ。'+sc.prompt],
      ['こじれたら','一手戻すと、ほかの人の返事も含めて発言前の姿に戻るよ。場面を初めからやり直しても、ことば帖は残るよ。']
    ];
    for(const [label,help] of info){
      if(answer.done&&(label==='どの札？'||label==='組み立て方'))continue;
      btn(a,label,()=>text.textContent=help);
    }
    if(!answer.done) primary('一手の全文と理由を見る',()=>{
      paper('次の一手');
      if(answer.restore){
        para(answer.why);primary('標準に戻す',()=>begin(s.stage));return;
      }
      s.seenExample=answer.tokens.join();save();
      para(L.kana(answer.tokens),'answerline');para(answer.why);
      if(answer.more)para('まずはここまで。ふいたあと、次の一手をもう一度開けるよ。','hinttext');
      primary('机にならべる',()=>loadLine(answer.tokens));
    });
    const b=row();btn(b,'一手戻す',()=>{close();undo();}).disabled=!s.undo.length;
    btn(b,'標準に戻す',()=>begin(s.stage));
  }
  function pic(parent,snap) {
    const canvas=add(parent,'canvas');
    canvas.width=184;canvas.height=136;
    const c=canvas.getContext('2d');
    Art.thumb(c,snap,0,0,184,136,0,{stage:s.stage});
  }
  function pair(parent,c){
    pic(parent,c.before);
    if(c.changed){parent.insertAdjacentHTML('beforeend',icon('right'));pic(parent,c.after);}
  }
  // 広場の願い。各札を押すと現在と望む姿を並べられる。見本の絵には記録を作らない。
  function requests(){
    if(s.stage===25)return hints();
    const list=V.wishes(s.world);
    paper(story().name+'　｜　みんなの願い');
    const cards=add(body,'div','','requests');
    for(const id of new Set(list.map(t=>t.target))){
      const group=list.filter(t=>t.target===id), first=group[0];
      const panel=add(cards,'section','','request');
      add(panel,'strong',V.names[first.by]+' のお願い');
      const figures=add(panel,'div','','figures');
      const [now,want]=V.picture(s.world,id);
      for(const [label,snap] of [['いま',now],['こうなったら',want]]){
        const f=add(figures,'div');pic(f,snap);add(f,'small',label);
      }
      for(const t of group){
        add(panel,'div',(t.ok?'✓ ':'○ ')+t.label,t.ok?'met':'open');
        add(panel,'small',t.text);
      }
      if(s.stage===24&&id==='snail')add(panel,'small','殻にだけ灯りを。小屋・花・小鳥は暗いまま。');
      if(s.stage===24&&id==='flower')add(panel,'small','雨の好きな花と殻、どちらにもしずくを。');
      if(id==='bread')add(panel,'small','ふわふわにするか、かたさを取ればちぎれるよ。');
      if(id==='tree'&&s.stage===21)add(panel,'small','根を土につけてくれたら、影絵ができるよ。');
    }
    const a=row();btn(a,'ヒント',hints);btn(a,'広場へ戻る',close);
  }
  function showWishes(world){
    const host=$('wish'), items=V.wishes(world);
    $('game').classList.toggle('festival',world.stage>=17&&world.stage<=28);
    if(outside()){
      host.replaceChildren();
      const i=world.area, q=V.areas[i];
      const b=btn(host,s.skipped[i]?'自由にあそぼう　›':s.encore[i]?'✓ ありがとう！　›':V.names[q.who]+'「'+q.ask+'」',meadowMenu,'requestTag');
      b.disabled=locked;return;
    }
    if(!items.length){host.innerHTML=icon('flag')+story().goal;return;}
    host.replaceChildren();
    const compact={bell:'澄んだ鐘',rock:'岩は静か',bird:'鳥は静か',scare:'かかし踊る',roots:'木は歩かず',light:'木が光る'};
    for(const q of items){
      const button=btn(host,'',requests,'requestTag'+(q.ok?' met':''));
      button.dataset.wish=q.id;button.disabled=locked;
      button.setAttribute('aria-label',V.names[q.by]+'の願い '+q.label+(q.ok?' 達成':' これから')+'　絵で見る');
      button.title=world.stage===25?'ボータムの様子とヒント':'いまと願いの絵を見る';
      add(button,'i',q.ok?'✓':'○');
      const lines=add(button,'span');
      add(lines,'small',V.names[q.by]+' ›');
      add(lines,'b',q.label,'full');
      add(lines,'b',[19,21].includes(world.stage)?compact[q.id]:q.label,'short');
    }
  }
  // 見本は観察時の話者と姿のまま。二つの文のうち写す側は本人が決める。
  function comparisons(){
    const m=s.models, wins=s.wins;
    const ref=(stage,words)=>({stage,tokens:words.split(' '),sample:true});
    // 別解では成功時の末尾が消灯などのこともある。比較に使える部分を先に示す。
    const mist=wins[8], mill=wins[9];
    const left=mist?.tokens.slice(0,mist.tokens.indexOf('ra')).join()==='mur,nu,tio';
    const right=mill?.tokens.slice(mill.tokens.indexOf('ra')).join()==='ra,nu,lil';
    const bell=s.bellCall;
    const cue=bell||m['19:1'];
    const lists={
      7:[m['7:0'],m['7:1']],
      8:[wins[7],m['8:0']],
      9:[m['9:0'],m['9:1'],wins[5]],
      10:[left?mist:ref(8,'mur nu tio ra luk'),right?mill:ref(9,'gat ra nu lil'),
          !left&&mist,!right&&mill,m['10:0']],
      11:[m['11:0'],m['11:1']],
      12:[m['12:0'],m['12:1'],m['12:again'],m['12:reply']],
      13:[m['13:0'],m['13:1']],
      14:[m['13:1'],m['14:0'],wins[13],s.history.find(e=>e.stage===14&&e.tokens.join()==='io')],
      15:[m['15:0'],m['15:1'],m['15:again'],wins[14]],
      16:[m['16:0'],m['16:1'],m['13:0'],wins[14]],
      17:[m['17:0'],m['9:1'],wins[9]],
      18:[m['18:0'],m['17:0'],wins[17]],
      19:[m['19:1'],m['19:2'],m['19:0'],wins[16],wins[7]],
      20:[cue,m['20:1'],m['19:2'],m['20:0'],wins[3],wins[19]!==cue&&wins[19]],
      21:[m['21:0'],wins[18],m['18:bow'],m['11:1'],wins[14]],
      22:[m['22:0'],wins[21],wins[5],m['15:1']],
      23:[m['23:0'],m['14:0'],wins[4]],
      24:[m['24:0'],m['24:1'],m['12:0'],wins[9]],
      25:[m['25:0'],wins[1],wins[3],wins[18]],
      26:[m['26:0'],m['26:1'],m['23:0'],wins[14]],
      27:[m['27:0'],m['12:reply'],wins[12],wins[11]]
    };
    return (lists[s.stage]||[]).filter(Boolean);
  }
  function group(parent,tokens) {
    const line=add(parent,'div','','syntax');
    const split=tokens.indexOf('ra');
    const half=(arr,label)=>{
      const band=add(line,'div','','half');
      add(band,'small',label);
      const row=add(band,'div','','slips');
      arr.forEach((id,i)=>{
        const b=add(row,'b',L.WORDS[id].kana,arr[i-1]==='nu'?'linked':'');
        b.dataset.id=id;
      });
      if(!arr.length)add(row,'small','みんな');
    };
    half(split<0?tokens:tokens.slice(0,split),'どれに');
    if(split>=0)half(tokens.slice(split),'どうする');
  }
  function compare(){
    if(outside())return borrow();
    const refs=comparisons();
    if(!refs.length)return log(true);
    paper(story().name+'　｜　見比べる');
    if(s.stage===10)para('霧の道では誰に？　水車では何を頼んだ？　朱の線は、ヌとその次の一枚を結ぶよ。','hinttext');
    else if(s.stage===14)para('同じ「イオ」。声の主と、そのときのひもの先は？','hinttext');
    else if(s.stage===19)para('二度の指さしに、両方とも入ったのは？','hinttext');
    else if(s.stage===20)para(s.bellCall?'緑の「どれに」を「前だけ写す」で写そう。今も鐘だけを指すか、ふいて確かめられるよ。':'音合わせの岩と、今のパン。同じ札が指したのは、どちらも地上のものと空の鐘だね。','hinttext');
    else if(s.stage===21)para('踊り始めたとき、踊りを終えたとき。ラの右で変わったのは？','hinttext');
    else if(s.stage===22)para('月の高さと明るさ。どちらを変えたい？','hinttext');
    if(story().observe)para(story().observe,'hinttext');
    const cards=add(body,'div','','references');
    for(const e of refs){
      const box=add(cards,'section','','reference');
      add(box,'small',V.scene(e.stage).name+' ／ '+(e.sample?'言い方の例':V.names[e.speaker]));
      group(box,e.tokens);
      if(e.targets){
        const names=e.targets.map(c=>V.names[c.id]).join('・');
        add(box,'div',names?'→ '+names:'対象なし','selected');
        for(const c of e.targets.filter(t=>t.before.owner||t.after.owner)){
          const tag=snap=>J.owner(snap);
          const owners=c.before.owner===c.after.owner?tag(c.before):tag(c.before)+' → '+tag(c.after);
          add(box,'small',V.names[c.id]+'　'+owners);
        }
      }
      const a=add(box,'div','','row');
      btn(a,'ならべる',()=>loadLine(e.tokens));
      const split=e.tokens.indexOf('ra');
      if(e.speaker==='giant')btn(a,'声を聞く',()=>listen(e.tokens,e.speaker));
      if(split>0)btn(a,'前だけ写す',()=>loadLine(e.tokens.slice(0,split)));
    }
    btn(row(),'ほかのお手本を見る',()=>log(true));
  }
  function log(demos) {
    paper(demos?'お手本を選ぶ':'発言の履歴');
    para('絵はそのときの姿。今の谷で同じことばをふくと、届く相手が変わることも。');
    const a=row();btn(a,demos?'自分の発言と返事へ':'住民のお手本へ',()=>log(!demos));
    if(comparisons().length)btn(a,'今の場面で見比べる',compare);
    const list=demos?Object.values(s.models).reverse():s.history;
    if(!list.length)para('まだ記録がないよ。角笛をふいてみよう。');
    for(const e of list){
      const entry=add(body,'div','','entry');
      add(entry,'small',V.scene(e.stage).name+'　／　'+V.names[e.speaker]+(e.helped?'（一手例を見た文）':''));
      add(entry,'div',L.kana(e.tokens),'answerline');
      add(entry,'p',V.report(e));
      for(const r of e.targets) {
        const t=add(entry,'div','','trace');
        const ownership=(r.before.owner||r.after.owner)?'\n'+J.owner(r.before)+(r.before.owner!==r.after.owner?' → '+J.owner(r.after):''):'';
        add(t,'span',V.names[r.id]+'　'+(e.kind==='look'?'指さし':V.describe(r))+(r.cant&&r.changed?'（一部届かず）':'')+ownership);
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
    return pinned||[null,m['1:1'],m['1:1'],m['2:0'],m['4:0'],m['5:0'],m['6:0'],m['7:0'],
      s.wins[7]||m['8:0'],m['9:1'],s.wins[8]||m['10:0'],m['11:1'],m['12:0'],m['13:0'],
      m['14:0'],m['15:1'],m['16:1'],m['17:0'],m['18:0'],m['19:1'],m['20:1'],
      (s.stage===21&&W.get(s.world,'tree').a.living&&m['18:bow'])||m['21:0'],m['22:0'],
      m['23:0'],m['24:0'],m['25:0'],m['26:1'],m['27:0'],s.previous[0]][s.stage];
  }
  function showModel(e) {
    const examples=$('examples');
    examples.replaceChildren();
    const head=add(examples,'span','','panel-head');
    add(head,'span',!locked&&outside()?'旅の声を借りる':!locked&&s.stage>=7?'見比べる':e?.speaker==='me'?'きみの記録':'お手本');
    add(head,'small',e?V.names[e.speaker]+'　›':'旅のひとこま');
    if(!e){add(examples,'span',outside()?'旅の声を、今の仲間へ':'耳をすませて……');return;}
    const line=add(examples,'span');line.id='modelWords';
    if(outside()&&e.tokens.length>4)line.classList.add('extended');
    e.tokens.forEach((id,i)=>add(line,'b',L.WORDS[id].kana,e.tokens[i-1]==='nu'?'linked':'').dataset.id=id);
    if(s.stage>=7&&!locked) {
      const summary=e.targets.map(q=>V.names[q.id]).join('・');
      add(examples,'span',V.scene(e.stage).name+'　'+(summary?'→ '+summary:''),'summary');
    }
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
    $('game').classList.toggle('many',s.stage>=7);
    ids().forEach((id,i)=>{
      const k=L.WORDS[id];
      const tile=btn(tiles,'',()=>pick(id),'tile');tile.dataset.id=id;
      add(tile,'small',i===12?'Y':keys[i]);add(tile,'b',k.kana);
      const points=Stage.wordCurve(id,.62).map(([x,y])=>[x*64+2,y+8].join(',')).join(' ');
      tile.insertAdjacentHTML('beforeend','<svg viewBox="0 0 68 16" class="tone" aria-hidden="true"><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      if(s.gloss){
        const text=J.short(s.book,id);
        const em=add(tile,'em',text);
        if(text.length>4)em.className='lengthy';
      }
      tile.disabled=locked;
    });
  }
  function phrase(tokens=s.line,active=-1) {
    const l=$('line');l.replaceChildren();
    l.classList.toggle('long',tokens.length>5);
    const split=tokens.indexOf('ra');
    $('probe').hidden=locked||split<1||s.stage<7;
    const editor=$('editing');
    editor.replaceChildren();editor.hidden=locked||sel<0;
    if(!editor.hidden){
      add(editor,'span',insertion?'挿す札を選ぼう':'札を選んで交換');
      for(const [label,at] of [['前に挿す',-1],['後ろに挿す',1]]){
        const b=btn(editor,label,()=>{insertion=at;phrase();},insertion===at?'chosen':'');
        b.disabled=tokens.length>=9;
      }
      btn(editor,'閉じる',()=>{sel=-1;insertion=0;phrase();},'');
    }
    if(!tokens.length)add(l,'span',locked?'耳をすませて……':s.stage===2&&!s.previous.length?'「ムル」一枚で指さし':'下の札を選んで、ことばをつくろう','placeholder');
    tokens.forEach((id,i)=>{
      const b=btn(l,L.WORDS[id].kana,()=>{sel=sel===i?-1:i;insertion=0;phrase();},'word'+(active===i?' active':sel===i?' sel':''));
      b.dataset.id=id;b.disabled=locked;
      if(tokens[i-1]==='nu')b.classList.add('linked');
      if(s.stage>=7&&split>=0&&i>split)b.classList.add('gift');
      if(i===sel&&insertion)b.classList.add(insertion<0?'insertBefore':'insertAfter');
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
    if(sel>=0){
      if(insertion)s.line.splice(sel+(insertion>0?1:0),0,id);
      else s.line[sel]=id;
      sel=-1;insertion=0;
    }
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
    $('blow').focus({preventScroll:true});
    if(s.stage===2&&tokens.join()==='gat,ra,tio') result('一枚だけ替える','文の「ガト」を押して、下の札を選ぼう。浮かせる部分は残してね。');
  }
  function plazaResult(e){
    const n=s.stage, a=id=>W.get(s.world,id).a, list=V.wishes(s.world);
    const lost=list.find(t=>e.lost?.includes(t.id));
    const got=list.filter(t=>e.gained?.includes(t.id));
    const changed=id=>e.targets.some(t=>t.id===id&&t.changed);
    if(e.kind!=='act')return result(e.kind==='look'?'指さし':'きみの声',V.report(e));
    if(!e.targets.some(t=>t.changed))return result('きみの声',V.report(e));
    let text='';
    if(n===17&&changed('scare')&&a('scare').water&&!e.targets.find(t=>t.id==='scare').before.a.water)text='麦わらの袖からしずくが落ちた！';
    if(n===18&&lost)text=lost.text+'もう一度、命を贈ろう。';
    if(n===19){
      if(a('rock').sound)text='岩から、ころころ音が！　岩の音だけ止められる？';
      else if(V.singing(W.get(s.world,'bird')))text='小鳥にも音が届いたよ。空にいる、命のある子だね。';
    }
    if(n===19||n===20){
      const b=a('bell');
      if((changed('bell')||!text)&&(!b.stone||b.fluffy))
        text=(!b.stone?'鐘のかたさがなくなった！':b.sound?'ぽふっ。鐘の毛で音がこもった。':'鐘までふわふわ！')+
          (b.fluffy?(!b.stone?'鐘だけ毛を外して、かたさも戻そう。':'鐘だけ毛を外そう。'):'鐘にかたさを戻そう。');
      if(n===20&&changed('bread')&&a('bread').sound&&!e.targets.find(t=>t.id==='bread').before.a.sound)text='「歌うパンだ！」パン屋さんが耳をすませた。'+text;
    }
    if(n===21){
      const tree=a('tree');
      if(tree.sky)text='根っこが宙ぶらりん！　木を土に戻そう。';
      else if(tree.living)text=(tree.light?'灯りはそのまま。':(a('scare').living?'木まで踊った！　':'木が歩いた！　'))+'影絵のうさぎが逃げちゃう。木だけお休み。';
      else if(!tree.light&&a('scare').living)text='踊りは始まった！　あとは根を張った木に灯りを。';
      else if(!a('scare').living)text='庭師さんが袖を引いた。かかしも起きてくれるかな？';
    }
    if(n===22){
      if(!a('moon').light)text=(a('moon').sky?'月が暗くなった。':'地上に来たけど、暗いね。')+'まずは月に灯りを戻そう。';
      else if(a('moon').sky)text='月の光はそのままでいいよ。変えたいのは高さだね。';
      else if(e.targets.filter(q=>q.before.a.sky&&!q.after.a.sky).length>1)text='小さな輪が大きく広がった！　みんな一緒においで。';
    }
    if(V.won(s.world)){
      if(!text||n<20)text=V.after(s.world);
      return result('願いがかなった！',text);
    }
    const head=lost?lost.label+'　もう一度':got.length?got.map(t=>t.label).join('・')+' ✓':'きみの声';
    result(head,text||V.report(e)+' '+V.status(s.world));
  }
  function mountainResult(e){
    const w=s.world, n=s.stage, a=id=>W.get(w,id).a;
    if(e.kind!=='act')return result(e.kind==='look'?'指さし':'きみの声',V.report(e));
    if(V.won(w))return result(n===27?'手が届きそう！':'気持ちが通じた！',V.after(w));
    if(!e.targets.some(t=>t.changed))return result('ボータムが首をかしげた',V.report(e));
    const lost=V.wishes(w).find(q=>e.lost?.includes(q.id));
    let text=V.status(w);
    if(n===23&&a('me').light&&e.targets.some(t=>t.id==='me'&&t.changed&&!t.before.a.light))text='光ったのは、きみ。あの声がしたとき、ひもの先には何があった？';
    if(n===24){
      if(!a('snail').water||!a('flower').water)text=(!a('snail').water?'殻':'花')+'まで乾いちゃった。小屋と違うところで呼べるかな？';
      else if(a('snail').light&&!a('hut').light&&!a('flower').light&&!a('bird').light)text='光る殻が、雨漏りの小屋を照らしているよ。';
      else if(a('hut').light||a('flower').light||a('bird').light)text='小鳥が目をぱちぱち。殻だけを道しるべにしよう。';
      else if(!a('hut').water)text='小屋が乾いた！　まだぬれているすみかに、灯りを。';
    }
    if(n===25){
      const p=W.get(w,'peak');
      if(p.size>p.base||p.a.water)text='ずしん。重くなったみたい。かたいままでも、支えずにすむ方法は？';
      else if(p.a.sound)text='ごろん、ごろん。山まで低い声で歌ってる。でも、片手はまだふさがってる。';
      else text=V.report(e)+'　まだ手を離せない。';
    }
    if(n===26&&W.get(w,'flower').owner==='me')text='花のひもが、きみの手に。今の「イオ」は誰を指すかな？';
    if(n===27&&a('me').living&&a('giant').living&&a('giant').sky)text='ふわっ。頭の木まで星に届きそう！　目の高さはどうかな。';
    result(lost?lost.label+'　もう一度':e.gained?.length?'届いたよ':'きみの声',text);
  }
  function render(){
    const sc=story(), n=s.stage, win=!locked&&V.won(s.world);
    $('chapter').innerHTML=outside()?'<b>あそび野</b>'+V.areas[s.world.area].name:'<b>'+chapter(n)+'</b>'+sc.name;
    showWishes(s.world);
    $('rail').classList.toggle('done',win);$('next').hidden=!win;
    $('next').textContent=outside()?'':n===finalStage?'このまま踊る':n===15?'手紙を開く　›':sc.chapter!==V.stages[n+1].chapter?chapter(n+1)+'へ　›':'次の場面へ　›';
    const e=model(); showModel(e);
    $('copy').textContent=locked?(quick?'早送り中':'早送り　»'):'ならべる';
    $('copy').disabled=!locked&&!e;
    for(const id of ['settings','notes','hint','examples','result'])$(id).disabled=locked;
    $('undo').disabled=locked||!s.undo.length;
    $('notes').classList.toggle('fresh',!locked&&!!s.fresh);
    tiles();phrase();
    if(locked)return;
    const [last,reply]=s.previous;
    if(outside())return playResult(last);
    if(n>=23&&last)return mountainResult(last);
    if(n>=17&&n<=22&&last)return plazaResult(last);
    if(n===20&&!s.comparisonShown){
      result('「見比べる」を押すと',s.bellCall?'音合わせで鐘を選んだ「どれに」を写せるよ。パンは空にいるかな？':'音合わせの岩と、今のパンを比べよう。どちらも鐘と同じ仲間だよ。');
      return;
    }
    if(reply&&n===6){
      const lit=reply.targets.map(c=>V.names[c.id]);
      result('きみ → おばあさん',(lit.length>2?lit.length+'つ':lit.join('と'))+'が光った。\n枕まで届き、おばあさんが消したよ。');
    }
    else if(reply)result('男の子の呼び声',V.report(reply));
    else if(win)result('できた！',V.after(s.world));
    else if(!last)result('やってみよう',sc.prompt);
    else if(n===2&&last.kind==='look'&&last.tokens.join()==='mur')result('羊と雲を指した！',pinned?'岩を浮かせた文の、頭の札だけ替えてみよう。':'「ならべる」で岩の文を写そう。頭の札だけ替えられるよ。');
    else if(n===2&&last.kind==='none'&&last.tokens[0]==='gat')result('ここには岩がない','「ムル」だけでふいて、羊を指せるか試そう。');
    else if(last.targets.some(c=>c.id==='cloud'&&c.changed&&!c.before.a.stone&&c.after.a.stone))
      result('ずしん……？','雲が石になった！　'+(W.get(s.world,'cloud').a.sky?'重くても、空の仲間のままだ。':'石の雲が地面にごろん。'));
    else if(last.targets.some(c=>c.id==='me'&&c.changed&&!c.before.a.stone&&c.after.a.stone))
      result('こつん、こつん','きみまで石みたいにかたい！　一手戻して、相手を調べてみよう。');
    else result(last.kind==='look'?'指さし':'きみの声',V.report(last)+(n>=6&&last.kind==='act'?'\n'+V.status(s.world):''));
  }
  function lock(){
    locked=true;quick=false;sel=-1;insertion=0;$('notice').hidden=true;tempo();render();
  }
  function unlock(){
    locked=false;quick=false;
    if(V.won(s.world)&&!s.cleared.includes(story().id))s.cleared.push(story().id);
    tempo();render();save();
  }
  function showStage(){
    mode='play';$('game').className='';pinned=null;sel=-1;
    sound();tempo();music();
  }
  async function speak(event,world){
    result(V.names[event.speaker]+'の声',L.kana(event.tokens));
    await Stage.speak(event,world,i=>phrase(event.tokens,i));
    if(world.stage>=17)showWishes(world);
    Sound.valley(world);
    const before=ids().map(id=>J.comment(s.book,id));
    J.record(s.book,event);
    if(ids().some((id,i)=>J.comment(s.book,id)!==before[i]))s.fresh=true;
    result(V.names[event.speaker],V.report(event));
  }
  async function begin(n,carry=null){
    close();s.continuation=0;s.inFinale=null;s.invitation=null;s.stage=n;s.done=false;s.latest=Math.max(s.latest,n);
    if(n===26||n===27)carry={memory:s.memory};
    s.carry=carry?V.copy(carry):null;s.world=V.setup(n,carry);
    s.line=[];s.previous=[];s.undo=[];s.seenExample=null;
    showStage();lock();
    Stage.place(s.world,n===1,true);result(V.chapters[story().chapter],story().intro);
    await Stage.wait(n===3?2.7:1.85);
    const ownCalls=s.book.records.filter(r=>r.event.speaker==='me').map(r=>r.event);
    const demos=[...story().demo.entries()];
    // 前の課題で通らなかった文法には、友だちの指さしで再会する。
    if(n===12&&!ownCalls.some(e=>e.targets.length&&L.parse(e.tokens).np.length>1))
      demos.push(['again',['kid','hol tam']]);
    if(n===15&&!ownCalls.some(e=>e.tokens[0]==='io'&&e.targets.some(r=>r.before.owner==='me')))
      demos.splice(1,0,['again',['kid','io']]);
    for(const [i,[speaker,str]] of demos){
      const ev=V.execute(s.world,str.split(' '),speaker);
      showModel(ev);
      await speak(ev,s.world);
      s.models[n+':'+i]=ev;
      if(n===1&&i===0){
        result('目が合った！','「ボー タム」……手紙の最初と同じだ。山のひとが、こっちを見てる。');
        await Stage.wait(2.05);
      }
      await Stage.wait(.48);
    }
    if(n===15)await Stage.depart();
    V.enter(s.world);Sound.valley(s.world);
    if(n!==1)Stage.sync(s.world);
    if(n===1){
      Stage.drop(s.world);
      result('ごろごろ！','あっ、もう一つ。今度はきみが角笛をふく番だ。');
      await Stage.wait(1.15);
    }
    unlock();
    if(n===20&&!s.comparisonShown){s.comparisonShown=true;save();}
  }
  function resume(){
    showStage();Stage.place(s.world);render();save();
  }
  async function blow(prefix=false){
    prefix=prefix===true;
    if(locked)return;
    if(!s.line.length)return say('下の札を一枚、選んでみよう。');
    const tokens=prefix?s.line.slice(0,s.line.indexOf('ra')):s.line;
    s.undo.unshift({world:V.copy(s.world),line:s.line.slice(),previous:s.previous,invitation:s.invitation||null});
    s.undo.length=Math.min(s.undo.length,20);
    if(!prefix)s.line=[];
    lock();
    const newlyPossible=!V.won(s.world);
    const first=V.copy(s.world);
    V.execute(first,tokens);
    const prior=V.ending(s.world),asked=V.wishFulfilled(s.world);
    const events=V.turn(s.world,tokens);
    if(s.stage===27&&prior!==V.ending(s.world))s.invitation=V.ending(s.world)?{tokens:tokens.slice()}:null;
    if(outside()&&s.lastBorrowed?.tokens.join()===tokens.join())events[0].borrowed=s.lastBorrowed.who;
    if(outside()&&!prefix)s.lastBorrowed=null;
    if(s.seenExample===tokens.join())events[0].helped=true;
    await speak(events[0],first);
    if(events.length>1&&s.stage===6){
      await Stage.wait(.65);
      W.get(first,'granny').a.living=true;
      result('そのあと……','光が枕に届いて、おばあさんが目を覚ました！');
      await Stage.wake(first);
      const second=V.copy(s.world);W.get(second,'granny').a.living=true;
      await speak(events[1],second);
      await Stage.wait(.32);
    }else if(events[1]){
      await Stage.wait(.45);
      await speak(events[1],s.world);
      s.models['12:reply']=events[1];
    }
    if(newlyPossible&&V.won(s.world))s.wins[s.stage]=events[0];
    if(s.stage===19&&events[0].targets.length===1&&events[0].targets[0].id==='bell'&&
      tokens.indexOf('ra')>0&&events[0].gained.includes('bell'))s.bellCall=events[0];
    s.previous=events;s.history.unshift(...events);s.history.length=Math.min(48,s.history.length);
    if(outside()&&!asked&&V.wishFulfilled(s.world)&&!s.skipped[s.world.area]&&!s.encore[s.world.area]){
      events[0].thanks=true;s.encore[s.world.area]=true;Sound.play('cheer');
      Stage.lightRing(V.areas[s.world.area].who,1.45);
    }
    Stage.settle(s.world,V.won(s.world)||!!events[0].thanks);Sound.valley(s.world);
    unlock();
  }
  function undo(){
    if(locked||!s.undo.length)return;
    const back=s.undo.shift();Object.assign(s,back);sel=-1;
    Stage.place(s.world);Sound.valley(s.world);Sound.play('unpick');render();save();say('一手戻したよ。ことば帖の記録は残るよ。');
  }
  async function next(){
    if(locked||!V.won(s.world))return;
    if(s.stage===finalStage){beginFinale(V.ending(s.world));return;}
    if(s.stage===22){
      paper('第五章　まつりの夜');
      para('とん、ととん。大きな指が、わたしの足音をまねる。\nいつも、わたしのお願いを聞いてくれた。\n「ねえ、ボータム。きみのお願いも、聞かせてよ」','lettertext');
      primary('第六章へ　›',()=>begin(23));return;
    }
    if(s.stage===25)s.memory=W.snap(W.get(s.world,'peak'));
    if(s.stage===15){
      if(s.previous[0]?.tokens.join()!=='io,ra,tio'){
        lock();
        const guest=V.copy(s.world);
        Object.assign(W.get(guest,'kid'),{ghost:false,x:1030,y:250,sy:140});
        Stage.sync(guest);
        const ev=V.execute(guest,['io','ra','tio'],'kid');
        await speak(ev,guest);
        s.models['15:echo']=ev;
        Stage.sync(s.world);unlock();
      }
      letter(true);return;
    }
    if(s.stage===18){
      lock();
      const guest=V.copy(s.world);
      const bow=V.execute(guest,['yom','ra','nu','tam'],'gardener');
      if(bow.targets.some(t=>t.id==='flower')&&!bow.targets.some(t=>W.SPECIES[t.before.sp].person)){
        result('庭師の声','「楽しかったね。お花さん、根っこを土に戻そうか」');
        await Stage.wait(1.6);
        await speak(bow,guest);s.models['18:bow']=bow;
        result('もう一度、土の中へ','ヌ タム。足がすっと消えた。灯りやほかの性質には触れないよ。');
        await Stage.wait(1.85);
      }
    }
    if(s.stage<=2||[6,11].includes(s.stage)){
      lock();result('さあ、先へ',V.after(s.world));await Stage.leave();
    }
    // 同じ屋台の空が染まる。演出のための入力待ちや、前の時刻の判定は残さない。
    if((s.stage===20||s.stage===21)&&!s.fast&&!s.still&&Element.prototype.animate){
      const view=$('view'), old=view.cloneNode(false);
      old.removeAttribute('id');old.setAttribute('aria-hidden','true');
      old.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      old.getContext('2d').drawImage(view,0,0);
      $('land').appendChild(old);
      const fade=old.animate([{opacity:1},{opacity:0}],{duration:780,easing:'ease-in-out'});
      fade.onfinish=fade.oncancel=()=>old.remove();
    }
    begin(s.stage+1,[4,13].includes(s.stage)?s.world:null);
  }
  $('next').onclick=next;
  $('copy').onclick=()=>{
    if(locked){quick=true;tempo();$('copy').textContent='早送り中';return;}
    if(model())loadLine(model().tokens);
  };
  $('settings').onclick=menu;$('notes').onclick=book;$('hint').onclick=hints;
  $('probe').onclick=()=>blow(true);
  $('examples').onclick=compare;$('result').onclick=()=>log(false);
  $('erase').onclick=erase;$('undo').onclick=undo;$('blow').onclick=blow;
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey||modal.open||J.isOpen())return;
    Sound.init();
    if(mode!=='play'||locked)return;
    const k=e.key.toLowerCase();
    const fn={n:book,h:hints,o:compare,escape:menu,z:undo,enter:blow,backspace:erase}[k];
    if(k==='enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!e.target.matches('.tile,.word'))return;
    if(fn){e.preventDefault();fn();}
    else if(k.length===1){
      const id=ids()[keys.indexOf(k==='='?'^':k==='y'||k==='\\'||k==='￥'?'¥':k)];
      if(id){
        e.preventDefault();
        // 窓を閉じた直後も、札のキーを押したら Enter は角笛に戻す。
        $('tiles').querySelector('[data-id="'+id+'"]').focus({preventScroll:true});
        pick(id);
      }
    }
  });
  title();
})();
