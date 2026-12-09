// REALMFORGE IV — REALMS ／ 画面（上の帯・道しるべ・使者・便り・都市の札・交易の取り決め・出来事の札・案内・題名・結末）
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data, Sim = RF4.Sim, Art = RF4.Art, Goals = RF4.Goals, View = RF4.View, Map = RF4.Map, Audio = RF4.Audio;
  const { GOODS, GOOD_IDS, LEVELS, UPGRADE, UPGRADE_GAIN, BUILDINGS, BUILD_ORDER, FACTIONS, CITIES, CITY_IDS, MONTH, CROWN_NEED, MARCH_CROWN, RECRUIT } = D;
  const $ = s => document.querySelector(s);
  const U = {
    game: null, cityId: null, armyId: null, tgt: null, modal: null, card: null, cards: [], marchN: {},
    trade: null, last: {}, showAllGoals: false, coach: null, hoverCity: null
  };
  const ico = (k, s) => Art.icon(k, s || 16);
  const S_ = () => U.game.S;
  const fl = n => Math.floor(n + 1e-6);
  const fN = f => FACTIONS[f].short;
  const cN = c => CITIES[c].name;
  const gN = g => GOODS[g].name;
  function dateStr(day) { const y = Math.floor(day / 360) + 1, m = Math.floor(day % 360 / 30) + 1; return y + '年目 ' + m + '月'; }
  function dot(f) { return `<i class="fdot" style="background:${FACTIONS[f].color}"></i>`; }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function cityKnown(S, c) { return S.known[c] || S.c[c].owner === 'player'; }

  // ---------------------------------------------------------------- 見積もり
  function estIncome(S) {
    let t = 0;
    const F = S.f.player;
    Sim.citiesOf(S, 'player').forEach(cid => {
      const c = S.c[cid];
      let x = LEVELS[c.L].tax;
      if (c.b.market) x *= 1.2;
      if (F.lux && c.L >= 3) x *= 1.3;
      if (c.unrest > 0) x *= 0.5;
      if (Sim.sieged(S, cid)) x *= 0.3;
      t += x;
    });
    return t - Sim.troopsOf(S, 'player') * D.UPKEEP.gold;
  }
  function flow(S) {
    const nd = Sim.needs(S, 'player');
    const out = {};
    GOOD_IDS.forEach(g => { out[g] = -(nd[g] || 0); });
    Sim.citiesOf(S, 'player').forEach(cid => {
      const p = Sim.cityProd(S, cid);
      for (const g in p) out[g] += p[g];
      Sim.cityConv(S, cid).forEach(([, to, n]) => { out[to] += n; });
    });
    return out;
  }
  function costHTML(S, cost) {
    const P = S.f.player;
    let h = '';
    for (const k in cost) {
      const have = k === 'gold' ? P.gold : P.stock[k];
      h += `<span class="cost${have >= cost[k] ? '' : ' lack'}">${ico(k === 'gold' ? 'gold' : k, 15)}${cost[k]}</span>`;
    }
    return h;
  }
  function stars(w) { return w >= 3 ? '<b class="st3">★★★</b>' : w === 2 ? '<b class="st2">★★</b>' : w === 1 ? '<b class="st1">★</b>' : w < 0 ? '<span class="stx">余り</span>' : ''; }

  function goldTip(S) {
    const L = S.f.player.lastLed;
    let h = '<b>金</b><br><small>';
    if (!L) h += '税と交易で入り、隊商の買い付けと兵のまかないで出ていく。ひと月たつと内訳が出る。';
    else h += `先月の出入り：税 +${L.tax}・交易の売り +${L.sell}・交易の買い付け −${L.buy}・兵のまかない −${L.upkeep}<br>＝ ${L.run >= 0 ? '+' : ''}${L.run}（上の「/月」）${L.other ? `<br>そのほか（建物・兵・贈り物・頼み・貢ぎなど）${L.other >= 0 ? '+' : ''}${L.other}` : ''}<br>隊商は相手の町で買い付けるとき、その場で金を払う。`;
    return h + '</small>';
  }
  function councilLeft(S) { const d = Math.max(0, S.council.due - S.day); return d > MONTH ? Math.ceil(d / MONTH) + 'か月' : d + '日'; }
  // ---------------------------------------------------------------- 上の帯
  function renderTop() {
    const S = S_();
    if (!S) return;
    const P = S.f.player;
    const inc = P.lastLed ? P.lastLed.run : P.lastIncome != null ? P.lastIncome : estIncome(S);
    const fw = flow(S);
    const sph = Sim.sphere(S, 'player').length;
    const msph = S.f.march.alive ? Sim.sphere(S, 'march').length : 0;
    const used = Sim.routesOf(S, 'player').length, cap = Sim.caravanCap(S, 'player');
    let goods = '';
    GOOD_IDS.forEach(g => {
      const n = P.stock[g];
      const f = fw[g];
      const show = n >= 1 || Math.abs(f) >= 0.5 || g === 'grain' || g === 'timber';
      if (!show) return;
      const tip = `<b>${gN(g)}</b>　${fl(n)}<br><small>${GOODS[g].role}<br>暮らし・産出・職人の1か月の見込み ${f >= 0 ? '+' : ''}${Math.round(f)}（交易の出入りは含まない）</small>`;
      goods += `<span class="chip g-${g}${f < -0.5 && n < -f * 2 ? ' low' : ''}" data-tip="${esc(tip)}">${ico(g, 17)}<b>${fl(n)}</b>${Math.abs(f) >= 1 ? `<small class="${f >= 0 ? 'up' : 'dn'}">${f >= 0 ? '+' : ''}${Math.round(f)}</small>` : ''}</span>`;
    });
    const pips = (n, of, cls) => { let s = ''; for (let i = 0; i < of; i++) s += `<i class="${i < n ? 'on' : ''}"></i>`; return `<span class="pips ${cls}">${s}</span>`; };
    const html = `<div class="crest">${ico('shield', 26)}<div><b>リーヴェル家</b><small>${dateStr(S.day)}${S.council && !S.council.done && S.phase === 'play' ? '・<em>会議まで' + councilLeft(S) + '</em>' : ''}</small></div></div>
      <span class="chip gold" data-tip="${esc(goldTip(S))}">${ico('gold', 20)}<b>${fl(P.gold)}</b><small class="${inc >= 0 ? 'up' : 'dn'}">${inc >= 0 ? '+' : ''}${Math.round(inc)}/月</small></span>
      <span class="chip" data-tip="${esc('<b>隊商</b>　使っている数／持てる数<br><small>町を大きくする・市場を建てると増える。</small>')}">${ico('caravan', 18)}<b>${used}/${cap}</b></span>
      ${S.unlock.war || Sim.troopsOf(S, 'player') > 3.5 ? `<span class="chip" data-tip="${esc('<b>兵</b>（1隊＝100人）<br><small>都市の守りと軍勢の合計。まかないに1隊 月 金0.5・麦0.25。</small>')}">${ico('troops', 18)}<b>${Math.round(Sim.troopsOf(S, 'player'))}</b></span>` : ''}
      <span class="sep"></span>${goods}`;
    if (html !== U.last.top) { $('#topinfo').innerHTML = html; U.last.top = html; }
    // 盟主への競りあい（右の帯のいちばん上）
    const showM = S.f.march.alive && (S.day >= 150 || msph >= 4);
    const race = `<div class="meter" data-tip="${esc('<b>勢力圏</b>＝自分の都市＋臣従した国の都市＋同盟国の都市。<br><small>' + CROWN_NEED + 'で諸侯会議を開ける。</small>')}">${ico('crown', 18)}<b>あなたの勢力圏</b>${pips(sph, CROWN_NEED, 'me')}<b class="n">${sph}/${CROWN_NEED}</b></div>
      ${showM ? `<div class="meter bad" data-tip="${esc('<b>辺境伯の支配</b>（直轄＋臣従の都市）<br><small>' + MARCH_CROWN + 'になると辺境伯が王を名乗り、あなたの負け。</small>')}">${dot('march')}<b>辺境伯の支配</b>${pips(msph, MARCH_CROWN, 'foe')}<b class="n">${msph}/${MARCH_CROWN}</b></div>` : ''}`;
    if (race !== U.last.race) { $('#race').innerHTML = race; U.last.race = race; }
    // 速さのボタン
    const sp = U.game.speed;
    document.querySelectorAll('#ctrl [data-a=speed]').forEach(b => b.classList.toggle('on', +b.dataset.x === sp));
    $('#ctrl [data-a=snd]').classList.toggle('off', Audio.A.mute);
  }

  // ---------------------------------------------------------------- 右の帯：道しるべ・使者・便り
  const REQ = {
    aid: q => { const S = S_(); const have = S.f.player.stock[q.g]; const nd = Sim.needs(S, 'player')[q.g] || 0; const low = have - q.n < nd * 2;
      return { cant: have < q.n, t: `${cN(q.city)}で${gN(q.g)}が足りない。<b>${gN(q.g)}${q.n}</b>を送ってほしい。<br><small>いま${gN(q.g)} ${Math.floor(have)}${nd > 0.5 ? `（暮らしに月${Math.round(nd)}）` : ''}${have < q.n ? '：足りない' : low ? '：<b class="ng">送ると暮らしの分が心もとない</b>' : ''}</small>`, gain: `友好 +${q.rel || 10}・金 +${q.gold}`, yes: '送る', no: '断る' }; },
    trade: q => ({ t: `${fN(q.from)}の隊商を${cN(q.to)}に通わせたい。${q.sell ? gN(q.sell) + 'を売り' : ''}${q.buy ? (q.sell ? '、' : '') + gN(q.buy) + 'を買う' : ''}。`, gain: '受けると友好が育ち、品が出入りする', yes: '受ける', no: '断る' }),
    ally: q => ({ t: `${FACTIONS[q.from].name}が同盟を申し入れてきた。`, gain: `勢力圏 +${Sim.citiesOf(S_(), q.from).length}。同盟国が攻められたら参戦を求められる`, yes: '同盟する', no: '断る' }),
    callToArms: q => { const S = S_(); return { t: `同盟国が<b>${FACTIONS[q.enemy].name}</b>に攻められた。ともに戦ってほしい。<br><small>あなたの兵力 ${Math.round(Sim.power(S, 'player'))}（リーヴェルの兵 ${Math.round(S.c.rievel.gar)}・城壁 ${S.c.rievel.walls}）／${fN(q.enemy)}の兵力 ${Math.round(Sim.power(S, q.enemy))}。参戦すれば、${fN(q.enemy)}はあなたの都市も狙ってくる。</small>`, gain: '断ると同盟が切れる', yes: '参戦する', no: '断る' }; },
    defend: q => ({ t: `${cN(q.city)}を守るため、兵<b>${q.n}隊</b>を送ってほしい（4か月のうちに）。<br><small>兵が${cN(q.city)}に着いて守りについたら礼が出る。果たせなければ友好 -15。</small>`, gain: `果たせば 友好 +25・金 +${q.gold}`, yes: '引き受ける', no: '断る' }),
    vassalOffer: q => ({ t: `${FACTIONS[q.from].name}が、あなたに臣従したいと申し出ている。`, gain: Sim.isAlly(S_(), 'player', q.from) ? '同盟から臣従へ（勢力圏は変わらない）・毎月の貢ぎ' : `勢力圏 +${Sim.citiesOf(S_(), q.from).length}・毎月の貢ぎ`, yes: '受け入れる', no: '断る' }),
    peace: q => ({ t: `${FACTIONS[q.from].name}が和睦を申し入れている。${q.terms && q.terms.gold ? (q.terms.payer === 'player' ? '金' + q.terms.gold + 'を払えという。' : '金' + q.terms.gold + 'を払うという。') : ''}`, gain: '戦が終わり、交易をやり直せる', yes: '和睦する', no: '断る' }),
    surrender: q => ({ t: `都を落とされた${FACTIONS[q.from].name}が、臣従して和を乞うている。`, gain: `勢力圏 +${Sim.citiesOf(S_(), q.from).length}`, yes: '臣従させる', no: '断る' }),
    ultimatum: q => ({ cant: S_().f.player.gold < q.gold, t: `${FACTIONS[q.from].name}の使者：「金<b>${q.gold}</b>を差し出せば、一年は攻めぬ」`, gain: '断れば、まもなく攻めてくる', yes: '金を払う', no: '断る', bad: true })
  };
  function reqHTML(S, q, big) {
    const r = REQ[q.kind] ? REQ[q.kind](q) : { t: q.kind, yes: 'はい', no: 'いいえ' };
    const left = Math.max(0, q.until - S.day);
    return `<div class="req${r.bad ? ' bad' : ''}${big ? ' big' : ''}" style="--fc:${FACTIONS[q.from].color}">
      <div class="rh">${dot(q.from)}<b>${fN(q.from)}の使者</b><small>あと${left}日</small></div>
      <div class="rt">${r.t}</div>${r.gain ? `<div class="rg">${r.gain}</div>` : ''}
      <div class="rb"><button class="yes" data-a="reqYes" data-x="${q.id}" ${r.cant ? 'disabled' : ''}>${r.yes}</button><button data-a="reqNo" data-x="${q.id}">${r.no}</button></div></div>`;
  }
  function goalHTML(g) {
    const pct = g.prog ? Math.min(100, Math.round(g.prog[0] / g.prog[1] * 100)) : 0;
    return `<div class="goal${g.ready ? ' ready' : ''}${g.bad ? ' bad' : ''}" data-a="goal" data-x="${g.city || ''}">
      <div class="gt">${g.ready ? ico('crown', 15) : ''}${esc(g.title)}</div><div class="gw">${esc(g.why)}</div><div class="gh">→ ${esc(g.how)}</div>
      ${g.prog ? `<div class="bar"><i style="width:${pct}%"></i><span>${g.prog[0]} / ${g.prog[1]}</span></div>` : ''}</div>`;
  }
  const NEWSK = { war: 'war', capture: 'war', siege: 'war', fall: 'war', peace: 'peace', ally: 'ally', vassal: 'ally', grow: 'grow', world: 'world', intent: 'war', warn: 'warn', council: 'ally', unlock: 'grow', route_cut: 'warn', deal: 'ally' };
  function renderSide(force) {
    const S = S_();
    if (!S) return;
    // マウスを動かして狙っているあいだ（1.5秒）は、項目が増えたり減ったりして並びがずれる描きなおしだけを待つ。
    // 中身（数や押せるかどうか）の更新は止めない
    const aiming = U.hoverSide && !force && performance.now() - (U.moveSide || 0) < 1500;
    U.sideStale = false;
    const gl = Goals.list(S);
    const shown = U.showAllGoals ? gl : gl.slice(0, 3);
    const gh = shown.map(goalHTML).join('') + (gl.length > 3 ? `<button class="more" data-a="moreGoals">${U.showAllGoals ? 'しまう' : 'ほか ' + (gl.length - 3) + ' 件'}</button>` : '');
    const gk = shown.map(g => g.id + ':' + (g.city || '')).join(',') + '/' + gl.length;
    if (gh !== U.last.goals) {
      if (aiming && gk !== U.last.gk) U.sideStale = true;
      else { $('#goals').innerHTML = gh; U.last.goals = gh; U.last.gk = gk; }
    }
    const rq = S.reqs.map(q => reqHTML(S, q)).join('') || '<div class="none">いまは使者はいない</div>';
    const rk = S.reqs.map(q => q.id).join(',');
    if (rq !== U.last.reqs) {
      if (aiming && rk !== U.last.rk) U.sideStale = true;
      else { $('#reqs').innerHTML = rq; U.last.reqs = rq; U.last.rk = rk; $('#reqsH').innerHTML = '使者' + (S.reqs.length ? ` <b class="cnt">${S.reqs.length}</b>` : ''); }
    }
    const nk = S.news.length + ':' + (S.news[0] ? S.news[0].d + S.news[0].t : '');
    if (nk !== U.last.news) {
      U.last.news = nk;
      $('#news').innerHTML = S.news.slice(0, 40).map(n => `<div class="nw k-${NEWSK[n.k] || 'info'} i${n.imp}" data-a="newsGo" data-x="${n.c[0] || ''}"><small>${dateStr(n.d)}</small>${esc(n.t)}</div>`).join('');
    }
  }

  // ---------------------------------------------------------------- 都市の札
  function cityHead(S, id) {
    const c = S.c[id], C = CITIES[id], f = c.owner;
    const known = cityKnown(S, id);
    const st = f === 'player' ? null : Sim.stage(S, 'player', f);
    const r = f === 'player' ? 100 : Sim.rel(S, 'player', f);
    return `<div class="ph" style="--fc:${FACTIONS[f].color}">
      <svg class="parch" viewBox="-60 -70 120 86">${Art.cityArt(id, C.style, c.L, c.walls, FACTIONS[f].color)}</svg>
      <div class="pn"><div class="pt">${known ? C.name : '？？？'}</div><div class="ps">${known ? C.epi + '・' + LEVELS[c.L].name : 'まだよく知らない町'}</div>
      <div class="pf">${dot(f)}${FACTIONS[f].name}${S.f[f].overlord ? `<small>（${fN(S.f[f].overlord)}に臣従）</small>` : ''}</div>
      ${st ? `<div class="pr st-${st.k}"><span>${st.label}</span><span class="rbar"><i style="left:${50 + r / 2}%"></i></span><small>友好 ${Math.floor(r)}</small></div>` : ''}</div>
      <button class="x" data-a="closePanel" title="閉じる（Esc）">×</button></div>`;
  }
  function routesList(S, list, edit) {
    if (!list.length) return '';
    return '<div class="rl">' + list.map(r => {
      const pos = r.last ? `<small>前回 ${r.last.soldN ? gN(r.last.sold) + r.last.soldN + '→金' + r.last.earned : ''}${r.last.boughtN ? (r.last.soldN ? '・' : '') + gN(r.last.bought) + r.last.boughtN + '（金' + r.last.spent + '）' : ''}${!r.last.soldN && !r.last.boughtN ? '荷がなかった（' + (r.sell ? gN(r.sell) + 'の余りがない' : '') + (r.sell && r.buy ? '・' : '') + (r.buy ? '相手に' + gN(r.buy) + 'の余りがない' : '') + '）' : ''}</small>` : '<small>はじめての旅の途中</small>';
      return `<div class="ri">${ico('caravan', 16)}<b>${cN(r.home)}→${cN(r.to)}</b> ${r.sell ? ico(r.sell, 15) + '売' : ''} ${r.buy ? ico(r.buy, 15) + '買' : ''}${r.blocked ? '<em>足止め</em>' : ''}<br>${pos}
        ${edit ? `<span class="rbtn"><button data-a="tradeEdit" data-x="${r.id}">変える</button><button data-a="routeClose" data-x="${r.id}">閉じる</button></span>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function ownCity(S, id) {
    const c = S.c[id], P = S.f.player;
    let h = '';
    // 産出
    const p = Sim.cityProd(S, id);
    let ph = '';
    for (const g in p) if (p[g] >= 0.5) ph += `<span class="cost">${ico(g, 15)}${Math.round(p[g])}</span>`;
    Sim.cityConv(S, id).forEach(([fr, to, n]) => { ph += `<span class="cost">${ico(fr, 15)}→${ico(to, 15)}${Math.round(n)}</span>`; });
    h += `<div class="sec"><div class="sh">暮らし</div><div class="kv">産出/月 ${ph || 'なし'}</div>
      <div class="kv">税/月 ${ico('gold', 15)}${Math.round(LEVELS[c.L].tax * (c.b.market ? 1.2 : 1))}・兵 ${Math.round(c.gar)} / ${Sim.garCap(S, id)}隊・城壁 ${c.walls}${c.unrest > 0 ? '・<em>不穏</em>' : ''}${Sim.sieged(S, id) ? '・<em>包囲されている</em>' : ''}</div></div>`;
    // 会議
    if (id === 'rievel' && S.councilReady && !S.council) {
      const cc = Sim.councilCheck(S);
      h += `<div class="sec hi"><div class="sh">${ico('crown', 16)}諸侯会議</div><div class="tx">勢力圏が${CROWN_NEED}に届いた。会議を開けば${cc.months}か月後、あなたが盟主に選ばれる。${cc.marchThreat ? '<b>辺境伯は戴冠を阻もうと攻めてくる。</b>目安はリーヴェルに兵20・城壁2。' : ''}</div>
        <button class="big" data-a="convene">諸侯会議を開く</button></div>`;
    }
    // 格上げ
    const up = UPGRADE[c.L];
    if (up) {
      const ok = Sim.canPay(S, 'player', up).ok && !Sim.sieged(S, id);
      h += `<div class="sec"><div class="sh">${LEVELS[c.L + 1].name}にする</div><div class="tx">${UPGRADE_GAIN[c.L]}</div>
        <div class="row">${costHTML(S, up)}<button class="${ok ? 'go' : ''}" data-a="upgrade" data-x="${id}" ${ok ? '' : 'disabled'}>${LEVELS[c.L + 1].name}にする</button></div></div>`;
    }
    // 建物
    if (S.unlock.build) {
      const used = Sim.slotsUsed(S, id), slots = LEVELS[c.L].slots;
      let bh = '';
      BUILD_ORDER.forEach(b => {
        const B = BUILDINGS[b];
        const cb = Sim.canBuild(S, id, b);
        if (cb.never) return;
        const n = c.b[b] || 0;
        bh += `<div class="bi${n ? ' has' : ''}"><div><b>${B.name}</b>${n ? `<small> ×${n}</small>` : ''}<div class="bd">${B.desc}</div></div>
          <div class="br">${cb.max ? '<small>建てきった</small>' : costHTML(S, Sim.buildCost(S, id, b)) + `<button data-a="build" data-x="${id}|${b}" ${cb.ok ? '' : 'disabled'} title="${cb.ok ? '' : esc(cb.why)}">建てる</button>`}</div></div>`;
      });
      h += `<div class="sec"><div class="sh">建物 <small>区画 ${used}/${slots}（城壁は区画を使わない）</small></div>${used >= slots ? `<div class="tx warnt">区画がいっぱい。${c.L < 5 ? LEVELS[c.L + 1].name + 'にすると区画がふえる。' : ''}</div>` : used === slots - 1 ? '<div class="tx">区画はあと1つ。何を建てるか選ぼう。</div>' : ''}${bh}</div>`;
    }
    // 兵
    if (S.unlock.war) {
      const room = Math.floor(Sim.garCap(S, id) - c.gar);
      const can = n => P.gold >= RECRUIT.gold * n && P.stock.arms >= RECRUIT.arms * n && room >= n;
      const canM = n => P.gold >= D.MERC.gold * n && room >= n;
      h += `<div class="sec"><div class="sh">兵 <small>いま ${Math.round(c.gar)} / ${Sim.garCap(S, id)}隊</small></div><div class="tx">1隊（100人）に ${ico('gold', 14)}${RECRUIT.gold}・${ico('arms', 14)}${RECRUIT.arms}。武具がなければ傭兵（${ico('gold', 14)}${D.MERC.gold}）。まかないは1隊 月に金0.5・麦0.25。町の人の自警団が${Sim.militia(S, id)}隊まで自然に守りにつく。</div>
        <div class="row"><button data-a="recruit" data-x="${id}|1" ${can(1) ? '' : 'disabled'}>兵を集める +1</button><button data-a="recruit" data-x="${id}|5" ${can(5) ? '' : 'disabled'}>+5</button><button data-a="merc" data-x="${id}|1" ${canM(1) ? '' : 'disabled'}>傭兵 +1</button><button data-a="merc" data-x="${id}|5" ${canM(5) ? '' : 'disabled'}>+5</button></div>${room <= 0 ? `<div class="tx warnt">兵がいっぱい（${Sim.garCap(S, id)}隊まで）。兵舎を建てるか格上げすると増える。同盟国の援軍は数に入らない。</div>` : room < 5 ? `<div class="tx">あと${room}隊まで置ける。</div>` : ''}`;
      const max = Math.floor(c.gar);
      if (max >= 1) {
        const v = Math.min(max, U.marchN[id] || Math.max(1, max - (id === 'rievel' ? 3 : 1)));
        U.marchN[id] = v;
        h += `<div class="row"><span>出陣</span><input type="range" id="mN" min="1" max="${max}" value="${v}" data-city="${id}"><b id="mNv">${v}隊</b><button data-a="marchPick" data-x="${id}">行き先をえらぶ</button></div>`;
      }
      h += '</div>';
    }
    // 交易路
    const rs = S.routes.filter(r => r.owner === 'player' && r.home === id);
    const inn = S.routes.filter(r => r.owner !== 'player' && r.to === id);
    h += `<div class="sec"><div class="sh">交易路</div>${routesList(S, rs, true) || '<div class="tx">ここから出ている隊商はない。ほかの町を押して交易路をひらこう。</div>'}
      ${inn.length ? '<div class="tx">ここへ通う他国の隊商：' + inn.map(r => dot(r.owner) + fN(r.owner)).join('、') + '</div>' : ''}</div>`;
    // 軍勢
    h += armiesHere(S, id);
    return h;
  }
  function armiesHere(S, id) {
    const as = S.armies.filter(a => !a.aid && (a.at === id || a.target === id));
    if (!as.length) return '';
    return `<div class="sec"><div class="sh">軍勢</div>` + as.map(a => {
      const st = a.mode === 'siege' ? '包囲中' : a.mode === 'station' ? '駐留' : a.mode === 'march' ? (a.retreat ? '退却中' : '行軍中') : '待機';
      return `<div class="ai">${dot(a.owner)}<b>${fN(a.owner)}</b> ${Math.round(a.troops)}隊・${st}${a.owner === 'player' ? `<span class="rbtn"><button data-a="armySel" data-x="${a.id}">指図</button></span>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function otherCity(S, id) {
    const c = S.c[id], f = c.owner, F = S.f[f];
    const known = cityKnown(S, id);
    let h = '';
    if (!known) {
      h += `<div class="sec"><div class="tx">遠くの町で、まだくわしいことは分からない。交易路をひらく・使者や便りで、ようすが知れる。</div></div>`;
    }
    // 商い
    const nd = Sim.needs(S, f);
    const tok = Sim.tradeOk(S, 'player', f);
    const mod = Sim.relMod(S, 'player', f);
    if (known) {
      const home0 = Sim.bestHome(S, 'player', id) || 'rievel';
      const load = Sim.cargoCap(S, 'player', home0, Sim.findPath(S, home0, id, 'player', 'caravan'));
      const wants = GOOD_IDS.map(g => ({ g, w: Sim.want(S, f, g, nd), p: Sim.priceFor(S, f, g, load, nd) * mod.sell, s: Sim.targetStock(S, f, g, nd) - S.f[f].stock[g] })).filter(x => x.w >= 1).sort((a, b) => b.w - a.w || b.s - a.s);
      const sells = GOOD_IDS.map(g => { const n = Sim.avail(S, f, g, nd); return { g, n, p: Sim.priceFor(S, f, g, -Math.min(load, n), nd) * mod.buy }; }).filter(x => x.n >= 5).sort((a, b) => b.n * GOODS[b.g].base - a.n * GOODS[a.g].base);
      h += `<div class="sec"><div class="sh">商い <small>値は隊商ひと荷（${load}）の1つあたり${Sim.citiesOf(S, f).length >= 2 ? `。${FACTIONS[f].short}の町は蔵と相場がひとつ` : ''}</small></div>
        <div class="kv"><span class="lb">ほしい</span>${wants.length ? wants.map(x => `<span class="gd">${ico(x.g, 17)}${gN(x.g)}${stars(x.w)}<small>1つ${x.p.toFixed(1)}</small></span>`).join('') : '<small>いまは特にない</small>'}</div>
        <div class="kv"><span class="lb">売れる</span>${sells.length ? sells.map(x => `<span class="gd">${ico(x.g, 17)}${gN(x.g)}<small>${x.n}・1つ${x.p.toFixed(1)}</small></span>`).join('') : '<small>余っている品はない</small>'}</div>`;
    } else h += '<div class="sec"><div class="sh">商い</div>';
    const used = Sim.routesOf(S, 'player').length, cap = Sim.caravanCap(S, 'player');
    const path = Sim.bestHome(S, 'player', id);
    let why = !tok.ok ? tok.why : !path ? '道がありません（戦で通れない）' : used >= cap ? '隊商が足りません（' + used + '/' + cap + '）。今の路を閉じるか、町を大きくする' : '';
    h += `<div class="row"><button class="${why ? '' : 'go'}" data-a="tradeOpen" data-x="${id}" ${why ? 'disabled' : ''}>交易路をひらく</button>${why ? `<small class="why">${why}</small>` : ''}</div>`;
    h += routesList(S, S.routes.filter(r => r.owner === 'player' && r.to === id), true);
    const theirs = S.routes.filter(r => r.owner === f && S.c[r.to].owner === 'player');
    if (theirs.length) h += `<div class="tx">${fN(f)}の隊商がこちらへ通っている（${theirs.length}）</div>`;
    h += '</div>';
    // 外交
    if (S.unlock.gift) {
      const war = Sim.isWar(S, 'player', f);
      h += `<div class="sec"><div class="sh">外交</div>`;
      if (!war) {
        const gv = a => Sim.giftValue(S, f, a);
        const capd = Sim.rel(S, 'player', f) >= D.GIFT_CAP;
        h += `<div class="row"><span>贈り物</span><button data-a="gift" data-x="${f}|50" ${S.f.player.gold >= 50 && !capd ? '' : 'disabled'}>${ico('gold', 14)}50 <small>友好+${gv(50)}</small></button><button data-a="gift" data-x="${f}|120" ${S.f.player.gold >= 120 && !capd ? '' : 'disabled'}>${ico('gold', 14)}120 <small>友好+${gv(120)}</small></button></div>`;
        h += `<div class="tx">${capd ? `<b>贈り物で上がる友好は${D.GIFT_CAP}まで。</b>ここからは交易（相手のほしい品を運ぶ）と、使者の頼みで信頼を得よう。` : `贈り物で上がる友好は${D.GIFT_CAP}まで。重ねて贈ると効きめが落ちる。友好は交易でも育つ（相手のほしい品を運ぶと早い）。`}</div>`;
      }
      if (S.unlock.ally) {
        const ac = Sim.allianceCheck(S, f);
        if (!Sim.isAlly(S, 'player', f) && !war && f !== 'march') h += `<div class="row"><button class="${ac.ok ? 'go' : ''}" data-a="ally" data-x="${f}" ${ac.ok ? '' : 'disabled'}>同盟を申し入れる</button><small class="why">${ac.ok ? '勢力圏 +' + Sim.citiesOf(S, f).length : esc(ac.why)}</small></div>`;
        if (Sim.isAlly(S, 'player', f)) h += `<div class="tx">${ico('shield', 14)}同盟国。攻められたら助けあう。</div>`;
        const vc = Sim.vassalCheck(S, f);
        if (S.f[f].overlord !== 'player') h += `<div class="row"><button class="${vc.ok ? 'go' : ''}" data-a="vassal" data-x="${f}" ${vc.ok ? '' : 'disabled'}>${vc.surrender ? '降伏させる' : '臣従を求める'}</button><small class="why">${vc.ok ? '勢力圏 +' + Sim.citiesOf(S, f).length + '・毎月の貢ぎ' : esc(vc.why)}</small></div>`;
        else h += `<div class="tx">${ico('crown', 14)}あなたに臣従している。毎月、貢ぎが届く。</div>`;
      }
      h += '</div>';
    }
    // 戦
    if (S.unlock.war) {
      const war = Sim.isWar(S, 'player', f);
      const myP = Math.round(Sim.power(S, 'player')), thP = Math.round(Sim.power(S, f)), thB = Math.round(Sim.blocPower(S, f));
      h += `<div class="sec"><div class="sh">戦</div><div class="kv">兵力：あなた <b>${myP}</b> ／ ${fN(f)} <b>${thP}</b>${thB > thP + 1 ? `（味方こみ ${thB}）` : ''}</div>
        <div class="kv">この町の守り：兵 ${known ? Math.round(c.gar) : '？'}隊・城壁 ${c.walls}${CITIES[id].land === 'mountain' ? '・山の砦' : ''}</div>`;
      if (war) {
        const pc = Sim.peaceCheck(S, f);
        h += `<div class="row"><button class="warb" data-a="attackHere" data-x="${id}">ここへ出陣</button><button data-a="peace" data-x="${f}" ${pc.ok ? '' : 'disabled'}>和睦を申し入れる</button></div>${pc.ok ? '' : `<small class="why">${esc(pc.why)}</small>`}`;
      } else if (Sim.friendly(S, 'player', f)) {
        h += `<div class="row"><button data-a="attackHere" data-x="${id}">援軍を送る</button></div>`;
      } else {
        const wc = Sim.warCheck(S, f);
        h += `<div class="row"><button class="warb" data-a="war" data-x="${f}" ${wc.ok ? '' : 'disabled'}>宣戦する</button><small class="why">${wc.ok ? (wc.join.length ? wc.join.map(fN).join('・') + 'も敵になる' : '') : esc(wc.why)}</small></div>`;
      }
      h += '</div>';
    }
    h += armiesHere(S, id);
    // 勢力のようす
    if (known || S.unlock.gift) {
      const wars = Sim.enemiesOf(S, f), allies = Sim.alliesOf(S, f), vs = Sim.vassalsOf(S, f);
      h += `<div class="sec"><div class="sh">${FACTIONS[f].name}</div><div class="tx">${FACTIONS[f].desc || ''}</div>
        <div class="kv">都市 ${Sim.citiesOf(S, f).map(cc => cityKnown(S, cc) ? cN(cc) : '？').join('・')}</div>
        ${wars.length ? `<div class="kv warc">戦争中：${wars.map(x => dot(x) + fN(x)).join('、')}</div>` : ''}
        ${allies.length ? `<div class="kv">同盟：${allies.map(x => dot(x) + (x === 'player' ? 'あなた' : fN(x))).join('、')}</div>` : ''}
        ${vs.length ? `<div class="kv">臣従させている：${vs.map(x => dot(x) + fN(x)).join('、')}</div>` : ''}
        ${F.ai && F.ai.intent && F.ai.intent.city ? `<div class="kv warc">${ico('alarm', 14)}${cN(F.ai.intent.city)}をうかがっている</div>` : ''}</div>`;
    }
    return h;
  }
  function armyPanel(S, id) {
    const a = S.armies.find(x => x.id === id);
    if (!a) return null;
    const mine = a.owner === 'player';
    const st = a.mode === 'siege' ? cN(a.at) + 'を包囲中' : a.mode === 'station' ? cN(a.at) + 'に駐留' : a.mode === 'march' ? cN(a.target) + 'へ' + (a.retreat ? '退却中' : '行軍中') : cN(a.at || a.home) + 'で待機';
    let h = `<div class="ph" style="--fc:${FACTIONS[a.owner].color}"><svg class="parch" viewBox="-30 -46 60 56">${Art.army(FACTIONS[a.owner].color, Math.round(a.troops))}</svg>
      <div class="pn"><div class="pt">${fN(a.owner)}の軍勢</div><div class="ps">${Math.round(a.troops)}隊・${st}</div><div class="pf">${dot(a.owner)}${FACTIONS[a.owner].name}</div></div><button class="x" data-a="closePanel">×</button></div>`;
    if (a.mode === 'siege') {
      const fc = Sim.siegeForecast(S, a.owner, a.troops, a.q, a.at);
      h += `<div class="sec"><div class="sh">包囲のようす</div><div class="tx">${cN(a.at)}の守り：兵 ${Math.round(S.c[a.at].gar)}隊・城壁 ${S.c[a.at].walls}。見込み：${fc.win ? '<b class="ok">落とせそう</b>（あと約' + fc.days + '日）' : '<b class="ng">苦しい</b>（守りが固い。兵を足すか、退くか）'}</div></div>`;
    }
    if (mine) h += `<div class="sec"><div class="row"><button data-a="armyRedirect" data-x="${a.id}">行き先を変える</button><button data-a="armyHome" data-x="${a.id}">退いて帰る</button></div></div>`;
    return h;
  }
  function renderPanel(force) {
    const S = S_();
    const el = $('#panel');
    if (!S || (!U.cityId && !U.armyId)) { if (!el.classList.contains('hidden')) el.classList.add('hidden'); U.last.panel = ''; return; }
    const ae = document.activeElement;
    if (!force && ae && ae.id === 'mN') return;
    if (!force && U.hoverPanel && !el.classList.contains('hidden') && performance.now() - (U.movePanel || 0) < 1500) { U.panelStale = true; return; }
    U.panelStale = false;
    let h;
    if (U.armyId) { h = armyPanel(S, U.armyId); if (!h) { U.armyId = null; renderPanel(); return; } }
    else h = cityHead(S, U.cityId) + (S.c[U.cityId].owner === 'player' ? ownCity(S, U.cityId) : otherCity(S, U.cityId));
    if (h !== U.last.panel || force) {
      const sc = el.scrollTop;
      el.innerHTML = h; U.last.panel = h; el.scrollTop = sc;
    }
    el.classList.remove('hidden');
  }
  function openCity(id) {
    // 左の札に隠れる町は、見える所まで地図を動かす
    const C = CITIES[id];
    const [sx, sy] = Map.worldToScreen(C.x, C.y);
    if (sx < 410 || sx > Map.M.W - Map.M.pad.r - 30 || sy < 90 || sy > Map.M.H - 40) {
      const v = Map.M.view;
      if (!U.panBack) U.panBack = { cx: v.cx, cy: v.cy, z: v.z };
      U.game.focus(id);
    }
    U.cityId = id; U.armyId = null;
    View.setSelected(id);
    renderPanel(true);
    $('#panel').scrollTop = 0;
    coachEvent('openCity', id);
  }
  function openArmy(id) { U.armyId = id; U.cityId = null; View.setSelected(null); renderPanel(true); }
  function closePanel() {
    U.cityId = null; U.armyId = null; View.setSelected(null); renderPanel();
    // 札のために動かした地図をもとへ（そのあと自分で動かしていなければ）
    const b = U.panBack; U.panBack = null;
    if (b && !U.tgt) { const v = Map.M.view; U.game.focusAnim = { x0: v.cx, y0: v.cy, x1: b.cx, y1: b.cy, z0: v.z, z1: b.z, t0: performance.now(), dur: 400 }; }
  }

  // ---------------------------------------------------------------- 交易の取り決め
  function defaultTrade(S, to) {
    const f = S.c[to].owner;
    const nd = Sim.needs(S, f);
    let sell = null, bs = 0;
    GOOD_IDS.forEach(g => { const n = Sim.avail(S, 'player', g); if (n < 3) return; const v = Sim.priceMult(S, f, g, nd) * Math.min(n, 20); if (v > bs) { bs = v; sell = g; } });
    let buy = null, bb = 0;
    const pref = { timber: 1.4, iron: 1.3, arms: 1.2, cloth: 1.1, crystal: 1.2, wool: 0.8, grain: 0.5 };
    GOOD_IDS.forEach(g => { if (g === sell) return; const n = Sim.avail(S, f, g, nd); if (n < 5) return; const v = Math.min(n, 25) * (pref[g] || 1) / Sim.priceMult(S, f, g, nd); if (v > bb) { bb = v; buy = g; } });
    return { sell, buy };
  }
  function openTrade(to, routeId) {
    const S = S_();
    let st;
    if (routeId) {
      const r = S.routes.find(x => x.id === +routeId);
      if (!r) return;
      st = { to: r.to, home: r.home, sell: r.sell, buy: r.buy, routeId: r.id };
    } else {
      const d = defaultTrade(S, to);
      st = { to, home: Sim.bestHome(S, 'player', to), sell: d.sell, buy: d.buy, routeId: null };
    }
    U.trade = st;
    showModal('trade');
    coachEvent('tradeOpen', to);
  }
  function tradeHTML() {
    const S = S_(), t = U.trade;
    const f = S.c[t.to].owner;
    const nd = Sim.needs(S, f);
    const mod = Sim.relMod(S, 'player', f);
    const pv = Sim.routePreview(S, 'player', t.home, t.to, t.sell, t.buy);
    const homes = Sim.citiesOf(S, 'player').filter(h => Sim.findPath(S, h, t.to, 'player', 'caravan'));
    let sellOpts = '', buyOpts = '';
    const tpath = Sim.findPath(S, t.home, t.to, 'player', 'caravan');
    const load = Sim.cargoCap(S, 'player', t.home, tpath);
    GOOD_IDS.forEach(g => {
      // 並びはいつも同じ（選べない品は薄く出す）
      const have = Sim.avail(S, 'player', g);
      const w = Sim.want(S, f, g, nd);
      const sn = Math.max(1, Math.min(load, Math.floor(have)));
      const sOk = have >= 1 || t.sell === g;
      sellOpts += `<button class="gopt${t.sell === g ? ' on' : ''}${sOk ? '' : ' off'}" data-a="tSell" data-x="${g}" ${sOk ? '' : 'disabled'}>${ico(g, 22)}<b>${gN(g)}</b><small>${fl(have)}ある</small><small>${sOk ? '1つ ' + (Sim.priceFor(S, f, g, sn, nd) * mod.sell).toFixed(1) : '—'}</small>${stars(w)}</button>`;
      const av = Sim.avail(S, f, g, nd);
      const bOk = av >= 3 || t.buy === g;
      buyOpts += `<button class="gopt${t.buy === g ? ' on' : ''}${bOk ? '' : ' off'}" data-a="tBuy" data-x="${g}" ${bOk ? '' : 'disabled'}>${ico(g, 22)}<b>${gN(g)}</b><small>${av}ある</small><small>${bOk ? '1つ ' + (Sim.priceFor(S, f, g, -Math.min(load, av), nd) * mod.buy).toFixed(1) : '—'}</small></button>`;
    });
    sellOpts += `<button class="gopt none${!t.sell ? ' on' : ''}" data-a="tSell" data-x="">なにも<br>売らない</button>`;
    buyOpts += `<button class="gopt none${!t.buy ? ' on' : ''}" data-a="tBuy" data-x="">なにも<br>買わない</button>`;
    let pvh = '';
    if (pv.ok) {
      const net = pv.sellGold - pv.buyGold;
      const per = 30 / Math.max(1, pv.days);
      pvh = `<div class="pv"><div>往復 およそ <b>${pv.days}日</b>（1か月に${per.toFixed(1)}回）・積み荷 ${pv.cap}</div>
        ${t.sell ? `<div>売り：${ico(t.sell, 16)}${gN(t.sell)} ${pv.sellN} × ${pv.sellUnit} ＝ <b class="ok">金 +${pv.sellGold}</b>${pv.sellN < 1 ? '<em>（売れる分がない）</em>' : ''}</div>` : ''}
        ${t.buy ? `<div>買い：${ico(t.buy, 16)}${gN(t.buy)} ${pv.buyN} × ${pv.buyUnit} ＝ <b class="ng">金 −${pv.buyGold}</b>（持ち帰る）</div>` : ''}
        <div class="net">1往復の差し引き：<b class="${net >= 0 ? 'ok' : 'ng'}">金 ${net >= 0 ? '+' : ''}${net}</b>${t.buy ? `＋${gN(t.buy)}${pv.buyN}` : ''}</div>
        <small>品の札の値は、隊商ひと荷ぶんをまとめて売り買いしたときの1つあたり（たくさん売るほど下がり、買うほど上がる）。ほしがっている品（★）ほど高く売れ、友好も早く育つ。麦は暮らしの2か月ぶん、工房の材料（羊毛・鉄）は1か月ぶんを残して運ぶ。${t.routeId ? '<br>行き先を変えるには、この路を閉じてから、ほかの町の札でひらく。' : ''}</small></div>`;
    } else pvh = `<div class="pv ng">${pv.why}</div>`;
    return `<div class="mh">${ico('caravan', 24)}<b>${t.routeId ? '交易路を変える' : '交易路をひらく'}</b>：${cN(t.home)} → ${dot(f)}${cN(t.to)}<button class="x" data-a="modalClose">×</button></div>
      ${homes.length > 1 && !t.routeId ? `<div class="row"><span>出す町</span>${homes.map(h => `<button class="${h === t.home ? 'on' : ''}" data-a="tHome" data-x="${h}">${cN(h)}</button>`).join('')}</div>` : ''}
      <div class="tcols"><div><div class="sh">${ico('gold', 16)}運んで売る（あなたの品）</div><div class="gopts">${sellOpts}</div></div>
      <div><div class="sh">${ico('caravan', 16)}買って持ち帰る（${cN(t.to)}の品）</div><div class="gopts">${buyOpts}</div></div></div>
      ${pvh}
      <div class="mb">${t.routeId ? `<button data-a="routeClose" data-x="${t.routeId}">路を閉じる</button>` : ''}<button data-a="modalClose">やめる</button><button class="go big" data-a="tradeDo" ${pv.ok && (t.sell || t.buy) ? '' : 'disabled'}>${t.routeId ? 'これで変える' : 'この交易路をひらく'}</button></div>`;
  }

  // ---------------------------------------------------------------- 出陣の行き先
  function targetsFor(S, from) {
    const out = [];
    CITY_IDS.forEach(c => {
      if (c === from) return;
      const o = S.c[c].owner;
      let kind = null;
      if (Sim.isWar(S, 'player', o)) kind = 'attack';
      else if (o === 'player' || Sim.friendly(S, 'player', o)) kind = 'help';
      if (!kind) return;
      const p = Sim.findPath(S, from, c, 'player', 'army');
      if (!p) return;
      out.push({ c, kind, days: Math.round(Sim.pathDays(p, 'army')) });
    });
    return out;
  }
  function startTarget(o) {
    const S = S_();
    const from = o.from;
    const list = targetsFor(S, from);
    if (!list.length) { toast({ icon: 'alarm', text: '行ける先がない。戦争中の相手か、味方の町へだけ兵を出せる。', cls: 'warn' }); return; }
    U.tgt = Object.assign({ list }, o);
    View.showTargets(list);
    $('#tbanner').innerHTML = `${ico('troops', 18)}<b>${o.n}隊</b>の行き先をえらぶ：<span class="ra">赤＝攻める</span>・<span class="bl">青＝守りに入る</span><button data-a="tgtCancel">やめる（Esc）</button>`;
    $('#tbanner').classList.remove('hidden');
    closePanel();
  }
  function endTarget() { U.tgt = null; View.showTargets(null); $('#tbanner').classList.add('hidden'); hideTip(); }
  function pickTarget(cid) {
    const S = S_();
    const t = U.tgt;
    if (!t) return false;
    const x = t.list.find(z => z.c === cid);
    if (!x) return false;
    let r;
    if (t.army) r = Sim.redirectArmy(S, t.army, cid);
    else r = Sim.playerMarch(S, t.from, t.n, cid);
    if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' });
    else toast({ icon: 'troops', text: (x.kind === 'attack' ? cN(cid) + 'へ攻めのぼる' : cN(cid) + 'へ向かう') + '（およそ' + x.days + '日）' });
    endTarget();
    return true;
  }
  function targetTip(cid) {
    const S = S_(), t = U.tgt;
    const x = t && t.list.find(z => z.c === cid);
    if (!x) return null;
    if (x.kind === 'help') return `<b>${cN(cid)}</b>へ向かい、守りに入る（およそ${x.days}日）`;
    let n = t.n, q = RF4.Sim.quality(S, 'player', t.from);
    if (t.army) { const a = S.armies.find(z => z.id === t.army); if (a) { n = a.troops; q = a.q; } }
    const fc = Sim.siegeForecast(S, 'player', n, q, cid);
    return `<b>${cN(cid)}</b>を攻める（およそ${x.days}日）<br>守り：兵${Math.round(S.c[cid].gar)}・城壁${S.c[cid].walls}<br>見込み：${fc.win ? '<b class="ok">落とせそう</b>・約' + fc.days + '日・残り約' + Math.round(fc.attackerLeft) + '隊' : '<b class="ng">このままでは苦しい</b>'}`;
  }

  // ---------------------------------------------------------------- 小窓（modal）
  function showModal(kind, data) {
    U.modal = { kind, data };
    renderModal();
  }
  function renderModal() {
    const el = $('#modal');
    if (!U.modal) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    const k = U.modal.kind, d = U.modal.data;
    let h = '';
    if (k === 'trade') h = tradeHTML();
    else if (k === 'help') h = helpHTML();
    else if (k === 'menu') h = menuHTML();
    else if (k === 'confirm') h = `<div class="mh"><b>${d.title}</b><button class="x" data-a="modalClose">×</button></div><div class="mtx">${d.body}</div><div class="mb"><button data-a="modalClose">やめる</button><button class="${d.cls || 'go'} big" data-a="${d.act}" data-x="${d.x || ''}">${d.yes}</button></div>`;
    else if (k === 'source') h = sourceHTML(d);
    el.innerHTML = `<div class="mbox ${k}">${h}</div>`;
    el.classList.remove('hidden');
  }
  function closeModal() { U.modal = null; U.trade = null; renderModal(); }
  function sourceHTML(cid) {
    const S = S_();
    const kind = Sim.isWar(S, 'player', S.c[cid].owner) ? 'attack' : 'help';
    const srcs = Sim.citiesOf(S, 'player').filter(h => S.c[h].gar >= 1 && Sim.findPath(S, h, cid, 'player', 'army'));
    let rows = srcs.map(h => {
      const max = Math.floor(S.c[h].gar);
      const v = Math.min(max, U.marchN[h] || Math.max(1, max - (h === 'rievel' ? 3 : 1)));
      const days = Math.round(Sim.pathDays(Sim.findPath(S, h, cid, 'player', 'army'), 'army'));
      let fc = '';
      if (kind === 'attack') { const f = Sim.siegeForecast(S, 'player', v, Sim.quality(S, 'player', h), cid); fc = f.win ? `<b class="ok">落とせそう</b>（約${f.days}日）` : '<b class="ng">苦しい</b>'; }
      return `<div class="srow"><b>${cN(h)}</b><small>兵${Math.round(S.c[h].gar)}・${days}日</small><input type="range" min="1" max="${max}" value="${v}" data-src="${h}"><b class="sv">${v}隊</b><span class="fc">${fc}</span><button class="${kind === 'attack' ? 'warb' : 'go'}" data-a="srcGo" data-x="${h}|${cid}">出陣</button></div>`;
    }).join('');
    if (!rows) rows = '<div class="mtx">兵を出せる町がない（兵がいないか、道が通れない）。</div>';
    return `<div class="mh">${ico('troops', 22)}<b>${kind === 'attack' ? cN(cid) + 'を攻める' : cN(cid) + 'へ援軍'}</b><button class="x" data-a="modalClose">×</button></div>
      <div class="mtx">${kind === 'attack' ? `守り：兵${Math.round(S.c[cid].gar)}隊・城壁${S.c[cid].walls}${CITIES[cid].land === 'mountain' ? '・山の砦（守りが固い）' : ''}。城壁は守りを1.5〜2.5倍にする。守りより十分に多い兵で囲もう。` : '味方の町の守りに入る。'}</div>${rows}`;
  }
  function helpHTML() {
    return `<div class="mh">${ico('scroll', 22)}<b>遊びかた</b><button class="x" data-a="modalClose">×</button></div><div class="help">
      <h3>めあて</h3><p>港村リーヴェルの領主として、湾岸の諸侯の<b>盟主</b>になる。<b>勢力圏</b>（自分の都市＋臣従した国の都市＋同盟国の都市）が<b>${CROWN_NEED}</b>に届くと、リーヴェルで<b>諸侯会議</b>を開ける。会議の日までリーヴェルを守りぬけば勝ち。<br>リーヴェルが落ちるか、北東の<b>辺境伯</b>の支配が${MARCH_CROWN}都市に届くと負け。</p>
      <h3>交易</h3><p>町を押して「交易路をひらく」。隊商はあなたの品を運んで売り、相手の品を買って戻る。札の<b>赤い丸</b>はその町がとても欲しい品で、高く売れる。戦や凶作で値は大きく動く。隊商の数は町の大きさと市場で決まる。</p>
      <h3>町を育てる</h3><p>木材と金で町を大きくすると、隊商・税・建物の区画がふえる。城市には鉄、大都市には織物、王都には星晶が要る。</p>
      <h3>外交</h3><p>交易と贈り物で友好が育つ。友好が高いと値がよくなり、同盟を結べる。小さな町は、友好と兵力があれば臣従させられる。使者の頼みを聞くと友好が上がる。</p>
      <h3>戦</h3><p>兵は金と武具で集める。宣戦して相手の都市を兵で囲めば、守りを削りきったとき奪える。城壁と山の砦は守りを固くする。戦になると交易路は閉じ、通れない道もできる。</p>
      <h3>操作</h3><p>町・軍勢を押す：くわしく見る／地図をドラッグ：動かす／ホイール：拡大・縮小<br>Space：止める・動かす　1・2・3：速さ　M：音を消す　H：遊びかた　Esc：閉じる<br>進みは1か月ごとに自動で保存される。</p></div>`;
  }
  function menuHTML() {
    const A = Audio.A;
    return `<div class="mh">${ico('scroll', 22)}<b>メニュー</b><button class="x" data-a="modalClose">×</button></div>
      <div class="menu"><div class="row"><span>音量</span><input type="range" id="vol" min="0" max="100" value="${Math.round(A.vol * 100)}"><button data-a="snd">${A.mute ? '音を出す' : '音を消す'}</button><button data-a="music">${A.music ? '曲を止める' : '曲を流す'}</button></div>
      <div class="row"><button data-a="help">遊びかた</button><button data-a="saveTitle">保存してタイトルへ</button></div>
      <div class="tx">進みは1か月ごとに自動で保存されている。</div></div>`;
  }

  // ---------------------------------------------------------------- 出来事の札（挿絵つき）
  function pushCard(c) {
    if (U.card) { if (U.cards.length < 6) U.cards.push(c); return; }
    U.card = c;
    renderCard();
  }
  function renderCard() {
    const el = $('#card');
    const c = U.card;
    if (!c) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    el.innerHTML = `<div class="cbox ${c.cls || ''}">${c.vig || ''}<div class="ct">${c.title}</div><div class="cb">${c.body}</div>
      <div class="mb">${(c.btns || [{ label: 'わかった', act: 'cardOk' }]).map((b, i) => `<button class="${i === (c.btns ? c.btns.length - 1 : 0) ? 'go big' : ''}" data-a="${b.act}" data-x="${b.x == null ? '' : b.x}">${b.label}</button>`).join('')}</div></div>`;
    el.classList.remove('hidden');
  }
  function nextCard() {
    U.card = U.cards.shift() || null;
    renderCard();
  }
  // ---------------------------------------------------------------- お知らせ
  function toast(o) {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast ' + (o.cls || '');
    t.innerHTML = (o.icon ? ico(o.icon, 20) : '') + `<span>${o.text}</span>`;
    if (o.city) { t.dataset.a = 'newsGo'; t.dataset.x = o.city; }
    box.prepend(t);
    while (box.children.length > 4) box.lastChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 500); }, o.dur || 4500);
  }

  // ---------------------------------------------------------------- 出来事 → 画面
  const WORLD = {
    harvest: c => cN(c) + 'が凶作。麦の値が上がる', bumper: c => cN(c) + 'が豊作。麦が安い',
    mine: c => cN(c) + 'で落盤。鉄の値が上がる', sheep: c => cN(c) + 'で羊の病。羊毛の値が上がる',
    festival: c => cN(c) + 'で大祭。織物が高く売れる', forge: c => cN(c) + 'が武具を買い集めている。武具が高く売れる'
  };
  const UNLOCK = {
    build: { title: '建物を建てられるようになった', body: '自分の都市を押すと「建物」が選べる。<b>市場</b>は隊商を1つふやし、<b>麦畑</b>は麦をふやす。区画の数は町の大きさで決まる。' },
    gift: { title: '使者を送れるようになった', body: 'ほかの国の町を押すと「外交」が選べる。<b>贈り物</b>で友好が上がる。友好が高いと交易の値がよくなり、やがて同盟を結べる。' },
    war: { title: '兵を挙げられるようになった', body: '都市を押すと「兵」が選べる。兵は<b>金と武具</b>で集め、都市の守りになる。宣戦した相手の都市を兵で囲めば、奪うことができる。<br>武具は鍛冶場で鉄から作るか、ドワーフから買える。' },
    ally: { title: '同盟と臣従を申し入れられるようになった', body: `いよいよ盟主への道。<b>勢力圏</b>＝自分の都市＋臣従した国の都市＋同盟国の都市。これが<b>${CROWN_NEED}</b>に届くと諸侯会議を開ける。<br>交易で友好を育てて同盟する・小さな町を臣従させる・攻めて取る──どの道でもよい。` }
  };
  function onEvent(S, e) {
    const seen = S.seen;
    const once = k => { if (seen[k]) return false; seen[k] = true; return true; };
    const isP = f => f === 'player';
    switch (e.t) {
      case 'route':
        if (isP(e.owner)) { toast({ icon: 'caravan', text: `交易路をひらいた：${cN(e.home)}〜${cN(e.to)}`, city: e.to }); coachEvent('route', e.to); }
        break;
      case 'sale':
        if (isP(e.owner)) {
          if (e.wantLv >= 3 && e.earned >= 80) toast({ icon: 'gold', text: `<b>大商い！</b> ${cN(e.city)}で${gN(e.sold)}が高く売れた（金 +${e.earned}）`, cls: 'good', city: e.city });
          coachEvent('sale', e.city);
        }
        break;
      case 'deliver': if (isP(e.owner)) coachEvent('deliver', e.city); break;
      case 'routecut':
        toast({ icon: 'alarm', text: `${cN(e.home)}〜${cN(e.to)}の交易路が閉じた（${e.why}）`, cls: 'warn', city: e.to });
        if (once('cardRoutecut')) pushCard({ vig: Art.VIG.routecut(), title: '交易路が断たれた', body: isP(e.owner) ? `${cN(e.home)}〜${cN(e.to)}の交易路が閉じた（${e.why}）。<br>戦は商いを止める。空いた隊商で別の相手を探すか、戦の行方を見守ろう。` : `${fN(e.owner)}の隊商が、${cN(e.to)}に来なくなった（${e.why}）。<br>戦は商いを止める。その品は、ほかの町から手に入れよう。` });
        break;
      case 'war': {
        const mine = isP(e.a) || isP(e.b);
        if (mine) {
          const foe = isP(e.a) ? e.b : e.a;
          pushCard({ vig: Art.VIG.war(FACTIONS[e.a].color, FACTIONS[e.b].color), cls: 'warc', title: isP(e.a) ? `${FACTIONS[foe].name}に宣戦した` : `${FACTIONS[e.a].name}が攻めてきた！`, body: isP(e.a) ? '相手との交易路は閉じた。都市を兵で囲み、守りを削りきれば奪える。' : `${e.why ? '（' + e.why + '）' : ''}リーヴェルが落ちるとすべてを失う。兵を集め、城壁を厚くし、同盟国に助けを求めよう。` });
        } else if (once('cardWar1')) {
          pushCard({ vig: Art.VIG.war(FACTIONS[e.a].color, FACTIONS[e.b].color), title: '湾岸に戦が起きた', body: `${FACTIONS[e.a].name}が${FACTIONS[e.b].name}に宣戦した。<br>戦は値を動かす。戦う国は<b>武具と麦</b>を高く買い、道がふさがれば品が届かなくなる。商機でもあり、危うさでもある。` });
        } else toast({ icon: 'swords', text: `${fN(e.a)}が${fN(e.b)}に宣戦した`, cls: 'warn', city: Sim.capitalOf(S, e.b) });
        break;
      }
      case 'peace':
        if (isP(e.a) || isP(e.b)) pushCard({ vig: Art.VIG.peace(FACTIONS[e.a].color, FACTIONS[e.b].color), title: '和睦した', body: `${fN(isP(e.a) ? e.b : e.a)}との戦が終わった。しばらくは互いに攻めない約束。交易をやり直せる。` });
        else toast({ icon: 'scroll', text: `${fN(e.a)}と${fN(e.b)}が和睦した` });
        break;
      case 'ally':
        if (isP(e.a) || isP(e.b)) { const o = isP(e.a) ? e.b : e.a; pushCard({ vig: Art.VIG.ally(FACTIONS.player.color, FACTIONS[o].color), title: `${FACTIONS[o].name}と同盟を結んだ`, body: `勢力圏が ${Sim.sphere(S, 'player').length} になった。同盟国は攻められたら助けあう。同盟国が攻められると、あなたにも参戦の求めが来る。` }); }
        else toast({ icon: 'shield', text: `${fN(e.a)}と${fN(e.b)}が同盟を結んだ` });
        break;
      case 'vassal':
        if (isP(e.lord)) pushCard({ vig: Art.VIG.vassal(FACTIONS.player.color, FACTIONS[e.v].color), title: `${FACTIONS[e.v].name}が臣従した`, body: `勢力圏が ${Sim.sphere(S, 'player').length} になった。臣従した国は毎月、税の一部を納め、あなたの戦にも加わる。` });
        else toast({ icon: 'crown', text: `${fN(e.v)}が${fN(e.lord)}に臣従した`, cls: e.lord === 'march' ? 'warn' : '' });
        break;
      case 'capture':
        if (isP(e.by)) {
          const lg = Object.keys(e.lootGoods || {}).map(g => gN(g) + e.lootGoods[g]).join('・');
          pushCard({ vig: Art.VIG.capture(FACTIONS.player.color, CITIES[e.city].style, S.c[e.city].L), title: `${cN(e.city)}を奪った！`, body: `戦利品：金 ${e.loot}${lg ? '・' + lg : ''}。<br>奪ったばかりの町はしばらく不穏で、税と産出が落ちる。守りの兵を置こう。` });
        } else if (isP(e.from)) {
          pushCard({ vig: Art.VIG.capture(FACTIONS[e.by].color, CITIES[e.city].style, S.c[e.city].L), cls: 'warc', title: `${cN(e.city)}が落ちた`, body: `${FACTIONS[e.by].name}に奪われた。` });
        } else if (once('cardCap1')) {
          pushCard({ vig: Art.VIG.capture(FACTIONS[e.by].color, CITIES[e.city].style, S.c[e.city].L), title: `${cN(e.city)}が陥落した`, body: `${FACTIONS[e.by].name}が${FACTIONS[e.from].name}の${cN(e.city)}を奪った。地図の色が変わる。<br>${e.by === 'march' ? '辺境伯の支配が広がっている（上の帯の赤い印）。7に届けば辺境伯が王を名乗る。' : ''}` });
        } else if (cityKnown(S, e.city)) toast({ icon: 'swords', text: `${cN(e.city)}が${fN(e.by)}に落ちた`, cls: 'warn', city: e.city });
        break;
      case 'intent':
        if (isP(e.target)) {
          pushCard({ vig: Art.VIG.intent(FACTIONS[e.f].color), cls: 'warc', title: `${FACTIONS[e.f].name}が${cN(e.city)}をうかがっている`, body: '地図の赤い矢印が狙いの先。まもなく攻めてくるかもしれない。<br>兵を集める・城壁を厚くする・同盟国をつくる──守りが固いと見れば、相手は兵を引くこともある。' });
        } else {
          const partner = Sim.routesOf(S, 'player').some(r => S.c[r.to].owner === e.target);
          toast({ icon: 'alarm', text: `${fN(e.f)}が${fN(e.target)}（${cN(e.city)}）をうかがっている${partner ? '──取引先だ' : ''}`, cls: 'warn', city: e.city });
        }
        break;
      case 'world':
        toast({ icon: e.g, text: (WORLD[e.k] ? WORLD[e.k](e.city) : ''), city: e.city, dur: 6000 });
        break;
      case 'grow': if (cityKnown(S, e.city)) toast({ icon: 'crown', text: `${cN(e.city)}が${LEVELS[e.L].name}に育った`, city: e.city }); break;
      case 'upgrade':
        pushCard({ vig: Art.VIG.upgrade(FACTIONS.player.color, CITIES[e.city].style, e.L), cls: 'goodc', title: `${cN(e.city)}が${LEVELS[e.L].name}になった！`, body: `${UPGRADE_GAIN[e.L - 1]}。` + (e.L === 2 ? '<br>空いた隊商で、もうひとつ交易路をひらこう。' : e.L === 3 ? '<br>城市の人は毎月<b>織物</b>を使う（足りていれば税が3割ふえる）。' : '') });
        break;
      case 'unlock':
        if (UNLOCK[e.k]) pushCard({ vig: e.k === 'war' ? Art.VIG.war(FACTIONS.player.color, '#8a7f6b') : e.k === 'ally' ? Art.VIG.council(FACTIONS.player.color) : e.k === 'gift' ? Art.VIG.ally(FACTIONS.player.color, '#a3873c') : Art.VIG.upgrade(FACTIONS.player.color, 'human', S.c.rievel.L), cls: 'goodc', title: UNLOCK[e.k].title, body: UNLOCK[e.k].body });
        break;
      case 'req': {
        const q = S.reqs.find(x => x.id === e.id);
        if (!q) break;
        if (q.kind === 'callToArms' || q.kind === 'ultimatum' || q.kind === 'surrender' || q.kind === 'vassalOffer' || (q.kind === 'ally' && once('cardAllyReq'))) {
          const r = REQ[q.kind](q);
          pushCard({ vig: q.kind === 'ultimatum' ? Art.VIG.intent(FACTIONS[q.from].color) : q.kind === 'callToArms' ? Art.VIG.war(FACTIONS[q.from].color, FACTIONS[q.enemy].color) : Art.VIG.ally(FACTIONS.player.color, FACTIONS[q.from].color), cls: r.bad ? 'warc' : '', title: `${FACTIONS[q.from].name}の使者`, body: r.t + (r.gain ? `<div class="rg">${r.gain}</div>` : ''), btns: [{ label: 'あとで決める', act: 'cardOk' }, { label: r.no, act: 'cardNo', x: q.id }, { label: r.yes, act: 'cardYes', x: q.id }] });
        } else toast({ icon: 'scroll', text: `${fN(q.from)}の使者が来た（右の「使者」）` });
        break;
      }
      case 'taskdone': case 'aiddone': toast({ icon: 'heart', text: `${fN(e.from)}に感謝された（友好 +${e.rel}${e.gold ? '・金 +' + e.gold : ''}）`, cls: 'good', city: e.city }); break;
      case 'gift': toast({ icon: 'heart', text: `${fN(e.f)}へ贈り物を届けた（友好 +${e.v}）` }); break;
      case 'hunger':
        toast({ icon: 'alarm', text: '麦が足りない。兵が逃げはじめた', cls: 'warn', city: 'rievel' });
        if (once('cardHunger')) pushCard({ vig: Art.VIG.hunger(), title: '麦が足りない', body: '兵も町の人も麦を食べる。麦が尽きると兵が逃げ、税が減る。<br>麦を売りすぎない・麦畑を建てる・麦を買う、で立て直そう。' });
        break;
      case 'siege':
        if (S.c[e.city].owner === 'player') toast({ icon: 'alarm', text: `${cN(e.city)}が${fN(e.f)}に囲まれた！`, cls: 'warn', city: e.city });
        else if (isP(e.f)) toast({ icon: 'swords', text: `${cN(e.city)}を囲んだ。守りを削りきれば奪える`, city: e.city });
        break;
      case 'wiped': if (isP(e.f)) toast({ icon: 'alarm', text: `${cN(e.city)}の前で軍勢が全滅した`, cls: 'warn', city: e.city }); break;
      case 'retreat': if (isP(e.f)) toast({ icon: 'alarm', text: `${cN(e.city)}の包囲をあきらめ、軍勢が退いた`, cls: 'warn', city: e.city }); break;
      case 'arrive': if (isP(e.f) && e.help) toast({ icon: 'shield', text: `援軍が${cN(e.city)}に着いた`, city: e.city }); break;
      case 'councilReady':
        pushCard({ vig: Art.VIG.council(FACTIONS.player.color), cls: 'goodc', title: '諸侯会議を開けるようになった', body: `勢力圏が${CROWN_NEED}に届いた。リーヴェルの札から<b>諸侯会議を開く</b>と、${Sim.councilCheck(S).months || D.COUNCIL_MONTHS}か月後に会議が開かれ、あなたが盟主に選ばれる。<br>${S.f.march.alive && S.f.march.overlord !== 'player' ? '辺境伯は戴冠を阻もうと兵を集め、会議の前に本隊をリーヴェルへ差し向けてくる。守りを固めてから開こう。' : ''}`, btns: [{ label: 'あとで', act: 'cardOk' }, { label: 'リーヴェルを見る', act: 'cardCity', x: 'rievel' }] });
        break;
      case 'council':
        pushCard({ vig: Art.VIG.council(FACTIONS.player.color), cls: 'goodc', title: '諸侯会議の日が決まった', body: `${Math.ceil((e.due - S.day) / MONTH)}か月後、リーヴェルで諸侯会議が開かれる。その日まで勢力圏を${CROWN_NEED}以上に保ち、リーヴェルを守りぬけ。` });
        break;
      case 'shield':
        if (once('cardShield')) pushCard({ vig: Art.VIG.intent(FACTIONS.march.color), cls: 'warc', title: `${cN(e.city)}が辺境伯を食い止めている`, body: `辺境伯の軍勢が、リーヴェルへの道にある${cN(e.city)}を囲んだ。ここが落ちれば、その兵もリーヴェルへ向かう。<br>${cN(e.city)}の札から<b>援軍を送る</b>か、リーヴェルの守りを固めよう。`, btns: [{ label: 'あとで', act: 'cardOk' }, { label: cN(e.city) + 'を見る', act: 'cardCity', x: e.city }] });
        break;
      case 'strike':
        pushCard({ vig: Art.VIG.war(FACTIONS.march.color, FACTIONS.player.color), cls: 'warc', title: '辺境伯の本隊がリーヴェルへ向かっている', body: `辺境伯が兵<b>${e.n}</b>の本隊を差し向けた${e.hire ? `（リーヴェルの守りを見て、傭兵${e.hire}を雇い足した）` : ''}。道をふさぐ町の脇を抜けて、およそ<b>${e.days}日</b>でリーヴェルに着く。本隊は退かず、最後まで攻める。<br>いまリーヴェルの兵 ${Math.round(S.c.rievel.gar)}・城壁 ${S.c.rievel.walls}。兵を増やし（傭兵は金だけで雇える）、城壁を建て、同盟国の援軍を待とう。会議の日まで持ちこたえれば勝ち。`, btns: [{ label: 'あとで', act: 'cardOk' }, { label: 'リーヴェルを見る', act: 'cardCity', x: 'rievel' }] });
        break;
      case 'repelled':
        pushCard({ vig: Art.VIG.peace(FACTIONS.player.color, FACTIONS.march.color), cls: 'goodc', title: '辺境伯の本隊を退けた！', body: `辺境伯の本隊が${cN(e.city)}の前で${e.how}。会議の日まで、あと${councilLeft(S)}。` });
        break;
      case 'councilFail':
        pushCard({ vig: Art.VIG.council('#8a7f6b'), cls: 'warc', title: '諸侯会議は流れた', body: `会議の日に勢力圏が${CROWN_NEED}に足りなかった。もう一度束ねなおせば、また開ける。` });
        break;
    }
  }

  // ---------------------------------------------------------------- はじめの案内（コーチ）
  const COACH = [
    { at: { city: 'rievel' }, text: 'ここがあなたの港村<b>リーヴェル</b>。麦はとれるが、町を大きくする<b>木材</b>がない。', next: true },
    { at: { city: 'sylvarie' }, text: '森の都<b>シルヴァリエ</b>は木材が余り、<b>麦</b>が足りない（札の赤い丸）。押してみよう。', wait: 'openCity:sylvarie' },
    { at: { el: '[data-a=tradeOpen]' }, text: '「<b>交易路をひらく</b>」を押す。', wait: 'tradeOpen' },
    { at: { el: '[data-a=tradeDo]' }, text: '麦を売り、木材を買って帰る取り決め。値と往復の日数を見て、ひらこう。', wait: 'route', side: 'right' },
    { at: { city: 'rievel' }, text: '隊商が出た。時は自然に流れる（右上で速さを変えられる・<b>Space</b>で止まる）。隊商がシルヴァリエに着くのを待とう。', wait: 'sale', auto: 9000 },
    { at: { city: 'sylvarie' }, text: '麦が売れて<b>金</b>が入った。隊商は木材を買って帰る。<br><small>上の帯の印にマウスを当てると、品の名前や金の内訳が出る。</small>', wait: 'deliver', auto: 7000 },
    { at: { el: '#goals' }, text: '木材が届いた。右の<b>道しるべ</b>が、いま何をすると何が得られるかを示す。まずはリーヴェルを<b>町</b>にしよう。', next: true, side: 'left' }
  ];
  function coachStart(S) { if (S.tut == null) S.tut = 0; renderCoach(); }
  function coachEvent(k, x) {
    const S = S_();
    if (!S || S.tut == null || S.tut >= COACH.length) return;
    const c = COACH[S.tut];
    if (!c.wait) return;
    const [wk, wx] = c.wait.split(':');
    if (wk === k && (!wx || wx === x)) {
      S.tut++;
      if (k === 'route' && U.game.speed === 0) U.game.setSpeed(1);
      renderCoach();
    } else if (S.tut === 2 && k === 'openCity' && x !== 'sylvarie') { /* 別の町を開いた：そのまま */ }
  }
  function coachNext() { const S = S_(); if (S.tut != null && S.tut < COACH.length) { S.tut++; renderCoach(); } }
  function coachSkip() { const S = S_(); S.tut = COACH.length; renderCoach(); if (U.game.speed === 0) U.game.setSpeed(1); }
  function renderCoach() {
    const S = S_();
    const el = $('#coach');
    if (!S || S.tut == null || S.tut >= COACH.length || S.phase !== 'play' || !$('#title').classList.contains('hidden')) { el.classList.add('hidden'); U.coach = null; return; }
    // 交易の小窓を閉じた・別の町を開いた：ひとつ戻す
    const tradeOpen = U.modal && U.modal.kind === 'trade';
    if (S.tut === 3 && !tradeOpen) S.tut = 2;
    if (S.tut === 2 && U.cityId !== 'sylvarie' && !tradeOpen) S.tut = 1;
    if (U.coach && U.coach.i === S.tut && !el.classList.contains('hidden')) { placeCoach(); return; }
    const cc = COACH[S.tut];
    el.innerHTML = `<div class="ctext">${cc.text}</div><div class="cbtn">${cc.next ? '<button class="go" data-a="coachNext">つぎへ</button>' : ''}<button class="skip" data-a="coachSkip">案内を閉じる</button></div><i class="arrow"></i>`;
    el.classList.remove('hidden');
    U.coach = { c: cc, i: S.tut, t0: performance.now() };
    if (cc.auto) { const i = S.tut; setTimeout(() => { if (S_() === S && S.tut === i) { S.tut++; renderCoach(); } }, cc.auto + 6000); }
    placeCoach();
  }
  function placeCoach() {
    const el = $('#coach');
    if (!U.coach || el.classList.contains('hidden')) return;
    // 出来事の札が出ているあいだは隠す（重ならないように）
    if (U.card) { el.style.visibility = 'hidden'; return; }
    const at = U.coach.c.at;
    let x, y, side = U.coach.c.side || 'below';
    if (at.city) {
      const C = CITIES[at.city];
      [x, y] = Map.worldToScreen(C.x, C.y + 40);
      const host = Map.M.host.getBoundingClientRect();
      x += host.left; y += host.top;
    } else {
      const t = document.querySelector(at.el);
      if (!t || !t.offsetParent) { el.style.visibility = 'hidden'; return; }
      const r = t.getBoundingClientRect();
      if (side === 'left') { x = r.left - 10; y = r.top + 30; }
      else if (side === 'right') { const box = t.closest('#modal > div, .ebox') || t; const br = box.getBoundingClientRect(); x = br.right + 10; y = r.top + r.height / 2; }
      else { x = r.left + r.width / 2; y = r.bottom + 6; }
    }
    el.style.visibility = 'visible';
    const w = el.offsetWidth, h = el.offsetHeight;
    let left, top;
    if (side === 'left') { left = x - w - 14; top = y - 20; el.className = 'coach left'; }
    else if (side === 'right' && x + w + 14 < innerWidth) { left = x + 14; top = y - 24; el.className = 'coach right'; }
    else if (side === 'right') { left = x - w / 2; top = y + 30; el.className = 'coach below'; }
    else {
      left = x - w / 2; top = y + 14; el.className = 'coach below';
      if (top + h > innerHeight - 8) { top = y - h - 70; el.className = 'coach above'; }
    }
    left = Math.max(8, Math.min(innerWidth - w - 8, left));
    top = Math.max(60, Math.min(innerHeight - h - 8, top));
    el.style.left = left + 'px'; el.style.top = top + 'px';
    el.querySelector('.arrow').style.left = Math.max(14, Math.min(w - 14, x - left)) + 'px';
  }

  // ---------------------------------------------------------------- ツールチップ（地図の上）
  function showTip(html, x, y) {
    const el = $('#tip');
    el.innerHTML = html;
    el.classList.remove('hidden');
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.min(innerWidth - w - 6, x + 16) + 'px';
    el.style.top = Math.min(innerHeight - h - 6, y + 14) + 'px';
  }
  function hideTip() { $('#tip').classList.add('hidden'); U.tipCity = null; }
  // 町の吹き出し（町が育ったときなどは、マウスが止まっていても中身を新しくする）
  function showCityTip(cid, x, y) {
    const tip = cityTip(cid);
    if (!tip) { hideTip(); return; }
    showTip(tip, x, y);
    U.tipCity = cid; U.tipX = x; U.tipY = y;
  }
  function cityTip(cid) {
    const S = S_();
    if (U.tgt) return targetTip(cid);
    const c = S.c[cid], f = c.owner;
    if (!cityKnown(S, cid)) return `<b>？？？</b>（${FACTIONS[f].name}）<br><small>まだよく知らない町</small>`;
    let h = `<b>${cN(cid)}</b>　${LEVELS[c.L].name}<br>${dot(f)}${FACTIONS[f].name}`;
    if (f !== 'player') {
      const st = Sim.stage(S, 'player', f);
      h += `・${st.label}`;
      const nd = Sim.needs(S, f);
      const ws = GOOD_IDS.filter(g => Sim.want(S, f, g, nd) >= 2);
      if (ws.length) h += `<br>ほしい：${ws.map(g => ico(g, 14) + gN(g)).join(' ')}`;
    }
    const as = S.armies.filter(a => a.at === cid && a.mode === 'siege');
    if (as.length) h += `<br><b class="ng">${fN(as[0].owner)}に包囲されている</b>`;
    return h;
  }

  // ---------------------------------------------------------------- 題名・結末
  function renderTitle(hasSave, hasYear) {
    const el = $('#title');
    document.body.classList.add('intitle');
    $('#coach').classList.add('hidden');
    el.innerHTML = `<div class="tbox"><div class="tl1">REALMFORGE IV</div><div class="tl2">REALMS</div><div class="tl3">隊商と使者と軍勢の、湾岸の記</div>
      <p>翠湾のほとり、小さな港村リーヴェルの領主となったあなた。<br>隊商を走らせ、使者を送り、ときに兵を挙げて、<br>湾岸の諸侯をひとつに束ねる<b>盟主</b>をめざそう。</p>
      <div class="tbtns">${hasSave ? '<button class="go big" data-a="continue">つづきから</button>' : ''}<button class="${hasSave ? '' : 'go '}big" data-a="newGame">はじめから</button>${hasYear ? '<button data-a="retryYear">1年前から</button>' : ''}<button data-a="help">遊びかた</button></div>
      <div class="tnote">はじめての一回は15〜30分ほど（目安）。進みは自動で保存される。　音：M／止める：Space</div></div>`;
    el.classList.remove('hidden');
  }
  function hideTitle() { $('#title').classList.add('hidden'); document.body.classList.remove('intitle'); }
  function renderEnding(S) {
    const el = $('#ending');
    const won = S.phase === 'won';
    const st = S.stats;
    const vig = won ? Art.VIG.council(FACTIONS.player.color) : (S.result.kind === 'rievel' ? Art.VIG.capture(FACTIONS.march.color, 'human', S.c.rievel.L) : Art.VIG.intent(FACTIONS.march.color));
    const title = won ? '湾岸諸侯の盟主' : S.result.kind === 'rievel' ? 'リーヴェル陥落' : '辺境伯、王を名乗る';
    const cw = S.council || {};
    const fought = won && cw.marchWar ? (cw.repelled === 'rievel' ? 'リーヴェルの城壁の前で、辺境伯の本隊を退けた。' : cw.repelled ? '辺境伯の本隊は' + cN(cw.repelled) + 'の前で敗れ、リーヴェルには届かなかった。' : cw.rievel ? 'リーヴェルは辺境伯の包囲に耐えぬいた。' : cw.shields && cw.shields.length ? '辺境伯の軍勢は' + cw.shields.map(cN).join('・') + 'で食い止められ、リーヴェルには届かなかった。' : '') : '';
    const sub = won ? `諸侯会議はあなたを盟主に選んだ。小さな港村から${dateStr(S.day).replace(' ', '・')}。${fought}` : S.result.kind === 'rievel' ? 'あなたの港は敵の手に落ちた。' : `辺境伯の支配が${MARCH_CROWN}都市に届き、湾岸は鉄の王のものになった。`;
    const chron = (S.chron || []).slice(-12).map(n => `<li><small>${dateStr(n.d)}</small>${esc(n.t)}</li>`).join('');
    const stats = [['交易の往復', st.trips + '回'], ['交易で得た金', Math.round(st.tradeGold)], ['大商い', st.bigDeals + '回'], ['リーヴェル', LEVELS[S.c.rievel.L].name], ['勢力圏', Sim.sphere(S, 'player').length], ['結んだ同盟（のべ）', st.alliances], ['臣従させた国（のべ）', st.vassals], ['奪った都市', st.captures], ['いちばん多かった兵', Math.round(st.maxTroops) + '隊'], ['果たした頼み', st.reqDone]];
    el.innerHTML = `<div class="ebox ${won ? 'won' : 'lost'}">${vig}<div class="et">${title}</div><div class="es">${sub}</div>
      <div class="ecols"><div class="estats">${stats.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div><ol class="chron">${chron}</ol></div>
      <div class="mb">${won ? '<button data-a="keepPlaying">このまま治めつづける</button>' : (U.game.hasYear() ? '<button class="go" data-a="retryYear">1年前からやり直す</button>' : '')}<button data-a="toTitle">タイトルへ</button><button class="${won ? 'go ' : ''}big" data-a="newGame">はじめから</button></div></div>`;
    el.classList.remove('hidden');
  }
  function hideEnding() { $('#ending').classList.add('hidden'); }

  // ---------------------------------------------------------------- 押されたとき
  const ACT = {
    speed: x => U.game.setSpeed(+x),
    snd: () => { Audio.toggleMute(); if (U.modal && U.modal.kind === 'menu') renderModal(); },
    music: () => { Audio.setMusic(!Audio.A.music); renderModal(); },
    help: () => showModal('help'),
    menu: () => showModal('menu'),
    saveTitle: () => { closeModal(); U.game.toTitle(); },
    moreGoals: () => { U.showAllGoals = !U.showAllGoals; U.last.goals = ''; renderSide(); },
    goal: x => { if (x) { U.game.focus(x); openCity(x); } },
    newsGo: x => { if (x) { U.game.focus(x); openCity(x); } },
    reqYes: x => answer(+x, true),
    reqNo: x => answer(+x, false),
    closePanel: () => closePanel(),
    upgrade: x => { const r = Sim.upgradeCity(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); renderPanel(true); },
    build: x => { const [c, b] = x.split('|'); const r = Sim.build(S_(), c, b); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); renderPanel(true); },
    recruit: x => { const [c, n] = x.split('|'); const r = Sim.playerRecruit(S_(), c, +n); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    merc: x => { const [c, n] = x.split('|'); const r = Sim.playerRecruit(S_(), c, +n, true); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    marchPick: x => { const n = U.marchN[x] || 1; startTarget({ from: x, n }); },
    tradeOpen: x => openTrade(x),
    tradeEdit: x => openTrade(null, x),
    tSell: x => { U.trade.sell = x || null; renderModal(); },
    tBuy: x => { U.trade.buy = x || null; renderModal(); },
    tHome: x => { U.trade.home = x; renderModal(); },
    tradeDo: () => {
      const S = S_(), t = U.trade;
      let r;
      if (t.routeId) { Sim.setRouteGoods(S, t.routeId, t.sell, t.buy); r = { ok: true }; toast({ icon: 'caravan', text: '取り決めを変えた。次の旅から変わる' }); }
      else r = Sim.playerOpenRoute(S, t.to, t.sell, t.buy, t.home);
      if (!r.ok) { toast({ icon: 'alarm', text: r.why, cls: 'warn' }); return; }
      closeModal(); renderPanel(true);
      U.game.flushEvents();
    },
    routeClose: x => { Sim.closeRoute(S_(), +x); closeModal(); renderPanel(true); toast({ icon: 'caravan', text: '交易路を閉じた。隊商がひとつ空いた' }); },
    gift: x => { const [f, g] = x.split('|'); const r = Sim.gift(S_(), f, +g); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    ally: x => { const r = Sim.proposeAlliance(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    vassal: x => { const r = Sim.demandVassal(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    war: x => {
      const S = S_(), wc = Sim.warCheck(S, x);
      showModal('confirm', { title: `${FACTIONS[x].name}に宣戦する？`, body: `・${fN(x)}との交易路は閉じる。<br>${wc.join && wc.join.length ? '・' + wc.join.map(f => FACTIONS[f].name).join('、') + 'も敵になる。<br>' : ''}・戦を好まない国の評判が少し下がる。<br>・相手の都市を兵で囲み、守りを削りきれば奪える。`, act: 'warYes', x, yes: '宣戦する', cls: 'warb' });
    },
    warYes: x => { closeModal(); const r = Sim.playerDeclareWar(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    peace: x => { const r = Sim.proposePeace(S_(), x); if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' }); U.game.flushEvents(); renderPanel(true); },
    attackHere: x => showModal('source', x),
    srcGo: x => {
      const [h, c] = x.split('|');
      const n = U.marchN[h] || 1;
      const r = Sim.playerMarch(S_(), h, n, c);
      closeModal();
      if (!r.ok) toast({ icon: 'alarm', text: r.why, cls: 'warn' });
      else toast({ icon: 'troops', text: `${cN(h)}から${n}隊が${cN(c)}へ向かう` });
      U.game.flushEvents(); renderPanel(true);
    },
    armySel: x => openArmy(+x),
    armyHome: x => { Sim.playerRetreat(S_(), +x); closePanel(); },
    armyRedirect: x => { const S = S_(); const a = S.armies.find(z => z.id === +x); if (!a) return; const here = a.at || a.path[Math.min(a.ei + 1, a.path.length - 1)]; startTarget({ from: here, n: Math.round(a.troops), army: a.id }); },
    tgtCancel: () => endTarget(),
    convene: () => {
      const S = S_(), cc = Sim.councilCheck(S);
      if (!cc.ok) { toast({ icon: 'alarm', text: cc.why, cls: 'warn' }); return; }
      showModal('confirm', { title: '諸侯会議を開く？', body: `${cc.months}か月後、リーヴェルで諸侯会議が開かれ、あなたが盟主に選ばれる。その日まで勢力圏${CROWN_NEED}以上とリーヴェルを保つこと。${cc.marchThreat ? '<br><b>辺境伯は戴冠を阻もうと、リーヴェルへ攻めてくる。</b>いまリーヴェルの兵 ' + Math.round(S.c.rievel.gar) + '・城壁 ' + S.c.rievel.walls + '（目安は兵20・城壁2）。' : ''}`, act: 'conveneYes', yes: '会議を開く' });
    },
    conveneYes: () => { closeModal(); Sim.convene(S_()); U.game.flushEvents(); renderPanel(true); },
    cardOk: () => nextCard(),
    cardYes: x => { const r = answer(+x, true); if (r !== false) nextCard(); },
    cardNo: x => { answer(+x, false); nextCard(); },
    cardCity: x => { nextCard(); U.game.focus(x); openCity(x); },
    modalClose: () => { closeModal(); renderCoach(); },
    coachNext: () => coachNext(),
    coachSkip: () => coachSkip(),
    newGame: () => U.game.newGame(),
    continue: () => U.game.continueGame(),
    retryYear: () => U.game.retryYear(),
    toTitle: () => U.game.toTitle(),
    keepPlaying: () => { Sim.continueAfterEnd(S_()); hideEnding(); U.game.setSpeed(1); }
  };
  function answer(id, yes) {
    const S = S_();
    const r = Sim.answerReq(S, id, yes);
    if (!r.ok) { toast({ icon: 'alarm', text: r.why, cls: 'warn' }); return false; }
    U.game.flushEvents();
    U.last.reqs = '';
    renderSide();
    renderPanel(true);
    return true;
  }
  function bind() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (!b || b.disabled) return;
      const a = b.dataset.a;
      if (!ACT[a]) return;
      Audio.init();
      if (a !== 'speed') Audio.play('click');
      ACT[a](b.dataset.x, b);
      // 押したあとは、指していても描きなおす
      renderSide(true);
      if (U.cityId || U.armyId) renderPanel(true);
    });
    // 指しているあいだは並びを止める（押し間違いを防ぐ）
    const hov = (sel, k, mk, re) => { const el = $(sel);
      el.addEventListener('pointerenter', () => { U[k] = true; U[mk] = performance.now(); });
      el.addEventListener('pointermove', () => { U[mk] = performance.now(); });
      el.addEventListener('pointerleave', () => { U[k] = false; re(); }); };
    hov('#side', 'hoverSide', 'moveSide', () => { if (U.sideStale) renderSide(); });
    hov('#panel', 'hoverPanel', 'movePanel', () => { if (U.panelStale) renderPanel(); });
    // data-tip の吹き出し（上の帯など）
    document.addEventListener('pointermove', e => {
      const t = e.target.closest && e.target.closest('[data-tip]');
      if (t) { showTip(t.dataset.tip, e.clientX, e.clientY); U.tipEl = t; }
      else if (U.tipEl) { U.tipEl = null; hideTip(); }
    });
    document.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'mN') { U.marchN[t.dataset.city] = +t.value; $('#mNv').textContent = t.value + '隊'; }
      else if (t.dataset.src) {
        U.marchN[t.dataset.src] = +t.value;
        const row = t.closest('.srow');
        row.querySelector('.sv').textContent = t.value + '隊';
        const cid = U.modal && U.modal.data;
        const S = S_();
        if (cid && Sim.isWar(S, 'player', S.c[cid].owner)) {
          const f = Sim.siegeForecast(S, 'player', +t.value, Sim.quality(S, 'player', t.dataset.src), cid);
          row.querySelector('.fc').innerHTML = f.win ? `<b class="ok">落とせそう</b>（約${f.days}日）` : '<b class="ng">苦しい</b>';
        }
      } else if (t.id === 'vol') Audio.setVol(t.value / 100);
    });
    document.addEventListener('change', e => { if (e.target.id === 'mN') renderPanel(true); });
  }
  // 時が止まるべきか（小窓・札・題名・結末）
  function blocking() { return !!(U.modal || U.card || !$('#title').classList.contains('hidden') || !$('#ending').classList.contains('hidden')); }
  function refresh() {
    renderTop(); renderSide(); renderPanel();
    if (U.tipCity && !$('#tip').classList.contains('hidden')) { const t = cityTip(U.tipCity); if (t && t !== U.lastTip) { U.lastTip = t; showTip(t, U.tipX, U.tipY); } }
  }
  function reset() {
    U.cityId = null; U.armyId = null; U.tgt = null; U.modal = null; U.card = null; U.cards = []; U.last = {}; U.trade = null;
    renderModal(); renderCard(); endTarget(); renderPanel(); $('#toasts').innerHTML = '';
  }

  RF4.UI = {
    U, init(game) { U.game = game; bind(); }, refresh, renderTop, renderSide, renderPanel, onEvent, openCity, openArmy, closePanel,
    toast, pushCard, nextCard, blocking, showModal, closeModal, renderModal, ACT, pickTarget, endTarget, cityTip, showTip, showCityTip, hideTip,
    coachStart, renderCoach, placeCoach, coachEvent, renderTitle, hideTitle, renderEnding, hideEnding, reset, dateStr
  };
})(typeof window !== 'undefined' ? window : globalThis);
