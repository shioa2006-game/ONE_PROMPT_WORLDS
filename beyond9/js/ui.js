/* 画面の部品：呪文のパネル、会話、札、ふきだし、知らせ */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, G = HV.stage, W = HV.world, L = HV.laws, $ = HV.$, el = HV.el, U = HV.ui = {}; const WD = HV.WORDS, INK = P.INK;
  const esc = s => String(s).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); U.esc = esc;
  const se = n => HV.audio.se(n);
  const SVOICE = '<svg viewBox="0 0 24 24" class="gl" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" fill="none" stroke="#c0502a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  // ---- 呪文の いまの かたち ----
  const Q = HV.sp = { who: null, fx: [], to: null, focus: 'fx' };
  U.clearSpell = keep => { if (!keep) Q.who = null; Q.fx = []; Q.to = null; Q.focus = 'fx'; Q.pop = null; U.refresh(); };
  U.spell = () => ({ who: Q.who && (Q.who.id ? { id: Q.who.id } : { sel: Q.who.sel.slice() }), fx: Q.fx.slice(), to: Q.to });
  U.cost = () => (Q.who && Q.who.sel ? Q.who.sel.length : 0) + Q.fx.length;
  U.needTo = () => HV.lang.read(Q.fx).list.some(t => t.w === 'vel' && !t.neg) && targets().some(e => !e.d.wheel);
  const pool = () => W.ents.filter(e => !e.gone && !e.ghost && !e.down && !e.noPick), targets = () => Q.who ? L.targets(pool(), Q.who) : []; U.targets = targets; U.pool = pool;
  const chip = (t, i, arr, mode) => { const neg = arr[i - 1] === 'non', w = WD[t], r = mode === 'who' ? (neg ? w.nas : w.as) : (neg ? w.ncmd : w.cmd); return `<span class="chip" data-m="${mode}" data-i="${i}" style="--h:${w.hue}">${P.svg(t)}<b>${w.kana}</b><small>${t === 'non' ? '逆に' : r}</small></span>`; };

  U.init = () => {
    $('#tools').innerHTML = ['map:地図', 'book:魔法書', 'opt:設定'].map(q => { const [k, n] = q.split(':'); return `<button type="button" class="tool" data-k="${k}">${ICON[k]}<span>${n}</span><i hidden></i></button>`; }).join('');
    $('#tools').onclick = e => { const b = e.target.closest('.tool'); if (!b || HV.busy()) return; se('open'); const k = b.dataset.k; if (k === 'map') HV.book.map(); else if (k === 'book') HV.book.open(); else HV.book.opt(); };
    $('#where').onclick = () => { if (!HV.busy() && HV.book) { se('open'); HV.book.guide(); } };
    $('#panel').innerHTML = `<div class="stat"></div><div class="mid"><div class="r1"><div class="box who" data-b="who"></div><div class="box fx" data-b="fx"></div><div class="box to" data-b="to" hidden></div><button type="button" class="cast"><b>となえる</b><small></small></button></div><div class="tr"></div><div class="tiles"></div></div><div class="side"></div>`;
    $('#panel').onclick = panelClick; document.addEventListener('keydown', key);
    $('#card').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'x') { se('tap'); U.closeCard(); return; } if (HV.busy()) return; HV.play.cardAct(a, U.cardOf, b.dataset.w); };
    $('#talk').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.t === 'log') { U.showLog(); e.stopPropagation(); return; } if (b && b.dataset.t === 'ff') { U.ff = !U.ff; b.classList.toggle('on', U.ff); if (U.ff && U._next) U._next(); return; } if (b && b.dataset.c) { U._pick && U._pick(+b.dataset.c); return; } if (U._next) U._next(); };
    if (window.ResizeObserver) new ResizeObserver(() => G.resize()).observe($('#panel'));
  };
  const ICON = U.ICON = { del: '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6zM12 9.500l5 5M17 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>', book: '<svg viewBox="0 0 24 24"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>', opt: '<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="7" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="17" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10H9" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/></svg>', hist: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3.500 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', breath: '<svg viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3M3 19h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', bag: '<svg viewBox="0 0 24 24"><path d="M8 8V6a4 4 0 018 0v2M5 8h14l1 12H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', flag: '<svg viewBox="0 0 24 24"><path d="M6 21V4h12l-3 4 3 4H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', run: '<svg viewBox="0 0 24 24"><path d="M4 12h12M11 6l6 6-6 6M20 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  function key(e) { if (e.key === 'Enter' || e.key === ' ') { if (!$('#talk').hidden) { e.preventDefault(); if (U._next) U._next(); return; } if (!$('#over').hidden) return; if (e.key === 'Enter' && !HV.busy()) { const b = $('.cast'); if (b && !b.disabled) b.click(); } } if (e.key === 'Backspace' && !HV.busy() && $('#over').hidden) del(); if (e.key === 'Escape') { const x = $('#over [data-x]'); if (x) x.click(); else U.closeCard(); } }
  function del() { const a = Q.focus === 'who' && Q.who && Q.who.sel ? Q.who.sel : Q.fx; if (a.length) { a.pop(); se('del'); } else if (Q.who) { Q.who = null; se('del'); } Q.pop = null; if (!U.needTo()) { Q.to = null; if (Q.focus === 'to') Q.focus = 'fx'; } U.refresh(); HV.play.preview(); }
  U.del = del;
  function panelClick(e) {
    const pop = e.target.closest('[data-p]'); if (HV.busy()) return;
    if (pop) { const { m, i } = Q.pop, a = m === 'who' ? Q.who.sel : Q.fx, k = pop.dataset.p; e.stopPropagation(); if (k === 'x') a.splice(i, 1); else { const j = i + (k === 'l' ? -1 : 1); if (j >= 0 && j < a.length) { [a[i], a[j]] = [a[j], a[i]]; Q.pop = { m, i: j }; se('tap'); U.refresh(); HV.play.preview(); return; } } Q.pop = null; se('del'); if (!U.needTo()) Q.to = null; U.refresh(); HV.play.preview(); return; }
    const ch = e.target.closest('.chip'); if (ch && ch.dataset.i !== undefined) { const m = ch.dataset.m, i = +ch.dataset.i; Q.pop = Q.pop && Q.pop.m === m && Q.pop.i === i ? null : { m, i }; Q.focus = m; se('tap'); U.refresh(); return; }
    const sw = e.target.closest('[data-sw]'); if (sw) { se('tap'); if (sw.dataset.sw === 'sel') { Q.who = { sel: [] }; Q.focus = 'who'; } else { Q.who = null; Q.focus = 'fx'; } Q.to = null; U.closeCard(); U.refresh(); HV.play.preview(); return; }
    const bx = e.target.closest('[data-b]'); if (bx) { const b = bx.dataset.b; if (b === 'who' && !(Q.who && Q.who.sel)) { U.tip('ものを さわると、それが「どれを」に入る。'); return; } Q.focus = b; Q.pop = null; se('tap'); U.refresh(); return; }
    const tl = e.target.closest('.tile'); if (tl) { tile(tl.dataset.w); return; }
    const ct = e.target.closest('.cast'); if (ct) { if (ct.dataset.no) { se('ng'); U.tip(ct.dataset.no); return; } HV.play.cast(); return; }
    const s = e.target.closest('[data-s]'); if (s) { const k = s.dataset.s; if (k === 'del') { del(); return; } if (k === 'clear') { se('del'); U.clearSpell(); HV.play.preview(); return; } HV.play.side(k); }
  }
  function tile(w) {
    const S = HV.S, hero = HV.gear.hero(S), max = W.fighting ? HV.bt.breath : hero.breath; if (Q.focus === 'to') Q.focus = 'fx';
    if (U.cost() >= max) { se('ng'); U.tip(`ひと息で 唱えられるのは、${max}語まで。`); return; } if (W.fighting && HV.bt.eaten[w]) { se('ng'); U.tip(`「${WD[w].kana}」の字は、食べられている！`); return; }
    const a = Q.focus === 'who' && Q.who && Q.who.sel ? Q.who.sel : Q.fx; a.push(w); Q.pop = null; HV.audio.word(w, a[a.length - 2] === 'non'); if (Q.focus !== 'who' && w === 'vel' && a[a.length - 2] !== 'non' && U.needTo() && !Q.to) { Q.focus = 'to'; U.tip('どこへ 飛ばす？ 行き先を さわって。'); } U.closeCard(); U.refresh(); HV.play.preview();
  }
  const ER = { breath: m => `ひと息で 唱えられるのは ${m}語まで。`, voice: () => '声が 足りない。「息をつく」で ととのえよう。', eaten: () => '食べられた字が、まじっている！' };
  // ---- パネルを描きなおす ----
  const there = i => { const e = W.get(i); return !!e && !e.gone; };
  U.refresh = () => {
    const pn = $('#panel'), S = HV.S; if (!pn || !pn.firstChild) return; if (Q.who && Q.who.id && !there(Q.who.id)) { Q.who = null; Q.marks = []; } if (Q.to && !there(Q.to)) Q.to = null; const f = W.fighting, b = HV.bt, busy = HV.busy(); pn.classList.toggle('busy', busy); $('#app').classList.toggle('fight', !!f); $('#tools').classList.toggle('off', !!f); if (!S.words.length) pn.classList.add('none'); else pn.classList.remove('none');
    const hero = HV.gear.hero(S), max = f ? b.breath : hero.breath, cost = U.cost(), T = targets(), who = Q.who, sel = who && who.sel;
    const pop = m => Q.pop && Q.pop.m === m ? `<span class="pop"><button data-p="l">◀</button><button data-p="x">けす</button><button data-p="r">▶</button></span>` : '';
    const canSel = HV.F('sel'), e0 = who && who.id && W.get(who.id);
    $('.who', pn).innerHTML = `<label>どれを</label><div class="in">${sel ? (sel.length ? sel.map((t, i) => chip(t, i, sel, 'who')).join('') : '<em>なにもかも</em>') : e0 ? `<span class="pt${e0.name.length > 5 ? ' lg' : ''}">☞ ${esc(e0.name)}</span>` : `<em>${canSel ? 'さわって えらぶ' : 'ものを さわる'}</em>`}${pop('who')}</div>${canSel ? `<button type="button" class="sw" data-sw="${sel ? 'pt' : 'sel'}">${sel ? '☞ ゆびさす' : '言葉で えらぶ'}</button>` : ''}`;
    $('.fx', pn).innerHTML = `<label>どうする</label><div class="in">${Q.fx.length ? Q.fx.map((t, i) => chip(t, i, Q.fx, 'fx')).join('') : '<em>言葉を ならべる</em>'}${pop('fx')}</div>`;
    const need = U.needTo(), tb = $('.to', pn); tb.hidden = !need; tb.innerHTML = `<label>どこへ</label><div class="in">${Q.to && W.get(Q.to) ? `<span class="pt">☞ ${esc(W.get(Q.to).name)}</span>` : '<em>行き先を さわる</em>'}</div>`;
    ['who', 'fx', 'to'].forEach(k => $('.' + k, pn).classList.toggle('on', Q.focus === k && (k !== 'who' || !!sel)));
    // 訳：言っている内容まで。結果は言わない
    const w1 = !who ? '' : sel ? HV.lang.phrase(sel) : e0 ? e0.name : '', d1 = HV.lang.deed(Q.fx, Q.to && W.get(Q.to) ? W.get(Q.to).name : ''); let ln = '';
    if (w1 || d1) ln = `「<b>${esc(w1 || '……')}</b>を、<b>${esc(d1 || '……')}</b>」`; const cnt = sel ? `<i class="cnt">${T.length ? T.length + 'つに 当てはまる' : '当てはまるものが ない'}</i>` : '';
    const co = !busy && HV.story && HV.story.coach ? HV.story.coach() : ''; $('.tr', pn).innerHTML = (co ? `<span class="co">${esc(co)}</span>` : '') + (ln ? `<span class="ln">${ln}</span>` : co && ' ' || `<span class="dim">${f ? 'フィンの番。だれに、どんな言葉を かける？' : S.words.length ? 'ものを さわって、言葉を ならべてみよう。' : ''}</span>`) + cnt;
    const mode = Q.focus === 'who' && sel ? 'who' : 'fx', arr = mode === 'who' ? sel : Q.fx, neg = arr[arr.length - 1] === 'non'; $('.tiles', pn).dataset.m = mode;
    const know = HV.WORD_ORDER.filter(w => S.words.includes(w)); $('.tiles', pn).classList.toggle('two', know.length > 8); $('.tiles', pn).style.setProperty('--n', Math.max(5, Math.ceil(know.length / 2))); $('.tiles', pn).innerHTML = know.map(w => { const o = WD[w], r = (mode === 'who' ? (neg ? o.nas : o.as) : (neg ? o.ncmd : o.cmd)) || '打ち消す', et = f && b.eaten[w], gd = f && b.gold.includes(w); return `<button type="button" class="tile${et ? ' eaten' : ''}${gd ? ' gold' : ''}" data-w="${w}" style="--h:${o.hue}">${et === 9 ? '' : gd ? SVOICE : P.svg(w)}<b>${o.kana}</b><small${r.length > 5 ? ' class="lg"' : ''}>${r}</small></button>`; }).join('');
    const cb = $('.cast', pn), er = f && cost ? HV.battle.check(b, { who: who || {}, fx: Q.fx }) : ''; const no = !who ? '「どれを」が まだ 決まっていない。ものを さわろう。' : !Q.fx.length ? '「どうする」に、言葉を ならべよう。' : HV.lang.read(Q.fx).dangling ? '「ノン」は、つぎの 一語を 裏がえす。あとに もう一語 つづけよう。' : need && !Q.to ? '「どこへ」を きめよう。行き先を さわって。' : !T.length ? '当てはまるものが、ここには ない。' : er ? ER[er](max) : ''; const ready = !no; cb.disabled = busy; cb.dataset.no = no; cb.classList.toggle('ready', ready && !busy); const hm = ready && !busy ? HV.play.harm() : []; cb.classList.toggle('warn', hm.length > 0); if (!hm.length) Q.sure = ''; $('small', cb).textContent = hm.length ? hm.length > 1 ? `${hm.length}人も 入る！` : `${hm[0].name.length > 4 ? 'ひと' : hm[0].name}も 入る！` : `${cost}／${max}語`;
    const sd = $('.side', pn); if (f) sd.innerHTML = sb('del', '1字けす', ICON.del) + sb('hist', 'まえの呪文', ICON.hist, !S.hist.length) + sb('breath', '息をつく', ICON.breath) + sb('item', 'どうぐ', ICON.bag) + sb('party', '作戦', ICON.flag) + (b.opt.noFlee ? '' : sb('flee', 'にげる', ICON.run)); else sd.innerHTML = sb('del', '1字けす', ICON.del) + sb('undo', 'もとに もどす', ICON.undo, !HV.play.undo.length) + sb('hist', 'まえの呪文', ICON.hist, !S.hist.length);
    const st = $('.stat', pn); if (f) { const u = HV.battle.get(b, 'fin'); st.innerHTML = `<div class="lv">Lv${b.lv} フィン</div>${bar('HP', u.hp, u.max, '#ef7a6a')}${bar('声', b.voice, b.maxVoice, '#6fb8f0', cost)}<small>声は 1語につき 1。毎回 すこし もどる</small>`; } else { const lv = hero.lv, a = HV.gear.NEED[lv], z = HV.gear.NEED[lv + 1] || a; st.innerHTML = `<div class="lv">Lv${lv}<span>ひと息 ${hero.breath}語</span></div>${bar('経験', S.exp - a, Math.max(1, z - a), '#f0c04e')}<small>${S.coin} コイン</small>`; }
    if (G.ph && G.view && $('#panel').offsetHeight > G.view.h * .25 && Math.abs($('#panel').offsetHeight - G.ph) > 3) G.resize();
  };
  const sb = (k, n, ic, off) => `<button type="button" data-s="${k}" ${off ? 'disabled' : ''}>${ic}<span>${n}</span></button>`;
  const bar = (n, v, m, col, use) => `<div class="bar"><b>${n}</b><i><u style="width:${HV.clamp(v / m * 100, 0, 100)}%;background:${col}"></u>${use ? `<u class="use" style="width:${HV.clamp(use / m * 100, 0, v / m * 100)}%;left:${HV.clamp((v - use) / m * 100, 0, 100)}%"></u>` : ''}</i><em>${v}/${m}</em></div>`;

  // ---- 知らせ ----
  let logT = 0; U.log = (lines, ms) => { const b = $('#log'); lines = [].concat(lines).filter(Boolean); if (!lines.length) return; lines.forEach(t => { const d = el('div', 'ln', esc(t)); b.appendChild(d); U.history.push(['', t]); setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, (ms || 3600 + t.length * 45)); }); while (b.children.length > 4) b.firstChild.remove(); };
  U.tip = t => { const b = $('#log'); [...b.querySelectorAll('.tip')].forEach(q => q.remove()); const d = el('div', 'ln tip', esc(t)); b.appendChild(d); setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 400); }, 2600); while (b.children.length > 4) b.firstChild.remove(); };
  U.toast = (html, cls, ms) => { const d = el('div', 'tst ' + (cls || ''), html); $('#toast').appendChild(d); setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, ms || 2800); };
  U.history = [];

  // ---- ふきだし（話の流れを 止めない ひとこと） ----
  let bubs = []; U.say = (e, text, ms) => { e = typeof e === 'string' ? W.get(e) : e; if (!e || e.gone) return; bubs = bubs.filter(b => { if (b.e === e) { b.d.remove(); return false; } return true; }); while (bubs.length > 2) bubs.shift().d.remove(); const d = el('div', 'bub', esc(text)); $('#bubs').appendChild(d); U.history.push([e.name, text]); bubs.push({ e, d, t: performance.now() + (ms || 2200 + text.length * 70) / (HV.speed > 1 ? 3 : 1) }); };
  U.hush = () => { bubs.forEach(b => b.d.remove()); bubs = []; };
  // ふきだしに かかった説明の札は、横か 下へ よける（どちらも できなければ そのまま）
  const offBub = (x, y, w, h) => { const c = $('#card'); if (c.hidden) return; const l = c.offsetLeft, t = c.offsetTop, cw = c.offsetWidth, ch = c.offsetHeight, v = G.view; if (l >= x + w || l + cw <= x || t >= y + h || t + ch <= y) return; const tl = $('#tools'), hit = nx => !W.fighting && nx + cw > tl.offsetLeft && t < tl.offsetTop + tl.offsetHeight, r = x + w + 8, q = x - cw - 8, d = y + h + 8;
    if (l + cw / 2 >= x + w / 2 && r + cw <= v.w - 7 && !hit(r)) c.style.left = r + 'px'; else if (l + cw / 2 < x + w / 2 && q >= 7) c.style.left = q + 'px'; else if (d + ch <= v.h - $('#panel').offsetHeight - 8) c.style.top = d + 'px'; };
  U.frame = () => { const now = performance.now(), v = G.view; bubs = bubs.filter(b => { if (now > b.t || b.e.gone) { b.d.remove(); return false; } const h = G.head(b.e), q = G.screen(h.x, h.y - 6), w = b.d.offsetWidth, x = HV.clamp(q.x - w / 2, 6, v.w - w - 6), wb = $('#where'), top = !W.fighting && x < wb.offsetLeft + wb.offsetWidth ? wb.offsetTop + wb.offsetHeight + 4 : 4, y = Math.max(top, q.y - b.d.offsetHeight - 10 - (W.fighting ? 104 * G.u : 0)); b.d.style.transform = `translate(${x | 0}px,${y | 0}px)`; b.d.style.setProperty('--a', HV.clamp(q.x - x, 16, w - 16) + 'px'); offBub(x | 0, y | 0, w, b.d.offsetHeight); return true; }); };

  // ---- 会話 ----
  let pc, pg, cur = null; const typeV = () => HV.speed > 1 ? 9999 : HV.opts.fast ? 130 : 48;
  U.talkOpen = () => { const t = $('#talk'); if (!t.hidden) return; t.hidden = false; t.innerHTML = '<canvas width="520" height="520"></canvas><div class="tb"><div class="nm"></div><p></p><div class="ch"></div><span class="nx"></span></div><div class="tbt"><button type="button" data-t="log">会話ログ</button><button type="button" data-t="ff">早送り ▶▶</button></div>'; pc = $('canvas', t); pg = pc.getContext('2d'); if (U.ff) $('[data-t=ff]', t).classList.add('on'); $('#panel').classList.add('away'); $('#hud').classList.add('away'); U.closeCard(); U.hush(); };
  // 見せ場のあいだは、呪文の盤を さげておく
  U.cine = 0; U.show = async f => { U.cine++; if (!W.fighting) { $('#panel').classList.add('away'); $('#hud').classList.add('away'); } try { return await f(); } finally { U.cine--; U.talkClose(); } };
  U.talkClose = () => { $('#talk').hidden = true; cur = null; const q = !!U.cine && !W.fighting; $('#panel').classList.toggle('away', q); $('#hud').classList.toggle('away', q); W.ents.forEach(e => { e.talk = 0; }); U.ff = false; };
  const face = () => { if (!cur || !cur.k || $('#talk').hidden || !pg) return; const k = cur.k; pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, 520, 520); const fn = HV.chars[k] || HV.beastArt[k]; if (!fn) return; const hd = HV.chars.HEAD[k] || 70, big = { borg: 1.55, morten: 1.9, uncle: 1.9, inga: 1.9, hanne: 1.9, lamper: 1.9, hegel: 1.6, tilda: 2.3, petter: 2.3, mogo: 2 }[k] || (HV.chars.HEAD[k] ? 2.05 : 1.9), kk = big * (1 + (cur.pop > 0 ? cur.pop * .05 : 0)); cur.pop = Math.max(0, cur.pop - .08); pg.translate(250, 265 + hd * kk); pg.scale(kk, kk); const en = W.get(k); try { fn(pg, { t: G.t, mood: cur.m, talk: cur.typing, look: .3, s: en ? en.s : {}, d: {}, robe: en && en.robe, staff: en && en.staff, wet: en && en.s.wet, noBun: en && en.noBun }); } catch (er) { } };
  const NAME = k => k === 'fin' ? 'フィン' : (HV.things[k] || HV.beasts[k] || {}).name || k; const VOICE = { fin: 330, lotta: 440, nils: 392, morten: 175, brun: 494, odile: 233, hegel: 196, mogo: 147, axel: 349, inga: 392, hanne: 370, uncle: 110, borg: 98, yorn: 165, tilda: 587, petter: 554, lamper: 185, pupilA: 466, pupilB: 294, pupilC: 494 };
  setInterval(() => { if (cur && !document.hidden) face(); }, 40);
  // k: 人の名前（'' なら 地の文） m: 表情
  U.line = (k, m, text, o) => new Promise(res => {
    U.talkOpen(); o = o || {}; const t = $('#talk'), p = $('p', t); W.ents.forEach(e => { e.talk = e.id === k; if (e.id === k && m) e.mood = m; else if (e.d.person && k && W.get(k) && !e._tw) e.look = HV.clamp((W.get(k).x - e.x) / 260, -1, 1) * (e.flip ? -1 : 1); });
    const nm = o.name || (k ? NAME(k) : ''); t.classList.toggle('nar', !k); t.classList.toggle('noart', !!k && !HV.chars[k] && !HV.beastArt[k]); $('.nm', t).textContent = nm; $('.nm', t).style.display = nm ? '' : 'none'; cur = { k, m: m || 'normal', typing: 1, pop: 1 }; face(); $('.ch', t).innerHTML = ''; $('.nx', t).style.opacity = 0; U.history.push([nm, text]); if (U.history.length > 200) U.history.splice(0, 60);
    p.innerHTML = [...text].map(c => c === '\n' ? '<br>' : `<s>${esc(c)}</s>`).join('').replace(/<s>【<\/s>(.*?)<s>】<\/s>/g, '<mark>$1</mark>'); const cs = p.querySelectorAll('s'); let i = 0, t0 = performance.now(), done = false, v = 0;
    const fin = () => { done = true; cs.forEach(c => c.classList.add('v')); if (cur) cur.typing = 0; const q = W.get(k); if (q) q.talk = 0; if (o.opts) { U._next = null; U.ff = false; $('[data-t=ff]', t).classList.remove('on'); $('.ch', t).innerHTML = o.opts.map((q2, i2) => `<button type="button" data-c="${i2}">${esc(q2)}</button>`).join(''); U._pick = i2 => { U._pick = null; se('ok'); $('.ch', t).innerHTML = ''; U.history.push(['→', o.opts[i2]]); res(i2); }; if (HV.autoPick !== undefined) setTimeout(() => U._pick && U._pick(HV.autoPick % o.opts.length), 0); return; } $('.nx', t).style.opacity = 1; if (U.ff || HV.auto) setTimeout(next, HV.speed > 1 ? 0 : 160); };
    const next = () => { if (!done) { fin(); return; } if (U._next !== next) return; U._next = null; res(); }; U._next = next; if (U.ff) { fin(); return; }
    (function tick() { if (done) return; const n = Math.min(cs.length, Math.floor((performance.now() - t0) / 1000 * typeV())); while (i < n) { cs[i].classList.add('v'); i++; if (k && ++v % 3 === 0) HV.audio.blip(VOICE[k] || 260); } if (i >= cs.length) fin(); else setTimeout(tick, 16); })();
  });
  U.ask = (k, m, text, opts) => U.line(k, m, text, { opts });
  U.showLog = () => { const o = U.modal(`<h2>会話ログ</h2><div class="logs">${U.history.slice(-80).map(q => `<div><b>${esc(q[0])}</b><span>${esc(q[1]).replace(/[【】]/g, '')}</span></div>`).join('')}</div>`, 'wide', 'top'); const l = $('.logs', o); l.scrollTop = l.scrollHeight; };

  // ---- かさなる紙 ----
  U.modal = (html, cls, layer, onClose) => { const o = $(layer === 'top' ? '#top' : '#over'); o.hidden = false; o.innerHTML = `<div class="sheet ${cls || ''}"><button type="button" class="x" data-x aria-label="とじる">✕</button>${html}</div>`; o.classList.add('on'); const close = () => { o.classList.remove('on'); o.hidden = true; o.innerHTML = ''; onClose && onClose(); U.refresh(); }; o.close = close; o.onclick = e => { if (e.target === o || e.target.closest('[data-x]')) { se('tap'); close(); } }; return o; };
  U.fade = async (on, ms, col) => { const f = $('#fade'); f.style.background = col || '#1c1430'; // 「はやい」でも暗転の待ちとCSSを揃え、背景を替える前に最後のコマまで送る。
    f.style.transitionDuration = (ms || 400) / HV.speed * (HV.opts.fast ? .45 : 1) + 'ms';
    void f.offsetWidth; f.classList.toggle('on', !!on); await HV.wait(ms || 400);
    if (on && f.classList.contains('on')) for (const anim of f.getAnimations()) anim.finish();
  };
  U.title = async (a, b) => { const d = el('div', 'chap', `<small>${esc(a)}</small><b>${esc(b)}</b>`); $('#top').appendChild(d); await HV.wait(2300); d.classList.add('out'); await HV.wait(600); d.remove(); };

  // ---- 札 ----
  U.closeCard = () => { $('#card').hidden = true; U.cardOf = null; };
  U.card = (e, info) => { const d = $('#card'); U.cardOf = e; d.hidden = false; d.innerHTML = `<button type="button" class="x" data-a="x" aria-label="とじる">✕</button><h3>${esc(e.name)}</h3><p>${esc(info.text)}</p>${info.words.length ? `<div class="gw">${info.words.map(w => w.k ? `<span class="kn" style="--h:${WD[w.w].hue}">${P.svg(w.w)}<b>${WD[w.w].as}</b></span>` : `<span class="un">${P.svg(w.w, '#8d86a0')}<b>？</b><small>${w.n}</small></span>`).join('')}</div>` : ''}${info.note ? `<p class="nt">${esc(info.note)}</p>` : ''}<div class="ac">${info.acts.map(a => `<button type="button" class="${a.c || ''}" data-a="${a.a}" data-w="${a.w || ''}">${esc(a.n)}</button>`).join('')}</div>`; const b = G.box(e), q = G.screen(b.x, b.y - b.h * .5), v = G.view, w = d.offsetWidth, h = d.offsetHeight, hw = b.w * .5 * G.view.S; const ph = $('#panel').offsetHeight, y0 = 56 * Math.min(1, G.u), y1 = Math.max(8, v.h - ph - h - 8), cx = HV.clamp, R = pool().filter(o => !o.s.hid).map(o => { const k = G.box(o), a = G.screen(k.x - k.w / 2, k.y - k.h), z = G.screen(k.x + k.w / 2, k.y); return { a, z, k: o === e ? 9 : o.d.person || o.side === 'e' ? 3 : 1 }; }); [$('#where'), $('#tools')].forEach(o => { if (W.fighting) return; R.push({ a: { x: o.offsetLeft, y: o.offsetTop }, z: { x: o.offsetLeft + o.offsetWidth, y: o.offsetTop + o.offsetHeight }, k: 12 }); });
    let best = null; [q.x + hw + 18, q.x - hw - w - 18, q.x + hw + 90, q.x - hw - w - 90, q.x + hw + 220, q.x - hw - w - 220, v.w - w - 8, 8].forEach((x, i) => [q.y - h / 2, y0, y1, (y0 + y1) / 2].forEach((y, j) => { if (x < 7 || x + w > v.w - 7) return; y = cx(y, y0, y1); let c = i * .06 + j * .05; R.forEach(r => { const ox = Math.min(x + w, r.z.x) - Math.max(x, r.a.x), oy = Math.min(y + h, r.z.y) - Math.max(y, r.a.y); if (ox > 0 && oy > 0) c += r.k * Math.min(1, ox * oy / Math.max(1, Math.min(w * h, (r.z.x - r.a.x) * (r.z.y - r.a.y)))); }); if (!best || c < best[0]) best = [c, x, y]; }));
    const wr = $('#where'), wx = wr.offsetLeft + wr.offsetWidth + 8; if (best && !W.fighting && best[1] < wx && best[1] > wx - 60 && best[2] < wr.offsetTop + wr.offsetHeight) best[1] = wx; // 目的の札の はしに かからないように
    d.style.left = (best ? best[1] : 8) + 'px'; d.style.top = (best ? best[2] : y0) + 'px'; };

  // ---- 舞台の上の しるし ----
  const fs = n => Math.max(n, 13 / G.view.S);
  U.under = (c, t) => { if (!HV.sp || U.cine || !$('#talk').hidden) return; const T = Q.marks || []; T.forEach(e => { if (e.gone) return; const b = G.box(e), k = 1 + Math.sin(t * 5) * .04; c.save(); c.translate(b.x,b.y+2); c.scale(Math.max(34,b.w*.64)*k/60, Math.max(11,b.w*.18)*k/18);
      P.e(c,0,0,60,18,'rgba(255,226,120,.28)','#5e392f',6);
      P.e(c,0,0,60,18,null,'#ffdb68',4);
      P.e(c,0,0,52,14,null,'#fff7ca',1.8);
      for (const side of [-1,1]) P.star(c,60*side,0,11,'#fff8cc');
      c.restore(); }); if (Q.to) { const e = W.get(Q.to); if (e) { const b = G.box(e); c.save(); c.setLineDash([12, 8]); c.lineDashOffset = -t * 40; P.e(c, b.x, b.y + 2, Math.max(36, b.w * .66), Math.max(12, b.w * .18), null, '#4ad0d8', 5); c.restore(); } } };
  const arrow = (c, x, y, col, t) => { const h = Math.abs(Math.sin(t * 4)) * 8; P.at(c, x, y - 12 - h, 1, 0, () => {
    P.p(c,'M-16-21L0-16L16-21L0 0Z',col,INK,3);
    P.p(c,'M0-35L7-27L0-19L-7-27Z','#56e1d8',INK,2.8);
  }); };
  U.over = (c, t) => {
    const T = U.cine || !$('#talk').hidden ? [] : Q.marks || [], v = G.view; T.forEach(e => { if (e.gone) return; const h = G.head(e); arrow(c, h.x, h.y - (W.fighting && e.max ? fs(20) * 1.6 : 0), '#ffd84e', t); }); if (Q.focus === 'to' && !Q.to && U.needTo()) { }
    const hot = G.hot; if (hot && !HV.busy() && $('#over').hidden) { const h = G.box(hot); label(c, hot.s.hid ? '？？？' : hot.name, h.x, h.y + fs(20) + 8, fs(20)); }
    if (!HV.busy() || W.fighting) W.ents.forEach(e => { if (e.gone || !e.mark || W.fighting) return; const h = G.head(e), y = h.y - 20 - Math.abs(Math.sin(t * 3 + e.x)) * 7, r = fs(20); P.e(c, h.x + (T.includes(e) ? 34 : 0), y - r * .6, r, r, e.mark === '!' ? '#ffcf3e' : '#fffaf0', INK, 3); c.fillStyle = INK; c.font = `800 ${r * 1.3}px sans-serif`; c.textAlign = 'center'; c.fillText(e.mark === '!' ? '!' : '…', h.x + (T.includes(e) ? 34 : 0), y - r * .6 + r * (e.mark === '!' ? .47 : .3)); });
    if (W.fighting && HV.fight.over) HV.fight.over(c, t, fs);
  };
  const label = (c, s, x, y, r, bg, fg) => { c.font = `700 ${r}px "Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif`; c.textAlign = 'center'; const w = c.measureText(s).width + r * .9; P.rr(c, x - w / 2, y - r * .98, w, r * 1.42, r * .5, bg || 'rgba(40,28,62,.82)'); c.fillStyle = fg || '#fffaf0'; c.fillText(s, x, y + r * .08); }; U.label = label;
  U.badge = (k, on) => {
    // 移動先がないとき、地図に新着の印は出さない。
    if (k === 'map' && on) on = Object.keys(HV.places).some(id => id !== W.place && HV.places[id].open());
    const b = $(`.tool[data-k=${k}] i`); if (b) b.hidden = !on; };
})();
