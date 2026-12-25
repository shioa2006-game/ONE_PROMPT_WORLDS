// ふみあと崖町 ― 空・雲・海・遠い山と島
// 水平線はカメラについてくる（高い所からは海が広く見え、浜では目の高さに見える）。
// 遠景は横に512ドットずつの板に分けて作るので、つなぎ目も、同じ形のくり返しも出ない。
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, X = FM.Px, Na = FM.Nature, { C, Buf, mixC, tone, h2, vn, bay, PAL, U01, css, halfOf } = X;
  const CS = D.CS, SEA_Y = D.SEA * CS;
  const R_ = (...a) => a.map(C);
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------------- 時刻の色 ----------------
  // 時, 天頂, 中ほど, 低い空, 水平線, 昼の強さ, 雲[影→光], 海[手前→沖], かぶせる色と濃さ（遠景）
  const K = [
    [0, '#0a0f38', '#152058', '#24357a', '#3c5a98', 0.16, ['#1c2458', '#2a3470', '#3c4a88', '#5464a0', '#7486b8'], ['#0c1a44', '#1a3468', '#31558c'], '#101848', 0.72],
    [4.4, '#0f1546', '#202c6c', '#3e4488', '#6a68a4', 0.18, ['#242a62', '#383a7c', '#545098', '#7668ac', '#9c84bc'], ['#101f4c', '#24407a', '#48669c'], '#161c50', 0.66],
    [5.5, '#2c3e8a', '#6c66b0', '#dc8ea0', '#ffc692', 0.46, ['#4c4a90', '#8464a8', '#cc80a4', '#f8a898', '#ffdcae'], ['#22407a', '#5a6cac', '#e4a4a4'], '#5a4688', 0.4],
    [6.6, '#4486d4', '#86baea', '#f2dcc0', '#ffedb8', 0.84, ['#7c8cc4', '#b0acd4', '#e4c6d0', '#fff0d8', '#fffcf0'], ['#1e64a4', '#4e98c4', '#e4dcb8'], '#f0c090', 0.16],
    [8, '#2874d8', '#54a6ee', '#9cdcf6', '#dcf7f4', 1, ['#7ea6d8', '#a8c8ea', '#d2e4f4', '#f6fbfc', '#ffffff'], ['#1660a8', '#2c8ccc', '#8cd4e4'], '#a8d8f0', 0.08],
    [15.6, '#2a72d4', '#58a6ea', '#a6dcf0', '#eef4dc', 1, ['#84a6d6', '#aecae8', '#dae4ee', '#fbfaf2', '#ffffff'], ['#185ea4', '#328cc8', '#9cd4dc'], '#b4d8e8', 0.08],
    [17.3, '#4470c4', '#8c9cd8', '#f6bc90', '#ffe49a', 0.86, ['#746cb0', '#b484b4', '#f0a094', '#ffd09a', '#fff2c8'], ['#28589c', '#7c88b4', '#ffd28e'], '#f49a68', 0.22],
    [18.4, '#364292', '#94589e', '#f27a60', '#ffc25c', 0.66, ['#44387e', '#844890', '#d85c7a', '#ff9058', '#ffd67c'], ['#223a7a', '#7c5490', '#ffae60'], '#c0506c', 0.36],
    [19.5, '#1c2468', '#4e3c86', '#a85286', '#ee8a6c', 0.4, ['#2a2662', '#4a347c', '#7c4688', '#b05e88', '#e08a86'], ['#14265c', '#46447c', '#c8747c'], '#3c2a6a', 0.54],
    [20.8, '#0c1140', '#19235e', '#2a3a7c', '#48609c', 0.2, ['#1e265c', '#2e3874', '#424e8c', '#5c6aa4', '#7e8cbc'], ['#0d1c48', '#1d386e', '#385c92'], '#121a4c', 0.7],
    [24, '#0a0f38', '#152058', '#24357a', '#3c5a98', 0.16, ['#1c2458', '#2a3470', '#3c4a88', '#5464a0', '#7486b8'], ['#0c1a44', '#1a3468', '#31558c'], '#101848', 0.72],
  ].map(k => ({ h: k[0], z: C(k[1]), m: C(k[2]), l: C(k[3]), o: C(k[4]), day: k[5], cl: k[6].map(C), sea: k[7].map(C), ov: C(k[8]), oa: k[9] }));
  function at(h) {
    for (let i = 0; i < K.length - 1; i++) if (h >= K[i].h && h <= K[i + 1].h) {
      const a = K[i], b = K[i + 1], t = (h - a.h) / (b.h - a.h), m = (p, q) => mixC(p, q, t);
      return { z: m(a.z, b.z), m: m(a.m, b.m), l: m(a.l, b.l), o: m(a.o, b.o), day: a.day + (b.day - a.day) * t, cl: a.cl.map((c, k) => m(c, b.cl[k])), sea: a.sea.map((c, k) => m(c, b.sea[k])), ov: m(a.ov, b.ov), oa: a.oa + (b.oa - a.oa) * t };
    }
    return K[0];
  }
  const rgb3 = (c) => [X.cr(c), X.cg(c), X.cb(c)];

  // ---------------- 空の色の帯（網点でつなぐ） ----------------
  const SKYH = 1100;   // 水平線から上へのドット数
  let skyC = null, skyKey = '', skyTop = 0;
  function skyStrip(P) {
    const cv = skyC || (skyC = document.createElement('canvas')); cv.width = 16; cv.height = SKYH;
    const g = cv.getContext('2d'), im = g.createImageData(16, SKYH), d = new Uint32Array(im.data.buffer);
    const N = 34, cols = [];
    for (let k = 0; k <= N; k++) { const t = k / N; cols.push(t < 0.13 ? mixC(P.o, P.l, t / 0.13) : t < 0.42 ? mixC(P.l, P.m, (t - 0.13) / 0.29) : mixC(P.m, P.z, (t - 0.42) / 0.58)); }
    for (let y = 0; y < SKYH; y++) { const t = Math.pow((SKYH - 1 - y) / SKYH, 0.8) * N; for (let x = 0; x < 16; x++) d[y * 16 + x] = cols[cl(Math.round(t + bay(x, y) * 1.0), 0, N)]; }
    g.putImageData(im, 0, 0); cv._half = null; skyTop = P.z;
  }

  // ---------------- 雲 ----------------
  // 明るさの段（1〜5）だけの板を作っておき、時刻の色で塗る
  const CLOUDS = [];
  // 入道雲：奥の高いこぶから手前の低いこぶへ、日の当たる丸いこぶを積み重ねる
  function makeCloud(w, h, seed, kind) {
    const d = new Uint8Array(w * h), r = X.rng(seed), bl = [], base = h - 8;
    if (kind === 'flat') for (let k = 0; k < 14; k++) { const t = (k + r()) / 14, e = Math.sin(t * 3.14); bl.push([w * (0.06 + t * 0.88), h * (0.62 - e * 0.12 + (r() - 0.5) * 0.2), w * (0.05 + e * 0.06), h * (0.12 + e * 0.22 * r() + e * 0.06)]); }
    else {
      const np = 2 + ((r() * 2) | 0) + (w > 300 ? 1 : 0), pk = []; for (let k = 0; k < np; k++) pk.push([0.2 + 0.6 * (k + r() * 0.8) / np, 0.1 + r() * 0.1, k === ((seed * 7) % np) ? 1 : 0.45 + r() * 0.35]);
      const env = (t) => { let e = 0; for (const [c, s, a] of pk) e = Math.max(e, a * Math.exp(-((t - c) / s) * ((t - c) / s))); return Math.max(e, 0.24 * Math.sin(Math.PI * U01(t))); };
      const R0 = Math.min(h * 0.2, w * 0.1);
      for (let row = 9; row >= 0; row--) for (let k = 0; k < 24; k++) { const t = (k + 0.5 + (r() - 0.5) * 0.9) / 24, e = env(t) * (h - 14), y = row / 9; if (e < 8) continue; const q = R0 * (0.5 + r() * 0.6) * (0.62 + 0.38 * Math.sin(Math.PI * t)), hy = y * (e - q); if (y > 0 && hy < (row - 1) / 9 * e * 0.4) continue; if (r() < 0.36) continue; bl.push([w * (0.05 + t * 0.9), base - hy - q * 0.35, q * 1.12, q]); }
    }
    for (const [bx, by, rx, ry] of bl) {
      for (let y = Math.max(0, Math.floor(by - ry - 4)); y < Math.min(h, by + ry + 4); y++) for (let x = Math.max(0, Math.floor(bx - rx - 4)); x < Math.min(w, bx + rx + 4); x++) {
        const n1 = vn(x / 5, y / 5, seed) - 0.5, n2 = vn(x / 5, y / 5, seed + 1) - 0.5, nx = (x + n1 * 5 - bx) / rx, ny = (y + n2 * 5 - by) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
        if (kind !== 'flat' && y > base + (vn(x / 13, 2, seed) - 0.5) * 6) continue;
        const up = 1 - y / h; let v = 0.5 - nx * 0.2 - ny * 0.42 + (up - 0.4) * 0.5;
        const old = d[y * w + x]; if (kind !== 'flat') v -= Math.max(0, (y - base + h * 0.16) / (h * 0.16)) * 0.42;
        if (old && ny > 0.35 && kind !== 'flat') continue;   // 下半分は手前のこぶに溶けこませる
        d[y * w + x] = 1 + cl(Math.round(U01(v) * 4 + bay(x, y) * 0.5), 0, 4);
      }
    }
    return { w, h, d, c: null, key: '' };
  }
  function initClouds() { if (CLOUDS.length) return; [[420, 230, 3], [330, 170, 11], [500, 210, 23], [170, 74, 31], [120, 52, 47], [260, 112, 59]].forEach(a => CLOUDS.push(makeCloud(a[0], a[1], a[2]))); [[300, 34, 71], [420, 30, 83], [220, 24, 97]].forEach(a => CLOUDS.push(makeCloud(a[0], a[1], a[2], 'flat'))); }
  function paintCloud(c, P, key) {
    if (!c.c) { c.c = document.createElement('canvas'); c.c.width = c.w; c.c.height = c.h; }
    const g = c.c.getContext('2d'), im = g.createImageData(c.w, c.h), o = new Uint32Array(im.data.buffer); for (let i = 0; i < o.length; i++) if (c.d[i]) o[i] = P.cl[c.d[i] - 1];
    g.putImageData(im, 0, 0); c.c._half = null; c.key = key;
  }
  // 雲の置き場所： [種類, 横の位置(0-1), 高さ(世界座標), 視差, 速さ]
  const CPOS = []; (() => { const r = X.rng(20261); for (let k = 0; k < 10; k++) CPOS.push([6 + (k % 3), (k + r() * 0.8) / 10, 34 + ((k * 7) % 10) * 13 + r() * 14, 0.05, 0.5]); for (let k = 0; k < 14; k++) CPOS.push([[3, 5, 4, 1][k % 4], (k + r() * 0.6) / 14, 24 + ((k * 5) % 7) * 34 + r() * 30, 0.08, 0.9]); for (let k = 0; k < 16; k++) CPOS.push([[0, 5, 2, 3, 1][k % 5], (k * 0.618 + r() * 0.03) % 1, 96 + ((k * 7) % 16) * 42 + r() * 26, 0.14, 1.5]); for (let k = 0; k < 12; k++) CPOS.push([[1, 3, 2, 1][k % 4], (k * 0.382 + 0.17 + r() * 0.05) % 1, 196 + ((k * 5) % 12) * 15 + r() * 14, 0.11, 1.1]); })();
  const CSPAN = 3700;

  // ---------------- 遠景の板 ----------------
  const TW = 512;
  const FAR1 = R_('#6f7fc0', '#8496cc', '#9cb0da', '#b8cbe6', '#d6e4f0', '#f4f8fa'), FAR1G = R_('#6a88b8', '#7c9ec4', '#90b4cc', '#a8c8d2', '#c0d8d8');
  const MIDR = R_('#5a5a90', '#7470a0', '#9488ac', '#b4a2b4', '#d0bcbc', '#e8d6c8'), MIDG = R_('#30607c', '#3e7a84', '#549488', '#74ae8c', '#9cc898', '#c4deac');
  const NEAR = R_('#1e4a5c', '#285e62', '#367662', '#4e9062', '#74ac66', '#a4c874');
  const smooth = (a, b, x) => { const t = U01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // u: 板の横の位置（世界座標）。左は海と島、右は陸と山
  const LAY = [
    { p: 0.09, h: 330, below: 8, tint: 0.5, ht(u) { const land = smooth(300, 760, u); const pk = Math.pow(1 - Math.abs(2 * vn(u / 128, 1, 201) - 1), 1.5) * 110 + Math.pow(1 - Math.abs(2 * vn(u / 47, 2, 202) - 1), 1.4) * 40; const isl = Math.max(0, vn(u / 60, 9, 203) - 0.56) * 60 * (1 - land); return land * (44 + pk) + isl + (land > 0.02 ? (vn(u / 7, 3, 204) - 0.5) * 9 * land : 0); } },
    { p: 0.17, h: 230, below: 70, tint: 0.24, ht(u) { const land = smooth(620, 1000, u); const isl = Math.max(0, 1 - Math.abs(u - 250) / 88) ** 0.55 * 34 + Math.max(0, 1 - Math.abs(u - 480) / 30) ** 0.4 * 42 * (Math.abs(u - 480) < 30 ? 1 : 0) + Math.max(0, 1 - Math.abs(u - 540) / 14) ** 0.3 * 22; return (isl > 0 ? isl + (vn(u / 9, 4, 211) - 0.5) * 7 : 0) * (1 - land) + land * (52 + vn(u / 90, 5, 212) * 46 + vn(u / 22, 6, 213) * 14); } },
    { p: 0.3, h: 190, below: 90, tint: 0.1, ht(u) { const land = smooth(1080, 1330, u); return land * (62 + vn(u / 120, 7, 221) * 40 + Math.abs(Math.sin(u * 0.19 + vn(u / 40, 1, 222) * 9)) * 7); } },
  ];
  const tiles = new Map();
  function farTile(li, ti) {
    const key = li + ':' + ti; let t = tiles.get(key); if (t) return t;
    const L = LAY[li], hT = L.h, y0 = hT - L.below * 2, b = new Buf(TW, hT); let any = false;
    const lamps = [];
    for (let x = 0; x < TW; x++) {
      const u = (ti * TW + x) / 2, h = L.ht(u), hR = L.ht(u + 1.5), hl = L.ht(u - 1.5); if (h < 0.6) continue; any = true;
      const top = Math.round(y0 - h * 2), sl = (hR - hl);   // 右上がり＝日なた側ではない
      for (let y = Math.max(0, top); y < hT; y++) {
        const dep = (y - top) / 2, n = vn((ti * TW + x) / 11, y / 6, 231 + li), n2 = vn((ti * TW + x) / 4, y / 3, 241 + li); let c;
        if (li === 0) { const ridge = vn((ti * TW + x) / 17 - y / 30, y / 26, 251); let v = 0.56 + sl * 0.05 * (ridge > 0.5 ? 1 : 0.2) + (ridge - 0.5) * 0.6 - dep / 260; const snow = h > 92 && dep < (h - 86) * 0.62 + (ridge - 0.5) * 34; c = snow ? tone([FAR1[3], FAR1[4], FAR1[5]], U01(0.6 + (ridge - 0.5) * 1.6), x, y, 0.5) : tone(FAR1, U01(v * 0.62), x, y, 0.7); if (dep > h * 0.72) c = tone(FAR1G, U01(0.5 + n * 0.4), x, y, 0.6); }
        else if (li === 1) { const cliff = u < 1000 && dep > 5 + n * 9; let v = 0.62 - sl * 0.1 + (n - 0.5) * 0.4 - dep / 160; c = cliff ? tone(MIDR, U01(v + (Math.floor((y + n * 6) / 7) & 1 ? 0.06 : -0.06)), x, y, 0.5) : tone(MIDG, U01(0.72 + (n2 - 0.5) * 0.7 - dep / 46), x, y, 0.5); if (u >= 1000 && dep > 14) c = tone(MIDG, U01(0.42 + (n - 0.5) * 0.7 - dep / 240), x, y, 0.6); }
        else { let v = 0.7 + (n2 - 0.5) * 0.7 - dep / 60; c = tone(NEAR, U01(Math.max(0.12, v)), x, y, 0.5); }
        b.set(x, y, c);
      }
      if (top > 1) b.set(x, top, mixC(b.get(x, Math.max(0, top)), '#ffffff', 0.18));
    }
    // 島の灯台・丘の風車・小さな村
    const spot = (u, fn) => { const x = Math.round(u * 2 - ti * TW); if (x > -40 && x < TW + 40) fn(x, Math.round(y0 - L.ht(u) * 2)); };
    if (li === 1) {
      spot(246, (x, y) => { b.poly([[x - 6, y + 4], [x - 4, y - 32], [x + 4, y - 32], [x + 6, y + 4]], (a, c) => Math.floor((c - y + 40) / 9) & 1 ? PAL.cream[a < x ? 4 : 3] : PAL.red[a < x ? 4 : 3]); b.rect(x - 6, y - 35, 12, 3, MIDR[1]); b.rect(x - 3, y - 41, 6, 6, PAL.gold[4]); b.poly([[x - 6, y - 41], [x, y - 48], [x + 6, y - 41]], PAL.red[3]); lamps.push([x, y - 38, 'house']); any = true; });
      for (const [u, s] of [[1060, 1], [1174, 0.8], [1420, 1]]) spot(u, (x, y) => { b.poly([[x - 7 * s, y + 5], [x - 4 * s, y - 20 * s], [x + 4 * s, y - 20 * s], [x + 7 * s, y + 5]], MIDR[5]); b.poly([[x - 6 * s, y - 20 * s], [x, y - 28 * s], [x + 6 * s, y - 20 * s]], PAL.red[4]); for (let k = 0; k < 4; k++) { const a = 0.5 + k * 1.571; b.line(x, y - 20 * s, x + Math.cos(a) * 17 * s, y - 20 * s + Math.sin(a) * 17 * s, PAL.cream[4], 2); } });
      for (const u of [226, 262, 270, 1092, 1102, 1116, 1128, 1240, 1252, 1262, 1390, 1400]) spot(u, (x, y) => { const s = 5 + h2(u, 1, 3) * 4, R = [PAL.red, PAL.blue, PAL.copper][(u * 7) % 3]; b.rect(x - s, y - s * 1.2 + 3, s * 2, s * 1.5, MIDR[5]); b.poly([[x - s - 2, y - s * 1.2 + 3], [x, y - s * 2.4 + 2], [x + s + 2, y - s * 1.2 + 3]], R[4]); lamps.push([x, y - 1, 'win']); });
    }
    if (li === 2) for (let u = Math.ceil(ti * TW / 2 / 9) * 9; u < (ti + 1) * TW / 2; u += 9) { if (L.ht(u) < 20) continue; const y = y0 - L.ht(u) * 2, x = u * 2 - ti * TW, s = 9 + h2(u, 1, 5) * 9; for (let k = 0; k < 3; k++) b.poly([[x - s + k * 2, y + 8 - k * s * 0.8 + 6], [x, y - 6 - k * s * 0.85 - 6], [x + s - k * 2, y + 8 - k * s * 0.8 + 6]], (a, c) => NEAR[a < x - 1 ? 3 : 1]); }
    if (li === 1) for (let x = 0; x < TW; x++) { const u = (ti * TW + x) / 2, h = L.ht(u); if (h > 0.6 && u < 1000) for (let y = y0 + 4; y < hT; y++) b.d[y * TW + x] = 0; if (h > 0.6 && u < 1000) { b.set(x, y0 + 3, C('#e8f6f4')); b.set(x, y0 + 4, C('#b8dce4')); } }
    t = { base: any ? b.canvas() : null, c: null, key: '', lamps, h: hT, y0 }; tiles.set(key, t); return t;
  }
  function tintTile(t, L, P, key) {
    if (!t.base) { t.key = key; return; }
    if (!t.c) { t.c = document.createElement('canvas'); t.c.width = TW; t.c.height = t.h; }
    const g = t.c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(t.base, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = css(P.ov, P.oa * (0.75 + L.tint * 0.4)); g.fillRect(0, 0, TW, t.h);
    const gr = g.createLinearGradient(0, 0, 0, t.y0); gr.addColorStop(0, css(P.l, L.tint * 0.35)); gr.addColorStop(1, css(P.o, L.tint)); g.fillStyle = gr; g.fillRect(0, 0, TW, t.h);
    g.globalCompositeOperation = 'source-over'; t.c._half = null; t.key = key;
  }

  // ---------------- 沖の海 ----------------
  let seaC = null, seaKey = ''; const SEAH = 720;
  function seaStrip(P) {
    const w = 512, cv = seaC || (seaC = document.createElement('canvas')); cv.width = w; cv.height = SEAH; const g = cv.getContext('2d'), im = g.createImageData(w, SEAH), d = new Uint32Array(im.data.buffer);
    const N = 16, cols = []; for (let k = 0; k <= N; k++) { const t = k / N; cols.push(t < 0.3 ? mixC(P.sea[2], P.sea[1], t / 0.3) : mixC(P.sea[1], P.sea[0], (t - 0.3) / 0.7)); }
    const hi = cols.map(c => mixC(c, P.o, 0.34)), lo = cols.map(c => mixC(c, '#0a1440', 0.16));
    for (let y = 0; y < SEAH; y++) { const t = Math.pow(y / SEAH, 0.55) * N; for (let x = 0; x < w; x++) d[y * w + x] = cols[cl(Math.round(t + bay(x, y) * 1.1), 0, N)]; }
    // 沖ほど細かく、手前ほど大きい波のすじ（横にくり返せるよう w で折り返す）
    const r = X.rng(5); for (let k = 0; k < 900; k++) { const q = r(), y = Math.floor(2 + q * q * (SEAH - 6)), s = 0.25 + y / 220, L = Math.round((5 + r() * 16) * s), x = Math.floor(r() * w), i = cl(Math.round(Math.pow(y / SEAH, 0.55) * N), 0, N), H1 = r() < 0.6; for (let j = 0; j < L; j++) { const yy = y + Math.round(Math.sin(j / L * 3.14) * Math.min(3, s)); if (yy < SEAH) d[yy * w + ((x + j) % w)] = H1 ? hi[i] : lo[i]; if (s > 1.4 && H1 && yy + 1 < SEAH && j > 2 && j < L - 2) d[(yy + 1) * w + ((x + j) % w)] = lo[i]; } }
    g.putImageData(im, 0, 0); cv._half = null;
  }

  // ---------------- 太陽・月・星 ----------------
  let sunC, moonC, starC, sunH, moonH, shipC;
  function initSprites() {
    if (sunC) return;
    let b = new Buf(56, 56); b.ell(28, 28, 21, 21, C('#fff0a8')); b.ell(28, 28, 17, 17, C('#fffbe0')); sunC = b.canvas();
    b = new Buf(52, 52); for (let y = 0; y < 52; y++) for (let x = 0; x < 52; x++) { const q = Math.hypot(x - 26, y - 26); if (q > 20) continue; let c = q > 18 ? '#d8dcf4' : '#f6f4ea'; for (const [a, d, r] of [[19, 20, 4], [32, 17, 3], [29, 31, 6], [17, 33, 3], [36, 27, 2]]) if (Math.hypot(x - a, y - d) < r) c = '#d6d4e0'; b.set(x, y, C(c)); } moonC = b.canvas();
    const halo = (R0, col) => { const c = document.createElement('canvas'); c.width = c.height = R0 * 2; const g = c.getContext('2d'), im = g.createImageData(R0 * 2, R0 * 2), d = new Uint32Array(im.data.buffer), P = rgb3(C(col)); for (let y = 0; y < R0 * 2; y++) for (let x = 0; x < R0 * 2; x++) { const q = 1 - Math.hypot(x - R0, y - R0) / R0; if (q <= 0) continue; const a = cl(Math.round(q * q * 7 + bay(x, y) * 1) / 7, 0, 1); d[y * R0 * 2 + x] = ((a * 120) << 24 | P[2] << 16 | P[1] << 8 | P[0]) >>> 0; } g.putImageData(im, 0, 0); return c; };
    sunH = halo(150, '#ffe49a'); moonH = halo(110, '#a8b8f0');
    b = new Buf(1024, 900); const r = X.rng(99); for (let k = 0; k < 520; k++) { const x = (r() * 1024) | 0, y = (r() * 900) | 0, m = r(), c = C(m < 0.2 ? '#ffe8c0' : m < 0.4 ? '#c8d8ff' : '#ffffff'); b.set(x, y, mixC('#8a98d0', c, r())); if (m > 0.93) { b.set(x - 1, y, C('#8a9ad8')); b.set(x + 1, y, C('#8a9ad8')); b.set(x, y - 1, C('#8a9ad8')); b.set(x, y + 1, C('#8a9ad8')); b.set(x, y, C('#ffffff')); } }
    for (let k = 0; k < 2600; k++) { const x = r() * 1024, y = 330 + Math.sin(x / 163) * 60 + x * 0.16 + (r() + r() + r() - 1.5) * 120; if (y > 0 && y < 900) b.set(x, y, C(r() < 0.12 ? '#8c98d8' : '#3c4a94')); } starC = b.canvas();
    shipC = [0, 1].map(k => { const s = new Buf(44, 42); s.poly([[4, 32], [40, 32], [34, 40], [10, 40]], PAL.wood[2]); s.rect(4, 31, 36, 2, PAL.wood[5]); s.rect(21, 4, 2, 28, PAL.wood[2]); if (k) { s.poly([[24, 6], [24, 28], [38, 28]], PAL.cream[4]); s.poly([[20, 10], [20, 28], [8, 28]], PAL.red[4]); } else { s.poly([[12, 8], [33, 8], [35, 18], [10, 18]], PAL.cream[4]); s.poly([[10, 20], [35, 20], [37, 30], [8, 30]], PAL.cream[3]); s.rect(12, 12, 22, 2, PAL.blue[4]); } s.poly([[22, 3], [31, 5], [22, 8]], PAL.red[3]); return s.canvas(); });
  }

  // ---------------- 描く ----------------
  // V: {x,y,w,h,z}（カメラの世界座標・見える幅と高さ・1世界座標あたりの画素）、t: 秒、h: 時刻
  let cur = null, curKey = '', fr = 0;
  function hzOf(V) { const base = SEA_Y - 30, c = V.y + V.h / 2 + 0.2 * Math.min(V.h, 900); return base - Math.max(0, base - c) * 0.92; }
  function draw(g, V, h, t, o) {
    o = o || {}; initClouds(); initSprites();
    const key = (Math.round(h * 8) / 8) + ''; if (key !== curKey || !cur) { cur = at(+key); curKey = key; }
    const P = cur, z = V.z, all = o.all;
    // 空と海の色は、続けて2枚を描き直さない（海は次のコマに回す）
    if (skyKey !== key) { skyStrip(P); skyKey = key; if (all || !seaC) { seaStrip(P); seaKey = key; } } else if (seaKey !== key) { seaStrip(P); seaKey = key; }
    let budget = all ? 99 : 1; const lod = z < 1.5, hz = Math.round(hzOf(V)), px = Math.max(1, Math.round(z / 2));
    const SX = (wx) => Math.round((wx - V.x) * z), HY = Math.round((hz - V.y) * z), vw = Math.ceil(V.w * z), vh = Math.ceil(V.h * z);
    const img = (c, x, y, w2, h2_) => { if (lod) g.drawImage(halfOf(c), x, y, w2, h2_); else g.drawImage(c, x, y, w2, h2_); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    // 空
    const sh = Math.round(SKYH / 2 * z); if (HY - sh > 0) { g.fillStyle = css(P.z); g.fillRect(0, 0, vw, HY - sh + 1); }
    { const tw = 8 * z; const src = lod ? halfOf(skyC) : skyC; const w16 = Math.max(1, Math.round(tw)); const row = rowOf(src, vw, w16, key + '|' + lod); g.drawImage(row, 0, 0, row.width, row.height, 0, HY - sh, row.width * (lod ? z : z / 2), sh); }
    const night = 1 - P.day;
    // 星
    if (P.day < 0.6) { g.globalAlpha = U01((0.6 - P.day) / 0.36); const ox = -Math.round(V.x * 0.02 * z) % (512 * z); for (let x = ox - 512 * z; x < vw; x += 512 * z) if (x > -512 * z) img(starC, Math.round(x), HY - Math.round(470 * z), 512 * z, 450 * z); g.globalAlpha = 1;
      for (let k = 0; k < 26; k++) { const a = Math.sin(t * (1 + (k % 5) * 0.4) + k * 2.1); if (a < 0.3) continue; const x = h2(k, 1, 7) * vw, y = HY - (60 + h2(k, 2, 7) * 380) * z; g.fillStyle = 'rgba(255,255,255,' + (a * U01((0.5 - P.day) / 0.3)).toFixed(2) + ')'; g.fillRect(Math.round(x), Math.round(y - px), px, px * 3); g.fillRect(Math.round(x - px), Math.round(y), px * 3, px); } }
    // 太陽と月（左の海側から昇り降りする）
    const arc = (q) => [vw * (0.12 + q * 0.62), HY - Math.sin(q * Math.PI) * Math.min(330, V.h * 0.72) * z + 12 * z];
    let glint = null;
    if (h > 4.9 && h < 19.5) { const q = (h - 4.9) / 14.6, [x, y] = arc(1 - q); g.globalAlpha = 0.9; g.drawImage(sunH, Math.round(x - 75 * z), Math.round(y - 75 * z), 150 * z, 150 * z); g.globalAlpha = 1; img(sunC, Math.round(x - 14 * z), Math.round(y - 14 * z), 28 * z, 28 * z); glint = [x, css(mixC(P.o, '#fffbe0', 0.6)), 0.75]; }
    if (h > 18.6 || h < 5.6) { const q = ((h + 24 - 18.6) % 24) / 11, [x, y] = arc(1 - q), a = U01(night * 1.4 - 0.1); g.globalAlpha = a; g.drawImage(moonH, Math.round(x - 55 * z), Math.round(y - 55 * z), 110 * z, 110 * z); img(moonC, Math.round(x - 13 * z), Math.round(y - 13 * z), 26 * z, 26 * z); g.globalAlpha = 1; if (a > 0.4) glint = [x, '#e4e8ff', 0.6]; }
    // 遠い雲 → 山 → 近い雲
    // 色の塗りなおしは1コマに1枚。見えている雲だけを、手前と奥で交互に
    fr++; const clouds = (a, b, mine) => { for (let k = a; k < b; k++) { const [i, x0, alt, p, sp] = CPOS[k], c = CLOUDS[i]; let x = (x0 * CSPAN + t * sp * 1.6 - V.x * p) % CSPAN; if (x < 0) x += CSPAN; x -= 420; const X1 = Math.round(x * z), Y1 = HY - Math.round((alt + c.h / 2) * z); const w2 = c.w / 2 * z, hh = c.h / 2 * z; if (X1 > vw || X1 + w2 < 0 || Y1 > vh || Y1 + hh < 0) continue; if (c.key !== key && ((budget > 0 && mine) || !c.c || all)) { paintCloud(c, P, key); budget--; } img(c.c, X1, Y1, w2, hh); } };
    clouds(0, 24, !(fr & 1));
    if (HY < vh) { const src = lod ? halfOf(seaC) : seaC; const row = rowOf(src, vw + 256 * z, Math.round(256 * z), 'sea' + seaKey + '|' + lod); const ox = -Math.round((((V.x * 0.12 + t * 1.2) % 256) + 256) % 256 * z), H1 = SEAH / 2 * z; g.drawImage(row, 0, 0, row.width, row.height, ox, HY, row.width * (lod ? z : z / 2), H1); if (HY + H1 < vh) { g.fillStyle = css(P.sea[0]); g.fillRect(0, HY + Math.floor(H1), vw, vh); } g.fillStyle = css(mixC(P.o, '#ffffff', 0.3), 0.7); g.fillRect(0, HY, vw, px); }
    const layer = (li) => {
      const L = LAY[li], ox = V.x * L.p, w2 = TW / 2 * z, y = HY + L.below * z - L.h / 2 * z + (li === 1 ? 7 * z : li === 2 ? 12 * z : 0);
      for (let ti = Math.floor(ox * 2 / TW); ti * TW / 2 < ox + V.w; ti++) { const T_ = farTile(li, ti); if (!T_.base) continue; const X1 = Math.round((ti * TW / 2 - ox) * z); if (y > vh) continue; if (T_.key !== key && (budget > 0 || !T_.key || all)) { tintTile(T_, L, P, key); budget--; } img(T_.c, X1, Math.round(y), Math.ceil(w2), L.h / 2 * z);
        if (night > 0.3) for (const [lx, ly, k] of T_.lamps) { const a = U01((night - 0.3) * 2), Lx = X1 + lx / 2 * z, Ly = y + ly / 2 * z; g.globalAlpha = a; g.fillStyle = '#ffd98a'; g.fillRect(Math.round(Lx - px), Math.round(Ly - px), px * 2, px * 2); if (k === 'house') { const s = Math.sin(t * 0.8), b = Math.max(0, Math.cos(t * 0.8)); const bx = Lx + s * 210 * z, gr = g.createLinearGradient(Lx, 0, bx || Lx + 1, 0); gr.addColorStop(0, 'rgba(255,240,184,' + (a * (0.1 + b * 0.22)).toFixed(3) + ')'); gr.addColorStop(0.5, 'rgba(255,240,184,' + (a * (0.04 + b * 0.08)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,240,184,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.moveTo(Lx, Ly); g.lineTo(bx, Ly - 16 * z); g.lineTo(bx, Ly + 12 * z); g.fill(); } g.globalAlpha = 1; } }
    };
    layer(0);
    // 船
    if (HY < vh) for (let k = 0; k < 3; k++) { const u = ((k * 390 + 120 + t * (1.4 + k * 0.5) * (k === 1 ? -1 : 1)) % 1100 + 1100) % 1100, x = Math.round((u - V.x * 0.14) * z), s = [0.55, 0.85, 1.15][k], y = HY + [3, 10, 24][k] * z + Math.round(Math.sin(t + k) * 0.5 * z); if (x < -60 * z || x > vw) continue; const c = shipC[k & 1]; g.globalAlpha = 0.72 + k * 0.12; img(c, x, Math.round(y - 20 * s * z), 22 * s * z, 21 * s * z); if (night > 0.4) { g.globalAlpha = 1; g.fillStyle = '#ffd070'; g.fillRect(x + Math.round(11 * s * z), Math.round(y - 5 * z), px, px); } g.globalAlpha = 1; }
    layer(1);
    // 光の道ときらめき
    if (HY < vh && glint) { g.fillStyle = glint[1]; for (let k = 0; k < 46; k++) { const q = h2(k, 5, 9), y = HY + (2 + q * q * 150) * z, w2 = (3 + q * 13) * z, a = Math.sin(t * (1.6 + (k % 4) * 0.5) + k * 1.9); if (a < -0.1) continue; g.globalAlpha = glint[2] * (0.3 + 0.7 * a) * (1 - q * 0.55); g.fillRect(Math.round(glint[0] + (h2(k, 6, 9) - 0.5) * (16 + q * 90) * z - w2 / 2), Math.round(y), Math.round(w2), px); } g.globalAlpha = 1; }
    if (HY < vh) { g.fillStyle = P.day > 0.5 ? '#ffffff' : '#a8c0f0'; for (let k = 0; k < 40; k++) { const a = Math.sin(t * (1.1 + (k % 7) * 0.23) + k * 2.7); if (a < 0.55) continue; const q = h2(k, 8, 9); g.globalAlpha = (a - 0.55) * 1.5 * (P.day > 0.5 ? 1 : 0.6); const x = Math.round((((h2(k, 9, 9) * 1.3 * V.w - V.x * 0.12) % V.w + V.w) % V.w) * z); g.fillRect(x, Math.round(HY + (3 + q * q * 200) * z), Math.round((2 + q * 5) * z), px); } g.globalAlpha = 1; }
    layer(2);
    clouds(24, CPOS.length, 1);
    // 遠い鳥の群れ
    if (P.day > 0.55) for (let f = 0; f < 2; f++) { const u = ((t * (9 + f * 4) + f * 900) % 1800) - 200; for (let k = 0; k < 6; k++) { const x = Math.round((u - k * 9 - (k & 1) * 3 - V.x * 0.1) * z), y = Math.round(HY - (120 + f * 110 + (k & 1 ? k : -k) * 3 + Math.sin(t * 0.5 + f) * 14) * z), w1 = Math.sin(t * 7 + k * 1.3) > 0; if (x < 0 || x > vw) continue; g.fillStyle = css(mixC(P.m, '#2a2a58', 0.55)); g.fillRect(x - px * 2, y - (w1 ? px : 0), px * 2, px); g.fillRect(x + px, y - (w1 ? px : 0), px * 2, px); g.fillRect(x - px * 0, y, px, px); } }
    // 朝もや
    if (h > 4.8 && h < 8.6) { const a = U01(Math.sin((h - 4.8) / 3.8 * Math.PI)) * 0.42, gr = g.createLinearGradient(0, HY - 90 * z, 0, HY + 60 * z); gr.addColorStop(0, css(P.o, 0)); gr.addColorStop(0.6, css(P.o, a)); gr.addColorStop(1, css(P.o, 0)); g.fillStyle = gr; g.fillRect(0, HY - 90 * z, vw, 150 * z); }
    return P;
  }
  // 横にくり返した帯（画面の幅ぶん）を作っておく
  const rows = {};
  function rowOf(src, w, tw, key) {
    const id = key.startsWith('sea') ? 'sea' : 'sky', n = Math.ceil(w / tw) + 1, W1 = n * src.width; let r = rows[id];
    if (r && r.key === key && r.c.width >= W1) return r.c;
    if (!r) r = rows[id] = { c: document.createElement('canvas'), key: '' };
    const wNeed = Math.max(W1, r.c.width && r.key.split('|')[1] === key.split('|')[1] ? r.c.width : 0); if (r.c.width !== wNeed || r.c.height !== src.height) { r.c.width = wNeed; r.c.height = src.height; }
    const g = r.c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-over'; let x = src.width; while (x < wNeed) { const q = Math.min(x, wNeed - x); g.drawImage(r.c, 0, 0, q, src.height, x, 0, q, src.height); x += q; }
    r.key = key; return r.c;
  }

  FM.Backdrop = { draw, at, hzOf, rgb3, flush() { tiles.clear(); } };
})(typeof window !== 'undefined' ? window : globalThis);
