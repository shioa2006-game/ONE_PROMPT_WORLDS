/* 環境オブジェクトの共通部品：決まった乱数、形の計算、材質の色、木の皮。
   座標は本編と同じ。足もとの中央が (0,0)、上が負の y、光は左上から。 */
window.ObjectArt = (() => {
  'use strict';
  const H = window.HV, P = H.pen, TAU = Math.PI * 2;
  const { sin, cos, PI, abs, max, min, hypot, sqrt, floor, atan2 } = Math;
  const clamp = H.clamp, lerp = H.lerp;

  // ---- 乱数：同じ番号と用途からは、いつも同じ列が出る ----
  function rng(seed, use = 0) {
    let a = (Math.imul(Math.round(seed * 16) + 7, 0x9E3779B1) ^ Math.imul(use + 11, 0x85EBCA6B)) >>> 0;
    const r = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.in = (a, b) => a + (b - a) * r();
    r.pm = v => (r() * 2 - 1) * v;
    r.pick = list => list[floor(r() * list.length)];
    r.sign = () => (r() < .5 ? -1 : 1);
    return r;
  }
  // 1次元のなめらかな揺らぎ
  function wave1(R, n) {
    const q = Array.from({ length: n + 3 }, () => R() * 2 - 1);
    return u => {
      const x = clamp(u, 0, 1) * n, i = floor(x), f = x - i, k = f * f * (3 - 2 * f);
      return lerp(q[i], q[i + 1], k);
    };
  }

  // ---- 色 ----
  const hexes = new Map();
  const rgb = h => {
    let v = hexes.get(h);
    if (!v) hexes.set(h, v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    return v;
  };
  const mix = P.mix, alpha = P.a;
  // 色を暗い順に並べた帯。値 0〜n-1 の間は混ぜる
  const ramp = (cols, v) => {
    const x = clamp(v, 0, cols.length - 1), i = min(cols.length - 2, floor(x));
    return x === i ? cols[i] : mix(cols[i], cols[i + 1], x - i);
  };
  const lum = h => { const [r, g, b] = rgb(h); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
  // 明るさを残したまま、別の材質の色へ置き換える
  const recolor = (cols, to) => cols.map(h => ramp(to, lum(h) * 1.18 * (to.length - 1)));

  /* 役割：対象＝魔法をかけられる物／背景＝飾り。
     背景は線を持たず、明暗の幅を狭めて、場面の空気の色へ寄せる。 */
  const HAZE = '#7f8d86';
  const tone = (cols, role, haze = HAZE, k = .34) => role === 'scenery'
    ? cols.map(h => mix(h, haze, k)) : cols;

  // ---- 材質の色（暗い順） ----
  const PALETTE = {
    rock:  ['#352f4a', '#534d6b', '#77718d', '#9d97ab', '#c2bbc3', '#e6ddd6'],
    pebble:['#3b3c52', '#596076', '#7f8898', '#a5abb3', '#c8c9c8', '#ebe6dc'],
    hot:   ['#3a1626', '#6b1f2b', '#a52f28', '#db5426', '#ff8f3a', '#ffd487'],
    moss:  ['#2f4d3c', '#456b3f', '#6b8f45', '#9ab455', '#c9d474'],
    green: ['#123b45', '#1b5650', '#2c7650', '#549a4e', '#8dc156', '#d0e67f'],
    autumn:['#4a213d', '#7c2f3f', '#b04634', '#d96a31', '#f29a3f', '#ffd270'],
    bark:  ['#33212f', '#533439', '#7a4e42', '#a06d4d', '#c8925f', '#eec184'],
    wood:  ['#6b4236', '#9a6644', '#c89058', '#e5b878', '#f6d79d'],
    char:  ['#17121c', '#241c27', '#362b35', '#4f434b', '#756a6e', '#a59c9b'],
    carved:['#3c3850', '#5a566f', '#7f7b91', '#a5a1b0', '#c9c4cb', '#ece6e2']
  };
  // 線の色は材質ごと。黒一色にはしない
  const LINE = { rock: '#2f2942', pebble: '#30304a', leaf: '#17363c', bark: '#33202c', wood: '#5a3230', char: '#120d18' };

  // ---- 形 ----
  // 点列をなめらかな閉じた線にする（Path2D か描画面のどちらにも書ける）
  function smooth(c, q, open) {
    const n = q.length, g = i => open ? q[clamp(i, 0, n - 1)] : q[(i + n) % n];
    c.moveTo(q[0][0], q[0][1]);
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
    if (!open) c.closePath();
  }
  const poly = (c, q) => { q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const pathOf = f => { const p = new Path2D(); f(p); return p; };
  const fill = (c, p, col) => { c.fillStyle = col; c.fill(p); };
  const stroke = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); };
  const clip = (c, p, f) => { c.save(); c.clip(p); f(); c.restore(); };
  // とがった筆あと：a から b へ、中ほどだけ太い
  function sliver(c, ax, ay, bx, by, w, bend = 0) {
    const dx = bx - ax, dy = by - ay, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (ax + bx) / 2 + nx * bend, my = (ay + by) / 2 + ny * bend;
    c.moveTo(ax, ay);
    c.quadraticCurveTo(mx + nx * w, my + ny * w, bx, by);
    c.quadraticCurveTo(mx - nx * w, my - ny * w, ax, ay);
  }
  // 点の列 [x,y,r] に沿った左右の縁
  function sides(q) {
    const L = [], R = [], n = q.length;
    for (let i = 0; i < n; i++) {
      const a = q[max(0, i - 1)], b = q[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l; // 進む向きの左手
      L.push([q[i][0] + nx * q[i][2], q[i][1] + ny * q[i][2], nx, ny]);
      R.push([q[i][0] - nx * q[i][2], q[i][1] - ny * q[i][2], -nx, -ny]);
    }
    return { L, R };
  }
  // いまの点から、点列をなめらかにたどる
  function along(c, q) {
    const n = q.length, g = i => q[clamp(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i++) {
      const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
  }
  // 左右の縁の間を埋めた形。u0,u1 は幅の中の範囲（-1＝左の縁、1＝右の縁）
  function limbPath(q, u0 = -1, u1 = 1, jag) {
    const { L } = sides(q), at = (i, u) => [q[i][0] - L[i][2] * q[i][2] * u, q[i][1] - L[i][3] * q[i][2] * u];
    const a = q.map((_, i) => at(i, u0)), b = q.map((_, i) => at(i, jag ? jag(i / (q.length - 1), u1) : u1)).reverse();
    return pathOf(p => { p.moveTo(a[0][0], a[0][1]); along(p, a); p.lineTo(b[0][0], b[0][1]); along(p, b); p.closePath(); });
  }

  return {
    H, P, TAU, rng, wave1, clamp, lerp, rgb, mix, alpha, ramp, lum, recolor, tone, HAZE, PALETTE, LINE,
    smooth, along, poly, pathOf, fill, stroke, clip, sliver, sides, limbPath, kinds: {}
  };
})();
