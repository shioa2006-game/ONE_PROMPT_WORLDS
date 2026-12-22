// キャラクター1体分の部品を集めて、頂点属性・AO・ウェイトを付けて書き出す
import { meshSDF, simplify, grad, lodIndex } from './mesher.mjs';
import { deflateRawSync } from 'node:zlib';

export const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const mixc = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const mulc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

export class Char {
  constructor(name, bones) { // bones: [{n,p(親名),r:[x,y,z] 静止位置, t:[x,y,z] 骨の先端（省略時は点）, rad}]
    this.name = name; this.bones = bones; this.bi = Object.fromEntries(bones.map((b, i) => [b.n, i])); this.parts = []; this.occ = []; this.log = [];
  }
  // 距離関数の部品
  part(o) { this.parts.push(o); if (o.occ !== false && o.f) this.occ.push({ f: o.f, bb: o.bb, soft: o.occ ?? 1 }); return this; }
  occluder(f, bb) { this.occ.push({ f, bb, soft: 1 }); }
  field(x, y, z, reach) { let d = 1e9; for (const o of this.occ) { const b = o.bb; if (x < b[0] - reach || x > b[3] + reach || y < b[1] - reach || y > b[4] + reach || z < b[2] - reach || z > b[5] + reach) continue; const v = o.f(x, y, z); if (v < d) d = v; } return d; }
  ao(p, n) {
    let s = 0, w = 0.5; const H = [0.006, 0.014, 0.03, 0.06, 0.11];
    for (const h of H) { const d = this.field(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h, h); s += w * Math.max(0, Math.min(1, (h - Math.max(d, -h * 0.2)) / h)); w *= 0.78; }
    const a = 1 - s * 0.62; return a < 0.12 ? 0.12 : a;
  }
  weights(p, names, sharp = 5) { // 骨の線分までの距離から4本を選ぶ
    if (typeof names === 'string') return [[this.bi[names]], [1]];
    const W = [];
    for (const nm of names) {
      const [n, bias] = Array.isArray(nm) ? nm : [nm, 1]; const b = this.bones[this.bi[n]]; if (!b) throw new Error('bone ' + n);
      const a = b.r, t = b.t || b.r; let bx = t[0] - a[0], by = t[1] - a[1], bz = t[2] - a[2]; const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
      const L = bx * bx + by * by + bz * bz; let u = L > 1e-9 ? (px * bx + py * by + pz * bz) / L : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
      const d = Math.hypot(px - bx * u, py - by * u, pz - bz * u) / (b.rad || 0.05);
      W.push([this.bi[n], bias / Math.pow(d + 0.12, sharp)]);
    }
    W.sort((a, b) => b[1] - a[1]); const w4 = W.slice(0, 4), s = w4.reduce((a, b) => a + b[1], 0);
    return [w4.map(a => a[0]), w4.map(a => a[1] / s)];
  }
  build(only) {
    const G = {};
    for (const o of this.parts) {
      if (only && !only.test(o.name)) continue;
      const t0 = Date.now(); let m;
      if (o.mesh) m = o.mesh(this); // 直接メッシュ {pos, idx, nrm?, uv?...}
      else {
        m = meshSDF(o.f, o.bb, o.h, { relax: o.relax, margin: o.margin, hide: o.hide });
        const raw = m.idx.length / 3; m = simplify(m, o.tris ?? 1e9, o.err ?? 0.0003, o.f, o.h); m.raw = raw;
      }
      const n = m.pos.length / 3, g = G[o.group] ??= []; const A = { name: o.name, n, idx: m.idx, pos: m.pos, nrm: m.nrm || new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), trim: new Float32Array(n * 2), si: new Uint8Array(n * 4), sw: new Float32Array(n * 4), tan: m.tan || (o.tan ? new Float32Array(n * 4) : undefined), morph: {} };
      if (o.morphs) for (const k in o.morphs) A.morph[k] = new Float32Array(n * 3);
      const e = o.ne ?? (o.h || 0.002) * 0.6;
      for (let a = 0; a < n; a++) {
        const p = [m.pos[a * 3], m.pos[a * 3 + 1], m.pos[a * 3 + 2]]; let nn;
        if (m.nrm) nn = [m.nrm[a * 3], m.nrm[a * 3 + 1], m.nrm[a * 3 + 2]];
        else { const q = grad(o.f, p[0], p[1], p[2], e), l = Math.hypot(...q) || 1; nn = [q[0] / l, q[1] / l, q[2] / l]; A.nrm.set(nn, a * 3); }
        // 曲率（縁の摩耗・溝の汚れ用）: 外側の平均距離との差
        let cv = 0; if (o.f && o.curv !== 0) { const c = o.curv || 0.006; const [tx, ty, tz] = Math.abs(nn[1]) < 0.9 ? norm3(-nn[2], 0, nn[0]) : [1, 0, 0]; const bx = nn[1] * tz - nn[2] * ty, by = nn[2] * tx - nn[0] * tz, bz = nn[0] * ty - nn[1] * tx; cv = (o.f(p[0] + tx * c, p[1] + ty * c, p[2] + tz * c) + o.f(p[0] - tx * c, p[1] - ty * c, p[2] - tz * c) + o.f(p[0] + bx * c, p[1] + by * c, p[2] + bz * c) + o.f(p[0] - bx * c, p[1] - by * c, p[2] - bz * c)) / (4 * c); }
        const ex = m.extra ? m.extra(a) : null, col = o.col ? (typeof o.col === 'function' ? o.col(p, nn, cv, ex) : o.col) : [0.5, 0.5, 0.5];
        const ao = o.ao === false ? 1 : this.ao(p, nn) * (m.aoMul ? m.aoMul[a] : 1);
        A.col.set([col[0], col[1], col[2], ao], a * 4);
        const mt = typeof o.mat === 'function' ? o.mat(p, nn, cv, ex) : o.mat; A.mat.set([mt[0] / 255, mt[1], mt[2], mt[3] ?? 0], a * 4);
        if (o.trim) A.trim.set(o.trim(p, nn, ex), a * 2); else if (m.uv) A.trim.set([m.uv[a * 2], m.uv[a * 2 + 1]], a * 2); else A.trim.set([1, 1], a * 2);
        const [bi, bw] = m.skin ? m.skin(a) : (typeof o.bones === 'function' ? o.bones(p, this) : this.weights(p, o.bones, o.sharp)); for (let q = 0; q < bi.length; q++) { A.si[a * 4 + q] = bi[q]; A.sw[a * 4 + q] = bw[q]; }
        if (o.tan) A.tan.set(o.tan(p, nn), a * 4);
        for (const k in A.morph) A.morph[k].set(o.morphs[k](p, a), a * 3);
      }
      g.push(A); this.log.push(`${this.name}/${o.name}: v${n} t${m.idx.length / 3}${m.raw ? ' raw' + m.raw : ''} ${Date.now() - t0}ms`);
    }
    return G;
  }
  // 結合して量子化
  pack(G, extra = {}) {
    const bufs = []; let off = 0; const push = ta => { const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength), pad = (4 - (b.length % 4)) % 4, o = off; bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; return o; };
    const meshes = {};
    for (const g in G) {
      const L = G[g], n = L.reduce((a, b) => a + b.n, 0), ni = L.reduce((a, b) => a + b.idx.length, 0);
      const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const A of L) for (let i = 0; i < A.n; i++) for (let c = 0; c < 3; c++) { bb[c] = Math.min(bb[c], A.pos[i * 3 + c]); bb[c + 3] = Math.max(bb[c + 3], A.pos[i * 3 + c]); }
      const P = new Uint16Array(n * 3), N = new Int16Array(n * 3), C = new Uint8Array(n * 4), M = new Uint8Array(n * 4), T = new Int16Array(n * 2), SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4), I = new Uint32Array(ni);
      const hasTan = L.some(a => a.tan), TN = hasTan ? new Int8Array(n * 4) : null, mk = [...new Set(L.flatMap(a => Object.keys(a.morph)))], MO = {}; for (const k of mk) MO[k] = { d: new Int16Array(n * 3), s: 0 };
      for (const k of mk) for (const A of L) if (A.morph[k]) for (const v of A.morph[k]) MO[k].s = Math.max(MO[k].s, Math.abs(v)); 
      let vo = 0, io = 0; const ranges = {};
      for (const A of L) {
        ranges[A.name] = [io, A.idx.length];
        for (let i = 0; i < A.n; i++) {
          const o = vo + i;
          for (let c = 0; c < 3; c++) { P[o * 3 + c] = Math.round((A.pos[i * 3 + c] - bb[c]) / ((bb[c + 3] - bb[c]) || 1) * 65535); N[o * 3 + c] = Math.round(Math.max(-1, Math.min(1, A.nrm[i * 3 + c])) * 32767); }
          for (let c = 0; c < 4; c++) { C[o * 4 + c] = Math.round(Math.max(0, Math.min(1, A.col[i * 4 + c])) * 255); M[o * 4 + c] = Math.round(Math.max(0, Math.min(1, A.mat[i * 4 + c])) * 255); SI[o * 4 + c] = A.si[i * 4 + c]; if (hasTan && A.tan) TN[o * 4 + c] = Math.round((A.tan[i * 4 + c] || 0) * 127); }
          for (let c = 0; c < 2; c++) T[o * 2 + c] = Math.max(-32767, Math.min(32767, Math.round(A.trim[i * 2 + c] * 20000))); // 0.05mm 単位（m入力）
          let s = 0; const w = []; for (let c = 0; c < 4; c++) { w[c] = Math.round(A.sw[i * 4 + c] * 255); s += w[c]; } w[0] += 255 - s; for (let c = 0; c < 4; c++) SW[o * 4 + c] = w[c];
          for (const k of mk) if (A.morph[k]) for (let c = 0; c < 3; c++) MO[k].d[o * 3 + c] = MO[k].s ? Math.round(A.morph[k][i * 3 + c] / MO[k].s * 32767) : 0;
        }
        for (let i = 0; i < A.idx.length; i++) I[io + i] = A.idx[i] + vo;
        vo += A.n; io += A.idx.length;
      }
      const idx = n < 65536 ? new Uint16Array(I) : I; const lod = []; if (g !== 'eyes') { let o = 0; for (const A of L) { const q = lodIndex(A.idx, A.pos.slice ? A.pos.slice(0, A.n * 3) : A.pos, 0.24, 0.03); for (const v of q) lod.push(v + o); o += A.n; } }
      meshes[g] = { n, ni, bb, i32: n >= 65536, pos: push(P), nrm: push(N), col: push(C), mat: push(M), trim: push(T), si: push(SI), sw: push(SW), idx: push(idx), ranges, morph: {} };
      if (lod.length) { meshes[g].lod = push(n < 65536 ? new Uint16Array(lod) : new Uint32Array(lod)); meshes[g].nl = lod.length; }
      if (hasTan) meshes[g].tan = push(TN);
      for (const k of mk) meshes[g].morph[k] = { o: push(MO[k].d), s: MO[k].s };
    }
    const raw = Buffer.concat(bufs), z = deflateRawSync(raw, { level: 9 });
    return { json: { name: this.name, bones: this.bones.map(b => ({ n: b.n, p: b.p ? this.bi[b.p] : -1, r: b.r })), meshes, len: raw.length, ...extra }, b64: z.toString('base64'), size: z.length };
  }
}
// 縁飾り用：切り口 cut(p)=0 から面に沿って測った距離
export const edgeDist = cut => (p, n) => { const e = 0.001, c = -cut(...p); const g = norm3(cut(p[0] + e, p[1], p[2]) - cut(p[0] - e, p[1], p[2]), cut(p[0], p[1] + e, p[2]) - cut(p[0], p[1] - e, p[2]), cut(p[0], p[1], p[2] + e) - cut(p[0], p[1], p[2] - e)); const d = g[0] * n[0] + g[1] * n[1] + g[2] * n[2]; return c / Math.max(0.12, Math.sqrt(Math.max(0, 1 - d * d))); };
const norm3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
