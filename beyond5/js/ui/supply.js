// 建築から調達に出かける間の控えは一件だけ。場所・材料の確保や決済はしない。
const Supply=(()=>{
 'use strict';
 const {esc,act,art}=Panels,G=Glyphs.html;
 function materials(s,k){
  const q=k&&Craft.price(s,k);
  if(!q||q.kit)return [];
  const use=q.coin?{...q.use,coin:q.coin}:q.use,short=Craft.lacking(s,q);
  return Object.entries(use).map(([g,need])=>({
   g,need,have:g==='coin'?s.cash:Craft.pool(s,g)[g]||0,missing:short[g]||0
  }))
 }
 // 原木の発注に移った時だけ、木材の不足数を今使える設備の加工単位に換算する。
 function gap(w,k,g,from=''){
  const rows=materials(w.s,k),row=rows.find(q=>q.g===g);
  if(g==='timber'&&(!row||from==='lumber')){
   const q=Trade.recipe(w),n=rows.find(q=>q.g==='lumber')?.missing||0;
   return Math.max(0,Math.ceil(n/q.lumber)*q.timber+(row?.need||0)-w.s.stock.timber)
  }
  return row?.missing||0
 }
 function detail(w,k,active){
  const rows=materials(w.s,k);
  if(!rows.length)return '<p class="ok">素材を使わずに置けます。</p>';
  const missing=rows.some(q=>q.missing);
  return '<div class="billHead"><small>手持ち / 必要</small><b class="'+(missing?'seek':'')+'">'+
   (missing?(active?'不足分を調べる':'品を選んで調達へ'):'✓ 材料が揃っています')+'</b></div><div class="bill">'+
   rows.map(({g,have,need,missing})=>{
    const pending=Sources.pending(w,g),title=Craft.names[g];
    const body=G(g,24)+'<span>'+title+'</span><b>'+have+' / '+need+'</b>'+
     (pending?'<small>'+esc(pending).replaceAll('・','<br>')+'</small>':'')+'<strong>'+(missing?'あと'+missing:'✓')+(active?' 〉':'')+'</strong>';
    const cls='ingredient'+(missing?' wanted':'');
    return active?act('inspectGood',body,g,cls,title+'の入手方法を比べる'):'<div class="'+cls+'">'+body+'</div>'
   }).join('')+'</div>'
 }
 function plan(s,e,camera,left,cell){
  if(e.moving||e.mode!=='build'||!materials(s,e.tool).length)return null;
  return {k:e.tool,shelf:e.shelf,r:e.r,style:e.s,left,cell,view:camera}
 }
 // 古い保存には無い任意の欄。復帰できない控えだけを取り除き、街と有効な下書きは残す。
 function restore(s){
  const d=s.prep||{},p=d.plan,draft={buy:{},sell:{}};
  for(const side of ['buy','sell'])for(const g of Craft.goods){
   const n=d[side]?.[g];
   if(Number.isSafeInteger(n)&&n>0&&n<=Trade.capacity&&Trade.prices[g][side==='buy'?1:2])draft[side][g]=n
  }
  const range=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<max;
  const valid=p&&typeof p.k==='string'&&Craft.shelf(p.k)&&Craft.known(s,p.k)&&Panels.revealed(s,p.k)&&
   Craft.shelves.some(q=>q.id===p.shelf)&&range(p.r,Ground.turns(p.k))&&range(p.style,3)&&
   (p.cell==null||Number.isInteger(p.cell)&&Ground.key(Ground.I(p.cell),Ground.J(p.cell))===p.cell&&p.cell>=0)&&
   p.view&&Number.isFinite(p.view.x)&&Number.isFinite(p.view.y)&&p.view.z>0&&p.view.z<=8&&Number.isFinite(p.view.z)&&
   Number.isFinite(p.left)&&p.left>=0;
  return {draft,plan:valid?p:null}
 }
 function store(s,plan,draft){
  const nonzero=list=>Object.fromEntries(Object.entries(list).filter(([,n])=>n>0));
  const buy=nonzero(draft.buy),sell=nonzero(draft.sell);
  if(plan||Object.keys(buy).length||Object.keys(sell).length)s.prep={plan,buy,sell};
  else delete s.prep
 }
 function ribbon(w,p){
  const short=materials(w.s,p.k).filter(x=>x.missing);
  const label=short.length?short.map(q=>Craft.names[q.g]+q.missing).join('・'):'✓ 材料が揃いました';
  return act('resumePlan',art(p.k,72,50,p.style,p.r)+'<span>'+esc(Craft.title(p.k))+'に戻る<small>'+(short.length?'あと ':'')+label+'</small></span>','','backToBuild','前の景色と向きで配置を再開')+
   act('comparePlan','調達','','','この品の材料と調達方法を確認')+
   act('forgetPlan','×','','','この建築の控えを外す。注文と作業は残ります')
 }
 function header(w,page,k,g){
  const rows=materials(w.s,k);
  let html='<div class="supplyHead">';
  if(page==='compare'){
   html+='<div class="supplyTitle">'+(k?art(k,64,44)+'<b>'+esc(Craft.title(k))+'</b>':'<b>入手方法</b>')+
    (k?act('resumePlan','配置に戻る','','gold'):act('stockHome','倉庫に戻る'))+'</div>';
   if(rows.length>1)html+='<nav class="pickMaterial">'+rows.map(q=>act('compareGood',G(q.g,24)+Craft.names[q.g]+
    (q.missing?' −'+q.missing:' ✓'),q.g,q.g===g?'on':'',Craft.names[q.g]+(q.missing?' あと'+q.missing:' 足りています'))).join('')+'</nav>'
  }else{
   html+='<nav class="supplyTitle">'+(g?act('backCompare','‹ 入手方法'):act('stockHome','‹ 倉庫'))+
    (k?act('resumePlan',esc(Craft.title(k))+'に戻る','','gold'):'')+'</nav>'
  }
  return html+'</div>'
 }
 function page(w,draft,route,arrival){
  const {part,k,g,focus}=route,missing=gap(w,k,focus,g);
  return header(w,part,k,g)+(part==='mill'?Sources.work(w,gap(w,k,'lumber')):
   part==='trip'?Orders.trip(w,draft,focus,missing,arrival,!!k):Sources.compare(w,g,gap(w,k,g),draft))
 }
 return {materials,gap,plan,detail,store,restore,ribbon,page}
})();
