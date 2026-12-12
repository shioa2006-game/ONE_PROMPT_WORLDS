// まちかけら：ゲームデータ（施設・荷・かけら・章・地図）
// ブラウザでは window.MKDATA、Node では module.exports。
(function (root) {
  'use strict';

  // 荷（運ばれる資源）
  const GOODS = {
    wheat: { name: '麦', color: '#e8c24e' },
    flour: { name: '小麦粉', color: '#f3eee0' },
    bread: { name: 'パン', color: '#c9873c' },
    fish: { name: '魚', color: '#5aa7d6' },
    log: { name: '丸太', color: '#8d5d34' },
    plank: { name: '板', color: '#e0b277' },
    stone: { name: '石', color: '#a3a9b0' },
    wool: { name: '羊毛', color: '#f8f4ea' },
    cloth: { name: '布', color: '#d9657b' },
  };
  const GOOD_ORDER = ['wheat', 'flour', 'bread', 'fish', 'log', 'plank', 'stone', 'wool', 'cloth'];

  // 置き場所の条件
  //   near: まわり8マスに tag が n 個以上
  //   few : まわり8マスの tag が n 個以下
  //   quiet: まわり8マスにうるさい施設がない
  // tag: water forest rock green greenwater open tall noisy field house lumber pasture
  const C = (kind, tag, n, label) => ({ kind, tag, n, label });

  // 施設（かけらを構成するマス）
  //   tall: 背が高い（風車の風通しに数える） noisy: うるさい（家が嫌う）
  //   out/time: 生産物と1個あたりの秒数（★1のとき） in: 加工に使う荷
  //   req: これを満たさないと働かない条件  conds: 満たすたびに★が1つ増える条件
  const TYPES = {
    house: {
      name: '家', short: '家', tall: true, kind: 'house', price: 2,
      conds: [C('quiet', null, 0, '静か（そばにうるさい工房がない）'), C('near', 'greenwater', 1, '緑か水がそば'), C('near', 'house', 1, 'となりに家')],
      desc: 'パンや魚が届くと建て増しされ、住む人が増える。',
    },
    field: {
      name: '麦畑', short: '畑', flat: true, kind: 'prod', out: 'wheat', n: 1, time: 10, price: 2,
      conds: [C('near', 'water', 1, '水がそば'), C('near', 'field', 1, 'となりに畑')],
      desc: '麦を育てる。',
    },
    mill: {
      name: '風車', short: '風車', tall: true, kind: 'proc', in: { wheat: 1 }, out: 'flour', n: 1, time: 4, price: 3,
      conds: [C('few', 'tall', 2, '風通し（まわりの建物2つまで）'), C('near', 'field', 1, '畑がそば')],
      desc: '麦をひいて小麦粉にする。',
    },
    bakery: {
      name: 'パン屋', short: 'パン', tall: true, kind: 'proc', in: { flour: 1 }, out: 'bread', n: 2, time: 6, price: 3,
      conds: [C('near', 'house', 1, '家がそば'), C('near', 'house', 3, '家が3軒そば')],
      desc: '小麦粉からパンを2つ焼く。',
    },
    fishery: {
      name: '漁師小屋', short: '漁', tall: true, kind: 'prod', out: 'fish', n: 1, time: 7, price: 3,
      req: C('near', 'water', 1, '水がそば'),
      conds: [C('near', 'water', 3, '水が3マス'), C('near', 'water', 5, '水が5マス')],
      desc: '水辺で魚をとる。',
    },
    lumber: {
      name: '木こり小屋', short: '木こり', tall: true, noisy: true, kind: 'prod', out: 'log', n: 1, time: 9, price: 3,
      req: C('near', 'forest', 1, '森がそば'),
      conds: [C('near', 'forest', 3, '森が3マス'), C('near', 'forest', 5, '森が5マス')],
      desc: '森の木を切って丸太にする。うるさい。',
    },
    sawmill: {
      name: '製材所', short: '製材', tall: true, noisy: true, kind: 'proc', in: { log: 1 }, out: 'plank', n: 1, time: 5, price: 4,
      conds: [C('near', 'water', 1, '水車がまわる（水がそば）'), C('near', 'lumber', 1, '木こり小屋がそば')],
      desc: '丸太から板をつくる。うるさい。',
    },
    quarry: {
      name: '石切り場', short: '石切', noisy: true, kind: 'prod', out: 'stone', n: 1, time: 10, price: 4,
      req: C('near', 'rock', 1, '岩がそば'),
      conds: [C('near', 'rock', 3, '岩が3マス'), C('near', 'rock', 5, '岩が5マス')],
      desc: '岩山から石を切り出す。うるさい。',
    },
    pasture: {
      name: '牧場', short: '牧場', flat: true, kind: 'prod', out: 'wool', n: 1, time: 11, price: 3,
      conds: [C('near', 'open', 3, '空き地が3マス'), C('quiet', null, 0, '静か（そばにうるさい工房がない）')],
      desc: '羊を飼って羊毛をとる。',
    },
    weaver: {
      name: '機織り小屋', short: '機織', tall: true, kind: 'proc', in: { wool: 1 }, out: 'cloth', n: 1, time: 7, price: 4,
      conds: [C('near', 'pasture', 1, '牧場がそば'), C('near', 'house', 1, '家がそば')],
      desc: '羊毛を織って布にする。',
    },
    market: {
      name: '市場', short: '市場', tall: true, kind: 'market', price: 7, range: 8, cap: 10, carriers: 3,
      desc: '届いた荷をためて、広い範囲の家や工房へ配る。',
    },
    plaza: {
      name: '広場', short: '広場', kind: 'market', fixed: true, range: 7, cap: 8, carriers: 2,
      desc: '街のはじまりの広場。届いた荷をためて、まわりへ配る。',
    },
    grove: { name: '林', short: '林', kind: 'terrain', tags: ['forest', 'green'], price: 1, desc: '森として数える。家の緑にもなる。' },
    pond: { name: '池', short: '池', flat: true, kind: 'terrain', tags: ['water', 'green'], block: true, price: 1, desc: '水として数える。人は通れない。' },
    garden: { name: '花壇', short: '花', flat: true, kind: 'terrain', tags: ['green'], price: 1, desc: '家の緑になる。' },
    bridge: { name: '橋', short: '橋', flat: true, kind: 'bridge', onWater: true, price: 3, desc: '川や池の上に置く。人が渡れる。' },
    bell: { name: '鐘楼', short: '鐘', tall: true, kind: 'bell', price: 0, desc: '谷じゅうに響く鐘。石と板と布で建てる。' },
  };

  // 家の段階
  const HOUSE = {
    pop: [0, 3, 6, 10, 16],
    rent: [0, 1, 2, 4, 7],
    rentHungry: [0, 1, 1, 1, 2],
    // その段階で暮らすのに要る荷（food はパンか魚のどちらか）
    needs: [[], [], ['food'], ['bread', 'fish'], ['bread', 'fish', 'cloth']],
    // その段階へ建て増すときに使う資材
    build: [{}, {}, {}, { plank: 2 }, { stone: 2, plank: 1 }],
    eat: [0, 0, 26, 22, 20], // 何秒ごとに暮らしの荷を1つずつ使うか
    growTime: 6,
    names: ['', '小屋', '家', '二階屋', '屋敷'],
  };

  // かけら（記号→施設）
  const KEY = {
    H: 'house', F: 'field', M: 'mill', B: 'bakery', S: 'fishery', L: 'lumber', W: 'sawmill',
    Q: 'quarry', P: 'pasture', K: 'weaver', R: 'market', g: 'grove', o: 'pond', f: 'garden', b: 'bridge', X: 'bell',
  };
  // tier: 何段階目の土地が開くと市に並ぶか  w: 並びやすさ  adj: 値段の補正
  const T = (id, tier, rows, w, adj) => ({ id, tier, rows, w: w || 1, adj: adj || 0 });
  const TEMPLATES = [
    // はじめの谷
    T('HH', 0, ['HH'], 1.2),
    T('HF', 0, ['HF'], 1),
    T('FFM', 0, ['FF', 'M.'], 1.2),
    T('BH', 0, ['BH'], 1.1),
    T('FM', 0, ['FM'], 0.9),
    T('HfH', 0, ['HfH'], 1),
    T('FoF', 0, ['Fo', '.F'], 0.8),
    T('SH', 0, ['SH'], 1.3),
    T('HHB', 0, ['HH', 'B.'], 1),
    T('FFH', 0, ['FF', '.H'], 0.9),
    T('MB', 0, ['MB'], 0.8, 1),
    T('So', 0, ['So'], 1),
    T('SS', 0, ['SS'], 0.7),
    T('HHf', 0, ['HH', 'f.'], 0.9),
    T('FFFM', 0, ['FFF', '.M.'], 0.8),
    T('BHH', 0, ['BHH'], 0.8),
    T('SHH', 0, ['S.', 'HH'], 1.1),
    T('FMB', 0, ['FMB'], 0.6, 1),
    // 東の森
    T('LH', 1, ['LH'], 1, -2),
    T('LW', 1, ['LW'], 1.1, 1),
    T('WH', 1, ['WH'], 0.9, -2),
    T('LgW', 1, ['Lg', '.W'], 0.9),
    T('HHW', 1, ['HH', '.W'], 0.8, -3),
    T('gH', 1, ['gH'], 0.9),
    T('LL', 1, ['LL'], 0.6),
    T('b', 1, ['b'], 0.7),
    T('HgH', 1, ['HgH'], 0.8),
    T('SgH', 1, ['Sg', '.H'], 0.8),
    T('WFF', 1, ['W.', 'FF'], 0.7, -1),
    T('HHgW', 1, ['HH', 'gW'], 0.6, -2),
    // 南の入り江
    T('Rf', 2, ['Rf'], 0.8),
    T('RH', 2, ['RH'], 0.7),
    T('SSH', 2, ['SSH'], 0.8),
    T('HfoH', 2, ['Hf', 'oH'], 0.8),
    T('SHo', 2, ['SH', '.o'], 0.7),
    T('BHS', 2, ['BHS'], 0.7),
    T('HHHf', 2, ['HHH', '.f.'], 0.8),
    // 北の岩山・西の高原
    T('QH', 3, ['QH'], 0.9, -2),
    T('QQ', 3, ['QQ'], 0.8),
    T('PK', 3, ['PK'], 1, 1),
    T('PPK', 3, ['PP', 'K.'], 0.9),
    T('KHH', 3, ['KHH'], 0.8),
    T('QW', 3, ['QW'], 0.7, -1),
    T('PfH', 3, ['PfH'], 0.7),
    T('QgH', 3, ['Qg', '.H'], 0.6, -1),
  ];
  const BELL = T('X', 9, ['XX', 'XX'], 0);
  const FIRST_OFFERS = ['FFM', 'BH', 'HfH'];

  // 章（目標）
  const CHAPTERS = [
    {
      title: 'はじめのパン', goal: { type: 'bread' }, reward: 15, unlock: [],
      text: '畑で麦を育て、風車で粉にひき、パン屋で焼いて、家までパンを届けよう。',
      done: 'パンが家に届いた！ 食べ物が届いた家は、少しずつ大きくなる。',
    },
    {
      title: '小さな村', goal: { type: 'pop', n: 60 }, reward: 20, unlock: [1],
      text: '家にパンや魚を届けて、人口を60人にしよう。★が多い家ほど、大きく育つ。',
      done: '村になった！ 東の森が開けた。木こり小屋と製材所で、板がつくれる。',
    },
    {
      title: '板張りの家', goal: { type: 'house', lv: 3, n: 3 }, reward: 30, unlock: [2],
      text: '二階屋を3軒建てよう。二階屋には、板2枚と、パンと魚の両方が要る。',
      done: '二階屋が並んだ！ 南の入り江が開けた。市場で荷をまとめて配れる。',
    },
    {
      title: 'にぎわう町', goal: { type: 'pop', n: 300 }, reward: 40, unlock: [3, 4],
      text: '人口を300人にしよう。入り江の魚と市場を使うと、遠くの家にも荷が届く。',
      done: '町になった！ 北の岩山と西の高原が開けた。石と布がつくれる。',
    },
    {
      title: '谷の鐘', goal: { type: 'bell' }, reward: 0, unlock: [],
      text: '鐘楼を建てよう。石・板・布を、鐘楼まで運びこむ。',
      done: '鐘が鳴った。',
    },
  ];
  const BELL_NEED = { stone: 20, plank: 20, cloth: 12 };

  const REGIONS = [
    { name: 'はじまりの谷' },
    { name: '東の森' },
    { name: '南の入り江' },
    { name: '北の岩山' },
    { name: '西の高原' },
  ];

  // 名所：そばに合う施設を置くと★が1つ増える（家は★の上限3）
  const MEISHO = {
    A: { name: '湧き水', tags: ['water', 'green'], boost: ['field', 'house', 'fishery', 'sawmill'], text: '谷でいちばん冷たい水。くじらが通る年は、泡が空へのぼるという。' },
    B: { name: '大樫', tags: ['forest', 'green'], boost: ['house', 'lumber'], text: '谷よりも古い樫の木。枝にかけた布は、色があせない。' },
    C: { name: '魚だまり', tags: ['water'], boost: ['fishery'], text: '入り江の底に、くじらの影が落ちる場所。魚がよく集まる。' },
    D: { name: '白い岩肌', tags: ['rock'], boost: ['quarry'], text: '鐘の石は、ここから切り出すと決まっている。' },
    E: { name: '風の丘', tags: ['green'], boost: ['mill', 'pasture'], text: 'くじらが通るとき、いちばん先に風が変わる丘。' },
    F: { name: '羊飼いの石塚', tags: ['green'], boost: ['pasture', 'weaver', 'house'], text: '昔の羊飼いが積んだ石。てっぺんに小さな鐘の跡がある。' },
  };

  // 地図（tools/mapgen.js で作り、手で整えた）
  // . 草地  , 高原  T 森  ~ 水  ^ 岩  s 砂浜  = 石橋  P 広場  A〜F 名所
  const MAP = [
    ',,,,,,,,,,,,,^^^^...^~^^^^^TTTT......TTT',
    ',,,,,,,,,,,,,..^^^^^^~^^^^^^TTT.T...TTTT',
    ',,,,,T,,,,,,^..^D^^^^~^^^^^^TTTTTT.TTTT.',
    ',,,,,,,,TT,,^^^^^^^.^~^^^^^.T.TTTTTT....',
    ',,,,,,,,TT,,^^^^^^^^^~^^^^^^.TTTTTT.....',
    ',,,,,TT,,,,,,.^^^^^^~^^^^^^^^TTTTTT.....',
    ',,,TTT,,,TT,,.......~........TTTTTTTTTTT',
    ',,,TT,,,,TTT.TT.....~........TTTTTTTTTTT',
    ',,,,,E,,,,,TTTTT...~........TTTTT~~~TTTT',
    ',,,,,,,,,,,,TT.....~...A...TTTTTT~~~TTTT',
    ',,,,,,,,,,,,.......~.......TTTTT~T~~.TTT',
    ',,,~~,,,,,,,,.......~......TTTTTTT...TTT',
    ',,,~~~,,,,,,,...P...=......TTTTTTT.TTTTT',
    ',,,,~,,,,,,,,.......~~...........TTTTTTT',
    ',,,,,,,,,,T,.........~.........B.TTTTTTT',
    ',,,,,,,T,,TT.........~....T.....TTTTTTTT',
    ',,,,,,TF,,,,........~.....TT.....TTTTTTT',
    ',,TTTTTT,,,,..T.....~.....TT......TTT..T',
    ',,,,TTTT,,,,..T....~~..............TTTTT',
    '..,,,,TT,,,...T...~~...............TTTTT',
    '..................~....................T',
    '.................~~ssssss......sss....ss',
    'sssssssss......ss~~~~~~~~~~~.ss~~~ssss~~',
    '~~~~~~~~~ssssss~~~~~~~~~~~~Cs~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ];
  const REGION_MAP = [
    '4444444444444333333333333331111111111111',
    '4444444444444333333333333333111111111111',
    '4444444444443333333333333333111111111111',
    '4444444444443333333333333333111111111111',
    '4444444444443333333333333333311111111111',
    '4444444444444033333333333333311111111111',
    '4444444444444000000000003000011111111111',
    '4444444444440000000000000000011111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000001111111111111',
    '4444444444440000000000000001111111111111',
    '4444444444444000000000000001111111111111',
    '4444444444444000000000000001111111111111',
    '4444444444444000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000000111111111111',
    '4444444444440000000000000001111111111111',
    '2244444444422000002222000000111122211111',
    '2222222222222222222222220000222222222221',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
    '2222222222222222222222222222222222222222',
  ];

  const CONST = {
    W: 40, H: 26,
    DAY: 30,             // 1日の秒数（★の速さ1倍のとき）
    WALK: 2.6,           // 運ぶ人の歩く速さ（マス/秒）
    RANGE: 6,            // 工房・畑の荷が届く道のり（マス）
    IN_CAP: 3,           // 工房の材料置き場
    OUT_CAP: 4,          // できた荷の置き場
    HOUSE_CAP: 2,        // 家の食料置き場（1種類あたり）
    SPEED: [0, 1, 1.5, 2, 2.6], // ★ごとの働く速さ
    START_COINS: 20,
    REROLL: 2,
    MEISHO_REWARD: 8,
    PRICE_A: 0.06,       // 値上がり（買った数に比例）
    PRICE_B: 0.0025,     // 値上がり（買った数の2乗に比例）
  };

  const DATA = { GOODS, GOOD_ORDER, TYPES, HOUSE, KEY, TEMPLATES, BELL, FIRST_OFFERS, CHAPTERS, BELL_NEED, REGIONS, MEISHO, MAP, REGION_MAP, CONST };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.MKDATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
