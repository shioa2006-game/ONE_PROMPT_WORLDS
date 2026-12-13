// node beyond5/lab/roadside-camp/check.cjs
// ブラウザ非依存の回帰テスト。地形・初期配置・旅人の生成もゲームと同じものを使う。
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const {readFileSync}=require('node:fs');

const context=vm.createContext({});
for(const file of ['../../ink.js','land.js','map.js','camp.js']){
 const source=readFileSync(path.join(__dirname,file),'utf8');
 vm.runInContext(source,context,{filename:file});
}
const {Camp,Ground}=vm.runInContext('({Camp,Ground})',context);
const {make,key,door}=Ground;
const initialCash=Camp.fresh().s.cash;

function place(w,k,i,j,old,r=0,s=0){
 const p=make(k,i,j,r,s);
 assert.equal(w.put(p,old),'',k+' ('+i+','+j+')');
 return p;
}
function audit(w){
 const {total,cash,roster}=w.s;
 assert.equal(cash,initialCash+Camp.profit(total)-total.build+total.refund);
 assert.equal(total.build-total.refund,w.b.list().reduce((sum,p)=>sum+p.paid,0));
 const ids=new Set();
 for(const f of roster){
  for(const id of [f.seat,f.bed]){
   if(!id)continue;
   assert.ok(!ids.has(id)&&w.b.objects.has(id),'予約の重複または対象の消失');
   ids.add(id);
  }
  assert.ok(w.b.open(f.at)&&f.path.every(a=>w.b.open(a)),'通れないマスを経由');
 }
}
function until(w,condition,seconds=120){
 for(let i=0;i<seconds*30;i++){
  if(condition()){audit(w);return}
  w.tick(1/30);
  if(i%30===0)audit(w);
 }
 assert.fail('時間内に成立せず '+condition);
}

test('小道は移動不可。敷き直しとUndoで盤面・会計が一致する',()=>{
 const w=Camp.fresh(),a=w.b.obj(key(23,22)),b=w.b.obj(key(23,21));
 assert.ok(w.put(make('path',22,22),a));
 assert.ok(w.put(make('path',23,21,0,1),a));
 assert.equal(w.b.obj(key(23,21)),b);
 const p=place(w,'path',23,22,undefined,0,1);
 assert.equal(p.id,a.id);
 assert.equal(w.back(),'');
 assert.equal(w.b.obj(key(23,22)),a);
 audit(w);
});

test('席の三方を閉鎖・再開。着席時に一度だけ精算し、移設後も売上を保つ',()=>{
 const w=Camp.fresh(),f=w.s.roster.find(f=>f.who===4);
 assert.equal(w.remove(w.b.find('log')),'');
 const chair=place(w,'chair',28,19);
 until(w,()=>f.task==='soup');
 assert.equal(f.seat,chair.id);
 for(const [i,j] of [[27,19],[29,19],[28,20]])place(w,'fence',i,j);
 assert.equal(w.b.seatPoint(chair,door(w.fire)),undefined);
 assert.equal(f.seat,0);
 assert.equal(w.back(),'');
 until(w,()=>f.task==='eat');
 assert.equal(f.seat,chair.id);
 assert.equal(f.at,f.approach);
 const moved=place(w,'chair',27,17,chair);
 assert.equal(moved.id,chair.id);
 assert.equal(f.seat,0);
 assert.equal(w.back(),'');
 assert.equal(w.s.total.food,8);
 assert.equal(w.s.total.supply,3);
 audit(w);
});

test('運搬中に最後の席を撤去した場合、碗や予約を持ち越さず出発する',()=>{
 const w=Camp.fresh(),f=w.s.roster.find(f=>f.who===4);
 until(w,()=>f.task==='carry');
 assert.ok(f.bowl);
 assert.equal(w.remove(w.b.find('log')),'');
 until(w,()=>f.task==='leave');
 assert.equal(f.seat,0);
 assert.equal(f.bowl,false);
 assert.equal(w.s.total.food,0);
 assert.equal(w.s.total.supply,0);
});

test('領主・仲間・客用の各テントの正面を塞ぎ、Undoで通行を回復',()=>{
 const w=Camp.fresh();
 place(w,'guest',27,18);
 until(w,()=>w.s.time>11.8); // シオンが入口から歩き出した後
 for(const kind of ['royal','crew','guest']){
  const a=door(w.b.find(kind));
  place(w,'fence',Ground.I(a),Ground.J(a));
  assert.ok(!w.b.reach(a));
  assert.equal(w.back(),'');
  assert.ok(w.b.reach(a));
 }
 audit(w);
});

test('入口前が空いていても街道から隔離されると予約解除。再開・宿泊・翌朝の精算を確認',()=>{
 const w=Camp.fresh(),room=place(w,'guest',27,18);
 place(w,'fence',29,18);
 place(w,'fence',30,19);
 until(w,()=>w.reserved(room.id)?.task==='bed');
 place(w,'fence',29,20);
 assert.ok(w.b.open(door(room))&&!w.b.reach(door(room)));
 assert.equal(w.reserved(room.id),undefined);
 assert.equal(w.s.total.stay,0);
 assert.equal(w.back(),'');
 until(w,()=>w.reserved(room.id)?.task==='sleep');
 const next=Camp.World.unpack(w.pack());
 assert.equal(next.reserved(room.id).id,w.reserved(room.id).id);
 assert.equal(next.s.total.stay,16);
 until(next,()=>!next.reserved(room.id));
 assert.equal(Camp.day(next.s.time),2);
 assert.equal(next.s.total.stay,16);
 until(next,()=>next.s.advice,150);
 const saved=Camp.World.unpack(next.pack());
 assert.equal(saved.s.advice.text,next.s.advice.text);
 assert.ok(saved.s.theo.visits>=2);
 audit(saved);
});

test('宿泊中の色替えは滞在継続。撤去は宿代を返し、再撤去・Undoで重複返金しない',()=>{
 const w=Camp.fresh(),room=place(w,'guest',27,18);
 until(w,()=>w.reserved(room.id)?.task==='sleep');
 const f=w.reserved(room.id);
 const changed=place(w,'guest',27,18,room,0,2);
 assert.equal(w.reserved(changed.id),f);
 assert.equal(w.s.total.stay,16);
 const cash=w.s.cash;
 assert.equal(w.remove(changed),'');
 assert.equal(w.s.total.stay,0);
 assert.equal(f.bed,0);
 assert.ok(w.remove(changed));
 assert.equal(w.back(),'');
 assert.equal(w.s.cash,cash-16);
 assert.equal(w.reserved(changed.id),undefined);
 audit(w);
});

test('宿代の返金資金が不足した時の移設は拒否し、予約・現金・位置を保つ',()=>{
 const w=Camp.fresh(),room=place(w,'guest',27,18);
 until(w,()=>w.reserved(room.id)?.task==='sleep');
 for(const i of [20,22])place(w,'guest',i,25);
 for(const i of [28,30])place(w,'bench',i,25);
 assert.ok(w.s.cash<16);
 const state=w.pack();
 assert.match(w.put(make('guest',31,17),room),/宿代/);
 assert.equal(w.pack(),state);
 audit(w);
});

test('遠い川辺の同じ椅子を、荷物の移動と小道で使えるようにする',()=>{
 const w=Camp.fresh(),b=w.b;
 place(w,'lamp',18,18,b.find('lamp'));
 const chair=place(w,'chair',17,21);
 place(w,'table',17,22);place(w,'flower',17,20);
 assert.match(w.info(chair),/遠すぎ/);
 place(w,'barrel',18,19,b.obj(key(19,21)));
 place(w,'crate',21,18,b.obj(key(20,21)));
 for(let i=18;i<=22;i++)place(w,'path',i,21);
 assert.match(w.info(chair),/川辺/);
 until(w,()=>w.s.theo.meals===1);
 assert.equal(w.s.theo.lastSeat,chair.id);
 assert.equal(w.s.theo.favorite,'川辺');
 assert.equal(w.s.total.food,8);
});

test('立ち寄り回数だけで相談は発生しない。食事なしで二泊した場合は宿泊を語る',()=>{
 const w=Camp.fresh();
 assert.equal(w.remove(w.b.find('log')),'');
 until(w,()=>w.s.theo.visits===2,160);
 assert.equal(w.s.advice,null);
 for(const i of [28,31])place(w,'guest',i,25);
 place(w,'guest',28,18);
 until(w,()=>w.s.advice,450);
 assert.equal(w.s.theo.meals,0);
 assert.equal(w.s.theo.stays,2);
 assert.match(w.s.advice.first,/夜/);
 assert.doesNotMatch(w.s.advice.first,/スープ/);
});

test('銀貨を使い切っても無料の丸太で営業を再開できる',()=>{
 const w=Camp.fresh();
 assert.equal(w.remove(w.b.find('log')),'');
 for(const i of [28,31])place(w,'guest',i,25);
 place(w,'guest',28,18);
 assert.equal(w.s.cash,0);
 assert.ok(w.put(make('chair',26,22)));
 place(w,'log',26,22);
 until(w,()=>w.s.theo.meals===1);
 assert.equal(w.s.cash,5);
});
