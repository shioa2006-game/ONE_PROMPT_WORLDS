/* 寄り道：たのまれごと、白ぬけ、影だけのもの、店、動物。クリア後も つづけられる */
(function () {
  'use strict';
  const HV = window.HV, U = HV.ui, G = HV.stage, W = HV.world, X = HV.fx, Y = HV.play, ST = HV.story, F = HV.F, set = HV.setF, SD = HV.sides = {}, se = n => HV.audio.se(n), D = t => ST.play(t);
  const g = id => W.get(id), side = k => HV.S.side[k] || 0;
  const start = k => { if (!side(k)) { HV.S.side[k] = 1; se('quest'); U.toast(`たのまれごと<br><b>${Q[k].name}</b>`); } };
  const finish = async (k, txt, xp) => { if (side(k) === 2) return; HV.S.side[k] = 2; await HV.wait(500); await D(txt); U.talkClose(); se('quest'); U.toast(`<b>「${Q[k].name}」</b> をはたした！`, 'gold'); HV.gain(xp || 12); await HV.wait(300); };
  const coin = n => { HV.S.coin += n; U.toast(`${n}コイン もらった`); };
  // at 場所 / who たのむ人 / done 世界が どうなれば はたしたことになるか
  const Q = SD.Q = {
    lamps: { name: '六つの街灯', at: 'town', who: 'lamper', open: () => 1, t: '町の街灯を、六つとも ともしてほしい。（点灯夫のオーレ）',
      ask: `
        lamper:sad|点灯夫の オーレだ。……面目ない。火の言葉が、出てこんのだ。
        lamper:worry|六つの街灯が、もう 二晩 暗いまま。子どもたちが 夜道を こわがってね。……ともして くれんか。火でも、光でもいい。
        fin:think|（六つ……。ひとつずつ？ それとも、街灯だけを うまく言いあらわせるかな）`,
      done: () => [1, 2, 3, 4, 5, 6].every(i => { const e = g('pole' + i); return e && (e.s.fire || e.s.light); }),
      end: async () => { await D(`
        lamper:wow|おお……！ 六つ、六つとも！
        petter:happy|わあ、明るい！ これで おつかいに 行ける！
        lamper:happy|ありがとうよ。灯りというのはな、だれかの「帰ってこい」なんだ。……これは、ほんの お礼だ。`); coin(30); }, keep: ['pole1', 'pole2', 'pole3', 'pole4', 'pole5', 'pole6'] },
    kite: { name: '屋根の凧', at: 'town', who: 'petter', open: () => 1, t: '屋根に ひっかかった凧を とってほしい。（ペッテル）',
      ask: `
        petter:cry|おれの凧……。屋根に ひっかかって、とれないんだ。
        petter:sad|風が 急に やんじゃって、すとんって。兄ちゃんに 作ってもらった、さいごの 凧なのに。`,
      done: () => { const e = g('roofkite'); return e && (e.s.up || Math.abs(e.x - e.d.x) > 60 || Math.abs(e.y - e.d.y) > 60); },
      end: async () => { await D(`
        petter:laugh|とんだ！ とんだーーー！！
        petter:happy|ありがと！ これ、おれの 宝もの。きらきらして、投げると すっげー まぶしいんだ！
        @item kona 2`); }, keep: ['roofkite'] },
    dough: { name: 'ぺたんこの生地', at: 'town', who: 'hanne', open: () => 1, t: 'パンの生地を ふくらませてほしい。（パン屋のハンネ）',
      ask: `
        hanne:sad|家の言葉が 出てこなくて、生地が ずっと ぺたんこなの。
        hanne:worry|「ふく……ふくら……」って、ここまで 来てるのに！ このままじゃ、明日の パンが せんべいだわ。
        fin:think|（「ふくらめ」は 知らないけど……。にた言葉なら、あるかな）`,
      done: () => { const e = g('dough'); return e && (e.size > e.size0 || e.s.up && e.s.fire); },
      end: async () => { await D(`
        hanne:wow|まあ、まあ、まあ！ ふくらんだ！ ふっくら！
        hanne:laugh|「ふくらめ」じゃなくても、いいのね！ ありがとう、焼きたて 持っていって！
        @item pan 3`); coin(12); }, keep: ['dough'] },
    windmill: { name: '止まった風車', at: 'hill', who: 'inga', open: () => HV.S.white.pond, t: '白くなった風車に、ぬけた言葉を もどしてほしい。（粉ひきのインガ）',
      ask: `
        inga:sad|風車の言葉……毎朝 言ってたのにねえ。「まわ……」うう、出てこない。
        inga:worry|日がな一日、休まず まわってたんだよ。……もどせたら、うちの とっておきを あげるよ。`,
      done: () => HV.S.white.windmill,
      end: async () => { await D(`
        -|ごうん。……ごうん、ごうん。\n丘いっぱいに、粉をひく音が ひびきだした。
        inga:cry|まわった……！ 『ヴェル』！ 『ヴェル』！ ああ、言える、言えるよ！
        inga:laugh|はい、とっておき！ 風車の羽根布で 編んだ マフラーさ。長いだろ？ 息も 長くなるよ！
        @give muffler`); } },
    lion: { name: '石の獅子の 寝言', at: 'court', open: () => HV.at('class1'), t: '中庭の 石の獅子は、石のまま 眠っている。……起こしたら、どうなるだろう。', self: 1,
      done: () => { const e = g('lion'); return e && !e.s.sleep; },
      end: async () => { await D(`
        lion:happy:石の獅子|…………ふわあああ。……む。なんだ、朝か。
        lotta:wow|しゃ、しゃべったーーー！
        lion:calm:石の獅子|門番だ。しゃべるとも。……さて、鐘は いくつ鳴った？ 六つか、七つか。
        fin:normal|六つ、ですけど。
        lion:think:石の獅子|六つ？ ……妙だな。わしが 眠るまえは、たしかに……いや。わしが まだ、夢を 見ているのかもしれん。
        lion:happy:石の獅子|起こしてくれた礼に、たてがみを ひとふさ やろう。どうどうと していたい ときに、にぎるがいい。
        @give tategami`); }, keep: ['lion'] },
    stonecat: { name: 'よくできた石像', at: 'town', open: () => HV.at('town'), t: '町に、やけに よくできた ネコの石像が ある。……彫ったのだろうか？', self: 1,
      done: () => { const e = g('stonecat'); return e && !e.s.stone; },
      end: async () => { const e = g('stonecat'); W.drop('stonecat'); W.add(HV.thing('cat', 'stonecat2', e.x, e.y, { tags: 'vita', temp: 1 })); X.ev('unstone', G.body(e)); await D(`
        -|「にゃっ」\n石像は、ぶるぶるっと 石のかけらを ふりはらった。
        borg:cry|……ミケ……！ ……ミケだ……！ ……谷で……岩に まねっこ してから……もどれなく なってたの……
        fin:wow|ボルグさんの ネコだったんだ！
        borg:smile|……ありがと……。……お店……ちょっと……おまけする……`); coin(25); }, keep: ['stonecat'] },
    chainbook: { name: '眠る禁書', at: 'library', open: () => HV.at('library'), t: '図書館の すみで、くさりに しばられた本が 眠っている。', self: 1,
      done: () => { const e = g('chainbook'); return e && !e.s.sleep; },
      end: async () => { set('vitaOpen'); await D(`
        -|くさりが じゃらりと 鳴って、本が 大きな あくびをした。
        chainbook:calm:眠る禁書|…………だれだ。わしを 起こしたのは。……こどもか。こどもは、すきだ。落書きを するからな。
        hegel:wow|お、起き……！ し、しーっ！ しーーーっ！
        chainbook:calm:眠る禁書|禁書と 呼ばれてはいるが、書いてあるのは ひとことだけだ。……【いのち】の字。
        chainbook:calm:眠る禁書|見えなかった だろう？ だれの札にも、はじめから 書いてある。……知りたいなら、息をするものを 三つ、見てくるがいい。
        chainbook:calm:眠る禁書|ひとつだけ、忠告だ。……その言葉には、『ノン』が きかない相手が いる。
        nils:calm|……どんな相手？
        chainbook:calm:眠る禁書|生まれてきた、すべてだ。`); }, keep: ['chainbook'] },
    owl: { name: 'フクロウの 寝不足', at: 'forest', who: 'owl', open: () => 1, t: 'ヒカリダケが まぶしくて、フクロウの夜が 来ない。（森のフクロウ）',
      ask: `
        owl:mad:フクロウ|ほう。……まぶしい。……ほう。……まぶしい。
        owl:sad:フクロウ|わたしは 夜の鳥だ。なのに、この きのこどもが 光るせいで、ずっと 夕方だ。
        owl:sad:フクロウ|根もとの ふたつだけで いい。……夜を、くれないか。`,
      done: () => ['mr1', 'mr2'].every(i => { const e = g(i); return !e || e.gone || !e.s.light || e.s.hid; }),
      end: async () => { await D(`
        owl:calm:フクロウ|…………夜だ。
        -|フクロウは 音もなく 羽をひろげ、木のうろから、なにかを ころんと 落とした。
        owl:calm:フクロウ|むかし、のどの いたい 旅人が 置いていったものだ。……ほう。
        @item drop 3`); coin(20); }, keep: ['mr1', 'mr2'] },
    duel: { name: 'アクセルとの決闘', at: 'court', who: 'axel', open: () => HV.at('library') && !HV.ph('depart', 'dusk'), t: '前髪の かんぺきな アクセルに、一対一の決闘を いどまれた。', noTalkStart: 1, done: () => F('duelwon') },
  };
  SD.list = () => Object.keys(Q).filter(k => side(k)).map(k => ({ name: Q[k].name, t: Q[k].t, done: side(k) === 2 }));
  SD.marks = () => { Object.keys(Q).forEach(k => { const q = Q[k]; if (q.at !== W.place || !q.who || side(k) || !q.open() || q.noTalkStart) return; const e = g(q.who); if (e && !e.mark) e.mark = '…'; }); };
  SD.talk = async e => {
    for (const k of Object.keys(Q)) { const q = Q[k]; if (q.at !== W.place || q.who !== e.id || !q.open()) continue; if (!side(k) && q.ask) { await scene(q.ask); start(k); await SD.check(); return true; } if (side(k) === 1 && q.ask && e.kind === 'owl') { await scene('owl:sad:フクロウ|……まぶしい。……根もとの、ふたつの きのこだ。'); return true; } if (side(k) === 2 && e.kind === 'owl') { await scene('owl:calm:フクロウ|……ほう。よい夜だ。'); return true; } }
    if (e.kind === 'axel' && !HV.ph('depart')) { await duel(); return true; }
    if (e.kind === 'libra') { await scene(['libra:calm:大紙魚リブラ|……オナカ、イッパイ。……「なかま」ハ、ヘラナイ。フシギ。', 'libra:calm:大紙魚リブラ|……アノ字ハ、モウ、ワタシノ ナカニ ナイ。……アノ子ノ トコロヘ、カエッタ。', 'libra:sad:大紙魚リブラ|……ロクニン ト イッタ。……デモ、ホントウハ、シチニン イタ。……シチニンメガ、「オネガイ」ッテ、ナイテ イタ。'][(HV.S.talk && HV.S.talk.libra2 || 0) % 3]); (HV.S.talk || (HV.S.talk = {})).libra2 = (HV.S.talk.libra2 || 0) + 1; return true; }
    if (e.kind === 'chainbook') { await scene(side('chainbook') === 2 ? 'chainbook:calm:眠る禁書|……息をするものを、三つ。見てきたか？' : '-|……すう。……すう。'); return true; }
    if (e.kind === 'lion') { await scene('lion:happy:石の獅子|門番だ。ここを とおるものは、みな 顔を おぼえておる。……銀髪の子も、な。'); return true; }
    return false;
  };
  const scene = f => HV.hold(() => U.show(() => typeof f === 'string' ? D(f) : f()));
  const duel = async () => { const n = HV.S.f.duelN || 0; if (!side('duel')) { HV.S.side.duel = 1; } await scene(async () => { const r = await U.ask('axel', 'smug', n === 0 ? 'やあ、平民。教室を 燃やしたんだって？ ……どうだい、一対一で。名門の『イグ』と『アク』を 見せてあげよう。' : side('duel') === 2 ? '……もう一度だ。前髪の セットも、変えてきた。' : 'また 負けに 来たのかい？', ['いいよ、やろう。（ひとりで たたかう）', 'また こんど。']); U.talkClose(); if (r) return; const o = await HV.fight.start({ foes: ['axel'], solo: 1, env: ['stone', 'puddle'], bgm: 'duel', scale: 1 + Math.min(1.2, n * .3), open: 'アクセルは、前髪を さっと かきあげた。', noReward: 0, lose: 'アクセルは、前髪が くずれると 直すのに いそがしい。ぬらす、うかべる、凍らせる……。' }); if (o === 'win') { HV.setF('duelN', n + 1); if (n === 0) { set('duelwon'); await finish('duel', `
        axel:wow|ぼ、ぼくの……前髪が…………。
        axel:pout|……ふん。きょうは 湿度が 高かっただけだ。
        axel:shy|…………その組み立てかた、どこで 習った。……自分で 考えた？ ……ふうん。
        axel:smug|これは 参加賞だ。ぼくが 渡すんだから、光栄に 思いたまえ。
        @item drop 2`, 14); coin(25); } else { await D(`axel:shy|……つぎは、負けない。`); } } else if (o === 'flee') await D(`axel:smug|ははは、また いつでも。`); }); };

  // ---- 条件の みはり ----
  SD.check = async () => { for (const k of Object.keys(Q)) { const q = Q[k]; if (q.at !== W.place || !q.end || side(k) === 2 || !q.open() || (!side(k) && !q.self && k !== 'windmill') || !q.done()) continue; HV.S.side[k] = 1; await HV.hold(async () => { await q.endRun(); }); } };
  Object.keys(Q).forEach(k => { const q = Q[k]; if (q.end) q.endRun = async () => { HV.S.side[k] = 2; await HV.wait(400); await U.show(() => q.end()); se('quest'); U.toast(`<b>「${q.name}」</b> をはたした！`, 'gold'); HV.gain(12); await HV.wait(300); }; });
  const BACK = { fountain: '噴水が、ざあっと 六つの声で 歌いだした。', fireplace: '三百年 もえつづけた火が、なにごともなかったように もえている。', musicbox: '踊り子が、くるくる まわりだす。……なつかしい曲だ。だれも 題名を おぼえていないけれど。', dict: 'いちばん ぶあつい章が、ばさばさと もどってきた。「〜でない もの」が、二千項目。', mushring: 'きのこの輪が、ぽっ、ぽっと 順に ともった。まんなかに 立つと、すこし 眠くなる。', bigkabu: 'ぐぐぐっ！ 大カブさまが、天井まで 葉を ひろげた！', gpillar: 'ずん、と 柱が 重くなった。……けずられた名前の、はしっこだけが 読める。『……ニル』。', oldlamp: '消えないように、と だれかが 言葉をかけたランプ。その言葉も、いっしょに 帰ってきた。', scarecrow: 'かかしが、ぎこちなく 手をふった。……うわさは、本当だった。' };
  const SHADE = { brooch: '「七番目の徽章。……落としたんじゃない。返しに来たんだ、だれかが」', chair: '「七つめの いす。……ぼくの身長に、ちょうどいい」', duck: '「しっぽの名前……『リ』……『ナ』……。……ごめん、なんでもない」', easel: '「この都。……夢で、見たことがある」', gravestone: '「わすれてくれて、ありがとう……？ そんなの、うそだ」', nameplate: '「こんなに たくさん。……ひとつの村、ぜんぶだ」' };
  SD.after = async (R, sp, T) => {
    if (side('lamps') === 1 && R.some(r => r.e.kind === 'pole')) { const n = [1, 2, 3, 4, 5, 6].filter(i => { const e = g('pole' + i); return e && !(e.s.fire || e.s.light); }).length; if (n) U.log(`街灯は、あと ${n}本。`); }
    for (const r of R.filter(q => q.ev === 'regain')) { if (BACK[r.e.id]) { await scene('-|' + BACK[r.e.id] + (r.e.id === 'bigkabu' && g('mogo') ? '\nmogo:cry|『グラン』！ そうじゃ、『グラン』じゃ！！ おかえり、大カブさま！！' : r.e.id === 'dict' && g('hegel') ? '\nhegel:happy|……ああ。しーっ……。いえ、わたくしが 泣いている音です。' : '')); } }
    const rv = R.filter(q => q.ev === 'reveal' && SHADE[q.e.kind] && !HV.S.shade[q.e.kind]); for (const r of rv) { HV.S.shade[r.e.kind] = 1; await scene(`-|影の上に、ものが そっと 色をとりもどす。――${r.e.name}。\n-|${r.e.d.t}\nnils:sad|${SHADE[r.e.kind]}`); se('regain'); HV.gain(10); if (Object.keys(HV.S.shade).length === 6 && !F('seven')) { set('seven'); await scene(`
      nils:calm|……六つ。ぜんぶ、おなじ人たちの ものだと 思う。わすれられた、国の。
      nils:smile|これ……徽章と いっしょに、あったんだ。フィンに 似合うと 思う。
      @give seven`); } }
    const kab = R.find(q => q.e.id === 'libra' && q.e.d.noHurt); if (kab && (HV.laws.EV[kab.ev] || {}).bad !== 1) U.say(g('libra') || 'nils', 'クスグッタイ。');
    await SD.check(); await gifts();
  };
  // じっけん記録・白ぬけの ごほうび
  const gifts = async () => { const n = Object.keys(HV.S.rec).length, w = Object.keys(HV.S.white).length; for (const [k, ok, t, f] of [['g10', n >= 10, 'じっけん記録が 10こ たまった！<br>モルテン先生から「もっと こわしたまえ」', () => { HV.S.items.drop += 2; }], ['g20', n >= 20, 'じっけん記録が 20こ たまった！<br>モルテン先生から 焼きたてパンと 40コイン', () => { HV.S.items.pan += 3; HV.S.coin += 40; }], ['g30', n >= 30, 'じっけん記録が 30こ！<br>モルテン先生から「はちみつの こびん」', () => { if (!HV.S.bag.includes('ame')) HV.give('ame'); else HV.S.coin += 60; }], ['w8', w >= 8, '言葉を 8つ もどした！<br>ソルベリの町から 60コインの お礼', () => { HV.S.coin += 60; }], ['w12', w >= 12, 'ぜんぶの言葉を、呼びもどした！<br>学院から【言葉の番人】の 名が おくられた', () => { HV.S.coin += 100; HV.gain(40, 1); }]]) if (ok && !F(k)) { set(k); f(); se('quest'); await HV.wait(600); U.toast('<b>' + t.replace(/【|】/g, '') + '</b>', 'gold', 4600); } };

  // ---- 札の ボタン ----
  const PET = { cat: ['ごろごろごろ……', 'にゃ。（もっと、という顔）'], cow: ['もぉ〜（なめられた。べとべとだ）', 'もー。（満足そう）'], sheep: ['もこ……もこ……（手が しずむ）', 'めぇ〜'], birds: ['くわっ♪', '（ふたりで 首を かしげた）'], owl: ['ほう。……わるくない。'], jarfrog: ['（びんごしに、鼻を くっつけてきた）'], kaeru: ['けろ〜ん♪ しっとり している。'], usagi: ['ふんっ。（胸をはって なでさせてくれた）'], libra: ['かさ……かさ……（紙の においがする）'] };
  SD.acts = e => { const a = []; if (W.fighting) return a; if (e.kind === 'borg') a.push({ a: 'shop', n: '買いもの', c: 'gold' }); if (['owl', 'libra'].includes(e.kind) && !Y.isFoe(e) || (e.kind === 'chainbook' || e.kind === 'lion') && side(e.kind) === 2) a.push({ a: 'talk', n: '話す', c: 'gold' }); if (e.kind === 'box' && !e.open) a.push({ a: 'open', n: 'あける', c: 'gold' }); if (PET[e.kind] && !Y.isFoe(e) && !e.s.hid && !e.s.stone && !e.s.ice) a.push({ a: 'pet', n: 'なでる' }); return a; };
  SD.act = (a, e) => { if (a === 'shop') { se('open'); HV.book.shop(); } else if (a === 'pet') { const l = PET[e.kind], n = HV.S.pets = (HV.S.pets || 0) + 1; se('pal'); G.poke(e, .14, 0); X.burst('spark', e.x, G.head(e).y, 6, { col: ['#ff9ab4', '#ffcf8a'], v: 90, r: 9, up: 1 }); U.say(e, l[n % l.length]); } else if (a === 'open') HV.hold(async () => { if (W.place === 'forest' && !F('hedge')) { U.say('fin', 'いばらの むこうだ。手が とどかない。'); return; } e.open = 1; se('find'); X.burst('spark', e.x, e.y - 50, 18, { col: ['#ffe27a', '#fff'], v: 220, r: 12, up: 1 }); HV.S.coin += 35; HV.S.items.kona = (HV.S.items.kona || 0) + 1; U.toast('<b>宝箱</b>をあけた！<br>35コイン と めくらまし粉', 'gold'); HV.save(); await HV.wait(400); }); };

  // ---- 地図の しるし・そのほか ----
  const whites = p => { const w0 = HV.S; try { return HV.places[p].ents().filter(d => d && d.lost && d.lost.length && !w0.white[d.id]).length; } catch (e) { return 0; } }, shades = p => HV.at('free') ? HV.places[p].ents().filter(d => d && / nil |^nil | nil$|^nil$/.test(' ' + (d.tags || '') + ' ') && d.kind !== 'shadow7' && d.kind !== 'kage' && !HV.S.shade[d.kind]).length : 0;
  SD.badge = p => { if (!HV.S.seen || !HV.S.seen[p]) return ''; const b = [], w = whites(p), s = shades(p), q = Object.keys(Q).filter(k => Q[k].at === p && side(k) === 1).length; if (w) b.push('白 ' + w); if (s) b.push('影 ' + s); if (q) b.push('頼 ' + q); return b.length ? `<small>${b.join('　')}</small>` : ''; };
  // よみかけの字を もつものが、まだ 見ていない場所に あるか（場所の名だけ 教える）
  SD.nextFor = w => { if (!Y.readable(w)) return ''; const seen = HV.S.sight[w] || [], ps = Object.keys(HV.places).filter(p => HV.S.seen && HV.S.seen[p] && HV.places[p].open && HV.places[p].open()); for (const p of ps) { let E = []; try { E = HV.places[p].ents().filter(Boolean); } catch (x) { } if (E.some(d => (' ' + (d.tags || '') + ' ').includes(' ' + w + ' ') && !(d.lost || []).includes(w) && !seen.includes(d.person ? d.id : d.kind) && (!d.person || ['ami', 'gran', 'vita'].includes(w)))) return HV.scenes[p].name.split('・').pop(); } return ''; };
  const KEEP = { door: 'doorOpen', hedge: 'hedge', tor1: 'ruinlit', tor2: 'ruinlit', tor3: 'ruinlit', tor4: 'ruinlit', candle: 'hatfire', fbox: 1, sack: 0 }; SD.keep = id => { if (KEEP[id] && (KEEP[id] === 1 || F(KEEP[id]))) return true; return Object.keys(Q).some(k => side(k) === 2 && (Q[k].keep || []).includes(id)); };
  const WN = { pond: '池', forge: '鍛冶の炉', windmill: '風車', fountain: '噴水', fireplace: '暖炉', dict: '大辞典', musicbox: 'オルゴール', mushring: 'きのこの輪', bigkabu: '大カブさま', gpillar: '谷の石柱', oldlamp: '古いランプ', scarecrow: 'かかし' }; SD.nameOf = id => WN[id] || id;
  SD.WN = WN;
  SD.dress = () => { const sc = g('stonecat'); if (sc && side('stonecat') === 2) { W.drop('stonecat'); W.add(HV.thing('cat', 'stonecat2', 610, 500, { tags: 'vita', temp: 1, name: 'ミケ' })); } const hd = g('hedge'); if (hd && F('hedge') && hd.s.fire) hd.s.fire = 0; };
  SD.freeGoal = () => { const w = 12 - Object.keys(HV.S.white).length, s = 6 - Object.keys(HV.S.shade).length; return w > 0 || s > 0 ? `すきなところへ（白いもの あと${Math.max(0, w)}・影だけの忘れもの あと${s}）` : F('g_kage') ? 'すきなところへ、すきな言葉を' : '森に、なにか ひそんでいる……'; };
  SD.freeHints = () => ['地図の 場所の下に「白」「影」の数が 出ている。のこっている数だ。', '白いもの：もとは どんなものだったかを 読んで、ぬけた言葉を ひとつ かけ直す。', '影だけの忘れもの：地面の 青い影を さわって「ノン・ニル」。中庭と 丘をのぞく、六つの場所に ひとつずつ。'];
})();
