// 話しかけた瞬間の行動、野営地の様子、時刻から一言を選ぶ。
const Talk=(()=>{
 const {hour,day,profit,coins}=Camp;
 // 見送りは食事を諦めたときの代表理由。宿の満室と、今の食材や席の状態は含めない。
 const why={food:'食材切れ',full:'満席',blocked:'鍋の通路が塞がった',far:'鍋まで遠かった',seat:'使える席がなかった',unknown:'内訳なし'};
 function reasons(rec){
  const list=[];
  let rest=rec.missed;
  for(const k of Object.keys(why)){
   const n=rec.why?.[k];
   if(Number.isSafeInteger(n)&&n>0&&n<=rest){list.push([k,n]);rest-=n}
  }
  if(rest>0)list.push(['unknown',rest]); // 内訳のない旧版の記録は推測しない。
  return list
 }
 function lodging(w){
  const rooms=w.b.list().filter(p=>p.k==='guest');
  if(!rooms.length)return '';
  const free=rooms.filter(p=>!w.reserved(p.id));
  if(!free.length)return '満室';
  const open=free.filter(p=>w.b.reach(Ground.door(p))).length;
  if(!open)return '空室の入口まで通れません';
  return '空き '+open+'張り'+(open<free.length?'（ほかは入口を確認）':'')
 }
 function report(rec){
  if(!rec.missed)return '';
  const words={food:'食材切れで',full:'満席で',blocked:'鍋の前を通れず',far:'鍋まで遠くて',seat:'使える席がなくて',unknown:'内訳のない方が'};
  const list=reasons(rec);
  if(list.length===1){
   const [k,n]=list[0];
   if(k==='unknown')return '今日は'+n+'人、お食事にご案内できませんでした。理由は帳簿に残っていません。';
   return '今日は'+words[k]+n+'人、お食事にご案内できませんでした。'
  }
  return '今日、お食事にご案内できなかったのは、'+list.map(([k,n])=>words[k]+n+'人').join('、')+'です。'
 }
 // 当時の記録を伝えたあと、同じ問題が今も続いているかを確かめて答える。
 function service(w){
  const {s,b}=w,rec=s.tracks,available=w.availableFood(),check=w.readiness();
  const past=report(rec);
  if(!available){
   const now=s.stock.food?'今ある食材はご予約の分だけです。':'今は食材がありません。';
   const next=s.trip?.buy?.food?'荷駄隊の食材は、荷下ろしが済むまでお待ちくださいね。':
    Trade.room(w,'food','buy').n?'テオさんの店で買い足せますよ。':'「経営」から朝の仕入れを見てみますか？';
   return past+now+next
  }
  if(!check.ready)return past+'ちょっと気になるところが。'+check.reason+'。';
  if(!rec.missed)return '';
  if(rec.why?.food)return past+'新しいご注文に使える食材は、今あと'+available+'食分です。';
  if(rec.why?.blocked||rec.why?.far)return past+'今は街道から鍋まで道が通っていますよ。';
  if(rec.why?.seat||rec.why?.full){
   if(w.seatOptions({taste:'river'}).length)return past+'今は鍋から運べる席が空いていますよ。';
   if(b.list().some(p=>Ground.seat(p.k)&&!w.reserved(p.id)))return past+'空いている席まで、鍋からの道を確かめてみませんか？';
   return past+'今も席が埋まっています。少し待つか、もう一席いかがです？'
  }
  return past
 }
 function marron(w,guide){
  const {s,b}=w,f=s.horse,post=b.find('hitch');
  if(guide)return post?w.info(post):'マロンが荷馬車のほうを見ている。馬つなぎ場を用意すれば、開営後に荷物を運んでくれそうだ。';
  if(f.loaded)return '荷箱がこつこつ鳴る。首筋に触れると、こちらに片耳を向けた。';
  if(f.path.length)return f.task==='drink'?'川音に耳を立て、軽い足取りで水辺へ向かっている。':'すれ違いざまに、柔らかな鼻先が手のひらをかすめた。';
  if(f.task==='drink')return '水を飲むたびに、小さな波紋が広がる。鼻先からぽたりと雫が落ちた。';
  if(f.task==='deliver')return '荷を下ろして、ふうっと息をついた。たてがみを撫でると、得意げに胸を張った。';
  if(f.task==='load')return '荷馬車の脇でじっと待っている。背を撫でると、小さく鼻を鳴らした。';
  if(f.loved>s.time)return 'バルドの手に大きな頭を預け、気持ちよさそうに目を細めている。';
  if(hour(s.time)>=19||hour(s.time)<6)return 'たてがみをそっと撫でると、目を閉じたまま、長く温かい息を吐いた。';
  return s.petted===day(s.time)?'また撫でてほしいらしい。袖の下に鼻先をぐいっと差し込んできた。':'たてがみを撫でると、草をはむ口を止めて、頬をすり寄せてきた。'
 }
 function visitor(w,f){
  const s=w.s;
  if(f.task==='bed')return '今夜はもう、荷を下ろそう。朝までぐっすり眠れそうだ。';
  if(f.task==='seek')return 'いい匂いだなあ。もう一杯、残っているかな？';
  if(['soup','wait'].includes(f.task))return '鍋の底までいい色だ。峠を越えてきた甲斐があったよ。';
  if(['receive','carry','sit'].includes(f.task))return 'おっと、熱い。ひとしずくもこぼしたくないな。';
  if(f.task==='eat')return f.who===4&&f.words||({
   川辺:'水の音を聞きながら食べていたら、足の疲れまでほどけてきたよ。',
   食卓:'こうして卓に肘をつけるだけで、ずいぶんほっとするもんだね。',
   花のそば:'風が吹くたび、花の香りがするね。',
   焚き火のそば:'火にあたると、指先まで温まるよ。'
  })[f.place]||'ほっ。お腹の底から温まるよ。';
  if(f.who===4&&s.advice)return s.advice.read?'手紙、読んでくれたんだね。朝は店先に雑貨を並べて、夕方はこの道で旅人を迎えたいな。':
   '朝は店先に雑貨を並べて、夕方はこの道で旅人を迎えたい。手紙、読んでもらえるとうれしいな。';
  if(f.task==='leave'||f.task==='rise')return f.paid?'ごちそうさま。次にこの道を通るときも、ここでひと息つきたいな。':'そろそろ行かなくちゃ。次の峠まで、まだずいぶんあるんだ。';
  if(f.who===4)return f.words||'橋の向こうから煙が見えてね。ここで荷をほどいてもいいかい？';
  return ['川霧の晴れる頃にしか咲かない薬草を探しています。','橋を渡る馬の蹄がいい拍子でね。忘れないうちに一曲にしよう。','孫に話してやろうかね。街道に、新しい灯りがともったって。'][f.who-5]
 }
 function line(w,f,guide=false){
  const {s,b}=w,h=hour(s.time),night=h>=19||h<6;
  if(f.who===8)return marron(w,guide);
  if(f.task==='sleep')return 'すう、すう……';
  if(f.visitor)return visitor(w,f);
  if(!s.open){
   if(f.who===1&&w.readiness().ready)return 'もうお客様を迎えられますよ。ミルカの鍋からいい匂いがしてきましたね。';
   return ['王国の地図は、ここから先が真っ白だ。最初に描き込むのは僕たちの野営地だね。','川辺も素敵ですけど、街道沿いなら旅人が火を見つけてくれそうですね。','荷馬車の原木と木材で、まずは腰掛けと卓だな。足りなくなりゃ、そこらの木を伐ればいい。','お鍋を下ろしたら、まず豆のスープね。荷物の奥には花の種もあるんだ。'][f.who]
  }
  if(f.who===1){
   const note=service(w),full=lodging(w)==='満室';
   if(note)return note+(full?'お泊まりのほうは今、満室です。':'');
   if(full)return '今、お泊まりのほうは満室です。客用テントが一つ残らず埋まっていますよ。';
   if(f.task==='pick')return '野花は根を残して摘めば、また咲きますよ。花壇に植え替えたら、道ゆく人の足が止まるかしら。';
   if(s.today.food||s.today.stay)return '今日はスープが'+s.today.food/8+'杯、お泊まりが'+s.today.stay/16+'人'+(s.today.sales?'、素材の売却が銀貨'+s.today.sales+'枚':'')+'。仕入れを引いた営業利益は'+coins(profit(s.today))+'です。';
   return night?'今夜はもう帳簿を閉じましょう。火のそばが空いていますよ。':'今日の最初の一杯が売れたら、この頁に書きますね。'
  }
  if(f.who===0){
   if(f.task==='welcome')return 'リーヴェへようこそ。よかったら、ひと休みどうぞ。';
   if(f.task==='fell'||f.task==='quarry')return '木を一本伐るたびに、ここが本当に僕たちの土地になっていく気がするよ。';
   if(f.task==='pick')return 'エルナに教わったんだ。全部は摘まずに、半分は残しておくんだって。';
   if(night)return 'ここから見える星を、いつか町の旗に縫い取りたいな。';
   return day(s.time)>1?'あの橋を渡ってきた朝のこと、いつかこの街の子どもたちに話せるかな。':'いつか海から来た人と、峠を越えた人が、同じ卓でパンをちぎっていたらいいな。'
  }
  if(f.who===2){
   if(f.task==='groom')return 'おう、そこが気持ちいいのか。よしよし、今日もよく働いたな。';
   if(f.task==='finish')return 'ほら、これでぐらつかねえぞ。';
   if(f.task==='fell')return '詰まったいい年輪だ。こいつを原木にすりゃ、腰掛けがいくつも作れるぞ。';
   if(f.task==='quarry')return '石は焚き火の囲いにも要るからな。割っときゃ荷馬車で寝かせておける。';
   if(f.task==='saw')return Trade.recipe(w).lumber===2?'見てな。この大鋸なら、原木一本から木材が二つとれるんだ。':'ふう、手挽きは骨が折れる。原木二本で、やっと木材一本だ。';
   if(night)return 'こいつはいい火だ。明日は何を作ろうか。';
   if(s.horse.loaded)return 'あいつ、荷を積むと急に足取りがしっかりするんだ。頼もしいだろう？';
   return b.find('hitch')?'横木の高さ、マロンにちょうどよかったみたいだな。':'荷馬車から歩けるところに馬つなぎ場があると、マロンも荷を運べるぞ。'
  }
  if(f.act==='serve')return 'はい、熱いから両手でね。お豆もたっぷり入れといたよ。';
  if(!w.pantry())return s.stock.food?'この分はもうご注文をいただいてるの。次の人の分も、仕入れておきたいね。':'食材を使い切っちゃった。次の仕入れ、どうしようか？';
  if(night)return '片付けが済んだら、残りのスープをみんなで分けようよ。';
  if(b.list().some(p=>Ground.seat(p.k)&&b.scenery(p).river))return '川辺のあの席、朝ごはんにぴったりだね。お皿の底に水の光が揺れるの。';
  return h<12?'荷ほどきしてたら、花の種が出てきたよ。食卓のそばに咲いたら素敵だね！':'玉ねぎはね、きつね色のもうちょっと先まで炒めるの。それがおいしいスープの秘密。'
 }
 // 話しかけた瞬間の一言。保留中のひらめきがあれば今すぐ聞ける。なければ二度目ごとに、次の手がかりを話す。
 function speak(w,f,guide=false){
  const s=w.s;
  let text=line(w,f,guide),found=null;
  if(!guide&&f.who!==8&&f.task!=='sleep'&&(!f.visitor||f.who===4)){
   const r=Craft.chat(w,f.who);
   f.chatter=(f.chatter||0)+1;
   if(r?.entry){found=r.entry;text=r.entry.text}
   else if(r?.hint&&f.chatter%2===0&&!['eat','soup','wait','receive','carry','sit','fell','quarry','pick','saw'].includes(f.task)&&f.act!=='serve'&&
    !(f.who===1&&(s.tracks.missed||!w.readiness().ready))&&(![1,3].includes(f.who)||w.pantry()))text=r.hint
  }
  const pet=f.who===8&&!guide;
  if(pet&&s.petted!==day(s.time)){
   s.petted=day(s.time);
   Camp.line(s,0,'マロンのたてがみを撫でた。手に草の匂いが残っている。',false,false)
  }
  return {text,found,pet,smile:!!found||['welcome','eat','finish','groom'].includes(f.task)||f.act==='serve'}
 }
 return {speak,why,reasons,lodging}
})();
