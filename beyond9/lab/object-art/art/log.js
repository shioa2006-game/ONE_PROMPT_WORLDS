/* 倒れた丸太。広葉樹の幹と同じ樹皮の描き方を、横倒しの骨格に使う。
   片方は年輪の見える木口、もう片方は裂けた端。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs } = Math;
  const store = new Map();

  function shape(seed) {
    if (store.has(seed)) return store.get(seed);
    const R = rng(seed, 81), dir = seed % 3 === 2 ? -1 : 1, r = R.in(18.5, 20.5), bow = R.pm(3), x0 = -dir * 76, x1 = dir * 66, q = [];
    // 裂けた端(先) → 木口(もと)
    for (let i = 0; i <= 8; i++) { const u = i / 8, k = r * lerp(.8, 1.06, u) * (1 + .035 * sin(u * 9 + seed)); q.push([lerp(x0, x1, u), 4 - k + bow * sin(u * PI) * .4, k]); }
    const e = q[8], face = { x: e[0], y: e[1], ry: e[2] + 1.6, rx: R.in(10.5, 13), cx: R.pm(.16), cy: R.pm(.14), dir };
    // 裂けた端のとげ
    const n = 9, a = q[0], tips = [], peak = R.pm(.5); for (let i = 0; i <= n; i++) { const u = clamp(i / n * 2 - 1 + (i && i < n ? R.pm(.09) : 0), -1, 1); tips.push([a[0] - dir * ((i % 2 ? R.in(4, 9) : R.in(-3, 3)) + max(0, 1 - abs(u - peak) * 1.5) * 9), a[1] + u * a[2] * .98]); }
    const at = u => { const x = u * 8, i = min(7, floor(x)), f = x - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), lerp(q[i][2], q[i + 1][2], f)]; };
    const stubs = [];
    [R.in(.2, .32), R.in(.5, .68)].forEach((u, i) => { const [x, y, k] = at(u), l = i ? R.in(9, 14) : R.in(12, 19), t = -PI / 2 + (i ? 1 : -1) * R.in(.25, .6); stubs.push({ u, r: i ? 4.2 : 5.2, line: [[x - cos(t) * 5, y - k * .72, i ? 5.4 : 6.6], [x + cos(t) * l * .5, y - k * .9 + sin(t) * l * .35, i ? 4.4 : 5.4], [x + cos(t) * l, y - k * .9 + sin(t) * l, i ? 3.7 : 4.6]], a: t }); });
    const moss = []; { const m = R.in(.3, .55); for (let i = 0; i < 3; i++) { const u = clamp(m + (i - 1) * R.in(.12, .2), .06, .9), [x, y, k] = at(u); moss.push([x, y - k * .82, R.in(13, 21), k * R.in(.2, .32)]); } }
    const sprouts = []; for (let i = 0; i < 7; i++) { const u = (i + .5 + R.pm(.3)) / 7 * .9 + .04, [x, y, k] = at(u); sprouts.push({ x, y: y - k * R.in(.62, .95), h: R.in(11, 24) * (i % 2 ? 1 : .72), a: -PI / 2 + R.pm(.38), n: 3 + floor(R() * 2) }); }
    const G = { seed, dir, q, face, tips, stubs, moss, sprouts, r, at, box: { x0: -98, x1: 98, y0: -74, y1: 16 }, anchors: { top: at(.45), mid: at(.5) } };
    if (store.size > 60) store.delete(store.keys().next().value); store.set(seed, G); return G;
  }

  const CHAR = ['#0f0b12', '#1f171d', '#33272b', '#4b3b3c', '#6f5f5e', '#a59a98'];
  function draw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', state = o.state || 'normal', fire = state === 'fire', burnt = state === 'burnt' || fire, bloom = state === 'bloom', stone = state === 'stone';
    const air = cols => tone(cols, role, o.haze, o.fade), bark = air(stone ? A.STONE : burnt ? CHAR : PALETTE.bark), wood = air(stone ? A.STONE.slice(1) : burnt ? ['#211619', '#3d2a28', '#5d4034', '#80593f', '#a98258'] : PALETTE.wood), line = stone ? LINE.rock : burnt ? LINE.char : LINE.bark, lw = role === 'target' ? 2.3 : 0;
    const R = rng(G.seed, 82), { q, face: F, tips, dir } = G;
    if (!o.up) { c.fillStyle = '#241c3470'; c.beginPath(); c.ellipse(0, 3.6, 84, 4.6, 0, 0, TAU); c.fill(); if (burnt) A.ash(c, rng(G.seed, 83), 84, lod); }
    const body = limbPath(q), split = pathOf(p => { p.moveTo(q[1][0], q[1][1] - q[1][2]); tips.forEach(t => p.lineTo(t[0], t[1])); p.lineTo(q[1][0], q[1][1] + q[1][2]); p.closePath(); }), disc = pathOf(p => ring(p, F, 1, rng(G.seed, 84)));
    const limbs = G.stubs.map(s => limbPath(s.line));
    if (lw) { [body, split, disc].forEach(p => stroke(c, p, line, lw)); limbs.forEach(p => stroke(c, p, line, lw * .92)); }
    // 折れた枝の跡（胴の奥から出る）
    G.stubs.forEach((s, i) => { A.bark(c, s.line, bark, rng(G.seed + i, 85), { lod: min(lod, 1) }); const [x, y, k] = s.line[2]; c.save(); c.translate(x, y); c.rotate(s.a + PI / 2); c.fillStyle = wood[1]; c.beginPath(); c.ellipse(0, 0, k, k * .48, 0, 0, TAU); c.fill(); c.fillStyle = wood[3]; c.beginPath(); c.ellipse(-.3, -.2, k * .74, k * .33, 0, 0, TAU); c.fill(); if (lod) { c.fillStyle = wood[1]; c.beginPath(); c.ellipse(0, 0, k * .3, k * .14, 0, 0, TAU); c.fill(); } c.restore(); });
    // 裂けた端：木の中の色
    clip(c, split, () => {
      const a = q[0], g = c.createLinearGradient(0, a[1] - a[2], 0, a[1] + a[2]); g.addColorStop(0, wood[4]); g.addColorStop(.45, wood[2]); g.addColorStop(1, wood[0]); c.fillStyle = g; c.fillRect(-110, -60, 220, 80);
      if (lod) { c.fillStyle = alpha(wood[0], .75); c.beginPath(); tips.forEach((t, i) => { if (i % 2 === 0) sliver(c, t[0], t[1], t[0] + dir * 18, t[1] + (a[1] - t[1]) * .1, 1.5); }); c.fill(); c.fillStyle = alpha(wood[4], .9); c.beginPath(); tips.forEach((t, i) => { if (i % 2) sliver(c, t[0], t[1], t[0] + dir * 14, t[1] - .8, .9); }); c.fill(); }
    });
    // 胴。裂けた側は樹皮がぎざぎざにはがれる
    const S = rng(G.seed, 86), peel = pathOf(p => { const a = q[0], b = F; p.moveTo(b.x + dir * 2, -80); p.lineTo(a[0] + dir * 3, -80); for (let i = 0; i <= 9; i++) p.lineTo(a[0] + dir * (i % 2 ? S.in(5, 12) : S.in(-1, 4)), lerp(a[1] - a[2], a[1] + a[2], i / 9)); p.lineTo(a[0], 40); p.lineTo(b.x + dir * 2, 40); p.closePath(); });
    clip(c, peel, () => {
      const B = A.bark(c, q, bark, rng(G.seed, 87), { lod, level: true, deep: 1.35, coarse: true });
      clip(c, body, () => {
        if (lod) plates(c, G, bark, rng(G.seed, 88), lod);
        if (burnt && !fire) scorch(c, G, rng(G.seed, 89), lod);
        // 樹皮のはがれた所
        if (!burnt && lod) { const S2 = rng(G.seed, 90), [x, y, k] = G.at(S2.in(.72, .86)), w = S2.in(9, 14); c.fillStyle = bark[0]; c.beginPath(); A.leaf(c, x - w - 1.5, y + 1.2, 0, w * 2 + 3, .24); c.fill(); c.fillStyle = wood[3]; c.beginPath(); A.leaf(c, x - w, y, 0, w * 2, .2); c.fill(); c.fillStyle = wood[1]; c.beginPath(); for (let i = 0; i < 4; i++) sliver(c, x - w * .6 + S2.pm(3), y + S2.pm(2), x + w * .6 + S2.pm(3), y + S2.pm(2), .6); c.fill(); }
        const g = c.createLinearGradient(0, -12, 0, 5); g.addColorStop(0, alpha(bark[0], 0)); g.addColorStop(1, alpha(bark[0], .85)); c.fillStyle = g; c.fillRect(-110, -12, 220, 20);
        if (fire) scorch(c, G, rng(G.seed, 89), lod, true);
      });
    });
    end(c, G, wood, bark, disc, rng(G.seed, 91), lod, burnt, fire);
    if (!burnt && !stone) { const cols = air(PALETTE.moss); G.moss.forEach((m, i) => A.moss(c, rng(G.seed + i, 92), ...m, lod, cols, 1.1)); if (lod) fungus(c, G, rng(G.seed, 93), air, line); }
    if (bloom) blossom(c, G, air(PALETTE.green), line, lod, o.grow);
    if (!o.up && !burnt && o.grass !== false) { const S3 = rng(G.seed, 94), g = air(stone ? A.STONE.slice(1, 5) : PALETTE.green.slice(1, 5)); for (let i = 0; i < 7; i++) A.tuft(c, S3.pm(82), 5.5 + S3() * 2, S3.in(6, 13), g, S3, 6); }
    if (bloom && !(o.grow < .7)) A.petals(c, rng(G.seed, 95), 88, 26, lod);
  }
  // 木口の輪郭。わずかにゆがんだ楕円
  function ring(p, F, k, R) { const n = 26, q = [], a = R() * 6; for (let i = 0; i < n; i++) { const t = i / n * TAU, w = 1 + .025 * sin(t * 3 + a) + .02 * sin(t * 5 - a); q.push([F.x + cos(t) * F.rx * k * w + F.cx * F.rx * (1 - k), F.y + sin(t) * F.ry * k * w + F.cy * F.ry * (1 - k)]); } A.smooth(p, q); }
  function end(c, G, wood, bark, disc, R, lod, burnt, fire) {
    const F = G.face, seed = G.seed, lap = (k, h) => { c.fillStyle = h; c.beginPath(); ring(c, F, k, rng(seed, 84)); c.fill(); }, lit = F.dir < 0;
    fill(c, disc, bark[2]); clip(c, disc, () => { c.fillStyle = bark[lit ? 4 : 3]; c.fillRect(F.x - F.rx, F.y - F.ry * 1.1, F.rx * 2, F.ry * .8); c.fillStyle = bark[0]; c.fillRect(F.x - F.rx * 1.1, F.y + F.ry * .5, F.rx * 2.2, F.ry); });
    lap(.87, wood[0]); lap(.835, wood[lit ? 4 : 3]);
    const face = pathOf(p => ring(p, F, .835, rng(seed, 84)));
    clip(c, face, () => {
      const g = c.createLinearGradient(F.x - F.rx, F.y - F.ry, F.x + F.rx * .8, F.y + F.ry); g.addColorStop(0, wood[4]); g.addColorStop(.5, wood[3]); g.addColorStop(1, wood[lit ? 2 : 1]); c.fillStyle = g; c.fillRect(F.x - 30, F.y - 40, 60, 80);
      const T = rng(seed, 96), rings = lod ? 7 : 4;
      for (let i = 1; i <= rings; i++) { c.strokeStyle = alpha(wood[1], i % 2 ? .75 : .45); c.lineWidth = i % 2 ? 1 : .6; c.beginPath(); ring(c, F, .8 * i / (rings + .6) + T.pm(.02), rng(seed, 84)); c.stroke(); }
      lap(.1, wood[1]);
      // 乾いて走った割れ
      c.fillStyle = burnt ? '#120b10' : wood[0]; c.beginPath(); const X = F.x + F.cx * F.rx, Y = F.y + F.cy * F.ry; for (let i = 0; i < (lod ? 4 : 2); i++) { const a = T() * TAU, k = i ? T.in(.4, .7) : .82; sliver(c, X, Y, X + cos(a) * F.rx * k, Y + sin(a) * F.ry * k, i ? .7 : 1.5); } c.fill();
      if (burnt) { const k = c.createRadialGradient(X, Y, 3, X, Y, F.ry); k.addColorStop(0, fire ? '#ff8a3a70' : '#17101400'); k.addColorStop(.5, '#17101466'); k.addColorStop(1, '#100b0ff0'); c.fillStyle = k; c.fillRect(F.x - 30, F.y - 40, 60, 80); }
      c.fillStyle = alpha(bark[0], .35); c.fillRect(F.x - 30, F.y + F.ry * .55, 60, 30);
    });
  }
  // 厚い樹皮のうろこ。横に長い板が重なる
  function plates(c, G, bark, R, lod) {
    const n = lod > 1 ? 30 : 18;
    for (let i = 0; i < n; i++) {
      const [x, y, k] = G.at(R.in(.05, .98)), u = R.in(-.86, .7), Y = y + u * k, l = R.in(7, 17), h = R.in(1.6, 3.2) * sqrt(1 - u * u) + .5, v = u < -.45 ? 4 : u < .1 ? 3 : 2;
      c.fillStyle = bark[0]; c.globalAlpha *= .75; c.beginPath(); c.moveTo(x - l * .5, Y + .9); c.lineTo(x - l * .3, Y + h + 1.1); c.lineTo(x + l * .35, Y + h + .9); c.lineTo(x + l * .55, Y + 1); c.closePath(); c.fill(); c.globalAlpha /= .75;
      c.fillStyle = bark[v]; c.beginPath(); c.moveTo(x - l * .5, Y); c.lineTo(x - l * .22, Y - h * .7); c.lineTo(x + l * .3, Y - h * .6); c.lineTo(x + l * .55, Y + .2); c.lineTo(x + l * .3, Y + h * .7); c.lineTo(x - l * .3, Y + h * .8); c.closePath(); c.fill();
      if (lod > 1) { c.fillStyle = alpha(bark[5], .5); c.beginPath(); sliver(c, x - l * .36, Y - h * .42, x + l * .36, Y - h * .42, .55); c.fill(); }
    }
  }
  // 焼けた樹皮：亀の甲のように割れ、縁だけ灰になる。燃えている間は割れ目の奥が赤い
  function scorch(c, G, R, lod, fire) {
    const cell = pathOf(p => {
      // 木目に沿う長い割れ目。ところどころで途切れる
      const rows = [-.66, -.3, .04, .36, .68], wob = rows.map(() => wave1(R, 9)), at = (j, u) => { const [x, y, k] = G.at(u); return [x, y + (rows[j] + wob[j](u) * .13) * k]; };
      rows.forEach((v, j) => { let u = R.in(0, .08); while (u < .97) { const e = min(1, u + R.in(.12, .34)), n = max(3, floor((e - u) * 34)); for (let i = 0; i <= n; i++) { const [x, y] = at(j, lerp(u, e, i / n)), Y = y + (i % 2 ? R.pm(1.5) : 0); i ? p.lineTo(x, Y) : p.moveTo(x, Y); } u = e + R.in(.025, .1); } });
      // 縦の割れ目は、隣の割れ目までの短いものだけ
      for (let i = 0; i < 17; i++) { const j = i % 4, u = clamp((i + R.in(.1, .9)) / 17, .02, .98), a = at(j, u), b = at(j + 1, clamp(u + R.pm(.022), 0, 1)); p.moveTo(...a); p.lineTo(lerp(a[0], b[0], .5) + R.pm(1.8), lerp(a[1], b[1], .5)); p.lineTo(...(R() < .6 ? b : [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)])); }
    });
    if (fire) {
      // 熾火：下側と割れ目の交わる所ほど明るい
      stroke(c, cell, '#0c070b', 2);
      const glow = (h, base, k) => { const g = c.createLinearGradient(-90, 0, 90, 0), S = rng(G.seed, 98); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, alpha(h, clamp(base + S.pm(k), 0, 1))); return g; };
      const heat = (y0, f) => { c.save(); c.beginPath(); c.rect(-110, y0, 220, 60); c.clip(); f(); c.restore(); };
      if (lod) heat(-27, () => stroke(c, cell, glow('#ff4a1c', .22, .3), 3.6));
      heat(-33, () => stroke(c, cell, glow('#d8481f', .5, .5), 1.7)); heat(-24, () => stroke(c, cell, glow('#ff8f34', .55, .5), 2.1)); if (lod) heat(-17, () => stroke(c, cell, glow('#ffe7a0', .4, .6), .9));
      const g = c.createLinearGradient(0, -22, 0, 4); g.addColorStop(0, '#ff6a2400'); g.addColorStop(1, '#ff6a2458'); c.fillStyle = g; c.fillRect(-110, -44, 220, 52); return;
    }
    c.save(); c.translate(-.7, -.9); stroke(c, cell, alpha('#b8adad', .55), 1.1); c.restore(); stroke(c, cell, '#08060a', 1.5);
    if (!lod) return;
    c.fillStyle = alpha('#d6cdca', .6); c.beginPath(); for (let i = 0; i < 46; i++) { const [x, y, k] = G.at(R()), Y = y - k * R.in(.3, .98), s = R.in(.4, 1.5); c.moveTo(x + s, Y); c.ellipse(x, Y, s, s * .5, 0, 0, TAU); } c.fill();
  }
  // 小さなきのこ
  function fungus(c, G, R, air, line) {
    if (R() < .4) return; const [x, y, k] = G.at(R.in(.12, .3)), cols = air(['#8a5a4a', '#e2b98a', '#fbe9c6']);
    for (let i = 0; i < 3; i++) { const X = x + i * 5.5 + R.pm(1), Y = y + k * (.12 + (i % 2) * .22), w = R.in(3.4, 5); c.fillStyle = line; c.beginPath(); c.ellipse(X, Y, w + .7, w * .5 + .7, 0, PI, 0); c.fill(); c.fillStyle = cols[1]; c.beginPath(); c.ellipse(X, Y, w, w * .52, 0, PI, 0); c.fill(); c.fillStyle = cols[2]; c.beginPath(); c.ellipse(X - w * .2, Y - .2, w * .6, w * .34, 0, PI, 0); c.fill(); c.fillStyle = cols[0]; c.fillRect(X - w, Y - .2, w * 2, 1); }
  }
  // 倒木から伸びた若い芽と花
  function blossom(c, G, cols, line, lod, grow) {
    const R = rng(G.seed, 97), young = cols.map((h, i) => mix(h, '#c8ec7a', .12 + i * .05));
    // 枝の跡からも芽吹く
    const list = [...G.sprouts, ...G.stubs.map(s => ({ x: s.line[2][0], y: s.line[2][1], h: 17, a: s.a, n: 5 }))].sort((a, b) => a.y - b.y);
    list.forEach((s0, i) => {
      const up = A.pop(grow, i / list.length * .7), s = { ...s0, h: s0.h * max(.02, up) }; if (up < .05) return;
      const bend = R.pm(.4), m = [s.x + cos(s.a) * s.h * .5, s.y + sin(s.a) * s.h * .5], e = [m[0] + cos(s.a + bend) * s.h * .5, m[1] + sin(s.a + bend) * s.h * .5], stem = [[s.x, s.y + 2, 1.5], [...m, 1], [...e, .6]];
      const leaves = pathOf(p => { for (let j = 0; j < s.n; j++) { const u = (j + .6) / s.n, x = lerp(s.x, e[0], u), y = lerp(s.y, e[1], u), d = j % 2 ? 1 : -1; A.leaf(p, x, y, s.a + d * R.in(.7, 1.15), R.in(7, 11.5) * up, .37); } });
      stroke(c, limbPath(stem), line, 1.5); stroke(c, leaves, LINE.leaf, 1.6); fill(c, limbPath(stem), young[3]); fill(c, leaves, young[i % 3 ? 4 : 3]);
      if (lod) clip(c, leaves, () => { c.fillStyle = alpha(young[2], .6); c.fillRect(s.x + 1, -90, 40, 100); });
      const col = ['white', 'pink', 'rose'][i % 3]; A.flower(c, e[0], e[1] - 1, R.in(5, 7) * up, col, R() * TAU, R.in(.8, 1), lod);
      if (i % 2) A.flower(c, m[0] + R.pm(6), m[1] + 3, R.in(3.6, 4.8) * up, 'white', R() * TAU, .85, lod); else A.bud(c, m[0] + 3, m[1] - 2, 2.3, 'pink', -.7);
    });
    // 樹皮のくぼみに咲く小花
    for (let i = 0; i < 12; i++) { const [x, y, k] = G.at(R.in(.05, .95)); A.flower(c, x, y + k * R.in(-.72, .55), R.in(2.6, 4.2) * max(.01, A.pop(grow, .3 + i / 20)), R.pick(['white', 'pink', 'white']), R() * TAU, .85, lod); }
  }

  A.kinds.log = { id: 'log', name: '丸太', size: [170, 48], shape, draw, box: G => G.box, states: { normal: '通常', fire: '燃焼', burnt: '焦げ', bloom: '花が咲いた' }, own: ['fire', 'burnt', 'bloom', 'stone'], seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
