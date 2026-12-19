/* 家系樹 ― 静的データ（特徴・地形・荒野の地図・名前・ことば） */
(function (root) {
  'use strict';
  const KJ = root.KJ = root.KJ || {};
  const D = KJ.D = {};

  D.TITLE = '家系樹';
  D.SUBTITLE = '木陰をつないで';
  D.EN_TITLE = 'KAKEIJU — from shade to shade';
  D.SAVE_KEY = 'kakeiju47_save_v1';
  D.SETTINGS_KEY = 'kakeiju47_settings_v1';

  // ---- 六つの特徴（植物のかたち＝探索の力）--------------------------------
  D.TRAIT_IDS = ['tendril', 'glow', 'fluff', 'root', 'succ', 'thorn'];
  D.TRAITS = {
    tendril: { name: '巻きひげ', verb: '崖をのぼれる', col: '#8fc46a', icon: 'tendril' },
    glow:    { name: '光る花',   verb: '暗い洞を照らせる・遠くまで見える', col: '#f6efb0', icon: 'glow' },
    fluff:   { name: '綿毛',     verb: '裂け目を飛びこえられる', col: '#efe9dc', icon: 'fluff' },
    root:    { name: '長い根',   verb: '涸れ川を水を使わずに歩ける', col: '#c08a58', icon: 'root' },
    succ:    { name: '多肉の葉', verb: '水を多く運べる（+2）', col: '#69c7a6', icon: 'succ' },
    thorn:   { name: 'とげ',     verb: '茨の藪をかきわけられる', col: '#d0644f', icon: 'thorn' },
  };
  // 掛け合わせ：一人の子が二つの特徴をあわせもつと生まれる力
  D.COMBOS = {
    vine:    { name: 'ひかりづる', a: 'tendril', b: 'glow', verb: '縦穴をくだれる（一度くだれば光るつるが残る）', col: '#e9f59a' },
    firefly: { name: 'ほたる綿毛', a: 'fluff', b: 'glow', verb: '大裂け目を夜風に乗ってわたれる', col: '#fff6c8' },
    spring:  { name: 'いずみ根',   a: 'root', b: 'succ', verb: '涸れ泉をひらいて水場にできる', col: '#7fd6e6' },
  };
  D.comboOf = function (a, b) {
    if (!a || !b) return null;
    for (const id in D.COMBOS) {
      const c = D.COMBOS[id];
      if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) return id;
    }
    return null;
  };

  // ---- 地形 -------------------------------------------------------------
  // cost: 一歩の水 / need: 必要な力 / pass:false 通れない / jump: 飛びこえる力
  D.TERR = {
    'M': { id: 'mount', name: '山並み', pass: false },
    '.': { id: 'sand', name: '荒れ地', cost: 1, greenable: true },
    ',': { id: 'grass', name: '枯れ草の原', cost: 1, greenable: true },
    'r': { id: 'rock', name: '岩場', cost: 1, greenable: true },
    ':': { id: 'dry', name: '涸れ川', cost: 1, rootFree: true, greenable: true },
    's': { id: 'salt', name: '塩の原', cost: 2 },
    'd': { id: 'dune', name: '砂丘', cost: 2 },
    '^': { id: 'cliff', name: '崖', cost: 1, need: 'tendril', high: true },
    '#': { id: 'thorn', name: '茨の藪', cost: 1, need: 'thorn' },
    '~': { id: 'chasm', name: '裂け目', pass: false, jump: 'fluff' },
    '=': { id: 'rift', name: '大裂け目', pass: false, jump: 'firefly' },
    'D': { id: 'dark', name: '暗い洞', cost: 1, need: 'glow' },
    'R': { id: 'ruin', name: '古い都の跡', cost: 1 },
    'O': { id: 'oasis', name: '水場', cost: 1 },
    'U': { id: 'dspring', name: '涸れ泉', cost: 1 },
    'V': { id: 'shaft', name: '縦穴', cost: 1 },
    'H': { id: 'home', name: 'ふちの丘', cost: 0 },
    'S': { id: 'spring', name: '源泉', cost: 1 },
  };

  // ---- 荒野の地図（19×14、奇数行は半マス右にずれる）-------------------------
  D.W = 19; D.H = 14;
  D.MAP = [
    'MMMMMMMMMMMMMMMMMMM', // 0
    'M.,r,.==::::M.ssU.M', // 1
    'M,D.r,==:S::D..s.sM', // 2
    'M.,,.r==:V::Mr.Us.M', // 3
    'M^^^^^==MMMMM.ss.,M', // 4
    'Mr,.,~^R.:R.######M', // 5
    'M,Dr.~^RRVRD#ss.ssM', // 6
    'MD,.r~^.R:.R#sOss.M', // 7
    'M,.O,~^R.:R.#sssUdM', // 8
    'M,.r,~#######.ssd.M', // 9
    'Mr,.,~,.,:,.,.s.d.M', // 10
    'M,r.,~.U,:,,.^,..dM', // 11
    'MM,.r~.,.:.,^^r.,MM', // 12
    'MMMMMMMMMHMMMMMMMMM', // 13
  ];
  D.SHAFTS = [[[9, 6], [9, 3]]];

  // 荒野に置かれたもの [列, 行, 種類, 値]
  D.OBJECTS = [
    // しずく（丘のまわり）
    [8, 11, 'drop', 1], [11, 11, 'drop', 1], [7, 10, 'drop', 1], [12, 10, 'drop', 1],
    [15, 11, 'drop', 1], [16, 10, 'drop', 1], [12, 12, 'drop', 2], [6, 12, 'drop', 1],
    // 西の谷
    [4, 12, 'drop', 1], [2, 10, 'drop', 1], [1, 8, 'drop', 1], [2, 6, 'drop', 2], [1, 7, 'drop', 2],
    [4, 6, 'drop', 1], [2, 5, 'drop', 1],
    // 西の高台
    [2, 2, 'drop', 2], [4, 3, 'drop', 1], [1, 1, 'drop', 1], [5, 1, 'drop', 1],
    // 古い都
    [7, 6, 'drop', 1], [10, 5, 'drop', 1], [8, 8, 'drop', 1], [11, 6, 'drop', 2], [7, 8, 'drop', 1],
    // 東の塩原
    [13, 7, 'drop', 1], [15, 6, 'drop', 1], [16, 9, 'drop', 1], [17, 9, 'drop', 1], [15, 8, 'drop', 1],
    // 東の高原
    [13, 1, 'drop', 1], [17, 2, 'drop', 1], [14, 3, 'drop', 1], [17, 4, 'drop', 1],
    // 源泉の窪地
    [8, 1, 'drop', 1], [11, 2, 'drop', 1],
    // いにしえの種
    [13, 12, 'seed', 'fluff'], [1, 6, 'seed', 'glow'], [17, 7, 'seed', 'thorn'],
    // いにしえの碑
    [10, 11, 'tablet', 1], [13, 12, 'tablet', 2], [3, 10, 'tablet', 3], [15, 7, 'tablet', 4],
    [8, 7, 'tablet', 5], [3, 1, 'tablet', 6], [14, 2, 'tablet', 7], [10, 1, 'tablet', 8], [1, 7, 'tablet', 9],
  ];

  D.TABLETS = {
    1: { title: 'いにしえの碑・一', text: '北の果てに、われらの源泉がある。いまは眠っているが、泉をひらく子がその底に根を下ろせば、水はふたたび荒野をめぐるだろう。\n（泉をひらく子＝長い根 と 多肉の葉 をあわせもつ子）' },
    2: { title: 'いにしえの碑・二', text: '源泉の大樹が眠り、水は涸れた。民は散りぢりに去り、荒野には古い種だけが残された。これは、風に乗る綿毛の一族の種。' },
    3: { title: 'いにしえの碑・三', text: '光る花の子らは闇を照らし、まっくらな洞の奥にも道を見つけた。光る花の種は、この谷の北に眠っている。' },
    4: { title: 'いにしえの碑・四', text: 'とげの子らは茨の森を守った。茨の向こうには古い都がねむる。北の高原の暗い隧道は、源泉の窪地へ通じている。' },
    5: { title: 'いにしえの碑・五', text: '都の縦穴は、地の底の水脈をくぐり、源泉のそばへ抜ける。光りながら、つるをのばす子だけが降りてゆけた。\n（巻きひげ と 光る花 をあわせもつ子）' },
    6: { title: 'いにしえの碑・六', text: '夜、大裂け目には風が昇る。ほたるのように光る綿毛の子は、その風に乗って向こう岸へ渡った。\n（綿毛 と 光る花 をあわせもつ子）' },
    7: { title: 'いにしえの碑・七', text: '根に水をたくわえる子は、涸れた泉の目をひらく。ひらいた泉は、のちの旅人をいつまでもうるおす。' },
    8: { title: 'いにしえの碑・八', text: 'ここに、われらの大樹が立っていた。大樹は旅を終えた子らの木陰であり、荒野に水をめぐらせる心臓だった。' },
    9: { title: 'いにしえの碑・九', text: 'われらは木になる。旅を終えた者も、旅の途中で根を張った者も。木はつぎの子らの木陰となり、道しるべとなる。' },
  };


  // ---- 見た目の遺伝子 -------------------------------------------------------
  D.LEAVES = ['round', 'heart', 'pointed', 'long', 'fern', 'maple'];
  D.LEAF_NAMES = { round: 'まるい葉', heart: 'ハートの葉', pointed: 'とがった葉', long: '細長い葉', fern: 'シダの葉', maple: '手のひらの葉' };
  D.EYES = ['round', 'sleepy', 'sparkle', 'smile', 'dot'];
  D.PATTERNS = ['none', 'spots', 'stripe', 'freckle'];
  D.FLOWERS = [
    { id: 'white', name: '白い花', h: 50, s: 30, l: 96 },
    { id: 'cream', name: 'たまご色の花', h: 48, s: 85, l: 84 },
    { id: 'yellow', name: '黄色い花', h: 46, s: 95, l: 62 },
    { id: 'orange', name: 'だいだい色の花', h: 26, s: 95, l: 60 },
    { id: 'pink', name: '桃色の花', h: 340, s: 85, l: 76 },
    { id: 'red', name: '紅い花', h: 356, s: 78, l: 54 },
    { id: 'purple', name: '紫の花', h: 285, s: 55, l: 62 },
    { id: 'blue', name: '青い花', h: 205, s: 80, l: 68 },
    { id: 'lilac', name: '藤色の花', h: 255, s: 60, l: 80 },
  ];

  // ---- 名前 ---------------------------------------------------------------
  D.NAMES = [
    'ホタル', 'ハル', 'ミオ', 'ソラ', 'ワカバ', 'ナズナ', 'フキ', 'ツクシ', 'アオイ', 'カヤ',
    'リン', 'サクヤ', 'ヒナタ', 'イブキ', 'クルミ', 'モモ', 'トワ', 'ネム', 'シノ', 'アカネ',
    'ハギ', 'スミレ', 'ツバキ', 'カエデ', 'ミズキ', 'セリ', 'ハコベ', 'シソ', 'ミツバ', 'アザミ',
    'ススキ', 'ヨシ', 'ガマ', 'ハス', 'ミナモ', 'シズク', 'ツユ', 'キリ', 'カスミ', 'コダマ',
    'ウタ', 'ホノカ', 'ユラ', 'ナツメ', 'ユリ', 'ラン', 'キク', 'ムギ', 'マメ', 'フジ',
    'ワタ', 'ベニ', 'アイ', 'キナリ', 'ハナ', 'メイ', 'ルリ', 'コノハ', 'ハヤテ', 'ヤナギ',
    'シダ', 'コケ', 'モエギ', 'ヨツバ', 'ワラビ', 'ツタ', 'カズラ', 'アケビ', 'グミ', 'リンドウ',
    'ササ', 'ヒイラギ', 'ユキ', 'ナミ', 'コト', 'スイ', 'ホシ', 'ツキ', 'アサ', 'ユウ',
    'ヒバ', 'ナルミ', 'オボロ', 'ハヅキ', 'サヨ', 'チグサ', 'トモエ', 'ナノハ', 'ヒスイ', 'マシロ',
    'ミドリ', 'ヤエ', 'ユズリ', 'ワカナ', 'アワ', 'イト', 'カゲロウ', 'クレハ', 'サザレ', 'タマキ',
  ];

  // ---- 性格とことば --------------------------------------------------------
  D.PERS_IDS = ['genki', 'nonbiri', 'shikkari', 'kowagari', 'kuishinbo', 'yume', 'oshaberi', 'monoshiri'];
  D.PERS = {
    genki:     { name: 'げんき' },
    nonbiri:   { name: 'のんびり' },
    shikkari:  { name: 'しっかり者' },
    kowagari:  { name: 'こわがり' },
    kuishinbo: { name: 'くいしんぼう' },
    yume:      { name: 'ゆめみがち' },
    oshaberi:  { name: 'おしゃべり' },
    monoshiri: { name: 'ものしり' },
  };
  D.LINES = {
    depart: {
      genki: ['いってきまーす！', 'どこまでだって行けそう！'],
      nonbiri: ['のんびり行こうね〜', 'いってくるね〜'],
      shikkari: ['水は大事に使おうね。', 'かならず帰ってきます。'],
      kowagari: ['う、うん…がんばる。', '霧のむこう、こわくないよね…？'],
      kuishinbo: ['しずく、いっぱい見つけるぞ！', 'おいしい水、あるかなあ。'],
      yume: ['霧のむこうに、なにがあるんだろう。', '風が、呼んでる気がする。'],
      oshaberi: ['帰ったら話すこと、いっぱい作ろうね！', '出発だよ！ わくわくするね！'],
      monoshiri: ['言い伝えを確かめに行こう。', '荒野は広い。よく見て歩こう。'],
    },
    drop: {
      genki: ['しずく、みーっけ！', 'やったー！'],
      nonbiri: ['あ、しずくだ〜', 'きらきらしてるね〜'],
      shikkari: ['しずくを見つけました。', '大事に持ち帰ろう。'],
      kowagari: ['あ…しずく、あった！', 'よかった…'],
      kuishinbo: ['しずく！ これは持って帰らなきゃ！', 'ひとつぶ、ひとつぶ…'],
      yume: ['朝露の、わすれもの…', '空のかけらみたい。'],
      oshaberi: ['見て見て、しずくだよ！', 'これで新しい子が生まれるね！'],
      monoshiri: ['地の底からしみ出たしずくだね。', 'しずくは、命の種をめざめさせる。'],
    },
    low: {
      genki: ['まだいける…けど、帰り道もあるね。', 'ちょっと喉がかわいてきた！'],
      nonbiri: ['そろそろ帰ろっか〜', '喉がかわいた〜'],
      shikkari: ['水が少ない。帰り道を考えよう。', 'これ以上は危ないかもしれない。'],
      kowagari: ['み、水が…少ないよ…', '帰れるよね…？'],
      kuishinbo: ['水…水がほしい…', 'のどがカラカラ…'],
      yume: ['日が傾いてきた…', '帰り道の風が、つめたい。'],
      oshaberi: ['ねえ、そろそろ帰らない？', '水、のこり少ないよー！'],
      monoshiri: ['帰りに要る水を数えておこう。', '引き返す勇気も大事だよ。'],
    },
    ret: {
      genki: ['ただいまー！', '楽しかった！'],
      nonbiri: ['ただいま〜。つかれた〜', 'やっぱり丘がいちばん〜'],
      shikkari: ['無事に帰りました。', 'みんなそろって帰れたね。'],
      kowagari: ['か、帰れた…！', 'ほっとした…'],
      kuishinbo: ['しずく、ちゃんと持って帰ったよ！', '丘の水はおいしいなあ。'],
      yume: ['丘の風は、やさしいね。', '旅の夢を、木になって見るんだ。'],
      oshaberi: ['ねえ聞いて聞いて！', 'いっぱい見てきたよ！'],
      monoshiri: ['地図に書き足すことがたくさんある。', '知らない場所が、少し減った。'],
    },
    root: {
      genki: ['ここで待ってる！ つぎの子たちを応援するね！', 'へっちゃら！ ここから見送るよ！'],
      nonbiri: ['ここ、日当たりいいね〜。根を下ろすよ〜', 'みんなが休める木になるね〜'],
      shikkari: ['ここに根を張ります。どうか、先へ。', 'わたしの水を持っていって。'],
      kowagari: ['こわくないよ…ここで、みんなを待つから。', 'ちゃんと、大きな木になるね。'],
      kuishinbo: ['わたしの分の水、ぜんぶあげる！', 'しずく、ちゃんと届けてね！'],
      yume: ['ここで、風の歌を聞いていたい。', 'いつか、ここまで緑になるよ。'],
      oshaberi: ['つぎに来る子に、いっぱい話しかけるね！', 'さみしくないよ。通る子みんなとおしゃべりする！'],
      monoshiri: ['ここは道しるべにちょうどいい。', 'この木を目印に、もっと先へ。'],
    },
    born: {
      genki: ['こんにちは！ はやく旅に出たい！', 'わあ、世界ってひろい！'],
      nonbiri: ['ふあ〜…おはよ〜', 'よろしくね〜'],
      shikkari: ['よろしくお願いします。', 'がんばります。'],
      kowagari: ['こ、こんにちは…', 'ここ、あったかい…'],
      kuishinbo: ['おなかすいた！ 水ある？', 'しずくのにおいがする！'],
      yume: ['遠い泉の夢を見てたんだ。', '風の音がきこえる…'],
      oshaberi: ['はじめまして！ ねえ、なに話す？', 'おしゃべりしよ！'],
      monoshiri: ['ここが、ふちの丘か。', '親木のことを教えて。'],
    },
  };
  D.ABIL_LINES = {
    climb: ['巻きひげでのぼるよ！', 'つかまって！'],
    glow: ['照らすね。', '光る花の出番だ！'],
    jump: ['風に乗るよ！', 'ふわっと、いくよ！'],
    thorn: ['茨はまかせて。', 'かきわけるね！'],
    rootfree: ['地面の下に水がある。', '根っこで水を吸えるよ。'],
    spring: ['泉よ、目をさまして…！'],
    vine: ['光るつるで、下りよう。'],
    firefly: ['夜の風に、乗るよ！'],
    seed: ['いにしえの種だ…！ 丘に植えよう！'],
    salt: ['塩の原は喉がかわく…'],
  };
  // 越えられない場所を初めて見たときのひとこと
  D.BLOCK_LINES = {
    cliff: '高い崖…巻きひげがあれば登れるのに。',
    thorn: '茨がびっしり…とげのある子なら通れるかな。',
    chasm: '裂け目だ…綿毛があれば飛びこえられるかも。',
    dark: 'まっくらな洞…光る花があれば…',
    rift: '大きな裂け目…ふつうの綿毛じゃ届かない。',
    shaft: '深い縦穴…光りながら、つたって下りられたら。',
    dspring: '涸れた泉…いずみ根の子なら、ひらけるかも。',
    spring: '源泉だ…！ 泉をひらく力（いずみ根）がないと、底まで根が届かない。',
  };
  D.CAN_LINES = {
    cliff: '崖だ。巻きひげでのぼれるよ。',
    thorn: '茨だね。とげでかきわけられる。',
    chasm: '裂け目だ。綿毛で飛びこえられそう。',
    dark: '暗い洞だ。光る花で照らせる。',
    rift: '大裂け目…夜風に乗れば、わたれる！',
    shaft: '縦穴だ。光るつるで下りられる！',
    dspring: '涸れ泉だ。いずみ根でひらけるよ！',
    spring: '源泉だ…！ いずみ根の子なら、底に根を下ろせる！',
  };

  // ---- 初期の丘 -----------------------------------------------------------
  // 丘の区画は半径3の六角（37区画）。中央に「はじまりの木」。
  D.HILL_R = 3;      // はじめに使える丘の広さ
  D.HILL_RMAX = 4;   // 丘が木でいっぱいになると、ここまでひろがる
  D.FOUNDERS = [
    { key: 'origin', name: 'はじまりの木', traits: ['root', 'succ'], ax: [0, 0], ancient: true, origin: true,
      looks: { hue: 105, leaf: 'round', flower: 'white', eyes: 'sleepy', size: 1.2, pattern: 'none' } },
    { key: 'yomogi', name: 'ヨモギ', traits: ['tendril'], ax: [-1, 1], elder: true,
      looks: { hue: 92, leaf: 'fern', flower: 'pink', eyes: 'round', size: 1.0, pattern: 'freckle' } },
    { key: 'suzu', name: 'スズ', traits: ['succ'], ax: [1, 0], elder: true,
      looks: { hue: 140, leaf: 'round', flower: 'yellow', eyes: 'smile', size: 1.05, pattern: 'none' } },
  ];
  D.START_KIDS = [
    { name: 'ツムギ', traits: ['tendril', 'succ'], pers: 'shikkari', parents: ['yomogi', 'suzu'],
      looks: { hue: 108, leaf: 'fern', flower: 'yellow', eyes: 'round', size: 0.98, pattern: 'freckle' } },
    { name: 'ナギ', traits: ['root', 'tendril'], pers: 'genki', parents: ['origin', 'yomogi'],
      looks: { hue: 96, leaf: 'heart', flower: 'pink', eyes: 'sparkle', size: 0.92, pattern: 'none' } },
    // ユズとコハクは、古い木がひとりで落とした実の子（特徴はひとつ）
    { name: 'ユズ', traits: ['succ'], pers: 'kuishinbo', parents: ['suzu'],
      looks: { hue: 135, leaf: 'round', flower: 'orange', eyes: 'smile', size: 1.06, pattern: 'spots' } },
    { name: 'コハク', traits: ['root'], pers: 'nonbiri', parents: ['origin'],
      looks: { hue: 118, leaf: 'long', flower: 'white', eyes: 'sleepy', size: 1.0, pattern: 'none' } },
  ];
  // いにしえの種から育つ木の見た目
  D.ANCIENT = {
    fluff: { name: 'いにしえの綿毛', looks: { hue: 52, leaf: 'long', flower: 'white', eyes: 'dot', size: 1.1, pattern: 'none' } },
    glow:  { name: 'いにしえの光る花', looks: { hue: 178, leaf: 'round', flower: 'blue', eyes: 'sparkle', size: 1.1, pattern: 'spots' } },
    thorn: { name: 'いにしえのとげ', looks: { hue: 22, leaf: 'pointed', flower: 'red', eyes: 'round', size: 1.1, pattern: 'stripe' } },
  };

  // ---- 数値 ---------------------------------------------------------------
  D.NUM = {
    kidWater: 3,        // ひとりが運べる水
    succBonus: 2,       // 多肉の葉の追加
    rootGift: 3,        // 根を張った子が仲間に託す水
    treeRefill: [2, 3], // 荒野の木で休んだときの回復（若木, 育った木）
    treeGrowGens: 2,    // 若木が育つまでの世代
    vision: 2, visionGlow: 1, visionHigh: 1,
    rosterMax: 8,
    greenStep: 4,       // 丘の木がこの本数ふえるごとに緑が一歩ひろがる
    greenMax: 5,
    dewStep: 6,         // 丘の木この本数ごとに朝露のしずく+1
    shaftCost: 2,
    fullReturnBonus: 1, // 三人そろって帰ったときのしずく
  };
})(typeof window !== 'undefined' ? window : globalThis);
