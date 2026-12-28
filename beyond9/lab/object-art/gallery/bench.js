/* 性能計測。決めた数の物を毎フレーム描き、描画命令にかかった時間とフレーム間隔を記録する。
   どちらもこのブラウザーでの値で、ほかの環境の性能は表さない。 */
((A, H) => {
  'use strict';
  const W = A.world, { floor, max, min, ceil, sqrt } = Math, B = A.bench = {};
  B.TASKS = { mix: '岩・石・しげみ・丸太', rock: '岩だけ', stone: '石だけ', bush: 'しげみだけ', log: '丸太だけ', tree: '樹木12本', stage: '中庭の場面' };
  B.SIZES = ['1280×720', '1920×1080']; B.COUNTS = [1, 10, 30];
  let run = 0; const AIR = W.AIR.court;
  /* 計測する並び。base を変えると、形の計算からやり直す（＝初回の時間を測れる） */
  B.items = (s, base = 0) => {
    if (s.task === 'stage') return [['fin', 505, 606], ['stone', 780, 600], ['bush', 640, 512], ['rock', 1085, 548], ['log', 1255, 618]].map(([kind, x, y]) => ({ kind, x, y, seed: base + 1, state: 'normal', role: 'target', ver: s.ver }));
    const n = s.task === 'tree' ? 12 : s.n, kinds = s.task === 'mix' ? ['rock', 'bush', 'stone', 'log'] : [s.task], cols = ceil(sqrt(n * 1.7));
    return Array.from({ length: n }, (_, i) => { const kind = kinds[i % kinds.length], cx = i % cols, cy = floor(i / cols), rows = ceil(n / cols); return { kind, x: 1600 * (cx + .5) / cols, y: s.task === 'tree' ? 440 + (i % 3) * 90 : 210 + 640 * (cy + .6) / rows, seed: base + 1 + (floor(i / kinds.length) % (kind === 'tree' ? 12 : 6)), state: 'normal', role: kind === 'tree' ? 'scenery' : 'target', ver: s.ver, k: kind === 'tree' ? .95 : 1 }; });
  };
  B.paint = (c, s, t, items = B.items(s)) => {
    const [w, h] = s.res.split('×').map(Number), k = w / 1600; c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high';
    if (s.task === 'stage') { W.scene(c, { id: 'court', time: 'day', items, t, lod: s.lod, cache: s.cache, fresh: s.ver === 'new', q: max(1, ceil(k * 2) / 2) }); return; }
    c.fillStyle = '#dfe3cd'; c.fillRect(0, 0, 1600, 900); items.forEach(it => W.shadow(c, it, t)); items.forEach(it => W.draw(c, it, t, { lod: s.lod, cache: s.cache, air: AIR }));
  };
  const stat = a => { const q = a.slice().sort((x, y) => x - y), at = p => q[min(q.length - 1, floor(p * q.length))]; return { mean: a.reduce((x, y) => x + y, 0) / a.length, mid: at(.5), p95: at(.95), max: q[q.length - 1] }; };
  B.stat = stat;
  /* 1条件を測る。frames 枚を描き、最初の warm 枚は統計へ入れない */
  B.measure = async (canvas, s, frames = 120, warm = 12) => {
    const [w, h] = s.res.split('×').map(Number); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const c = canvas.getContext('2d'), base = ++run * 1000; A.bank.clear();
    if (s.task === 'stage') { W.board('court', s.ver === 'new', max(1, ceil(w / 1600 * 2) / 2)); } // 背景を焼く時間は初回に含めない
    const items = B.items(s, base); await new Promise(requestAnimationFrame); const f0 = performance.now(); B.paint(c, s, 0, items); const first = performance.now() - f0, js = [], gap = []; let last = 0;
    for (let i = 0; i < frames + warm; i++) { const now = await new Promise(requestAnimationFrame), a = performance.now(); B.paint(c, s, i / 60, items); const d = performance.now() - a; if (i >= warm) { js.push(d); if (last) gap.push(now - last); } last = now; }
    const J = stat(js), G = stat(gap); return { task: s.task, n: items.length, res: s.res, ver: s.ver, lod: s.lod, cache: s.cache, first, js: J, gap: G, fps: 1000 / G.mean, images: A.bank.size, mib: A.bank.bytes / 1048576, evicted: A.bank.meter.evicted, frames: js.length };
  };
  B.report = r => `${B.TASKS[r.task]}　${r.n}点　${r.res}\n${r.ver === 'new' ? '新しい絵' : '現行'}　${A.view.LODS[r.lod]}　保存${r.ver === 'old' ? '—' : r.cache ? 'あり' : 'なし'}\n平均 ${r.fps.toFixed(1)} fps\nフレーム間隔　中央値 ${r.gap.mid.toFixed(2)} ms\n　遅い側(95%) ${r.gap.p95.toFixed(2)} ms\nJS描画　中央値 ${r.js.mid.toFixed(3)} ms\n　遅い側(95%) ${r.js.p95.toFixed(3)} ms\n初回の描画 ${r.first.toFixed(1)} ms\n保存画像 ${r.images}枚　${r.mib.toFixed(1)} MiB\n${r.frames}フレーム`;
})(ObjectArt, HV);
