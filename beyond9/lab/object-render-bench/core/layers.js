/* 背景の層。1つの層は「小さな手順の並び」で持つ。
     code … 毎フレーム、手順を全部描く
     bake … 実行時に1枚の画像へ焼く（まとめて／分割して）
     file … 書き出した画像を貼る
   場所4か所は本編の背景（back / mid / front）、木立は計測用に組んだ50本の森。 */
(RB => {
  'use strict';
  const { A, H } = RB, P = H.pen, W = A.world, { max, min, ceil, floor, sin, pow, abs, round } = Math, { rng, mix, alpha, lerp, clamp } = A;
  const L = RB.layers = { lod: 2 }, defs = L.defs = {}; // lod … 背景の作り込み。書き出した画像は 2 だけ

  // ---- 本編の場所 ---- 木・岩・しげみを新しい絵で描く差し替えは、3.0-B の研究室と同じ規則
  const AUT = '#ffbc49';
  const dress = (id, fn) => g => {
    const tree = H.kit.tree, rock = H.propArt.rock, bush = H.propArt.bush, o = { cache: false, role: 'scenery', haze: W.AIR[id], lod: L.lod }; let n = 0;
    H.kit.tree = (c, x, y, s, cols, seed) => { const no = 1 + (((seed || 0) * 7 + n++ * 5 + id.length) % 36); c.save(); c.translate(x, y); c.scale(s, s); RB.original(c, 'tree', no, { ...o, season: cols && cols[3] === AUT ? 'autumn' : undefined, far: s < .5 ? .3 : 0 }); c.restore(); };
    H.propArt.rock = (c, e) => RB.original(c, 'rock', 1 + ((e && e.seed || 0) % 6), o); H.propArt.bush = (c, e) => RB.original(c, 'bush', 1 + ((e && e.seed || 0) % 6), o);
    try { g.save(); fn(g); g.restore(); } finally { H.kit.tree = tree; H.propArt.rock = rock; H.propArt.bush = bush; }
  };
  ['court', 'hill', 'forest', 'gorge'].forEach(id => { const d = H.scenes[id]; defs[id] = { back: [dress(id, d.back)], mid: [dress(id, d.mid)], front: [dress(id, d.front)] }; });

  // ---- 木立 ---- 奥から手前へ。far は空気へ溶ける割合
  const GROUPS = [
    { far: .8, k: .5, y: 470, n: 14, gap: 0 }, { far: .62, k: .7, y: 482, n: 10, gap: 70 }, { far: .42, k: .92, y: 498, n: 9, gap: 150 },
    { far: .22, at: [[585, 512, .76], [1128, 512, .78], [405, 526, .95], [1255, 528, .97], [742, 507, .7]] },
    { far: .07, band: 1, at: [[180, 552, 1.12], [1440, 556, 1.14], [545, 570, 1.12], [1085, 574, 1.16]] },
    { far: 0, band: 1, at: [[330, 606, 1.3], [1300, 610, 1.3], [60, 642, 1.46], [1520, 648, 1.48], [500, 668, 1.5], [1180, 676, 1.52]] },
    { far: 0, front: 1, form: 'tall', at: [[-92, 868, 2.3], [1672, 876, 2.35]] }
  ];
  const SKY = ['#d9efe6', '#a7d3c4', '#fff6cf'], AIR = SKY[1]; L.AIR = AIR;
  /* 50本の並び。variety:'few' は、奥行きの組ごとに3種の画像を左右反転も交えて使い回す */
  const groves = {}; L.grove = (variety = 'many') => {
    if (groves[variety]) return groves[variety]; const R = rng(21, 300), few = variety === 'few'; let no = 21; const out = [];
    GROUPS.forEach((g, gi) => {
      const at = g.at || Array.from({ length: g.n }, (_, i) => [(i + .5 + R.pm(.38)) / g.n * 1720 - 60, g.y + R.pm(5), g.k * R.in(.86, 1.15)]);
      at.forEach(([x, y, k], i) => { if (g.gap && abs(x - 860) < g.gap) x += x < 860 ? -g.gap : g.gap; out.push({ kind: 'tree', seed: few ? 21 + gi * 14 + (i % 3) : no, flip: few && i % 2 === 1, x: round(x), y: round(y), k: +k.toFixed(3), far: g.far, band: !!g.band, front: !!g.front, group: gi, form: undefined, lod: g.far > .3 ? 1 : 2 }); no++; });
    });
    return groves[variety] = out.sort((a, b) => a.y - b.y);
  };
  /* 木1本。どの方式でも、ここを通して描く。lod は「品質の比較」のときだけ外から渡す */
  L.tree = (c, it, o = {}) => { c.save(); c.translate(it.x, it.y); c.scale(it.flip ? -it.k : it.k, it.k); A.paint(c, 'tree', it.seed, { role: 'scenery', lod: min(o.lod ?? L.lod, it.lod), far: it.far, haze: AIR, ...(o.cache === false ? { cache: false } : {}) }); c.restore(); };

  const pathAt = y => { const u = clamp((y - 482) / 418, 0, 1); return [845 - sin(u * 2.7 + .2) * 105 * (1 - u * .3) + 20, lerp(15, 238, u * u * .75 + u * .25)]; };
  const blades = (seed, y0, y1, n, far, h, edge) => g => { const R = rng(seed, 301), PAL = A.PALETTE.green.slice(1, 6).map(v => mix(v, AIR, far)); for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + R()) / n), [px, pw] = pathAt(y), x = edge ? px + (i % 2 ? 1 : -1) * pw * R.in(.93, 1.25) : R() * 1640 - 20; if (!edge && abs(x - px) < pw * 1.02) continue; A.tuft(g, x, y, h * R.in(.7, 1.3) * lerp(.55, 1.6, (y - 470) / 430), PAL, R, 7); } };
  const thing = (kind, seed, x, y, k, fade = .2) => g => { g.save(); g.translate(x, y); g.scale(k, k); RB.original(g, kind, seed, { cache: false, lod: L.lod, role: 'scenery', haze: mix(AIR, '#56775a', .5), fade }); g.restore(); };
  const sky = g => { const G = g.createLinearGradient(0, 0, 0, 480); G.addColorStop(0, mix(SKY[0], AIR, .5)); G.addColorStop(.75, mix(SKY[0], SKY[2], .6)); G.addColorStop(1, SKY[0]); g.fillStyle = G; g.fillRect(0, 0, 1600, 900); P.glow(g, 850, 330, 430, '#fffbe0', .62); };
  const mist = (y, a) => g => { const f = g.createLinearGradient(0, y - 130, 0, y + 12); f.addColorStop(0, alpha(SKY[0], 0)); f.addColorStop(1, alpha(mix(SKY[0], SKY[2], .4), a)); g.fillStyle = f; g.fillRect(0, y - 130, 1600, 145); };
  const ground = g => {
    const D = g.createLinearGradient(0, 470, 0, 900); D.addColorStop(0, '#a9cb7e'); D.addColorStop(.3, '#4f8f52'); D.addColorStop(1, '#1d5140'); g.fillStyle = D; g.beginPath(); g.moveTo(0, 496); g.bezierCurveTo(400, 478, 1100, 500, 1600, 484); g.lineTo(1600, 900); g.lineTo(0, 900); g.fill();
    const R = rng(21, 302), wob = A.wave1(R, 9), wob2 = A.wave1(R, 13), side = (d, w) => { const q = []; for (let i = 0; i <= 20; i++) { const y = lerp(488, 912, pow(i / 20, 1.3)), [x, r] = pathAt(y); q.push([x + d * r * (w + (d > 0 ? wob : wob2)(i / 20) * .07), y]); } return q; };
    [['#6b6040', 1.03], ['#94804f', .95], ['#b7a06c', .72], ['#ceba87', .4]].forEach(([h, w]) => { g.fillStyle = h; g.beginPath(); const l = side(-1, w), q = side(1, w).reverse(); g.moveTo(...l[0]); A.along(g, l); g.lineTo(...q[0]); A.along(g, q); g.fill(); });
    for (let i = 0; i < 110; i++) { const y = R.in(510, 895), [x, r2] = pathAt(y), k = lerp(1, 4, (y - 490) / 410); g.fillStyle = R() < .5 ? '#77674788' : '#ece0bb88'; g.beginPath(); g.ellipse(x + R.pm(r2 * .85), y, k * R.in(.6, 1.7), k * .5, 0, 0, 7); g.fill(); }
    const spot = (n, h, a0, a1, y0) => { for (let i = 0; i < n; i++) { const y = R.in(y0, 890), k = lerp(9, 52, (y - 490) / 410) * R.in(.4, 1.6); P.at(g, R() * 1600, y, [1, .2], 0, () => P.glow(g, 0, 0, k * 1.6, h, R.in(a0, a1))); } };
    g.globalCompositeOperation = 'multiply'; spot(60, '#2d6a55', .3, .6, 520); g.globalCompositeOperation = 'soft-light'; spot(120, '#fff3b0', .16, .5, 505); g.globalCompositeOperation = 'source-over';
  };
  // 頭上に張り出す枝
  const boughs = g => {
    const R = rng(21, 303), leaf = A.PALETTE.green, up = [];
    for (let i = 0; i < 34; i++) { const u = (i + R()) / 34, x = u * 1700 - 50, s = pow(abs(u - .52) * 2, 1.7), y = -26 + s * 128 * R.in(.45, 1.15) + R.pm(16); up.push({ x, y, z: R(), r: R.in(46, 68), light: -.15 + y / 260 * -.5 + R.pm(.25), size: R.in(15, 20), n: 92, squash: .7 }); }
    for (const [x0, x1, y1] of [[-40, 430, 62], [1650, 1160, 56]]) { const q = [[x0, y1 - 50, 11], [lerp(x0, x1, .4), y1 - 22, 8], [lerp(x0, x1, .75), y1 - 4, 5], [x1, y1 + 12, 1.5]]; A.bark(g, q, A.PALETTE.bark.map(v => mix(v, '#2b1f2c', .35)), R, { lod: 1 }); for (let i = 0; i < 6; i++) { const u = .42 + i * .125; up.push({ x: lerp(x0, x1, u), y: y1 - 26 + u * 34 + R.pm(12), z: R(), r: R.in(34, 48) * (1.25 - u * .35), light: R.in(-.35, .15), size: R.in(14, 18), n: 62, squash: .72 }); } }
    up.sort((p, q) => p.y - q.y).forEach(k => { const l = A.cluster(R, k); l.forEach(f => { f.mark = R() < .3; }); A.core(g, k, leaf[0], R); A.paintLeaves(g, l, leaf.map((v, i) => mix(v, i > 3 ? SKY[2] : '#17363c', i > 3 ? .18 : .12)), L.lod); });
  };
  const nearGrass = [thing('bush', 2, 205, 838, 1.9), thing('bush', 5, 1420, 850, 2), blades(5, 770, 905, 190, 0, 15), blades(6, 770, 900, 60, 0, 15, 1)];
  const soil = [ground, blades(1, 496, 560, 210, .3, 10), blades(2, 500, 640, 70, .2, 11, 1)];
  const litter = [thing('bush', 3, 1210, 566, .9), thing('bush', 1, 660, 548, .75, .35), thing('bush', 4, 180, 676, 1.25, .1), thing('rock', 4, 1400, 640, .9), blades(3, 560, 720, 230, .06, 13), blades(4, 620, 800, 80, 0, 13, 1)];
  const trees = (variety, pick) => L.grove(variety).filter(pick).map(it => g => L.tree(g, it, { cache: false }));
  const farRow = (variety, only) => { const row = i => trees(variety, t => t.group === i); return only ? [mist(470, .66), mist(482, .5), mist(498, .34)] : [...row(0), mist(470, .66), ...row(1), mist(482, .5), ...row(2), mist(498, .34)]; };
  /* 木立の層は、木をどこまで背景へまとめるかで3通り
       each  … 木は1枚も含めない（木50本は1本ずつ）
       bands … フィンが歩く帯の10本だけ1本ずつ。残り40本は奥と手前の層へ
       sheet … 手前の2本を除く48本を、すべて1枚に入れる */
  const lazy = f => { let v; return { get steps() { return v = v || f(); } }; };
  defs.grove = {
    sky: [sky], land: [...soil, ...litter], canopy: [...nearGrass, boughs],
    back: lazy(() => [sky, ...farRow('many'), ...soil, ...trees('many', t => t.group === 3), ...litter]),
    front: lazy(() => [...trees('many', t => t.front), ...nearGrass, boughs]),
    sheet: lazy(() => [sky, ...farRow('many'), ...soil, ...trees('many', t => t.group === 3), ...litter, ...trees('many', t => t.band)])
  };
  L.steps = (id, name) => { const d = defs[id][name]; return Array.isArray(d) ? d : d.steps; };
  L.code = (c, id, name) => { const route = RB.route, keep = { ...route }; Object.assign(route, { mode: 'code', tree: null, log: null }); L.steps(id, name).forEach(f => { c.save(); f(c); c.restore(); }); Object.assign(route, keep); };

  // ---- 実行時に焼く ----
  const baked = new Map(); L.baked = baked; L.meter = { bakes: 0, ms: 0 }; L.keepScenes = 2;
  const name = (id, n, q) => id + '/' + n + '#' + L.lod + '@' + q.toFixed(3);
  const blank = q => { const cv = P.canvas(round(1600 * q), round(900 * q)), g = cv.getContext('2d'); g.scale(q, q); g.imageSmoothingQuality = 'high'; return [cv, g]; };
  L.bake = (id, n, q) => {
    const key = name(id, n, q); let b = baked.get(key); if (b) { baked.delete(key); baked.set(key, b); return b; }
    const t0 = performance.now(), [cv, g] = blank(q); L.code(g, id, n); b = { cv, id }; baked.set(key, b); L.meter.bakes++; L.meter.ms += performance.now() - t0; return b;
  };
  // 分割して焼くための仕事の列。全部終わるまで、できかけの層は使わない
  L.jobs = (id, n, q) => {
    const key = name(id, n, q), lod = L.lod; if (baked.has(key)) return []; let cv, g;
    const inside = f => () => { const r = RB.route, k = { ...r }, was = L.lod; Object.assign(r, { mode: 'code', tree: null, log: null }); L.lod = lod; g.save(); f(g); g.restore(); L.lod = was; Object.assign(r, k); };
    return [() => { [cv, g] = blank(q); }, ...L.steps(id, n).map(inside), () => { baked.set(key, { cv, id }); L.meter.bakes++; }];
  };
  // 場面を keepScenes 個まで残す。大きさの違う古い層は、すぐ捨てる
  L.trim = (id, q) => { const ids = [...new Set([...baked.values()].map(b => b.id))].reverse().filter(v => v !== id), live = new Set([id, ...ids.slice(0, L.keepScenes - 1)]), tail = '@' + q.toFixed(3); for (const [k, b] of baked) if (!live.has(b.id) || !k.endsWith(tail)) { b.cv.width = b.cv.height = 0; baked.delete(k); } };
  L.clear = () => { baked.forEach(b => { b.cv.width = b.cv.height = 0; }); baked.clear(); L.meter = { bakes: 0, ms: 0 }; };
  Object.defineProperty(L, 'pixels', { get: () => [...baked.values()].reduce((n, b) => n + b.cv.width * b.cv.height, 0) });

  // ---- 書き出した層 ----
  L.file = (id, n) => { const e = RB.FILES.layers[id + '/' + n]; return e && { ...e, f: RB.files.format === 'lossy' ? e.lossy : e.f }; };
  /* 層を1枚置く。書き出した画像が無いときは、実行時に焼いた画像で代わりをする */
  L.put = (c, id, n, how, q) => {
    if (how === 'code') return L.code(c, id, n);
    if (how === 'file') { const e = L.file(id, n), bmp = e && RB.files.get(e.f); if (bmp) { c.drawImage(bmp, e.x, e.y, e.w / e.q, e.h / e.q); return; } RB.keep.meter.fallback++; }
    c.drawImage(L.bake(id, n, q).cv, 0, 0, 1600, 900);
  };
})(RenderBench);
