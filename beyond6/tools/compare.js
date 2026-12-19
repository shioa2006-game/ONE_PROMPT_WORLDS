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
assert.equal(port.levels.length, 12);
assert.deepEqual(port.levels, original.levels);

let turns = 0, events = 0;
for (const [i, level] of original.levels.entries()) {
  const other = port.levels[i];
  const solution = original.search(level).fast;
  assert(solution, (i + 1) + '階に解がない');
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
  console.log(i + 1, level.name, '最短', b.turn, '同士討ち', b.cross, '残り体力', b.units[0].hp);
}
console.log('一致', turns, '手、行動記録', events, '件');
