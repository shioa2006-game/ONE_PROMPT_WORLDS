// 天下大洋 1565 ― ルールの定義（文化圏・特産品・施設・兵種・船・文物・特技）
(function (G) {
  const TT = G.TT || (G.TT = {});

  // 文化圏（文物の系統）
  TT.SPHERES = {
    wa: { n: '和', full: '和（日本）', color: '#c8412f' },
    ka: { n: '華', full: '華（中華）', color: '#d4a017' },
    so: { n: '草原', full: '草原（遊牧）', color: '#8fae4a' },
    is: { n: 'イスラーム', full: 'イスラーム', color: '#2e8b57' },
    te: { n: '天竺', full: '天竺（インド）', color: '#e67e22' },
    na: { n: '南海', full: '南海（東南アジア）', color: '#16a085' },
    eu: { n: '欧羅巴', full: '欧羅巴（ヨーロッパ）', color: '#3a64b0' },
  };
  TT.SPHERE_ORDER = ['wa', 'ka', 'so', 'is', 'te', 'na', 'eu'];

  // 特産品。v=交易価値（交易路1本あたりの上乗せ）。fx=持っているあいだの効果
  TT.GOODS = {
    rice: { n: '米', v: 2, fx: { food: 0.15 }, d: '兵糧の収穫 +15%' },
    wheat: { n: '麦', v: 2, fx: { food: 0.15 }, d: '兵糧の収穫 +15%' },
    horse: { n: '馬', v: 3, fx: { horse: 1.0, cavCost: 0.2 }, d: '牧場の馬が倍に。騎兵の編成費 -20%' },
    iron: { n: '鉄', v: 3, fx: { gunMul: 0.25, infQ: 5 }, d: '鉄砲の生産 +25%。足軽の練度 +5' },
    saltpeter: { n: '硝石', v: 4, fx: { gunMul: 0.4, canMul: 0.3 }, d: '鉄砲の生産 +40%、大砲 +30%' },
    sulfur: { n: '硫黄', v: 3, fx: { gunMul: 0.25 }, d: '鉄砲の生産 +25%' },
    silver: { n: '銀', v: 5, fx: { gold: 0.08 }, d: '金の収入 +8%' },
    gold: { n: '金', v: 5, fx: { gold: 0.06 }, d: '金の収入 +6%' },
    silk: { n: '絹', v: 6, fx: { trade: 0.1 }, d: '交易路の収入 +10%' },
    tea: { n: '茶', v: 4, fx: { loyal: 6 }, d: '全都市の民心 +6' },
    porcelain: { n: '陶磁器', v: 6, fx: { work: 0.25 }, d: '工房の収入 +25%' },
    pepper: { n: '胡椒', v: 7, fx: { trade: 0.08 }, d: '交易価値が高い。交易路の収入 +8%' },
    spice: { n: '香料', v: 9, fx: { trade: 0.1 }, d: '丁子・肉荳蒄。交易価値が最も高い。交易路の収入 +10%' },
    cotton: { n: '綿布', v: 3, fx: { popCap: 0.05 }, d: '人口の上限 +5%' },
    wool: { n: '毛織物', v: 4, fx: { work: 0.2 }, d: '工房の収入 +20%' },
    fur: { n: '毛皮', v: 5, fx: { trade: 0.05 }, d: '交易路の収入 +5%' },
    timber: { n: '木材', v: 2, fx: { shipCost: 0.25 }, d: '船の建造費 -25%' },
    elephant: { n: '象', v: 4, fx: { ele: 1 }, d: '象舎で戦象を育てられる' },
    gems: { n: '宝石', v: 7, fx: { gold: 0.05 }, d: '金の収入 +5%' },
    sugar: { n: '砂糖', v: 4, fx: { growth: 0.25 }, d: '人口の伸び +25%' },
    wine: { n: '葡萄酒', v: 4, fx: { loyal: 4 }, d: '全都市の民心 +4' },
    coffee: { n: '珈琲', v: 5, fx: { learn: 0.25 }, d: '学問所の交流 +25%' },
    carpet: { n: '絨毯', v: 5, fx: { loyal: 2, trade: 0.05 }, d: '民心 +2、交易路の収入 +5%' },
    sword: { n: '刀剣', v: 4, fx: { eliteQ: 10 }, d: '精鋭の練度 +10' },
    ivory: { n: '象牙', v: 5, fx: { trade: 0.05 }, d: '交易路の収入 +5%' },
  };
  TT.GOOD_ORDER = ['rice', 'wheat', 'horse', 'iron', 'saltpeter', 'sulfur', 'silver', 'gold', 'silk', 'tea', 'porcelain', 'pepper', 'spice', 'cotton', 'wool', 'fur', 'timber', 'elephant', 'gems', 'sugar', 'wine', 'coffee', 'carpet', 'sword', 'ivory'];

  // 施設。cost=金。coast=沿岸の区画のみ。max=1都市あたりの上限。req=必要な文物/特産品
  TT.BUILDINGS = {
    farm: { n: '田畑', cost: 50, max: 3, d: '兵糧 +10、人口の上限 +1.5', names: { jp: '水田', mn: '放牧地', se: '水田' } },
    pasture: { n: '牧場', cost: 50, d: '馬 +150、兵糧 +3' },
    market: { n: '市場', cost: 70, d: '金 +10。交易路の枠が増える（市場と港の数の平方根）', names: { jp: '楽市', is: 'バザール', in: 'バザール' } },
    workshop: { n: '工房', cost: 80, d: '金 +6、特産品1つにつき金 +5。人口の上限 +0.5', names: { jp: '職人町', eu: 'ギルド工房' } },
    smithy: { n: '鍛冶場', cost: 90, d: '鉄砲 +120（鉄砲の技術が必要）', names: { jp: '鉄砲鍛冶' } },
    foundry: { n: '鋳砲所', cost: 150, d: '大砲 +4', req: { tech: 'cannon' } },
    barracks: { n: '兵舎', cost: 70, d: '動員 +1000、新兵の練度 +10', names: { jp: '武家屋敷', eu: '兵営' } },
    castle: { n: '城郭', cost: 100, max: 2, d: '城防 +60、守備兵の上限 +1500', names: { jp: '城', cn: '城壁', kr: '城壁', is: '城塞', in: '城塞', eu: '城壁', ru: '城塞', mn: '砦', se: '城柵' } },
    port: { n: '港', cost: 90, coast: true, max: 1, d: '金 +8。船の建造・海路の交易。交易路の枠が増える' },
    shipyard: { n: '造船所', cost: 120, coast: true, max: 1, d: '大型船を造れる。船の建造費 -25%', req: { b: 'port' } },
    academy: { n: '学問所', cost: 100, d: '交流 +3（文物の習得が早まる）', names: { cn: '書院', kr: '書院', is: 'マドラサ', in: '学堂', se: '僧院', eu: '大学', ru: '修道院' } },
    temple: { n: '寺社', cost: 60, d: '民心 +12、人口の上限 +0.5', names: { jp: '寺社', cn: '廟', kr: '書院祠堂', is: 'モスク', in: '寺院', se: '仏塔', eu: '教会', ru: '正教会', mn: '寺院', af: 'モスク' } },
    stable_e: { n: '象舎', cost: 90, d: '戦象 +8', req: { tech: 'elephants', good: 'elephant' } },
    town: { n: '町', cost: 60, max: 2, d: '金 +4、人口の上限 +2', names: { jp: '町屋', cn: '坊', kr: '坊', is: '街区', in: '街区', eu: '市街', ru: '市街', mn: '集落', se: '町', af: '街区' } },
    citadel: { n: '大城郭', cost: 260, max: 1, d: '城防 +150、金 +8、民心 +10', req: { tech: 'citadel' }, names: { jp: '天守閣', eu: '星形要塞', is: '大城塞', cn: '大城郭' } },
  };
  TT.BUILD_ORDER = ['farm', 'town', 'market', 'workshop', 'pasture', 'smithy', 'barracks', 'castle', 'temple', 'academy', 'port', 'shipyard', 'foundry', 'stable_e', 'citadel'];

  // 兵種（1000人あたり。大砲は1門、象は1頭あたり）
  // shot=射撃 shock=突撃 melee=白兵 def=守り siege=攻城 spd=速さ
  TT.UNITS = {
    inf: { n: '歩兵', shot: 0, shock: 0, melee: 10, def: 10, siege: 1, spd: 1, cost: 25, up: 3, per: 1000 },
    gun: { n: '鉄砲兵', shot: 16, shock: 0, melee: 5, def: 6, siege: 2, spd: 1, cost: 35, up: 4, per: 1000, need: { guns: 1000 } },
    cav: { n: '騎兵', shot: 0, shock: 18, melee: 11, def: 8, siege: 0, spd: 1.35, cost: 45, up: 5, per: 1000, need: { horses: 1000 } },
    elite: { n: '精鋭', shot: 0, shock: 0, melee: 0, def: 0, siege: 2, spd: 1, cost: 55, up: 6, per: 1000 },
    art: { n: '大砲', shot: 0.9, shock: 0, melee: 0, def: 0.2, siege: 1.6, spd: 0.8, cost: 6, up: 0.25, per: 1, need: { cannons: 1 } },
    ele: { n: '戦象', shot: 0, shock: 0.32, melee: 0.15, def: 0.2, siege: 0.25, spd: 0.9, cost: 4, up: 0.3, per: 1, need: { elephants: 1 } },
  };
  TT.UNIT_ORDER = ['inf', 'gun', 'cav', 'elite', 'art', 'ele'];
  // 文化ごとの兵種名
  TT.UNIT_NAMES = {
    jp: { inf: '足軽', gun: '鉄砲足軽', cav: '騎馬武者', art: '大筒', ele: '戦象' },
    cn: { inf: '歩兵', gun: '鳥銃兵', cav: '騎兵', art: '仏郎機砲', ele: '戦象' },
    kr: { inf: '歩兵', gun: '鳥銃兵', cav: '騎兵', art: '火砲', ele: '戦象' },
    mn: { inf: '徒歩兵', gun: '火器兵', cav: '騎馬兵', art: '大砲', ele: '戦象' },
    is: { inf: 'アザプ歩兵', gun: '火縄銃兵', cav: 'シパーヒー騎兵', art: '大砲', ele: '戦象' },
    in: { inf: '歩兵', gun: '火器兵', cav: '騎兵', art: '大砲', ele: '戦象' },
    se: { inf: '歩兵', gun: '鉄砲兵', cav: '騎兵', art: '大砲', ele: '戦象' },
    eu: { inf: '長槍兵', gun: '火縄銃兵', cav: '騎兵', art: '大砲', ele: '戦象' },
    ru: { inf: '歩兵', gun: '火縄銃兵', cav: '貴族騎兵', art: '大砲', ele: '戦象' },
    af: { inf: '歩兵', gun: '火器兵', cav: '騎兵', art: '大砲', ele: '戦象' },
  };
  // 精鋭（勢力ごと）。need=編成に必要な軍需
  TT.ELITES = {
    samurai: { n: '武士', shot: 2, shock: 8, melee: 20, def: 15, siege: 2 },
    janissary: { n: 'イェニチェリ', shot: 15, shock: 0, melee: 14, def: 12, siege: 3, need: { guns: 1000 } },
    qizilbash: { n: 'キズィルバシュ', shot: 0, shock: 20, melee: 14, def: 10, siege: 0, spd: 1.3, need: { horses: 1000 } },
    tercio: { n: 'テルシオ', shot: 9, shock: 0, melee: 14, def: 18, siege: 2, need: { guns: 500 } },
    landsknecht: { n: 'ランツクネヒト', shot: 4, shock: 4, melee: 17, def: 15, siege: 2 },
    streltsy: { n: 'ストレリツィ', shot: 15, shock: 0, melee: 8, def: 12, siege: 2, need: { guns: 1000 } },
    hussar: { n: '有翼騎兵', shot: 0, shock: 24, melee: 12, def: 9, siege: 0, spd: 1.35, need: { horses: 1000 } },
    horsearcher: { n: '騎射兵', shot: 10, shock: 14, melee: 9, def: 8, siege: 0, spd: 1.45, need: { horses: 1000 } },
    rajput: { n: 'ラージプート騎兵', shot: 0, shock: 17, melee: 18, def: 12, siege: 0, spd: 1.3, need: { horses: 1000 } },
    qijia: { n: '戚家軍', shot: 8, shock: 0, melee: 15, def: 17, siege: 2, need: { guns: 300 } },
    guard: { n: '近衛兵', shot: 4, shock: 2, melee: 15, def: 14, siege: 2 },
    gendarme: { n: '重装騎兵', shot: 0, shock: 22, melee: 14, def: 12, siege: 0, spd: 1.25, need: { horses: 1000 } },
    knight: { n: '騎士団', shot: 4, shock: 10, melee: 19, def: 17, siege: 2 },
    andalusi: { n: 'アンダルス銃兵', shot: 14, shock: 0, melee: 12, def: 11, siege: 2, need: { guns: 1000 } },
  };

  // 船。cap=積める兵（人）、atk=戦闘力、hp=耐久、req=必要条件
  TT.SHIPS = {
    light: { n: '小型船', cap: 300, atk: 3, hp: 12, cost: 18, up: 1, spd: 15 },
    heavy: { n: '大型船', cap: 600, atk: 8, hp: 30, cost: 45, up: 2, spd: 13, req: { b: 'shipyard' } },
    galleon: { n: 'ガレオン', cap: 700, atk: 16, hp: 45, cost: 80, up: 3, spd: 16, ocean: true, req: { b: 'shipyard', tech: 'galleon' } },
  };
  TT.SHIP_NAMES = {
    wa: { light: '関船', heavy: '安宅船', galleon: '南蛮船' },
    ka: { light: '沙船', heavy: '福船', galleon: 'ガレオン' },
    kr: { light: '挟船', heavy: '板屋船', galleon: 'ガレオン' },
    eu: { light: 'キャラベル', heavy: 'キャラック', galleon: 'ガレオン' },
    med: { light: 'ガレー', heavy: 'ガレアス', galleon: 'ガレオン' },
    is: { light: 'ダウ', heavy: 'ガンジャ', galleon: 'ガレオン' },
    na: { light: 'プラウ', heavy: 'ジョン船', galleon: 'ガレオン' },
  };
  // 大型船が外洋へ出られる造船文化
  TT.OCEAN_HEAVY = { eu: true, ka: true, na: true };

  // 文物（文化圏ごとに4段階）。pts=必要な交流度
  TT.TECH_PTS = [20, 50, 100, 170];
  TT.TECHS = {
    teppo: { s: 'wa', t: 1, n: '鉄砲鍛冶', d: '鉄砲を作れる。鍛冶場の鉄砲 +50%', fx: { guns: 1, gunMul: 0.5 } },
    jokamachi: { s: 'wa', t: 2, n: '城下町', d: '城郭のある都市で金 +5、人口の上限 +1', fx: { jokamachi: 1 } },
    suigun: { s: 'wa', t: 3, n: '水軍', d: '海戦 +30%。安宅船など大型船の積載 +100人', fx: { navy: 0.3, capPlus: 100 } },
    tenshu: { s: 'wa', t: 4, n: '天守閣', d: '大城郭（天守閣）を建てられる', fx: { citadel: 1 } },
    huoqi: { s: 'ka', t: 1, n: '火器', d: '鉄砲と大砲（仏郎機砲）を作れる', fx: { guns: 1, cannon: 1 } },
    kanryo: { s: 'ka', t: 2, n: '官僚制', d: '全都市の金 +8%', fx: { gold: 0.08 } },
    jiki: { s: 'ka', t: 3, n: '陶磁器窯', d: '工房の収入 +40%', fx: { work: 0.4 } },
    honzo: { s: 'ka', t: 4, n: '本草と暦法', d: '人口の伸び +30%', fx: { growth: 0.3 } },
    kisha: { s: 'so', t: 1, n: '騎射', d: '騎兵に射撃 +6 がつく', fx: { cavShot: 6 } },
    yuboku: { s: 'so', t: 2, n: '遊牧の富', d: '牧場の馬が倍、牧場の兵糧 +3', fx: { horse: 1.0, pastureFood: 3 } },
    ekiden: { s: 'so', t: 3, n: '駅伝', d: '陸上の移動 +25%', fx: { landSpd: 0.25 } },
    khan: { s: 'so', t: 4, n: '大ハーンの威光', d: '臣従国からの貢納 +50%、併合の費用 -50%', fx: { tribute: 0.5, annex: 0.5 } },
    kapikulu: { s: 'is', t: 1, n: '常備軍', d: '新兵の練度 +15、精鋭の維持費 -25%', fx: { recruitQ: 15, eliteUp: 0.25 } },
    tenmon: { s: 'is', t: 2, n: '天文学', d: '学問所の交流 +50%', fx: { learn: 0.5 } },
    caravan: { s: 'is', t: 3, n: '隊商宿', d: '陸路の交易路の収入 +50%', fx: { landTrade: 0.5 } },
    sinan: { s: 'is', t: 4, n: '壮麗なる建築', d: '大城郭（大城塞）を建てられる。寺社の民心 +5', fx: { citadel: 1, templePlus: 5 } },
    elephants: { s: 'te', t: 1, n: '象兵', d: '象舎を建てられる（特産品「象」が必要）', fx: { elephants: 1 } },
    menpu: { s: 'te', t: 2, n: '綿織物', d: '人口の上限 +8%、工房の収入 +15%', fx: { popCap: 0.08, work: 0.15 } },
    sanjutsu: { s: 'te', t: 3, n: '算術', d: '金の収入 +5%、学問所の交流 +25%', fx: { gold: 0.05, learn: 0.25 } },
    kanyo: { s: 'te', t: 4, n: '寛容の治', d: '他の文化圏の都市の民心 +15', fx: { tolerance: 15 } },
    koshi: { s: 'na', t: 1, n: '港市国家', d: '港の金 +50%、交易路の枠 +1', fx: { portGold: 0.5, routes: 1 } },
    noen: { s: 'na', t: 2, n: '香辛料農園', d: '胡椒・香料の交易価値 +50%', fx: { spiceVal: 0.5 } },
    monsoon: { s: 'na', t: 3, n: '季節風航法', d: '海上の移動 +30%、インド洋の外洋を渡れる', fx: { seaSpd: 0.3, ocean: 1 } },
    butto: { s: 'na', t: 4, n: '仏塔の加護', d: '寺社の民心 +8、学問所の交流 +25%', fx: { templePlus: 8, learn: 0.25 } },
    cannon: { s: 'eu', t: 1, n: '大砲鋳造', d: '鋳砲所で大砲を作れる', fx: { cannon: 1, guns: 1 } },
    oceanic: { s: 'eu', t: 2, n: '外洋航海術', d: '大型船で外洋を渡れる。海上の移動 +15%', fx: { ocean: 1, seaSpd: 0.15 } },
    galleon: { s: 'eu', t: 3, n: 'ガレオン船', d: 'ガレオン船を造れる', fx: { galleon: 1 } },
    starfort: { s: 'eu', t: 4, n: '星形要塞', d: '大城郭（星形要塞）を建てられる。城防 +25%', fx: { citadel: 1, wallMul: 0.25 } },
  };

  // 特技
  TT.TRAITS = {
    gun: { n: '鉄砲', d: '率いる鉄砲兵の射撃 +30%' },
    cav: { n: '騎馬', d: '率いる騎兵の突撃 +30%' },
    brave: { n: '猛将', d: '率いる軍勢の白兵 +20%' },
    navy: { n: '水軍', d: '率いる船団の海戦 +40%' },
    sail: { n: '航海', d: '海上の移動 +40%。この将の船団は外洋を渡れる' },
    siege: { n: '攻城', d: '率いる軍勢の攻城 +60%' },
    fort: { n: '築城', d: '城主のとき城防の上限 +40%、守る戦い +15%' },
    trade: { n: '商才', d: '城主のとき金 +15%。当主なら交易路 +1' },
    admin: { n: '内政', d: '城主のとき施設の費用 -20%、人口の伸び +20%' },
    dipl: { n: '外交', d: '当主・実権者のとき外交の成功 +15%' },
    supply: { n: '兵站', d: '率いる軍勢の移動 +25%、維持費 -20%' },
    cannon: { n: '砲術', d: '率いる大砲 +40%、攻城 +20%' },
    ele: { n: '象兵', d: '率いる戦象 +30%' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
