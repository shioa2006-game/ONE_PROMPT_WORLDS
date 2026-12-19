// 下書きの階をまとめて検証：node tools/solve_drafts.js [id...]
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
const { bfs, pathLabels } = require('./solve.js');
const { ascii } = require('./gen.js');
const { run } = require('./bots.js');
const drafts = require('./drafts.js');

const ids = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const verbose = process.argv.includes('-v');
for (const f of drafts) {
  if (ids.length && !ids.includes(f.id)) continue;
  const S0 = R.createState(f);
  console.log(`===== ${f.id} (par ${f.par}${f.trick ? ' 妙技 ' + f.trick : ''})`);
  console.log(ascii(f, S0));
  const res = bfs(S0, 7, {});
  const lines = [...new Set(res.wins.map(w => pathLabels(S0, w.path) + `  [被弾${w.S.st.dmg} 討${w.S.st.ff} ${w.S.st.finishHow}]`))];
  console.log(`最短 ${res.depth} 手 / 勝ち筋 ${res.wins.length}`);
  lines.slice(0, verbose ? 30 : 8).forEach(l => console.log('   ' + l));
  const nd = bfs(S0, 8, { maxDmg: 0 });
  console.log(`無傷最短 ${nd.depth}` + (nd.depth ? ': ' + pathLabels(S0, nd.wins[0].path) : ''));
  if (f.trick) {
    const tr = bfs(S0, 8, { pred: R.TRICKS[f.trick].test });
    console.log(`妙技最短 ${tr.depth}` + (tr.depth ? ': ' + pathLabels(S0, tr.wins[0].path) : ''));
  }
  const bots = ['strong', 'defend', 'direct', 'ff', 'greedy', 'look2', 'wait'].map(p => {
    const r = run(f, p);
    return p + ':' + (r.status === 'win' ? '○' + r.turns : r.status === 'lose' ? '×' : '△');
  });
  console.log('ボット ' + bots.join(' '));
}
