/* ひとびとの性質と、魔法をかけられたときの反応。
 * react の見出しは magic.js の現象名。文字列なら その人の せりふ、'@'で始まれば地の文。 */
(function () {
  'use strict';
  const KM = window.KM, D = n => (c, e) => KM.chars[n](c, e);
  KM.addThings({
    noe: { name: 'ノエ', person: true, char: 'noe', box: [-52, -226, 104, 228], base: { S: 1 }, draw: D('noe'), sway: true, tail: '…って わたしの声！', ono: null, lift: 76, mat: 'person', pitch: 560,
      react: { glow: 'わっ、わたし…… 光ってる！', dazzle: 'まぶしっ！ 自分が まぶしい！', warm: 'ぽかぽか。おふろあがりみたい', hot: 'あつい あつい！ ゆげ でてない？ でてるよね？', freeze: 'さ、さ、さむい……まつげが こおった', float: 'うわっ、足が…… 浮いてる！', heavy: 'うっ。靴が 地面に くっついたみたい', crush: 'ず、ずしん……一歩も うごけない……', mute: '…………！（口は うごくのに、声が でない！）', othervoice: 'あー、あー。……これ、だれの 声！？', chorus: 'わたしの 声が、ふたりぶん 聞こえる！', star: '浮いて、光って……なんだか、すごく 遠くまで 見える 気がする', rainbow: 'さ、さむいけど……にじが 出た！', flame: 'もえてる！？ あ、でも 熱くない。……魔法の 火だ' } },
    kara: { name: () => KM.S && !KM.F('kara') ? 'すきとおった 生きもの' : 'カラ', person: true, char: 'kara', box: [-54, -112, 108, 114], mid: [0, -58], get base() { const o = KM.S && KM.S.flags.karaStar; return { L: o ? 3 : 0, H: 0, W: 0, S: o ? 1 : 0 }; }, cap: { L: 4 }, draw: (c, e) => KM.chars.kara(c, Object.assign(e, { flower: KM.F('karaFlower') })), noTint: true, ownFrost: true, floats: false, lift: 40, mat: 'person', selfLit: true, pitch: 900, ono: 'きらん', tail: 'きらん', get lcol() { return KM.S && KM.F('karaStar') ? KM.starCol() : '#ffe08a'; },
      react: { glow: '@カラの からだじゅうに、ひかりが ゆきわたった。うれしそうに くるくる 回っている！', dazzle: '@カラが、まぶしいくらいに 光っている。とくいげだ。', melt: '@カラが、ほわっと ゆるんだ。ほっぺたが すこし 赤い。', warm: '@カラが、ぽかぽかで とろけそうに なっている。', hot: '@カラから ゆげが。「おふろ……」という 顔。', heavy: '@ぽてっ。カラが 地面に おりて、自分の 足あとに びっくりしている。', crush: '@ずしん。カラが ぴくりとも うごけなくなって、目を ぱちぱちしている。', speak: 'ア……アー？　…………！！（しゃべれたことに、自分で いちばん おどろいている）', chorus: '@ふたつの 声で、カラが ひとり合唱を はじめた。', star: '@カラが 浮いて、光っている。……ずっと 見ていたくなる 光だ。' } },
    don: { name: 'ドン', person: true, char: 'don', box: [-78, -222, 156, 224], base: { W: 3, S: 1 }, cap: { W: 4 }, draw: D('don'), sway: true, lift: 92, mat: 'person', tail: '……なんだ', pitch: 210,
      react: { glow: 'わあ。……ぼく、ランプに なったの はじめて', dazzle: 'みんな、まぶしくない？ だいじょうぶ？', warm: 'あったかい。日なたの 石の きもち', hot: 'ぼくの うえで、めだまやきが やけるよ', freeze: 'ひんやり。……ふゆの 石は、いつも こうだよ', float: 'わ……。わあ……！', heavy: 'ちょっと、しずんだ', mute: '（こまった 顔で、ゆっくり 首を かしげている）', othervoice: 'これ、ぼくの 声？ ……けっこう すき', chorus: 'こえが ふたり。さみしくないね', rainbow: 'ぼくから、にじが でてる……', star: 'ノエ、みて。ぼく、うかんで、ひかってる。……なんだろう、むねが きゅっとする', flame: 'ぼく、もえてる？ 石だから へいき' } },
    corne: { name: 'コルネ', person: true, char: 'corne', box: [-68, -224, 136, 226], base: { S: 2 }, draw: D('corne'), sway: true, lift: 80, mat: 'person', tail: '……ですって！', pitch: 640,
      react: { glow: 'ちょっと！ わたしは ランプじゃ ないわ！', dazzle: 'めがねが 反射して なにも 見えない！', warm: '……まあ、わるくないわね', hot: 'あつい！ 前髪が ちりちりに なる！', freeze: 'さ、寒い！ 返しなさい、いますぐ 返しなさい！', float: 'きゃあ！？ スカート！ スカート おさえてるから 見ないで！', heavy: 'お、重い……。いま『太った？』って 思ったでしょ！', crush: 'うごけない……。床が ぬける！ 床が！', mute: '（ものすごい いきおいで 文句を 言っているが、なにも 聞こえない）', othervoice: 'な、なによ この 声！ ……わ、笑わないで！', chorus: 'ひとりで ハモれるじゃない。……もう一回 やって', star: '浮いて、光って……。こんな 現象、図鑑にも のってない。……でも、きれい', rainbow: 'さむいけど、にじは きれい。さむいけど！', flame: 'もえてる もえてる！ ……あれ、熱くない？' } },
    balto: { name: 'バルト先生', person: true, char: 'balto', box: [-84, -340, 168, 342], base: { S: 1 }, draw: D('balto'), sway: true, lift: 60, mat: 'person', tail: '、であるぞ', pitch: 150,
      react: { glow: 'おお、ひげが！ わしの ひげが かがやいておる！', dazzle: 'ひげが まぶしくて、黒板が 見えん！', warm: 'ふむ……ひざの いたみが やわらぐのう', hot: 'ひげから ゆげが！ ひげ蒸しじゃ！', freeze: 'ぶるるっ。ひ、ひげに つららが……', float: 'おっとっと。浮くのは 四十年ぶりじゃ！', heavy: 'ぬう、腰に くる……', crush: '……ノエくん。わしを 床に うめる つもりかね', mute: '（身ぶり手ぶりで、ものすごく いいことを 言っているようだ）', othervoice: 'エヘン。えー、本日の 授業は――なんじゃ この 声は！', chorus: 'わしの 声に、合いの手が 入っておる！', star: '浮いて、光る……。はて、むかし 本で、そんな ものの 話を……なんという 言葉だったか', flame: 'ひげが 火事！？ ……ほう、熱くない。みごとな 合わせ技じゃ' } },
    olga: { name: 'オルガ校長', person: true, char: 'olga', box: [-72, -242, 144, 244], base: { S: 1 }, draw: D('olga'), sway: true, lift: 70, mat: 'person', tail: 'ですよ、ほほほ', pitch: 420,
      react: { glow: 'あらまあ。しわが よく 見えて こまるわ', dazzle: 'わたしも まだまだ かがやけるのね', warm: 'ほほほ。毛布より いいわね', hot: 'あらあら、お茶が わかせそう', freeze: 'あら、ひんやり。千年前の 校則では、これは 反省室 三日ですよ', float: 'まあ！ この 高さから 見るのは 初めてよ', heavy: 'あらまあ、貫禄が ついたこと', crush: 'ほほ。この 学校は、わたしが 重しに なっているようなものね', mute: '（にこにこしながら、かぎ束を じゃらりと 鳴らした）', othervoice: 'あら、若い 声。朝の あいさつが たのしみね', chorus: 'ひとりで 職員会議が できそうだわ', star: 'まあ……。なにか、とても 大切なことを 思い出しそうな……' } },
    juju: { name: 'ジュジュ料理長', person: true, char: 'juju', box: [-66, -248, 164, 250], mid: [0, -110], base: { H: 3, S: 1 }, cap: { H: 4 }, draw: D('juju'), sway: true, lift: 60, mat: 'person', tail: '、ジュッ！', pitch: 330,
      react: { glow: 'おう、照りが 出たな！ うまそうだろ', freeze: '……すぴー……（火トカゲは、寒いと 冬眠する）', float: 'なべが とどかねえ！ おろせ おろせ！', heavy: 'おも……三食 まかない 食いすぎたか', mute: '（なべを カンカン たたいて 抗議している）', othervoice: 'へい らっしゃ……なんだ この 声！', star: '浮いて 光る 料理人。……あたらしい 名物に なるか？', chorus: 'へい らっしゃい らっしゃい！ ……ひとりで 二人前だ' } },
    marta: { name: 'マルタさん', person: true, char: 'marta', box: [-62, -226, 124, 228], base: { S: 1, H: 2 }, draw: D('marta'), sway: true, lift: 70, mat: 'person', tail: 'だよ、あっはっは', pitch: 380,
      react: { glow: 'おやおや、看板むすめに なっちまったねえ', freeze: 'うう、パン生地も こんな きもちかねえ', float: 'あれまあ！ この 体が 浮くなんて、たいした 魔法だ！', heavy: 'これ以上 重くして どうするんだい！', mute: '（笑っている。声は ないのに、にぎやかだ）', othervoice: 'あっはっは！ なんだい この 声！', hot: 'かまどの 前より あついよ！', star: 'なんだい、天使にでも なったのかい、あたしは', chorus: 'あたしが ふたり いるみたいだ。パンも 二倍 焼けるかね' } },
    pam: { name: 'ふたごの パム', person: true, char: 'pam', box: [-40, -152, 80, 154], base: { S: 1 }, start: { S: [['pom', 2]] }, draw: D('pam'), sway: true, lift: 80, mat: 'person', tail: 'もん！', pitch: 760,
      react: { glow: 'ぴかぴかだー！', freeze: 'つめたーい！ もっと やって！', float: 'とんだ とんだ！', heavy: 'おもーい！ すごーい！', mute: '（ぴょんぴょん はねて、たのしそう）', warm: 'ぽっかぽか！', hot: 'あちあちー！', star: 'みてみて！ ぴかぴか ふわふわ！', dazzle: 'びっかびかー！' } },
    pom: { name: 'ふたごの ポム', person: true, char: 'pom', box: [-40, -152, 80, 154], base: { S: 1 }, start: { S: [['pam', 2]] }, draw: D('pom'), sway: true, lift: 80, mat: 'person', tail: 'だよう', pitch: 700,
      react: { glow: 'ひかった……はずかしい……', freeze: 'さむいよう……', float: 'た、たかいよう！', heavy: 'うごけないよう……', mute: '（なみだめで 口を ぱくぱくしている）', warm: 'あったかい……ねむい……', hot: 'あついよう！', star: 'きれい……ぼくなのに……', dazzle: 'まぶしいよう' } },
    mother: { name: '母さん', person: true, char: 'mother', box: [-60, -230, 120, 232], base: { S: 1 }, draw: D('mother'), mat: 'person', pitch: 430 }
  });
  // 声の高さ（会話の「ぽぽぽ」と、オルゴールの音色に使う）
  Object.entries({ cfrog: 300, frogA: 340, nushi: 95, chick: 1250, cat: 820, fall: 110, far: 500 }).forEach(([k, v]) => { if (KM.things[k]) KM.things[k].pitch = v; });
  const T = KM.things; T.gal.pitch = 180; T.gol.pitch = 200; T.sdoor.pitch = 120; T.gui.pitch = 70;
  Object.assign(T.gal, { react: { mute: '@ガルは、口を ぱくぱくさせている。となりの ゴルが、うんうんと うなずいた。', glow: 'おお、夜でも 見えるぞ。ゲコ', freeze: 'ぬう、石の しんまで 冷える', warm: 'ふむ、日なたぼっこの 気分じゃ', float: 'おお！ この 羽、かざりでは なかったのか！', heavy: 'わしは もとから 重い！' } });
  Object.assign(T.gol, { react: { glow: '@ゴルが 光った。まんざらでも なさそうだ。', freeze: '@ゴルが、カタカタと 歯を 鳴らしている。', warm: '@ゴルの 眉間の しわが、すこし ゆるんだ。', float: '@ゴルが ぱたぱたと 羽を うごかして、とくいげに 浮いている。' } });
  Object.assign(T.nushi, { react: { glow: '@ぬしガエルが 光って、湖が ひるまのように 明るくなった。', freeze: '@ぬしガエルは、冬眠の したくを はじめた。', warm: '@ぬしガエルが、うっとりと 目を ほそめた。', hot: '@ぬしガエルから もくもくと ゆげ。', float: '@ぬしガエルが、風船のように ぷかぷか 浮いた。こガエルが あわてている。', heavy: '@岩が みしみし いっている。', mute: '@ぬしガエルは、また しょんぼりと 口を とじた。' } });
  Object.assign(T.sdoor, { react: { glow: '@とびらの顔が まぶしそうに 目を ほそめた。', freeze: '@とびらの顔が「へっ……へっ……」と、くしゃみを がまんしている。', warm: '@とびらの顔が、とろんと した。', mute: '@とびらの顔は、まだまだ 言いたそうに 口を うごかしている。' } });
  const fr = { glow: '@カエルが、みどり色の ランプに なった。', freeze: '@カエルが かちこち。目だけ きょろきょろしている。', warm: '@カエルが、のびーっと のびた。', hot: '@カエルが とびはねた！ あちち！', float: '@カエルが ふわふわ 浮いて、空中で 平泳ぎを している。', heavy: '@べちっ。カエルが ひらべったく なった。', mute: '@カエルは のどを ふくらませて……音が しない。もう一度。……しない。', othervoice: '@カエルが 鳴いた。……ぜんぜん カエルの 声じゃない！', star: '@光る カエルが 宙に 浮いている。ちょっと 神々しい。' };
  T.cfrog.react = fr; T.frogA.react = fr;
  T.cat.react = { glow: '@ねこの 目より、ねこの ほうが 光っている。', freeze: '@ねこが、ぶわっと 毛を ふくらませた。', warm: '@ねこが とろけた。完全に とろけた。', float: '@ねこは 浮いても、なにごとも なかったように 顔を 洗っている。', heavy: '@ねこが 重くなった。どいてくれない ときの、あの 重さだ。', mute: '@ねこが 鳴いた。音は しない。「…（ニャー）」', othervoice: '@ねこが、ねこじゃない 声で 鳴いた。町の 人が 二度見した。' };
  T.chick.react = { glow: '@ひなが、ひよこ色に 光った。', warm: '@ひなは ぽかぽか。でも、まだ 巣を 見あげている。', freeze: '@ひなが ふるえている！ はやく もどしてあげよう。', float: '@ひなの 体が、わたげのように ふわりと 浮いた！', heavy: '@ひなが 地面に すわりこんだ。……ぎゃくだ、ぎゃく。', mute: '@ひなの 口が うごいている。でも、声が ない。' };
  T.fish.react = Object.assign({ warm: '@さかなが「いい湯だな」という 顔に なった。', float: '@さかなが 空中を およいでいる。' }, T.fish.react);

  // どの人にも、どのものにも使える、共通の文
  KM.GEN = {
    glow: n => `${n}が、ほんのり 光りだした。`, dazzle: n => `まぶしい！ ${n}が めいっぱい かがやいている。`, dark: n => `${n}の あかりが、すっと 消えた。`, warm: n => `${n}が、ぽかぽかに なった。`, hot: n => `${n}から、ゆげが もくもく あがっている。`, freeze: n => `${n}は、ぱきぱきと 凍りついた。`, melt: n => `${n}の 氷が とけた。`, float: n => `${n}が、ふわりと 浮かんだ。`, heavy: n => `${n}が、ずっしり 重くなった。`, crush: n => `ずしん！ ${n}の 下の 地面が へこんだ。`, mute: n => `${n}から、声が 消えた。`, othervoice: n => `${n}が、だれか ほかの 声に なった！`, chorus: n => `${n}の 声が、ふたいろに ひびいている。`, star: n => `${n}が 浮いて、光っている。……きれいだ。でも、なんと 呼べばいいんだろう。`, rainbow: n => `凍った ${n}を 光が 通って、虹が かかった！`, flame: n => `${n}が、魔法の 炎に つつまれた。ふしぎと、もえない。`, spark: n => `${n}が、ぱちぱち 火花を ちらした！`, skysong: n => `${n}の 声が、風に のって ひびいていく。`, rumble: n => `${n}の 声で、地面が びりびり ゆれる！`, speak: () => '……しゃべれる。しゃべれるぞ！'
  };
  // 近くにいる仲間の一言（その現象を はじめて見たときだけ）
  KM.NOTICE = {
    dark: [['corne', '光が なくなったんじゃないわ。あっちに うつったのよ'], ['balto', 'よく 見なさい。消えたのではない。引っこしたのじゃ']],
    freeze: [['corne', 'ぬくもりを とったら、凍るのね……。先生、そこまで 教えてくれなかったわ'], ['don', 'あげるだけじゃ、ないんだね']],
    float: [['corne', '浮いた！ おもさって、とれるのね'], ['don', 'いいなあ。……いいなあ']],
    mute: [['don', 'こえって、とれるんだ……']], speak: [['don', 'しゃべった！ ……ずっと、しゃべりたかったのかな']],
    star: [['corne', '……ねえ。これ、なんていう 現象？ 図鑑には、名前が ないの'], ['don', 'なんでかな。すごく、なつかしい']],
    rainbow: [['corne', '氷と 光で にじ！？ 記録しなきゃ！'], ['don', 'きれい……']], flame: [['corne', '言葉を ふたつ 重ねたの！？ ……そんな 使い方、教科書の ずっと 後ろよ']],
    spark: [['corne', 'きゃっ！ 声と 光を まぜると、はじけるの！？']], chorus: [['corne', 'まあ。ひとりで 二重唱だわ']], crush: [['don', 'ようこそ。おもい ほうへ']]
  };
  // 近くに声の聞こえる仲間がいるか
  KM.present = id => (KM.stage.cur || KM.stage.list()).some(o => o.id === id);
  // もとの持ち主の くせを つけて話す
  KM.flavor = (id, text) => {
    const d = KM.things[id]; if (!d) return text; const vo = KM.voiceOf(id); if (vo === null || vo === id) return text; const top = KM.drops(id, 'S').slice(-1)[0]; if (top[1] !== 0) return text; // 札つき・入れかわりの声は、台詞の中に織りこみ済み
    const tail = (KM.things[vo] || {}).tail; if (!tail || /[（）]/.test(text)) return text; const m = text.match(/^(.*?)([。！？!?…]*)$/s); return m[1] + (/^[、…]/.test(tail) ? '' : '、') + tail + (/[！？]$/.test(tail) ? '' : m[2] || '');
  };
  KM.tone = id => { const vo = KM.voiceOf(id); return vo ? (KM.things[vo] || {}).pitch || 420 : 0; };
})();
