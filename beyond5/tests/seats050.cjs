// 距離と好みで決まる配膳候補、今の予約、今日その場所で売れた杯数を区別する。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

module.exports=({Camp,Ground,street,build,open,until,audit})=>{
 test('鍋から18歩の席。川好きだけが選べる場所を、通行不能や遠すぎる席と区別する',()=>{
  const w=street(),near=w.b.find('log');
  const river=build(w,'chair',16,11),far=build(w,'chair',31,8),boxed=build(w,'chair',29,21);
  for(const a of w.b.approaches(boxed))build(w,'fence',Ground.I(a),Ground.J(a));
  const preview=w.survey(river,river);
  assert.match(preview.text,/鍋から18歩.*川好き/);
  assert.doesNotMatch(w.info(river),/今日/);
  open(w);
  const before=w.pack();
  const can=(p,taste)=>w.seatOptions({taste}).some(o=>o.p.id===p.id);
  for(const taste of ['near','table','river']){
   assert.ok(can(near,taste));
   assert.equal(can(river,taste),taste==='river');
   assert.ok(!can(far,taste)&&!can(boxed,taste));
  }
  assert.ok(w.info(river).startsWith(preview.text));
  assert.match(w.info(river),/今日0杯/);
  assert.match(w.info(near),/歩で届きます/);
  assert.match(w.info(far),/遠すぎます/);
  assert.match(w.info(boxed),/座る側が塞がれています/);
  assert.equal(w.pack(),before);
 });

 test('当日の杯数は精算から。席を移した後も元の場所に残り、翌朝に切り替わる',()=>{
  const w=street(),log=w.b.find('log'),cell=Ground.key(log.i,log.j);
  open(w);
  until(w,()=>w.reserved(log.id));
  assert.match(w.info(log),/予約中.*テオ.*今日0杯/);
  until(w,()=>w.reserved(log.id)?.paid);
  assert.match(w.info(log),/食事中.*テオ.*今日1杯/);
  until(w,()=>!w.reserved(log.id));
  assert.match(w.info(log),/届きます.*今日1杯/);
  assert.equal(w.put(Ground.make('log',29,21),log),'');
  assert.match(w.info(w.b.find('log')),/今日0杯/);
  const chair=build(w,'chair',log.i,log.j);
  assert.match(w.info(chair),/この場所で今日1杯/);
  const v=Camp.World.unpack(w.pack()),restored=v.b.objects.get(chair.id);
  assert.equal(v.info(restored),w.info(chair));
  until(v,()=>v.s.previous);
  assert.ok(v.s.previous.bowls[cell]>=1);
  assert.match(v.info(restored),/今日0杯/);
  audit(v);
 });
};
