/* 開発用。node beyond6/tools/check.js で再検証する。出力には攻略情報を含む。 */
'use strict';
const assert = require('node:assert/strict');
const R = require('../rules.js');
const levels = require('../levels.js');
const {search} = require('./search.js');

function board(cat, enemies, walls = [], limit = 4) {
  return R.start({cat, enemies, walls, limit});
}

function checkBoard(s) {
  const used = new Set(s.walls);
  s.units.forEach((u, i) => {
    assert.equal(u.id, i);
    assert(u.hp >= 0 && u.hp <= u.max);
    if (!u.hp) return;
    assert(u.p >= 0 && u.p < 25 && !used.has(u.p), '駒の位置が盤外・壁・重複');
    used.add(u.p);
    assert.equal(R.at(s, u.p), u);
  });
}

// 記録ありとなしを照合。各演出の直前の盤面から予告を引き直して順番と命中先を確かめる。
let checks = 0;
function checkTurn(s, source, d) {
  const before = structuredClone(s);
  checkBoard(s);
  const action = R.moves(s).find(m => m.source === source && m.d === d);
  assert(action, '非合法手');
  const result = R.play(s, source, d);
  const {events, s: next} = result;
  assert.deepEqual(R.preview(s,action),events[0].after,'怪盗の操作直後の予告と実行');
  assert.deepEqual(R.play(s, source, d, false), {s: next, events: []});
  let prev = s, j = 0, cross = s.cross;
  for (const {id} of s.units) {
    if (prev.out) break;
    if (!prev.units[id].hp || (id && id === source)) continue;
    const {after, ...actual} = events[j++];
    assert.deepEqual(actual, id ? R.forecast(prev, id) : action);
    checkBoard(after);
    for (const h of actual.hits) {
      assert.equal(after.units[h.id].hp, prev.units[h.id].hp - h.damage);
      if (id && h.id === R.king(s).id) cross += h.damage;
    }
    assert.equal(after.cross, cross);
    prev = after;
  }
  assert.equal(j, events.length);
  assert.deepEqual(s, before, '一手戻し用の元盤面が変更された');
  assert.deepEqual(next, {...prev, turn: s.turn + 1, left: s.left - 1,
    stolen: source || -1, out: prev.out || (s.left === 1 ? 'time' : '')});
  if (next.out) assert.deepEqual(R.moves(next), []);
  checks++;
  return result;
}

// 実際の階の配置と独立した回帰用の局面。
for (let p = 0; p < 25; p++) {
  const x = p % 5, y = Math.floor(p / 5);
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy], d) => {
    const a = x + dx, b = y + dy;
    assert.equal(R.step(p, d), a < 0 || a > 4 || b < 0 || b > 4 ? -1 : a + b * 5);
  });
}
{
  const s = board(12, [['push',17,'0'], ['gun',4,'2'], ['king',13,'',2]]);
  assert.deepEqual(R.forecast(s, 2).cells, [9,14,19,24]);
  const a = checkTurn(s, 1, 1);
  assert.deepEqual(a.events.map(e => e.actor), [0,2]);
  assert.deepEqual(a.events[0].hits, [{id:3,p:13,to:14,damage:1}]);
  assert.deepEqual(a.events[1].cells, [9,14]);
  assert.deepEqual([a.s.out, a.s.cross, a.s.units[0].hp], ['win',1,2]);
  const b = checkTurn(s, 2, 1);
  assert.deepEqual(b.events.map(e => e.actor), [0,1,3]);
  assert.deepEqual([b.s.units[0].p, b.s.units[0].hp, R.king(b.s).hp], [7,1,1]);
  assert(checkTurn(s, 0, 0).events.every(e => !e.hits.length));
}
{
  // 右の射手が撃つ前に、左の射手が盾兵を倒す。弾は空いたマスを通る。
  const s = board(12, [['gun',10,'1'], ['push',11,'1'], ['gun',14,'3'], ['king',24]]);
  const {events} = checkTurn(s, 0, 0);
  assert.deepEqual(events.map(e => e.actor), [0,1,3,4]);
  assert.deepEqual(events[2].cells, [13,12,11,10]);
  assert.equal(events[2].hits[0].id, 1);
}
{
  const s = board(12, [['gun',10,'1'], ['king',14]], [7,11,13]);
  assert.deepEqual(R.forecast(s, 1).cells, []);
  assert.deepEqual(R.moves(s).map(m => [m.source,m.d]), [[0,2],[1,2],[2,4]]);
  assert.throws(() => R.play(s, 0, 3));
  assert.throws(() => R.play(s, 1, 1));
  assert.throws(() => R.play(board(12, [['king',13]]), 0, 1));
  // 突きの押し出し先が盤外、壁、別の駒ならダメージだけ発生。
  for (const fixture of [
    board(13, [['push',0,'1'], ['king',14,'',3]]),
    board(12, [['push',0,'1'], ['king',13,'',3]], [14]),
    board(12, [['push',0,'1'], ['king',13,'',3], ['gun',14,'0']])
  ]) {
    const first = checkTurn(fixture, 1, 1).events[0].after;
    assert.deepEqual([R.king(first).hp, R.king(first).p], [2, R.king(fixture).p]);
  }
}
{
  // 空撃ちで止めても方角は進む。同じ兵は次の一手だけ盗めない。
  const s = board(12, [['gun',10,'10'], ['king',24]]);
  const a = checkTurn(s, 1, 0).s;
  assert.equal(a.units[0].hp, 2);
  assert.equal(R.forecast(a, 1).d, 0);
  assert.throws(() => R.play(a, 1, 0));
  const b = checkTurn(a, 0, 0).s;
  assert(R.moves(b).some(m => m.source === 1));
  assert.equal(R.forecast(b, 1).d, 1);
}
{
  // 砲兵を入れ替えると銃口の位置だけが変わる。敵の入れ替えも両者が動く。
  const s = board(12, [['swap',22,'0'], ['gun',14,'3'], ['king',10,'',2]]);
  const a = checkTurn(s, 1, 1);
  assert.deepEqual(a.s.units.map(u => u.p), [14,22,12,10]);
  assert.deepEqual([a.events[1].from, a.events[1].d, a.s.cross], [12,3,1]);
  assert.deepEqual(checkTurn(s, 2, 0).s.units.map(u => u.p), [22,12,14,10]);
}
{
  const s = board(22, [['hook',20,'1'], ['gun',15,'1'], ['king',2,'',3]]);
  const a = checkTurn(s, 1, 0);
  assert.deepEqual(a.events[0].hits, [{id:3,p:2,to:17,damage:0}]);
  assert.deepEqual([R.king(a.s).hp, a.s.cross, a.s.units[0].hp], [2,1,1]);
  assert.equal(checkTurn(s, 2, 0).s.units[0].p, 21);
  const wall = board(22, [['hook',20,'1'], ['king',2]], [12]);
  assert.deepEqual(checkTurn(wall, 1, 0).events[0].cells, [17]);
}
{
  const s = board(12, [['push',7,'2'], ['hook',13,'3'], ['gun',17,'0'], ['swap',11,'1'], ['king',24]]);
  const {s: next, events} = checkTurn(s, 5, 4);
  assert.equal(events.length, 1);
  assert.deepEqual(next.units.map(u => u.hp), [2,0,0,0,0,1]);
  assert(R.moves(next).every(m => m.source === 0));
}
{
  // 最後の一手の撃破は手数切れより優先。決着後の敵は動かない。
  const win = checkTurn(board(12, [['gun',10,'1'], ['king',13]], [], 1), 2, 4);
  assert.deepEqual([win.s.out, win.events.length, win.s.units[0].hp], ['win',1,2]);
  const lose = checkTurn(board(12, [['gun',10,'1'], ['gun',14,'3'], ['gun',4,'2'], ['king',24]], [], 1), 4, 4);
  assert.deepEqual([lose.s.out, lose.events.length, lose.s.units[0].hp], ['ko',3,0]);
  const time = checkTurn(board(12, [['king',24]], [], 1), 0, 0).s;
  assert.equal(time.out, 'time');
  assert.throws(() => R.play(time, 0, 1));
}
console.log('局面別の確認', checks, '手、盤端100方向を通過');

// 最短解の発見後も上限まで進め、失敗に向かう途中でも手を選べることを調べる。
// 各手数内で生存駒の位置・体力・直前の盗み元が一致すれば合法手は同じ。
function checkReachable(initial) {
  let states = [initial], count = 0;
  while (states.length) {
    const pool = new Map();
    for (const s of states) {
      checkBoard(s);
      count++;
      const all = R.moves(s);
      assert(all.length, '未決着で合法手がない ' + JSON.stringify(s));
      if (s.left === 1) continue;
      for (const m of all) {
        const next = R.play(s, m.source, m.d, false).s;
        if (next.out) continue;
        const key = next.units.map(u => u.hp ? u.p + u.hp * 26 : 0).concat(next.stolen).join('.');
        pool.set(key, next);
      }
    }
    states = [...pool.values()];
  }
  return count;
}

const paths = [];
for (const [i, l] of levels.entries()) {
  const initial = R.start(l);
  for (const m of R.moves(initial)) checkTurn(initial, m.source, m.d);
  const {fast} = search(l);
  assert(fast, (i + 1) + '階で解が見つからない');
  let s = initial;
  for (let k = 0; k < fast.path.length; k += 2) s = checkTurn(s, +fast.path[k], +fast.path[k + 1]).s;
  assert.deepEqual([s.out, s.turn, s.cross, s.units[0].hp], ['win',fast.steps,fast.ff,fast.hp]);
  assert.deepEqual(initial, R.start(l));
  paths.push({階:i + 1, 名称:l.name, 最短手数:s.turn, 上限:l.limit, 同士討ち:s.cross,
    残り体力:s.units[0].hp, 未決着盤面:checkReachable(initial)});
}
console.table(paths);
console.log('初手全候補・探索解の再生を含む確認合計', checks, '手');
console.log('未決着盤面', paths.reduce((sum, p) => sum + p.未決着盤面, 0), '件に行動不能なし');

// 各方針は同じ合法手一覧と今の予告から判断する。探索結果も次のターンの敵の行動も見ない。
// 次手は、敵を動かさずに隊長へ直接ダメージを与えられる技の数だけ数える。
const strikes = s => R.moves(s).filter(m => direct(s, m)).length;
const direct = (s, m) => m.hits.some(h => h.id === R.king(s).id && h.damage);
const priorities = {
  砲撃: a => [a.m.kind === 'gun', a.direct],
  防御: a => [a.hp, a.intercept],
  直撃: a => [a.direct],
  同士討ち: a => [a.cross],
  布石: a => [a.m.kind === 'cat' && (a.cross > 0 || a.reach > a.current)]
};
function decide(s, rank) {
  const current = strikes(s);
  const options = R.moves(s).map(m => {
    const next = R.play(s, m.source, m.d, false).s;
    const a = {
      m, next, current, reach: strikes(next), hp: next.units[0].hp,
      direct: direct(s, m), cross: next.cross - s.cross,
      intercept: m.source && R.forecast(s, m.source).hits.some(h => !h.id && h.damage)
    };
    a.rank = [...rank(a), next.out === 'win', -R.king(next).hp, a.hp, a.reach];
    return a;
  });
  options.sort((a, b) => {
    for (let i = 0; i < a.rank.length; i++) {
      const delta = b.rank[i] - a.rank[i];
      if (delta) return delta;
    }
    return 0; // 最後は初期配置、上右下左の順。
  });
  return options[0];
}
const summary = [];
for (const [name, rank] of Object.entries(priorities)) {
  const t = {方針:name, 勝利:0, 敗北:0, 手切れ:0, 砲撃:0, 移動:0, 直撃:0, 同士討ち:0, 被弾:0, 突破階:[]};
  for (const [i, l] of levels.entries()) {
    let s = R.start(l);
    while (!s.out) {
      const a = decide(s, rank);
      assert(a, (i + 1) + '階で行動不能');
      if (a.m.kind === 'gun') t.砲撃++;
      if (a.m.kind === 'cat') t.移動++;
      if (a.direct) t.直撃++;
      s = a.next;
    }
    if (s.out === 'win') { t.勝利++; t.突破階.push(i + 1); }
    else if (s.out === 'ko') t.敗北++;
    else t.手切れ++;
    t.同士討ち += s.cross;
    t.被弾 += 2 - s.units[0].hp;
  }
  t.突破階 = t.突破階.join(',');
  summary.push(t);
}
console.table(summary);
