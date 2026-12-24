'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
module.exports=({Camp,Ground,Craft,Trade,Wilds,Sources,Panels,build,street,open,until,audit})=>{
 const ask=(w,g,n,draft)=>Sources.compare(w,g,n,draft).replace(/<[^>]*>/g,'');
 test('2張目の見積もり。木材・布を何度比べても所持金、在庫、荷駄隊、仕事は変わらない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);build(w,'guest',27,18);
  s.stock.lumber=2;s.stock.timber=2;
  const before=w.pack(),short=Craft.lacking(s,Craft.price(s,'guest'));
  assert.deepEqual([short.lumber,short.cloth,short.iron],[2,4,undefined]);
  const wood=ask(w,'lumber',short.lumber);
  assert.match(wood,/木材　手持ち 2　あと 2/);
  assert.match(wood,/テオの店2個・銀貨8枚/);
  assert.match(wood,/荷駄隊2個・銀貨6枚/);
  assert.match(wood,/原木4 → 木材2.*原木あと2/);
  assert.match(wood,/原木3・苗木1/);
  assert.match(ask(w,'cloth',short.cloth),/4個・銀貨16枚.*4個・銀貨12枚/);
  assert.doesNotMatch(ask(w,'cloth',4),/加工|伐る/);
  assert.match(ask(w,'iron',0),/追加1個の目安/);
  assert.match(Sources.work(w,2),/今の原木で1回分.*木材2個には2回必要/);
  assert.equal(w.pack(),before);
  assert.match(w.put(Ground.make('guest',30,18)),/足り/);
  assert.equal(w.pack(),before)
 });
 test('買えない理由は不在、取扱なし、在庫切れ、所持金。部分購入後の見積もりは実際の取引に追随',()=>{
  const w=street(Camp.fresh()),s=w.s;
  assert.match(ask(w,'iron',1),/不在.*最初のお客/);
  assert.match(ask(w,'stone',2),/テオの店取扱なし/);
  const before=w.pack();
  assert.match(Trade.order(w,{iron:1}),/旅人を迎えてから/);
  assert.equal(w.pack(),before);
  open(w);
  s.shop.items.cloth=2;
  assert.match(ask(w,'cloth',4),/2個・銀貨8枚.*あと2個不足/);
  assert.equal(Trade.deal(w,'cloth',4,'buy').n,2);
  assert.match(ask(w,'cloth',2),/テオの店売り切れ/);
  const spent=s.cash-5;s.cash-=spent;s.fund-=spent;
  assert.match(ask(w,'lumber',3),/1個・銀貨4枚.*あと2個不足・銀貨不足/);
  assert.equal(Trade.deal(w,'lumber',3,'buy').value,4);
  assert.match(ask(w,'lumber',2),/テオの店銀貨不足/);
  until(w,()=>!Trade.theo(w));
  assert.match(ask(w,'cloth',4),/不在.*在庫未定.*13時/);
  until(w,()=>s.theo.visits===2&&!!Trade.theo(w),280);
  assert.match(ask(w,'cloth',4),/在庫8/);
  audit(w)
 });
 test('下書きと注文、実際に使える量を区別。帰着前の再開・荷下ろし中は入庫せず、二重発注を拒む',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);
  const draft={buy:{cloth:1,stone:27},sell:{}},before=w.pack();
  assert.match(ask(w,'cloth',4,draft),/下書きに布1個.*30個まで/);
  assert.deepEqual(draft.buy,{cloth:1,stone:27});
  assert.equal(w.pack(),before);
  const qty=s.stock.cloth,money=s.cash;
  assert.equal(Trade.orderError(w,{cloth:5}),'');
  assert.equal(Trade.order(w,{cloth:5}),'');
  assert.equal(s.cash,money-15);
  assert.equal(Sources.pending(w,'cloth'),'注文 5');
  assert.match(ask(w,'cloth',4),/出発待ち.*布5個を注文済み/);
  assert.match(ask(w,'lumber',2),/別の注文あり/);
  assert.equal(Trade.cancel(w),'');
  assert.equal(s.cash,money);
  assert.equal(Sources.pending(w,'cloth'),'');
  s.time=40;
  const dep=Trade.departure(s.time);
  assert.match(ask(w,'cloth',4),new RegExp(Panels.when(dep)+'発.*'+Camp.hh(Trade.eta({depart:dep}))+'頃着'));
  assert.equal(Trade.order(w,{cloth:3}),'');
  const v=Camp.World.unpack(w.pack());
  for(const phase of ['wait','out','away','back','unload']){
   until(v,()=>v.s.trip?.phase===phase,170);
   const state=v.pack(),html=ask(v,'cloth',4);
   assert.ok(html.includes(Trade.phaseName(v.s.trip)),html);
   assert.match(html,/届いてもあと1個/);
   assert.ok(Trade.order(v,{cloth:1}));
   assert.equal(v.s.stock.cloth,qty);
   assert.equal(v.pack(),state)
  }
  until(v,()=>!v.s.trip);
  assert.equal(v.s.stock.cloth,qty+3);
  assert.equal(Sources.pending(v,'cloth'),'');
  assert.equal(v.s.stats.deliveries,1)
 });
 test('地図の開拓先と収穫量。調達欄を開いても印を付けず、指示・作業・原木の入庫を表示し分ける',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);
  const before=w.pack();
  for(const [g,kind] of [['lumber','tree'],['timber','tree'],['sapling','tree'],['bloom','bloom'],['stone','rock']]){
   const html=Sources.compare(w,g,1);
   assert.ok(html.includes('data-act="sourceWild" data-arg="'+kind+'"'));
   assert.ok(html.includes(Wilds.yieldText(kind)))
  }
  assert.equal(w.pack(),before);
  const tree=w.b.list().find(p=>p.k==='tree'&&Wilds.wild(p)&&Wilds.spots(w,p).length&&Math.abs(p.i-24)<10&&Math.abs(p.j-22)<10);
  assert.equal(Wilds.mark(w,tree),'');
  assert.match(ask(w,'timber',2),/印1か所・作業待ち/);
  const n=s.stock.timber;
  until(w,()=>s.roster.some(f=>f.task==='fell'),180);
  assert.match(ask(w,'timber',2),/伐採中/);
  assert.equal(s.stock.timber,n);
  until(w,()=>!s.marks.length);
  assert.equal(s.stock.timber,n+Wilds.kinds.tree.gain.timber);
  assert.equal(Sources.pending(w,'timber'),'')
 });
 test('バルドの依頼は残り回数。製材所が使えるときだけ効率を切り替え、完成時にだけ消費する',()=>{
  const w=street(),s=w.s;
  open(w);
  s.stock.timber=1;s.stock.lumber=0;s.make=1;
  assert.match(ask(w,'lumber',3),/原木6 → 木材3/);
  assert.match(Sources.work(w,3),/原木待ち/);
  s.stock.timber=9;
  const mill=build(w,'sawmill',28,25);
  assert.match(ask(w,'lumber',3),/製材所 原木2 → 木材4/);
  const at=Ground.door(mill);
  build(w,'fence',Ground.I(at),Ground.J(at));
  assert.match(Sources.work(w,3),/荷馬車で手挽き.*作業場所が塞がれ/);
  assert.match(ask(w,'lumber',3),/手挽き 原木6 → 木材3/);
  assert.equal(w.back(),'');
  assert.match(Sources.work(w,3),/木材3個には2回必要/);
  until(w,()=>s.roster[2].task==='saw');
  assert.equal(Sources.pending(w,'lumber'),'加工中 2');
  assert.equal(s.stock.lumber,0);
  const v=Camp.World.unpack(w.pack());
  until(v,()=>!v.s.make);
  assert.deepEqual([v.s.stock.timber,v.s.stock.lumber],[2,2]);
  assert.equal(v.remove(v.b.objects.get(mill.id)),'');
  assert.match(ask(v,'lumber',2),/手挽き 原木4 → 木材2/);
  assert.equal(Sources.pending(v,'lumber'),'');
  audit(v)
 })
};
