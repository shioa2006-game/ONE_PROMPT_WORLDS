// node beyond5/frontier/check.cjs
// 実際の地形、持参品、旅人を使い、設営から営業への境目も含めて調べる。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({});
for(const file of ['../ink.js','../lab/roadside-camp/land.js','../lab/roadside-camp/map.js','camp.js']){
 const text=readFileSync(path.join(__dirname,file),'utf8');
 vm.runInContext(text,context,{filename:file});
}
const {Camp,Ground}=vm.runInContext('({Camp,Ground})',context);
const {make,key,I,J,door,chef}=Ground;

function build(w,k,i,j,r=0,s=0,old){
 const p=make(k,i,j,r,s);
 const error=w.put(p,old);
 assert.equal(error,'',k+' ('+i+','+j+') '+error);
 return p;
}
function street(){
 const w=Camp.fresh();
 build(w,'royal',19,15);
 build(w,'hearth',24,19);
 build(w,'log',26,22);
 return w;
}
function open(w){
 const q=w.readiness();
 assert.ok(q.tent&&q.fire&&q.seat&&q.ready,q.reason);
 assert.equal(w.openCamp(),'');
 assert.ok(w.s.open);
 assert.equal(w.undo.length,0);
 audit(w);
}
function audit(w){
 const {cash,total,roster}=w.s;
 assert.equal(cash,84+Camp.profit(total)-total.build+total.refund);
 assert.equal(total.build-total.refund,w.b.list().reduce((sum,p)=>sum+p.paid,0));
 assert.equal(total.food/8,total.supply/3);
 const reserved=new Set();
 for(const f of roster){
  assert.ok(w.b.open(f.at)&&f.path.every(a=>w.b.open(a)),'人が通れない場所を経由');
  for(const id of [f.seat,f.bed]){
   if(!id)continue;
   assert.ok(!reserved.has(id)&&w.b.objects.has(id),'重複予約または予約先の消失');
   reserved.add(id);
  }
 }
}
function until(w,ok,seconds=120){
 for(let i=0;i<seconds*30;i++){
  if(ok()){audit(w);return}
  w.tick(1/30);
  if(i%30===0)audit(w);
 }
 assert.fail('時間内に成立せず '+ok);
}
function resume(w){
 const restored=Camp.World.unpack(w.pack());
 assert.deepEqual(JSON.parse(restored.pack()),JSON.parse(w.pack()));
 assert.equal(restored.undo.length,0);
 audit(restored);
 return restored;
}
function rejected(w,fn){
 const state=w.pack(),depth=w.undo.length;
 assert.ok(fn(),'不正な操作が受理された');
 assert.equal(w.pack(),state);
 assert.equal(w.undo.length,depth);
}

test('馬車と開拓団の到着。設営中は時間も所持金も減らず、席から置いて中断できる',()=>{
 const w=Camp.fresh();
 assert.equal(w.s.open,false);
 assert.equal(w.s.cash,84);
 assert.equal(w.s.roster.length,4);
 assert.equal(w.b.list().filter(p=>p.k==='wagon').length,1);
 assert.ok(w.b.list().every(p=>['tree','rock','wagon'].includes(p.k)));
 for(const f of w.s.roster)assert.ok(Number.isFinite(w.position(f).x));
 const initial=w.pack();
 for(let n=0;n<3000;n++)w.tick(1/30);
 assert.equal(w.pack(),initial);
 rejected(w,()=>w.openCamp());
 const chair=build(w,'chair',13,25);
 assert.ok(w.info(chair));
 const r=resume(w);
 assert.equal(r.s.cash,79);
 assert.equal(r.readiness().ready,false);
 assert.ok(r.readiness().reason);
 rejected(r,()=>r.openCamp());
});

test('街道脇。最低限の持参品で開営し、設営のUndoや重複した開営が持ち越されない',()=>{
 const w=street();
 assert.equal(w.s.cash,84);
 assert.equal(w.remove(w.fire),'');
 rejected(w,()=>w.openCamp());
 assert.equal(w.back(),'');
 open(w);
 const r=resume(w);
 rejected(r,()=>r.back());
 rejected(r,()=>r.openCamp());
 for(const kind of ['wagon','royal','hearth'])rejected(r,()=>r.remove(r.b.find(kind)));
 assert.equal(r.s.roster.filter(f=>f.who===4).length,1);
 until(r,()=>r.s.total.food>0);
 assert.equal(r.s.cash,89);
 assert.equal(r.s.total.food,8);
 assert.equal(r.s.total.supply,3);
});

test('対岸の川辺。席、向きを変えた鍋、領主幕の順で設営。旅人が川の席を覚える',()=>{
 const w=Camp.fresh();
 const chair=build(w,'chair',13,25);
 build(w,'hearth',9,25,1);
 build(w,'royal',6,27);
 open(w);
 until(w,()=>w.s.theo.meals>0);
 assert.equal(w.s.theo.lastSeat,chair.id);
 assert.equal(w.s.theo.favorite,'川辺');
 const r=resume(w);
 until(r,()=>r.s.advice,450);
 assert.ok(r.s.theo.visits>=2);
 const message=r.s.advice.text;
 assert.ok(message);
 const next=resume(r),sales=next.s.total.food;
 until(next,()=>next.s.total.food>sales);
 assert.equal(next.s.advice.text,message);
});

test('持参品は一つずつ。二重配置、街道・水上・盤外・他の建物上の工事を拒否する',()=>{
 const w=street();
 build(w,'desk',23,16);
 build(w,'crew',25,14);
 for(const k of ['royal','hearth','crew','desk','wagon'])rejected(w,()=>w.put(make(k,26,25)));
 for(const [i,j] of [[19,23],[14,25],[0,47],[48,20],[19,15]])rejected(w,()=>w.put(make('chair',i,j)));
 rejected(w,()=>w.remove(w.b.find('wagon')));
 open(w);
 until(w,()=>w.s.total.food>0);
});

test('領主幕の入口、鍋の受取口と料理側は塞げない。席の三方を閉じてもUndoで開営可能',()=>{
 const w=street();
 for(const a of [door(w.b.find('royal')),door(w.fire),chef(w.fire)])
  rejected(w,()=>w.put(make('fence',I(a),J(a))));
 assert.equal(w.remove(w.b.find('log')),'');
 const seat=build(w,'chair',28,19);
 const sides=w.b.approaches(seat);
 assert.equal(sides.length,3);
 for(const a of sides)build(w,'fence',I(a),J(a));
 assert.equal(w.readiness().ready,false);
 rejected(w,()=>w.openCamp());
 assert.equal(w.back(),'');
 open(w);
 until(w,()=>w.s.total.food>0);
});

test('遠い鍋と道しるべ。配置予告で盤面は変わらず、道しるべを外すと再判定される',()=>{
 const w=Camp.fresh();
 build(w,'royal',19,15);
 build(w,'chair',19,5);
 const before=w.pack();
 assert.ok(w.survey(make('hearth',20,5)));
 assert.equal(w.pack(),before);
 build(w,'hearth',20,5);
 assert.ok(w.b.reach(door(w.fire)));
 assert.equal(w.readiness().ready,false);
 rejected(w,()=>w.openCamp());
 build(w,'guide',23,22);
 assert.ok(w.readiness().ready,w.readiness().reason);
 assert.equal(w.back(),'');
 assert.equal(w.readiness().ready,false);
 build(w,'guide',23,22);
 open(w);
 until(w,()=>w.s.theo.meals>0,220);
});

test('貯金を宿に使い切っても無料の席で商売を始められる。小道の敷き直しも元に戻せる',()=>{
 const w=street();
 assert.equal(w.remove(w.b.find('log')),'');
 const path=build(w,'path',23,22);
 const repaved=build(w,'path',23,22,0,1);
 assert.equal(repaved.id,path.id);
 assert.equal(w.back(),'');
 assert.equal(w.b.obj(key(23,22)),path);
 assert.equal(w.back(),'');
 for(const [i,j] of [[27,18],[28,25],[31,25]])build(w,'guest',i,j);
 assert.equal(w.s.cash,0);
 rejected(w,()=>w.put(make('chair',26,22)));
 build(w,'log',26,22);
 open(w);
 until(w,()=>w.s.total.food>0);
 assert.equal(w.s.cash,5);
});

test('運搬中の再開。着席後に席を移して戻しても売上を重ねず、予約を手放す',()=>{
 const w=street();
 open(w);
 const seat=w.b.find('log');
 until(w,()=>w.reserved(seat.id)?.task==='carry');
 const r=resume(w);
 const customer=r.reserved(seat.id);
 until(r,()=>customer.task==='eat');
 const cash=r.s.cash;
 build(r,'log',28,19,0,0,r.b.find('log'));
 assert.equal(customer.seat,0);
 assert.equal(r.back(),'');
 assert.equal(r.s.cash,cash);
 assert.equal(r.s.total.food,8);
 audit(r);
});

test('宿泊中の再開。色替えは継続、途中の撤去は返金、朝を迎えれば一泊分が残る',()=>{
 const w=street(),tent=build(w,'guest',27,18);
 open(w);
 until(w,()=>w.reserved(tent.id)?.task==='sleep');
 const next=resume(w);
 const guest=w.reserved(tent.id),cash=w.s.cash;
 const changed=build(w,'guest',27,18,0,2,tent);
 assert.equal(w.reserved(tent.id),guest);
 assert.equal(w.remove(changed),'');
 assert.equal(guest.bed,0);
 assert.equal(w.s.total.stay,0);
 assert.equal(w.s.firstRest,false);
 rejected(w,()=>w.remove(changed));
 assert.equal(w.back(),'');
 assert.equal(w.s.cash,cash-16);
 audit(w);
 until(next,()=>!next.reserved(tent.id));
 assert.equal(next.s.total.stay,16);
 assert.equal(resume(next).s.firstRest,true);
 assert.equal(Camp.day(next.s.time),2);
});

test('営業開始後に仲間の幕と机を出し入れし、移転した鍋でも次の食事を出せる',()=>{
 const w=street();
 open(w);
 const tent=build(w,'crew',25,14);
 const desk=build(w,'desk',23,16);
 until(w,()=>w.s.total.food>0);
 assert.equal(w.remove(desk),'');
 assert.equal(w.remove(tent),'');
 const id=w.fire.id;
 build(w,'hearth',28,19,1,0,w.fire);
 const r=resume(w);
 assert.equal(r.fire.id,id);
 assert.equal(r.fire.i,28);
 const sales=r.s.total.food;
 until(r,()=>r.s.total.food>sales);
 assert.equal(r.s.roster[3].at,chef(r.fire));
});

test('足あとは過去の地面に残り、移転・保存後も杯数と日計が合う',()=>{
 let w=street();
 open(w);
 until(w,()=>w.s.total.food>0);
 const old=key(26,22);
 assert.equal(w.s.tracks.bowls[old],1);
 assert.ok(Object.keys(w.s.tracks.steps).length>0);
 build(w,'log',27,20,0,0,w.b.find('log'));
 assert.equal(w.s.tracks.bowls[old],1);
 assert.equal(w.s.tracks.bowls[key(27,20)],undefined);
 w=resume(w);
 until(w,()=>!!w.s.previous);
 const yesterday=w.s.previous,daybook=w.s.yesterday;
 assert.equal(yesterday.bowls[old],1);
 assert.ok(yesterday.bowls[key(27,20)]>0);
 assert.equal(Object.values(yesterday.bowls).reduce((a,b)=>a+b,0),daybook.food/8);
 w=resume(w);
 until(w,()=>w.s.today.food>0);
 assert.ok(w.s.tracks.bowls[key(27,20)]>0);
 assert.equal(w.s.tracks.bowls[old],undefined);
 assert.equal(w.s.previous.missed,yesterday.missed);
});
test('設営状態が不明、必須の鍋が欠落、予約が重複した記録は読み込みを拒否する',()=>{
 const w=street();
 open(w);
 until(w,()=>w.reserved(w.b.find('log').id)?.task==='carry');
 const data=w.pack();
 for(const edit of [
  s=>{delete s.open},
  s=>{s.map=s.map.filter(p=>p.k!=='hearth')},
  s=>{s.roster[0].seat=s.roster.find(f=>f.seat).seat}
 ]){
  const broken=JSON.parse(data);
  edit(broken);
  assert.throws(()=>Camp.World.unpack(JSON.stringify(broken)));
 }
 resume(w);
});
