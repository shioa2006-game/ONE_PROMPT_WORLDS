// 右の台帳。今使える量と、これから届く量を別に示す。各行の先で依頼・注文を行う。
const Sources=(()=>{
 'use strict';
 const {act,esc,face,when}=Panels,G=Glyphs.html;
 const title={tree:'木を伐る',rock:'岩を割る',bloom:'野花を摘む'};
 const activity={tree:'伐採中',rock:'採石中',bloom:'採集中'};
 const material={tree:'timber',rock:'stone',bloom:'bloom'};
 const kindFor=g=>Object.keys(Wilds.kinds).find(k=>Wilds.kinds[k].gain[g]);
 const unit=g=>Craft.units[g]||'個';
 const price=(g,n,cost)=>n+unit(g)+'・銀貨'+cost+'枚';
 const yieldOf=(q,n=1)=>'原木'+n*q.timber+' → 木材'+n*q.lumber;
 const duringDay=s=>!s.open?'開営後':Camp.hour(s.time)>=6&&Camp.hour(s.time)<19?'日中':'次の朝';
 // 出来高には現在挽いている分も含む。着手前に原木を使ってしまうこともある。
 function pending(w,g){
  const s=w.s,parts=[],order=s.trip?.buy[g];
  if(order)parts.push('注文 '+order);
  if(g==='lumber'&&s.make){
   const q=Trade.recipe(w);
   parts.push((s.stock.timber<q.timber?'原木待ち ':s.roster[2].task==='saw'?'加工中 ':'加工待ち ')+q.lumber*s.make)
  }
  const kind=kindFor(g);
  if(kind){
   const n=s.marks.filter(m=>m.kind===kind).length;
   if(n)parts.push('印 '+n+'か所')
  }
  return parts.join('・')
 }
 // 行全体を押せる。取引できない方法には移動の矢印を付けず、理由を読み取れるようにする。
 function path(pic,name,value,notes,action,arg='',hint=''){
  const body=pic+'<span class="sourceBody"><span class="sourceHead"><strong>'+name+'</strong><b>'+value+'</b></span>'+
   notes.filter(Boolean).map(note=>'<span>'+esc(note)+'</span>').join('')+'</span>';
  return action?act(action,body+'<i aria-hidden="true">›</i>',arg,'sourcePath',hint):
   '<div class="sourcePath unavailable">'+body+'</div>'
 }
 function shop(w,g,n){
  const s=w.s,p=Trade.prices[g][0],icon=face(4,true,48),name='テオの店';
  if(!p)return path(icon,name,'取扱なし',[Craft.names[g]+'は店に並びません']);
  if(!Trade.theo(w)||!s.shop)return path(icon,name,'不在',[
   '通常は'+price(g,n,p*n)+'・在庫未定',Trade.absence(w)
  ]);
  const r=Trade.room(w,g,'buy'),buy=Math.min(n,r.n),stock=s.shop.items[g]||0;
  if(!stock)return path(icon,name,'売り切れ',['通常は'+price(g,n,p*n)+'・次回の在庫未定']);
  const note=buy<n?(buy?'あと'+(n-buy)+unit(g)+'不足・':'')+(r.by==='have'?'店の在庫まで':'銀貨不足'):'';
  return path(icon,name,buy?price(g,buy,p*buy):'銀貨不足',[
   '在庫'+stock+'・単価'+p+'枚'+(buy?'・すぐ入庫':''),buy?note:price(g,n,p*n)+'必要'
  ],'sourceShop',g,'時間を止めて、テオの店で売買する')
 }
 function trip(w,g,n,draft){
  const s=w.s,t=s.trip,icon=face(8,false,48),name='マロンの荷駄隊';
  if(!Trade.prices[g][1])return path(icon,name,'取扱なし',['宿駅での買い付けはできません']);
  if(t){
   const count=t.buy[g]||0,rest=n-count;
   return path(icon,name,Trade.phaseName(t),[
    count?Craft.names[g]+count+unit(g)+'を注文済み'+(rest>0?'・届いてもあと'+rest+unit(g):''):'別の注文あり・追加不可',
    t.phase==='unload'?'荷下ろし後に入庫':t.eta>s.time?'帰着目安 '+when(t.eta):'帰着の目安を過ぎています'
   ],'sourceTrip',g,'荷駄隊の注文と現在地を確認する')
  }
  const cost=Trade.quote({[g]:n}).cost;
  if(!s.open)return path(icon,name,price(g,n,cost),[Trade.orderError(w,{[g]:n})]);
  const depart=Trade.departure(s.time),eta=Trade.eta({depart}),q=Trade.quote(draft.buy,draft.sell);
  const saved=draft.buy[g]||0,buy={...draft.buy,[g]:Math.max(saved,n)};
  const error=Trade.orderError(w,buy,draft.sell);
  const time=when(depart)+'発 → '+(Camp.day(depart)===Camp.day(eta)?Camp.hh(eta):when(eta))+'頃着';
  const note=saved?'下書きに'+Craft.names[g]+saved+unit(g):q.load||q.out?'他の下書きあり':'';
  return path(icon,name,price(g,n,cost),[time,[note,error].filter(Boolean).join('・')],'sourceTrip',g,'宿駅への注文を編集する。確定するまで銀貨は使いません')
 }
 // 地図上の木はプレイヤーが選ぶ。印だけ・移動中・作業中を区別し、採取前には在庫に数えない。
 function gather(w,kind,forBoards=false){
  const s=w.s,marked=s.marks.filter(m=>m.kind===kind),q=Wilds.kinds[kind];
  const available=kind==='bloom'?[...Wilds.patches.values()].some(p=>Wilds.blooming(s,w.b,p)&&Wilds.spots(w,p).length):
   w.b.list().some(p=>p.k===kind&&Wilds.wild(p)&&Wilds.spots(w,p).length);
  const active=s.roster.find(f=>f.task===q.task),going=s.roster.find(f=>f.job===q.task&&f.task==='errand');
  const state=active?Camp.label(active)+'が'+activity[kind]:going?Camp.label(going)+'が移動中':'作業待ち';
  return path(G(material[kind],32),title[kind]+(forBoards?'（要加工）':''),'銀貨不要',[
   '1か所で'+Wilds.yieldText(kind)+(kind==='tree'?'・切り株に':''),
   !available?'今は採れる場所がありません':marked.length?'印'+marked.length+'か所・'+state:
    '地図に印を付けて'+duringDay(s)+'に作業'
  ],available||marked.length?'sourceWild':null,kind,'開拓で'+q.label+'を自分で選ぶ')
 }
 function milling(w,n){
  const s=w.s,q=Trade.recipe(w),runs=Math.ceil(n/q.lumber),need=runs*q.timber,logs=s.stock.timber;
  const site=Trade.mill(w)?'製材所':'手挽き';
  const status=s.make?'依頼済み '+s.make+'回':duringDay(s)+'に順次加工';
  return path(face(2,true,48),'バルドの加工','銀貨不要',[
   site+' '+yieldOf(q,runs)+'（'+runs+'回）',
   (logs<need?'原木あと'+(need-logs):'原木'+logs+'所持')+'・'+status
  ],'sourceMill','','原木の在庫を確認して、加工の回数を決める')
 }
 function coin(w){
  const s=w.s,here=Trade.theo(w)&&s.shop;
  const canSell=here&&Craft.goods.some(g=>Trade.room(w,g,'sell').n);
  return path(G('coin',32),'野営地の商い','所持 '+s.cash+'枚',['旅人の食事や宿泊で銀貨が入ります。'])+
   path(face(4,true,48),'テオに売る',here?'その場で入金':'不在',[!here?Trade.absence(w):canSell?
    '買い取り予算 '+s.shop.budget+'枚':'今は買い取れる素材がありません'],here?'sourceSell':null)+
   path(face(8,false,48),'荷駄隊で売る',s.trip?Trade.phaseName(s.trip):'帰着後に入金',[
    !s.open?'旅人を迎えてから注文できます':s.trip?'注文と帰着の目安を確認':'素材を売り荷として預けます'
   ],s.open?'sourceTrip':null,'coin')
 }
 function compare(w,g,missing,draft={buy:{},sell:{}}){
  if(g==='coin')return '<div class="sourcePaths">'+coin(w)+'</div>';
  if(g==='kettle')return '<div class="sourcePaths">'+path(G('kettle',32),'調理鍋','持参品',[Craft.kit(w.s,g)?
   '最初のひとつを持参。調理用焚き火か、設置した焚き火に使えます。':'調理鍋はひとつ。調理用焚き火を移動して使えます。'])+'</div>';
  const n=missing||1,kind=kindFor(g);
  const local=g==='lumber'?milling(w,n)+gather(w,'tree',true):kind?gather(w,kind):'';
  const have=g==='food'?w.availableFood():Craft.pool(w.s,g)[g]||0;
  return '<div class="sourcePaths"><h3>'+G(g,24)+Craft.names[g]+'　'+(g==='food'?'使える分':'手持ち')+' '+have+
   '　'+(missing?'あと '+missing:'追加1'+unit(g)+'の目安')+'</h3>'+
   shop(w,g,n)+trip(w,g,n,draft)+local+'</div>'
 }
 // 加工は「残り回数」の指示。原木を確保しているわけではなく、挽き終えた分だけ在庫が動く。
 function work(w,missing=0){
  const s=w.s,b=w.b,q=Trade.recipe(w),site=Trade.mill(w),logs=s.stock.timber,mill=b.find('sawmill');
  const count=s.make,baldo=s.roster[2],need=Math.ceil(missing/q.lumber),available=Math.floor(logs/q.timber);
  const per=Trade.sawRate(true),plan=Craft.known(s,'sawmill')&&Panels.revealed(s,'sawmill');
  const order=s.trip?.buy.timber||0;
  const status=!count?'依頼なし':logs<q.timber?'原木待ち':!site&&!b.reach(Ground.door(b.find('wagon')))?'荷馬車の作業場所が塞がれています':
   baldo.task==='saw'?'バルドが加工中':baldo.task==='errand'&&baldo.job==='saw'?'バルドが移動中':'作業待ち・'+duringDay(s)+'に着手';
  const step=(delta,disabled)=>'<button data-act="make" data-arg="'+delta+'"'+(disabled?' disabled':'')+'>'+(delta>0?'＋':'−')+'1回</button>';
  return '<section class="sourceWork"><h3>'+G('saw',24)+'原木を木材に'+
   '<small>'+(site?'製材所':'荷馬車で手挽き')+'・銀貨不要</small></h3>'+
   '<p>1回で <b>'+yieldOf(q)+'</b>　手持ちの原木 '+logs+'</p>'+
   '<p>今の原木で'+available+'回分'+(need?'・木材'+missing+'個には'+need+'回必要':'')+'</p>'+
   '<div class="batchSteps">'+step(-1,!count)+'<strong>依頼残り '+count+'回</strong>'+step(1,count>=Trade.maxBatches)+'</div>'+
   '<p class="batchState">'+status+(count?'　'+yieldOf(q,count):'　木材 '+s.stock.lumber+'個・累計 '+s.stats.made+'回加工')+'</p>'+
   (count>available?'<p class="batchLack">全て挽くには原木があと'+(count*q.timber-logs)+'必要です。</p>':'')+
   '<p class="note">＋で依頼、−で取消。日中にバルドが順番に挽きます。</p></section>'+
   '<div class="sourcePaths">'+gather(w,'tree')+
   path(face(8,false,48),'原木を仕入れる',s.trip?Trade.phaseName(s.trip):'1個・銀貨'+Trade.prices.timber[1]+'枚',[
    !s.open?'旅人を迎えてから注文できます':order?'原木'+order+'個を注文済み':s.trip?'別の注文あり・追加不可':'木を残してマロンの荷駄隊に頼む'
   ],s.open?'sourceTrip':null,'timber')+
   (site||!plan?'':path(G('build',32),mill?'製材所を移動':'製材所の配置へ',yieldOf(per),[
    mill?'作業場所が塞がれ、手挽きになります':'先に建てると、少ない原木で挽けます'
   ],'tool','sawmill'))+'</div>'
 }
 return {pending,compare,work}
})();
