// 天下大洋 1565 ― 起動・タイトル・勢力選び・保存
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, R = TT.R, UI = TT.UI;
  const $ = UI.$, esc = UI.esc, fmt = UI.fmt, men = UI.men;
  const A = UI.ACT;
  const MAIN = TT.MAIN = {};
  const KEY = 'tenka1565_';

  // ---------- 描画の繰り返し ----------
  let last = 0;
  function loop(now) {
    const S = UI.S || MAIN.preview;
    if (S && R.base) {
      const fast = R.anim || R.fly || R.fx.length;
      if (fast || (R.dirty && now - last > 45)) { R.draw(S); last = now; }
    }
    requestAnimationFrame(loop);
  }

  // ---------- 起動 ----------
  MAIN.boot = function () {
    const load = $('loading');
    const step = (txt, fn) => new Promise(res => { load.querySelector('.lmsg').textContent = txt; setTimeout(() => { fn(); res(); }, 30); });
    MAIN.loadSettings();
    R.init($('map'));
    UI.bindMap($('map'));
    document.addEventListener('click', UI.onClick);
    document.addEventListener('change', (e) => { const el = e.target.closest('input[data-act]'); if (el && UI.ACT[el.dataset.act]) UI.ACT[el.dataset.act](el.dataset, el); });
    window.addEventListener('keydown', UI.key);
    window.addEventListener('resize', () => R.resize());
    $('modal').addEventListener('mousedown', (e) => { if (e.target === $('modal') && !$('modal').classList.contains('noclose')) UI.closeModal(); });
    $('endturn').addEventListener('click', () => UI.endTurn());
    const t0 = performance.now();
    step('陸と海を測っている…', () => W.buildGraph())
      .then(() => step('海図を描いている…', () => R.buildBase()))
      .then(() => step('諸国を並べている…', () => {
        MAIN.preview = W.newGame('oda', { seed: 1565 });
        R.buildTerritory(MAIN.preview);
        R.cam.x = 70; R.cam.y = 34; R.cam.z = R.minZ() * 1.15; R.clampCam();
      }))
      .then(() => {
        MAIN.bootMs = performance.now() - t0;
        load.classList.add('hide');
        MAIN.title();
        requestAnimationFrame(loop);
        G.__ready = true;
      });
  };

  // ---------- タイトル ----------
  MAIN.title = function () {
    UI.S = null;
    $('game').classList.add('hide');
    $('select').classList.add('hide');
    const has = !!localStorage.getItem(KEY + 'auto') || [1, 2, 3].some(i => localStorage.getItem(KEY + 's' + i));
    $('title').innerHTML = `<div class="tbox">
      <div class="tsub">一五六五</div>
      <h1>天下大洋</h1>
      <div class="tsub2">戦国と大航海の世界</div>
      <div class="tbtns">
        <button data-act="t-new">はじめから</button>
        <button data-act="t-cont" ${has ? '' : 'disabled'}>つづきから</button>
        <button data-act="t-help">遊び方</button>
      </div>
      <div class="tfoot">ONE PROMPT WORLDS 第28作 ・ 史実の人物・出来事をもとにした架空の物語</div>
    </div>`;
    $('title').classList.remove('hide');
    MAIN.preview.player = '__none__';
    R.buildTerritory(MAIN.preview);
    R.sel = null; R.noArmies = true; R.slack = 0;
    R.flyTo(70, 34, R.minZ() * 1.2);
    if (TT.AU) TT.AU.music(true);
  };
  A['t-new'] = () => MAIN.selectScreen();
  A['t-cont'] = () => MAIN.loadMenu(true);
  A['t-help'] = () => MAIN.help();
  A['to-title'] = () => { $('modal').className = 'modal hide'; $('modal').innerHTML = ''; MAIN.title(); };

  // ---------- 勢力選び ----------
  MAIN.REGIONS = [['jp', '日本'], ['ea', '東アジア・草原'], ['sa', '南アジア・東南アジア'], ['wa', '西アジア・アフリカ'], ['eu', 'ヨーロッパ']];
  MAIN.DIFF = ['', 'やさしい', 'ややたやすい', 'ふつう', 'むずかしい', 'とてもむずかしい'];
  MAIN.selRegion = 'jp';
  MAIN.selFac = 'oda';
  MAIN.selectScreen = function () {
    $('title').classList.add('hide');
    $('select').classList.remove('hide');
    R.slack = 470;
    MAIN.drawSelect();
    MAIN.hoverFac(MAIN.selFac, true);
  };
  MAIN.drawSelect = function () {
    const S = MAIN.preview;
    const list = Object.keys(TT.FACTIONS).filter(id => TT.FACTIONS[id][7] === MAIN.selRegion && S.factions[id] && S.factions[id].alive);
    list.sort((a, b) => (a === 'oda' ? -1 : b === 'oda' ? 1 : 0) || TT.FACTIONS[a][6] - TT.FACTIONS[b][6] || S.factions[b].stat.pop - S.factions[a].stat.pop);
    let h = `<div class="selhead"><button class="sm" data-act="to-title">← もどる</button><h2>家を選ぶ</h2><span class="dim">1565年 春。どの家の当主として天下と大洋に挑むか。</span></div>`;
    h += `<div class="tabs">${MAIN.REGIONS.map(([k, n]) => `<button class="${k === MAIN.selRegion ? 'on' : ''}" data-act="sel-reg" data-r="${k}">${n}</button>`).join('')}</div><div class="cards">`;
    for (const id of list) {
      const f = S.factions[id];
      const ru = W.realOf(S, id) || W.rulerOf(S, id);
      const d = f.diff;
      h += `<div class="card ${id === MAIN.selFac ? 'on' : ''} ${id === 'oda' ? 'rec' : ''}" data-act="sel-fac" data-f="${id}" style="--fc:${f.c}">${UI.portrait(ru, 'pt-s')}<div><b>${esc(f.n)}</b>${id === 'oda' ? '<span class="tag rec">おすすめ</span>' : ''}<div class="dim">${ru ? esc(ru.n) : ''}</div><div class="stars" title="${MAIN.DIFF[d]}">${'★'.repeat(d)}<span>${'★'.repeat(5 - d)}</span></div></div></div>`;
    }
    h += `</div>`;
    $('selList').innerHTML = h;
    MAIN.drawDetail();
  };
  MAIN.drawDetail = function () {
    const S = MAIN.preview, id = MAIN.selFac, f = S.factions[id];
    if (!f) return;
    const ru = W.realOf(S, id) || W.rulerOf(S, id);
    const capC = S.cities[f.cap];
    const nb = TT.D.neighbors(S, id);
    const wars = Object.keys(f.rel).filter(o => f.rel[o].st === 'war' && S.factions[o] && S.factions[o].alive).map(o => S.factions[o].s);
    const allies = Object.keys(f.rel).filter(o => f.rel[o].st === 'ally' && S.factions[o] && S.factions[o].alive).map(o => S.factions[o].s);
    const elite = TT.ELITES[f.elite];
    let h = `<div class="dt">${UI.portrait(ru, 'pt-xl')}<div class="dtx">`;
    h += `${id === 'oda' ? '<div class="recbanner">はじめての方におすすめ</div>' : ''}<h2 style="color:${f.c}">${esc(f.n)}</h2>`;
    h += ru ? `<div>${UI.personLine(S, ru)}${f.regent ? '<div class="dim">幼い当主。後見が政を見る</div>' : ''}</div>` : '';
    h += `<div class="diff">難しさ <span class="stars">${'★'.repeat(f.diff)}<span>${'★'.repeat(5 - f.diff)}</span></span> ${MAIN.DIFF[f.diff]}</div>`;
    h += `<p>${esc(f.d || '')}</p>`;
    h += `<div class="grid2"><div>本拠 <b>${esc(capC.n)}</b></div><div>都市 <b>${f.stat.cities}</b></div><div>人口 <b>${fmt(f.stat.pop)}</b>万</div><div>兵 <b>${men(f.stat.men + f.stat.gar)}</b></div><div>精鋭 <b>${esc(elite ? elite.n : '')}</b></div><div>隣国 <b>${Object.keys(nb).length}</b></div></div>`;
    if (wars.length) h += `<div class="neg">戦争中：${esc(wars.join('・'))}</div>`;
    if (allies.length) h += `<div class="pos">同盟：${esc(allies.join('・'))}</div>`;
    h += `<div class="btns"><button class="go" data-act="sel-go">この家で始める</button></div>`;
    h += `<label class="chk"><input type="checkbox" id="optHist" ${MAIN.optHist === false ? '' : 'checked'}> 史実の出来事を起こす（永禄の変・マルタ包囲など）</label>`;
    h += `</div></div>`;
    $('selDetail').innerHTML = h;
  };
  MAIN.hoverFac = function (id, fly) {
    const S = MAIN.preview;
    S.player = id;
    R.buildTerritory(S);
    const f = S.factions[id];
    if (fly && f) {
      // 左の一覧と右下の説明に隠れないところへ
      const GR = TT.GRAPH, z = f.reg === 'jp' ? 24 : 13;
      const px = (470 + Math.max(700, R.vw - 580)) / 2, py = Math.min(R.vh * 0.38, R.vh - 520);
      R.flyTo(GR.nx[f.cap] + (R.vw / 2 - px) / z, GR.ny[f.cap] + (R.vh / 2 - py) / z, z);
    }
  };
  A['sel-reg'] = (d) => {
    MAIN.selRegion = d.r;
    const S = MAIN.preview;
    const first = Object.keys(TT.FACTIONS).filter(id => TT.FACTIONS[id][7] === d.r && S.factions[id].alive).sort((a, b) => (a === 'oda' ? -1 : 0) || TT.FACTIONS[a][6] - TT.FACTIONS[b][6])[0];
    MAIN.selFac = first; MAIN.drawSelect(); MAIN.hoverFac(first, true);
  };
  A['sel-fac'] = (d) => { MAIN.selFac = d.f; MAIN.drawSelect(); MAIN.hoverFac(d.f, true); };
  A['sel-go'] = () => {
    const el = document.getElementById('optHist');
    MAIN.optHist = el ? el.checked : true;
    MAIN.start(MAIN.selFac, { history: MAIN.optHist });
  };

  // ---------- 始める ----------
  MAIN.start = function (fid, opt) {
    const S = W.newGame(fid, { seed: (Date.now() % 100000) + 1 });
    S.settings.history = !opt || opt.history !== false;
    MAIN.enter(S);
    const f = S.factions[fid];
    const ru = W.rulerOf(S, fid);
    UI.news([{ h: `${W.dateStr(S.turn)}。${esc(f.n)}の当主、${esc(ru ? ru.n : '')}。` }, { h: '<span class="dim">都市や軍をクリックして命令し、右下の「季を進める」で時が進む。</span>' }]);
    UI.queue = [() => MAIN.intro(S)];
    UI.nextPop();
  };
  MAIN.enter = function (S) {
    UI.S = S; R.noArmies = false; R.slack = 0;
    $('title').classList.add('hide');
    $('select').classList.add('hide');
    $('game').classList.remove('hide');
    W.updateStats(S);
    for (const fid in S.factions) { const f = S.factions[fid]; if (f.alive) { E.invalidate(f); f._budget = E.budget(S, f); } }
    R.buildTerritory(S);
    R.sel = null; R.fx = []; R.anim = null;
    const f = S.factions[S.player];
    const GR = TT.GRAPH;
    R.cam.x = GR.nx[f.cap]; R.cam.y = GR.ny[f.cap]; R.cam.z = f.reg === 'jp' ? 34 : 26; R.clampCam();
    UI.refresh();
  };
  MAIN.intro = function (S) {
    const f = S.factions[S.player];
    const ru = W.rulerOf(S, S.player);
    const tips = f.reg === 'jp'
      ? ['まずは隣国を攻めて城を増やそう。戦の最中の相手の城へ軍を動かすと、囲んで攻める。', '鍛冶場で鉄砲を作り、市場で金を稼ごう。金があれば雇い兵も集められる。', '小さな家は、こちらの軍が近くにいると臣従を受け入れやすい（外交）。', '日本をまとめたら、海を越えて大陸や南の海へ。']
      : ['都市をクリックすると施設を建てたり兵を集めたりできる。', '軍を選んで行き先の都市を右クリックすると動く。敵の城なら囲んで攻める。', '交易路を結ぶと、金と文物（技術）と特産品が手に入る。', '大きな国は、内政や軍を家臣に任せる（委任）こともできる。'];
    UI.openModal(`<div class="event">${UI.portrait(ru, 'pt-xl')}<div><h2>${W.year(S.turn)}年 春 ― ${esc(f.n)}</h2><p>${esc(f.d || '')}</p><ul class="tips">${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul><div class="btns"><button data-act="close-modal">はじめる</button></div></div></div>`, 'mid');
  };

  // ---------- 保存 ----------
  MAIN.save = function (slot) {
    const S = UI.S;
    if (!S) return;
    try {
      const txt = W.save(S);
      localStorage.setItem(KEY + slot, txt);
      localStorage.setItem(KEY + slot + '_meta', JSON.stringify({ fac: S.factions[S.player].n, date: W.dateStr(S.turn), cities: S.factions[S.player].stat.cities, at: Date.now() }));
      return true;
    } catch (e) { UI.toast('保存できなかった：' + e.message, true); return false; }
  };
  MAIN.load = function (slot) {
    const txt = localStorage.getItem(KEY + slot);
    if (!txt) return;
    const S = W.load(txt);
    MAIN.enter(S);
    UI.news([{ h: `${W.dateStr(S.turn)}から再開した。` }]);
    UI.closeModal();
  };
  MAIN.loadMenu = function (fromTitle) {
    const slots = ['auto', 's1', 's2', 's3'];
    let h = `<h2>${fromTitle ? 'つづきから' : '保存と読み込み'}</h2><div class="saves">`;
    for (const s of slots) {
      const m = JSON.parse(localStorage.getItem(KEY + s + '_meta') || 'null');
      h += `<div class="save"><b>${s === 'auto' ? '自動保存' : '記録 ' + s.slice(1)}</b><span>${m ? esc(m.fac) + ' ・ ' + esc(m.date) + ' ・ ' + m.cities + '都市' : '<span class="dim">なし</span>'}</span>`;
      if (m) h += `<button class="sm" data-act="ld" data-s="${s}">読み込む</button>`;
      if (!fromTitle && s !== 'auto') h += `<button class="sm" data-act="sv" data-s="${s}">ここに保存</button>`;
      h += `</div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'small');
  };
  A['ld'] = (d) => MAIN.load(d.s);
  A['sv'] = (d) => { if (MAIN.save(d.s)) { UI.toast('保存した'); MAIN.loadMenu(false); } };
  A['dlg-menu'] = () => {
    const s = UI.settings;
    UI.openModal(`<h2>メニュー</h2>
      <div class="btns col"><button data-act="dlg-saves">保存と読み込み</button><button data-act="t-help">遊び方</button><button data-act="ask-title">タイトルへ戻る</button></div>
      <div class="sec">設定</div>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="sound" ${s.sound ? 'checked' : ''}> 効果音</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="music" ${s.music ? 'checked' : ''}> 音楽</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="battles" ${s.battles ? 'checked' : ''}> 自軍の戦の知らせを出す</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="fast" ${s.fast ? 'checked' : ''}> 季の動きを速く見せる</label>
      <label class="chk"><input type="checkbox" data-act="opt" data-k="autosave" ${s.autosave ? 'checked' : ''}> 季ごとに自動保存</label>
      <p class="dim small">キー：Space 季を進める ・ A 次の軍 ・ M 移動 ・ F 本拠へ ・ Esc 取り消し ・ ホイールで拡大縮小、ドラッグで移動</p>`, 'small');
  };
  A['dlg-saves'] = () => MAIN.loadMenu(false);
  A['ask-title'] = () => UI.confirm('タイトルへ戻りますか？（自動保存から再開できる）', () => { MAIN.save('auto'); MAIN.title(); });
  A['opt'] = (d, el) => { UI.settings[d.k] = el.checked; MAIN.saveSettings(); if (d.k === 'music' && TT.AU) TT.AU.music(el.checked); };
  MAIN.saveSettings = () => { try { localStorage.setItem(KEY + 'settings', JSON.stringify(UI.settings)); } catch (e) { /* 保存できない環境 */ } };
  MAIN.loadSettings = () => { try { Object.assign(UI.settings, JSON.parse(localStorage.getItem(KEY + 'settings') || '{}')); } catch (e) { /* 既定のまま */ } };

  // ---------- 遊び方 ----------
  MAIN.help = function () {
    UI.openModal(`<h2>遊び方</h2><div class="help">
      <div><b>季を進める</b><p>1手は1季（3か月）。命令を出したら右下のボタン（Space）で時が進み、すべての勢力が同時に動く。</p></div>
      <div><b>都市</b><p>クリックで札が開く。空いた区画に施設を建てると、地図の都市のまわりに施設が並び、町が大きくなる。兵や船もここで集める。</p></div>
      <div><b>軍</b><p>軍の旗をクリックして選び、行き先を右クリック（または「移動」）。戦の最中の相手の城に着くと囲み、城防を崩して攻め落とす。兵が多ければ城は降る。</p></div>
      <div><b>海</b><p>港で船を造ると、軍は海を渡れる。外洋（インド洋の外・大西洋・太平洋）にはガレオンなど外洋船が要る。</p></div>
      <div><b>交易・文物・産物</b><p>市場や港から交易路を結ぶと、金と、相手の文化圏の文物（技術）と、特産品が手に入る。産物を集めるほど国は豊かになる。</p></div>
      <div><b>外交</b><p>贈り物・同盟・和睦・宣戦・臣従の要求。近くに大軍がいると小国は臣従しやすい。臣従国は3年後に併合できる。</p></div>
      <div><b>人物</b><p>人物は年を取り、亡くなると世継ぎが家を継ぐ。幼い当主には後見がつく。大将と城主の能力が戦と内政を左右する。</p></div>
      <div><b>目標</b><p>世界のすべての都市を自国か臣従国にすれば世界統一。上洛・天下統一・海を越えて などの功業は道しるべで、達しても遊びは続く。</p></div>
    </div><div class="btns"><button data-act="close-modal">閉じる</button></div>`, 'mid');
  };

  if (typeof window !== 'undefined') window.addEventListener('load', () => MAIN.boot());
})(typeof window !== 'undefined' ? window : globalThis);
