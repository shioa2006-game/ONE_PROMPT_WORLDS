// REALMFORGE III — GROWTH ／ 全体の進行（タイトル・時間・入力・できごとの演出・保存）
(function (root) {
  'use strict';
  const D = root.RF3_DATA, W = root.RF3_WORLD, Sim = root.RF3_SIM, R = root.RF3_RENDER, U = root.RF3_UI, A = root.RF3_AUDIO, IC = root.RF3_ICONS;
  const SAVE_KEY = 'rf3_save_v1', SET_KEY = 'rf3_settings_v1', BOOT_KEY = 'rf3_boot';
  const SPEEDS = [0, 1, 2, 4];
  const qs = new URLSearchParams(root.location.search);
  const NOSAVE = qs.has('nosave');
  const $ = (id) => document.getElementById(id);
  const gi = (g) => IC.img(g, '');

  const G = {
    S: null, mode: 'title', speed: 1, lastSpeed: 1, modalOpen: false, photoMode: false,
    settings: { shadow: true }, nightGoal: 0, night: 0, ending: null, saveT: 20
  };

  // ---- 設定 ----
  function loadSettings() {
    try {
      const o = JSON.parse(localStorage.getItem(SET_KEY) || '{}');
      if (o.bgm != null) A.bgmVol = o.bgm;
      if (o.se != null) A.seVol = o.se;
      if (o.on != null) A.on = o.on;
      if (o.shadow != null) G.settings.shadow = o.shadow;
    } catch (e) { /* 設定なし */ }
  }
  G.saveSettings = function () {
    try { localStorage.setItem(SET_KEY, JSON.stringify({ bgm: A.bgmVol, se: A.seVol, on: A.on, shadow: G.settings.shadow })); } catch (e) { /* 保存できない */ }
  };

  // ---- 保存 ----
  function hasSave() { try { return !NOSAVE && !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
  G.save = function () {
    if (NOSAVE || !G.S || G.mode === 'title') return;
    try { localStorage.setItem(SAVE_KEY, Sim.save(G.S)); } catch (e) { console.warn('保存できない', e); }
  };

  // ---- はじまり ----
  function boot() {
    loadSettings();
    R.init($('view'));
    R.setShadows(G.settings.shadow);
    G.S = Sim.create(1);
    U.init(G, A);
    addEventListener('resize', () => R.resize());
    bindInput();
    const b = sessionStorage.getItem(BOOT_KEY);
    sessionStorage.removeItem(BOOT_KEY);
    if (b === 'new') G.newGame(true);
    else if (b === 'continue' && hasSave()) G.continueGame();
    else showTitle();
    requestAnimationFrame(loop);
  }
  function showTitle() {
    G.mode = 'title';
    document.body.classList.add('intitle');
    const cont = hasSave();
    $('title').innerHTML =
      '<div class="tbox"><div class="tl1">REALMFORGE III</div><div class="tl2">GROWTH</div>' +
      '<div class="tl3">谷の小さな村を、王都へ。</div>' +
      '<div class="tbtn">' + (cont ? '<button data-t="cont" class="main">つづきから</button>' : '') +
      '<button data-t="new"' + (cont ? '' : ' class="main"') + '>はじめから</button><button data-t="help" class="ghost">遊びかた</button></div>' +
      '<div class="tnote">マウスとキーボードで遊びます。音が出ます。</div></div>';
    $('title').classList.remove('hidden');
    R.camFocus(2, 2, 62, true);
  }
  $('title').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    A.start(); A.setVol(A.bgmVol, A.seVol);
    A.se('click');
    const t = b.dataset.t;
    if (t === 'help') { U.help(); return; }
    if (t === 'new') {
      if (hasSave() && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'いまの街を消して、はじめから'; return; }
      G.newGame(false);
    }
    if (t === 'cont') G.continueGame();
  });
  function enterPlay() {
    G.mode = 'play';
    document.body.classList.remove('intitle');
    $('title').classList.add('hidden');
    U.modal(null);
    U.buildCards(true);
    G.setSpeed(1);
  }
  G.newGame = function (fromReload) {
    // 一度でも遊んだ画面は描き直しが要るので、読み込みし直す
    if (G.played && !fromReload) { sessionStorage.setItem(BOOT_KEY, 'new'); location.reload(); return; }
    const seed = +(qs.get('seed') || 0) || (1 + Math.floor(Math.random() * 99999));
    G.S = Sim.create(seed);
    if (!NOSAVE) try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* なし */ }
    G.played = true;
    A.start(); A.setVol(A.bgmVol, A.seVol);
    enterPlay();
    R.camFocus(1.5, 3, 95, true);
    R.camFocus(1.5, 3, 24);
    U.banner(D.TOWN_NAME, '谷の真ん中の小さな村。ここから、あなたの街がはじまる');
  };
  G.continueGame = function () {
    if (G.played) { sessionStorage.setItem(BOOT_KEY, 'continue'); location.reload(); return; }
    try { G.S = Sim.load(localStorage.getItem(SAVE_KEY)); }
    catch (e) { console.error(e); U.toast('保存を読めなかった。はじめから遊びます', 'warn'); G.newGame(true); return; }
    G.played = true;
    A.start(); A.setVol(A.bgmVol, A.seVol);
    revealFromState(G.S, true);
    enterPlay();
    R.camFocus(1.5, 3, 28, true);
    if (G.S.flags.victory) { A.setMode('fest'); }
    else if (G.S.dragon && G.S.dragon.st === 'battle') A.setMode('battle');
    U.toast('おかえりなさい。' + Sim.calendar(G.S).year + '年目の' + Sim.calendar(G.S).name + 'から');
  };
  G.toTitle = function () { sessionStorage.removeItem(BOOT_KEY); location.reload(); };

  function revealFromState(S, instant) {
    if (S.flags.market) for (const r of ['west', 'south', 'eastNear', 'ne']) R.reveal(r, instant);
    if (S.cities.celes.rev) R.reveal('east', instant);
    if (S.cities.astra.rev) R.reveal('neFar', instant);
  }

  // ---- 速さ ----
  G.setSpeed = function (k) {
    if (k > 0) G.lastSpeed = k;
    G.speed = k;
    document.body.classList.toggle('paused', k === 0);
    U.refreshCtrl();
  };
  // 街へもどる（向きもはじめにもどす：城が手前に来て街を隠さないように）
  G.home = function () { R.camFocus(1.5, 3, 24); R.camYaw(0.35); };

  // ---- 見に行く ----
  G.focus = function (w) {
    if (!w) return;
    const S = G.S;
    U.setTool(null);
    if (w.kind === 'city') {
      const P = W.CITY_POS[w.id];
      const c = S.cities[w.id];
      if (!c.rev) return;
      R.camFocus(P.x, P.z + 3, 58);
      U.select(w);
      return;
    }
    const p = R.posOf(S, w);
    if (w.kind === 'building') {
      const b = S.b.find((o) => o.id === w.id);
      if (b) R.camFocus(b.i + b.w / 2, b.j + b.h / 2 + 2, Math.min(R.cam.goal.dist, 26));
    } else if (p) R.camFocus(p.x, p.z + 3, w.kind === 'dragon' ? 70 : w.kind === 'castle' ? Math.min(R.cam.goal.dist, 26) : Math.max(28, Math.min(R.cam.goal.dist, 50)));
    U.select(w);
  };
  G.focusDream = function (f) {
    if (!f) return;
    const S = G.S;
    if (f.card) {
      const st = Sim.cardState(S, f.card);
      U.select(null);
      if (st.open) { U.setTool(f.card); S.flags['seen_' + f.card] = 1; if (R.cam.goal.dist > 45) G.home(); }
      else U.toast(st.why || 'まだ建てられない', 'warn');
      return;
    }
    if (f.city) return G.focus({ kind: 'city', id: f.city, recv: f.recv });
    if (f.castle) return G.focus({ kind: 'castle' });
    if (f.bridge) return G.focus({ kind: 'bridge' });
    if (f.threat) return G.focus({ kind: 'threat', id: f.threat });
    if (f.dragon) return G.focus({ kind: 'dragon' });
    if (f.hall) { const h = S.b.find((b) => b.type === 'hall'); if (h) G.focus({ kind: 'building', id: h.id }); }
  };
  G.onAction = function () { G.save(); };

  // ---- 眺める（表示を消す） ----
  G.photo = function (on) {
    G.photoMode = on;
    document.body.classList.toggle('photo', on);
    if (R.townEdge) R.townEdge.visible = !on;
    if (on) { U.setTool(null); U.select(null); U.tip(null); U.toast('眺めるモード：P か Esc でもどる'); }
  };
  G.toggleNight = function () { G.nightGoal = G.nightGoal > 0.5 ? 0 : 0.92; };
  G.freePlay = function () {
    U.modal(null);
    G.setSpeed(1);
    U.toast('街はこれからも続く。夜の灯り（☾）や眺めるモード（P）で、育てた街を楽しもう', 'big');
  };

  // ---- できごとを演出に ----
  let coinT = 0, coinN = 0;
  function bpos(S, id) { return R.posOf(S, { kind: 'building', id }); }
  function cityPos(id) { return R.posOf(G.S, { kind: 'city', id }); }
  const cname = (id) => Sim.cityDef(id).name;
  const seenLvl = {};
  function handle(S, e) {
    switch (e.type) {
      case 'place': {
        const p = bpos(S, e.id);
        if (p) R.burst('dust', p.x, p.y - 1, p.z, 10);
        break;
      }
      case 'built': {
        const p = bpos(S, e.id);
        if (p) R.burst('sparkle', p.x, p.y, p.z, 14);
        A.se('built');
        if (!['house', 'field', 'woodcut'].includes(e.bt)) U.toast(gi(D.B[e.bt].gift ? 'gift' : 'house') + '「' + D.B[e.bt].name + '」ができた', '', { kind: 'building', id: e.id });
        if (e.bt === 'market' && S.b.filter((b) => b.type === 'market').length === 1) U.banner('市場ができた', '旅の商人が通いはじめ、谷のまわりが見えてきた');
        G.save();
        break;
      }
      case 'demolish': break;
      case 'arrive': {
        if (e.home) {
          if (e.g && e.n) {
            U.floater(R.posOf(S, { kind: 'plaza' }), gi(e.g) + '+' + Math.floor(e.n), 'good');
            A.se('coins');
          }
        } else {
          const p = bpos(S, e.id);
          if (p && R.cam.dist < 60) U.floater(p, gi('pop') + '+1', 'pop');
        }
        break;
      }
      case 'leave': { const p = bpos(S, e.id); if (p) U.floater(p, gi('pop') + '−1', 'neg'); break; }
      case 'upgrade': {
        const p = bpos(S, e.id);
        if (p) { R.burst('sparkle', p.x, p.y, p.z, 18); U.floater(p, '「' + D.HOUSE[e.lvl].name + '」に', 'up'); }
        A.se('upgrade');
        if (!seenLvl[e.lvl] && !S.flags['lvl' + e.lvl]) {
          S.flags['lvl' + e.lvl] = S.t;
          const msg = { 2: '市場とパンで、小屋が木組みの家に。もっと住めるようになった', 3: '礼拝堂と布で、石の家に。街並みが変わってきた', 4: '城壁に守られ、道具のそろった館が建った' }[e.lvl];
          U.banner('はじめての「' + D.HOUSE[e.lvl].name + '」', msg);
        }
        seenLvl[e.lvl] = 1;
        break;
      }
      case 'down': {
        const b = S.b.find((o) => o.id === e.id);
        U.toast(gi('warn') + '家が「' + D.HOUSE[e.lvl].name + '」にもどった' + (b && b.why ? '（' + b.why + '）' : ''), 'warn', { kind: 'building', id: e.id });
        break;
      }
      case 'newGood':
        U.toast(gi(e.g) + '新しい品「' + D.GOODS[e.g].name + '」が街にとどいた', 'good');
        A.se('gift');
        U.buildCards(true);
        break;
      case 'trade': {
        const p = cityPos(e.city);
        if (p && R.cam.dist > 40) U.floater(p, gi(e.g) + '→' + gi(e.rg), 'trade');
        break;
      }
      case 'tradeFail': U.toast(gi('caravan') + cname(e.city) + '：' + e.why, 'warn', { kind: 'city', id: e.city }); break;
      case 'robbed': U.toast(gi('bandit') + '盗賊に荷をうばわれた（' + D.GOODS[e.g].name + ' ' + Math.floor(e.n) + '）', 'warn', { kind: 'threat', id: 'bandit' }); A.se('warn'); break;
      case 'met': U.toast(gi('heart') + cname(e.city) + 'と顔見知りになった', 'good'); break;
      case 'routeOpen': {
        U.floater(R.posOf(S, { kind: 'plaza' }), gi('caravan') + '出発', 'trade');
        break;
      }
      case 'friend':
        if (e.lv >= 2) { U.banner(cname(e.city) + 'と' + D.FRIEND[e.lv].name + 'に', e.lv >= 3 ? (G.S.dragon ? '竜との戦いでは、この町が加勢してくれる' : 'いざというとき、この町が兵を出してくれる') : '友好のしるしに、贈り物がとどく'); A.se('fanfare'); }
        break;
      case 'gift':
        U.toast(gi('gift') + cname(e.city) + 'から贈り物「' + D.B[e.bt].name + '」。下の札から好きな場所に置ける', 'big');
        A.se('gift');
        U.buildCards(true);
        break;
      case 'proj': {
        U.banner(cname(e.city) + 'の「' + e.name + '」が完成', e.gives + (e.helped ? '　— ハルネの荷が役に立った' : ''));
        // 町の姿も変わるので、見に行ける知らせを残す
        U.toast(cname(e.city) + 'に「' + e.name + '」が建った', 'good', { kind: 'city', id: e.city });
        A.se('fanfare');
        const p = cityPos(e.city);
        if (p) R.burst('sparkle', p.x, p.y - 2, p.z, 40);
        G.save();
        break;
      }
      case 'cityEvent':
        U.toast(gi(e.kind) + cname(e.city) + (e.kind === 'rush' ? 'が急ぎで「' + D.GOODS[e.g].name + '」を求めている（値うち 2倍）' : 'で「' + D.GOODS[e.g].name + '」が安い（いまだけ）'), 'good', { kind: 'city', id: e.city });
        break;
      case 'toll': {
        coinN += e.n;
        if (coinT <= 0) {
          coinT = 0.4;
          U.floater(R.posOf(S, { kind: 'plaza' }), gi('gold') + '+' + Math.round(coinN), 'gold');
          coinN = 0;
          A.se('coin');
        }
        break;
      }
      case 'castleStart': case 'bridgeStart': A.se('place'); break;
      case 'castle': {
        U.banner('丘の城：「' + e.name + '」', D.CASTLE[e.stage - 1].desc);
        A.se('rank');
        G.save();
        if (e.stage === 3) setTimeout(() => { U.toast(gi('dragon') + '北の灰冠山で、なにかが動いた…', 'warn', { kind: 'castle' }); A.se('roar'); }, 4200);
        break;
      }
      case 'bridge': U.banner('峡谷の橋が直った', '東の街道がつながり、海辺の港町が見えてきた'); A.se('fanfare'); G.save(); break;
      case 'reveal': {
        const regs = [];
        if (e.ids.includes('liefel')) regs.push('west', 'south', 'eastNear', 'ne');
        if (e.ids.includes('celes')) regs.push('east');
        if (e.ids.includes('astra')) regs.push('neFar');
        for (const r of regs) R.reveal(r, false);
        A.se('reveal');
        if (!G.photoMode && !U.tool) R.camFocus(R.cam.goal.tx, R.cam.goal.tz, Math.max(R.cam.goal.dist, 115));
        break;
      }
      case 'threat':
        U.toast(gi('bandit') + 'ハーデンへの南の街道に、盗賊団があらわれた！ 隊商の荷がうばわれる', 'warn', { kind: 'threat', id: e.tid });
        A.se('warn');
        break;
      case 'dispatch': U.toast(gi('shield') + '出陣！', ''); break;
      case 'fight': A.se('clash'); setTimeout(() => A.se('clash'), 450); setTimeout(() => A.se('clash'), 1000); break;
      case 'win': {
        const T = D.THREATS[e.tid];
        U.banner('勝った！', T.name + 'を追い払った' + (e.tid === 'troll' ? '。峠の向こうに、湖の都が見える' : '。街道に平和がもどった'));
        A.se('win');
        G.save();
        break;
      }
      case 'trainStart': break;
      case 'knight': U.toast(gi('knight') + '騎士が加わった（' + e.n + '人）', 'good'); A.se('fanfare'); break;
      case 'dragonWake':
        U.banner('灰の竜が目を覚ました', '谷の畑や普請が焼かれる。守りを固めて、迎え撃とう', 'foe');
        A.se('roar');
        G.save();
        break;
      case 'dragonFire':
        if (e.kind === 'town') {
          const b = S.b.find((o) => o.id === e.ids[0]);
          if (b) R.dragonSwoop(b.i + 0.5, b.j + 0.5);
          U.toast(gi('dragon') + '竜が畑を焼いた！ しばらく麦がとれない', 'warn', b ? { kind: 'building', id: b.id } : null);
        } else {
          const P = W.CITY_POS[e.city];
          R.dragonSwoop(P.x, P.z);
          U.toast(gi('dragon') + '竜が' + cname(e.city) + 'の普請を焼いた', 'warn', { kind: 'city', id: e.city });
        }
        A.se('roar');
        break;
      case 'dragonBattle':
        U.banner('竜との戦い', (e.allies && e.allies.length ? e.allies.map(cname).join('・') + 'の兵も駆けつけた' : '城と騎士で迎え撃つ'), 'foe');
        A.setMode('battle');
        R.camFocus(W.CASTLE_HILL.x, W.CASTLE_HILL.z + 6, 48);
        U.select(null);
        break;
      case 'victory': startEnding(S); break;
      case 'rank':
        if (e.rank < 4) {
          U.banner(D.TOWN_NAME + 'は「' + D.RANKS[e.rank].name + '」になった', rankSub(e.rank));
          A.se('rank');
          R.burst('firework', W.PLAZA.x, 10, W.PLAZA.z, 50);
          G.save();
        }
        break;
    }
  }
  function rankSub(k) {
    return ['', '人が集まり、村らしくなってきた', '市場がにぎわい、町と呼ばれるようになった', '礼拝堂と城壁。谷の都市のひとつに数えられる'][k] || '';
  }

  // ---- 終わりの演出 ----
  function startEnding(S) {
    G.ending = { t: 0, shown: false, fw: 0 };
    A.setMode('fest');
    A.se('victory');
    G.nightGoal = 0.88;
    U.banner('灰の竜を退けた', 'ハルネは谷の「王都」になった');
    R.camFocus(3, 2, 58);
    G.save();
  }
  function endingFrame(dt) {
    const E = G.ending;
    if (!E) return;
    E.t += dt;
    E.fw -= dt;
    if (E.t < 22 && E.fw <= 0) {
      E.fw = 0.35 + Math.random() * 0.4;
      const x = W.PLAZA.x + (Math.random() - 0.5) * 18, z = W.PLAZA.z + (Math.random() - 0.5) * 14;
      const cols = [0xffd54a, 0xff7a8a, 0x8fd6e8, 0xb98cf0, 0xffffff];
      R.burst('firework', x, 12 + Math.random() * 6, z, 60, cols[Math.floor(Math.random() * cols.length)]);
      if (Math.random() < 0.6) A.se('firework');
    }
    if (!E.shown && E.t > 8) { E.shown = true; showEndingModal(G.S); }
    if (E.t > 24) G.ending = null;
  }
  function showEndingModal(S) {
    const cal = Sim.calendar(S);
    const lv = [0, 0, 0, 0, 0];
    for (const b of S.b) if (b.type === 'house' && b.done) lv[b.lvl]++;
    const friends = D.CITIES.filter((c) => S.cities[c.id].flv >= 2).map((c) => c.name);
    const projs = D.CITIES.reduce((n, c) => n + S.cities[c.id].pk, 0);
    // 結末のあとに続けられること（眺めて楽しむための目当て）
    const left = [];
    if (S.castle.stage < 4) left.push('城の4段目「' + D.CASTLE[3].name + '」');
    const nf = D.CITIES.filter((c) => S.cities[c.id].flv < 3).length;
    if (nf) left.push('盟友になっていない町 ' + nf + 'つ');
    const lvTop = lv[4] ? 0 : 1;
    if (lvTop) left.push('「' + D.HOUSE[4].name + '」');
    if (!Sim.count(S, 'statue')) left.push('英雄の像');
    left.push('夜の灯り（N）・眺めるモード（P）');
    U.modal('<h2 class="end">王都ハルネ</h2>' +
      '<p class="endp">谷の真ん中の小さな村は、竜を退けるほどの都になりました。<br>' + (S.castle.stage >= 4 ? '城のいただきに王冠の灯がともり、' : '丘の城には旗がひるがえり、') + 'まわりの町からも人が集まってきます。</p>' +
      '<table class="sum">' +
      '<tr><td>かかった時</td><td>' + cal.year + '年目の' + cal.name + '（' + Math.floor(S.t) + '日）</td></tr>' +
      '<tr><td>人口</td><td>' + S.pop + '人</td></tr>' +
      '<tr><td>家</td><td>' + [4, 3, 2, 1].filter((l) => lv[l]).map((l) => D.HOUSE[l].name + ' ' + lv[l]).join('・') + '</td></tr>' +
      '<tr><td>隊商の往復</td><td>' + S.st.trips + '回</td></tr>' +
      '<tr><td>手伝った普請</td><td>' + projs + 'つ</td></tr>' +
      '<tr><td>友好の町</td><td>' + (friends.join('・') || '—') + '</td></tr>' +
      '<tr><td>通行料</td><td>金貨 ' + Math.floor(S.st.tolls) + '</td></tr>' +
      '</table>' +
      (left.length ? '<p class="endp small">まだできること：' + left.join('・') + '</p>' : '') +
      '<p class="dim">遊んでくれて、ありがとうございました。街はこのまま続けられます。</p>' +
      '<div class="foot col"><button data-m="free">街を眺めて、つづける</button><button data-m="title" class="ghost">タイトルへ</button></div>', 'ending');
  }

  // ---- 入力 ----
  const keys = {};
  let drag = null, hoverT = 0, lastMouse = { x: 0, y: 0 }, hoverCell = null;
  function bindInput() {
    const cv = $('view');
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('mousedown', (e) => {
      A.start();
      drag = { b: e.button, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    });
    addEventListener('mousemove', (e) => {
      lastMouse = { x: e.clientX, y: e.clientY };
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
        if (drag.moved) {
          if (drag.b === 0 || drag.b === 1) R.camPan(dx, dy);
          else if (drag.b === 2) R.camRotate(-dx * 0.006);
        }
        drag.x = e.clientX; drag.y = e.clientY;
        return;
      }
      if (e.target !== cv) return;
      hoverT = 0; // 次のフレームで調べる
      hoverDirty = true;
    });
    addEventListener('mouseup', (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      if (d.moved || e.target !== cv) return;
      if (d.b === 0) clickAt(e.clientX, e.clientY);
      if (d.b === 2) { if (U.tool) U.setTool(null); else if (U.sel) U.select(null); }
    });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      R.camZoom(e.deltaY > 0 ? 1.13 : 1 / 1.13, e.clientX, e.clientY);
    }, { passive: false });
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (G.mode !== 'play') { if (k === 'escape' && G.modalOpen) U.modal(null); return; }
      if (k === 'escape') {
        if (G.photoMode) G.photo(false);
        else if (G.modalOpen) U.modal(null);
        else if (U.tool) { U.setTool(null); G.cancelT = performance.now(); }
        else if (U.sel) { U.select(null); G.cancelT = performance.now(); }
        // 置いた直後や、閉じた直後に続けて押したときは、メニューを開かない
        else if (performance.now() - (G.cancelT || 0) > 1500) U.menu();
        e.preventDefault();
        return;
      }
      if (G.modalOpen) return;
      if (k === ' ') { G.setSpeed(G.speed === 0 ? G.lastSpeed : 0); e.preventDefault(); }
      if (k === '1' || k === '2' || k === '3') G.setSpeed(+k);
      if (k === 'h') U.help();
      if (k === 'm') { A.setOn(!A.on); G.saveSettings(); U.refreshCtrl(); }
      if (k === 'p') G.photo(!G.photoMode);
      if (k === 'n') G.toggleNight();
      if (k === 'home') G.home();
      if (k === 'q') R.camRotate(0.35);
      if (k === 'e') R.camRotate(-0.35);
    });
    addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; drag = null; });
  }
  let hoverDirty = false;
  function cellAt(mx, my, type) {
    const g = R.pickGround(mx, my);
    if (!g) return null;
    const B = D.B[type];
    return { i: Math.floor(g.x - B.w / 2 + 0.5), j: Math.floor(g.z - B.h / 2 + 0.5) };
  }
  function clickAt(mx, my) {
    const S = G.S;
    if (G.mode !== 'play' || G.modalOpen) return;
    if (G.photoMode) { G.photo(false); return; }
    if (U.tool) {
      const c = cellAt(mx, my, U.tool);
      if (!c) return;
      const t = U.tool;
      const r = Sim.place(S, t, c.i, c.j);
      // 置けないときは、理由を知らせる（指したときの説明を見ていなくてもわかるように）
      if (!r.ok) { A.se('error'); U.toast((r.spot ? '置けない：' : '') + r.why, 'warn'); return; }
      A.se('place');
      // 続けて置ける（家・畑）。贈り物と1つきりの建物は札を戻す
      const B = D.B[t];
      if (B.gift || (B.max && Sim.count(S, t) >= B.max) || !Sim.canPay(S, Sim.cost(S, t)) || !['house', 'field', 'woodcut'].includes(t)) {
        U.setTool(null); G.cancelT = performance.now();
        // 1つずつ置く建物は、置いたものの札を開く（建つまでの日数が見える）
        if (!['house', 'field', 'woodcut'].includes(t)) U.select({ kind: 'building', id: r.b.id });
      }
      else { R.showPlacement(S, t); hoverDirty = true; }
      U.buildCards(true);
      return;
    }
    const p = R.pick(S, mx, my);
    if (!p || p.kind === 'cell' || p.kind === 'ground') { U.select(null); return; }
    A.se('click');
    U.select(p.kind === 'building' ? { kind: 'building', id: p.id } : p);
  }
  function hoverFrame(dt) {
    hoverT -= dt;
    if (!hoverDirty || hoverT > 0 || drag) return;
    hoverDirty = false; hoverT = 0.05;
    const S = G.S, cv = $('view');
    if (G.mode !== 'play' || G.modalOpen || G.photoMode) { cv.style.cursor = ''; return; }
    if (U.tool) {
      const c = cellAt(lastMouse.x, lastMouse.y, U.tool);
      if (!c) { U.tip(null); return; }
      const chk = Sim.canPlace(S, U.tool, c.i, c.j);
      R.hoverPlacement(S, U.tool, c.i, c.j, chk.ok);
      U.placeTip(S, U.tool, c.i, c.j, chk, lastMouse.x, lastMouse.y);
      hoverCell = c;
      cv.style.cursor = chk.ok ? 'pointer' : 'not-allowed';
      return;
    }
    const p = R.pick(S, lastMouse.x, lastMouse.y);
    const sel = p && p.kind !== 'cell' && p.kind !== 'ground';
    cv.style.cursor = sel ? 'pointer' : '';
    if (sel) U.tip(hoverName(S, p), lastMouse.x, lastMouse.y);
    else U.tip(null);
  }
  function hoverName(S, p) {
    if (p.kind === 'building') { const b = S.b.find((o) => o.id === p.id); if (!b) return null; return '<b>' + (b.type === 'house' ? D.HOUSE[b.lvl].name : D.B[b.type].name) + '</b>' + (b.done ? '' : '（建てているところ）') + (b.type === 'house' && b.done ? '　' + gi('pop') + b.res : ''); }
    if (p.kind === 'city') return '<b>' + Sim.cityDef(p.id).name + '</b>　<span class="dim">' + Sim.cityDef(p.id).kind + '</span>';
    if (p.kind === 'castle') return '<b>丘の城</b>';
    if (p.kind === 'bridge') return '<b>' + D.BRIDGE.name + '</b>';
    if (p.kind === 'threat') return '<b>' + D.THREATS[p.id].name + '</b>';
    if (p.kind === 'dragon') return '<b>' + D.THREATS.dragon.name + '</b>';
    if (p.kind === 'route') return '<b>隊商</b>';
    return null;
  }
  function keyFrame(dt) {
    if (G.mode !== 'play' || G.modalOpen) return;
    let fx = 0, fz = 0;
    if (keys.w || keys.arrowup) fz += 1;
    if (keys.s || keys.arrowdown) fz -= 1;
    if (keys.a || keys.arrowleft) fx -= 1;
    if (keys.d || keys.arrowright) fx += 1;
    if (fx || fz) { R.camMove(fx, fz, dt * 1.1); hoverDirty = true; }
  }

  // ---- 1フレーム ----
  let last = 0, accSave = 0;
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - (last || now)) / 1000));
    last = now;
    frame(dt);
    requestAnimationFrame(loop);
  }
  function frame(dt) {
    const S = G.S;
    if (G.mode === 'title') {
      R.cam.goal.yaw += dt * 0.05;
      Sim.tick(S, dt * 0.6);
      S.ev.length = 0;
    } else if (G.mode === 'play') {
      // G.hold は確認用（時間だけ止めて、画面と操作は生かす）
      const sp = G.modalOpen || G.hold ? 0 : SPEEDS[G.speed];
      if (sp > 0) Sim.tick(S, dt * sp);
      if (S.ev.length) {
        const evs = S.ev.splice(0);
        for (const e of evs) { try { handle(S, e); } catch (err) { console.error(err); } }
      }
      coinT -= dt;
      accSave += dt;
      if (accSave >= 20) { accSave = 0; G.save(); }
      keyFrame(dt);
      hoverFrame(dt);
      endingFrame(dt);
      if (G.photoMode && !drag) R.cam.goal.yaw += dt * 0.03;
    }
    // 季節・夜
    const cal = Sim.calendar(S);
    R.setSeason(cal.season, cal.frac);
    G.night += (G.nightGoal - G.night) * Math.min(1, dt * 1.2);
    R.setNight(G.night);
    // 音楽
    if (G.mode === 'play' && !G.ending && !(S.dragon && S.dragon.st === 'battle')) A.setMode(S.flags.victory ? 'fest' : 'calm');
    A.tick();
    R.frame(S, dt);
    if (G.mode === 'play') U.frame(dt);
  }

  // ---- 試験用の口 ----
  root.RF3 = {
    G, Sim, R, U, A, D, W,
    frame: (dt) => frame(dt == null ? 1 / 60 : dt),
    days: (n) => { const S = G.S; Sim.tick(S, n); },
    newGame: () => G.newGame(false),
    syncReveal: () => revealFromState(G.S, true),
    handle: (e) => handle(G.S, e),
    shotReady: () => R.ready,
    hold: (on) => { G.hold = !!on; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
