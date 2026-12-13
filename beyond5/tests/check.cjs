// node beyond5/tests/check.cjs
// 実際の地形、持参品、旅人を使い、設営から営業への境目も含めて調べる。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
require('./release.cjs');
const context=vm.createContext({});
for(const file of ['../js/core/terrain.js','../js/core/map.js','../js/core/company.js','../js/core/camp.js','../js/ui/talk.js']){
 const text=readFileSync(path.join(__dirname,file),'utf8');
 vm.runInContext(text,context,{filename:file});
}
const {Camp,Ground,Company,Talk}=vm.runInContext('({Camp,Ground,Company,Talk})',context);
const {make,key,I,J,door,chef}=Ground;

// 既存の建築・経路試験は全道具を持つ街で実行。初期の入手経路は別途試験する。
function equipped(){
 const w=Camp.fresh();
 w.s.learned=Object.keys(Company.kits);
 return w
}
function build(w,k,i,j,r=0,s=0,old){
 const p=make(k,i,j,r,s);
 const error=w.put(p,old);
 assert.equal(error,'',k+' ('+i+','+j+') '+error);
 return p;
}
function street(w=equipped()){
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
 const w=equipped();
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
 const w=equipped();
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
 const w=equipped();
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

// v0.1.1。保存値と画面上の正面が同じとは限らない。
const frontByKind={
 royal:0,crew:0,guest:0,wagon:0,hearth:0,guide:0,
 desk:1,chair:1,bench:1,log:1,sign:1
};
function turned(p){
 return make(p.k,p.i,p.j,Ground.rotate(p.k,p.r),p.s);
}
function rotate(w,p){
 const q=turned(p);
 assert.equal(w.put(q,p),'');
 return q;
}
function edge(p,d){
 const i=p.i+Math.floor(p.w/2),j=p.j+Math.floor(p.h/2);
 return [key(p.i+p.w,j),key(i,p.j+p.h),key(p.i-1,j),key(i,p.j-1)][d];
}

test('11種の正面が同じ順に一周。起点、柄、購入額を保ち、占有と入口だけを更新できる',()=>{
 for(const [k,start] of Object.entries(frontByKind)){
  const w=equipped(),s=Ground.colorable(k)?1:0;
  const first=build(w,k,25,16,0,s,w.b.find(k)),cash=w.s.cash;
  assert.equal(Ground.turns(k),4);
  let p=first;
  for(let n=1;n<=4;n++){
   const was=Ground.area(p);
   p=rotate(w,p);
   const d=(n+start)%4;
   assert.equal(Ground.front(p),d,k);
   assert.equal(door(p),edge(p,d),k);
   if(k==='hearth')assert.equal(chef(p),edge(p,[1,0,3,2][d]));
   assert.deepEqual([p.i,p.j,p.id,p.paid,p.s,w.s.cash],[25,16,first.id,first.paid,s,cash]);
   assert.deepEqual([p.w,p.h],n%2?[first.h,first.w]:[first.w,first.h]);
   const now=Ground.area(p);
   for(const a of now)assert.equal(w.b.obj(a),p);
   for(const a of was)if(!now.includes(a))assert.ok(w.b.open(a));
   if(n===2)assert.deepEqual(resume(w).b.find(k),p);
  }
  assert.deepEqual(p,first);
  for(let n=0;n<4;n++)assert.equal(w.back(),'');
  assert.equal(w.b.find(k),first);
  audit(w);
 }
 for(const k of ['table','fence','hedge'])assert.equal(Ground.turns(k),2);
 for(const k of ['tree','flower','lamp','pot','flag'])assert.equal(Ground.turns(k),1);
});

test('v0.1 の正面2種と椅子の背面2種は保存値のまま復元し、範囲外の回転値は拒否する',()=>{
 for(const [k,start] of Object.entries(frontByKind)){
  const w=equipped();
  const first=build(w,k,25,16,0,0,w.b.find(k));
  const save=JSON.parse(w.pack()),obj=save.map.find(o=>o.id===first.id);
  const legacy=start?[1,0,3,2]:[0,1];
  for(let r=0;r<(k==='chair'?4:2);r++){
   Object.assign(obj,make(k,25,16,r,0,first.id,first.paid));
   const p=Camp.World.unpack(JSON.stringify(save)).b.find(k);
   assert.equal(p.r,r);
   assert.equal(Ground.front(p),legacy[r]);
  }
  obj.r=4;
  assert.throws(()=>Camp.World.unpack(JSON.stringify(save)));
 }
});

test('回転後の街道・重複・入口・調理位置を先に検査し、失敗時は元の物件と履歴が残る',()=>{
 const w=street();
 const log=w.b.find('log');
 rejected(w,()=>w.put(turned(log),log));
 const bench=build(w,'bench',26,16);
 build(w,'flower',26,17);
 rejected(w,()=>w.put(turned(bench),bench));
 const tent=w.b.find('royal');
 build(w,'fence',20,18);
 rejected(w,()=>w.put(turned(tent),tent));
 const fire=w.fire;
 build(w,'fence',25,18);
 rejected(w,()=>w.put(make('hearth',24,19,2),fire));
 assert.equal(w.back(),'');
 build(w,'hearth',24,19,2,0,fire);
 assert.equal(w.back(),'');
 assert.equal(w.fire,fire);
 open(w);
});

test('向かい合う椅子は長卓の横から着席する。背もたれしか残らなければ使えない',()=>{
 const w=equipped();
 build(w,'royal',19,15);
 build(w,'hearth',23,19);
 build(w,'table',27,19);
 const seats=[build(w,'chair',27,18,0),build(w,'chair',27,20,2)];
 for(const p of seats){
  const sides=w.b.approaches(p);
  assert.deepEqual([...sides].sort(),[key(26,p.j),key(28,p.j)].sort());
  for(const a of sides)build(w,'fence',I(a),J(a));
  assert.ok(w.b.open(edge(p,(Ground.front(p)+2)%4)));
  assert.equal(w.b.seatPoint(p,door(w.fire)),undefined);
  assert.equal(w.back(),'');
  assert.equal(w.back(),'');
 }
 open(w);
 until(w,()=>w.s.total.food===8);
 const f=w.s.roster.find(f=>f.task==='eat');
 assert.equal(J(f.at),w.b.objects.get(f.seat).j);
 assert.ok([26,28].includes(I(f.at)));
});

test('4方向で料理側と受取口、着席と離席、宿泊と翌朝の出口を実際の営業で確認する',()=>{
 for(let r=0;r<4;r++){
  const w=equipped();
  build(w,'royal',19,15,r);
  build(w,'hearth',24,19,r);
  const guest=build(w,'guest',28,17,r),chair=build(w,'chair',26,22,r);
  open(w);
  const cook=w.s.roster[3],theo=w.s.roster[4];
  until(w,()=>theo.task==='receive');
  assert.equal(theo.at,door(w.fire));
  assert.equal(cook.at,chef(w.fire));
  assert.equal(cook.act,'serve');
  rejected(w,()=>w.put(turned(w.fire),w.fire));
  until(w,()=>theo.task==='sit');
  assert.ok(w.b.approaches(chair).includes(theo.at));
  const at=theo.at;
  for(const task of ['sit','eat','rise']){
   until(w,()=>theo.task===task);
   rejected(w,()=>w.put(turned(chair),chair));
   assert.equal(w.reserved(chair.id),theo);
  }
  until(w,()=>!theo.seat);
  assert.equal(theo.at,at);
  assert.equal(w.s.total.food,8);
  until(w,()=>w.reserved(guest.id)?.task==='sleep');
  const visitor=w.reserved(guest.id);
  assert.equal(visitor.at,door(guest));
  rejected(w,()=>w.put(turned(guest),guest));
  until(w,()=>!visitor.bed);
  assert.equal(visitor.at,door(guest));
  assert.equal(w.s.total.stay,16);
  assert.ok(w.s.firstRest);
 }
});

test('運搬の一歩の途中で椅子を回してUndo。位置と予約を保ち、再開後に一度だけ精算する',()=>{
 const w=equipped();
 build(w,'royal',19,15);
 build(w,'hearth',24,19);
 const p=build(w,'chair',29,19,2);
 open(w);
 const f=w.s.roster[4];
 until(w,()=>f.task==='carry'&&f.progress>.2);
 const here=w.position(f),original=f.approach;
 const check=chair=>{
  assert.deepEqual(w.position(f),here);
  assert.equal(w.reserved(p.id),f);
  assert.ok(f.bowl&&!f.paid);
  assert.equal(f.to,f.approach);
  assert.ok(w.b.approaches(chair).includes(f.approach));
 };
 const q=rotate(w,p);
 check(q);
 assert.notEqual(f.approach,original);
 assert.equal(w.back(),'');
 check(p);
 assert.equal(f.approach,original);
 rotate(w,p);
 const r=resume(w),customer=r.reserved(p.id);
 until(r,()=>customer.task==='eat');
 assert.equal(customer.at,customer.approach);
 assert.equal(r.s.total.food,8);
 assert.equal(r.s.total.supply,3);
 until(w,()=>f.task==='eat');
 rejected(w,()=>w.back());
 until(w,()=>!f.seat);
 assert.equal(w.back(),'');
 assert.equal(w.s.total.food,8);
});

test('予約した席の唯一の接近点を背にする回転とUndoは、運搬中の一歩を巻き戻さない',()=>{
 for(const undo of [false,true]){
  const w=street(),p=build(w,'chair',29,19,undo?1:2);
  for(const [i,j] of [[29,18],[29,20],[30,19]])build(w,'fence',i,j);
  open(w);
  assert.equal(w.remove(w.b.find('log')),'');
  if(undo)rotate(w,p);
  const f=w.s.roster[4];
  until(w,()=>f.task==='carry'&&f.progress>.7);
  assert.equal(f.approach,key(28,19));
  rejected(w,()=>undo?w.back():w.put(turned(p),p));
  until(w,()=>f.task==='eat');
  assert.equal(w.s.total.food,8);
  until(w,()=>!f.seat);
  assert.equal(undo?w.back():w.put(turned(p),p),'');
  assert.equal(w.b.approaches(w.b.find('chair')).length,0);
 }
});

test('入室前のテントを回転すると入口まで歩き直す。宿泊中のUndoは返金せず保留する',()=>{
 const w=street(),p=build(w,'guest',28,17);
 open(w);
 until(w,()=>w.reserved(p.id)?.task==='bed'&&w.reserved(p.id).progress>.1);
 const f=w.reserved(p.id),here=w.position(f);
 const q=rotate(w,p);
 assert.equal(w.reserved(p.id),f);
 assert.equal(f.to,door(q));
 assert.deepEqual(w.position(f),here);
 assert.equal(w.back(),'');
 assert.equal(f.to,door(p));
 assert.deepEqual(w.position(f),here);
 rotate(w,p);
 until(w,()=>f.task==='sleep');
 assert.equal(f.at,door(q));
 rejected(w,()=>w.back());
 const r=resume(w);
 until(r,()=>r.s.firstRest);
 assert.equal(r.s.total.stay,16);
});

test('調理中の鍋の回転と取り消し。新しい作業位置で再開しテオの再訪まで営業できる',()=>{
 const w=street();
 open(w);
 const cook=w.s.roster[3],p=w.fire;
 until(w,()=>cook.act==='work');
 const here=w.position(cook);
 rotate(w,p);
 assert.deepEqual(w.position(cook),here);
 assert.equal(w.back(),'');
 assert.equal(w.fire,p);
 build(w,'hearth',24,19,3,0,p);
 const r=resume(w);
 until(r,()=>r.s.total.food>0);
 assert.equal(r.s.roster[3].at,chef(r.fire));
 until(r,()=>r.s.advice,450);
 assert.ok(r.s.theo.visits>=2);
});


// v0.2 は持参品から始める。既存の街と違い、建築条件を会話か商いで満たす。
test('バルドに話すだけで家具を使える。移動・撤去・Undoで知識を失わない',()=>{
 const w=Camp.fresh(),s=w.s,f=s.roster[2];
 rejected(w,()=>w.put(make('bench',26,22)));
 const line=Talk.speak(w,f);
 assert.match(line.text,/ベンチ/);
 assert.equal(line.earned,'wood');
 assert.equal(Talk.speak(w,f).earned,null);
 assert.equal(s.events.length,1);
 const bench=build(w,'bench',26,22);
 assert.equal(w.remove(bench),'');
 assert.equal(w.back(),'');
 assert.equal(w.back(),'');
 assert.ok(Company.available(resume(w).s,'bench'));
 assert.equal(s.cash,84);
 assert.equal(s.time,8)
});

test('会話・馬つなぎ場・宿泊なしでも、開営から翌朝までに従来の全設置物が揃う',()=>{
 const w=street(Camp.fresh());
 open(w);
 assert.ok(Company.available(w.s,'guide'));
 assert.ok(!Company.available(w.s,'lamp'));
 until(w,()=>w.s.total.food>0);
 assert.ok(Company.available(w.s,'flower'));
 assert.match(w.s.news.text,/最初の一杯/);
 until(w,()=>Camp.day(w.s.time)===2);
 const r=resume(w);
 for(const k of Object.keys(Ground.specs))assert.ok(Company.available(r.s,k),k);
 assert.equal(r.s.learned.length,4)
});

test('初客と料理人に相談して街灯や花壇を先に置ける。撫でた記録は一日一回',()=>{
 const w=street(Camp.fresh()),s=w.s;
 open(w);
 for(const [who,id,k] of [[3,'garden','flower'],[4,'goods','lamp'],[8,'pet',null]]){
  const f=who===8?s.horse:s.roster.find(v=>v.who===who);
  const result=Talk.speak(w,f);
  assert.equal(result.pet?'pet':result.earned,id);
  Talk.speak(w,f);
  if(k)assert.ok(Company.available(s,k))
 }
 assert.equal(s.events.filter(a=>a.text.includes('たてがみ')).length,1);
 assert.equal(s.total.food,0);
 assert.equal(s.cash,84);
 assert.equal(resume(w).s.petted,1)
});

test('馬つなぎ場の回転と運搬中の保存・撤去・Undo。到着後の木箱と樽は一度だけ入手',()=>{
 const w=street(Camp.fresh());
 const p=build(w,'hitch',19,26);
 assert.equal(rotate(w,p).h,2);
 assert.equal(w.back(),'');
 rejected(w,()=>w.put(make('hitch',25,18)));
 open(w);
 until(w,()=>w.s.horse.loaded&&w.s.horse.path.length>0);
 const r=resume(w);
 assert.equal(r.remove(r.b.find('hitch')),'');
 assert.ok(!r.s.horse.loaded);
 assert.equal(r.back(),'');
 until(r,()=>r.s.horse.delivered);
 assert.ok(r.s.time<48);
 assert.ok(Company.available(r.s,'crate')&&Company.available(r.s,'barrel'));
 until(r,()=>r.s.time>60);
 assert.equal(r.s.events.filter(e=>e.text.includes('旅の積み荷')).length,1);
 assert.ok(r.b.reach(r.s.horse.at));
 audit(resume(r))
});

test('馬は草地と川岸を歩き、夜は横木へ戻る。足元に建ててもセーブが壊れない',()=>{
 const w=street(Camp.fresh());
 build(w,'hitch',21,26);
 const f=w.s.horse;
 build(w,'flag',25,22);
 assert.ok(w.b.reach(f.at));
 open(w);
 until(w,()=>f.task==='drink'&&!f.path.length);
 until(w,()=>f.task==='graze'&&!f.path.length);
 until(w,()=>Camp.hour(w.s.time)>20&&f.task==='rest'&&!f.path.length);
 assert.ok(Company.around(w.b,w.b.find('hitch')).includes(f.at));
 resume(w)
});

test('旧版記録にマロンと全道具を追加。人と所持品は維持し、壊れた馬の経路は拒否',()=>{
 const w=street();
 build(w,'chair',28,19,2);
 const prior=JSON.parse(w.pack());
 delete prior.horse;delete prior.learned;
 const r=Camp.World.unpack(JSON.stringify(prior));
 assert.equal(r.s.learned.length,4);
 assert.ok(r.b.reach(r.s.horse.at));
 const upgraded=JSON.parse(r.pack());
 delete upgraded.horse;delete upgraded.learned;
 assert.deepEqual(prior,upgraded);
 r.s.horse.path=[-1];
 assert.throws(()=>Camp.World.unpack(r.pack()))
});

test('川沿いで配膳を妨げた花壇をエルナと相談し、別の場所に移すと商いが戻る',()=>{
 const w=Camp.fresh(),s=w.s;
 Talk.speak(w,s.roster[2]);
 build(w,'chair',13,25);
 build(w,'hearth',9,25,1);
 build(w,'royal',6,27);
 open(w);
 Talk.speak(w,s.roster[3]);
 const p=build(w,'flower',12,25);
 assert.equal(w.readiness().ready,false);
 assert.match(Talk.speak(w,s.roster[1]).text,/前か横/);
 build(w,'flower',10,28,0,0,p);
 assert.ok(w.readiness().ready);
 until(w,()=>s.theo.meals>0);
 assert.equal(s.theo.favorite,'川辺')
});

test('マロンは草地・運搬・水飲み・夜で反応が変わる。荷運びの案内だけでは撫でない',()=>{
 const w=Camp.fresh(),f=w.s.horse;
 assert.match(Talk.speak(w,f,true).text,/馬つなぎ場/);
 assert.equal(w.s.petted,undefined);
 assert.match(Talk.speak(w,f).text,/草/);
 assert.match(Talk.speak(w,f).text,/また/);
 f.loaded=true;assert.match(Talk.speak(w,f).text,/荷箱/);
 f.loaded=false;f.task='drink';assert.match(Talk.speak(w,f).text,/波紋/);
 f.task='rest';w.s.time=64;assert.match(Talk.speak(w,f).text,/目を閉じ/);
 assert.equal(w.s.events.length,1)
});

test('同じ相手でも食事や手渡しの瞬間に合わせて話す。話すだけで会計は変えない',()=>{
 const w=street(Camp.fresh());open(w);
 const s=w.s,guest=s.roster[4];
 until(w,()=>s.roster[3].act==='serve');
 assert.match(Talk.speak(w,s.roster[3]).text,/両手/);
 until(w,()=>guest.task==='eat');
 const cash=s.cash;
 assert.equal(Talk.speak(w,guest).text,guest.words);
 assert.match(Talk.speak(w,s.roster[1]).text,/スープが1杯/);
 assert.equal(s.cash,cash)
});
