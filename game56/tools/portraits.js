/* 勝ったときに描かれる見立て絵が、打ち方でどう分かれるか。 node tools/portraits.js [回数] */
const fs = require('fs'), path = require('path'), R = require('../js/rules.js'), { bots } = require('./sim.js'); const N = +process.argv[2] || 300;
const src = fs.readFileSync(path.join(__dirname, '../js/main.js'), 'utf8'), i = src.indexOf('function faceOf(s)'), j = src.indexOf('const portrait =', i);
const faceOf = new Function('R', src.slice(i, j) + '; return faceOf;')(R), NM = { 3: '逃げ足うさぎ', 4: 'ほら吹き狐', 5: '退かずの鹿', 6: '月夜の狼', 7: '眠り熊', 8: '正直な虎', 9: '霧がくれの竜' };
for (const k of ['casual', 'schemer', 'honest', 'alwaysShow', 'alwaysHide']) for (const opp of ['toro', 'osumi', 'tetsu']) {
  const T = {}; let w = 0;
  for (let n = 0; n < N; n++) {
    const s = R.newMatch(opp, (n * 7919 + 13) | 0), b = bots[k]; s.fast = true;
    while (s.phase !== 'over') { R.startAct(s); R.pick(s, b.pick(s)); while (s.phase === 'player' || s.phase === 'opp') s.phase === 'player' ? R.playerAct(s, b.act(s, R.legal(s))) : R.oppAct(s); if (s.phase === 'choose') R.choose(s, b.show(s)); R.learn(s); }
    if (s.won) { w++; const f = faceOf(s); T[f] = (T[f] || 0) + 1; }
  }
  console.log(k.padEnd(11), opp.padEnd(6), Object.keys(T).sort((a, b) => T[b] - T[a]).map(f => `${NM[f]} ${(T[f] / w * 100).toFixed(0)}%`).join('  '));
}
