/* 比較元のフォルダーを指定し、両作品で最短解と各行動の結果を照合する。 */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');

function load(dir) {
  return {
    levels: require(path.join(dir, 'levels.js')),
    rules: require(path.join(dir, 'rules.js')),
    search: require(path.join(dir, 'tools', 'search.js')).search
  };
}

if (!process.argv[2]) throw Error('引数に比較元のゲームのフォルダーを指定してください');
const original = load(path.resolve(process.argv[2]));
const port = load(path.resolve(__dirname, '..'));
// 追加面を挟んでも旧12面の相対順、配置、HP、行動方向、上限を原型と照合する。
const ids = original.levels.map((_, i) => 'O' + String(i + 1).padStart(2, '0'));
assert.equal(ids.length, 12);
const old = port.levels.filter(l => l.id.startsWith('O'));
assert.deepEqual(old.map(l => l.id), ids);
// v0.3.1 の game.js にあった金の印の目標は盤面の比較とは別に確認。
assert.deepEqual(old.map(l => l.par), [1,2,2,4,3,5,1,4,4,6,5,5]);
const layout = ({id, chapter, bgm, name, par, tip, note, scene, ...data}) => data;
assert.deepEqual(old.map(layout), original.levels.map(layout));

let turns = 0, events = 0;
for (const [i, level] of original.levels.entries()) {
  const other = old[i];
  const solution = original.search(level).fast;
  assert(solution, (i + 1) + '面に解がない');
  assert.deepEqual(port.search(other).fast, solution);
  let a = original.rules.start(level), b = port.rules.start(other);
  assert.deepEqual(b, a);
  for (let j = 0; j < solution.path.length; j += 2) {
    const source = +solution.path[j], d = +solution.path[j + 1];
    assert.deepEqual(port.rules.moves(b), original.rules.moves(a));
    const before = original.rules.play(a, source, d);
    const after = port.rules.play(b, source, d);
    assert.deepEqual(after, before);
    a = before.s;
    b = after.s;
    turns++;
    events += after.events.length;
  }
  assert.equal(b.out, 'win');
  assert.equal(b.turn, solution.steps);
  console.log(other.id, other.name, '最短', b.turn, '同士討ち', b.cross, '残り体力', b.units[0].hp);
}
assert.deepEqual([turns,events], [42,152]);
console.log('旧12面一致', turns, '手、行動記録', events, '件');

// 途中の寄り道、手数切れ、同士討ち回数が異なる局面も含めて照合する。
// 初期状態は上で比較済み。両方の出力が一致したら次の入力は一方だけを保持する。
if (process.argv.includes('--all')) {
  let states = 0, choices = 0, actions = 0;
  for (const level of original.levels) {
    let layer = [original.rules.start(level)];
    while (layer.length) {
      const next = new Map();
      for (const s of layer) {
        states++;
        const moves = original.rules.moves(s);
        assert.deepEqual(port.rules.moves(s), moves);
        for (const m of moves) {
          const result = original.rules.play(s, m.source, m.d);
          assert.deepEqual(port.rules.play(s, m.source, m.d), result);
          choices++;
          actions += result.events.length;
          if (!result.s.out) next.set(JSON.stringify(result.s), result.s);
        }
      }
      layer = Array.from(next.values());
    }
  }
  assert.deepEqual([states,choices,actions], [19182,180233,724037]);
  console.log('旧12面の全状態で一致', states, '局面、', choices, '手、行動記録', actions, '件');
}
