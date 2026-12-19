// 地図の確認：ASCII 表示と、能力の組ごとの往復コスト
// 使い方: node tools/mapview.js
const KJ = require('./load');
const { D, E, U } = KJ;
const M = E.M;

function ascii() {
  const lines = [];
  lines.push('     ' + Array.from({ length: D.W }, (_, c) => (c % 10)).join(' '));
  for (let r = 0; r < D.H; r++) {
    let s = (r < 10 ? ' ' : '') + r + ' ' + (r & 1 ? '  ' : ' ');
    for (let c = 0; c < D.W; c++) {
      const cell = M.cells[r * D.W + c];
      let ch = cell.ch;
      const objs = cell.objs.map((i) => D.OBJECTS[i][2]);
      if (objs.includes('seed')) ch = '*';
      else if (objs.includes('tablet')) ch = ch === '.' || ch === ',' ? 'T' : ch;
      else if (objs.includes('drop') && (ch === '.' || ch === ',' || ch === 'r')) ch = 'o';
      s += ch + ' ';
    }
    lines.push(s);
  }
  return lines.join('\n');
}

function fullState() {
  const S = E.newGame(1);
  for (const c of M.cells) S.map.rev[c.id] = 1;
  return S;
}
function abOf(list) {
  const a = { tendril: 0, glow: 0, fluff: 0, root: 0, succ: 0, thorn: 0, vine: 0, firefly: 0, spring: 0 };
  for (const t of list) a[t] = 1;
  return a;
}
// 片道の最小コスト（丘から）
function outCost(S, ab) {
  const n = M.cells.length;
  const dist = new Array(n).fill(Infinity);
  dist[M.home] = 0;
  const open = [M.home];
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    const h = open.splice(bi, 1)[0];
    for (const m of E.moves(S, h, ab, true)) {
      const v = dist[h] + m.cost;
      if (v < dist[m.to]) { dist[m.to] = v; open.push(m.to); }
    }
  }
  return dist;
}

console.log(ascii());
const S = fullState();
const sets = {
  start: ['tendril', 'succ', 'root'],
  fluff: ['tendril', 'succ', 'root', 'fluff'],
  thorn: ['tendril', 'succ', 'root', 'thorn'],
  glowfl: ['tendril', 'succ', 'root', 'fluff', 'glow'],
  firefly: ['tendril', 'succ', 'root', 'fluff', 'glow', 'firefly'],
  vineTh: ['tendril', 'succ', 'root', 'thorn', 'glow', 'vine'],
  eastC: ['tendril', 'succ', 'root', 'thorn', 'spring'],
  eastG: ['tendril', 'succ', 'root', 'thorn', 'spring', 'glow'],
  all: ['tendril', 'succ', 'root', 'thorn', 'glow', 'fluff', 'vine', 'firefly', 'spring'],
};
const targets = [];
D.OBJECTS.forEach((o) => { if (o[2] === 'seed' || o[2] === 'tablet') targets.push({ name: o[2] + ':' + o[3], id: o[1] * D.W + o[0] }); });
targets.push({ name: 'SPRING', id: M.spring });
const cols = Object.keys(sets);
console.log('\n片道の水（緑なし・回復なし） / 往復の下限');
console.log('target'.padEnd(14) + cols.map((c) => c.padStart(9)).join(''));
for (const t of targets) {
  let row = t.name.padEnd(14);
  for (const c of cols) {
    const ab = abOf(sets[c]);
    const d = outCost(S, ab)[t.id];
    const need = E.needMap(S, ab, 99, {})[t.id];
    row += (d === Infinity ? '-' : d + '/' + (d + need)).padStart(9);
  }
  console.log(row);
}
// しずくの総量と地域
let total = 0; D.OBJECTS.forEach((o) => { if (o[2] === 'drop') total += o[3]; });
console.log('\nしずく総量', total);
