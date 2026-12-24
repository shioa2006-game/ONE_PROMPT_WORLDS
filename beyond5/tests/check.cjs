// node beyond5/tests/check.cjs
// 実際の地形、持参品、素材、旅人を使い、設営から営業への境目も含めて調べる。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
require('./release.cjs');
const context=vm.createContext({});
for(const file of ['../js/core/terrain.js','../js/core/map.js','../js/core/company.js','../js/core/craft.js','../js/core/wilds.js',
 '../js/core/trade.js','../js/core/camp.js','../js/ui/talk.js']){
 const text=readFileSync(path.join(__dirname,file),'utf8');
 vm.runInContext(text,context,{filename:file});
}
const {Camp,Ground,Company,Craft,Wilds,Trade,Talk}=vm.runInContext('({Camp,Ground,Company,Craft,Wilds,Trade,Talk})',context);
const {make,key,I,J,door,chef}=Ground;
// v0.2.1 の実コードで作った保存データ。
const legacySave=readFileSync(path.join(__dirname,'fixtures/save-v0.2.1.json'),'utf8');

// 建築・経路の試験は、すべての作り方と十分な素材を持つ街で実行する。入手の流れは別に試験する。
function equipped(){
 const w=Camp.fresh();
 w.s.recipes=Object.keys(Craft.recipes);
 for(const g of Craft.goods)if(g!=='food')w.s.stock[g]=500;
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
// 銀貨の出入りは帳簿の合計と一致する。素材の売買や加工は銀貨と別に数える。
const ledger=b=>b.food+b.stay-b.supply-b.build+b.refund-b.goods+b.sales;
function audit(w){
 const {cash,total,roster,stock,stats,carried}=w.s;
 assert.equal(cash,w.s.fund+ledger(total));
 assert.equal(total.build-total.refund,w.b.list().reduce((sum,p)=>sum+p.paid,0));
 assert.equal(total.food/8,stats.bowls);
 assert.equal(stock.food+stats.bowls-stats.foodIn,Craft.start.food,'食材の出入り');
 for(const g of Craft.goods)assert.ok(Number.isSafeInteger(stock[g])&&stock[g]>=0,g);
 // 持参品は置いた数と残りの合計が支給数。調理鍋は鍋をかけた焚き火の数も数える。
 for(const [k,n] of Object.entries(Craft.issued)){
  const placed=w.b.list().filter(p=>k==='kettle'?p.use?.kettle:p.kit&&p.k===k).length;
  assert.equal((carried[k]||0)+placed,n,'持参品 '+k);
 }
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
// 仮想環境で作られた値は、JSON を通して比べる。
const same=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),m);
function rejected(w,fn){
 const state=w.pack(),depth=w.undo.length;
 assert.ok(fn(),'不正な操作が受理された');
 assert.equal(w.pack(),state);
 assert.equal(w.undo.length,depth);
}
// 野営地から歩いて近い順の自然物。
function nearest(w,k,from=key(22,21)){
 const d=w.b.routes(from).dist;
 const score=p=>Math.min(...Ground.area(p).flatMap(Ground.adj).map(a=>d[a]));
 return w.b.list().filter(p=>p.k===k&&Wilds.wild(p)).sort((a,b)=>score(a)-score(b))[0]
}

test('馬車と開拓団の到着。設営中は時間も所持金も減らず、席から置いて中断できる',()=>{
 const w=equipped();
 assert.equal(w.s.open,false);
 assert.equal(w.s.cash,100);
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
 same(chair.use,{lumber:2});
 const r=resume(w);
 assert.equal(r.s.cash,100);
 assert.equal(r.s.stock.lumber,498);
 assert.equal(r.readiness().ready,false);
 assert.ok(r.readiness().reason);
 rejected(r,()=>r.openCamp());
});

test('街道脇。最低限の持参品で開営し、設営のUndoや重複した開営が持ち越されない',()=>{
 const w=street();
 assert.equal(w.s.cash,100);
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
 assert.equal(r.s.cash,108);
 assert.equal(r.s.total.food,8);
 assert.equal(r.s.total.supply,0);
 assert.equal(r.s.stock.food,19);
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

test('素材を宿に使い切っても持参の丸太で商売を始められる。足りない素材と量を示す',()=>{
 const w=street(Camp.fresh()),s=w.s;
 assert.equal(w.remove(w.b.find('log')),'');
 const path=build(w,'path',23,22);
 const repaved=build(w,'path',23,22,0,1);
 assert.equal(repaved.id,path.id);
 assert.equal(w.back(),'');
 assert.equal(w.b.obj(key(23,22)),path);
 assert.equal(w.back(),'');
 const tent=build(w,'guest',27,18);
 same(tent.use,{lumber:4,cloth:6,iron:1});
 const short=w.put(make('guest',28,25));
 assert.match(short,/^素材が足りません/);
 assert.match(short,/布4/);
 rejected(w,()=>w.put(make('guest',28,25)));
 rejected(w,()=>w.put(make('chair',26,22)));
 build(w,'log',26,22);
 assert.equal(s.cash,100);
 open(w);
 until(w,()=>w.s.total.food>0);
 assert.equal(w.s.cash,108);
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

test('11種の正面が同じ順に一周。起点、柄、素材の記録を保ち、占有と入口だけを更新できる',()=>{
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
  const stock={...w.s.stock};
  for(let n=0;n<4;n++)assert.equal(w.back(),'');
  same(w.s.stock,stock);
  assert.equal(w.b.find(k),first);
  audit(w);
 }
 for(const k of ['table','fence','hedge','plank','folding'])assert.equal(Ground.turns(k),2);
 for(const k of ['tree','flower','lamp','pot','flag','fire','lantern'])assert.equal(Ground.turns(k),1);
 for(const k of ['logbench','sawmill'])assert.equal(Ground.turns(k),4);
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
 assert.equal(r.s.stats.bowls,1);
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


// v0.3 は持参品と素材から始める。作り方は遊び方に応じて少しずつ増える。
test('開拓団の持参品は数に限りがあり、撤去と取り消しで戻る。焚き火に調理鍋をかける',()=>{
 const w=Camp.fresh(),s=w.s;
 assert.deepEqual(s.carried,Craft.issued);
 assert.deepEqual(s.stock,Craft.start);
 assert.equal(s.cash,100);
 assert.deepEqual([...s.recipes].sort(),[...Craft.basics].sort());
 const a=build(w,'log',26,22);
 build(w,'log',27,20);
 assert.equal(a.kit,1);
 assert.equal(s.carried.log,0);
 const c=build(w,'log',28,25);
 same(c.use,{timber:1});
 assert.equal(s.stock.timber,5);
 assert.equal(w.remove(a),'');
 assert.equal(s.carried.log,1);
 assert.equal(w.back(),'');
 assert.equal(s.carried.log,0);
 const fire=build(w,'fire',24,19);
 same(fire.use,{stone:4,timber:2});
 assert.equal(w.cook(fire),'');
 const pot=w.fire;
 assert.equal(pot.id,fire.id);
 assert.equal(s.carried.kettle,0);
 assert.match(w.put(make('fire',31,25)),/^素材が足りません　石2$/);
 rejected(w,()=>w.put(make('fire',31,25)));
 assert.equal(w.uncook(pot),'');
 assert.equal(s.carried.kettle,1);
 for(let n=0;n<3;n++)assert.equal(w.back(),'');
 assert.deepEqual([s.stock.stone,s.stock.timber],[6,5]);
 assert.ok(!w.b.list().some(p=>p.k==='fire'||p.k==='hearth'));
 build(w,'royal',19,15);
 build(w,'hearth',24,19);
 assert.equal(s.carried.kettle,0);
 rejected(w,()=>w.put(make('hearth',28,17)));
 open(w);
 assert.match(w.uncook(w.fire),/営業中/);
 resume(w);
});

test('最初の一日では作り方が少しずつしか増えない。設営前から全部は並ばない',()=>{
 const w=street(Camp.fresh()),s=w.s;
 for(const k of ['chair','bench','table','lamp','sign','guide','sawmill'])assert.equal(w.put(make(k,30,20)),'まだ作り方を知りません');
 open(w);
 until(w,()=>Camp.day(s.time)===2,200);
 assert.ok(s.recipes.length<=Craft.basics.length+2,s.recipes.join());
 assert.ok(s.finds.length<=2);
});

test('丸太の席での食事が続くと、バルドが背もたれのある椅子を思いつく。記録と未確認の印が残る',()=>{
 const w=street(Camp.fresh()),s=w.s,found=[];
 open(w);
 w.fx=(type,e)=>{if(type==='discover')found.push(e)};
 assert.ok(!Craft.known(s,'chair'));
 until(w,()=>Craft.known(s,'chair'),400);
 const entry=s.finds.find(e=>e.id==='seats');
 assert.equal(entry.who,2);
 same(entry.items,['chair','bench']);
 assert.equal(entry.seen,false);
 assert.ok(s.stats.logMeals>=3||s.stats.missFull>=1);
 assert.ok(found.includes(entry));
 assert.ok(s.fresh.includes('chair')&&s.fresh.includes('bench'));
 assert.ok(s.events.some(e=>e.who===2&&e.text.includes('木の椅子')));
 const r=resume(w);
 assert.deepEqual(r.s.finds,s.finds);
 assert.ok(r.s.fresh.includes('bench'));
 build(r,'chair',28,19);
 audit(r);
});

test('話しかければ温めていた思いつきをその場で聞ける。二度目には次の手がかりを話す',()=>{
 const w=street(Camp.fresh()),s=w.s;
 assert.equal(Craft.chat(w,2),null);
 open(w);
 const bardo=s.roster[2];
 assert.equal(Talk.speak(w,bardo).found,null);
 assert.equal(Talk.speak(w,bardo).text,Craft.ideas.find(q=>q.id==='seats').hint);
 s.stats.logMeals=3;
 const told=Talk.speak(w,bardo);
 assert.equal(told.found.id,'seats');
 assert.match(told.text,/背もたれ/);
 assert.ok(Craft.known(s,'bench'));
 assert.equal(Talk.speak(w,bardo).found,null);
 assert.equal(s.finds.length,1);
});

test('開拓の印を付けた木・岩・野花を仲間が採り、素材が増える。自然物は撤去も移動もできない',()=>{
 const w=street(Camp.fresh()),s=w.s;
 const tree=nearest(w,'tree'),rock=nearest(w,'rock');
 rejected(w,()=>w.remove(tree));
 rejected(w,()=>w.put(make('tree',tree.i+1,tree.j),tree));
 assert.match(w.info(tree),/原木3/);
 open(w);
 const before={...s.stock};
 assert.equal(Wilds.mark(w,tree),'');
 assert.equal(Wilds.mark(w,rock),'');
 assert.equal(s.marks.length,2);
 until(w,()=>!w.b.objects.has(tree.id)&&!w.b.objects.has(rock.id),200);
 assert.equal(s.stock.timber,before.timber+3);
 assert.equal(s.stock.sapling,1);
 assert.equal(s.stock.stone,before.stone+3);
 assert.deepEqual([s.stats.felled,s.stats.quarried],[1,1]);
 assert.equal(s.marks.length,0);
 assert.ok(s.stumps.some(z=>z.i===tree.i&&z.j===tree.j));
 const d=w.b.routes(key(22,21)).dist;
 const patch=Ground.wildflowers.filter(p=>Wilds.blooming(s,w.b,p)).sort((a,b)=>d[key(a.i,a.j)]-d[key(b.i,b.j)])[0];
 assert.equal(Wilds.mark(w,patch),'');
 const r=resume(w);
 until(r,()=>r.s.stats.picked===1,200);
 assert.equal(r.s.stock.bloom,before.bloom+2);
 assert.equal(Wilds.mark(r,patch),'まだ咲いていません');
 until(r,()=>Wilds.blooming(r.s,r.b,patch),Wilds.regrow+10);
});

test('範囲で開拓の印をまとめて付け外しでき、種類で絞り込める',()=>{
 const w=Camp.fresh(),s=w.s;
 const n=Wilds.region(w,0,0,20,20,['tree']);
 assert.ok(n>0);
 assert.equal(s.marks.length,n);
 assert.ok(s.marks.every(m=>m.kind==='tree'));
 const rocks=Wilds.region(w,0,0,47,47,['rock']);
 assert.ok(rocks>0);
 assert.equal(Wilds.region(w,0,0,20,20,['tree'],false),n);
 assert.equal(s.marks.length,rocks);
 assert.equal(resume(w).s.marks.length,rocks);
});

test('荷駄隊は前払いで注文し、出発前なら取り消せる。エルナとマロンが峠の宿駅から荷を運ぶ',()=>{
 const w=street(Camp.fresh()),s=w.s;
 open(w);
 const cash=s.cash,stock={...s.stock};
 assert.match(Trade.order(w,{timber:31}),/30/);
 assert.match(Trade.order(w,{bloom:2}),/扱っていません/);
 assert.match(Trade.order(w,{},{iron:9}),/足りません/);
 assert.equal(Trade.order(w,{lumber:5,iron:2}),'');
 assert.equal(s.cash,cash-25);
 assert.equal(s.total.goods,25);
 assert.match(Trade.order(w,{lumber:1}),/もう出ています/);
 assert.equal(Trade.cancel(w),'');
 assert.equal(s.cash,cash);
 assert.equal(s.trip,null);
 assert.equal(Trade.order(w,{lumber:5,food:4},{stone:2}),'');
 assert.equal(s.cash,cash-23);
 assert.equal(s.stock.stone,stock.stone-2);
 until(w,()=>s.trip?.phase==='away',90);
 assert.match(Trade.cancel(w),/取り消せません/);
 assert.ok(s.roster[1].away&&s.horse.away);
 assert.equal(Camp.status(s.roster[1],s),'峠の宿駅へ買い付けに');
 const r=resume(w);
 until(r,()=>!r.s.trip,120);
 assert.equal(r.s.stock.lumber,stock.lumber+5);
 assert.equal(r.s.stats.deliveries,1);
 assert.equal(r.s.total.sales,2);
 assert.ok(!r.s.roster[1].away&&!r.s.horse.away);
 assert.ok(r.s.events.some(e=>e.who===1&&e.text.startsWith('ただいま')));
});

test('テオが野営地にいる間だけ素材を売り買いでき、二度目の来訪では日傘の型紙を扱う',()=>{
 const w=street(Camp.fresh()),s=w.s;
 assert.match(Trade.buy(w,'lumber',1),/いません/);
 open(w);
 assert.ok(Trade.theo(w)&&s.shop);
 const cash=s.cash;
 assert.equal(Trade.buy(w,'cloth',2),'');
 assert.equal(s.cash,cash-8);
 assert.equal(s.stock.cloth,Craft.start.cloth+2);
 assert.match(Trade.buy(w,'timber',1),/在庫/);
 assert.equal(Trade.sell(w,'stone',2),'');
 assert.equal(s.total.sales,2);
 assert.match(Trade.learnPattern(w,'parasol'),/扱っていません/);
 until(w,()=>s.theo.visits>=2&&!!Trade.theo(w),450);
 assert.ok(s.shop.patterns.includes('parasol'));
 assert.equal(Trade.learnPattern(w,'parasol'),'');
 assert.ok(Craft.known(s,'parasol'));
 assert.equal(s.finds[0].who,4);
 audit(w);
});

test('バルドが原木を木材に加工する。荷馬車では原木2から1、製材所なら原木1から2',()=>{
 const w=street(Camp.fresh()),s=w.s;
 open(w);
 s.make=1;
 const timber=s.stock.timber,lumber=s.stock.lumber;
 until(w,()=>s.make===0,120);
 assert.deepEqual([s.stock.timber,s.stock.lumber],[timber-2,lumber+1]);
 const v=street();
 const mill=build(v,'sawmill',28,25);
 assert.equal(mill.paid,20);
 assert.equal(v.s.cash,80);
 open(v);
 v.s.make=2;
 const t2=v.s.stock.timber,l2=v.s.stock.lumber;
 until(v,()=>v.s.make===0,120);
 assert.deepEqual([v.s.stock.timber,v.s.stock.lumber],[t2-2,l2+4]);
 assert.equal(v.s.stats.made,2);
 const cash=v.s.cash;
 assert.equal(v.remove(mill),'');
 assert.equal(v.s.cash,cash+20);
 audit(resume(v));
});

test('朝は川上の村から食材を補い、銀貨も食材も尽きたら王国の支援が届く',()=>{
 const w=street(Camp.fresh()),s=w.s;
 open(w);
 s.stock.food=5;
 let notes=Trade.morning(w);
 assert.equal(s.stock.food,16);
 assert.equal(s.total.supply,33);
 assert.match(notes[0],/11食分/);
 s.farm=false;s.stock.food=1;s.cash=4;
 notes=Trade.morning(w);
 assert.equal(s.stock.food,11);
 assert.match(notes.join(''),/開拓支援/);
 s.stock.food=0;
 Trade.morning(w);
 assert.equal(s.stock.food,0);
});

test('朝の仕入れ量は変えられる。食材切れで断った翌朝は見直しを勧め、記録のない仕入れ量は既定値で読む',()=>{
 const w=street(Camp.fresh()),s=w.s;
 open(w);
 s.farmTarget=28;s.stock.food=4;s.previous={...s.tracks,why:{food:3}};s.yesterday={...s.today};
 const notes=Trade.morning(w);
 assert.equal(s.stock.food,28);
 assert.match(notes.join(''),/食材切れで3人/);
 assert.equal(s.total.supply,72);
 delete s.farmTarget;
 assert.equal(Camp.World.unpack(w.pack()).s.farmTarget,16);
 const broken=JSON.parse(w.pack());broken.farmTarget=99;
 assert.throws(()=>Camp.World.unpack(JSON.stringify(broken)));
});

test('自動のひらめきは9時間以上あけて一つずつ。同じ作り方に別の道筋があり、先に満たしたほうで見つかる',()=>{
 const w=street(Camp.fresh()),s=w.s,found=[];
 open(w);
 w.fx=(type,e)=>{if(type==='discover')found.push(s.time)};
 until(w,()=>Camp.day(s.time)===4,500);
 for(let i=1;i<found.length;i++)assert.ok(found[i]-found[i-1]>=36,found.join());
 // 道しるべ：旅人の見落としがなくても、テオの三度目の来訪で思いつく。
 assert.ok(s.theo.visits>=3);
 assert.equal(s.stats.missFar,0);
 until(w,()=>Craft.known(s,'guide'),200);
 assert.equal(s.finds.find(e=>e.items.includes('guide')).id,'guide2');
});

test('v0.2.1 の保存データを読み込むと、作り方・持参品・素材を補い、所持金と建物を保つ',()=>{
 const old=JSON.parse(legacySave);
 assert.equal(old.v,1);
 const w=Camp.World.unpack(legacySave),s=w.s;
 assert.equal(s.v,2);
 assert.equal(s.cash,old.cash);
 assert.equal(s.fund,84);
 for(const k of ['chair','bench','table','fence','sign','guide','desk','flower','tree','hedge'])assert.ok(Craft.known(s,k),k);
 for(const id of old.learned)assert.ok(Craft.known(s,{wood:'chair',garden:'flower',goods:'lamp',cargo:'crate'}[id]),id);
 assert.ok(!Craft.known(s,'sawmill')&&Craft.known(s,'logbench'));
 assert.equal(w.b.find('royal').kit,1);
 assert.equal(w.fire.use.kettle,1);
 assert.equal(s.carried.kettle,0);
 for(const p of old.map){
  const q=w.b.objects.get(p.id);
  assert.ok(q,p.k+p.id);
  assert.deepEqual([q.k,q.i,q.j,q.r,q.paid],[p.k,p.i,p.j,p.r,p.paid]);
 }
 assert.equal(s.roster.length,old.roster.length);
 assert.ok(w.b.list().filter(p=>p.k==='rock').length>old.map.filter(p=>p.k==='rock').length);
 audit(w);
 const r=resume(w),sold=r.s.total.food;
 until(r,()=>r.s.total.food>sold,200);
 const chair=r.b.find('chair'),cash=r.s.cash;
 assert.equal(r.remove(chair),'');
 assert.equal(r.s.cash,cash+chair.paid);
 audit(r);
});

test('v0.1 の記録（馬と道具の記録なし）も読み込む。壊れた素材や馬の記録は拒否する',()=>{
 const old=JSON.parse(legacySave);
 delete old.horse;delete old.learned;
 const w=Camp.World.unpack(JSON.stringify(old));
 for(const k of ['chair','lamp','crate','barrel','pot','parasol'])assert.ok(Craft.known(w.s,k),k);
 assert.ok(w.b.reach(w.s.horse.at));
 const r=resume(w),data=r.pack();
 for(const edit of [
  s=>{s.horse.path=[-1]},
  s=>{s.stock.timber=-1},
  s=>{s.carried.wagon=1},
  s=>{s.recipes.push('castle')},
  s=>{s.carried.kettle=1},
  s=>{s.trip={phase:'lost'}},
  s=>{delete s.stats}
 ]){
  const broken=JSON.parse(data);
  edit(broken);
  assert.throws(()=>Camp.World.unpack(JSON.stringify(broken)));
 }
});

test('馬つなぎ場の回転と運搬中の保存・撤去・Undo。荷馬車の荷を運ぶとバルドが樽を思いつく',()=>{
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
 assert.equal(r.s.stats.cargo,1);
 Craft.watch(r);
 assert.ok(r.s.ideas.barrel!==undefined||Craft.known(r.s,'barrel'));
 until(r,()=>r.s.time>60);
 assert.equal(r.s.stats.cargo,1);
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

test('マロンを撫でた記録は一日一回。撫でても会計や作り方は変わらない',()=>{
 const w=street(Camp.fresh()),s=w.s;
 open(w);
 const recipes=[...s.recipes];
 for(let n=0;n<3;n++)assert.ok(Talk.speak(w,s.horse).pet);
 assert.equal(s.events.filter(a=>a.text.includes('たてがみ')).length,1);
 assert.equal(s.cash,100);
 same(s.recipes,recipes);
 assert.equal(resume(w).s.petted,1)
});

test('川沿いで配膳を妨げた花壇をエルナと相談し、別の場所に移すと商いが戻る',()=>{
 const w=equipped(),s=w.s;
 build(w,'chair',13,25);
 build(w,'hearth',9,25,1);
 build(w,'royal',6,27);
 open(w);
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

// ---- v0.3.1 操作の信頼性と建築体験 ----
test('設営の案内は今できる手だけ。道しるべを知らないうちは鍋を近づける歩数を示し、知れば道しるべも勧める',()=>{
 const w=Camp.fresh(),s=w.s;
 assert.ok(!Craft.known(s,'guide'));
 build(w,'royal',19,15);
 const far=w.survey(make('hearth',20,5));
 assert.ok(far.warn,far.text);
 assert.doesNotMatch(far.text,/道しるべ/);
 assert.equal(+/あと(\d+)歩/.exec(far.text)[1],6);
 // 予告どおり近づけた場所（6歩手前）では、そのまま営業できる。
 assert.equal(w.survey(make('hearth',20,7)).text,'調理用焚き火を街道へあと4歩ほど近づけましょう');
 build(w,'hearth',20,5);build(w,'log',21,8);
 const q=w.readiness();
 assert.equal(q.fire,false);
 assert.equal(q.reason,'調理用焚き火を街道へあと6歩ほど近づけましょう');
 // 作り方を知った後は、同じ盤面でも道しるべを案内する（記録の作り方で判定を更新する）。
 s.recipes.push('guide');
 assert.match(w.readiness().reason,/道しるべ/);
 assert.match(w.survey(make('hearth',20,5),w.fire).text,/道しるべ/);
 assert.equal(w.readiness().ready,false);
 // 席がまだない設営では、持参品で置ける丸太の腰掛けを示す。
 const v=Camp.fresh();build(v,'royal',19,15);build(v,'hearth',24,19);
 assert.match(v.readiness().reason,/丸太の腰掛け/)
});

test('テオとの取引は動かせる数だけを一度に行い、結果の数・銀貨・在庫・帳簿が一致する',()=>{
 const w=street(Camp.fresh()),s=w.s;
 same(Trade.deal(w,'sapling',5,'buy'),{n:0,value:0,error:'テオは野営地にいません'});
 assert.match(Trade.absence(w),/最初のお客/);
 open(w);
 const purse=n=>{const d=s.cash-n;s.cash-=d;s.fund-=d};
 // 苗木の在庫2に「5つ」：2つ・銀貨6枚だけ動き、失敗としては返さない。
 s.shop.items.sapling=2;
 const cash=s.cash,goods=s.total.goods,before=s.stock.sapling;
 same(Trade.room(w,'sapling','buy'),{n:2,p:3,by:'have'});
 same(Trade.deal(w,'sapling',5,'buy'),{n:2,value:6,error:'',short:'have'});
 assert.equal(s.cash,cash-6);assert.equal(s.stock.sapling,before+2);
 assert.equal(s.shop.items.sapling,0);assert.equal(s.total.goods,goods+6);
 same(Trade.deal(w,'sapling',1,'buy'),{n:0,value:0,error:'在庫がありません'});
 // 所持金が足りなければ、払える分だけ。払えなければ理由を返す。
 purse(9);
 same(Trade.deal(w,'lumber',5,'buy'),{n:2,value:8,error:'',short:'purse'});
 assert.equal(s.cash,1);
 same(Trade.deal(w,'lumber',1,'buy'),{n:0,value:0,error:'銀貨が足りません'});
 // ちょうどの数、一つずつの繰り返し。
 purse(60);
 same(Trade.deal(w,'cloth',2,'buy'),{n:2,value:8,error:'',short:''});
 // 鉄は初回の在庫2。一つずつ買い続けると、在庫切れで止まる。
 assert.equal(s.shop.items.iron,2);
 for(let i=0;i<2;i++)assert.equal(Trade.deal(w,'iron',1,'buy').n,1);
 assert.equal(Trade.deal(w,'iron',1,'buy').error,'在庫がありません');
 // 売るときはテオの手持ちの銀貨と、こちらの手持ちの少ない方。
 s.shop.budget=3;s.stock.stone=10;
 const sales=s.total.sales;
 same(Trade.deal(w,'stone',5,'sell'),{n:3,value:3,error:'',short:'purse'});
 assert.equal(s.shop.budget,0);assert.equal(s.total.sales,sales+3);
 assert.match(Trade.deal(w,'stone',1,'sell').error,/テオの手持ち/);
 s.shop.budget=40;s.stock.iron=2;
 same(Trade.deal(w,'iron',5,'sell'),{n:2,value:6,error:'',short:'have'});
 assert.match(Trade.deal(w,'iron',1,'sell').error,/売れる素材/);
 audit(w);
 // 旅立った後は理由と次の目安を示す。
 until(w,()=>!Trade.theo(w),260);
 assert.match(Trade.absence(w),/13時/);
 assert.match(Trade.deal(w,'cloth',1,'buy').error,/いません/)
});

test('配置予告は三段階。置けるが入口・作業場所・席を塞ぐ配置は黄色で知らせ、置けない場所とは分ける',()=>{
 const w=street(),tent=build(w,'guest',27,18),d=door(tent);
 const fence=make('fence',I(d),J(d));
 assert.equal(w.check(fence),'');
 same(w.survey(fence),{text:'客用テントの入口が塞がれます',warn:true});
 assert.match(w.check(make('fence',27,18)),/重なります/);
 // 帳簿机の作業場所、席の最後の接近点。
 const desk=build(w,'desk',30,19),spot=door(desk);
 same(w.survey(make('fence',I(spot),J(spot))),{text:'帳簿机の作業場所が塞がれます',warn:true});
 const chair=build(w,'chair',29,21),[a,b2,c]=w.b.approaches(chair);
 build(w,'fence',I(a),J(a));build(w,'fence',I(b2),J(b2));
 same(w.survey(make('flower',I(c),J(c))),{text:'木の椅子に座れなくなります',warn:true});
 // 置いた物そのものが使えないとき。周りを塞がない普通の席は緑。
 assert.equal(w.survey(make('chair',28,19)).warn,false);
 const boxed=w.survey(make('chair',29,21),chair);
 assert.equal(boxed.warn,false);
 build(w,'fence',I(c),J(c));
 assert.match(w.survey(make('chair',29,21),chair).text,/座る側が塞がれています/);
 // 小道は通れるので、入口に敷いても警告しない。
 assert.equal(w.survey(make('path',I(d),J(d))).warn,false);
 audit(w)
});

test('営業利益はエルナの報告と経営画面で同じ式。素材の売却も含め、赤字は赤字と言う',()=>{
 assert.equal(Camp.profit({food:16,stay:16,sales:5,supply:9}),28);
 assert.equal(Camp.coins(-4),'銀貨4枚の赤字');
 const w=street(Camp.fresh()),s=w.s;open(w);
 assert.equal(Trade.sell(w,'stone',2),'');
 until(w,()=>s.today.food>0);
 const today=Camp.profit(s.today);
 assert.equal(today,s.today.food+s.today.stay+s.today.sales-s.today.supply);
 assert.match(Talk.speak(w,s.roster[1]).text,new RegExp('素材の売却が銀貨2枚.*営業利益は銀貨'+today+'枚'));
 until(w,()=>Camp.day(s.time)===2,140);
 const m=Camp.profit(s.yesterday);
 assert.ok(s.events.some(a=>a.text.includes('昨日の営業利益は'+Camp.coins(m))),'朝の報告')
});

test('食事中の席は回せず、撤去すると席を手放して精算は一度だけ。取り消しても素材と持参品は増えない',()=>{
 const w=street(),s=w.s;open(w);
 const guest=s.roster[4];
 until(w,()=>guest.task==='eat');
 const seat=w.b.objects.get(guest.seat);
 assert.match(w.check(make(seat.k,seat.i,seat.j,Ground.rotate(seat.k,seat.r),seat.s,seat.id),seat),/利用中/);
 const food=s.total.food,logs=s.carried.log;
 assert.equal(w.remove(seat),'');
 assert.equal(guest.seat,0);
 assert.equal(s.carried.log,logs+1);
 audit(w);
 assert.equal(w.back(),'');
 assert.equal(s.carried.log,logs);
 audit(w);
 until(w,()=>!s.roster.includes(guest));
 assert.equal(s.total.food,food);
 audit(resume(w))
});

test('v0.3.0 の保存データをそのまま読み込む。注文中の荷駄隊、ひらめき、未確認の作り方を保つ',()=>{
 const text=readFileSync(path.join(__dirname,'fixtures/save-v0.3.0.json'),'utf8'),saved=JSON.parse(text);
 const w=Camp.World.unpack(text),s=w.s;
 same(JSON.parse(w.pack()),saved);
 assert.equal(s.trip.phase,'wait');
 same(s.fresh,saved.fresh);
 assert.equal(s.finds.length,saved.finds.length);
 audit(w);
 until(w,()=>!s.trip,200);
 assert.equal(s.stats.deliveries,1);
 audit(resume(w))
});

require('./voices.cjs')({Camp,Ground,Craft,Trade,Talk,build,street,open,until,audit});
require('./moments.cjs')({Camp,Ground,Trade,build,street,open,until,audit});
for(const file of ['glyphs.js','panels.js','stories.js','discovery.js','supply.js','sources.js','orders.js']){
 vm.runInContext(readFileSync(path.join(__dirname,'../js/ui',file),'utf8'),context,{filename:file})
}
const {Stories,Panels}=vm.runInContext('({Stories,Panels})',context);
const {Supply,Sources,Orders}=vm.runInContext('({Supply,Sources,Orders})',context);
for(const suite of ['supply','sources','orders','seats050']){
 require('./'+suite+'.cjs')({Camp,Ground,Craft,Trade,Wilds,Supply,Sources,Orders,Panels,build,street,open,until,audit})
}
require('./discovery.cjs')({Camp,Craft,Discovery:vm.runInContext('Discovery',context)});
require('./stories.cjs')({Camp,Ground,Stories,Panels,street,open,until});
require('./advice.cjs')({Panels,Camp,Craft,Trade,Talk,street,build,open,until});
