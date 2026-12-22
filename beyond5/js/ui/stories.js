// そのときの記録だけでページを組む。読み返すとき、今いる旅人や現在の席は調べない。
const Stories=(()=>{
 'use strict';
 const {esc,face,act,when}=Panels;
 const titles={arrival:'リーヴェの朝',firstMeal:'最初の一杯',firstFire:'最初の火',advice:'テオからの相談'};
 const ids=s=>['advice','firstMeal','firstFire'].filter(k=>entry(s,k));
 const entry=(s,id)=>id==='advice'?s.advice:s.moments?.[id];
 const date=m=>m.time==null?m.day+'日目 '+m.at:when(m.time);
 const unread=s=>ids(s).filter(id=>!entry(s,id).read).length;
 function list(s,journal=false){
  const all=ids(s);
  if(!all.length)return '';
  return (journal?'<h3>思い出と手紙</h3>':'<h2 id="subject">便り</h2>')+'<div class="letters">'+all.map(id=>{
   const m=entry(s,id),who=id==='advice'?4:id==='firstMeal'?m.who:0;
   return '<button data-act="read" data-arg="'+id+'">'+face(who,true,48)+'<span><small>'+esc(date(m))+'</small>'+
    titles[id]+'</span>'+(m.read?'<small>再読</small>':'<b>未読</b>')+' 〉</button>'
  }).join('')+'</div>'
 }
 function pages(id,m){
  if(id==='arrival')return [{who:1,text:'シオンさん、ここが私たちの領地です。\n旅人を迎える火は、どこにともしましょうか？'}];
  if(id==='firstMeal'){
   const seat=Ground.name(m.k),spot=m.place==='食卓'?'卓を添えた':m.place+'の';
   return [
    {who:m.elna?1:0,smile:true,text:m.elna?
     'シオンさん、最初の一杯です！　銀貨が'+m.amount+'枚。\n帳簿の余白に、'+m.guest+'さんのお名前も書いておきますね。':
     '最初の一杯が売れたよ。銀貨が'+m.amount+'枚！\nエルナが帰ったら、最初のお客さんの名前も伝えよう。'},
    {who:0,smile:true,text:spot+seat+'。\n'+m.guest+'さんが腰を下ろしたら、そこが僕たちの店になった。'}
   ]
  }
  if(id==='firstFire'){
   const lines=[{who:1,text:m.day===1?
    '今朝、馬車から降りたときは、知らない土地だったのに。\n不思議ですね、シオンさん。もう、帰ってくる場所です。':
    'シオンさん、ようやく火のそばでひと息つけますね。\nここから眺める野営地も、なかなかでしょう？'}];
   const soup=m.cups===0?'今日はまだ、一杯も出てないね。\n明日は風に乗って、いい匂いが橋まで届くといいな。':
    m.river?'川辺の席で、スープを飲んでくれた人がいたね。\nお皿の中にも、川がきらきら映ったかな。':
    m.cups>=4?'もう、スープが'+m.cups+'杯も出たんだよ。\n豆をひとつ多く入れたくなるね、あんな顔で食べてくれると。':
    'スープを入れた器を、両手でそっと抱えてね。\nあの席まで運んでくれたの、うれしかったなあ。';
   if(m.milka)lines.push({who:3,smile:m.cups>0,text:soup});
   else if(m.cups)lines[0].text+='\n今日はもう、スープが'+m.cups+'杯出たんですよ。';
   lines.push({who:2,smile:!m.full,text:m.lodging?
    '今夜は泊まりのお客もいるんだ。\n金槌の音は明日の朝まで、お預けだな。':
    m.full?'席がいっぱいで、座れん人もいたな。\n明日は丸太を一本、どこに転がすか考えてみるか。':
    '明日は何を作ろうかねえ。……おい、シオン。\nもう頭ん中で、あっちこっちに道を引いてるだろ。'});
   lines.push({who:0,smile:true,text:'この火を囲んだこと、いつか町ができても覚えていよう。'});
   return lines
  }
  if(id==='advice'){
   const lines=t=>t.replace(/。(?=.)/g,'。\n');
   return [{who:4,smile:true,text:lines(m.first)+'\n'+lines(m.text)}]
  }
  return []
 }
 function speech(reader){
  const {id,m,lines,index}=reader,q=lines[index],last=index===lines.length-1;
  const title=titles[id],manual=id==='talk',letter=id==='advice';
  const place=m&&id!=='advice',meta=m?esc(date(m)):'';
  const next=manual?'閉じる':id==='arrival'?'野営地をつくる':!last?'次へ':m.read?'地図に戻る':'読み終える';
  return '<article class="speech" aria-live="polite">'+
   '<div class="portrait">'+face(q.who,!!q.smile)+'</div><div class="words">'+
   '<header><h2 id="subject">'+esc(q.name||Camp.names[q.who])+'</h2><small>'+Camp.roles[q.who]+'</small>'+
   (title?'<b>'+title+'</b>':'')+(q.found?'<b class="earned">✦ 新しい作り方　'+esc(q.found.items.map(Craft.title).join('・'))+'</b>':'')+
   '</header><p>'+esc(q.text)+'</p>'+
   (letter?'<small class="reply">今は返事をせず、宿場づくりを続けられます。</small>':'')+
   '<footer>'+(meta?'<small>'+meta+'</small>':'')+
   (lines.length>1?'<span class="count">'+(index+1)+' / '+lines.length+'</span>':'')+
   (index?act('prev','前へ'):'')+
   (place&&!reader.live?act('visitPlace','あの場所を見る'):'')+
   (m&&!m.read?act('close','あとで'):'')+
   act('next',next+(!last?' <span aria-hidden="true">▸</span>':''),'','gold','Enter・Space または本文をクリック')+
   '</footer></div></article>'
 }
 return {titles,entry,ids,unread,date,list,pages,speech}
})();
