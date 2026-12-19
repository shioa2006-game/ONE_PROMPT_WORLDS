// 実行は node game48/tools/check.cjs。描画・永続化API・音声を含まない規則の検査。
'use strict';
const assert = require('node:assert/strict');
const W = require('../js/world.js');
let count = 0;
function test(label, body) {
  body();
  console.log('確認済み  ' + label);
  count++;
}
function reload(s) {
  const restored = JSON.parse(JSON.stringify(s));
  assert.deepEqual(restored,s);
  return restored;
}
function travel(party = [1,2,3]) {
  const s = W.fresh();
  assert.ok(W.depart(s,party));
  return s;
}
function walk(s,...cells) {
  let result;
  for (const p of cells) {
    result = W.step(s,p);
    assert.ok(result,'進めないマス ' + p + '（' + s.phase + '）');
  }
  return result;
}
function plantAll(s) {
  assert.equal(s.phase,'plant');
  const first = W.page(s)*W.plots;
  const used = new Set(s.trees.map(t=>t.slot));
  let slot = first;
  for (const id of s.run.party) {
    while (used.has(slot)) slot++;
    assert.ok(slot<first+W.plots,'植樹の空き不足、第'+s.trip+'回');
    assert.ok(W.place(s,id,slot++));
  }
  assert.ok(W.bloom(s));
  assert.equal(s.phase,'birth');
}
// 個別の境界条件は、対象の隣に配置し、水と所持能力を指定して調べる。
function near(p,genes,water=3) {
  const s=travel([1,2,3]);
  s.people[0].genes=genes;
  s.run.p=W.around[p][0];
  s.run.water=water;
  return s;
}
const home = W.home;
const firstSong = W.ruins.find(r=>!r.need.length).p;
const east = home+1;
const terrain = kind=>W.map.find(c=>c.kind===kind).p;

test('六角地図の寸法・相互隣接・遺跡と目標の整合性',()=>{
  assert.equal(W.map.length,W.W*W.H);
  assert.equal(W.map[home].kind,'home');
  assert.equal(W.map[W.spring].kind,'spring');
  assert.ok(W.ruins.length>=W.goal);
  assert.equal(W.map.filter(c=>c.kind==='ruin').length,W.ruins.length);
  for (const {p,kind,ruin} of W.map) {
    assert.equal(W.index(...W.xy(p)),p);
    assert.equal(!!ruin,kind==='ruin');
    assert.ok(W.tileName(p));
    const adj = W.around[p];
    assert.ok(adj.length>=2 && adj.length<=6);
    assert.equal(new Set(adj).size,adj.length);
    for (const q of adj) {
      assert.notEqual(q,p);
      assert.ok(W.around[q].includes(p));
      assert.equal(W.edge(q,p),W.edge(p,q));
    }
  }
});

test('三人限定・重複や未知IDの拒否・不正な移動の抑止',()=>{
  const s = W.fresh();
  const saved = reload(s);
  for (const party of [[],[1],[1,2],[1,2,3,4],[1,1,2],[1,2,99]]) {
    assert.equal(W.depart(s,party),false);
    assert.deepEqual(s,saved);
  }
  const selected=[1,2,3];
  assert.ok(W.depart(s,selected));
  selected[0]=4;
  assert.deepEqual(s.run.party,[1,2,3]);
  const before = reload(s);
  assert.equal(W.depart(s,[4,5,6]),false);
  for (const bad of [home,W.spring,-1,W.map.length]) assert.equal(W.step(s,bad),null);
  assert.deepEqual(s,before);
  assert.deepEqual(W.path(s,home,W.spring),[]);
  assert.deepEqual(W.path(s,home,firstSong),[]);
});

test('初旅から第二世代の出発まで。道・しずく・雨音・家系の保存と復元',()=>{
  let s=travel();
  const seen=s.seen.length;
  assert.equal(walk(s,east).pick,1);
  assert.equal(s.run.water,7);
  s=reload(s);
  walk(s,47,firstSong);
  assert.ok(s.seen.length>seen);
  assert.equal(s.phase,'song');
  s=reload(s);
  W.listen(s,true);
  assert.equal(s.run.song,firstSong);
  assert.equal(s.run.bag,3);
  W.listen(s,true);
  assert.equal(s.run.bag,3);
  const route=W.path(s,firstSong,home);
  assert.deepEqual(route,[47,east,home]);
  const predicted=W.predict(s,route);
  walk(s,...route);
  assert.equal(s.run.water,predicted.water);
  assert.equal(s.bank,3);
  assert.deepEqual(s.tuned,[firstSong]);
  assert.deepEqual(s.looted,[east]);
  assert.equal(s.logs[0].steps,6);
  assert.equal(s.edges.length,3);
  assert.equal(s.phase,'plant');
  assert.equal(W.bloom(s),false);
  for (const bad of [-1,1.5,W.plots]) assert.equal(W.place(s,1,bad),false);
  assert.equal(W.place(s,4,0),false);
  assert.ok(W.place(s,1,1));
  assert.equal(W.place(s,2,1),false);
  assert.ok(W.place(s,2,0));
  s=reload(s);
  assert.ok(W.place(s,3,2));
  assert.deepEqual(W.matches(s,s.plots[0]),[{id:2,h:1},{id:3,h:2}]);
  s.plots[0].choice=1;
  s=reload(s);
  const preview=W.preview(s,1);
  assert.deepEqual(preview,{genes:[0,2],parents:[1,3],face:s.people[2].face});
  assert.ok(W.place(s,2,8));
  assert.deepEqual(W.preview(s,1),preview,'隣接のまま第三者を移しても相手を維持');
  assert.ok(W.bloom(s));
  assert.equal(W.bloom(s),false);
  s=reload(s);
  const heir=W.kid(s,s.born[0]);
  for (const key of ['genes','parents','face']) assert.deepEqual(heir[key],preview[key]);
  assert.equal(heir.gen,2);
  assert.equal(s.trees.length,3);
  assert.ok(s.people.slice(0,3).every(k=>k.memory));
  assert.ok(W.kid(s,1).memory.includes(W.map[firstSong].ruin.name));
  W.next(s);
  assert.equal(s.trip,2);
  assert.equal(W.depart(s,[1,2,3]),false);
  assert.ok(W.depart(s,s.born));
  assert.equal(walk(s,east).pick,0);
  const path=W.path(s,east,firstSong);
  assert.deepEqual(path,[47,firstSong]);
  const projected=W.predict(s,path);
  const passed=walk(s,...path);
  assert.equal(passed.heal,2);
  assert.equal(s.run.water,projected.water);
  assert.equal(s.phase,'walk');
  assert.equal(s.run.song,null);
});

test('地形6種に対応する能力の有無、開通後の通行、遺跡の必要能力',()=>{
  for (let i=0;i<6;i++) {
    const p=terrain(i);
    const others=W.fresh().roster.filter(id=>id!==i+1).slice(0,3);
    const s=travel(others);
    s.run.p=W.around[p][0];
    const saved=reload(s);
    assert.ok(W.gate(s,p).includes(W.genes[i]));
    assert.equal(W.step(s,p),null);
    assert.deepEqual(s,saved);
    const t=near(p,[i]);
    assert.equal(W.gate(t,p),'');
    const result=walk(t,p);
    assert.equal(result.guide.id,1);
    assert.equal(t.run.water,2);
    assert.equal(W.gate(t,p,others.filter(id=>id!==1)),'');
    assert.equal(t.people[0].priority,2);
  }
  for (const ruin of W.ruins) {
    const ids=ruin.need.map(i=>i+1);
    const s=W.fresh();
    assert.deepEqual(W.need(s,ruin.p,ids),[]);
    assert.deepEqual(W.need(s,ruin.p,[]),ruin.need.map(i=>W.genes[i]));
  }
});

test('特別な花合わせの全順序と、門・初回の難所・水場・歌の回復',()=>{
  const arch=terrain('arch'), well=terrain('well');
  for (let i=0;i<6;i++) for (let j=0;j<6;j++) {
    const pair=[i,j].sort((a,b)=>a-b).join('');
    const which=['01','23','45'].indexOf(pair);
    assert.equal(W.combo({genes:[i,j]}),W.combos[which]??null);
    const s=near(arch,[i,j]);
    assert.equal(!!W.gate(s,arch),which<0);
    if (which>=0) assert.equal(walk(s,arch).guide.id,1);
  }
  const s=near(terrain(0),[0,1]);
  assert.equal(walk(s,terrain(0)).heal,2);
  s.run.p=W.around[terrain(1)][0];
  assert.equal(walk(s,terrain(1)).heal,0);
  for (const [g,amount] of [[[2],3],[[2,3],5]]) {
    const t=near(well,g,1);
    assert.equal(walk(t,well).heal,amount);
    assert.equal(t.run.water,amount);
    assert.equal(W.refill(t,well),0);
  }
  const full=near(well,[2,3],8);
  assert.equal(walk(full,well).heal,1);
  assert.equal(full.run.water,full.run.max);
  for (const take of [false,true]) {
    const t=near(firstSong,[4,5],1);
    walk(t,firstSong);
    assert.equal(t.phase,'song');
    W.listen(t,take);
    assert.equal(t.run.water,take?3:0);
    assert.equal(t.phase,take?'walk':'root');
    assert.equal(t.run.song,take?firstSong:null);
  }
});

test('水が尽きる直前の移動予測、丘への到着と袋の容量上限',()=>{
  const s=travel();
  assert.deepEqual(W.predict(s,[east,east+1,east]),{water:5,stopped:3});
  s.run.water=1;
  assert.deepEqual(W.predict(s,[east,east+1]),{water:0,stopped:1});
  s.run.water=2;
  walk(s,east,home);
  assert.equal(s.run.water,0);
  assert.equal(s.phase,'plant');
  for (const [bank,max] of [[0,8],[3,8],[4,9],[31,15],[32,16],[50,16]]) {
    assert.equal(W.capacity({...s,bank}),max);
  }
});

test('一人が根付いて二人帰還、翌旅の木陰と仲間の記憶',()=>{
  let s=travel();
  s.run.water=1;
  walk(s,east);
  assert.equal(s.phase,'root');
  s=reload(s);
  assert.equal(W.step(s,home),null);
  W.root(s,4);
  assert.equal(s.wild.length,0);
  W.root(s,1);
  assert.equal(s.run.water,4);
  assert.deepEqual(s.run.party,[2,3]);
  assert.equal(W.refill(s,east),0);
  walk(s,home);
  assert.equal(s.bank,1);
  assert.deepEqual(s.logs[0].back,[2,3]);
  plantAll(s);
  s=reload(s);
  assert.equal(s.trees.length,2);
  assert.equal(s.wild.length,1);
  assert.ok(W.kid(s,1).rest);
  assert.equal(s.roster.length,6);
  assert.deepEqual(W.kid(s,s.born[0]).genes,[0]);
  W.next(s);
  W.depart(s,s.born);
  s.run.water=3;
  const shade=walk(s,east);
  assert.equal(shade.shade.id,1);
  assert.equal(shade.heal,2);
  assert.equal(W.refill(s,east),0);
  assert.ok(W.members(s).every(k=>k.memory.includes(W.kid(s,1).name)));
  assert.equal(walk(s,east+1,east).heal,0);
});

test('全員が荒野に根付く場合の未納品、予備の種と次の出発',()=>{
  let s=travel();
  walk(s,east,47,firstSong);
  W.listen(s,true);
  walk(s,47,east);
  for (const id of [1,2,3]) {
    while (s.phase==='walk') walk(s,s.run.p===east?east+1:east);
    assert.equal(s.phase,'root');
    W.root(s,id);
    s=reload(s);
  }
  assert.equal(s.bank,0);
  assert.equal(s.logs[0].bag,0);
  assert.equal(s.logs[0].song,null);
  assert.equal(s.looted.length,0);
  assert.equal(s.tuned.length,0);
  assert.equal(s.wild.length,3);
  plantAll(s);
  assert.equal(s.trees.length,0);
  assert.deepEqual(W.members(s,s.born).map(k=>k.parents),[[],[],[]]);
  W.next(s);
  assert.deepEqual(W.members(s,s.roster).map(k=>k.genes[0]).sort(),[0,1,2,3,4,5]);
  assert.ok(W.depart(s,s.born));
  assert.equal(walk(s,east).pick,1);
  assert.equal(walk(s,east+1).heal,2);
});

test('植樹の上下左右・斜め・行の折返し・区画境界・過去の木との掛け合わせ',()=>{
  assert.ok(W.near(8,7)&&W.near(8,9)&&W.near(8,1)&&W.near(8,15));
  assert.ok(!W.near(8,0)&&!W.near(6,7)&&!W.near(28,35));
  const s=travel();
  walk(s,east,home);
  for (const [id,slot] of [[1,0],[2,2],[3,4]]) assert.ok(W.place(s,id,slot));
  for (const id of [1,2,3]) assert.deepEqual(W.preview(s,id).parents,[id]);
  W.bloom(s);
  W.next(s);
  W.depart(s,[4,5,6]);
  walk(s,east,home);
  assert.equal(W.place(s,4,0),false);
  W.place(s,4,1);
  const options=W.matches(s,s.plots[0]);
  assert.deepEqual(options,[{id:1,h:0},{id:2,h:1}]);
  W.place(s,4,11);
  assert.equal(s.plots.length,1);
  assert.deepEqual(W.preview(s,4).parents,[4,3]);
});

test('73旅・219本の植樹、世代数・名前・区画の重複と保存復元',()=>{
  let s=W.fresh();
  for (let n=1;n<=73;n++) {
    assert.ok(W.depart(s,n===1?[1,2,3]:s.born));
    walk(s,east,home);
    plantAll(s);
    assert.equal(s.trees.length,3*n);
    assert.equal(s.roster.length,6);
    assert.equal(new Set(s.trees.map(t=>t.slot)).size,s.trees.length);
    for (const k of W.members(s,s.born)) {
      assert.equal(k.gen,n+1);
      assert.ok(k.name && !k.name.includes('undefined'));
    }
    W.next(s);
    if (n%7===0) s=reload(s);
  }
  assert.equal(new Set(s.people.map(k=>k.name)).size,s.people.length);
  assert.equal(s.logs.length,73);
  assert.equal(s.bank,1);
});

test('源泉の進行条件・最後の一歩と同時に水が尽きる場合の結末・復元',()=>{
  for (const [n,g,expected] of [[W.goal-1,[0,1],'root'],[W.goal,[0],'root'],[W.goal,[0,2],'ending']]) {
    const s=near(W.spring,g,1);
    s.tuned=W.ruins.slice(0,n).map(r=>r.p);
    walk(s,W.spring);
    assert.equal(s.phase,expected);
    assert.equal(reload(s).phase,expected);
    assert.equal(W.step(s,W.around[W.spring][0]),null);
  }
});
console.log(count+' 項目を確認');
