// 日誌を見たかにかかわらず、世界で実際に起きた節目だけが残る。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');

module.exports=({Camp,Ground,Trade,build,street,open,until,audit})=>{
 const {key}=Ground;
 const resume=w=>Camp.World.unpack(w.pack());
 test('折りたたみ卓の位置だけを変える。売上は同じ11杯で、最初の一杯の地面と足あとが入れ替わる',()=>{
  for(const j of [18,22]){
   const w=street(Camp.fresh()),s=w.s;
   build(w,'log',26,18);
   build(w,'folding',28,j);
   open(w);
   const f=s.roster[4],a=key(26,j);
   for(const task of ['soup','receive','carry','sit']){
    until(w,()=>f.task===task);
    assert.ok(s.moments.opening);
    assert.equal(s.moments.firstMeal,undefined);
    assert.equal(s.total.food,0)
   }
   until(w,()=>f.paid);
   const m=s.moments.firstMeal;
   assert.equal(f.task,'eat');
   assert.equal(w.b.obj(a).id,f.seat);
   assert.equal(m.cell,a);
   assert.equal(m.k,'log');
   assert.equal(m.place,'食卓');
   assert.equal(m.guest,'テオ');
   assert.equal(m.amount,8);
   assert.equal(m.at,Camp.hh(s.time));
   assert.equal(m.read||m.shown,false);
   assert.equal(s.news.moment,'firstMeal');
   until(w,()=>s.previous);
   assert.equal(s.previous.bowls[a],6);
   assert.equal(s.previous.bowls[key(26,40-j)],5);
   assert.equal(s.yesterday.food,88);
   assert.equal(s.moments.firstMeal,m)
  }
 });
 test('受け取っても着席前の撤去なら未精算。荷駄隊の出発後、別の旅人が初めて支払う',()=>{
  const w=street(),s=w.s;
  open(w);
  const theo=s.roster[4];
  until(w,()=>theo.task==='receive');
  assert.equal(w.remove(w.b.find('log')),'');
  until(w,()=>theo.task==='leave');
  assert.equal(s.moments.firstMeal,undefined);
  assert.equal(Trade.order(w,{food:2}),'');
  build(w,'log',26,22);
  until(w,()=>s.total.food===8);
  const m=s.moments.firstMeal,f=s.roster.find(z=>z.paid);
  assert.notEqual(f.who,4);
  assert.equal(m.who,f.who);
  assert.equal(m.guest,Camp.label(f));
  assert.equal(m.elna,false);
  assert.equal(s.news.who,0)
 });
 test('運搬中の移設後に実際に精算した席を記録。再開、撤去、取消、建て替えで記憶を変えない',()=>{
  const w=street();
  open(w);
  until(w,()=>w.s.roster[4].task==='carry');
  build(w,'log',27,20,1,0,w.b.find('log'));
  until(w,()=>w.s.roster[4].paid);
  const r=resume(w),s=r.s,m=s.moments.firstMeal;
  assert.equal(m.cell,key(27,20));
  assert.equal(m.r,1);
  const seat=r.b.find('log'),area=Ground.area(seat);
  assert.equal(r.remove(seat),'');
  // 撤去直後に客が元の敷地を横切っていれば、その一歩が終わるまで待つ。
  until(r,()=>s.roster.every(f=>!area.includes(f.at)&&!area.includes(f.path[0])));
  assert.equal(r.back(),'');
  assert.equal(r.remove(r.b.find('log')),'');
  build(r,'crate',27,20);
  const check=resume(r);
  until(check,()=>check.s.firstFire);
  assert.equal(check.s.total.food,8);
  assert.deepEqual(check.s.moments.firstMeal,w.s.moments.firstMeal);
  assert.equal(check.b.obj(m.cell).k,'crate')
 });
 test('川辺の初火に新着が重なっても、その時点の商いと泊まり客を記録。再開から翌晩まで再演しない',()=>{
  const w=street(),s=w.s;
  build(w,'chair',13,25);
  assert.equal(w.remove(w.b.find('log')),'');
  build(w,'hearth',9,25,1,0,w.fire);
  build(w,'guest',6,27);
  open(w);
  let count=0;
  const fx=type=>{if(type==='firstFire')count++};
  w.fx=fx;
  until(w,()=>s.time>=70);
  Camp.line(s,2,'今夜の知らせ',true);
  until(w,()=>s.firstFire);
  const m=s.moments.firstFire;
  assert.equal(count,1);
  assert.equal(w.gathered(),true);
  assert.equal(m.time,s.time);
  assert.equal(m.cell,key(9,25));
  assert.equal(m.r,1);
  assert.equal(s.news.text,'今夜の知らせ');
  assert.equal(m.river,true);
  assert.equal(m.milka,true);
  assert.equal(m.lodging,1);
  assert.equal(m.cups,s.today.food/8);
  assert.equal(m.full,s.tracks.why.full);
  assert.equal(m.shown||m.read,false);
  m.shown=true;
  for(let n=0;n<60;n++)Camp.line(s,1,'知らせ'+n);
  assert.equal(s.events.length,48);
  const r=resume(w);
  r.fx=fx;
  until(r,()=>Camp.day(r.s.time)===2&&r.gathered(),160);
  assert.equal(count,1);
  assert.deepEqual(r.s.moments,s.moments);
  assert.equal(r.s.moments.firstFire.read,false);
  r.s.moments.firstFire.read=true;
  assert.equal(resume(r).s.moments.firstFire.read,true)
 });
 test('焚き火の周囲に二人分しか空きがない。空間を空けた次の夜に初めて集合する',()=>{
  const w=street(),s=w.s;
  for(const [i,j] of [[23,19],[24,18],[24,21],[23,20],[26,19]])build(w,'fence',i,j);
  open(w);
  until(w,()=>s.roster.filter(f=>f.task==='night').length===2);
  assert.equal(w.gathered(),false);
  until(w,()=>s.previous);
  assert.ok(!s.firstFire&&!s.moments.firstFire);
  assert.equal(w.remove(w.b.find('fence')),'');
  until(w,()=>s.firstFire);
  assert.equal(s.moments.firstFire.day,2);
  assert.ok(w.gathered())
 });
 test('初杯がなくても、エルナが荷駄隊から戻り、三人が揃えば火を囲む',()=>{
  const w=street(),s=w.s;
  open(w);
  assert.equal(w.remove(w.b.find('log')),'');
  until(w,()=>s.time>=35);
  assert.equal(Trade.order(w,{cloth:1}),'');
  until(w,()=>s.time>=60);
  assert.equal(s.trip.phase,'away');
  until(w,()=>!s.trip);
  assert.ok(!s.firstFire&&!s.moments.firstFire&&!s.moments.firstMeal);
  until(w,()=>s.firstFire);
  assert.equal(s.moments.firstFire.cups,0);
  assert.equal(s.moments.firstMeal,undefined);
  assert.ok(w.gathered());
  audit(resume(w))
 });
 test('旧版の売上や初火の話に場所を補わず、未読・既読の手紙を引き継ぐ',()=>{
  const raw=readFileSync(path.join(__dirname,'fixtures/save-v0.3.0.json'),'utf8');
  for(const read of [false,true]){
   const saved=JSON.parse(raw);
   saved.advice.read=read;
   if(read)delete saved.firstFire; // 直近の記録にシオンの言葉が残っている
   const w=Camp.World.unpack(JSON.stringify(saved)),s=w.s;
   let fires=0;
   w.fx=type=>{if(type==='firstFire')fires++};
   until(w,()=>Camp.day(s.time)>saved.advice.day&&w.gathered(),180);
   assert.equal(fires,0);
   assert.equal(s.moments,undefined);
   assert.equal(s.advice.read,read);
   assert.ok(s.total.food>saved.total.food)
  }
 });
 test('思い出の時刻・種別・登場人物・地点・表示状態の破損を読み込み時に検出する',()=>{
  const w=street();
  open(w);
  until(w,()=>w.s.firstFire);
  const raw=w.pack();
  for(const change of [
   a=>a.firstMeal.cell=-1,a=>a.firstFire.cell=key(47,47),a=>a.firstFire.k='log',
   a=>a.firstMeal.guest='旅'.repeat(40),a=>a.firstMeal.who=0,a=>a.firstMeal.r=4,
   a=>a.firstMeal.at='07:00',a=>a.firstFire.time=null,a=>a.firstFire.cups=-1,
   a=>a.firstFire.shown=1,a=>a.firstMeal.read='true',a=>a.other=a.firstMeal
  ]){
   const data=JSON.parse(raw);
   change(data.moments);
   assert.throws(()=>Camp.World.unpack(JSON.stringify(data)),/保存形式/,String(change))
  }
 });
};
