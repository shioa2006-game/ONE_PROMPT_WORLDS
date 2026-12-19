// 各階の最短解（無傷を優先）を JSON で出力する（ブラウザでの通し確認用。ネタバレ）
//   node tools/solutions.js > solutions.json
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
const FLOORS = require(path.join(__dirname, '..', 'js', 'floors.js'));
const { bfs, pathLabels } = require('./solve.js');

const out = {};
for (const f of FLOORS) {
  const S0 = R.createState(f);
  const res = bfs(S0, (f.par || 3) + 2, {});
  if (!res.depth) { out[f.id] = null; continue; }
  // 最短の中で被弾の少ないもの
  let best = res.wins[0];
  for (const w of res.wins) if (w.S.st.dmg < best.S.st.dmg) best = w;
  out[f.id] = { turns: res.depth, dmg: best.S.st.dmg, acts: best.path, label: pathLabels(S0, best.path) };
}
console.log(JSON.stringify(out, null, 1));
