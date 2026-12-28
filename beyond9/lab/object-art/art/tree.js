/* 木の皮と、背景用の広葉樹。
   樹形の値 → 葉が茂る範囲 → 光を求めて伸びる枝 → 枝先の葉の房、の順に育てる。
   葉は必ず枝先に付くので、浮いた葉や途中で切れた枝は生まれない。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, sides, limbPath, smooth, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow } = Math;

  /* 木の皮を張る。q は [x,y,半径] の列（根もと→先）。
     光の当たる側を法線から決めるので、立った幹にも倒れた丸太にも使える。 */
  function bark(c, q, cols, R, o = {}) {
    const lod = o.lod ?? 2, body = limbPath(q), { L } = sides(q), n = q.length;
    const mid = L[n >> 1], lit = -(mid[2] * -.8 + mid[3] * -.6) > 0 ? 1 : -1; // u の符号が lit の側が明るい
    const len = q.reduce((s, p, i) => i ? s + hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0), big = max(...q.map(p => p[2]));
    const at = (t, u) => { const x = clamp(t, 0, 1) * (n - 1), i = min(n - 2, floor(x)), f = x - i, r = lerp(q[i][2], q[i + 1][2], f), nx = lerp(L[i][2], L[i + 1][2], f), ny = lerp(L[i][3], L[i + 1][3], f); return [lerp(q[i][0], q[i + 1][0], f) - nx * r * u, lerp(q[i][1], q[i + 1][1], f) - ny * r * u, r]; };
    fill(c, body, cols[2]);
    clip(c, body, () => {
      // 影の側。境目は皮のひだに合わせて波立たせる
      const w1 = wave1(R, max(3, floor(len / 9))), w2 = wave1(R, max(3, floor(len / 14)));
      const band = (u0, u1, w, amp) => { const m = max(6, floor(len / 4)), a = [], b = []; for (let i = 0; i <= m; i++) { const t = i / m; a.push(at(t, u0 * lit)); b.push(at(t, (u1 + w(t) * amp) * lit)); } return pathOf(p => { p.moveTo(a[0][0], a[0][1]); a.forEach(k => p.lineTo(k[0], k[1])); b.reverse().forEach(k => p.lineTo(k[0], k[1])); p.closePath(); }); };
      fill(c, band(-1.3, .12, w1, .2), cols[1]);
      fill(c, band(-1.3, -.5, w2, .2), cols[0]);
      if (lod) fill(c, band(-1.3, -.9, w1, .06), mix(cols[0], cols[2], .5)); // 縁の照り返し
      fill(c, band(1.3, .5, w2, .2), cols[3]);
      if (lod) fill(c, band(1.3, .8, w1, .16), cols[4]);
      if (!lod || big < 3.4) return;
      // 縦のひだ：濃い溝と、その脇の細い照り
      const count = min(90, floor(len * big / (o.coarse ? 26 : 17)));
      const dark = pathOf(p => {
        const glint = [];
        for (let i = 0; i < count; i++) {
          const t = R(), u = R.pm(.92), k = sqrt(1 - u * u), l = R.in(.35, 1) * min(34, 9 + big * 1.4) / len, [x, y, r] = at(t, u), [x2, y2] = at(min(1, t + l), u + R.pm(.16));
          sliver(p, x, y, x2, y2, (.5 + R() * 1.1) * k * min(1.6, r / 9) * (o.deep || 1), R.pm(2.2));
          if (u * lit > -.35 && R() < .75) glint.push([x, y, x2, y2, k]);
        }
        p.glint = glint;
      });
      c.fillStyle = alpha(cols[0], .82); c.fill(dark);
      if (lod > 1) {
        c.fillStyle = cols[5]; c.globalAlpha *= .5; c.beginPath();
        const s = o.level ? [0, 1.3] : [1.4, .2];
        dark.glint.forEach(g => sliver(c, g[0] + s[0], g[1] + s[1], g[2] + s[0], g[3] + s[1], .5 * g[4]));
        c.fill(); c.globalAlpha /= .5;
      }
    });
    return { body, at, lit, len };
  }

  // ---- 樹形 ----
  const FORMS = {
    tall:  { name: '背の高い木',     h: [326, 378], w: [168, 214], clear: [.30, .40], trunk: [10, 13],   lobes: [6, 8], lean: .05, side: .10 },
    broad: { name: '横に広がる木',   h: [236, 282], w: [310, 372], clear: [.27, .35], trunk: [14, 19],   lobes: [6, 9], lean: .05, side: .10 },
    slim:  { name: '細身の木',       h: [296, 356], w: [112, 146], clear: [.22, .30], trunk: [7, 9.5],   lobes: [5, 7], lean: .05, side: .10 },
    full:  { name: '大きな樹冠の木', h: [296, 336], w: [276, 322], clear: [.21, .28], trunk: [15, 20],   lobes: [8, 11], lean: .05, side: .08 },
    lean:  { name: '傾いた木',       h: [268, 318], w: [206, 258], clear: [.30, .38], trunk: [11, 14.5], lobes: [5, 7], lean: .30, side: .16 },
    aside: { name: '片側に茂る木',   h: [262, 312], w: [236, 296], clear: [.28, .36], trunk: [12, 16],   lobes: [5, 7], lean: .12, side: .36 }
  };
  const ORDER = ['full', 'tall', 'broad', 'aside', 'slim', 'lean'];

  function traits(seed, o = {}) {
    const R = rng(seed, 1), form = o.form || ORDER[((floor(seed) % 6) + 6) % 6], F = FORMS[form], dir = R.sign();
    const h = R.in(...F.h), w = R.in(...F.w), clear = R.in(...F.clear);
    return {
      seed, form, name: F.name, h, w, clear, dir,
      trunk: R.in(...F.trunk), lobes: floor(R.in(F.lobes[0], F.lobes[1] + .99)),
      lean: F.lean > .2 ? dir * R.in(.7, 1) * F.lean : R.pm(F.lean), side: F.side > .3 ? dir * R.in(.6, 1) * F.side : R.pm(F.side),
      bow: R.pm(.09), curl: R.in(.8, 1.7), fork: R() < .3 ? R.in(.5, .8) : 0,
      tuft: R.in(.86, 1.18), dense: R.in(.88, 1.14), leaf: R.in(7.4, 9.4), hue: R.pm(1)
    };
  }

  // 光の点を茂る範囲に撒き、枝をそこへ伸ばす（3次元。z は手前が正）
  function grow(seed, o) {
    const T = traits(seed, o), R = rng(seed, 2), base = T.clear * T.h, cx = (T.lean * .75 + T.side * .5) * T.w * .5 + T.lean * T.h * .5, cy = (base + T.h) / 2 + T.h * .02;
    const rx = T.w / 2, ry = (T.h - base) / 2;
    // 樹冠は、大小の丸みの集まり。中心の丸みと、外へ張り出す丸み
    const lobes = [{ x: cx, y: cy - ry * .05, z: 0, a: rx * .62, b: ry * .7 }], off = R() * TAU;
    for (let i = 0; i < T.lobes; i++) {
      const a = off + (i + R.pm(.3)) / T.lobes * TAU, k = R.in(.52, .82), s = R.in(.3, .5);
      const bias = 1 + T.side * 1.5 * cos(a);
      lobes.push({ x: cx + cos(a) * rx * k * bias, y: cy + sin(a) * ry * k + (sin(a) < 0 ? ry * .1 : 0), z: R.pm(.6), a: rx * s * lerp(1, bias, .5) * (T.form === 'slim' ? 1.35 : 1), b: ry * s * R.in(.72, 1) });
    }
    const inside = (x, y, z) => lobes.some(l => { const dx = (x - l.x) / l.a, dy = (y - l.y) / l.b, dz = z - l.z * .5; return dx * dx + dy * dy + dz * dz * .8 < 1; });
    const points = [], want = floor(clamp(rx * ry * PI / 135, 90, 235)), gap = sqrt(rx * ry * PI / want) * .62;
    for (let i = 0; i < want * 26 && points.length < want; i++) {
      const x = cx + R.pm(rx * 1.35), y = cy + R.pm(ry * 1.15), z = R.pm(.95);
      if (y < base * .94 || !inside(x, y, z)) continue;
      if (points.some(p => hypot(p.x - x, p.y - y, (p.z - z) * rx * .55) < gap)) continue;
      points.push({ x, y, z, near: null, d: 1e9 });
    }
    // 幹。傾きと、ゆるい弓なり
    const step = 8.5, nodes = [], add = (x, y, z, p) => { const n = { x, y, z, p, kids: [], i: nodes.length }; if (p) p.kids.push(n); nodes.push(n); return n; };
    let n = add(0, 0, 0, null);
    const bend = u => T.lean * T.h * .62 * pow(u, 1.35) + T.bow * T.h * sin(u * PI * T.curl);
    const steps = max(4, floor(base * .98 / step));
    let split = null;
    for (let i = 1; i <= steps; i++) {
      n = add(bend(i / steps * T.clear * 1.6), i / steps * base * .98, 0, n);
      if (T.fork && !split && i / steps > T.fork) split = n;
    }
    if (split) { let k = split; const d = -T.dir; for (let i = 1; i < 6; i++) k = add(k.x + d * step * (.75 - i * .07), k.y + step * .8, .12 * i * T.dir, k); }
    const zk = rx * .62, reach = max(rx, ry) * 1.05, kill = step * 1.75, D = (p, k) => hypot(p.x - k.x, p.y - k.y, (p.z - k.z) * zk);
    let fresh = nodes.slice(), alive = points.slice();
    for (let round = 0; round < 90 && alive.length; round++) {
      for (const p of alive) for (const k of fresh) { if (k.y < base * .5) continue; const d = D(p, k); if (d < p.d) { p.d = d; p.near = k; } }
      alive = alive.filter(p => p.d > kill);
      const pull = new Map();
      for (const p of alive) {
        if (!p.near || p.d > reach) continue;
        let v = pull.get(p.near); if (!v) pull.set(p.near, v = [0, 0, 0]);
        v[0] += (p.x - p.near.x) / p.d; v[1] += (p.y - p.near.y) / p.d; v[2] += (p.z - p.near.z) * zk / p.d;
      }
      fresh = [];
      for (const [k, v] of pull) {
        // もとの枝の向きを少し残し、上へ引く。急な折れを防ぐ
        const b = k.p ? [(k.x - k.p.x) / step, (k.y - k.p.y) / step, (k.z - k.p.z) * zk / step] : [0, 1, 0], m = hypot(...v) || 1;
        const w = [v[0] / m + b[0] * .55, v[1] / m + b[1] * .55 + .16, v[2] / m + b[2] * .4], l = hypot(...w) || 1;
        if (k.kids.some(c => hypot(c.x - k.x - w[0] / l * step, c.y - k.y - w[1] / l * step) < 2.4) || k.kids.length > 3) continue;
        fresh.push(add(k.x + w[0] / l * step, k.y + w[1] / l * step, k.z + w[2] / l * step / zk, k));
      }
      if (!fresh.length) break;
    }
    // 折れ目をならす。太い枝ほど、なだらかにつながる
    for (let pass = 0; pass < 4; pass++) for (const k of nodes) {
      if (!k.p || !k.kids.length) continue;
      const m = k.kids.reduce((a, b) => b.kids.length > a.kids.length || b.i < a.i ? b : a);
      k.x = k.x * .5 + (k.p.x + m.x) * .25; if (k.i > 2) k.y = k.y * .5 + (k.p.y + m.y) * .25;
    }
    // 太さ：枝の断面積の合計が親に引き継がれる
    for (let i = nodes.length - 1; i >= 0; i--) { const k = nodes[i]; k.r = k.kids.length ? pow(k.kids.reduce((s, c) => s + pow(c.r, 2.25), 0), 1 / 2.25) : 1; k.tip = k.kids.length ? max(...k.kids.map(c => c.tip)) + 1 : 0; }
    const top = nodes[steps], f = T.trunk * .84 / top.r;
    nodes.forEach(k => k.r = max(.75, k.r > 1.01 ? .55 + k.r * f * .97 : .8));
    // 幹は根もとへ向けて太くなる
    for (let i = 0; i <= steps; i++) { const u = i / steps; nodes[i].r = lerp(T.trunk * 1.12, max(nodes[steps].r, T.trunk * .8), pow(u, .8)) + T.trunk * .55 * pow(1 - u, 5); }

    // 枝を、太い子をたどる1本ずつの線にまとめる
    const limbs = [];
    (function chain(from, k) {
      const line = from ? [from, k] : [k];
      let cur = k;
      while (cur.kids.length) {
        const kids = cur.kids.slice().sort((a, b) => b.r - a.r || a.i - b.i);
        kids.slice(1).forEach(s => chain(cur, s));
        cur = kids[0]; line.push(cur);
      }
      limbs.push({ line, z: line.reduce((s, m) => s + m.z, 0) / line.length, root: !from, r: k.r });
    })(null, nodes[0]);

    // 葉の房：枝先と細い枝に、間をあけて置く
    const spots = nodes.filter(k => k.tip <= 3 && k.i > steps && k.y > base * .86).sort((a, b) => a.tip - b.tip || b.z - a.z), rc = clamp(sqrt(rx * ry) * .235, 19, 33) * T.tuft, tufts = [];
    for (const s of spots) {
      if (tufts.some(t => hypot(t.x - s.x, t.y - s.y, (t.z - s.z) * zk * .8) < rc * .78)) continue;
      const nx = (s.x - cx) / rx, ny = (s.y - cy) / ry, rim = hypot(nx, ny), r = rc * R.in(.8, 1.16) * (rim > .85 ? .9 : 1);
      const light = clamp((-nx * .5 + ny * .74 + s.z * .42) * 1.0, -1.1, 1.15);
      tufts.push({ x: s.x + nx * rc * .22, y: s.y + ny * rc * .22, z: s.z, r, light, rim, size: T.leaf * R.in(.92, 1.1), n: floor(r * r / 7.2 * T.dense * (8.4 / T.leaf)), squash: R.in(.7, .86), warm: R.pm(1) });
    }
    // 奥から手前へ。同じ奥行きなら、下の房ほど後に描き、下の房の明るい上側を見せる
    tufts.sort((a, b) => (a.z * 1.15 - a.y / T.h) - (b.z * 1.15 - b.y / T.h));
    tufts.forEach((t, i) => {
      const q = rng(seed * 131 + i, 3);
      // 上に別の房がかぶさる所は暗い
      const cover = tufts.reduce((s, u) => s + (u !== t && u.y > t.y + t.r * .4 && u.y < t.y + t.r * 2.4 && abs(u.x - t.x) < t.r * .9 && u.z >= t.z - .2 ? .2 : 0), 0);
      t.light -= min(.5, cover);
      t.leaves = A.cluster(q, { ...t, y: -t.y });
      t.leaves.forEach(f => { f.skip = q() < .45; f.mark = q() < .4; });
    });
    const xs = [], ys = [];
    // 描画範囲は、葉先の実際の位置から求める
    let x0 = 0, x1 = 0, top0 = 0; tufts.forEach(t => t.leaves.forEach(f => { const x = f.x + cos(f.a) * f.l * 1.25, y = f.y + sin(f.a) * f.l * 1.25; x0 = min(x0, f.x, x); x1 = max(x1, f.x, x); top0 = min(top0, f.y, y); }));
    const foot0 = T.w * .5; xs.push(x0, x1, -foot0, foot0); ys.push(-top0);
    return { T, nodes, limbs, tufts, base, cx, cy, rx, ry, steps, box: { x0: min(-T.trunk * 3.4, ...xs) - 4, x1: max(T.trunk * 3.4, ...xs) + 4, y0: -max(...ys) - 6, y1: 14 } };
  }

  const store = new Map();
  function shape(seed, o = {}) {
    const key = seed + (o.form || '');
    if (!store.has(key)) { if (store.size > 60) store.delete(store.keys().next().value); store.set(key, grow(seed, o)); }
    return store.get(key);
  }

  // 番号ごとに、同じ緑の中で青寄り・黄寄りへ少しずらす
  const shift = (cols, hue) => cols.map((h, i) => mix(h, hue > 0 ? '#c9b545' : '#2f7f86', abs(hue) * .1 * (i / 5 + .3)));

  function draw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'scenery', state = o.state || 'normal', { T, limbs, tufts } = G;
    let leaves = shift(o.cols || PALETTE[o.season === 'autumn' ? 'autumn' : 'green'], T.hue), wood = PALETTE.bark;
    if (o.far) { leaves = leaves.map(h => mix(h, o.haze || '#a9c9cf', o.far)); wood = wood.map(h => mix(h, o.haze || '#a9c9cf', o.far)); }
    const R = rng(T.seed, 5), line = o.far ? mix(LINE.bark, o.haze || '#a9c9cf', o.far) : LINE.bark, lw = role === 'target' ? 1.15 : .8;
    // 地面の影。背景の層に置くので素材の側で持つ
    if (o.shadow !== false) {
      const w = T.w * .42, g = c.createRadialGradient(0, 0, 0, 0, 0, w);
      g.addColorStop(0, '#2a22483d'); g.addColorStop(.55, '#2a224824'); g.addColorStop(1, '#2a224800');
      c.save(); c.translate(T.w * .07, 2); c.scale(1, .115); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore();
    }
    const curve = (l, amp) => { const q = rng(T.seed * 7 + l.line[0].i * 3 + l.line[1].i, 6); return l.line.map((k, i) => { const w = l.root && i <= G.steps ? 0 : amp; return [k.x + q.pm(w), -k.y + q.pm(w), l.line[i].r * (i === 0 && !l.root ? min(1, l.r / k.r * 1.25) : 1)]; }); };
    const behind = tufts.filter(t => t.z < -.12), front = tufts.filter(t => t.z >= -.12), shade = wood.map(h => mix(h, mix(leaves[0], LINE.bark, .5), .38));
    const tuftOf = (t, back) => {
      // 日なたの房は暖かく、日陰の房は青く寄せる
      const base = leaves.map(h => t.light > 0 ? mix(h, '#ffe26a', min(.13, t.light * .13)) : mix(h, '#27508a', min(.17, -t.light * .2)));
      const cols = back ? base.map(h => mix(h, base[1], .3)) : base, q = rng(T.seed * 17 + t.n, 8);
      A.core(c, { ...t, y: -t.y }, back ? leaves[0] : mix(leaves[0], leaves[1], clamp(.35 + t.light * .5, 0, 1)), q);
      A.paintLeaves(c, back ? t.leaves.map(f => ({ ...f, v: min(3.1, f.v - .75) })) : t.leaves, t.warm > .3 ? cols.map(h => mix(h, cols[5], .05 * t.warm)) : cols, lod);
    };
    behind.forEach(t => tuftOf(t, true));
    const all = limbs.map(l => ({ l, q: curve(l, .9) })), thick = all.filter(e => e.l.r > 1.35 || e.l.root).sort((a, b) => a.l.z - b.l.z);
    const root = all.find(e => e.l.root);
    // 線は先にまとめて引き、面で内側を隠す。枝の継ぎ目に線が残らない
    const foot = flare(G, root.q, rng(T.seed, 9));
    thick.forEach(e => e.l.root ? clip(c, foot.over, () => stroke(c, limbPath(e.q), line, lw * 2)) : stroke(c, limbPath(e.q), line, lw * 2 * clamp(e.q[0][2] / 5, .55, 1)));
    stroke(c, foot.path, line, lw * 2);
    thick.filter(e => !e.l.root).forEach(e => bark(c, e.q, e.l.z < -.15 ? shade.map(h => mix(h, shade[0], .4)) : shade, rng(T.seed * 3 + e.l.line[1].i, 7), { lod }));
    // 幹の下端は、根もとの輪郭の内側だけに描く
    clip(c, foot.over, () => trunkDetail(c, G, root.q, bark(c, root.q, wood, rng(T.seed, 11), { lod, deep: 1.15 }), wood, leaves, R, lod));
    paintFoot(c, foot, wood, rng(T.seed, 13), lod);
    front.forEach(t => tuftOf(t));
    // 根もとの草と落ち葉
    if (o.grass !== false) {
      const q = rng(T.seed, 12), blades = PALETTE.green.slice(1, 5).map(h => o.far ? mix(h, o.haze || '#a9c9cf', o.far) : h);
      for (let i = 0; i < 7; i++) A.tuft(c, (q() + q() - 1) * T.trunk * 3.4, 3.5 + q() * 4, q.in(7, 14), blades, q, 6);
      if (lod && o.season === 'autumn') for (let i = 0; i < 26; i++) { c.fillStyle = leaves[2 + floor(q() * 4)]; c.beginPath(); A.leaf(c, q.pm(T.w * .42), 3 + q.pm(7), q.pm(.7) + (q() < .5 ? PI : 0), q.in(5, 8.5), .3); c.fill(); }
    }
  }

  /* 根もと：幹の左右の縁から根の先へ、ひと続きの輪郭でつなぐ。
     先と先の間はくぼませ、根ごとに明るい背と暗い谷を入れる。 */
  function flare(G, q, R) {
    const { T } = G, w = T.trunk, { L, R: Q } = sides(q), k = min(q.length - 2, max(2, Math.round(w * 2.5 / 8.5)));
    const a = L[k], b = Q[k], n = 3 + floor(R() * 2.2), tips = [];
    const wide = w * R.in(2.5, 3.2);
    for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1 + (i && i < n - 1 ? R.pm(.16) : 0); tips.push([u * wide * (i === 0 || i === n - 1 ? R.in(.86, 1.1) : 1), 1.5 + (1 - abs(u)) * 5 + R.pm(1), u]); }
    const path = pathOf(p => {
      p.moveTo(a[0], a[1]);
      p.bezierCurveTo(a[0] - w * .12, a[1] * .45, tips[0][0] * .62, tips[0][1] - w * .5, tips[0][0], tips[0][1]);
      for (let i = 1; i < n; i++) {
        const s = tips[i - 1], e = tips[i], m = (s[0] + e[0]) / 2, y = min(s[1], e[1]) - w * (.24 + .16 * abs(m) / wide);
        p.quadraticCurveTo(lerp(s[0], m, .5), y + 1.5, m, y); p.quadraticCurveTo(lerp(m, e[0], .6), y + .5, e[0], e[1]);
      }
      const t = tips[n - 1];
      p.bezierCurveTo(t[0] * .62, t[1] - w * .5, b[0] + w * .12, b[1] * .45, b[0], b[1]); p.closePath();
    });
    // 根もとの輪郭と、それより上の範囲。向きをそろえて、つなぎ目に穴を作らない
    const over = pathOf(p => { p.moveTo(-900, -900); p.lineTo(-900, a[1] + .6); p.lineTo(a[0], a[1] + .6); p.lineTo(b[0], b[1] + .6); p.lineTo(900, b[1] + .6); p.lineTo(900, -900); p.closePath(); p.addPath(path); });
    return { path, over, tips, w, wide, a, b, y: (a[1] + b[1]) / 2, x: (a[0] + b[0]) / 2 };
  }
  function paintFoot(c, F, wood, R, lod) {
    const { w, tips, a, b, y, x, wide } = F, s = (b[0] - a[0]) / 2;
    clip(c, F.path, () => {
      // 上端は幹の色へ溶け込ませる
      const g = (h, k = .55) => { const v = c.createLinearGradient(0, y, 0, y * .3); v.addColorStop(0, alpha(h, 0)); v.addColorStop(k, h); return v; };
      c.fillStyle = g(wood[2]); c.fillRect(-wide * 1.3, y, wide * 2.6, -y + 14);
      const lay = (h, f) => { c.fillStyle = g(h, .4); c.beginPath(); f(); c.fill(); };
      lay(wood[3], () => { c.moveTo(a[0] - 2, y); c.lineTo(x - s * .45, y); c.quadraticCurveTo(x - s * .7, y * .35, x - s * 1.3, -w * .1); c.lineTo(-wide * 1.4, 12); c.closePath(); });
      if (lod) lay(wood[4], () => { c.moveTo(a[0] - 2, y); c.lineTo(x - s * .76, y); c.quadraticCurveTo(x - s * 1.05, y * .36, -wide * .74, -w * .16); c.lineTo(-wide * 1.4, 2); c.closePath(); });
      lay(wood[1], () => { c.moveTo(x + s * .14, y); c.quadraticCurveTo(x + s * .25, y * .4, x + s * .72, 14); c.lineTo(wide * 1.5, 14); c.lineTo(b[0] + 4, y); c.closePath(); });
      lay(wood[0], () => { c.moveTo(x + s * .62, y); c.quadraticCurveTo(x + s * .9, y * .34, wide * .72, 0); c.lineTo(wide * 1.3, 16); c.lineTo(wide * 1.5, -w * .5); c.lineTo(b[0] + 4, y); c.closePath(); });
      // 根の間の谷と、背の照り
      for (let i = 1; i < tips.length; i++) {
        const m = (tips[i - 1][0] + tips[i][0]) / 2, y0 = -w * R.in(.9, 1.7);
        c.fillStyle = wood[0]; c.globalAlpha *= .8; c.beginPath(); c.moveTo(lerp(m, x, .72), y0); c.quadraticCurveTo(lerp(m, x, .25) - w * .12, y0 * .4, m - w * .3, 6); c.lineTo(m + w * .26, 6); c.quadraticCurveTo(lerp(m, x, .25) + w * .1, y0 * .4, lerp(m, x, .72), y0); c.fill(); c.globalAlpha /= .8;
      }
      if (!lod) return;
      c.fillStyle = alpha(wood[0], .75); c.beginPath();
      for (let i = 0; i < 26; i++) { const t = R.pick(tips), k = R.in(.1, .85), px = lerp(x + t[2] * s * .7, t[0], k * k) + R.pm(w * .16), py = lerp(y * .8, t[1], k); sliver(c, px, py, px + t[2] * w * R.in(.1, .5), py + w * R.in(.25, .5), R.in(.4, 1.2), t[2] * 2); }
      c.fill();
      if (lod > 1) { c.fillStyle = alpha(wood[5], .55); c.beginPath(); for (const t of tips) if (t[2] < .5) sliver(c, lerp(x + t[2] * s * .8, t[0], .22) - 1, y * .42, t[0] * .9, t[1] - w * .2, 1, t[2] * w * .32); c.fill(); }
      // 苔は谷と日陰の根から広がる
      const m = R.sign(), moss = (h, n, sz, up) => { c.fillStyle = h; c.beginPath(); for (let i = 0; i < n; i++) { const u = R(), px = m * lerp(w * .1, wide * .8, u) + R.pm(w * .4), py = -R() * R() * w * 1.7 * (1 - u * .8) - up; c.moveTo(px, py); c.ellipse(px, py, sz * R.in(.7, 1.5), sz * R.in(.5, .9), 0, 0, TAU); } c.fill(); };
      moss(PALETTE.moss[0], 34, 2.6, 0); moss(PALETTE.moss[1], 40, 1.9, .8); moss(PALETTE.moss[2], 34, 1.3, 1.6); if (lod > 1) moss(PALETTE.moss[3], 22, .8, 2.4);
      const e = c.createLinearGradient(0, -w * .5, 0, 5); e.addColorStop(0, alpha(wood[0], 0)); e.addColorStop(1, alpha(wood[0], .6)); c.fillStyle = e; c.fillRect(-wide * 1.3, -w * .5, wide * 2.6, w);
    });
  }

  function trunkDetail(c, G, q, B, wood, leaves, R, lod) {
    const { T } = G;
    clip(c, B.body, () => {
      // 樹冠が幹に落とす影。葉の形に沿ってぎざぎざにする
      const y0 = -G.base * .98, l = G.base * .3, g = c.createLinearGradient(0, y0 - 20, 0, y0 + l);
      g.addColorStop(0, alpha(wood[0], .85)); g.addColorStop(.6, alpha(wood[0], .5)); g.addColorStop(1, alpha(wood[0], 0));
      c.fillStyle = g; c.beginPath(); c.rect(-400, y0 - 200, 800, 200 + l);
      c.fill();
      if (!lod) return;
      c.fillStyle = alpha(wood[0], .5); c.beginPath();
      for (let i = 0; i < 16; i++) A.leaf(c, B.at(G.base * .8 / B.len, R.pm(1))[0] + R.pm(3), y0 + l * R.in(.2, .8), PI * .5 + R.pm(.7), R.in(6, 12), .4);
      c.fill();
      // 枝の落ちた跡
      if (R() < .75 && T.trunk > 9) {
        const [x, y, r] = B.at(R.in(.12, .26) * G.base / B.len * 2, R.pm(.35)), k = r * R.in(.24, .36);
        c.save(); c.translate(x, y); c.rotate(R.pm(.3));
        c.fillStyle = wood[1]; c.beginPath(); c.ellipse(0, 0, k * .9, k * 1.35, 0, 0, TAU); c.fill();
        c.fillStyle = wood[3]; c.beginPath(); c.ellipse(-k * .1, -k * .1, k * .66, k * 1.05, 0, 0, TAU); c.fill();
        c.fillStyle = wood[0]; c.beginPath(); c.ellipse(k * .08, k * .1, k * .42, k * .78, 0, 0, TAU); c.fill();
        c.restore();
      }
    });
  }

  A.bark = bark;
  A.kinds.tree = {
    id: 'tree', name: '広葉樹', size: [270, 312], states: { normal: '通常' }, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    shape, draw, traits, FORMS, box: G => G.box
  };
})(ObjectArt);
