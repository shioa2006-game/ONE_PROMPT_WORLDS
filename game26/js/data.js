// REALMFORGE IV — REALMS ／ 定義（品・勢力・都市・道・建物・格）
// ブラウザでも node でも読めるように globalThis.RF4 に載せる。
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};

  // ---- 品 ----
  // base: 相場の基準（金）。role: 画面での説明に使う。
  const GOODS = {
    grain:   { name: '麦',   base: 2,  color: '#d9b44a', role: '食べもの。どの都市も、兵も食べる' },
    timber:  { name: '木材', base: 2,  color: '#9a6a3a', role: '街の格上げ・建物に使う' },
    iron:    { name: '鉄',   base: 3,  color: '#7d8a96', role: '鍛冶場で武具になる' },
    arms:    { name: '武具', base: 7,  color: '#b5463c', role: '兵を集めるのに要る。戦の起きた国が高く買う' },
    wool:    { name: '羊毛', base: 2,  color: '#e8e2d0', role: '機織り場で織物になる' },
    cloth:   { name: '織物', base: 7,  color: '#8f5fb5', role: '大きな都市のぜいたく品。あると税がふえる' },
    crystal: { name: '星晶', base: 14, color: '#5ccfe6', role: '星のかけら。王都への格上げに要る' }
  };
  const GOOD_IDS = Object.keys(GOODS);

  // ---- 格（都市の大きさ）----
  const LEVELS = [
    null,
    { name: '村',     pop: 600,  tax: 10, caravans: 1, slots: 1, prodMul: 1.0 },
    { name: '町',     pop: 1300, tax: 20, caravans: 2, slots: 3, prodMul: 1.3 },
    { name: '城市',   pop: 2400, tax: 28, caravans: 2, slots: 4, prodMul: 1.6 },
    { name: '大都市', pop: 3800, tax: 44, caravans: 3, slots: 5, prodMul: 1.9 },
    { name: '王都',   pop: 5600, tax: 66, caravans: 3, slots: 6, prodMul: 2.2 }
  ];
  // 格上げに要るもの（L → L+1）
  const UPGRADE = {
    1: { timber: 40, gold: 80 },
    2: { timber: 60, iron: 20, gold: 200 },
    3: { timber: 80, cloth: 30, gold: 400 },
    4: { crystal: 15, cloth: 40, gold: 700 }
  };
  const UPGRADE_GAIN = {
    1: '隊商が2つに・建物の区画が3つに・税が倍に',
    2: '麦がもっと取れる・区画が4つに・兵を多く置ける',
    3: '隊商が3つに・区画が5つに・税が大きくふえる',
    4: '湾岸でいちばんの都になる。諸侯の目が変わる'
  };

  // ---- 建物（プレイヤーの都市だけ。AI の都市は数値で表す）----
  const BUILDINGS = {
    farm:     { name: '麦畑',     max: 3, cost: { timber: 10, gold: 30 },           desc: '麦 +8／月', land: ['plains', 'coast'] },
    market:   { name: '市場',     max: 1, cost: { timber: 20, gold: 60 },           desc: '隊商 +1・税 +20%' },
    smithy:   { name: '鍛冶場',   max: 2, cost: { timber: 20, iron: 10, gold: 60 }, desc: '鉄を武具に変える（1つで月10まで）' },
    weaver:   { name: '機織り場', max: 2, cost: { timber: 20, gold: 60 },           desc: '羊毛を織物に変える（1つで月10まで）' },
    barracks: { name: '兵舎',     max: 1, cost: { timber: 30, iron: 10, gold: 80 }, desc: '兵の強さ +25%・置ける兵 +10隊' },
    walls:    { name: '城壁',     max: 3, cost: { timber: 30, gold: 80 },           desc: '守りが固くなる（×1.5 → ×2 → ×2.5）。区画を使わない', costUp: { iron: 15 }, noSlot: true },
    shipyard: { name: '造船所',   max: 1, cost: { timber: 40, gold: 80 },           desc: '海の隊商の積み荷 +50%', port: true }
  };
  const BUILD_ORDER = ['farm', 'market', 'smithy', 'weaver', 'barracks', 'walls', 'shipyard'];
  const WALL_MUL = [1, 1.5, 2, 2.5];

  // ---- 勢力 ----
  // aggr: 攻める気、trade: 交易の好み（友好の上がりやすさ）、honor: 約束を守る、iso: よそ者への冷たさ
  const FACTIONS = {
    player:   { name: 'リーヴェル家', short: 'リーヴェル', lord: 'あなた', color: '#2f62b8', light: '#a8c2ee', race: '人間',
                aggr: 0, trade: 1, honor: 1, iso: 0, quality: 1.0,
                gold: 150, stock: { grain: 60, timber: 10 } },
    march:    { name: '黒鉄の辺境伯領', short: '辺境伯', lord: '辺境伯ヴォルグ', color: '#962b2b', light: '#e6a7a0', race: '人間',
                aggr: 0.9, trade: 0.5, honor: 0.3, iso: 0.2, quality: 1.2,
                gold: 320, stock: { grain: 40, iron: 30, arms: 70, wool: 10 },
                desc: '北東の鉄の国。兵が強く、領地を広げようとしている。麦が足りない。' },
    dwarves:  { name: '山の王国', short: 'ドワーフ', lord: '山王ブロム', color: '#bd7424', light: '#f0c890', race: 'ドワーフ',
                aggr: 0.15, trade: 0.8, honor: 0.95, iso: 0.1, quality: 1.25,
                gold: 260, stock: { grain: 30, iron: 60, arms: 30 },
                desc: '北の山の鉄と武具の国。麦と木材が足りない。約束を重んじる。' },
    elves:    { name: '森の都', short: 'エルフ', lord: '森の女王エリアンナ', color: '#2e8048', light: '#a6dcb2', race: 'エルフ',
                aggr: 0.1, trade: 0.7, honor: 0.85, iso: 0.35, quality: 1.15,
                gold: 220, stock: { timber: 60, grain: 20 },
                desc: '西の古森の民。木材が豊か。麦と織物を欲しがる。戦好きを嫌う。' },
    republic: { name: '湾の商人共和国', short: '共和国', lord: '総督マルコ', color: '#6c4aa3', light: '#cbb6ec', race: '人間',
                aggr: 0.05, trade: 1.3, honor: 0.5, iso: 0, quality: 0.9,
                gold: 520, stock: { cloth: 30, grain: 30, wool: 20 },
                desc: '湾の東の豊かな港。羊毛を織物にして売る。商いを何より好む。' },
    milden:   { name: 'ミルデン', short: 'ミルデン', lord: 'ミルデンの町長', color: '#a3873c', light: '#e8d699', race: '人間',
                aggr: 0, trade: 0.9, honor: 0.7, iso: 0, quality: 0.9, minor: true,
                gold: 90, stock: { grain: 90 },
                desc: '川上の麦の町。小さく、兵は少ない。' },
    harst:    { name: 'ハースト', short: 'ハースト', lord: 'ハーストの羊飼い頭', color: '#5f7d8f', light: '#b9cdd8', race: '人間',
                aggr: 0, trade: 0.9, honor: 0.7, iso: 0.05, quality: 0.95, minor: true,
                gold: 90, stock: { wool: 40, grain: 10 },
                desc: '東の丘の羊の町。羊毛が余っている。' },
    celesta:  { name: 'セレスタ', short: 'セレスタ', lord: '星晶の巫女', color: '#2f9db5', light: '#a8e2ec', race: '人間',
                aggr: 0, trade: 0.8, honor: 0.8, iso: 0.2, quality: 1.0, minor: true,
                gold: 60, stock: { crystal: 12, grain: 6 },
                desc: '北の谷で星晶を掘る小さな村。' }
  };
  const FACTION_IDS = Object.keys(FACTIONS);

  // ---- 都市 ----
  // prod: 1か月の産出（その都市の初めの格のとき）。conv: 工房（AI の都市）from を to に変える量／月。
  const CITIES = {
    rievel:   { name: 'リーヴェル',   epi: '川口の港村',     f: 'player',   x: 640,  y: 600, L: 1, port: true,  land: 'plains',   prod: { grain: 18 }, walls: 0, gar: 3, style: 'human' },
    milden:   { name: 'ミルデン',     epi: '川上の麦の町',   f: 'milden',   x: 720,  y: 405, L: 2, port: false, land: 'plains',   prod: { grain: 24 }, walls: 1, gar: 4, style: 'human' },
    sylvarie: { name: 'シルヴァリエ', epi: '古森の都',       f: 'elves',    x: 250,  y: 400, L: 3, port: false, land: 'forest',   prod: { timber: 32, grain: 3 }, walls: 1, gar: 10, style: 'elf', capital: true },
    lothen:   { name: 'ロセン',       epi: '入り江の木こり村', f: 'elves',  x: 330,  y: 725, L: 1, port: true,  land: 'coast',    prod: { timber: 14, grain: 3 }, walls: 0, gar: 3, style: 'elf' },
    khazmar:  { name: 'カズマール',   epi: '深き鉱の砦',     f: 'dwarves',  x: 430,  y: 165, L: 2, port: false, land: 'mountain', prod: { iron: 14 }, walls: 2, gar: 7, style: 'dwarf' },
    duran:    { name: 'ドゥラン',     epi: '山の門',         f: 'dwarves',  x: 745,  y: 170, L: 3, port: false, land: 'mountain', prod: { iron: 20 }, conv: { from: 'iron', to: 'arms', n: 8 }, walls: 3, gar: 14, style: 'dwarf', capital: true },
    celesta:  { name: 'セレスタ',     epi: '星晶の谷',       f: 'celesta',  x: 1010, y: 100, L: 1, port: false, land: 'highland', prod: { crystal: 5, grain: 2 }, walls: 0, gar: 2, style: 'village' },
    galvan:   { name: 'ガルヴァン',   epi: '黒鉄の城',       f: 'march',    x: 1330, y: 190, L: 3, port: false, land: 'mountain', prod: { iron: 12, grain: 2 }, conv: { from: 'iron', to: 'arms', n: 10 }, walls: 2, gar: 14, style: 'march', capital: true },
    torn:     { name: 'トルン',       epi: '辺境の砦',       f: 'march',    x: 1040, y: 330, L: 2, port: false, land: 'plains',   prod: { grain: 10 }, walls: 1, gar: 8, style: 'march' },
    brennick: { name: 'ブレニック',   epi: '丘の羊の町',     f: 'march',    x: 1445, y: 445, L: 2, port: false, land: 'hills',    prod: { wool: 12, grain: 7 }, walls: 1, gar: 4, style: 'march' },
    harst:    { name: 'ハースト',     epi: '羊飼いの丘',     f: 'harst',    x: 1035, y: 535, L: 2, port: false, land: 'hills',    prod: { wool: 18, grain: 5, timber: 4 }, walls: 1, gar: 4, style: 'human' },
    porta:    { name: 'ポルタ・セレナ', epi: '湾の商都',     f: 'republic', x: 1205, y: 690, L: 4, port: true,  land: 'coast',    prod: { grain: 5 }, conv: { from: 'wool', to: 'cloth', n: 12 }, walls: 1, gar: 8, style: 'republic', capital: true },
    marea:    { name: 'マレア',       epi: '灯台の島',       f: 'republic', x: 880,  y: 775, L: 2, port: true,  land: 'island',   prod: { grain: 11 }, walls: 1, gar: 3, style: 'republic' }
  };
  const CITY_IDS = Object.keys(CITIES);
  const START_KNOWN = ['rievel', 'milden', 'sylvarie', 'lothen', 'duran', 'marea', 'porta', 'galvan'];

  // ---- 道（陸路・海路）----
  // [a, b, 'land'|'sea', まがり（長さに対する横ずれ）]
  const ROADS = [
    ['rievel', 'milden', 'land', -0.14],
    ['rievel', 'sylvarie', 'land', 0.10],
    ['rievel', 'lothen', 'land', 0.12],
    ['rievel', 'harst', 'land', 0.16],
    ['milden', 'sylvarie', 'land', -0.12],
    ['milden', 'duran', 'land', 0.10],
    ['milden', 'torn', 'land', -0.10],
    ['milden', 'harst', 'land', 0.10],
    ['sylvarie', 'lothen', 'land', 0.10],
    ['sylvarie', 'khazmar', 'land', -0.12],
    ['khazmar', 'duran', 'land', -0.10],
    ['duran', 'celesta', 'land', -0.14],
    ['celesta', 'galvan', 'land', -0.10],
    ['galvan', 'torn', 'land', 0.10],
    ['galvan', 'brennick', 'land', 0.12],
    ['torn', 'harst', 'land', -0.12],
    ['brennick', 'harst', 'land', 0.10],
    ['brennick', 'porta', 'land', -0.10],
    ['harst', 'porta', 'land', 0.12],
    ['rievel', 'marea', 'sea', 0.18],
    ['marea', 'porta', 'sea', 0.16],
    ['rievel', 'porta', 'sea', 0.16],
    ['lothen', 'marea', 'sea', 0.3]
  ];

  // 2次ベジェで道の形をつくる（シミュレーションの距離と、地図の線の両方に使う）
  function buildEdges() {
    const edges = [];
    const adj = {};
    CITY_IDS.forEach(id => { adj[id] = []; });
    ROADS.forEach((r, i) => {
      const A = CITIES[r[0]], B = CITIES[r[1]];
      const dx = B.x - A.x, dy = B.y - A.y;
      const L = Math.hypot(dx, dy);
      const cx = (A.x + B.x) / 2 - dy * r[3], cy = (A.y + B.y) / 2 + dx * r[3];
      const n = Math.max(8, Math.round(L / 18));
      const pts = [];
      for (let k = 0; k <= n; k++) {
        const t = k / n, u = 1 - t;
        pts.push([u * u * A.x + 2 * u * t * cx + t * t * B.x, u * u * A.y + 2 * u * t * cy + t * t * B.y]);
      }
      const cum = [0];
      for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      const e = { i, a: r[0], b: r[1], type: r[2], bend: r[3], cx, cy, pts, cum, len: cum[cum.length - 1] };
      edges.push(e);
      adj[r[0]].push(e);
      adj[r[1]].push(e);
    });
    return { edges, adj };
  }
  const EG = buildEdges();

  // 辺の上の位置（from の端から d 進んだ点）
  function edgePoint(e, from, d) {
    let dd = from === e.a ? d : e.len - d;
    dd = Math.max(0, Math.min(e.len, dd));
    const c = e.cum;
    let k = 1;
    while (k < c.length - 1 && c[k] < dd) k++;
    const t = (dd - c[k - 1]) / Math.max(1e-6, c[k] - c[k - 1]);
    const p = e.pts[k - 1], q = e.pts[k];
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0]) + (from === e.a ? 0 : Math.PI)];
  }

  // 速さ（地図の単位／日）
  const SPEED = { caravanLand: 32, caravanSea: 44, armyLand: 20, armySea: 30 };

  // 1x のとき 1日 = 何秒
  const DAY_SEC = 0.4;
  const MONTH = 30;

  // 勝利・敗北
  const CROWN_NEED = 7;          // 勢力圏がこの数で、諸侯会議が開かれる
  const COUNCIL_MONTHS = 4;      // 予告から会議まで
  const MARCH_CROWN = 7;         // 辺境伯の直轄＋臣従がこの数で敗北

  // 兵
  const RECRUIT = { gold: 15, arms: 5 };   // 1隊（100人）あたり
  const MERC = { gold: 40 };               // 傭兵 1隊（武具なしで雇える）
  // 贈り物で上げられる友好の上限（その先は、交易と頼みで信頼を得る）
  const GIFT_CAP = 50;
  const UPKEEP = { grain: 0.5, gold: 0.5 }; // 1隊・1か月あたり

  RF4.data = {
    GOODS, GOOD_IDS, LEVELS, UPGRADE, UPGRADE_GAIN, BUILDINGS, BUILD_ORDER, WALL_MUL,
    FACTIONS, FACTION_IDS, CITIES, CITY_IDS, START_KNOWN, ROADS, EDGES: EG.edges, ADJ: EG.adj,
    edgePoint, SPEED, DAY_SEC, MONTH, CROWN_NEED, COUNCIL_MONTHS, MARCH_CROWN, RECRUIT, MERC, GIFT_CAP, UPKEEP
  };
})(typeof window !== 'undefined' ? window : globalThis);
