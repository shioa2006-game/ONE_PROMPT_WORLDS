// ふみあと崖町 ― 建物の絵（ドールハウスのように、下の階の中が見える断面）
// 建物は「奥（壁・屋根・部屋）」「手前（柱・台・手すり）」「灯のついた窓」の3枚でできている。
// 同じ種類の建物でも、id から決まる種で、屋根の形・窓・飾り・家具が変わる（移動や再開では変わらない）。
(function (G) {
  'use strict';
  const FM = G.FM;
  const X = FM.Px, Na = FM.Nature, { C, Buf, mixC, dark, light, tone, h2, vn, PAL, U01, rng } = X;
  const D = FM.D;
  const OX = 40, OY = 96;           // 絵の余白（左右・上）
  const IH = 46;                    // 下の階（中が見える部屋）の高さ
  const PLUM = PAL.plum;
  const R_ = (...a) => a.map(C);
  const flower = FM.People.flower;
  const W_ = PAL.wood, WD = PAL.woodD, WG = PAL.woodG, IR = PAL.iron, ST = PAL.stone, RO = PAL.rope;
  const WHITE = R_('#7a7490', '#a8a4b4', '#ccc8cc', '#e6e2da', '#f8f4e8', '#fffdf4');
  const HWALL = R_('#8a5630', '#b87c3c', '#dca654', '#f0c878', '#fbe2a0', '#fff4cc');
  const MINT = R_('#2c4a5c', '#3c6a74', '#5a9094', '#84b4ac', '#b4d8c8', '#dcf0e0');
  const BRICK = R_('#4a2030', '#6e303a', '#96483e', '#b86448', '#d48a60', '#eab488');
  const WICK = R_('#5a3c34', '#80583c', '#a87c4a', '#c8a060', '#e2c284', '#f4e0b0');
  const GLASS = R_('#24385c', '#34588a', '#4e84b4', '#80b4d4', '#c0e4f0', '#f4ffff');
  const WARMG = R_('#a8501e', '#d87c28', '#f8ac3c', '#ffd468', '#fff0a8', '#fffce0');
  const DARKIN = R_('#1a1220', '#241828', '#302030', '#3e2a38', '#4e3640', '#5e444a');
  const STRAW = R_('#5e3c28', '#8a5e30', '#b88840', '#dcb058', '#f4d280', '#fff0b4');
  const MOSS = R_('#2a4030', '#3e5c34', '#5c803a', '#82a444', '#aac858', '#d4e682');

  // ---------------- 壁 ----------------
  function wall(b, x, y, w, h, kind, R, seed) {
    if (kind === 'stone') return Na.stones(b, x, y, w, h, R, seed, 10);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X1 = x + i, Y1 = y + j, sh = 0.1 - (i / w) * 0.16;
      let v;
      if (kind === 'plaster') {
        v = 0.74 + sh + (vn(X1 / 9, Y1 / 6, seed) - 0.5) * 0.2 + (vn(X1 / 2.4, Y1 / 2.2, seed + 1) - 0.5) * 0.1;
        const p = vn(X1 / 12, Y1 / 9, seed + 2);
        if (p > 0.8 && j > 4) { const r = (Y1 / 5) | 0, k = (X1 + (r & 1) * 4) % 9; b.set(X1, Y1, Y1 % 5 === 0 || k === 0 ? BRICK[1] : BRICK[p > 0.83 ? 3 : 2]); continue; }   // はがれて見えるれんが
      } else if (kind === 'planksV') {
        const k = Math.floor(i / 7), f = i - k * 7; v = 0.62 + sh + (h2(k, seed, 1) - 0.5) * 0.26 + (vn(X1 * 0.9, Y1 / 9, seed) - 0.5) * 0.16;
        if (f === 0) v -= 0.36; else if (f === 1) v += 0.1; if ((j === 3 || j === h - 4) && f === 3) v -= 0.3;
      } else if (kind === 'planksH') {
        const k = Math.floor(j / 7), f = j - k * 7; v = 0.62 + sh + (h2(k, seed, 1) - 0.5) * 0.24 + (vn(X1 / 9, Y1 * 0.9, seed) - 0.5) * 0.16;
        if (f === 6) v -= 0.34; else if (f === 0) v += 0.14; if ((X1 + k * 23) % 41 === 0) v -= 0.3;
      } else if (kind === 'brick') {
        const r = Math.floor(j / 5), k = Math.floor((i + (r & 1) * 5) / 10), fy = j - r * 5, fx = (i + (r & 1) * 5) - k * 10; v = 0.56 + sh + (h2(k, r, seed) - 0.5) * 0.34; if (fy === 4 || fx === 9) v -= 0.36; else if (fy === 0) v += 0.12;
      } else if (kind === 'wicker') {
        const a = (i >> 2) + (j >> 2), q = ((i >> 2) + (j >> 2)) & 1; v = q ? 0.7 - (j & 3) * 0.09 : 0.44 + (i & 3) * 0.05; v += sh + (h2(a, i >> 2, seed) - 0.5) * 0.1;
      } else {   // 'honey'：蜜色のしっくいに六角の模様
        const r = Math.floor(j / 6), k = (i + (r & 1) * 6) % 12; v = 0.72 + sh + (vn(X1 / 8, Y1 / 6, seed) - 0.5) * 0.16; if ((j % 6 === 0 && k > 3 && k < 9) || (j % 6 < 3 && k === 2) || (j % 6 > 2 && k === 10)) v -= 0.13;
      }
      b.set(X1, Y1, tone(R, U01(v), X1, Y1, 0.35));
    }
  }
  function beam(b, x0, y0, x1, y1, t, R) {   // 木の柱・梁（木目つき）
    R = R || WD;
    if (x0 === x1 || y0 === y1) {
      const v = x0 === x1, L = Math.abs(v ? y1 - y0 : x1 - x0), a = v ? Math.min(y0, y1) : Math.min(x0, x1);
      for (let k = 0; k <= L; k++) for (let q = 0; q < t; q++) {
        let i = q === 0 ? 5 : q === t - 1 ? 1 : 3; if (i === 3 && h2((a + k) >> 2, q, 7) < 0.2) i = 2; if (i === 3 && h2((a + k) >> 3, q, 9) < 0.14) i = 4;
        if (v) b.set(x0 + q, a + k, R[Math.min(R.length - 1, i)]); else b.set(a + k, y0 + q, R[Math.min(R.length - 1, i)]);
      }
    } else { b.line(x0, y0, x1, y1, R[1], t + 1); b.line(x0, y0, x1, y1, R[3], t - 1); b.line(x0, y0 - 1, x1, y1 - 1, R[4]); }
  }

  // ---------------- 屋根 ----------------
  const PROF = {
    line: (t) => t,
    bell: (t) => 0.62 * t + 0.38 * t * t * t * t,                 // すそが反った屋根
    steep: (t) => t < 0.72 ? t * 0.86 : 0.62 + (t - 0.72) * 1.357, // 折れて広がる屋根
    gambrel: (t) => t < 0.42 ? t * 1.62 : 0.68 + (t - 0.42) * 0.552,
    dome: (t) => Math.sqrt(1 - (1 - t) * (1 - t)),
    onion: (t) => t < 0.3 ? t * 1.1 : Math.min(1, 0.33 + Math.sin((t - 0.3) / 0.7 * 1.9) * 0.72),
  };
  // o: cx, hw(軒の半分の幅), y0(頂), y1(軒), ridge(頂の平らな半幅), prof, kind, R, seed, moss, fl(花)
  function roof(b, o) {
    const { cx, hw, y0, y1, R, seed } = o, rg = o.ridge || 0, P = PROF[o.prof || 'line'], hh = y1 - y0, kind = o.kind || 'scallop';
    const half = (y) => rg + (hw - rg) * P(U01((y - y0) / hh));
    const rh = kind === 'plate' ? 13 : kind === 'thatch' ? 9 : 7, tw = kind === 'plate' ? 15 : kind === 'hex' ? 10 : kind === 'shingle' ? 7 : 9;
    for (let y = y0; y <= y1; y++) {
      const h = half(y), r = Math.floor((y - y0) / rh), fy = (y - y0) - r * rh, off = (r & 1) * tw / 2 + 4000;
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / hw, q = x - cx + off, k = Math.floor(q / tw), fx = q - k * tw;
        let v = 0.6 - u * 0.2 + (h2(k, r, seed) - 0.5) * 0.24, gap = false;
        if (kind === 'thatch') {
          v = 0.6 - u * 0.2 + (h2(x >> 1, (y + ((h2(x >> 1, 3, seed) * 5) | 0)) >> 2, seed) - 0.5) * 0.4 + (fy < 2 ? -0.2 : fy > rh - 3 ? 0.12 : 0);
        } else {
          const m = (fx - tw / 2) / (tw / 2);
          if (kind === 'scallop') { const e = rh - 1 - m * m * 3.4; if (fy > e) gap = true; else if (fy > e - 1.6) v += 0.16; }
          else if (kind === 'hex') { const e = rh - 1 - Math.max(0, Math.abs(m) * 4 - 1.4); if (fy > e) gap = true; else if (fy > e - 1.4) v += 0.16; }
          else if (fx < 1) gap = true; else if (kind === 'shingle' && fy > rh - 1 - (h2(k, r, seed + 5) * 3 | 0)) gap = true; else if (fy >= rh - 2) v += kind === 'plate' ? -0.14 : 0.12;
          if (kind === 'plate') { v += 0.1 - Math.abs(m + 0.3) * 0.2; if (fy === 2 && (Math.round(fx) === 3 || Math.round(fx) === tw - 3)) v += 0.3; if (vn(x / 7, y / 9, seed + 3) > 0.72) { b.set(x, y, PAL.teal[fy < 2 ? 2 : 3]); continue; } }
          if (fy < 2) v -= 0.2;
        }
        let c = gap ? R[1] : tone(R, U01(v), x, y, 0.4);
        if (o.moss && vn(x / 10, y / 7, seed + 9) > 1 - o.moss * 0.62) c = tone(MOSS, U01(v + 0.06), x, y, 0.4);
        const e = Math.min(x - (cx - h), cx + h - x);
        if (e < 2.2) c = x < cx ? R[Math.min(R.length - 1, 4)] : R[1];
        b.set(x, y, c);
      }
    }
    // 軒：波打つふちと影
    const h1 = half(y1);
    for (let x = Math.ceil(cx - h1); x <= cx + h1; x++) { const k = (x - cx + 4000) % tw, m = (k - tw / 2) / (tw / 2), d = kind === 'thatch' ? 2 + h2(x >> 1, 5, seed) * 4 : kind === 'scallop' || kind === 'hex' ? 3 - m * m * 3 : 2; for (let q = 1; q <= d + 1; q++) b.set(x, y1 + q, q > d ? R[0] : R[q > d - 1 ? 2 : x < cx - h1 + 2 ? 4 : 3]); }
    // 棟
    if (rg > 2) { for (let x = cx - rg - 2; x <= cx + rg + 2; x++) { const k = ((x - cx + 4000) % 8); b.rect(x, y0 - 3, 1, 5, R[k === 0 ? 1 : k < 3 ? 5 : k < 6 ? 4 : 3]); b.set(x, y0 + 2, R[0]); if (k > 0) b.set(x, y0 - 4, R[Math.min(R.length - 1, 5)]); } }
    if (o.fl) for (let k = 0; k < o.fl; k++) { const y = y0 + 8 + h2(k, seed, 3) * (hh - 12), x = cx + (h2(k, seed, 4) * 1.8 - 0.9) * half(y); flower(b, Math.round(x), Math.round(y), 1, [PAL.pink, PAL.cream, PAL.honey, PAL.purple][k & 3]); }
    return half;
  }
  // 切妻の正面（三角の壁と、そのふちの屋根）
  function gable(b, o) {
    const { cx, hw, y0, y1, R, seed, wk, WR } = o, hh = y1 - y0, P = PROF[o.prof || 'line'], half = (y) => (hw) * P(U01((y - y0) / hh)), th = o.th || 9;
    const w = new Buf(b.w, b.h); wall(w, Math.round(cx - hw + 8), y0, Math.round(hw * 2 - 16), hh + 2, wk, WR, seed + 3);
    for (let y = y0; y <= y1 + 1; y++) { const h = half(y) - 5; for (let x = Math.ceil(cx - h); x <= cx + h; x++) { const c = w.get(x, y); if (c) b.set(x, y, c); } }
    if (o.timber) { beam(b, Math.round(cx - half(y0 + hh * 0.62) + 6), Math.round(y0 + hh * 0.62), Math.round(cx + half(y0 + hh * 0.62) - 6), Math.round(y0 + hh * 0.62), 4); beam(b, Math.round(cx) - 2, y0 + 8, Math.round(cx) - 2, Math.round(y0 + hh * 0.6), 4); }
    for (let y = y0 - 3; y <= y1; y++) for (const s of [-1, 1]) {
      const h = half(Math.max(y0, y)), hi = half(Math.max(y0, y - th));
      const a = y < y0 ? -1 : hi - 3, e = h + 2;
      for (let q = Math.floor(a); q <= e; q++) {
        const x = cx + s * q, d = (e - q) / Math.max(1, e - a);
        const k = Math.floor((y + q * 0.4) / 6), f = ((y + q * 0.4) % 6 + 6) % 6;
        let v = (s < 0 ? 0.7 : 0.46) + (h2(k, s, seed) - 0.5) * 0.2 - d * 0.1; if (f < 1.2) v -= 0.34; if (d < 0.16) v += s < 0 ? 0.24 : 0.06;
        b.set(x, y, d > 0.86 ? (o.board || WD)[s < 0 ? 4 : 2] : tone(R, U01(v), x, y, 0.3));
      }
    }
    for (const s of [-1, 1]) b.rect(cx + s * hw - (s < 0 ? 3 : 1), y1 - 1, 5, 4, R[s < 0 ? 4 : 2]);
    b.ball(cx, y0 - 5, 3, 3, o.fin || PAL.gold, { d: 0 });
  }
  // 屋根の影が壁に落ちる
  function eave(b, x, y, w, k) { for (let j = 0; j < (k || 6); j++) for (let i = 0; i < w; i++) b.tint(x + i, y + j, '#2a1238', 0.5 - j * 0.075); }

  // ---------------- 窓・扉・飾り ----------------
  // 窓は昼の絵を b へ、灯のついた絵を L へ描く
  function win(b, L, wins, x, y, w, h, o) {
    o = o || {};
    const six = (R) => R && R.length < 6 ? R.concat([R[R.length - 1]]) : R, F = six(o.F || W_), sh = o.sh;
    const inside = (i, j) => {
      if (o.k === 'round') { const q = ((i + 0.5 - w / 2) / (w / 2)) ** 2 + ((j + 0.5 - h / 2) / (h / 2)) ** 2; return q <= 1; }
      if (o.k === 'arch') { const r = w / 2; return j >= r || ((i + 0.5 - r) / r) ** 2 + ((j - r) / r) ** 2 <= 1; }
      if (o.k === 'hex') { return Math.abs(i + 0.5 - w / 2) / (w / 2) * 0.55 + Math.abs(j + 0.5 - h / 2) / (h / 2) * 0.86 <= 0.98 && Math.abs(i + 0.5 - w / 2) <= w / 2; }
      return true;
    };
    for (let j = -2; j < h + 2; j++) for (let i = -2; i < w + 2; i++) { let n = false; for (let q = -2; q <= 2 && !n; q++) for (let p = -2; p <= 2 && !n; p++) if (i + p >= 0 && j + q >= 0 && i + p < w && j + q < h && inside(i + p, j + q)) n = true; if (n) b.set(x + i, y + j, (j < 0 || i < 0) ? F[4] : F[2]); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (!inside(i, j)) continue;
      let bar = false;
      if (o.k === 'dia') bar = (i + j) % 6 === 0 || (i - j + 60) % 6 === 0; else if (o.k === 'hex' || o.k === 'plain') bar = false; else bar = i === (w >> 1) || j === (h >> 1) || (w > 14 && (i === (w >> 2) || i === w - 1 - (w >> 2)));
      if (bar) { b.set(x + i, y + j, F[3]); L.set(x + i, y + j, F[2]); continue; }
      const v = 0.34 + ((i + j) % 11 < 3 ? 0.34 : 0) + (1 - j / h) * 0.2;
      b.set(x + i, y + j, tone(GLASS, U01(v), i, j, 0));
      const d = Math.hypot((i - w / 2) / w, (j - h * 0.55) / h);
      L.set(x + i, y + j, tone(WARMG, U01(0.92 - d * 0.75), i, j, 0.6));
    }
    if (o.cur) for (const s of [0, 1]) for (let j = 0; j < h; j++) { const k = Math.round((w * 0.3) * (1 - j / h * 0.55)); for (let i = 0; i < k; i++) { const q = s ? w - 1 - i : i; if (inside(q, j)) { b.set(x + q, y + j, o.cur[2 + (i & 1)]); L.set(x + q, y + j, o.cur[3 + (i & 1)]); } } }
    if (sh) for (const s of [0, 1]) { const w2 = Math.max(4, Math.round(w * 0.42)), X1 = s ? x + w + 2 : x - 2 - w2; for (let j = -1; j < h + 1; j++) for (let i = 0; i < w2; i++) b.set(X1 + i, y + j, i === 0 ? sh[4] : i === w2 - 1 ? sh[1] : (j + 1) % 3 === 0 ? sh[2] : sh[3]); b.set(X1 + (w2 >> 1), y + (h >> 1), PAL.gold[4]); }
    b.rect(x - 3, y + h + 2, w + 6, 2, F[5]); b.rect(x - 3, y + h + 4, w + 6, 1, F[1]);
    if (o.box) { b.rect(x - 3, y + h + 3, w + 6, 5, W_[3]); b.rect(x - 3, y + h + 3, w + 6, 1, W_[5]); b.rect(x - 3, y + h + 7, w + 6, 1, W_[1]); for (let k = 0; k < (w + 6) / 3; k++) { const X1 = x - 2 + k * 3; b.rect(X1, y + h + (k & 1), 2, 3, PAL.leafD[2 + (k & 1)]); if (h2(k, x, 3) < 0.75) flower(b, X1 + 1, y + h - 1 + (k & 1), 1, o.box[(h2(k, x, 4) * o.box.length) | 0]); if (k % 3 === 1) { b.set(X1, y + h + 8, PAL.leafD[3]); b.set(X1, y + h + 9, PAL.leafD[2]); } } }
    wins.push({ x: (x - OX) / 2, y: (y - OY) / 2, w: w / 2, h: h / 2 });
  }
  function door(b, x, y, w, h, R, o) { o = o || {}; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = w / 2; if (o.arch && j < r && ((i + 0.5 - r) / r) ** 2 + ((j - r) / r) ** 2 > 1) continue; b.set(x + i, y + j, i % 5 === 0 ? R[1] : tone(R, U01(0.66 - i / w * 0.2 + (h2(i / 5 | 0, 1, 3) - 0.5) * 0.2), i, j, 0)); } b.rect(x, y + h * 0.35, w, 2, IR[3]); b.rect(x, y + h * 0.75, w, 2, IR[3]); b.ball(x + w - 4, y + h * 0.55, 1.6, 1.6, PAL.gold, { d: 0 }); }
  function chimney(b, x, y, w, h, R, chims, o) {
    o = o || {}; Na.stones(b, x, y, w, h, R, x + 3, 7);
    b.rect(x - 2, y - 3, w + 4, 4, R[4]); b.rect(x - 2, y - 3, w + 4, 1, R[5]); b.rect(x - 2, y, w + 4, 1, R[1]);
    if (o.pots !== 0) { const n = w > 12 ? 2 : 1; for (let k = 0; k < n; k++) { const X1 = x + (n > 1 ? 1 + k * (w - 8) : (w - 6) / 2); b.rect(X1, y - 8, 6, 6, PAL.copper[2]); b.rect(X1, y - 8, 2, 6, PAL.copper[4]); b.rect(X1 - 1, y - 9, 8, 2, PAL.copper[3]); } }
    if (chims) chims.push({ x: (x + w / 2 - OX) / 2, y: (y - 9 - OY) / 2 });
  }
  function pipe(b, x, y, w, h, chims) { for (let i = 0; i < w; i++) b.rect(x + i, y, 1, h, tone(IR, U01(0.8 - i / w * 0.7), 0, 0, 0)); for (let j = 6; j < h; j += 10) b.rect(x - 1, y + j, w + 2, 2, PAL.copper[3]); b.poly([[x - 4, y], [x + w / 2, y - 7], [x + w + 4, y]], IR[3]); b.line(x - 4, y, x + w / 2, y - 7, IR[5]); if (chims) chims.push({ x: (x + w / 2 - OX) / 2, y: (y - 8 - OY) / 2 }); }
  function lantern(b, L, x, y, R) { R = R || PAL.gold; b.line(x, y - 5, x, y - 1, IR[1]); b.rect(x - 3, y - 1, 7, 2, IR[3]); b.rect(x - 2, y + 1, 5, 6, R[3]); b.rect(x - 1, y + 2, 3, 4, R[5]); b.rect(x - 3, y + 7, 7, 1, IR[2]); L.rect(x - 2, y + 1, 5, 6, WARMG[3]); L.rect(x - 1, y + 2, 3, 4, WARMG[5]); }
  function sign(b, x, y, dir, draw, R) {   // 腕木から下がる看板
    b.rect(dir > 0 ? x : x - 22, y, 22, 2, IR[2]); b.line(x, y + 7, x + dir * 7, y + 1, IR[3]);
    const X1 = dir > 0 ? x + 4 : x - 21; b.line(X1 + 2, y + 2, X1 + 2, y + 5, IR[4]); b.line(X1 + 14, y + 2, X1 + 14, y + 5, IR[4]);
    b.rect(X1, y + 5, 17, 15, WD[1]); b.rect(X1 + 1, y + 6, 15, 13, (R || W_)[3]); b.rect(X1 + 1, y + 6, 15, 1, (R || W_)[5]); draw(X1 + 8, y + 12);
  }
  function awning(b, x, y, w, h, A, B, o) {   // 縞の日よけ
    o = o || {}; const sw = o.sw || 9;
    for (let i = 0; i < w; i++) {
      const k = Math.floor(i / sw), R = k & 1 ? B : A, f = i - k * sw, m = (f - sw / 2) / (sw / 2), L = h + 3 - m * m * 3;
      for (let j = 0; j < L; j++) { const v = j < h * 0.75 ? 0.82 - j / h * 0.3 - i / w * 0.1 : 0.46; b.set(x + i + (o.sl ? Math.round((j / h - 0.5) * (i < w / 2 ? -o.sl : o.sl) * Math.abs(i / w - 0.5) * 2) : 0), y + j, j > L - 1.2 ? R[1] : tone(R, U01(v - (f < 1 ? 0.16 : 0)), i, j, 0.3)); }
    }
    b.rect(x, y - 1, w, 2, WD[3]); b.rect(x, y - 1, w, 1, WD[5]);
  }
  function bunting(b, x0, y0, x1, y1, s, Rs) { b.sag(x0, y0, x1, y1, s, RO[3]); const n = Math.floor((x1 - x0) / 8); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + 4 * s * t * (1 - t); const R = Rs[k % Rs.length]; b.poly([[x - 3, y], [x + 4, y], [x + 0.5, y + 7]], R[3]); b.line(x - 3, y, x, y + 5, R[4]); } }
  function ivy(b, x, y, w, h, seed, fl) { const r = rng(seed * 7 + 1); for (let k = 0; k < w * h / 22; k++) { const u = r(), X1 = x + r() * w, Y1 = y + u * h * (0.5 + 0.5 * Math.sin(X1 * 0.3 + seed) ** 2); if (!b.get(X1 | 0, Y1 | 0)) continue; b.ell(X1, Y1, 2.3, 1.7, PAL.leafD[2 + ((r() * 2) | 0)]); b.ell(X1 - 0.5, Y1 - 0.6, 1.4, 0.8, PAL.leafD[4]); if (fl && r() < 0.16) flower(b, X1 | 0, Y1 | 0, 1, fl); } }
  function pot(b, x, y, R, F, s) { s = s || 1; b.poly([[x - 5 * s, y - 8 * s], [x + 5 * s, y - 8 * s], [x + 3.4 * s, y], [x - 3.4 * s, y]], R[3]); b.rect(x - 5 * s, y - 9 * s, 10 * s, 2, R[4]); b.line(x + 3 * s, y - 6 * s, x + 2.4 * s, y - 1, R[1]); for (let k = 0; k < 7; k++) b.ell(x - 5 + k * 1.6, y - 11 * s - (k % 3) * 2, 2, 1.6, PAL.leafD[2 + (k % 3)]); if (F) for (let k = 0; k < 4; k++) flower(b, Math.round(x - 5 + k * 3.4), Math.round(y - 14 * s - (k & 1) * 3), 1, F); }
  function hangPot(b, x, y, F) { b.line(x, y, x - 4, y + 8, RO[2]); b.line(x, y, x + 4, y + 8, RO[2]); b.ball(x, y + 10, 5, 4, PAL.copper, { d: 0, clip: (a, c) => c >= y + 8 }); for (let k = 0; k < 5; k++) { b.ell(x - 4 + k * 2, y + 7 - (k % 2), 1.8, 1.6, PAL.leafD[3 + (k & 1)]); b.line(x - 4 + k * 2, y + 9, x - 5 + k * 2.4, y + 14 + (k % 3) * 2, PAL.leafD[3]); } for (let k = 0; k < 3; k++) flower(b, x - 3 + k * 3, y + 6, 1, F); }

  // ---------------- 部屋 ----------------
  // 下の階の部屋：奥の壁・床・すみの影
  function room(b, x, y, w, h, kind, R, seed, o) {
    o = o || {};
    wall(b, x, y, w, h, kind, R, seed);
    if (o.dado) { b.rect(x, y + h - 17, w, 2, o.dado[4]); wall(b, x, y + h - 15, w, 15, 'planksV', o.dado, seed + 1); }
    for (let i = 0; i < w; i++) { b.set(x + i, y + h - 4, WD[4]); for (let j = 0; j < 3; j++) b.set(x + i, y + h - 3 + j, (i + j * 11) % 22 === 0 ? WD[1] : W_[(j === 0 ? 4 : 3) - (h2((i + j * 11) / 22 | 0, j, seed) < 0.4 ? 1 : 0)]); }
    for (let j = 0; j < h - 4; j++) for (let i = 0; i < w; i++) {   // 奥まった暗さ
      const d = Math.min(i, w - 1 - i), t = j; let k = 0.16; k += Math.max(0, 0.42 - t * 0.032) + Math.max(0, 0.24 - d * 0.04);
      b.tint(x + i, y + j, '#24122e', Math.min(0.66, k));
    }
  }
  function floorLip(f, x, y, w, R) { R = R || WD; for (let i = 0; i < w; i++) { f.set(x + i, y - 2, R[4]); f.set(x + i, y - 1, i % 16 === 0 ? R[1] : R[2]); } }
  const F_ = {
    bed(b, x, y, Q, w) { w = w || 34; beam(b, x, y - 17, x, y, 3, W_); beam(b, x + w - 3, y - 11, x + w - 3, y, 3, W_); b.rect(x + 3, y - 6, w - 6, 3, W_[2]); b.rect(x + 3, y - 10, w - 6, 5, PAL.cream[3]); b.ball(x + 8, y - 11, 5, 3, PAL.cream, { d: 0, lo: 0.4 }); for (let i = 13; i < w - 3; i++) for (let j = 0; j < 7; j++) b.set(x + i, y - 12 + j - (i < 15 ? 0 : 1), ((i / 4 | 0) + (j / 3 | 0)) & 1 ? Q[3] : Q[4]); b.rect(x + 13, y - 13, 3, 8, PAL.cream[4]); b.rect(x + 13, y - 6, w - 16, 1, Q[1]); },
    bunk(b, x, y, Q) { F_.bed(b, x, y, Q, 34); },
    table(b, x, y, w, items) { w = w || 26; b.rect(x, y - 13, w, 3, W_[4]); b.rect(x, y - 13, w, 1, W_[6]); b.rect(x, y - 10, w, 1, W_[1]); b.rect(x + 2, y - 10, 3, 10, W_[3]); b.rect(x + w - 5, y - 10, 3, 10, W_[2]); (items || ['bowl', 'candle']).forEach((k, i, a) => F_.item(b, x + 4 + i * (w - 6) / a.length, y - 13, k)); },
    stool(b, x, y) { b.rect(x, y - 8, 10, 3, W_[4]); b.rect(x, y - 8, 10, 1, W_[6]); b.rect(x + 1, y - 5, 2, 5, W_[2]); b.rect(x + 7, y - 5, 2, 5, W_[2]); },
    chair(b, x, y, s) { b.rect(x, y - 9, 11, 3, W_[4]); b.rect(x + 1, y - 6, 2, 6, W_[2]); b.rect(x + 8, y - 6, 2, 6, W_[2]); b.rect(s > 0 ? x : x + 8, y - 21, 3, 13, W_[3]); b.rect(s > 0 ? x : x + 8, y - 21, 1, 13, W_[5]); },
    item(b, x, y, k) {
      x = Math.round(x);
      if (k === 'bowl') { b.ell(x + 2, y - 2, 4, 3, PAL.cream[3]); b.rect(x - 2, y - 5, 9, 2, PAL.cream[4]); b.rect(x - 1, y - 5, 7, 1, PAL.copper[4]); }
      else if (k === 'candle') { b.rect(x, y - 7, 3, 7, PAL.cream[4]); b.set(x + 1, y - 9, WARMG[3]); b.set(x + 1, y - 8, WARMG[5]); b.rect(x - 1, y - 1, 5, 1, IR[4]); }
      else if (k === 'mug') { b.rect(x, y - 7, 5, 7, W_[4]); b.rect(x, y - 8, 5, 2, PAL.cream[4]); b.rect(x + 5, y - 5, 2, 3, W_[2]); b.rect(x, y - 3, 5, 1, IR[4]); }
      else if (k === 'bread') { b.ball(x + 3, y - 3, 5, 3.4, PAL.copper, { d: 0, lo: 0.3 }); b.line(x + 1, y - 5, x + 3, y - 3, PAL.cream[3]); }
      else if (k === 'fish') Na.fishB(b, x + 4, y - 3, 12, PAL.blue);
      else if (k === 'jar') { b.rect(x, y - 8, 6, 8, PAL.honey[3]); b.rect(x + 1, y - 7, 1, 6, PAL.honey[5]); b.rect(x, y - 9, 6, 2, PAL.cream[3]); }
      else if (k === 'bottle') { b.rect(x, y - 7, 4, 7, PAL.green[3]); b.rect(x + 1, y - 10, 2, 3, PAL.green[4]); b.set(x + 1, y - 5, PAL.green[5]); }
      else if (k === 'glassb') { b.ball(x + 3, y - 4, 4, 4, PAL.teal, { d: 0 }); b.rect(x + 2, y - 10, 2, 4, PAL.teal[4]); }
      else if (k === 'glassr') { b.ball(x + 3, y - 4, 4, 4, PAL.red, { d: 0 }); b.rect(x + 2, y - 9, 3, 2, PAL.red[4]); }
      else if (k === 'glassy') { b.ball(x + 3, y - 5, 3, 5, PAL.gold, { d: 0 }); }
      else if (k === 'glassp') { b.poly([[x, y], [x - 1, y - 7], [x + 7, y - 7], [x + 6, y]], PAL.purple[3]); b.line(x + 1, y - 6, x + 1, y - 1, PAL.purple[5]); }
      else if (k === 'thread') { b.rect(x, y - 7, 5, 7, [PAL.red, PAL.blue, PAL.honey, PAL.green, PAL.purple][(x * 7 + y) % 5][3]); b.rect(x - 1, y - 8, 7, 1, W_[4]); b.rect(x - 1, y - 1, 7, 1, W_[2]); b.rect(x + 1, y - 6, 1, 5, C('#ffffff')); }
      else if (k === 'book') { b.rect(x, y - 8, 2, 8, PAL.red[3]); b.rect(x + 2, y - 7, 2, 7, PAL.blue[3]); b.rect(x + 4, y - 9, 3, 9, PAL.green[3]); }
      else if (k === 'plant') { b.rect(x, y - 4, 5, 4, PAL.copper[3]); b.ell(x + 2, y - 7, 4, 3, PAL.leafD[3]); b.ell(x + 1, y - 8, 2, 1.4, PAL.leafD[5]); }
      else if (k === 'ship') { b.poly([[x - 2, y - 3], [x + 9, y - 3], [x + 6, y], [x, y]], W_[3]); b.poly([[x + 3, y - 11], [x + 3, y - 4], [x + 9, y - 4]], PAL.cream[4]); b.poly([[x + 2, y - 9], [x + 2, y - 4], [x - 2, y - 4]], PAL.red[4]); }
      else if (k === 'helm') { b.ball(x + 3, y - 3, 4.4, 4, IR, { d: 0 }); b.rect(x - 1, y - 2, 9, 2, IR[4]); }
      else if (k === 'ore') { b.ball(x + 3, y - 3, 4, 3, PAL.rockC, { d: 0 }); b.set(x + 2, y - 4, PAL.gold[5]); b.set(x + 4, y - 2, PAL.gold[4]); }
      else if (k === 'cheese') { b.poly([[x, y], [x, y - 5], [x + 8, y - 3], [x + 8, y]], PAL.honey[4]); b.set(x + 3, y - 2, PAL.honey[2]); }
    },
    shelf(b, x, y, w, items) { b.rect(x, y, w, 3, W_[3]); b.rect(x, y, w, 1, W_[5]); b.rect(x, y + 3, w, 1, DARKIN[1]); b.line(x + 2, y + 3, x + 2, y + 6, W_[2]); b.line(x + w - 3, y + 3, x + w - 3, y + 6, W_[2]); const s = (w - 3) / items.length; items.forEach((k, i) => F_.item(b, x + 3 + i * s, y, k)); },
    rug(b, x, y, w, Q) { b.rect(x, y - 2, w, 2, Q[3]); for (let i = 0; i < w; i += 4) b.rect(x + i, y - 2, 2, 1, Q[5]); },
    stove(b, x, y, fires) { b.rect(x, y - 20, 18, 18, IR[2]); b.rect(x, y - 20, 18, 2, IR[4]); b.rect(x, y - 20, 2, 18, IR[3]); b.rect(x + 2, y - 2, 3, 2, IR[1]); b.rect(x + 13, y - 2, 3, 2, IR[1]); b.rect(x + 4, y - 13, 10, 8, C('#2a1018')); fires.push({ x: (x + 5 - OX) / 2, y: (y - 12 - OY) / 2, w: 4, h: 3.5 }); b.rect(x + 7, y - 44, 5, 25, IR[2]); b.rect(x + 7, y - 44, 1, 25, IR[4]); b.ball(x + 9, y - 23, 6, 3.6, PAL.copper, { d: 0 }); b.rect(x + 2, y - 23, 3, 2, PAL.copper[4]); },
    hearth(b, x, y, w, fires, R) { const h = 32; Na.stones(b, x, y - h, w, h, R || ST, x + 1, 7); b.rect(x - 2, y - h - 2, w + 4, 4, W_[4]); b.rect(x - 2, y - h - 2, w + 4, 1, W_[6]); const a = w - 12; for (let j = 0; j < 20; j++) for (let i = 0; i < a; i++) { const u = (i + 0.5 - a / 2) / (a / 2); if (j < 6 * (1 - Math.sqrt(1 - u * u))) continue; b.set(x + 6 + i, y - 20 + j, C(j > 13 ? '#4a1c20' : '#26121c')); } b.limb(x + 8, y - 3, x + w - 9, y - 4, 4, WD); fires.push({ x: (x + 7 - OX) / 2, y: (y - 16 - OY) / 2, w: (a - 2) / 2, h: 7 }); },
    netw(b, x, y, w, h) { for (let k = 0; k <= w / 5; k++) for (let j = 0; j < h - Math.sin(k / (w / 5) * 3.14) * -5; j++) { const X1 = x + k * 5 + Math.sin(j * 0.2 + k) * 1; b.set(X1, y + j, RO[j % 4 === 0 ? 4 : 3]); if (j % 5 === 2 && k < w / 5) b.line(X1, y + j, X1 + 5, y + j + (k & 1 ? 1 : -1), RO[2]); } for (let k = 0; k < w / 9; k++) b.ball(x + 4 + k * 9, y + h + Math.sin((k + 0.5) / (w / 9) * 3.14) * 5, 2.6, 2.6, k & 1 ? PAL.red : PAL.cream, { d: 0 }); },
    tools(b, x, y, n, seed) { b.rect(x, y, n * 7 + 2, 2, W_[4]); for (let k = 0; k < n; k++) { const X1 = x + 3 + k * 7, q = (h2(k, seed, 2) * 4) | 0; b.rect(X1, y + 2, 1, 9, W_[5]); if (q === 0) { b.rect(X1 - 2, y + 10, 5, 4, IR[4]); b.rect(X1 - 2, y + 10, 5, 1, IR[5]); } else if (q === 1) { b.line(X1 - 1, y + 9, X1 - 2, y + 15, IR[4]); b.line(X1 + 1, y + 9, X1 + 2, y + 15, IR[4]); } else if (q === 2) { b.rect(X1 - 1, y + 9, 3, 7, IR[4]); b.rect(X1 - 1, y + 9, 1, 7, IR[5]); } else { b.rect(X1 - 3, y + 11, 7, 2, IR[4]); b.set(X1 - 3, y + 12, IR[5]); } } },
    horseshoe(b, x, y) { b.line(x, y, x, y + 5, IR[4], 2); b.line(x + 6, y, x + 6, y + 5, IR[3], 2); b.rect(x, y - 1, 8, 2, IR[5]); },
    sack(b, x, y, R) { b.ball(x + 6, y - 7, 7, 7, R || PAL.cream, { d: 0.2, lo: 0.2, hi: 0.9 }); b.rect(x, y - 3, 13, 3, (R || PAL.cream)[2]); b.poly([[x + 3, y - 13], [x + 6, y - 11], [x + 10, y - 14], [x + 9, y - 10], [x + 4, y - 10]], (R || PAL.cream)[3]); b.rect(x + 4, y - 11, 5, 1, RO[1]); },
    pic(b, x, y, k) { b.rect(x, y, 13, 11, PAL.gold[2]); b.rect(x, y, 13, 1, PAL.gold[4]); b.rect(x + 1, y + 1, 11, 9, PAL.blue[4]); if (k === 0) { b.rect(x + 1, y + 6, 11, 4, PAL.blue[2]); b.poly([[x + 6, y + 2], [x + 6, y + 6], [x + 10, y + 6]], PAL.cream[4]); } else if (k === 1) { b.ell(x + 6, y + 8, 4, 3, PAL.leafD[3]); b.set(x + 9, y + 2, PAL.gold[5]); } else { b.rect(x + 1, y + 1, 11, 9, PAL.cream[3]); b.ell(x + 6, y + 6, 3, 3, PAL.red[4]); } },
  };
  // 手前の柱・方杖・床のふち
  function frame(f, x, y, w, h, o) {
    o = o || {}; const R = o.R || WD, t = o.t || 7;
    if (o.stone) { Na.stones(f, x, y, t + 1, h, o.stone, 5, 9); Na.stones(f, x + w - t - 1, y, t + 1, h, o.stone, 9, 9); }
    else { beam(f, x, y, x, y + h - 1, t, R); beam(f, x + w - t, y, x + w - t, y + h - 1, t, R); }
    if (o.arch) { const r = w / 2 - t, top = o.arch; for (let i = 0; i < w - t * 2; i++) { const u = (i + 0.5 - r) / r, d = top * (1 - Math.sqrt(Math.max(0, 1 - u * u))); const S = o.stone || R; for (let j = 0; j < d + 6; j++) f.set(x + t + i, y + j, j > d + 4.4 ? S[1] : j > d - 1 ? ((Math.floor((i + 400) / 7)) & 1 ? S[4] : S[3]) : tone(S, U01(0.6 + (h2(i / 8 | 0, j / 6 | 0, 3) - 0.5) * 0.24 - (j % 6 === 0 ? 0.24 : 0)), i, j, 0)); } }
    else { beam(f, x, y, x + w - 1, y, 6, R); if (!o.nob) { beam(f, x + t, y + 16, x + t + 11, y + 6, 3, R); beam(f, x + w - t - 1, y + 16, x + w - t - 12, y + 6, 3, R); } }
    for (let i = t; i < w - t; i++) for (let j = 0; j < 5; j++) if (!o.arch) f.set(x + i, y + 6 + j, 0) && 0;
    floorLip(f, x, y + h, w, o.lip || R);
  }

  // ---------------- 部品のまとめ ----------------
  function ctx(w, h, flat) {
    const W = w * 32, H = h * 32, mk = () => new Buf(W + OX * 2, H + OY + 6);
    return { W, H, b: mk(), f: mk(), L: mk(), win: [], fires: [], chims: [], cloth: [], flat, x: OX, y: OY, fl: OY + H };
  }
  // 上に建物や岩があるとき：屋根のかわりに、梁の天端と小びさし
  function flatTop(c, wk, WR, R, seed, yTop) {
    wall(c.b, c.x + 1, c.y, c.W - 2, c.H - IH, wk, WR, seed);
    beam(c.b, c.x - 3, c.y, c.x + c.W + 2, c.y, 6, WD); for (let k = 0; k < c.W / 16; k++) { c.b.rect(c.x + 4 + k * 16, c.y + 6, 5, 5, WD[2]); c.b.rect(c.x + 4 + k * 16, c.y + 6, 5, 1, WD[4]); }
    roof(c.b, { cx: c.x + c.W / 2, hw: c.W / 2 + 7, ridge: c.W / 2 - 1, y0: c.y + 13, y1: c.y + 25, R, seed, kind: 'scallop' }); eave(c.b, c.x, c.y + 29, c.W);
  }
  // 屋根の高さの上限（上の空き具合で）
  const cap = (c, y) => c.flat === 1 ? Math.max(c.y - 26, y) : y;
  const pick = (a, s, k) => a[(h2(s & 65535, k, 77) * a.length) | 0];

  // ================ 住まい ================
  const HOUSE = {
    fish(c, s) {   // 港町：青い屋根、網、浮き、帆布
      const { b, f, L, x, y, W, H, fl } = c, v = s % 3, R = v === 1 ? PAL.navy : PAL.blue, WR = v === 2 ? MINT : WHITE, cx = x + W / 2, wk = v === 1 ? 'planksV' : 'planksH';
      const Q = pick([PAL.red, PAL.blue, PAL.teal], s, 1);
      if (c.flat === 2) { flatTop(c, wk, WR, R, s); win(b, L, c.win, x + 36, y + 32, 20, 12, { F: PAL.navy, cur: Q }); }
      else {
        wall(b, x + 1, y + 20, W - 2, H - 20 - IH, wk, WR, s); beam(b, x + 1, y + 20, x + 1, fl - IH, 4, WG); beam(b, x + W - 5, y + 20, x + W - 5, fl - IH, 4, WG);
        if (v === 0) {   // ひっくり返した舟の屋根
          const y0 = cap(c, y - 34); const half = roof(b, { cx, hw: W / 2 + 14, y0, y1: y + 22, ridge: 6, prof: 'dome', kind: 'shingle', R, seed: s });
          for (let q = 0; q < 5; q++) { const yy = y0 + 9 + q * 10; if (yy > y + 18) break; const h = half(yy); for (let i = -h + 3; i < h - 3; i++) b.set(cx + i, yy + Math.round((i / h) ** 2 * 5), i < 0 ? PAL.cream[3] : PAL.cream[2]); }
          b.rect(cx - 4, y0 - 7, 8, y + 20 - y0, W_[3]); b.rect(cx - 4, y0 - 7, 2, y + 20 - y0, W_[5]); b.rect(cx + 3, y0 - 7, 1, y + 20 - y0, W_[1]); b.poly([[cx - 7, y0 - 8], [cx, y0 - 15], [cx + 7, y0 - 8], [cx + 4, y0 + 2], [cx - 4, y0 + 2]], W_[4]); b.line(cx - 7, y0 - 8, cx, y0 - 15, W_[6]);
          for (const q of [-22, 22]) win(b, L, c.win, cx + q - 6, y + 2, 12, 12, { k: 'round', F: PAL.gold });
          chimney(b, x + W - 22, cap(c, y - 34), 10, 24, WHITE, c.chims);
        } else if (v === 1) {   // 正面に三角屋根、滑車つき
          const y0 = cap(c, y - 44); chimney(b, x + 12, y0 + 16, 11, 30, BRICK, c.chims);
          gable(b, { cx, hw: W / 2 + 12, y0, y1: y + 24, R, seed: s, wk: 'planksV', WR, prof: 'line', board: PAL.cream, th: 11 });
          win(b, L, c.win, cx - 9, y - 6, 18, 17, { k: 'arch', F: PAL.cream, sh: PAL.red, cur: PAL.cream });
          b.rect(cx - 2, y0 + 9, 4, 6, WD[3]); b.rect(cx + 2, y0 + 10, 13, 3, WD[4]); b.ball(cx + 14, y0 + 14, 3, 3, IR, { d: 0 }); b.line(cx + 14, y0 + 17, cx + 14, y0 + 26, RO[3]);
        } else {   // 棟の長い屋根と、丸窓の屋根窓
          const y0 = cap(c, y - 30); chimney(b, x + W - 26, y0 - 12, 12, 26, WHITE, c.chims);
          roof(b, { cx, hw: W / 2 + 13, y0, y1: y + 21, ridge: 26, prof: 'bell', kind: 'scallop', R, seed: s });
          if (!c.flat) { gable(b, { cx: cx - 12, hw: 18, y0: y - 22, y1: y + 6, R, seed: s + 4, wk: 'planksV', WR: WHITE, board: PAL.cream, th: 7 }); win(b, L, c.win, cx - 18, y - 10, 12, 12, { k: 'round', F: PAL.gold }); }
          b.line(x + 8, y0 - 4, x + 8, y0 - 18, IR[4]); b.line(x + 2, y0 - 12, x + 14, y0 - 12, IR[4]); Na.fishB(b, x + 8, y0 - 19, 15, PAL.gold);
        }
        eave(b, x, y + 26, W, 6);
        if (v !== 1) win(b, L, c.win, x + 12, y + 31, 16, 12, { F: PAL.navy, cur: Q, sh: v === 2 ? PAL.red : PAL.blue }); else F_.netw(b, x + 10, y + 27, 34, 14);
        if (v === 0) F_.netw(b, x + 52, y + 27, 34, 13); else if (v === 2) { b.ball(x + 64, y + 36, 8, 8, PAL.cream, { d: 0 }); b.ball(x + 64, y + 36, 4, 4, WHITE, { d: 0, hi: 0.4 }); for (const [p, q] of [[-7, 0], [6, 0], [0, -7], [0, 6]]) b.rect(x + 63 + p, y + 35 + q, 3, 3, PAL.red[3]); } else win(b, L, c.win, x + 62, y + 31, 16, 12, { F: PAL.cream, sh: PAL.red });
      }
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, WG);
      room(b, x + 6, fl - IH, W - 12, IH, 'planksV', pick([MINT, PAL.blue, WHITE], s, 2), s + 5, { dado: W_ });
      if (s % 2) { F_.bed(b, x + 52, fl - 3, Q); F_.table(b, x + 12, fl - 3, 24, ['bowl', 'fish']); F_.shelf(b, x + 54, fl - 28, 30, ['ship', 'jar', 'book']); F_.netw(b, x + 12, fl - 42, 24, 9); }
      else { F_.bed(b, x + 10, fl - 3, Q); F_.table(b, x + 56, fl - 3, 26, ['mug', 'bread']); F_.shelf(b, x + 12, fl - 28, 28, ['book', 'ship', 'plant']); b.ball(x + 68, fl - 32, 7, 7, W_, { d: 0 }); b.ball(x + 68, fl - 32, 4, 4, PAL.cream, { d: 0 }); b.line(x + 68, fl - 32, x + 71, fl - 35, PLUM); }
      lantern(b, L, cx - 1, fl - IH + 9);
      frame(f, x, fl - IH, W, IH, { R: WG });
      // 外まわり：浮き・綱・かご
      const sd = s & 1 ? 1 : -1, ex = sd > 0 ? x + W + 3 : x - 4;
      f.line(ex, fl - 38, ex, fl - 14, RO[3]); for (const [q, P] of [[0, PAL.red], [9, PAL.cream], [18, PAL.honey]]) f.ball(ex, fl - 34 + q, 4, 4, P, { d: 0 });
      Na.basketB(f, sd > 0 ? x - 14 : x + W + 1, fl - 12, 14, 12); Na.fishB(f, sd > 0 ? x - 7 : x + W + 8, fl - 13, 14, PAL.blue);
      if (!c.flat) c.cloth.push({ k: 'pennant', x: x + (v === 2 ? W - 8 : 6), y: y - 2, R: Q });
    },
    fire(c, s, cave) {   // 山の民：石と鉄、赤銅の屋根、太い煙突
      const { b, f, L, x, y, W, H, fl } = c, v = s % 3, R = v === 1 ? PAL.red : PAL.copper, WR = cave ? PAL.rockA.slice(1) : v === 2 ? PAL.rockB.slice(1) : ST, cx = x + W / 2, Q = pick([PAL.red, PAL.copper, PAL.purple], s, 1);
      const seg = (X1, Y1) => win(b, L, c.win, X1, Y1, 14, 14, { k: 'arch', F: IR, cur: null });
      if (c.flat === 2) {
        wall(b, x, y, W, H - IH, 'stone', WR, s); b.rect(x - 2, y, W + 4, 5, WR[4]); b.rect(x - 2, y + 5, W + 4, 1, WR[0]);
        for (let k = 0; k < 6; k++) { b.rect(x + 4 + k * 16, y + 6, 7, 5, WR[3]); b.rect(x + 4 + k * 16, y + 10, 7, 1, WR[1]); }
        awning(b, x + 6, y + 14, W - 12, 11, PAL.copper, PAL.honey, { sw: 12 }); seg(x + 14, y + 31); b.rect(x + 38, y + 30, 20, 13, IR[1]); b.rect(x + 39, y + 31, 18, 11, W_[3]); F_.horseshoe(b, x + 44, y + 33); seg(x + W - 28, y + 31);
        c.chims.push({ x: (W - 20) / 2, y: -4 });
      } else {
        wall(b, x, y + 18, W, H - 18 - IH, 'stone', WR, s);
        for (const q of [0, W - 9]) for (let k = 0; k < 4; k++) { b.rect(x + q, y + 20 + k * 8, 9, 7, WR[4]); b.rect(x + q, y + 26 + k * 8, 9, 1, WR[1]); }
        if (v === 0) {   // 急な赤銅の屋根と、太い煙突
          const y0 = cap(c, y - 40); chimney(b, x + W - 24, y0 - 6, 17, y + 20 - y0, BRICK, c.chims);
          roof(b, { cx: cx - 4, hw: W / 2 + 13, y0, y1: y + 20, ridge: 12, prof: 'steep', kind: 'plate', R, seed: s }); if (!c.flat) { gable(b, { cx: cx - 8, hw: 17, y0: y - 24, y1: y + 4, R: PAL.red, seed: s + 4, wk: 'stone', WR: ST, board: IR, th: 7 }); win(b, L, c.win, cx - 13, y - 9, 10, 11, { k: 'arch', F: IR }); }
        } else if (v === 1) {   // 段々の石の妻
          const y0 = cap(c, y - 38), n = 5, hh = y + 22 - y0; pipe(b, x + 12, y0 - 2, 8, 34, c.chims);
          for (let k = 0; k < n; k++) { const w2 = 14 + k * (W + 6 - 14) / (n - 1), Y1 = y0 + k * hh / n; Na.stones(b, Math.round(cx - w2 / 2), Math.round(Y1), Math.round(w2), Math.round(y + 24 - Y1), WR, s + k, 10); }
          for (let k = 0; k < n; k++) { const w2 = 14 + k * (W + 6 - 14) / (n - 1), Y1 = y0 + k * hh / n; for (const q of [-1, 1]) { const X1 = Math.round(cx + q * w2 / 2 - (q > 0 ? 13 : 1)); b.rect(X1, Math.round(Y1) - 4, 14, 5, R[3]); b.rect(X1, Math.round(Y1) - 4, 14, 1, R[5]); b.rect(X1, Math.round(Y1), 14, 1, R[1]); } }
          b.rect(cx - 7, y0 - 4, 14, 5, R[3]); b.rect(cx - 7, y0 - 4, 14, 1, R[5]); win(b, L, c.win, cx - 9, y - 6, 18, 18, { k: 'round', F: IR }); b.ball(cx, y0 - 8, 3.4, 3.4, PAL.gold, { d: 0 });
        } else {   // 釜のふたのような丸屋根
          const y0 = cap(c, y - 28); pipe(b, x + W - 26, y0 - 16, 9, 30, c.chims); roof(b, { cx, hw: W / 2 + 10, y0, y1: y + 20, ridge: 5, prof: 'dome', kind: 'plate', R, seed: s });
          b.rect(cx - 5, y0 - 8, 10, 8, IR[3]); b.rect(cx - 7, y0 - 10, 14, 3, IR[4]); b.ball(cx, y0 - 12, 3, 3, PAL.gold, { d: 0 }); for (const q of [-24, 24]) { win(b, L, c.win, cx + q - 6, y + 1, 12, 12, { k: 'round', F: IR }); }
        }
        eave(b, x, y + 24, W); seg(x + 13, y + 30); seg(x + W - 27, y + 30); b.rect(cx - 9, y + 30, 18, 13, IR[1]); b.rect(cx - 8, y + 31, 16, 11, W_[3]); b.rect(cx - 5, y + 34, 9, 3, IR[4]); b.rect(cx - 2, y + 37, 4, 3, IR[3]); b.rect(cx - 5, y + 34, 9, 1, IR[5]);
      }
      b.rect(x - 1, fl - IH - 5, W + 2, 5, WR[4]); b.rect(x - 1, fl - IH - 1, W + 2, 1, WR[0]);
      room(b, x + 6, fl - IH, W - 12, IH, s % 2 ? 'stone' : 'brick', s % 2 ? PAL.rockA.slice(1) : BRICK, s + 5);
      if (s % 2) { F_.stove(b, x + 12, fl - 3, c.fires); F_.bed(b, x + 50, fl - 3, Q); F_.shelf(b, x + 50, fl - 27, 32, ['helm', 'ore', 'mug']); F_.horseshoe(b, x + 36, fl - 32); }
      else { F_.hearth(b, x + 52, fl - 3, 32, c.fires, WR); F_.bed(b, x + 10, fl - 3, Q); F_.tools(b, x + 12, fl - 38, 4, s); F_.item(b, x + 58, fl - 37, 'mug'); F_.item(b, x + 70, fl - 37, 'candle'); }
      frame(f, x, fl - IH, W, IH, { stone: WR, arch: 13, lip: WR });
      // 鉄の灯・鉱石の箱
      const ex = s & 1 ? x - 7 : x + W + 6; f.rect(s & 1 ? x - 8 : x + W, fl - 40, 8, 2, IR[2]); lantern(f, L, ex, fl - 34, PAL.copper);
      const q = s & 1 ? x + W + 1 : x - 19; Na.crateB(f, q, fl - 11, 18, 11, WD); f.ball(q + 6, fl - 12, 5, 4, PAL.rockC, { d: 0 }); f.ball(q + 12, fl - 12, 4, 4, PAL.gold, { d: 0 });
    },
    vine(c, s) {   // 森の民：木と編み細工、草の屋根、花
      const { b, f, L, x, y, W, H, fl } = c, v = s % 3, cx = x + W / 2, Q = pick([PAL.green, PAL.pink, PAL.purple], s, 1), FL = pick([PAL.pink, PAL.honey, PAL.purple], s, 2);
      const wk = v === 1 ? 'plaster' : 'wicker', WR = v === 1 ? PAL.plaster : WICK;
      if (c.flat === 2) { flatTop(c, wk, WR, PAL.green, s); win(b, L, c.win, x + 14, y + 31, 16, 12, { F: W_, box: [FL, PAL.cream] }); win(b, L, c.win, x + 62, y + 31, 16, 12, { F: W_, box: [FL, PAL.cream] }); hangPot(b, cx, y + 28, FL); }
      else {
        wall(b, x + 2, y + 18, W - 4, H - 18 - IH, wk, WR, s); beam(b, x + 1, y + 18, x + 1, fl - IH, 5, W_); beam(b, x + W - 6, y + 18, x + W - 6, fl - IH, 5, W_);
        if (v === 0) {   // もこもこの草屋根と、まゆ形の窓
          const y0 = cap(c, y - 36); chimney(b, x + 16, y0 + 2, 10, 24, WG, c.chims, { pots: 0 });
          roof(b, { cx, hw: W / 2 + 15, y0, y1: y + 20, ridge: 14, prof: 'dome', kind: 'thatch', R: MOSS, seed: s, fl: 9 });
          if (!c.flat) { for (let i = -20; i <= 20; i++) for (let j = 0; j < 7; j++) { const yy = y - 16 + (i / 20) ** 2 * 13 + j; b.set(cx + i, yy, j < 1 ? MOSS[5] : j > 5 ? MOSS[0] : MOSS[4 - (j >> 1)]); } for (let i = -15; i <= 15; i++) for (let yy = y - 9 + (i / 20) ** 2 * 13; yy < y + 6; yy++) b.set(cx + i, yy, WICK[2]); win(b, L, c.win, cx - 8, y - 7, 16, 11, { k: 'arch', F: W_, cur: Q }); }
        } else if (v === 1) {   // 木組みの三角屋根に蔦
          const y0 = cap(c, y - 44); gable(b, { cx, hw: W / 2 + 13, y0, y1: y + 23, R: PAL.green, seed: s, wk: 'plaster', WR: PAL.plaster, board: W_, timber: 1, th: 11, fin: PAL.green, prof: 'bell' });
          win(b, L, c.win, cx - 8, y - 9, 16, 13, { F: W_, box: [FL, PAL.cream, FL], cur: PAL.cream }); ivy(b, x - 8, y - 4, 34, 46, s, FL);
        } else {   // 葉をかさねた、とんがり帽子
          const y0 = cap(c, y - 52); roof(b, { cx, hw: W / 2 + 14, y0, y1: y + 20, ridge: 1, prof: 'bell', kind: 'hex', R: PAL.leafT, seed: s, fl: 5 });
          b.line(cx, y0, cx + 4, y0 - 9, W_[3], 2); b.poly([[cx + 4, y0 - 9], [cx + 15, y0 - 14], [cx + 10, y0 - 5]], PAL.leafD[4]); if (!c.flat) win(b, L, c.win, cx - 7, y - 4, 14, 13, { k: 'round', F: W_ });
        }
        eave(b, x, y + 25, W); win(b, L, c.win, x + 13, y + 30, 15, 10, { F: W_, box: [FL, PAL.cream] }); win(b, L, c.win, x + W - 28, y + 30, 15, 10, { F: W_, box: [PAL.cream, FL] }); hangPot(b, cx, y + 26, FL);
      }
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, W_);
      room(b, x + 6, fl - IH, W - 12, IH, s % 2 ? 'plaster' : 'wicker', s % 2 ? PAL.plaster : WICK, s + 5, { dado: s % 2 ? PAL.green : null });
      if (s % 2) { F_.bed(b, x + 10, fl - 3, Q); F_.table(b, x + 56, fl - 3, 26, ['plant', 'bowl']); F_.shelf(b, x + 52, fl - 27, 32, ['thread', 'thread', 'plant', 'jar']); F_.pic(b, x + 18, fl - 36, 1); }
      else { F_.bed(b, x + 52, fl - 3, Q); F_.chair(b, x + 12, fl - 3, 1); pot(b, x + 34, fl - 3, PAL.copper, FL); F_.shelf(b, x + 12, fl - 28, 28, ['plant', 'thread', 'book']); for (let k = 0; k < 6; k++) { b.line(x + 58 + k * 5, fl - 44, x + 58 + k * 5, fl - 38, PAL.leafY[2]); flower(b, x + 58 + k * 5, fl - 36, 1, [FL, PAL.cream][k & 1]); } }
      frame(f, x, fl - IH, W, IH, { R: W_ });
      for (let i = 0; i < W + 6; i += 3) { const yy = fl - IH + 6 + Math.abs(Math.sin(i * 0.26 + s)) * 6; f.ell(x - 3 + i, yy, 2.4, 1.8, PAL.leafD[2 + (i % 3 ? 1 : 0)]); f.ell(x - 4 + i, yy - 1, 1.4, 1, PAL.leafD[4]); if (i % 15 === 6) flower(f, x - 3 + i, Math.round(yy) + 2, 1, FL); }
      pot(f, s & 1 ? x - 8 : x + W + 8, fl, PAL.copper, FL, 1.1); pot(f, s & 1 ? x + W + 7 : x - 7, fl, WICK, PAL.cream);
      if (!c.flat && v !== 1) c.cloth.push({ k: 'laundry', x: x + W + 2, y: y + 40, R: Q, w: 22 });
    },
    pod(c, s) {   // 大樹にかかる巣箱の家
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      for (const q of [-1, 1]) { b.line(cx + q * 14, y - 60, cx + q * 26, y + 4, RO[1], 3); b.line(cx + q * 14, y - 60, cx + q * 26, y + 4, RO[3]); }
      for (let j = -52; j <= 50; j++) { const h = Math.sqrt(Math.max(0, 1 - (j / 52) ** 2)) * 47; for (let i = Math.ceil(-h); i <= h; i++) { const k = ((i + 100) >> 2) + ((j + 100) >> 2); b.set(cx + i, y + 46 + j, tone(WICK, U01(0.74 - i / 47 * 0.24 - j / 52 * 0.24 + (k & 1 ? 0.1 : -0.12)), i, j, 0.3)); } }
      roof(b, { cx, hw: W / 2 + 10, y0: y - 34, y1: y + 14, ridge: 2, prof: 'bell', kind: 'hex', R: PAL.leafD, seed: s, fl: 6 }); eave(b, x + 4, y + 18, W - 8);
      win(b, L, c.win, cx - 7, y + 24, 14, 14, { k: 'round', F: W_, cur: PAL.pink }); room(b, x + 12, fl - IH, W - 24, IH, 'wicker', WICK, s);
      F_.bed(b, x + 46, fl - 3, PAL.green, 32); F_.shelf(b, x + 48, fl - 27, 26, ['book', 'plant', 'jar']); F_.table(b, x + 16, fl - 3, 22, ['bowl', 'candle']);
      frame(f, x + 6, fl - IH, W - 12, IH, { R: W_ }); for (let i = 0; i < W; i += 4) f.ell(x + i, fl - IH + 6 + Math.abs(Math.sin(i * 0.2)) * 5, 3, 2, PAL.leafD[3 + (i % 8 ? 0 : 1)]);
    },
    bee(c, s) {   // 蜜の民：まるい蜜色の屋根、六角の窓、花と蜜つぼ
      const { b, f, L, x, y, W, H, fl } = c, v = s % 3, cx = x + W / 2, FL = pick([PAL.pink, PAL.purple, PAL.red], s, 2), Q = pick([PAL.honey, PAL.red, PAL.purple], s, 1);
      const hx = (X1, Y1, z) => win(b, L, c.win, X1, Y1, z || 14, z || 14, { k: 'hex', F: PAL.copper });
      if (c.flat === 2) { flatTop(c, 'honey', HWALL, PAL.honey, s); hx(x + 14, y + 30); hx(x + W - 28, y + 30); hx(cx - 7, y + 30); }
      else {
        wall(b, x + 2, y + 18, W - 4, H - 18 - IH, 'honey', HWALL, s);
        if (v === 0) {   // 蜂の巣かごの形の屋根
          const y0 = cap(c, y - 46), hh = y + 20 - y0, n = Math.round(hh / 9); for (let k = 0; k < n; k++) { const t = (k + 0.8) / n, h = 12 + (W / 2 + 2) * Math.sqrt(1 - (1 - t) ** 2), Y1 = y0 + (k + 0.5) * hh / n; for (let j = -6; j <= 6; j++) { const w2 = h + Math.sqrt(1 - (j / 7) ** 2) * 6 - 4; for (let i = Math.ceil(-w2); i <= w2; i++) { const q = ((i + 200 + j) % 9) < 1.4; b.set(cx + i, Y1 + j, tone(STRAW, U01(0.72 - i / w2 * 0.22 - j * 0.06 + (q ? -0.22 : 0) + (h2((i + 200 + j) / 9 | 0, k, s) - 0.5) * 0.14), i, j, 0.3)); } } }
          b.rect(cx - 3, y0 - 9, 6, 8, W_[3]); b.ball(cx, y0 - 11, 4, 4, PAL.gold, { d: 0 }); if (!c.flat) { hx(cx - 8, y - 14, 16); for (const q of [-28, 28]) hx(cx + q - 6, y - 2, 12); }
        } else if (v === 1) {   // 六角の瓦と、灯をともす小さな塔
          const y0 = cap(c, y - 30); if (!c.flat) { b.rect(cx - 11, y0 - 18, 22, 20, HWALL[3]); b.rect(cx - 11, y0 - 18, 3, 20, W_[3]); b.rect(cx + 8, y0 - 18, 3, 20, W_[2]); hx(cx - 6, y0 - 16, 12); roof(b, { cx, hw: 17, y0: y0 - 34, y1: y0 - 19, ridge: 2, prof: 'bell', kind: 'hex', R: PAL.copper, seed: s + 1 }); b.ball(cx, y0 - 37, 3, 3, PAL.gold, { d: 0 }); }
          roof(b, { cx, hw: W / 2 + 13, y0, y1: y + 20, ridge: 14, prof: 'gambrel', kind: 'hex', R: PAL.honey, seed: s });
        } else {   // 花の咲く、麦わらのまる屋根
          const y0 = cap(c, y - 38); chimney(b, x + W - 26, y0, 11, 24, HWALL, c.chims); roof(b, { cx, hw: W / 2 + 14, y0, y1: y + 20, ridge: 10, prof: 'dome', kind: 'thatch', R: STRAW, seed: s, fl: 14 }); if (!c.flat) hx(cx - 9, y - 8, 18);
        }
        eave(b, x, y + 25, W); hx(x + 13, y + 29, 13); hx(x + W - 26, y + 29, 13); b.poly([[cx - 8, y + 30], [cx + 8, y + 30], [cx + 8, y + 40], [cx, y + 44], [cx - 8, y + 40]], PAL.red[3]); b.ell(cx, y + 36, 5, 3, PAL.honey[4]); b.rect(cx - 2, y + 34, 2, 5, PLUM); b.rect(cx + 2, y + 34, 1, 5, PLUM);
      }
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, W_);
      room(b, x + 6, fl - IH, W - 12, IH, 'honey', HWALL, s + 5, { dado: W_ });
      if (s % 2) { F_.bed(b, x + 52, fl - 3, Q); F_.table(b, x + 12, fl - 3, 28, ['jar', 'bread', 'mug']); F_.shelf(b, x + 52, fl - 27, 32, ['jar', 'jar', 'jar', 'candle']); F_.pic(b, x + 18, fl - 38, 2); }
      else { F_.bed(b, x + 10, fl - 3, Q); F_.shelf(b, x + 50, fl - 28, 34, ['jar', 'candle', 'jar', 'jar']); F_.table(b, x + 56, fl - 3, 26, ['jar', 'bowl']); F_.pic(b, x + 20, fl - 38, 1); }
      frame(f, x, fl - IH, W, IH, { R: W_, arch: 12 });
      const e = s & 1 ? x - 14 : x + W + 3; f.blit(HIVE(), e - 4, fl - 28); pot(f, s & 1 ? x + W + 8 : x - 8, fl, PAL.honey, FL, 1.1);
      if (!c.flat) c.cloth.push({ k: 'bunting', x: x + 2, y: y + 47, R: PAL.honey, R2: FL, w: W - 4 });
    },
    plain(c, s) {   // まだだれも住んでいない家：しっくいと木組み、赤い瓦
      const { b, f, L, x, y, W, H, fl } = c, v = s % 3, cx = x + W / 2, WR = PAL.plaster, R = PAL.red;
      if (c.flat === 2) { flatTop(c, 'plaster', WR, R, s); win(b, L, c.win, x + 16, y + 31, 16, 12, { sh: PAL.green }); win(b, L, c.win, x + 62, y + 31, 16, 12, { sh: PAL.green }); }
      else {
        wall(b, x + 2, y + 18, W - 4, H - 18 - IH, 'plaster', WR, s);
        if (v === 1) { const y0 = cap(c, y - 42); gable(b, { cx, hw: W / 2 + 12, y0, y1: y + 23, R, seed: s, wk: 'plaster', WR, board: W_, timber: 1, th: 11 }); win(b, L, c.win, cx - 8, y - 8, 16, 14, { k: 'arch', sh: PAL.green }); }
        else { const y0 = cap(c, y - 34); chimney(b, x + (v ? 14 : W - 28), y0 - 8, 13, 28, BRICK, c.chims); roof(b, { cx, hw: W / 2 + 13, y0, y1: y + 20, ridge: 20, prof: v ? 'bell' : 'steep', kind: 'scallop', R, seed: s }); if (!c.flat) { gable(b, { cx: cx + (v ? 14 : -12), hw: 17, y0: y - 22, y1: y + 4, R, seed: s + 4, wk: 'plaster', WR, board: W_, th: 7 }); win(b, L, c.win, cx + (v ? 9 : -17), y - 9, 10, 10, {}); } }
        eave(b, x, y + 25, W); for (const q of [2, 32, 60, W - 7]) beam(b, x + q, y + 22, x + q, fl - IH, 4, W_); win(b, L, c.win, x + 12, y + 30, 14, 12, { sh: PAL.green }); win(b, L, c.win, x + 69, y + 30, 14, 12, { sh: PAL.green }); beam(b, x + 37, fl - IH - 7, x + 58, y + 26, 3, W_);
      }
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, W_); room(b, x + 6, fl - IH, W - 12, IH, 'plaster', WR, s + 5, { dado: W_ });
      F_.bed(b, x + 52, fl - 3, PAL.cream.concat([C('#ffffff')])); F_.table(b, x + 14, fl - 3, 24, ['candle']); F_.shelf(b, x + 54, fl - 28, 28, ['plant', 'book']); frame(f, x, fl - IH, W, IH, { R: W_ });
    },
  };
  let hv = null; const HIVE = () => { if (hv) return hv; const b = new Buf(24, 30); b.rect(3, 25, 18, 3, W_[4]); b.rect(5, 28, 3, 2, W_[2]); b.rect(16, 28, 3, 2, W_[2]); for (let k = 0; k < 5; k++) { const r = [4, 7, 8.6, 9, 8.6][k]; b.ball(12, 7 + k * 4.4, r, 3.4, PAL.honey, { d: 0, lo: 0.25, hi: 0.95 }); b.rect(12 - r + 1, 9 + k * 4.4, r * 2 - 2, 1, PAL.honey[1]); } b.ell(12, 21, 2.6, 2.6, PLUM); return hv = b.outline(PLUM); };

  // ================ 仕事場・店・憩い ================
  const PAINT = {
    house(c, s, st) { const k = st === 'cave' ? 'fire' : HOUSE[st] ? st : 'plain'; HOUSE[k](c, s, st === 'cave'); },
    forge(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2, WR = ST;
      if (c.flat === 2) { wall(b, x, y, W, H - IH, 'stone', WR, s); b.rect(x - 2, y, W + 4, 5, WR[4]); awning(b, x + 4, y + 14, W - 8, 11, PAL.copper, IR, { sw: 14 }); c.chims.push({ x: 8, y: -3 }); }
      else {
        wall(b, x, y + 16, W, H - 16 - IH, 'stone', WR, s); const y0 = cap(c, y - 26);
        roof(b, { cx: cx + 6, hw: W / 2 + 12, y0, y1: y + 20, ridge: 40, prof: 'steep', kind: 'plate', R: PAL.copper, seed: s });
        const cy = c.flat ? y0 - 6 : y - 62; Na.stones(b, x + 4, cy, 30, y + 34 - cy, BRICK, s, 8); for (let k = 0; k < 3; k++) { b.rect(x + 2, cy + 6 + k * 24, 34, 3, IR[3]); b.rect(x + 2, cy + 6 + k * 24, 34, 1, IR[5]); } b.rect(x + 1, cy - 4, 36, 6, ST[4]); b.rect(x + 1, cy - 4, 36, 1, ST[5]); for (let k = 0; k < 4; k++) b.rect(x + 5 + k * 8, cy - 9, 4, 6, IR[2]); b.rect(x + 3, cy - 12, 32, 4, IR[3]); b.rect(x + 3, cy - 12, 32, 1, IR[5]); c.chims.push({ x: 9, y: (cy - 13 - OY) / 2 });
        if (!c.flat) { gable(b, { cx: x + 82, hw: 22, y0: y - 24, y1: y + 8, R: PAL.red, seed: s + 4, wk: 'stone', WR: ST, board: IR, th: 8 }); win(b, L, c.win, x + 75, y - 9, 14, 15, { k: 'arch', F: IR }); }
        eave(b, x, y + 25, W);
      }
      for (const q of [44, 104]) win(b, L, c.win, x + q, y + 29, 15, 13, { k: 'arch', F: IR });
      b.rect(x + 66, y + 27, 32, 16, IR[1]); b.rect(x + 67, y + 28, 30, 14, WD[3]); b.rect(x + 72, y + 32, 18, 3, IR[4]); b.rect(x + 72, y + 32, 18, 1, IR[5]); b.rect(x + 78, y + 35, 7, 3, IR[3]); b.rect(x + 75, y + 38, 13, 2, IR[4]);
      b.rect(x - 1, fl - IH - 5, W + 2, 5, WR[4]); b.rect(x - 1, fl - IH - 1, W + 2, 1, WR[0]);
      room(b, x + 6, fl - IH, W - 12, IH, 'stone', PAL.rockB.slice(1), s + 5);
      // 炉とふいご
      Na.stones(b, x + 7, fl - IH, 31, IH - 3, BRICK, s, 7); for (let j = 0; j < 18; j++) for (let i = 0; i < 21; i++) { const u = (i - 10) / 10.5; if (j < 7 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))) continue; b.set(x + 12 + i, fl - 31 + j, C(j > 11 ? '#6a2420' : '#2a1018')); } b.rect(x + 9, fl - 13, 27, 3, ST[4]); b.rect(x + 9, fl - 13, 27, 1, ST[5]);
      c.fires.push({ x: 6, y: (H - 29) / 2, w: 10, h: 8, forge: 1 });
      b.poly([[x + 38, fl - 18], [x + 47, fl - 24], [x + 47, fl - 10]], PAL.copper[2]); b.line(x + 38, fl - 18, x + 47, fl - 24, PAL.copper[4]); b.rect(x + 46, fl - 25, 3, 17, WD[4]);
      F_.tools(b, x + 78, fl - 41, 5, s); F_.horseshoe(b, x + 56, fl - 38); F_.horseshoe(b, x + 66, fl - 38);
      // 金床（働く人の右）
      b.poly([[x + 64, fl - 3], [x + 66, fl - 11], [x + 80, fl - 11], [x + 82, fl - 3]], WD[3]); b.rect(x + 64, fl - 6, 18, 2, IR[3]); b.poly([[x + 57, fl - 18], [x + 88, fl - 18], [x + 88, fl - 15], [x + 80, fl - 13], [x + 79, fl - 11], [x + 67, fl - 11], [x + 66, fl - 13]], IR[3]); b.rect(x + 60, fl - 18, 28, 1, IR[5]); b.rect(x + 66, fl - 20, 10, 2, WARMG[2]); b.rect(x + 67, fl - 20, 5, 1, WARMG[4]);
      Na.barrelB(b, x + 95, fl - 19, 15, 16); b.rect(x + 95, fl - 20, 15, 2, PAL.teal[4]); b.line(x + 104, fl - 20, x + 109, fl - 32, IR[4], 2);
      frame(f, x, fl - IH, W, IH, { stone: WR, lip: WR, nob: 1, R: WD }); sign(f, x + W, fl - 44, 1, (X1, Y1) => { f.rect(X1 - 5, Y1 - 3, 11, 3, IR[5]); f.rect(X1 - 2, Y1, 5, 2, IR[4]); f.rect(X1 - 3, Y1 + 2, 7, 2, IR[4]); });
      Na.crateB(f, x - 20, fl - 13, 19, 13, WD); for (let k = 0; k < 4; k++) f.line(x - 17 + k * 4, fl - 14, x - 15 + k * 4, fl - 26 + (k & 1) * 4, IR[4 + (k & 1)], 2);
    },
    kiln(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      if (c.flat === 2) { flatTop(c, 'brick', BRICK, PAL.teal, s); }
      else {
        wall(b, x, y + 18, W, H - 18 - IH, 'brick', BRICK, s); const y0 = cap(c, y - 30);
        // びん形の窯のえんとつ
        if (!c.flat) { for (let j = 0; j < 84; j++) { const h = 9 + Math.max(0, (j - 26) / 58) ** 1.4 * 19 + (j < 6 ? 3 : 0); for (let i = Math.ceil(-h); i <= h; i++) { const r = (j / 5) | 0, m = j % 5 === 0 || (i + 100 + (r & 1) * 5) % 10 === 0; b.set(x + 66 + i, y - 66 + j, m ? BRICK[1] : tone(BRICK, U01(0.66 - i / h * 0.3 + (h2((i + 100) / 10 | 0, r, s) - 0.5) * 0.24), i, j, 0.3)); } } for (const q of [6, 40, 62]) { const h = 9 + Math.max(0, (q - 26) / 58) ** 1.4 * 19 + 1; b.rect(x + 66 - h, y - 66 + q, h * 2, 3, IR[3]); b.rect(x + 66 - h, y - 66 + q, h * 2, 1, IR[5]); } c.chims.push({ x: 33, y: -34 }); } else c.chims.push({ x: 33, y: -12 });
        // 色ガラスの屋根
        const G5 = [PAL.teal, PAL.blue, PAL.purple, PAL.gold, PAL.green, PAL.red]; const Rf = new Buf(b.w, b.h); roof(Rf, { cx: x + 26, hw: 42, y0: Math.max(y0, y - 22), y1: y + 20, ridge: 14, prof: 'line', kind: 'plate', R: PAL.teal, seed: s }); for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (Rf.get(i, j)) { const k = Math.floor(i / 11), r = Math.floor((j - y) / 9 + 20), e = i % 11 === 0 || (j - y + 180) % 9 === 0; const Rr = G5[(h2(k, r, s) * 6) | 0]; b.set(i, j, e ? IR[2] : Rr[((i + j) % 9 < 3) ? 5 : 4]); if (!e) L.set(i, j, Rr[((i + j) % 9 < 3) ? 5 : 4]); }
        c.win.push({ x: 2, y: -8, w: 24, h: 14, roof: 1 });
        eave(b, x, y + 25, W);
      }
      win(b, L, c.win, x + 10, y + 29, 26, 13, { k: 'dia', F: IR }); win(b, L, c.win, x + 60, y + 29, 26, 13, { k: 'dia', F: IR });
      b.rect(x - 1, fl - IH - 5, W + 2, 5, ST[4]); b.rect(x - 1, fl - IH - 1, W + 2, 1, ST[0]); room(b, x + 6, fl - IH, W - 12, IH, 'brick', PAL.rockB.slice(1), s + 5);
      for (let j = 0; j < 30; j++) { const h = Math.sqrt(1 - (j / 30) ** 2) * 21; for (let i = Math.ceil(-h); i <= h; i++) b.set(x + 66 + i, fl - 4 - j, tone(BRICK, U01(0.62 - i / 21 * 0.3 + j / 90 - (j % 5 === 0 ? 0.24 : 0)), i, j, 0.4)); }
      b.ell(x + 60, fl - 15, 11, 9, IR[2]); b.ell(x + 60, fl - 14, 9, 8, C('#4a1418')); c.fires.push({ x: 26, y: (H - 21) / 2, w: 8, h: 7.5, forge: 1 });
      F_.shelf(b, x + 10, fl - 30, 26, ['glassb', 'glassr', 'glassy']); F_.shelf(b, x + 44, fl - 38, 42, ['glassp', 'glassb', 'glassy', 'glassr', 'glassb']);
      frame(f, x, fl - IH, W, IH, { R: WD, t: 6, nob: 1 }); F_.table(f, x + W - 1, fl, 20, ['glassb', 'glassr']); sign(f, x, fl - 44, -1, (X1, Y1) => { f.ball(X1, Y1 + 1, 4, 4, PAL.teal, { d: 0 }); f.rect(X1 - 1, Y1 - 6, 3, 4, PAL.teal[5]); });
      for (let k = 0; k < 4; k++) { const X1 = x + 14 + k * 22; f.line(X1, fl - IH + 6, X1, fl - IH + 9, IR[4]); f.ball(X1, fl - IH + 12, 3, 3, [PAL.red, PAL.teal, PAL.gold, PAL.purple][k], { d: 0 }); L.ell(X1, fl - IH + 12, 3, 3, [PAL.red, PAL.teal, PAL.gold, PAL.purple][k][5]); }
    },
    altar(c, s) {
      const { b, f, x, y, W, H, fl } = c, cx = x + W / 2;
      for (const q of [0, W - 15]) { Na.stones(b, x + q, y - 14, 15, H + 14, ST, s + q, 9); b.poly([[x + q - 2, y - 14], [x + q + 7, y - 24], [x + q + 17, y - 14]], ST[4]); b.line(x + q - 2, y - 14, x + q + 7, y - 24, ST[5]); for (let k = 0; k < 3; k++) { b.poly([[x + q + 7, y - 4 + k * 17], [x + q + 11, y + 1 + k * 17], [x + q + 7, y + 6 + k * 17], [x + q + 3, y + 1 + k * 17]], PAL.copper[3]); b.line(x + q + 7, y - 2 + k * 17, x + q + 7, y + 4 + k * 17, PAL.gold[5]); } }
      bunting(b, x + 12, y - 8, x + W - 12, y - 8, 5, [PAL.red, PAL.honey, PAL.copper]);
      for (let k = 0; k < 3; k++) { Na.stones(f, x + 4 + k * 6, fl - 8 - k * 7, W - 8 - k * 12, 8, ST, s + k, 9); f.rect(x + 4 + k * 6, fl - 8 - k * 7, W - 8 - k * 12, 2, ST[5]); } Na.stones(f, cx - 9, y + 28, 18, 14, ST, 5, 7); f.poly([[cx - 17, y + 20], [cx + 17, y + 20], [cx + 10, y + 30], [cx - 10, y + 30]], (i, j) => tone(PAL.copper, U01(0.7 - (i - cx) / 40 - (j - y - 20) * 0.03), i, j, 0.3)); f.rect(cx - 18, y + 18, 36, 3, PAL.gold[4]); f.rect(cx - 18, y + 18, 36, 1, PAL.gold[5]);
      c.fires.push({ x: (W / 2 - 13) / 2, y: 0, w: 13, h: 10, flame: 1 }); for (const q of [-24, 22]) { f.rect(cx + q, fl - 22, 3, 7, PAL.cream[4]); f.set(cx + q + 1, fl - 24, WARMG[4]); f.set(cx + q + 1, fl - 23, WARMG[5]); }
    },
    market(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      room(b, x + 4, fl - IH - 4, W - 8, IH + 4, 'planksV', PAL.blue, s, { dado: W_ }); F_.netw(b, x + 10, y + 20, 26, 14); for (let k = 0; k < 5; k++) { const X1 = x + 48 + k * 14; b.line(X1, y + 18, X1, y + 22, RO[2]); const R = [PAL.blue, PAL.teal, PAL.pink, PAL.navy, PAL.honey][k]; b.ball(X1, y + 30, 3.4, 8, R, { d: 0, lo: 0.2 }); b.poly([[X1, y + 36], [X1 - 4, y + 42], [X1 + 4, y + 42]], R[3]); b.set(X1 - 1, y + 25, PLUM); }
      if (c.flat !== 2) { gable(b, { cx, hw: 34, y0: cap(c, y - 34), y1: y + 2, R: PAL.blue, seed: s, wk: 'planksV', WR: WHITE, board: PAL.cream, th: 9 }); Na.fishB(b, cx - 3, y - 8, 27, PAL.gold); c.cloth.push({ k: 'pennant', x: x + 6, y: y - 4, R: PAL.red }, { k: 'pennant', x: x + W - 8, y: y - 4, R: PAL.honey }); }
      beam(f, x + 2, y + 6, x + 2, fl - 1, 6, W_); beam(f, x + W - 8, y + 6, x + W - 8, fl - 1, 6, W_); awning(f, x - 8, y, W + 16, 16, PAL.blue, WHITE, { sw: 12, sl: 8 });
      // 売り台：氷の上の魚
      f.rect(x + 56, fl - 17, W - 58, 3, W_[5]); f.rect(x + 56, fl - 15, W - 58, 1, W_[1]); wall(f, x + 58, fl - 14, W - 62, 14, 'planksV', W_, s); for (const [q, w2] of [[60, 29], [92, 29]]) { f.rect(x + q, fl - 21, w2, 5, W_[2]); f.rect(x + q + 1, fl - 21, w2 - 2, 3, WHITE[4]); }
      Na.basketB(f, x - 14, fl - 13, 15, 13); f.ball(x - 9, fl - 14, 4, 3, PAL.copper, { d: 0 }); f.ball(x - 3, fl - 14, 4, 3, PAL.red, { d: 0 }); Na.barrelB(f, x + 8, fl - 18, 14, 18);
      lantern(f, L, x + 46, y + 24); floorLip(f, x, fl, W, W_);
      c.goods = (g) => { const RR = [PAL.blue, PAL.pink, PAL.teal, PAL.honey, PAL.navy, PAL.red]; for (let k = 0; k < 6; k++) Na.fishB(g, x + 66 + k * 10 + (k > 2 ? 3 : 0), fl - 22, 14, RR[k], k & 1); };
    },
    smoke(c, s) {
      const { b, f, x, y, W, H, fl } = c, cx = x + W / 2;
      wall(b, x + 2, y + 10, W - 4, H - 10, 'planksV', WD, s);
      if (c.flat !== 2) { const y0 = cap(c, y - 34); roof(b, { cx, hw: W / 2 + 11, y0, y1: y + 13, ridge: 7, prof: 'steep', kind: 'shingle', R: WD, seed: s, moss: 0.4 }); b.rect(cx - 8, y0 - 12, 16, 12, WD[2]); for (let k = 0; k < 3; k++) b.rect(cx - 6, y0 - 10 + k * 4, 12, 2, WD[4]); roof(b, { cx, hw: 13, y0: y0 - 22, y1: y0 - 12, ridge: 1, prof: 'line', kind: 'shingle', R: PAL.red, seed: s }); c.chims.push({ x: (W / 2) / 2, y: (y0 - 18 - OY) / 2 }); } else { beam(b, x - 2, y, x + W + 1, y, 6, WD); c.chims.push({ x: W / 4, y: 2 }); }
      eave(b, x, y + 17, W); for (let k = 0; k < 4; k++) b.rect(x + 10, y + 26 + k * 5, W - 20, 2, DARKIN[1]);
      room(b, x + 6, fl - IH - 2, W - 12, IH + 2, 'planksV', WD, s + 2); for (let r = 0; r < 2; r++) { beam(b, x + 6, fl - 44 + r * 15, x + W - 7, fl - 44 + r * 15, 2, W_); }
      for (let i = 0; i < 26; i++) b.rect(x + 28 + i, fl - 4 - (i % 5 > 2 ? 1 : 0), 1, 3, C(i % 3 ? '#4a2424' : '#e06a2c')); Na.stones(b, x + 26, fl - 8, 30, 5, ST, 3, 6); c.fires.push({ x: 15, y: (H - 13) / 2, w: 11, h: 4, low: 1 });
      c.goods = (g) => { for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const X1 = x + 13 + k * 12; g.line(X1, fl - 42 + r * 15, X1, fl - 40 + r * 15, RO[2]); g.ball(X1, fl - 34 + r * 15, 2.6, 5.6, PAL.copper, { d: 0, lo: 0.2 }); g.poly([[X1, fl - 30 + r * 15], [X1 - 3, fl - 27 + r * 15], [X1 + 3, fl - 27 + r * 15]], PAL.copper[2]); } };
      frame(f, x, fl - IH, W, IH, { R: WD, t: 6, nob: 1 }); for (let k = 0; k < 5; k++) for (let q = 0; q < 5 - k; q++) f.ball(x + W + 5 + q * 6 + k * 3, fl - 3 - k * 5, 3, 3, W_, { d: 0, lo: 0.3 });
    },
    rack(c, s) {
      const { b, f, L, x, y, W, H, fl } = c;
      for (const q of [2, W / 2 - 3, W - 8]) { beam(b, x + q, y - 4, x + q, fl - 1, 6, W_); b.ball(x + q + 3, y - 6, 4, 4, W_, { d: 0, lo: 0.4 }); b.rect(x + q - 2, fl - 5, 10, 5, ST[3]); b.rect(x + q - 2, fl - 5, 10, 1, ST[5]); }
      beam(b, x - 6, y + 4, x + W + 5, y + 4, 5, W_); beam(b, x - 2, y + 26, x + W + 1, y + 26, 3, W_); for (const q of [8, W / 2 + 3]) { beam(b, x + q, y + 18, x + q + 10, y + 9, 3, W_); }
      Na.basketB(f, x + W - 26, fl - 13, 17, 13); f.ell(x + W - 18, fl - 14, 7, 3, PAL.leafD[3]); f.ell(x + W - 20, fl - 15, 4, 2, PAL.leafD[4]); for (let k = 0; k < 5; k++) f.ell(x + 10 + k * 3, fl - 2, 3, 2, PAL.leafD[2 + (k & 1)]);
    },
    loom(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      if (c.flat === 2) flatTop(c, 'plaster', PAL.plaster, PAL.green, s);
      else {
        wall(b, x + 2, y + 18, W - 4, H - 18 - IH, 'plaster', PAL.plaster, s); const y0 = cap(c, y - 36);
        roof(b, { cx, hw: W / 2 + 15, y0, y1: y + 20, ridge: 34, prof: 'dome', kind: 'thatch', R: MOSS, seed: s, fl: 16 });
        if (!c.flat) for (const q of [-30, 30]) { gable(b, { cx: cx + q, hw: 18, y0: y - 26, y1: y + 6, R: PAL.green, seed: s + q, wk: 'plaster', WR: PAL.plaster, board: W_, th: 8 }); win(b, L, c.win, cx + q - 6, y - 11, 12, 12, { k: 'arch', cur: q < 0 ? PAL.pink : PAL.purple }); }
        eave(b, x, y + 25, W);
      }
      for (const q of [2, 40, 82, W - 7]) beam(b, x + q, y + 22, x + q, fl - IH, 5, W_); for (const [q, R] of [[11, PAL.pink], [92, PAL.honey]]) win(b, L, c.win, x + q, y + 29, 20, 11, { box: [R, PAL.cream] });
      { const X1 = cx - 13; b.rect(X1, y + 27, 26, 15, W_[4]); b.rect(X1, y + 27, 26, 1, W_[6]); b.rect(X1, y + 41, 26, 1, W_[1]); b.ball(cx - 5, y + 34, 5, 5, PAL.pink, { d: 0 }); b.line(cx - 9, y + 33, cx - 2, y + 36, PAL.pink[5]); b.line(cx - 8, y + 36, cx - 3, y + 31, PAL.pink[1]); b.line(cx + 2, y + 39, cx + 10, y + 29, IR[5]); }
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, W_); room(b, x + 6, fl - IH, W - 12, IH, 'plaster', PAL.plaster, s + 5, { dado: PAL.green });
      F_.shelf(b, x + 10, fl - 32, 34, ['thread', 'thread', 'thread', 'thread']); for (let k = 0; k < 4; k++) { const R = [PAL.red, PAL.blue, PAL.honey, PAL.purple][(k + s) % 4]; b.rect(x + 11, fl - 7 - k * 4, 24 - k * 2, 4, R[3]); b.rect(x + 11, fl - 7 - k * 4, 24 - k * 2, 1, R[5]); }
      // 織機
      for (const q of [64, 113]) beam(b, x + q, fl - 43, x + q, fl - 3, 5, W_); beam(b, x + 62, fl - 44, x + 119, fl - 44, 4, W_); beam(b, x + 64, fl - 13, x + 117, fl - 13, 4, W_); for (let k = 0; k < 21; k++) b.rect(x + 70 + k * 2, fl - 40, 1, 27, k & 1 ? PAL.cream[3] : PAL.cream[4]);
      const P = [PAL.blue, PAL.honey, PAL.red, PAL.green]; for (let j = 0; j < 13; j++) for (let i = 0; i < 42; i++) { const k = Math.abs(((i + j) % 12) - 6) + Math.abs(((i - j + 60) % 12) - 6); b.set(x + 70 + i, fl - 14 - j, P[(k < 4 ? 1 : k < 8 ? 0 : 2) + ((s & 1) ? (k < 4 ? 2 : 0) : 0)][3 + ((i + j) & 1)]); } b.rect(x + 69, fl - 29, 44, 2, W_[4]);
      frame(f, x, fl - IH, W, IH, { R: W_ }); for (let i = 0; i < W + 6; i += 3) { const yy = fl - IH + 6 + Math.abs(Math.sin(i * 0.2 + s)) * 6; f.ell(x - 3 + i, yy, 2.4, 1.8, PAL.leafD[2 + (i % 2)]); if (i % 18 === 6) flower(f, x - 3 + i, Math.round(yy) + 2, 1, PAL.pink); }
      Na.basketB(f, x - 17, fl - 13, 16, 13); f.ball(x - 13, fl - 14, 4, 4, PAL.red, { d: 0 }); f.ball(x - 6, fl - 14, 4, 4, PAL.honey, { d: 0 }); c.cloth.push({ k: 'drape', x: x + W + 3, y: y + 38, R: PAL.purple, R2: PAL.honey });
    },
    dye(c, s) {
      const { b, f, L, x, y, W, H, fl } = c;
      for (const q of [0, W - 6]) beam(b, x + q, y - 26, x + q, fl - 1, 6, W_); beam(b, x - 5, y - 26, x + W + 4, y - 26, 5, W_); beam(b, x, y - 8, x + W - 1, y - 8, 3, W_);
      awning(b, x - 8, y - 36, W + 16, 12, PAL.purple, PAL.cream.concat([C('#fff')]), { sw: 10, sl: 6 });
      const V = [PAL.pink, PAL.blue, PAL.honey]; const vat = (g, X1, w2, R) => { for (let j = 0; j < 20; j++) for (let i = 0; i < w2; i++) g.set(X1 + i, fl - 20 + j, i % 6 === 0 ? W_[1] : tone(W_, U01(0.7 - i / w2 * 0.4), i, j, 0.2)); g.rect(X1 - 1, fl - 16, w2 + 2, 2, IR[4]); g.rect(X1 - 1, fl - 6, w2 + 2, 2, IR[3]); g.ell(X1 + w2 / 2, fl - 20, w2 / 2, 3.4, W_[4]); g.ell(X1 + w2 / 2, fl - 20, w2 / 2 - 2, 2.2, R[3]); g.line(X1 + 5, fl - 21, X1 + w2 - 9, fl - 21, R[5]); };
      vat(f, x + 6, 26, V[0]); vat(f, x + 60, 28, V[1]); for (let k = 0; k < 4; k++) { const R = [PAL.red, PAL.teal, PAL.honey, PAL.purple][k]; b.rect(x + 38 + k * 5, fl - 7, 4, 7, R[3]); b.rect(x + 38 + k * 5, fl - 8, 4, 2, PAL.cream[4]); }
      c.cloth.push({ k: 'sheet', x: x + 9, y: y - 5, R: PAL.pink, w: 18, h: 34 }, { k: 'sheet', x: x + 30, y: y - 5, R: PAL.honey, w: 16, h: 27 }, { k: 'sheet', x: x + 50, y: y - 5, R: PAL.blue, w: 18, h: 32 }, { k: 'sheet', x: x + 71, y: y - 5, R: PAL.green, w: 16, h: 28 });
    },
    wax(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      room(b, x + 4, fl - IH - 4, W - 8, IH + 4, 'honey', HWALL, s, { dado: W_ }); F_.shelf(b, x + 10, fl - 30, 34, ['jar', 'jar', 'candle', 'jar']); F_.shelf(b, x + 52, fl - 34, 34, ['candle', 'jar', 'candle', 'candle']);
      if (c.flat !== 2) { const y0 = cap(c, y - 34), hh = y + 4 - y0, n = Math.max(3, Math.round(hh / 9)); for (let k = 0; k < n; k++) { const t = (k + 0.8) / n, h = 9 + (W / 2 - 4) * Math.sqrt(1 - (1 - t) ** 2), Y1 = y0 + (k + 0.5) * hh / n; for (let j = -6; j <= 6; j++) { const w2 = h + Math.sqrt(1 - (j / 7) ** 2) * 6 - 4; for (let i = Math.ceil(-w2); i <= w2; i++) b.set(cx + i, Y1 + j, tone(PAL.honey, U01(0.8 - i / w2 * 0.24 - j * 0.06 + ((i + 200 + j) % 9 < 1.4 ? -0.2 : 0)), i, j, 0.3)); } } win(b, L, c.win, cx - 7, y - 16, 14, 14, { k: 'hex', F: PAL.copper }); b.ball(cx, y0 - 7, 4, 4, PAL.gold, { d: 0 }); }
      awning(f, x - 7, y + 1, W + 14, 13, PAL.honey, PAL.cream.concat([C('#fff')]), { sw: 10, sl: 6 }); beam(f, x + 1, y + 13, x + 1, fl - 1, 6, W_); beam(f, x + W - 7, y + 13, x + W - 7, fl - 1, 6, W_);
      f.rect(x + 56, fl - 16, W - 58, 3, W_[5]); wall(f, x + 58, fl - 13, W - 62, 13, 'planksV', W_, s); f.blit(HIVE(), x - 23, fl - 30); floorLip(f, x, fl, W, W_); lantern(f, L, x + 48, y + 22, PAL.honey);
      c.goods = (g) => { for (let k = 0; k < 4; k++) F_.item(g, x + 60 + k * 8, fl - 16, k === 2 ? 'candle' : 'jar'); };
    },
    mill(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      for (let j = 26; j < H; j++) { const h = 24 + (j - 26) / (H - 26) * 20; for (let i = Math.ceil(-h); i <= h; i++) { const n = i / h, r = (j / 7) | 0; let v = 0.78 - n * 0.3 - n * n * 0.12 + (vn((i + 90) / 9, j / 6, s) - 0.5) * 0.16; let R = WHITE; if (vn((i + 90) / 13, j / 11, s + 4) > 0.74 || j > H - IH - 12) { R = ST; v = 0.62 - n * 0.3 + (h2(((i + 90 + (r & 1) * 6) / 12) | 0, r, s) - 0.5) * 0.24; if (j % 7 === 0 || (i + 90 + (r & 1) * 6) % 12 === 0) v -= 0.26; } b.set(cx + i, y + j, tone(R, U01(v), i, j, 0.4)); } }
      win(b, L, c.win, cx - 7, y + 46, 14, 16, { k: 'arch', sh: PAL.red, box: [PAL.red, PAL.cream] }); win(b, L, c.win, cx - 20, y + 84, 11, 13, { k: 'arch' }); win(b, L, c.win, cx + 10, y + 84, 11, 13, { k: 'arch' });
      for (let k = -30; k <= 30; k++) { const yy = y + 72; b.rect(cx + k, yy, 1, 3, W_[Math.abs(k) % 9 < 1 ? 2 : 4]); if (Math.abs(k) % 6 === 0) b.rect(cx + k, yy - 9, 2, 9, W_[4]); } b.rect(cx - 31, y + 62, 62, 2, W_[5]); for (const q of [-26, 24]) beam(b, cx + q, y + 75, cx + q * 0.8, y + 84, 3, W_);
      const y0 = c.flat ? cap(c, y - 6) : y - 24; roof(b, { cx, hw: 32, y0, y1: y + 26, ridge: 2, prof: 'onion', kind: 'scallop', R: PAL.red, seed: s }); b.line(cx, y0, cx, y0 - 14, IR[3]); b.ball(cx, y0 - 1, 3, 3, PAL.gold, { d: 0 }); c.cloth.push({ k: 'pennant', x: cx, y: y0 - 14, R: PAL.honey, nop: 1 });
      const hw = 34; room(b, cx - hw, fl - IH, hw * 2, IH, 'stone', PAL.rockB.slice(1), s + 5); // 石うす
      b.rect(cx + 14, fl - 44, 4, 26, W_[3]); b.ell(cx + 16, fl - 18, 15, 4, ST[4]); b.rect(cx + 1, fl - 18, 31, 7, ST[3]); b.ell(cx + 16, fl - 11, 15, 3, ST[2]); b.rect(cx - 1, fl - 10, 34, 7, W_[3]); b.rect(cx - 1, fl - 10, 34, 1, W_[5]); for (let k = 0; k < 7; k++) b.line(cx + 3 + k * 4, fl - 17, cx + 5 + k * 4, fl - 12, ST[1]); F_.sack(b, cx - 33, fl - 3); F_.sack(b, cx - 24, fl - 3); F_.sack(b, cx - 29, fl - 12);
      frame(f, cx - hw - 5, fl - IH, hw * 2 + 10, IH, { stone: ST, arch: 12, lip: ST }); F_.sack(f, x + W - 2, fl, PAL.cream); F_.sack(f, x - 10, fl, PAL.honey);
    },
    bakery(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      if (c.flat === 2) flatTop(c, 'plaster', PAL.plaster, PAL.copper, s);
      else {
        wall(b, x + 2, y + 18, W - 4, H - 18 - IH, 'plaster', PAL.plaster, s); const y0 = cap(c, y - 34); Na.stones(b, x + 6, y0 - 16, 22, 50, BRICK, s, 8); b.rect(x + 4, y0 - 20, 26, 5, ST[4]); b.rect(x + 4, y0 - 20, 26, 1, ST[5]); c.chims.push({ x: 8.5, y: (y0 - 21 - OY) / 2 });
        roof(b, { cx: cx + 4, hw: W / 2 + 13, y0, y1: y + 20, ridge: 20, prof: 'bell', kind: 'scallop', R: PAL.copper, seed: s }); if (!c.flat) { gable(b, { cx: cx + 14, hw: 20, y0: y - 26, y1: y + 6, R: PAL.red, seed: s, wk: 'plaster', WR: PAL.plaster, board: W_, th: 8 }); win(b, L, c.win, cx + 7, y - 11, 14, 12, { cur: PAL.red }); }
        eave(b, x, y + 25, W);
      }
      for (const q of [2, W - 7]) beam(b, x + q, y + 22, x + q, fl - IH, 5, W_); win(b, L, c.win, x + 60, y + 29, 22, 12, { box: [PAL.red, PAL.honey] }); { b.ball(x + 32, y + 34, 13, 7, PAL.copper, { d: 0.2, lo: 0.25 }); for (let k = 0; k < 3; k++) b.line(x + 25 + k * 6, y + 30, x + 28 + k * 6, y + 36, PAL.cream[4], 2); }
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, W_); room(b, x + 6, fl - IH, W - 12, IH, 'plaster', PAL.plaster, s + 5, { dado: BRICK });
      for (let j = 0; j < 32; j++) { const h = Math.sqrt(1 - (j / 33) ** 2) * 17; for (let i = Math.ceil(-h); i <= h; i++) b.set(x + 24 + i, fl - 4 - j, tone(BRICK, U01(0.66 - i / 17 * 0.24 - (j % 5 === 0 ? 0.24 : 0) + (h2((i + 40) / 8 | 0, j / 5 | 0, s) - 0.5) * 0.2), i, j, 0.3)); } b.ell(x + 24, fl - 14, 10, 8, ST[3]); b.ell(x + 24, fl - 13, 8, 7, C('#3a1418')); c.fires.push({ x: 8.5, y: (H - 19) / 2, w: 7, h: 6 });
      F_.shelf(b, x + 48, fl - 29, 38, ['bread', 'bread', 'jar', 'bread']); F_.sack(b, x + 78, fl - 3); F_.table(b, x + 56, fl - 3, 24, []);
      frame(f, x, fl - IH, W, IH, { R: W_ }); sign(f, x + W, fl - 44, 1, (X1, Y1) => { for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; f.rect(X1 + Math.cos(a) * 4 - 1, Y1 + Math.sin(a) * 3 - 1, 3, 3, PAL.copper[3 + (k & 1)]); } });
      c.goods = (g) => { g.rect(x + W + 1, fl - 14, 22, 3, W_[4]); g.rect(x + W + 3, fl - 11, 3, 11, W_[2]); g.rect(x + W + 18, fl - 11, 3, 11, W_[2]); F_.item(g, x + W + 3, fl - 14, 'bread'); F_.item(g, x + W + 12, fl - 14, 'bread'); F_.item(g, x + W + 7, fl - 18, 'bread'); };
    },
    tavern(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, cx = x + W / 2;
      if (c.flat === 2) flatTop(c, 'plaster', PAL.plaster, PAL.red, s);
      else {
        wall(b, x + 2, y + 16, W - 4, H - 16 - IH, 'plaster', PAL.plaster, s); const y0 = cap(c, y - 40); chimney(b, x + 10, y0 - 8, 18, 40, ST, c.chims);
        roof(b, { cx, hw: W / 2 + 15, y0, y1: y + 20, ridge: 50, prof: 'bell', kind: 'scallop', R: PAL.red, seed: s, moss: 0.35 });
        if (!c.flat) { gable(b, { cx, hw: 32, y0: y - 48, y1: y + 14, R: PAL.red, seed: s + 1, wk: 'plaster', WR: PAL.plaster, board: W_, timber: 1, th: 10 }); win(b, L, c.win, cx - 11, y - 14, 22, 17, { k: 'arch', cur: PAL.red, box: [PAL.red, PAL.honey, PAL.cream] }); for (const q of [-54, 54]) { gable(b, { cx: cx + q, hw: 15, y0: y - 18, y1: y + 6, R: PAL.red, seed: s + q, wk: 'plaster', WR: PAL.plaster, board: W_, th: 7 }); win(b, L, c.win, cx + q - 5, y - 6, 10, 10, {}); } }
        eave(b, x, y + 25, W);
      }
      for (const q of [2, 38, 74, 112, W - 7]) beam(b, x + q, y + 22, x + q, fl - IH, 5, W_); for (const q of [13, 51, 90, 128]) win(b, L, c.win, x + q, y + 29, 17, 12, { k: 'dia', cur: null });
      beam(b, x, fl - IH - 5, x + W - 1, fl - IH - 5, 6, W_); room(b, x + 6, fl - IH, W - 12, IH, 'planksH', W_, s + 5, { dado: WD });
      F_.hearth(b, x + 10, fl - 3, 30, c.fires, ST); F_.item(b, x + 14, fl - 37, 'ship'); F_.item(b, x + 28, fl - 37, 'candle');
      F_.stool(b, x + 46, fl - 3); F_.table(b, x + 57, fl - 3, 22, ['mug', 'cheese']); F_.stool(b, x + 81, fl - 3); F_.shelf(b, x + 98, fl - 34, 50, ['bottle', 'glassr', 'bottle', 'jar', 'mug', 'bottle', 'glassb']); F_.pic(b, x + 62, fl - 38, s % 3); for (let k = 0; k < 2; k++) { b.ball(x + 101 + k * 1, fl - 100, 0, 0, W_); }
      Na.barrelB(b, x + 96, fl - 19, 13, 16); // カウンター
      f.rect(x + 119, fl - 18, 38, 3, W_[5]); f.rect(x + 119, fl - 16, 38, 1, W_[1]); wall(f, x + 121, fl - 15, 34, 13, 'planksV', WD, s); F_.item(f, x + 124, fl - 18, 'mug'); F_.item(f, x + 143, fl - 18, 'mug');
      frame(f, x, fl - IH, W, IH, { R: W_ }); for (const q of [48, 110]) lantern(b, L, x + q, fl - IH + 11);
      sign(f, x + W, fl - 46, 1, (X1, Y1) => F_.item(f, X1 - 3, Y1 + 5, 'mug')); Na.barrelB(f, x - 17, fl - 18, 15, 18); pot(f, x + W + 9, fl, PAL.copper, PAL.red, 1.1); c.cloth.push({ k: 'bunting', x: x + 2, y: y + 47, R: PAL.red, R2: PAL.honey, w: W - 4 });
    },
    bench(c, s) {
      const { b, f, x, y, W, H, fl } = c;
      for (let k = 0; k < 2; k++) { b.rect(x + 5, fl - 25 + k * 6, W - 10, 4, W_[4]); b.rect(x + 5, fl - 25 + k * 6, W - 10, 1, W_[6]); b.rect(x + 5, fl - 22 + k * 6, W - 10, 1, W_[2]); } for (const q of [7, W - 12]) { beam(b, x + q, fl - 27, x + q, fl - 1, 5, W_); }
      b.rect(x + 2, fl - 12, W - 4, 4, W_[5]); b.rect(x + 2, fl - 9, W - 4, 1, W_[1]); for (const q of [5, W - 9]) f.rect(x + q, fl - 8, 4, 8, W_[3]); b.poly([[x + 18, fl - 17], [x + 29, fl - 17], [x + 31, fl - 11], [x + 16, fl - 11]], [PAL.red, PAL.blue, PAL.green][s % 3][3]); pot(f, x + W + 3, fl, PAL.copper, [PAL.pink, PAL.honey, PAL.purple][s % 3], 0.9);
    },
    lamp(c, s) {
      const { b, f, L, x, y, W, fl } = c, cx = x + W / 2;
      b.rect(cx - 7, fl - 6, 14, 6, ST[3]); b.rect(cx - 7, fl - 6, 14, 1, ST[5]); b.rect(cx - 5, fl - 9, 10, 3, IR[3]); for (let j = y + 18; j < fl - 8; j++) { b.set(cx - 2, j, IR[4]); b.set(cx - 1, j, IR[3]); b.set(cx, j, IR[2]); b.set(cx + 1, j, IR[1]); } b.rect(cx - 4, y + 34, 8, 3, PAL.gold[3]); b.line(cx - 8, y + 24, cx - 1, y + 18, IR[3], 2); b.line(cx + 8, y + 24, cx + 1, y + 18, IR[2], 2);
      b.poly([[cx - 9, y + 2], [cx, y - 8], [cx + 9, y + 2]], IR[2]); b.line(cx - 9, y + 2, cx, y - 8, IR[5]); b.ball(cx, y - 9, 2, 2, PAL.gold, { d: 0 }); b.poly([[cx - 7, y + 2], [cx + 7, y + 2], [cx + 5, y + 17], [cx - 5, y + 17]], GLASS[4]); b.poly([[cx - 4, y + 5], [cx + 4, y + 5], [cx + 3, y + 15], [cx - 3, y + 15]], PAL.cream[4]); L.poly([[cx - 7, y + 2], [cx + 7, y + 2], [cx + 5, y + 17], [cx - 5, y + 17]], WARMG[3]); L.ell(cx, y + 10, 4, 5, WARMG[5]); for (const B of [b, L]) { B.line(cx - 7, y + 2, cx - 5, y + 17, IR[2]); B.line(cx + 7, y + 2, cx + 5, y + 17, IR[1]); } b.rect(cx - 6, y + 17, 12, 2, IR[3]); hangPot(b, cx + 9, y + 24, [PAL.pink, PAL.honey, PAL.purple][s % 3]);
      c.win.push({ x: W / 4 - 3, y: 1, w: 6, h: 8, lamp: 1 });
    },
    flower(c, s) {
      const { b, f, x, y, W, fl } = c, P = [[PAL.red, PAL.honey, PAL.cream], [PAL.purple, PAL.pink, PAL.cream], [PAL.blue, PAL.cream, PAL.honey]][s % 3];
      f.rect(x + 2, fl - 11, W - 4, 11, W_[3]); f.rect(x + 2, fl - 11, W - 4, 2, W_[5]); for (let k = 0; k < 6; k++) f.rect(x + 2 + k * 10, fl - 9, 1, 9, W_[1]); f.rect(x + 2, fl - 2, W - 4, 2, W_[1]);
      for (let k = 0; k < 40; k++) { const X1 = x + 4 + h2(k, s, 1) * (W - 9), h = h2(k, s, 2) * 9; b.ell(X1, fl - 11 - h, 2.6, 2, PAL.leafD[2 + (k % 3)]); } for (let k = 0; k < 13; k++) { const X1 = x + 5 + k * 4.4, h = 8 + h2(k, s, 3) * 11; b.line(X1, fl - 11, X1, fl - 11 - h, PAL.leafD[3]); flower(b, Math.round(X1), Math.round(fl - 12 - h), k % 4 === 1 ? 1.7 : 1.2, P[k % 3]); }
    },
    swing(c, s) {
      const { b, f, x, y, W, H, fl } = c;
      for (const q of [0, 1]) { const a = q ? x + W - 3 : x + 3, t = q ? x + W - 15 : x + 15; b.limb(a, fl, t, y + 2, 5, W_); b.limb(q ? x + W - 24 : x + 24, fl, t, y + 2, 4, WD); } b.limb(x + 8, y + 3, x + W - 8, y + 3, 6, W_); for (let i = 0; i < W - 14; i += 4) { b.ell(x + 8 + i, y + 1 + (i % 3), 3, 2, PAL.leafD[2 + (i % 8 ? 1 : 2)]); if (i % 12 === 0) flower(b, x + 8 + i, y + 1, 1, [PAL.pink, PAL.honey, PAL.cream][s % 3]); }
    },
    stall(c, s) {
      const { b, f, L, x, y, W, H, fl } = c, A = [PAL.red, PAL.teal, PAL.purple][s % 3];
      for (const q of [3, W - 8]) beam(b, x + q, y + 8, x + q, fl - 1, 5, W_); F_.shelf(b, x + 9, fl - 32, W - 18, ['jar', 'thread', 'glassb', 'plant']); awning(f, x - 6, y - 4, W + 12, 15, A, PAL.cream.concat([C('#fff')]), { sw: 8, sl: 6 }); f.rect(x + 1, fl - 17, W - 2, 3, W_[5]); wall(f, x + 3, fl - 14, W - 6, 14, 'planksV', W_, s); f.rect(x + 1, fl - 14, W - 2, 1, W_[1]); ['jar', 'bread', 'fish', 'glassr'].forEach((k, i) => F_.item(f, x + 6 + i * 13, fl - 17, k)); lantern(f, L, x + W / 2, y + 19);
      c.win.push({ x: W / 4 - 2, y: 9, w: 4, h: 5, lamp: 1 });
    },
  };

  // ---------------- 取り出し ----------------
  const cache = new Map();
  let made = 0;
  const styleOf = (s) => s.type === 'house' ? (s.style ? s.style : s.com || 'plain') : '';
  function seedOf(s) {
    if (typeof s.id === 'number' && s.id < 0) return s.type === 'house' ? 2 : 1;
    let h = X.strHash('b' + s.id);
    if (s.type === 'house' && s.nature) h = ((s.x / 7) | 0) + ((s.y / 12) | 0);   // もとからある家は、となりどうし必ずちがう姿
    return h % 997;
  }
  // flat: 0 上が空いている　1 一段だけ空き　2 すぐ上に何かある
  function building(s, flat) {
    flat = flat || 0;
    const st = styleOf(s), sd = seedOf(s), key = s.type + '|' + st + '|' + sd + '|' + flat;
    let o = cache.get(key); if (o) return o;
    const d = D.B[s.type], c = ctx(d.w, d.h, flat);
    (PAINT[s.type] || PAINT.bench)(c, sd, st);
    c.b.outline(PLUM); c.f.outline(PLUM);
    let goods = null; if (c.goods) { const g = new Buf(c.b.w, c.b.h); c.goods(g); goods = g.outline(PLUM).canvas(); }
    o = { back: c.b.canvas(), front: c.f.canvas(), lit: c.L.canvas(), goods, win: c.win, fires: c.fires, chims: c.chims, cloth: c.cloth.map(q => Object.assign({}, q, { x: (q.x - OX) / 2, y: (q.y - OY) / 2 })), ox: OX / 2, oy: OY / 2, W: c.W, H: c.H, key };
    made++; cache.set(key, o); return o;
  }
  // 働く人の立ち位置（見た目だけのずれ・向き）
  const STATION = { forge: [[0, 1], [-9, -1]], kiln: [[2, 1], [40, -1]], market: [[2, 1], [-13, 1]], smoke: [[2, 1]], loom: [[2, 1], [-15, -1]], dye: [[2, 1]], wax: [[2, 1]], mill: [[-3, 1]], bakery: [[1, 1]], tavern: [[5, 1]], rack: [[0, 1]] };

  // ---------------- 風にゆれる布 ----------------
  const cl = new Map();
  function clothFrames(q) {
    const key = [q.k, q.R[3], q.R2 ? q.R2[3] : 0, q.w || 0, q.h || 0, q.nop || 0].join('|'); let o = cl.get(key); if (o) return o;
    o = { f: [], ax: 6, ay: 6 }; const N = 6;
    for (let n = 0; n < N; n++) {
      const ph = n / N * 6.283; let b;
      if (q.k === 'pennant') { b = new Buf(44, 36); o.ax = 4; o.ay = 26; if (!q.nop) { b.rect(3, 4, 2, 24, W_[4]); b.ball(4, 3, 2, 2, PAL.gold, { d: 0 }); } for (let i = 0; i < 26; i++) { const yy = 5 + Math.sin(i * 0.3 - ph) * (i / 26) * 3.4, h = 13 * (1 - i / 30); for (let j = 0; j < h; j++) b.set(5 + i, yy + j + i * 0.16, q.R[Math.cos(i * 0.3 - ph) > 0.2 ? 4 : Math.cos(i * 0.3 - ph) < -0.5 ? 2 : 3]); } }
      else if (q.k === 'bunting') { b = new Buf(q.w + 12, 30); bunting(b, 6, 6, 6 + q.w, 6, 3, [q.R, q.R2, PAL.cream]); if (n) { const d = b.d.slice(); b.d.fill(0); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const dx = y > 12 ? Math.round(Math.sin(ph + x * 0.1) * (y - 12) * 0.12) : 0; const X1 = x - dx; if (X1 >= 0 && X1 < b.w) { const v = d[y * b.w + X1]; if (v) b.d[y * b.w + x] = v; } } } }
      else {   // 洗濯物・染め布・たれ布
        const w = q.k === 'laundry' ? 26 : q.k === 'drape' ? 14 : q.w, h = q.k === 'laundry' ? 22 : q.k === 'drape' ? 40 : q.h; b = new Buf(w + 14, h + 14);
        if (q.k === 'laundry') { b.rect(w + 7, 2, 3, h + 8, W_[3]); b.sag(5, 6, w + 8, 5, 2, RO[3]); const it = [[8, 9, 15, q.R], [19, 8, 11, PAL.cream.concat([C('#fff')])]]; for (const [X1, w2, h2_, R] of it) for (let j = 0; j < h2_; j++) { const s = Math.sin(ph + j * 0.2 + X1) * j * 0.12; for (let i = 0; i < w2; i++) b.set(X1 + i + s, 7 + j, i % 4 === 0 ? R[2] : j > h2_ - 3 ? R[4] : R[3]); } }
        else for (let j = 0; j < h; j++) { const s = Math.sin(ph + j * 0.13) * (j / h) ** 1.4 * 4; for (let i = 0; i < w; i++) { const v = 0.64 + Math.sin(i * 0.8 + s) * 0.14 - i / w * 0.14 - (j < 2 ? 0.2 : 0); let R = q.R; if (q.R2 && (j / 6 | 0) % 3 === 1) R = q.R2; if (q.k === 'sheet' && j > h - 8 && j < h - 4) R = PAL.cream; b.set(6 + i + s, 6 + j, tone(R, U01(v), i, j, 0.3)); } }
      }
      o.f.push(b.outline(PLUM).canvas());
    }
    cl.set(key, o); return o;
  }
  // 風車の羽（半回転ぶんを8枚）
  let sails = null;
  function millSails() {
    if (sails) return sails; sails = [];
    for (let n = 0; n < 12; n++) {
      const S = 156, b = new Buf(S, S), c0 = S / 2;
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + n / 12 * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), P = (r, q) => [c0 + ca * r - sa * q, c0 + sa * r + ca * q];
        b.poly([P(14, 2), P(72, 2), P(72, 19), P(14, 13)], (x, y) => { const dx = x - c0, dy = y - c0, r = dx * ca + dy * sa, q = -dx * sa + dy * ca; const g = Math.abs(r % 10) < 1.2 || Math.abs(q - 9) < 0.8; return g ? W_[3] : tone(k & 1 ? PAL.red : PAL.cream, U01(0.82 - q * 0.018 - (sa > 0.3 ? 0.12 : 0)), x, y, 0.3); });
        b.limb(c0, c0, P(74, 0)[0], P(74, 0)[1], 4, W_);
      }
      b.ball(c0, c0, 8, 8, W_, { d: 0 }); b.ball(c0, c0, 4, 4, PAL.gold, { d: 0 }); sails.push(b.outline(PLUM).canvas());
    }
    return sails;
  }

  FM.Build = { OX, OY, IH, building, clothFrames, millSails, wall, roof, gable, beam, win, awning, bunting, lantern, item: F_.item, pot, hangPot, ivy, WHITE, WARMG, GLASS, STATION, styleOf, clear() { cache.clear(); }, get made() { return made; } };
})(typeof window !== 'undefined' ? window : globalThis);
