// 素材・持参品・レシピ・発見。銀貨と素材を分け、物件ごとに使った分を記録して撤去や取り消しで戻す。
const Craft=(()=>{
 // 素材の表示順。食材も倉庫に入るが、建築には使わない。
 const goods=['timber','lumber','stone','cloth','iron','bloom','sapling','food'];
 const names={timber:'原木',lumber:'木材',stone:'石',cloth:'布',iron:'鉄',bloom:'野花',sapling:'苗木',food:'食材',coin:'銀貨',kettle:'調理鍋'};
 const units={food:'食分'};
 // 調達方法。建築メニューの「足りないとき」と資材パネルで同じ文を使う。
 const sources={
  timber:'森の木を伐る（開拓）・荷駄隊',lumber:'原木を加工・テオ・荷駄隊',stone:'岩場で岩を割る（開拓）・荷駄隊',
  cloth:'テオ・荷駄隊',iron:'テオ・荷駄隊',bloom:'草原の野花を摘む（開拓）',sapling:'木を伐ると根元から・テオ・荷駄隊',
  food:'朝の仕入れ・テオ・荷駄隊',coin:'旅人の食事と宿泊・素材の売却',kettle:'持参品（一つだけ。焚き火から下ろすと戻ります）'
 };
 // 王国から支給された持参品。kettle は調理用焚き火にかける鍋。
 const issued={royal:1,crew:1,kettle:1,folding:1,log:2,crate:2,flag:1,lantern:1};
 const start={timber:6,lumber:10,stone:6,cloth:8,iron:3,bloom:0,sapling:0,food:20};
 const fund=100;
 // coin は部品代として銀貨で払う分。kettle は持参品の調理鍋。
 const recipes={
  log:{timber:1},logbench:{timber:2},plank:{lumber:3},hitch:{timber:2},crate:{lumber:2},
  fire:{stone:4,timber:2},hearth:{stone:4,timber:2,kettle:1},path:{},fence:{timber:1},flower:{bloom:2},
  guest:{lumber:4,cloth:6,iron:1},
  chair:{lumber:2},bench:{lumber:3},table:{lumber:4,cloth:1},desk:{lumber:3,cloth:1},sign:{lumber:2},
  guide:{lumber:2,timber:1},lamp:{lumber:1,iron:1,coin:4},parasol:{cloth:2,lumber:1},pot:{stone:1,bloom:1},
  hedge:{sapling:1},tree:{sapling:1},barrel:{lumber:2,iron:1},sawmill:{timber:6,stone:4,iron:2,coin:20}
 };
 const basics=['log','logbench','plank','hitch','crate','fire','hearth','path','fence','flower','guest'];
 // 建築メニューの分類。並び順はそのまま一覧の順。
 const shelves=[
  {id:'camp',title:'野営',items:['royal','crew','fire','hearth','lantern','flag','hitch','crate','barrel']},
  {id:'dine',title:'宿と食事',items:['guest','log','logbench','chair','bench','folding','plank','table','desk','parasol']},
  {id:'road',title:'道と案内',items:['path','fence','guide','sign','lamp']},
  {id:'garden',title:'庭と景観',items:['flower','pot','hedge','tree']},
  {id:'work',title:'生産',items:['sawmill']}
 ];
 const shelf=k=>shelves.find(q=>q.items.includes(k))?.id;
 const title=k=>k==='tree'?'若木を植える':Ground.name(k);
 // 撤去・取り消しで戻す量。持参品は kit、鍋は use の kettle。
 const pool=(s,g)=>g==='kettle'?s.carried:s.stock;
 const known=(s,k)=>s.recipes.includes(k);
 const kit=(s,k)=>(s.carried[k]||0)>0;
 function listed(s,k){return kit(s,k)||known(s,k)}
 // 新しく置くときの支払い。持参品が残っていれば先に使う。
 function price(s,k){
  if(kit(s,k))return {kit:1,use:{},coin:0};
  if(!known(s,k))return null;
  const use={...recipes[k]},coin=use.coin||0;delete use.coin;
  return {kit:0,use,coin}
 }
 function lacking(s,q){
  const out={};
  for(const [g,n] of Object.entries(q.use))if((pool(s,g)[g]||0)<n)out[g]=n-(pool(s,g)[g]||0);
  if(q.coin>s.cash)out.coin=q.coin-s.cash;
  return out
 }
 const text=(use,sep='・')=>Object.entries(use).filter(([,n])=>n).map(([g,n])=>names[g]+n).join(sep);
 // 物件の前後から、倉庫と持参品の増減を求める。正は倉庫に戻る量。
 function change(before,after){
  const stock={},carried={};
  const add=(list,sign)=>{for(const p of list){
   if(p.kit)carried[p.k]=(carried[p.k]||0)+sign;
   for(const [g,n] of Object.entries(p.use||{})){
    const box=g==='kettle'?carried:stock;box[g]=(box[g]||0)+sign*n
   }
  }};
  add(before,1);add(after,-1);
  return {stock,carried}
 }
 function shortage(s,d){
  const out={};
  for(const [g,n] of Object.entries(d.stock))if((s.stock[g]||0)+n<0)out[g]=-((s.stock[g]||0)+n);
  for(const [k,n] of Object.entries(d.carried))if((s.carried[k]||0)+n<0)out[k]=-((s.carried[k]||0)+n);
  return out
 }
 function commit(s,d){
  for(const [g,n] of Object.entries(d.stock))if(n){
   s.stock[g]=(s.stock[g]||0)+n;
   if(n<0)s.stats.used[g]=(s.stats.used[g]||0)-n;
   else if(s.stats.used[g])s.stats.used[g]=Math.max(0,s.stats.used[g]-n)
  }
  for(const [k,n] of Object.entries(d.carried))if(n)s.carried[k]=(s.carried[k]||0)+n
 }
 const refund=p=>({...(p.use||{}),...(p.kit?{[p.k]:1}:{}),...(p.paid?{coin:p.paid}:{})});
 function stats(){
  return {logMeals:0,tableMeals:0,noonRiver:0,nightGuests:0,nightMeals:0,missFar:0,missFull:0,felled:0,quarried:0,picked:0,
   planted:0,beds:0,fences:0,made:0,bought:{},used:{},deliveries:0,cargo:0,bowls:0,foodIn:0,trades:0}
 }
 function setup(s){
  s.stock={...start};s.carried={...issued};s.recipes=[...basics];s.fresh=[];s.finds=[];s.ideas={};s.lastFind=-99;
  s.marks=[];s.picked={};s.stumps=[];s.make=0;s.trip=null;s.shop=null;s.farm=true;s.farmTarget=16;s.fame=0;s.fund=fund;s.aided=-999;
  s.stats=stats()
 }
 // v0.2 までのキットを v0.3 のレシピに置き換える。
 const legacy={wood:['chair','bench','table','fence','sign','guide'],garden:['flower','tree','hedge'],goods:['lamp','pot','parasol'],cargo:['crate','barrel']};
 function migrate(s,b){
  const learned=Array.isArray(s.learned)?s.learned:Object.keys(legacy);
  const placed=k=>b.list().some(p=>p.k===k);
  setup(s);
  s.fund=84;
  for(const id of learned)for(const k of legacy[id]||[])if(!s.recipes.includes(k))s.recipes.push(k);
  if(learned.includes('wood'))s.recipes.push('desk');
  // 置いてある幕と鍋は、持参品から置いたものとして記録し直す。撤去すれば持参品に戻る。
  for(const p of b.list()){
   if((p.k==='royal'||p.k==='crew')&&!p.paid){p.kit=1;s.carried[p.k]=0}
   if(p.k==='hearth'){p.use={kettle:1};s.carried.kettle=0}
  }
  if(placed('desk')&&!s.recipes.includes('desk'))s.recipes.push('desk');
  delete s.learned;
  for(const book of [s.today,s.total,s.yesterday])if(book)for(const k of ['goods','sales'])book[k]??=0;
  for(const row of [s.tracks,s.previous])if(row)row.why??={};
  // 旧版は一杯ごとに食材を仕入れていた。仕入れた食材と売った杯数を同じ数として記録する。
  s.stats.bowls=s.total.food/8;s.stats.foodIn=s.stats.bowls;if(s.stats.bowls)s.stats.bought.food=s.stats.bowls;
  s.v=2
 }
 function check(s,b){
  const bad=()=>{throw Error('素材の記録を確認してください')};
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  // 朝の仕入れ量は v0.3 の途中で加えた。記録になければ既定の16食分。
  s.farmTarget??=16;
  if(!count(s.farmTarget)||s.farmTarget>48)bad();
  if(!s.stock||!s.carried||!Array.isArray(s.recipes)||!Array.isArray(s.fresh)||!Array.isArray(s.finds)||
   !s.ideas||typeof s.ideas!=='object'||!Array.isArray(s.marks)||!s.picked||!s.stats||!count(s.make)||typeof s.farm!=='boolean'||
   !Number.isFinite(s.fame)||!Number.isFinite(s.fund))bad();
  for(const g of goods)if(!count(s.stock[g]))bad();
  for(const [k,n] of Object.entries(s.carried))if(!Object.hasOwn(issued,k)||!count(n))bad();
  for(const k of s.recipes)if(!recipes[k])bad();
  // 旧版には shown がない。未確認の印を残したまま読み込み、明示的な false だけを自動演出の対象にする。
  for(const f of s.finds){
   if(!f||typeof f.id!=='string'||!/^[a-zA-Z0-9]+$/.test(f.id)||!count(f.who)||f.who>4||
      typeof f.text!=='string'||typeof f.cause!=='string'||
      !Array.isArray(f.items)||!f.items.length||f.items.some(k=>!Object.hasOwn(recipes,k)||!known(s,k))||
      typeof f.seen!=='boolean'||f.shown!==undefined&&typeof f.shown!=='boolean')bad()
  }
  for(const p of b.list()){
   if(p.kit!==undefined&&p.kit!==1)bad();
   if(p.use!==undefined){
    if(!p.use||typeof p.use!=='object')bad();
    for(const [g,n] of Object.entries(p.use))if(!(goods.includes(g)||g==='kettle')||!count(n))bad()
   }
  }
  // 調理鍋は一つだけ。置いた鍋と持参品の残数を合わせて1を超えない。
  const kettles=b.list().filter(p=>p.use?.kettle).length+(s.carried.kettle||0);
  if(kettles>1)bad()
 }
 // ひらめき。条件を満たすと保留し、提案者がいて間隔が空いたときに発表する。
 const day=t=>1+Math.floor(t/96),hour=t=>(6+t/4)%24;
 const ideas=[
  {id:'seats',who:2,items:['chair','bench'],
   when:(s,w)=>s.stats.logMeals>=3||s.stats.missFull>=1&&s.stats.bowls>=2,
   story:s=>s.stats.logMeals>=3?
    {cause:'丸太の席で旅人が食事を重ねた',text:'あの丸太、ずいぶん気に入られたな。\n背もたれをつけてみるか。……肘掛けも悪くねえぞ。'}:
    {cause:'食事の席がいっぱいになった',text:'この間は、あっという間に席が埋まっちまったな。\n次は背もたれをつけよう。旅の荷も下ろせるようにさ。'},
   hint:'丸太に腰掛けて食べる旅人を、もう少し眺めていたいんだ。座り心地ってのは、使う奴を見ないと分からねえ。'},
  {id:'table',who:3,items:['table'],cause:'卓のそばで旅人が食事をした',
   when:s=>s.stats.tableMeals>=3,
   text:'お皿を置いたら、両手があくでしょ？\n長い卓を囲んでさ、隣の人にパンを渡せたらいいなあ。',
   hint:'お皿を置ける卓のそばで食べてもらうと、みんなの顔がほころぶの。もっと見てみたいな。'},
  {id:'desk',who:1,items:['desk'],cause:'最初の商いを帳簿にまとめた',
   when:s=>s.stats.bowls>=12||day(s.time)>=2&&s.stats.bowls>=4,
   text:'帳簿の一行目を、つい読み返してしまうんです。\nそろそろ荷台を卒業して、私の机が欲しくなりました。',
   hint:'スープが何杯売れたか、毎晩ここに書き留めていますね。頁が埋まってきたら、ご相談したいことがあります。'},
  {id:'lamp',who:0,items:['lamp'],cause:'夜更けに旅人が食事をした',
   when:(s,w)=>s.stats.nightMeals>=2&&(w.b.list().some(p=>p.k==='lantern')||day(s.time)>=3),
   text:'日が暮れてからも、スープを飲む人がいるんだね。帰り道も照らせるように、鉄の柱に灯りを掛けたらどうかな。',
   hint:'日が落ちたあとも、旅人は来るのかな。持ってきたランタンを席のそばに置いて、夜の様子を見てみたいね。'},
  {id:'guide',who:0,items:['guide'],cause:'鍋までの道が遠く、旅人を見送った',
   when:s=>s.stats.missFar>=1,
   text:'お腹をすかせた旅人が、鍋まで来られなかったね。街道に道しるべを立てて、野営地まで案内しよう。',
   hint:'街道を行く人が、みんなここに気づいてくれているといいんだけど。'},
  // 同じ作り方への別の道筋。先に条件を満たしたほうで発見する。
  {id:'guide2',who:0,items:['guide'],cause:'テオが何度も立ち寄った',
   when:s=>s.theo.visits>=3,
   text:'テオはもう、ここまでの道を覚えてくれたかな。初めての人も迷わないように、街道に道しるべを立てよう。',
   hint:'街道を行く人が、みんなここに気づいてくれているといいんだけど。'},
  {id:'sign',who:1,items:['sign'],
   when:s=>s.firstRest||s.theo.visits>=2,
   story:s=>!s.firstRest?
    {cause:'テオが再び立ち寄った',text:'テオさんがまた立ち寄ってくださいました。次は遠くからでもわかるように、名前を書いた看板を出しましょうか。'}:
    s.theo.visits<2?
     {cause:'旅人が泊まって朝を迎えた',text:'ここで朝を迎えたお客様に、宿の名前を覚えて帰っていただけたら。木の看板を出しましょうか。'}:
     {cause:'旅人を迎えるうちに',text:'旅人の目に留まるように、ここにも名前を掲げませんか？　木の看板が似合いそうです。'},
   hint:'お泊まりのお客様に、朝まで気持ちよく過ごしていただけたら、何かお返しを考えたいですね。'},
  {id:'parasol',who:3,items:['parasol'],cause:'昼の川辺で旅人が食事をした',
   when:s=>s.stats.noonRiver>=2,
   text:'お昼の川辺、きらきらして、まぶしいくらいだね。\nあの席に、布で小さな木陰を作ってあげたいな。',
   hint:'川辺の席って、お昼はどうなんだろう。日差しの中で食べる人を見てみたいな。'},
  {id:'pot',who:3,items:['pot'],
   when:s=>s.stats.picked>=1||s.stats.beds>=1,
   story:s=>({cause:s.stats.picked?'野花を摘んだ':'花壇を作った',text:'小さな鉢に野花を植えたら、卓のそばにも飾れるね。石をくりぬいて鉢にしよう！'}),
   hint:'草原の野花、摘んできたら花壇にできるかな。'},
  {id:'tree',who:0,items:['tree'],cause:'初めて木を伐った',
   when:s=>s.stats.felled>=1,
   text:'伐った木の根元に、若木が育っていたよ。好きな場所に植え直せば、いつか木陰になる。',
   hint:'森の木を伐るときは、どの木を残すか考えたいね。'},
  {id:'hedge',who:3,items:['hedge'],
   when:s=>s.stats.fences>=3||s.stats.planted>=1,
   story:s=>({cause:s.stats.planted?'若木を植えた':'柵をいくつも作った',text:'苗木を並べて生け垣にしたら、花が咲く季節が楽しみになるよ。'}),
   hint:'道と席のあいだを、何かでやさしく区切れたらいいのにな。'},
  {id:'sawmill',who:2,items:['sawmill'],cause:'木材の需要が増えた',
   when:s=>(s.stats.used.lumber||0)>=14||s.stats.made>=3||(s.stats.bought.lumber||0)>=8,
   text:'板が要るなら、大鋸を据えた製材所はどうだ？　原木一本から、木材が二つとれるぞ。',
   hint:'木材を使う仕事が増えたら、ちょいと考えがあるんだ。'},
  {id:'barrel',who:2,items:['barrel'],
   when:s=>s.stats.cargo>=1||s.stats.deliveries>=1,
   story:s=>({cause:s.stats.cargo?'マロンが荷を運んだ':'荷駄隊が宿駅から帰った',text:'マロンの働きぶり、見事なもんだ。荷ほどきが済んだら、水や酒を蓄える樽でもこしらえるか。'}),
   hint:'マロンが荷を運べる場所があれば、荷馬車の奥の物も出してやれるんだがな。'}
 ];
 const gap=36;
 const fresh=(s,idea)=>idea.items.some(k=>!s.recipes.includes(k));
 function watch(w){
  const s=w.s;
  for(const idea of ideas)if(!s.ideas[idea.id]&&fresh(s,idea)&&idea.when(s,w))s.ideas[idea.id]=s.time
 }
 // 提案者が起きて野営地にいるか。荷駄隊のエルナ、眠っている人、テオの不在を除く。
 function present(w,who){
  const f=w.s.roster.find(z=>z.who===who);
  return !!f&&!f.away&&f.task!=='sleep'&&f.task!=='trip'&&!f.done
 }
 function waiting(w,who){
  const s=w.s;
  return ideas.filter(q=>s.ideas[q.id]!==undefined&&fresh(s,q)&&(who===undefined||q.who===who))
   .sort((a,b)=>s.ideas[a.id]-s.ideas[b.id])[0]
 }
 function announce(w,idea,cause,text,who=idea.who){
  const s=w.s,items=idea.items.filter(k=>!s.recipes.includes(k));
  if(!items.length)return null;
  // 保留中に別の条件も満たすことがある。発表時の事実で一度だけ文章を選び、日誌にはそのまま残す。
  // テオの型紙など、直接教わったときはその経緯を優先する。
  const story=idea.story?idea.story(s):idea;
  cause??=story.cause;text??=story.text;
  s.recipes.push(...items);
  for(const k of items)if(!s.fresh.includes(k))s.fresh.push(k);
  delete s.ideas[idea.id];
  s.lastFind=s.time;
  const h=hour(s.time),entry={id:idea.id,day:day(s.time),at:String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(s.time*15)%60).padStart(2,'0'),
   who,items,text,cause,shown:false,seen:false};
  s.finds.unshift(entry);
  if(s.finds.length>40)s.finds.length=40;
  Camp.line(s,who,'新しい作り方　'+items.map(title).join('・')+'　（'+cause+'）',true,false,{findId:idea.id});
  w.fx('discover',entry);
  return entry
 }
 // 一日に何度もひらめかないよう、前回から gap 以上空ける。夜中は発表しない。
 function tick(w){
  const s=w.s;if(!s.open)return;
  watch(w);
  const h=hour(s.time);
  if(s.time-s.lastFind<gap||h<7||h>=21)return;
  const idea=ideas.filter(q=>s.ideas[q.id]!==undefined&&fresh(s,q)&&present(w,q.who)).sort((a,b)=>s.ideas[a.id]-s.ideas[b.id])[0];
  if(idea&&s.time-s.ideas[idea.id]>=1)announce(w,idea)
 }
 // 話しかけたとき。保留中なら今すぐ、なければ次の手がかり。
 function chat(w,who){
  const s=w.s;
  if(!s.open)return null;
  watch(w);
  const idea=waiting(w,who);
  if(idea)return {entry:announce(w,idea)};
  const next=ideas.find(q=>q.who===who&&fresh(s,q)&&!s.ideas[q.id]);
  return next?{hint:next.hint}:null
 }
 // テオから型紙を買ったとき。会話を経ず即座に発見する。
 function teach(w,id,cause,text){
  const idea=ideas.find(q=>q.id===id);
  return idea?announce(w,idea,cause,text,4):null
 }
 return {goods,names,units,sources,issued,start,fund,recipes,basics,shelves,shelf,title,pool,known,kit,listed,price,lacking,text,
  change,shortage,commit,refund,setup,migrate,check,ideas,watch,waiting,announce,tick,chat,teach,stats}
})();
