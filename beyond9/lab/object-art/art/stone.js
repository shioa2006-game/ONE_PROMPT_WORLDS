/* 大きな岩と石。
   岩：丸い塊を平面で切り落とした立体を作り、見える面ごとに光を当てる。面の数は少なく、縁だけを欠けさせる。
   石：角の取れたひと続きの輪郭。面で割らず、丸みに沿った影と、白い筋で見せる。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, ramp, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, smooth, poly, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, atan2, abs, pow } = Math;
  const LIGHT = [-.55, .70, .455];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = v => { const l = hypot(...v) || 1; return v.map(k => k / l); };

  // ---- 平面で切り落とした立体 ----
  function carve(planes, big = 400) {
    const b = big, V = (x, y, z) => [x * b, y * b, z * b];
    let faces = [
      { n: [0, 0, 1], q: [V(-1, -1, 1), V(1, -1, 1), V(1, 1, 1), V(-1, 1, 1)] }, { n: [0, 0, -1], q: [V(1, -1, -1), V(-1, -1, -1), V(-1, 1, -1), V(1, 1, -1)] },
      { n: [1, 0, 0], q: [V(1, -1, 1), V(1, -1, -1), V(1, 1, -1), V(1, 1, 1)] }, { n: [-1, 0, 0], q: [V(-1, -1, -1), V(-1, -1, 1), V(-1, 1, 1), V(-1, 1, -1)] },
      { n: [0, 1, 0], q: [V(-1, 1, 1), V(1, 1, 1), V(1, 1, -1), V(-1, 1, -1)] }, { n: [0, -1, 0], q: [V(-1, -1, -1), V(1, -1, -1), V(1, -1, 1), V(-1, -1, 1)] }
    ];
    for (const { n, d } of planes) {
      const cut = [], next = [];
      for (const f of faces) {
        const q = [];
        f.q.forEach((a, i) => {
          const e = f.q[(i + 1) % f.q.length], u = dot(a, n) - d, v = dot(e, n) - d;
          if (u <= 0) q.push(a);
          if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const t = u / (u - v), m = [0, 1, 2].map(k => lerp(a[k], e[k], t)); q.push(m); cut.push(m); }
        });
        if (q.length > 2) next.push({ n: f.n, q });
      }
      if (cut.length > 2) {
        const o = [0, 1, 2].map(k => cut.reduce((s, p) => s + p[k], 0) / cut.length), x = unit(cut[0].map((k, i) => k - o[i])), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]];
        const ring = cut.map(p => { const v = p.map((k, i) => k - o[i]); return { p, a: atan2(dot(v, y), dot(v, x)) }; }).sort((a, b) => a.a - b.a), q = [];
        ring.forEach(r => { const l = q[q.length - 1]; if (!l || hypot(l[0] - r.p[0], l[1] - r.p[1], l[2] - r.p[2]) > .01) q.push(r.p); });
        if (q.length > 2) next.push({ n, q });
      }
      faces = next;
    }
    return faces;
  }

  /* 岩の塊を1つ。a,b,d＝幅・高さ・奥行きの半径。戻り値の面は画面の座標（上が負） */
  function boulder(R, w, h, o = {}) {
    const a = w / 2, b = h * .62, d = w * .4, cy = h * .4, planes = [], add = (n, k) => { n = unit(n); planes.push({ n, d: k * hypot(a * n[0], b * n[1], d * n[2]) + n[1] * cy }); };
    const side = o.side || R.sign();
    // 大きな割れ面は4枚。向きを少しずつ外し、頂点を片側へ寄せる
    add([-.20 + side * .2 + R.pm(.12), .92, .34 + R.pm(.16)], R.in(.74, .86));
    add([-.62 + R.pm(.16), .34 + R.pm(.18), .72], R.in(.72, .84));
    add([.56 + R.pm(.18), .18 + R.pm(.16), .8], R.in(.74, .86));
    add([side * (.62 + R.pm(.14)), .78 + R.pm(.12), R.pm(.25)], R.in(.74, .88));
    add([-side * .82, .5 + R.pm(.2), .22 + R.pm(.2)], R.in(.84, .95));
    add([-.96, .1 + R.pm(.2), R.pm(.3)], R.in(.88, .98)); add([.96, .12 + R.pm(.2), R.pm(.3)], R.in(.88, .98));
    add([R.pm(.3), -.16, .97], R.in(.9, .99));
    for (let i = 0; i < 5; i++) add([R.pm(1), R.in(-.1, 1), R.in(-.2, 1)], R.in(.9, 1.0));
    for (let i = 0; i < 4; i++) add([R.pm(1), R.in(0, 1), -1], R.in(.8, .95));
    planes.push({ n: [0, -1, 0], d: 0 });
    const skew = -side * R.in(.02, .16), tip = .26; // 少し見下ろす
    const flat = p => [p[0] + skew * p[1], -(p[1] * .965 - p[2] * tip)];
    const faces = carve(planes).map(f => ({ n: f.n, q: f.q.map(flat), z: f.q.reduce((s, p) => s + p[2], 0) / f.q.length }))
      .filter(f => f.n[2] * .965 + f.n[1] * tip > .02 && f.n[1] > -.9);
    // 登録寸法に合わせる
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    faces.forEach(f => f.q.forEach(p => { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); }));
    const sx = w / (x1 - x0), sy = h / (y1 - y0), cx = (x0 + x1) / 2, base = o.base ?? 3;
    faces.forEach(f => { f.q = f.q.map(p => [(p[0] - cx) * sx + (o.x || 0), (p[1] - y1) * sy + base]); });
    return rough(R, faces, w);
  }
  // 辺を共有したまま、まっすぐすぎる線を少し崩す
  function rough(R, faces, w) {
    const id = p => Math.round(p[0] * 4) + ',' + Math.round(p[1] * 4), edges = new Map();
    faces.forEach((f, i) => f.q.forEach((a, j) => {
      const b = f.q[(j + 1) % f.q.length], ka = id(a), kb = id(b); if (ka === kb) return;
      const key = ka < kb ? ka + '|' + kb : kb + '|' + ka; let e = edges.get(key);
      if (!e) {
        const [s, t] = ka < kb ? [a, b] : [b, a], l = hypot(t[0] - s[0], t[1] - s[1]), n = max(1, floor(l / (w * .07))), q = [s], nx = -(t[1] - s[1]) / l, ny = (t[0] - s[0]) / l;
        const sag = R.pm(min(1.6, l * .035));
        for (let m = 1; m < n; m++) { const u = (m + R.pm(.25)) / n, k = sag * sin(u * PI) + R.pm(min(.85, l * .02)); q.push([lerp(s[0], t[0], u) + nx * k, lerp(s[1], t[1], u) + ny * k]); }
        q.push(t); edges.set(key, e = { q, l, f: [] });
      }
      e.f.push(i);
    }));
    faces.forEach(f => {
      f.path = []; f.q.forEach((a, j) => { const b = f.q[(j + 1) % f.q.length], ka = id(a), kb = id(b); if (ka === kb) return; const e = edges.get(ka < kb ? ka + '|' + kb : kb + '|' + ka), q = ka < kb ? e.q : e.q.slice().reverse(); f.path.push(...q.slice(0, -1)); });
      if (!f.path.length) f.path = f.q.slice();
      const xs = f.path.map(p => p[0]), ys = f.path.map(p => p[1]); f.b = [min(...xs), min(...ys), max(...xs), max(...ys)];
      f.c = [xs.reduce((s, v) => s + v, 0) / xs.length, ys.reduce((s, v) => s + v, 0) / ys.length];
      f.area = abs(f.path.reduce((s, p, i) => { const e = f.path[(i + 1) % f.path.length]; return s + p[0] * e[1] - e[0] * p[1]; }, 0)) / 2;
      f.v = clamp(1.72 + 2.75 * dot(f.n, LIGHT) + max(0, f.n[1]) * .45 + R.pm(.22), .35, 4.75);
    });
    // つぶれて線になった面は描かない
    faces.forEach(f => { f.flat = f.path.length < 3 || !(f.area > .05); });
    // 外周：片側にしか面がない辺をつなぐ
    const rim = [...edges.values()].filter(e => e.f.length === 1), loop = [];
    if (rim.length) {
      let e = rim.shift(); loop.push(...e.q);
      while (rim.length) {
        const z = loop[loop.length - 1]; let best = -1, bd = 1.2, flip = false;
        rim.forEach((k, i) => { const s = hypot(k.q[0][0] - z[0], k.q[0][1] - z[1]), t = k.q[k.q.length - 1], u = hypot(t[0] - z[0], t[1] - z[1]); if (s < bd) { bd = s; best = i; flip = false; } if (u < bd) { bd = u; best = i; flip = true; } });
        if (best < 0) break;
        const k = rim.splice(best, 1)[0], q = flip ? k.q.slice().reverse() : k.q; loop.push(...q.slice(1));
      }
    }
    return { faces, edges: [...edges.values()].filter(e => e.f.length === 2), loop, outline: pathOf(p => faces.forEach(f => poly(p, f.path))) };
  }

  // 苔のかたまり。下は暗く、左上ほど明るい粒を重ねる
  function moss(c, R, x, y, w, h, lod, cols = PALETTE.moss, drip = .5) {
    const dots = (col, n, s, dx, dy, k) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = sqrt(R()) * k, px = x + cos(a) * w * r + dx, py = y + sin(a) * h * r + dy + (R() < .2 ? R() * h * drip : 0), q = s * R.in(.6, 1.35); c.moveTo(px + q, py); c.ellipse(px, py, q, q * .72, R.pm(.5), 0, TAU); } c.fill(); };
    const n = max(8, floor(w * h / 5));
    dots(alpha(cols[0], .85), n, 2.7, .5, 1.1, 1); dots(cols[1], n, 2.3, 0, 0, .95); dots(cols[2], n, 1.7, -.6, -1, .82);
    if (lod) dots(cols[3], floor(n * .6), 1.2, -1.2, -1.9, .7);
    if (lod > 1) dots(cols[4], floor(n * .3), .65, -1.8, -2.4, .62);
  }
  /* 岩の頂に積もる苔。輪郭の上側の一部をたどり、厚みと垂れを付ける */
  function cushion(R, loop, w, h, x) {
    const up = loop.filter(p => p[1] < -h * .62).sort((a, b) => a[0] - b[0]);
    if (up.length < 4) return null;
    const l = up[0][0], r = up[up.length - 1][0], u = max(0, R.in(-.25, .5)), a = lerp(l, r, u), b = lerp(l, r, min(1, u + R.in(.34, .6))), top = X => { for (let i = 1; i < up.length; i++) if (up[i][0] >= X) { const p = up[i - 1], q = up[i]; return lerp(p[1], q[1], (X - p[0]) / (q[0] - p[0] || 1)); } return up[up.length - 1][1]; };
    const n = 13, rim = [], drop = []; let d = 0;
    for (let i = 0; i <= n; i++) { const t = i / n, X = lerp(a, b, t), y = top(X), s = sin(t * PI); d = (i % 3 === 1 ? R.in(.7, 1.25) : R.in(.35, .7)) * (4 + w * .07) * pow(s, .55); rim.push([X, y - 3]); drop.push([X + R.pm(1), y + d]); }
    return { rim, drop, a, b };
  }
  function paintCushion(c, R, M, lod, cols) {
    const band = (k, dx, dy) => { c.beginPath(); M.rim.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); A.along(c, M.drop.map((p, i) => [lerp(M.rim[i][0], p[0], k) + dx, lerp(M.rim[i][1], p[1], k) + dy]).reverse()); c.closePath(); c.fill(); };
    c.fillStyle = alpha('#241c34', .45); band(1.12, .8, 1.2); c.fillStyle = cols[0]; band(1, 0, 0); c.fillStyle = cols[1]; band(.8, -.4, 0); c.fillStyle = cols[2]; band(.52, -.6, 0);
    if (!lod) return;
    // 縁の粒と、日の当たる粒
    const grain = (col, n, u0, u1, s) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const k = R() * (M.rim.length - 1), j = floor(k), f = k - j, u = R.in(u0, u1), X = lerp(lerp(M.rim[j][0], M.rim[j + 1][0], f), lerp(M.drop[j][0], M.drop[j + 1][0], f), u), Y = lerp(lerp(M.rim[j][1], M.rim[j + 1][1], f), lerp(M.drop[j][1], M.drop[j + 1][1], f), u), r = s * R.in(.6, 1.4); c.moveTo(X + r, Y); c.ellipse(X, Y, r, r * .75, 0, 0, TAU); } c.fill(); };
    const n = floor(M.b - M.a);
    grain(cols[0], n * .5, .9, 1.12, 1.2); grain(cols[1], n * .7, .6, .95, 1.1); grain(cols[3], n * .8, .1, .6, 1); if (lod > 1) { grain(cols[4], n * .6, .1, .45, .6); grain(alpha(cols[0], .7), n * .5, .3, .9, .5); }
  }
  // 太さの変わる外周線。光の側は細く、下と右は太く
  function contour(c, loop, col, w) {
    c.strokeStyle = col; c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < loop.length - 1; i++) {
      const a = loop[i], b = loop[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue;
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = loop.mid, k = ((m[0] - o[0]) * .5 + (m[1] - o[1]) * .86) / (hypot(m[0] - o[0], m[1] - o[1]) || 1);
      c.lineWidth = w * (1 + k * .38); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    }
  }
  const middle = loop => { loop.mid = [loop.reduce((s, p) => s + p[0], 0) / loop.length, loop.reduce((s, p) => s + p[1], 0) / loop.length]; return loop; };

  // 面を塗る
  function paintBoulder(c, B, cols, R, o) {
    const { lod, role } = o, at = v => ramp(cols, v);
    if (role === 'target') contour(c, middle(B.loop), o.line, o.lw * 2);
    for (const f of B.faces) {
      if (f.flat) continue;
      const p = pathOf(k => poly(k, f.path)), [x0, y0, x1, y1] = f.b, g = c.createLinearGradient(lerp(x0, x1, .3), y0, lerp(x0, x1, .62), y1 + .1);
      const deep = clamp(-(y1 + y0) / 2 / o.h, 0, 1); // 下ほど暗い
      g.addColorStop(0, at(f.v + .42)); g.addColorStop(.5, at(f.v)); g.addColorStop(1, at(f.v - .5 - (1 - deep) * .35));
      fill(c, p, g); stroke(c, p, at(f.v - .1), .5); // 面と面のすき間をふさぐ
      if (!lod || f.area < 60) continue;
      clip(c, p, () => {
        // 割れ肌：角ばった明暗のかけらを、ひとつの向きに流す
        const n = floor(clamp(f.area / 150, 1, 9)), t = o.grain + R.pm(.25);
        for (let i = 0; i < n; i++) {
          const x = R.in(x0, x1), y = R.in(y0, y1), l = R.in(.14, .34) * (x1 - x0 + 14), k = l * R.in(.14, .34), up = R() < .5;
          c.fillStyle = alpha(at(f.v + (up ? .7 : -.6)), .5); c.beginPath();
          [[-l, 0], [-l * .3, -k], [l * .5, -k * .7], [l, k * .2], [l * .2, k]].forEach(([u, v], j) => { const X = x + u * cos(t) - v * sin(t), Y = y + u * sin(t) + v * cos(t); j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.fill();
        }
        if (lod > 1) {
          c.fillStyle = alpha(at(f.v - 1.1), .75); c.beginPath();
          for (let i = 0; i < n * 1.7; i++) { const x = R.in(x0, x1), y = R.in(y0, y1), l = R.in(3, 9); sliver(c, x, y, x + cos(t) * l, y + sin(t) * l, R.in(.3, .75), R.pm(1)); }
          c.fill();
          c.fillStyle = alpha(at(f.v + 1.1), .7); c.beginPath();
          for (let i = 0; i < n * 2.4; i++) { const x = R.in(x0, x1), y = R.in(y0, y1), r = R.in(.25, .7); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
          c.fill();
        }
      });
    }
    // 稜線：明るい面の側に照り、暗い面の側に細い影
    for (const e of B.edges) {
      const a = B.faces[e.f[0]], b = B.faces[e.f[1]], hi = a.v > b.v ? a : b, lo = hi === a ? b : a, dx = hi.c[0] - lo.c[0], dy = hi.c[1] - lo.c[1], l = hypot(dx, dy) || 1, q = e.q, n = q.length;
      if (e.l < 4) continue;
      const line = (k, col, w, u0, u1) => { c.fillStyle = col; c.beginPath(); const s = q.slice(floor(u0 * (n - 1)), max(2, floor(u1 * (n - 1)) + 1)); if (s.length < 2) return; s.forEach((p, i) => { const x = p[0] + dx / l * k, y = p[1] + dy / l * k; i ? c.lineTo(x, y) : c.moveTo(x, y); }); s.slice().reverse().forEach((p, i) => { const u = i / (s.length - 1), t = sin(clamp(u, .04, .96) * PI) * w; c.lineTo(p[0] + dx / l * (k + t), p[1] + dy / l * (k + t)); }); c.closePath(); c.fill(); };
      const gap = hi.v - lo.v;
      // 向きの近い面どうしの境は、途中で消える浅い線だけにする
      const sharp = clamp((gap - .25) / 1.1, 0, 1), u0 = sharp > .5 ? 0 : R() * .5, u1 = sharp > .5 ? 1 : u0 + R.in(.35, .5);
      if (role === 'target' || lod) line(-.7, alpha(at(lo.v - 1), .2 + sharp * .6), .5 + sharp * .5, u0, u1);
      if (lod && gap > .3) line(.1, alpha(at(hi.v + 1.05), .2 + sharp * .7), .5 + sharp * 1.3, u0, u1);
      // 縁の欠け
      if (lod && e.l > 14 && gap > .4 && R() < .85) for (let i = 0; i < 1 + (e.l > 34); i++) {
        // 稜線に沿った底辺から、明るい面へ食い込む小さな三角。底辺は稜線の外へ出さない
        const j = clamp(round(R.in(.22, .78) * (n - 1)), 1, n - 2), p = q[j], a0 = q[j - 1], b0 = q[j + 1]; if (!a0 || !b0) continue;
        const tl = hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, tx = (b0[0] - a0[0]) / tl, ty = (b0[1] - a0[1]) / tl, s = R.in(1.5, 3.1), d = s * R.in(.55, .9), k = R.pm(.4) * s;
        const L = [p[0] - tx * s, p[1] - ty * s], M = [p[0] + dx / l * d + tx * k, p[1] + dy / l * d + ty * k], N = [p[0] + tx * s, p[1] + ty * s];
        c.fillStyle = at(lerp(lo.v, hi.v, .45)); c.beginPath(); c.moveTo(...L); c.lineTo(...M); c.lineTo(...N); c.closePath(); c.fill();
        c.fillStyle = alpha(at(hi.v + 1), .8); c.beginPath(); sliver(c, L[0], L[1], M[0], M[1], .35); c.fill();
      }
    }
  }
  // 自然の亀裂：面の途中で消える、細く浅い筋
  function seam(c, R, x, y, a, l, w, cols, v) {
    const q = [[x, y]]; for (let i = 0; i < 5; i++) { a += R.pm(.5); x += cos(a) * l / 5; y += sin(a) * l / 5; q.push([x, y]); }
    const ribbon = (dx, dy, k) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); q.slice().reverse().forEach((p, i) => { const u = 1 - i / 5; c.lineTo(p[0] + dx + k * (1 - u), p[1] + dy + k * (1 - u) * .4); }); c.closePath(); c.fill(); };
    c.fillStyle = alpha(ramp(cols, v + 1), .7); ribbon(.9, .5, w); c.fillStyle = ramp(cols, v - 1.5); ribbon(0, 0, w);
  }

  // ---- 魔法の損傷：頂から下まで裂ける、口の開いたひび ----
  function fissure(R, x0, y0, x1, y1, w) {
    const n = 8, q = []; let s = R.sign();
    let drift = 0;
    for (let i = 0; i <= n; i++) { const u = i / n; if (R() < .72) s = -s; drift = drift * .4 + s * R.in(.35, 1.15) * w; q.push([lerp(x0, x1, u) + (i && i < n ? drift * 1.35 : 0), lerp(y0, y1, u) + (i && i < n ? R.pm(abs(y1 - y0) * .045) : 0), w * (i === n ? .12 : lerp(1, .42, u) * R.in(.75, 1.15))]); }
    const arms = [];
    [2, 3, 5].forEach((i, k) => { const d = k % 2 ? 1 : -1, l = R.in(3.6, 6) * w * (1 - k * .16), a = d > 0 ? R.in(.1, .8) : PI - R.in(.1, .8), m = [q[i]]; let [x, y] = q[i], t = a; for (let j = 1; j <= 4; j++) { t += R.pm(.6); x += cos(t) * l / 4; y += sin(t) * l / 4; m.push([x, y, w * .5 * (1 - j / 4) + .05]); } arms.push(m); });
    return [q, ...arms];
  }
  const ribbon = (c, q, dx = 0, dy = 0, k = 1) => { q.forEach((p, i) => { const X = p[0] - (i && i < q.length - 1 ? p[2] * .5 * k : p[2] * .4 * k) + dx, Y = p[1] + dy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); q.slice().reverse().forEach(p => c.lineTo(p[0] + p[2] * .5 * k + dx, p[1] + dy + p[2] * .12)); c.closePath(); };
  function paintFissure(c, list, cols, lod, core) {
    const all = f => { c.beginPath(); list.forEach(f); c.fill(); };
    c.fillStyle = cols[5]; all(q => ribbon(c, q, 1.15, .75, 1.12));     // 右下の口は光を受ける
    c.fillStyle = cols[1]; all(q => ribbon(c, q, -.5, -.3, 1.22));
    c.fillStyle = core ? '#ffb04d' : '#171022'; all(q => ribbon(c, q));
    if (lod > 1 && !core) { c.fillStyle = '#3a2d4a'; all(q => ribbon(c, q.map(p => [p[0] + p[2] * .22, p[1], p[2] * .34]))); }
  }

  // 地面との境。素材の側では、足もとの細い影と草だけを持つ
  function contact(c, R, w, cols, lod, up) {
    if (up) return;
    c.fillStyle = '#241c3466'; c.beginPath(); c.ellipse(0, 2.6, w * .5, 3.4, 0, 0, TAU); c.fill();
  }
  function skirt(c, R, w, o) {
    if (o.up || o.grass === false) return;
    const cols = tone(PALETTE.green.slice(1, 5), o.role, o.haze, o.fade), mag = o.mag || 1, n = Math.round((o.lod ? 5 : 3) * mag);
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = s * w * R.in(.3, .52); A.tuft(c, x, 4.5 + R() * 1.6 / mag, R.in(5, 11) / mag, cols, R, 5, 1.1); }
  }

  // ===== 大きな岩 =====
  const store = new Map(), keep = (k, f) => { if (!store.has(k)) { if (store.size > 90) store.delete(store.keys().next().value); store.set(k, f()); } return store.get(k); };
  function rockShape(seed) {
    return keep('r' + seed, () => {
      const R = rng(seed, 21), side = R.sign(), pal = R() < .74, w = pal ? R.in(100, 110) : R.in(120, 126), h = R.in(76, 84), x = pal ? -side * (126 - w) / 2 : 0;
      const main = boulder(R, w, h, { side, x });
      const mate = pal ? boulder(rng(seed, 22), R.in(34, 46), R.in(22, 33), { side: -side, x: side * R.in(40, 45), base: 5 }) : null;
      const top = main.loop.reduce((a, b) => b[1] < a[1] ? b : a), grain = R.in(-.5, .5) + (side > 0 ? .35 : -.35);
      const lit = main.faces.filter(f => f.n[1] > .55 && f.area > 90).sort((a, b) => b.area - a.area), big = main.faces.slice().sort((a, b) => b.area - a.area);
      const f = big.find(f => f.n[2] > .5) || big[0];
      return {
        seed, side, main, mate, w, h, x, top, grain, lit, big,
        seam: [lerp(f.b[0], f.b[2], R.in(.25, .75)), lerp(f.b[1], f.b[3], R.in(.08, .3)), PI * .5 + R.pm(.5), R.in(18, 30)],
        moss: R() < .8 ? cushion(rng(seed, 34), main.loop, w, h, x) : null,
        crack: fissure(rng(seed, 23), top[0] + side * -3, top[1] - 1, x + side * w * .1 + R.pm(8), 1, 4.6),
        box: { x0: -70, x1: 70, y0: -h - 8, y1: 12 }, anchors: { top, mid: [x, -h * .5] }
      };
    });
  }
  function rockDraw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', state = o.state || 'normal', hot = state === 'hot', up = !!o.up, R = rng(G.seed, 24);
    const cols = tone(hot ? HOT : PALETTE.rock, role, o.haze, o.fade), q = { lod, role, grain: G.grain, h: G.h, line: hot ? '#35101f' : LINE.rock, lw: 1.15 };
    contact(c, R, 122, cols, lod, up);
    if (G.mate) paintBoulder(c, G.mate, cols, rng(G.seed, 25), { ...q, h: 34, lw: 1 });
    paintBoulder(c, G.main, cols, rng(G.seed, 26), q);
    clip(c, G.main.outline, () => {
      if (lod) seam(c, rng(G.seed, 27), ...G.seam, 1.5, cols, 2.4);
      if (G.moss && !hot) paintCushion(c, rng(G.seed, 28), G.moss, lod, tone(PALETTE.moss, role, o.haze, o.fade));
      if (state === 'hurt') paintFissure(c, G.crack, cols, lod);
      if (hot) heat(c, G, rng(G.seed, 29), lod);
      // 足もとの深い影
      const g = c.createLinearGradient(0, -20, 0, 5); g.addColorStop(0, alpha(cols[0], 0)); g.addColorStop(1, alpha(cols[0], hot ? .25 : .72)); c.fillStyle = g; c.fillRect(-80, -20, 160, 32);
    });
    if (state === 'hurt') shards(c, rng(G.seed, 30), 58, cols, q);
    skirt(c, rng(G.seed, 31), 122, { ...o, lod, role, up, grass: hot ? false : o.grass });
  }
  // こぼれ落ちた破片
  function shards(c, R, w, cols, q) {
    for (let i = 0; i < 6; i++) { const s = R.in(5, 12) * (i ? 1 : 1.25), x = (i % 2 ? 1 : -1) * R.in(.25, 1.06) * w, y = R.in(5, 10); c.fillStyle = '#241c3455'; c.beginPath(); c.ellipse(x + 1, y + 1, s * .62, s * .2, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - 2); paintBoulder(c, boulder(rng(i + 3, 40 + floor(R() * 40)), s, s * R.in(.55, .8), {}), cols, R, { ...q, lod: min(q.lod, 0), lw: .75, h: s }); c.restore(); }
  }

  // ---- 焼け石：表は黒く焼け、割れ目と下の方ほど内側の熱が見える ----
  const HOT = ['#22101c', '#431824', '#6d2328', '#9c3527', '#cc5a2e', '#f09a52'];
  function heat(c, G, R, lod) {
    const h = G.h, core = c.createRadialGradient(G.x, -h * .24, 2, G.x, -h * .3, h * .95);
    core.addColorStop(0, '#ffa63ec0'); core.addColorStop(.35, '#ff64287a'); core.addColorStop(.8, '#d9322800'); core.addColorStop(1, '#d9322800');
    c.fillStyle = core; c.fillRect(-90, -h - 10, 180, h + 24);
    // 上の面は冷えて黒ずむ
    const top = c.createLinearGradient(0, -h - 4, 0, -h * .42); top.addColorStop(0, '#25121fd0'); top.addColorStop(1, '#25121f00'); c.fillStyle = top; c.fillRect(-90, -h - 10, 180, h);
    // 稜線と細い割れ目が、溶けた色で光る
    const glow = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const e of G.main.edges) if (e.l > 9 && e.lit !== false) e.q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); G.veins.forEach(q => q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    if (!G.veins) { const S = rng(G.seed, 33); G.veins = []; G.main.edges.forEach(e => { e.lit = S() < .62; }); for (const f of G.big.slice(0, 5)) for (let i = 0; i < 2; i++) { const e = S.pick(f.path), q = [e]; let a = atan2(f.c[1] - e[1], f.c[0] - e[0]) + S.pm(.4), [x, y] = e; const l = S.in(9, 22); for (let j = 0; j < 4; j++) { a += S.pm(.6); x += cos(a) * l / 4; y += sin(a) * l / 4; q.push([x, y]); } G.veins.push(q); } }
    if (lod) glow(4.2, '#ff5a2255'); glow(1.9, '#ff8b35d8'); if (lod) glow(.8, '#fff0ac');
  }

  // ===== 石 =====
  function stoneShape(seed) {
    return keep('s' + seed, () => {
      const R = rng(seed, 51), w = R.in(58, 66), h = R.in(43, 50), tilt = R.pm(.2), n = 44, q = [], p1 = R() * TAU, p2 = R() * TAU, p3 = R() * TAU, k1 = R.in(.05, .13), k2 = R.in(.02, .06), k3 = R.in(.018, .045), sq = R.in(2, 2.7);
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, ca = cos(a), sa = sin(a), r = pow(pow(abs(ca), sq) + pow(abs(sa), sq), -1 / sq) * (1 + k1 * sin(a + p1) + k2 * sin(a * 2 + p2) + k3 * sin(a * 3 + p3));
        q.push([(ca * cos(tilt) - sa * sin(tilt)) * r, (ca * sin(tilt) + sa * cos(tilt)) * r]);
      }
      let x0 = min(...q.map(p => p[0])), x1 = max(...q.map(p => p[0])), y0 = min(...q.map(p => p[1])), y1 = max(...q.map(p => p[1]));
      const loop = q.map(p => [((p[0] - x0) / (x1 - x0) - .5) * w, (p[1] - y1) / (y1 - y0) * h + 6]);
      const side = R.sign();
      return { seed, w, h, loop, side, body: pathOf(p => smooth(p, loop)), band: R() < .82 ? { y: R.in(-.66, -.36), w: R.in(2.4, 4.6), a: R.sign() * R.in(.12, .75), sag: R.in(.1, .34), twin: R() < .5 ? R.pick([-.2, .19]) : 0 } : null, chip: [R.in(.02, .34) * -PI, R.in(.2, .3)], warm: R.pm(1), box: { x0: -40, x1: 40, y0: -50, y1: 16 }, anchors: { top: [0, -h + 6], mid: [0, -h * .45] } };
    });
  }
  function stoneDraw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', hot = o.state === 'hot', up = !!o.up, mag = o.mag || 1, { w, h, loop, body } = G, R = rng(G.seed, 54);
    const cols = tone(hot ? HOT : PALETTE.pebble.map(k => mix(k, G.warm > 0 ? '#c79f7d' : '#7f93c0', abs(G.warm) * .12)), role, o.haze, o.fade);
    contact(c, R, w * .92, cols, lod, up);
    c.save();
    if (!up) { c.beginPath(); c.rect(-60, -80, 120, 80 + 3.2); c.clip(); } // 下は土に埋まっている
    if (role === 'target') contour(c, middle([...loop, loop[0]]), hot ? '#35101f' : LINE.pebble, 2.3 / pow(mag, .6));
    clip(c, body, () => {
      const g = c.createRadialGradient(-w * .2, -h * .74, 2, -w * .06, -h * .5, w * .7);
      g.addColorStop(0, cols[5]); g.addColorStop(.32, cols[4]); g.addColorStop(.68, cols[3]); g.addColorStop(1, cols[2]); c.fillStyle = g; c.fillRect(-60, -80, 120, 110);
      // 白い筋。丸みに沿って下へたわむ
      if (G.band) {
        // 太さが揺れ、ところどころで途切れる石英の筋
        const b = G.band, S = rng(G.seed, 56), n = 14, vein = (y, k, col, dx = 0) => {
          const up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, m = (y + b.sag * (1 - u * u)) * h + u * b.a * w * .3, t = k * S.in(.45, 1.15) * (S() < .1 ? .3 : 1); up.push([u * w * .6, m - t * .5 + S.pm(.5) + dx]); lo.push([u * w * .6, m + t * .5 + S.pm(.5) + dx]); }
          c.fillStyle = col; c.beginPath(); c.moveTo(...up[0]); A.along(c, up); c.lineTo(...lo[n]); A.along(c, lo.reverse()); c.closePath(); c.fill();
        };
        vein(b.y, b.w + 2, alpha(cols[2], .5), .8); vein(b.y, b.w, mix(cols[5], '#ffffff', .4)); if (b.twin) vein(b.y + b.twin, 1.3, alpha(cols[5], .85));
      }
      // 丸みの影。はっきりした境目を2段
      const crescent = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); c.rect(-70, -90, 140, 130); c.save(); c.translate(dx, dy); c.scale(k, k); smooth(c, loop.slice().reverse()); c.restore(); c.fill('evenodd'); };
      crescent(-w * .10, -h * .16, .95, alpha(cols[1], .62)); crescent(-w * .055, -h * .1, 1.0, alpha(cols[0], .5));
      // 地面からの照り返し
      if (lod) { c.strokeStyle = alpha(mix(cols[3], '#c8a77f', .4), .55); c.lineWidth = 1.5; c.save(); c.translate(-1.5, -1.5); c.scale(.975, .975); c.beginPath(); loop.slice(2, 12).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); }
      // 欠け：輪郭のきわだけが浅く平らになっている
      if (lod) {
        const [t, k] = G.chip, cx = cos(t) * w * .47, cy = -h * .44 + sin(t) * h * .47, nx = cos(t), ny = sin(t), s = w * k, bright = -nx * .62 - ny * .78 > .35;
        const P2 = (u, v) => [cx + (-ny) * u * s - nx * v * s, cy + nx * u * s - ny * v * s], q = [P2(-1, -.3), P2(-.8, .1), P2(-.3, .42), P2(.35, .36), P2(.8, .02), P2(1, -.4)];
        c.fillStyle = alpha(cols[bright ? 5 : 2], .75); c.beginPath(); c.moveTo(...q[0]); A.along(c, q); c.closePath(); c.fill();
        c.fillStyle = alpha(cols[bright ? 3 : 4], .8); c.beginPath(); for (let i = 1; i < 4; i++) sliver(c, ...q[i], ...q[i + 1], .8); c.fill();
      }
      if (lod > 1) {
        for (const [col, n, z] of [[alpha(cols[1], .5), 26, .75], [alpha(cols[5], .75), 20, .6]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * mag; i++) { const a = R() * TAU, r = sqrt(R()) * .92, x = cos(a) * w * .5 * r, y = -h * .42 + sin(a) * h * .5 * r, k = R.in(.4, 1) * z / sqrt(mag); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .75, 0, 0, TAU); } c.fill(); }
      }
      if (mag > 1.3 && lod) hugeDetail(c, G, rng(G.seed, 60), cols, mag, lod);
      // 照り：みがかれた面でなく、乾いた石のやわらかい明るみ
      { const k = c.createRadialGradient(-w * .2, -h * .7, 0, -w * .2, -h * .7, w * .24); k.addColorStop(0, alpha('#fffaf0', hot ? .25 : .6)); k.addColorStop(1, alpha('#fffaf0', 0)); c.fillStyle = k; c.fillRect(-60, -80, 120, 80); }
      if (lod) { c.fillStyle = alpha('#fffdf4', hot ? .25 : .55); c.beginPath(); sliver(c, -w * .34, -h * .58, -w * .2, -h * .74, 1.1, -1.4); c.fill(); }
      if (o.state === 'hurt') paintFissure(c, G.crack || (G.crack = fissure(rng(G.seed, 55), G.side * -5, -h + 5, G.side * 7, 4, 3)), cols, lod);
      if (hot) { const k = c.createRadialGradient(0, -h * .2, 1, 0, -h * .3, w * .62); k.addColorStop(0, '#ffc35ad0'); k.addColorStop(.5, '#ff6a2a80'); k.addColorStop(1, '#ff4a2000'); c.fillStyle = k; c.fillRect(-60, -80, 120, 100); }
      if (up) soil(c, G, rng(G.seed, 57), lod);
      else { const k = c.createLinearGradient(0, -12, 0, 4); k.addColorStop(0, alpha(cols[0], 0)); k.addColorStop(1, alpha(cols[0], .7)); c.fillStyle = k; c.fillRect(-60, -12, 120, 20); }
    });
    c.restore();
    if (up) crumbs(c, G, rng(G.seed, 58), lod); else skirt(c, rng(G.seed, 59), w * .96, { ...o, lod, role, up, mag, grass: hot ? false : o.grass });
  }
  // 大きくなると見えてくる肌：細い筋、浅いくぼみ、乾いた地衣
  function hugeDetail(c, G, R, cols, mag, lod) {
    const { w, h } = G;
    c.fillStyle = alpha(cols[1], .4); c.beginPath(); for (let i = 0; i < 9; i++) { const x = R.pm(w * .4), y = -h * R.in(.1, .75), l = R.in(4, 11); sliver(c, x, y, x + l, y + l * R.in(-.1, .3), .55, R.pm(1)); } c.fill();
    for (let i = 0; i < 5; i++) { const x = R.pm(w * .34), y = -h * R.in(.15, .72), r = R.in(1.2, 2.6); c.fillStyle = alpha(cols[1], .45); c.beginPath(); c.ellipse(x, y, r, r * .62, .1, 0, TAU); c.fill(); c.fillStyle = alpha(cols[5], .7); c.beginPath(); c.ellipse(x + .3, y + .45, r * .82, r * .42, .1, 0, TAU); c.fill(); }
    if (lod > 1) for (const [col, n, s] of [['#93a08c', 14, 1.2], ['#b4bfa0', 12, .6]]) { const x = -G.side * w * .22, y = -h * .34; c.fillStyle = alpha(col, .45); c.beginPath(); const q = rng(G.seed, 61); for (let i = 0; i < n; i++) { const a = q() * TAU, d = sqrt(q()) * 5.5, k = s * q.in(.5, 1.2); c.moveTo(x + cos(a) * d * 1.4 + k, y + sin(a) * d); c.ellipse(x + cos(a) * d * 1.4, y + sin(a) * d, k, k * .75, 0, 0, TAU); } c.fill(); }
  }
  // 浮いた石の底：埋まっていた高さまで土が付いている
  function soil(c, G, R, lod) {
    const w = G.w, y = -1.5; c.beginPath(); c.moveTo(-w, 20); c.lineTo(-w, y); let x = -w * .55; c.lineTo(x, y);
    while (x < w * .55) { const s = R.in(3, 7); c.quadraticCurveTo(x + s * .5, y + R.in(-3.4, 2.6), x + s, y + R.pm(1.2)); x += s; }
    c.lineTo(w, 20); c.closePath(); c.fillStyle = '#5b4038'; c.fill();
    if (lod) { c.fillStyle = '#7d5a47'; c.beginPath(); for (let i = 0; i < 16; i++) { const px = R.pm(w * .42), py = y + R.in(.5, 4), k = R.in(.5, 1.5); c.moveTo(px + k, py); c.ellipse(px, py, k, k * .7, 0, 0, TAU); } c.fill(); }
  }
  function crumbs(c, G, R, lod) {
    c.strokeStyle = '#6a4a3c'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 6; i++) { const x = R.pm(G.w * .3), y = 5.6 - abs(x) * .06; c.moveTo(x, y - 1); c.quadraticCurveTo(x + R.pm(3), y + 3, x + R.pm(4), y + R.in(4, 8.5)); } c.stroke();
    c.fillStyle = '#5b4038'; c.beginPath(); for (let i = 0; i < 7; i++) { const x = R.pm(G.w * .34), y = R.in(9, 20), k = R.in(.7, 1.8); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .8, 0, 0, TAU); } c.fill();
  }

  Object.assign(A, { moss, contour, fissure, paintFissure, skirt, contact, HOT });
  A.kinds.rock = { id: 'rock', name: '大きな岩', size: [126, 84], shape: rockShape, draw: rockDraw, box: G => G.box, states: { normal: '通常', hurt: 'ひび', hot: '焼け石' }, own: ['hurt', 'hot'], seeds: [1, 2, 3, 4, 5, 6] };
  A.kinds.stone = { id: 'stone', name: '石', size: [66, 46], shape: stoneShape, draw: stoneDraw, box: G => G.box, states: { normal: '通常', up: '浮遊', big: '巨大化' }, own: ['hurt', 'hot', 'up'], seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
