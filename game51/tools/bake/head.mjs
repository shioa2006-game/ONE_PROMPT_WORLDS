// 頭部の造形。単位 cm、原点＝目の高さ・両耳を結ぶ軸の中央。+z 前、+x 本人の左
import { curve, smin, smax, ell, cone, tube, spline, loftY, sm, cl, gauss, abs, min, max, sqrt, mix } from './sdf.mjs';

export function makeHead(P) {
  const W = curve(P.W), F = curve(P.F), C = curve(P.C), K = curve(P.K);
  const nf = curve(P.nf), nb = curve(P.nb || [[-11, 2.1], [8, 2.1]]);
  const E = P.eye, ca = Math.cos(E.yaw), sa = Math.sin(E.yaw), U = curve(E.upper), L = curve(E.lower);
  const eyeLocal = (x, y, z) => { const px = abs(x) - E.x, py = y - E.y, pz = z - E.z; return [px * ca - pz * sa, py, px * sa + pz * ca]; };
  const eyeWorld = (sx, u, v, w) => [sx * (E.x + u * ca + w * sa), E.y + v, E.z - u * sa + w * ca];
  // 口
  const M = P.mouth, mY = curve(M.line), aU = x => M.openU * Math.pow(max(0, 1 - (x / M.wOpen) ** 2), 0.8), aL = x => M.openL * Math.pow(max(0, 1 - (x / M.wOpen) ** 2), 0.7);
  const lipU = tube(spline(M.up, 6)), lipL = tube(spline(M.lo, 6));
  const nose = P.nose, bridge = tube(spline(nose.bridge, 5));
  const jawLine = P.jaw;

  // 口を閉じた顔（まぶたは開いている）
  const closed = (x, y, z) => {
    const ax = abs(x);
    let f = loftY(x, cl(y, -11, 8), z, W(cl(y, -11, 8)), F(y), K(y), C(y), nf(y), nb(y));
    f = smax(f, y - 6.5, 3.5);
    // 顎の下
    const fl = jawLine.y0 + (jawLine.z0 - z) * jawLine.slope + ax * ax * jawLine.bow; f = smax(f, (fl - y) * 0.9, jawLine.k);
    f = smin(f, ell(x, y - P.cran.y, z - P.cran.z, P.cran.rx, P.cran.ry, P.cran.rz), P.cran.k);
    // 頬・頬骨・エラ
    for (const b of P.bumps) f = smin(f, ell(ax - b.p[0], y - b.p[1], z - b.p[2], b.r[0], b.r[1], b.r[2]), b.k);
    for (const b of P.dents) f = smax(f, -ell(ax - b.p[0], y - b.p[1], z - b.p[2], b.r[0], b.r[1], b.r[2]), b.k);
    if (P.ear && ax > 4.8 && z < 3) { const e = P.ear, px = ax - e.p[0], py = y - e.p[1], pz = z - e.p[2], c = Math.cos(e.yaw), q = Math.sin(e.yaw), n = px * c + pz * q * 1, t0 = -px * q + pz * c, ct = Math.cos(e.tilt), st = Math.sin(e.tilt), t = t0 * ct + py * st, v = -t0 * st + py * ct, wv = e.w * (1 - 0.13 * v / e.h);
      let g = ell(n - 0.35, v, t, 0.42, e.h, wv); g = smax(g, -ell(n - 0.95, v - 0.15, t - 0.1, 0.62, e.h * 0.74, wv * 0.72), 0.25); g = smin(g, ell(n - 0.25, v + 0.2, t - 0.15, 0.35, e.h * 0.5, wv * 0.4), 0.3); g = smax(g, -ell(n - 0.75, v + 0.35, t - 0.35, 0.55, 0.75, 0.6), 0.25); f = smin(f, g, 0.35); }
    // 眼窩 → まぶた
    const [u, v, w] = eyeLocal(x, y, z);
    f = smax(f, -ell(u - E.sock.u, v - E.sock.v, w - E.sock.w, E.sock.r[0], E.sock.r[1], E.sock.r[2]), E.sock.k);
    // まぶたは眼球より外側の球殻。上下端で顔へなじむ
    const lid = Math.sqrt(u * u + v * v + w * w) - (E.R + E.lid);
    f = smin(f, smax(lid, abs(v) - E.lidH, 0.9), E.lidK);
    // 鼻
    f = smin(f, bridge(x, y, z), nose.kb);
    f = smin(f, ell(x, y - nose.tip[1], z - nose.tip[2], nose.tipR[0], nose.tipR[1], nose.tipR[2]), nose.kt);
    f = smin(f, ell(ax - nose.ala[0], y - nose.ala[1], z - nose.ala[2], nose.alaR[0], nose.alaR[1], nose.alaR[2]), nose.ka);
    // 唇
    f = smin(f, lipU(x, y, z), M.k); f = smin(f, lipL(x, y, z), M.k);
    // 人中
    f = smax(f, -ell(x, y - M.philY, z - M.philZ, 0.28, 0.75, 0.32), 0.35);
    // 合わせ目の溝
    const gy = mY(ax), gx = 1 - sm(M.w * 0.86, M.w * 1.08, ax); f += gauss(y - gy, M.grooveS) * M.groove * gx * sm(3, 5.5, z);
    // 鼻の穴
    f = smax(f, -ell(ax - nose.nos[0], y - nose.nos[1], z - nose.nos[2], nose.nosR[0], nose.nosR[1], nose.nosR[2]), 0.18);
    return f;
  };
  // 口を開くための領域変形。gap 内は y=口の合わせ目に写す
  const HU = 1.35, HL = 5.2;
  const unwarpY = (ax, y, z) => {
    const fr = sm(2.0, 5.0, z); if (fr <= 0) return [y, 0];
    const m = mY(ax), u = aU(ax) * fr, l = aL(ax) * fr, d = y - m;
    const jf = 1 - sm(M.wOpen * 0.9, 6.2, ax);           // 顎全体は横へ行くほど動かない
    const lj = M.openL * 0.55 * fr * jf;                 // 唇の外側の皮膚・顎の沈み
    const lo = max(l, lj * sm(0.0, 1.6, -d));
    if (d > u) { const t = (d - u) / HU; return [y - u * (1 - sm(0, 1, t)), 0]; }
    if (d < -lo) { const t = (-d - lo) / HL; return [y + lo * (1 - 0.9 * sm(0.1, 1, t)), 0]; }
    return [m, min(u - d, d + lo)];
  };
  const cavity = (x, y, z) => { const ax = abs(x), m = mY(ax), u = aU(ax), l = aL(ax); const mid = m + (u - l) / 2, h = (u + l) / 2; if (h <= 0.02) return 1; return max(abs(y - mid) - h, max(M.cavZ - z, ax - M.wOpen)); };
  const opened = (x, y, z) => {
    const ax = abs(x), [yy] = unwarpY(ax, y, z);
    let f = closed(x, yy, z);
    f = smax(f, -cavity(x, y, z), 0.1);
    return f;
  };
  // まぶたの開口
  const eyeOpen = (x, y, z) => {
    const [u, v, w] = eyeLocal(x, y, z); if (w < E.R * 0.35) return 1;
    const d = max(v - U(u), L(u) - v); return max(d * 0.85, E.R * 0.45 - w);
  };
  const f = (x, y, z) => smax(opened(x, y, z), -eyeOpen(x, y, z), 0.09);

  // ── 表情用の変位（メッシュの頂点・まつ毛・眉に共通で使う）
  const lidDisp = (x, y, z, up, lo) => { // up/lo: 0..1 で上下のまぶたを閉じる量
    const [u, v, w] = eyeLocal(x, y, z); if (w < E.R * 0.3 || abs(u) > 2.6) return [0, 0, 0];
    const Uu = U(u), Lu = L(u), gap = max(0, Uu - Lu); if (gap <= 0) return [0, 0, 0];
    const meet = Lu + gap * E.meet, md = (Uu + Lu) / 2; let dv = 0;
    if (v >= md) dv = -(Uu - meet) * up * (1 - sm(0.12, E.foldH, v - Uu)); else dv = (meet - Lu) * lo * (1 - sm(0.05, 0.9, Lu - v));
    if (dv === 0) return [0, 0, 0];
    const v2 = v + dv, r2 = v * v + w * w; const w2 = v2 * v2 < r2 ? sqrt(r2 - v2 * v2) : w; const dw = (w2 - w) * (r2 > (E.R * 0.9) ** 2 ? 1 : 1);
    const s = Math.sign(x) || 1; return [s * dw * sa, dv, dw * ca];
  };
  const mouthClose = (x, y, z) => { const [yy] = unwarpY(abs(x), y, z); return [0, yy - y, 0]; };
  return { f, closed, eyeOpen, eyeLocal, eyeWorld, U, L, mY, lidDisp, mouthClose, P };
}

export const LUCE_HEAD = {
  W: [[-11, 0.8], [-9.9, 1.75], [-9, 2.85], [-8, 3.8], [-6.5, 4.9], [-5, 5.6], [-3, 6.2], [-1, 6.6], [1, 6.75], [3, 6.8], [5, 6.6], [7, 5.9], [8, 5.3]],
  F: [[-11, 7.4], [-9.8, 8.1], [-8.9, 8.35], [-7.9, 8.2], [-7, 8.35], [-5.6, 8.62], [-4.4, 8.5], [-3, 8.15], [-1.6, 7.95], [0, 7.8], [1.4, 8.15], [2.6, 8.5], [4.2, 8.6], [6, 8.1], [8, 6.6]],
  K: [[-11, 0], [-6, -2.5], [-3, -5], [0, -7], [8, -7]],
  C: [[-11, 5.4], [-9.5, 4.3], [-8, 3.1], [-6, 1.7], [-4, 0.9], [-1, 0.4], [8, 0]],
  nf: [[-11, 2.0], [-9, 2.0], [-6, 2.1], [-3, 2.25], [0, 2.35], [3, 2.3], [8, 2.1]],
  cran: { y: 3.35, z: -1.2, rx: 7.15, ry: 7.55, rz: 8.95, k: 2.4 },
  jaw: { y0: -9.7, z0: 8.0, slope: 0.35, bow: 0.02, k: 1.5 },
  bumps: [
    { p: [3.4, -2.6, 5.85], r: [2.6, 2.2, 2.0], k: 2.2 },
    { p: [0, -8.7, 7.3], r: [1.5, 0.9, 1.1], k: 2.0 },
  ],
  dents: [],
  ear: { p: [6.75, -0.7, -1.0], h: 2.9, w: 1.75, yaw: 0.42, tilt: -0.2 },
  eye: {
    x: 3.12, y: 0, z: 5.95, R: 1.85, yaw: 0.2, lid: 0.15, lidH: 1.25, lidK: 0.42, meet: 0.12, foldH: 0.95,
    sock: { u: 0.0, v: 0.35, w: 3.05, r: [2.35, 1.5, 1.35], k: 1.0 },
    upper: [[-2.6, -1.6], [-1.9, -0.62], [-1.62, -0.24], [-1.2, 0.3], [-0.6, 0.6], [0, 0.72], [0.6, 0.71], [1.15, 0.55], [1.6, 0.28], [1.85, 0.05], [2.6, -1.0]],
    lower: [[-2.6, 0.6], [-1.9, 0.0], [-1.62, -0.26], [-1.2, -0.46], [-0.5, -0.6], [0.2, -0.65], [0.9, -0.53], [1.4, -0.24], [1.7, 0.08], [1.95, 0.42], [2.6, 1.2]],
  },
  nose: {
    bridge: [[0, 1.5, 7.75, 0.6], [0, 0.4, 7.95, 0.46], [0, -1.0, 8.5, 0.42], [0, -2.2, 9.2, 0.46], [0, -2.9, 9.62, 0.5]], kb: 1.5,
    tip: [0, -3.02, 9.62], tipR: [0.62, 0.55, 0.64], kt: 0.6,
    ala: [0.72, -3.42, 9.0], alaR: [0.42, 0.38, 0.62], ka: 0.45,
    nos: [0.4, -3.78, 9.28], nosR: [0.2, 0.2, 0.32],
  },
  mouth: {
    w: 2.05, wOpen: 1.8, openU: 0.28, openL: 0.95, cavZ: 5.2, k: 0.55, groove: 0.15, grooveS: 0.1, philY: -4.5, philZ: 9.42,
    line: [[0, -5.84], [0.5, -5.77], [1.05, -5.79], [1.6, -5.77], [2.05, -5.64], [3, -5.4]],
    up: [[-2.0, -5.62, 8.0, 0.1], [-1.45, -5.58, 8.42, 0.2], [-0.7, -5.42, 8.78, 0.31], [0, -5.5, 8.9, 0.31], [0.7, -5.42, 8.78, 0.31], [1.45, -5.58, 8.42, 0.2], [2.0, -5.62, 8.0, 0.1]],
    lo: [[-1.75, -5.78, 8.05, 0.08], [-1.2, -6.04, 8.36, 0.25], [-0.62, -6.27, 8.6, 0.39], [0, -6.31, 8.67, 0.4], [0.62, -6.27, 8.6, 0.39], [1.2, -6.04, 8.36, 0.25], [1.75, -5.78, 8.05, 0.08]],
  },
};

export const GALAN_HEAD = {
  W: [[-12, 1.2], [-10.8, 2.7], [-9.8, 3.8], [-8.4, 5.0], [-6.5, 5.95], [-5, 6.3], [-3, 6.55], [-1, 6.8], [1, 6.95], [3, 6.95], [5, 6.7], [7, 6.0], [8, 5.4]],
  F: [[-12, 7.6], [-10.6, 8.7], [-9.6, 9.0], [-8.4, 8.5], [-7.3, 8.45], [-5.8, 8.6], [-4.6, 8.35], [-3, 7.85], [-1.6, 7.6], [0, 7.5], [1.3, 8.3], [2.4, 9.05], [3.6, 8.9], [6, 8.1], [8, 6.6]],
  K: [[-12, 0], [-6, -2.5], [-3, -5], [0, -7], [8, -7]],
  C: [[-12, 5.4], [-10, 4.2], [-8.4, 2.9], [-6, 1.5], [-4, 0.9], [-1, 0.4], [8, 0]],
  nf: [[-12, 2.3], [-9, 2.35], [-6, 2.3], [-3, 2.3], [0, 2.45], [3, 2.4], [8, 2.1]],
  cran: { y: 3.35, z: -1.2, rx: 7.3, ry: 7.6, rz: 9.1, k: 2.2 },
  jaw: { y0: -10.8, z0: 8.4, slope: 0.30, bow: 0.0, k: 1.2 },
  bumps: [
    { p: [4.2, -2.0, 5.6], r: [1.9, 1.35, 2.05], k: 2.2 },
    { p: [0, -9.7, 7.9], r: [1.9, 1.1, 1.2], k: 1.4 },
    { p: [2.6, 2.0, 7.9], r: [2.4, 0.75, 1.15], k: 1.0 },
  ],
  dents: [{ p: [5.7, -4.9, 7.4], r: [1.6, 1.8, 1.5], k: 2.4 }],
  ear: { p: [6.9, -0.7, -1.0], h: 3.3, w: 1.95, yaw: 0.42, tilt: -0.2 },
  eye: {
    x: 3.15, y: 0, z: 5.6, R: 1.75, yaw: 0.2, lid: 0.2, lidH: 1.1, lidK: 0.5, meet: 0.15, foldH: 0.9,
    sock: { u: 0.0, v: 0.25, w: 3.0, r: [2.4, 1.4, 1.55], k: 0.9 },
    upper: [[-2.6, -1.6], [-1.75, -0.55], [-1.5, -0.22], [-1.1, 0.12], [-0.5, 0.36], [0, 0.42], [0.6, 0.36], [1.1, 0.2], [1.55, -0.08], [1.8, -0.3], [2.6, -1.2]],
    lower: [[-2.6, 0.6], [-1.75, 0.0], [-1.5, -0.24], [-1.1, -0.42], [-0.5, -0.54], [0.2, -0.58], [0.9, -0.5], [1.35, -0.3], [1.65, -0.02], [1.95, 0.4], [2.6, 1.2]],
  },
  nose: {
    bridge: [[0, 1.6, 8.0, 0.8], [0, 0.4, 8.2, 0.68], [0, -0.9, 9.2, 0.66], [0, -2.3, 9.9, 0.62], [0, -3.2, 10.05, 0.66]], kb: 1.1,
    tip: [0, -3.45, 10.0], tipR: [0.85, 0.72, 0.8], kt: 0.6,
    ala: [1.05, -3.8, 9.0], alaR: [0.58, 0.5, 0.8], ka: 0.45,
    nos: [0.6, -4.2, 9.4], nosR: [0.28, 0.24, 0.4],
  },
  mouth: {
    w: 2.5, wOpen: 2.1, openU: 0.22, openL: 0.9, cavZ: 5.2, k: 0.6, groove: 0.16, grooveS: 0.11, philY: -4.9, philZ: 9.5,
    line: [[0, -6.3], [0.5, -6.24], [1.2, -6.28], [1.9, -6.36], [2.5, -6.5], [3, -6.6]],
    up: [[-2.4, -6.35, 7.8, 0.1], [-1.6, -6.12, 8.35, 0.18], [-0.75, -5.98, 8.7, 0.23], [0, -6.02, 8.78, 0.23], [0.75, -5.98, 8.7, 0.23], [1.6, -6.12, 8.35, 0.18], [2.4, -6.35, 7.8, 0.1]],
    lo: [[-2.1, -6.5, 7.9, 0.1], [-1.4, -6.62, 8.3, 0.24], [-0.7, -6.74, 8.52, 0.3], [0, -6.76, 8.58, 0.3], [0.7, -6.74, 8.52, 0.3], [1.4, -6.62, 8.3, 0.24], [2.1, -6.5, 7.9, 0.1]],
  },
};
