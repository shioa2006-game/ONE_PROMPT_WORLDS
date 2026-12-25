// ふみあと崖町 ― ゲームデータ（定数・建物・住民・台詞）
(function (G) {
  'use strict';
  const FM = G.FM = G.FM || {};

  const W = 200, H = 120, CS = 16;
  const T = { AIR: 0, ROCK: 1, BASALT: 2, SAND: 3, SOIL: 4, ORE: 5, RUBBLE: 6, VENT: 7, WATER: 8 };

  // 一族
  const COMS = {
    fish: { key: 'fish', name: '漁師', full: '浜の漁師', color: '#4a8fd0', dark: '#2a5a8a', hub: [30, 98], icon: 'fish' },
    fire: { key: 'fire', name: '火使い', full: '坑道の火使い', color: '#e0702e', dark: '#8f3d15', hub: [79, 70], icon: 'fire' },
    vine: { key: 'vine', name: '蔦編み', full: '崖上の蔦編み', color: '#62a84a', dark: '#336b28', hub: [134, 25], icon: 'vine' },
    bee: { key: 'bee', name: '蜂飼い', full: '裂け谷の蜂飼い', color: '#e4b53a', dark: '#8f6a14', hub: [170, 40], icon: 'bee' },
  };
  const MAIN_COMS = ['fish', 'fire', 'vine'];
  const PLAZA = [86, 25];

  // 建物の定義
  // cat: road/home/work/rest/market, com: 担い手の一族（null=だれでも）
  // sells: 売る品, workers: 働き手の数, spot: 働く位置（床の列のオフセット）
  const B = {
    house: { name: '家', cat: 'home', w: 3, h: 3, cost: 18, cap: 3, desc: '3人まで暮らせる。近くの一族が住み、住む人に合わせて見た目が変わる。新しい住民は空き家があると来てくれる。', light: 1 },
    forge: { name: '鍛冶場', cat: 'work', w: 4, h: 3, cost: 38, com: 'fire', workers: 2, sells: ['hooks', 'tools'], fire: 1, light: 2, sound: 'hammer', spot: [1, 2], desc: '火使いの自慢の工房。釣り針や道具を作る。煙と熱が真上に昇り、槌の音が響く。', special: 'fire' },
    kiln: { name: 'ガラス窯', cat: 'work', w: 3, h: 3, cost: 40, com: 'fire', workers: 2, sells: ['glass'], fire: 1, light: 2, spot: [0, 2], desc: '火使いの自慢の工房（もう一つの選択肢）。色ガラスの灯りを作る。煙と熱が昇る。', special: 'fire', unlock: 'fire_vine' },
    altar: { name: '火の祭壇', cat: 'rest', w: 2, h: 2, cost: 14, com: 'fire', social: 1, light: 2, desc: '火使いが夕方に集まる場所。夜は遠くからも炎が見える。' },
    market: { name: '魚市場', cat: 'work', w: 4, h: 2, cost: 28, com: 'fish', workers: 2, sells: ['fish'], spot: [1, 1], desc: '漁師の自慢の店。漁師が魚を運んできて、ほかの一族が買いに来る。浜から遠いほど漁師は運ぶ道を歩く。', special: 'fish' },
    smoke: { name: '燻製小屋', cat: 'work', w: 2, h: 3, cost: 26, com: 'fish', workers: 1, sells: ['fish'], fire: 1, spot: [0, 2], desc: '漁師の自慢の店（もう一つの選択肢）。燻した魚は日持ちがする。小さな煙が昇る。', special: 'fish', unlock: 'fish_fire' },
    rack: { name: '干し場', cat: 'work', w: 3, h: 2, cost: 10, com: 'vine', workers: 1, spot: [1, 1], desc: '蔦編みが蔦や布を干す。風と温かい空気が好き。', wantsWarm: 1 },
    loom: { name: '機織り小屋', cat: 'work', w: 4, h: 3, cost: 34, com: 'vine', workers: 2, sells: ['rope', 'cloth'], spot: [1, 2], desc: '蔦編みの自慢の工房。縄や布を織る。漁師は網の縄を買いに来る。', special: 'vine' },
    dye: { name: '染め場', cat: 'work', w: 3, h: 2, cost: 28, com: 'vine', workers: 1, sells: ['cloth'], spot: [1, 1], desc: '蔦編みの自慢の工房（もう一つの選択肢）。貝や花で布を染める。', special: 'vine', unlock: 'fish_vine' },
    wax: { name: '蜜蝋工房', cat: 'work', w: 3, h: 2, cost: 26, com: 'bee', workers: 1, sells: ['honey'], spot: [1, 1], desc: '蜂飼いの工房。蜂蜜と蝋燭を売る。花の近くだとよく採れる。', special: 'bee', unlock: 'bee' },
    mill: { name: '風車', cat: 'work', w: 3, h: 5, cost: 44, com: null, workers: 1, spot: [1, 4], desc: '風の強い高い場所でよく回る。近くのパン窯に粉を運ぶ。', needWind: 1, unlock: 'bee' },
    bakery: { name: 'パン窯', cat: 'work', w: 3, h: 3, cost: 32, com: null, workers: 1, sells: ['bread'], fire: 1, light: 1, spot: [1, 2], desc: 'パンを焼く。風車の粉で焼くとおいしい。だれもが買いに来る。', unlock: 'mill' },
    tavern: { name: '酒場', cat: 'rest', w: 5, h: 3, cost: 42, com: null, workers: 1, social: 3, light: 2, spot: [3, 2], desc: '夕方、一族をこえて人が集まる。', unlock: 'tavern' },
    bench: { name: 'ベンチ', cat: 'rest', w: 2, h: 1, cost: 4, social: 1, desc: '座って休む場所。海の見える縁に置くと、お年寄りのお気に入りになる。' },
    lamp: { name: '街灯', cat: 'rest', w: 1, h: 2, cost: 5, light: 2, desc: '夜の道を照らす。灯りの道は夜でも人が通る。' },
    flower: { name: '花壇', cat: 'rest', w: 2, h: 1, cost: 3, desc: '町を彩る。蜂飼いの工房の近くだと蜜が増える。' },
    swing: { name: 'ブランコ', cat: 'rest', w: 2, h: 2, cost: 6, play: 1, desc: '子どもたちの遊び場。' },
    stall: { name: '屋台', cat: 'market', w: 2, h: 2, cost: 6, desc: '夜市の店。広場の近くに置くと夜市がにぎやかになる。', unlock: 'stall' },
  };

  // 交通（つなぐ）道具
  const R = {
    stairs: { name: '階段', cost: 2, desc: 'だれでも通れる。斜めにドラッグ。端には自動で踊り場がつく。', elder: 1 },
    ladder: { name: 'はしご', cost: 1, desc: '安くて速い。お年寄りは使えない。縦にドラッグ。', elder: 0 },
    plat: { name: '橋・テラス', cost: 2, desc: '横にドラッグ。両端が岩につけば長い橋、片側だけならテラス。', elder: 1 },
    lift: { name: '滑車', cost: 1, base: 18, desc: '縄と籠で一気に上り下り。だれでも使える。縦にドラッグ。', elder: 1, unlock: 'fish_fire' },
    dig: { name: '掘る', cost: 2, desc: '岩を掘ってトンネルや部屋を作る。瓦礫は1マス1、岩や土は1マス2。黒い玄武岩は掘れない。', unlock: 'dig' },
  };

  const GOODS = {
    hooks: { name: '釣り針', icon: 'hook', from: ['forge'], who: ['fish'], every: 0.9, needCom: 'fire' },
    tools: { name: '道具', icon: 'tool', from: ['forge'], who: ['vine', 'bee', 'fish'], every: 3.2, needCom: 'fire' },
    glass: { name: '色ガラスの灯り', icon: 'glass', from: ['kiln'], who: ['fish', 'vine', 'bee', 'fire'], every: 4, needCom: 'fire' },
    fish: { name: '魚', icon: 'fish', from: ['market', 'smoke', 'fishhub'], who: ['fire', 'vine', 'bee'], every: 1.2, needCom: 'fish' },
    rope: { name: '縄', icon: 'rope', from: ['loom', 'vinehub'], who: ['fish'], every: 2.2, needCom: 'vine' },
    cloth: { name: '布', icon: 'cloth', from: ['loom', 'dye'], who: ['bee', 'fire'], every: 3, needCom: 'vine' },
    honey: { name: '蜂蜜', icon: 'honey', from: ['wax', 'beehub'], who: ['fish', 'fire', 'vine'], every: 2, needCom: 'bee' },
    bread: { name: 'パン', icon: 'bread', from: ['bakery'], who: ['fish', 'fire', 'vine', 'bee'], every: 1.3, needCom: null },
  };

  // 出会いで思いつく建て方
  const UNLOCKS = {
    dig: { label: '岩の掘り方', items: ['dig'], text: '火使いが、岩の掘り方を教えてくれた。' },
    fish_fire: { label: '漁師×火使い', items: ['lift', 'smoke'], text: '漁師の縄さばきと火使いの巻き上げ機。滑車と燻製小屋を思いついた。' },
    fire_vine: { label: '火使い×蔦編み', items: ['kiln', 'longbridge'], text: '鉄の金具と蔦の縄。長い吊り橋とガラス窯を思いついた。' },
    fish_vine: { label: '漁師×蔦編み', items: ['dye'], text: '貝の紫と蔦の糸。染め場を思いついた。' },
    tavern: { label: '一族をこえた集まり', items: ['tavern'], text: '一族をこえて語り合う場所がほしい、という声。酒場を思いついた。' },
    bee: { label: '蜂飼いとの出会い', items: ['wax', 'mill'], text: '蜂飼いから、花と蜜と風車の話を聞いた。蜜蝋工房と風車を思いついた。' },
    mill: { label: '風車の粉', items: ['bakery'], text: '風車が回り出した。粉があればパンが焼ける。' },
    stall: { label: '夜市の灯', items: ['stall'], text: '夜市の灯がひとつともった。広場に屋台を出せるようになった。' },
  };

  // はじめの住民
  const ROSTER = [
    { id: 'thomas', name: 'トマス', com: 'fish', age: 'adult', sex: 'm', traits: ['世話好き'], look: { skin: 1, hair: 2, beard: 1, hat: 1 } },
    { id: 'nelly', name: 'ネリ', com: 'fish', age: 'adult', sex: 'f', traits: ['歌好き'], look: { skin: 0, hair: 4, hat: 0 } },
    { id: 'bobbin', name: 'ボビン', com: 'fish', age: 'elder', sex: 'm', traits: ['昔話好き'], look: { skin: 1, hair: 6, beard: 1, hat: 1 } },
    { id: 'piko', name: 'ピコ', com: 'fish', age: 'child', sex: 'm', traits: ['好奇心旺盛'], courage: 13, look: { skin: 0, hair: 3, hat: 1 } },
    { id: 'gram', name: 'グラム', com: 'fire', age: 'adult', sex: 'm', traits: ['頑固'], look: { skin: 2, hair: 5, beard: 1 } },
    { id: 'ilsa', name: 'イルザ', com: 'fire', age: 'adult', sex: 'f', traits: ['力持ち'], look: { skin: 1, hair: 5 } },
    { id: 'oben', name: 'オーベン', com: 'fire', age: 'elder', sex: 'm', traits: ['語り部'], look: { skin: 2, hair: 6, beard: 1 } },
    { id: 'ru', name: 'ルゥ', com: 'fire', age: 'child', sex: 'f', traits: ['夢見がち'], courage: 15, look: { skin: 1, hair: 5 } },
    { id: 'silva', name: 'シルヴァ', com: 'vine', age: 'adult', sex: 'f', traits: ['心配性'], look: { skin: 0, hair: 1 } },
    { id: 'jorun', name: 'ヨルン', com: 'vine', age: 'adult', sex: 'm', traits: ['高い所好き'], look: { skin: 1, hair: 3 } },
    { id: 'elda', name: 'エルダ', com: 'vine', age: 'elder', sex: 'f', traits: ['物知り'], look: { skin: 0, hair: 6 } },
    { id: 'finn', name: 'フィン', com: 'vine', age: 'child', sex: 'm', traits: ['いたずら好き'], courage: 12, look: { skin: 0, hair: 1 } },
    { id: 'hanika', name: 'ハニカ', com: 'bee', age: 'adult', sex: 'f', traits: ['のんびり'], look: { skin: 1, hair: 3 } },
    { id: 'bald', name: 'バルド', com: 'bee', age: 'elder', sex: 'm', traits: ['花好き'], look: { skin: 1, hair: 6, beard: 1 } },
    { id: 'pom', name: 'ポム', com: 'bee', age: 'child', sex: 'f', traits: ['人なつこい'], courage: 11, look: { skin: 0, hair: 2 } },
  ];

  const NAMES = {
    fish: { m: ['ハーロウ', 'ギデオン', 'コルム', 'ウィレム', 'オスカ', 'ロイド', 'セブ'], f: ['マリナ', 'テッサ', 'ブリン', 'ロゼ', 'エイダ', 'カリス'] },
    fire: { m: ['ブラント', 'ドルガン', 'ケルン', 'ヴァルク', 'オズリ'], f: ['ヒルデ', 'ソルヴェ', 'イグナ', 'ブレア', 'カルラ'] },
    vine: { m: ['アシュ', 'リンデン', 'オーリン', 'ティモ', 'ケイル'], f: ['ウィロウ', 'アイヴィ', 'リラ', 'フェルナ', 'ミルテ'] },
    bee: { m: ['ジャスパ', 'ボリジ', 'ナッツ'], f: ['クローバ', 'ミモザ', 'ヘザー'] },
  };
  const TRAITS = ['世話好き', '歌好き', '好奇心旺盛', 'のんびり', '心配性', '力持ち', '夢見がち', '高い所好き', '甘党', '夜更かし', '早起き', '人なつこい'];

  // 地域名（カメラ中心の表示）
  const ZONES = [
    { name: '海', x0: 0, x1: 14, y0: 0, y1: 120 },
    { name: '浜辺', x0: 14, x1: 55, y0: 80, y1: 120 },
    { name: '坑道', x0: 62, x1: 135, y0: 58, y1: 90, inside: 1 },
    { name: '崖の中腹', x0: 50, x1: 78, y0: 40, y1: 98 },
    { name: '風見の広場', x0: 74, x1: 98, y0: 0, y1: 40 },
    { name: '崖上の草原', x0: 98, x1: 122, y0: 0, y1: 40 },
    { name: '蔦編みの森', x0: 122, x1: 156, y0: 0, y1: 40 },
    { name: '裂け谷', x0: 155, x1: 173, y0: 24, y1: 82 },
    { name: '東の野原', x0: 167, x1: 200, y0: 0, y1: 40 },
    { name: '空', x0: 0, x1: 200, y0: 0, y1: 26 },
    { name: '崖の奥', x0: 0, x1: 200, y0: 0, y1: 120 },
  ];

  // 資材のやりくり（v0.2.0 で調整。値と理由は DEVELOPMENT_NOTES.md）
  // start：はじめの資材／dream・dreamExact：願いのお礼（思い描いた場所の近くなら dreamExact）
  // dig：掘る費用（1マスあたり。soft は土と砂）
  const ECON = { start: 160, dream: 14, dreamExact: 20, dig: { rubble: 1, soft: 2, rock: 2 } };
  // 資材がふえた理由の名前（資材の表示にのせる）
  const GAIN_KINDS = {
    work: 'ふだんの仕事', craft: '工房の品づくり', trade: '商い', dream: '願いのお礼', meet: 'はじめての出会い',
    disc: '発見', lantern: '夜市の灯', arrive: '新しい住民', refund: '撤去・もとに戻す',
  };

  FM.D = { W, H, CS, T, COMS, MAIN_COMS, PLAZA, B, R, GOODS, UNLOCKS, ROSTER, NAMES, TRAITS, ZONES, SEA: 100, ECON, GAIN_KINDS,
    // Beyond7 の版（タイトル画面・設定に表示し、セーブにも記録する）
    EDITION: 'BEYOND 07', VERSION: '0.3.0' };
})(typeof window !== 'undefined' ? window : globalThis);
