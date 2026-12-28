/* しげみ。枝の骨組みに葉の房を付け、奥・中・手前の3層で描く。
   どの状態も同じ枝・同じ房から作るので、焦げても石になっても、元のしげみの形が分かる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs } = Math;
  const store = new Map();

  function shape(seed) {
    if (store.has(seed)) return store.get(seed);
    const R = rng(seed, 61), W = R.in(45, 50), H = R.in(56, 64), lean = R.pm(.16), peak = R.pm(.3), n = 11 + floor(R() * 3), tufts = [], stems = [];
    // 房の置き場所：低い山なり。頂は左右どちらかへ寄る
    const spots = [];
    for (let i = 0; i < 260 && spots.length < n; i++) {
      const x = R.pm(1), top = (1 - Math.pow(abs(x - peak * .5), 2.1) * .72) * (x > peak ? R.in(.82, 1) : R.in(.86, 1)), y = R.in(.17, .84) * max(.36, top), z = R.pm(1), r = R.in(12, 16.5);
      const px = x * (W - r * .62), py = -y * H;
      if (spots.some(s => hypot(s.x - px, s.y - py, (s.z - z) * 9) < 13.5)) continue;
      spots.push({ x: px, y: py, z, r });
    }
    // 株もとを隠す低い房
    for (let i = 0; i < 4; i++) spots.push({ x: (i - 1.5) * W * .36 + R.pm(5), y: -R.in(6, 10), z: R.in(.5, 1), r: R.in(8.5, 11) });
    spots.sort((a, b) => a.z * 16 + a.y * .55 - b.z * 16 - b.y * .55);
    spots.forEach((s, i) => {
      const nx = s.x / W, ny = (s.y + H * .5) / (H * .5), light = clamp(-nx * .46 - ny * .72 + s.z * .3, -1, 1.1), q = rng(seed * 97 + i, 62);
      const cover = spots.reduce((k, u, j) => k + (j > i && hypot(u.x - s.x, u.y - s.y + 9) < 15 ? .16 : 0), 0);
      const t = { ...s, light: light * .92 + .2 - cover, size: R.in(7.7, 9.3), n: floor(s.r * s.r / 5.1), squash: R.in(.76, .9), warm: R.pm(1) };
      t.leaves = A.cluster(q, t).filter(f => f.y + max(0, sin(f.a)) * f.l < 5.5); t.leaves.forEach(f => { f.skip = q() < .4; f.mark = q() < .6; f.keep = q(); f.curl = q.pm(1); });
      tufts.push(t);
    });
    const root = R.pm(6);
    spots.forEach((s, i) => { if (i % 5 === 4 || s.r < 11.5) return; const bx = root + s.x * .16 + R.pm(4), k = R.pm(5); stems.push([[bx, 3, R.in(1.7, 2.4)], [lerp(bx, s.x, .3) + k, s.y * .38, 1.9], [lerp(bx, s.x, .7) + k * .6, s.y * .74, 1.3], [s.x, s.y - s.r * .3, .55]]); });
    // 枝先の小枝。焦げたときに見える
    const twigs = [], curled = []; stems.forEach((q, i) => { const S = rng(seed * 31 + i, 63); for (let j = 0; j < 4; j++) { const k = q[1 + (j % 3)], a = -PI / 2 + S.pm(1.25) + lean, l = S.in(6, 14), m = S.pm(.5); twigs.push([[k[0], k[1], k[2] * .62], [k[0] + cos(a) * l * .55, k[1] + sin(a) * l * .55, .6], [k[0] + cos(a + m) * l, k[1] + sin(a + m) * l, .2]]); if (S() < .42) curled.push({ x: k[0] + cos(a + m) * l, y: k[1] + sin(a + m) * l, a: S.in(.25, 1.35) + (S() < .5 ? .9 : 0), l: S.in(5, 8.5), v: S.in(.8, 4.2), edge: 1 }); } });
    // 花の位置。通常はこのうちの少しだけ、開花では全部を使う
    // 花は株ごとに寄り集まり、大きな花のまわりへ小さな花が付く。葉だけの所も残す
    const F = rng(seed, 64), flowers = [], hearts = tufts.filter(t => t.z > -.5 && t.y < -13);
    for (let i = 0; i < 1100 && flowers.length < 42; i++) {
      const t = hearts[floor(F() * hearts.length)], a = F() * TAU, u = F(), d = u * t.r * 1.05, x = t.x - t.r * .12 + cos(a) * d, y = t.y - t.r * .22 + sin(a) * d * .8;
      if (y > -9 || hypot(x - t.x, (y - t.y) * 1.15) > t.r * .86) continue;
      const r = lerp(6.9, 3.1, u) * F.in(.88, 1.1);
      if (flowers.some(f => hypot(f.x - x, f.y - y) < (f.r + r) * .74)) continue;
      flowers.push({ x, y, r, rot: F() * TAU, tilt: F.in(.72, 1), tone: F(), light: t.light });
    }
    const few = flowers.filter(f => f.light > -.1).slice(0, 5 + floor(F() * 3));
    const G = { seed, W, H, tufts, stems, twigs, curled, flowers, few, box: { x0: -66, x1: 66, y0: -78, y1: 14 }, anchors: { top: [peak * W * .5, -H], mid: [0, -H * .5] } };
    if (store.size > 60) store.delete(store.keys().next().value); store.set(seed, G); return G;
  }

  const STONE = ['#3d3a4c', '#5f5c70', '#85828f', '#a9a6ac', '#c9c6c3', '#e8e3d8'];
  const SCORCH = ['#1c141c', '#33232a', '#4d3432', '#6e4a37', '#96673f', '#bd8d55'];
  const BLOOMING = ['#17504f', '#23705a', '#3f9558', '#74b75a', '#aed66d', '#e4ee96'];

  function draw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', state = o.state || 'normal', burnt = state === 'burnt', stone = state === 'stone', bloom = state === 'bloom';
    const air = cols => tone(cols, role, o.haze, o.fade), leaves = air(stone ? STONE : burnt ? SCORCH : bloom ? BLOOMING : PALETTE.green), wood = air(stone ? STONE : burnt ? PALETTE.char : PALETTE.bark), line = stone ? LINE.rock : burnt ? LINE.char : LINE.leaf;
    const R = rng(G.seed, 65);
    if (!o.up) { c.fillStyle = '#241c3460'; c.beginPath(); c.ellipse(0, 2.6, burnt ? 34 : 45, 4, 0, 0, TAU); c.fill(); }
    if (burnt) ash(c, rng(G.seed, 66), 46, lod);
    // 焦げたときの葉は、小枝の先に縮れて残るものだけ
    const sets = burnt ? [G.curled] : G.tufts.map(t => t.leaves);
    // 対象として置くときだけ、葉先の形に沿った外周線を引く
    if (role === 'target') { const p = new Path2D(); sets.forEach(l => l.forEach(f => { if (f.edge || burnt) A.leaf(p, f.x, f.y, f.a, f.l, .36); })); if (!burnt) G.tufts.forEach(t => { p.moveTo(t.x + t.r * .8, t.y); p.ellipse(t.x, t.y, t.r * .8, t.r * .68, 0, 0, TAU); }); stroke(c, p, line, burnt ? 1.3 : 2.1); }
    const thin = q => q.map(p => [p[0], p[1], p[2] * .78]), bare = burnt ? [...G.stems.map(thin), ...G.twigs] : G.stems;
    const limbs = list => { list.forEach(q => stroke(c, limbPath(q), line, burnt ? 1.3 : 1.5)); list.forEach(q => { fill(c, limbPath(q), wood[burnt ? 2 : 1]); if (lod) fill(c, limbPath(q, -1, -.15), wood[burnt ? 3 : 3]); }); };
    if (!burnt) limbs(bare);
    // 枝は、奥の房と手前の房の間に通す。手前の葉が上からかぶさり、ところどころだけ見える
    const mid = floor(G.tufts.length * .5), veins = rng(G.seed, 68);
    G.tufts.forEach((t, i) => {
      if (burnt) return;
      if (i === mid && lod) G.stems.forEach(q => { if (veins() < .48) return; stroke(c, limbPath(q), leaves[0], 1.4); fill(c, limbPath(q), wood[1]); fill(c, limbPath(q, -1, -.15), wood[3]); });
      const back = t.z < -.35, cols = back ? leaves.map((h, k) => mix(h, leaves[0], .34 - k * .02)) : t.light > .1 ? leaves.map(h => mix(h, stone ? '#fff6e0' : '#ffe26a', min(.12, t.light * .14))) : leaves;
      if (i < mid || t.y < -G.H * .45) A.core(c, i < mid ? t : { ...t, r: t.r * .8 }, mix(cols[0], cols[1], back ? .1 : .45), rng(G.seed * 5 + i, 67));
      A.paintLeaves(c, sets[i], cols, lod, .37);
    });
    if (burnt) { limbs(bare); sets.forEach(l => A.paintLeaves(c, l, leaves, min(lod, 1), .22)); if (lod) grey(c, G, wood); }
    // 花
    const list = bloom ? G.flowers.slice().sort((a, b) => a.y - b.y) : burnt ? [] : G.few;
    if (bloom) spray(c, G, leaves, wood, line, lod, o.grow); // 花の房より先に描き、枝の根もとを隠す
    if (bloom && !(o.grow < .7)) petals(c, rng(G.seed, 69), 60, 24, lod);
    list.forEach((f, i) => {
      const col = stone ? 'stone' : bloom ? (f.tone < .5 ? 'white' : f.tone < .84 ? 'pink' : 'rose') : 'white', r = (bloom ? f.r * 1.08 : 3.5) * (bloom ? A.pop(o.grow, (f.y + G.H) / G.H * .4 + f.tone * .6) : 1);
      if (r < .2) return;
      if (bloom && lod && f.light < .5) { c.fillStyle = alpha(leaves[0], .45); c.beginPath(); c.ellipse(f.x + 1, f.y + 1.6, r * .95, r * .8, 0, 0, TAU); c.fill(); }
      A.flower(c, f.x, f.y, r, col, f.rot, f.tilt, lod, line);
    });
    if (stone && lod) { const q = rng(G.seed, 70); c.strokeStyle = alpha(LINE.rock, .75); c.lineWidth = .8; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { let x = q.pm(28), y = -q.in(18, 46), a = q() * TAU; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { a += q.pm(.7); x += cos(a) * 4; y += sin(a) * 4; c.lineTo(x, y); } c.stroke(); } }
    // 足もと
    if (!o.up && !burnt && o.grass !== false) { const q = rng(G.seed, 71), g = air(stone ? STONE.slice(1, 5) : PALETTE.green.slice(1, 5)); for (let i = 0; i < 5; i++) A.tuft(c, (i % 2 ? 1 : -1) * G.W * q.in(.4, .94), 4.5 + q() * 1.5, q.in(5, 9), g, q, 5); }
  }
  function spray(c, G, leaves, wood, line, lod, grow) {
    const q = rng(G.seed, 72), n = 5;
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * 2 - 1, x = u * G.W * .72, y = -G.H * (.72 - abs(u) * .34), up = A.pop(grow, .35 + abs(u) * .3), l = q.in(13, 20) * max(.05, up), a = -PI / 2 + u * .75 + q.pm(.18), m = [x + cos(a) * l * .55 - u * 1.5, y + sin(a) * l * .55], e = [x + cos(a + u * .4) * l, y + sin(a + u * .4) * l];
      const stem = [[x, y + 5, .9], [...m, .7], [...e, .45]]; stroke(c, limbPath(stem), line, 1); fill(c, limbPath(stem), leaves[2]);
      const lf = [[m[0], m[1], a - .9, 7], [m[0], m[1], a + .8, 6.5], [lerp(x, m[0], .4), lerp(y, m[1], .4), a - .7, 6]], p = new Path2D(); lf.forEach(f => A.leaf(p, ...f, .36)); stroke(c, p, line, 1); fill(c, p, leaves[i % 2 ? 3 : 4]);
      if (up < .3) continue;
      A.flower(c, e[0], e[1], q.in(4.6, 6) * up, i % 2 ? 'white' : 'pink', q() * TAU, .92, lod, line); A.bud(c, m[0] + cos(a + .9) * 6, m[1] + sin(a + .9) * 6, 2.2, 'rose', a + .6);
    }
  }
  // 地面に散った花びら
  function petals(c, R, w, n, lod) { ['#fffdf6', '#ffc2d2', '#f4a0b9'].forEach((h, k) => { c.fillStyle = h; c.beginPath(); for (let i = 0; i < (lod ? n : n / 2) / 3; i++) { const x = R.pm(w), y = 4.5 + R.in(-1, 6), a = R.pm(.5); c.moveTo(x, y); c.ellipse(x, y, R.in(1.6, 2.6), R.in(.8, 1.2), a, 0, TAU); } c.fill(); }); }
  // 焦げ跡と灰
  function ash(c, R, w, lod) {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, w); g.addColorStop(0, '#1b1218b8'); g.addColorStop(.6, '#1b121866'); g.addColorStop(1, '#1b121800'); c.save(); c.translate(0, 3.5); c.scale(1.12, .19); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore();
    for (const [h, n] of [['#3a2a2e', 14], ['#9b9198', 16], ['#cfc6c6', 8]]) { c.fillStyle = h; c.beginPath(); for (let i = 0; i < (lod ? n : n / 2); i++) { const a = R() * TAU, r = sqrt(R()), x = cos(a) * w * r, y = 4 + sin(a) * 5.5 * r, k = R.in(.6, 1.9); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .5, 0, 0, TAU); } c.fill(); }
  }
  // 枝の背に残る灰色の縁
  function grey(c, G, wood) { c.fillStyle = alpha('#b9aeb4', .8); c.beginPath(); G.stems.forEach(q => { for (let i = 1; i < 3; i++) sliver(c, q[i][0] - q[i][2] * .7, q[i][1], q[i + 1][0] - q[i + 1][2] * .7, q[i + 1][1], .7); }); c.fill(); }

  Object.assign(A, { petals, ash, STONE });
  A.kinds.bush = { id: 'bush', name: 'しげみ', size: [100, 64], shape, draw, box: G => G.box, states: { normal: '通常', bloom: '開花', burnt: '焦げ', stone: '石化' }, own: ['bloom', 'burnt', 'stone'], seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
