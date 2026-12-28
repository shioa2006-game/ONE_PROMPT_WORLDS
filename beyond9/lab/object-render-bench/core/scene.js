/* 計測用の場面と、1フレームの描画順（背景 → 動く背景 → 影 → 物と人物 → 光 → 前景 → 演出）。
   配置・番号・状態・時刻は s だけから決まる。方式を替えても、ここは変わらない。 */
(RB => {
  'use strict';
  const { A, H, layers: L } = RB, P = H.pen, W = A.world, { sin, cos, PI, max, min, floor, ceil, sqrt, round, abs } = Math, { lerp, clamp } = A;
  const S = RB.scene = {};
  /* 方式。obj＝調べられる物・小物、tree＝1本ずつ置く木、board＝背景の層 */
  S.WAYS = {
    A: { name: 'A　毎フレーム、コードで描く', short: 'A 毎回コード', obj: 'code', tree: 'code', board: 'code' },
    B: { name: 'B　実行時に保存（3.0-Bの上限）', short: 'B 保存 3.0-B', obj: 'lru', tree: 'lru', board: 'bake' },
    B2: { name: 'B′　実行時に保存（場面単位）', short: 'B′保存 場面単位', obj: 'keep', tree: 'keep', board: 'bake' },
    C: { name: 'C　書き出した画像', short: 'C 書き出し画像', obj: 'file', tree: 'file', board: 'file' },
    C2: { name: 'C′　書き出した画像（読むときに画面の大きさへ縮める）', short: 'C′書き出し 縮小', obj: 'file', tree: 'file', board: 'file', fit: true },
    D: { name: 'D　併用', short: 'D 併用', obj: 'keep', tree: 'file', board: 'mixed' }
  };
  /* D の背景は、焼くのに時間のかかる層だけ画像にする */
  S.HEAVY = new Set(['grove']);
  S.boardOf = (way, id) => { const b = S.WAYS[way].board; return b === 'mixed' ? (S.HEAVY.has(id) ? 'file' : 'bake') : b; };
  S.LIST = {
    grove: ['木立', '木50本の森をフィンが歩く'], grand: ['複合場面', '森・人物3人・影・夕暮れ・魔法を同時に'], magic: ['魔法の変化', '浮く、大きくなる、燃える、花が咲く'],
    court: ['学院の中庭', '本編の背景と自然物'], hill: ['風車の丘', '本編の背景と自然物'], forest: ['シダルの森', '本編の背景と自然物'], gorge: ['石橋の谷', '本編の背景と自然物'],
    field: ['自然物を並べる', '岩・石・しげみ・丸太を30点か100点'], stand: ['広葉樹12本', '近くの12本だけを1本ずつ']
  };
  S.base = o => ({ scene: 'grove', time: 'day', way: 'B2', lod: 2, back: 2, pack: 'bands', variety: 'many', n: 30, t: 0, z: 1, cx: 800, cy: 450, aid: false, people: true, quiz: 0, ...o });
  S.board = id => ({ grove: 'grove', grand: 'grove', magic: 'court', stand: 'field' })[id] || id;

  // ---- 並び ----
  const finK = y => .57 * (.9 + (y - 500) * .0038);
  S.walker = t => { const u = (t / 26) % 1, side = u < .5 ? u * 2 : 2 - u * 2, x = lerp(190, 1410, side), y = 612 + sin(side * PI * 4.2) * 56; return { kind: 'fin', id: 'fin', x, y, k: finK(y), pose: 'walk', turn: u < .5 ? .35 : -.35, t }; };
  const T = 12, at = (t, from, to, dur) => clamp((t - from) / dur, 0, 1);
  /* 魔法の時間割。id ごとに [始まる時刻, 新しい状態, 変わり切るまでの秒] */
  S.SPELLS = { lift: [[.8, 'up', 1]], grow: [[2, 'big', .8]], log: [[3.2, 'fire', 1.2], [7.6, 'burnt', 1.2]], rock: [[4.6, 'hot', 1.2], [8.8, 'hurt', .5]], bush: [[5.8, 'bloom', 1.6]] };
  const live = (it, t) => { const list = S.SPELLS[it.spell]; t %= T; let state = 'normal', fx = null; list && list.forEach(([a, to, d]) => { if (t >= a) { fx = t < a + d ? { from: state, u: (t - a) / d } : null; state = to; } }); return { ...it, state, fx, still: false }; };
  const COURT = [['stone', 780, 600, 1, 'lift'], ['stone', 930, 566, 3, 'grow'], ['bush', 640, 512, 1, 'bush'], ['rock', 1085, 548, 1, 'rock'], ['log', 1275, 618, 1, 'log'], ['bush', 255, 520, 3], ['rock', 1425, 508, 4], ['stone', 330, 560, 4]];
  const GRAND = [['stone', 905, 716, 1, 'lift', .95], ['stone', 1010, 640, 3, 'grow', .8], ['bush', 640, 664, 1, 'bush', .95], ['rock', 1085, 730, 1, 'rock', 1.05], ['log', 350, 752, 1, 'log', 1.05], ['rock', 1395, 742, 2, null, 1], ['bush', 1250, 800, 4, null, 1.1], ['stone', 560, 800, 2, null, 1]];
  S.items = s => {
    const { scene, t } = s;
    if (scene === 'stand') return [];
    if (scene === 'grove') return s.people ? [S.walker(t)] : [];
    if (scene === 'grand') return [...GRAND.map(([kind, x, y, seed, spell, k]) => live({ kind, x, y, seed, spell, k, role: 'target', flat: true }, t)), { kind: 'fin', id: 'fin', x: 770, y: 742, k: .98, pose: 'cast', t }, { kind: 'fin', id: 'lotta', x: 560, y: 716, k: .94, pose: 'idle', t, turn: .5 }, { kind: 'fin', id: 'nils', x: 1210, y: 708, k: .94, pose: 'idle', t, turn: -.5 }];
    if (scene === 'magic') return [...COURT.map(([kind, x, y, seed, spell]) => live({ kind, x, y, seed, spell, role: spell ? 'target' : 'scenery' }, t)), { kind: 'fin', id: 'fin', x: 505, y: 606, pose: 'cast', t }];
    if (scene === 'field') {
      const n = s.n, cols = ceil(sqrt(n * 2)), rows = ceil(n / cols), k = n > 40 ? .8 : 1, kinds = ['rock', 'bush', 'stone', 'log'], many = s.variety === 'many';
      return Array.from({ length: n }, (_, i) => ({ kind: kinds[(i + floor(i / cols)) % 4], x: round(1600 * (i % cols + .5) / cols), y: round(230 + 610 * (floor(i / cols) + .5) / rows + (i % 2) * 18), k, flat: true, seed: 1 + (many ? floor(i / 4) : floor(i / 4) % 6), state: 'normal', role: 'target' }));
    }
    if (s.quiz) return A.view.quiz({ ...A.view.base({ place: scene, quiz: s.quiz }), still: s.still !== false }).map(it => it.kind === 'fin' ? { ...it, id: 'fin', t } : it);
    return A.view.layout({ ...A.view.base({ place: scene }), still: s.still !== false }).map(it => it.kind === 'fin' ? { ...it, id: 'fin', t } : it.kind === 'signpost' ? it : { ...it, seed: it.role === 'scenery' ? it.seed : 1, ver: 'new', state: 'normal' });
  };

  // ---- 1点 ----
  const person = (c, it, o) => Cast.actor(c, it.id || 'fin', it.x, it.y, 274 * (it.k || 1), { t: it.t || 0, still: !!it.still, lod: o.lod ?? 2, turn: it.turn || 0, mood: 'normal', pose: it.pose || 'idle' });
  const one = (c, it, s, o) => {
    if (it.kind === 'fin') return person(c, it, o); const fx = it.fx, draw = (q, w = it) => W.draw(c, { ...w, ...q, fx: null }, s.t, o); if (!fx) return draw();
    // 変わっている最中：前の姿の上へ新しい姿を重ねる。大きさと高さは、間をなめらかにつなぐ
    const u = clamp(fx.u, 0, 1), e = 1 - (1 - u) ** 3, was = { ...it, state: fx.from }, v = W.view(it, s.t), b = W.view(was, s.t);
    if (v.mag !== b.mag || v.h !== b.h) draw({ k: (it.k || 1) * lerp(b.mag, v.mag, e) / (u < .12 ? b.mag : v.mag), lift: it.state === 'up' ? e : 1 }, u < .12 ? was : it);
    else if (it.state === 'bloom') { if (u < .25) draw(0, was); c.save(); c.globalAlpha *= min(1, u * 4); draw({ grow: u }); c.restore(); }
    else { draw(0, was); c.save(); c.globalAlpha *= e; draw(); c.restore(); }
    const kind = ({ hurt: 'strike', up: 'gust', big: 'gust', bloom: 'seed' })[it.state], r = W.rect(it, s.t); if (kind && u < .62) H.magic.accentPaint(c, { x: it.x, y: it.y, kind, r: clamp(r.w * .6, 34, 128), h: clamp(r.h, 48, 200) }, u / .62);
  };
  /* 夜の見分け補助（試作）。調べられる物の、月に向いた左上の縁だけを細く照らす。
     光の色を重ねたあとに置く。絵の形から作った縁の画像を保存して貼るので、描き直しは要らない */
  const rims = new Map(), rim = (c, it, s, k) => {
    const v = W.view(it, s.t), r = A.resolve(it.kind, v.s), o = { state: r.state, up: v.h > 4 && r.up, role: 'target', mag: v.mag, lod: 2, shadow: false }, q = max(.5, ceil(k * v.k * 2) / 2), key = RB.spec(it.kind, it.seed || 1, o) + q; let p = rims.get(key);
    if (!p) { p = RB.picture(it.kind, it.seed || 1, o, q); const hole = document.createElement('canvas'), h = hole.getContext('2d'); hole.width = p.w; hole.height = p.h; h.drawImage(p.cv, 0, 0); const g = p.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; const l = g.createLinearGradient(0, 0, p.w * .9, p.h * 1.1); l.addColorStop(0, '#e4eeff'); l.addColorStop(.55, '#b9cdfb'); l.addColorStop(1, '#b9cdfb00'); g.fillStyle = l; g.fillRect(0, 0, p.w, p.h); g.globalCompositeOperation = 'destination-out'; g.drawImage(hole, 1.7 * q / v.k, 2.3 * q / v.k); hole.width = 0; if (rims.size > 60) rims.delete(rims.keys().next().value); rims.set(key, p); }
    c.save(); c.translate(it.x, it.y - v.h); c.scale(v.k * (it.flip ? -1 : 1), v.k); c.globalAlpha = .62; RB.put(c, p); c.restore();
  };
  /* 書き出した背景を、読むときに縮める割合（C′ だけ）。端数で別の鍵にならないよう丸める */
  const fitOf = (way, width) => way.fit ? min(1, round(width / 2560 * 1e4) / 1e4) : 1;
  const meadow = c => { const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#dbe3c4'); g.addColorStop(1, '#a9c088'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900); };
  // ---- 演出 ---- どの方式でも、毎フレーム動かす
  const shafts = (c, t, a = .42) => { c.save(); c.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 6; i++) { const x = 330 + i * 190, w = 46 + (i * 37) % 60, g = c.createLinearGradient(x, 0, x + 250, 760), k = a + sin(t * .5 + i * 1.7) * .1; g.addColorStop(0, A.alpha('#fffbd8', k)); g.addColorStop(1, A.alpha('#fffbd8', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + w, -20); c.lineTo(x + w * 2.4 + 250, 780); c.lineTo(x + 230, 780); c.fill(); } c.restore(); };
  const flies = (c, t, n = 26) => { for (let i = 0; i < n; i++) { const x = 100 + (i * 239) % 1420, y = 380 + (i * 97) % 380; P.glow(c, x + sin(t * .7 + i) * 14, y + cos(t * .9 + i * 2) * 9, 15, '#e6ff9a', .3 + .3 * sin(t * 2 + i * 3)); } };
  const motes = (c, x, y, t, n = 34) => { for (let i = 0; i < n; i++) { const u = (t * .38 + i / n) % 1, a = i * 2.4 + t * 1.3, r = 34 + 96 * u; P.glow(c, x + cos(a) * r, y - 30 - u * 210 + sin(a) * r * .3, 9 + 10 * (1 - u), i % 3 ? '#8fe8ff' : '#fff0a8', .85 * (1 - u)); } };

  /* 必要な層の名前。先に焼く・読み込むときにも使う */
  S.layerNames = s => { const id = S.board(s.scene); if (id === 'field') return []; if (id !== 'grove') return [[id, 'back'], [id, 'mid'], [id, 'front']]; return (s.pack === 'each' ? ['sky', 'land', 'canopy'] : s.pack === 'sheet' ? ['sheet', 'front'] : ['back', 'front']).map(n => [id, n]); };
  // 1本ずつ描く木
  S.loose = s => s.scene === 'stand' ? L.grove('many').slice(33, 45) : S.board(s.scene) !== 'grove' ? [] : L.grove(s.pack === 'each' ? s.variety : 'many').filter(t => s.pack === 'each' ? true : s.pack === 'bands' && t.band);

  /* 1枚描く。戻り値は、画面の点を舞台の点へ直すための値 */
  S.paint = (c, s) => {
    const w = c.canvas.width, h = c.canvas.height, k = min(w / 1600, h / 900), way = S.WAYS[s.way], id = S.board(s.scene), q = s.q || k, how = S.boardOf(s.way, id), t = s.t, r = RB.route;
    L.lod = s.back; if (!r.need) { RB.keep.frame++; RB.keep.enter(s.scene); RB.files.fit = fitOf(way, min(w, h * 16 / 9)); }
    Object.assign(r, { mode: way.obj, tree: way.tree }); const z = s.z || 1, ox = w / 2 - s.cx * k * z, oy = h / 2 - s.cy * k * z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; if (z < 1 || w * 9 !== h * 16) { c.fillStyle = '#16182b'; c.fillRect(0, 0, w, h); }
    c.setTransform(k * z, 0, 0, k * z, ox, oy); const put = n => { if (!r.need) L.put(c, id, n, how, q); }, o = { lod: s.lod, air: W.AIR[id] || L.AIR }, items = S.items(s), loose = S.loose(s), place = H.scenes[id];
    const clipped = z < 1 || w * 9 !== h * 16; if (clipped) { c.save(); c.beginPath(); c.rect(0, 0, 1600, 900); c.clip(); }
    if (id === 'field') meadow(c);
    else if (id !== 'grove') { put('back'); put('mid'); if (place.anim && !r.need) { c.save(); place.anim(c, t); c.restore(); } }
    else if (s.pack === 'each') {
      // 層で焼くときと同じ順：空 → 遠い三列ともや → 地面 → 残りの木
      put('sky'); [470, 482, 498].forEach((y, i) => { loose.filter(v => v.group === i).forEach(v => L.tree(c, v, o)); if (!r.need) S.mist(c, i); }); put('land');
    } else put(s.pack === 'sheet' ? 'sheet' : 'back');
    const list = [...items, ...loose.filter(v => v.group > 2 && !v.front)].sort((a, b) => a.y - b.y);
    list.forEach(it => { if (it.kind === 'tree') return; if (it.kind === 'fin') { if (id === 'grove') P.e(c, it.x, it.y + 1, 44 * it.k, 9 * it.k, 'rgba(36,21,52,.3)'); } else if (!r.need) W.shadow(c, it, t); });
    list.forEach(it => { if (it.kind === 'tree') L.tree(c, it, o); else if (!r.need || it.kind !== 'fin') one(c, it, s, o); });
    if (r.need) { loose.filter(v => v.front).forEach(v => L.tree(c, v, o)); if (clipped) c.restore(); return null; }
    if (s.scene === 'grand' && s.time !== 'night') shafts(c, t, s.time === 'dusk' ? .3 : .42);
    if (id === 'grove') { loose.filter(v => v.front).forEach(v => L.tree(c, v, o)); put(s.pack === 'each' ? 'canopy' : 'front'); }
    if (id !== 'field') { W.light(c, id === 'grove' ? '' : id, s.time, items, t); if (id !== 'grove') put('front'); } else if (s.time !== 'day') { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = W.ambient('hill', s.time); c.fillRect(0, 0, 1600, 900); c.restore(); }
    if (s.aid && s.time === 'night') items.forEach(it => { if (it.kind !== 'fin' && it.role === 'target' && !it.fx) rim(c, it, s, k); });
    if (s.scene === 'grand' || s.scene === 'magic') { const f = items.find(it => it.id === 'fin'); motes(c, f.x, f.y, t); if (s.time === 'night') flies(c, t); }
    if (clipped) c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); return { k: k * z, ox, oy, items };
  };
  const mistOf = [[470, .66], [482, .5], [498, .34]]; S.mist = (c, i) => { const [y, a] = mistOf[i], f = c.createLinearGradient(0, y - 130, 0, y + 12), sky = '#d9efe6'; f.addColorStop(0, A.alpha(sky, 0)); f.addColorStop(1, A.alpha(A.mix(sky, '#fff6cf', .4), a)); c.fillStyle = f; c.fillRect(0, y - 130, 1600, 145); };

  // ---- 用意 ----
  // その場面で使う絵の一覧。魔法の場面は時間割を通して集める
  const sheet = document.createElement('canvas'), known = new Map();
  S.needs = (s, width = 2560) => {
    const key = [s.scene, s.pack, s.variety, s.n, s.lod, s.quiz, width].join(); if (known.has(key)) return known.get(key); sheet.width = width; sheet.height = round(width * 9 / 16); const c = sheet.getContext('2d'), all = new Map(), way = 'B2';
    const times = s.scene === 'magic' || s.scene === 'grand' ? Array.from({ length: 49 }, (_, i) => i / 4) : [0]; times.forEach(t => RB.needs(() => S.paint(c, { ...s, way, t, z: 1, cx: 800, cy: 450 })).forEach(n => { const p = all.get(n.key); if (!p || p.real < n.real) all.set(n.key, n); }));
    sheet.width = 1; const out = [...all.values()]; known.set(key, out); return out;
  };
  // C と D が読み込むファイル名
  S.files = s => { const way = S.WAYS[s.way], id = S.board(s.scene), out = new Set(); if (S.boardOf(s.way, id) === 'file') S.layerNames(s).forEach(([i, n]) => { const e = L.file(i, n); if (e) out.add(e.f); }); if (way.obj === 'file' || way.tree === 'file') S.needs(s).forEach(n => { if ((n.kind === 'tree' ? way.tree : way.obj) === 'file') { const e = RB.FILES.sprites[n.key]; if (e) out.add(e.f); } }); return [...out]; };
  // 覚えている画像の鍵。C′ は、縮めた割合つき
  S.fileKeys = (s, width) => S.files(s).map(f => RB.files.keyOf(f, fitOf(S.WAYS[s.way], width)));
  /* 場面に入る前の用意。how：'once'＝何もせず最初の1枚に任せる／'slice'＝分割して作る */
  S.prepare = async (s, width, { budget = 8, onOne, states = true } = {}) => {
    const way = S.WAYS[s.way], id = S.board(s.scene), q = width / 1600, t0 = performance.now(), out = { load: null, make: null }; RB.keep.enter(s.scene); L.lod = s.back;
    const names = S.files(s), wait = names.length ? RB.files.load(names, onOne, fitOf(way, width)) : null, jobs = [];
    if (S.boardOf(s.way, id) === 'bake') { L.trim(id, q); S.layerNames(s).forEach(([i, n]) => jobs.push(...L.jobs(i, n, q))); }
    if (way.obj === 'keep' || way.tree === 'keep') { const scale = width / 2560; S.needs(s).forEach(n => { if ((n.kind === 'tree' ? way.tree : way.obj) === 'keep' && (states || n.o.state === undefined || n.o.state === 'normal')) jobs.push(() => RB.warm({ ...n, real: n.real * scale })); }); }
    if (jobs.length) out.make = await RB.slices(jobs, budget); if (wait) out.load = await wait; out.wall = performance.now() - t0; return out;
  };
  S.reset = ({ files = true } = {}) => { A.bank.clear(); RB.keep.clear(); L.clear(); if (files) RB.files.drop(); };
  /* 1つの方式が、いまの場面で抱えている画像の画素数 */
  S.held = (s, width) => { const w = S.WAYS[s.way], b = S.boardOf(s.way, S.board(s.scene)), mine = w.obj === 'file' || w.tree === 'file' || b === 'file' ? S.fileKeys(s, width).map(k => RB.files.got.get(k)).filter(p => p && p.px) : []; return { images: (w.obj === 'lru' ? A.bank.size : 0) + (w.obj === 'keep' || w.tree === 'keep' ? RB.keep.store.size : 0) + mine.length + (b === 'bake' ? L.baked.size : 0), pixels: (w.obj === 'lru' ? A.bank.meter.pixels : 0) + (w.obj === 'keep' || w.tree === 'keep' ? RB.keep.pixels : 0) + mine.reduce((n, p) => n + p.px, 0) + (b === 'bake' ? L.pixels : 0) }; };
  S.memory = () => ({ lru: A.bank.meter.pixels, keep: RB.keep.pixels, layers: L.pixels, files: RB.files.pixels, images: A.bank.size + RB.keep.store.size, heap: performance.memory ? performance.memory.usedJSHeapSize : 0 });
})(RenderBench);
