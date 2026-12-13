/* 万国布武 — 1582 —　世界設計図のビューア（Phase 0.5）
 *
 * 設計データ（data/world.js、data/world_map.js）を地図として見るためのページ。ゲームではない。
 * ゲームのルール・AI・戦闘・建設・セーブは入っていない。本番の描画処理（js/render.js）とも別物。
 */
(function () {
  'use strict';
  const W = window.WORLD_DESIGN;
  const G = W.geo, T = W.territory, P = W.provinces;
  const win = W.meta.window;
  const K = Math.cos((W.meta.proj.phi0 * Math.PI) / 180);
  const U = G.unit;
  const MX = (lon) => (lon - win.lon0) * K;
  const MY = (lat) => win.lat1 - lat;
  const WORLD_W = (win.lon1 - win.lon0) * K, WORLD_H = win.lat1 - win.lat0;
  const $ = (id) => document.getElementById(id);

  // ───────── 色 ─────────
  const PAPER = '#f3eedf', SEA = '#c7dae5', WILD = '#e7e1d0', OUT = '#d3d0c6', INK = '#2c2216';
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const REGION_COLOR = { naf: '#ad7246', jp: '#cf5248', ea: '#e0b040', sea: '#49a39f', sas: '#d8894a', ias: '#a8926f', was: '#6aa35f', eeu: '#5a8fb8', weu: '#8a78c2' };
  const SERIF = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","MS PMincho",serif';
  const SANS = '"Yu Gothic UI","Hiragino Kaku Gothic ProN","Meiryo","Noto Sans JP",sans-serif';

  const nById = new Map(W.nations.map((n) => [n.id, n]));
  const cById = new Map(W.cities.map((c) => [c.id, c]));
  const culById = new Map(W.cultures.map((c) => [c.id, c]));
  const regById = new Map(W.regions.map((r) => [r.id, r]));
  const pIdx = new Map(P.map((p, i) => [p.id, i]));
  const TIER = ['', '城', '府', '都'];
  const WORKS = { gun: '鉄砲', cav: '馬と騎兵', art: '大砲', nav: '航海と造船' };

  // ───────── 状態 ─────────
  const LAYERS = [
    ['border', '国境', true], ['nationName', '国名', true],
    ['provBorder', '地方の境界', false], ['provName', '地方名', false],
    ['unitBorder', '支配境界', false], ['relief', '地形の陰影', true],
    ['city', '都市', true], ['cityName', '都市名', true],
    ['tier', '都市の格', true], ['port', '港湾', true],
    ['road', '主要街道', false], ['lane', '通常航路', false],
    ['deep', '遠洋航路', false], ['off', '地図外航路', false],
    ['post', '商館', true], ['river', '河川', true],
    ['grat', '経緯線', false],
    ['anchor', '領土の基準点（設計用）', false, true],
  ];
  const VIEWS = [
    ['all', '全体', [win.lon0, win.lat0, win.lon1, win.lat1]],
    ['jp', '日本', [127.5, 29.5, 146.5, 46]],
    ['ea', '東アジア', [97, 17, 147, 54]],
    ['sea', '東南アジア', [90, -11.5, 136, 27]],
    ['sas', '南アジア', [60, 4, 99, 38]],
    ['ias', '内陸アジア', [48, 26, 122, 62]],
    ['was', '西アジア', [24, 10, 72, 47]],
    ['eeu', 'ロシア・東欧', [13, 39, 72, 70]],
    ['weu', '西欧・地中海', [-12, 33.5, 33, 67]],
    ['med', '地中海・北アフリカ', [-12, 25.5, 37, 47]],
    ['alps', 'アルプス', [1, 41, 14, 50]],
    ['asia', '中央アジア', [45, 29, 96, 53]],
    ['malay', '海峡と島々', [94,-9,132,15]],
  ];
  const MODES = [['nation', '国家'], ['unit', '支配エリア'], ['blank', '空白地'], ['area', '地方'], ['culture', '文化圏'], ['region', '地域']];
  if(W.research) MODES.push(['diff','旧標準との差分']);
  const AREA_PAL = ['#e2a096', '#e4c284', '#b7d196', '#9bcdc0', '#a3c0e4', '#c2afe0', '#e2adcd', '#d6c69e', '#a6c59f', '#d9b08a'];
  const state = { v: W.research ? 'R' : 'M', mode: 'nation', stage: 0, sel: null, layers: {}, tool: 'view', learned: false, routeNation: 'oda' };
  LAYERS.forEach(([k, , on]) => { state.layers[k] = on; });

  const trials = Object.fromEntries(W.variants.map(v => [v.id, { taken: new Set(), annex: false, past: [] }]));
  const trial = () => trials[state.v];
  const initialStats = W.variants.map(v => W.derive(v.id).stats);
  const routeLayers = { coast: 'lane', ocean: 'lane', deep: 'deep', off: 'off' };
  const titleOf = id => id === 'oda' && D.united ? '日本' : nById.get(id).label;
  const nationName = id => id === 'oda' && D.united ? '日本（織田家）' : nById.get(id).name;
  // ───────── 地図の形（地図の単位＝緯度の度） ─────────
  function ringsPath(rings) {
    const p = new Path2D();
    for (const r of rings) {
      p.moveTo(MX(r[0] * U), MY(r[1] * U));
      for (let k = 2; k < r.length; k += 2) p.lineTo(MX(r[k] * U), MY(r[k + 1] * U));
      p.closePath();
    }
    return p;
  }
  const landPath = ringsPath(G.land), lakePath = ringsPath(G.lakes);
  const riverPaths = [new Path2D(), new Path2D()];
  for (const [rank, r] of G.rivers) {
    const p = riverPaths[rank <= 5 ? 0 : 1];
    p.moveTo(MX(r[0] * U), MY(r[1] * U));
    for (let k = 2; k < r.length; k += 2) p.lineTo(MX(r[k] * U), MY(r[k + 1] * U));
  }
  const arcs = T.arcs.map((a) => { const o = new Float32Array(a.length); for (let k = 0; k < a.length; k += 2) { o[k] = MX(a[k] * U); o[k + 1] = MY(a[k + 1] * U); } return o; });
  function addArc(path, k) { const a = arcs[k]; path.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) path.lineTo(a[i], a[i + 1]); }
  const provBox = [];
  function addProv(path, pi) {
    for (const ring of T.rings[pi]) {
      let first = true;
      for (const ref of ring) {
        const a = arcs[Math.abs(ref) - 1], n = a.length / 2;
        for (let t = 0; t < n; t++) {
          const i = ref > 0 ? t : n - 1 - t;
          if (first) { path.moveTo(a[2 * i], a[2 * i + 1]); first = false; } else if (t > 0) path.lineTo(a[2 * i], a[2 * i + 1]);
        }
      }
      path.closePath();
    }
  }
  const provPath = P.map((p, pi) => {
    const path = new Path2D();
    addProv(path, pi);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const ring of T.rings[pi]) for (const ref of ring) { const a = arcs[Math.abs(ref) - 1]; for (let i = 0; i < a.length; i += 2) { if (a[i] < x0) x0 = a[i]; if (a[i] > x1) x1 = a[i]; if (a[i + 1] < y0) y0 = a[i + 1]; if (a[i + 1] > y1) y1 = a[i + 1]; } }
    provBox[pi] = [x0, y0, x1, y1];
    return path;
  });

  // 旧標準の境界は同じ投影で重ねる。変更の着色は新旧の領域パスの交差で切り分ける。
  const oldFront = new Path2D(), oldEmpty = new Path2D(), oldControlled = new Path2D();
  if (W.research) {
    const {territory:t,standard:m}=W.previous;
    for(const [i,rings] of t.rings.entries()) {
      const dest=m.control[i]?oldControlled:oldEmpty;
      for(const ring of rings) {
        let first=true;
        for(const ref of ring) {
          const a=t.arcs[Math.abs(ref)-1];
          for(let j=0;j<a.length;j+=2) {
            const k=ref>0?j:a.length-2-j;
            dest[first?'moveTo':'lineTo'](MX(a[k]*U),MY(a[k+1]*U)); first=false;
          }
        }
        dest.closePath();
      }
    }
    t.arcs.forEach((a,k)=>{
      const i=t.pair[k*2]-1,j=t.pair[k*2+1]-1;
      if(i<0||j<0||m.control[i]===m.control[j]) return;
      for(let l=0;l<a.length;l+=2) oldFront[l?'lineTo':'moveTo'](MX(a[l]*U),MY(a[l+1]*U));
    });
  }
  // 粗い格子（国名の置き場所を探すため）
  const CW = T.grid.w, CH = T.grid.h, cellW = T.grid.res * K, cellH = T.grid.res;
  const cg = new Int16Array(CW * CH);
  { let c = 0; const r = T.grid.rle; for (let k = 0; k < r.length; k += 2) { cg.fill(r[k], c, c + r[k + 1]); c += r[k + 1]; } }

  function smoothLine(pts) {
    const p = new Path2D();
    const n = pts.length;
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)];
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    return p;
  }
  const viaXY = (v) => { const c = typeof v === 'string' ? cById.get(v) : null; return c ? [MX(c.lon), MY(c.lat)] : [MX(v[0]), MY(v[1])]; };
  const roadPath = new Path2D();
  W.roads.forEach((r) => roadPath.addPath(smoothLine(r.via.map(viaXY))));
  // 地図外経由は端から端を結ぶ直線を引かず、同じ航路の二つの断片として描く。
  const lanes = new Map(W.sealanes.map(r => {
    const path = new Path2D(), ends = [];
    let pts = [];
    for (const x of r.via) {
      if (x === null) {
        path.addPath(smoothLine(pts)); ends.push(pts.at(-1)); pts = [];
      } else {
        const l = W.landings[x];
        if (!pts.length && ends.length) ends.push(viaXY(x));
        pts.push(viaXY(l ? l.slice(2) : x));
      }
    }
    path.addPath(smoothLine(pts));
    return [r.id, { path, ends }];
  }));
  const laneColor = { coast: '#126c90', ocean: '#2844a0', deep: '#972660', off: '#ac3e12' };
  const dashes = { coast: [], ocean: [5, 3], deep: [10, 4], off: [8, 3, 2, 3] };
  let reach;
  const visibleLane = r => state.layers[routeLayers[r.type]];
  const activeLane = r => state.tool !== 'sea' || reach.routes.includes(r);
  const anchorPts = [];
  P.forEach((p, pi) => p.anchors.forEach(([lon, lat]) => anchorPts.push([MX(lon), MY(lat), pi])));

  const relief = new Image();
  relief.onload = () => { relief.ready = true; requestDraw(); };
  relief.src = 'data/relief.png';

  // ───────── 規模案ごとの導出 ─────────
  let D = null;
  let fills = [], borders = {}, stageVeil = [], stageEdge = [], labels = [], provLabels = [], groupPath = new Map();
  let ownerKey = [];

  function keyOf(pi) {
    return D.owner[pi] || 'blank:' + P[pi].id;
  }
  function fillKeyColor(pi) {
    const p = P[pi], b = D.blanks[pi];
    const n = nById.get(D.owner[pi]);
    if(state.mode==='diff') {
      if (b) return [b.type,b.color];
      const key=W.changeFor(D.control[pi].id);
      return [key, {継続:'#e2d7c0',追加:'#e4b36e',移設:'#c88193'}[key]];
    }
    if (state.mode === 'blank') return b ? ['b:' + b.type, b.color] : ['base', '#eee5d3'];
    if (b && (!b.joined || state.mode !== 'nation')) {
      if(W.research) return [b.type,b.type==='C'?'#c9c4d7':b.type==='E'?OUT:WILD];
      if (b.type === 'D') return ['out', OUT];
      if (D.minor[pi]) return ['m:' + pi, mix(nById.get(p.nation).color, WILD, 0.66)];
      return ['wild', WILD];
    }
    if (state.mode === 'unit') {
      const k = D.eff[pi];
      return ['unit:' + k, mix(AREA_PAL[unitColors.get(k)], n.color, 0.18)];
    }
    if (state.mode === 'culture') return ['c:' + p.culture, mix(culById.get(p.culture).color, PAPER, 0.3)];
    if (state.mode === 'region') return ['r:' + p.region, mix(REGION_COLOR[p.region], PAPER, 0.32)];
    if (state.mode === 'area') { const ai = D.areaOfProv[pi]; return ['a:' + ai, mix(AREA_PAL[ai % AREA_PAL.length], PAPER, 0.18)]; }
    return ['n:' + n.id, mix(n.color, PAPER, 0.36)];
  }

  const unitColors = new Map();
  function rebuild() {
    D = W.review(state.v, trial().taken, trial().annex);
    if (!D.cityCount.has(state.routeNation)) state.routeNation = 'oda';
    reach = W.reach(D, state.routeNation, state.learned);
    unitColors.clear();
    for (const i of D.provinces) {
      const avoid = new Set([...D.adjacent.get(D.control[i].id)].map(id => unitColors.get(D.cityProv.get(id))));
      let color = (i * 7) % AREA_PAL.length;
      for (let j = 0; j < AREA_PAL.length && avoid.has(color); j++) color = (color + 1) % AREA_PAL.length;
      unitColors.set(i, color);
    }
    ownerKey = P.map((p, pi) => keyOf(pi));
    // 塗り
    const gm = new Map();
    P.forEach((p, pi) => {
      const [k, color] = fillKeyColor(pi);
      if (!gm.has(k)) gm.set(k, { key: k, color, path: new Path2D(), provs: [] });
      addProv(gm.get(k).path, pi);
      gm.get(k).provs.push(pi);
    });
    fills = [...gm.values()];
    // 国ごとの形（選択したときに他を薄くするため）
    groupPath = new Map();
    P.forEach((p, pi) => {
      const k = ownerKey[pi];
      if (!groupPath.has(k)) groupPath.set(k, new Path2D());
      addProv(groupPath.get(k), pi);
    });
    // 境界線
    borders = { national: new Path2D(), frontier: new Path2D(), wild: new Path2D(), province: new Path2D(), area: new Path2D() };
    stageEdge = [null, new Path2D(), new Path2D(), new Path2D()];
    for (let k = 0; k < arcs.length; k++) {
      const a = T.pair[2 * k] - 1, b = T.pair[2 * k + 1] - 1;
      if (a < 0 || b < 0) continue;
      const ka = ownerKey[a], kb = ownerKey[b];
      if (ka !== kb) {
        const wa = !D.owner[a], wb = !D.owner[b];
        addArc(wa && wb ? borders.wild : wa || wb ? borders.frontier : borders.national, k);
      } else if (D.eff[a] !== D.eff[b] && D.control[a] && D.control[b]) addArc(borders.province, k);
      if (D.control[a] && D.control[b] && D.areaOfProv[a] !== D.areaOfProv[b]) addArc(borders.area, k);
      for (let s = 1; s <= 3; s++) if ((D.stageOfProv[a] <= s) !== (D.stageOfProv[b] <= s)) addArc(stageEdge[s], k);
    }
    stageVeil = [null, new Path2D(), new Path2D(), new Path2D()];
    P.forEach((p, pi) => { for (let s = 1; s <= 3; s++) if (D.stageOfProv[pi] > s) addProv(stageVeil[s], pi); });
    buildLabels();
    buildPanels();
    requestDraw();
  }

  // ───────── 名前の置き場所 ─────────
  // 領域（粗い格子の連結部分）の中に収まる、最も大きな文字の枠を探す。
  function layoutLabels(groupOf, info, opt) {
    const NC = CW * CH;
    const gid = new Int32Array(NC);
    for (let c = 0; c < NC; c++) gid[c] = cg[c] ? groupOf[cg[c] - 1] : -1;
    const comp = new Int32Array(NC).fill(-1);
    const comps = [];
    const stack = new Int32Array(NC);
    for (let c0 = 0; c0 < NC; c0++) {
      if (gid[c0] < 0 || comp[c0] >= 0) continue;
      const id = comps.length, g = gid[c0], cells = [];
      let sp = 0;
      stack[sp++] = c0; comp[c0] = id;
      while (sp) {
        const c = stack[--sp];
        cells.push(c);
        const x = c % CW;
        if (x > 0 && gid[c - 1] === g && comp[c - 1] < 0) { comp[c - 1] = id; stack[sp++] = c - 1; }
        if (x < CW - 1 && gid[c + 1] === g && comp[c + 1] < 0) { comp[c + 1] = id; stack[sp++] = c + 1; }
        if (c >= CW && gid[c - CW] === g && comp[c - CW] < 0) { comp[c - CW] = id; stack[sp++] = c - CW; }
        if (c < NC - CW && gid[c + CW] === g && comp[c + CW] < 0) { comp[c + CW] = id; stack[sp++] = c + CW; }
      }
      comps.push({ g, cells });
    }
    // 領域ごとの積分画像（枠の中に領域の格子がいくつ入るかを素早く数える）
    const iiCache = new Map();
    function integral(ci) {
      if (iiCache.has(ci)) return iiCache.get(ci);
      let x0 = CW, x1 = -1, y0 = CH, y1 = -1;
      for (const c of comps[ci].cells) { const x = c % CW, y = (c / CW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, W1 = w + 1;
      const I = new Int32Array(W1 * (h + 1));
      for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { if (comp[(y0 + y) * CW + x0 + x] === ci) row++; I[(y + 1) * W1 + x + 1] = I[y * W1 + x + 1] + row; } }
      const ii = { I, w, h, x0, y0, W1 };
      iiCache.set(ci, ii);
      return ii;
    }
    function count(ii, ax0, ay0, ax1, ay1) {
      const a = Math.max(ax0 - ii.x0, 0), b = Math.max(ay0 - ii.y0, 0), c = Math.min(ax1 - ii.x0, ii.w - 1), d = Math.min(ay1 - ii.y0, ii.h - 1);
      if (c < a || d < b) return 0;
      return ii.I[(d + 1) * ii.W1 + c + 1] - ii.I[b * ii.W1 + c + 1] - ii.I[(d + 1) * ii.W1 + a] + ii.I[b * ii.W1 + a];
    }
    const PAD = 1.3, THETA = opt.cover || 0.92;
    // 文字の枠（縦横の比が決まった長方形）のうち、領域に THETA 以上が収まる最大のものを探す
    function fit(ci, n, vert, ls) {
      const cells = comps[ci].cells, ii = integral(ci);
      const wf = n * (1 + ls) - ls;
      const along = vert ? cellH : cellW, across = vert ? cellW : cellH;
      let bs = 0, bc = -1, bcov = 0;
      const skip = cells.length > 9000 ? 3 : cells.length > 2500 ? 2 : 1;
      const maxHa = Math.ceil(Math.max(ii.w, ii.h) / 2);
      for (let t = 0; t < cells.length; t += skip) {
        const c = cells[t], x = c % CW, y = (c / CW) | 0;
        let lo = 0, hi = maxHa, okS = 0, okCov = 0;
        while (lo <= hi) {
          const ha = (lo + hi) >> 1;
          const s = ((2 * ha + 1) * across) / PAD;
          const hl = Math.max(0, Math.round(((s * wf) / along - 1) / 2));
          const hx = vert ? ha : hl, hy = vert ? hl : ha;
          const cov = count(ii, x - hx, y - hy, x + hx, y + hy) / ((2 * hx + 1) * (2 * hy + 1));
          if (cov >= THETA) { okS = s; okCov = cov; lo = ha + 1; } else hi = ha - 1;
        }
        if (okS > bs || (okS === bs && okCov > bcov)) { bs = okS; bc = c; bcov = okCov; }
      }
      if (bc < 0) { bc = cells[cells.length >> 1]; bs = (across / PAD) * 0.7; }
      return { s: bs, c: bc };
    }
    const out = [];
    const biggest = new Map();
    comps.forEach((cp, ci) => { if (!biggest.has(cp.g) || comps[biggest.get(cp.g)].cells.length < cp.cells.length) biggest.set(cp.g, ci); });
    comps.forEach((cp, ci) => {
      const inf = info[cp.g];
      if (!inf || !inf.text || cp.cells.length < (opt.minCells || 2)) return;
      const main = biggest.get(cp.g) === ci;
      if (!main && inf.mainOnly) return;
      const chars = [...inf.text], n = chars.length;
      let best = fit(ci, n, false, 0.08), vert = false, ls = 0.08;
      if (opt.vertical && n >= 2 && !/[（）＝]/.test(inf.text)) {
        const bv = fit(ci, n, true, 0.08);
        if (bv.s > best.s * 1.3) { best = bv; vert = true; }
      }
      if (opt.spread) for (const cand of [0.45, 0.9, 1.6, 2.6]) { const b2 = fit(ci, n, vert, cand); if (b2.s >= best.s * 0.84 && b2.c >= 0) { ls = cand; var wide = b2; } }
      if (ls > 0.08) best = wide;
      if (best.c < 0 || best.s <= 0) return;
      out.push({ g: cp.g, nation: inf.nation, text: inf.text, chars, style: inf.style, color: inf.color, x: ((best.c % CW) + 0.5) * cellW, y: (((best.c / CW) | 0) + 0.5) * cellH, s: best.s, ls, vert, main, cells: cp.cells.length });
    });
    out.sort((a, b) => b.s - a.s);
    return out;
  }

  function buildLabels() {
    // 大きな名前（塗り分けに合わせる）
    const keys = new Map(), info = [];
    const groupOf = new Int32Array(P.length).fill(-1);
    const add = (k, inf) => { if (!keys.has(k)) { keys.set(k, info.length); info.push(inf); } return keys.get(k); };
    P.forEach((p, pi) => {
      const blank = D.blanks[pi];
      if (blank && (!blank.joined || state.mode !== 'nation')) {
        const text = W.research && p.landType==='C' && state.mode==='blank'
          ? ({w_amur:'アムール',ob:'オビ',lena:'レナ',yenisei:'エニセイ',baikal:'バイカル',w_ezo:'蝦夷地',w_lapland:'サーミ',w_taiwan:'台湾',w_borneo:'ボルネオ',w_baluch:'バルーチ',najd:'ナジュド',w_gond:'ゴンド',w_papua:'ニューギニア'}[p.id]||p.name)
          : D.minor[pi] ? '（' + nById.get(p.nation).label + '）' : p.name.replace(/（.*?）/g, '');
        groupOf[pi] = add('w' + pi, { text, style: 'wild', color: '#6f6654', mainOnly: true });
        return;
      }
      if (state.mode === 'blank') return;
      if (state.mode === 'unit') {
        const c = D.control[pi];
        groupOf[pi] = add('u' + c.id, { text: c.name, style: 'unit', color: INK, mainOnly: true });
        return;
      }
      const n = nById.get(D.owner[pi]);
      if (state.mode === 'culture') { const c = culById.get(p.culture); groupOf[pi] = add('c' + c.id, { text: c.name, style: 'nation', color: mix(c.color, '#1c1206', 0.6), mainOnly: true }); return; }
      if (state.mode === 'region') { const r = regById.get(p.region); groupOf[pi] = add('r' + r.id, { text: r.name, style: 'nation', color: mix(REGION_COLOR[r.id], '#1c1206', 0.6), mainOnly: true }); return; }
      if (state.mode === 'area') { const ai = D.areaOfProv[pi]; groupOf[pi] = add('a' + ai, { text: W.areas[ai].name, style: 'nation', color: mix(AREA_PAL[ai % AREA_PAL.length], '#1c1206', 0.66), mainOnly: true }); return; }
      groupOf[pi] = add('n' + n.id, { text: titleOf(n.id), style: 'nation', color: mix(n.color, '#1c1206', 0.58), nation: n.id });
    });
    labels = layoutLabels(groupOf, info, { vertical: true, spread: state.mode !== 'unit', minCells: 1 });
    // 地方名
    const g2 = new Int32Array(P.length).fill(-1), info2 = [];
    const seen = new Map();
    P.forEach((p, pi) => {
      if (D.blanks[pi]) return;
      const e = D.areaOfProv[pi];
      if (!seen.has(e)) { seen.set(e, info2.length); info2.push({ text: W.areas[e].name, style: 'prov', mainOnly: true }); }
      g2[pi] = seen.get(e);
    });
    provLabels = layoutLabels(g2, info2, { minCells: 3 });
  }

  // ───────── 描画 ─────────
  const cv = $('map'), ctx = cv.getContext('2d');
  let vw = 0, vh = 0, dpr = 1, drawQueued = false, lastMs = 0;
  const view = { s: 8, x: 0, y: 0 };
  const SX = (mx) => mx * view.s + view.x, SY = (my) => my * view.s + view.y;
  function requestDraw() { if (!drawQueued) { drawQueued = true; requestAnimationFrame(() => { drawQueued = false; draw(); }); } }
  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    const first = !vw;
    vw = r.width; vh = r.height;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    if (first) fitView('all'); else { clampView(); requestDraw(); }
  }
  function minScale() { return Math.min(vw / WORLD_W, vh / WORLD_H) * 0.9; }
  function clampView() {
    view.s = Math.max(minScale(), Math.min(260, view.s));
    const w = WORLD_W * view.s, h = WORLD_H * view.s, m = 80;
    view.x = w + 2 * m < vw ? (vw - w) / 2 : Math.min(vw - m * 2, Math.max(m * 2 - w, view.x));
    view.y = h + 2 * m < vh ? (vh - h) / 2 : Math.min(vh - m * 2, Math.max(m * 2 - h, view.y));
  }
  function fitBox(b, pad) {
    pad = pad === undefined ? 18 : pad;
    const x0 = MX(b[0]), x1 = MX(b[2]), y0 = MY(b[3]), y1 = MY(b[1]);
    view.s = Math.min((vw - 2 * pad) / (x1 - x0), (vh - 2 * pad) / (y1 - y0));
    view.s = Math.max(minScale(), Math.min(260, view.s));
    view.x = vw / 2 - ((x0 + x1) / 2) * view.s; view.y = vh / 2 - ((y0 + y1) / 2) * view.s;
    clampView(); requestDraw();
  }
  function fitView(id) { const v = VIEWS.find((x) => x[0] === id); if (v) fitBox(v[2], id === 'all' ? 6 : 18); }
  function zoomAt(sx, sy, f) {
    const mx = (sx - view.x) / view.s, my = (sy - view.y) / view.s;
    view.s = Math.max(minScale(), Math.min(260, view.s * f));
    view.x = sx - mx * view.s; view.y = sy - my * view.s;
    clampView(); requestDraw();
  }
  const level = () => (view.s < 13 ? 0 : view.s < 34 ? 1 : view.s < 90 ? 2 : 3);

  function spaced(text, chars, cx, cy, px, ls, vert, fill, halo, font) {
    ctx.font = font;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const adv = px * (1 + ls), n = chars.length, total = adv * (n - 1);
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 0) { if (!halo) continue; ctx.strokeStyle = halo; ctx.lineWidth = Math.max(2, px * 0.2); ctx.lineJoin = 'round'; } else ctx.fillStyle = fill;
      for (let i = 0; i < n; i++) {
        const o = -total / 2 + i * adv;
        const x = vert ? cx : cx + o, y = vert ? cy + o : cy;
        if (vert && (chars[i] === 'ー' || chars[i] === '―')) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2);
          if (pass === 0) ctx.strokeText(chars[i], 0, 0); else ctx.fillText(chars[i], 0, 0);
          ctx.restore();
        } else if (pass === 0) ctx.strokeText(chars[i], x, y); else ctx.fillText(chars[i], x, y);
      }
    }
  }

  function draw() {
    const t0 = performance.now();
    const s = view.s, Ly = state.layers, lv = level();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#aebfca';
    ctx.fillRect(0, 0, vw, vh);
    ctx.save();
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * view.x, dpr * view.y);
    ctx.beginPath(); ctx.rect(0, 0, WORLD_W, WORLD_H); ctx.clip();
    ctx.fillStyle = SEA; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    if (Ly.grat) {
      ctx.strokeStyle = 'rgba(70,100,125,0.28)'; ctx.lineWidth = 0.6 / s; ctx.beginPath();
      for (let lon = -10; lon <= 150; lon += 10) { ctx.moveTo(MX(lon), 0); ctx.lineTo(MX(lon), WORLD_H); }
      for (let lat = -10; lat <= 70; lat += 10) { ctx.moveTo(0, MY(lat)); ctx.lineTo(WORLD_W, MY(lat)); }
      ctx.stroke();
    }
    ctx.fillStyle = WILD; ctx.fill(landPath, 'evenodd');
    ctx.save();
    ctx.clip(landPath, 'evenodd');
    for (const f of fills) { ctx.fillStyle = f.color; ctx.fill(f.path, 'evenodd'); }
    if (Ly.relief && relief.ready) {
      ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.9;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(relief, 0, 0, WORLD_W, WORLD_H);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // 国境と海岸に沿った色の帯（政治地図らしい縁取り）
    ctx.globalCompositeOperation = 'multiply';
    ctx.strokeStyle = 'rgba(140,118,96,0.2)';
    if (Ly.border) { ctx.lineWidth = 11 / s; ctx.stroke(borders.national); ctx.lineWidth = 5.5 / s; ctx.stroke(borders.national); }
    ctx.strokeStyle = 'rgba(120,140,150,0.22)'; ctx.lineWidth = 7 / s; ctx.stroke(landPath);
    ctx.globalCompositeOperation = 'source-over';
    if(state.mode==='diff') {
      for(const [path,controlled,color] of [[oldEmpty,true,'#65bcac'],[oldControlled,false,'#ac9abb']]) {
        ctx.save(); ctx.clip(path,'evenodd'); ctx.fillStyle=color;
        for(let i=0;i<P.length;i++) if(!!D.control[i]===controlled) ctx.fill(provPath[i],'evenodd');
        ctx.restore();
      }
      ctx.lineWidth=.85/s; ctx.strokeStyle='#765032'; ctx.stroke(borders.province);
      ctx.lineWidth=1.4/s; ctx.strokeStyle='#554888'; ctx.setLineDash([4/s,3/s]); ctx.stroke(oldFront); ctx.setLineDash([]);
    }
    // 選択した国のほかを薄くする
    if (state.sel && state.sel.type === 'nation' && groupPath.has(state.sel.id)) {
      ctx.fillStyle = 'rgba(246,242,230,0.5)';
      for (const [k, path] of groupPath) if (k !== state.sel.id) ctx.fill(path, 'evenodd');
    }
    if (state.stage) { ctx.fillStyle = 'rgba(244,240,228,0.8)'; ctx.fill(stageVeil[state.stage], 'evenodd'); }
    if (state.sel?.type === 'city' || state.sel?.type === 'wild') {
      const sel = state.sel;
      const focus = new Path2D();
      P.forEach((p, i) => {
        if (sel.type === 'city' ? D.control[i]?.id === sel.id : i === sel.pi) addProv(focus, i);
      });
      ctx.fillStyle = 'rgba(255,250,236,.38)';
      const mask = new Path2D(focus); mask.rect(0, 0, WORLD_W, WORLD_H); ctx.fill(mask, 'evenodd');
      ctx.strokeStyle = '#fffbdf'; ctx.lineWidth = 4 / s; ctx.stroke(focus);
      ctx.strokeStyle = '#7c2214'; ctx.lineWidth = 2 / s; ctx.stroke(focus);
    }
    if (state.mode === 'unit' || state.mode === 'blank') {
      ctx.strokeStyle = '#5a432f'; ctx.lineWidth = 1.1 / s;
      ctx.stroke(state.mode === 'unit' ? borders.province : borders.wild);
    } else if (Ly.unitBorder) {
      ctx.strokeStyle = 'rgba(92,74,54,0.45)'; ctx.lineWidth = 0.7 / s; ctx.setLineDash([1.2 / s, 2.6 / s]); ctx.stroke(borders.province);
      ctx.strokeStyle = 'rgba(120,108,88,0.5)'; ctx.setLineDash([1.2 / s, 3 / s]); ctx.stroke(borders.wild);
      ctx.setLineDash([]);
    }
    if (Ly.provBorder || state.mode === 'area') {
      ctx.strokeStyle = 'rgba(255,250,238,0.55)'; ctx.lineWidth = 2.6 / s; ctx.stroke(borders.area);
      ctx.strokeStyle = 'rgba(104,58,96,0.72)'; ctx.lineWidth = 1.15 / s; ctx.setLineDash([5 / s, 2.4 / s]); ctx.stroke(borders.area);
      ctx.setLineDash([]);
    }
    if (Ly.border) {
      ctx.strokeStyle = 'rgba(84,66,46,0.7)'; ctx.lineWidth = (lv ? 1.0 : 0.8) / s; ctx.stroke(borders.frontier);
      ctx.strokeStyle = '#3a2a1b'; ctx.lineWidth = (lv ? 1.6 : 1.15) / s; ctx.stroke(borders.national);
    }
    if (state.stage) { ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 2.4 / s; ctx.stroke(stageEdge[state.stage]); }
    ctx.restore();
    // 湖・河川・海岸線
    if (Ly.river) {
      ctx.strokeStyle = 'rgba(96,148,184,0.85)'; ctx.lineWidth = (lv ? 1.2 : 0.8) / s; ctx.stroke(riverPaths[0]);
      if (lv >= 1) { ctx.lineWidth = 0.7 / s; ctx.stroke(riverPaths[1]); }
    }
    ctx.fillStyle = SEA; ctx.fill(lakePath, 'evenodd');
    ctx.strokeStyle = 'rgba(78,104,124,0.8)'; ctx.lineWidth = 0.7 / s; ctx.stroke(landPath); ctx.stroke(lakePath);
    for (const active of [false, true]) {
      for (const r of D.routes) {
        if (!visibleLane(r) || activeLane(r) !== active) continue;
        const { path } = lanes.get(r.id);
        const bold = active && state.tool === 'sea';
        ctx.strokeStyle = active ? laneColor[r.type] : 'rgba(59,88,104,0.22)';
        ctx.lineWidth = (bold ? 2.7 : active ? 1.6 : 0.9) / s;
        ctx.setLineDash(dashes[r.type].map(n => n / s)); ctx.stroke(path);
      }
    }
    ctx.setLineDash([]);
    if (Ly.road) {
      ctx.strokeStyle = 'rgba(255,250,235,0.75)'; ctx.lineWidth = 2.8 / s; ctx.stroke(roadPath);
      ctx.strokeStyle = 'rgba(128,74,30,0.85)'; ctx.lineWidth = 1.2 / s; ctx.setLineDash([4.5 / s, 2.5 / s]); ctx.stroke(roadPath); ctx.setLineDash([]);
    }
    if (Ly.anchor) {
      for (const [x, y, pi] of anchorPts) {
        const p = P[pi];
        ctx.fillStyle = p.kind ? '#666' : mix(nById.get(p.nation).color, '#000', 0.35);
        ctx.beginPath(); ctx.arc(x, y, 2.2 / s, 0, 6.3); ctx.fill();
      }
    }
    ctx.restore();

    // ── ここから画面の単位 ──
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const boxes = [];
    const hit = (b) => { for (const o of boxes) if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return true; return false; };
    if (Ly.grat) {
      ctx.font = '10px ' + SANS; ctx.fillStyle = 'rgba(50,80,105,0.8)'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      for (let lon = -10; lon <= 150; lon += 10) { const x = SX(MX(lon)); if (x > 0 && x < vw) ctx.fillText((lon < 0 ? '西経' + -lon : '東経' + lon) + '°', x + 3, Math.max(2, SY(0) + 2)); }
      for (let lat = -10; lat <= 70; lat += 10) { const y = SY(MY(lat)); if (y > 0 && y < vh) ctx.fillText((lat < 0 ? '南緯' + -lat : '北緯' + lat) + '°', Math.max(2, SX(0) + 3), y + 2); }
    }
    // 国名など
    const nameBoxes = [], centered = new Set();
    const owned = c => state.sel?.type === 'nation' && state.sel.id === c.nation;
    const routePort = c => state.tool === 'sea' && reach.ports.has(c.id);
    if (state.mode === 'unit' ? Ly.cityName : Ly.nationName) {
      for (const L of labels) {
        const st = L.style;
        if (lv === 0 && state.sel?.type === 'nation' && L.nation !== state.sel.id && L.s * s < 17) continue;
        let px = L.s * s * 0.84;
        const minPx = st === 'nation' ? (L.main ? 9.5 : 11) : 9.5, maxPx = st === 'nation' ? 42 : 17;
        // 遠景でも面積の大きな本領の短い国名を残す。
        if (lv === 0 && st === 'nation' && L.main && L.cells * s * s * cellW * cellH > 360 * L.chars.length) px = Math.max(10.5, px);
        if (px < minPx) continue;
        px = Math.min(px, L.main ? maxPx : 15);
        if (st === 'unit') {
          // 印と重なる場合は都市の横に名前を置く。
          const c = D.cities.find(c => c.name === L.text);
          if (Math.abs(MX(c.lon) - L.x) * s < (L.vert ? 1 : L.chars.length) * px * .6 + 7 &&
              Math.abs(MY(c.lat) - L.y) * s < (L.vert ? L.chars.length : 1) * px * .6 + 7) continue;
          if (SX(L.x) > 8 && SX(L.x) < vw - 8 && SY(L.y) > 8 && SY(L.y) < vh - 8) centered.add(c.id);
        }
        const x = SX(L.x), y = SY(L.y);
        if (x < -200 || x > vw + 200 || y < -100 || y > vh + 100) continue;
        const len = px * (L.chars.length * (1 + L.ls) - L.ls) / 2 + 2, hh = px * 0.62;
        const box = L.vert ? [x-hh,y-len,x+hh,y+len] : [x-len,y-hh,x+len,y+hh];
        if (W.research && (box[0]<0 || box[1]<0 || box[2]>vw || box[3]>vh)) {
          if (st==='unit') centered.delete(D.cities.find(c=>c.name===L.text)?.id);
          continue;
        }
        nameBoxes.push(box);
        if (st === 'nation' || st === 'unit') spaced(L.text, L.chars, x, y, px, L.ls, L.vert, L.color, 'rgba(250,246,235,0.72)', `700 ${px}px ${SERIF}`);
        else spaced(L.text, L.chars, x, y, px, Math.min(L.ls, 0.6), L.vert, st === 'minor' ? 'rgba(92,80,60,0.95)' : 'rgba(110,100,84,0.92)', 'rgba(250,246,235,0.6)', `italic 500 ${px}px ${SERIF}`);
      }
    }
    if (Ly.provName && lv >= 1 && state.mode === 'nation') {
      for (const L of provLabels) {
        let px = Math.min(L.s * s * 0.7, 15);
        if (px < 10) continue;
        const x = SX(L.x), y = SY(L.y);
        if (x < -100 || x > vw + 100 || y < -50 || y > vh + 50) continue;
        { const len = px * (L.chars.length * 1.25) / 2 + 2, b = [x - len, y - px * 0.62, x + len, y + px * 0.62]; let clash = false; for (const o of nameBoxes) if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) { clash = true; break; } if (clash) continue; }
        spaced(L.text, L.chars, x, y, px, 0.25, false, 'rgba(96,52,88,0.86)', 'rgba(250,246,235,0.6)', `600 ${px}px ${SANS}`);
      }
    }
    // 地図の外へ出る航路の名前
    if (Ly.off) {
      ctx.font = 'bold 11px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const r of D.routes.filter(r => r.offMap && activeLane(r))) {
        for (const [mx, my] of lanes.get(r.id).ends) {
          if (SX(mx) < -5 || SX(mx) > vw + 5 || SY(my) > vh + 5) continue;
          const x = Math.max(66, Math.min(vw - 66, SX(mx))), y = Math.min(vh - 42, SY(my) - 8);
          const msg = r.name + ' ' + r.months + 'か月';
          ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.strokeText(msg, x, y);
          ctx.fillStyle = laneColor.off; ctx.fillText(msg, x, y);
        }
      }
    }
    if (state.mode==='diff' && Ly.city) {
      for (const [id,old] of Object.entries(W.replacements)) {
        const a=W.previous.standard.byCity.get(old), b=D.byCity.get(id);
        const x=SX(MX(a.lon)),y=SY(MY(a.lat));
        ctx.beginPath(); ctx.moveTo(SX(MX(b.lon)),SY(MY(b.lat))); ctx.lineTo(x,y);
        ctx.moveTo(x-4,y-4);ctx.lineTo(x+4,y+4);ctx.moveTo(x-4,y+4);ctx.lineTo(x+4,y-4);
        ctx.strokeStyle='#982248';ctx.lineWidth=1.8;ctx.stroke();
      }
    }
    // 都市
    if (Ly.city) {
      const zf = Math.max(0.78, Math.min(1.45, 0.8 + 0.16 * Math.log2(s / 8)));
      const list = D.cities.map((c) => ({ c, x: SX(MX(c.lon)), y: SY(MY(c.lat)), cap: D.capital.get(c.nation) === c.id }))
        .filter((o) => o.x > -40 && o.x < vw + 40 && o.y > -20 && o.y < vh + 20)
        .sort((a, b) => (b.c.tier * 2 + (b.cap ? 1 : 0)) - (a.c.tier * 2 + (a.cap ? 1 : 0)));
      for (const o of list) {
        const t = Ly.tier ? o.c.tier : 1;
        const r = (t === 3 ? 6 : t === 2 ? 4.5 : 3.3) * zf;
        o.r = r;
        if (state.mode==='diff' && W.changeFor(o.c.id)!=='継続') {
          ctx.beginPath(); ctx.arc(o.x,o.y,r+2.8,0,6.3);
          ctx.strokeStyle=W.replacements[o.c.id]?'#982248':'#105951';ctx.lineWidth=1.8;ctx.stroke();
        }
        if (owned(o.c) || routePort(o.c)) {
          ctx.beginPath(); ctx.arc(o.x, o.y, r + 4, 0, 6.3);
          ctx.strokeStyle = '#fffce9'; ctx.lineWidth = 5; ctx.stroke();
          ctx.strokeStyle = nById.get(o.c.nation).color; ctx.lineWidth = 3; ctx.stroke();
        }
        const line = Ly.port && o.c.port ? '#1c6aa8' : '#2a1d10';
        ctx.lineWidth = t === 3 ? 1.8 : 1.4;
        ctx.strokeStyle = line; ctx.fillStyle = '#fffdf7';
        if (t === 3) { ctx.beginPath(); ctx.rect(o.x - r, o.y - r, 2 * r, 2 * r); ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 6.3); ctx.fill(); ctx.stroke(); }
        if (t >= 2 || o.cap) {
          ctx.fillStyle = o.cap ? '#b3261e' : line;
          const q = t === 3 ? r * 0.5 : t === 2 ? r * 0.45 : r * 0.5;
          ctx.beginPath(); if (t === 3) ctx.rect(o.x - q, o.y - q, 2 * q, 2 * q); else ctx.arc(o.x, o.y, q, 0, 6.3); ctx.fill();
        }
        boxes.push([o.x - r - 1, o.y - r - 1, o.x + r + 1, o.y + r + 1]);
        if (state.sel && state.sel.type === 'city' && state.sel.id === o.c.id) { ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(o.x, o.y, r + 5, 0, 6.3); ctx.stroke(); }
      }
      if (Ly.post && lv >= 1) {
        for (const p of W.posts) {
          const host = cById.get(p.host);
          if (!D.byCity.has(host.id)) continue;
          const x = SX(MX(p.lon)), y = SY(MY(p.lat));
          if (x < 0 || x > vw || y < 0 || y > vh) continue;
          ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = mix(nById.get(p.owner).color, '#000', 0.3); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill(); ctx.stroke();
          if (lv >= 2 && Ly.cityName) {
            ctx.font = '10.5px ' + SANS; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            const w = ctx.measureText(p.name).width, b = [x + 6, y - 6, x + 8 + w, y + 6];
            if (!hit(b)) { boxes.push(b); ctx.strokeStyle = 'rgba(255,253,247,0.85)'; ctx.lineWidth = 2.6; ctx.strokeText(p.name, x + 7, y); ctx.fillStyle = '#4a3d6b'; ctx.fillText(p.name, x + 7, y); }
          }
        }
      }
      if (Ly.cityName) {
        boxes.push(...nameBoxes);
        for (const o of list.sort((a,b) => Number(owned(b.c) || routePort(b.c)) - Number(owned(a.c) || routePort(a.c)))) {
          if (centered.has(o.c.id)) continue;
          if (lv === 0 && state.mode !== 'unit' && !owned(o.c) && !routePort(o.c) && state.sel?.id !== o.c.id) continue;
          if (state.mode === 'blank' && lv < 2 && !owned(o.c)) continue;
          const t = o.c.tier;
          const px = (t === 3 ? 13.5 : t === 2 ? 12.3 : 11.3) * Math.min(1.25, Math.max(0.92, zf));
          ctx.font = `${t === 3 || o.cap ? 700 : 500} ${px}px ${SANS}`;
          const focus = owned(o.c) || routePort(o.c) || state.sel?.id === o.c.id;
          const w = ctx.measureText(o.c.name).width, g = o.r + (focus ? 7 : 3);
          const cand = [[o.x + g, o.y - px * 0.55, 'left'], [o.x - g - w, o.y - px * 0.55, 'left'], [o.x - w / 2, o.y - g - px * 1.05, 'left'], [o.x - w / 2, o.y + g - 1, 'left']];
          if (focus) {
            for (const delta of [1, 2, 3]) {
              for (const dir of [-1, 1]) {
                const y = o.y - px * 0.55 + dir * delta * (px + 2);
                cand.push([o.x + g, y], [o.x - g - w, y]);
              }
            }
          }
          let placed = null;
          for (const [bx, by] of cand) { const b = [bx - 1, by, bx + w + 1, by + px * 1.1]; if (b[0] > 1 && b[2] < vw - 1 && b[1] > 1 && b[3] < vh - 1 && !hit(b)) { placed = b; break; } }
          const force = focus && o.x > 0 && o.x < vw && o.y > 0 && o.y < vh;
          if (!placed && force) {
            const bx = o.x + g + w < vw ? o.x + g : o.x - g - w;
            placed = [bx - 1, cand[0][1], bx + w + 1, cand[0][1] + px * 1.1];
          }
          if (!placed) continue;
          if (focus && Math.abs(placed[1] - o.y) > px * 1.5) {
            ctx.beginPath(); ctx.moveTo(o.x, o.y);
            ctx.lineTo(placed[0] < o.x ? placed[2] : placed[0], placed[1] + px * 0.5);
            ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke();
          }
          boxes.push(placed);
          ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.strokeStyle = 'rgba(255,253,247,0.9)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
          ctx.strokeText(o.c.name, placed[0] + 1, placed[1]);
          ctx.fillStyle = '#1f150b'; ctx.fillText(o.c.name, placed[0] + 1, placed[1]);
        }
      }
    }
    lastMs = performance.now() - t0;
    updateHud();
  }

  function updateHud() {
    const lv = level();
    $('hudLevel').textContent = ['L0 世界図', 'L1 地域図', 'L2 作戦図', 'L3 箱庭の距離'][lv];
    const kmPerPx = 111.32 / view.s;
    const nice = [50, 100, 200, 500, 1000, 2000, 5000].find((k) => k / kmPerPx >= 60) || 5000;
    $('hudScale').firstElementChild.style.width = nice / kmPerPx + 'px';
    $('hudScale').lastElementChild.textContent = nice.toLocaleString() + ' km（南北方向）';
  }

  // ───────── 当たり判定 ─────────
  function pick(sx, sy) {
    let best = null, bd = 11;
    if (state.layers.city) for (const c of D.cities) { const d = Math.hypot(SX(MX(c.lon)) - sx, SY(MY(c.lat)) - sy); if (d < bd) { bd = d; best = c; } }
    if (best) return { type: 'city', id: best.id };
    const mx = (sx - view.x) / view.s, my = (sy - view.y) / view.s;
    if (mx < 0 || my < 0 || mx > WORLD_W || my > WORLD_H) return null;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    let res = null;
    if (ctx.isPointInPath(landPath, mx, my, 'evenodd') && !ctx.isPointInPath(lakePath, mx, my, 'evenodd')) {
      for (let pi = 0; pi < P.length; pi++) {
        const b = provBox[pi];
        if (mx < b[0] || mx > b[2] || my < b[1] || my > b[3]) continue;
        if (ctx.isPointInPath(provPath[pi], mx, my, 'evenodd')) { res = { type: 'prov', pi }; break; }
      }
    }
    ctx.restore();
    return res;
  }
  function nameOfPick(h) {
    if (!h) return '';
    const c = h.type === 'city' ? D.byCity.get(h.id) : D.control[h.pi];
    if (!c) return P[h.pi].name + '（' + D.blanks[h.pi].name + '）';
    return titleOf(c.nation) + '　' + c.name + (h.type === 'city' ? '・' + TIER[c.tier] : ' の支配エリア');
  }

  // ───────── 欄 ─────────
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function popText(pop) {
    if(pop[0]===null) return '未設定';
    const f = (m) => { const man = Math.round(m * 100); if (man >= 10000) { const oku = Math.floor(man / 10000), rest = man % 10000; return oku + '億' + (rest ? rest.toLocaleString() + '万' : ''); } return man.toLocaleString() + '万'; };
    return (pop[0] === pop[1] ? '約 ' + f(pop[0]) : f(pop[0]) + '〜' + f(pop[1])) + '人';
  }
  const popSrc = (pop) => pop[0]===null ? '圏域別の推計値が不足' : (pop[2] === 'U' ? '利用者が提示した参考値（1600年前後の推計）' : '制作 AI の見立て（資料との照合は未了）');
  const bar = (v) => '<span class="bar' + (v >= 5 ? ' g' : '') + '">' + [1, 2, 3, 4, 5].map((i) => `<i class="${i <= v ? 'f' : ''}"></i>`).join('') + '</span>';
  const lnk = (type, id, text) => `<a class="lnk" data-t="${type}" data-id="${id}">${esc(text)}</a>`;
  const areaOf = (pred) => P.reduce((a, p, pi) => a + (pred(pi) ? T.area[pi] : 0), 0);
  const areaText = (km2) => (km2 >= 10000 ? '約 ' + (km2 / 10000).toFixed(km2 >= 1e6 ? 0 : 1) + ' 万 km²' : '約 ' + Math.round(km2 / 100) * 100 + ' km²');

  function showHome() {
    const st = D.stats;
    $('detail').innerHTML = `
      <h2 class="title">ユーラシア世界設計図</h2>
      <div class="kind">1582年・${esc(W.variants.find((x) => x.id === state.v).name)}の案</div>
      <p>天下布武、その先へ。<br>都市を一つ選び、どこまでがその城の領土かを確かめてください。</p>
      <dl><dt>都市</dt><dd>${st.cities}（都 ${st.tiers[3]}・府 ${st.tiers[2]}・城 ${st.tiers[1]}、うち港湾 ${st.ports}）</dd>
      <dt>国家</dt><dd>${st.nations}</dd><dt>地方</dt><dd>${st.areas}（駐留・反乱の単位）</dd><dt>支配エリア</dt><dd>${st.units}（各都市に一つ）</dd></dl>
      ${W.research ? '<h3>旧標準からの変更</h3><p>81都市から'+st.cities+'都市へ。「旧標準との差分」で追加された港や峠を探せます。薄紫は独自の地域勢力・共同体です。周囲の都市を取っても編入されません。</p>' : ''}
      ${D.nations.length === 1 ? '<h3>全都市を制圧</h3><p>'+ (W.research?'地域勢力・自然地域・対象外は残ります。':'「条件を満たす空白地を編入」で統一時の色を比較できます。')+'駐留の充足はこの設計図では判定しません。</p>' : `
      <h3>最初に試す</h3>
      <p>「支配エリア」で${lnk('city', state.v === 'S' ? 'nanjing' : 'busan', state.v === 'S' ? '南京' : '釜山')}を探し、「日本領にする」を押すと、隣の都市を残して国境が変わります。</p>
      ${D.cityCount.has('portugal') ? '<p>「航路」で' + lnk('nation', 'portugal', 'ポルトガル') + 'を選ぶと、各地の港から届く範囲が見えます。</p>' : ''}`}
      <h3>使い方</h3>
      <ul><li>ドラッグで移動、ホイールで拡大・縮小、ダブルクリックで拡大。</li>
      <li>国や都市をクリックすると、ここに詳しい説明が出ます。</li>
      <li>左の欄で、都市数の規模案・塗り分け・段階の活動範囲・表示するものを切り替えます。</li>
      <li>上の「国力の一覧」で、全国家の能力を表で比べられます。</li></ul>
      <div class="warnbox"><b>レビュー前の設計案です。</b>国境は 1582年ごろの版図を参考にした簡略な境界で、厳密な復元でも現代の国境でもありません。能力値（1〜5）と人口は、ゲームを設計するための初期案です。海岸線と湖は現代の形です。</div>`;
  }
  function showNation(id, pi) {
    const n = nById.get(id);
    const own = D.cities.filter((c) => c.nation === id);
    const cap = D.capital.get(id);
    const rel = W.relations.filter((r) => (r.a === id || r.b === id) && D.cityCount.has(r.a) && D.cityCount.has(r.b));
    const km2 = areaOf(i => D.owner[i] === id);
    const provs = [...new Set(P.map((p, i) => (D.control[i] && D.owner[i] === id ? D.eff[i] : -1)).filter((i) => i >= 0))];
    const regs = [...new Set(provs.map((i) => P[i].region))].map((r) => regById.get(r).name);
    const culs = [...new Set(P.map((p, i) => (D.control[i] && D.owner[i] === id ? p.culture : null)).filter(Boolean))].map((c) => culById.get(c).name);
    const nAreas = new Set(own.map((c) => D.areaOfProv[pIdx.get(c.prov)])).size;
    const here = pi !== undefined ? `<p class="hint">クリックした場所：${esc(W.areas[D.areaOfProv[pi]].name)}地方の${lnk('city', D.control[pi].id, D.control[pi].name)}領（${esc(culById.get(P[pi].culture).name)}文化圏）</p>` : '';
    const [weights, strategy] = W.strategy(n);
    const maritime = state.tool === 'sea';
    const list = own.map(c => `<div class="cityline">${lnk('city', c.id, c.name)}<small>${TIER[c.tier]}${c.port ? '・港' : ''}${c.id === cap ? '・首都' : ''}　${esc(W.areas[D.areaOfProv[D.cityProv.get(c.id)]].name)}地方</small></div>`).join('');
    $('detail').innerHTML = `
      <h2 class="title"><i style="background:${n.color}"></i>${esc(nationName(id))}</h2>
      <div class="kind">${own.length} 都市 ・ ${nAreas} 地方　${cap !== D.initialCapital.get(id) ? '移転先' : W.representatives?.includes(cap)?'代表拠点':'首都'}　${lnk('city', cap, D.byCity.get(cap).name)}</div>${here}
      ${maritime ? routeDetails() : ''}
      <h3>所有都市</h3>${list}
      <h3>拡張の傾向案</h3><p>${strategy}</p>
      <p class="hint">陸 ${weights[0]}　海 ${weights[1]}　港 ${weights[2]}　守備 ${weights[3]}　遠征距離 ${weights[4]}（各 1〜3）</p>
      <h3>国家情報</h3>
      <dl><dt>君主</dt><dd>${esc(n.ruler)}</dd>
      <dt>地域</dt><dd>${esc(regs.join('、'))}</dd>
      <dt>文化圏</dt><dd>${esc(culs.join('、'))}</dd>
      <dt>初期人口</dt><dd>${popText(n.pop)}<br><small style="color:#6d5f4b">${popSrc(n.pop)}</small></dd>
      <dt>領土の広さ</dt><dd>${areaText(km2)}<small style="color:#6d5f4b">（この地図での概算）</small></dd>
      <dt>AI の性格</dt><dd>${esc(n.persona)}</dd></dl>
      <h3>国力と軍事の特徴（1〜5 の初期案）</h3>
      <div class="bars">${W.factors.map((f, i) => `<span>${f.name}</span>${bar(n.r[i])}<b>${n.r[i]}</b>`).join('')}</div>
      <h3>ゲーム上の役割</h3><p>${esc(n.role)}</p>
      <h3>主な強み</h3><p>${esc(n.strong)}</p>
      <h3>主な弱み</h3><p>${esc(n.weak)}</p>
      ${rel.length ? `<h3>開始時の関係</h3><ul>${rel.map((r) => { const o = r.a === id ? r.b : r.a; return `<li>${esc(r.type)}：${lnk('nation', o, nById.get(o).label)}<small style="color:#6d5f4b">　${esc(r.note)}</small></li>`; }).join('')}</ul>` : ''}
      <h3>根拠と扱い</h3><div class="basis">${esc(n.basis)}</div>`;
  }
  function showCity(id) {
    const c = D.byCity.get(id), n = nById.get(c.nation), p0 = P[pIdx.get(c.prov)];
    const r = regById.get(p0.region);
    const posts = W.posts.filter((x) => x.host === id);
    $('detail').innerHTML = `
      <h2 class="title"><i style="background:${n.color}"></i>${esc(c.name)}</h2>
      <div class="kind">${W.representatives?.includes(id) ? '代表拠点' : '都市'}${D.capital.get(c.nation) === id ? '（' + esc(n.label) + (W.representatives?.includes(id)?'の本拠）':'の都）') : ''}</div>
      <div><span class="tag">${TIER[c.tier]}</span>${c.port ? '<span class="tag port">港湾</span>' : '<span class="tag">内陸</span>'}${c.works.map((w) => `<span class="tag work">技の拠点：${WORKS[w]}</span>`).join('')}</div>
      <dl><dt>所属国家</dt><dd>${lnk('nation', n.id, nationName(n.id))}（${D.cityCount.get(n.id)} 都市）</dd>
      <dt>初期所属</dt><dd>${esc(nById.get(c.initial).name)}${c.initial !== c.nation ? ' ・ 残り ' + (D.cityCount.get(c.initial) || 0) + ' 都市' : ''}</dd>
      <dt>地方</dt><dd>${esc(W.areas[D.areaOfProv[pIdx.get(c.prov)]].name)}</dd>
      <dt>支配エリア</dt><dd>${P.filter((_,i) => D.control[i] === c).map(q => esc(q.name)).join('、')}<br>${areaText(areaOf(i => D.control[i] === c))}</dd>
      <dt>陸の隣接</dt><dd>${[...D.adjacent.get(id)].map(k => lnk('city', k, D.byCity.get(k).name)).join('、') || 'なし'}</dd>
      <dt>文化圏</dt><dd>${esc(culById.get(p0.culture).name)}</dd>
      <dt>地域・段階</dt><dd>${esc(r.name)}（${esc(W.stages[r.stage - 1].name)}から）</dd>
      <dt>格</dt><dd>${TIER[c.tier]}（${['', '小', '中', '大'][c.tier]}）</dd>
      <dt>登場する案</dt><dd>${W.variants.filter((x) => W.variantOrder[c.v] <= W.variantOrder[x.id]).map((x) => x.name.replace('（推奨）', '')).join('・')}</dd>
      <dt>位置</dt><dd>${c.lon >= 0 ? '東経' : '西経'} ${Math.abs(c.lon).toFixed(1)}°、${c.lat >= 0 ? '北緯' : '南緯'} ${Math.abs(c.lat).toFixed(1)}°</dd></dl>
      ${c.nation !== 'oda' ? '<button id="takeCity" class="action">日本領にする</button>' : '<p class="hint">織田家の支配エリアです。</p>'}
      ${W.research ? '<h3>旧標準との比較</h3><p>'+W.changeFor(c.id)+(W.replacements[c.id]?'（旧拠点　'+esc(W.previous.standard.byCity.get(W.replacements[c.id]).name)+'）':'')+(W.previous.standard.cityCount.has(c.initial)?'':' ・ 追加勢力')+'</p>' : ''}
      <h3>地理的・歴史的な特徴</h3><p>${esc(c.feat)}</p>
      <h3>経済・軍事上の役割</h3><p>${esc(c.role)}</p>
      ${posts.length ? `<h3>商館</h3><ul>${posts.map((x) => `<li>${esc(x.name)}（${esc(nById.get(x.owner).label)}）<small style="color:#6d5f4b">　${esc(x.note)}</small></li>`).join('')}</ul>` : ''}`;
  }
  function routeDetails() {
    const list = reach.routes.filter(visibleLane);
    return `<h3>出航できる航路　${list.length} / ${reach.routes.length} 本を表示</h3>
      <p>航海 ${reach.nav} 段 ・ 遠洋${reach.global ? '可' : '不可'} ・ 自国港 ${reach.ports.size} か所</p>
      <p class="hint">港を得るごとに再判定。月数は比較用の仮値。</p>
      ${!reach.ports.size ? '<p>出航できる自国港がありません。' + (state.routeNation === 'oda' ? '「日本統一後」を選ぶと港を得た状態を試せます。' : '') + '</p>' : ''}
      ${list.slice().sort((a,b) => b.global - a.global).map(r => {
        const [a,b] = reach.ports.has(r.from) ? [r.from,r.to] : [r.to,r.from];
        return `<div class="route"><span>${W.endpoint(a)} ${reach.ports.has(b) ? '↔' : '→'} ${W.endpoint(b)}
          <small style="color:${laneColor[r.type]}">${W.laneNames[r.type]} ・ ${r.name}</small></span><b>${r.months}か月</b></div>`;
      }).join('')}`;
  }
  function showWild(pi) {
    const p = P[pi], b = D.blanks[pi];
    const possible = b.gates.length > 0;
    $('detail').innerHTML = `
      <h2 class="title"><i style="background:${b.color}"></i>${esc(p.name)}</h2>
      <div class="kind">${b.type}　${b.name}</div>
      <dl><dt>初期状態</dt><dd>${esc(b.initial)}</dd>
      <dt>現在</dt><dd>${b.joined ? titleOf(b.joined) + 'に編入' : '初期のまま'}</dd>
      <dt>通行</dt><dd>${b.travel}</dd><dt>施設建設</dt><dd>不可</dd>
      <dt>直接征服</dt><dd>不可</dd><dt>駐留・反乱</dt><dd>対象外</dd>
      <dt>統一条件</dt><dd>算入しない</dd><dt>広さ</dt><dd>${areaText(T.area[pi])}</dd></dl>
      <h3>${W.research?'この範囲を残す理由':'編入条件の推奨案'}</h3>
      ${b.reason?'<p>'+esc(b.reason)+'</p>':''}
      <p>${possible ? b.gates.map(id => lnk('city',id,D.byCity.get(id).name)).join(' と ') + ' を同じ国が支配し、少なくとも一方が初期所有国から移ったとき。条件を失えば戻ります。' : '編入なし。統一後もこの分類のまま。'}</p>
      ${possible ? '<p>「条件を満たす空白地を編入」を有効にすると、条件成立時に国家図で同じ国の色になります。空白地図は元の分類を示します。</p>' : ''}`;
  }
  function select(sel, pi) {
    if (sel?.type === 'nation' && !D.cityCount.has(sel.id)) sel = state.tool === 'sea' ? { type: 'nation', id: 'oda' } : null;
    if (sel?.type === 'city' && !D.byCity.has(sel.id)) sel = null;
    if (sel?.type === 'wild' && !D.blanks[sel.pi]) sel = null;
    state.sel = sel;
    if (sel?.type === 'nation') state.routeNation = sel.id;
    if (sel?.type === 'city') state.routeNation = D.byCity.get(sel.id).nation;
    reach = W.reach(D, state.routeNation, state.learned);
    $('right').scrollTop = 0;
    if (!sel) showHome(); else if (sel.type === 'nation') showNation(sel.id, pi); else if (sel.type === 'city') showCity(sel.id); else showWild(sel.pi);
    $('nationPick').value = sel?.type === 'nation' ? sel.id : state.tool === 'sea' ? state.routeNation : '';
    $('cityPick').value = sel?.type === 'city' ? sel.id : '';
    $('blankPick').value = sel?.type === 'wild' ? String(sel.pi) : '';
    document.querySelectorAll('.nrow').forEach((e) => e.classList.toggle('on', !!sel && sel.type === 'nation' && e.dataset.id === sel.id));
    writeHash(); requestDraw();
  }
  function flyTo(sel) {
    if (sel.type === 'city') { const c = cById.get(sel.id); const d = 7; fitBox([c.lon - d / K, c.lat - d * 0.6, c.lon + d / K, c.lat + d * 0.6]); } else if (sel.type === 'nation') {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      P.forEach((p, pi) => { if (D.owner[pi] === sel.id) { const b = provBox[pi]; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); } });
      if (x1 > x0) fitBox([x0 / K + win.lon0, win.lat1 - y1, x1 / K + win.lon0, win.lat1 - y0], 60);
    }
  }
  $('detail').addEventListener('click', (e) => { const a = e.target.closest('a.lnk'); if (a) { const sel = { type: a.dataset.t, id: a.dataset.id }; select(sel); flyTo(sel); }
    if (e.target.id === 'takeCity') capture(state.sel.id); });

  function seg(el, items, cur, on) {
    el.innerHTML = items.map(([k, name]) => `<button data-k="${k}" class="${String(k) === String(cur) ? 'on' : ''}">${name}</button>`).join('');
    el.onclick = (e) => { const b = e.target.closest('button'); if (b) on(b.dataset.k); };
  }
  function refresh(sel = state.sel) {
    rebuild(); select(sel);
  }
  function changeTrial(taken, annex, sel) {
    const t = trial();
    if (t.annex !== annex || t.taken.size !== taken.size || [...taken].some(id => !t.taken.has(id))) {
      t.past.push({ taken: t.taken, annex: t.annex });
      Object.assign(t, { taken, annex });
    }
    refresh(sel);
  }
  function acquire(ids, sel) {
    const taken = new Set(trial().taken);
    for (const id of ids) if (D.byCity.get(id).initial !== 'oda') taken.add(id);
    changeTrial(taken, trial().annex, sel);
  }
  function capture(id) {
    if (state.tool === 'sea') {
      for (const key of ['lane','deep','off']) state.layers[key] = false;
      buildStatic();
    }
    state.mode = 'nation'; state.tool = 'take';
    acquire([id], { type: 'city', id });
  }
  function switchScale(k) {
    state.v = k; state.learned = false; refresh(state.tool === 'sea' ? { type: 'nation', id: state.routeNation } : null);
  }
  function switchTool(k) {
    state.tool = k;
    for (const key of ['lane', 'deep', 'off']) state.layers[key] = k === 'sea';
    if (k !== 'view') state.mode = 'nation';
    buildStatic();
    refresh(k === 'sea' ? { type: 'nation', id: state.routeNation } : state.sel);
    if (k === 'sea') fitView('all');
  }
  function nationPick(id) {
    if (!id) return select(null);
    if (id === 'jp') {
      acquire(D.japan, { type: 'nation', id: 'oda' });
    } else select({ type: 'nation', id });
    if (state.tool === 'sea') fitView('all'); else flyTo(state.sel);
  }
  $('nationPick').onchange = e => nationPick(e.target.value);
  $('tour').onclick = e => { if (e.target.dataset.id) nationPick(e.target.dataset.id); };
  $('cityPick').onchange = e => {
    if (!e.target.value) return select(null);
    select({ type: 'city', id: e.target.value }); flyTo(state.sel);
  };
  $('blankPick').onchange = e => {
    if (!e.target.value) return select(null);
    const pi = +e.target.value;
    select({ type: 'wild', pi });
    const [x0,y0,x1,y1] = provBox[pi];
    fitBox([x0/K+win.lon0, win.lat1-y1, x1/K+win.lon0, win.lat1-y0], 70);
  };
  $('undo').onclick = () => {
    const t = trial();
    if (t.past.length) Object.assign(t, t.past.pop());
    if (!D.cities.some(c => c.port && (c.initial === 'oda' || t.taken.has(c.id)))) state.learned = false;
    refresh();
  };
  $('reset').onclick = () => {
    state.learned = false; state.mode = 'nation';
    changeTrial(new Set(), false, null);
  };
  $('unite').onclick = () => {
    state.mode = 'nation'; acquire(D.japan, { type: 'nation', id: 'oda' }); fitView('jp');
  };
  $('allCities').onclick = () => {
    state.mode = 'nation'; acquire(D.cities.map(c => c.id), null); fitView('all');
  };
  $('annex').onchange = e => {
    state.mode = 'nation'; changeTrial(trial().taken, e.target.checked, state.sel);
  };
  $('testJapan').onclick = () => nationPick('jp');
  $('learn').onchange = e => {
    state.learned = e.target.checked;
    select({ type: 'nation', id: 'oda' }); fitView('all');
  };
  function buildPanels() {
    seg($('edition'), [['M','旧設計（3案）'],['R','調査反映案']], W.research?'R':'M', k=>{
      if ((k==='R')===!!W.research) return;
      const camera=[view.x,view.y,view.s].join(',');
      const mode=state.mode==='diff'?'nation':state.mode;
      location.hash='v='+k+'&mode='+mode+'&camera='+camera;
      location.reload();
    });
    $('edition').title='新旧を切り替えると現在の試行を終了し、同じ位置の初期配置を開きます';
    $('segVariant').hidden=!!W.research;
    seg($('segVariant'), W.variants.map((v,i) => [v.id, v.name.replace('（推奨）','') + ' ' + initialStats[i].cities]), state.v, switchScale);
    seg($('tools'), [['view','閲覧'],['take','仮想征服'],['sea','航路']], state.tool, switchTool);
    $('variantNote').textContent = (W.research?'初期配置　':'旧案を比較　') + D.stats.cities + ' 都市・' + D.stats.units + ' 支配エリア';
    const sea = state.tool === 'sea', t = trial();
    $('scenario').hidden = state.tool !== 'take';
    $('routes').hidden = !sea;
    $('tour').hidden = state.tool === 'take';
    for (const btn of $('tour').children) btn.disabled = !D.cityCount.has(btn.dataset.id);
    $('annexRow').hidden = W.research || state.tool !== 'take' && state.mode !== 'blank' && !t.annex;
    $('annex').checked = t.annex;
    $('undo').disabled = !t.past.length;
    $('testJapan').hidden = D.united;
    $('learn').checked = state.learned;
    $('learn').disabled = !D.cities.some(c => c.nation === 'oda' && c.port);
    $('blankPick').hidden = state.mode !== 'blank';
    $('blankPick').innerHTML = '<option value="">空白地を探す</option>' + D.blanks.map((b,i) =>
      b ? `<option value="${i}">${b.type}　${esc(P[i].name)}</option>` : '').join('');
    $('nationPick').innerHTML = '<option value="">国家を選択</option>' +
      (sea && !D.united ? '<option value="jp">日本統一後（仮想征服を適用）</option>' : '') +
      D.nations.map(n => `<option value="${n.id}">${esc(nationName(n.id))}　${D.cityCount.get(n.id)} 都市</option>`).join('');
    $('cityPick').innerHTML = '<option value="">都市を探す（選択のみ）</option>' +
      D.cities.map(c => `<option value="${c.id}">${esc(c.name)}　／　${titleOf(c.nation)}</option>`).join('');
    const count = D.cityCount.get('oda');
    $('tally').innerHTML = `<strong>${D.united ? '日本' : '織田家'}　${count} / ${D.cities.length} 都市</strong>　残存 ${D.nations.length} 国` +
      (t.annex ? ' ・ 編入 ' + D.blanks.filter(b => b?.joined).length + ' 地域' : '') +
      (count === D.cities.length ? '<br>全都市を制圧（駐留は未判定）' : '');
    const all = initialStats;
    const cur = W.variants.findIndex((v) => v.id === state.v);
    const cell = (vals) => vals.map((x, i) => `<td class="${i === cur ? 'cur' : ''}">${x}</td>`).join('');
    $('statsTable').innerHTML = `<thead><tr><th>都市数</th>${W.variants.map((v, i) => `<th data-k="${v.id}" class="${i === cur ? 'cur' : ''}">${v.name.replace('（推奨）', '')}</th>`).join('')}</tr></thead><tbody>` +
      W.regions.map((r, ri) => `<tr><td>${r.name}</td>${cell(all.map((s) => s.byRegion[ri].cities))}</tr>`).join('') +
      `<tr class="total"><td>都市の合計</td>${cell(all.map((s) => s.cities))}</tr>` +
      `<tr><td>うち 都／府／城</td>${cell(all.map((s) => s.tiers[3] + '/' + s.tiers[2] + '/' + s.tiers[1]))}</tr>` +
      `<tr><td>うち 港湾</td>${cell(all.map((s) => s.ports))}</tr>` +
      `<tr class="sep"><td>国家の数</td>${cell(all.map((s) => s.nations))}</tr>` +
      `<tr><td>地方の数</td>${cell(all.map((s) => s.areas))}</tr>` +
      `<tr><td>支配エリア</td>${cell(all.map((s) => s.units))}</tr></tbody>`;
    $('statsTable').onclick = (e) => { const th = e.target.closest('th[data-k]'); if (th) switchScale(th.dataset.k); };
    seg($('segMode'), MODES, state.mode, (k) => { state.mode = k; refresh(); });
    $('modeLegend').innerHTML = state.mode==='diff' ?
      '<span style="color:#105951">● 青緑　旧空白から攻略対象へ</span><span style="color:#965515">● 黄　旧領内に拠点追加</span><span style="color:#982248">● 紅　代表地変更（×は旧位置）</span><span>紫破線　旧支配境界 ／ 実線　新境界</span>' :
      state.mode === 'blank' ? Object.entries(W.blankTypes).map(([k,b]) => `<span class="chip"><i style="background:${b.color}"></i>${k} ${b.name}</span>`).join('')
      : state.mode === 'unit' ? '隣り合う支配エリアを色分け。選択で対応都市を表示。'
      : state.mode === 'culture' ? W.cultures.map((c) => `<span class="chip"><i style="background:${mix(c.color, PAPER, 0.3)}"></i>${c.name}</span>`).join('')
      : state.mode === 'region' ? W.regions.map((r) => `<span class="chip"><i style="background:${mix(REGION_COLOR[r.id], PAPER, 0.32)}"></i>${r.name}</span>`).join('')
      : state.mode === 'area' ? '地方は駐留・反乱の管理単位です。' : '国家色は飛び地も共通。都市を選ぶと支配エリアを強調。';
    seg($('segStage'), [[0, 'なし'], [1, '日本'], [2, '東アジア'], [3, '世界']], state.stage, (k) => { state.stage = +k; buildPanels(); select(state.sel); });
    $('stageNote').textContent = state.stage ? `${W.stages[state.stage - 1].name}：${W.stages[state.stage - 1].note}。範囲の外を薄くし、境を赤い線で示します。` : '段階を選ぶと、その段階までに動ける範囲だけを濃く表示します。';
    // 国家の一覧
    let html = '';
    W.regions.forEach((r) => {
      const ns = D.nations.filter((n) => { const c = cById.get(D.capital.get(n.id)); return P[pIdx.get(c.prov)].region === r.id; });
      if (!ns.length) return;
      html += `<h3>${r.name}</h3>` + ns.map((n) => `<div class="nrow${state.sel && state.sel.type === 'nation' && state.sel.id === n.id ? ' on' : ''}" data-id="${n.id}"><i style="background:${n.color}"></i>${esc(titleOf(n.id))}<span class="c">${D.cityCount.get(n.id)} 都市</span></div>`).join('');
    });
    $('nationList').innerHTML = html;
    $('nationCount').textContent = `（${D.nations.length}）`;
  }
  $('nationList').addEventListener('click', (e) => { const r = e.target.closest('.nrow'); if (r) nationPick(r.dataset.id); });

  function buildStatic() {
    $('layers').innerHTML = LAYERS.map(([k, name, , wide]) => `<label class="${wide ? 'wide' : ''}"><input type="checkbox" data-k="${k}" ${state.layers[k] ? 'checked' : ''}>${name}</label>`).join('');
    $('seaChecks').innerHTML = LAYERS.filter(([k]) => ['lane','deep','off','road'].includes(k)).map(([k,name]) =>
      `<label><input type="checkbox" data-k="${k}" ${state.layers[k] ? 'checked' : ''}>${name}</label>`).join('') +
      '<span class="wide" style="grid-column:1/3;color:#126c90">青 実線＝沿岸 ／ 破線＝地域横断</span><span style="grid-column:1/3;color:#972660">紫 破線＝遠洋 ／ 朱 一点鎖線＝地図外</span>';
    $('layers').onchange = $('seaChecks').onchange = e => {
      state.layers[e.target.dataset.k] = e.target.checked; buildStatic(); select(state.sel);
    };
    $('jump').innerHTML = VIEWS.map(([k, name]) => `<button data-k="${k}">${name}</button>`).join('');
    $('jump').onclick = (e) => { const b = e.target.closest('button'); if (b) fitView(b.dataset.k); };
    $('legend').innerHTML = `
      <div class="row"><canvas id="lg1" width="20" height="20"></canvas>都（大きな都市）</div>
      <div class="row"><canvas id="lg2" width="20" height="20"></canvas>府（中くらいの都市）</div>
      <div class="row"><canvas id="lg3" width="20" height="20"></canvas>城（小さな都市）</div>
      <div class="row"><canvas id="lg4" width="20" height="20"></canvas>青い縁＝港湾　赤い芯＝その国の都</div>
      <div class="row"><canvas id="lg5" width="20" height="20"></canvas>商館（他国の領内の交易拠点）</div>
      <div class="row"><canvas id="lg6" width="34" height="12"></canvas>国境　<canvas id="lg7" width="34" height="12"></canvas>地方の境界</div>
      <div class="row"><canvas id="lg12" width="34" height="12"></canvas>支配エリアの境界</div>
      <div class="row"><canvas id="lg8" width="34" height="12"></canvas>主要街道　<canvas id="lg9" width="34" height="12"></canvas>沿岸の航路</div>
      <div class="row"><canvas id="lg10" width="34" height="12"></canvas>地域横断　<canvas id="lg11" width="34" height="12"></canvas>地図の外へ</div>`;
    const g = (id) => $(id).getContext('2d');
    const sym = (c, t, port, cap) => {
      const r = t === 3 ? 6 : t === 2 ? 4.5 : 3.3, line = port ? '#1c6aa8' : '#2a1d10';
      c.lineWidth = 1.5; c.strokeStyle = line; c.fillStyle = '#fffdf7'; c.beginPath();
      if (t === 3) c.rect(10 - r, 10 - r, 2 * r, 2 * r); else c.arc(10, 10, r, 0, 6.3);
      c.fill(); c.stroke();
      if (t >= 2 || cap) { c.fillStyle = cap ? '#b3261e' : line; c.beginPath(); const q = r * 0.48; if (t === 3) c.rect(10 - q, 10 - q, 2 * q, 2 * q); else c.arc(10, 10, q, 0, 6.3); c.fill(); }
    };
    sym(g('lg1'), 3); sym(g('lg2'), 2); sym(g('lg3'), 1); sym(g('lg4'), 2, true, true);
    { const c = g('lg5'); c.fillStyle = '#fffdf7'; c.strokeStyle = '#2b6f8a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(10, 6); c.lineTo(14, 10); c.lineTo(10, 14); c.lineTo(6, 10); c.closePath(); c.fill(); c.stroke(); }
    const ln = (id, color, w, dash) => { const c = g(id); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.moveTo(2, 6); c.lineTo(32, 6); c.stroke(); };
    ln('lg6', '#3a2a1b', 1.8, []); ln('lg7', 'rgba(104,58,96,0.85)', 1.3, [5, 2.4]); ln('lg12', 'rgba(92,74,54,0.7)', 1, [1.2, 2.6]); ln('lg8', 'rgba(128,74,30,0.9)', 1.4, [4.5, 2.5]);
    ln('lg9', laneColor.coast, 1.4, []); ln('lg10', 'rgba(32,96,150,0.8)', 1.4, [6, 3.5]); ln('lg11', 'rgba(150,60,40,0.8)', 1.4, [6, 3, 1.5, 3]);
  }

  function showTable() {
    const fs = W.factors;
    let sortKey = null;
    const render = () => {
      let rows = D.nations.map((n) => ({ n, cities: D.cityCount.get(n.id), reg: P[pIdx.get(cById.get(D.capital.get(n.id)).prov)].region }));
      if (sortKey !== null) rows.sort((a, b) => (sortKey === 'c' ? b.cities - a.cities : sortKey === 'p' ? b.n.pop[1] - a.n.pop[1] : b.n.r[sortKey] - a.n.r[sortKey]));
      let body = '', last = null;
      for (const r of rows) {
        if (sortKey === null && r.reg !== last) { body += `<tr class="grp"><td colspan="${5 + fs.length}">${regById.get(r.reg).name}</td></tr>`; last = r.reg; }
        body += `<tr class="row" data-id="${r.n.id}"><td><span class="chip"><i style="background:${r.n.color}"></i>${esc(nationName(r.n.id))}</span></td><td>${esc(r.n.ruler)}</td><td class="n">${r.cities}</td><td>${popText(r.n.pop)}${r.n.pop[2] === 'U' ? '' : ' *'}</td>` +
          r.n.r.map((v) => `<td class="n r${v}">${v}</td>`).join('') + `<td class="wrap">${esc(r.n.role)}</td></tr>`;
      }
      $('sheetBody').innerHTML = `<h2>国力と軍事の特徴の一覧（${W.variants.find((v) => v.id === state.v).name}・${D.nations.length} 国）</h2>
        <p>数値は 1〜5 の相対評価で、歴史上の確定値ではなく<b>ゲーム設計のための初期案</b>です。合計で順位を付けるためのものではありません。見出しを押すと並べ替えます。人口の * は制作 AI の見立て（資料との照合は未了）、無印は利用者が提示した参考値です。</p>
        <table><thead><tr><th data-s="">国家</th><th>君主</th><th class="n" data-s="c">都市</th><th data-s="p">人口の規模</th>${fs.map((f, i) => `<th class="n" data-s="${i}">${f.name}</th>`).join('')}<th>ゲーム上の役割</th></tr></thead><tbody>${body}</tbody></table>`;
    };
    render();
    $('sheetBody').onclick = (e) => {
      const th = e.target.closest('th[data-s]');
      if (th) { const k = th.dataset.s; sortKey = k === '' ? null : k === 'c' || k === 'p' ? k : +k; render(); return; }
      const tr = e.target.closest('tr.row');
      if (tr) { $('overlay').hidden = true; const sel = { type: 'nation', id: tr.dataset.id }; select(sel); flyTo(sel); }
    };
    $('overlay').hidden = false;
  }
  $('btnTable').onclick = showTable;
  $('btnHelp').onclick = () => select(null);
  $('sheetClose').onclick = () => { $('overlay').hidden = true; };
  $('overlay').onclick = (e) => { if (e.target.id === 'overlay') $('overlay').hidden = true; };
  $('toggleLeft').onclick = () => { document.body.classList.toggle('noleft'); resize(); };
  $('zoomIn').onclick = () => zoomAt(vw / 2, vh / 2, 1.5);
  $('zoomOut').onclick = () => zoomAt(vw / 2, vh / 2, 1 / 1.5);
  $('zoomAll').onclick = () => fitView('all');

  // ───────── 操作 ─────────
  const ptrs = new Map();
  let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); moved = 0; cv.classList.add('drag'); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) { hover(e.offsetX, e.offsetY); return; }
    const dx = e.offsetX - p[0], dy = e.offsetY - p[1];
    ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (ptrs.size === 1) { moved += Math.abs(dx) + Math.abs(dy); view.x += dx; view.y += dy; clampView(); requestDraw(); } else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
      pinch = d; moved = 99;
    }
    $('tip').hidden = true;
  });
  const up = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId); cv.classList.remove('drag');
    if (e.type === 'pointerup' && moved < 5 && ptrs.size === 0) {
      const h = pick(e.offsetX, e.offsetY);
      $('tip').hidden = true;
      if (!h) { select(null); return; }
      const c = h.type === 'city' ? D.byCity.get(h.id) : D.control[h.pi];
      if (!c) select({ type: 'wild', pi: h.pi });
      else if (state.tool === 'take') capture(c.id);
      else if (state.tool === 'sea') select({ type: 'nation', id: c.nation }, h.pi);
      else if (h.type === 'city' || state.mode === 'unit') select({ type: 'city', id: c.id });
      else select({ type: 'nation', id: c.nation }, h.pi);
    }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { $('tip').hidden = true; });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
  cv.addEventListener('dblclick', (e) => zoomAt(e.offsetX, e.offsetY, 1.8));
  let hoverT = 0;
  function hover(x, y) {
    const now = performance.now();
    if (now - hoverT < 40) return;
    hoverT = now;
    const h = pick(x, y), tip = $('tip');
    const mx = (x - view.x) / view.s, my = (y - view.y) / view.s;
    const lon = mx / K + win.lon0, lat = win.lat1 - my;
    $('hudPos').textContent = mx >= 0 && my >= 0 && mx <= WORLD_W && my <= WORLD_H ? `${lon >= 0 ? '東経' : '西経'} ${Math.abs(lon).toFixed(1)}°　${lat >= 0 ? '北緯' : '南緯'} ${Math.abs(lat).toFixed(1)}°` : '';
    if (!h) { tip.hidden = true; return; }
    tip.textContent = nameOfPick(h); tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('overlay').hidden = true; } });

  // ───────── 番地（#…）に状態を残す ─────────
  function writeHash() {
    const off = LAYERS.filter(([k, , on]) => state.layers[k] !== on).map(([k]) => k);
    const q = ['v=' + state.v, 'mode=' + state.mode];
    if (state.tool !== 'view') q.push('tool=' + state.tool);
    if (state.tool === 'sea') q.push('nav=' + state.routeNation);
    if (trial().taken.size) q.push('taken=' + [...trial().taken].join(','));
    if (trial().annex) q.push('annex=1');
    if (state.learned) q.push('learn=1');
    if (state.stage) q.push('stage=' + state.stage);
    if (off.length || state.tool === 'sea') q.push('toggle=' + off.join(','));
    if (state.sel && state.sel.id) q.push('sel=' + state.sel.type + ':' + state.sel.id);
    if (state.sel?.type === 'wild') q.push('land=' + P[state.sel.pi].id);
    try { history.replaceState(null, '', '#' + q.join('&')); } catch (err) { /* file:// でも動くように無視 */ }
  }
  function readHash() {
    const q = new URLSearchParams(location.hash.slice(1));
    if (W.variants.some(v=>v.id===q.get('v'))) state.v = q.get('v');
    if (['sea','take'].includes(q.get('tool'))) state.tool = q.get('tool');
    if (nById.has(q.get('nav'))) state.routeNation = q.get('nav');
    const valid = new Set(W.derive(state.v).cities.filter(c => c.nation !== 'oda').map(c => c.id));
    trial().taken = new Set((q.get('taken') || '').split(',').filter(id => valid.has(id)));
    trial().annex = !W.research && q.has('annex'); state.learned = q.has('learn');
    if (MODES.some((m) => m[0] === q.get('mode'))) state.mode = q.get('mode');
    if (q.get('stage')) state.stage = Math.max(0, Math.min(3, +q.get('stage') || 0));
    (q.get('toggle') || '').split(',').forEach((k) => { if (k in state.layers) state.layers[k] = !state.layers[k]; });
    if (state.tool === 'sea' && !q.has('toggle')) state.layers.lane = state.layers.deep = state.layers.off = true;
    if (pIdx.has(q.get('land'))) return { sel: { type: 'wild', pi: pIdx.get(q.get('land')) }, view: q.get('view') };
    const sel = q.get('sel');
    return { sel: sel ? { type: sel.split(':')[0], id: sel.split(':')[1] } : null, view: q.get('view') };
  }

  // 自動の点検と画面写しのための入口
  window.WDV = {
    state, view,
    set(o) { Object.assign(state, o.v ? { v: o.v } : {}, o.mode ? { mode: o.mode } : {}, o.stage !== undefined ? { stage: o.stage } : {}); if (o.layers) Object.assign(state.layers, o.layers); buildStatic(); rebuild(); select(o.sel === undefined ? state.sel : o.sel); if (o.view) fitView(o.view); if (o.box) fitBox(o.box); },
    drawNow() { draw(); return lastMs; },
    info() { return { ms: lastMs, scale: view.s, level: level(), stats: D.stats, labels: labels.length, provLabels: provLabels.length }; },
    pick,
    inspect() {
      return { owner: D.owner, capital: Object.fromEntries(D.capital), count: Object.fromEntries(D.cityCount),
        routes: reach.routes.map(r => r.id), selected: state.sel, joined: D.blanks.filter(b => b?.joined).length };
    },
    labels() { return labels.map((l) => ({ t: l.text, s: +l.s.toFixed(2), ls: l.ls, v: l.vert, main: l.main, cells: l.cells, st: l.style })); },
  };

  const camera=new URLSearchParams(location.hash.slice(1)).get('camera')?.split(',').map(Number);
  const init = readHash();
  buildStatic();
  resize();
  rebuild();
  if (init.sel && (init.sel.type === 'wild' || (init.sel.type === 'nation' && nById.has(init.sel.id)) || (init.sel.type === 'city' && D.cities.some((c) => c.id === init.sel.id)))) select(init.sel); else select(null);
  if (init.view) fitView(init.view);
  if(camera?.length===3 && camera.every(Number.isFinite) && camera[2]>0) {
    [view.x,view.y,view.s]=camera; clampView(); requestDraw();
  }
})();
