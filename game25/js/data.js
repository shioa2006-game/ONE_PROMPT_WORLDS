// REALMFORGE III — GROWTH ／ 定義（資源・建物・都市・脅威・文言）
// ここは数値と文言だけを置く。ルールは sim.js。
(function (root) {
  'use strict';

  // ---- 品物 ----
  // base: 交易での基準の値うち（金貨換算）
  const GOODS = {
    grain:   { name: '麦',     base: 1,   color: '#e8c45a' },
    wood:    { name: '木材',   base: 1.5, color: '#b07a45' },
    stone:   { name: '石材',   base: 2,   color: '#a9adb3' },
    wool:    { name: '羊毛',   base: 2,   color: '#f3efe2' },
    iron:    { name: '鉄',     base: 3,   color: '#7d8a96' },
    glass:   { name: 'ガラス', base: 4,   color: '#8fd6e8' },
    horse:   { name: '馬',     base: 10,  color: '#9a6a44' },
    crystal: { name: '魔晶',   base: 6,   color: '#b98cf0' },
    bread:   { name: 'パン',   base: 2.5, color: '#d9a05b' },
    cloth:   { name: '布',     base: 4,   color: '#d9677a' },
    tools:   { name: '道具',   base: 6,   color: '#c9a36b' },
    gold:    { name: '金貨',   base: 1,   color: '#ffd54a' }
  };
  const GOOD_ORDER = ['grain', 'wood', 'stone', 'bread', 'wool', 'cloth', 'iron', 'tools', 'glass', 'horse', 'crystal'];

  // ---- 家の段階 ----
  const HOUSE = [
    null,
    { name: '小屋',       cap: 3,  tax: 0.012 },
    { name: '木組みの家', cap: 5,  tax: 0.025, up: { gold: 5 },             need: ['bread'],                  range: ['market'] },
    { name: '石の家',     cap: 8,  tax: 0.04, up: { gold: 10 },            need: ['bread', 'cloth'],         range: ['market', 'chapel'] },
    { name: '館',         cap: 12, tax: 0.065, up: { gold: 20 }, need: ['bread', 'cloth', 'tools'], range: ['market', 'chapel'], castle: 2 }
  ];
  // ひとり1日あたりの消費
  const EAT = { grain: 0.045, bread: 0.015, cloth: 0.0045, tools: 0.004 };
  // 倉に置ける数（品ごと）
  const STORE = 150;

  // ---- 自分の街の建物 ----
  // w,h: 占めるマス  jobs: 働き手  prod: 1日あたり（働き手がそろったとき）
  const B = {
    house:   { name: '家', cost: { wood: 4 }, days: 3, w: 1, h: 1, cat: 'live',
               desc: '人が住む。市場や礼拝堂のそばで、暮らしの品がそろうと建て替わる。' },
    field:   { name: '畑', cost: { gold: 4 }, days: 2, w: 1, h: 1, jobs: 1, cat: 'work',
               prod: { grain: 0.55 }, desc: '麦をつくる。川のそばだと 1.5倍。' },
    woodcut: { name: 'きこり小屋', cost: { gold: 8 }, days: 3, w: 1, h: 1, jobs: 2, cat: 'work',
               prod: { wood: 0.55 }, desc: '近くの木から木材をとる。木が多いほどはかどる。' },
    market:  { name: '市場', cost: { wood: 10, stone: 12 }, days: 8, w: 2, h: 2, cat: 'town', max: 2, radius: 5,
               desc: '近くの家が「木組みの家」に育てるようになる。隊商が1つ増え、旅の商人が通るようになる。' },
    bakery:  { name: 'パン屋', cost: { wood: 6, stone: 4 }, days: 4, w: 1, h: 1, jobs: 2, cat: 'work',
               use: { grain: 0.9 }, prod: { bread: 0.7 }, desc: '麦からパンを焼く。パンは家の暮らしの品で、鉱山の町の好物。' },
    weaver:  { name: '機織り小屋', cost: { wood: 8, gold: 10 }, days: 4, w: 1, h: 1, jobs: 2, cat: 'work',
               use: { wool: 0.6 }, prod: { cloth: 0.45 }, desc: '羊毛から布を織る。布は石の家の暮らしの品で、港町が帆に使う。' },
    smithy:  { name: '鍛冶場', cost: { stone: 10, wood: 6 }, days: 5, w: 1, h: 1, jobs: 3, cat: 'work',
               use: { iron: 0.45, wood: 0.15 }, prod: { tools: 0.4 }, desc: '鉄と木材から道具をつくる。道具は森と牧場の町が高く買う。' },
    tower:   { name: '見張り塔', cost: { wood: 6, stone: 6 }, days: 4, w: 1, h: 1, cat: 'guard', max: 2,
               desc: '自警団（強さ 2）が詰める。街道の盗賊を追い払いに出られる。2つまで。' },
    inn:     { name: '隊商宿', cost: { wood: 10, stone: 8, gold: 20 }, days: 5, w: 1, h: 1, cat: 'town', max: 2,
               desc: '隊商が1つ増える。' },
    chapel:  { name: '礼拝堂', cost: { stone: 20, glass: 8 }, days: 10, w: 2, h: 2, cat: 'town', max: 2, radius: 6,
               desc: '近くの家が「石の家」に育てるようになる。ガラス窓が光る。' },
    hall:    { name: '騎士団の館', cost: { stone: 15, wood: 10, gold: 30 }, days: 8, w: 2, h: 2, cat: 'guard', max: 1,
               desc: '騎士（強さ 3）を迎えられる。鉄 3・馬 1・金貨 15 でひとり。' },
    // 飾り（金貨で街をいろどる）
    flowers: { name: '花壇', cost: { gold: 12 }, days: 1, w: 1, h: 1, cat: 'deco', max: 10, radius: 2.5,
               desc: '色とりどりの花壇。そばの家に住める人が 1人ふえる。' },
    fountain:{ name: '噴水', cost: { gold: 60, stone: 6 }, days: 4, w: 1, h: 1, cat: 'deco', max: 3, radius: 4,
               desc: '水しぶきの上がる噴水。そばの家に住める人が 1人ふえる。' },
    statue:  { name: '英雄の像', cost: { gold: 150, stone: 10 }, days: 6, w: 1, h: 1, cat: 'deco', max: 1, radius: 6,
               desc: '谷を守る者たちの像。そばの家に住める人が 2人ふえる。' },
    // 友好の贈り物（各都市から）
    mason:   { name: '石工の工房', cost: {}, days: 4, w: 1, h: 1, cat: 'gift', max: 1, gift: 'dormund',
               desc: 'ドルムンドの石工が住みつく。石材を使う建設が 2割引きになる。' },
    garden:  { name: '森の庭', cost: {}, days: 4, w: 2, h: 2, cat: 'gift', max: 1, gift: 'liefel', radius: 5,
               desc: 'リーフェルの大樹の庭。近くの家に住める人が 2人ふえる。' },
    windmill:{ name: '丘の風車', cost: {}, days: 4, w: 1, h: 1, cat: 'gift', max: 1, gift: 'harden', radius: 4,
               desc: 'ハーデンの風車。近くの畑の麦が 1.4倍になる。' },
    guild:   { name: '港の商館', cost: {}, days: 4, w: 2, h: 2, cat: 'gift', max: 1, gift: 'celes',
               desc: 'セレス港の商館。隊商が1つ増え、交易で受けとる品が 2割ふえる。' },
    star:    { name: '星見の塔', cost: {}, days: 4, w: 1, h: 1, cat: 'gift', max: 1, gift: 'astra',
               desc: 'アストラの魔術師が詰める。街の守りが 4 ふえる。' }
  };
  const BUILD_ORDER = ['house', 'field', 'woodcut', 'market', 'bakery', 'weaver', 'smithy', 'tower', 'inn', 'chapel', 'hall',
    'flowers', 'fountain', 'statue', 'mason', 'garden', 'windmill', 'guild', 'star'];

  // ---- 城（丘の上・段階ごとに築く） ----
  const CASTLE = [
    { name: '物見の塔', cost: { stone: 15, wood: 10 }, days: 10, guard: 2,
      desc: '丘の上に石の塔。騎士団の館を建てられるようになる。' },
    { name: '城壁', cost: { stone: 35, gold: 50 }, days: 12, guard: 4,
      desc: '丘をぐるりと囲む城壁。家が「館」に育てるようになる。' },
    { name: '大広間', cost: { stone: 25, glass: 10, cloth: 8 }, days: 14, guard: 2,
      desc: '旗のはためく大広間。谷じゅうに、この街の名がとどろく。' },
    { name: '王冠の灯', cost: { crystal: 10, glass: 6, gold: 80 }, days: 12, guard: 6,
      desc: '城のいただきに魔晶の灯をともす。夜の谷を照らし、守りを固める。' }
  ];

  // ---- まわりの都市 ----
  // offers: 出せる品 { 品: [1日の産出, 最初の在庫, 上限] }
  // wants: ふだんほしがる品  proj: 普請（順に進む）
  const CITIES = [
    { id: 'dormund', name: 'ドルムンド', kind: '北の鉱山町', road: 'N', pop: 40, style: 'mine',
      color: '#c0563f', intro: '山の斜面に掘られた鉱山の町。石工と鉱夫の町で、食べものはいつも足りない。',
      offers: { stone: [0.65, 30, 70] }, wants: ['grain'],
      proj: [
        { name: '深い坑道', need: { grain: 30, wood: 15 }, gives: '鉄が出るようになる',
          effect: { addOffer: { iron: [0.4, 6, 40] }, wants: ['bread', 'grain', 'wood'] } },
        { name: '大溶鉱炉', need: { bread: 25, wood: 20 }, gives: '鉄と石材がたくさん出るようになる',
          effect: { mul: { iron: 1.7, stone: 1.5 }, wants: ['bread', 'tools'] } }
      ],
      gift: 'mason' },
    { id: 'liefel', name: 'リーフェル', kind: '西の森の町', road: 'W', pop: 35, style: 'forest',
      color: '#5a9a4a', intro: '大きな樹々にかこまれた森の町。木材ならいくらでもあるが、石も道具も足りない。',
      offers: { wood: [0.65, 40, 80] }, wants: ['grain'],
      proj: [
        { name: '水車の製材所', need: { stone: 14, tools: 6 }, gives: '木材がたくさん出るようになる',
          effect: { mul: { wood: 1.8 }, wants: ['grain', 'tools', 'cloth'] } },
        { name: '樹上の灯の祭', need: { bread: 20, cloth: 12 }, gives: '町がにぎわい、旅の商人がふえる',
          effect: { traffic: 1, wants: ['bread', 'cloth'] } }
      ],
      gift: 'garden' },
    { id: 'harden', name: 'ハーデン', kind: '南の丘の牧場町', road: 'S', pop: 35, style: 'farm',
      color: '#d8a64a', intro: 'なだらかな丘に羊が散らばる牧場の町。木が少なく、柵も小屋も建てたがっている。',
      offers: { wool: [0.7, 30, 80] }, wants: ['wood'],
      proj: [
        { name: '大牧場', need: { wood: 22, tools: 6 }, gives: '馬が出るようになる',
          effect: { addOffer: { horse: [0.07, 2, 8] }, wants: ['wood', 'tools', 'bread'] } },
        { name: '羊毛の市', need: { stone: 15, bread: 15 }, gives: '羊毛がたくさん出るようになる',
          effect: { mul: { wool: 1.7 }, wants: ['tools', 'bread'] } }
      ],
      gift: 'windmill' },
    { id: 'celes', name: 'セレス港', kind: '東の海辺の港町', road: 'E', pop: 45, style: 'port',
      color: '#3f7fc0', intro: '白い壁と青い屋根の港町。海の向こうの技でガラスを吹く。帆にする布と、船の木材がほしい。',
      offers: { glass: [0.35, 14, 45] }, wants: ['cloth', 'wood'],
      proj: [
        { name: '灯台', need: { stone: 20, wood: 12 }, gives: 'ガラスがたくさん出るようになる',
          effect: { mul: { glass: 1.8 }, wants: ['cloth', 'wood', 'bread'] } },
        { name: '大きな帆船', need: { wood: 24, cloth: 16 }, gives: '海の向こうの商人が谷をめぐるようになる',
          effect: { traffic: 2, toll: 2, wants: ['cloth', 'bread', 'tools'] } }
      ],
      gift: 'guild' },
    { id: 'astra', name: 'アストラ', kind: '湖の島の魔導都市', road: 'NE', pop: 30, style: 'mage',
      color: '#8a63d2', intro: '湖の島に建つ魔術師たちの都。魔晶を磨くために、澄んだガラスを求めている。',
      offers: { crystal: [0.22, 8, 30] }, wants: ['glass', 'bread'],
      proj: [
        { name: '星見の門', need: { glass: 12, bread: 12 }, gives: '魔晶がたくさん出るようになる',
          effect: { mul: { crystal: 1.8 }, wants: ['glass', 'bread', 'cloth'] } }
      ],
      gift: 'star' }
  ];

  // 友好の段階
  const FRIEND = [
    { name: 'まだ知らない', pts: -1 },
    { name: '顔見知り', pts: 0 },
    { name: '友好', pts: 30 },
    { name: '盟友', pts: 75 }
  ];

  // ---- 脅威 ----
  const THREATS = {
    bandit: { name: '街道の盗賊団', str: 2, road: 'S', at: 0.5,
              desc: '南の街道に居すわり、通る隊商の荷を半分うばう。' },
    troll:  { name: '峠の岩トロル', str: 8, road: 'NE', at: 0.45,
              desc: '北東の峠道をふさぐ大きな岩トロル。倒せば、峠の向こうへ行ける。' },
    dragon: { name: '灰の竜', str: 24,
              desc: '北の灰冠山に眠っていた竜。ときどき谷へ降りてきて、畑や普請を焼く。' }
  };

  // 街の格
  const RANKS = [
    { name: '集落' },
    { name: '村',   pop: 18 },
    { name: '町',   pop: 45, need: ['market'] },
    { name: '都市', pop: 90, need: ['chapel'], castle: 2 },
    { name: '王都' }
  ];

  // 交易のきまり
  const TRADE = {
    cap: 16,          // 隊商1つが運ぶ数
    goldCap: 40,      // 金貨を運ぶときの上限
    goldMul: 0.8,     // 金貨で買うときの割り
    speed: 7,         // 1日に進む距離
    tradeDays: 1.5,   // 都市での取引にかかる日数
    projMul: 1.6,     // 普請に使う品の値うち
    wantMul: 1.1,     // ふだんほしい品の値うち
    fullMul: 0.7,     // たくさん持っている品
    fullAt: 30,
    rushMul: 2,       // 「急ぎ」の品
    recvCapMul: 2     // 受けとる数の上限（cap の倍）
  };

  // 東の峡谷の橋（直すとセレス港へ行ける）
  const BRIDGE = { name: '峡谷の橋', cost: { stone: 20, wood: 15, gold: 20 }, days: 8 };
  // 騎士
  const KNIGHT = { cost: { iron: 3, horse: 1, gold: 15 }, days: 6, max: 6, str: 3 };
  const MILITIA_STR = 2;
  const ALLY_STR = 3;
  const STAR_STR = 4;

  const SEASONS = ['春', '夏', '秋', '冬'];
  const SEASON_DAYS = 20;

  const TOWN_NAME = 'ハルネ';

  const DATA = { GOODS, GOOD_ORDER, HOUSE, EAT, B, BUILD_ORDER, CASTLE, CITIES, FRIEND, THREATS, RANKS, TRADE,
    STORE, BRIDGE, KNIGHT, MILITIA_STR, ALLY_STR, STAR_STR, SEASONS, SEASON_DAYS, TOWN_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  root.RF3_DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
