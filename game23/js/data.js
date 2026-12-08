// REALMFORGE I — TOWN ／ ゲームの定義（資源・建物・相性・景観・段階・目標）。
// ここは数値と文言だけを置く。処理は sim.js、見た目は models.js / render.js。
(function (root) {
  'use strict';
  const RF = root.RF = root.RF || {};

  RF.N = 56;      // 地図の一辺（マス）
  RF.VT = 16;     // 1マスあたりのボクセル数

  RF.GOODS = {
    wood: { n: '木材' }, plank: { n: '板材' }, stone: { n: '石材' }, tool: { n: '道具' },
    fish: { n: '魚' }, wheat: { n: '小麦' }, flour: { n: '小麦粉' }, bread: { n: 'パン' },
    ore: { n: '鉄鉱石' }, wool: { n: '羊毛' }, cloth: { n: '布' }, ale: { n: 'エール' }
  };
  RF.GOOD_ORDER = ['wood', 'plank', 'stone', 'tool', 'fish', 'wheat', 'flour', 'bread', 'ore', 'wool', 'cloth', 'ale'];
  // 交易所での売値（買値は 2.5 倍）
  RF.PRICE = { wood: 1, plank: 3, stone: 2, tool: 12, fish: 2, wheat: 2, flour: 3, bread: 4, ore: 3, wool: 4, cloth: 10, ale: 6 };

  // 街の段階。need を満たして広場（庁舎）を建て替えると次へ進む。
  RF.TIERS = [
    { name: '集落', hall: '焚き火の広場' },
    { name: '村', hall: '集会所', need: { pop: 12 }, cost: { wood: 30 }, time: 6 },
    { name: '町', hall: '市庁舎', need: { pop: 40, l3: 4 }, cost: { plank: 40, stone: 40, gold: 100 }, time: 8 },
    { name: '都市', hall: '大市庁舎', need: { pop: 90, l4: 4 }, cost: { plank: 60, stone: 80, tool: 15, gold: 400 }, time: 10 }
  ];

  // 王城は3段階で築く（1段目は建設時の費用）
  RF.CASTLE = [null,
    { name: '王城の礎', cost: { stone: 80, plank: 40, gold: 200 }, time: 10 },
    { name: '王城の主塔', cost: { stone: 100, plank: 50, tool: 20, gold: 400 }, time: 12 },
    { name: '王城', cost: { stone: 80, plank: 40, tool: 20, cloth: 15, gold: 600 }, time: 14 }
  ];

  // 家の段階
  RF.HOUSE = {
    names: ['', '小屋', '木の家', '町屋', '石の館'],
    cap: [0, 2, 4, 6, 9],
    tax: [0, 0.5, 0.8, 1.4, 2.4],          // 住民1人あたり 金貨/分
    maxByTier: [2, 3, 4, 4],
    needs: { 2: ['water', 'food'], 3: ['market', 'faith', 'bread'], 4: ['tavern', 'cloth', 'appeal'] },
    appealNeed: 4
  };
  RF.NEED_NAME = {
    road: '道', water: '井戸', food: '食べもの', market: '市場', faith: '礼拝堂', bread: 'パン',
    tavern: '酒場', cloth: '布', appeal: '景観'
  };

  RF.FOOD_PER_SEC = 1 / 75;   // 住民1人が1秒に食べる量
  RF.STORE_BASE = 60;         // 広場の保管量（資源ごと）
  RF.STORE_ADD = 60;          // 倉庫1棟ごとの追加

  // 建物。size=マス、tier=解放段階、cat=建設バーの分類、bt=建設秒。
    // 生産：workers・in・out・time（秒）。資源頼み：res・rad・norm（norm 個で 100%）。
    // keep：材料をこの数だけ残して使う（建設やパンづくりの分を食いつぶさないため）。
  // 暮らし：svc・rad。noroad=道がなくても働く。
  const B = RF.B = {
    center: { name: '焚き火の広場', size: 3, cat: 'none', store: true },

    house: { name: '家', size: 1, tier: 0, cat: 'life', cost: { wood: 4 }, bt: 3,
      desc: '住民が移り住む。暮らしが満たされると、ひとりでに建て替わる。' },
    well: { name: '井戸', size: 1, tier: 0, cat: 'life', cost: { wood: 5 }, bt: 3, svc: 'water', rad: 5.5,
      desc: 'まわりの家に水を届ける。' },
    market: { name: '市場', size: 2, tier: 1, cat: 'life', cost: { plank: 16, stone: 6, gold: 30 }, bt: 6, workers: 2, svc: 'market', rad: 6.5,
      desc: 'まわりの家に品物を届ける。' },
    chapel: { name: '礼拝堂', size: 2, tier: 1, cat: 'life', cost: { plank: 12, stone: 20, gold: 40 }, bt: 7, workers: 1, svc: 'faith', rad: 7.5,
      desc: 'まわりの家に安らぎを届ける。' },
    tavern: { name: '酒場', size: 2, tier: 2, cat: 'life', cost: { plank: 20, stone: 12, gold: 60 }, bt: 7, workers: 2, svc: 'tavern', rad: 6.5, uses: 'ale', useTime: 14,
      desc: 'エールがあれば、まわりの家に憩いを届ける。' },

    fisher: { name: '漁師小屋', size: 2, tier: 0, cat: 'food', cost: { wood: 8 }, bt: 4, workers: 2, out: { fish: 2 }, time: 7, res: 'water', rad: 3.5, norm: 12,
      desc: '魚をとる。まわりの水面が広いほど、はかどる。' },
    farm: { name: '農場', size: 2, tier: 1, cat: 'food', cost: { wood: 10, plank: 4 }, bt: 5, workers: 2, out: { wheat: 3 }, time: 10, res: 'field', rad: 3.5, norm: 8,
      desc: '小麦を育てる。近くに「畑」を広げるほど、はかどる。' },
    windmill: { name: '風車', size: 2, tier: 1, cat: 'food', cost: { plank: 10, stone: 8 }, bt: 6, workers: 1, in: { wheat: 2 }, out: { flour: 2 }, time: 7,
      desc: '小麦を挽いて、小麦粉にする。' },
    bakery: { name: 'パン屋', size: 2, tier: 1, cat: 'food', cost: { plank: 10, stone: 8 }, bt: 5, workers: 2, in: { flour: 1 }, out: { bread: 3 }, time: 8,
      desc: '小麦粉からパンを焼く。パンは魚の2倍、腹もちがいい。' },
    brewery: { name: '醸造所', size: 2, tier: 2, cat: 'food', cost: { plank: 14, stone: 10, tool: 2 }, bt: 6, workers: 2, in: { wheat: 2 }, out: { ale: 2 }, time: 9, keep: { wheat: 10 },
      desc: '小麦からエールを仕込む。パンのために、小麦は10残して使う。' },

    woodcutter: { name: 'きこり小屋', size: 2, tier: 0, cat: 'mat', cost: { wood: 6 }, bt: 4, workers: 2, out: { wood: 2 }, time: 7, res: 'tree', rad: 3.5, norm: 9,
      desc: '木材を切り出す。まわりの木が多いほど、はかどる。' },
    store: { name: '倉庫', size: 2, tier: 0, cat: 'mat', cost: { wood: 14 }, bt: 5, store: true,
      desc: '資源の届け先になり、蓄えられる量も増える。近くの工房は運ぶ手間が減る。' },
    quarry: { name: '石切り場', size: 2, tier: 1, cat: 'mat', cost: { wood: 14 }, bt: 5, workers: 3, out: { stone: 2 }, time: 9, res: 'rock', rad: 3.5, norm: 3,
      desc: '石材を切り出す。岩場のそばに建てる。' },
    sawmill: { name: '製材所', size: 2, tier: 1, cat: 'mat', cost: { wood: 12, stone: 4 }, bt: 5, workers: 2, in: { wood: 2 }, out: { plank: 2 }, time: 7, keep: { wood: 15 },
      desc: '木材を挽いて、板材にする。建設のために、木材は15残して使う。' },
    mine: { name: '鉱山', size: 2, tier: 2, cat: 'mat', cost: { wood: 12, plank: 12 }, bt: 7, workers: 3, out: { ore: 2 }, time: 9, res: 'ore', rad: 3.5, norm: 2,
      desc: '鉄鉱石を掘る。赤茶けた鉱脈のそばに建てる。' },
    smithy: { name: '鍛冶屋', size: 2, tier: 2, cat: 'mat', cost: { plank: 14, stone: 16 }, bt: 6, workers: 2, in: { ore: 2, wood: 1 }, out: { tool: 1 }, time: 9, keep: { wood: 15 },
      desc: '鉄鉱石と木材から道具を打つ。木材は15残して使う。' },
    pasture: { name: '牧場', size: 2, tier: 2, cat: 'mat', cost: { wood: 14, plank: 6 }, bt: 5, workers: 1, out: { wool: 2 }, time: 9, res: 'grass', rad: 2.5, norm: 12,
      desc: '羊毛を刈る。まわりに空いた草地が広いほど、はかどる。' },
    weaver: { name: '織物工房', size: 2, tier: 2, cat: 'mat', cost: { plank: 14, stone: 6, tool: 2 }, bt: 6, workers: 2, in: { wool: 2 }, out: { cloth: 1 }, time: 8,
      desc: '羊毛から布を織る。' },
    trade: { name: '交易所', size: 2, tier: 2, cat: 'mat', cost: { plank: 20, gold: 50 }, bt: 6, workers: 1,
      desc: '余った資源を売り、足りない資源を買える。' },

    lamp: { name: '街灯', size: 1, tier: 1, cat: 'deco', cost: { wood: 2, gold: 4 }, bt: 1.5, noroad: true, drag: true,
      desc: '夜の街を照らす。まわりの景観がよくなる。' },
    garden: { name: '花壇', size: 1, tier: 1, cat: 'deco', cost: { gold: 8 }, bt: 1.5, noroad: true, drag: true,
      desc: 'まわりの景観がよくなる。' },
    fountain: { name: '噴水', size: 1, tier: 2, cat: 'deco', cost: { stone: 16, gold: 60 }, bt: 4, noroad: true,
      desc: 'まわりの景観がとてもよくなる。' },
    statue: { name: '竜の像', size: 1, tier: 2, cat: 'deco', cost: { stone: 10, tool: 2, gold: 50 }, bt: 4, noroad: true,
      desc: 'まわりの景観がよくなる。' },
    wall: { name: '城壁', size: 1, tier: 2, cat: 'deco', cost: { stone: 2 }, bt: 1.5, noroad: true, drag: true,
      desc: 'なぞって築く。となり合うとつながる。まわりの景観が少しよくなる。' },
    tower: { name: '見張り塔', size: 1, tier: 2, cat: 'deco', cost: { stone: 14, plank: 4 }, bt: 4, noroad: true,
      desc: '城壁とつながる塔。' },
    gate: { name: '門', size: 1, tier: 2, cat: 'deco', cost: { stone: 8, plank: 4 }, bt: 3, noroad: true, onRoad: true,
      desc: '道の上に建てる。城壁とつながり、人は通り抜ける。' },

    mage: { name: '魔術師の塔', size: 2, tier: 3, cat: 'land', cost: { stone: 40, plank: 20, tool: 10, gold: 300 }, bt: 12, workers: 1, aura: 5.5,
      desc: 'まわりの工房や小屋が 25% はかどる。' },
    cathedral: { name: '大聖堂', size: 3, tier: 3, cat: 'land', cost: { stone: 80, plank: 40, tool: 15, gold: 400 }, bt: 14, workers: 2, svc: 'faith', rad: 13.5,
      desc: '広い範囲の家に安らぎを届ける。まわりの景観もよくなる。' },
    castle: { name: '王城', size: 4, tier: 3, cat: 'land', cost: RF.CASTLE[1].cost, bt: 10, noroad: true, unique: true,
      desc: '街の完成を告げる城。礎を置き、3段階で築きあげる。' }
  };
  for (const k in B) B[k].id = k;

  // なぞって置く土地の道具
  RF.PAINT = {
    road: { name: '道', tier: 0, cat: 'road', desc: '地面をなぞって敷く。建物は道に面すると働きだす。水の上は橋になる（木材3）。', free: true },
    cobble: { name: '石畳', tier: 2, cat: 'road', cost: { stone: 1 }, desc: '道を石畳にする。歩くのが速くなり、景観もよくなる。' },
    field: { name: '畑', tier: 1, cat: 'road', desc: '農場の近くの草地をなぞって耕す。明るい草地はよく実る。', free: true },
    tree: { name: '植樹', tier: 1, cat: 'road', cost: { gold: 2 }, desc: '木を植える。景観がよくなり、きこりの助けにもなる。' },
    erase: { name: '取り壊し', tier: 0, cat: 'road', desc: '建物・道・畑・木を取りのぞく。建物は費用の半分が戻る。' }
  };

  RF.CATS = [
    { id: 'road', name: '道と土地' },
    { id: 'life', name: '住まいと暮らし' },
    { id: 'food', name: '食べもの' },
    { id: 'mat', name: '資材と工房' },
    { id: 'deco', name: '飾りと守り' },
    { id: 'land', name: '名所' }
  ];
  RF.CAT_ITEMS = {
    road: ['p:road', 'p:cobble', 'p:field', 'p:tree', 'p:erase'],
    life: ['house', 'well', 'market', 'chapel', 'tavern'],
    food: ['fisher', 'farm', 'windmill', 'bakery', 'brewery'],
    mat: ['woodcutter', 'store', 'quarry', 'sawmill', 'mine', 'smithy', 'pasture', 'weaver', 'trade'],
    deco: ['lamp', 'garden', 'fountain', 'statue', 'wall', 'tower', 'gate'],
    land: ['mage', 'cathedral', 'castle']
  };

  // 相性：a の建物の近く（すき間 r マス以内）に near があると効果が出る。
  // near は建物の種類の配列、または地形（'water' / 'crystal'）。
  RF.COMBOS = [
    { id: 'waterwheel', name: '水車の製材所', a: 'sawmill', near: 'water', r: 1, eff: 0.5, text: '水辺の製材所は水車がまわり、50% はかどる。' },
    { id: 'lumber', name: '材木通り', a: 'sawmill', near: ['woodcutter'], r: 3, eff: 0.25, text: 'きこり小屋の近くの製材所は 25% はかどる。' },
    { id: 'windfield', name: '麦畑の風車', a: 'windmill', near: ['farm'], r: 3, eff: 0.25, text: '農場の近くの風車は 25% はかどる。' },
    { id: 'millbake', name: '粉ひき横丁', a: 'bakery', near: ['windmill'], r: 3, eff: 0.4, text: '風車の近くのパン屋は 40% はかどる。' },
    { id: 'fishmarket', name: '魚河岸', a: 'fisher', near: ['market'], r: 4, eff: 0.3, text: '市場の近くの漁師小屋は 30% はかどる。' },
    { id: 'plaza', name: 'にぎわい広場', a: 'market', near: ['well', 'fountain'], r: 2, rad: 2, text: '井戸や噴水のそばの市場は、遠くの家まで届く。' },
    { id: 'prayer', name: '祈りの庭', a: 'chapel', near: ['garden'], r: 1, rad: 2, text: '花壇に面した礼拝堂は、遠くの家まで届く。' },
    { id: 'forge', name: '山の鍛冶場', a: 'smithy', near: ['mine'], r: 4, eff: 0.4, text: '鉱山の近くの鍛冶屋は 40% はかどる。' },
    { id: 'woolweave', name: '羊と織り手', a: 'weaver', near: ['pasture'], r: 3, eff: 0.4, text: '牧場の近くの織物工房は 40% はかどる。' },
    { id: 'freshale', name: 'できたての一杯', a: 'tavern', near: ['brewery'], r: 3, rad: 2, text: '醸造所の近くの酒場は、遠くの家まで届く。' },
    { id: 'harbor', name: '川港', a: 'trade', near: 'water', r: 1, price: 0.5, text: '水辺の交易所は舟が着き、売値が 50% 上がる。' },
    { id: 'resonance', name: '魔晶の共鳴', a: 'mage', near: 'crystal', r: 3, rad: 3, text: '魔晶のそばの魔術師の塔は、力が遠くまで届く。' }
  ];

  // 景観：まわり r マスにあると、家の景観が v 変わる（同じ種類は cap 個まで数える）
  RF.APPEAL = {
    garden: { v: 1, r: 2.5, cap: 2, n: '花壇' }, lamp: { v: 0.5, r: 2.5, cap: 2, n: '街灯' },
    fountain: { v: 2, r: 3.5, cap: 1, n: '噴水' }, statue: { v: 1.5, r: 3.5, cap: 1, n: '竜の像' },
    chapel: { v: 1, r: 4.5, cap: 1, n: '礼拝堂' }, cathedral: { v: 2, r: 7.5, cap: 1, n: '大聖堂' },
    castle: { v: 2, r: 8.5, cap: 1, n: '王城' }, market: { v: 0.5, r: 3.5, cap: 1, n: '市場' },
    wall: { v: 0.5, r: 2.5, cap: 1, n: '城壁' }, mage: { v: 1, r: 4.5, cap: 1, n: '魔術師の塔' },
    tree: { v: 0.25, r: 2.5, cap: 4, n: '木立' }, water: { v: 0.5, r: 2.5, cap: 1, n: '水辺' },
    cobble: { v: 0.5, r: 1.5, cap: 1, n: '石畳' },
    smithy: { v: -2, r: 3.5, cap: 1, n: '鍛冶屋' }, mine: { v: -2, r: 3.5, cap: 1, n: '鉱山' },
    quarry: { v: -1.5, r: 3.5, cap: 1, n: '石切り場' }, sawmill: { v: -1, r: 2.5, cap: 1, n: '製材所' },
    brewery: { v: -0.5, r: 2.5, cap: 1, n: '醸造所' }
  };
  RF.APPEAL_KEYS = Object.keys(RF.APPEAL);
  // 建物の種類 → 景観の種類
  RF.APPEAL_OF = {
    garden: 'garden', lamp: 'lamp', fountain: 'fountain', statue: 'statue', chapel: 'chapel', cathedral: 'cathedral',
    castle: 'castle', market: 'market', wall: 'wall', tower: 'wall', gate: 'wall', mage: 'mage',
    smithy: 'smithy', mine: 'mine', quarry: 'quarry', sawmill: 'sawmill', brewery: 'brewery'
  };

  // 目標の道しるべ。状態だけを見て、順に自動で進む。t は「その段階のうちの話」で、街が先の段階へ進んでいれば済みとみなす。
  const count = (S, t) => { let n = 0; for (const b of S.blds) if (b.type === t && b.built >= 1) n++; return n; };
  // 建てている最中のものも数える（置いた手ごたえを、すぐ目標に返すため）
  const placed = (S, t) => { let n = 0; for (const b of S.blds) if (b.type === t) n++; return n; };
  const houses = (S, l) => { let n = 0; for (const b of S.blds) if (b.type === 'house' && b.built >= 1 && b.lvl >= l) n++; return n; };
  RF.count = count; RF.houses = houses;
  // 広場からいちばん近い岩・鉱脈（目標の「見る」ボタンで、その場所へ視点を運ぶ）
  const nearFeat = (S, f) => { let b = null, bd = 1e9; for (let i = 0; i < RF.N * RF.N; i++) if (S.feat[i] === f) { const x = i % RF.N, y = (i / RF.N) | 0, d = Math.hypot(x - S.cx, y - S.cy); if (d < bd) { bd = d; b = [x, y]; } } return b; };
  RF.GOALS = [
    { id: 'road', t: 0, text: '「道」で、広場から道を4マスのばす', hint: '下の「道と土地」から道を選び、地面をなぞる。',
      prog: S => [S.stats.roads, 4] },
    { id: 'house', t: 0, text: '道ぞいに「家」を3軒建てる', hint: '家は道に面していると、住民がやって来る。', gift: { wood: 10 },
      prog: S => [placed(S, 'house'), 3] },
    { id: 'wood', t: 0, text: '森のそばに「きこり小屋」を建てる', hint: '置く前に「はかどり」が見える。木が多い場所ほど高い。道でつなぐのを忘れずに。',
      prog: S => [placed(S, 'woodcutter'), 1] },
    { id: 'fish', t: 0, text: '水辺に「漁師小屋」を建てる', hint: '住民は食べものがないと増えない。',
      prog: S => [placed(S, 'fisher'), 1] },
    { id: 'well', t: 0, text: '家の近くに「井戸」を掘り、家を「木の家」に育てる', hint: '水と食べものが届くと、家（小屋）はひとりでに「木の家」へ建て替わる。', gift: { gold: 20 },
      prog: S => [houses(S, 2), 1] },
    { id: 'tier1', t: 0, text: '人口12人で、広場を「集会所」に建て替える', hint: '焚き火の広場をクリックして「建て替える」。', gift: { gold: 30 },
      prog: S => [S.tier >= 1 ? 12 : Math.min(S.pop, 12), 12], done: S => S.tier >= 1 },
    { id: 'stone', t: 1, text: '「石切り場」と「製材所」を建てる', hint: '石切り場は灰色の岩場のそばに。製材所は木材を板材にする。', at: S => nearFeat(S, 2), atName: '岩場',
      prog: S => [Math.min(1, placed(S, 'quarry')) + Math.min(1, placed(S, 'sawmill')), 2] },
    { id: 'bread', t: 1, text: '「畑・農場・風車・パン屋」でパンを焼く', hint: '農場の近くに畑をなぞる。小麦 → 小麦粉 → パンと運ばれていく。', gift: { gold: 30 },
      prog: S => [Math.min(1, S.stats.made.bread || 0), 1] },
    { id: 'l3', t: 1, text: '「市場」と「礼拝堂」を建て、家を「町屋」に育てる', hint: '市場・礼拝堂・パンが届いた木の家は、町屋に建て替わる。', gift: { gold: 40 },
      prog: S => [houses(S, 3), 1] },
    { id: 'tier2', t: 1, text: '町屋4軒・人口40人で「市庁舎」に建て替える', hint: '集会所をクリックして「建て替える」。',
      prog: S => S.tier >= 2 ? [80, 80] : [Math.min(S.pop, 40) + Math.min(houses(S, 3), 4) * 10, 80], done: S => S.tier >= 2,
      label: S => '町屋 ' + Math.min(houses(S, 3), 4) + '/4・人口 ' + Math.min(S.pop, 40) + '/40' },
    { id: 'tool', t: 2, text: '「鉱山」と「鍛冶屋」で道具をつくる', hint: '鉱山は赤茶けた鉱脈のそばに。川の向こうには橋を架けて渡る。', at: S => nearFeat(S, 3), atName: '鉱脈', gift: { gold: 50 },
      prog: S => [Math.min(1, S.stats.made.tool || 0), 1] },
    { id: 'goods', t: 2, text: '布とエールをつくり、「酒場」をひらく', hint: '牧場 → 織物工房で布。醸造所 → 酒場でエール。',
      prog: S => [Math.min(1, S.stats.made.cloth || 0) + Math.min(1, S.stats.made.ale || 0) + Math.min(1, count(S, 'tavern')), 3] },
    { id: 'l4', t: 2, text: '景観をととのえ、家を「石の館」に育てる', hint: '花壇・噴水・街灯・木立・石畳で景観が上がる。鍛冶屋や鉱山のそばは下がる。', gift: { gold: 80 },
      prog: S => [houses(S, 4), 1] },
    { id: 'tier3', t: 2, text: '石の館4軒・人口90人で「大市庁舎」に建て替える', hint: '市庁舎をクリックして「建て替える」。',
      prog: S => S.tier >= 3 ? [180, 180] : [Math.min(S.pop, 90) + Math.min(houses(S, 4), 4) * 22.5, 180], done: S => S.tier >= 3,
      label: S => '石の館 ' + Math.min(houses(S, 4), 4) + '/4・人口 ' + Math.min(S.pop, 90) + '/90' },
    { id: 'castle', text: '「王城」の礎を置く', hint: '「名所」から王城を選ぶ。4×4マスの広い土地がいる。',
      prog: S => [count(S, 'castle'), 1] },
    { id: 'crown', text: '王城を完成させる', hint: '王城をクリックして、主塔、仕上げと築きあげる。',
      prog: S => [S.won ? 3 : (S.castleLvl || 0), 3], done: S => !!S.won }
  ];

  RF.TOWN_NAMES = ['リヴェンホルム', 'ブランブル', 'エルダーミア', 'ストーンフォード', 'ミルヘイヴン', 'ウィロウデル', 'アッシュベリー', 'フェアウォーター', 'ソーンウィック', 'ハニーブルック'];
  RF.FOLK_NAMES = ['アルド', 'ベラ', 'コリン', 'ダナ', 'エルム', 'フィン', 'グレタ', 'ハンナ', 'イーヴォ', 'ユナ', 'カイ', 'リラ', 'ミロ', 'ネル', 'オーリ',
    'ペトラ', 'クイル', 'ローザ', 'サム', 'テオ', 'ウナ', 'ヴェラ', 'ウィル', 'ヤン', 'ゾエ', 'ブラム', 'シグ', 'トビ', 'マヤ', 'ルカ', 'エダ', 'ノア', 'ピム', 'セラ', 'オト'];
})(typeof window !== 'undefined' ? window : globalThis);
