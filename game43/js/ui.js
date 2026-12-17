/* しおまち便 ― 画面の部品（札・ボタン・案内・吹き出し・各画面） */
(function (root) {
  'use strict';
  const SM = root.SM;
  const U = SM.U;
  const UI = {};
  const $ = (id) => document.getElementById(id);
  UI.$ = $;

  UI.h = function (s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  };

  UI.init = function (handlers) {
    UI.H = handlers;
    $('b-undo').addEventListener('click', () => UI.H.undo());
    $('b-wait').addEventListener('click', () => UI.H.wait());
    $('b-go').addEventListener('click', () => UI.H.go());
    $('b-endday').addEventListener('click', () => UI.H.endDay());
    $('b-hint').addEventListener('click', () => UI.H.hint());
    $('b-sound').addEventListener('click', () => UI.H.sound());
    $('b-menu').addEventListener('click', () => UI.H.menu());
    for (const id of ['b-undo', 'b-wait', 'b-go', 'b-endday', 'b-hint', 'b-sound', 'b-menu']) {
      const el = $(id);
      el.addEventListener('mouseenter', () => UI.H.btnHover && UI.H.btnHover(id, true));
      el.addEventListener('mouseleave', () => UI.H.btnHover && UI.H.btnHover(id, false));
    }
    $('cards').addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (c) UI.H.card(c.dataset.id);
    });
    $('cards').addEventListener('mouseover', (e) => {
      const c = e.target.closest('.card');
      UI.H.cardHover(c ? c.dataset.id : null);
    });
    $('cards').addEventListener('mouseleave', () => UI.H.cardHover(null));
    $('screen').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b && UI.acts && UI.acts[b.dataset.act] && !b.disabled) { SM.Audio.play('click'); UI.acts[b.dataset.act](b.dataset.arg); }
    });
  };

  // ───────── 上の帯 ─────────
  UI.showHUD = function (on) {
    for (const id of ['topbar', 'cards', 'actions']) $(id).classList.toggle('hide', !on);
    if (!on) { $('b-endday').classList.add('hide'); UI.guide(null); UI.tip(null); }
  };
  let lastTop = '';
  UI.top = function (no, name, time, tide) {
    const k = no + name + time + tide;
    if (k === lastTop) return;
    lastTop = k;
    $('dayno').textContent = no; $('daytitle').textContent = name;
    $('clocktime').textContent = time; $('tidestate').innerHTML = tide;
  };
  UI.sound = function (muted) { $('b-sound').classList.toggle('off', muted); };

  // ───────── 依頼札 ─────────
  let lastCards = '';
  UI.cards = function (list, stampNew, goal) {
    const html = list.map((c) => {
      const cls = ['card'];
      if (!c.main) cls.push('side');
      if (c.status === 'carry') cls.push('carry');
      if (c.status === 'done') cls.push('done');
      if (c.status === 'late') cls.push('late');
      if (c.focus) cls.push('focus');
      if (stampNew && stampNew.indexOf(c.id) >= 0) cls.push('stampnew');
      let rt;
      if (c.status === 'carry') rt = '積荷 <span class="ar">→</span> <b>' + c.toName + '</b>';
      else if (c.status === 'wait') rt = '<b>' + c.fromName + '</b> <span class="ar">→</span> ' + c.toName;
      else if (c.status === 'done') rt = c.toName + ' ' + U.fmt(c.doneAt) + ' 着';
      else rt = c.toName + '（間に合わず）';
      let extra = '';
      if (c.status === 'wait' && c.ready) extra += '<div class="dl">' + U.fmt(c.ready) + ' できあがり</div>';
      if ((c.status === 'wait' || c.status === 'carry') && c.until) extra += '<div class="dl">' + U.fmt(c.until) + ' までに</div>';
      return '<div class="' + cls.join(' ') + '" data-id="' + c.id + '">' +
        '<img class="ic" src="' + SM.Art.iconURL(c.item, 32) + '" alt="">' +
        '<div class="nm">' + UI.h(c.name) + '</div><div class="rt">' + rt + '</div>' + extra +
        '<div class="tag">' + (c.main ? '本便' : '寄り道') + '</div>' +
        (c.status === 'done' ? '<div class="stamp">済</div>' : '') +
        (c.status === 'late' ? '<div class="stamp" style="border-color:#8e8476;color:#8e8476">×</div>' : '') +
        '</div>';
    }).join('') + (goal ? '<div class="goal">' + goal + '</div>' : '');
    if (html === lastCards) return;
    lastCards = html;
    $('cards').innerHTML = html;
  };
  UI.resetCards = function () { lastCards = ''; };

  // ───────── 行動ボタン ─────────
  let lastAct = '';
  UI.actions = function (a) {
    const k = JSON.stringify(a);
    if (k === lastAct) return;
    lastAct = k;
    $('b-undo').disabled = !a.undo;
    const bw = $('b-wait');
    bw.disabled = !a.wait;
    bw.innerHTML = '<span class="k">W</span>' + (a.waitLabel || '待つ');
    const go = $('b-go');
    go.disabled = !a.go;
    go.classList.toggle('ready', !!a.pulse);
    go.classList.toggle('waitmode', !!a.waitmode);
    go.innerHTML = '<span class="k">Space</span><b>' + (a.goLabel || '出航') + '</b><small id="go-sub">' + (a.sub || '') + '</small>';
  };
  UI.endDay = function (show, pulse) {
    const b = $('b-endday');
    b.classList.toggle('hide', !show);
    b.classList.toggle('pulse', !!pulse);
  };

  // ───────── 案内・吹き出し・知らせ ─────────
  let lastGuide = null;
  UI.guide = function (html, who) {
    const el = $('guide');
    if (!html) { el.classList.add('hide'); lastGuide = null; return; }
    if (html === lastGuide) return;
    lastGuide = html;
    el.classList.remove('hide');
    el.querySelector('.who').textContent = who || 'じいちゃん';
    $('guidetext').innerHTML = html;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  };
  // 案内の置き場（その日の地図で島にかぶりにくい方）と、マウスが近いときに透かす
  UI.guidePlace = function (spot) {
    const el = $('guide');
    spot = spot || { x: 14, w: 440, bottom: false };
    el.style.left = spot.x + 'px';
    el.style.maxWidth = spot.w + 'px';
    el.style.top = spot.bottom ? 'auto' : '62px';
    el.style.bottom = spot.bottom ? '158px' : 'auto';
  };
  UI.guideShown = function () { return !$('guide').classList.contains('hide'); };
  UI.guideFaint = function (x, y) {
    const el = $('guide');
    if (el.classList.contains('hide')) return;
    const m = 16;
    const near = x >= el.offsetLeft - m && x <= el.offsetLeft + el.offsetWidth + m && y >= el.offsetTop - m && y <= el.offsetTop + el.offsetHeight + m;
    el.classList.toggle('faint', near);
  };
  UI.tip = function (html, x, y) {
    const el = $('tooltip');
    if (!html) { el.classList.add('hide'); return; }
    el.innerHTML = html;
    el.classList.remove('hide');
    const w = el.offsetWidth, h = el.offsetHeight;
    const right = x < 1010 ? 1008 : 1274; // 地図の上では、右の札にかぶらないように
    let tx = x + 18, ty = y + 14;
    if (tx + w > right) tx = x - w - 14;
    if (ty + h > 712) ty = y - h - 10;
    el.style.left = U.clamp(tx, 6, 1274 - w) + 'px';
    el.style.top = U.clamp(ty, 6, 714 - h) + 'px';
  };
  UI.bubble = function (x, y, who, text, ms) {
    const el = document.createElement('div');
    el.className = 'bubble';
    el.innerHTML = (who ? '<span class="who">' + UI.h(who) + '</span>' : '') + UI.h(text);
    const bx = U.clamp(x, 120, 1160);
    let by = U.clamp(y, 90, 700);
    el.style.left = bx + 'px';
    el.style.top = by + 'px';
    $('bubbles').appendChild(el);
    // 先に出ている吹き出しと重なるなら、上（入らなければ下）へずらす
    const w = el.offsetWidth, h = el.offsetHeight;
    const others = [...$('bubbles').children].filter((o) => o !== el && !o.classList.contains('out')).map((o) => ({ x: parseFloat(o.style.left), y: parseFloat(o.style.top), w: o.offsetWidth, h: o.offsetHeight }));
    const hits = (yy) => others.some((o) => Math.abs(o.x - bx) < (o.w + w) / 2 + 6 && Math.abs(o.y - yy) < (o.h + h) / 2 + 6);
    for (let i = 0; i < 6 && hits(by); i++) by -= h + 8;
    if (by - h < 64) { by = U.clamp(y, 90, 700); for (let i = 0; i < 6 && hits(by); i++) by += h + 8; }
    el.style.top = by + 'px';
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms || 3200);
    return el;
  };
  UI.clearBubbles = function () { $('bubbles').innerHTML = ''; };
  let toastTimer = null;
  UI.toast = function (html, ms) {
    const el = $('toast');
    el.innerHTML = html;
    el.classList.remove('hide');
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hide'), ms || 2400);
  };

  // ───────── 画面（パネル）─────────
  UI.acts = null; UI.escAct = null; UI.enterAct = null;
  UI.panel = function (html, acts, opt) {
    opt = opt || {};
    const sc = $('screen');
    sc.className = opt.dim === false ? '' : 'dim';
    sc.innerHTML = html;
    UI.acts = acts || {};
    UI.escAct = opt.esc || null;
    UI.enterAct = opt.enter || null;
    UI.open = true;
    UI.kind = opt.kind || 'panel';
    if (opt.onShow) opt.onShow(sc);
  };
  UI.close = function () {
    const sc = $('screen');
    sc.className = 'hide'; sc.innerHTML = '';
    UI.acts = null; UI.open = false; UI.kind = null;
  };
  UI.key = function (k) {
    if (!UI.open) return false;
    if (k === 'Escape' && UI.escAct && UI.acts[UI.escAct]) { SM.Audio.play('click'); UI.acts[UI.escAct](); return true; }
    if ((k === 'Enter' || k === ' ') && UI.enterAct && UI.acts[UI.enterAct]) { SM.Audio.play('click'); UI.acts[UI.enterAct](); return true; }
    return true;
  };

  // タイトル
  UI.title = function (o, acts) {
    const menu = [];
    if (o.hasCur) menu.push('<button class="pbtn shu" data-act="cont">つづきから（' + o.curLabel + '）</button>');
    menu.push('<button class="pbtn' + (o.hasCur ? '' : ' shu') + '" data-act="new">' + (o.started ? 'はじめから' : 'はじめる') + '</button>');
    if (o.unlocked > 1) menu.push('<button class="pbtn" data-act="days">日をえらぶ</button>');
    const sub = '<button class="pbtn ghost" data-act="book">しおまち帳</button>' +
      '<button class="pbtn ghost" data-act="settings">設定・操作</button>';
    UI.panel(
      '<div id="title"><div class="logo">しおまち便</div><div class="sub">ななせの海と灯籠まつり</div>' +
      '<div class="menu n' + menu.length + '"><div class="main">' + menu.join('') + '</div><div class="sub2">' + sub + '</div></div>' +
      '<div class="foot">マウスだけで遊べます（キーボードも使えます）・音が出ます（M で消音）</div></div>',
      acts, { dim: false, kind: 'title', enter: o.hasCur ? 'cont' : 'new' });
  };

  // 物語のはじまり
  UI.prologue = function (acts) {
    const S = SM.S;
    UI.panel(
      '<div class="panel dayintro prologue"><div class="dn">しおまち便</div><h2>ななせの海</h2>' +
      '<div class="story">' + S.prologue.map((l) => '<p>' + l + '</p>').join('') + '</div>' +
      '<p class="quote">' + S.prologueLine + '</p>' +
      '<div class="btnrow"><button class="pbtn shu" data-act="go">便を預かる</button></div></div>',
      acts, { enter: 'go' });
  };

  // 日のはじまり
  UI.dayIntro = function (day, txt, o, acts) {
    const news = (txt.news || []).map((n) => '<div>・' + n + '</div>').join('');
    UI.panel(
      '<div class="panel dayintro"><div class="dn">' + day.title + '</div><h2>' + day.name + '</h2>' +
      '<div class="story"><p>' + txt.story + '</p></div>' +
      (news ? '<div class="new">' + news + '</div>' : '') +
      '<div class="meta">' + U.fmt(day.start) + ' 出発 ― ' + (day.id === 5 ? '月の出' : '日の入り') + ' ' + U.fmt(day.end) + ' まで' + (o.best ? '　／　これまでの最高 ' + stars(o.best) : '') + '</div>' +
      '<div class="meta starrule"><span>★ 本便を届ける</span><span>★★ 寄り道もぜんぶ</span><span>★★★ ' + (day.par ? U.fmt(day.par) + ' までに' : '') + 'ぜんぶ（じいちゃんの目安）</span></div>' +
      '<div class="btnrow">' + (o.back ? '<button class="pbtn ghost" data-act="back">もどる</button>' : '') +
      '<button class="pbtn shu" data-act="go">出航の準備をする</button></div></div>',
      acts, { enter: 'go', esc: o.back ? 'back' : null });
  };
  function stars(n, max) {
    max = max || 3;
    let s = '';
    for (let i = 0; i < max; i++) s += i < n ? '★' : '<span class="off">★</span>';
    return '<span class="stars-inline">' + s + '</span>';
  }
  UI.stars = stars;

  // 一日の結果
  UI.result = function (d, acts) {
    const rows = d.rows.map((r) => '<div class="row' + (r.ok ? '' : ' ng') + '"><img class="ic" src="' + SM.Art.iconURL(r.item, 28) + '" alt="">' +
      '<span>' + UI.h(r.name) + (r.main ? '' : ' <small style="color:#2b3f6b">寄り道</small>') + '</span><span class="st">' + r.st + '</span></div>').join('');
    const tre = d.treasures.length ? '<div class="tre">' + d.treasures.map((w) => '<span class="w"><canvas data-w="' + w.id + '" width="56" height="56"></canvas>' + w.name + '</span>').join('') + '</div>' : '';
    const btns = [];
    if (d.canNext) btns.push('<button class="pbtn shu" data-act="next">' + d.nextLabel + '</button>');
    btns.push('<button class="pbtn' + (d.canNext ? ' ghost' : ' shu') + '" data-act="retry">もう一度（前回のわたしと）</button>');
    btns.push('<button class="pbtn ghost" data-act="title">タイトルへ</button>');
    UI.panel(
      '<div class="panel result"><div class="kicker">' + d.dayTitle + '　' + d.dayName + '</div><h2>' + d.head + '</h2>' +
      '<div class="stars">' + stars(d.stars) + '</div>' +
      '<div class="starnote">' + d.starNote + '</div>' +
      '<div class="rows">' + rows + '</div>' +
      '<div class="rec"><span>すべて届け終えた時刻 <b>' + (d.finish != null ? U.fmt(d.finish) : '―') + '</b></span>' +
      (d.par ? '<span>じいちゃんなら <b>' + U.fmt(d.par) + '</b> ごろ</span>' : '') +
      (d.prevFinish != null ? '<span>前回 <b>' + U.fmt(d.prevFinish) + '</b></span>' : '') + '</div>' +
      tre +
      (d.note ? '<p class="note">' + d.note + '</p>' : '') +
      '<div class="btnrow">' + btns.join('') + '</div></div>',
      acts, {
        enter: d.canNext ? 'next' : 'retry',
        onShow: (sc) => {
          sc.querySelectorAll('canvas[data-w]').forEach((c) => { const p = SM.Art.wonderPic(c.dataset.w, 28); c.getContext('2d').drawImage(p, 0, 0, 56, 56); });
        }
      });
  };

  // メニュー
  UI.menu = function (o, acts) {
    UI.panel(
      '<div class="panel menu-panel"><h2>ひと休み</h2>' +
      '<div class="col">' +
      '<button class="pbtn shu" data-act="resume">つづける</button>' +
      '<button class="pbtn" data-act="restart">この日をはじめから</button>' +
      '<button class="pbtn ghost" data-act="book">しおまち帳</button>' +
      '<button class="pbtn ghost" data-act="settings">設定・操作</button>' +
      '<button class="pbtn ghost" data-act="title">タイトルへ</button>' +
      '</div><p class="note">進み具合は自動で保存されます。</p></div>',
      acts, { esc: 'resume' });
  };

  // 設定
  UI.settings = function (o, acts) {
    const sl = (id, label, v) => '<div class="setrow"><label for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="0" max="100" value="' + Math.round(v * 100) + '"><span class="val" id="' + id + '-v">' + Math.round(v * 100) + '</span></div>';
    UI.panel(
      '<div class="panel settings"><h2>設定・操作</h2>' +
      sl('s-vol', '全体の音量', o.vol) + sl('s-bgm', '音楽と波', o.bgmVol) + sl('s-se', '効果音', o.seVol) +
      '<div class="setrow"><label>消音</label><button class="pbtn ghost small" data-act="mute">' + (o.muted ? '音を出す' : '音を消す') + '</button></div>' +
      '<div class="setrow"><label>前回のわたし</label><button class="pbtn ghost small" data-act="ghost">' + (o.ghost ? '表示する（いま：表示）' : '表示しない（いま：非表示）') + '</button></div>' +
      '<h3>操作</h3><div class="keys">' +
      '<div>島や入り江を<kbd>クリック</kbd>…行き先をえらぶ（航路と着く時刻が出ます）　<kbd>右クリック</kbd>…えらびなおし</div>' +
      '<div>潮の暦を<kbd>クリック</kbd>・<kbd>ドラッグ</kbd>、<kbd>ホイール</kbd>、<kbd class="ar">←</kbd><kbd class="ar">→</kbd>…出航時刻を変える（<kbd>Shift</kbd>で1時間ずつ）</div>' +
      '<div><kbd>S</kbd>…★（いちばん早く着く時刻）に合わせる　<kbd>Tab</kbd>…用のある島を順にえらぶ</div>' +
      '<div><kbd>Space</kbd>…出航（航海中は早送り）　<kbd>W</kbd>…その場で待つ　<kbd>Z</kbd>…ひとつ戻す</div>' +
      '<div><kbd>H</kbd>…じいちゃんの知恵　<kbd>M</kbd>…消音　<kbd>Esc</kbd>…メニュー</div>' +
      '</div>' +
      (o.canReset ? '<h3>記録</h3><div class="setrow"><button class="pbtn ghost small" data-act="reset">記録をすべて消す</button><span class="note" id="reset-note"></span></div>' : '') +
      '<div class="btnrow"><button class="pbtn shu" data-act="back">もどる</button></div></div>',
      acts, {
        esc: 'back', enter: 'back',
        onShow: (sc) => {
          for (const [id, key] of [['s-vol', 'vol'], ['s-bgm', 'bgmVol'], ['s-se', 'seVol']]) {
            const el = sc.querySelector('#' + id);
            el.addEventListener('input', () => { sc.querySelector('#' + id + '-v').textContent = el.value; acts.vol(key, el.value / 100); });
          }
        }
      });
  };

  // しおまち帳
  UI.book = function (o, acts) {
    const items = o.items.map((w) => '<div class="item' + (w.found ? '' : ' no') + '"><canvas data-w="' + w.id + '" data-found="' + (w.found ? 1 : 0) + '" width="64" height="64"></canvas>' +
      '<div><div class="nm">' + (w.found ? w.name : '？？？') + '</div><div class="ds">' + (w.found ? w.desc : w.hint) + '</div></div></div>').join('');
    const days = o.days.map((d) => '<div class="dayrec"><span class="dt">' + d.title + '</span><span>' + d.name + '</span><span class="st">' + (d.played ? stars(d.stars) : '<span class="off">まだ</span>') + '</span>' + (d.finish != null ? '<span class="ft">最速 ' + U.fmt(d.finish) + '</span>' : '') + '</div>').join('');
    UI.panel(
      '<div class="panel book"><h2>しおまち帳</h2><p class="note">潮のふしぎ ' + o.found + ' / ' + o.items.length + '　―　潮の満ち引きが見せる、ふしぎな景色の覚え書き。</p>' +
      '<div class="grid">' + items + '</div>' +
      '<h3>便の記録</h3><div class="days">' + days + '</div>' +
      '<div class="btnrow"><button class="pbtn shu" data-act="back">もどる</button></div></div>',
      acts, {
        esc: 'back', enter: 'back',
        onShow: (sc) => {
          sc.querySelectorAll('canvas[data-w]').forEach((c) => {
            const p = SM.Art.wonderPic(c.dataset.w, 32);
            const g = c.getContext('2d');
            if (c.dataset.found === '1') g.drawImage(p, 0, 0, 64, 64);
            else { g.filter = 'grayscale(1) blur(2px)'; g.globalAlpha = 0.5; g.drawImage(p, 0, 0, 64, 64); }
          });
        }
      });
  };

  // 日をえらぶ
  UI.days = function (o, acts) {
    const btns = o.days.map((d) => '<button class="pbtn daybtn' + (d.open ? '' : ' ghost') + '" data-act="day" data-arg="' + d.id + '"' + (d.open ? '' : ' disabled') + '>' +
      '<span class="dt">' + d.title + '</span><span class="dnm">' + d.name + '</span><span class="st">' + (d.played ? stars(d.stars) : '') + '</span></button>').join('');
    UI.panel(
      '<div class="panel days-panel"><h2>日をえらぶ</h2><div class="col">' + btns + '</div>' +
      '<div class="btnrow"><button class="pbtn ghost" data-act="back">もどる</button></div></div>',
      acts, { esc: 'back' });
  };

  // 確認
  UI.confirm = function (text, yes, no, acts) {
    UI.panel('<div class="panel confirm"><p>' + text + '</p><div class="btnrow"><button class="pbtn ghost" data-act="no">' + no + '</button><button class="pbtn shu" data-act="yes">' + yes + '</button></div></div>', acts, { esc: 'no', enter: 'yes' });
  };

  // 終わり
  UI.ending = function (o, acts) {
    UI.panel(
      '<div class="panel ending"><div class="kicker">灯籠まつり</div><h2>' + o.head + '</h2>' +
      o.lines.map((l) => '<p>' + l + '</p>').join('') +
      '<div class="rec"><span>星 <b>' + o.stars + '</b> / 15</span><span>潮のふしぎ <b>' + o.wonders + '</b> / ' + o.wondersMax + '</span></div>' +
      '<p class="fin">― おわり ―</p>' +
      '<div class="btnrow"><button class="pbtn ghost" data-act="book">しおまち帳</button><button class="pbtn shu" data-act="title">タイトルへ</button></div></div>',
      acts, { enter: 'title', dim: false });
  };

  SM.UI = UI;
})(window);
