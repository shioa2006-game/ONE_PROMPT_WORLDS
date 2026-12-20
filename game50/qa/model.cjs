// 実行例  node game50/qa/model.cjs
// モデルの検査専用。操作性、描画、実時間、初見の理解度の検証には使わない。
'use strict';
const assert = require('node:assert/strict');
const {performance} = require('node:perf_hooks');
const {Game, homes, peak, pier, at, nodes, cells, fixed, paths, edges, crafts, combos,
       names, cost, group} = require('../town.js');
const dt = .08;
const places = cells.filter(n => !fixed[n]);
const links = edges.filter(e => e.type !== 'walk');
const size = obj => Object.keys(obj).length;
const round = n => +n.toFixed(2);
const visits = game => Object.values(game.s.buildings).reduce((n, b) => n + b.visits, 0);
const restore = game => new Game(JSON.parse(JSON.stringify(game.s)));
const checkpoint = (game, sec) => {
  const copy = restore(game);
  advance(game, sec);
  advance(copy, sec);
  assert.equal(JSON.stringify(copy.s), JSON.stringify(game.s), '復帰後の展開が一致しない');
  return copy;
};
function advance(game, seconds) {
  for (let i = 0; i < Math.round(seconds / dt); i++) game.tick(dt);
}
function build(game, item) {
  const [kind, n] = Array.isArray(item) ? item : [paths[item].type, item];
  assert.equal(game.can(kind, n), '', kind + ' @ ' + n);
  assert.ok(game.build(kind, n));
}
function shuffle(arr, seed) {
  const items = arr.slice();
  for (let i = items.length - 1; i > 0; --i) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((i + 1) * seed / 4294967296);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// モデルの経路探索とは独立の全点対最短距離を照合。端点だけでなく各一手も確認。
function checkPaths(game) {
  const dist = {};
  for (const a of nodes) {
    dist[a] = [];
    for (const b of nodes) dist[a][b] = a === b ? 0 : Infinity;
  }
  for (const e of edges) dist[e.a][e.b] = dist[e.b][e.a] = cost(game.s, e);
  for (const k of nodes) for (const i of nodes) for (const j of nodes) {
    const d = dist[i][k] + dist[k][j];
    if (dist[i][j] > d) dist[i][j] = d;
  }
  for (const b of nodes) {
    const route = game.route(b);
    for (const a of nodes) {
      assert.ok(Number.isFinite(dist[a][b]), '到達不能 ' + a + ' → ' + b);
      assert.ok(Math.abs(route.dist[a] - dist[a][b]) < 1e-8);
      if (a === b) continue;
      const e = route.step[a];
      assert.ok(e && (e.a === a || e.b === a));
      assert.ok(Math.abs(dist[a][b] - cost(game.s, e) - dist[e.a + e.b - a][b]) < 1e-8);
    }
  }
}

// 最初の目線から職場を一つ建てる。比較条件ごとに必ず最初から開始。
function cause(n, roads) {
  const game = new Game(), s = game.s;
  const start = s.time, before = structuredClone(s.traffic);
  let first;
  game.emit = (event, spot, message, type) => {
    if (event === 'memo' && type === 'first') first = [round(s.time - start), message];
  };
  if (n) build(game, ['forge', n]);
  for (const e of roads) build(game, e);
  advance(game, 120);
  const traffic = {};
  for (const e of ['r36','r38','r42','b40']) {
    const v = s.traffic[e];
    traffic[e] = [(v?.total || 0) - (before[e]?.total || 0), round(v?.heat || 0)];
  }
  if (n) {
    assert.ok(first && s.buildings[n].worked && s.buildings[n].guest);
    assert.ok(s.journal.some(j => j.n === n && j.type === 'meet'));
  }
  const result = {n, roads, first, visits:visits(game), friends:size(s.friends), traffic};
  console.log('120秒の比較（通行増分と現在の濃さ）', JSON.stringify(result));
  return {game, result};
}
function causeTests() {
  const game = new Game();
  checkPaths(game);
  assert.equal(game.festival(), false);
  for (const n of [...homes, peak]) assert.equal(game.build('remove', n), false);
  const hint = game.imagine(game.s.people.find(p => p.id === 4));
  assert.equal(hint.kind, 'forge');
  assert.equal(hint.n, at(2,1));
  console.log('最初の目線', names[4], hint);
  // 空想の主に建設を知らせ、本人が実際にそこまで歩いて訪れること。
  const personal = new Game();
  assert.ok(personal.build('forge', at(5,1), false, 6));
  advance(personal, 90);
  const child = personal.s.people.find(p=>p.id===6);
  assert.equal(child.memory.n,at(5,1));
  assert.ok(personal.s.journal.some(e=>e.type==='voice'&&e.who===6));
  const bare = cause(null, []).result;
  const forge = cause(hint.n, []).result;
  const steps = cause(hint.n, ['r4','r36']).result;
  assert.ok(forge.friends > bare.friends);
  assert.ok(forge.traffic.r38[0] > bare.traffic.r38[0]);
  assert.ok(steps.visits > forge.visits && steps.first[0] < forge.first[0]);
  assert.ok(steps.traffic.r36[1] > forge.traffic.r36[1]);
  assert.ok(steps.traffic.r38[1] < forge.traffic.r38[1]);
  const valley = cause(at(5,1), []).result;
  const bridge = cause(at(5,1), ['b40']);
  assert.ok(valley.traffic.r42[0] > bridge.result.traffic.r42[0]);
  assert.ok(bridge.result.traffic.b40[0] > 0);
  const crossing = bridge.game.s.traffic.b40, orig = crossing.heat;
  build(bridge.game, ['remove','b40']);
  advance(bridge.game, 82);
  assert.ok(Math.abs(crossing.heat * 2 - orig) < 1e-8, '通らなくなった道の半減期');
  bridge.game.undo();
  assert.ok(bridge.game.s.roads.b40);
  checkPaths(bridge.game);
}

// 輸送途中に保存。復帰後に乗っている設備を外し、近い足場から旅を続けられるか。
function cutCrossing() {
  for (const [road, site] of [['b40',43],['l8',73],['r4',37]]) {
    let game = new Game(), rider;
    build(game, ['forge',site]);
    build(game, road);
    if (road === 'l8') {
      assert.equal(game.build('road','r8'), false);
      assert.equal(game.build('road','r40'), false);
    }
    for (let j = 0; j < 120 / dt && !rider; j++) {
      game.tick(dt);
      rider = game.s.people.find(p => p.via === road && p.t > .55);
    }
    assert.ok(rider, '未使用 ' + road);
    game = restore(game);
    const p = game.s.people.find(p => p.id === rider.id);
    build(game, ['remove',road]);
    assert.ok(p.via === null && p.n === rider.next && p.t === 0);
    advance(game, 100);
    assert.ok(p.visits > rider.visits);
    if (road !== 'r4') assert.ok(game.s.people.every(q => q.via !== road));
  }
}

// 同じ8業種を、浜のふみあと沿いと、風車を囲む丘の街に配置。
const low = [['forge',37],['dry',69],['fish',39],['garden',35],
             ['inn',5],['loom',7],['bakery',9],['mill',73]];
const high = [['mill',115],['garden',117],['dry',147],['bakery',83],
              ['loom',145],['fish',81],['forge',79],['inn',77]];
const steps = ['r4','r36','r72','r108','b140','r144','r176','r24','r52','r84','r116'];
const lifts = ['l8','b74','l78','l144','l20','l84','r114'];
function play(label, items, roads, firstPair) {
  let game = new Game();
  assert.equal(game.ready(), false);
  for (const item of items) {
    build(game, item);
    advance(game, 10);
  }
  game = checkpoint(game, 300 - items.length * 10);
  checkPaths(game);
  const s = game.s;
  assert.ok(game.ready());
  assert.ok(s.recipes[firstPair]);
  assert.equal(s.people.length, 12);
  for (const b of Object.values(s.buildings)) assert.ok(b.visits && b.worked);
  console.log(label, JSON.stringify({
    visits:visits(game), friends:size(s.friends),
    recipes:Object.keys(s.recipes).map(k => combos[k][2]), onMenu:game.menu().length,
    traffic:roads.map(e => [e, s.traffic[e]?.total || 0]),
    summit:homes.map(h => round(game.route(peak).dist[h]))
  }));
  // 最後の一本を外してから戻す。接続条件は建築数だけでは成立しない。
  build(game, ['remove', roads.includes('l20')?'l20':'r24']);
  assert.equal(game.festival(), false);
  game.undo();
  // 例外条件だけは内部配置で検査。鐘を鳴らした瞬間にすでに広場にいる住民。
  const summitGuest = restore(game);
  const person=summitGuest.s.people[0];
  Object.assign(person,{n:at(6,6),via:null,next:null,t:0,delay:0});
  assert.ok(summitGuest.festival());
  summitGuest.tick(dt);
  assert.ok(person.atMarket&&person.n===at(6,6));
  assert.equal(game.festival(), true);
  assert.equal(game.festival(), false);
  assert.equal(game.build('remove', roads[0]), false);
  game = checkpoint(game, 4);
  for (let i = 0; i < 90 / dt && !game.s.market.end; ++i) game.tick(dt);
  assert.ok(game.s.cleared && game.s.market.end);
  for (const p of game.s.people) {
    assert.ok(p.atMarket && p.action === 'dance');
    assert.equal(p.n, at(6 + group(p), 6));
  }
  for (const e of roads) assert.ok(game.s.traffic[e]?.total > 0);
  console.log(label, '夜市の鐘から結末までのゲーム秒', round(game.s.market.time));
  game = checkpoint(game, 2);
  game.finish();
  const old = game.s.people.map(p => p.visits);
  advance(game, 120);
  assert.ok(game.s.people.every((p, i) => !p.atMarket && p.visits > old[i]));
  assert.ok(game.s.cleared && !game.s.market);
  assert.ok(!new Game().s.cleared);
}

// 配置できることだけを知る固定シードの乱択。8業種・交通11本で浜の町と同じ件数。
function scatter() {
  const tally = {runs:0, threeFlags:0, fourRecipes:0, onMenu:0, connected:0, ready:0,
                 recipes:0, friends:0, visits:0};
  for (let seed = 1; seed <= 24; seed++) {
    const game = new Game();
    const slots = shuffle(places, seed * 193);
    const kinds = shuffle(crafts, seed * 119);
    const random = shuffle(links, seed * 619);
    for (let i = 0; i < kinds.length; i++) {
      build(game, [kinds[i], slots[i]]);
      advance(game, 10);
    }
    for (let i = 0; i < 11; i++) {
      const e = random.find(e => !game.can(e.type, e.id));
      build(game, e.id);
      advance(game, 10);
    }
    advance(game, 110);
    tally.runs++;
    tally.onMenu += Number(game.menu().length>=4);
    tally.threeFlags += Number(size(game.s.flags) === 3);
    tally.fourRecipes += Number(size(game.s.recipes) >= 4);
    tally.connected += Number(game.connected().every(Boolean) && game.safe.has(pier));
    tally.ready += Number(game.ready());
    tally.recipes += size(game.s.recipes);
    tally.friends += size(game.s.friends);
    tally.visits += visits(game);
  }
  for (const key of ['recipes','friends','visits']) tally[key] = round(tally[key] / tally.runs);
  console.log('無計画な建設（末尾3項は平均値）', tally);
}

function endurance() {
  let game = new Game();
  for (const [i,n] of places.entries()) build(game, [crafts[i % crafts.length], n]);
  for (const e of links) if (e.type !== 'lift' && !game.can(e.type, e.id)) build(game, e.id);
  assert.equal(game.imagine(game.s.people[0]).kind, null);
  assert.equal(game.build('lift', 'l4'), false);
  checkPaths(game);
  advance(game, 240);
  assert.equal(game.s.people.length, 12);
  const t = performance.now(), count = 12000;
  for (let i = 0; i < count; i++) game.tick(dt);
  console.log('全域負荷（描画なし）', {
    residents:game.s.people.length, buildings:size(game.s.buildings), roads:size(game.s.roads),
    ticks:count, elapsedMs:round(performance.now() - t)
  });
  // 同じ12人を1ゲーム時間追跡。歩行中の道・目標の施設も優先して外す。
  const start = game.s.time, oldVisits = game.s.people.map(p => p.visits);
  const last = new Map();
  let maxStill = 0, onWay = 0, atWork = 0, saves = 0;
  for (let k = 0; k < 300; k++) {
    const {people, buildings, roads} = game.s;
    const crossing = people.find(p => roads[p.via]);
    const target = people.find(p => buildings[p.to] && p.via);
    const road = crossing?.via || Object.keys(roads)[k % size(roads)];
    const site = target?.to ?? places[k % places.length];
    if (crossing) onWay++;
    if (target) atWork++;
    build(game, ['remove',road]);
    build(game, ['remove',site]);
    assert.ok(people.every(p => p.via !== road && p.to !== site));
    for (let j = 0; j < 150; j++) {
      if (j === 30) {
        if (k % 2) {
          game.undo();
          game.undo();
        } else {
          build(game, [crafts[(k >> 1) % crafts.length], site]);
          build(game, road);
        }
      }
      game.tick(dt);
      for (const p of people) {
        const {x,y} = game.pos(p);
        assert.ok(Number.isFinite(x + y) && p.t >= 0 && p.t < 1);
        assert.ok(Number.isFinite(game.route(p.to).dist[p.n]));
        if (p.via) assert.ok(Number.isFinite(cost(game.s, paths[p.via])));
        const prev = last.get(p.id);
        if (!prev || prev.x !== x || prev.y !== y) last.set(p.id, {x,y,time:game.s.time});
        else maxStill = Math.max(maxStill, game.s.time - prev.time);
      }
    }
    if (k % 5 === 4) {
      game = restore(game);
      saves++;
    }
  }
  checkPaths(game);
  const deltas = game.s.people.map((p, i) => p.visits - oldVisits[i]);
  assert.ok(maxStill < 20 && Math.min(...deltas) > 0, '停止が長すぎる住民がいる');
  assert.ok(onWay > 0 && atWork > 0);
  assert.ok(Object.values(game.s.traffic).every(t => t.heat >= 0 && Number.isFinite(t.heat)));
  console.log('連続撤去・再建', {gameSeconds:round(game.s.time - start), saves, onWay, atWork,
                            longestStop:round(maxStill), minArrivals:Math.min(...deltas)});
}

causeTests();
cutCrossing();
play('浜と階段', [...low,...steps], steps, 0);
play('風車と滑車', [...lifts,...high], lifts, 1);
scatter();
endurance();
console.log('モデル検査完了');
