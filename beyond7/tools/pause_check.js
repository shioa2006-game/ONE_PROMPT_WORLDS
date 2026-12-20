// 一時停止中の建設と、願い・夜市の灯の判定（v0.2.1 の検証用）
// 一時停止中は時間が進まないので、願いと灯の定期判定も進まない（仕様どおり）。再開すると判定される。
// ここでは、その仕様のうえで次を確かめる。
//  1. 上段のはしごだけ：一時停止中は叶わない → 再開後に叶う（初期条件 3 通り）
//  2. 上段と下段のはしご：同じく再開後に叶う
//  3. 一時停止中に架けて、一時停止中に撤去：再開しても叶わない（ないはずの道では叶わない）
//  4. お礼は一度だけ（資材の内訳で数える）
//  5. 夜市の灯：一時停止中に道を架けても灯の「道」は変わらない → 再開後に変わる。一時停止中に撤去すれば、再開後にもどる
// 使い方: node tools/pause_check.js
const L = require('./load.js');
const FM = L.load(L.CORE);
const { Sim, Story } = FM;
let ng = 0;
const check = (ok, msg) => { console.log((ok ? 'OK  ' : 'NG  ') + msg); if (!ok) ng++; };
const UPPER = { kind: 'ladder', x0: 57, y0: 86, x1: 57, y1: 70 };
const LOWER = { kind: 'ladder', x0: 54, y0: 98, x1: 54, y1: 86 };

function fresh(seed) {
  const S = Sim.newGame(seed);
  const a = Sim.agentById(S, 'piko');
  Story.dreamFor(S, a);   // チュートリアルと同じく、ピコの最初の願い（坑道の入口へ）を思いつかせる
  S.speed = 0;            // 一時停止
  return { S, a };
}
const done = (a) => a.dreamsDone.includes('piko_up');
function resume(S, a, sec) {
  S.speed = 1;
  for (let t = 0; t < sec; t += 0.1) { Sim.update(S, 0.1); if (done(a)) break; }
}
function pausedFrames(S, n) { for (let k = 0; k < n; k++) Sim.update(S, 1 / 60); }   // 一時停止中の画面の毎フレーム（時間は進まない）

for (const seed of [20261220, 7, 11]) {
  // 1. 上段だけ
  {
    const { S, a } = fresh(seed);
    const res0 = S.res;
    const r = Sim.build(S, UPPER);
    pausedFrames(S, 300);
    check(r.ok && !done(a) && S.time === 6, `seed ${seed} 上段のはしごだけ：一時停止中は建つが、願いはまだ（時間 ${S.time}）`);
    resume(S, a, 30);
    const g = Sim.ledger(S);
    const dreamIn = (g.today.in.dream || 0);
    check(done(a), `seed ${seed} 上段のはしごだけ：再開後に叶う（${(S.time - 6).toFixed(2)} 時間後）`);
    check(dreamIn === 14, `seed ${seed} 上段のはしごだけ：お礼は一度だけ（願いのお礼 +${dreamIn}、資材 ${res0} → ${S.res}）`);
    // さらに時間を進めても、もう一度は入らない
    for (let t = 0; t < 20; t += 0.1) Sim.update(S, 0.1);
    check((Sim.ledger(S).today.in.dream || 0) === dreamIn, `seed ${seed} 叶ったあと時間を進めても、お礼は増えない`);
  }
  // 2. 上段と下段
  {
    const { S, a } = fresh(seed);
    const r1 = Sim.build(S, UPPER), r2 = Sim.build(S, LOWER);
    pausedFrames(S, 120);
    check(r1.ok && r2.ok && !done(a), `seed ${seed} 上段と下段：一時停止中は叶わない`);
    resume(S, a, 30);
    check(done(a), `seed ${seed} 上段と下段：再開後に叶う`);
  }
  // 3. 一時停止中に架けて撤去
  {
    const { S, a } = fresh(seed);
    const r = Sim.build(S, UPPER);
    const d = Sim.demolish(S, r.id);
    pausedFrames(S, 60);
    resume(S, a, 30);
    check(r.ok && d.ok && !done(a), `seed ${seed} 一時停止中に架けて撤去：再開しても叶わない（道がないので）`);
  }
}

// 5. 夜市の灯（漁師の灯の「道」＝お年寄りも歩いて風見の広場へ行ける）
{
  const S = Sim.newGame(20261220);
  S.res = 9999;
  S.speed = 0;
  const ROADS = [
    { kind: 'stairs', x0: 30, y0: 98, x1: 57, y1: 71 },
    { kind: 'stairs', x0: 61, y0: 70, x1: 48, y1: 57 },
    { kind: 'plat', x0: 48, y0: 56, x1: 61, y1: 56 },
    { kind: 'stairs', x0: 66, y0: 56, x1: 62, y1: 52 },
    { kind: 'stairs', x0: 63, y0: 51, x1: 67, y1: 47 },
    { kind: 'stairs', x0: 68, y0: 46, x1: 62, y1: 40 },
    { kind: 'stairs', x0: 62, y0: 39, x1: 75, y1: 26 },
  ];
  // 灯の判定は一度だけ回しておく（はじめの状態）
  Story.updateLanterns(S);
  const before = S.lantern.fish.road;
  const ids = ROADS.map(sp => Sim.build(S, sp));
  pausedFrames(S, 300);
  check(ids.every(r => r.ok) && !before && S.lantern.fish.road === before, `夜市の灯：一時停止中に道を架けても、漁師の灯の「道」はまだ変わらない（${before} のまま）`);
  S.speed = 1;
  for (let t = 0; t < 12; t += 0.1) Sim.update(S, 0.1);
  check(S.lantern.fish.road === true, '夜市の灯：再開すると、漁師の灯の「道」がつく');
  // 一時停止中に一本撤去 → 再開後に消える
  S.speed = 0;
  const d = Sim.demolish(S, ids[6].id);
  pausedFrames(S, 120);
  check(d.ok && S.lantern.fish.road === true, '夜市の灯：一時停止中に撤去しても、表示はまだ前のまま（時間が止まっているため）');
  S.speed = 1;
  for (let t = 0; t < 12; t += 0.1) Sim.update(S, 0.1);
  check(S.lantern.fish.road === false, '夜市の灯：再開すると、ないはずの道では「道」が消える');
}

console.log(ng ? 'NG ' + ng + ' 件' : 'すべて OK');
process.exitCode = ng ? 1 : 0;
