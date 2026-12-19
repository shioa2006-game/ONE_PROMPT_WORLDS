// 各階で、それぞれの妙技が最短何手で達成できるかを調べる（設計補助。ネタバレ出力）
//   node tools/tricks.js [id...]
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
const FLOORS = require(path.join(__dirname, '..', 'js', 'floors.js'));
const { bfs, pathLabels } = require('./solve.js');

const ids = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
for (const f of FLOORS) {
  if (ids.length && !ids.includes(f.id)) continue;
  const S0 = R.createState(f);
  const base = bfs(S0, (f.par || 3) + 3, {});
  const out = [];
  for (const name of Object.keys(R.TRICKS)) {
    const T = R.TRICKS[name];
    const r = bfs(S0, (f.par || 3) + 3, { pred: T.test, cap: 1.5e6 });
    out.push(name + ':' + (r.depth || (r.capped ? 'cap' : '-')) + (r.depth ? '(' + r.wins.length + ')' : ''));
    if (name === f.trick && r.depth) out.push('  ← 採用 例: ' + pathLabels(S0, r.wins[0].path));
  }
  console.log(`F${f.id} best=${base.depth} [${f.trick}]  ` + out.join('  '));
}
