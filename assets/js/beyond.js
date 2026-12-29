/*
 * ONE PROMPT WORLDS — BEYOND ONE PROMPT の作品リスト（改修版）
 *
 * WORLDS（games.js）の原型は、1回の指示文で出力されたまま残します。
 * 改修したくなったら、原型のフォルダ（例: game3/）を beyondN/ にコピーし、そちらを直していきます。
 *
 * 作品を増やすときは、この配列の末尾にオブジェクトを1つ追加するだけです。
 *   - フォルダ名は beyond1/ beyond2/ … の着手順の連番にします（原型の番号とはそろえない）。
 *     カードの「BEYOND 01」などの番号は、フォルダ名の数字から自動で付きます。
 *   - status が 'released' の作品は「完成」、それ以外は「開発中」の欄に並びます。
 *   - basedOn に原型のフォルダ名を書くと、WORLDS 側の原型カードに案内バッジが付きます。
 *   - サイト内のパスは beyond.html からの相対パスで書きます（先頭に / を付けない）。
 *   - サムネイルは 16:9 の実際のゲーム画面。1280×720 と 640×360 の2枚を用意します。
 *
 * 項目
 *   title          作品名（必須）
 *   subtitle       副題（任意）
 *   genre          ジャンル
 *   description    1〜2行の紹介文（ネタバレは書かない）
 *   path           サイト内の起動ページ。フォルダ名を作品番号にも使う（例: 'beyond1/index.html'）
 *   playUrl        独立公開した本編のURL（任意。PLAY のリンクだけ path より優先）
 *   basedOn        原型のフォルダ名の配列（例: ['game3']。複数の原型をまとめた場合は複数書く）
 *   status         'dev'（開発中）または 'released'（完成）
 *   version        バージョン（例: '0.1'。完成で '1.0'）
 *   updatedDate    最終更新日（YYYY-MM-DD 形式）
 *   changelog      更新履歴のURL（任意。例: GitHub 上の beyond1/CHANGELOG.md）
 *   thumbnail      サムネイル 1280×720
 *   thumbnailSmall サムネイル 640×360（任意。なければ thumbnail を使う）
 *   thumbnailAlt   画像の代替テキスト（任意）
 *   controls       主な操作（例: 'マウス'）
 *   ai             制作AI
 *   accent         カードのアクセント色
 *
 * 例
 *   {
 *     title: '作品名',
 *     genre: 'ジャンル',
 *     description: '1〜2行の紹介文（ネタバレは書かない）',
 *     path: 'beyond1/index.html',
 *     basedOn: ['game3'],
 *     status: 'dev',
 *     version: '0.1',
 *     updatedDate: '2026-11-20',
 *     changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond1/CHANGELOG.md',
 *     thumbnail: 'assets/thumbs/beyond1.webp',
 *     thumbnailSmall: 'assets/thumbs/beyond1-640.webp',
 *     controls: 'マウス',
 *     ai: 'Claude Opus 5.5',
 *     accent: '#ffb85c'
 *   }
 */
window.OPW_BEYOND = [
  {
    title: '賽駆け 天下',
    subtitle: '戦国すごろく全国版',
    genre: 'サイコロ行軍・全国国盗り',
    description: '永禄三年、奥羽から九州までの 八十五か国に 五十九の大名家が ひしめく。賽の目を 軍勢に配り、進軍させるか、城で 徴兵・開墾・築城を 命じるか。十年ごとの区切りを 延長しながら、天下統一を めざす。',
    path: 'beyond1/index.html',
    basedOn: ['game15'],
    status: 'released',
    version: '0.5',
    updatedDate: '2026-11-22',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond1/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond1.webp',
    thumbnailSmall: 'assets/thumbs/beyond1-640.webp',
    thumbnailAlt: '瀬戸内海を挟んで中国・四国の城と軍勢が並ぶ。毛利家が安芸の軍勢に二つの賽を割り当て、進軍できるマスが水色に光っている。',
    controls: 'マウス',
    ai: 'Claude Opus 5.5',
    accent: '#e3b955'
  },
  {
    title: 'GUILDWARD',
    genre: 'ギルドRPG・クォータービュー攻略',
    description: '丘の町カザミの 冒険者ギルド「風見鶏」。正式な冒険者に なったばかりの 少年斥候リコが、依頼板から 依頼を選び、同行する 仲間を 二人 選んで 出かける。押す、凍らせる、吹き飛ばす。連れていく 仲間しだいで、攻略の 道すじが 変わる。腕だめしの 印を 集め、仲間に お守りを 持たせ、こなした 依頼にも 別の 二人で 挑める。第一章を 終えたら、雪の 峠を こえる 第二章へ。峠の 依頼を こなすと、仲間の 道具も もう一段 鍛えられる。第二章は、峠の 頂で ひと区切り。重なって 見える 相手は、F キーで 選び分けられる。',
    path: 'https://shioa2006-game.github.io/GUILDWARD/',
    basedOn: ['game21'],
    status: 'dev',
    version: '0.8',
    updatedDate: '2026-12-04',
    changelog: 'https://github.com/shioa2006-game/GUILDWARD/blob/main/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond2.webp',
    thumbnailSmall: 'assets/thumbs/beyond2-640.webp',
    thumbnailAlt: '「GUILDWARD」のタイトル画面。夕焼けの丘に浮かぶ小さな高台に、斥候リコ・重戦士ガルド・氷の術師セナと荷馬車が並び、右上で金色の風見鶏が回っている。',
    controls: 'マウス',
    ai: 'Claude Fable 5.2・Claude Opus 5.5・Codex',
    accent: '#e8c860'
  },
  {
    title: 'LUMEN REEL Beyond',
    subtitle: 'まわる灯台と三つの海路',
    genre: 'リール構築パズル',
    description: '三つのレンズ窓を持つ灯台の、真鍮とガラスの光学装置を操る。リールの出目がそのまま光の通り道になり、三本の平行な光が夜の海の舟を港へ導く。照射の前には、窓に並んだ鏡を回して光の向きを変えられる。夜明けの工房では、集めた部品を自由に組み替え、光学実験室で試し照射して確かめられる。五つの章・全 20 夜の物語は一手ごとに自動で保存され、少しずつ遊び進められる。スマートフォンの縦画面と、日本語・英語に対応。',
    path: 'beyond3/index.html',
    basedOn: ['game4'],
    status: 'dev',
    version: '0.4.1',
    updatedDate: '2026-12-05',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond3/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond3.webp',
    thumbnailSmall: 'assets/thumbs/beyond3-640.webp',
    thumbnailAlt: '「LUMEN REEL Beyond」のプレイ画面。左の真鍮の光学装置から、赤白の灯台の三つのレンズ窓を通って、三本の平行な光が月夜の海の舟へ伸びている。',
    controls: 'タッチ・マウス・キーボード',
    ai: 'Claude Opus 5.5',
    accent: '#ffc94d'
  },
  {
    // 仮登録（制作中）。遊べる版ができるまで path とサムネイルは置かない。
    // path が無いとカード番号が並び順から付くので、この項目は 4 番目に置いておく（BEYOND 04 ＝ beyond4/）。
    title: '万国布武 — 1582 —',
    genre: '箱庭型歴史戦略シミュレーション',
    description: '本能寺の変が起きなかった 1582 年。織田信長として日本をまとめ、海を渡って東アジアへ、さらにユーラシアの国々へ。一枚の地図の上で城下を育て、国ごとに違う軍や技と出会いながら版図を広げる。いまは設計を進めている制作中の作品で、まだ遊べない。',
    basedOn: ['game30'],
    status: 'dev',
    updatedDate: '2026-12-13',
    controls: 'マウス',
    ai: 'Claude Fable 5.2・GPT-6.3 Astra・Claude Opus 5.5',
    accent: '#e3be79'
  },
  {
    title: 'LITTLE LIEVE',
    subtitle: 'リーヴェの街角',
    genre: '街づくり・経営シミュレーション',
    description: '若き領主シオンと仲間たちが、馬車で海の見える領地にやってきた。街道の脇か、橋を渡った川辺か。最初の火を灯す場所を選び、森を拓き、旅人の足あとをたどりながら、自分だけの宿場を育てよう。',
    path: 'beyond5/index.html?v=0.5.0',
    basedOn: ['game40'],
    status: 'dev',
    version: '0.5.0',
    updatedDate: '2026-12-24',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond5/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond5.webp',
    thumbnailSmall: 'assets/thumbs/beyond5-640.webp',
    thumbnailAlt: '「LITTLE LIEVE — リーヴェの街角」のタイトル画面。シオンたちが栗毛の馬の引く幌馬車とともに、花の咲く川辺の木橋を渡る。',
    controls: 'マウス・キーボード',
    ai: 'GPT-6.3 Astra Ultra・Claude Opus 5.5',
    accent: '#ffcf78'
  },
  {
    title: '影縫いの少女',
    genre: 'ターン制ファンタジーパズル',
    description: '影を持たない少女リラが、金の針で敵の影を足元に縫う。すると、その敵はひと休み。代わりにリラがその技を使える。どの影を奪い、誰の攻撃を残す？　黒猫ノクスと王城をめざす全4章30面。',
    path: 'beyond6/index.html',
    basedOn: ['game46'],
    status: 'released',
    version: '1.2.1',
    updatedDate: '2026-12-22',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond6/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond6.webp',
    thumbnailSmall: 'assets/thumbs/beyond6-640.webp',
    thumbnailAlt: '「影縫いの少女」のタイトル画面。黒い月を背に、銀髪の少女リラが金の針を手に浮かび、光る糸がリラと黒猫ノクスを包む。',
    controls: 'タッチ・マウス・キーボード',
    ai: 'GPT-6.3 Astra',
    accent: '#89ffea'
  },
  {
    title: 'ふみあと崖町',
    subtitle: '風の大工と はじめての夜市',
    genre: '街づくり・生活シミュレーション',
    description: '海に面した大きな崖を、ドールハウスのように横から見る町づくり。浜の漁師、坑道の火使い、崖上の蔦編みが、それぞれの暮らしを営んでいる。住民がよじ登る岩肌の〈ふみあと〉と、頭の上に浮かぶ願いを手がかりに、階段や橋や工房を建てて、三つの一族をつなごう。道具をしまって暮らしだけを眺める〈鑑賞モード〉つき。',
    path: 'beyond7/index.html',
    basedOn: ['game49'],
    status: 'dev',
    version: '0.3.2',
    updatedDate: '2026-12-26',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond7/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond7.webp',
    thumbnailSmall: 'assets/thumbs/beyond7-640.webp',
    thumbnailAlt: '『ふみあと崖町』のプレイ画面。青い屋根の漁師の家が並ぶ浜辺から、崖の上へ長い木の階段がのび、住民たちが列になって上っていく。海の向こうには、灯台のある島が見える。',
    controls: 'マウス・キーボード',
    ai: 'Claude Opus 5.5・Claude Opus 5.6',
    accent: '#9cc9e8'
  },
  {
    title: 'ねえ、ボータム',
    subtitle: '谷のことばと角笛',
    genre: 'ことば解読パズル',
    description: 'おばあちゃんが残したのは、小さな角笛と、ひとことも読めない手紙。谷の子のまねをして角笛を吹くと、丘の向こうで大きな目が開いた。今度は、札を一枚だけ替えてみよう。ことば帖に発見を集めながら、朝の谷から夜の森へ。第2章までの全6場面を収録。',
    path: 'beyond8/index.html',
    basedOn: ['game58'],
    status: 'dev',
    version: '0.1.0',
    updatedDate: '2026-12-27',
    changelog: 'https://github.com/shioa2006-game/ONE_PROMPT_WORLDS/blob/main/beyond8/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond8.webp',
    thumbnailSmall: 'assets/thumbs/beyond8-640.webp',
    thumbnailAlt: '『ねえ、ボータム』のタイトル画面。花咲く谷で角笛を持つ赤い頭巾の子と羊を、髪に小さな森をのせたボータムが見つめている。',
    controls: 'タッチ・マウス・キーボード',
    ai: 'Codex Astra・Claude Opus 5.6（原作）',
    accent: '#aada87'
  },
  {
    title: '言葉の魔法使いフィン',
    subtitle: '第一章　塔は六つ、影は七つ',
    genre: '魔法言語アドベンチャーRPG',
    description: '凧とシャボン玉に、同じ字が見える。もうひとつ見つけたら、その意味を読みといてみよう。魔法学院の一年生フィンが覚えた言葉は、並べ方しだいでいろいろな魔法になる。ロッタとニルスと一緒に、教室で、町で、森の奥で、自分で考えた呪文をためす冒険の第一章。',
    path: 'beyond9/index.html',
    playUrl: 'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/',
    basedOn: ['game62'],
    status: 'dev',
    version: '0.2.1',
    updatedDate: '2026-12-29',
    changelog: 'https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/blob/main/CHANGELOG.md',
    thumbnail: 'assets/thumbs/beyond9.webp?v=20261229-1',
    thumbnailSmall: 'assets/thumbs/beyond9-640.webp?v=20261229-1',
    thumbnailAlt: '『言葉の魔法使いフィン』の題字と、青空の魔法学院を背に並ぶロッタ、フィン、ニルス。',
    controls: 'タッチ・マウス・キーボード',
    ai: 'GPT-6.3 Astra・Claude Opus 5.6（原作）',
    accent: '#77d7d3'
  }
];
