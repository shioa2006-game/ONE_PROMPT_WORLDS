// 台詞を表示しただけでは進行させない。プレイヤーが選んだ返事だけを確定する。
const Talk=(()=>{
 const {label,profit,day,hour}=Camp;
 const {available}=Company;
 function page(w,f,topic,remark){
  const {s,b}=w,who=f.who,h=hour(s.time),night=h>=19||h<6;
  const root=topic==='hello',choices=[];
  const option=(text,to,learn)=>choices.push({text,to,learn});
  const build=k=>option(Ground.name(k)+'を置いてみる','build:'+k);
  const seen=id=>s.learned.includes(id);
  let text=remark,smile=!root;
  if(who===0){
   text=s.open?'あの橋を渡ってきた朝を、ここに暮らす誰かに話す日が来るかな。':'王国からの地図には、川と街道しか描いてない。最初に書き足すのは、僕たちの野営地だ。';
   if(root){
    option('どんな街にしよう？','dream');option('設営の様子を確かめる','plan')
   }else if(topic==='dream'){
    text='いつか海から来た人と、峠を越えてきた人が、同じ卓でパンをちぎっていたらいいな。';
    if(available(s,'table'))build('table')
   }else text=s.open?'幕の場所も、小道の行き先も、これから何度だって変えていいんだ。':w.readiness().ready?'もう旅人を迎えられる。ミルカの鍋から、いい匂いがしてきた。':w.readiness().reason+'。あとは僕たちの好きにしよう。'
  }else if(who===1){
   if(root){
    option('今の野営地はどう？','advice');option('今日の商いを聞く','money');option('旅の話を聞かせて','travel')
   }else if(topic==='money'){
    text='今日はスープが'+s.today.food/8+'杯、お泊まりが'+s.today.stay/16+'人。仕入れを引いた利益は銀貨'+profit(s.today)+'枚です。'+(s.today.build?'建築には別に'+s.today.build+'枚使いました。':'最初の一杯も、ちゃんとここに書きますよ。');
    option('帳簿を開く','book:money')
   }else if(topic==='travel'){
    text='峠で車輪がぬかるんだ時、最初に荷を降ろしたのはシオン様でしたね。あれで私、この旅が楽しみになったんです。'
   }else if(!s.open){
    text='私なら、まず火の場所を決めます。川から遠くても、鍋からお席まで歩ければ大丈夫。'+(seen('wood')?'街道沿いに道しるべも立てられますよ。':'家具の相談はバルドにどうぞ。')
   }else if(!w.readiness().ready){
    const check=w.readiness();
    text='いま少し気になるところが。'+check.reason+'。道を塞いでいる物は「見る」で選んで移動できますよ。';
    if(!check.seat)build('chair')
   }else if(s.tracks.missed){
    text='今日はもう'+s.tracks.missed+'人、お席へご案内できませんでした。席の数と、鍋からの道を確かめませんか？';
    build('bench')
   }else if(!b.find('guest')){
    text='お泊まりの用意はまだですね。夜の街道は冷えますから、火の近くに一張りいかがです？';build('guest')
   }else text='今のところ、食事のお席にご案内できなかった方はいません。皆さんの足あとに、道を敷くヒントがありそうです。'
  }else if(who===2){
   if(root){
    option(seen('wood')?'どんな家具が作れる？':'食卓と腰掛けを作りたい','wood','wood');
    option('マロンの荷運びについて','post');option('大工になったきっかけは？','past')
   }else if(topic==='wood'){
    text='荷台の板、取っておいてよかったぜ。川を見るならベンチ、話し込むなら長卓と椅子だ。看板や柵もこしらえるぞ。';
    build('bench');build('table');build('chair')
   }else if(topic==='post'){
    text=s.horse.delivered?'あいつ、帰る場所をちゃんと覚えたな。夜は横木のそばで休むんだ。':'馬つなぎ場を置けば、店を開けたらあいつが荷を運ぶぞ。荷馬車にも横木にも、ぐるりと歩ける余地を残してやってくれ。';
    if(!b.find('hitch'))build('hitch')
   }else text='子どもの頃、背が届かなくてな。親父の仕事を見たくて自分で踏み台を作った。あれが最初の一作さ。'
  }else if(who===3){
   if(root){
    option(!s.open?'お客さんを迎えたら？':seen('garden')?'庭の相談をする':'食卓のそばに緑がほしい','garden',s.open?'garden':null);
    option('今日のスープの秘密は？','soup');option('どこで食べたい？','seat')
   }else if(topic==='garden'){
    text=s.open?'荷ほどきしてたら、花の種が出てきたよ！ 食卓のそばを花で囲もうか。それとも木陰にしようか？':'最初のお客さんを迎えたら、花の種をまこうよ。広い庭じゃなくても、ひと隅だけでいいの。';
    if(s.open){build('flower');build('tree')}
   }else if(topic==='soup'){
    text='お鍋の底で玉ねぎを、きつね色のもうちょっと先まで炒めるの。……味見、ひと口ならいいよ。';
    option('じゃあ、ひと口だけ','taste');option('みんなと一緒に食べるよ','seat')
   }else if(topic==='taste'){
    text='ふふっ、熱かった？　シオンのその顔、初めて見た。ほら、お水。……次はちゃんと冷ましてからね。'
   }else{
    const river=b.list().some(p=>Ground.seat(p.k)&&b.scenery(p).river);
    text=night?'焚き火の前！　片付けが済んだら、残りのスープをみんなで分けるの。':river?'もう川辺に席があるんだね！　お皿の底に水の光が揺れるあの場所、朝ごはんにぴったりだよ。':'川のすぐそばかな。お皿の底に水の光が揺れるところ、見てみたいな。';
    build(seen('wood')?'bench':'log')
   }
  }else if(who===4){
   if(root){
    if(s.advice)option('ここでの暮らしについて','settle');
    option(seen('goods')?'おすすめの品は？':'旅の荷を見せてほしい','goods','goods');
    option('リーヴェの印象は？','memory')
   }else if(topic==='goods'){
    text='南の織り布の日傘に、小さな植木鉢、それから街灯。どれも取り寄せられるよ。代金は置く時でいいんだ。';
    build('lamp');build('parasol');build('pot')
   }else if(topic==='settle'){
    text='朝は店先に雑貨を並べて、夕方はこの道で旅人を迎えたい。急がないよ。僕の手紙、旅日誌に挟んでおいてくれる？';
    option('手紙を読み返す','book:letter')
   }else text=s.advice?.first||s.theo.memories[0]?.text||'この橋から煙が見えてね。峠を下ってから初めて、荷を下ろしたいって思ったよ。'
  }else if(who===8){
   const p=b.find('hitch');
   text=f.loaded?'鞍の両側で荷物がこつこつ鳴る。マロンは耳だけをこちらに向けた。':night?'目を細めて、ゆっくり息をしている。':s.petted===day(s.time)?'こちらに気づいて、甘えるように鼻を鳴らした。':'峠を一緒に越えた栗毛。額にひと筋、白い星。こちらを見て耳をぴんと立てた。';
   if(root){
    option('たてがみを撫でる','pet');option('荷運びと寝床を確かめる','home')
   }else if(topic==='pet')text='ブルルッ……。手のひらに温かい鼻先が触れた。しばらく離してくれそうにない。';
   else{
    text=p?w.info(p):'馬つなぎ場があれば、開営後に荷馬車から木箱や樽を届けてくれる。夜にはそこで休むようだ。';
    if(!p)build('hitch')
   }
  }else{
   if(root){
    option('旅の目的を聞く','road');option('どこでひと息つきたい？','place')
   }else if(topic==='road')text=[
    '川霧の晴れる頃にしか咲かない薬草を探しています。乾かして、峠の村まで届けるんです。',
    '橋を渡る時の、馬の蹄の音がいい拍子でね。忘れないうちに一曲にしようと思って。',
    '孫にとっておきの話をひとつ持って帰る約束でね。今日は新しい領主さまのお話にしようかね。'
   ][who-5];
   else text=f.place?'さっきの'+f.place+'がいいね。次に通る時も、あそこに座りたいな。':f.taste==='river'?'川の音が聞こえると、長旅の疲れもほどけます。':f.taste==='table'?'卓があると、地図を広げながら食べられて助かるよ。':'道からすぐ腰を下ろせるとありがたいね。まだ先が長いから。'
  }
  if(!root)option('ほかの話をする','hello');
  option(who===8?'そっと離れる':'またあとで','close');
  return {text,choices,smile}
 }
 function respond(s,f,choice){
  if(choice.learn)Company.learn(s,choice.learn);
  if(choice.to==='pet'&&f.who===8&&s.petted!==day(s.time)){
   s.petted=day(s.time);
   Camp.line(s,0,'マロンのたてがみを撫でた。手に草の匂いが残っている。',false,false)
  }
 }
 return {page,respond}
})();
