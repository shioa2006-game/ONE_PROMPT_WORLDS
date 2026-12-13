#!/usr/bin/env node
/* 万国布武 — 1582 —　世界設計図の地理データと領土を作る（Phase 0.5 の設計用。本番ゲームとは別物）
 *
 *   node tools/build.cjs            … data/geo.js、data/territory.js、data/relief.png を作り直す
 *   node tools/build.cjs --no-geo   … 海岸線と陰影は作り直さず、領土だけ作り直す（基準点の調整用）
 *
 * 入力（tools/raw/。リポジトリには含めない。入手方法は SOURCES.md）
 *   ne_50m_land.geojson / ne_50m_lakes.geojson / ne_50m_rivers_lake_centerlines.geojson … Natural Earth
 *   etopo_eurasia.csv（初回のみ。読み込んだら etopo_eurasia_i16.bin に変換して以後はそれを使う）… ETOPO1
 *
 * 領土の作り方
 *   1. 0.1 度の格子に陸・湖を焼き込む。
 *   2. 区画ごとの基準点（data/world_map.js）から、地形を考慮した距離（山は遠く、海はさらに遠い）で
 *      陸の全格子を最も近い区画に割り当てる。
 *   3. 格子の境界をたどって区画どうしの境界線（弧）を取り出し、なめらかにする。
 *      弧は両側の区画で共有するので、塗りと線にすき間ができない。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const RAW = process.env.WD_RAW || path.join(__dirname, 'raw');
const OUT = path.join(ROOT, 'data');
const W = require(path.join(OUT, 'world.js'));
require(path.join(OUT, 'world_map.js'));
require(path.join(OUT, 'derive.js'));
const ARGS = new Set(process.argv.slice(2));
const research = ARGS.has('--research');
if (research) require(path.join(OUT, 'research.js'));
const target = research ? 'territory_1582.js' : 'territory.js';

const { lon0: LON0, lon1: LON1, lat0: LAT0, lat1: LAT1 } = W.meta.window;
const RES = 0.1;
const GW = Math.round((LON1 - LON0) / RES);
const GH = Math.round((LAT1 - LAT0) / RES);
const N = GW * GH;
const MARGIN = 1.0; // 海岸線は窓より少し広く切り出す（切り口を画面の外に出すため）

// 領土の割り当てに使う重み（設計用の調整値）
const PRM = {
  relK: 1.0, relDiv: 300, relMax: 4, // 起伏（周囲 3×3 の標高差 m）による割り増し
  highFrom: 3000, highDiv: 1000, //    高地による割り増し
  sea: 3.0, embark: 6, //              海・湖を渡る重みと、乗り出すときの固定の重み
  fringe: 15, //                       海岸から沖へ色を広げる幅（格子数）。小島を塗るため
  tol: 0.16, //                        境界線の間引き（格子単位）
};

const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const q = (v) => Math.round(v * 100);

// ───────── 幾何の小道具 ─────────
function clipRing(ring, x0, y0, x1, y1) {
  let pts = ring;
  const tests = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ];
  for (const [inside, cut] of tests) {
    const out = [];
    const n = pts.length;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[(k + 1) % n];
      const ia = inside(a), ib = inside(b);
      if (ia) out.push(a);
      if (ia !== ib) out.push(cut(a, b));
    }
    pts = out;
    if (!pts.length) break;
  }
  return pts;
}

function loadPolygons(file, keep) {
  const gj = JSON.parse(fs.readFileSync(path.join(RAW, file), 'utf8'));
  const x0 = LON0 - MARGIN, x1 = LON1 + MARGIN, y0 = LAT0 - MARGIN, y1 = LAT1 + MARGIN;
  const polys = [];
  for (const f of gj.features) {
    const g = f.geometry;
    if (!g || (keep && !keep(f.properties))) continue;
    const list = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of list) {
      const rings = [];
      for (let ring of poly) {
        ring = ring.slice();
        const a = ring[0], z = ring[ring.length - 1];
        if (a[0] === z[0] && a[1] === z[1]) ring.pop();
        let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
        for (const p of ring) { if (p[0] < bx0) bx0 = p[0]; if (p[0] > bx1) bx1 = p[0]; if (p[1] < by0) by0 = p[1]; if (p[1] > by1) by1 = p[1]; }
        if (bx1 < x0 || bx0 > x1 || by1 < y0 || by0 > y1) continue;
        if (bx0 < x0 || bx1 > x1 || by0 < y0 || by1 > y1) ring = clipRing(ring, x0, y0, x1, y1);
        if (ring.length >= 3) rings.push(ring);
      }
      if (rings.length) polys.push({ rings, props: f.properties });
    }
  }
  return polys;
}

function ringArea(r) {
  let s = 0;
  for (let k = 0, n = r.length; k < n; k++) { const a = r[k], b = r[(k + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; }
  return Math.abs(s) / 2;
}

function quantRing(r) {
  const out = [];
  let px = null, py = null;
  for (const p of r) {
    const x = q(p[0]), y = q(p[1]);
    if (x === px && y === py) continue;
    out.push(x, y); px = x; py = y;
  }
  if (out.length >= 4 && out[0] === out[out.length - 2] && out[1] === out[out.length - 1]) out.length -= 2;
  return out;
}

// 偶奇規則の走査線で、格子の中心が多角形の内側にあるかを焼き込む
function rasterize(polys) {
  const mask = new Uint8Array(N);
  const rows = Array.from({ length: GH }, () => []);
  for (const { rings } of polys) for (const r of rings) {
    for (let k = 0, n = r.length; k < n; k++) {
      const a = r[k], b = r[(k + 1) % n];
      if (a[1] === b[1]) continue;
      const ymin = Math.min(a[1], b[1]), ymax = Math.max(a[1], b[1]);
      let j0 = Math.floor((LAT1 - ymax) / RES - 0.5) + 1, j1 = Math.floor((LAT1 - ymin) / RES - 0.5);
      if (j0 < 0) j0 = 0;
      if (j1 > GH - 1) j1 = GH - 1;
      for (let j = j0; j <= j1; j++) {
        const y = LAT1 - (j + 0.5) * RES;
        if (!(y >= ymin && y < ymax)) continue;
        rows[j].push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
  }
  for (let j = 0; j < GH; j++) {
    const xs = rows[j].sort((u, v) => u - v);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      let i0 = Math.ceil((xs[k] - LON0) / RES - 0.5), i1 = Math.ceil((xs[k + 1] - LON0) / RES - 0.5) - 1;
      if (i0 < 0) i0 = 0;
      if (i1 > GW - 1) i1 = GW - 1;
      for (let i = i0; i <= i1; i++) mask[j * GW + i] = 1;
    }
  }
  return mask;
}

// ───────── 標高 ─────────
function loadEtopo() {
  const NW = GW + 1, NH = GH + 1;
  const bin = path.join(RAW, 'etopo_eurasia_i16.bin');
  if (fs.existsSync(bin)) {
    const b = fs.readFileSync(bin);
    const a = new Int16Array(NW * NH);
    for (let k = 0; k < a.length; k++) a[k] = b.readInt16LE(k * 2);
    return a;
  }
  const csv = process.env.WD_ETOPO_CSV || path.join(RAW, 'etopo_eurasia.csv');
  if (!fs.existsSync(csv)) return null;
  log('標高の CSV を読み込み中…');
  const buf = fs.readFileSync(csv);
  const a = new Int16Array(NW * NH);
  let pos = 0, line = 0, seen = 0;
  while (pos < buf.length) {
    let end = buf.indexOf(10, pos);
    if (end < 0) end = buf.length;
    if (line >= 2 && end > pos) {
      const s = buf.toString('latin1', pos, end).split(',');
      const jn = Math.round((Number(s[0]) - LAT0) / RES), inx = Math.round((Number(s[1]) - LON0) / RES);
      if (jn >= 0 && jn < NH && inx >= 0 && inx < NW) { a[jn * NW + inx] = Math.round(Number(s[2])); seen++; }
    }
    pos = end + 1; line++;
  }
  if (seen !== NW * NH) console.warn(`標高の点数が想定と違う：${seen} / ${NW * NH}`);
  const out = Buffer.alloc(a.length * 2);
  for (let k = 0; k < a.length; k++) out.writeInt16LE(a[k], k * 2);
  fs.writeFileSync(bin, out);
  return a;
}

function cellAltitude(node) {
  const alt = new Float32Array(N);
  if (!node) return alt;
  const NW = GW + 1;
  for (let j = 0; j < GH; j++) {
    const js = GH - 1 - j; // 南側の格子点の行
    for (let i = 0; i < GW; i++) {
      alt[j * GW + i] = (node[js * NW + i] + node[js * NW + i + 1] + node[(js + 1) * NW + i] + node[(js + 1) * NW + i + 1]) / 4;
    }
  }
  return alt;
}

function writePNG(file, w, h, gray) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w + 1)] = 0;
    for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = gray[y * w + x];
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

function buildRelief(alt, land) {
  const g = new Uint8Array(N).fill(255);
  const Z = 9; // 陰影の強調
  const lx = -0.5, ly = 0.5, lz = Math.SQRT1_2, flat = Math.SQRT1_2;
  for (let j = 0; j < GH; j++) {
    const lat = LAT1 - (j + 0.5) * RES;
    const dxm = RES * 111320 * Math.cos((lat * Math.PI) / 180), dym = RES * 111320;
    for (let i = 0; i < GW; i++) {
      const c = j * GW + i;
      if (!land[c]) continue;
      const a = (x, y) => alt[Math.min(GH - 1, Math.max(0, y)) * GW + Math.min(GW - 1, Math.max(0, x))];
      const dzdx = (a(i + 1, j) - a(i - 1, j)) / (2 * dxm), dzdy = (a(i, j - 1) - a(i, j + 1)) / (2 * dym);
      let nx = -Z * dzdx, ny = -Z * dzdy, nz = 1;
      const nl = Math.hypot(nx, ny, nz);
      nx /= nl; ny /= nl; nz /= nl;
      const hs = Math.max(0, nx * lx + ny * ly + nz * lz);
      let v = hs >= flat ? 236 + ((hs - flat) / (1 - flat)) * 19 : 236 - ((flat - hs) / flat) * 170;
      v -= Math.min(26, Math.max(0, alt[c]) / 190); // 高いところをわずかに濃く
      g[c] = Math.max(70, Math.min(255, Math.round(v)));
    }
  }
  return g;
}

// ───────── 最小ヒープ ─────────
class Heap {
  constructor(cap) { this.k = new Float64Array(cap); this.v = new Int32Array(cap); this.n = 0; }
  grow() { const k = new Float64Array(this.k.length * 2); k.set(this.k); this.k = k; const v = new Int32Array(this.v.length * 2); v.set(this.v); this.v = v; }
  push(key, val) {
    if (this.n === this.k.length) this.grow();
    let i = this.n++;
    const k = this.k, v = this.v;
    while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; }
    k[i] = key; v[i] = val;
  }
  pop() {
    const k = this.k, v = this.v;
    const topV = v[0];
    this.topK = k[0];
    const n = --this.n;
    if (n > 0) {
      const key = k[n], val = v[n];
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c++;
        if (k[c] >= key) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = key; v[i] = val;
    }
    return topV;
  }
}

// ───────── 本体 ─────────
function main() {
  log(`格子 ${GW}×${GH}（${RES} 度）`);
  const landPolys = loadPolygons('ne_50m_land.geojson');
  const lakePolys = loadPolygons('ne_50m_lakes.geojson').filter((p) => ringArea(p.rings[0]) >= 0.03);
  const land = rasterize(landPolys);
  const lake = rasterize(lakePolys);
  let nLand = 0;
  for (let c = 0; c < N; c++) { if (lake[c]) land[c] = 0; if (land[c]) nLand++; }
  log(`陸 ${landPolys.length} 多角形、湖 ${lakePolys.length} 多角形、陸の格子 ${nLand}`);

  const node = loadEtopo();
  if (!node) console.warn('標高データが無いので、起伏を考慮せずに領土を作る（陰影も作らない）');
  const alt = cellAltitude(node);

  if (!ARGS.has('--no-geo')) {
    // 海岸線・湖・河川
    const landOut = [];
    let pts = 0;
    for (const p of landPolys) for (const r of p.rings) { const o = quantRing(r); if (o.length >= 6) { landOut.push(o); pts += o.length / 2; } }
    const lakeOut = [];
    for (const p of lakePolys) for (const r of p.rings) { const o = quantRing(r); if (o.length >= 6) lakeOut.push(o); }
    const rv = JSON.parse(fs.readFileSync(path.join(RAW, 'ne_50m_rivers_lake_centerlines.geojson'), 'utf8'));
    const rivers = [];
    for (const f of rv.features) {
      const g = f.geometry;
      if (!g) continue;
      const lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
      for (const ln of lines) {
        const inside = ln.filter((p) => p[0] >= LON0 - MARGIN && p[0] <= LON1 + MARGIN && p[1] >= LAT0 - MARGIN && p[1] <= LAT1 + MARGIN);
        if (inside.length < 2 || inside.length < ln.length * 0.5) continue;
        const o = quantRing(inside);
        if (o.length >= 4) rivers.push([Number(f.properties.scalerank) || 9, o]);
      }
    }
    const geo = { note: '生成物。編集しない（tools/build.cjs）。出典は SOURCES.md', unit: 0.01, land: landOut, lakes: lakeOut, rivers };
    fs.writeFileSync(path.join(OUT, 'geo.js'),
      '/* 生成物：海岸線・湖・河川（Natural Earth 1:50m、パブリックドメイン）。tools/build.cjs が作る。編集しない */\n' +
      '(function (root) { const W = (root.WORLD_DESIGN = root.WORLD_DESIGN || {}); W.geo = ' + JSON.stringify(geo) +
      '; if (typeof module !== "undefined" && module.exports) module.exports = W; })(typeof globalThis !== "undefined" ? globalThis : this);\n');
    log(`geo.js：陸 ${landOut.length} 環 ${pts} 点、湖 ${lakeOut.length} 環、河川 ${rivers.length} 本`);
    if (node) {
      const shade = buildRelief(alt, land);
      writePNG(path.join(OUT, 'relief.png'), GW, GH, shade);
      log('relief.png を書き出した');
    }
  }

  // 地形の重み
  const m = new Float32Array(N);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const c = j * GW + i;
    if (!land[c]) { m[c] = PRM.sea; continue; }
    let lo = 1e9, hi = -1e9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const jj = j + dj, ii = i + di;
      if (jj < 0 || jj >= GH || ii < 0 || ii >= GW) continue;
      const a = Math.max(0, alt[jj * GW + ii]);
      if (a < lo) lo = a;
      if (a > hi) hi = a;
    }
    m[c] = 1 + PRM.relK * Math.min(PRM.relMax, (hi - lo) / PRM.relDiv) + Math.max(0, alt[c] - PRM.highFrom) / PRM.highDiv;
  }

  // 基準点から広げる
  const label = new Int16Array(N);
  // ヒープと精度をそろえる。丸めで正しい候補が古い候補として捨てられるのを防ぐ。
  const dist = new Float64Array(N).fill(Infinity);
  const heap = new Heap(1 << 21);
  const warn = [];
  W.provinces.forEach((p, pi) => {
    for (const [lon, lat] of p.anchors) {
      const i = Math.floor((lon - LON0) / RES), j = Math.floor((LAT1 - lat) / RES);
      if (i < 0 || i >= GW || j < 0 || j >= GH) { warn.push(`${p.id}：基準点 ${lon},${lat} が範囲の外`); continue; }
      const c = j * GW + i;
      if (label[c] && label[c] !== pi + 1) warn.push(`${p.id}：基準点 ${lon},${lat} が ${W.provinces[label[c] - 1].id} と同じ格子`);
      if (!land[c]) { land[c] = 1; lake[c] = 0; m[c] = 1; } // 小島や潟の上の基準点は、陸として扱う
      label[c] = pi + 1; dist[c] = 0; heap.push(0, c);
    }
  });
  const cosRow = new Float32Array(GH);
  for (let j = 0; j < GH; j++) cosRow[j] = Math.cos(((LAT1 - (j + 0.5) * RES) * Math.PI) / 180);
  const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
  while (heap.n) {
    const c = heap.pop();
    const d = heap.topK;
    if (d > dist[c]) continue;
    const j = (c / GW) | 0, i = c - j * GW;
    const cw = cosRow[j], dg = Math.hypot(1, cw);
    for (let k = 0; k < 8; k++) {
      const ii = i + DI[k], jj = j + DJ[k];
      if (ii < 0 || ii >= GW || jj < 0 || jj >= GH) continue;
      const cc = jj * GW + ii;
      const step = k < 2 ? cw : k < 4 ? 1 : dg;
      const nd = d + step * (m[c] + m[cc]) * 0.5 + (land[c] && !land[cc] ? PRM.embark : 0);
      if (nd < dist[cc]) { dist[cc] = nd; label[cc] = label[c]; heap.push(nd, cc); }
    }
  }
  log('陸の割り当てが終わった');

  // 海と湖は、最も近い陸の色を沖へ広げ直す（小島を塗るための縁取り）
  dist.fill(Infinity);
  for (let c = 0; c < N; c++) {
    if (land[c]) { dist[c] = 0; continue; }
    label[c] = 0;
  }
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const c = j * GW + i;
    if (!land[c]) continue;
    let coast = false;
    for (let k = 0; k < 4 && !coast; k++) { const ii = i + DI[k], jj = j + DJ[k]; if (ii >= 0 && ii < GW && jj >= 0 && jj < GH && !land[jj * GW + ii]) coast = true; }
    if (coast) heap.push(0, c);
  }
  while (heap.n) {
    const c = heap.pop();
    const d = heap.topK;
    if (d > dist[c]) continue;
    const j = (c / GW) | 0, i = c - j * GW;
    const cw = cosRow[j], dg = Math.hypot(1, cw);
    for (let k = 0; k < 8; k++) {
      const ii = i + DI[k], jj = j + DJ[k];
      if (ii < 0 || ii >= GW || jj < 0 || jj >= GH) continue;
      const cc = jj * GW + ii;
      if (land[cc]) continue;
      const nd = d + (k < 2 ? cw : k < 4 ? 1 : dg);
      if (nd <= PRM.fringe && nd < dist[cc]) { dist[cc] = nd; label[cc] = label[c]; heap.push(nd, cc); }
    }
  }

  // 斜めにだけ接する形をなくす（輪をたどるときに迷わないため）
  const L = (i, j) => (i < 0 || i >= GW || j < 0 || j >= GH ? 0 : label[j * GW + i]);
  for (let pass = 0; pass < 8; pass++) {
    let fixed = 0;
    for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) {
      const a = label[j * GW + i], b = label[j * GW + i + 1], c = label[(j + 1) * GW + i], d = label[(j + 1) * GW + i + 1];
      if (a === d && a !== b && a !== c) { label[j * GW + i + 1] = a; fixed++; } else if (b === c && b !== a && b !== d) { label[j * GW + i] = b; fixed++; }
    }
    if (!fixed) break;
  }

  // 面積・都市の所属の点検・粗い格子
  // 陸同士の辺だけを集計。海に延ばした描画用の縁取りや斜め接触は除く。
  const neighbors = W.provinces.map(() => new Set());
  for (let c = 0; c < N; c++) {
    if (!land[c]) continue;
    const a = label[c] - 1;
    if (!neighbors[a]) throw new Error('所属のない陸 ' + c);
    for (const b of [c % GW ? c - 1 : -1, c - GW]) {
      if (land[b] && label[b] !== label[c]) {
        neighbors[a].add(label[b] - 1);
        neighbors[label[b] - 1].add(a);
      }
    }
  }
  const area = new Float64Array(W.provinces.length);
  for (let j = 0; j < GH; j++) {
    const cellKm2 = (RES * 111.32) ** 2 * cosRow[j];
    for (let i = 0; i < GW; i++) { const c = j * GW + i; if (land[c] && label[c]) area[label[c] - 1] += cellKm2; }
  }
  const pIdx = new Map(W.provinces.map((p, i) => [p.id, i]));
  for (const c of W.cities) {
    const got = L(Math.floor((c.lon - LON0) / RES), Math.floor((LAT1 - c.lat) / RES));
    if (got !== pIdx.get(c.prov) + 1) warn.push(`都市 ${c.name}（${c.id}）：${c.prov} のはずが ${got ? W.provinces[got - 1].id : '海'} に入っている`);
  }
  for (const s of W.posts) {
    const got = L(Math.floor((s.lon - LON0) / RES), Math.floor((LAT1 - s.lat) / RES));
    const host = W.cities.find((c) => c.id === s.host);
    if (!host) warn.push(`商館 ${s.name}：受け入れ先の都市 ${s.host} が無い`);
    else if (got !== pIdx.get(host.prov) + 1) warn.push(`商館 ${s.name}：${host.prov} のはずが ${got ? W.provinces[got - 1].id : '海'} に入っている`);
  }
  W.provinces.forEach((p, i) => { if (area[i] < 1) warn.push(`${p.id}：陸の面積が無い`); });

  if (warn.length) throw new Error(warn.join("\n"));
  const CW = GW / 2, CH = GH / 2;
  const rle = [];
  let cur = -1, run = 0;
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const cnt = new Map();
    let nl = 0;
    for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
      const c = (j * 2 + dj) * GW + i * 2 + di;
      if (land[c]) { nl++; cnt.set(label[c], (cnt.get(label[c]) || 0) + 1); }
    }
    let v = 0;
    if (nl >= 2) { let best = 0; for (const [k, n] of cnt) if (n > best) { best = n; v = k; } }
    if (v === cur) run++; else { if (run) rle.push(cur, run); cur = v; run = 1; }
  }
  rle.push(cur, run);

  // 境界線（弧）をたどる
  const VW = GW + 1;
  const hasH = (i, j) => i >= 0 && i < GW && j >= 0 && j <= GH && L(i, j - 1) !== L(i, j); // (i,j)→(i+1,j)
  const hasV = (i, j) => i >= 0 && i <= GW && j >= 0 && j < GH && L(i - 1, j) !== L(i, j); // (i,j)→(i,j+1)
  const segOf = (i, j, d) => (d === 0 ? hasH(i, j) : d === 1 ? hasV(i, j) : d === 2 ? hasH(i - 1, j) : hasV(i, j - 1));
  const usedH = new Uint8Array(GW * (GH + 1)), usedV = new Uint8Array(VW * GH);
  const isUsed = (i, j, d) => (d === 0 ? usedH[j * GW + i] : d === 1 ? usedV[j * VW + i] : d === 2 ? usedH[j * GW + i - 1] : usedV[(j - 1) * VW + i]);
  const setUsed = (i, j, d) => { if (d === 0) usedH[j * GW + i] = 1; else if (d === 1) usedV[j * VW + i] = 1; else if (d === 2) usedH[j * GW + i - 1] = 1; else usedV[(j - 1) * VW + i] = 1; };
  const deg = (i, j) => (segOf(i, j, 0) ? 1 : 0) + (segOf(i, j, 1) ? 1 : 0) + (segOf(i, j, 2) ? 1 : 0) + (segOf(i, j, 3) ? 1 : 0);
  const SX = [1, 0, -1, 0], SY = [0, 1, 0, -1];
  const sides = (i, j, d) => (d === 0 ? [L(i, j - 1), L(i, j)] : d === 1 ? [L(i, j), L(i - 1, j)] : d === 2 ? [L(i - 1, j), L(i - 1, j - 1)] : [L(i - 1, j - 1), L(i, j - 1)]);
  const arcs = [];
  function walk(i, j, d) {
    const [l, r] = sides(i, j, d);
    const pts = [i, j];
    const si = i, sj = j;
    for (;;) {
      setUsed(i, j, d);
      i += SX[d]; j += SY[d];
      pts.push(i, j);
      if (i === si && j === sj) break;
      if (deg(i, j) !== 2) break;
      let nd = -1;
      for (let k = 0; k < 4; k++) { if (k === (d + 2) % 4) continue; if (segOf(i, j, k)) { nd = k; break; } }
      d = nd;
    }
    arcs.push({ pts, l, r });
  }
  for (let j = 0; j <= GH; j++) for (let i = 0; i <= GW; i++) {
    const dg = deg(i, j);
    if (dg === 0 || dg === 2) continue;
    for (let d = 0; d < 4; d++) if (segOf(i, j, d) && !isUsed(i, j, d)) walk(i, j, d);
  }
  for (let j = 0; j <= GH; j++) for (let i = 0; i <= GW; i++) {
    for (let d = 0; d < 2; d++) if (segOf(i, j, d) && !isUsed(i, j, d)) walk(i, j, d);
  }
  log(`境界線 ${arcs.length} 本`);

  // 輪を組む（区画ごとに、自分が左側になる向きで弧をつなぐ）
  const rings = W.provinces.map(() => []);
  const starts = W.provinces.map(() => new Map());
  arcs.forEach((a, k) => {
    const n = a.pts.length;
    const s = a.pts[1] * VW + a.pts[0], e = a.pts[n - 1] * VW + a.pts[n - 2];
    a.s = s; a.e = e; a.closed = s === e;
    if (a.closed) {
      if (a.l > 0) rings[a.l - 1].push([k + 1]);
      if (a.r > 0) rings[a.r - 1].push([-(k + 1)]);
      return;
    }
    if (a.l > 0) starts[a.l - 1].set(s, k + 1);
    if (a.r > 0) starts[a.r - 1].set(e, -(k + 1));
  });
  starts.forEach((mp, pi) => {
    const used = new Set();
    for (const [s0, ref0] of mp) {
      if (used.has(ref0)) continue;
      const ring = [];
      let ref = ref0, guard = 0;
      while (ref !== undefined && !used.has(ref) && guard++ < 100000) {
        used.add(ref); ring.push(ref);
        const a = arcs[Math.abs(ref) - 1];
        const end = ref > 0 ? a.e : a.s;
        if (end === s0) { ref = null; break; }
        ref = mp.get(end);
      }
      if (ref === null) rings[pi].push(ring); else warn.push(`${W.provinces[pi].id}：輪が閉じなかった`);
    }
  });

  // なめらかにして間引く
  const chaikin = (p, closed) => {
    const o = [];
    const n = p.length / 2;
    if (!closed) o.push(p[0], p[1]);
    const last = closed ? n : n - 1;
    for (let k = 0; k < last; k++) {
      const ax = p[2 * k], ay = p[2 * k + 1], bx = p[2 * ((k + 1) % n)], by = p[2 * ((k + 1) % n) + 1];
      o.push(0.75 * ax + 0.25 * bx, 0.75 * ay + 0.25 * by, 0.25 * ax + 0.75 * bx, 0.25 * ay + 0.75 * by);
    }
    if (!closed) o.push(p[2 * n - 2], p[2 * n - 1]);
    return o;
  };
  const simplify = (p, tol) => {
    const n = p.length / 2;
    if (n <= 2) return p;
    const keep = new Uint8Array(n);
    keep[0] = keep[n - 1] = 1;
    const st = [[0, n - 1]];
    while (st.length) {
      const [a, b] = st.pop();
      const ax = p[2 * a], ay = p[2 * a + 1], bx = p[2 * b], by = p[2 * b + 1];
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-9;
      let far = -1, fd = tol;
      for (let k = a + 1; k < b; k++) {
        const dd = Math.abs((p[2 * k] - ax) * dy - (p[2 * k + 1] - ay) * dx) / len;
        if (dd > fd) { fd = dd; far = k; }
      }
      if (far > 0) { keep[far] = 1; st.push([a, far], [far, b]); }
    }
    const o = [];
    for (let k = 0; k < n; k++) if (keep[k]) o.push(p[2 * k], p[2 * k + 1]);
    return o;
  };
  let outPts = 0;
  const arcOut = arcs.map((a) => {
    const v = a.pts, n = v.length / 2 - 1; // 区間の数
    let p;
    if (a.closed) {
      p = [];
      for (let k = 0; k < n; k++) p.push((v[2 * k] + v[2 * k + 2]) / 2, (v[2 * k + 1] + v[2 * k + 3]) / 2);
      p = chaikin(chaikin(p, true), true);
      // 閉じた弧は、最も遠い点で二つに分けて間引く
      let far = 1, fd = -1;
      for (let k = 1; k < p.length / 2; k++) { const dd = Math.hypot(p[2 * k] - p[0], p[2 * k + 1] - p[1]); if (dd > fd) { fd = dd; far = k; } }
      const h1 = simplify(p.slice(0, 2 * far + 2), PRM.tol), h2 = simplify(p.slice(2 * far).concat(p[0], p[1]), PRM.tol);
      p = h1.concat(h2.slice(2));
    } else if (n <= 1) {
      p = v.slice();
    } else {
      p = [v[0], v[1]];
      for (let k = 0; k < n; k++) p.push((v[2 * k] + v[2 * k + 2]) / 2, (v[2 * k + 1] + v[2 * k + 3]) / 2);
      p.push(v[2 * n], v[2 * n + 1]);
      p = simplify(chaikin(chaikin(p, false), false), PRM.tol);
    }
    const o = [];
    for (let k = 0; k < p.length; k += 2) o.push(q(LON0 + p[k] * RES), q(LAT1 - p[k + 1] * RES));
    outPts += o.length / 2;
    return o;
  });

  const terr = {
    note: '生成物。編集しない（tools/build.cjs）',
    res: RES, params: PRM,
    ids: W.provinces.map(p => p.id),
    landNeighbors: neighbors.map(s => [...s].sort((a, b) => a - b)),
    arcs: arcOut,
    pair: arcs.flatMap((a) => [a.l, a.r]),
    rings,
    area: Array.from(area, (x) => Math.round(x)),
    grid: { res: RES * 2, w: CW, h: CH, rle },
  };
  fs.writeFileSync(path.join(OUT, target),
    '/* 生成物：区画の領域・陸の隣接と境界線。data/world_map.js の基準点から tools/build.cjs が作る。編集しない */\n' +
    '(function (root) { const W = (root.WORLD_DESIGN = root.WORLD_DESIGN || {}); ' + (research ? 'if (W.research) ' : '') + 'W.territory = ' + JSON.stringify(terr) +
    '; if (typeof module !== "undefined" && module.exports) module.exports = W; })(typeof globalThis !== "undefined" ? globalThis : this);\n');
  log(`${target}：弧 ${arcOut.length} 本 ${outPts} 点、粗い格子の連 ${rle.length / 2}`);

  if (warn.length) { process.exitCode = 1; console.log(`\n注意 ${warn.length} 件`); warn.forEach((w) => console.log('  - ' + w)); } else console.log('\n注意なし');
  for (const f of ['geo.js', target, 'relief.png']) {
    const fp = path.join(OUT, f);
    if (fs.existsSync(fp)) console.log(`  ${f}  ${(fs.statSync(fp).size / 1024).toFixed(0)} KB`);
  }
}

main();
