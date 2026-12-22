// 同じ節を、傾けるだけ／跳ねながら／ゴンが起きている、の三通りで転がり、灯りと黒岩の結果を比べる
const HO = require('./load.js'), U = HO.U;
function run(k, hop, gon) {
  const s = new HO.Sim(), g = s.g; s.palSt[0] = 2; if (gon) s.palSt[3] = 2;
  s.looseSt.fill(2);
  for (let j = 0; j < k; j++) { g.rocks.forEach((r, i) => { if (r.sec === j) s.rockSt[i] = 0; }); g.secs[j].bones.forEach((b) => s.expose(j, b.i)); s.wake(j); }
  g.secs[k].bones.forEach((b) => s.expose(k, b.i)); s.ev.length = 0;
  const out = [];
  for (let n = 1; n <= 4 && !s.awake[k]; n++) {
    s.goHead(k); let t = 0, acc = 0, mx = 0, last = -9; const S = g.secs[k];
    for (; t < 120 * 30; t++) {
      const a = HO.noInput(); a.roll = t === 30 ? 1 : 0; if (S.dir > 0) a.right = 1; else a.left = 1;
      if (hop && t > 60 && s.p.onRail && t - last > hop * 120 && s.p.spd > 200) { a.jump = 1; last = t; }
      s.step(a); for (const e of s.ev) if (e.t === 'accent') acc++; s.ev.length = 0; mx = Math.max(mx, s.p.spd);
      if (s.awake[k] || (s.p.spd < 12 && t > 200)) break;
    }
    out.push(`${n}回目 ${(t / 120).toFixed(1)}秒 灯り${s.litCount(k)}/${S.count} 岩のこり${g.rocks.filter((r, i) => r.rail && r.sec === k && s.rockSt[i]).length} 着地${acc} 最高${mx | 0}`);
  }
  console.log(`節${k + 1} ${hop ? `跳ねる(${hop}秒ごと)` : '傾けるだけ'}${gon ? '・ゴン' : ''}： ${out.join(' ／ ')}`);
}
for (const k of [1, 2, 3, 4, 5]) for (const q of [[0, 0], [.5, 0], [.9, 0], [0, 1]]) if (!q[1] || k === 2 || k === 5) run(k, q[0], q[1]);
