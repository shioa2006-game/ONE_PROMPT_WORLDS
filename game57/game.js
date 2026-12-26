'use strict';
(()=>{
  const $=q=>document.querySelector(q);
  const stage=$('#stage'), screen=$('#screen'), modal=$('#modal');
  const key='kitsunebi-57-v1';
  let s=null,muted=false,available=true,saved=null,dialog='',previousFocus,pauseUntil=0;
  const cast=[
    {stop:'夕凪橋',mark:'灯', title:'行き先のない切符',
      opening:'目を覚ますと、見知らぬ列車の中。\nポケットには、行き先が空白の乗車券。',
      hello:'「朝の駅で降りるなら、四人の印を集めなきゃ。まずは僕と札勝負だ」',
      tell:'強い札を見せると素直に信じる。上げ返すのは最終局だけ。',
      farewell:'「お見事。この穴から、外をのぞいてごらん」',
      story:'最初の印を月に透かす。小さな穴の向こうに、懐かしい町の灯りが見えた。',
      lost:'「大きな札で上げて信じさせたら、次は小さな札でも同じ顔で上げてみなよ」'},
    {stop:'花見小路',mark:'花', title:'嘘つきの花道',
      opening:'桜吹雪の向こうに、夜だけ開く芝居小屋。\nひとりの役者があなたの前に腰を下ろす。',
      hello:'「役者の嘘を見抜けるかしら。逃げ足なら、あなたよりずっと速いわよ」',
      tell:'小さな札から切りがち。弱くても、よく仕掛けてくる。',
      farewell:'「今の顔、とてもよかったわ。忘れないでね」',
      story:'二つの印を重ねると、風に舞った花びらがひとつ、窓をすり抜けて膝に落ちた。',
      lost:'「私が上げるたびに降りてくれるなら、どんな札だって大当たりね」'},
    {stop:'銀嶺峠',mark:'雪', title:'止まった懐中時計',
      opening:'雪の峠に差し掛かると、時計の針が止まった。\n隣の老紳士が、音のない車内で札を切る。',
      hello:'「朝を待つのは苦手でな。いい札はさっさと使う。五点勝負は好きかい？」',
      tell:'強札を先に切りやすい。少しの疑いで上げ返す。',
      farewell:'「もう、針を進めてもよさそうだ」',
      story:'時計は動きだし、あの町の踏切の音が聞こえた。朝、誰かと交わした約束を思い出す。',
      lost:'「最初から大勝負に付き合う必要はない。私の大札が消えてからでも遅くはないさ」'},
    {stop:'暁の境',mark:'暁', title:'朝を預かるもの',
      opening:'夜の終わり。駅長の白い尾が窓の星を隠す。\n遠い日の約束が、ようやく言葉になった。',
      hello:'「『始発が着いたら迎えに行く』。待っている子がいるのですね。では、最後の検札を」',
      tell:'直近の一枚に敏感。何度も上げると警戒を解く。',
      farewell:'「どうか、お足もとに。ここからは朝です」',
      story:'四つの印がひとつの線で結ばれる。行き先の欄に、見覚えのある駅の名が浮かんだ。',
      lost:'「昨日の嘘は、たった一度の本気で塗り替えられますよ」'}
  ];
  const lines=[
    ['君が上げるなら、大札だろう？','まだ、君の顔を覚えてるところさ。','また僕をからかう気だね？','三点にしよう。乗るかい？','ここは降りるよ。何を持ってたんだい？','そっちが本命だったのか！','おや、いい札だったろう？','次の一枚も、楽しみだね。','えっ、その札で上げたの？','ふうん、内緒にするんだ。'],
    ['その自信、本物みたいね。','ねえ、どんな役がお好み？','強がるのが上手なのね。','もうひと幕、いかが？','あら、怖い。お先にどうぞ。','私より、いい役者ね。','ふふ、拍手をどうも。','お互いさまね。','私までだまされたわ！','そのまま幕を引くのね。'],
    ['どうやら上げる時は本気らしい。','一秒あれば、顔は読めるさ。','その大口、信じはせんぞ。','少しばかり、急ごうか。','おっと、針を止めてくれ。','まいった。正確な一手だ。','年の功、というやつだ。','ぴたり、同じ時刻だ。','なんだと、その小さな札で？','秘密もまた一興。'],
    ['あなたの上げ札には、力がある。','影の長さで、嘘がわかります。','その強気、見せかけでは？','夜明けまで、もう少しだけ。','一歩、譲りましょう。','朝が近づいてきましたね。','まだ、夜は深いようです。','心が重なりましたね。','まあ、見事な嘘。','影に隠しておくのですね。']
  ];
  const icons={
    audio:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path d="M2 9h4l5-5v16l-5-5H2z" fill="currentColor"/><path d="m15 9 7 7m0-7-7 7"/>',
    menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    chart:'<path d="M4 3h16v18H4zm4 5h8m-8 4h8m-8 4h5"/>',
    next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    up:'<path d="m4 12 8-7 8 7m-16 7 8-7 8 7"/>',
    close:'<path d="M5 5l14 14m0-14L5 19"/>',
    seal:'<path d="M1 7h22v3a2 2 0 0 0 0 4v3H1v-3a2 2 0 0 0 0-4zM16 7v10"/>',
    eye:'<path d="M1 12q11-15 22 0-11 15-22 0z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    fox:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M2 2l7 4h6l7-4-1 10 2 3-6 2-5 6-5-6-6-2 2-3zm3 9 2 3 3 1-1-3zm14 0-4 1-1 3 3-1zm-9 6 2 3 2-3z"/>'
  };
  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
  }
  const p=()=>Kisha.riders[s.id],c=()=>cast[s.id];
  const btn=(action,text,cls='',extra='')=>'<button data-do="'+action+'" class="'+cls+'" '+extra+'>'+text+'</button>';
  const small=(action,i,name,full=false)=>btn(action,icon(i)+(full?name:''),'util'+(full?' full':''),'aria-label="'+name+'" title="'+name+'"');
  const audioBtn=()=>small('audio',muted?'mute':'audio',muted?'音を出す':'消音する');
  function resize(){stage.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720))}
  addEventListener('resize',resize);resize();
  function readSave(){
    try{
      muted=localStorage.getItem(key+'-mute')==='1';
      const state=JSON.parse(localStorage.getItem(key));
      if(state && state.v===1&&state.s && Kisha.riders[state.s.id] && ['intro','table','won','lost','end'].includes(state.s.scene))saved=state.s;
    }catch{available=false}
    Sound.init(muted);
  }
  function save(){
    if(!s)return;
    saved=structuredClone(s);
    try{localStorage.setItem(key,JSON.stringify({v:1,s}));available=true}
    catch{available=false}
  }
  function logos(){
    return '<div class="crest"><i></i>'+icon('fox')+'<i></i></div><h1>狐火夜行</h1><div class="roman">KITSUNEBI EXPRESS</div>';
  }
  function title(){
    const resume=saved && saved.scene!=='end';
    View.set({big:true,id:0,mood:'idle'});
    return '<div class="top titleTools">'+audioBtn()+small('menu','menu','メニュー')+'</div>'+
    '<section class="cover">'+logos()+
      '<p>その一枚で、あいつの読みを裏切れ。</p><div class="titleActions">'+
      btn(resume?'resume':'new',icon('seal')+(resume?'つづきから':'乗車する')+icon('next'),'gold mainButton')+
      '<div class="links">'+(saved?btn(resume?'new':'resume',resume?'はじめから':'旅の記録','textBtn'):'')+
      btn('help',icon('book')+'遊び方','textBtn')+'</div></div></section>'+
      '<div class="credit">一対一のはったり札勝負</div>';
  }
  function header(){
    const num=['一','二','三','四'][s.id];
    return '<header><span class="brand">'+icon('fox')+'狐火夜行</span>'+
      '<div class="route">'+Array.from({length:4},(_,i)=>'<i class="'+(i<s.id?'passed':i===s.id?'here':'')+'"></i>').join('')+'</div>'+
      '<span class="location">第'+num+'席　'+c().stop+'</span>'+
      (s.scene==='table'?'<span class="round">'+(s.short?'短期再戦　':'')+(s.over?'延長　':'')+'第 <b>'+s.n+'</b> / '+s.limit+' 局</span>':'')+
      '<div class="top">'+(s.scene==='table'?small('history','chart','対局記録',true):'')+
      small('help','book','遊び方',true)+audioBtn()+small('menu','menu','メニュー')+'</div></header>';
  }
  function stamps(){
    return '<div class="ticket"><div>狐火夜行<span>乗車券</span></div>'+
      cast.map((t,i)=>'<div class="stamp '+(i<s.stamps.length?'ink':'')+'">'+(i<s.stamps.length?t.mark:'')+'</div>').join('')+
      '<span class="serial">No. 0057</span></div>';
  }
  function chapter(){
    const intro=s.scene==='intro',lost=s.scene==='lost';
    View.set({big:true,id:s.id,mood:intro?'idle':'smile'});
    const headline=intro?c().title:lost?'もう一勝負？':'検札印を入手';
    return header()+'<section class="chapter enter">'+
      '<div class="eyebrow">'+p().role+'　'+p().name+' <small>（'+p().kana+'）</small></div>'+
      '<h2>'+headline+'</h2>'+
      (intro?'<p>'+c().opening+'</p><p class="quote">'+c().hello+'</p>'+
        '<div class="tell"><b>打ち筋</b> '+c().tell+'</div>':
        '<div class="finalScore">あなた　<b>'+s.score[0]+'</b> － <b>'+s.score[1]+'</b>　'+p().name+'</div>'+
        '<p class="quote">'+(lost?c().lost:c().farewell)+'</p>'+
        (lost?'<p>短期再戦は相手の読みを引き継ぎ、\n得点をリセットして6局で決着。</p>':'<p>'+c().story+'</p>'))+
      (lost?'<div class="row">'+btn('retry','同じ席を初めから','dark')+btn('short','短期再戦 '+icon('next'),'gold')+'</div>':
        btn('next',(intro?p().rounds+'局で勝ち越す':s.id===3?'終着駅へ':'次の席へ')+icon('next'),'gold chapterBtn'))+
      '</section><div class="ticketWrap">'+stamps()+'</div>';
  }
  function ending(){
    View.set({big:true,id:0,mood:'idle',end:true});
    return '<div class="top titleTools">'+audioBtn()+small('menu','menu','メニュー')+'</div>'+
      '<section class="ending enter"><div class="eyebrow">終 着 駅</div><h2>朝凪</h2>'+
      '<p>ホームで揺れる、小さな赤い帽子。<br>あの日、迎えを待っていたのは<br>子どもの頃の自分だった。</p>'+
      '<p>「おかえり。今度は一緒に帰ろう」</p>'+
      '<div class="endticket">'+stamps()+'</div>'+
      '<div class="totals">'+[['対局',s.stats.rounds],['勝ち',s.stats.wins],['はったり成功',s.stats.bluffs],['本命で誘い勝ち',s.stats.catches]].map(([t,v])=>'<span>'+t+' <b>'+v+'</b></span>').join('')+'</div>'+
      '<div class="row">'+btn('title','タイトルへ','dark')+btn('new','もう一度乗車する','gold')+'</div>'+
      '<small>狐火夜行　　終　　／　　制作　GPT-6.3 Astra</small></section>';
  }
  function readClass(value){return value>=62?'strong':value<=39?'weak':'unsure'}
  function readHint(value){
    const level=readClass(value);
    return level==='strong'?'本気と読んで、降りやすい':level==='weak'?'はったりと読んで、受けやすい':'手の内を探っている';
  }
  function gauge(){
    const o=s.outcome,v=s.read,d=o?v-o.before:0;
    return '<div class="gauge plate '+readClass(v)+'">'+
      '<div class="meterTitle">'+icon('eye')+p().name+'の読み <span>上げた時の本気度</span><b>'+v+'</b></div>'+
      '<div class="track"><i style="left:'+v+'%;--from:'+(-d*2.97)+'px"></i></div>'+
      '<div class="meterEnds"><span>はったり</span><span>本気</span></div>'+
      '<div class="readHint">'+(o&&Kisha.decided(s)?'この席の最後の読み':s.n===s.limit&&s.score[0]>=s.score[1]&&!o?'最終局のため降りない':readHint(v))+'</div></div>';
  }
  function talk(){
    const o=s.outcome;
    let i=s.read>=62?0:s.read<=39?2:1;
    if(s.phase==='react')i=3;
    else if(s.phase==='show')i=4;
    else if(o){
      i=o.fold===1?(o.shown?(o.card<=4?8:0):9):o.winner===0?5:o.winner===1?6:7;
    }
    let words=lines[s.id][i];
    if(s.phase==='react'&&s.stake===5)words=['ここで五点だ。逆転を狙うよ！','五点にしましょ。逃げてもいいのよ？','五点でどうだ。受けるかい？','五点で、夜を終わらせましょう。'][s.id];
    else if(s.echo && (s.phase==='show'||o?.fold===null)){
      const x='前の「'+s.echo.rank+'」';
      words=x+(s.echo.fold?['が効いてるよ。また大札だろう？','を見たら、怖くて乗れないわ。','が忘れられん。降りるぞ。','を信じて、ここは引きます。'][s.id]:
        ['を見て、また嘘だと思ったんだ。','で味をしめたかと思ってね。','を見て、強がりだと踏んだのさ。','を思い出し、はったりと読みました。'][s.id]);
    }
    else if(o?.fold===1&&o.shown&&o.card===5)words=lines[s.id][1];
    else if(s.n<s.limit&&s.streak>=3&&!o&&s.phase!=='react')words=['続けて上げるね。少し怪しいなあ。','そう何度も大札は来ないでしょう？','上げてばかりでは、信じられんな。','続けすぎれば、嘘も透けますよ。'][s.id];
    else if(s.n===1&&s.id===0&&!o&&s.phase!=='react')words=s.phase==='bet'?'さて、何点かける？':'数字が大きいほうの勝ち。君から一枚選んで。';
    else if(s.n===s.limit&&!o&&s.phase!=='react')words=s.score[0]>=s.score[1]?'最後の勝負。ここは降りられないね。':'これが最後の勝負だ。';
    return '<div class="speech plate"><span>'+p().role+'　<b>'+p().name+'</b></span><p>'+words+'</p></div>';
  }
  function points(){
    const o=s.outcome;
    const value=(i)=>'<div class="score s'+i+(o?.winner===i?' scored':'')+'"><span>'+(i===0?'あなた':p().name)+'</span><b>'+s.score[i]+'</b>点'+
      (o?.winner===i?'<strong>+'+o.pts+'</strong>':'')+'</div>';
    return '<div class="scores">'+value(0)+'<div class="pot"><i></i><b>'+(o&&o.fold!==null?s.down:s.stake)+'</b> '+(o&&o.fold!==null?'点決着':'点勝負')+'</div>'+value(1)+'</div>';
  }
  const canvas=rank=>'<canvas width="64" height="92" data-card="'+rank+'" aria-label="'+(rank||'伏せ札')+'"></canvas>';
  function tableCards(){
    const o=s.outcome;
    if(s.phase==='pick'||s.phase==='bet'){
      return '<div class="hand">'+s.hand.map((r,i)=>btn('card'+i,canvas(r),
        'card'+(i===s.choice?' selected':'')+(s.phase==='pick'?' deal':''),
        'data-rank="'+r+'" aria-pressed="'+(i===s.choice)+'" aria-label="札 '+r+' を選ぶ" style="--i:'+i+'"')).join('')+'</div>'+
        '<div class="handNote">あなたの手札 <strong>'+s.hand.length+' 枚</strong><i></i>'+(s.n===s.limit?'最終局・同点なら延長':s.hand.length===1?'次の局で3枚補充':'配札時は1〜3と7〜9が各1枚以上')+'</div>';
    }
    const played=s.hand[s.choice],enemy=o?.enemy,win=o?.winner;
    const rest=s.hand.filter((_,i)=>i!==s.choice);
    const reserve=rest.length?'<div class="reserve">残り札<div>'+rest.map(r=>'<b>'+r+'</b>').join('')+'</div></div>':'';
    return '<div class="showdown"><div class="face '+(win===0?'winner':'')+'">'+canvas(played)+'<span>あなた'+(o?.shown?'・公開':'・非公開')+'</span></div>'+
      '<div class="versus">対'+reserve+'</div><div class="face '+(win===1?'winner':'')+(enemy?' flip':'')+'">'+canvas(enemy||0)+'<span>'+p().name+(enemy?'':'・非公開')+'</span></div></div>';
  }
  function nextLabel(){
    if(Kisha.decided(s))return '対局を終える';
    return s.n===s.limit?'延長戦へ':s.hand.length===1?'次の3枚へ':'次の局へ';
  }
  function actions(){
    const o=s.outcome,v=s.read;
    const hot=readClass(v),name=p().name;
    let head='',body='',buttons='',theme='',sub='';
    if(s.phase==='pick'||s.phase==='bet'){
      const pick=s.phase==='pick',rank=s.hand[s.choice];
      head=pick?'出す札を選ぼう':'「'+rank+'」でどう出る？';
      sub='札の強さ　1 〜 9　／　大きい方が勝ち';
      if(pick)body=s.n===1&&s.id===0?'左の手札を1枚クリック。\n相手より多く点を取って、この席に勝とう。':
        hot==='weak'?'相手はこちらの強気を疑っている。\n大札で上げれば、勝負に乗ってくるかも。':
        hot==='strong'?'相手は上げ札を警戒中。\n小さな札で降ろすなら、今が好機。':
        '上げて見せた札を、'+name+'は覚える。\n強い札を信じさせる？　弱い札で誘う？';
      else if(s.n===s.limit&&s.score[0]>=s.score[1])body='最終局。相手は降りない。\n上げるなら、札の強さで勝負しよう。';
      else if(s.streak>=3)body='連続で上げたため、いつもより疑われている。\n上げて相手が降りれば、こちらに1点。';
      else body=rank<=3?'上げて相手を降ろせば、弱い札でも1点。\n受けられたら、3点をかけて勝負。':
        '上げると、受けた相手と3点勝負。\n相手が降りても、こちらに1点。';
      const off=pick?'disabled':'';
      buttons=btn('call','そのまま <b>1点</b>','dark',off)+btn('up',icon('up')+'上げる <b>3点</b>','gold',off);
    } else if(s.phase==='react'){
      head=name+'が'+s.stake+'点に上げた';
      sub='あなたの札　'+s.hand[s.choice]+'　／　相手は伏せ札';
      body='受けると'+s.stake+'点勝負。降りると相手に'+s.down+'点。'+(s.stake===3?s.n===s.limit&&s.score[0]>=s.score[1]?'\n最終局。5点に上げても相手は降りない。':'\nさらに上げて相手が降りれば、こちらに3点。':'\nこれ以上は上げられない。');
      buttons=btn('fold','降りる<small>相手+'+s.down+'</small>','dark')+btn('call','受ける '+s.stake+'点','gold')+
        (s.stake===3?btn('up','上げる 5点','copper'):'');
    } else if(s.phase==='show'){
      const after=Kisha.shownRead(s,o.card);
      head=name+'が降りた　+'+o.pts+'点';
      theme='success';
      sub=(o.bluff?'はったり成功　／　':'')+'札を見せる？';
      body='伏せれば、本気度は '+v+' のまま。\n見せると '+v+' → '+after+'　'+(after<v?'次は受けやすい':after>v?'次は降りやすい':'読みは変わらない');
      if(s.n===s.limit-1&&s.score[0]>=s.score[1])body='次は最終局。相手は降りない。\n伏せると '+v+' のまま、見せると '+after+'。';
      if(Kisha.decided(s))body='この席は決着。次の相手には伝わらない。\n見せると本気度 '+v+' → '+after;
      buttons=btn('hide','伏せる','dark')+btn('show',icon('eye')+'見せる','gold');
    } else {
      theme=o.winner===0?'success':o.winner===1?'loss':'';
      head=(o.winner===0?'あなたに +'+o.pts+'点':o.winner===1?name+'に +'+o.pts+'点':'引き分け');
      sub=o.fold===1?(o.shown?'上げ札の「'+o.card+'」を見せた':'札を伏せた'):
        o.fold===0?'あなたが降りた':o.catchPlay?'誘い成功！ 本命で勝利':o.card+' 対 '+o.enemy+'　／　'+(o.invited?'相手が上げた勝負':'両者の札を公開');
      if(o.shown&&o.raised)body='本気度 '+o.before+' → '+o.after+'　'+readHint(o.after)+'。';
      else if(o.fold===1)body='札は秘密のまま。相手の読みは変わらない。';
      else if(o.fold===0)body='両者の札は秘密。失点を'+o.pts+'点に抑えた。';
      else body='自分で上げた札を見せると、読みが変わる。';
      if(Kisha.decided(s)){
        body=(o.shown&&o.raised?'本気度 '+o.before+' → '+o.after+'　':'')+(s.score[0]>s.score[1]?'あなた':name)+'の勝ち越し。';
        body+=s.n===s.limit?'\nこれで、この席の勝負は決着。':'\n残り全局を5点で取っても届かない点差。';
      }
      else if(s.n===s.limit)body+='\n同点につき、あと3局。';
      else if(s.n===s.limit-1&&s.score[0]>=s.score[1])body+='\n次は最終局。相手は降りない。';
      else if(s.hand.length>1){
        if(o.fold===1&&o.shown&&v<=39)body+='\n次は大札で同じように上げて誘える。';
        else if(o.fold===1&&o.shown&&v>=62)body+='\n次は弱い札で降ろすチャンス。';
        else body+='\nあと'+(s.limit-s.n)+'局　／　次の配札まで'+(s.hand.length-1)+'局';
      }
      else body+='\n次は新しい手札が3枚届く。';
      buttons=btn('next',nextLabel()+icon('next'),'gold');
    }
    return '<section class="actions '+theme+'"><div class="sub">'+sub+'</div><h2>'+head+'</h2><p>'+body+'</p><div class="row">'+buttons+'</div></section>';
  }
  function table(){
    const o=s.outcome;
    let mood=s.phase==='react'?'smile':s.phase==='bet'?'think':'idle';
    if(o)mood=s.phase==='show'?'think':o.winner===1?'smile':o.winner===-1?'idle':o.catchPlay||o.bluff&&o.shown?'shock':'sad';
    View.set({id:s.id,mood,count:s.rival.length-(s.phase==='react'||o?1:0)});
    // 今の組で、相手がすでに使った札。伏せた札は数だけ示す。
    const past=s.history.slice(3*Math.floor((s.n-1)/3),s.n-1);
    const used=!o&&past.length?'<div class="used">'+p().name+'が使った札 '+past.map(h=>'<b>'+(h.enemy??'伏')+'</b>').join('')+'</div>':'';
    return header()+talk()+gauge()+used+points()+tableCards()+actions();
  }
  function help(){
    return '<div class="rules"><h3>01　数字の大きい札が勝ち</h3>'+
      '<p>手札は1〜9から異なる3枚。1〜3と7〜9が各1枚以上入る。互いに1枚ずつ使い、3局ごとに補充。同じ数字なら得点なし。規定局で合計点が多い方の勝ち。同点なら3局延長。逆転も同点も不可能な点差で終了。</p>'+
      '<h3>02　上げる、受ける、降りる</h3>'+
      '<p>1点から始めて、3点、最大5点まで上げられる。受ければその点で勝負。降りたら<b>上げる前の点</b>が相手に入る。相手が降りても同じ。選んだ札は、出すまでは何度でも変更できる。</p>'+
      '<h3>03　見せる札で、読みを仕込む</h3>'+
      '<p>自分で上げた札を公開すると相手の読みが変わる。強札なら本気度が上がり、はったりで降ろしやすい。弱札なら下がり、次は大札で誘いやすい。<b>相手が降りた時だけ</b>見せるか選べる。</p>'+
      '<p>本気度は相手の見立てで、確率ではない。相手の手や点差、上げ続けた回数でも判断は変わる。最終局に同点か負けている相手は降りない。</p></div>';
  }
  function history(){
    let rows=s.history.slice().reverse().map(h=>'<tr><td>'+h.n+'</td><td>'+(h.card??'伏')+'</td><td>'+(h.enemy??'伏')+'</td><td>'+
      (h.raised?'自分が上げ':h.invited?'相手が上げ':'そのまま')+'</td><td>'+
      (h.fold===0?'自分が降り':h.fold===1?'相手が降り':'公開')+'</td><td>'+(h.winner===0?'+':h.winner===1?'−':'')+h.pts+'</td><td>'+h.before+' → '+h.after+'</td></tr>').join('');
    return '<p class="historyIntro">'+c().tell+'</p><div class="scroll"><table><thead><tr><th>局</th><th>自分</th><th>'+p().name+'</th><th>仕掛け</th><th>決着</th><th>得点差</th><th>本気度</th></tr></thead><tbody>'+
      rows+'</tbody></table>'+(!rows?'<p>まだ記録はありません。</p>':'')+'</div><p>この席で公開された札だけを記録。伏せた札は「伏」と表示。</p>';
  }
  function open(name){
    if(!dialog)previousFocus=document.activeElement;
    dialog=name;screen.inert=true;
    let heading='',body='';
    if(name==='help'){heading='遊び方';body=help()}
    else if(name==='history'){heading='対局記録';body=history()}
    else if(name==='confirm'){
      heading='はじめから乗車する？';
      body='<p>今の旅の記録は、新しい旅で上書きされます。</p><div class="row">'+btn('close','やめておく','dark')+btn('begin','はじめから','gold')+'</div>';
    }else{
      heading='メニュー';
      body=(s?stamps():'')+'<div class="menuList">'+btn('close',s?'旅に戻る':'閉じる','gold')+btn('help','遊び方','dark')+
        (s?btn('title','タイトルへ','dark'):'')+(saved?btn('new','はじめから','dark'):'')+'</div>'+
        '<p>'+(available?'一手ごとに、このブラウザに自動保存。':'ブラウザに保存できません。タブを閉じると記録は失われます。')+'</p>'+
        '<div class="keys">1〜3　札を選ぶ　／　Enter　進む・受ける<br>R　上げる　／　F　降りる　／　Esc　メニュー・閉じる<br>V　見せる　／　H　伏せる　／　M　消音</div>';
    }
    modal.innerHTML='<div class="shade"><section role="dialog" aria-modal="true" aria-label="'+heading+'" class="paper '+name+'">'+small('close','close','閉じる')+'<h2>'+heading+'</h2>'+body+'</section></div>';
    modal.querySelector('button').focus({preventScroll:true});
  }
  function close(){
    modal.innerHTML='';dialog='';screen.inert=false;
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
  }
  function render(){
    screen.innerHTML=!s?title():s.scene==='table'?table():s.scene==='end'?ending():chapter();
    screen.querySelectorAll('[data-card]').forEach(a=>View.icon(a,+a.dataset.card));
    if(!available)screen.insertAdjacentHTML('beforeend','<small class="unsaved">保存不可</small>');
    $('#announce').textContent=$('h2')?.textContent||'狐火夜行';
  }
  function flash(big=false){
    let el=document.createElement('div');el.className='burst';
    el.innerHTML=Array.from({length:big?24:10},(_,i)=>{
      const a=i*2.4,d=(big?210:118)*(1+(i%5)*.12);
      return '<i style="--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;--lag:'+i*8+'ms"></i>';
    }).join('');
    $('#effects').append(el);setTimeout(()=>el.remove(),1120);
  }
  function dispatch(cmd){
    Sound.start();
    if(cmd==='audio'){
      muted=!muted;Sound.set(muted);
      try{localStorage.setItem(key+'-mute',muted?'1':'0')}catch{}
      screen.querySelector('[data-do="audio"]').outerHTML=audioBtn();
      Sound.fx('tap');return;
    }
    if(['menu','help','history','close'].includes(cmd)){
      Sound.fx('tap');if(cmd==='close')close();else open(cmd);return;
    }
    if(cmd==='new'&&saved&&saved.scene!=='end'){open('confirm');return}
    if(dialog)close();
    const old=s?.scene,phase=s?.phase;
    let sound='tap',n=1;
    if(cmd==='new'||cmd==='begin'){
      s=Kisha.journey(crypto.getRandomValues(new Uint32Array(1))[0]);sound='train';
    }else if(cmd==='resume'){
      s=structuredClone(saved);sound='train';
    }else if(cmd==='title'){
      s=null;sound='tap';
    }else if(!s)return;
    else if(cmd.startsWith('card')){
      Kisha.select(s,+cmd.at(-1));sound='pick';
    }else if(cmd==='next'){
      Kisha.next(s);
      if(s.scene==='won'){sound='stamp';flash(true)}
      else if(s.scene==='lost')sound='lose';
      else if(s.scene==='table'){sound='deal';n=s.hand.length}
      else sound='train';
    }else if(cmd==='short'||cmd==='retry'){
      Kisha.retry(s,cmd==='short');sound='deal';n=3;
    }else if(cmd==='show'||cmd==='hide'){
      Kisha.reveal(s,cmd==='show');sound=cmd;
    }else{
      Kisha.play(s,cmd);
      if(s.phase==='react')sound='up';
      else if(s.outcome){
        const o=s.outcome;
        sound=o.winner===0?'win':o.winner===1?'lose':'pick';
        n=o.pts;
        if(o.winner===0)flash(n>=3);
      }
    }
    if(s && (s.scene!==old||s.phase!==phase)&&!cmd.startsWith('card'))pauseUntil=performance.now()+190;
    Sound.fx(sound,n);save();render();
  }
  stage.addEventListener('click',ev=>{
    if(ev.target.classList.contains('shade'))return close();
    const b=ev.target.closest('button');
    if(!b||b.disabled)return;
    const cmd=b.dataset.do;
    if(performance.now()<pauseUntil&&!cmd.startsWith('card')&&!b.classList.contains('util')&&!dialog)return;
    dispatch(cmd);
  });
  addEventListener('keydown',ev=>{
    if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.repeat)return;
    const k=ev.key.toLowerCase();
    if(k==='escape')return dispatch(dialog?'close':'menu');
    if(k==='m')return dispatch('audio');
    if(dialog)return;
    if(k==='enter'&&document.activeElement.tagName==='BUTTON')return;
    const act=k==='enter'?(s?s.scene==='lost'?'short':s.scene==='end'?'title':s.scene==='table'&&s.phase!=='result'?'call':'next':saved&&saved.scene!=='end'?'resume':'new'):
      ({'1':'card0','2':'card1','3':'card2',r:'up',f:'fold',v:'show',h:'hide'})[k];
    if(act){ev.preventDefault();screen.querySelector('[data-do="'+act+'"]')?.click()}
  });
  readSave();render();
})();
