/* 石ごとの飛距離・跳ね数・時間を、押し方の上手さ別に測る（何もない水面で）。
   node tools/sim_probe.js */
global.MK = {};
require('../js/math.js'); require('../js/world.js'); require('../js/sim.js');
const { Sim: S, World: W, M } = MK;

/* 押し方：none=押さない / casual=ずれが大きい人 / steady=そこそこ / sharp=上手 */
const SKILL = { none: null, casual: { sd: .13, miss: .3 }, steady: { sd: .075, miss: .08 }, sharp: { sd: .035, miss: .01 } };
function gauss(R) { return Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(M.TAU * R()); }

function fly(stone, skill, seed, opt) {
  const R = M.rng(seed), sk = SKILL[skill];
  const F = S.launch(Object.assign({ x: 0, z: 0, h: 0, power: 1, stone, st: W.newState() }, opt || {}));
  const pend = [];            // {t: 触れる予定の時刻, off: ずれ, n: 何回目}
  let lastN = -1, g = 0;
  while (F.phase !== 'end' && g++ < 12000) {
    let press = false;
    if (sk && F.phase === 'air') {
      if (F.n !== lastN) { lastN = F.n; if (R() >= sk.miss) pend.push({ n: F.n, off: gauss(R) * sk.sd }); }
      const tc = F.t + S.timeToWater(F);
      for (const p of pend) if (p.n === F.n) p.t = tc;      // 予定時刻は触れるまで見直す
      if (pend.length && F.t >= pend[0].t + pend[0].off) { press = true; pend.shift(); }
    }
    S.step(F, { steer: 0, press });
  }
  return F;
}
if (require.main === module) {
  // 空の湖にする
  for (const k of ['lands', 'rocks', 'gates', 'drops', 'lilies', 'pads', 'ices', 'reeds', 'whirls']) W[k].length = 0;
  W.outside = () => false;
  console.log('石        腕前     距離(平均/最小/最大)   跳ね  秒   ぴたり率');
  for (const s in S.STONES) for (const k in SKILL) {
    const N = k === 'none' ? 1 : 200, a = [];
    for (let i = 0; i < N; i++) a.push(fly(s, k, 1000 + i));
    const d = a.map(f => f.dist), avg = f => a.reduce((q, w) => q + f(w), 0) / N;
    console.log(s.padEnd(8), k.padEnd(8), (d.reduce((p, q) => p + q) / N).toFixed(0).padStart(5), '/', Math.min(...d).toFixed(0).padStart(4), '/', Math.max(...d).toFixed(0).padStart(4),
      '   ', avg(f => f.n).toFixed(1).padStart(5), avg(f => f.t).toFixed(1).padStart(6), (avg(f => f.perf / f.n) * 100).toFixed(0).padStart(5) + '%');
  }
}
module.exports = { fly, SKILL, gauss };
