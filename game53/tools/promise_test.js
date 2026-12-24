/* 制作用：「見えたとおりに、かならず点く」の検査。
   紋の灯の組のそばで でたらめに泳ぎ、手元の数が「ぜんぶ」になったら 0〜0.3 秒遅れて押す。そのまま泳ぎ続けても、組が成立するか。
   あわせて、押した瞬間の手元の数より 実際に灯った数が少なくならないかも数える。    node tools/promise_test.js [回数] [種] */
'use strict';
const { YZ, newSim } = require('./bot.js'); const U = YZ.U;
const N = +(process.argv[2] || 60), seed = +(process.argv[3] || 1); let R = seed * 7919 + 13; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
const out = {}; let less = 0, fires = 0, worst = null;
const world = () => { const s = newSim ? newSim() : new YZ.Sim(YZ.buildWorld()); s.zoneSeen = { 0: true, 1: true, 2: true, 3: true }; return s; }; // 海の入口で列が10匹にもどる決まりは、ここでは起こさない
const all = 'g1,g2,turtle,g3,flower,nautilus,arrow,g5,ribbon,w-tail,w-back,w-fin,w-throat,w-round';
// 仲間の力で灯す組と、画面より長い帯は、でたらめではなく「そこを通りぬける」泳ぎで試す（手もとのぶれ つき）
const way = g => g.free ? g.lamps.slice().sort(() => rnd() - .5).map(l => [l.x, l.y]) // 順番の決まっていない組は、でたらめな順にめぐりながら、とちゅうの灯も灯していく
  : g.name === 'w-fin' ? [[-520, -60], [0, 0], [460, 20], [560, -260], [100, -420], [-360, -260], [-120, 0], [0, 0], [420, -80]].map(q => [g.cx + q[0], g.cy + q[1]]) : g.name === 'w-throat' ? [[-640, 46], [-390, 28], [0, 0], [390, -28], [560, -60], [390, -28], [0, 0], [-390, 28]].map(q => [g.cx + q[0], g.cy + q[1]]) : g.name === 'flower' ? [[190, -200], [0, 0], [-36, 230], [50, 470], [-36, 230], [0, 0], [190, -200], [420, -420]].map(q => [g.cx + q[0], g.cy + q[1]]) : g.name === 'arrow' ? [[-620, 0], [-300, 0], [0, 0], [236, 0], [0, 0], [-300, 0]].map(q => [g.cx + q[0], g.cy + q[1]]) : g.name === 'ribbon' ? g.lamps.concat(g.lamps.slice().reverse()).map(l => [l.x + 30, l.y]) : null;
for (const name of (process.argv[4] || all).split(',')) {
  const o = out[name] = { 押した: 0, 成立: 0 };
  for (let k = 0; k < N; k++) {
    const s = world(), g = s.w.groups.find(q => q.name === name); g.locked = false; if (g.free) g.hold = g.hold0 = 14; const L = g.lamps, W = way(g), nf = (name === 'ribbon' ? 24 : 8) + Math.floor(rnd() * 36); for (let i = 0; i < nf; i++) s.addFollower(i % 11 === 5 ? 'jelly' : i % 13 === 7 ? 'squid' : 'fish', 0, 0, 0, true);
    if (name === 'ribbon') { s.gems = 30; s.setGrowth(true); }
    const a = L[Math.floor(rnd() * L.length)], p0 = W ? W[0] : [a.x + (rnd() - .5) * 200, a.y + (rnd() - .5) * 200]; s.head.x = p0[0]; s.head.y = p0[1]; s.trail.reset(s.head.x, s.head.y, rnd() * 6.28, W ? 60 : 1700); for (const f of s.fol) { f.x = s.head.x; f.y = s.head.y; } s.input.has = true;
    let tx = a.x, ty = a.y, tt = 0, wait = -1, fired = 0, pre = null, done = false, shown = 0; const dir = rnd() < .5 ? 1 : -1; let idx = L.indexOf(a), wi = 0;
    for (let i = 0; (i < 60 * (g.free ? 60 : 22) || fired) && !done; i++) {
      if (W) { if ((tt -= 1 / 60) <= 0 || U.dist(s.head.x, s.head.y, tx, ty) < 60) { const q = W[wi++ % W.length]; tx = q[0] + (rnd() - .5) * 70; ty = q[1] + (rnd() - .5) * 50; tt = g.free ? 6 : 2.4; } }
      else if ((tt -= 1 / 60) <= 0 || U.dist(s.head.x, s.head.y, tx, ty) < 40) { if (rnd() < .8) { idx = (idx + dir + L.length) % L.length; tx = L[idx].x + (rnd() - .5) * 120; ty = L[idx].y + (rnd() - .5) * 120; } else { tx = s.head.x + (rnd() - .5) * 700; ty = s.head.y + (rnd() - .5) * 700; } tt = 1.6; }
      s.input.mx = tx; s.input.my = ty; s.update(1 / 60);
      const P = s.preview.grp; if (g.free && !fired && wait < 0 && s.head.cool <= 0 && P && P.g === g && P.on < P.all && s.preSeen && L.some(l => s.preSeen.has(l.key) && l.litUntil < s.t + 3)) s.pressFire();
      if (g.free && !fired && g.done) { done = true; o.途中で = (o.途中で || 0) + 1; }
      if (wait < 0 && !fired && P && P.g === g && P.on === P.all && s.head.cool <= 0) wait = rnd() * .3;
      if (wait >= 0 && (wait -= 1 / 60) < 0) { shown = s.preview.show; s.pressFire(); fired = 1; pre = null; o.押した++; }
      if (fired) { if (!pre && s.chains.length) { const c = s.chains[s.chains.length - 1]; pre = { c, n: shown, want: new Set([].concat(...[...c.plan.values()].map(v => v.map(e => e.m.key)))) }; fires++; } if (g.done) { o.成立++; done = true; } else if (++fired > 60 * 4) { done = true; if (process.env.WHY) console.log('不成立', name, 'k' + k, '列' + nf, L.map(l => (l.litUntil - s.t).toFixed(2) + (pre.want.has(l.key) ? '約' : '―') + (pre.c.seen.has(l.key) ? '灯' : '×')).join(' ')); } }
    }
    for (let i = 0; i < 1500 && pre && s.chains.includes(pre.c); i++) s.update(1 / 60); if (pre && pre.c.fresh < pre.n) { less++; if (!worst || pre.n - pre.c.fresh > worst[1] - worst[2]) worst = [name, pre.n, pre.c.fresh]; }
  }
}
console.log(Object.entries(out).map(([k, v]) => k + ' ' + v.成立 + '／' + v.押した).join('　')); console.log('手元に出ていた数より少なく灯った回:', less, '／', fires, worst || '');
const bad = Object.values(out).some(v => v.成立 !== v.押した); process.exitCode = bad || less ? 1 : 0;
