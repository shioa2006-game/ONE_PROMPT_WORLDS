/* 魔法の規則だけを書いたファイル。描画にも物語にも依存しない。
 *
 * 第一の決まり：魔法は、つくらない。うつすだけ。
 *   ものは「しずく」を持つ。しずくは [もとの持ち主, 札] の組。
 *   札 0=ふつう（鈴で返る） 1=金の札（うつせない） 2=持ち主どうしで入れかわったもの（うつせるが、鈴では返らない）
 *   どの魔法も、しずくの置き場所を変えるだけで、数は決して増減しない。
 * また貸し禁止：金の札（他の魔法使いの借りもの）のしずくは、うつせない。かえすことだけできる。
 */
(function (root) {
  'use strict';
  const KM = root.KM = root.KM || {};
  KM.QS = ['L', 'H', 'W', 'S'];
  KM.Q = {
    L: { name: 'ひかり', col: '#ffd45e', deep: '#e29a1f' },
    H: { name: 'ぬくもり', col: '#ff8f5e', deep: '#d9502e' },
    W: { name: 'おもさ', col: '#9d94ee', deep: '#5b50b8' },
    S: { name: 'こえ', col: '#67d8c0', deep: '#1f9784' }
  };
  KM.WORDS = {
    tika: { say: 'ティカ', mean: 'ひかり', kind: 'q', q: 'L', eg: 'ランプの ひかりを、花へ', notes: [72, 79] },
    horma: { say: 'ホルマ', mean: 'ぬくもり', kind: 'q', q: 'H', eg: 'かまどの ぬくもりを、パン生地へ', notes: [65, 69] },
    dorum: { say: 'ドルム', mean: 'おもさ', kind: 'q', q: 'W', eg: 'だれかの おもさを、ほかの なにかへ', notes: [60, 55] },
    riran: { say: 'リラン', mean: 'こえ', kind: 'q', q: 'S', eg: 'だれかの こえを、声のない ものへ', notes: [76, 74] },
    sura: { say: 'スーラ', mean: 'うつれ', kind: 'v', v: 'move', eg: '一回で ひとしずく、こちらから あちらへ', notes: [76, 79, 84] },
    kurura: { say: 'クルラ', mean: 'いれかわれ', kind: 'v', v: 'swap', eg: 'ふたつの ものの 中身を、まるごと とりかえる', notes: [79, 74, 79] },
    nosta: { say: 'ノスタ', mean: 'かえれ', kind: 'v', v: 'home', eg: '借りられていた ものを、ほんとうの 持ち主へ', notes: [77, 74, 76] }
  };
  KM.WORD_ORDER = ['tika', 'horma', 'dorum', 'riran', 'sura', 'kurura', 'nosta'];
  KM.wordOfQ = q => Object.keys(KM.WORDS).find(w => KM.WORDS[w].q === q);

  KM.has = w => KM.S.words.includes(w);
  KM.drops = (id, q) => (KM.S.d[id] && KM.S.d[id][q]) || [];
  KM.lv = (id, q) => KM.drops(id, q).length;
  KM.baseLv = (id, q) => { const b = (KM.things[id].base || {})[q]; return b === undefined ? (q === 'H' || q === 'W' ? 1 : 0) : b; };
  KM.cap = (id, q) => { const c = KM.things[id] && KM.things[id].cap; return c && c[q] !== undefined ? c[q] : 3; };
  KM.nm = id => { const t = KM.things[id]; if (!t) return '？？？'; return typeof t.name === 'function' ? t.name() : t.name; };
  // 声のもとの持ち主（いちばん新しい声が表に出る）
  KM.voiceOf = id => { const s = KM.drops(id, 'S'); return s.length ? s[s.length - 1][0] : null; };
  KM.lightFrom = id => { const s = KM.drops(id, 'L'); return s.length ? s[s.length - 1][0] : null; };

  // ---- 呪文 ----
  KM.spellReady = sp => sp.q.length > 0 && !!sp.v;
  KM.incant = sp => [...sp.q.map(q => KM.WORDS[KM.wordOfQ(q)].say), sp.v ? KM.WORDS[sp.v].say : null].filter(Boolean).join('・');

  // 自動翻訳：組み立てた呪文と指し示しを、日本語の一文にする（結果の予告はしない）
  KM.translate = (sp, src, dst) => {
    const two = sp.q.length === 2 && sp.q[0] === sp.q[1] && sp.v !== 'kurura' && sp.v !== 'nosta', q = sp.q.length ? [...new Set(sp.q)].map(x => KM.Q[x].name).join('と ') + (two ? 'を ふたしずく' : '') : '（なに）';
    const a = src ? KM.nm(src) : '（なにか）', b = dst ? KM.nm(dst) : '（どこか）';
    if (!sp.v) return sp.q.length ? `${q}${two ? '' : 'を'}、（どうする？）` : '';
    if (sp.v === 'sura') return `${a}の ${q}${two ? '' : 'を'}、${b}へ うつす`;
    if (sp.v === 'kurura') return `${a}と ${b}の ${q}を、いれかえる`;
    if (sp.v === 'nosta') return KM.F('nostaKnown') ? `${a}が 借りている ${q}よ、持ち主へ かえれ` : `${a}の ${q}よ、？？？`;
    return '';
  };

  // ---- 魔法を発動する ----
  // 返り値 { ok, why, moves:[{q,from,to,drop}] }。S を直接書きかえる。
  const topFree = arr => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i][1] !== 1) return i; return -1; };
  KM.canChant = () => KM.lv('noe', 'S') > 0;
  KM.cast = (sp, src, dst, npc) => {
    const S = KM.S, bad = (why, q) => ({ ok: false, why, q, moves: [] });
    if (!npc && !KM.canChant()) return bad('novoice');
    if (!KM.spellReady(sp)) return bad('spell');
    if (!src || !S.d[src]) return bad('nosrc');
    const verb = KM.WORDS[sp.v].v;
    if (verb !== 'home') { if (!dst || !S.d[dst]) return bad('nodst'); if (dst === src) return bad('same'); }
    const moves = []; let why = null, whyQ = null;
    for (const q of verb === 'move' ? sp.q : new Set(sp.q)) { // 「うつれ」だけは、おなじ言葉を重ねると ふたしずく うつる
      const A = S.d[src][q], B = dst ? S.d[dst][q] : null;
      const fail = w => { if (!why) { why = w; whyQ = q; } };
      if (verb === 'move') {
        const i = topFree(A);
        if (i < 0) { fail(A.length ? 'tagged' : 'empty'); continue; }
        if (B.length >= KM.cap(dst, q)) { fail('full'); continue; }
        const [dr] = A.splice(i, 1); B.push(dr); moves.push({ q, from: src, to: dst, drop: dr });
      } else if (verb === 'swap') {
        const a = A.filter(x => x[1] !== 1), b = B.filter(x => x[1] !== 1), ta = A.filter(x => x[1] === 1), tb = B.filter(x => x[1] === 1);
        if (!a.length && !b.length) { fail(ta.length || tb.length ? 'tagged' : 'empty'); continue; }
        S.d[src][q] = ta.concat(b); S.d[dst][q] = tb.concat(a);
        a.forEach(d => moves.push({ q, from: src, to: dst, drop: d })); b.forEach(d => moves.push({ q, from: dst, to: src, drop: d }));
      } else {
        const go = A.filter(x => x[0] !== src);
        if (!go.length) { fail(A.length ? 'own' : 'empty'); continue; }
        S.d[src][q] = A.filter(x => x[0] === src);
        go.forEach(d => { d[1] = 0; if (S.d[d[0]]) S.d[d[0]][q].push(d); moves.push({ q, from: src, to: d[0], drop: d }); });
      }
    }
    if (!moves.length) return bad(why || 'empty', whyQ);
    S.casts++;
    return { ok: true, moves, why, q: whyQ, home: verb === 'home' };
  };

  // おかえしの鈴：自分が動かしたしずく（札のないもの）を、すべて元の持ち主へ
  KM.returnAll = () => {
    const S = KM.S, moves = [];
    for (const id in S.d) for (const q of KM.QS) {
      const A = S.d[id][q], go = A.filter(x => !x[1] && x[0] !== id && S.d[x[0]]);
      if (!go.length) continue;
      S.d[id][q] = A.filter(x => !go.includes(x));
      go.forEach(d => moves.push({ q, from: id, to: d[0], drop: d }));
    }
    moves.forEach(m => S.d[m.to][m.q].push(m.drop));
    return moves;
  };
  KM.borrowedCount = () => { let n = 0; for (const id in KM.S.d) for (const q of KM.QS) for (const x of KM.S.d[id][q]) if (!x[1] && x[0] !== id && KM.S.d[x[0]]) n++; return n; };
  KM.totalDrops = () => { let n = 0; for (const id in KM.S.d) for (const q of KM.QS) n += KM.S.d[id][q].length; return n; };

  // ---- 現象（どんなものにも同じ規則であてはまる） ----
  // 性質の量から、起きている現象を読みとる
  KM.phenomena = (id, lv = KM.lv) => {
    const l = lv(id, 'L'), h = lv(id, 'H'), w = lv(id, 'W'), s = lv(id, 'S'), b = q => KM.baseLv(id, q), out = [];
    if (l > b('L')) out.push(l >= 3 ? 'dazzle' : 'glow');
    if (l === 0 && b('L') > 0) out.push('dark');
    if (h === 0 && b('H') > 0) out.push('freeze');
    if (h > 0 && b('H') === 0) out.push('melt');
    if (h > b('H') && b('H') > 0) out.push(h >= 3 ? 'hot' : 'warm');
    if (w === 0 && b('W') > 0) out.push('float');
    if (w > b('W')) out.push(w >= 3 ? 'crush' : 'heavy');
    if (s === 0 && b('S') > 0) out.push('mute');
    if (s > 0 && b('S') === 0) out.push('speak');
    const vs = new Set(KM.drops(id, 'S').map(x => x[0]));
    if (vs.size >= 2) out.push('chorus'); else if (s > 0 && b('S') > 0 && !vs.has(id)) out.push('othervoice');
    const moved = KM.QS.some(q => lv(id, q) !== b(q));
    if (moved) {
      if (l > 0 && w === 0) out.push('star');
      if (l > 0 && h === 0) out.push('rainbow');
      if (l >= 2 && h >= 2 && (l > b('L') || h > b('H'))) out.push('flame');
      if (l >= 2 && s >= 2) out.push('spark');
      if (w === 0 && s > 0) out.push('skysong');
      if (w >= 3 && s >= 2) out.push('rumble');
    }
    return out;
  };
  KM.PHENO = {
    glow: ['ひかる もの', 'ひかりを もらうと、なんでも ひかる。'],
    dazzle: ['まぶしい もの', 'ひかりが 三しずく。目を あけて いられない。'],
    dark: ['きえた あかり', 'ひかりを ぜんぶ あげると、まっくらに なる。'],
    warm: ['ぽかぽか', 'ぬくもりを すこし もらうと、ぽかぽかする。'],
    hot: ['ゆげが でる', 'ぬくもりが 三しずく。ゆげが でるほど あつい。'],
    freeze: ['こおる', 'ぬくもりを ぜんぶ とると、こおりつく。'],
    melt: ['とける', 'こおった ものに ぬくもりを あげると、とける。'],
    float: ['うかぶ', 'おもさを ぜんぶ とると、ふわりと うかぶ。'],
    heavy: ['ずっしり', 'おもさを もらうと、ずっしり しずむ。'],
    crush: ['ずしん！', 'おもさが 三しずく。じめんが へこむ。'],
    speak: ['しゃべる もの', '声の ない ものも、こえを もらうと しゃべりだす。'],
    mute: ['こえが でない', 'こえを あげると、口を うごかしても 音に ならない。'],
    othervoice: ['ひとの こえ', 'こえは、もとの 持ち主の くせを おぼえている。'],
    chorus: ['ふたいろの こえ', 'ちがう こえが ふたつ 入ると、いっしょに ひびく。'],
    rainbow: ['こおりの にじ', 'こおった ものが ひかると、まわりに 虹が でる。'],
    flame: ['まほうの ほのお', 'ひかりと ぬくもりが たっぷり あると、ほのおに なる。'],
    spark: ['ぱちぱち 火花', 'おおきな こえと つよい ひかりが あわさると、はじける。'],
    skysong: ['そらから うた', 'うかんだ ものの こえは、風にのって よく ひびく。'],
    rumble: ['じひびき', 'おもい ものが 大声を だすと、じめんが ゆれる。'],
    star: ['かるくて ひかる もの', 'きれい。…でも、これを なんと 呼ぶのか、だれも しらない。']
  };
  KM.PHENO_ORDER = ['glow', 'dazzle', 'dark', 'warm', 'hot', 'freeze', 'melt', 'float', 'heavy', 'crush', 'speak', 'mute', 'othervoice', 'chorus', 'rainbow', 'flame', 'spark', 'skysong', 'rumble', 'star'];
  if (typeof module !== 'undefined') module.exports = KM;
})(typeof window !== 'undefined' ? window : globalThis);
