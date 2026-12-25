/* 画面の「見込み○割」が、実際の行動とどれくらい合うか。casual と schemer の打ち方で集める */
const R = require('../js/rules.js'), { bots } = require('./sim.js'); const N = +process.argv[2] || 500;
for (const opp of R.ORDER) {
  const F = {}, Q = {}; const add = (T, k, hit) => { k = Math.round(k * 10); T[k] = T[k] || [0, 0]; T[k][0]++; if (hit) T[k][1]++; };
  for (let i = 0; i < N; i++) for (const b of [bots.casual, bots.schemer]) {
    const s = R.newMatch(opp, (Math.random() * 2 ** 31) | 0); s.fast = true;
    while (s.phase !== 'over') {
      R.startAct(s); const f = R.predictFold(s.pub), q = R.predictPush(s.pub, true); R.pick(s, b.pick(s));
      while (s.phase === 'player' || s.phase === 'opp') { if (s.phase === 'player') R.playerAct(s, b.act(s, R.legal(s))); else { const face = s.pub.put.o < s.pub.lv, lv = s.pub.lv, quiet = s.pub.stayed.p && !face, a = R.oppAct(s); if (face && lv === 1) add(F, f, a === 'fold'); if (quiet) add(Q, q, a === 'raise'); } }
      if (s.phase === 'choose') R.choose(s, b.show(s)); R.learn(s);
    }
  }
  const show = T => Object.keys(T).sort((a, b) => a - b).filter(k => T[k][0] >= 25).map(k => `${k}割→${(T[k][1] / T[k][0] * 10).toFixed(1)}`).join('  ');
  console.log(opp, '降りる', show(F), '| 寄せる', show(Q));
}
