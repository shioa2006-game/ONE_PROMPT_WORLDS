// ふみあと崖町 ― 画面の操作（道具・選択・パネル・知らせ・窓）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World, Sim = FM.Sim, Story = FM.Story, Rn = FM.Render, A = FM.Art, Pp = FM.People, Bu = FM.Build;
  const CS = D.CS, W = D.W, H = D.H;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CN = (c) => D.COMS[c] ? D.COMS[c].name : '';
  const AGE = { child: '子ども', adult: 'おとな', elder: 'お年寄り' };
  // 「見出し：本文」の見出しが重なるときは、本文から外す
  const body = (e) => (e.title && e.text.indexOf(e.title + '：') === 0) ? e.text.slice(e.title.length + 1) : e.text;

  const CATS = [
    { id: 'road', name: '道', items: ['stairs', 'ladder', 'plat', 'lift', 'dig'] },
    { id: 'home', name: '住まい', items: ['house'] },
    { id: 'work', name: '仕事場', items: ['forge', 'kiln', 'market', 'smoke', 'rack', 'loom', 'dye', 'wax', 'mill', 'bakery'] },
    { id: 'rest', name: '憩い', items: ['altar', 'tavern', 'bench', 'lamp', 'flower', 'swing'] },
    { id: 'market', name: '夜市', items: ['stall'] },
  ];
  const LOCK_HINT = {
    dig: '火使いがだれかと出会うと、思いつくかもしれない',
    fish_fire: '漁師と火使いが出会うと、思いつくかもしれない',
    fire_vine: '火使いと蔦編みが出会うと、思いつくかもしれない',
    fish_vine: '漁師と蔦編みが出会うと、思いつくかもしれない',
    tavern: 'ちがう一族どうしの出会いが二つ生まれると、思いつくかもしれない',
    bee: '谷の向こうに暮らす人たちと出会うと、思いつくかもしれない',
    mill: '風車が回り出すと、思いつくかもしれない',
    stall: '夜市の灯がひとつともると、思いつくかもしれない',
  };
  const SPEEDS = [0, 1, 2.5, 5];
  // Beyond7 専用の設定のキー（原作 game49 の設定とは別に保存する）
  const SETTINGS_KEY = 'fumiato_gakemachi_beyond7_settings';
  const isRoad = (k) => !!D.R[k];

  const UI = {
    M: null, tool: null, cat: 'road', mode: null, sel: null, selStruct: null, selMarker: null,
    hover: null, hoverStruct: null, hoverMarker: null, gaze: null, follow: false, trailView: false,
    drag: null, press: null, mouse: { x: 0, y: 0, in: false }, moving: null, ghost: null, glide: null,
    lastFeed: 0, banners: [], bannerT: 0, keys: {}, seenUnlock: {}, panelT: 0, hudT: 0, zoneName: '', zoneT: 0,
    lanPinned: null, gazeCount: 0, pendingThumb: [], glowTrails: 0, toastT: 0,
    // 設定：表示の大きさ・願いのアイコン
    uiScale: 1, wishOn: true, hoverWish: null, resTip: false, lastGainObj: undefined, resGainT: 0,
    // v0.2.1：願いが集まった所から選んだ住民たち（右の板で順に切りかえる）・一時停止中の案内を出したか
    group: null, pauseNoted: false,
    // v0.3.0：鑑賞モードのあいだに届いた知らせ（もどったときに左へ並べる）
    missed: [],
  };
  const SPEED_NAMES = ['一時停止', 'ふつうの速さ', 'はやい速さ', 'とてもはやい速さ'];
  // 一時停止中に町を変えたとき、一度だけ添える案内（願いと夜市の灯は、時間が進むと確かめられる）
  const PAUSE_NOTE = '願いや夜市の灯は、時間を進めると更新されます（スペースで再開）';
  const UI_SCALES = [0.9, 1, 1.15, 1.3];
  // 画面の幅に入りきる大きさの上限（道具箱と右の詳しい板が重ならない範囲）
  function uiCap() { return Math.max(0.9, Math.min(1.3, (G.innerWidth / 2 - 20) / 568)); }
  function applyUiScale(v) {
    UI.uiScale = UI_SCALES.includes(v) ? v : 1;
    const eff = Math.min(UI.uiScale, uiCap());
    UI.uiEff = Math.round(eff * 1000) / 1000;
    document.documentElement.style.setProperty('--ui', String(UI.uiEff));
    Rn.R.ui = UI.uiEff;
  }
  G.addEventListener('resize', () => applyUiScale(UI.uiScale));
  const S = () => UI.M.S;
  const viewing = () => !!(FM.Viewing && FM.Viewing.V.on);   // 鑑賞モードのあいだ（js/viewing.js）

  // ---------------- 初期化 ----------------
  function init(M) {
    UI.M = M;
    const cv = $('cv');
    cv.addEventListener('pointerdown', onDown);
    G.addEventListener('pointermove', onMove);
    G.addEventListener('pointerup', onUp);
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointerleave', () => { UI.mouse.in = false; $('tip').classList.add('hidden'); });
    cv.addEventListener('pointerenter', () => { UI.mouse.in = true; });
    G.addEventListener('keydown', onKey);
    G.addEventListener('keyup', (e) => { UI.keys[e.key.toLowerCase()] = false; });
    G.addEventListener('blur', () => { UI.keys = {}; });
    document.querySelectorAll('#speed button').forEach(b => b.addEventListener('click', () => { setSpeed(+b.dataset.sp); FM.Audio.sfx('click'); }));
    $('btnTrail').addEventListener('click', () => toggleTrail());
    $('btnBook').addEventListener('click', () => openBook());
    $('btnPeople').addEventListener('click', () => openPeople());
    $('btnHelp').addEventListener('click', () => openHelp());
    $('btnSet').addEventListener('click', () => openSettings(false));
    $('opMove').addEventListener('click', () => setMode(UI.mode === 'move' ? null : 'move'));
    $('opDel').addEventListener('click', () => setMode(UI.mode === 'del' ? null : 'del'));
    $('opUndo').addEventListener('click', () => doUndo());
    $('modal').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal') closeModal(); });
    document.querySelector('#modal .mclose').addEventListener('click', () => closeModal());
    $('panel').addEventListener('click', onPanelClick);
    $('hint').querySelector('.hok').addEventListener('click', () => dismissHint());
    $('banner').querySelector('.bgo').addEventListener('click', () => { const b = UI.curBanner; if (b && b.cell >= 0) glideToCell(b.cell); hideBanner(); });
    $('mini').addEventListener('pointerdown', (e) => {
      const r = $('mini').getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      UI.glide = { x: fx * W * CS, y: fy * H * CS };
      UI.follow = false;
      e.stopPropagation();
    });
    $('resBox').addEventListener('pointerenter', () => { UI.resTip = true; showResTip(); });
    $('resBox').addEventListener('pointerleave', () => { UI.resTip = false; $('tip').classList.add('hidden'); });
    $('lanTip').addEventListener('click', (e) => {
      if (e.target.closest('[data-act="lanclose"]')) { UI.lanPinned = null; renderLanTip(); FM.Audio.sfx('click'); }
      else if (e.target.closest('[data-act="lanhub"]') && UI.lanPinned) { glideToCell(Sim.comHub(UI.lanPinned)); FM.Audio.sfx('click'); }
    });
    $('hint').addEventListener('click', (e) => {
      if (!e.target.closest('.hfind')) return;
      const st = S(), a = st && st.hint && st.hint.agent ? Sim.agentById(st, st.hint.agent) : null;
      if (a) { UI.glide = { x: a.x, y: a.y - 30 }; UI.follow = false; FM.Audio.sfx('click'); }
    });
    $('lanterns').addEventListener('click', (e) => {
      const el = e.target.closest('.lan');
      if (!el) return;
      UI.lanPinned = UI.lanPinned === el.dataset.com ? null : el.dataset.com;
      renderLanTip();
      FM.Audio.sfx('click');
    });
    buildCats();
  }

  // ---------------- 道具箱 ----------------
  function buildCats() {
    const c = $('cats');
    c.innerHTML = '';
    for (const cat of CATS) {
      const b = document.createElement('button');
      b.textContent = cat.name; b.dataset.cat = cat.id;
      b.addEventListener('click', () => { UI.cat = cat.id; refreshTools(true); FM.Audio.sfx('click'); });
      c.appendChild(b);
    }
  }
  const lightCol = (h) => { const n = parseInt(h.slice(1), 16), k = (v) => Math.min(255, Math.round(v * 1.05 + 60)); return 'rgb(' + k((n >> 16) & 255) + ',' + k((n >> 8) & 255) + ',' + k(n & 255) + ')'; };
  // 肖像の表情：気持ちに合わせ、ときどきまばたきする
  const faceOf = (st, a) => { const m = Pp.moodOf(st, a); return m === 'normal' && (Date.now() % 4200) < 160 ? 'blink' : m === 'talk' && (Date.now() % 700) < 330 ? 'normal' : m; };
  const iconCache = {};
  let iconW = null; const iconWorld = () => { if (!iconW) { iconW = Wd.create(1); iconW.ter.fill(0); iconW.bg.fill(0); } return iconW; };
  function toolIcon(k) {
    if (iconCache[k]) return iconCache[k];
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 144; c.height = 108;
    if (D.B[k]) {
      const art = Bu.building({ type: k, com: k === 'house' ? 'fish' : null, id: -3 }, 0), w = art.back.width, h = art.back.height;
      // 余白を切りつめて、絵を大きく見せる
      const pr = document.createElement('canvas'); pr.width = w; pr.height = h; const pg = pr.getContext('2d', { willReadFrequently: true }); pg.drawImage(art.back, 0, 0); if (art.goods) pg.drawImage(art.goods, 0, 0); if (k === 'lamp') pg.drawImage(art.lit, 0, 0); pg.drawImage(art.front, 0, 0);
      const d = pg.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1, z = Math.min(2, 140 / cw, 106 / ch); g.imageSmoothingEnabled = z % 1 !== 0; g.drawImage(pr, x0, y0, cw, ch, (144 - cw * z) / 2, 107 - ch * z, cw * z, ch * z);
    } else {
      const S1 = { w: iconWorld(), tr: { walk: new Float32Array(D.W * D.H), climb: new Float32Array(D.W * D.H) }, agents: [] }, W1 = FM.Ways; g.imageSmoothingEnabled = false;
      const V = (cx, cy, z) => g.setTransform(z, 0, 0, z, 72 - cx * 16 * z, 54 - cy * 16 * z);
      if (k === 'stairs') { V(12.5, 12.4, 2); W1.draw(g, S1, 'stairs', [[11, 13], [12, 12], [13, 11]], { id: 1, dir: 1 }); }
      else if (k === 'ladder') { V(12.5, 12.4, 2); W1.draw(g, S1, 'ladder', [[12, 11], [12, 12], [12, 13]], { id: 1 }); }
      else if (k === 'plat') { V(13, 11.9, 1.5); W1.draw(g, S1, 'plat', [[11, 12], [12, 12], [13, 12], [14, 12]], { id: 1, span: 'bridge' }); }
      else if (k === 'lift') { V(12.5, 11.6, 1); for (const part of ['back', 'front']) W1.draw(g, S1, 'lift', [[12, 11], [12, 12], [12, 13]], { id: 1 }, { basketY: 13.4 * 16, part }); }
      else if (k === 'dig') { g.setTransform(3, 0, 0, 3, 0, 0); g.drawImage(FM.Px.halfOf(FM.Nature.prop('oldbeam', 0).c), 60, 60, 0, 0); const b = new FM.Px.Buf(48, 36), P = FM.Px.PAL; b.ball(16, 27, 14, 9, P.rockD, { d: 0.3 }); b.ball(32, 29, 12, 7, P.rockC, { d: 0.3 }); b.ball(25, 20, 8, 6, P.rockA, { d: 0.3 }); b.line(12, 22, 34, 6, P.wood[4], 3); b.line(12, 21, 33, 6, P.wood[6]); b.sag(22, 3, 43, 13, -5, P.iron[4], 4); b.sag(23, 3, 42, 11, -5, P.iron[5]); g.drawImage(b.outline(P.plum).canvas(), 0, 0); }
    }
    iconCache[k] = c;
    return c;
  }
  function unlockKey(k) { return (D.B[k] && D.B[k].unlock) || (D.R[k] && D.R[k].unlock) || null; }
  function refreshTools(force) {
    const st = S();
    if (!st) return;
    const cat = CATS.find(c => c.id === UI.cat);
    document.querySelectorAll('#cats button').forEach(b => {
      b.classList.toggle('on', b.dataset.cat === UI.cat);
      const ct = CATS.find(c => c.id === b.dataset.cat);
      const fresh = ct.items.some(k => st.unlocked[k] && UI.seenUnlock[k] === false);
      b.textContent = ct.name + (fresh ? ' ●' : '');
    });
    const box = $('tools');
    const key = UI.cat + '|' + cat.items.map(k => (st.unlocked[k] ? 1 : 0) + (k === UI.tool ? 'x' : '') + (cost(k) > st.res ? 'p' : '') + (UI.seenUnlock[k] === false ? 'n' : '')).join('');
    if (!force && box.dataset.key === key) return;
    box.dataset.key = key;
    box.innerHTML = '';
    for (const k of cat.items) {
      const b = document.createElement('button');
      b.className = 'tool';
      const un = !!st.unlocked[k];
      if (!un) b.classList.add('lock');
      if (un && cost(k) > st.res) b.classList.add('poor');
      if (k === UI.tool) b.classList.add('on');
      const def = D.B[k] || D.R[k];
      b.appendChild(toolIcon(k));
      const nm = document.createElement('div'); nm.textContent = un ? def.name : '？？？'; b.appendChild(nm);
      const cs = document.createElement('div'); cs.className = 'cost'; cs.textContent = un ? costLabel(k) : ''; b.appendChild(cs);
      if (un && costLabel(k).length > 9) cs.classList.add('long');   // 「資材 18+1/マス」のような長い費用は、1行に収まるよう少し詰める
      if (!un) { const q = document.createElement('div'); q.className = 'q'; q.textContent = '？'; b.appendChild(q); }
      if (un && UI.seenUnlock[k] === false) { const n = document.createElement('div'); n.className = 'new'; n.textContent = 'NEW'; b.appendChild(n); }
      b.addEventListener('click', () => { if (!un) { toast(LOCK_HINT[unlockKey(k)] || 'まだ思いついていない'); FM.Audio.sfx('fail'); return; } UI.seenUnlock[k] = true; selectTool(UI.tool === k ? null : k); FM.Audio.sfx('click'); });
      b.addEventListener('pointerenter', () => showToolTip(b, k, un));
      b.addEventListener('pointerleave', () => $('tip').classList.add('hidden'));
      box.appendChild(b);
    }
  }
  function cost(k) { return D.B[k] ? D.B[k].cost : (D.R[k].base || 0) + D.R[k].cost * 3; }
  function costLabel(k) { if (D.B[k]) return '資材 ' + D.B[k].cost; const r = D.R[k]; return r.base ? '資材 ' + r.base + '+' + r.cost + '/マス' : '資材 ' + r.cost + '/マス'; }
  function showToolTip(b, k, un) {
    const def = D.B[k] || D.R[k];
    const tip = $('tip');
    let h;
    if (!un) h = '<b>まだ思いついていない建て方</b><br>' + esc(LOCK_HINT[unlockKey(k)] || '');
    else {
      h = '<b>' + esc(def.name) + '</b>　<span class="sm">' + esc(costLabel(k)) + '</span><br>' + esc(def.desc || '');
      if (D.B[k] && D.B[k].com) h += '<br><span class="sm">担い手：' + esc(CN(D.B[k].com)) + '</span>';
      if (isRoad(k)) h += '<br><span class="sm">' + (D.R[k].elder ? 'お年寄りも通れる' : 'お年寄りは使えない') + '</span>';
    }
    tip.innerHTML = h;
    tip.dataset.h = '';
    tip.classList.remove('hidden');
    // 道具箱そのものと、目線の帯（出ているとき）にかぶらないよう、その上に出す
    const r = b.getBoundingClientRect();
    let top = $('toolbar').getBoundingClientRect().top;
    const gb = $('gazeBar');
    if (!gb.classList.contains('hidden') && gb.offsetWidth) top = Math.min(top, gb.getBoundingClientRect().top);
    let left = Math.max(6, Math.min(G.innerWidth - tip.offsetWidth - 6, r.left + r.width / 2 - tip.offsetWidth / 2));
    // 左下のヒントの板（「わかった」ボタン）にもかぶらないように
    const hi = $('hint');
    if (!hi.classList.contains('hidden') && hi.offsetWidth) { const hr = hi.getBoundingClientRect(); if (hr.bottom > top - tip.offsetHeight - 8) left = Math.max(left, hr.right + 8); }
    tip.style.left = left + 'px';
    tip.style.top = Math.max(6, top - tip.offsetHeight - 8) + 'px';
  }
  function selectTool(k) {
    UI.tool = k; UI.mode = null; UI.moving = null; UI.drag = null;
    if (k) { UI.selStruct = null; UI.selMarker = null; if (!UI.gaze) closePanel(); }
    refreshTools(true); refreshOps();
    $('cv').style.cursor = k ? 'crosshair' : 'default';
  }
  function setMode(m) {
    UI.mode = m; UI.tool = null; UI.moving = null; UI.drag = null;
    refreshTools(true); refreshOps();
    $('cv').style.cursor = m === 'del' ? 'not-allowed' : m === 'move' ? 'move' : 'default';
    if (m) toast(m === 'del' ? '撤去：建物や道をクリック（資材は全額もどる）' : '移動：動かしたい建物をクリック');
    FM.Audio.sfx('click');
  }
  function refreshOps() {
    $('opMove').classList.toggle('on', UI.mode === 'move');
    $('opDel').classList.toggle('on', UI.mode === 'del');
    $('opUndo').disabled = !S() || !S().undo.length;
  }

  // ---------------- 入力 ----------------
  function mouseCell(e) {
    const [wx, wy] = Rn.screenToWorld(e.clientX, e.clientY);
    return { wx, wy, cx: Math.floor(wx / CS), cy: Math.floor(wy / CS) };
  }
  const cine = () => document.body.classList.contains('cine');
  function onDown(e) {
    if (!S() || UI.M.state !== 'play' || cine()) return;
    FM.Audio.start();
    const m = mouseCell(e);
    UI.press = { x: e.clientX, y: e.clientY, btn: e.button, m, moved: false, camX: Rn.R.cam.x, camY: Rn.R.cam.y };
    if (e.button === 0 && UI.tool && isRoad(UI.tool)) {
      UI.drag = { kind: UI.tool, x0: m.cx, y0: m.cy, x1: m.cx, y1: m.cy };
    }
    $('cv').setPointerCapture && $('cv').setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    UI.mouse.x = e.clientX; UI.mouse.y = e.clientY;
    if (!S() || UI.M.state !== 'play') return;
    const p = UI.press;
    if (p) {
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) p.moved = true;
      const panBtn = p.btn === 1 || p.btn === 2 || (p.btn === 0 && !UI.drag && p.moved && !(UI.moving));
      if (panBtn && p.moved) {
        const R = Rn.R;
        R.cam.x = p.camX - dx * R.dpr / R.zd; R.cam.y = p.camY - dy * R.dpr / R.zd;
        Rn.clampCam(); UI.glide = null; UI.follow = false; p.panned = true; if (UI.gaze) UI.gaze.free = true; if (viewing()) FM.Viewing.release();
      }
    }
    const m = mouseCell(e);
    UI.mouse.cell = [m.cx, m.cy]; UI.mouse.w = [m.wx, m.wy];
    if (UI.drag) { UI.drag.x1 = m.cx; UI.drag.y1 = m.cy; }
    updateHover(m);
  }
  function onUp(e) {
    const p = UI.press;
    UI.press = null;
    if (!p || !S() || UI.M.state !== 'play') return;
    const m = mouseCell(e);
    if (UI.drag && p.btn === 0) {
      const d = UI.drag; UI.drag = null;
      if (d.x0 === m.cx && d.y0 === m.cy && !p.moved) { toast(d.kind === 'plat' ? '横にドラッグして架けます' : d.kind === 'dig' ? 'ドラッグで掘る範囲を囲みます' : d.kind === 'stairs' ? '斜めにドラッグして架けます' : '縦にドラッグして架けます'); return; }
      tryBuild({ kind: d.kind, x0: d.x0, y0: d.y0, x1: m.cx, y1: m.cy });
      return;
    }
    if (viewing()) { if (!p.panned && p.btn === 0) FM.Viewing.click(m); return; }   // 鑑賞中のクリックは、住民を追いかけるだけ
    if (p.panned) return;
    if (p.btn === 2) { // 右クリック：取り消し
      if (UI.tool || UI.mode || UI.moving) { selectTool(null); setModeQuiet(null); }
      else if (UI.gaze) endGaze();
      else closePanel();
      return;
    }
    if (p.btn !== 0) return;
    click(m, e);
  }
  function setModeQuiet(m) { UI.mode = m; UI.moving = null; refreshOps(); $('cv').style.cursor = 'default'; }
  function onWheel(e) {
    e.preventDefault();
    if (!S() || UI.M.state !== 'play' || cine()) return;
    const lv = Rn.zoomLevels();
    let i = lv.indexOf(Rn.R.zd);
    if (i < 0) i = 1;
    i = U.clamp(i + (e.deltaY < 0 ? 1 : -1), 0, lv.length - 1);
    if (lv[i] !== Rn.R.zd) { Rn.setZoom(lv[i], e.clientX, e.clientY); UI.glide = null; }
  }
  function onKey(e) {
    const k = e.key.toLowerCase();
    if (UI.M.state === 'title' || UI.M.state === 'intro') { FM.Audio.start(); return; }
    if (UI.M.state !== 'play') return;
    if (!$('modal').classList.contains('hidden')) { if (k === 'escape') closeModal(); return; }
    if (cine()) return;
    UI.keys[k] = true;
    if (viewing()) { if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) FM.Viewing.key(k, e); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); doUndo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (k) {
      case ' ': e.preventDefault(); setSpeed(S().speed > 0 ? 0 : (UI.lastSpeed || 1)); break;
      case '1': setSpeed(1); break;
      case '2': setSpeed(2); break;
      case '3': setSpeed(3); break;
      case 'escape':
        if (UI.moving) { UI.moving = null; toast('移動をやめました'); }
        else if (UI.tool || UI.mode) { selectTool(null); setModeQuiet(null); }
        else if (UI.gaze) endGaze();
        else if (UI.lanPinned) { UI.lanPinned = null; renderLanTip(); }
        else closePanel();
        break;
      case 'c': FM.Viewing.set(true); break;
      case 't': toggleTrail(); break;
      case 'b': openBook(); break;
      case 'p': openPeople(); break;
      case 'h': openHelp(); break;
      case 'm': FM.Audio.setMute(!FM.Audio.A.muted); toast(FM.Audio.A.muted ? '音を消しました（M）' : '音を出します（M）'); break;
      case 'i': UI.wishOn = !UI.wishOn; saveSettings(); toast(UI.wishOn ? '住民の願いを頭の上に出します（I）' : '願いのアイコンをしまいました（I でもどす）'); break;
      case 'x': setMode(UI.mode === 'del' ? null : 'del'); break;
      case 'v': setMode(UI.mode === 'move' ? null : 'move'); break;
      case 'z': doUndo(); break;
      case 'f': if (UI.sel) { UI.follow = !UI.follow; toast(UI.follow ? '追いかけます（F）' : '追いかけるのをやめました'); } break;
      case 'g': if (UI.sel) { if (UI.gaze) endGaze(); else startGaze(Sim.agentById(S(), UI.sel)); } break;
      case '+': case ';': case '=': zoomStep(1); break;
      case '-': zoomStep(-1); break;
    }
  }
  function zoomStep(d) {
    const lv = Rn.zoomLevels();
    let i = lv.indexOf(Rn.R.zd); if (i < 0) i = 1;
    i = U.clamp(i + d, 0, lv.length - 1);
    Rn.setZoom(lv[i]);
  }
  function setSpeed(i) {
    const st = S();
    if (!st) return;
    if (i > 0) { UI.lastSpeed = i; UI.pauseNoted = false; }
    st.speed = SPEEDS[i];
    st.speedIdx = i;
    document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', +b.dataset.sp === i));
  }

  function updateHover(m) {
    const st = S();
    UI.hover = null; UI.hoverStruct = null; UI.hoverMarker = null;
    if (!UI.mouse.in) return;
    if (UI.tool) return;
    if (UI.mode === 'del' || UI.mode === 'move') {
      const s = Rn.pickStruct(st, m.wx, m.wy);
      if (s && (UI.mode === 'del' || s.kind === 'building')) UI.hoverStruct = s.id;
      return;
    }
    UI.hoverWish = null;
    const wids = Rn.pickWish(UI.mouse.x, UI.mouse.y);
    if (wids) { UI.hoverWish = wids; UI.hover = nextWish(wids); return; }
    const a = Rn.pickAgent(st, m.wx, m.wy);
    if (a) { UI.hover = a.id; return; }
    const mk = Rn.pickMarker(st, m.wx, m.wy);
    if (mk) { UI.hoverMarker = mk.id; return; }
    const s = Rn.pickStruct(st, m.wx, m.wy);
    if (s) UI.hoverStruct = s.id;
  }

  // 願いのアイコンが重なっているときは、まず絵が見えている人、そのあとはクリックするたびに次の人へ
  function nextWish(ids) { const k = ids.indexOf(UI.sel); if (k < 0) return ids.rep || ids[0]; return ids[(k + 1) % ids.length]; }
  function click(m, e) {
    const st = S();
    // 移動の途中：置く
    if (UI.moving) {
      const g = UI.ghost;
      if (g && g.chk && g.chk.ok) {
        const r = Sim.moveBuilding(st, UI.moving.id, g.x, g.y);
        if (r.ok) { FM.Audio.sfx('build'); changed(D.B[UI.moving.type].name + 'を動かしました。'); UI.moving = null; setModeQuiet(null); refreshOps(); }
        else { FM.Audio.sfx('fail'); toast(r.reason); }
      } else { FM.Audio.sfx('fail'); toast(g && g.chk ? g.chk.reason : 'そこには置けません'); }
      return;
    }
    if (UI.tool && !isRoad(UI.tool)) {
      const g = UI.ghost;
      if (!g) return;
      tryBuild({ kind: 'building', type: UI.tool, x: g.x, y: g.y });
      return;
    }
    if (UI.mode === 'del') {
      const s = Rn.pickStruct(st, m.wx, m.wy);
      if (!s) return;
      const r = Sim.demolish(st, s.id);
      if (r.ok) { FM.Audio.sfx('demolish'); changed(Story.structName(s) + 'を撤去しました（資材 +' + r.refund + '）。'); if (UI.selStruct === s.id) closePanel(); }
      else { FM.Audio.sfx('fail'); toast(r.reason); }
      refreshOps();
      return;
    }
    if (UI.mode === 'move') {
      const s = Rn.pickStruct(st, m.wx, m.wy);
      if (!s || s.kind !== 'building') { toast('動かせるのは建物です（道は撤去して架けなおせます）'); return; }
      if (s.nature) { FM.Audio.sfx('fail'); toast('昔からある家は動かせません'); return; }
      UI.moving = { id: s.id, type: s.type };
      toast(D.B[s.type].name + 'を持ち上げました。置きたい場所をクリック（Esc でやめる）');
      return;
    }
    // ふつうのクリック：願いのアイコン → 住民 → 札 → 建物
    const wids = Rn.pickWish(e.clientX, e.clientY);
    if (wids) { const wa = Sim.agentById(st, nextWish(wids)); if (wa) { selectAgent(wa, { group: wids.length > 1 ? wids.slice() : null }); return; } }
    const a = Rn.pickAgent(st, m.wx, m.wy);
    if (a) { selectAgent(a); return; }
    const mk = Rn.pickMarker(st, m.wx, m.wy);
    if (mk) { selectMarker(mk); return; }
    const s = Rn.pickStruct(st, m.wx, m.wy);
    if (s) { selectStruct(s); return; }
    if (UI.gaze) endGaze();
    closePanel();
  }

  // ---------------- 建てる ----------------
  function snapBuilding(type, cx, cy) {
    const st = S();
    const def = D.B[type];
    const x = cx - (def.w >> 1);
    const base = cy - def.h + 1;
    let first = null;
    for (const dy of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const chk = Wd.checkBuilding(st.w, type, x, base + dy);
      if (!first && dy === 0) first = { x, y: base, chk };
      if (chk.ok) return { x, y: base + dy, chk };
    }
    return first;
  }
  function computeGhost() {
    const st = S();
    UI.ghost = null;
    if (!UI.mouse.cell || !UI.mouse.in) { if (!UI.drag) return; }
    const [cx, cy] = UI.mouse.cell || [0, 0];
    if (UI.moving) {
      const s = st.w.structs.get(UI.moving.id);
      if (!s) { UI.moving = null; return; }
      // 自分自身を一度外して確かめる
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) st.w.bOcc[y * W + x] = -1;
      const g = snapBuilding(s.type, cx, cy);
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) st.w.bOcc[y * W + x] = s.id;
      UI.ghost = Object.assign({ kind: 'building', type: s.type, com: s.com, style: s.style, moveId: s.id }, g);
      return;
    }
    if (!UI.tool) return;
    if (isRoad(UI.tool)) {
      if (UI.drag) {
        const d = UI.drag;
        const chk = Wd.checkConnector(st.w, d.kind, d.x0, d.y0, d.x1, d.y1);
        UI.ghost = { kind: d.kind, chk, afford: chk.cost <= st.res };
      }
      return;
    }
    const g = snapBuilding(UI.tool, cx, cy);
    if (!g) return;
    UI.ghost = Object.assign({ kind: 'building', type: UI.tool }, g, { afford: D.B[UI.tool].cost <= st.res });
    if (UI.tool === 'rack' || UI.tool === 'wax' || UI.tool === 'house') {
      const def = D.B[UI.tool];
      UI.ghost.warmHere = st.w.plumes.some(p => p.cells.some(([x, y]) => x >= g.x && x < g.x + def.w && y >= g.y && y < g.y + def.h));
    }
  }
  function tryBuild(spec) {
    const st = S();
    const r = Sim.build(st, spec);
    if (!r.ok) { FM.Audio.sfx('fail'); toast(r.reason); return false; }
    refreshOps();
    const s = st.w.structs.get(r.id);
    if (s && s.kind !== 'building') routeNote(st, s);
    const house = s && s.kind === 'building' && s.type === 'house' && s.com;
    if (!pauseNote(house ? '家を建てました。' : '建設しました。') && house) toast('家を建てました。' + CN(s.com) + 'の人が住むかもしれません');
    return true;
  }
  // 一時停止中に町を変えたら、願いや灯は時間を進めると確かめられることを、その一時停止のあいだに一度だけ伝える
  function pauseNote(head) {
    const st = S();
    if (!st || st.speed > 0 || UI.pauseNoted) return false;
    UI.pauseNoted = true;
    toast(head + '\n' + PAUSE_NOTE, 6);
    return true;
  }
  function changed(text) { if (!pauseNote(text)) toast(text); }
  // 建てた道で、いつもの道のりが縮まりそうか
  function routeNote(st, s) {
    const day = Sim.dayOf(st);
    const trips = st.trips.slice(-240).filter(t => t.climb >= 3 && day - t.day <= 2);
    const seen = new Set();
    let best = null;
    for (let k = trips.length - 1; k >= 0 && seen.size < 14; k--) {
      const t = trips[k];
      const key = t.from + '>' + t.to + '|' + t.who;
      if (seen.has(key)) continue;
      seen.add(key);
      const a = Sim.agentById(st, t.who);
      if (!a) continue;
      const r = Wd.findPath(st.w, t.from, t.to, a.prof);
      if (!r) continue;
      const gain = t.cost - r.cost;
      const climbs = r.moves.reduce((n, m) => n + (Wd.CLIMBISH[m] ? 1 : 0), 0);
      if (gain > 4 && r.cost < t.cost * 0.85 && (!best || gain > best.gain)) best = { t, a, now: r.cost, gain, climbs };
    }
    if (best) {
      const p = best.t.purpose || '';
      Story.note(st, '見立て：' + best.a.name + 'の「' + p + '」の道のりが、約' + Math.round(best.t.cost) + '秒 → 約' + Math.round(best.now) + '秒になりそう' + (best.climbs === 0 ? '（よじ登りなし）' : '') + '。', 'route', Story.structCell(s));
    }
  }
  function doUndo() {
    const st = S();
    if (!st) return;
    const r = Sim.undo(st);
    if (r.ok) { FM.Audio.sfx('undo'); changed('もとに戻しました（' + (r.undone || '') + '）。'); }
    else { FM.Audio.sfx('fail'); toast(r.reason || 'もとに戻せませんでした'); }
    refreshOps();
  }

  // ---------------- 選ぶ ----------------
  // o.group：願いが重なった所から選んだときの仲間（右の板で切りかえる）。o.keepGroup：切りかえで選んだとき
  function selectAgent(a, o) {
    UI.group = o && o.group ? o.group : (o && o.keepGroup ? UI.group : null);
    UI.sel = a.id; UI.selStruct = null; UI.selMarker = null;
    startGaze(a);
    renderPanel(true);
    FM.Audio.sfx('click');
  }
  function startGaze(a) {
    if (!a) return;
    const st = S();
    const d = Story.dreamFor(st, a);
    UI.gaze = { agent: a.id, dream: d, t0: Rn.R.t };
    UI.gazeCount++;
    FM.Audio.sfx('chalk');
    st.flags.gazed = (st.flags.gazed || 0) + 1;
    // 本人と想像の両方が見えるように（必要なら少し引く）。パネルの大きさが決まってから
    renderPanel(true);
    frameGaze(a, d);
    UI.follow = false;
    if (st.hint && st.hint.id === 'piko' && a.id === 'piko') { st.hint = null; Story.setHint(st, 'build'); }
    else if (st.hint && st.hint.id === 'piko') { /* そのまま */ }
    renderPanel(true);
  }
  function dreamPoints(d) {
    const pts = [];
    const add = (x, y) => { if (typeof x === 'number' && typeof y === 'number') pts.push([x, y]); };
    if (d.focus) add(d.focus[0], d.focus[1]);
    for (const p of d.sketch || []) {
      if (p.from) add(p.from[0], p.from[1]);
      if (p.to) add(p.to[0], p.to[1]);
      if (p.at) add(p.at[0], p.at[1]);
      if (p.t === 'ladder' || p.t === 'lift') { add(p.x, p.y0); add(p.x, p.y1); }
      if (p.t === 'bridge' || p.t === 'stalls') { add(p.x0, p.y); add(p.x1, p.y); }
      if (p.t === 'dig') { add(p.x0, p.y0); add(p.x1, p.y1); }
      if (p.site && D.B[p.b]) { add(p.site.x, p.site.y - 2); add(p.site.x + D.B[p.b].w, p.site.y + D.B[p.b].h); }
    }
    return pts;
  }
  function frameGaze(a, d) {
    const R = Rn.R;
    let x0 = a.x - 24, x1 = a.x + 24, y0 = a.y - 48, y1 = a.y + 8;
    if (d) for (const [cx, cy] of dreamPoints(d)) { x0 = Math.min(x0, cx * CS - 8); x1 = Math.max(x1, cx * CS + 24); y0 = Math.min(y0, cy * CS - 24); y1 = Math.max(y1, cy * CS + 24); }
    // 画面のうち、パネル・道具箱・案内にかくれない部分
    const { L, Rt, T0, B0 } = freeArea();
    const uw = Math.max(320, G.innerWidth - L - Rt), uh = Math.max(240, G.innerHeight - T0 - B0);
    const lv = Rn.zoomLevels();
    let z = R.zd;
    UI.gazeZoom = { before: UI.gazeZoom ? UI.gazeZoom.before : R.zd, set: UI.gazeZoom ? UI.gazeZoom.set : null };
    const zMin = Math.max(lv[0], 1);   // いちばん引いた全景までは下げない（だれの想像か分からなくなるため）
    while (z > zMin && ((x1 - x0) * z / R.dpr > uw || (y1 - y0) * z / R.dpr > uh)) z = lv[Math.max(0, lv.indexOf(z) - 1)];
    if (z !== R.zd) { Rn.setZoom(z); UI.gazeZoom.set = z; }
    // 見えている部分のまん中に来るように
    const ucx = (L + G.innerWidth - Rt) / 2, ucy = (T0 + G.innerHeight - B0) / 2;
    let cx = (x0 + x1) / 2 + (G.innerWidth / 2 - ucx) * R.dpr / R.zd, cy = (y0 + y1) / 2 + (G.innerHeight / 2 - ucy) * R.dpr / R.zd;
    // 想像が大きすぎて入りきらないときは、本人が見える所にずらす
    const k = R.dpr / R.zd, mg = 60;
    const ax = (a.x - cx) / k + G.innerWidth / 2, ay = (a.y - 12 - cy) / k + G.innerHeight / 2;
    if (ax < L + mg) cx -= (L + mg - ax) * k; else if (ax > G.innerWidth - Rt - mg) cx += (ax - (G.innerWidth - Rt - mg)) * k;
    if (ay < T0 + mg) cy -= (T0 + mg - ay) * k; else if (ay > G.innerHeight - B0 - mg) cy += (ay - (G.innerHeight - B0 - mg)) * k;
    UI.glide = { x: cx, y: cy };
  }
  // 画面のうち、板（知らせ・パネル・道具箱など）にかくれない部分の余白（CSS px）
  function freeArea() {
    const vis = (id) => { const el = $(id); if (!el || el.classList.contains('hidden') || !el.offsetWidth) return null; return el.getBoundingClientRect(); };
    let L = 20, Rt = 20, T0 = 20, B0 = 20;
    const tl = vis('topL'); if (tl) T0 = Math.max(T0, tl.bottom + 10);
    const fe = vis('feed'); if (fe && $('feed').children.length) L = Math.max(L, fe.right + 10);
    const hi = vis('hint'); if (hi) L = Math.max(L, hi.right + 10);
    const pa = vis('panel'); if (pa) Rt = Math.max(Rt, G.innerWidth - pa.left + 10);
    const tb = vis('toolbar'); if (tb) B0 = Math.max(B0, G.innerHeight - tb.top + 10);
    return { L, Rt, T0, B0 };
  }
  function endGaze() {
    UI.gaze = null;
    const gz = UI.gazeZoom;
    if (gz && gz.set && Rn.R.zd === gz.set && gz.before !== gz.set) Rn.setZoom(gz.before);
    UI.gazeZoom = null;
    renderPanel(true);
  }
  function selectStruct(s) {
    if (UI.gaze) endGaze();
    UI.selStruct = s.id; UI.sel = null; UI.selMarker = null;
    renderPanel(true);
    FM.Audio.sfx('click');
  }
  function selectMarker(m) {
    if (UI.gaze) endGaze();
    UI.selMarker = m.id; UI.sel = null; UI.selStruct = null;
    renderPanel(true);
    FM.Audio.sfx('trail');
  }
  function closePanel() { UI.sel = null; UI.selStruct = null; UI.selMarker = null; UI.group = null; if (UI.gaze) endGaze(); UI.follow = false; $('panel').classList.add('hidden'); positionLanTip(); }

  // ---------------- パネル ----------------
  function renderPanel(force) {
    const st = S();
    const p = $('panel');
    if (!st) return;
    let html = '';
    if (UI.sel) {
      const a = Sim.agentById(st, UI.sel);
      if (!a) { closePanel(); return; }
      html = agentPanel(st, a);
    } else if (UI.selStruct) {
      const s = st.w.structs.get(UI.selStruct);
      if (!s) { closePanel(); return; }
      html = structPanel(st, s);
    } else if (UI.selMarker) {
      const m = st.markers.find(x => x.id === UI.selMarker);
      if (!m) { closePanel(); return; }
      html = markerPanel(st, m);
    } else { p.classList.add('hidden'); return; }
    if (p.dataset.html !== html || force) {
      p.innerHTML = html;
      p.dataset.html = html;
      const pc = p.querySelector('canvas.por');
      if (pc && UI.sel) { const a = Sim.agentById(st, UI.sel); const g = pc.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(Pp.portrait(a, faceOf(st, a)), 0, 0); }
    }
    p.classList.remove('hidden');
    positionLanTip();
  }
  // 願いが重なった所から選んだ仲間（いなくなった人は除く）
  function groupOf(st, a) {
    if (!UI.group || !UI.group.includes(a.id)) return null;
    const g = UI.group.filter(id => Sim.agentById(st, id));
    return g.length > 1 ? g : null;
  }
  function agentPanel(st, a) {
    const home = st.w.structs.get(a.home);
    const job = a.job ? st.w.structs.get(a.job) : null;
    const act = a.hidden && a.act && a.act.type === 'home' ? '家で眠っている' : a.hidden && a.act && a.act.anim === 'boat' ? '舟で沖に出ている' : a.act ? (a.act.phase === 'go' ? (a.act.purpose || a.act.label || '') + '（移動中）' : a.act.label || '') : 'ひと休み';
    const fr = [];
    for (const id in a.acq) {
      const b = Sim.agentById(st, id);
      if (!b) continue;
      fr.push({ b, n: a.acq[id] });
    }
    fr.sort((x, y) => y.n - x.n);
    const frH = fr.slice(0, 8).map(o => '<span class="friend" style="border-left:3px solid ' + D.COMS[o.b.com].color + '">' + esc(o.b.name) + (o.n >= 3 ? ' ♥' : '') + '</span>').join('') || '<span class="sub2">まだほかの一族の知り合いはいない</span>';
    const d = UI.gaze && UI.gaze.agent === a.id ? UI.gaze.dream : (a.dream && !a.dream.done ? a.dream : null);
    const board = d ? wishBoard(st, a, d) : '';
    const doneN = a.dreamsDone.filter(k => k !== 'muse').length;
    // 同じ所に集まった願いを、ここから順に見られる（カメラが動いても探しなおさなくてよい）
    const grp = groupOf(st, a);
    let nav = '';
    if (grp) {
      const k = grp.indexOf(a.id), nx = Sim.agentById(st, grp[(k + 1) % grp.length]);
      nav = '<div class="grp"><span class="gl">ここに集まった願い</span><button data-act="gprev" title="前の人">◀</button><b>' + (k + 1) + ' / ' + grp.length + '</b><button data-act="gnext" title="次の人">▶</button>' +
        (nx ? '<span class="gn">次：' + esc(nx.name) + '</span>' : '') + '</div>';
    }
    return '<button class="x" data-act="close">×</button>' +
      '<h3><canvas class="por" width="72" height="72"></canvas><span>' + esc(a.name) + '<br><span class="sub2">' + esc(CN(a.com)) + '・' + AGE[a.age] + (a.traits.length ? '・' + esc(a.traits.join('・')) : '') + '</span></span></h3>' + nav +
      '<div class="row"><span class="lab">気分</span><span class="mood"><i style="width:' + Math.round(a.mood) + '%"></i></span></div>' +
      '<div class="row"><span class="lab">いま</span>' + esc(act) + '</div>' +
      board +
      '<div class="row"><span class="lab">家</span>' + (home ? esc(home.nature ? '昔からの家' : '新しい家') : '家がない') + (job ? '　<span class="lab">仕事</span>' + esc(D.B[job.type].name) : '') + '</div>' +
      '<div class="row"><span class="lab">記録</span>よじ登り ' + a.stats.climb + '回・出会い ' + a.stats.meets + '人' + (doneN ? '・叶った願い ' + doneN : '') + '</div>' +
      '<div class="row"><span class="lab">知り合い</span>' + frH + '</div>' +
      '<div class="btns"><button data-act="gaze">' + (UI.gaze ? '目線をとじる（G）' : '目線をのぞく（G）') + '</button><button data-act="follow" class="' + (UI.follow ? 'on' : '') + '">追いかける（F）</button></div>';
  }
  // 願いの板：住民のことば ＋【願い】（叶う条件）＋【お礼】
  function wishBoard(st, a, d) {
    if (d.muse) return '<div class="board muse"><div class="bh">ひとりごと（お願いではありません）</div>' + esc(d.text) + '</div>';
    const g = Story.dreamGoal(st, a, d);
    let h = '<div class="board"><div class="bh">' + (d.done ? '叶った願い' : '願いごと' + (UI.gaze ? '' : '（クリックで目線をのぞく）')) + '</div>' + esc(d.text) + (d.done ? '<br>――かたちになった！' : '');
    if (g && !d.done) {
      h += '<div class="goal"><div><span class="gk">【願い】</span>' + esc(g.goal) + '</div>' + (g.note ? '<div class="gnote">' + esc(g.note) + '</div>' : '') +
        '<div class="gr"><span class="gk">【お礼】</span><span class="v">' + esc(g.reward) + '</span></div></div>';
    }
    h += '</div>';
    const bk = !d.done && UI.gaze && UI.gaze.agent === a.id ? Rn.sketchCheck(st, d) : null;
    if (bk && (bk.n || bk.bld.length)) {
      const WHY = { rock: '岩', basalt: '玄武岩', bld: '建物', water: '水', way: 'ほかの道' };
      const hit = bk.whys.filter(w => WHY[w]).map(w => WHY[w]).join('や');
      let t = 'チョークの絵は、' + esc(a.name) + 'が思い描いた形です。';
      if (bk.n) t += '点線のところは、いまのままでは' + (hit ? hit + 'にぶつかって' : '足場につながらず、') + '建てられません。' + (bk.whys.includes('rock') && st.unlocked.dig ? '岩を掘ってトンネルにしたり、' : '') + 'よけて別の所に架けたり、ほかの道具を使ったりしてもかまいません。';
      if (bk.bld.length) t += 'チョークの建物の場所には、いまは建てられません。ほかの場所でもかまいません。';
      h += '<div class="sub2 blk">' + t + '</div>';
    } else if (!d.done && UI.gaze && UI.gaze.agent === a.id && (d.sketch || []).some(p => p.t === 'path')) {
      h += '<div class="sub2" style="margin-top:4px">' + (d.key.indexOf('long_') === 0 ? 'チョークの矢印は、いまの売り場をさしています。道をつないでも、近くに店を建ててもかまいません。' : 'チョークの矢印は、' + esc(a.name) + 'が行ってみたい先です。どんな道でつなぐかは、おまかせします。') + '</div>';
    } else if (UI.gazeCount <= 3 && !d.done) h += '<div class="sub2" style="margin-top:4px">チョークの絵は、この人の想像のひとつです。【願い】がかなえば、別のかたちでもかまいません。</div>';
    return h;
  }
  // 仕事場に働き手がいない理由（働ける人が、いまどうしているか）
  function workerLack(st, s) {
    const y = Sim.whyNoWorker(st, s), who = y.com ? CN(y.com) + 'の大人' : '大人';
    if (y.soon) return 'まもなく働きに来る。';
    let t = y.com ? '働けるのは' + who + 'だけ。' : '';
    if (!y.adults) return t + 'いまの町には、まだいない。';
    if (y.cut.length) t += y.cut.slice(0, 3).map(a => a.name).join('と') + (y.cut.length > 3 ? 'など' + y.cut.length + '人' : '') + 'は、家からここへ通えない（道がつながっていないか、遠すぎる）。';
    if (y.busy.length) t += y.busy.slice(0, 3).map(o => o.a.name + 'は' + D.B[o.at.type].name).join('、') + 'で働いている' + (y.busy.length > 3 ? '（ほか' + (y.busy.length - 3) + '人も仕事がある）' : '') + '。';
    return t + (y.cut.length ? '' : '空き家があると新しい人が引っ越してきて、働き手も増える。');
  }
  function structPanel(st, s) {
    const btn = (s.nature ? '' : (s.kind === 'building' ? '<button data-act="move">移動</button>' : '') + '<button data-act="del">撤去（資材 +' + (s.cost || 0) + '）</button>');
    if (s.kind !== 'building') {
      const nm = Story.structName(s);
      return '<button class="x" data-act="close">×</button><h3>' + esc(nm) + '</h3>' +
        (s.nature ? '<div class="row">昔から崖町にある道。</div>' : '') +
        (s.kind === 'dig' ? '<div class="row">火使いに教わって掘ったトンネル。</div>' : '') +
        (!s.nature && s.kind !== 'dig' ? '<div class="row"><span class="lab">使われた</span>今日 ' + (s.usesToday || 0) + '回・これまで ' + (s.uses || 0) + '回</div>' + (s.firstUser ? '<div class="row"><span class="lab">はじめて</span>' + esc(s.firstUser) + '</div>' : '<div class="row sub2">まだだれも使っていない</div>') : '') +
        (s.kind === 'ladder' ? '<div class="row sub2">はしごは、お年寄りには使えない。</div>' : '') +
        '<div class="btns">' + btn + '</div>';
    }
    const def = D.B[s.type];
    const lines = [];
    if (s.type === 'house') {
      const names = s.residents.map(id => Sim.agentById(st, id)).filter(Boolean).map(a => esc(a.name));
      lines.push('<span class="lab">住む人</span>' + (names.length ? names.join('、') : (s.com ? 'まだだれも（' + esc(CN(s.com)) + 'の人が来るかも）' : 'どの一族も通ってこられない')));
    }
    if (def.workers) {
      const names = s.workers.map(id => Sim.agentById(st, id)).filter(Boolean).map(a => esc(a.name));
      lines.push('<span class="lab">働き手</span>' + (names.length ? names.join('、') : '<b style="color:#a8321f">いない</b><div class="sub2">' + esc(workerLack(st, s)) + '</div>'));
    }
    if (def.sells) lines.push('<span class="lab">品</span>' + def.sells.map(g => esc(D.GOODS[g].name)).join('・') + '（在庫 ' + (s.goods || 0) + '）');
    if (def.special) lines.push('<span class="lab">商い</span>ほかの一族に売れた数：' + (s.sales || 0) + (st.lantern[def.special] && !st.lantern[def.special].goods ? '（2つで「品」の灯）' : ''));
    if (s.cycles) lines.push('<span class="lab">仕事</span>' + s.cycles + '回');
    lines.push('<span class="lab">訪れた</span>今日 ' + (s.visitsToday || 0) + '・これまで ' + (s.visits || 0));
    if (st.w.warm.has(s.id)) lines.push('<span style="color:#ffb070">♨ 下から煙と熱が届いている</span>');
    if (def.fire) lines.push('<span class="sub2">煙と熱が真上へ昇る（オレンジの点線）</span>');
    if (s.type === 'bench' && s.view) lines.push('<span style="color:#a8e0ff">海の見える眺めのベンチ</span>');
    if (s.type === 'market' && s.grill) lines.push('<span style="color:#ffb070">となりの火で、炭火焼き！</span>');
    if (s.type === 'mill') lines.push('<span class="lab">風</span>' + Math.round(Wd.windAt(st.w, s.x + 1, s.y) * 100) + '%');
    return '<button class="x" data-act="close">×</button><h3>' + esc(def.name) + (s.com ? ' <span class="sub2">（' + esc(CN(s.com)) + '）</span>' : '') + '</h3>' +
      '<div class="row sub2">' + esc(def.desc) + '</div>' + lines.map(l => '<div class="row">' + l + '</div>').join('') +
      (s.nature ? '<div class="row sub2">昔からある建物。</div>' : '') + '<div class="btns">' + btn + '</div>';
  }
  function markerPanel(st, m) {
    const ps = (m.purposes || []).map(p => '<li><span style="color:' + D.COMS[p.com].color + '">■</span> ' + esc(CN(p.com)) + '：「' + esc(p.p) + '」</li>').join('');
    const today = Sim.dayOf(st);
    const state = m.done ? 'だれも登らなくなり、ふみあとは消えかけている。' : (m.today >= 2 || today === m.day ? '今日もだれかがよじ登っている。' : '');
    return '<button class="x" data-act="close">×</button><h3>ふみあとの札</h3>' +
      '<div class="row">' + m.day + '日目の朝に立った札。きのう、およそ' + (m.count || '?') + '回よじ登られた。</div>' +
      (ps ? '<div class="row"><span class="lab">だれが・なぜ</span><ul>' + ps + '</ul></div>' : '') +
      '<div class="row sub2">' + esc(state) + '</div>' +
      '<div class="row sub2">住民をクリックすると、その人の目線（想像）をのぞけます。</div>';
  }
  function onPanelClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.act;
    const st = S();
    if (act === 'close') { if (UI.gaze) endGaze(); closePanel(); }
    else if (act === 'gnext' || act === 'gprev') {
      const a0 = Sim.agentById(st, UI.sel), grp = a0 ? groupOf(st, a0) : null;
      if (grp) { const k = grp.indexOf(a0.id), nb = Sim.agentById(st, grp[(k + (act === 'gnext' ? 1 : grp.length - 1)) % grp.length]); if (nb) selectAgent(nb, { keepGroup: true }); }
      return;
    }
    else if (act === 'gaze') { if (UI.gaze) endGaze(); else startGaze(Sim.agentById(st, UI.sel)); }
    else if (act === 'follow') { UI.follow = !UI.follow; renderPanel(true); }
    else if (act === 'move') { const s = st.w.structs.get(UI.selStruct); if (s) { UI.mode = 'move'; UI.moving = { id: s.id, type: s.type }; UI.tool = null; refreshOps(); toast('置きたい場所をクリック（Esc でやめる）'); } }
    else if (act === 'del') {
      const s = st.w.structs.get(UI.selStruct);
      if (!s) return;
      const r = Sim.demolish(st, s.id);
      if (r.ok) { FM.Audio.sfx('demolish'); changed(Story.structName(s) + 'を撤去しました（資材 +' + r.refund + '）。もとに戻すこともできます。'); closePanel(); }
      else { FM.Audio.sfx('fail'); toast(r.reason); }
      refreshOps();
    }
    FM.Audio.sfx('click');
  }

  // ---------------- 毎フレーム ----------------
  function update(dt) {
    const st = S();
    if (!st) return;
    const R = Rn.R;
    // キーでの移動
    const sp = 700 * dt / R.zd * R.dpr;
    let mx = 0, my = 0;
    if (UI.keys['a'] || UI.keys['arrowleft']) mx -= 1;
    if (UI.keys['d'] || UI.keys['arrowright']) mx += 1;
    if (UI.keys['w'] || UI.keys['arrowup']) my -= 1;
    if (UI.keys['s'] || UI.keys['arrowdown']) my += 1;
    if (mx || my) { R.cam.x += mx * sp * 1.4; R.cam.y += my * sp * 1.4; Rn.clampCam(); UI.glide = null; UI.follow = false; if (UI.gaze) UI.gaze.free = true; if (viewing()) FM.Viewing.release(); }
    if (viewing()) FM.Viewing.update(dt);
    // 目線のあいだ、本人がパネルや道具箱のうしろへ歩いて行ったら、そっと追う
    // （道具を持っているあいだは追わない。絵をなぞって引いている途中に画面が動くと、終わりの位置がずれるため）
    if (UI.gaze && !UI.gaze.free && !UI.glide && !UI.tool && !UI.press) {
      const a = Sim.agentById(st, UI.gaze.agent);
      if (a && !a.hidden) {
        const [sx, sy] = Rn.worldToScreen(a.x, a.y - 12);
        const fa = freeArea();
        const m = 40, L = fa.L + m, Rt = G.innerWidth - fa.Rt - m, T0 = fa.T0 + m, B0 = G.innerHeight - fa.B0 - m;
        let dx = 0, dy = 0;
        if (sx < L) dx = sx - L; else if (sx > Rt) dx = sx - Rt;
        if (sy < T0) dy = sy - T0; else if (sy > B0) dy = sy - B0;
        if (dx || dy) {
          const cx = R.cam.x + R.vw / R.zd / 2, cy = R.cam.y + R.vh / R.zd / 2;
          const k = R.dpr / R.zd;
          UI.glide = { x: cx + (dx + Math.sign(dx) * 60) * k, y: cy + (dy + Math.sign(dy) * 40) * k };
        }
      }
    }
    // 追いかける・すべる
    if (UI.follow && UI.sel) { const a = Sim.agentById(st, UI.sel); if (a && !a.hidden) UI.glide = { x: a.x, y: a.y - 20 }; }
    if (UI.glide && !(UI.tool && UI.press)) {
      const cx = R.cam.x + R.vw / R.zd / 2, cy = R.cam.y + R.vh / R.zd / 2;
      const k = Math.min(1, dt * 4.5);
      const nx = cx + (UI.glide.x - cx) * k, ny = cy + (UI.glide.y - cy) * k;
      Rn.centerOn(nx, ny);
      if (Math.abs(UI.glide.x - nx) < 1 && Math.abs(UI.glide.y - ny) < 1 && !UI.follow) UI.glide = null;
    }
    if (UI.mouse.cell && UI.mouse.in) { const m = { wx: UI.mouse.w[0], wy: UI.mouse.w[1], cx: UI.mouse.cell[0], cy: UI.mouse.cell[1] }; if (!UI.press) updateHover(m); }
    if (viewing()) { UI.ghost = null; $('cv').style.cursor = UI.hover ? 'pointer' : 'default'; } else { computeGhost(); updateTip(); }
    consumeFeed(st);
    UI.panelT += dt;
    if (UI.panelT > 0.3) { UI.panelT = 0; if (UI.sel || UI.selStruct || UI.selMarker) renderPanel(false); }
    UI.hudT += dt;
    if (UI.hudT > 0.25 && !viewing()) { UI.hudT = 0; updateHUD(st); }
    if (UI.bannerT > 0 && !viewing()) { UI.bannerT -= dt; if (UI.bannerT <= 0) hideBanner(); }
    if (!UI.curBanner && UI.banners.length && !document.body.classList.contains('cine') && !viewing()) showBanner(UI.banners.shift());
    if (UI.toastT > 0) { UI.toastT -= dt; if (UI.toastT <= 0) $('toast').classList.add('hidden'); }
    // 資材の増え方の一行。大きな知らせ（バナー）が出ている間は、そちらに「資材 +n」が出るので重ねない
    if (UI.resGainT > 0) UI.resGainT -= dt;
    $('resGain').classList.toggle('on', UI.resGainT > 0 && !UI.curBanner);
    updateHint(st);
    // 目線モード中の案内
    const gb = $('gazeBar');
    document.body.classList.toggle('gazing', !!UI.gaze);
    if (UI.gaze) {
      const a = Sim.agentById(st, UI.gaze.agent);
      // Esc は「いちばん新しい操作」から順に取り消す（移動 → 道具 → 目線）。その順番どおりに案内する
      let body, keys;
      if (UI.moving) { body = '置きたい場所をクリック'; keys = 'Esc：移動をキャンセル ／ G：目線をとじる'; }
      else if (UI.mode === 'move') { body = '動かしたい建物をクリック'; keys = 'Esc：移動をやめる ／ G：目線をとじる'; }
      else if (UI.mode === 'del') { body = '撤去したいものをクリック'; keys = 'Esc：撤去をやめる ／ G：目線をとじる'; }
      else if (UI.tool) { body = '白いチョークは想像の絵。緑の下書きが、実際に建てられる形です'; keys = 'Esc：道具の選択を解除 ／ G：目線をとじる'; }
      else { body = (st.speed > 0 ? '時間はゆっくり流れます。' : '時間はとまっています。') + '道具を選べば、絵を見ながら建てられます'; keys = 'Esc または G：目線をとじる'; }
      const gh = esc((a ? a.name : '') + 'の目線 ― ' + body) + '<span class="keys">' + esc(keys) + '</span>';
      if (gb.dataset.h !== gh) { gb.innerHTML = gh; gb.dataset.h = gh; }
      gb.classList.remove('hidden');
      const pa = $('panel');
      const pr = pa && !pa.classList.contains('hidden') && pa.offsetWidth ? pa.getBoundingClientRect() : null;
      if (pr) { gb.style.left = (pr.left / 2) + 'px'; gb.style.maxWidth = (pr.left - 30) + 'px'; } else { gb.style.left = ''; gb.style.maxWidth = ''; }
      if (UI.gaze.dream && UI.gaze.dream.done && !UI.gaze.doneShown) { UI.gaze.doneShown = true; renderPanel(true); }
    } else gb.classList.add('hidden');
  }
  function afterFrame() {
    // 思い出帳の絵（その場所を小さく描いて残す。1フレームに1枚）
    const st = S();
    if (!st || !UI.pendingThumb.length) return;
    const job = UI.pendingThumb.shift();
    const e = job.entry;
    if (!e || e.thumb || job.cell < 0) return;
    const url = Rn.snapshot(st, job.cell, 208, 130);
    if (url) e.thumb = url;
  }
  function updateTip() {
    const tip = $('tip');
    const st = S();
    if (UI.resTip) return;
    if (!UI.mouse.in) return;
    let h = '';
    const g = UI.ghost;
    if (UI.tool || UI.moving) {
      const k = UI.moving ? UI.moving.type : UI.tool;
      const def = D.B[k] || D.R[k];
      if (g && g.chk) {
        const c = UI.moving ? 0 : g.chk.cost;
        if (g.chk.ok && (UI.moving || c <= st.res)) h = '<b>' + esc(def.name) + '</b>　<span class="okc">置けます</span>' + (UI.moving ? '' : '（資材 ' + c + '）');
        else if (g.chk.ok) h = '<b>' + esc(def.name) + '</b>　<span class="ng">資材が足りません（' + c + ' 必要）</span>';
        else h = '<b>' + esc(def.name) + '</b>　<span class="ng">' + esc(g.chk.reason || '置けません') + '</span>';
        if (g.chk.ok && g.chk.span) h += '<br><span class="sm">' + ({ bridge: '両はしが支えられた橋', terrace: '片側で支えるテラス', landing: '小さな踊り場' }[g.chk.span]) + '・' + g.chk.cells.length + 'マス</span>';
        if (g.chk.ok && g.kind === 'stairs') h += '<br><span class="sm">' + g.chk.cells.length + '段' + (g.chk.land.length ? '・端に踊り場 ' + g.chk.land.length : '') + '</span>';
        // 支えにはなっていても、歩いてはつながらない所（橙の印）
        if (g.chk.ok && g.chk.midJoin) h += '<br><span class="wn">' + (g.chk.midJoin.includes('stairs') ? '端が階段の途中の段にかかっています。階段は上と下の端でしかつながらないので、ここからは乗り移れません' : '端が滑車の途中にかかっています。滑車は上と下の端でしか乗り降りできません') + '</span>';
        if (g.chk.ok && g.chk.midPlat) h += '<br><span class="wn">途中の段が橋や踊り場にふれていますが、階段は上と下の端でしかつながりません（途中からは乗り移れません）</span>';
        if (g.chk.ok && g.kind === 'lift' && g.chk.midFloor) h += '<br><span class="sm">乗り降りできるのは、上と下の端だけです（途中の足場には止まりません）</span>';
        if (g.warmHere) h += '<br><span style="color:#ffb070">♨ ここには下から温かい煙が届く</span>';
        if (g.chk.ok && k === 'bench' && !UI.moving && Sim.isViewSpot(st, { x: g.x, y: g.y })) h += '<br><span style="color:#a8e0ff">海の見える、眺めのよい場所</span>';
        if (g.chk.wind !== undefined) h += '<br><span class="sm">風 ' + Math.round(g.chk.wind * 100) + '%</span>';
      } else if (isRoad(k)) {
        h = '<b>' + esc(def.name) + '</b>　<span class="sm">' + ({ stairs: '斜めにドラッグ', ladder: '縦にドラッグ', lift: '縦にドラッグ（上下に乗り場）', plat: '横にドラッグ', dig: 'ドラッグで囲む' }[k]) + '</span>';
      }
    } else if (UI.mode === 'del') {
      const s = UI.hoverStruct ? st.w.structs.get(UI.hoverStruct) : null;
      h = s ? (s.nature ? '<span class="ng">昔からあるものは撤去できません</span>' : '<b>' + esc(Story.structName(s)) + '</b> を撤去（資材 +' + (s.cost || 0) + '）') : '撤去したいものをクリック';
    } else if (UI.mode === 'move') {
      h = '動かしたい建物をクリック';
    } else if (UI.hoverWish) {
      const ns = UI.hoverWish.map(id => Sim.agentById(st, id)).filter(Boolean);
      if (ns.length === 1) {
        const g = Story.dreamGoal(st, ns[0], ns[0].dream);
        h = '<b>' + esc(ns[0].name) + 'の願い</b>' + (g ? '<br>' + esc(g.goal) : '') + '<br><span class="sm">クリックで、くわしく見る</span>';
      } else if (ns.length) h = '<b>' + ns.length + '人の願い</b><br>' + ns.map(a => esc(a.name)).join('・') + '<br><span class="sm">クリックするたびに、ひとりずつ見られます</span>';
    } else if (UI.hover) {
      const a = Sim.agentById(st, UI.hover);
      if (a) h = '<b>' + esc(a.name) + '</b>（' + esc(CN(a.com)) + '・' + AGE[a.age] + '）<br>' + esc(a.act ? (a.act.phase === 'go' ? a.act.purpose || a.act.label : a.act.label) || '' : '') + '<br><span class="sm">クリックで目線をのぞく</span>';
    } else if (UI.hoverMarker) {
      h = '<b>ふみあとの札</b><br><span class="sm">だれが、なぜ登ったのか（クリック）</span>';
    } else if (UI.hoverStruct) {
      const s = st.w.structs.get(UI.hoverStruct);
      if (s) h = '<b>' + esc(Story.structName(s)) + '</b>' + (s.kind === 'building' && s.type === 'house' && s.com ? '（' + esc(CN(s.com)) + '）' : '');
    }
    if (!h) { tip.classList.add('hidden'); return; }
    if (tip.dataset.h !== h) { tip.innerHTML = h; tip.dataset.h = h; }
    tip.classList.remove('hidden');
    const x = UI.mouse.x + 18, y = UI.mouse.y + 18;
    tip.style.left = Math.min(G.innerWidth - tip.offsetWidth - 8, x) + 'px';
    tip.style.top = Math.min(G.innerHeight - tip.offsetHeight - 8, y) + 'px';
  }

  // ---------------- 上の表示 ----------------
  function updateHUD(st) {
    const h = Sim.hourOf(st);
    $('dayText').textContent = Sim.dayOf(st) + '日目';
    $('timeText').textContent = U.fmtTime(h);
    const di = $('dayIcon');
    const night = h >= 19.5 || h < 5.5;
    di.className = night ? 'moon' : h < 7 || h > 17.5 ? 'dawn' : '';
    const rt = $('resText');
    if (+rt.textContent !== st.res) { rt.textContent = st.res; rt.classList.add('flash'); setTimeout(() => rt.classList.remove('flash'), 300); }
    const Lg = Sim.ledger(st), last = Lg.recent[Lg.recent.length - 1] || null;
    if (UI.lastGainObj === undefined) UI.lastGainObj = last;
    else if (last && last !== UI.lastGainObj) {
      UI.lastGainObj = last;
      $('resGain').textContent = '+' + last.n + '　' + last.label;
      UI.resGainT = 3.2;
    }
    if (UI.resTip) showResTip();
    $('popText').textContent = st.agents.length;
    document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', SPEEDS[+b.dataset.sp] === st.speed));
    // 一時停止中は、札を出して再開ボタンをそっと光らせる
    const paused = !(st.speed > 0);
    $('pauseTag').classList.toggle('hidden', !paused);
    $('topL').classList.toggle('paused', paused);
    if (!paused) UI.pauseNoted = false;
    renderLanterns(st);
    refreshTools(false);
    refreshOps();
    // 新しく思いついた建て方
    for (const k in st.unlocked) if (UI.seenUnlock[k] === undefined) UI.seenUnlock[k] = UI.M.loadedUnlock ? true : (['stairs', 'ladder', 'plat', 'house', 'forge', 'altar', 'market', 'rack', 'loom', 'bench', 'lamp', 'flower', 'swing'].includes(k) ? true : false);
    // 地域名
    const R = Rn.R;
    const cx = Math.floor((R.cam.x + R.vw / R.zd / 2) / CS), cy = Math.floor((R.cam.y + R.vh / R.zd / 2) / CS);
    const z = Wd.zoneAt(cx, cy);
    if (z !== UI.zoneName) {
      UI.zoneName = z; UI.zoneT = 3; const ze = $('zone'); ze.textContent = z; ze.style.opacity = 1;
      ze.classList.remove('fit');
      const zr = ze.getBoundingClientRect(), tl = $('topL').getBoundingClientRect(), tr = $('topR').getBoundingClientRect();
      if (zr.left < tl.right + 8 || zr.right > tr.left - 8) {
        ze.classList.add('fit');
        ze.style.left = (tl.right + 8) + 'px'; ze.style.width = Math.max(60, tr.left - tl.right - 16) + 'px';
      } else { ze.style.left = ''; ze.style.width = ''; }
    }
    if (UI.zoneT > 0) { UI.zoneT -= 0.25; if (UI.zoneT <= 0) $('zone').style.opacity = 0; }
    $('miniLabel').textContent = z + (st.market.state === 'prep' ? '　夜市：' + (st.market.day === Sim.dayOf(st) ? '今日の夕方' : 'あした') : st.market.state === 'on' ? '　夜市の夜！' : '');
    Rn.drawMinimap($('mini'), st);
    if (UI.lanPinned) renderLanTip(); else positionLanTip();
    $('btnTrail').classList.toggle('on', UI.trailView);
  }
  // 資材の内訳（資材の数にマウスを乗せると出る）
  function showResTip() {
    const st = S();
    if (!st) return;
    const L = Sim.ledger(st), K = D.GAIN_KINDS;
    const sum = (o) => Object.values(o || {}).reduce((s, v) => s + v, 0);
    const row = (l, v, out) => '<span class="lg"><span>' + l + '</span><span class="v' + (out ? ' out' : '') + '">' + v + '</span></span>';
    const kinds = (o) => Object.keys(o || {}).sort((x, y) => o[y] - o[x]).slice(0, 5).map(k => row('　' + esc(K[k] || k), '+' + o[k])).join('');
    let h = '<b>資材 ' + st.res + '</b>';
    h += '<span class="hd">きょう（' + Sim.dayOf(st) + '日目）</span>' + row('入った', '+' + sum(L.today.in)) + kinds(L.today.in) + (L.today.out ? row('建てるのに使った', '−' + L.today.out, true) : '');
    if (L.today.refund) h += row('撤去・もとに戻すで、もどった', '+' + L.today.refund);
    if (L.yday) h += '<span class="hd">きのう</span>' + row('入った ／ 使った', '+' + sum(L.yday.in) + ' ／ −' + L.yday.out);
    if (L.recent.length) h += '<span class="hd">最近まとまって入った分</span>' + L.recent.slice().reverse().slice(0, 4).map(r => row('　' + esc(r.label || K[r.kind] || ''), '+' + r.n)).join('');
    h += '<span class="hd">資材のふやし方</span><span class="sm">住民が働くと少しずつ増えます。住民の願いを叶える・ちがう一族が出会う・発見があると、まとまって増えます。撤去すると資材は全額もどります。</span>';
    const tip = $('tip');
    if (tip.dataset.h !== h) { tip.innerHTML = h; tip.dataset.h = h; }
    tip.classList.remove('hidden');
    const r = $('resBox').getBoundingClientRect();
    tip.style.left = Math.max(6, Math.min(G.innerWidth - tip.offsetWidth - 6, r.left - 8)) + 'px';
    tip.style.top = (r.bottom + 12) + 'px';
  }
  function renderLanterns(st) {
    const coms = D.MAIN_COMS.concat(st.beeKnown ? ['bee'] : []);
    const key = coms.map(c => { const L = st.lantern[c]; return c + (L.road ? 1 : 0) + (L.bond ? 1 : 0) + (L.goods ? 1 : 0) + (L.lit ? 1 : 0); }).join('|');
    const box = $('lanterns');
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    let h = '<span class="lt">夜市の灯</span>';
    for (const c of coms) {
      const L = st.lantern[c];
      h += '<div class="lan' + (L.lit ? ' lit' : '') + '" data-com="' + c + '" title="クリックでくわしく"><div class="li"></div><div class="ln" style="color:' + lightCol(D.COMS[c].color) + '">' + esc(CN(c)) + (c === 'bee' ? '' : '') + '</div><div class="pips"><span class="pip' + (L.road ? ' ok' : '') + '">道</span><span class="pip' + (L.bond ? ' ok' : '') + '">縁</span><span class="pip' + (L.goods ? ' ok' : '') + '">品</span></div></div>';
    }
    box.innerHTML = h;
  }
  function renderLanTip() {
    const t = $('lanTip');
    const st = S();
    if (!UI.lanPinned || !st) { t.classList.add('hidden'); return; }
    const c = UI.lanPinned, L = st.lantern[c];
    const others = c === 'bee' ? ['fish', 'fire', 'vine'] : D.MAIN_COMS.filter(o => o !== c);
    const spec = Object.keys(D.B).filter(k => D.B[k].special === c).map(k => D.B[k].name).join('・');
    const ok = (b) => b ? '<span class="okc">◯</span>' : '<span class="ng">×</span>';
    let h = '<b>' + esc(CN(c)) + 'の灯</b>　' + (L.lit ? '<span class="okc">ともっている</span>' : 'まだ暗い') + (c === 'bee' ? '<span class="sm">（夜市に必須ではない）</span>' : '') + '<br>';
    h += ok(L.road) + ' <b>道</b>：お年寄りも、<b>' + esc(hubPlace(st, c)) + '</b>から歩いて風見の広場へ行ける <button class="lh" data-act="lanhub" title="その場所を見る">見る</button>' + (L.road && L.roadCost ? '<span class="sm">（約' + Math.round(L.roadCost) + '秒）</span>' : '<br><span class="sm">はしごやよじ登りでは、お年寄りは通れない</span>') + '<br>';
    h += ok(L.bond) + ' <b>縁</b>：' + (c === 'bee' ? 'ほかの一族に' : 'ほかの一族それぞれに') + '「仲よし」がいる<span class="sm">（3回以上会った相手）</span><br><span class="sm">　' + others.map(o => esc(CN(o)) + ((L.friends || []).includes(o) ? '◯' : '×')).join('　') + '</span><br>';
    h += ok(L.goods) + ' <b>品</b>：自慢の工房の品が、ほかの一族に2回以上売れる<br><span class="sm">　自慢の工房：' + esc(spec) + '　売れた数：' + (L.sales || 0) + '</span>';
    // 工房はあるのに、どこにも働き手がいないとき
    const shops = L.goods ? [] : Sim.buildings(st, s => D.B[s.type].special === c);
    if (shops.length && shops.every(s => !s.workers.length)) h += '<br><span class="sm">　<span class="ng">' + esc(D.B[shops[0].type].name) + 'に働き手がいない</span>　' + esc(workerLack(st, shops[0])) + '</span>';
    if (st.market.state === 'prep') h += '<br><b>夜市</b>：' + (st.market.day === Sim.dayOf(st) ? '今日' : 'あした') + 'の夕方、風見の広場で！';
    h = '<button class="x" data-act="lanclose" title="とじる（Esc）">×</button>' + h;
    // 同じ内容なら書きかえない（×ボタンを押している途中で消えないように）
    if (t.dataset.h !== h) { t.innerHTML = h; t.dataset.h = h; }
    t.classList.remove('hidden');
    positionLanTip();
  }
  // 灯の〈道〉を確かめる場所の名前（その一族の集まり場所。家なら、住んでいる人の名前も添える）
  function hubPlace(st, c) {
    const hub = Sim.comHub(c);
    let t = Story.placeName(st, hub);
    const b = st.w.bOcc[hub], s = b >= 0 ? st.w.structs.get(b) : null;
    const ns = s && s.residents ? s.residents.map(id => Sim.agentById(st, id)).filter(Boolean).map(a => a.name) : [];
    if (ns.length) t += '（' + ns.join('・') + 'の家）';
    return t;
  }
  // 灯の詳細は、住民などの板が出ているときは、その左どなりに並べて、両方を同時に読めるようにする
  function positionLanTip() {
    const t = $('lanTip');
    if (t.classList.contains('hidden')) return;
    const pa = $('panel');
    const pr = !pa.classList.contains('hidden') && pa.offsetWidth ? pa.getBoundingClientRect() : null;
    if (!pr) { t.classList.remove('side'); t.style.right = t.style.top = t.style.maxWidth = t.style.maxHeight = ''; return; }
    t.classList.add('side');
    const u = UI.uiEff || 1;
    const tb = $('toolbar').getBoundingClientRect();
    t.style.right = Math.round(G.innerWidth - pr.left + 10) + 'px';
    t.style.top = Math.round(pr.top) + 'px';
    t.style.maxWidth = Math.round(Math.max(200, Math.min(pr.left - 20, 390 * u))) + 'px';
    t.style.maxHeight = Math.round(Math.max(160, Math.min(G.innerHeight - pr.top - 10, tb.top - pr.top - 10))) + 'px';
  }

  // ---------------- 知らせ ----------------
  const KIND_SFX = { use: 'use', firstmeet: 'firstmeet', meet: 'meet', friend: 'meet', unlock: 'disc', disc: 'disc', dream: 'dream', lantern: 'lantern', trail: 'trail', trailgone: 'page', arrive: 'arrive', market: 'lantern', craft: 'use', zone: 'meet' };
  const KIND_COL = { use: '#ffe08a', firstmeet: '#ff9ab0', meet: '#ffc0d0', friend: '#ff8aa0', unlock: '#a8e0ff', disc: '#ffb070', dream: '#f4efe0', lantern: '#ffd36a', trail: '#ffffff', trailgone: '#b0a090', arrive: '#a8f0a0', market: '#ffd36a', craft: '#e0c090', job: '#c0b090', warn: '#ff9a80', route: '#a8f0c8', zone: '#c0d8ff', build: '#e0c090', trade: '#e0d0a0', day: '#9a9080' };
  function consumeFeed(st) {
    for (const f of st.feed) {
      if (f.id <= UI.lastFeed) continue;
      UI.lastFeed = f.id;
      if (f.kind === 'day') { toast(f.text); continue; }
      const vw = viewing();
      if (vw) { FM.Viewing.note(f); UI.missed.push(f); if (UI.missed.length > 4) UI.missed.shift(); }   // 鑑賞中は、もどるまで取っておく
      if (f.big) {
        if (!vw) UI.banners.push(f);
        if (UI.banners.length > 4) { const old = UI.banners.shift(); addFeedItem(old); }
        if (f.cell >= 0) {
          for (let k = st.book.length - 1; k >= Math.max(0, st.book.length - 20); k--) {
            const e = st.book[k];
            if (e.text === f.text && !e.thumb) { UI.pendingThumb.push({ entry: e, cell: f.cell }); break; }
          }
        }
      } else if (!vw) addFeedItem(f);
      if (KIND_SFX[f.kind] && !f.big) FM.Audio.sfx(KIND_SFX[f.kind]);
      if (f.kind === 'unlock') refreshTools(true);
    }
  }
  function addFeedItem(f) {
    const box = $('feed');
    const d = document.createElement('div');
    d.className = 'fi';
    const txt = f.title && f.text.indexOf(f.title) < 0 && !/^.{0,12}：/.test(f.text) ? f.title + '：' + f.text : f.text;
    d.innerHTML = '<span class="dot" style="background:' + (KIND_COL[f.kind] || '#fff') + '"></span>' + esc(txt);
    d.addEventListener('click', () => { if (f.cell >= 0) glideToCell(f.cell); });
    box.appendChild(d);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => d.classList.add('fade'), 10000);
    setTimeout(() => d.remove(), 11000);
  }
  function showBanner(f) {
    UI.curBanner = f;
    const b = $('banner');
    b.querySelector('.bt').textContent = f.title || 'できごと';
    b.querySelector('.bx').textContent = body(f);
    b.querySelector('.bgain').textContent = f.gain ? '資材 +' + f.gain : '';
    b.querySelector('.bgain').style.display = f.gain ? '' : 'none';
    b.querySelector('.bgo').style.display = f.cell >= 0 ? '' : 'none';
    b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    UI.bannerT = Math.min(9, 4.5 + f.text.length * 0.06);
    FM.Audio.sfx(KIND_SFX[f.kind] || 'disc');
  }
  function hideBanner() { UI.curBanner = null; UI.bannerT = 0; $('banner').classList.add('hidden'); }
  function glideToCell(c) { UI.glide = { x: (c % W) * CS + 8, y: ((c / W) | 0) * CS }; UI.follow = false; }
  function toast(t, sec) { const el = $('toast'); el.textContent = t; el.classList.remove('hidden'); UI.toastT = sec || 2.8; }

  // ---------------- ヒント ----------------
  function updateHint(st) {
    const el = $('hint');
    document.body.classList.toggle('hinting', !!st.hint);
    if (!st.hint) { el.classList.add('hidden'); return; }
    const txt = st.hint.text;
    const ag = st.hint.agent ? Sim.agentById(st, st.hint.agent) : null;
    const key = txt + '|' + (ag ? ag.id : '');
    if (el.dataset.txt !== key) {
      el.dataset.txt = key;
      // 案内している住民がいるときは、顔と名前を添える（「見る」でその人の所へ）
      const who = ag ? '<div class="hwho"><canvas class="hpor" width="72" height="72"></canvas><b>' + esc(ag.name) + '</b><span class="hsub">' + esc(CN(ag.com)) + '・' + AGE[ag.age] + '</span><button class="hfind">' + esc(ag.name) + 'を見る</button></div>' : '';
      el.querySelector('.htext').innerHTML = who + esc(txt).replace(/\n/g, '<br>');
      const pc = el.querySelector('canvas.hpor');
      if (pc) { const g = pc.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(Pp.portrait(ag, 'talk'), 0, 0); }
    }
    el.classList.remove('hidden');
  }
  function dismissHint() {
    const st = S();
    if (!st.hint) return;
    const id = st.hint.id;
    const cell = st.hint.cell;
    st.hint = null;
    FM.Audio.sfx('click');
    if (id === 'start') {
      Story.setHint(st, 'piko');
      const a = Sim.agentById(st, 'piko');
      // 案内の文が「ピコの吹き出し」を指すので、まだ願いを思いついていなければ、ここで思いつかせておく
      if (a && (!a.dream || a.dream.done)) Story.dreamFor(st, a);
      if (a) UI.glide = { x: a.x, y: a.y - 30 };
    } else if (id === 'trail' && cell >= 0) glideToCell(cell);
  }

  // ---------------- 窓 ----------------
  function openModal(html) { $('toast').classList.add('hidden'); $('modal').querySelector('.mbody').innerHTML = html; $('modal').classList.remove('hidden'); FM.Audio.sfx('page'); }
  function closeModal() { $('modal').classList.add('hidden'); if (UI.onModalClose) { const f = UI.onModalClose; UI.onModalClose = null; f(); } }
  function openBook() {
    const st = S();
    let h = '<h2>思い出帳</h2><div class="sub2" style="margin:-6px 0 10px;font-size:12px">崖町で起きたできごと。クリックするとその場所へ。</div><div class="book">';
    const list = st.book.slice().reverse();
    if (!list.length) h += '<div>まだ何も書かれていない。</div>';
    for (const e of list) {
      h += '<div class="be' + (e.big ? ' big' : '') + '" data-cell="' + e.cell + '">' + (e.thumb ? '<img src="' + e.thumb + '">' : '') + '<div><div class="bd">' + e.day + '日目 ' + U.fmtTime(e.hour) + '</div>' + (e.title ? '<div class="btl">' + esc(e.title) + '</div>' : '') + '<div>' + esc(body(e)) + '</div></div></div>';
    }
    h += '</div>';
    openModal(h);
    $('modal').querySelectorAll('.be').forEach(el => el.addEventListener('click', () => { const c = +el.dataset.cell; closeModal(); if (c >= 0) glideToCell(c); }));
  }
  function openPeople() {
    const st = S();
    const wn = st.agents.filter(a => a.dream && !a.dream.done && !a.dream.muse).length;
    let h = '<h2>崖町の住民</h2><div style="margin:-6px 0 6px;font-size:calc(13 * var(--u));color:#7a5a3a">願いのある住民：' + wn + '人（✎）。クリックすると、その人の願いを見に行きます。</div>';
    for (const c of Sim.COM_KEYS) {
      const list = st.agents.filter(a => a.com === c);
      if (!list.length) continue;
      if (c === 'bee' && !st.beeKnown) { h += '<h3>？？？</h3><div style="font-size:13px">谷の向こうに、だれかが暮らしているらしい。</div>'; continue; }
      h += '<h3 style="color:' + D.COMS[c].dark + '">' + esc(D.COMS[c].full) + '（' + list.length + '人）</h3><div class="ppl">';
      for (const a of list) {
        const act = a.hidden && a.act && a.act.type === 'home' ? '眠っている' : a.act ? (a.act.label || '') : '';
        const g = a.dream && !a.dream.done && !a.dream.muse ? Story.dreamGoal(st, a, a.dream) : null;
        const gs = g ? (g.goal.length > 40 ? g.goal.slice(0, 39) + '…' : g.goal) : '';
        h += '<div class="pe" data-id="' + a.id + '"><canvas width="72" height="72" data-por="' + a.id + '"></canvas><div><div class="pn">' + esc(a.name) + ' <span style="font-weight:normal;font-size:calc(12 * var(--u))">' + AGE[a.age] + '</span></div><div>' + esc(act) + '</div>' + (g ? '<div class="pw">✎ ' + esc(gs) + '</div>' : '') + '</div></div>';
      }
      h += '</div>';
    }
    openModal(h);
    $('modal').querySelectorAll('canvas[data-por]').forEach(cv => { const a = Sim.agentById(st, cv.dataset.por); cv.getContext('2d').drawImage(Pp.portrait(a, Pp.moodOf(st, a)), 0, 0); });
    $('modal').querySelectorAll('.pe').forEach(el => el.addEventListener('click', () => {
      const a = Sim.agentById(st, el.dataset.id);
      closeModal();
      if (a) { UI.glide = { x: a.x, y: a.y - 20 }; selectAgent(a); }
    }));
  }
  function openHelp() {
    openModal('<h2>遊び方</h2>' +
      '<p>あなたは〈風の大工〉。海に面した大きな崖の断面に、三つの一族が別々に暮らしています。住民の暮らしを見守り、どこに何を建てるかを考えて、崖のてっぺん〈風見の広場〉で、はじめての夜市をひらきましょう。</p>' +
      '<h3>見る</h3><table class="kv"><tr><td>見渡す</td><td>ドラッグ（右・中ドラッグでも）／ <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>・矢印キー／ 右下の地図をクリック</td></tr><tr><td>拡大・縮小</td><td>マウスホイール ／ <kbd>+</kbd> <kbd>-</kbd></td></tr><tr><td>時間</td><td><kbd>スペース</kbd> とめる・再開 ／ <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> 速さ（とめている間は、左上に「一時停止中」と出ます）</td></tr><tr><td>ふみあと表示</td><td><kbd>T</kbd>　一族ごとの人の流れを色で見る</td></tr></table>' +
      '<h3>住民の願いと目線</h3><p>頭の上のチョークの吹き出しは、住民の願いです（絵は願いの種類：道・建物・居場所・会いに行く・夜市）。吹き出しか住民をクリックすると、その人の〈目線〉をのぞけます。【願い】に叶う条件、【お礼】にもらえる資材が書いてあります。チョークの絵は想像のひとつなので、そのとおりに建てても、別のやり方で叶えてもかまいません。矢印は、その人が行ってみたい先です。絵のうち点線のところは、いまのままでは建てられない部分です。吹き出しが重なっているときは、板の <b>◀ ▶</b> で、集まった人の願いを順に見られます。吹き出しは <kbd>I</kbd> でしまえます。白いすじ〈ふみあと〉は、住民が何度もよじ登った跡です。朝になると、よく登られた場所に〈ふみあとの札〉が立ちます。</p>' +
      '<h3>資材</h3><p>住民が働くと少しずつ増え、願いを叶える・ちがう一族が出会う・発見があると、まとまって増えます。左上の資材の数にマウスを乗せると、内訳が見られます。撤去すると資材は全額もどります。</p>' +
      '<h3>建てる</h3><table class="kv"><tr><td>道</td><td>階段＝斜めにドラッグ／はしご・滑車＝縦にドラッグ／橋・テラス＝横にドラッグ／掘る＝囲む</td></tr><tr><td>建物</td><td>道具を選んでクリック。緑なら置ける、赤なら理由が表示されます</td></tr><tr><td>とめて建てる</td><td>時間をとめたままでも建てられます。願いや夜市の灯は、時間を進めると確かめられます</td></tr><tr><td>つながり方</td><td>階段は、上と下の端でだけ足場につながります（途中の段からは乗り移れません）。はしごは、両側に足場があれば、どの高さでも横に渡れます（お年寄りも）。滑車は、上と下の端でだけ乗り降りできます。建てる前に橙の印が出たところは、ふれていてもつながっていません</td></tr><tr><td>取り消し</td><td><kbd>Esc</kbd>・右クリック（移動中の建物 → 道具 → 目線 の順に一つずつ）／ <kbd>Ctrl</kbd>+<kbd>Z</kbd> もとに戻す ／ <kbd>X</kbd> 撤去 ／ <kbd>V</kbd> 移動（資材は全額もどります）</td></tr></table>' +
      '<h3>夜市の灯</h3><p>右上の三つの灯は、三つの一族の準備です。〈道〉お年寄りも歩いて広場へ行ける、〈縁〉ほかの一族に仲よしがいる、〈品〉自慢の工房の品がほかの一族に売れる――三つそろうと灯がともり、三つの灯がそろうと夜市がひらかれます。〈道〉は、その一族の集まり場所から確かめます。灯をクリックすると、どこから確かめているかが分かります。</p>' +
      '<h3>鑑賞モード</h3><p><kbd>C</kbd> か右上の「鑑賞」で、道具や表示をしまって、町だけをゆっくり眺められます（建てたり撤去したりはできません。時間はふだんどおり流れます）。住民をクリックすると追いかけ、<kbd>N</kbd>／<kbd>B</kbd> で次・前の住民へ、<kbd>O</kbd> の「おまかせ」で町のあちこちを順に見てまわります。もう一度 <kbd>C</kbd>（か <kbd>Esc</kbd>）で、元の画面にもどります。</p>' +
      '<h3>そのほか</h3><table><tr><td><kbd>B</kbd> 思い出帳</td><td><kbd>P</kbd> 住民の一覧</td></tr><tr><td><kbd>F</kbd> 選んだ住民を追いかける</td><td><kbd>G</kbd> 目線をのぞく／とじる</td></tr><tr><td><kbd>M</kbd> 音を消す</td><td><kbd>I</kbd> 願いの吹き出しを出す／しまう</td></tr><tr><td colspan="2">朝になると自動でセーブされます。文字の大きさは〈設定〉の「表示の大きさ」で変えられます</td></tr></table>' +
      '<div class="verline">' + esc(D.EDITION) + '　v' + esc(D.VERSION) + '</div>');
  }
  function openSettings(fromTitle) {
    const A2v = FM.Audio.A;
    let h = '<h2>設定</h2>' +
      '<div class="setrow"><span style="width:90px">音楽</span><input type="range" id="sBgm" min="0" max="100" value="' + Math.round(A2v.vol.bgm * 100) + '"></div>' +
      '<div class="setrow"><span style="width:90px">効果音</span><input type="range" id="sSfx" min="0" max="100" value="' + Math.round(A2v.vol.sfx * 100) + '"></div>' +
      '<div class="setrow"><label><input type="checkbox" id="sMute"' + (A2v.muted ? ' checked' : '') + '> 音を消す（M）</label></div>' +
      '<div class="setrow"><span style="min-width:calc(90 * var(--u))">表示の大きさ</span><span class="seg">' + UI_SCALES.map(v => '<button data-ui="' + v + '" class="' + (v === UI.uiScale ? 'on' : '') + '">' + Math.round(v * 100) + '%</button>').join('') + '</span></div>' +
      (UI.uiEff < UI.uiScale ? '<div class="setrow" style="opacity:.8;font-size:calc(13 * var(--u))">この画面の大きさでは、' + Math.round(UI.uiEff * 100) + '% で表示しています。</div>' : '') +
      '<div class="setrow"><label><input type="checkbox" id="sWish"' + (UI.wishOn ? ' checked' : '') + '> 住民の願いを頭の上に出す（I）</label></div>';
    if (!fromTitle) h += '<div class="mbtns"><button id="sSave">セーブする</button><button id="sTitle">セーブしてタイトルへ</button></div>';
    h += '<div class="mbtns"><button id="sClear">セーブデータを消す</button></div><div id="sMsg" style="margin-top:8px;font-size:13px"></div>';
    h += '<div class="verline">ふみあと崖町 ' + esc(D.EDITION) + '　v' + esc(D.VERSION) + '（セーブと設定は原作 game49 とは別に保存されます）</div>';
    openModal(h);
    $('sBgm').addEventListener('input', (e) => { FM.Audio.setVol('bgm', e.target.value / 100); saveSettings(); });
    $('sSfx').addEventListener('input', (e) => { FM.Audio.setVol('sfx', e.target.value / 100); FM.Audio.sfx('click'); saveSettings(); });
    $('sMute').addEventListener('change', (e) => { FM.Audio.setMute(e.target.checked); saveSettings(); });
    $('sWish').addEventListener('change', (e) => { UI.wishOn = e.target.checked; saveSettings(); });
    $('modal').querySelectorAll('button[data-ui]').forEach(b => b.addEventListener('click', () => {
      applyUiScale(+b.dataset.ui); saveSettings(); FM.Audio.sfx('click');
      $('modal').querySelectorAll('button[data-ui]').forEach(x => x.classList.toggle('on', +x.dataset.ui === UI.uiScale));
    }));
    if (!fromTitle) {
      $('sSave').addEventListener('click', () => { const ok = FM.Save.save(S()); $('sMsg').textContent = ok ? 'セーブしました。' : 'セーブできませんでした（ブラウザの保存領域が使えません）。'; });
      $('sTitle').addEventListener('click', () => { FM.Save.save(S()); closeModal(); UI.M.toTitle(); });
    }
    $('sClear').addEventListener('click', (e) => {
      if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = '本当に消す（もう一度押す）'; return; }
      FM.Save.clear(); $('sMsg').textContent = 'セーブデータを消しました。'; UI.M.refreshTitle && UI.M.refreshTitle();
    });
  }
  function saveSettings() { try { G.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ vol: FM.Audio.A.vol, muted: FM.Audio.A.muted, ui: UI.uiScale, wish: UI.wishOn })); } catch (e) { } }
  function loadSettings() {
    try {
      const s = JSON.parse(G.localStorage.getItem(SETTINGS_KEY) || 'null');
      if (s) {
        // 形のおかしい値（手で書きかえた・壊れた設定）は使わない
        const v = s.vol, okv = (x) => typeof x === 'number' && isFinite(x);
        if (v && okv(v.bgm) && okv(v.sfx)) FM.Audio.A.vol = { bgm: Math.max(0, Math.min(1, v.bgm)), sfx: Math.max(0, Math.min(1, v.sfx)) };
        FM.Audio.A.muted = !!s.muted; if (s.wish === false) UI.wishOn = false;
        applyUiScale(UI_SCALES.includes(+s.ui) ? +s.ui : 1);
      }
      else applyUiScale(1);
    } catch (e) { applyUiScale(1); }
  }

  function toggleTrail() { UI.trailView = !UI.trailView; toast(UI.trailView ? 'ふみあと表示：色は一族、白いすじはよじ登り（T でもどる）' : 'ふつうの表示にもどしました'); FM.Audio.sfx('click'); }

  function renderOpts() {
    return {
      sel: UI.sel, hover: UI.hover, selStruct: UI.selStruct || UI.hoverStructSel, hoverStruct: UI.hoverStruct, hoverMarker: UI.hoverMarker,
      ghost: UI.ghost, ghostId: UI.moving ? UI.moving.id : null, demolish: UI.mode === 'del',
      grid: (UI.tool || UI.moving) && UI.mouse.in && UI.mouse.cell ? UI.mouse.cell : null,
      trailView: UI.trailView, gaze: UI.gaze ? Object.assign({}, UI.gaze, { dim: !UI.tool }) : null,
      wish: { on: UI.wishOn && !cine() && !viewing(), dim: !!(UI.tool || UI.mode || UI.moving), hide: UI.gaze ? UI.gaze.agent : null, sel: UI.sel, hover: UI.hover, guide: guideId() },
      guide: guideId(),
      glowTrails: UI.glowTrails,
      lanHub: UI.lanPinned && !cine() ? { cell: Sim.comHub(UI.lanPinned), label: '灯の〈道〉はここから' } : null,
    };
  }
  // チュートリアルで案内している住民（案内が終われば、光も名前も消える）
  function guideId() {
    const st = S();
    if (!st || !st.hint || !st.hint.agent || UI.gaze || cine() || viewing()) return null;
    return st.hint.agent;
  }
  // 鑑賞モードに入るとき：道具を手からはなす（効果音や案内は出さない）
  function quietTool() {
    UI.press = null; UI.missed = [];
    if (UI.curBanner) { UI.banners.unshift(UI.curBanner); hideBanner(); }
    selectTool(null); setModeQuiet(null);
  }
  // 鑑賞モードからもどるとき：板・灯の説明・知らせを元どおりに出す
  function afterViewing() {
    if (UI.sel || UI.selStruct || UI.selMarker) renderPanel(true); else $('panel').classList.add('hidden');
    renderLanTip(); refreshOps();
    UI.missed.forEach(addFeedItem); UI.missed = [];
    UI.hudT = 1; $('zone').style.opacity = 0;
  }
  function reset() {
    if (FM.Viewing) FM.Viewing.leave(false);
    UI.missed = [];
    UI.tool = null; UI.mode = null; UI.sel = null; UI.selStruct = null; UI.selMarker = null; UI.gaze = null; UI.follow = false;
    UI.trailView = false; UI.drag = null; UI.moving = null; UI.ghost = null; UI.glide = null; UI.lastFeed = 0; UI.banners = []; hideBanner();
    UI.seenUnlock = {}; UI.gazeCount = 0; UI.pendingThumb = []; UI.glowTrails = 0; UI.lanPinned = null;
    UI.hoverWish = null; UI.lastGainObj = undefined; UI.resGainT = 0; $('resGain').classList.remove('on');
    UI.group = null; UI.pauseNoted = false; $('lanTip').dataset.h = ''; $('lanTip').classList.remove('side');
    $('feed').innerHTML = ''; $('panel').classList.add('hidden'); $('lanTip').classList.add('hidden');
    $('lanterns').dataset.key = ''; $('tools').dataset.key = '';
  }

  FM.UI = { UI, init, update, afterFrame, renderOpts, reset, setSpeed, selectAgent, selectStruct, selectTool, tryBuild, toast, openModal, closeModal, openSettings, loadSettings, glideToCell, refreshTools, endGaze, startGaze, hideBanner, SPEEDS, setMode, zoomStep, quietTool, afterViewing };
})(window);
