// 作者向け。node game48/tools/routes.cjs [--trace]
// 霧の先を含む地図・水場・遺跡の条件をすべて知ったうえで、1旅ずつ計画する。
// 往路と復路は最短経路と寄り道重視の最短経路の組み合わせ。全経路の網羅ではない。
const assert = require('node:assert/strict');
const W = require('../js/world.js');
const trace = process.argv.includes('--trace');
const policies = {
  safe: '全員帰還優先', far: '遠出優先', fog: '霧晴らし優先', loot: 'しずく優先',
  cross: '花合わせ優先', repeat: '雫葉を毎回採用', simple: '無作為に植樹',
  shade: '序盤に荒野の木を残す', adjacent: '対照・端から順に植樹', fixed: '対照・最初の3系統だけ'
};
const parties = [];
for (let i = 0; i < 4; i++) for (let j = i + 1; j < 5; j++) {
  for (let k = j + 1; k < 6; k++) parties.push([i, j, k]);
}

// 霧の中も探索可能な「候補」とする。実行は1マスごとに本編の移動判定を使う。
function routes(s, ids, policy, detour) {
  const costs = W.map.map(({p, drop, kind}) => {
    if (W.gate(s, p, ids)) return Infinity;
    if (!detour) return 1;
    if (kind === 'well' || s.wild.some(t => t.p === p) || s.tuned.includes(p)) return .22;
    if (drop && !s.looted.includes(p)) return policy === 'loot' ? .15 : .55;
    if (policy === 'fog' && !s.seen.includes(p)) return .42;
    return s.road.includes(p) ? 1 : .94;
  });
  const dist = W.map.map(() => Infinity), paths = [], q = [W.home];
  paths[W.home] = [];
  dist[W.home] = 0;
  while (q.length) {
    q.sort((a,b) => dist[b] - dist[a]);
    const from = q.pop();
    for (const p of W.around[from]) {
      const cost = dist[from] + costs[p];
      if (cost >= dist[p]) continue;
      if (!Number.isFinite(dist[p])) q.push(p);
      dist[p] = cost;
      paths[p] = [...paths[from], p];
    }
  }
  return paths;
}

// 旅で変わる配列と当事者だけ複製し、試行間に結果が漏れないようにする。
function fork(initial, ids) {
  const s = {...initial};
  for (const key in s) if (Array.isArray(s[key])) s[key] = s[key].slice();
  for (const id of ids) s.people[id - 1] = {...W.kid(s, id)};
  assert(W.depart(s, ids));
  return s;
}

function walk(initial, ids, trail, target) {
  const s = fork(initial, ids);
  const targetSong = W.map[target].ruin && !s.tuned.includes(target);
  let rests = 0, special = 0;
  for (const p of trail) {
    const step = W.step(s, p);
    if (!step) return null; // 荒野に残った子がいないと行けなくなった
    if (step.shade) rests++;
    if (step.guide || W.map[p].kind === 'arch') special++;
    if (s.phase === 'song') W.listen(s, !targetSong || p === target);
    if (s.phase === 'root') {
      const members = W.members(s);
      const stay = members.find(k => k.genes.length === 1) || members.find(k => !W.combo(k)) || members[0];
      W.root(s, stay.id);
    }
    if (s.phase === 'plant' || s.phase === 'ending') break;
  }
  assert(['plant','ending'].includes(s.phase));
  return {s, rests, special};
}

function score(before, {s, rests, special}, policy, destination) {
  if (s.phase === 'ending') return 1e6 + s.run.water - s.run.steps;
  const run = s.run;
  const loss = s.wild.length - before.wild.length;
  const song = +(s.tuned.length > before.tuned.length);
  const earned = s.bank - before.bank;
  const area = s.seen.length - before.seen.length;
  const roads = s.road.length - before.road.length;
  const combos = W.members(s, run.start).filter(W.combo).length;
  if ((!earned && !roads && !song) || (policy === 'safe' && loss)) return -Infinity;
  let value = 65 * song + 5 * earned + area * .25 + roads * .5 + run.water * .5 - run.steps * .25 - loss * 32;
  switch (policy) {
    case 'safe': value += 3 * run.water; break;
    case 'far': value += 6 * W.xy(destination)[0] - 20 * song + loss * 17; break;
    case 'fog': value += area * 4 - 25 * song; break;
    case 'loot': value += 11 * earned - 57 * song; break;
    case 'cross': value += 6 * combos + 2 * special; break;
    case 'shade':
      // 最初の3旅だけ、道中に1人残る旅を優先。その後は木陰を経由する。
      if (s.trip <= 3 && loss === 1) value += 140;
      value += 6 * rests;
      break;
  }
  return value;
}

function plan(s, policy) {
  let best = null, high = -Infinity;
  const roster = s.roster.slice().sort((a,b) => W.kid(s,a).genes[0] - W.kid(s,b).genes[0]);
  for (const primary of parties) {
    if (policy === 'repeat' && !primary.includes(3)) continue;
    if (policy === 'fixed' && primary !== parties[0]) continue;
    const ids = primary.map(g => roster[g]);
    const fast = routes(s, ids, policy, false);
    const scenic = routes(s, ids, policy, true);
    for (const {p, drop, ruin} of W.map) {
      const goal = p === W.spring && !W.ready(s, ids);
      const wantSong = ruin && !s.tuned.includes(p) && !W.need(s,p,ids).length;
      if (!fast[p] || p === W.home) continue;
      if (!goal && !wantSong && (!drop || s.looted.includes(p))) {
        if (s.road.includes(p) || !['far','fog','shade'].includes(policy)) continue;
      }
      const options = [fast[p]];
      if (scenic[p].join() !== fast[p].join()) options.push(scenic[p]);
      for (const out of options) for (const back of options) {
        const trail = [...out, ...back.slice(0,-1).reverse(), W.home];
        const run = walk(s, ids, trail, p);
        if (!run) continue;
        const value = score(s, run, policy, p);
        if (value > high) {
          high = value;
          best = run;
        }
      }
    }
  }
  return best;
}

// simple と adjacent は植樹位置だけが異なる。花合わせ優先時は隣の木の候補から組み合わせを選ぶ。
function plant(s, policy) {
  const free = Array.from({length:W.plots}, (_,i) => W.page(s) * W.plots + i)
    .filter(slot => !s.trees.some(t => t.slot === slot));
  let seed = 2026 + s.trip;
  for (const id of s.run.party) {
    seed = Math.imul(1664525,seed) + 1013904223 >>> 0;
    const index = policy === 'simple' ? seed % free.length : 0;
    assert(W.place(s, id, free.splice(index, 1)[0]));
  }
  if (policy === 'cross') for (const tree of s.plots) {
    const g = W.kid(s, tree.id).genes[0];
    const index = W.matches(s, tree).findIndex(({h}) => W.combo({genes:[g,h]}));
    if (index >= 0) tree.choice = index;
  }
  assert(W.bloom(s));
  W.next(s);
}

function play(policy) {
  let s = W.fresh(), steps = 0, trips = 0, rests = 0, combos = 0, mixed = 0;
  while (trips < 20) {
    const result = plan(s, policy);
    if (!result) break;
    s = result.s;
    rests += result.rests;
    steps += s.run.steps;
    trips++;
    if (trace) console.log(policies[policy], s.trip, W.members(s,s.run.start).map(k => k.name + k.genes.join('+')).join('/'),
      s.run.trail.join('→'), s.phase, '雨音', s.run.song, 'しずく累計',s.bank, '荒野の木', s.wild.length);
    if (s.phase === 'ending') break;
    plant(s, policy);
    combos += W.members(s, s.born).filter(W.combo).length;
    mixed += W.members(s, s.born).filter(k => k.genes.length > 1).length;
  }
  assert.equal(new Set(s.trees.map(t => t.slot)).size, s.trees.length);
  return {方針:policies[policy], 源泉:s.phase === 'ending' ? '復活' : '未達', 旅:trips, 歩:steps,
    雨音:s.tuned.length, しずく:s.bank, 可視:s.seen.length, 踏破:s.road.length,
    丘:s.trees.length, 荒野:s.wild.length, 木陰:rests, 二特性: mixed, 花合わせ:combos};
}
console.table(Object.keys(policies).map(play));
