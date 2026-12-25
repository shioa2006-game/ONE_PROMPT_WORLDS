/* 湖めぐりの通し試算（描画なし）。目につく灯から順にめざす、ふつうの遊び方の近似。
   node tools/bot.js [回数] [goal=8|11]
   ボットが知っていること：島・岩の位置と、石がいつ水に触れるか。
   ボットの入力：投げる向き（島の中心へまっすぐ）、左右、押す時刻（腕前ごとに誤差を足す）。
   人の迷い・読む時間は含まない。時間は「飛行＋渡り＋演出の長さ＋ねらう時間の仮定」で概算する。 */
global.MK = global.MK || {};
const { gauss, SKILL } = require('./sim_probe.js');
const { Sim: S, World: W, M } = MK;
const GIFT = { frog: 'flat', sakura: 'moon', bamboo: 'flat', lotus: 'cloud', nap: 'moon', ice: 'black', whirl: 'flat', chime: 'star', ura: 'cloud' };
const shoreR = o => o.id === 'nap' ? 18.6 : o.r * .9;

function play(seed, skill, goal, opt) {
  opt = opt || {}; const R = M.rng(seed), sk = SKILL[skill], st = W.newState(); let owned = ['flat'], base = W.byId.start, time = 0, throws = 0, back = 0, one = 0; const log = [], per = {}; const use = { lily: 0, current: 0, whirl: 0, ice: 0, gate: 0, float: 0, smash: 0, bump: 0, reed: 0, drop: 0 };
  const BEST = { arc: 'moon', sky: 'cloud', rocks: 'black' }; let grpT = {}; const lights = () => W.litCount(st);
  let done = false, guard = 0;
  while (!done && guard++ < 260) {
    const bp = W.pos(base, st), c = [];
    for (const o of W.lamps) if (!st.lit[o.id]) { const p = W.pos(o, st); c.push({ o, p, d: M.dist(p.x, p.z, bp.x, bp.z) - o.r - (bp.z - p.z) * .12 }); }
    if (!opt.noFloat) for (const G of W.groups) if (!st.grp[G.id] && (grpT[G.id] || 0) < 8) { const f = G.f.filter(q => !st.fl[q.i]).map(q => ({ q, d: M.dist(q.x, q.z, bp.x, bp.z) })).sort((a, b) => a.d - b.d)[0]; c.push({ G, p: f.q, d: f.d * 1.15 }); }
    c.sort((a, b) => a.d - b.d); let T = lights() >= goal || !c.length ? { o: W.byId.cape, p: W.byId.cape } : (R() < .8 || !c[1] ? c[0] : c[1]); if (T.G) grpT[T.G.id] = (grpT[T.G.id] || 0) + 1;
    let x, z, water = false, hand = owned.slice(), n = 0; { const h = M.heading(T.p.x - bp.x, T.p.z - bp.z); x = bp.x + M.dirX(h) * shoreR(base); z = bp.z + M.dirZ(h) * shoreR(base); }
    while (hand.length) {
      let i = opt.flatOnly ? 0 : hand.length > 1 && R() < .3 ? Math.floor(R() * hand.length) : 0; if (T.G && R() < .6 && BEST[T.G.id]) { const q = hand.indexOf(BEST[T.G.id]); if (q >= 0) i = q; }
      const k = hand.splice(i, 1)[0]; let tgt = T.G ? (T.G.f.filter(q => !st.fl[q.i]).sort((a, b) => M.dist(a.x, a.z, x, z) - M.dist(b.x, b.z, x, z))[0] || null) : T.p;
      if (T.G && !tgt) { const o = c.filter(q => q.o && !st.lit[q.o.id])[0]; T = o || { o: W.byId.cape, p: W.byId.cape }; tgt = T.p; }
      const aim = M.heading(tgt.x - x, tgt.z - z) + (R() - .5) * .10; throws++; n++;
      const F = S.launch({ x, z, h: aim, power: 1, stone: k, st, from: water ? null : base.id }); const pend = []; let lastN = -1, land = null, whT = 0;
      while (F.phase !== 'end') {
        let press = false; if (T.G && tgt && st.fl[tgt.i]) tgt = T.G.f.filter(q => !st.fl[q.i] && Math.abs(M.wrap(M.heading(q.x - F.x, q.z - F.z) - F.h)) < 1.5).sort((a, b) => M.dist(a.x, a.z, F.x, F.z) - M.dist(b.x, b.z, F.x, F.z))[0] || null;
        const want = tgt ? M.wrap(M.heading(tgt.x - F.x, tgt.z - F.z) - F.h) : 0, steer = opt.noSteer ? 0 : M.clamp(want * 2.2, -1, 1) * (skill === 'none' ? .5 : 1);
        if (F.phase === 'air' && sk) { if (F.n !== lastN) { lastN = F.n; if (R() >= sk.miss) pend.push({ n: F.n, off: gauss(R) * sk.sd }); } const tc = F.t + S.timeToWater(F); for (const p of pend) if (p.n === F.n) p.t = tc; if (pend.length && F.t >= pend[0].t + pend[0].off) { press = true; pend.shift(); } }
        if (F.phase === 'whirl') { whT += S.DT; if (whT > S.WHIRL + .05 && Math.abs(want) < .15) press = true; }
        S.step(F, { steer, press }); for (const e of F.ev.splice(0)) { if (e.type === 'land') land = e.land; if (e.type === 'skip' && use[e.kind] !== undefined) use[e.kind]++; if (e.type === 'whirlIn') use.whirl++; if (e.type === 'group') log.push('<' + e.G.id + '>'); if (e.type in use && e.type !== 'whirl') use[e.type]++; }
      }
      time += F.t + 2.2 + 4; x = F.x; z = F.z; water = true;
      if (land) {
        if (n === 1 && land.id !== base.id) one++;
        if (land.lamp && !st.lit[land.id]) { st.lit[land.id] = true; if (GIFT[land.id]) owned.push(GIFT[land.id]); if (land.id === 'wheel') st.current = true; if (land.id === 'light') st.clear = true; if (land.id === 'nap') { st.napAwake = true; time += 20; } time += 21; log.push(land.id + ':' + n); }
        st.touched[land.id] = true; base = land; if (land.id === 'cape' && lights() >= goal) done = true; break;
      }
      if (T.G && !hand.some(() => true)) { /* 使い切り */ } if (!hand.length) { back++; time += 1.6; }
    }
  }
  return { done, throws, back, one, time, log, use, lit: Object.keys(st.lit).length, grp: Object.keys(st.grp).length, tries: grpT };
}
if (require.main === module) {
  const N = +process.argv[2] || 60, goal = +process.argv[3] || W.FULL;
  console.log(`灯${goal}つで岬へ。各${N}回`); for (const s of ['none', 'casual', 'steady', 'sharp']) {
    const a = []; for (let i = 0; i < N; i++) a.push(play(5000 + i, s, goal)); const av = f => (a.reduce((q, w) => q + f(w), 0) / N).toFixed(1);
    console.log(s.padEnd(7), '完走', a.filter(q => q.done).length + '/' + N, ' 投数', av(q => q.throws), ' 戻り', av(q => q.back), ' 一投渡り', av(q => q.one), ' 島/群れ', av(q => q.lit) + '/' + av(q => q.grp), ' 概算(分)', (av(q => q.time) / 60).toFixed(1), '最長', (Math.max(...a.map(q => q.time)) / 60).toFixed(1));
    const u = {}; for (const k in a[0].use) u[k] = +av(q => q.use[k]); console.log('        出会い/周', JSON.stringify(u)); if (process.argv.includes('-v')) { console.log('        例', a[0].log.join(' ')); const tr = {}; W.groups.forEach(G => tr[G.id] = (a.reduce((q, w) => q + (w.tries[G.id] || 0), 0) / N).toFixed(1)); console.log('        群れごとに狙った回数', JSON.stringify(tr)); }
  }
}
module.exports = { play };
