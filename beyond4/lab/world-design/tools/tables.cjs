#!/usr/bin/env node
/* 万国布武 — 1582 —　世界設計データの点検と、設計資料に載せる表の生成（Phase 0.5）
 *
 *   node tools/tables.cjs           … 点検だけ行う（問題があれば終了コード 1）
 *   node tools/tables.cjs --write   … docs/15・16・17・19・21・22 の <!-- AUTO:名前 --> 〜 <!-- /AUTO:名前 --> の間を表で置き換える
 *
 * 資料の表は data/ 内の共通定義と導出結果から作る。表を手で直さず、データを直してから作り直す。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const W = require(path.join(ROOT, 'data', 'world.js'));
require(path.join(ROOT, 'data', 'world_map.js'));
require(path.join(ROOT, 'data', 'derive.js'));
const hasTerr = fs.existsSync(path.join(ROOT, 'data', 'territory.js'));
if (hasTerr) require(path.join(ROOT, 'data', 'territory.js'));
require(path.join(ROOT, 'data', 'review.js'));
const DOCS = path.join(ROOT, '..', '..', 'docs');

const P = W.provinces;
const nById = new Map(W.nations.map((n) => [n.id, n]));
const cById = new Map(W.cities.map((c) => [c.id, c]));
const pIdx = new Map(P.map((p, i) => [p.id, i]));
const cul = new Map(W.cultures.map((c) => [c.id, c.name]));
const reg = new Map(W.regions.map((r) => [r.id, r]));
const VS = ['S', 'M', 'L'];
const VNAME = { S: '簡潔', M: '標準', L: '詳細' };
const D = Object.fromEntries(VS.map((v) => [v, W.derive(v)]));
const TIER = ['', '城', '府', '都'];
const WORKS = { gun: '鉄砲', cav: '馬', art: '大砲', nav: '航海' };

// ───────── 点検 ─────────
const errs = [];
const dup = (arr, what) => { const s = new Set(); arr.forEach((x) => { if (s.has(x.id)) errs.push(`${what} の id が重複：${x.id}`); s.add(x.id); }); };
dup(W.nations, '国家'); dup(W.cities, '都市'); dup(P, '区画'); dup(W.areas, '地方');
{ const seen = new Map(); W.areas.forEach((a) => { if (!cul.has(a.culture)) errs.push(`地方 ${a.id}：文化圏 ${a.culture} が無い`); a.provs.forEach((id) => { if (!pIdx.has(id)) errs.push(`地方 ${a.id}：区画 ${id} が無い`); else if (P[pIdx.get(id)].kind) errs.push(`地方 ${a.id}：無主地 ${id} を含む`); if (seen.has(id)) errs.push(`区画 ${id} が二つの地方に入っている`); seen.set(id, a.id); }); }); P.forEach((p) => { if (!p.kind && !seen.has(p.id)) errs.push(`区画 ${p.id} がどの地方にも入っていない`); }); } dup(W.roads, '街道'); dup(W.sealanes, '航路'); dup(W.posts, '商館');
W.nations.forEach((n) => {
  if (n.r.length !== 7 || n.r.some((v) => !(v >= 1 && v <= 5))) errs.push(`${n.id}：能力値が 1〜5 の 7 個になっていない`);
  if (!cul.has(n.culture)) errs.push(`${n.id}：文化圏 ${n.culture} が無い`);
  if (!D.L.cityCount.has(n.id)) errs.push(`${n.id}：詳細案でも都市が無い`);
  if (!(n.pop[0] <= n.pop[1])) errs.push(`${n.id}：人口の下限と上限が逆`);
});
P.forEach((p) => {
  if (!p.kind) {
    if (!nById.has(p.nation)) errs.push(`${p.id}：国家 ${p.nation} が無い`);
    if (!cul.has(p.culture)) errs.push(`${p.id}：文化圏 ${p.culture} が無い`);
    if (!reg.has(p.region)) errs.push(`${p.id}：地域 ${p.region} が無い`);
  }
  for (const v of Object.keys(p.alt || {})) {
    const a = p.alt[v];
    if (a.p && !pIdx.has(a.p)) errs.push(`${p.id}：${v} の統合先 ${a.p} が無い`);
    if (a.n && !nById.has(a.n)) errs.push(`${p.id}：${v} の持ち主 ${a.n} が無い`);
  }
});
W.cities.forEach((c) => {
  if (!nById.has(c.nation)) errs.push(`${c.id}：国家 ${c.nation} が無い`);
  if (!pIdx.has(c.prov)) { errs.push(`${c.id}：地方 ${c.prov} が無い`); return; }
  if (P[pIdx.get(c.prov)].kind) errs.push(`${c.id}：無主地・範囲外に置かれている`);
});
VS.forEach((v) => {
  const d = D[v];
  d.cities.forEach((c) => { const o = d.ownerRaw[pIdx.get(c.prov)]; if (o !== c.nation) errs.push(`${VNAME[v]}案：都市 ${c.id}（${c.nation}）が、${o} の地方 ${c.prov} にある`); });
  d.provinces.forEach((i) => { if (!d.provCities.has(i)) errs.push(`${VNAME[v]}案：区画 ${P[i].id} に都市が無い`); });
});
W.relations.forEach((r) => { if (!nById.has(r.a) || !nById.has(r.b)) errs.push(`関係 ${r.a}–${r.b}：国家が無い`); });
[...W.roads].forEach((r) => r.via.forEach((v) => { if (typeof v === 'string' && !cById.has(v)) errs.push(`${r.id}：経由地 ${v} が無い`); }));
W.posts.forEach((s) => { if (!cById.has(s.host)) errs.push(`商館 ${s.id}：都市 ${s.host} が無い`); if (!nById.has(s.owner)) errs.push(`商館 ${s.id}：国家 ${s.owner} が無い`); });

// ───────── 表 ─────────
const popText = (pop) => {
  const f = (m) => { const man = Math.round(m * 100); if (man >= 10000) { const oku = Math.floor(man / 10000), rest = man % 10000; return oku + '億' + (rest ? rest.toLocaleString('en-US') + '万' : ''); } return man.toLocaleString('en-US') + '万'; };
  return (pop[0] === pop[1] ? '約 ' + f(pop[0]) : f(pop[0]) + '〜' + f(pop[1])) + (pop[2] === 'U' ? '' : ' *');
};
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map((h) => (/^(経済|動員|歩兵|騎兵|鉄砲|大砲|海軍|簡潔|標準|詳細|都市数|格|港)$/.test(h) ? ':---:' : '---')).join('|') + '|', ...rows.map((r) => '| ' + r.join(' | ') + ' |')].join('\n');
const regionOfNation = (n) => P[pIdx.get(cById.get(D.L.capital.get(n.id)).prov)].region;
const firstV = (n) => VS.find((v) => D[v].cityCount.has(n.id));
const mark = (v) => (v === 'S' ? '' : v === 'M' ? '（標準から）' : '（詳細のみ）');
const cnt = (n) => VS.map((v) => D[v].cityCount.get(n.id) || 0).join('／');
const area = (pred) => (hasTerr ? P.reduce((a, p, i) => a + (pred(i) ? W.territory.area[i] : 0), 0) : 0);
const km = (x) => (x >= 10000 ? (x / 10000).toFixed(x >= 1e6 ? 0 : 1) + ' 万' : String(Math.round(x / 100) * 100));

const AUTO = {};
const reviews = Object.fromEntries(VS.map(v => [v, W.review(v)]));
const M = reviews.M;
const counts = (d,t) => d.routes.filter(r => r.type === t).length;
AUTO.surfaces = () => table(['初期分類','標準案の数','広さの推定（km²）','統一時の国家図（編入あり）'],
  [null, ...Object.keys(W.blankTypes)].map(t => {
    const is = i => t ? M.blanks[i]?.type === t : !!M.control[i];
    return [t ? W.blankTypes[t].name : '都市の支配エリア', t ? P.filter((_,i) => is(i)).length : M.provinces.length,
      km(area(is)), !t || 'AB'.includes(t) ? '日本色' : t === 'C' ? '自然色' : '対象外色'];
  }));
AUTO.blankRules = () => table(['地域','分類','初期表示','通行','簡潔の要所','標準の要所','詳細の要所'],
  P.flatMap((p,i) => {
    const b = reviews.S.blanks[i];
    if (!b) return [];
    const gates = VS.map(v => {
      const x = reviews[v].blanks[i];
      return x ? x.gates.map(k => cById.get(k).name).join('＋') || '編入なし' : '都市あり';
    });
    return [[p.name, b.type, b.initial, b.travel, ...gates]];
  }));
AUTO.profiles = () => table(['国家','性格','陸','海','港','守備','距離','優先する行動','航海','初期遠洋'],
  W.nations.map(n => {
    const [values,note] = W.strategy(n);
    return [n.label, n.persona, ...values, note, n.r[6], W.oceanPowers.includes(n.id) ? '可' : '不可'];
  }));
AUTO.access = () => table(['初期国・仮定','航海','保有港','通常','遠洋（うち地図外）','出航できる区間'],
  ['oda','jp','learn','ming','ottoman','spain','portugal'].map(k => {
    const jp = ['jp','learn'].includes(k);
    const d = jp ? W.review('M',new Set(M.japan)) : M;
    const a = W.reach(d,jp ? 'oda' : k,k === 'learn');
    return [jp ? k === 'jp' ? '日本統一後' : '同・遠洋習得後' : nById.get(k).name, a.nav, a.ports.size,
      a.routes.filter(x => !x.global).length, a.routes.filter(x => x.global).length + '（' + a.routes.filter(x => x.offMap).length + '）',
      a.routes.map(x => x.name).join('、') || 'なし'];
  }));
AUTO.reviewCounts = () => table(['規模','都市＝支配エリア','国家','地方','A','B','C','D','通常沿岸','通常横断','遠洋域内','地図外'],
  VS.map(v => {
    const d = reviews[v];
    return [VNAME[v],d.stats.units,d.stats.nations,d.stats.areas,...Object.keys(W.blankTypes).map(t => d.blanks.filter(b => b?.type===t).length),
      ...Object.keys(W.laneNames).map(t => counts(d,t))];
  }));
AUTO.variants = () => {
  const head = ['地域', '段階', ...VS.map((v) => VNAME[v])];
  const rows = W.regions.map((r, ri) => [r.name, W.stages[r.stage - 1].name, ...VS.map((v) => D[v].stats.byRegion[ri].cities)]);
  rows.push(['**都市の合計**', '', ...VS.map((v) => `**${D[v].stats.cities}**`)]);
  rows.push(['うち 都／府／城', '', ...VS.map((v) => { const t = D[v].stats.tiers; return `${t[3]}／${t[2]}／${t[1]}`; })]);
  rows.push(['うち 港湾', '', ...VS.map((v) => D[v].stats.ports)]);
  rows.push(['**国家の数**', '', ...VS.map((v) => `**${D[v].stats.nations}**`)]);
  rows.push(['**地方の数**', '', ...VS.map((v) => `**${D[v].stats.areas}**`)]);
  rows.push(['支配エリアの数', '', ...VS.map((v) => D[v].stats.units)]);
  return table(head, rows);
};
AUTO['variants-nations'] = () => table(['地域', ...VS.map((v) => VNAME[v])], W.regions.map((r, ri) => [r.name, ...VS.map((v) => D[v].stats.byRegion[ri].nations)]).concat([['**合計**', ...VS.map((v) => `**${D[v].stats.nations}**`)]]));
AUTO['variants-areas'] = () => table(['地域', ...VS.map((v) => VNAME[v])], W.regions.map((r, ri) => [r.name, ...VS.map((v) => D[v].stats.byRegion[ri].areas)]).concat([['**合計**', ...VS.map((v) => `**${D[v].stats.areas}**`)]]));
const areaName = (i) => W.areas[D.L.areaOfProv[i]].name;
AUTO.areas = () => W.regions.map((r) => {
  const as = W.areas.map((a, ai) => ({ a, ai })).filter((x) => D.L.areaRegion[x.ai] === r.id);
  const names = (v, ai) => D[v].areaCities[ai].map((c) => c.name).join('・') || '―';
  const owners = (ai) => [...new Set(D.M.areaCities[ai].map((c) => nById.get(c.nation).label))].join('・') || '―';
  return `#### ${r.name}\n\n` + table(['地方', '文化圏', '都市（標準案）', '詳細案で加わる都市', '開始時に都市を持つ国（標準案）', '含む区画'],
    as.map(({ a, ai }) => [`**${a.name}**`, cul.get(a.culture), names('M', ai), D.L.areaCities[ai].filter((c) => c.v === 'L').map((c) => c.name).join('・') || '―', owners(ai), a.provs.map((id) => P[pIdx.get(id)].name).join('、')]));
}).join('\n\n');

AUTO.nations = () => W.regions.map((r) => {
  const ns = W.nations.filter((n) => regionOfNation(n) === r.id);
  return `#### ${r.name}\n\n` + table(['国家', '君主（1582年）', '都市数（簡潔／標準／詳細）', '都', '文化圏', 'AI の性格', '領土の広さ（km²・標準案）'],
    ns.map((n) => [`${n.name}${mark(firstV(n))}`, n.ruler, cnt(n), cById.get(D.L.capital.get(n.id)).name, cul.get(n.culture), n.persona,
      D.M.cityCount.has(n.id) ? km(area((i) => !P[i].kind && D.M.owner[i] === n.id)) : '―']));
}).join('\n\n');

AUTO.cities = () => W.regions.map((r) => {
  const cs = W.cities.filter((c) => P[pIdx.get(c.prov)].region === r.id);
  return `#### ${r.name}（簡潔 ${D.S.stats.byRegion.find((x) => x.id === r.id).cities}・標準 ${D.M.stats.byRegion.find((x) => x.id === r.id).cities}・詳細 ${D.L.stats.byRegion.find((x) => x.id === r.id).cities}）\n\n` +
    table(['都市', '国家', '地方', '格', '港', '登場', '技の拠点', '特徴', '役割'],
      cs.map((c) => [`**${c.name}**`, nById.get(c.nation).label, areaName(pIdx.get(c.prov)), TIER[c.tier], c.port ? '○' : '', VNAME[c.v] + (c.v === 'L' ? 'のみ' : 'から'), c.works.map((w) => WORKS[w]).join('・'), c.feat, c.role.replace(/^詳細案のみ。?/, '')]));
}).join('\n\n');

AUTO.units = () => W.regions.map((r) => {
  const ps = P.filter((p) => !p.kind && p.region === r.id);
  const alt = (p, v) => { const i = pIdx.get(p.id), d = D[v]; if (d.minor[i]) return '都市のない小勢力'; if (d.eff[i] !== i) return `「${P[d.eff[i]].name}」に統合`; return (d.provCities.get(i) || []).map((c) => c.name).join('・'); };
  return `#### ${r.name}\n\n` + table(['区画', '地方', '文化圏', '開始時の持ち主（詳細案）', '都市（詳細案）', '標準案での扱い', '簡潔案での扱い', '広さ（km²）'],
    ps.map((p) => [`**${p.name}**`, areaName(pIdx.get(p.id)), cul.get(p.culture), nById.get(p.nation).label, alt(p, 'L'), alt(p, 'M'), alt(p, 'S'), hasTerr ? km(W.territory.area[pIdx.get(p.id)]) : '―']));
}).join('\n\n');

AUTO.wild = () => table(['名前', '種類', '広さ（km²）'], P.filter((p) => p.kind).map((p) => [p.name, M.blanks[pIdx.get(p.id)].name, hasTerr ? km(W.territory.area[pIdx.get(p.id)]) : '―']));
AUTO.relations = () => table(['国', '国', '関係', '備考'], W.relations.map((r) => [nById.get(r.a).label, nById.get(r.b).label, r.type, r.note]));
AUTO.posts = () => table(['商館', '持ち主', '受け入れ先の都市', '備考'], W.posts.map((s) => [s.name, nById.get(s.owner).label, cById.get(s.host).name + (cById.get(s.host).v === 'L' ? '（詳細案のみ）' : ''), s.note]));
AUTO.roads = () => table(['街道', '経由する都市'], W.roads.map((r) => [r.name, r.via.filter((v) => typeof v === 'string').map((v) => cById.get(v).name).join(' → ')]));
AUTO.lanes = () => table(['航路','種類','起点・終点（上陸口は片道）','必要な航海段','月数案','登場案'],
  W.sealanes.map(r => [r.name, W.laneNames[r.type], W.endpoint(r.from) + (W.landings[r.to] ? ' → ' : ' ↔ ') + W.endpoint(r.to),
    r.minNav + (r.global ? '＋遠洋能力' : ''), r.months, VS.filter(v => reviews[v].routes.includes(r)).join('・')]));

AUTO.power = () => W.regions.map((r) => {
  const ns = W.nations.filter((n) => regionOfNation(n) === r.id);
  return `#### ${r.name}\n\n` + table(['国家', '君主', '都市数', '人口の規模', '経済', '動員', '歩兵', '騎兵', '鉄砲', '大砲', '海軍', 'ゲーム上の役割'],
    ns.map((n) => [`**${n.label}**${mark(firstV(n))}`, n.ruler, cnt(n), popText(n.pop), ...n.r.map((v) => (v >= 5 ? `**${v}**` : String(v))), n.role]));
}).join('\n\n');
AUTO.basis = () => W.regions.map((r) => {
  const ns = W.nations.filter((n) => regionOfNation(n) === r.id);
  return `#### ${r.name}\n\n` + table(['国家', '主な強み', '主な弱み', '根拠と扱い'], ns.map((n) => [`**${n.label}**`, n.strong, n.weak, n.basis]));
}).join('\n\n');
AUTO.works = () => table(['技', '拠点の都市（標準案）', '詳細案で加わる拠点'], Object.keys(WORKS).map((k) => [WORKS[k], D.M.cities.filter((c) => c.works.includes(k)).map((c) => c.name + '（' + nById.get(c.nation).label + '）').join('、') || '―', D.L.cities.filter((c) => c.v === 'L' && c.works.includes(k)).map((c) => c.name + '（' + nById.get(c.nation).label + '）').join('、') || '―']));
AUTO.minor = () => table(['国家', '登場する規模案', '標準案での扱い'], W.nations.filter((n) => !D.M.cityCount.has(n.id)).map((n) => { const ps = P.map((p, i) => i).filter((i) => !P[i].kind && P[i].nation === n.id); const merged = ps.filter((i) => D.M.eff[i] !== i || D.M.ownerRaw[i] !== n.id); return [n.name, '詳細案のみ', merged.length ? '領土は「' + [...new Set(merged.map((i) => nById.get(D.M.ownerRaw[i]).label))].join('・') + '」に含める' : '都市のない小勢力として、領土と名前だけを描く']; }));
AUTO.scale = () => { const wgt = [0, 1, 2.5, 5]; const idx = (n) => D.M.cities.filter((c) => c.nation === n.id).reduce((x, c) => x + wgt[c.tier], 0); const base = idx(nById.get('oda')); const ns = W.nations.filter((n) => D.M.cityCount.has(n.id) && (D.M.cityCount.get(n.id) >= 2 || regionOfNation(n) === 'jp')).sort((x, y) => idx(y) - idx(x)); return table(['国家', '人口の規模', '都市数', '都／府／城', '規模の指数', '織田を 1 とした比'], ns.map((n) => { const cs = D.M.cities.filter((c) => c.nation === n.id); const t = [3, 2, 1].map((k) => cs.filter((c) => c.tier === k).length).join('／'); return ['**' + n.label + '**', popText(n.pop), String(cs.length), t, String(idx(n)), (idx(n) / base).toFixed(1)]; })); };
AUTO.top = () => {
  const rows = W.factors.map((f, i) => {
    const five = W.nations.filter((n) => n.r[i] === 5 && D.M.cityCount.has(n.id)).map((n) => n.label);
    const four = W.nations.filter((n) => n.r[i] === 4 && D.M.cityCount.has(n.id)).map((n) => n.label);
    return [f.name, five.join('、') || '―', four.join('、') || '―'];
  });
  return table(['要素', '5（最高水準）', '4（強い）'], rows);
};

// ───────── 出力 ─────────
console.log('規模案  都市  国家  地方  区画  港  都/府/城');
VS.forEach((v) => { const s = D[v].stats; console.log(`  ${VNAME[v]}   ${s.cities}   ${s.nations}   ${s.areas}   ${s.units}   ${s.ports}   ${s.tiers[3]}/${s.tiers[2]}/${s.tiers[1]}`); });
console.log(`地方 ${W.areas.length}、区画 ${P.filter((p) => !p.kind).length}、常設空白地 ${P.filter((p) => p.kind === 'wild').length}、範囲外 ${P.filter((p) => p.kind === 'out').length}、街道 ${W.roads.length}、航路 ${W.sealanes.length}、商館 ${W.posts.length}`);

if (process.argv.includes('--write') || process.argv.includes('--check')) {
  for (const f of fs.readdirSync(DOCS)) {
    if (!/\.md$/.test(f)) continue;
    const fp = path.join(DOCS, f);
    let s = fs.readFileSync(fp, 'utf8').replace(/\r\n/g, '\n'), n = 0;
    const original = s;
    s = s.replace(/<!-- AUTO:([\w-]+) -->[\s\S]*?<!-- \/AUTO:\1 -->/g, (m, k) => {
      if (!AUTO[k]) { errs.push(`${f}：表 ${k} の作り方が無い`); return m; }
      n++;
      return `<!-- AUTO:${k} -->\n${AUTO[k]()}\n<!-- /AUTO:${k} -->`;
    });
    if (n && s !== original && process.argv.includes('--check')) errs.push(f + '：自動生成表が古い');
    if (n && s !== original && process.argv.includes('--write')) { fs.writeFileSync(fp, s); console.log(`  ${f}：表を ${n} か所更新`); }
  }
}
if (process.argv.includes('--write') || process.argv.includes('--check')) require('./survey.cjs');
if (errs.length) { console.log(`\n問題 ${errs.length} 件`); errs.forEach((e) => console.log('  - ' + e)); process.exit(1); }
console.log('\n点検：問題なし');
