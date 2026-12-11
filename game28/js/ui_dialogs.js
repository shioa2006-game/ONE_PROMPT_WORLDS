// 天下大洋 1565 ― 画面（ダイアログ：施設・外交・文物・交易・産物・人物・功業・委任・記録・知らせ）
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, T = TT.T, D = TT.D, R = TT.R, UI = TT.UI;
  const $ = UI.$, esc = UI.esc, fmt = UI.fmt, men = UI.men;
  const A = UI.ACT;

  // ---------- ダイアログの枠 ----------
  UI.modalOpen = () => !$('modal').classList.contains('hide');
  UI.openModal = function (html, cls, onClose) {
    const m = $('modal');
    const tip = $('tip'); if (tip) tip.style.display = 'none';
    m.className = 'modal ' + (cls || '');
    m.innerHTML = `<div class="box">${cls && cls.indexOf('noclose') >= 0 ? '' : '<button class="x" data-act="close-modal">×</button>'}${html}</div>`;
    UI._onClose = onClose || null;
    UI.paintIcons(m);
  };
  UI.closeModal = function () {
    const m = $('modal');
    if (m.classList.contains('hide')) return;
    if (m.classList.contains('noclose')) return;
    m.className = 'modal hide'; m.innerHTML = '';
    const cb = UI._onClose; UI._onClose = null;
    if (cb) cb();
    UI.refresh();
    setTimeout(() => UI.nextPop(), 120);
  };
  A['close-modal'] = () => { $('modal').classList.remove('noclose'); UI.closeModal(); };
  UI.confirm = function (txt, yes) {
    // 「<br>」を含む文は、呼ぶ側で中身を逃がしてある組み立て済みの文として扱う
    const body = txt.indexOf('<br>') >= 0 ? txt : esc(txt);
    UI.openModal(`<div class="confirm"><p>${body}</p><div class="btns"><button data-act="cf-yes">はい</button><button data-act="close-modal">やめる</button></div></div>`, 'small');
    A['cf-yes'] = () => { UI.closeModal(); yes(); };
  };

  // ---------- 施設を建てる ----------
  UI.buildMenu = function (ci, k) {
    const S = UI.S, c = S.cities[ci], f = S.factions[S.player];
    const cur = c.slots[k];
    let h = `<h2>${esc(c.n)}の区画</h2>`;
    if (cur) {
      h += `<p>${esc(E.bName(S, cur, c))}：${esc(TT.BUILDINGS[cur].d)}</p><div class="btns"><button data-act="demolish" data-c="${ci}" data-k="${k}">取り壊す</button></div>`;
      UI.openModal(h, 'small');
      return;
    }
    if (c.build) h += `<div class="warnbox">いま${esc(E.bName(S, c.build.b, c))}を建てている（あと${c.build.left}季）。1つの都市では1つずつ建てる。</div>`;
    h += `<div class="blist">`;
    for (const b of TT.BUILD_ORDER) {
      const why = E.canBuild(S, f, c, b, k);
      if (why && /技術|文物|海|特産|象/.test(why) && !/金/.test(why)) {
        if (b !== 'citadel' && b !== 'foundry' && b !== 'stable_e') continue;
      }
      const cost = E.bCost(S, f, c, b);
      const n = W.countB(c, b);
      h += `<div class="bitem ${why ? 'no' : ''}" ${why ? '' : `data-act="do-build" data-c="${ci}" data-k="${k}" data-b="${b}"`}>
        <canvas data-icon="${b}" width="40" height="40"></canvas>
        <div><b>${esc(E.bName(S, b, c))}</b>${n ? `<small class="dim"> ×${n}</small>` : ''}<div class="dim">${esc(TT.BUILDINGS[b].d)}</div>${why ? `<div class="neg">${esc(why)}</div>` : ''}</div>
        <div class="cost">金${cost}<small>${b === 'citadel' || b === 'shipyard' ? '2季' : '1季'}</small></div></div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'mid');
  };
  A['do-build'] = (d) => {
    const S = UI.S;
    const why = E.build(S, S.player, +d.c, d.b, +d.k);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('build');
    S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    UI.closeModal();
  };
  A['demolish'] = (d) => { E.demolish(UI.S, UI.S.player, +d.c, +d.k); UI.closeModal(); };

  // ---------- 人を選ぶ ----------
  UI.pickPerson = function (title, fid, cb, filter, key) {
    const S = UI.S;
    const list = E.freePeople(S, fid).concat(Object.values(S.people).filter(p => p.alive && p.fac === fid && p.army && W.year(S.turn) >= p.appear)).filter((p, i, arr) => arr.indexOf(p) === i).filter(filter || (() => true));
    list.sort((a, b) => b[key || 'L'] - a[key || 'L']);
    let h = `<h2>${esc(title)}</h2><div class="plist">`;
    for (const p of list) {
      const job = p.army ? '大将' : p.at !== null && p.at !== undefined && S.cities[p.at] && S.cities[p.at].gov === p.id ? S.cities[p.at].n + 'の城主' : '';
      h += `<div class="pitem" data-act="pick-p" data-p="${p.id}">${UI.portrait(p, 'pt-s')}<div>${UI.personLine(S, p)}<div class="dim">${esc(job)}</div></div></div>`;
    }
    if (!list.length) h += '<p class="dim">手の空いている者がいない。</p>';
    h += `</div>`;
    UI.openModal(h, 'mid');
    A['pick-p'] = (d) => { const p = S.people[d.p]; UI.closeModal(); cb(p); };
  };

  // ---------- 外交 ----------
  UI.diploTarget = null;
  A['dlg-diplo'] = (d) => { if (d && d.f) UI.diploTarget = d.f; UI.diplo(); };
  UI.diplo = function () {
    const S = UI.S, P = S.player, f = S.factions[P];
    const nb = D.neighbors(S, P);
    const list = Object.values(S.factions).filter(g => g.alive && g.id !== P);
    const score = (g) => (f.rel[g.id] && f.rel[g.id].st === 'war' ? 1e6 : 0) + (g.over === P ? 5e5 : 0) + (nb[g.id] ? 1e5 : 0) + (g.reg === f.reg ? 1e4 : 0) + g.stat.pop;
    list.sort((a, b) => score(b) - score(a));
    if (!UI.diploTarget || !S.factions[UI.diploTarget] || !S.factions[UI.diploTarget].alive) UI.diploTarget = list[0] && list[0].id;
    const tg = S.factions[UI.diploTarget];
    let h = `<h2>外交</h2><div class="diplo"><div class="dlist">`;
    const groups = [['戦争中', g => W.atWar(S, P, g.id)], ['臣従国', g => g.over === P], ['隣国', g => nb[g.id] && !W.atWar(S, P, g.id) && g.over !== P], ['国衆・独立勢力', g => g.ind && !nb[g.id] && !W.atWar(S, P, g.id) && g.over !== P && g.area === f.reg], ['そのほか', g => !nb[g.id] && !W.atWar(S, P, g.id) && g.over !== P && !(g.ind && g.area === f.reg)]];
    for (const [gn, test] of groups) {
      const arr = list.filter(test);
      if (!arr.length) continue;
      h += `<div class="dg">${gn}</div>`;
      for (const g of arr.slice(0, gn === 'そのほか' ? 60 : 200)) {
        const r = W.rel(S, P, g.id);
        h += `<div class="ditem ${g.id === UI.diploTarget ? 'on' : ''}" data-act="dsel" data-f="${g.id}"><span class="sw" style="background:${g.c}"></span>${esc(g.s)}<small>${g.stat.cities}城</small><em class="st-${r.st}">${{ war: '戦', ally: '盟', truce: '停', peace: '' }[r.st]}${g.over === P ? '従' : ''}</em></div>`;
      }
    }
    h += `</div><div class="dmain">`;
    if (tg) h += UI.diploMain(S, tg);
    h += `</div></div>`;
    UI.openModal(h, 'big');
  };
  A['dsel'] = (d) => { UI.diploTarget = d.f; UI.diploMsg = null; UI.diplo(); };
  UI.diploMain = function (S, g) {
    const P = S.player, f = S.factions[P];
    const ru = W.realOf(S, g.id) || W.rulerOf(S, g.id);
    const r = W.rel(S, P, g.id);
    const myP = D.blocPower(S, P), theirP = D.blocPower(S, g.id);
    let h = `<div class="dhead">${UI.portrait(ru, 'pt-l')}<div><div class="cityname" style="color:${g.c}">${esc(g.n)}</div>`;
    h += ru ? `<div>${UI.personLine(S, ru)}${g.regent ? '<div class="dim">（後見が政を見ている）</div>' : ''}</div>` : '';
    h += `<div class="dim">${g.stat.cities}都市 ・ 人口${fmt(g.stat.pop)} ・ 兵${men(g.stat.men)}${g.over ? ' ・ ' + esc(S.factions[g.over].s) + 'の臣従国' : ''}</div>`;
    h += `<div>関係：${UI.relText(S, P, g.id)}</div>`;
    if (!W.sameBloc(S, P, g.id)) h += `<div class="dim">力くらべ（陣営）：わが方 ${fmt(myP)} 対 ${fmt(theirP)}</div>`;
    if (UI.diploMsg && UI.diploMsg.f === g.id) h += `<div class="dmsg ${UI.diploMsg.bad ? 'neg' : 'pos'}">${esc(UI.diploMsg.t)}</div>`;
    if (g.d) h += `<p class="desc"><small class="dim">1565年の情勢：</small>${esc(g.d)}</p>`;
    h += `</div></div><div class="dact">`;
    const btn = (act, t, sub, dis) => `<button data-act="${act}" data-f="${g.id}" ${dis ? 'disabled title="' + esc(dis) + '"' : ''}>${t}${dis ? `<small class="why">${esc(dis)}</small>` : sub ? `<small>${sub}</small>` : ''}</button>`;
    if (W.sameBloc(S, P, g.id) && g.over === P) {
      const why = D.canAnnex(S, P, g.id);
      h += btn('d-annex', '併合する', `金${D.annexCost(S, P, g.id)}`, why);
      h += btn('d-gift', '贈り物', '金50');
    } else if (W.sameBloc(S, P, g.id)) {
      h += '<p class="dim">同じ陣営</p>';
    } else {
      h += btn('d-gift', '贈り物', '金50', f.gold < 50 ? '金が足りない' : '');
      h += btn('d-gift2', '大きな贈り物', '金200', f.gold < 200 ? '金が足りない' : '');
      if (r.st === 'war') h += btn('d-peace', '和睦を申し込む', Math.round(D.peaceChance(S, P, g.id) * 100) + '%');
      else {
        if (r.st !== 'ally') h += btn('d-ally', '同盟を申し込む', Math.round(D.allyChance(S, P, g.id) * 100) + '%', g.over ? '臣従国とは結べない' : '');
        else h += btn('d-unally', '同盟をやめる', '');
        h += btn('d-war', '宣戦する', r.st === 'ally' || r.st === 'truce' ? '約束を破る：威信−15' : '', g.over === P ? '臣従国' : '');
      }
      const vc = D.vassalChance(S, P, g.id), wt = D.askWait(S, P, g.id);
      h += btn('d-vassal', '臣従を求める', g.over ? '' : Math.round(vc * 100) + '%', g.over ? `${S.factions[g.over].s}の臣従国` : wt > 0 ? `断られたばかり（あと${wt}季）` : '');
    }
    h += `</div><p class="dim small">臣従を求めると、相手の都市の近くにいるわが方の軍の数、威信、関係で答えが決まる。臣従国は貢納し、3年たつと併合できる。</p>`;
    return h;
  };
  const dres = (why, ok) => {
    const t = why === 'sent' ? '申し出を送った' : why || ok;
    UI.diploMsg = { f: UI.diploTarget, t, bad: !!why && why !== 'sent' };
    if (why === 'sent') UI.toast(t); else if (why) UI.toast(why, true); else { UI.toast(ok); if (TT.AU) TT.AU.sfx('win'); }
    if (!why && ok === '併合した') { const g = UI.S.factions[UI.diploTarget]; UI.diploMsg = { f: null }; UI.toast((g ? g.s : '') + 'を併合した'); }
    W.updateStats(UI.S); R.buildTerritory(UI.S); UI.diplo(); UI.top();
  };
  A['d-gift'] = (d) => dres(D.gift(UI.S, UI.S.player, d.f, 50), '贈り物を届けた');
  A['d-gift2'] = (d) => dres(D.gift(UI.S, UI.S.player, d.f, 200), '贈り物を届けた');
  A['d-peace'] = (d) => dres(D.proposePeace(UI.S, UI.S.player, d.f, UI.S.reports), '和睦が成った');
  A['d-ally'] = (d) => dres(D.proposeAlly(UI.S, UI.S.player, d.f, UI.S.reports), '同盟を結んだ');
  A['d-unally'] = (d) => dres(D.breakAlly(UI.S, UI.S.player, d.f), '同盟をやめた');
  A['d-war'] = (d) => UI.confirm((() => {
    const S = UI.S, g = S.factions[d.f], r = W.rel(S, S.player, d.f);
    const allies = Object.keys(g.rel).filter(c => g.rel[c].st === 'ally' && c !== S.player && S.factions[c] && S.factions[c].alive).map(c => S.factions[c].s);
    let t = `${esc(g.n)}に宣戦しますか？`;
    if (allies.length) t += `<br><small>${allies.map(esc).join('・')}が相手の側で加わることがある。</small>`;
    if (r.st === 'ally' || r.st === 'truce') t += `<br><small class="neg">${r.st === 'ally' ? '同盟' : '停戦'}を破るので、威信が15下がる。</small>`;
    return t;
  })(), () => { const why = D.declare(UI.S, UI.S.player, d.f, UI.S.reports); if (!why && TT.AU) TT.AU.sfx('drum'); dres(why, '宣戦した'); });
  A['d-vassal'] = (d) => dres(D.demandVassal(UI.S, UI.S.player, d.f, UI.S.reports), '臣従させた');
  A['d-annex'] = (d) => dres(D.annex(UI.S, UI.S.player, d.f, UI.S.reports), '併合した');

  // ---------- 申し出・知らせ ----------
  UI.offerPopup = function (o) {
    const S = UI.S;
    if (!S.offers.includes(o)) return UI.nextPop();
    const g = S.factions[o.from];
    if (!g || !g.alive) { S.offers = S.offers.filter(x => x !== o); return UI.nextPop(); }
    const ru = W.realOf(S, g.id) || W.rulerOf(S, g.id);
    const txt = { vassal: `${esc(g.n)}が、わが家に臣従したいと申し出てきた。<br><span class="dim">受けると${g.stat.cities}都市がわが陣営に入り、貢納を納める。3年たてば併合できる。</span>`, peace: `${esc(g.n)}が和睦を申し入れてきた。`, ally: `${esc(g.n)}が同盟を申し入れてきた。` }[o.type];
    UI.openModal(`<div class="event">${UI.portrait(ru, 'pt-xl')}<div><h2>${{ vassal: '臣従の申し出', peace: '和睦の申し入れ', ally: '同盟の申し入れ' }[o.type]}</h2><p>${txt}</p>${ru ? `<div>${UI.personLine(S, ru)}</div>` : ''}<div class="btns"><button data-act="offer-yes">受ける</button><button data-act="offer-no">断る</button></div></div></div>`, 'mid noclose');
    A['offer-yes'] = () => { D.answer(S, o, true, S.reports); W.updateStats(S); R.buildTerritory(S); $('modal').classList.remove('noclose'); UI.closeModal(); if (TT.AU) TT.AU.sfx('win'); };
    A['offer-no'] = () => { D.answer(S, o, false, S.reports); $('modal').classList.remove('noclose'); UI.closeModal(); };
  };
  UI.eventPopup = function (o) {
    let pic = '';
    if (o.who) pic = UI.portrait(o.who, 'pt-xl');
    else if (o.sphere) pic = `<div class="sphere-badge" style="--sc:${TT.SPHERES[o.sphere].color}">${esc(TT.SPHERES[o.sphere].n)}</div>`;
    UI.openModal(`<div class="event">${pic}<div><h2>${o.hist ? '<small>史実</small>' : ''}${esc(o.title)}</h2><p>${o.body}</p>${o.who ? `<div class="dim">${esc(o.who.n)}</div>` : ''}<div class="btns"><button data-act="close-modal">続ける</button></div></div></div>`, 'mid');
    if (TT.AU) TT.AU.sfx(o.hist ? 'gong' : 'chime');
  };
  UI.featPopup = function (ft) {
    if (ft.id === 'world') {
      // 世界統一：当主の肖像と、ここまでの歩み
      const S = UI.S, f = S.factions[S.player], ru = W.rulerOf(S, S.player);
      const y = W.year(S.turn) - 1565;
      UI.openModal(`<div class="event">${UI.portrait(ru, 'pt-xl')}<div><h2>世界統一</h2><p>${W.dateStr(S.turn)}、${esc(f.n)}の旗のもとに世界のすべての都市がそろった。1565年の春から${y}年。</p><p class="dim">都市 ${f.stat.cities} ・ 人口 ${fmt(f.stat.pop)}万 ・ 兵 ${men(f.stat.men)}<br>正式な勝利です。このまま続けて遊ぶこともできる。</p>${ru ? `<div class="dim">${esc(ru.n)}</div>` : ''}<div class="btns"><button data-act="close-modal">続ける</button><button data-act="dlg-feats">功業を見る</button></div></div></div>`, 'mid');
      if (TT.AU) TT.AU.sfx('win');
      return;
    }
    UI.openModal(`<div class="feat-pop"><div class="seal">功</div><h2>${esc(ft.n)}</h2><p>${esc(ft.d)}</p><p class="dim">威信 +10${ft.id === 'world' ? '<br><b>世界統一を成し遂げた！</b>（このまま続けて遊ぶこともできる）' : ''}</p><div class="btns"><button data-act="close-modal">続ける</button></div></div>`, 'small');
    if (TT.AU) TT.AU.sfx('fanfare');
  };
  UI.gameOver = function () {
    const S = UI.S;
    S.over = true;
    UI.openModal(`<div class="feat-pop"><h2>家は滅んだ</h2><p>${W.dateStr(S.turn)}、${esc(S.factions[S.player].n)}の最後の城が落ちた。</p><div class="btns"><button data-act="to-title">タイトルへ</button></div></div>`, 'small noclose');
  };
  UI.battlePopup = function (r) {
    const S = UI.S, P = S.player, GR = TT.GRAPH;
    const fa = S.factions[r.attF], fd = S.factions[r.defF];
    const ga = r.attGen && S.people[r.attGen], gd = r.defGen && S.people[r.defGen];
    const won = (r.attF === P) === (r.win === 'att');
    const side = (f, g, s, isAtt) => `<div class="bside">${UI.portrait(g, 'pt-l')}<div class="bname" style="color:${f ? f.c : '#333'}">${esc(f ? f.s : '')}</div><div>${g ? esc(g.n) : '<span class="dim">大将なし</span>'}</div><div class="bnum">${men(s.men0 || 0)}<small>→</small>${men(Math.max(0, (s.men0 || 0) - (s.loss || 0)))}</div>${isAtt ? '<div class="dim">攻め手</div>' : `<div class="dim">守り手${r.wall ? '・城防' + r.wall : ''}</div>`}</div>`;
    let ph = '';
    if (r.phases && r.phases.length) ph = `<div class="phases">${r.phases.map(p => `<div><b>${esc(p.n)}</b><span>攻め手 −${men(p.a || 0)}</span><span>守り手 −${men(p.d || 0)}</span></div>`).join('')}</div>`;
    const title = r.type === 'naval' ? `${esc(GR.names[r.node])}の海戦` : r.assault ? `${esc(GR.names[r.node])}攻め` : `${esc(GR.names[r.node])}の戦い`;
    let slain = '';
    if (r.slain && r.slain.length) slain = `<p class="neg">討死：${r.slain.map(id => esc(S.people[id] ? S.people[id].n : id)).join('、')}</p>`;
    UI.openModal(`<div class="battle"><h2>${title}</h2><div class="bvs">${side(fa, ga, r.att, true)}<div class="vs ${won ? 'pos' : r.win === 'draw' ? '' : 'neg'}">${r.win === 'draw' ? '引き分け' : won ? '勝利' : '敗北'}</div>${side(fd, gd, r.def, false)}</div>${ph}${slain}<div class="btns"><button data-act="close-modal">続ける</button><label class="chk"><input type="checkbox" data-act="opt-battles"> これからは戦の知らせを出さない</label></div></div>`, 'mid');
    if (TT.AU) TT.AU.sfx(won ? 'win' : 'lose');
  };
  A['opt-battles'] = (d, el) => { UI.settings.battles = !el.checked; TT.MAIN.saveSettings(); };

  // ---------- 文物 ----------
  A['dlg-tech'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const gain = E.xpGain(S, f);
    let h = `<h2>文物 <small class="dim">文化圏ごとの交流が溜まると、その文化圏の文物を身につける</small></h2><div class="techs">`;
    for (const sp of TT.SPHERE_ORDER) {
      const s = TT.SPHERES[sp];
      const xp = f.xp[sp] || 0;
      const list = Object.keys(TT.TECHS).filter(t => TT.TECHS[t].s === sp).sort((a, b) => TT.TECHS[a].t - TT.TECHS[b].t);
      const nx = E.nextTech(f, sp);
      const need = nx ? TT.TECH_PTS[TT.TECHS[nx].t - 1] : 0;
      h += `<div class="tcol" style="--sc:${s.color}"><div class="thead">${esc(s.full)}</div><div class="txp">${UI.bar(xp, need || xp, s.color)}<small>${Math.floor(xp)}${need ? '／' + need : ''} ・ 季ごと +${(gain[sp] || 0).toFixed(1)}</small></div>`;
      for (const t of list) {
        const T0 = TT.TECHS[t];
        h += `<div class="tech ${f.techs[t] ? 'got' : t === nx ? 'next' : ''}"><b>${esc(T0.n)}</b><div>${esc(T0.d)}</div></div>`;
      }
      h += `</div>`;
    }
    h += `</div><p class="dim small">交流は、その文化圏の都市を治める（人口が多いほど多い）、学問所を建てる、その文化圏の都市へ交易路を結ぶ、で溜まる。異なる文化圏の文物を集めるほど国は強くなる。</p>`;
    UI.openModal(h, 'big');
  };

  // ---------- 交易 ----------
  A['dlg-trade'] = (d) => UI.trade(d && d.c !== undefined ? +d.c : null);
  UI.trade = function (fromCi) {
    const S = UI.S, f = S.factions[S.player], GR = TT.GRAPH;
    const mine = S.routes.filter(r => r.fac === S.player);
    const slots = E.routeSlots(S, f);
    let h = `<h2>交易 <small class="dim">交易路 ${mine.length}／${slots}本（市場と港が増えるほど枠が増える）</small></h2><div class="trade"><div><div class="sec">結んでいる交易路</div>`;
    let tot = 0;
    for (const r of mine) {
      tot += r.paused ? 0 : r.val;
      const to = r.off ? GR.names[GR.index[r.b]] : S.cities[r.b].n;
      const goods = E.routeGoods(S, r);
      h += `<div class="route"><span>${esc(S.cities[r.a].n)} → ${esc(to)}</span>${goods.map(g => UI.goodChip(g)).join('')}<b>金+${r.val}</b>${r.paused ? '<span class="neg">止まっている</span>' : ''}<button class="sm" data-act="route-close" data-r="${r.id}">やめる</button></div>`;
    }
    if (!mine.length) h += '<p class="dim">まだない。市場か港のある都市から結べる。</p>';
    h += `<div class="dim">交易の収入 計 金+${fmt(tot)}／季</div></div><div><div class="sec">新しい交易路（金20）</div>`;
    // 候補
    const srcs = W.citiesOf(S, S.player).filter(c => W.hasB(c, 'market') || W.hasB(c, 'port'));
    h += `<div class="srcs">${srcs.map(c => `<button class="sm ${c.i === fromCi ? 'on' : ''}" data-act="trade-src" data-c="${c.i}">${esc(c.n)}</button>`).join('') || '<span class="dim">市場か港のある都市がない</span>'}</div>`;
    if (fromCi === null && srcs.length) fromCi = srcs[0].i;
    if (fromCi !== null && srcs.some(c => c.i === fromCi)) {
      const cs = E.routeCandidates(S, f, fromCi).slice(0, 14);
      UI._cands = cs;
      for (let i = 0; i < cs.length; i++) {
        const c = cs[i];
        const to = c.off ? GR.names[GR.index[c.b]] : S.cities[c.b].n;
        const og = c.off ? S.factions[TT.TERRAIN.OFFMAP.find(o => o.id === c.b).owner] : S.factions[S.cities[c.b].owner];
        const goods = c.off ? TT.TERRAIN.OFFMAP.find(o => o.id === c.b).goods : S.cities[c.b].goods;
        h += `<div class="route cand" data-act="route-open" data-i="${i}"><span>${c.kind === 'land' ? '陸' : '海'} → ${esc(to)} <small class="dim">${og ? esc(og.s) : ''}</small></span>${goods.map(g => UI.goodChip(g)).join('')}<b>金+${c.val}</b></div>`;
      }
      if (!cs.length) h += '<p class="dim">結べる相手がいない（戦争中の相手とは結べない。遠すぎる相手も無理）。</p>';
    }
    h += `</div></div><p class="dim small">交易路は毎季の金を生み、相手の文化圏との交流を溜め（文物）、相手の特産品をわが国にもたらす（産物）。海路は港どうし、陸路は市場どうし。</p>`;
    UI.openModal(h, 'big');
  };
  A['trade-src'] = (d) => UI.trade(+d.c);
  A['route-open'] = (d) => {
    const S = UI.S;
    const c = UI._cands[+d.i];
    const why = E.openRoute(S, S.player, c);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('coin');
    E.checkRoutes(S);
    S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    T.feats(S, S.reports);
    UI.trade(c.a); UI.top();
  };
  A['route-close'] = (d) => { E.closeRoute(UI.S, d.r); UI.trade(null); UI.top(); };

  // ---------- 産物 ----------
  A['dlg-goods'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const have = E.goodsOf(S, f);
    const n = Object.keys(have).length;
    let h = `<h2>産物の蒐集 <small class="dim">${n}／${Object.keys(TT.GOODS).length}種</small></h2><p class="dim">特産品は、その都市を治めるか、そこへ交易路を結ぶと手に入る。持っているあいだ効果が続く。10種・20種で功業。</p><div class="goodsgrid">`;
    for (const g in TT.GOODS) {
      const d = TT.GOODS[g];
      const st = have[g];
      const where = S.cities.filter(c => c.goods.includes(g)).slice(0, 4).map(c => c.n).join('・');
      h += `<div class="gcard ${st ? 'got' : ''}"><div class="good g-${g}"><i></i></div><div><b>${esc(d.n)}</b> ${st ? `<span class="tag">${st === 'own' ? '領内' : '交易'}</span>` : ''}<div class="dim">${esc(d.d)}</div><div class="dim small">産地：${esc(where || '地図の外')}</div></div></div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'big');
  };

  // ---------- 人物 ----------
  A['dlg-people'] = () => {
    const S = UI.S, P = S.player, f = S.factions[P];
    const y = W.year(S.turn);
    const ps = Object.values(S.people).filter(p => p.alive && p.fac === P && y >= p.appear);
    const kids = Object.values(S.people).filter(p => p.alive && p.fac === P && y < p.appear && p.hist);
    const ru = S.people[f.ruler];
    ps.sort((a, b) => (b.id === f.ruler) - (a.id === f.ruler) || (b.id === f.heir) - (a.id === f.heir) || b.L + b.A - a.L - a.A);
    let h = `<h2>人物 <small class="dim">${ps.length}人</small></h2>`;
    h += `<div class="ruler">${UI.portrait(ru, 'pt-l')}<div><div class="dim">当主</div>${UI.personLine(S, ru)}${f.regent && S.people[f.regent] ? `<div>後見：${esc(S.people[f.regent].n)}</div>` : ''}<div>世継ぎ：${f.heir && S.people[f.heir] ? esc(S.people[f.heir].n) : '<span class="dim">決まっていない（当主が亡くなると一門か重臣が継ぐ）</span>'}</div></div></div><div class="plist">`;
    for (const p of ps) {
      if (p.id === f.ruler) continue;
      const job = p.army ? '大将' : p.at !== null && S.cities[p.at] && S.cities[p.at].gov === p.id ? S.cities[p.at].n + 'の城主' : '待機';
      h += `<div class="pitem">${UI.portrait(p, 'pt-s')}<div>${UI.personLine(S, p)}<div class="dim">${esc(job)}${p.flags.indexOf('k') >= 0 ? ' ・ 一門' : ''}</div>${p.flags.indexOf('k') >= 0 && f.heir !== p.id ? `<button class="sm" data-act="set-heir" data-p="${p.id}">世継ぎにする</button>` : ''}</div></div>`;
    }
    h += `</div>`;
    if (kids.length) h += `<div class="dim small">まだ幼い者：${kids.map(p => esc(p.n) + '（' + (y - p.born) + '歳）').join('、')}</div>`;
    UI.openModal(h, 'big');
  };
  A['set-heir'] = (d) => { UI.S.factions[UI.S.player].heir = d.p; UI.toast('世継ぎを定めた'); A['dlg-people'](); };

  // ---------- 功業 ----------
  A['dlg-feats'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const got = S.feats[S.player] || {};
    let h = `<h2>功業 <small class="dim">世界のすべての都市を自国か臣従国にすれば「世界統一」。それまでの道のりの目印</small></h2><div class="feats">`;
    for (const ft of T.FEATS) {
      if (ft.jp && f.reg !== 'jp') continue;
      if (ft.notFor && (TT.CULTURES[f.cul] || {}).sp === ft.notFor) continue;
      const t = got[ft.id];
      // まだの天下統一・世界統一は、残りの都市を示す
      let rest = '';
      if (t === undefined && (ft.id === 'japan' || ft.id === 'world')) {
        const left = S.cities.filter(c => (ft.id === 'world' || c.cul === 'jp') && !W.sameBloc(S, c.owner, S.player));
        if (left.length) rest = `<div class="small neg">あと${left.length}都市：${left.slice(0, 8).map(c => `<a data-act="goto" data-n="${c.i}">${esc(c.n)}</a>（${esc(S.factions[c.owner].s)}）`).join('・')}${left.length > 8 ? ' ほか' : ''}</div>`;
      }
      h += `<div class="fitem ${t !== undefined ? 'got' : ''}"><div class="seal">${t !== undefined ? '功' : ''}</div><div><b>${esc(ft.n)}</b><div class="dim">${esc(ft.d)}</div>${rest}${t !== undefined ? `<small>${W.dateStr(t)}</small>` : ''}</div></div>`;
    }
    h += `</div>`;
    // 世界の様子
    const top = Object.values(S.factions).filter(g => g.alive && !g.ind && !g.over).sort((a, b) => b.stat.pop - a.stat.pop).slice(0, 8);
    h += `<div class="sec">世界の大国</div><table class="tbl"><tr><th>勢力</th><th>都市</th><th>人口（万）</th><th>兵</th></tr>${top.map(g => `<tr class="${g.id === S.player ? 'me' : ''}"><td><span class="sw" style="background:${g.c}"></span>${esc(g.s)}</td><td>${g.stat.cities}</td><td>${fmt(g.stat.pop)}</td><td>${men(g.stat.men)}</td></tr>`).join('')}</table>`;
    UI.openModal(h, 'mid');
  };

  // ---------- 委任 ----------
  A['dlg-auto'] = () => {
    const S = UI.S, f = S.factions[S.player];
    const nCity = W.citiesOf(S, S.player).filter(c => c.auto).length, nArmy = W.armiesOf(S, S.player).filter(a => a.auto).length;
    UI.openModal(`<h2>委任</h2><p class="dim">国が大きくなったら、細かいことを家臣に任せられる。任せた都市や軍は、コンピュータの勢力と同じ考え方で動く。</p>
      <label class="chk big"><input type="checkbox" data-act="auto-build" ${f.auto.build ? 'checked' : ''}> すべての都市の内政（施設を建てる）を任せる</label>
      <label class="chk big"><input type="checkbox" data-act="auto-army" ${f.auto.army ? 'checked' : ''}> すべての軍を任せる（戦争中の相手を自分で攻め、城を守る）</label>
      <p class="dim">個別に任せている都市：${nCity} ・ 軍：${nArmy}（都市・軍の札で切り替える）</p>
      <div class="btns"><button data-act="close-modal">閉じる</button></div>`, 'small');
  };
  A['auto-build'] = (d, el) => { UI.S.factions[UI.S.player].auto.build = el.checked; };
  A['auto-army'] = (d, el) => { UI.S.factions[UI.S.player].auto.army = el.checked; };

  // ---------- 記録 ----------
  A['dlg-log'] = () => {
    const S = UI.S;
    const items = S.log.slice(-160).reverse();
    let h = `<h2>記録</h2><div class="log">`;
    let last = -1;
    for (const l of items) {
      if (l.t !== last) { h += `<div class="lt">${W.dateStr(l.t)}</div>`; last = l.t; }
      h += `<div class="k-${l.kind || ''}">${esc(l.txt)}</div>`;
    }
    h += `</div>`;
    UI.openModal(h, 'mid');
  };
})(typeof window !== 'undefined' ? window : globalThis);
