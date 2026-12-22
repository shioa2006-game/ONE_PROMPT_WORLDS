// 発見画面を何度開いても、倉庫・発見の確認・建築棚の NEW を変更しない。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
module.exports=({Camp,Craft,Discovery})=>{
 test('椅子とベンチの同時発見。手持ちの木材で作れる品と不足する品を分け、再読時の在庫を反映する',()=>{
  const w=Camp.fresh(),s=w.s;
  s.stats.logMeals=3;
  const f=Craft.announce(w,Craft.ideas.find(q=>q.id==='seats'));
  s.stock.lumber=2;
  const before=w.pack(),html=Discovery.page(s,f,w.b);
  assert.equal(w.pack(),before);
  assert.match(html,/バルド/);
  assert.ok(html.includes(f.cause));
  const [,chair,bench]=html.split('<section class="design">');
  assert.match(chair,/材料が揃っています/);
  assert.match(chair,/data-act="tryItem" data-arg="chair"/);
  assert.match(bench,/不足.*木材.*1/);
  assert.match(bench,/data-act="tryItem" data-arg="bench"/);
  s.stock.lumber=3;f.seen=true;
  const again=Discovery.page(s,f,w.b);
  assert.equal(again.split('材料が揃っています').length-1,2);
  assert.ok(!again.includes('あとで'));
  assert.ok(s.fresh.includes('chair')&&s.fresh.includes('bench'))
 });
 test('製材所の建築費に銀貨も含める。設置後の再読では新築の費用を要求しない',()=>{
  const w=Camp.fresh(),s=w.s;
  s.stats.made=3;
  const f=Craft.announce(w,Craft.ideas.find(q=>q.id==='sawmill'));
  s.cash=8;
  const html=Discovery.page(s,f,w.b);
  assert.match(html,/銀貨.*×20/);
  assert.match(html,/不足.*銀貨.*12/);
  const after=Discovery.page(s,f,{find:k=>k==='sawmill'});
  assert.match(after,/配置済み/);
  assert.doesNotMatch(after,/不足/)
 });
 test('テオから教わった型紙は購入の経緯を保ち、記録の文字列をHTMLとして扱わない',()=>{
  const w=Camp.fresh();
  const f=Craft.teach(w,'parasol','テオから日傘の型紙を買った','');
  const before=w.pack(),html=Discovery.page(w.s,f,w.b);
  assert.match(html,/教わった/);
  assert.ok(html.includes(f.cause));
  assert.equal(w.pack(),before);
  const text=Discovery.page(w.s,{...f,cause:'<img>',at:'<i>'},w.b);
  assert.match(text,/&lt;img&gt;/);
  assert.doesNotMatch(text,/<img>/)
 })
};
