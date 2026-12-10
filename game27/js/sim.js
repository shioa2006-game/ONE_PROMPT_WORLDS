// MAPPA MUNDI ― 1206 ユーラシア諸王記 ／ ルール本体
// 状態 S はすべて素のオブジェクト（JSON でそのまま保存できる）。乱数は S.r だけを使う。
// 画面からも AI からも、同じ関数（canBuild / build / recruit / order / diplo …）を呼ぶ。
(function (root) {
  'use strict';
  const MM = root.MM, D = MM.DATA;
  const Sim = MM.Sim = {};
  const W = () => MM.World;
  const R = S => MM.rand(S);

  const U = {}, BLD = {}, SPH = {}, GOOD = {}, FD = {}, PD = {};
  D.units.forEach(u => { U[u.id] = u; });
  D.buildings.forEach(b => { BLD[b.id] = b; });
  D.spheres.forEach(s => { SPH[s.id] = s; });
  D.goods.forEach(g => { GOOD[g.id] = g; });
  D.factions.forEach(f => { FD[f.id] = f; });
  D.people.forEach(p => { PD[p.id] = p; });
  Sim.U = U; Sim.BLD = BLD; Sim.SPH = SPH; Sim.GOOD = GOOD; Sim.FD = FD; Sim.PD = PD;
  const HEAVY = { samurai: 1, mamluk: 1, elephant: 1, knight: 1 };
  Sim.HEAVY = HEAVY;
  const TICKS = 8; Sim.TICKS = TICKS;
  const UPKEEP = 0.045;   // 兵千人・一季節あたりの維持費（募る金に対する割合）
  Sim.UPKEEP = UPKEEP;
  const TRADE_MAX = 12; Sim.TRADE_MAX = TRADE_MAX;   // 交易路の長さの上限（道の重さの合計）
  const PARTNER = 0.3;                              // 相手の国に入る分
  const BUILD_TURNS = [1, 2, 2], WALL_TURNS = [1, 2, 3];
  const CUL_NEED = [0, 30, 55];      // 施設の段に要る都市の文化
  Sim.CUL_NEED = CUL_NEED;
  const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  Sim.key = key;
  const year = S => 1206 + Math.floor(S.turn / 4);
  Sim.year = year;

  // ---------- 名前 ----------
  Sim.fname = (S, f) => f === 'free' ? '独立勢力' : (FD[f] ? FD[f].n : f);
  Sim.fcol = f => f === 'free' ? D.FREE.col : FD[f].col;
  Sim.cname = ci => D.cities[ci].n;
  const pdef = (S, id) => PD[id] || (S.ppl[id] && S.ppl[id].def);
  Sim.pdef = pdef;
  Sim.pname = (S, id) => { const d = id && pdef(S, id); return d ? d.n : '将なし'; };

  // 生まれた人（その国の文化圏の名前から）
  const NAMES = {
    steppe: ['トクタ', 'アルスラン', 'ブカ', 'ケレイ', 'バヤン', 'テムル', 'オルダ', 'サルタク', 'ノカイ', 'ベルケチュ'],
    han: ['王世安', '張守忠', '李彦章', '趙明遠', '劉徳全', '陳思恭', '楊懐義', '呉景仁', '孫克寛', '周文進'],
    wa: ['佐伯景時', '橘家長', '藤原頼平', '紀行直', '清原守高', '小野為光', '中原季重', '伴長友', '大蔵種信', '菅野重久'],
    islam: ['ユースフ', 'アフマド', 'マフムード', 'ハサン', 'イブラーヒーム', 'ウマル', 'サイード', 'カリーム', 'ムーサー', 'ハーリド'],
    india: ['ヴィーラ', 'ラーマ', 'ゴーヴィンダ', 'クリシュナ', 'マーダヴァ', 'ソーメーシュヴァラ', 'アーディティヤ', 'ハリハラ', 'ヴィクラマ', 'ナーガ'],
    nankai: ['スーリヤ', 'インドラ', 'ダルマ', 'チャンドラ', 'ヴィジャヤ', 'ラトナ', 'ジャヤ', 'マヘンドラ', 'シュリーダラ', 'プラブ'],
    europe: ['ジャン', 'ギヨーム', 'ロベール', 'オットー', 'ハインリヒ', 'ゲオルギオス', 'イシュトヴァーン', 'ベルナール', 'ライナルド', 'ボードゥアン']
  };

  // ======================================================================
  //  補助：施設の段・文化の恵み・人
  // ======================================================================
  const lvOf = (c, t) => { if (t === 'port') return c.port; if (t === 'wall') return c.wall; for (const b of c.bld) if (b && b.t === t) return b.lv; return 0; };
  Sim.lvOf = lvOf;
  const slotsOpen = pop => MM.clamp(3 + Math.floor(pop / 4), 3, 8);
  Sim.slotsOpen = slotsOpen;
  const usedSlots = c => c.bld.filter(Boolean).length;

  const bl = (S, f, sp) => { const F = S.fac[f]; if (!F) return 0; const p = F.prog[sp] || 0; return p >= D.TIERS[2] ? 3 : p >= D.TIERS[1] ? 2 : p >= D.TIERS[0] ? 1 : 0; };
  Sim.bl = bl;
  Sim.boons = (S, f) => D.spheres.reduce((s, sp) => s + bl(S, f, sp.id), 0);

  Sim.officers = function (S, f) {
    const y = year(S), out = [];
    const F = S.fac[f];
    for (const id in S.ppl) {
      const p = S.ppl[id]; if (p.f !== f || !p.alive) continue;
      const d = pdef(S, id);
      if (d.born + 15 <= y || (F && F.ruler === id)) out.push(id);
    }
    return out;
  };
  const tcount = (S, f, tr) => { let n = 0; for (const id of Sim.officers(S, f)) if (pdef(S, id).trait === tr) n++; return n; };
  Sim.tcount = tcount;
  Sim.idleOfficers = function (S, f) {
    const busy = new Set(S.armies.filter(a => a.lead).map(a => a.lead));
    return Sim.officers(S, f).filter(id => !busy.has(id));
  };

  // ---------- 手に入る品 ----------
  Sim.goods = function (S, f) {
    const m = new Map();
    const add = (g, src) => { if (g && !m.has(g)) m.set(g, src); };
    const Wd = W();
    const anyPasture = bl(S, f, 'steppe') >= 1;
    S.cities.forEach((c, ci) => {
      if (c.o !== f) return;
      add(D.cities[ci].g, 'own');
    });
    S.cities.forEach((c, ci) => {
      if (c.o !== f) return;
      const t = Wd.cityTerr[ci];
      if (lvOf(c, 'pasture') > 0 && (anyPasture || t === 'steppe' || t === 'plains')) add('horse', 'pasture');
    });
    for (const r of S.trades) {
      const ao = S.cities[r.a].o, bo = S.cities[r.b].o;
      if (ao === f && bo !== f) add(D.cities[r.b].g, 'trade');
      if (bo === f && ao !== f) add(D.cities[r.a].g, 'trade');
    }
    for (const v in S.lord) if (S.lord[v] === f) S.cities.forEach((c, ci) => { if (c.o === v) add(D.cities[ci].g, 'vassal'); });
    return m;
  };

  // ---------- 国ごとの補正（文化の恵み・人の特技・ぜいたく品） ----------
  function mods(S, f) {
    const F = S.fac[f];
    const B = sp => bl(S, f, sp);
    const goods = Sim.goods(S, f);
    let lux = 0; for (const g of goods.keys()) if (GOOD[g].k === 'lux') lux++;
    const offs = Sim.officers(S, f);
    const tc = t => { let n = 0; for (const id of offs) if (pdef(S, id).trait === t) n++; return n; };
    return {
      goods, lux, nb: Sim.boons(S, f), nc: Sim.cityCount(S, f),
      tax: 1 + (B('han') >= 1 ? 0.1 : 0) + Math.min(0.3, tc('tax') * 0.1) + lux * 0.02 * (B('nankai') >= 3 ? 2 : 1) + (F.title || 0) * 0.05,
      market: B('india') >= 1 ? 1.5 : 1,
      trade: 1 + (B('islam') >= 3 ? 0.4 : 0) + (B('steppe') >= 3 ? 0.2 : 0) + (B('nankai') >= 3 ? 0.2 : 0) + Math.min(0.3, tc('trade') * 0.15),
      learnAdd: tc('learn') * 2 + (B('wa') >= 1 ? 1 : 0) + (B('europe') >= 1 ? 1 : 0),
      learnMul: B('europe') >= 3 ? 1.25 : 1,
      academy: B('islam') >= 1 ? 1.3 : 1,
      temple: B('wa') >= 1 ? 1.5 : 1,
      faith: Math.min(12, tc('faith') * 4) + (B('india') >= 3 ? 5 : 0) + Math.min(15, lux * 1.5),
      art: (tc('art') > 0 ? 1.3 : 1) * (B('europe') >= 3 ? 1.5 : 1),
      build: tc('build') > 0 ? 0.85 : 1,
      farm: B('europe') >= 1 ? 1.3 : 1,
      pasture: B('steppe') >= 1 ? 1.5 : 1,
      grow: B('india') >= 3 ? 1.4 : 1,
      atk: B('wa') >= 3 ? 1.12 : 1,
      gunpowder: B('han') >= 3,
      seaSpd: B('nankai') >= 1 ? 2 : 0,
      landSpd: B('steppe') >= 3 ? 1 : 0,
      slotIslam: B('islam') >= 3, slotNankai: B('nankai') >= 1,
      diplo: tc('diplo') > 0 ? 1.5 : 1,
      mon: S.cities.reduce((n, c) => n + (c.o === f && c.mon ? 1 : 0), 0)
    };
  }
  Sim.mods = mods;

  // ======================================================================
  //  都市の数字
  // ======================================================================
  Sim.cityEcon = function (S, ci, M) {
    const c = S.cities[ci], d = D.cities[ci], f = c.o;
    if (M === undefined) M = f !== 'free' ? mods(S, f) : null;
    const F = f !== 'free' ? S.fac[f] : null;
    const terr = W().cityTerr[ci];
    const fa = lvOf(c, 'farm'), pa = lvOf(c, 'pasture'), wk = lvOf(c, 'workshop'), mk = lvOf(c, 'market');
    const br = lvOf(c, 'barracks'), ac = lvOf(c, 'academy'), te = lvOf(c, 'temple'), po = c.port;
    const cap = (c.pop0 * 1.25 + 1) * (1 + 0.2 * fa);
    const base = 2 + Math.sqrt(c.pop) * 2.2;
    const loyF = 0.55 + c.loyal / 100 * 0.55;
    const taxM = (M ? M.tax : 1) + 0.12 * mk * (M ? M.market : 1);
    const gold = base * taxM * loyF + [0, 2, 4, 6][wk] + [0, 1, 2, 3][po] + (terr === 'steppe' ? [0, 1, 2, 3][pa] : 0);
    const food = 1 + c.pop * 0.05 + [0, 4, 8, 12][fa] * (M ? M.farm : 1) + [0, 3, 5, 8][pa] * (M ? M.pasture : 1) + po + (terr === 'steppe' ? 1.5 : 0);
    const learn = c.cul * 0.015 + [0, 2, 4, 7][ac] * (M ? M.academy : 1) + te * 0.3;
    const dcul = (0.15 + [0, 0.5, 0.8, 1.2][te] + ac * 0.3 + mk * 0.1 + (c.mon ? D.MONUMENT.dcul : 0)) * (M ? M.art : 1);
    let foreign = 0;
    if (F && d.sp !== FD[f].sp && bl(S, f, d.sp) < 1) foreign = 10;
    const loyParts = { base: 55, temple: Math.round([0, 8, 14, 20][te] * (M ? M.temple : 1)), faith: M ? Math.round(M.faith) : 0, foreign: -foreign, unrest: -Math.round(c.conq * 2.5), capital: F && F.cap === ci ? 10 : 0, crowd: c.pop > cap ? -5 : 0, size: M ? -Math.min(20, Math.max(0, M.nc - 8)) : 0, monument: M ? Math.min(2, M.mon) * D.MONUMENT.loyal : 0 };
    let loyT = 0; for (const k in loyParts) loyT += loyParts[k];
    loyT = MM.clamp(loyT, 5, 100);
    const garMax = (2 + Math.sqrt(c.pop) * 1.2 + c.wall * 2 + br * 3) * (F && F.cap === ci ? 1.4 : 1);
    const recMax = (2 + Math.sqrt(c.pop) * 0.5) * (1 + 0.5 * br) * (F && FD[f].horde && (terr === 'steppe' || d.sp === 'steppe') ? 2 : 1);
    const slots = slotsOpen(c.pop);
    const tslots = (mk ? (mk >= 3 ? 2 : 1) : 0) + (po ? (po >= 3 ? 2 : 1) : 0) + (M && M.slotIslam && mk ? 1 : 0) + (M && M.slotNankai && po ? 1 : 0);
    return { gold, food, learn, dcul, cap, loyT, loyParts, garMax, recMax, slots, tslots, terr };
  };

  // ======================================================================
  //  収入（国ごと）
  // ======================================================================
  function vassalGross(S, v) {
    const M = mods(S, v); let g = 0;
    S.cities.forEach((c, ci) => { if (c.o === v) g += Sim.cityEcon(S, ci, M).gold; });
    for (const r of S.trades) if (r.f === v) g += r.inc || 0;
    return g;
  }
  Sim.income = function (S, f, M) {
    M = M || mods(S, f);
    let tax = 0, food = 0, learn = 0, trade = 0, tribIn = 0, tribOut = 0, upG = 0, upF = 0;
    S.cities.forEach((c, ci) => {
      if (c.o !== f) return;
      const e = Sim.cityEcon(S, ci, M); const k = c.sg ? 0.5 : 1;
      tax += e.gold * k; food += e.food * k; learn += e.learn;
    });
    for (const r of S.trades) {
      if (r.f === f) trade += r.inc || 0;
      else if (S.cities[r.b].o === f) trade += (r.inc || 0) * PARTNER;
    }
    const gross = tax + trade;
    if (S.lord[f]) tribOut = gross * 0.25;
    for (const v in S.lord) if (S.lord[v] === f && S.fac[v] && S.fac[v].alive) tribIn += vassalGross(S, v) * 0.25;
    const nomad = bl(S, f, 'steppe') >= 1;
    for (const a of S.armies) if (a.f === f) for (const u in a.u) { upG += a.u[u] * U[u].cost * UPKEEP * (nomad && D.CAV[u] ? 0.6 : 1); upF += a.u[u] * 0.22; }
    learn = (learn + M.learnAdd) * M.learnMul;
    return { gold: gross - tribOut + tribIn - upG, food: food - upF, learn, tax, trade, tribIn, tribOut, upG, upF, foodIn: food };
  };

  // ======================================================================
  //  新しい遊び
  // ======================================================================
  function genPerson(S, f, sp, opt) {
    opt = opt || {};
    const y = year(S);
    const pool = NAMES[sp] || NAMES.europe;
    const used = new Set(Object.values(S.ppl).filter(p => p.def).map(p => p.def.n));
    let n = pool[MM.randInt(S, pool.length)];
    for (let q = 0; q < 12 && used.has(n); q++) n = pool[MM.randInt(S, pool.length)];
    if (used.has(n)) n = n + '（' + (Object.keys(S.ppl).length % 9 + 2) + '）';
    const id = 'g' + (S.nid++);
    const traits = Object.keys(D.TRAITS);
    const def = {
      n, gen: 1,
      lead: Math.round(38 + R(S) * 40 + (opt.mil ? 8 : 0)), pol: Math.round(38 + R(S) * 40), cha: Math.round(35 + R(S) * 40),
      born: y - 22 - MM.randInt(S, 20), die: y + 12 + MM.randInt(S, 30),
      trait: R(S) < 0.3 ? traits[MM.randInt(S, traits.length)] : null
    };
    S.ppl[id] = { f, alive: true, def };
    return id;
  }

  function seedBuildings(S, ci) {
    const c = D.cities[ci], s = S.cities[ci];
    const terr = W().cityTerr[ci];
    const list = [];
    if (c.pop >= 4) list.push(['farm', c.pop >= 30 ? 2 : 1]);
    if (terr === 'steppe' || c.sp === 'steppe') list.push(['pasture', 1]);
    if (c.pop >= 8) list.push(['market', c.pop >= 40 ? 2 : 1]);
    if (c.cul >= 60) list.push(['temple', c.cul >= 80 ? 2 : 1]);
    if (c.cul >= 70 && c.pop >= 10) list.push(['academy', 1]);
    if (c.wall >= 2 && c.pop >= 10) list.push(['barracks', 1]);
    if (c.pop >= 25) list.push(['workshop', 1]);
    if (c.port && c.pop >= 5) s.port = c.pop >= 30 ? 2 : 1;
    list.slice(0, slotsOpen(c.pop)).forEach((b, k) => { s.bld[k] = { t: b[0], lv: b[1] }; });
  }

  const START_ARMIES = {
    mongol: [
      { lead: 'jebe', at: 'ordu', u: { horsearcher: 15, cavalry: 4 } },
      { lead: 'subutai', at: 'ordu', u: { horsearcher: 14, cavalry: 3 } },
      { lead: 'muqali', at: 'ordu', u: { horsearcher: 11, infantry: 4 } },
      { lead: 'boorchu', at: 'karakorum', u: { horsearcher: 8, cavalry: 2 } }
    ]
  };

  Sim.newGame = function (player, seed) {
    const Wd = W();
    seed = (seed >>> 0) || ((Date.now() ^ 0x5bd1e995) >>> 0);
    const S = {
      v: 1, seed, r: seed, turn: 0, player, over: null, endless: false,
      fac: {}, cities: [], ppl: {}, armies: [], nid: 1,
      rel: {}, wars: {}, truce: {}, allies: {}, lord: {}, vasT: {},
      trades: [], log: [], pending: [], stats: { battlesWon: 0, battlesLost: 0, taken: 0, built: 0, routes: 0, talents: 0, peaceful: 0, firsts: {} }
    };
    for (const fd of D.factions) {
      const F = S.fac[fd.id] = { id: fd.id, alive: true, gold: 0, food: 0, prog: {}, focus: fd.sp, ruler: null, title: 0, env: 0, cap: Wd.cityIdx[fd.cap], mem: {}, lost: 0, peak: 0 };
      F.prog[fd.sp] = D.TIERS[1];
    }
    D.cities.forEach((c, i) => {
      S.cities.push({ i, o: c.o, pop: c.pop, pop0: c.pop, loyal: 62, cul: c.cul, wall: c.wall, gar: 0, bld: [null, null, null, null, null, null, null, null], port: 0, job: null, conq: 0, sg: null, rec: 0, mon: null });
      seedBuildings(S, i);
    });
    // 人
    for (const p of D.people) {
      S.ppl[p.id] = { f: p.f, alive: true };
      if (p.ruler && p.f) S.fac[p.f].ruler = p.id;
    }
    for (const fd of D.factions) {
      const F = S.fac[fd.id];
      if (!F.ruler) F.ruler = genPerson(S, fd.id, fd.sp, { mil: true });
      while (Sim.officers(S, fd.id).length < 3) genPerson(S, fd.id, fd.sp, { mil: true });
    }
    // 間柄
    const nb = new Set();
    for (const e of Wd.edges) {
      const a = D.cities[e.a].o, b = D.cities[e.b].o;
      if (a !== b && a !== 'free' && b !== 'free') nb.add(key(a, b));
    }
    for (const k of nb) S.rel[k] = -5;
    for (const [a, b, v] of D.startRel) S.rel[key(a, b)] = v;
    for (const [a, b] of D.startAllies) { S.allies[key(a, b)] = 1; S.rel[key(a, b)] = 60; }
    for (const [v, l] of D.startTribute) { S.lord[v] = l; S.vasT[v] = 8; S.rel[key(v, l)] = 40; }
    for (const [a, b] of D.startWars) { S.wars[key(a, b)] = { t: 4, by: a }; S.rel[key(a, b)] = -60; }
    // 守備兵
    S.cities.forEach((c, ci) => { c.gar = Sim.cityEcon(S, ci).garMax; });
    // 軍勢
    for (const fd of D.factions) {
      const F = S.fac[fd.id];
      const mine = S.cities.map((c, ci) => ci).filter(ci => S.cities[ci].o === fd.id);
      if (!mine.length) continue;
      if (START_ARMIES[fd.id]) {
        for (const sa of START_ARMIES[fd.id]) newArmy(S, fd.id, Wd.cityIdx[sa.at], Object.assign({}, sa.u), sa.lead);
      } else {
        const P = mine.reduce((s, ci) => s + S.cities[ci].pop, 0);
        const tot = (3 + Math.sqrt(P) * 1.5) * (0.7 + fd.pers.aggr * 0.6);
        const n = MM.clamp(Math.round(tot / 12), 1, 3);
        const goods = Sim.goods(S, fd.id);
        const uniq = D.units.find(u => u.sp === fd.sp);
        const fronts = mine.slice().sort((a, b) => frontScore(S, fd.id, b) - frontScore(S, fd.id, a));
        for (let q = 0; q < n; q++) {
          const k = tot / n, u = {};
          const hasReq = un => un.req.every(g => goods.has(g));
          if (uniq && hasReq(uniq)) u[uniq.id] = k * 0.3; else u.archer = k * 0.15;
          if (goods.has('horse')) u.cavalry = k * 0.18;
          u.archer = (u.archer || 0) + k * 0.22;
          u.infantry = k - Object.values(u).reduce((s, v) => s + v, 0);
          for (const x in u) u[x] = Math.round(u[x] * 10) / 10;
          const at = q === 0 ? (frontScore(S, fd.id, fronts[0]) > 0 ? fronts[0] : F.cap) : fronts[Math.min(q, fronts.length - 1)];
          newArmy(S, fd.id, at, u, null);
        }
      }
    }
    // 金と兵糧
    for (const fd of D.factions) {
      const F = S.fac[fd.id];
      const inc = Sim.income(S, fd.id);
      F.gold = Math.round(120 + Math.max(0, inc.tax + inc.trade) * 3);
      F.food = Math.round(40 + Math.max(0, inc.foodIn) * 2);
      F.env = envoys(S, fd.id);
      F.title = titleOf(S, fd.id);
    }
    S.fac[player].gold += 60;
    logNews(S, 'テムジンがクリルタイでチンギス・カンの名を受け、モンゴルの諸部族をひとつに束ねた。', 'mongol', 2);
    logNews(S, '1204年に十字軍がコンスタンティノープルを奪い、ラテン帝国を建てた。ビザンツの遺臣はニカイアに逃れた。', 'latin', 1);
    S.hist = {};
    return S;
  };

  function frontScore(S, f, ci) {
    let s = 0;
    for (const l of W().adj[ci]) { const o = S.cities[l.to].o; if (o === 'free') s += 1; else if (o !== f) s += Sim.atWar(S, f, o) ? 4 : 1; }
    return s;
  }

  // ======================================================================
  //  間柄（関係値・戦争・同盟・臣従）
  // ======================================================================
  Sim.rel = (S, a, b) => (a === b ? 100 : (S.rel[key(a, b)] || 0));
  Sim.addRel = function (S, a, b, d, cap) {
    if (a === b || a === 'free' || b === 'free') return;
    const k = key(a, b), old = S.rel[k] || 0;
    let v = old + d;
    if (cap !== undefined && d > 0) v = Math.min(v, Math.max(cap, old));
    S.rel[k] = MM.clamp(Math.round(v), -100, 100);
  };
  Sim.atWar = (S, a, b) => !!S.wars[key(a, b)];
  Sim.allied = (S, a, b) => !!S.allies[key(a, b)];
  const friendly = (S, f, o) => o !== 'free' && (o === f || Sim.allied(S, f, o) || S.lord[o] === f || S.lord[f] === o);
  const hostile = (S, f, o) => o === 'free' || (o !== f && Sim.atWar(S, f, o));
  Sim.friendly = friendly; Sim.hostile = hostile;
  Sim.enemies = (S, f) => Object.keys(S.fac).filter(g => g !== f && S.fac[g].alive && Sim.atWar(S, f, g));
  Sim.alliesOf = (S, f) => Object.keys(S.fac).filter(g => g !== f && S.fac[g].alive && Sim.allied(S, f, g));
  Sim.vassalsOf = (S, f) => Object.keys(S.lord).filter(v => S.lord[v] === f && S.fac[v] && S.fac[v].alive);
  Sim.relLabel = v => v >= 60 ? '親密' : v >= 30 ? '友好' : v >= 5 ? 'おだやか' : v > -20 ? 'ふつう' : v > -50 ? '冷えた' : '敵視';

  function logNews(S, text, f, imp, ci) { S.log.push({ t: S.turn, text, f: f || null, imp: imp || 0, ci: ci === undefined ? null : ci }); }
  Sim.logNews = logNews;

  function startWar(S, a, b, ev) {
    if (a === b || Sim.atWar(S, a, b) || !S.fac[a].alive || !S.fac[b].alive) return false;
    const k = key(a, b);
    S.wars[k] = { t: 0, by: a };
    delete S.allies[k];
    if (S.lord[a] === b) delete S.lord[a];
    if (S.lord[b] === a) delete S.lord[b];
    delete S.truce[k];
    S.rel[k] = Math.min(S.rel[k] || 0, -50);
    const txt = FD[a].n + 'が' + FD[b].n + 'に宣戦した。';
    logNews(S, txt, a, (a === S.player || b === S.player) ? 2 : 1);
    if (ev) ev.push({ k: 'war', text: txt, f: a, g: b, mine: a === S.player || b === S.player });
    return true;
  }
  function endWar(S, a, b, ev, how) {
    const k = key(a, b);
    if (!S.wars[k]) return;
    delete S.wars[k];
    S.truce[k] = 8;
    S.rel[k] = Math.max(S.rel[k] || 0, -20);
    for (const ar of S.armies) {
      if ((ar.f === a || ar.f === b) && ar.att != null) {
        const o = S.cities[ar.att].o;
        if (o === a || o === b) { ar.att = null; retreat(S, ar); }
      }
    }
    const txt = FD[a].n + 'と' + FD[b].n + 'が' + (how || '和睦した') + '。';
    logNews(S, txt, a, (a === S.player || b === S.player) ? 2 : 1);
    if (ev) ev.push({ k: 'peace', text: txt, f: a, g: b, mine: a === S.player || b === S.player });
  }
  Sim.startWar = startWar; Sim.endWar = endWar;

  // 宣戦（同盟国・宗主・臣下も巻きこむ）
  Sim.declareWar = function (S, f, g, ev) {
    ev = ev || S._ev || [];
    const unjust = Sim.rel(S, f, g) > -20;
    if (!startWar(S, f, g, ev)) return;
    for (const h in S.fac) if (h !== f && h !== g && S.fac[h].alive) Sim.addRel(S, h, f, unjust ? -10 : -4);
    const helpers = new Set(Sim.alliesOf(S, g));
    if (S.lord[g] && S.lord[g] !== f) helpers.add(S.lord[g]);
    for (const v of Sim.vassalsOf(S, g)) if (v !== f) helpers.add(v);
    for (const h of helpers) {
      if (h === f || Sim.atWar(S, h, f) || Sim.allied(S, h, f) || S.lord[h] === f) continue;
      if (h === S.player) {
        S.pending.push({ id: S.nid++, kind: 'join', from: g, vs: f, text: FD[g].n + 'が' + FD[f].n + 'に攻められた。同盟国として参戦しますか？（断ると同盟は切れます）' });
      } else if (Sim.rel(S, h, f) < 50) startWar(S, h, f, ev);
    }
  };

  function envoys(S, f) {
    const F = S.fac[f]; const r = pdef(S, F.ruler);
    return 1 + (r && r.cha >= 80 ? 1 : 0) + ((F.title || 0) >= 1 ? 1 : 0) + (tcount(S, f, 'diplo') > 0 ? 1 : 0);
  }
  Sim.envoys = envoys;

  // 国の力（目安）
  Sim.armyTroops = a => { let s = 0; for (const u in a.u) s += a.u[u]; return s; };
  Sim.armyStr = function (S, a) {
    let s = 0; for (const u in a.u) s += a.u[u] * (U[u].atk + U[u].def) / 2;
    const L = a.lead ? pdef(S, a.lead) : null;
    return s * (L ? 0.8 + L.lead / 250 : 0.8);
  };
  Sim.power = function (S, f) {
    let p = 0;
    for (const a of S.armies) if (a.f === f) p += Sim.armyStr(S, a);
    S.cities.forEach(c => { if (c.o === f) p += c.gar * 0.6 * (1 + c.wall * 0.15); });
    return p + Math.min(400, Math.max(0, S.fac[f].gold)) / 25;
  };
  Sim.cityCount = (S, f) => S.cities.reduce((n, c) => n + (c.o === f ? 1 : 0), 0);

  // 外交の可否と、相手が受けるかどうか
  Sim.canDiplo = function (S, f, g, kind) {
    const F = S.fac[f], G = S.fac[g];
    if (!G || !G.alive) return { ok: false, why: 'その国はもうない' };
    const k = key(f, g), rel = Sim.rel(S, f, g), war = Sim.atWar(S, f, g);
    const needEnv = kind !== 'war';
    if (needEnv && F.env <= 0) return { ok: false, why: 'この季節の使者はもう出しきった' };
    const pf = Sim.power(S, f), pg = Math.max(1, Sim.power(S, g));
    if (kind === 'gift') {
      const cost = Math.round(20 + Sim.cityCount(S, g) * 4);
      if (war) return { ok: false, why: '戦争中は贈り物を受けとらない', cost };
      if (rel >= 50) return { ok: false, why: '贈り物で上がるのは関係50まで', cost };
      if (F.gold < cost) return { ok: false, why: '金が足りない', cost };
      return { ok: true, cost, gain: Math.round(10 * (pdef(S, F.ruler).cha / 75) * mods(S, f).diplo) };
    }
    if (kind === 'ally') {
      if (war) return { ok: false, why: '戦争中' };
      if (Sim.allied(S, f, g)) return { ok: false, why: 'すでに同盟している' };
      if (S.lord[g] || S.lord[f]) return { ok: false, why: '臣従している国は同盟を結べない' };
      const common = Sim.enemies(S, f).some(e => Sim.atWar(S, g, e));
      const need = common ? 30 : 50;
      return { ok: rel >= need, why: rel >= need ? '' : '関係' + need + '以上が要る' + (common ? '' : '（共通の敵がいれば30）'), need };
    }
    if (kind === 'peace') {
      if (!war) return { ok: false, why: '戦争していない' };
      const w = peaceWill(S, g, f);
      return { ok: true, accept: w >= 0, why: w >= 0 ? '相手は和睦を望んでいる' : '相手はまだ戦うつもりだ' };
    }
    if (kind === 'war') {
      if (war) return { ok: false, why: 'すでに戦争中' };
      if (S.truce[k]) return { ok: false, why: '和睦したばかり（あと' + S.truce[k] + '季節）' };
      if (S.lord[f] === g) return { ok: false, why: '宗主には刃向かえない（まず関係を断つ）' };
      return { ok: true, unjust: rel > -20 };
    }
    if (kind === 'tribute') {
      if (S.lord[g] === f) return { ok: false, why: 'すでに臣従している' };
      if (S.lord[f]) return { ok: false, why: '自分が臣従している' };
      const ratio = pf / pg;
      const ng = Sim.cityCount(S, g);
      const proud = FD[g].pers.aggr >= 0.8 || FD[g].proud || (FD[g].aim && FD[g].aim.includes(f));   // 誇り高い国・相手をねらう国は従わない
      const acc = ng <= 6 && (proud ? ratio >= 8 : (ratio >= 4 || (ratio >= 2.5 && (rel >= 30 || war))));
      return { ok: true, accept: acc, ratio, why: acc ? '相手は従うだろう' : ng > 6 ? '都市が6より多い国は臣従しない' : '国の力が相手の4倍（関係30以上か戦争中なら2.5倍）あれば従う（いま' + MM.fmt1(ratio) + '倍）' };
    }
    if (kind === 'annex') {
      if (S.lord[g] !== f) return { ok: false, why: '臣従している国だけ' };
      const t = S.vasT[g] || 0;
      const acc = t >= 16 && rel >= 65;
      return { ok: true, accept: acc, why: acc ? '併合を受け入れるだろう' : '臣従16季節以上・関係65以上で受け入れる（いま' + t + '季節・関係' + rel + '）' };
    }
    if (kind === 'release') {
      if (S.lord[f] !== g) return { ok: false, why: '臣従していない' };
      return { ok: true };
    }
    return { ok: false, why: '?' };
  };
  function peaceWill(S, g, f) {
    // g（相手）が f との和睦を望むか
    const w = S.wars[key(f, g)]; if (!w) return -99;
    const pr = Sim.power(S, g) / Math.max(1, Sim.power(S, f));
    const lostG = (w.lost && w.lost[g]) || 0, lostF = (w.lost && w.lost[f]) || 0;
    const aim = FD[g].aim && FD[g].aim.includes(f) && w.t < 16 ? 15 : 0;
    return MM.clamp(1 - pr, -1.5, 1) * 40 + w.t * 3.5 + lostG * 12 + lostF * 8 + (Sim.rel(S, f, g) + 100) / 10 - 35 - aim - FD[g].pers.aggr * 15;
  }
  Sim.peaceWill = peaceWill;

  Sim.diplo = function (S, f, g, kind) {
    const c = Sim.canDiplo(S, f, g, kind);
    if (!c.ok) return { ok: false, text: c.why };
    const F = S.fac[f];
    const ev = S._ev || [];
    if (kind !== 'war') F.env--;
    if (kind === 'gift') {
      F.gold -= c.cost; Sim.addRel(S, f, g, c.gain, 50);
      if (S.fac[g]) S.fac[g].gold += Math.round(c.cost * 0.5);
      return { ok: true, accepted: true, text: FD[g].n + 'に贈り物をした。関係 ' + Sim.rel(S, f, g) };
    }
    if (kind === 'ally') {
      S.allies[key(f, g)] = 1; Sim.addRel(S, f, g, 10);
      logNews(S, FD[f].n + 'と' + FD[g].n + 'が同盟を結んだ。', f, f === S.player || g === S.player ? 2 : 1);
      return { ok: true, accepted: true, text: FD[g].n + 'と同盟を結んだ。' };
    }
    if (kind === 'peace') {
      if (!c.accept) { Sim.addRel(S, f, g, -2); return { ok: true, accepted: false, text: FD[g].n + 'は和睦をことわった。' }; }
      endWar(S, f, g, ev);
      return { ok: true, accepted: true, text: FD[g].n + 'と和睦した。' };
    }
    if (kind === 'war') {
      const unjust = Sim.rel(S, f, g) > -20;
      Sim.declareWar(S, f, g, ev);
      return { ok: true, accepted: true, text: FD[g].n + 'に宣戦した。' + (unjust ? '大義のない戦に、諸国との関係が下がった（−10）。' : '諸国との関係が少し下がった（−4）。') };
    }
    if (kind === 'tribute') {
      if (!c.accept) { Sim.addRel(S, f, g, -10); return { ok: true, accepted: false, text: FD[g].n + 'は臣従をことわった。' }; }
      makeVassal(S, g, f, ev);
      return { ok: true, accepted: true, text: FD[g].n + 'が臣従した。毎季、収入の4分の1が貢がれる。' };
    }
    if (kind === 'annex') {
      if (!c.accept) return { ok: true, accepted: false, text: FD[g].n + 'はまだ併合を受け入れない。' };
      annex(S, g, f, ev);
      return { ok: true, accepted: true, text: FD[g].n + 'を併合した。' };
    }
    if (kind === 'release') {
      delete S.lord[f]; Sim.addRel(S, f, g, -30);
      logNews(S, FD[f].n + 'が' + FD[g].n + 'への臣従をやめた。', f, 1);
      return { ok: true, accepted: true, text: FD[g].n + 'への臣従をやめた。' };
    }
    return { ok: false, text: '?' };
  };

  function makeVassal(S, v, l, ev) {
    if (Sim.atWar(S, v, l)) endWar(S, v, l, ev, '戦いをやめ、' + FD[v].n + 'が臣従した');
    // 臣下の同盟は切れ、宗主の敵と戦う
    for (const h of Sim.alliesOf(S, v)) delete S.allies[key(v, h)];
    S.lord[v] = l; S.vasT[v] = 0;
    Sim.addRel(S, v, l, 15);
    for (const v2 of Sim.vassalsOf(S, v)) S.lord[v2] = l;
    logNews(S, FD[v].n + 'が' + FD[l].n + 'に臣従した。', l, (v === S.player || l === S.player) ? 2 : 1);
    if (ev) ev.push({ k: 'vassal', text: FD[v].n + 'が' + FD[l].n + 'に臣従した。', f: l, g: v, mine: v === S.player || l === S.player });
  }
  function annex(S, v, l, ev) {
    S.cities.forEach(c => { if (c.o === v) { c.o = l; c.loyal = Math.max(c.loyal, 50); } });
    for (const a of S.armies) if (a.f === v) a.f = l;
    for (const id in S.ppl) if (S.ppl[id].f === v && S.ppl[id].alive) S.ppl[id].f = l;
    for (const r of S.trades) if (r.f === v) r.f = l;
    delete S.lord[v];
    S.stats.peaceful += (l === S.player ? 1 : 0);
    killFaction(S, v, l, ev, true);
  }
  Sim.makeVassal = makeVassal;

  // 学者を招く（金で学問を買う。1季節に1回、回を重ねるほど高くなる）
  Sim.canPatron = function (S, f) {
    const F = S.fac[f];
    const sp = F.focus, p = F.prog[sp] || 0;
    const cost = 120 + 30 * (F.patN || 0), gain = 20;
    if (p >= D.TIERS[2]) return { ok: false, why: 'いま学んでいる文化は、すべての恵みを得た', cost, gain };
    if (F.patT === S.turn) return { ok: false, why: 'この季節はもう招いた', cost, gain };
    if (F.gold < cost) return { ok: false, why: '金が足りない（' + cost + '）', cost, gain };
    return { ok: true, cost, gain };
  };
  Sim.patron = function (S, f) {
    const c = Sim.canPatron(S, f);
    if (!c.ok) return c;
    const F = S.fac[f];
    F.gold -= c.cost; F.patT = S.turn; F.patN = (F.patN || 0) + 1;
    F.prog[F.focus] = (F.prog[F.focus] || 0) + c.gain;
    return { ok: true, cost: c.cost, gain: c.gain };
  };

  // 独立勢力の都市を説得する
  Sim.canPersuade = function (S, f, ci) {
    const c = S.cities[ci], F = S.fac[f];
    if (c.o !== 'free') return { ok: false, why: '独立勢力の都市だけ' };
    if (F.env <= 0) return { ok: false, why: 'この季節の使者はもう出しきった' };
    const near = W().adj[ci].some(l => S.cities[l.to].o === f);
    if (!near) return { ok: false, why: '道でつながる隣の都市を持っていない' };
    const cost = Math.round(30 + c.pop * 3);
    const r = pdef(S, F.ruler);
    let ch = 0.3 + (r.cha - 50) / 200 + (D.cities[ci].sp === FD[f].sp ? 0.15 : 0) + Math.min(0.2, Sim.cityCount(S, f) * 0.012) - c.wall * 0.05;
    ch = MM.clamp(ch * mods(S, f).diplo, 0.1, 0.9);
    if (F.gold < cost) return { ok: false, why: '金が足りない（' + cost + '）', cost, chance: ch };
    return { ok: true, cost, chance: ch };
  };
  Sim.persuade = function (S, f, ci) {
    const c = Sim.canPersuade(S, f, ci);
    if (!c.ok) return { ok: false, text: c.why };
    const F = S.fac[f]; F.env--;
    if (R(S) < c.chance) {
      F.gold -= c.cost;
      const city = S.cities[ci];
      city.o = f; city.loyal = 55; city.conq = 0; city.sg = null;
      if (f === S.player) S.stats.peaceful++;
      logNews(S, D.cities[ci].n + 'が' + FD[f].n + 'に加わった。', f, f === S.player ? 2 : 0, ci);
      return { ok: true, accepted: true, text: D.cities[ci].n + 'が説得に応じ、' + FD[f].n + 'に加わった！' };
    }
    F.gold -= Math.round(c.cost / 2);
    return { ok: true, accepted: false, text: D.cities[ci].n + 'は説得に応じなかった（使った金の半分は戻った）。' };
  };

  // ======================================================================
  //  建てる
  // ======================================================================
  function needMet(S, f, M, req) {
    for (const r of req) {
      if (r === 'lux2') { if (M.lux < 2) return 'ぜいたく品2種'; continue; }
      if (r === 'lux4') { if (M.lux < 4) return 'ぜいたく品4種'; continue; }
      if (r === 'boons3') { if (M.nb < 3) return '文化の恵み3つ'; continue; }
      const alts = r.split('|');
      if (!alts.some(g => M.goods.has(g))) return alts.map(g => GOOD[g].n).join('か');
    }
    return null;
  }
  Sim.canBuild = function (S, f, ci, t, M) {
    const c = S.cities[ci];
    if (c.o !== f) return { ok: false, why: '自分の都市ではない' };
    M = M || mods(S, f);
    let lv, cost, need, turns;
    if (t === 'monument') {
      const F = S.fac[f];
      lv = 1; cost = D.MONUMENT.cost; need = []; turns = D.MONUMENT.turns;
      if (F.cap !== ci) return { ok: false, why: '都にだけ建てられる' };
      if (c.mon) return { ok: false, why: 'もう建っている' };
      if (M.mon > 0) return { ok: false, why: '大建築は国にひとつ' };
      if ((F.title || 0) < D.MONUMENT.needTitle) return { ok: false, why: '「王国」になると建てられる', lv, cost: Math.round(cost * M.build), turns };
    } else if (t === 'wall') { lv = c.wall + 1; if (lv > 3) return { ok: false, why: '最高の段' }; cost = D.WALL_COST[lv - 1]; need = D.WALL_NEED[lv - 1]; turns = WALL_TURNS[lv - 1]; }
    else {
      const b = BLD[t]; if (!b) return { ok: false, why: '?' };
      if (t === 'port' && !D.cities[ci].port) return { ok: false, why: '海に面していない' };
      lv = lvOf(c, t) + 1; if (lv > 3) return { ok: false, why: '最高の段' };
      if (lv === 1 && t !== 'port' && usedSlots(c) >= slotsOpen(c.pop)) return { ok: false, why: '空いた区画がない（人口が増えると区画がひらく）', lv };
      cost = b.cost[lv - 1]; need = b.need[lv - 1]; turns = BUILD_TURNS[lv - 1];
    }
    cost = Math.round(cost * M.build);
    const res = { lv, cost, turns };
    if (c.job) return Object.assign(res, { ok: false, why: 'ほかの普請をしている' });
    if (c.sg) return Object.assign(res, { ok: false, why: '包囲されている' });
    if (t !== 'monument' && c.cul < CUL_NEED[lv - 1]) return Object.assign(res, { ok: false, why: '都市の文化' + CUL_NEED[lv - 1] + 'が要る（いま' + Math.floor(c.cul) + '）' });
    const miss = needMet(S, f, M, need);
    if (miss) return Object.assign(res, { ok: false, why: miss + 'が要る', miss });
    if (S.fac[f].gold < cost) return Object.assign(res, { ok: false, why: '金が足りない' });
    return Object.assign(res, { ok: true });
  };
  Sim.build = function (S, f, ci, t) {
    const c = Sim.canBuild(S, f, ci, t);
    if (!c.ok) return c;
    const city = S.cities[ci];
    S.fac[f].gold -= c.cost;
    city.job = { t, lv: c.lv, left: c.turns, total: c.turns, cost: c.cost };
    return c;
  };
  Sim.cancelBuild = function (S, f, ci) {
    const city = S.cities[ci];
    if (city.o !== f || !city.job) return false;
    S.fac[f].gold += Math.round(city.job.cost * 0.75);
    city.job = null;
    return true;
  };
  function finishJob(S, ci, ev) {
    const c = S.cities[ci], j = c.job;
    c.job = null;
    if (j.t === 'wall') c.wall = j.lv;
    else if (j.t === 'port') c.port = j.lv;
    else if (j.t === 'monument') {
      c.mon = FD[c.o].sp;
      logNews(S, FD[c.o].n + 'の' + D.cities[ci].n + 'に' + D.MONUMENT.names[c.mon] + 'がそびえ立った。', c.o, c.o === S.player ? 2 : 1, ci);
    }
    else {
      const b = c.bld.find(x => x && x.t === j.t);
      if (b) b.lv = j.lv;
      else { const k = c.bld.findIndex(x => !x); if (k >= 0) c.bld[k] = { t: j.t, lv: j.lv }; }
    }
    if (c.o === S.player) {
      S.stats.built++;
      const nm = j.t === 'wall' ? '城壁' : j.t === 'monument' ? D.MONUMENT.names[c.mon] : BLD[j.t].n;
      ev.push({ k: 'built', ci, text: D.cities[ci].n + 'に' + nm + (j.lv > 1 ? '（Lv' + j.lv + '）' : '') + 'ができた', mine: true, t: j.t, lv: j.lv });
    }
  }

  // ======================================================================
  //  兵を募る・軍勢
  // ======================================================================
  function newArmy(S, f, ci, u, lead) {
    if (lead === undefined || lead === null) {
      const idle = Sim.idleOfficers(S, f);
      idle.sort((a, b) => pdef(S, b).lead - pdef(S, a).lead);
      // 君主はなるべく都に残す（遊ぶ人の君主は自分で任せる）
      const nonRuler = idle.filter(id => id !== S.fac[f].ruler);
      lead = nonRuler[0] || (f !== S.player ? idle[0] : null) || null;
    }
    const a = { id: S.nid++, f, lead, u, at: ci, from: ci, path: [], goal: null, prog: 0, att: null, viaSea: false, ang: 0 };
    S.armies.push(a);
    return a;
  }
  Sim.newArmy = newArmy;
  Sim.armiesAt = (S, ci, f) => S.armies.filter(a => a.at === ci && (f === undefined || a.f === f));

  Sim.unitOk = function (S, f, ci, uid, M) {
    const u = U[uid]; M = M || mods(S, f);
    if (u.sp && bl(S, f, u.sp) < 2) return { ok: false, why: SPH[u.sp].n + 'の恵み「' + SPH[u.sp].boons[1].n + '」が要る', locked: true };
    for (const g of u.req) if (!M.goods.has(g)) return { ok: false, why: GOOD[g].n + 'が要る', miss: g };
    if (HEAVY[uid] && ci != null && lvOf(S.cities[ci], 'workshop') < 2) return { ok: false, why: 'この都市に工房Lv2が要る' };
    return { ok: true };
  };
  Sim.recruitInfo = function (S, f, ci) {
    const c = S.cities[ci];
    const e = Sim.cityEcon(S, ci);
    const left = Math.max(0, e.recMax - c.rec);
    const popLeft = Math.max(0, (c.pop - 1) / 0.08);
    return { left: Math.min(left, popLeft), recMax: e.recMax };
  };
  Sim.recruit = function (S, f, ci, uid, k, armyId) {
    const c = S.cities[ci], F = S.fac[f];
    if (c.o !== f) return { ok: false, why: '自分の都市ではない' };
    if (c.sg) return { ok: false, why: '包囲されている' };
    const uo = Sim.unitOk(S, f, ci, uid); if (!uo.ok) return uo;
    const info = Sim.recruitInfo(S, f, ci);
    k = Math.min(k, info.left);
    k = Math.floor(k * 10) / 10;
    if (k < 0.5) return { ok: false, why: 'この季節はもう募れない' };
    const cost = Math.round(U[uid].cost * k);
    if (F.gold < cost) {
      k = Math.floor(F.gold / U[uid].cost * 10) / 10;
      if (k < 0.5) return { ok: false, why: '金が足りない' };
    }
    const realCost = Math.round(U[uid].cost * k);
    F.gold -= realCost; c.rec += k; c.pop = Math.max(1, c.pop - k * 0.08);
    let a = armyId != null ? S.armies.find(x => x.id === armyId && x.f === f && x.at === ci && x.att == null) : null;
    if (!a) a = S.armies.find(x => x.f === f && x.at === ci && x.att == null && !x.path.length);
    if (!a) a = newArmy(S, f, ci, {}, null);
    a.u[uid] = Math.round(((a.u[uid] || 0) + k) * 10) / 10;
    return { ok: true, k, cost: realCost, army: a.id };
  };
  Sim.merge = function (S, aid, bid) {
    const a = S.armies.find(x => x.id === aid), b = S.armies.find(x => x.id === bid);
    if (!a || !b || a.f !== b.f || a.at !== b.at || a === b) return false;
    for (const u in b.u) a.u[u] = Math.round(((a.u[u] || 0) + b.u[u]) * 10) / 10;
    if (!a.lead && b.lead) a.lead = b.lead;
    else if (b.lead && a.lead && pdef(S, b.lead).lead > pdef(S, a.lead).lead) a.lead = b.lead;
    S.armies.splice(S.armies.indexOf(b), 1);
    return true;
  };
  Sim.split = function (S, aid) {
    const a = S.armies.find(x => x.id === aid);
    if (!a || Sim.armyTroops(a) < 2) return null;
    const u = {};
    for (const k in a.u) { const h = Math.round(a.u[k] * 5) / 10; if (h > 0) { u[k] = h; a.u[k] = Math.round((a.u[k] - h) * 10) / 10; } }
    const b = newArmy(S, a.f, a.at, u, null);
    b.att = a.att; b.from = a.from;
    return b;
  };
  Sim.disband = function (S, aid) {
    const a = S.armies.find(x => x.id === aid);
    if (!a) return false;
    const c = S.cities[a.at];
    if (c.o === a.f) c.pop += Sim.armyTroops(a) * 0.05;
    S.armies.splice(S.armies.indexOf(a), 1);
    return true;
  };
  Sim.setLeader = function (S, aid, pid) {
    const a = S.armies.find(x => x.id === aid);
    if (!a) return false;
    if (pid) {
      if (!Sim.officers(S, a.f).includes(pid)) return false;
      const other = S.armies.find(x => x.lead === pid);
      if (other) other.lead = a.lead || null;
    }
    a.lead = pid || null;
    return true;
  };

  // ---------- 道さがし ----------
  function landSpd(S, a, M) {
    let s = 9;
    for (const u in a.u) if (a.u[u] > 0.05) s = Math.min(s, U[u].spd);
    if (s === 9) s = 2;
    return s + (M || mods(S, a.f)).landSpd;
  }
  function seaSpd(S, a, M) {
    const L = a.lead ? pdef(S, a.lead) : null;
    return 3 + (M || mods(S, a.f)).seaSpd + (L && L.trait === 'sea' ? 1 : 0);
  }
  Sim.landSpd = landSpd; Sim.seaSpd = seaSpd;

  // 軍勢の道：自国・味方の都市を通り、最後だけ敵の都市に入れる
  Sim.findPath = function (S, f, from, to, opt) {
    opt = opt || {};
    const Wd = W(), n = D.cities.length;
    const ls = opt.ls || 2, ss = opt.ss || 3;
    const dist = new Float64Array(n).fill(1e9), prev = new Int16Array(n).fill(-1), done = new Uint8Array(n);
    dist[from] = 0;
    for (;;) {
      let u = -1, best = 1e9;
      for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0 || u === to) break;
      done[u] = 1;
      if (u !== from) {
        const o = S.cities[u].o;
        if (!friendly(S, f, o)) continue;      // 敵や中立の都市は通りぬけない
      }
      for (const l of Wd.adj[u]) {
        const v = l.to; if (done[v]) continue;
        const o = S.cities[v].o;
        if (!friendly(S, f, o) && !(v === to && (hostile(S, f, o) || opt.anyTarget))) continue;
        const e = Wd.edges[l.e];
        const w = e.cost / (e.sea ? ss : ls);
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      }
    }
    if (dist[to] >= 1e9) return null;
    const path = [];
    for (let v = to; v !== from; v = prev[v]) path.unshift(v);
    return { path, turns: dist[to] };
  };
  Sim.order = function (S, aid, to) {
    const a = S.armies.find(x => x.id === aid);
    if (!a) return { ok: false, why: '?' };
    if (to === a.at) {
      // その場に止まる
      if (a.prog > 0 && a.path.length) { a.prog = 0; }
      a.path = []; a.goal = null;
      return { ok: true, stay: true };
    }
    const M = mods(S, a.f);
    const p = Sim.findPath(S, a.f, a.at, to, { ls: landSpd(S, a, M), ss: seaSpd(S, a, M) });
    if (!p) {
      const o = S.cities[to].o;
      if (!friendly(S, a.f, o) && !hostile(S, a.f, o)) return { ok: false, why: FD[o].n + 'とは戦争していない（通れない）', peace: o };
      return { ok: false, why: '道がない（敵や中立の国にふさがれている）' };
    }
    if (a.prog > 0 && a.path.length && p.path[0] !== a.path[0]) a.prog = 0;
    if (a.att != null && to !== a.att) a.att = null;
    a.path = p.path; a.goal = to;
    return { ok: true, turns: Math.ceil(p.turns - 1e-6), attack: hostile(S, a.f, S.cities[to].o) };
  };
  Sim.armyPos = function (S, a) {
    const Wd = W();
    if (a.path && a.path.length && a.prog > 0) {
      const e = Wd.edgeBetween(a.at, a.path[0]);
      if (e) { const p = Wd.edgePoint(e, Math.min(1, a.prog / e.cost), e.a !== a.at); return { x: p.x, y: p.y, ang: p.ang, sea: e.sea }; }
    }
    const p = Wd.cityPos[a.at];
    return { x: p.x, y: p.y, ang: a.ang || 0, sea: false };
  };

  // ======================================================================
  //  戦い
  // ======================================================================
  function sideFactor(S, uid, a, attacking, M, terr, port, enemyCav) {
    const u = U[uid];
    let x = attacking ? u.atk : u.def;
    if (uid === 'marine' && port) x *= u.terr.coast;
    else if (u.terr[terr]) x *= u.terr[terr];
    if (u.vs && u.vs.cav && enemyCav >= 0.25) x *= u.vs.cav;
    const L = a && a.lead ? pdef(S, a.lead) : null;
    x *= L ? 0.8 + L.lead / 250 : 0.8;
    if (L && L.trait === 'general') x *= 1.1;
    if (L && L.trait === 'cavalry' && D.CAV[uid]) x *= 1.15;
    if (M) x *= M.atk;
    if (attacking && a && a.viaSea && !u.sea && !(L && L.trait === 'sea')) x *= 0.75;
    return x;
  }
  const cavShare = list => { let c = 0, t = 0; for (const e of list) { t += e.k; if (e.u && D.CAV[e.u]) c += e.k; } return t > 0 ? c / t : 0; };

  // 見通し（画面と AI 用）：攻める側の力 / 守る側の力
  Sim.preview = function (S, f, arms, ci) {
    const c = S.cities[ci], g = c.o;
    const r = battleSetup(S, ci, arms, f, g);
    return { ratio: r.a0 / Math.max(0.01, r.d0), a: r.a0, d: r.d0, wall: r.wallEff, defK: r.defK, attK: r.attK, label: Sim.oddsLabel(r.a0 / Math.max(0.01, r.d0)) };
  };
  // 攻め先の国の軍勢のうち、T季節のうちに駆けつけられるもの（見通しの注意書き用）
  Sim.reinforcements = function (S, f, ci, T) {
    const g = S.cities[ci].o; if (g === 'free' || !S.fac[g]) return [];
    const Wd = W(), M = mods(S, g), p0 = Wd.cityPos[ci], out = [];
    for (const a of S.armies) {
      if (a.f !== g || (a.at === ci && !a.path.length)) continue;
      const q = Wd.cityPos[a.at];
      if (Math.hypot(q.x - p0.x, q.y - p0.y) > 9 * Math.max(1, T)) continue;
      const p = Sim.findPath(S, g, a.at, ci, { ls: Sim.landSpd(S, a, M), ss: Sim.seaSpd(S, a, M) });
      if (p && p.turns <= T + 0.01) out.push(a);
    }
    return out;
  };
  Sim.previewReinf = function (S, f, arms, ci, T) {
    const extra = Sim.reinforcements(S, f, ci, T);
    if (!extra.length) return null;
    const keep = extra.map(a => ({ a, at: a.at, path: a.path, prog: a.prog, att: a.att }));
    let r;
    try {
      for (const a of extra) { a.at = ci; a.path = []; a.prog = 0; a.att = null; }
      r = battleSetup(S, ci, arms, f, S.cities[ci].o);
    } finally { for (const k of keep) { k.a.at = k.at; k.a.path = k.path; k.a.prog = k.prog; k.a.att = k.att; } }
    const troops = extra.reduce((s, a) => s + Sim.armyTroops(a), 0);
    const ratio = r.a0 / Math.max(0.01, r.d0);
    return { ratio, label: Sim.oddsLabel(ratio), n: extra.length, troops };
  };
  Sim.oddsLabel = q => q >= 4 ? '圧倒' : q >= 1.8 ? '優勢' : q >= 1.1 ? 'やや有利' : q >= 0.8 ? '互角' : q >= 0.5 ? '劣勢' : '無謀';

  function battleSetup(S, ci, arms, f, g) {
    const c = S.cities[ci], Wd = W();
    const terr = Wd.cityTerr[ci], port = D.cities[ci].port;
    const MA = mods(S, f), MD = g !== 'free' ? mods(S, g) : null;
    const defArms = S.armies.filter(a => a.f === g && a.at === ci && a.att == null && !(a.path.length && a.prog > 0));
    const A = [], Dd = [];
    for (const a of arms) for (const u in a.u) if (a.u[u] > 0) A.push({ a, u, k: a.u[u] });
    for (const a of defArms) for (const u in a.u) if (a.u[u] > 0) Dd.push({ a, u, k: a.u[u] });
    Dd.push({ a: null, u: null, gar: true, k: c.gar });
    const cA = cavShare(A), cD = cavShare(Dd);
    for (const e of A) e.x = sideFactor(S, e.u, e.a, true, MA, terr, port, cD);
    for (const e of Dd) e.x = e.gar ? 1.15 * 0.95 * (MD ? MD.atk : 1) : sideFactor(S, e.u, e.a, false, MD, terr, port, cA);
    if (S.fac[f].food <= 0) for (const e of A) e.x *= 0.85;
    if (g !== 'free' && S.fac[g].food <= 0) for (const e of Dd) e.x *= 0.85;
    let wallEff = Math.max(0, c.wall - (c.sg && c.sg.f === f ? c.sg.t * 0.5 : 0));
    if (MA.gunpowder) wallEff *= 0.4;
    if (arms.some(a => a.lead && pdef(S, a.lead).trait === 'siege')) wallEff *= 0.7;
    let tk = 0, sk = 0; for (const e of A) { tk += e.k; if (U[e.u].siege) sk += e.k * U[e.u].siege; }
    if (tk > 0) wallEff *= 1 - sk / tk;
    const wallMul = 1 + 0.3 * wallEff;
    const pow = list => list.reduce((s, e) => s + e.k * e.x, 0);
    const a0 = pow(A), d0 = pow(Dd) * wallMul;
    return { A, Dd, defArms, wallMul, wallEff, a0, d0, attK: tk, defK: Dd.reduce((s, e) => s + e.k, 0), pow };
  }

  function applyLoss(list, dmg, mul) {
    let tk = 0, p = 0;
    for (const e of list) { tk += e.k; p += e.k * e.x; }
    if (tk <= 0) return 0;
    const avg = p * mul / tk;
    const loss = Math.min(tk, dmg / Math.max(0.05, avg));
    for (const e of list) e.k = Math.max(0, e.k - loss * e.k / tk);
    return loss;
  }

  function fight(S, ci, arms, f, ev) {
    const c = S.cities[ci], g = c.o;
    // 攻められたことを覚えておく（AI の猶予を解く）
    if (g !== 'free' && S.fac[g]) { const m = S.fac[g].mem; (m.hitBy = m.hitBy || {})[f] = S.turn; }
    const st = battleSetup(S, ci, arms, f, g);
    const { A, Dd, defArms, wallMul, pow } = st;
    const rnd = () => 0.85 + R(S) * 0.3;
    const aK0 = A.reduce((s, e) => s + e.k, 0), dK0 = Dd.reduce((s, e) => s + e.k, 0);
    const dArmK = Dd.reduce((s, e) => s + (e.gar ? 0 : e.k), 0);
    let result, rounds = [];
    if (!defArms.length && st.a0 >= st.d0 * 4) {
      result = 'surrender';
      for (const e of Dd) e.k = 0;
      for (const e of A) e.k *= 0.98;
      rounds.push({ pa: st.a0, pd: st.d0 });
    } else {
      for (const e of A) e.k0 = e.k;
      for (let r = 0; r < 3; r++) {
        const pa = pow(A), pd = pow(Dd) * wallMul;
        rounds.push({ pa, pd });
        if (pa < 0.01 || pd < 0.01) break;
        // 明らかに不利なら、攻め手は途中で退く
        if (r > 0 && pa < pd * 0.45) break;
        let dmgD = pa * 0.11 * rnd(), dmgA = pd * 0.11 * rnd();
        if (pa > pd * 3) dmgD *= 1.5;
        if (pd > pa * 3) dmgA *= 1.5;
        applyLoss(A, dmgA, 1);
        applyLoss(Dd, dmgD, wallMul);
      }
      // 退いた攻め手は3割は生きて帰る
      for (const e of A) { if (e.k < e.k0 * 0.3) e.k = e.k0 * 0.3; delete e.k0; }
      const pa1 = pow(A), pd1 = pow(Dd) * wallMul, dk1 = Dd.reduce((s, e) => s + e.k, 0);
      rounds.push({ pa: pa1, pd: pd1 });
      if (dk1 < 0.15 || pa1 >= pd1 * 1.6) result = 'win';
      else if (pa1 < pd1 * 0.75) result = 'lose';
      else result = 'siege';
    }
    // 兵の数を書きもどす
    for (const a of arms) a.u = {};
    for (const e of A) e.a.u[e.u] = Math.round(((e.a.u[e.u] || 0) + e.k) * 10) / 10;
    for (const a of defArms) a.u = {};
    for (const e of Dd) { if (e.gar) c.gar = e.k; else e.a.u[e.u] = Math.round(((e.a.u[e.u] || 0) + e.k) * 10) / 10; }
    const aK1 = A.reduce((s, e) => s + e.k, 0), dK1 = Dd.reduce((s, e) => s + e.k, 0);
    const rec = {
      ci, att: f, def: g, res: result, aK0, dK0, dArmK, nDefArms: defArms.length, aK1, dK1, wall: c.wall, wallEff: st.wallEff, terr: W().cityTerr[ci],
      aLead: arms.map(a => a.lead).filter(Boolean), dLead: defArms.map(a => a.lead).filter(Boolean), rounds,
      aArmies: arms.map(a => a.id), mine: f === S.player || g === S.player, turn: S.turn
    };
    const war = S.wars[key(f, g)];
    if (result === 'win' || result === 'surrender') {
      for (const a of defArms) { for (const u in a.u) a.u[u] = Math.round(a.u[u] * 0.7 * 10) / 10; retreat(S, a); }
      for (const a of arms) { a.att = null; a.viaSea = false; a.path = []; a.goal = null; }
      if (war) { war.lost = war.lost || {}; war.lost[g] = (war.lost[g] || 0) + 1; }
      capture(S, ci, f, ev, rec);
    } else if (result === 'lose') {
      for (const a of arms) { a.att = null; retreat(S, a); }
      c.sg = null;
    } else {
      c.sg = { f, t: (c.sg && c.sg.f === f ? c.sg.t : 0) + 1 };
      for (const a of arms) a.viaSea = false;
    }
    if (f === S.player) { if (result === 'win' || result === 'surrender') S.stats.battlesWon++; else if (result === 'lose') S.stats.battlesLost++; }
    if (g === S.player) { if (result === 'lose') S.stats.battlesWon++; else if (result === 'win' || result === 'surrender') S.stats.battlesLost++; }
    cleanupArmies(S, ev);
    return rec;
  }

  function retreat(S, a) {
    a.path = []; a.goal = null; a.prog = 0; a.att = null; a.viaSea = false;
    const ok = ci => friendly(S, a.f, S.cities[ci].o);
    if (a.from != null && a.from !== a.at && ok(a.from)) { a.at = a.from; return; }
    if (ok(a.at)) return;
    // 近い味方の都市へ
    const Wd = W(), n = D.cities.length, seen = new Uint8Array(n), q = [a.at]; seen[a.at] = 1;
    while (q.length) {
      const u = q.shift();
      for (const l of Wd.adj[u]) {
        if (seen[l.to]) continue; seen[l.to] = 1;
        if (ok(l.to)) { a.at = l.to; a.from = l.to; return; }
        q.push(l.to);
      }
    }
    a.u = {};   // 逃げ場がない
  }

  function cleanupArmies(S, ev) {
    for (let q = S.armies.length - 1; q >= 0; q--) {
      const a = S.armies[q];
      if (Sim.armyTroops(a) >= 0.1) continue;
      S.armies.splice(q, 1);
      if (a.lead && S.ppl[a.lead] && S.ppl[a.lead].alive) {
        const isRuler = S.fac[a.f] && S.fac[a.f].ruler === a.lead;
        if (R(S) < (isRuler ? 0.1 : 0.2)) {
          const nm = pdef(S, a.lead).n;
          personDies(S, a.lead, ev, '討ち死にした');
          if (ev) ev.push({ k: 'death', text: nm + '（' + FD[a.f].n + '）が討ち死にした', mine: a.f === S.player });
        }
      }
    }
  }

  function capture(S, ci, f, ev, rec) {
    const c = S.cities[ci], old = c.o;
    const e0 = Sim.cityEcon(S, ci);
    c.o = f; c.loyal = Math.min(c.loyal, 30); c.conq = 8; c.job = null; c.sg = null;
    c.gar = e0.garMax * 0.3;
    c.cul = Math.max(5, c.cul * 0.92);
    if (R(S) < 0.35) { const bs = c.bld.filter(Boolean); if (bs.length) { const b = bs[MM.randInt(S, bs.length)]; b.lv--; if (b.lv <= 0) c.bld[c.bld.indexOf(b)] = null; } }
    if (c.wall > 0 && R(S) < 0.3) c.wall--;
    // 交易路：この都市から出ていたものは止まる
    S.trades = S.trades.filter(r => r.a !== ci);
    // 略奪
    const loot = Math.round(15 + c.pop * 2.5);
    S.fac[f].gold += loot;
    if (old !== 'free' && S.fac[old]) S.fac[old].gold = Math.max(0, S.fac[old].gold - Math.round(loot * 0.5));
    if (rec) rec.loot = loot;
    if (f === S.player) S.stats.taken++;
    S.fac[f].peak = Math.max(S.fac[f].peak, Sim.cityCount(S, f));
    const big = D.cities[ci].pop >= 15 || (old !== 'free' && S.fac[old].cap === ci);
    const txt = FD[f].n + 'が' + D.cities[ci].n + 'を奪った' + (old !== 'free' ? '（もとは' + FD[old].n + '）' : '') + '。';
    logNews(S, txt, f, (f === S.player || old === S.player) ? 2 : (big ? 1 : 0), ci);
    if (old !== 'free' && S.fac[old]) {
      S.fac[old].lost++;
      if (S.fac[old].cap === ci) {
        const rest = S.cities.map((x, i) => i).filter(i => S.cities[i].o === old);
        if (rest.length) {
          rest.sort((a, b) => S.cities[b].pop - S.cities[a].pop);
          S.fac[old].cap = rest[0];
          for (const i of rest) S.cities[i].loyal = Math.max(5, S.cities[i].loyal - 10);
        }
      }
      if (Sim.cityCount(S, old) === 0) killFaction(S, old, f, ev, false);
    }
  }

  function killFaction(S, g, by, ev, peaceful) {
    const G = S.fac[g];
    if (!G.alive) return;
    G.alive = false;
    S.armies = S.armies.filter(a => a.f !== g);
    S.trades = S.trades.filter(r => r.f !== g);
    for (const k in S.wars) if (k.split('|').includes(g)) delete S.wars[k];
    for (const k in S.allies) if (k.split('|').includes(g)) delete S.allies[k];
    delete S.lord[g];
    for (const v in S.lord) if (S.lord[v] === g) delete S.lord[v];
    // 家臣の行方
    const r = by && by !== 'free' ? pdef(S, S.fac[by].ruler) : null;
    for (const id in S.ppl) {
      const p = S.ppl[id];
      if (p.f !== g || !p.alive) continue;
      if (by && by !== 'free' && (peaceful || R(S) < 0.25 + (r ? r.cha : 50) / 300)) {
        p.f = by;
        if (by === S.player && ev) ev.push({ k: 'talent', text: pdef(S, id).n + 'が' + FD[by].n + 'に仕えることになった', mine: true, pid: id });
      } else { p.f = null; p.gone = 1; }
    }
    const txt = peaceful ? FD[g].n + 'は' + FD[by].n + 'に併合された。' : FD[g].n + 'は滅んだ。';
    logNews(S, txt, g, 2);
    if (ev) ev.push({ k: 'fall', text: txt, f: g, mine: g === S.player || by === S.player });
    if (g === S.player && !peaceful) S.over = { kind: 'fall', turn: S.turn };
  }

  // ======================================================================
  //  交易路
  // ======================================================================
  // 交易の道：a から全都市への近さ（戦争中の国の都市は通れない。港があれば海路も）
  Sim.tradeDij = function (S, f, a) {
    const Wd = W(), n = D.cities.length;
    const seaOk = S.cities[a].port > 0;
    const dist = new Float64Array(n).fill(1e9), prev = new Int16Array(n).fill(-1), done = new Uint8Array(n);
    dist[a] = 0;
    for (;;) {
      let u = -1, best = 1e9;
      for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0 || best > TRADE_MAX) break;
      done[u] = 1;
      if (u !== a) { const ou = S.cities[u].o; if (ou !== 'free' && ou !== f && Sim.atWar(S, f, ou)) continue; }
      for (const l of Wd.adj[u]) {
        const v = l.to; if (done[v]) continue;
        const e = Wd.edges[l.e];
        if (e.sea && !seaOk) continue;
        if (dist[u] + e.cost < dist[v]) { dist[v] = dist[u] + e.cost; prev[v] = u; }
      }
    }
    return { dist, prev, a };
  };
  Sim.tradePath = function (S, f, a, b, dj) {
    dj = dj || Sim.tradeDij(S, f, a);
    if (dj.dist[b] >= 1e9 || dj.dist[b] > TRADE_MAX) return null;
    const tmp = [];
    for (let v = b; v !== a; v = dj.prev[v]) tmp.unshift(v);
    return { path: [a].concat(tmp), L: dj.dist[b] };
  };
  function routeIncome(S, f, a, b, L, M) {
    M = M || mods(S, f);
    const ownGoods = new Set(S.cities.map((c, i) => c.o === f ? D.cities[i].g : null).filter(Boolean));
    const gB = D.cities[b].g;
    const newF = gB && !ownGoods.has(gB) ? 1.3 : 1;
    const popF = 0.7 + Math.min(0.8, Math.sqrt(S.cities[a].pop + S.cities[b].pop) / 12);
    const dom = S.cities[b].o === f ? 0.6 : 1;
    return (1.5 + Math.sqrt(L) * 1.3) * newF * popF * M.trade * dom;
  }
  Sim.routeIncome = routeIncome;
  Sim.tradeFree = function (S, ci, M) {
    const c = S.cities[ci]; if (c.o === 'free') return 0;
    return Sim.cityEcon(S, ci, M).tslots - S.trades.filter(r => r.a === ci).length;
  };
  Sim.canTrade = function (S, f, a, b, M, dj) {
    const ca = S.cities[a], cb = S.cities[b];
    if (ca.o !== f) return { ok: false, why: '自分の都市から' };
    if (a === b) return { ok: false, why: '同じ都市' };
    if (Sim.tradeFree(S, a, M) <= 0) return { ok: false, why: '交易路の枠がない（市場か港が要る）' };
    if (S.trades.some(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))) return { ok: false, why: 'もう結んでいる' };
    const o = cb.o;
    if (o !== 'free' && o !== f && Sim.atWar(S, f, o)) return { ok: false, why: '戦争中の国とは交易できない' };
    if (o !== 'free' && o !== f && Sim.rel(S, f, o) < -20) return { ok: false, why: '関係が悪すぎる' };
    const p = Sim.tradePath(S, f, a, b, dj);
    if (!p) return { ok: false, why: '遠すぎるか、道がない' + (ca.port ? '' : '（港があれば海路も使える）') };
    const inc = routeIncome(S, f, a, b, p.L, M);
    return { ok: true, path: p.path, L: p.L, inc };
  };
  Sim.tradeTargets = function (S, f, a) {
    const M = mods(S, f), out = [];
    if (S.cities[a].o !== f || Sim.tradeFree(S, a, M) <= 0) return out;
    const dj = Sim.tradeDij(S, f, a);
    for (let b = 0; b < D.cities.length; b++) {
      if (b === a || dj.dist[b] > TRADE_MAX) continue;
      const c = Sim.canTrade(S, f, a, b, M, dj);
      if (c.ok) out.push({ b, inc: c.inc, L: c.L, path: c.path, g: D.cities[b].g, o: S.cities[b].o });
    }
    out.sort((x, y) => y.inc - x.inc);
    return out;
  };
  Sim.openTrade = function (S, f, a, b) {
    const c = Sim.canTrade(S, f, a, b);
    if (!c.ok) return c;
    S.trades.push({ f, a, b, path: c.path, L: c.L, inc: c.inc, t: S.turn });
    const o = S.cities[b].o;
    if (o !== 'free' && o !== f) Sim.addRel(S, f, o, 4);
    if (f === S.player) S.stats.routes++;
    return Object.assign(c, { ok: true });
  };
  Sim.closeTrade = function (S, f, idx) {
    const r = S.trades[idx]; if (!r || r.f !== f) return false;
    S.trades.splice(idx, 1); return true;
  };

  // ======================================================================
  //  学ぶ（文化の恵み）
  // ======================================================================
  Sim.canStudy = function (S, f, sp) {
    if (FD[f].sp === sp) return true;
    if (S.cities.some((c, ci) => c.o === f && D.cities[ci].sp === sp)) return true;
    for (const r of S.trades) {
      if (r.f === f && D.cities[r.b].sp === sp) return true;
      if (S.cities[r.b].o === f && D.cities[r.a].sp === sp) return true;
    }
    return false;
  };
  Sim.setFocus = function (S, f, sp) { if (!Sim.canStudy(S, f, sp)) return false; S.fac[f].focus = sp; return true; };
  function autoFocus(S, f) {
    const F = S.fac[f];
    if (Sim.canStudy(S, f, F.focus) && (F.prog[F.focus] || 0) < D.TIERS[2]) return F.focus;
    let best = null, bp = -1;
    for (const sp of D.spheres) {
      if (!Sim.canStudy(S, f, sp.id)) continue;
      const p = F.prog[sp.id] || 0; if (p >= D.TIERS[2]) continue;
      if (p > bp) { bp = p; best = sp.id; }
    }
    return best;
  }

  // ======================================================================
  //  称号
  // ======================================================================
  function titleOf(S, f) {
    const nc = Sim.cityCount(S, f), ng = Sim.goods(S, f).size, nb = Sim.boons(S, f);
    let t = 0;
    for (let q = 1; q < D.titles.length; q++) {
      const n = D.titles[q].need;
      if (nc >= (n.cities || 0) && ng >= (n.goods || 0) && nb >= (n.boons || 0)) t = q; else break;
    }
    return t;
  }
  Sim.titleOf = titleOf;
  Sim.titleNeeds = function (S, f) {
    const F = S.fac[f], q = F.title + 1;
    if (q >= D.titles.length) return null;
    const n = D.titles[q].need;
    const have = { cities: Sim.cityCount(S, f), goods: Sim.goods(S, f).size, boons: Sim.boons(S, f) };
    return { title: D.titles[q].n, need: n, have };
  };

  // ======================================================================
  //  人の生き死に
  // ======================================================================
  function personDies(S, id, ev, how) {
    const p = S.ppl[id]; if (!p || !p.alive) return;
    p.alive = false;
    const f = p.f;
    for (const a of S.armies) if (a.lead === id) a.lead = null;
    if (f && S.fac[f] && S.fac[f].alive && S.fac[f].ruler === id) succession(S, f, id, ev, how);
  }
  function succession(S, f, dead, ev, how) {
    const F = S.fac[f];
    const d = pdef(S, dead);
    let h = d.heir && S.ppl[d.heir] && S.ppl[d.heir].alive && S.ppl[d.heir].f === f ? d.heir : null;
    if (!h) {
      const offs = Sim.officers(S, f).filter(id => id !== dead);
      offs.sort((a, b) => { const x = pdef(S, a), y = pdef(S, b); return (y.pol + y.cha + y.lead * 0.5) - (x.pol + x.cha + x.lead * 0.5); });
      h = offs[0] || genPerson(S, f, FD[f].sp);
    }
    F.ruler = h;
    S.ppl[h].f = f;
    const txt = d.n + '（' + FD[f].n + '）が' + (how || '世を去った') + '。' + pdef(S, h).n + 'が跡を継いだ。';
    logNews(S, txt, f, f === S.player ? 2 : (FD[f].play ? 1 : 0));
    if (ev) ev.push({ k: 'ruler', text: txt, f, mine: f === S.player, pid: h });
    // 代がわりで家中が揺れる
    S.cities.forEach(c => { if (c.o === f) c.loyal = Math.max(5, c.loyal - 6); });
  }

  function stepPeople(S, ev) {
    const y = year(S), se = S.turn % 4;
    for (const id in S.ppl) {
      const p = S.ppl[id]; if (!p.alive || p.gone) continue;
      const d = pdef(S, id);
      const ds = MM.hashStr(id) % 4;
      if (y > d.die || (y === d.die && se >= ds)) {
        const nm = d.n, f = p.f;
        const isRuler = f && S.fac[f] && S.fac[f].ruler === id;
        personDies(S, id, ev);
        if (!isRuler && f === S.player) ev.push({ k: 'death', text: nm + 'が世を去った', mine: true });
      }
    }
    // 在野の人材
    for (const p of D.people) {
      const st = S.ppl[p.id];
      if (st.f || !st.alive || st.gone || !p.city) continue;
      if (y < p.from || p.born + 15 > y) continue;
      const ci = W().cityIdx[p.city];
      const o = S.cities[ci].o;
      if (o === 'free') continue;
      const F = S.fac[o];
      const r = pdef(S, F.ruler);
      const ch = 0.18 + lvOf(S.cities[ci], 'academy') * 0.15 + (r.cha - 50) / 300 + (o === S.player ? 0.05 : -0.08);
      if (R(S) < ch) {
        st.f = o;
        if (o === S.player) {
          S.stats.talents++;
          ev.push({ k: 'talent', text: p.n + 'が' + D.cities[ci].n + 'で仕官を願い出た', mine: true, pid: p.id, ci });
        }
        logNews(S, p.n + 'が' + FD[o].n + 'に仕えた。', o, o === S.player ? 2 : 0, ci);
      }
    }
    // 人が少ない国には新しい人が育つ
    for (const f in S.fac) {
      const F = S.fac[f]; if (!F.alive) continue;
      const n = Sim.officers(S, f).length;
      const want = 3 + Math.floor(Sim.cityCount(S, f) / 4);
      if (n < want && R(S) < 0.12) {
        const id = genPerson(S, f, FD[f].sp, { mil: R(S) < 0.6 });
        if (f === S.player) ev.push({ k: 'talent', text: pdef(S, id).n + 'が家中で頭角をあらわした', mine: true, pid: id });
      }
    }
  }

  // ======================================================================
  //  出来事（史実の節目と、ちいさな偶然）
  // ======================================================================
  function stepHistory(S, ev) {
    const y = year(S), se = S.turn % 4;
    const H = S.hist || (S.hist = {});
    const alive = f => S.fac[f] && S.fac[f].alive;
    const once = (id, cond, fn) => { if (!H[id] && cond) { H[id] = 1; fn(); } };
    once('otrar', y === 1218 && se === 2 && alive('mongol') && alive('khwarazm') && !Sim.atWar(S, 'mongol', 'khwarazm'), () => {
      const txt = 'オトラルで、モンゴルから来た隊商が殺され、品が奪われた。';
      logNews(S, txt, 'khwarazm', 2);
      ev.push({ k: 'hist', text: txt, mine: S.player === 'mongol' || S.player === 'khwarazm' });
      Sim.addRel(S, 'mongol', 'khwarazm', -60);
      if (S.player !== 'mongol' && S.player !== 'khwarazm') startWar(S, 'mongol', 'khwarazm', ev);
    });
    once('uyghur', y === 1209 && se === 0 && alive('mongol') && alive('uyghur') && S.player !== 'uyghur' && !Sim.atWar(S, 'mongol', 'uyghur') && Sim.cityCount(S, 'uyghur') > 0, () => {
      const txt = '天山ウイグルの王バルチュクが西遼の代官を斬り、モンゴルに帰順した。';
      logNews(S, txt, 'uyghur', 2);
      ev.push({ k: 'hist', text: txt, mine: S.player === 'mongol' });
      makeVassal(S, 'uyghur', 'mongol', ev);
      Sim.addRel(S, 'uyghur', 'qarakhitai', -40);
    });
    once('navas', y === 1212 && se === 1 && alive('castile') && alive('almohad'), () => {
      const txt = 'イベリアの王たちが手を結び、ムワッヒド朝に挑もうとしている。';
      logNews(S, txt, 'castile', 1);
      ev.push({ k: 'hist', text: txt, mine: S.player === 'castile' || S.player === 'almohad' });
      if (S.player !== 'castile' && S.player !== 'almohad' && !Sim.atWar(S, 'castile', 'almohad')) startWar(S, 'castile', 'almohad', ev);
    });
    once('magna', y === 1215 && se === 1 && alive('england'), () => {
      const txt = 'イングランドの諸侯がジョン王に大憲章（マグナ・カルタ）を認めさせた。';
      logNews(S, txt, 'england', 1);
      ev.push({ k: 'hist', text: txt, mine: S.player === 'england' });
      S.cities.forEach(c => { if (c.o === 'england') c.loyal = Math.max(5, c.loyal - 10); });
    });
    once('fifth', y === 1217 && se === 2 && alive('ayyubid') && alive('jerusalem'), () => {
      const txt = '第5回十字軍がアッコンに集まり、エジプトをめざしている。';
      logNews(S, txt, 'jerusalem', 1);
      ev.push({ k: 'hist', text: txt, mine: S.player === 'ayyubid' || S.player === 'jerusalem' });
      const ac = S.armies.find(a => a.f === 'jerusalem');
      const ci = S.fac.jerusalem.cap;
      if (ac) { ac.u.knight = (ac.u.knight || 0) + 6; ac.u.infantry = (ac.u.infantry || 0) + 8; }
      else newArmy(S, 'jerusalem', ci, { knight: 6, infantry: 8 }, null);
      if (!Sim.atWar(S, 'ayyubid', 'jerusalem') && S.player !== 'jerusalem' && S.player !== 'ayyubid') startWar(S, 'jerusalem', 'ayyubid', ev);
    });
    once('zen', y === 1211 && alive('kamakura'), () => {
      const txt = '栄西が『喫茶養生記』を記し、茶と禅の心が武家に広まっていく。';
      logNews(S, txt, 'kamakura', 0);
      if (S.player === 'kamakura') { S.fac.kamakura.prog.wa = (S.fac.kamakura.prog.wa || 0) + 8; ev.push({ k: 'hist', text: txt + '（和の学び+8）', mine: true }); }
    });
    once('univ', y === 1209 && alive('france'), () => {
      const txt = 'パリやオックスフォードで、学ぶ者たちの組合（大学）が形をなしはじめた。';
      logNews(S, txt, 'france', 0);
      for (const f of ['france', 'england']) if (alive(f)) S.fac[f].prog.europe = (S.fac[f].prog.europe || 0) + 6;
      if (S.player === 'france' || S.player === 'england') ev.push({ k: 'hist', text: txt + '（欧州の学び+6）', mine: true });
    });
    once('jochi', y === 1222 && alive('mongol') && Sim.cityCount(S, 'mongol') >= 12, () => {
      const txt = 'モンゴルの将たちがカフカスを越え、草原の西へ偵察に向かった。';
      logNews(S, txt, 'mongol', 1);
      ev.push({ k: 'hist', text: txt, mine: S.player === 'kipchak' || S.player === 'rus' || S.player === 'georgia' });
    });

    // ちいさな偶然（各国）
    for (const f in S.fac) {
      const F = S.fac[f]; if (!F.alive) continue;
      if (R(S) > 0.06) continue;
      const own = S.cities.map((c, i) => i).filter(i => S.cities[i].o === f);
      if (!own.length) continue;
      const ci = own[MM.randInt(S, own.length)], c = S.cities[ci];
      const k = MM.randInt(S, 5);
      let txt = null;
      if (k === 0) { const v = Math.round(10 + c.pop * 0.5); F.food += v; txt = D.cities[ci].n + 'で豊作。兵糧+' + v; }
      else if (k === 1 && c.pop > 3) { c.pop *= 0.92; txt = D.cities[ci].n + 'で疫病がはやり、人がへった'; }
      else if (k === 2) { c.cul = Math.min(100, c.cul + 4); txt = D.cities[ci].n + 'に旅の学者が立ちよった。文化+4'; }
      else if (k === 3) { const v = Math.round(8 + c.pop * 0.6); F.gold += v; txt = D.cities[ci].n + 'に遠くの商人が来た。金+' + v; }
      else if (k === 4) { c.loyal = Math.max(5, c.loyal - 8); txt = D.cities[ci].n + 'で役人の不正が露見した。民心−8'; }
      if (txt && f === S.player) ev.push({ k: 'luck', text: txt, mine: true, ci });
    }
  }

  // ======================================================================
  //  季節を進める
  // ======================================================================
  Sim.endTurn = function (S) {
    if (S.over && !S.endless) return null;
    const ev = []; S._ev = ev;
    const res = { turn: S.turn, ev, moves: [], battles: [], titles: [] };
    // 前の季節の関係（外交の帳面で増減を見せる）
    S.relPrev = {};
    for (const g in S.fac) if (g !== S.player) S.relPrev[g] = Sim.rel(S, S.player, g);
    // 0. 返事をしなかった申し出は断ったことに
    for (const p of S.pending.slice()) Sim.answer(S, p.id, false, ev);
    S.pending = [];
    // 1. AI の国が動く
    if (MM.AI) for (const f in S.fac) if (f !== S.player && S.fac[f].alive) MM.AI.turn(S, f);
    // 2. 行軍
    stepMovement(S, res);
    // 3. 戦い
    stepBattles(S, res, ev);
    // 4. 内政
    stepEconomy(S, ev);
    // 5. 交易路の見なおし
    stepTrade(S, ev);
    // 6. 間柄のうつろい
    stepDiplomacy(S, ev);
    // 7. 人
    stepPeople(S, ev);
    // 8. 出来事
    stepHistory(S, ev);
    // 9. 称号
    for (const f in S.fac) {
      const F = S.fac[f]; if (!F.alive) continue;
      const t = titleOf(S, f);
      if (t > F.title) {
        F.title = t;
        const txt = FD[f].n + 'が「' + D.titles[t].n + '」とよばれるようになった。';
        logNews(S, txt, f, f === S.player ? 2 : (t >= 3 ? 1 : 0));
        if (f === S.player) { ev.push({ k: 'title', text: txt, mine: true, title: t }); res.titles.push(t); }
      }
      F.peak = Math.max(F.peak, Sim.cityCount(S, f));
    }
    // 10. 次の季節へ
    S.turn++;
    for (const f in S.fac) { const F = S.fac[f]; if (F.alive) F.env = envoys(S, f); }
    S.cities.forEach(c => { c.rec = 0; });
    // 11. 終わりの判定
    if (!S.over) {
      if (!S.fac[S.player].alive) S.over = { kind: 'fall', turn: S.turn };
      else if (S.fac[S.player].title >= 4) S.over = { kind: 'world', turn: S.turn };
      else if (S.turn >= D.END_TURN && !S.endless) S.over = { kind: 'time', turn: S.turn };
    }
    delete S._ev;
    return res;
  };

  function stepMovement(S, res) {
    const Wd = W();
    const moving = S.armies.filter(a => a.path && a.path.length);
    const track = new Map();
    for (const a of moving) track.set(a.id, [Sim.armyPos(S, a)]);
    const spd = new Map();
    for (const a of moving) { const M = mods(S, a.f); spd.set(a.id, [landSpd(S, a, M), seaSpd(S, a, M)]); }
    for (let t = 0; t < TICKS; t++) {
      for (const a of moving) {
        if (a.path.length) {
          const nxt = a.path[0];
          const e = Wd.edgeBetween(a.at, nxt);
          if (!e) { a.path = []; a.prog = 0; }
          else {
            const sp = spd.get(a.id);
            a.prog += (e.sea ? sp[1] : sp[0]) / TICKS;
            if (a.prog >= e.cost) {
              const prev = a.at, o = S.cities[nxt].o;
              a.prog = 0;
              const p0 = Wd.cityPos[prev], p1 = Wd.cityPos[nxt];
              a.ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
              if (friendly(S, a.f, o)) { a.from = prev; a.at = nxt; a.path.shift(); a.viaSea = e.sea; if (!a.path.length) a.goal = null; }
              else if (hostile(S, a.f, o)) { a.from = prev; a.at = nxt; a.path = []; a.goal = null; a.att = nxt; a.viaSea = e.sea; }
              else { a.path = []; a.goal = null; }
            }
          }
        }
        track.get(a.id).push(Sim.armyPos(S, a));
      }
    }
    for (const a of moving) res.moves.push({ id: a.id, f: a.f, pts: track.get(a.id) });
  }

  function stepBattles(S, res, ev) {
    const groups = new Map();
    for (const a of S.armies) {
      if (a.att == null) continue;
      if (!groups.has(a.att)) groups.set(a.att, new Map());
      const g = groups.get(a.att);
      if (!g.has(a.f)) g.set(a.f, []);
      g.get(a.f).push(a);
    }
    S.cities.forEach((c, ci) => { if (c.sg && !groups.has(ci)) c.sg = null; });
    const cis = [...groups.keys()].sort((x, y) => x - y);
    for (const ci of cis) {
      for (const [f, arms] of groups.get(ci)) {
        const c = S.cities[ci];
        if (!S.fac[f].alive) continue;
        const live = arms.filter(a => S.armies.includes(a) && Sim.armyTroops(a) > 0.05);
        if (!live.length) continue;
        if (c.o === f || friendly(S, f, c.o)) { live.forEach(a => { a.att = null; }); continue; }
        if (!hostile(S, f, c.o)) { live.forEach(a => { a.att = null; retreat(S, a); }); continue; }
        const r = fight(S, ci, live, f, ev);
        res.battles.push(r);
      }
    }
  }

  function stepEconomy(S, ev) {
    const Mc = {};
    for (const f in S.fac) if (S.fac[f].alive) Mc[f] = mods(S, f);
    // 国ごとの収支
    for (const f in S.fac) {
      const F = S.fac[f]; if (!F.alive) continue;
      const inc = Sim.income(S, f, Mc[f]);
      F.gold += inc.gold; F.food += inc.food;
      F.lastInc = { gold: Math.round(inc.gold), food: Math.round(inc.food), learn: Math.round(inc.learn * 10) / 10, trade: Math.round(inc.trade) };
      if (F.food < 0) {
        F.food = 0;
        for (const a of S.armies) if (a.f === f) for (const u in a.u) a.u[u] = Math.round(a.u[u] * 0.93 * 10) / 10;
        if (f === S.player) ev.push({ k: 'warn', text: '兵糧が尽きた。兵の一部が逃げだした（農地・牧場を建てるか、兵をへらそう）', mine: true });
      }
      if (F.gold < 0) {
        F.gold = 0;
        for (const a of S.armies) if (a.f === f) for (const u in a.u) a.u[u] = Math.round(a.u[u] * 0.96 * 10) / 10;
        if (f === S.player) ev.push({ k: 'warn', text: '金が尽き、給金を払えない兵が去った', mine: true });
      }
      // 学ぶ
      const sp = autoFocus(S, f);
      if (sp) {
        if (sp !== F.focus) {
          if (f === S.player) ev.push({ k: 'learn', text: (Sim.canStudy(S, f, F.focus) ? SPH[F.focus].n + 'の恵みをすべて得た。' : SPH[F.focus].n + 'の文化に触れられなくなった。') + '学びは「' + SPH[sp].n + '」へ移った（文化の帳面で選びなおせる）', mine: true });
          F.focus = sp;
        }
        const before = bl(S, f, sp);
        F.prog[sp] = (F.prog[sp] || 0) + inc.learn;
        const after = bl(S, f, sp);
        if (after > before) {
          const b = SPH[sp].boons[after - 1];
          const txt = FD[f].n + 'が' + SPH[sp].n + 'の恵み「' + b.n + '」を身につけた。';
          logNews(S, txt, f, f === S.player ? 2 : 0);
          if (f === S.player) ev.push({ k: 'boon', text: txt, mine: true, sp, tier: after, boon: b });
        }
      }
      // 臣従の年季
      if (S.lord[f]) S.vasT[f] = (S.vasT[f] || 0) + 1;
    }
    // 都市ごと
    S.cities.forEach((c, ci) => {
      const M = c.o !== 'free' ? Mc[c.o] : null;
      const e = Sim.cityEcon(S, ci, M || null);
      // 普請
      if (c.job && !c.sg) { c.job.left--; if (c.job.left <= 0) finishJob(S, ci, ev); }
      // 人口
      const g = M ? M.grow : 1;
      if (c.pop < e.cap) c.pop = Math.min(e.cap, c.pop + c.pop * 0.012 * g * (c.loyal >= 40 ? 1 : 0.3) + 0.02);
      else c.pop = Math.max(e.cap, c.pop * 0.98);
      // 文化
      c.cul = Math.min(100, c.cul + e.dcul);
      // 民心
      c.loyal += (e.loyT - c.loyal) * 0.25;
      if (c.conq > 0) c.conq--;
      // 守備兵
      if (!c.sg) c.gar = Math.min(e.garMax, c.gar + e.garMax * 0.2);
      else c.gar *= 0.9;
      // 反乱
      if (c.o !== 'free' && c.loyal < 15 && c.gar < e.garMax * 0.6 && !S.armies.some(a => a.at === ci && a.f === c.o) && R(S) < 0.12 && S.fac[c.o].cap !== ci) {
        const old = c.o;
        c.o = 'free'; c.loyal = 50; c.conq = 0; c.job = null;
        S.trades = S.trades.filter(r => r.a !== ci);
        const txt = D.cities[ci].n + 'で反乱がおき、' + FD[old].n + 'から離れた。';
        logNews(S, txt, old, old === S.player ? 2 : 0, ci);
        if (old === S.player) ev.push({ k: 'revolt', text: txt + '（民心が低い都市には寺院を）', mine: true, ci });
        if (Sim.cityCount(S, old) === 0) killFaction(S, old, null, ev, false);
      }
    });
  }

  function stepTrade(S, ev) {
    const keep = [];
    for (const r of S.trades) {
      const ca = S.cities[r.a];
      if (ca.o !== r.f || !S.fac[r.f] || !S.fac[r.f].alive) continue;
      const o = S.cities[r.b].o;
      if (o !== 'free' && o !== r.f && Sim.atWar(S, r.f, o)) {
        if (r.f === S.player) ev.push({ k: 'trade', text: D.cities[r.a].n + '→' + D.cities[r.b].n + 'の交易路は戦で途絶えた', mine: true });
        continue;
      }
      const p = Sim.tradePath(S, r.f, r.a, r.b);
      if (!p) {
        if (r.f === S.player) ev.push({ k: 'trade', text: D.cities[r.a].n + '→' + D.cities[r.b].n + 'の交易路は道をふさがれて途絶えた', mine: true });
        continue;
      }
      r.path = p.path; r.L = p.L;
      r.inc = routeIncome(S, r.f, r.a, r.b, p.L);
      if (o !== 'free' && o !== r.f) Sim.addRel(S, r.f, o, 1, 60);
      keep.push(r);
    }
    // 枠をこえた交易路（市場がこわれた等）は新しいものから外す
    const count = {};
    S.trades = keep.filter(r => {
      count[r.a] = (count[r.a] || 0) + 1;
      return count[r.a] <= Sim.cityEcon(S, r.a).tslots;
    });
  }

  function stepDiplomacy(S, ev) {
    const fs = Object.keys(S.fac).filter(f => S.fac[f].alive);
    const big = fs.filter(f => Sim.cityCount(S, f) >= 14);
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
      const a = fs[i], b = fs[j], k = key(a, b);
      let v = S.rel[k] || 0;
      if (S.wars[k]) { S.wars[k].t++; v = Math.min(v, -40); }
      else if (S.allies[k]) v = Math.min(80, v + 1);
      else if (S.lord[a] === b || S.lord[b] === a) v = Math.min(75, v + 1);
      else if (v > 0) v -= 1; else if (v < 0) v += 1;
      if (v !== 0 || S.rel[k]) S.rel[k] = v;
      if (S.truce[k]) { S.truce[k]--; if (S.truce[k] <= 0) delete S.truce[k]; }
    }
    // 大国への警戒
    for (const g of big) for (const f of fs) if (f !== g && !Sim.allied(S, f, g) && S.lord[f] !== g && R(S) < 0.5) Sim.addRel(S, f, g, -1);
  }

  // ======================================================================
  //  申し出への返事（AI → 遊ぶ人）
  // ======================================================================
  Sim.propose = function (S, from, kind, extra) {
    if (S.pending.some(p => p.from === from && p.kind === kind)) return;
    const F = FD[from];
    const text = {
      ally: F.n + 'が同盟を申しこんできた。',
      peace: F.n + 'が和睦を申し出てきた。',
      tribute: F.n + 'が臣従を求めてきた。従えば収入の4分の1を貢ぐことになる。断れば攻めてくるかもしれない。',
      gift: F.n + 'から贈り物が届いた。'
    }[kind];
    S.pending.push(Object.assign({ id: S.nid++, kind, from, text }, extra || {}));
  };
  Sim.answer = function (S, pid, yes, ev) {
    const i = S.pending.findIndex(p => p.id === pid);
    if (i < 0) return null;
    const p = S.pending[i]; S.pending.splice(i, 1);
    ev = ev || S._ev || [];
    const me = S.player, g = p.from;
    if (!S.fac[g] || !S.fac[g].alive) return null;
    if (p.kind === 'ally') {
      if (yes && !Sim.atWar(S, me, g)) { S.allies[key(me, g)] = 1; Sim.addRel(S, me, g, 10); logNews(S, FD[me].n + 'と' + FD[g].n + 'が同盟を結んだ。', me, 2); return '同盟を結んだ'; }
      Sim.addRel(S, me, g, -5); return 'ことわった';
    }
    if (p.kind === 'peace') {
      if (yes) { endWar(S, me, g, ev); return '和睦した'; }
      return 'ことわった';
    }
    if (p.kind === 'tribute') {
      if (yes) { makeVassal(S, me, g, ev); return '臣従した'; }
      Sim.addRel(S, me, g, -15);
      S.fac[g].mem.refused = S.turn;
      return 'ことわった';
    }
    if (p.kind === 'join') {
      if (yes) { if (S.fac[p.vs] && S.fac[p.vs].alive) startWar(S, me, p.vs, ev); Sim.addRel(S, me, g, 8); return '参戦した'; }
      delete S.allies[key(me, g)]; Sim.addRel(S, me, g, -30);
      logNews(S, FD[me].n + 'は' + FD[g].n + 'の求めに応じず、同盟は切れた。', me, 1);
      return '同盟が切れた';
    }
    return null;
  };

  // ======================================================================
  //  道しるべ（つぎにすると良いこと）
  // ======================================================================
  Sim.hints = function (S) {
    const f = S.player, F = S.fac[f], M = mods(S, f);
    const out = [];
    const own = S.cities.map((c, i) => i).filter(i => S.cities[i].o === f);
    const idleCities = own.filter(i => !S.cities[i].job && !S.cities[i].sg);
    // 施設
    if (idleCities.length) {
      let best = null;
      for (const ci of idleCities) for (const b of D.buildings) {
        const c = Sim.canBuild(S, f, ci, b.id, M);
        if (c.ok && (!best || S.cities[ci].pop > S.cities[best.ci].pop)) best = { ci, b };
      }
      if (best && S.turn < 6) out.push({ text: D.cities[best.ci].n + 'に施設を建てよう（都市をクリック）', ci: best.ci, k: 'build' });
    }
    // 交易路
    const tci = own.find(ci => Sim.tradeFree(S, ci, M) > 0);
    if (tci !== undefined) out.push({ text: D.cities[tci].n + 'から交易路をひらける（収入と新しい品）', ci: tci, k: 'trade' });
    else if (!own.some(ci => lvOf(S.cities[ci], 'market') > 0 || S.cities[ci].port > 0)) out.push({ text: '市場か港を建てると交易路をひらける', k: 'trade' });
    // 足りない品
    const wantU = D.units.find(u => u.sp === FD[f].sp);
    if (wantU) { const miss = wantU.req.find(g => !M.goods.has(g)); if (miss) out.push({ text: wantU.n + 'を募るには' + GOOD[miss].n + 'が要る（産地を取るか交易で）', k: 'goods', g: miss }); }
    // 兵糧
    if (F.lastInc && F.lastInc.food < 0) out.push({ text: '兵糧が減っている。農地・牧場を建てよう', k: 'food' });
    // 学び
    const sp = autoFocus(S, f);
    if (sp && sp !== F.focus) out.push({ text: '学ぶ文化を選びなおそう', k: 'learn' });
    // 称号
    const tn = Sim.titleNeeds(S, f);
    if (tn) {
      const n = tn.need, h = tn.have, parts = [];
      if (n.cities && h.cities < n.cities) parts.push('都市' + h.cities + '/' + n.cities);
      if (n.goods && h.goods < n.goods) parts.push('品' + h.goods + '/' + n.goods);
      if (n.boons && h.boons < n.boons) parts.push('恵み' + h.boons + '/' + n.boons);
      out.push({ text: '「' + tn.title + '」まで：' + parts.join('・'), k: 'title' });
    }
    // 広げる手（都市が足りないとき）：説得できる独立都市、臣従を求められる国
    if (tn && tn.need.cities && tn.have.cities < tn.need.cities && F.env > 0) {
      const pc = own.length ? S.cities.map((c, i) => i).find(i => S.cities[i].o === 'free' && Sim.canPersuade(S, f, i).chance !== undefined && W().adj[i].some(l => S.cities[l.to].o === f)) : undefined;
      if (pc !== undefined) out.push({ text: D.cities[pc].n + '（独立）は使者の説得で仲間にできる', ci: pc, k: 'expand' });
      else {
        for (const g in S.fac) {
          if (g === f || !S.fac[g].alive || S.lord[g] === f) continue;
          const cd = Sim.canDiplo(S, f, g, 'tribute');
          if (cd.ok && cd.accept) { out.push({ text: FD[g].n + 'に臣従を求められる（外交）。臣従させた国は、のちに併合できる', k: 'diplo' }); break; }
        }
      }
    }
    // 金があまっているとき
    if (F.gold >= 500 && Sim.canPatron(S, f).ok) out.push({ text: '金がたまっている。学者を招いて学問を進められる（文化）', k: 'learn' });
    // 迫る敵（2件まで）
    const seen = new Set();
    for (const a of S.armies) {
      if (a.f === f || !Sim.atWar(S, f, a.f)) continue;
      const tgt = a.path.length ? a.path[a.path.length - 1] : a.att;
      if (tgt != null && S.cities[tgt].o === f && !seen.has(tgt)) {
        seen.add(tgt);
        out.unshift({ text: FD[a.f].n + 'の軍勢が' + D.cities[tgt].n + 'に迫っている！', ci: tgt, k: 'threat' });
        if (seen.size >= 2) break;
      }
    }
    return out.slice(0, 5);
  };

  // ======================================================================
  //  点数とおわり
  // ======================================================================
  Sim.score = function (S, f) {
    const nc = Sim.cityCount(S, f);
    const pop = S.cities.reduce((s, c) => s + (c.o === f ? c.pop : 0), 0);
    const ng = Sim.goods(S, f).size, nb = Sim.boons(S, f);
    const nr = S.trades.filter(r => r.f === f).length;
    const cul = S.cities.reduce((s, c) => s + (c.o === f ? c.cul : 0), 0);
    const nm = S.cities.reduce((s, c) => s + (c.o === f && c.mon ? 1 : 0), 0);
    return {
      total: Math.round(nc * 10 + pop * 0.6 + ng * 12 + nb * 15 + S.fac[f].title * 60 + nr * 6 + cul * 0.05 + nm * 40),
      nc, pop, ng, nb, nr, cul, nm
    };
  };
  Sim.ranking = function (S) {
    return Object.keys(S.fac).filter(f => S.fac[f].alive).map(f => ({ f, s: Sim.score(S, f).total, nc: Sim.cityCount(S, f) })).sort((a, b) => b.s - a.s);
  };

  // ---------- 保存 ----------
  Sim.save = S => JSON.stringify(S);
  Sim.load = str => { const S = JSON.parse(str); if (!S || S.v !== 1) throw new Error('save version'); return S; };
})(typeof window !== 'undefined' ? window : globalThis);
