/* 夜光図譜 — 生きものの定義（光の届く距離・図譜の文章）。描画は plates.js / giants.js */
(function (root) {
  'use strict';
  const YZ = root.YZ = root.YZ || {};
  const U = YZ.U;

  /*
   * r     … 灯ったとき、隣へ光が飛び移る距離
   * hit   … 光を受けとめる大きさ（大きな生きものほど遠くから届く）
   * delay … 受けとってから灯るまでの間（ドミノのような「ポン、ポン」の間合い）
   * col   … 灯の色
   * w,h   … 絵の大きさ（ワールド単位） / ax,ay … 絵の中の根もと位置（0..1）
   * ly    … 根もとから光の中心までの高さ（h に対する割合）
   * grow  … 'floor' は岩に生える、'float' は水中に漂う
   */
  const K = YZ.KINDS = {
    // --- 一の海：月のとどく浅瀬
    lily: { fig: 1, name: 'ウミユリ', latin: 'Crinoidea', zone: 0, r: 158, hit: 20, delay: .07, col: '#ffb27a', w: 150, h: 210, ax: .5, ay: .97, ly: .74, grow: 'floor', up: 0.82, sway: 9, vars: 3,
      note: '花のようで、花ではない。流れに腕をひろげて、降ってくる光を食べる。' },
    coral: { fig: 2, name: 'エダサンゴ', latin: 'Acropora', zone: 0, r: 146, hit: 26, delay: .07, col: '#ff7f8e', w: 170, h: 150, ax: .5, ay: .95, ly: .58, grow: 'floor', up: 0.35, sway: 1.5, vars: 3,
      note: '枝の先のひとつぶずつが、別の夢を見ている。灯ると、同じ夢になる。' },
    anem: { fig: 3, name: 'イソギンチャク', latin: 'Actiniaria', zone: 0, r: 132, hit: 24, delay: .06, col: '#8fe8c8', w: 130, h: 110, ax: .5, ay: .95, ly: .62, grow: 'floor', up: 0.3, sway: 6, vars: 2,
      note: 'さわると閉じる。灯すと、ひらく。' },
    fan: { fig: 4, name: 'ウミウチワ', latin: 'Gorgonia', zone: 0, r: 172, hit: 36, delay: .08, col: '#c58cff', w: 210, h: 210, ax: .5, ay: .97, ly: .56, grow: 'floor', up: 0.5, sway: 6, vars: 2,
      note: '海がそよぐとき、最初に気づくのはこの網の目だ。' },
    pen: { fig: 5, name: 'ウミエラ', latin: 'Pennatulacea', zone: 0, r: 144, hit: 18, delay: .06, col: '#ffd76a', w: 90, h: 190, ax: .5, ay: .97, ly: .64, grow: 'floor', up: 0.8, sway: 10, vars: 2,
      note: 'だれかが置き忘れた羽根ペン。まだ、何も書かれていない。' },

    // --- 二の海：藻の森
    kelp: { fig: 6, name: 'オオウキモ', latin: 'Macrocystis', zone: 1, r: 138, hit: 20, delay: .05, col: '#b7e85a', w: 120, h: 96, ax: .16, ay: .5, ly: 0, grow: 'strand', sway: 6, vars: 2,
      note: '一日に、おとなの腕ほども伸びる。森はいつも、昨日より高い。' },
    comb: { fig: 7, name: 'クシクラゲ', latin: 'Ctenophora', zone: 1, r: 165, hit: 24, delay: .07, col: '#7fe9ff', w: 90, h: 130, ax: .5, ay: .5, ly: 0, grow: 'float', sway: 4, vars: 2,
      note: '八本の櫛で水をとかす。とかされた水は、虹の色になる。' },
    nocti: { fig: 8, name: '夜光虫', latin: 'Noctiluca', zone: 1, r: 74, hit: 10, delay: .015, col: '#4fb8ff', w: 46, h: 46, ax: .5, ay: .5, ly: 0, grow: 'float', sway: 5, vars: 3,
      note: 'ひとつでは見えない。おどろくと、いっせいに光る。' },
    basket: { fig: 9, name: 'カイロウドウケツ', latin: 'Euplectella', zone: 1, r: 184, hit: 26, delay: .09, col: '#e9f6ff', w: 100, h: 250, ax: .5, ay: .98, ly: .6, grow: 'floor', up: 0.8, sway: 2, vars: 2,
      note: 'ガラスで編まれた籠。中には、二匹の小さな海老が住んでいることがある。' },
    ascid: { fig: 10, name: 'オオグチボヤ', latin: 'Megalodicopia', zone: 1, r: 136, hit: 24, delay: .07, col: '#ffc9e4', w: 110, h: 150, ax: .5, ay: .97, ly: .7, grow: 'floor', up: 0.75, sway: 4, vars: 2,
      note: '大きな口をあけて待っている。笑っているように見えるのは、見る人の都合。' },

    // --- 三の海：大断崖
    salp: { fig: 11, name: 'サルパ', latin: 'Salpida', zone: 2, r: 112, hit: 16, delay: .03, col: '#ff9f5e', w: 78, h: 54, ax: .5, ay: .5, ly: 0, grow: 'float', sway: 3, vars: 2,
      note: '透きとおった樽が、手をつないで流れていく。先頭も最後尾も知らない。' },
    port: { fig: 12, name: '沈んだ客船の窓', latin: 'Navis mersa', zone: 2, r: 96, hit: 14, delay: .028, col: '#ffe0a0', w: 44, h: 44, ax: .5, ay: .5, ly: 0, grow: 'fixed', sway: 0, vars: 1,
      note: 'ずっと昔に消えた灯。だれかが帰ってくるのを待つように、順番に点く。' },
    gorgon: { fig: 13, name: 'テヅルモヅル', latin: 'Gorgonocephalus', zone: 2, r: 176, hit: 34, delay: .09, col: '#ff8ac0', w: 210, h: 170, ax: .5, ay: .93, ly: .5, grow: 'floor', up: 0.4, sway: 5, vars: 2,
      note: '腕がふたつに分かれ、その先がまたふたつに分かれ、数えた人はまだいない。' },
    atolla: { fig: 14, name: 'ムラサキカムリクラゲ', latin: 'Atolla', zone: 2, r: 205, hit: 28, delay: .08, col: '#b06bff', w: 130, h: 150, ax: .5, ay: .36, ly: 0, grow: 'float', sway: 6, vars: 2,
      note: 'おそわれると光の輪をまわして助けを呼ぶ。深海の、非常ベル。' },

    // --- 四の海：くじらの谷
    tube: { fig: 15, name: 'ハオリムシ', latin: 'Riftia', zone: 3, r: 138, hit: 22, delay: .05, col: '#ff5a55', w: 156, h: 190, ax: .5, ay: .97, ly: .78, grow: 'floor', up: 0.8, sway: 5, vars: 3,
      note: '口も胃もない。海の底のあたたかさだけで、生きている。' },
    harp: { fig: 16, name: 'タテゴトカイメン', latin: 'Chondrocladia', zone: 3, r: 196, hit: 40, delay: .1, col: '#dfe8ff', w: 230, h: 200, ax: .5, ay: .97, ly: .55, grow: 'floor', up: 0.8, sway: 2, vars: 2,
      note: 'だれも弾かない竪琴。灯が通ると、いちどだけ鳴る。' },
    osedax: { fig: 17, name: 'ホネクイハナムシ', latin: 'Osedax', zone: 3, r: 116, hit: 16, delay: .045, col: '#ffa0b8', w: 90, h: 110, ax: .5, ay: .96, ly: .72, grow: 'floor', up: 0.4, sway: 7, vars: 2,
      note: '骨に咲く花。大きな命のあとに、小さな命がにぎわう。' },
    snail: { fig: 18, name: 'ウロコフネタマガイ', latin: 'Chrysomallon', zone: 3, r: 122, hit: 20, delay: .06, col: '#ffcf6b', w: 96, h: 76, ax: .5, ay: .93, ly: .5, grow: 'floor', up: 0.0, sway: 0, vars: 2,
      note: '鉄のうろこをまとった巻貝。熱い水のそばで、のんびりしている。' },

    // --- 列にくわわる仲間
    fish: { fig: 19, name: 'ハダカイワシ', latin: 'Myctophidae', zone: 0, r: 106, hit: 12, delay: 0, col: '#8fdcff', w: 50, h: 26, ax: .5, ay: .5, ly: 0, grow: 'fish', vars: 3,
      note: 'おなかに星座をもつ魚。灯をもらうと、ついてくる。' },
    jelly: { fig: 20, name: 'オワンクラゲ', latin: 'Aequorea', zone: 1, r: 106, hit: 16, delay: 0, col: '#7dffb8', w: 66, h: 84, ax: .5, ay: .36, ly: 0, grow: 'fish', vars: 1, ring: 340,
      note: '灯ると、かさのふちから大きな光の輪がひろがる。遠くの友だちに、よく見える。' },
    squid: { fig: 21, name: 'ホタルイカ', latin: 'Watasenia', zone: 2, r: 106, hit: 14, delay: 0, col: '#6f9bff', w: 70, h: 32, ax: .5, ay: .5, ly: 0, grow: 'fish', vars: 1, beam: 900,
      note: '灯ると、泳いでいる方へまっすぐ光を射る。どこまで届いたかは、本人も知らない。' },

    // --- 出会うもの
    gulper: { fig: 22, name: 'フクロウナギ', latin: 'Eurypharynx', zone: 2, r: 120, hit: 40, delay: .05, col: '#ff9ad0', w: 420, h: 220, ax: .5, ay: .5, ly: 0, grow: 'beast', vars: 1,
      note: 'なんでも飲みこむが、灯だけは苦手。くすぐったいらしい。' },
    anko: { fig: 0, name: 'チョウチンアンコウの子', latin: 'Himantolophus', zone: 0, r: 176, hit: 18, delay: 0, col: '#ffc46b', w: 92, h: 78, ax: .5, ay: .5, ly: 0, grow: 'hero', vars: 1,
      note: 'さいごの火を、ひとつ持っている。名前は、ともし。' },

    // --- 紋の灯（門と、巨きなものの体にある）
    lamp: { fig: 0, name: '紋の灯', latin: '', zone: 0, r: 152, hit: 18, delay: .05, col: '#ffd98a', w: 0, h: 0, ax: .5, ay: .5, ly: 0, grow: 'lamp', vars: 0, note: '' }
  };
  for (const k in K) { K[k].key = k; K[k].rgb = U.hex(K[k].col); }

  /** 巨きなもの（図版） */
  YZ.GIANTS = [
    { key: 'turtle', plate: 'I', name: '島を背負うもの', latin: 'Chelonia insularis', fig: 23,
      note: 'あまりに長く眠ったので、背中に森ができた。だれもが、島だと思っていた。' },
    { key: 'nautilus', plate: 'II', name: '時を巻くもの', latin: 'Nautilus aeternus', fig: 24,
      note: 'ひとつ部屋をふやすたびに、ひとつ時代が終わる。いちばん奥の部屋には、海のはじまりがしまってある。' },
    { key: 'ribbon', plate: 'III', name: '帯をひくもの', latin: 'Regalecus lucens', fig: 25,
      note: '海の底と空のあいだを結ぶ、銀の帯。はしからはしまで灯るのを、見た者はいない。' },
    { key: 'whale', plate: 'IV', name: '夜をのむもの', latin: 'Balaena nox', fig: 26,
      note: '海の灯は、このひとの心臓だった。' }
  ];

  /** 番外の図版：石になったもの（仲間の力で灯す）と、沈んだ客船（窓をぜんぶ灯すと、思い出して汽笛を鳴らす） */
  YZ.EXTRAS = {
    flower: { key: 'flower', plate: '番外 一', name: '石の花', latin: 'Clypeaster saxeus', where: '藻の森の おくで、輪のひろがるのを まっている。',
      note: 'ずっと昔の海の、ウニのなかま。まんなかから ひろがる光を、五枚の花びらが おぼえていた。' },
    arrow: { key: 'arrow', plate: '番外 二', name: '石の矢', latin: 'Orthoceras saxeum', where: '大断崖の 手前で、まっすぐな光を まっている。',
      note: 'まっすぐに生きて、まっすぐのまま 石になった貝。いかの、とおい とおい おじいさん。' },
    ship: { key: 'ship', plate: '番外 三', name: '帰りをまつ船', latin: 'Navis reditura', where: '灯が ぜんぶ そろうのを、まっている。',
      note: '最後の窓が灯ったとき、とまっていた時計が、ひとつだけ進んだ。' }
  };

  /** 海域 */
  YZ.ZONES = [
    { name: '月のとどく浅瀬', en: 'Mare Primum', y0: -600, y1: 2760 },
    { name: '藻の森', en: 'Mare Secundum', y0: 2760, y1: 5850 },
    { name: '大断崖', en: 'Mare Tertium', y0: 5850, y1: 9500 },
    { name: 'くじらの谷', en: 'Mare Ultimum', y0: 9500, y1: 12200 }
  ];
  YZ.zoneAt = y => { for (let i = 0; i < 4; i++) if (y < YZ.ZONES[i].y1) return i; return 3; };

  /* 絵と配置の両方で使う形：くじらの輪郭と、客船の窓の位置 */
  const WH = YZ.WHALE = { x0: -1750, x1: 1900 };
  const wt = U.polyline(U.spline([[0, 6], [.08, -10], [.2, -120], [.27, -206], [.4, -330], [.55, -418], [.68, -440], [.8, -400], [.9, -300], [.955, -205], [.985, -110], [.998, -30], [1, 10]].map(q => [q[0] * 1000, q[1]]), 14));
  const wb = U.polyline(U.spline([[0, 66], [.08, 90], [.2, 168], [.34, 270], [.5, 372], [.64, 440], [.76, 452], [.87, 392], [.94, 290], [.98, 170], [.996, 70], [1, 10]].map(q => [q[0] * 1000, q[1]]), 14));
  const find = (pl, s) => { let lo = 0, hi = pl.pts.length - 1; const x = s * 1000; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pl.pts[m][0] <= x) lo = m; else hi = m; } const a = pl.pts[lo], b = pl.pts[hi], t = b[0] > a[0] ? U.sat((x - a[0]) / (b[0] - a[0])) : 0; return a[1] + (b[1] - a[1]) * t; };
  WH.top = s => find(wt, s); WH.bot = s => find(wb, s); WH.x = s => U.lerp(WH.x0, WH.x1, s); WH.P = (s, v) => [WH.x(s), U.lerp(WH.top(s), WH.bot(s), v)];
  WH.eye = WH.P(.795, .56); YZ.WHALE_AT = WH.P;
  YZ.SHIP_PORTS = (() => { const o = []; for (let i = 0; i < 17; i++) o.push([-600 + i * 74, 40]); for (let i = 0; i < 15; i++) o.push([-560 + i * 74, -34]); for (let i = 0; i < 11; i++) o.push([-420 + i * 74, -112]); for (let i = 0; i < 6; i++) o.push([-250 + i * 74, -186]); return o; })();
})(typeof window !== 'undefined' ? window : globalThis);
