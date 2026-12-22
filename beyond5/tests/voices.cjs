// 節目が成立する瞬間と、画面側の表示・確認を分けて検証する。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

module.exports=({Camp,Ground,Craft,Trade,Talk,build,street,open,until,audit})=>{
 const resume=w=>Camp.World.unpack(w.pack());
 const stories=(s,id)=>s.events.filter(e=>e.moment===id);
 test('開営は一度だけ。設営を中断すれば未発生、再開しても火の位置と未読状態を保つ',()=>{
  const w=street(Camp.fresh());
  assert.equal(w.remove(w.b.find('log')),'');
  assert.ok(w.openCamp());
  assert.equal(resume(w).s.moments,undefined);
  build(w,'log',26,22);
  open(w);
  const s=w.s,m=s.moments.opening;
  assert.equal(m.cell,Ground.key(w.fire.i,w.fire.j));
  assert.equal(m.k,'hearth');
  assert.equal(m.shown||m.read,false);
  assert.equal(s.news.moment,'opening');
  assert.equal(stories(s,'opening')[0].who,3);
  m.shown=true;
  const r=resume(w);
  assert.ok(r.openCamp());
  assert.deepEqual(r.s.moments.opening,m);
  assert.equal(stories(r.s,'opening').length,1);
  assert.equal(r.s.total.food,0)
 });
 test('食事中の本人にだけ初杯の視点を合わせる。後から同じ席を使った旅人は対象外',()=>{
  const w=street(Camp.fresh());
  open(w);
  until(w,()=>w.s.roster[4].task==='sit');
  assert.equal(w.firstDiner(),null);
  until(w,()=>w.s.total.food===8);
  const r=resume(w),m=r.s.moments.firstMeal;
  assert.equal(r.firstDiner(),r.s.roster[4]);
  assert.equal(r.firstDiner().id,m.visitorId);
  assert.equal(r.firstDiner().seat,m.seatId);
  assert.equal(stories(r.s,'firstMeal').length,1);
  const moved=resume(w);
  assert.equal(moved.remove(moved.b.find('log')),'');
  assert.equal(moved.firstDiner(),null);
  until(r,()=>r.s.total.food===16);
  assert.equal(r.reserved(m.seatId).task,'eat');
  assert.notEqual(r.reserved(m.seatId).id,m.visitorId);
  assert.equal(r.firstDiner(),null);
  assert.equal(stories(r.s,'firstMeal').length,1)
 });
 test('最初の宿は入室で記録。寝床を撤去すれば宿代だけが戻り、次の入室や初めての朝で重複しない',()=>{
  const w=street(Camp.fresh());
  const room=build(w,'guest',27,18);
  open(w);
  until(w,()=>w.reserved(room.id)?.task==='bed');
  assert.equal(w.s.moments.firstStay,undefined);
  assert.equal(w.s.total.stay,0);
  until(w,()=>w.reserved(room.id)?.task==='sleep');
  const f=w.reserved(room.id),m=w.s.moments.firstStay;
  assert.equal(m.roomId,room.id);
  assert.equal(m.visitorId,f.id);
  assert.equal(m.guest,Camp.label(f));
  assert.equal(m.cell,Ground.key(room.i,room.j));
  assert.equal(w.s.total.stay,16);
  assert.equal(w.s.firstRest,false);
  assert.equal(w.s.news.moment,'firstStay');
  assert.equal(stories(w.s,'firstStay').length,1);
  const r=resume(w);
  assert.equal(r.remove(r.b.find('guest')),'');
  assert.equal(r.s.total.stay,0);
  assert.equal(r.s.firstRest,false);
  assert.equal(r.back(),'');
  until(r,()=>r.s.firstRest,300);
  assert.deepEqual(resume(r).s.moments.firstStay,m);
  assert.equal(stories(r.s,'firstStay').length,1)
 });
 test('旧版の初杯と発見は未読のまま。すでに泊まり客を迎えた街には過去の場所を補わない',()=>{
  const w=street(Camp.fresh());
  build(w,'guest',27,18);
  open(w);
  until(w,()=>w.s.moments.firstStay&&w.s.finds.length);
  const old=JSON.parse(w.pack());
  delete old.moments.opening;
  delete old.moments.firstMeal.visitorId;
  delete old.moments.firstMeal.seatId;
  delete old.firstStay;
  delete old.moments.firstStay;
  for(const f of old.finds)delete f.shown;
  const r=Camp.World.unpack(JSON.stringify(old)),s=r.s;
  assert.equal(s.moments.opening,undefined);
  assert.equal(r.firstDiner(),null);
  assert.equal(s.moments.firstMeal.shown||s.moments.firstMeal.read,false);
  assert.equal(s.finds[0].shown,undefined);
  assert.equal(s.finds[0].seen,false);
  assert.deepEqual([...s.fresh],old.fresh);
  assert.ok(s.firstStay);
  until(r,()=>s.total.stay>=32,260);
  assert.equal(s.moments.firstStay,undefined);
  audit(resume(r))
 });
 test('使われた席の景色にだけ仲間が言及。同じ話を続けず、再開後も一日一度まで',()=>{
  for(const place of ['川辺','卓','花','灯り','なし']){
   const w=street(Camp.fresh()),s=w.s;
   if(place==='川辺'){
    assert.equal(w.remove(w.b.find('log')),'');
    build(w,'hearth',9,25,1,0,w.fire);
    build(w,'log',12,25)
   }else if(place==='卓')build(w,'folding',28,22);
   else if(place==='灯り')build(w,'lantern',25,22);
   else if(place==='花'){s.stock.bloom=2;build(w,'flower',25,22)}
   open(w);
   until(w,()=>s.total.food===8);
   assert.ok(!s.tracks.noticed);
   until(w,()=>s.tracks.noticed||s.previous);
   if(place==='なし'){assert.ok(!s.previous.noticed);continue}
   assert.equal(s.previous,null);
   assert.equal(s.news.who,place==='花'||place==='灯り'?0:3);
   assert.ok(s.news.text.includes(place),s.news.text);
   assert.ok(s.total.food>8);
   if(place==='灯り')assert.ok(Camp.hour(s.time)>=20||Camp.hour(s.time)<5);
   const r=resume(w);
   until(r,()=>r.s.previous);
   assert.equal(r.s.events.filter(q=>q.text===s.news.text).length,1)
  }
 });
 test('自動発見、話しかけた発見、型紙購入のいずれも表示と確認は別。初期化で銀貨や作り方を増減しない',()=>{
  const w=street(Camp.fresh()),s=w.s;
  open(w);
  until(w,()=>s.stats.missFull&&s.stats.bowls>=2||s.stats.logMeals>=3);
  const seats=Talk.speak(w,s.roster[2]).found;
  assert.equal(seats.id,'seats');
  assert.equal(seats.seen||seats.shown,false);
  assert.equal(s.events[0].findId,seats.id);
  seats.shown=true;
  const r=resume(w),t=r.s;
  assert.ok(t.finds[0].shown&&!t.finds[0].seen);
  assert.equal(Talk.speak(r,t.roster[2]).found,null);
  until(r,()=>t.finds.length>=2&&t.theo.visits>=2&&Trade.theo(r),260);
  assert.equal(t.finds[0].seen||t.finds[0].shown,false);
  const cash=t.cash;
  assert.equal(Trade.learnPattern(r,'parasol'),'');
  const bought=t.finds[0];
  assert.equal(bought.who,4);
  assert.equal(bought.seen||bought.shown,false);
  assert.equal(t.cash,cash-Trade.pattern);
  bought.shown=bought.seen=true;
  const copy=resume(r);
  assert.deepEqual(copy.s.finds,t.finds);
  assert.ok(copy.s.fresh.includes('parasol'));
  assert.equal(copy.s.cash,t.cash);
  assert.equal(copy.s.recipes.filter(k=>k==='parasol').length,1);
  until(copy,()=>copy.s.advice,200);
  assert.equal(copy.s.news.moment,'advice');
  assert.equal(stories(copy.s,'advice').length,1)
 });
 test('壊れた宿、設営、初杯の個体番号、ひらめきの表示状態を保存時の整合性検査で検出する',()=>{
  const w=street(Camp.fresh());
  build(w,'guest',27,18);
  open(w);
  until(w,()=>w.s.moments.firstStay&&w.s.finds.length);
  const raw=w.pack();
  for(const change of [
   a=>a.moments.opening.k='log',a=>a.moments.firstMeal.visitorId=0,
   a=>a.moments.firstMeal.seatId='1',a=>a.moments.firstStay.k='chair',
   a=>a.moments.firstStay.roomId=null,a=>a.moments.firstStay.visitorId=a.serial+1,
   a=>a.finds[0].shown='false',a=>a.finds[0].items=['未登録'],a=>a.finds[0].who='2',a=>a.finds[0].id='木の椅子'
  ]){
   const data=JSON.parse(raw);
   change(data);
   assert.throws(()=>Camp.World.unpack(JSON.stringify(data)),/保存形式|素材の記録/,String(change))
  }
 })
};
