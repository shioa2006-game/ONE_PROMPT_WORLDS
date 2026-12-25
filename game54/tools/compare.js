/* 同じ場面で、狙いを一つだけ変えて比べる（描画なし）。 node tools/compare.js [回数]
   ボットは「近い未点灯の灯籠へ向けて投げ、飛んでいる間も次の灯籠へ曲げる」だけ。腕前は steady（ずれ .06秒・押し忘れ 10%前後）。 */
global.MK = global.MK || {};
const { gauss, SKILL } = require('./sim_probe.js'); const { Sim: S, World: W, M } = MK; const N = +process.argv[2] || 200;
const pt = o => ({ x: o.x, z: o.z });
function one(seed, base, G, stone, skill, steerOn) {
  const R = M.rng(seed), sk = SKILL[skill], st = W.newState(); const f0 = G.f.slice().sort((a, b) => M.dist(a.x, a.z, base.x, base.z) - M.dist(b.x, b.z, base.x, base.z))[0], h = M.heading(f0.x - base.x, f0.z - base.z), r = base.r * .9;
  const x = base.x + M.dirX(h) * r, z = base.z + M.dirZ(h) * r; const F = S.launch({ x, z, h: M.heading(f0.x - x, f0.z - z) + (R() - .5) * .1, power: 1, stone, st, from: base.id }); let pend = [], lastN = -1;
  while (F.phase !== 'end') {
    const t = G.f.filter(q => !st.fl[q.i] && Math.abs(M.wrap(M.heading(q.x - F.x, q.z - F.z) - F.h)) < 1.5).sort((a, b) => M.dist(a.x, a.z, F.x, F.z) - M.dist(b.x, b.z, F.x, F.z))[0];
    const w = t ? M.wrap(M.heading(t.x - F.x, t.z - F.z) - F.h) : 0; let press = false;
    if (F.phase === 'air' && sk) { if (F.n !== lastN) { lastN = F.n; if (R() >= sk.miss) pend.push({ n: F.n, off: gauss(R) * sk.sd }); } const tc = F.t + S.timeToWater(F); for (const p of pend) if (p.n === F.n) p.t = tc; if (pend.length && F.t >= pend[0].t + pend[0].off) { press = true; pend.shift(); } }
    S.step(F, { steer: steerOn ? M.clamp(w * 2.4, -1, 1) : 0, press }); F.ev.length = 0;
  }
  return { lit: G.f.filter(q => st.fl[q.i]).length, all: !!st.grp[G.id], n: F.n, d: M.dist(F.x, F.z, x, z) };
}
function row(name, base, gid, stone, skill, steer) { const G = W.groups.find(g => g.id === gid), a = []; for (let i = 0; i < N; i++) a.push(one(900 + i, W.byId[base], G, stone, skill, steer)); const av = f => (a.reduce((s, q) => s + f(q), 0) / N).toFixed(2); console.log(`${name.padEnd(30)} 1投でともる数 ${av(q => q.lit)} / ${G.f.length}　1投で全部 ${Math.round(a.filter(q => q.all).length / N * 100)}%　跳ね ${av(q => q.n)}　距離 ${av(q => q.d)}`); }
console.log('弧にならんだ灯籠（さくら島から）'); row('  平石・曲げる', 'sakura', 'arc', 'flat', 'steady', true); row('  三日月石・曲げる', 'sakura', 'arc', 'moon', 'steady', true); row('  三日月石・曲げない', 'sakura', 'arc', 'moon', 'steady', false); row('  三日月石・拍を合わせない', 'sakura', 'arc', 'moon', 'none', true);
/* 弧をなぞる投げ方：端の灯籠より外へ投げ出し、島のまわりを回るように曲げつづける */
function orbit(seed, stone, skill, off) {
  const R = M.rng(seed), sk = SKILL[skill], st = W.newState(), G = W.groups.find(g => g.id === 'arc'), o = W.byId.sakura, a0 = M.heading(G.f[0].x - o.x, G.f[0].z - o.z) + off + (R() - .5) * .15, x = o.x + M.dirX(a0) * 17, z = o.z + M.dirZ(a0) * 17, a1 = M.heading(G.f[4].x - o.x, G.f[4].z - o.z), dir = Math.sign(M.wrap(M.heading(G.f[1].x - o.x, G.f[1].z - o.z) - M.heading(G.f[0].x - o.x, G.f[0].z - o.z)));
  const F = S.launch({ x, z, h: a0, power: 1, stone, st, from: 'sakura' }); let pend = [], lastN = -1; void a1;
  while (F.phase !== 'end') { const r = M.dist(F.x, F.z, o.x, o.z), th = M.heading(F.x - o.x, F.z - o.z), want = M.wrap(th + dir * (Math.PI / 2 + M.clamp((r - 41) * .06, -1.2, .8)) - F.h); let press = false;
    if (F.phase === 'air') { if (F.n !== lastN) { lastN = F.n; if (R() >= sk.miss) pend.push({ n: F.n, off: gauss(R) * sk.sd }); } const tc = F.t + S.timeToWater(F); for (const p of pend) if (p.n === F.n) p.t = tc; if (pend.length && F.t >= pend[0].t + pend[0].off) { press = true; pend.shift(); } }
    S.step(F, { steer: M.clamp(want * 3, -1, 1), press }); F.ev.length = 0; }
  return { lit: G.f.filter(q => st.fl[q.i]).length, all: !!st.grp.arc };
}
for (const [k, n] of [['flat', '平石'], ['moon', '三日月石']]) for (const off of [.3, .7]) { const a = []; for (let i = 0; i < N; i++) a.push(orbit(300 + i, k, 'steady', off)); console.log(`  ${n}・島を回るように（外へ${off}）`.padEnd(30), '1投でともる数', (a.reduce((s, q) => s + q.lit, 0) / N).toFixed(2), '/ 5　1投で全部', Math.round(a.filter(q => q.all).length / N * 100) + '%'); }
console.log('空の灯籠（さくら島から）'); row('  平石', 'sakura', 'sky', 'flat', 'steady', true); row('  雲石', 'sakura', 'sky', 'cloud', 'steady', true); row('  雲石・拍を合わせない', 'sakura', 'sky', 'cloud', 'none', true);
console.log('岩のあいだの灯籠（たけの島から）'); row('  平石', 'bamboo', 'rocks', 'flat', 'steady', true); row('  黒石', 'bamboo', 'rocks', 'black', 'steady', true); row('  黒石・拍を合わせない', 'bamboo', 'rocks', 'black', 'none', true);
void pt;
