// REALMFORGE I — TOWN ／ 画面の部品（上の帯・目標・建設バー・建物の詳細・お知らせ・題字など）。
// 街が主役なので、常に出す情報は最小限にして、必要な時にだけ近くに出す。
(function () {
  'use strict';
  const RF = window.RF, Sim = RF.Sim, R = RF.Render, B = RF.B, IC = RF.Icons, VT = RF.VT, H = RF.HOUSE;
  const UI = RF.UI = {};
  let App, S, root;
  const el = {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (n, cls) => IC.img(n, cls);
  const pct = v => Math.round(v * 100) + '%';
  const RESN = { tree: ['木', '本'], water: ['水面', 'マス'], rock: ['岩', 'つ'], ore: ['鉱脈', 'つ'], grass: ['草地', 'マス'], field: ['畑', '枚'] };
  const TABIC = { road: 'i_road', life: 'i_house', food: 'bread', mat: 'plank', deco: 'n_appeal', land: 'i_crown' };
  const thumbs = {};
  let cat = 'road', newItems = {}, tipKey = null, modal = null, lastInsp = '', lastGoal = '', lastTip = '', chipKey = '', cardKey = '';
  let tAcc = 0, tSlow = 0, toastGate = {};

  function thumbUrl(key, size) {
    const k = key + ':' + (size || 48);
    if (thumbs[k]) return thumbs[k];
    const M = RF.Models;
    let m;
    if (key === 'house') m = M.get('house', 1, 0, 0);
    else if (key.indexOf('house') === 0) m = M.get('house', +key[5], 0, 0);
    else if (key === 'castle') m = M.get('castle', 3, 0, 0);
    else if (key.indexOf('castle') === 0) m = M.get('castle', +key[6], 0, 0);
    else if (key.indexOf('center') === 0) m = M.get('center', +key[6] || 0, 0, 0);
    else if (key === 'wall') m = M.get('wall', 10, 0, 0);
    else if (key === 'sawmill') m = M.get('sawmill', -1, 0, 0);
    else m = M.get(key, 0, 0, 0);
    return thumbs[k] = R.thumb(m, size || 48).toDataURL();
  }
  // 費用が蓄えの上限を超えていると、いくら待ってもたまらない。それを先に知らせる。
  function capNote(cost) {
    const cap = Sim.cap(S);
    for (const k in cost) if (k !== 'gold' && cost[k] > cap) return '<div class="warn capn">' + ic('i_full') + goodName(k) + 'は ' + cap + ' までしか蓄えられない。倉庫を建てると増える。</div>';
    return '';
  }
  function costHtml(cost, check, named) {
    if (!cost) return '';
    let h = '';
    for (const k in cost) {
      const have = k === 'gold' ? S.gold : S.stock[k];
      h += '<span class="c' + (check && have < cost[k] ? ' lack' : '') + '">' + ic(k) + (named ? goodName(k) + ' ' : '') + cost[k] + '</span>';
    }
    return h;
  }
  const goodName = g => g === 'gold' ? '金貨' : RF.GOODS[g].n;

  // ───────── 組み立て ─────────
  UI.init = function (app) {
    App = app; root = $('ui');
    root.innerHTML =
      '<div id="hud" class="hidden">' +
      '<div id="topbar">' +
      '<div id="town" class="pill btn" data-tip="txt:広場へもどる"><span id="tierName"></span><span id="townName"></span></div>' +
      '<div id="vitals" class="pill">' +
      '<span class="chip" id="cPop" data-tip="vital:pop">' + ic('i_pop') + '<b id="vPop"></b></span>' +
      '<span class="chip" id="cStaff" data-tip="vital:staff">' + ic('i_staff') + '<b id="vStaff"></b></span>' +
      '<span class="chip" id="cGold" data-tip="vital:gold">' + ic('gold') + '<b id="vGold"></b></span>' +
      '</div>' +
      '<div id="goods" class="pill"></div>' +
      '<div id="ctrl" class="pill">' +
      '<button class="sb" data-speed="0" data-tip="txt:止める（Space）">Ⅱ</button><button class="sb" data-speed="1" data-tip="txt:ふつうの速さ（1）">▶</button><button class="sb" data-speed="2" data-tip="txt:2倍速（2）">▶▶</button><button class="sb" data-speed="3" data-tip="txt:3倍速（3）">▶▶▶</button>' +
      '<span class="sep"></span>' +
      '<button class="ib" id="bPhoto" data-tip="txt:写真モード（P）">' + ic('i_cam') + '</button>' +
      '<button class="ib" id="bBook" data-tip="txt:街の記録">' + ic('i_book') + '</button>' +
      '<button class="ib" id="bMenu" data-tip="txt:メニュー（Esc）">' + ic('i_gear') + '</button>' +
      '</div></div>' +
      '<div id="goal" class="panel"></div>' +
      '<div id="inspector" class="panel hidden"></div>' +
      '<div id="buildbar"><div id="cards"></div><div id="tabs"></div></div>' +
      '<div id="campad">' +
      '<button data-key="KeyQ" data-tip="txt:左へ回す（Q／右ドラッグ）">◀</button><button id="bNorth" data-tip="txt:向きをもどす（Home）">N</button><button data-key="KeyE" data-tip="txt:右へ回す（E／右ドラッグ）">▶</button>' +
      '<button data-key="Minus" data-tip="txt:引く（ホイール）">－</button><button id="bNeeds" data-tip="txt:家のほしいものを出しつづける（N）">' + ic('i_house') + '</button><button data-key="Equal" data-tip="txt:寄る（ホイール）">＋</button>' +
      '</div>' +
      '<div id="toasts"></div><div id="banner" class="hidden"></div>' +
      '<div id="photobar" class="pill hidden"></div>' +
      '</div>' +
      '<div id="tip" class="hidden"></div><div id="cardtip" class="hidden"></div>' +
      '<div id="title"></div><div id="modal" class="hidden"><div class="sheet panel"></div></div>';
    for (const id of ['hud', 'tierName', 'townName', 'vPop', 'vStaff', 'vGold', 'cPop', 'cStaff', 'cGold', 'goods', 'goal', 'inspector', 'cards', 'tabs', 'tip', 'cardtip', 'toasts', 'banner', 'title', 'modal', 'photobar', 'campad', 'bNeeds']) el[id] = $(id);
    el.sheet = el.modal.querySelector('.sheet');

    // 押したとき
    root.addEventListener('mousedown', e => {
      const t = e.target.closest('[data-act],[data-item],[data-cat],[data-speed],[data-key],[data-m]');
      if (!t || e.button !== 0) return;
      const d = t.dataset;
      if (d.key) { RF.Input.keys.add(d.key); App.orbit = false; return; }
      if (d.act) { act(d.act); e.preventDefault(); return; }
      if (d.item) { pickItem(d.item); return; }
      if (d.cat) { setCat(d.cat); sfx('click'); return; }
      if (d.speed !== undefined) { App.setSpeed(+d.speed); sfx('click'); return; }
      if (d.m) { menuAct(d.m, t); return; }
    });
    window.addEventListener('mouseup', () => { for (const k of ['KeyQ', 'KeyE', 'Minus', 'Equal']) RF.Input.keys.delete(k); });
    $('town').addEventListener('click', () => { if (S.center) { R.focus((S.cx + 0.5) * VT, (S.cy + 0.5) * VT); App.select(S.center.id); } });
    $('bPhoto').addEventListener('click', () => { sfx('photo'); App.setPhoto(true); });
    $('bBook').addEventListener('click', () => { sfx('click'); UI.openBook(); });
    $('bMenu').addEventListener('click', () => { sfx('click'); UI.openMenu(); });
    $('bNorth').addEventListener('click', () => { R.cam.tth = Math.round(R.cam.tth / 6.2832) * 6.2832; });
    el.bNeeds.addEventListener('click', () => { App.showNeeds = !App.showNeeds; el.bNeeds.classList.toggle('on', App.showNeeds); });
    // 近づけたときの説明
    root.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-tip]');
      if (!t) { hideCardTip(); return; }
      showCardTip(t);
    });
    root.addEventListener('mouseleave', hideCardTip);
    el.modal.addEventListener('mousedown', e => { if (e.target === el.modal && modal && modal.soft) UI.closeModal(); });
    window.addEventListener('resize', fit);
    fit();
    UI.showTitle();
  };
  function fit() { document.documentElement.style.setProperty('--u', window.innerWidth >= 2300 ? 3 : 2); }
  function sfx(n) { if (RF.Audio) RF.Audio.sfx(n); }

  UI.enter = function (st) {
    S = st;
    el.hud.classList.remove('hidden'); el.hud.classList.remove('photo');
    el.title.classList.add('hidden');
    el.photobar.classList.add('hidden');
    newItems = {}; lastInsp = null; lastGoal = ''; chipKey = ''; cardKey = ''; toastGate = {};
    el.toasts.innerHTML = ''; el.banner.classList.add('hidden');
    if (!S.stats.tips) S.stats.tips = {};
    buildTabs(); setCat('road');
    UI.selectionChanged(); UI.speedChanged();
    update(true);
  };

  // ───────── 建設バー ─────────
  function buildTabs() {
    let h = '';
    for (const c of RF.CATS) h += '<button class="tab" data-cat="' + c.id + '">' + ic(TABIC[c.id]) + '<span>' + c.name + '</span><i class="dot"></i></button>';
    el.tabs.innerHTML = h;
  }
  function setCat(c) {
    cat = c; cardKey = '';
    for (const t of el.tabs.children) t.classList.toggle('on', t.dataset.cat === c);
    buildCards();
  }
  function itemInfo(item) {
    if (item[1] === ':') { const k = item.slice(2), p = RF.PAINT[k]; return { paint: k, d: p, name: p.name, tier: p.tier, cost: p.cost, img: IC.url('p_' + k), pix: true }; }
    const d = B[item];
    return { type: item, d, name: d.name, tier: d.tier, cost: d.cost };
  }
  function buildCards() {
    let h = '';
    for (const item of RF.CAT_ITEMS[cat]) {
      const it = itemInfo(item), locked = it.tier > S.tier;
      h += '<button class="card' + (locked ? ' locked' : '') + (newItems[item] ? ' new' : '') + '" data-item="' + item + '" data-tip="card:' + item + '">' +
        '<span class="thw">' + (it.pix ? '<img class="th pix" src="' + it.img + '" alt="">' : '<img class="th" src="' + thumbUrl(item) + '" alt="">') + '</span>' +
        '<span class="nm">' + (locked && it.tier > S.tier + 1 ? '？？？' : it.name) + '</span>' +
        (locked ? '<span class="cost lockt">' + RF.TIERS[it.tier].name + 'で解放</span>' : '<span class="cost">' + (it.cost ? costHtml(it.cost, false) : '<span class="c free">無料</span>') + '</span>') +
        '</button>';
    }
    el.cards.innerHTML = h;
    updCards();
  }
  function updCards() {
    const tool = App.tool;
    for (const c of el.cards.children) {
      const item = c.dataset.item, it = itemInfo(item);
      const on = tool && ((tool.kind === 'paint' && it.paint === tool.p) || (tool.kind === 'build' && it.type === tool.type));
      c.classList.toggle('on', !!on);
      const lack = it.tier <= S.tier && it.cost && Sim.lack(S, it.cost).length > 0;
      c.classList.toggle('lack', !!lack);
      if (it.tier <= S.tier && it.cost) {
        const cs = c.querySelectorAll('.c'); let i = 0;
        for (const k in it.cost) { const have = k === 'gold' ? S.gold : S.stock[k]; if (cs[i]) cs[i].classList.toggle('lack', have < it.cost[k]); i++; }
      }
    }
    for (const t of el.tabs.children) {
      let nw = false; for (const item of RF.CAT_ITEMS[t.dataset.cat]) if (newItems[item]) nw = true;
      t.classList.toggle('new', nw);
    }
  }
  function pickItem(item) {
    const it = itemInfo(item);
    if (it.tier > S.tier) { sfx('error'); return; }
    if (newItems[item]) { delete newItems[item]; const c = el.cards.querySelector('[data-item="' + item + '"]'); if (c) c.classList.remove('new'); }
    const tool = App.tool;
    const same = tool && ((tool.kind === 'paint' && it.paint === tool.p) || (tool.kind === 'build' && it.type === tool.type));
    sfx('click');
    App.setTool(same ? null : it.paint ? { kind: 'paint', p: it.paint } : { kind: 'build', type: it.type });
  }
  UI.toolChanged = function () {
    const t = App.tool;
    if (t) {
      const item = t.kind === 'paint' ? 'p:' + t.p : t.type;
      for (const c of RF.CATS) if (RF.CAT_ITEMS[c.id].indexOf(item) >= 0 && c.id !== cat) setCat(c.id);
    }
    updCards();
    UI.selectionChanged();
    lastTip = ''; el.tip.classList.add('hidden');
  };

  // ───────── 近づけたときの説明 ─────────
  function tipHtml(key) {
    const k = key.slice(0, key.indexOf(':')), v = key.slice(key.indexOf(':') + 1);
    if (k === 'txt') return esc(v);
    if (k === 'good') {
      const cap = Sim.cap(S), n = Math.floor(S.stock[v]);
      let h = '<b>' + goodName(v) + '</b> ' + n + ' / ' + cap;
      if (n >= cap) h += '<div class="warn">蓄えがいっぱい。倉庫を建てると増える。</div>';
      const f = Sim.flow(S, v), who = o => { let s = ''; for (const k in o) s += (s ? '・' : '') + k + (o[k] > 1 ? '×' + o[k] : ''); return s; };
      const mk = who(f.makers), us = who(f.users);
      if (f.sec >= 20) {
        const per = '<span class="sub">この' + (f.sec >= 55 ? '1分' : Math.round(f.sec) + '秒') + '</span> ';
        h += '<div>' + per + 'つくった <b class="good">' + f.made + '</b>' + (f.used ? '　つかった <b class="' + (f.used > f.made ? 'low' : 'mid') + '">' + f.used + '</b>' : '') + (f.built ? '　建てるのに <b class="mid">' + f.built + '</b>' : '') + '</div>';
      }
      if (f.sec >= 20 && f.used > f.made) h += '<div class="warn">つかうほうが多く、減っている</div>';
      if (mk) h += '<div class="sub">つくる：' + mk + '</div>';
      if (us) h += '<div class="sub">つかう：' + us + '</div>';
      for (let k = 0; k < f.stuck.length && k < 2; k++) h += '<div class="warn">' + f.stuck[k].name + (f.stuck[k].n > 1 ? ' ' + f.stuck[k].n + '棟' : '') + 'が、' + f.stuck[k].why + '</div>';
      if (v === 'fish' || v === 'bread') h += '<div class="sub">住民の食べもの' + (v === 'bread' ? '（魚の2倍、腹もちがいい）' : '') + '</div>';
      return h;
    }
    if (k === 'vital') {
      if (v === 'pop') return '<b>人口</b> ' + S.pop + ' / 住める数 ' + (S.cap || 4) + (S.pop >= (S.cap || 4) ? '<div class="warn">家がいっぱい。家を建てると人が増える。</div>' : S.stock.fish + S.stock.bread <= 0 || S.hunger >= 5 ? '<div class="warn">食べものが足りないので、人が来ない。</div>' : '<div class="sub">あいた家へ、移り住む人が歩いてやって来る。</div>');
      if (v === 'staff') { const short = (S.jobs || 0) - S.pop; return short > 0 ? '<b>働き手が ' + short + '人 足りない</b><div class="sub">家を増やすか、建物を休ませる。</div>' : '<b>手のあいている人</b> ' + (S.idle || 0) + '人<div class="sub">仕事場を建てると働きはじめる。</div>'; }
      if (v === 'gold') return '<b>金貨</b> ' + Math.floor(S.gold) + '<div class="sub">住民の税で 1分に +' + (S.taxRate || 0).toFixed(1) + '</div>';
    }
    if (k === 'card') {
      const it = itemInfo(v), d = it.d;
      if (it.tier > S.tier) return '<b>' + (it.tier > S.tier + 1 ? '？？？' : it.name) + '</b><div class="sub">街が「' + RF.TIERS[it.tier].name + '」になると建てられる。</div>';
      let h = '<b>' + it.name + '</b><div class="desc">' + esc(d.desc) + '</div>';
      if (d.out) { h += '<div class="flow">'; if (d.in) { for (const g in d.in) h += ic(g) + d.in[g]; h += ' → '; } for (const g in d.out) h += ic(g) + d.out[g]; h += '<span class="sub">／' + d.time + '秒</span></div>'; }
      if (d.workers) h += '<div class="sub">' + ic('i_staff') + '働き手 ' + d.workers + '人</div>';
      if (it.cost) h += '<div class="costl">費用 ' + costHtml(it.cost, true, true) + '</div>' + capNote(it.cost);
      if (it.type) {
        const cs = RF.COMBOS.filter(c => c.a === it.type);
        for (const c of cs) h += S.disc[c.id] ? '<div class="cb">' + ic('i_star') + '<b>' + c.name + '</b>：' + esc(c.text) + '</div>' : '<div class="cb un">' + ic('i_star') + '？？？（まだ見つけていない相性）</div>';
      }
      if (d.drag || it.paint) h += '<div class="sub">押したまま なぞって置ける</div>';
      return h;
    }
    return '';
  }
  function showCardTip(t) {
    tipKey = t.dataset.tip;
    const h = tipHtml(tipKey);
    if (!h) { hideCardTip(); return; }
    const c = el.cardtip; c.innerHTML = h; c.classList.remove('hidden');
    const r = t.getBoundingClientRect(), w = c.offsetWidth, hh = c.offsetHeight;
    let x = r.left + r.width / 2 - w / 2, y = r.top - hh - 8;
    if (y < 6) y = r.bottom + 8;
    x = Math.max(6, Math.min(window.innerWidth - w - 6, x));
    c.style.left = x + 'px'; c.style.top = y + 'px';
    const item = t.dataset.item;
    if (item && newItems[item]) { delete newItems[item]; t.classList.remove('new'); updCards(); }
  }
  function hideCardTip() { tipKey = null; el.cardtip.classList.add('hidden'); }

  // ───────── 置く前の見通し（カーソルのそば） ─────────
  function lackHtml(l) { if (!l || !l.length) return ''; let h = ' '; for (const k of l) h += ic(k); return h; }
  function effCls(v) { return v >= 0.9 ? 'good' : v >= 0.5 ? 'mid' : 'low'; }
  function ghostTip(g) {
    if (g.just) return '';   // 置いた・なぞった直後は、その場所の説明を出さない
    if (g.paint) {
      if (g.same) return '<div class="sub">' + (g.paint === 'field' ? 'もう畑になっている' : g.paint === 'cobble' ? 'もう石畳になっている' : 'もう道になっている') + '</div>';
      if (!g.ok) return g.why ? '<div class="bad">' + esc(g.why) + lackHtml(g.lack) + '</div>' : '';
      if (g.paint === 'field' && g.fi) {
        if (!S.blds.some(b => b.type === 'farm')) return '<div class="warn">畑を耕す農場が、まだない</div>';
        if (!g.fi.near) return '<div class="warn">農場の輪の外。ここの畑は、だれも耕さない</div>';
        if (!g.fi.room) return '<div class="warn">この農場は、もう畑を12枚もっている</div>';
        return g.fi.rich ? '<div><b class="good">明るい草地</b> <span class="sub">麦がよく育つ</span></div>' : '<div>農場の畑になる <span class="sub">いま ' + g.fi.n + '枚（8枚で100%・12枚まで）</span></div>';
      }
      return '';
    }
    const d = B[g.type], p = g.prev;
    let h = '';
    if (!p.ok) {
      if (!p.lack) return '<div class="bad">' + esc(p.why) + '</div>';
      h += '<div class="bad">材料が足りません</div>';
      for (const k of p.lack) {
        const need = d.cost[k] - Math.floor(k === 'gold' ? S.gold : S.stock[k]);
        let mk = ''; if (k === 'gold') mk = '住民の税でたまる'; else for (const t in B) if (B[t].out && B[t].out[k]) mk = B[t].name + 'でつくる';
        h += '<div>' + ic(k) + goodName(k) + ' あと <b class="low">' + need + '</b> <span class="sub">' + mk + '</span></div>';
      }
    }
    if (d.res) {
      const rn = RESN[d.res];
      if (d.res === 'field' && !p.resN) h += '<div class="sub">建てたあと、近くに「畑」をなぞる</div>';
      else h += '<div>はかどり <b class="' + effCls(p.eff) + '">' + pct(p.eff) + '</b> <span class="sub">' + rn[0] + ' ' + p.resN + rn[1] + '</span></div>';
      if (d.res !== 'field' && p.eff < 0.02) h += '<div class="warn">まわりに' + rn[0] + 'がない。ここでは働けない</div>';
      if (p.shared) h += '<div class="sub">うち ' + p.shared + rn[1] + 'は、ほかの小屋と分け合う</div>';
    } else if (d.out) h += '<div>はかどり <b class="' + effCls(p.eff) + '">' + pct(p.eff) + '</b></div>';
    if (p.hurt) for (let k = 0; k < p.hurt.length && k < 2; k++) {
      const u = p.hurt[k], un = RESN[u.res];
      h += '<div class="warn">となりの' + u.name + 'が ' + pct(u.a) + ' → ' + pct(u.b) + ' に下がる</div>';
      h += '<div class="sub">（' + (u.cut ? 'この下の' + un[0] + ' ' + u.cut + un[1] + 'がなくなる' : '') + (u.cut && u.sh ? '・' : '') + (u.sh ? un[0] + ' ' + u.sh + un[1] + 'を分け合う' : '') + '）</div>';
    }
    if (g.type === 'store' && p.ok) {
      let n = 0;
      for (const b of S.blds) { const bd = B[b.type]; if (!bd.out || b.built < 1 || !b.conn || b.door < 0) continue; const cur = S._dS[b.door] + 1; if (Math.abs(b.x + b.size / 2 - g.x - 1) + Math.abs(b.y + b.size / 2 - g.y - 1) + 1 < cur) n++; }
      h += '<div>蓄えの上限 <b class="good">+' + RF.STORE_ADD + '</b></div>' + (n ? '<div>' + ic('i_road') + '仕事場 <b class="good">' + n + '</b>棟の届け先が近くなる</div>' : '<div class="sub">近くに、届け先が近くなる仕事場はない</div>');
    }
    for (const c of p.combos) h += c.known ? '<div class="cb">' + ic('i_star') + c.name + '</div>' : '<div class="cb un">' + ic('i_star') + 'ここは何かありそうだ…</div>';
    if (p.mage) h += '<div class="cb">' + ic('i_star') + '魔術師の塔の力 +25%</div>';
    if (d.svc) h += '<div>' + ic('i_house') + '家 <b>' + p.covers.length + '</b>軒に届く</div>';
    if (g.type === 'house') {
      let s = '';
      for (const k of ['water', 'market', 'faith', 'tavern']) if (p.sv[k]) s += ic('n_' + k);
      if (s) h += '<div>届くもの ' + s + '</div>';
      if (S.tier >= 2) h += '<div>景観 <b class="' + (p.appeal >= H.appealNeed ? 'good' : p.appeal >= 2 ? 'mid' : 'low') + '">' + (Math.round(p.appeal * 10) / 10) + '</b><span class="sub">／' + H.appealNeed + '</span></div>';
    }
    if (!p.road && p.ok) h += '<div class="warn">' + ic('i_road') + '道に面していない' + (g.type === 'house' ? '（つなぐまで、人が来ない）' : d.workers || d.svc || d.store ? '（つなぐまで働かない）' : '') + '</div>';
    return h;
  }
  UI.nudgeTip = function () { el.tip.classList.remove('shake'); void el.tip.offsetWidth; el.tip.classList.add('shake'); };

  // ───────── 建物の詳細 ─────────
  function closeBtn() { return '<button class="x" data-act="close">×</button>'; }
  function needRow(list) {
    let h = '';
    for (const n of list) h += '<span class="need ' + (n.ok ? 'ok' : 'ng') + '" data-tip="txt:' + RF.NEED_NAME[n.k] + (n.ok ? '（届いている）' : '（足りない）') + '">' + ic('n_' + n.k) + ic(n.ok ? 'i_ok' : 'i_no', 'mk') + '</span>';
    return h;
  }
  function stLine(st) { return st.s ? '<div class="st ' + st.k + '"><i></i>' + esc(st.s) + '</div>' : ''; }
  function inspHtml() {
    if (App.selW) return walkerHtml();
    const b = Sim.byId(S, App.sel);
    if (!b) return '';
    const d = B[b.type], st = Sim.statusText(S, b);
    let h = '', name = d.name, tk = b.type;
    if (b.type === 'house') { name = H.names[b.lvl]; tk = 'house' + b.lvl; }
    if (b.type === 'center') { name = RF.TIERS[S.tier].hall; tk = 'center' + S.tier; }
    if (b.type === 'castle') { name = RF.CASTLE[b.lvl || 1].name; tk = 'castle' + (b.lvl || 1); }
    h += '<div class="hd"><img class="th" src="' + thumbUrl(tk) + '" alt=""><div><b class="nm">' + name + '</b>' + (b.type === 'center' ? '' : stLine(st)) + '</div>' + closeBtn() + '</div>';
    if (b.built < 1) { h += '<div class="bar"><i id="pB"></i></div>' + btns(b, d); return h; }

    if (b.type === 'house') {
      const nd = Sim.houseNeeds(S, b);
      h += '<div class="row">' + ic('i_pop') + '住民 <b>' + b.res + '</b> / ' + H.cap[b.lvl] + (b.res < H.cap[b.lvl] && b.conn ? ' <span class="sub">' + (b.inc > 0 ? '移り住む人が向かっている' : S.stock.fish + S.stock.bread <= 0 || S.hunger >= 5 ? '食べものがなく、人が来ない' : 'じきに人がやって来る') + '</span>' : '') + '</div>';
      h += '<div class="lbl">いまの暮らし</div><div class="needs">' + needRow(nd.cur) + '</div>';
      if (b.lvl < 4) {
        if (nd.locked) h += '<div class="lbl">つぎの「' + H.names[b.lvl + 1] + '」へ</div><div class="sub">街が「' + RF.TIERS[S.tier + 1].name + '」になると、さらに育つ。</div>';
        else h += '<div class="lbl">つぎの「' + H.names[b.lvl + 1] + '」へ</div><div class="needs">' + needRow(nd.next) + '</div>';
      } else h += '<div class="sub">これ以上なく満ち足りている。</div>';
      if (S.tier >= 2 || b.lvl >= 3) {
        const ap = S._appeal[b.y * RF.N + b.x], parts = Sim.appealParts(S, b.x, b.y);
        h += '<div class="lbl">景観 <b class="' + (ap >= H.appealNeed ? 'good' : 'mid') + '">' + (Math.round(ap * 10) / 10) + '</b> ／ ' + H.appealNeed + '</div><div class="parts">';
        for (const p of parts) h += '<span class="' + (p.v < 0 ? 'neg' : 'pos') + '">' + p.n + ' ' + (p.v > 0 ? '+' : '') + p.v + '</span>';
        h += (parts.length ? '' : '<span class="sub">まわりに何もない</span>') + '</div>';
      }
    } else if (b.type === 'center') {
      const c = Sim.tierCheck(S);
      h += '<div class="row">' + RF.TIERS[S.tier].name + '「' + esc(S.name) + '」</div>';
      if (b.upT > 0) h += '<div class="lbl">建て替えています…</div><div class="bar"><i id="pB"></i></div>';
      else if (c) {
        h += '<div class="lbl">「' + c.t.name + '」へ ― ' + c.t.hall + 'に建て替える</div><div class="reqs">';
        for (const n of c.need) h += '<span class="' + (n.a >= n.b ? 'ok' : 'ng') + '">' + n.n + ' <b>' + Math.min(n.a, n.b) + '</b>/' + n.b + '</span>';
        h += '</div><div class="costl">費用 ' + costHtml(c.t.cost, true) + '</div>' + capNote(c.t.cost);
        const un = unlocks(S.tier + 1);
        if (un.length) h += '<div class="sub">建て替えると：' + un.join('・') + ' が建てられる</div>';
        h += '<div class="btns"><button class="go' + (c.ok ? '' : ' off') + '" data-act="upgrade">建て替える</button></div>';
      } else h += '<div class="sub">街はもっとも大きな姿になった。' + (S.won ? '' : '「名所」から王城を築こう。') + '</div>';
      h += '<div class="row sm">' + ic('i_full') + '蓄えられる量 各 ' + Sim.cap(S) + '</div>';
    } else if (b.type === 'castle') {
      const c = Sim.castleCheck(S);
      if (b.upT > 0) h += '<div class="lbl">築いています…</div><div class="bar"><i id="pB"></i></div>';
      else if (c) {
        h += '<div class="lbl">つぎは「' + c.st.name + '」</div><div class="costl">費用 ' + costHtml(c.st.cost, true) + '</div>' + capNote(c.st.cost);
        h += '<div class="btns"><button class="go' + (c.ok ? '' : ' off') + '" data-act="castle">築きあげる</button></div>';
      } else h += '<div class="sub">王城は完成した。この街の誇り。</div>';
      if (b.lvl < 3) h += btns(b, d);
      return h;
    } else {
      if (d.out) {
        h += '<div class="flow">'; if (d.in) { for (const g in d.in) h += ic(g) + d.in[g]; h += ' → '; } for (const g in d.out) h += ic(g) + d.out[g];
        h += '</div><div class="bar"><i id="pB"></i></div>';
        h += '<div class="row">はかどり <b class="' + effCls(b.eff) + '">' + pct(b.eff) + '</b></div><div class="parts">';
        if (d.res) { const rn = RESN[d.res]; h += '<span class="' + (b.effRes >= 0.9 ? 'pos' : 'neg') + '">' + rn[0] + ' ' + b.resN + rn[1] + (b.resSh ? '（うち ' + b.resSh + rn[1] + 'は分け合い）' : '') + ' → ' + pct(b.effRes) + '</span>'; }
        for (const id of b.cb) { const c = RF.COMBOS.find(q => q.id === id); h += '<span class="pos">' + ic('i_star') + c.name + (c.eff ? ' +' + pct(c.eff) : '') + '</span>'; }
        if (b.mage) h += '<span class="pos">' + ic('i_star') + '魔術師の塔 +25%</span>';
        h += '</div>';
        const dist = b.conn && b.door >= 0 ? S._dS[b.door] : 32767;
        if (dist < 32767) {
          const T = d.time / Math.max(0.01, b.eff * Math.max(0.01, b.staff)), rt = 2 * (dist + 1) / 1.75 + 0.5;
          const rate = Math.min(1 / T, 2 / rt) * 60;
          let o = ''; for (const g in d.out) o += ic(g) + '約' + (Math.round(rate * d.out[g] * 10) / 10);
          const far = 2 * T / rt;   // 1 より小さいほど、運ぶのが追いついていない
          h += '<div class="row sm">届け先まで <b>' + (dist + 1) + '</b>マス' + (far < 0.85 ? '<span class="warn">（遠くて運びきれない）</span>' : far < 1 ? '<span class="sub">（運ぶのに少し手間どっている）</span>' : '') + '</div>' + (far < 0.85 ? '<div class="row sm sub">近くに倉庫を建てると、運ぶ手間が減る。</div>' : '');
          if (b.eff > 0.02 && b.staff > 0) h += '<div class="row sm">1分に ' + o + '</div>';
        }
      }
      if (d.svc) {
        let n = 0; const r = d.rad + (b.radB || 0);
        for (const hh of S.blds) if (hh.type === 'house' && Math.hypot(b.x + b.size / 2 - hh.x - 0.5, b.y + b.size / 2 - hh.y - 0.5) <= r) n++;
        h += '<div class="row">' + ic('i_house') + '家 <b>' + n + '</b>軒に届く</div>';
        if (b.cb.length) { h += '<div class="parts">'; for (const id of b.cb) { const c = RF.COMBOS.find(q => q.id === id); h += '<span class="pos">' + ic('i_star') + c.name + '</span>'; } h += '</div>'; }
        if (d.uses) h += '<div class="row sm">' + ic(d.uses) + goodName(d.uses) + 'を少しずつ使う</div>';
      }
      if (d.aura) { h += '<div class="row">まわりの仕事場が 25% はかどる</div>'; if (b.cb.length) h += '<div class="parts"><span class="pos">' + ic('i_star') + '魔晶の共鳴</span></div>'; }
      if (d.workers) h += '<div class="row sm">' + ic('i_staff') + '働き手 <b>' + Math.round(b.staff * d.workers) + '</b> / ' + d.workers + '</div>';
      if (b.type === 'store') h += '<div class="row">' + ic('i_full') + '蓄えられる量 各 ' + Sim.cap(S) + '</div><div class="sub">仕事場からの届け先になる。近くに置くほど、運ぶ手間が減る。</div>';
      if (b.type === 'trade') h += tradeHtml(b);
      const ak = RF.APPEAL_OF[b.type];
      if (ak && !d.out) { const A = RF.APPEAL[ak]; h += '<div class="row sm">まわりの景観 ' + (A.v > 0 ? '+' : '') + A.v + '</div>'; }
      else if (ak && RF.APPEAL[ak].v < 0 && S.tier >= 2) h += '<div class="row sm warn">まわりの景観 ' + RF.APPEAL[ak].v + '</div>';
    }
    h += btns(b, d);
    return h;
  }
  function btns(b, d) {
    if (b.type === 'center') return '';
    let h = '<div class="btns">';
    if (d.workers && b.built >= 1) h += '<button data-act="toggle">' + (b.on ? '休ませる' : '働かせる') + '</button>';
    h += '<button class="danger" data-act="demolish" data-tip="txt:費用の半分が戻る（建ててすぐなら全額）">取り壊す</button></div>';
    return h;
  }
  function tradeHtml(b) {
    let h = '<div class="lbl">売り買い' + (b.priceB ? ' <span class="pos">' + ic('i_star') + '川港 売値+50%</span>' : '') + '</div><div class="trade">';
    for (const g of RF.GOOD_ORDER) {
      if (!(S.stock[g] > 0 || S.stats.made[g] || S.trade[g])) continue;
      const m = S.trade[g], pr = RF.PRICE[g];
      h += '<div class="tr">' + ic(g) + '<span class="n">' + Math.floor(S.stock[g]) + '</span>' +
        '<button class="' + (m === 'sell' ? 'on' : '') + '" data-act="trade:' + g + ':sell" data-tip="txt:20を超えたぶんを売る（1つ 金貨' + (Math.round(pr * (1 + (b.priceB || 0)) * 10) / 10) + '）">売る</button>' +
        '<button class="' + (m === 'buy' ? 'on' : '') + '" data-act="trade:' + g + ':buy" data-tip="txt:30を下回ると買う（1つ 金貨' + Math.ceil(pr * 2.5) + '）">買う</button></div>';
    }
    return h + '</div>';
  }
  function walkerHtml() {
    const w = S.walkers.find(q => q.id === App.selW);
    if (!w) return '';
    const name = RF.FOLK_NAMES[w.look % RF.FOLK_NAMES.length];
    let s = '';
    if (w.k === 'haul') { let g = ''; for (const k in w.carry) g = goodName(k); s = g + 'を届け先へ運んでいる'; }
    else if (w.k === 'back') s = '仕事場へ戻るところ';
    else if (w.k === 'settler') s = 'この街へ移り住んできた';
    else if (w.k === 'stroll') { const t = Sim.byId(S, w.to); s = w.ret ? '家へ帰るところ' : (t ? (t.type === 'house' ? '近所の家' : t.type === 'center' ? '広場' : B[t.type].name) + 'へ出かけている' : '散歩している'); }
    else s = '街を去っていく…';
    return '<div class="hd"><div><b class="nm">' + name + '</b><div class="st ok"><i></i>' + s + '</div></div>' + closeBtn() + '</div>' +
      '<div class="btns"><button data-act="follow">' + (App.follow === w.id ? 'ついていくのをやめる' : 'ついていく') + '</button></div>';
  }
  function unlocks(tier) {
    const r = [];
    for (const c of RF.CATS) for (const item of RF.CAT_ITEMS[c.id]) { const it = itemInfo(item); if (it.tier === tier) r.push(it.name); }
    return r;
  }
  function act(a) {
    const b = Sim.byId(S, App.sel);
    if (a === 'close') { App.sel = 0; App.selW = 0; App.follow = 0; UI.selectionChanged(); return; }
    if (a === 'follow') { App.follow = App.follow === App.selW ? 0 : App.selW; sfx('click'); UI.selectionChanged(); return; }
    if (a === 'see') { const gl = RF.GOALS[S.goal], q = gl && gl.at && gl.at(S); if (q) { R.focus((q[0] + 0.5) * VT, (q[1] + 0.5) * VT, Math.max(R.cam.ts || R.cam.s, 2)); sfx('click'); } return; }
    if (!b) return;
    if (a === 'toggle') { b.on = !b.on; if (!b.on) b.cyc = b.cyc && false; S.dirty = true; sfx('click'); }
    else if (a === 'demolish') { if (Sim.demolish(S, b)) { App.sel = 0; } }
    else if (a === 'upgrade') { if (Sim.upgradeCenter(S)) sfx('upstart'); else sfx('error'); }
    else if (a === 'castle') { if (Sim.castleNext(S)) sfx('upstart'); else sfx('error'); }
    else if (a.indexOf('trade:') === 0) { const p = a.split(':'); S.trade[p[1]] = S.trade[p[1]] === p[2] ? null : p[2]; if (!S.trade[p[1]]) delete S.trade[p[1]]; sfx('click'); }
    lastInsp = null; updInsp();
  }
  UI.selectionChanged = function () { lastInsp = null; updInsp(); };
  function updInsp() {
    const h = (App.sel || App.selW) && !App.tool ? inspHtml() : '';
    if (h !== lastInsp) {
      lastInsp = h;
      el.inspector.innerHTML = h;
      el.inspector.classList.toggle('hidden', !h);
      if (!h && (App.sel || App.selW) && !App.tool) { App.sel = 0; App.selW = 0; }
    }
    const pb = $('pB');
    if (pb) { const b = Sim.byId(S, App.sel); if (b) pb.style.width = (100 * (b.built < 1 ? b.built : b.upT > 0 ? 1 - b.upT / b.upDur : b.cyc ? b.prog : 0)).toFixed(0) + '%'; }
  }

  // ───────── 上の帯・目標 ─────────
  function updTop() {
    el.tierName.textContent = RF.TIERS[S.tier].name; el.townName.textContent = S.name;
    const cap = S.cap || 4;
    el.vPop.textContent = S.pop + '/' + cap; el.cPop.classList.toggle('amber', S.pop >= cap);
    const short = (S.jobs || 0) - S.pop;
    el.vStaff.textContent = short > 0 ? '-' + short : (S.idle || 0); el.cStaff.classList.toggle('red', short > 0);
    el.vGold.textContent = Math.floor(S.gold);
    const sc = Sim.cap(S), vis = [];
    for (const g of RF.GOOD_ORDER) if (g === 'wood' || g === 'fish' || S.stock[g] > 0 || S.stats.made[g]) vis.push(g);
    const key = vis.join(',');
    if (key !== chipKey) {
      chipKey = key;
      let h = ''; for (const g of vis) h += '<span class="chip" data-g="' + g + '" data-tip="good:' + g + '">' + ic(g) + '<b></b></span>';
      el.goods.innerHTML = h;
    }
    const food0 = S.stock.fish + S.stock.bread <= 0;
    const miss = {}; for (const b of S.blds) if (b.st === 'noin' && b.miss) miss[b.miss] = 1;
    for (const c of el.goods.children) {
      const g = c.dataset.g, n = Math.floor(S.stock[g]);
      c.lastChild.textContent = n;
      c.classList.toggle('amber', n >= sc);
      c.classList.toggle('red', n <= 0 && (((g === 'fish' || g === 'bread') && food0) || !!miss[g]));
    }
  }
  function updGoal() {
    let h;
    if (S.goal >= RF.GOALS.length) h = S.won ? '<div class="gt">王城の街ができあがった。</div><div class="gh">あとは思うままに。写真モード（P）で眺めるのもいい。</div>' : '';
    else {
      const g = RF.GOALS[S.goal], p = g.prog(S), a = Math.min(p[0], p[1]);
      h = '<div class="gl">目標 ' + (S.goal + 1) + '<span>/' + RF.GOALS.length + '</span></div><div class="gt">' + esc(g.text) + '</div>' +
        '<div class="gp"><div class="bar"><i style="width:' + Math.round(100 * a / p[1]) + '%"></i></div><b>' + (g.label ? g.label(S) : a + '/' + p[1]) + '</b>' + (g.gift ? '<span class="gift">達成で ' + costHtml(g.gift, false, true) + '</span>' : '') + '</div>' +
        '<div class="gh">' + esc(g.hint) + (g.at && g.at(S) ? ' <button class="see" data-act="see">' + g.atName + 'を見る</button>' : '') + '</div>';
    }
    if (h !== lastGoal) { lastGoal = h; el.goal.innerHTML = h; el.goal.classList.toggle('hidden', !h); }
  }

  // ───────── お知らせ ─────────
  function toast(html, cls, ms) {
    const d = document.createElement('div');
    d.className = 'toast ' + (cls || '');
    d.innerHTML = html;
    el.toasts.appendChild(d);
    while (el.toasts.children.length > 3) el.toasts.removeChild(el.toasts.firstChild);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 500); }, ms || 4500);
  }
  UI.toast = toast;
  function gated(key, sec) { const t = performance.now() / 1000; if (toastGate[key] && t - toastGate[key] < sec) return false; toastGate[key] = t; return true; }
  function tipOnce(key, html) { if (S.stats.tips[key]) return; S.stats.tips[key] = 1; toast(html, 'tip', 8000); }
  function banner(title, sub, ms) {
    el.banner.innerHTML = '<div class="bt">' + title + '</div>' + (sub ? '<div class="bs">' + sub + '</div>' : '');
    el.banner.classList.remove('hidden'); el.banner.classList.remove('show'); void el.banner.offsetWidth; el.banner.classList.add('show');
    clearTimeout(banner.t); banner.t = setTimeout(() => el.banner.classList.add('hidden'), ms || 6000);
  }
  UI.onEvent = function (st, e) {
    switch (e.t) {
      case 'disc': { const c = RF.COMBOS.find(q => q.id === e.id); toast(ic('i_star') + '<div><b>相性を見つけた：' + c.name + '</b><div>' + esc(c.text) + '</div></div>', 'disc', 9000); break; }
      case 'goal': { const g = RF.GOALS.find(q => q.id === e.id); toast(ic('i_ok') + '<div><b>目標達成</b>' + (e.gift ? ' <span class="gift">' + costHtml(e.gift, false) + '</span>' : '') + '<div>' + esc(g.text) + '</div></div>', 'goal', 3500); lastGoal = ''; el.goal.classList.remove('flash'); void el.goal.offsetWidth; el.goal.classList.add('flash'); break; }
      case 'tier': {
        const un = [];
        for (const c of RF.CATS) for (const item of RF.CAT_ITEMS[c.id]) { const it = itemInfo(item); if (it.tier === e.tier) { newItems[item] = 1; un.push(it.name); } }
        banner(RF.TIERS[e.tier].name + 'になった', (un.length ? '建てられるようになったもの：' + un.join('・') : ''), 8000);
        cardKey = ''; buildCards();
        break;
      }
      case 'stage': if (!S.won) banner(RF.CASTLE[e.lvl].name + 'が築かれた', 'あと ' + (3 - e.lvl) + ' 段で、王城は完成する', 6000); break;
      case 'warn': if (e.k === 'hunger') toast(ic('i_warn') + '<div><b>食べものが尽きた</b><div>このままでは住民が去ってしまう。漁師小屋やパン屋を増やそう。</div></div>', 'bad', 8000); break;
      case 'left': if (gated('left', 20)) toast(ic('i_warn') + '<div>お腹をすかせた住民が、街を去っていった…</div>', 'bad', 5000); break;
      case 'evolve': {
        const k = 'ev' + e.lvl;
        if (!S.stats.tips[k]) { S.stats.tips[k] = 1; toast(ic('i_up') + '<div><b>家が「' + H.names[e.lvl] + '」に建て替わった</b><div>' + (e.lvl === 2 ? '暮らしが満たされた家は、ひとりでに育つ。住める人も税も増える。' : e.lvl === 3 ? '町屋は6人が住める。' : '石の館は9人が住める。街いちばんの住まい。') + '</div></div>', 'goal', 7000); }
        break;
      }
      case 'devolve': if (gated('dev', 25)) toast(ic('i_warn') + '<div><b>家がしぼんでしまった</b><div>ほしいものが長く届かないと、前の姿に戻る。家をクリックして確かめよう。</div></div>', 'bad', 7000); break;
      case 'built': { const b = Sim.byId(S, e.id); if (b && B[b.type].out && !b.conn) tipOnce('noroad', ic('i_road') + '<div><b>道に面していない建物は働けない</b><div>「道」でつなぐと、運び手が広場や倉庫へ届けはじめる。</div></div>'); break; }
    }
  };

  // ───────── 毎こま ─────────
  function update(force) {
    updTop(); updGoal(); updCards(); updInsp();
    // その場に合わせたひとこと（一度だけ）
    if (S.goal >= 2) {
      if (S.pop >= (S.cap || 4) && S.pop > 4) tipOnce('cap', ic('i_house') + '<div><b>家がいっぱいになった</b><div>家を建てると、また人が移り住んでくる。</div></div>');
      if ((S.jobs || 0) > S.pop + 1) tipOnce('staff', ic('i_staff') + '<div><b>働き手が足りない</b><div>家を増やして人を呼ぶか、建物をクリックして休ませよう。</div></div>');
      const cap = Sim.cap(S); for (const g of RF.GOOD_ORDER) if (S.stock[g] >= cap) { tipOnce('full', ic('i_full') + '<div><b>蓄えがいっぱいになった</b><div>「倉庫」を建てると、蓄えられる量が増える。</div></div>'); break; }
    }
  }
  UI.frame = function (dt) {
    if (!S || !App.running) return;
    tAcc += dt; tSlow += dt;
    if (tAcc > 0.25) { tAcc = 0; update(); if (tipKey && !el.cardtip.classList.contains('hidden') && (tipKey[0] === 'g' || tipKey[0] === 'v')) el.cardtip.innerHTML = tipHtml(tipKey); }
    const pb = $('pB');
    if (pb) { const b = Sim.byId(S, App.sel); if (b) pb.style.width = (100 * (b.built < 1 ? b.built : b.upT > 0 ? 1 - b.upT / b.upDur : b.cyc ? b.prog : 0)).toFixed(0) + '%'; }
    // カーソルのそばの見通し
    const m = RF.Input.m, g = App.ghost;
    let h = '';
    if (g && m.in && !App.photo && m.mode !== 'rot' && m.mode !== 'pan') h = ghostTip(g);
    if (h !== lastTip) { lastTip = h; el.tip.innerHTML = h; el.tip.classList.toggle('hidden', !h); }
    if (h) {
      const x = m.x * R.px + 22, y = m.y * R.px + 20, w = el.tip.offsetWidth, hh = el.tip.offsetHeight;
      el.tip.style.left = Math.min(window.innerWidth - w - 6, x) + 'px';
      el.tip.style.top = (y + hh > window.innerHeight - 150 ? m.y * R.px - hh - 16 : y) + 'px';
    }
  };
  UI.speedChanged = function () {
    for (const b of document.querySelectorAll('.sb')) { const n = +b.dataset.speed; b.classList.toggle('on', n === 0 ? App.paused : (!App.paused && App.speed === n)); }
  };

  // ───────── 写真モード ─────────
  UI.photoChanged = function () {
    el.hud.classList.toggle('photo', App.photo);
    el.photobar.classList.toggle('hidden', !App.photo);
    el.inspector.classList.add('hidden'); lastInsp = '';
    if (App.photo) photoBar();
  };
  function photoBar() {
    const ft = R.forceT;
    const tb = (v, n) => '<button class="' + ((ft === v || (v === null && (ft === null || ft === undefined))) ? 'on' : '') + '" data-m="pt:' + v + '">' + n + '</button>';
    el.photobar.innerHTML = '<span>時刻</span>' + tb(null, '流れのまま') + tb(0.25, '昼') + tb(0.6, '夕') + tb(0.8, '夜') +
      '<span class="sep"></span><button class="' + (App.orbit ? 'on' : '') + '" data-m="orbit">ゆっくり回す</button><span class="sep"></span><button data-m="photoEnd">もどる（P）</button>';
  }

  // ───────── 題字 ─────────
  UI.showTitle = function () {
    const sv = App.readSave();
    const nm = RF.TOWN_NAMES[(Math.random() * RF.TOWN_NAMES.length) | 0];
    el.title.classList.remove('hidden'); el.hud.classList.add('hidden');
    el.title.innerHTML =
      '<div class="tw"><div class="t1">REALMFORGE</div><div class="t2"><i></i>I — TOWN<i></i></div>' +
      '<div class="t3">小さな焚き火から、王城の街へ。</div>' +
      '<div class="tp panel">' +
      (sv ? '<button class="go big" data-m="continue">つづきから<span>' + RF.TIERS[sv.tier].name + '「' + esc(sv.name) + '」・人口 ' + sv.pop + '</span></button><div class="or">または</div>' : '') +
      '<label>街の名前<div class="nmrow"><input id="nameIn" maxlength="12" value="' + esc(nm) + '"><button data-m="dice" data-tip="txt:名前をかえる">↻</button></div></label>' +
      '<button class="go' + (sv ? '' : ' big') + '" data-m="new">' + (sv ? '新しい街をつくる' : '街づくりをはじめる') + '</button>' +
      '</div>' +
      '<div class="t4">左クリック：建てる・選ぶ　／　ドラッグ：視点を動かす　／　右ドラッグ：ぐるりと回す　／　ホイール：寄る・引く</div></div>';
  };
  UI.hideTitle = function () { el.title.classList.add('hidden'); };

  // ───────── 重ねる紙（メニュー・記録・遊びかた・結び） ─────────
  function openModal(html, soft, cls) {
    modal = { soft: soft !== false };
    el.sheet.className = 'sheet panel ' + (cls || '');
    el.sheet.innerHTML = html;
    el.modal.classList.remove('hidden');
    hideCardTip();
  }
  UI.modalOpen = () => !!modal;
  UI.closeModal = function () { modal = null; el.modal.classList.add('hidden'); };
  UI.openMenu = function () {
    const o = App.opts;
    openModal('<h2>メニュー</h2>' +
      '<div class="mrow"><button class="go" data-m="close">街にもどる</button><button data-m="help">遊びかた</button><button data-m="book">街の記録</button></div>' +
      '<div class="opt"><label>効果音<input type="range" min="0" max="1" step="0.05" value="' + o.sfx + '" data-o="sfx"></label>' +
      '<label>音楽<input type="range" min="0" max="1" step="0.05" value="' + o.music + '" data-o="music"></label>' +
      '<label class="ck"><input type="checkbox" ' + (o.night ? 'checked' : '') + ' data-o="night">昼と夜がめぐる</label>' +
      '<label>ドットの大きさ<select data-o="px"><option value="0"' + (o.px === 0 ? ' selected' : '') + '>おまかせ</option><option value="2"' + (o.px === 2 ? ' selected' : '') + '>細かい</option><option value="3"' + (o.px === 3 ? ' selected' : '') + '>ふつう</option><option value="4"' + (o.px === 4 ? ' selected' : '') + '>大きい</option></select></label></div>' +
      '<div class="mrow"><button data-m="save">いま保存する</button><button data-m="title">題字へもどる</button><button class="danger" data-m="restart">最初からやり直す</button></div>' +
      '<div class="sub">街は自動で保存される（このブラウザの中）。</div>');
    el.sheet.querySelectorAll('[data-o]').forEach(i => i.addEventListener('input', () => {
      const k = i.dataset.o;
      if (k === 'night') { o.night = i.checked; R.opts.night = o.night; }
      else if (k === 'px') { o.px = +i.value; R.opts.px = o.px; R.resize(); }
      else { o[k] = +i.value; if (RF.Audio) RF.Audio.applyVol(); }
      App.saveOpts();
    }));
  };
  UI.openHelp = function () {
    openModal('<h2>遊びかた</h2><div class="help">' +
      '<div class="hc"><h3>視点</h3><table>' +
      '<tr><td>ドラッグ／WASD</td><td>動かす</td></tr><tr><td>右ドラッグ／Q・E</td><td>ぐるりと回す</td></tr><tr><td>ホイール</td><td>寄る・引く</td></tr><tr><td>Home</td><td>向きをもどす</td></tr></table>' +
      '<h3>街づくり</h3><table>' +
      '<tr><td>左クリック</td><td>建てる・選ぶ</td></tr><tr><td>押したままなぞる</td><td>道・畑・家・城壁</td></tr><tr><td>右クリック／Esc</td><td>やめる</td></tr><tr><td>R</td><td>建物の向き</td></tr><tr><td>X</td><td>取り壊し</td></tr>' +
      '<tr><td>Space／1・2・3</td><td>止める／速さ</td></tr><tr><td>N</td><td>家のほしいもの</td></tr><tr><td>L</td><td>景観の色分け</td></tr><tr><td>P</td><td>写真モード</td></tr></table></div>' +
      '<div class="hc"><h3>街のしくみ</h3><ul>' +
      '<li>建物は<b>道に面する</b>と働きだす。できたものは運び手が<b>広場か倉庫</b>へ届ける。近いほど多くつくれる。</li>' +
      '<li>森・水辺・岩場など、<b>置く場所</b>で「はかどり」が変わる。置く前にカーソルのそばに出る。</li>' +
      '<li>家は、ほしいものが届くと<b>ひとりでに建て替わる</b>。ふきだしがほしいものの合図。</li>' +
      '<li>建物の<b>組み合わせ</b>で「相性」が見つかることがある。「何かありそうだ…」が合図。</li>' +
      '<li>人口と家が育ったら、広場をクリックして<b>建て替える</b>と、街が次の姿になる。</li></ul></div></div>' +
      '<div class="mrow"><button class="go" data-m="close">とじる</button></div>', true, 'wide');
  };
  UI.openBook = function () {
    const day = Math.floor(S.time / 300) + 1, nd = Object.keys(S.disc).length;
    let nb = 0, nh = [0, 0, 0, 0, 0]; for (const b of S.blds) { if (b.type !== 'center') nb++; if (b.type === 'house' && b.built >= 1) nh[b.lvl]++; }
    let h = '<h2>' + RF.TIERS[S.tier].name + '「' + esc(S.name) + '」の記録</h2><div class="book"><div class="bc"><h3>いまの街</h3><table>' +
      '<tr><td>日数</td><td>' + day + '日目</td></tr><tr><td>人口</td><td>' + S.pop + '人（最高 ' + S.stats.peak + '人）</td></tr><tr><td>建物</td><td>' + nb + '</td></tr>' +
      '<tr><td>家</td><td>小屋 ' + nh[1] + '・木の家 ' + nh[2] + '・町屋 ' + nh[3] + '・石の館 ' + nh[4] + '</td></tr><tr><td>敷いた道</td><td>' + S.stats.roads + 'マス</td></tr></table>' +
      '<h3>つくったもの</h3><div class="made">';
    for (const g of RF.GOOD_ORDER) if (S.stats.made[g]) h += '<span>' + ic(g) + S.stats.made[g] + '</span>';
    h += '</div></div><div class="bc"><h3>見つけた相性 ' + nd + ' / ' + RF.COMBOS.length + '</h3><div class="combos">';
    for (const c of RF.COMBOS) {
      const known = S.disc[c.id], locked = B[c.a].tier > S.tier;
      h += '<div class="co' + (known ? ' k' : '') + '">' + ic(known ? 'i_star' : 'i_lock') + '<div><b>' + (known ? c.name : '？？？') + '</b><div>' + (known ? esc(c.text) : locked ? 'まだ先の話。' : B[c.a].name + 'にまつわる何か。') + '</div></div></div>';
    }
    h += '</div></div></div><div class="mrow"><button class="go" data-m="close">とじる</button></div>';
    openModal(h, true, 'wide');
  };
  UI.ending = function () {
    const day = Math.floor(S.won / 300) + 1, nd = Object.keys(S.disc).length;
    let nb = 0; for (const b of S.blds) if (b.type !== 'center') nb++;
    openModal('<div class="end"><div class="e1">王城、完成。</div><div class="e2">焚き火ひとつだった集落は、' + day + '日で王城の街「' + esc(S.name) + '」になった。</div>' +
      '<div class="es"><span>' + ic('i_pop') + '人口 <b>' + S.pop + '</b></span><span>' + ic('i_house') + '建物 <b>' + nb + '</b></span><span>' + ic('i_star') + '相性 <b>' + nd + '</b>/' + RF.COMBOS.length + '</span></div>' +
      '<div class="e3">街づくりはここからも続けられる。見つけていない相性や、もっと美しい街並みを探してみよう。</div>' +
      '<div class="mrow"><button class="go" data-m="endPhoto">写真モードで眺める</button><button data-m="close">街づくりをつづける</button></div></div>', false, 'endsheet');
  };
  function menuAct(m, t) {
    if (m === 'close') { sfx('click'); UI.closeModal(); }
    else if (m === 'help') UI.openHelp();
    else if (m === 'book') UI.openBook();
    else if (m === 'save') { App.save(); UI.closeModal(); toast(ic('i_ok') + '<div>保存した</div>', 'goal', 2500); }
    else if (m === 'title') { App.save(); UI.closeModal(); App.backdrop(); UI.showTitle(); }
    else if (m === 'restart') openModal('<h2>最初からやり直す</h2><div class="sub big">いまの街は消える。ほんとうにやり直す？</div><div class="mrow"><button class="danger" data-m="restartYes">やり直す</button><button class="go" data-m="close">やめる</button></div>');
    else if (m === 'restartYes') { UI.closeModal(); const n = S.name; App.newGame(n); }
    else if (m === 'new') {
      const nm = ($('nameIn').value || '').trim() || RF.TOWN_NAMES[0];
      if (App.hasSave() && !t.dataset.sure) { t.dataset.sure = '1'; t.textContent = 'いまの街は消える。もう一度押してはじめる'; t.classList.add('danger'); return; }
      sfx('goal'); App.newGame(nm);
    }
    else if (m === 'continue') { sfx('goal'); App.continueGame(); }
    else if (m === 'dice') { const i = $('nameIn'); let n; do { n = RF.TOWN_NAMES[(Math.random() * RF.TOWN_NAMES.length) | 0]; } while (n === i.value); i.value = n; sfx('click'); }
    else if (m.indexOf('pt:') === 0) { const v = m.slice(3); R.forceT = v === 'null' ? null : +v; photoBar(); sfx('click'); }
    else if (m === 'orbit') { App.orbit = !App.orbit; photoBar(); sfx('click'); }
    else if (m === 'photoEnd') App.setPhoto(false);
    else if (m === 'endPhoto') { UI.closeModal(); App.setPhoto(true); }
  }
  UI.toggleMute = function () { const A = RF.Audio; if (!A) return; A.setMuted(!A.muted); toast('<div>' + (A.muted ? '音を消した' : '音を出した') + '（M）</div>', '', 1800); };
})();
