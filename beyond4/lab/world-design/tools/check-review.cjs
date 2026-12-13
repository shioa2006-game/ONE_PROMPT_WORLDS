#!/usr/bin/env node
/* 追加設計の不変条件。ブラウザの表示パスは review.py でも検査する。 */
'use strict';
const assert = require('node:assert/strict');
const W = require('../data/world.js');
require('../data/world_map.js');
require('../data/derive.js');
require('../data/territory.js');
const research=process.argv.includes('--research');
if(research) {
  require('../data/research.js');
  require('../data/territory_1582.js');
}
require('../data/review.js');
const P = W.provinces, T = W.territory;
assert.deepEqual(T.ids, P.map(p => p.id));
assert.equal(T.rings.length, P.length);
const uses = T.arcs.map(() => []);
T.rings.forEach((rings, i) => {
  assert(rings.length && T.area[i] > 0);
  for (const ring of rings) {
    for (const ref of ring) uses[Math.abs(ref) - 1].push(i + 1);
  }
  for (const j of T.landNeighbors[i]) assert(i !== j && T.landNeighbors[j].includes(i));
});
uses.forEach((s, k) => {
  assert.deepEqual(s.sort(), T.pair.slice(k * 2, k * 2 + 2).filter(Boolean).sort(), '境界 ' + k);
});
// 描画と同じ偶奇則で、0.1度格子の中心を横断。共有辺は左側を含み右側を除く。
const { lon0, lon1, lat0, lat1 } = W.meta.window;
const step = T.res * 100;
const width = (lon1 - lon0) * 100 / step, height = (lat1 - lat0) * 100 / step;
const cover = new Uint8Array(width * height);
T.rings.forEach((rings, i) => {
  const rows = Array.from({ length: height }, () => []);
  for (const ring of rings) for (const ref of ring) {
    const pts = T.arcs[Math.abs(ref) - 1];
    for (let j = 2; j < pts.length; j += 2) {
      const x0 = pts[j - 2], y0 = pts[j - 1], x1 = pts[j], y1 = pts[j + 1];
      const start = Math.ceil((Math.min(y0,y1) - lat0 * 100) / step - 0.5);
      for (let row = start; row < height; row++) {
        const y = lat0 * 100 + (row + 0.5) * step;
        if (y >= Math.max(y0,y1)) break;
        rows[row].push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
    }
  }
  rows.forEach((xs,row) => {
    xs.sort((a,b) => a - b);
    assert.equal(xs.length % 2, 0, P[i].id);
    for (let k = 0; k < xs.length; k += 2) {
      const start = Math.ceil((xs[k] - lon0 * 100) / step - 0.5);
      for (let col = start; lon0 * 100 + (col + .5) * step < xs[k+1]; col++) {
        const cell = row * width + col;
        if (cover[cell]) throw new Error('表示領域重複 ' + P[i].id + '/' + P[cover[cell]-1].id);
        cover[cell] = i + 1;
      }
    }
  });
});
console.log('境界',T.arcs.length,'格子中心',cover.length,'重複なし');
const used = new Set();
for (const [v, size] of Object.entries(research?{R:136}:{S: 50, M: 81, L: 108})) {
  const d = W.review(v);
  const active = new Set(d.cities.map(c => c.id));
  assert.equal(active.size, size);
  assert.equal(new Set(d.cityProv.values()).size, size);
  assert.equal(d.provinces.length, size);
  for (const [i,p] of P.entries()) {
    const c = d.control[i], b = d.blanks[i];
    assert.notEqual(!!c, !!b);
    if (c) {
      assert.equal(d.owner[i], c.nation);
      assert.equal(d.ownerRaw[i], c.nation);
      assert.equal(d.areaOfProv[i], d.areaOfProv[d.cityProv.get(c.id)]);
      assert(d.areaOfProv[i] >= 0 && d.provinces.includes(d.eff[i]));
    } else {
      assert(b.initial && b.travel && W.blankTypes[b.type] && !d.owner[i], p.name);
      assert(b.gates.every(k => active.has(k)));
    }
  }
  for (const n of d.nations) {
    assert.equal(d.byCity.get(d.capital.get(n.id)).nation, n.id);
    assert(W.strategy(n)[0].length === 5);
  }
  for (const c of d.cities) {
    const i = d.cityProv.get(c.id);
    assert.equal(d.control[i].id, c.id);
    const after = W.review(v, new Set([c.id]));
    assert.deepEqual(after.owner, d.owner.map((o,k) => d.eff[k] === i ? 'oda' : o), c.id);
    assert.equal(after.cityCount.get('oda'), d.cityCount.get('oda') + Number(c.nation !== 'oda'));
    if (after.capital.has(c.nation))
      assert.equal(after.byCity.get(after.capital.get(c.nation)).nation, c.nation);
    if (c.port) assert(d.routes.some(r => r.from === c.id || r.to === c.id), c.id);
  }
  for (const [id, cities] of Object.entries({
    spain: research ? ['madrid','seville','naples','milan','manila','tournai','cebu','oran','dole','palermo','cagliari'] : ['madrid','seville','naples','milan','manila',...(v === 'S' ? [] : ['brussels'])],
    portugal: ['lisbon','goa','hormuz','malacca',...(research?['muscat']:[])],
  })) {
    assert.deepEqual(d.cities.filter(c => c.nation === id).map(c => c.id).sort(), cities.sort());
  }
  const sp = W.review(v, new Set(['madrid','seville']));
  assert.equal(sp.cityCount.get('spain'), research ? 9 : v === 'S' ? 3 : 4);
  assert.equal(sp.byCity.get('manila').nation, 'spain');
  const all = W.review(v, active, true);
  assert.equal(all.cityCount.get('oda'), size);
  assert.equal(all.nations.length, 1);
  all.owner.forEach((o,i) => assert.equal(o, (research ? !!all.blanks[i] : ['C','D'].includes(all.blanks[i]?.type)) ? null : 'oda'));
  assert.deepEqual(W.review(v, new Set(), true).owner,d.owner);
  if(research) {
    assert.equal(d.nations.length,78);
    assert.equal(d.stats.areas,54);
    assert.deepEqual(d.japan.sort(),['azuchi','hakata','odawara','yoshida']);
    assert.equal(d.minor.filter(Boolean).length,0);
    assert(d.blanks.every(b=>!b||b.reason && !b.gates.length && !b.joined));
    const trial=W.review(v,new Set(['milan','nuremberg','ayutthaya','thanglong']),true);
    assert.equal(trial.byCity.get('bern').nation,'swiss');
    assert.equal(trial.byCity.get('vientiane').nation,'lanxang');
    for(const list of [W.nations,W.cities,P,W.areas,W.roads,W.sealanes])
      assert.equal(new Set(list.map(c=>c.id)).size,list.length);
    for(const r of W.roads) for(const k of r.via) if(typeof k==='string') assert(active.has(k),k);
    for(const r of W.relations) assert(d.cityCount.has(r.a)&&d.cityCount.has(r.b));
    for(const p of W.posts) assert(active.has(p.host)&&d.cityCount.has(p.owner));
    for(const p of W.areas.flatMap(a=>a.provs)) assert(d.pIdx.has(p));
    assert.equal(d.routes.length,W.sealanes.length);
    assert.equal(d.stats.ports,67);
    assert.equal(d.cityCount.size,W.nations.length);
    const seen=new Set(d.japan);
    for (const id of seen) {
      for (const j of d.adjacent.get(id)) seen.add(j);
      for (const r of d.routes.filter(r=>!r.global&&[r.from,r.to].includes(id))) {
        if (id===r.to) seen.add(r.from);
        else seen.add(W.landings[r.to]?.[1]||r.to);
      }
    }
    assert.deepEqual([...active].filter(id=>!seen.has(id)),[],'通常航路と隣接だけで未到達');
    for(const c of d.cities) {
      assert.equal(c.prov,P[d.cityProv.get(c.id)].id);
      assert.equal(W.areas.filter(a=>a.provs.includes(c.prov)).length,1);
    }
  } else {
  const laos = P.findIndex(p => p.id === 'w_laos');
  assert.equal(W.review(v, new Set(['ayutthaya']), true).owner[laos], null);
  assert.equal(W.review(v, new Set(['ayutthaya','thanglong']), true).owner[laos], 'oda');

  }
  for (const r of d.routes) {
    assert(r.via[0]===r.from&&r.via.at(-1)===r.to);
    used.add(r.id);
    assert(d.byCity.get(r.from)?.port && r.from !== r.to);
    assert(d.byCity.get(r.to)?.port || active.has(W.landings[r.to]?.[1]));
    assert(r.months > 0 && (r.offMap ? r.months >= 10 : true));
    assert.equal(r.via.filter(x => x === null).length, Number(r.offMap));
    assert.equal(r.global, ['deep','off'].includes(r.type));
    for (const pt of r.via.slice(1,-1)) if (pt !== null) {
      assert(Array.isArray(pt) && pt.length === 2 && pt.every(Number.isFinite));
      assert(pt[0] >= -12 && pt[0] <= 150 && pt[1] >= -12 && pt[1] <= 72);
    }
  }
  const powers = [];
  for (const n of d.nations) {
    const a = W.reach(d,n.id);
    if (a.routes.some(r => r.global)) powers.push(n.id);
    for (const r of a.routes) {
      assert(a.nav >= r.minNav && (a.ports.has(r.from) || a.ports.has(r.to)));
      // 外国の到着港を、次航程の起点と誤認していないか。
      for (const id of [r.from,r.to]) if (d.byCity.get(id)?.nation !== n.id) assert(!a.ports.has(id));
    }
  }
  assert.deepEqual(powers.sort(), ['portugal','spain']);
  // 通常区間が地図上で接続していても、外国港で中継できない。
  assert(W.reach(d,'england').routes.some(r => r.id === 'biscay'));
  assert(!W.reach(d,'england').routes.some(r => r.id === 'iberia'));
  const j = W.review(v, new Set(d.japan));
  const before = W.reach(j, 'oda'), after = W.reach(j, 'oda', true);
  assert(!before.routes.some(r => r.global));
  assert(!before.routes.some(r => r.id === 'ryukyu_w'));
  const shuri = W.review(v, new Set([...d.japan, 'shuri']));
  assert(W.reach(shuri, 'oda').routes.some(r => r.id === 'ryukyu_w'));
  assert(after.routes.some(r => r.global) && !after.routes.some(r => r.id === 'india'));
  assert(W.reach(W.review(v,new Set([...d.japan,'malacca'])), 'oda', true).routes.some(r => r.id === 'india'));
  assert(!W.reach(W.review(v,new Set(['goa','malacca'])), 'oda').routes.some(r => r.global));
  assert(!W.reach(W.review(v,new Set(['goa'])), 'portugal').routes.some(r => r.id === 'konkan'));
  console.log(v, '都市', size, '空白地', d.blanks.filter(Boolean).length, '航路', d.routes.length,
    '統一後の日本', before.routes.length, '→', after.routes.length);
}
assert.equal(used.size,W.sealanes.length);
console.log('全規模の単独移転・編入・隣接・航路 OK');
