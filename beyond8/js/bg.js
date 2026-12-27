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
  const fields = {
    sky: colors('579ebd a9d4d3 fff0b7 ffd886'),
    mist: '#ffdb8c', light: '#fff2b7',
    far: colors('abbca5 7fa89d 48787c 345f58'),
    field: colors('f6d874 c0b046 668652 455f40'),
    path: colors('ffe1a3 ecc384 b7814e'),
    leaves: colors('365043 48704d 83a150 b3bf54 e2c76b'),
    flowers: colors('ffca56 ffefae f76a4f f7ce6c'),
    sun: [93, 148], seed: 54, crops: true,
  };
  const waters = {
    sky: colors('5278a5 85acbb e9ddb8 f5eee2'),
    mist: '#b2cec4', light: '#fff4c4',
    far: colors('84a7af 6188a4 486a86 325671'),
    field: colors('90c481 61a584 3a7c75 2d4c62'),
    path: colors('ebd8bc caac96 827978'),
    leaves: colors('183c4c 26545f 3d7671 599b6d a4c974'),
    flowers: colors('fab78a 92c0f2 d8e8fa b6ddf9'),
    sun: [140, 142], seed: 77, gorge: true,
  };
  const alpine = {
    sky: colors('429ac9 78d2de e0f4d0 fdf2e5'),
    mist: '#e3f3de', light: '#fff7d6',
    far: colors('78add3 5598b4 3e7899 295976'),
    field: colors('f4de93 9dc675 497b63 2c4e51'),
    path: colors('ffebbd e4c98b 99745f'),
    leaves: colors('1e4853 326958 5fa062 9ec860 e2dc82'),
    flowers: colors('fff7da 7e96dd ffbd47 e6f4ff'),
    sun: [101, 74], seed: 110, peaks: true,
  };
  const T = {
    title: { ...day, sky: colors('8ececb c3e7d6 fdefc3 fdf3bf'), sun: [296, 180], seed: 11, cover: true },
    morning: day,
    meadow: { ...day, sky: colors('59acce 94d9e2 e9f2c0 f7efb2'), seed: 133, mill: true },
    hill: { ...day, sky: colors('65b9cc bce4db fce1a9 ffb081'), sun: [912, 240], seed: 53, falls: true,
      field: colors('e3d865 a5b94f 698949 415f44'), flowers: colors('ffe568 fe9772 ee6654 fff5ca') },
    dusk, stars, night,
    farm: fields,
    mist: { ...fields, sky: colors('577595 93afbf bad0ce ebd9c6'), mist: '#d6eee9', light: '#ffedda',
      field: colors('a3bd96 78a089 51757a 3b5764'), path: colors('cfcebd aaa699 747b80'),
      far: colors('91adbc 6f93a5 477087 395673'), leaves: colors('253850 3c5965 638588 7ba891 bdc59b'),
      flowers: colors('e4c2ff ece2ae b1e3ed 95d2ca'), fog: true },
    mill: { ...waters, sky: colors('579fbd 99d4d8 f4f3c0 f8e5cb'), seed: 211, sun: [340, 148] },
    ford: waters,
    flood: { ...waters, sky: colors('485b89 728fb5 a8bdcd d5dfcf'), seed: 73,
      sun: [206, 114], far: colors('829cb3 66809c 536e8a 32476a') },
    highland: alpine,
    cottages: { ...alpine, sky: colors('597eb9 e4b9bd fcd996 fff7d0'),
      far: colors('a493b2 82779c 525987 3e436d'), mist: '#ffd5ad', sun: [1073, 138], seed: 71,
      field: colors('f6ba63 cc8751 947055 52434c'), leaves: colors('383453 664754 86545b c67750 f5a140') },
    windows: { ...stars, seed: 71, peaks: true, sun: [1073, 170], sky: colors('14284c 565397 cc8899 ffc484'),
      mist: '#d292a6', field: colors('8b81a3 645781 414474 2e3455') },
    clifftop: { ...dusk, peaks: true, sky: colors('3777aa a0b4cb ffbd82 fff0a8'), mist: '#ffca9c',
      sun: [106, 188], seed: 152, far: colors('977cab 756d9c 51628c 343d62') },
    duet: { ...stars, seed: 195, peaks: true, music: true,
      sky: colors('0c1943 294a99 9e5cb0 fda684'), mist: '#e7789b', light: '#ffe8ad',
      far: colors('624b93 4b427f 38316c 222353'), field: colors('9876b0 5b599b 323778 202554'),
      path: colors('eca7a9 b37ca6 6c5481'), leaves: colors('141c48 252259 424181 5464ae 95b2d0'),
      flowers: colors('ececff fdb86b ff829e be9cff'), sun: [188, 257] },
    straw: { ...fields, seed: 87, festival: true, sun: [239, 130],
      sky: colors('5e9eb8 f5d0ad ffe9a6 fffaad'), field: colors('ffe384 c89e52 90a550 58764a') },
    petal: { ...day, seed: 207, festival: true, sun: [994, 135],
      sky: colors('59b4be a8e3dc fce5bb fff1bb'), flowers: colors('fff2ee ff7b82 ffbe3a f25a6d') },
    tuning: { ...day, seed: 402, festival: true, sun: [936, 143],
      sky: colors('70bbce a9ddd0 ffe3ab fee5c3') },
    fair: { ...day, seed: 402, festival: true, sun: [641, 25],
      sky: colors('4697bd 81cfda ddf2cb fbe898'), path: colors('ffe3a7 f4c48b c18162') },
    sunset: { ...dusk, seed: 402, festival: true, sun: [175, 168],
      sky: colors('514976 c67391 f89969 ffee97'), path: colors('ffc78b dd876d 89576a'),
      far: colors('ce7883 995f7a 7c5473 57435f'), leaves: colors('332641 473048 714460 ab5764 f9885b') },
    moonfest: { ...stars, seed: 402, festival: true, sun: [435, 341],
      sky: colors('101435 292768 69458a c16b98'), path: colors('bc91aa 776393 453862'),
      far: colors('675893 463c78 372f65 30274f'), mist:'#d0779b', light:'#ffeac0',
      field: colors('885483 4d4675 302f5e 181b40'), leaves: colors('141939 262450 363668 554a88 986599'),
      flowers: colors('8c91ed e2789c ffbb71 e3b1e7') },
    backtrail: { ...stars, seed: 740, sun: [270, 221], sky: colors('081433 163e69 417e97 e5b8a0'),
      far: colors('45678a 28446a 1b3556 122244'), mist:'#88acc5', light:'#a3faf3',
      leaves: colors('111530 182748 1a4654 296572 329b85'),
      flowers: colors('7bc1e2 91edd5 c9abe3 f7cd6b') },
    nest: { ...stars, seed: 809, sun: [970, 197], sky: colors('0b1b38 194263 539587 d6dd9d'),
      far: colors('427394 315c7c 254967 142a49'), mist:'#96d5c1', light:'#c5efce',
      field: colors('619d8a 396972 223c59 1c2442'), path: colors('b9b7a3 78979a 405778'),
      leaves: colors('101c32 133651 16535f 1a7469 66ad78'),
      flowers: colors('bdeee0 ffb980 6ec6b5 f98983') },
    burden: { ...stars, seed: 725, sun: [738, 244], sky: colors('0d1434 2b4d82 7ba2c7 e5e6d5'),
      far: colors('7385ab 4c6492 343b6c 24284e'), mist:'#d9c8d7', light:'#e9fcff',
      path: colors('c9b7be 948aa3 565b83'), flowers: colors('e8ebff 779ad2 c6bcf5 d6e6ff') },
    twinkling: { ...stars, seed: 402, sun: [613, 344], festival: true,
      sky: colors('161546 363085 974b98 ea8990'), path: colors('e9ad95 885b89 56335e'),
      far: colors('905c9c 59417e 403067 302453'), mist:'#fe81ad', light:'#ffe6a7',
      field: colors('ae6994 5f4874 422e61 201842'), leaves: colors('151935 282550 42336c 7a538a b3728a'),
      flowers: colors('ff9680 e97dad ffd465 a2bbfe') },
    highsong: { ...stars, seed: 767, sun: [634, 269], sky: colors('111643 364082 c476a7 ffbe99'),
      far: colors('8f6e9b 624a8d 443a6a 282649'), mist:'#ff9f95', light:'#ffe5b8' },
    wildflowers: { ...day, seed: 851, sun: [985, 89], sky: colors('48a6cc 8ee2e9 dff3c9 fff3bc'),
      far: colors('8ebfbe 599aa7 397f89 2f6f6a'), mist:'#ffe7b2', light:'#fff8d3',
      field: colors('d8de70 aac354 74ab5a 347266'), leaves:colors('175352 267057 579846 93b845 d2df50'),
      flowers: colors('fff2e7 ff8390 ffcb31 9187df') },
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

  // 二枚の畑は同じ畝を同じ場所に描く。霧が降りたあとにも道を探せる。
  function farmland(c, th, R) {
    const sun = th.sun;
    glow(c, ...sun, 153, 150, th.light, .64);
    dab(c, th.light, ...sun, 28, 28);
    const hedge = x => 302 + 20 * sin(x / 167) - 8 * cos(x / 106);
    under(c, hedge, wash(c, 288, 435, [th.field[0], th.field[2]]));
    for (let i = 0; i < 110; i++) {
      const x = R() * W;
      const h = 4 + 27 * R() ** 2;
      dab(c, tint(th.far[3], th.mist, .25), x, hedge(x), h * .66, h);
    }
    for (let j = 0; j < 5; j++) {
      const top = x => 310 + 17 * j + 24 * sin(x / 178 + j * .76) + sin(x / 48) * 3;
      const gold = j % 2 === 1;
      const base = gold ? th.field[0] : th.field[2];
      under(c, top, wash(c, 302 + j * 20, 390 + j * 15, [base, tint(base, th.far[1], .34)]));
      for (let i = 0; i < 88; i++) {
        const x = i * 15;
        stroke(c, tone(gold ? th.path[2] : th.light, .26), 5, x, top(x) + 2, x + 15, top(x) + 56);
      }
      for (let i = 0; i < 400; i++) {
        const x = R() * W, y = top(x) + R() * 19;
        dab(c, tone(i % 2 ? th.field[1] : th.light, .59), x, y, 2 + R() * 5, .5 + R() * 2.5, R() - .5);
      }
    }
    // 農具小屋と干し草。手元の「ホロ」に見えない遠景の色にそろえる。
    for (const x of [191, 221, 1071, 1123, 1154]) {
      const y = hedge(x) + 8;
      const k = x === 1123 ? 1.38 : .9;
      c.save(); c.translate(x, y); c.scale(k, k);
      fill(c, th.path[1], -15, 0, -15, -16, -6, -23, 18, -16, 18, 0);
      c.fillStyle = tint(th.path[2], th.far[3], .32); c.fillRect(-10, -10, 9, 10);
      fill(c, tint('#bf5c4b', th.far[2], .23), -21, -11, -8, -29, 16, -28, 24, -12, 0, -12, -7, -22);
      c.restore();
    }
    for (const x of [28, 62, 75, 240, 273, 995, 1215, 1256]) {
      const y = 333 + 13 * sin(x / 67);
      const h = R() * 67 + 42;
      stroke(c, th.far[3], 4, x, y, x, y - h * .4);
      dab(c, th.far[3], x, y - h * .62, h * .135, h * .5);
      dab(c, th.field[2], x - 2, y - h * .72, h * .113, h * .41);
    }
    // 果樹の間から続く木柵
    for (const s of [0, 1]) {
      c.save();
      if (s) { c.translate(W, 0); c.scale(-1, 1); }
      for (const [x, y] of [[18, 340], [313, 373]]) {
        stroke(c, th.path[2], 9, x, y + 58, x - 5, y);
        spray(c, R, x + 3, y - 14, 51, th.leaves.slice(1), -.08);
        for (let j = 0; j < 11; j++) dab(c, th.flowers[2], x - 41 + 85 * R(), y + R() * 34 - 23, 3, 3.5);
      }
      for (let i = 0; i < 9; i++) {
        const x = i * 44, y = 374 - 11 * sin(i * .36);
        for (let j = 0; j < 2; j++) stroke(c, th.path[2], 5, x, y + j * 13, x + 46, y + j * 13 - 4 * cos(i * .36));
        stroke(c, th.far[3], 7, x, y - 11, x + 2, y + 49);
        stroke(c, th.path[1], 3, x - 1, y - 11, x, y + 49);
      }
      c.restore();
    }
    if (th.fog) {
      c.fillStyle = wash(c, 103, 411, ['#afc9da24', '#daebefd2', '#bad1dbb3', '#6e919f49']);
      c.fillRect(0, 0, W, 444);
      for (let i = 0; i < 57; i++) glow(c, W * R(), 224 + 155 * R(), 105 + 163 * R(), 5 + 19 * R(), '#edf6ea', .2);
    } else {
      glow(c, 144, 266, 355, 237, th.light, .35);
      glow(c, 213, 10, 388, 136, '#307fa0', .58);
    }
    // 指せる雲の輪郭を、霧や逆光のなかでも見失わないように。
    glow(c, 1020, 100, 470, 172, th.fog ? '#405d81' : '#2287be', .48);
  }

  // 川沿いの切り立つ岩と、木組みの粉ひき小屋。車輪は wind で動かす。
  function riverbank(c, th, R) {
    for (const s of [0, 1]) {
      c.save();
      if (s) { c.translate(W, 0); c.scale(-1, 1); }
      const center = s ? 179 : th === T.flood ? 62 : 105;
      const h = th === T.mill ? 242 : th === T.ford ? 180 : 106;
      const ledge = x => h + 32 * s + 192 * (x / 372) ** 2 + 19 * sin(x / 54) + 10 * sin(x / 15);
      for (let i = 0; i < 14; i++) {
        const x = 395 - i * 33, y = ledge(x), b = 39 + R() * 46;
        const rock = tint(th.far[1], th.far[3], .22 + R() * .42);
        fill(c, wash(c, y, y + 151, [rock, th.far[3]]),
          x - b, y + 15, x, y, x + b, y + 23, x + b * .78, y + 115,
          x + b, y + 209, x + b * 1.08, 453, x - 22, 455);
        fill(c, tone(th.far[0], .34), x + b * .23, y + 16, x + b - 2, y + 25, x + b * .64, y + 113, x + b * .57, y + 60);
        for (let j = 0; j < 5; j++) {
          const dx = R() * 54 - 15, y0 = y + 35 + R() * 64;
          stroke(c, tone(th.far[3], .25), 1 + 4 * R(), x + dx, y0, x + dx + 3, y0 + R() * 70);
        }
        for (let j = 0; j < 3; j++) {
          const dx = x + 47 * R();
          pine(c, dx, y + 32, 18 + R() * 48, th.far[3], tone(th.mist, .14));
          dab(c, th.leaves[2], dx, y + R() * 13 + 13, R() * 26 + 15, 8 + R() * 9, .1);
        }
      }
      const glade = x => 331 + 21 * sin(x / 68) + 23 * (x / 200);
      under(c, glade, wash(c, 310, 440, [th.field[2], th.field[3]]));
      for (let j = 0; j < 36; j++) {
        const x = 423 * R();
        pine(c, x, glade(x) + 7, 19 + 62 * R(), th.leaves[1], tone(th.field[0], .3));
      }
      glow(c, center, 313, 319, 126, th.mist, .54);
      c.restore();
    }
    if (th === T.mill) {
      c.fillStyle = '#99654a'; c.fillRect(42, 215, 30, 63);
      c.fillStyle = '#b77451'; c.fillRect(37, 207, 40, 13);
      fill(c, '#ffda91', 0, 307, 113, 212, 181, 270, 175, 399, 0, 401);
      fill(c, '#965247', -4, 216, 112, 205, 197, 279, 182, 284, 110, 227, 63, 298, -6, 301);
      fill(c, '#c96944', -4, 225, 112, 215, 63, 289, -6, 294);
      for (let j = 0; j < 7; j++) stroke(c, '#fa945a', 3, 17 * j - 6, 225 - j, 17 * j - 52, 289);
      for (const x of [12, 60, 142, 173]) stroke(c, '#7e5242', 7, x, 288, x, 400);
      for (const y of [300, 365]) stroke(c, '#885141', 9, 0, y, 166, y);
      for (const [x, y] of [[110, 281], [95, 338], [37, 338]]) {
        c.fillStyle = '#664745'; c.fillRect(x - 12, y - 16, 24, 32);
        for (const i of [-1, 1]) for (const j of [-1, 1]) {
          c.fillStyle = i === j ? '#ffde91' : '#f8b35d';
          c.fillRect(x - 4 + 5 * i, y - 5 + 7 * j, 8, 11);
        }
      }
      for (let i = 0; i < 6; i++) {
        spray(c, R, i * 36, 385, 29, th.leaves.slice(1), -.05);
        spray(c, R, i * 27 - 16, 295 - 61 * max(0, (i - 2) / 3), 13, th.leaves.slice(2), -.6);
      }
      fill(c, '#63413f', 221, 308, 397, 256, 397, 270, 222, 323);
      stroke(c, '#cba680', 7, 223, 307, 397, 255);
      stroke(c, '#83513f', 9, 320, 290, 320, 377);
      glow(c, 95, 282, 171, 120, '#ffd180', .22);
    }
  }
  function wheel(c, t, running) {
    const x = 207, y = 327;
    c.save(); c.translate(x, y);
    for (const [d, col, w] of [[10, '#674745', 12], [0, '#76493b', 14], [0, '#d6894c', 6]]) {
      c.strokeStyle = col; c.lineWidth = w;
      c.beginPath(); c.arc(-d, 0, 63, 0, TAU); c.stroke();
    }
    if (running) c.rotate(-t * .39);
    for (let j = 0; j < 16; j++) {
      c.rotate(TAU / 16);
      if (j % 2) {
        stroke(c, '#6a4540', 10, 0, 0, 0, 62);
        stroke(c, '#bb7849', 5, -1, 0, -1, 61);
      }
      fill(c, '#924c36', -8, 58, 7, 58, 14, 75, -4, 75);
      stroke(c, '#efac5a', 3.2, -5, 74, 12, 74);
    }
    dab(c, '#623d36', 0, 0, 17, 17);
    dab(c, '#e7a558', 0, 0, 12, 12);
    dab(c, '#704438', 0, 0, 6, 6);
    c.restore();
    if (!running) return;
    for (let j = 0; j < 12; j++) {
      const u = (t * .87 + .83 * j) % 1;
      const dx = 226 + 129 * (1 - u);
      stroke(c, '#a9ede5c8', 3, dx, 306 - .295 * (dx - 220), dx + 10, 303 - .295 * (dx - 220));
      const py = (2.1 * t + .74 * j) % 1;
      dab(c, '#d2ffefcd', 262 + 29 * py, 338 + sin(j) * 20 + 68 * py * py, 1.8, 3 + 2 * py, -.48);
    }
  }

  // 崖の向こうで一度だけ見えた天幕が、峠につくと夜の町に浮かび上がる。
  function pavilion(c, x, y, size) {
    c.save(); c.translate(x, y); c.scale(size, size);
    stroke(c, '#573758', 2, 0, -36, 0, 0);
    fill(c, '#ec8c77', 0, -36, 26, -31, 0, -24);
    fill(c, '#ffbd71', 0, -19, 32, 10, -32, 10);
    fill(c, '#d25e75', 0, -19, -22, 10, -10, 10);
    fill(c, '#d25e75', 0, -19, 22, 10, 10, 10);
    for (let j = 0; j < 7; j++) dab(c, '#ffeab2', j * 10 - 30, 10, 2.6, 2.2);
    c.restore();
  }
  const lanternY = j => 338 + 17 * sin(j * 13 / 61) + 8 * sin(j / 3);

  // 崖に近づくと淡い雲海の上に雪の峰が立つ。近景との明度差で高さを見せる。
  function mountainPass(c, th, R) {
    const snow = tint(th.light, th.far[0], th.dark ? .63 : .25);
    const peaks = th === T.highland ? [[-6,155], [154,212], [294,92], [456,185], [864,123], [968,197], [1140,85], [1296,216]]
      : th.music ? [[-40,132], [96,220], [295,132], [450,209], [878,214], [1068,196], [1253,138]]
      : [[5,164], [103,238], [332,126], [478,203], [791,211], [928,122], [1152,198], [1280,188]];
    for (const [x, y] of peaks) {
      const k = .55 + (245 - y) / 144;
      c.save(); c.translate(x, y); c.scale(k, k);
      if (th.sun[0] < x) c.scale(-1, 1);
      const lit = wash(c, 0, 168, [th.far[0], tint(th.far[1], th.mist, .24)]);
      const shadow = wash(c, 0, 168, [th.far[1], th.far[2]]);
      fill(c, lit, -171, 184, -107, 98, -88, 84, -64, 48, -51, 50, -23, 17, 0, 0,
        17, 24, 29, 35, 45, 69, 57, 59, 91, 117, 143, 159, 207, 235, -177, 247);
      fill(c, shadow, 0, 0, -4, 47, 15, 59, -10, 48, 1, 83, -66, 174, -80, 120,
        -106, 126, -90, 87, -119, 112, -170, 183, -177, 247, -23, 212, 48, 183, 25, 128);
      fill(c, snow, 0, 0, 17, 24, 29, 35, 45, 69, 36, 62, 43, 88, 20, 60,
        18, 46, 5, 34, 9, 54, -8, 20, -24, 55, -23, 36, -57, 71, -43, 47, -51, 50, -23, 17);
      fill(c, tone(th.far[1], .51), 0, 0, -8, 20, -24, 55, -23, 36, -57, 71, -43, 47, -51, 50, -23, 17);
      for (let i = 0; i < 23; i++) {
        const dx = R() * 84 - 42;
        const y0 = 49 + abs(dx) + 42 * R();
        stroke(c, tone(snow, .29), 1 + R() * 5, dx, y0, dx + Math.sign(dx) * (5 + R() * 15), y0 + R() * 33);
      }
      c.restore();
    }
    if (th === T.clifftop) {
      dab(c, th.far[1], 1130, 280, 132, 51);
      for (let j = 0; j < 34; j++) {
        const x = 1041 + 178 * R();
        const base = 232 + .0034 * (x - 1130) ** 2;
        pine(c, x, base, 6 + 15 * R(), th.far[1], tone(th.light, .24));
      }
      pavilion(c, 1118, 223, .75);
      pavilion(c, 1163, 228, .46);
      glow(c, 1124, 204, 120, 73, th.light, .47);
    }
    const bank = x => 279 + 32 * sin(x / 148 + th.seed * .1) + 11 * sin(x / 39);
    const color = tint(th.mist, th.light, th.dark ? .17 : .71);
    under(c, bank, wash(c, 248, 390, [color, th.far[0], th.far[1]]));
    for (let i = 0; i < 460; i++) {
      const x = W * R(), d = R(), y = bank(x) + d * 91;
      const col = tint(color, th.far[0], min(1, d * 1.43));
      const h = (4 + 23 * R()) * (1 - d);
      dab(c, col, x, y, h * 2.53 + 7, h);
      dab(c, tone(th.light, .14), x + 17, y - .86 * h, h * 1.66, 1.6);
    }
    for (let i = 0; i < 63; i++) {
      const x = W * R(), h = 4 + 14 * R();
      glow(c, x, 272 + 55 * R(), h * 9.4, h, th.light, th.dark ? .12 : .46);
    }
    const flank = x => 340 + 18 * cos(x / 93 + th.seed) - 35 * ((x - 640) / 640) ** 2 + 8 * cos(x / 31);
    under(c, flank, wash(c, 298, 419, [th.far[2], th.far[3]]));
    for (let i = 0; i < 130; i++) {
      const x = R() * W;
      const h = 18 + R() * 40 * ((x - 640) / 640) ** 2;
      pine(c, x, flank(x) + 8, h, th.far[2], tone(snow, .18));
    }
    // 遠い谷あいの町。いちばん高いところからだけ祭りの灯が帯になって見える。
    if (th.music) {
      for (const [x, y] of [[138, 303], [245, 329], [1058, 321], [1162, 339]]) {
        glow(c, x, y, 132, 52, '#ff9756', .54);
        for (let j = 0; j < 12; j++) {
          const cx = x + R() * 155 - 76, cy = y + j * 3;
          cottage(c, th, cx, cy, 14 + 14 * R());
        }
      }
      for (let j = 0; j < 99; j++) {
        const x = j * 13, y = lanternY(j);
        dab(c, ['#f8e591', '#ffd683', '#ffa481'][j % 3], x, y, 1.3 + R(), 1.7 + R());
        glow(c, x, y, 11, 12, '#ffbf61', .31);
      }
      for (const x of [114, 1118]) pavilion(c, x, 295 + 16 * (x / W), 1);
    }
    for (const side of [1, -1]) {
      c.save();
      if (side < 0) { c.translate(W, 0); c.scale(-1, 1); }
      const pineBase = th.music ? 72 : 175;
      for (let i = 0; i < 15; i++) {
        const x = R() * pineBase;
        pine(c, x, 377 + R() * 41, 26 + (1 - x / pineBase) * (86 + R() * 100), th.far[3], tone(snow, .21));
      }
      for (let i = 0; i < 10; i++) {
        const x = i * 36;
        pine(c, x, 422 + sin(i) * 14, 37 + 37 * R(), th.leaves[1], tone(th.light, .15));
      }
      c.restore();
    }
    glow(c, ...th.sun, 241, 178, th.light, th.dark ? .16 : .39);
  }

  function sparkle(c, x, y, r, col) {
    fill(c, col, x, y - 1.6 * r, x + r * .22, y - .21 * r, x + r, y,
      x + r * .22, y + r * .21, x, y + 1.6 * r, x - r * .22, y + .21 * r, x - r, y, x - r * .22, y - .21 * r);
  }
  function stardust(c, th, R) {
    if (th.music) {
      const bend = x => 12 + (x - 670) ** 2 * .00044;
      // 天の川の内側に二色の紗をかけ、指さし対象や合唱の音符は手前に残す。
      for (let j = 0; j < 4; j++) {
        const color = ['#3dddbc', '#54c8ed', '#9c96fd', '#ff80bf'][j];
        for (let i = 0; i < 42; i++) {
          const x = R() * W;
          glow(c, x, bend(x) + 21 * j + R() * 49 - 63, 64 * R() + 55, 28 + 33 * R(), color, .16);
        }
      }
      for (let i = 0; i < 2800; i++) {
        const x = R() * W, y = bend(x) + (R() + R() - 1) * 94;
        dab(c, tone(R() < .65 ? '#fccee0' : '#bcdff9', R() * .6), x, y, .2 + R() * .9, .3 + R() * .9);
      }
    }
    for (let i = 0; i < (th.music ? 210 : 69); i++) {
      const x = R() * W, y = R() * 230, d = .8 + 1.5 * R() ** 2;
      if (i % 7) dab(c, tone(th.light, .82), x, y, d, d);
      else {
        glow(c, x, y, d * 9, d * 9, '#ffb196', .39);
        sparkle(c, x, y, 2.2 * d, '#fff2d2');
      }
    }
  }

  function upperWeather(c, name, t, w) {
    const th = T[name];
    if (th.fog || th.peaks) {
      const cloud = th.peaks;
      const shade = cloud ? th.dark ? '#ffbbce22' : '#fffbef70' : '#e9f6ed5c';
      for (let j = 0; j < 12; j++) {
        const x = (267 * j + t * (4.5 + 3 * (j % 3))) % 1840 - 275;
        const y = (cloud ? 274 : 164) + sin(j * 51.4 + t * .2) * (cloud ? 24 : 107);
        dab(c, shade, x, y, 119 + 68 * sin(j), 2.7 + 2 * cos(j), -.06);
      }
    }
    if (th.music || name === 'windows') {
      const singing = th.music && w && root.Valley.won(w);
      for (let i = 0; i < 23; i++) {
        const x = (i * 307 + 53) % W, y = (i * 53 + 19) % 193;
        const r = (1.15 + 1.15 * sin(t * 1.35 + i * 47)) * (singing ? 2.9 : 1.75);
        sparkle(c, x, y, r, '#fff2c4');
      }
      if (singing) {
        // 声が重なると町の明かりが順に返事をする。
        for (let j = 4; j < 96; j++) {
          if (j > 30 && j < 70) continue;
          const pulse = .5 + .5 * sin(t * 4 - j * .36);
          const x = j * 13, y = lanternY(j);
          glow(c, x, y, 21, 22, '#ffb053', .66 * pulse);
          if (j % 3 === 0) sparkle(c, x, y, 5 * pulse, '#fff3ba');
        }
        const u = (t * .38) % 1;
        const x = 360 - u * 346, y = -36 + u * 180;
        const trail = c.createLinearGradient(x, y, x + 163, y - 85);
        trail.addColorStop(0, '#fffedc'); trail.addColorStop(1, '#ffb95f00');
        c.globalAlpha = sin(u * Math.PI);
        stroke(c, trail, 2.5, x, y, x + 163, y - 85);
        sparkle(c, x, y, 7, '#fffbd1');
        c.globalAlpha = 1;
      }
    }
    if (name === 'mill') {
      const river = w && w.ents.find(e => e.sp === 'river');
      wheel(c, t, !river || river.a.water);
    }
    if (name === 'ford' || name === 'flood') {
      if (w && root.World.raining(w)) {
        for (let j = 0; j < 8; j++) {
          const x = (214 * j - (t * 9) % 1720 + 1760) % 1720 - 240;
          fill(c, '#96b6db20', x, 0, x + 146, 0, x - 5, 426, x - 136, 426);
        }
      } else {
        glow(c, ...th.sun, 387, 304, '#fff9af', .77);
        if (name === 'flood') {
          // 雨が上がると山肌に七色が戻る
          for (const [i, col] of colors('ff7868 ffb259 fff598 70dd96 68daf5 7183ec d896ed').entries()) {
            c.beginPath(); c.arc(380, 389, 363 - 6.4 * i, Math.PI, 1.74 * Math.PI);
            const shine = c.createLinearGradient(25, 389, 553, 0);
            shine.addColorStop(0, tone(col, 0));
            shine.addColorStop(.38, tone(col, .43));
            shine.addColorStop(.67, tone(col, .3));
            shine.addColorStop(1, tone(col, 0));
            c.strokeStyle = shine; c.lineWidth = 7; c.stroke();
          }
        }
      }
    }
  }

  // 畑の穂、川辺の蒲、岩場に咲く花。狭い画面でも左右の縁は視野に入る。
  function ear(c, th, x, y, h, angle) {
    c.save(); c.translate(x, y); c.rotate(angle);
    const col = th.fog ? '#b3c990' : th.crops ? '#f4bb47' : '#925545';
    stroke(c, th.leaves[3], 2.7, 0, 2, 0, -h);
    if (th.crops) {
      for (let j = 0; j < 6; j++) {
        const y0 = -h + j * 4.4;
        for (const s of [1, -1]) {
          stroke(c, col, 1.2, s * 6, y0, s * 7, y0 - 12);
          dab(c, col, s * 3, y0, 3.1, 6.5, -s * .45);
          if (j < 5) dab(c, th.light, s * 3 - 1, y0 - 1, 1.5, 3.4, -s * .45);
        }
      }
    } else {
      dab(c, col, 0, -h, 6, 18);
      dab(c, '#e4b87d', -1.8, -h + 2, 1.98, 12);
    }
    c.restore();
  }
  function borderGarden(c, th, R) {
    for (const side of [0, 1]) {
      c.save();
      if (side) { c.translate(W, 0); c.scale(-1, 1); }
      if (th.crops || th.gorge) {
        for (let j = 0; j < (th.crops ? 40 : 7); j++) {
          const x = 9 + R() ** 1.4 * (th.crops ? 398 : 167), y = 536 + R() * 56;
          ear(c, th, x, y, max(14, (130 - x * .39) * (.37 + R() * .42)), R() * .68 - .28);
        }
      }
      if (th.peaks) {
        for (let j = 0; j < 6; j++) {
          const x = R() * 150, y = 539 + 80 * R();
          fill(c, th.far[3], x - 41, y + 8, x - 26, y - 11, x + 7, y - 22, x + 21, y - 12, x + 38, y + 8);
          fill(c, th.far[1], x - 26, y - 11, x + 7, y - 22, x + 21, y - 12, x - 14, y - 7);
        }
        for (let j = 0; j < 35; j++) {
          const x = 7 + R() * 251, y = 512 + 66 * R();
          const h = max(9, 10 + R() * 60 - .23 * x);
          flower(c, th, x, y, h, th.flowers[j % 4], R() * 16 - 11, true);
          if (th.music) glow(c, x, y - h, 32, 29, th.flowers[j % 4], .31);
        }
      }
      c.restore();
    }
  }
  function lowerWeather(c, th, t) {
    if (th.crops || th.gorge) {
      for (const s of [-1, 1]) {
        for (let i = 0; i < (th.crops ? 7 : 2); i++) {
          const x = s < 0 ? 34 + i * 52 : 1246 - i * 52;
          const h = max(28, (th.crops ? 115 : 74) - i * 15);
          ear(c, th, x, 568, h, .13 * sin(t * 1.5 - i * .65) - .19 * s);
        }
      }
    }
    if (th.fog) {
      glow(c, 190 + 70 * sin(t * .25), 366, 398, 52, '#eef9fb', .52);
      glow(c, 998 + 68 * sin(t * .3), 396, 357, 66, '#d1ecf4', .46);
    } else if (th.music) {
      for (let j = 0; j < 20; j++) {
        const x = j * 65 + 19 * cos(t * .72 + j);
        const r = 1.75 + 1.6 * sin(t * 1.4 + j);
        sparkle(c, x, 537 + 13 * cos(t + j), r, '#ffe19b');
      }
    }
  }

  // 峠から見えていた天幕。四場面で場所を固定し、時刻に合わせて幌の裏と店先の色を変える。
  function stall(c, th, x, y, size, side, R) {
    const warm = th.evening, lamps = th.dark;
    const ink = lamps ? '#412541' : warm ? '#663645' : '#85513d';
    const accent = side === 1 ? '#d54743' : '#268280';
    const shadow = tint(accent, ink, .61), stripe = tint(accent, th.far[2], lamps ? .47 : .1);
    const cream = lamps ? '#eea87f' : warm ? '#ffe1a3' : '#ffefbe';
    c.save(); c.translate(x,y); c.scale(side * size, size);
    // 柱と奥のカーテン。屋台の奥は暗くして並べた小物の縁を拾う。
    c.fillStyle = wash(c, -123, -27, [ink, warm ? '#cb6748' : '#bc7652']);
    c.fillRect(-94,-125,188,126);
    for (const a of [-1,1]) {
      fill(c, shadow, a*98,-117, a*51,-112, a*82,-68, a*83,-26, a*98,-17);
      stroke(c, ink, 10, a*91,-134,a*91,1);
      stroke(c, '#dda05a', 2, a*91-3,-132,a*91-3,-2);
      stroke(c, ink, 7, a*91,-87, a*58,-122);
    }
    // 紅白の天幕は弧を描いて垂らし、房の先だけに金の糸を置く。
    stroke(c, ink, 4, 0,-236,0,-163);
    dab(c, '#f6bf53', 0,-236,5,5);
    fill(c, stripe, 0,-232, 38,-225, 25,-217, 36,-211, 0,-216);
    const tip = u => -116 - 12*u*u;
    for (let i=0; i<9; i++) {
      const a = i/4.5 - 1, b=(i+1)/4.5 - 1;
      const col = i%2 ? cream : stripe;
      c.fillStyle = wash(c,-194,-109,[tint(col,'#ffe590',.29),col,tint(col,shadow,.24)]);
      c.beginPath(); c.moveTo(0,-202);
      c.quadraticCurveTo(a*39,-147, a*112-1,tip(a));
      c.lineTo(b*112+1,tip(b));
      c.quadraticCurveTo(b*39,-147, 0,-202); c.fill();
      const cx=(a+b)*56, cy=tip(cx/112);
      c.fillStyle = tint(col,shadow,.32); c.fillRect(cx-12.6,cy-2,25.2,9);
      dab(c,c.fillStyle,cx,cy+6,12.6,10);
      dab(c,'#ffe2a0',cx,cy+9,2.2,2);
    }
    c.fillStyle=ink; c.fillRect(-104,-42,208,49);
    c.fillStyle=stripe; c.fillRect(-97,-37,194,38);
    for(let i=-4;i<=4;i++){
      const px=21*i;
      fill(c,cream,px-9,-32,px+9,-32,px,-19);
    }
    if(lamps) glow(c,0,-77,138,74,'#ff9139',.67);
    if (th !== T.tuning) {
      // 小さな丸パンとリンゴの山。注文の対象になる大きなパンとは形と大きさを変える。
      for (const bx of [-59,0,59]) {
        const loaf = side > 0;
        for (let k=0;k<3;k++) for(let j=0;j<3-k;j++) {
          const px = bx + 16*(j-1+.5*k), py=-53-11*k+R()*3;
          if (!loaf) stroke(c, '#4c6139', 2, px,py-4,px+2,py-13);
          dab(c,loaf?'#f6ae52':(bx===0?'#ebbc56':'#dc5144'),px,py,9,8,.3);
          dab(c,loaf?'#ffe9a6':'#ffe0a3',px-2,py-4,loaf?5:2.1,1.6,.52);
        }
        fill(c,'#9b4f39',bx-27,-56,bx+27,-56,bx+22,-42,bx-22,-42);
        stroke(c,'#f8b864',3,bx-27,-55,bx+27,-55);
      }
    } else {
      for(let i=0;i<4;i++) {
        const bx = 28*i - 53;
        dab(c, i%2 ? cream : stripe, bx,-48,15,9,-.23);
        stroke(c,'#a16644',2,bx-4,-56,bx,-42);
      }
    }
    stroke(c,'#de9a61',5,-105,-41,105,-41);
    if (warm) {
      for(const a of [-1,1]) {
        const lx=71*a;
        glow(c,lx,-84,29,30,'#ffab39',.82);
        dab(c,'#ffdb87',lx,-85,7,11);
        dab(c,'#fff5bc',lx,-85,4,8);
      }
    }
    c.restore();
  }

  function market(c, th, R) {
    if (th===T.straw) {
      // 畑の次の丘には、すでに飾り付けの始まった広場が見える。
      pavilion(c, 119,300,1.2); pavilion(c, 168,302,.8);
      for(const x of [28,72,106,1187,1230]) {
        const h=66+R()*38, y=390;
        fill(c,'#d69a39', x-26,y, x-11,y-h, x+9,y-h, x+27,y);
        for(let j=0;j<37;j++){
          const d=R()*2-1;
          stroke(c, j%2?'#f7d864':'#eaaf4d',3,x+28*d,y, x+6*d,y-.58*h, x+22*d,y-h-R()*19);
        }
        stroke(c,'#995d37',6,x-13,y-h*.58,x+13,y-h*.58);
      }
      return;
    }
    if (th===T.petal) {
      // 花のアーチ越しに、広場の屋台が顔を出す。
      for (const side of [0,1]) {
        c.save();
        if (side) { c.translate(W,0); c.scale(-1,1); }
        dab(c, '#4f6742a3',239,389,91,9);
        stall(c,th,239,384,.63,side?-1:1,R);
        for (let x=155; x<320; x+=22) spray(c,R,x,397,12,th.leaves.slice(1),0);
        stroke(c,'#795247',19,37,408,24,219,169,186);
        for(let j=0;j<24;j++){
          const p=j/24, x=37+136*p*p, y=392-214*(2*p-p*p);
          spray(c,R,x,y,22+R()*18,th.leaves.slice(1),-p*1.5);
          for(let k=0;k<7;k++) {
            const r=R()*6+3;
            const u=x+60*R()-30, v=y+51*R()-25;
            dab(c,th.flowers[(j+k)%4],u,v,r,r*.84,R());
            dab(c,'#ffe8a4',u-1,v-1,r*.46,r*.41);
          }
        }
        c.restore();
      }
      return;
    }
    // 遠い屋根から手前の店へ、三段の奥行き。中央は丘の向こうの顔に譲る。
    for (let side=0;side<2;side++){
      c.save(); if(side){c.translate(W,0);c.scale(-1,1);}
      c.beginPath(); c.rect(0,0,640,448); c.clip();
      for (let i=0;i<2;i++) {
        const row = x=>280+45*i+19*sin(x/86+i)+10*cos(x/77);
        under(c, row, th.far[i+2]);
        for(let x=4;x<402;x+=22+R()*17) {
          const h=26+13*i+R()*26;
          if(R()<.22) pine(c,x,row(x),h*1.28,th.far[i+2],tone(th.light,.21));
          else cottage(c,th,x,row(x)+8,h);
        }
        if(i===0)glow(c,189,254,347,137,th.mist,th.dark?.27:.54);
      }
      // 石垣の上には、広場を見下ろす小さな見物客。店の開く前は誰もいない。
      const wall = tint(th.far[3],th.light,.13);
      const roof = th.dark ? '#412649' : '#784651';
      const y = side ? 307 : 300;
      fill(c,roof,290,y+4,340,y+4,340,y+57,290,y+57);
      for(let j=0;j<3;j++) {
        const x=297+18*j;
        stroke(c,th.evening?'#ffc463':wall,6,x,y+10,x,y+33);
      }
      pavilion(c,315,y,.83);
      if (th!==T.tuning) {
        const crowd = rng(19+side);
        for (let j=0;j<(th.evening?13:7);j++) {
          const x=270+j*(th.evening?12:20), y=337+15*crowd();
          const col=tint(ribbon[j%5],th.far[2],.44);
          dab(c,col,x,y+11,8,12);
          dab(c,roof,x,y,6,7);
          dab(c,th.dark?'#d89a87':'#f9c797',x+.5,y+1.5,5,5);
          dab(c,col,x,y-3.5,7,3);
        }
      }
      stroke(c,wall,23,262,367,408,367);
      stroke(c,tint(th.light,wall,.55),4,262,356,408,356);
      stall(c,th,211,379,.6,1,R);
      for(let j=0;j<12;j++){
        const x=194+j*16, h=R()*23;
        spray(c,R,x,393-h,19+R()*10,th.leaves.slice(1),0);
        for(let k=0;k<5;k++)dab(c,th.flowers[(k+j)%4],x-7+17*R(),373-h+12*R(),3,3);
      }
      // 店の奥のガラス玉は小さく、夜の合図にだけ光る。
      stroke(c,th.far[3],1.8,84,230,200,296,365,232);
      for(let j=0;j<20;j++){
        const f=j/19, x=84+232*f+49*f*f, ly=230+132*f-130*f*f+3;
        dab(c,th.evening?'#ffe287':'#ee9f63',x,ly,3,4.1);
        if(th.evening)glow(c,x,ly,14,14,'#ffab45',.56);
      }
      if(!th.dark)glow(c,173,310,292,159,th.mist,.41);
      c.restore();
    }
    stall(c,th,62,405,.98,1,R);
    stall(c,th,W-49,399,.91,-1,R);
    c.fillStyle=wash(c,320,411,['#3d203400','#3d203444']);
    c.fillRect(0,320,W,92);
  }

  // 同じ円形の石畳に昼・夕・夜の光を落とす。中心は月を囲めるようにあけておく。
  function square(c, th, R) {
    const stage=th===T.petal, [sand, tile, grout]=th.path;
    const rx=715, ry=stage ? 59 : 80, y0=stage ? 490 : 496;
    const ellipse=(a,b,col)=>{
      c.strokeStyle=col;c.lineWidth=b; E(c,640,y0,rx*a,ry*a);c.stroke();
    };
    dab(c,tint(grout,th.leaves[0],.36),640,y0+10,rx+5,ry+6);
    c.save(); E(c,640,y0,rx,ry); c.clip();
    c.fillStyle=wash(c,413,586,[grout,tile,sand,tile,grout]);c.fillRect(-80,405,1440,190);
    if(stage){
      // 花の稽古は木の床。板目と小さな鋲。
      for(let j=0;j<6;j++){
        const y=431+j*20;
        stroke(c,'#92504370',2,-3,y,W+4,y);
        stroke(c,'#fff3ba',1,-3,y+2,W+4,y+2);
        for(let x=128*(j%2);x<W;x+=256) {
          stroke(c,'#9250439c',2,x,y,x,y+20);
          dab(c,grout,x-9,y+10,2,2);
          dab(c,grout,x+9,y+10,2,2);
        }
      }
      for(let i=0;i<130;i++)dab(c,'#90473223',W*R(),440+99*R(),R()*47,1.4);
    } else {
      for(let i=1;i<6;i++){
        const a=1-.153*i, count=10*(7-i);
        ellipse(a,2,tone(grout,.43));
        for(let j=0;j<count;j++){
          const p=(j+.5*(i%2))*TAU/count;
          const x=cos(p)*rx, y=sin(p)*ry;
          stroke(c,tone(grout,.34),2,640+x*a,y0+y*a,640+x*(a+.145),y0+y*(a+.145));
          const q=p+Math.PI/count;
          dab(c,tone(j%3?grout:sand,.18),640+rx*(a+.08)*cos(q),
            y0+ry*(a+.08)*sin(q),26,4);
        }
      }
      for(let i=0;i<400;i++)dab(c,tone(i%2?grout:sand,.20),W*R(),418+151*R(),2+7*R(),.9+R());
      if(th.evening) {
        const glowX=th.dark?640:178;
        glow(c,glowX,486,420,62,th.dark?'#e6a9cf':'#ffdd86',.51);
        for(const side of [0,1])glow(c,side?1239:41,475,154,84,'#ffb256',.34);
      }
    }
    const rim=th.dark?'#efbd83':'#ffefb4';
    ellipse(.913,2,rim);
    ellipse(.985,2,rim);
    for (let j=0;j<95;j++) {
      const a=TAU*j/95, x=640+rx*.95*cos(a), y=y0+ry*.95*sin(a);
      if(x<0||x>W)continue;
      const col=j%2?rim:th.dark?'#e37985':'#d45a48';
      fill(c,col,x-11,y,x,y-2.6,x+11,y,x,y+2.6);
    }
    for(let j=0;j<89;j++){
      const x=R()*W, y=437+132*R();
      if(abs(y-487)<23&&j%7)continue;
      dab(c,th.flowers[j%4],x,y,1.8+R()*3,1.5,R()-.5);
    }
    c.restore();
    // 花輪を真上からみたような額縁。手前だけを色鮮やかにする。
    for(const side of [0,1]) {
      c.save();if(side){c.translate(W,0);c.scale(-1,1);}
      for(let j=0;j<15;j++){
        const x=j*23, y=548+.21*x;
        spray(c,R,x,y,24+12*R(),th.leaves,-.18);
        for(let i=0;i<2;i++){
          const col=th.flowers[(j+i)%4], cx=x+R()*26-13, cy=y-13+R()*9;
          const r=3+R()*5;
          for(let k=0;k<6;k++) {
            const p=k*TAU/6;
            dab(c,col,cx+cos(p)*r,cy+sin(p)*r,r*.83,r*.65,p);
          }
          dab(c,'#ffdc7f',cx,cy,r*.58,r*.55);
          if(th.dark&&i)glow(c,cx,cy,29,25,'#ffaa61',.34);
        }
      }
      c.restore();
    }
  }

  // 幌の上に張る二本の糸。夜は月が通る左上を広く空ける。
  const ribbon = colors('e75650 f5bd4d 299887 fff4c8 8c5d95');
  function decorations(c,th,t,w) {
    const wishes=w&&th!==T.twinkling ? root.Valley.wishes(w) : [];
    const won=th===T.twinkling || (wishes.length>0 && wishes.every(q=>q.ok));
    const evening=th.evening;
    const daytime=th===T.fair || th===T.tuning;
    for (let side=0;side<2;side++) {
      c.save();if(side){ c.translate(W,0); c.scale(-1,1); }
      const n = th.dark ? side ? 7 : 5 : 9;
      const len = n*50+22;
      const drop = daytime ? 31 : 48;
      const top = d => -9+4*d*(1-d)*drop;
      stroke(c,'#643c40',3,0,-9,len*.5,2*drop-9,len,-9);
      stroke(c,'#ffce88',1,0,-10,len*.5,2*drop-10,len,-10);
      for(let i=0;i<n;i++) {
        const u=(i+.63)/n, x=u*len, y=top(u);
        // 鳥と鐘の音符を飾りと重ねない。
        if (th.dark && abs(x-(side?145:225))<56) continue;
        if (daytime && abs(x-(side?225:275))<50) continue;
        const lean=.12*sin(t*1.7 + i*.82 + side) + .06*sin(t*3.85-i);
        c.save(); c.translate(x,y); c.rotate(lean+(u-.5)*.36);
        const lit=th.dark || (evening && i%2===1);
        if(lit) {
          glow(c,0,23,55,56,'#ff8a30',won?.68:.45);
          stroke(c,'#a96648',2,0,0,0,41);
          dab(c,'#dd5141',0,21,13,16);
          dab(c,'#ffae4e',0,21,11.2,15);
          dab(c,'#fff396',0,21,7,13);
          stroke(c,'#9a4343',3,-6,6,6,6);
          stroke(c,'#9a4343',3,-6,36,6,36);
          fill(c,'#ff8162',0,40,-3,50,3,50);
        } else {
          const col=ribbon[(i+side*2)%5];
          fill(c,col,-17,0,17,0,lean*29,31+i%3*3);
          fill(c,'#fff9c348',-17,0,-3,0,lean*29,31+i%3*3);
          if (i%2===side) sparkle(c,0,10,4,'#fff7ca');
        }
        c.restore();
      }
      c.restore();
    }
    // 昼は左のパン屋、右の鐘。夕方は左のかかし、右の木。願いがかなった側の店に光が走る。
    if(daytime||evening) {
      for(const side of [0,1]){
        const lightFor=th===T.fair ? (side?'bell':'bread') : th===T.sunset ? (side?'light':'scare') : '';
        const open=won || wishes.some(q=>q.id===lightFor && q.ok);
        if (!evening && !open) continue;
        c.save(); if(side){c.translate(W,0); c.scale(-1,1);}
        c.translate(side ? 49 : 62,side ? 399 : 405);
        c.scale(side?.91:.98,side?.91:.98);
        for(let j=-2;j<=4;j++){
          const x=j*24.9, y=-100-12*(j/4.5)**2;
          const pulse=.55+.45*sin(t*3.6-j*1.1);
          if(!open&&j%2)continue;
          glow(c,x,y,17,18,'#ffbc4e',.33+.37*pulse);
          dab(c,'#fff99b',x,y,2.6+1.3*pulse,3.2+1.2*pulse);
        }
        c.restore();
      }
    }
    if(th.dark) {
      for(let j=0;j<30;j++){
        const x=(91*j+23)%W, y=13+(131*j+19)%217;
        sparkle(c,x,y,(1+sin(j*29+t*1.8))*2.1,'#fff8bd');
      }
    }
    const petals = th===T.petal;
    for(let j=0;j<(won?58:petals?26:8);j++){
      const u=(j*.573+t*(j%2?.09:.13))%1;
      const x=(231*j + 76*u + 22*sin(t*1.4+j))%W;
      if(x>425&&x<855)continue;
      const y=(th.dark?1-u:u)*395-6;
      const a=sin(j*1.6+t*2);
      if(th.dark) {
        dab(c,'#ffeac9',x,y,1.6,1.6);
        if(j%3===1)glow(c,x,y,14,14,'#ffae42',.48);
      } else {
        const col = petals ? ['#ffa4a9','#fff1d8'][j%2] : ribbon[j%5];
        dab(c,col,x,y,4.9,abs(a)*2+.5,t*2+j*3);
      }
    }
  }

  // 峠の反対側からも同じ星座が見える。星粒のほとんどは静止画に残す。
  function lastSky(c,th,R) {
    stardust(c,th,R);
    const high=th===T.highsong, low=th===T.burden;
    const center=low?760:627;
    const mistColor=low?'#97deed':high?'#ac8dff':'#68b4e5';
    for(let k=0;k<75;k++){
      const x=R()*W, y=48+.00026*(x-center)**2+R()*73-45;
      glow(c,x,y,35+R()*71,9+R()*49,mistColor,low?.048:.061);
    }
    for(let k=0;k<1260;k++){
      const x=R()*W, y=43+.00026*(x-center)**2+128*(R()+R()-1), r=.27+R()*.82;
      dab(c,tone(k%3?'#dce7fb':'#fedfca',R()*.62),x,y,r,r);
    }
    for(let k=0;k<34;k++){
      const x=R()*W, y=R()*199, r=1+R()**3*3.2;
      sparkle(c,x,y,r,k%2?'#c9f3ff':'#fffad6');
    }
  }

  // 谷を上からたどる。最奥で一本の糸だった川が、町の下でゆったりと広がる。
  // 近景の二人の間に、小さな円い広場を残す。
  function overlook(c,th,R){
    glow(c,640,218,613,87,'#ffb6a0',.72);
    for(let layer=0;layer<2;layer++){
      const color=th.far[layer], snow=tint(th.light,color,layer?.48:.24);
      for(let i=0;i<12;i++){
        const x=i*122-49+R()*40;
        const y=165+layer*43+R()*35-97*((x-640)/640)**2;
        c.save();c.translate(x,y);
        if(x>640)c.scale(-1,1);
        const k=1+R()*.56;c.scale(k,k);
        fill(c,wash(c,0,94,[color,tint(th.mist,color,.52)]),-172,171,-161,94,-90,63,-72,39,-67,42,-10,10,1,0,24,23,35,28,45,43,63,40,121,83,158,151);
        fill(c,tone(th.far[2],.33),-165,104,-72,39,-67,42,-10,10,1,0,-6,29,-18,30,-23,52,-92,97);
        fill(c,tone(snow,.66),-25,18,-10,10,1,0,24,23,35,28,45,43,29,36,27,30,12,19,14,26,-2,11,-9,26,-8,14,-20,21);
        for(let j=0;j<12;j++){
          const u=7+R()*64, v=28+u*.69+R()*17;
          stroke(c,tone(snow,.2),1+R()*4,u,v,u+16+R()*14,v+18+R()*14);
        }
        c.restore();
      }
      glow(c,585,224+34*layer,704,34,th.mist,.41);
    }
    for(let j=0;j<3;j++){
      const hill=x=>261+24*j-((x-630)/640)**2*(123-3*j)+10*sin(x/71+3*j)+3*cos(x/27+3*j);
      under(c,hill,wash(c,153+30*j,300+70*j,[th.far[j+1],tint(th.far[j+1],th.mist,.47)]));
      for(let i=0;i<460;i++){
        const x=R()*W;
        pine(c,x,hill(x)+3,3+R()*(12+j*8)*abs(1-x/640),th.far[j+1],tone(th.mist,.24));
      }
      glow(c,640,241+24*j,488,38,th.mist,.33);
    }
    under(c,x=>270+110*((x-640)/640)**2+6*sin(x/60),wash(c,245,652,colors('b4789d 835384 493868 2e2851 232344')));
    // 遠くの灯りは光点、近い窓は家の形に。川、家、樹列で縮尺を伝える。
    for(let k=0;k<108;k++) {
      const x=260+770*R(), y=266+157*R();
      dab(c,k%2?'#d294ad77':'#4838704d',x,y,17+R()*54,1+R()*3,.08*sin(k));
    }
    const river=new Path2D();
    river.moveTo(652,270);
    river.bezierCurveTo(612,292,528,275,463,301);
    river.bezierCurveTo(353,357,826,268,868,358);
    river.bezierCurveTo(903,424,567,462,483,519);
    river.bezierCurveTo(344,614,776,638,813,750);
    river.lineTo(990,748);
    river.bezierCurveTo(892,549,449,599,535,526);
    river.bezierCurveTo(624,451,960,430,884,353);
    river.bezierCurveTo(818,240,373,347,468,302);
    river.bezierCurveTo(539,276,619,292,652,270);river.closePath();
    c.save();c.lineWidth=1.3;c.strokeStyle='#72436d';c.stroke(river);
    c.fillStyle=wash(c,264,690,colors('ffc48d d892b4 95b2d2 6574bf 292968'));c.fill(river);c.clip(river);
    for(let k=0;k<1013;k++){
      const x=396+R()*538, y=274+R()*360;
      dab(c,k%3?'#ffe8c695':'#f3c2d685',x,y,R()*24,1);
    }
    c.restore();
    glow(c,640,285,380,48,th.mist,.38);
    for(let j=0;j<2;j++){
      const hill=x=>756+55*j-(543-44*j)*Math.sqrt(abs(x-650)/640)+11*sin(x/62+3*j)+8*cos(x/29);
      under(c,hill,wash(c,202+45*j,445+75*j,[th.far[j+2],tint(th.far[j+2],th.mist,.43)]));
      for(let i=0;i<450;i++){
        const x=R()*W, y=hill(x)+R()**4*128;
        if(y>=630)continue;
        pine(c,x,y+5,5+R()*23,tint(th.far[j+2],th.mist,.26*R()),tone(th.mist,.22));
      }
      glow(c,640,315+68*j,488,38,th.mist,.22);
    }
    const windows=[[718,293],[556,301],[473,345],[764,368],[499,395],[794,460],[570,442],[871,305],[248,316],[1032,390]];
    for(const [u,v] of windows){
      const sc=.58+(v-287)/114;
      glow(c,u,v,82*sc,28*sc,'#ffae66',.43);
      for(let i=0;i<19;i++) {
        const x=u+(R()-.5)*120*sc, y=v+(i-9)*sc*1.2;
        if(i%4)cottage(c,th,x,y,sc*(8+R()*7));
        else pine(c,x,y,10*sc+R()*9,th.far[3],th.far[1]);
      }
    }
    for(let side of [-1,1]){
      c.save();c.translate(640,401);c.scale(side,1);
      stroke(c,'#ca8085',6,64,16,172,-13,411,34);
      for(let i=0;i<37;i++){
        const f=i/36, x=64+216*f+131*f*f, y=16-58*f+76*f*f;
        dab(c,'#ffdb8b',x,y,1.6,1.7);
        if(i%2)glow(c,x,y,7,7,'#ffba7d',.67);
      }
      c.restore();
    }
    glow(c,640,397,168,64,'#ff8050',.74);
    dab(c,'#ffd491',640,403,86,22);
    dab(c,'#df8368',640,403,82,20);
    dab(c,'#f5b976',640,403,72,17);
    for(const [x,y,k] of [[553,387,.7],[587,377,.55],[672,374,.53],[722,385,.77],[728,413,.63],[551,411,.44]]){
      pavilion(c,x,y,k);
      glow(c,x,y,28,22,'#ffb543',.46);
    }
    for(let i=0;i<40;i++){
      const x=640+69*cos(i*TAU/40), y=403+15*sin(i*TAU/40);
      dab(c,i%3?'#844460':'#562c53',x,y-2,1.4,2.7);
      dab(c,'#fff076',x,y-4,1.2,1.2);
    }
    const bank=x=>828-17.4*Math.sqrt(abs(640-x))+14*sin(x/63);
    under(c,bank,wash(c,348,642,[th.far[2],'#17193a']));
    for(let side of [-1,1]){
      for(let i=0;i<193;i++){
        const x=640-side*(57+R()*570);
        pine(c,x,bank(x)+8,18+R()*41,th.far[3],tone(th.mist,.18));
      }
    }
    glow(c,640,402,121,55,'#ffba5c',.37);
  }

  // 峠の裏。暗い片側から順番に、手に届かない高さまで石段が上がる。
  const stair=i=>[1031+i*13+22*sin(i*.27),386-6.25*i];
  function nightCrag(c,th,R) {
    const shelter=th===T.nest;
    mountains(c,th,R);
    for(const side of [1,-1]){
      c.save();
      if(side===-1){c.translate(W,0);c.scale(-1,1);}
      const rise=shelter?185:side>0?141:354;
      const slope=x=>max(0,1-x/365);
      const wall=x=>393-rise*slope(x)**1.24+11*sin(x*.024+side)-7*sin(x/19);
      const p=th.leaves;
      under(c,wall,wash(c,393-rise,405,[th.far[2],th.far[3]]));
      for(let x=0;x<365;x+=10+R()*30){
        const y=wall(x);
        pine(c,x,y+9,17+slope(x)*R()*122,th.far[3],tone(th.light,.22));
      }
      for(let x=0;x<334;x+=26+R()*17){
        const y=wall(x)+15+R()*39, h=43+R()*121;
        const rock=wash(c,y,y+h,[tint(th.far[2],th.light,.05+R()*.17),th.far[3]]);
        fill(c,rock,x-60,y+h,x-18,y+5,x+8,y-18,x+42,y+3,x+61,y+h);
        fill(c,tone(th.light,.17),x-18,y+5,x+8,y-18,x+42,y+3,x+12,y+15);
        fill(c,tone(th.far[3],.56),x-60,y+h,x-18,y+5,x+12,y+15,x-9,y+h);
        for(let n=0;n<8;n++){
          const u=x-17+R()*62,v=y+R()*11-6;
          dab(c,p[2+Math.floor(2*R())],u,v,3+R()*12,3+R()*4);
          grass(c,u,v,3+R()*14,5,p[4]);
        }
      }
      if(shelter) {
        // 大きな根の屋根。枝の先に光るしずくを残す。
        for(let k=0;k<4;k++){
          const x=11+43*k, y=114+31*k, d=64-10*k;
          const color=tint(p[0],p[2],.16*k);
          stroke(c,color,d,x-29,417,x-141,y,x-11,-32);
          stroke(c,color,d*.24,x-48,y+9,x+11,y-83,x+143,y-129);
          stroke(c,tone(th.light,.18),3,x-48,y+9,x-10,y-62,x+66,y-86);
          for(let i=0;i<23;i++)
            spray(c,R,x+R()*167-43,y-107+R()*53,24+R()*26,p.slice(0,3),.1);
        }
        for(let i=0;i<21;i++){
          const x=43+R()*303, y=189+R()*78-x*.28;
          stroke(c,p[1],2,x,0,x-6,y*.69,x,y);
          for(let j=0;j<9;j++){
            const r=R()*10+3;
            dab(c,p[j%3+1],x+(j%2?3:-6),y*j/9,r,r*.48,j%2?.69:-.81);
          }
          dab(c,'#aff5cc',x,y,2.1,3);
        }
      } else if(side<0) {
        for(let i=34;i>=0;i--){
          const [u,y]=stair(i),x=W-u,r=36-i*.47;
          fill(c,i%2?'#233456':'#20375a',x-r,y,x+r,y-3,x+r,y+7,x-r,y+7);
          fill(c,tone(th.light,.15),x-r,y,x+r,y-3,x+r-13,y-7,x-r+8,y-5);
          stroke(c,tone(th.light,.21),1.6,x-r,y,x+r,y-3);
          if(i%3===1)spray(c,R,x-r-12,y,14,p,.25);
        }
      }
      for(let i=0;i<50;i++){
        const x=R()*263, y=408+R()*12, h=.3+slope(x);
        spray(c,R,x,y-9,18+h*R()*44,p.slice(0,4),.14);
        if(i%4===0)flower(c,th,x,y,33+R()*44,th.flowers[i%3],R()*24,true);
      }
      if(side>0||shelter)branches(c,th,R,1);
      c.restore();
    }
    glow(c,256,330,334,73,th.light,.15);
  }

  // 谷の底に細くつながる灯。山が離れた隙間からは銀の空が見える。
  function highRidge(c,th,R) {
    glow(c,727,236,403,102,'#f8fdff',.29);
    for(let j=0;j<3;j++){
      const y0=244+j*48, shade=th.far[j];
      const slope=x=>y0-42*cos(x*.006+j)-56*((x-640)/640)**2+12*sin(x/34);
      under(c,slope,wash(c,y0-47,y0+38,[shade,tint(shade,th.mist,.57)]));
      for(let x=-5;x<1320;x+=42+R()*70){
        const y=slope(x)-27-R()*28, r=42+R()*61;
        fill(c,wash(c,y-2,y+109,[shade,tint(shade,th.mist,.54)]),
          x-r,y+115, x-r*.7,y+61, x-r*.46,y+49, x,y, x+r*.26,y+28, x+r*.34,y+26, x+r,y+103);
        fill(c,wash(c,y,y+94,[tone(th.far[3],.5),tone(th.far[3],0)]),x,y,x-r*.46,y+49,x-r*.7,y+61,x-r*.83,y+92,x-13,y+45);
        if(j===0)fill(c,'#ffeef9ab',x,y,x+r*.26,y+28,x+8,y+19,x-1,y+14,x-12,y+24,x-9,y+10);
      }
      for(let k=0;k<29;k++) {
        const x=R()*W, y=y0+R()*29;
        glow(c,x,y,65+R()*194,5+R()*17,th.light,.18);
      }
    }
    // 松林に折れ曲がる集落の灯。夜明け前の青い光の中に、人のいる暖色を少しだけ。
    const road=x=>314+18*sin(x/82)-11*sin(x/38);
    under(c,x=>road(x)-11,wash(c,279,383,[th.far[2],tint(th.far[2],th.mist,.57)]));
    for(let j=0;j<181;j++){
      const x=R()*510;
      pine(c,x,road(x)-5,4+R()*14,th.far[2],tone(th.light,.11));
    }
    for(let j=0;j<89;j++) {
      const x=20+4.8*j, y=road(x)+R()*6;
      const r=.6+R()*1.2;
      dab(c,'#ffe2ad',x,y,r,r);
      if(j%3===0)glow(c,x,y,15,10,'#ffab6b',.46);
      if(j>16&&j<29)cottage(c,th,x,y+R()*13,7+R()*7);
    }
    const near=x=>382-51*((x-615)/615)**2+13*sin(x/97);
    under(c,near,wash(c,347,437,[th.far[3],th.far[2]]));
    for(let j=0;j<310;j++){
      const x=R()*W;
      pine(c,x,near(x)+9,8+R()**2*40*abs((x-640)/640),th.far[3],tone(th.light,.29));
    }
    for(let i=0;i<4;i++){
      const x=900-54*i;
      fill(c,wash(c,13,305,['#bde8ff00','#bde8ff27','#bde8ff09']),x,4,x+18+18*i,4,x-145,293,x-237,293);
    }
  }

  // 小径の先端の岩。足元を一枚の平らな面にして傾いた山と区別する。
  function outcrop(c,th,R){
    const ground=x=>426+7*sin(x/70)+3*cos(x/39);
    under(c,ground,wash(c,415,558,[th.path[2],th.path[1],th.path[0],th.far[3]]));
    for(let j=0;j<550;j++){
      const x=R()*W,y=ground(x)+5+R()*100;
      dab(c,tone(th.path[j%3],.32),x,y,3+R()*39,1+R()*3.4,-.03);
    }
    for(let j=0;j<290;j++) {
      const x=R()*W;
      grass(c,x,ground(x)+R()*16,3+R()*17,5,th.field[j%3]);
    }
    const verge=x=>522+7*cos(x/79)+3*sin(x/21);
    under(c,verge,th.far[3]);
    for(let x=-33;x<W+62;x+=53+R()*53){
      const y=verge(x), w=72+R()*54;
      fill(c,wash(c,y,y+179,[th.far[2],th.leaves[0]]), x-8,y,x+w*.78,y-2,x+w,y+21,x+w+22,H,x-25,H);
      fill(c,tone(th.far[1],.62),x-8,y,x+w*.78,y-3,x+w*.56,y+23,x+w*.32,y+26,x-9,y+93);
      stroke(c,th.path[0],2,x-8,y,x+w*.71,y-3);
    }
    for(let j=0;j<92;j++){
      const x=R()*W; spray(c,R,x,verge(x)+41+R()*72,18+R()*44,th.leaves.slice(0,4),.12);
    }
    for(let j=0;j<133;j++) {
      const x=R()*W;
      flower(c,th,x,verge(x)+R()*62+15,8+R()*21,th.flowers[j%4],4+R()*6,true);
    }
  }

  // あそび野の向こうの川。遊ぶ場所が変わっても対岸の家はそのまま。
  function orchard(c,th,R) {
    village(c,th,R);
    const bank=x=>371+12*cos(x/99)+7*sin(x/28);
    under(c,bank,wash(c,356,424,['#cef0cb','#6dc2bf','#3c94aa']));
    for(let i=0;i<594;i++){
      const x=R()*W, y=bank(x)+1+R()*42;
      dab(c,i%3?'#fffbcd80':'#338e9d70',x,y,1+R()*18,.4+R()*.96);
    }
    for(let j=0;j<2;j++){
      const ground=x=>386+j*22+14*sin(x/93+1.4*j)-32*((x-640)/640)**2;
      const color=j?'#7dac56':'#b4ce57';
      under(c,ground,wash(c,372,431,[color,th.far[3]]));
      for(let i=0;i<592;i++){
        const x=R()*W, y=ground(x)+R()*18, r=.7+R()*1.8;
        dab(c,i%7===0?th.field[3]:th.flowers[j*2+(i%5===0?0:1)],x,y,r,r*.72);
      }
    }
    for(let i=0;i<19;i++){
      const x=i%2?R()*124:W-R()*142,y=352+(i-9)*4,h=25+R()*49;
      stroke(c,'#806353',.075*h,x,y,x+3,y-h*.55);
      const pink=i%3===0;
      for(let j=0;j<9;j++){
        const a=TAU*j/9, u=x+h*.24*cos(a), v=y-h*.72+h*.19*sin(a);
        const p=pink?['#bd6a73','#f68b80','#ffd0ac']:['#36876b','#7aac4b','#bee451'];
        dab(c,p[sin(a)>.2?0:1],u,v,h*.25,h*.26);
        for(let k=0;k<8;k++)dab(c,p[2],u+(R()-.5)*h*.39,v-.18*h+R()*6,3+R()*3,2+R()*3);
      }
    }
    glow(c,1022,271,332,201,th.light,.29);
  }

  function trailWind(c,th,t,w) {
    if(th===T.backtrail&&w?.ents?.find(e=>e.id==='lantern')?.a.light) {
      // 点いた肩の灯りが、階段の縁をすくい上げる。
      glow(c,1112,298,243,152,'#ffd766',.46);
      for(let j=0;j<22;j++){
        const [x,y]=stair(j),r=36-j*.47;
        stroke(c,'#ffe989',2,x-r,y-3,x+r,y);
        if(j%3===1)glow(c,x-r,y,40,20,'#ffb94c',.6+.21*sin(j-t*2));
      }
    }
    // 葉先のしずく、常夜の道を飛ぶ蛍
    const wet=th===T.nest;
    for(let j=0;j<(wet?20:35);j++){
      const side=j%2?1:-1, u=(t*.35+j*.156)%1;
      const x=640+side*(285+(j*127)%312)+sin(t*.61+j)*(wet?1:27);
      const y=wet?106+u*u*274:136+(j*139)%243+14*sin(t*.8+3*j);
      const a=wet?sin(u*Math.PI):.5+.5*sin(j+t*1.2);
      if(wet) stroke(c,tone('#a9fddf',a*.42),1.2,x,y,x,y-11*u);
      else if(j%3)glow(c,x,y,13,13,'#affa83',.48*a);
      dab(c,wet?'#c9fbdc':'#eeff9e',x,y,1.9*a,(wet?3.4:1.9)*a);
    }
  }

  function fieldWind(c,th,t,area) {
    if(area===1) {
      for(let j=0;j<19;j++) {
        const x=38+64*j, y=556+12*sin(t+j*130);
        const u=(t*.37+j*.373)%1;
        dab(c,'#73d8d5a8',x,y,47,9);
        c.beginPath(); c.ellipse(x,y,36*u,7*u,0,0,TAU);
        c.strokeStyle=tone(th.light,1-u);c.lineWidth=2;c.stroke();
      }
    } else if(area===2) {
      for(let j=0;j<37;j++) {
        const x=j*36+1, y=528+12*cos(x/123);
        stroke(c,'#986359',2,x,y,x+36,528+12*cos((x+36)/123));
        fill(c,ribbon[j%5],x+3,y,x+32,y,x+13+4*sin(t*2+j),y+25);
      }
    }
    for(let j=0;j<6;j++) {
      const x=175+(j*863)%1004+56*sin(t*.62+j*1.3);
      const y=394+14*sin(t*2.6+j)+49*sin(t*.62-j*4);
      const dx=1+5*abs(sin(t*8.9+j));
      for(const side of [-1,1]){
        dab(c,j%2?'#ff9f48':'#fffce5',x+side*dx,y-2,dx,4,side*-.66);
        dab(c,j%2?'#e87349':'#ffe792',x+side*dx*.67,y+2,dx*.6,2,-side*-.66);
      }
      dab(c,'#80504f',x,y,1,2);
    }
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
    if(th===T.highsong) {
      lastSky(bg,th,rng(614));
      overlook(bg,th,rng(th.seed+12));
      grain(bg,.18);
      return {back:bg.canvas,front:fg.canvas,ridge,th};
    }
    const mountain=th===T.backtrail||th===T.nest||th===T.burden;
    if(mountain||th===T.twinkling)lastSky(bg,th,rng(614));
    if (th===T.moonfest) stardust(bg,th,rng(th.seed+21));
    if (th===T.burden) highRidge(bg,th,rng(th.seed+18));
    else if(mountain) nightCrag(bg,th,rng(th.seed+18));
    else if (th.wood) forest(bg, th, r);
    else if (th.peaks) {
      if (th.dark) stardust(bg, th, rng(th.seed + 19));
      mountainPass(bg, th, rng(th.seed + 25));
    }
    else {
      mountains(bg, th, rng(th.seed + 18));
      if (th===T.wildflowers)orchard(bg, th, rng(th.seed + 35));
      else if (th.crops) farmland(bg, th, rng(th.seed + 35));
      else if (th.gorge) riverbank(bg, th, rng(th.seed + 35));
      else if (!th.festival || th===T.petal) village(bg, th, rng(th.seed + 35));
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
    if (th.festival) market(bg,th,rng(th.seed+38));
    else if (!th.peaks&&!mountain) {
      if (th.cover || th.wood || th.evening || th.gorge || name === 'morning') branches(bg, th, rng(th.seed + 13), 1);
      if (!th.mill) branches(bg, th, rng(th.seed + 47), -1);
    }
    if(th===T.burden)outcrop(fg,th,rng(th.seed+81));
    else {
      edge(fg, th, rng(th.seed + 81));
      foot(fg, th, rng(th.seed + 83));
    }
    if (th.crops || th.gorge || th.peaks) borderGarden(fg, th, rng(th.seed + 113));
    if (th.festival && th!==T.straw) square(fg,th,rng(th.seed+124));
    if (th===T.twinkling) {
      // 石畳の象嵌に空の色をうつす。灯りは手前に溜まり、二人の足元までひとつの輪になる。
      for(let j=0;j<96;j++){
        const u=TAU*j/96, x=640+614*cos(u), y=496+68.7*sin(u);
        if(j%3===0)glow(fg,x,y,24,16,'#f79a8a',.5);
        dab(fg,j%3===0?'#fff7c8':'#fde5ba',x,y,3.7,1.55,u*.06);
        if(j%3===0)sparkle(fg,x,y,3.5,'#fff8d2');
      }
    }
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
  function wind(c, name, t, front, w) {
    const th = T[name] || day;
    c.save(); c.lineCap = 'round';
    if(th===T.highsong) {
      if(!front)for(let i=0;i<61;i++){
        const x=(i*71+143)%W, y=46+(i*97)%149;
        const pulse=.5+.5*sin(t*1.2+i*7);
        sparkle(c,x,y,.5+2.4*pulse,'#fff4d1');
        if(i<26) {
          const u=TAU*i/26;
          dab(c,'#ffffbe',640+79*cos(u),403+19*sin(u),1.1+pulse,1+pulse);
        }
      }
      c.restore();return;
    }
    if (th.festival&&!front&&th!==T.straw) decorations(c,th,t,w);
    if (th.crops || th.gorge || th.peaks) {
      if (front) lowerWeather(c, th, t);
      else upperWeather(c, name, t, w);
    }
    if (!front) {
      if(th===T.backtrail||th===T.nest)trailWind(c,th,t,w);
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
      if (!th.dark && !th.cover && !th.crops && !th.gorge && !th.festival) {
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
      if(th===T.wildflowers)fieldWind(c,th,t,w?.area);
      if((!th.festival||th.crops)&&th!==T.burden)for (let j = 0; j < 26; j++) {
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
