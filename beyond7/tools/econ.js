// 資材のやりくりを、遊び方（方針）ごとにくらべる（検証用ボット）
// 使い方: node tools/econ.js [方針...]
//   方針: A（願い優先） B（交通網） C（はしご節約） D（掘削） E（景観） F（目についたものを順に） G（でたらめ） H（放置）
//   環境変数: FM_JS=読み込む js フォルダ（既定は beyond7/js。改修前とくらべるときは原作 game49/js など）
//             ECON=資材の値の差しかえ（JSON。例 {"dream":10,"dreamExact":14}）
//             SEEDS=7,11,3  DAYS=12  LOG=1（建設の記録を出す）  OUT=結果の JSON
// ゲームの中身には手を加えず、外から操作して数える。資材の入り方は、画面に出る「+n」の記録（S.fx）から一族ごとに集計する。
const path = require('path'), fs = require('fs'), vm = require('vm');
const JSROOT = process.env.FM_JS ? path.resolve(process.env.FM_JS) : path.join(__dirname, '..', 'js');
globalThis.FM = undefined;
for (const f of ['util.js', 'data.js', 'world.js', 'sim.js', 'story.js']) vm.runInThisContext(fs.readFileSync(path.join(JSROOT, f), 'utf8'), { filename: f });
const FM = globalThis.FM;
const Sim = FM.Sim, Wd = FM.World, D = FM.D, Story = FM.Story;
// ECON='{"dream":10,"dreamExact":14}' のように、資材の値を差しかえて試せる（v0.2.0 以降）
if (process.env.ECON && D.ECON) Object.assign(D.ECON, JSON.parse(process.env.ECON));
const W = D.W;
const ver = D.VERSION || '(原作)';

// ---------------- 建て方の部品（実際に置けることを確かめた座標） ----------------
const P = {
  beachMine: { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 },
  mineLeft: { kind: 'stairs', x0: 61, y0: 70, x1: 48, y1: 57 },
  ledgePlat: { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 },
  altar: { kind: 'building', type: 'altar', x: 63, y: 55 },
  ledge1: { kind: 'stairs', x0: 66, y0: 56, x1: 62, y1: 52 },
  ledge2: { kind: 'stairs', x0: 63, y0: 51, x1: 67, y1: 47 },
  forgeLedge: { kind: 'building', type: 'forge', x: 70, y: 44 },
  top1: { kind: 'stairs', x0: 68, y0: 46, x1: 62, y1: 40 },
  top2: { kind: 'stairs', x0: 62, y0: 39, x1: 75, y1: 26 },
  market: { kind: 'building', type: 'market', x: 41, y: 97 },
  loom: { kind: 'building', type: 'loom', x: 110, y: 23 },
  bench: { kind: 'building', type: 'bench', x: 77, y: 25 },
  houseTop: { kind: 'building', type: 'house', x: 116, y: 23 },
  ravine: { kind: 'plat', x0: 158, y0: 25, x1: 165, y1: 25 },
  ladBeach: { kind: 'ladder', x0: 54, y0: 86, x1: 54, y1: 98 },
  ladMine: { kind: 'ladder', x0: 57, y0: 70, x1: 57, y1: 85 },
  digShaft: { kind: 'dig', x0: 85, y0: 32, x1: 86, y1: 61 },
  digShaft2: { kind: 'dig', x0: 85, y0: 26, x1: 85, y1: 31 },
  shaftStairs: { kind: 'stairs', x0: 76, y0: 70, x1: 84, y1: 62 },
  lift: { kind: 'lift', x0: 85, y0: 25, x1: 85, y1: 60 },
  forgeTop: { kind: 'building', type: 'forge', x: 88, y: 23 },
  liftBeach: { kind: 'lift', x0: 54, y0: 86, x1: 54, y1: 98 },
  liftMine: { kind: 'lift', x0: 57, y0: 70, x1: 57, y1: 85 },
  beach2: { kind: 'stairs', x0: 20, y0: 98, x1: 33, y1: 85 },
};
const CHAIN = ['beachMine', 'mineLeft', 'ledgePlat', 'ledge1', 'ledge2', 'top1', 'top2'];

const PLANS = {
  // B：交通網。階段と橋で浜・坑道・岩棚・崖上・谷をつなぎ、あとで滑車も足す
  B: ['beachMine', 'market', 'mineLeft', 'ledgePlat', 'altar', 'ledge1', 'ledge2', 'forgeLedge', 'top1', 'top2', 'loom', 'bench', 'ravine', 'beach2', { wait: 'lift' }, 'liftBeach', 'houseTop'],
  // C：はしごで節約。古い坑道を掘って滑車でてっぺんへ。はしごはあとで滑車に替える（原作の shaft）
  C: ['ladBeach', 'ladMine', 'market', { wait: 'dig' }, 'digShaft', 'digShaft2', { wait: 'lift' }, 'shaftStairs', 'lift', 'forgeTop', { remove: 'ladder' }, 'liftBeach', 'liftMine', 'loom', 'bench'],
  // D：掘削。C に加えて、坑道の天井を掘って家や窯の部屋を作る
  D: ['ladBeach', 'ladMine', 'market', { wait: 'dig' }, 'digShaft', 'digShaft2',
    { kind: 'dig', x0: 96, y0: 68, x1: 98, y1: 68 }, { kind: 'building', type: 'house', x: 96, y: 68 },
    { kind: 'dig', x0: 100, y0: 67, x1: 103, y1: 68 }, { kind: 'building', type: 'forge', x: 100, y: 68 },
    { wait: 'lift' }, 'shaftStairs', 'lift', { remove: 'ladder' }, 'liftBeach', 'liftMine',
    { kind: 'dig', x0: 112, y0: 68, x1: 114, y1: 68 }, { kind: 'building', type: 'house', x: 112, y: 68 },
    'loom', 'bench'],
  // E：景観。A と同じ骨組みに、灯り・花・ベンチ・ブランコ・家をこまめに添える
  E: ['beachMine', { deco: 'lamp', at: [40, 98] }, { deco: 'flower', at: [27, 98] }, 'altar', { deco: 'flower', at: [66, 56] }, 'ledge1', 'ledge2', 'forgeLedge',
    { deco: 'swing', at: [30, 98] }, 'market', 'mineLeft', 'ledgePlat', { deco: 'lamp', at: [55, 56] }, { deco: 'house', at: [50, 56] },
    'top1', 'top2', 'loom', 'bench', { deco: 'flower', at: [82, 25] }, { deco: 'lamp', at: [90, 25] }, { deco: 'bench', at: [95, 25] }, 'houseTop', { deco: 'swing', at: [125, 25] }, { deco: 'lamp', at: [62, 70] }],
};

// ---------------- 願い（想像）からの建て方 ----------------
// 道の願いは「プレイヤーならこう叶えるだろう」という部品の並び。建物の願いはチョーク絵の場所（だめなら近く）に建てる。
const WISH = {
  piko_up: ['beachMine'], ru_beach: ['beachMine'],
  piko_top: CHAIN, bobbin_top: CHAIN, oben_plaza: ['mineLeft', 'ledgePlat', 'ledge1', 'ledge2', 'top1', 'top2'], ilsa_tunnel: ['mineLeft', 'ledgePlat', 'ledge1', 'ledge2', 'top1', 'top2'],
  oben_sky: ['mineLeft', 'ledgePlat'],
  thomas_hooks: (S) => { const f = Sim.buildings(S, s => s.type === 'forge')[0]; return f && f.y < 60 ? CHAIN.slice(0, 5) : ['beachMine']; },
  finn_bees: ['ravine'], pom_bridge: ['ravine'],
};

function specOf(p) { return typeof p === 'string' ? P[p] : p; }
function sig(sp) { return JSON.stringify(sp); }

function bldSpecFromSketch(S, d) {
  const part = (d.sketch || []).find(p => p.t === 'bld');
  if (!part) return null;
  const type = part.b;
  if (part.site && !part.site.guess && Wd.checkBuilding(S.w, type, part.site.x, part.site.y).ok) return { kind: 'building', type, x: part.site.x, y: part.site.y };
  const f = d.focus || [part.site.x, part.site.y];
  const s = Wd.findSite(S.w, type, f[0], f[1] + 1, 10);
  return s ? { kind: 'building', type, x: s.x, y: s.y } : null;
}
function connectorFromSketch(S, d) {
  // 毎日のよじ登りの願い：登っている崖に、まず階段、だめならはしご
  const part = (d.sketch || []).find(p => p.t === 'stairs' || p.t === 'ladder');
  if (!part) return [];
  const out = [];
  if (part.from && part.to) {
    const [bx, by] = part.from, [tx, ty] = part.to;
    const n = by - ty;
    for (const dir of [1, -1]) for (const dx of [0, 1, -1, 2]) out.push({ kind: 'stairs', x0: bx + dx - dir * n, y0: by + 1, x1: bx + dx, y1: ty });
  }
  if (part.x !== undefined) for (const dx of [0, 1, -1, 2, -2]) out.push({ kind: 'ladder', x0: part.x + dx, y0: part.y0, x1: part.x + dx, y1: part.y1 + 1 });
  return out;
}
// 願い d を叶えるための次の一手（建てるもの）。なければ null、手がなければ 'none'
function wishStep(S, d, ctx) {
  if (!d || d.muse) return 'none';
  let parts = WISH[d.key];
  if (typeof parts === 'function') parts = parts(S);
  if (parts) {
    for (const p of parts) { const sp = specOf(p); if (!ctx.done.has(sig(sp))) return sp; }
    return 'none';
  }
  if (d.test && (d.test.t === 'bld' || d.test.t === 'near' || (d.test.t === 'disc' && (d.key === 'elda_bench' || d.key.startsWith('jorun'))))) {
    const sp = bldSpecFromSketch(S, d);
    if (!sp) return 'none';
    if (ctx.done.has(sig(sp))) return 'none';
    return sp;
  }
  if (d.test && d.test.t === 'reach' && d.key.startsWith('pain_')) {
    for (const sp of connectorFromSketch(S, d)) {
      if (ctx.done.has(sig(sp))) return 'none';
      if (Wd.checkConnector(S.w, sp.kind, sp.x0, sp.y0, sp.x1, sp.y1).ok) return sp;
    }
    return 'none';
  }
  return 'none';
}

// ---------------- 測る ----------------
function makeRun(policy, seed) {
  const S = Sim.newGame(seed);
  const ctx = {
    policy, seed, S, done: new Set(), k: 0, frames: 0, log: [], rng: FM.U.mulberry32(seed * 7 + 1),
    income: {}, spent: 0, refund: 0, builds: 0, fails: [],
    blocked: null, blockedN: 0, blockedSec: 0, firstBlockSec: null, buildsBeforeBlock: null, spentBeforeBlock: null,
    skipped: 0, wantN: 0, dawn: {}, res200: null, res400: null, marketDay: null, dreamGain: 0, dreamN: 0,
    seenFx: new WeakSet(), simSec: 0, skipWish: new Set(), lastRes: S.res, untracked: 0,
  };
  return ctx;
}
function trackIncome(ctx) {
  const S = ctx.S;
  for (const f of S.fx) {
    if (f.k !== 'gain' || ctx.seenFx.has(f)) continue;
    ctx.seenFx.add(f);
    ctx.income[f.kind] = (ctx.income[f.kind] || 0) + f.n;
    if (f.kind === 'dream') { ctx.dreamGain += f.n; ctx.dreamN++; }
  }
}
function tryBuild(ctx, sp, why) {
  const S = ctx.S;
  const chk = sp.kind === 'building' ? Wd.checkBuilding(S.w, sp.type, sp.x, sp.y) : Wd.checkConnector(S.w, sp.kind, sp.x0, sp.y0, sp.x1, sp.y1);
  if (!chk.ok) return { ok: false, reason: chk.reason };
  if (!S.unlocked[sp.kind === 'building' ? sp.type : sp.kind]) return { ok: false, reason: 'locked' };
  if (S.res < chk.cost) return { ok: false, poor: true, cost: chk.cost };
  const r = Sim.build(S, sp);
  if (r.ok) {
    ctx.done.add(sig(sp)); ctx.spent += r.cost; ctx.builds++;
    if (process.env.LOG) ctx.log.push('d' + Sim.dayOf(S) + ' ' + Sim.hourOf(S).toFixed(1) + 'h ' + (sp.type || sp.kind) + ' -' + r.cost + ' 残' + S.res + (why ? ' (' + why + ')' : ''));
  }
  return r;
}
// 資材が足りずに待っている時間（等速で遊んだときの秒）
function setBlocked(ctx, on, label) {
  if (on && !ctx.blocked) {
    ctx.blocked = { t: ctx.simSec, label };
    ctx.blockedN++;
    if (ctx.firstBlockSec === null) { ctx.firstBlockSec = ctx.simSec; ctx.buildsBeforeBlock = ctx.builds; ctx.spentBeforeBlock = ctx.spent; }
  } else if (!on && ctx.blocked) {
    ctx.blockedSec += ctx.simSec - ctx.blocked.t;
    ctx.blocked = null;
  }
}

// ---------------- 方針 ----------------
function stepPlan(ctx, list) {
  const S = ctx.S;
  while (ctx.k < list.length) {
    const p = list[ctx.k];
    if (p.wait) { if (S.unlocked[p.wait]) { ctx.k++; continue; } setBlocked(ctx, false); return; }
    if (p.remove) { for (const st of [...S.w.structs.values()]) if (st.kind === p.remove && !st.nature) { const r = Sim.demolish(S, st.id); if (r.ok) ctx.refund += r.refund; } ctx.k++; continue; }
    let sp = specOf(p);
    if (p.deco) { const s = Wd.findSite(S.w, p.deco, p.at[0], p.at[1], 8); if (!s) { ctx.k++; continue; } sp = { kind: 'building', type: p.deco, x: s.x, y: s.y }; }
    const r = tryBuild(ctx, sp);
    if (r.ok) { setBlocked(ctx, false); ctx.k++; return; }
    if (r.poor) { setBlocked(ctx, true, sp.type || sp.kind); return; }
    ctx.fails.push((sp.type || sp.kind) + ':' + r.reason); ctx.k++;
  }
  setBlocked(ctx, false);
}
// A：願いを優先。いちばん長く待っている願いから、叶えるための建設をする
function stepWish(ctx) {
  const S = ctx.S;
  const ws = S.agents.filter(a => a.dream && !a.dream.done && !a.dream.muse && !ctx.skipWish.has(a.dream.key)).sort((a, b) => a.dream.created - b.dream.created);
  for (const a of ws) {
    const sp = wishStep(S, a.dream, ctx);
    if (sp === 'none') { ctx.skipWish.add(a.dream.key); ctx.skipped++; continue; }
    const r = tryBuild(ctx, sp, a.name + 'の願い ' + a.dream.key);
    if (r.ok) { setBlocked(ctx, false); return; }
    if (r.poor) { setBlocked(ctx, true, a.dream.key); return; }
    ctx.done.add(sig(sp)); // 置けない部品はあきらめて次へ
  }
  setBlocked(ctx, false);
}
// F：画面で目についたものを、深く計画せず順に試す（足りなければ待たずに別のことを）
function stepCasual(ctx) {
  const S = ctx.S, rng = ctx.rng;
  const ws = S.agents.filter(a => a.dream && !a.dream.done && !a.dream.muse && !a.hidden);
  const r0 = rng();
  if (ws.length && r0 < 0.65) {
    const a = ws[Math.floor(rng() * ws.length)];
    const sp = wishStep(S, a.dream, ctx);
    if (sp !== 'none') {
      ctx.wantN++;
      const r = tryBuild(ctx, sp, a.name + 'を見て');
      if (r.poor) { ctx.blockedN++; }
      else if (!r.ok) ctx.done.add(sig(sp));
      return;
    }
  }
  if (r0 < 0.8 && S.markers.some(m => !m.done)) {
    // 札の立った崖に、はしごを一本
    const ms = S.markers.filter(m => !m.done);
    const m = ms[Math.floor(rng() * ms.length)];
    const xs = m.cells.map(c => c % W), ys = m.cells.map(c => (c / W) | 0);
    const x = xs[0] + (rng() < 0.5 ? 1 : -1), y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
    const sp = { kind: 'ladder', x0: x, y0, x1: x, y1 };
    ctx.wantN++;
    const r = tryBuild(ctx, sp, '札を見て');
    if (r.poor) ctx.blockedN++;
    return;
  }
  // 住民の近くに、小さな物をひとつ
  const a = S.agents[Math.floor(rng() * S.agents.length)];
  if (!a || a.hidden) return;
  const types = ['bench', 'lamp', 'flower', 'swing', 'house', 'rack'].filter(t => S.unlocked[t]);
  const t = types[Math.floor(rng() * types.length)];
  const [x, y] = [a.cell % W, (a.cell / W) | 0];
  const s = Wd.findSite(S.w, t, x, y, 6);
  if (!s) return;
  ctx.wantN++;
  const r = tryBuild(ctx, { kind: 'building', type: t, x: s.x, y: s.y }, '近くに');
  if (r.poor) ctx.blockedN++;
}
// G：でたらめ（原作の random と同じ）
function stepRandom(ctx) {
  const S = ctx.S, rng = ctx.rng;
  if (S.res < 6) return;
  const kinds = Object.keys(S.unlocked).filter(k => S.unlocked[k]);
  const k = kinds[Math.floor(rng() * kinds.length)];
  const x = 2 + Math.floor(rng() * (W - 4)), y = 2 + Math.floor(rng() * 96);
  let spec;
  if (D.B[k]) { let yy = y; for (; yy < 99; yy++) if (Wd.checkBuilding(S.w, k, x, yy).ok) break; spec = { kind: 'building', type: k, x, y: yy }; }
  else if (k === 'stairs') { const n = 3 + Math.floor(rng() * 16), s = rng() < 0.5 ? 1 : -1; spec = { kind: k, x0: x, y0: y, x1: x + s * n, y1: y - n }; }
  else if (k === 'plat') spec = { kind: k, x0: x, y0: y, x1: x + 2 + Math.floor(rng() * 12), y1: y };
  else if (k === 'dig') spec = { kind: k, x0: x, y0: y, x1: x + Math.floor(rng() * 6), y1: y + Math.floor(rng() * 4) };
  else spec = { kind: k, x0: x, y0: y, x1: x, y1: y + 4 + Math.floor(rng() * 18) };
  tryBuild(ctx, spec);
}

function run(policy, seed, days) {
  const ctx = makeRun(policy, seed);
  const S = ctx.S;
  const dt = 1 / 20;
  let lastDay = 1;
  ctx.dawn[1] = S.res;
  while (Sim.dayOf(S) <= days) {
    Sim.update(S, dt); ctx.frames++; ctx.simSec += dt;
    trackIncome(ctx);
    const every = policy === 'F' ? 200 : policy === 'G' ? 60 : 40;
    if (ctx.frames % every === 0) {
      if (policy === 'A') stepWish(ctx);
      else if (PLANS[policy]) { if (ctx.k < PLANS[policy].length) stepPlan(ctx, PLANS[policy]); else stepWish(ctx); }
      else if (policy === 'F') stepCasual(ctx);
      else if (policy === 'G') stepRandom(ctx);
    }
    const d = Sim.dayOf(S);
    if (d !== lastDay) { lastDay = d; ctx.dawn[d] = S.res; }
    if (S.res >= 200 && ctx.res200 === null) ctx.res200 = d;
    if (S.res >= 400 && ctx.res400 === null) ctx.res400 = d;
    if (S.market.state === 'on' && !ctx.marketDay) ctx.marketDay = d;
  }
  setBlocked(ctx, false);
  // 叶った願いを種類ごとに数える（道・建物・居場所・会いに行く…）
  const KIND = { piko_up: 'connect', piko_top: 'connect', ru_altar: 'build', ru_forge: 'build', ru_beach: 'connect', gram_forge: 'build', ilsa_tunnel: 'connect', thomas_market: 'build', thomas_hooks: 'connect', nelly_tavern: 'build', nelly_lamp: 'place', bobbin_top: 'connect', oben_sky: 'connect', oben_plaza: 'connect', silva_market: 'market', jorun_warm: 'synergy', jorun_warm2: 'synergy', jorun_rack: 'build', elda_bench: 'place', finn_bees: 'connect', hanika_flowers: 'place', hanika_mill: 'build', bald_up: 'connect', pom_bridge: 'connect' };
  const PRE = { pain: 'pain', long: 'long', spec: 'build', swing: 'place', bench: 'place', visit: 'meet' };
  const dreamKinds = {};
  for (const a of S.agents) for (const k of a.dreamsDone) {
    if (k === 'muse') continue;
    const kk = KIND[k] || PRE[k.split('_')[0]] || 'other';
    dreamKinds[kk] = (dreamKinds[kk] || 0) + 1;
  }
  const inc = ctx.income;
  const total = Object.values(inc).reduce((a, b) => a + b, 0);
  return {
    ver, policy, seed, days, marketDay: ctx.marketDay, builds: ctx.builds, spent: ctx.spent, res: S.res, resTotal: S.resTotal,
    firstBlockMin: ctx.firstBlockSec === null ? null : +(ctx.firstBlockSec / 60).toFixed(1), buildsBeforeBlock: ctx.buildsBeforeBlock, spentBeforeBlock: ctx.spentBeforeBlock,
    blockedN: ctx.blockedN, blockedMin: +(ctx.blockedSec / 60).toFixed(1), wantN: ctx.wantN,
    dreams: S.stats.dreams, dreamGain: ctx.dreamGain, dreamKinds, income: inc, incomeTotal: total,
    dawn: ctx.dawn, res200: ctx.res200, res400: ctx.res400, meets: S.stats.meets, pop: S.agents.length,
    lit: Object.fromEntries(Object.entries(S.lantern).filter(([c]) => c !== 'bee' || S.beeKnown).map(([c, L]) => [c, (L.road ? '道' : '・') + (L.bond ? '縁' : '・') + (L.goods ? '品' : '・')])),
    fails: ctx.fails, log: ctx.log, playMin: +(ctx.simSec / 60).toFixed(1),
  };
}

const NAMES = { A: '願い優先', B: '交通網', C: 'はしご節約', D: '掘削', E: '景観', F: '目についたもの', G: 'でたらめ', H: '放置' };
if (require.main === module) {
  const pols = process.argv.slice(2).length ? process.argv.slice(2) : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const seeds = (process.env.SEEDS || '7,11,3').split(',').map(Number);
  const days = +(process.env.DAYS || 12);
  const all = [];
  for (const p of pols) for (const sd of seeds) {
    const r = run(p, sd, days);
    all.push(r);
    const inc = Object.entries(r.income).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + v).join(' ');
    console.log(`== ${ver} ${p}:${NAMES[p]} seed ${sd}  夜市 ${r.marketDay ? r.marketDay + '日目' : 'なし'}  建設 ${r.builds}（支出 ${r.spent}）  残 ${r.res}`);
    console.log(`   最初に足りなくなる: ${r.firstBlockMin === null ? 'なし' : r.firstBlockMin + '分'}（それまでに ${r.buildsBeforeBlock ?? r.builds} 件・${r.spentBeforeBlock ?? r.spent}）  足りずに待った ${r.blockedN} 回・計 ${r.blockedMin} 分（等速）`);
    console.log(`   願い ${r.dreams} 件（お礼 ${r.dreamGain}）${JSON.stringify(r.dreamKinds)}  収入 ${r.incomeTotal}: ${inc}`);
    console.log(`   朝の残高 ${Object.entries(r.dawn).map(([d, v]) => d + ':' + v).join(' ')}  200超 ${r.res200 ?? '-'}日目  400超 ${r.res400 ?? '-'}日目  灯 ${JSON.stringify(r.lit)}`);
    if (r.fails.length) console.log('   置けなかった: ' + r.fails.slice(0, 6).join(' / '));
    if (process.env.LOG) console.log('   ' + r.log.join('\n   '));
  }
  if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify(all, null, 1));
}
module.exports = { run, PLANS, P, WISH, wishStep };
