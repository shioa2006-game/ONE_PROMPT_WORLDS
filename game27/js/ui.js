// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ 画面の部品（上の帯・横の板・帳面・知らせ）
(function (root) {
  'use strict';
  const MM = root.MM, D = MM.DATA;
  const UI = MM.UI = {};
  let G = null, Sim = null;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f1 = v => MM.fmt1 ? MM.fmt1(v) : (Math.round(v * 10) / 10).toString();
  const sgn = v => (v >= 0 ? '+' : '−') + f1(Math.abs(v));
  const sgnI = v => (v >= 0 ? '+' : '−') + MM.fmt(Math.abs(v));
  const tstr = k => k >= 10 ? f1(k / 10) + '万' : f1(k) + '千';
  UI.tstr = tstr;
  const BAB = { farm: '農', pasture: '牧', workshop: '工', market: '市', barracks: '兵', academy: '学', temple: '寺', port: '港', wall: '壁', monument: '碑' };
  const TERR = { plains: '平地', steppe: '草原', desert: '砂漠', forest: '森', mountain: '山', jungle: '密林' };
  UI.TERR = TERR;
  const colOf = f => MM.Render.colOf(f);
  const fname = f => Sim.fname(null, f);
  const chipF = f => '<span class="fchip" style="--c:' + colOf(f) + '">' + esc(fname(f)) + '</span>';
  UI.chipF = chipF;
  const goodChip = (g, extra) => { const G0 = Sim.GOOD[g]; return G0 ? '<span class="good' + (extra || '') + '" style="--c:' + G0.c + '" data-tip="' + esc(G0.n + '：' + G0.d) + '"><i>' + G0.n[0] + '</i>' + G0.n + '</span>' : ''; };
  UI.goodChip = goodChip;
  const spChip = sp => { const s = Sim.SPH[sp]; return '<span class="sp" style="--c:' + s.c + '">' + s.n + '</span>'; };

  UI.init = function (game) {
    G = game; Sim = MM.Sim;
    document.addEventListener('click', e => { $('tip').classList.add('hidden'); onClick(e); });
    document.addEventListener('mouseover', onTipOver);
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('[data-tip]')) $('tip').classList.add('hidden'); });
    document.addEventListener('mousemove', e => { const t = $('tip'); if (!t.classList.contains('hidden')) placeTip(e.clientX, e.clientY); });
  };

  // ---------- 小さな説明（data-tip） ----------
  function onTipOver(e) {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) return;
    if (dlgCur && !el.closest('#dlg')) return;
    const t = $('tip');
    t.innerHTML = esc(el.dataset.tip).replace(/\n/g, '<br>');
    t.classList.remove('hidden');
    placeTip(e.clientX, e.clientY);
  }
  function placeTip(x, y) {
    const t = $('tip'); const w = t.offsetWidth, h = t.offsetHeight;
    let L = x + 14, T = y + 16;
    if (L + w > innerWidth - 6) L = x - w - 10;
    if (T + h > innerHeight - 6) T = y - h - 10;
    t.style.left = L + 'px'; t.style.top = T + 'px';
  }

  // ---------- クリックをまとめて受ける ----------
  function onClick(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const d = el.dataset;
    if (el.disabled || el.classList.contains('off')) { if (d.why) G.toast(d.why); return; }
    e.stopPropagation();
    MM.Audio && MM.Audio.play('click');
    const S = G.S, f = S ? S.player : null;
    const n = x => (x === undefined ? undefined : +x);
    switch (d.act) {
      case 'selCity': if (d.tab) UI.cityTab = d.tab; G.select({ type: 'city', id: n(d.ci) }, true); break;
      case 'selArmy': G.select({ type: 'army', id: n(d.id) }, true); break;
      case 'fly': { const p = MM.Render.cityXY(n(d.ci)); MM.Render.flyTo(p.x, p.y, Math.max(MM.Render.cam.z, 60)); if (d.sel) G.select({ type: 'city', id: n(d.ci) }); break; }
      case 'build': G.doBuild(n(d.ci), d.t); break;
      case 'cancel': G.doCancel(n(d.ci)); break;
      case 'recruit': G.doRecruit(n(d.ci), d.u, d.k === 'max' ? 999 : +d.k); break;
      case 'tab': UI.cityTab = d.tab; UI.side(); break;
      case 'tradePick': G.tradePick(n(d.ci)); break;
      case 'tradeOpen': G.doTrade(n(d.a), n(d.b)); break;
      case 'tradeClose': G.doCloseTrade(n(d.i)); break;
      case 'move': G.setMoveMode(!G.moveMode); break;
      case 'stay': G.doOrder(n(d.id), null); break;
      case 'merge': G.doMerge(n(d.id), n(d.other)); break;
      case 'split': G.doSplit(n(d.id)); break;
      case 'disband': G.confirm('この軍勢を解散しますか？（兵の一部は町に戻る）', () => G.doDisband(n(d.id))); break;
      case 'leader': G.doLeader(n(d.id), d.p || null); break;
      case 'persuade': G.doPersuade(n(d.ci)); break;
      case 'sheet': UI.sheet(d.s, d.arg); break;
      case 'closeSheet': UI.closeSheet(); break;
      case 'dipSel': UI.dipSel = d.f; UI.sheet('diplo'); break;
      case 'diplo': G.doDiplo(d.f, d.k); break;
      case 'focus': G.doFocus(d.sp); break;
      case 'mode': G.setMode(d.m); break;
      case 'home': G.home(); break;
      case 'zoom': MM.Render.zoomAt(innerWidth / 2, innerHeight / 2, +d.k); break;
      case 'endTurn': G.endTurn(); break;
      case 'dlg': UI.dlgAnswer(d.v); break;
      case 'patron': G.doPatron(); break;
      case 'tradeCancel': G.tradeCancel(); UI.side(); break;
      case 'answer': G.doAnswer(n(d.id), d.v === '1'); break;
      case 'logf': UI.logFilter = d.v; UI.sheet('log'); break;
      case 'save': G.saveGame(true); break;
      case 'load': G.loadGame(); break;
      case 'sound': G.toggleSound(); UI.sheet('menu'); break;
      case 'toTitle': G.confirm('タイトルにもどりますか？（季節の終わりに自動で保存しています）', () => G.toTitle()); break;
      case 'help': UI.sheet('help'); break;
      case 'pickNation': G.pickNation(d.f); break;
      case 'start': G.startGame(); break;
      case 'continue': G.continueGame(); break;
      case 'newGame': G.showNations(); break;
      case 'endless': G.endless(); break;
      case 'deselect': G.select(null); break;
      default: if (G.extraAct) G.extraAct(d);
    }
  }

  // ======================================================================
  //  上の帯
  // ======================================================================
  UI.top = function () {
    const S = G.S; if (!S) return;
    const f = S.player, F = S.fac[f], fd = Sim.FD[f];
    const inc = Sim.income(S, f);
    F.lastInc = inc;
    const M = Sim.mods(S, f);
    const ruler = Sim.pdef(S, F.ruler);
    const age = ruler ? Sim.year(S) - ruler.born : 0;
    const left = D.END_TURN - S.turn;
    const sp = F.focus, spd = Sim.SPH[sp];
    const p = F.prog[sp] || 0, tier = Sim.bl(S, f, sp);
    const nextT = tier < 3 ? D.TIERS[tier] : D.TIERS[2], prevT = tier > 0 ? D.TIERS[tier - 1] : 0;
    const pct = tier >= 3 ? 100 : MM.clamp((p - prevT) / (nextT - prevT) * 100, 0, 100);
    const lux = [...M.goods.keys()].filter(g => Sim.GOOD[g].k === 'lux').length;
    const goodsTip = '手に入る品 ' + M.goods.size + '種（ぜいたく品' + lux + '）\n' + [...M.goods.keys()].map(g => Sim.GOOD[g].n).join('・') + '\nぜいたく品は税と民心を上げる。兵や施設に要る品もある';
    const goldTip = '金 ' + MM.fmt(F.gold) + '\n税 +' + f1(inc.tax) + '\n交易 +' + f1(inc.trade) + (inc.tribIn ? '\n貢ぎ物 +' + f1(inc.tribIn) : '') + (inc.tribOut ? '\n宗主への貢ぎ −' + f1(inc.tribOut) : '') + '\n兵の維持 −' + f1(inc.upG) + '\n＝ 毎季 ' + sgn(inc.gold);
    const foodTip = '兵糧 ' + MM.fmt(F.food) + '\n生産 +' + f1(inc.foodIn) + '\n兵の食べる分 −' + f1(inc.upF) + '\n＝ 毎季 ' + sgn(inc.food) + '\n尽きると兵が逃げる';
    const learnTip = '学問 毎季 +' + f1(inc.learn) + '\nいま学ぶ文化：' + spd.n + '（' + Math.floor(p) + (tier < 3 ? '/' + nextT : '') + '）\n学問所・文化の高い都市・学識の人で増える';
    $('top').innerHTML =
      '<div class="crest" style="--c:' + fd.col + '" data-act="sheet" data-s="realm" data-tip="国の書をひらく">' + esc(fd.n[0]) + '</div>' +
      '<div class="tname" data-act="sheet" data-s="realm"><b>' + esc(fd.full) + '<span class="title t' + F.title + '">' + D.titles[F.title].n + '</span></b><small>君主 ' + esc(ruler ? ruler.n : '') + '（' + age + '歳）</small></div>' +
      '<div class="tdate"><b>' + MM.dateStr(S.turn) + '</b><small>' + (S.endless ? '果てしない世' : left > 0 ? '一区切りまで ' + left + '季' : '一区切り') + '</small></div>' +
      '<div class="res" data-tip="' + esc(goldTip) + '"><i class="ic gold">金</i><b>' + MM.fmt(F.gold) + '</b><small class="' + (inc.gold < 0 ? 'neg' : 'pos') + '">' + sgnI(inc.gold) + '</small></div>' +
      '<div class="res" data-tip="' + esc(foodTip) + '"><i class="ic food">糧</i><b>' + MM.fmt(F.food) + '</b><small class="' + (inc.food < 0 ? 'neg' : 'pos') + '">' + sgnI(inc.food) + '</small></div>' +
      '<div class="res learn" data-act="sheet" data-s="culture" data-tip="' + esc(learnTip) + '"><i class="ic learn" style="--c:' + spd.c + '">学</i><span class="lbar"><span style="width:' + pct + '%;background:' + spd.c + '"></span><em>' + spd.n + ' ' + (tier < 3 ? Math.floor(p) + '/' + nextT : '極') + '</em></span><small class="pos">+' + f1(inc.learn) + '</small></div>' +
      '<div class="res" data-act="sheet" data-s="realm" data-tip="' + esc(goodsTip) + '"><i class="ic goods">品</i><b>' + M.goods.size + '</b><small>種</small></div>' +
      '<div class="res" data-tip="使者：この季節に送れる外交（贈り物・同盟・和睦・説得…）の数"><i class="ic env">使</i><b>' + F.env + '</b></div>' +
      '<nav class="tbtns">' +
      '<button data-act="sheet" data-s="realm">国の書</button>' +
      '<button data-act="sheet" data-s="diplo">外交' + (S.pending.length ? '<em class="badge">' + S.pending.length + '</em>' : '') + '</button>' +
      '<button data-act="sheet" data-s="culture">文化</button>' +
      '<button data-act="sheet" data-s="people">人物</button>' +
      '<button data-act="sheet" data-s="log">年代記</button>' +
      '<button data-act="sheet" data-s="menu" class="icon" data-tip="保存・設定・遊び方">☰</button>' +
      '</nav>';
  };

  // ======================================================================
  //  道しるべ
  // ======================================================================
  UI.hints = function () {
    const S = G.S; if (!S) return;
    const hs = Sim.hints(S);
    const goals = G.goals ? G.goals() : [];
    $('hints').innerHTML = '<h4>次の一手</h4>' + hs.map(h =>
      '<div class="hint k-' + h.k + '"' + (h.ci !== undefined && h.ci !== null ? ' data-act="fly" data-sel="1" data-ci="' + h.ci + '"' : (h.k === 'learn' ? ' data-act="sheet" data-s="culture"' : h.k === 'goods' || h.k === 'title' ? ' data-act="sheet" data-s="realm"' : '')) + '>' + esc(h.text) + '</div>').join('') +
      goals.map(g => '<div class="hint goal">' + esc(g) + '</div>').join('');
  };

  // ======================================================================
  //  横の板（選んだ都市・軍勢）
  // ======================================================================
  UI.cityTab = 'build';
  let sideKey = '';
  UI.side = function () {
    const S = G.S, el = $('side');
    if (!S || !G.sel) { el.classList.add('hidden'); el.innerHTML = ''; sideKey = ''; return; }
    el.classList.remove('hidden');
    const k = G.sel.type + ':' + G.sel.id + ':' + (G.sel.type === 'city' ? UI.cityTab : '');
    if (k !== sideKey) { sideKey = k; requestAnimationFrame(() => { el.scrollTop = 0; }); el.scrollTop = 0; }
    if (G.sel.type === 'city') el.innerHTML = cityPanel(S, G.sel.id);
    else if (G.sel.type === 'army') {
      const a = S.armies.find(x => x.id === G.sel.id);
      if (!a) { G.sel = null; el.classList.add('hidden'); return; }
      el.innerHTML = armyPanel(S, a);
    }
  };

  function statRow(label, val, tip, cls) { return '<div class="st' + (cls ? ' ' + cls : '') + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : '') + '><span>' + label + '</span><b>' + val + '</b></div>'; }

  function cityPanel(S, ci) {
    const c = S.cities[ci], d = D.cities[ci], f = S.player, o = c.o;
    const mine = o === f;
    const e = Sim.cityEcon(S, ci);
    const isCap = o !== 'free' && S.fac[o].cap === ci;
    let h = '<div class="ph" style="--c:' + colOf(o) + '"><button class="x" data-act="deselect">×</button>' +
      '<h2>' + (isCap ? '<span class="star">★</span>' : '') + esc(d.n) + '</h2>' +
      '<div class="sub">' + chipF(o) + spChip(d.sp) + '<span class="tchip">' + TERR[e.terr] + '</span>' + (d.port ? '<span class="tchip"' + (c.port ? ' data-tip="港は都市の区画を使わない（海辺に建つ）"' : '') + '>' + (c.port ? '港 Lv' + c.port : '港町') + '</span>' : '') + goodChip(d.g) + '</div></div>';
    h += '<div class="stats">' +
      statRow('人口', MM.popStr(c.pop) + '<small>/' + MM.popStr(e.cap) + '</small>', '人口が増えると税と区画が増える。上限は農地で上がる') +
      statRow('民心', Math.round(c.loyal) + '<small>→' + Math.round(e.loyT) + '</small>', loyTip(e), c.loyal < 30 ? 'warn' : '') +
      statRow('文化', Math.floor(c.cul), '施設の段を上げるのに要る（Lv2：30、Lv3：55）。寺院・学問所で伸びる') +
      statRow('守備兵', tstr(c.gar) + '<small>/' + tstr(e.garMax) + '</small>', '城を守る兵。季節ごとに回復する') +
      statRow('城壁', c.wall ? 'Lv' + c.wall : 'なし', '城壁は守る力を大きく上げる') +
      (mine ? statRow('収入', '<span class="ic gold sm">金</span>' + f1(e.gold) + ' <span class="ic food sm">糧</span>' + f1(e.food) + ' <span class="ic learn sm">学</span>' + f1(e.learn), 'この都市が毎季生むもの') : '') +
      '</div>';
    if (c.sg) h += '<div class="alert">⚔ ' + esc(fname(c.sg.f)) + 'に包囲されている（' + c.sg.t + '季）</div>';
    if (mine) {
      h += slotGrid(S, ci);
      h += '<div class="tabs">' + [['build', '建てる'], ['army', '兵を募る'], ['trade', '交易']].map(t => '<button class="' + (UI.cityTab === t[0] ? 'on' : '') + '" data-act="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
      // 普請中の行はタブの下に（タブの位置がずれないように）
      if (c.job && UI.cityTab === 'build') {
        const nm = c.job.t === 'wall' ? '城壁' : c.job.t === 'monument' ? D.MONUMENT.names[Sim.FD[f].sp] : Sim.BLD[c.job.t].n;
        h += '<div class="job"><span>普請中：<b>' + nm + (c.job.lv > 1 ? ' Lv' + c.job.lv : '') + '</b>（あと' + c.job.left + '季）</span><button class="sm" data-act="cancel" data-ci="' + ci + '">やめる</button></div>';
      }
      if (UI.cityTab === 'build') h += buildList(S, ci);
      else if (UI.cityTab === 'army') h += recruitList(S, ci);
      else h += tradeList(S, ci);
    } else {
      h += foreignCity(S, ci);
    }
    // ここにいる軍勢
    const here = S.armies.filter(a => a.at === ci && !(a.path.length && a.prog > 0));
    if (here.length) {
      h += '<h3>ここにいる軍勢</h3><div class="alist">' + here.map(a => armyRow(S, a)).join('') + '</div>';
    }
    return h;
  }
  function loyTip(e) {
    const P = e.loyParts, N = { base: 'もと', temple: '寺院', faith: '徳・ぜいたく品', foreign: '異なる文化', unrest: '征服の傷', capital: '都', crowd: '人があふれる', size: '国が大きい', monument: '大建築' };
    let s = '民心は毎季、目標の値に近づく\n';
    for (const k in P) if (P[k]) s += N[k] + ' ' + (P[k] > 0 ? '+' : '') + P[k] + '\n';
    s += '目標 ' + Math.round(e.loyT) + '\n民心が低いと税が減り、15を切ると反乱が起きる';
    return s;
  }
  function slotGrid(S, ci) {
    const c = S.cities[ci];
    const open = Sim.slotsOpen(c.pop);
    let h = '<div class="slots">';
    for (let k = 0; k < 8; k++) {
      const b = c.bld[k];
      if (b) { const B = Sim.BLD[b.t]; h += '<div class="slot b" data-tip="' + esc(B.n + ' Lv' + b.lv + '\n' + B.eff[b.lv - 1]) + '"><i>' + BAB[b.t] + '</i><span>' + B.n + '</span><em>' + '★'.repeat(b.lv) + '</em></div>'; }
      else if (k < open) h += '<div class="slot open" data-tip="空いた区画。「建てる」から施設を選ぶ"><i>＋</i><span>空き</span></div>';
      else h += '<div class="slot lock" data-tip="人口' + (k - 2) * 4 + '万でひらく"><i>・</i><span>人口' + (k - 2) * 4 + '万</span></div>';
    }
    h += '</div>';
    return h;
  }
  function buildList(S, ci) {
    const f = S.player, c = S.cities[ci], M = Sim.mods(S, f), d = D.cities[ci];
    const rows = [];
    const types = D.buildings.map(b => b.id).concat(['wall']);
    for (const t of types) {
      if (t === 'port' && !d.port) continue;
      const lv = Sim.lvOf(c, t);
      if (lv >= 3) continue;
      const cb = Sim.canBuild(S, f, ci, t, M);
      if (!cb.ok && cb.why === '最高の段') continue;
      const nm = t === 'wall' ? '城壁' : Sim.BLD[t].n;
      const eff = t === 'wall' ? ['守り×1.3・守備兵の上限+2千', '守り×1.6・守備兵の上限+2千', '守り×1.9・守備兵の上限+2千（鉄が要る）'][lv] : Sim.BLD[t].eff[lv];
      const desc = t === 'wall' ? '敵の攻めを大きく弱める' : Sim.BLD[t].d;
      rows.push({ t, nm, lv: lv + 1, cb, eff, desc, ok: cb.ok });
    }
    // 大建築
    const F = S.fac[f];
    if (F.cap === ci && !c.mon) {
      const cb = Sim.canBuild(S, f, ci, 'monument', M);
      if (cb.why !== '大建築は国にひとつ') rows.push({ t: 'monument', nm: D.MONUMENT.names[Sim.FD[f].sp], lv: 1, cb, eff: '全都市の民心+6・都の文化+1.5', desc: D.MONUMENT.d, ok: cb.ok, mon: true });
    }
    rows.sort((a, b) => (b.ok - a.ok));
    let h = '<div class="blist">';
    for (const r of rows) {
      const cost = r.cb.cost !== undefined ? r.cb.cost : '';
      const why = r.ok ? '' : r.cb.why;
      h += '<div class="brow' + (r.ok ? '' : ' no') + (r.mon ? ' mon' : '') + '" data-tip="' + esc(r.desc) + '">' +
        '<i class="bi">' + BAB[r.t] + '</i><div class="bt"><b>' + r.nm + (r.lv > 1 ? ' <small>Lv' + r.lv + 'へ</small>' : '') + '</b><span>' + esc(r.eff) + '</span>' + (why ? '<em>' + esc(why) + '</em>' : '') + '</div>' +
        '<button class="bb" data-act="build" data-ci="' + ci + '" data-t="' + r.t + '"' + (r.ok ? '' : ' disabled') + '><span class="ic gold sm">金</span>' + cost + (r.cb.turns ? '<small>' + r.cb.turns + '季</small>' : '') + '</button></div>';
    }
    if (!rows.length) h += '<p class="note">建てられるものはない</p>';
    h += '</div>';
    return h;
  }
  function recruitList(S, ci) {
    const f = S.player, M = Sim.mods(S, f);
    const info = Sim.recruitInfo(S, f, ci);
    let h = '<p class="note">この季節あと <b>' + tstr(info.left) + '</b> 募れる（兵舎で増える）。募ると人口が少し減る。</p><div class="ulist">';
    for (const u of D.units) {
      const ok = Sim.unitOk(S, f, ci, u.id, M);
      if (!ok.ok && ok.locked && u.sp !== Sim.FD[f].sp && Sim.bl(S, f, u.sp) < 1) continue;
      const stat = '攻' + u.atk + ' 守' + u.def + ' 速' + u.spd;
      const tip = u.n + '：' + u.d + '\n' + stat + '\n千人あたり 金' + u.cost + '（維持費は毎季その' + Math.round(Sim.UPKEEP * 1000) / 10 + '%）';
      h += '<div class="urow' + (ok.ok ? '' : ' no') + '" data-tip="' + esc(tip) + '"><div class="ut"><b>' + u.n + '</b><span>' + stat + '・金' + u.cost + '/千</span>' + (ok.ok ? '' : '<em>' + esc(ok.why) + '</em>') + '</div>';
      if (ok.ok) h += ['1', '3', 'max'].map(k => '<button class="sm" data-act="recruit" data-ci="' + ci + '" data-u="' + u.id + '" data-k="' + k + '"' + (info.left < 0.5 ? ' disabled' : '') + '>' + (k === 'max' ? '最大' : '+' + k + '千') + '</button>').join('');
      h += '</div>';
    }
    h += '</div>';
    return h;
  }
  function tradeList(S, ci) {
    const f = S.player, M = Sim.mods(S, f);
    const e = Sim.cityEcon(S, ci, M);
    const mine = S.trades.map((r, i) => ({ r, i })).filter(x => x.r.f === f && x.r.a === ci);
    const free = Sim.tradeFree(S, ci, M);
    let h = '<p class="note">交易路：' + mine.length + ' / ' + e.tslots + '本（市場・港で増える）。相手の都市の品が手に入り、毎季の金になる。</p>';
    if (free > 0) h += '<button class="wide gold" data-act="tradePick" data-ci="' + ci + '">交易路をひらく（地図で相手を選ぶ）</button>';
    else if (!e.tslots) h += '<p class="note warn">市場か港を建てると交易路をひらける。</p>';
    h += mine.map(x => '<div class="trow"><span>→ ' + esc(D.cities[x.r.b].n) + ' ' + goodChip(D.cities[x.r.b].g) + '</span><b>+' + f1(x.r.inc) + '</b><button class="sm" data-act="tradeClose" data-i="' + x.i + '">切る</button></div>').join('');
    const inbound = S.trades.filter(r => r.b === ci && r.f !== f);
    if (inbound.length) h += '<p class="note">' + inbound.map(r => esc(fname(r.f)) + 'の' + esc(D.cities[r.a].n) + 'から交易路が来ている').join('<br>') + '</p>';
    return h;
  }
  function foreignCity(S, ci) {
    const c = S.cities[ci], f = S.player, o = c.o;
    let h = '';
    if (o === 'free') {
      const cp = Sim.canPersuade(S, f, ci);
      h += '<p class="note">どの国にも属さない独立勢力の都市。隣に自分の都市があれば、使者を送って説得できる。攻め取ることもできる。</p>';
      h += '<button class="wide" data-act="persuade" data-ci="' + ci + '"' + (cp.ok ? '' : ' disabled data-why="' + esc(cp.why) + '"') + '>説得する' + (cp.cost ? '（金' + cp.cost + '・見こみ' + Math.round((cp.chance || 0) * 100) + '%）' : '') + '</button>';
      if (!cp.ok) h += '<p class="note warn">' + esc(cp.why) + '</p>';
    } else {
      const rel = Sim.rel(S, f, o);
      const st = Sim.atWar(S, f, o) ? '<b class="neg">戦争中</b>' : Sim.allied(S, f, o) ? '<b class="pos">同盟</b>' : S.lord[o] === f ? '臣下' : S.lord[f] === o ? '宗主' : Sim.relLabel(rel) + '（' + rel + '）';
      h += '<div class="stats">' + statRow('間柄', st) + statRow('国の力', Math.round(Sim.power(S, o)) + '<small> / 自国 ' + Math.round(Sim.power(S, f)) + '</small>', '軍勢・守備兵・金からみた目安') + '</div>';
      h += '<button class="wide" data-act="dipSel" data-f="' + o + '">' + esc(fname(o)) + 'と外交する</button>';
      if (Sim.atWar(S, f, o)) h += '<p class="note">軍勢を選んでこの都市をクリックすると攻めに向かう。</p>';
    }
    return h;
  }
  function armyRow(S, a) {
    const k = Object.values(a.u).reduce((s, v) => s + v, 0);
    const L = a.lead ? Sim.pdef(S, a.lead) : null;
    const st = a.att != null ? '包囲中' : a.path.length ? '移動中' : '待機';
    return '<div class="arow" data-act="selArmy" data-id="' + a.id + '" style="--c:' + colOf(a.f) + '"><i></i><b>' + esc(L ? L.n : '将なし') + '</b><span>' + tstr(k) + '</span><em>' + st + '</em></div>';
  }

  function armyPanel(S, a) {
    const f = S.player, mine = a.f === f;
    const L = a.lead ? Sim.pdef(S, a.lead) : null;
    const k = Object.values(a.u).reduce((s, v) => s + v, 0);
    const M = Sim.mods(S, a.f);
    let h = '<div class="ph" style="--c:' + colOf(a.f) + '"><button class="x" data-act="deselect">×</button><h2>' + esc(L ? L.n : '将なし') + 'の軍勢</h2><div class="sub">' + chipF(a.f) + '<span class="tchip">' + tstr(k) + '</span></div></div>';
    if (L) h += '<div class="person"><span>統率 <b>' + L.lead + '</b></span>' + (L.trait ? '<span class="trait" data-tip="' + esc(D.TRAITS[L.trait].d) + '">' + D.TRAITS[L.trait].n + '</span>' : '') + '</div>';
    h += '<div class="comp">' + Object.keys(a.u).filter(u => a.u[u] > 0.05).map(u => '<span class="uchip" data-tip="' + esc(Sim.U[u].n + '：' + Sim.U[u].d) + '">' + Sim.U[u].n + ' <b>' + tstr(a.u[u]) + '</b></span>').join('') + '</div>';
    const where = D.cities[a.at].n;
    let status;
    if (a.att != null) status = '⚔ ' + esc(D.cities[a.att].n) + 'を攻めている';
    else if (a.path.length) { const p = Sim.findPath(S, a.f, a.at, a.path[a.path.length - 1], { ls: Sim.landSpd(S, a, M), ss: Sim.seaSpd(S, a, M) }); status = '→ ' + esc(D.cities[a.path[a.path.length - 1]].n) + ' へ' + (p ? '（あと' + Math.max(1, Math.ceil(p.turns - a.prog / 2 - 1e-6)) + '季ほど）' : ''); }
    else status = esc(where) + 'で待機';
    h += '<div class="stats">' + statRow('いま', status) + statRow('戦力', Math.round(Sim.armyStr(S, a)), '兵の数・兵種・将の統率からの目安') + statRow('移動力', '陸' + Sim.landSpd(S, a, M) + '・海' + Sim.seaSpd(S, a, M), '道の重さを1季でこれだけ進む') + '</div>';
    if (mine) {
      h += '<button class="wide ' + (G.moveMode ? 'on' : 'gold') + '" data-act="move">' + (G.moveMode ? '行き先をえらんでいます…（地図の都市をクリック）' : '移動・攻撃（地図の都市をクリック）') + '</button>';
      h += '<div class="btnrow">';
      if (a.path.length || a.att != null) h += '<button data-act="stay" data-id="' + a.id + '">止まる</button>';
      const others = S.armies.filter(x => x !== a && x.f === f && x.at === a.at && !(x.path.length && x.prog > 0));
      for (const o of others) h += '<button data-act="merge" data-id="' + a.id + '" data-other="' + o.id + '">' + esc(Sim.pname(S, o.lead)) + '隊と合流</button>';
      if (k >= 2) h += '<button data-act="split" data-id="' + a.id + '">半分に分ける</button>';
      h += '<button data-act="disband" data-id="' + a.id + '">解散</button></div>';
      // 将
      const idle = Sim.idleOfficers(S, f).filter(id => id !== a.lead);
      if (idle.length) {
        h += '<h3>将を替える</h3><div class="plist">' + idle.slice(0, 8).map(id => { const p = Sim.pdef(S, id); return '<button class="sm" data-act="leader" data-id="' + a.id + '" data-p="' + id + '" data-tip="' + esc(p.n + '\n統率' + p.lead + ' 政治' + p.pol + ' 魅力' + p.cha + (p.trait ? '\n' + D.TRAITS[p.trait].n + '：' + D.TRAITS[p.trait].d : '')) + '">' + esc(p.n) + ' <small>' + p.lead + '</small></button>'; }).join('') + '</div>';
      }
      if (S.cities[a.at].o === f) h += '<button class="wide" data-act="selCity" data-tab="army" data-ci="' + a.at + '">' + esc(where) + 'で兵を募る</button>';
    }
    return h;
  }

  // ======================================================================
  //  帳面（大きな板）
  // ======================================================================
  UI.sheetName = null;
  UI.sheet = function (name, arg) {
    const S = G.S;
    if (!S && name !== 'help') return;
    if (UI.sheetName !== name) UI.dipOrder = null;
    UI.sheetName = name;
    $('tip').classList.add('hidden');
    const el = $('sheet');
    el.classList.remove('hidden');
    let h = '<div class="sh-in"><button class="x" data-act="closeSheet">×</button>';
    if (name === 'realm') h += realmSheet(S);
    else if (name === 'diplo') h += diploSheet(S);
    else if (name === 'culture') h += cultureSheet(S);
    else if (name === 'people') h += peopleSheet(S);
    else if (name === 'log') h += logSheet(S);
    else if (name === 'menu') h += menuSheet(S);
    else if (name === 'help') h += helpSheet();
    h += '</div>';
    el.innerHTML = h;
    void arg;
  };
  UI.closeSheet = function () { UI.dipOrder = null; UI.sheetName = null; $('sheet').classList.add('hidden'); $('sheet').innerHTML = ''; };
  UI.refreshSheet = function () { if (UI.sheetName) UI.sheet(UI.sheetName); };

  function realmSheet(S) {
    const f = S.player, F = S.fac[f], M = Sim.mods(S, f);
    const inc = Sim.income(S, f);
    const tn = Sim.titleNeeds(S, f);
    const sc = Sim.score(S, f);
    let h = '<h2>国の書 <small>' + esc(Sim.FD[f].full) + '・' + D.titles[F.title].n + '</small></h2><div class="cols">';
    // 称号
    h += '<section><h3>称号</h3><div class="titles">' + D.titles.map((t, q) => '<span class="' + (q <= F.title ? 'got' : '') + (q === F.title + 1 ? ' next' : '') + '">' + t.n + '</span>').join('<i>›</i>') + '</div>';
    if (tn) {
      const n = tn.need, hv = tn.have;
      const part = (lab, a, b) => '<div class="need"><span>' + lab + '</span><span class="nbar"><span style="width:' + MM.clamp(a / b * 100, 0, 100) + '%"></span></span><b class="' + (a >= b ? 'pos' : '') + '">' + a + ' / ' + b + '</b></div>';
      h += '<p class="note">「' + tn.title + '」になるには：</p>' + (n.cities ? part('都市', hv.cities, n.cities) : '') + (n.goods ? part('品の種類', hv.goods, n.goods) : '') + (n.boons ? part('文化の恵み', hv.boons, n.boons) : '');
      if (F.title >= 3) h += '<p class="note">「世界帝国」はユーラシアの大半を治めた者だけの称号。</p>';
    } else h += '<p class="note pos">世界帝国。これ以上の称号はない。</p>';
    h += '<p class="note">点数 <b>' + sc.total + '</b>（都市' + sc.nc + '・人口' + MM.popStr(sc.pop) + '・品' + sc.ng + '・恵み' + sc.nb + '・交易路' + sc.nr + (sc.nm ? '・大建築' + sc.nm : '') + '）</p>';
    // 収支
    h += '<h3>毎季の収支</h3><table class="tbl"><tr><td>税</td><td class="pos">+' + f1(inc.tax) + '</td></tr><tr><td>交易</td><td class="pos">+' + f1(inc.trade) + '</td></tr>' + (inc.tribIn ? '<tr><td>臣下の貢ぎ物</td><td class="pos">+' + f1(inc.tribIn) + '</td></tr>' : '') + (inc.tribOut ? '<tr><td>宗主への貢ぎ</td><td class="neg">−' + f1(inc.tribOut) + '</td></tr>' : '') + '<tr><td>兵の維持</td><td class="neg">−' + f1(inc.upG) + '</td></tr><tr class="sum"><td>金</td><td>' + sgn(inc.gold) + '</td></tr><tr><td>兵糧（生産−消費）</td><td>' + f1(inc.foodIn) + ' − ' + f1(inc.upF) + ' = ' + sgn(inc.food) + '</td></tr><tr><td>学問</td><td class="pos">+' + f1(inc.learn) + '</td></tr></table></section>';
    // 品
    h += '<section><h3>品（' + M.goods.size + ' / ' + D.goods.length + '種）</h3><p class="note">ぜいたく品は1種ごとに税+2%・民心+1.5。馬・鉄・象は兵や施設に要る。持っていない品は、産地の都市を取るか、交易路を結ぶと手に入る。</p><div class="glist">';
    const SRC = { own: '自国', trade: '交易', vassal: '臣下', pasture: '牧場' };
    for (const g of D.goods) {
      const has = M.goods.get(g.id);
      const prod = D.cities.map((c, i) => i).filter(i => D.cities[i].g === g.id);
      const near = prod.slice(0, 4).map(i => D.cities[i].n).join('・') + (prod.length > 4 ? '…' : '');
      h += '<div class="gl' + (has ? ' has' : '') + '">' + goodChip(g.id, has ? '' : ' dim') + '<span>' + (has ? (SRC[has] || has) : '産地：' + esc(near || '—')) + '</span></div>';
    }
    h += '</div>';
    // 都市
    const own = S.cities.map((c, i) => i).filter(i => S.cities[i].o === f).sort((a, b) => S.cities[b].pop - S.cities[a].pop);
    h += '<h3>都市（' + own.length + '）</h3><table class="tbl cities"><tr><th>都市</th><th>人口</th><th>民心</th><th>施設</th><th>普請</th></tr>' + own.map(ci => {
      const c = S.cities[ci];
      return '<tr data-act="fly" data-sel="1" data-ci="' + ci + '"><td>' + (S.fac[f].cap === ci ? '★' : '') + esc(D.cities[ci].n) + '</td><td>' + MM.popStr(c.pop) + '</td><td class="' + (c.loyal < 30 ? 'neg' : '') + '">' + Math.round(c.loyal) + '</td><td>' + c.bld.filter(Boolean).map(b => BAB[b.t] + (b.lv > 1 ? b.lv : '')).join(' ') + (c.port ? ' 港' + (c.port > 1 ? c.port : '') : '') + (c.wall ? ' 壁' + c.wall : '') + (c.mon ? ' 碑' : '') + '</td><td>' + (c.job ? (c.job.t === 'wall' ? '壁' : c.job.t === 'monument' ? '碑' : BAB[c.job.t]) + '…' + c.job.left : '') + '</td></tr>';
    }).join('') + '</table></section></div>';
    return h;
  }

  UI.dipSel = null;
  function diploSheet(S) {
    const f = S.player, F = S.fac[f];
    let h = '<h2>外交 <small>使者 ' + F.env + '人（毎季もどる）</small></h2>';
    if (S.pending.length) {
      h += '<div class="pend">' + S.pending.map(p => '<div class="prow"><span>' + chipF(p.from) + esc(p.text) + '</span><button data-act="answer" data-id="' + p.id + '" data-v="1">受ける</button><button data-act="answer" data-id="' + p.id + '" data-v="0">ことわる</button></div>').join('') + '</div>';
    }
    // 国の並び：かかわりの深い順
    const nb = new Set();
    S.cities.forEach((c, ci) => { if (c.o !== f) return; for (const l of MM.World.adj[ci]) { const o = S.cities[l.to].o; if (o !== f && o !== 'free') nb.add(o); } });
    const list = Object.keys(S.fac).filter(g => g !== f && S.fac[g].alive).map(g => ({ g, sc: (Sim.atWar(S, f, g) ? 1000 : 0) + (Sim.allied(S, f, g) || S.lord[g] === f || S.lord[f] === g ? 500 : 0) + (nb.has(g) ? 300 : 0) + Sim.power(S, g) / 50 }));
    list.sort((a, b) => b.sc - a.sc);
    if (UI.dipOrder) { const ord = UI.dipOrder; list.sort((a, b) => (ord.indexOf(a.g) < 0 ? 999 : ord.indexOf(a.g)) - (ord.indexOf(b.g) < 0 ? 999 : ord.indexOf(b.g))); }
    UI.dipOrder = list.map(x => x.g);
    if (!UI.dipSel || !S.fac[UI.dipSel] || !S.fac[UI.dipSel].alive) UI.dipSel = list.length ? list[0].g : null;
    h += '<div class="dip"><div class="dlist">' + list.map(x => {
      const g = x.g, rel = Sim.rel(S, f, g);
      const tag = Sim.atWar(S, f, g) ? '<em class="neg">戦争</em>' : Sim.allied(S, f, g) ? '<em class="pos">同盟</em>' : S.lord[g] === f ? '<em class="pos">臣下</em>' : S.lord[f] === g ? '<em>宗主</em>' : S.truce[Sim.key(f, g)] ? '<em>休戦</em>' : nb.has(g) ? '<em class="dim">隣国</em>' : '';
      return '<div class="drow' + (UI.dipSel === g ? ' on' : '') + '" data-act="dipSel" data-f="' + g + '" style="--c:' + colOf(g) + '"><i></i><b>' + esc(Sim.FD[g].n) + '</b>' + tag + '<span class="rel ' + (rel >= 30 ? 'pos' : rel <= -20 ? 'neg' : '') + '">' + rel + '</span></div>';
    }).join('') + '</div>';
    const g = UI.dipSel;
    if (g) {
      const G0 = S.fac[g], gd = Sim.FD[g], rel = Sim.rel(S, f, g);
      const ruler = Sim.pdef(S, G0.ruler);
      const pf = Sim.power(S, f), pg = Sim.power(S, g);
      h += '<div class="ddet"><h3 style="--c:' + gd.col + '"><i class="sw"></i>' + esc(gd.full) + ' <small>' + D.titles[G0.title].n + '</small></h3>' +
        '<p class="note">' + esc(gd.desc || '') + '</p>' +
        '<div class="stats">' + statRow('君主', esc(ruler ? ruler.n : '?')) + statRow('都市', Sim.cityCount(S, g)) + statRow('国の力', Math.round(pg) + '<small>（自国の' + f1(pg / Math.max(1, pf)) + '倍）</small>') + statRow('関係', rel + ' ' + Sim.relLabel(rel) + (S.relPrev && S.relPrev[g] !== undefined && S.relPrev[g] !== rel ? '<small class="' + (rel > S.relPrev[g] ? 'pos' : 'neg') + '">（前の季節から ' + (rel > S.relPrev[g] ? '+' : '') + (rel - S.relPrev[g]) + '）</small>' : ''), '関係は、贈り物・交易路・同盟・臣従で上がり、宣戦（とくに大義のない戦）・申し出をことわる・ことわられる・大国になること（警戒される）で下がる。同盟も戦もなければ、季節ごとに0へ1ずつ戻る') +
        statRow('文化', Sim.SPH[gd.sp].n) + statRow('性格', (gd.pers.aggr >= 0.75 ? '好戦的' : gd.pers.aggr >= 0.45 ? '気まま' : '穏やか') + '・' + (gd.pers.trade >= 0.7 ? '商い好き' : '商いはほどほど')) + '</div>';
      const al = Sim.alliesOf(S, g), en = Sim.enemies(S, g);
      if (al.length || en.length) h += '<p class="note">' + (al.length ? '同盟：' + al.map(chipF).join('') + ' ' : '') + (en.length ? '戦争：' + en.map(chipF).join('') : '') + '</p>';
      const acts = [['gift', '贈り物'], ['ally', '同盟を結ぶ'], ['peace', '和睦する'], ['tribute', '臣従を求める'], ['annex', '併合する'], ['release', '臣従をやめる'], ['war', '宣戦する']];
      h += '<div class="dacts">';
      for (const [k, lab] of acts) {
        const c = Sim.canDiplo(S, f, g, k);
        let sub = '';
        if (k === 'gift' && c.cost !== undefined) sub = '金' + c.cost + (c.gain ? '・関係+' + c.gain : '') + '（関係50まで）';
        if (c.ok && c.accept !== undefined) sub = c.accept ? '受けるだろう' : '断られそう：' + (c.why || '');
        if (k === 'war' && c.ok) sub = c.unjust ? '大義なし：諸国の心証が下がる' : '大義あり';
        const tip = c.why || (k === 'war' ? '同盟国・臣下も巻きこむ' : '');
        h += '<button class="' + (k === 'war' ? 'red' : '') + (c.ok ? '' : ' off') + '" data-act="diplo" data-f="' + g + '" data-k="' + k + '"' + (c.ok ? '' : ' data-why="' + esc(c.why || '') + '"') + (tip ? ' data-tip="' + esc(tip) + '"' : '') + '><b>' + lab + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : (!c.ok ? '<small>' + esc(c.why || '') + '</small>' : '')) + '</button>';
      }
      h += '</div><button class="wide" data-act="fly" data-ci="' + G0.cap + '">都（' + esc(D.cities[G0.cap].n) + '）を地図で見る</button></div>';
    }
    h += '</div>';
    return h;
  }

  function cultureSheet(S) {
    const f = S.player, F = S.fac[f];
    const inc = Sim.income(S, f);
    let h = '<h2>文化と学び <small>学問 毎季 +' + f1(inc.learn) + '</small></h2><p class="note">学問をためると、文化圏ごとの「恵み」が順にひらく（' + D.TIERS.join('・') + '）。学べるのは自国の文化、治める都市の文化、交易路でつながる都市の文化。2つめの恵みでその文化の兵種が募れる。</p>';
    const cp = Sim.canPatron(S, f);
    h += '<div class="patron"><b>学者を招く</b><span>金で学問を買う。いま学んでいる文化（' + esc(Sim.SPH[F.focus].n) + '）の学問 +' + cp.gain + '。1季節に1回、招くたびに高くなる。</span>' +
      '<button class="sm" data-act="patron"' + (cp.ok ? '' : ' disabled data-why="' + esc(cp.why) + '"') + '>金' + cp.cost + 'で招く</button></div><div class="spheres">';
    for (const sp of D.spheres) {
      const p = F.prog[sp.id] || 0, tier = Sim.bl(S, f, sp.id), can = Sim.canStudy(S, f, sp.id);
      const on = F.focus === sp.id;
      h += '<div class="sph' + (on ? ' on' : '') + (can ? '' : ' no') + '" style="--c:' + sp.c + '"><div class="sh"><b>' + sp.n + '</b><span>' + esc(sp.d) + '</span></div>' +
        '<div class="sbar"><span style="width:' + Math.min(100, p / D.TIERS[2] * 100) + '%"></span>' + D.TIERS.map(t => '<i style="left:' + (t / D.TIERS[2] * 100) + '%"></i>').join('') + '</div><small>' + Math.floor(p) + ' / ' + D.TIERS[2] + '</small>' +
        '<ol>' + sp.boons.map((b, q) => '<li class="' + (q < tier ? 'got' : '') + '"><b>' + b.n + '</b>' + esc(b.d) + '</li>').join('') + '</ol>' +
        (tier >= 3 ? '<em class="pos">すべての恵みを得た</em>' : on ? '<em class="pos">いま学んでいる</em>' : can ? '<button class="sm" data-act="focus" data-sp="' + sp.id + '">これを学ぶ</button>' : '<em class="dim">この文化の都市を治めるか、交易路を結ぶと学べる</em>') + '</div>';
    }
    h += '</div>';
    return h;
  }

  function peopleSheet(S) {
    const f = S.player, F = S.fac[f], y = Sim.year(S);
    const offs = Sim.officers(S, f);
    const busy = new Map(S.armies.filter(a => a.f === f && a.lead).map(a => [a.lead, a]));
    offs.sort((a, b) => (b === F.ruler) - (a === F.ruler) || Sim.pdef(S, b).lead - Sim.pdef(S, a).lead);
    let h = '<h2>人物 <small>' + offs.length + '人</small></h2><p class="note">将は軍勢を率いる（統率が戦力に効く）。特技を持つ人は家中にいるだけで国に効く。名高い人物が、都市を取ったときや季節の移りかわりに仕えることがある。</p>';
    h += '<table class="tbl ppl"><tr><th>名</th><th>年</th><th>統率</th><th>政治</th><th>魅力</th><th>特技</th><th>いま</th></tr>' + offs.map(id => {
      const p = Sim.pdef(S, id), a = busy.get(id);
      return '<tr><td>' + (id === F.ruler ? '<b>君主</b> ' : '') + esc(p.n) + '</td><td>' + (y - p.born) + '</td><td>' + p.lead + '</td><td>' + p.pol + '</td><td>' + p.cha + '</td><td>' + (p.trait ? '<span class="trait" data-tip="' + esc(D.TRAITS[p.trait].d) + '">' + D.TRAITS[p.trait].n + '</span>' : '') + '</td><td>' + (a ? '<a data-act="selArmy" data-id="' + a.id + '">軍勢（' + tstr(Object.values(a.u).reduce((s, v) => s + v, 0)) + '）</a>' : '—') + '</td></tr>';
    }).join('') + '</table>';
    const heir = Sim.pdef(S, F.ruler) && Sim.pdef(S, F.ruler).heir;
    if (heir && Sim.pdef(S, heir)) h += '<p class="note">世継ぎ：' + esc(Sim.pdef(S, heir).n) + '</p>';
    return h;
  }

  UI.logFilter = 'all';
  function logSheet(S) {
    const f = S.player;
    let L = S.log.slice().reverse();
    if (UI.logFilter === 'mine') L = L.filter(e => e.imp >= 2);
    else if (UI.logFilter === 'big') L = L.filter(e => e.imp >= 1);
    let h = '<h2>年代記</h2><div class="tabs">' + [['all', 'すべて'], ['big', '大きな出来事'], ['mine', '自国']].map(t => '<button class="' + (UI.logFilter === t[0] ? 'on' : '') + '" data-act="logf" data-v="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div class="log">';
    let last = -1;
    for (const e of L.slice(0, 260)) {
      if (e.t !== last) { h += '<div class="lt">' + MM.dateStr(e.t) + '</div>'; last = e.t; }
      h += '<div class="le imp' + e.imp + '"' + (e.ci !== null && e.ci !== undefined ? ' data-act="fly" data-ci="' + e.ci + '"' : '') + ' style="--c:' + (e.f ? colOf(e.f) : '#887') + '"><i></i>' + esc(e.text) + '</div>';
    }
    h += '</div>';
    void f;
    return h;
  }

  function menuSheet(S) {
    const on = MM.Audio && MM.Audio.on;
    return '<h2>メニュー</h2><div class="menu">' +
      '<button data-act="save">いまの季節を保存する</button>' +
      '<button data-act="load">保存から読みこむ</button>' +
      '<button data-act="sound">音：' + (on ? 'あり' : 'なし') + '</button>' +
      '<button data-act="help">遊び方</button>' +
      '<button data-act="toTitle">タイトルへもどる</button></div>' +
      '<p class="note">季節を進めるたびに自動で保存されます（ブラウザの中）。</p>' + (S ? '<p class="note">種（seed）：' + S.seed + '</p>' : '');
  }
  function helpSheet() {
    return '<h2>遊び方</h2><div class="help">' +
      '<p><b>ねらい</b>：1206年から1225年までの20年（80季節）、ひとつの国を導き、都市と品と文化を集めて称号を上げていく。「小国 → 王国 → 大国 → 帝国」。そのあとも「世界帝国」をめざして続けられる。</p>' +
      '<p><b>地図</b>：ドラッグで動かし、ホイールで寄る・引く。寄ると都市のまわりの施設や畑、軍勢の姿が見える。</p>' +
      '<p><b>都市</b>：自分の都市をクリックすると、施設を建てる・兵を募る・交易路をひらく板が出る（軍勢が重なっているときは、都市の名前をクリック）。施設は都市のまわりの区画に建ち、人口が増えると区画が増える。普請は1つずつ。</p>' +
      '<p><b>品と交易</b>：都市はそれぞれ名産の品を持つ。市場か港があれば交易路をひらけ、相手の品が手に入り金も入る。ぜいたく品は税と民心を上げ、馬・鉄・象は兵と施設に要る。</p>' +
      '<p><b>軍勢</b>：軍勢をクリックし、行き先の都市をクリック（右クリックでも）。敵の都市を選ぶと攻めに向かい、着いた季節に戦う。見通し（圧倒〜無謀）を見て決めよう。城壁は固い。攻めきれないと包囲が続き、季節ごとに守りが弱る。山・森・草原で兵種の強さが変わる。</p>' +
      '<p><b>文化</b>：学問をためると文化の「恵み」がひらく。治める都市や交易相手の文化も学べ、その文化の兵種（騎射兵・武士・戦象・騎士…）が使えるようになる。</p>' +
      '<p><b>外交</b>：使者を送って贈り物・同盟・和睦・臣従を求める。独立勢力の都市は説得で仲間にできる。宣戦すると相手の同盟国も敵にまわる。</p>' +
      '<p><b>季節を進める</b>：右下のボタン（Enterキー）。すべての国が同時に動く。</p>' +
      '<p><b>キー</b>：WASD・矢印で移動、＋−で拡大縮小、Escで選択を外す、Hで都へ。</p></div>';
  }

  // ======================================================================
  //  知らせ（ダイアログ）
  // ======================================================================
  const dq = [];
  let dlgCur = null;
  UI.dialog = function (o) { dq.push(o); if (!dlgCur) nextDlg(); };
  UI.dlgOpen = () => !!dlgCur;
  function nextDlg() {
    dlgCur = dq.shift() || null;
    const el = $('dlg');
    if (!dlgCur) { el.classList.add('hidden'); el.innerHTML = ''; if (G.onDialogsDone) G.onDialogsDone(); return; }
    el.classList.remove('hidden');
    const o = dlgCur;
    el.innerHTML = '<div class="dl-in ' + (o.cls || '') + '"' + (o.col ? ' style="--c:' + o.col + '"' : '') + '>' + (o.title ? '<h2>' + o.title + '</h2>' : '') + '<div class="dl-body">' + (o.html || '') + '</div><div class="dl-btns">' +
      (o.buttons || [{ v: 'ok', t: 'わかった' }]).map((b, i) => '<button data-act="dlg" data-v="' + b.v + '" class="' + (b.cls || '') + '">' + b.t + (i === 0 && !o.noEnter ? '<kbd>Enter</kbd>' : '') + (o.noEnter && (b.v === 'later' || (b.v === 'n' && !o.buttons.some(x => x.v === 'later'))) ? '<kbd>Esc</kbd>' : '') + '</button>').join('') + '</div></div>';
    $('tip').classList.add('hidden');
  }
  // Esc：返事が1つだけの知らせは閉じる。選ぶ知らせは「あとで」「やめる」があればそれを選ぶ
  UI.dlgEnter = function () {
    const o = dlgCur; if (!o || o.noEnter) return;
    const bs = o.buttons || [{ v: 'ok' }];
    UI.dlgAnswer(bs[0].v);
  };
  UI.dlgEsc = function () {
    const o = dlgCur; if (!o) return;
    const bs = o.buttons || [{ v: 'ok' }];
    if (bs.length === 1) { UI.dlgAnswer(bs[0].v); return; }
    const soft = bs.find(b => b.v === 'later') || bs.find(b => b.v === 'n');
    if (soft) UI.dlgAnswer(soft.v);
  };
  UI.dlgAnswer = function (v) {
    const o = dlgCur;
    if (o && o.on) o.on(v);
    nextDlg();
  };
  UI.toast = function (text, kind) {
    const el = $('toast');
    const d = document.createElement('div');
    d.className = 'tst ' + (kind || '');
    d.textContent = text;
    el.appendChild(d);
    setTimeout(() => d.classList.add('out'), 2600);
    setTimeout(() => d.remove(), 3200);
  };

  // 季節のまとめ
  UI.report = function (S, res) {
    const f = S.player;
    const mine = res.ev.filter(e => e.mine);
    const bats = res.battles.filter(b => b.att === f || b.def === f);
    const world = S.log.filter(e => e.t === res.turn && e.imp >= 1 && e.imp < 2);
    if (!mine.length && !bats.length && !world.length) return false;
    const RES = { win: '勝ち', surrender: '降伏させた', lose: '退けられた', siege: '包囲が続く' };
    let h = '';
    if (bats.length) {
      h += '<h3>戦い</h3>' + bats.map(b => {
        const att = b.att === f;
        const good = att ? (b.res === 'win' || b.res === 'surrender') : b.res === 'lose';
        const r = att ? RES[b.res] : (b.res === 'lose' ? '守りぬいた' : b.res === 'siege' ? '包囲されている' : '奪われた');
        return '<div class="rb ' + (good ? 'good' : b.res === 'siege' ? 'mid' : 'bad') + '" data-act="fly" data-ci="' + b.ci + '"><b>' + esc(D.cities[b.ci].n) + '</b><span>' + (att ? '攻め' : '守り') + '：' + r + '</span><small>' + esc(fname(b.att)) + ' ' + tstr(b.aK0) + '→' + tstr(b.aK1) + '　' + esc(fname(b.def)) + ' ' + tstr(b.dK0) + '→' + tstr(b.dK1) + (b.nDefArms ? '（守備兵＋軍勢' + b.nDefArms + '隊 ' + tstr(b.dArmK || 0) + '）' : '') + (b.wall ? '（城壁Lv' + b.wall + '）' : '') + (b.loot && att && good ? '　略奪 金' + b.loot : '') + '</small></div>';
      }).join('');
    }
    const ICON = { built: '築', talent: '人', boon: '恵', title: '冠', war: '戦', peace: '和', vassal: '従', fall: '滅', death: '没', ruler: '継', trade: '商', warn: '！', revolt: '乱', hist: '史', luck: '運', learn: '学' };
    const rest = mine.filter(e => e.k !== 'title');
    if (rest.length) h += '<h3>自国のこと</h3>' + rest.map(e => '<div class="re k-' + e.k + '"' + (e.ci !== undefined && e.ci !== null ? ' data-act="fly" data-ci="' + e.ci + '"' : '') + '><i>' + (ICON[e.k] || '・') + '</i>' + esc(e.text) + '</div>').join('');
    if (world.length) h += '<h3>世界のうごき</h3>' + world.slice(0, 8).map(e => '<div class="re world"' + (e.ci !== null && e.ci !== undefined ? ' data-act="fly" data-ci="' + e.ci + '"' : '') + ' style="--c:' + (e.f ? colOf(e.f) : '#887') + '"><i class="dot"></i>' + esc(e.text) + '</div>').join('');
    UI.dialog({ title: MM.dateStr(res.turn) + 'のできごと', html: h, cls: 'report' });
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
