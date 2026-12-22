// 主人公ルーチェ：造形
import { makeSkeleton } from '../../src/skeleton.js';
import { Char, hex, mixc, mulc, edgeDist } from './char.mjs';
import { makeHead, LUCE_HEAD } from './head.mjs';
import * as S from './sdf.mjs';
import { MB, strand, sheet, facet, lathe, nrm, crs } from './mesh2.mjs';
import { handSDF, handBones } from './hand.mjs';
const { smin, smax, ell, cone, tube, spline, sm, cl, abs, min, max, box, curve, sphere } = S;

export const SKIN = [0.875, 0.565, 0.43];          // リニア
export const lin2v = c => c.map(Math.sqrt);

export function faceInfo(H, brow, lips, skin, foldOff = 0.42) {
  const E = H.P.eye, Rl = E.R + E.lid, line = (fn, a, b, n, off = 0) => { const o = []; for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, v = fn(u) + off * (1 - Math.pow(Math.abs((u - 0.05) / 2.1), 3)); const w = Math.sqrt(Math.max(0.1, Rl * Rl - u * u - v * v)); const p = H.eyeWorld(1, u, v, w); o.push([p[0], p[1]]); } return o; };
  return { rimU: line(H.U, -1.6, 1.78, 24), rimL: line(H.L, -1.5, 1.72, 24), crease: line(H.U, -1.35, 1.95, 24, foldOff), brow, lips, skin };
}
export function headParts(C, D, H, o) {
  const s = D.headS, O = D.headO; const hs = f => (x, y, z) => f((x - O[0]) / s, (y - O[1]) / s, (z - O[2]) / s) * s; const loc = p => [(p[0] - O[0]) / s, (p[1] - O[1]) / s, (p[2] - O[2]) / s];
  const E = H.P.eye;
  const mk = { blinkL: p => { const q = loc(p); return q[0] > 0 ? H.lidDisp(...q, 1, 1).map(v => v * s) : [0, 0, 0]; }, blinkR: p => { const q = loc(p); return q[0] < 0 ? H.lidDisp(...q, 1, 1).map(v => v * s) : [0, 0, 0]; }, shut: p => H.mouthClose(...loc(p)).map(v => v * s),
    // 眉根を寄せて下げる（険しさ）
    frown: p => { const [x, y, z] = loc(p), ax = abs(x), f = S.gauss(y - o.browY, 0.75) * sm(3, 6, z), a = f * (1 - sm(1.4, 4.0, ax)), b = f * sm(3.0, 5.0, ax) * 0.25; const lid = H.lidDisp(x, y, z, 0.2, 0.12); return [(-Math.sign(x) * a * 0.28 + lid[0]) * s, (-a * 0.5 + b * 0.3 + lid[1]) * s, (a * 0.16 + lid[2]) * s]; },
    // 眉根を上げる（哀しみ・痛み）
    worry: p => { const [x, y, z] = loc(p), ax = abs(x), f = S.gauss(y - o.browY, 0.85) * sm(3, 6, z), a = f * (1 - sm(1.0, 3.4, ax)), b = f * sm(3.2, 5.0, ax); return [-Math.sign(x) * a * 0.12 * s, (a * 0.5 - b * 0.18) * s, a * 0.04 * s]; },
    smile: p => { const [x, y, z] = loc(p), ax = abs(x), my = H.P.mouth.line[0][1]; const c = Math.exp(-(((ax - 2.35) / 1.0) ** 2) - (((y - my) / 0.95) ** 2)) * sm(2, 5, z), ck = Math.exp(-(((ax - 3.7) / 1.5) ** 2) - (((y + 2.6) / 1.4) ** 2)) * sm(2, 5, z); const l = H.lidDisp(x, y, z, 0.05, 0.5); return [(Math.sign(x) * (c * 0.32 + ck * 0.05) + l[0]) * s, (c * 0.42 + ck * 0.22 + l[1]) * s, (-c * 0.12 + ck * 0.12 + l[2]) * s]; },
    grit: p => { const [x, y, z] = loc(p), ax = abs(x), my = H.P.mouth.line[0][1]; const c = Math.exp(-(((ax - 1.9) / 1.0) ** 2) - (((y - my) / 1.1) ** 2)) * sm(2, 5, z); return [Math.sign(x) * c * 0.2 * s, (y > my ? 0.22 : -0.2) * c * s, -c * 0.05 * s]; } };
  return { hs, loc, mk, s, O };
}
// まつ毛・眼球・歯
export function faceExtras(C, H, T, o) {
  const { loc, mk, s, O } = T, E = H.P.eye, Rl = E.R + E.lid; const W = p => [O[0] + p[0] * s, O[1] + p[1] * s, O[2] + p[2] * s];
  const pos = [], idx = [], nr = [], ext = []; const tri = (a, b, c) => idx.push(a, b, c);
  const rim = (sx, u, up, dv, dw) => { const v = (up ? H.U(u) : H.L(u)) + dv, w = Math.sqrt(Math.max(0.05, Rl * Rl - u * u - v * v)) + dw; return H.eyeWorld(sx, u, v, w); };
  const push = (p, n) => { pos.push(...W(p)); nr.push(...n); return pos.length / 3 - 1; };
  for (const sx of [1, -1]) {
    // 上まつ毛の帯：目頭から目尻へ太くなり、目尻で跳ねる
    const N = 44, col = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = -1.55 + t * 3.5, th = o.lash * (0.3 + 0.95 * Math.pow(t, 1.2)) * (1 - 0.8 * sm(0.93, 1, t)); const wing = sm(0.72, 1, t);
      const a = rim(sx, min(u, 1.84), true, -0.05 - wing * 0.02, 0.015), b = rim(sx, min(u, 1.84), true, 0.045 + th * 0.22, 0.05); const c = [b[0] + sx * (th * 0.42 * (t - 0.3) + wing * 0.12), b[1] + th * (0.30 + wing * 0.15), b[2] + th * (0.62 - wing * 0.35)];
      const n = [sx * 0.25, 0.35, 0.9]; col.push([push(a, n), push(b, n), push(c, n)]);
      // 房：帯の先をギザギザに
      if (i % 4 === 1 && t > 0.3) { const L = th * (0.3 + 0.35 * S.hash(i, sx) + 0.5 * t); const d = [c[0] + sx * (L * (0.25 + 1.1 * (t - 0.25))), c[1] + L * 0.85, c[2] + L * (0.35 - wing * 0.3)]; col[i].tip = push(d, n); }
    }
    for (let i = 0; i < N; i++) { const A = col[i], B = col[i + 1], f = sx > 0; const q = (a, b, c, d) => f ? (tri(a, b, c), tri(a, c, d)) : (tri(a, c, b), tri(a, d, c)); q(A[0], B[0], B[1], A[1]); q(A[1], B[1], B[2], A[2]); if (A.tip) { f ? tri(A[2], B[2], A.tip) : tri(A[2], A.tip, B[2]); if (i > 0) f ? tri(col[i - 1][2], A[2], A.tip) : tri(col[i - 1][2], A.tip, A[2]); } }
    // 下まつ毛
    if (o.lower) for (let i = 0; i < 9; i++) { const t = i / 8, u = 0.1 + t * 1.45, a = rim(sx, u - 0.035, false, 0.0, 0.02), b = rim(sx, u + 0.035, false, 0.0, 0.02), L = o.lower * (0.6 + 0.6 * t), c = [a[0] + sx * L * (0.2 + t * 0.6), a[1] - L * 0.9, a[2] + L * 0.25]; const n = [0, 0, 1]; const i0 = push(a, n), i1 = push(b, n), i2 = push(c, n); sx > 0 ? tri(i0, i2, i1) : tri(i0, i1, i2); }
  }
  C.part({ name: 'lash', group: 'face', occ: false, ao: false, mesh: () => ({ pos: new Float32Array(pos), idx: new Uint32Array(idx), nrm: new Float32Array(nr) }), col: o.lashCol, mat: [2, 0.55, 0, 0], bones: 'head', morphs: mk });
  // 眼球
  const sp = (cx, cy, cz, r, seg = 28) => { const P = [], I = [], N = []; for (let i = 0; i <= seg; i++) for (let j = 0; j <= seg; j++) { const a = Math.PI * i / seg, b = 2 * Math.PI * j / seg; const n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; N.push(...n); P.push(cx + n[0] * r, cy + n[1] * r, cz + n[2] * r); } const w = seg + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) { const a = i * w + j; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } return { pos: new Float32Array(P), idx: new Uint32Array(I), nrm: new Float32Array(N) }; };
  for (const sx of [1, -1]) { const c = W([sx * E.x, E.y, E.z]); C.part({ name: sx > 0 ? 'eyeL' : 'eyeR', group: 'eyes', occ: false, ao: false, mesh: () => sp(...c, E.R * s), col: [1, 1, 1], mat: [0, 0.2, 0, 0], bones: sx > 0 ? 'eyeL' : 'eyeR' }); }
  // 歯と口腔
  const M = H.P.mouth, my = M.line[0][1], fz = (x) => o.teethZ - x * x * 0.32;
  const teeth = (x, y, z) => { const ax = abs(x), px = ((ax / 0.62) % 1 - 0.5) * 0.62; return max(smax(abs(z - fz(ax)) - 0.16, max(abs(y - (my + 0.62)) - 0.62, ax - 1.75), 0.12), -0.0) - 0.02 * Math.cos(px * 10); };
  const lowT = (x, y, z) => { const ax = abs(x); return smax(abs(z - fz(ax) + 0.22) - 0.15, max(abs(y - (my - 1.28)) - 0.42, ax - 1.6), 0.12); };
  const mouthBag = (x, y, z) => ell(x, y - (my - 0.4), z - (o.teethZ - 2.0), 2.2, 1.5, 1.4);
  const W3 = f => (x, y, z) => f((x - O[0]) / s, (y - O[1]) / s, (z - O[2]) / s) * s; const bb = (a, b) => [...W(a), ...W(b)];
  C.part({ name: 'teethU', group: 'eyes', f: W3(teeth), bb: bb([-2.2, my - 0.3, 5], [2.2, my + 1.6, 9]), h: 0.0011, tris: 700, err: 0.0002, occ: false, ao: false, col: (p) => { const q = loc(p); return mulc([0.93, 0.9, 0.84], 0.62 + 0.38 * sm(my + 0.9, my, q[1])); }, mat: [0, 0.3, 0, 1], bones: 'head' });
  C.part({ name: 'teethD', group: 'eyes', f: W3(lowT), bb: bb([-2.2, my - 2, 5], [2.2, my - 0.6, 9]), h: 0.0011, tris: 400, err: 0.0002, occ: false, ao: false, col: [0.66, 0.62, 0.57], mat: [0, 0.3, 0, 1], bones: 'head' });
  C.part({ name: 'bag', group: 'eyes', f: (x, y, z) => -W3(mouthBag)(x, y, z), bb: bb([-2.6, my - 2.2, 3], [2.6, my + 1.4, 8]), h: 0.003, tris: 300, err: 0.001, occ: false, ao: false, col: [0.30, 0.10, 0.09], mat: [0, 0.6, 0, 1], bones: 'head' });
}


// 揺れもの（髪・裾・帯）の骨の列
export function chain(list, name, parent, pts, o = {}) {
  const bones = []; for (let i = 0; i < pts.length - 1; i++) bones.push({ n: name + i, p: i ? name + (i - 1) : parent, r: pts[i], t: pts[i + 1], rad: o.rad || 0.03 });
  list.push({ name, parent, pts, bones: bones.map(b => b.n), stiff: o.stiff ?? 0.1, drag: o.drag ?? 0.06, grav: o.grav ?? 1, r: o.r ?? 0.02, col: o.col ?? 1, link: o.link }); return bones;
}
export const along = (names, t) => { // 鎖に沿った位置 t(0..n) → 2本の骨へ割り振り
  const n = names.length, x = cl(t - 0.5, 0, n - 1.0001), i = Math.floor(x), f = sm(0.15, 0.85, x - i); return i >= n - 1 ? [[names[n - 1]], [1]] : [[names[i], names[i + 1]], [1 - f, f]]; };

export function buildLuce() {
  const ch = [], P0 = LUCE_HEAD, E = P0.eye;
  const D0 = makeSkeleton('luce').D, hw = p => [D0.headO[0] + p[0] * D0.headS, D0.headO[1] + p[1] * D0.headS, D0.headO[2] + p[2] * D0.headS];
  // 三つ編み：後頭部から腰まで
  const root = hw([0, 3.0, -11.4]); const bp = [root, [0, 1.585, -0.165], [0, 1.515, -0.185], [0, 1.44, -0.188], [0, 1.365, -0.186], [0, 1.29, -0.184], [0, 1.215, -0.182], [0, 1.14, -0.181], [0, 1.065, -0.18], [0, 0.99, -0.18], [0, 0.915, -0.18], [0, 0.83, -0.18]];
  const dyn = [...chain(ch, 'br', 'head', bp, { rad: 0.03, stiff: 0.05, drag: 0.035, r: 0.028 })];
  // 顔の両脇の房
  const lk = (sx, pts) => pts.map(p => hw([p[0] * sx, p[1], p[2]]));
  dyn.push(...chain(ch, 'lkL', 'head', lk(1, [[6.6, 3.2, 4.6], [7.2, -0.8, 4.4], [6.9, -4.6, 4.3], [6.3, -8.4, 4.2], [5.7, -12, 4.2]]), { stiff: 0.22, drag: 0.08, r: 0.012 }), ...chain(ch, 'lkR', 'head', lk(-1, [[6.4, 4.0, 5.2], [7.3, -0.2, 5.0], [7.1, -4.4, 4.8], [6.5, -8.8, 4.6], [5.9, -13.4, 4.4]]), { stiff: 0.22, drag: 0.08, r: 0.012 }));
  dyn.push(...chain(ch, 'bgA', 'head', [[-1.0, 7.6, 8.0], [-3.4, 3.8, 9.6], [-4.6, 0.6, 8.8]].map(hw), { stiff: 0.45, drag: 0.12, r: 0.0, col: 0 }), ...chain(ch, 'bgB', 'head', [[2.4, 7.6, 7.6], [4.6, 4.4, 8.6], [5.9, 1.2, 7.2]].map(hw), { stiff: 0.45, drag: 0.12, r: 0.0, col: 0 }));
  // 外套の裾：左右2枚、各2列
  const tail = (sx, a0, a1) => [a0, a1].map((a, k) => { const pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5, r = 0.125 + t * 0.075 + 0.02 * Math.sin(t * 3), A = a * S.mix(1, 0.93, t); pts.push([sx * Math.sin(A) * r * 1.22, 1.035 - t * (k ? 0.52 : 0.60), -Math.cos(A) * r * 0.95 - 0.004]); } return pts; });
  const tl = { L: tail(1, 0.12, 1.42), R: tail(-1, 0.12, 1.42) };
  for (const q of ['L', 'R']) { dyn.push(...chain(ch, 'ta' + q, 'hips', tl[q][0], { stiff: 0.05, drag: 0.05, r: 0.02, link: 'tb' + q }), ...chain(ch, 'tb' + q, 'hips', tl[q][1], { stiff: 0.05, drag: 0.05, r: 0.02 })); }
  // 腰の赤い帯の端
  const sh = (x, z, len, dx) => [0, 1, 2, 3, 4].map(i => [x + dx * i, 1.03 - i * len / 4, z + 0.012 * i]);
  dyn.push(...chain(ch, 'ssA', 'hips', sh(0.135, 0.045, 0.50, 0.006), { stiff: 0.02, drag: 0.05, r: 0.012 }), ...chain(ch, 'ssB', 'hips', sh(0.142, 0.012, 0.36, 0.008), { stiff: 0.02, drag: 0.05, r: 0.012 }));
  dyn.push({ n: 'wpn', p: 'handR', r: [1.5, 1.0, 0] });
  const K = makeSkeleton('luce', dyn), D = K.D, C = new Char('luce', K.bones), H = makeHead(P0); C.K = K;
  for (const [n, sx] of [['eyeL', 1], ['eyeR', -1]]) { const b = C.bones[C.bi[n]]; b.r = hw([sx * E.x, E.y, E.z]); }
  const T = headParts(C, D, H, { browY: 1.8 }), { hs, loc, s, O } = T, headF = hs(H.f), bi = (names, w) => [names.map(n => C.bi[n]), w], sk1 = n => [[C.bi[n]], [1]];

  // ───── 肌（顔・首・胸元）
  const neck = tube(spline([[0, 1.50, -0.026, 0.046], [0, 1.455, -0.026, 0.0415], [0, 1.41, -0.027, 0.043], [0, 1.375, -0.028, 0.056]], 5));
  const scm = tube(spline([[0.046, 1.53, -0.022, 0.008], [0.036, 1.475, 0.002, 0.0085], [0.021, 1.42, 0.018, 0.008], [0.010, 1.392, 0.028, 0.0065]], 5));
  const clavi = tube(spline([[0.012, 1.386, 0.030, 0.0085], [0.05, 1.394, 0.034, 0.0075], [0.10, 1.398, 0.016, 0.0085], [0.15, 1.398, -0.012, 0.0095]], 5));
  // 胴（衣服の下地）
  const tW = curve([[0.80, 0.115], [0.86, 0.158], [0.92, 0.168], [0.98, 0.152], [1.05, 0.119], [1.10, 0.115], [1.18, 0.128], [1.25, 0.139], [1.32, 0.143], [1.37, 0.128], [1.41, 0.085], [1.44, 0.04]]);
  const tF = curve([[0.80, 0.06], [0.86, 0.082], [0.92, 0.088], [0.98, 0.084], [1.05, 0.076], [1.10, 0.078], [1.18, 0.088], [1.25, 0.092], [1.32, 0.080], [1.37, 0.056], [1.41, 0.03], [1.44, 0.01]]);
  const tB = curve([[0.80, -0.09], [0.86, -0.116], [0.92, -0.116], [0.98, -0.098], [1.05, -0.074], [1.10, -0.070], [1.18, -0.080], [1.25, -0.094], [1.32, -0.098], [1.37, -0.090], [1.41, -0.07], [1.44, -0.05]]);
  const torso = (x, y, z) => { const ax = abs(x), yy = cl(y, 0.80, 1.44); let f = S.loftY(x, yy, z, tW(yy), tF(yy), tB(yy), 0, 2.25, 2.35); f = smax(f, y - 1.415, 0.03); f = smax(f, 0.83 - y, 0.04); f = smin(f, ell(ax - 0.062, y - 1.243, z - 0.066, 0.062, 0.062, 0.052), 0.035); f = smin(f, cone(ax, y, z, [0.03, 1.392, -0.028], [0.152, 1.376, -0.014], 0.044, 0.055), 0.05); return f; };
  const skinF = (x, y, z) => { let b = 1e9; const ax = abs(x);
    if (y < 1.56) { b = neck(x, y, z); b = smin(b, torso(x, y, z), 0.045); b = smin(b, scm(ax, y, z), 0.022); b = smin(b, clavi(ax, y, z), 0.012); }
    if (y > 1.43) { const h = headF(x, y, z); b = b > 1 ? h : smin(b, h, 0.016); } return b; };
  const hairY = curve([[0, 6.9], [0.35, 6.75], [0.7, 6.0], [1.0, 4.0], [1.25, 1.4], [1.42, 1.0], [1.7, 1.2], [2.0, -2.0], [2.4, -5.0], [3.1416, -6.3]]); // 正面からの角度 → 生え際
  const blush = lin2v(SKIN), warm = lin2v([0.86, 0.48, 0.35]);
  // 生え際の産毛：地肌を髪の色へぼかす
  const fuzz = p => { const q = loc(p), az = Math.atan2(abs(q[0]), q[2]), e = q[1] - hairY(az), n = 0.35 * Math.sin(q[2] * 9 + q[1] * 3) + 0.2 * Math.sin(q[2] * 23); return p[1] < 1.44 ? 0 : 0.9 * sm(-1.5, 0.1, e + n * 0.6) * sm(0.62, 0.95, az); };
  C.part({ name: 'face', group: 'face', f: skinF, bb: [-0.125, 1.255, -0.13, 0.125, 1.72, 0.14], h: 0.0020, tris: 17000, err: 0.00016, ne: 0.0011, curv: 0.004,
    hide: (x, y, z) => y < 1.27 || (y < 1.44 && (z < 0 || jacketCover(x, y, z) > 0.012)) || headHidden(x, y, z),
    col: (p) => mixc(blush, warm, p[1] < 1.44 ? 0.28 : 0.1), mat: p => [0, 0.46, 0, fuzz(p)], trim: p => { const q = loc(p), c = q[1] > -14 ? H.mouthClose(...q) : [0, 0, 0]; return [p[0] - O[0], p[1] - O[1] + c[1] * s]; }, bones: [['neck', 1], ['head', 1.3], 'chest', 'clavL', 'clavR'], sharp: 5, morphs: T.mk });
  function headHidden(x, y, z) { const q = loc([x, y, z]); return q[1] > 9.0 || (q[2] < -5 && q[1] > -2); }
  faceExtras(C, H, T, { lash: 0.33, lower: 0, lashCol: lin2v([0.022, 0.009, 0.007]), teethZ: 7.55 });
  const my = -5.8, lq = 0.88, lipQ = a => a.map(p => [p[0] * lq, (p[1] + 6.1) * 0.95 + my]);
  const lips = { y: my, line: P0.mouth.line.slice(0, 5).map(p => [-p[0], p[1]]).reverse().concat(P0.mouth.line.slice(1, 5)) };
  lips.upTop = lipQ([[-2.32, -6.0], [-1.6, -5.72], [-0.9, -5.46], [-0.42, -5.36], [0, -5.48], [0.42, -5.36], [0.9, -5.46], [1.6, -5.72], [2.32, -6.0]]); lips.upBot = lips.line; lips.loTop = lips.line; lips.loBot = lipQ([[-2.2, -6.12], [-1.6, -6.5], [-0.9, -6.86], [-0.3, -7.0], [0.3, -7.0], [0.9, -6.86], [1.6, -6.5], [2.2, -6.12]]);
  const brow = [[1.2, 1.42, 0.5], [1.9, 1.64, 0.56], [2.8, 1.93, 0.5], [3.7, 2.08, 0.4], [4.6, 1.95, 0.27], [5.45, 1.55, 0.1]];

  // ───── 髪
  const cr = P0.cran, pole = nrm([0, 0.02, -1]); // 編み目の付け根へ集まる流れ
  const cx = nrm(crs([0, 1, 0], pole)), cy = crs(pole, cx);
  const hc = [0, 3.0, -1.2]; const sph = p => { const d = [p[0] - hc[0], p[1] - hc[1], p[2] - hc[2]], l = Math.hypot(...d) || 1, c = S.min(1, S.max(-1, (d[0] * pole[0] + d[1] * pole[1] + d[2] * pole[2]) / l)); return [Math.acos(c), Math.atan2(d[0] * cy[0] + d[1] * cy[1] + d[2] * cy[2], d[0] * cx[0] + d[1] * cx[1] + d[2] * cx[2]), l]; };
  const capF = (x, y, z) => { const az = Math.atan2(abs(x), z); let f = ell(x, y - cr.y, z - cr.z, cr.rx + 0.75, cr.ry + 0.95, cr.rz + 0.7); f = smin(f, ell(x, y + 1.0, z + 4.2, 5.9, 5.6, 5.0), 2.2); f = smin(f, ell(x, y - 3.0, z + 9.6, 1.9, 1.9, 2.6), 2.2); f = smin(f, ell(x, y - 2.7, z + 11.9, 1.85, 1.95, 1.7), 0.8);
    const [th, ph] = sph([x, y, z]); const g = sm(0.05, 0.5, th); f += (abs(((ph * 9.5 + 0.35 * Math.sin(ph * 5)) % 1 + 1) % 1 - 0.5) * 0.30 + abs(((ph * 23 + 0.2) % 1 + 1) % 1 - 0.5) * 0.10 - 0.1) * g; return smax(f, (hairY(az) - y) * 0.8, 0.55); };
  const hairCol = (t, k) => mulc(mixc([0.30, 0.10, 0.05], [0.60, 0.215, 0.085], sm(-0.05, 0.4, t)), 0.86 + 0.28 * k);
  C.part({ name: 'cap', group: 'hair', f: hs(capF), bb: [...hw([-9.5, -8, -14]), ...hw([9.5, 13, 9.5])], h: 0.0032, tris: 6500, err: 0.0003, ne: 0.0015, curv: 0,
    hide: (x, y, z) => H.closed((x - O[0]) / s, (y - O[1]) / s, (z - O[2]) / s) < -0.35, col: p => hairCol(0.25, 0.3), mat: [0, 0.5, 0, 0], bones: 'head',
    trim: p => { const [th, ph, l] = sph(loc(p)); return [ph * 0.05, th * 0.09]; }, tan: p => { const q = loc(p), d = [q[0] - hc[0], q[1] - hc[1], q[2] - hc[2]], k = d[0] * pole[0] + d[1] * pole[1] + d[2] * pole[2], n = nrm(d); const v = [pole[0] - n[0] * k / Math.hypot(...d), pole[1] - n[1] * k / Math.hypot(...d), pole[2] - n[2] * k / Math.hypot(...d)]; return [...nrm(v), 0.3]; } });
  // 毛束
  const M = new MB(), R = (a, b = 0) => S.hash(a * 1.37 + 3.1, b * 2.71 + 1.7), out = p => nrm([p[0], p[1] - hw([0, 2.5, 0])[1], p[2] - hw([0, 0, -1.2])[2]]);
  const leaf = (t0 = 0.55, a = 0.22) => t => (t0 + (1 - t0) * sm(0, a, t)) * Math.pow(S.max(0, 1 - Math.pow(S.max(0, (t - 0.42) / 0.58), 1.7)), 0.8) + 0.02;
  const lock = (pts, w, th, skin, o = {}) => strand(M, { pts: pts.map(hw), w: w * s, th: th * s, ref: out, prof: o.prof || leaf(), lay: R(pts[0][0], pts[1][1]), skin, ex: [o.shade ?? R(pts[0][1], pts[0][0]), 0], rootAO: o.ao ?? 0.55, rootLen: 0.3, sub: 4, sides: 7, keep: 1 });
  const HD = () => sk1('head');
  // 流れに沿う後ろ髪（生え際 → 編み目の付け根）
  const N1 = 104; for (let i = 0; i < N1; i++) { const ph = -Math.PI + 2 * Math.PI * (i + 0.5 * R(i)) / N1; const pts = []; const lift = 0.55 + 0.75 * R(i, 1) * R(i, 8); let t0 = 2.7; for (; t0 > 0.6; t0 -= 0.04) { const d = dirOf(t0, ph), q = surf(d); if (capF(q[0], q[1], q[2]) < 0.35 && q[1] > hairY(Math.atan2(abs(q[0]), q[2])) - 0.1) break; } const t1 = 0.22 + 0.3 * R(i, 2); if (t0 < 0.7) continue; const beg = t0 - 0.02 - 0.25 * R(i, 3) * (i % 3 ? 1 : 0); for (let k = 0; k <= 6; k++) { const u = k / 6, d = dirOf(S.mix(beg, t1, u), ph + 0.05 * Math.sin(u * 3 + i)), q = surf(d), l = lift * 0.46 * sm(0.02, 0.55, u) * (1 - 0.9 * sm(0.72, 1.04, u)) - 0.62 * Math.pow(1 - u, 4); pts.push([q[0] + d[0] * l, q[1] + d[1] * l, q[2] + d[2] * l]); }
    lock(pts, 0.62 + 0.75 * R(i, 4), 0.34, HD, { prof: t => (0.04 + 0.96 * sm(0, 0.46, t)) * (1 - 0.75 * sm(0.75, 1, t)), ao: 0.55 }); }
  function dirOf(th, ph) { const st = Math.sin(th), a = Math.cos(ph) * st, b = Math.sin(ph) * st, c = Math.cos(th); return [cx[0] * a + cy[0] * b + pole[0] * c, cx[1] * a + cy[1] * b + pole[1] * c, cx[2] * a + cy[2] * b + pole[2] * c]; }
  function surf(d) { let lo = 2, hi = 16; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, q = [hc[0] + d[0] * m, hc[1] + d[1] * m, hc[2] + d[2] * m]; const f = S.min(ell(q[0], q[1] - cr.y, q[2] - cr.z, cr.rx + 0.75, cr.ry + 0.95, cr.rz + 0.7), smin(ell(q[0], q[1] + 1.0, q[2] + 4.2, 5.9, 5.6, 5.0), ell(q[0], q[1] - 3.0, q[2] + 9.6, 1.9, 1.9, 2.6), 2.2)); if (f < 0) lo = m; else hi = m; } return [hc[0] + d[0] * lo, hc[1] + d[1] * lo, hc[2] + d[2] * lo]; }
  // 前髪：本人の左に分け目。右へ大きく流す
  const bg = (names, k = 2) => t => { const [n, w] = along(names, t * k); const h = 1 - sm(0.05, 0.4, t); return bi([...n, 'head'], [...w.map(v => v * (1 - h)), h]); };
  const A = ['bgA0', 'bgA1'], B = ['bgB0', 'bgB1'];
  const fan = (g, n, w, th, skin, spread, o = {}) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - 0.5 : 0, q = g.map((p, k) => { const t = k / (g.length - 1); return [p[0] + spread[0] * u * (0.35 + t) + (R(i, k) - 0.5) * 0.35 * t, p[1] + spread[1] * u * (0.35 + t) - 0.55 * abs(u) * t * (o.arc ?? 1), p[2] + spread[2] * u + 0.22 * (R(i + 5, k) - 0.3) * (1 - abs(u))]; }); lock(q, w * (0.75 + 0.5 * R(i, 9)), th, skin, o); } };
  fan([[1.6, 9.9, 4.6], [0.2, 9.2, 7.6], [-1.9, 6.6, 9.5], [-3.6, 3.7, 9.7], [-5.1, 1.7, 8.5], [-6.3, 0.0, 6.6]], 5, 1.5, 0.5, bg(A), [1.3, 2.6, -0.5]);
  fan([[1.5, 9.8, 4.4], [-0.6, 9.4, 7.4], [-3.4, 7.0, 8.5], [-5.6, 3.8, 7.4], [-6.9, 0.6, 5.6], [-7.2, -2.4, 4.4]], 4, 1.6, 0.55, bg(A), [1.0, 1.6, 0.3]);
  fan([[1.4, 9.8, 5.0], [0.9, 8.9, 8.0], [-0.4, 6.4, 9.7], [-1.3, 4.0, 10.0], [-1.7, 2.1, 9.8]], 3, 1.05, 0.4, bg(A), [2.1, 0.5, 0]);
  fan([[1.8, 9.8, 5.0], [2.4, 8.9, 7.7], [3.6, 6.7, 8.9], [4.9, 4.2, 8.4], [6.0, 1.9, 7.0], [6.9, -0.2, 5.3]], 4, 1.4, 0.5, bg(B), [-1.5, 1.9, 0]);
  fan([[1.9, 9.8, 4.6], [3.6, 9.2, 6.4], [5.7, 6.7, 6.6], [7.0, 3.2, 5.2], [7.5, -0.2, 3.2], [7.3, -2.6, 1.2]], 3, 1.7, 0.6, HD, [-0.6, 1.0, 0.6]);
  lock([[1.6, 9.7, 5.4], [1.9, 8.6, 8.3], [2.3, 6.2, 9.9], [2.2, 4.0, 10.2], [1.7, 2.5, 10.0]], 0.5, 0.25, bg(B)); lock([[1.2, 9.7, 5.4], [0.2, 9.0, 8.4], [-2.6, 6.6, 10.0], [-3.3, 4.4, 10.3], [-3.1, 2.6, 10.1]], 0.45, 0.22, bg(A));
  // 頬に沿う房
  const lkS = (nm) => t => { const names = [0, 1, 2, 3].map(i => nm + i), h = 1 - sm(0.12, 0.35, t), [n, w] = along(names, t * 4 - 0.25); return bi([...n, 'head'], [...w.map(v => v * (1 - h)), h]); };
  fan([[4.6, 8.6, 5.6], [6.3, 5.6, 6.0], [7.2, 1.6, 5.2], [7.15, -2.6, 4.7], [6.6, -6.6, 4.6], [5.9, -10.4, 4.7]], 4, 1.15, 0.5, lkS('lkL'), [0.9, 0.6, 1.1], { arc: 2.4 });
  fan([[-4.2, 8.9, 5.8], [-6.2, 6.0, 6.4], [-7.2, 1.8, 5.8], [-7.2, -2.8, 5.2], [-6.7, -7.4, 4.9], [-6.0, -12.2, 4.9]], 5, 1.2, 0.5, lkS('lkR'), [0.9, 0.6, 1.2], { arc: 2.6 });
  // 襟足とほつれ毛
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.0, sx = Math.sin(a), cz = -Math.cos(a), L = 2.6 + 2.2 * R(i, 7); lock([[sx * 4.6, -3.6, cz * 4.6 - 3.4], [sx * 4.8, -5.4, cz * 4.4 - 3.4], [sx * 4.5 + (R(i) - 0.5), -6.8 - L * 0.5, cz * 4.0 - 3.6], [sx * 4.1 + (R(i, 1) - 0.5) * 1.8, -7.2 - L, cz * 4.2 - 3.9]], 0.8 + 0.5 * R(i, 2), 0.3, HD); }
  for (let i = 0; i < 12; i++) { const a = R(i, 21) * 6.28, r = 3 + 3 * R(i, 22), x = Math.cos(a) * r, z = Math.sin(a) * r - 1.5, y = 11.0 - r * r * 0.09; lock([[x * 0.8, y - 0.2, z * 0.8], [x * 1.0, y + 0.75, z - 1.2], [x * 1.12, y + 0.7 + R(i, 3) * 0.6, z - 3.2], [x * 1.15, y - 0.6 + R(i, 4), z - 5.4]], 0.16, 0.12, HD, { prof: t => 1 - 0.9 * t }); }
  // 三つ編み
  const BR = bp.map((_, i) => 'br' + i).slice(0, 11), bpS = spline(bp, 16), BL = bpS.length - 1, bat = t => { const x = cl(t, 0, 1) * BL, i = S.min(BL - 1, x | 0), f = x - i; return [0, 1, 2].map(q => S.mix(bpS[i][q], bpS[i + 1][q], f)); };
  const bw = t => 0.0235 * (0.8 + 0.35 * sm(0, 0.12, t)) * (1 - 0.42 * sm(0.25, 0.9, t)), bskin = tt => { const [n, w] = along(BR, tt * 11); const h = 1 - sm(0.0, 0.06, tt); return bi([...n, 'head'], [...w.map(v => v * (1 - h)), h]); };
  const cyc = 6.5, tE = 0.86; for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 96; i++) { const t = i / 96 * tE, ph = t / tE * cyc * Math.PI * 2 + k * Math.PI * 2 / 3, c = bat(t), A = bw(t); pts.push([c[0] + A * 0.92 * Math.sin(ph), c[1], c[2] + A * 0.62 * Math.sin(ph * 2)]); }
    for (let q = 0; q < 3; q++) { const o = (q - 1); strand(M, { pts: pts.map((p, i) => [p[0] + o * 0.0062 * Math.cos(i / 96 * cyc * 6.283 + k * 2.094) * 0.5, p[1] + o * 0.0062, p[2] + 0.0015 * (1 - abs(o))]), w: 0.0145, th: 0.016, sub: 1, sides: 6, ref: p => { const c = bat((bp[0][1] - p[1]) / (bp[0][1] - bp[11][1])); return nrm([p[0] - c[0], 0.05, p[2] - c[2] - 0.004]); }, prof: t => 1 - 0.38 * sm(0.3, 1, t), lay: 0.2 + 0.25 * k + 0.05 * q, under: 0.9, skin: (t, p) => bskin(t * tE), ex: [0.3 + 0.35 * R(k, q), 0], keep: 1 }); } }
  for (let i = 0; i < 16; i++) { const a = R(i, 31) * 6.283, r = 0.006 + 0.012 * R(i, 32), p0 = bat(tE), L = 0.75 + 0.5 * R(i, 33); strand(M, { pts: [0, 0.3, 0.65, 1].map(t => [p0[0] + Math.cos(a) * r * (0.4 + 1.3 * Math.sin(t * 2.2)), p0[1] - t * 0.125 * L, p0[2] + Math.sin(a) * r * (0.4 + 1.3 * Math.sin(t * 2.2))]), w: 0.011, th: 0.007, ref: [Math.cos(a), 0, Math.sin(a)], prof: leaf(0.7), lay: R(i, 34), skin: t => bskin(tE + t * 0.14), ex: [R(i, 35), 0] }); }
  C.part({ name: 'locks', group: 'hair', occ: false, mesh: () => M.out(sk1('head')), col: (p, n, c, ex) => hairCol(0.55, ex ? ex[0] : 0.5), mat: [0, 0.5, 0, 0] });

  // ───── 衣装
  const TEAL = lin2v([0.018, 0.078, 0.098]), TEAL2 = lin2v([0.030, 0.115, 0.135]), IVORY = lin2v([0.70, 0.62, 0.49]), CORAL = lin2v([0.42, 0.062, 0.036]), BOOT = lin2v([0.085, 0.036, 0.018]), BOOT2 = lin2v([0.15, 0.068, 0.032]), BRASS = lin2v([0.70, 0.43, 0.17]), CREAM = lin2v([0.27, 0.215, 0.165]);
  const TB = ['hips', 'sp1', 'sp2', 'chest'], fold = (x, y, z, a, f, k) => a * Math.sin((y * k[1] + x * k[0] + z * k[2]) * f + 2.2 * S.vnoise(x * 14, y * 14, z * 14));
  // 上着（濃い青緑、ダブルの前合わせ、襟を開く）
  const vneck = (x, y, z) => { const ax = abs(x); const nk = 0.017 - neck(x, y, z); return z > -0.02 ? S.max((y - 1.262) * 0.52 - ax * 0.86, nk) : nk; }; // >0 で開口
  const jacketCover = (x, y, z) => vneck(x, y, z) > 0.006 ? 0 : 0.05; // 肌を隠す範囲
  const armcut = (x, y, z) => { const ax = abs(x); return ax * 0.93 - (y - 1.30) * 0.10 - 0.157; };
  const jk = (x, y, z) => { let f = (y > 1.31 ? smin(torso(x, y, z), neck(x, y, z), 0.045 * sm(1.31, 1.36, y) + 1e-5) : torso(x, y, z)) - 0.0085; const w = S.gauss(y - 1.08, 0.05); f += fold(x, y, z, 0.0016 * w, 130, [0.5, 1, 0.3]) + fold(x, y, z, 0.0009, 70, [1, 0.5, 0.8]) * (1 - w);
    const ov = x + 0.018 + (y - 1.05) * 0.16; if (z > 0.02) f -= 0.0028 * sm(-0.0015, 0.0015, ov) * sm(0.10, 0.09, abs(x)); // 前の重なり
    return f; };
  const jkEdge = (x, y, z) => S.max(vneck(x, y, z), armcut(x, y, z), 1.022 - y);
  const jkD = edgeDist(jkEdge);
  const jacket = (x, y, z) => smax(jk(x, y, z), jkEdge(x, y, z), 0.004);
  C.part({ name: 'jacket', group: 'body', f: jacket, bb: [-0.2, 1.0, -0.13, 0.2, 1.43, 0.15], h: 0.0036, tris: 9000, err: 0.0003, ne: 0.0014, hide: (x, y, z) => torso(x, y, z) < 0.001,
    col: (p, n, cv) => mixc(TEAL, TEAL2, 0.35 + cv * 3), mat: [1, 0.82, 0, 1], trim: (p, n) => { const ax = abs(p[0]), sx = 0.066 + 0.02 * Math.cos((p[1] - 1.25) * 18); return [jkD(p, n), p[2] > 0 ? (p[1] < 1.33 ? ax - sx : 1) : ax - 0.055 - (p[1] - 1.05) * 0.12]; }, bones: [...TB, ['clavL', 0.55], ['clavR', 0.55]], sharp: 5 });
  // 襟（折り返し）
  const lap = new MB(); for (const sx of [1, -1]) sheet(lap, { nu: 6, nv: 14, th: 0.003, flip: sx < 0, f: (u, v) => { const y = S.mix(1.402, 1.262, v), xi = S.max(0.002, (y - 1.262) * 0.52 / 0.86 + 0.002), wd = 0.040 * Math.pow(Math.sin(Math.PI * S.min(1, v * 0.86 + 0.16)), 0.7) + 0.004, x = xi + wd * u; let z = 0.13; for (let i = 0; i < 40; i++) { if (jk(sx * x, y, z) < 0.0035 + 0.006 * Math.sin(u * Math.PI * 0.55)) break; z -= 0.0035; } if (v < 0.25) z = S.mix(z, z - 0.004, 1 - v * 4); return [sx * x, y + 0.012 * u * (1 - v), z]; }, uv: (u, v) => [S.min((1 - u) * 0.04, S.min(v, 1 - v) * 0.12, 0.04), 1], skin: () => bi(['chest', 'sp2'], [0.8, 0.2]) });
  C.part({ name: 'lapel', group: 'body', occ: false, mesh: () => lap.out(), col: (p, n, c, ex) => ex ? TEAL : TEAL2, mat: (p, n, c, ex) => [1, 0.8, 0, ex ? 0 : 1] });
  // 立ち襟とシャツ
  const shirtN = (x, y, z) => { let f = smin(neck(x, y, z), torso(x, y, z), 0.045) - 0.0045; const op = (y - 1.283) * 0.40 - abs(x); return S.max(f, z > 0 ? op : -1, y - (1.452 - sm(0.0, 0.05, z) * 0.018 + 0.006 * Math.sin(x * 60)), 1.30 - y, z > -0.01 ? -1 : -1); };
  C.part({ name: 'shirt', group: 'body', f: shirtN, bb: [-0.15, 1.29, -0.13, 0.15, 1.47, 0.11], h: 0.0034, tris: 2600, err: 0.0003, ne: 0.002, hide: (x, y, z) => jacket(x, y, z) < -0.010 || smin(neck(x, y, z), torso(x, y, z), 0.045) < -0.002, col: (p, n, cv) => mixc(IVORY, mulc(IVORY, 0.8), -cv * 6), mat: [4, 0.85, 0, 0], bones: ['chest', ['neck', 0.8], ['clavL', 0.5], ['clavR', 0.5]], sharp: 5 });
  // 腕：シャツの袖 → 革の籠手
  const { elbow, wrist, a: ua, fa } = K, sho = D.sho, ap = (p, q, t) => [S.mix(p[0], q[0], t), S.mix(p[1], q[1], t), S.mix(p[2], q[2], t)];
  const armT = (x, y, z) => { const px = x - sho[0], py = y - sho[1], pz = z - sho[2], t = px * ua[0] + py * ua[1] + pz * ua[2], qx = x - elbow[0], qy = y - elbow[1], qz = z - elbow[2], t2 = qx * fa[0] + qy * fa[1] + qz * fa[2]; return [t / D.uarm, t2 / D.farm]; };
  const sleeve = (x, y, z) => { const ax = abs(x), sx = x > 0 ? 0 : 5; let f = cone(ax, y, z, sho, ap(sho, elbow, 0.55), 0.0535, 0.050); f = smin(f, cone(ax, y, z, ap(sho, elbow, 0.5), elbow, 0.050, 0.047), 0.02); f = smin(f, cone(ax, y, z, elbow, ap(elbow, wrist, 0.52), 0.047, 0.040), 0.02);
    const [t, t2] = armT(ax, y, z), k = t2 > 0 ? 1 + t2 : t, w = S.vnoise(ax * 22 + sx, y * 22, z * 22); f += 0.0030 * Math.sin(k * 34 + w * 7 + z * 40) * (0.35 + 0.65 * S.gauss(k - 1.02, 0.22)) + 0.0025 * (w - 0.5); return S.max(f, t2 - 0.56); };
  C.part({ name: 'sleeve', group: 'body', f: sleeve, bb: [-0.46, 1.0, -0.09, 0.46, 1.45, 0.11], h: 0.0040, tris: 9000, err: 0.0004, ne: 0.0022, hide: (x, y, z) => abs(x) < 0.10, col: (p, n, cv) => mixc(IVORY, mulc(IVORY, 0.72), -cv * 5), mat: [4, 0.88, 0, 0], bones: (p, c) => c.weights(p, armBones(p[0]), 5) });
  function armBones(x) { const q = x > 0 ? 'L' : 'R'; return ['clav' + q, 'arm0' + q, 'arm1' + q, ['elb' + q, 1.2], 'fore0' + q, 'fore1' + q, ['chest', 0.3]]; }
  const bracer = sx => (x, y, z) => { const ax = x * sx, [, t] = armT(ax, y, z); const r = 0.0375 - 0.011 * cl(t - 0.42, 0, 0.6) / 0.6 + 0.010 * sm(0.52, 0.40, t); const c = ap(elbow, wrist, cl(t, 0.3, 1.1)); const d = Math.hypot(ax - c[0], (y - c[1]) , z - c[2]) - r; const gr = sx < 0 ? 0 : 0.0016 * sm(0.2, 0.0, abs((t * 9) % 1 - 0.5)); return smax(d + gr, S.max(0.40 - t, t - 1.02) * D.farm, 0.003); };
  for (const sx of [1, -1]) C.part({ name: 'bracer' + (sx > 0 ? 'L' : 'R'), group: 'body', f: bracer(sx), bb: sx > 0 ? [0.3, 0.98, -0.06, 0.5, 1.2, 0.12] : [-0.5, 0.98, -0.06, -0.3, 1.2, 0.12], h: 0.0032, tris: 2200, err: 0.0002, ne: 0.0016, col: (p, n, cv) => mixc(BOOT2, BOOT, 0.4 - cv * 5), mat: p => [2, 0.52, 0, 1], trim: p => { const [, t] = armT(p[0] * sx, p[1], p[2]); return [S.min(t - 0.40, 1.02 - t) * D.farm, 1]; }, bones: (p, c) => c.weights(p, ['fore0', 'fore1', ['hand', 0.35]].map(n => Array.isArray(n) ? [n[0] + (sx > 0 ? 'L' : 'R'), n[1]] : n + (sx > 0 ? 'L' : 'R')), 5) });
  // 手：右は手袋、左は素手（指先まで）
  for (const sx of [1, -1]) { const q = sx > 0 ? 'L' : 'R', gl = sx < 0; C.part({ name: 'hand' + q, group: 'body', f: handSDF(K, sx, gl ? 1.06 : 0.96, 0), bb: sx > 0 ? [0.40, 0.86, -0.05, 0.62, 1.08, 0.15] : [-0.62, 0.86, -0.05, -0.40, 1.08, 0.15], h: 0.0021, tris: 4200, err: 0.00018, ne: 0.0012, col: gl ? (p, n, cv) => mixc(BOOT2, BOOT, 0.5 - cv * 4) : (p, n, cv) => mixc(blush, warm, 0.3 - cv * 6), mat: gl ? [2, 0.55, 0, 0] : [0, 0.5, 0, 0], bones: handBones(q), sharp: 6 }); }
  // 左肩の当て（海鳥の翼のように重なる三枚）
  const paul = i => (x, y, z) => { const a = nrm([0.80, -0.55, 0]), c = [sho[0] + 0.004 + i * 0.012, sho[1] + 0.012 - i * 0.034, sho[2]]; const px = x - c[0], py = y - c[1], pz = z - c[2]; const rr = 0.076 - i * 0.003; let f = ell(px, py, pz, rr, rr * 0.92, rr * 1.03); f = S.max(f, -(ell(px, py, pz, rr - 0.0055, rr * 0.92 - 0.0055, rr * 1.03 - 0.0055))); const u = px * 0.62 + py * 0.78; return smax(f, 0.018 - u - 0.35 * abs(pz) * 0.3, 0.003); };
  const pEdge = i => p => { const c = [sho[0] + 0.004 + i * 0.012, sho[1] + 0.012 - i * 0.034, sho[2]]; return (p[0] - c[0]) * 0.62 + (p[1] - c[1]) * 0.78 + 0.105 * abs(p[2] - c[2]) - 0.018; };
  for (let i = 0; i < 3; i++) C.part({ name: 'paul' + i, group: 'body', f: paul(i), bb: [0.09, 1.24, -0.11, 0.27, 1.49, 0.09], h: 0.0030, tris: 1500, err: 0.0002, ne: 0.0012, col: (p, n, cv) => mixc(lin2v([0.035, 0.12, 0.14]), lin2v([0.10, 0.25, 0.27]), cv * 9), mat: [3, 0.34, 0.75, 1], trim: p => [pEdge(i)(p), 1], bones: () => bi(['arm0L', 'clavL'], [[0.35, 0.65], [0.55, 0.45], [0.75, 0.25]][i]) });
  // 腰帯と赤い飾り帯
  const beltB = (o, y0, y1, th) => (x, y, z) => { const yy = y - 0.012 * Math.sin(Math.atan2(x, z) + 0.6); return smax(torso(x, y, z) - th, abs(yy - (y0 + y1) / 2) - (y1 - y0) / 2, o); };
  const sashF = (x, y, z) => { const a = Math.atan2(x, z), yy = y - 0.010 * Math.sin(a + 0.4); let f = torso(x, y, z) - 0.0135 - 0.0025 * Math.sin(yy * 420 + 1.6 * Math.sin(a * 2.0)); f = smax(f, abs(yy - 1.042) - 0.030, 0.008); return smin(f, ell(x - 0.128, y - 1.040, z - 0.040, 0.020, 0.022, 0.020), 0.008); };
  C.part({ name: 'sash', group: 'body', f: sashF, bb: [-0.17, 0.99, -0.12, 0.17, 1.09, 0.12], h: 0.0032, tris: 3200, err: 0.0003, ne: 0.0014, hide: (x, y, z) => torso(x, y, z) < 0.003, col: (p, n, cv) => mixc(CORAL, mulc(CORAL, 0.62), -cv * 7), mat: [1, 0.7, 0, 0], bones: ['hips', 'sp1'], sharp: 5 });
  C.part({ name: 'belt', group: 'body', f: beltB(0.002, 0.985, 1.008, 0.019), bb: [-0.19, 0.95, -0.14, 0.19, 1.04, 0.13], h: 0.0030, tris: 2200, err: 0.0002, ne: 0.0012, hide: (x, y, z) => torso(x, y, z) < 0.006, col: (p, n, cv) => mixc(BOOT2, BOOT, 0.3 - cv * 5), mat: [2, 0.45, 0, 0], bones: 'hips' });
  const buck = (x, y, z) => { const py = y - 1.004, px = x + 0.01, pz = z - 0.107; return S.max(box(px, py, pz, 0.021, 0.018, 0.005, 0.003), -box(px, py, pz, 0.013, 0.0105, 0.02, 0.002)); };
  C.part({ name: 'buckle', group: 'body', f: buck, bb: [-0.04, 0.975, 0.09, 0.02, 1.03, 0.12], h: 0.0016, tris: 500, err: 0.0001, col: BRASS, mat: [3, 0.28, 1, 0], bones: 'hips' });
  // 外套の裾
  const cw = new MB(); const chB = q => [0, 1, 2, 3, 4].map(i => q + i);
  for (const [q, sx] of [['L', 1], ['R', -1]]) {
    const Pa = spline(tl[q][0], 8), Pb = spline(tl[q][1], 8), at = (P, t) => { const x = cl(t, 0, 1) * (P.length - 1), i = S.min(P.length - 2, x | 0), f = x - i; return [0, 1, 2].map(k => S.mix(P[i][k], P[i + 1][k], f)); };
    sheet(cw, { nu: 12, nv: 20, th: 0.0035, flip: sx > 0, f: (u, v) => { const uu = u * 1.12 - 0.06, a = at(Pa, v), b = at(Pb, v), m = Math.sin(cl(uu, 0, 1) * Math.PI), bul = 0.030 + 0.030 * v, p = [0, 1, 2].map(k => S.mix(a[k], b[k], uu)); const nx = sx * Math.sin(0.12 + uu * 1.3), nz = -Math.cos(0.12 + uu * 1.3); const wv = 0.012 * v * Math.sin(u * 15 + (q === 'L' ? 0 : 1)); const cutp = v * 0.10 * Math.pow(u, 1.5); return [p[0] + nx * (m * bul + wv), p[1] + cutp - 0.02 * v * Math.sin(u * Math.PI), p[2] + nz * (m * bul + wv)]; },
      uv: (u, v) => [S.min(u * 0.22, (1 - u) * 0.22, (1 - v) * 0.56), 1], skin: (u, v) => { const [n, w] = along(chB('ta' + q), v * 5), [n2, w2] = along(chB('tb' + q), v * 5), top = 1 - sm(0.0, 0.10, v), k = sm(0.1, 0.9, u); const L = [...n.map((x, i) => [x, w[i] * (1 - k) * (1 - top)]), ...n2.map((x, i) => [x, w2[i] * k * (1 - top)]), ['hips', top]].sort((a, b) => b[1] - a[1]).slice(0, 4), t = L.reduce((a, b) => a + b[1], 0); return bi(L.map(l => l[0]), L.map(l => l[1] / t)); } });
    // 前の短い垂れ：腿に沿って動く
    sheet(cw, { nu: 8, nv: 8, th: 0.0035, flip: sx > 0, f: (u, v) => { const a = Math.PI - (1.50 + u * 1.32), r = 0.128 + v * 0.052 + 0.004 * Math.sin(u * 9), y = 1.035 - v * (0.30 - 0.12 * Math.pow(u, 1.5)); return [sx * Math.sin(a) * r * 1.20, y, Math.cos(a) * r * 0.90 + 0.004]; }, uv: (u, v) => [S.min(u * 0.18, (1 - u) * 0.18, (1 - v) * 0.2), 1], skin: (u, v) => { const k = 0.62 * sm(0.15, 1, v); return bi(['hips', 'leg0' + q], [1 - k, k]); } });
  }
  C.part({ name: 'tails', group: 'body', occ: false, mesh: () => cw.out(), col: (p, n, c, ex) => ex ? CORAL : mixc(TEAL, TEAL2, 0.4), mat: (p, n, c, ex) => [1, ex ? 0.62 : 0.82, 0, ex ? 0 : 1] });
  // 帯の端
  const sb = new MB(); for (const [nm, x, z, len, dx, w] of [['ssA', 0.135, 0.045, 0.50, 0.006, 0.052], ['ssB', 0.142, 0.012, 0.36, 0.008, 0.044]]) sheet(sb, { nu: 4, nv: 16, th: 0.003, flip: true, f: (u, v) => { const t = v * 4, ww = w * (0.45 + 0.6 * sm(0, 0.5, v)); return [x + dx * t + 0.012 * Math.sin(u * 5 + v * 3) * v, 1.03 - v * len - (abs(u - 0.5) * -0.05 * sm(0.8, 1, v)), z + 0.012 * t + (u - 0.5) * ww]; }, uv: (u, v) => [1, 1], skin: (u, v) => { const [n, k] = along([0, 1, 2, 3].map(i => nm + i), v * 4), h = 1 - sm(0, 0.12, v); return bi([...n, 'hips'], [...k.map(q => q * (1 - h)), h]); } });
  C.part({ name: 'sashEnd', group: 'body', occ: false, mesh: () => sb.out(), col: (p, n, c, ex) => ex ? mulc(CORAL, 0.8) : CORAL, mat: [1, 0.68, 0, 0] });
  // 脚：細身のズボン → 腿までの長靴
  const { hip, knee, ankle, toe } = D;
  const legT = (x, y, z) => { let f = cone(x, y, z, [hip[0] - 0.002, hip[1] + 0.005, hip[2] - 0.006], [knee[0], knee[1] + 0.02, knee[2] - 0.006], 0.084, 0.050); f = smin(f, ell(x - hip[0] - 0.012, y - 0.83, z - 0.012, 0.070, 0.13, 0.076), 0.03); return f; };
  const shinT = (x, y, z) => { let f = cone(x, y, z, knee, ankle, 0.047, 0.034); f = smin(f, ell(x - 0.099, y - 0.395, z + 0.026, 0.043, 0.105, 0.043), 0.03); f = smin(f, ell(x - knee[0], y - knee[1] - 0.004, z - knee[2] - 0.016, 0.037, 0.045, 0.034), 0.02); return f; };
  const trF = (x, y, z) => { const ax = abs(x); let f = legT(ax, y, z); f = smin(f, torso(x, y, z), 0.035) - 0.003; f += fold(ax, y, z, 0.0016 * S.gauss(y - 0.87, 0.05), 120, [1.2, 1, 0]); return S.max(f, y - 1.02, 0.66 - y); };
  C.part({ name: 'trousers', group: 'body', f: trF, bb: [-0.2, 0.64, -0.14, 0.2, 1.04, 0.12], h: 0.0042, tris: 6500, err: 0.0004, ne: 0.002, col: (p, n, cv) => mixc(CREAM, mulc(CREAM, 0.7), -cv * 6), mat: [4, 0.8, 0, 0], trim: p => [1, p[2] + 0.004], bones: (p, c) => c.weights(p, ['hips', ...(p[0] > 0 ? ['leg0L', 'leg1L', 'kneL'] : ['leg0R', 'leg1R', 'kneR'])], 5) });
  const bootTop = (x, y, z) => 0.742 - 0.045 * sm(-0.02, 0.07, z) * -1 - 0.0; const footF = (x, y, z) => { let f = cone(x, y, z, [ankle[0], 0.075, -0.030], [ankle[0], 0.05, -0.034], 0.034, 0.036); f = smin(f, cone(x, y, z, [ankle[0] + 0.001, 0.068, -0.008], [toe[0], 0.036, 0.085], 0.036, 0.030), 0.03); f = smin(f, ell(x - toe[0] - 0.001, y - 0.030, z - 0.118, 0.037, 0.026, 0.055), 0.025); return smax(f, 0.024 - y - 0.02 * sm(-0.06, -0.0, -abs(z - 0.02) - 0.0) * 0, 0.006); };
  const cuff = (x, y, z) => { const b = 0.762 + 0.022 * sm(-0.06, 0.08, z); const f = legT(x, y, z) - 0.013 - 0.006 * sm(b - 0.075, b, y); return smax(f, abs(y - (b - 0.034)) - 0.034, 0.004); };
  const bootF = (x, y, z) => { const ax = abs(x); let f = smin(legT(ax, y, z) - 0.0065, shinT(ax, y, z) - 0.0055, 0.02); f = smin(f, footF(ax, y, z), 0.02); const wr = S.gauss(y - 0.13, 0.035) * 0.0035 + S.gauss(y - 0.545, 0.03) * 0.002; f += wr * Math.sin(y * 260 + 2 * Math.sin(Math.atan2(ax - 0.1, z) * 1.0)); return S.max(f, y - 0.752); };
  C.part({ name: 'boots', group: 'body', f: (x, y, z) => bootF(x, y, z), bb: [-0.19, 0.0, -0.12, 0.19, 0.79, 0.20], h: 0.0042, tris: 11000, err: 0.0003, ne: 0.002, hide: (x, y, z) => y > 0.745, col: (p, n, cv) => mixc(BOOT, BOOT2, 0.3 + cv * 7 + 0.4 * sm(0.3, 0.05, p[1])), mat: [2, 0.46, 0, 0], trim: p => [1, p[1] < 0.09 ? 1 : p[2] - 0.012 + (abs(p[0]) < 0.095 ? 0.5 : 0)], bones: (p, c) => { const q = p[0] > 0 ? 'L' : 'R'; return c.weights(p, ['leg0' + q, 'leg1' + q, ['kne' + q, 1.2], 'shin' + q, 'foot' + q, 'toe' + q], 6); } });
  C.part({ name: 'cuff', group: 'body', f: (x, y, z) => cuff(abs(x), y, z), bb: [-0.21, 0.68, -0.12, 0.21, 0.82, 0.13], h: 0.0034, tris: 2600, err: 0.0002, ne: 0.0014, hide: (x, y, z) => legT(abs(x), y, z) < 0.004, col: (p, n, cv) => mixc(BOOT2, BOOT, 0.2 - cv * 5), mat: [2, 0.5, 0, 1], trim: p => { const b = 0.762 + 0.022 * sm(-0.06, 0.08, p[2]); return [S.min(b - p[1], p[1] - b + 0.068), 1]; }, bones: (p, c) => c.weights(p, p[0] > 0 ? ['leg0L', 'leg1L'] : ['leg0R', 'leg1R'], 5) });
  const soleF = (x, y, z) => { const ax = abs(x); const o = footF(ax, S.max(y, 0.032), z) - 0.004; let f = S.max(o, abs(y - 0.019) - 0.0065); const hl = S.max(o + 0.002, abs(y - 0.012) - 0.0125, z + 0.018); return S.min(f, hl); };
  C.part({ name: 'sole', group: 'body', f: soleF, bb: [-0.17, -0.005, -0.10, 0.17, 0.04, 0.19], h: 0.0036, tris: 1800, err: 0.0002, ne: 0.0014, col: lin2v([0.02, 0.012, 0.009]), mat: [2, 0.7, 0, 0], bones: (p, c) => c.weights(p, p[0] > 0 ? ['footL', 'toeL'] : ['footR', 'toeR'], 5) });
  const kneeP = (x, y, z) => { const ax = abs(x), px = ax - knee[0], py = y - knee[1] - 0.004, pz = z - knee[2] - 0.012; let f = ell(px, py, pz, 0.049, 0.062 - 0.10 * abs(px), 0.052); f = S.max(f, -(ell(px, py, pz, 0.044, 0.057, 0.0465)), 0.012 - pz); return f - 0.0012 + 0.0022 * S.gauss(px, 0.004) * -1; };
  C.part({ name: 'kneeplate', group: 'body', f: kneeP, bb: [-0.16, 0.42, 0.03, 0.16, 0.57, 0.10], h: 0.0028, tris: 1600, err: 0.0002, ne: 0.0012, col: (p, n, cv) => mixc(mulc(BRASS, 0.8), BRASS, 0.5 + cv * 8), mat: [3, 0.34, 1, 0], bones: (p) => sk1(p[0] > 0 ? 'kneL' : 'kneR') });
  // 小物：ボタン、白紙の名札、胸の紐
  const sm2 = new MB(); const btn = (x, y) => { let z = 0.16; for (let i = 0; i < 200; i++) { if (jacket(x, y, z) < 0.0) break; z -= 0.0008; } const e = 0.002, n = nrm([jacket(x + e, y, z) - jacket(x - e, y, z), jacket(x, y + e, z) - jacket(x, y - e, z), jacket(x, y, z + e) - jacket(x, y, z - e)]), X = nrm(crs([0, 1, 0], n)), Y = crs(n, X); const w = C.weights([x, y, z], TB, 5); lathe(sm2, [[0, 0.0046], [0.004, 0.0040], [0.0068, 0.0018], [0.0076, -0.001]], { seg: 12, map: p => [0, 1, 2].map(q => [x, y, z][q] + X[q] * p[0] + n[q] * p[1] + Y[q] * p[2]), mapN: p => [0, 1, 2].map(q => X[q] * p[0] + n[q] * p[1] + Y[q] * p[2]), skin: w }); };
  for (const y of [1.095, 1.145, 1.195, 1.24]) { btn(-0.048 - (y - 1.09) * 0.10, y); btn(0.040 - (y - 1.09) * 0.02, y); }
  const cord = [[-0.044, 1.425, 0.0], [-0.036, 1.40, 0.02], [-0.024, 1.365, 0.05], [-0.010, 1.338, 0.068], [0, 1.328, 0.079], [0.010, 1.338, 0.068], [0.024, 1.365, 0.05], [0.036, 1.40, 0.02], [0.044, 1.425, 0.0]].map(p => { let z = 0.12; for (let i = 0; i < 300; i++) { if (S.min(skinF(p[0], p[1], z), shirtN(p[0], p[1], z)) < 0.0024) break; z -= 0.0005; } return [p[0], p[1], z]; });
  strand(sm2, { pts: cord, w: 0.0026, th: 0.0026, sides: 6, ref: [0, 0, 1], under: 1, skin: () => bi(['chest', 'neck'], [0.8, 0.2]), ex: 1 });
  C.part({ name: 'bits', group: 'body', occ: false, mesh: () => sm2.out(sk1('chest')), col: (p, n, c, ex) => ex ? BOOT : BRASS, mat: (p, n, c, ex) => ex ? [2, 0.6, 0, 0] : [3, 0.26, 1, 0] });
  const zAt = y => { let z = 0.14; for (let i = 0; i < 400; i++) { if (S.min(skinF(0, y, z), jacket(0, y, z)) < 0) break; z -= 0.0004; } return z; }, tz0 = zAt(1.326), tz1 = zAt(1.292);
  const tagF = (x, y, z) => { const c = cord[4], py = y - c[1] + 0.021, pz = z - (tz0 + (tz1 - tz0) * (1.326 - y) / 0.034) - 0.0026; return S.max(box(x, py, pz, 0.0125, 0.019, 0.0015, 0.0015), -(Math.hypot(x, py - 0.0145) - 0.0026)); };
  C.part({ name: 'nametag', group: 'body', f: tagF, bb: [-0.02, 1.27, 0.05, 0.02, 1.34, 0.13], h: 0.0011, tris: 420, err: 0.00008, col: (p, n, cv) => mixc(mulc(BRASS, 0.75), BRASS, 0.5 + cv * 6), mat: [3, 0.3, 1, 0], bones: 'chest' });
  // 編み目の留め具と灯色の紐
  const bt = new MB(); const ring = (t, r, h, n = 3) => { const c = bat(t), w = bskin(t); for (let k = 0; k < n; k++) lathe(bt, [[r, -h], [r + 0.003, -h * 0.4], [r + 0.003, h * 0.4], [r, h]], { seg: 14, map: p => [c[0] + p[0], c[1] + p[1] - k * h * 2.05, c[2] + p[2]], skin: w, ex: k }); };
  ring(tE - 0.005, 0.0125, 0.0042, 3); { const c = bat(0.07), w = sk1('head'); for (let k = 0; k < 4; k++) lathe(bt, [[0.0215, -0.0035], [0.0245, 0], [0.0215, 0.0035]], { seg: 16, map: p => { const a = 0.42; return [c[0] + p[0], c[1] + 0.012 + p[1] * Math.cos(a) - p[2] * Math.sin(a) - k * 0.0065 * Math.cos(a) , c[2] + p[1] * Math.sin(a) + p[2] * Math.cos(a) + 0.004 - k * 0.0065 * Math.sin(a) ]; }, skin: w, ex: 1 }); }
  C.part({ name: 'ties', group: 'body', occ: false, mesh: () => bt.out(), col: (p, n, c, ex) => ex === 1 ? CORAL : BRASS, mat: (p, n, c, ex) => ex === 1 ? [1, 0.6, 0, 0] : [3, 0.3, 1, 0] });

  // ───── 剣：細身の曲刀。鍔は灯籠の骨組み
  const w0 = [1.5, 1.0, 0], W = p => [p[0] + w0[0], p[1] + w0[1], p[2] + w0[2]], wp = new MB(), BLN = 0.80, back = t => -0.030 * t * t;
  const rings = []; for (let i = 0; i <= 46; i++) { const t = i / 46, y = 0.05 + t * BLN, tp = sm(1, 0.86, t), w = S.mix(0.0305, 0.0235, t) * (0.08 + 0.92 * Math.pow(tp, 0.7)), th = 0.0062 * (1 - 0.45 * t) * (0.35 + 0.65 * tp), z0 = back(t) - (1 - tp) * 0.004, e = z0 + w * 0.62, b = z0 - w * 0.38, m = S.mix(b, e, 0.36), g = S.mix(b, e, 0.24); rings.push([[0, y, e], [th * 0.5, y, m], [th * 0.42, y, g], [th * 0.5, y, b + 0.0015], [-th * 0.5, y, b + 0.0015], [-th * 0.42, y, g], [-th * 0.5, y, m]].map(W)); }
  facet(wp, rings, { caps: true, skin: sk1('wpn'), tag: (j, i) => (j === 1 || j === 2 || j === 4 || j === 5) && i > 2 && i < 40 ? (j === 1 || j === 5 ? 1 : 2) : 0 });
  C.part({ name: 'blade', group: 'weapon', occ: false, ao: false, mesh: () => wp.out(), col: (p, n, c, ex) => ex === 1 ? lin2v([0.40, 0.25, 0.14]) : ex === 2 ? lin2v([0.22, 0.25, 0.30]) : lin2v([0.40, 0.44, 0.50]), mat: (p, n, c, ex) => ex === 1 ? [5, 0.4, 1, 0] : [3, ex === 2 ? 0.34 : 0.27, 1, 0] });
  const hilt = new MB(), G = (o) => ({ ...o, skin: sk1('wpn') });
  lathe(hilt, [[0.0001, -0.092], [0.010, -0.090], [0.0155, -0.082], [0.014, -0.074], [0.0105, -0.070]], G({ seg: 18, smooth: 3, map: W, ex: 1 })); lathe(hilt, [[0.0118, -0.071], [0.0135, -0.03], [0.0128, 0.02], [0.0115, 0.044]], G({ seg: 14, smooth: 4, map: p => W([p[0] * 0.82, p[1], p[2] * 1.12]), ex: 2 }));
  lathe(hilt, [[0.012, 0.040], [0.026, 0.043], [0.0335, 0.048], [0.026, 0.053], [0.010, 0.056]], G({ seg: 22, smooth: 2, map: p => W([p[0] * 0.85, p[1], p[2] * 1.12]), ex: 1 }));
  for (const x of [-0.010, 0.010]) strand(hilt, G({ pts: [[x * 1.2, 0.047, 0.036], [x * 2.0, 0.020, 0.056], [x * 2.0, -0.030, 0.054], [x * 0.9, -0.070, 0.030], [0, -0.082, 0.012]].map(W), w: 0.0062, th: 0.0048, sides: 8, ref: [0, 0, 1], under: 1, ex: 1, sub: 6, cap: 1, skin: () => sk1('wpn') }));
  for (const y of [0.018, -0.028]) strand(hilt, G({ pts: [[-0.020, y, 0.0555], [0, y, 0.060], [0.020, y, 0.0555]].map(W), w: 0.005, th: 0.004, sides: 6, ref: [0, 0, 1], under: 1, ex: 1, sub: 4, skin: () => sk1('wpn') }));
  C.part({ name: 'hilt', group: 'weapon', occ: false, mesh: () => hilt.out(), col: (p, n, c, ex) => ex === 1 ? BRASS : CORAL, mat: (p, n, c, ex) => ex === 1 ? [3, 0.28, 1, 0] : [2, 0.6, 0, 0] });
  // 遮蔽の計算に髪の塊を加える
  C.occluder(tube([[0, 1.60, -0.13, 0.03], [0, 1.45, -0.187, 0.024], [0, 0.9, -0.18, 0.018]]), [-0.05, 0.85, -0.22, 0.05, 1.65, -0.08]);
  const face = faceInfo(H, brow, lips, SKIN);
  return { C, H, extra: { face, eye: { R: E.R * s }, headO: O, headS: s, chains: ch, hairTip: [1.0, 0.36, 0.055], tipY: 1.0, weapon: { base: 0.06, tip: 0.05 + BLN } } };
}
