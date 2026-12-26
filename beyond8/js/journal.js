/* ことば帖。声が届いた時点の姿だけを使い、旅の途中で変わった世界には問い合わせない。 */
(function (root) {
  'use strict';

  const { names, stages } = root.Valley;

  // 左で選ぶ性質、右で贈る性質、取り去ったときの姿、札の短い説明。
  const words = {
    bo:  ['大きなもの', '大きくする', '小さくなった', '大きい'],
    tam: ['命があって起きているもの', '命を与えて起こす', '眠った', 'いのち'],
    gat: ['石のようにかたいもの', 'かたくする', 'かたさが消えた', 'かたい'],
    tio: ['空にあるもの', '空に浮かべる', '地上に降りた', '空に浮く'],
    mur: ['ふわふわしたもの', 'ふわふわにする', 'ふわふわが消えた', 'ふわふわ'],
    luk: ['光っているもの', '光らせる', '明かりが消えた', '光る'],
  };
  const gifts = { bo: '大きくなった', tam: '目を覚ました', gat: '石のようにかたくなった', tio: '空に浮かんだ', mur: 'ふわふわになった', luk: '光りだした' };
  const attributes = { big: 'bo', living: 'tam', stone: 'gat', sky: 'tio', fluffy: 'mur', light: 'luk' };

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

  // 一語で指せた相手と、単純な作用で実際に変わった相手を別々に集める。
  // 例えば「ムル ラ ティオ」で雲が既に浮いていたら、雲はティオの変化には数えない。
  function collect(book, event) {
    const { tokens, kind, targets } = event;
    const { np, pred, err } = Lang.parse(tokens);
    if (err || !targets.length || np.length > 1 || pred.length > 1 || tokens.filter(t => t === 'nu').length > 1) return false;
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
    if (subject && !subject.neg) {
      for (const t of targets) {
        if (value(t.before, subject.attr) > 0) add(subject.w, 'chosen', t.before.sp);
      }
      if (kind === 'look') add('ra', 'signs', 'look');
    } else if (subject?.neg) {
      add('nu', 'signs', 'left');
    }
    if (kind === 'act' && verb) {
      for (const t of targets) {
        if (!t.changed || !t.after) continue;
        const delta = value(t.after, verb.attr) - value(t.before, verb.attr);
        if (verb.neg ? delta >= 0 : delta <= 0) continue;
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
        id: t.id, before: t.before, after: t.changed ? t.after : null, changed: !!t.changed, cant: !!t.cant,
      })),
    };
    const fresh = collect(book, entry);
    // 同じ場所、話者、文、対象、前後の姿が揃った記録だけを一枚にまとめる。
    const key = JSON.stringify(entry);
    const same = book.records.findIndex(r => r.event.stage === stage && r.event.speaker === speaker &&
      r.event.tokens.join() === tokens.join() && JSON.stringify(r.event) === key);
    const old = same < 0 ? null : book.records.splice(same, 1)[0];
    book.records.unshift(old || { keep: fresh, event: JSON.parse(key) });
    // 発見の根拠は消さない。寄り道用の紙は新しい順に80枚。
    let ordinary = 0;
    book.records = book.records.filter(r => r.keep || ++ordinary <= 80);
    if (!book.last || (book.last === 'ra' && !tokens.includes('ra'))) book.last = tokens[0];
  }

  function description(book, id) {
    if (id === 'ra') return '前は「どれに」、後ろは「どうしてほしいか」。ラを入れずに吹くと、指さして教えてくれる。';
    if (id === 'nu') return 'すぐ後ろの一語を反対にする。ヌを二枚続ければ元どおり。';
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
    if (!words[id]) return blank;
    const [what, how, removed, gloss] = words[id];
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
    return blank;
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
      if (delta) descriptions.push(delta > 0 ? gifts[id] : words[id][2]);
    }
    if (t.cant) descriptions.push('一部はできなかった');
    if (!descriptions.length) descriptions.push('元の姿に戻った');
    return name + '　' + descriptions.join('・');
  }

  let modal = null;
  function open(book, ids, onSave, initialId) {
    if (modal || !book || !ids.length) return;
    const save = () => { if (onSave) onSave(); };
    let id = [initialId, book.last, ids[0]].find(k => ids.includes(k));
    let index = 0, memoMode = false, revealed = false;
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
        memoMode = revealed = false;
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

    function sketches(event) {
      const source = event.speaker === 'me'
        ? (event.kind === 'look' ? '自分の指さし' : event.helped ? '自分の声（一手例）' : '自分の声')
        : names[event.speaker] + 'の声';
      const meta = make(sheet, 'div', 'meta');
      const author = make(meta, 'strong', 'speaker', source);
      if (event.speaker !== 'me') author.classList.add('jr-other');
      make(meta, 'span', 'stage', stages[event.stage].name);
      const phrase = make(sheet, 'div', 'phrase');
      for (const w of event.tokens) make(phrase, 'span', w === id ? 'this' : 'other-word', Lang.WORDS[w].kana);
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
        make(fig, 'figcaption', 'under', caption(t, event));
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
      const auto = make(sheet, 'div', 'auto', summary(book, id)[1]);
      auto.setAttribute('aria-label', '自動コメント');
      if (revealed) make(sheet, 'div', 'meaning', '意味　' + description(book, id));
      if (memoMode) {
        edit(p);
        return;
      }
      const log = book.records.filter(r => r.event.tokens.includes(id));
      const strip = make(sheet, 'div', 'strip');
      make(strip, 'h4', 'log-title', '旅のスケッチ');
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
    create, record, hint, open, isOpen: () => !!modal,
    short: (book, id) => summary(book, id)[0],
    comment: (book, id) => summary(book, id)[1],
  };
})(window);
