// 住民の願いを点検する（検証用）
// 使い方: node tools/dream_audit.js
//   1. すべての台本の願いについて、【願い】の文と判定（test）が食いちがっていないか
//   2. 判定に使う場所（ここから・ここまで）が、立てる場所か
//   3. チョークの絵とはちがう叶え方でも叶うか（代表的なもの）
//   4. お礼が二重にもらえないか（同じ願い・灯・同じ岩場のよじ登り）
//   5. 願いがセーブと読み込みで消えたり変わったりしないか
const path = require('path');
const L = require('./load.js');
const FM = L.load(L.CORE.concat(['save.js']));
const { Sim, Story, World: Wd, D } = FM;
const W = D.W;
const idx = (x, y) => y * W + x;
let ng = 0;
const ok = (cond, msg) => { console.log((cond ? 'OK  ' : 'NG  ') + msg); if (!cond) ng++; };

function fresh(seed) {
  const S = Sim.newGame(seed || 7);
  S.res = 99999;
  for (const k of Object.keys(D.B).concat(Object.keys(D.R))) S.unlocked[k] = true;
  return S;
}
function put(S, spec) { const r = Sim.build(S, spec, { noUndo: true }); if (!r.ok) throw new Error('置けない: ' + JSON.stringify(spec) + ' ' + r.reason); return r; }
const ag = (S, id) => Sim.agentById(S, id);

// ---------------- 1・2：台本の願いの文と判定 ----------------
console.log('== 1・2 台本の願い：文と判定・場所');
{
  const S = fresh(7);
  // 台本の条件（出会い・解禁など）をすべて満たした状態で、それぞれの願いを作る
  for (const k of ['fire_fish', 'fire_vine', 'fish_vine', 'bee_fish', 'bee_fire', 'bee_vine']) S.met[k] = { day: 1 };
  S.beeKnown = true;
  put(S, { kind: 'building', type: 'altar', x: 63, y: 55 });
  put(S, { kind: 'building', type: 'forge', x: 77, y: 68 });
  const NAME = (k) => (D.B[k] || D.R[k]).name;
  const SC = Story._SCRIPT;
  let n = 0;
  for (const id in SC) {
    const a = ag(S, id);
    for (const f of SC[id]) {
      const d = f(S, a);
      if (!d) continue;
      n++;
      const g = Story.dreamGoal(S, a, d);
      const t = d.test;
      const where = id + '/' + d.key;
      ok(!!g && !!g.goal, where + ' に【願い】の文がある：' + (g && g.goal));
      if (!g) continue;
      const txt = g.goal + g.note;
      ok(!/[0-9０-９]/.test(g.goal), where + ' の文に座標や数字が出ていない');
      if (t.t === 'bld') ok(t.types.some(k => g.goal.includes(NAME(k))), where + ' 建物の名前（' + t.types.map(NAME).join('か') + '）が文にある');
      if (t.t === 'near') ok(t.types.some(k => g.goal.includes(NAME(k))) && /(近く|まわり|あたり)/.test(g.goal), where + ' 「どこの近くに何を」が文にある');
      if (t.t === 'reach') {
        ok(/まで/.test(g.goal) && /(から)/.test(g.goal), where + ' 「どこからどこまで」が文にある');
        if (t.elder) ok(/お年寄り/.test(txt) && /歩いて/.test(g.goal), where + ' お年寄りの条件（はしご・岩のぼり不可）が文にある');
        if (t.maxClimb !== undefined) ok(/よじ登らず/.test(g.goal), where + ' 「よじ登らずに」が文にある');
        const F = S.w.F;
        const okCell = (c) => (F[c] & (Wd.STAND | Wd.STAIR | Wd.LADDER | Wd.LIFT)) !== 0;
        ok(okCell(t.from), where + ' 「ここから」が立てる場所');
        if (!t.good) ok(okCell(t.to), where + ' 「ここまで」が立てる場所');
      }
      if (t.t === 'disc') ok(g.goal.length > 0, where + ' 発見の条件が文になっている');
      if (t.t === 'market') ok(/夜市/.test(g.goal), where + ' 夜市の条件が文にある');
      ok(/資材 \+14/.test(g.reward), where + ' 【お礼】が出ている：' + g.reward);
    }
  }
  console.log('   台本の願い ' + n + ' 件を点検');
  // 汎用の願い
  const a = ag(S, 'gram');
  a.pain = [{ t: S.time, cells: [idx(60, 80), idx(60, 79), idx(60, 78), idx(60, 77), idx(60, 76), idx(60, 75)], purpose: '鍛冶場へ' }, { t: S.time, cells: [idx(60, 80), idx(60, 79), idx(60, 78), idx(60, 77), idx(60, 76), idx(60, 75)] }];
  const pd = Story._genericDream(S, a);
  const pg = Story.dreamGoal(S, a, pd);
  ok(pd && pd.key.indexOf('pain_') === 0 && /よじ登らず/.test(pg.goal), '汎用：よじ登りの願いの文：' + (pg && pg.goal));
  a.pain = [];
  a.longing = { g: 'fish', cell: idx(31, 98), t: S.time, label: '魚' };
  const ld = Story._genericDream(S, a);
  const lg = Story.dreamGoal(S, a, ld);
  ok(ld && ld.key === 'long_fish' && /魚/.test(lg.goal) && /店/.test(lg.goal), '汎用：品のあこがれの文：' + (lg && lg.goal));
}

// ---------------- 3：チョークの絵とはちがう叶え方 ----------------
console.log('== 3 チョークの絵とちがう叶え方');
{
  // ピコ：絵は階段。はしごでも叶う
  let S = fresh(7);
  let a = ag(S, 'piko');
  let d = Story.dreamFor(S, a);
  ok(d.key === 'piko_up' && !Story.testDream(S, a, d), 'ピコの最初の願い（坑道の入口へ）はまだ叶っていない');
  put(S, { kind: 'ladder', x0: 57, y0: 70, x1: 57, y1: 85 });
  ok(Story.testDream(S, a, d), 'ピコ：絵の階段ではなく、はしごでも叶う');

  // ボビン（お年寄り）：絵は崖の表の階段3本。坑道を掘って滑車でも叶う
  S = fresh(7);
  a = ag(S, 'bobbin');
  d = Story.dreamFor(S, a);
  ok(d.key === 'bobbin_top', 'ボビンの願いは崖のてっぺんへ');
  put(S, { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 });
  put(S, { kind: 'dig', x0: 85, y0: 32, x1: 86, y1: 61 });
  put(S, { kind: 'dig', x0: 85, y0: 26, x1: 85, y1: 31 });
  put(S, { kind: 'stairs', x0: 76, y0: 70, x1: 84, y1: 62 });
  ok(!Story.testDream(S, a, d), 'ボビン：はしご代わりの縦穴だけではまだ（お年寄りは岩のぼり不可）');
  put(S, { kind: 'lift', x0: 85, y0: 25, x1: 85, y1: 60 });
  ok(Story.testDream(S, a, d), 'ボビン：縦穴＋滑車（絵とちがう道）でも叶う');
  const ladderOnly = fresh(7);
  put(ladderOnly, { kind: 'ladder', x0: 54, y0: 86, x1: 54, y1: 98 });
  ok(!Story.testDream(ladderOnly, ag(ladderOnly, 'bobbin'), d), 'ボビン：はしごだけでは叶わない（文の「お年寄りは、はしごを使えません」と一致）');

  // トマスの魚市場：絵の場所から遠くても叶う。お礼は 14、絵の近くなら 20
  for (const [cx, want] of [[43, D.ECON.dreamExact], [24, D.ECON.dream]]) {
    S = fresh(7);
    a = ag(S, 'thomas');
    d = Story.dreamFor(S, a);
    const st = Wd.findSite(S.w, 'market', cx, 98, 6);
    const x = st.x, y = st.y;
    put(S, { kind: 'building', type: 'market', x, y });
    const after = S.res;
    S.dreamCheckAll = true;
    Story._checkDreams(S);
    ok(!a.dream && a.dreamsDone.includes('thomas_market') && S.res - after === want, 'トマス：魚市場を' + (cx === 43 ? '絵の近く' : '絵から離れた浜') + 'に建てても叶い、お礼は ' + (S.res - after) + '（想定 ' + want + '）');
  }

  // ハニカの花壇：絵の位置からずらしても「巣箱のまわり」なら叶う
  S = fresh(7);
  a = ag(S, 'hanika');
  d = Story.dreamFor(S, a);
  const site = Wd.findSite(S.w, 'flower', 191, 25, 3);
  put(S, { kind: 'building', type: 'flower', x: site.x, y: site.y });
  ok(Story.testDream(S, a, d), 'ハニカ：花壇を絵とちがう位置（' + (site.x - 184) + 'マス東）に置いても叶う');

  // 品のあこがれ：遠い売り場への道をつなぐ代わりに、近くに店を建てても叶う
  S = fresh(7);
  S.met.fire_fish = { day: 1 };
  a = ag(S, 'oben');
  a.pain = [];
  const hub = Sim.shopsFor(S, 'fish')[0];
  a.longing = { g: 'fish', cell: hub.cell, t: S.time, label: '魚' };
  d = Story._genericDream(S, a);
  ok(d && d.key === 'long_fish' && !Story.testDream(S, a, d), 'オーベン（お年寄り）：浜の魚かごへは歩いて行けず、魚のあこがれは叶っていない');
  if (d) {
    const mk = Wd.findSite(S.w, 'market', 70, 70, 8);
    put(S, { kind: 'building', type: 'market', x: mk.x, y: mk.y });
    Sim.assignJobs(S);
    ok(Sim.shopsFor(S, 'fish').some(s => s.bld), '坑道の近くの魚市場に、漁師の働き手がついた');
    ok(Story.testDream(S, a, d), 'オーベン：道をつながなくても、坑道の近くに魚市場を建てれば叶う');
  }
}

// ---------------- 4：お礼の二重取り ----------------
console.log('== 4 お礼の二重取り');
{
  // 同じ願いは二度と出ない
  let S = fresh(7);
  let a = ag(S, 'ru');
  let d = Story.dreamFor(S, a);
  put(S, { kind: 'building', type: 'altar', x: 63, y: 55 });
  S.dreamCheckAll = true; Story._checkDreams(S);
  ok(a.dreamsDone.includes('ru_altar'), 'ルゥの火の祭壇の願いが叶った');
  const id = [...S.w.structs.values()].find(s => s.type === 'altar' && !s.nature).id;
  Sim.demolish(S, id, { noUndo: true });
  let again = false;
  for (let k = 0; k < 20; k++) { a.dream = null; const e = Story._genDream(S, a); if (e && e.key === 'ru_altar') again = true; }
  ok(!again, '祭壇を撤去しても、同じ願い（お礼）は二度と出ない');

  // 夜市の灯：道が途切れてまたつながっても（撤去と建てなおし）、お礼は一度だけ
  S = fresh(7);
  const thomas = ag(S, 'thomas');
  thomas.acq.gram = 3; thomas.acq.silva = 3;
  const mkt = put(S, { kind: 'building', type: 'market', x: 41, y: 97 });
  const ms = S.w.structs.get(mkt.id); ms.cycles = 1; ms.sales = 2;
  const search0 = Wd.search;
  let road = true;
  Wd.search = (...args) => road ? { cost: 10 } : null;
  const lanternGain = () => S.fx.filter(f => f.k === 'gain' && f.kind === 'lantern').reduce((n, f) => n + f.n, 0);
  Story.updateLanterns(S);
  const g1 = lanternGain();
  road = false; Story.updateLanterns(S);
  const off = !S.lantern.fish.lit;
  road = true; Story.updateLanterns(S);
  const g2 = lanternGain();
  Wd.search = search0;
  ok(g1 === 12 && off && S.lantern.fish.lit && g2 === 12, '夜市の灯：ともる→道が途切れて消える→またともる、でもお礼は 12 の一度だけ（' + g1 + '→' + g2 + '）');

  // 同じ岩場のよじ登りの願いは、叶えたあと近くでくり返さない
  S = fresh(7);
  a = ag(S, 'gram');
  a.dreamsDone.push('pain_' + idx(60, 75));
  ok(Story.painDoneNear(a, 61, 76) && !Story.painDoneNear(a, 70, 60), 'よじ登りの願い：叶えた岩場の近く（4マス以内）では、もう出ない');
  a.pain = [{ t: S.time, cells: [idx(61, 81), idx(61, 80), idx(61, 79), idx(61, 78), idx(61, 77), idx(61, 76)] }, { t: S.time, cells: [idx(61, 81), idx(61, 80), idx(61, 79), idx(61, 78), idx(61, 77), idx(61, 76)] }];
  const pd = Story._genericDream(S, a);
  ok(!pd || pd.key.indexOf('pain_') !== 0, 'よじ登りの願い：同じ岩場では新しく作られない');

  // もとに戻す：資材が足りないときは戻さない（資材がマイナスにならない）
  S = fresh(7);
  const r = put(S, { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 });
  Sim.demolish(S, r.id);
  S.res = 3;
  const u = Sim.undo(S);
  ok(!u.ok && S.res === 3, '撤去をもとに戻す：資材が足りないと戻さない（資材 ' + S.res + '）');
  S.res = 999;
  const u2 = Sim.undo(S);
  ok(u2.ok && S.res === 999 - r.cost, '撤去をもとに戻す：資材があれば戻せる');
}

// ---------------- 5：セーブと読み込み ----------------
console.log('== 5 セーブと読み込み');
{
  const S = Sim.newGame(11);
  for (let k = 0; k < 600; k++) Sim.update(S, 0.5);
  const withDream = S.agents.filter(a => a.dream && !a.dream.done && !a.dream.muse);
  const str = FM.Save.serialize(S);
  const T = FM.Save.deserialize(str);
  let same = 0;
  for (const a of withDream) {
    const b = Sim.agentById(T, a.id);
    const g1 = Story.dreamGoal(S, a, a.dream), g2 = b.dream && Story.dreamGoal(T, b, b.dream);
    if (b.dream && b.dream.key === a.dream.key && g2 && g1.goal === g2.goal && g1.reward === g2.reward) same++;
  }
  ok(withDream.length > 0 && same === withDream.length, '願い ' + withDream.length + ' 件が、読み込み後も同じ中身（【願い】【お礼】）で残る');
  ok(JSON.stringify(T.ledger.today) === JSON.stringify(S.ledger.today), '資材の内訳（きょうの分）も残る');
  // v0.1.0 のセーブ（帳簿なし・灯の印なし）を読める
  const old = JSON.parse(str);
  delete old.ledger; old.ver = '0.1.0';
  for (const c in old.lantern) { delete old.lantern[c].paid; }
  old.lantern.fish.lit = true;
  const T2 = FM.Save.deserialize(JSON.stringify(old));
  ok(T2.ledger && T2.ledger.today && T2.lantern.fish.paid === 1, 'v0.1.0 のセーブ：帳簿を新しく作り、ともっている灯はお礼ずみとして読む');
  for (let k = 0; k < 200; k++) Sim.update(T2, 0.5);
  ok(true, 'v0.1.0 のセーブを読んだあとも進められる（' + Sim.dayOf(T2) + '日目）');
}

console.log(ng ? ('NG が ' + ng + ' 件') : 'すべて OK');
process.exitCode = ng ? 1 : 0;
