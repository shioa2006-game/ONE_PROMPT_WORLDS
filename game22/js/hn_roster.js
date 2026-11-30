/*
 * 刃鳴 HANARI — 戦士の紹介・武器の一覧・アーケードの順路・巡礼の地図
 * （ゲームの数値は chars/*.js にある）
 */
(function (G) {
  'use strict';
  const HN = G.HN;

  HN.CHAR_INFO = {
    hibana: {
      name: 'ヒバナ', kana: 'HIBANA', title: '緋の太刀', weapon: '刀「朱鷺丸」', from: '東の島・霞ヶ浦',
      style: '正眼の刀。速い縦斬りと、弾いてからの一太刀。',
      color: '#d8323a', stars: { reach: 3, speed: 4, power: 3, ease: 5 },
      bio: '潰れかけた道場の名を背負い、海を渡ってきた若い剣士。父の遺した刀は、まだ一度も「鳴った」ことがない。',
      win: ['刃は、鳴らすものじゃない。鳴るものだ。', 'まだ、浅い。', '次は、もっと鋭く来て。'],
      lose: 'まだ……届かない……',
      tips: ['縦（K）は出が速く、横移動されると外れる', '→＋縦の突きは遠くまで届く', '弾いたら、横か縦ですぐ斬り返す'],
    },
    garmund: {
      name: 'ガルムント', kana: 'GARMUND', title: '鉄の嵐', weapon: '大剣「誓剣」', from: '北の凍土・滅びた白狼騎士団',
      style: '大剣。遅いが、届き、重い。肩当てでガードを削る。',
      color: '#7f9ac8', stars: { reach: 4, speed: 1, power: 5, ease: 3 },
      bio: '騎士団が雪崩に呑まれた夜、ひとり生き残った老騎士。鐘を鳴らせば、仲間の眠る谷にも聞こえると信じている。',
      win: ['この剣は、軽くはないぞ。', '若いの。立て、まだ終わらん。', '雪より冷たい刃だったな。'],
      lose: '……仲間よ、すまぬ。',
      tips: ['横（J）は遠くまで薙ぐ。ガードされると反撃を受ける', '蹴り（L）の肩当てはガードを大きく削る', '→＋横は出だしに鎧があり、軽い攻撃でひるまない'],
    },
    ishka: {
      name: 'イシュカ', kana: 'ISHKA', title: '砂の舞槍', weapon: '槍「砂の牙」', from: '南の砂漠・オアシス都市シャムラ',
      style: '槍。いちばん長い間合い。近づかれる前に突き、払う。',
      color: '#2fa8a0', stars: { reach: 5, speed: 3, power: 3, ease: 3 },
      bio: '砂嵐の祭りで槍を舞う一族の娘。鐘の音を聞いて生まれた者は、砂に呑まれないという言い伝えを確かめに来た。',
      win: ['その距離は、わたしの距離。', '砂は、踏む者を選ぶのよ。', 'もう少し、舞っていたかった。'],
      lose: '……近すぎた、わね。',
      tips: ['縦（K）の突きが主力。相手の外から届く', '蹴り（L）で突き放して、間合いをつくり直す', '懐に入られたら←＋横で跳び退る'],
    },
    rio: {
      name: 'リオ', kana: 'RIO', title: '潮風の双刃', weapon: '双剣「潮風」', from: '西の港町・カモメ湾',
      style: '双剣。間合いは短いが、速く、手数が多い。',
      color: '#e07a34', stars: { reach: 1, speed: 5, power: 2, ease: 4 },
      bio: '沈んだ船の積み荷だった二振りの曲刀を拾った、陽気な船乗り。鐘を鳴らした者は大金持ちになれる――と思っている。',
      win: ['へへっ、もう一勝負いく？', '遅い遅い！', '潮の流れが、こっちに向いてたな。'],
      lose: 'いってぇ……今のはナシ！',
      tips: ['横（J）を続けて押すと三段まで連なる', '→＋横の飛び込みで、一気に懐へ', '横移動から横（J）で回り込みながら斬る'],
    },
    oboro: {
      name: 'オボロ', kana: 'OBORO', title: '鐘守', weapon: '大太刀「鳴神」', from: '鐘ヶ峰・鐘楼',
      style: '大太刀。ヒバナの流派の源流。鐘を守り続ける、面の剣士。',
      color: '#c8a050', stars: { reach: 4, speed: 4, power: 4, ease: 2 },
      bio: '鐘ヶ峰の頂で、鐘を鳴らそうとする者すべての前に立ちはだかる面の剣士。その素顔を見た者はいない。',
      win: ['鐘は、まだ鳴らぬ。', '刃が泣いておる。', '……出直せ。'],
      lose: '……鳴った、か。',
      tips: ['速さも重さも、すべてが一段上', '弾きを狙われる。むやみに振らない'],
    },
  };
  HN.ROSTER = ['hibana', 'garmund', 'ishka', 'rio'];

  // ---- 武器（巡礼で集める）----
  // lenScale: 長さ / speed: 振りの速さ / power: 威力 / guardMul: ガードの削られやすさ / parryWindow: 弾きの猶予
  HN.WEAPONS = [
    { id: 'tokimaru', ch: 'hibana', name: '朱鷺丸', kind: 'katana', note: 'いつもの刀。くせがない。', base: true },
    { id: 'hibari', ch: 'hibana', name: '長巻「雲雀」', kind: 'katana', lenScale: 1.18, speed: 0.92, power: 1.08, note: '長く重い。届くが、少し遅い。', tint: 0xe8eef8 },
    { id: 'tsubame', ch: 'hibana', name: '脇差「燕」', kind: 'katana', lenScale: 0.82, speed: 1.1, power: 0.9, parryWindow: 9, note: '短く速い。弾きやすい。', tint: 0xffe6c8 },
    { id: 'yasha', ch: 'hibana', name: '妖刀「夜叉」', kind: 'katana', power: 1.16, guardMul: 1.35, note: '鋭いが、受けるともろい。', tint: 0xff8a8a },
    { id: 'seiken', ch: 'garmund', name: '誓剣', kind: 'greatsword', note: '騎士団の誓いの剣。', base: true },
    { id: 'kumaotoshi', ch: 'garmund', name: '大鉈「熊落とし」', kind: 'greatsword', lenScale: 0.93, speed: 0.92, power: 1.13, note: '短く分厚い。一撃が重い。', tint: 0xb8a890 },
    { id: 'kitakaze', ch: 'garmund', name: '長剣「北風」', kind: 'greatsword', lenScale: 1.06, speed: 1.08, power: 0.92, note: '細身で速い大剣。', tint: 0xd8f0ff },
    { id: 'zankyo', ch: 'garmund', name: '鐘鍛え「残響」', kind: 'greatsword', guardMul: 0.7, parryWindow: 8, note: '鐘の青銅で鍛えた。受けに強い。', tint: 0xe0b070 },
    { id: 'sunanokiba', ch: 'ishka', name: '砂の牙', kind: 'spear', note: '一族の槍。', base: true },
    { id: 'shinkiro', ch: 'ishka', name: '長槍「蜃気楼」', kind: 'spear', lenScale: 1.12, speed: 0.94, note: 'さらに遠くへ。少し重い。', tint: 0xe8f0ff },
    { id: 'sasori', ch: 'ishka', name: '短槍「蠍」', kind: 'spear', lenScale: 0.86, speed: 1.1, note: '短く鋭い。懐でも振れる。', tint: 0xd0ffd0 },
    { id: 'taiyo', ch: 'ishka', name: '金穂「太陽」', kind: 'spear', power: 1.12, guardMul: 1.2, note: '金の穂先。重く、受けにもろい。', tint: 0xffd070 },
    { id: 'shiokaze', ch: 'rio', name: '潮風', kind: 'saber', note: '沈没船から拾った二振り。', base: true },
    { id: 'samenoha', ch: 'rio', name: '鮫の歯', kind: 'saber', power: 1.1, speed: 0.96, note: 'ぎざぎざの刃。重め。', tint: 0xd8d8e8 },
    { id: 'kamome', ch: 'rio', name: 'かもめ', kind: 'saber', lenScale: 0.94, speed: 1.1, power: 0.9, note: '軽い。とにかく速い。', tint: 0xf0f8ff },
    { id: 'tsukikage', ch: 'rio', name: '月影', kind: 'saber', lenScale: 1.06, parryWindow: 9, note: '月の色の刃。弾きやすい。', tint: 0xc8d8ff },
    { id: 'narukami', ch: 'oboro', name: '鳴神', kind: 'katana', lenScale: 1.3, power: 1.12, speed: 1.02, note: '鐘ヶ峰の大太刀。', base: true, tint: 0xfff0c0 },
  ];
  HN.weaponById = (id) => HN.WEAPONS.find((w) => w.id === id) || null;
  HN.baseWeapon = (ch) => HN.WEAPONS.find((w) => w.ch === ch && w.base);

  // ---- 舞台 ----
  HN.STAGE_ORDER = ['fortress', 'bamboo', 'temple', 'harbor', 'summit'];

  // ---- アーケード：4 人を倒して、頂の鐘守へ ----
  HN.arcadeLadder = function (pc, rng) {
    const others = HN.ROSTER.filter((c) => c !== pc);
    // 自分の鏡写し（同じ戦士）も一戦はさむ
    const list = others.concat([pc]);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = list[i]; list[i] = list[j]; list[j] = t; }
    const stOf = { hibana: 'bamboo', garmund: 'fortress', ishka: 'temple', rio: 'harbor' };
    const out = list.map((c, i) => ({ ch: c, stage: HN.Stages && HN.Stages[stOf[c]] ? stOf[c] : HN.STAGE_ORDER[i % 3], lv: [0, 1, 1, 2][i] }));
    out.push({ ch: 'oboro', stage: 'summit', lv: 3, boss: true });
    return out;
  };

  // ---- 刃の巡礼（地図）----
  // rule: 試合の特別な条件。reward: 勝つと手に入る武器
  HN.PILGRIM = [
    { id: 'n1', name: '霞ヶ浦の渡し', x: 0.80, y: 0.72, ch: 'rio', lv: 0, stage: 'harbor', reward: 'tsubame', need: [], rule: { id: 'normal', text: 'ふつうの立ち合い（2 本先取）' } },
    { id: 'n2', name: '竹林の庵', x: 0.66, y: 0.6, ch: 'hibana', lv: 1, stage: 'bamboo', reward: 'kamome', need: ['n1'], rule: { id: 'parry', text: '弾きを 3 回きめれば、その場で勝ち', parryWin: 3 } },
    { id: 'n3', name: '西の関', x: 0.48, y: 0.66, ch: 'garmund', lv: 1, stage: 'fortress', reward: 'sasori', need: ['n1'], rule: { id: 'ringout', text: '場外でしか倒せない（体力は 1 で止まる）', minHp: 1, ringoutOnly: true } },
    { id: 'n4', name: '砂の神殿', x: 0.3, y: 0.74, ch: 'ishka', lv: 1, stage: 'temple', reward: 'kumaotoshi', need: ['n3'], rule: { id: 'heat', text: '熱砂：自分の体力が少しずつ減る', drain: 0.022 } },
    { id: 'n5', name: '蜃気楼の市', x: 0.16, y: 0.56, ch: 'rio', lv: 2, stage: 'temple', reward: 'shinkiro', need: ['n4'], rule: { id: 'counter', text: '反撃（カウンター）でしか体力が減らない', onlyCH: true } },
    { id: 'n6', name: '港の夜市', x: 0.86, y: 0.42, ch: 'ishka', lv: 1, stage: 'harbor', reward: 'samenoha', need: ['n2'], rule: { id: 'glass', text: '刃が重い：おたがいの攻撃が 2 倍', dmgMul: [2, 2] } },
    { id: 'n7', name: '霧の竹林', x: 0.62, y: 0.38, ch: 'garmund', lv: 2, stage: 'bamboo', reward: 'hibari', need: ['n2', 'n3'], rule: { id: 'armor', text: '相手は重装（体力 1.6 倍）', hpMul: [1, 1.6] } },
    { id: 'n8', name: '白狼の谷', x: 0.4, y: 0.4, ch: 'hibana', lv: 2, stage: 'fortress', reward: 'kitakaze', need: ['n7'], rule: { id: 'noguard', text: 'ガードできない（よけて、弾け）', noGuard: true } },
    { id: 'n9', name: '夕凪の砦', x: 0.22, y: 0.3, ch: 'ishka', lv: 2, stage: 'fortress', reward: 'taiyo', need: ['n5', 'n8'], rule: { id: 'quick', text: '一本勝負・20 秒', rounds: 1, roundTime: 20 } },
    { id: 'n10', name: '鳴き砂の浜', x: 0.82, y: 0.2, ch: 'rio', lv: 2, stage: 'harbor', reward: 'yasha', need: ['n6'], rule: { id: 'ringout2', text: '場外で勝つと、そのまま決着', ringoutWin: true } },
    { id: 'n11', name: '雪の参道', x: 0.5, y: 0.2, ch: 'garmund', lv: 3, stage: 'summit', reward: 'zankyo', need: ['n8', 'n10'], rule: { id: 'crush', text: 'ガードを崩せば、その場で勝ち', crushWin: true } },
    { id: 'n12', name: '凍てた鳥居', x: 0.3, y: 0.12, ch: 'hibana', lv: 3, stage: 'summit', reward: 'tsukikage', need: ['n9', 'n11'], rule: { id: 'mirror', text: '同じ戦士との立ち合い', mirror: true } },
    { id: 'n13', name: '鐘ヶ峰・鐘楼', x: 0.5, y: 0.04, ch: 'oboro', lv: 3, stage: 'summit', reward: 'narukami', need: ['n12'], rule: { id: 'final', text: '鐘守との最後の立ち合い' }, final: true },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
