#!/usr/bin/env node
// Phase 0.6 の設計検討用の机上計算（読み取り専用）。
// 世界設計図の調査案R（136拠点・78勢力・54地方）を読み、攻略回数・地方の大きさ・必要な駐留の目安を数える。
// ゲーム本体の規則ではない。数値は docs/06 の初期案と GAME_SYSTEMS.md の仮値。結果は人間の体験の証明ではない。
//
//   node beyond4/lab/design-model/scale.cjs
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const DATA = path.resolve(__dirname, '../world-design/data');
const read = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const ctx = vm.createContext({ structuredClone });
for (const k of ['world', 'world_map', 'derive', 'territory', 'research', 'territory_1582', 'review'])
  vm.runInContext(read(path.join(DATA, k + '.js')), ctx, { filename: k + '.js' });
const W = ctx.WORLD_DESIGN;
const d = W.review('R');
const P = W.provinces;
const cities = d.cities;
const provOf = c => d.pIdx.get(c.prov);
const regionOf = c => P[provOf(c)].region;
const cultureOf = c => P[provOf(c)].culture;
const areaOf = c => d.areaOfProv[provOf(c)];
const nationName = id => (d.nById.get(id) || { name: id }).name;
const TIER = { 1: '城', 2: '府', 3: '都' };
const line = s => console.log(s);
const table = (head, rows) => {
  line('| ' + head.join(' | ') + ' |');
  line('|' + head.map(() => '---').join('|') + '|');
  for (const r of rows) line('| ' + r.join(' | ') + ' |');
  line('');
};

// 1. 地域ごとの構成
const regions = W.regions.map(r => r.id);
const byNation = new Map();
for (const c of cities) {
  if (!byNation.has(c.initial)) byNation.set(c.initial, []);
  byNation.get(c.initial).push(c);
}
const capitalOf = id => d.capital.get(id) || d.initialCapital.get(id);
line('## 1. 地域ごとの構成（調査案R）');
table(['地域', '段階', '拠点', '城/府/都', '港', '勢力（本拠の地域）', 'うち1拠点の勢力', '地方'], regions.map(rid => {
  const cs = cities.filter(c => regionOf(c) === rid);
  const ns = [...byNation.entries()].filter(([id]) => {
    const cap = cities.find(c => c.id === capitalOf(id));
    return cap && regionOf(cap) === rid;
  });
  const t = [1, 2, 3].map(k => cs.filter(c => c.tier === k).length).join('/');
  const areas = new Set(cs.map(areaOf));
  const r = W.regions.find(x => x.id === rid);
  return [r.name, r.stage, cs.length, t, cs.filter(c => c.port).length, ns.length, ns.filter(([, v]) => v.length === 1).length, areas.size];
}));

// 2. 勢力の大きさ
const sizes = [...byNation.values()].map(v => v.length);
const hist = {};
for (const n of sizes) hist[n] = (hist[n] || 0) + 1;
line('## 2. 勢力の拠点数の分布');
table(['拠点数', '勢力数', '拠点の合計'], Object.keys(hist).map(Number).sort((a, b) => a - b).map(n => [n, hist[n], n * hist[n]]));

// 3. 城攻めの回数の見積もり（日本の4拠点は除く）
// 服属：その勢力の拠点がすべて城攻めなしで取れる（服属→併合）。条件を満たすかは扱わないので、これは「減らせる最大」の見積もり。
// 地方の平定：首都を落とすと、首都と同じ地方で、その勢力の領域を陸でたどってつながる拠点が開城する。
function siegeModel(dd, provs, landNb) {
  const cs = dd.cities;
  const pOf = c => dd.pIdx.get(c.prov);
  const reg = c => provs[pOf(c)].region;
  const ar = c => dd.areaOfProv[pOf(c)];
  const capOf = id => dd.capital.get(id) || dd.initialCapital.get(id);
  const byN = new Map();
  for (const c of cs) { if (!byN.has(c.initial)) byN.set(c.initial, []); byN.get(c.initial).push(c); }
  const byEff = new Map(cs.map(c => [dd.eff[pOf(c)], c]));
  const connected = (a, b) => {
    const s = dd.eff[pOf(a)], g = dd.eff[pOf(b)], seen = new Set([s]), q = [s];
    while (q.length) {
      const i = q.shift();
      if (i === g) return true;
      for (const j0 of landNb[i] || []) {
        const j = dd.eff[j0];
        if (seen.has(j)) continue;
        const cj = byEff.get(j);
        if (!cj || cj.initial !== a.initial) continue;
        seen.add(j); q.push(j);
      }
    }
    return false;
  };
  const nonJp = cs.filter(c => reg(c) !== 'jp');
  const vassal = k => nonJp.filter(c => byN.get(c.initial).length <= k).length;
  // 地方の平定で開城する拠点（minSize 以上の勢力だけを数える）
  const pacified = minSize => {
    let n = 0; const notes = [];
    for (const [id, v] of byN) {
      if (v.length < minSize || v.every(c => reg(c) === 'jp')) continue;
      const cap = v.find(c => c.id === capOf(id)) || v[0];
      const open = v.filter(c => c !== cap && ar(c) === ar(cap) && connected(cap, c));
      n += open.length;
      notes.push([(dd.nById.get(id) || { name: id }).name, v.length, open.map(c => c.name).join('・') || '―']);
    }
    return { n, notes };
  };
  return { base: nonJp.length, v1: vassal(1), v2: vassal(2), p2: pacified(2), p3: pacified(3) };
}
const mR = siegeModel(d, P, W.territory.landNeighbors);
const prev = W.previous.standard;
const mM = siegeModel(prev, W.previous.provinces, W.previous.territory.landNeighbors);
line('## 3. 城攻めの回数（日本を除く）');
line('服属は条件を問わず全てに使えたとする「減らせる最大」の見積もり。実際の城攻めはこれより多い。');
line('');
const rows = m => [
  m.base,
  m.base - m.v1,
  m.base - m.v1 - m.p2.n,
  m.base - m.v2,
  m.base - m.v2 - m.p3.n,
];
const rR = rows(mR), rM = rows(mM);
table(['方式', '調査案R（' + mR.base + '）', '旧標準（' + mM.base + '）'], [
  ['0 すべて城攻め', rR[0], rM[0]],
  ['1 ＋1拠点の勢力を服属', rR[1], rM[1]],
  ['2 ＋1拠点の勢力を服属、地方の平定（2拠点以上の勢力）', rR[2], rM[2]],
  ['3 ＋2拠点以下の勢力を服属（GAME_SYSTEMS 8.3 の対象）', rR[3], rM[3]],
  ['4 ＋2拠点以下の勢力を服属、地方の平定（3拠点以上の勢力）', rR[4], rM[4]],
]);
line('調査案Rで地方の平定により開城する拠点（2拠点以上の勢力）');
table(['勢力', '拠点', '開城する拠点'], mR.p2.notes);
// 4. 地方の大きさと隣接
const landN = W.territory.landNeighbors;
const areaCount = new Map();
for (const c of cities) areaCount.set(areaOf(c), (areaCount.get(areaOf(c)) || 0) + 1);
const aHist = {};
for (const n of areaCount.values()) aHist[n] = (aHist[n] || 0) + 1;
const areaAdj = new Map();
P.forEach((p, i) => {
  const ai = d.areaOfProv[i];
  if (ai < 0) return;
  for (const j of landN[i] || []) {
    const aj = d.areaOfProv[j];
    if (aj < 0 || aj === ai) continue;
    if (!areaAdj.has(ai)) areaAdj.set(ai, new Set());
    areaAdj.get(ai).add(aj);
  }
});
const usedAreas = [...areaCount.keys()];
const degs = usedAreas.map(a => (areaAdj.get(a) || new Set()).size).sort((a, b) => a - b);
const avg = degs.reduce((s, x) => s + x, 0) / degs.length;
line('## 4. 地方');
table(['拠点数', '地方数'], Object.keys(aHist).map(Number).sort((a, b) => a - b).map(n => [n, aHist[n]]));
const areaRegions = new Map();
for (const c of cities) {
  if (!areaRegions.has(areaOf(c))) areaRegions.set(areaOf(c), new Map());
  const m = areaRegions.get(areaOf(c)); const r = regionOf(c);
  if (!m.has(r)) m.set(r, []); m.get(r).push(c.name);
}
const cross = [...areaRegions.entries()].filter(([, m]) => m.size > 1);
line('地域をまたぐ地方：' + cross.length + '（そのため、1節の地方の数の合計は ' + usedAreas.length + ' より多くなる）');
for (const [a, m] of cross) line('- 地方 ' + a + '：' + [...m.entries()].map(([r, ns]) => W.regions.find(x => x.id === r).name + '（' + ns.join('・') + '）').join(' と '));
line('');
line('陸で隣り合う地方の数：平均 ' + avg.toFixed(1) + '、最小 ' + degs[0] + '、最大 ' + degs[degs.length - 1] +
  '、隣が0の地方 ' + degs.filter(x => x === 0).length + '（島・飛び地。区画の陸の隣接から数えた）');
line('');

// 5. 必要な駐留の目安（docs/06 4.3 節の初期案を調査案に当てる）
// 基礎値：城800・府2000・都4000。文化の係数：本国0.25・近い1.0・遠い1.5。全拠点を持ち、落ち着いた後の値。
const BASE = { 1: 800, 2: 2000, 3: 4000 };
const NEAR = { '本国': 0.25, '近い': 1.0, '遠い': 1.5 };
const cult = new Map(W.cultures.map(c => [c.id, c.near]));
const need = c => BASE[c.tier] * NEAR[cult.get(cultureOf(c))];
const sumBy = (f, cs) => cs.reduce((s, c) => s + f(c), 0);
line('## 5. 必要な駐留の目安（全拠点を持ち、落ち着いた後。docs/06 の初期案）');
const rowsG = regions.map(rid => {
  const cs = cities.filter(c => regionOf(c) === rid);
  return [W.regions.find(x => x.id === rid).name, cs.length, Math.round(sumBy(need, cs) / 100) * 100];
});
const total = Math.round(sumBy(need, cities) / 100) * 100;
rowsG.push(['合計', cities.length, total]);
table(['地域', '拠点', '必要な駐留（人）'], rowsG);
// 定着の案：占領から48か月を超えた地方は0.5倍（GAME_SYSTEMS.md の仮値）。終盤に地方の8割が定着した場合。
const settled = Math.round((total * 0.2 + total * 0.8 * 0.5) / 100) * 100;
line('定着（48か月で0.5倍）を入れ、終盤に8割の拠点が定着している場合：約 ' + settled.toLocaleString() + ' 人');
line('');

// 6. 技の拠点と港
line('## 6. 技の拠点（works）の数');
const works = {};
for (const c of cities) for (const w of (c.works || [])) works[w] = (works[w] || 0) + 1;
table(['技', '拠点の数'], Object.entries(works).map(([k, v]) => [{ gun: '鉄砲', cav: '騎兵', art: '大砲', nav: '航海' }[k] || k, v]));
