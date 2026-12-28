/* 計測。JS時間（描画命令を出し終えるまで）、画面更新の間隔、描き終わるまでの時間、画像の画素数。
   数値はすべて、このブラウザーで測った値。 */
(RB => {
  'use strict';
  const { scene: S, layers: L, A } = RB, { min, max, floor, round } = Math, M = RB.meter = {}, raf = () => new Promise(requestAnimationFrame);
  /* 描き終わりを待つ。新しい小さな面へ写し、そこから1画素だけ読む。
     元の面から直接読むと、ブラウザーがその面を GPU から外すことがあるので避ける */
  M.settle = cv => { const k = document.createElement('canvas'); k.width = k.height = 8; const g = k.getContext('2d'); g.drawImage(cv, 0, 0, 8, 8); g.getImageData(0, 0, 1, 1); };
  M.stat = a => { if (!a.length) return { mean: 0, mid: 0, p95: 0, max: 0 }; const q = a.slice().sort((x, y) => x - y), at = p => q[min(q.length - 1, floor(p * q.length))]; return { mean: a.reduce((x, y) => x + y, 0) / a.length, mid: at(.5), p95: at(.95), max: q[q.length - 1] }; };
  const share = (a, v) => a.length ? a.filter(x => x > v).length / a.length : 0;
  M.watch = async fn => { let on = true, last = 0, longest = 0; const loop = now => { if (last) longest = max(longest, now - last); last = now; if (on) requestAnimationFrame(loop); }; requestAnimationFrame(loop); await raf(); await raf(); const r = await fn(); await raf(); await raf(); on = false; return [r, longest]; };

  /* 場面に入る：用意 → 最初の1枚 → 描き終わり。
     B は用意をせず、最初の1枚でまとめて作る（3.0-B と同じ動き） */
  M.enter = async (canvas, s, [w, h], { cold = true, budget = 8, files = true } = {}) => {
    canvas.width = w; canvas.height = h; const c = canvas.getContext('2d'); if (cold) S.reset({ files }); S.needs(s); c.fillRect(0, 0, 1, 1); M.settle(canvas); await raf();
    const t0 = performance.now(), [out, gap] = await M.watch(async () => { const p = s.way === 'A' || s.way === 'B' ? { load: null, make: null } : await S.prepare(s, min(w, h * 16 / 9), { budget }); /* 16:9 でない画面では、狭いほうで倍率が決まる */ const a = performance.now(); S.paint(c, s); const js = performance.now() - a; M.settle(canvas); return { prepare: p, js, first: performance.now() - a }; });
    return { ...out, total: performance.now() - t0 - 0, gap, memory: S.memory() };
  };
  /* 続けて描く。frames 枚の JS時間と間隔。dt は1枚ごとに進める時刻 */
  M.run = async (canvas, s, { frames = 90, warm = 10, dt = 1 / 60, t0 = s.t, draw, limit = 1e9 } = {}) => {
    const c = canvas.getContext('2d'), js = [], gap = [], K = RB.keep.meter, B = A.bank.meter, b0 = { ...B }, k0 = { ...K }; let last = 0; const start = performance.now(); // limit … 重い条件は、この時間(ms)で打ち切る（12枚は測る）
    for (let i = 0; i < frames + warm && (i < warm + 12 || performance.now() - start < limit); i++) { const now = await raf(), a = performance.now(); (draw || S.paint)(c, { ...s, t: t0 + i * dt }); const d = performance.now() - a; if (i === warm) { Object.assign(b0, B); Object.assign(k0, K); } if (i >= warm) { js.push(d); if (last) gap.push(now - last); } last = now; }
    const J = M.stat(js), G = M.stat(gap), d = k => (B[k] || 0) - (b0[k] || 0) + (K[k] || 0) - (k0[k] || 0);
    return { js: J, gap: G, fps: 1000 / G.mean, js16: share(js, 16.7), late1: share(gap, 16.7 * 1.5), late2: share(gap, 33.3 * 1.25), hits: d('hits'), misses: d('misses'), direct: d('direct'), evicted: d('evicted'), fallback: d('fallback'), frames: js.length, list: js };
  };
  M.info = () => { let gpu = '不明'; try { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); if (e) gpu = g.getParameter(e.UNMASKED_RENDERER_WEBGL); } catch { /* 取れない環境では不明のまま */ } return { gpu, dpr: devicePixelRatio, cores: navigator.hardwareConcurrency, memory: navigator.deviceMemory || null, agent: navigator.userAgent, view: innerWidth + '×' + innerHeight }; };
})(RenderBench);
