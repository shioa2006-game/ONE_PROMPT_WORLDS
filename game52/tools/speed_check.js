// 全部出した背骨を、節の頭から／一つ前の節から転がしたとき、各所を何 px/秒で通るか
const HO = require('./load.js'), T = HO.T, U = HO.U;
function run(k, lit, from, pals) {
  const s = new HO.Sim(), g = s.g;
  s.palSt[0] = 2; if (pals) s.palSt[3] = 2;
  s.looseSt.fill(2); s.rockSt = s.rockSt.map((v, i) => g.rocks[i].rail ? 0 : v); s.crySt.fill(0); s.blaSt.fill(0);
  for (let j = 0; j < 6; j++) if (j < k) s.wake(j);
  g.secs.forEach((S, j) => S.bones.forEach((b) => { s.bst[j][b.i] = 0; if (b.counted) s.expose(j, b.i); if (lit && j <= k) s.bst[j][b.i] = 2; else if (j < k) s.bst[j][b.i] = 2; }));
  s.ev.length = 0;
  s.goHead(from);
  const at = {}; let max = 0, n = 0, t = 0;
  for (; t < 120 * 40; t++) {
    const a = HO.noInput(); a.roll = t === 30 ? 1 : 0;
    const cur = Math.min(5, s.here()); const d = g.secs[cur < k ? from : k].dir; if (d > 0) a.right = 1; else a.left = 1;
    s.step(a);
    for (const e of s.ev) if (e.t === 'note' && e.sec === k) { if (at[e.k] === undefined) at[e.k] = Math.round(e.v); n++; }
    s.ev.length = 0; max = Math.max(max, s.p.spd);
    if (s.awake[k] || (s.p.spd < 10 && t > 200)) break;
  }
  const c = g.secs[k].count;
  const rk = g.rocks.filter((r) => r.rail && r.sec === k).map((r) => { let bi = null, bd = 1e9; for (const b of g.secs[k].bones) if (b.counted) { const q = U.hyp(b.x - r.x, b.y - r.y); if (q < bd) { bd = q; bi = b; } } return `岩k${bi.k}:${at[bi.k - 1]}`; });
  const row = []; for (let i = 0; i < c; i += 3) row.push(at[i] || '-');
  console.log(`節${k} ${lit ? '灯済' : '初回'} 発${from} ${(t / 120).toFixed(1)}s max${max | 0} 触れた骨${Object.keys(at).length}/${c}`, rk.join(' '), row.join(' '));
}
for (let k = 0; k < 6; k++) { run(k, false, k); run(k, true, k); if (k) run(k, false, k - 1); }
