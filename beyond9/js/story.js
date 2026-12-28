/* 物語：第一章の台本と すすみかた。
 * 進んだかどうかは「どの呪文か」ではなく「世界が どうなったか」だけで決める。 */
(function () {
  'use strict';
  const HV = window.HV, U = HV.ui, G = HV.stage, W = HV.world, X = HV.fx, Y = HV.play, ST = HV.story = {}, F = HV.F, set = HV.setF, se = n => HV.audio.se(n);
  const g = id => W.get(id), s = id => (W.get(id) || { s: {} }).s, knows = w => HV.knows(w), read = fx => HV.lang.read(fx).list;
  const alive = e => e && !e.gone;

  // ---- 台本の よみかた ----
  // 「名前:表情|せりふ」「-|地の文」「@命令 …」
  const C = {
    wait: a => HV.wait(+a[0]), se: a => se(a[0]), shake: a => { G.shake = +a[0]; }, flash: a => { G.flash = +(a[0] || .6); }, mood: a => { const e = g(a[0]); if (e) e.mood = a[1]; }, move: a => G.move(g(a[0]), +a[1], +a[2], +a[3] || 700, +a[4] || 0, 1), go: a => { G.move(g(a[0]), +a[1], +a[2], +a[3] || 700, +a[4] || 0, 1); },
    look: a => { G.look(a[0] ? +a[0] : undefined, +a[1] || 0, +a[2] || 1); }, time: a => { G.time = a[0]; }, bgm: a => HV.audio.play(a[0]), stop: () => HV.audio.stop(), log: a => U.log(a.join(' ')), st: a => { const e = g(a[0]); if (e) e.s[a[1]] = +a[2]; }, add: a => { if (!g(a[1])) W.add(HV.thing(a[0], a[1], +a[2], +a[3], { mood: a[4], temp: 1 })); }, drop: a => W.drop(a[0]), word: a => { U.talkClose(); return Y.learn(a[0]); }, give: a => { U.talkClose(); HV.give(a[0]); return HV.wait(900); }, item: a => { HV.S.items[a[0]] = (HV.S.items[a[0]] || 0) + (+a[1] || 1); se('item'); U.toast(`<b>${HV.gear.ITEMS[a[0]].name}</b> ×${+a[1] || 1} を もらった`); },
    win7: () => { G.win7 = 1; se('light'); }, exp: a => HV.gain(+a[0]), title: a => { U.talkClose(); const q = a.join(' ').split('|'); return U.title(q[0], q[1]); }, fade: a => U.fade(+a[0], +a[1] || 500, a[2]), close: () => U.talkClose(), flip: a => { const e = g(a[0]); if (e) e.flip = +a[1]; }, poke: a => { const e = g(a[0]); if (e) G.poke(e, +a[1] || 0, +a[2] || 0); }, ev: a => { const e = g(a[1]); if (e) X.ev(a[0], G.body(e)); }, say: a => { U.say(a[0], a.slice(1).join(' ')); }, set: a => set(a[0]),
  };
  const D = ST.play = async txt => { const L = []; txt.trim().split('\n').forEach(q => { q = q.trim(); if (!q) return; if (L.length && q[0] !== '@' && !q.includes('|')) L[L.length - 1] += '\n' + q; else L.push(q); }); for (const ln of L) { if (ln[0] === '@') { const a = ln.slice(1).split(' '), f = C[a.shift()]; if (!f) throw new Error('台本：' + ln); await f(a); continue; } const i = ln.indexOf('|'), h = ln.slice(0, i).split(':'), t = ln.slice(i + 1); await U.line(h[0] === '-' ? '' : h[0], h[1] || 'normal', t, { name: h[2] }); } };
  const ask = (k, m, t, o) => U.ask(k, m, t, o);
  const go = (p, o) => { U.talkClose(); return Y.enter(p, Object.assign({ noStory: 1 }, o || {})); };
  const scene = f => HV.hold(async () => { U.closeCard(); await U.show(() => typeof f === 'string' ? D(f) : f()); });
  const up = id => { const e = g(id); if (e && !e.gone) { e.s.up = Math.max(1, e.s.up); X.ev('float', G.body(e), 1); } }, down = id => { const e = g(id); if (e) e.s.up = 0; };
  const left = grp => W.ents.filter(e => e.grp === grp && Y.isFoe(e) && !e.gone).length;

  // ================= 第一章 =================
  const Z = ST.steps = [];
  const step = o => Z.push(o);

  // ---- ミルデ村 ----
  step({ id: 'v1', ph: 'village', at: 'village', dark: 1, goal: '空に うかんでいるものを しらべる（さわる）',
    hints: ['空に うかんでいるものが、三つある。わたげ、凧、シャボン玉。', 'ひとつずつ さわると、札が ひらく。三つとも、おなじ字が 書いてあるようだ。', '三つ見つけたら、札の「この字を よみとく」を おす。こたえは「うかんでいる」。'],
    coach: () => '',
    intro: async () => {
      await D(`
        -|火にも、風にも、道ばたの石ころにも、目に見えない字が 書いてある。
        -|字の名前を ひとつ言えれば、暮らしは まわる。粉ひきは「まわれ」。パン屋は「ふくらめ」。鍛冶屋は「もえろ」。\nそれぞれの家に ひとつずつ伝わる、家の言葉だ。
        -|ふたつ ならべて話せる人のことは、魔法使いと 呼ぶ。
        -|——これは、ひとつも言えなかった 少年の話。`);
      U.talkClose(); await U.fade(0, 900); await U.title('第一章', '塔は六つ、影は七つ');
      await D(`
        yorn:smile|おお、フィン。見てみい。空に、ほれ……ひらひらした……。なんじゃったかの。
        fin:smile|凧だよ、じいちゃん。
        yorn:happy|そう、凧じゃ。……去年までは、言えたんじゃがのう。
        -|じいちゃんは、この冬から 言葉をなくしはじめた。ひとつ、またひとつ。きのうは「スプーン」が なくなった。
        fin:think|（なくした言葉は、どこへ行くんだろう。落ちてるなら、ひろってくるのに）
        tilda:happy|ねえ おにいちゃん！ あのふわふわ、なんで 落ちてこないの？
        fin:normal|さあ……。あれ。なにか、書いてあるような。
        fin:think|凧にも、シャボン玉にも。……おなじ模様だ。ちょっと、よく見てみよう。`);
    },
    test: () => knows('ruf') });
  step({ id: 'v2', ph: 'village', at: 'village', goal: '樽の山に「ルフ」を かける！', hints: ['樽の山を さわって、下の「ルフ」を おして、「となえる」。', '①樽の山を さわる　②「ルフ」　③「となえる」'],
    coach: () => { const q = HV.sp; return !q.who ? '① 樽の山を さわって！' : q.who.id !== 'barrels' ? '① ちがう、樽の山だ！' : !q.fx.length ? '② 下の「ルフ」を おして！' : '③「となえる」！'; },
    intro: async () => {
      await D(`
        fin:wow|……『ルフ』。
        yorn:wow|ほう。いま、なんと 言うた？
        fin:shy|わかんない。でも、そう書いてあった気がして。……つい、声に出しちゃった。
        @se whoosh
        -|そのとき、荷車のほうで、綱の切れる音がした。
        @poke barrels 0 20
        @shake 7`);
      const b = g('barrels'); b.hang = 190; b.tilt = -.3; G.move(b, 772, 545, 420); se('crack'); g('tilda').mood = 'wow'; g('yorn').mood = 'wow'; HV.audio.play('boss'); G.look(780, 0, 1.18); await G.move(g('yorn'), 800, 585, 260, 0, 1);
      await D(`
        tilda:wow|あ……
        yorn:brave|ティルダ！！
        -|六つの樽が、ふたりの上に くずれおちる。\n……世界が、とてもゆっくりになった。
        fin:brave|（とどかない。走っても、まにあわない。……でも、声なら！）`);
    },
    dress: () => { const b = g('barrels'); if (b && !b.s.up) { b.hang = 190; b.tilt = -.3; b.x = 772; b.y = 545; G.look(780, 0, 1.18); } },
    test: () => s('barrels').up,
    near: c => c.kind === 'cast' ? ['tilda', 'wow', 'おにいちゃん、うえ！ うえ！！'] : null,
    outro: async () => {
      set('ruf0'); const b = g('barrels'); b.hang = 0; b.tilt = 0; G.look(800, 0, 1); await HV.wait(500);
      await D(`
        -|樽は、おちてこなかった。
        tilda:wow|……ういてる。`);
      U.talkClose(); HV.audio.play('heart'); se('float'); const all = W.ents.filter(e => e.id !== 'barrels'); for (const e of all) { up(e.id); await HV.wait(130); } g('fin').s.up = 1;
      await HV.wait(500); W.add(HV.thing('morten', 'morten', 1120, 560, { mood: 'happy', temp: 1 })); const m = g('morten'); m.s.up = 2; m.tilt = Math.PI; m._h = 420; await HV.wait(1300);
      await D(`
        fin:wow|え。……え、え、ええ！？ 牛まで！？
        cow:calm:牛|もぉ〜〜？
        morten:happy:さかさまの おじさん|もぐもぐ。……やあ。いま『ルフ』と言ったのは、きみかね。
        fin:shy|す、すみません！ すぐ下ろし……下ろしかたが、わかりません！
        morten:laugh:さかさまの おじさん|だろうね。わたしは『落ちろ』を知っているが、パンを食べおわるまで 待ってくれたまえ。
        morten:calm:さかさまの おじさん|……よし。『ノン・ルフ』。`);
      U.talkClose(); m.tilt = 0; W.ents.forEach(e => { e.s.up = 0; }); s('kite').up = s('fluff').up = s('bubble').up = 1; se('land'); b.x = 1330; b.y = 530; await HV.wait(900);
      await D(`
        morten:normal|失礼。ハルヴェルン魔法学院で『ウル語』を教えている、モルテンだ。ウル語というのは、世界が はじめに話していた言葉でね。
        morten:think|ふつうは、家に伝わる ひとことを、何年もかけて 言えるようになる。……きみのは、だれに教わった？
        fin:normal|だれにも。書いてあったのを、読んだだけです。
        morten:wow|…………読んだ。
        morten:happy|（パンを 落とした）
        fin:sad|でも、うちには 家の言葉が ないんです。じいちゃんが 知っていたはずだけど……わすれちゃって。
        yorn:smile|フィン。行っといで。
        fin:sad|じいちゃん。でも、ぼくが いないあいだに、また なくしたら……
        yorn:happy|なくすじゃろうな。ほっほ。じゃから、行くんじゃろ？
        fin:brave|……うん。なくした言葉、ひろってくる。ひとつずつ、ぜんぶ。
        yorn:smile|では、スプーンから 頼む。`);
      U.talkClose(); await U.fade(1, 900); HV.gain(4, 1); HV.S.bag = ['mebae', 'seifuku'];
    } });

  // ---- 学院・到着 ----
  step({ id: 'a1', ph: 'arrive', at: 'court', goal: 'ロッタのトランクを なんとかする',
    hints: ['重くて うごかない。……重くなければ？', 'トランクを さわって、「ルフ」を となえてみよう。'],
    before: () => go('court', { quick: 1, noTitle: 1 }),
    intro: async () => {
      G.look(780, -60, 1.12); await U.title('それから ひと月', 'ハルヴェルン魔法学院'); G.look();
      await D(`
        fin:wow|うわあ……。一、二、三、四、五、六。塔が、六つ！
        fin:smile|しばふの影も、一、二、三、四、五、六……
        fin:think|……七つ？
        @se slam
        @poke trunk .1 14
        lotta:pain|ふんぬぬぬぬぬ……っ！ う、ごけ……っ！
        lotta:laugh|あっ、そこの きみ！ どいて！ ……じゃなくて、手伝って！ これ、寮まで 運ばないと いけないの！
        fin:worry|ずいぶん重そうだけど……なにが 入ってるの？
        lotta:happy|ハンマー、六本！ あと 金とこ！ それと、くつした！`);
    },
    test: () => { const t = g('trunk'); return t.s.up || t.size < t.size0; },
    near: c => c.kind === 'cast' && s('lotta').up ? ['lotta', 'laugh', 'わたしじゃなくて！ トランク！ でも これ たのしい！'] : c.kind === 'cast' ? ['lotta', 'smile', 'おおっ、魔法だ！ ……トランクは、まだ 重いよ？'] : null,
    outro: async () => {
      await D(`
        lotta:wow|えっ、軽っ！？ ……あ、あれ？ 手が 離れな……`);
      U.talkClose(); const l = g('lotta'), t = g('trunk'); t.s.up = 2; l.s.up = 2; se('float'); G.move(t, 760, 560, 900); G.look(800, -90, 1.02); await HV.wait(1100);
      await D(`
        lotta:laugh|うわーーーっ！ あはははは！ 飛んでるーーー！
        fin:wow|ま、待って！ 『ルフ』しか 知らないんだ！ 下ろしかた、わからない！`);
      U.talkClose(); se('stop'); const n = g('nils'); await G.move(n, 850, 590, 260); l.s.up = 1; t.s.up = 1; await HV.wait(500);
      await D(`
        nils:calm:銀の髪の男の子|……ひも、ついてたよ。
        fin:wow|うわっ！？ い、いつから そこに！？
        nils:calm:銀の髪の男の子|さいしょから。
        lotta:wow|ぜんぜん 気づかなかった！ さっき、三回 大声で「だれかいない！？」って さけんだのに！
        nils:shy:銀の髪の男の子|三回とも、返事した。`);
      U.talkClose(); l.s.up = 0; t.s.up = 0; G.look(); se('land'); await HV.wait(500);
      await D(`
        lotta:happy|わたし、ロッタ！ 鍛冶屋の子！ 言える言葉は『イグ』！ 以上！
        nils:normal|ニルス。家の言葉は『サナ』。……母さんが、看護人だから。
        fin:shy|ぼくは フィン。家の言葉は……ないんだ。でも、さっきの『ルフ』は、書いてあったから。
        lotta:wow|書いて……？ え、もしかして きみ、あの うにょうにょした字、読めるの！？
        fin:normal|うん。……え、ふつう 読めないの？
        nils:think|……ふつうは、模様にしか 見えないよ。
        @se bell
        lotta:laugh|あっ、鐘！ 入学式だ！ 走れーーっ！
        -|走りだそうとした 三人の足もとまで、塔の影が のびていた。……七つ、のびていた。`);
    } });

  // ---- 入学式 ----
  step({ id: 'c1', ph: 'ceremony', at: 'hall', go: '地図を ひらいて「大広間」へ 行く', goal: 'ろうそくに 火をともす', hints: ['ろうそくを さわって、「イグ」。', 'ろうそく → イグ → となえる。'],
    intro: async () => {
      await D(`
        odile:calm|……二百五、二百六、二百七。よろしい。新入生は、二百七名。
        nils:calm|……ぼくのところ、とばした。
        fin:wow|え？
        odile:normal|ようこそ、ハルヴェルンへ。三百年のむかし、六人の魔法使いが この丘に集い、六つの塔を 建てた。塔は六つ。創立者は六人。よいかね、六人だ。
        lotta:sleepy|（なんで そんなに数えるんだろ……ぐう）
        odile:normal|この学院で学ぶことは、ひとつ。言葉は、口から出たら もどらない。だから、よく えらびなさい。……以上。
        morten:happy|校長の話が 三行で終わった！ すばらしい。では 新入生は、伝統の「はじめの火」を。
        morten:normal|火をあらわす言葉は『イグ』。まんなかの棒を、ぱちっと はぜさせるように。
        @word ig
        lotta:laugh|うちの言葉だ！ 見てて フィン、わたし もう ともしたよ！
        morten:smile|フィン君も、そのろうそくに。`);
    },
    test: () => s('candle').fire,
    near: c => c.kind !== 'cast' ? null : s('fin').fire ? ['morten', 'worry', '自分に ともす子は、八年ぶりだ。'] : c.R.some(r => r.tok.w === 'ig') ? ['morten', 'think', 'うむ、火は ついた。……ろうそくにも 頼むよ。'] : ['morten', 'smile', '発音は よろしい。火の言葉は『イグ』だよ。'],
    outro: async () => {
      await D(`
        -|ぽっ。\nはじめて自分で ともした火は、思っていたより ずっと小さくて、ずっと あたたかかった。
        lotta:laugh|いい火！ じゃあ お祝いに、わたしも もう一発！
        lotta:brave|『イグ』ーーーーっ！！`);
      U.talkClose(); s('odile').fire = 2; X.ev('blaze', G.body(g('odile'))); G.shake = 6; await HV.wait(700);
      await D(`
        lotta:wow|……あ。
        odile:calm|——で、あるからして。火というものは、じつに たのもしい。
        nils:worry|……校長先生、燃えてる。
        fin:wow|校長先生！ ぼうし！ ぼうしが！
        morten:worry|フィン君、水の言葉は『アク』だ。あわてなくていい。ゆっくりで……いや、急いで。
        @word ak`);
      set('hatfire');
    },
    dress: () => { } });
  step({ id: 'c2', ph: 'ceremony', at: 'hall', goal: '校長先生の ぼうしの火を 消す', hints: ['燃えているものに、水を。', '校長先生 → アク → となえる。'],
    dress: () => { const o = g('odile'); if (o && !o.s.fire && !F('hatout')) o.s.fire = 2; },
    test: () => !s('odile').fire,
    near: c => c.kind !== 'cast' ? null : c.R.some(r => r.e.id === 'odile' && r.tok.w === 'ig') ? ['odile', 'calm', '……すこし、あたたかすぎるな。'] : ['morten', 'worry', '校長だ、校長に『アク』！'],
    outro: async () => {
      set('hatout');
      await D(`
        -|じゅうううっ。
        odile:calm|（ぽた、ぽた）……みごとな『アク』だ。わたしの入学式を 思い出す。あのときは、天井が 燃えた。
        lotta:cry|ご、ごめんなさい……！
        odile:smile|火と水、どちらも 今日のうちに見られた。よい入学式だ。
        morten:normal|えー、では 点呼を。……アクセル君。リヴ君。オーケ君。ロッタ君。シグネ君。フィン君。以上、わたしの組は 全員。
        nils:calm|……あの。
        morten:wow|うわっ。おや、きみは……？
        nils:calm|ニルスです。……さっきも 言いました。
        morten:think|これは失敬。名簿には……ある。ちゃんと 書いてあるな。どうして 読みとばしたんだろう。
        lotta:angry|よし、わかった！ じゃあ わたしが呼ぶ！ ニルス！！
        nils:wow|……はい。
        lotta:laugh|もう一回！ ニルス！！
        nils:shy|……はい。
        -|ニルスは、すこしだけ 笑った。
        @exp 6`);
      down('odile'); s('odile').wet = 0;
    } });

  // ---- はじめての授業 ----
  step({ id: 'k1', ph: 'class1', at: 'class', go: '地図から「ウル語教室」へ 行く', goal: '言葉を ふたつ ならべて、なにか 起こしてみる',
    hints: ['「どうする」には、言葉を いくつも ならべられる。左から 順に 効く。', 'たとえば、石に「イグ・アク」。焼いてから、ぬらしたら？'],
    coach: () => HV.sp.who && HV.sp.fx.length === 1 ? 'もうひとつ、言葉を ならべてみよう。' : '',
    intro: `
      morten:happy|さて、魔法とはなにか。……世界に、話しかけることだ。
      morten:normal|ひとことだけなら、だれでも言える。赤ん坊の「まんま」と おなじでね。学院で学ぶのは「文」だ。
      morten:think|ロッタ君。教科書の一行目を、読んでくれるかな。
      lotta:worry|えっ。……え、えーと。えーと……。『もえろ』？
      -|くすくす、と だれかが笑った。
      nils:calm|（……「言葉は、ならべた順に 聞かれる」）
      lotta:brave|「言葉は、ならべた順に 聞かれる」！
      morten:smile|そのとおり。焼いてから ぬらすのと、ぬらしてから 焼くのでは、ちがうことが 起きる。
      morten:happy|教室のものは、なにに 話しかけてもいい。言葉を ふたつならべて、おもしろいことを 起こしてごらん。失敗は、加点だ。`,
    test: c => F('two') || (c.kind === 'cast' && read(c.sp.fx).length >= 2 && c.R.some(r => !(HV.laws.EV[r.ev] || {}).bad) && (set('two'), true)),
    near: c => c.kind === 'cast' && read(c.sp.fx).length < 2 ? ['morten', 'smile', 'よし。では、いまのを 二語に してみよう。ならべるだけだ。'] : null,
    outro: async c => {
      const ev = (c.R || []).map(r => r.ev), t = ev.includes('crack') ? '石が割れた！ 焼けた石は、急に ぬらすと 割れる。だれに習った？ ……石に 習ったのか。すばらしい。' : ev.includes('steam') ? '湯気だ！ 水に火で、湯気。これは「ゆげ」という言葉が なくても 湯気が作れる、ということだよ。' : ev.includes('skyfire') ? '空とぶ ちょうちん！ うかべて、燃やす。だれも教えていないのに、文になっている。' : ev.includes('sizzle') ? '燃やして、消す。……うむ、いちばん 安全な文だ。' : '起きた、起きた！ いまの順番を 逆にすると、どうなると思う？ あとで ためしてみたまえ。';
      await D(`
        morten:laugh|${t}
        lotta:laugh|いいなー！ つぎ、わたし！ わたしの番！
        nils:worry|……ロッタ、言える言葉、ひとつだけじゃ。
        lotta:brave|ひとつを、ならべる！ 『イグ・イグ・イグ』ーーーーっ！！`);
      U.talkClose(); G.flash = .7; G.shake = 14; se('blaze'); ['teacup', 'pot', 'broom', 'dragonbone', 'globe'].forEach(i => { const e = g(i); if (alive(e)) { e.s.wet = e.s.ice = 0; e.s.fire = 1; if (i === 'pot') e.s.fire = 2; X.ev('burn', G.body(e), 1); } }); s('lotta').fire = 1; HV.setF('sel'); U.refresh(); await HV.wait(900);
      await D(`
        lotta:wow|……三つ、ならんだ。
        morten:calm|うむ。みごとな 文だ。教室が 燃えている。`);
      set('classfire');
    } });
  step({ id: 'k2', ph: 'class1', at: 'class', goal: () => { const n = W.place === 'class' ? W.ents.filter(e => !e.gone && e.s.fire).length : 0; return '燃えているものを ぜんぶ 消す' + (n ? `（あと ${n}）` : ''); },
    hints: ['「どれを」の横の「言葉で えらぶ」を おすと、性質で えらべるようになる。', '「どれを」に イグ＝燃えているもの すべて。', '「言葉で えらぶ」→ イグ、つぎに「どうする」の箱を おして → アク。'],
    coach: () => { const q = HV.sp; if (!F('selAsk')) return ''; if (!q.who || !q.who.sel) return '「どれを」の「言葉で えらぶ」を おしてみよう。'; if (!q.who.sel.length) return '「イグ」を おすと「燃えているもの」になる。'; if (!q.fx.length) return q.focus === 'fx' ? 'さあ、どうする？' : 'つぎは「どうする」の箱を おして、言葉を。'; return ''; },
    intro: async () => {
      await D(`
        morten:normal|よい機会だ、フィン君。ひとつずつ消してもいいが……もっと いい言いかたが ある。
        morten:think|『イグ』は「燃えろ」という命令だ。だが、おなじ言葉を「どれを」のほうに置くと、「燃えているもの」という意味になる。
        morten:happy|言葉には、ふたつの顔があるんだ。きみは いま、<<もの>>ではなく <<性質>>に 話しかけられる。`.replace(/<<(.*?)>>/g, '【$1】'));
      set('selAsk');
    },
    dress: () => { if (s('lotta') && !F('lottaout')) s('lotta').fire = 1; },
    test: () => !W.ents.some(e => !e.gone && e.s.fire),
    near: c => { if (c.kind !== 'cast') return null; if (!s('lotta').fire) set('lottaout'); const n = W.ents.filter(e => !e.gone && e.s.fire).length; if (c.sp.who.sel && !c.R.some(r => r.ev === 'sizzle')) return ['morten', 'think', 'えらぶ言葉は「いま どうなっているか」だ。燃えているもの、は？']; return ['morten', 'smile', `まだ ${n}つ 燃えている。「燃えているもの すべて」に 話しかけたら、どうだろう。`]; },
    outro: async c => {
      const all = c.sp && c.sp.who.sel, wild = all && !c.sp.who.sel.length;
      await D(`
        ${wild ? 'morten:wow|（ぽた、ぽた）……「なにもかも」に かけたね。うん。火は消えた。わたしも 消えた。' : all ? 'morten:laugh|ひとことで、ぜんぶ！ いまのが【文】だよ、フィン君。きみは もう、魔法使いの しゃべりかたを している。' : 'morten:smile|一つずつ、ていねいに 消したね。それも 立派な やりかただ。まとめたいときは「言葉で えらぶ」。おぼえておくといい。'}
        lotta:shy|（ぷすぷす）……ごめんなさい。いまの、教科書に のってた？
        morten:happy|のっていないから、いいんだ。きみたち三人の じっけんは、ここに 書きためておくよ。
        morten:normal|宿題を 出そう。ものを よく見て、【知らない字】を さがすこと。おなじ字を もつものを 三つ見つけて、なにが 共通しているか 考える。
        morten:smile|意味が わかれば、その言葉は もう きみのものだ。どの教科書より、はやい。
        @exp 8`);
      W.ents.forEach(e => { if (e.d.person) e.s.wet = 0; }); set('read1');
    } });

  // ---- 実技 ----
  step({ id: 'd1', ph: 'drill', at: 'court', go: '地図から「中庭」へ。実技の授業だ', goal: 'ブリュン先生の 木人と たたかう',
    hints: ['木人は 木で できている。火が よく効く。', '「言葉で えらぶ」で まとめて ねらうと はやい。声が なくなったら「息をつく」。', 'なにもかも、には 自分たちも 入る。「草木」の字は まだ読めないから、一体ずつ「イグ」が 確実。'],
    intro: async () => {
      await D(`
        brun:smug|そこの三人。教室を 燃やしたのは、おまえたちだね。
        lotta:worry|い、一回だけです！
        brun:angry|わたしは ブリュン。実技だ。いいかい、森にも谷にも、学院の子だからって 待ってくれる魔物は いない。
        brun:normal|おさらいするよ。おまえが唱えて、仲間が動いて、それから 相手が動く。相手の頭の上に、つぎに なにをするつもりか 出ている。よく見な。
        brun:normal|唱えれば【声】が へる。一語で ひとつ。なくなったら「息をつく」。さあ、はじめ！`);
      U.talkClose(); await drill();
    },
    acts: 1, test: () => F('drill'), retry: () => drill(),
    outro: `
      brun:smug|ふん。……まあ、わるくない。
      lotta:happy|ほめられた！
      brun:normal|ほめてない。もうひとつ、だいじなことを 言うよ。
      brun:calm|魔物にはね、向かってくる【わけ】がある。腹がへった。寒い。こわい。……わけのほうを なんとかしてやれば、たたかいは 終わるんだ。
      brun:smile|たたかわずに おさめるのが、いちばん上等な 勝ちさ。
      nils:think|……報酬も、おなじ？
      brun:laugh|おまえ、いつから いた。……ああ、おなじだよ。
      brun:normal|さっそく 使いに 行っとくれ。丘の 風車小屋の インガが、カエルに こまっている。
      @exp 4
      @item pan 1` });
  const drill = async () => { const r = await HV.fight.start({ foes: ['mokujin', 'mokujin'], env: ['stone', 'puddle'], noFlee: 1, bgm: 'battle', open: '木人くんが 二体、かくかくと 前に出た。' }); if (r === 'win') set('drill'); };

  // ---- 風車の丘 ----
  step({ id: 'h1', ph: 'hill', at: 'hill', go: '地図から「風車の丘」へ', goal: () => HV.S.white.pond ? 'のこりのカエルを おちつかせる' : F('g_kaeru') ? '干あがった池を なんとかする' : '池と、おこったカエルたちを なんとかする',
    hints: ['カエルの札を ひらいてみよう。なにに こまっている？', '池は まっしろ。もとは なにで いっぱいだった？ ぬけた言葉を かけ直せば……。', '池に「アク」。カエルにも「アク」。どちらからでもいい。'],
    intro: async () => {
      G.look(1000, -20, 1.08);
      await D(`
        lotta:laugh|うわーーー、ひろーい！ ハルヴェルンが あんなに ちっちゃい！
        nils:think|……風車、止まってる。それに……
        fin:wow|……白い。`);
      G.look();
      await D(`
        inga:cry|学院の子かい！ よく来ておくれだ！ おとといの晩から、風車も 池も、こうなんだよ。
        inga:sad|まっしろで……雪とも ちがう。なんていうか、大事なものが すぽんと ぬけちまった みたいでさ。
        fin:think|（字が ない。……ものの字が、あるはずのところに、ない）
        kaeru:mad:カエルたち|けろろろろろっ！！
        inga:worry|池が 干あがってから、カエルたちが もう カンカンで。だれかれ かまわず 飛びかかるんだ！`);
    },
    test: () => { if (HV.S.white.pond && left('kaeru')) return false; return F('g_kaeru') && HV.S.white.pond; },
    between: async () => { if (HV.S.white.pond && left('kaeru')) { await scene(async () => { await D(`-|池に 水が もどった！ カエルたちは いっせいに ふりむき……`); U.talkClose(); for (const e of W.ents.filter(q => q.grp === 'kaeru' && Y.isFoe(q))) { e.s.wet = 1; G.move(e, 560 + Math.random() * 160, 600, 420, 90); await Y.calm(e); } await Y.settle('kaeru'); }); } },
    near: c => c.kind !== 'cast' ? null : F('g_kaeru') && !HV.S.white.pond ? ['nils', 'think', '……池、もとは なにが 入ってたんだっけ。'] : null,
    outro: async () => {
      await D(`
        -|水が、空の色を うつした。
        inga:happy|池が……！ ああ、池だ！ ありがとう、ありがとうねえ！
        fin:smile|よかった。じゃあ、風車も……
        inga:sad|風車はねえ……。うちの言葉で、毎朝 まわしてたんだよ。粉ひきの家の言葉。ひとことだけの。
        inga:cry|それが、出てこないんだ。口は うごくのに……のどのところに、ぽっかり穴が あいたみたいで。
        fin:wow|（じいちゃんと、おなじだ）
        @se whoosh`);
      U.talkClose(); W.add(HV.thing('shimi', 'bug', 1230, 330, { plan: null, noPick: 1, temp: 1, mood: 'calm' })); G.look(1150, -60, 1.12); se('eat'); await HV.wait(700); await G.move(g('bug'), 900, 260, 1100, 60); G.move(g('bug'), -200, 180, 1500, 80); await HV.wait(500); G.look();
      await D(`
        nils:wow|……いまの。口に、なにか くわえてた。
        fin:brave|字だ。……風車の字を、持っていった！
        lotta:angry|町のほうに 飛んでった！ おじさんの お店が ある町！ 追いかけよう！
        @item drop 1
        @exp 6`);
      set('town'); W.drop('bug');
    } });

  // ---- ソルベリの町 ----
  step({ id: 't1', ph: 'town', at: 'town', go: '地図から「ソルベリの町」へ', goal: '白くなった 鍛冶の炉を なんとかする', hints: ['炉は、もとは なんの言葉で もえていた？', '鍛冶の炉に「イグ」。'],
    intro: `
      lotta:laugh|ついたー！ おじさーん！ バルドルおじさーん！
      uncle:sad|おう……ロッタか。わりいな、いま 火が ねえんだ。
      lotta:wow|え？
      uncle:sad|じいさまの代から 三代、いちども 消えなかった炉だ。それが けさ、まっしろよ。……『もえろ』って言いてえのに、うちの言葉が、出てこねえ。
      lotta:brave|だ、だいじょうぶ！ わたしが 言える！ 『イグ』！！
      -|小さな火が ぽっとついて……白い炉の上で、すべって消えた。
      lotta:worry|なんで？ ちゃんと 言ったのに。『イグ』！ 『イグ』！
      fin:think|火をつけるんじゃない。炉から ぬけた字を、もとの場所に 呼びもどすんだ。……ここの、この まんなか。`,
    test: () => HV.S.white.forge,
    outro: async () => {
      await D(`
        -|ごうっ！！\n三代ぶんの炎が、いっぺんに 目をさました。
        uncle:laugh|うおおお！ 『イグ』だ！ 『イグ』！ 言える、言えるぞ！！
        fin:happy|（もどってきた。……もどせるんだ。なくした言葉は）
        lotta:shy|フィン、すごいね。……どこに かけたら いいか、わかるんだもん。
        -|ニルスは、ロッタが 自分の手を ぎゅっと にぎったのを、見ていた。
        uncle:happy|ぼうず、これ 持ってけ！ うちの火で きたえた 杖だ！
        @give hiuchi
        uncle:normal|銀色の虫を 見たって？ そりゃ 紙魚だ。本の字を 食う虫よ。……ふつうは、本しか 食わねえんだがなあ。
        nils:think|……本なら、図書館。
        @exp 6`);
    } });
  step({ id: 't2', ph: 'town', goal: () => { const w = near3(); return w ? '宿題：札の「この字を よみとく」を おす' : '宿題：知らない字を ひとつ よみとく'; },
    skip: () => (HV.S.reads || 0) >= 2,
    hints: () => { const q = Object.keys(HV.S.sight).filter(w => !knows(w) && Y.readable(w)).sort((a, b) => HV.S.sight[b].length - HV.S.sight[a].length)[0]; return ['札の「？」は、まだ知らない字。おなじ字を もつものを、違う種類で 三つ 見つける。', '三つとも「どうなっているか」を 考える。色や かたちではなく、三つ ぜんぶに 当てはまること。', q ? `いま いちばん 近いのは「${HV.S.sight[q].map(k => (HV.things[k] || HV.beasts[k] || {}).name).join('・')}」の字。町なら、カボチャ、井戸、ボルグ……おおきなものの字が 見つけやすい。` : '町なら、カボチャ、井戸、道具屋のボルグ。……みんな、おおきい。']; },
    intro: `
      lotta:worry|図書館の前にさ……宿題、やった？ 「知らない字を ひとつ」ってやつ。
      nils:calm|……まだ。
      fin:smile|じゃあ、町で さがしていこう。ものを さわって、札の【？】を 集めるんだ。三つ そろえば、きっと 読める。`,
    test: () => (HV.S.reads || 0) >= 2,
    outro: async () => { const w = HV.S.words[HV.S.words.length - 1]; await D(`
        fin:happy|『${HV.WORDS[w].kana}』……。読めた！
        lotta:laugh|宿題おわり！ フィンの勉強って、散歩みたいで いいなあ！
        nils:smile|……じゃあ、図書館。`); } });
  const near3 = () => Object.keys(HV.S.sight).some(w => !knows(w) && Y.readable(w) && HV.S.sight[w].length >= 3);

  // ---- 大図書館 ----
  step({ id: 'l1', ph: 'library', at: 'library', go: '地図から「大図書館」へ', goal: '',
    intro: async () => {
      await D(`
        hegel:calm|………………しーーーっ。
        lotta:wow|まだ なにも 言ってないよ！？
        hegel:calm|言うところでしたね。……ヘーゲルと申します。司書です。
        hegel:sad|おとといの夜から、本が まっしろに なってゆくのです。四十七冊。いちばん 立派な 大辞典まで。
        fin:think|ここも……。
        hegel:think|あなたが、字を読む一年生ですね。では、これを ごらんなさい。辞典から ぬけおちた、最後の一枚です。`);
      U.talkClose(); await decodeNon(); await Y.learn('non', 1); HV.S.reads = (HV.S.reads || 0) + 1;
      await D(`
        fin:wow|すぐ後ろの言葉を、ひっくりかえす……！ 『ノン・ルフ』、あの日 先生が言ったのは これだ！
        hegel:smile|さよう。『ノン』ひとつで、あなたの知る言葉は 二倍になります。
        nils:think|……『ノン・アク』で、かわく。『ノン・ルフ』で、重くなる。……『ノン・イグ』は？
        hegel:calm|よい質問です。……ところで、わたくしは 氷が ほしい。本を 冷やすのに。`);
    }, test: () => knows('non') });
  step({ id: 'l2', ph: 'library', at: 'library', goal: '氷を つくってみる', hints: ['「氷」という言葉は ない。……氷って、なにが どうなったもの？', '氷は、熱を うばわれた 水。水は、硝子の水鉢に ある。', '硝子の水鉢に「ノン・イグ」。かわいたものなら「アク・ノン・イグ」。'],
    intro: `
      hegel:think|ウル語に「氷」という言葉は ありません。むかしの人は、それを 言葉にする必要が ないと 考えたのです。……もう、あるものだけで 言えるから。`,
    test: () => W.ents.some(e => !e.gone && e.s.ice),
    near: c => { if (c.kind !== 'cast') return null; if (c.R.some(r => r.ev === 'chill')) return ['hegel', 'think', '冷えましたね。……ですが、かわいたものは 凍りません。']; if (c.R.some(r => r.ev === 'wet')) return ['hegel', 'calm', 'ぬれました。では、そこから 熱を うばうと？']; if (c.R.some(r => r.ev === 'drain')) return ['hegel', 'calm', '水が なくなりましたね。……水がないと、氷にも なりません。']; return ['nils', 'think', '……氷って、なにで できてるんだっけ。']; },
    outro: async () => {
      await D(`
        -|きいん、と すんだ音がして、水が 光るかたまりに なった。
        hegel:smile|……美しい。水から 熱をひく。正解です。
        lotta:wow|言葉が ないのに、作れちゃった！
        fin:happy|なければ、組み立てれば いいんだ。
        @se ng
        hegel:worry|………………しっ。
        nils:worry|……棚の おくで、なにか、かじってる。`);
      U.talkClose(); await libfight();
    }, acts: 1 });
  const libfight = async () => { const r = await HV.fight.start({ foes: ['hokori', 'shimi', 'hokori'], env: ['rlamp', 'bookpile', 'puddle'], noFlee: 1, open: 'ぱたぱたぱた！ 紙魚と ホコリンが とびだした！', intro: async () => { await D(`
        hegel:angry|図書館では、お静かに！！！！
        lotta:wow|いちばん うるさい！
        fin:brave|（紙魚は、よく使う言葉を 食べるらしい。言葉を かえながら……！）`); } }); if (r === 'win') set('libfight'); };
  step({ id: 'l3', ph: 'library', at: 'library', goal: '紙魚を おいはらう', test: () => F('libfight'), retry: () => libfight(), hints: ['紙魚は うかんでいる。水に ぬれると 弱い。', '食べられた言葉は、しばらくすると もどる。べつの言葉で しのごう。'],
    outro: `
      hegel:calm|たすかりました。……ですが いまのは、ほんの子ども。どこかに 大きな巣が あるはずです。
      hegel:think|紙魚が、本でなく 風車や炉の字まで 食べる。……よほど、おなかを すかせた親が いるのでしょう。
      fin:think|巣があるとしたら、どこに？
      hegel:sad|シダルの森と、石橋の谷を こえた先に、「しずかな書庫」という 廃墟が あります。三百年前に 閉ざされた。
      hegel:calm|なんの本が あったのか、わたくしにも わかりません。目録の そのページだけ……はじめから、白いのです。
      nils:worry|……はじめから。
      hegel:normal|まずは、のこった本の 手当てを。温室の モグ翁に、シダの汁を 分けてもらってきて くれますか。紙魚よけに なるのです。
      @exp 6` });
  // ノンの 絵とき
  const decodeNon = () => new Promise(done => {
    const fig = (k, st, cap) => `<figure><canvas width="260" height="216" data-k="${k}" data-s='${JSON.stringify(st)}'></canvas>${cap}</figure>`, svg = HV.pen.svg; let miss = 0;
    const o = U.modal(`<h2>大辞典の 最後の一枚<small>左がわの字は、なにを している？</small></h2><div class="pairs"><div class="read3">${fig('barrel', { up: 1 }, `<span class="gx">${svg('ruf', '#58b7a5')}</span>`)}${fig('barrel', { heavy: 1 }, `<span class="gx">${svg('non', '#5a5570')}${svg('ruf', '#58b7a5')}</span>`)}</div><div class="read3">${fig('fern', { wet: 1 }, `<span class="gx">${svg('ak', '#4a90d6')}</span>`)}${fig('fern', { burnt: 0, dry: 1 }, `<span class="gx">${svg('non', '#5a5570')}${svg('ak', '#4a90d6')}</span>`)}</div></div><div class="opts">${['もっと 強くする', '後ろの言葉を 裏がえす', 'むかしの、という意味'].map((t, i) => `<button type="button" class="btn" data-i="${i}">${t}</button>`).join('')}</div><p class="hintx" style="text-align:center;min-height:1.6em"></p>`, 'wide', '', () => done());
    o.querySelector('.x').remove(); o.onclick = null;
    o.querySelectorAll('canvas').forEach(cv => { const st = JSON.parse(cv.dataset.s), k = cv.dataset.k, c = cv.getContext('2d'), P = HV.pen, H = 176; P.rr(c, 10, H, 240, 26, 10, 'rgba(120,90,140,.16)'); c.save(); c.translate(130, st.up ? H - 66 : H + 8); if (st.heavy) c.scale(1.12, .8); if (st.dry) { c.globalAlpha = .75; } const kk = k === 'fern' ? 1.15 : 1.35; c.scale(kk, kk); const e = HV.laws.make(HV.thing(k, k, 0, 0), k); Object.keys(st).forEach(q => { if (q in e.s) e.s[q] = st[q]; }); HV.propArt[k](c, { t: 1, s: e.s, d: e.d, size: 1, seed: 1, pale: 0 }); c.restore(); if (st.up) { [-1, 1].forEach(q => P.p(c, `M${130 + q * 62} ${H - 30}q6-14 0-28t0-22`, null, '#58b7a5', 4)); } if (st.heavy) [-1, 1].forEach(q => P.p(c, `M${130 + q * 70} ${H - 70}v34m-9-10l9 11l9-11`, null, '#5a5570', 5)); if (st.wet) for (let i = 0; i < 7; i++) P.p(c, `M${40 + i * 30} ${40 + (i * 37) % 60}q-7 12 0 14q7-2 0-14Z`, '#6ab4e8', 1, 1.6); if (st.dry) { P.star(c, 214, 40, 26, '#f4b04a'); for (let i = 0; i < 4; i++) P.p(c, `M${40 + i * 50} ${H + 6}l12 8l-5 9`, null, '#a07a4a', 3); } });
    const end = () => { o.classList.remove('on'); o.hidden = true; o.innerHTML = ''; done(); }; o.querySelectorAll('[data-i]').forEach(b => { b.onclick = e => { e.stopPropagation(); if (+b.dataset.i === 1) { se('ok'); end(); } else { se('ng'); b.disabled = true; miss++; o.querySelector('.hintx').textContent = miss > 1 ? 'うかぶ → おもい。ぬれる → かわく。……反対だ。' : '……ちがう。二つの絵を、よく見くらべて。'; } }; }); if (HV.auto) setTimeout(end, 0);
  });

  // ---- 大温室 ----
  const wetp = () => ['sunflower', 'tulip', 'fern'].filter(i => s(i).wet || s(i).ice).length;
  step({ id: 'g1', ph: 'greenhouse', at: 'greenhouse', go: '地図から「大温室」へ', goal: () => `かわいた草木だけに 水をやる（${W.place === 'greenhouse' ? wetp() : 0}／3）` + (s('sack').wet ? '　種のふくろは かわかす' : ''),
    hints: ['水がいるのは、ヒマワリ、チューリップ、シダの鉢。一本ずつ「アク」でも いい。', '「どれを」に ふたつ以上 ならべると、「草木で、かわいているもの」のように しぼりこめる。', '言葉で えらぶ → シル・ノン・アク（草木で、かわいているもの）。どうする → アク。ふくろを ぬらしたら「ノン・アク」。'],
    intro: async () => {
      await D(`
        mogo:smile|ほっほ、来たか 学院の子。シダの汁じゃな。やるとも、やるとも。……ただし、その前に。
        mogo:pain|きのう 腰をやってのう。水やりが まだなんじゃ。かわりに 頼めんか。
        lotta:laugh|まかせて！ ぜんぶに ざばーっと！
        mogo:angry|こりゃ！ ぜんぶは いかん！ 【草木で、かわいとるものだけ】じゃ。
        mogo:normal|サボテンは 腹の中に水を ためとる。種のふくろは、ぬらすと 芽が出てしまう。来年の ぶんじゃぞ。`);
      if (!knows('sil')) await D(`
        mogo:smile|草木の字は『シル』。わしの家の言葉じゃ。ほれ、言うてみい。
        @word sil`); else await D(`
        mogo:happy|ほう、『シル』を もう 読んだか。わしの家の言葉じゃよ。`);
      await D(`
        fin:think|草木で、かわいているもの……。「どれを」に、言葉を ならべれば いいんだ。`);
    },
    test: () => wetp() === 3 && !s('sack').wet,
    near: c => { if (c.kind !== 'cast') return null; if (s('sack').wet) return ['mogo', 'angry', 'ふくろが ぬれとる！ かわかしてくれい！ 『ノン』じゃ、『ノン・アク』！']; if (c.R.some(r => r.e.id === 'cactus' && r.ev === 'splash')) return ['mogo', 'worry', 'サボテンは もう 腹いっぱいじゃ。「かわいているもの」も つけたして みい。']; if (c.sp.who.sel && !c.R.some(r => r.tok.w === 'ak' && !r.tok.neg)) return ['mogo', 'think', 'えらびかたは ええ。水の言葉を「どうする」にな。']; return wetp() ? ['mogo', 'smile', `ええぞ、あと ${3 - wetp()}本じゃ。`] : null; },
    outro: async c => {
      const once = c.sp && c.sp.who.sel && c.R.filter(r => ['sunflower', 'tulip', 'fern'].includes(r.e.id) && ['sprout', 'drink'].includes(r.ev)).length === 3 && !c.R.some(r => r.e.id === 'cactus' || r.e.id === 'sack' || r.e.d.person);
      if (once) { HV.gain(6, 1); set('once'); }
      await D(`
        ${once ? 'mogo:wow|ひ、ひと声で……三本 ぴったり……！ わしなら 朝から 昼まで かかるぞ！' : 'mogo:happy|おお、つやつやじゃ。ええ仕事じゃ。'}
        mogo:smile|シダの汁じゃ、持っていけ。……む？
        @shake 5
        @se boing
        -|ずぼっ。ずぼずぼずぼっ。畑のほうで、なにかが つぎつぎに ぬける音がした。
        mogo:wow|いかん、カブっこどもが 水のにおいで 起きよった！ 六つも！`);
      U.talkClose(); await kabu();
    }, acts: 1 });
  const kabu = async () => { const r = await HV.fight.start({ foes: ['kabu', 'kabu', 'kabu', 'kabu', 'kabu', 'kabu'], env: ['puddle', 'bush'], noFlee: 1, open: 'カブっこが 六つ！ ちょこちょこ 走ってくる！', intro: async () => { await D(`
        lotta:wow|多い！ 多いよ！？
        nils:think|……みんな、草木だね。
        fin:brave|（「草木」って言えば、まとめて 話しかけられる！）`); } }); if (r === 'win') set('kabu'); };
  step({ id: 'g2', ph: 'greenhouse', at: 'greenhouse', goal: 'カブっこたちを なんとかする', test: () => F('kabu'), retry: () => kabu(), hints: ['「どれを」を「草木」にすると、六つ まとめて ねらえる。', 'カブっこの わけは「深く うまりたい」。重くしてやると……「ノン・ルフ」。'],
    outro: `
      mogo:laugh|はっはっは、にぎやかな 夕方じゃった。
      mogo:think|……しかし、わしの 大カブさまは 白いまんまじゃ。あんなに 大きかったのに。……なんという言葉じゃったか、あの、大きい……大き……
      fin:think|（モグ翁も……。白いものが、ふえてる）
      nils:calm|……もう 暗い。談話室に もどろう。
      @exp 8` });

  // ---- 談話室の夜 ----
  step({ id: 'n1', ph: 'lounge', at: 'lounge', go: '地図から「談話室」へ', goal: 'ロッタの手を なおす', hints: ['ロッタを さわって、「サナ」。', 'ロッタ → サナ → となえる。'],
    dress: () => { if (!F('handok')) { s('lotta').hurt = 1; g('lotta').mood = 'sad'; } },
    intro: async () => {
      await D(`
        -|夜の談話室には、暖炉の音だけが していた。
        lotta:smile|はー、つかれた！ ココア三つ！ ……っつ。
        nils:worry|……ロッタ。手、見せて。
        lotta:worry|な、なんでもない！ ハンマーの まめ！
        nils:calm|……ハンマーなら、手のひら。そこは、ペンだこ。……つぶれてる。
        -|ロッタは、しばらく だまっていた。それから、机の下から 紙のたばを 出した。おなじ字が、何百も 書いてあった。
        lotta:sad|……わたしね。字が、読めないの。
        lotta:sad|じっと見てると、字が 泳ぐの。ぐにゃって。となりの字と くっついて、逃げちゃう。みんなは、止まって見えるんでしょ？
        lotta:cry|だから、ぜんぶ 耳でおぼえてる。先生の話も、教科書も、いちど聞いたら ぜったい わすれないように。……でも、読めって言われたら、おわり。
        fin:sad|（だから、一行目のとき……）
        nils:calm|……ぼくの、家の言葉。うちの母さんが、毎晩 言ってた。……フィンも、言えるようになって。
        @word sana`);
    },
    test: () => !s('lotta').hurt,
    near: c => c.kind === 'cast' ? ['nils', 'calm', '……ロッタの手に、『サナ』。'] : null,
    outro: async () => {
      set('handok');
      await D(`
        lotta:wow|……あ。いたく、ない。
        lotta:shy|へへ。……読めない魔法使いなんて、へんだよね。
        fin:brave|へんじゃない。ロッタは いちど聞いたら わすれないんだろ。それ、すごいことだよ。ぼくは、書いてないと おぼえられない。
        lotta:smile|……そっか。じゃあ、フィンが 目で、わたしが 耳だ。
        nils:calm|……ぼくは？
        lotta:laugh|うわっ、いたの！？ って、うそうそ！ ニルスは、手！ ひもを つかむ手！
        nils:smile|……うん。
        nils:think|……ぼくのも、言っていい？
        nils:calm|うちの母さんは、毎朝、ぼくの お弁当に 名札をつける。『ニルス』って。……ぼくが まちがえないように、じゃない。
        nils:sad|母さんが、わすれないように。
        -|ぱちっ、と 薪が はぜた。
        nils:calm|……生まれたときから、そうなんだ。みんな、ぼくのことを わすれる。母さんは、毎朝 思い出してくれる。
        lotta:cry|…………。
        lotta:angry|じゃあ わたしが、毎朝 さけぶ！ 寮じゅうに 聞こえるように！ ニルスーーーー！！ って！
        nils:shy|……それは、ちょっと、はずかしい。
        fin:smile|ぼくのは、もう 知ってるよね。……じいちゃんの言葉を、ひろいに来たんだ。
        -|三人は、すこしのあいだ なにも言わずに ココアを 飲んだ。\n……三人の 肩のあたりに、いつのまにか、おなじ字が うかんでいた。`);
      ['fin', 'lotta', 'nils'].forEach((i, k) => { g(i).s.pal = 1; X.add('glyph', g(i).x, G.head(g(i)).y - 26, { w: 'ami', r: 56, col: '#e88b3e', life: 3.4, vy: -8 }); X.burst('spark', g(i).x, G.body(g(i)).cy, 10, { col: ['#ffcf8a', '#fff'], v: 140, r: 10 }); });
    } });
  step({ id: 'n2', ph: 'lounge', at: 'lounge', goal: '三人に うかんだ字を よみとく', hints: ['フィン、ロッタ、ニルスを さわって、札を見る。', '三人とも、もっているもの。こたえは「なかまである」。'],
    dress: () => { ['fin', 'lotta', 'nils'].forEach(i => { if (g(i)) g(i).s.pal = 1; }); }, test: () => knows('ami'),
    outro: async () => {
      set('ami');
      await D(`
        fin:shy|『アミ』……。なかま、だって。
        lotta:laugh|あははっ、書いてあるんだ！ そういうの！
        nils:shy|……ぼくにも？ ……ちゃんと？
        fin:smile|うん。はっきり 書いてある。`);
      U.talkClose(); HV.audio.stop(); await U.fade(1, 900); await HV.wait(500); se('vanish'); await HV.wait(700); const f = g('fireplace'), m = g('musicbox'); if (!HV.S.white.fireplace) { f.lost = ['ig']; f.s.fire = 0; } if (!HV.S.white.musicbox) { m.lost = ['vel']; m.s.move = 0; } s('lcan').fire = 0; G.amb = '#4a4c86'; await U.fade(0, 900); HV.audio.play('ruin');
      await D(`
        lotta:sleepy|んー……さむ。火、消えた……？
        fin:wow|……ちがう。白い。暖炉が、白い！
        pupilA:cry:リヴの声|だれか！ 部屋の あれが つかないの！ あの……夜に、つける……なんだっけ、なんだっけ！？
        pupilB:worry:オーケの声|おれの名前……あれ？ えっと、待って……
        @se bell
        odile:worry|——全員、中庭へ。いそぎなさい。`);
    } });

  // ---- 夜明け前 ----
  step({ id: 'p1', ph: 'depart', at: 'court', goal: 'なにかを「ヴェル」で 飛ばして、的の木箱に ぶつける', go: '地図から「中庭」へ',
    before: () => go('court', { noTitle: 1 }),
    hints: ['まず 飛ばすもの（石など）を さわって「ヴェル」。それから 行き先に、的の木箱を さわる。', '石 → ヴェル → （どこへ）的の木箱 → となえる。', '人を 飛ばしても、いちおう 当たる。'],
    coach: () => { const q = HV.sp; return q.who && q.fx.includes('vel') && !q.to ? '行き先の「的の木箱」を さわろう。' : ''; },
    intro: async () => {
      HV.audio.play('ruin');
      await D(`
        -|夜明け前の中庭に、先生たちが 輪になって 立っていた。だれもが、小さな声で、とぎれずに 言葉を となえている。
        morten:worry|『イグ』、『アク』、『テラ』……。フィン君、来たか。言葉はね、【口に出しているあいだは、食べられない】。
        odile:worry|だから、教師 全員で 学院の言葉を 言いつづける。止まれば、この学院は 夜明けまでに まっしろだ。……だれも、ここを 動けぬ。
        lotta:worry|じゃあ、だれが 巣を……
        morten:sad|…………。
        fin:think|（紙魚は、よく使われる言葉から 食べる。先生たちの言葉は、何十年も 使われてきた、いちばん おいしい言葉だ）
        fin:brave|……ぼくたちなら。おぼえて ひと月の言葉なんて、きっと まずいです。
        morten:wow|フィン君。
        fin:brave|それに、ぼくは 読めます。白くなったものに、もとは なんて書いてあったか。……ぼくが、行きます。
        lotta:brave|「ぼくたち」でしょ！
        nils:calm|……ぼくなら、見つからないし。
        odile:sad|…………三人。……一、二、三。かならず、三人で 帰りなさい。わたしは、数えて 待っている。
        brun:brave|おいで。ひとつだけ、教えてやる時間が ある。
        brun:normal|『ヴェル』。飛んでゆけ、だ。「どれを」「どうする」だけじゃ 足りない。【どこへ】も いる。行き先を、指でさしな。
        @word vel
        @give kazakiri
        brun:normal|あの木箱に、なにか ぶつけてみな。`);
    },
    test: c => F('crash') || (c.kind === 'cast' && c.R.some(r => r.ev === 'crash' && r.to && r.to.id === 'mark') && (set('crash'), true)) || (c.kind === 'cast' && Math.abs((g('mark') || { x: 1330 }).x - 1330) > 60 && (set('crash'), true)),
    near: c => c.kind !== 'cast' ? null : c.R.some(r => r.ev === 'stuck') ? ['brun', 'normal', '重すぎるね。軽くするか、小さくするか、ほかのものに するか。'] : c.R.some(r => r.ev === 'crash') ? ['brun', 'smug', '威勢はいい。的は、右はしの木箱だよ。'] : ['brun', 'normal', '『ヴェル』だ。飛ばすものと、行き先。'],
    outro: async c => {
      const r = (c.R || []).find(q => q.ev === 'crash'), p = r && r.e.d.person;
      await D(`
        ${p ? (r.e.id === 'fin' ? 'brun:laugh|自分を 飛ばすとはね！ ……わたしの若いころと おなじだ。' : 'brun:laugh|人を 飛ばすとはね！ ……まあ、当たったから よし。') : 'brun:smile|よし。火をつけて 飛ばせば 火の玉、凍らせて 飛ばせば つぶて。あとは 自分で 考えな。'}
        axel:shy:アクセル|……おい。平民。
        fin:wow|アクセル。`);
      if (!g('axel')) { W.add(HV.thing('axel', 'axel', 1500, 570, { mood: 'shy', temp: 1, flip: 1 })); } U.talkClose(); await G.move(g('axel'), 720, 610, 900, 0, 1); set('vel');
      await D(`
        axel:pout|これを 持っていけ。めくらまし粉。……ぼくの家の 秘伝だぞ。
        axel:shy|かんちがいするな。ぼくが 勝つ前に いなくなられたら、こまるだけだ。
        @item kona 2
        morten:smile|パンも 持っていきなさい。……ああ、また 半分 食べてしまった。すまない。
        @item pan 2`);
      U.talkClose(); G.time = 'day'; HV.audio.play('field'); await D(`
        -|東の空が、金色に ほどけていく。\n門が ひらいて、朝の道が 見えた。\n三人は ならんで、くつひもを きつく 結びなおした。……いよいよ、出発だ。
        @exp 10`);
    } });

  // ---- シダルの森 ----
  step({ id: 'f1', ph: 'forest', at: 'forest', go: '地図から「シダルの森」へ', goal: '道をふさぐ ネムレズダケを なんとかする', hints: ['札の「わけ」を 読んでみよう。眠れないのは、なぜ？', '自分の体が 光っていて、まぶしいのだ。光を 消すか、なにかで おおうか、いっそ 眠らせきるか。', '光の字（ルミ）を 知っていれば「ノン・ルミ」。知らなければ「シル」を 二回で、葉のかげに なる。たたかって 通っても いい（草木なので 火が効く）。'],
    intro: `
      lotta:wow|わあ……。朝なのに、夜みたい。
      nils:calm|……きのこが、光ってる。
      fin:think|（あれも、火じゃない 光だ。……字が ある）
      dake:mad:ネムレズダケ|……ねむい……ねむれない……ねむい……ねむれない……
      lotta:worry|すっごい きげん 悪そう！`,
    test: () => F('g_dake'),
    outro: `
      nils:smile|……これで、通れるね。
      lotta:laugh|と、思ったら！
      fin:worry|……いばらの壁だ。道が、まるごと ふさがってる。
      lotta:happy|燃やす？
      nils:think|……燃やすしか、ないわけじゃ ないと思う。
      @exp 4` });
  const way = e => { if (!e || e.gone) return 'gone'; const q = e.s; if (q.hid) return 'hid'; if (q.burnt && !q.fire && ((HV.S.hist[0] || {}).fx || []).includes('sil')) return 'dry'; if (q.fire || q.burnt) return 'burn'; if (q.up) return 'up'; if (e.size <= 1) return 'small'; if (Math.abs(e.x - e.d.x) > 120) return 'fly'; if (q.hurt) return 'brk'; if (q.soft) return 'soft'; if (q.born) return 'born'; return W.place === 'forest' && ['fin', 'lotta', 'nils'].every(i => s(i).up) ? 'we' : ''; };
  step({ id: 'f2', ph: 'forest', at: 'forest', goal: 'いばらの壁を こえる（やりかたは 自由）', hints: ['いばらは 草木。でも 燃やすだけが 道じゃない。', '小さくする、うかべる、飛ばす、やわらかくする、枯らす、こわす……。自分たちが うかんで こえても いい。', 'いちばん 早いのは「イグ」。いばらを いためないなら「ルフ」や「ノン・グラン」二回。'],
    test: () => way(g('hedge')),
    near: c => { if (c.kind !== 'cast') return null; const e = g('hedge'); if (e.s.stone) return ['lotta', 'worry', 'もっと かたくなっちゃった！']; if (e.size > e.size0) return ['lotta', 'wow', 'もっと りっぱに なっちゃった！']; if (e.size < e.size0) return ['nils', 'think', '……もうすこし 小さければ、またげる。']; if (e.s.ice) return ['lotta', 'happy', '凍った！ これ、わったら 気もちよさそう！']; return ['fin', 'think', '（……とげは、そのままだ。通れるように するには）']; },
    outro: async () => {
      const k = way(g('hedge')), t = { gone: '-|いばらは、もう どこにも ない。', hid: '-|すがたを 消した いばらの上を、三人は そろそろと 歩いた。「……ちくちくは、するね」と ニルスが 言った。', burn: '-|いばらは ぱちぱちと 燃えおちて、黒い道が できた。……すこしだけ、焦げた においが 目に しみた。', dry: '-|いばらは、みるみる 茶色に かれて、かさかさと くずれた。三人は、落ち葉をふむような 音をたてて 進んだ。', up: '-|いばらの壁は、根っこを ぶらさげて 空にうかんだ。三人は その下を くぐった。巣の中の小鳥が、上から ふしぎそうに 見おろしていた。', small: '-|いばらは 膝より低くなった。またぐとき、豆つぶほどの 小鳥の巣が 見えた。……ぶじだ。', fly: '-|いばらの壁は、ものすごい いきおいで どいた。「……道って、あけるものなんだね」と ロッタが 言った。', brk: '-|いばらは ばらばらに くずれた。三人は 枝を よけて 進んだ。', soft: '-|ふにゃふにゃになった いばらは、カーテンみたいに めくれた。とげは くすぐったいだけだった。', born: '-|目をひらいた いばらは、三人を見て、ぽりぽりと 頭（？）をかき、道のわきへ よけてくれた。', we: '-|三人は ふわりと うかんで、いばらの 上を こえた。下では、いばらの花が 白く さいていた。……上からしか 見えない花だった。' }[k];
      await D(t); if (['up', 'small', 'we', 'soft', 'born', 'hid', 'fly'].includes(k)) { set('hedgekind'); await D(`
        nils:smile|……巣、こわれなくて よかった。
        @exp 6`); }
      set('hedge'); await D(`
        fin:smile|見て。むこう、谷だ。`);
    } });

  // ---- 石橋の谷 ----
  step({ id: 'r1', ph: 'gorge', at: 'gorge', go: '地図から「石橋の谷」へ', goal: '谷の魔物たちを なんとかする', hints: ['ヒノコトカゲは 寒がり。イワモグラは 肩こり。わけに 合わせると、たたかわずに すむ。', 'トカゲの火を 大きくするには「イグ」。モグラの岩を かるくするには「ルフ」。', 'たたかうなら：トカゲは 水に弱い。モグラの よろいは「ノン・テラ」で やわらかくなる。'],
    intro: `
      lotta:wow|たっかーーーい！ 下、見て！ ……やっぱり見ないで！
      nils:think|……橋が、落ちてる。柱に、名前が 彫ってあったみたい。けずられてるけど。
      hino:mad:ヒノコトカゲ|しゃーーっ！ がたがたがた……
      fin:think|おこってる、というより……ふるえてる？`,
    test: () => F('g_hino'),
    outro: `
      lotta:smile|ふう！ さて、のこるは 川！
      fin:think|橋は まんなかが ない。流れは 速い。……さあ、どうやって 渡ろう。
      nils:calm|……水の字と、うごく字。川にも、ふたつ 書いてある。
      @exp 4` });
  const cross = () => { const r = g('river'), b = g('bridge'), sl = g('slab'); if (!r) return ''; if (r.s.ice) return 'ice'; if (!r.s.wet) return 'dry'; if (r.s.stone) return 'stone'; if (!r.s.move) return 'still'; if (b.s.vine || b.s.plant) return 'vine'; if (b.size > b.size0) return 'bridge'; if (sl.size >= 4) return 'slab'; if (sl.s.up) return 'hop'; if (W.ents.some(e => e.d.size >= 1 && !e.d.person && !e.d.fixed && e.id !== 'slab' && e.size >= 2 && e.x > 720 && e.x < 1110 && !e.gone && !Y.isFoe(e))) return 'rock'; if (['fin', 'lotta', 'nils'].every(i => s(i).up)) return 'we'; return ''; };
  step({ id: 'r2', ph: 'gorge', at: 'gorge', goal: '川の むこう岸へ 渡る（やりかたは 自由）', hints: ['川には「水」と「うごく」の字がある。橋にも、石にも、字がある。', '凍らせる。流れを止める。橋に つるを はわせる。まんなかの石を 大きくする。岩を 飛ばす。三人とも うかぶ……。', '谷川に「ノン・イグ」で、氷の道が できる。'],
    test: () => cross(),
    near: c => { if (c.kind !== 'cast') return null; const sl = g('slab'); if (sl.size > sl.size0) return ['lotta', 'happy', '大きくなった！ もうちょっとで 足がとどく！']; const n = ['fin', 'lotta', 'nils'].filter(i => s(i).up).length; if (n) return ['nils', 'think', `……うかんでるのは ${n}人。三人とも なら、渡れるかも。`]; if (c.R.some(r => r.ev === 'stuck')) return ['lotta', 'worry', '重すぎて 飛ばないや。']; return ['fin', 'think', '（……まだ 渡れない。流れか、足場か、ぼくたちか。どれを 変えよう）']; },
    outro: async () => {
      const t = { ice: 'きいいん、と谷じゅうに 音がひびいて、川は まっすぐな 氷の道に なった。', dry: '川の水が、ごぼごぼと 消えた。三人は、ぴちぴち はねる 魚を 水たまりへ もどしながら 渡った。', stone: '川は、波のかたちの まま 石になった。波のてっぺんを、とんとんと 渡った。', still: 'ぴたり、と 流れが 止まった。鏡みたいな水の底に、飛び石が ならんでいた。', vine: '橋から橋へ、つるが のびて からみあい、緑の つり橋に なった。', bridge: 'ぐぐぐっ、と 橋が 大きくなり、まんなかで がちんと であった。三百年ぶりの 握手だった。', slab: '橋のかけらは、川いっぱいに 大きくなった。もう 橋そのものだ。', hop: '平たい石が、水の上に ふわりと うかんだ。三人は 順ばんに とびのって、とびおりた。', rock: 'どっぱーん！ 川のまんなかに、みごとな 足場が できた。', we: '三人は 手をつないで、ふわふわと 谷を こえた。真下を、川が ごうごう 流れていった。' }[cross()];
      await D('-|' + t + '\n@exp 6'); set('crossed'); await go('gorge', { noTitle: 1 });
      await D(`
        lotta:laugh|わたれたーーーっ！
        @se thunder
        @flash .8
        @shake 8
        nils:worry|……雷。空は、晴れてるのに。
        shika:mad:カミナリジカ|——————ッ！！
        fin:wow|あの角……雷を、つかまえてるんだ！`);
    } });
  step({ id: 'r3', ph: 'gorge', at: 'gorge', goal: 'カミナリジカを なんとかする', hints: ['よく見ると、足を けがしている。なおしてやりたいが、雷が 言葉を はじく。', 'ぬれた体に 自分の雷が まわると、雷は 空っぽになる。先に ぬらしておくと……。', '「アク」で ぬらす → 角の雷が 消えたら「サナ」。もしくは、眠らせたり 凍らせたりして 落雷を ふせぎながら たたかう。'],
    intro: async () => { await Y.battle('shika'); }, acts: 1, test: () => F('g_shika'),
    outro: async () => {
      const kind = HV.S.beasts.shika && HV.S.beasts.shika.c; const e = g('shika') || W.add(HV.thing('shika', 'shika', 1400, 540, { plan: null, temp: 1, mood: 'calm' })); e.gone = null; e.fade = undefined; e.calmed = 1; e.mood = 'calm'; e.s.shock = 0; HV.audio.play('heart');
      await D(kind ? `
        -|シカは、なおった足で そっと 地面を ふんだ。……一歩。もう一歩。
        shika:calm:カミナリジカ|…………。
        -|大きな鼻が、フィンの ひたいに ふれた。角の先で、火花が 字のかたちに ならんでいく。
        @word tor
        -|ことり。と 音がして、片ほうの 角が 落ちた。あげる、と 言うように。
        @give inazuma` : `
        -|シカは ひざをついて、あらい息を していた。足に、古い とげが ささっている。
        nils:sad|……けが、してたんだ。ずっと。
        -|ニルスが とげを ぬき、『サナ』と つぶやいた。シカは じっと ニルスを 見て……フィンの前に、折れた角を 押しやった。火花が、字のかたちに ならんでいく。
        @word tor
        @give inazuma`);
      await D(`
        lotta:wow|『トール』……雷だ！ かっこいい！！ あたしの『イグ』と 交換しない！？
        fin:smile|言葉は、交換しなくても ふえるよ。
        nils:think|……あの とげ、紙だった。……紙魚の巣から、来たんだ。`); U.talkClose(); se('whoosh'); G.move(e, 1800, 500, 1000, 60, 1); await HV.wait(700); W.drop('shika');
    } });

  // ---- しずかな書庫 ----
  const lit = () => W.ents.filter(e => !e.gone && (e.s.fire || e.s.light)).length;
  step({ id: 'i1', ph: 'ruin1', at: 'ruin1', go: '地図から「しずかな書庫」へ', goal: () => `あたりを 明るくする（灯り ${Math.min(2, W.place === 'ruin1' ? lit() : 0)}／2）`, hints: ['壁に 松明が 四本。', '松明に「イグ」。「ルミ」を 知っていれば、なんでも 灯りに できる。', '松明 → イグ を、二本ぶん。'],
    intro: `
      -|書庫の中は、音がしなかった。足音さえ、すいこまれていく。
      lotta:worry|……くらい。ねえ、ふたりとも、いる？
      nils:calm|いる。
      lotta:shy|よかった。……もっかい 言って。
      nils:calm|いる。……ここ、なんだか、知ってる気が する。来たこと、ないのに。
      fin:think|まずは 明かりだ。`,
    test: () => lit() >= 2,
    outro: async () => {
      set('ruinlit'); await D(`
        -|炎が ゆれて、書庫が すがたを あらわした。棚という棚に、本。その背表紙が、ぜんぶ、けずりとられている。
        fin:wow|本の名前が……ひとつも、ない。
        lotta:worry|紙魚が 食べたの？
        fin:think|ちがう。これ、刃物の あとだ。……【だれかが、けずったんだ】。
        @se smash
        @shake 6`);
      HV.places.ruin1.ents().filter(d => d && d.grp === 'yoroi').forEach(d => { if (!g(d.id)) W.add(d); });
      await D(`
        yoroi:mad:さまようよろい|……ま……も……れ…………
        nils:worry|……中、からっぽだ。`);
    } });
  step({ id: 'i2', ph: 'ruin1', at: 'ruin1', goal: 'さまようよろいを なんとかする', hints: () => ['よろいは「まもれ」という命令を、三百年 わすれられずにいる。休むことさえ できれば……。', knows('som') ? '休ませる言葉なら、もう知っている。「ソム」で 眠らせよう。' : knows('vita') ? '「ノン・ヴィタ」で、いのちを しずめることも できる。' : '眠らせる言葉は、まだ 読めていない。眠っているものたちが もつ字だ。……知らないままでも、たたかって 止められる。', 'たたかうなら、金ものに「トール」。ぬらしてから だと、まわりの紙魚にも つたわる。'], test: () => F('g_yoroi'),
    outro: `
      -|かしゃん。よろいの中から、小さな札が ころがり出た。\n『ここに ねむるものを、だれも 思い出さぬように』
      fin:think|思い出さぬように……？
      lotta:worry|ねえ、この扉……いびき かいてる。
      @exp 4` });
  const dway = () => { const e = g('door'); if (!e || e.gone) return 'gone'; const q = e.s; return q.hurt ? 'brk' : q.hid ? 'hid' : !q.stone ? 'soft' : !q.sleep ? 'wake' : q.born ? 'born' : ''; };
  step({ id: 'i3', ph: 'ruin1', at: 'ruin1', goal: '眠っている扉を あける（やりかたは 自由）', hints: ['石の扉で、眠っている。……ふたつの字が 書いてある。', '起こす、やわらかくする、こわす、焼いて ひびを入れる……。', '「ノン・ソム」か「ノン・テラ」。どちらも 知らなければ「ノン・サナ」か、「イグ・アク」。'],
    test: () => dway(),
    near: c => c.kind !== 'cast' ? null : c.R.some(r => r.e.id === 'door' && r.ev === 'hotstone') ? ['lotta', 'happy', 'あちち！ 扉が まっか！ これ、急に 冷やしたら……？'] : c.R.some(r => r.e.id === 'door') ? ['nils', 'think', '……むにゃ、って 言った。まだ 寝てる。'] : null,
    outro: async () => {
      const k = dway(); g('door').s.sleep = 0; g('door').open = 1; se('slam');
      await D({ wake: `
        door:calm:眠る扉|…………ふぁ。……なんだ、もう 三百年 たったのか。
        fin:wow|と、扉が しゃべった！
        door:calm:眠る扉|客は ひさしぶりだ。……はて、なんの部屋だったかな。「わすれろ」と言われたことだけは、よく おぼえておる。`, soft: `
        -|石の扉は、おもちのように たれさがった。三人は、それを めくって くぐった。
        door:calm:眠る扉|……むにゃ……くすぐったい……`, brk: `
        -|どんっ！ 扉は まっぷたつに われた。
        door:sad:眠る扉|……いた……。……ああ、しかし、よく 寝た……`, hid: `
        -|扉は すうっと 見えなくなった。……いびきだけが、のこっている。`, gone: `-|扉は、もう ない。`, born: `
        -|扉は ぱちりと 目をひらき、てれくさそうに 自分で あいた。` }[k]);
      set('doorOpen'); await D(`
        nils:calm|……この先だ。
        lotta:brave|準備、いい？ 声のドロップ、持った？ ハンカチ、持った？
        fin:smile|……うん。行こう。
        @exp 6`);
    } });

  // ---- 名のない間 ----
  step({ id: 'b1', ph: 'ruin2', at: 'ruin2', go: '準備ができたら、地図から「名のない間」へ', goal: '大紙魚リブラを とめる', hints: ['リブラは、最後に聞いた言葉を 食べて、その言葉のとおりに なる。さいごの一語を えらべば、なにを食べさせるか きめられる。', '「グラン」で終われば 大きく、「ソム」で終われば 眠る。……いちばん 食べさせてあげたい言葉は、なんだろう？', '三人の肩にも 書いてある言葉。「アミ」で 呪文を 終えて、リブラの「言葉を食べる」番を 待つ。力くらべなら、うかべて落とす「ルフ・ルフ・ノン・ルフ」も。'],
    intro: async () => {
      G.look(1080, 0, 1.1);
      await D(`
        -|そこは、空っぽの部屋だった。\nまんなかに、紙でできた 大きな竜が いた。……いや、竜じゃない。何万まいもの 紙魚が、何百年もかけて、ひとつに なったもの。
        libra:mad:大紙魚リブラ|………………モット。
        libra:mad:大紙魚リブラ|モット。モット、コトバヲ。……オナカガ、スイタ。
        fin:wow|（おなかの奥で、なにか 光ってる。……字だ。あんな字、見たことない）
        nils:pain|……っ。
        lotta:worry|ニルス？ どうしたの、顔、まっさお！
        nils:worry|……わからない。あの字を 見たら、胸が。
        libra:mad:大紙魚リブラ|コトバ、コトバ、コトバ！！`);
      G.look(); U.talkClose(); await Y.battle('libra');
    }, acts: 1, test: () => F('g_libra'), outro: async () => { } });
  step({ id: 'b2', ph: 'ruin2', at: 'ruin2', before: () => go('ruin2', { noTitle: 1, bgm: 'heart' }), goal: 'リブラに、やさしい言葉を かける', bgm: 'heart',
    hints: ['苦しそうだ。いま、フィンが 言ってあげられる言葉は？', '「サナ」、「アミ」、「ソム」。どれでも。'],
    intro: `
      -|リブラは、とぐろを ほどいて、床に 頭をのせた。
      libra:sad:大紙魚リブラ|……タベテモ、タベテモ。……オナカガ、スク。
      nils:sad|……泣いてる。
      lotta:sad|ねえ フィン。この子、わるい子じゃ ないよ。`,
    test: c => F('kind') || (c.kind === 'cast' && c.R.some(r => r.e.id === 'libra' && ['heal', 'refresh', 'warm', 'pal', 'sleep', 'dreamfloat', 'mend', 'deeper', 'notyet'].includes(r.ev) && ['sana', 'ami', 'som'].includes(r.tok.w) && !r.tok.neg) && (set('kind'), HV.S.f.kindw = c.R.find(r => r.e.id === 'libra' && ['sana', 'ami', 'som'].includes(r.tok.w)).tok.w, g('libra').mended = 1, true)),
    near: c => c.kind !== 'cast' ? null : c.R.some(r => r.e.id === 'libra') ? ['lotta', 'worry', 'ふるえてる……。もっと、やさしい言葉。フィンなら 知ってるよ。'] : null,
    outro: async () => {
      const w = HV.S.f.kindw || 'sana';
      await D(`
        -|${{ sana: '『サナ』。紙のからだの 破れ目が、ひとつずつ、そっと とじていく。', ami: '『アミ』。……長いしっぽが、ぴたりと 止まった。', som: '『ソム』。三百年 ねむらなかった目が、ゆっくりと 細くなった。' }[w]}
        libra:calm:大紙魚リブラ|…………アア。……ソノ、コトバ。……オナカガ、アタタカイ。
        libra:calm:大紙魚リブラ|……タベテ、イタ。タノマレタ、カラ。
        fin:wow|頼まれた？ だれに？
        libra:sad:大紙魚リブラ|……ロクニン。「コノ字ヲ、ソトニ 出スナ」ト。……タベテモ、タベテモ、キエナイ字。クルシクテ、ホカノ コトバヲ、タクサン……。
        fin:think|（六人……。学院を つくった、六人の創立者？）
        libra:calm:大紙魚リブラ|……カエス。ゼンブ、カエス。`);
      U.talkClose(); HV.audio.play('feast'); const L = g('libra'); se('regain'); G.flash = .8; const ks = HV.WORD_ORDER.slice(0, 13); L.act = 1; G.look(860, -40, 1.04);
      for (let i = 0; i < 168; i++) { // はじめは ぽつぽつ、やがて 部屋いっぱいに
        const far = Math.min(1, i / 60); X.add('home', L.x - 60 + (Math.random() - .5) * (120 + far * 1300), 480 + Math.random() * 150 - far * 30, { w: ks[i % 13], r: 26 + Math.random() * 46, col: HV.WORDS[ks[i % 13]].hue, vx: (Math.random() - .5) * 130, vy: -40 - Math.random() * 110, life: 2.5 + Math.random() });
        if (i % 24 === 0) { se('find'); G.flash = Math.max(G.flash || 0, .22); } if (i % 6 === 0) await HV.wait(i < 36 ? 190 : 110);
      } await HV.wait(1500); G.look(); L.act = 0;
      await D(`
        -|何千という字が、窓から、天井から、夜空へ 飛びたっていった。丘へ。町へ。学院へ。それぞれの、帰るところへ。
        lotta:laugh|きれーーーい！！
        fin:brave|（じいちゃんの言葉！ 「スプーン」も、うちの 家の言葉も、このなかに……！）
        -|フィンは、最後の一文字が 見えなくなるまで さがした。\n……家の言葉らしい字だけは、どこにも なかった。
        fin:sad|…………。
        libra:sad:大紙魚リブラ|……ソノ、イエノ コトバ。ワタシ、タベテ、イナイ。
        fin:wow|え……？
        libra:calm:大紙魚リブラ|ドコカ、ベツノ ところニ、イル。……ナクナッタンジャ、ナイ。
        nils:calm|……フィン。最後に、ひとつだけ のこってる。
        -|リブラの前に、灰色の字が ひとつ うかんでいた。フィンにも、読めない。……ただ、ひどく さびしい かたちだった。
        nils:sad|（……ぼくの、札の字と、おなじだ）
        lotta:smile|……帰ろ。校長先生が、数えて 待ってる。
        @exp 30`);
      set('libraDone');
    } });

  // ---- 祝宴 ----
  step({ id: 'e1', ph: 'feast', at: 'hall', before: async () => { await U.fade(1, 900); await go('hall', { quick: 1, noTitle: 1 }); }, goal: '', bgm: 'feast',
    intro: async () => {
      await D(`
        odile:calm|……一、二、三。
        odile:smile|三人だ。……よろしい。じつに、よろしい。
        morten:cry|フィン君！ ロッタ君！ ……ニルス君！ パンが 一斤 焼けるあいだ、ずっと 泣いていたよ、わたしは！
        nils:wow|……いま、名前。
        morten:happy|呼んだとも。わすれるものか。
        brun:smile|三人とも、反省文は なしだ。……よくやった。
        odile:normal|新入生の数を、訂正する。二百七名では なく、二百八名。……どうやら、ひとり、数えおとしていた。
        nils:shy|…………はい。
        morten:normal|それから、ロッタ君。先生たちは きみに あやまらなければ。教科書を 読ませる前に、聞くべきだった。
        morten:smile|きみは、一年生の講義を ぜんぶ 暗誦できるそうだね。来週から、朗読の時間は きみに 頼みたい。……読むのではなく、語る係だ。
        lotta:cry|え……え、ええ！？ わたしが！？
        lotta:laugh|やったーーーー！！ ニルスーーーー！！ フィーーーン！！
        hegel:calm|……しーっ。……いえ、今夜は、けっこうです。
        mogo:laugh|さあ食え食え！ 大カブの スープじゃ！
        -|その夜、フィンに 一通の手紙が とどいた。`);
      U.talkClose(); await letter();
      await D(`
        fin:cry|…………っ。
        lotta:worry|フィン？ ……わるい知らせ？
        fin:laugh|ううん。……ううん！
        -|小さな包みには、糸を編んだ ひもが 三本。へたっぴで、色も ばらばらで、三本 そろっていた。
        @give ring
        @exp 10`);
    }, test: () => true });
  const letter = () => new Promise(r => { se('page'); const o = U.modal(`<div class="letter"><p>おにいちゃんへ</p><p>げんきですか。わたしは げんきです。うしも げんきです。もう とびません。</p><p>きのうの よる、おじいちゃんが きゅうに「スプーン」って いいました。<br>みんなで はくしゅ しました。</p><p>それから、「フィンは げんきか」って いいました。<br>「フィン」って いったよ。</p><p>おじいちゃんが ないてたのは ないしょです。</p><p>おともだちが ふたり できたと かいてあったので、三つ あみました。</p><p style="text-align:right">ティルダ</p></div><div class="opts"><button type="button" class="btn gold" data-x>てがみを とじる</button></div>`, '', '', () => r()); if (HV.auto) setTimeout(() => o.close && o.close(), 0); });
  step({ id: 'e2', ph: 'feast', at: 'hall', goal: '校長先生に、塔のことを 聞いてみる', bgm: 'feast', mark: ['odile'], hints: ['ごちそうの あいまに、みんなと 話してみよう。', '「！」のついた 校長先生に 話しかける。'], stay: () => 'せっかくの お祝いだ。もうすこし、ここに いよう。',
    test: () => F('asked6'),
    talk: { odile: async () => {
      await D(`
        fin:normal|校長先生。……塔って、七つ ありませんでしたか。
        -|にぎやかな広間の、そこだけ、音が 消えたような気がした。
        odile:calm|…………この学院に、塔は 六つだ。
        fin:think|でも、影は——
        odile:worry|六つだとも。数えてごらん。塔を。……けっして、【影を 数えては いけない】。
        odile:smile|さあ、スープが 冷める。
        fin:think|（紙魚に「この字を 外に出すな」と頼んだのは、六人。……六人が、かくしたかったものって、なんだろう）`); set('asked6'); } } });
  // ---- 夕暮れ ----
  step({ id: 's1', ph: 'dusk', at: null, before: async () => { await U.fade(1, 900); await go('court', { quick: 1, noTitle: 1 }); }, goal: () => `かすれた字を よみとく（${Math.min(3, (HV.S.sight.nil || []).length)}／3）`,
    where: () => { const q = HV.S.sight.nil || []; return q.includes('hooks') || q.length >= 3 ? 'court' : q.includes('nils') && q.includes('shadow7') ? 'hall' : 'court'; },
    hints: ['夕暮れの いまなら、かすれた字が 読める。ひとつめは、ニルスの札。', 'ふたつめは、中庭にのびた 七つめの影。塔の影は みんな、根もとに 塔がある。……ひとつだけ、ない。みっつめは、大広間の……旗が ならんだ壁。', '中庭で「ニルス」と「七つめの影」（噴水の すぐ手前、道の上に のびた影）を さわる。地図で 大広間へ行き、壁の旗のあいだの「鉤」を さわる。'],
    intro: `
      -|次の日の、夕方。
      nils:calm|……フィン。ちょっと、いい？
      nils:calm|ぼくの札、見て。……きみは やさしいから、だまってたけど。前から、かすれて 読めない字が あるよね。
      fin:worry|……うん。
      nils:sad|リブラの おなかに いたのと、おなじ字だ。
      lotta:brave|三つ そろえば、フィンは 読めるんでしょ。じゃあ、のこり ふたつ。さがそうよ。
      nils:calm|……ひとつは、たぶん、あれだ。
      -|ニルスの指の先。中庭の道の上に、塔の影が のびていた。\n……けれど、その影の 根もとには、塔が なかった。`,
    test: () => knows('nil'),
    near: c => c.kind === 'seen' && (HV.S.sight.nil || []).includes('shadow7') && !(HV.S.sight.nil || []).includes('hooks') && !F('sayhook') ? (set('sayhook'), ['lotta', 'think', '旗が 六まいで、鉤が 七つ……。大広間の壁、へんじゃなかった？']) : null,
    outro: async () => { set('nil');
      await D(`
        fin:calm|……『ニル』。
        fin:sad|「かくれている」。……「わすれられている」。
        nils:calm|…………そっか。
        nils:smile|……へんなの。すこし、ほっとした。ぼくが 影がうすいんじゃ なくて……書いてあったんだ。
        lotta:cry|笑うとこじゃ ないよ！
        fin:brave|ニルス。……『ノン』がある。
        nils:wow|……！
        fin:brave|「かくれている」なら、裏がえせる。……まずは、あれだ。`); } });
  step({ id: 's2', ph: 'dusk', at: 'court', go: '「中庭」へ もどる', goal: '七つめの影に、言葉を かける', hints: ['「かくれている」を、裏がえす。', '七つめの影に「ノン・ニル」。'],
    dress: () => { const e = g('shadow7'); if (e && !F('tower7')) e.s.hid = 1; }, test: () => { const e = g('shadow7'); return e && !e.s.hid; },
    near: c => c.kind === 'cast' ? ['nils', 'calm', '……裏がえすんだ。ぼくの字を。'] : null,
    outro: async () => {
      HV.audio.stop(); set('tower7'); G.look(800, -120, 1.06); await HV.wait(600); se('bell'); await HV.wait(900); se('bell'); await HV.wait(800); HV.audio.play('dusk'); se('regain'); const t0 = performance.now(); await new Promise(r => { const f = () => { const k = Math.min(1, (performance.now() - t0) * HV.speed / 3600); G.tower7 = k; G.shake = (1 - k) * 3; if (k < 1) setTimeout(f, 30); else r(); }; f(); }); G.flash = .5; for (let i = 0; i < 5; i++) { se('bell'); await HV.wait(420); }
      await D(`
        -|塔が、あった。
        -|あらわれたのでは なかった。ずっと、そこに あったのだ。三百年のあいだ、だれも 見なかっただけで。
        lotta:wow|……一、二、三、四、五、六……
        fin:calm|……七。
        nils:pain|…………。
        fin:worry|ニルス？
        nils:calm|……ぼく、あの塔を 知ってる。……あの、いちばん上の 窓も。
        @look 780 -200 1.4
        -|その窓に。
        @win7
        -|ぽっ、と。灯りが ひとつ、ともった。
        lotta:worry|……ねえ。だれか、いるよ。`);
      U.talkClose(); G.look(); await HV.wait(500); W.add(HV.thing('odile', 'odile', 1420, 540, { mood: 'worry', temp: 1 }));
      await D(`
        -|渡り廊下の かげで、校長が、六本の指を 折ったまま 立っていた。
        odile:sad|…………数えて、しまったのか。`);
      U.talkClose(); await HV.wait(500); await U.fade(1, 1600); await credits(); HV.gain(20, 1);
    } });
  const credits = async () => { HV.audio.play('title'); const S = HV.S, el = HV.el('div', 'credit', `<p style="font-size:1.5em;font-weight:800">第一章　塔は六つ、影は七つ　― おわり ―</p><p>おぼえた言葉　${S.words.length}　　となえた回数　${S.casts}<br>じっけん記録　${Object.keys(S.rec).length}／${HV.laws.REC.length}　　もどした言葉　${Object.keys(S.white).length}<br>おだやかに おさめた　${S.calms}　　たたかって きりぬけた　${S.wins}</p><p style="opacity:.85">世界には まだ、白いものと、影だけのものが のこっている。<br>——物語は、このまま つづけて あるける。</p>`); el.style.cssText = 'position:absolute;inset:0;z-index:55;display:flex;flex-direction:column;justify-content:center;pointer-events:auto;cursor:pointer'; HV.$('#app').appendChild(el); await new Promise(r => { el.onclick = r; if (HV.auto) setTimeout(r, 50); else setTimeout(r, 16000); }); el.remove(); };
  step({ id: 'z1', ph: 'free', at: 'court', before: () => go('court', { quick: 1, noTitle: 1 }), goal: '',
    intro: `
      -|それから、数日。
      morten:smile|リブラが 返した言葉は、まだ あちこちで 迷子に なっている。ひとつずつ、もとのものに 呼びもどして やってくれるかね。きみの 目で。
      lotta:laugh|じゃあ、だいさんぽだ！
      nils:smile|……影だけの ものも、見えるようになったね。たぶん、ぼくたちだけに。
      fin:smile|村にも、一度 帰ろうかな。……スプーンを、聞きに。`, test: () => true });
  step({ id: 'zz', ph: 'free', at: null, goal: () => HV.sides.freeGoal(), hints: () => HV.sides.freeHints(), test: () => false });

  // ================= すすめる しくみ =================
  const cur = () => Z.find(q => q.id === HV.S.step) || Z[0], idx = () => Z.indexOf(cur());
  ST.dark = p => { const st = cur(); return !!st.dark && st.at === p && !F('in_' + st.id); }; // 暗いまま はじまる語りか
  ST.cur = cur; const val = (v, ...a) => typeof v === 'function' ? v(...a) : v;
  let running = 0;
  const run = async c => {
    if (running) return; running = 1; c = c || { kind: 'enter' }; Y.tidy();
    try {
      for (; ;) {
        const st = cur(), S = HV.S; if (!st) break; S.phase = st.ph;
        if (st.skip && !F('in_' + st.id) && st.skip()) { await next(st); c = { kind: 'enter' }; continue; }
        if (st.before && !F('be_' + st.id)) { set('be_' + st.id); await scene(() => st.before()); }
        if (st.at && W.place !== st.at) break;
        if (!F('in_' + st.id)) { set('in_' + st.id); if (st.dress) st.dress(); Y.hud(); if (st.intro) { await scene(st.intro); HV.save(); } Y.undo.length = 0; ST.dress(); Y.hud(); U.refresh(); }
        else if (st.retry && c.kind === 'enter' && !(st.test && st.test(c))) await HV.hold(() => st.retry());
        if (st.between) await st.between();
        if (!st.test || !st.test(c)) { if (st.near && c.kind !== 'enter' && !st._quiet) { const n = st.near(c); if (n) { const e = g(n[0]); if (e) { e.temp = n[1]; e.tempT = G.t + 2.6; const d = c.kind === 'cast' ? 700 : 200; setTimeout(() => { if (!HV.busy() || HV.auto) U.say(e, n[2], 3600); }, d / HV.speed); } } } break; }
        if (st.outro) await scene(() => typeof st.outro === 'string' ? D(st.outro) : st.outro(c));
        await next(st); c = { kind: 'enter' };
      }
    } finally { running = 0; Y.hud(); U.refresh(); }
  };
  const next = async st => { const i = Z.indexOf(st), n = Z[i + 1]; if (!n) return; HV.S.step = n.id; HV.S.phase = n.ph; set('ok_' + st.id); Y.undo.length = 0; HV.save(); Y.hud(); if (n.ph !== st.ph) { se('quest'); U.badge('map', 1); } ST.dress(); };
  ST.check = (kind, R, sp, T) => run({ kind, R: R || [], sp, T });
  ST.enter = async () => { U.badge('map', 0); await run({ kind: 'enter', R: [] }); };
  ST.seen = () => { const st = cur(); if (st.near && st.id === 's1') run({ kind: 'seen', R: [] }); };
  ST.goal = () => { const st = cur(); if (!HV.S.step) return ''; if (st.at && W.place && W.place !== st.at) return st.go || `地図から「${HV.scenes[st.at].name.split('・').pop()}」へ`; return val(st.goal) || ''; };
  ST.where = () => { const st = cur(); return st.where ? st.where() : st.at; }; ST.key = () => cur().id;
  ST.hints = () => { const st = cur(); if (st.at && W.place !== st.at) return [`右上の「地図」を ひらいて、★のついた 場所を おす。`]; return val(st.hints) || ['まずは、あたりを よく見てみよう。']; };
  ST.stay = k => { const st = cur(); return st.stay && W.place === st.at ? st.stay(k) : ''; };
  ST.bgm = () => { const st = cur(); return st.bgm && (!st.at || st.at === W.place) ? st.bgm : W.place === 'court' && G.time === 'dusk' && HV.ph('dusk') ? 'dusk' : ''; };
  ST.coach = () => { const st = cur(); return !W.fighting && st.coach && (!st.at || st.at === W.place) && F('in_' + st.id) ? st.coach() : ''; };
  ST.dress = () => { const st = cur(); if (st.dress && F('in_' + st.id) && (!st.at || st.at === W.place)) st.dress(); W.ents.forEach(e => { e.mark = undefined; }); (st.mark || []).forEach(i => { const e = g(i); if (e && (!st.at || st.at === W.place)) e.mark = '!'; }); HV.sides.marks(); };

  // ---- 戦いの しつらえ ----
  ST.fightCfg = grp => ({
    kaeru: { env: ['stone', 'bush'] }, usagi: { env: ['stone', 'bush'] }, usagi2: { env: ['rock', 'puddle'] }, dake: { env: ['log', 'rock'] }, hino: { env: ['rock', 'puddle', 'stone'] },
    shika: { env: ['puddle', 'rock', 'stone'], bgm: 'duel', open: 'カミナリジカが 立ちはだかった！', lose: '角に 雷が あつまった次の番に、全員へ 落雷がくる。その前に ぬらす、眠らせる、凍らせる……。石の よろい（自分に テラ）でも 痛みは へる。', intro: async () => { if (!F('shikaTalk')) { set('shikaTalk'); await D(`
        nils:think|……足、ひきずってる。
        lotta:wow|あの角、光ってるよ！ つぎ、くるよ！
        fin:think|（雷は、水が 大すき。……もし、シカの体が ぬれていたら？）`); } } },
    yoroi: { env: ['candle', 'stone', 'bookpile'], bgm: 'duel' }, kage: { env: ['rock', 'log', 'mushroom'], bgm: 'duel' }, libra: libra(),
  }[grp] || { env: ['stone'] });
  function libra() {
    return { env: ['bookpile', 'stone', 'candle', 'puddle'], bgm: 'boss', noReward: 1, after: 'heart', open: '大紙魚リブラが、言葉を さがしている……。', lose: 'リブラは 最後に聞いた言葉を 食べて、そのとおりになる。「ソム」や「グラン」、「トール」……食べさせる言葉は、こちらが えらべる。',
      intro: async () => { if (!F('libTalk')) { set('libTalk'); await D(`
        nils:think|……【最後に 聞いた言葉】を、食べる気だ。
        fin:think|（最後の一語……。それなら、なにを 食べさせるかは、ぼくが えらべる）`); } },
      onTurn: async b => {
        const u = HV.battle.foes(b)[0]; if (!u || u.m.phase2 || u.m.fed || (u.hp > u.max * .55 && !u.m.tasted)) { if (u && u.m.phase2 && !u.m.fed) { b.p2 = (b.p2 || 0) + 1; if (b.p2 === 3) { U.say('nils', '……からっぽの 口に、どんな言葉を あげたら いいんだろう。', 4200); await HV.wait(500); } else if (b.p2 === 6) { U.say('lotta', '『アミ』！ 『アミ』の ときだけ、ちがう顔 してたよ！', 4600); await HV.wait(500); } } return; } u.m.phase2 = 1; const all = HV.WORD_ORDER.filter(w => HV.knows(w) && w !== 'sana' && w !== 'ami').concat(['sana', 'ami'].filter(w => HV.knows(w))); u.m.n = 0; HV.audio.stop(); G.shake = 16; se('eat'); u.act = 1;
        await D(`
          ${u.m.tasted ? 'libra:sad:大紙魚リブラ|……イマノ、ナニ？ ……アタタカイ。……モット。モット！' : 'libra:pain:大紙魚リブラ|タリナイ……タリナイ……！'}
          libra:mad:大紙魚リブラ|ゼンブ。……ゼンブ、チョウダイ！！`);
        U.talkClose(); HV.S.words.forEach((w, i) => { b.eaten[w] = 9; X.add('glyph', 460 + i * 40, 700, { w, r: 44, col: '#e2574c', vx: 420, vy: -260, life: 1 }); }); se('vanish'); U.refresh(); await HV.wait(1300); u.act = 0;
        await D(`
          -|手もとの字が、ぜんぶ 消えた。
          fin:wow|……よめない。なにも、書いてない。……ひとつも、言葉が
          lotta:brave|フィン！！
          lotta:brave|字が なくても！ 言葉は、なくならないよ！！`);
        HV.audio.play('duel'); await D(`
          lotta:brave|わたし、ぜんぶ おぼえてる！ フィンが 言ったの、ぜんぶ 聞いてた！
          lotta:brave|${all.slice(0, -2).map(w => HV.WORDS[w].kana + '！').join(' ')}
          lotta:cry|${all.slice(-2).map(w => HV.WORDS[w].kana + '！').join(' ')} ……くりかえして、フィン！ わたしの あとに！！
          fin:brave|……『ルフ』！ 『イグ』！ 『アク』！
          nils:brave|……『サナ』。……『アミ』！
          fin:think|${u.m.tasted ? '（……さっき、ひとつだけ、かみくだかずに 首を かしげた言葉が あった。……どれだったっけ）' : '（あの子が ほんとうに ほしいのは……どの言葉だろう）'}`);
        U.talkClose(); b.eaten = {}; b.gold = HV.S.words.slice(); b.voice = b.maxVoice; HV.battle.party(b).forEach(e => { e.hp = Math.min(e.max, e.hp + Math.round(e.max * .4)); X.ev('heal', G.body(e), 1); }); se('learn'); G.flash = .6; HV.battle.plan(b); U.refresh(); U.toast('<b>声の言葉</b><br>もう、字が なくても となえられる！', 'gold', 4200); await HV.wait(600);
      },
      after1: async b => { const u = b.ents.find(e => e.kind === 'libra'); if (u.m.fed) { u.mood = 'calm'; HV.S.f.libraWay = 'ami'; await HV.wait(500); await D(`
          lotta:wow|『アミ』を、食べた……。
          libra:sad:大紙魚リブラ|…………コレハ。……コレハ、ナアニ？
          fin:smile|「なかま」だよ。`); U.talkClose(); G.move; return 'win'; } if (u.hp <= 1) { u.mood = 'daze'; HV.S.f.libraWay = HV.S.f.libraWay || 'ko'; await HV.wait(700); return 'win'; } return null; } };
  }

  // ================= 話しかける =================
  const TALK = {
    fin: () => ['fin:think|（……自分と 話しても しかたないか）'],
    lotta: () => HV.at('free') ? ['lotta:laugh|朗読係、二回目やったよ！ みんな、しーんとして 聞いてた！ ……寝てたのは オーケだけ！', 'lotta:think|「イグ」しか言えないの、もう はずかしくないんだ。だって わたし、ぜんぶ 知ってるもん。', 'lotta:happy|ねえ、いろんなものに「ルフ」したら、いくつまで 浮くかな？'] : HV.at('depart') ? ['lotta:brave|こわいけど、こわいって言うと もっとこわいから、おなかすいたって 言うことにした。……おなかすいた！', 'lotta:smile|字は フィン。耳は わたし。手は ニルス。……さいきょうじゃない？'] : HV.at('lounge') ? ['lotta:shy|……読めないこと、言っちゃった。へへ。すっきりした。', 'lotta:smile|ニルスの名前、あしたの朝 さけぶからね！'] : ['lotta:laugh|ハンマーは、うらぎらない！', 'lotta:smile|モルテン先生の声って、おぼえやすいんだ。一回聞いたら ぜったい わすれないの、わたし。', 'lotta:happy|わたしに かけても いいよ！ なんでも！ 火でも！'],
    nils: () => HV.at('free') ? ['nils:smile|……けさ、母さんから 手紙が来た。名札のことは、なにも 書いてなかった。……書くのを、わすれたんだって。わすれなかったから。', 'nils:calm|あの塔の窓、夜になると まだ ともるんだ。……よばれてる 気がする。', 'nils:think|……ぼくの『ニル』、裏がえしたら どうなるのかな。……まだ、いいや。もうすこし、このままで。'] : HV.at('dusk') ? ['nils:calm|……ぼくの札、読んで。'] : HV.at('depart') ? ['nils:calm|……敵にも、わすれられるんだ。便利だよ。……ちょっとだけ、さびしいけど。', 'nils:smile|毎朝 さけばれるの、思ったより……わるくない。'] : ['nils:calm|……うん。さっきから いるよ。', 'nils:think|……札に、読めない字？ ……ふうん。', 'nils:smile|……話しかけられるの、きょう 二回目だ。わるくない日。'],
    morten: () => HV.ph('feast') ? ['morten:happy|食べているかね！ パンは 飲みものだよ。', 'morten:think|リブラに「頼んだ」のが 六人……。ふむ。この学院で 六人といえば……いや、まさかな。'] : HV.at('free') ? ['morten:smile|塔が ひとつ ふえた朝、校長は なにも 言わなかった。……ただ、数えるのを やめたんだ。', 'morten:happy|じっけん記録は どこまで うまったかな。「言葉がない」ものほど、組み立てがいが ある。'] : ['morten:happy|もぐもぐ……質問かね？', 'morten:think|「なぜ効かないか」を 考えるのは、「どうすれば効くか」を 考えるのと おなじことだよ。', 'morten:smile|「どれを」に なにも 言わなければ、「なにもかも」だ。……先生にも かかるからね。先に 言っておくよ。'],
    brun: () => ['brun:normal|相手の 頭の上を見な。つぎに なにを するか、書いてある。', 'brun:smug|声が切れたら「息をつく」。身がまえるから、痛みも 半分だ。', 'brun:calm|まわりの石や 水たまりも、おまえの 味方だよ。飛ばしな。焼きな。凍らせな。'],
    odile: () => HV.at('free') ? ['odile:sad|……わたしの 祖父の、そのまた祖父から 言いつけられていた。「塔は六つと、毎日 数えよ」と。……なぜかは、だれも 知らんのだ。', 'odile:calm|……もう、数えるのは やめた。……かわりに、こんどは おぼえておくことにするよ。'] : HV.ph('feast') ? ['odile:smile|スープは、おかわりが ある。六杯までにしなさい。'] : ['odile:calm|一、二、三、四、五、六。よろしい。', 'odile:normal|廊下を 走るときは、曲がり角を 数えなさい。'],
    hegel: () => HV.at('free') ? ['hegel:wow|目録の 白いページに……線が 一本、出てきたのです。まだ、読めませんが。', 'hegel:calm|……しーっ。本が、すこしずつ 目をさましています。'] : HV.at('greenhouse') ? ['hegel:calm|大辞典は 白いままです。……ひとつだけ、ぬけた言葉が あるはずなのですが。', 'hegel:think|くさりで しばられた あの本ですか。わたくしの 前任の、その前任のころから 眠っています。……起こしても、責任は もちませんよ。'] : ['hegel:calm|………………しーっ。'],
    mogo: () => HV.S.white.bigkabu ? ['mogo:laugh|大カブさまが もどって、毎晩 スープじゃ！ ……食うとらん、食うとらん。葉っぱだけじゃ。'] : ['mogo:sad|大カブさまはな、見上げるほど……ほれ、なんというか……「大き」……うう、出てこん。', 'mogo:smile|一本の世話は 手で。畑の世話は 言葉で。じゃ。'],
    axel: () => ['axel:smug|ふん。前髪に 注目したまえ。'],
    pupilA: () => ['pupilA:happy|さっきの火、見た？ 校長先生、まばたきも しなかった！'], pupilB: () => HV.at('free') ? ['pupilB:sleepy|自分の名前、わすれかけてさ……。もう、うでに書いて 寝てる。オーケ。'] : ['pupilB:sleepy|……ふぁ。おれの家の言葉？ 『ソム』。……言うと、自分が 寝ちゃうんだ。'], pupilC: () => ['pupilC:smug|あの石の獅子、三百年 あのままなんですって。……ときどき 寝息が 聞こえるって うわさよ。', 'pupilC:smile|ケープの すそは、二センチ 短くするのが 今年ふうよ。'],
    yorn: () => HV.at('free') ? [`yorn:happy|おお、フィン！ ……ほれ、これ。スプーン。スプーンじゃ。ほっほっほ！`, `yorn:smile|まだ、うちの家の言葉は 出てこんのう。……さがしとるのか。そうか。急がんでええ。わしは、待つのは 得意じゃ。`] : ['yorn:smile|きょうは ええ天気じゃ。……これは、言える。'],
    tilda: () => HV.at('free') ? ['tilda:happy|おにいちゃん、「ルフ」して！ 「ルフ」！ 村じゅう、また やって！', 'tilda:laugh|ひも、ちゃんと つけてる？ みせて！ ……よし！'] : ['tilda:happy|おにいちゃん、あれ なんて書いてあるの？'],
    inga: () => HV.S.white.windmill ? ['inga:laugh|聞こえるかい、この音！ ごうん、ごうん！ これがなきゃ、朝が 来ないよ！'] : HV.S.white.pond ? ['inga:sad|風車の言葉……毎朝 言ってたのにねえ。「まわ……」うう。もどせたら、うちの とっておきを あげるんだけど。'] : ['inga:cry|カエルも 気の毒でねえ。肌が ひびわれちまって。'],
    uncle: () => ['uncle:laugh|わはは！ 炉が もえてりゃ、なんでも なおる！', 'uncle:happy|ロッタはな、字は にがてだが、うちの じいさまの歌を ぜんぶ 歌えるんだ。三百番まで あるやつを。'],
    borg: () => ['borg:shy|……いらっしゃい……（とても ちいさい声）', 'borg:smile|……おばあちゃんが……苔で……編んでくれたの……ローブ……売りもの……'],
    hanne: () => HV.S.side.dough === 2 ? ['hanne:laugh|ふっくら！ 見てちょうだい、この ふっくら！ 町いちばんよ！'] : ['hanne:sad|家の言葉が 出てこなくて、生地が ぺたんこなの。「ふく……ふくら……」って、ここまで 来てるのに！'],
    petter: () => HV.S.side.kite === 2 ? ['petter:laugh|すっげー！ いま、あの雲より 高い！'] : ['petter:cry|おれの凧……。屋根に ひっかかって、とれないんだ。風が、ふいに 止んじゃってさ。'],
    lamper: () => HV.S.side.lamps === 2 ? ['lamper:happy|見たまえ、六つとも ともっている。こういう晩は、だれも 道に まよわない。'] : ['lamper:sad|点灯夫の オーレだ。……面目ない。火の言葉が 出てこんのだ。六つの街灯が、もう 二晩 暗いまま。子どもたちが、夜道を こわがってね。'],
  };
  const PALTALK = { usagi: 'ぷいっ、と そっぽを向いた。……でも、逃げない。', kaeru: 'けろ〜ん♪' };
  ST.talk = e => HV.hold(async () => { const S = HV.S, st = cur(), id = e.id; try { if (e.s.sleep) { U.say(e, '……すう……すう……'); return; } if (e.s.stone) { U.say(e, '…………（石なので、しゃべれない）'); return; } if (e.s.ice) { U.say(e, '…………（かちこちだ）'); return; } if (st.talk && st.talk[id] && (!st.at || st.at === W.place)) { await scene(st.talk[id]); } else if (!(await HV.sides.talk(e))) { const l = (TALK[e.kind] || (() => [PALTALK[e.kind] ? `-|${PALTALK[e.kind]}` : '-|……。']))(), k = S.talk || (S.talk = {}), i = (k[id] || 0) % l.length; k[id] = (k[id] || 0) + 1; await scene(l[i]); } } finally { ST.dress(); } }).then(() => ST.check('talk'));
})();
