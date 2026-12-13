#!/usr/bin/env node
// Phase 0.6 の軍事方式の比較用の机上計算（読み取り専用。ゲーム本体の規則ではない）。
// 同じ場面を次の3方式で計算し、勝つのに要る兵の比と、攻め手の損害の割合を並べる。
//   現行  ：game30 の合戦（兵数 × 地形の補正のみ）
//   A     ：国の軍備（Fable の docs/18 §3.3 の補正。充足は100%とする。大砲3段以上の国は全軍が城の守りを削る）
//   A＋型 ：Opus 推奨（docs/GAME_SYSTEMS.md §5）。補正は A と同じ。軍団の「型」が一部の補正を強め、城の守りを削れるのは攻城隊だけ
// 数値はすべて仮値。結果は人間の体験の証明ではない。
//
//   node beyond4/lab/design-model/battle.cjs
'use strict';

// 国の値（docs/17 の初期案）：練度（歩兵）・騎兵・鉄砲・大砲・航海（海軍）
const N = {
  oda: ['織田', 4, 2, 5, 2, 2],
  oda2: ['織田（成長後：大砲4・航海4・騎兵3）', 4, 3, 5, 4, 4],
  mori: ['毛利', 3, 2, 4, 1, 3],
  hojo: ['北条', 3, 2, 3, 1, 2],
  korea: ['朝鮮', 2, 2, 1, 3, 3],
  ming: ['明', 3, 3, 3, 4, 3],
  hokugen: ['北元', 1, 5, 1, 1, 1],
  mughal: ['ムガル', 3, 5, 3, 4, 1],
  ottoman: ['オスマン', 5, 4, 4, 5, 4],
  spain: ['スペイン', 5, 3, 4, 4, 5],
  portugal: ['ポルトガル', 3, 2, 4, 4, 5],
  austria: ['オーストリア', 4, 3, 4, 4, 1],
};
const KEY = { train: 1, cav: 2, gun: 3, art: 4, nav: 5 };
// 差1段あたりの補正（docs/18 §3.3）。att＝攻め手から見て、def＝守り手から見て
const RATE = {
  plain: { train: .05, gun: .08, cav: .10 },
  steppe: { train: .05, gun: .08, cav: .15 },
  rough: { train: .05, gun: .08 },
  siegeAtt: { train: .05, gun: .04 },
  siegeDef: { train: .05, gun: .12, art: .04 },
  sea: { train: .03, art: .08, nav: .12 },
};
const TERRAIN = { plain: 1.08, steppe: 1.08, rough: 1.3, mountain: 1.5, sea: 1.0 };
const WALL = { 1: 1.15, 2: 1.3, 3: 1.6 };
// 型（Opus 案の仮値）：boost＝その技の段差補正に掛ける倍率、scene＝場面ごとの倍率
const TYPE = {
  main: { name: '本隊' },
  gun: { name: '鉄砲隊', boost: { gun: 1.5 }, hold: 1.10 },
  cav: { name: '騎馬隊', boost: { cav: 1.5 }, siege: 0.85 },
  siege: { name: '攻城隊', field: 0.90, breach: true },
  navy: { name: '水軍', boost: { nav: 1.5, art: 1.5 }, land: 0.90, port: true },
};

function bonus(me, foe, rates, type) {
  let b = 0;
  for (const [k, r] of Object.entries(rates)) {
    const diff = N[me][KEY[k]] - N[foe][KEY[k]];
    if (diff > 0) b += diff * r * ((type && type.boost && type.boost[k]) || 1);
  }
  return b;
}
// 城の守りの補正。cannon＝削る側の大砲の段（3段未満は削れない）
function wall(tier, cannon) {
  const p = WALL[tier];
  if (cannon < 3) return p;
  return 1 + (p - 1) * (1 - 0.15 * cannon);
}
// 1回の合戦。att/def は {nation, type}。where は {kind:'field'|'siege'|'port', terrain, tier, hold}
function fight(model, att, def, where) {
  const ta = model === 'type' ? TYPE[att.type || 'main'] : null;
  const td = model === 'type' ? TYPE[def.type || 'main'] : null;
  if (model === 'base') {
    const prot = where.kind === 'field' ? TERRAIN[where.terrain] : WALL[where.tier] === 1.15 ? 1.15 : 1.15;
    return { ratio: prot, a: 1, d: prot };
  }
  let a = 1, d = 1, prot;
  if (where.kind === 'field') {
    const rates = RATE[where.terrain === 'mountain' ? 'rough' : where.terrain] || RATE.plain;
    a += bonus(att.n, def.n, rates, ta);
    d += bonus(def.n, att.n, rates, td);
    prot = TERRAIN[where.terrain];
    if (ta) { a *= (ta.field || 1) * (ta.land || 1); }
    if (td) { d *= (td.field || 1) * (td.land || 1) * (where.hold && td.hold ? td.hold : 1); }
  } else if (where.kind === 'sea') {
    a += bonus(att.n, def.n, RATE.sea, ta);
    d += bonus(def.n, att.n, RATE.sea, td);
    prot = 1;
  } else { // 城攻め（port は海から港を攻める）
    a += bonus(att.n, def.n, RATE.siegeAtt, ta);
    d += bonus(def.n, att.n, RATE.siegeDef, null);
    if (where.kind === 'port') {
      const nd = N[def.n][KEY.nav] - N[att.n][KEY.nav];
      if (nd > 0 && !(ta && ta.port)) d += nd * .12;
    }
    const canBreach = model === 'A' || (ta && ta.breach);
    prot = wall(where.tier, canBreach ? N[att.n][KEY.art] : 0);
    // 水軍が海から港を攻めるときは、陸の不利を受けない
    const landPenalty = ta && ta.land && !(where.kind === 'port' && ta.port) ? ta.land : 1;
    if (ta) a *= (ta.siege || 1) * landPenalty * (ta.field && !ta.breach ? ta.field : 1);
  }
  return { ratio: d * prot / a, a, d: d * prot };
}
// 攻め手の損害（game30 の式を実効兵力で計算し、生の兵数に戻す）。raw＝攻め手の兵 ÷ 守り手の兵
function loss(r, raw) {
  const A = raw * r.a, D = r.d;
  if (A <= D) return 1;
  const lostEff = D * (.29 + .44 * D / A);
  return Math.min(1, lostEff / A);
}
const pct = x => (x * 100).toFixed(0) + '%';
const S = [
  ['日本編：織田が小田原（府）を攻める', { n: 'oda', type: 'main' }, { n: 'hojo' }, { kind: 'siege', tier: 2 }],
  ['日本編：織田が吉田郡山（城）を攻める', { n: 'oda', type: 'main' }, { n: 'mori' }, { kind: 'siege', tier: 1 }],
  ['織田が平地で明と野戦（鉄砲隊）', { n: 'oda', type: 'gun' }, { n: 'ming' }, { kind: 'field', terrain: 'plain' }],
  ['織田が草原で北元の騎馬隊と野戦', { n: 'oda', type: 'gun' }, { n: 'hokugen', type: 'cav' }, { kind: 'field', terrain: 'steppe' }],
  ['北元の騎馬隊が、山で構える織田の鉄砲隊を攻める', { n: 'hokugen', type: 'cav' }, { n: 'oda', type: 'gun' }, { kind: 'field', terrain: 'mountain', hold: true }],
  ['織田（大砲2）が北京（都）を攻める', { n: 'oda', type: 'main' }, { n: 'ming' }, { kind: 'siege', tier: 3 }],
  ['成長した織田が北京を本隊で攻める', { n: 'oda2', type: 'main' }, { n: 'ming' }, { kind: 'siege', tier: 3 }],
  ['成長した織田が北京を攻城隊で攻める', { n: 'oda2', type: 'siege' }, { n: 'ming' }, { kind: 'siege', tier: 3 }],
  ['織田が海でポルトガルと戦う（本隊）', { n: 'oda', type: 'main' }, { n: 'portugal' }, { kind: 'sea' }],
  ['成長した織田の水軍がポルトガルと海戦', { n: 'oda2', type: 'navy' }, { n: 'portugal' }, { kind: 'sea' }],
  ['成長した織田がゴア（府）を海から攻める（本隊）', { n: 'oda2', type: 'main' }, { n: 'portugal' }, { kind: 'port', tier: 2 }],
  ['成長した織田がゴアを海から攻める（水軍）', { n: 'oda2', type: 'navy' }, { n: 'portugal' }, { kind: 'port', tier: 2 }],
  ['オスマンの攻城隊がウィーン（府）を攻める', { n: 'ottoman', type: 'siege' }, { n: 'austria' }, { kind: 'siege', tier: 2 }],
  ['成長した織田がイスタンブル（都）を攻城隊で攻める', { n: 'oda2', type: 'siege' }, { n: 'ottoman' }, { kind: 'siege', tier: 3 }],
  ['ムガルの騎馬隊と成長した織田の鉄砲隊が平地で野戦', { n: 'mughal', type: 'cav' }, { n: 'oda2', type: 'gun' }, { kind: 'field', terrain: 'plain' }],
];
console.log('| 場面 | 現行：要る兵の比 | A：要る兵の比 | A＋型：要る兵の比 | A＋型：2倍の兵で攻めたときの損害 |');
console.log('|---|:---:|:---:|:---:|:---:|');
for (const [label, att, def, where] of S) {
  const base = where.kind === 'field' ? TERRAIN[where.terrain] : where.kind === 'sea' ? 1 : 1.15;
  const A = fight('A', att, def, where), T = fight('type', att, def, where);
  console.log(`| ${label} | ${base.toFixed(2)} | ${A.ratio.toFixed(2)} | ${T.ratio.toFixed(2)} | ${pct(loss(T, 2))} |`);
}
console.log('\n要る兵の比：攻め手の兵 ÷ 守り手の兵がこれを超えると勝つ。現行は城の格を区別しない（1.15）。');
console.log('A は全軍が「本隊」と同じ。A＋型 は場面の欄の型を使う。守り手の都市の守備兵には型がない。');
