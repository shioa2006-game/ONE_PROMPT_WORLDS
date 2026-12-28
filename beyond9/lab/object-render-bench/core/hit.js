/* 選択判定。絵の出どころとは切り離し、「形の輪郭」だけで決める。
     rect  … 3.0-B の研究室と同じ矩形。後ろから順に調べ、最初に当たった物
     stage … 本編 stage.js の採点方式（矩形の面積・足もとの高さ・中心からのずれ）
     shape … 輪郭の内側なら手前の物。外れたときだけ、指の太さぶんの範囲で最も近い輪郭
   どの方式も、正解の物かどうか(role)は見ない。 */
(RB => {
  'use strict';
  const { A } = RB, W = A.world, { max, min, hypot, floor, ceil, abs, round, sqrt } = Math, HIT = RB.hit = {};
  HIT.NAMES = { rect: '矩形（現行）', stage: '本編の採点', shape: '輪郭（提案）' };

  // ---- 輪郭 ---- 絵の不透明な部分を外側からたどり、点を間引いた多角形にする
  const trace = (kind, seed, o) => {
    const q = 1.5, p = RB.picture(kind, seed, { ...o, lod: 2, shadow: false }, q), w = p.w, h = p.h, d = p.cv.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
    // いちばん大きな塊
    const mark = new Int32Array(w * h); let best = 0, size = 0, id = 0, start = null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on(x, y) || mark[y * w + x]) continue; id++; let n = 0; const stack = [y * w + x]; mark[y * w + x] = id; while (stack.length) { const i = stack.pop(), X = i % w, Y = (i - X) / w; n++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (on(X + a, Y + b) && !mark[(Y + b) * w + X + a]) { mark[(Y + b) * w + X + a] = id; stack.push((Y + b) * w + X + a); } } if (n > size) { size = n; best = id; start = [x, y]; } }
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mark[y * w + x] === best, D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    let [x, y] = start, dir = 0; const line = []; for (let i = 0; i < 9000; i++) { line.push([x, y]); let k = 0; for (; k < 8; k++) { const n = (dir + 6 + k) % 8; if (inside(x + D[n][0], y + D[n][1])) { x += D[n][0]; y += D[n][1]; dir = n; break; } } if (k === 8 || (x === start[0] && y === start[1])) break; }
    const thin = (q2, e) => { if (q2.length < 3) return q2; const a = q2[0], b = q2[q2.length - 1], l = hypot(b[0] - a[0], b[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < q2.length - 1; i++) { const r = q2[i], v = l ? abs((b[0] - a[0]) * (a[1] - r[1]) - (a[0] - r[0]) * (b[1] - a[1])) / l : hypot(r[0] - a[0], r[1] - a[1]); if (v > m) { m = v; at = i; } } return m > e ? [...thin(q2.slice(0, at + 1), e).slice(0, -1), ...thin(q2.slice(at), e)] : [a, b]; };
    p.cv.width = 0; return thin(line, 1.9).slice(0, -1).flatMap(([X, Y]) => [round((X + .5) / q + p.x), round((Y + .5) / q + p.y)]);
  };
  const key = (kind, seed, state, up, mag) => [kind, seed, state, up ? 1 : 0, (mag || 1).toFixed(2)].join('|'), made = new Map();
  HIT.outline = (kind, seed, o = {}) => { const k = key(kind, seed, o.state || 'normal', o.up, o.mag); let q = RB.FILES.outlines[k] || made.get(k); if (!q) made.set(k, q = trace(kind, seed, { ...o, mag: +(o.mag || 1).toFixed(2) })); return q; }; // 大きさは、鍵と同じ小数2けたにそろえてから輪郭を作る
  HIT.key = key; HIT.trace = trace;

  // 舞台の座標に置いた輪郭
  HIT.place = (it, t) => { const v = W.view(it, t), r = A.resolve(it.kind, v.s), q = HIT.outline(it.kind, it.seed || 1, { state: r.state, up: v.h > 4 && r.up, mag: v.mag }), k = v.k, f = it.flip ? -1 : 1, out = new Float32Array(q.length), [, h] = W.dim(it), c = Math.cos(v.r || 0), s = Math.sin(v.r || 0), m = -h * k / 2; for (let i = 0; i < q.length; i += 2) { const x = q[i] * k * f, y = q[i + 1] * k - m; out[i] = it.x + x * c - y * s; out[i + 1] = it.y - v.h + m + x * s + y * c; } return out; };
  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) on = !on; return on; };
  const away = (q, x, y) => { let m = 1e9; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const dx = q[i] - q[j], dy = q[i + 1] - q[j + 1], u = max(0, min(1, ((x - q[j]) * dx + (y - q[j + 1]) * dy) / (dx * dx + dy * dy || 1))); m = min(m, hypot(x - q[j] - dx * u, y - q[j + 1] - dy * u)); } return m; };
  HIT.within = within; HIT.away = away;

  /* 1点を選ぶ。items は描いた順ではなく配列のまま渡してよい。戻り値は配列の番号（無ければ -1）
     finger … 画面上で許すずれ(px)。scale … 舞台1単位が画面の何pxか */
  HIT.pick = (how, items, x, y, { t = 0, finger = 14, scale = 1 } = {}) => {
    const box = it => { const r = W.rect(it, t), w = max(r.w, 52), h = max(r.h, 44); return { x: it.x - w / 2, y: r.y + r.h - h, w, h: h + 14, r }; };
    if (how === 'rect') { for (let i = items.length - 1; i >= 0; i--) { if (items[i].kind === 'fin') continue; const b = box(items[i]); if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return i; } return -1; }
    if (how === 'stage') { let best = -1, bs = 1e9; items.forEach((it, i) => { if (it.kind === 'fin') return; const r = W.rect(it, t), w = max(r.w, 52) / 2 + 14, h = max(r.h, 44); if (x < it.x - w || x > it.x + w || y < r.y + r.h - h - 14 || y > r.y + r.h + 28) return; const s = r.w * r.h - it.y * 4 + abs(x - it.x) / w * 2000; if (s < bs) { bs = s; best = i; } }); return best; }
    const order = items.map((it, i) => i).filter(i => items[i].kind !== 'fin').sort((a, b) => items[b].y - items[a].y || b - a), pad = finger / scale; let best = -1, near = pad;
    for (const i of order) { const it = items[i], r = W.rect(it, t); if (x < r.x - pad - 40 || x > r.x + r.w + pad + 40 || y < r.y - pad - 40 || y > r.y + r.h + pad + 40) continue; const q = HIT.place(it, t); if (within(q, x, y)) return i; const d = away(q, x, y); if (d < near) { near = d; best = i; } } return best;
  };

  /* 正しさの確認。見えている画素に番号を塗った面を作り、そこを押したとき同じ物が選ばれるかを数える。
     番号の面は輪郭ではなく、実際の絵の不透明な画素から作る */
  HIT.audit = (items, { scale = 1, step = 5, hows = ['rect', 'stage', 'shape'], finger = 14, t = 0 } = {}) => {
    const w = 1600, h = 900, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), order = items.map((it, i) => i).filter(i => items[i].kind !== 'fin').sort((a, b) => items[a].y - items[b].y || a - b), own = new Int16Array(w * h).fill(-1);
    for (const i of order) { const it = items[i], r = W.rect(it, t), x0 = max(0, floor(r.x - 30)), y0 = max(0, floor(r.y - 30)), ww = min(w - x0, ceil(r.w + 60)), hh = min(h - y0, ceil(r.h + 60)); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); const v = W.view(it, t), rs = A.resolve(it.kind, v.s); c.translate(it.x, it.y - v.h); c.scale(v.k * (it.flip ? -1 : 1), v.k); RB.original(c, it.kind, it.seed || 1, { cache: false, state: rs.state, role: it.role, lod: 2, mag: v.mag, shadow: false }); const d = c.getImageData(x0, y0, ww, hh).data; for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) if (d[(y * ww + x) * 4 + 3] > 128) own[(y + y0) * w + x + x0] = i; }
    const out = {}; hows.forEach(k => { out[k] = { ok: 0, wrong: 0, none: 0, items: {} }; }); let n = 0; const seen = {};
    for (let y = step >> 1; y < h; y += step) for (let x = step >> 1; x < w; x += step) { const i = own[y * w + x]; if (i < 0) continue; n++; seen[i] = (seen[i] || 0) + 1; for (const k of hows) { const g = HIT.pick(k, items, x + .5, y + .5, { scale, finger, t }), o = out[k]; if (g === i) { o.ok++; o.items[i] = (o.items[i] || 0) + 1; } else if (g < 0) o.none++; else o.wrong++; } }
    // 見えている面積の半分より多くで別の物が選ばれる物＝「押しても選びにくい物」
    hows.forEach(k => { out[k].bad = Object.keys(seen).filter(i => (out[k].items[i] || 0) < seen[i] / 2).length; delete out[k].items; }); return { points: n, things: Object.keys(seen).length, ...out };
  };

  /* 狙いがずれたとき。見えている部分の真ん中を狙い、画面上で off px ずれた8方向を押す */
  HIT.aim = (items, { scale = 1, offs = [4, 8, 12], hows = ['rect', 'stage', 'shape'], finger = 14, t = 0 } = {}) => {
    const spots = items.map((it, i) => { if (it.kind === 'fin') return null; const r = W.rect(it, t); let best = null, far = -1; for (let y = r.y + 4; y < r.y + r.h; y += r.h / 9) for (let x = r.x + 4; x < r.x + r.w; x += r.w / 13) { if (HIT.pick('shape', items, x, y, { finger: 0, t }) !== i) continue; const d = away(HIT.place(it, t), x, y); if (d > far) { far = d; best = [x, y]; } } return best; }), out = {};
    offs.forEach(off => { const o = out[off] = { n: 0 }; hows.forEach(k => { o[k] = 0; }); spots.forEach((p, i) => { if (p) for (let a = 0; a < 8; a++) { const x = p[0] + Math.cos(a * Math.PI / 4) * off / scale, y = p[1] + Math.sin(a * Math.PI / 4) * off / scale; o.n++; hows.forEach(k => { if (HIT.pick(k, items, x, y, { scale, finger, t }) === i) o[k]++; }); } }); }); return out;
  };
})(RenderBench);
