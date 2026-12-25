// ふみあと崖町 ― 鑑賞モード（C）
// 道具・資材・灯の条件・願いの吹き出しをしまい、町だけを眺める。時間の進み方も町のようすも、ふだんとまったく同じ。
// 入る前の画面（開いていた板・道具・目線・ふみあと表示など）は覚えておき、もどったときに元どおりにする。
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Sim = FM.Sim, Rn = FM.Render, Pp = FM.People, UIm = FM.UI, UI = UIm.UI;
  const CS = D.CS, W = D.W;
  const $ = (id) => document.getElementById(id);
  const S = () => UI.M && UI.M.S;
  // 鑑賞中でも、そっと知らせるできごと（ほかは、もどったときに左の知らせと思い出帳で読める）
  const NOTE = { market: 1, lantern: 1, dream: 1, arrive: 1, firstmeet: 1 };

  const V = { on: false, who: null, auto: false, saved: null, idle: 0, noteT: 0, noteCell: -1, count: 0, autoT: 0, shot: 0, last: [], tick: 0, fadeT: 0, fadeTo: null, vx: 0, vy: 0 };

  // ---------------- 入る・もどる ----------------
  function set(on) {
    on = !!on;
    if (on === V.on) return;
    const st = S();
    if (on) {
      if (!st || UI.M.state !== 'play' || document.body.classList.contains('cine') || !$('modal').classList.contains('hidden')) return;
      V.saved = {
        tool: UI.tool, mode: UI.mode, cat: UI.cat, sel: UI.sel, selStruct: UI.selStruct, selMarker: UI.selMarker, group: UI.group, follow: UI.follow,
        trail: UI.trailView, lan: UI.lanPinned, gaze: UI.gaze, gazeZoom: UI.gazeZoom,
      };
      UIm.quietTool();
      UI.sel = null; UI.selStruct = null; UI.selMarker = null; UI.gaze = null; UI.gazeZoom = null; UI.follow = false; UI.glide = null; UI.trailView = false; UI.lanPinned = null; UI.keys = {};
      UI.hover = UI.hoverStruct = UI.hoverMarker = UI.hoverWish = null;
      Object.assign(V, { on: true, who: null, auto: false, idle: 0, noteT: 0, count: 0, last: [], tick: 9, fadeT: 0, fadeTo: null });
      if (V.saved.follow && V.saved.sel) V.who = V.saved.sel;
      document.body.classList.add('viewing');
      $('tip').classList.add('hidden');
      $('viewBar').classList.remove('hidden');
      Rn.R.clean = true;
      FM.Audio.sfx('page');
      refresh();
    } else leave(true);
  }
  function leave(restore, quiet) {
    if (!V.on) return;
    const st = S(), sv = V.saved, n = V.count;
    V.on = false; V.saved = null; V.who = null; V.auto = false;
    document.body.classList.remove('viewing', 'viewidle');
    $('viewBar').classList.add('hidden'); $('viewNote').classList.add('hidden'); $('viewFade').classList.remove('on');
    Rn.R.clean = false;
    UI.glide = null; UI.keys = {}; $('cv').style.cursor = 'default';
    if (!restore || !st || !sv) return;
    UI.trailView = sv.trail;
    UI.lanPinned = sv.lan;
    // 選んでいた住民・建物・札が、いまも町にあるときだけ、板をひらきなおす
    if (sv.sel && Sim.agentById(st, sv.sel)) { UI.sel = sv.sel; UI.group = sv.group; UI.follow = sv.follow; }
    else if (sv.selStruct && st.w.structs.get(sv.selStruct)) UI.selStruct = sv.selStruct;
    else if (sv.selMarker && st.markers.some(m => m.id === sv.selMarker)) UI.selMarker = sv.selMarker;
    // 目線は、その願いがまだつづいているときだけ。カメラはいま見ている所のまま
    if (sv.gaze && UI.sel === sv.gaze.agent) {
      const a = Sim.agentById(st, sv.gaze.agent);
      if (a && a.dream === sv.gaze.dream && !(a.dream && a.dream.done)) { UI.gaze = Object.assign({}, sv.gaze, { free: true }); UI.gazeZoom = null; }
    }
    UI.cat = sv.cat;
    if (sv.tool) UIm.selectTool(sv.tool); else if (sv.mode) UIm.setMode(sv.mode); else UIm.refreshTools(true);
    UIm.afterViewing();
    if (quiet) return;
    FM.Audio.sfx('click');
    if (n) UIm.toast('眺めているあいだのできごと：' + n + '件\n左の知らせと、思い出帳（B）で読めます', 4.5);
  }

  // ---------------- 見る人をえらぶ ----------------
  const inHouse = (a) => a.hidden && a.act && a.act.type === 'home';
  const folk = (st) => st.agents.filter(a => (a.com !== 'bee' || st.beeKnown) && !(a.hidden && a.act && a.act.anim === 'boat'));
  function follow(id) { V.who = id; UI.glide = null; refresh(); }
  function nextFolk(d) {
    const st = S(), L = folk(st);
    if (!L.length) return;
    V.auto = false;
    let i = L.findIndex(a => a.id === V.who);
    if (i < 0) { // いま見えている所から、いちばん近い人
      const c = centre(); let bd = 1e9; L.forEach((a, k) => { const q = Math.hypot(a.x - c[0], a.y - c[1]); if (q < bd) { bd = q; i = k; } });
    } else i = (i + d + L.length) % L.length;
    goTo(L[i].x, L[i].y - lift(), null, () => follow(L[i].id));
    FM.Audio.sfx('click');
  }
  // 人を画面のまん中より少し下に置く。足もとの地面ばかりにならず、家並みと空が広く見える
  const lift = () => { const R = Rn.R; return 14 + R.vh / R.zd * 0.13; };
  const centre = () => { const R = Rn.R; return [R.cam.x + R.vw / R.zd / 2, R.cam.y + R.vh / R.zd / 2]; };
  // 遠い所へは、いちど暗くしてから移る（崖の中を何百マスも横切らない）
  function goTo(x, y, z, then) {
    const c = centre(), R = Rn.R, far = Math.abs(x - c[0]) > R.vw / R.zd * 0.9 || Math.abs(y - c[1]) > R.vh / R.zd * 0.9 || (z && z !== R.zd);
    if (!far) { then && then(); if (!V.who) UI.glide = { x, y }; return; }
    V.fadeTo = { x, y, z, then }; V.fadeT = 0.34; $('viewFade').classList.add('on');
  }

  // ---------------- おまかせ：町のあちこちを順に ----------------
  const LIVELY = /働|作|売|買|話|食|飲|休|歌|踊|編|打|焼|掘|漁|運|遊|眺|花|水/;
  function nextShot() {
    const st = S(), lv = Rn.zoomLevels(), d = Math.max(1, Math.round(Rn.R.dpr)), pick = (z) => lv.reduce((b, q) => Math.abs(q - z) < Math.abs(b - z) ? q : b, lv[0]);
    V.shot++;
    if (V.shot % 5 === 0) { // ときどき、引いて町全体を
      const P = [D.COMS.fish.hub, D.COMS.fire.hub, D.COMS.vine.hub, D.PLAZA], p = P[(Math.random() * P.length) | 0];
      V.autoT = 11; V.who = null; goTo(p[0] * CS, p[1] * CS - 40, pick(d), () => { V.who = null; }); return;
    }
    const L = folk(st).filter(a => !V.last.includes(a.id));
    if (!L.length) { V.last = []; V.autoT = 1; return; }
    const sc = (a) => (inHouse(a) ? -6 : 0) + (a.act && a.act.phase !== 'go' && LIVELY.test(a.act.label || '') ? 3 : 0) + (a.act && a.act.phase === 'go' ? 1 : 0) + Math.random() * 3;
    const a = L.map(q => [sc(q), q]).sort((x, y) => y[0] - x[0])[0][1];
    V.last.push(a.id); if (V.last.length > 8) V.last.shift();
    V.autoT = 13;
    goTo(a.x, a.y - lift(), pick(d * (V.shot % 3 === 1 ? 4 : 3)), () => follow(a.id));
  }
  function setAuto(on) { V.auto = on; if (on) { V.shot = 0; V.last = []; nextShot(); } refresh(); }

  // ---------------- 入力 ----------------
  function release() { V.auto = false; if (V.who) { V.who = null; refresh(); } }   // 手でカメラを動かしたら、追うのをやめる
  function wake() { V.idle = 0; if (V.on) document.body.classList.remove('viewidle'); }
  function key(k, e) {
    wake();
    switch (k) {
      case 'c': case 'escape': set(false); break;
      case ' ': e.preventDefault(); UIm.setSpeed(S().speed > 0 ? 0 : (UI.lastSpeed || 1)); break;
      case '1': case '2': case '3': UIm.setSpeed(+k); break;
      case 'n': nextFolk(1); break;
      case 'b': nextFolk(-1); break;
      case 'o': setAuto(!V.auto); break;
      case 't': UI.trailView = !UI.trailView; break;
      case 'm': FM.Audio.setMute(!FM.Audio.A.muted); break;
      case '+': case ';': case '=': UIm.zoomStep(1); break;
      case '-': UIm.zoomStep(-1); break;
    }
    refresh();
  }
  function click(m) {
    const a = Rn.pickAgent(S(), m.wx, m.wy);
    if (a) { V.auto = false; follow(a.id); FM.Audio.sfx('click'); } else release();
  }
  function onBar(e) {
    const b = e.target.closest('button'); if (!b) return;
    b.blur();
    const v = b.dataset.v;
    if (b.dataset.sp !== undefined) { UIm.setSpeed(+b.dataset.sp); FM.Audio.sfx('click'); }
    else if (v === 'prev') nextFolk(-1); else if (v === 'next') nextFolk(1);
    else if (v === 'auto') { setAuto(!V.auto); FM.Audio.sfx('click'); }
    else if (v === 'in') UIm.zoomStep(1); else if (v === 'out') UIm.zoomStep(-1);
    else if (v === 'exit') { set(false); return; }
    refresh();
  }

  // ---------------- 知らせ ----------------
  // 大きな知らせは、もどったときに読めるよう左の知らせへ送り、夜市などの大事なものだけ上に小さく出す
  function note(f) {
    V.count++;
    if (!f.big || !NOTE[f.kind]) return;
    $('viewNote').querySelector('.vt').textContent = f.title || f.text;
    $('viewNote').querySelector('.vgo').style.display = f.cell >= 0 ? '' : 'none';
    V.noteCell = f.cell; V.noteT = 6; $('viewNote').classList.remove('hidden');
  }

  // ---------------- 毎フレーム ----------------
  function refresh() {
    const st = S(); if (!st || !V.on) return;
    const a = V.who ? Sim.agentById(st, V.who) : null, w = $('viewBar').querySelector('.vwho'), g = w.querySelector('canvas').getContext('2d');
    const key = a ? a.id + '|' + Pp.moodOf(st, a) : '-';
    if (w.dataset.k !== key) { w.dataset.k = key; g.clearRect(0, 0, 72, 72); if (a) g.drawImage(Pp.portrait(a, Pp.moodOf(st, a)), 0, 0); w.querySelector('canvas').style.visibility = a ? '' : 'hidden'; }
    const tx = a ? a.name : '自由に眺める', sx = a ? (inHouse(a) ? '家で眠っている' : a.act ? (a.act.phase === 'go' ? a.act.purpose || a.act.label : a.act.label) || '' : '') : '住民をクリックで追いかける';
    const B = w.querySelector('b'), P = w.querySelector('span'); if (B.textContent !== tx) B.textContent = tx; if (P.textContent !== sx) P.textContent = sx;
    $('viewBar').querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', +b.dataset.sp === st.speedIdx));
    $('viewBar').querySelector('[data-v=auto]').classList.toggle('on', V.auto);
  }
  function update(dt) {
    if (!V.on) return;
    const st = S(), R = Rn.R;
    V.idle += dt;
    if (V.idle > 3.2 && !$('viewBar').matches(':hover')) document.body.classList.add('viewidle');
    if (V.noteT > 0) { V.noteT -= dt; if (V.noteT <= 0) $('viewNote').classList.add('hidden'); }
    if (V.fadeTo) {
      V.fadeT -= dt;
      if (V.fadeT <= 0) { const f = V.fadeTo; V.fadeTo = null; if (f.z) Rn.setZoom(f.z); Rn.centerOn(f.x, f.y); UI.glide = null; f.then && f.then(); $('viewFade').classList.remove('on'); }
    } else if (V.who) {
      const a = Sim.agentById(st, V.who);
      if (!a) { V.who = null; refresh(); }
      else { // 住民の少し上を、ゆったり追う
        const c = centre(), k = 1 - Math.exp(-dt * 3.2);
        Rn.centerOn(c[0] + (a.x - c[0]) * k, c[1] + (a.y - lift() - c[1]) * k);
        UI.glide = null;
      }
    }
    if (V.auto && !V.fadeTo) { V.autoT -= dt; if (V.autoT <= 0) nextShot(); }
    V.tick += dt; if (V.tick > 0.4) { V.tick = 0; refresh(); }
  }

  $('viewBar').addEventListener('click', onBar);
  $('viewNote').querySelector('.vgo').addEventListener('click', () => { const c = V.noteCell; $('viewNote').classList.add('hidden'); V.noteT = 0; if (c >= 0) { release(); goTo((c % W) * CS + 8, ((c / W) | 0) * CS, null, null); } });
  G.addEventListener('pointermove', wake);
  G.addEventListener('pointerdown', wake);
  $('btnView').addEventListener('click', () => { $('btnView').blur(); set(true); });

  UIm.setViewing = set;
  FM.Viewing = { V, set, leave, key, click, release, update, note };
})(window);
