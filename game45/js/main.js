/*
 * 一手泥棒 ― ゲームの進行（場面・入力・画面の板・保存）
 */
(function (root) {
  'use strict';
  var I = root.ITTE, R = I.Rules, FLOORS = I.FLOORS, Art = I.Art, A = I.Audio, V = I.View;
  var W = 1280, H = 720;
  var KEY = 'ittedorobo45_v1';
  var KANJI = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  var CIRC = ['⓪', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
  var ARW = ['↑', '→', '↓', '←'];
  var DIRN = ['上', '右', '下', '左'];
  var ROMAN = ['', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
  var ov = $('ov');
  var view = { scale: 1, dpr: 1 };

  function layout() {
    var ww = window.innerWidth, wh = window.innerHeight;
    var s = Math.min(ww / W, wh / H);
    view.scale = s;
    var ox = Math.floor((ww - W * s) / 2), oy = Math.floor((wh - H * s) / 2);
    stage.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
    var dpr = Math.max(1, Math.min(2.5, (window.devicePixelRatio || 1) * s));
    view.dpr = dpr;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  window.addEventListener('resize', layout);
  layout();

  // ---------------------------------------------------------------- 保存
  function defSave() {
    return { v: 1, cleared: {}, rec: {}, cur: null, seen: {}, set: { mute: false, vol: 0.8, speed: 1 }, ending: false, story: false, stats: { turns: 0, undos: 0, retries: 0 } };
  }
  function loadSave() {
    var d = defSave();
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 1) {
        for (var k in d) if (s[k] != null) d[k] = s[k];
        if (!d.set || typeof d.set !== 'object') d.set = defSave().set;
        if (!d.stats) d.stats = defSave().stats;
      }
    } catch (e) { /* 壊れた保存は無視して新しく始める */ }
    return d;
  }
  var SAVE = loadSave();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { /* 保存できない環境でも遊べる */ } }
  function restoredCount() { var n = 0; for (var i = 1; i <= 12; i++) if (SAVE.cleared[i]) n++; return n; }
  function unlocked(fid) { return fid === 1 || !!SAVE.cleared[fid] || !!SAVE.cleared[fid - 1]; }

  A.vol = SAVE.set.vol; A.muted = !!SAVE.set.mute;
  document.getElementById('btnSound').textContent = SAVE.set.mute ? '音：切' : '音：入';

  // ---------------------------------------------------------------- 状態
  var app = {
    scene: 'boot', mode: '', t: 0,
    fid: 1, floor: null, S0: null, S: null, hist: [], acts: [],
    sel: null, hovEnemy: null, kAct: null, mAct: null, pv: null, waitHover: false,
    pb: null, prevS: null, nextS: null, lastEv: null, lastAct: null, ff: false, tl: null,
    hintN: 0, shake: 0, mouse: null,
    vic: null, end: null, talk: null, snow: [], bg: null, dialAnim: null
  };

  function speed() { return (SAVE.set.speed || 1) * (app.ff ? 0.28 : 1); }
  // 演出の速さ：標準 → 速い → とても速い → 標準（設定の画面と同じ3段）
  function toggleSpeed() { var s = SAVE.set.speed || 1; SAVE.set.speed = s === 1 ? 0.55 : s === 0.55 ? 0.3 : 1; save(); }
  function spdName() { var s = SAVE.set.speed || 1; return s === 1 ? '標準' : s === 0.55 ? '速い' : 'とても速い'; }

  // ---------------------------------------------------------------- 名前
  function capName(u) {
    if (u.k === 'boss') return '零時';
    return (app.floor && app.floor.cap) ? '隊長' + app.floor.cap : '隊長';
  }
  function nameOf(u, short) {
    if (!u) return '';
    if (u.k === 'thief') return '怪盗';
    if (u.k === 'keg') return '火薬樽';
    if (u.k === 'boss') return '零時';
    if (u.cap) return short ? '隊長' : capName(u);
    return R.KIND[u.k].name + (u.o ? CIRC[u.o] || u.o : '');
  }
  function techName(t) { return R.TECH[t] ? R.TECH[t].name : t; }

  // ---------------------------------------------------------------- 音
  function sfx(n) { A.play(n); }
  function unlockAudio() {
    A.unlock();
    A.setMuted(!!SAVE.set.mute);
    A.setVolume(SAVE.set.vol);
    if (app.wantMusic) { A.music(app.wantMusic); }
  }
  function music(name) {
    app.wantMusic = name;
    if (A.ctx) A.music(name);
  }
  function floorMusic(fid) { return fid === 12 ? 'boss' : fid >= 7 ? 'deep' : 'tower'; }
  function setMute(m) {
    SAVE.set.mute = m; save();
    A.setMuted(m);
    $('btnSound').textContent = m ? '音：切' : '音：入';
  }

  // ---------------------------------------------------------------- 重ね画面
  function clearOv(keepTitle) {
    var ch = Array.prototype.slice.call(ov.children);
    ch.forEach(function (c) { if (!(keepTitle && c.id === 'title')) ov.removeChild(c); });
  }
  function layer(cls, html) {
    var d = document.createElement('div');
    d.className = 'layer ' + (cls || '');
    d.innerHTML = html || '';
    ov.appendChild(d);
    return d;
  }
  function popLayer(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
  function btn(label, cls, fn, title) {
    var b = document.createElement('button');
    b.className = 'btn ' + (cls || '');
    b.innerHTML = label;
    if (title) b.title = title;
    b.addEventListener('click', function (e) { e.stopPropagation(); unlockAudio(); sfx('ui'); b.blur(); fn(); });
    return b;
  }
  function showHud(on) { $('hud').classList.toggle('hidden', !on); }

  // ---------------------------------------------------------------- タイトル
  var TITLE = '一手泥棒', SUBTITLE = 'からくり時計塔の十二刻';
  function showTitle() {
    app.scene = 'title'; app.mode = '';
    showHud(false);
    clearOv();
    music('tower');
    var d = document.createElement('div');
    d.id = 'title';
    d.innerHTML = '<div class="logo">' + TITLE + '</div><div class="sub">― ' + SUBTITLE + ' ―</div><div class="tag">盗めるのは、一手だけ。</div><div class="menu"></div>' +
      '<div class="note">マウスで遊べます（キーボード操作にも対応）。音が出ます。</div>';
    ov.appendChild(d);
    var m = d.querySelector('.menu');
    var hasProg = restoredCount() > 0 || (SAVE.cur && (SAVE.cur.fid > 1 || (SAVE.cur.acts && SAVE.cur.acts.length)));
    if (hasProg) {
      var cf = SAVE.cur ? SAVE.cur.fid : firstUncleared();
      m.appendChild(btn('つづきから <small style="opacity:.7">― 第' + KANJI[cf] + '刻</small>', 'primary', function () { continueGame(); }));
    }
    m.appendChild(btn(hasProg ? 'はじめから（物語から）' : 'はじめる', hasProg ? '' : 'primary', function () { startStory(); }));
    if (restoredCount() > 0) m.appendChild(btn('刻の文字盤（階をえらぶ）', '', function () { showDial(); }));
    m.appendChild(btn('遊び方', '', function () { showHelp(); }));
    m.appendChild(btn('設定', '', function () { showSettings(); }));
  }
  function firstUncleared() { for (var i = 1; i <= 12; i++) if (!SAVE.cleared[i]) return i; return 12; }
  function continueGame() {
    var cf = SAVE.cur && SAVE.cur.fid;
    if (cf >= 1 && cf <= 12) startFloor(cf, { acts: SAVE.cur.acts || [] });
    else startFloor(firstUncleared(), {});
  }

  // ---------------------------------------------------------------- 物語（序章）
  var STORY = [
    { t: '大晦日の夜。初雪が舞いはじめた、その瞬間――<br>町の時が、止まった。' },
    { t: '時計塔の主・零時が、大時計の文字盤から十二の刻を盗み、<br>塔を守るからくりの隊長たちに預けたのだ。' },
    { t: '雪は宙に浮いたまま。人々は息をひそめたまま。<br>動いているのは、ひとりの泥棒と、その懐中時計だけ。' },
    { t: '「ぼくはコチ。きみの懐中時計さ。<br>盗まれた時は、盗み返せばいい。……一手ずつ、ね」', kochi: true },
    { card: true }
  ];
  function startStory() {
    app.scene = 'story'; app.mode = '';
    showHud(false); clearOv();
    music('deep');
    app.storyI = 0;
    renderStory();
  }
  function renderStory() {
    clearOv();
    var p = STORY[app.storyI];
    if (!p) { SAVE.story = true; save(); startFloor(1, { forceIntro: true }); return; }
    var L;
    if (p.card) {
      L = layer('', '<div class="card2 fadein"><div class="t1">予　告　状</div><div class="t2">今宵、十二の刻を<br>いただきに参上します。</div><div class="t3">― 一手泥棒</div></div>');
      L.style.cursor = 'pointer';
      sfx('numeral');
    } else {
      L = layer('', '<div class="story"><div class="txt fadein">' + p.t + '</div><div class="hint">クリックで次へ</div></div>');
    }
    var sk = btn('とばす', 'small', function () { app.storyI = STORY.length; renderStory(); });
    sk.style.position = 'absolute'; sk.style.right = '24px'; sk.style.top = '20px';
    L.appendChild(sk);
    L.addEventListener('click', function () { unlockAudio(); sfx('tick'); app.storyI++; renderStory(); });
  }

  // ---------------------------------------------------------------- 階
  function startFloor(fid, opts) {
    opts = opts || {};
    unlockAudio();
    app.fid = fid; app.floor = FLOORS[fid - 1];
    app.S0 = R.createState(app.floor);
    app.S = app.S0; app.hist = []; app.acts = [];
    app.sel = null; app.pv = null; app.kAct = null; app.mAct = null; app.hovEnemy = null; app.waitHover = false;
    app.pb = null; app.vic = null; app.hintN = 0; app.ff = false; app.tl = null;
    app.turnMsg = null; app.animMsg = null;
    V.clearFx();
    if (opts.acts && opts.acts.length) {
      for (var i = 0; i < opts.acts.length; i++) {
        var a = opts.acts[i];
        var r = R.step(app.S, a);
        if (!r || r.S.status !== 'play') break;
        app.hist.push(app.S); app.acts.push(a); app.S = r.S;
      }
    }
    app.scene = 'play';
    clearOv();
    showHud(true);
    music(floorMusic(fid));
    SAVE.cur = { fid: fid, acts: app.acts.slice() };
    save();
    showFloorBanner();
    if (!SAVE.seen[fid] || opts.forceIntro) {
      app.mode = 'intro';
      setTimeout(function () { if (app.scene === 'play' && app.mode === 'intro' && app.fid === fid) startTalk(app.floor.intro || [], function () { SAVE.seen[fid] = true; save(); app.mode = 'idle'; refresh(); }); }, 700);
    } else {
      app.mode = 'idle';
    }
    refresh();
  }

  function showFloorBanner() {
    var f = app.floor;
    var L = document.createElement('div');
    L.className = 'floorIntro fadeio';
    L.innerHTML = '<div class="h">第' + KANJI[f.hour] + '刻</div><div class="n">' + esc(f.name) + '</div>';
    ov.appendChild(L);
    setTimeout(function () { popLayer(L); }, 2500);
  }

  // ---------------------------------------------------------------- 会話
  function startTalk(lines, done) {
    if (!lines.length) { done(); return; }
    var i = 0;
    var el = document.createElement('div');
    el.className = 'talk';
    el.innerHTML = '<canvas width="208" height="208"></canvas><div><div class="who"></div><div class="say"></div></div><div class="next">▼ クリック</div>';
    var sk = btn('とばす', 'small skip', function () { finish(); });
    el.appendChild(sk);
    ov.appendChild(el);
    var cvs = el.querySelector('canvas');
    app.talk = { el: el, cv: cvs, who: null };
    function show() {
      var ln = lines[i];
      var who = ln[0];
      app.talk.who = who;
      el.querySelector('.who').textContent = who === 'kochi' ? 'コチ（懐中時計）' : (app.floor.boss ? '零時' : app.floor.cap + '（第' + KANJI[app.floor.hour] + '刻の隊長）');
      el.querySelector('.say').innerHTML = esc(ln[1]);
      sfx('tick');
    }
    function finish() { popLayer(el); app.talk = null; done(); }
    el.addEventListener('click', function () { unlockAudio(); i++; if (i >= lines.length) finish(); else show(); });
    app.talk.next = function () { i++; if (i >= lines.length) finish(); else show(); };
    app.talk.finish = finish;
    show();
  }
  function drawTalkPortrait(t) {
    if (!app.talk) return;
    var c = app.talk.cv, g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 104, 104);
    if (app.talk.who === 'kochi') {
      Art.kochi(g, 52, 56, 30, t);
    } else {
      var cu = null;
      for (var i = 0; i < app.S.units.length; i++) { var u = app.S.units[i]; if (u.cap || u.k === 'boss') { cu = u; break; } }
      if (!cu) return;
      g.save();
      if (cu.k === 'boss') Art.boss(g, 52, 142, 0.72, { t: t, face: 2 });
      else Art.soldier(g, 52, 136, 0.98, { kind: cu.k, cap: true, t: t, face: 2, seed: 1 });
      g.restore();
    }
  }

  // ---------------------------------------------------------------- 板（HUD）
  function refresh() {
    if (app.scene !== 'play') return;
    var f = app.floor, S = app.S;
    $('ftHour').textContent = '第' + KANJI[f.hour] + '刻';
    $('ftName').textContent = f.name;
    $('goal').textContent = f.boss ? '零時を倒す' : '冠の隊長を倒す';
    var caps = S.units.filter(function (u) { return (u.cap || u.k === 'boss'); });
    var shownS = (app.mode === 'anim' && app.pb) ? null : (app.pv ? app.pv.pre.S : S);
    $('capInfo').innerHTML = caps.map(function (u) {
      var hp = u.hp;
      if (app.mode === 'anim' && app.pb) { var pu = app.pb.u(u.id); hp = pu ? pu.hp : u.hp; }
      var pips = '';
      for (var k = 0; k < u.mhp; k++) pips += '<i class="pip' + (k < hp ? '' : ' off') + '"></i>';
      return '<div>' + esc(nameOf(u)) + '<span class="pips">' + pips + '</span>' + (u.alive ? '' : ' 撃破') + '</div>';
    }).join('');
    var th = R.thiefOf(S);
    var thp = th.hp;
    if (app.mode === 'anim' && app.pb) thp = app.pb.u(th.id).hp;
    var hh = '';
    for (var j = 0; j < th.mhp; j++) hh += '<div class="watch' + (j < thp ? '' : ' off') + '"></div>';
    $('thiefHp').innerHTML = hh;
    $('turnInfo').innerHTML = '<b>' + S.turn + '</b>手 ／ 定刻は' + f.par + '手以内';
    var rec = SAVE.rec[f.id] || { medals: {} };
    var tr = R.TRICKS[f.trick];
    var tl = tr ? tr.label : '';
    if (f.boss) tl = tl.replace(/隊長/g, '零時');
    var meds = [
      ['定', '定刻：' + f.par + '手以内で勝つ', rec.medals.par],
      ['無', '無傷：一度も被弾せずに勝つ', rec.medals.nodmg],
      ['妙', '妙技：' + tl, rec.medals.trick]
    ];
    $('medals').innerHTML = meds.map(function (m) {
      return '<li class="' + (m[2] ? 'got' : '') + '"><span class="medal' + (m[2] ? ' got' : '') + '">' + m[0] + '</span>' + esc(m[1]) + '</li>';
    }).join('');
    var idle = app.mode === 'idle';
    $('btnUndo').disabled = !(app.hist.length && (idle || app.mode === 'lose'));
    $('btnRetry').disabled = !(S.turn > 0 && (idle || app.mode === 'lose'));
    $('btnWait').disabled = !idle;
    $('btnHint').disabled = !(idle && f.hints && f.hints.length);
    $('btnHint').innerHTML = 'ヒント' + (f.hints ? '（' + app.hintN + '/' + f.hints.length + '）' : '') + '<kbd>H</kbd>';
    $('btnSound').textContent = SAVE.set.mute ? '音：切' : '音：入';
    renderTimeline(shownS);
    renderDetail();
    renderMsg();
  }

  function aimText(X, e) {
    var info = V.aimInfo(X, e);
    if (!info) return '';
    var me = function (u) {
      if (u && u.k === 'thief') return '<span class="me">怪盗</span>';
      if (u && (u.cap || u.k === 'boss')) return '<span class="capt">' + esc(nameOf(u, true)) + '</span>';
      return esc(nameOf(u, true));
    };
    if (info.tech === 'bomb') {
      if (!info.target) return '盤の外へ（不発）';
      if (!info.hits.length) return '十字の爆風（だれもいない）';
      return '十字の爆風 → ' + info.hits.map(me).join('・');
    }
    if (!info.hit) return info.stop === 'pillar' ? '柱に当たる（空振り）' : '空振り';
    if (info.tech === 'hook') return me(info.hit) + 'を引き寄せる';
    if (info.tech === 'swap') return me(info.hit) + 'と入れかわる';
    if (info.tech === 'thrust') return me(info.hit) + 'を突く';
    return me(info.hit) + 'に当たる';
  }

  // 行動順の札。札は手番の始めにいる敵の分だけ出し、見通し中は「怪盗の手のあと」の位置で狙いを書く
  function renderTimeline() {
    var el = $('timeline');
    var anim = app.mode === 'anim' && app.pb;
    var cur = anim ? app.prevS : app.S;
    var X = (!anim && app.pv) ? app.pv.pre.S : cur;
    var list = R.enemies(cur);
    var robbedId = null;
    if (anim && app.lastAct && app.lastAct.type === 'steal') robbedId = app.lastAct.target;
    else if (!anim && app.pv && app.pv.a.type === 'steal') robbedId = app.pv.a.target;
    else if (!anim && app.sel != null) robbedId = app.sel;
    $('tlNote').textContent = (!anim && app.pv) ? '怪盗の手のあと、①から順に動く' : '①から順に動く';
    var html = list.map(function (e) {
      var e2 = R.byId(X, e.id);
      var gone = anim ? !(app.pb.u(e.id) || {}).alive : !e2.alive;
      var cls = 'card';
      if (e.id === robbedId) cls += ' robbed';
      else if (gone) cls += ' gone';
      if (app.sel === e.id) cls += ' sel';
      if (app.hovEnemy === e.id) cls += ' hov';
      if (anim && app.tl) {
        if (app.tl.acting === e.id) cls += ' acting';
        else if (app.tl.done[e.id]) cls += ' done';
      }
      var it = e.intent;
      var plan = it ? esc(techName(it.tech)) + '<span class="arrow">' + ARW[it.dir] + '</span> ' + aimText(anim ? cur : X, anim ? e : e2) : '';
      var tgt;
      if (e.id === robbedId) tgt = '<s>' + plan + '</s><br>盗まれて技を出せない';
      else if (gone) tgt = '<b>' + (anim ? '倒れて動かない' : '怪盗の手で倒れ、動かない') + '</b>';
      else tgt = plan;
      var nm = e.cap || e.k === 'boss' ? '<span class="cap">♛ ' + esc(nameOf(e)) + '</span>' : esc(nameOf(e));
      return '<div class="' + cls + '" data-id="' + e.id + '"><div class="ord">' + e.o + '</div>' +
        '<div class="seal' + (app.sel === e.id || e.id === robbedId ? ' gold' : '') + '">' + (it ? R.TECH[it.tech].glyph : '・') + '</div>' +
        '<div class="cinfo"><div class="cname">' + nm + '</div><div class="tgt">' + tgt + '</div></div></div>';
    }).join('');
    if (!list.length) html = '<div style="font-size:13px;color:#aaa">動ける敵はいない</div>';
    else if (list.length >= 2) html += '<div class="tlnote">札の狙いは、いまの位置から見たもの。先に動く敵の技で位置が変わると、あとの敵の狙いも変わる。</div>';
    el.innerHTML = html;
  }

  function renderDetail() {
    var el = $('detail');
    var S = app.pv ? app.pv.pre.S : app.S;
    var id = app.hovEnemy != null ? app.hovEnemy : app.sel;
    var u = id != null ? R.byId(S, id) : null;
    if (u && u.alive && u.k !== 'thief') {
      var K = R.KIND[u.k];
      var h = '<h4>' + (u.intent ? '<span class="seal" style="width:26px;height:26px;flex-basis:26px;font-size:15px">' + R.TECH[u.intent.tech].glyph + '</span>' : '') + esc(nameOf(u)) + '</h4>';
      if (u.mhp > 1) h += '<div class="sub">体力 ' + u.hp + ' / ' + u.mhp + '</div>';
      if (u.intent) {
        var T = R.TECH[u.intent.tech];
        h += '<p><b>次の技：' + esc(T.name) + '（' + DIRN[u.intent.dir] + '）</b><br>' + esc(T.desc) + '</p>';
      }
      h += '<p class="sub">' + esc(K.rule || '') + '</p>';
      el.innerHTML = h;
      return;
    }
    var f = app.floor;
    var parts = [];
    if (app.hintN > 0) {
      parts.push('<h4>ヒント</h4>' + f.hints.slice(0, app.hintN).map(function (s, i) { return '<p>' + (i + 1) + '. ' + esc(s) + '</p>'; }).join(''));
    } else if (f.learn) {
      parts.push('<h4><span class="seal gold" style="width:26px;height:26px;flex-basis:26px;font-size:15px">' + esc(f.learn.glyph) + '</span>この刻の新要素：' + esc(f.learn.title) + '</h4><p>' + esc(f.learn.text) + '</p>');
    } else {
      parts.push('<h4>心得</h4><p>敵や行動順の札にマウスを合わせると、くわしい説明が出ます。困ったら<b>一手戻す</b>で何度でも試せます。</p>');
    }
    el.innerHTML = parts.join('');
  }

  // 吹き出し
  function renderMsg() {
    var el = $('msgText');
    if (app.scene !== 'play') return;
    if (app.mode === 'anim') { el.innerHTML = (app.animMsg || '……') + '<br><span class="dim">クリック・Spaceで早送り　／　F：演出の速さ（いまは' + spdName() + '）</span>'; return; }
    if (app.mode === 'intro') { el.innerHTML = '<span class="dim">第' + KANJI[app.floor.hour] + '刻、' + esc(app.floor.name) + '。</span>'; return; }
    if (app.mode === 'victory' || app.mode === 'clear' || app.mode === 'lose') { el.innerHTML = app.turnMsg || ''; return; }
    if (app.mode !== 'idle') return;
    if (app.pv) { el.innerHTML = describePreview(app.pv); return; }
    if (app.sel != null) {
      var e = R.byId(app.S, app.sel);
      el.innerHTML = esc(nameOf(e)) + 'の<span class="gold">【' + esc(techName(e.intent.tech)) + '】</span>を盗む。<b>使う向き</b>のマスにマウスを合わせて、クリックで決定。<br><span class="dim">怪盗のまわりの金の矢印、またはその方向のマス／キーボードは矢印キー　右クリック・Escで取り消し</span>';
      return;
    }
    if (app.hovEnemy != null) {
      var u = R.byId(app.S, app.hovEnemy);
      if (u && u.intent) {
        el.innerHTML = esc(nameOf(u)) + '：<b>' + esc(techName(u.intent.tech)) + '（' + DIRN[u.intent.dir] + '）</b> → ' + aimText(app.S, u) + '<br><span class="dim">クリックでこの技を盗む（この敵はこの手番、技を出せなくなる）</span>';
        return;
      }
    }
    if (app.turnMsg) { el.innerHTML = app.turnMsg; return; }
    if (app.fid <= 3 && app.S.turn === 0) {
      el.innerHTML = '<b>敵をクリック</b>すると、その敵の技を盗めます。<span class="dim">となりのマスをクリックで移動、［見送る］で何もしない。予告の赤い線と照準をよく見て。</span>';
    } else {
      el.innerHTML = '<span class="dim">敵をクリック：技を盗む　／　となりのマス：移動　／　見送る　　数字キー1〜9で敵を選ぶこともできます</span>';
    }
  }

  function describePreview(pv) {
    var a = pv.a, S = app.S;
    var head = '';
    if (a.type === 'move') head = '<b>' + DIRN[a.dir] + 'へ1マス移動</b>';
    else if (a.type === 'wait') head = '<b>見送る</b>（なにもしない）';
    else {
      var e = R.byId(S, a.target);
      head = esc(nameOf(e)) + 'の<span class="gold">【' + esc(techName(e.intent.tech)) + '】</span>を<b>' + DIRN[a.dir] + '</b>へ：';
      var eff = effectText(pv.pre.ev, S);
      head += eff || '空振り';
      head += '<span class="dim">　' + esc(nameOf(e)) + 'の攻撃は止まる</span>';
    }
    var tail;
    if (pv.winNow) tail = '<span class="gold">★ 怪盗の一撃で決着！</span>';
    else if (pv.lose) tail = '<span class="warn">⚠ この手だと、手番の終わりまでに怪盗は倒れる（' + srcText(pv.src) + '）</span>';
    else if (pv.dmg > 0) tail = '<span class="warn">⚠ この手番の終わりまでに、怪盗は ' + pv.dmg + ' ダメージ（' + srcText(pv.src) + '）</span>';
    else tail = '<span class="ok">✓ この手番の終わりまで、怪盗は無傷</span>';
    if (!pv.winNow) {
      var aims = capAims(pv.pre.S);
      if (aims) tail += '　<span class="capt">' + aims + '</span>';
    }
    var how = app.kAct ? '<span class="dim">（同じキーかEnterで決定）</span>' : '<span class="dim">（クリックで決定）</span>';
    return head + '<br>' + tail + ' ' + how;
  }
  // 怪盗の手のあとの盤で、隊長（零時）を狙っている敵の攻撃（予告のまま。敵どうしの連鎖の結末は計算しない）
  function capAims(X) {
    var out = [];
    R.enemies(X).forEach(function (e) {
      if (!e.alive || e.robbed || !e.intent) return;
      var info = V.aimInfo(X, e);
      if (!info) return;
      var hits = info.tech === 'bomb' ? (info.hits || []) : (info.hit ? [info.hit] : []);
      if (hits.some(function (u) { return u.cap || u.k === 'boss'; })) out.push((CIRC[e.o] || e.o) + techName(e.intent.tech));
    });
    if (!out.length) return '';
    var cs = R.enemies(X).filter(function (u) { return u.alive && (u.cap || u.k === 'boss'); });
    var who = app.floor.boss ? '零時' : '隊長';
    return who + (cs.length === 1 ? '（残り' + cs[0].hp + '）' : '') + 'を狙う攻撃：' + out.join('・');
  }
  function srcText(src) {
    var seen = {}, out = [];
    src.forEach(function (id) {
      if (seen[id]) return; seen[id] = 1;
      var u = R.byId(app.S, id);
      if (!u) return;
      out.push(u.k === 'keg' ? '火薬樽' : (CIRC[u.o] || u.o));
    });
    return out.length ? out.join('') + 'の攻撃' : '巻きぞえ';
  }
  function effectText(ev, S) {
    var dm = {}, order = [], extra = [];
    ev.forEach(function (e) {
      var u = e.u != null ? R.byId(S, e.u) : null;
      if (e.t === 'dmg') { if (!dm[e.u]) { dm[e.u] = 0; order.push(e.u); } dm[e.u] += e.n; }
      if (e.t === 'die' && u && u.k !== 'keg') extra.push(esc(nameOf(u, true)) + 'を撃破');
      if (e.t === 'push') extra.push(esc(nameOf(u, true)) + 'を押し出す');
      if (e.t === 'pull') extra.push(esc(nameOf(u, true)) + 'を引き寄せる');
      if (e.t === 'fall') extra.push(esc(nameOf(u, true)) + 'が奈落へ');
      if (e.t === 'swapped') { var b = R.byId(S, e.b); extra.push(esc(nameOf(b, true)) + 'と入れかわる'); }
      if (e.t === 'keg') extra.push('火薬樽が爆発');
    });
    var parts = order.map(function (id) { var u = R.byId(S, id); return (u.k === 'thief' ? '<span class="warn">怪盗</span>' : esc(nameOf(u, true))) + 'に' + dm[id]; });
    var s = parts.length ? parts.join('、') + 'ダメージ' : '';
    var ex = extra.filter(function (x, i) { return extra.indexOf(x) === i; });
    if (ex.length) s += (s ? '、' : '') + ex.join('、');
    return s;
  }

  // ---------------------------------------------------------------- プレビュー
  function sameAct(a, b) {
    if (!a || !b) return a === b;
    return a.type === b.type && a.dir === b.dir && a.target === b.target;
  }
  function setPreview(a) {
    if (sameAct(a, app.pv ? app.pv.a : null)) return;
    if (!a || !R.legal(app.S, a)) {
      if (app.pv) { app.pv = null; refresh(); }
      return;
    }
    var pre = R.step(app.S, a, { playerOnly: true });
    var full = R.step(app.S, a);
    if (!pre || !full) { app.pv = null; refresh(); return; }
    var th = R.thiefOf(app.S);
    var dmg = 0, src = [];
    full.ev.forEach(function (e) { if (e.t === 'dmg' && e.u === th.id) { dmg += e.n; if (e.by != null) src.push(e.by); } });
    app.pv = { a: a, pre: pre, full: full, dmg: dmg, src: src, lose: full.S.status === 'lose', winNow: pre.S.status === 'win' };
    sfx('aim');
    refresh();
  }
  function curAct() { return app.kAct || app.mAct; }
  function updatePreview() { setPreview(curAct()); }

  // ---------------------------------------------------------------- 入力（盤）
  // 盗んだ技の向きを選ぶ金の矢印の位置。上向きは、怪盗の頭と体力の点に重ならないよう頭の上に出す
  function arrowPos(th, d) {
    var p = V.proj(th.x + 0.5 + R.DX[d], th.y + 0.5 + R.DY[d]);
    if (d === 0) {
      var f = V.footC(th.x, th.y);
      var top = f.y - V.headH(th) * f.s * 0.9 - 34;
      if (p.y > top) p = { x: p.x, y: top, s: p.s };
    }
    return p;
  }
  // 手前のマスの人形や柱にほぼ隠れてしまうもの（人形や柱のうしろの火薬樽、零時のうしろの兵）は、半透明で手前に重ねて見せる
  function drawHidden(X, t) {
    for (var i = 0; i < X.units.length; i++) {
      var u = X.units[i];
      if (!u.alive || u.y >= 4) continue;
      var front = null;
      for (var j = 0; j < X.units.length; j++) {
        var w = X.units[j];
        if (w.alive && w.x === u.x && w.y === u.y + 1) front = w;
      }
      var pillar = X.map[u.y + 1].charAt(u.x) === '#';
      var hides = (u.k === 'keg' && (pillar || (front && front.k !== 'keg'))) || (front && front.k === 'boss');
      if (!hides) continue;
      var g = {};
      for (var k in u) g[k] = u[k];
      g.alpha = 0.5;
      V.drawUnit(ctx, g, t, {});
    }
  }
  function dirFromMouse(m, th) {
    // 金の矢印
    for (var d = 0; d < 4; d++) {
      var p = arrowPos(th, d);
      if (Math.hypot(m.x - p.x, (m.y - p.y) * 1.3) < 34) return d;
    }
    // 怪盗と縦か横に並んだマス（盤のすぐ外の1マス分も含める。端にいるときの外向きの技のため）
    var q = V.unproj(m.x, m.y);
    var gx = Math.floor(q.fx), gy = Math.floor(q.fy);
    if (gx < -1 || gy < -1 || gx > R.W || gy > R.H) return null;
    if (gx === th.x && gy !== th.y) return gy < th.y ? 0 : 2;
    if (gy === th.y && gx !== th.x) return gx > th.x ? 1 : 3;
    return null;
  }

  // 上へ移動する矢印（怪盗の頭の上。上のマスのふちにかかるので、矢印の上半分を指しても上へ動けるようにする）
  function nearUpArrow(m, S, th) {
    if (!R.isFree(S, th.x, th.y - 1)) return false;
    var p = arrowPos(th, 0);
    return Math.hypot(m.x - p.x, (m.y - p.y) * 1.3) < 20;
  }
  function onMouseMove(ev) {
    app.mouse = toLogical(ev);
    if (app.scene !== 'play' || app.mode !== 'idle') { cv.style.cursor = 'default'; return; }
    app.kAct = null;
    hoverAt(app.mouse);
  }
  function hoverAt(m) {
    var S = app.S, th = R.thiefOf(S);
    var hovE = null, act = null, cursor = 'default';
    if (app.sel != null) {
      var d = dirFromMouse(m, th);
      if (d != null) { act = { type: 'steal', target: app.sel, dir: d }; cursor = 'pointer'; }
      else {
        var u2 = V.unitAt(S.units, m.x, m.y);
        if (u2 && u2.k !== 'thief' && u2.intent) { hovE = u2.id; cursor = 'pointer'; }
      }
    } else if (nearUpArrow(m, S, th)) {
      act = { type: 'move', dir: 0 }; cursor = 'pointer';
    } else {
      var u = V.unitAt(S.units, m.x, m.y);
      if (u && u.k !== 'thief' && u.intent) { hovE = u.id; cursor = 'pointer'; }
      else if (!u || u.k === 'thief') {
        var c = V.cellAt(m.x, m.y);
        if (c) {
          var dx = c[0] - th.x, dy = c[1] - th.y;
          if (Math.abs(dx) + Math.abs(dy) === 1 && R.isFree(S, c[0], c[1])) {
            act = { type: 'move', dir: dy < 0 ? 0 : dx > 0 ? 1 : dy > 0 ? 2 : 3 };
            cursor = 'pointer';
          }
        }
      } else if (u && u.k === 'keg') {
        hovE = null;
      }
    }
    cv.style.cursor = cursor;
    var changed = hovE !== app.hovEnemy;
    app.hovEnemy = hovE;
    if (!app.waitHover) app.mAct = act;
    updatePreview();
    if (changed) refresh();
  }

  function onMouseDown(ev) {
    unlockAudio();
    var m = toLogical(ev);
    app.mouse = m;
    if (ev.button === 2) { cancelSel(); return; }
    if (ev.button !== 0) return;
    if (app.scene === 'play') {
      if (app.mode === 'anim') { app.ff = true; return; }
      if (app.mode === 'victory') { if (app.vic) app.vic.t = Math.max(app.vic.t, 2.3); return; }
      if (app.mode === 'intro' && app.talk) { app.talk.next(); return; }
      if (app.mode !== 'idle') return;
      app.kAct = null;
      hoverAt(m);
      var S = app.S, th = R.thiefOf(S);
      if (app.sel != null) {
        if (app.mAct && app.mAct.type === 'steal') { commit(app.mAct); return; }
        var u = V.unitAt(S.units, m.x, m.y);
        if (u && u.k !== 'thief' && u.intent && u.id !== app.sel) { select(u.id); return; }
        cancelSel();
        return;
      }
      if (nearUpArrow(m, S, th)) { commit({ type: 'move', dir: 0 }); return; }
      var u1 = V.unitAt(S.units, m.x, m.y);
      if (u1 && u1.k !== 'thief' && u1.intent) { select(u1.id); return; }
      if (app.mAct && app.mAct.type === 'move') { commit(app.mAct); return; }
      if (u1 && u1.k === 'thief') { flashMsg('怪盗です。敵をクリックして技を盗むか、となりのマスへ移動しましょう。'); return; }
    } else if (app.scene === 'ending') {
      endingClick();
    }
  }

  function select(id) {
    var u = R.byId(app.S, id);
    if (!u || !u.intent || !u.alive) return;
    if (app.sel === id) { cancelSel(); return; }
    app.sel = id; app.mAct = null; app.kAct = null; app.pv = null;
    sfx('select');
    if (app.mouse) hoverAt(app.mouse);
    refresh();
  }
  function cancelSel() {
    if (app.sel == null && !app.pv && !app.kAct) return false;
    app.sel = null; app.mAct = null; app.kAct = null; app.pv = null;
    sfx('cancel');
    refresh();
    return true;
  }
  function flashMsg(html) { $('msgText').innerHTML = html; }

  function toLogical(ev) {
    var r = cv.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
  }

  cv.addEventListener('mousemove', onMouseMove);
  cv.addEventListener('mousedown', onMouseDown);
  // マウスが盤の画面から出たら（左右の板やボタンの上へ移ったときも）、古い位置の見通しを残さない
  cv.addEventListener('mouseleave', function () {
    app.mouse = null;
    if (app.scene !== 'play' || app.mode !== 'idle') return;
    var ch = app.hovEnemy != null;
    app.hovEnemy = null;
    if (!app.waitHover) app.mAct = null;
    updatePreview();
    if (ch) refresh();
  });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // 行動順の札
  $('timeline').addEventListener('mouseover', function (e) {
    var c = e.target.closest('.card');
    if (!c || app.mode !== 'idle') return;
    var id = +c.getAttribute('data-id');
    if (app.hovEnemy !== id) { app.hovEnemy = id; renderDetail(); renderMsg(); markCards(); }
  });
  $('timeline').addEventListener('mouseleave', function () { if (app.mode === 'idle') { app.hovEnemy = null; renderDetail(); renderMsg(); markCards(); } });
  $('timeline').addEventListener('click', function (e) {
    var c = e.target.closest('.card');
    if (!c || app.mode !== 'idle') return;
    unlockAudio();
    select(+c.getAttribute('data-id'));
  });
  function markCards() {
    var cs = $('timeline').querySelectorAll('.card');
    for (var i = 0; i < cs.length; i++) cs[i].classList.toggle('hov', +cs[i].getAttribute('data-id') === app.hovEnemy);
  }

  // 左の板のボタン
  $('btnWait').addEventListener('click', function () { this.blur(); unlockAudio(); if (app.mode === 'idle') commit({ type: 'wait' }); });
  $('btnWait').addEventListener('mouseenter', function () { if (app.mode !== 'idle') return; app.waitHover = true; app.sel = null; app.mAct = { type: 'wait' }; updatePreview(); refresh(); });
  $('btnWait').addEventListener('mouseleave', function () { app.waitHover = false; if (app.mode === 'idle') { app.mAct = null; updatePreview(); refresh(); } });
  $('btnUndo').addEventListener('click', function () { this.blur(); undo(); });
  $('btnRetry').addEventListener('click', function () { this.blur(); retry(); });
  $('btnHint').addEventListener('click', function () { this.blur(); hint(); });
  $('btnMenu').addEventListener('click', function () { this.blur(); unlockAudio(); showMenu(); });
  $('btnHelp').addEventListener('click', function () { this.blur(); unlockAudio(); showHelp(); });
  $('btnSound').addEventListener('click', function () { this.blur(); unlockAudio(); setMute(!SAVE.set.mute); });

  // キーボード
  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === ' ' || k.indexOf('Arrow') === 0) e.preventDefault();
    unlockAudio();
    if (k === 'm' || k === 'M') { setMute(!SAVE.set.mute); return; }
    if (app.modal) {
      if (k === 'Escape') app.modal();
      return;
    }
    if (app.scene === 'story') { if (k === 'Enter' || k === ' ') { app.storyI++; renderStory(); } if (k === 'Escape') { app.storyI = STORY.length; renderStory(); } return; }
    if (app.scene === 'ending') { if (k === 'Enter' || k === ' ') endingClick(); return; }
    if (app.scene !== 'play') return;
    if (k === 'f' || k === 'F') { toggleSpeed(); if (app.mode === 'anim') renderMsg(); else flashMsg('演出の速さ：' + spdName()); return; }
    if (app.mode === 'intro' && app.talk) { if (k === 'Enter' || k === ' ') app.talk.next(); if (k === 'Escape') app.talk.finish(); return; }
    if (app.mode === 'anim') { if (k === ' ' || k === 'Enter') app.ff = true; return; }
    if (app.mode === 'victory') { if (app.vic) app.vic.t = Math.max(app.vic.t, 2.3); return; }
    if (app.mode === 'clear') { if (k === 'Enter') nextFloor(); if (k === 'z' || k === 'Z' || k === 'Backspace') undo(); return; }
    if (app.mode === 'lose') { if (k === 'z' || k === 'Z' || k === 'Backspace' || k === 'Enter') undo(); if (k === 'r' || k === 'R') retry(); return; }
    if (app.mode !== 'idle') return;
    if (k === 'z' || k === 'Z' || k === 'Backspace') { undo(); return; }
    if (k === 'r' || k === 'R') { retry(); return; }
    if (k === 'h' || k === 'H') { hint(); return; }
    if (k === 'Escape') { if (!cancelSel()) showMenu(); return; }
    if (/^[1-9]$/.test(k)) {
      var o = +k;
      var es = R.enemies(app.S).filter(function (u) { return u.o === o && u.intent; });
      if (es.length) select(es[0].id);
      return;
    }
    var dmap = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3 };
    if (dmap[k] != null) {
      var d = dmap[k];
      var act = app.sel != null ? { type: 'steal', target: app.sel, dir: d } : { type: 'move', dir: d };
      if (!R.legal(app.S, act)) { sfx('cancel'); flashMsg('<span class="warn">そちらへは動けない。</span><span class="dim">（壁・柱・穴・ほかの兵）</span>'); return; }
      if (app.kAct && sameAct(app.kAct, act)) { commit(act); return; }
      app.kAct = act; updatePreview();
      return;
    }
    if (k === 'Enter' || k === ' ') {
      if (app.kAct) { commit(app.kAct); return; }
      if (app.pv && app.mAct) { commit(app.mAct); return; }
      if (k === ' ') { app.kAct = { type: 'wait' }; updatePreview(); }
      return;
    }
  });

  // ---------------------------------------------------------------- 手番の実行
  var hooks = {
    banner: function (txt) {
      var b = $('banner'); b.textContent = txt; b.classList.add('on');
      clearTimeout(hooks._bt); hooks._bt = setTimeout(function () { b.classList.remove('on'); }, 420 * speed() + 120);
    },
    shake: function (n) { app.shake = Math.max(app.shake, n); },
    onAct: function (e) {
      if (!app.tl) return;
      if (app.tl.acting != null) app.tl.done[app.tl.acting] = true;
      app.tl.acting = e.u;
      if (e.t === 'act') {
        var u = app.pb.u(e.u);
        app.animMsg = esc(nameOf(u)) + 'の<b>' + esc(techName(e.tech)) + '</b>！';
      } else {
        app.animMsg = '<span class="gold">' + esc(nameOf(app.pb.u(e.u))) + 'は技を盗まれて、この手番の技は出せない。</span>';
      }
      renderTimeline(null); renderMsg();
    },
    onDmg: function () { refreshHpOnly(); },
    onSteal: function (e) {
      var u = app.pb.u(e.from);
      app.animMsg = '<span class="gold">' + esc(nameOf(u)) + 'の【' + esc(techName(e.tech)) + '】をいただき！</span>';
      renderMsg();
    }
  };
  function refreshHpOnly() {
    var th = app.pb ? app.pb.u(R.thiefOf(app.S).id) : null;
    if (th) {
      var hh = '';
      for (var j = 0; j < th.mhp; j++) hh += '<div class="watch' + (j < th.hp ? '' : ' off') + '"></div>';
      $('thiefHp').innerHTML = hh;
    }
    var caps = app.S.units.filter(function (u) { return (u.cap || u.k === 'boss'); });
    $('capInfo').innerHTML = caps.map(function (u) {
      var pu = app.pb ? app.pb.u(u.id) : u;
      var pips = '';
      for (var k = 0; k < u.mhp; k++) pips += '<i class="pip' + (k < pu.hp ? '' : ' off') + '"></i>';
      return '<div>' + esc(nameOf(u)) + '<span class="pips">' + pips + '</span></div>';
    }).join('');
  }

  function commit(a) {
    if (app.mode !== 'idle' || !a || !R.legal(app.S, a)) return;
    var r = R.step(app.S, a);
    if (!r) return;
    app.hist.push(app.S); app.acts.push(a);
    app.prevS = app.S; app.nextS = r.S; app.lastEv = r.ev; app.lastAct = a;
    app.sel = null; app.pv = null; app.kAct = null; app.mAct = null; app.hovEnemy = null; app.waitHover = false;
    app.turnMsg = null;
    app.pb = new V.Player(app.S, r.ev, hooks);
    app.tl = { acting: null, done: {} };
    app.mode = 'anim'; app.ff = false;
    app.animMsg = a.type === 'move' ? '移動。' : a.type === 'wait' ? '見送り。' : '';
    SAVE.stats.turns++;
    cv.style.cursor = 'default';
    refresh();
  }

  function afterPlayback() {
    app.S = app.nextS;
    app.pb = null; app.tl = null; app.ff = false;
    $('banner').classList.remove('on');
    var st = app.S.status;
    app.turnMsg = turnSummary(app.lastEv, app.prevS);
    SAVE.cur = { fid: app.fid, acts: app.acts.slice() };
    if (st === 'win') { startVictory(); }
    else if (st === 'lose') { app.mode = 'lose'; sfx('lose'); setTimeout(showLose, 650); }
    else { app.mode = 'idle'; if (app.mouse) hoverAt(app.mouse); }
    save();
    refresh();
  }

  function turnSummary(ev, S) {
    var ff = 0, capD = 0, capT = 0, thD = 0, kills = [];
    var th = R.thiefOf(S);
    ev.forEach(function (e) {
      if (e.t === 'dmg') {
        var u = R.byId(S, e.u), b = e.by != null ? R.byId(S, e.by) : null;
        if (e.u === th.id) thD += e.n;
        else {
          if (u && (u.cap || u.k === 'boss')) { capD += e.n; if (e.by === th.id) capT += e.n; }
          if (b && b.k !== 'thief' && u && u.k !== 'keg') ff++;
        }
      }
      if (e.t === 'die') { var v = R.byId(S, e.u); if (v && v.k !== 'thief' && v.k !== 'keg' && !v.cap && v.k !== 'boss') kills.push(esc(nameOf(v))); }
    });
    var p = [];
    if (ff >= 2) p.push('<span class="gold">同士討ち ×' + ff + '！</span>');
    else if (ff === 1) p.push('<span class="gold">同士討ち！</span>');
    if (capD) p.push((app.floor.boss ? '零時' : '隊長') + 'に' + capD + 'ダメージ' + (capT && capT < capD ? '（怪盗の一撃' + capT + '・敵の攻撃' + (capD - capT) + '）' : ''));
    if (kills.length) p.push(kills.join('・') + 'が倒れた');
    if (thD) p.push('<span class="warn">怪盗が' + thD + 'ダメージを受けた</span>');
    if (!p.length) p.push('<span class="dim">静かな一手。次の予告を見よう。</span>');
    return p.join('　');
  }

  function undo() {
    if (app.mode === 'anim' || app.mode === 'victory' || app.mode === 'intro') return;
    if (!app.hist.length) return;
    closeModal();
    clearOv();
    app.S = app.hist.pop(); app.acts.pop();
    app.mode = 'idle'; app.sel = null; app.pv = null; app.kAct = null; app.mAct = null;
    app.turnMsg = '<span class="dim">一手戻した。</span>';
    SAVE.stats.undos++;
    SAVE.cur = { fid: app.fid, acts: app.acts.slice() }; save();
    V.clearFx();
    sfx('undo');
    if (app.mouse) hoverAt(app.mouse);
    refresh();
  }
  function retry() {
    if (app.mode === 'anim' || app.mode === 'victory' || app.mode === 'intro') return;
    closeModal();
    clearOv();
    app.S = app.S0; app.hist = []; app.acts = [];
    app.mode = 'idle'; app.sel = null; app.pv = null; app.kAct = null; app.mAct = null;
    app.turnMsg = '<span class="dim">はじめからやり直し。</span>';
    SAVE.stats.retries++;
    SAVE.cur = { fid: app.fid, acts: [] }; save();
    V.clearFx();
    sfx('undo');
    refresh();
  }
  function hint() {
    var f = app.floor;
    if (app.mode !== 'idle' || !f.hints) return;
    if (app.hintN < f.hints.length) app.hintN++;
    sfx('ui');
    app.turnMsg = '<span class="gold">ヒント' + app.hintN + '：</span>' + esc(f.hints[app.hintN - 1]);
    app.hovEnemy = null;
    refresh();
  }

  // ---------------------------------------------------------------- 勝利
  function startVictory() {
    app.mode = 'victory';
    var cap = null;
    for (var i = app.lastEv.length - 1; i >= 0; i--) {
      var e = app.lastEv[i];
      if (e.t === 'die') { var u = R.byId(app.S, e.u); if (u && (u.cap || u.k === 'boss')) { cap = u; break; } }
    }
    var f = cap ? V.footC(cap.x, cap.y) : { x: 640, y: 360 };
    app.vic = { t: 0, x: f.x, y: f.y - 70, hour: app.floor.hour, set: false };
    sfx('win');
    // 記録
    var S = app.S, fl = app.floor;
    var m = { par: S.turn <= fl.par, nodmg: S.st.dmg === 0, trick: !!(R.TRICKS[fl.trick] && R.TRICKS[fl.trick].test(S)) };
    var rec = SAVE.rec[fl.id] || (SAVE.rec[fl.id] = { medals: {}, best: null, bestDmg: null, clears: 0 });
    var newly = {};
    ['par', 'nodmg', 'trick'].forEach(function (k) { if (m[k] && !rec.medals[k]) { rec.medals[k] = true; newly[k] = true; } });
    var firstClear = !SAVE.cleared[fl.id];
    rec.best = rec.best == null ? S.turn : Math.min(rec.best, S.turn);
    rec.bestDmg = rec.bestDmg == null ? S.st.dmg : Math.min(rec.bestDmg, S.st.dmg);
    rec.clears++;
    SAVE.cleared[fl.id] = true;
    SAVE.cur = { fid: fl.id < 12 ? fl.id + 1 : 12, acts: [] };
    save();
    app.result = { m: m, newly: newly, turns: S.turn, dmg: S.st.dmg, ff: S.st.ff, firstClear: firstClear };
  }

  function showClear() {
    app.mode = 'clear';
    var fl = app.floor, r = app.result;
    sfx('clear');
    var tr = R.TRICKS[fl.trick];
    var tl = tr ? tr.label : '';
    if (fl.boss) tl = tl.replace(/隊長/g, '零時');
    var rec = SAVE.rec[fl.id];
    function mc(key, g, label) {
      var got = r.m[key], had = rec.medals[key];
      return '<div class="mcard' + (had ? ' got' : '') + '"><div class="medal' + (had ? ' got' : '') + '">' + g + '</div>' + esc(label) +
        (r.newly[key] ? '<br><span class="new">NEW</span>' : (got ? '<br><span style="color:#9fe3b8">達成</span>' : (had ? '<br><span style="opacity:.7">獲得ずみ</span>' : '<br><span style="opacity:.6">未獲得</span>'))) + '</div>';
    }
    var L = layer('dim', '<div class="box clear fadein"><h2>第' + KANJI[fl.hour] + '刻、取り返した！</h2>' +
      '<div class="num mincho">' + ROMAN[fl.hour] + '</div>' +
      '<div class="line">' + esc((fl.boss ? '零時' : fl.cap) + '「' + fl.win + '」') + '</div>' +
      '<div class="stats"><span>手数<b>' + r.turns + '</b>（定刻 ' + fl.par + '）</span><span>被弾<b>' + r.dmg + '</b></span><span>同士討ち<b>' + r.ff + '</b></span></div>' +
      '<div class="mrow">' + mc('par', '定', '定刻：' + fl.par + '手以内') + mc('nodmg', '無', '無傷') + mc('trick', '妙', '妙技：' + tl) + '</div>' +
      (rec.medals.par && rec.medals.nodmg && rec.medals.trick ? '<p class="mnote">この刻の勲章は、すべてそろった。</p>' :
        '<p class="mnote">勲章は一度取れば消えない。残りの勲章は、一手戻したり最初から挑んだりして、別の手順で狙える。</p>') +
      '<div class="row"></div></div>');
    var row = L.querySelector('.row');
    if (fl.id < 12) row.appendChild(btn('次の刻へ ▶<kbd>Enter</kbd>', 'primary', function () { nextFloor(); }));
    else row.appendChild(btn('時計を動かす ▶<kbd>Enter</kbd>', 'primary', function () { startEnding(); }));
    row.appendChild(btn('一手戻して試す<kbd>Z</kbd>', '', function () { undo(); }));
    row.appendChild(btn('最初から挑む', '', function () { clearOv(); app.mode = 'idle'; retry(); }));
    row.appendChild(btn('刻の文字盤へ', '', function () { showDial(); }));
    refresh();
  }
  function nextFloor() {
    if (app.fid >= 12) { startEnding(); return; }
    startFloor(app.fid + 1, {});
  }

  function showLose() {
    if (app.mode !== 'lose') return;
    var th = R.thiefOf(app.prevS);
    var src = [];
    app.lastEv.forEach(function (e) { if (e.t === 'dmg' && e.u === th.id && e.by != null) src.push(e.by); });
    var names = [];
    src.forEach(function (id) { var u = R.byId(app.prevS, id); if (u) { var n = u.k === 'keg' ? '火薬樽の爆発' : nameOf(u) + 'の' + techName(u.intent ? u.intent.tech : ''); if (names.indexOf(n) < 0) names.push(n); } });
    var L = layer('dim', '<div class="box lose fadein"><h2>怪盗、つかまる……</h2><p>' + esc(names.join('、') || '敵の攻撃') + 'を受けてしまった。</p>' +
      '<p style="font-size:13px;color:#b8ad95">「大丈夫、時計の針は戻せるさ。一手戻して、別の手を試そう」― コチ</p><div class="row"></div></div>');
    var row = L.querySelector('.row');
    row.appendChild(btn('一手戻す<kbd>Z</kbd>', 'primary', function () { undo(); }));
    row.appendChild(btn('最初からやり直す<kbd>R</kbd>', '', function () { retry(); }));
    refresh();
  }

  // ---------------------------------------------------------------- メニュー・遊び方・設定
  function closeModal() { if (app.modalEl) { popLayer(app.modalEl); app.modalEl = null; } app.modal = null; }
  function modal(html, onClose) {
    closeModal();
    var L = layer('dim', html);
    app.modalEl = L;
    app.modal = function () { closeModal(); if (onClose) onClose(); };
    L.addEventListener('mousedown', function (e) { if (e.target === L) app.modal(); });
    return L;
  }
  function showMenu() {
    if (app.scene !== 'play' || app.mode === 'anim' || app.mode === 'victory') return;
    var L = modal('<div class="box" style="width:380px;text-align:center"><h2>メニュー</h2><div class="row" style="flex-direction:column;align-items:center"></div></div>');
    var row = L.querySelector('.row');
    row.appendChild(btn('つづける', 'primary', function () { closeModal(); }));
    row.appendChild(btn('遊び方', '', function () { showHelp(); }));
    row.appendChild(btn('設定', '', function () { showSettings(); }));
    row.appendChild(btn('この刻を最初から', '', function () { closeModal(); if (app.mode === 'intro' && app.talk) app.talk.finish(); retry(); }));
    row.appendChild(btn('刻の文字盤へ', '', function () { closeModal(); showDial(); }));
    row.appendChild(btn('タイトルへ', '', function () { closeModal(); showTitle(); }));
  }
  function showHelp() {
    var tech = ['thrust', 'shot', 'hook', 'bomb', 'swap'].map(function (k) {
      var T = R.TECH[k];
      return '<div class="tech"><span class="seal">' + T.glyph + '</span><div><b>' + T.name + '</b><br>' + esc(T.desc) + '</div></div>';
    }).join('');
    var L = modal('<div class="box help"><div class="helpHead"><h2>遊び方</h2><span class="row"></span></div><div class="cols"><div>' +
      '<h3>目的</h3><p>各階の<b>冠をかぶった隊長</b>を倒すと、その刻が文字盤に戻ります。十二の刻を取り返そう。各階の勲章（定刻・無傷・妙技）は一度取れば消えないので、別々の挑戦で集めてかまいません。</p>' +
      '<h3>1手番の流れ</h3><ul><li>怪盗が1つ行動する：<b>盗む</b>／<b>1マス移動</b>／<b>見送る</b></li><li>盗まれなかった敵が、<b>①から番号順に</b>予告どおり技を出す</li><li>敵が向き直り、次の予告が出る</li></ul>' +
      '<h3>盗む</h3><p>敵の頭上の印が<b>次に出す技</b>、床の赤い線と照準が<b>狙い先</b>。敵をクリックして向きをえらぶと、その技を<b>怪盗の位置から</b>使えます。盗まれた敵はその手番、技を出せません（手番の終わりの向き直りと、盾兵の一歩はあります）。</p>' +
      '<h3>残す</h3><p>敵の技は、線の先にいる<b>敵にも当たります</b>。止める攻撃と、あえて残す攻撃をえらぶのが腕の見せどころ。マウスを合わせて出る見通しは、<b>怪盗の手の結果</b>と<b>怪盗が受けるダメージ</b>まで。残した攻撃がだれに当たってどうなるかは、行動順を①から読もう。</p>' +
      '<h3>敵の向き直り</h3><ul><li>怪盗と<b>縦か横に並んだ</b>兵は、手番の終わりに怪盗の方を向く（並んでいなければそのまま）</li><li>盾兵は先に一歩近づく。爆弾兵は爆風に怪盗が入る向きを選ぶ</li></ul>' +
      '</div><div><h3>技</h3>' + tech +
      '<h3>操作</h3><ul><li>敵をクリック → 向きのマスをクリック：盗んで使う</li><li>となりのマスをクリック：移動　［見送る］：何もしない</li><li>マウスを合わせると結果の見通しが出ます</li><li>右クリック／<kbd>Esc</kbd>：取り消し</li><li><kbd>1</kbd>〜<kbd>9</kbd> 敵をえらぶ　<kbd>矢印</kbd> 向き・移動（同じキーで決定）</li><li><kbd>Space</kbd> 見送り　<kbd>Z</kbd> 一手戻す　<kbd>R</kbd> やり直す　<kbd>H</kbd> ヒント　<kbd>M</kbd> 音　<kbd>F</kbd> 演出の速さ</li><li>演出中のクリックで早送り</li></ul>' +
      '</div></div></div>');
    L.querySelector('.row').appendChild(btn('閉じる<kbd>Esc</kbd>', 'primary small', function () { closeModal(); }));
  }
  function showSettings() {
    var L = modal('<div class="box settings" style="width:460px"><h2>設定</h2>' +
      '<label><input type="checkbox" id="setMute"' + (SAVE.set.mute ? ' checked' : '') + '> 音を消す（M）</label>' +
      '<label>音量 <input type="range" id="setVol" min="0" max="1" step="0.05" value="' + SAVE.set.vol + '"></label>' +
      '<label>演出の速さ <select id="setSpd"><option value="1">標準</option><option value="0.55">速い</option><option value="0.3">とても速い</option></select></label>' +
      '<p style="font-size:12px;color:#a99f8a">記録はこのブラウザに保存されます（キー：' + KEY + '）。</p>' +
      '<div class="row"></div></div>');
    L.querySelector('#setSpd').value = String(SAVE.set.speed || 1);
    L.querySelector('#setMute').addEventListener('change', function () { setMute(this.checked); });
    L.querySelector('#setVol').addEventListener('input', function () { SAVE.set.vol = +this.value; A.setVolume(SAVE.set.vol); save(); });
    L.querySelector('#setSpd').addEventListener('change', function () { SAVE.set.speed = +this.value; save(); });
    var row = L.querySelector('.row');
    row.appendChild(btn('閉じる', 'primary', function () { closeModal(); }));
    row.appendChild(btn('記録を消す', '', function () {
      if (window.confirm('取り返した刻・勲章・途中経過をすべて消します。よろしいですか？')) {
        SAVE = defSave(); save(); closeModal(); showTitle();
      }
    }));
  }

  // ---------------------------------------------------------------- 文字盤（階の選択）
  function showDial() {
    closeModal();
    app.scene = 'dial'; app.mode = '';
    showHud(false); clearOv();
    music('tower');
    var L = document.createElement('div');
    L.className = 'dialSel';
    L.innerHTML = '<div class="side"><h2>刻の文字盤</h2><p>取り返した刻と、次に挑める刻をえらべます。<br>●は勲章（定刻・無傷・妙技）。</p><div class="row" style="justify-content:flex-start"></div></div><div class="info box" style="padding:16px 18px"><div id="dialInfo" style="font-size:14px;line-height:1.7">刻にマウスを合わせてください。</div></div>';
    ov.appendChild(L);
    var cx = 640, cy = 380, rr = 200;
    for (var h = 1; h <= 12; h++) {
      (function (h) {
        var a = h * Math.PI * 2 / 12;
        var b = document.createElement('button');
        b.className = 'hbtn';
        b.style.left = (cx + Math.sin(a) * rr) + 'px';
        b.style.top = (cy - Math.cos(a) * rr) + 'px';
        var rec = SAVE.rec[h] || { medals: {} };
        b.innerHTML = '<span>' + ROMAN[h] + '</span><span class="ms"><i class="' + (rec.medals.par ? 'got' : '') + '"></i><i class="' + (rec.medals.nodmg ? 'got' : '') + '"></i><i class="' + (rec.medals.trick ? 'got' : '') + '"></i></span>';
        b.disabled = !unlocked(h);
        b.addEventListener('mouseenter', function () {
          sfx('hover');
          var f = FLOORS[h - 1];
          var tr = R.TRICKS[f.trick]; var tl = tr ? tr.label : ''; if (f.boss) tl = tl.replace(/隊長/g, '零時');
          $('dialInfo').innerHTML = '<b style="font-size:18px" class="mincho">第' + KANJI[h] + '刻　' + esc(f.name) + '</b><br>' +
            (unlocked(h) ? (SAVE.cleared[h] ? '取り返した（最短 ' + rec.best + '手）' : 'まだ取り返していない') + '<br>定刻：' + f.par + '手以内 ' + (rec.medals.par ? '✔' : '') + '<br>無傷 ' + (rec.medals.nodmg ? '✔' : '') + '<br>妙技：' + esc(tl) + ' ' + (rec.medals.trick ? '✔' : '') : 'ひとつ前の刻を取り返すと挑めます。');
        });
        b.addEventListener('click', function () { unlockAudio(); sfx('select'); startFloor(h, {}); });
        L.appendChild(b);
      })(h);
    }
    var row = L.querySelector('.side .row');
    row.appendChild(btn('タイトルへ', '', function () { showTitle(); }));
    if (SAVE.ending) row.appendChild(btn('結末をもう一度', '', function () { startEnding(); }));
  }

  // ---------------------------------------------------------------- 結末
  var END_TEXT = [
    { who: '零時', t: '……動きだすのか。いちばん美しい時が、過ぎてしまう。' },
    { who: '怪盗', t: '過ぎていくから、また次の美しい時が来る。止めておくのは、泥棒の流儀じゃない。' },
    { who: 'コチ', t: '聞こえるかい。十二の鐘だ。新しい年が来るよ。' },
    { card: true },
    { summary: true }
  ];
  function startEnding() {
    closeModal();
    app.scene = 'ending'; app.mode = '';
    showHud(false); clearOv();
    music(null);
    app.end = { t: 0, tolls: 0, step: -1, ready: false };
    V.clearFx();
    SAVE.ending = true; save();
  }
  function endingClick() {
    var E = app.end;
    if (!E) return;
    if (!E.ready) { if (E.t < 9) E.t = 9; return; }
    E.step++;
    renderEndingText();
  }
  function renderEndingText() {
    var E = app.end;
    clearOv();
    var p = END_TEXT[E.step];
    if (!p) return;
    if (p.card) {
      var L = layer('', '<div class="card2 fadein"><div class="t1">予　告　状　の　結　び</div><div class="t2">盗まれた時、<br>確かに盗み返しました。</div><div class="t3">― 一手泥棒</div></div>');
      L.addEventListener('click', function () { endingClick(); });
      sfx('numeral');
      return;
    }
    if (p.summary) {
      var tot = 0, meds = 0, best = 0;
      for (var i = 1; i <= 12; i++) { var r = SAVE.rec[i]; if (r) { tot += r.best || 0; meds += (r.medals.par ? 1 : 0) + (r.medals.nodmg ? 1 : 0) + (r.medals.trick ? 1 : 0); } }
      var L2 = layer('dim', '<div class="box summary fadein"><h2>おしまい</h2><p>十二の刻は文字盤に戻り、町はふたたび動きだした。</p>' +
        '<table><tr><td>各刻の最短手数の合計</td><td><b>' + tot + '</b> 手</td></tr><tr><td>勲章</td><td><b>' + meds + '</b> / 36</td></tr><tr><td>一手戻した回数</td><td>' + SAVE.stats.undos + '</td></tr></table>' +
        '<p class="ttl">' + TITLE + '　― ' + SUBTITLE + ' ―</p>' +
        '<p style="font-size:13px;color:#b8ad95">勲章をすべて集めた泥棒は、まだいないらしい。<br>― 制作：Claude（Opus 5.5）　絵と音はすべてコードで描いています ―</p><div class="row"></div></div>');
      var row = L2.querySelector('.row');
      row.appendChild(btn('刻の文字盤へ', 'primary', function () { showDial(); }));
      row.appendChild(btn('タイトルへ', '', function () { showTitle(); }));
      return;
    }
    var L3 = layer('', '<div class="story"><div class="txt fadein">' + (p.who ? '<span style="color:#f3dc8a;font-size:18px">' + esc(p.who) + '</span><br>' : '') + esc(p.t) + '</div><div class="hint">クリックで次へ</div></div>');
    L3.addEventListener('click', function () { endingClick(); });
  }

  // ---------------------------------------------------------------- 描画
  function bgState() {
    var lit = {};
    for (var i = 1; i <= 12; i++) lit[i] = !!SAVE.cleared[i];
    var n = restoredCount();
    var bg = { restored: n, lit: lit, hour: n % 12, minute: 0, gearRot: app.t };
    if (app.vic && app.mode === 'victory') {
      var k = Math.max(0, Math.min(1, (app.vic.t - 1.3) / 0.7));
      if (!app.vic.set) bg.lit[app.vic.hour] = false;
      bg.hour = (n + 11) % 12; bg.minute = k;
    }
    return bg;
  }

  var snow = [];
  function seedSnow() {
    snow = [];
    for (var i = 0; i < 140; i++) snow.push({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.2, ph: Math.random() * 6, v: 14 + Math.random() * 26 });
  }
  seedSnow();
  function drawSnow(t, flow, dt) {
    ctx.fillStyle = 'rgba(244,246,255,0.85)';
    for (var i = 0; i < snow.length; i++) {
      var s = snow[i];
      if (flow > 0) {
        s.y += s.v * flow * dt;
        s.x += Math.sin(t * 0.8 + s.ph) * 8 * flow * dt;
        if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
      }
      ctx.globalAlpha = 0.45 + 0.4 * (s.r / 3);
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawOutside(t, dt, o) {
    Art.nightTown(ctx, W, H, t, {});
    var lit = {}, n = restoredCount();
    for (var i = 1; i <= 12; i++) lit[i] = !!SAVE.cleared[i];
    var dialO = o.dial || { lit: lit, hour: n % 12, minute: 0, glow: 0.4 + n / 20, windows: Math.round(n / 2) };
    Art.towerExterior(ctx, o.tx || 900, H - 40, t, dialO, o.ts || 0.92);
    Art.townSilhouette(ctx, W, H, t, o.lights != null ? o.lights : n / 12);
    drawSnow(t, o.flow != null ? o.flow : n / 12 * 0.6, dt);
    if (o.thief) {
      // 屋根の上の怪盗
      ctx.fillStyle = '#07060e';
      ctx.fillRect(500, H - 168, 140, 168);
      Art.thief(ctx, 568, H - 168, 1.25, { t: t, face: 1, pose: 'idle' });
    }
  }

  function drawPlay(t, dt) {
    Art.towerInterior(ctx, W, H, t, bgState());
    // ふち暗く
    ctx.fillStyle = Art.rad(ctx, 640, 400, 200, 820, [0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0.55)']);
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (app.shake > 0.1) ctx.translate((Math.random() - 0.5) * app.shake, (Math.random() - 0.5) * app.shake);
    var S = app.S;
    V.drawBoardBase(ctx, S, t, { flow: restoredCount() / 12 });
    if (app.mode === 'anim' && app.pb) {
      V.drawUnitsAndPillars(ctx, S, app.pb.units, t, {});
      app.pb.draw(ctx, t);
      V.drawOverheads(ctx, app.pb.units, t, {});
    } else {
      drawIdle(t);
    }
    V.drawFx(ctx);
    if (app.mode === 'victory') drawVictory(t);
    ctx.restore();
  }

  function drawIdle(t) {
    var S = app.S, pv = app.pv;
    var X = pv ? pv.pre.S : S;
    var th0 = R.thiefOf(S), th = R.thiefOf(X);
    var idle = app.mode === 'idle';
    var hov = app.hovEnemy;
    // 移動できるマス（金の点線の枠。マウスを合わせたマスは濃く）。矢印は人形のあとに重ねて描く
    var moveMarks = [];
    if (idle && app.sel == null && (!pv || pv.a.type === 'move')) {
      for (var d = 0; d < 4; d++) {
        var nx = th0.x + R.DX[d], ny = th0.y + R.DY[d];
        if (R.isFree(S, nx, ny)) {
          var on1 = pv && pv.a.dir === d;
          if (pv && !on1) continue;
          V.tintCell(ctx, nx, ny, on1 ? 'rgba(255,211,107,0.26)' : 'rgba(255,211,107,0.09)', 0.9);
          V.outlineCell(ctx, nx, ny, on1 ? 'rgba(255,211,107,0.95)' : 'rgba(255,211,107,0.55)', on1 ? 2.2 : 1.4, 0.9, on1 ? null : [6, 5]);
          // 上のマスの中央は怪盗の帽子に隠れるので、上向きの矢印は頭の上に出す
          if (!pv) moveMarks.push({ d: d, p: d === 0 ? arrowPos(th0, 0) : V.cellC(nx, ny) });
        }
      }
    }
    // 敵の予告（線・照準）
    var es = R.enemies(X);
    var badges = {};
    var robbedId = pv && pv.a.type === 'steal' ? pv.a.target : null;
    for (var i = 0; i < es.length; i++) {
      var e = es[i];
      if (!e.intent || e.robbed || e.id === robbedId) continue;
      var info = V.aimInfo(X, e);
      var focus = hov == null || hov === e.id;
      V.drawAim(ctx, info, { col: '#ff5a4a', alpha: focus ? (hov === e.id ? 1 : 0.7) : 0.18, strong: hov === e.id, t: t });
      var tc = info.tech === 'bomb' ? info.target : (info.hit ? [info.hit.x, info.hit.y] : (info.tech === 'thrust' && R.inB(info.end[0], info.end[1]) ? info.end : null));
      if (tc && focus) { var kk = tc[0] + ',' + tc[1]; (badges[kk] = badges[kk] || []).push(e.o); }
    }
    // 怪盗の手（金）
    if (pv && pv.a.type === 'steal') {
      var se = R.byId(S, pv.a.target);
      var tinfo = V.aimInfo(S, th0, { tech: se.intent.tech, dir: pv.a.dir });
      V.drawAim(ctx, tinfo, { col: '#ffd36b', gold: true, strong: true, t: t });
    }
    // 動いたものの残像と矢印
    if (pv) {
      for (var j = 0; j < S.units.length; j++) {
        var u0 = S.units[j];
        if (!u0.alive) continue;
        var u1 = R.byId(X, u0.id);
        if (!u1.alive || u1.x !== u0.x || u1.y !== u0.y) {
          var gh = { id: u0.id, k: u0.k, x: u0.x, y: u0.y, cap: u0.cap, face: u0.face, alive: true, alpha: u1.alive ? 0.28 : 0.4, robbed: true };
          V.drawUnit(ctx, gh, t, {});
          if (u1.alive) arrowBetween(u0, u1, '#ffd36b');
        }
      }
    }
    // 照準の番号
    for (var key in badges) {
      var p = key.split(','), cc = V.cellC(+p[0], +p[1]);
      var nums = badges[key];
      for (var b = 0; b < nums.length; b++) V.badge(ctx, cc.x + 26 * cc.s + b * 17, cc.y - 20 * cc.s, nums[b], '#3a0e0a', '#ffb0a0');
    }
    // ユニット
    V.drawUnitsAndPillars(ctx, X, X.units, t, { hover: hov, sel: app.sel });
    drawHidden(X, t);
    V.drawOverheads(ctx, X.units, t, { hover: hov, stealSel: app.sel, robbedId: robbedId, dim: hov != null });
    // 移動できる向きの矢印（暗い縁取りで、人形や床の上でも読めるように）
    for (var mm = 0; mm < moveMarks.length; mm++) {
      var mk = moveMarks[mm];
      ctx.save();
      ctx.globalAlpha = 0.62 + 0.25 * Math.sin(t * 3 + mk.d);
      V.chevron(ctx, mk.p.x, mk.p.y, mk.d, 12 * mk.p.s, 'rgba(20,12,30,0.85)', 1.9);
      V.chevron(ctx, mk.p.x, mk.p.y, mk.d, 12 * mk.p.s, '#ffd36b', 1);
      ctx.restore();
    }
    // 零時：次の手番に真似る技
    if (pv && pv.a.type === 'steal') {
      var bs = null;
      for (var bi = 0; bi < X.units.length; bi++) if (X.units[bi].k === 'boss' && X.units[bi].alive) bs = X.units[bi];
      if (bs) {
        var stolen = R.byId(S, pv.a.target).intent.tech;
        var fb = V.footC(bs.x, bs.y);
        var bx = fb.x + 64 * fb.s, by = fb.y - V.headH(bs) * fb.s * 0.9 + 10;
        Art.seal(ctx, bx, by, 13, R.TECH[stolen].glyph, { alpha: 0.9, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
        label(bx + 4, by - 24, '次はこれを真似る', '#ffb3a6', 13);
      }
    }
    // 盗む向きの矢印（暗い丸に金の矢印。人形の上に重なっても、衣装の模様にまぎれないように）
    if (idle && app.sel != null) {
      for (var dd = 0; dd < 4; dd++) {
        var pp = arrowPos(th0, dd);
        var on = pv && pv.a.type === 'steal' && pv.a.dir === dd;
        var rr = 17 * pp.s;
        ctx.save();
        ctx.globalAlpha = on ? 1 : 0.82 + 0.18 * Math.sin(t * 5 + dd);
        ctx.fillStyle = on ? '#ffd36b' : 'rgba(20,12,30,0.84)';
        ctx.beginPath(); ctx.arc(pp.x, pp.y, rr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.stroke();
        V.chevron(ctx, pp.x + (dd === 1 ? -1.5 : dd === 3 ? 1.5 : 0), pp.y + (dd === 0 ? 1.5 : dd === 2 ? -1.5 : 0), dd, 14 * pp.s, on ? '#3a2208' : '#ffd36b', 0.95);
        ctx.restore();
      }
    }
    // 怪盗の手で受けるダメージ（金の数字）
    if (pv) {
      var dm = {};
      pv.pre.ev.forEach(function (e2) { if (e2.t === 'dmg') dm[e2.u] = (dm[e2.u] || 0) + e2.n; });
      for (var id in dm) {
        var uu = R.byId(X, +id), u00 = R.byId(S, +id);
        var ref = uu.alive ? uu : u00;
        if (uu.k === 'thief') {
          var f = V.footC(ref.x, ref.y);
          label(f.x - 34, f.y - V.headH(ref) * f.s - 20, '-' + dm[id], '#ff8a7a');
        } else {
          // 当たった相手のマスの床に出す（頭の上だと、手前や奥の別の人形のものに見えるため）
          var cf = V.cellC(ref.x, ref.y);
          label(cf.x, cf.y + 6 * cf.s, '-' + dm[id] + (uu.alive ? '' : ' 撃破'), '#ffd36b', 17);
        }
      }
      // 怪盗への危険
      var ft = V.footC(th.x, th.y);
      var hy2 = ft.y - V.headH(th) * ft.s - 30;
      if (pv.winNow) label(ft.x, hy2 - 12, '決着！', '#ffd36b', 22);
      else if (pv.dmg > 0) {
        ctx.save();
        var pul = 1 + 0.08 * Math.sin(t * 8);
        ctx.translate(ft.x + 30, hy2 + 4); ctx.scale(pul, pul);
        ctx.fillStyle = pv.lose ? '#ff3b2f' : '#d8402f';
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', 0, 1);
        ctx.restore();
        label(ft.x + 30, hy2 - 22, pv.lose ? '倒れる' : '-' + pv.dmg, '#ff8a7a', 16);
      } else {
        ctx.save(); ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#9fe3b8'; ctx.lineWidth = 2;
        Art.ellipse(ctx, ft.x, ft.y, 30 * ft.s, 10 * ft.s); ctx.stroke();
        ctx.restore();
      }
    }
  }
  function label(x, y, text, col, size) {
    ctx.save();
    ctx.font = 'bold ' + (size || 18) + 'px "Yu Gothic UI","Hiragino Sans","Noto Sans JP",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,6,20,0.9)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = col; ctx.fillText(text, x, y);
    ctx.restore();
  }
  function arrowBetween(a, b, col) {
    var p0 = V.cellC(a.x, a.y), p1 = V.cellC(b.x, b.y);
    var ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.globalAlpha = 0.9;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x - Math.cos(ang) * 12, p1.y - Math.sin(ang) * 12); ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(p1.x, p1.y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-13, -7); ctx.lineTo(-13, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawVictory(t) {
    var v = app.vic;
    var dcx = 640, dcy = 330, dr = 112;
    var a = v.hour * Math.PI * 2 / 12;
    var tx = dcx + Math.sin(a) * dr * 0.64, ty = dcy - Math.cos(a) * dr * 0.64;
    // 文字盤
    var da = Math.min(1, Math.max(0, (v.t - 0.35) / 0.4));
    if (da > 0) {
      ctx.save();
      ctx.globalAlpha = da * (v.t > 2.2 ? Math.max(0, 1 - (v.t - 2.2) / 0.4) : 1);
      ctx.fillStyle = 'rgba(5,4,14,0.55)'; ctx.fillRect(0, 0, W, H);
      var lit = {}; for (var i = 1; i <= 12; i++) lit[i] = !!SAVE.cleared[i] && (i !== v.hour || v.set);
      var k = Math.max(0, Math.min(1, (v.t - 1.3) / 0.7));
      Art.dial(ctx, dcx, dcy, dr, t, { lit: lit, hour: v.hour - 1, minute: k, glow: 1 });
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(dcx, dcy, dr + 3, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    // 飛ぶ数字
    if (!v.set) {
      var p = Math.min(1, Math.max(0, (v.t - 0.5) / 0.8));
      var e = 1 - Math.pow(1 - p, 3);
      var x = v.x + (tx - v.x) * e, y = v.y + (ty - v.y) * e - Math.sin(p * Math.PI) * 80;
      var sc = v.t < 0.5 ? v.t / 0.5 : 1 - 0.45 * e;
      ctx.save();
      ctx.translate(x, y); ctx.scale(sc, sc);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = Art.rad(ctx, 0, 0, 2, 60, [0, 'rgba(255,240,190,0.9)', 1, 'rgba(255,200,90,0)']);
      ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = 'bold 54px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = '#3a2408'; ctx.strokeText(ROMAN[v.hour], 0, 0);
      ctx.fillStyle = '#fff3c8'; ctx.fillText(ROMAN[v.hour], 0, 0);
      ctx.restore();
      if (p >= 1) {
        v.set = true;
        sfx('numeral');
        V.ring(tx, ty, '#ffd36b', 60, 1);
        V.sparks(tx, ty, '#ffe9a6', 18, 200);
      }
    }
  }

  function drawEnding(t, dt) {
    var E = app.end;
    var all = {}; for (var i = 1; i <= 12; i++) all[i] = true;
    var swing = Math.min(1, E.t / 2.6);
    var ee = 1 - Math.pow(1 - swing, 2);
    var tollT = E.t - 2.8;
    var flow = tollT > 0 ? Math.min(1, tollT / 4) : 0;
    var lights = tollT > 0 ? Math.min(1, tollT / 5) : restoredCount() / 12 * 0.6;
    drawOutside(t, dt, { dial: { lit: all, hour: 11, minute: ee, glow: 0.6 + flow * 0.4, windows: Math.round(lights * 6) }, flow: flow * 1.2, lights: lights, tx: 640, ts: 1.0 });
    // 鐘の光
    if (tollT > 0 && E.tolls < 12 && tollT > E.tolls * 0.55) {
      E.tolls++;
      sfx('toll');
      V.ring(640, 190, 'rgba(255,236,190,0.9)', 260, 1);
      V.flashScreen('rgba(255,240,210,0.16)', 0.35);
      if (E.tolls === 12) setTimeout(function () { if (app.scene === 'ending') music('dawn'); }, 1200);
    }
    if (E.tolls >= 12 && !E.ready && tollT > 12 * 0.55 + 1.2) {
      E.ready = true; E.step = 0; renderEndingText();
    }
    if (!E.ready && E.t < 2.8) {
      ctx.save();
      ctx.globalAlpha = 1 - Math.min(1, E.t / 1.2);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    V.drawFx(ctx);
  }

  // ---------------------------------------------------------------- ループ
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    app.t += dt;
    update(dt);
    render(dt);
    requestAnimationFrame(loop);
  }
  function update(dt) {
    V.updateFx(dt);
    if (app.shake > 0) app.shake *= Math.pow(0.002, dt);
    if (app.scene === 'play') {
      if (app.mode === 'anim' && app.pb) {
        app.pb.update(dt, speed());
        if (app.pb.done) afterPlayback();
      } else if (app.mode === 'victory' && app.vic) {
        app.vic.t += dt;
        if (app.vic.t > 2.6) { app.vic = null; showClear(); }
      }
    }
    if (app.scene === 'ending' && app.end) app.end.t += dt;
  }
  function render(dt) {
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    var t = app.t;
    if (app.scene === 'play') drawPlay(t, dt);
    else if (app.scene === 'title' || app.scene === 'boot') drawOutside(t, dt, { thief: true });
    else if (app.scene === 'story') drawOutside(t, dt, { thief: app.storyI >= 2, flow: 0 });
    else if (app.scene === 'dial') {
      Art.towerInterior(ctx, W, H, t, bgState());
      ctx.fillStyle = 'rgba(5,4,14,0.5)'; ctx.fillRect(0, 0, W, H);
      var lit = {}; for (var i = 1; i <= 12; i++) lit[i] = !!SAVE.cleared[i];
      Art.dial(ctx, 640, 380, 255, t, { lit: lit, hour: restoredCount() % 12, minute: 0, glow: 0.9, noNum: true });
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(640, 380, 258, 0, Math.PI * 2); ctx.stroke();
      V.drawFx(ctx);
    } else if (app.scene === 'ending') drawEnding(t, dt);
    // 相棒の顔
    if (app.scene === 'play') {
      var kc = $('kochiIcon').getContext('2d');
      kc.setTransform(1, 0, 0, 1, 0, 0);
      kc.clearRect(0, 0, 96, 96);
      Art.kochi(kc, 48, 54, 30, t, (app.pv && app.pv.dmg > 0) || app.mode === 'lose' ? 'worry' : null);
    }
    drawTalkPortrait(t);
  }

  // 起動
  window.ITTE.app = app; // 検証用
  window.ITTE.debug = {
    state: function () { return app.S; },
    commit: function (a) { commit(a); },
    start: function (fid, acts) { startFloor(fid, { acts: acts || [] }); },
    save: function () { return SAVE; },
    skipAnim: function () { if (app.pb) { app.pb.update(999, 0.0001); } }
  };
  showTitle();
  requestAnimationFrame(loop);
})(window);
