// REALMFORGE IV — REALMS ／ 道しるべ（いま何をすると、何が得られるか）
// 画面の右上に出す。自動プレイ（tools/bot.js の guide 方針）もこれだけを見て動く。
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data;
  const Sim = RF4.Sim;
  const { GOODS, FACTIONS, CITIES, CITY_IDS, LEVELS, UPGRADE, MONTH, CROWN_NEED, MARCH_CROWN } = D;

  function lacks(S, cost) {
    const P = S.f.player;
    const out = [];
    for (const k in cost) {
      const have = k === 'gold' ? P.gold : P.stock[k];
      if (have < cost[k]) out.push({ k, have: Math.floor(have), need: cost[k], name: k === 'gold' ? '金' : GOODS[k].name });
    }
    return out;
  }
  // 品を売ってくれる相手（余っていて、道があり、取り引きできる）
  function sellerOf(S, g) {
    let best = null;
    CITY_IDS.forEach(c => {
      const o = S.c[c].owner;
      if (o === 'player' || !Sim.tradeOk(S, 'player', o).ok) return;
      if (!S.known[c]) return;
      const av = Sim.avail(S, o, g);
      if (av < 8) return;
      const home = Sim.bestHome(S, 'player', c);
      if (!home) return;
      const p = Sim.price(S, o, g);
      const sc = av / p / (1 + Sim.pathDays(Sim.findPath(S, home, c, 'player', 'caravan'), 'caravan') / 20);
      if (!best || sc > best.sc) best = { c, o, sc, price: p };
    });
    return best;
  }
  // 自分の品を高く買ってくれる相手
  function buyerOf(S, g) {
    let best = null;
    CITY_IDS.forEach(c => {
      const o = S.c[c].owner;
      if (o === 'player' || !Sim.tradeOk(S, 'player', o).ok || !S.known[c]) return;
      if (!Sim.bestHome(S, 'player', c)) return;
      const m = Sim.priceMult(S, o, g);
      if (!best || m > best.m) best = { c, o, m };
    });
    return best;
  }
  function routeGoods(S, f) {
    const gs = new Set();
    Sim.routesOf(S, 'player').forEach(r => { if (S.c[r.to].owner === f && r.buy) gs.add(r.buy); });
    return [...gs];
  }
  const nm = g => GOODS[g].name;

  function list(S) {
    const out = [];
    const P = S.f.player;
    const rv = S.c.rievel;
    const routes = Sim.routesOf(S, 'player');
    const capN = Sim.caravanCap(S, 'player');
    const sph = Sim.sphere(S, 'player').length;
    const mi = S.f.march.ai.intent;
    const nd = Sim.needs(S, 'player');

    // ---- 危機・世界の動き ----
    // 会議を阻む辺境伯の本隊
    const strike = S.council && !S.council.done && S.council.strikeId && S.armies.find(a => a.id === S.council.strikeId);
    if (strike && (strike.target === 'rievel' || strike.at === 'rievel')) {
      const fc = Sim.siegeForecast(S, 'march', strike.troops, strike.q, 'rievel');
      const look = fc.win ? 'このままでは落ちる見込み。' : fc.ratio > 0.8 ? 'ぎりぎり持ちこたえる見込み。兵を足すと安心。' : 'いまの守りなら持ちこたえる見込み。';
      const eta = Sim.armyEta(S, strike);
      out.push({ id: 'strike', pri: 99, bad: true, title: strike.mode === 'siege' ? '辺境伯の本隊がリーヴェルを囲んでいる！' : '辺境伯の本隊がリーヴェルへ・あと' + eta + '日',
        why: '本隊の兵 ' + Math.round(strike.troops) + '隊／リーヴェルの守り：兵 ' + Math.round(S.c.rievel.gar) + '・城壁 ' + S.c.rievel.walls + '。' + look,
        how: '傭兵を雇う・城壁を建てる・同盟国の援軍を待つ。会議の日まで持ちこたえれば勝ち。', city: 'rievel' });
    }
    if (S.council && !S.council.done && S.phase === 'play') {
      const dl = Math.max(0, S.council.due - S.day);
      const left = dl > MONTH ? Math.ceil(dl / MONTH) + 'か月' : dl + '日';
      out.push({ id: 'council', pri: 100, title: '諸侯会議まで、あと' + left, why: '勢力圏を' + CROWN_NEED + '以上に保ち、リーヴェルを守りぬけば、あなたが盟主に選ばれる。',
        how: Sim.isWar(S, 'player', 'march') ? '辺境伯が戴冠を阻もうと攻めてくる。同盟国と力を合わせ、都市を守ろう。' : '勢力圏を減らさないように。', city: 'rievel', prog: [sph, CROWN_NEED] });
    }
    // 会議のあいだ、辺境伯が味方の町を囲んでいる（そこが盾になっている）
    if (S.council && !S.council.done) {
      S.armies.filter(a => a.owner === 'march' && a.mode === 'siege' && a.at !== 'rievel').forEach(a => {
        const o = S.c[a.at].owner;
        if (o !== 'player' && !Sim.friendly(S, 'player', o)) return;
        let dn = S.c[a.at].gar;
        S.armies.forEach(x => { if (x.at === a.at && x.mode === 'station' && Sim.friendly(S, x.owner, o)) dn += x.troops; });
        out.push({ id: 'shield', pri: 96, bad: true, title: CITIES[a.at].name + 'が辺境伯を食い止めている', why: 'ここが落ちれば、辺境伯の軍勢はリーヴェルへ進む。囲む兵 ' + Math.round(a.troops) + '隊・守り ' + Math.round(dn) + '隊（援軍をふくむ）。',
          how: CITIES[a.at].name + 'の札から「援軍を送る」・リーヴェルの兵を増やしておく。', city: a.at });
      });
    }
    if (!S.council && S.councilReady) {
      const cc = Sim.councilCheck(S);
      out.push({ id: 'convene', pri: 98, title: '諸侯会議を開ける！', why: '開けば' + cc.months + 'か月後、あなたが湾岸の盟主に選ばれる。' + (cc.marchThreat ? 'ただし辺境伯は戴冠を阻もうと兵を集め、会議の前に本隊をリーヴェルへ差し向けてくる。' : ''),
        how: cc.marchThreat ? '目安はリーヴェルに兵20・城壁2。守りを固めてから、リーヴェルの札の「諸侯会議を開く」を押そう（いま兵' + Math.round(S.c.rievel.gar) + '・城壁' + S.c.rievel.walls + '）。' : 'リーヴェルの札の「諸侯会議を開く」を押そう。', city: 'rievel', ready: true });
    }
    if (Sim.isWar(S, 'player', 'march') || (mi && mi.target === 'player')) {
      const sieged = Sim.citiesOf(S, 'player').find(c => Sim.sieged(S, c));
      out.push({ id: 'threat', pri: 95, title: sieged ? CITIES[sieged].name + 'が囲まれている！' : (Sim.isWar(S, 'player', 'march') ? '辺境伯と戦争中' : '辺境伯がこちらを狙っている'),
        why: 'リーヴェルが落ちると、すべてを失う。',
        how: '兵を集める（武具と金）・城壁を建てる・同盟国に助けてもらう' + (S.reqs.some(q => q.kind === 'ultimatum') ? '・使者に金を払って和を買う' : '') + '。',
        city: sieged || (mi && mi.city) || 'rievel' });
    }
    if (P.hungry || P.stock.grain < nd.grain) {
      out.push({ id: 'hunger', pri: 90, title: '麦が足りない', why: '麦がないと兵が逃げ、税が減る。', how: '麦畑を建てる・麦を売る交易を減らす・麦を買う。', city: 'rievel' });
    }
    // 取引先が攻められている
    const partners = [...new Set(routes.map(r => S.c[r.to].owner))];
    partners.forEach(p => {
      if (p === 'march') return;
      const atk = Sim.isWar(S, p, 'march') || (mi && mi.target === p);
      if (!atk) return;
      const city = Sim.citiesOf(S, p).find(c => Sim.sieged(S, c)) || (mi && mi.target === p ? mi.city : Sim.capitalOf(S, p));
      const gs = routeGoods(S, p);
      out.push({ id: 'supplier:' + p, pri: 85, title: '取引先の' + FACTIONS[p].short + 'が' + (Sim.isWar(S, p, 'march') ? '辺境伯に攻められている' : '辺境伯に狙われている'),
        why: (gs.length ? '落ちれば' + gs.map(nm).join('・') + 'が届かなくなる。' : '落ちれば取引先がひとつ減る。') + (Sim.isAlly(S, 'player', p) ? '同盟国だ。' : ''),
        how: '同盟して守る・援軍を送る・ほかの取引先を探す・自ら産地を取る、など。', city });
    });
    if (S.f.march.alive) {
      const ms = Sim.sphere(S, 'march').length;
      if (ms >= MARCH_CROWN - 2) out.push({ id: 'march7', pri: 70, title: '辺境伯の支配が' + ms + '／' + MARCH_CROWN, why: MARCH_CROWN + 'に届くと、辺境伯が王を名乗る（あなたの負け）。', how: '攻められている国を助ける・辺境伯の都市を奪う。', city: Sim.capitalOf(S, 'march'), prog: [ms, MARCH_CROWN], bad: true });
    }
    if (S.reqs.length) {
      out.push({ id: 'reqs', pri: 60, title: '使者が返事を待っている（' + S.reqs.length + '）', why: '頼みを聞くと友好が上がる。断ってもよい。', how: '右の「使者」の札で答えよう。', city: null });
    }

    // ---- 序盤の道しるべ ----
    if (!routes.length && S.stats.trips === 0) {
      out.push({ id: 'first', pri: 80, title: 'シルヴァリエと交易しよう', why: 'エルフの森の都は麦が足りず、木材が余っている。麦を売れば金が入り、木材が届く。',
        how: '地図のシルヴァリエを押し、「交易路をひらく」を押す。', city: 'sylvarie' });
    } else if (rv.L === 1) {
      const ls = lacks(S, UPGRADE[1]);
      out.push({ id: 'up1', pri: 75, title: 'リーヴェルを町にしよう', why: '町になると隊商が2つに、建物の区画が3つに、税が倍になる。',
        how: ls.length ? 'あと ' + ls.map(x => x.name + (x.need - x.have)).join('・') + '。隊商が戻るのを待とう。' : 'リーヴェルを押して「町にする」。', city: 'rievel', prog: [Math.floor(P.stock.timber), UPGRADE[1].timber], progName: '木材', ready: !ls.length });
    }
    if (rv.L >= 2 && routes.length < capN) {
      const sell = ['grain', 'arms', 'cloth', 'iron', 'timber', 'wool'].filter(g => Sim.avail(S, 'player', g) >= 10).map(g => ({ g, b: buyerOf(S, g) })).filter(x => x.b && x.b.m >= 1.2).sort((a, b) => b.b.m - a.b.m)[0];
      out.push({ id: 'idle', pri: 65, title: '隊商が' + (capN - routes.length) + 'つ空いている', why: '空いた隊商は何も運ばない。もうひとつ交易路をひらこう。',
        how: sell ? CITIES[sell.b.c].name + 'は' + nm(sell.g) + 'を高く買う（×' + sell.b.m.toFixed(1) + '）。' : '地図の町の「ほしい」品を見て選ぼう。', city: sell ? sell.b.c : null });
    }
    if (rv.L >= 2 && Sim.slotsUsed(S, 'rievel') === 0) {
      out.push({ id: 'build1', pri: 62, title: '建物を建てよう', why: '市場は隊商を1つふやす。麦畑は麦を月8ふやす。',
        how: 'リーヴェルを押して「建てる」から選ぶ。', city: 'rievel' });
    }
    // 鉄
    const ironIn = routes.some(r => r.buy === 'iron') || P.stock.iron >= 20;
    if (!ironIn && (rv.L === 2 || (rv.L >= 3 && rv.b.smithy && P.stock.iron < 10))) {
      const s = sellerOf(S, 'iron');
      out.push({ id: 'iron', pri: 55, title: '鉄を手に入れよう', why: rv.L === 2 ? '城市への格上げ（鉄20）と、鍛冶場で武具をつくるのに要る。武具がないと兵を集められない。' : '鍛冶場で武具をつくるのに要る。武具がないと兵を集められない（傭兵なら金だけで雇える）。',
        how: s ? CITIES[s.c].name + 'が鉄を売っている。交易路で鉄を買おう。' : '鉄を売る町が見つからない。', city: s ? s.c : null });
    }
    // 格上げ 2→3→4→5
    if (rv.L >= 2 && UPGRADE[rv.L]) {
      const ls = lacks(S, UPGRADE[rv.L]);
      const next = LEVELS[rv.L + 1].name;
      out.push({ id: 'up' + rv.L, pri: ls.length ? 35 : 72, title: 'リーヴェルを' + next + 'にしよう', why: D.UPGRADE_GAIN[rv.L] + '。',
        how: ls.length ? 'あと ' + ls.map(x => x.name + (x.need - x.have)).join('・') + '。' + (ls.find(x => x.k !== 'gold') ? (() => { const g = ls.find(x => x.k !== 'gold').k; const s = sellerOf(S, g); return s ? nm(g) + 'は' + CITIES[s.c].name + 'で買える。' : ''; })() : '') : 'リーヴェルを押して格上げ。', city: 'rievel', ready: !ls.length });
    }
    // 兵
    const danger = Sim.isWar(S, 'player', 'march') || (mi && mi.target === 'player') || (S.council && !S.council.done) || S.councilReady;
    if (S.unlock.war && Sim.troopsOf(S, 'player') < (danger ? 20 : 8) && rv.L >= 2) {
      out.push({ id: 'troops', pri: danger ? 88 : 45, title: '兵を集めよう（いま' + Math.round(Sim.troopsOf(S, 'player')) + '隊）', why: danger ? 'リーヴェルが攻められれば、守りの兵だけが頼り。' : '北で戦が始まっている。兵は守りになり、のちに勢力を広げる力になる。',
        how: '都市を押して「兵を集める」（金15＋武具5）。武具がなければ「傭兵」（金40）。', city: 'rievel' });
    }
    // 武具
    const armsIn = routes.some(r => r.buy === 'arms') || Sim.citiesOf(S, 'player').some(c => S.c[c].b.smithy);
    if (S.unlock.war && P.stock.arms < 25 && !armsIn && rv.L >= 2) {
      const s = sellerOf(S, 'arms');
      out.push({ id: 'arms', pri: danger ? 80 : 42, title: '武具を手に入れよう', why: '兵を集めるには1隊に武具5が要る（傭兵なら金40）。',
        how: (s ? CITIES[s.c].name + 'が武具を売っている。交易路で武具を買おう。' : '武具を売る町がない（戦で品薄）。') + (rv.L >= 2 ? '鍛冶場を建てれば、鉄から武具をつくれる。' : ''), city: s ? s.c : 'rievel' });
    }
    // 勢力圏
    if (S.unlock.crown && !S.council) {
      out.push({ id: 'crown', pri: 40, title: '盟主をめざす：勢力圏 ' + sph + '／' + CROWN_NEED, why: '自領・臣従・同盟の都市があわせて' + CROWN_NEED + 'になると、諸侯会議が開かれ、あなたが盟主に選ばれる。',
        how: nextSphere(S), city: null, prog: [sph, CROWN_NEED] });
    }
    // 商機（相場の読み）
    if (rv.L >= 2) {
      let best = null;
      ['grain', 'arms', 'cloth', 'timber', 'iron', 'wool', 'crystal'].forEach(g => {
        if (Sim.avail(S, 'player', g) < 10) return;
        const b = buyerOf(S, g);
        if (!b || b.m < 2.2) return;
        if (routes.some(r => r.to === b.c && r.sell === g)) return;
        if (!best || b.m > best.m) best = { ...b, g };
      });
      if (best) out.push({ id: 'opp', pri: 38, title: CITIES[best.c].name + 'で' + nm(best.g) + 'が高い（×' + best.m.toFixed(1) + '）', why: '戦や凶作で足りなくなると、値が跳ね上がる。いま売れば大きな商いになる。', how: '交易路をひらくか、いまの路の行き先・品を付け替えよう。', city: best.c });
    }
    out.sort((a, b) => b.pri - a.pri);
    return out;
  }
  // 勢力圏を増やす次の一手
  function nextSphere(S) {
    const tips = [];
    // 同盟の候補
    let ally = null;
    D.FACTION_IDS.forEach(f => {
      if (f === 'player' || f === 'march' || !S.f[f].alive || Sim.isAlly(S, 'player', f) || S.f[f].overlord) return;
      const c = Sim.allianceCheck(S, f);
      const n = Sim.citiesOf(S, f).length;
      const gap = c.ok ? 0 : (c.need ? c.need - Sim.rel(S, 'player', f) : 99);
      if (gap > 60) return;
      if (!ally || gap / n < ally.gap / ally.n) ally = { f, gap, n, ok: c.ok };
    });
    if (ally) {
      const capd = Sim.rel(S, 'player', ally.f) >= D.GIFT_CAP - 0.5;
      const traded = Sim.routesOf(S, 'player').some(r => S.c[r.to].owner === ally.f);
      tips.push(ally.ok ? FACTIONS[ally.f].short + 'と今すぐ同盟できる（+' + ally.n + '）' : FACTIONS[ally.f].short + 'との友好をあと' + Math.ceil(ally.gap) + '上げれば同盟（+' + ally.n + '）' +
        (capd ? '。贈り物は友好' + D.GIFT_CAP + 'まで。ここからは' + (traded ? 'ほしい品を運ぶ・' : FACTIONS[ally.f].short + 'へ交易路をひらく・') + '使者の頼みを聞く' : ''));
    }
    // 臣従の候補
    D.FACTION_IDS.forEach(f => {
      if (!FACTIONS[f].minor || !S.f[f].alive || S.f[f].overlord || Sim.isAlly(S, 'player', f)) return;
      const c = Sim.vassalCheck(S, f);
      if (c.ok) tips.push(FACTIONS[f].short + 'に臣従を求められる（+1）');
    });
    if (!tips.length) tips.push('交易で友好を育てて同盟する・小さな町を臣従させる・攻めて取る');
    return tips.slice(0, 2).join('。') + '。';
  }

  RF4.Goals = { list, sellerOf, buyerOf, lacks, nextSphere };
})(typeof window !== 'undefined' ? window : globalThis);
