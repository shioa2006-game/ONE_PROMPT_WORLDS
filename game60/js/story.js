/* 物語。段階（phase）と旗（flags）だけで進み、条件はすべて「世界の状態」で見る（どの呪文で そうしたかは問わない） */
(function () {
  'use strict';
  const KM = window.KM, ST = KM.stage, F = KM.F, G = KM.gui, W = KM.wait;
  const S = () => KM.S, set = (k, v = 1) => { KM.S.flags[k] = v; };
  const say = (...l) => KM.ui.say(l), lv = KM.lv, sfx = n => KM.sfx && KM.sfx[n] && KM.sfx[n]();
  const ph = p => { KM.S.phase = p; KM.ui.refresh(); KM.save(); };
  const go = (p, o) => KM.play.go(p, o);
  const learn = (...w) => KM.ui.learn(w);
  const Y = KM.story = {};

  // ---- 行ける場所 ----
  Y.PLACES = ['gate', 'hall', 'class', 'court', 'tower', 'kitchen', 'lake', 'town', 'gorge', 'ruin'];
  Y.open = p => ({ gate: KM.from('tower'), hall: KM.from('tower'), class: KM.from('tower'), court: KM.from('tower'), tower: KM.from('tower'), kitchen: KM.from('heat'), lake: KM.from('mud'), town: KM.from('fest'), gorge: KM.from('gorge'), ruin: KM.from('ruin') })[p];
  Y.mapOk = () => KM.from('tower') && S().place !== 'sky' && !KM.busy;

  // ---- いまの めあて（なにを実現したいかだけを書く。方法は書かない） ----
  Y.choir = () => ['bell', 'pump', 'doll', 'lantA', 'lantB', 'lantC', 'kara'].filter(i => lv(i, 'S') > 0);
  Y.goal = () => {
    const p = S().phase, n = S().flags.tried ? S().flags.tried.length : 0;
    if (p === 'gate0') return { t: '気になる ものに さわってから、校門を くぐろう', h: ['絵の 中の ものや ひとに、直接 さわってみよう。', '「校門を くぐる」を 押すと、つぎへ 進むよ。'] };
    if (p === 'hall0') return { t: '大広間を 見てまわって、あしたに そなえて ねよう', h: ['高いところで 光っている 灯や、壁の 絵にも さわれる。'] };
    if (p === 'lesson1') return !F('flower2') ? { t: 'もうひとつの つぼみにも、ひかりを うつそう', h: ['呪文は「なに（ティカ）」と「どうする（スーラ）」を ならべて できる。', 'ひかりを もっているものから、ひかりが ほしいものへ、指（マウス）で つなごう。', '教卓の ランプを おさえたまま、つぼみの 鉢まで すべらせて はなす。'] } : n < 3 ? { t: `いろいろな ものに、ひかりを うつしてみよう（${n}／3）`, h: ['うつす 相手は、ものでも、ひとでも、自分でも いい。', 'ランプが 空っぽに なったら？ ひかりは 消えていない。いま、どこに あるかな。'] } : { t: '「おかえしの鈴」を 鳴らして、借りたものを かえそう', h: ['画面の 右下に ある 鈴を 押そう。'] };
    if (p === 'tower') return !F('kara') ? { t: F('towerDark') ? 'つつの塔の 中を、見えるように したい' : '先生の 手帖を さがしに、「つつの塔」へ 行こう', at: 'tower', h: ['塔の 中には、あかりに なる ものが ない。ほかの 場所には、ある。', 'ひかりは、ものから ものへ だけでなく、ひとにも うつせた。そして、ひとは 歩ける。', '教室の ランプや 門の ランタンの ひかりを ノエ自身に うつして、光ったまま 塔へ 行こう。'] } : { t: 'カラが、穴だらけの 玉を 指さしている。なにか してほしいみたい', at: 'tower', h: ['玉の 中は 空っぽで まっくら。', 'カラか ノエの もっている ひかりを、玉に うつしてみよう。'] };
    if (p === 'heat') return F('karaWarm') ? { t: 'カラは ぽかぽか。ドンたちの ところへ もどろう', h: ['右上の「地図」を 押そう。', '出るまえに、いろいろな ものへ ぬくもりを うつしてみるのも たのしい。'] } : !KM.has('horma') ? { t: '氷みたいに つめたい カラを、あたためて あげたい。台所へ 行こう', at: 'kitchen', h: ['地図で「火トカゲの 台所」を えらぼう。'] } : { t: '覚えた 言葉で、カラを あたためて あげよう', at: 'kitchen', h: ['「ひかり」の ときと、うつしかたは おなじ。', 'ぬくもりを たっぷり もっているのは だれ？ かまど、スープ、火トカゲ……。', '呪文を「ホルマ・スーラ」に して、かまどから カラへ つなごう。'] };
    if (p === 'mud') return F('mudDone') ? { t: '夕方に なったら、町の「あかり祭り」へ', at: 'town', h: [] } : { t: F('mudSeen') ? '泥に しずんだ ドンを、助けだしたい' : '泥に はまった ドンを 助けに、湖へ 行こう', at: 'lake', h: ['ドンは 重いから しずんでいる。重くなければ？', 'おもさも、なくすことは できない。だれか・なにかに 引きうけてもらう。', '「ドルム・スーラ」で、ドンから 小舟や 岩、ぬしガエル、カラ……へ。二回 うつせば 出られそうだ。'] };
    if (p === 'fest') return !KM.has('riran') ? { t: '町の「あかり祭り」へ、コルネの 歌を ききに 行こう', at: 'town', h: ['地図で「ふもとの町」を えらぼう。'] } : { t: `声の ない ものに こえを うつして、合唱隊を つくろう（${Math.min(3, Y.choir().length)}／3）`, at: 'town', h: ['こえを もっているのは？ コルネ（ふたつ もっている）、ねこ、町の 人たち、ドン……。', '声の ない ものは？ かざり人形、かぼちゃ、鳴らない 鐘、ちょうちん。カラも しゃべれない。', 'ノエの こえを あげてしまうと、呪文が となえられなくなる。困ったら 鈴を。'] };
    if (p === 'gorge' && !F('gorgeSeen')) return { t: 'カラを むかえに、北の 森の「ささやき谷」へ 行こう', at: 'gorge', h: ['地図で「ささやき谷」を えらぼう。'] };
    if (p === 'gorge') return F('crossed') && F('doorOpen') ? { t: 'ひらいた とびらの 中へ', at: 'gorge', h: [] } : F('crossed') ? { t: '石の とびらを あけたい。……なにか 言いたそうな 顔だ', at: 'gorge', h: ['口は ある。でも 声が ない。', 'だれかの こえを、とびらの顔に うつしてみよう。滝の「ごうごう」も、こえの うち。'] } : { t: '谷を わたって、むこう岸の とびらへ 行きたい', at: 'gorge', h: ['方法は ひとつでは ない。水、丸太、じぶんたちの 体……どれかの 性質が かわれば、わたれる。', '湖の 水から ぬくもりを とったら、どうなるだろう。滝でも おなじかも。丸太が 重くなければ、どうだろう。', '滝の ぬくもりを 岩などへ うつすと、しぶきが 氷の 橋に なる。ドンは おもさ 3 のままだと 割れそうなので、1つ へらしておく。'] };
    if (p === 'ruin') return !F('ruinSeen') ? { t: 'カラを さがして、観測所の おくへ', at: 'ruin', h: [] } : !F('mural') ? { t: 'アカリグイの うしろの 壁に、なにか かいてある。読みたい', at: 'ruin', h: ['アカリグイは、あかりや 声に 引きよせられる。どこかに それを 置けば、動いてくれるかも。', 'まんなかの しょく台に、きのこの ひかりを うつしてみよう。', 'アカリグイが どいたら、のこりの ひかりを 壁画へ。食べられても、きのこは また 光る。'] } : !F('nostaKnown') ? { t: '壁に あった 知らない 言葉「ノスタ」を、ためしてみよう', at: 'ruin', h: ['壁の 絵を 思い出そう。まほう帳の「ことば」でも 見られる。', '「ティカ・ノスタ」に して、アカリグイを つかんで、なにも ない 空へ はなす。'] } : { t: 'アカリグイの 中の 借りものを、ぜんぶ 持ち主へ かえそう', at: 'ruin', h: ['かえすものは ひかりだけじゃ ない。おもそうで、がやがや うるさくも ある。', '「ドルム・ノスタ」「リラン・ノスタ」。ひとつずつでも、重ねても いい。'] };
    if (p === 'light') return S().place === 'sky' ? { t: 'カラに、なにか ひとつ 貸して あげよう', h: ['だれの、どの 性質でも いい。ノエから カラへ「スーラ」で うつそう。', '重いと、空には のぼれないかも？'] } : { t: '千年まえに 借りられたままの、カラの ひかりを さがそう', h: ['「ノスタ」を 使うと、借りものは ほんとうの 持ち主へ かえる。', '千年まえから 光っているもの。どこから 来た 光なのか、だれも 知らないもの。……見たことが あるはず。', '大広間の 天井を 見あげてみよう。金の札が ついていなかった？'] };
    return !F('peeked') ? { t: '空に、星が ひとつ。つつの塔の「大きな つつ」なら、よく 見えるかな', at: 'tower', h: F('lens') ? ['大きな つつに さわると、のぞける。'] : ['つつの レンズは、しもで まっしろ。', '凍った ものを とかすには？ 「ホルマ・スーラ」で、だれかの ぬくもりを つつへ。'] } : { t: '空に、星が ひとつ。気になる ところを、のんびり 見てまわろう', h: ['まほう帳の「気になること」に、まだ たしかめていない ことが のっている。', '「ノスタ」は、金の札の ついた ものすべてに きく。'] };
  };

  // ---- 気になること ----
  KM.CURIO = {
    eternal: ['hall', 'とこしえの灯', '千年まえから 光っている。どこから 来た 光なのか、だれも 知らない。', () => F('karaStar'), '灯は、千年まえに 借りられた カラの ひかりだった。いまは、空で 光っている。'],
    portrait: ['hall', '創立者の 肖像画', 'なにか 言いたそうな 顔。でも 絵だから、声は ない。', () => F('portrait'), '「ひと晩だけの つもりだった」。創立者は、返しそびれた ことを ずっと くやんでいた。'],
    galv: ['gate', 'ガルの せきばらい', '石像の ガルは、話の おわりに「ゲコ」と 言う。声に 金の札が ついている。', () => F('galHome'), 'ガルの「ゲコ」は、湖の ぬしガエルの 声だった。声は、湖へ かえった。'],
    gol: ['gate', '無口な ゴル', 'となりの 石像 ゴルは、声が ない。言いたいことが ありそうだ。', () => F('manzai'), 'ゴルは 百年まえから、ガルの 背中の 鳥の巣が 気になっていた。'],
    crate: ['gate', 'おもい 木箱', '校長の 木箱。下の すきまに、なにか はさまっている。', () => F('shard1'), '箱の 下から、石板の かけらが 出てきた。中身は、校長が 三十年 返しそびれた 本。'],
    vane: ['gate', '凍った 風見どり', '門の てっぺんの 風見どりが、凍って うごかない。', () => F('vane'), '氷が とけて、回りだした。いつも 北を 向いて とまる。'],
    cup: ['class', 'くらい 戸だな', '教室の 戸だなの おくで、なにか うごいた。', () => F('dust'), 'おくに いたのは、ほこり坊。光に おどろいて とびだした。'],
    tea: ['class', '先生の 冷めた お茶', 'バルト先生の お茶は、いつも 冷めている。', () => F('teaWarm'), '何年ぶりかの あたたかい お茶。お礼に、言葉を ふたつ 重ねる わざを 教わった。'],
    fountain: ['court', '凍った 噴水', '冬から ずっと 凍っている。氷の 中に 石の かけらが 見える。', () => F('fountain'), '水が 流れだして、中から 石板の かけらが 出てきた。'],
    tablet: ['court', '欠けた 石板', '魔法の 決まりの 三つめが、欠けて 読めない。かけらは 三つ。', () => F('law3'), '『三　かえしたものには、空が また かしてくれる。』'],
    chick: ['court', 'おちた ひな', '高い 枝の 巣から、ひなが おちている。', () => F('chick'), 'わたげのように 軽くなって、風に のって 巣へ 帰った。'],
    bed: ['court', 'ドンの 花だん', 'つぼみの まま。あたたかく なったら 咲くらしい。', () => F('bed'), 'つぼみが、いっせいに ひらいた。'],
    boulder: ['court', 'いわくつきの 大岩', '色あせた 金の札が ついている。だれかの おもさを 借りてきたらしい。', () => F('boulder'), '岩の 下から「延滞の お知らせ」。貸出者の 名前は――「そら」。'],
    globe: ['tower', '穴だらけの 玉', 'できそこないの ランプ？ 中は 空っぽ。', () => F('globe'), '中に あかりを 入れたら、部屋じゅうが 光の つぶで いっぱいに なった。'],
    tube: ['tower', '大きな つつ', 'なにに 使うのか、だれも 知らない。レンズが 凍って くもっている。', () => F('lens'), 'レンズの しもが とけて、空が 見えるように なった。'],
    mbox: ['tower', 'こわれた オルゴール', 'ねじは 回るのに、音が しない。', () => F('mbox'), '声を あげたら、歌いだした。だれの 声でも、おなじ うた。'],
    corn: ['kitchen', 'まめコーンの 皿', '「ほどほどに な」と 言われた。……ほどほど？', () => F('pop'), '熱くしたら、はじけた。台所じゅうに。'],
    fish: ['kitchen', 'かちこちの さかな', '凍った さかな。目が 合った 気がした。', () => F('fish'), '氷が とけて、目を さました。'],
    nushi: ['lake', '鳴かない ぬしガエル', '湖の ぬしは、声を なくして しょんぼりしている。', () => F('galHome'), '声が もどった。ずっと むかし、門番に 貸したままだったらしい。'],
    shrine: ['lake', '小島の ほこら', '湖の まんなか。なにか 光っている。舟には 穴が ある。', () => F('shard3'), '小島へ わたって、石板の かけらを 見つけた。'],
    fly: ['lake', 'ドンの ゆめ', '「いちど、とんでみたい」と ドンが 言っていた。', () => F('donFly'), 'ドンは、とんだ。石でも、とべる。'],
    twins: ['town', '声の 入れかわった ふたご', 'パムと ポムの 声が 逆に なって、もどせない。', () => F('twins'), 'いちど ほかへ あずけて、ふたりの 声を もとに もどした。お礼に『クルラ』を 教わった。'],
    bell: ['town', '鳴らない 鐘', '時計塔の 鐘には ひびが 入っている。', () => F('bellSang'), '声を もらって、ひさしぶりに 鳴った。']
  };
  Y.curio = id => { if (KM.CURIO[id] && !S().curios[id]) { S().curios[id] = 1; KM.ui.curioToast(KM.CURIO[id][1]); } };

  // ---- 授業の実演 ----
  const demo = (who, q, a, b) => KM.play.cast(a, b, { npc: who, sp: { q: [q], v: 'sura' } });

  // ================= 物語のできごと =================
  Y.prologue = async () => {
    KM.busy = true; KM.S = KM.newState(); KM.fillDrops(KM.S); G.x = G.tx = 1010; KM.rise.y = 0; ST.A = {}; KM.ui.refresh(); await go('home', { quiet: true });
    await say(['n', '雲の 海に うかぶ、ちいさな 灯台の 島。'], ['n', 'そこで 育った ノエの もとに、ある 夕方、一通の 手紙が とどいた。']);
    await KM.ui.letter('ノエ殿', ['本校は あなたを、三年間', 'お借りします。', '', 'かならず、すこし 大きくして', 'お返しします。'], 'ヴェスペル魔法学校　校長 オルガ');
    await say(['noe', '……わたし、借りられるの？', 'surprise'], ['n', '母さんは 船乗りだ。夜の 空には 目じるしが ないから、いつも 道に まよう。帰りは たいてい、ひと月 おくれる。'], ['noe', '母さんへ。魔法学校に 行ってきます。', 'smile'], ['noe', 'まよわず 帰ってこられる 魔法が あったら、おぼえて くるね。', 'happy']);
    await go('voyage', { quiet: true });
    await say(['n', '空の 船は、夜を ゆく。'], ['n', '月の ほかには、なにも ない。どこまでも まっくらな 空。'], ['n', 'むかしは、ちがったのだという。けれど なにが ちがったのか、おぼえている 人は もう だれも いない。']);
    await go('gate', { quiet: true });
    await say(['corne', 'おそい！ 到着の 予定から、七分も すぎてるわ！', 'angry'], ['noe', 'わっ！ ご、ごめんなさい！', 'surprise'], ['corne', 'わたしは コルネ。あなたと おなじ 一年生。先生に 案内を たのまれたの。', 'proud'], ['don', 'ぼく、ドン。……石で できてるから、ふんでも だいじょうぶ。', 'smile'], ['noe', 'ふまないよ！？ わたしは ノエ。よろしくね！', 'happy'], ['corne', '入学式まで、すこし 時間が あるわ。気になる ものが あったら、さわって みたら？', 'smile']);
    KM.busy = false; KM.ui.refresh(); KM.ui.hintTap(true); KM.save();
  };
  const hall0 = async () => {
    KM.busy = true; ph('hall0'); await go('hall', { quiet: true });
    await say(['olga', 'ようこそ、借りものたち！', 'happy'], ['olga', 'この 学校では、生徒は みんな、おうちからの 借りもの。だから だいじに、三年たったら お返しします。', 'smile'], ['olga', 'さて。魔法の 決まりは、たったの ふたつ。……むかしは 三つ あったのだけれど、石板が 欠けてしまってね。', 'think'], ['olga', 'ひとつ。魔法は、つくらない。うつすだけ。'], ['olga', 'ふたつ。かりたら、かえす。', 'proud'], ['noe', 'つくらない……。あの、上で 光っているのは？', 'think'], ['olga', '『とこしえの灯』。千年まえ、学校が できた 夜から、いちども 消えていないの。'], ['olga', 'どこから 来た 光なのかは、だれも 知りません。毎日 見あげて いるのにね。', 'think'], ['corne', '中に、校章と おなじ 形が 見えるでしょ。五つの ツノ。町の 人は『ヒトデ』って 呼ぶけど。', 'doubt'], ['don', 'ぼくは すき。ヒトデ。', 'happy'], ['balto', '授業は、あしたの 朝から。寝坊した 者は、わしの ひげで 起こすぞ。', 'laugh']);
    KM.busy = false; KM.ui.refresh();
  };
  const lesson = async () => {
    KM.busy = true; ph('lesson1'); await go('class', { quiet: true });
    await say(['balto', 'おはよう、一年生。うつし学の 時間じゃ。', 'smile'], ['balto', 'まずは 見ていなさい。この ランプと、あの つぼみを。']);
    await demo('balto', 'L', 'lamp', 'flower1'); await W(500);
    await say(['don', 'さいた……！', 'happy'], ['corne', '先生。ランプの ほうは、すこし 暗くなりました。', 'think'], ['balto', 'よく 見ておる。つくったのではない。ひとしずく、うつしたのじゃ。', 'happy'], ['balto', '『ティカ』は、ひかり。『スーラ』は、うつれ。ふたつの 言葉を ならべれば、呪文に なる。']);
    await learn('tika', 'sura');
    await say(['balto', 'では ノエくん。もうひとつの つぼみは、きみが 咲かせてみなさい。', 'smile'], ['balto', '言葉を ならべたら、ひかりを もつものから、うつす先へ。指を すうっと すべらせるのじゃ。']);
    KM.busy = false; KM.ui.refresh(); KM.ui.tutor('lesson'); KM.save();
  };
  const lessonAfter = async res => {
    const fl = S().flags;
    if (F('flower2') && !F('l1b')) { set('l1b'); fl.tried = []; await say(['noe', '……できた。ほんとに、できた！', 'happy'], ['balto', 'みごと。では、つぎは 自由じゃ。好きなものに うつしてごらん。', 'happy'], ['balto', 'わしの ひげ 以外に、な。', 'proud']); KM.ui.refresh(); return; }
    if (F('l1b') && !F('l1c') && res) { for (const m of res.moves) if (m.q === 'L' && !['lamp', 'flower2'].includes(m.to) && !fl.tried.includes(m.to)) fl.tried.push(m.to);
      if (lv('lamp', 'L') === 0 && !F('l1empty')) { set('l1empty'); await say(['corne', 'ランプが 空っぽ！ もう うつせないじゃない。', 'surprise'], ['balto', 'はて。ひかりは どこへ いったかな？ ……消えてはおらん。引っこしただけじゃ。', 'proud']); }
      if (fl.tried.length >= 3) { set('l1c'); await say(['balto', 'ほっほっほ！ 今年の 一年生は、おもしろい。', 'laugh'], ['balto', 'さて、二つめの 決まりを おぼえておるかな。かりたら――', 'smile'], ['don', 'かえす。', 'smile'], ['balto', 'これを あげよう。『おかえしの鈴』。鳴らせば、きみが 借りたものは、ぜんぶ 元の 持ち主に かえる。いつでも、なんどでもな。']); set('bellGot'); sfx('get'); KM.ui.refresh(); KM.ui.tutor('bell'); } KM.ui.refresh(); }
  };
  const lessonEnd = async () => {
    set('l1done'); KM.busy = true; await W(700);
    await say(['balto', 'よろしい。失敗しても、鈴が ある。だから 思いついたことは、なんでも ためしなさい。', 'happy'], ['balto', 'ところで、宿題を ひとつ。わしの 手帖を、『つつの塔』に おいてきて しまってな。', 'think'], ['balto', 'ただ、あそこは まっくらで、なにも 見えん。ランプは 教卓に くっついておって、持っていけんしのう。'], ['balto', 'さて、どうするかな？ 地図を あげよう。学校の 中は、どこでも 見てまわって いいぞ。', 'proud']);
    ph('tower'); KM.busy = false; KM.ui.refresh(); KM.ui.tutor('map');
  };
  const towerDark = async () => { set('towerDark'); KM.busy = true; await W(600); await say(['noe', 'まっくらだ……。なにも 見えない。', 'sad'], ['n', '……でも。暗やみの おくで、なにかが、こちらを 見ている。'], ['noe', '（あかりが いる。ここには ないから……どうにか して、もってこよう）', 'think']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const towerLit = async () => { set('towerLit'); KM.busy = true; await W(700); await say(['noe', '見えた！ ……わあ、大きな つつ。なにに 使うんだろう。', 'surprise'], ['n', 'つつの かげから、すきとおった 生きものが こちらを 見ている。五つの やわらかい ツノ。'], ['noe', 'きみ、だれ？ ……こっちの 光を、じっと 見てる。', 'think']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const karaJoin = async () => {
    KM.busy = true; await W(900); ST.mood('kara', 'happy', 9); await say(['n', 'ひかりを もらった 生きものは、うれしそうに くるくる 回っている。'], ['noe', 'よかった……！ ねえ、名前は？', 'happy'], ['kara', '……？', 'surprise'], ['noe', 'しゃべれないんだ。中も すきとおって、からっぽ。……じゃあ「カラ」って 呼んでいい？', 'smile']);
    set('kara'); sfx('get'); KM.ui.toast('カラが 仲間に なった！'); ST.mood('kara', 'happy', 4); await W(800); await say(['n', 'カラは ぴょんと はねて、穴だらけの 玉を 指さした。']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const globeShow = async () => {
    set('globe'); KM.busy = true; if (KM.au) KM.au.play('starry'); await W(2600); await say(['noe', '……………………', 'surprise'], ['noe', 'きれい……', 'relax']); set('friendsHere'); await W(300);
    await say(['corne', 'ちょっと、おそいじゃない！ こ、こんな 暗いところに、いつまで――', 'angry'], ['corne', '……なに、これ。部屋じゅうに、光の つぶ……。', 'surprise'], ['don', 'なんでかな。むねが、きゅっと する。', 'relax'], ['noe', 'ねえ。空が こんなふうだったら、いいのにね。', 'happy'], ['corne', '空が？ ばかね。夜の 空は まっくらに きまってるでしょ。', 'smile'], ['n', 'カラは 屋根の すきまから、なにも ない 空を じっと 見あげていた。']);
    ST.mood('kara', 'sad', 6); await say(['noe', 'あ、あった。先生の 手帖！ ……ひらいたままだ。', 'happy'], ['n', '『古い 本に、意味の わからぬ 一語が ある。「ほしを 見て、船は 帰る」。この ホシとは、いったい なにか？』'], ['corne', 'うめぼしの、ほし？', 'doubt'], ['don', 'すっぱくて 目が さめるから、帰れるのかな。', 'think'], ['noe', 'ふふっ。……わっ、カラ、つめたい！ 氷みたい。', 'surprise'], ['don', 'あっためて、あげたいね。', 'sad'], ['corne', 'それなら 台所よ。火トカゲの 料理長が、ぬくもりの 言葉を 知ってるはず。', 'proud']);
    delete S().flags.friendsHere; ph('heat'); KM.busy = false; KM.ui.refresh(); if (KM.au) KM.play.music();
  };
  const kitchen1 = async () => {
    KM.busy = true; await W(500); await say(['juju', 'あつい なべ、とおるよ！ ……おっ、新入生か！', 'happy'], ['juju', 'なんだ その ちび助は。どれ……うひゃっ！ つめてえ！', 'surprise'], ['juju', 'まかせな。ぬくもりの 言葉を 教えてやる。いいか、いちどだけだ。よーく 見てろよ！', 'proud']);
    await demo('juju', 'H', 'oven', 'dough'); await W(700); await say(['noe', 'ふくらんだ！ おいしそう……！', 'happy'], ['juju', 'ぬくもりは『ホルマ』。', 'smile']); await learn('horma'); await say(['juju', 'うつしかたは、もう 知ってるんだろ？ 言葉が ひとつ 変わるだけさ。やってみな！', 'happy']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const karaWarm = async () => { set('karaWarm'); KM.busy = true; ST.mood('kara', 'relax', 8); await W(900); const ice = lv('noe', 'H') === 0; if (ice) set('gaveOwn'); await say(['n', 'カラは とろんと 目を ほそめて、ノエの 肩に ほっぺたを すりよせた。'], ...(ice ? [['noe', '……あ、あったかい？ よ、よ、よかったあ……。', 'cold'], ['juju', 'ばか、自分の ぬくもりを やる やつが あるか！ ほら、かまどに あたれ あたれ！', 'surprise'], ['n', 'カラが あわてて、凍った ノエの うでに、ぴったり くっついた。'], ['noe', 'えへへ。……ふたりなら、さむくないね。', 'happy']] : [['noe', 'あったかい？ よかったあ。', 'happy']]), ['juju', lv('oven', 'H') && lv('oven', 'L') ? 'いい顔だ！ あまった 火で、そのへんの もので 遊んでいきな。' : 'いい顔だ！ ……って、かまどが 消えてるじゃねえか！ あとで 鈴を 鳴らして、かえしとけよ。', 'laugh'], ['juju', '……コーンの 皿は、ほどほどに な。', 'proud'], ['noe', '（ホルマ……。そういえば、凍っていて うごかない もの、どこかで 見たような）', 'think']); Y.curio('corn'); KM.busy = false; KM.ui.refresh(); KM.save(); };
  Y.beforeMap = async () => { if (KM.at('heat') && F('karaWarm')) { KM.busy = true; await say(['corne', 'ノエ！ たいへん、たいへんよ！', 'surprise'], ['corne', 'ドンが 湖で、泥に はまって うごけないの！', 'pain'], ['noe', 'ええっ！？', 'surprise'], ['corne', '本人は「ゆっくりで いいよ」なんて 言ってるけど……！', 'angry']); ph('mud'); KM.busy = false; KM.ui.refresh(); } };
  const mud1 = async () => { set('mudSeen'); KM.busy = true; await W(500); await say(['corne', 'だから 言ったのに！ カラに 花を つんで あげるって、きかなくて……！', 'angry'], ['don', 'だいじょうぶ。あと 三日は、頭まで しずまない。', 'happy'], ['corne', 'それは だいじょうぶって 言わないの！', 'angry'], ['don', 'ぼくが、おもいから。……ぼくの くにの 言葉で、おもさは『ドルム』。おもいのは、えらいこと なんだ。', 'smile'], ['don', 'でも いまは、ちょっと こまる。', 'sad']); await learn('dorum'); await say(['noe', 'ドルム……。ドン、まってて！', 'angry']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const mudFree = async () => {
    set('donFree'); KM.busy = true; sfx('splash'); await W(900); const fly = lv('don', 'W') === 0;
    await say(['don', fly ? 'わ……ぬけた。……あれ？ ぬけすぎた。' : 'ぬけた……！ ありがとう、ノエ。', fly ? 'surprise' : 'happy'], ['corne', 'よかったあ……！ じゃなくて！ しんぱいなんか、してないんだから！', 'shy'], ['don', 'これ、カラに。', 'smile'], ['n', '泥だらけの 手の 中で、ちいさな 白い 花が ゆれている。カラが、そっと 頭に のせた。']); set('karaFlower'); ST.mood('kara', 'happy', 5);
    if (fly) await flyScene(); else { await say(['don', '……ぼくね。いちど、とんでみたいんだ。……ううん、いいんだ。石は、とばないから。', 'relax']); Y.curio('fly'); }
    await say(['corne', 'そうだ。今夜は ふもとの 町の『あかり祭り』よ。わたし、舞台で 歌うの。', 'proud'], ['corne', '……き、聞きに きても、いいわよ。', 'shy']); set('mudDone'); ph('fest'); KM.busy = false; KM.ui.refresh();
  };
  const flyScene = async () => { set('donFly'); const b = KM.busy; KM.busy = true; ST.mood('don', 'happy', 12); sfx('float'); await W(900); await say(['don', 'ぼく……。ぼく、とんでる……！', 'happy'], ['don', '石でも、とべるんだ。木の てっぺんが 見える。屋根も、湖も、ぜんぶ。', 'relax'], ['noe', 'ドン、いい顔 してる！', 'happy'], ['don', 'おもいのは えらいこと。でも、かるいのも……いいね。', 'happy'], ...(KM.ph(S().phase) < KM.ph('gorge') ? [['don', '……あれ？ 北の 森の おくに、なにか、くろくて 大きなものが いる。', 'think']] : [])); KM.busy = b; KM.ui.refresh(); };
  const fest1 = async () => {
    set('festSeen'); KM.busy = true; await W(600); await say(['marta', 'いらっしゃい！ 今夜は 一年で いちばん 明るい 夜だよ！', 'happy'], ['corne', '……ノエ。……どうしよう。', 'sad'], ['corne', '合唱の 子たちが そろって かぜで、声が 出ないの。ひとりで 歌ったら……わたしの 声、大きすぎて、みんな 耳を ふさぐのよ。', 'sad'], ['don', 'ぼくは すきだよ。コルネの こえ。とおくまで とどく。', 'smile'], ['noe', '声が あまってる 人と、声が ない ものが いて……。ねえ、それって！', 'surprise'], ['corne', '……！ うつせば いいのよ！ こえの 言葉は『リラン』。二年生で ならうんだけど、予習しておいたの！', 'proud']);
    await learn('riran'); await say(['corne', 'わたしの 声、ひとつ 貸してあげる。ふたつぶん あるから。', 'smile'], ['corne', '声の ない ものを 三つ、合唱隊に しましょう。人形でも かぼちゃでも、なんでも いいわ！', 'happy']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  // 合唱のあいだの 舞台あかりと 紙ふぶき
  const stageLight = on => {
    const T0 = ST.t; if (!on) { ST.over = null; return; }
    ST.over = (c, t, dt) => { const P = KM.pen, k = Math.min(1, (t - T0) / 1.2); c.save(); c.globalAlpha = .34 * k; c.fillStyle = '#1b1040'; c.fillRect(-ST.ox, 0, ST.W, 720); c.globalCompositeOperation = 'lighter'; const who = [...Y.choir().slice(0, 3), 'corne']; who.forEach((id, i) => { const o = ST.find(id); if (!o) return; const b = ST.box(o), col = ['#ff9ad0', '#7fd6ff', '#a8f0b0', '#ffd45e'][i === who.length - 1 ? 3 : i], a = b[0] + b[2] / 2 + Math.sin((t - T0) * (.9 + i * .2) + i * 2) * 26, y = b[1] + b[3], w = b[2] * .5 + 46, x = 640 + (i - 1.5) * 300; c.globalAlpha = .26 * k; P.poly(c, [[x - 14, -20], [x + 14, -20], [a + w, y], [a - w, y]], col); P.ell(c, a, y, w, w * .2, col); }); c.restore(); if (Math.random() < dt * 26) ST.part({ x: Math.random() * 1360 - 40, y: -10, vy: 70 + Math.random() * 60, vx: (Math.random() - .5) * 40, g: 6, r: 6 + Math.random() * 4, col: KM.pick(['#ffd45e', '#ff9ad0', '#8ae6ff', '#a8f0b0', '#ffffff']), life: 6, kind: 'leaf', vr: 4 }); };
  };
  const concert = async () => {
    KM.busy = true; set('concert'); const c = Y.choir(); if (c.includes('bell')) set('bellSang'); await W(500); await say(['corne', '……すごい。ほんとに 合唱隊だわ。', 'surprise'], ['corne', 'いくわよ。いち、に――！', 'happy']);
    KM.ui.hide(true); if (KM.au) KM.au.play('concert'); stageLight(1); const t0 = KM.fast ? 200 : 9500; for (let i = 0; i < 14; i++) { await W(t0 / 14); for (const id of c.concat(['corne'])) { ST.talk(id, 1); ST.bump(id, .35); const o = ST.find(id); if (o && Math.random() < .6) { const [x, y] = ST.center(o); ST.part({ x, y: y - 30, vy: -50, vx: (Math.random() - .5) * 60, r: 16, life: 1.6, kind: 'note', col: KM.pick(['#ffd45e', '#ff9ad0', '#8ae6ff', '#a8f0b0']) }); } } }
    stageLight(0); KM.ui.hide(false); await say(['marta', 'ブラボー！ こんな 歌、はじめてだよ！', 'laugh'], ['corne', 'き、聞いた？ いま『ブラボー』って……！', 'happy']);
    if (KM.au) KM.au.stop(.6); await W(700); set('lightsOut'); ST.dirty(); const gl = []; for (const id of ['lantA', 'lantB', 'lantC']) { sfx('snuff'); const d = S().d[id].L; S().d.gui.L.push(...d.map(x => [x[0], 1])); S().d[id].L = []; await W(420); } S().d.gui.S.push();
    await say(['n', 'ふっ、と ひとつ。ちょうちんが 消えた。つづいて、ひとつ。また ひとつ。'], ['corne', 'え……？ な、なに？ まっくら……っ', 'cold']); ST.shake = 5; sfx('gui'); Y.shadow = 1; if (KM.au) KM.au.play('gui'); await W(1700);
    await say(['n', '北の 空から、大きな 影。町じゅうの あかりを、すいこんでいく。'], ['noe', 'カラ、あぶない！', 'surprise'], ['n', 'カラは、泣いている ふたごの 前に とびだした。そして――'], ['n', '影と いっしょに、消えた。']); set('karaGone'); Y.shadow = 0; if (KM.au) KM.au.play('night'); await W(700); sfx('bell'); KM.returnAll(); ST.dirty(); await W(500); await say(['n', 'ちりん――。ノエは、鈴を 鳴らした。'], ['n', '借りていた ものは、ぜんぶ 持ち主に もどった。……カラだけが、もどってこない。']);
    set('eldersHere'); await say(['don', 'カラ……！', 'sad'], ['balto', 'みな、けがは ないか！ ……朝まで 待つんじゃ。夜の 森は あぶない。', 'angry'], ['olga', 'ええ、もちろん だめですよ。生徒は 大事な 借りものですからね。', 'think'], ['olga', '……ただねえ。年よりは 耳が 遠くて。北の 森へ 行く 足音が しても、きっと 気づかないわ。', 'smile'], ['corne', '……行くわよ。こ、こわくなんか ないわ。カラは、うちの クラスの 子でしょ。', 'angry'], ['don', 'ぼくが、まえを あるく。', 'angry'], ['noe', 'うん。むかえに 行こう！', 'angry']);
    delete S().flags.eldersHere; ph('gorge'); KM.busy = false; KM.ui.refresh();
  };
  const gorge1 = async () => { set('gorgeSeen'); KM.busy = true; await W(500); await say(['corne', '橋が……落ちてる。', 'sad'], ['don', 'むこうに、とびら。……顔が ついてる。', 'surprise'], ['n', '石の とびらの顔は、口を ぱくぱくさせている。でも、なにも 聞こえない。'], ['noe', '先生は いない。答えも ない。……でも、言葉なら 四つ 知ってる。', 'smile'], ['corne', 'そうよ。考えましょう。わたれさえすれば、方法は なんだって いいわ。', 'proud']); KM.busy = false; KM.ui.refresh(); KM.save(); };
  const cross = async how => {
    KM.busy = true; if (how === 'ice') { set('iceway'); await W(700); await say(F('iceHeavy') ? null : ['noe', '滝の しぶきが 凍って、橋に なってる！', 'surprise'], ['corne', 'とる だけでも、魔法に なるのね……。すべらないでよ、ドン。', 'smile'], ['don', 'うん。……いま、かるいから。', 'happy']); } else if (how === 'log') { await W(900); set('logway'); sfx('thud'); await say(['n', '軽くなった 丸太は 風に おされて、谷の うえを ふわふわ すべり……こつん、と むこう岸に ひっかかった。'], ['corne', '計算どおりね。', 'proud'], ['don', 'いま、かんがえた 顔だった。', 'smile']); } else { await W(700); await say(['noe', 'せーの……けって！', 'happy'], ['n', '三人は 手を つないで、地面を ぽんと けった。谷の 上を、わたげみたいに とんでいく。'], ['corne', 'し、下 見ない、下 見ない、下 見ない……！', 'pain'], ['don', 'ぼくは、みる。……きれい。', 'happy']); if (!F('donFly')) set('donFly'); }
    set('crossed'); sfx('step'); await W(900); if (!F('doorOpen')) await say(['noe', 'わたれた！ ……あとは、この とびら。', 'happy']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const door = async () => {
    set('doorOpen'); KM.busy = true; ST.mood('sdoor', 'happy', 20); await W(600); await say(['sdoor', 'あー。あー。……出た。声が 出たぞ！ 千年ぶりじゃ！', 'laugh'], ['sdoor', 'きいておくれ、まず 夏は 暑い。冬は 寒い。それから 右の 鼻の 穴に リスが すんでおった ことが――', 'happy'], ['corne', 'あの！ くろい 影が、ここを 通らなかった！？', 'angry'], ['sdoor', 'おお、あの子か。……あの子はな、もとは ちいさな、すきとおった 子だったんじゃ。', 'sad'], ['sdoor', 'ひかりを 借りられて、そのまま 千年。返して もらえんで、さがして、さがして。まちがった ひかりを のみこんで、あんなに 重く なってしもうた。', 'sad'], ['noe', '返して もらえなかった……。', 'sad'], ['sdoor', 'むかしは『かえす 言葉』が あった。わしは 知っとる。の……の……す……ううむ、出てこん！ 中の 壁に かいてある はずじゃ。', 'think'], ...(F('crossed') ? [['sdoor', 'さあ、お通り。声の お礼じゃ。', 'happy']] : [['sdoor', 'おーい、はよう わたって おいで！ とびらは あけておくでな！', 'happy']])); sfx('door'); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const ruin1 = async () => {
    set('ruinSeen'); KM.busy = true; G.x = G.tx = 1010; await W(700); ST.talk('gui', 2); await say(['gui', '……チガウ……。コレモ……チガウ……。', 'sad'], ['corne', 'お、大きい……っ', 'cold'], ['noe', 'カラが 中に いる！', 'surprise'], ['don', 'みて。のみこんだ ひかりに、ぜんぶ 金の札。', 'think'], ['corne', '『また貸し』の 札……！ だれかの 借りものは、スーラでは うつせないの。', 'sad'], ['noe', 'アカリグイの うしろの 壁に、なにか かいてある。あれが、かえす 言葉……？', 'think']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  // アカリグイは、いちばん目立つ 借りものの ひかり・こえ に寄ってきて、のみこむ
  const guiGift = async mv => {
    for (const q of ['H', 'S', 'W']) { if (!mv.some(m => m.to === 'gui' && m.q === q)) continue; const L = { H: '……アッタカイ……。', S: '……ウタ……？', W: '……オモイ……。' }[q]; ST.talk('gui', 1.2); if (F('guiGot' + q)) { KM.ui.bubble('gui', L, { speech: 1 }); continue; } set('guiGot' + q); await W(300);
      await say(...{ H: [['gui', '……アッタカイ……。ヒサシブリ……。', 'relax'], ['n', 'とがっていた 背中が、すこしだけ まるくなった。'], ['corne', '……こわい 子じゃ、ないのかも しれないわね。', 'think']], S: [['gui', '……ウタ……？ ……ムカシ、ミンナデ……。', 'sad'], ['n', 'なにかを 思い出しかけて、また わすれてしまったようだ。']], W: [['gui', '……オモイ……。モウ、モテナイ……。', 'sad'], ['don', 'もう、おなか いっぱい なんだね。', 'sad']] }[q]); }
  };
  const guiMove = async () => {
    if (F('guiDone')) return; const sc = ST.list().filter(o => !['gui', 'mural'].includes(o.id) && !o.d.ghost), val = o => { const L = KM.drops(o.id, 'L').filter(x => x[1] !== 1), base = KM.baseLv(o.id, 'L'); const l = L.length > base ? L.length * 2 : 0, vo = !o.d.person && lv(o.id, 'S') > 0 ? 1.5 : 0; return l + vo; };
    let best = null, bv = 0; for (const o of sc) { const v = val(o); if (v > bv) { bv = v; best = o; } }
    if (!best) { if (G.lure) { G.lure = null; G.tx = 1010; G.look = 0; } return refill(); }
    if (G.lure === best.id) { // もう来ている → のみこむ
      const a = ST.center(best), g = ST.find('gui'), b = ST.center(g), ds = S().d[best.id], eatL = ds.L.filter(x => x[1] !== 1), eatS = !best.d.person ? ds.S.filter(x => x[1] !== 1) : []; G.eat = 1.1; sfx('gulp'); ds.L = ds.L.filter(x => x[1] === 1); if (!best.d.person) ds.S = ds.S.filter(x => x[1] === 1);
      await Promise.all([...eatL.map((d, i) => ST.fly('L', a, b, { delay: i * .1, col: KM.dropCol('L', d[0]) })), ...eatS.map((d, i) => ST.fly('S', a, b, { delay: .1 + i * .1 }))]); S().d.gui.L.push(...eatL.map(d => [d[0], 1])); S().d.gui.S.push(...eatS.map(d => [d[0], 1]));
      ST.talk('gui', 1.2); KM.ui.bubble('gui', '……コレモ……チガウ……', { speech: 1 }); if (best.d.person && !F('licked')) { set('licked'); await W(500); await say([best.id === 'don' ? 'don' : 'noe', best.id === 'don' ? 'なめられた。……つめたかった。' : 'ひゃっ！？ ひかりを なめられた！', 'surprise']); } G.lure = null; await W(300);
    } else { G.lure = best.id; G.tx = KM.clamp(best.x + (best.x < 640 ? 40 : -40), 420, 1010); G.look = best.x < G.x ? -1 : 1; ST.talk('gui', 1.4); KM.ui.bubble('gui', lv(best.id, 'L') > KM.baseLv(best.id, 'L') ? '……ヒカリ……' : '……ダレ……？', { speech: 1 }); if (!F('lured')) { set('lured'); await W(900); await say(['corne', '動いた！ あかりの ほうへ よっていくわ！', 'surprise'], ['don', 'つぎに 魔法を つかったら、たべられちゃいそう。', 'think']); } else await W(700); }
    refill();
  };
  const refill = () => { // 光るきのこは、土の下の仲間から ひかりを分けてもらう
    const sh = ['rshroomA', 'rshroomB', 'rshroomC'], free = ST.list().some(o => o.id !== 'gui' && KM.drops(o.id, 'L').some(x => x[1] !== 1)); if (free) return; let any = 0; for (const s of sh) if (lv(s, 'L') === 0 && S().d.mycel.L.length) { S().d[s].L.push([S().d.mycel.L.pop()[0] && s, 0]); any = 1; } if (any) { KM.ui.bubble('rshroomC', '土の 下の なかまから ひかりを もらって、きのこが また 光りはじめた。'); sfx('glow'); }
  };
  const mural = async () => {
    set('mural'); KM.busy = true; await W(700); await say(['noe', '絵が 見えた！', 'surprise'], ['corne', '上の 絵は、わかる。ひかりが、うつっていく。『ティカ・スーラ』。', 'think'], ['corne', '下は……『ティカ・ノスタ』？ そんな 言葉、教科書の どこにも……！', 'surprise'], ['don', 'やじるしの むき、よく 見て。', 'think']); await learn('nosta'); await say(['noe', '矢印が、五つの ツノの ほうへ もどってる。……どういう 意味だろう？', 'think'], ['noe', 'ためしてみよう！', 'angry']); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const guiHome = async qs => {
    KM.busy = true; const g = ST.find('gui'), c = ST.center(g), lights = qs.includes('L');
    if (!F('nostaKnown')) set('nostaKnown');
    if (lights && !F('lightsBack')) {
      sfx('bigreturn'); ST.flash = .8; ST.shake = 3; const cols = ['#ffd98a', '#ffb870', '#fff0c0', '#a8e4ff', '#ffc2d8']; for (let i = 0; i < 34; i++) ST.fly('L', [c[0] + (Math.random() - .5) * 180, c[1] + (Math.random() - .5) * 150], [520 + Math.random() * 300, -60], { delay: i * .055, dur: .9, col: KM.pick(cols), h: -40, r: 9 + Math.random() * 8 }); await W(2600); await say(['noe', '札が とけて……ひかりが、とんでいく！', 'surprise']); set('lightsBack'); ST.dirty();
      const pl = S().place; await go('town', { quiet: true, tmp: true }); ST.burst(500, 280, '#ffd98a', 20, 200); ST.burst(1024, 310, '#9ad8ff', 20, 200); ST.burst(120, 330, '#ffd45e', 20, 200); sfx('chime'); await W(500); await say(['marta', 'あかりが……！ あかりが 帰ってきたよ！', 'laugh'], ['pam', 'ぴかぴかー！', 'happy']); await go('ruin', { quiet: true, tmp: true }); await say(['corne', 'わかった！ ノスタは『かえれ』！ ほんとうの 持ち主の ところへ、かえるのよ！', 'happy']);
    } else if (lights) { await W(300); }
    if (qs.includes('W')) { sfx('thud'); ST.shake = 4; await W(500); await say(['n', 'のみこんでいた おもさが、はるか下へ しずんで かえっていく。大きな 体が、すうっと 軽くなった。']); }
    if (qs.includes('S')) { sfx('laugh'); await W(500); await say(['n', '笑い声、歌、「おかえり」、だれかの 鼻うた……。のみこまれていた 声が、風に のって かえっていく。']); }
    const left = KM.QS.reduce((n, q) => n + KM.drops('gui', q).length, 0);
    if (left) { const w = [lv('gui', 'L') && 'ひかり', lv('gui', 'W') && 'おもさ', lv('gui', 'S') && 'こえ'].filter(Boolean); ST.talk('gui', 1); KM.ui.bubble('gui', lv('gui', 'W') ? '……オモイ……' : '……ウルサイ……', { speech: 1 }); if (!F('guiHalf')) { set('guiHalf'); await say(['don', 'すこし、ちいさくなった。……まだ、なにか もってる。', 'think']); } KM.busy = false; KM.ui.refresh(); KM.save(); return; }
    await W(900); set('guiDone'); delete S().flags.karaGone; set('karaFree'); G.lure = null; ST.flash = .7; sfx('chime'); if (KM.au) KM.au.play('starry'); await W(900); ST.mood('kara', 'happy', 8);
    await say(['noe', 'カラ！！', 'happy'], ['n', 'カラが、まっすぐ とんできて、ノエの 胸に ぶつかった。'], ['corne', 'よかった……。こ、これは 汗よ。目から 出る 汗。', 'shy'], ['don', 'みて。……この子。', 'surprise'], ['n', '大きな 影の いた 場所に、ちいさな、すきとおった 子が ひとり。まるくなって ねむっている。'], ['noe', 'カラと、おなじ 形だ。', 'surprise'], ['corne', 'この子も、ひかりを 借りられたまま、返して もらえなかったのね。……千年も。', 'sad'], ['don', 'つれて かえろう。ひとりは、さみしいから。', 'smile'], ['n', 'カラは、こわれた 天井の むこうの、まっくらな 空を 見あげている。'], ['noe', '……ねえ、カラ。カラの ひかりも、どこかに あるの？', 'think']);
    await W(900); KM.returnAll(); ph('light'); await go('court', { quiet: true }); if (KM.au) KM.play.music(); await W(700);
    set('eldersHere'); await say(['balto', 'ノエくん！ コルネくん！ ドンくん！ ……無事で よかった、ほんとうに よかった。', 'sad'], ['balto', 'そして 全員、反省文 三枚じゃ！', 'angry'], ['olga', 'まあまあ。……それより、いま なんて 言いました？ 『ノスタ』？', 'surprise'], ['olga', '千年、だれも 思い出せなかった 言葉よ。……その 子は、わたしが あずかりましょう。かまどの そばが、いちばん あたたかいわ。', 'relax'], ['noe', '校長先生。カラの ひかりは、だれが 借りたんですか。', 'think'], ['olga', 'さあ……。でもね、ノエさん。ひかりは 消えません。うつるだけ。千年まえに 借りられたのなら、いまも どこかで 光っているはずよ。', 'smile'], ['olga', '毎日 見ているのに、だれも 気に とめない。そういう ところでね。', 'think']);
    delete S().flags.eldersHere; Y.curio('eternal'); KM.busy = false; KM.ui.refresh(); KM.save();
  };
  // ---- とこしえの灯 ----
  const lampHome = async () => {
    KM.busy = true; KM.returnAll(); set('karaStar'); KM.S.d.kara.S.push(['kara', 0]); if (KM.au) KM.au.stop(.5); ST.flash = .9; await W(1200); ST.mood('kara', 'surprise', 3); if (KM.au) KM.au.play('star');
    await say(['n', '金の札が、ほろほろと くずれる。千年 ともりつづけた ひかりが、ほどけて――'], ['n', 'まっすぐに、カラの 胸へ かえっていった。'], ['kara', '……あ。', 'surprise'], ['kara', '……ノエ。', 'smile'], ['noe', 'カラ……！ いま、しゃべった……！', 'surprise'], ['kara', 'ぼくの ひかり。あったかい。……ぜんぶ、思い出した。', 'happy']);
    await say(['corne', 'カラが、しゃべった……！ とこしえの灯が、カラの ひかり だったの！？', 'surprise'], ['olga', '灯が 消えたって、寮じゅう 大さわぎですよ。……まあ。そこに、あったのね。千年、わたしたちの 頭の 上に。', 'relax'], ['olga', '千年の 延滞ね。……利子は、どれほど かしら。', 'think'], ['kara', 'ううん。みんなの ごはんの においが して、たのしかったよ。', 'happy'], ['kara', 'でも ぼく、かえらなきゃ。……空に。', 'smile'], ['don', 'そら？', 'surprise']);
    KM.rise.y = 0; await go('sky', { quiet: true }); await skyLend();
  };
  const skyLend = async () => {
    KM.busy = true; if (KM.au) KM.au.play('return'); await W(700); const t0 = ST.t, up = async (to, d) => { const a = KM.rise.y; const n = KM.fast ? 2 : Math.round(d * 40); for (let i = 1; i <= n; i++) { KM.rise.y = KM.lerp(a, to, KM.smooth(i / n)); await W(25); } }; Y.up = up;
    if (!F('skyTold')) { await up(.42, 1.8); ST.mood('kara', 'sad', 5); await W(400); await up(0, 1.3); await say(['kara', '……。', 'sad'], ['noe', 'どうしたの？', 'think'], ['kara', '空は、ひろくて、くらくて。ぼく ひとりしか いないんだ。……ちょっとだけ、こわい。', 'sad'], ['noe', '…………そうだ。', 'think'], ['noe', 'じゃあ、なにか 貸してあげる！', 'happy'], ['kara', 'かして……？', 'surprise'], ['noe', 'かりたら、かえす。それが 決まりでしょ？', 'smile'], ['noe', 'だから かならず、返しに きて。', 'happy']); set('skyTold'); }
    KM.S.spell = { q: [], v: 'sura' }; KM.busy = false; KM.ui.refresh(); KM.save();
  };
  const gift = async m => {
    KM.busy = true; const nm = KM.nm(m.from), from = KM.nm(m.drop[0]);
    if (m.q === 'W') { ST.mood('kara', 'surprise', 3); sfx('thud'); await W(500); await say(['kara', 'お、おもい……。これじゃ、のぼれないよ！', 'pain'], ['corne', 'なんで よりによって おもさなのよ！', 'laugh'], ['noe', 'ご、ごめん！ ほかの ものに しよう！', 'shy']); KM.returnAll(); KM.busy = false; KM.ui.refresh(); return; }
    S().gift = { q: m.q, from: m.drop[0] }; const T = { H: [['kara', '……あったかい。これなら、空でも さむくないね。', 'happy'], ['kara', `${from}の ぬくもり、だいじに 借りるね。`, 'smile']], S: [['kara', '……きこえる。ひとりじゃ ないみたい。', 'happy'], ['kara', `${from}の こえ、だいじに 借りるね。さみしく なったら、うたう。`, 'smile']], L: [['kara', '……ひかりが、ふえた。これなら、とおくからでも 見える？', 'happy'], ['kara', `${from}の ひかり、だいじに 借りるね。`, 'smile']] }[m.q];
    await W(500); await say(...T, ['kara', 'かならず、かえしに くる。……いってきます！', 'happy'], ['noe', 'いってらっしゃい！', 'happy']); KM.ui.hide(true); if (KM.au) KM.au.play('star'); await Y.up(1, 5.2); ST.flash = 1; ST.flashCol = '255,250,225'; sfx('star'); set('starUp'); ST.dirty(); await W(3400); KM.ui.hide(false);
    if (lv('noe', 'H') === 0) await say(['corne', '……ノエ、凍ってるわよ。もう。ほら、もっと こっちに よって。', 'smile'], ['noe', 'えへへ。さむいけど、へいき。', 'relax']);
    await say(['corne', '…………。', 'surprise'], ['don', '…………。', 'relax'], ['corne', '……ねえ。あれ、なんて 呼べば いいの？', 'relax'], ['balto', '……『ほしを 見て、船は 帰る』。', 'surprise'], ['balto', 'そうか。……これか。これが、『ほし』か……！', 'happy'], ['olga', 'ヴェスペル。あの子の 名前は、きっと ヴェスペル。……この 学校は、借りた 相手の 名前を、わすれないように つけたのね。', 'relax'], ['don', 'ヒトデじゃ、なかった。', 'happy'], ['noe', '――ほし。', 'relax'], ['noe', 'きれいだね、カラ。', 'happy']);
    await go('voyage', { quiet: true }); await say(['n', 'おなじ 夜。雲の 海の、はるか 沖で。'], ['mother', '……なんだい、あの ひかりは。', 'surprise'], ['mother', 'ずっと、おなじ ところに ある。……うごかない。', 'think'], ['mother', '――よし。あれを 目じるしに しよう。面舵、いっぱい！', 'happy'], ['n', 'その 船は 生まれて はじめて、予定より 三日 早く 港に ついた。']);
    ph('end'); KM.returnAll(); KM.opts.seenClear = true; KM.saveOpts(); set('karaGone'); await go('hall', { quiet: true }); if (KM.au) KM.au.play('school');
    await say(['n', 'つぎの 朝。'], ['corne', '……カラが いないと、しずかね。', 'sad'], ['don', 'パン、ひとつ あまってる。', 'sad'], ['noe', 'うん……。', 'sad']); ST.burst(620, 420, KM.starCol(), 30, 260); sfx('star'); delete S().flags.karaGone; ST.mood('kara', 'happy', 8); await W(500);
    await say(['kara', 'ただいまー！', 'happy'], ['noe', 'カラ！？', 'surprise'], ['corne', 'そ、空は！？ ほしは どうしたのよ！', 'surprise'], ['kara', 'ひるまは、ひまなんだ。', 'smile'], ['don', 'ひま。', 'happy'], ['kara', `はい、これ。${from}の ${KM.Q[m.q].name}。ちゃんと かえしに きたよ。`, 'happy'], ['kara', '……それでね。こんやも、借りて いい？', 'shy'], ['noe', 'もちろん！', 'happy']);
    await say(['olga', 'おはよう、みなさん。よい 知らせと、よくない 知らせが あります。', 'smile'], ['olga', 'よい 知らせは、手紙。ノエさんに。', 'happy']); await KM.ui.letter('ノエへ', ['空に へんな 光が 出たから、', 'まよわず 帰れたよ。', '', 'もしかして、あんたの しわざ？'], '母さんより'); await say(['noe', '……っ、うん。うん！ わたしたちの しわざ！', 'happy'], ['olga', 'よくない 知らせは、こちら。創立者の 引き出しから 出てきた、『借りっぱなしの 一覧』です。', 'think'], ['n', '校長が 巻紙を はなすと、紙は ころころ ころがって、大広間を 出て、廊下の むこうまで のびていった。'], ['corne', '…………千年ぶんの、延滞。', 'surprise'], ['don', 'いっぱい、あるね。', 'smile'], ['kara', 'みんな、まってるよ。空で、ぼくの となりの 席、ぜんぶ あいてるんだ。', 'smile'], ['noe', 'じゃあ――つぎは、どこに かえしに 行く？', 'happy']);
    await KM.ui.ending(); KM.busy = false; KM.ui.refresh(); KM.save();
  };

  // 呪文の前に とめるべきとき（物語が こわれる使い方だけ）
  Y.veto = (sp, src) => {
    if (src === 'eternal' && sp.v === 'nosta' && !KM.at('light') && !F('karaStar')) return ['noe', '灯が、かすかに ふるえた。……でも いまは、カラを 助けに いかなくちゃ。'];
    if (S().place === 'sky' && (src === 'kara' || sp.v === 'kurura')) return ['kara', 'えへへ、これは ぼくの。ノエたちから、借りたいな。']; return null;
  };

  // ================= 場面に入ったとき =================
  Y.enter = async p => {
    const lit = () => KM.scenes.tower.litLv() > 0;
    if (p === 'tower' && KM.at('tower')) { if (!lit() && !F('towerDark')) await towerDark(); else if (lit() && !F('towerLit')) await towerLit(); }
    else if (p === 'kitchen' && KM.at('heat') && !KM.has('horma')) await kitchen1(); else if (p === 'lake' && KM.at('mud') && !F('mudSeen')) await mud1();
    else if (p === 'town' && KM.at('fest') && !F('festSeen')) await fest1(); else if (p === 'town' && KM.at('fest') && KM.has('riran') && F('concert')) await concert();
    else if (p === 'gorge' && KM.at('gorge') && !F('gorgeSeen')) await gorge1(); else if (p === 'ruin' && KM.at('ruin') && !F('ruinSeen')) await ruin1(); else if (p === 'sky') await skyLend();
    if (p === 'class' && KM.at('heat') && !F('memo')) { set('memo'); await say(['noe', '先生、手帖！ 塔に ありました！', 'happy'], ['balto', 'おお、たすかった。……『ほし』。どうしても、この 言葉の 意味が わからんのじゃ。', 'think']); }
    if (p === 'lake' && F('fish') && !F('fishGone')) set('fishGone');
  };

  // ================= 魔法のあと =================
  Y.after = async (res, src, dst) => {
    const p = S().phase, pl = S().place, mv = res ? res.moves : [];
    if (res && res.moves.some(m => res.home)) { if (!F('nostaKnown') && !(src === 'gui')) { set('nostaKnown'); await say(['noe', '……かえっていった。もとの 持ち主の ところへ？', 'surprise'], ['corne', 'ノスタは……『かえれ』！', 'happy']); KM.ui.refresh(); } }
    if (p === 'lesson1') await lessonAfter(res);
    if (p === 'tower' && pl === 'tower') { if (!F('towerLit') && KM.scenes.tower.litLv() > 0) await towerLit(); if (!F('kara') && lv('kara', 'L') > 0) await karaJoin(); if (F('kara') && lv('globe', 'L') > 0) await globeShow(); }
    if (p === 'heat' && KM.has('horma') && !F('karaWarm') && lv('kara', 'H') > 0) await karaWarm();
    if (p === 'mud' && F('mudSeen') && !F('donFree') && lv('don', 'W') <= 1) await mudFree(); else if (p === 'mud' && F('mudSeen') && !F('donFree') && lv('don', 'W') === 2 && !F('mud2') && res) { set('mud2'); await say(['don', 'あ。すこし、あがった。', 'surprise']); }
    if (p === 'fest' && pl === 'town' && KM.has('riran')) { if (lv('bell', 'S')) set('bellSang'); if (KM.au) KM.au.layer(Y.choir().length); if (Y.choir().length >= 3 && lv('corne', 'S') > 0 && lv('noe', 'S') > 0) await concert(); else if (Y.choir().length >= 3 && !F('needVoice')) { set('needVoice'); await say(['don', lv('corne', 'S') ? 'ノエの こえが ないと、はじめられないよ。' : 'コルネの こえが、ぜんぶ なくなっちゃった。ひとつ 返してあげて。', 'think']); delete S().flags.needVoice; } }
    if (pl === 'gorge' && p === 'gorge') {
      if (lv('sdoor', 'S') > 0 && !F('doorOpen')) await door();
      if (!F('crossed')) { const w = i => lv(i, 'W'); if (w('log') === 0) await cross('log'); else if (w('noe') === 0 && w('corne') === 0 && w('don') === 0) await cross('fly'); else if (lv('fall', 'H') === 0) { if (w('don') <= 2) await cross('ice'); else if (!F('iceHeavy')) { set('iceHeavy'); await say(['noe', 'しぶきが 凍って、橋に なってる！', 'surprise'], ['don', '……ぼくが のると、ミシッて いう。', 'sad'], ['corne', 'むりしちゃ だめよ。……おもさが 自慢の あなたが のったら、割れちゃうわ。', 'think']); } } else if (F('iceHeavy') && res && mv.some(m => m.q === 'H')) delete S().flags.iceHeavy; }
    }
    if (pl === 'ruin' && p === 'ruin' && F('ruinSeen') && !F('guiDone')) {
      if (res && res.home && src === 'gui') await guiHome([...new Set(mv.map(m => m.q))]);
      else { if (lv('mural', 'L') > 0 && !F('mural')) await mural(); if (res) { await guiGift(mv); await guiMove(); } }
    }
    if (p === 'light' && res && res.home && src === 'eternal') return lampHome(); if (p === 'light' && pl === 'sky' && res) { const m = mv.find(x => x.to === 'kara'); if (m) return gift(m); }
    // ---- 寄り道 ----
    if (lv('bell', 'S') > 0 && !F('bellSang')) set('bellSang');
    if (lv('vane', 'H') > 0 && !F('vane') && pl === 'gate') { set('vane'); sfx('spin'); await W(700); await say(['noe', '回った！ ……あれ。北を 向いて、とまった。', 'surprise']); }
    if (lv('fountain', 'H') >= 2 && !F('fountain')) { set('fountain'); sfx('splash'); ST.burst(640, 400, '#bfe8ff', 40, 300); await W(700); await shard(2, '氷が とけて、水が いきおいよく ふきだした！ 中から、石の かけらが ころがり出た。'); }
    if (lv('chick', 'W') === 0 && !F('chick')) { await W(1500); set('chick'); sfx('chime'); await say(['n', 'ひなは 風に のって、ふわふわ のぼり……高い 枝の 巣に、すとんと おさまった。'], ['noe', 'おかえり！', 'happy']); }
    if (lv('tea', 'H') >= 2 && !F('teaWarm') && KM.present('balto')) { set('teaWarm'); await W(500); await say(['balto', 'おお……！ あたたかい お茶なんぞ、何年ぶりかのう……！', 'happy'], ['balto', 'お礼に ひとつ。じつは 言葉は、ふたつ 重ねても いいのじゃよ。『ティカ』と『ホルマ』を いっしょに、とかな。おなじ 言葉なら、いちどに ふたしずくじゃ。……三年生の 内容じゃが。', 'proud']); }
    if (lv('fish', 'H') > 0 && !F('fish')) { set('fish'); await W(500); await say(['juju', 'おっ、生きてたのか、おまえ！ ……よし、あとで 湖に かえしてやるか。', 'laugh']); }
    if (lv('portrait', 'S') > 0 && !F('portrait')) { set('portrait'); await W(500); await say(['portrait', '……おお。声だ。千年ぶりの 声だ。', 'surprise'], ['portrait', 'きいてくれ。わしは……ひと晩だけの つもりだった。あんまり きれいで、ひと晩だけ、と。', 'sad'], ['portrait', 'それきり、かえしそびれた。……札まで つけて おいたのに。', 'sad']); }
    if (lv('don', 'W') === 0 && !F('donFly') && KM.present('don') && KM.from('mud') && F('donFree')) await flyScene();
    if (lv('water', 'H') >= 2 && !F('onsen')) { set('onsen'); await W(400); await say(['noe', '湖が 温泉に なっちゃった……！', 'surprise']); }
    if (pl === 'gate' && lv('gal', 'S') > 0 && lv('gol', 'S') > 0 && !F('manzai')) { set('manzai'); await W(500); await say(['gol', '……やっと 言える。ガル。', 'angry'], ['gal', 'おお、ゴル！ しゃべれたのか！', 'surprise'], ['gol', 'おまえの 背中に、百年まえから 鳥が 巣を つくっとる。', 'angry'], ['gal', '……早う 言わんか！', 'surprise'], ['gol', '声が なかったんじゃ！', 'angry'], ['noe', 'ふふっ、あははは！', 'laugh']); } else if (pl === 'gate' && lv('gol', 'S') > 0 && !F('golSpoke')) { set('golSpoke'); await W(400); await say(['gol', '……やっと 言える。ガルよ、おまえの せきばらい……あれは、カエルじゃ。', 'angry']); }
    if (res && res.home && src === 'gal' && mv.some(m => m.to === 'nushi') && !F('galHome')) { set('galHome'); await W(500); await say(['n', 'ガルの 声は、くるりと 向きを かえて、湖の ほうへ とんでいった。'], ['noe', 'あの「ゲコ」……。湖の ぬしの 声だったんだ！', 'surprise']); }
    if (res && res.home && src === 'boulder' && !F('boulder')) { set('boulder'); sfx('thud'); ST.shake = 3; await W(800); await say(['n', 'おもさが、地面を すりぬけて、はるか 下へ かえっていった。軽くなった 岩が、ころんと 横に ころがる。'], ['noe', '岩の 下に、封筒が……！', 'surprise']); await KM.ui.letter('延滞の お知らせ', ['貸出品　　ひかり　ひとつ', '貸出先　　学校の 創立者 さま', '返却期限　千年まえの 夜あけ', '', '至急、お返しください。'], '貸出者　そら'); await say(['corne', '……「そら」って、だれ？', 'doubt'], ['kara', KM.F('karaStar') ? 'ぼくの、おうち！' : '……！', 'surprise']); }
    if (!F('twins') && KM.has('riran') && lv('pam', 'S') === 1 && lv('pom', 'S') === 1 && KM.voiceOf('pam') === 'pam' && KM.voiceOf('pom') === 'pom') { set('twins'); await W(400); await say(['pam', 'もどった！ パムの こえだ！', 'happy'], ['pom', 'ぼくの こえ……！ よかったよう。', 'happy'], ['pam', 'おれいに、おしえてあげる！『クルラ』は、いれかわれ！', 'proud'], ['pom', 'ふたつの なかみを、まるごと とりかえっこ できるんだ。……それで、こう なったんだよう。', 'shy']); await learn('kurura'); }
    KM.ui.refresh(); KM.save();
  };
  Y.afterBell = async () => { if (KM.at('lesson1') && F('l1c') && !F('l1done')) return lessonEnd(); if (F('kara') && F('karaWarm') && !F('karaStar') && !F('coolAgain') && KM.present('kara') && lv('kara', 'H') === 0) { set('coolAgain'); await W(500); await say(['noe', 'あっ。カラ、また ひんやりに なっちゃった？', 'surprise'], ['n', 'カラは、にこにこして 首を ふった。あたためて もらったことは、鈴を 鳴らしても なくならないらしい。']); } await Y.after(null); };
  const shard = async (n, text) => { set('shard' + n); sfx('get'); const k = [1, 2, 3].filter(i => F('shard' + i)).length; await say(['n', text], ['n', `石板の かけらを 手に 入れた。（${k}／3）`]); if (!S().curios.tablet) Y.curio('tablet'); KM.ui.refresh(); KM.save(); };

  // ================= さわったとき =================
  const rot = (k, a) => { const f = S().flags, i = (f['c_' + k] || 0) % a.length; f['c_' + k] = i + 1; return a[i]; };
  const TAP = {
    gal: () => lv('gal', 'S') === 0 ? [['n', 'ガルは 口を ぱくぱく。声を 持ち主に かえして、ちょっと さみしそうだ。', '']] : KM.voiceOf('gal') === 'nushi' ? (Y.curio('galv'), rot('gal', [[['gal', 'ようこそ、ヴェスペル魔法学校へ。ゲコ。……いまのは、せきばらいだ。', 'proud']], [['gal', 'むかしは わしも、となりの ゴルのように 無口でな。……はて、いつから しゃべれるように なったのか。ゲコ。', 'think']], [['gal', '金の札？ ああ、のどに ついとる これか。むかし、だれかが つけたんじゃ。ゲコ。', 'smile']]])) : [['gal', 'ふむ。新しい 声も、わるくない。', 'happy']],
    gol: () => lv('gol', 'S') === 0 ? (Y.curio('gol'), [['n', F('manzai') || F('golSpoke') ? 'ゴルは また 無口に もどった。でも、さっき 話せたことは おぼえているらしい。片目を つむってみせた。' : 'ゴルは、なにか 言いたそうに こちらを 見ている。……でも、声が ない。']]) : [['gol', rot('gol', ['言いたいことが、千年ぶん ある。まず、鳩。', 'ガルは、寝言も「ゲコ」だ。', 'しゃべれるというのは、いいものだ。']), 'proud']],
    crate: () => { Y.curio('crate'); return lv('crate', 'W') === 0 ? (F('shard1') ? [['n', '木箱は 気持ちよさそうに 浮いている。']] : ['shard', 1, '木箱の 下の すきまから、石の かけらを 見つけた！']) : [['n', '「さわるな　校長」と 書いてある。おしても びくとも しない。……下の すきまに、なにか はさまっている？']]; },
    shrine: () => { Y.curio('shrine'); if (F('shard3')) return [['n', '小島の ほこら。五つの ツノの 紋が、みがかれて 光っている。']]; if (lv('water', 'H') === 0) return ['shard', 3, '凍った 湖を 歩いて、小島へ。ほこらの 中に、石の かけらが あった！']; if (lv('noe', 'W') === 0) return ['shard', 3, 'ふわり、ふわり。水の 上を とんで、小島へ。ほこらの 中に、石の かけらが あった！']; if (lv('water', 'W') === 0) return ['shard', 3, '水が 空へ うかんで、湖の 底に 道が できた。ほこらの 中に、石の かけらが あった！']; return [['n', '湖の まんなかの 小島。ほこらの 中で、なにか 光っている。……でも、わたる 方法が ない。']]; },
    tablet: () => { Y.curio('tablet'); const n = [1, 2, 3].filter(i => F('shard' + i)).length; if (n < 3) return [['n', '『一　つくらない。うつすだけ。　二　かりたら、かえす。　三……』'], ['n', n ? `三つめは、まだ 読めない。かけらを ${n}つ はめた。あと ${3 - n}つ。` : '三つめは 欠けて、読めない。かけらが 三つ、どこかに あるはず。']]; if (!F('law3')) { set('law3'); return [['n', '三つの かけらが、かちりと はまった。'], ['n', '『三　かえしたものには、空が また かしてくれる。』'], ['noe', '……かえすと、また 貸してもらえるんだ。', 'surprise'], ['noe', 'なくなっちゃうんじゃ なくて、つづいていくんだね。', 'happy']]; } return [['n', '『三　かえしたものには、空が また かしてくれる。』']]; },
    tube: () => { Y.curio('tube'); return F('lens') ? ['peek'] : [['n', '上を 向いた 大きな つつ。レンズが 凍って、まっしろに くもっている。なにを 見る ための ものだろう。']]; },
    nushi: () => { if (lv('nushi', 'S') === 0) { Y.curio('nushi'); return [['n', '湖の ぬしガエル。のどに 手を あてて、しょんぼり している。……ひとことも 鳴かない。']]; } if (KM.voiceOf('nushi') === 'nushi') return rot('nushi', [[['nushi', 'ゲコ。……おお。ゲコ、ゲコゲコ！ わしの 声じゃ！', 'happy'], ['nushi', 'むかし、だれかが「門番に しゃべらせたい」と 言うてな。貸したきりじゃった。ゲコ。', 'smile']], [['nushi', '千年まえはな、わしらが 歌うと、空の 光る つぶが、またたいて こたえたものよ。ゲコ。', 'relax']], [['nushi', '湖が 暗いのは、うつすものが ないからじゃ。……さて、つぎは いくつ もどるかのう。ゲコ。', 'smile']]]); return [['nushi', 'これは わしの 声では ない。……が、ひさしぶりに しゃべれた。礼を 言うぞ。', 'smile'], ['nushi', 'わしの 声は、たしか……門の ほうへ 貸したんじゃった。', 'think']]; },
    pam: () => F('twins') || !KM.has('riran') && !S().curios.twins ? twinChat('pam') : twinChat('pam'), pom: () => twinChat('pom'),
    portrait: () => lv('portrait', 'S') ? F('karaStar') ? [['portrait', rot('por2', ['かえったか。……そうか、かえったか。ありがとう。', '天井が 暗いと、よく ねむれるのう。千年ぶりじゃ。']), 'relax']] : [['portrait', rot('por', ['かえす日を、のばすたびに、言いだしにくく なる。……そういう ものじゃろう？', '天井の あれを 見るたび、むねが いたむ。', '宿題は、その日の うちに。千年 生きた……いや、死んだ わしの 教訓じゃ。']), 'sad']] : (Y.curio('portrait'), [['n', F('karaStar') ? '学校の 創立者。肩の 荷が おりたような、おだやかな 顔に 見える。' : '学校の 創立者。目を とじて、だれかに わびているような 顔だ。……声が あれば、なにか 言いそうだ。']]),
    eternal: () => lv('eternal', 'L') ? (Y.curio('eternal'), [['n', '千年 消えない『とこしえの灯』。よく 見ると、金の札が さがっている。「かりもの」とだけ 書いてある。']]) : [['n', '灯の あった 場所。からっぽの ガラスが、しずかに ゆれている。']],
    sdoor: () => lv('sdoor', 'S') || F('doorOpen') && lv('sdoor', 'S') ? [['sdoor', rot('door', ['リスは 元気に しとるかのう。……ん？ 鼻の 穴の 話じゃ。', '千年 だまっておると、しりとりの 相手が ほしくなる。「り」から どうぞ。', '北風が ドアを ノックする。わしが ドアじゃが。']), 'happy']] : [['n', '口を ぱくぱくさせている。……声が 出ないようだ。']],
    gui: () => [['n', lv('gui', 'L') ? 'おなかの 中で、たくさんの あかりが ゆれている。どれにも、ちいさな 金の札。' : 'おなかの あかりは、みんな かえっていった。でも まだ、金の札の ついた なにかを かかえている。']], mural: () => F('mural') ? [['n', '上は「ティカ・スーラ」。ひかりが、となりへ。下は「ティカ・ノスタ」。ひかりが、五つの ツノの もとへ。']] : [['n', '壁に 絵が かいてあるようだ。暗くて 読めない。']]
  };
  const twinChat = id => { if (F('twins')) return [[id, id === 'pam' ? rot('pam', ['クルラ、クルラ！ パンと くつ、いれかえっこ！', 'しっぽも いれかえたいけど、もってないもん！']) : rot('pom', ['もう、あそびで 声を かえないって、やくそくしたよう。', 'カラちゃん、すき。また つれてきて。']), 'happy']]; Y.curio('twins'); return id === 'pam' ? [['pam', '（ポムの 声で）ぼくが……ちがう、わたしが パムなの！', 'sad'], ['pam', '（ポムの 声で）声を とりかえて 遊んでたら、もどせなくなったの！ 自分の 声じゃないと、呪文が きかないんだもん！', 'pain']] : [['pom', '（パムの 声で）ぼくが ポムだよう……。', 'sad'], ['pom', '（パムの 声で）いっぺんに 口に 入れたら、まざっちゃうし……。どこかに いちど、あずけられたらなあ。', 'think']]; };
  // 仲間・先生との会話（いまの めあてに合わせて）
  const p0 = () => S().phase;
  const CHAT = {
    kara: () => !F('kara') ? [['n', '五つの ツノの、すきとおった 生きもの。きらきらした 目で、こちらを じっと 見あげている。']] : F('karaStar') ? [['kara', rot('k2', ['ヴェスペル？ うん、むかしは そう よばれてた。……でも、カラが いいな。ノエが くれた 名前だもん。', '空からね、ノエの 家の 灯台も 見えたよ。', 'となりの 席の 子はね、砂の においが する 島に いるんだ。', 'ひるまの 空も、けっこう いいよ。みんなに 見つからないし。', '「ほし」って 呼ばれると、くすぐったいね。']), 'happy']] : [['n', rot('k1', ['カラは、きらきらした 目で こちらを 見あげている。', 'カラは くるんと 一回転した。ほめてほしいらしい。', 'カラは 空を 見あげて、ちょっとだけ、さみしそうな 顔を した。', 'カラの からだは すきとおって、むこうの 景色が 見える。'])]],
    don: () => ({ gate0: [['don', 'ノエの ふるさと、海の におい？ ……雲の におい？ いいなあ。', 'happy']], hall0: [['don', 'スープ、三ばい たべた。……石も、おなかは すく。', 'happy']], lesson1: [['don', 'ぼくの 頭の 花も、ひかりが すき。', 'smile']], tower: [['don', rot('d1', ['花だんの 花、まだ さむいみたい。はやく あったかく ならないかな。', lv('noe', 'L') ? 'ノエ、ひかってる。……ほたるみたい。' : 'つつの塔、まっくら なんだって。ランプが、あるいて くれたら いいのに。']), 'smile']], heat: [['don', '台所は、いつも ぽかぽか。カラも きっと すきになる。', 'happy']], mud: [['don', F('donFree') ? 'たすけてくれて、ありがとう。' : lv('don', 'W') >= 3 ? 'だいじょうぶ。……あ。いま、ちょっと しずんだ。' : 'かるい。……もうすこし。', 'smile']], fest: !KM.has('riran') ? [['don', F('donFly') ? 'さっき、とんだ。……まだ、あたまの 花が ふわふわ してる。' : rot('d5', ['いちど、とんでみたいな。……ううん。石は、おもいから。', '空の うえから 見たら、湖は どんな かたちかな。']), 'relax']] : [['don', 'コルネの こえ、すき。山の むこうまで とどきそう。ぼくの こえも、つかっていいよ。', 'happy']], gorge: !F('gorgeSeen') ? [['don', 'カラ、ひとりで ないてないかな。……いこう。', 'sad']] : [['don', F('iceHeavy') ? 'ぼくの おもさ、すこし もっててくれる？' : F('crossed') ? 'とびらの 顔、なにか はなしたそう。' : rot('d2', ['谷の そこ、見えない。……カラ、この むこうに いるんだね。', '丸太、ちょうど いい ながさ。……おもたそう。', '湖が こおったら、あるけるよね。滝は、どうかな。', '岩なら、おもさでも ぬくもりでも、もっててくれるよ。']), 'think']], ruin: [['don', F('mural') ? 'かえして あげよう。ぜんぶ。' : rot('d6', ['あの子、さびしそうな 目。……なにを さがしてるのかな。', 'あの子、あかりが すきなんだね。……おいで おいで、できるかな。']), 'think']], light: [['don', rot('d3', ['どこから 来たか わからない ひかり。……ぼく、どこかで きいた。', 'カラ、上を 見てる。ずっと、上。']), 'think']], end: [['don', rot('d4', [F('peeked') ? 'まるい つつの 空、また 見たいね。' : '塔の おおきな つつ、のぞいてみた？ カラの 席、見えるかな。', 'ぼくの あたまの 花、よるも さくように なった。ほしの せい かな。', 'つぎの たびも、ぼくが まえを あるくね。', 'ときどき、また とばせて。']), 'happy']] })[p0()],
    corne: () => ({ gate0: [['corne', rot('c0', ['その マフラー、まがってるわ。……はい、なおった。', '石像の ガル先輩に、あいさつは した？ 礼儀よ、礼儀。']), 'smile']], hall0: [['corne', 'あの 灯、だれも 由来を 知らないのよ。気に ならない？ わたしは 気になって ねむれなかったわ。', 'think']], lesson1: [['corne', 'ひかりの 出どころを 見るの。なにが 光っているか、よ。', 'proud']], tower: [['corne', rot('c1', ['つつの塔？ わ、わたしは 行かないわよ。暗い……じゃなくて、宿題が あるから！', 'ランプは はこべない。でも、ひかりは うつせる。……あら、教えすぎた かしら。', '噴水も 風見どりも、凍ったまま。だれか ぬくもりの 言葉を 知らないかしら。']), 'think']], heat: [['corne', '台所は 熱いから、前髪が くずれるのよね。……カラの ためなら いいけど。', 'smile']], mud: [['corne', F('donFree') ? 'ほんとに もう……。' : 'おもさを、どこかへ やれば いいのよ！ どこかって？ し、知らないわよ。どこかよ！', 'angry']], fest: [['corne', KM.has('riran') ? rot('c2', ['わたしの 声、ひとつなら 貸してあげる。どうぞ？', 'ねこの 声でも、りっぱな 声よ。', 'あの 鐘、ひびが 入って 鳴らないの。声が あればね。']) : F('festSeen') ? '……はあ。' : 'こ、今夜の 舞台なんて、ぜんぜん 緊張してないわよ。', 'smile']], gorge: !F('gorgeSeen') ? [['corne', 'こ、こわくなんか ないわよ。……手、つないで あげても いいけど。', 'shy']] : [['corne', F('crossed') ? 'こわくない、こわくない……。ね、はやく あけましょう。' : rot('c3', ['橋が ないなら、べつの なにかを 橋に するしか ないわ。', '「とる」と「わたす」は、いつも いっしょ。とった ほうに 注目するのも、手よ。', 'わたしたち 三人が 浮けば……。い、いいえ、なんでも ないわ。最後の 手段よ。', '滝の 音が すごいわね。……あれも「こえ」かしら。']), 'think']], ruin: [['corne', F('mural') ? rot('c6', ['ノスタ……。スーラとは、矢印の むきが ちがうのよね。', 'あの 絵、うつす先が かかれて いないの。……いらない、ってこと？']) : rot('c7', ['あの 子、さっきから あかりの ほうばかり 見てるわ。……なにに 寄ってくるのかしら。', 'きのこの あかり、使えないかしら。まんなかに しょく台も あるし……。']), 'think']], light: [['corne', rot('c4', ['金の札を さがすのよ。借りものには、札が ついてる。', '千年まえから 光っているもの……。わたし、入学式の 夜に、気になって ねむれなかった ことが あるの。']), 'think']], end: [['corne', rot('c5', ['図鑑に 書きたしたわ。「軽くて 光るもの：ほし」。わたしの 字で！', 'つぎの 声楽の 時間、星の 歌を 作るの。……手伝っても いいわよ。', '延滞の 一覧、もう 番号を ふったわ。八十七番まで ある。']), 'proud']] })[p0()],
    balto: () => ({ hall0: [['balto', 'ひげの 小鳥？ ああ、ピッコじゃ。家賃は もらっておらん。', 'laugh']], lesson1: [['balto', 'ひかりを もつものから、ほしいものへ。それだけじゃ。', 'smile']], tower: [['balto', 'ランプは 運べん。さて、ひかりを 運ぶ「入れもの」は、なにが いいかのう。', 'proud']] })[p0()] || [['balto', rot('b1', ['言葉が ふえると、行ったことの ある 場所も、ちがって 見えてくるものじゃ。', 'わからんことは、わしに 聞くな。ものに 聞け。', '石板の 三つめの 決まり……。わしの 先生の 先生も、知らんかった。', '三つの 言葉を ならべてみたかね？ まあ、わしは 教えておらんがね。']), 'smile']],
    olga: () => ({ hall0: [['olga', 'よく 食べて、よく ねること。大きくして 返す 約束ですからね。', 'smile']], light: [['olga', '首が こると、上を 見なくなるのよねえ。……いえ、ひとりごと。', 'think']], end: [['olga', rot('o3', ['灯の かわりは、ろうそくで じゅうぶん。朝が 来るのが、たのしみに なったわ。', '一覧の いちばん 上はね、砂の 島の 王さまの かんむり。夜でも 光るんですって。……あやしいわねえ。', '校章の 説明が、やっと できるわ。「ヒトデでは ありません」。']), 'happy']] })[p0()] || [['olga', rot('o1', ['門の 木箱？ ……ああ、図書室の 本。返しそびれて、もう 三十年。ほほほ。', '金の札はね、持ち主が まだ 返して もらっていない しるし。だから、うつそうとしても びくとも しないの。', 'あの 塔の つつは、なにに 使うのかしらねえ。歴代の 校長、だれも 知らないのよ。']), 'smile']],
    juju: () => [['juju', KM.lv('juju', 'H') < 2 ? 'うう……ねむ……。火……火を くれ……' : rot('j1', ['コーンは、熱くすれば するほど……いや、なんでも ない。', '冷たいのを 作りたい ときは？ ぬくもりを「とる」んだよ。氷菓子の 秘伝さ。', 'かまどの 火、ぜんぶ 持ってくなよ。昼めしが 生に なる。', 'スープを 飲んでけ。旅は 腹からだ！']), 'happy']],
    marta: () => [['marta', KM.F('lightsOut') && !KM.F('lightsBack') ? 'あかりが ないと、町が 知らない ところみたいだねえ……。' : rot('m1', ['うちの パンは、月より まるいよ！', F('twins') ? 'ふたごの 声が もどったと 思ったら、こんどは くつが 逆なのさ。' : 'ふたごが、また へんな 遊びを してねえ。声が 逆なのさ。', 'かざりの かぼちゃ、いい 口 してるだろ？ 歌わせてみたいもんだ。']), KM.F('lightsOut') && !KM.F('lightsBack') ? 'sad' : 'happy']],
    noe: () => [['noe', rot('n1', ['（まほう帳を 見れば、覚えた 言葉を いつでも 確かめられる）', '（自分にも、魔法は かけられるんだよね）', '（ほかの 場所でも、ためしてみたいな）']), 'think']]
  };
  const SKY = {
    kara: () => [['kara', 'なにを かしてくれるの？ ……なんでも、だいじに する。', 'smile']], don: () => [['don', rot('s1', ['ぼくの おもさなら、いっぱい あるよ。……だめかな。', 'カラ。空から、手を ふってね。']), 'smile']], corne: () => [['corne', rot('s2', ['わたしのを 貸しても、いいわよ。ぬくもりでも、声でも。……ちゃんと 返しなさいよね。', 'な、泣いてないわ。夜風が、目に しみただけ。']), 'shy']],
    balto: () => [['balto', '貸す、とは。……返しに くる 日を、待てるということ なのじゃな。', 'relax']], olga: () => [['olga', '「かりたら、かえす」。……こんなに やさしい 決まり だったのねえ。', 'relax']], noe: () => [['noe', '（わたしの ぬくもりでも、だれかの 声でも。……カラが 空で さみしくない ものを）', 'think']]
  };
  Y.tap = async id => {
    const d = KM.things[id]; KM.nowLook = id; let r = S().place === 'sky' && SKY[id] ? SKY[id]() : id === 'don' && lv('don', 'W') === 0 && lv('don', 'S') && !(KM.at('mud') && !F('donFree')) ? [['don', rot('df', ['うわあ。……いま、とんでる。', 'あしが、すーすー する。……いい きもち。']), 'happy']] : TAP[id] ? TAP[id]() : CHAT[id] ? CHAT[id]() : null;
    if (r) { if (r[0] === 'shard') { KM.busy = true; await shard(r[1], r[2]); KM.busy = false; KM.ui.refresh(); return; } if (r[0] === 'peek') return peek(); KM.busy = true; await KM.ui.say(r); KM.busy = false; KM.ui.refresh(); return; }
    let l = d.look; if (typeof l === 'function') l = l(); if (Array.isArray(l)) { Y.curio(l[1]); l = l[0]; } if (d.creature && KM.baseLv(id, 'S') > 0) { const vo = KM.voiceOf(id); if (vo === null) l = `${KM.nm(id)}が 口を あけた。……声が 出ない。`; else if (vo !== id) l = `${KM.nm(id)}が 鳴いた。……${KM.nm(vo)}の 声だ。`; } if (l) { if (d.creature) KM.play.cry(id); KM.ui.bubble(id, l); ST.bump(id, .4); }
  };
  const peek = async () => {
    KM.busy = true; const star = F('starUp'); KM.ui.peek(true); const t0 = ST.t; ST.over = (c, t) => { const P = KM.pen, r = 300; c.save(); c.fillStyle = 'rgba(8,5,26,.97)'; c.beginPath(); c.rect(-200, 0, 1700, 720); c.arc(640, 330, r, 0, 7, true); c.fill('evenodd'); c.beginPath(); c.arc(640, 330, r, 0, 7); c.clip(); c.fillStyle = P.rg(c, 640, 330, 20, r, '#1d2060', '#0a0b2c'); c.fillRect(300, 0, 700, 720); if (star) { const col = KM.starCol(); P.glow(c, 600, 300, 230, col, .9); P.crest(c, 600, 300, 46 + Math.sin(t * 2.4) * 4, col, '#fff', 3); P.spark(c, 600, 300, 90 + Math.sin(t * 2.4) * 10, '#fff', .8); const rr = KM.rng(9); for (let i = 0; i < 46; i++) { const x = rr.r(350, 930), y = rr.r(40, 620); P.crest(c, x, y, rr.r(5, 10), null, 'rgba(170,180,240,.5)', 1.6); } } c.restore(); P.ell(c, 640, 330, r, r, null, '#d9a441', 14); P.ell(c, 640, 330, r + 9, r + 9, null, '#5d3b30', 5); };
    await W(600); if (star) await say(['noe', '見えた……！ カラの 席だ。ちゃんと、あかりが ついてる。', 'happy'], ['kara', 'おるすばんの あかりだよ。よるに なったら、かえるからね。', 'happy'], ['n', 'そして、その まわりに。ひかりの ない、ちいさな「空席」が、かぞえきれないほど ならんでいる。'], ['noe', 'これが ぜんぶ、かえってくるのを 待ってるんだ……。', 'relax']); else await say(['noe', '……なにも ない。まっくらな 空が、まるく 見えるだけ。', 'think'], ['noe', 'でも、だれかが ここから、なにかを 見ていたんだよね。', 'smile']);
    if (star) set('peeked'); ST.over = null; KM.ui.peek(false); KM.busy = false; KM.ui.refresh();
  };

  // ================= 画面下の行動ボタン =================
  Y.action = () => {
    const pl = S().place; if (KM.busy) return null; if (KM.at('gate0') && pl === 'gate') return ['校門を くぐる', hall0]; if (KM.at('hall0') && pl === 'hall') return ['寮へ 行って ねむる', lesson];
    if (pl === 'gorge' && F('crossed') && F('doorOpen')) return ['とびらの 中へ', async () => { if (KM.at('gorge')) ph('ruin'); await go('ruin'); }]; if (pl === 'ruin' && KM.from('light')) return ['谷へ もどる', () => go('gorge')]; return null;
  };
  // ================= 町を おおう影（演出） =================
  Y.shadow = 0; const sh = { k: 0 }; KM.scenes.town.top = (c, t) => { sh.k += ((Y.shadow ? 1 : 0) - sh.k) * .03; if (sh.k > .02) { const P = KM.pen; P.at(c, 1400 - sh.k * 760, 470, 1.5, 0, () => { c.globalAlpha = Math.min(1, sh.k * 1.6); KM.chars.gui(c, { t, full: 1, lights: 18, look: -1, eat: true, L: 1 }); c.globalAlpha = 1; }); } };
  // できごとの間だけ現れる人たち
  const add = (sc, k, ids, spots) => { const w = KM.scenes[sc].who || (() => []), sn = KM.scenes[sc].spotsNow || (() => ({})); KM.scenes[sc].who = () => F(k) ? [...w(), ...ids] : w(); KM.scenes[sc].spotsNow = () => F(k) ? Object.assign({}, sn(), spots) : sn(); };
  add('tower', 'friendsHere', ['don', 'corne'], { corne: [1000, 612, .92, -1], don: [1130, 606, .92, -1] }); add('town', 'eldersHere', ['balto', 'olga'], { balto: [860, 640, .88, -1], olga: [980, 640, 1, -1], marta: null }); add('court', 'eldersHere', ['balto', 'olga'], { balto: [800, 606, .9, -1], olga: [930, 606, 1, -1], corne: [370, 616, .95], don: [230, 610, .95] });
})();
