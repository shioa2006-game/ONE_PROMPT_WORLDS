// 手：掌と5本の指。寸法は骨格側の指の静止位置に合わせる
import { smin, smax, ell, cone, box, min, max, abs } from './sdf.mjs';
export function handSDF(K, sx, fat = 1, grow = 0) {
  const { Y, T, N } = K.FR, w = K.wrist, s = K.hs; const loc = (x, y, z) => { const a = x * sx - w[0], b = y - w[1], c = z - w[2]; return [(a * Y[0] + b * Y[1] + c * Y[2]) / s, (a * T[0] + b * T[1] + c * T[2]) / s, (a * N[0] + b * N[1] + c * N[2]) / s]; };
  const F = Object.entries(K.FR.F).map(([k, f]) => ({ k, w: f.w / s * fat, j: f.j.map(p => loc(p[0] * sx, p[1], p[2])) }));
  return (x, y, z) => {
    const [u, t, n] = loc(x, y, z); if (u < -0.05 || u > 0.24) return max(abs(u - 0.09) - 0.1, 0.03);
    let f = box(u - 0.047, t + 0.002, n - 0.001, 0.043, 0.0365 * fat, 0.0135 * fat, 0.0125); f = smin(f, cone(u, t, n, [-0.03, 0, 0], [0.02, 0, 0], 0.024 * fat, 0.026 * fat) + abs(n) * 0.15, 0.02);
    f = smin(f, ell(u - 0.034, t - 0.024, n - 0.009, 0.030, 0.0165, 0.0155), 0.012); f = smax(f, -ell(u - 0.055, t, n - 0.024, 0.03, 0.022, 0.012), 0.012);
    for (const q of F) { let d = 1e9; for (let i = 0; i < 3; i++) d = min(d, cone(u, t, n, q.j[i], q.j[i + 1], q.w * (1.04 - i * 0.07), q.w * (0.95 - i * 0.09))); d = min(d, ell(u - q.j[1][0], t - q.j[1][1], n - q.j[1][2] + 0.001, q.w * 1.1, q.w * 1.06, q.w * 1.05)); f = smin(f, d, q.k === 'T' ? 0.012 : 0.006); }
    return (f - grow) * s;
  };
}
export const handBones = sd => ['hand', 'fore1', ...['I', 'M', 'N', 'P', 'T'].flatMap(k => [0, 1, 2].map(i => 'f' + k + i))].map(n => n + sd);
