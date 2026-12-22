/* 性能測定用（tools/perf_bench.py と tools/pixel_diff.py がページへ差しこむ。本編では読み込まない）
   P52.scene(名前)  … 決まった場面を用意して、自動で動かす
   P52.rec(ミリ秒)  … こま間隔と JavaScript の時間を記録する（GPU の計測はしない＝ふだんの速さを乱さない）
   P52.gpuOn()      … 描画命令ごとに GPU タイマーをはさむ（rec とは別の回で使う） */
(function () {
  const app = () => window.__HO, HO = window.HO; const P = window.P52 = {};
  const pct = (a, q) => a.length ? a[Math.min(a.length - 1, (a.length * q) | 0)] : 0; const r2 = (v) => Math.round(v * 100) / 100;

  /* ---------- 場面 ---------- */
  const T = () => window.T52;
  const fresh = () => { const a = app(); a.view.cine = null; HO.clearEnding(a.view); a.newSim(null); a.ui.closePanel(); a.ui.storyOff(); a.mode = 'play'; a.view.fade = 0; a.view.waves.length = 0; };
  const allPals = [1, 2, 3, 4, 5];
  const roller = (done) => { let c = 0; return () => { const i = HO.noInput(), s = app().sim, p = s.p; c++; if (!p.ball && c > 2) i.roll = 1; const k = Math.min(5, s.here()), d = s.g.secs[k].dir; if (d > 0) i.right = 1; else i.left = 1; i.aimx = p.x; i.aimy = p.y; if (c > 30 && done(s, c)) { P.again(); c = 0; } return i; }; };
  const loop = (setup, drive) => { P.again = () => { P.skip = 12; setup(); }; setup(); app().testInput = drive; };
  const rollAt = (k, pals) => { let still = 0; loop(() => { still = 0; fresh(); T().at(k, true, pals); }, roller((s) => { still = s.p.spd < 25 ? still + 1 : 0; return s.here() !== k || s.awake[k] || still > 50; })); };
  const bot = (k, opt) => { let it; loop(() => { fresh(); T().at(k, false, opt.with || []); it = HO.botPlay(app().sim, Object.assign({ pals: false, loose: false }, opt), () => 0); }, () => { const s = app().sim; const r = it.next(); if (r.done || s.awake[k]) { P.again(); return HO.noInput(); } return r.value; }); };
  P.scenes = {
    title() { app().toTitle(); app().testInput = null; },
    walk() { let c = 0; loop(() => { fresh(); T().at(0, false, []); app().sim.p.x = 900; app().sim.p.y = -120; }, () => { const i = HO.noInput(), p = app().sim.p; c++; if ((c / 200 | 0) % 2) i.left = 1; else i.right = 1; i.aimx = p.x + p.face * 60; i.aimy = p.y - 10; return i; }); },
    dig() { // 土のかたまりの中を、掘りながら行ったり来たりする
      let c = 0; loop(() => { c = 0; fresh(); T().at(1, false, []); }, () => { const i = HO.noInput(), s = app().sim, p = s.p; c++; const d = (c / 260 | 0) % 2 ? 1 : -1; i.dig = 1; if (d > 0) i.right = 1; else i.left = 1; const q = (c / 14 | 0) % 3 - 1; i.aimx = p.x + d * 60; i.aimy = p.y + 14 + q * 34; if (c > 1500) P.again(); return i; });
    },
    bones() { bot(1, {}); },
    roll2() { rollAt(1, [1]); },
    roll4() { rollAt(3, allPals); },
    roll6() { rollAt(5, allPals); },
    ride() { loop(() => { fresh(); const s = app().sim; s.palSt.fill(2); app().view.pals.forEach((q) => { q.st = 2; }); s.looseSt.fill(2); s.rockSt.fill(0); for (let j = 0; j < 6; j++) { s.g.secs[j].bones.forEach((b) => s.expose(j, b.i)); s.wake(j); } s.ev.length = 0; app().view.waves.length = 0; s.phase = 'head'; s.startRide(); }, roller(() => false)); },
    ending() { P.scenes.ride(); app().testInput = null; const s = app().sim; s.stat.sparks = 60; s.p.x = 1000; s.p.y = 3300; s.p.ball = true; app().showEnd = () => { app().view.cine = null; P.scenes.ending(); }; app().mode = 'cine'; HO.Ending(app()); }
  };
  P.scene = (n) => { app().noBlur = true; app().noSave = true; P.skip = 0; document.querySelector('#title').classList.toggle('hide', n !== 'title'); app().ui.show('#hud', n !== 'title'); P.scenes[n](); return n; };

  /* ---------- ふだんの速さ ---------- */
  P.rec = (ms) => new Promise((ok) => {
    const a = app(), o = a.frame, f = [], js = []; let last = 0, skipJs = false; const h0 = performance.memory ? performance.memory.usedJSHeapSize : 0;
    const t0 = performance.now(); let heapMax = h0, t1 = 0; const slow = [];
    a.frame = (dt) => { const s = performance.now(); o(dt); const e = performance.now(); skipJs = P.skip > 0; if (!skipJs) js.push(e - s); };
    const g = (t) => { if (last) { if (P.skip > 0) P.skip--; else { f.push(t - last); if (t - last > 25) slow.push([Math.round(t - t1), Math.round(t - last)]); } } else t1 = t; last = t; if (performance.memory) heapMax = Math.max(heapMax, performance.memory.usedJSHeapSize);
      if (performance.now() - t0 < ms) requestAnimationFrame(g); else {
        a.frame = o; const sum = f.reduce((x, y) => x + y, 0), n = f.length; const s = f.slice().sort((x, y) => x - y), j = js.slice().sort((x, y) => x - y); const over = (v) => r2(f.filter((x) => x > v).length / n * 100);
        const g3 = a.view.gl; ok({ n, fps: r2(n / sum * 1000), med: r2(pct(s, .5)), p95: r2(pct(s, .95)), p99: r2(pct(s, .99)), max: r2(s[n - 1]), over25: over(25), over34: over(34), over50: over(50), js: r2(js.reduce((x, y) => x + y, 0) / js.length), jsp99: r2(pct(j, .99)), jsmax: r2(j[j.length - 1]), heap0: r2(h0 / 1048576), heapMax: r2(heapMax / 1048576), heap1: performance.memory ? r2(performance.memory.usedJSHeapSize / 1048576) : 0, buf: g3.w + 'x' + g3.h, parts: a.view.parts.length, slow: slow.slice(0, 12), err: a.lastErr || null });
      } };
    requestAnimationFrame(g);
  });

  /* ---------- GPU タイマー：描画命令ごと ---------- */
  P.gpuOn = () => {
    const G = app().view.gl, gl = G.gl, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return false; if (P.gq) { P.gs = {}; P.gf = 0; return true; } const names = new Map(); for (const O of [G, G.ground || {}]) for (const k in O) if (O[k] && O[k].p instanceof WebGLProgram) names.set(O[k].p, k);
    P.gq = []; P.gs = {}; P.gf = 0; P.bad = 0; let cur = '?', busy = false, seq = {}; const up = gl.useProgram.bind(gl); gl.useProgram = (p) => { cur = names.get(p) || '?'; up(p); };
    const wrap = (fn, label) => { const o = gl[fn].bind(gl); gl[fn] = (...a) => { if (busy) return o(...a); let l = label ? label(a) : cur; if (l === 'pSpr' || l === 'pBloom') { seq[l] = (seq[l] || 0) + 1; l += seq[l]; } const q = gl.createQuery(); busy = true; gl.beginQuery(ext.TIME_ELAPSED_EXT, q); o(...a); gl.endQuery(ext.TIME_ELAPSED_EXT); busy = false; P.gq.push([l, q, P.gfn]); }; };
    P.gfn = 0; wrap('drawArrays'); wrap('drawArraysInstanced'); wrap('drawElements'); wrap('generateMipmap', () => 'mip'); wrap('texImage2D', (a) => a.length < 7 ? 'texCanvas' : 'texField'); wrap('texSubImage2D', (a) => 'texSub'); wrap('clear', () => 'clear');
    const o = app().frame; app().frame = (dt) => { seq = {}; P.gfn++; o(dt); P.gf++; const dis = gl.getParameter(ext.GPU_DISJOINT_EXT); while (P.gq.length && gl.getQueryParameter(P.gq[0][1], gl.QUERY_RESULT_AVAILABLE)) { const [l, q, n] = P.gq.shift(); if (!dis) { const ns = gl.getQueryParameter(q, gl.QUERY_RESULT); const s = P.gs[l] || (P.gs[l] = [0, 0]); s[0] += ns / 1e6; s[1]++; (P.gt || (P.gt = {}))[n] = (P.gt[n] || 0) + ns / 1e6; } gl.deleteQuery(q); } if (dis) P.bad++; };
    return true;
  };
  P.gpuRead = () => { const o = {}; let sum = 0; for (const k in P.gs) { o[k] = r2(P.gs[k][0] / P.gf); sum += P.gs[k][0] / P.gf; } const f = Object.values(P.gt || {}).sort((a, b) => a - b); const res = { 合計: r2(sum), p99: r2(pct(f, .99)), 内訳: o, こま: P.gf, 乱れ: P.bad }; P.gs = {}; P.gf = 0; P.gt = {}; P.bad = 0; return res; };

  /* ---------- 出しきった速さ：同じこまを続けて n 回描き、1回あたりの時間（CPU＋GPU）を測る ---------- */
  P.burst = (n) => { const v = app().view, gl = v.gl.gl, px = new Uint8Array(4); const fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let i = 0; i < 20; i++) v.draw(); fin(); const t = performance.now(); for (let i = 0; i < n; i++) v.draw(); const c = performance.now() - t; fin(); return { 描画1回: r2((performance.now() - t) / n), うちJS: r2(c / n) }; };
  /* GPU の動作クロックが上がりきった状態での、描画命令ごとの時間。ふだんの速さで描かせると、GPU が省電力のクロックに落ちて、同じ処理でも 3 倍くらいゆれるので、版の比較にはこちらを使う */
  P.steady = async (ms) => { const a = app(), v = a.view, gl = v.gl.gl, px = new Uint8Array(4); if (!P.gpuOn()) return null; const h = a.hold; a.hold = true; const go = async (t) => { const e = performance.now() + t; while (performance.now() < e) { for (let i = 0; i < 12; i++) a.frame(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await new Promise((k) => setTimeout(k, 0)); } }; await go(1200); P.gpuRead(); await go(ms); await new Promise((k) => setTimeout(k, 60)); a.frame(1 / 60); const r = P.gpuRead(); a.hold = h; return r; };
  /* 処理を一つずつ止めて、同じこまを描く時間の差を見る（GPU タイマーが使えない環境でも動く） */
  P.parts = (n) => {
    const v = app().view, G = v.gl, gl = G.gl, px = new Uint8Array(4), fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const run = () => { v.draw(); fin(); const t = performance.now(); for (let i = 0; i < n; i++) { v.draw(); fin(); } return (performance.now() - t) / n; };
    const off = (names, f) => { const o = names.map((k) => G[k]); names.forEach((k) => { G[k] = f || (() => {}); }); const r = run(); names.forEach((k) => { delete G[k]; }); return r; };
    const all = Math.min(run(), run()), res = { 全部: r2(all) }; const d = (k, r) => { res[k] = r2(all - r); };
    d('背景', off(['back'], (e) => { G.env = e; gl.disable(gl.BLEND); })); d('地層', off(['soil'])); d('後処理', off(['post'])); d('絵', off(['sprites'], () => { G.sn = 0; })); d('灯り', off(['flushLights'], () => { gl.bindFramebuffer(gl.FRAMEBUFFER, G.fS.f); gl.viewport(0, 0, G.w, G.h); })); d('人物の転送', off(['canvasTex'])); return res;
  };
  P.info = () => { const gl = app().view.gl.gl, e = gl.getExtension('WEBGL_debug_renderer_info'); return { ua: navigator.userAgent, renderer: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), dpr: devicePixelRatio, win: innerWidth + 'x' + innerHeight, screen: screen.width + 'x' + screen.height, cores: navigator.hardwareConcurrency, hdr: app().view.gl.hdr, timer: !!gl.getExtension('EXT_disjoint_timer_query_webgl2') }; };
})();
