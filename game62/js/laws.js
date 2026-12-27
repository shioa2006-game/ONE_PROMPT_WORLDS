/* 魔法の法則：ものの性質と、言葉をかけたときに起きること（描画に依存しない。node からも読める）
 * 探索でも戦闘でも、この同じ法則だけを使う。 */
(function (root) {
  'use strict';
  const HV = root.HV = root.HV || {};
  const W = HV.WORDS;

  // 性質の置き場。もの一つの状態は s に入る
  const ZERO = { fire: 0, wet: 0, ice: 0, up: 0, heavy: 0, light: 0, sleep: 0, stone: 0, plant: 0, life: 0, hurt: 0, shock: 0, pal: 0, hid: 0, move: 0, cold: 0, soft: 0, vine: 0, burnt: 0, flower: 0, dim: 0, born: 0 };
  const TAG = { ruf: 'up', ig: 'fire', ak: 'wet', som: 'sleep', sil: 'plant', tera: 'stone', lumi: 'light', vel: 'move', ami: 'pal', tor: 'shock', vita: 'life', nil: 'hid' };

  // def … { kind, name, tags:'stone wet …', size, fixed, water, fluff, person, flyer, lost:[…], … }
  function make(def, id) {
    const e = { id: id || def.id, kind: def.kind, name: def.name, size: def.size === undefined ? 1 : def.size, s: Object.assign({}, ZERO), lost: (def.lost || []).slice(), x: def.x, y: def.y, d: def };
    e.size0 = e.size;
    (def.tags || '').split(' ').forEach(t => { if (t) e.s[TAG[t] || t] = 1; });
    e.lost.forEach(w => { if (TAG[w]) e.s[TAG[w]] = 0; });
    return e;
  }
  function has(e, w) {
    if (w === 'gran') return e.size >= 2;
    if (w === 'sana') return !e.s.hurt && !e.s.burnt;
    return !!e.s[TAG[w]];
  }
  const match = (e, conds) => conds.every(c => has(e, c.w) !== c.neg);
  // 札に出す字。サナ（元気）は、だれもが もっているので 傷ついたときだけ話題にする
  const wordsOf = e => HV.WORD_ORDER.filter(w => w !== 'non' && w !== 'sana' && has(e, w));

  // だれに。world はものの配列
  function targets(world, who) {
    if (!who) return [];
    if (who.id) { const e = world.find(q => q.id === who.id); return e ? [e] : []; }
    const conds = HV.lang.read(who.sel).list, seesHid = conds.some(c => c.w === 'nil' && !c.neg);
    return world.filter(e => !e.gone && !e.ghost && (seesHid || !e.s.hid) && match(e, conds));
  }

  // できごと。t: 結果の文（{n}=名前）／ r: じっけん記録の番号 ／ bad: 何も起きなかった
  const EV = {
    // 火
    burn: { t: '{n}に火がついた。' }, blaze: { t: '{n}は よく燃える！ 炎がひろがった。', r: 'blaze' }, scorch: { t: '{n}は「あちちち！」と とびはねた。' }, bigfire: { t: '{n}の炎が、もっと大きくなった！' },
    hotstone: { t: '{n}は真っ赤に焼けた。石は燃えないが、熱をためる。', r: 'hotstone' }, boil: { t: '{n}から湯気。いい湯かげんだ。', r: 'boil' }, melt: { t: '{n}の氷がとけて、水になった。', r: 'melt' }, steam: { t: 'しゅうっ！ {n}の水が、いっきに湯気になった。', r: 'steam' }, skyfire: { t: '{n}は、ういたまま燃えている。空とぶ ちょうちんだ。', r: 'skyfire' }, balloon: { t: '{n}の中の空気があたたまって、ふんわり もちあがった。', r: 'balloon' },
    douse: { t: '{n}の火が消えた。' }, freeze: { t: '{n}の水が、かちんと凍った！ 氷とは、熱をうばわれた水のこと。', r: 'freeze' }, chill: { t: '{n}は ひんやり冷えた。…かわいているから、凍らない。' }, icy: { t: '{n}は、もう これ以上なく冷えている。', bad: 1 },
    // 水
    wet: { t: '{n}は びしょぬれになった。' }, sizzle: { t: 'じゅうっ！ 水が {n}の火を消した。', r: 'sizzle' }, crack: { t: 'びしっ！ 焼けた{n}に水がかかって、大きく ひびが入った！', r: 'crack' }, sprout: { t: '{n}は水をすって、ぐんと のびた！', r: 'sprout' }, drink: { t: '{n}は水をすって、つやつやになった。' }, splash: { t: '{n}は もう びしょびしょ。しずくが はねただけだった。' }, slick: { t: '{n}の氷が、もっと ぶあつくなった。' }, rainbow: { t: '{n}の光と水がまざって、小さな虹がかかった！', r: 'rainbow' }, soggy: { t: '{n}は水をすって、しょんぼり重たくなった。' }, wetwake: { t: '「つめたっ！」{n}は とびおきた。' },
    dry: { t: '{n}は からりと かわいた。' }, icedry: { t: '{n}の氷が、しゅわっと消えた。氷も、水だから。', r: 'icedry' }, wilt: { t: '{n}は水をなくして、しおれた。' }, drain: { t: '{n}の水が、すっかり なくなった。' }, already: { t: '{n}には、もう効き目がなかった。', bad: 1 }, drynow: { t: '{n}は、はじめから かわいている。', bad: 1 },
    // うかぶ・重い
    float: { t: '{n}が ふわりと うかんだ。' }, higher: { t: '{n}は もっと高く うかんだ。' }, dreamfloat: { t: '{n}は 眠ったまま うかんだ。空をとぶ夢を 見ているらしい。', r: 'dreamfloat' }, rattle: { t: '{n}は がたがた ゆれた。…でも、うかばない。（大きすぎるか、しっかり とめてある）', bad: 1 }, unheavy: { t: '{n}は、もとの重さに もどった。' }, bigballoon: { t: '大きな{n}が、ゆらりと うかんだ。まるで、空の小島だ。', r: 'bigballoon' },
    land: { t: '{n}は、とすんと おりた。' }, slam: { t: 'ずしん！！ {n}が 地面に たたきつけられた！', r: 'slam' }, bounce: { t: 'ぼよーん！ やわらかい{n}は、地面で はずんだ！', r: 'bounce' }, heavy: { t: '{n}は ずっしり重くなって、足もとが しずんだ。' }, grounded: { t: '{n}は 羽ばたいても、とべなくなった。' }, sunk: { t: '{n}は これ以上、重くならない。', bad: 1 },
    // 大きさ
    grow: { t: '{n}が ぐんと大きくなった！' }, shrink: { t: '{n}が きゅっと小さくなった。' }, capbig: { t: '{n}は これ以上、大きくならない。', bad: 1 }, capsmall: { t: '{n}は これ以上、小さくならない。', bad: 1 }, burstice: { t: '{n}が大きくなって、氷が ぱりんと はじけた！', r: 'burstice' },
    // 眠り
    sleep: { t: '{n}は すうすうと 眠りはじめた。' }, silent: { t: '{n}は、生まれてから ずっと 眠っているようなものだ。', bad: 1 }, deeper: { t: '{n}は もっと深く眠った。寝言が聞こえる。' }, toohot: { t: '{n}は 熱くて、とても 眠れない！', bad: 1 }, tooshock: { t: '{n}は びりびりして、眠るどころではない。', bad: 1 }, wake: { t: '{n}が 目をさました。' }, awake: { t: '{n}の目が、らんらんと かがやいた。もう起きている。' },
    // 光
    shine: { t: '{n}が 光りだした。' }, dazzle: { t: '{n}が 目もくらむほど かがやいた！', r: 'dazzle' }, jewel: { t: '{n}の中に光がともった。宝石みたいだ。', r: 'jewel' }, icelight: { t: '{n}の氷が 光をちらして、あたり一面が きらきらした！', r: 'icelight' }, dim: { t: '{n}の光が消えた。' }, shade: { t: '{n}は 夕方みたいに暗くなった。' },
    // なおす・こわす
    mend: { t: '{n}が、すっかり もとどおりに なおった！' }, heal: { t: '{n}の傷が、すうっと ふさがった。' }, refresh: { t: '{n}は、すみずみまで つやつやになった。' }, regrow: { t: '焼けた{n}から、新しい芽が ふきだした！', r: 'regrow' }, brk: { t: 'ばきっ！ {n}が こわれた。' }, shatter: { t: 'がしゃーん！ 凍った{n}が、氷ごと くだけちった！', r: 'shatter' }, tough: { t: '{n}は、びくともしない。', bad: 1 }, ouch: { t: '{n}は いたそうに 顔をしかめた。' }, cannot: { t: '言葉が、のどで止まった。……こんなこと、言えない。', bad: 1 },
    // 石
    petrify: { t: '{n}は かちこちの石になった！', r: 'petrify' }, stonefall: { t: '石になった{n}は、ういていられず 落ちた！', r: 'stonefall' }, harden: { t: '{n}は 石のように かたくなった。' }, unstone: { t: '{n}が、石から もとの姿に もどった！', r: 'unstone' }, soften: { t: '{n}は、おもちみたいに やわらかくなった。', r: 'soften' }, floppy: { t: '{n}は ふにゃふにゃになった。' }, petal: { t: '{n}は 石の花になった。', r: 'petal' },
    // 草木
    vines: { t: '{n}に、するすると つるが からまった。' }, bloom: { t: '{n}に、つぎつぎと 花がさいた！', r: 'bloom' }, leafshade: { t: 'しげった葉が {n}を すっぽり おおって、光が かくれた。' }, flowerhead: { t: '{n}の頭に、ぽんっと 花がさいた。', r: 'flowerhead' }, moss: { t: 'ぬれた{n}に、みるみる 苔がひろがった。', r: 'moss' }, ashes: { t: 'はえた草は、{n}の熱で すぐ燃えてしまった。', r: 'ashes' }, coldseed: { t: '{n}は凍っていて、草の芽が出てこない。', bad: 1 }, wither: { t: '{n}は かさかさに枯れた。' }, unvine: { t: '{n}の つるが、ぽろぽろと 落ちた。' }, noplant: { t: '{n}には、枯れるところがない。', bad: 1 },
    // とぶ・止まる
    fly: { t: '{n}が びゅんっと 飛んでいった！' }, crash: { t: '{n}が びゅんっと飛んで、ぶつかった！' }, stuck: { t: '{n}は 根が生えたように 動かない。…重すぎるみたいだ。', bad: 1 }, spin: { t: '{n}が、ごうごうと 動きだした！' }, stop: { t: '{n}が、ぴたりと 止まった。' }, still: { t: '{n}は、はじめから じっとしている。', bad: 1 }, pin: { t: '{n}は、その場で ぴたっと かたまった。' }, nowhere: { t: '行き先のない言葉が、{n}のまわりを くるくる回った。', bad: 1 },
    // いのち
    born: { t: '{n}に、目がひらいた。……生きている！', r: 'born' }, lively: { t: '{n}は 元気いっぱいになった。' }, quiet: { t: '{n}は、もとの しずかな ものに もどった。' }, forbid: { t: '声が出なかった。……生まれてきた いのちに、この言葉は とどかない。', bad: 1, r: 'forbid' }, lifeless: { t: '{n}には、はじめから いのちがない。', bad: 1 },
    // 雷
    zap: { t: 'ばりばりっ！ {n}の毛が さかだった！' }, bigzap: { t: 'どーん！！ 雷が、ぬれたものを つぎつぎと つたわった！', r: 'bigzap' }, spark: { t: '{n}に、ぱちぱちと 雷がやどった。' }, ground: { t: '雷は、{n}に あたると すっと消えた。石は、雷を とおさない。', bad: 1, r: 'ground' }, thunderlamp: { t: 'ういている{n}が、雷雲みたいに ごろごろ鳴った！', r: 'thunderlamp' }, calmdown: { t: '{n}から 雷が ぬけていった。' }, nozap: { t: '{n}は 雷を おびていない。', bad: 1 },
    // なかま
    pal: { t: '{n}は、うれしそうに こちらを むいた。もう、なかまだ！', r: 'pal' }, warm: { t: '{n}の胸のあたりが、ぽっと あたたかくなった。' }, notyet: { t: '{n}は、ちらりと こちらを見た。……心は、まだ ひらかない。' }, unpal: { t: '{n}は、ぷいっと そっぽを向いた。' }, stranger: { t: '{n}とは、まだ なかまでは ない。', bad: 1 },
    // かくれる
    vanish: { t: '{n}が 消えた！ ……影だけが、のこっている。', r: 'vanish' }, reveal: { t: '影の上に、{n}が すがたを あらわした！', r: 'reveal' }, plain: { t: '{n}は、はじめから ちゃんと 見えている。', bad: 1 }, hidden: { t: '{n}は、もう かくれている。', bad: 1 },
    // 白ぬけ
    regain: { t: '{n}に、「{w}」の字が もどった！ 色が あふれだす——' },
  };

  const room = (e, d) => { const lo = e.d.min !== undefined ? e.d.min : e.d.person ? 0 : Math.max(0, e.size0 - 2), hi = e.d.max !== undefined ? e.d.max : e.d.person ? 2 : Math.min(4, e.size0 + 2); return d > 0 ? e.size < hi : e.size > lo; };
  const weight = e => e.size + (e.s.stone && !e.d.person ? 1 : 0) + (e.d.fixed ? 9 : 0);
  const flam = e => e.s.plant || e.d.fluff;

  // 一つのものに、一語を。戻り値は できごとの名前
  function apply(e, tok, ctx) {
    const s = e.s, d = e.d, n = tok.neg, D = d.person; ctx = ctx || {};
    // なくした字を かえしてもらった
    if (!n && e.lost.includes(tok.w)) {
      e.lost = e.lost.filter(w => w !== tok.w);
      if (tok.w === 'gran') e.size = Math.min(4, e.size + 1); else if (TAG[tok.w]) s[TAG[tok.w]] = 1; if (tok.w === 'ig') { s.ice = 0; if (!d.water) s.wet = 0; } if (tok.w === 'ak') s.fire = 0; if (tok.w === 'ruf') s.heavy = 0;
      return 'regain';
    }
    if (n && e.lost.includes('non')) { e.lost = []; return 'regain'; }
    switch (tok.w + (n ? '-' : '')) {
      case 'ig':
        if (s.ice) { s.ice = 0; s.wet = 1; return 'melt'; }
        if (d.water) { s.cold = 0; if (!s.wet) return 'already'; s.fire = 1; return 'boil'; }
        if (s.wet) { s.wet = 0; return 'steam'; }
        s.cold = 0;
        if (s.fire) { if (s.fire > 2) return 'already'; s.fire++; return 'bigfire'; }
        s.fire = 1; if (s.sleep) s.sleep = 0;
        if (d.bag) { if (!d.fixed) s.up = 1; return 'balloon'; }
        if (s.stone && !s.life) return 'hotstone';
        if (flam(e) && !D) { s.fire = 2; s.burnt = s.plant ? 1 : s.burnt; return 'blaze'; }
        if (s.up && !D) return 'skyfire';
        return D || s.life ? 'scorch' : 'burn';
      case 'ig-':
        if (s.fire) { s.fire = 0; return 'douse'; }
        if (s.ice) return 'icy';
        if (s.wet) { s.ice = 1; if (s.move && !D) s.move = 0; return 'freeze'; }
        if (s.cold) return 'icy';
        s.cold = 1; return 'chill';
      case 'ak': {
        s.cold = 0;
        if (s.fire && s.stone && !s.life) { s.fire = 0; s.hurt = 1; return 'crack'; }
        if (s.fire) { s.fire = 0; return 'sizzle'; }
        if (s.ice) return 'slick';
        const was = s.wet; s.wet = 1;
        if (s.light && !was) return 'rainbow';
        if (s.plant && !D && !was) { if (room(e, 1) && !d.noGrow) { e.size++; return 'sprout'; } return 'drink'; }
        if (was) return 'splash';
        if (s.sleep) { s.sleep = 0; return 'wetwake'; }
        return d.fluff ? 'soggy' : 'wet';
      }
      case 'ak-':
        if (s.ice) { s.ice = 0; s.wet = 0; return 'icedry'; }
        if (!s.wet) return 'drynow';
        s.wet = 0; if (d.water) { s.move = 0; return 'drain'; } if (s.plant && !D) return 'wilt'; return 'dry';
      case 'ruf':
        if (s.heavy) { s.heavy = 0; return 'unheavy'; }
        if (weight(e) > 4) return 'rattle';
        if (s.up) { s.up = 2; return 'higher'; }
        s.up = 1; if (s.sleep) return 'dreamfloat'; if (s.fire && !D) return 'skyfire'; if (e.size >= 3) return 'bigballoon'; return 'float';
      case 'ruf-':
        if (s.up) { const h = s.up; s.up = 0; if (d.flyer) { s.heavy = 1; return 'grounded'; } if (s.soft) return 'bounce'; if (e.size >= 2 || s.stone || h > 1 || s.life) { if (!D && !s.life && !d.tough) s.hurt = 1; return 'slam'; } return 'land'; }
        if (s.heavy) return 'sunk'; s.heavy = 1; return 'heavy';
      case 'gran':
        if (d.noSize || !room(e, 1)) return 'capbig'; e.size++;
        if (s.ice) { s.ice = 0; s.wet = 1; return 'burstice'; } return 'grow';
      case 'gran-': if (d.noSize || !room(e, -1)) return 'capsmall'; e.size--; return 'shrink';
      case 'som': if (!s.life) return 'silent'; if (s.fire) return 'toohot'; if (s.shock) return 'tooshock'; if (s.sleep) return 'deeper'; s.sleep = 1; if (s.up && !d.flyer) return 'dreamfloat'; return 'sleep';
      case 'som-': if (!s.life && !s.sleep) return 'silent'; if (!s.sleep) return 'awake'; s.sleep = 0; return 'wake';
      case 'lumi':
        s.dim = 0; if (s.light) { if (s.light > 1) return 'already'; s.light = 2; return 'dazzle'; } s.light = 1;
        if (s.ice) return 'icelight'; if (s.wet) return 'rainbow'; if (e.size >= 3) return 'dazzle'; if (s.stone && !s.life) return 'jewel'; return 'shine';
      case 'lumi-': if (s.light) { s.light = 0; return 'dim'; } if (s.dim) return 'already'; s.dim = 1; return 'shade';
      case 'sana':
        if (s.burnt) { s.burnt = 0; s.hurt = 0; s.fire = 0; return 'regrow'; }
        if (s.hurt) { s.hurt = 0; return s.life ? 'heal' : 'mend'; }
        if (s.soft && !d.soft) { s.soft = 0; return 'refresh'; } return 'refresh';
      case 'sana-':
        if (D) return 'cannot'; if (d.fixed && !d.weak) return 'tough';
        if (s.ice) { s.ice = 0; s.wet = 0; s.hurt = 1; return 'shatter'; }
        if (s.life) { s.hurt = 1; return 'ouch'; }
        if (s.hurt) return 'already'; if (s.soft) return 'bounce'; s.hurt = 1; return 'brk';
      case 'tera':
        s.soft = 0; if (s.stone) return 'already'; s.stone = 1;
        if (s.up && !d.flyer) { s.up = 0; return 'stonefall'; }
        if (s.fire && !s.life) return 'hotstone';
        if (s.life) { s.sleep = 0; return 'petrify'; } if (s.plant) return 'petal'; return 'harden';
      case 'tera-':
        if (s.stone) { s.stone = 0; if (s.life || !(' ' + (d.tags || '') + ' ').includes(' tera ')) return 'unstone'; s.soft = 1; return 'soften'; }
        if (s.soft) return 'already'; s.soft = 1; return 'floppy';
      case 'sil':
        if (s.ice) return 'coldseed'; if (s.fire) { s.vine = 0; return 'ashes'; }
        if (s.flower && s.light) { s.light = 0; return 'leafshade'; } // しげった葉は、光を かくす
        if (D || s.life) { if (s.flower) return 'bloom'; s.flower = 1; if (!D) { s.plant = 1; s.vine = 1; return 'vines'; } return 'flowerhead'; }
        if (s.plant) { s.flower = 1; s.burnt = 0; return 'bloom'; }
        s.plant = 1; s.vine = 1; if (s.stone && s.wet) return 'moss'; return 'vines';
      case 'sil-':
        if (s.vine || (s.flower && (D || s.life))) { s.vine = 0; s.flower = 0; if (!/\bsil\b/.test(d.tags || '')) s.plant = 0; return 'unvine'; }
        if (!s.plant) return 'noplant'; if (s.burnt) return 'already'; s.burnt = 1; s.flower = 0; if (!s.ice) s.wet = 0; return 'wither';
      case 'vel':
        if (d.wheel) { if (s.ice) return 'stuck'; if (s.move) return 'already'; s.move = 1; return 'spin'; }
        if (d.fixed || s.heavy || weight(e) > 5) return 'stuck'; if (!ctx.dest) return 'nowhere'; return ctx.hit ? 'crash' : 'fly';
      case 'vel-': if (s.move) { s.move = 0; return 'stop'; } return s.life && !s.sleep ? 'pin' : 'still';
      case 'vita': if (s.life) return 'lively'; s.life = 1; s.born = 1; return 'born';
      case 'vita-': if (s.born) { s.life = 0; s.born = 0; s.sleep = 0; return 'quiet'; } if (s.life) return 'forbid'; return 'lifeless';
      case 'tor':
        if (s.stone && !s.life) return 'ground'; if (d.stoneArmor && s.stone) return 'ground'; s.sleep = 0;
        if (s.wet && !s.ice) { s.shock = 1; return 'bigzap'; } if (s.shock) return 'already'; s.shock = 1;
        if (s.up && !D) return 'thunderlamp'; return s.life ? 'zap' : 'spark';
      case 'tor-': if (s.shock) { s.shock = 0; return 'calmdown'; } return 'nozap';
      case 'ami': if (s.pal) return 'warm'; if (d.wary) return 'notyet'; if (d.fixed) return 'warm'; s.pal = 1; return 'pal';
      case 'ami-': if (!s.pal) return 'stranger'; if (D || d.trueFriend) return 'unpal'; s.pal = 0; return 'unpal';
      case 'nil': if (s.hid) return 'hidden'; if (d.fixed && e.size > 3) return 'rattle'; s.hid = 1; return 'vanish';
      case 'nil-': if (!s.hid) return 'plain'; s.hid = 0; return 'reveal';
    }
    return 'already';
  }

  // ぶつかった相手へ、性質が うつる
  function touch(from, to) {
    const out = [], f = from.s;
    if (f.fire && !to.d.water) out.push({ w: 'ig', neg: false }); else if (f.ice) { out.push({ w: 'ak', neg: false }, { w: 'ig', neg: true }); } else if (f.wet) out.push({ w: 'ak', neg: false });
    if (f.shock) out.push({ w: 'tor', neg: false }); if (f.light && !to.d.person) out.push({ w: 'lumi', neg: false });
    return out;
  }
  const text = (ev, e, tok) => ev === 'reveal' && e.kind === 'shadow7' ? '影の上に、その もちぬしが すがたを あらわした！' : (EV[ev] || { t: ev }).t.replace('{n}', e.name).replace('{w}', tok ? W[tok.w].kana : '');

  // じっけん記録
  const REC = [
    ['steam', 'しゅうっ', 'ぬれたものに、火'], ['freeze', '氷という言葉は ない', 'ぬれたものから、熱をうばう'], ['melt', '氷のもと', '凍ったものに、火'], ['sizzle', 'じゅうっ', '燃えているものに、水'], ['hotstone', '焼け石', '石に、火'], ['crack', '石のひび', '焼けた石に、水'], ['blaze', 'よく燃えるもの', '草木や ふわふわに、火'], ['skyfire', '空とぶ ちょうちん', 'ういたものに、火'], ['slam', 'ずしん！', 'うかべて、重くする'], ['sprout', 'ぐんぐん', '草木に、水'], ['boil', 'いい湯かげん', '水をたたえたものに、火'],
    ['dreamfloat', '空とぶ夢', '眠っているものを、うかべる'], ['bigballoon', '島みたい', 'とても大きなものを、うかべる'], ['burstice', '氷やぶり', '凍ったものを、大きくする'], ['icedry', '氷も 水', '凍ったものを、かわかす'], ['bloom', '花ざかり', '草木に、草木'], ['flowerhead', '頭に花', '人に、草木'], ['moss', '苔のじゅうたん', 'ぬれた石に、草木'], ['ashes', '早すぎた春', '燃えているものに、草木'], ['petrify', 'かちこち', 'いきものを、石に'], ['stonefall', '石は うかない', 'ういたいきものを、石に'], ['unstone', '石が とけた', '石になったものを、やわらかく'], ['soften', 'おもちの石', '石を、やわらかく'], ['bounce', 'ぼよーん', 'やわらかくして、うかべて、落とす'], ['petal', '石の花', '草木を、石に'],
    ['regrow', '焼けあとの芽', '焼けた草木を、なおす'], ['shatter', 'こなごな', '凍ったものを、こわす'], ['rainbow', '手のひらの虹', '光と、水'], ['jewel', '石のランプ', '石に、光'], ['icelight', '氷のシャンデリア', '凍ったものに、光'], ['dazzle', 'まぶしい！', 'とても強い光'], ['born', 'こんにちは', 'ものに、いのち'], ['forbid', 'とどかない言葉', '生まれたいのちに、ノン'], ['pal', 'ついてくる', 'ものを、なかまに'], ['bigzap', 'つたわる雷', 'ぬれたものに、雷'], ['thunderlamp', '雷雲ごっこ', 'ういたものに、雷'], ['ground', '石は 雷を しらない', '石に、雷'], ['vanish', '影だけ', 'ものを、かくす'], ['reveal', 'そこに いた', 'かくれたものを、あらわす'],
  ];
  HV.laws = { ZERO, TAG, EV, REC, make, has, match, wordsOf, targets, apply, touch, text, weight, room };
  if (typeof module !== 'undefined') module.exports = HV;
})(typeof window !== 'undefined' ? window : globalThis);
