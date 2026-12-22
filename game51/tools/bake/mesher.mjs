// 距離関数 → メッシュ（Surface Nets ＋ 面への射影 ＋ meshoptimizer による間引き）
import { MeshoptSimplifier } from 'meshoptimizer';
await MeshoptSimplifier.ready; MeshoptSimplifier.useExperimentalFeatures = true;

export function grad(f, x, y, z, e) {
  const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
  return [gx, gy, gz];
}
// bb: [x0,y0,z0,x1,y1,z1]  h: 格子間隔
export function meshSDF(f, bb, h, opt = {}) {
  const nx = Math.ceil((bb[3] - bb[0]) / h) + 1, ny = Math.ceil((bb[4] - bb[1]) / h) + 1, nz = Math.ceil((bb[5] - bb[2]) / h) + 1;
  const V = new Float32Array(nx * ny * nz).fill(NaN), id = (i, j, k) => i + nx * (j + ny * k);
  const at = (i, j, k) => { const q = id(i, j, k); let v = V[q]; if (v !== v) { v = f(bb[0] + i * h, bb[1] + j * h, bb[2] + k * h); V[q] = v; } return v; };
  const B = 6, R = B * h * 0.87 * (opt.margin || 1.6);
  const cells = new Map(), P = [];
  for (let bz = 0; bz < nz - 1; bz += B) for (let by = 0; by < ny - 1; by += B) for (let bx = 0; bx < nx - 1; bx += B) {
    const c = f(bb[0] + (bx + B / 2) * h, bb[1] + (by + B / 2) * h, bb[2] + (bz + B / 2) * h);
    if (Math.abs(c) > R) continue;
    for (let k = bz; k < Math.min(bz + B, nz - 1); k++) for (let j = by; j < Math.min(by + B, ny - 1); j++) for (let i = bx; i < Math.min(bx + B, nx - 1); i++) {
      const v = [at(i, j, k), at(i + 1, j, k), at(i, j + 1, k), at(i + 1, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1)];
      let m = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) m |= 1 << q; if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      const E = (a, b, ax, ay, az, dx, dy, dz) => { if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += ax + dx * t; sy += ay + dy * t; sz += az + dz * t; n++; } };
      E(0, 1, 0, 0, 0, 1, 0, 0); E(2, 3, 0, 1, 0, 1, 0, 0); E(4, 5, 0, 0, 1, 1, 0, 0); E(6, 7, 0, 1, 1, 1, 0, 0);
      E(0, 2, 0, 0, 0, 0, 1, 0); E(1, 3, 1, 0, 0, 0, 1, 0); E(4, 6, 0, 0, 1, 0, 1, 0); E(5, 7, 1, 0, 1, 0, 1, 0);
      E(0, 4, 0, 0, 0, 0, 0, 1); E(1, 5, 1, 0, 0, 0, 0, 1); E(2, 6, 0, 1, 0, 0, 0, 1); E(3, 7, 1, 1, 0, 0, 0, 1);
      cells.set(id(i, j, k), P.length / 3);
      P.push(bb[0] + (i + sx / n) * h, bb[1] + (j + sy / n) * h, bb[2] + (k + sz / n) * h);
    }
  }
  const I = [], C = (i, j, k) => cells.get(id(i, j, k));
  for (const [q] of cells) {
    const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / (nx * ny)), s = at(i, j, k) < 0;
    const quad = (a, b, c, d, flip) => { if (a === undefined || b === undefined || c === undefined || d === undefined) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
    if (i < nx - 1 && (at(i + 1, j, k) < 0) !== s && j > 0 && k > 0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !s);
    if (j < ny - 1 && (at(i, j + 1, k) < 0) !== s && i > 0 && k > 0) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !s);
    if (k < nz - 1 && (at(i, j, k + 1) < 0) !== s && i > 0 && j > 0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !s);
  }
  let m = { pos: new Float32Array(P), idx: new Uint32Array(I) }; if (opt.hide) m = cull(m, opt.hide);
  relax(f, m.pos, m.idx, h, opt.relax ?? 3);
  return m;
}
// 接線方向のならし＋面への射影
export function relax(f, pos, idx, h, iters) {
  const n = pos.length / 3, e = h * 0.35;
  const project = (R = 1) => {
    for (let a = 0; a < n; a++) for (let r = 0; r < R; r++) {
      const x = pos[a * 3], y = pos[a * 3 + 1], z = pos[a * 3 + 2], v = f(x, y, z), g = grad(f, x, y, z, e);
      const l2 = (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]) / (4 * e * e); if (l2 < 1e-6) break;
      let s = v / l2; const L = Math.sqrt(l2), mv = Math.abs(s) * L, lim = h * 0.7; if (mv > lim) s *= lim / mv;
      pos[a * 3] -= g[0] / (2 * e) * s; pos[a * 3 + 1] -= g[1] / (2 * e) * s; pos[a * 3 + 2] -= g[2] / (2 * e) * s;
    }
  };
  project(2);
  for (let it = 0; it < iters; it++) {
    const S = new Float32Array(n * 3), N = new Uint16Array(n);
    for (let t = 0; t < idx.length; t += 3) for (let q = 0; q < 3; q++) {
      const a = idx[t + q], b = idx[t + (q + 1) % 3]; for (let c = 0; c < 3; c++) { S[a * 3 + c] += pos[b * 3 + c]; S[b * 3 + c] += pos[a * 3 + c]; } N[a]++; N[b]++;
    }
    for (let a = 0; a < n; a++) if (N[a]) {
      const x = pos[a * 3], y = pos[a * 3 + 1], z = pos[a * 3 + 2], g = grad(f, x, y, z, e), l = Math.hypot(g[0], g[1], g[2]) || 1;
      let dx = S[a * 3] / N[a] - x, dy = S[a * 3 + 1] / N[a] - y, dz = S[a * 3 + 2] / N[a] - z; const d = (dx * g[0] + dy * g[1] + dz * g[2]) / l;
      dx -= g[0] / l * d; dy -= g[1] / l * d; dz -= g[2] / l * d;
      pos[a * 3] += dx * 0.5; pos[a * 3 + 1] += dy * 0.5; pos[a * 3 + 2] += dz * 0.5;
    }
    project();
  }
}
// 三角形を残す条件（隠れた面を落とす）
export function cull(m, hidden) {
  const n = m.pos.length / 3, H = new Uint8Array(n); for (let a = 0; a < n; a++) H[a] = hidden(m.pos[a * 3], m.pos[a * 3 + 1], m.pos[a * 3 + 2]) ? 1 : 0;
  const I = []; for (let t = 0; t < m.idx.length; t += 3) { const a = m.idx[t], b = m.idx[t + 1], c = m.idx[t + 2]; if (H[a] && H[b] && H[c]) continue; I.push(a, b, c); }
  return compact({ pos: m.pos, idx: new Uint32Array(I) });
}
export function compact(m) {
  const n = m.pos.length / 3, map = new Int32Array(n).fill(-1), P = [], I = new Uint32Array(m.idx.length); let c = 0;
  for (let i = 0; i < m.idx.length; i++) { const a = m.idx[i]; if (map[a] < 0) { map[a] = c++; P.push(m.pos[a * 3], m.pos[a * 3 + 1], m.pos[a * 3 + 2]); } I[i] = map[a]; }
  return { pos: new Float32Array(P), idx: I };
}
// 目標三角形数または誤差（m）で間引き
// 影と低画質用の粗い面（頂点は共用し、番号だけ間引く）
export function lodIndex(idx, pos, ratio, err) { const I = idx instanceof Uint32Array ? idx : new Uint32Array(idx), P = pos instanceof Float32Array ? pos : new Float32Array(pos); return MeshoptSimplifier.simplify(I, P, 3, Math.max(3, Math.floor(I.length * ratio / 3) * 3), err)[0]; }
export function simplify(m, tris, err, f, h) {
  const n = m.pos.length / 3, N = new Float32Array(n * 3);
  for (let a = 0; a < n; a++) { const g = grad(f, m.pos[a * 3], m.pos[a * 3 + 1], m.pos[a * 3 + 2], h * 0.6), l = Math.hypot(g[0], g[1], g[2]) || 1; N[a * 3] = g[0] / l; N[a * 3 + 1] = g[1] / l; N[a * 3 + 2] = g[2] / l; }
  const scale = MeshoptSimplifier.getScale(m.pos, 3);
  const [idx] = MeshoptSimplifier.simplifyWithAttributes(m.idx, m.pos, 3, N, 3, [0.35, 0.35, 0.35], null, Math.min(m.idx.length, tris * 3), err / scale, []);
  return compact({ pos: m.pos, idx: new Uint32Array(idx) });
}
