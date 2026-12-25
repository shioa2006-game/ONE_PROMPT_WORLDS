/* 通し確認用の運転手。画面の中で「次にどの入力をするか」だけを決め、
   実際の入力（マウス・キー）は playthrough.py が本物のイベントとして送る。 */
(function () {
  const { g, W, S } = __mk, M = MK.M; const D = window.__drv = { sd: .06, miss: .06, goal: W.FULL, all: false, log: [], n: 0, frames: 0 };
  let R = M.rng(1), pend = [], lastN = -1, tgt = null, steerQ = 0, mode0 = '', keyDown = null, down = false, chargeAt = 0, stuck = 0, lastLit = 0, tries = {}, pickT = 0;
  D.init = o => { Object.assign(D, o); R = M.rng(o.seed || 1); };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(M.TAU * R());
  D.fresh = () => { tgt = null; keyDown = null; down = false; pend = []; lastN = -1; steerQ = 0; };
  function choose() {
    const h = g.hare, st = g.st, c = [], done = D.all ? W.litCount(st) >= W.TOTAL : W.litCount(st) >= D.goal;
    if (!done) { for (const o of W.lamps) if (!st.lit[o.id]) { const p = W.pos(o, st); c.push({ k: o.id, x: p.x, z: p.z, d: M.dist(p.x, p.z, h.x, h.z) - o.r + (tries[o.id] || 0) * 40 }); }
      for (const G of W.groups) if (!st.grp[G.id]) { const f = G.f.filter(q => !st.fl[q.i]).map(q => ({ q, d: M.dist(q.x, q.z, h.x, h.z) })).sort((a, b) => a.d - b.d)[0]; c.push({ k: G.id, G, x: f.q.x, z: f.q.z, i: f.q.i, d: f.d * 1.1 + 15 + (tries[G.id] || 0) * 60 }); } }
    c.sort((a, b) => a.d - b.d); const t = c[0] || { k: 'cape', x: W.byId.cape.x, z: W.byId.cape.z }; tries[t.k] = (tries[t.k] || 0) + 1; return t;
  }
  const BEST = { arc: 'moon', sky: 'cloud', rocks: 'black' };
  /* 入力が要るところまで進める。返り値 {a: 'down'|'up'|'key'|'keyup'|'click'|'steer'|'shot'|'end'|'idle', ...} */
  D.run = function (max) {
    if (D.cool) { D.cool = false; __mk.step(1); D.frames++; }      // 送った入力が反映されてから、次を考える
    for (let i = 0; i < max; i++) {
      const m = g.mode; if (m !== mode0) { D.log.push([+(D.frames / 60).toFixed(1), m, g.base]); mode0 = m; if (m === 'aim') { tgt = choose(); pickT = 0; } if (m === 'flight') { pend = []; lastN = -1; steerQ = 0; } if (D.want && D.want[m]) { D.want[m]--; const n = m + '_' + D.want[m]; __mk.step(1); D.frames++; return { a: 'shot', n }; } }
      const lit = W.litCount(g.st); if (lit !== lastLit) { lastLit = lit; D.log.push([+(D.frames / 60).toFixed(1), 'lit' + lit, Object.keys(g.st.lit).concat(Object.keys(g.st.grp)).join(',')]); }
      if (g.err) return { a: 'err', e: String(g.err.stack || g.err) };
      if (document.getElementById('end').classList.contains('on')) return { a: 'end' };
      if (m === 'aim' && !g.busy() && !g.camFree) {
        pickT += 1 / 60; if (down) { if (g.power > .985) { down = false; D.cool = true; return { a: 'up' }; } }
        else if (pickT > .6) {
          const want = M.heading(tgt.x - g.hare.x, tgt.z - g.hare.z), er = M.wrap(want - g.aimH);
          if (tgt.G && BEST[tgt.G.id]) { const q = g.hand.findIndex(s => !s.used && s.k === BEST[tgt.G.id]); if (q >= 0 && q !== g.sel) { D.cool = true; return { a: 'press', k: 'Digit' + (q + 1) }; } }
          if (keyDown) { if (Math.abs(er) < .2 || (er > 0) !== (keyDown === 'ArrowRight')) { const k = keyDown; keyDown = null; return { a: 'keyup', k }; } }
          else if (Math.abs(er) > .34) { keyDown = er > 0 ? 'ArrowRight' : 'ArrowLeft'; return { a: 'key', k: keyDown }; }
          else if (Math.abs(g.turnV || 0) < .02) { if (Math.abs(er) > .012) { D.cool = true; return { a: 'nudge', px: Math.round(er / .0019) }; } down = true; D.cool = true; return { a: 'down' }; }
        }
      } else if (m === 'final') { if (down) { if (g.power > .985) { down = false; return { a: 'up' }; } } else { __mk.step(30); D.frames += 30; down = true; return { a: 'down' }; } }
      else if (m === 'talk' || document.getElementById('gift').classList.contains('on')) { __mk.step(40); D.frames += 40; return { a: 'click' }; }
      else if (m === 'finale') { if (D.frames % 34 === 0) { D.cool = true; return { a: 'click' }; } }
      else if (m === 'flight' && g.flight && g.flight.phase !== 'end') {
        const F = g.flight; let t = tgt; if (t.G && g.st.fl[t.i]) { const n = t.G.f.filter(q => !g.st.fl[q.i] && Math.abs(M.wrap(M.heading(q.x - F.x, q.z - F.z) - F.h)) < 1.4).sort((a, b) => M.dist(a.x, a.z, F.x, F.z) - M.dist(b.x, b.z, F.x, F.z))[0]; if (n) { t = tgt = Object.assign({}, tgt, { x: n.x, z: n.z, i: n.i }); } else t = null; }
        const er = t ? M.wrap(M.heading(t.x - F.x, t.z - F.z) - F.h) : 0, q = Math.abs(er) < .05 ? 0 : M.clamp(Math.round(er * 5) / 2 || Math.sign(er) * .5, -1, 1); if (q !== steerQ && F.phase !== 'run') { steerQ = q; D.cool = true; return { a: 'steer', v: q }; }
        if (!t && !F.stop && F.n > 2) { D.cool = true; return { a: 'press', k: 'ArrowDown' }; }
        if (F.phase === 'whirl') { if (F.whirl.t > S.WHIRL + .05 && Math.abs(er) < .2) { D.cool = true; return { a: 'click' }; } }
        else if (F.phase === 'air') { if (F.n !== lastN) { lastN = F.n; if (R() >= D.miss) pend.push({ n: F.n, off: gauss() * D.sd }); } const tc = F.t + S.timeToWater(F); for (const p of pend) if (p.n === F.n) p.t = tc; if (pend.length && F.t >= pend[0].t + pend[0].off - .009) { pend.shift(); D.cool = true; return { a: 'click' }; } }
      }
      __mk.step(1); D.frames++;
    }
    return { a: 'idle' };
  };
})();
