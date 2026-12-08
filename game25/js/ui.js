// REALMFORGE III — GROWTH ／ 画面の表示（上の帯・街の望み・建てる札・詳細・ラベル・お知らせ）
(function (root) {
  'use strict';
  const D = root.RF3_DATA, Sim = root.RF3_SIM, R = root.RF3_RENDER, IC = root.RF3_ICONS, W = root.RF3_WORLD;
  const G = D.GOODS;
  const U = { tool: null, sel: null, trade: null };
  let Gm = null; // main から渡される本体
  let A = null;
  let thumbs = {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gi = (g, cls) => IC.img(g, cls || '');
  const fmt = (n) => Math.floor(n + 1e-6);
  function costHTML(S, c, opt) {
    const a = [];
    for (const g in c) {
      const have = g === 'gold' ? S.gold : (S.stock[g] || 0);
      const ok = have + 1e-6 >= c[g];
      a.push('<span class="cost' + (ok ? '' : ' lack') + '">' + gi(g) + c[g] + '</span>');
    }
    return a.join(' ') || (opt && opt.free ? '<span class="cost">無料</span>' : '');
  }

  U.init = function (game, audio) {
    Gm = game; A = audio;
    const types = D.BUILD_ORDER.concat(['castle']);
    try { thumbs = R.thumbs(types); } catch (e) { thumbs = {}; console.warn(e); }
    // 上の帯のボタン
    $('ctrl').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      A.se('click');
      const c = b.dataset.c;
      if (c.startsWith('sp')) Gm.setSpeed(+c.slice(2));
      if (c === 'home') Gm.home();
      if (c === 'help') U.help();
      if (c === 'menu') U.menu();
      if (c === 'snd') { A.setOn(!A.on); Gm.saveSettings(); U.refreshCtrl(); }
      if (c === 'photo') Gm.photo(true);
      if (c === 'night') Gm.toggleNight();
    });
    $('build').addEventListener('click', (e) => {
      const c = e.target.closest('.card');
      if (!c) return;
      const t = c.dataset.t;
      if (t === 'castle') { A.se('click'); U.setTool(null); Gm.focus({ kind: 'castle' }); return; }
      const st = Sim.cardState(Gm.S, t);
      if (!st.open) { A.se('error'); U.toast(st.why || 'まだ建てられない', 'warn'); return; }
      A.se('click');
      U.setTool(U.tool === t ? null : t);
      c.classList.remove('new');
      Gm.S.flags['seen_' + t] = 1;
    });
    $('build').addEventListener('mousemove', (e) => {
      const c = e.target.closest('.card');
      if (!c) { U.tip(null); return; }
      U.tip(cardTip(c.dataset.t), e.clientX, e.clientY, true);
    });
    $('build').addEventListener('mouseleave', () => U.tip(null));
    $('top').addEventListener('mousemove', (e) => {
      const c = e.target.closest('[data-tip]');
      if (!c) { U.tip(null); return; }
      U.tip(topTip(c.dataset.tip), e.clientX, e.clientY + 10);
    });
    $('top').addEventListener('mouseleave', () => U.tip(null));
    $('top').addEventListener('click', (e) => {
      const c = e.target.closest('[data-tip="routes"]');
      if (c) { A.se('click'); U.select({ kind: 'routes' }); }
    });
    $('compass').addEventListener('click', () => { A.se('click'); R.camYaw(0); });
    $('dreams').addEventListener('mouseenter', () => { dreamHover = true; });
    $('dreams').addEventListener('mouseleave', () => { dreamHover = false; });
    $('dreams').addEventListener('click', (e) => {
      if (e.target.closest('.dtoggle')) { A.se('click'); dreamFold = !dreamFold; dreamKey = ''; dreamHover = false; renderDreams(Gm.S); dreamHover = true; return; }
      const d = e.target.closest('.dream');
      if (!d) return;
      A.se('click');
      const it = U.dreamList[+d.dataset.k];
      if (it) Gm.focusDream(it.focus);
    });
    $('dreams').addEventListener('mousemove', (e) => { if (e.target.closest('.dtoggle')) U.tip('望みを たたむ／ひらく', e.clientX, e.clientY + 12); else U.tip(null); });
    $('panel').addEventListener('click', onPanelClick);
    $('labels').addEventListener('click', (e) => {
      const l = e.target.closest('[data-w]');
      if (!l) return;
      A.se('click');
      const w = JSON.parse(l.dataset.w);
      Gm.focus(w);
    });
    $('toasts').addEventListener('click', (e) => {
      const t = e.target.closest('[data-w]');
      if (!t) return;
      A.se('click');
      Gm.focus(JSON.parse(t.dataset.w));
    });
    U.refreshCtrl();
    U.buildCards(true);
  };

  // ---- 上の帯 ----
  let topT = 0, lastStock = {};
  function renderTop(S) {
    const cal = Sim.calendar(S);
    $('townName').textContent = D.TOWN_NAME;
    $('rank').textContent = D.RANKS[S.rank].name;
    $('cal').textContent = cal.year + '年目 ' + cal.name;
    const free = Math.max(0, S.free);
    const car = Sim.caravans(S);
    let h = '';
    h += '<div class="chip" data-tip="pop">' + gi('pop') + '<b>' + S.pop + '</b><small>人</small></div>';
    const filled = Math.min(S.jobs, S.pop);
    h += '<div class="chip' + (filled < S.jobs ? ' warnc' : '') + '" data-tip="work">' + gi('worker') + '<b>' + filled + '/' + S.jobs + '</b><small>働き手</small></div>';
    h += '<div class="chip" data-tip="gold">' + gi('gold') + '<b>' + fmt(S.gold) + '</b></div>';
    h += '<div class="chip click" data-tip="routes">' + gi('caravan') + '<b>' + S.routes.length + '/' + car + '</b><small>隊商</small></div>';
    $('stats').innerHTML = h;
    let g = '';
    for (const k of D.GOOD_ORDER) {
      if (!S.ever[k]) continue;
      const v = fmt(S.stock[k] || 0);
      const net = (S.flow.made[k] || 0) - (S.flow.used[k] || 0);
      const short = S.short[k] && v <= 0;
      const prev = lastStock[k];
      const flash = prev != null && v > prev ? ' up' : (prev != null && v < prev - 0.5 ? ' down' : '');
      lastStock[k] = v;
      g += '<div class="chip good' + (short ? ' warnc' : '') + (v >= D.STORE ? ' full' : '') + flash + '" data-tip="g:' + k + '">' + gi(k) + '<b>' + v + '</b>' +
        (Math.abs(net) >= 0.05 ? '<i class="' + (net > 0 ? 'pos' : 'neg') + '">' + (net > 0 ? '▲' : '▼') + '</i>' : '') + '</div>';
    }
    $('goods').innerHTML = g;
    const tp = $('top');
    if (tp.dataset.w !== String(innerWidth)) { tp.dataset.w = String(innerWidth); tp.classList.remove('tight'); }
    if (!tp.classList.contains('tight') && $('goods').offsetHeight > 32) tp.classList.add('tight');
  }
  function topTip(k) {
    const S = Gm.S;
    if (k === 'pop') {
      const lv = [0, 0, 0, 0, 0];
      for (const b of S.b) if (b.type === 'house' && b.done) lv[b.lvl]++;
      let s = '<b>人口 ' + S.pop + '人</b><br>家に住んでいる人。家は暮らしの品と近くの施設がそろうと建て替わり、住める人がふえる。<br>';
      for (let l = 1; l <= 4; l++) if (lv[l]) s += D.HOUSE[l].name + ' ' + lv[l] + '軒　';
      s += '<br>税（金貨）：' + (S.taxRate || 0).toFixed(2) + '／日';
      return s;
    }
    if (k === 'work') return '<b>働き手 ' + Math.min(S.jobs, S.pop) + '／' + S.jobs + '</b><br>畑や仕事場の仕事の数と、ついている人。足りないときは家を建てて人をふやそう。<br>手のあいている人：' + Math.max(0, S.free) + '人（新しい仕事場を建てると働きに出る）';
    if (k === 'gold') return '<b>金貨 ' + fmt(S.gold) + '</b><br>家の税と、街を通る旅の商人の通行料で入る。建物や騎士、城に使う。交易で品の代わりに送ることもできる（少し割高）。';
    if (k === 'routes') return '<b>隊商 ' + S.routes.length + '／' + Sim.caravans(S) + '</b><br>品を積んで都市と行き来する。押すと一覧。都市を押すと、交易路をひらける。<br>市場・隊商宿・港の商館でふえる。';
    if (k.startsWith('g:')) {
      const g = k.slice(2);
      const v = fmt(S.stock[g] || 0);
      const mk = S.flow.made[g] || 0, us = S.flow.used[g] || 0;
      let s = '<b>' + gi(g) + G[g].name + ' ' + v + '</b>（倉は ' + D.STORE + ' まで）<br>';
      s += 'この10日：つくる・とどく <span class="pos">+' + mk.toFixed(2) + '</span>／日　つかう <span class="neg">−' + us.toFixed(2) + '</span>／日<br>';
      const CAT = { work: '仕事場', trade: '交易', live: '暮らし', build: '建物・城' };
      const part = (o) => Object.keys(o || {}).filter((c) => o[c] >= 0.005).sort((a, b) => o[b] - o[a]).map((c) => CAT[c] + ' ' + o[c].toFixed(2)).join('・');
      const pm = part(S.flow.madeC && S.flow.madeC[g]), pu = part(S.flow.usedC && S.flow.usedC[g]);
      if (pm || pu) s += '<span class="dim">' + (pm ? '入り：' + pm : '') + (pm && pu ? '<br>' : '') + (pu ? '出：' + pu : '') + '</span><br>';
      s += '<span class="dim">' + (USE[g] || '') + '</span>';
      if (S.short[g] && v <= 0) s += '<br><span class="neg">足りていない！</span>';
      return s;
    }
    return '';
  }
  const USE = {
    grain: 'みんなの食べもの。パン屋の材料。鉱山と森の町がほしがる。', wood: '家や建物の材料。牧場と港の町がほしがる。', stone: '市場・城・橋など大きな建物の材料。',
    bread: '「木組みの家」から上の暮らしの品。鉱山の町の大好物。', wool: '機織り小屋で布になる。', cloth: '「石の家」から上の暮らしの品。港町が帆に使う。',
    iron: '鍛冶場で道具になる。騎士の鎧にもなる。', tools: '「館」の暮らしの品。森と牧場の町が高く買う。', glass: '礼拝堂と城の大広間に要る。魔導都市がほしがる。',
    horse: '騎士を迎えるのに要る。', crystal: '城のいただきの「王冠の灯」に要る。'
  };

  U.refreshCtrl = function () {
    const sp = Gm.speed;
    for (const b of document.querySelectorAll('#ctrl [data-c^="sp"]')) b.classList.toggle('on', +b.dataset.c.slice(2) === sp);
    const s = document.querySelector('#ctrl [data-c="snd"]');
    if (s) s.classList.toggle('off', !A.on);
  };

  // ---- 建てる札 ----
  let cardKey = '';
  U.buildCards = function (force) {
    const S = Gm.S;
    if (!S) return;
    // 建てきった札も同じ場所に残す（消すと、となりの札が動いて押しまちがえる）。置き終えた贈り物だけ消す
    const list = D.BUILD_ORDER.filter((t) => Sim.cardState(S, t).known && !(D.B[t].gift && Sim.count(S, t) >= D.B[t].max));
    const key = list.map((t) => {
      const st = Sim.cardState(S, t);
      const B = D.B[t];
      const full = B.max && Sim.count(S, t) >= B.max;
      return t + (st.open ? 1 : 0) + (full ? 'f' : '') + (Sim.canPay(S, Sim.cost(S, t)) ? 'p' : '') + (U.tool === t ? 's' : '') + (S.flags['seen_' + t] ? '' : 'n');
    }).join(',') + '|' + S.castle.stage + (S.castle.prog ? 'p' : '') + (Sim.canBuildCastle(S).ok ? 'c' : '');
    if (key === cardKey && !force) return;
    cardKey = key;
    let h = '';
    for (const t of list) {
      const B = D.B[t];
      const st = Sim.cardState(S, t);
      const full = B.max && Sim.count(S, t) >= B.max;
      const c = Sim.cost(S, t);
      const can = st.open && !full && Sim.canPay(S, c);
      const isNew = !S.flags['seen_' + t] && !full && st.open && !['house', 'field', 'woodcut', 'market'].includes(t);
      h += '<div class="card' + (st.open ? '' : ' locked') + (full ? ' full' : '') + (can ? ' can' : '') + (U.tool === t ? ' sel' : '') + (isNew ? ' new' : '') + (B.gift ? ' gift' : '') + '" data-t="' + t + '">' +
        '<img class="th" src="' + (thumbs[t] || IC.url('house')) + '" alt="">' +
        '<div class="nm">' + B.name + '</div>' +
        '<div class="cs">' + (st.open ? (full ? '<span class="dim">建てきった</span>' : costHTML(S, c, { free: true })) : '<span class="dim">🔒</span>') + '</div></div>';
    }
    // 城
    const cn = Sim.castleNext(S);
    h += '<div class="sep"></div><div class="card castle' + (Sim.canBuildCastle(S).ok ? ' can' : '') + '" data-t="castle"><img class="th" src="' + (thumbs.castle || IC.url('castle')) + '" alt="">' +
      '<div class="nm">城</div><div class="cs">' + (S.castle.prog ? '<span class="dim">普請中</span>' : cn ? '<span class="dim">' + S.castle.stage + '/4</span>' : '<span class="dim">完成</span>') + '</div></div>';
    $('build').innerHTML = h;
  };
  function cardTip(t) {
    const S = Gm.S;
    if (t === 'castle') {
      const cn = Sim.castleNext(S);
      return '<b>丘の城</b><br>' + (cn ? '次は「' + cn.name + '」：' + cn.desc + '<br>' + costHTML(S, Sim.castleCost(S)) : (S.castle.prog ? '普請のさいちゅう' : 'すべて築いた')) + '<br><span class="dim">押すと丘へ。</span>';
    }
    const B = D.B[t];
    const st = Sim.cardState(S, t);
    let s = '<b>' + B.name + '</b>' + (B.jobs ? '　<span class="dim">働き手 ' + B.jobs + '</span>' : '') + '<br>' + B.desc;
    if (st.open) s += '<br>' + costHTML(S, Sim.cost(S, t), { free: true });
    else s += '<br><span class="neg">' + esc(st.why) + '</span>';
    if (B.max) s += '<br><span class="dim">' + Sim.count(S, t) + '／' + B.max + 'つ</span>';
    return s;
  }
  U.setTool = function (t) {
    U.tool = t;
    if (!t) U.tip(null);
    R.showPlacement(Gm.S, t);
    if (t && !R.placeSpots) {
      const B = D.B[t];
      U.toast(B.name + 'を置ける空き地がない' + (B.w * B.h > 1 ? '（' + B.w + '×' + B.h + 'マス要る）' : '') + '。建物を取り壊すと空く（建物の札の「取り壊す」）', 'warn');
    }
    if (t) U.select(null);
    U.buildCards(true);
    document.body.classList.toggle('placing', !!t);
  };

  // ---- 街の望み ----
  U.dreamList = [];
  let dreamKey = '', dreamShape = '', dreamHover = false, dreamFold = false;
  function renderDreams(S) {
    // マウスで指しているあいだは並びを変えない（押そうとした項目が動かないように）
    if (dreamHover) return;
    const list = Sim.dreams(S);
    const key = list.map((d) => d.text).join('|') + (dreamFold ? '#' : '') + (list.length ? '' : '@' + Math.floor(S.t));
    if (key === dreamKey) return;
    dreamKey = key;
    U.dreamList = list;
    let h = '<div class="ttl">街の望み<span class="dtoggle">' + (dreamFold ? '▸ ひらく（' + list.length + '）' : '▾ たたむ') + '</span></div>';
    list.forEach((d, k) => {
      h += '<div class="dream p' + (d.pri >= 100 ? 'hi' : '') + '" data-k="' + k + '">' + IC.img(d.icon === 'market' ? 'market' : d.icon, 'di') + '<span>' + esc(d.text) + '</span></div>';
    });
    if (!list.length) {
      // 望みがないときも、いま何を待っているかを言う（「順調」は結末のあとだけ）
      const bld = S.b.filter((o) => !o.done).sort((x, y) => (D.B[y.type].days - y.prog) - (D.B[x.type].days - x.prog))[0];
      const msg = bld ? D.B[bld.type].name + 'を建てているところ（あと ' + Math.max(1, Math.ceil(D.B[bld.type].days - bld.prog)) + '日）。▶▶ で時を進めて待とう'
        : S.flags.victory ? '街は順調。眺めて楽しもう' : 'いまは品がたまるのを待つとき。▶▶ で時を進めよう';
      h += '<div class="dream dim"><span>' + esc(msg) + '</span></div>';
    }
    $('dreams').innerHTML = h;
    $('dreams').classList.toggle('fold', dreamFold);
    // 望みの顔ぶれが変わったときだけ光らせる（数が変わっただけでは光らせない）
    const shape = list.map((d) => d.icon + JSON.stringify(d.focus)).join('|');
    if (shape !== dreamShape) {
      dreamShape = shape;
      $('dreams').classList.remove('flash'); void $('dreams').offsetWidth; $('dreams').classList.add('flash');
    }
  }

  // ---- 選んだものの詳細 ----
  U.select = function (w) {
    U.sel = w;
    R.select(Gm.S, w && w.kind !== 'routes' ? w : null);
    if (w && w.kind === 'city') {
      const c = Gm.S.cities[w.id];
      if (!U.trade || U.trade.city !== w.id || w.recv) U.trade = defaultTrade(Gm.S, c, w.recv);
    }
    panelKey = '';
    renderPanel(Gm.S);
  };
  function defaultTrade(S, c, recv) {
    // 送る品は相手がほしがる余りもの、受けとる品は街がいま要るもの
    const t = Sim.suggestTrade(S, c.id);
    if (recv && c.rate[recv] != null) t.recv = recv;
    if (t.send === t.recv) t.send = 'gold';
    return { city: c.id, send: t.send, recv: t.recv };
  }
  let panelKey = '', panelT = 0;
  function renderPanel(S) {
    const w = U.sel;
    const el = $('panel');
    if (!w) { el.classList.add('hidden'); panelKey = ''; return; }
    let h = '';
    try { h = PANEL[w.kind] ? PANEL[w.kind](S, w) : ''; } catch (e) { console.error(e); h = ''; }
    if (!h) { U.sel = null; R.select(S, null); el.classList.add('hidden'); return; }
    if (h === panelKey) return;
    panelKey = h;
    const old = el.querySelector('.pin');
    const keep = old && el.dataset.kind === w.kind + (w.id || '') ? old.scrollTop : 0;
    el.dataset.kind = w.kind + (w.id || '');
    el.innerHTML = '<div class="x" data-act="close">×</div><div class="pin">' + h + '</div>';
    const pin = el.querySelector('.pin');
    pin.scrollTop = keep;
    el.classList.remove('hidden');
    // 下にまだ続きがあるときは、下の端をぼかして知らせる
    const more = () => pin.classList.toggle('more', pin.scrollTop + pin.clientHeight < pin.scrollHeight - 4);
    pin.addEventListener('scroll', more);
    more();
  }
  function hearts(c) {
    let s = '';
    for (let k = 1; k <= 3; k++) s += '<span class="hrt' + (c.flv >= k ? ' on' : '') + '">♥</span>';
    return s;
  }
  function bar(v, max, cls) {
    const f = Math.max(0, Math.min(1, v / max));
    return '<span class="bar ' + (cls || '') + '"><i style="width:' + (f * 100).toFixed(1) + '%"></i></span>';
  }
  function btn(act, label, ok, why, extra) {
    return '<button data-act="' + act + '"' + (ok ? '' : ' class="dis"') + (extra || '') + '>' + label + '</button>' + (ok || !why ? '' : '<div class="why">' + esc(why) + '</div>');
  }
  const ROUTE_ST = { load: '街で荷を待っている', out: '行き道', trade: '取引中', back: '帰り道' };
  const PANEL = {
    building(S, w) {
      const b = S.b.find((o) => o.id === w.id);
      if (!b) return '';
      const B = D.B[b.type];
      let h = '';
      const name = b.type === 'house' ? D.HOUSE[b.lvl].name : B.name;
      h += '<div class="ph"><img class="pth" src="' + (thumbs[b.type] || '') + '"><div><div class="pt">' + name + '</div><div class="ps">' + (b.type === 'house' ? '家（' + b.lvl + '/4）' : esc(B.desc)) + '</div></div></div>';
      if (!b.done) h += '<p>建てているところ… あと ' + Math.max(1, Math.ceil(B.days - b.prog)) + '日</p>';
      if (b.type === 'house' && b.done) {
        const cap = Sim.houseCap(S, b);
        h += '<div class="row">' + gi('pop') + '住んでいる人 <b>' + b.res + '／' + cap + '</b>' + bar(b.res, cap) + '</div>';
        h += '<div class="row">' + gi('gold') + '税 ' + (b.res * D.HOUSE[b.lvl].tax).toFixed(2) + '／日</div>';
        const H = D.HOUSE[b.lvl];
        if (H.need) {
          h += '<div class="sub">いまの暮らしに要るもの</div><div class="row">';
          for (const g of H.need) h += '<span class="tag ' + ((S.stock[g] || 0) > 0 ? 'ok' : 'ng') + '">' + gi(g) + G[g].name + '</span>';
          for (const r of H.range) h += '<span class="tag ' + (Sim.inRangeOf(S, b, r) ? 'ok' : 'ng') + '">' + D.B[r].name + 'の近く</span>';
          h += '</div>';
          if (b.why) h += '<div class="warn">' + esc(b.why) + '：このままだと ' + Math.max(1, Math.ceil(25 - b.lack)) + '日で「' + D.HOUSE[b.lvl - 1].name + '」にもどる</div>';
        }
        if (b.lvl < 4) {
          const N = D.HOUSE[b.lvl + 1];
          h += '<div class="sub">次は「' + N.name + '」（' + N.cap + '人）</div><div class="row">';
          for (const g of N.need) h += '<span class="tag ' + ((S.stock[g] || 0) >= 0.5 ? 'ok' : 'ng') + '">' + gi(g) + G[g].name + '</span>';
          for (const r of N.range) h += '<span class="tag ' + (Sim.inRangeOf(S, b, r) ? 'ok' : 'ng') + '">' + D.B[r].name + 'の近く</span>';
          if (N.castle) h += '<span class="tag ' + (S.castle.stage >= N.castle ? 'ok' : 'ng') + '">城壁</span>';
          h += '<span class="tag ' + (b.res >= D.HOUSE[b.lvl].cap ? 'ok' : 'ng') + '">人がそろう</span>';
          h += '</div><div class="dim">そろうと、金貨 ' + N.up.gold + ' で自分たちで建て替える。' + (b.upT > 0 ? '（もうすぐ）' : '') + '</div>';
        } else h += '<div class="dim">いちばん立派な家。</div>';
      }
      if (B.prod && b.done) {
        if (B.jobs) h += '<div class="row">' + gi('worker') + '働き手 <b>' + Math.round(b.staff * B.jobs) + '／' + B.jobs + '</b></div>';
        const r = Sim.rateOf(S, b);
        for (const g in r) h += '<div class="row">' + gi(g) + G[g].name + ' <b>' + r[g].toFixed(2) + '</b>／日' + (b.type === 'field' || b.type === 'woodcut' ? '<span class="dim">（' + (b.type === 'field' ? (W.riverAdj(b.i, b.j) ? '川のそば ' : '') : 'はかどり ' + Math.round(Sim.bonus(S, b) * 100) + '%') + '）</span>' : '') + '</div>';
        if (B.use) { h += '<div class="row dim">つかう：'; for (const g in B.use) h += gi(g) + G[g].name + ' ' + B.use[g] + '　'; h += '／日</div>'; }
        if (b.why) h += '<div class="warn">' + esc(b.why) + '</div>';
      }
      if (B.radius && b.done) {
        const tgt = b.type === 'windmill' ? 'field' : 'house';
        const n = S.b.filter((o) => o.type === tgt && Sim.inRangeOf(S, o, b.type)).length;
        h += '<div class="row">範囲の' + (tgt === 'field' ? '畑' : '家') + '：<b>' + n + '</b></div>';
      }
      if (b.type === 'tower' && b.done) h += '<div class="row">' + gi('shield') + '自警団 強さ <b>' + D.MILITIA_STR + '</b></div>';
      if (b.type === 'hall' && b.done) {
        h += '<div class="row">' + gi('knight') + '騎士 <b>' + S.knights + '／' + D.KNIGHT.max + '</b>　強さ ' + S.knights * D.KNIGHT.str + '</div>';
        if (S.ktrain) h += '<div class="row">迎えているところ' + bar(S.ktrain.t, S.ktrain.need) + '</div>';
        // 順番待ちは目立たせる（頼んだ数が通っているとわかるように）
        if (S.kq) h += '<div class="row"><b>あと ' + S.kq + '人</b>が順番を待っている<span class="dim">（' + D.KNIGHT.days + '日ごとに1人ずつ着く）</span></div>';
        const ck = Sim.canTrain(S);
        if (S.kres) h += '<div class="row">予約 <b>' + S.kres + '人</b><span class="dim">　品がそろうと、ひとりずつ迎える</span> <button class="mini" data-act="kresx">やめる</button></div>';
        // 品が足りないだけなら、予約できる（そろいしだい迎える）
        if (!ck.ok && ck.lack && Sim.canReserveKnight(S).ok) h += btn('kres', '予約する（そろいしだい迎える）　' + costHTML(S, D.KNIGHT.cost), true) + '<div class="dim">' + esc(ck.why) + '</div>';
        else h += btn('train', '騎士を迎える　' + costHTML(S, D.KNIGHT.cost), ck.ok, ck.why);
      }
      if (B.gift) h += '<div class="dim">' + Sim.cityDef(B.gift).name + 'からの贈り物</div>';
      h += '<div class="foot"><button class="ghost" data-act="demolish">' + (U.confirmDemolish === b.id ? 'ほんとうに取り壊す' : '取り壊す') + '</button></div>';
      return h;
    },
    city(S, w) {
      const c = S.cities[w.id];
      const def = Sim.cityDef(w.id);
      if (!c.rev) return '';
      let h = '<div class="ph"><div class="crest" style="background:' + def.color + '"></div><div><div class="pt">' + def.name + '</div><div class="ps">' + def.kind + '　' + hearts(c) + ' <span class="dim">' + D.FRIEND[c.flv].name + '</span></div></div></div>';
      if (!c.met) h += '<div class="intro">' + esc(def.intro) + '</div>';
      if (!Sim.reachable(S, w.id)) {
        h += '<div class="warn">' + (w.id === 'celes' ? '東の峡谷の橋が壊れていて、行けない' : w.id === 'astra' ? '峠を岩トロルがふさいでいる' : 'まだ行けない') + '</div>';
        return h;
      }
      // 友好
      const nx = D.FRIEND[Math.min(3, c.flv + 1)];
      if (c.met && c.flv < 3) h += '<div class="row">' + gi('heart') + '友好 ' + fmt(c.fr) + '／' + nx.pts + bar(c.fr, nx.pts, 'pink') + '<span class="dim">' + (c.flv < 2 ? '友好になると贈り物' : S.dragon ? '盟友になると竜との戦いに加勢' : '盟友になると、いざというとき兵を出してくれる') + '</span></div>';
      if (!c.met) h += '<div class="dim">交易路をひらくと顔見知りになる。友好になると贈り物がもらえる。</div>';
      if (c.event) h += '<div class="evt">' + gi(c.event.type === 'rush' ? 'rush' : 'bounty') + (c.event.type === 'rush' ? '急ぎで' + G[c.event.g].name + 'を求めている（値うち 2倍）' : G[c.event.g].name + 'が安い（いまだけ）') + '　<span class="dim">あと ' + Math.ceil(c.event.until - S.t) + '日</span></div>';
      // 普請
      const p = Sim.curProj(S, c);
      if (p) {
        h += '<div class="sub">' + gi('proj') + 'いまの普請「' + p.name + '」</div>';
        for (const g in p.need) h += '<div class="row">' + gi(g) + G[g].name + bar(c.pgot[g] || 0, p.need[g], 'gold') + '<b>' + fmt(c.pgot[g] || 0) + '／' + p.need[g] + '</b></div>';
        h += '<div class="gives">完成すると：' + esc(p.gives) + '</div>';
      } else h += '<div class="sub">普請はすべて終わった</div>';
      // ほしい・出せる
      const wl = Sim.wantList(S, c);
      h += '<div class="cols"><div><div class="sub">ほしいもの</div>';
      for (const g of wl) { const m = Sim.wantMul(S, c, g); h += '<div class="row">' + gi(g) + G[g].name + ' <span class="mul">×' + m.toFixed(1) + '</span>' + (Sim.projLeft(S, c, g) > 0 ? '<span class="star" title="普請に使う">★</span>' : '') + '</div>'; }
      h += '</div><div><div class="sub">出せるもの</div>';
      for (const g in c.rate) h += '<div class="row">' + gi(g) + G[g].name + ' <span class="dim">在庫 ' + fmt(c.stock[g]) + '</span></div>';
      h += '</div></div>';
      // 交易路
      const mine = S.routes.filter((r) => r.city === w.id);
      if (mine.length) {
        h += '<div class="sub">' + gi('caravan') + 'この町への隊商</div>';
        for (const r of mine) h += '<div class="route">' + gi(r.send) + '→' + gi(r.recv) + ' <span class="dim">' + ROUTE_ST[r.st] + (r.note && r.st === 'load' ? '：' + esc(r.note) : '') + '</span> <button class="mini" data-act="reroute" data-id="' + r.id + '">組み直す</button><button class="mini ghost" data-act="stop" data-id="' + r.id + '">やめる</button></div>';
      }
      // 組む
      const t = U.trade && U.trade.city === w.id ? U.trade : (U.trade = defaultTrade(S, c));
      const sends = wl.filter((g) => S.ever[g]).concat(['gold']);
      h += '<div class="trade"><div class="sub">交易路を組む</div><div class="trow"><span class="lb">送る</span>';
      for (const g of sends) h += '<span class="pick' + (t.send === g ? ' on' : '') + '" data-act="send" data-g="' + g + '">' + gi(g) + '<small>' + (g === 'gold' ? fmt(S.gold) : fmt(S.stock[g] || 0)) + '</small>' + (Sim.projLeft(S, c, g) > 0 ? '<em>★</em>' : '') + '</span>';
      h += '</div><div class="trow"><span class="lb">受けとる</span>';
      for (const g in c.rate) h += '<span class="pick' + (t.recv === g ? ' on' : '') + '" data-act="recv" data-g="' + g + '">' + gi(g) + '<small>' + G[g].name + '</small></span>';
      h += '</div>';
      if (!sends.includes(t.send)) t.send = sends[0];
      const q = Sim.quote(S, w.id, t.send, t.recv);
      if (q.ok) h += '<div class="quote">1往復で ' + gi(t.send) + '<b>' + q.sendN + '</b> → ' + gi(t.recv) + '<b>' + q.recvN + '</b>　<span class="dim">約' + Math.round(q.days) + '日</span>' + (q.stockLimited ? '<br><span class="dim">（相手の在庫ぶんだけ）</span>' : '') + '</div>';
      else h += '<div class="warn">' + esc(q.why) + '</div>';
      const co = Sim.canOpenRoute(S, w.id);
      h += btn('open', '交易路をひらく', co.ok && q.ok && q.recvN > 0, co.ok ? (q.recvN > 0 ? '' : '相手に在庫がない') : co.why, U.coach === 'open' ? ' id="coachOpen"' : '');
      // 隊商が空いていなければ、ほかの町へ出ている隊商をこちらへ回せる
      const others = S.routes.filter((r) => r.city !== w.id);
      if (!co.ok && Sim.reachable(S, w.id) && others.length && q.ok && q.recvN > 0) {
        h += '<div class="sub">ほかの隊商をこちらへ回す</div>';
        for (const r of others) h += '<div class="route">' + Sim.cityDef(r.city).name + '　' + gi(r.send) + '→' + gi(r.recv) + ' <span class="dim">' + G[r.recv].name + ' ' + fmt(S.stock[r.recv] || 0) + '</span><button class="mini" data-act="swap" data-id="' + r.id + '">こちらへ回す</button></div>';
      }
      h += '</div>';
      return h;
    },
    route(S, w) {
      const r = S.routes.find((o) => o.id === w.id);
      if (!r) return '';
      const def = Sim.cityDef(r.city);
      let h = '<div class="ph">' + IC.img('caravan', 'pth') + '<div><div class="pt">隊商</div><div class="ps">' + D.TOWN_NAME + ' ⇄ ' + def.name + '</div></div></div>';
      h += '<div class="row">' + gi(r.send) + G[r.send].name + ' を送り、' + gi(r.recv) + G[r.recv].name + ' を受けとる</div>';
      h += '<div class="row">いま：<b>' + ROUTE_ST[r.st] + '</b></div>';
      if (r.note) h += '<div class="dim">' + esc(r.note) + '</div>';
      h += '<div class="row dim">往復 ' + r.trips + '回</div>';
      h += '<div class="foot"><button data-act="gocity" data-id="' + r.city + '">' + def.name + 'を見る</button><button class="ghost" data-act="stop" data-id="' + r.id + '">やめる</button></div>';
      return h;
    },
    routes(S) {
      let h = '<div class="ph">' + IC.img('caravan', 'pth') + '<div><div class="pt">隊商</div><div class="ps">' + S.routes.length + '／' + Sim.caravans(S) + '</div></div></div>';
      if (!S.routes.length) h += '<div class="dim">まだ交易路はない。都市（地図の町の名前）を押して、交易路をひらこう。</div>';
      // 受けとる品の倉と、いまも要るかを並べて、組み直す隊商を一目で選べるように
      const nd = Sim.needs(S);
      for (const r of S.routes) {
        const st = r.recv === 'gold' ? null : Math.floor(S.stock[r.recv] || 0);
        const plenty = st != null && st >= 20 && !nd.some((o) => o.g === r.recv);
        h += '<div class="route">' + Sim.cityDef(r.city).name + '　' + gi(r.send) + '→' + gi(r.recv) + (st != null ? ' <span class="dim">倉 ' + st + '</span>' : '') + (plenty ? ' <span class="pos">足りている</span>' : '') +
          ' <span class="dim">' + ROUTE_ST[r.st] + '</span> <button class="mini" data-act="gocity" data-id="' + r.city + '">見る</button><button class="mini ghost" data-act="stop" data-id="' + r.id + '">やめる</button></div>';
      }
      h += '<div class="dim">隊商は 市場・隊商宿・港の商館 でふえる。</div>';
      return h;
    },
    castle(S) {
      let h = '<div class="ph"><img class="pth" src="' + (thumbs.castle || '') + '"><div><div class="pt">丘の城</div><div class="ps">' + (S.castle.stage ? D.CASTLE[S.castle.stage - 1].name + 'まで' : '崩れた古い城あと') + '</div></div></div>';
      if (!S.castle.stage) h += '<div class="intro">ずっと昔の城あと。いつかここに、谷いちばんの城を。</div>';
      D.CASTLE.forEach((c, k) => {
        const done = k < S.castle.stage, now = S.castle.prog && S.castle.prog.k === k;
        h += '<div class="stage' + (done ? ' done' : '') + (now ? ' now' : '') + '"><b>' + (k + 1) + '. ' + c.name + '</b>' + (done ? ' ✓' : '') + '<div class="dim">' + esc(c.desc) + '　守り +' + c.guard + '</div>' +
          (now ? bar(S.castle.prog.t, S.castle.prog.need) : '') + '</div>';
      });
      const cn = Sim.castleNext(S);
      if (cn) { const ck = Sim.canBuildCastle(S); h += btn('castle', '「' + cn.name + '」を築く　' + costHTML(S, Sim.castleCost(S)), ck.ok, ck.why); }
      return h;
    },
    bridge(S) {
      let h = '<div class="ph">' + IC.img('bridge', 'pth') + '<div><div class="pt">' + D.BRIDGE.name + '</div><div class="ps">' + (S.bridge === 'fixed' ? '直った' : S.bridge === 'building' ? '直しているところ' : '壊れている') + '</div></div></div>';
      if (S.bridge === 'broken') {
        h += '<div class="intro">東へ向かう街道の橋が、峡谷に落ちている。向こうには海辺の町があるらしい。</div>';
        const ck = Sim.canRepairBridge(S);
        h += btn('bridge', '橋を直す　' + costHTML(S, Sim.discount(S, D.BRIDGE.cost)), ck.ok, ck.why);
      } else if (S.bridge === 'building') h += bar(S.bridgeT, D.BRIDGE.days);
      else h += '<div class="dim">東の街道がつながった。</div>';
      return h;
    },
    threat(S, w) {
      const th = S.threats[w.id];
      if (!th || !th.on) return '';
      const T = D.THREATS[w.id];
      const f = Sim.forces(S);
      let h = '<div class="ph">' + IC.img(w.id === 'troll' ? 'troll' : 'bandit', 'pth') + '<div><div class="pt">' + T.name + '</div><div class="ps">強さ ' + T.str + '</div></div></div>';
      h += '<div class="intro">' + esc(T.desc) + '</div>';
      h += '<div class="sub">出せる兵</div>';
      h += '<div class="row">' + gi('shield') + '自警団（見張り塔 ' + Sim.count(S, 'tower', true) + '）<b>' + f.militia + '</b></div>';
      h += '<div class="row">' + gi('knight') + '騎士 ' + S.knights + '人 <b>' + f.knights + '</b></div>';
      h += '<div class="row">合計 <b>' + f.field + '</b> ／ 要る強さ <b>' + T.str + '</b>' + bar(f.field, T.str, f.field >= T.str ? 'ok' : 'ng') + '</div>';
      const ck = Sim.canDispatch(S, w.id);
      h += btn('dispatch', '出陣する', ck.ok, ck.why);
      if (!ck.ok && f.field < T.str) h += '<div class="dim">' + (w.id === 'bandit' ? '見張り塔（自警団 強さ 2）を建てよう。' : '騎士団の館で騎士（強さ 3）を迎えよう。見張り塔の自警団も一緒に出る。') + '</div>';
      return h;
    },
    dragon(S) {
      const d = S.dragon;
      if (!d || d.st === 'down') return '';
      const f = Sim.forces(S);
      const T = D.THREATS.dragon;
      let h = '<div class="ph">' + IC.img('dragon', 'pth') + '<div><div class="pt">' + T.name + '</div><div class="ps">強さ ' + T.str + '</div></div></div>';
      h += '<div class="intro">' + esc(T.desc) + '</div>';
      if (d.st === 'battle') return h + '<div class="warn">戦いのさいちゅう！</div>';
      h += '<div class="sub">街の守り</div>';
      const rows = [['shield', '自警団', f.militia], ['knight', '騎士 ' + S.knights + '人', f.knights], ['castle', '城（' + S.castle.stage + '/4）', f.castle], ['heart', '盟友の加勢（' + f.allyIds.map((i) => Sim.cityDef(i).name).join('・') + '）', f.allies], ['star', '星見の塔', f.star]];
      for (const [ic, nm, v] of rows) h += '<div class="row' + (v ? '' : ' dim') + '">' + gi(ic) + nm + ' <b>' + v + '</b></div>';
      h += '<div class="row">合計 <b>' + f.guard + '</b> ／ <b>' + T.str + '</b>' + bar(f.guard, T.str, f.guard >= T.str ? 'ok' : 'ng') + '</div>';
      const ck = Sim.canChallenge(S);
      h += btn('dragon', '竜を迎え撃つ', ck.ok, ck.why);
      if (!ck.ok) h += '<div class="dim">守りをふやすには：騎士を迎える・城を築く・都市と盟友になる（♥3）・アストラの星見の塔。</div>';
      return h;
    }
  };
  function onPanelClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const S = Gm.S, w = U.sel;
    const act = b.dataset.act;
    if (b.classList.contains('dis')) { A.se('error'); return; }
    A.se('click');
    let r = null;
    if (act === 'close') { U.select(null); return; }
    if (act === 'send' || act === 'recv') { U.trade[act] = b.dataset.g; panelKey = ''; renderPanel(S); return; }
    if (act === 'open') { r = Sim.openRoute(S, w.id, U.trade.send, U.trade.recv); if (r.ok) { A.se('depart'); Gm.onAction('route'); } }
    if (act === 'swap') {
      Sim.closeRoute(S, +b.dataset.id);
      r = Sim.openRoute(S, w.id, U.trade.send, U.trade.recv);
      if (r.ok) { A.se('depart'); U.toast('隊商を' + Sim.cityDef(w.id).name + 'へ回した'); }
    }
    if (act === 'reroute') {
      const rt = S.routes.find((o) => o.id === +b.dataset.id);
      const waiting = rt && rt.st === 'load';
      Sim.setRoute(S, +b.dataset.id, U.trade.send, U.trade.recv);
      U.toast('隊商の荷を組み直した（' + (waiting ? '街で待っていた便が、新しい荷で出る' : 'いま旅している便は、帰ってから新しい荷で出る') + '）');
    }
    if (act === 'stop') { Sim.closeRoute(S, +b.dataset.id); if (w && w.kind === 'route') U.select(null); }
    if (act === 'gocity') { Gm.focus({ kind: 'city', id: b.dataset.id }); return; }
    if (act === 'castle') { r = Sim.buildCastle(S); if (r.ok) A.se('place'); }
    if (act === 'bridge') { r = Sim.repairBridge(S); if (r.ok) A.se('place'); }
    if (act === 'train') { r = Sim.trainKnight(S); if (r.ok) A.se('march'); }
    if (act === 'kres') { r = Sim.reserveKnight(S); if (r.ok) U.toast(gi('knight') + '騎士を予約した。品がそろうと迎える'); }
    if (act === 'kresx') { r = Sim.reserveKnight(S, true); }
    if (act === 'dispatch') { r = Sim.dispatch(S, w.id); if (r.ok) { A.se('march'); U.select(null); } }
    if (act === 'dragon') { r = Sim.challengeDragon(S); if (r.ok) { U.select(null); } }
    if (act === 'demolish') {
      if (U.confirmDemolish === w.id) { Sim.demolish(S, w.id); U.confirmDemolish = null; U.select(null); A.se('place'); return; }
      U.confirmDemolish = w.id;
    }
    if (r && !r.ok) { A.se('error'); U.toast(r.why, 'warn'); }
    panelKey = '';
    renderPanel(S);
    U.buildCards();
  }

  // ---- 地図の上のラベル ----
  const labels = {};
  let uiRects = [];
  function label(key, w, html, pos, cls) {
    let el = labels[key];
    if (!el) { el = document.createElement('div'); el.className = 'lbl ' + (cls || ''); el.dataset.w = JSON.stringify(w); $('labels').appendChild(el); labels[key] = el; el._h = ''; }
    if (el._h !== html) { el.innerHTML = html; el._h = html; el._sz = null; }
    if (!pos) { el.style.display = 'none'; return; }
    const p = R.project(pos.x, pos.y, pos.z);
    if (!p.vis || p.x < -100 || p.y < -50 || p.x > innerWidth + 100 || p.y > innerHeight + 50) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)';
    // 上の帯・望み・左の札・下の札に重なる札は隠す（裏の札を押したつもりで、手前の枠を押してしまうので）
    if (!el._sz) el._sz = [el.offsetWidth, el.offsetHeight];
    const l = p.x - el._sz[0] / 2, r = p.x + el._sz[0] / 2, t = p.y - el._sz[1], b = p.y;
    const under = uiRects.some((q) => l < q.right && q.left < r && t < q.bottom && q.top < b);
    if (el._under !== under) { el._under = under; el.style.visibility = under ? 'hidden' : ''; }
  }
  function hideLabel(key) { if (labels[key]) labels[key].style.display = 'none'; }
  function renderLabels(S) {
    uiRects = [];
    for (const id of ['top', 'dreams', 'panel', 'build', 'compass']) {
      const e = $(id);
      if (!e || e.classList.contains('hidden')) continue;
      const q = e.getBoundingClientRect();
      if (q.width > 0 && q.height > 0) uiRects.push(q);
    }
    for (const def of D.CITIES) {
      const c = S.cities[def.id];
      const key = 'c_' + def.id;
      if (!c.rev) { hideLabel(key); continue; }
      const wl = Sim.reachable(S, def.id) ? Sim.wantList(S, c).slice(0, 3) : [];
      let h = '<div class="ln"><span class="dot" style="background:' + def.color + '"></span>' + def.name + (c.flv ? ' <span class="lh">' + '♥'.repeat(c.flv) + '</span>' : '') + '</div>';
      if (wl.length) h += '<div class="lw">' + wl.map((g) => gi(g) + (Sim.projLeft(S, c, g) > 0 ? '<em>★</em>' : '')).join('') + '<span>ほしい</span></div>';
      if (c.event) h += '<div class="le">' + gi(c.event.type) + (c.event.type === 'rush' ? '急ぎ' : '安い') + gi(c.event.g) + '</div>';
      if (!Sim.reachable(S, def.id)) h += '<div class="lw dim">' + (def.id === 'celes' ? '橋が落ちている' : '峠がふさがれている') + '</div>';
      label(key, { kind: 'city', id: def.id }, h, R.posOf(S, { kind: 'city', id: def.id }), 'city' + (U.coach === 'city' && def.id === 'dormund' ? ' coachme' : ''));
    }
    // 城あと
    label('castle', { kind: 'castle' }, '<div class="ln">' + gi('castle') + (S.castle.stage ? D.CASTLE[S.castle.stage - 1].name : '城あと') + (S.castle.prog ? ' <span class="dim">普請中</span>' : '') + '</div>', R.cam.dist < 70 ? R.posOf(S, { kind: 'castle' }) : null, 'small');
    // 橋
    if (S.flags.market && S.bridge !== 'fixed') label('bridge', { kind: 'bridge' }, '<div class="ln">' + gi('bridge') + (S.bridge === 'building' ? '橋の普請中' : '落ちた橋') + '</div>', R.posOf(S, { kind: 'bridge' }), 'small');
    else hideLabel('bridge');
    // 脅威
    if (S.flags.market && S.threats.troll.on) label('troll', { kind: 'threat', id: 'troll' }, '<div class="ln">' + gi('troll') + '岩トロル <b>強さ ' + D.THREATS.troll.str + '</b></div>', R.posOf(S, { kind: 'threat', id: 'troll' }), 'foe');
    else hideLabel('troll');
    if (S.threats.bandit && S.threats.bandit.on) label('bandit', { kind: 'threat', id: 'bandit' }, '<div class="ln">' + gi('bandit') + '盗賊団 <b>強さ ' + D.THREATS.bandit.str + '</b></div>', R.posOf(S, { kind: 'threat', id: 'bandit' }), 'foe');
    else hideLabel('bandit');
    if (S.dragon && (S.dragon.st === 'awake' || S.dragon.st === 'battle')) label('dragon', { kind: 'dragon' }, '<div class="ln">' + gi('dragon') + '灰の竜 <b>強さ ' + D.THREATS.dragon.str + '</b></div>', R.posOf(S, { kind: 'dragon' }), 'foe');
    else hideLabel('dragon');
    // 建物の困りごと（近いときだけ）
    const near = R.cam.dist < 46;
    const seen = new Set();
    if (near) {
      const hs = S.b.filter((b) => b.done && b.type === 'house' && b.why && b.lack > 5).sort((a, b) => b.lack - a.lack).slice(0, 8);
      const ws = S.b.filter((b) => b.done && D.B[b.type].prod && b.why && !b.why.includes('倉がいっぱい')).slice(0, 6);
      for (const b of hs.concat(ws)) {
        let ic;
        if (b.type === 'house') ic = b.why.includes('パン') ? 'bread' : b.why.includes('布') ? 'cloth' : b.why.includes('道具') ? 'tools' : 'warn';
        else ic = b.why.includes('働き手') ? 'worker' : b.why.includes('麦') ? 'grain' : b.why.includes('羊毛') ? 'wool' : b.why.includes('鉄') ? 'iron' : b.why.includes('竜') ? 'dragon' : 'warn';
        const key = 'b_' + b.id;
        seen.add(key);
        label(key, { kind: 'building', id: b.id }, '<div class="bub">' + gi(ic) + '</div>', R.posOf(S, { kind: 'building', id: b.id }), 'bubble');
      }
    }
    for (const k in labels) if (k.startsWith('b_') && !seen.has(k)) { labels[k].remove(); delete labels[k]; }
  }

  // ---- 浮かぶ文字 ----
  const floaters = [];
  U.floater = function (pos, html, cls) {
    if (!pos) return;
    const el = document.createElement('div');
    el.className = 'flt ' + (cls || '');
    el.innerHTML = html;
    $('floaters').appendChild(el);
    floaters.push({ el, pos, t: 0 });
    if (floaters.length > 24) { const f = floaters.shift(); f.el.remove(); }
  };
  function renderFloaters(dt) {
    for (let k = floaters.length - 1; k >= 0; k--) {
      const f = floaters[k];
      f.t += dt;
      const p = R.project(f.pos.x, f.pos.y + f.t * 0.6, f.pos.z);
      f.el.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y - f.t * 18) + 'px) translate(-50%,-100%)';
      f.el.style.opacity = String(Math.max(0, Math.min(1, 2.2 - f.t)));
      f.el.style.display = p.vis ? '' : 'none';
      if (f.t > 2.2) { f.el.remove(); floaters.splice(k, 1); }
    }
  }

  // ---- お知らせ・見出し ----
  U.toast = function (html, cls, w) {
    // 同じ知らせが並んでいるなら、出し直さない（置けない場所を続けて押したときなど）
    const last = $('toasts').lastElementChild;
    if (last && last._html === html && !last.classList.contains('out')) return;
    const el = document.createElement('div');
    el._html = html;
    el.className = 'toast ' + (cls || '');
    el.innerHTML = html + (w ? ' <span class="look" data-w=\'' + JSON.stringify(w) + '\'>見る</span>' : '');
    $('toasts').appendChild(el);
    while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, cls === 'big' ? 7000 : 5200);
  };
  const bannerQ = [];
  let bannerT = 0;
  let bannerSlow = false;
  U.banner = function (title, sub, cls) {
    bannerQ.push({ title, sub, cls });
    // 大きな知らせは「これまでの出来事」に残す（最速のときに見のがしても、メニューから読める）
    const S = Gm.S;
    if (S && Gm.mode === 'play') { (S.log = S.log || []).push({ d: Math.floor(S.t), t: title, s: sub || '' }); if (S.log.length > 60) S.log.shift(); }
  };
  function renderBanner(dt) {
    const el = $('banner');
    if (bannerT > 0) {
      bannerT -= dt;
      if (bannerT <= 0) {
        el.classList.remove('show'); document.body.classList.remove('bannering');
        // 最速から落としていたなら、知らせを見せ終えたところで元へもどす（その間に速さを変えていたら、そのまま）
        if (bannerSlow && !bannerQ.length) { bannerSlow = false; if (Gm.speed === 1) Gm.setSpeed(3); }
      }
      return;
    }
    if (!bannerQ.length || el.classList.contains('show')) return;
    // 最速のときは、知らせのあいだだけふつうの速さにする
    if (Gm.speed === 3 && Gm.mode === 'play') { bannerSlow = true; Gm.setSpeed(1); }
    else if (bannerSlow && Gm.speed !== 1) bannerSlow = false;
    document.body.classList.add('bannering');
    const b = bannerQ.shift();
    el.className = b.cls || '';
    el.innerHTML = '<div class="bt">' + b.title + '</div>' + (b.sub ? '<div class="bs">' + b.sub + '</div>' : '');
    void el.offsetWidth;
    el.classList.add('show');
    bannerT = 3.2;
  }

  // ---- ツールチップ ----
  U.tip = function (html, x, y, above) {
    const el = $('tip');
    if (!html) { el.style.display = 'none'; return; }
    el.innerHTML = html;
    el.style.display = 'block';
    const w = el.offsetWidth, h = el.offsetHeight;
    let px = x + 14, py = above ? y - h - 14 : y + 14;
    if (px + w > innerWidth - 8) px = x - w - 14;
    if (py < 8) py = y + 18;
    if (py + h > innerHeight - 8) py = innerHeight - h - 8;
    el.style.left = px + 'px'; el.style.top = py + 'px';
  };
  // 置く場所の見通し
  U.placeTip = function (S, type, i, j, chk, mx, my) {
    const B = D.B[type];
    const pv = Sim.preview(S, type, i, j);
    let s = '<b>' + B.name + '</b><br>';
    for (const l of pv.lines) s += '<span class="' + (l.ok ? 'pos' : 'dim') + '">' + (l.ok ? '✓ ' : '・') + esc(l.t) + '</span><br>';
    s += costHTML(S, Sim.cost(S, type), { free: true });
    if (!chk.ok) s += '<br><span class="neg">' + esc(chk.why) + '</span>';
    else s += '<br><span class="dim">クリックで建てる／右クリック・Escでやめる</span>';
    U.tip(s, mx, my);
  };

  // ---- 手引き（はじめの3歩） ----
  U.coach = null;
  function renderCoach(S) {
    let c = null;
    if (!S.flags.firstHouse && !S.b.some((b) => b.type === 'house' && !b.done)) c = U.tool === 'house' ? 'placeHouse' : 'house';
    else if (!S.flags.routeOpened && S.t > 4) c = (U.sel && U.sel.kind === 'city' && U.sel.id === 'dormund') ? 'open' : 'city';
    if (S.flags.routeOpened || Gm.photoMode) c = c && c.startsWith('place') ? c : (S.flags.routeOpened ? null : c);
    U.coach = c;
    const el = $('coach');
    if (!c) { el.style.display = 'none'; el.className = ''; return; }
    let tx = 0, ty = 0, text = '';
    if (c === 'house') {
      const card = document.querySelector('.card[data-t="house"]');
      if (!card) { el.style.display = 'none'; return; }
      const r = card.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top - 6;
      text = '「家」を押して、置く場所をクリック';
    } else if (c === 'placeHouse') {
      el.style.display = 'none'; el.className = ''; return;
    } else if (c === 'city') {
      const l = labels.c_dormund;
      if (!l || l.style.display === 'none') { el.style.display = 'block'; el.className = 'free'; el.innerHTML = '<div class="ctext">北のドルムンドへ。右上の「街の望み」を押すと、視点が動く</div>'; el.style.left = (innerWidth / 2 - 160) + 'px'; el.style.top = '120px'; return; }
      const r = l.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top - 6;
      text = 'ドルムンドの名前を押してみよう';
    } else if (c === 'open') {
      const b = document.getElementById('coachOpen');
      if (!b) { el.style.display = 'none'; el.className = ''; return; }
      const r = b.getBoundingClientRect();
      el.className = 'side';
      el.style.display = 'block';
      el.innerHTML = '<div class="carrow">◀</div><div class="ctext">送る品と受けとる品を選んで、これを押す</div>';
      el.style.left = Math.round(r.right + 8) + 'px';
      el.style.top = Math.round(r.top + r.height / 2 - el.offsetHeight / 2) + 'px';
      return;
    }
    el.className = '';
    el.style.display = 'block';
    el.innerHTML = '<div class="ctext">' + text + '</div><div class="carrow">▼</div>';
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, tx - w / 2))) + 'px';
    el.style.top = Math.round(ty - h) + 'px';
  }

  // ---- 毎フレーム ----
  let compassYaw = 99;
  function fitLayout() {
    const tb = $('top').getBoundingClientRect(), bb = $('build').getBoundingClientRect();
    const vh = window.innerHeight;
    const topB = Math.round(tb.bottom) + 6;
    // 下の札と横に重なるなら、その上で止める
    const pr = 8 + 340;
    const bottom = bb.width && bb.left < pr ? Math.round(bb.top) - 8 : vh - 66; // 左下の方角の上で止める
    const rs = document.documentElement.style;
    rs.setProperty('--topB', topB + 'px');
    rs.setProperty('--panelMax', Math.max(160, bottom - topB) + 'px');
    rs.setProperty('--dreamsMax', Math.max(120, (bb.width && bb.right > window.innerWidth - 316 ? Math.round(bb.top) - 8 : vh - 8) - topB) + 'px');
  }
  U.frame = function (dt) {
    const S = Gm.S;
    if (!S) return;
    topT -= dt;
    if (topT <= 0) {
      topT = 0.25;
      fitLayout();
      renderTop(S);
      renderDreams(S);
      U.buildCards();
      if (U.sel) renderPanel(S);
    }
    renderLabels(S);
    // 方角：画面の上に対して、北がどちらにあるか
    const yaw = R.cam.yaw;
    if (Math.abs(yaw - compassYaw) > 0.002) { compassYaw = yaw; $('compass').style.transform = 'rotate(' + yaw.toFixed(3) + 'rad)'; }
    renderFloaters(dt);
    renderBanner(dt);
    renderCoach(S);
  };

  // ---- メニュー・遊びかた ----
  U.modal = function (html, cls) {
    const m = $('modal');
    if (!html) { m.classList.add('hidden'); Gm.modalOpen = false; return; }
    m.className = cls || '';
    m.innerHTML = '<div class="box">' + html + '</div>';
    Gm.modalOpen = true;
  };
  U.help = function () {
    U.modal('<h2>遊びかた</h2>' +
      '<p>谷の真ん中の小さな村「ハルネ」を育てます。まわりの町には、それぞれ違う品と、ほしいものがあります。</p>' +
      '<ul><li><b>建てる</b>：下の札を押して、地面の緑のマスをクリック。家を建てると人が移り住み、畑や仕事場で働きます。</li>' +
      '<li><b>交易</b>：地図の町の名前を押して「交易路をひらく」。隊商が品を運び、相手の品を持ち帰ります。★の品は相手の普請に使われ、高く売れて、町を育てます。麦・パンなどは、街で暮らす分を残して積みます。</li>' +
      '<li><b>家を育てる</b>：市場のそばでパンがあれば「木組みの家」、礼拝堂のそばで布もあれば「石の家」…と建て替わります。</li>' +
      '<li><b>友好</b>：交易を続けると♥がふえ、贈り物（その町ならではの建物）がもらえます。</li>' +
      '<li><b>守り</b>：見張り塔・騎士・城。強さが足りれば、出陣や戦いを選べます（負けることはありません）。</li></ul>' +
      '<table class="keys"><tr><td>左ドラッグ／WASD・矢印</td><td>視点を動かす</td></tr><tr><td>右ドラッグ／Q・E</td><td>回す</td></tr><tr><td>ホイール</td><td>寄る・引く</td></tr>' +
      '<tr><td>右クリック／Esc</td><td>やめる・閉じる</td></tr><tr><td>Space／1・2・3</td><td>止める／速さ</td></tr><tr><td>Home</td><td>街へもどる（向きも戻す）</td></tr><tr><td>左下の方角</td><td>押すと北が上に</td></tr><tr><td>N</td><td>夜の灯り</td></tr><tr><td>P</td><td>眺める（表示を消す）</td></tr><tr><td>M</td><td>音</td></tr></table>' +
      '<div class="foot"><button data-m="close">閉じる</button></div>');
  };
  U.menu = function () {
    const st = Gm.settings;
    U.modal('<h2>メニュー</h2>' +
      '<div class="set"><label>音楽 <input type="range" min="0" max="1" step="0.05" value="' + A.bgmVol + '" data-s="bgm"></label></div>' +
      '<div class="set"><label>効果音 <input type="range" min="0" max="1" step="0.05" value="' + A.seVol + '" data-s="se"></label></div>' +
      '<div class="set"><label><input type="checkbox" data-s="shadow"' + (st.shadow ? ' checked' : '') + '> 影を描く（重いときは外す）</label></div>' +
      '<div class="foot col"><button data-m="save">いまを保存する</button><button data-m="close">つづける</button><button data-m="title" class="ghost">タイトルへ（自動で保存）</button><button data-m="restart" class="ghost">最初からやり直す</button></div>');
    // これまでの出来事（大きな知らせの記録）を、「つづける」のすぐ下に足す
    const S = Gm.S;
    if (S && S.log && S.log.length) {
      const f = document.querySelector('#modal .foot');
      const b = document.createElement('button');
      b.dataset.m = 'log'; b.className = 'ghost'; b.textContent = 'これまでの出来事（' + S.log.length + '）';
      f.insertBefore(b, f.children[2]);
    }
  };
  U.logView = function () {
    const S = Gm.S;
    let h = '<h2>これまでの出来事</h2><div class="log">';
    for (const e of (S.log || []).slice().reverse()) {
      const c = Sim.calendar({ t: e.d });
      h += '<div class="le"><span class="dim">' + c.year + '年目 ' + c.name + '</span><b>' + e.t + '</b>' + (e.s ? '<div>' + e.s + '</div>' : '') + '</div>';
    }
    U.modal(h + '</div><div class="foot"><button data-m="menu" class="ghost">メニューへ</button><button data-m="close">閉じる</button></div>');
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#modal [data-m]');
    if (!b) return;
    A.se('click');
    const m = b.dataset.m;
    if (m === 'close') U.modal(null);
    if (m === 'log') U.logView();
    if (m === 'menu') U.menu();
    if (m === 'save') { Gm.save(); U.toast('保存した'); U.modal(null); }
    if (m === 'title') { Gm.save(); U.modal(null); Gm.toTitle(); }
    if (m === 'restart') {
      if (b.dataset.sure) { U.modal(null); Gm.newGame(); }
      else { b.dataset.sure = '1'; b.textContent = 'ほんとうに最初から（いまの街は消える）'; }
    }
    if (m === 'free') { U.modal(null); Gm.freePlay(); }
  });
  document.addEventListener('input', (e) => {
    const s = e.target.dataset && e.target.dataset.s;
    if (!s) return;
    if (s === 'bgm') A.setVol(+e.target.value, null);
    if (s === 'se') A.setVol(null, +e.target.value);
    if (s === 'shadow') { Gm.settings.shadow = e.target.checked; R.setShadows(e.target.checked); }
    Gm.saveSettings();
  });

  root.RF3_UI = U;
})(window);
