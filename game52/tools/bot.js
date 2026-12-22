/* 自動で遊ぶ係。sim の状態を全部知っているので、人の手ごたえの証拠にはならない。
   道が通じるか・壊れないか・所要の目安を調べるために使う。node でもページ内でも動く。
   opt.pals: 仲間を起こす / opt.loose: はずれ骨を拾う / opt.ramp: 岩の前で高いところからやり直す */
(function (root) {
  const HO = root.HO, U = HO.U;
  function* play(sim, opt, log) {
    const p = sim.p, g = sim.g;
    const I = (o) => { const a = HO.noInput(); a.aimx = p.x + p.face * 50; a.aimy = p.y; return Object.assign(a, o); };
    const wait = function* (n) { for (let i = 0; i < n; i++) yield I({}); };
    // 目標へ、掘りながら歩く
    const goTo = function* (x, y, near, done, lim) {
      let stuck = 0, lx = p.x, ly = p.y, t = 0, mode = 0, mt = 0;
      while (t < (lim || 120 * 60)) {
        if (done && done()) return true;
        const dx = x - p.x, dy = y - p.y, d = U.hyp(dx, dy);
        if (d < near) return true;
        const o = I({ aimx: x, aimy: y, dig: 1 });
        if (Math.abs(dx) > 8) { o.left = dx < 0 ? 1 : 0; o.right = dx > 0 ? 1 : 0; }
        if (dy < -26 && Math.abs(dy) > Math.abs(dx) * 0.4) { o.jumpHeld = 1; if (t % 40 < 2) o.jump = 1; if (Math.abs(dx) < 30) { const s = ((t / 90) | 0) % 2; o.left = s; o.right = 1 - s; } }
        if (dy > 30 && Math.abs(dx) < 40 && p.onRail) o.down = 1;
        if (++mt > 60) { if (U.hyp(p.x - lx, p.y - ly) < 12) stuck++; else stuck = 0; lx = p.x; ly = p.y; mt = 0; }
        if (stuck > 1) { mode = 60; stuck = 0; }
        if (mode > 0) { mode--; o.jumpHeld = 1; if (mode % 30 === 0) o.jump = 1; o.aimx = p.x + Math.sign(dx || 1) * 40; o.aimy = p.y - 40 + (mode % 3) * 40; o.left = dx < 0 ? 1 : 0; o.right = 1 - o.left; }
        t++;
        yield o;
      }
      return false;
    };
    const roll = function* (k, lim, lead) {     // 節 k を頭から転がる。終わったら true
      const S = g.secs[k];
      if (!p.ball) yield I({ roll: 1 });
      let still = 0;
      for (let t = 0; t < (lim || 1500); t++) {
        const o = I({});
        const dir = S.dir;
        const inPrev = lead && sim.g.layerAt(p.x, p.y) === k - 1;
        const d2 = inPrev ? g.secs[k - 1].dir : dir;
        if (d2 > 0) o.right = 1; else o.left = 1;
        o.jumpHeld = 0;
        if (sim.awake[k]) { for (let q = 0; q < 200; q++) yield I({ [S.dir > 0 ? 'right' : 'left']: 1 }); return true; }
        if (p.spd < 25) { if (++still > 150) break; } else still = 0;
        yield o;
      }
      return !!sim.awake[k];
    };
    yield* wait(30);
    /* はじめの化石 */
    if (sim.palSt[0] !== 2) {
      const m = g.pals[0];
      yield* goTo(m.x - 40, m.y - 30, 16, () => sim.palP[0] > 0);
      let t = 0;
      while (!sim.palSt[0] && t++ < 3000) { const a = t * 0.07; yield I({ aimx: m.x + Math.cos(a) * 46, aimy: m.y + Math.sin(a) * 34, dig: 1, right: p.x < m.x - 10 ? 1 : 0, left: p.x > m.x + 30 ? 1 : 0 }); }
      yield* wait(220);
    }
    log('mon', sim.stat.time);
    for (let k = 0; k < 6; k++) {
      const S = g.secs[k], C = S.bones.filter((b) => b.counted);
      const t0 = sim.stat.time;
      if (sim.awake[k]) continue;
      if (sim.here() !== k || k === 0) sim.goHead(k);
      yield* wait(20);
      const digAll = function* () {
        for (const b of C) {
          if (sim.bst[k][b.i] !== 0) continue;
          if (sim.blocked(b)) continue;
          if (sim.isMissing(k, b.i)) { /* すきまも出しておく */ }
          const ok = yield* goTo(b.x + b.nx * 22, b.y + b.ny * 22, 5, () => sim.bst[k][b.i] !== 0, 120 * 25);
          if (!ok) log('  とどかない', k, b.i, p.x | 0, p.y | 0, b.x | 0, b.y | 0);
          let t = 0;
          while (sim.bst[k][b.i] === 0 && t++ < 900) { const u = ((t / 12 | 0) % 5 - 2) * 0.24 * b.len, h = 12 + ((t / 40 | 0) % 3) * 14; yield I({ aimx: b.x + b.tx * u + b.nx * h, aimy: b.y + b.ty * u + b.ny * h, dig: 1 }); }
          if (sim.bst[k][b.i] === 0) log('  出ない', k, b.i, p.x | 0, p.y | 0);
        }
      };
      yield* digAll();
      log(`節${k} 骨出し`, (sim.stat.time - t0).toFixed(1));
      if (opt.loose !== false) for (const q of g.loose) if (q.sec === k && !q.float && !sim.looseSt[q.i]) {
        if (!(yield* goTo(q.x, q.y, 30, () => sim.looseSt[q.i] > 0))) { log('  R でもどって行き直す', q.i, p.x | 0, p.y | 0); sim.goHead(k); yield* wait(10); yield* goTo(q.x, q.y, 30, () => sim.looseSt[q.i] > 0); }
        let t = 0; while (!sim.looseSt[q.i] && t++ < 1500) { const a = t * 0.05; yield I({ aimx: q.x + Math.cos(a) * 34, aimy: q.y + Math.sin(a) * 34, dig: 1 }); }
        if (!sim.looseSt[q.i]) log('  はずれ骨が取れない', q.i, p.x | 0, p.y | 0);
        yield* wait(200);
      }
      if (opt.pals !== false) for (let i = 1; i < g.pals.length; i++) if (g.pals[i].sec === k && !sim.palSt[i]) {
        const q = g.pals[i];
        const nb = C.slice().sort((a, b) => U.hyp(a.x - q.x, a.y - q.y) - U.hyp(b.x - q.x, b.y - q.y))[0];
        sim.goHead(k); yield* wait(10);
        yield* goTo(nb.x + nb.nx * 20, nb.y + nb.ny * 20, 24, null, 120 * 14);
        yield* goTo(q.x, q.y, 34, () => sim.palSt[i] > 0);
        let t = 0; while (!sim.palSt[i] && t++ < 2000) { const a = t * 0.045; yield I({ aimx: q.x + Math.cos(a) * q.a, aimy: q.y + Math.sin(a) * q.b, dig: 1, jump: t % 60 === 0 ? 1 : 0, jumpHeld: 1 }); }
        if (!sim.palSt[i]) log('  化石が起きない', i, p.x | 0, p.y | 0, sim.palP[i]);
        yield* wait(200);
      }
      if (opt.finds) for (const q of g.finds) if (q.sec === k && !sim.findSt[q.i]) {
        const nb = C.slice().sort((a, b) => U.hyp(a.x - q.x, a.y - q.y) - U.hyp(b.x - q.x, b.y - q.y))[0];
        sim.goHead(k); yield* wait(10); yield* goTo(nb.x + nb.nx * 20, nb.y + nb.ny * 20, 24, null, 120 * 16);
        yield* goTo(q.x, q.y, 12, () => sim.findSt[q.i] > 0, 120 * 25);
        let t = 0; while (!sim.findSt[q.i] && t++ < 900) yield I({ aimx: q.x + Math.cos(t * .05) * 12, aimy: q.y + Math.sin(t * .05) * 12, dig: 1, jump: t % 60 === 0 ? 1 : 0, jumpHeld: 1 });
        if (!sim.findSt[q.i]) log('  掘りあてものに とどかない', q.id, p.x | 0, p.y | 0);
      }
      log(`節${k} 寄り道まで`, (sim.stat.time - t0).toFixed(1), 'amber', sim.amber, 'lv', sim.level);
      let tries = 0;
      while (!sim.awake[k] && tries < 14) {
        const lead = k > 0 && tries % 2 === 1;       // 1回目は節の頭から、だめなら一つ前の節から
        sim.goHead(lead ? k - 1 : k);
        yield* wait(20);
        const rk = sim.stat.rocks;
        yield* roll(k, 2400, lead);
        tries++;
        if (!sim.awake[k]) {
          log(`  節${k} ${tries}回目 灯り ${sim.litCount(k)}/${S.count} 岩+${sim.stat.rocks - rk} ${lead ? '前の節から' : '節の頭から'} 止まった所 ${p.x | 0},${p.y | 0}`);
          yield I({ dig: 1 }); yield* wait(10);
          yield* digAll();
        }
      }
      log(`節${k} 目覚め ${sim.awake[k] ? '○' : '×'} 転がり${tries}回 ${(sim.stat.time - t0).toFixed(1)}秒 ひといき${sim.breath[k]} 計${sim.stat.time.toFixed(0)}秒`);
      if (!sim.awake[k]) return false;
      yield* wait(120);
      if (p.ball) yield I({ roll: 1 });
    }
    yield* goTo(1100, 3300, 60, () => sim.phase === 'head');
    log('頭の広間', sim.phase, sim.stat.time.toFixed(0));
    if (sim.phase !== 'head') return false;
    yield* wait(60);
    sim.startRide();
    yield* wait(60);
    yield I({ roll: 1 });
    let t = 0;
    while (sim.phase === 'ride' && t++ < 120 * 90) {
      const r = p.onRail; const o = I({});
      const k = Math.min(5, sim.here());
      if (g.secs[k].dir > 0) o.right = 1; else o.left = 1;
      const s = sim.sparks.find((q) => !q.got && q.hi && Math.abs(q.x - p.x) < 130 && (q.x - p.x) * g.secs[k].dir > 20 && Math.abs(q.y - p.y) < 130);
      if (opt.hop && s && r) { o.jump = 1; }
      yield o;
    }
    log('最後の転がり', sim.phase, sim.stat.rideTime.toFixed(1), '秒 音', sim.stat.rideNotes, '光', sim.stat.sparks + '/' + sim.sparks.length);
    return sim.phase === 'end';
  }
  HO.botPlay = play;
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined' && require.main === module) {
  const HO = require('./load.js'); require('./bot.js');
}
