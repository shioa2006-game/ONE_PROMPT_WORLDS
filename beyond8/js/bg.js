/* 谷の絵巻。遠景と足元を別々の紙に描き、間にボータムを置く。
   地形と木立は場面ごとに一度だけ描く。風を受ける枝先と花は wind で重ねる。 */
(function (root) {
  'use strict';
  const { TAU, rng, hex, mix, css, grainPat, E, blob } = root.Art;
  const W = 1280, H = 720;
  const { sin, cos, max, min, abs, floor, pow } = Math;
  // 顔の下は緩く下げて、視線を落とした時も微笑みが見える位置に
  const crest = x => 420 - 14 * sin((x - 180) / 260) - 9 * sin(x / 97) - 34 * ((x - 640) / 640) ** 2;
  const ridge = x => crest(x) + 18 * Math.exp(-(((x - 640) / 152) ** 2));
  const coverRidge = x => crest(x) + 19 * Math.exp(-(((x - 883) / 136) ** 2));
  const colors = s => s.split(' ').map(k => '#' + k);
  const tint = (a, b, t) => '#' + mix(hex(a), hex(b), t).map(q => Math.round(q).toString(16).padStart(2, '0')).join('');
  const tone = (col, a) => css(hex(col), a);
  const day = {
    sky: colors('60b8c7 a3deda ffe9b1 fff1bc'),
    mist: '#ffe9b5', light: '#fff5c8',
    far: colors('a3c5c2 76a9ae 599695 407977'),
    field: colors('c5d96a 8ebd65 578d55 345e4c'),
    path: colors('f8df99 e6bc79 b28d67'),
    leaves: colors('244b43 38684b 628c46 98ba51 d0d969'),
    flowers: colors('fff4cd f69a75 ffc433 e57152'),
    sun: [1060, 168], seed: 23,
  };
  const dusk = {
    sky: colors('62619a da8096 ffb077 fff1ac'),
    mist: '#ffce90', light: '#ffdf8f',
    far: colors('d18c8c ab758a 81647b 564b65'),
    field: colors('f6b861 b27a52 735558 4a4558'),
    path: colors('ffd591 e39c6c a26561'),
    leaves: colors('302e4b 523e57 805261 b57554 f0a04c'),
    flowers: colors('ffce95 f5756c ffb13f dd636a'),
    sun: [206, 218], seed: 93, evening: true,
  };
  const stars = {
    sky: colors('142246 344a87 966e9a ffc18a'),
    mist: '#eb9c92', light: '#f8ca98',
    far: colors('846f9e 595987 434671 2e355c'),
    field: colors('8c8198 555978 32405f 282f53'),
    path: colors('bc9c97 8c7e94 5e5575'),
    leaves: colors('191e3c 282c50 3a456b 545d86 967fa4'),
    flowers: colors('c7c8ed e68590 ffad5a b799df'),
    sun: [206, 314], seed: 93, evening: true, dark: true,
  };
  const night = {
    sky: colors('0c1b3b 1a4275 347d96 7ad0c5'),
    mist: '#5bcae3', light: '#87ebe4',
    far: colors('285981 275878 1b4366 132e54'),
    field: colors('3a8090 255574 1b3559 112141'),
    path: colors('6c92a7 486384 303e61'),
    leaves: colors('0c1735 121f43 193759 236277 37998a'),
    flowers: colors('74e5d3 8caeff b2e9ff c293ce'),
    sun: [258, 126], seed: 43, dark: true, wood: true,
  };
  const T = {
    title: { ...day, sky: colors('8ececb c3e7d6 fdefc3 fdf3bf'), sun: [296, 180], seed: 11, cover: true },
    morning: day,
    meadow: { ...day, sky: colors('59acce 94d9e2 e9f2c0 f7efb2'), seed: 133, mill: true },
    hill: { ...day, sky: colors('65b9cc bce4db fce1a9 ffb081'), sun: [912, 240], seed: 53, falls: true,
      field: colors('e3d865 a5b94f 698949 415f44'), flowers: colors('ffe568 fe9772 ee6654 fff5ca') },
    dusk, stars, night,
  };

  // 小さな筆と光のにじみ
  function dab(c, col, x, y, w, h, a) {
    c.fillStyle = col;
    E(c, x, y, w, h, a); c.fill();
  }
  function stroke(c, col, w, x, y, a, b, u, v) {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(x, y);
    if (u === undefined) c.lineTo(a, b); else c.quadraticCurveTo(a, b, u, v);
    c.stroke();
  }
  function fill(c, col, ...pts) {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fill();
  }
  function wash(c, y, end, cols) {
    const g = c.createLinearGradient(0, y, 0, end);
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  function glow(c, x, y, w, h, col, a) {
    c.save(); c.translate(x, y); c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, tone(col, a)); g.addColorStop(.45, tone(col, .48 * a)); g.addColorStop(1, tone(col, 0));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  function grain(c, amount) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = amount; c.fillStyle = grainPat(c); c.fillRect(0, 0, W, H);
    c.restore();
  }
  function under(c, top, col, step = 5) {
    c.beginPath(); c.moveTo(-step, H);
    for (let x = -step; x <= W + step; x += step) c.lineTo(x, top(x));
    c.lineTo(W + step, H); c.closePath(); c.fillStyle = col; c.fill();
  }
  function sky(c, th, R) {
    const [x, y] = th.sun;
    c.fillStyle = wash(c, 0, 343, th.sky); c.fillRect(0, 0, W, H);
    glow(c, x, y, th.cover ? 660 : 500, 330, th.light, th.wood ? .17 : .57);
    // 絹雲は、指せる雲よりずっと薄く長く描く
    for (let k = 0; k < (th.wood ? 4 : 18); k++) {
      const sx = R() * 1450, sy = 26 + R() * 216, len = 38 + R() * 198;
      c.save(); c.translate(sx, sy); c.rotate(-.13 + R() * .12);
      const col = tone(th.light, th.dark ? .03 : .083);
      for (let i = 0; i < 13; i++) {
        const d = R() * 2 - 1;
        dab(c, col, d * len, (R() - .5) * 9, len * (.18 + R() * .63), 1 + (1 - abs(d)) * R() * 16);
      }
      c.restore();
    }
    if (th.evening && !th.dark) {
      glow(c, x, y, 156, 156, '#ffe894', .93);
      dab(c, '#fff6c7', x, y, 38, 38);
      for (let i = 0; i < 10; i++) dab(c, '#ffc17370', x + (R() - .5) * 164, y + 8 + R() * 31, 70 * R(), R() * 2);
    }
    if (th.cover) glow(c, 265, 162, 537, 311, '#fffae0', .92);
  }

  // 山の稜線を墨の濃さの異なる三枚の紙で重ね、谷間に薄く霞を置く
  function mountains(c, th, R) {
    const peaks = th.cover ? [[31,230],[405,296],[584,200],[872,263],[1182,146]]
      : th.mill ? [[0,234],[286,205],[457,262],[718,176],[943,254],[1257,184]]
      : th.falls ? [[12,174],[154,243],[414,197],[698,280],[948,225],[1120,179],[1316,247]]
      : [[18,188],[168,229],[333,176],[530,269],[795,230],[978,157],[1158,221],[1302,182]];
    const pts = [];
    for (let i = 0; i < peaks.length; i++) {
      const [x, y] = peaks[i], [nx, ny] = peaks[i + 1] || [W + 187, y + 20];
      const valley = max(y, ny) + 20 + R() * 21;
      const k = (valley - y) / (2 * valley - y - ny);
      const add = (u, v) => pts.push([x + u * (nx - x), v]);
      // 高い峰からは長い斜面、低い峰からは短い斜面を下ろす
      add(0, y); add(k * .28, y + .34 * (valley - y)); add(k * .4, y + .29 * (valley - y));
      add(k * .65, y + .76 * (valley - y)); add(k * .78, y + .71 * (valley - y));
      add(k, valley); add(k + (1 - k) * .37, ny + .56 * (valley - ny));
      add(k + (1 - k) * .58, ny + .63 * (valley - ny));
    }
    c.save();
    blob(c, [[-80,350], ...pts, [1470,370], [1270,606], [14,616]]);
    c.fillStyle = wash(c, 170, 353, [th.far[0], tint(th.far[0], th.mist, .7)]); c.fill(); c.clip();
    for (const [x, y] of peaks) {
      const dir = th.sun[0] > x ? 1 : -1;
      fill(c, tone(th.light, .28), x, y - 4, x - dir * 25, y + 50, x + dir * 7, y + 42,
        x + dir * 29, y + 79, x + dir * 42, y + 74, x + dir * 156, y + 116, x + dir * 99, y - 40);
      fill(c, tone(th.far[2], .13), x, y, x - dir * 27, y + 70, x - dir * 121, y + 123);
      // 残雪
      fill(c, tone(th.light, .43), x - 76, y - 10, x - 42, y + 37, x - 19, y + 20,
        x - 26, y + 45, x + 4, y + 13, x + 33, y + 28, x + 23, y + 16, x + 66, y + 29, x + 59, y - 11);
    }
    c.restore();
    for (let i = 0; i < 16; i++) glow(c, R() * W, 225 + R() * 80, 85 + R() * 183, 4 + R() * 18, th.light, .32);
    for (let i = 1; i <= 2; i++) {
      const base = th.seed * .34 + i;
      const top = x => 255 + i * 41 + 24 * sin(x / 133 + base) + 17 * cos(x / 73 + base) +
        6 * sin(x / 27) - 54 * ((x - 640) / 640) ** 2 + 2 * cos(x / 4);
      const col = th.far[i];
      under(c, top, wash(c, 205 + i * 42, 350 + i * 45, [col, tint(col, th.mist, .57)]));
      for (let j = 0; j < 520; j++) {
        const x = R() * W, y = top(x) + 3, h = 3 + R() * R() * i * 9;
        fill(c, tone(col, .7), x - h * .26, y, x, y - h, x + h * .27, y);
      }
      for (let j = 0; j < 45; j++) {
        const x = R() * W, y = top(x) + R() * 30 + 14;
        dab(c, tone(th.light, .08), x, y, 8 + R() * 22, R() * 3, sin(x / 107) * .37);
      }
      glow(c, i === 1 ? 190 : 976, 310 + i * 35, 461, 58, th.light, .4);
    }
    c.fillStyle = wash(c, 350, 425, [tone(th.mist, 0), tone(th.mist, .58)]); c.fillRect(0, 350, W, 166);
  }

  // 遠くの家は屋根と小さな窓だけ。今いる場所の明かりとは輪郭を分ける
  function cottage(c, th, x, y, w) {
    const roof = th.dark ? '#554566' : tint('#b25443', th.far[1], .39);
    const wall = tint(th.light, th.far[2], th.dark ? .72 : .34);
    c.save(); c.translate(x, y); c.scale(w / 30, w / 30);
    c.fillStyle = roof; c.fillRect(7, -24, 4, 10);
    fill(c, wall, -14, 0, -14, -12, -6, -23, 14, -11, 14, 0);
    fill(c, tone(th.far[3], .42), 1, -11, 14, -11, 14, 0, 1, 0);
    fill(c, roof, -18, -10, -7, -24, 9, -23, 18, -10, 1, -10, -7, -21);
    c.fillStyle = th.dark ? '#ffda81' : th.far[3];
    c.fillRect(-9, -10, 4, 6); c.fillRect(6, -7, 4, 5);
    if (th.dark) glow(c, 5, -7, 18, 15, '#ffb968', .4);
    c.restore();
  }
  function pine(c, x, y, h, col, glint) {
    const w = h * .182;
    stroke(c, col, max(1, h * .045), x, y, x, y - h * .56);
    for (let j = 0; j < 3; j++) {
      const b = y - h * (.13 + j * .24), r = w * (1 - j * .18);
      fill(c, col, x + .04 * w, b - .4 * h, x - r * .58, b - .12 * h, x - r, b, x, b - h * .034, x + r, b - .018 * h);
      if (glint) fill(c, glint, x, b - .4 * h, x + r, b - .018 * h, x - r * .18, b - .16 * h, x + .32 * r, b - .13 * h);
    }
  }
  const hillside = (x, th) => 349 + 23 * sin(x / 101 + th.seed) + 11 * cos(x / 161) + 5 * sin(x / 40);
  function village(c, th, R) {
    const base = x => hillside(x, th);
    const hill = th.dark ? th.far[3] : tint(th.far[2], th.field[0], .4);
    under(c, base, wash(c, 314, 439, [hill, th.far[3]]));
    for (let i = 0; i < 87; i++) {
      const x = R() * W, h = (13 + R() * 54) * (.49 + .5 * cos(x / 87 + .7) ** 2);
      pine(c, x, base(x) + 5, h, tint(th.far[3], hill, R() * .7), tone(th.light, .15));
    }
    for (let i = 0; i < 26; i++) {
      const x = R() * W, y = base(x);
      dab(c, tone(th.mist, .14), x, y + 10, 55, 4, cos(x / 101 + th.seed) * .24);
    }
    const home = th.cover ? [86, 477, 1163] : th.falls ? [327, 993] : [92, 292, 1012, 1170];
    for (const x of [home[1], home[home.length - 1]]) {
      const y = base(x), d = x > 500 ? -1 : 1;
      c.save(); c.translate(x, y); c.scale(d, 1);
      c.fillStyle = tone(th.mist, .36);
      c.beginPath(); c.moveTo(0, 1);
      c.bezierCurveTo(-86, 21, 90, 12, 42, 33);
      c.bezierCurveTo(-5, 55, -105, 47, -135, 99);
      c.lineTo(-102, 99); c.bezierCurveTo(-78, 51, 12, 63, 54, 35);
      c.bezierCurveTo(100, 9, -80, 19, 2, 1); c.fill();
      c.restore();
    }
    for (const center of home) {
      for (let j = 0, end = 1 + floor(R() * 3); j < end; j++) {
        const x = center + j * 26 + R() * 10;
        cottage(c, th, x, base(x) + 1 + R() * 9, 16 + R() * 18);
      }
    }
    if (th.mill) {
      const x = 185, y = base(x);
      fill(c, '#e7cc9f', x - 19, y + 3, x - 10, y - 54, x + 11, y - 54, x + 18, y + 3);
      fill(c, '#b96651', x - 18, y - 48, x - 4, y - 68, x + 16, y - 48);
      c.fillStyle = '#956457'; c.fillRect(x - 6, y - 12, 10, 16);
    }
    if (th.falls) {
      const x = 128, y = base(x), water = wash(c, y, 420, ['#f7f6da', '#80ced0']);
      fill(c, '#568284', x - 104, y + 22, x - 30, y - 5, x + 45, y + 3, x + 83, y + 91, x - 42, y + 107);
      for (let j = 0; j < 22; j++) {
        const d = (j % 2 ? -1 : 1) * (23 + R() * 33);
        const top = y - 5 + R() * 47;
        fill(c, j % 2 ? '#436f74' : '#64978a', x + d - 7, top, x + d + 4, top - 3, x + d + 11, top + 29, x + d, top + 23);
        dab(c, j % 2 ? '#669452' : '#85a659', x + d, top, 8 + R() * 9, 4);
      }
      fill(c, water, x - 14, y, x + 17, y, x + 31, 417, x - 38, 417);
      for (let j = 0; j < 16; j++) {
        const d = R() * 30 - 15;
        stroke(c, '#eff9d3b0', 1 + 2 * R(), x + d, y, x + d * 1.7, y + 17 + R() * 39);
      }
      glow(c, x, y + 50, 86, 42, '#f3fece', .58);
    }
    glow(c, th.sun[0], 265, 328, 206, th.mist, th.dark ? .18 : .41);
    if (th.cover) glow(c, 339, 257, 414, 305, '#fff5cc', .8);
  }

  // 上下の余白にだけ枝を垂らし、空にいる羊や雲のまわりは空けておく
  function spray(c, R, x, y, size, palette, tilt) {
    const [d, m, h] = palette;
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(size, size);
    dab(c, d, 0, 0, 1, .69);
    for (let i = 0; i < 25; i++) {
      const a = R() * TAU, u = cos(a) * R(), v = sin(a) * .58;
      dab(c, i < 15 ? d : m, u, v, .17 + .18 * R(), .17 + .12 * R(), a * .5);
    }
    for (let j = 0; j < 16; j++) {
      const u = R() * 1.88 - .94;
      const y = (R() - .46) * .91;
      dab(c, j < 13 ? m : h, u, y, .06 + R() * .15, .075, R() - .5);
    }
    c.restore();
  }
  function branches(c, th, R, side) {
    const p = th.leaves;
    c.save();
    if (side < 0) { c.translate(W, 0); c.scale(-1, 1); }
    const scale = th.wood ? 1 : th.cover ? (side < 0 ? .8 : .57) : .49;
    c.scale(scale, scale);
    for (let i = 0; i < 8; i++) {
      const x = 16 + i * 39;
      spray(c, R, x, 28 - .36 * x + 36 * R(), 60 + R() * 34, p.slice(1), -.25);
    }
    c.fillStyle = p[0];
    c.beginPath(); c.moveTo(-20, 240);
    c.bezierCurveTo(31, 84, 153, 89, 258, -18);
    c.bezierCurveTo(91, 70, 59, 35, -20, 110); c.fill();
    stroke(c, p[0], 7, 103, 84, 141, 52, 245, 85);
    stroke(c, p[0], 6, 82, 121, 72, 98, 120, -8);
    for (let i = 0; i < 6; i++) {
      const x = 235 - i * 41, y = 32 + R() * 63 - i * 4;
      spray(c, R, x, y, 45 + R() * 35, [p[0], p[1], p[2]], -.26);
      if (!th.wood && i > 3) continue;
      // 細い蔓
      const len = 10 + R() * 66;
      stroke(c, p[1], 2, x, y, x - 10, y + len * .57, x + 2, y + len);
      for (let j = 0; j < 6; j++) {
        const sign = j % 2 ? 1 : -1;
        dab(c, p[R() < .85 ? 1 : 2], x - 3 + sign * 6, y + len * (j / 6) + 6, 4, 10, -.65 * sign);
      }
    }
    c.restore();
  }
  function forest(c, th, R) {
    const p = th.leaves;
    for (let k = 0; k < 3; k++) {
      const color = [th.far[1], th.far[2], p[2]][k];
      for (let i = 0; i < 28; i++) {
        const x = (i + R()) * W / 28, y = 421 - R() * 34;
        if (x > 361 && x < 911) continue;
        if (k === 2 && x > 158 && x < 1126) continue;
        const w = 3 + R() * 11 + k * 5, d = R() * 94 - 47, top = k ? -26 : 63 + R() * 70;
        const col = wash(c, 30, 435, ['#131e42', color, '#204163']);
        const bend = 52 * (R() - .5);
        c.beginPath(); c.moveTo(x - w, y);
        c.quadraticCurveTo(x + d * .5 + bend - .34 * w, (top + y) / 2, x + d - w * .43, top);
        c.lineTo(x + d + w * .52, top);
        c.quadraticCurveTo(x + d * .5 + bend + .52 * w, (top + y) / 2, x + w, y);
        c.fillStyle = col; c.fill();
        for (let j = 0; j < 3; j++) {
          const side = R() < .5 ? 1 : -1, y0 = top + 64 + R() * (230 - top);
          const u = (y - y0) / (y - top);
          const x0 = x + u * d + 2 * u * (1 - u) * bend;
          const x1 = x0 + side * (16 + R() * 48), y1 = y0 - (48 + R() * 79);
          const bx = x0 + 12 * side, by = y0 - 45;
          c.beginPath(); c.moveTo(x0, y0 + 16);
          c.quadraticCurveTo(bx, by, x1, y1);
          c.quadraticCurveTo(bx - .36 * w * side, by, x0, y0 - 4);
          c.fill();
          if (!k) {
            for (let l = 0; l < 9; l++) {
              dab(c, tone(color, .55), x1 + 65 * (R() - .5), y1 + 34 * (R() - .5), 12 + R() * 14, 6 + R() * 12);
            }
          }
        }
      }
      glow(c, 291, 149 + 98 * k, 242, 246, '#6cccca', .22);
      glow(c, 1062, 188 + 63 * k, 246, 199, '#8566bf', .23);
    }
    // 几帳面に並ばない木の根。左右の明るい縁で、奥から差す月の向きが分かる
    for (const d of [1, -1]) {
      c.save();
      if (d < 0) { c.translate(W, 0); c.scale(-1, 1); }
      for (const x of [131, 38]) {
        c.save(); c.translate(x, 0); c.scale(x === 131 ? .53 : 1, 1);
        const g = c.createLinearGradient(-42, 0, 61, 0);
        g.addColorStop(0, p[0]); g.addColorStop(.74, p[1]); g.addColorStop(1, p[3]);
        c.fillStyle = g; c.beginPath(); c.moveTo(-100, 439); c.lineTo(-67, -8); c.lineTo(14, -10);
        c.quadraticCurveTo(18, 89, 145, 82); c.quadraticCurveTo(64, 93, 31, 137);
        c.quadraticCurveTo(40, 264, 53, 301); c.bezierCurveTo(60, 368, 122, 380, 150, 426);
        c.closePath(); c.fill(); c.clip();
        for (let i = 0; i < 36; i++) {
          const y = R() * 422, px = R() * 101 - 62 + y * .063;
          stroke(c, tone(R() > .38 ? p[0] : p[3], .3), 1 + R() * 9, px, y, px - 7, y + 45, px + 13, y + 105);
        }
        c.restore();
      }
      for (let i = 0; i < 9; i++) spray(c, R, i * 42, 400 + 36 * R(), 38 + 45 * R(), p.slice(1), .45);
      c.restore();
    }
    for (const x of [216, 248, 345, 901, 1221]) {
      const w = R() * 78 + 18, y = R() * 65;
      const col = wash(c, 0, 433, ['#6fffff00', '#7eddef24', '#7ffaf300']);
      fill(c, col, x, y, x + w, y, x + w * 1.6 - 186, 430, x - 194, 430);
    }
    // 葉のない高さを残し、月と巨人の輪郭は静かに読ませる
    for (let j = 0; j < 58; j++) {
      const x = R() > .5 ? 1117 + 119 * R() : 70 + 89 * R();
      const y = 175 + 168 * R();
      const side = R() > .5 ? -1 : 1;
      dab(c, tone(p[3], .32), x, y, 12, 4, side * .6);
      dab(c, tone(p[3], .32), x + 15, y + 5, 9, 3, -side * .6);
    }
  }

  // 土の上に出る短い穂と、手前だけ輪郭を見せる草花
  function grass(c, x, y, h, lean, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - .105 * h, y);
    c.quadraticCurveTo(x - .13 * h, y - .68 * h, x + lean, y - h);
    c.quadraticCurveTo(x + .14 * h, y - .55 * h, x + .092 * h, y); c.fill();
  }
  function flower(c, th, x, y, h, col, lean, petals) {
    const p = th.leaves, size = h * .153;
    stroke(c, p[2], max(1.2, h * .052), x, y, x + .5, y - .58 * h, x + lean, y - h);
    dab(c, p[3], x + lean * .23 - .13 * h, y - .42 * h, h * .19, h * .066, .75);
    dab(c, p[2], x + lean * .37 + .13 * h, y - .58 * h, h * .22, h * .08, -.7);
    const cx = x + lean, cy = y - h;
    if (!petals) { dab(c, col, cx, cy, size, size * 1.2, lean / h); return; }
    for (let j = 0; j < 5; j++) {
      const a = j / 5 * TAU + x;
      dab(c, col, cx + cos(a) * size * .74, cy + sin(a) * size * .66, size * .67, size * .54, a);
    }
    dab(c, th.dark ? '#fcf6d2' : '#ffa436', cx, cy, size * .47, size * .46);
  }
  function edge(c, th, R) {
    const p = th.leaves;
    const hilltop = th.cover ? coverRidge : ridge;
    const road = x => 493 + 3 * sin(x / 132) + 1.6 * sin(x / 39);
    const verge = x => road(x) + 24 + sin(x / 74) * 3;
    const upper = x => road(x) - 22 - sin(x / 98) * 3;
    under(c, hilltop, wash(c, 387, 474, [th.field[0], th.field[2], th.field[1]]));
    // 後ろの丘を流れる、色の異なる草の帯
    for (let i = 0; i < 450; i++) {
      const x = R() * W, y = hilltop(x) + 3 + 38 * R();
      dab(c, tone(th.field[floor(R() * 3)], .52), x, y, 3 + R() * 16, 2 + R() * 5, -.21 + .14 * sin(x / 70));
    }
    for (let i = 0; i < 1050; i++) {
      const x = R() * W, y = hilltop(x) + R() ** 2 * 48 + 3;
      grass(c, x, y, 3 + R() * 11, 3 + R() * 4 * sin(x / 17), th.field[floor(R() * 3)]);
    }
    const soil = x => 442 + 9 * sin(x / 112 + th.seed);
    under(c, soil, wash(c, 439, 555, [th.field[1], th.field[0], th.field[2]]));
    for (let i = 0; i < 590; i++) {
      const x = R() * W, y = soil(x) + R() * 37;
      dab(c, tone(th.field[floor(R() * 3)], .52), x, y, 3 + R() * 21, 1 + R() * 4, .15 * cos(x / 112 + th.seed));
    }
    for (let i = 0; i < 183; i++) {
      const x = R() * W, y = soil(x) + 5 + R() * 20;
      dab(c, th.flowers[floor(R() * 4)], x, y, 1 + R() * 2, .8 + R() * 2);
    }
    // 小径の砂粒を寝かせ、通れる中央はむらを抑える
    under(c, upper, wash(c, 470, 522, [th.path[2], th.path[0], th.path[1]]), 8);
    for (let i = 0; i < 430; i++) {
      const x = R() * W, y = upper(x) + 2 + R() * 44;
      dab(c, tone(th.path[floor(R() * 3)], .38), x, y, 1 + R() * 14, 1 + R() * 3, (R() - .5) * .27);
    }
    under(c, verge, wash(c, 513, 575, [th.field[1], th.field[2], th.field[3]]), 8);
    for (let i = 0; i < 310; i++) {
      const top = R() < .5, x = R() * W, y = (top ? upper(x) : verge(x)) + R() * 6 - 3;
      dab(c, th.field[floor(R() * 3)], x, y, 1 + R() * 7, .8 + R() * 2.7);
      grass(c, x, y + 1.5, 2 + R() * 9, 1 + R() * 5, th.field[floor(R() * 3)]);
      dab(c, tone(th.path[2], .7), x + 10, y + (top ? 8 : -8), 2 + R() * 3, .9 + R());
    }
    // 枝越しの光と影。灯りの判定を行う夜道は静かにする
    if (!th.wood) {
      const sun = th.sun[0];
      for (let i = 0; i < 55; i++) {
        const x = R() * W, y = 453 + R() * 90;
        const length = 1 + abs(x - sun) / W;
        dab(c, tone(th.leaves[0], .074), x, y, 23 * length * (1 + R()), R() * 7, (x - sun) / 4230);
      }
      if (!th.dark) glow(c, sun, 453, 323, 122, th.light, .35);
    }
    for (let i = 0; i < 690; i++) {
      const x = R() * W, y = verge(x) + 9 + R() * 52;
      grass(c, x, y, 4 + R() * 22, 5 + sin(x / 44) * 11, p[1 + floor(R() * 4)]);
    }
    for (const side of [1, -1]) {
      c.save();
      if (side < 0) { c.translate(W, 0); c.scale(-1, 1); }
      for (let i = 0; i < 5; i++) {
        const x = 12 + 56 * i;
        spray(c, R, x, 552 + x * .24, 73 + R() * 24, p, .14);
      }
      for (let i = 0; i < 50; i++) {
        const x = R() ** 1.65 * 326, h = (1 - x / 362) * (23 + 96 * R());
        grass(c, x, 569 + R() * 24, h, (R() - .36) * h, p[floor(R() * 4)]);
      }
      c.restore();
    }
    for (let i = 0; i < 97; i++) {
      const x = R() * W, f = (x / 640 - 1) ** 4;
      const h = 7 + R() * 17 + f * R() * 65;
      flower(c, th, x, 540 + R() * 38, h, th.flowers[floor(R() * 4)], h * (R() - .39), h > 20);
    }
  }

  // 縦にも余裕がある表紙と広い机用。手前に向かって花の背丈を伸ばす
  function foot(c, th, R) {
    const p = th.leaves;
    const bank = x => 592 + 9 * sin(x / 89) - 21 * (x / 640 - 1) ** 2;
    under(c, bank, wash(c, 560, 720, [p[1], p[2], p[0]]));
    for (let i = 0; i < 49; i++) {
      const x = R() * W;
      spray(c, R, x, bank(x) + 33 + R() * 89, 25 + R() * 42, p.slice(R() < .55 ? 0 : 1), R() * .31);
    }
    for (let i = 0; i < 620; i++) {
      const x = R() * W, y = bank(x) + 15 + R() * 142;
      const h = min(y - 556, 14 + R() * 53);
      grass(c, x, y, h, (.32 + cos(x / 81)) * h * .85, p[floor(R() * 4)]);
    }
    for (let k = 0; k < 33; k++) {
      const x = R() * W, y = 605 + R() * 155, h = (y - 564) * .44;
      for (let j = 0; j < 4; j++) {
        flower(c, th, x + R() * 66, y + R() * 34, h * (R() + .62), th.flowers[k % 4], h * (.5 - R()), j < 2);
      }
    }
    for (let side = 0; side <= 1; side++) {
      c.save();
      if (side) { c.translate(W, 0); c.scale(-1, 1); }
      for (let i = 0; i < 14; i++) {
        const x = R() * 340, y = 755 - 130 * R() + x * .26, h = 60 + R() * 62;
        const d = .08 + R() * .73;
        dab(c, p[i % 3], x, y, h * .74, h * .23, -d);
        stroke(c, tone(p[4], .24), 3, x - 120, y + 99, x, y, x + .57 * h * cos(d), y - .56 * h * sin(d));
      }
      for (let i = 0; i < 3; i++) {
        flower(c, th, 90 + 87 * i, 778, 114 + 42 * R(), th.flowers[(side + i) % 4], 63 * R() - 22, true);
      }
      c.restore();
    }
    c.fillStyle = wash(c, 563, 725, [tone(p[0], 0), tone(p[0], .23), tone(p[0], .58)]);
    c.fillRect(0, 563, W, 160);
  }

  function paper(s) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * s); cv.height = Math.ceil(H * s);
    const c = cv.getContext('2d');
    c.scale(cv.width / W, cv.height / H); c.lineCap = 'round'; c.lineJoin = 'round';
    return c;
  }
  function paint(name, s = 1) {
    const th = T[name] || day, r = rng(th.seed);
    const bg = paper(s), fg = paper(s);
    sky(bg, th, r);
    if (th.wood) forest(bg, th, r);
    else {
      mountains(bg, th, rng(th.seed + 18));
      village(bg, th, rng(th.seed + 35));
      if (!th.dark && !th.cover) {
        // 林の間からの斜光は人物の奥に留める
        const beams = rng(th.seed + 52);
        for (let j = 0; j < 7; j++) {
          const x = (th.evening ? 0 : 984) + beams() * 284;
          const shift = th.evening ? 204 : -236;
          const w = 6 + beams() * 53;
          const col = wash(bg, 0, 412, [tone(th.light, 0), tone(th.light, .135), tone(th.light, .019)]);
          fill(bg, col, x, 0, x + w, 0, x + w + shift, 412, x + shift, 412);
        }
      }
    }
    if (th.cover || th.wood || th.evening || name === 'morning') branches(bg, th, rng(th.seed + 13), 1);
    if (!th.mill) branches(bg, th, rng(th.seed + 47), -1);
    edge(fg, th, rng(th.seed + 81));
    foot(fg, th, rng(th.seed + 83));
    grain(bg, .18); grain(fg, .18);
    return { back: bg.canvas, front: fg.canvas, ridge: th.cover ? coverRidge : ridge, th };
  }

  function mill(c, t) {
    c.save(); c.translate(185, hillside(185, T.meadow) - 44);
    c.rotate(t * .27);
    for (let i = 0; i < 4; i++) {
      c.rotate(TAU / 4);
      fill(c, '#fff0c2', 0, -14, 0, -50, 11, -49, 7, -16);
      stroke(c, '#8c6252', 2.5, 0, 0, 0, -51);
      for (let j = 0; j < 4; j++) stroke(c, '#be9475', 1, 0, -18 - j * 9, 7 + j, -18 - j * 9);
    }
    dab(c, '#915d4f', 0, 0, 5, 5); c.restore();
  }
  function wind(c, name, t, front) {
    const th = T[name] || day;
    c.save(); c.lineCap = 'round';
    if (!front) {
      // 風の筋。薄い雲は道中の雲と混同しないよう、長くかすれさせる
      if (!th.dark) {
        c.save(); c.globalAlpha = .11;
        for (let j = 0; j < 4; j++) {
          const x = ((t * (5 + j) + 141 + j * 368) % 1700) - 170;
          const y = 54 + ((j * 29) % 77);
          dab(c, th.light, x, y, 133, 2.8, -.06);
          dab(c, th.light, x + 18, y - 4, 96, 5, -.06);
          dab(c, th.light, x + 51, y + 4, 72, 2, -.06);
        }
        c.restore();
      }
      if (th.mill) mill(c, t);
      if (th.falls) {
        for (let j = 0; j < 10; j++) {
          const y = hillside(128, th) + 48 * ((t * .76 + j * .37) % 1);
          const x = 112 + j * 3.5;
          stroke(c, '#f6f8de9a', 2, x, y, x, y + 7);
        }
      }
      // 夕空を渡る小鳥、森に流れる淡い霧
      if (!th.dark && !th.cover) {
        const px = (t * 13 + 230) % 1750 - 160;
        for (let i = 0; i < 5; i++) {
          const x = px - i * 21, y = 140 + 18 * sin(x / 111) - i * 6;
          const h = 4 * sin(t * 6 + i * 31);
          stroke(c, '#443c524d', 1.6, x - 6, y + h, x - 1, y - 1, x, y + 2);
          stroke(c, '#443c524d', 1.6, x + 6, y + h, x + 1, y - 1, x, y + 2);
        }
      }
      if (th.wood) {
        glow(c, 230 + 65 * sin(t * .18), 323, 253, 49, th.light, .16);
        glow(c, 1070 - 80 * sin(t * .14), 355, 218, 35, th.light, .17);
      }
    } else {
      for (let j = 0; j < 26; j++) {
        const x = j * 51 + 12 * cos(j * 32), h = 18 + 12 * cos(j * 3.1) ** 4;
        const lean = 5 + 6 * sin(t * 1.6 - x / 83) + 2 * sin(t * 3.1 + j * 2);
        if (j % 3) grass(c, x, 563, h, lean, th.leaves[3]);
        else flower(c, th, x, 563, h + 6, th.flowers[j % 4], lean, true);
      }
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < (th.wood ? 36 : 17); i++) {
        const x = ((104 + i * 477.3 + t * (th.wood ? 2 : 12)) % 1380) - 50 + 16 * sin(t * .42 + i);
        const y = 422 + 62 * cos(i * 359) + 21 * sin(t + i * 28);
        const r = .5 + 1.6 * (.5 + .5 * cos(t * 1.9 + i * 11));
        c.globalAlpha = .21 + .21 * sin(t * 1.7 + i * 73);
        if (th.wood) dab(c, '#37948870', x, y, r * 3.5, r * 3.5);
        dab(c, th.light, x, y, r, r);
      }
    }
    c.restore();
  }
  root.BG = { paint, wind, T, W, H, ridge };
})(window);
