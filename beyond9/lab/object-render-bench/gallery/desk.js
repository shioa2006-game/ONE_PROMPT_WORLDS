/* 比較室の操作盤。状態は s にまとめ、URL の検索文字列と行き来させる。保存領域は使わない。 */
(RB => {
  'use strict';
  const { A, H, scene: S, layers: L, hit: HIT, meter: M, files, keep } = RB, W = A.world, V = A.view, P = H.pen, B = A.bench, $ = id => document.getElementById(id), { round, min, max, hypot, floor, abs } = Math, clamp = A.clamp;
  const TABS = { view: '見比べる', cache: '保存の上限', see: '見分けと選択', fine: '作り込み', bench: '計測' };
  const TITLES = { view: '同じ風景を、違う描き方で', cache: '保存があふれると何が起きるか', see: '押した物が選ばれるか', fine: 'どこまで描き込むか', bench: 'この端末で測る' };
  const SUBS = { view: '描き方と場面', cache: '再現の条件', see: '問題と判定', fine: '作り込みの組み合わせ', bench: '計測の条件' };
  const NOTES = {
    view: '同じ配置・番号・時刻を、左右で違う描き方にしています。境目はドラッグできます。拡大すると、画像にした絵のぼけ方が分かります。「差を見る」は、左右の色の差を強めて表示します。再生すると、描く重さが下の帯に出ます。',
    cache: '樹木12本と自然物4点を、同じ順番で毎フレーム描いています。左は3.0-Bの保存（48枚・400万画素、古い順に捨てる）、右は場面単位の保存です。',
    see: '調べられると思う物を押してください。押した場所と、三つの判定がそれぞれ何を選んだかを表示します。正解かどうかは、どの判定にも使っていません。',
    fine: '描き方は「場面単位の保存」にそろえ、作り込みだけを変えています。拡大の差が、ふだんの大きさでも見えるかを確かめてください。',
    bench: '計測中はこの画面を前面にしてください。数値はこの端末・このブラウザーのものです。JS時間に GPU 側の処理は入らず、画面更新の間隔に現れます。'
  };
  const ICON = { play: 'M6 4v16l13-8Z', pause: 'M7 5h3v14H7ZM14 5h3v14h-3Z', hide: 'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', show: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6', png: 'M4 15v6h16v-6M12 3v12m-5-5 5 5 5-5', plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', link: 'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1.500 1.500M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1.500-1.500' };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  for (const k in ICON) if ($(k)) { $(k).innerHTML = icon(k) + ({ png: 'PNG', link: 'URL' }[k] || ''); $(k).ariaLabel = $(k).title; }

  const COLOR = { l: '#3f6fae', r: '#c8762d' }, KINDS = V.KINDS, LODS = V.LODS, WAYS = Object.fromEntries(Object.entries(S.WAYS).map(([k, w]) => [k, w.short]));
  const SCENES = Object.fromEntries(Object.entries(S.LIST).map(([k, v]) => [k, v[0]])), PACKS = { each: '1本ずつ50本', bands: '歩く帯だけ1本ずつ', sheet: '森を1枚に' };
  const base = () => ({ tab: 'view', view: 'split', cut: 50, lw: 'A', rw: 'C', lp: 'bands', rp: 'bands', scene: 'grove', time: 'day', n: 30, variety: 'many', format: 'lossless', gain: 8, z: 1, cx: 800, cy: 450, t: 5, res: '2560×1440', base: 3000, place: 'court', quiz: 1, how: 'shape', way: 'B2', marks: [], answer: false, aid: false, area: false, fs: 'sheet', ll: 2, lb: 2, rl: 0, rb: 0, size: '1920×1080', still: true });
  const s = base(); let playing = false, last = 0, raf = 0, dirty = true, drag, timer, running = false, report = null, tapped = null, tick = 0;
  const pane = { l: { cv: $('left').firstElementChild, key: '', ready: false, js: [] }, r: { cv: $('right').firstElementChild, key: '', ready: false, js: [] } }, diff = $('diff').firstElementChild;

  // ---- URL ----
  const okay = { tab: TABS, view: { split: 1, pair: 1, diff: 1, one: 1 }, lw: WAYS, rw: WAYS, way: WAYS, lp: PACKS, rp: PACKS, scene: SCENES, time: V.TIMES, variety: { many: 1, few: 1 }, format: { lossless: 1, lossy: 1 }, res: { '1920×1080': 1, '2560×1440': 1 }, place: V.PLACES, how: HIT.NAMES, fs: { sheet: 1, ...SCENES }, size: { '1280×720': 1, '1920×1080': 1, '2560×1440': 1 } };
  const LIMITS = { cut: [0, 100], n: [30, 100], gain: [1, 32], z: [.25, 4], cx: [0, 1600], cy: [0, 900], t: [0, 600], base: [0, 9000], quiz: [1, 9999], ll: [0, 2], lb: [0, 2], rl: [0, 2], rb: [0, 2] }, FLAGS = ['answer', 'aid', 'area'];
  function query() { const d = base(), q = new URLSearchParams(); Object.keys(okay).forEach(k => { if (s[k] !== d[k]) q.set(k, s[k]); }); Object.keys(LIMITS).forEach(k => { if (s[k] !== d[k] && (k !== 't' || !playing)) q.set(k, +s[k].toFixed(3)); }); FLAGS.forEach(k => { if (s[k]) q.set(k, 1); }); if (s.marks.length) q.set('marks', s.marks.join('.')); if (playing) q.set('play', 1); return q.toString(); }
  function read(str) { const q = new URLSearchParams(str); for (const k in okay) { const v = q.get(k); if (v && Object.hasOwn(okay[k], v)) s[k] = v; } for (const k in LIMITS) { const v = parseFloat(q.get(k)); if (Number.isFinite(v)) s[k] = clamp(v, ...LIMITS[k]); } FLAGS.forEach(k => { if (q.has(k)) s[k] = q.get(k) === '1'; }); s.marks = (q.get('marks') || '').split('.').filter(v => /^\d+$/.test(v)).map(Number); ['n', 'base', 'quiz', 'll', 'lb', 'rl', 'rb'].forEach(k => { s[k] = floor(s[k]); }); playing = q.get('play') === '1'; }
  let later; const remember = () => { clearTimeout(later); later = setTimeout(() => { const q = query(); try { history.replaceState(null, '', q ? '?' + q : location.pathname); } catch { /* file:// では書き換えられないことがある */ } }, 250); };

  // ---- 左右それぞれの描く条件 ----
  const see = () => s.tab === 'see';
  const condition = side => {
    const o = { t: s.t, z: s.z, cx: s.cx, cy: s.cy, still: !playing }, l = side === 'l';
    if (see()) return S.base({ ...o, scene: s.place, quiz: s.quiz, time: s.time, way: s.way, aid: s.aid, still: true, t: 0 });
    if (s.tab === 'fine') return S.base({ ...o, scene: s.fs, time: s.time, way: 'B2', pack: 'bands', lod: l ? s.ll : s.rl, back: l ? s.lb : s.rb });
    return S.base({ ...o, scene: s.scene, time: s.time, n: s.n, variety: s.variety, way: l ? s.lw : s.rw, pack: l ? s.lp : s.rp });
  };
  const viewOf = () => s.tab === 'cache' ? 'pair' : see() || s.tab === 'bench' || (s.tab === 'fine' && s.fs === 'sheet') ? 'one' : s.view;
  const sides = () => viewOf() === 'one' ? ['l'] : ['l', 'r'];
  const span = cv => min(cv.width, cv.height * 16 / 9); // 舞台が占める横幅
  const plain = () => s.tab === 'cache' || (s.tab === 'fine' && s.fs === 'sheet');
  // 場面に必要な絵を、描く前にそろえる。A と B は、用意なしで最初の1枚に任せる
  async function ready(side) {
    const p = pane[side], c = condition(side), key = [c.scene, c.way, c.pack, c.variety, c.n, c.quiz, c.back, c.lod, s.format, p.cv.width].join(); if (p.key === key) return p.ready; p.key = key; p.ready = false; p.js = [];
    files.format = s.format; if (c.way === 'A' || c.way === 'B') { L.trim(S.board(c.scene), min(p.cv.width / 1600, p.cv.height / 900)); return p.ready = true; }
    $('busy').hidden = false; $('busy').textContent = '絵を用意しています…'; const r = await S.prepare(c, span(p.cv), { states: false }); if (p.key !== key) return false;
    files.drop(new Set(sides().flatMap(q => S.fileKeys(condition(q), span(pane[q].cv))))); p.ready = true; p.note = r; if (sides().every(q => pane[q].ready)) $('busy').hidden = true; refresh(); return true;
  }

  // ---- 絵 ----
  const FONT = '"Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif', text = (c, str, x, y, size, col, al = 'center', w = 600) => { c.font = `${w} ${size}px ${FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(str, x, y); };
  const chip = (c, str, x, y, size, col, bg) => { c.font = `600 ${size}px ${FONT}`; const w = c.measureText(str).width + size; P.rr(c, x - w / 2, y - size * .8, w, size * 1.6, size * .4, bg, '#ffffff66', 1); text(c, str, x, y + 1, size, col); };
  const stage = document.createElement('canvas'), counts = { l: { hit: 0, make: 0, direct: 0 }, r: { hit: 0, make: 0, direct: 0 } };
  function cachePane(side) {
    const p = pane[side], c = p.cv.getContext('2d'), [w, h] = s.res.split('×').map(Number), mode = side === 'l' ? 'lru' : 'keep'; if (stage.width !== w) { stage.width = w; stage.height = h; }
    const o = { task: 'tree', res: s.res, ver: 'new', lod: 2, cache: true, n: 4 }, items = [...B.items(o, s.base), ...B.items({ ...o, task: 'mix' }, s.base)], log = [], g = stage.getContext('2d'); keep.frame++; keep.enter('cache'); Object.assign(RB.route, { mode, tree: null, log });
    const a = performance.now(); B.paint(g, o, 0, items); const js = performance.now() - a; RB.route.log = null; g.setTransform(1, 0, 0, 1, 0, 0);
    const n = counts[side] = { hit: 0, make: 0, direct: 0 }; log.forEach(q => { n[q.r]++; });
    const W0 = p.cv.width, k = W0 / 1600, bank = mode === 'lru' ? { px: A.bank.meter.pixels, max: A.bank.limit.pixels, n: A.bank.size } : { px: keep.pixels, max: keep.limit.pixels, n: keep.store.size }; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#16182b'; c.fillRect(0, 0, W0, p.cv.height); c.setTransform(k, 0, 0, k, 0, max(0, (p.cv.height - 1500 * k) / 2)); c.imageSmoothingQuality = 'high'; c.drawImage(stage, 0, 0, 1600, 900);
    const NAME = { hit: ['使い回し', '#e9fff0', '#23754ed8'], make: ['作り直し', '#fff', '#b03040e8'], direct: ['直接描く', '#3a2a00', '#ffc95cf0'] }; log.forEach(q => { const [t, col, bg] = NAME[q.r]; chip(c, t, q.x / w * 1600, q.y / h * 900 + 26, 27, col, bg); });
    text(c, mode === 'lru' ? '3.0-B の保存' : '場面単位の保存（提案）', 60, 975, 46, '#ffe9bd', 'left', 700); text(c, `使い回し ${n.hit} ／ 作り直し ${n.make} ／ 直接 ${n.direct}`, 60, 1050, 42, n.make ? '#ff9d9d' : '#b9f0cd', 'left');
    P.rr(c, 60, 1100, 1480, 62, 10, '#2c2a49', '#e4bb7388', 2); P.rr(c, 64, 1104, max(12, 1472 * min(1, bank.px / bank.max)), 54, 8, bank.px / bank.max > .94 ? '#c0573f' : '#4f8f7a', null, 0); text(c, `保存 ${bank.n}枚　${(bank.px / 1e4).toFixed(0)}万 ／ 上限 ${bank.max / 1e4}万画素（${(bank.px * 4 / 1048576).toFixed(1)} MiB）`, 60, 1205, 38, '#d9d0ea', 'left');
    text(c, `1フレームのJS時間　${js.toFixed(1)} ms`, 60, 1275, 42, '#fff4d7', 'left', 700); c.setTransform(1, 0, 0, 1, 0, 0); return js;
  }
  // 作り込みの標本。上段は拡大、下段はフィンと並べたふだんの大きさ
  function specimen(c) {
    const w = c.canvas.width, h = c.canvas.height, k = min(w / 1600, h / 900) * s.z; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#f6f0e1'; c.fillRect(0, 0, w, h); c.setTransform(k, 0, 0, k, w / 2 - s.cx * k, h / 2 - s.cy * k); c.imageSmoothingQuality = 'high'; Object.assign(RB.route, { mode: 'keep', tree: null, log: null });
    [2, 1, 0].forEach((lod, i) => {
      const x = 533 * i, put = (kind, X, y, z, seed) => { c.save(); c.translate(x + X, y); c.scale(z, z); const it = { kind, seed, x: 0, y: 0, flat: true, still: true, state: 'normal', role: kind === 'tree' ? 'scenery' : 'target' }; W.shadow(c, it, 0); W.draw(c, it, 0, { lod }); c.restore(); };
      c.save(); c.beginPath(); c.rect(x, 0, 533, 900); c.clip(); // 影が隣の段へ出ないようにする
      if (i) { c.fillStyle = '#cdb99288'; c.fillRect(x, 20, 2, 860); } text(c, LODS[lod], x + 266, 36, 24, '#3a3450', 'center', 700);
      put('tree', 134, 480, 1.15, 34); put('rock', 388, 262, 1.6, 2); put('bush', 388, 470, 1.6, 1); c.fillStyle = '#cdb99255'; c.fillRect(x + 24, 520, 485, 1); text(c, 'ふだんの大きさ', x + 32, 546, 15, '#8a5f2c', 'left');
      put('tree', 112, 850, .84, 34); Cast.actor(c, 'fin', x + 262, 850, 274, { t: 0, still: true, lod: 2 }); put('rock', 412, 740, 1, 2); put('bush', 412, 850, 1, 1); c.restore();
    }); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  let place0; // 直前に描いた「見分け」の位置。押した点を舞台の点へ直す
  function seeOver(c, r) {
    const dpr = c.canvas.width / pane.l.cv.clientWidth, u = 1 / r.k * dpr; c.setTransform(r.k, 0, 0, r.k, r.ox, r.oy);
    r.items.forEach((it, i) => {
      if (it.kind === 'fin') return; const b = W.rect(it, 0), hit = s.marks.includes(i), yes = it.role === 'target';
      if (s.area) { c.lineWidth = 1.4 * u; if (s.how === 'shape') { const q = HIT.place(it, 0); c.strokeStyle = '#ff5fa8'; c.beginPath(); for (let j = 0; j < q.length; j += 2) c.lineTo(q[j], q[j + 1]); c.closePath(); c.stroke(); } else { const w = max(b.w, 52), h = max(b.h, 44); c.strokeStyle = '#ffb52e'; c.strokeRect(it.x - w / 2, b.y + b.h - h, w, h + 14); } }
      if (s.answer && yes) { c.lineWidth = 3 * u; c.strokeStyle = '#ffd873'; c.beginPath(); c.ellipse(it.x, it.y + 2, b.w * .62, b.w * .14 + 6, 0, 0, 7); c.stroke(); }
      if (hit) { const y = b.y - 16 * u, R = 12 * u; P.e(c, it.x, y, R, R, s.answer ? (yes ? '#4f9d58' : '#c04a55') : '#353452', '#fff4d7', 2 * u); text(c, s.answer ? (yes ? '○' : '×') : '？', it.x, y + u, 15 * u, '#fff8e4'); }
    });
    if (tapped) { const { x, y } = tapped; c.strokeStyle = '#ff2f7d'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(x - 11 * u, y); c.lineTo(x + 11 * u, y); c.moveTo(x, y - 11 * u); c.lineTo(x, y + 11 * u); c.stroke(); } c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function fitCanvas(cv) { const w = cv.parentElement.clientWidth, h = cv.parentElement.clientHeight; if (!w || !h) return false; const r = min(max(devicePixelRatio, 1.25), 2, 2560 / w), W1 = round(w * r), H1 = round(h * r); if (cv.width !== W1 || cv.height !== H1) { cv.width = W1; cv.height = H1; } return true; }
  function difference() {
    const a = pane.l.cv, b = pane.r.cv, g = diff.getContext('2d'); if (diff.width !== a.width || diff.height !== a.height) { diff.width = a.width; diff.height = a.height; } g.globalCompositeOperation = 'source-over'; g.drawImage(a, 0, 0); g.globalCompositeOperation = 'difference'; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-over';
    let n = 0, sum = 0, big = 0; if (!playing && location.protocol !== 'file:') { /* file:// では、画像を貼った面の画素を読めない */ const k = document.createElement('canvas'); k.width = a.width; k.height = a.height; const q = k.getContext('2d', { willReadFrequently: true }); q.drawImage(diff, 0, 0); const d = q.getImageData(0, 0, k.width, k.height).data; for (let i = 0; i < d.length; i += 4) { const v = max(d[i], d[i + 1], d[i + 2]); sum += (d[i] + d[i + 1] + d[i + 2]) / 3; if (v > 24) big++; n++; } }
    g.globalCompositeOperation = 'lighter'; for (let v = 1; v < s.gain; v *= 2) g.drawImage(diff, 0, 0); g.globalCompositeOperation = 'source-over'; return n ? { mean: sum / n, big: big / n } : null;
  }

  const strip = $('strip'); function drawStrip() {
    if (strip.hidden) return; const r = min(2, devicePixelRatio), w = round(strip.clientWidth * r), h = round(strip.clientHeight * r); if (!w) return; if (strip.width !== w || strip.height !== h) { strip.width = w; strip.height = h; } const c = strip.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.scale(r, r); const W1 = w / r, H1 = h / r, top = 24, Y = v => H1 - 3 - min(1, v / top) * (H1 - 19), n = 240, dx = W1 / n;
    c.strokeStyle = '#a3303a88'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(0, Y(16.7)); c.lineTo(W1, Y(16.7)); c.stroke(); c.setLineDash([]); sides().forEach(k => { const a = pane[k].js; c.fillStyle = COLOR[k] + 'cc'; const off = k === 'r' ? dx * .5 : 0; for (let i = 0; i < a.length; i++) { const y = Y(a[i]); c.fillRect((n - a.length + i) * dx + off, y, max(.8, dx * .45), H1 - 3 - y); } });
    c.font = `600 10.5px ${FONT}`; c.fillStyle = '#a3303a'; c.textAlign = 'left'; c.fillText('破線 16.7 ms', 6, 11); c.fillStyle = '#74624c'; c.textAlign = 'right'; c.fillText(playing ? '1フレームのJS時間（青＝左、橙＝右）' : '再生すると、1フレームのJS時間が出ます（青＝左、橙＝右）', W1 - 6, 11);
  }
  const mib = px => (px * 4 / 1048576).toFixed(px > 2.6e6 ? 0 : 1);
  function tags(d) {
    const put = (id, name, sub) => { $(id).innerHTML = name ? `${name}<small>${sub || ''}</small>` : ''; $(id).hidden = !name; };
    if (s.tab === 'bench' || plain()) { put('tagL'); put('tagR'); return; } if (see()) { put('tagR'); put('tagL', tapped ? '押した場所の判定' : HIT.NAMES[s.how], tapped ? Object.entries(tapped.got).map(([k, v]) => `${HIT.NAMES[k]}：${v}`).join('<br>') : ''); return; }
    sides().forEach(k => { const c = condition(k), p = pane[k], a = p.js.slice(-60), js = a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, held = S.held(c, span(p.cv)); put(k === 'l' ? 'tagL' : 'tagR', s.tab === 'fine' ? `物 ${LODS[c.lod]} ／ 背景 ${LODS[c.back]}` : S.WAYS[c.way].short + (S.board(c.scene) === 'grove' ? '・' + PACKS[c.pack] : ''), `${playing && a.length > 8 ? 'JS ' + js.toFixed(2) + ' ms' : '停止中'}　画像 ${held.images}枚 ${mib(held.pixels)} MiB`); });
    if (viewOf() === 'diff') put('tagR', `差を${s.gain}倍に強めて表示`, d ? `平均の差 ${d.mean.toFixed(2)} ／ 255　はっきり違う画素 ${(d.big * 100).toFixed(2)}%` : location.protocol === 'file:' ? 'file:// では差の大きさを計算できません' : '止めると、差の大きさを計算します');
  }
  function paint() {
    if (running) return; $('mat').dataset.view = viewOf(); $('mat').style.setProperty('--cut', s.cut + '%'); if (plain() || s.tab === 'bench') $('busy').hidden = true; if (s.tab === 'bench') return; let d = null, done = true;
    for (const k of sides()) {
      const p = pane[k]; if (!fitCanvas(p.cv)) continue; const c = p.cv.getContext('2d'); if (s.tab === 'cache') { p.js.push(cachePane(k)); } else if (plain()) specimen(c);
      else { const o = condition(k); if (!ready(k) || !p.ready) { done = false; continue; } files.format = s.format; const a = performance.now(), r = S.paint(c, o); p.js.push(performance.now() - a); if (see()) { place0 = r; seeOver(c, r); } }
      if (p.js.length > 240) p.js.shift();
    }
    if (done && viewOf() === 'diff') d = difference(); if (!playing || tick++ % 12 === 0) tags(d); drawStrip(); dirty = false;
  }
  function refresh() { dirty = true; if (!raf) raf = requestAnimationFrame(step); }
  function step(now) { raf = 0; const run = playing && !running && !document.hidden && !['see', 'bench'].includes(s.tab) && !plain0(), dt = run && last ? min((now - last) / 1000, .1) : 0; last = run ? now : 0; if (dt) s.t = (s.t + dt) % 600; if (dirty || run) paint(); if (run) raf = requestAnimationFrame(step); }
  const plain0 = () => s.tab === 'fine' && s.fs === 'sheet';

  // ---- 計測 ----
  async function measure() {
    if (running) return; running = true; report = []; controls(); $('sheet').hidden = true; $('busy').hidden = false; const cv = pane.l.cv, size = s.size.split('×').map(Number), info = M.info();
    try { for (const way of Object.keys(S.WAYS)) { $('busy').textContent = `計測中　${S.WAYS[way].name}`; const c = S.base({ scene: s.scene, time: 'dusk', way, pack: 'bands', still: false, n: 100 }), e = await M.enter(cv, c, size), r = await M.run(cv, c, { frames: 90 }); report.push({ way, enter: e, run: r, held: S.held(c) }); } report.info = info; report.scene = s.scene; report.size = s.size; S.reset(); }
    finally { running = false; $('busy').hidden = true; pane.l.key = pane.r.key = ''; controls(); refresh(); }
  }
  const row = r => [S.WAYS[r.way].short, r.run.js.mid.toFixed(2), r.run.js.p95.toFixed(2), r.run.gap.mid.toFixed(1), r.run.gap.p95.toFixed(1), r.run.fps.toFixed(0), (r.run.late1 * 100).toFixed(0) + '%', r.enter.total.toFixed(0), r.enter.gap.toFixed(0), mib(r.held.pixels)], HEAD = ['描き方', 'JS 中央 ms', 'JS 遅い5% ms', '間隔 中央 ms', '間隔 遅い5% ms', '平均FPS', '更新の取りこぼし', '入るまで ms', '最長の停止 ms', '画像 MiB'];
  function results() { const el = $('sheet'); el.hidden = s.tab !== 'bench' || running; if (el.hidden) return; el.innerHTML = report && report.info ? `<h3>${SCENES[report.scene]}　${report.size}</h3><table><tr>${HEAD.map(v => `<th>${v}</th>`).join('')}</tr>${report.map(r => `<tr>${row(r).map((v, i) => `<td${i === 5 && r.run.fps < 50 ? ' class="low"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</table><p>GPU：${report.info.gpu}<br>画面の倍率 ${report.info.dpr}　CPUの論理コア ${report.info.cores}　夕方の明るさ、90フレーム</p><p>「入るまで」は、何も用意がない状態から最初の1枚を描き終えるまで。画像を読む方式は、通信の速さとブラウザーの保存で変わります。「更新の取りこぼし」は、間隔が25ミリ秒を超えた割合です。</p>` : '<h3>同じ場面を五つの描き方で描き、続けて測ります</h3><p>右の「計測を始める」を押すと、20秒ほどかかります。測っている間は、この画面を表示したままにしてください。内蔵GPUのパソコンやスマートフォンでの値は、まだ測れていません。お手元の端末の結果をコピーして渡せます。</p>'; }
  const asText = () => [`描画方式の計測　${SCENES[report.scene]}　${report.size}`, HEAD.join('\t'), ...report.map(r => row(r).join('\t')), `GPU ${report.info.gpu}　倍率 ${report.info.dpr}　コア ${report.info.cores}　画面 ${report.info.view}`, report.info.agent].join('\n');

  // ---- 操作欄 ----
  const btn = (k, v, label, on, attr = '') => `<button data-key="${k}" data-value="${v}" ${on == null ? '' : `aria-pressed="${!!on}"`} ${attr}>${label}</button>`, all = (o, f) => Object.entries(o).map(([k, v]) => f(k, v)).join('');
  const many = (k, o, val = s[k]) => all(o, (x, n) => btn(k, x, n, x === String(val))), grid = (k, n, o, c = 3, val) => `<div class="box"><div class="label">${n}</div><div class="choices" style="--n:${c}">${many(k, o, val)}</div></div>`;
  const choose = (k, n, o) => `<label>${n}<select data-key="${k}">${all(o, (x, v) => `<option value="${x}" ${x === String(s[k]) ? 'selected' : ''}>${v}</option>`)}</select></label>`, slide = (k, n, a, b, st, u = '') => `<label class="box">${n}<span id="v-${k}">${s[k]}${u}</span><input type="range" data-key="${k}" data-unit="${u}" min="${a}" max="${b}" step="${st}" value="${s[k]}"></label>`, tickBox = (k, n) => btn(k, '', n, s[k]);
  const TIMES = V.TIMES, two = (a, b) => `<div class="sides"><div style="--c:${COLOR.l}"><b>左</b>${a}</div><div style="--c:${COLOR.r}"><b>右</b>${b}</div></div>`;
  function controls() {
    $('tabs').innerHTML = all(TABS, (k, n) => btn('tab', k, n, k === s.tab)); $('title').textContent = TITLES[s.tab]; $('subtitle').textContent = SUBS[s.tab]; $('note').textContent = NOTES[s.tab]; $('plate').textContent = 'Plate 0' + (Object.keys(TABS).indexOf(s.tab) + 1); let h = '', top = '';
    const VIEWS = { split: '重ねて境目', pair: '左右に並べる', diff: '差を見る' };
    if (s.tab === 'view') {
      top = many('view', VIEWS); const tree = S.board(s.scene) === 'grove', ways = { ...WAYS };
      h = two(choose('lw', '描き方', ways) + (tree ? choose('lp', '木のまとめ方', PACKS) : ''), choose('rw', '描き方', ways) + (tree ? choose('rp', '木のまとめ方', PACKS) : '')) + `<div class="line">${choose('scene', '場面', SCENES)}</div><p class="hint">${S.LIST[s.scene][1]}</p>` + grid('time', '明るさ', TIMES);
      if (s.scene === 'field') h += grid('n', '点数', { 30: '30点', 100: '100点' }, 2); if (s.scene === 'field' || (s.scene === 'grove' && [s.lp, s.rp].includes('each'))) h += grid('variety', '絵の種類', { many: 'すべて違う番号', few: '少数を使い回す' }, 2);
      if (s.scene === 'magic' || s.scene === 'grand') h += `<div class="box"><div class="label">魔法の時刻へ</div><div class="choices" style="--n:4">${[[0, '最初'], [1.1, '浮く'], [2.3, '巨大化'], [3.8, '燃える'], [5.2, '焼け石'], [6.4, '開花'], [8.2, '焦げ'], [9, 'ひび']].map(([k, n]) => btn('jump', k, n)).join('')}</div></div>`;
      if ([s.lw, s.rw].some(w => ['C', 'D'].includes(w))) h += grid('format', '背景画像の保存', { lossless: '可逆', lossy: '品質90' }, 2); if (s.view === 'diff') h += grid('gain', '差の強調', { 1: '1倍', 8: '8倍', 32: '32倍' });
      if (s.scene === 'grove' && [s.lp, s.rp].includes('sheet')) h += '<p class="hint">1枚にまとめた森では、フィンがいつも木の手前になります。幹の後ろを通るところで見比べてください。</p>';
    }
    if (s.tab === 'cache') h = grid('res', '描画面の大きさ', { '1920×1080': '1920×1080', '2560×1440': '2560×1440' }, 2) + grid('base', '番号の基準値', { 0: '0', 1000: '1000', 2000: '2000', 3000: '3000', 4000: '4000', 5000: '5000' }) + '<p class="hint">2560×1440・基準値3000では、必要な画素数が上限をわずかに超えます。16点を同じ順番で描くため、使う直前に捨てることを繰り返し、使い回しが0になります。</p>';
    if (s.tab === 'see') { top = many('z', { 1: '100%', .5: '50%', .25: '25%' }); h = grid('how', '選び方', { rect: '矩形', stage: '本編の採点', shape: '輪郭' }) + grid('place', '場所', V.PLACES, 2) + grid('time', '明るさ', TIMES) + `<div class="page">${btn('answer', '', s.answer ? '答えを隠す' : '答え合わせ', null, 'class="primary"')}${btn('quiz', '-1', '前へ')}${btn('quiz', '1', '次へ')}</div><p class="hint">問題 ${s.quiz}　選んだ物 ${s.marks.length}点</p>` + `<div class="tags">${tickBox('area', '判定の範囲')}${tickBox('aid', '夜の見分け補助（試作）')}</div><div class="line">${choose('way', '描き方', WAYS)}</div>`; }
    if (s.tab === 'fine') { if (s.fs !== 'sheet') top = many('view', VIEWS); h = `<div class="line">${choose('fs', '見る場所', { sheet: '標本（3段階を並べる）', ...SCENES })}</div>`; if (s.fs !== 'sheet') { const lod = { 2: 'High', 1: 'Standard', 0: 'Light' }; h += two(choose('ll', '物', lod) + choose('lb', '背景', lod), choose('rl', '物', lod) + choose('rb', '背景', lod)) + grid('time', '明るさ', TIMES); } }
    if (s.tab === 'bench') h = `<div class="line">${choose('scene', '場面', SCENES)}</div>` + grid('size', '描画面の大きさ', { '1280×720': '1280×720', '1920×1080': '1920×1080', '2560×1440': '2560×1440' }, 1) + `<div class="page">${btn('measure', '', running ? '計測中…' : '計測を始める', null, `class="primary" ${running ? 'disabled' : ''}`)}${btn('copy', '', '結果をコピー', null, report && report.info ? '' : 'disabled')}</div>`;
    $('views').innerHTML = top; $('controls').innerHTML = h; $('mat').classList.add('dark'); results(); sync();
  }
  function sync() { $('play').innerHTML = icon(playing ? 'pause' : 'play'); $('play').ariaLabel = playing ? '一時停止' : '再生'; $('fit').textContent = round(s.z * 100) + '%'; const off = s.tab === 'bench' || s.tab === 'cache'; ['fit', 'plus', 'minus'].forEach(k => { $(k).disabled = off; }); $('play').disabled = ['see', 'bench'].includes(s.tab) || plain0(); strip.hidden = !['view', 'cache', 'fine'].includes(s.tab) || plain0(); }
  function message(str) { clearTimeout(timer); $('message').textContent = str; $('message').hidden = false; timer = setTimeout(() => { $('message').hidden = true; }, 2300); }
  const updated = () => { last = 0; controls(); refresh(); remember(); }, fit = () => { s.z = 1; s.cx = 800; s.cy = 450; };
  const limit = () => { const m = min(800, 800 / s.z), n = min(450, 450 / s.z); s.cx = s.z <= 1 ? 800 : clamp(s.cx, m, 1600 - m); s.cy = s.z <= 1 ? 450 : clamp(s.cy, n, 900 - n); };
  function zoom(k, u, v) { const z = clamp(k, .25, 4); if (u !== undefined) { s.cx = u - (u - s.cx) * s.z / z; s.cy = v - (v - s.cy) * s.z / z; } s.z = z; limit(); sync(); refresh(); remember(); }
  const NUMERIC = ['n', 'gain', 'base', 'll', 'lb', 'rl', 'rb', 'z'];
  function change(k, v) {
    if (running) return;
    if (k === 'tab') { if (s.tab === v) return; const keepTime = s.time; s.tab = v; s.time = keepTime; fit(); tapped = null; pane.l.js = []; pane.r.js = []; pane.l.key = pane.r.key = ''; S.reset(); if (v === 'fine') s.view = 'split'; }
    else if (k === 'jump') { s.t = +v; } else if (k === 'measure') return void measure(); else if (k === 'copy') return copy(asText(), '計測の結果をコピーしました');
    else if (k === 'quiz') { s.quiz = max(1, s.quiz + +v); s.marks = []; s.answer = false; tapped = null; }
    else if (typeof s[k] === 'boolean') s[k] = !s[k]; else { s[k] = NUMERIC.includes(k) ? +v : v; if (k === 'place') { s.marks = []; s.answer = false; tapped = null; } if (k === 'z') limit(); if (['res', 'base'].includes(k)) { A.bank.clear(); keep.clear(); } if (['scene', 'fs'].includes(k)) fit(); if (k === 'how') tapped = null; }
    updated();
  }
  async function copy(str, done) { try { await navigator.clipboard.writeText(str); message(done); } catch { const el = document.createElement('textarea'); el.value = str; document.body.append(el); el.select(); const ok = document.execCommand('copy'); el.remove(); message(ok ? done : 'コピーできませんでした'); } }

  // ---- 入力 ----
  document.addEventListener('click', e => { const b = e.target.closest('button[data-key]'); if (b) change(b.dataset.key, b.dataset.value); });
  $('controls').addEventListener('change', e => { if (e.target.matches('select')) change(e.target.dataset.key, e.target.value); });
  const pointOf = e => { const cv = pane[viewOf() === 'pair' && e.clientX > $('mat').getBoundingClientRect().left + $('mat').clientWidth / 2 ? 'r' : 'l'].cv, b = cv.getBoundingClientRect(), k = min(b.width / 1600, b.height / 900) * s.z; return { x: e.clientX, y: e.clientY, k, u: (e.clientX - b.left - b.width / 2) / k + s.cx, v: (e.clientY - b.top - b.height / 2) / k + s.cy }; };
  $('bar').onpointerdown = e => { $('bar').setPointerCapture(e.pointerId); drag = { bar: true }; };
  $('bar').onpointermove = e => { if (drag && drag.bar) { const b = $('mat').getBoundingClientRect(); s.cut = clamp((e.clientX - b.left) / b.width * 100, 0, 100); $('mat').style.setProperty('--cut', s.cut + '%'); $('bar').setAttribute('aria-valuenow', round(s.cut)); } }; $('bar').onpointerup = $('bar').onpointercancel = () => { drag = null; remember(); };
  $('mat').onpointerdown = e => { if (e.target.closest('#bar,#sheet') || running || ['bench', 'cache'].includes(s.tab)) return; drag = { ...pointOf(e), cx: s.cx, cy: s.cy }; $('mat').setPointerCapture(e.pointerId); };
  $('mat').onpointermove = e => { if (!drag || drag.bar) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (hypot(dx, dy) < 6 && !drag.moved) return; drag.moved = true; if (s.z > 1) { s.cx = drag.cx - dx / drag.k; s.cy = drag.cy - dy / drag.k; limit(); refresh(); } };
  $('mat').onpointerup = e => { if (!drag || drag.bar) return; const { moved } = drag; drag = null; if (moved && s.z > 1) return remember(); if (see()) tap(pointOf(e)); }; $('mat').onpointercancel = () => { drag = null; };
  $('mat').addEventListener('wheel', e => { if (['bench', 'cache'].includes(s.tab)) return; e.preventDefault(); const p = pointOf(e); zoom(s.z * (e.deltaY < 0 ? 1.18 : 1 / 1.18), p.u, p.v); }, { passive: false });
  // 押した点を、三つの判定すべてに渡す。印を付けるのは選んである判定だけ
  function tap(p) {
    if (!place0) return; const items = place0.items, one = how => HIT.pick(how, items, p.u, p.v, { scale: p.k, finger: 14 }), name = i => i < 0 ? 'なし' : KINDS[items[i].kind]; tapped = { x: p.u, y: p.v, got: Object.fromEntries(Object.keys(HIT.NAMES).map(k => [k, name(one(k))])) };
    const i = one(s.how); if (i >= 0 && !s.answer) s.marks = s.marks.includes(i) ? s.marks.filter(v => v !== i) : [...s.marks, i]; updated();
  }
  const STEPS = [.25, .5, .75, 1, 1.5, 2, 3, 4]; $('plus').onclick = () => zoom(STEPS.find(v => v > s.z + .01) || 4); $('minus').onclick = () => zoom([...STEPS].reverse().find(v => v < s.z - .01) || .25); $('fit').onclick = () => { fit(); updated(); };
  $('play').onclick = () => { playing = !playing; last = 0; if (playing) ['l', 'r'].forEach(k => { pane[k].js.length = 0; }); sync(); refresh(); remember(); }; $('reset').onclick = () => { const { tab } = s; Object.assign(s, base(), { tab }); tapped = null; S.reset(); pane.l.key = pane.r.key = ''; updated(); }; $('link').onclick = () => copy(location.origin === 'null' || location.protocol === 'file:' ? location.href.split('?')[0] + '?' + query() : location.origin + location.pathname + '?' + query(), 'この表示のURLをコピーしました');
  function sheet() { const v = viewOf(), a = pane.l.cv, b = pane.r.cv, k = document.createElement('canvas'), g = k.getContext('2d'); k.height = a.height; k.width = v === 'pair' ? a.width * 2 + 8 : a.width; if (v === 'diff') g.drawImage(diff, 0, 0); else { g.drawImage(a, 0, 0); if (v === 'pair') g.drawImage(b, a.width + 8, 0); if (v === 'split') { const x = round(a.width * s.cut / 100); g.drawImage(b, x, 0, a.width - x, a.height, x, 0, a.width - x, a.height); g.fillStyle = '#ffe2a0'; g.fillRect(x - 1, 0, 3, a.height); } } return k; }
  $('png').onclick = () => { if (location.protocol === 'file:' && files.got.size) return message('file:// で開いた画像入りの絵は、保存できません'); const el = document.createElement('a'); try { el.href = sheet().toDataURL(); } catch { return message('この絵は保存できませんでした'); } el.download = `render-${s.tab}-${s.scene}.png`; el.click(); };
  const hide = on => { document.body.classList.toggle('clean', on); $('show').hidden = !on; refresh(); }; $('hide').onclick = () => hide(true); $('show').onclick = () => hide(false);
  addEventListener('keydown', e => { if (e.target.matches('select,input') || e.ctrlKey || e.metaKey) return; const k = e.key; if (e.target.id === 'bar' && /Arrow(Left|Right)/.test(k)) { s.cut = clamp(s.cut + (k === 'ArrowLeft' ? -2 : 2), 0, 100); refresh(); remember(); return e.preventDefault(); } if (k === ' ' && !e.target.matches('button')) { e.preventDefault(); $('play').click(); } else if (k === '0') $('fit').click(); else if (k === '+' || k === ';') $('plus').click(); else if (k === '-') $('minus').click(); else if (k === 'h' || k === 'H') hide(true); else if (k === 'Escape') hide(false); });
  new ResizeObserver(refresh).observe($('mat')); document.addEventListener('visibilitychange', () => { last = 0; refresh(); });
  /* 検査・撮影用の入口。render は、同じ条件から同じ絵を作り、用意が終わるまで待つ */
  window.lab = { s, change, query, tap, sheet, pane, counts, get playing() { return playing; }, get report() { return report; }, get place() { return place0; }, measure,
    async render(o = {}) { playing = false; const tab = s.tab; Object.assign(s, base(), o); if (tab !== s.tab) S.reset(); pane.l.key = pane.r.key = ''; tapped = null; controls(); $('mat').dataset.view = viewOf(); $('mat').style.setProperty('--cut', s.cut + '%'); for (let i = 0; i < 400; i++) { paint(); if (plain() || s.tab === 'bench' || sides().every(k => pane[k].ready)) break; await new Promise(r => setTimeout(r, 25)); } paint(); } };
  read(location.search); updated();
})(RenderBench);
