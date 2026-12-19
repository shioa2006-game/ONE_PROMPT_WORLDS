// 家系樹 ― 遊び方の方針ごとに、最初から結末まで自動で遊ばせる（ルールエンジンだけを使う）
// 使い方: node tools/sim.js [方針|all] [回数] [--verbose]
//   方針: safe far explore drops combo mono careless sacrifice
// これは「ボットによるシミュレーション」であり、人が遊んだ結果ではない。
'use strict';
const KJ = require('./load.js');
const { U, D, E } = KJ;
const M = E.M;

const STYLES = {
  safe:      { margin: 2, value: { frontier: 2, drop: 3, seed: 30, tablet: 4, dspring: 6 }, sprout: 'balanced', plant: 'smart', root: 'emergency' },
  far:       { margin: 0, value: { frontier: 3, drop: 2, seed: 30, tablet: 3, dspring: 5 }, sprout: 'balanced', plant: 'smart', root: 'emergency' },
  explore:   { margin: 1, value: { frontier: 6, drop: 1, seed: 30, tablet: 3, dspring: 4 }, sprout: 'balanced', plant: 'smart', root: 'emergency' },
  drops:     { margin: 1, value: { frontier: 1, drop: 8, seed: 30, tablet: 1, dspring: 3 }, sprout: 'balanced', plant: 'smart', root: 'emergency' },
  combo:     { margin: 1, value: { frontier: 2, drop: 3, seed: 30, tablet: 5, dspring: 5 }, sprout: 'combo', plant: 'combo', root: 'emergency' },
  mono:      { margin: 1, value: { frontier: 2, drop: 3, seed: 30, tablet: 3, dspring: 5 }, sprout: 'mono', plant: 'smart', root: 'emergency', focus: 'tendril' },
  careless:  { margin: 1, value: { frontier: 2, drop: 3, seed: 30, tablet: 3, dspring: 5 }, sprout: 'random', plant: 'random', root: 'emergency' },
  sacrifice: { margin: 1, value: { frontier: 3, drop: 3, seed: 30, tablet: 3, dspring: 5 }, sprout: 'balanced', plant: 'smart', root: 'often' },
};

function rng(seed) { return U.mulberry32(seed); }

// ---- 前向きの最短（水の量）-------------------------------------------------------
function forward(S, from, ab) {
  const n = M.cells.length;
  const dist = new Float64Array(n).fill(Infinity);
  const prev = new Array(n).fill(null);
  const done = new Uint8Array(n);
  dist[from] = 0;
  for (;;) {
    let h = -1, bv = Infinity;
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < bv) { bv = dist[i]; h = i; }
    if (h < 0) break;
    done[h] = 1;
    if (h === M.home && h !== from) continue;
    for (const m of E.moves(S, h, ab, true)) {
      const v = dist[h] + m.cost + 0.01;
      if (v < dist[m.to]) { dist[m.to] = v; prev[m.to] = { from: h, m }; }
    }
  }
  return { dist, prev };
}
// 着いたときに残る水がいちばん多い道（水場・木陰での回復もふくむ）
function forwardW(S, from, ab, cap, water, used) {
  const n = M.cells.length;
  const best = new Float64Array(n).fill(-1);
  const prev = new Array(n).fill(null);
  const done = new Uint8Array(n);
  best[from] = water;
  for (;;) {
    let h = -1, bv = -1;
    for (let i = 0; i < n; i++) if (!done[i] && best[i] > bv) { bv = best[i]; h = i; }
    if (h < 0) break;
    done[h] = 1;
    if (h === M.home && h !== from) continue;
    for (const m of E.moves(S, h, ab, true)) {
      let w = Math.round(best[h]) - m.cost;
      if (w < 0) continue;
      w = E.applyRest(S, m.to, ab, Object.assign({}, used), w, cap);
      const v = w - (Math.round(best[h]) - best[h]) - 0.001; // 同じ水なら歩数の少ない道
      if (v > best[m.to] + 1e-9 && !done[m.to]) { best[m.to] = v; prev[m.to] = { from: h, m }; }
    }
  }
  return { best, prev };
}
function pathTo(fw, from, to) {
  if (!fw.prev[to]) return null;
  const path = []; let cur = to;
  while (cur !== from) { const p = fw.prev[cur]; path.unshift(p.m); cur = p.from; }
  return path;
}

// ---- 目当てを選ぶ -----------------------------------------------------------------
function targets(S, st) {
  const ex = S.exp;
  const ab = E.abilities(S, ex.members);
  const out = [];
  // 源泉
  if (ab.spring && S.map.rev[M.spring]) out.push({ id: M.spring, v: 1000, kind: 'spring' });
  D.OBJECTS.forEach((o, i) => {
    if (S.map.taken[i]) return;
    const id = o[1] * D.W + o[0];
    if (!S.map.rev[id]) return;
    if (o[2] === 'drop') out.push({ id, v: st.value.drop * o[3], kind: 'drop' });
    if (o[2] === 'seed') out.push({ id, v: st.value.seed, kind: 'seed' });
    if (o[2] === 'tablet') out.push({ id, v: st.value.tablet, kind: 'tablet' });
  });
  for (const k in S.map.stash) out.push({ id: +k, v: 20, kind: 'stash' });
  for (const t of E.wildTrees(S)) if (!t.keepTaken && E.treeAge(S, t) >= 1) out.push({ id: t.hex, v: 12, kind: 'keep' });
  if (ab.spring) for (const c of M.cells) if (c.ch === 'U' && !S.map.opened[c.id] && S.map.rev[c.id]) out.push({ id: c.id, v: st.value.dspring, kind: 'dspring' });
  // 縦穴の口（つるで下りられるのに、底がまだ見えていない）
  for (const k in M.shaft) {
    const sh = M.shaft[k];
    if (S.map.rev[+k] && !S.map.rev[sh.to] && (ab.vine || S.map.vines[sh.pair])) out.push({ id: +k, v: st.value.frontier * 4, kind: 'shaft' });
  }
  // 霧のふち
  for (const c of M.cells) {
    if (!S.map.rev[c.id] || !E.canEnter(S, c.id, ab) || c.id === M.home) continue;
    let unk = 0;
    for (const n of c.nb) if (n >= 0 && !S.map.rev[n]) unk++;
    // 霧の向こうに光る種があれば、そちらへ寄る
    let near = 0;
    for (const g of E.seedGlints(S)) if (!S.map.rev[g.id]) near = Math.max(near, 6 - E.dist(c.id, g.id));
    if (unk) out.push({ id: c.id, v: st.value.frontier * Math.min(3, unk) * 0.5 + Math.max(0, near), kind: 'frontier' });
  }
  return out;
}

function planStep(S, st, r, keep) {
  const ex = S.exp;
  const ab = E.abilities(S, ex.members);
  const fw = forward(S, ex.pos, ab);
  const fwW = forwardW(S, ex.pos, ab, ex.cap, ex.water, ex.used);
  // 経路をたどって、着いたあと丘へ帰れるだけの水が残るか
  const safeVia = (t, margin) => {
    const path = pathTo(fwW, ex.pos, t) || pathTo(fw, ex.pos, t);
    if (!path) return null;
    const sim = E.simulate(S, path);
    if (sim.fail >= 0) return null;
    // 源泉は行ったきりでよい（着けば旅は終わる）
    if (t === M.spring && ab.spring) return path;
    const need = E.needMap(S, ab, ex.cap, sim.used)[t];
    return sim.water - need >= margin ? path : null;
  };
  // いまの目当てがまだ行ける場所なら、それを続ける（行ったり来たりしない）
  if (keep && keep.id !== ex.pos && fw.dist[keep.id] < Infinity) {
    const path = safeVia(keep.id, keep.kind === 'spring' ? 0 : st.margin);
    if (path) return { t: keep, path };
  }
  const all = targets(S, st);
  const cand = all.filter((t) => t.id !== ex.pos && fw.dist[t.id] < Infinity);
  cand.forEach((t) => { t.score = t.v / (1 + fw.dist[t.id]) + r() * 0.01; });
  cand.sort((a, b) => b.score - a.score);
  let best = null;
  for (const t of cand.slice(0, 24)) {
    const path = safeVia(t.id, t.kind === 'spring' ? 0 : st.margin);
    if (path) { best = { t, path, score: t.score }; break; }
  }
  // 水場（何度でも満タンになる）に寄れば届く目当て
  const needNow = E.needMap(S, ab, ex.cap, ex.used);
  for (const c of M.cells) {
    if (c.id === ex.pos || !S.map.rev[c.id] || fw.dist[c.id] === Infinity) continue;
    if (!(c.ch === 'O' || S.map.opened[c.id] || (c.ch === 'U' && ab.spring))) continue;
    let fwR = null, bestT = null, bs = -Infinity;
    for (const t of all) {
      if (t.id === c.id || t.id === ex.pos) continue;
      if (best && t.v / (1 + fw.dist[c.id]) <= best.score) continue; // どうやっても今の案に勝てない
      if (!fwR) fwR = forward(S, c.id, ab);
      const d = fwR.dist[t.id];
      if (d === Infinity || d + needNow[t.id] > ex.cap - st.margin) continue;
      const sc = t.v / (1 + fw.dist[c.id] + d);
      if (sc > bs) { bs = sc; bestT = t; }
    }
    if (!bestT || (best && bs <= best.score)) continue;
    const path = safeVia(c.id, 0);
    if (path) best = { t: { id: c.id, v: bestT.v, kind: 'refill', final: bestT }, path, score: bs };
  }
  return best;
}

// ---- 旅 -------------------------------------------------------------------------------
function expedition(S, st, r, log) {
  let guard = 0;
  let rootedThisTrip = false;
  let keep = null;
  const visits = {};
  while (S.exp && guard++ < 400) {
    visits[S.exp.pos] = (visits[S.exp.pos] || 0) + 1;
    const ex = S.exp;
    // 源泉に着いた
    if (E.canRevive(S)) {
      const k = ex.members.find((id) => E.combo(S.kids[id]) === 'spring');
      E.revive(S, k);
      return 'ending';
    }
    // 意図して木を残す
    if (st.root === 'often' && !rootedThisTrip && ex.members.length >= 2 && E.canRoot(S) && E.dist(ex.pos, M.home) >= 5 && !E.treesAt(S, ex.pos).length) {
      let near = false;
      for (const t of E.wildTrees(S)) if (E.dist(t.hex, ex.pos) <= 3) near = true;
      if (!near) {
        const victim = pickVictim(S, ex.members);
        E.rootKid(S, victim); rootedThisTrip = true; log.roots++;
        continue;
      }
    }
    const plan = visits[ex.pos] > 6 ? null : planStep(S, st, r, keep);
    if (plan) {
      keep = plan.t;
      const ev = E.doMove(S, plan.path[0]);
      if (ev.some((e) => e.type === 'home')) { E.endExpedition(S, true); return 'home'; }
      continue;
    }
    // 丘の上で行き先がない：旅をやめる
    if (ex.pos === M.home) { E.endExpedition(S, true); log.idle = (log.idle || 0) + 1; return 'idle'; }
    // 帰る
    const need = E.returnNeed(S);
    if (need <= ex.water) {
      const path = E.returnPath(S);
      for (const m of path) {
        const ev = E.doMove(S, m);
        if (ev.some((e) => e.type === 'home')) { E.endExpedition(S, true); return 'home'; }
        if (ev[0].type === 'invalid' || ev[0].type === 'nowater') break;
      }
      if (S.exp) continue;
      return 'home';
    }
    // 帰れない：だれかが根を張って水を託す
    const victim = pickVictim(S, ex.members);
    log.roots++; log.emergency++;
    const ev = E.rootKid(S, victim);
    if (ev.some((e) => e.type === 'end')) { log.wipes++; return 'wipe'; }
  }
  if (S.exp) { // 念のため（ここに来たらボットの不具合）
    let g2 = 0;
    while (S.exp && g2++ < 5) E.rootKid(S, S.exp.members[0]);
    log.wipes++; log.stuck = (log.stuck || 0) + 1;
    return 'stuck';
  }
  return 'home';
}
function pickVictim(S, ids) {
  // 価値の低い子（特徴が少ない・掛け合わせなし・いずみ根でない）
  let best = ids[0], bv = Infinity;
  for (const id of ids) {
    const k = S.kids[id];
    const v = k.traits.length * 2 + (E.combo(k) ? 10 : 0);
    if (v < bv) { bv = v; best = id; }
  }
  return best;
}

// ---- 足りない力（人が「次に要る力」を考えるのと同じ材料だけを使う）----------------
// 見つけた障害（S.blocks）・見えている光る種・まだ持っていない掛け合わせ を手がかりに、
// どの特徴が欲しいかを重みで返す。
function demand(S, st) {
  const have = {};
  for (const id of S.roster) { const k = S.kids[id]; for (const t of k.traits) have[t] = (have[t] || 0) + 1; const c = E.combo(k); if (c) have[c] = (have[c] || 0) + 1; }
  const dem = { tendril: 1, glow: 2, fluff: 1, root: 1, succ: 1.5, thorn: 1, vine: 0, firefly: 0, spring: 0 };
  for (const b of S.blocks) {
    const t = E.BLOCK_NEED[b];
    if (b === 'shaft' && Object.keys(S.map.vines).length) continue;
    if (b === 'chasm') { dem.fluff += have.fluff ? 1 : 6; continue; }
    if (b === 'shaft') { dem.vine += have.vine ? 2 : 9; dem.tendril += 1; dem.glow += 2; continue; }
    if (b === 'rift') { dem.firefly += have.firefly ? 2 : 8; dem.fluff += 1; dem.glow += 2; continue; }
    if (b === 'dspring' || b === 'spring') { dem.spring += have.spring ? (have.spring >= 2 ? 0 : 2) : 7; continue; }
    dem[t] += have[t] ? 1 : 6;
  }
  // まだ取っていない光る種のある方角に要る力（種の手前の障害は S.blocks に出る）
  if (st && st.sprout === 'mono') { for (const t in dem) dem[t] *= 0.3; dem[st.focus] = 10; }
  return { dem, have };
}
function fruitValue(S, f, D0, st) {
  const { dem, have } = D0;
  let v = 0;
  for (const t of f.traits) v += dem[t] / (1 + (have[t] || 0));
  if (f.combo) v += dem[f.combo] / (1 + (have[f.combo] || 0)) + (st.sprout === 'combo' ? 6 : 0);
  if (f.combo && S.combosSeen.indexOf(f.combo) < 0) v += 3;
  return v;
}

// ---- 旅支度：そのパーティで「行って帰れる」ところに、どれだけ値打ちがあるか ------------------
function partyValue(S, set, st) {
  const ab = E.abilities(S, set);
  const cap = set.reduce((n, id) => n + E.kidCap(S.kids[id]), 0);
  const need = E.needMap(S, ab, cap, {});
  // 前向き：丘から、着いたときに残る水（回復もふくむ）
  const fwW = forwardW(S, M.home, ab, cap, cap, {});
  const ok = (id) => fwW.best[id] >= 0 && fwW.best[id] - need[id] >= st.margin - 0.01;
  let sc = 0;
  D.OBJECTS.forEach((o, i) => {
    if (S.map.taken[i]) return;
    const id = o[1] * D.W + o[0];
    if (!ok(id)) return;
    if (o[2] === 'drop') sc += st.value.drop * o[3] * (S.map.rev[id] ? 1 : 0.5);
    if (o[2] === 'seed') sc += st.value.seed;
    if (o[2] === 'tablet') sc += st.value.tablet * (S.map.rev[id] ? 1 : 0.5);
  });
  // 霧の中：行ける場所から見わたせる範囲（縦穴の底もふくむ）
  const hidden = M.cells.filter((c) => !S.map.rev[c.id]);
  const seenBy = new Set();
  for (const c of M.cells) {
    if (!ok(c.id) || !hidden.length) continue;
    const rad = E.visionAt(S, c.id, ab);
    for (const u of hidden) if (!seenBy.has(u.id) && U.axDist(c.q, c.ar, u.q, u.ar) <= rad) seenBy.add(u.id);
    const sh = M.shaft[c.id];
    if (sh && (ab.vine || S.map.vines[sh.pair])) {
      const B = M.cells[sh.to];
      for (const u of hidden) if (!seenBy.has(u.id) && U.axDist(B.q, B.ar, u.q, u.ar) <= 1) seenBy.add(u.id);
    }
  }
  sc += seenBy.size * st.value.frontier * 0.4;
  if (ab.spring) {
    for (const c of M.cells) if (c.ch === 'U' && !S.map.opened[c.id] && ok(c.id)) sc += st.value.dspring;
    if (fwW.best[M.spring] >= 0 && S.map.rev[M.spring]) sc += 500;
  }
  for (const k in S.map.stash) if (ok(+k)) sc += 15;
  sc += cap * 0.3;
  return sc;
}
function chooseParty(S, st, r) {
  const ids = S.roster.slice();
  const combos = [];
  for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) for (let c = b + 1; c < ids.length; c++) combos.push([ids[a], ids[b], ids[c]]);
  if (ids.length < 3) combos.push(ids.slice());
  let best = null, bv = -Infinity;
  for (const set of combos) {
    let sc = partyValue(S, set, st);
    if (st.sprout === 'mono') sc += E.abilities(S, set)[st.focus] * 20;
    sc += r() * 0.5;
    if (sc > bv) { bv = sc; best = set; }
  }
  return best;
}

// ---- 植える ---------------------------------------------------------------------------
function plantAll(S, st, r) {
  while (S.pend.length) {
    const it = S.pend[0];
    const free = [];
    for (const p of E.HILL.plots) if (!S.plots[p.i] && E.plotOpen(S, p.i)) free.push(p.i);
    if (!free.length) { E.plantFoot(S, 0); continue; }
    let plot;
    if (st.plant === 'random') plot = free[Math.floor(r() * free.length)];
    else {
      const D0 = demand(S, st);
      // すでにこの世代に実った実の特徴も「持っている」に数える（同じ実ばかりにしない）
      for (const f of S.fruits) { for (const t of f.traits) D0.have[t] = (D0.have[t] || 0) + 0.5; if (f.combo) D0.have[f.combo] = (D0.have[f.combo] || 0) + 0.5; }
      let bv = -Infinity;
      for (const pi of free) {
        const pv = E.previewPlant(S, it, pi) || [];
        let v = 0;
        for (const f of pv) v += fruitValue(S, f, D0, st) + 0.5;
        v += r() * 0.2;
        if (v > bv) { bv = v; plot = pi; }
      }
    }
    E.plant(S, 0, plot);
  }
  E.finishPlanting(S);
}

// ---- 芽吹き ---------------------------------------------------------------------------
function sproutAll(S, st, r) {
  let guard = 0;
  while (E.canSprout(S) && S.fruits.length && guard++ < 20) {
    const D0 = demand(S, st);
    let best = null, bv = -Infinity;
    for (const f of S.fruits) {
      let v;
      if (st.sprout === 'random') v = r();
      else v = fruitValue(S, f, D0, st) + (f.kind === 'keep' ? 1 : 0) + r() * 0.3;
      if (v > bv) { bv = v; best = f; }
    }
    E.sprout(S, best.id);
  }
  E.toParty(S);
}

// ---- 一回のゲーム -------------------------------------------------------------------------
function play(style, seed, verbose) {
  const st = STYLES[style];
  const r = rng(seed * 7 + 3);
  const S = E.newGame(seed);
  const log = { style, seed, gens: 0, exps: 0, roots: 0, emergency: 0, wipes: 0, drops: 0, born: 0, steps: 0, ended: false, comboGen: {}, seedGen: {}, route: null, maxRoster: 0, dropsLeft: [], fallback: 0 };
  while (!S.ended && S.gen <= 40) {
    if (S.phase === 'hill') {
      if (S.step === 'plant') plantAll(S, st, r);
      if (S.step === 'sprout') sproutAll(S, st, r);
      const before = S.stats.born;
      if (S.step === 'party') {
        const fb = S.roster.filter((id) => S.kids[id].founderKid && S.kids[id].bornGen === S.gen).length;
        log.fallback += 0;
        const party = chooseParty(S, st, r);
        E.startExpedition(S, party);
      }
      log.maxRoster = Math.max(log.maxRoster, S.roster.length + 3);
    }
    if (S.phase === 'exp') {
      const res = expedition(S, st, r, log);
      log.exps++;
      if (verbose) console.log('  第' + (S.gen - (res === 'ending' ? 0 : 1)) + '世代', res, 'しずく', S.drops, '名簿', S.roster.length, '丘の木', E.hillCount(S), '荒野の木', E.wildTrees(S).length);
      for (const c of S.combosSeen) if (!log.comboGen[c]) log.comboGen[c] = S.gen;
      for (const t of ['fluff', 'glow', 'thorn']) if (!log.seedGen[t] && Object.values(S.kids).some((k) => k.id === 'anc_' + t || (S.pend || []).some((p) => p.trait === t))) log.seedGen[t] = S.gen;
      if (res === 'ending') break;
    }
  }
  log.ended = !!S.ended;
  log.gens = S.gen;
  log.drops = S.stats.drops;
  log.born = S.stats.born;
  log.steps = S.stats.steps;
  log.springs = S.stats.springs;
  log.vines = Object.keys(S.map.vines).length;
  log.revealed = Object.keys(S.map.rev).length;
  log.hill = E.hillCount(S);
  log.wild = E.wildTrees(S).length;
  return log;
}

module.exports = { STYLES, forwardW, play, expedition, planStep, chooseParty, partyValue, plantAll, sproutAll, targets, forward, pathTo, rng, demand };
if (require.main !== module) return;
// ---- まとめ ------------------------------------------------------------------------------
const args = process.argv.slice(2);
const which = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
const runs = +(args[1] || 20);
const verbose = args.indexOf('--verbose') >= 0;
const styles = which === 'all' ? Object.keys(STYLES) : [which];
console.log('方針ごとの自動プレイ（ボット）: 各 ' + runs + ' 回');
console.log('方針      完走  世代(中央/最小/最大)  旅  しずく  生まれた子  根を張る(うち緊急)  全滅  歩数  ひらいた泉  丘の木/荒野の木  初めて掛け合わせ(世代)');
for (const style of styles) {
  const logs = [];
  for (let i = 0; i < runs; i++) logs.push(play(style, 1000 + i, verbose && i === 0));
  const done = logs.filter((l) => l.ended);
  const med = (arr) => { const a = arr.slice().sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : '-'; };
  const avg = (arr) => (arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : '-');
  const gens = done.map((l) => l.gens);
  const cg = {};
  for (const c of ['spring', 'vine', 'firefly']) cg[c] = med(logs.map((l) => l.comboGen[c]).filter(Boolean));
  console.log(
    style.padEnd(9), (done.length + '/' + runs).padStart(5),
    ('  ' + med(gens) + '/' + (gens.length ? Math.min(...gens) : '-') + '/' + (gens.length ? Math.max(...gens) : '-')).padEnd(22),
    avg(logs.map((l) => l.exps)).padStart(4),
    avg(logs.map((l) => l.drops)).padStart(7),
    avg(logs.map((l) => l.born)).padStart(9),
    (avg(logs.map((l) => l.roots)) + '(' + avg(logs.map((l) => l.emergency)) + ')').padStart(16),
    avg(logs.map((l) => l.wipes)).padStart(6),
    avg(logs.map((l) => l.steps)).padStart(6),
    avg(logs.map((l) => l.springs)).padStart(8),
    (avg(logs.map((l) => l.hill)) + '/' + avg(logs.map((l) => l.wild))).padStart(12),
    '  いずみ根' + cg.spring + ' ひかりづる' + cg.vine + ' ほたる綿毛' + cg.firefly,
  );
}
