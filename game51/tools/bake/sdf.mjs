// 符号付き距離関数の部品と、曲線（単調3次補間のルックアップ表）
export const min = Math.min, max = Math.max, abs = Math.abs, sqrt = Math.sqrt;
export const cl = (x, a, b) => x < a ? a : x > b ? b : x;
export const sm = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const smin = (a, b, k) => { const h = k - abs(a - b); return h > 0 ? min(a, b) - h * h * 0.25 / k : min(a, b); };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));

// curve([[x,y],...]) → 滑らかな関数（端は外挿せず固定）
export function curve(pts, N = 1024) {
  pts = pts.slice().sort((a, b) => a[0] - b[0]);
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = new Array(n).fill(0);
  // Catmull-Rom 系（単調制限つき）
  const d = []; for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 0; i < n; i++) {
    if (i === 0) m[i] = d[0]; else if (i === n - 1) m[i] = d[n - 2];
    else if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  const x0 = xs[0], x1 = xs[n - 1], T = new Float64Array(N + 1);
  let k = 0;
  for (let i = 0; i <= N; i++) {
    const x = x0 + (x1 - x0) * i / N; while (k < n - 2 && x > xs[k + 1]) k++;
    const h = xs[k + 1] - xs[k], t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
    T[i] = (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
  }
  const s = N / (x1 - x0);
  return x => { const u = (x - x0) * s; if (u <= 0) return T[0]; if (u >= N) return T[N]; const i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i); };
}
// 基本形
export const sphere = (x, y, z, r) => sqrt(x * x + y * y + z * z) - r;
export const ell = (x, y, z, rx, ry, rz) => { // 楕円体（近似距離）
  const a = x / rx, b = y / ry, c = z / rz, k0 = sqrt(a * a + b * b + c * c);
  const a1 = a / rx, b1 = b / ry, c1 = c / rz, k1 = sqrt(a1 * a1 + b1 * b1 + c1 * c1);
  return k1 < 1e-9 ? -min(rx, min(ry, rz)) : k0 * (k0 - 1) / k1;
};
// 両端の半径が違うカプセル（丸い円錐の近似）
export const cone = (x, y, z, a, b, r0, r1) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
  return sqrt(dx * dx + dy * dy + dz * dz) - (r0 + (r1 - r0) * t);
};
export const box = (x, y, z, hx, hy, hz, r) => {
  const a = abs(x) - hx + r, b = abs(y) - hy + r, c = abs(z) - hz + r, A = max(a, 0), B = max(b, 0), C = max(c, 0);
  return sqrt(A * A + B * B + C * C) + min(max(a, max(b, c)), 0) - r;
};
export const torus = (x, y, z, R, r) => { const q = sqrt(x * x + z * z) - R; return sqrt(q * q + y * y) - r; };
// 折れ線・曲線に沿った可変半径チューブ。pts: [[x,y,z,r],...]
export function tube(pts) {
  const n = pts.length - 1;
  return (x, y, z) => { let d = 1e9; for (let i = 0; i < n; i++) { const e = cone(x, y, z, pts[i], pts[i + 1], pts[i][3], pts[i + 1][3]); if (e < d) d = e; } return d; };
}
// Catmull-Rom で点列を細分
export function spline(pts, sub) {
  const out = [], n = pts.length, D = pts[0].length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[min(n - 1, i + 2)];
    for (let s = 0; s < sub; s++) {
      const t = s / sub, t2 = t * t, t3 = t2 * t, q = [];
      for (let k = 0; k < D; k++) q.push(0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3));
      out.push(q);
    }
  }
  out.push(pts[n - 1].slice()); return out;
}
// 断面が高さごとに変わる柱状形状（胴・頭部の土台）。axis=y。W:半幅 F:前面z B:背面z C:中心z n:指数
export const loftY = (x, y, z, W, F, B, C, nf, nb) => {
  const w = W, dz = z - C, D = dz > 0 ? F - C : C - B, n = dz > 0 ? nf : nb;
  const ax = abs(x), rho = sqrt(ax * ax + dz * dz);
  if (rho < 1e-6) return -min(w, D);
  const q = Math.pow(Math.pow(ax / w, n) + Math.pow(abs(dz) / D, n), 1 / n);
  return rho * (1 - 1 / q);
};
// ハッシュ・値ノイズ
export const hash = (x, y = 0, z = 0) => { let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
export const vnoise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), u), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v),
    L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w);
};
export const fbm = (x, y, z, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * vnoise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; };
