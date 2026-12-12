// まちかけら：ルールの確認（Node で動かす）
// 使い方: node tools/rules_test.js
'use strict';
const path = require('path');
const D = require(path.join(__dirname, '../js/data.js'));
const SIM = require(path.join(__dirname, '../js/sim.js'));
const { TYPES, CONST } = D;
let pass = 0, fail = 0;
function ok(c, msg) { if (c) pass++; else { fail++; console.log('NG:', msg); } }
function setOffer(S, k, tpl) { S.offers[k] = { tpl, rot: 0, price: SIM.priceOf(S, SIM.TPL[tpl]) }; }
function spot(S, tpl, x0, y0) {
  // (x0,y0) から近い順に置ける場所を探す
  for (let r = 0; r < 12; r++) for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
    if (SIM.canPlace(S, SIM.cellsAt(tpl, 0, x, y)).ok) return [x, y];
  }
  return null;
}
function run(S, sec) { for (let t = 0; t < sec; t += 0.05) SIM.step(S, 0.05); S.ev.length = 0; }

// 1. 地図と初期状態
{
  const S = SIM.create({ seed: 1 });
  ok(D.MAP.length === CONST.H && D.MAP.every(r => r.length === CONST.W), '地図の大きさ');
  ok(D.REGION_MAP.length === CONST.H && D.REGION_MAP.every(r => r.length === CONST.W), '地域図の大きさ');
  const plaza = Object.values(S.bs).find(b => b.t === 'plaza');
  ok(plaza && plaza.x === 16 && plaza.y === 12, '広場が (16,12) にある');
  ok(S.offers.map(o => o.tpl).join() === D.FIRST_OFFERS.join(), '最初の市の並び');
  ok(S.coins === CONST.START_COINS, '最初のコイン');
  // すべてのかけらの施設名が正しい
  for (const t of D.TEMPLATES) for (const row of t.rows) for (const ch of row) if (ch !== '.') ok(!!TYPES[D.KEY[ch]], 'かけら ' + t.id + ' の記号 ' + ch);
  // 名所はそれぞれ1つずつ
  for (const k in D.MEISHO) ok(S.ter.filter(c => c === k).length === 1, '名所 ' + k + ' が1つ');
}

// 2. 置けるかどうか
{
  const S = SIM.create({ seed: 1 });
  ok(!SIM.canPlace(S, SIM.cellsAt('HH', 0, 16, 12)).ok, '広場の上には置けない');
  ok(!SIM.canPlace(S, SIM.cellsAt('HH', 0, 19, 9)).ok || D.MAP[9][19] !== '~', '川の上には置けない');
  ok(!SIM.canPlace(S, SIM.cellsAt('HH', 0, 33, 12)).ok, '霧の土地には置けない');
  ok(SIM.canPlace(S, SIM.cellsAt('HH', 0, 14, 12)).ok, '草地には置ける');
  // 森に置くと森がなくなる
  const fi = 7 * CONST.W + 14; // (14,7) は森
  ok(S.ter[fi] === 'T', '(14,7) は森');
  setOffer(S, 0, 'HH');
  const r = SIM.place(S, 0, 0, 14, 7);
  ok(r.ok, '森に置ける');
  ok(S.ter[fi] === '.', '置いた森は草地になる');
  // 橋は水の上だけ
  ok(!SIM.canPlace(S, SIM.cellsAt('b', 0, 14, 12)).ok, '橋は陸に置けない');
  ok(D.MAP[10][19] === '~' && SIM.canPlace(S, SIM.cellsAt('b', 0, 19, 10)).ok, '橋は水に置ける');
}

// 3. 回転：軸のマスは動かない、形は保たれる
{
  for (const t of D.TEMPLATES) {
    const n = SIM.shapeOf(t, 0).length;
    for (let r = 0; r < 4; r++) {
      const c = SIM.shapeOf(t, r);
      ok(c.length === n, t.id + ' 回転でマス数が変わらない');
      ok(c.some(x => x.dx === 0 && x.dy === 0), t.id + ' 回転しても軸のマスがある');
    }
    const a = JSON.stringify(SIM.shapeOf(t, 0)), b = JSON.stringify(SIM.shapeOf(t, 4));
    ok(a === b, t.id + ' 4回まわすと元に戻る');
  }
}

// 4. ★の計算
{
  const S = SIM.create({ seed: 1 });
  // 川のそばの畑は★2以上、となりに畑があれば★3
  const e1 = SIM.evalAt(S, 'field', 18, 10, null);
  ok(e1.met[0] === true, '川のそばの畑は「水がそば」');
  const v = new Map([[10 * CONST.W + 17, 'field'], [10 * CONST.W + 18, 'field']]);
  const e2 = SIM.evalAt(S, 'field', 18, 10, v);
  ok(e2.stars === 3, 'となりに畑がある川辺の畑は★3（' + e2.stars + '）');
  // 漁師小屋は水がないと止まる
  const e3 = SIM.evalAt(S, 'fishery', 14, 12, null);
  ok(e3.stars === 0 && !e3.req, '水のない漁師小屋は★0');
  // 家：うるさい施設がとなりにあると「静か」を満たさない
  const v2 = new Map([[12 * CONST.W + 14, 'house'], [12 * CONST.W + 13, 'sawmill']]);
  const e4 = SIM.evalAt(S, 'house', 14, 12, v2);
  ok(e4.met[0] === false, '製材所のとなりの家は静かでない');
  // 名所：湧き水 (23,9) のそばの畑は★+1
  const e5 = SIM.evalAt(S, 'field', 23, 10, null);
  ok(e5.boost === 'A', '湧き水のそばの畑は名所の★');
  ok(e5.stars >= 3, '湧き水のそばの畑は★3以上（' + e5.stars + '）');
}

// 5. 麦 → 粉 → パン → 家 が流れ、家が育ち、第1章が終わる
{
  const S = SIM.create({ seed: 2 });
  ok(SIM.place(S, 0, 0, 17, 10).ok, '麦畑と風車を置く');
  ok(SIM.place(S, 1, 0, 15, 11).ok, 'パン屋と家を置く');
  const ch0 = S.ch;
  run(S, 60);
  ok(S.stats.produced.wheat > 0, '麦ができる');
  ok(S.stats.produced.flour > 0, '粉ができる');
  ok(S.stats.produced.bread > 0, 'パンが焼ける');
  ok(S.stats.bread2house > 0, 'パンが家に届く');
  ok(S.ch === ch0 + 1, '第1章が終わる');
  const house = Object.values(S.bs).find(b => b.t === 'house');
  ok(house.lv >= 2, '家が育つ（lv' + house.lv + '）');
  ok(S.day >= 2 && S.stats.rentTotal > 0, '朝に家賃が入る');
}

// 6. 届く範囲の外には運ばない
{
  const S = SIM.create({ seed: 3 });
  setOffer(S, 0, 'FM');
  ok(SIM.place(S, 0, 0, 13, 17).ok, '左下に畑と風車');
  setOffer(S, 1, 'BH');
  ok(SIM.place(S, 1, 0, 25, 7).ok, '右上にパン屋と家');
  run(S, 60);
  const bak = Object.values(S.bs).find(b => b.t === 'bakery');
  ok(!(bak.stock.flour > 0) && !S.walkers.some(w => w.to === bak.id), '遠すぎるパン屋には粉が届かない');
  // ただし広場（市場）を経由すれば届くことはある：ここでは届かないことだけ確かめる
}

// 7. 保存と復帰
{
  const S = SIM.create({ seed: 4 });
  SIM.place(S, 0, 0, 17, 10); SIM.place(S, 1, 0, 15, 11);
  run(S, 40);
  const js = SIM.save(S);
  const S2 = SIM.load(js);
  ok(Object.keys(S2.bs).length === Object.keys(S.bs).length, '復帰で施設の数が同じ');
  ok(S2.coins === S.coins && S2.day === S.day, '復帰でコインと日付が同じ');
  ok(S2.occ.filter(Boolean).length === S.occ.filter(Boolean).length, '復帰で占有マスが同じ');
  run(S, 10); run(S2, 10);
  ok(S2.pop === S.pop && Math.abs(S2.coins - S.coins) < 1e-9, '復帰後も同じように進む');
  ok(js.indexOf('"_c"') < 0, '保存データに作業用キャッシュが入らない');
}

// 8. 取り壊しと取り消し
{
  const S = SIM.create({ seed: 5 });
  const off = Object.assign({}, S.offers[0]);
  const coins = S.coins;
  const r = SIM.place(S, 0, 0, 17, 10);
  ok(r.ok, '置く');
  ok(SIM.undo(S, { pid: r.pid, offerIdx: 0, offer: off }), '取り消せる');
  ok(S.coins === coins, '取り消すと代金が戻る');
  ok(S.offers[0].tpl === off.tpl, '取り消すと市の並びが戻る');
  ok(Object.keys(S.bs).length === 1, '取り消すと施設がなくなる（広場だけ）');
  const r2 = SIM.place(S, 0, 0, 17, 10);
  const n = Object.keys(S.bs).length;
  ok(SIM.demolish(S, r2.pid), '取り壊せる');
  ok(Object.keys(S.bs).length === n - 3, '取り壊すとかけらのマスが丸ごとなくなる');
  ok(SIM.canPlace(S, SIM.cellsAt('FFM', 0, 17, 10)).ok, '取り壊した場所にまた置ける');
}

// 9. 章の進行と土地の開放、鐘楼
{
  const S = SIM.create({ seed: 6 });
  S.ch = 1;
  const before = S.unlocked[1];
  // 家を並べて人口60を満たす
  S.coins = 9999;
  for (let k = 0; k < 4; k++) { setOffer(S, 0, 'HH'); const p = spot(S, 'HH', 13, 15); SIM.place(S, 0, 0, p[0], p[1]); }
  for (const id in S.bs) if (S.bs[id].t === 'house') S.bs[id].lv = 4;
  run(S, 0.1);
  ok(!before && S.unlocked[1], '第2章を終えると東の森が開く');
  ok(S.offers.every(o => SIM.TPL[o.tpl].tier >= 1), '新しい土地のかけらが市に並ぶ（同時に第3章も満たすので tier2 でもよい）');
  // 鐘楼
  S.ch = 4; S.bellOffer = true; S.coins = 999;
  S.unlocked = [true, true, true, true, true];
  SIM.rebuild(S);
  const r = SIM.place(S, 'bell', 0, 14, 8);
  ok(r.ok, '鐘楼を置ける（' + JSON.stringify(r) + '）');
  const bell = S.bs[S.bellId];
  ok(bell && bell.cells.length === 4, '鐘楼は4マス');
  ok(!S.bellOffer, '鐘楼のおくりものが消える');
  ok(SIM.demolish(S, bell.piece) && S.bellOffer, '完成前の鐘楼は置き直せる');
  const r2 = SIM.place(S, 'bell', 0, 14, 8);
  const bell2 = S.bs[S.bellId];
  bell2.got = Object.assign({}, D.BELL_NEED);
  run(S, 0.1);
  ok(S.ended && bell2.done, '資材がそろうと鐘が鳴る');
  ok(!SIM.demolish(S, bell2.piece), '完成した鐘楼は取り壊せない');
}

// 10. 長く動かしても荷の数が負にならない（smart ボット 1 回分）
{
  const bot = require('./bot.js');
  const r = bot.run('smart', 11, { days: 30 });
  const S = r.S;
  let neg = false;
  for (const id in S.bs) { const b = S.bs[id]; for (const g in b.stock) if (b.stock[g] < 0) neg = true; for (const g in b.inc) if (b.inc[g] < 0) neg = true; if (b.out < 0 || b.busy < 0) neg = true; }
  ok(!neg, '荷・運ぶ人の数が負にならない');
  // 入荷予定の数が実際の運び手と合う
  let mism = 0;
  for (const id in S.bs) { const b = S.bs[id]; const real = {}; S.walkers.forEach(w => { if (!w.back && w.to === b.id) real[w.g] = (real[w.g] || 0) + 1; }); for (const g in b.inc) if ((b.inc[g] || 0) !== (real[g] || 0)) mism++; }
  ok(mism === 0, '入荷予定の数が運び手の数と合う（ずれ ' + mism + '）');
  ok(r.chTimes.length >= 2, '30日で第2章まで進む');
}

console.log('pass', pass, 'fail', fail);
process.exit(fail ? 1 : 0);
