// 撤去・移動・もとに戻すのときに住民の経路が立て直されるか、処理の重さはどうかを確かめる（node）
const { load, CORE } = require('./load');
const FM = load(CORE);
const Sim = FM.Sim, Wd = FM.World, D = FM.D, W = D.W;
let fails = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'NG  ') + m); if (!c) fails++; };
const validCell = (S, a) => { const f = S.w.F[a.cell]; return !!((f & (Wd.STAND | Wd.LADDER | Wd.LIFT | Wd.STAIR)) || ((f & Wd.CLIMB) && a.prof.climb)); };
function runSec(S, sec) { const n = Math.round(sec * 20); for (let i = 0; i < n; i++) Sim.update(S, 1 / 20); }

const S = Sim.newGame(21);
S.res = 999;
const st = Sim.build(S, { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 });
ok(st.ok, '階段を建てる');
// 誰かが階段の上にいる瞬間まで進める
let onStair = null;
for (let t = 0; t < 4000 && !onStair; t++) {
  Sim.update(S, 1 / 20);
  onStair = S.agents.find(a => !a.hidden && S.w.sOcc[a.cell] === st.id && a.act && a.act.phase === 'go');
}
ok(!!onStair, '住民が新しい階段を歩いている（' + (onStair ? onStair.name : '-') + '）');
const r = Sim.demolish(S, st.id);
ok(r.ok, '歩いている最中に階段を撤去');
let err = null;
try { runSec(S, 2); } catch (e) { err = e; }
ok(!err, '撤去のあと2秒進めてもエラーなし ' + (err ? err.stack : ''));
ok(S.agents.every(a => a.hidden || a.cell < 0 || validCell(S, a)), '宙に浮いた住民がいない');
const stale = S.agents.filter(a => a.path && a.path.cells.some(c => S.w.sOcc[c] === st.id));
ok(stale.length === 0, '消えた階段を通る経路をもつ住民がいない');
if (onStair) ok(validCell(S, onStair), onStair.name + ' は安全な場所にいる（' + (onStair.cell % W) + ',' + ((onStair.cell / W) | 0) + '）');
const u = Sim.undo(S);
ok(u.ok && [...S.w.structs.values()].some(s => s.kind === 'stairs' && !s.nature), 'もとに戻すで階段が復活');
runSec(S, 30);
ok(S.agents.every(a => a.hidden || validCell(S, a)), '30秒後も全員が正しい場所に');

// 建物の移動：働き手がいる鍛冶場を動かす
const S2 = Sim.newGame(22); S2.res = 999;
for (const p of [{ kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 }, { kind: 'stairs', x0: 66, y0: 56, x1: 62, y1: 52 }, { kind: 'stairs', x0: 63, y0: 51, x1: 67, y1: 47 }, { kind: 'stairs', x0: 61, y0: 70, x1: 48, y1: 57 }, { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 }]) ok(Sim.build(S2, p).ok, '準備: ' + p.kind);
const fg = Sim.build(S2, { kind: 'building', type: 'forge', x: 70, y: 44 });
ok(fg.ok, '鍛冶場を建てる');
let worker = null;
for (let t = 0; t < 20 * 400 && !worker; t++) { Sim.update(S2, 1 / 20); const s = S2.w.structs.get(fg.id); if (s.workers.length) worker = Sim.agentById(S2, s.workers[0]); }
ok(!!worker, '鍛冶場に働き手がつく（' + (worker ? worker.name : '-') + '）');
runSec(S2, 20);
let mv = { ok: false, reason: '候補なし' }, to = null;
for (let y = 56; y >= 20 && !mv.ok; y--) for (let x = 50; x <= 100 && !mv.ok; x++) {
  if (Math.abs(x - 70) < 5 && Math.abs(y - 44) < 4) continue;
  const r = Sim.moveBuilding(S2, fg.id, x, y);
  if (r.ok) { mv = r; to = [x, y]; }
}
ok(mv.ok, '鍛冶場を移動: ' + (mv.ok ? '(' + to + ')' : mv.reason));
err = null;
try { runSec(S2, 60); } catch (e) { err = e; }
ok(!err, '移動のあと60秒進めてもエラーなし ' + (err ? err.stack : ''));
const fgS = S2.w.structs.get(mv.id || fg.id) || [...S2.w.structs.values()].find(s => s.type === 'forge');
ok(fgS && to && fgS.x === to[0] && fgS.y === to[1], '鍛冶場が新しい場所にある');
ok(S2.agents.every(a => a.hidden || validCell(S2, a)), '全員が正しい場所に');
const wk = fgS ? fgS.workers.map(id => Sim.agentById(S2, id).name) : [];
ok(wk.length > 0, '移動後も働き手がいる（' + wk.join('、') + '）');

// 重さ：住民20人前後で、ゲーム内の1日を何ミリ秒で計算できるか
const S3 = Sim.newGame(23); S3.res = 999;
for (const p of [{ kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 }, { kind: 'stairs', x0: 61, y0: 70, x1: 48, y1: 57 }, { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 }, { kind: 'stairs', x0: 66, y0: 56, x1: 62, y1: 52 }, { kind: 'stairs', x0: 63, y0: 51, x1: 67, y1: 47 }, { kind: 'stairs', x0: 68, y0: 46, x1: 62, y1: 40 }, { kind: 'stairs', x0: 62, y0: 39, x1: 75, y1: 26 }]) Sim.build(S3, p);
for (let i = 0; i < 6; i++) { const a = Sim.spawnAgent ? null : null; }
const t0 = process.hrtime.bigint();
let frames = 0, worst = 0;
while (Sim.dayOf(S3) < 3) { const f0 = process.hrtime.bigint(); Sim.update(S3, 1 / 60); frames++; const d = Number(process.hrtime.bigint() - f0) / 1e6; if (d > worst) worst = d; }
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log('    住民 ' + S3.agents.length + ' 人・' + frames + ' フレーム（等速 60fps 相当）：平均 ' + (ms / frames).toFixed(3) + 'ms/フレーム・最悪 ' + worst.toFixed(1) + 'ms');
ok(ms / frames < 1.5, 'シミュレーションの平均が 1.5ms/フレーム未満');
// 5倍速
S3.speed = 5; const t1 = process.hrtime.bigint(); let f2 = 0, worst2 = 0;
while (Sim.dayOf(S3) < 5) { const f0 = process.hrtime.bigint(); Sim.update(S3, 1 / 60); f2++; const d = Number(process.hrtime.bigint() - f0) / 1e6; if (d > worst2) worst2 = d; }
const ms2 = Number(process.hrtime.bigint() - t1) / 1e6;
console.log('    5倍速：平均 ' + (ms2 / f2).toFixed(3) + 'ms/フレーム・最悪 ' + worst2.toFixed(1) + 'ms');
ok(ms2 / f2 < 5, '5倍速でも平均 5ms/フレーム未満');
console.log(fails ? fails + ' 件の問題' : 'すべて OK');
