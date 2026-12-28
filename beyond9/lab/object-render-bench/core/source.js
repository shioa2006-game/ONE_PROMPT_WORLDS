/* 絵の出どころ。同じ1点を、次のどれかで描く。
     code … 毎回コードで描く（形の計算結果だけは、素材側が番号ごとに覚えている）
     lru  … Phase 3.0-B の保存をそのまま使う（48枚・400万画素、古い順に捨てる）
     keep … 場面単位の保存。いま使っている画像は捨てず、入りきらない分だけ直接描く
     file … 開発時に書き出した画像を貼る。無ければ keep で描いて数を記録する
   ObjectArt.paint をこのページの中だけで差し替えるので、素材・研究室のファイルには触らない。 */
window.RenderBench = (() => {
  'use strict';
  const A = window.ObjectArt, H = window.HV, { max, min, ceil, hypot, sqrt, round } = Math, clamp = A.clamp;
  const RB = { A, H, FILES: window.RENDER_FILES || { sprites: {}, layers: {}, outlines: {}, files: {} } };
  const original = A.paint, K = A.kinds;

  // ---- 1点を言い表す鍵。画素数の倍率 q は含めない ----
  const spec = (kind, seed, o) => [kind, seed, o.state || 'normal', o.role || '', o.lod ?? 2, o.up ? 1 : 0, (o.mag || 1).toFixed(2), o.season || '', o.haze || '', o.fade ?? '', (o.far || 0).toFixed(2)].join('|');
  RB.spec = spec;
  /* 1点を透過の面へ描く。書き出しも実行時の保存も、必ずここを通る */
  const PAD = 6;
  RB.picture = (kind, seed, o, q) => {
    const T = K[kind], G = T.shape(seed, o), b = T.box(G), w = ceil((b.x1 - b.x0 + PAD * 2) * q), h = ceil((b.y1 - b.y0 + PAD * 2) * q);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.setTransform(q, 0, 0, q, (PAD - b.x0) * q, (PAD - b.y0) * q); T.draw(g, G, o); return { cv, q, x: b.x0 - PAD, y: b.y0 - PAD, w, h };
  };
  const extent = (kind, seed, o) => { const b = K[kind].box(K[kind].shape(seed, o)); return [b.x1 - b.x0 + PAD * 2, b.y1 - b.y0 + PAD * 2]; };

  // ---- 場面単位の保存 ----
  const LIMIT = { pixels: 12e6, single: 2.6e6 }, store = new Map();
  const zero = () => ({ hits: 0, misses: 0, direct: 0, evicted: 0, fallback: 0 });
  const keep = RB.keep = { limit: LIMIT, store, meter: zero(), pixels: 0, frame: 0, scene: '' };
  const drop = k => { const p = store.get(k); keep.pixels -= p.w * p.h; p.cv.width = p.cv.height = 0; store.delete(k); };
  keep.clear = () => { [...store.keys()].forEach(drop); keep.meter = zero(); };
  /* 空きを作る。直前の1フレームまでに使った画像は対象にしない。
     場面の絵が上限を超えても、同じ画像を作っては捨てる状態にならない。 */
  const room = need => {
    if (need > LIMIT.pixels) return false;
    for (const [k, p] of store) { if (keep.pixels + need <= LIMIT.pixels) return true; if (p.used < keep.frame - 1) { drop(k); keep.meter.evicted++; } }
    return keep.pixels + need <= LIMIT.pixels;
  };
  const sharp = real => max(.25, ceil(real * 4 - .02) / 4);
  function kept(kind, seed, o, real) {
    let q = sharp(real), key = spec(kind, seed, o), id = key + '|' + q, p = store.get(id);
    if (p) { p.used = keep.frame; keep.meter.hits++; store.delete(id); store.set(id, p); return p; }
    const [w, h] = extent(kind, seed, o); if (w * h * q * q > LIMIT.single) q = sqrt(LIMIT.single / (w * h));
    if (!room(ceil(w * q) * ceil(h * q))) { keep.meter.direct++; return null; }
    p = RB.picture(kind, seed, o, q); p.used = keep.frame; p.scene = keep.scene; store.set(id, p); keep.pixels += p.w * p.h; keep.meter.misses++; return p;
  }
  // 場面を替えるとき：上限の半分を超えていれば、前の場面の画像から順に捨てる
  keep.enter = scene => { if (keep.scene === scene) return; keep.scene = scene; for (const [k, p] of store) { if (keep.pixels <= LIMIT.pixels / 2) break; if (p.scene !== scene) { drop(k); keep.meter.evicted++; } } };

  // ---- 差し替え口 ----
  const st = RB.route = { mode: 'code', tree: null, log: null, need: null };
  const put = (c, p) => c.drawImage(p.cv, p.sx || 0, p.sy || 0, p.w, p.h, p.x, p.y, p.w / p.q, p.h / p.q);
  RB.put = put;
  A.paint = (c, kind, seed, o = {}) => {
    const mode = kind === 'tree' && st.tree ? st.tree : st.mode, m = c.getTransform(), real = hypot(m.a, m.b) || 1, note = st.log && ((r, p) => st.log.push({ kind, seed, r, x: m.e, y: m.f, k: real, p }));
    if (st.need) { if (!(o.grow < 1)) st.need(kind, seed, o, real); return K[kind].shape(seed, o); }
    if (mode === 'code' || o.cache === false) return original(c, kind, seed, { ...o, cache: false });
    if (mode === 'lru') { const M = A.bank.meter, b = { ...M }, G = original(c, kind, seed, { ...o, cache: true }); note && note(M.hits > b.hits ? 'hit' : M.misses > b.misses ? 'make' : 'direct'); return G; }
    if (o.grow < 1) return original(c, kind, seed, { ...o, cache: false }); // 咲いていく途中は毎回形が変わる。保存や書き出しの絵で代用すると、いきなり満開になる
    if (mode === 'file') {
      const e = RB.FILES.sprites[spec(kind, seed, o)], src = e && RB.files.get(e.f);
      if (src) { note && note('hit'); c.drawImage(src, e.sx, e.sy, e.w, e.h, e.x, e.y, e.w / e.q, e.h / e.q); return; }
      keep.meter.fallback++;
    }
    const n = keep.meter.misses, p = kept(kind, seed, { ...o, grow: undefined }, real);
    if (p) { note && note(keep.meter.misses > n ? 'make' : 'hit', p); put(c, p); } else { note && note('direct'); original(c, kind, seed, { ...o, cache: false }); }
  };
  RB.original = original;

  /* 先に作っておく。jobs は「1つ数ミリ秒の仕事」の並び。1フレームに budget ミリ秒ずつ進める */
  RB.slices = async (jobs, budget = 8, tick = () => new Promise(requestAnimationFrame)) => {
    let i = 0, longest = 0, frames = 0; const t0 = performance.now();
    while (i < jobs.length) { await tick(); frames++; const a = performance.now(); do jobs[i++](); while (i < jobs.length && performance.now() - a < budget); longest = max(longest, performance.now() - a); }
    return { wall: performance.now() - t0, longest, frames, jobs: jobs.length };
  };
  /* 場面を空回しして、必要な絵と、いちばん大きく使われる倍率を洗い出す */
  RB.needs = draw => {
    const found = new Map(); st.need = (kind, seed, o, real) => { const k = spec(kind, seed, o), old = found.get(k); if (old) old.real = max(old.real, real); else found.set(k, { key: k, kind, seed, real, o: { state: o.state, role: o.role, lod: o.lod, up: o.up, mag: o.mag, season: o.season, haze: o.haze, fade: o.fade, far: o.far } }); };
    try { draw(); } finally { st.need = null; } return [...found.values()];
  };
  RB.warm = need => { const p = kept(need.kind, need.seed, need.o, need.real); return !!p; };

  // ---- 書き出した画像の読み込み ----
  /* fit … 背景の層を読み込むときに、画面の大きさまで一度だけ縮める割合。1 なら書き出したまま（2560幅）持つ。
     縮めると毎フレームの縮小がなくなりメモリも減るが、画面の大きさが変わったら読み直しになる。
     左右の面で C と C′ を同時に出せるよう、割合の違う画像は別の物として覚える。files.fit は、いま描いている面の割合 */
  const wide = new Set(Object.values(RB.FILES.layers).flatMap(e => [e.f, e.lossy])), keyOf = (f, fit) => fit < 1 && wide.has(f) ? f + '@' + fit : f;
  const got = new Map(), files = RB.files = { got, keyOf, get: f => got.get(keyOf(f, files.fit))?.bmp, format: 'lossless', fit: 1 };
  const base = new URL('image/', document.baseURI).href;
  /* ほかの面が読み込み中の画像も、終わるまで待つ。待たないと、画像がないまま「用意できた」ことになる */
  files.load = async (names, onOne, fit = 1) => {
    const t0 = performance.now(); let bytes = 0, decode = 0, count = 0;
    const read = async (f, id, slot) => {
      const d = RB.FILES.files[f], how = id !== f ? { resizeWidth: round(d.w * fit), resizeHeight: round(d.h * fit), resizeQuality: 'high' } : {}; count++;
      try {
        if (location.protocol === 'file:') { const img = new Image(); img.src = base + f; await img.decode(); const a = performance.now(); slot.bmp = await createImageBitmap(img, how); decode += performance.now() - a; }
        else { const r = await fetch(base + f); if (!r.ok) throw Error(r.status); const b = await r.blob(), a = performance.now(); slot.bmp = await createImageBitmap(b, how); decode += performance.now() - a; bytes += b.size; }
        slot.px = slot.bmp.width * slot.bmp.height; onOne && onOne(f);
      } catch (e) { got.delete(id); console.warn('画像を読めませんでした', f, e); }
    };
    await Promise.all(names.map(f => { const id = keyOf(f, fit), old = got.get(id); if (old) return old.wait; const slot = {}; got.set(id, slot); return slot.wait = read(f, id, slot); }));
    return { wall: performance.now() - t0, decode, bytes, count };
  };
  files.drop = (keepSet = new Set()) => { for (const [id, s] of got) if (!keepSet.has(id) && s.bmp) { s.bmp.close(); got.delete(id); } }; // keepSet は S.fileKeys の並び
  Object.defineProperty(files, 'pixels', { get: () => [...got.values()].reduce((n, s) => n + (s.px || 0), 0) });

  RB.clamp = clamp; RB.round = round; return RB;
})();
