// 一手泥棒 ― 盤面の候補探し（設計補助。出力には解が含まれる）
//   node tools/gen.js <recipe> [count] [seed]
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
const { bfs, pathLabels } = require('./solve.js');
const { run } = require('./bots.js');

const RECIPES = {
  basic2: { units: { shield: [1, 2], cannon: [1, 2] }, cap: ['shield', 'cannon'], capHp: [2, 3], capStay: 0.7, pillars: [0, 2], pits: [0, 0], par: [2, 2], must: ['enemyHitCap'] },
  hook: { units: { shield: [0, 1], cannon: [1, 2], hook: [1, 1] }, cap: ['shield', 'cannon'], capHp: [2, 3], capStay: 0.8, pillars: [0, 1], pits: [0, 0], par: [2, 2], must: ['steal:hook', 'enemyHitCap'] },
  hookself: { units: { shield: [0, 1], cannon: [1, 2], hook: [1, 1] }, cap: ['shield', 'cannon'], capHp: [2, 3], capStay: 0.8, pillars: [0, 1], pits: [0, 0], par: [2, 2], must: ['pullThief', 'enemyHitCap'] },
  pit: { units: { shield: [1, 2], cannon: [0, 1], hook: [0, 1] }, cap: ['shield', 'cannon'], capHp: [3, 5], capStay: 0.5, pillars: [0, 1], pits: [1, 3], par: [2, 3], must: ['fallCap'] },
  pitff: { units: { shield: [1, 2], cannon: [0, 1], hook: [0, 1] }, cap: ['shield', 'cannon', 'hook'], capHp: [3, 4], capStay: 0.5, pillars: [0, 1], pits: [1, 2], par: [2, 3], must: ['fall', 'enemyHitCap'] },
  bomb: { units: { shield: [0, 1], cannon: [0, 1], bomber: [1, 2] }, cap: ['shield', 'cannon', 'bomber'], capHp: [3, 3], capStay: 0.7, pillars: [0, 1], pits: [0, 0], par: [2, 3], must: ['enemyBlastCap'] },
  keg: { units: { shield: [0, 1], cannon: [1, 2], bomber: [0, 1], keg: [2, 4] }, cap: ['shield', 'cannon'], capHp: [3, 4], capStay: 0.8, pillars: [0, 1], pits: [0, 0], par: [1, 2], must: ['keg'] },
  mirror: { units: { shield: [0, 1], cannon: [1, 2], mirror: [1, 1] }, cap: ['shield', 'cannon'], capHp: [3, 4], capStay: 0.8, pillars: [0, 2], pits: [0, 1], par: [2, 2], must: ['steal:swap', 'enemyHitCap'] },
  mix: { units: { shield: [1, 2], cannon: [1, 2], hook: [0, 1], bomber: [0, 1], mirror: [0, 1], keg: [0, 2] }, cap: ['shield', 'cannon', 'hook'], capHp: [4, 5], capStay: 0.6, pillars: [0, 2], pits: [0, 2], par: [3, 3], must: ['enemyHitCap'] },
  boss: { units: { cannon: [2, 2], mirror: [1, 1], bomber: [0, 1], shield: [0, 1], keg: [0, 1] }, cap: ['boss'], capAt: [2, 0], capOrder: 1, capHp: [5, 6], capStay: 1, pillars: [0, 1], pits: [0, 0], thiefRows: [3, 4], par: [4, 5], must: ['swapCap', 'enemyHitCap'] }
};

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }

function makeFloor(rec, rng) {
  const map = [];
  for (let y = 0; y < 5; y++) map.push(['.', '.', '.', '.', '.']);
  const used = new Set();
  function freeCell() {
    for (let i = 0; i < 200; i++) {
      const x = ri(rng, 0, 4), y = ri(rng, 0, 4);
      const k = x + ',' + y;
      if (!used.has(k)) { used.add(k); return [x, y]; }
    }
    return null;
  }
  const np = ri(rng, rec.pillars[0], rec.pillars[1]);
  for (let i = 0; i < np; i++) { const c = freeCell(); map[c[1]][c[0]] = '#'; }
  const no = ri(rng, rec.pits[0], rec.pits[1]);
  for (let i = 0; i < no; i++) { const c = freeCell(); map[c[1]][c[0]] = 'o'; }
  const units = [];
  if (rec.capAt) used.add(rec.capAt[0] + ',' + rec.capAt[1]);
  let t = freeCell();
  if (rec.thiefRows) { for (let i = 0; i < 50 && (t[1] < rec.thiefRows[0] || t[1] > rec.thiefRows[1]); i++) t = freeCell(); }
  units.push({ k: 'thief', x: t[0], y: t[1] });
  let order = 1;
  const capKind = rec.cap[ri(rng, 0, rec.cap.length - 1)];
  const others = [];
  for (const k in rec.units) {
    const n = ri(rng, rec.units[k][0], rec.units[k][1]);
    for (let i = 0; i < n; i++) others.push(k);
  }
  for (let i = others.length - 1; i > 0; i--) { const j = ri(rng, 0, i); [others[i], others[j]] = [others[j], others[i]]; }
  const capPos = rec.capOrder ? rec.capOrder - 1 : ri(rng, 0, others.length);
  const seq = others.slice(0, capPos).concat(['CAP']).concat(others.slice(capPos));
  for (const k of seq) {
    const c = (k === 'CAP' && rec.capAt) ? rec.capAt : freeCell();
    if (k === 'CAP') units.push({ k: capKind, x: c[0], y: c[1], o: order++, cap: true, hp: ri(rng, rec.capHp[0], rec.capHp[1]), stay: rng() < rec.capStay, face: ri(rng, 0, 3) });
    else if (k === 'keg') units.push({ k: 'keg', x: c[0], y: c[1] });
    else units.push({ k, x: c[0], y: c[1], o: order++, face: ri(rng, 0, 3) });
  }
  return { id: 0, map: map.map(r => r.join('')), units, par: rec.par[1] };
}

const LETTER = { thief: 'T', shield: 'S', cannon: 'K', hook: 'H', bomber: 'B', mirror: 'M', keg: 'X', boss: 'Z' };
const ARROW = ['^', '>', 'v', '<'];
function ascii(f, S) {
  S = S || R.createState(f);
  const rows = [];
  for (let y = 0; y < 5; y++) {
    let line = '';
    for (let x = 0; x < 5; x++) {
      const u = R.unitAt(S, x, y);
      if (u) {
        let s = LETTER[u.k];
        if (u.cap) s = s.toLowerCase() + u.hp;
        else if (u.o) s += u.o;
        else s += ' ';
        s += u.intent ? ARROW[u.intent.dir] : ' ';
        line += s.padEnd(5);
      } else line += (S.map[y][x] + '    ');
    }
    rows.push(line);
  }
  return rows.join('\n');
}

// 解の手順から、使われた相互作用の種類を集める
function tagsOf(S0, p) {
  const tags = new Set();
  let S = S0;
  for (const a of p) {
    const r = R.step(S, a);
    tags.add(a.type);
    for (const e of r.ev) {
      if (e.t === 'steal') tags.add('steal:' + e.tech);
      const by = e.by != null ? R.byId(r.S, e.by) : null;
      const u = e.u != null ? R.byId(r.S, e.u) : null;
      if (e.t === 'dmg' && by && by.k !== 'thief' && u && u.k !== 'thief') {
        if (u.cap || u.k === 'boss') { tags.add('enemyHitCap'); if (e.how === 'blast') tags.add('enemyBlastCap'); }
        else tags.add('enemyHitEnemy');
      }
      if (e.t === 'fall') { tags.add('fall'); if (u && u.cap) tags.add('fallCap'); }
      if (e.t === 'pull' && u && u.k === 'thief') tags.add('pullThief');
      if (e.t === 'pull' && u && u.cap) tags.add('pullCap');
      if (e.t === 'swapped') { tags.add('swap'); const ua = R.byId(r.S, e.a), ub = R.byId(r.S, e.b); if ((ua && (ua.cap || ua.k === 'boss')) || (ub && (ub.cap || ub.k === 'boss'))) tags.add('swapCap'); }
      if (e.t === 'act' && u && u.k === 'boss') tags.add('bossAct:' + e.tech);
      if (e.t === 'keg') tags.add('keg');
      if (e.t === 'bump') tags.add('bump');
    }
    S = r.S;
  }
  return tags;
}

function evaluate(f, rec) {
  const S0 = R.createState(f);
  const res = bfs(S0, rec.par[1] + 1, { cap: 4e5 });
  if (!res.depth || res.depth < rec.par[0] || res.depth > rec.par[1]) return null;
  const firsts = new Set(res.wins.map(w => R.actionLabel(S0, w.path[0])));
  const minDmg = Math.min(...res.wins.map(w => w.S.st.dmg));
  const must = rec.must || [];
  let onTheme = 0;
  for (const w of res.wins) {
    const tg = tagsOf(S0, w.path);
    if (must.every(m => tg.has(m))) onTheme++;
  }
  if (!onTheme) return null;
  const g = run(f, 'greedy');
  const st = run(f, 'strong');
  const wt = run(f, 'wait');
  const de = run(f, 'defend');
  let score = 0;
  score += (onTheme / res.wins.length) * 40;
  score += (firsts.size <= 1 ? 25 : firsts.size <= 2 ? 20 : firsts.size <= 4 ? 8 : 0);
  score += res.wins.length <= 3 ? 15 : res.wins.length <= 8 ? 8 : 0;
  score += (g.status !== 'win' || g.turns > res.depth) ? 25 : 0;
  score += (st.status !== 'win' || st.turns > res.depth) ? 10 : 0;
  score += (wt.status !== 'win') ? 10 : -40;
  score += (de.status !== 'win' || de.turns > res.depth) ? 5 : 0;
  score += minDmg === 0 ? 10 : 0;
  // 開始時に怪盗へ向いている攻撃の数（緊張感）
  const threat = R.threatToThief(S0, { type: 'wait' });
  score += threat && threat.dmg >= 1 && threat.dmg <= 2 ? 8 : 0;
  // 兵が多すぎる盤面は読みにくい
  score -= Math.max(0, f.units.length - 6) * 6;
  return { score, best: res.depth, wins: res.wins.length, onTheme, firsts: firsts.size, minDmg, g, st, wt,
    all: [...new Set(res.wins.map(w => pathLabels(S0, w.path) + ` [被弾${w.S.st.dmg} 討${w.S.st.ff}]`))].slice(0, 6) };
}

function main() {
  const name = process.argv[2] || 'basic2';
  const count = +(process.argv[3] || 300);
  const seed = +(process.argv[4] || 7);
  const show = +(process.argv[5] || 6);
  const rec = RECIPES[name];
  const rng = mulberry(seed);
  const found = [];
  for (let i = 0; i < count; i++) {
    const f = makeFloor(rec, rng);
    let ev = null;
    try { ev = evaluate(f, rec); } catch (e) { continue; }
    if (ev) found.push({ f, ev });
  }
  found.sort((a, b) => b.ev.score - a.ev.score);
  for (const { f, ev } of found.slice(0, show)) {
    console.log(`--- score ${ev.score.toFixed(0)} best=${ev.best} 勝ち筋=${ev.wins}(狙い通り${ev.onTheme}) 初手=${ev.firsts} 最少被弾=${ev.minDmg} greedy=${ev.g.status}${ev.g.turns} strong=${ev.st.status}${ev.st.turns} wait=${ev.wt.status}`);
    console.log(ascii(f));
    console.log(JSON.stringify({ map: f.map, units: f.units }));
    ev.all.forEach(l => console.log('   ' + l));
  }
  console.log(`候補 ${found.length}/${count}`);
}

if (require.main === module) main();
module.exports = { ascii, evaluate, tagsOf, RECIPES };
