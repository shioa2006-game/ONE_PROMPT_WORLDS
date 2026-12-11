// 天下大洋 1565 ― 画面（上の帯・都市と軍の札・季の進行・地図の操作）
(function (G) {
  const TT = G.TT;
  const W = TT.W, E = TT.E, T = TT.T, D = TT.D, R = TT.R;
  const UI = TT.UI = {};
  const $ = (id) => document.getElementById(id);
  UI.$ = $;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  UI.esc = esc;
  const fmt = (v) => { v = Math.round(v); return v.toLocaleString('ja-JP'); };
  UI.fmt = fmt;
  const men = (v) => v >= 10 ? (v / 10).toFixed(v >= 100 ? 0 : 1) + '万' : v >= 0.95 ? v.toFixed(v < 10 ? 1 : 0).replace(/\.0$/, '') + '千' : Math.round(v * 1000) + '';
  UI.men = men;
  const sgn = (v) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v));
  UI.S = null;

  // ---------- 肖像 ----------
  const hashN = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  UI.portraitSrc = function (p) {
    if (!p) return null;
    const M = TT.PORTRAITS || {};
    if (M[p.id]) return 'portraits/' + M[p.id];
    const gen = TT.PORTRAIT_GEN && (TT.PORTRAIT_GEN[p.style] || TT.PORTRAIT_GEN[W.styleOf(p.style)] || TT.PORTRAIT_GEN.eude || TT.PORTRAIT_GEN.eu);
    if (gen && gen.length) return 'portraits/' + gen[hashN(p.id) % gen.length];
    return null;
  };
  UI.portrait = function (p, cls) {
    const src = UI.portraitSrc(p);
    const c = p && UI.S && UI.S.factions[p.fac] ? UI.S.factions[p.fac].c : '#8a7a60';
    const inner = src ? `<img src="${src}" alt="${esc(p.n)}" draggable="false">`
      : `<svg viewBox="0 0 100 120"><rect width="100" height="120" fill="#e9dfc6"/><circle cx="50" cy="46" r="22" fill="#5a4a3a"/><path d="M12 120 Q14 78 50 74 Q86 78 88 120Z" fill="${c}"/></svg>`;
    return `<div class="pt ${cls || ''}" style="--fc:${c}">${inner}</div>`;
  };
  UI.personLine = function (S, p) {
    if (!p) return '';
    const age = W.age(S, p);
    const tr = p.t && TT.TRAITS[p.t] ? `<span class="tag" title="${esc(TT.TRAITS[p.t].d)}">${TT.TRAITS[p.t].n}</span>` : '';
    return `<b>${esc(p.n)}</b> <span class="dim">${age}歳</span> ${tr}<div class="stats"><span title="統率：軍を率いる力">統 ${p.L}</span><span title="政務：城主として収入と民心を上げる">政 ${p.A}</span><span title="外交：交渉と調略">外 ${p.D}</span></div>`;
  };

  // ---------- 上の帯 ----------
  UI.top = function () {
    const S = UI.S;
    if (!S) return;
    const f = S.factions[S.player];
    if (!f) return;
    const b = f._budget || E.budget(S, f);
    const ru = W.realOf(S, S.player) || W.rulerOf(S, S.player);
    const res = (k, label, v, d, tip, cls) => `<div class="res ${cls || ''}" title="${esc(tip)}"><i class="ri ri-${k}">${label}</i><b>${v}</b>${d !== undefined && d !== '' ? `<small class="${d < 0 ? 'neg' : 'pos'}">${typeof d === 'number' ? sgn(d) : d}</small>` : ''}</div>`;
    const sf = [0.6, 0.85, 1.85, 0.7][W.season(S.turn)];
    let h = `<div class="crest" data-act="focus-cap" title="本拠へ">${UI.portrait(ru, 'pt-xs')}<div><div class="fname" style="color:${f.c}">${esc(f.n)}</div><div class="dim">${ru ? esc(ru.n) : ''}${f.over ? '（' + esc(S.factions[f.over].s) + 'に臣従）' : ''}</div></div></div>`;
    h += `<div class="date">${W.year(S.turn)}<small>年</small> ${['春', '夏', '秋', '冬'][W.season(S.turn)]}</div>`;
    h += res('gold', '金', fmt(f.gold), b.gold - b.upGold, `金：施設・兵・船・外交に使う。収入 ${fmt(b.gold)}（うち交易 ${fmt(b.trade)}、貢納 ${fmt(b.tribute)}）− 維持費 ${fmt(b.upGold)}`);
    h += res('food', '糧', fmt(f.food), Math.round(b.food - b.upFood), `兵糧：軍が食べる。秋の収穫が多い（この季の実り ×${sf}）。足りないと金で買い入れる`);
    h += res('man', '兵', men(f.man), '', `動員できる兵：季ごとに ${men(b.man)} 回復。上限 ${men(b.manCap)}。兵舎で増える`);
    if (f.guns > 0 || E.canGuns(f)) h += res('gun', '銃', fmt(f.guns / 1000) + '<small>千挺</small>', b.guns ? '+' + (b.guns / 1000).toFixed(1) : '', '鉄砲：鉄砲兵1千人に千挺。鍛冶場で作る');
    if (f.horses > 0) h += res('horse', '馬', fmt(f.horses / 1000) + '<small>千頭</small>', b.horses ? '+' + (b.horses / 1000).toFixed(1) : '', '馬：騎兵1千人に千頭。牧場で育てる');
    if (f.cannons > 0 || f.techs.cannon || f.techs.huoqi) h += res('can', '砲', fmt(f.cannons), b.cannons ? '+' + b.cannons.toFixed(1) : '', '大砲：攻城と射撃に強い。鋳砲所で作る');
    if (f.elephants > 0) h += res('ele', '象', fmt(f.elephants), b.elephants ? '+' + b.elephants.toFixed(1) : '', '戦象：象舎で育てる');
    h += res('pres', '威', fmt(f.prestige), '', '威信：戦の勝利や功業で上がる。小国が臣従を申し出やすくなる');
    h += `<div class="sp"></div><nav>`;
    const nb = (act, t, tip, badge) => `<button data-act="${act}" title="${esc(tip)}">${t}${badge ? `<em>${badge}</em>` : ''}</button>`;
    const offers = S.offers.length;
    h += nb('dlg-diplo', '外交', '諸国との関係・同盟・臣従', offers || '');
    h += nb('dlg-tech', '文物', '文化圏ごとの文物（技術）');
    h += nb('dlg-trade', '交易', '交易路を結ぶ');
    h += nb('dlg-goods', '産物', '特産品の蒐集');
    h += nb('dlg-people', '人物', '家臣・城主・世継ぎ');
    h += nb('dlg-feats', '功業', 'これまでの功業と目標');
    h += nb('dlg-auto', '委任', '内政・軍の委任');
    h += nb('dlg-log', '記録', 'これまでの出来事');
    h += nb('dlg-menu', '≡', '保存・設定');
    h += `</nav>`;
    $('top').innerHTML = h;
    $('endturn').innerHTML = `<span>季を進める</span><small>${W.year(S.turn)}年 ${['春', '夏', '秋', '冬'][W.season(S.turn)]} → ${W.year(S.turn + 1)}年 ${['春', '夏', '秋', '冬'][W.season(S.turn + 1)]}</small>`;
  };

  // ---------- 右の札 ----------
  UI.side = function () {
    const S = UI.S, sel = R.sel;
    if (!S) return;
    const el = $('side');
    if (!sel) { el.classList.add('hide'); el.innerHTML = ''; return; }
    let h = '';
    if (sel.type === 'city') h = UI.cityPanel(S, S.cities[sel.id]);
    else if (sel.type === 'army') { const a = S.armies[sel.id]; if (!a) { R.sel = null; return UI.side(); } h = UI.armyPanel(S, a); }
    else if (sel.type === 'sea') h = UI.seaPanel(S, sel.id);
    else if (sel.type === 'off') h = UI.offPanel(S, sel.id);
    el.innerHTML = `<button class="x" data-act="close-side">×</button>` + h;
    el.classList.remove('hide');
  };
  const bar = (v, max, col) => `<span class="bar"><span style="width:${Math.max(0, Math.min(100, v / Math.max(1, max) * 100))}%;background:${col}"></span></span>`;
  UI.bar = bar;
  UI.cityPanel = function (S, c) {
    const f = S.factions[c.owner], mine = c.owner === S.player;
    const GR = TT.GRAPH;
    const y = E.cityYield(S, c);
    const gov = c.gov && S.people[c.gov];
    const cul = TT.CULTURES[c.cul] || TT.CULTURES.eu;
    const sp = TT.SPHERES[cul.sp];
    let h = `<div class="ph" style="--fc:${f.c}"><div class="cityname">${esc(c.n)}${f.cap === c.i && !f.ind ? '<span class="tag cap">本拠</span>' : ''}</div>`;
    h += `<div class="dim"><span class="sw" style="background:${f.c}"></span>${esc(f.n)}${f.over ? ' ／ ' + esc(S.factions[f.over].s) + 'の臣従国' : ''} ・ <span style="color:${sp.color}">${sp.n}</span>の文化</div></div>`;
    // 数字
    const wm = W.wallMax(S, c), gm = W.garMax(S, c);
    h += `<div class="grid2">`;
    h += `<div title="人口（万人）。施設と特産品で上限が上がる">人口 <b>${c.pop.toFixed(1)}</b><small>／上限 ${(c.capNow || c.popCap).toFixed(0)}</small></div>`;
    h += `<div title="民心：低いと収入が減り、一揆が起きる">民心 <b>${Math.round(c.loyal)}</b> ${bar(c.loyal, 100, c.loyal < 35 ? '#c0392b' : '#6a994e')}</div>`;
    h += `<div title="城防：攻め手の損害を増やす。囲まれると崩れていく">城防 <b>${c.wall}</b><small>／${wm}</small> ${bar(c.wall, wm, '#8a7a60')}</div>`;
    h += `<div title="守備兵：城に籠もる兵">守兵 <b>${men(c.gar)}</b><small>／${men(gm)}</small></div>`;
    if (mine || c.integ < 1) h += `<div title="統合：異なる文化の都市を取ると低く、収入と動員が減る。寺社と学問所で早まる">統合 <b>${Math.round((c.integ === undefined ? 1 : c.integ) * 100)}%</b></div>`;
    if (mine) h += `<div title="この都市の季ごとの産出">産出 <b>金${fmt(y.gold)}</b> 糧${fmt(y.food)}${y.guns ? ' 銃' + (y.guns / 1000).toFixed(1) + '千' : ''}${y.horses ? ' 馬' + (y.horses / 1000).toFixed(1) + '千' : ''}</div>`;
    h += `</div>`;
    if (c.goods.length) h += `<div class="goods">${c.goods.map(g => UI.goodChip(g)).join('')}</div>`;
    if (c.siege) h += `<div class="warnbox">${esc(S.factions[c.siege.by].s)}に囲まれている（${c.siege.t}季目）</div>`;
    // 城主
    h += `<div class="sec">城主</div><div class="person">${gov ? UI.portrait(gov, 'pt-s') + `<div>${UI.personLine(S, gov)}</div>` : '<div class="dim">いない（城主がいると収入・民心が上がる）</div>'}`;
    if (mine) h += `<button class="sm" data-act="pick-gov" data-c="${c.i}">替える</button>`;
    h += `</div>`;
    // 施設
    h += `<div class="sec">施設 <small class="dim">${c.slots.filter(Boolean).length}／${c.slots.length}区画</small></div><div class="slots">`;
    c.slots.forEach((b, k) => {
      if (b) {
        const under = b[0] === '_', key = under ? b.slice(1) : b;
        const left = under && c.build ? `あと${c.build.left}季` : '';
        h += `<div class="slot ${under ? 'under' : ''}" title="${esc(E.bName(S, key, c) + '：' + TT.BUILDINGS[key].d)}" ${mine && !under ? `data-act="slot" data-c="${c.i}" data-k="${k}"` : ''}><canvas data-icon="${b}" width="32" height="32"></canvas><span>${esc(E.bName(S, key, c))}</span>${left ? `<small>${left}</small>` : ''}</div>`;
      } else h += `<div class="slot empty" ${mine ? `data-act="slot" data-c="${c.i}" data-k="${k}"` : ''}>${mine ? '＋ 建てる' : '空き'}</div>`;
    });
    h += `</div>`;
    if (mine) {
      h += `<label class="chk"><input type="checkbox" data-act="city-auto" data-c="${c.i}" ${c.auto ? 'checked' : ''}> この都市の内政を任せる</label>`;
      h += UI.recruitBox(S, f, c);
      const rc = S.routes.filter(r => r.fac === S.player && r.a === c.i);
      if (W.hasB(c, 'market') || W.hasB(c, 'port')) {
        h += `<div class="sec">交易路 <small class="dim">${rc.length}本</small></div>`;
        for (const r of rc) h += `<div class="route">→ ${esc(r.off ? GR.names[GR.index[r.b]] : S.cities[r.b].n)} <b>金+${r.val}</b>${r.paused ? ' <span class="neg">止まっている</span>' : ''}</div>`;
        h += `<button data-act="dlg-trade" data-c="${c.i}">交易路を結ぶ…</button>`;
      }
    } else if (!f.ind || true) {
      const r = W.rel(S, S.player, W.top(S, c.owner));
      h += `<div class="sec">関係</div><div>${UI.relText(S, S.player, c.owner)}</div><button data-act="dlg-diplo" data-f="${W.top(S, c.owner)}">${esc(S.factions[W.top(S, c.owner)].s)}と外交…</button>`;
      void r;
    }
    return h;
  };
  UI.relText = function (S, a, b) {
    if (W.sameBloc(S, a, b)) return '<span class="pos">味方（同じ陣営）</span>';
    const r = W.rel(S, a, b);
    const st = { war: '<span class="neg">戦争</span>', truce: `<span>停戦（あと${r.t}季）</span>`, peace: '平和', ally: '<span class="pos">同盟</span>' }[r.st] || r.st;
    return `${st} ・ 友好 ${r.op > 0 ? '+' : ''}${Math.round(r.op)}`;
  };
  UI.goodChip = function (g, own) {
    const d = TT.GOODS[g];
    return `<span class="good g-${g} ${own === false ? 'off' : ''}" title="${esc(d.n + '：' + d.d)}"><i></i>${esc(d.n)}</span>`;
  };
  UI.unitName = function (S, f, k) {
    if (k === 'elite') return (TT.ELITES[f.elite] || { n: '精鋭' }).n;
    const cul = TT.CULTURES[f.cul] || TT.CULTURES.eu;
    return (TT.UNIT_NAMES[cul.unit] || TT.UNIT_NAMES.eu || {})[k] || TT.UNITS[k].n;
  };
  UI.shipName = function (S, f, k) {
    const cul = TT.CULTURES[f.cul] || TT.CULTURES.eu;
    return ((TT.SHIP_NAMES[cul.ship] || TT.SHIP_NAMES.eu || {})[k]) || TT.SHIPS[k].n;
  };
  UI.recruitBox = function (S, f, c) {
    if (c.siege) return '';
    let h = `<div class="sec">兵を集める <small class="dim">1千人あたり／大砲・象は1つ。「最大」は動員の残り（${men(S.factions[S.player].man || 0)}）をすべての兵種で分け合う</small></div><div class="recruit">`;
    for (const k of TT.UNIT_ORDER) {
      if (k === 'gun' && !E.canGuns(f)) continue;
      if (k === 'art' && f.cannons < 1) continue;
      if (k === 'ele' && f.elephants < 1) continue;
      if (k === 'cav' && f.horses < 1000) continue;
      const mx = E.maxRecruit(S, f, c, k);
      const cost = E.unitCost(S, f, k);
      const n1 = k === 'art' || k === 'ele' ? Math.min(mx, 5) : Math.min(mx, 1);
      h += `<div class="rrow"><span class="un">${esc(UI.unitName(S, f, k))}</span><small>金${cost}</small><button class="sm" ${n1 > 0 ? '' : 'disabled'} data-act="recruit" data-c="${c.i}" data-k="${k}" data-n="${n1}">＋${k === 'art' || k === 'ele' ? n1 : '1千'}</button><button class="sm" ${mx > 1 ? '' : 'disabled'} data-act="recruit" data-c="${c.i}" data-k="${k}" data-n="${mx}">最大${k === 'art' || k === 'ele' ? mx : men(mx)}</button></div>`;
    }
    const mm = E.mercMax(S, f, c);
    if (W.hasB(c, 'market')) h += `<div class="rrow" title="動員の枠を使わず金で雇う（市場のある都市）。練度は低め"><span class="un">雇い兵</span><small>金${E.MERC_COST}</small><button class="sm" ${mm > 0 ? '' : 'disabled'} data-act="hire" data-c="${c.i}" data-n="1">＋1千</button><button class="sm" ${mm > 1 ? '' : 'disabled'} data-act="hire" data-c="${c.i}" data-n="${mm}">最大${men(mm)}</button></div>`;
    if (c.sea >= 0 && W.hasB(c, 'port')) {
      for (const k of ['light', 'heavy', 'galleon']) {
        const why = E.canShip(S, f, c, k);
        if (why && k !== 'light' && /技術|造船所/.test(why)) continue;
        const cost = E.shipCost(S, f, c, k);
        h += `<div class="rrow" title="${esc(TT.SHIPS[k].n + '：兵' + TT.SHIPS[k].cap + '人を運ぶ。戦力' + TT.SHIPS[k].atk + (TT.SHIPS[k].ocean ? '。外洋を渡れる' : ''))}"><span class="un">${esc(UI.shipName(S, f, k))}</span><small>金${cost}</small><button class="sm" ${!why && f.gold >= cost ? '' : 'disabled'} data-act="ship" data-c="${c.i}" data-k="${k}" data-n="1">＋1隻</button><button class="sm" ${!why && f.gold >= cost * 5 ? '' : 'disabled'} data-act="ship" data-c="${c.i}" data-k="${k}" data-n="5">＋5隻</button></div>`;
      }
    }
    h += `</div>`;
    return h;
  };

  UI.armyPanel = function (S, a) {
    const f = S.factions[a.fac], mine = a.fac === S.player;
    const GR = TT.GRAPH;
    const g = a.gen && S.people[a.gen];
    let h = `<div class="ph" style="--fc:${f.c}"><div class="cityname">${g ? esc(g.n) + 'の軍' : '軍勢'}</div><div class="dim"><span class="sw" style="background:${f.c}"></span>${esc(f.n)} ・ ${esc(GR.names[a.at])}${a.path.length ? ' → ' + esc(GR.names[a.path[a.path.length - 1]]) : ''}</div></div>`;
    h += `<div class="person">${g ? UI.portrait(g, 'pt-s') + `<div>${UI.personLine(S, g)}</div>` : '<div class="dim">大将がいない</div>'}${mine ? `<button class="sm" data-act="pick-gen" data-a="${a.id}">替える</button>` : ''}</div>`;
    h += `<div class="units">`;
    for (const k of TT.UNIT_ORDER) {
      if (!a.u[k]) continue;
      const v = a.u[k];
      h += `<div><span class="un">${esc(UI.unitName(S, f, k))}</span><b>${k === 'art' || k === 'ele' ? Math.round(v) + (k === 'art' ? '門' : '頭') : men(v)}</b></div>`;
    }
    h += `<div title="練度：戦うほど上がる"><span class="un">練度</span><b>${Math.round(a.q)}</b></div>`;
    const sc = W.shipCount(a);
    if (sc) {
      for (const k of ['light', 'heavy', 'galleon']) if (a.ships[k]) h += `<div><span class="un">${esc(UI.shipName(S, f, k))}</span><b>${a.ships[k]}隻</b></div>`;
      h += `<div title="船に乗せられる兵（千人）"><span class="un">積める兵</span><b>${men(W.cap(S, a))}</b></div>`;
    }
    h += `</div>`;
    const B = TT.B.side(S, [a]);
    if (W.men(a) > W.supplyCap(S, a) * 0.85) h += `<div class="dim small">この大将が兵糧を続けられるのは ${men(W.supplyCap(S, a))} まで。超えた分は季ごとに逃げる。</div>`;
    h += `<div class="dim">戦力 ${fmt(B.power)} ・ 射${fmt(B.shot)} 突${fmt(B.shock)} 白${fmt(B.melee)}${B.siege ? ' 攻城' + fmt(B.siege) : ''}</div>`;
    if (mine) {
      if (a.path.length) h += `<div class="info">${esc(GR.names[a.path[a.path.length - 1]])}へ向かっている（あと約${Math.max(0.25, Math.ceil((a.eta || 0) * 4) / 4).toFixed(2).replace(/\.?0+$/, '')}季）</div>`;
      const seaPath = TT.GRAPH.kind[a.at] !== 'c' || a.path.some(n => TT.GRAPH.kind[n] !== 'c');
      if (sc && seaPath && !W.canSail(S, a)) h += `<div class="dim small">船に積める兵が足りないので、このままでは海を渡れない（兵 ${men(W.men(a))} ／ 積める ${men(W.cap(S, a))}）。港で船を造るか、軍を分ける。</div>`;
      h += `<div class="btns">`;
      h += `<button data-act="move" data-a="${a.id}" class="${UI.mode === 'move' ? 'on' : ''}" title="行き先を地図で選ぶ（右クリックでもよい）">移動</button>`;
      if (a.path.length) h += `<button data-act="stop" data-a="${a.id}">止まる</button>`;
      h += `<button data-act="hold" data-a="${a.id}" class="${a.hold ? 'on' : ''}" title="${a.hold ? '今は囲むだけ（兵糧攻め）。押すと、兵が十分なら城に攻めかかる' : '今は兵が十分なら城に攻めかかる。押すと、攻めかからず囲むだけにする'}">${a.hold ? '囲むだけ' : '力攻めする'}</button>`;
      h += `<button data-act="split" data-a="${a.id}" title="半分に分ける">分ける</button>`;
      const others = W.armiesAt(S, a.at).filter(b => b.fac === a.fac && b.id !== a.id);
      if (others.length && !a.prog) h += `<button data-act="merge" data-a="${a.id}" data-b="${others[0].id}">合流</button>`;
      h += `<button data-act="disband" data-a="${a.id}" title="解散すると兵の半分が動員の枠に戻る">解散</button>`;
      h += `</div><label class="chk"><input type="checkbox" data-act="army-auto" data-a="${a.id}" ${a.auto ? 'checked' : ''}> この軍を任せる（自分で攻め先を選ぶ）</label>`;
      if (a.at < GR.NC && S.cities[a.at].owner === S.player && !S.cities[a.at].siege) h += UI.recruitBox(S, f, S.cities[a.at]);
    } else {
      h += `<div class="sec">関係</div><div>${UI.relText(S, S.player, a.fac)}</div>`;
    }
    return h;
  };
  UI.seaPanel = function (S, n) {
    const GR = TT.GRAPH;
    const here = W.armiesAt(S, n);
    return `<div class="ph"><div class="cityname">${esc(GR.names[n])}</div><div class="dim">海域${TT.TERRAIN.SEAS[n - GR.NC].o ? '（外洋：ガレオンなど外洋船が必要）' : ''}</div></div>` + (here.length ? `<div>${here.map(a => `<div>${esc(S.factions[a.fac].s)}の船団 ${W.shipCount(a)}隻</div>`).join('')}</div>` : '');
  };
  UI.offPanel = function (S, n) {
    const GR = TT.GRAPH;
    const o = TT.TERRAIN.OFFMAP[n - GR.NC - GR.NS];
    return `<div class="ph"><div class="cityname">${esc(o.n)}</div><div class="dim">地図の外の交易地 ・ ${esc(S.factions[o.owner] ? S.factions[o.owner].s : '')}の支配</div></div><div class="goods">${o.goods.map(g => UI.goodChip(g)).join('')}</div><p class="dim">外洋を渡れる港（${esc(TT.TECHS.oceanic.n)}の文物）から交易路を結べる。新大陸やアフリカの産物が手に入る。</p>`;
  };

  // ---------- 知らせ ----------
  UI.news = function (items) {
    const el = $('news');
    el.innerHTML = items.slice(0, 7).map(t => `<div class="${t.c || ''}" ${t.node !== undefined ? `data-act="goto" data-n="${t.node}"` : ''}>${t.h}</div>`).join('');
    el.classList.toggle('hide', !items.length);
  };
  UI.toast = function (txt, bad) {
    const el = document.createElement('div');
    el.className = 'toast' + (bad ? ' bad' : '');
    el.textContent = txt;
    $('toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 2200);
    setTimeout(() => el.remove(), 2800);
    if (TT.AU) TT.AU.sfx(bad ? 'no' : 'click');
  };

  // ---------- 更新 ----------
  UI.refresh = function () {
    UI.top(); UI.side();
    UI.paintIcons(document);
    R.dirty = true;
  };
  UI.paintIcons = function (root) {
    root.querySelectorAll('canvas[data-icon]').forEach(cv => {
      const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(R.icon(cv.dataset.icon), 0, 0, cv.width, cv.height);
    });
  };
  UI.select = function (sel, fly) {
    R.sel = sel; R.preview = null;
    if (!sel || sel.type !== 'army') UI.mode = null;
    UI.side();
    UI.paintIcons($('side'));
    if (fly && sel) {
      if (sel.type === 'city') R.focusNode(sel.id);
      if (sel.type === 'army' && UI.S.armies[sel.id]) R.focusNode(UI.S.armies[sel.id].at);
    }
    R.dirty = true;
  };

  // ---------- 操作（クリックをまとめて受ける） ----------
  UI.ACT = {};
  const A = UI.ACT;
  A['close-side'] = () => UI.select(null);
  A['focus-cap'] = () => { const f = UI.S.factions[UI.S.player]; UI.select({ type: 'city', id: f.cap }, true); };
  A['goto'] = (d) => { if (UI.modalOpen && UI.modalOpen()) UI.closeModal(); const n = +d.n; const GR = TT.GRAPH; if (n < GR.NC) UI.select({ type: 'city', id: n }, true); else R.focusNode(n); };
  A['slot'] = (d) => UI.buildMenu(+d.c, +d.k);
  A['city-auto'] = (d, el) => { UI.S.cities[+d.c].auto = el.checked; UI.toast(el.checked ? 'この都市の内政を任せた' : '任せるのをやめた'); };
  A['army-auto'] = (d, el) => { const a = UI.S.armies[d.a]; if (a) a.auto = el.checked; UI.toast(el.checked ? 'この軍を任せた' : '任せるのをやめた'); };
  A['recruit'] = (d) => {
    const S = UI.S;
    if (!S) return;
    const why = E.recruit(S, S.player, +d.c, d.k, +d.n, R.sel && R.sel.type === 'army' ? R.sel.id : null);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('drum');
    if (!R.sel || R.sel.type !== 'army') { const a = W.armiesAt(S, +d.c).find(x => x.fac === S.player); if (a) R.sel = { type: 'city', id: +d.c }; }
    W.updateStats(S); E.invalidate(S.factions[S.player]); S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    UI.refresh();
  };
  A['hire'] = (d) => {
    const S = UI.S;
    if (!S) return;
    const why = E.hire(S, S.player, +d.c, +d.n, R.sel && R.sel.type === 'army' ? R.sel.id : null);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('drum');
    W.updateStats(S); S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    UI.refresh();
  };
  A['ship'] = (d) => {
    const S = UI.S;
    if (!S) return;
    const why = E.buildShips(S, S.player, +d.c, d.k, +d.n);
    if (why) return UI.toast(why, true);
    if (TT.AU) TT.AU.sfx('build');
    W.updateStats(S); S.factions[S.player]._budget = E.budget(S, S.factions[S.player]);
    UI.refresh();
  };
  A['move'] = () => { UI.mode = UI.mode === 'move' ? null : 'move'; UI.side(); if (UI.mode) UI.toast('行き先の都市か海をクリック（右クリックでも移動できる）'); };
  A['stop'] = (d) => { E.order(UI.S, d.a, UI.S.armies[d.a].at); UI.refresh(); };
  A['hold'] = (d) => { const a = UI.S.armies[d.a]; a.hold = !a.hold; UI.refresh(); };
  A['split'] = (d) => { const b = E.split(UI.S, d.a, 0.5, true); if (!b) return UI.toast('移動の途中は分けられない', true); W.updateStats(UI.S); UI.select({ type: 'army', id: b.id }); UI.refresh(); };
  A['merge'] = (d) => { E.merge(UI.S, d.a, d.b); W.updateStats(UI.S); UI.select({ type: 'army', id: UI.S.armies[d.a] ? d.a : d.b }); UI.refresh(); };
  A['disband'] = (d) => UI.confirm('この軍を解散しますか？（兵の半分が動員の枠に戻る）', () => { E.disband(UI.S, d.a); W.updateStats(UI.S); UI.select(null); UI.refresh(); });
  A['pick-gen'] = (d) => UI.pickPerson('大将を選ぶ', UI.S.player, (p) => { E.setGeneral(UI.S, UI.S.armies[d.a], p.id); UI.refresh(); }, (p) => !p.army || p.army === d.a, 'L');
  A['pick-gov'] = (d) => UI.pickPerson('城主を選ぶ', UI.S.player, (p) => { E.setGovernor(UI.S, +d.c, p.id); UI.refresh(); }, (p) => !p.army, 'A');

  UI.onClick = function (ev) {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (el.tagName === 'INPUT' && ev.type === 'click') { /* 変化は change で受ける */ }
    const fn = UI.ACT[act];
    if (!fn) return;
    const isInput = el.tagName === 'INPUT';
    if (!isInput) ev.preventDefault();
    ev.stopPropagation();
    if (TT.AU && act !== 'recruit' && act !== 'hire') TT.AU.sfx('click');
    fn(el.dataset, el);
    if (isInput) el.blur();
  };

  // ---------- 季を進める ----------
  UI.busy = false;
  UI.endTurn = function () {
    const S = UI.S;
    if (!S) return;
    if (UI.busy || !S || S.over) return;
    if (UI.modalOpen()) return;
    UI.busy = true;
    document.body.classList.add('busy');
    UI.mode = null; R.preview = null;
    const before = R.snapshot(S);
    const t0 = performance.now();
    let rep;
    try { rep = T.endTurn(S); } catch (e) { console.error(e); UI.toast('処理で問題が起きた：' + e.message, true); UI.busy = false; document.body.classList.remove('busy'); return; }
    UI.lastTurnMs = performance.now() - t0;
    if (TT.AU) TT.AU.sfx('season');
    const ms = R.playMoves(S, before, UI.settings.fast ? 500 : 1100);
    setTimeout(() => {
      R.buildTerritory(S);
      UI.afterTurn(rep);
      UI.busy = false;
      document.body.classList.remove('busy');
    }, ms + 30);
  };
  UI.involves = (S, r) => {
    const P = S.player;
    return [r.attF, r.defF, r.a, r.b, r.from, r.to, r.fac, r.v, r.over].some(x => x !== undefined && (x === P || (S.factions[x] && W.top(S, x) === P && x !== undefined && S.factions[x].over === P)));
  };
  UI.afterTurn = function (rep) {
    const S = UI.S;
    if (!S) return;
    const P = S.player, GR = TT.GRAPH;
    const news = [];
    const pops = [];
    const fn = (id) => S.factions[id] ? S.factions[id].s : id;
    for (const r of rep) {
      const mine = UI.involves(S, r);
      if (r.type === 'battle' || r.type === 'naval') {
        R.addFx(r.type === 'naval' ? 'naval' : 'battle', r.node);
        if (r.attF === P || r.defF === P) {
          const won = (r.attF === P) === (r.win === 'att');
          news.push({ h: `${r.type === 'naval' ? '海戦' : r.assault ? '城攻め' : '合戦'}：${esc(GR.names[r.node])}で${esc(fn(r.attF === P ? r.defF : r.attF))}に${r.win === 'draw' ? '引き分け' : won ? '<b class="pos">勝利</b>' : '<b class="neg">敗北</b>'}`, node: r.node, c: won ? 'good' : 'bad' });
          if (UI.settings.battles) pops.push(() => UI.battlePopup(r));
        }
      } else if (r.type === 'capture') {
        R.addFx('capture', r.city, { c: S.factions[r.to].c });
        const c = S.cities[r.city];
        if (r.to === P) { news.push({ h: `<b class="pos">${esc(c.n)}を手に入れた</b>（${r.how === 'surrender' ? '開城' : r.how === 'assault' ? '力攻め' : '攻略'}）`, node: r.city, c: 'good' }); if (TT.AU) TT.AU.sfx('win'); }
        else if (r.from === P) news.push({ h: `<b class="neg">${esc(c.n)}を${esc(fn(r.to))}に奪われた</b>`, node: r.city, c: 'bad' });
        else if (mine) news.push({ h: `${esc(fn(r.to))}が${esc(c.n)}を取った`, node: r.city });
      } else if (r.type === 'siege' && (r.att === P || r.def === P) && r.result === 'siege') {
        news.push({ h: `${esc(S.cities[r.city].n)}：包囲${r.t}季目（城防 ${r.wall}／${r.wm}）`, node: r.city });
      } else if (r.type === 'war' && (r.a === P || r.b === P)) {
        news.push({ h: `<b class="neg">${esc(fn(r.a === P ? r.b : r.a))}と戦になった</b>${r.join ? '（' + esc(fn(r.join)) + 'の同盟国として）' : ''}`, c: 'bad' });
        if (r.a !== P) pops.push(() => UI.eventPopup({ title: '宣戦', who: W.rulerOf(S, r.a), body: `${esc(S.factions[r.a].n)}が、わが家に戦を仕掛けてきた。${r.join ? `（${esc(fn(r.join))}の同盟国として）` : ''}` }));
      } else if (r.type === 'peace' && (r.a === P || r.b === P)) news.push({ h: `${esc(fn(r.a === P ? r.b : r.a))}と和睦した`, c: 'good' });
      else if (r.type === 'vassal' && (r.over === P)) news.push({ h: `<b class="pos">${esc(fn(r.v))}が臣従した</b>`, c: 'good' });
      else if (r.type === 'vassal' && mine) news.push({ h: `${esc(fn(r.v))}が${esc(fn(r.over))}に臣従した` });
      else if (r.type === 'annex' && r.a === P) news.push({ h: `${esc(fn(r.b))}を併合した`, c: 'good' });
      else if (r.type === 'fall') {
        const f = S.factions[r.fac];
        if (r.fac === P) { pops.push(() => UI.gameOver()); }
        else if (r.by === P || (f && !f.ind && f.stat && (S.factions[r.by] && (S.factions[r.by].reg === S.factions[P].reg)))) news.push({ h: `${esc(f.n)}が滅んだ${r.by ? '（' + esc(fn(r.by)) + 'による）' : ''}`, c: r.by === P ? 'good' : '' });
      } else if (r.type === 'built') news.push({ h: `${esc(S.cities[r.city].n)}に${esc(E.bName(S, r.b, S.cities[r.city]))}が建った`, node: r.city });
      else if (r.type === 'tech' && r.fac === P) { const t = TT.TECHS[r.tech]; news.push({ h: `文物「${esc(t.n)}」を身につけた`, c: 'good' }); pops.push(() => UI.eventPopup({ title: '文物を得る', sphere: t.s, body: `<b>${esc(t.n)}</b><br>${esc(t.d)}<br><span class="dim">${esc(TT.SPHERES[t.s].full)}の文物</span>` })); }
      else if (r.type === 'feat') { const ft = T.FEATS.find(x => x.id === r.feat); pops.push(() => UI.featPopup(ft)); }
      else if (r.type === 'event') { const e = TT.EV.LIST.find(x => x.id === r.ev); pops.push(() => UI.eventPopup({ title: e.n, who: e.who && S.people[e.who], body: esc(e.d), hist: true })); news.push({ h: `【${esc(e.n)}】` }); }
      else if (r.type === 'death' && (r.fac === P || r.ruler)) {
        const p = S.people[r.person];
        if (r.fac === P) { news.push({ h: `${esc(p.n)}が亡くなった（${esc(r.why || '')}）`, c: 'bad' }); if (r.ruler) pops.push(() => UI.eventPopup({ title: '当主の死', who: p, body: `${esc(p.n)}が${W.age(S, p)}歳で世を去った。` })); }
        else if (r.ruler && S.factions[r.fac] && !S.factions[r.fac].ind && (S.factions[r.fac].stat.cities >= 8 || UI.isNeighbor(r.fac))) news.push({ h: `${esc(fn(r.fac))}の${esc(p.n)}が没した` });
      } else if (r.type === 'succession') {
        const nw = S.people[r.nw];
        if (r.fac === P) pops.push(() => UI.eventPopup({ title: '家督相続', who: nw, body: `${esc(nw.n)}（${W.age(S, nw)}歳）が家督を継いだ。${S.factions[P].regent ? '<br>まだ幼いため、後見が政を見る。' : ''}` }));
        else if (S.factions[r.fac] && !S.factions[r.fac].ind && (S.factions[r.fac].stat.cities >= 8 || UI.isNeighbor(r.fac))) news.push({ h: `${esc(fn(r.fac))}は${esc(nw.n)}が継いだ` });
      } else if (r.type === 'revolt' && r.from === P) news.push({ h: `<b class="neg">${esc(S.cities[r.city].n)}で一揆が起きた</b>`, node: r.city, c: 'bad' });
      else if (r.type === 'appear' && S.people[r.person] && S.people[r.person].fac === P) news.push({ h: `${esc(S.people[r.person].n)}が元服し、家臣に加わった` });
      else if (r.type === 'recruit' && r.to === P) news.push({ h: `${esc(S.people[r.person].n)}が家臣に加わった`, c: 'good' });
      else if (r.type === 'warn') news.push({ h: esc(r.txt), c: 'bad' });
      else if (r.type === 'info') news.push({ h: esc(r.txt) });
      else if (r.type === 'destroyed' && r.fac === P) news.push({ h: `軍が${esc(r.why || '失われた')}（${esc(GR.names[r.node])}）`, node: r.node, c: 'bad' });
      else if (r.type === 'newfac') news.push({ h: `新しい勢力：${esc(fn(r.fac))}` });
    }
    // 申し出
    for (const o of S.offers.slice()) pops.push(() => UI.offerPopup(o));
    if (!news.length) news.push({ h: `<span class="dim">${W.dateStr(S.turn)}。大きな動きはない。</span>` });
    UI.news(news);
    if (R.sel && R.sel.type === 'army' && !S.armies[R.sel.id]) R.sel = null;
    UI.refresh();
    UI.runQueue(pops);
    if (UI.settings.autosave) TT.MAIN.save('auto');
  };
  UI.isNeighbor = function (fid) { const nb = D.neighbors(UI.S, UI.S.player); return !!nb[fid]; };
  UI.queue = [];
  UI.runQueue = function (pops) {
    UI.queue = UI.queue.concat(pops);
    if (!UI.modalOpen()) UI.nextPop();
  };
  UI.nextPop = function () {
    const f = UI.queue.shift();
    if (f) f();
  };

  // ---------- 地図の操作 ----------
  UI.bindMap = function (cv) {
    let drag = null, moved = false;
    cv.addEventListener('mousedown', (e) => {
      if (e.button === 0 || e.button === 1) { drag = { x: e.clientX, y: e.clientY, cx: R.cam.x, cy: R.cam.y }; moved = false; }
    });
    window.addEventListener('mousemove', (e) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        if (moved) { R.cam.x = drag.cx - dx / R.cam.z; R.cam.y = drag.cy - dy / R.cam.z; R.clampCam(); R.fly = null; R.dirty = true; }
        return;
      }
      if (e.target !== cv || !UI.S) { const tp = $('tip'); if (tp) tp.style.display = 'none'; return; }
      UI.hoverAt(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', (e) => {
      if (!drag) return;
      const wasDrag = moved;
      drag = null;
      if (wasDrag || e.target !== cv) return;
      if (e.button === 0) UI.clickMap(e.clientX, e.clientY, false);
    });
    cv.addEventListener('contextmenu', (e) => { e.preventDefault(); if (UI.S) UI.clickMap(e.clientX, e.clientY, true); });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const k = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016));
      R.fly = null;
      R.zoomAt(e.clientX, e.clientY, k);
    }, { passive: false });
    cv.addEventListener('dblclick', (e) => { R.zoomAt(e.clientX, e.clientY, 1.6); });
  };
  UI.hoverAt = function (sx, sy) {
    const S = UI.S;
    if (!S) return;
    const p = R.pick(S, sx, sy);
    const cv = R.cv;
    cv.style.cursor = p ? 'pointer' : (UI.mode === 'move' ? 'crosshair' : 'grab');
    // 移動先の下見
    if (R.sel && R.sel.type === 'army' && UI.mode === 'move') {
      const a = S.armies[R.sel.id];
      const n = R.pickNode(S, sx, sy);
      if (a && n >= 0 && n !== a.at) {
        if (!R.preview || R.preview.n !== n) {
          const pp = E.path(S, a, n);
          R.preview = pp ? { n, nodes: pp.nodes, t: pp.t } : { n, nodes: [n], bad: true };
          UI.tip(sx, sy, pp ? `${TT.GRAPH.names[n]}へ 約${(Math.ceil(pp.t * 4) / 4)}季` : `${TT.GRAPH.names[n]}へは行けない`);
        }
        R.dirty = true;
      } else { R.preview = null; UI.tip(); }
      return;
    }
    if (p && p.type === 'city') {
      const c = S.cities[p.id], f = S.factions[c.owner];
      UI.tip(sx, sy, `${c.n}（${f.s}）人口${c.pop.toFixed(0)}`);
    } else if (p && p.type === 'army') {
      const a = S.armies[p.id], f = S.factions[a.fac];
      UI.tip(sx, sy, `${f.s}の軍 ${men(W.men(a))}${a.gen ? '・' + S.people[a.gen].n : ''}`);
    } else UI.tip();
  };
  UI.tip = function (x, y, t) {
    const el = $('tip');
    if (!t) { el.style.display = 'none'; return; }
    el.textContent = t; el.style.display = 'block';
    el.style.left = (x + 14) + 'px'; el.style.top = (y + 16) + 'px';
  };
  UI.clickMap = function (sx, sy, right) {
    const S = UI.S;
    if (!S) return;
    if (UI.busy) return;
    const sel = R.sel;
    // 軍に行き先を出す
    if (sel && sel.type === 'army' && (right || UI.mode === 'move')) {
      const a = S.armies[sel.id];
      if (a && a.fac === S.player) {
        const n = R.pickNode(S, sx, sy);
        if (n >= 0) {
          const why = E.order(S, a.id, n);
          if (why) UI.toast(why, true);
          else { if (TT.AU) TT.AU.sfx('march'); UI.mode = null; R.preview = null; UI.tip(); }
          UI.side(); R.dirty = true;
          return;
        }
      }
    }
    if (right) return;
    const p = R.pick(S, sx, sy);
    // 同じ場所の自軍を順に選ぶ
    if (p && p.type === 'army' && sel && sel.type === 'army' && sel.id === p.id) {
      const a = S.armies[p.id];
      const here = W.armiesAt(S, a.at).filter(b => b.fac === S.player);
      if (here.length > 1) { const i = here.indexOf(a); UI.select({ type: 'army', id: here[(i + 1) % here.length].id }); return; }
      UI.select(a.at < TT.GRAPH.NC ? { type: 'city', id: a.at } : null);
      return;
    }
    UI.select(p);
  };
  UI.key = function (e) {
    if (!UI.S || $('game').classList.contains('hide')) return;
    if (e.target && e.target.tagName === 'INPUT' && e.target.type === 'checkbox') e.target.blur();
    else if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    if (e.key === 'Escape') { if (UI.modalOpen()) UI.closeModal(); else if (UI.mode) { UI.mode = null; R.preview = null; UI.side(); } else UI.select(null); return; }
    if (UI.modalOpen()) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); UI.endTurn(); }
    else if (e.key === 'f' || e.key === 'F') A['focus-cap']();
    else if (e.key === 'a' || e.key === 'A') {
      const list = W.armiesOf(UI.S, UI.S.player);
      if (!list.length) return;
      const i = R.sel && R.sel.type === 'army' ? list.findIndex(x => x.id === R.sel.id) : -1;
      UI.select({ type: 'army', id: list[(i + 1) % list.length].id }, true);
    } else if (e.key === 'm' || e.key === 'M') { if (R.sel && R.sel.type === 'army') A.move(); }
    else if (e.key === '+' || e.key === '=') R.zoomAt(R.vw / 2, R.vh / 2, 1.25);
    else if (e.key === '-') R.zoomAt(R.vw / 2, R.vh / 2, 0.8);
    else if (e.key.startsWith('Arrow')) {
      const d = 80 / R.cam.z;
      if (e.key === 'ArrowLeft') R.cam.x -= d; if (e.key === 'ArrowRight') R.cam.x += d; if (e.key === 'ArrowUp') R.cam.y -= d; if (e.key === 'ArrowDown') R.cam.y += d;
      R.clampCam(); R.dirty = true;
    }
  };
  UI.settings = { battles: true, fast: false, autosave: true, sound: true, music: true };
})(typeof window !== 'undefined' ? window : globalThis);
