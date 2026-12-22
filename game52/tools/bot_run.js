// node tools/bot_run.js [nopals] [noloose] [q]  … 規則だけで通しプレイする
const HO = require('./load.js'); require('./bot.js');
const a = process.argv.slice(2);
const sim = new HO.Sim();
const opt = { pals: !a.includes('nopals'), loose: true, hop: a.includes('hop'), finds: a.includes('finds') };
const cnt = {};
const it = HO.botPlay(sim, opt, (...m) => console.log(...m));
let n = 0, r;
const t0 = Date.now();
const trace = a.includes('trace');
while (!(r = it.next()).done) {
  sim.step(r.value); n++;
  for (const e of sim.ev) { cnt[e.t] = (cnt[e.t] || 0) + 1; if (trace && ['rockhit', 'rockbreak', 'wake', 'breath', 'gatehit', 'loose', 'pal'].includes(e.t)) console.log('   *', e.t, JSON.stringify(e)); }
  sim.ev.length = 0;
  if (!isFinite(sim.p.x + sim.p.y + sim.p.vx)) { console.log('NaN'); break; }
  if (n > 120 * 60 * 40) { console.log('時間切れ'); break; }
}
console.log('掘りあてもの', sim.findSt.join('')); console.log('結果', r.value, 'steps', n, '実時間ms', Date.now() - t0, 'ms/step', ((Date.now() - t0) / n).toFixed(3));
console.log(JSON.stringify(cnt)); console.log(JSON.stringify(sim.stat), 'amber', sim.amber, 'lv', sim.level);
