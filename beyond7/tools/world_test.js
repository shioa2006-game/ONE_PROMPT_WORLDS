const { load } = require('./load');
const FM = load(['util.js', 'data.js', 'world.js']);
const Wd = FM.World;
const t0 = Date.now();
const w = Wd.create(1);
console.log('create ms', Date.now() - t0, 'structs', w.structs.size);
const I = Wd.idx;
function test(name, a, b, prof) {
  const t = Date.now();
  const r = Wd.findPath(w, I(a[0], a[1]), I(b[0], b[1]), prof);
  console.log(name.padEnd(28), r ? ('cost ' + r.cost.toFixed(1) + ' len ' + r.path.length + ' moves ' + summarize(r.moves)) : 'UNREACHABLE', (Date.now() - t) + 'ms', 'exp', FM.World.search && '');
}
function summarize(m) { const c = {}; for (const x of m) c[x] = (c[x] || 0) + 1; return JSON.stringify(c); }
const A = Wd.profFor('adult'), E = Wd.profFor('elder');
test('beach->lookout piko', [30, 98], [56, 86], Wd.profFor('child', 13));
test('beach->L2 piko', [30, 98], [59, 70], Wd.profFor('child', 13));
test('beach->L2 adult', [30, 98], [59, 70], A);
test('hall->L3 ru', [79, 70], [64, 56], Wd.profFor('child', 15));
test('hall->beach ru', [79, 70], [30, 98], Wd.profFor('child', 15));
test('hall->L4 adult', [79, 70], [70, 46], A);
test('weave->L4 vines adult', [134, 25], [75, 36], A);
test('weave->L4 adult', [134, 25], [70, 46], A);
test('weave elder->plaza', [134, 25], [86, 25], E);
test('beach elder->plaza', [30, 98], [86, 25], E);
test('hall->plaza adult', [79, 70], [86, 25], A);
test('hall->lower gallery', [79, 70], [123, 83], A);
test('bee->meadow adult', [170, 40], [181, 25], A);
test('bee->weavers adult', [170, 40], [134, 25], A);
test('pod->ground jorun', [145, 21], [134, 25], A);
test('beach->arch top', [30, 98], [47, 89], A);
// connector checks
const c1 = Wd.checkConnector(w, 'ladder', 57, 71, 57, 85);
console.log('ladder L1->L2', c1.ok, c1.reason, c1.cost);
const c2 = Wd.checkConnector(w, 'stairs', 32, 98, 59, 71);
console.log('stairs beach->L2', c2.ok, c2.reason, c2.cost, c2.dir, c2.cells[0], c2.cells[c2.cells.length - 1], JSON.stringify(c2.ends));
const c3 = Wd.checkConnector(w, 'plat', 158, 25, 165, 25);
console.log('bridge ravine', c3.ok, c3.reason, c3.span);
const b1 = Wd.checkBuilding(w, 'forge', 70, 44);
console.log('forge L4', b1.ok, b1.reason);
const b2 = Wd.checkBuilding(w, 'altar', 63, 55);
console.log('altar L3', b2.ok, b2.reason);
const b3 = Wd.checkBuilding(w, 'mill', 100, 20);
console.log('mill top', b3.ok, b3.reason, b3.wind);
console.log('plumes', w.plumes.map(p => p.src + ':' + p.cells.length).join(' '));
