/* 研究室の舞台。本編の描画順（背景 → 影 → 物 → 光 → 前景）を同じ式で再現し、
   新しい素材と現行の絵を同じ条件で並べる。本編のファイルは読むだけで書き換えない。 */
((A, H) => {
  'use strict';
  const P = H.pen, { sin, cos, PI, max, min, hypot, floor, ceil, abs, pow } = Math, clamp = A.clamp;
  const W = A.world = {};
  const depth = y => clamp(.9 + (y - 430) / 200 * .16, .84, 1.1);
  W.depth = depth; W.GROW = 1.46;

  /* 展示する状態と、本編で実際に立つ旗の対応（js/laws.js より）。
     grown は大きさの段。石に「大きくする」を2回かけた段が 2。 */
  W.STATES = {
    rock: { normal: ['通常', {}], hurt: ['ひび', { hurt: 1 }], hot: ['焼け石', { fire: 1 }] },
    stone: { normal: ['通常', {}], up: ['浮遊', { up: 1 }], big: ['巨大化', {}, 2] },
    bush: { normal: ['通常', {}], bloom: ['開花', { flower: 1 }], burnt: ['焦げ', { burnt: 1 }], stone: ['石化', { stone: 1 }] },
    log: { normal: ['通常', {}], fire: ['燃焼', { fire: 2, burnt: 1 }], burnt: ['焦げ', { burnt: 1 }], bloom: ['花が咲いた', { flower: 1 }] },
    tree: { normal: ['緑', {}], autumn: ['紅葉', {}] }
  };
  W.AIR = { court: '#8d9c8c', hill: '#93a884', forest: '#4f7468', gorge: '#93a0a4', town: '#9a998c', paper: '#c3c2b2' };
  const LEAF = ['#155058', '#237658', '#60ac55', '#b5df61'], AUT = ['#682d45', '#b74835', '#e77832', '#ffbc49'];
  const TINT = s => s.stone ? 'rgba(150,146,164,.86)' : s.burnt ? 'rgba(48,34,40,.72)' : null;

  /* 1点の見え方。it＝{kind,x,y,seed,state,role,k(配置倍率),flip,from,mix} */
  W.view = (it, t = 0) => {
    const [, s, grown = 0] = (W.STATES[it.kind] || W.STATES.tree)[it.state || 'normal'] || ['', {}], still = it.still;
    const up = s.up ? 74 + (still ? 0 : sin(t * 1.7 + it.x * .01) * 9) : 0;
    const mag = pow(W.GROW, grown), k = (it.k || 1) * mag * (it.flat ? 1 : depth(it.y));
    return { s, k, mag, h: up * (it.lift ?? 1), r: s.up && !still ? sin(t * 1.2 + it.x) * .07 : 0 };
  };
  const dim = it => it.kind === 'tree' ? [270, 312] : A.kinds[it.kind] ? A.size(it.kind) : [H.things[it.kind].w, H.things[it.kind].h];
  W.dim = dim;
  W.rect = (it, t) => { const v = W.view(it, t), [w, h] = dim(it); return { x: it.x - w * v.k / 2, y: it.y - v.h - h * v.k, w: w * v.k, h: h * v.k }; };

  // 本編 stage.js の shadow() と同じ影。新旧とも、これを1回だけ描く
  W.shadow = (c, it, t) => {
    if (it.kind === 'tree') return;
    const v = W.view(it, t), [w, h] = dim(it), bw = w * v.k, bh = h * v.k, k = clamp(1 - v.h / 420, .4, 1), g = max(12, bw * .56 * k), soft = it.role === 'scenery' ? .6 : 1;
    if (v.s.fire) P.at(c, it.x, it.y, [1, .31], 0, () => P.glow(c, 0, 0, g * 2.8, '#ff8737', .46 * k));
    if (v.h < 18 && bh > 30) P.e(c, it.x + g * .22, it.y + 4, g * 1.12, g * .24, 'rgba(47,28,70,.12)', null, 0, .11);
    P.e(c, it.x, it.y + 1, g * .72, max(4, g * .16), P.a('#241534', .3 * k * k * soft));
  };
  const lap = P.canvas(4, 4), lg = lap.getContext('2d');
  // 現行の絵。色の重ね塗り・炎・ひびの線まで本編と同じ順で重ねる
  function former(c, it, v, t) {
    const s = v.s, d = H.things[it.kind] || {}, [w, h] = dim(it);
    if (it.kind === 'tree') { H.kit._tree(c, 0, 0, 1, it.state === 'autumn' ? AUT : LEAF, it.seed || 3, {}); return; }
    const art = g => H.propArt[it.kind](g, { t, s, d, seed: it.seed || 0, size: 1 + (W.STATES[it.kind]?.[it.state]?.[2] || 0), open: 0, mood: 'calm', pale: 0, lostC: 0 });
    // 本編 stage.js の tintOf と同じ順。岩と石は生まれつき石(tera)なので、熱すると橙色が重なる
    const tint = /tera/.test(d.tags || '') ? (s.burnt ? TINT({ burnt: 1 }) : s.fire ? 'rgba(255,96,36,.5)' : null) : TINT(s);
    if (!tint) art(c);
    else {
      const m = c.getTransform(), q = clamp(hypot(m.a, m.b), .5, 6), ww = ceil(w * 1.7 * q), hh = ceil((h * 1.7 + 40) * q);
      lap.width = ww; lap.height = hh; lg.setTransform(q, 0, 0, q, ww / 2, hh - 20 * q); art(lg); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-atop'; lg.fillStyle = tint; lg.fillRect(0, 0, ww, hh); lg.globalCompositeOperation = 'source-over';
      c.drawImage(lap, -ww / 2 / q, 20 - hh / q, ww / q, hh / q);
    }
    if (s.hurt) P.p(c, `M${-w * .12 | 0} ${-h * .8 | 0}L${w * .06 | 0} ${-h * .55 | 0}L${-w * .1 | 0} ${-h * .36 | 0}L${w * .1 | 0} ${-h * .1 | 0}`, null, 'rgba(40,20,50,.8)', 4);
  }
  // 本編が受け持つ演出：浮く輪、炎。どちらの版でも同じ関数を通す
  function common(c, it, s, t) {
    const d = H.things[it.kind] || {}, [w, h] = dim(it); if (it.kind === 'tree') return;
    H.magic.surface(c, { s, d, kind: it.kind }, w, h, t);
    if (s.fire && !['rock', 'stone'].includes(it.kind)) { const n = w > 150 ? 3 : w > 90 ? 2 : 1; for (let i = 0; i < n; i++) H.beastArt.flame(c, n === 1 ? 0 : (i - (n - 1) / 2) * w * .34, -h * .45, s.fire > 1 ? 1.5 : 1, t + i); }
  }
  W.draw = (c, it, t, o = {}) => {
    if (it.kind === 'fin') { Cast.actor(c, 'fin', it.x, it.y, 274 * (it.k || 1), { t: it.still ? 0 : t, still: !!it.still, lod: o.lod ?? 2, turn: it.turn || 0, look: it.look || 0, mood: it.mood || 'normal', pose: it.pose || 'idle' }); return; }
    const v = W.view(it, t), [, h] = dim(it), fresh = it.ver !== 'old' && A.kinds[it.kind];
    c.save(); c.translate(it.x, it.y - v.h);
    if (v.r) { c.translate(0, -h * v.k / 2); c.rotate(v.r); c.translate(0, h * v.k / 2); }
    c.scale(v.k * (it.flip ? -1 : 1), v.k);
    if (!fresh) former(c, it, v, t);
    else {
      const r = A.resolve(it.kind, v.s), role = it.role || (it.kind === 'tree' ? 'scenery' : 'target');
      const op = { state: r.state, up: v.h > 4 && r.up, role, lod: o.lod ?? 2, cache: o.cache, mag: v.mag, season: it.state === 'autumn' ? 'autumn' : undefined, haze: role === 'scenery' ? o.air : undefined, fade: it.fade, far: it.far, shadow: it.shadow, grow: it.grow };
      // しげみは根もとを軸に、わずかに揺れる。石になったら止まる
      if (it.kind === 'bush' && !it.still && r.state !== 'stone') c.transform(1, 0, sin(t * 1.3 + it.x) * .012, 1, 0, 0);
      A.paint(c, it.kind, it.seed || 1, op);
      if (r.state === 'hot' || r.state === 'fire') { const p = .5 + .5 * sin(t * 2.1 + it.x); P.glow(c, 0, -h * .3, h * 1.15, '#ff7a2c', .1 + p * .1); }
      common(c, it, r.rest, t); c.restore(); return;
    }
    common(c, it, v.s, t); c.restore();
  };

  // ---- 背景 ----
  const boards = new Map(); H.kit._tree = H.kit.tree;
  const seeds = {}; let count = 0;
  /* 新しい木の版は、背景を焼くあいだだけ呼び出し先を差し替える。
     木の位置・大きさ・季節は現行のまま。終わったら必ず元へ戻す。 */
  function swapped(id, on, fn) {
    if (!on) return fn();
    const tree = H.kit.tree, rock = H.propArt.rock, bush = H.propArt.bush; let n = 0;
    H.kit.tree = (c, x, y, s, cols, seed) => { const no = 1 + (((seed || 0) * 7 + n++ * 5 + id.length) % 36); c.save(); c.translate(x, y); c.scale(s, s); A.paint(c, 'tree', no, { cache: false, lod: 2, role: 'scenery', season: cols && cols[3] === AUT[3] ? 'autumn' : undefined, far: s < .5 ? .3 : 0, haze: W.AIR[id] }); c.restore(); };
    H.propArt.rock = (c, e) => A.paint(c, 'rock', 1 + ((e && e.seed || 0) % 6), { cache: false, role: 'scenery', haze: W.AIR[id] });
    H.propArt.bush = (c, e) => A.paint(c, 'bush', 1 + ((e && e.seed || 0) % 6), { cache: false, role: 'scenery', haze: W.AIR[id] });
    try { return fn(); } finally { H.kit.tree = tree; H.propArt.rock = rock; H.propArt.bush = bush; }
  }
  W.board = (id, fresh, q) => {
    const key = [id, fresh ? 1 : 0, q].join(); if (boards.has(key)) { const b = boards.get(key); boards.delete(key); boards.set(key, b); return b; }
    while (boards.size >= 3) { const k = boards.keys().next().value, b = boards.get(k); b.a.width = b.f.width = 0; boards.delete(k); }
    const d = H.scenes[id], make = fns => { const cv = P.canvas(1600 * q, 900 * q), g = cv.getContext('2d'); g.scale(q, q); fns.forEach(f => { if (f) { g.save(); f(g); g.restore(); } }); return cv; };
    const b = swapped(id, fresh, () => ({ a: make([d.back, d.mid]), f: make([d.front]) })); boards.set(key, b); return b;
  };
  W.clearBoards = () => { boards.forEach(b => { b.a.width = b.f.width = 0; }); boards.clear(); };
  Object.defineProperty(W, 'boardBytes', { get: () => [...boards.values()].reduce((n, b) => n + 4 * (b.a.width * b.a.height + b.f.width * b.f.height), 0) });

  // ---- 光 ---- 本編 lightmap() と同じ考え方の、小さな乗算画像
  const AMB = { day: null, dusk: '#f2b48e', night: '#5560a4' }, lm = P.canvas(200, 113), lc = lm.getContext('2d');
  W.ambient = (id, time) => { const d = H.scenes[id]; return !d || d.out ? AMB[time] : time === 'night' ? P.mix(d.amb || '#ffffff', '#4a4e90', .6) : time === 'dusk' ? P.mix(d.amb || '#ffffff', '#f0a878', .4) : d.amb; };
  W.light = (c, id, time, items, t, w = 1600, h = 900) => {
    const amb = W.ambient(id, time); if (!amb) return; // id が無いときは屋外の光だけ
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.fillStyle = amb; lc.fillRect(0, 0, 200, 113); lc.setTransform(200 / w, 0, 0, 113 / h, 0, 0); lc.globalCompositeOperation = 'lighter';
    const d = H.scenes[id]; if (d && !(d.out && time !== 'night')) (d.lights || []).forEach(q => P.glow(lc, q[0], q[1], q[2], q[3], .8));
    items.forEach(it => { if (it.kind === 'fin') { P.glow(lc, it.x, it.y - 130, 170, '#d0c4f0', .42); return; } const v = W.view(it, t); if (v.s.fire) { const r = W.rect(it, t); P.glow(lc, it.x, r.y + r.h / 2, 230 + v.s.fire * 60 + sin(t * 11 + it.x) * 10, '#ffb060', .9); } });
    c.save(); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high'; c.drawImage(lm, 0, 0, w, h); c.restore();
  };

  /* 1場面。order は足もとの高さ順。shade:'gray'|'ink' は見分け用 */
  W.scene = (c, o) => {
    const { id, time, items, t, lod, cache, fresh, q = 1 } = o, b = W.board(id, fresh, q);
    c.drawImage(b.a, 0, 0, 1600, 900); const d = H.scenes[id]; if (d.anim) { c.save(); d.anim(c, t); c.restore(); }
    const list = items.slice().sort((a, z) => a.y - z.y); list.forEach(it => { if (it.kind !== 'fin') W.shadow(c, it, t); });
    list.forEach(it => W.draw(c, it, t, { lod, cache, air: W.AIR[id] }));
    W.light(c, id, time, items, t); c.drawImage(b.f, 0, 0, 1600, 900);
  };
})(ObjectArt, HV);
