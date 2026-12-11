// 天下大洋 1565 ― 史実の出来事（年・季節と条件で一度だけ起きる）
// 条件が崩れていれば起きない（歴史は途中から自由に変わる）。
(function (G) {
  const TT = G.TT || (G.TT = {});
  const EV = TT.EV = {};
  // y=年, s=季節(0春〜3冬)
  EV.LIST = [
    {
      id: 'eiroku', y: 1565, s: 1, n: '永禄の変',
      d: '三好の軍勢が京の御所を襲い、将軍足利義輝が討たれた。弟の義昭が将軍家を継ぐ。',
      cond: (S, W) => S.factions.ashikaga.alive && S.factions.miyoshi.alive && W.cityOf(S, 'kyo').owner === 'ashikaga' && S.people.yoshiteru.alive && S.player !== 'ashikaga',
      run: (S, W, rep) => { TT.T.kill(S, S.people.yoshiteru, rep, '討死'); },
      who: 'yoshiteru',
    },
    {
      id: 'malta', y: 1565, s: 1, n: 'マルタ大包囲戦',
      d: 'オスマン帝国の大艦隊がマルタ島を囲んだ。聖ヨハネ騎士団は城に籠もって迎え撃つ。',
      cond: (S, W) => S.factions.ottoman.alive && S.factions.malta.alive && W.cityOf(S, 'malta').owner === 'malta' && W.atWar(S, 'ottoman', 'malta') && S.player !== 'ottoman',
      run: (S, W, rep) => {
        const n = TT.GRAPH.index.malta;
        const a = W.newArmy(S, 'ottoman', n, { inf: 14, gun: 4, elite: 6, art: 40 }, { light: 30, heavy: 20 });
        a.q = 55;
        const p = S.people.piyale || S.people.lalamustafa;
        if (p && p.alive && !p.army) TT.E.setGeneral(S, a, p.id);
      },
      who: 'valette',
    },
    {
      id: 'cebu', y: 1565, s: 1, n: 'レガスピ、セブに至る',
      d: 'ヌエバ・エスパーニャから太平洋を渡ったレガスピの船団がセブ島に上陸し、スペインの拠点を築いた。',
      cond: (S, W) => S.factions.spain.alive && S.player !== W.cityOf(S, 'cebu').owner && W.cityOf(S, 'cebu').owner.startsWith('ind_'),
      run: (S, W, rep) => {
        const c = W.cityOf(S, 'cebu');
        const old = c.owner;
        c.owner = 'spain'; c.taken = S.turn; c.loyal = 45;
        if (!c.slots.includes('castle')) { const k = c.slots.indexOf(null); if (k >= 0) c.slots[k] = 'castle'; }
        const of = S.factions[old];
        if (of && !W.citiesOf(S, old).length) W.killFaction(S, of);
        const a = W.newArmy(S, 'spain', c.i, { inf: 0.4, gun: 0.3 }, { galleon: 2, heavy: 2 });
        a.q = 55;
        const p = S.people.legazpi;
        if (p && p.alive) { p.army = null; TT.E.setGeneral(S, a, p.id); }
      },
      who: 'legazpi',
    },
    {
      id: 'szigetvar', y: 1566, s: 0, n: 'スレイマンの最後の遠征',
      d: '老いた壮麗帝スレイマンが、ハプスブルク家と戦うためハンガリーへ大軍を率いて出陣した。',
      cond: (S, W) => S.factions.ottoman.alive && S.factions.hre.alive && !W.atWar(S, 'ottoman', 'hre') && S.player !== 'ottoman' && S.player !== 'hre',
      run: (S, W, rep) => { TT.D.declare(S, 'ottoman', 'hre', rep); },
      who: 'suleiman',
    },
    {
      id: 'longqing', y: 1567, s: 0, n: '隆慶の開関',
      d: '新しい皇帝のもと、明は月港を開いて民間の海外交易を認めた。海禁がゆるむ。',
      cond: (S, W) => S.factions.ming.alive && S.factions.ming.haikin,
      run: (S, W, rep) => {
        const jj = S.people.jiajing;
        if (jj && jj.alive) TT.T.kill(S, jj, rep, '病没'); // 史実では1567年の初めに崩じた
        S.factions.ming.haikin = false;
      },
      who: 'longqing',
    },
    {
      id: 'dutch', y: 1568, s: 1, n: 'ネーデルラントの反乱',
      d: 'スペインの重税と宗教の弾圧に、オラニエ公ウィレムがネーデルラントで立ち上がった。',
      cond: (S, W) => S.factions.spain.alive && S.player !== 'spain' && W.cityOf(S, 'amsterdam').owner === 'spain' && S.people.orange && S.people.orange.alive,
      run: (S, W, rep) => {
        const fid = 'netherlands';
        const f = W.mkFaction(fid, { n: 'ネーデルラント', s: 'ネーデルラント', c: '#e8862a', cap: 'amsterdam', cul: 'eu', elite: 'guard', diff: 4, reg: 'eu', gold: 150, tech: 'cannon oceanic', ships: [6, 3, 0], d: '' });
        S.factions[fid] = f;
        for (const t of ['cannon', 'oceanic']) f.techs[t] = S.turn + 1;
        const c = W.cityOf(S, 'amsterdam');
        c.owner = fid; c.taken = S.turn; c.loyal = 70;
        f.cap = c.i;
        const p = S.people.orange;
        if (p.army && S.armies[p.army]) S.armies[p.army].gen = null;
        if (p.at !== null && S.cities[p.at] && S.cities[p.at].gov === p.id) S.cities[p.at].gov = null;
        p.fac = fid; p.role = 'R'; p.army = null; p.at = null; f.ruler = p.id;
        W.newArmy(S, fid, c.i, { inf: 4, gun: 2, cav: 0.5 }, { light: 6, heavy: 3 }).q = 45;
        W.setRel(S, fid, 'spain', 'war', 0, -80);
        if (S.factions.england.alive) W.setRel(S, fid, 'england', 'peace', 0, 40);
        f.stat = { cities: 1, pop: c.pop, men: 6.5, gar: c.gar };
        rep.push({ type: 'newfac', fac: fid });
      },
      who: 'orange',
    },
    {
      id: 'altan_peace', y: 1571, s: 1, n: '隆慶の和議',
      d: 'アルタン・ハーンが明と和を結び、順義王に封じられた。北辺の互市が開かれる。',
      cond: (S, W) => S.factions.tumed.alive && S.factions.ming.alive && W.atWar(S, 'ming', 'tumed') && S.player !== 'ming' && S.player !== 'tumed',
      run: (S, W, rep) => { TT.D.makePeace(S, 'ming', 'tumed', rep); W.rel(S, 'ming', 'tumed').t = 40; },
      who: 'altan',
    },
  ];

  EV.run = function (S, rep) {
    const W = TT.W;
    const y = W.year(S.turn), s = W.season(S.turn);
    if (!S.settings.history) return;
    for (const e of EV.LIST) {
      if (S.done[e.id]) continue;
      if (y < e.y || (y === e.y && s < e.s)) continue;
      if (y > e.y + 1) { S.done[e.id] = -1; continue; }
      S.done[e.id] = S.turn;
      let ok = false;
      try { ok = e.cond(S, W); } catch (err) { ok = false; }
      if (!ok) continue;
      e.run(S, W, rep);
      rep.push({ type: 'event', ev: e.id });
      W.log(S, e.n + '：' + e.d, { kind: 'event' });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
