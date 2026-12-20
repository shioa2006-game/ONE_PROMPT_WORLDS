// 何も建てずに数日まわして、住民が動くか確かめる
const { load, CORE } = require('./load');
const FM = load(CORE);
const S = FM.Sim.newGame(1);
S.speed = 1;
const t0 = Date.now();
const days = +(process.argv[2] || 2);
let frames = 0;
const actCount = {};
let stuckMax = 0;
const lastPos = new Map();
while (FM.Sim.dayOf(S) <= days) {
  FM.Sim.update(S, 1 / 30); frames++;
  if (frames % 300 === 0) {
    for (const a of S.agents) {
      const k = a.act ? a.act.type + ':' + (a.act.label || '') : 'none';
      actCount[k] = (actCount[k] || 0) + 1;
    }
  }
}
console.log('frames', frames, 'ms', Date.now() - t0, 'per-frame ms', ((Date.now() - t0) / frames).toFixed(3));
console.log('day', FM.Sim.dayOf(S), 'hour', FM.Sim.hourOf(S).toFixed(2), 'res', S.res, 'resTotal', S.resTotal);
const top = Object.entries(actCount).sort((a, b) => b[1] - a[1]).slice(0, 40);
for (const [k, v] of top) console.log(String(v).padStart(5), k);
console.log('stats', JSON.stringify(S.stats));
console.log('met', JSON.stringify(S.met));
let climbSum = 0, walkSum = 0;
for (let i = 0; i < S.tr.climb.length; i++) { climbSum += S.tr.climb[i]; walkSum += S.tr.walk[i]; }
console.log('trace climb', climbSum.toFixed(0), 'walk', walkSum.toFixed(0));
console.log('markers', S.markers.map(m => m.cell % 200 + ',' + Math.floor(m.cell / 200) + ' ' + JSON.stringify(m.purposes)).join('\n'));
console.log('book', S.book.map(e => e.day + ' ' + e.text).join('\n'));
for (const a of S.agents) console.log(a.id.padEnd(8), a.com, a.age, 'mood', a.mood.toFixed(0), 'climb', a.stats.climb, 'trips', a.stats.trips, 'dream', a.dream ? a.dream.key : '-', 'act', a.act ? a.act.type : '-');
