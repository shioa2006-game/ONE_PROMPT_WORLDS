// 願いの絵（チョーク）の道が、いまの町で本当に架けられるかを確かめる（検証用）
// 使い方: node tools/sketch_check.js [日数=6] [種=7,11]
// 1 台本の願い　2 よじ登りの願い　3 絵の判定と本物の建設のくらべ　4 自動プレイ中の願い　5 古い版のセーブの絵
const fs = require('fs'), path = require('path');
const { load, CORE } = require('./load');
const FM = load(CORE.concat(['save.js']));
const { Sim, World: Wd, D, U, Story, Save } = FM, W = D.W;
const DAYS = +(process.argv[2] || 6), SEEDS = (process.argv[3] || '7,11').split(',').map(Number);
let ng = 0;
const ok = (c, t) => { console.log((c ? 'OK  ' : 'NG  ') + t); if (!c) ng++; };
const ROAD = { stairs: 1, ladder: 1, lift: 1, bridge: 1, dig: 1 };
const roads = (d) => (d.sketch || []).filter(p => ROAD[p.t]);
const specOf = (p) => p.t === 'stairs' ? { kind: 'stairs', x0: p.from[0], y0: p.from[1], x1: p.to[0], y1: p.to[1] } : p.t === 'bridge' ? { kind: 'plat', x0: p.x0, y0: p.y, x1: p.x1, y1: p.y } : p.t === 'dig' ? { kind: 'dig', x0: p.x0, y0: p.y0, x1: p.x1, y1: p.y1 } : { kind: p.t, x0: p.x, y0: p.y0, x1: p.x, y1: p.y1 };
function fresh(seed) { const S = Sim.newGame(seed || 7); S.res = 99999; for (const k of Object.keys(D.B).concat(Object.keys(D.R))) S.unlocked[k] = true; return S; }
// 絵のとおりに、本物の建設で順に建てる。架けられなかった部品の番号を返す
function buildAll(S, sketch) { const bad = []; roads({ sketch }).forEach((p, k) => { const r = Sim.build(S, specOf(p), { noUndo: true }); if (!r.ok) bad.push(k + ':' + p.t + ' ' + r.reason); }); return bad; }

console.log('== 1 台本の願い：絵のとおりに建てられて、願いが叶う');
for (const lift of [false, true]) for (const id in Story._SCRIPT) Story._SCRIPT[id].forEach((f, k) => {
  const S = fresh(), a = Sim.agentById(S, id);
  S.unlocked.lift = lift; S.met.fire_fish = S.met.fish_fire = 1;
  if (id === 'thomas' && k === 1) { const r = Sim.build(S, { kind: 'building', type: 'forge', x: 78, y: 68 }, { noUndo: true }); if (!r.ok) { const s = Wd.findSite(S.w, 'forge', 79, 70, 10); Sim.build(S, { kind: 'building', type: 'forge', x: s.x, y: s.y }, { noUndo: true }); } }
  const d = f(S, a);
  if (!d) return;
  const n = roads(d).length, arrow = d.sketch.some(p => p.t === 'path');
  if (!n && !arrow) return;
  if (!n) { if (!lift) console.log('    ' + d.key + '：矢印だけ'); return; }
  const bad = (S.unlocked.lift = true, buildAll(S, d.sketch));
  ok(!bad.length && (arrow || Story.testDream(S, a, d)), d.key + (lift ? '（滑車あり）' : '') + '：' + roads(d).map(p => p.t).join('・') + ' を絵のとおりに建てて叶う' + (bad.length ? ' ' + bad.join(' / ') : ''));
});

console.log('== 2 よじ登りの願い');
{
  const seen = new Set(); let n = 0, lad = 0, arr = 0, bad = 0;
  for (const seed of SEEDS) {
    const S = Sim.newGame(seed); let fr = 0;
    while (Sim.dayOf(S) <= 4) {
      Sim.update(S, 1 / 20);
      if (++fr % 200) continue;
      for (const a of S.agents) for (const p of a.pain || []) {
        if (!p.cells || p.cells.length < 6) continue;
        let top = p.cells[0], bot = p.cells[0];
        for (const c of p.cells) { if (((c / W) | 0) < ((top / W) | 0)) top = c; if (((c / W) | 0) > ((bot / W) | 0)) bot = c; }
        const key = top + '_' + bot;
        if (seen.has(key)) continue;
        seen.add(key); n++;
        const test = { t: 'reach', from: bot, to: top, maxClimb: 2 }, sk = Story._climbRoad(S, a, test);
        if (!roads({ sketch: sk }).length) { arr++; continue; }
        lad++;
        const T = fresh(seed), e = buildAll(T, sk);
        if (e.length || !Story.testDream(T, Sim.agentById(T, a.id) || a, { test })) { bad++; console.log('   ', a.id, JSON.stringify(sk), e.join(' / ')); }
      }
    }
  }
  ok(n > 0 && bad === 0, 'よじ登りの岩場 ' + n + ' か所：はしごの絵 ' + lad + '・矢印 ' + arr + '。はしごの絵は、すべてそのとおりに建てて叶う');
}

console.log('== 3 絵の判定（planSketch）と、本物の建設のくらべ');
{
  const rng = U.mulberry32(20261225); let same = 0, diff = 0, good = 0;
  const S = fresh();
  for (const p of [[30, 98, 57, 71], [61, 70, 55, 64]]) Sim.build(S, { kind: 'stairs', x0: p[0], y0: p[1], x1: p[2], y1: p[3] }, { noUndo: true });
  const base = Save.serialize(S);
  for (let k = 0; k < 1500; k++) {
    const x = 20 + Math.floor(rng() * 160), y = 24 + Math.floor(rng() * 74), n = 3 + Math.floor(rng() * 12), s = rng() < 0.5 ? 1 : -1, r = rng();
    // 半分は、歩ける場所のとなりから架ける（架けられる例もふくめるため）
    let X = x, Y = y;
    if (rng() < 0.7) { for (let j = 0; j < 400; j++) { const c = Math.floor(rng() * W * 99); if (S.w.F[c] & Wd.STAND) { X = c % W + s; Y = (c / W) | 0; break; } } }
    const p = r < 0.4 ? { t: 'stairs', from: [X, Y], to: [X + s * n, Y - n] } : r < 0.6 ? { t: 'ladder', x: X, y0: Y - n, y1: Y } : r < 0.75 ? { t: 'lift', x: X, y0: Y - n, y1: Y } : r < 0.9 ? { t: 'bridge', x0: Math.min(X, X + s * n), x1: Math.max(X, X + s * n), y: Y } : { t: 'dig', x0: X, x1: X + 3, y0: Y, y1: Y + 2 };
    if (p.t !== 'bridge' && p.t !== 'dig' && Y - n < 1) continue;
    const q = Wd.planSketch(S.w, [p]).parts[0]; if (q.done) continue;
    const chk = specOf(p), c = Wd.checkConnector(S.w, chk.kind, chk.x0, chk.y0, chk.x1, chk.y1);
    if (q.ok === (c.ok && (p.t === 'dig' || c.cells.length === q.cells.length))) same++; else diff++;
    if (q.ok) good++;
    if (!q.ok && !q.why) diff++;
  }
  ok(diff === 0 && good > 100, 'でたらめな道 ' + same + ' 本で一致（うち架けられる ' + good + ' 本）');
  ok(Save.serialize(S).replace(/"savedAt":\d+/, '') === base.replace(/"savedAt":\d+/, ''), '絵を確かめても、町のほうは変わらない');
}

console.log('== 4 自動プレイ中の願い：目線をのぞいたとき、架けられない道の絵が出ない');
{
  const src = fs.readFileSync(path.join(__dirname, 'bot_strategies.js'), 'utf8');
  const PLANS = eval('(' + src.slice(src.indexOf('const PLANS = ') + 14, src.indexOf('};\n\nfunction randomBuilder') + 1) + ')');
  for (const name of ['idle', 'dreams', 'shaft', 'reverse']) {
    let looks = 0, roadN = 0, arrows = 0, bad = 0, redrawn = 0; const keys = {};
    for (const seed of SEEDS) {
      const S = Sim.newGame(seed), plan = PLANS[name] || []; let k = 0, fr = 0, lh = -1;
      while (Sim.dayOf(S) <= DAYS) {
        Sim.update(S, 1 / 20); fr++;
        if (k < plan.length && fr % 40 === 0) {
          const p = plan[k];
          if (p.wait) { if (S.unlocked[p.wait]) k++; }
          else if (p.remove) { for (const st of [...S.w.structs.values()]) if (st.kind === p.remove && !st.nature) Sim.demolish(S, st.id); k++; }
          else { const r = Sim.build(S, p); if (r.ok || !/資材が足りません/.test(r.reason)) k++; }
        }
        const h = Math.floor(S.time * 2);
        if (h === lh) continue;
        lh = h;
        for (const a of S.agents) {
          if (!a.dream || a.dream.done) continue;
          const was = a.dream.sketch, d = Story.dreamFor(S, a);
          if (d.sketch !== was) redrawn++;
          looks++;
          if (roads(d).length) { roadN++; keys[d.key.replace(/^pain_.*/, 'pain')] = 1; }
          if (d.sketch.some(p => p.t === 'path')) arrows++;
          if (!Wd.planSketch(S.w, d.sketch).ok) { bad++; console.log('   ', d.key, JSON.stringify(d.sketch)); }
        }
      }
    }
    ok(bad === 0, name + '：のべ ' + looks + ' 回のぞいて、道の絵 ' + roadN + '・矢印 ' + arrows + '・架けられない絵 ' + bad + '（町に合わせた描き直し ' + redrawn + ' 回）　' + Object.keys(keys).join(' '));
  }
}

console.log('== 5 古い版のセーブに残っている絵');
{
  const OLD = {
    piko: ['piko_up', [{ t: 'stairs', from: [56, 86], to: [58, 70] }, { t: 'glow', at: [63, 69] }]],
    bobbin: ['bobbin_top', [{ t: 'stairs', from: [40, 98], to: [57, 71] }, { t: 'stairs', from: [62, 70], to: [74, 47] }, { t: 'stairs', from: [66, 45], to: [75, 26] }]],
    oben: ['oben_sky', [{ t: 'stairs', from: [62, 70], to: [67, 56] }, { t: 'star', at: [66, 52] }]],
    bald: ['bald_up', [{ t: 'stairs', from: [166, 52], to: [159, 26] }, { t: 'flower', at: [180, 24] }]],
    ilsa: ['ilsa_tunnel', [{ t: 'lift', x: 85, y0: 25, y1: 62 }, { t: 'star', at: [85, 23] }]],
    thomas: ['thomas_hooks', [{ t: 'lift', x: 53, y0: 72, y1: 97, from: [44, 98], to: [57, 71] }]],
    gram: ['pain_' + (57 + 56 * W), [{ t: 'ladder', x: 61, y0: 60, y1: 68, from: [61, 68], to: [61, 60] }]],
    finn: ['finn_bees', [{ t: 'bridge', x0: 158, x1: 165, y: 25 }]],
  };
  const S = fresh(); S.met.fire_fish = S.met.fish_fire = 1;
  for (const id in OLD) { const a = Sim.agentById(S, id), e = (Story._SCRIPT[id] || []).map(f => f(S, a)).find(d => d && d.key === OLD[id][0]); a.dream = { key: OLD[id][0], kind: 'connect', text: 't', sketch: OLD[id][1], focus: [60, 60], test: e ? e.test : { t: 'reach', from: 68 * W + 61, to: 60 * W + 61, maxClimb: 2 }, created: 0, who: id }; }
  const T = Save.deserialize(Save.serialize(S));
  for (const id in OLD) {
    const a = Sim.agentById(T, id), before = JSON.stringify(a.dream.sketch), d = Story.dreamFor(T, a), same = JSON.stringify(d.sketch) === before;
    ok(d.key === OLD[id][0] && Wd.planSketch(T.w, d.sketch).ok && (id === 'finn') === same, d.key.replace(/_\d+$/, '') + '：' + (same ? '架けられる絵なのでそのまま' : '描き直し → ' + d.sketch.map(p => p.t).join('・')));
  }
}
console.log(ng ? 'NG が ' + ng + ' 件' : 'すべて OK');
process.exitCode = ng ? 1 : 0;
