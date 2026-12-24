// 調達画面の見積もりと、実際に動いた銀貨・素材を照合する。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
module.exports=({Camp,Trade,Orders,street,open,until,audit})=>{
 const text=html=>html.replace(/<[^>]+>/g,'');
 const supplies=()=>{const w=street(Camp.fresh());open(w);return w};
 test('荷駄隊。書きかけの買い荷・売り荷を保ち、足りない数だけ追加。再入力しても重ならず、破棄前も破棄後も無料',()=>{
  const w=supplies(),s=w.s;
  const draft={buy:{cloth:1,lumber:2},sell:{stone:1}},before=w.pack();
  const view=()=>Orders.trip(w,draft,'cloth',4);
  assert.match(view(),/残り3つを追加/);
  assert.deepEqual(draft,{buy:{cloth:1,lumber:2},sell:{stone:1}});
  assert.equal(Orders.fill(w,draft,'cloth',4),'');
  assert.deepEqual(draft,{buy:{cloth:4,lumber:2},sell:{stone:1}});
  assert.match(Orders.fill(w,draft,'cloth',4),/下書きに入って/);
  assert.doesNotMatch(view(),/data-act="fillDraft"/);
  assert.match(text(view()),/下書き・未注文.*買い荷 6.*帰着後 ＋1枚.*銀貨 18枚/);
  assert.match(view(),/data-act="order"/);
  assert.ok(Orders.fill(w,draft,'cloth',2)); // 余分に入力した数量も減らさない
  assert.equal(draft.buy.cloth,4);
  assert.match(Orders.trip(w,draft,'cloth',2),/不足分＋予備2つ/);
  assert.doesNotMatch(Orders.trip(w,draft,'cloth',0,null,false),/足りています/);
  draft.buy={};draft.sell={};
  assert.doesNotMatch(view(),/data-act="order"/);
  assert.equal(s.trip,null);
  assert.equal(w.pack(),before)
 });
 test('荷駄隊。前払い直前の所持金、余りの売却、積載の変化で注文可否も切り替わる',()=>{
  const w=supplies(),s=w.s,draft={buy:{cloth:4},sell:{iron:1}};
  const view=()=>Orders.trip(w,draft);
  assert.match(view(),/data-act="order"/);
  s.cash=s.fund=11;
  assert.match(view(),/銀貨が足りません/);
  assert.doesNotMatch(view(),/data-act="order"/);
  assert.match(Trade.order(w,draft.buy,draft.sell),/銀貨/);
  assert.equal(Trade.deal(w,'iron',3,'sell').n,3);
  assert.match(view(),/鉄が足りません/);
  draft.sell={};draft.buy.stone=27;
  assert.match(view(),/マロンが運べるのは30個まで/);
  assert.equal(s.trip,null);
  audit(w)
 });
 test('前払いのあと。出発前のみ取消、売り荷の精算と入庫は帰着してから。直近の控えを開き直しても二重計上しない',()=>{
  const w=supplies(),s=w.s,draft={buy:{},sell:{}};
  const view=()=>Orders.trip(w,draft,'cloth',4);
  const order=()=>Trade.order(w,{cloth:4},{iron:1});
  assert.equal(order(),'');
  assert.match(view(),/出発待ち.*支払済み 12枚.*売り荷 1.*data-act="cancelTrip"/);
  assert.ok(Orders.fill(w,draft,'cloth',4));
  assert.deepEqual(draft.buy,{});
  assert.equal(Trade.cancel(w),'');
  assert.deepEqual([s.cash,s.stock.iron],[100,3]);
  assert.equal(order(),'');
  until(w,()=>s.trip.phase==='out');
  assert.doesNotMatch(view(),/data-act="cancelTrip"/);
  assert.ok(Trade.cancel(w));
  until(w,()=>s.trip.phase==='unload');
  assert.match(view(),/荷下ろし中.*まもなく入庫/);
  assert.deepEqual([s.stock.cloth,s.stock.iron,s.total.sales],[8,2,0]);
  const trip=s.trip;
  until(w,()=>!s.trip);
  const before=w.pack();
  assert.deepEqual([s.stock.cloth,s.total.sales],[12,3]);
  assert.match(Orders.trip(w,draft,'cloth',0,{...trip,time:s.time}),/帰着済み.*入庫　布4.*売上 ＋3枚/);
  assert.equal(w.pack(),before)
 });
 test('テオの店。必要数の購入、通常の1つ・まとめ買い、出発中の荷駄隊から届く品は別。売り切れと取扱なしを区別',()=>{
  const w=supplies(),s=w.s;
  assert.equal(Trade.order(w,{cloth:1}),'');
  const before=w.pack(),view=n=>Orders.market(w,null,'cloth',n);
  assert.match(view(4),/購入後 81枚.*荷駄隊にも1つ注文済み.*data-arg="cloth:4".*4つ買う　16枚/);
  assert.match(view(4),/data-arg="cloth:1".*data-arg="cloth:5"/);
  assert.match(Orders.market(w,null,'stone',2),/取り扱っていません/);
  const fromStock=Orders.market(w,null,'cloth',0,false);
  assert.doesNotMatch(fromStock,/data-act="resumePlan"|必要数/);
  assert.match(fromStock,/<tr class="wanted">.*data-glyph="cloth".*data-glyph="lumber"/);
  assert.equal(w.pack(),before);
  assert.equal(Trade.deal(w,'cloth',4,'buy').value,16);
  assert.equal(s.cash,81);
  assert.match(view(0),/布は揃っています/);
  assert.match(view(4),/購入後 73枚.*あと2つ不足/);
  assert.equal(Trade.deal(w,'cloth',4,'buy').n,2);
  assert.match(view(2),/売り切れ/);
  assert.doesNotMatch(view(2),/data-act="buy" data-arg="cloth:/);
  audit(w)
 });
 test('テオの店。所持金で買える分だけを提示。再読しても買い足さず、売却で買える数を更新',()=>{
  const w=supplies(),s=w.s;
  s.cash=s.fund=5;
  const market=()=>Orders.market(w,{text:'<品名>'},'lumber',3);
  assert.match(market(),/&lt;品名&gt;.*購入後 1枚.*あと2つ不足.*1つ買う　4枚/);
  assert.equal(Trade.deal(w,'lumber',3,'buy').n,1);
  assert.match(market(),/銀貨が足りません/);
  assert.equal(s.cash,1);
  assert.equal(Trade.deal(w,'iron',3,'sell').value,9);
  assert.match(market(),/購入後 2枚.*あと1つ不足.*2つ買う　8枚/);
  audit(w)
 })
};
