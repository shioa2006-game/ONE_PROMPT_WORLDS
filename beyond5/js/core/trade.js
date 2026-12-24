// 調達と加工。テオとの取引、荷駄隊、朝の仕入れ、王国の支援、原木の加工。銀貨は Camp.money だけで動かす。
const Trade=(()=>{
 const {key,I,J,adj,area,door}=Ground;
 // [テオの売値, 荷駄隊の売値, 買い取り値]。0 は扱わない。
 const prices={timber:[0,2,1],lumber:[4,3,2],stone:[0,2,1],cloth:[4,3,2],iron:[7,5,3],bloom:[0,0,1],sapling:[3,2,0],food:[3,2,0]};
 const capacity=30,farmPrice=3,farmTarget=16,awayTime=24,pattern=8,maxBatches=12;
 const hour=t=>(6+t/4)%24,day=t=>1+Math.floor(t/96);
 const spend=g=>g==='food'?'supply':'goods';
 function bought(s,g,n){
  s.stats.bought[g]=(s.stats.bought[g]||0)+n;
  if(g==='food')s.stats.foodIn+=n
 }
 // テオ。品ぞろえは来訪ごと。訪問を重ねると在庫と買い取りの予算が増える。
 function stockTheo(s,visit){
  const v=Math.min(visit,5);
  s.shop={visit,items:{lumber:4+2*v,cloth:4+2*v,iron:1+v,food:10,sapling:2+v},budget:16+8*v,
   patterns:visit>=2&&!s.recipes.includes('parasol')?['parasol']:[]}
 }
 function theo(w){
  return w.s.roster.find(f=>f.who===4&&!f.done&&f.task!=='sleep'&&f.task!=='leave')
 }
 function buy(w,g,n){
  const s=w.s,shop=s.shop,p=prices[g]?.[0];
  if(!theo(w)||!shop)return 'テオは野営地にいません';
  if(!p||!(shop.items[g]>=n)||n<1)return '在庫がありません';
  if(s.cash<p*n)return '銀貨が足りません';
  shop.items[g]-=n;s.stock[g]+=n;Camp.money(s,spend(g),p*n);bought(s,g,n);s.stats.trades++;
  return ''
 }
 function sell(w,g,n){
  const s=w.s,shop=s.shop,p=prices[g]?.[2];
  if(!theo(w)||!shop)return 'テオは野営地にいません';
  if(!p||n<1||s.stock[g]<n)return '売れる素材がありません';
  if(shop.budget<p*n)return 'テオの手持ちの銀貨が足りません';
  shop.budget-=p*n;s.stock[g]-=n;Camp.money(s,'sales',p*n);s.stats.trades++;
  return ''
 }
 // 一度に動かせる数。買いは店の在庫と所持金、売りは手持ちとテオの銀貨の少ない方に合わせる。
 function room(w,g,side){
  const s=w.s,shop=s.shop,buying=side==='buy';
  if(!theo(w)||!shop)return {n:0,p:0,why:'テオは野営地にいません'};
  const p=prices[g]?.[buying?0:2]||0,have=buying?shop.items[g]||0:s.stock[g]||0;
  if(!p||have<1)return {n:0,p,why:buying?'在庫がありません':'売れる素材がありません'};
  const afford=Math.floor((buying?s.cash:shop.budget)/p);
  if(afford<1)return {n:0,p,why:buying?'銀貨が足りません':'テオの手持ちの銀貨が足りません'};
  return {n:Math.min(have,afford),p,by:have<=afford?'have':'purse'}
 }
 // 求めた数のうち動かせる分だけを一度に取引する。実際に動いた数と銀貨を返す。
 function deal(w,g,want,side){
  const r=room(w,g,side),n=Math.min(want,r.n);
  if(n<1)return {n:0,value:0,error:r.why};
  const error=(side==='buy'?buy:sell)(w,g,n);
  if(error)return {n:0,value:0,error};
  return {n,value:n*r.p,error:'',short:n<want?r.by:''}
 }
 // テオと取引できないときの理由と、次に立ち寄る目安（13時以降、一日一度）。
 function absence(w){
  const s=w.s,t=s.theo,f=s.roster.find(q=>q.who===4&&!q.done);
  if(!s.open)return '旅人を迎えると、最初のお客として立ち寄ります。';
  const today=day(s.time),next=today>(t.lastDay??0)?today:(t.lastDay??0)+1;
  const when=next===today&&hour(s.time)>=13?'まもなく街道に姿を見せるころです。':'次の目安は'+next+'日目の13時以降です。';
  if(f?.task==='sleep')return '客用テントで休んでいます。朝はそのまま発つので、'+when;
  if(f)return '旅支度を済ませて出発するところです。'+when;
  return when
 }
 // 来訪中に仲間が作り方を思いつくこともある。陳列と購入の両方で既知の型紙を除く。
 function patterns(w){
  const s=w.s;
  return theo(w)?(s.shop?.patterns||[]).filter(k=>!Craft.known(s,k)):[]
 }
 function learnPattern(w,k){
  const s=w.s;
  if(!patterns(w).includes(k))return '扱っていません';
  if(s.cash<pattern)return '銀貨が足りません';
  Camp.money(s,'goods',pattern);
  s.shop.patterns=s.shop.patterns.filter(z=>z!==k);
  Craft.teach(w,k,'テオから日傘の型紙を買った','港町で流行ってる日傘の型紙さ。布と木材があれば、ここでも作れるよ。');
  return ''
 }
 // 荷駄隊。エルナがマロンを連れて峠の宿駅へ。前払い、出発前は取り消せる。
 const sum=o=>Object.values(o).reduce((a,n)=>a+n,0);
 function quote(buyList,sellList={}){
  let cost=0,income=0;
  for(const [g,n] of Object.entries(buyList))cost+=(prices[g]?.[1]||0)*n;
  for(const [g,n] of Object.entries(sellList))income+=(prices[g]?.[2]||0)*n;
  return {cost,income,load:sum(buyList),out:sum(sellList)}
 }
 function departure(t){
  const h=hour(t);
  return h>=6&&h<15?t+2:(Math.floor(t/96)+1)*96+4
 }
 // 到着の目安。往復の歩きと荷下ろしを含めた概算。
 const eta=t=>t.depart+awayTime+16;
 const phaseName=t=>({wait:'出発待ち',out:'宿駅へ移動中',away:'買い付け中',back:'帰還中',unload:'荷下ろし中'})[t.phase];
 // 比較・下書きも確定直前も同じ条件で調べる。売り荷の代金は帰着まで使えない。
 function orderError(w,buyList,sellList={}){
  const s=w.s;
  if(!s.open)return '旅人を迎えてから注文できます';
  if(s.trip)return '荷駄隊はもう出ています';
  for(const [g,n] of [...Object.entries(buyList),...Object.entries(sellList)])if(!Number.isSafeInteger(n)||n<0||!prices[g])return '数量を確認してください';
  for(const [g,n] of Object.entries(buyList))if(n&&!prices[g][1])return Craft.names[g]+'は宿駅で扱っていません';
  for(const [g,n] of Object.entries(sellList))if(n&&(!prices[g][2]||s.stock[g]<n))return Craft.names[g]+'が足りません';
  const q=quote(buyList,sellList);
  if(!q.load&&!q.out)return '品物を選んでください';
  if(q.load>capacity||q.out>capacity)return 'マロンが運べるのは'+capacity+'個までです';
  if(s.cash<q.cost)return '銀貨が足りません';
  return ''
 }
 function order(w,buyList,sellList={}){
  const error=orderError(w,buyList,sellList);
  if(error)return error;
  const s=w.s,q=quote(buyList,sellList);
  for(const [g,n] of Object.entries(buyList))if(n)Camp.money(s,spend(g),prices[g][1]*n);
  for(const [g,n] of Object.entries(sellList))s.stock[g]-=n;
  const clean=o=>Object.fromEntries(Object.entries(o).filter(([,n])=>n>0));
  s.trip={phase:'wait',buy:clean(buyList),sell:clean(sellList),cost:q.cost,ordered:s.time,depart:departure(s.time)};
  s.trip.eta=eta(s.trip);
  return ''
 }
 function cancel(w){
  const s=w.s,t=s.trip;
  if(!t||t.phase!=='wait')return '出発した後は取り消せません';
  for(const [g,n] of Object.entries(t.buy))Camp.money(s,spend(g),-prices[g][1]*n);
  for(const [g,n] of Object.entries(t.sell))s.stock[g]+=n;
  s.trip=null;return ''
 }
 const exits={erna:key(0,24),horse:key(0,23)};
 function home(w){
  const b=w.b,cart=b.find('wagon');
  return Company.around(b,cart)
 }
 function lead(w,f,to,task='trip'){
  if(f.at===to&&!f.path.length)return true;
  if(!f.path.length||f.to!==to)w.go(f,to,task);
  f.task=task;
  return false
 }
 function closest(w,f,cells,avoid){
  const d=w.b.routes(f.at).dist;
  return cells.filter(a=>a!==avoid&&Number.isFinite(d[a])).sort((a,c)=>d[a]-d[c])[0]
 }
 function tick(w){
  const s=w.s,t=s.trip;
  if(!t||!s.open)return;
  const erna=s.roster[1],horse=s.horse;
  if(t.phase==='wait'){
   if(s.time<t.depart)return;
   t.phase='out';t.depart=s.time;t.eta=eta(t);
   for(const f of [erna,horse]){f.task='trip';f.until=0}
   // 開拓の指示を抱えたまま出かけない。残った印は他の仲間が引き継ぐ。
   erna.mark=0;erna.markKind=null;erna.job=null;
   horse.loaded=sum(t.sell)>0;
   Camp.line(s,1,'マロンと峠の宿駅まで行ってきます。'+(sum(t.buy)?'頼まれた品は、ちゃんと揃えてきますね。':'売り荷は良い値で引き取ってもらいます。'),true);
   return
  }
  if(t.phase==='out'){
   const a=lead(w,erna,exits.erna),b=lead(w,horse,exits.horse);
   if(a&&b){t.phase='away';t.back=s.time+awayTime;erna.away=horse.away=true}
   return
  }
  if(t.phase==='away'){
   if(s.time<t.back)return;
   t.phase='back';erna.away=horse.away=false;horse.loaded=sum(t.buy)>0;
   erna.at=exits.erna;horse.at=exits.horse;erna.path=[];horse.path=[];erna.progress=horse.progress=0;
   return
  }
  if(t.phase==='back'){
   const spots=home(w);
   t.spotH??=closest(w,horse,spots);
   t.spotE??=closest(w,erna,[door(w.b.find('wagon')),...spots],t.spotH);
   if(t.spotH===undefined||t.spotE===undefined||!w.b.reach(t.spotH)||!w.b.reach(t.spotE)){
    t.spotH=closest(w,horse,home(w));t.spotE=closest(w,erna,[door(w.b.find('wagon')),...home(w)],t.spotH)
   }
   const a=lead(w,erna,t.spotE),b=lead(w,horse,t.spotH);
   if(a&&b||s.time>t.back+30){
    t.phase='unload';t.until=s.time+1.2;
    w.stop(horse,'trip',1.2);w.stop(erna,'trip',1.2,'work');
    const cart=w.b.find('wagon'),here=Ground.pos(erna.at);
    erna.dir=cart.x<here.x?'left':'right'
   }
   return
  }
  if(t.phase==='unload'&&s.time>=t.until)deliver(w)
 }
 function deliver(w){
  const s=w.s,t=s.trip,erna=s.roster[1],horse=s.horse;
  for(const [g,n] of Object.entries(t.buy)){s.stock[g]+=n;bought(s,g,n)}
  const income=quote({},t.sell).income;
  if(income)Camp.money(s,'sales',income);
  s.stats.deliveries++;s.trip=null;
  horse.loaded=false;horse.task='rest';horse.until=s.time+3;horse.away=false;
  erna.task='idle';erna.until=s.time+.3;erna.away=false;
  const list=Object.entries(t.buy).map(([g,n])=>Craft.names[g]+n).join('・');
  Camp.line(s,1,'ただいま戻りました。'+(list?list+'を荷馬車に入れておきますね。':'')+(income?'売り荷は銀貨'+income+'枚になりました。':''),true);
  w.fx('delivery',{f:horse,gain:t.buy,income,sell:t.sell});
  return t
 }
 // 見込みと翌朝の会計で同じ数を使う。村は倉庫の残りを見て補い、別途届く支援は含めない。
 function farmOrder(s){
  const target=s.farmTarget??farmTarget,need=Math.max(0,target-s.stock.food);
  const n=s.farm?Math.min(need,Math.max(0,Math.floor(s.cash/farmPrice))):0;
  return {target,need,n,cost:n*farmPrice}
 }
 // 朝6時。村からの仕入れ、王国の支援、評判の落ち着き。
 function morning(w){
  const s=w.s,notes=[];
  const {target,n,cost}=farmOrder(s),short=s.previous?.why?.food||0;
  // 前の日に食材切れで断った人がいたら、仕入れ量を見直す手がかりを添える。
  if(short>=2&&s.farm&&target<48)notes.push('昨日は食材切れで'+short+'人をお断りしました。資材の「朝の仕入れ」を増やせますよ。');
  if(n>0){s.stock.food+=n;Camp.money(s,'supply',cost);bought(s,'food',n);notes.push('今朝は川上の村から食材を'+n+'食分、銀貨'+cost+'枚で仕入れました。')}
  if(s.stock.food<3&&s.cash<9&&!s.trip&&s.time-s.aided>=192){
   s.stock.food+=10;s.aided=s.time;s.today.aid=(s.today.aid||0)+10;s.total.aid=(s.total.aid||0)+10;s.stats.foodIn+=10;
   notes.push('王国の開拓支援で、食材が10食分届きました。素材を荷駄隊やテオに売れば、銀貨も作れます。')
  }
  s.fame=Math.round(s.fame*.9*10)/10;
  return notes
 }
 // 加工。製材所があれば原木1→木材2、なければ荷馬車で原木2→木材1。
 function mill(w){
  const b=w.b,p=b.find('sawmill');
  return p&&b.reach(door(p))?p:null
 }
 const sawRate=machine=>machine?{timber:1,lumber:2,time:3}:{timber:2,lumber:1,time:4};
 function recipe(w){return sawRate(mill(w))}
 function batch(w,f){
  const s=w.s;
  if(f.who!==2||s.make<1)return null;
  const q=recipe(w);
  if(s.stock.timber<q.timber)return null;
  const site=mill(w)||w.b.find('wagon'),a=door(site);
  if(!w.b.reach(a)||s.roster.some(z=>z!==f&&(z.at===a||z.path.length&&z.to===a)))return null;
  if(!w.go(f,a,'errand'))return null;
  f.job='saw';f.workDir=Ground.front(site);
  return a
 }
 function startBatch(w,f){
  const q=recipe(w);
  w.stop(f,'saw',q.time,'work');
  f.dir=[0,3].includes(f.workDir)?'left':'right'
 }
 function finishBatch(w,f){
  const s=w.s,q=recipe(w);
  if(s.make<1||s.stock.timber<q.timber)return null;
  s.stock.timber-=q.timber;s.stock.lumber+=q.lumber;s.make--;s.stats.made++;
  s.stats.used.timber=(s.stats.used.timber||0)+q.timber;
  const site=mill(w)||w.b.find('wagon');
  w.fx('gain',{x:site.x,y:site.y,gain:{lumber:q.lumber},who:2});
  return q
 }
 return {prices,capacity,farmPrice,farmTarget,farmOrder,pattern,patterns,stockTheo,theo,buy,sell,room,deal,absence,learnPattern,quote,orderError,order,cancel,departure,eta,phaseName,tick,deliver,morning,mill,maxBatches,sawRate,recipe,batch,startBatch,finishBatch,exits}
})();
