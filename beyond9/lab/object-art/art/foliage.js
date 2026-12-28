/* 葉の房・花・しげみ。
   葉は1枚ずつ形と位置を決め、明るさの段ごとにまとめて塗る。暗い葉から先に置くので、
   明るい葉の輪郭がそのまま房の形になる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, tone, recolor, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs } = Math;

  // 葉1枚：根もと(x,y)から向き a へ長さ l。両側のふくらみで先をとがらせる
  function leaf(c, x, y, a, l, w = .34) {
    const ca = cos(a), sa = sin(a), tx = x + ca * l, ty = y + sa * l;
    const mx = x + ca * l * .42, my = y + sa * l * .42, nx = -sa * l * w, ny = ca * l * w;
    c.moveTo(x, y);
    c.quadraticCurveTo(mx + nx, my + ny, tx, ty);
    c.quadraticCurveTo(mx - nx, my - ny, x, y);
  }

  /* 房を1つ作る。k＝{x,y,z,r,light,size,n}。light は樹冠全体から見た明るさ。
     戻り値の葉は {x,y,a,l,v,edge}。v は 0(暗)〜5(明) */
  function cluster(R, k) {
    const out = [], { r, size } = k, squash = k.squash || .82;
    const phase = R() * TAU, bumps = 3 + floor(R() * 3), amp = .1 + R() * .1;
    const reach = a => 1 + amp * sin(a * bumps + phase) + amp * .6 * sin(a * (bumps + 2) - phase);
    const put = (a, d, edge) => {
      const lx = cos(a) * d * reach(a), ly = sin(a) * d * squash * reach(a);
      const nz = sqrt(max(0, 1 - min(1, d * d)));
      // 左上からの光。房の中の丸みと、樹冠全体の丸みを足し合わせる
      const local = -lx * .62 - ly * .95 + nz * .22;
      const v = 2.12 + k.light * 1.5 + local * 1.85 + R.pm(.45);
      // 縁の葉は外へ開き、内側の葉は左右へ流れて先が下がる
      const dir = edge ? atan2(ly * .8 + .2 + R.pm(.35), lx + R.pm(.45)) : atan2(ly * .7 + .42 + R.pm(.55), lx * 1.1 + R.pm(.9));
      const l = size * (edge ? R.in(.9, 1.35) : R.in(.78, 1.2)), back = edge ? .25 : .5;
      out.push({ x: k.x + lx * r - cos(dir) * l * back, y: k.y + ly * r - sin(dir) * l * back, a: dir, l, v, edge });
    };
    const rim = floor(k.n * .36), inner = k.n - rim;
    for (let i = 0; i < rim; i++) put((i + R.pm(.45)) / rim * TAU, R.in(.72, .98), 1);
    for (let i = 0; i < inner; i++) put(R() * TAU, sqrt(R()) * .84, 0);
    return out;
  }
  // 房の芯。葉のすき間から向こうが見えすぎないようにする暗い面
  function core(c, k, cols, R) {
    const n = 11, q = [], f = R() * TAU;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, d = k.r * (.66 + .12 * sin(a * 3 + f) + R.pm(.06));
      q.push([k.x + cos(a) * d, k.y + sin(a) * d * (k.squash || .82) + k.r * .05]);
    }
    fill(c, pathOf(p => A.smooth(p, q)), cols);
  }

  /* 葉の並びを塗る。cols は暗い順の6色。
     lod 2＝すべて／1＝細い照りと葉脈を省く／0＝明るさの段を減らし、縁の葉は残す */
  function paintLeaves(c, list, cols, lod, wide) {
    const bins = [[], [], [], [], [], []];
    for (const f of list) {
      let v = clamp(floor(f.v), 0, 5);
      if (lod === 0) { v = v >= 4 ? 4 : v >= 2 ? 3 - (v === 2) : 1; if (!f.edge && f.skip) continue; }
      bins[v].push(f);
    }
    bins.forEach((b, v) => {
      if (!b.length) return;
      c.fillStyle = cols[v]; c.beginPath();
      for (const f of b) leaf(c, f.x, f.y, f.a, f.l * (lod === 0 && !f.edge ? 1.25 : 1), wide || .34);
      c.fill();
    });
    if (lod < 2) return;
    // 光を受ける葉だけに、短い葉脈の照りと下側の影
    c.lineCap = 'round'; c.lineWidth = .5; c.strokeStyle = mix(cols[5], '#ffffff', .35); c.globalAlpha *= .6; c.beginPath();
    for (const f of list) if (f.v >= 4.35 && f.mark) { c.moveTo(f.x + cos(f.a) * f.l * .2, f.y + sin(f.a) * f.l * .2); c.lineTo(f.x + cos(f.a) * f.l * .78, f.y + sin(f.a) * f.l * .78); }
    c.stroke(); c.globalAlpha /= .6;
  }

  // ---- 花 ----
  const BLOOM = {
    white: ['#fffdf6', '#e6dcea', '#f6b94a'], pink: ['#ffc2d2', '#ee86a8', '#ffe08a'],
    rose:  ['#ff9db8', '#d65f8c', '#ffe59a'], sky: ['#cfe0ff', '#93a8e6', '#ffe59a'], stone: ['#d9d4da', '#a39db0', '#8b8599']
  };
  // 5弁の花。tilt で横を向ける。花びらの根もとを濃く、芯は小さな黄色
  function flower(c, x, y, r, col, rot = 0, tilt = 1, lod = 2, ink = LINE.leaf) {
    const [a, b, d] = BLOOM[col];
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, tilt);
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const t = i * TAU / 5, q = t + .62, e = t - .62;
      c.moveTo(0, 0);
      c.bezierCurveTo(cos(e) * r * 1.02, sin(e) * r * 1.02, cos(t - .2) * r * 1.2, sin(t - .2) * r * 1.2, cos(t) * r * 1.0, sin(t) * r * 1.0);
      c.bezierCurveTo(cos(t + .2) * r * 1.2, sin(t + .2) * r * 1.2, cos(q) * r * 1.02, sin(q) * r * 1.02, 0, 0);
    }
    if (lod) { c.strokeStyle = alpha(ink, .55); c.lineWidth = max(.5, r * .13); c.lineJoin = 'round'; c.stroke(); }
    c.fillStyle = a; c.fill();
    if (lod) {
      c.fillStyle = b; c.globalAlpha *= .72; c.beginPath();
      for (let i = 0; i < 5; i++) { const t = i * TAU / 5; sliver(c, 0, 0, cos(t) * r * .66, sin(t) * r * .66, r * .2); }
      c.fill(); c.globalAlpha /= .72;
    }
    c.fillStyle = d; c.beginPath(); c.arc(0, 0, r * .27, 0, TAU); c.fill();
    if (lod > 1) { c.fillStyle = '#fffbe6'; c.beginPath(); c.arc(-r * .08, -r * .1, r * .1, 0, TAU); c.fill(); }
    c.restore();
  }
  // 咲いていく途中の大きさ。u＝その花の順番(0〜1)、grow＝全体の進み(0〜1)
  const pop = (grow, u) => { if (grow === undefined || grow >= 1) return 1; const k = clamp((grow * 1.7 - u * 1.25) / .42, 0, 1); return k <= 0 ? 0 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };
  // つぼみ
  function bud(c, x, y, r, col, a) {
    const [f, g] = BLOOM[col];
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = g; c.beginPath(); leaf(c, 0, 0, 0, r * 1.7, .5); c.fill();
    c.fillStyle = f; c.beginPath(); leaf(c, r * .1, -r * .1, -.08, r * 1.35, .3); c.fill();
    c.restore();
  }
  // 地面の草の株。向きのある細い葉
  function tuft(c, x, y, h, cols, R, n = 7, spread = 1) {
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * 2 - 1, l = h * R.in(.55, 1.05) * (1 - abs(u) * .25), bx = x + u * h * .3 * spread, tx = bx + u * h * .55 * spread + R.pm(h * .12), w = h * .055 + .35;
      c.fillStyle = cols[min(cols.length - 1, floor(R() * cols.length))];
      c.beginPath(); c.moveTo(bx - w, y); c.quadraticCurveTo(lerp(bx, tx, .3) - w * .6, y - l * .62, tx, y - l); c.quadraticCurveTo(lerp(bx, tx, .3) + w * 1.1, y - l * .5, bx + w, y); c.fill();
    }
  }

  Object.assign(A, { pop, leaf, cluster, core, paintLeaves, flower, bud, tuft, BLOOM });
})(ObjectArt);
