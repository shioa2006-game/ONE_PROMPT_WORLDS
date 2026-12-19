/* 家系樹 ― 起動・場面の切りかえ・保存・入力 */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D, E = KJ.E, A = KJ.A, W = KJ.W, UI = KJ.UI, AU = KJ.AU;
  const SC = KJ.SC;

  const G = KJ.G = { S: null, t: 0, dt: 0, scene: null, sceneName: '', fit: 1, pr: 1, settings: { muted: false }, manual: false };
  const stage = document.getElementById('stage');
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  G.ui = document.getElementById('ui');

  // ---- 設定 -----------------------------------------------------------------
  try { const st = JSON.parse(localStorage.getItem(D.SETTINGS_KEY) || '{}'); if (st && typeof st === 'object') Object.assign(G.settings, st); } catch (e) { /* */ }
  AU.setMuted(G.settings.muted);
  function saveSettings() { try { localStorage.setItem(D.SETTINGS_KEY, JSON.stringify(G.settings)); } catch (e) { /* */ } }

  // ---- 画面の大きさ -------------------------------------------------------------
  function resize() {
    const ww = root.innerWidth, wh = root.innerHeight;
    const fit = Math.min(ww / 1280, wh / 720);
    G.fit = fit;
    stage.style.transform = `translate(${Math.round((ww - 1280 * fit) / 2)}px, ${Math.round((wh - 720 * fit) / 2)}px) scale(${fit})`;
    const pr = U.clamp((root.devicePixelRatio || 1) * fit, 1, 2.5);
    if (Math.abs(pr - G.pr) > 0.02 || cv.width !== Math.round(1280 * pr)) {
      G.pr = pr;
      cv.width = Math.round(1280 * pr); cv.height = Math.round(720 * pr);
      W.setScale(pr);
    }
  }
  root.addEventListener('resize', resize);
  resize();

  // ---- 保存 -------------------------------------------------------------------
  G.save = function () {
    if (!G.S) return;
    try { localStorage.setItem(D.SAVE_KEY, E.serialize(G.S)); } catch (e) { /* 保存できない環境でも遊べる */ }
  };
  G.loadSave = function () {
    try {
      const txt = localStorage.getItem(D.SAVE_KEY);
      if (!txt) return null;
      return E.deserialize(txt);
    } catch (e) { return null; }
  };
  G.newGame = function (seed) {
    G.S = E.newGame(seed);
    UI.clearPortraits(); A.clearCaches();
    G.save();
    G.setScene('intro');
  };
  G.resume = function (S) {
    G.S = S;
    UI.clearPortraits(); A.clearCaches();
    if (S.phase === 'exp' && S.exp) G.setScene('map', {});
    else if (S.phase === 'ending' || S.ended) G.setScene('ending', { final: true });
    else G.setScene('hill', {});
  };

  // ---- 場面 -------------------------------------------------------------------
  G.setScene = function (name, arg) {
    if (G.scene && G.scene.exit) G.scene.exit();
    UI.closeAll(); UI.hideTip(); UI.hintDone(null); UI.clearBubbles();
    document.getElementById('toasts').innerHTML = '';
    G.ui.innerHTML = '';
    G.sceneName = name;
    G.scene = SC[name];
    const st = document.getElementById('stage');
    if (st) st.dataset.scene = name; // 場面ごとに知らせの位置を変える（丘では上の帯をよける）
    G.scene.enter(arg || {});
  };

  // ---- 共通のボタン・窓 -------------------------------------------------------------
  G.muteButton = function () {
    const b = UI.btn('', 'small mute', () => {
      G.settings.muted = !G.settings.muted;
      AU.setMuted(G.settings.muted);
      saveSettings();
      upd();
    }, { title: '音のオン・オフ（Mキー）' });
    function upd() { b.innerHTML = G.settings.muted ? '♪ 音なし' : '♪ 音あり'; b.classList.toggle('muted', G.settings.muted); }
    upd();
    b._upd = upd;
    return b;
  };
  G.menu = function () {
    const box = UI.el('div', 'menu');
    box.innerHTML = '<div class="mn-t">メニュー</div><p class="dim">進みぐあいは自動で保存されています。</p>';
    const m = UI.modal(box, { cls: 'menu-modal' });
    const col = UI.el('div', 'col');
    col.appendChild(UI.btn('家系の書', '', () => { m.close(); UI.book(G.S); }));
    col.appendChild(UI.btn('遊びかた', '', () => { m.close(); G.help(); }));
    col.appendChild(G.muteButton());
    col.appendChild(UI.btn('タイトルへもどる', 'small', () => { m.close(); G.setScene('title'); }));
    col.appendChild(UI.btn('とじる', 'small', () => m.close()));
    box.appendChild(col);
  };
  G.help = function () {
    const box = UI.el('div', 'help');
    box.innerHTML = `<div class="mn-t">遊びかた</div>
      <div class="hp-grid">
        <div><b>めざすもの</b><p>荒野の北の果てにある<b>源泉</b>をよみがえらせる。そのためには、泉をひらく力をもつ子を、源泉まで連れていく必要がある。</p></div>
        <div><b>旅支度</b><p>丘の前の子をクリックして、旅に出る仲間を3人まで選ぶ。子の特徴（巻きひげ・光る花・綿毛…）が荒野で使える力になる。</p></div>
        <div><b>荒野の旅</b><p>マスをクリックすると、そこまで歩く。一歩ごとに水を使う。左の帳面の「帰りに要る水」より少なくなると、丘へ帰れなくなる。点線の内側なら、まだ帰れる。</p></div>
        <div><b>しずく・休み場</b><p>しずくを集めて持ち帰ると、子が生まれる。水場や、仲間の木の木陰では水を取りもどせる。</p></div>
        <div><b>根を張る</b><p>旅の途中でも、子はその場で根を張って荒野の木になれる。水を仲間に託し、のちの旅の休み場になる。次の世代には形見の実がなる。</p></div>
        <div><b>植える・芽吹き</b><p>帰った子は丘に植えて木にする。となりあう木は実をむすぶ。しずく1つで実から子が生まれ、親木の特徴をひとつずつ受けつぐ。ふたつの特徴が合わさると、新しい力が生まれることもある。</p></div>
      </div>
      <p class="dim">キー：B 家系の書／M 音のオン・オフ／Esc 窓をとじる</p>`;
    const m = UI.modal(box, { cls: 'help-modal' });
    box.appendChild(UI.btn('とじる', 'small', () => m.close()));
  };

  // ---- 入力 -----------------------------------------------------------------------
  function toStage(e) {
    const r = stage.getBoundingClientRect();
    return { x: (e.clientX - r.left) / G.fit, y: (e.clientY - r.top) / G.fit };
  }
  let audioReady = false;
  function wakeAudio() {
    if (audioReady) return;
    audioReady = true;
    AU.init();
    AU.refresh && AU.refresh();
  }
  root.addEventListener('pointerdown', wakeAudio, true);
  root.addEventListener('keydown', wakeAudio, true);
  cv.addEventListener('mousemove', (e) => { const p = toStage(e); if (G.scene && G.scene.mousemove) G.scene.mousemove(p.x, p.y); });
  cv.addEventListener('mouseleave', () => { if (G.scene && G.scene.mouseleave) G.scene.mouseleave(); });
  cv.addEventListener('click', (e) => {
    const p = toStage(e);
    if (UI.curHint) UI.hintDone(UI.curHint);
    if (G.scene && G.scene.click) G.scene.click(p.x, p.y, e);
  });
  root.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'm' || e.key === 'M') {
      G.settings.muted = !G.settings.muted; AU.setMuted(G.settings.muted); saveSettings();
      document.querySelectorAll('.mute').forEach((b) => b._upd && b._upd());
      UI.toast(G.settings.muted ? '音を消した' : '音を出す', { ms: 1200 });
      return;
    }
    // どの場面でも、Esc はいちばん上の窓をとじる
    if (e.key === 'Escape' && UI.anyModal()) { UI.topModal().close(); return; }
    if (G.scene && G.scene.key) G.scene.key(e);
  });

  // ---- まわす -----------------------------------------------------------------------
  function step(dt) {
    G.dt = dt; G.t += dt;
    AU.tick();
    if (G.scene && G.scene.update) G.scene.update(dt);
    ctx.setTransform(G.pr, 0, 0, G.pr, 0, 0);
    ctx.clearRect(0, 0, 1280, 720);
    if (G.scene && G.scene.draw) {
      try { G.scene.draw(ctx); } catch (err) { console.error(err); }
    }
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!G.manual) step(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- テストのための窓口（遊びには使わない）-----------------------------------------
  root.__kj = {
    G, KJ,
    // 画面が隠れて rAF が止まるときに、手で時間を進める
    step(n, dt) { for (let i = 0; i < (n || 1); i++) step(dt || 1 / 30); },
    manual(on) { G.manual = !!on; },
    // ステージ座標 → ページ座標
    toPage(x, y) { const r = stage.getBoundingClientRect(); return { x: r.left + x * G.fit, y: r.top + y * G.fit }; },
    hex(id) { const p = W.center(id); return this.toPage(p.x, p.y); },
    hexCR(c, r) { return this.hex(E.idOf(c, r)); },
    plot(i) { const p = SC.hill.plotPos(i); return this.toPage(p.x, p.y); },
    kid(id) { const d = SC.hill.debug(); const p = d.kidPos[id]; return p ? this.toPage(p.x, p.y - 20) : null; },
    fruit(fid) { const f = G.S.fruits.find((x) => x.id === fid); if (!f) return null; const p = SC.hill.fruitPos(f); return this.toPage(p.x, p.y); },
    scene() { return G.sceneName; },
    state() { return G.S; },
  };

  // ---- はじまり ---------------------------------------------------------------------
  G.setScene('title');
})(typeof window !== 'undefined' ? window : globalThis);
