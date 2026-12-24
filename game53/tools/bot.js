/* 制作用：描画なしで最初から結末まで遊ばせ、進行できるか・どのくらいかかるかを測る
   node tools/bot.js expert 1      … 地図と紋の位置を知っていて、手順どおりに進む（所要時間の下限の目安）
   node tools/bot.js novice 1      … 画面に見えているものだけで動く（詳しい方針は下の Novice を参照） */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports;
if (NODE) { const fs = require('fs'), vm = require('vm'), path = require('path'); for (const f of ['util', 'species', 'world', 'maps', 'sim', 'beasts', 'finale', 'save']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f }); }
const YZ = root.YZ, U = YZ.U, DT = 1 / 60;

class Nav {
  constructor(sim) { this.s = sim; this.c = 40; this.w = Math.ceil(4800 / 40); this.h = Math.ceil(12800 / 40); }
  ok(i, j) { if (i < 1 || j < 0 || i >= this.w - 1 || j >= this.h) return false; const x = (i + .5) * 40, y = -600 + (j + .5) * 40, w = this.s.w; if (y < YZ.SURFACE + 30 || w.sd(x, y) < 42) return false; for (const g of w.gates) if (g.open < .8 && U.segDist(x, y, g.x1, g.y1, g.x2, g.y2).d < 74) return false; const T = this.s.G.turtle; if (T.state === 'sleep' && Math.hypot((x - T.x) / (T.solid.rx + 44), (y - T.y) / (T.solid.ry + 44)) < 1) return false; return true; }
  path(x0, y0, x1, y1) {
    const C = 40, W = this.w, key = (i, j) => j * W + i, cell = (x, y) => [Math.floor(x / C), Math.floor((y + 600) / C)]; let [a, b] = cell(x0, y0), [c, d] = cell(x1, y1);
    const fix = (i, j) => { if (this.ok(i, j)) return [i, j]; for (let r = 1; r < 9; r++) for (let q = -r; q <= r; q++) for (const p of [[i + q, j - r], [i + q, j + r], [i - r, j + q], [i + r, j + q]]) if (this.ok(p[0], p[1])) return p; return null; };
    const s = fix(a, b), e = fix(c, d); if (!s || !e) return null; const H = new U.Heap(), G = new Map(), P = new Map(); G.set(key(s[0], s[1]), 0); H.push({ t: 0, i: s[0], j: s[1] }); let n = 0;
    while (H.size && n++ < 60000) { const q = H.pop(), k = key(q.i, q.j); if (q.i === e[0] && q.j === e[1]) { const o = []; let z = k; while (z !== undefined) { o.push([(z % W + .5) * C, -600 + (Math.floor(z / W) + .5) * C]); z = P.get(z); } return o.reverse(); } const g = G.get(k); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { if (!u && !v) continue; const i = q.i + u, j = q.j + v; if (!this.ok(i, j)) continue; const ng = g + Math.hypot(u, v), nk = key(i, j); if (ng < (G.has(nk) ? G.get(nk) : 1e9) - 1e-9) { G.set(nk, ng); P.set(nk, k); H.push({ t: ng + Math.hypot(i - e[0], j - e[1]), i, j }); } } }
    return null;
  }
}

class Bot {
  constructor(sim, seed) { this.s = sim; this.w = sim.w; this.nav = new Nav(sim); this.log = []; this.r = U.rng(seed || 1); this.out = { x: sim.head.x, y: sim.head.y, fire: false }; this.maxT = 5400; this.seen = {}; }
  /** 節目の記録（状態を見くらべるだけで、遊びには触れない） */
  observe() {
    const s = this.s, S = this.seen, m = (k, n) => { if (!S[k]) { S[k] = 1; this.mark(n || k); } }; for (const g of this.w.groups) if (g.done) m(g.name); for (const k of ['turtle', 'nautilus', 'ribbon', 'whale']) if (s.G[k].state !== 'sleep') m('目ざめ:' + k); for (let z = 0; z < 4; z++) if (s.zoneSeen[z]) m('海' + (z + 1)); if (s.ride) m('帯に乗る'); if (this.w.ships[0].awake) m('汽笛'); if ((s.lv || 0) > (S.lv || 0)) { S.lv = s.lv; this.mark('成長' + s.lv); }
    if (s.finale && s.finale.phase === 5) m('記録'); if (s.t > this.maxT) throw new Error('時間切れ ' + this.pos());
  }
  pos() { const h = this.s.head; return '(' + h.x.toFixed(0) + ',' + h.y.toFixed(0) + ') 列' + this.s.fol.length; }
  mark(n) { const s = this.s, p = s.progress(); this.log.push({ n, t: s.t, fol: s.fol.length, lit: p.lit, cry: s.gems, fires: s.fires }); }
  aim(x, y) { const h = this.s.head, dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy) || 1, k = Math.max(d, 230); this.out.x = h.x + dx / d * k; this.out.y = h.y + dy / d * k; }
  hold() { const h = this.s.head; this.out.x = h.x; this.out.y = h.y; }
  *tick() { this.observe(); yield; }
  *wait(sec) { const t = this.s.t; while (this.s.t - t < sec) { this.hold(); yield* this.tick(); } }
  /** 折れ線にそって泳ぐ。until が true を返したらやめる */
  *swim(pts, until, near) { for (const p of pts) { const t = this.s.t; while (U.dist(this.s.head.x, this.s.head.y, p[0], p[1]) > (near || 46)) { if (until && until()) return true; if (this.s.ride || this.s.finale) return true; this.aim(p[0], p[1]); yield* this.tick(); if (this.s.t - t > 7) return false; } } return false; }
  /** めぐりの灯：順をきめて ひと息にめぐり、届く灯があるたびに灯す（best：いちばん短い順。そうでなければ、いまいる所から近い順） */
  *dash(g, best, jitter) {
    const s = this.s, h = s.head, D = (a, b) => U.dist(a.x, a.y, b.x, b.y), J = () => ((this.r ? this.r() : Math.random()) - .5) * (jitter || 0); let ord = [];
    if (best) { let bd = 1e9; const go = (L, rest, d) => { if (d >= bd) return; if (!rest.length) { bd = d; ord = L; return; } for (const l of rest) go(L.concat(l), rest.filter(q => q !== l), d + (L.length ? D(L[L.length - 1], l) : D(h, l) * .3)); }; go([], g.lamps, 0); }
    else { const L = g.lamps.slice(); let c = h; while (L.length) { L.sort((a, b) => D(a, c) - D(b, c)); c = L.shift(); ord.push(c); } }
    const t0 = s.t, tries = g.tries; for (const l of ord) { yield* this.go(l.x + J(), l.y + J(), () => { if (g.done || g.tries !== tries) return true; if (s.head.cool <= 0 && s.preSeen && g.lamps.some(q => s.preSeen.has(q.key) && q.litUntil < s.t + 2.5)) this.out.fire = true; return D(h, l) < 60 && l.litUntil > s.t; }); if (g.done || g.tries !== tries) break; if (l.litUntil < s.t) { yield* this.fire(); yield* this.wait(.4); } }
    yield* this.wait(1); return s.t - t0;
  }
  *go(x, y, until) { for (let k = 0; k < 4; k++) { const h = this.s.head, P = this.nav.path(h.x, h.y, x, y); if (!P) return false; const S = P.filter((p, i) => i % 2 === 0 || i === P.length - 1); if (yield* this.swim(S, until)) return true; if (U.dist(h.x, h.y, x, y) < 90) return true; } return false; }
  *fire() { while (this.s.head.cool > 0) yield* this.tick(); this.out.fire = true; yield* this.tick(); }
  /** 仲間の力で灯す組：くらげは花のまんなかを通りぬけて列を送る。いかは矢の口へ向かってまっすぐ泳ぐ。jit は手もとのぶれ */
  *power(g, until, jit) {
    const J = () => (this.r() - .5) * (jit || 0), P = WAY[g.name].map(q => [g.cx + q[0], g.cy + q[1]]);
    yield* this.go(P[0][0], P[0][1], until); if (until()) return; yield* this.swim(P.map(q => [q[0] + J(), q[1] + J()]), until); if (g.by === 'squid') { const t = this.s.t; while (!until() && this.s.t - t < .6) { this.hold(); yield* this.tick(); } }
  }
}

/* 仲間の力で灯す組の、通りぬけ方（組の中心からの位置） */
const WAY = {
  flower: [[190, -200], [0, 0], [-36, 230], [50, 470], [-36, 230], [0, 0], [190, -200], [420, -420]],
  arrow: [[-620, 0], [-300, 0], [0, 0], [236, 0]],
  'w-fin': [[-520, -60], [0, 0], [460, 20], [560, -260], [100, -420], [-360, -260], [-120, 0], [0, 0], [420, -80]],
  'w-throat': [[-640, 46], [-390, 28], [0, 0], [390, -28], [560, -60], [390, -28], [0, 0], [-390, 28], [-640, 46]]
};

/* 手順を知っている操縦 */
class Expert extends Bot {
  /** ひとつの紋の組を、灯を順にたどって成立させる */
  *group(name) {
    const s = this.s, g = this.w.groups.find(q => q.name === name); let tries = 0;
    while (!g.done && tries++ < 14) {
      const L = g.lamps.slice(), h = s.head; if (U.dist(h.x, h.y, L[0].x, L[0].y) > U.dist(h.x, h.y, L[L.length - 1].x, L[L.length - 1].y)) L.reverse();
      const all = () => g.done || (s.head.cool <= 0 && s.preview.t > .04 && !!s.preSeen && g.lamps.every(l => s.preSeen.has(l.key) || l.litUntil > s.t + .7));
      if (g.by) { yield* this.power(g, all); yield* this.fire(); yield* this.wait(1.4); continue; }
      yield* this.go(L[0].x, L[0].y); if ((yield* this.swim(U.spline(L.map(l => [l.x, l.y]), 40), all)) || all()) { yield* this.fire(); yield* this.wait(1.6); } else { yield* this.fire(); yield* this.wait(1.2); yield* this.near(700, 6); }
    }
    if (!g.done) throw new Error('組が成立しない ' + name + ' ' + this.pos() + ' あと' + g.lamps.filter(l => l.litUntil < s.t).length);
  }
  /** 近くの眠る仲間を起こす */
  *near(R, max) { const s = this.s; for (let k = 0; k < (max || 9); k++) { const h = s.head, L = this.w.sleepers.filter(q => !q.gone && U.dist(q.x, q.y, h.x, h.y) < R).sort((a, b) => U.dist(a.x, a.y, h.x, h.y) - U.dist(b.x, b.y, h.x, h.y)); if (!L.length) return; const t = L[0]; yield* this.go(t.x, t.y, () => U.dist(h.x, h.y, t.x, t.y) < 120); yield* this.fire(); yield* this.wait(.9); if (!t.gone) { yield* this.go(t.x, t.y); yield* this.fire(); yield* this.wait(.9); } } }
  *at(x, y, R, n) { yield* this.go(x, y); yield* this.fire(); yield* this.wait(1); yield* this.near(R || 420, n || 5); }
  *run() {
    const s = this.s; yield* this.wait(.6); yield* this.fire(); yield* this.wait(2.4); yield* this.at(690, 40, 300, 2); yield* this.at(1000, 250, 500, 3); yield* this.group('g1'); yield* this.at(2300, 1150, 420, 4); yield* this.at(4200, 640, 460, 5); yield* this.group('g2'); yield* this.at(4460, 1430, 300, 4); yield* this.at(2420, 1840, 300, 2); yield* this.at(3900, 1780, 300, 2);
    yield* this.group('turtle'); yield* this.wait(3);
    yield* this.go(2920, 3390); yield* this.fire(); yield* this.wait(1.4); yield* this.at(2400, 3400, 600, 5); yield* this.at(1850, 3500, 500, 3); yield* this.at(1240, 3760, 300, 2); yield* this.group('g3'); yield* this.group('flower'); yield* this.at(1690, 5000, 400, 3); yield* this.at(3180, 5050, 400, 4); yield* this.group('nautilus'); yield* this.wait(4);
    yield* this.at(2850, 6030, 420, 4); yield* this.group('arrow'); yield* this.go(2350, 6500); yield* this.at(2300, 6700, 700, 5); yield* this.at(1100, 6640, 600, 6); yield* this.at(1880, 7300, 300, 2); yield* this.at(3040, 7600, 300, 2); yield* this.at(1080, 8130, 400, 4); yield* this.group('ribbon'); yield* this.wait(4); let t0 = s.t; while (!s.ride && s.t - t0 < 60) { yield* this.go(2300, 8640, () => s.G.ribbon.near); if (s.G.ribbon.near) { yield* this.fire(); yield* this.wait(.2); } else yield* this.tick(); }
    while (s.ride) { this.out.x = s.head.x + 300; this.out.y = s.head.y; if (s.head.cool <= 0) this.out.fire = true; yield* this.tick(); }
    yield* this.at(950, 10830, 400, 3); yield* this.group('w-tail'); yield* this.group('w-back'); yield* this.group('w-throat'); yield* this.group('w-fin'); const W = s.G.whale; for (let i = 0; i < 9 && !W.round.done; i++) { yield* this.wait(1); yield* this.dash(W.round, true); } while (W.group.locked) yield* this.wait(.2); yield* this.go(W.group.lamps[0].x, W.group.lamps[0].y, () => (s.preview.lamps[W.group.id] || 0) > 0); yield* this.fire(); while (!(s.finale && s.finale.phase === 5)) yield* this.tick(); this.observe();
  }
}

/* 画面に見えているものだけで動く操縦。
   知っていること：見えている範囲（画面＝よこ1742×たて980 ÷ 拡大率）の、灯っていない生きもの・眠る仲間・紋の灯・手元の数。
   知らないこと  ：見えていない場所の配置、必要な匹数。画面の道しるべ（22秒なにも灯さないと出る矢印）の向きは使う。
   紋の灯        ：見えている組を「近い灯から順にたどり、ぜんぶに糸がかかったら灯す」。人が気づくまでの試行錯誤はふくまない。
   灯す判断      ：手元の数が want 以上になったら react 秒おいて灯す。目あてに着いても増えなければ、1以上で灯す。 */
class Novice extends Bot {
  constructor(sim, seed, o) { super(sim, seed); this.o = Object.assign({ want: 4, jitter: 60, react: .28 }, o); this.stall = 0; this.maxT = 7200; this.bad = new Map(); }
  zoom() { const s = this.s, h = s.head; let z = 1; for (const k of ['turtle', 'nautilus', 'ribbon', 'whale']) { const g = s.G[k], d = k === 'whale' ? (h.y > 10560 ? 0 : 1) : k === 'ribbon' ? Math.max(Math.abs(h.x - g.hx) - 620, h.y < g.y0 - 420 ? 1 : 0, h.y > g.y1 + 200 ? 1 : 0) : U.dist(h.x, h.y, g.hx, g.hy) - g.r; if (d <= 0) z = Math.min(z, g.zoom); } return z; }
  sees(x, y) { const h = this.s.head, z = this.zoom(); return Math.abs(x - h.x) < 871 / z * .96 && Math.abs(y - h.y) < 490 / z * .94; }
  *run() {
    const s = this.s, w = this.w; yield* this.wait(1.5); yield* this.fire(); yield* this.wait(2.4); let last = s.t, lit = 0;
    while (!s.finale) {
      const p = s.progress().lit + w.sleepers.filter(q => q.gone).length + w.groups.filter(g => g.done).length * 5; if (p > lit) { lit = p; last = s.t; } this.stall = s.t - last;
      if (s.ride) { this.out.x = s.head.x + 250; this.out.y = s.head.y; if (s.preview.fresh >= 3 && s.head.cool <= 0) this.out.fire = true; yield* this.tick(); continue; }
      const h = s.head, gs = w.groups.filter(g => !g.done && !g.locked && !(this.bad.get(g.id) > s.t) && g.lamps.filter(l => this.sees(l.x, l.y)).length >= Math.min(g.lamps.length, 2) && g.lamps.some(l => this.sees(l.x, l.y)) && (!g.by || (g.name[0] === 'w' && !s.fol.some(f => f.type === g.by)) || (w.sd(h.x, h.y) > 0 && U.dist(h.x, h.y, g.cx, g.cy) < 900 && s.fol.some(f => f.type === g.by) && this.nav.path(h.x, h.y, g.cx, g.cy))));
      const cands = w.nodes.filter(n => !n.lit && this.sees(n.x, n.y) && !(this.bad.get(n.key) > s.t)).concat(w.sleepers.filter(q => !q.gone && this.sees(q.x, q.y) && !(this.bad.get(q.key) > s.t)));
      if (gs.length && (s.fol.length >= 3) && (cands.length < 3 || this.r() < .4)) { yield* this.tryGroup(gs[Math.floor(this.r() * gs.length)]); continue; }
      if (cands.length && this.stall < 60) {
        cands.sort((a, b) => U.dist(a.x, a.y, h.x, h.y) * (a.sleeper ? .55 : 1) - U.dist(b.x, b.y, h.x, h.y) * (b.sleeper ? .55 : 1)); const t = cands[Math.floor(this.r() * Math.min(3, cands.length))], t0 = s.t; const jx = (this.r() - .5) * this.o.jitter, jy = (this.r() - .5) * this.o.jitter; let rt = 0;
        yield* this.go(t.x + jx, t.y + jy, () => { if (t.lit || t.gone || s.t - t0 > 9) return true; if (s.head.cool <= 0 && s.preview.fresh >= this.o.want) { if (!rt) rt = s.t; if (s.t - rt > this.o.react) { this.out.fire = true; rt = 0; } } else rt = 0; return false; });
        if (this.o.plan) { // ためて灯す：着いてもすぐには灯さず、つぎの生きものへ寄りながら数を育てる。8秒ふえなければ灯す
          const n = s.preview.fresh; if (n > (this.pk || 0)) { this.pk = n; this.pkT = s.t; } if (t.lit || t.gone) this.pk = 0; else this.bad.set(t.key, s.t + 9); if (n > 0 && s.t - (this.pkT || 0) > 8) { yield* this.fire(); yield* this.wait(.8); this.pk = 0; } continue;
        }
        if (!(t.lit || t.gone)) { if (s.preview.fresh > 0) { yield* this.wait(this.o.react); yield* this.fire(); yield* this.wait(.8); } if (!(t.lit || t.gone)) this.bad.set(t.key, s.t + 40); } continue;
      }
      if (gs.length && s.fol.length >= 2 && this.stall < 75) { yield* this.tryGroup(gs[0]); continue; }
      const g = this.stall > 22 ? goal(s) : null; if (g) { const t0 = s.t; yield* this.go(g.x, g.y, () => s.t - t0 > 7 || (s.preview.fresh >= 3 && s.head.cool <= 0)); if ((s.preview.fresh >= 1 || s.G.ribbon.near) && s.head.cool <= 0) yield* this.fire(); const q = w.groups.find(q => !q.done && !q.locked && q.lamps.some(l => U.dist(l.x, l.y, s.head.x, s.head.y) < 260)); if (q) { this.bad.delete(q.id); yield* this.tryGroup(q); } else yield* this.tick(); }
      else { const a = this.r() * U.TAU, x = h.x + Math.cos(a) * 700, y = h.y + Math.sin(a) * 700, t0 = s.t; if (w.sd(x, y) > 60) yield* this.go(x, y, () => s.t - t0 > 4 || s.preview.fresh >= 3); yield* this.tick(); }
    }
    while (!(s.finale && s.finale.phase === 5)) yield* this.tick(); this.observe();
  }
  *tryGroup(g) {
    if (g.free) { yield* this.wait(1.2); yield* this.dash(g, false, this.o.jitter); if (!g.done) this.bad.set(g.id, this.s.t + 6 * this.r()); return; }
    const s = this.s, h = s.head, T = g.lamps.length, left = g.lamps.slice(), ord = [], J = () => (this.r() - .5) * this.o.jitter; this.tries = (this.tries || 0) + 1;
    let cur = [left[0], left[left.length - 1]].sort((a, b) => U.dist(a.x, a.y, h.x, h.y) - U.dist(b.x, b.y, h.x, h.y))[0]; while (left.length) { left.sort((a, b) => U.dist(a.x, a.y, cur.x, cur.y) - U.dist(b.x, b.y, cur.x, cur.y)); cur = left.shift(); ord.push(cur); }
    const until = () => g.done || (s.head.cool <= 0 && (s.preview.lamps[g.id] || 0) >= T);
    // 一度しくじった長い組は、ぜんぶに糸がかかるのを待たず、燃えているうちに のこりを追いかける
    const again = (g.tryN = (g.tryN || 0) + 1) > 1 && T >= 5 && !g.by; const chase = () => { if (until()) return true; if (again && s.head.cool <= 0 && s.preSeen && g.lamps.filter(l => l.litUntil < s.t && s.preSeen.has(l.key)).length >= 2) this.out.fire = true; return false; };
    if (g.by && s.fol.some(f => f.type === g.by)) { yield* this.power(g, until, this.o.jitter); if (until()) yield* this.wait(this.o.react * .6); yield* this.fire(); yield* this.wait(1.4); if (!g.done) this.bad.set(g.id, s.t + 3 + 4 * this.r()); return; }
    yield* this.go(ord[0].x, ord[0].y, until); yield* this.swim(U.spline(ord.map(l => [l.x + J(), l.y + J()]), 60), chase); yield* this.wait(this.o.react); yield* this.fire(); yield* this.wait(1.4); if (!g.done) this.bad.set(g.id, s.t + 14 + 8 * this.r());
  }
}
function goal(s) { // ui.js の道しるべと同じ規則
  const G = s.G, W = s.w, z = s.zone, grp = n => W.groups.find(g => g.name === n), lp = g => { let b = null, d = 1e9; for (const l of g.lamps) { const q = U.dist(l.x, l.y, s.head.x, s.head.y); if (l.litUntil < s.t && q < d) { d = q; b = l; } } return b; };
  if (z === 0) { const g1 = grp('g1'); if (!g1.done) return lp(g1); if (G.turtle.state === 'sleep') return s.fol.length < 12 && W.sleepers.filter(q => !q.gone && q.zone === 0 && q.x > 1600).sort((a, b) => U.dist(a.x, a.y, s.head.x, s.head.y) - U.dist(b.x, b.y, s.head.x, s.head.y))[0] || { x: G.turtle.hx, y: G.turtle.hy - 420 }; return { x: 3150, y: 2800 }; }
  if (z === 1) { const g3 = grp('g3'), fl = grp('flower'); if (!g3.done) return lp(g3); if (!fl.done) return { x: fl.cx, y: fl.cy }; if (G.nautilus.state === 'sleep') return { x: 2480, y: 5080 }; return { x: 2400, y: 5980 }; }
  if (z === 2) { const ar = grp('arrow'); if (!ar.done) return { x: ar.cx, y: ar.cy }; if (G.ribbon.state === 'sleep') return lp(G.ribbon.group); if (G.ribbon.state === 'wait' || G.ribbon.state === 'go') return { x: 2300, y: 8800 }; return { x: 1100, y: 10480 }; }
  let b = null, d = 1e9; for (const p of G.whale.parts.concat(G.whale.round)) if (!p.done && !p.locked) { const l = lp(p); if (l) { const q = U.dist(l.x, l.y, s.head.x, s.head.y); if (q < d) { d = q; b = l; } } } return b || (G.whale.state === 'sleep' ? G.whale.group.lamps[0] : null);
}
/** 描画なしで最後まで動かす */
function play(kind, seed, o) {
  const s = new YZ.Sim(YZ.buildWorld()), b = kind === 'expert' ? new Expert(s, seed) : new Novice(s, seed, o), G = b.run(), F = []; let eaten = 0, err = null; s.input.has = true;
  try { while (!G.next().done) { s.input.mx = b.out.x; s.input.my = b.out.y; if (b.out.fire) { s.pressFire(); b.out.fire = false; } s.update(DT); for (const e of s.drain()) { if (e.e === 'chain-end') F.push(e.chain.fresh); if (e.e === 'gulped') eaten++; } } } catch (e) { err = e.message; }
  return { b, s, F, eaten, err };
}
root.YZBOT = { Expert, Novice, Nav, goal, play };
if (NODE) module.exports = { YZ, Expert, Novice, Nav, goal, play };
if (NODE && require.main === module) {
  const kind = process.argv[2] || 'expert', seed = +(process.argv[3] || 1), o = process.argv[4] ? JSON.parse(process.argv[4]) : {}, brief = process.argv[5] === 'brief', R = play(kind, seed, o), m = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  if (!brief) for (const l of R.b.log) console.log(m(l.t).padStart(6), l.n.padEnd(12, '　'), '列' + l.fol, '灯' + l.lit, '結晶' + l.cry, '灯した回数' + l.fires); if (R.err) console.log('ERROR', R.err);
  const F = R.F.slice().sort((a, c) => a - c), p = R.s.progress(); console.log(kind + seed, '終了', m(R.s.t), '灯', p.lit + '/' + p.all, '仲間', R.s.w.sleepers.filter(q => q.gone).length + '/' + R.s.w.sleepers.length, '図譜', Object.keys(R.s.known).length, '結晶', R.s.gems + '（' + R.s.crystals.length + '回）', '成長', R.b.log.filter(l => /^成長/.test(l.n)).map(l => m(l.t)).join('・'), '最長', R.s.best, '空振り', F.filter(v => v === 0).length + '/' + F.length, '中央値', F[F.length >> 1], 'のまれた', R.eaten);
}
})(typeof window !== 'undefined' ? window : globalThis);
