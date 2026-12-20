// 決まった建設計画を順に実行し、夜市まで何日かかるかを見る（検証用ボット）
// 使い方: node tools/bot_plan.js [planName] [maxDay]
const { load, CORE } = require('./load');
const FM = load(CORE);
const PLANS = {
  // 住民の想像（チョーク絵）に沿う計画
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
    { kind: 'building', type: 'house', x: 44, y: 96, opt: 1 },
  ],
};
const plan = PLANS[process.argv[2] || 'dreams'];
const maxDay = +(process.argv[3] || 12);
const S = FM.Sim.newGame(7);
let k = 0, frames = 0;
const log = [];
const t0 = Date.now();
let lastBook = 0;
while (FM.Sim.dayOf(S) <= maxDay) {
  FM.Sim.update(S, 1 / 20); frames++;
  if (k < plan.length && frames % 40 === 0) {
    const p = plan[k];
    const r = FM.Sim.build(S, p);
    if (r.ok) { log.push(`d${FM.Sim.dayOf(S)} ${FM.Sim.hourOf(S).toFixed(1)}h build ${p.type || p.kind} cost ${r.cost} res->${S.res}`); k++; }
    else if (!/資材が足りません/.test(r.reason)) { log.push('FAIL ' + JSON.stringify(p) + ' ' + r.reason); k++; }
  }
  while (lastBook < S.book.length) { const e = S.book[lastBook++]; log.push(`  d${e.day} ${e.hour.toFixed(1)}h [${e.kind}] ${e.title ? e.title + ' / ' : ''}${e.text}`); }
  if (S.flags.ending) { log.push('ENDING at day ' + FM.Sim.dayOf(S)); break; }
}
console.log(log.join('\n'));
console.log('ms', Date.now() - t0, 'day', FM.Sim.dayOf(S), 'res', S.res, 'pop', S.agents.length);
console.log('lanterns', JSON.stringify(S.lantern));
console.log('stats', JSON.stringify(S.stats));
for (const a of S.agents) console.log(a.id.padEnd(8), a.com, a.age, 'mood', a.mood.toFixed(0), 'climb', a.stats.climb, 'trips', a.stats.trips, 'job', a.job || '-', 'dream', a.dream ? a.dream.key : '-', 'done', a.dreamsDone.join(','));
