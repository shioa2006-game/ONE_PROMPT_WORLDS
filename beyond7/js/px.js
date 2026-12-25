// ふみあと崖町 ― ドット絵の道具箱（色の段・陰影・輪郭・ノイズ）
// すべての絵は、ここの Buf（画素の板）に点を打って作る。1マス＝32ドット（世界座標の2倍の細かさ）。
(function (G) {
  'use strict';
  const FM = G.FM = G.FM || {};
  const AD = 2;   // 世界座標1に対するドットの数

  // ---------------- 色（0xAABBGGRR の整数で持つ） ----------------
  const cc = new Map();
  function C(h) {
    if (typeof h === 'number') return h;
    let v = cc.get(h);
    if (v === undefined) {
      let s = h.slice(1);
      if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
      const n = parseInt(s.slice(0, 6), 16), a = s.length === 8 ? parseInt(s.slice(6), 16) : 255;
      v = ((a << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
      cc.set(h, v);
    }
    return v;
  }
  const pack = (r, g, b, a) => (((a === undefined ? 255 : a) << 24) | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r)) >>> 0;
  const cr = (c) => c & 255, cg = (c) => (c >> 8) & 255, cb = (c) => (c >> 16) & 255, ca = (c) => c >>> 24;
  function mixC(a, b, t) {
    a = C(a); b = C(b);
    return pack(cr(a) + (cr(b) - cr(a)) * t, cg(a) + (cg(b) - cg(a)) * t, cb(a) + (cb(b) - cb(a)) * t);
  }
  const css = (c, a) => { c = C(c); return a === undefined ? 'rgb(' + cr(c) + ',' + cg(c) + ',' + cb(c) + ')' : 'rgba(' + cr(c) + ',' + cg(c) + ',' + cb(c) + ',' + a + ')'; };
  // 暗くするときは紫へ、明るくするときは黄へ、色あいもずらす
  const COOL = C('#2c1a3c'), WARM = C('#fff2c4');
  function dark(c, k) { return mixC(c, COOL, k); }
  function light(c, k) { return mixC(c, WARM, k); }
  // 基準の一色から、暗→明の段を作る
  function ramp(base, lo, hi) {
    lo = lo === undefined ? 0.62 : lo; hi = hi === undefined ? 0.5 : hi;
    return [dark(base, lo), dark(base, lo * 0.62), dark(base, lo * 0.3), C(base), light(base, hi * 0.45), light(base, hi)];
  }
  const R_ = (...a) => a.map(C);

  // ---------------- 乱数とノイズ ----------------
  function h2(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return (h ^ (h >>> 16)) >>> 0; }
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
  // 段から色を選ぶ（v: 0〜1、d: 網点の強さ）
  function tone(R, v, x, y, d) {
    const n = R.length - 1;
    let i = Math.round(v * n + (d ? bay(x, y) * d : 0));
    return R[i < 0 ? 0 : i > n ? n : i];
  }

  // ---------------- 画素の板 ----------------
  class Buf {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = typeof c === 'string' ? C(c) : c; return this; }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
    // すでに絵のあるところにだけ重ねる（k: 重ねる強さ）
    tint(x, y, c, k) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) { const i = y * this.w + x, o = this.d[i]; if (o >>> 24) this.d[i] = mixC(o, c, k); } }
    rect(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); c = C(c);
      const x0 = Math.max(0, x), x1 = Math.min(this.w, x + w), y0 = Math.max(0, y), y1 = Math.min(this.h, y + h);
      for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, j * this.w + Math.max(x0, x1));
      return this;
    }
    clear(x, y, w, h) { return this.rect(x, y, w, h, 0); }
    // 関数で塗る（fn が 0 を返したところは塗らない）
    fn(x0, y0, w, h, f) {
      x0 = Math.round(x0); y0 = Math.round(y0);
      for (let y = Math.max(0, y0); y < Math.min(this.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(this.w, x0 + w); x++) { const c = f(x, y, x - x0, y - y0); if (c) this.d[y * this.w + x] = c; }
      return this;
    }
    line(x0, y0, x1, y1, c, t) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); c = C(c); t = t || 1;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      const o = (t - 1) >> 1;
      for (;;) {
        if (t === 1) this.set(x0, y0, c); else this.rect(x0 - o, y0 - o, t, t, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e;
        if (e2 >= dy) { e += dy; x0 += sx; }
        if (e2 <= dx) { e += dx; y0 += sy; }
      }
      return this;
    }
    // たわんだ綱
    sag(x0, y0, x1, y1, s, c, c2) {
      const n = Math.max(1, Math.abs(Math.round(x1 - x0)));
      let py = null;
      for (let k = 0; k <= n; k++) {
        const t = k / n, y = Math.round(y0 + (y1 - y0) * t + 4 * s * t * (1 - t)), x = Math.round(x0 + (x1 - x0) * t);
        const cc2 = c2 && (k % 3 === 0) ? c2 : c;
        if (py !== null && Math.abs(y - py) > 1) for (let q = Math.min(y, py) + 1; q < Math.max(y, py); q++) this.set(x, q, cc2);
        this.set(x, y, cc2); py = y;
      }
      return this;
    }
    ell(cx, cy, rx, ry, c) {
      c = C(c);
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        const q = 1 - (y - cy) * (y - cy) / (ry * ry); if (q < 0) continue;
        const w = rx * Math.sqrt(q);
        const a = Math.max(0, Math.ceil(cx - w)), b = Math.min(this.w - 1, Math.floor(cx + w));
        if (y >= 0 && y < this.h && b >= a) this.d.fill(c, y * this.w + a, y * this.w + b + 1);
      }
      return this;
    }
    // 光の当たった玉（左上から光）
    ball(cx, cy, rx, ry, R, o) {
      o = o || {};
      const lx = o.lx === undefined ? -0.5 : o.lx, ly = o.ly === undefined ? -0.75 : o.ly, lo = o.lo === undefined ? 0.05 : o.lo, hi = o.hi === undefined ? 1 : o.hi, d = o.d === undefined ? 0.5 : o.d;
      for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(this.h - 1, cy + ry); y++) for (let x = Math.max(0, Math.ceil(cx - rx)); x <= Math.min(this.w - 1, cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        if (o.clip && !o.clip(x, y)) continue;
        const v = U01(0.5 + (nx * lx + ny * ly) * 0.55 + (1 - q) * 0.12);
        this.d[y * this.w + x] = tone(R, lo + (hi - lo) * v, x, y, d);
      }
      return this;
    }
    poly(pts, c) {
      let y0 = 1e9, y1 = -1e9;
      for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
      const f = typeof c === 'function' ? c : null; if (!f) c = C(c);
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, Math.ceil(y1)); y++) {
        const xs = [], yy = y + 0.5;
        for (let k = 0; k < pts.length; k++) {
          const a = pts[k], b = pts[(k + 1) % pts.length];
          if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const a = Math.max(0, Math.round(xs[k])), b = Math.min(this.w, Math.round(xs[k + 1]));
          if (f) { for (let x = a; x < b; x++) { const q = f(x, y); if (q) this.d[y * this.w + x] = q; } } else if (b > a) this.d.fill(c, y * this.w + a, y * this.w + b);
        }
      }
      return this;
    }
    // 太い棒（腕・足・丸太）を、上側を明るくして描く
    limb(x0, y0, x1, y1, t, R, lo) {
      const L = Math.hypot(x1 - x0, y1 - y0) || 1, r = t / 2, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      const up = (nx * -0.5 + ny * -0.8) >= 0 ? 1 : -1;
      const ax = Math.min(x0, x1) - r - 1, bx = Math.max(x0, x1) + r + 1, ay = Math.min(y0, y1) - r - 1, by = Math.max(y0, y1) + r + 1;
      for (let y = Math.max(0, Math.floor(ay)); y <= Math.min(this.h - 1, by); y++) for (let x = Math.max(0, Math.floor(ax)); x <= Math.min(this.w - 1, bx); x++) {
        const px = x + 0.5 - x0 - 0.5, py = y + 0.5 - y0 - 0.5;
        let u = (px * (x1 - x0) + py * (y1 - y0)) / (L * L); u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = px - u * (x1 - x0), qy = py - u * (y1 - y0), q = Math.hypot(qx, qy);
        if (q > r + 0.05) continue;
        const s = (qx * nx + qy * ny) * up / r;
        this.d[y * this.w + x] = tone(R, U01((lo || 0) + 0.55 + s * 0.4), x, y, 0);
      }
      return this;
    }
    blit(b, dx, dy, flip) {
      dx = Math.round(dx); dy = Math.round(dy);
      for (let y = 0; y < b.h; y++) { const Y = y + dy; if (Y < 0 || Y >= this.h) continue; for (let x = 0; x < b.w; x++) { const c = b.d[y * b.w + (flip ? b.w - 1 - x : x)]; if (!(c >>> 24)) continue; const X = x + dx; if (X >= 0 && X < this.w) this.d[Y * this.w + X] = c; } }
      return this;
    }
    // 外側にふちを付ける。c を省くと、となりの色を暗くした色（色つきの輪郭）
    outline(c, k) {
      const { w, h, d } = this, out = [];
      k = k === undefined ? 0.72 : k;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (d[i] >>> 24) continue;
        const n = (x > 0 && d[i - 1] >>> 24 ? d[i - 1] : 0) || (x < w - 1 && d[i + 1] >>> 24 ? d[i + 1] : 0) || (y > 0 && d[i - w] >>> 24 ? d[i - w] : 0) || (y < h - 1 && d[i + w] >>> 24 ? d[i + w] : 0);
        if (n) out.push(i, c ? C(c) : dark(n, k));
      }
      for (let j = 0; j < out.length; j += 2) d[out[j]] = out[j + 1];
      return this;
    }
    // 下と右のふちを少し暗く、上と左のふちを少し明るくして、厚みを出す
    rim(up, dn) {
      const { w, h, d } = this, s = d.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (!(s[i] >>> 24)) continue;
        const U_ = y > 0 ? s[i - w] >>> 24 : 0, D_ = y < h - 1 ? s[i + w] >>> 24 : 0, L_ = x > 0 ? s[i - 1] >>> 24 : 0, Rr = x < w - 1 ? s[i + 1] >>> 24 : 0;
        if (!D_ || !Rr) { if (dn) d[i] = dark(s[i], dn); } else if (!U_ || !L_) { if (up) d[i] = light(s[i], up); }
      }
      return this;
    }
    canvas() {
      const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
      const g = c.getContext('2d');
      g.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer.slice(0)), this.w, this.h), 0, 0);
      return c;
    }
  }
  const U01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;

  // ---------------- 半分の大きさの絵（引いて見るとき用） ----------------
  // ちょうど半分の補間は2×2の平均と同じになる（透けた所の色もにじまない）。画素の読み戻しをしないので軽い
  function halfOf(c) {
    if (c._half) return c._half;
    const o = document.createElement('canvas'); o.width = Math.ceil(c.width / 2); o.height = Math.ceil(c.height / 2);
    const g = o.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, c.width / 2, c.height / 2);
    c._half = o; return o;
  }

  // ---------------- 共通の色の段 ----------------
  const PLUM = C('#2a1a30');
  const PAL = {
    plum: PLUM, plumL: C('#4a2f48'),
    // 岩：日なたは蜂蜜と桃色、かげは藤色
    rockA: R_('#3f2840', '#5e3c4c', '#855650', '#ad7856', '#cd9a68', '#e6bd88', '#f7deb0'),
    rockB: R_('#3d2744', '#5b3d54', '#835863', '#ab7a72', '#cc9c84', '#e6bfa0', '#f7dec4'),
    rockC: R_('#38294a', '#54425e', '#7a6272', '#a08482', '#c2a694', '#dec7ac', '#f3e4c8'),
    rockD: R_('#422640', '#653a48', '#904e48', '#b86c4c', '#d6905c', '#ecb87c', '#fbdca4'),
    deep: R_('#1f1830', '#271d38', '#302340', '#3a2a48', '#45334f', '#523e58', '#5f4a60'),
    cave: R_('#1c1428', '#271a32', '#33223c', '#412c46', '#523a50', '#66495a', '#7c5c64'),
    soil: R_('#331c2c', '#4c2b34', '#693d3a', '#875441', '#a56e4c', '#c08a5c'),
    sand: R_('#8f6250', '#b98760', '#d9ad76', '#eecb8e', '#f8e0a8', '#fff2cc'),
    sandW: R_('#6a4a54', '#8a6660', '#a98468', '#c4a078', '#d8b88a', '#e6cca0'),
    basalt: R_('#17162c', '#23233f', '#323452', '#474c6c', '#626b8a', '#8a96ae'),
    grass: R_('#17403e', '#22604a', '#358248', '#58aa48', '#8ccc50', '#c8ea74'),
    leafD: R_('#173a40', '#1f544a', '#2f7650', '#4c9a50', '#7cbe54', '#b8de70'),
    leafT: R_('#1a3c4c', '#24585c', '#34806a', '#54a676', '#88ca80', '#c4e89c'),
    leafY: R_('#3c4030', '#5c6230', '#868a34', '#b2b23e', '#d8d456', '#f2ee92'),
    wood: R_('#35202c', '#522f30', '#754634', '#98623e', '#bb824e', '#d9a668', '#f0c98c'),
    woodD: R_('#2a1a28', '#41262c', '#5c3630', '#7a4a36', '#976240', '#b47c50'),
    woodG: R_('#33283a', '#4c3d4a', '#6b5a5c', '#8a776c', '#a99680', '#c8b69a'),
    plaster: R_('#8a6a70', '#b89a8c', '#dcc4a6', '#f2e2c2', '#fdf4dc'),
    stone: R_('#352c44', '#4e4458', '#6e6470', '#918788', '#b4aba2', '#d6cfc0'),
    iron: R_('#1e1c30', '#33344a', '#4f5468', '#767e8e', '#a6aeb6', '#dce2e0'),
    gold: R_('#5a3424', '#8e5a28', '#c98a30', '#f0b840', '#ffdc70', '#fff4b8'),
    rope: R_('#5c3c34', '#8a6240', '#b88c50', '#dcb870', '#f2dc9c'),
    red: R_('#4a1a34', '#7a2640', '#ae3a44', '#d85a4c', '#f0886a', '#fcc09a'),
    blue: R_('#1e2450', '#28407c', '#3466a8', '#4e92cc', '#80bee4', '#c0e6f4'),
    navy: R_('#16183a', '#212a58', '#304478', '#46649a', '#6c8eba', '#a0bcd8'),
    green: R_('#16343c', '#1f5046', '#30744c', '#4e9c54', '#80c464', '#bce68c'),
    honey: R_('#56301e', '#8a5020', '#c07a24', '#e8a834', '#fcd05c', '#fff0a4'),
    copper: R_('#46203a', '#74303c', '#a84a3a', '#d06e42', '#ec9a5c', '#fccc90'),
    purple: R_('#2c1c4a', '#48306e', '#6a4a94', '#9070b8', '#b89cd6', '#dec8ee'),
    pink: R_('#5a2448', '#8c3c62', '#c25e80', '#e88a9c', '#f8b8ba', '#ffe0d8'),
    teal: R_('#14304c', '#1c5068', '#2a7a88', '#46a8a4', '#80d0bc', '#c4f0d8'),
    cream: R_('#7c5c60', '#aa8c80', '#d4bc9c', '#efdfbe', '#fdf5e0'),
    skin: [
      R_('#8c4a4c', '#c67e66', '#eeb48c', '#fcd4ac', '#ffeacc'),
      R_('#7a3e44', '#b06a52', '#dc9c70', '#f2be90', '#fcdcb4'),
      R_('#64323e', '#965444', '#c0805a', '#dca47a', '#f0c69c'),
      R_('#46243a', '#6e3a3c', '#94583e', '#b67a54', '#d49e74'),
    ],
  };

  FM.Px = { AD, C, pack, mixC, dark, light, ramp, css, cr, cg, cb, ca, h2, strHash, rng, vn, bay, tone, Buf, halfOf, PAL, U01 };
})(typeof window !== 'undefined' ? window : globalThis);
