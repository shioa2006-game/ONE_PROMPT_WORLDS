/* 撮影・検証用の準備（ページ内で動かす。本編では読み込まない） */
window.T52 = {
  skip() { __HO.skipNow = 1; },
  start() { __HO.begin(null); __HO.skipNow = 1; },
  // 節 k の頭まで進んだ状態にする（k より前は目覚めずみ）。full=true でその節の骨も出す
  at(k, full, pals) {
    const s = __HO.sim, g = s.g; s.palSt[0] = 2; __HO.view.pals[0].st = 2; __HO.tut.curl = 1;
    (pals || []).forEach((i) => { s.palSt[i] = 2; __HO.view.pals[i].st = 2; });
    for (let j = 0; j < k; j++) { g.loose.forEach((q, i) => { if (q.sec === j) s.looseSt[i] = 2; }); g.rocks.forEach((r, i) => { if (r.sec === j) s.rockSt[i] = 0; }); g.secs[j].bones.forEach((b) => { s.expose(j, b.i); }); s.wake(j); }
    if (full) g.secs[k].bones.forEach((b) => s.expose(k, b.i));
    s.ev.length = 0; __HO.view.ba.forEach((a, j) => a.forEach((b, i) => { b.lit = s.bst[j][i] === 2 ? 1 : 0; })); s.goHead(k); __HO.view.waves.length = 0;
  }
};
