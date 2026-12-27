/* ことば帖。声が届いた時点の姿だけを使い、旅の途中で変わった世界には問い合わせない。 */
(function (root) {
  'use strict';

  const { names, scene } = root.Valley;

  // 左で選ぶ性質、右で贈る性質、取り去ったときの姿、札の短い説明。
  const words = {
    bo:  ['大きなもの', '大きくする', '小さくなった', '大きい'],
    tam: ['命があって起きているもの', '命を与えて起こす', '眠った', 'いのち'],
    gat: ['石のようにかたいもの', 'かたくする', 'かたさが消えた', 'かたい'],
    tio: ['空にあるもの', '空に浮かべる', '地上に降りた', '空に浮く'],
    mur: ['ふわふわしたもの', 'ふわふわにする', 'ふわふわが消えた', 'ふわふわ'],
    luk: ['光っているもの', '光らせる', '明かりが消えた', '光る'],
    lil: ['水や、ぬれているもの', '水を加える', '乾いた', '水・ぬれ'],
    hol: ['家やすみか', 'すみかにする', 'すみかでなくなった', 'すみか'],
    io:  ['話す人と、その人のもの', '自分のものにする', '手を放した', '自分と物'],
    pin: ['歌っているものや音を出すもの', '音を出させる', '静かになった', '歌・音'],
    yom: ['草木や、そこから取れるわら', '葉を芽吹かせる', '草木のしるしが消えた', '草木・わら'],
  };
  const gifts = { bo: '大きくなった', tam: '目を覚ました', gat: '石のようにかたくなった', tio: '空に浮かんだ', mur: 'ふわふわになった', luk: '光りだした',
    lil: 'ぬれた', hol: 'すみかになった', pin: '音を出し始めた', yom:'芽吹いた' };
  const attributes = { big: 'bo', living: 'tam', stone: 'gat', sky: 'tio', fluffy: 'mur', light: 'luk',
    water: 'lil', house: 'hol', sound: 'pin', plant:'yom' };
  const who = id => names[id] || 'だれか';
  const targetName = t => names[t.id] || names[t.before.sp] || '仲間';
  const targetsOf = e => e.targets.map(targetName).join('・') || '該当なし';
  // 旧版の mine は持ち主の有無だけ。そこから誰のものかを推測しない。
  const owner = s => s?.owner === undefined ? '' : s.owner === null ? '持ち主なし' : who(s.owner) + 'のもの';
  const subjectOf = e => e.tokens.slice(0, e.tokens.includes('ra') ? e.tokens.indexOf('ra') : e.tokens.length);
  const owns = (e,t) => t.id !== e.speaker && t.before.owner === e.speaker;
  const changedOwner = t => t.before.owner !== undefined && t.after?.owner !== undefined && t.before.owner !== t.after.owner;
  function ownership(t) {
    if (changedOwner(t)) return owner(t.before) + ' → ' + owner(t.after);
    return t.before.owner ? owner(t.before) : '';
  }
  const solo = (e, id) => {
    const tokens = subjectOf(e);
    return tokens.length === 1 && tokens[0] === id;
  };

  function create() {
    return { pages: {}, records: [], last: null };
  }

  // 予想・本人だけが押せる印・説明の閲覧は観察とは独立。
  function page(book, id) {
    return book.pages[id] || (book.pages[id] = {
      note: '', sure: false, hint: false, chosen: [], given: [], taken: [], signs: [],
    });
  }

  function hint(book, id) {
    if (book && Lang.WORDS[id]) page(book, id).hint = true;
  }

  function value(snap, attr) {
    return attr === 'big' ? snap.size : snap.a[attr];
  }
  function changedBy(t, verb) {
    if (!t.changed || !t.after) return false;
    const delta = value(t.after,verb.attr) - value(t.before,verb.attr);
    if (verb.w === 'pin' && !root.Valley.singing(verb.neg ? t.before : t.after)) return false;
    return verb.neg ? delta < 0 : delta > 0;
  }

  // 一語で指せた相手と、単純な作用で実際に変わった相手を別々に集める。
  // 例えば「ムル ラ ティオ」で雲が既に浮いていたら、雲はティオの変化には数えない。
  function collect(book, event) {
    const { tokens, kind, targets } = event;
    const { np, pred, err } = Lang.parse(tokens);
    if (err || !targets.length) return false;
    let fresh = false;
    function add(id, field, item) {
      const list = page(book, id)[field];
      if (!list.includes(item)) {
        list.push(item);
        book.last = id;
        fresh = true;
      }
    }
    const subject = np[0], verb = pred[0];
    // いくつも条件があるときは語義に還元しない。絞り込みの証拠を文ごと残す。
    // 別の並べ順でも比較でき、単語ごとの短い説明とは独立して育つ。
    if (np.length === 2) {
      const pair = np.map(c => c.w).sort().join(' ');
      const shape = np.map(c => (c.neg ? '-' : '') + c.w).sort().join(' ');
      if (['mur tio','bo tam','hol tam','bo yom','gat tio','luk tio','hol lil','bo gat'].includes(pair)) {
        for (const c of np) add(c.w, 'signs', shape);
      }
      if (np.some(c=>c.neg)) add('nu', 'signs', 'left');
    }
    if(solo(event,'yom')&&['flower','tree','scare'].every(id=>targets.some(t=>t.id===id&&t.before.a.plant))){
      add('yom','signs','straw');
      if(event.speaker==='me')add('yom','signs','tried');
    }
    if(solo(event,'yom')&&targets.length===1&&targets[0].id==='flower')add('yom','signs','flower');
    if(solo(event,'gat')&&['bell','bread'].every(id=>targets.some(t=>t.id===id)))add('gat','signs','fair');
    if(solo(event,'yom')&&pred.length===1&&verb.w==='tam'&&targets.some(t=>t.id==='flower'&&changedBy(t,verb)))
      add('tam','signs',verb.neg?'rest':'dance');
    if(event.stage>=19&&targets.some(t=>t.id==='bell'&&t.changed&&t.after.a.sound&&(t.after.a.fluffy||!t.after.a.stone)))
      add('pin','signs','muffled');
    // イオは姿に表れない。所有者IDのある記録だけを証拠にする。
    if (solo(event,'io') && targets.some(t => t.id === event.speaker)) {
      const withObject = targets.some(t => owns(event,t));
      add('io', 'signs', 'self:' + event.speaker + (withObject ? ':with' : ':alone'));
    }
    if (pred.length === 1 && verb.w === 'io') {
      for (const t of targets.filter(changedOwner)) {
        if (!verb.neg && t.after.owner === event.speaker) add('io', 'given', t.before.sp);
        if (verb.neg && t.before.owner === event.speaker) add('io', 'taken', t.before.sp);
        add('io', 'signs', 'tie:' + event.speaker + ':' + t.id + ':' + (t.after.owner || '-'));
      }
    }
    // 一つしかない作用を、別の一語で確かめたことがある場合に限り結び付ける。
    // ムル タム ラ ティオを偶然当てただけなら、ティオを理解したとは扱わない。
    if (event.stage >= 7 && np.length > 1 && pred.length === 1 && verb.w !== 'io') {
      const p = book.pages[verb.w];
      for (const t of targets) {
        if (!changedBy(t,verb)) continue;
        if (p.chosen.length || p.given.length) add(verb.w, verb.neg ? 'taken' : 'given', t.before.sp);
        else add(verb.w, 'signs', 'phrase:' + (verb.neg ? '-' : '+') + t.before.sp);
      }
    }
    if (verb?.w==='lil' && pred.length===1 && !verb.neg &&
      targets.some(t=> t.after?.a.sky && t.after.a.water && !t.before.a.water)) add('lil','signs','rain');
    if (np.length > 1 || pred.length > 1 || tokens.filter(t => t === 'nu').length > 1) return fresh;
    if (subject && !subject.neg) {
      for (const t of targets) {
        if (subject.w === 'io' ? (t.id === event.speaker || owns(event,t)) : value(t.before, subject.attr) > 0)
          add(subject.w, 'chosen', t.before.sp);
      }
      if (kind === 'look') add('ra', 'signs', 'look');
    } else if (subject?.neg) {
      add('nu', 'signs', 'left');
    }
    if (kind === 'act' && verb && verb.w !== 'io') {
      for (const t of targets) {
        if (!changedBy(t,verb)) continue;
        if (subject) add('ra', 'signs', 'act');
        if (verb.neg) add('nu', 'signs', 'right');
        add(verb.w, verb.neg ? 'taken' : 'given', t.before.sp);
      }
    }
    return fresh;
  }

  function record(book, event) {
    const { stage, speaker, tokens, kind, targets } = event;
    if (!['look', 'act', 'none'].includes(kind) || !tokens.length) return;
    for (const id of tokens) page(book, id);
    const entry = {
      stage, speaker, tokens: tokens.slice(), kind, helped: !!event.helped,
      targets: (targets || []).map(t => ({
        id: t.id, before: t.before, after: t.after || t.before, changed: !!t.changed, cant: !!t.cant,
      })),
    };
    const fresh = collect(book, entry);
    // 後で単語を知っていても、住民が見せた組み合わせは読み返せるようにする。
    const demonstration = speaker !== 'me' && stage >= 7;
    // 同じ場所、話者、文、対象、前後の姿が揃った記録だけを一枚にまとめる。
    const key = JSON.stringify(entry);
    const same = book.records.findIndex(r => r.event.stage === stage && r.event.speaker === speaker &&
      r.event.tokens.join() === tokens.join() && JSON.stringify(r.event) === key);
    const old = same < 0 ? null : book.records.splice(same, 1)[0];
    book.records.unshift({ keep: fresh || demonstration || !!old?.keep, event: old?.event || JSON.parse(key) });
    // 発見の根拠は消さない。寄り道用の紙は新しい順に80枚。
    let ordinary = 0;
    book.records = book.records.filter(r => r.keep || ++ordinary <= 80);
    if (!book.last || (book.last === 'ra' && !tokens.includes('ra'))) book.last = tokens[0];
  }

  function description(book, id) {
    if (id === 'ra') return '前は「どれに」、後ろは「どうしてほしいか」。ラを入れずに吹くと、指さして教えてくれる。';
    if (id === 'nu') return 'すぐ後ろの一語を反対にする。ヌを二枚続ければ元どおり。';
    if (id === 'io') return '話している人と、その人のものを指す。ラの後ろでは、相手を自分のものにして呼び寄せる。';
    if (id === 'lil') return '水やぬれているものを指す。水を加えると、地上ではぬれて、空からは雨が降る。';
    const p = page(book, id), [what, how] = words[id];
    if (p.given.length || p.taken.length) {
      return (p.chosen.length ? what + '。' : '') + 'ラの後ろで「' + how + '」。';
    }
    return what + 'を指す。';
  }

  const list = species => species.map(sp => names[sp]).join('と');
  const abridge = species => list(species).length <= 5 ? list(species) : names[species[0]].slice(0, 4) + '…';
  const paired = book => Object.keys(words).some(id => {
    const p = book.pages[id];
    return p && p.given.length && p.taken.length;
  });

  function ioSummary(book, p) {
    const scenes = book.records.map(r => r.event).filter(e => e.tokens.includes('io'));
    const calls = scenes.filter(e => solo(e,'io') && e.targets.some(t => t.id === e.speaker));
    const owners = calls.filter(e => e.targets.some(t => owns(e,t)));
    const speakers = new Set(calls.map(e => e.speaker));
    const moved = scenes.flatMap(e => {
      const { pred } = Lang.parse(e.tokens);
      if (pred.length !== 1 || pred[0].w !== 'io' || pred[0].neg) return [];
      return e.targets.filter(t => changedOwner(t) && t.after.owner === e.speaker);
    });
    if(owners.some(e=>e.speaker==='giant'&&e.targets.some(t=>t.id==='flower'&&owns(e,t)))&&
       moved.some(t=>t.id==='flower'&&t.before.owner==='giant'&&t.after.owner==='me'))
      return ['自分と物','同じ花がボータムの手から、きみの手へ。イオは話す人と、その人のもの。'];
    if (speakers.size > 1 && owners.length) {
      return ['自分と物', '話す人と、その人のものを指す。' + (moved.length ? 'ラの後ろでは、自分のものにできる。' : '')];
    }
    if (speakers.size > 1) return ['話す人', '話す人がかわると、指す相手もかわった。どちらも話した本人だ。'];
    const transfer = moved.find(t => t.before.owner);
    if (transfer) return ['持ち主', targetName(transfer) + 'が、' + owner(transfer.before) + 'から' + owner(transfer.after) + 'になった。'];
    const heard = owners[0] || calls[0];
    if (heard) {
      const self = who(heard.speaker);
      const things = heard.targets.filter(t => owns(heard,t));
      return [things.length ? 'ひもの先' : self, self + 'の「イオ」で、' + self +
        (things.length ? 'と' + things.map(targetName).join('・') : '') + 'が選ばれた。'];
    }
    if (moved.length) return ['ひもの先',targetName(moved[0]) + 'が' + owner(moved[0].after) + 'になった。'];
    if (p.taken.length) return ['ひも？','「ヌ イオ」で、ひもがほどけた。'];
    return null;
  }

  // 二語以上での発見は、一語での確かめとは別に、札の列を添えて伝える。
  function together(book, id, fallback) {
    const hit = book.records.find(({event:e}) => e.stage >= 7 && e.targets.length &&
      subjectOf(e).includes(id) && Lang.parse(e.tokens).np.length > 1);
    if (!hit) return fallback;
    const e = hit.event;
    return [fallback[0], '「' + Lang.kana(subjectOf(e)) + '」で選ばれたのは、' + targetsOf(e) + '。'];
  }

  // 札下の見出し・ことば帖の本文。単語を使った回数は条件にしない。
  function summary(book, id) {
    const p = book?.pages[id];
    const blank = ['', 'まだ手がかりは少ない。どんな相手が返事をするかな。'];
    if (!p) return blank;
    const { chosen, given, taken, signs } = p;
    if (id === 'ra') {
      if (!signs.includes('act')) return blank;
      return signs.includes('look')
        ? ['どれ→何', '前は「どれに」、後ろは「どうしてほしいか」。ラの前だけで吹くと、指さしになった。']
        : ['間の札', 'この札の前と後ろで、ことばの働きがちがうようだ。'];
    }
    if (id === 'nu') {
      if (signs.includes('right') && paired(book)) {
        const contrast = book.pages.luk?.taken.length && book.pages.luk.given.length ? '「ヌ ルカ」で明かりが消えた。' : '';
        return ['次を逆に', contrast + 'すぐ後ろの一語を反対にする。' + (signs.includes('left') ? '相手を選ぶときにも使えた。' : '')];
      }
      if (signs.includes('right')) {
        const id = Object.keys(words).find(k => book.pages[k]?.taken.length);
        if (id) return ['逆かな？', '「ヌ ' + Lang.WORDS[id].kana + '」で、' + names[book.pages[id].taken[0]] + 'の様子が変わった。'];
      }
      return signs.includes('left') ? ['選び方？', '相手を選ぶとき、別の札の前にあった。'] : blank;
    }
    if (id === 'io') return ioSummary(book,p) || together(book,id,blank);
    if(id==='yom'&&signs.includes('straw')){
      if(given.length)return ['草木・わら','花、木、麦わらの仲間。'+names[given[0]]+'にも芽が出た。'];
      if(signs.includes('flower')||signs.includes('bo yom')||signs.includes('-bo yom'))
        return ['草木・わら','花も木も、かかしの袖の麦わらも、土から育った仲間だ。'];
      if(signs.includes('tried'))return ['葉とわら','花と木には葉っぱ。かかしの袖には、束ねた麦わら。'];
      return ['花・木・？','花と木が揺れた。麦わらでできた、かかしまで！'];
    }
    if(id==='gat'&&signs.includes('fair'))return ['かたい','パンと鐘も一緒に選ばれた。石のようにかたいもの。'];
    if(id==='tam'&&signs.includes('rest')&&signs.includes('dance'))
      return ['いのち','花に命を贈ると踊りだした。ヌ タムで足を休められた。'];
    if(id==='pin'&&signs.includes('muffled'))return ['歌・音','鐘は音が出ても、毛に包まれるか、かたさを失うと音がこもる。'];
    if (!words[id]) return blank;
    const [what, how, removed, gloss] = words[id];
    if (id === 'hol' && chosen.includes('hut') && chosen.includes('snail')) {
      if (given.length) return [gloss,'家や、すみか。ラの後ろでは、すみかに変えられる。'];
      if (signs.includes('hol tam') || book.pages.io?.given.includes('hut'))
        return [gloss,'小屋にも、かたつむりの殻にも、中に入れるところがある。家や、すみかのこと。'];
      return ['小屋と殻','小屋とかたつむりが反応した。どこが似ているのかな？'];
    }
    if (id === 'tam' && chosen.includes('snail') && signs.includes('hol tam') &&
        book.pages.hol?.chosen.includes('hut')) {
      const contrast = book.records.some(({event:e}) => {
        const { np } = Lang.parse(e.tokens);
        return np.length === 2 && np.every(c=>!c.neg) && np.some(c=>c.w==='hol') && np.some(c=>c.w==='tam') &&
          e.targets.some(t=>t.id==='snail') && !e.targets.some(t=>t.id==='hut') &&
          book.records.some(r=>r.event.stage===e.stage && solo(r.event,'hol') && r.event.targets.some(t=>t.id==='hut'));
      });
      if (contrast) return [gloss,'「ホロ タム」では小屋が外れて、かたつむりが残った。命があって起きているもの。'];
    }
    if (id === 'bo' && chosen.length && (given.length || signs.some(s=>s.startsWith('phrase:+'))))
      return [gloss,'大きなものを指す。ラの後ろでは、もっと大きくできる。'];
    if (id === 'lil' && chosen.length && given.length) {
      if (signs.includes('rain')) return [gloss,'水や、ぬれているもの。空のものに水を加えると、雨が降った。'];
      if (taken.length) return [gloss,'水や、ぬれているもの。「ヌ リリ」で水がなくなった。'];
      return [gloss, list(given.slice(0,2)) + 'がぬれた。' + (chosen.includes('river') ? '川にもあるものだ。' : '')];
    }
    if (id === 'pin' && given.length) {
      const singing = book.records.some(({event:e}) => e.tokens.includes('pin') && e.targets.some(t=>
        t.id==='snail' && !t.before.a.sound && t.after?.a.sound && t.after.a.living));
      return [gloss, (singing ? 'かたつむりが歌いだした。' : list(given.slice(0,2)) + 'が音を出し始めた。') +
        (chosen.length ? '歌ったり、音を出したりすること。' : '')];
    }
    if (chosen.length && given.length) {
      return [gloss, what + '。ラの後ろで、' + how + 'こともできる。'];
    }
    if (chosen.length >= 2 && id !== 'mur') {
      if (id === 'gat' && chosen.includes('rock') && chosen.includes('lantern')) return [gloss, '岩と石灯籠。どちらも、石のようにかたい。'];
      return [gloss, list(chosen.slice(0, 2)) + 'が反応した。どちらも' + what + '。'];
    }
    if (given.length) {
      let label = gloss;
      if (id === 'tio' && given.length === 1 && names[given[0]].length <= 2) label = names[given[0]] + 'が浮く';
      const contrast = taken.length ? '「ヌ ' + Lang.WORDS[id].kana + '」では、' + removed + '。' : '';
      return [label, list(given.slice(0, 2)) + 'が' + gifts[id] + '。' + contrast];
    }
    if (chosen.length) return [abridge(chosen), list(chosen.slice(0, 3)) + 'が反応した。'];
    if (taken.length) return ['ヌと一緒', '「ヌ ' + Lang.WORDS[id].kana + '」で' + names[taken[0]] + (['luk', 'mur', 'gat'].includes(id) ? 'の' : 'が') + removed + '。'];
    if (signs.some(s=>s.startsWith('phrase:'))) {
      for (const {event:e} of book.records) {
        const { pred } = Lang.parse(e.tokens);
        if (pred.length !== 1 || pred[0].w !== id) continue;
        const t = e.targets.find(t=>changedBy(t,pred[0]));
        if (t) return ['', '「' + Lang.kana(e.tokens) + '」で、' + targetName(t) + '　' +
          (pred[0].neg ? removed : gifts[id]) + '。'];
      }
    }
    return together(book,id,blank);
  }

  function make(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = 'jr-' + cls;
    if (text != null) el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function button(parent, cls, text, action, label) {
    const el = make(parent, 'button', cls, text);
    el.type = 'button';
    if (label) el.setAttribute('aria-label', label);
    el.addEventListener('click', action);
    return el;
  }

  // 札の声と同じ音の山を、見出しに小さな朱の筆跡で添える。
  function tune(parent, id) {
    const canvas = make(parent, 'canvas', 'tune');
    canvas.width = 200;
    canvas.height = 48;
    const c = canvas.getContext('2d'), tune = Lang.WORDS[id].tune;
    const width = 182 / tune.reduce((n, note) => n + note[1], 0);
    let x = 8;
    c.strokeStyle = '#bc493b';
    c.lineWidth = 7;
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    tune.forEach(([pitch, duration], i) => {
      const y = 30 - pitch * 1.5;
      if (i) c.lineTo(x + width * duration * 0.38, y);
      else c.moveTo(x, y);
      x += width * duration;
      c.lineTo(x, y);
    });
    c.stroke();
  }

  function picture(parent, snap, label) {
    const canvas = make(parent, 'canvas', 'sketch');
    canvas.setAttribute('aria-label', label + names[snap.sp]);
    canvas.setAttribute('role', 'img');
    canvas.width = 336;
    canvas.height = 228;
    const c = canvas.getContext('2d');
    c.scale(2, 2);
    Art.thumb(c, snap, 0, 0, 168, 114, 1.3, { still: true });
  }

  function caption(t, event) {
    const name = names[t.id] || names[t.before.sp];
    if (event.kind === 'look') return name;
    if (!t.changed && !t.cant) {
      const { pred } = Lang.parse(event.tokens);
      if (pred.length === 1 && !pred[0].neg && pred[0].w === 'tio' && t.before.a.sky) return name + '　もう空にいた';
    }
    if (!t.changed) return name + (t.cant ? 'にはできなかった' : 'はそのまま');
    const descriptions = [];
    for (const [attr, id] of Object.entries(attributes)) {
      const delta = value(t.after, attr) - value(t.before, attr);
      if (delta > 0 && id === 'lil' && t.after.a.sky) descriptions.push('雨を降らせた');
      else if (delta > 0 && id === 'pin' && !root.Valley.singing(t.after)) descriptions.push('歌の準備はできたけれど、眠っている');
      else if (delta < 0 && id === 'pin' && !root.Valley.singing(t.before)) descriptions.push('眠ったまま、歌のしるしが消えた');
      else if (delta > 0 && id === 'pin' && t.after.a.living) descriptions.push('歌いだした');
      else if (delta) descriptions.push(delta > 0 ? gifts[id] : words[id][2]);
    }
    if (changedOwner(t)) descriptions.push(t.after.owner ? 'ひもが結ばれた' : 'ひもがほどけた');
    if (t.cant) descriptions.push('一部はできなかった');
    if (!descriptions.length) descriptions.push('元の姿に戻った');
    return name + '　' + descriptions.join('・');
  }

  // 先に選んだ相手を比べる。右側の作用は行を開いたときに見る。
  // イオだけは、同じ文でも話し手や持ち主によって結果が違うので、文全体で比べる。
  function comparisons(book, id) {
    const ties = id === 'io';
    const groups = id==='yom'?['yom','yom bo','yom nu bo']:id==='gat'?['gat','tio','gat tio','gat nu tio']:
      ['mur','tio','nu'].includes(id) ? ['mur','tio','mur tio','mur nu tio','nu tio']
      : ['hol','tam','bo'].includes(id) ? ['hol','tam','hol tam','bo','bo tam'] : [];
    const rows = new Map();
    const shown = new Set();
    for (const record of book.records.slice().reverse()) {
      const e = record.event;
      if (e.stage < 7) continue;
      const words = ties ? e.tokens : subjectOf(e);
      const phrase = words.join(' ');
      const rank = groups.indexOf(phrase);
      if (rank < 0 && !words.includes(id)) continue;
      const targets = e.targets.map(t => {
        const tie = ties && ownership(t);
        return targetName(t) + (tie ? '（' + tie + '）' : '');
      }).join('・') || '該当なし';
      const key = [e.stage, e.speaker, phrase, targets].join('/');
      if (rows.has(key)) continue;
      const first = rank >= 0 && !shown.has(rank);
      rows.set(key, { record, words, targets, rank: first ? rank : groups.length });
      shown.add(rank);
    }
    const list = [...rows.values()];
    if (!list.some(row => row.words.includes(id))) return [];
    // 表の上部に、一語ずつの指さしと二語を合わせた結果を並べる。
    return list.sort((a,b) => ties ? a.record.event.stage - b.record.event.stage
      : a.rank - b.rank || a.record.event.stage - b.record.event.stage);
  }

  let modal = null;
  function open(book, ids, onSave, initialId) {
    if (modal || !book || !ids.length) return;
    const save = () => { if (onSave) onSave(); };
    let id = [initialId, book.last, ids[0]].find(k => ids.includes(k));
    let index = 0, memoMode = false, revealed = false, comparing = false;
    const dialog = modal = document.createElement('dialog');
    dialog.id = 'b8-journal';
    dialog.setAttribute('aria-label', 'ことば帖');
    document.body.appendChild(dialog);
    function close() {
      if (!modal) return;
      dialog.close();
      dialog.remove();
      modal = null;
    }
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dialog.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Escape' && !e.isComposing) {
        e.preventDefault();
        close();
      }
    });
    dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
    const binding = make(dialog, 'div', 'binding');
    const left = make(binding, 'div', 'index');
    const cover = make(left, 'div', 'cover');
    make(cover, 'h2', 'title', 'ことば帖');
    make(cover, 'p', 'subtitle', '旅で出会った ' + ids.length + ' つのことば');
    const nav = make(left, 'nav', 'tabs');
    nav.setAttribute('aria-label', '出会ったことば');
    const buttons = new Map();
    for (const k of ids) {
      const tab = button(nav, 'tab', '', () => {
        if (k === id) return;
        id = k;
        memoMode = revealed = comparing = false;
        index = 0;
        book.last = id;
        redraw();
        save();
      });
      make(tab, 'span', 'kana', Lang.WORDS[k].kana);
      make(tab, 'span', 'label', summary(book, k)[0] || '…');
      make(tab, 'span', 'mark');
      buttons.set(k, tab);
    }

    const right = make(binding, 'div', 'page');
    const head = make(right, 'div', 'head');
    const name = make(head, 'h3', 'word');
    const hear = button(head, 'help', '意味を見る', () => {
      revealed = !revealed;
      if (revealed) {
        hint(book, id);
        save();
      }
      redraw();
    });
    const note = button(head, 'memo', 'メモ', () => {
      memoMode = !memoMode;
      redraw();
    });
    const exit = button(head, 'exit', '×', close, 'ことば帖を閉じる');
    const sheet = make(right, 'div', 'sheet');
    sheet.tabIndex = 0;

    function marks() {
      for (const [key, tab] of buttons) {
        const p = page(book, key);
        const mark = tab.lastChild;
        mark.textContent = p.sure ? '✓' : p.note ? '？' : '';
        mark.setAttribute('aria-label', p.sure ? 'わかった印' : p.note ? '予想のメモあり' : '');
        tab.setAttribute('aria-current', key === id ? 'page' : 'false');
      }
    }

    function edit(p) {
      const block = make(sheet, 'div', 'editing');
      const controls = make(block, 'div', 'controls');
      const label = make(controls, 'label', 'note-title', 'わたしのメモ');
      label.htmlFor = 'jr-thought';
      const stamp = button(controls, 'stamp', '', () => {
        p.sure = !p.sure;
        updateStamp();
        marks();
        save();
      });
      function updateStamp() {
        stamp.textContent = p.sure ? '✓ わかった' : 'わかった印をつける';
        stamp.setAttribute('aria-pressed', p.sure);
      }
      updateStamp();
      const field = make(block, 'textarea', 'field');
      field.id = label.htmlFor;
      field.placeholder = 'どんな意味かな？　予想や気づいたことを自由に書いてね。';
      field.maxLength = 240;
      field.value = p.note;
      field.addEventListener('input', () => {
        p.note = field.value;
        marks();
        save();
      });
      make(block, 'div', 'quiet', 'ここは、きみだけのページ。自動の書き込みでは変わらないよ。');
    }

    function source(event) {
      return event.speaker === 'me'
        ? (event.kind === 'look' ? '自分の指さし' : event.helped ? '自分の声（一手例）' : '自分の声')
        : who(event.speaker) + 'の声';
    }

    function sketches(event) {
      const meta = make(sheet, 'div', 'meta');
      const author = make(meta, 'strong', 'speaker', source(event));
      if (event.speaker !== 'me') author.classList.add('jr-other');
      make(meta, 'span', 'stage', scene(event.stage).name);
      const phrase = make(sheet, 'div', 'phrase');
      let pair;
      for (const w of event.tokens) {
        if (w === 'nu' && !pair) pair = make(phrase, 'div', 'bond');
        const tile = make(pair || phrase, 'span', w === id ? 'this' : 'other-word', Lang.WORDS[w].kana);
        if (w === 'ra') tile.classList.add('jr-divider');
        if (w !== 'nu') pair = null;
      }
      const figures = make(sheet, 'div', 'figures');
      if (!event.targets.length) make(figures, 'p', 'quiet', 'このときは、あてはまる相手がいなかった。');
      for (const t of event.targets) {
        const fig = make(figures, 'figure', 'figure');
        const drawings = make(fig, 'div', 'drawings');
        picture(drawings, t.before, t.changed ? '前の' : '');
        if (t.changed) {
          make(drawings, 'span', 'arrow', '→');
          picture(drawings, t.after, '後の');
        }
        const under = make(fig, 'figcaption', 'under', caption(t, event));
        const tie = ownership(t);
        if (tie) make(under, 'span', 'tie', tie);
      }
    }

    function comparison(rows) {
      for (const { record, words, targets } of rows) {
        const e = record.event;
        const row = button(sheet, 'row', '', () => {
          if (!e.tokens.includes(id)) id = words.find(w => ids.includes(w) && w !== 'nu') || id;
          index = book.records.filter(r => r.event.tokens.includes(id)).indexOf(record);
          comparing = revealed = false;
          book.last = id;
          redraw();
          save();
          sheet.focus({ preventScroll: true });
        });
        make(row, 'span', 'origin', scene(e.stage).name + '　' + source(e));
        make(row, 'strong', 'left', Lang.kana(words));
        make(row, 'span', 'targets', targets);
      }
    }

    // 前の発見と見比べやすいよう、近くの絵を直接めくれるようにする。
    function previews(log) {
      if (log.length < 2) return;
      const strip = make(sheet, 'div', 'previews');
      const start = Math.max(0, Math.min(index - 2, log.length - 5));
      for (let i = start; i < Math.min(start + 5, log.length); i++) {
        const e = log[i].event;
        const card = button(strip, 'preview', '', () => {
          index = i;
          redraw();
          sheet.querySelector('.jr-preview[aria-current="true"]').focus({ preventScroll: true });
        }, (i + 1) + ' 枚目　' + names[e.speaker] + '　' + Lang.kana(e.tokens));
        card.setAttribute('aria-current', i === index);
        const t = e.targets.find(t => t.changed) || e.targets[0];
        if (t) picture(card, t.after || t.before, '');
        else card.textContent = '…';
      }
    }

    function redraw() {
      const p = page(book, id);
      marks();
      name.textContent = Lang.WORDS[id].kana;
      tune(name, id);
      hear.textContent = revealed ? '意味を隠す' : '意味を見る';
      hear.setAttribute('aria-expanded', revealed);
      note.textContent = memoMode ? '記録へ' : 'メモ';
      note.setAttribute('aria-pressed', memoMode);
      sheet.replaceChildren();
      sheet.scrollTop = 0;
      if (!comparing || memoMode) {
        const auto = make(sheet, 'div', 'auto', summary(book, id)[1]);
        auto.setAttribute('aria-label', '自動コメント');
      }
      if (revealed) make(sheet, 'div', 'meaning', '意味　' + description(book, id));
      if (memoMode) {
        edit(p);
        return;
      }
      const log = book.records.filter(r => r.event.tokens.includes(id));
      const strip = make(sheet, 'div', 'strip');
      make(strip, 'h4', 'log-title', comparing ? (id === 'io' ? '話し手と持ち主' : '選んだ相手') : '旅のスケッチ');
      const rows = comparisons(book,id);
      if (rows.length >= 2) {
        const toggle = button(strip, 'compare', comparing ? '絵に戻る' : '見比べる', () => {
          comparing = !comparing;
          redraw();
          sheet.querySelector('.jr-compare').focus({ preventScroll: true });
        });
        toggle.setAttribute('aria-pressed',comparing);
        if (comparing) {
          strip.classList.add('jr-sticky');
          return comparison(rows);
        }
      }
      if (!log.length) {
        make(sheet, 'p', 'quiet', 'ことばを吹いたときの絵が、ここに残るよ。');
      } else {
        const switcher = make(strip, 'div', 'switcher');
        function step(d) {
          index = (index + d + log.length) % log.length;
          redraw();
          sheet.querySelector(d < 0 ? '.jr-prev' : '.jr-next').focus({ preventScroll: true });
        }
        const prev = button(switcher, 'prev', '‹', () => step(-1), '新しいスケッチ');
        const count = make(switcher, 'span', 'count', (index + 1) + ' / ' + log.length);
        count.setAttribute('aria-live', 'polite');
        const next = button(switcher, 'next', '›', () => step(1), '前のスケッチ');
        prev.disabled = next.disabled = log.length < 2;
        sketches(log[index].event);
        previews(log);
      }
      const facts = make(sheet, 'div', 'foot');
      if (p.hint) make(facts, 'span', 'checked', '意味を確認した');
      if (p.sure || p.note) make(facts, 'span', 'mine', (p.sure ? '✓ わかった' : 'わたしの予想') + (p.note ? '　' + p.note : ''));
    }

    redraw();
    dialog.showModal();
    exit.focus({ preventScroll: true });
    buttons.get(id).scrollIntoView({ block: 'nearest' });
  }

  root.Journal = {
    create, record, hint, owner, open, isOpen: () => !!modal,
    short: (book, id) => summary(book, id)[0],
    comment: (book, id) => summary(book, id)[1],
  };
})(window);
