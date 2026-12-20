// いくつかの攻略方針で遊ばせ、夜市までの日数・詰まり・想像の叶い方をくらべる（検証用ボット）
// 使い方: node tools/bot_strategies.js [方針名...]   方針: dreams shaft reverse random random2 idle
const { load, CORE } = require('./load');
const FM = load(CORE);
const Sim = FM.Sim, Wd = FM.World, D = FM.D;
const W = D.W;

const PLANS = {
  // A：住民のチョーク絵（目線）に沿って、階段で崖をのぼる
  dreams: [
    { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 },
    { kind: 'building', type: 'altar', x: 63, y: 55 },
    { kind: 'stairs', x0: 66, y0: 56, x1: 62, y1: 52 },
    { kind: 'stairs', x0: 63, y0: 51, x1: 67, y1: 47 },
    { kind: 'building', type: 'forge', x: 70, y: 44 },
    { kind: 'building', type: 'market', x: 41, y: 97 },
    { kind: 'stairs', x0: 61, y0: 70, x1: 48, y1: 57 },
    { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 },
    { kind: 'stairs', x0: 68, y0: 46, x1: 62, y1: 40 },
    { kind: 'stairs', x0: 62, y0: 39, x1: 75, y1: 26 },
    { kind: 'building', type: 'loom', x: 110, y: 23 },
    { kind: 'building', type: 'bench', x: 77, y: 25 },
    { kind: 'building', type: 'house', x: 116, y: 23 },
  ],
  // B：はしごで先に出会わせ、古い坑道（がれきの縦穴）を掘って滑車でてっぺんへ。階段はほぼ使わない
  shaft: [
    { kind: 'ladder', x0: 54, y0: 86, x1: 54, y1: 98 },
    { kind: 'ladder', x0: 57, y0: 70, x1: 57, y1: 85 },
    { kind: 'building', type: 'market', x: 41, y: 97 },
    { wait: 'dig' },
    { kind: 'dig', x0: 85, y0: 32, x1: 86, y1: 61 },
    { kind: 'dig', x0: 85, y0: 26, x1: 85, y1: 31 },
    { wait: 'lift' },
    { kind: 'stairs', x0: 76, y0: 70, x1: 84, y1: 62 },
    { kind: 'lift', x0: 85, y0: 25, x1: 85, y1: 60 },
    { kind: 'building', type: 'forge', x: 88, y: 23 },
    { remove: 'ladder' },
    { kind: 'lift', x0: 54, y0: 86, x1: 54, y1: 98 },
    { kind: 'lift', x0: 57, y0: 70, x1: 57, y1: 85 },
    { kind: 'building', type: 'loom', x: 110, y: 23 },
    { kind: 'building', type: 'bench', x: 77, y: 25 },
  ],
  // C：てっぺん側から。蔦編みの工房を先に建て、上から下へ階段をおろしていく
  reverse: [
    { kind: 'building', type: 'loom', x: 112, y: 23 },
    { kind: 'building', type: 'bench', x: 79, y: 25 },
    { kind: 'stairs', x0: 75, y0: 26, x1: 62, y1: 39 },
    { kind: 'stairs', x0: 62, y0: 40, x1: 68, y1: 46 },
    { kind: 'stairs', x0: 67, y0: 47, x1: 63, y1: 51 },
    { kind: 'stairs', x0: 62, y0: 52, x1: 66, y1: 56 },
    { kind: 'building', type: 'forge', x: 92, y: 23 },
    { kind: 'stairs', x0: 57, y0: 71, x1: 30, y1: 98 },
    { kind: 'stairs', x0: 48, y0: 57, x1: 61, y1: 70 },
    { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 },
    { kind: 'building', type: 'market', x: 44, y: 97 },
    { kind: 'building', type: 'altar', x: 63, y: 55 },
  ],
};

function randomBuilder(S, rng, frames, opt) {
  if (frames % (opt.every || 50)) return;
  if (S.res < (opt.keep || 6)) return;
  const kinds = Object.keys(S.unlocked).filter(k => S.unlocked[k]);
  const k = kinds[Math.floor(rng() * kinds.length)];
  const x = 2 + Math.floor(rng() * (W - 4)), y = 2 + Math.floor(rng() * 96);
  let spec;
  if (D.B[k]) {
    // 置ける場所が見つかるまで下へ落とす
    let yy = y;
    for (; yy < 99; yy++) { if (Wd.checkBuilding(S.w, k, x, yy).ok) break; }
    spec = { kind: 'building', type: k, x, y: yy };
  } else if (k === 'stairs') { const n = 3 + Math.floor(rng() * 16), s = rng() < 0.5 ? 1 : -1; spec = { kind: k, x0: x, y0: y, x1: x + s * n, y1: y - n }; }
  else if (k === 'plat') spec = { kind: k, x0: x, y0: y, x1: x + 2 + Math.floor(rng() * 12), y1: y };
  else if (k === 'dig') spec = { kind: k, x0: x, y0: y, x1: x + Math.floor(rng() * 6), y1: y + Math.floor(rng() * 4) };
  else spec = { kind: k, x0: x, y0: y, x1: x, y1: y + 4 + Math.floor(rng() * 18) };
  const r = Sim.build(S, spec);
  if (r.ok) opt.built.push(k);
}

function run(name, seed, maxDay) {
  const S = Sim.newGame(seed);
  const plan = PLANS[name] || [];
  let k = 0, frames = 0;
  const log = [], fails = [];
  const rng = FM.U.mulberry32(seed * 7 + 1);
  const ropt = { built: [], every: name === 'random2' ? 25 : 60, keep: name === 'random2' ? 0 : 6 };
  // 詰まりの見張り
  const last = {}; let stuckEvents = 0, maxStill = 0, stuckWho = {};
  const t0 = Date.now();
  let marketDay = null, firstLit = {};
  while (Sim.dayOf(S) <= maxDay) {
    Sim.update(S, 1 / 20); frames++;
    if (name === 'random' || name === 'random2') randomBuilder(S, rng, frames, ropt);
    else if (k < plan.length && frames % 40 === 0) {
      const p = plan[k];
      if (p.wait) { if (S.unlocked[p.wait]) k++; }
      else if (p.remove) { for (const st of [...S.w.structs.values()]) if (st.kind === p.remove && !st.nature) Sim.demolish(S, st.id); log.push('d' + Sim.dayOf(S) + ' remove ' + p.remove); k++; }
      else {
        const r = Sim.build(S, p);
        if (r.ok) { log.push('d' + Sim.dayOf(S) + ' ' + Sim.hourOf(S).toFixed(1) + 'h ' + (p.type || p.kind) + ' -' + r.cost); k++; }
        else if (!/資材が足りません/.test(r.reason)) { fails.push((p.type || p.kind) + ': ' + r.reason); k++; }
      }
    }
    if (frames % 20 === 0) {
      for (const a of S.agents) {
        const L = last[a.id] || (last[a.id] = { cell: a.cell, t: S.time });
        const moving = a.act && a.act.phase === 'go' && !a.hidden;
        if (a.cell !== L.cell || !moving) { L.cell = a.cell; L.t = S.time; L.flag = false; }
        else {
          const still = (S.time - L.t) * Sim.secPerHour(S);
          if (still > maxStill) maxStill = still;
          if (still > 30 && !L.flag) { L.flag = true; stuckEvents++; stuckWho[a.id] = (stuckWho[a.id] || 0) + 1; }
        }
      }
    }
    for (const c of ['fish', 'fire', 'vine', 'bee']) if (S.lantern[c].lit && !firstLit[c]) firstLit[c] = Sim.dayOf(S) + '日' + Sim.hourOf(S).toFixed(0) + '時';
    if (S.market.state === 'on' && !marketDay) marketDay = Sim.dayOf(S);
    if (S.flags.ending) break;
  }
  const dreamsDone = S.agents.reduce((n, a) => n + a.dreamsDone.filter(x => x !== 'muse').length, 0);
  return {
    name, seed, ms: Date.now() - t0, marketDay, endDay: Sim.dayOf(S), lit: firstLit, res: S.res, resTotal: S.resTotal, pop: S.agents.length,
    builds: S.stats.builds, structs: [...S.w.structs.values()].filter(s => !s.nature).length, dreams: dreamsDone, meets: S.stats.meets, trades: S.stats.trades,
    disc: Object.keys(S.discover).length, markers: S.markers.length, stuckEvents, maxStill: Math.round(maxStill), stuckWho, log, fails, random: ropt.built.length ? ropt.built.join(',') : '',
    lantern: Object.fromEntries(Object.entries(S.lantern).map(([c, L]) => [c, (L.road ? '道' : '・') + (L.bond ? '縁' : '・') + (L.goods ? '品' : '・')])),
  };
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : ['dreams', 'shaft', 'reverse', 'random', 'idle'];
const seeds = (process.env.SEEDS || '7').split(',').map(Number);
const maxDay = +(process.env.MAXDAY || 14);
for (const n of names) for (const sd of seeds) {
  const r = run(n, sd, maxDay);
  console.log(`== ${r.name} seed ${r.seed}  夜市 ${r.marketDay ? r.marketDay + '日目' : 'なし'}  終了 ${r.endDay}日目  (${r.ms}ms)`);
  console.log(`   灯: ${JSON.stringify(r.lit)}  状態: ${JSON.stringify(r.lantern)}`);
  console.log(`   建設 ${r.builds}・構造物 ${r.structs}・資材残り ${r.res}/累計 ${r.resTotal}・人口 ${r.pop}・叶った想像 ${r.dreams}・出会い ${r.meets}・商い ${r.trades}・発見 ${r.disc}・札 ${r.markers}`);
  console.log(`   詰まり(30秒以上同じマスで移動中) ${r.stuckEvents} 回・最長 ${r.maxStill} 秒 ${JSON.stringify(r.stuckWho)}`);
  if (r.fails.length) console.log('   失敗: ' + r.fails.join(' / '));
  if (process.env.LOG) console.log('   ' + r.log.join('\n   '));
  if (r.random) console.log('   ランダムに建てたもの: ' + r.random.split(',').length + '件');
}
