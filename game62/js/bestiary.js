/* 魔物と魔法生物。習性（plan）と、たたかう「わけ」（calm）を もつ。node からも読める */
(function (root) {
  'use strict';
  const HV = root.HV = root.HV || {};
  const B = HV.battle;
  const cyc = (b, u, ...a) => a[(b.turn - 1 + (u.no || 0)) % a.length];
  const hit = (b, u, k, o) => Object.assign({ k: 'hit', t: B.pickTarget(b, u), n: B.atkOf(u, Math.round(u.atk * (k || 1))) }, o || {});
  const D = HV.beasts = {
    mokujin: { name: '木人くん', tags: 'vita sil', hp: 18, atk: 4, size: 1, noGrow: 1, exp: 8, coin: 0, plan: (u, b) => cyc(b, u, hit(b, u), { k: 'idle', note: '{n}は かくかくと 礼をした。' }),
      koText: '{n}は、かたんと 音をたてて 止まった。', desc: '稽古場の 木の人形。先生の言葉で うごいている。', why: 'たたかうのが 仕事。うらみは ない。', tip: '木でできている。火と 相性がよい（燃えるほうの意味で）。' },
    hokori: { name: 'ホコリン', tags: 'vita', fluff: 1, hp: 10, atk: 3, size: 0, weak: { ig: 1.2 }, exp: 5, coin: 2, plan: (u, b) => cyc(b, u, hit(b, u), hit(b, u), { k: 'idle', note: '{n}は ころころ ころがっている。' }),
      calm: u => u.s.up, calmText: '{n}は 風にのって、うれしそうに 窓から とんでいった。', desc: 'すみっこに たまった ほこりが、魔法の のこりかすで うごきだしたもの。', why: 'ほうきが こわい。ほんとうは 風にのって 外へ出たい。', tip: 'とても軽い。' },
    shimi: { name: '紙魚（しみ）', tags: 'vita ruf', flyer: 1, fluff: 1, hp: 20, atk: 4, size: 0, weak: { ak: 1.5 }, exp: 9, coin: 4, plan: (u, b) => cyc(b, u, { k: 'eat', n: 3 }, hit(b, u, 1, { reach: 1 })),
      tick: (u, b) => { if (u.m && u.m.ate) { u.m.full = (u.m.full || 0) + 1; u.m.ate = null; } }, calm: u => u.m && u.m.full >= 2, calmText: '{n}は「けぷっ」と いって、まんぷくで 帰っていった。',
      desc: '本の文字を食べる 銀の虫。近ごろは、ものに書かれた字まで 食べるという。', why: 'はらぺこ。字を食べて まんぷくになると 帰る。', tip: 'よく使われる言葉ほど、おいしいらしい。' },
    usagi: { name: 'ツノウサギ', tags: 'vita vel', hp: 20, atk: 5, size: 1, exp: 10, coin: 5, plan: (u, b) => u.m && u.m.charge ? hit(b, u, 1.9, { reach: 1, big: 1 }) : cyc(b, u, { k: 'charge', note: '{n}は 後ろ足で 地面を けっている……！' }, hit(b, u, 1, { reach: 1 })),
      act: (u, b, st) => { if (u.intent.k === 'hit' && u.m) u.m.charge = 0; return false; }, calm: u => u.size >= 2, calmText: '{n}は 大きくなった自分の影を見て、ふんっと胸をはった。もう なにも こわくないらしい。堂々と 帰っていった。',
      desc: '丘の草むらに すむ、角のあるウサギ。', why: 'こわがり。自分より大きなものが こわくて、先に とびかかってくる。', tip: '力をためた次は、強い体当たりが くる。' },
    kaeru: { name: 'カラカラガエル', tags: 'vita', hp: 22, atk: 4, size: 1, weak: { dry: 1.5 }, exp: 10, coin: 5, plan: (u, b) => cyc(b, u, hit(b, u), hit(b, u, 1.4), { k: 'idle', note: '{n}は「けふっ」と かわいた せきをした。' }),
      calm: u => u.s.wet, calmText: '「けろ……けろろ〜ん」{n}の ひびわれた肌に 水がしみこんだ。うっとりした顔で、もう おこっていない。', desc: '池にすむ 気のいいカエル。……のはずが、池が干あがって カラカラ。', why: 'かわいていて、つらい。肌が ひびわれている。', tip: '水気が ないので、熱をうばっても 凍らない。' },
    kabu: { name: 'カブっこ', tags: 'vita sil', plantBody: 1, noGrow: 1, hp: 11, atk: 3, size: 0, exp: 5, coin: 2, plan: (u, b) => cyc(b, u, hit(b, u, 1, { reach: 1 }), { k: 'idle', note: '{n}は 根っこで 足ぶみしている。' }, hit(b, u, 1, { reach: 1 })),
      calm: u => u.s.heavy, calmText: '{n}は ずぼっと 土にうまって、きもちよさそうに 目をとじた。', desc: '温室の畑から 勝手にぬけだした カブ。土のかたまりを 投げてくる。', why: '寝床の土が うすくて、落ちつかない。ふかく うまりたい。', tip: '草木のなかま。数が多い。' },
    dake: { name: 'ネムレズダケ', tags: 'vita sil lumi', plantBody: 1, hp: 32, atk: 5, size: 1, exp: 14, coin: 6, plan: (u, b) => cyc(b, u, { k: 'spore' }, hit(b, u), hit(b, u, 1.3)),
      calm: u => !u.s.light || u.s.sleep, calmText: '{n}は まぶしくなくなった。「……ふわあ」やっと 眠れる、という顔で まるくなった。', desc: '森のきのこ。体が光りすぎて、もう何日も 眠っていない。', why: 'まぶしくて 眠れない。いらいらして、眠りの胞子を ふりまいている。', tip: '眠りの胞子は、うかんでいると 当たらない。' },
    hino: { name: 'ヒノコトカゲ', tags: 'vita ig', fireBody: 1, hp: 35, atk: 6, size: 1, weak: { ak: 1.3 }, exp: 16, coin: 8, plan: (u, b) => cyc(b, u, { k: 'charge', note: '{n}の のどが、赤く ふくらんだ……！' }, { k: 'breath', n: B.atkOf(u, 7), w: 'ig' }, hit(b, u)),
      calm: u => u.s.fire >= 2, calmText: '{n}の炎が、ぼうっと大きくなった。「くるる……」あったかくて、すっかり ごきげんだ。', desc: 'しっぽに火をともすトカゲ。火が小さくなると、体が冷えて 気が立つ。', why: '寒い。しっぽの火が、いまにも 消えそうだ。', tip: 'のどが赤くふくらんだら、次は 炎。しめっていると 吐けない。' },
    mogu: { name: 'イワモグラ', tags: 'vita tera', stoneArmor: 1, hp: 34, atk: 8, size: 1, weak: { lumi: 1.6 }, exp: 17, coin: 8, plan: (u, b) => cyc(b, u, { k: 'charge', note: '{n}は 土にもぐった。地面が もりあがってくる……！' }, hit(b, u, 1.3)),
      calm: u => u.s.up, calmText: '{n}の 岩の よろいが、羽根のように 軽くなった。「おお……肩が らくじゃ……」と いいたげだ。', desc: '岩のよろいを 着こんだモグラ。', why: '岩が重くて 肩がこっている。だから きげんが悪い。', tip: '岩のよろいは かたい。目は 光に弱い。' },
    shika: { name: 'カミナリジカ', tags: 'vita tor vel', stormBody: 1, hp: 84, atk: 9, size: 2, max: 3, exp: 45, coin: 20, init: u => { u.s.hurt = 1; }, plan: (u, b) => cyc(b, u, { k: 'charge', note: '{n}の角に、雷が あつまっていく……！' }, { k: 'breath', n: B.atkOf(u, 9), w: 'tor' }, hit(b, u, 1.1, { reach: 1 })),
      resist: (e, tok) => e.s.shock && tok.w === 'sana', resistText: 'ばちっ！ {n}の雷が、言葉を はじきとばした。……先に、雷を なんとかしないと とどかない。',
      act: (u, b, st) => { if (u.intent.k === 'charge') u.s.shock = 1; if (u.intent.k === 'breath' && !u.s.shock) { st.k = 'skip'; st.note = '{n}は 角をふった。……雷が、たまっていない！'; return true; } return false; },
      calm: u => !u.s.hurt, calmText: '{n}の足の傷が ふさがった。あらい息が、しずかになっていく。……大きな目が、フィンを見ている。', desc: '雷雲とともに 旅をする、森の古い住人。', why: '足に けがをしている。近づくものは、みな 敵に見える。', tip: '角に雷があつまった次は、全員に 落雷。' },
    yoroi: { name: 'さまようよろい', tags: 'vita', hp: 54, atk: 10, size: 1, weak: { tor: 1.6 }, exp: 22, coin: 12, init: u => { u.s.born = 1; }, plan: (u, b) => cyc(b, u, hit(b, u), { k: 'charge', note: '{n}は 剣を 高く ふりあげた……！' }, hit(b, u, 1.7, { big: 1 })),
      calm: u => u.s.sleep || !u.s.life, calmText: 'がしゃん……。{n}は 三百年ぶりに 剣をおろし、しずかに 休んだ。', desc: '書庫の番をする、中身のない よろい。', why: '「まもれ」という 命令を、わすれられずにいる。', tip: '休むことさえ できれば、命令も わすれられる。' },
    axel: { name: 'アクセル', tags: 'vita', person: 1, hp: 44, atk: 5, size: 1, exp: 24, coin: 10, plan: (u, b) => cyc(b, u, hit(b, u, 1.1, { w: 'ig', reach: 1 }), { k: 'idle', note: 'アクセルは 前髪を なおしている。' }, hit(b, u, 1.2, { w: 'ak', reach: 1 }), hit(b, u, 1.4, { w: 'ig', reach: 1 })),
      openHeart: () => false, koText: '{n}は、ぺたんと しりもちを ついた。', desc: '名門の子。前髪に 命をかけている。', why: '負けず嫌い。', tip: '前髪がくずれると、なおすのに いそがしい。' },
    libra: { name: '大紙魚リブラ', tags: 'vita ruf', flyer: 1, fluff: 1, boss: 1, noKO: 1, hp: 170, atk: 11, size: 3, max: 4, min: 2, exp: 0, coin: 0, weak: {},
      init: u => { u.m = { charge: 0, n: 0, pal: 0 }; },
      resist: (e, tok) => tok.w === 'som' && !tok.neg && !e.m.sleepy, resistText: '{n}は 頭をふった。……まだ、眠るわけには いかない、というように。',
      plan: (u, b) => { if (u.m.fed) return { k: 'idle' }; const p = u.m.phase2 ? ['storm', 'eat', 'hit'] : ['eat', 'hit', 'storm', 'hit'], k = p[u.m.n % p.length]; return k === 'eat' ? { k: 'eat', n: 0 } : k === 'storm' ? { k: 'breath', n: B.atkOf(u, u.m.phase2 ? 9 : 7), paper: 1 } : hit(b, u, u.m.phase2 ? 1.5 : 1.25, { reach: 1, big: 1 }); },
      act: (u, b, st) => {
        u.m.n++; const it = u.intent; if (it.k !== 'eat') return false;
        // 最後に 聞いた言葉を 食べて、その言葉のとおりに なる
        const w = b.last && !b.eaten[b.last] ? b.last : null;
        if (!w) { st.note = '{n}は 口をあけた。……食べる言葉が、見つからない。'; return true; }
        if (b.gold.includes(w) && w !== 'ami') { st.k = 'eatfail'; st.word = w; st.note = '{n}は「' + HV.WORDS[w].kana + '」に かみついた。……かみきれない！ 声の言葉は、紙には のっていない！'; return true; }
        b.eaten[w] = 3; b.used[w] = 0; u.m.ate = w; st.word = w; st.note = '{n}は「' + HV.WORDS[w].kana + '」の字を 食べた！　その体が、言葉のとおりに かわっていく……！';
        st.became = w; const s = u.s, h = { id: u.id, ev: 'became' };
        if (w === 'ig') { s.fire = 1; s.wet = 0; s.ice = 0; } else if (w === 'ak') { s.wet = 1; s.fire = 0; } else if (w === 'som') { u.m.sleepy = 1; s.sleep = 1; u.t.sleep = 2; } else if (w === 'gran') { u.size = Math.min(4, u.size + 1); }
        else if (w === 'sana') { u.hp = Math.min(u.max, u.hp + 24); h.heal = 24; } else if (w === 'tera') { s.stone = 1; } else if (w === 'tor') { s.shock = 1; u.t.stun = 1; h.dmg = B.strike(b, u, 12, {}); } else if (w === 'lumi') { s.light = 1; u.t.blind = 2; } else if (w === 'sil') { s.vine = 1; s.plant = 1; u.t.bind = 1; } else if (w === 'vel') { s.move = 1; } else if (w === 'vita') { u.hp = Math.min(u.max, u.hp + 12); h.heal = 12; } else if (w === 'ruf') { s.up = 2; }
        else if (w === 'ami') { if (u.m.phase2) { u.m.fed = 1; s.pal = 1; st.fed = 1; st.note = '{n}は、声の「アミ」を そっと のみこんだ。　……長いしっぽが、ぴたりと 止まった。'; } else { u.m.tasted = 1; u.t.bind = 1; st.note = '{n}は「アミ」の字を 食べた。　……かみくだくのを やめて、首を かしげている。'; } }
        st.hits.push(h); return true;
      },
      tick: (u, b) => { if (u.m.ate && !b.eaten[u.m.ate]) { const w = u.m.ate, s = u.s; u.m.ate = null; if (w === 'gran') u.size = Math.max(3, u.size - 1); if (w === 'tera') s.stone = 0; if (w === 'vel') s.move = 0; if (w === 'lumi') s.light = 0; if (w === 'sil') { s.plant = 0; s.vine = 0; } if (w === 'ig' && !u.t.fire) s.fire = 0; u.m.sleepy = 0; } },
      onPal: (e, b, h) => { h.note = '{n}の目が、いっしゅん やわらいだ。……口が、その言葉を ほしがるように 動いた。'; },
      desc: '三百年 生きた 紙魚。体の奥で、だれも読めない字が ひとつ またたいている。', why: 'まだ、だれも 知らない。', tip: '最後に聞いた言葉を 食べ、その言葉のとおりに なる。' },
    kage: { name: 'カゲヒョウ', tags: 'vita nil vel', hp: 120, atk: 13, size: 2, exp: 60, coin: 40, plan: (u, b) => cyc(b, u, hit(b, u, 1, { reach: 1 }), { k: 'charge', note: '影が、低く かまえた……！' }, hit(b, u, 1.6, { reach: 1, big: 1 })),
      openHeart: u => !u.s.hid, desc: 'すがたの見えない けもの。影だけが 森を走る。', why: 'だれにも 見つけてもらえない。', tip: 'まず、見つけてあげること。それから、ひとりでは ないと 伝えること。' },
  };
  /* 仲間の ひとこと。 see … はじめて会ったとき、ニルスが 気づくこと（わけ）
     near … おしい手や 逆の手に、なにが 足りないか（答えは 言わない）。鍵は 言葉（ノンは '-'）、env は まわりのもの
     hint … 三巡めの 手がかり。 fix … 五巡めに 言う 組み合わせ（知っている言葉で できるものだけ） */
  const TALK = {
    hokori: { see: '……外の風に、のりたそう。', near: { '-ruf': ['nils', '……下に いっちゃった。のりたいのは、風なのに。'], '-gran': ['lotta', 'もっと ちっちゃくなった！ ふーって したら、飛んでいきそう！'], gran: ['lotta', 'ふくらんだ！ でも、まだ 床の上だよ。'] }, hint: '軽いんだから、ふわっと させてあげたら 外へ 出られるよね？', fix: [['ruf']] },
    shimi: { see: '……おなか、すいてるんだ。', near: { ami: ['nils', '……それより 先に、おなか、みたい。'] }, hint: '食べさせちゃうのも、手かも！ おなか いっぱいに なったら、帰るんでしょ？' },
    usagi: { see: '……ふるえてる。自分より 大きなものが、こわいんだ。', near: { '-gran': ['nils', '……もっと こわがってる。……逆、かな。'], env: ['nils', '……まわりが さわがしいと、よけい おびえるみたい。'], ruf: ['lotta', '足が つかないと、もっと こわいよね……。'], '-ruf': ['nils', '……ちぢこまっちゃった。'], ami: ['nils', '……こわいうちは、なれないよ。'] }, hint: '大きいものが こわいんでしょ？ ……じゃあ、あの子が いちばん 大きければ いいんだ！', fix: [['gran']] },
    kaeru: { see: '……肌、ひびわれてる。かわいてるんだ。', near: { ig: ['nils', '……もっと、かわいちゃう。'], '-ig': ['lotta', '凍らないや。……水が ないと、氷に ならないんだっけ？'], '-ak': ['nils', '……逆だよ。もう からから。'], ruf: ['nils', '……うかんでも、かわいたままだ。'] }, hint: 'のど、からからなんだよね？ だったら ほしいのは……', fix: [['ak']] },
    kabu: { see: '……土に、もぐりたいみたい。ふかく。', near: { ak: ['nils', '……水は、うれしそう。でも、まだ そわそわしてる。もぐりたいんだ。'], sil: ['nils', '……葉っぱは ふえたけど、まだ そわそわしてる。もぐりたいんだ。'], ruf: ['lotta', '土から はなれて、じたばたしてる！ これ、逆じゃない？'], gran: ['lotta', 'むくむくした！ でも、まだ 走ってる！'], '-tera': ['nils', '……土も やわらかいと、もぐりやすいかな。あとは、重さ、かも。'] }, hint: 'ずぼって 土に うまりたいんだよね。……上から おしてあげる？ それとも、重くする？', fix: [['non', 'ruf']] },
    dake: { see: '……自分の光が まぶしくて、眠れないんだ。', near: { '-gran': ['nils', '……小さくなっても、光は そのままだ。まだ まぶしそう。'], gran: ['lotta', 'もっと まぶしくなっちゃった！'], env: ['nils', '……まわりを かえても、光ってるのは あの子だ。あの子に かけないと。'], ak: ['lotta', 'ぬれても、ぴっかぴか！'], ruf: ['nils', '……うかんでも、光は ついてくるね。'], sil: ['nils', '……葉っぱの かげが できた。もうすこし しげれば、光が かくれそう。'], som: ['nils', '……いま、うとうとした。もうひとこえ、かも。'], tera: ['nils', '……石の かさの下でも、まだ 光ってる。'], ami: ['nils', '……眠くて、それどころじゃ ないみたい。'] }, hint: '光が なければ 眠れるんだよね？ 消すか、なにかで おおうか、いっそ 寝かせちゃうか！', fix: [['non', 'lumi'], ['sil', 'sil']] },
    hino: { see: '……寒そう。しっぽの火、いまにも 消えそうだ。', near: { ak: ['nils', '……もっと 寒がってる。'], '-ig': ['nils', '……もっと 寒がってる。'], gran: ['lotta', '体は 大きくなったけど、火は ちっちゃいままだ！'] }, hint: 'しっぽの火、もっと ぼうぼう 燃えてたら、あったかいよね！', fix: [['ig']] },
    mogu: { see: '……肩、こってる。岩の よろいが、重いんだ。', near: { '-ruf': ['nils', '……肩に ずっしり。かわいそう。'], gran: ['lotta', 'よろいまで 大きくなった！ もっと 重そう！'], '-tera': ['lotta', 'やわらかくなった！ ……でも、重いのは おんなじみたい。'], lumi: ['nils', '……まぶしがってる。つらいのは、目じゃなくて 肩だよ。'] }, hint: '重いのが つらいなら、軽ーく してあげれば いいんだ！', fix: [['ruf']] },
    shika: { near: { env: ['nils', '……足を、かばってる。あの子を みてあげなきゃ。'], ami: ['nils', '……痛いうちは、だれも 信じられないよ。'] }, hint: 'けが、なおしてあげたいのに、角の雷が じゃま！ ……雷って、水で 逃げなかったっけ？' },
    yoroi: { see: '……休みたいのに、休めないんだ。ずっと。', near: { sana: ['nils', '……けがじゃ ない。つかれてるんだ。'], som: ['nils', '……剣が、すこし 下がった。もうひとこえ。'], ami: ['nils', '……命令のほうが、先みたい。'], '-som': ['lotta', '起こしちゃ だめだよ！ 休ませて あげるの！'] }, hint: '休ませてあげよう。眠るのでも、動かなくなるのでも。', fix: [['som', 'som'], ['non', 'vita']] },
  };
  Object.keys(TALK).forEach(k => Object.assign(D[k], TALK[k]));
  // おしい手への ひとこと： toks … 唱えた言葉（[{w,neg}]）
  HV.nearLine = (d, toks) => { if (!d.near) return null; for (const t of toks) { const l = d.near[(t.neg ? '-' : '') + t.w]; if (l) return l; } return null; };
  HV.fixFor = (d, words) => (d.fix || []).find(f => f.every(w => words.includes(w)));
  Object.keys(D).forEach(k => { D[k].kind = k; D[k].id = k; });
  if (typeof module !== 'undefined') module.exports = HV;
})(typeof window !== 'undefined' ? window : globalThis);
