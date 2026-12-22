// 掃引・布・刃など、面を直接張る形状
import { spline } from './sdf.mjs';
const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export class MB { // 直接メッシュの入れ物
  constructor() { this.p = []; this.n = []; this.i = []; this.uv = []; this.t = []; this.s = []; this.e = []; this.a = []; }
  v(p, n, uv = [0, 0], tan = [0, 1, 0, 0], skin = null, ex = null, ao = 1) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.uv.push(uv[0], uv[1]); this.t.push(tan[0], tan[1], tan[2], tan[3]); this.s.push(skin); this.e.push(ex); this.a.push(ao); return this.p.length / 3 - 1; }
  f(a, b, c) { this.i.push(a, b, c); }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  out(skinDefault) { const s = this.s, e = this.e; return { pos: new Float32Array(this.p), nrm: new Float32Array(this.n), idx: new Uint32Array(this.i), uv: new Float32Array(this.uv), tan: new Float32Array(this.t), aoMul: this.a, skin: s.some(x => x) || skinDefault ? a => s[a] || skinDefault : undefined, extra: a => e[a] }; }
}
// 毛束・紐・骨組みの掃引。pts: 折れ線（スプライン補間）, w/th: 幅・厚み, ref(p): 外向き
export function strand(M, o) {
  if (Array.isArray(o.skin)) { const k = o.skin; o = { ...o, skin: () => k }; }
  const P = spline(o.pts, o.sub || 4), n = P.length, sides = o.sides || 7, prof = o.prof || (t => 1), pth = o.pth || prof; let L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(...sub(P[i], P[i - 1]))); const len = L[n - 1]; const rows = [];
  let pB = null;
  for (let i = 0; i < n; i++) {
    const T = nrm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), t = L[i] / len; let R = o.ref ? (typeof o.ref === 'function' ? o.ref(P[i], t) : o.ref) : [0, 0, 1];
    let B = crs(T, R); if (Math.hypot(...B) < 1e-3) B = pB || [1, 0, 0]; B = nrm(B); if (pB && B[0] * pB[0] + B[1] * pB[1] + B[2] * pB[2] < 0 && o.keep) B = B.map(v => -v); pB = B; const N = nrm(crs(B, T));
    const w = o.w * prof(t) / 2, h = o.th * pth(t) / 2, row = [];
    for (let j = 0; j <= sides; j++) { const a = Math.PI * 2 * j / sides, c = Math.cos(a), s = Math.sin(a), k = s > 0 ? 1 : (o.under ?? 0.6); const p = [0, 1, 2].map(q => P[i][q] + B[q] * c * w + N[q] * s * h * k), nn = nrm([0, 1, 2].map(q => B[q] * c / (w + 1e-5) + N[q] * s / (h * k + 1e-5)));
      row.push(M.v(p, nn, [c * w, L[i]], [T[0], T[1], T[2], o.lay || 0], o.skin ? o.skin(t, p) : null, o.ex, (o.rootAO ? o.rootAO + (1 - o.rootAO) * Math.min(1, t / (o.rootLen || 0.25)) : 1) * (s < 0 ? 0.75 : 1))); }
    rows.push(row);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) M.q(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
  if (o.cap) for (const [r, d] of [[0, -1], [n - 1, 1]]) { const T = nrm(sub(P[Math.min(n - 1, r + 1)], P[Math.max(0, r - 1)])).map(v => v * d); const c = M.v(P[r], T, [0, L[r]], [0, 1, 0, 0], o.skin ? o.skin(r / (n - 1), P[r]) : null, o.ex); for (let j = 0; j < sides; j++) { const a = M.v(M.p.slice(rows[r][j] * 3, rows[r][j] * 3 + 3), T, [0, 0], [0, 1, 0, 0], o.skin ? o.skin(r / (n - 1), P[r]) : null, o.ex), b = M.v(M.p.slice(rows[r][j + 1] * 3, rows[r][j + 1] * 3 + 3), T, [0, 0], [0, 1, 0, 0], o.skin ? o.skin(r / (n - 1), P[r]) : null, o.ex); d > 0 ? M.f(c, a, b) : M.f(c, b, a); } }
}
// 布の面。f(u,v)→点, 表・裏・縁を張る。edge(u,v)→縁からの距離(m)
export function sheet(M, o) {
  const { f, nu, nv, th } = o, P = [], N = []; const at = (i, j) => P[j * (nu + 1) + i];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = sub(at(Math.min(nu, i + 1), j), at(Math.max(0, i - 1), j)), b = sub(at(i, Math.min(nv, j + 1)), at(i, Math.max(0, j - 1))); let n = nrm(crs(b, a)); if (o.flip) n = n.map(v => -v); N.push(n); }
  const A = [], B = []; let k = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const u = i / nu, v = j / nv, p = P[k], n = N[k], uv = o.uv ? o.uv(u, v) : [1, 0], s = o.skin(u, v), t = [0, -1, 0, 0]; A.push(M.v(p, n, uv, t, s, 0)); B.push(M.v([p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th], n.map(x => -x), [1, 0], t, s, 1, o.inAO ?? 0.8)); }
  const w = nu + 1, fl = !!o.flip; const Q = (a, b, c, d, r) => r ? M.q(a, d, c, b) : M.q(a, b, c, d);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; Q(A[a], A[a + w], A[a + w + 1], A[a + 1], fl); Q(B[a], B[a + 1], B[a + w + 1], B[a + w], fl); }
  const rim = (a, b) => { const na = nrm(crs(sub(P[b], P[a]), N[a])), sk = i => M.s[A[i]]; const g = [M.v(P[a], na, [0.008, 0], [0, 1, 0, 0], sk(a), 0), M.v(P[b], na, [0.008, 0], [0, 1, 0, 0], sk(b), 0)], h = [a, b].map(i => M.v(M.p.slice(B[i] * 3, B[i] * 3 + 3), na, [0.008, 0], [0, 1, 0, 0], sk(i), 0)); M.q(g[0], g[1], h[1], h[0]); };
  for (let i = 0; i < nu; i++) rim(nv * w + i, nv * w + i + 1); for (let j = 0; j < nv; j++) { rim(j * w, (j + 1) * w); rim(j * w + nu, (j + 1) * w + nu); }
}
// 断面の列を面ごとに平らな法線でつなぐ（刃・板）。rings: [[点...],...]  tag(j)→ex
export function facet(M, rings, o = {}) {
  const m = rings[0].length;
  for (let j = 0; j < (o.open ? m - 1 : m); j++) { const j2 = (j + 1) % m; let pa = -1, pb = -1;
    for (let i = 0; i < rings.length; i++) { const a = rings[i][j], b = rings[i][j2], i0 = Math.max(0, i - 1), i1 = Math.min(rings.length - 1, i + 1); let n = nrm(crs(sub(rings[i1][j], rings[i0][j]), sub(b, a))); if (Math.hypot(...sub(b, a)) < 1e-6) n = nrm(crs(sub(rings[i1][j], rings[i0][j]), sub(rings[i0][j2], rings[i0][j]))); if (o.flip) n = n.map(v => -v);
      const ex = o.tag ? o.tag(j, i) : 0, va = M.v(a, n, [0, i], [0, 1, 0, 0], o.skin, ex), vb = M.v(b, n, [1, i], [0, 1, 0, 0], o.skin, ex); if (i > 0) { o.flip ? M.q(pa, va, vb, pb) : M.q(pa, pb, vb, va); } pa = va; pb = vb; } }
  if (o.caps) for (const [r, d] of [[0, -1], [rings.length - 1, 1]]) { const R = rings[r]; let n = nrm(crs(sub(R[1], R[0]), sub(R[2], R[0]))); const c = [0, 1, 2].map(q => R.reduce((a, b) => a + b[q], 0) / m); const other = rings[r === 0 ? 1 : r - 1]; const dd = sub(R[0], other[0]); if (n[0] * dd[0] + n[1] * dd[1] + n[2] * dd[2] < 0) n = n.map(v => -v); const cv = M.v(c, n, [0, 0], [0, 1, 0, 0], o.skin, 0); for (let j = 0; j < m; j++) { const a = M.v(R[j], n, [0, 0], [0, 1, 0, 0], o.skin, 0), b = M.v(R[(j + 1) % m], n, [0, 0], [0, 1, 0, 0], o.skin, 0); M.f(cv, a, b); } }
}
// 回転体。prof: [[r,y],...]  軸 +Y, 位置 c, 任意の変形 map
export function lathe(M, prof, o = {}) {
  const seg = o.seg || 24, map = o.map || (p => p), rows = []; const pr = o.smooth ? spline(prof, o.smooth) : prof;
  for (let i = 0; i < pr.length; i++) { const a = pr[Math.max(0, i - 1)], b = pr[Math.min(pr.length - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1, row = []; for (let j = 0; j <= seg; j++) { const t = 2 * Math.PI * j / seg, c = Math.cos(t), s = Math.sin(t), nn = [c * dy / l, -dr / l, s * dy / l]; row.push(M.v(map([c * pr[i][0], pr[i][1], s * pr[i][0]]), o.mapN ? o.mapN(nn) : nn, [0, 0], [0, 1, 0, 0], o.skin, o.ex)); } rows.push(row); }
  for (let i = 0; i < pr.length - 1; i++) for (let j = 0; j < seg; j++) M.q(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
}
export { nrm, crs, sub };
