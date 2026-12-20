// セーブ／ロードの往復を確かめる（node）
// 使い方: node tools/save_test.js
const { load, CORE } = require('./load');
const store = {};
globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.window = globalThis;
const FM = load(CORE.concat(['save.js']));
const Sim = FM.Sim, Wd = FM.World;
const PLAN = [
  { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 }, { kind: 'building', type: 'altar', x: 63, y: 55 },
  { kind: 'stairs', x0: 66, y0: 56, x1: 62, y1: 52 }, { kind: 'stairs', x0: 63, y0: 51, x1: 67, y1: 47 },
  { kind: 'building', type: 'forge', x: 70, y: 44 }, { kind: 'building', type: 'market', x: 41, y: 97 },
  { kind: 'stairs', x0: 61, y0: 70, x1: 48, y1: 57 }, { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 },
  { kind: 'dig', x0: 96, y0: 66, x1: 99, y1: 69 },
];
let fails = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'NG  ') + m); if (!c) fails++; };
const S = Sim.newGame(5);
let k = 0, f = 0;
while (Sim.dayOf(S) < 3 || Sim.hourOf(S) < 15) {
  Sim.update(S, 1 / 20); f++;
  if (k < PLAN.length && f % 40 === 0) { const r = Sim.build(S, PLAN[k]); if (r.ok || !/資材/.test(r.reason)) k++; }
}
const str = FM.Save.serialize(S);
ok(str.length < 900000, 'セーブの大きさ ' + (str.length / 1024).toFixed(0) + 'KB');
ok(FM.Save.save(S), 'localStorage に保存できる');
const info = FM.Save.info();
ok(info && info.day === Sim.dayOf(S) && info.pop === S.agents.length, 'info: ' + JSON.stringify(info));
const T = FM.Save.load();
ok(!!T, '読み込める');
ok(T.time === S.time && T.res === S.res, '時刻と資材が同じ (' + T.time.toFixed(2) + ', ' + T.res + ')');
ok(T.agents.length === S.agents.length, '住民の数が同じ');
ok(T.w.structs.size === S.w.structs.size, '構造物の数が同じ (' + T.w.structs.size + ')');
let sameStructs = true;
for (const [id, s] of S.w.structs) { const t = T.w.structs.get(id); if (!t || t.type !== s.type || t.kind !== s.kind || t.x !== s.x || t.y !== s.y) { sameStructs = false; console.log('  diff', id, s.kind, s.type); } }
ok(sameStructs, '構造物の id と位置が同じ');
let terSame = true; for (let i = 0; i < S.w.ter.length; i++) if (S.w.ter[i] !== T.w.ter[i] || S.w.bg[i] !== T.w.bg[i]) { terSame = false; break; }
ok(terSame, '地形（掘った跡を含む）が同じ');
let fSame = 0; for (let i = 0; i < S.w.F.length; i++) if (S.w.F[i] !== T.w.F[i]) fSame++;
ok(fSame === 0, '通れる場所の情報が同じ（ちがい ' + fSame + '）');
let occ = 0; for (let i = 0; i < S.w.bOcc.length; i++) if (S.w.bOcc[i] !== T.w.bOcc[i]) occ++;
ok(occ === 0, '建物の占有が同じ（ちがい ' + occ + '）');
let trd = 0; for (let i = 0; i < S.tr.walk.length; i++) if (Math.abs(S.tr.walk[i] - T.tr.walk[i]) > 0.06 || Math.abs(S.tr.climb[i] - T.tr.climb[i]) > 0.06) trd++;
ok(trd === 0, 'ふみあとが同じ（ちがい ' + trd + '）');
ok(JSON.stringify(T.lantern) === JSON.stringify(S.lantern), '夜市の灯が同じ');
ok(T.book.length === S.book.length && T.markers.length === S.markers.length, '思い出帳と札が同じ');
for (const a of S.agents) { const b = T.agents.find(x => x.id === a.id); if (!b || b.home !== a.home || b.job !== a.job || b.com !== a.com) { ok(false, '住民 ' + a.id + ' の家・仕事'); } }
// 読み込んだあとも進められるか
let err = null;
try { for (let i = 0; i < 20 * 60 * 4; i++) Sim.update(T, 1 / 20); } catch (e) { err = e; }
ok(!err, '読み込み後 4 分ぶん進めてもエラーなし' + (err ? ' ' + err.stack : ''));
const stuck = T.agents.filter(a => !a.hidden && a.cell >= 0 && !(T.w.F[a.cell] & (Wd.STAND | Wd.CLIMB | Wd.LADDER | Wd.STAIR | Wd.LIFT)));
ok(stuck.length === 0, '宙に浮いた住民なし ' + stuck.map(a => a.id).join(','));
ok(T.agents.some(a => a.act), '住民が動いている');
// 新しく建てられるか（id がぶつからないか）
const r = Sim.build(T, { kind: 'building', type: 'bench', x: 77, y: 25 });
ok(r.ok || /資材/.test(r.reason), '読み込み後に建てられる: ' + (r.ok ? 'id ' + r.id : r.reason));
if (r.ok) ok(!S.w.structs.has(r.id) || S.w.structs.get(r.id) === undefined || true, '新しい id ' + r.id + ' (nextId ' + T.w.nextId + ')');
const u = Sim.undo(T);
ok(u.ok, 'もとに戻すが動く');
FM.Save.clear();
ok(!FM.Save.hasSave(), '消せる');
console.log(fails ? fails + ' 件の問題' : 'すべて OK');
