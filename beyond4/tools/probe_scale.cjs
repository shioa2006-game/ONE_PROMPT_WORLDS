'use strict';
// Beyond の設計検討用の計測。ゲーム本体は変更しない。beyond4 で node --expose-gc tools/probe_scale.cjs
// 1) 現行 2 地図の規模　2) 日本を粗い格子にした場合の城下の広さ　3) 現行ロジックの処理時間
// 4) セーブ容量　5) 世界規模（合成格子）での現行方式と型付き配列方式の比較
for (const m of ['geo', 'era', 'world', 'game']) require('../js/' + m);
const {campaign} = require('./compare.cjs');
const now = () => Number(process.hrtime.bigint()) / 1e6;
const heap = () => { if (global.gc) global.gc(); return process.memoryUsage().heapUsed / 1048576; };
const stat = a => { const s = [...a].sort((x, y) => x - y); return {min: s[0], med: s[s.length >> 1], max: s.at(-1), sum: s.reduce((n, v) => n + v, 0)}; };
const out = {};

// ---- 1) 現行の 2 地図
for (const chapter of [1, 2]) {
  const before = heap(), t0 = now();
  const g = chapter === 1 ? new Reign() : new Reign(null, new Reign());
  const built = now() - t0, f = g.f, mb = heap() - before;
  const types = {};
  for (const t of f.tiles) types[t.type] = (types[t.type] || 0) + 1;
  const land = f.tiles.length - types.sea;
  const owned = f.tiles.filter(t => t.region != null).length;
  const sites = f.towns.map((_, i) => f.tiles.filter(t => t.region === i && t.distance <= 3.65 && t.town == null && t.type !== 'mountain').length);
  const best = kind => f.towns.map((_, i) => f.tiles.filter(t => t.region === i && t.distance <= 3.65 && t.town == null && t.type !== 'mountain' &&
    g.yieldAt(t, kind) === ({farm: 45, market: 24, barracks: 16})[kind]).length);
  const nearest = f.towns.map((a, i) => Math.min(...f.towns.filter((_, j) => j !== i).map(b => f.dist(f.tiles[a.key], f.tiles[b.key]))));
  // 全ての城の組の経路探索
  const times = [];
  for (const a of f.towns) for (const b of f.towns) if (a !== b) {
    const t = now(); f.path(a.key, b.key, g.routes('oda')); times.push(now() - t);
  }
  // 無操作で 60 か月。他国の開発・募兵・進軍を含む 1 か月の処理時間
  const idle = new Reign(JSON.parse(JSON.stringify(g.s))), turn = [];
  for (let i = 0; i < 60 && !idle.s.outcome; i++) { const t = now(); idle.end(); turn.push(now() - t); }
  out['map' + chapter] = {
    size: f.w + 'x' + f.h, tiles: f.tiles.length, land, types, towns: f.towns.length, ownedLand: owned, unownedLand: land - owned,
    landPerTown: Math.round(land / f.towns.length), buildSites: stat(sites), bestFarm: stat(best('farm')), bestMarket: stat(best('market')), bestBarracks: stat(best('barracks')),
    nearestTownTiles: stat(nearest.map(v => +v.toFixed(1))), buildMs: +built.toFixed(0), heapMB: +mb.toFixed(1), bytesPerTile: Math.round(mb * 1048576 / f.tiles.length),
    pathMs: {pairs: times.length, mean: +(stat(times).sum / times.length).toFixed(2), max: +stat(times).max.toFixed(2)},
    endMs: {months: turn.length, mean: +(stat(turn).sum / turn.length).toFixed(2), max: +stat(turn).max.toFixed(2)},
    armiesAfterIdle: idle.s.armies.length, plotsAfterIdle: Object.keys(idle.s.plots).length
  };
}

// 東アジア図（1 辺 約35km）の中の日本列島の広さ。九州〜東北の概略の範囲
{
  const f = new Field(2), a = Geo.data(f);
  let n = 0;
  for (const t of f.tiles) {
    const lon = a.west + (t.x + .5) * a.dx, lat = a.north - (t.y + .5) * a.dy;
    if (t.type !== 'sea' && lon >= 129.3 && lon <= 142.2 && lat >= 30.9 && lat <= 41.6 && !(lon < 130.9 && lat > 34.75)) n++;
  }
  out.japanInAsiaMap = {landTiles: n, note: '東経129.3〜142.2・北緯30.9〜41.6、朝鮮南岸を除く概算'};
}

console.error('粗い日本');
// ---- 2) 日本図（1 辺 約12km）を粗くした場合。割合 f で陸海と地形を集約し、同じ規則で城下を数える
{
  const src = Geo.create(1), a = Geo.data(src);
  out.coarseJapan = [];
  for (const [f, radius] of [[1, 3.65], [1.5, 3.65], [1.5, 3], [2, 3.65], [2, 3], [2, 2.5], [3, 3.65], [3, 2.5]]) {
    const w = Math.ceil(src.w / f), h = Math.ceil(src.h / f), type = new Array(w * h).fill('sea');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const votes = {}; let landCells = 0, cells = 0;
      for (let v = Math.floor(y * f); v < Math.min(src.h, Math.ceil((y + 1) * f)); v++)
        for (let u = Math.floor(x * f); u < Math.min(src.w, Math.ceil((x + 1) * f)); u++) {
          const t = src.tiles[v * src.w + u].type; cells++;
          if (t !== 'sea') { landCells++; votes[t] = (votes[t] || 0) + 1; }
        }
      if (landCells / cells >= .45) type[y * w + x] = Object.entries(votes).sort((p, q) => q[1] - p[1])[0][0];
    }
    const towns = Era.japan.map(([name, lon, lat]) => {
      const p = src.xy(lon, lat); return {name, x: Math.floor(p.x / f), y: Math.floor(p.y / f)};
    });
    const same = towns.length - new Set(towns.map(t => t.x + ',' + t.y)).size;
    const count = towns.map(() => 0);
    let land = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (type[y * w + x] === 'sea') continue;
      land++;
      let best = Infinity, who = -1;
      towns.forEach((t, i) => { const d = Math.hypot(t.x - x, t.y - y); if (d < best) { best = d; who = i; } });
      if (best > 0 && best <= radius && type[y * w + x] !== 'mountain') count[who]++;
    }
    const near = towns.map((p, i) => Math.min(...towns.filter((_, j) => j !== i).map(q => Math.hypot(p.x - q.x, p.y - q.y))));
    out.coarseJapan.push({kmPerTile: Math.round(12 * f), radius, grid: w + 'x' + h, land, sameTile: same,
      sites: stat(count), nearest: stat(near.map(v => +v.toFixed(1))), perTown: count.join(' ')});
  }
}

console.error('セーブ容量');
// ---- 4) セーブ容量
{
  const size = o => Buffer.byteLength(JSON.stringify(o));
  const jp = new Reign(), united = campaign(), asia = new Reign(null, united);
  const late = new Reign(JSON.parse(JSON.stringify(asia.s)));
  for (let i = 0; i < 60; i++) late.end();
  out.save = {japanStart: size(jp.s), japanUnited: size(united.s), asiaStart: size(asia.s), asiaStartDomesticPart: size(asia.s.legacy.domestic),
    asiaAfter60: size(late.s), historyPart: size(late.s.history), plotsAfter60: Object.keys(late.s.plots).length, armiesAfter60: late.s.armies.length};
}

// ---- 5) 世界規模の合成格子。東アジア図を縦横に並べ、タイル数だけを世界規模に合わせる（地理としては無意味）
{
  const src = Geo.create(2);
  for (const [kx, ky, label] of [[5, 2, 'ユーラシア 35km 相当'], [11, 5, '全球 24km 相当'], [14, 7, '全球 18km 相当']]) {
    const w = src.w * kx, h = src.h * ky, n = w * h;
    const code = new Uint8Array(n), names = ['sea', 'plain', 'coast', 'forest', 'mountain', 'river'];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) code[y * w + x] = names.indexOf(src.tiles[(y % src.h) * src.w + x % src.w].type);
    const row = {label, size: w + 'x' + h, tiles: n};
    console.error('合成格子', label, n);
    const from = code.findIndex(c => c === 1), to = n - 1 - [...code.subarray(n - 4000)].reverse().findIndex(c => c === 1);
    // a) 現行方式：タイルごとのオブジェクトと隣接配列
    if (n < 1.2e6) {
      const before = heap(), t0 = now();
      const f = Object.create(Field.prototype);
      f.w = w; f.h = h;
      f.tiles = Array.from(code, (c, i) => ({x: i % w, y: Math.floor(i / w), type: names[c], key: i}));
      for (const t of f.tiles) {
        t.around = [];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = f.at(t.x + dx, t.y + dy); if (q && (dx || dy)) t.around.push(q); }
      }
      row.objectBuildMs = Math.round(now() - t0); row.objectHeapMB = Math.round(heap() - before);
      console.error(' 現行方式の経路', row.objectBuildMs, row.objectHeapMB);
      const t1 = now(), route = f.path(from, to, {sea: 1.85, danger: new Map()});
      row.objectPathMs = Math.round(now() - t1); row.pathSteps = route.length;
      // 現行の領域割り当て（全陸タイル × 全都市）を 150 都市で
      const towns = Array.from({length: 150}, (_, i) => f.tiles[(i * 7919 * 13) % n]);
      const t2 = now(); let s = 0;
      for (const t of f.tiles) { if (t.type === 'sea') continue; let b = Infinity; for (const q of towns) { const d = f.dist(t, q); if (d < b) b = d; } s += b; }
      row.regionAssign150Ms = Math.round(now() - t2);
    }
    // b) 型付き配列：同じ移動費と同じ評価式の A*
    {
      const before = heap(), cost = [1.85, 1, 1, 1.6, 3.4, 2.1];
      const score = new Float64Array(n), prev = new Int32Array(n);   // 32bit にすると丸めで同じ更新を繰り返す
      let hk = new Float64Array(1 << 20), hv = new Int32Array(1 << 20);
      const run = (a, b) => {
        score.fill(Infinity); score[a] = 0; let size = 0, pops = 0;
        const bx = b % w, by = (b / w) | 0;
        const push = (k, v) => {
          if (size === hk.length) { const k2 = new Float64Array(size * 2), v2 = new Int32Array(size * 2); k2.set(hk); v2.set(hv); hk = k2; hv = v2; }
          let i = size++; while (i && hk[(i - 1) >> 1] > k) { hk[i] = hk[(i - 1) >> 1]; hv[i] = hv[(i - 1) >> 1]; i = (i - 1) >> 1; } hk[i] = k; hv[i] = v; };
        const pop = () => { const v = hv[0], k = hk[--size], u = hv[size]; let i = 0; for (;;) { let m = i * 2 + 1; if (m >= size) break; if (m + 1 < size && hk[m + 1] < hk[m]) m++; if (k <= hk[m]) break; hk[i] = hk[m]; hv[i] = hv[m]; i = m; } hk[i] = k; hv[i] = u; return v; };
        push(0, a);
        while (size) {
          const k = pop(); pops++;
          if (k === b) { let steps = 0; for (let j = b; j !== a; j = prev[j]) steps++; return {steps, pops}; }
          const x = k % w, y = (k / w) | 0, g0 = score[k];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= w || v >= h) continue;
            const j = v * w + u; let c = cost[code[j]];
            if (!code[j] && code[k]) c += 1.5;
            const g1 = g0 + c * (dx && dy ? Math.SQRT2 : 1);
            if (g1 >= score[j]) continue;
            score[j] = g1; prev[j] = k; push(g1 + Math.hypot(u - bx, v - by) * .6, j);
          }
        }
        return null;
      };
      console.error(' 型付き配列の経路');
      const t0 = now(), r = run(from, to);
      row.typedPathMs = Math.round(now() - t0); row.typedSteps = r.steps; row.typedPops = r.pops;
      // 近距離（40 マス程度）の経路。AI の出陣判断で多く使う距離
      const mid = from + 40 + 30 * w, t1 = now(); let k = 0;
      for (let i = 0; i < 50; i++) if (run(from, mid)) k++;
      row.typedShortPathMs = +((now() - t1) / 50).toFixed(2);
      row.typedHeapMB = Math.round(heap() - before + (code.length + score.byteLength + prev.byteLength) / 1048576);
    }
    (out.synthetic ||= []).push(row);
  }
}
console.log(JSON.stringify(out, null, 1));
