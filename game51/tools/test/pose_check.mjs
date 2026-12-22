// 全動作の姿勢を数値で点検：手首の折れ、腕の届かなさ、刃の床へのめり込み、足の滑り、骨盤の沈み、角の急変
import { Rig } from '../../src/pose.js'; import { ANIMS } from '../../src/anims.js'; import { vadd, qrot, vdist, qinv, qmul } from '../../src/math.js';
const only = process.argv[2], W = { luce: [0.06, 0.85], galan: [0.80, 1.50] }; let bad = 0;
for (const who of ['luce', 'galan']) for (const k in ANIMS[who]) {
  if (k === 'stance' || (only && only !== who && only !== k)) continue; const a = ANIMS[who][k], r = new Rig(who); let wr = [0, 0], wl = [0, 0], cl = [0, 0], low = [9, 0], jump = [0, 0], prev = null, sl = [0, 0], pf = null, el = [0, 0], pe = null;
  for (let f = 0; f <= a.len; f++) { const c = a.sample(f, ANIMS[who].stance), want = c.w.slice(), op3 = c.opt[3]; r.full(c, [0, 1.6, 2.4], f ? 1 : 60); const w = r.wristBend; if (w.R > wr[0]) wr = [w.R, f]; if (w.L > wl[0]) wl = [w.L, f]; const d = op3 ? 0 : vdist(want, r.W.p); if (d > cl[0]) cl = [d, f]; const tip = vadd(r.W.p, qrot(r.W.q, [0, W[who][1], 0])); if (tip[1] < low[0]) low = [tip[1], f];
    if (prev) for (let i = 0; i < r.n; i++) { const q = qmul(qinv(prev[i]), r.Q[i]), an = 2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 57.3; if (an > jump[0] && !/^f[IMNPT]/.test(r.bones[i].n)) jump = [an, f, r.bones[i].n]; } prev = r.Q.map(q => q.slice()); const e = [r.P[r.ix.elbL], r.P[r.ix.elbR]]; if (pe) for (let i = 0; i < 2; i++) { const d = vdist(pe[i], e[i]); if (d > el[0]) el = [d, f]; } pe = e;
    if (!a.def.rootFeet) for (const o of [0, 5]) { const z = c.ft[o + 2] + c.mv, x = c.ft[o], y = c.ft[o + 1]; if (pf && y < 0.008 && pf[o + 1] < 0.008) { const d = Math.hypot(x - pf[o], z - pf[o + 2]); if (d > sl[0]) sl = [d, f]; } (pf ??= [])[o] = x; pf[o + 1] = y; pf[o + 2] = z; } }
  const F = (v, d = 0) => v[0].toFixed(d) + '@' + v[1] + (v[2] ? v[2] : ''); const flag = [wr[0] > 78 ? 'WR' : '', wl[0] > 85 ? 'WL' : '', cl[0] > 0.1 ? 'CLAMP' : '', low[0] < -0.02 ? 'LOW' : '', sl[0] > 0.012 ? 'SLIDE' : '', jump[0] > 48 ? 'JUMP' : '', el[0] > 0.17 ? 'ELB' : ''].filter(Boolean).join(' '); if (flag) bad++;
  console.log(who.padEnd(6), k.padEnd(6), 'wR', F(wr).padEnd(8), 'wL', F(wl).padEnd(8), 'clamp', F(cl, 2).padEnd(8), 'tip', F(low, 2).padEnd(8), 'slide', F(sl, 3).padEnd(9), 'jump', F(jump).padEnd(14), 'elb', F(el, 2).padEnd(8), flag);
}
console.log('要確認', bad);
