// 表示は支払いや配置を行わない。作業の間に別の物を置けることも確認する。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
module.exports=({Camp,Ground,Craft,Trade,Wilds,Supply,Sources,Orders,Panels,build,street,open,until,audit})=>{
 const guest=()=>{const w=street(Camp.fresh());open(w);build(w,'guest',27,18);w.s.stock.lumber=2;w.s.stock.timber=2;return w};
 const record=s=>Supply.plan(s,{mode:'build',tool:'guest',shelf:'dine',r:1,s:2},{x:60,y:-17,z:2.75,wide:false},71,Ground.key(23,15));
 test('棚では持参品が先。原木・調理鍋・銀貨のそれぞれの手持ちを参照する',()=>{
  const w=Camp.fresh(),s=w.s;
  assert.equal(Supply.materials(s,'log').length,0);
  assert.match(Panels.detail(w,'log',false,true),/持参品/);
  assert.equal(Supply.materials(s,'hearth').find(x=>x.g==='kettle').have,1);
  s.recipes.push('sawmill');s.cash=10;
  assert.equal(Supply.gap(w,'sawmill','coin'),10);
  assert.match(Panels.detail(w,'sawmill',false,true),/あと10/);
  assert.doesNotMatch(Panels.detail(w,'sawmill',false,false),/inspectGood/);
  assert.doesNotMatch(Panels.detail(w,'guest',true,true),/inspectGood/)
 });
 test('入庫前に手持ちを増やさない。加工待ちと確定した便を別に表示し、取消時に解除する',()=>{
  const w=guest(),s=w.s;
  const html=()=>Panels.detail(w,'guest',false,true);
  assert.equal(Supply.gap(w,'guest','timber'),2);
  assert.equal(Trade.order(w,{cloth:5}), '');s.make++;
  assert.equal(Supply.gap(w,'guest','cloth'),4);
  assert.match(html(),/注文 5/);assert.match(html(),/加工待ち 1/);
  const before=w.pack();
  assert.match(w.put(Ground.make('guest',23,15)),/足りません/);
  assert.equal(w.pack(),before);assert.equal(Trade.cancel(w),'');
  assert.doesNotMatch(html(),/注文 5/);
  assert.equal(s.cash,100);audit(w)
 });
 test('候補地は占有しない。控えのある街の再開と下書きの取消で支払わず、変更された地形は拒否する',()=>{
  const w=guest(),s=w.s,draft={buy:{cloth:5,iron:1},sell:{stone:1}};
  const plan=record(s);
  Supply.store(s,plan,draft);
  const before=w.pack(),v=Camp.World.unpack(before),saved=Supply.restore(v.s);
  assert.equal(JSON.stringify(saved.plan),JSON.stringify(plan));
  assert.equal(saved.draft.buy.cloth,5);assert.equal(saved.draft.sell.stone,1);
  assert.equal(v.s.cash,100);assert.equal(v.s.trip,null);
  build(v,'fence',23,15);
  v.s.stock.cloth=6;v.s.stock.lumber=4;
  assert.match(v.check(Ground.make('guest',23,15,1,2)),/重な/);
  Supply.store(v.s,null,{buy:{},sell:{}});
  assert.equal(v.s.prep,undefined);assert.equal(v.s.cash,100);audit(v)
 });
 test('従来の保存・不正な控えから架空の注文や未発見の配置を作らない',()=>{
  const w=guest(),s=w.s;
  assert.equal(Supply.restore(s).plan,null);
  for(const p of [{k:'bench'},{r:4},{cell:-1},{view:{x:0,y:0,z:0}},{k:'constructor'}]){
   s.prep={plan:{...record(s),...p},buy:{iron:-2,bloom:3,lumber:3,cloth:1.5},sell:{food:2}};
   const {plan,draft}=Supply.restore(s);
   assert.equal(plan,null);assert.equal(draft.buy.lumber,3);
   assert.equal(Object.keys(draft.buy).length,1);assert.equal(Object.keys(draft.sell).length,0)
  }
  assert.equal(s.trip,null);audit(w)
 });
 test('2張目を待つ間にベンチ。入庫した布と購入した板を配置時に一度だけ使う',()=>{
  let w=guest();const p=record(w.s);
  w.s.recipes.push('bench');
  Supply.store(w.s,p,{buy:{},sell:{}});
  assert.equal(Trade.order(w,{cloth:5}),'');w.s.make=1;
  until(w,()=>!w.s.make);
  assert.equal(w.s.stock.lumber,3);
  build(w,'bench',29,21);assert.equal(Supply.gap(w,'guest','lumber'),4);
  // 加工の間にテオが発つことがある。店を開ける時だけ買う。
  until(w,()=>!!Trade.theo(w),200);
  assert.equal(Trade.deal(w,'lumber',5,'buy').value,20);
  assert.equal(Supply.gap(w,'guest','lumber'),0);
  w=Camp.World.unpack(w.pack());
  assert.equal(Supply.restore(w.s).plan.r,1);
  until(w,()=>!w.s.trip,200);
  const s=w.s;
  assert.match(Supply.ribbon(w,p),/揃いました/);
  build(w,'guest',23,15,p.r,p.style);
  assert.deepEqual([s.stock.lumber,s.stock.cloth,s.stock.iron],[1,1,1]);
  assert.match(w.put(Ground.make('guest',23,15)),/重な/);audit(w)
 });
 test('板と原木を両方使う道しるべ。手挽きからの発注は建築に残す原木も含めて見積もる',()=>{
  const w=guest(),s=w.s;
  s.recipes.push('guide');s.stock.lumber=0;s.stock.timber=2;
  assert.equal(Supply.gap(w,'guide','timber'),0);
  assert.equal(Supply.gap(w,'guide','timber','lumber'),3);
  const html=Supply.page(w,{buy:{},sell:{}},{k:'guide',g:'lumber',focus:'timber',part:'trip'});
  assert.match(html,/不足分3つを追加/);assert.equal(s.stock.timber,2);assert.equal(s.trip,null)
 });
 test('最初の発見は本人の声より先に棚や日誌に品名を出さず、聞いた後は棚の新着と未確認を保つ',()=>{
  const w=street(Camp.fresh()),s=w.s;open(w);s.stats.logMeals=3;
  const f=Craft.announce(w,Craft.ideas.find(q=>q.id==='seats'));
  assert.equal(Panels.revealed(s,'chair'),false);
  assert.doesNotMatch(Panels.items(w,'dine','log'),/木の椅子/);
  assert.doesNotMatch(Panels.journal(w,'ideas'),/木のベンチ/);
  assert.match(Panels.journal(w,'ideas'),/ひらめきを聞く/);
  f.shown=true;
  assert.match(Panels.items(w,'dine','log'),/木の椅子/);
  assert.match(Panels.journal(w,'ideas'),/配置を試す/);
  assert.equal(f.seen,false);assert.ok(s.fresh.includes('chair'))
 })
};
