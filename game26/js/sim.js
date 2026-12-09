// REALMFORGE IV — REALMS ／ 世界のルール（画面なし。node でも動く）
// 状態 S はただの JSON。乱数も S の中に持つので、保存・再現ができる。
(function (G) {
  'use strict';
  const RF4 = G.RF4 = G.RF4 || {};
  const D = RF4.data;
  const { GOODS, GOOD_IDS, LEVELS, UPGRADE, BUILDINGS, WALL_MUL, FACTIONS, FACTION_IDS, CITIES, CITY_IDS, EDGES, ADJ, SPEED, MONTH } = D;

  // ---------------------------------------------------------------- 乱数・小物
  function rnd(S) {
    S.rs = (S.rs + 0x6D2B79F5) | 0;
    let t = S.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pk = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  const r1 = v => Math.round(v * 10) / 10;
  const f1 = v => Math.floor(v * 10) / 10;   // 倍率の表示は切り捨て（2.5と出ていれば2.5以上）
  const fname = f => FACTIONS[f].short;
  const cname = c => CITIES[c].name;

  function news(S, txt, kind, cities, imp) {
    S.news.unshift({ d: S.day, k: kind || 'info', t: txt, c: cities || [], imp: imp || 1 });
    if (S.news.length > 80) S.news.length = 80;
    // 年代記（結末の画面に出す）
    if ((imp || 1) >= 3) { if (!S.chron) S.chron = []; S.chron.push({ d: S.day, t: txt }); if (S.chron.length > 60) S.chron.splice(0, S.chron.length - 60); }
  }
  function ev(S, o) {
    S.ev.push(o);
    if (S.ev.length > 300) S.ev.splice(0, S.ev.length - 300);
  }

  // ---------------------------------------------------------------- 新しい世界
  function newGame(seed) {
    seed = (seed == null ? (Date.now() % 100000) : seed) | 0;
    const S = {
      v: 1, seed, rs: seed * 2654435761 | 0, day: 0, nextId: 1,
      f: {}, c: {}, rel: {}, war: {}, ally: {}, truce: {},
      routes: [], armies: [], reqs: [], tasks: [],
      known: {}, unlock: { build: false, gift: false, war: false, ally: false, crown: false },
      seen: {}, news: [], ev: [],
      stats: { trips: 0, tradeGold: 0, bigDeals: 0, captures: 0, sieges: 0, battlesLost: 0, alliances: 0, vassals: 0, gifts: 0, maxTroops: 3, reqDone: 0, warsDeclared: 0, upgrades: 0 },
      council: null, phase: 'play', result: null,
      dir: { events: 0 }
    };
    FACTION_IDS.forEach(id => {
      const F = FACTIONS[id];
      const stock = {};
      GOOD_IDS.forEach(g => { stock[g] = (F.stock && F.stock[g]) || 0; });
      S.f[id] = { gold: F.gold, stock, alive: true, overlord: null, ai: { intent: null, cooldown: 0, lastOffer: {}, lastReq: {} }, prosp: 50, gifts: 0, mood: {} };
    });
    CITY_IDS.forEach(id => {
      const C = CITIES[id];
      S.c[id] = { owner: C.f, L: C.L, walls: C.walls, gar: C.gar, prosp: 55, unrest: 0, b: {}, evMul: null, origin: C.f };
    });
    const R = (a, b, v) => { S.rel[pk(a, b)] = v; };
    // 初めの関係
    R('player', 'milden', 25); R('player', 'elves', 5); R('player', 'dwarves', 5); R('player', 'republic', 12);
    R('player', 'march', -5); R('player', 'harst', 10); R('player', 'celesta', 0);
    R('march', 'dwarves', -30); R('march', 'elves', -10); R('march', 'republic', 5); R('march', 'celesta', -20);
    R('march', 'milden', -5); R('march', 'harst', -5);
    R('dwarves', 'elves', 18); R('dwarves', 'milden', 30); R('dwarves', 'celesta', 30); R('dwarves', 'republic', 10); R('dwarves', 'harst', 5);
    R('elves', 'milden', 22); R('elves', 'republic', 12); R('elves', 'celesta', 10); R('elves', 'harst', 0);
    R('republic', 'harst', 40); R('republic', 'milden', 10); R('republic', 'celesta', 5);
    R('milden', 'harst', 20); R('milden', 'celesta', 5); R('harst', 'celesta', 0);
    D.START_KNOWN.forEach(c => { S.known[c] = true; });
    // AI は最初から交易している（世界が動いている姿を見せる）
    if (RF4.AI) FACTION_IDS.forEach(f => { if (f !== 'player') { RF4.AI.planRoutes(S, f, true); RF4.AI.planRoutes(S, f, true); } });
    news(S, '翠湾のほとり、港村リーヴェルの領主となった。', 'start', ['rievel'], 2);
    return S;
  }

  // ---------------------------------------------------------------- 関係
  function rel(S, a, b) { if (a === b) return 100; return S.rel[pk(a, b)] || 0; }
  function ledger(S, k, v) { const F = S.f.player; if (!F.led) F.led = { tax: 0, sell: 0, buy: 0, upkeep: 0, g0: F.gold }; F.led[k] += v; }
  function addRel(S, a, b, d) {
    if (a === b) return;
    const k = pk(a, b);
    S.rel[k] = clamp((S.rel[k] || 0) + d, -100, 100);
  }
  function isWar(S, a, b) { return a !== b && !!S.war[pk(a, b)]; }
  function isAlly(S, a, b) { return a !== b && !!S.ally[pk(a, b)]; }
  function lordOf(S, f) { return S.f[f].overlord; }
  function isVassal(S, v, lord) { return S.f[v].overlord === lord; }
  // 同じ側（自分・同盟・主従）
  function friendly(S, a, b) {
    if (a === b) return true;
    if (isAlly(S, a, b)) return true;
    if (S.f[a].overlord === b || S.f[b].overlord === a) return true;
    if (S.f[a].overlord && S.f[a].overlord === S.f[b].overlord) return true;
    return false;
  }
  function enemiesOf(S, f) {
    const out = [];
    for (const k in S.war) { const [a, b] = k.split('|'); if (a === f) out.push(b); else if (b === f) out.push(a); }
    return out;
  }
  function alliesOf(S, f) {
    const out = [];
    for (const k in S.ally) { const [a, b] = k.split('|'); if (a === f) out.push(b); else if (b === f) out.push(a); }
    return out;
  }
  function vassalsOf(S, f) { return FACTION_IDS.filter(v => S.f[v].alive && S.f[v].overlord === f); }

  // 関係の段階（画面の言葉）
  function stage(S, a, b) {
    if (a === b) return { k: 'self', label: '自領' };
    if (isWar(S, a, b)) return { k: 'war', label: '戦争中' };
    if (S.f[b].overlord === a) return { k: 'vassal', label: '臣従' };
    if (S.f[a].overlord === b) return { k: 'lord', label: '主君' };
    if (isAlly(S, a, b)) return { k: 'ally', label: '同盟' };
    const r = rel(S, a, b);
    if (r >= 50) return { k: 'close', label: '親密' };
    if (r >= 20) return { k: 'warm', label: '友好' };
    if (r >= -10) return { k: 'neutral', label: '中立' };
    if (r >= -40) return { k: 'cold', label: '冷淡' };
    return { k: 'hostile', label: '敵対' };
  }

  // ---------------------------------------------------------------- 都市・勢力
  function citiesOf(S, f) { return CITY_IDS.filter(c => S.c[c].owner === f); }
  function capitalOf(S, f) {
    const cs = citiesOf(S, f);
    if (!cs.length) return null;
    if (f === 'player' && S.c.rievel.owner === 'player') return 'rievel';
    const cap = cs.find(c => CITIES[c].capital && CITIES[c].f === f);
    if (cap) return cap;
    return cs.slice().sort((x, y) => S.c[y].L - S.c[x].L)[0];
  }
  function quality(S, f, cid) {
    let q = FACTIONS[f].quality;
    if (cid && S.c[cid] && S.c[cid].owner === f && S.c[cid].b.barracks) q *= 1.25;
    if (f === 'player' && S.f.player.drill) q *= 1.25;
    return q;
  }
  function troopsOf(S, f) {
    let t = 0;
    citiesOf(S, f).forEach(c => { t += S.c[c].gar; });
    S.armies.forEach(a => { if (a.owner === f) t += a.troops; });
    return t;
  }
  function power(S, f) {
    let p = 0;
    citiesOf(S, f).forEach(c => { p += S.c[c].gar * quality(S, f, c) * Math.sqrt(WALL_MUL[S.c[c].walls]); });
    S.armies.forEach(a => { if (a.owner === f) p += a.troops * a.q; });
    return p;
  }
  // 同盟・臣従を含めた守りの力（攻める側が見積もる）
  function blocPower(S, f, exclude) {
    let p = power(S, f);
    alliesOf(S, f).forEach(a => { if (a !== exclude) p += power(S, a) * 0.6; });
    vassalsOf(S, f).forEach(v => { if (v !== exclude) p += power(S, v) * 0.8; });
    const lord = S.f[f].overlord;
    if (lord && lord !== exclude) p += power(S, lord) * 0.7;
    return p;
  }
  // 勢力圏（プレイヤー：直轄＋臣従＋同盟。AI：直轄＋臣従）
  function sphere(S, f) {
    const set = new Set(citiesOf(S, f));
    vassalsOf(S, f).forEach(v => citiesOf(S, v).forEach(c => set.add(c)));
    if (f === 'player') alliesOf(S, f).forEach(a => citiesOf(S, a).forEach(c => set.add(c)));
    return [...set];
  }
  function garCap(S, cid) {
    const c = S.c[cid];
    return 6 + c.L * 6 + (c.b.barracks ? 10 : 0) + c.walls * 2;
  }

  // ---------------------------------------------------------------- 生産・暮らし
  function prodMul(c, cid) { return LEVELS[c.L].prodMul / LEVELS[CITIES[cid].L].prodMul; }
  // 1か月の産出
  function cityProd(S, cid) {
    const c = S.c[cid], C = CITIES[cid];
    const out = {};
    let m = prodMul(c, cid);
    if (c.unrest > 0) m *= 0.55;
    if (sieged(S, cid)) m *= 0.3;
    for (const g in C.prod) out[g] = C.prod[g] * m;
    if (c.b.farm) out.grain = (out.grain || 0) + 8 * c.b.farm * (sieged(S, cid) ? 0.3 : 1);
    if (c.evMul && c.evMul.until > S.day) out[c.evMul.g] = (out[c.evMul.g] || 0) * c.evMul.m;
    return out;
  }
  // 工房（鉄→武具、羊毛→織物）。返り値 [from, to, n上限]
  function cityConv(S, cid) {
    const c = S.c[cid], C = CITIES[cid];
    const out = [];
    if (C.conv) out.push([C.conv.from, C.conv.to, C.conv.n * prodMul(c, cid)]);
    if (c.b.smithy) out.push(['iron', 'arms', 10 * c.b.smithy]);
    if (c.b.weaver) out.push(['wool', 'cloth', 10 * c.b.weaver]);
    return out;
  }
  // 勢力の1か月の必要量
  function needs(S, f) {
    const n = {};
    GOOD_IDS.forEach(g => { n[g] = 0; });
    const isP = f === 'player';
    citiesOf(S, f).forEach(cid => {
      const c = S.c[cid];
      n.grain += LEVELS[c.L].pop / 400;
      if (!isP) n.timber += c.L * 1.0;
      if (c.L >= 3) n.cloth += (c.L - 2) * (isP ? 3 : 2.5);
      cityConv(S, cid).forEach(cv => { n[cv[0]] += cv[2]; });
    });
    n.grain += troopsOf(S, f) * 0.25;
    if (f === 'elves') n.crystal += 2;
    if (f === 'republic') n.crystal += 0.5;
    const fe = S.f[f].fest;
    if (fe && fe.until > S.day) n[fe.g] += fe.add;
    if (!isP) {
      const fighting = enemiesOf(S, f).length > 0 || (S.f[f].ai.intent);
      n.arms += fighting ? 8 : (f === 'march' || f === 'dwarves' ? 2 : 0);
    }
    return n;
  }
  // 目標の在庫（これより少ないと高く買う）
  function targetStock(S, f, g, nd) {
    nd = nd || needs(S, f);
    if (nd[g] <= 0.01) return 0;
    return Math.max(nd[g] * 5, 12);
  }
  function maxLevelAI(cid) { return CITIES[cid].capital ? 4 : 3; }
  function priceMult(S, f, g, nd, dst) {
    const T = targetStock(S, f, g, nd);
    const st = Math.max(0, S.f[f].stock[g] + (dst || 0));
    if (T <= 0) return f === 'republic' ? 0.8 : (st > 40 ? 0.45 : 0.6);
    const r = st / T;
    if (r < 1) return 3 - 2 * r;
    return Math.max(0.45, 1 / Math.sqrt(r));
  }
  function price(S, f, g, nd) { return GOODS[g].base * priceMult(S, f, g, nd); }
  // n 個を売り買いしたときの平均の値（在庫が動くと値も動く）
  function priceFor(S, f, g, n, nd) { return GOODS[g].base * priceMult(S, f, g, nd, n / 2); }
  // 欲しさ（画面の★）: 3=とても 2=かなり 1=少し 0=ふつう -1=余っている
  function want(S, f, g, nd) {
    const m = priceMult(S, f, g, nd);
    if (m >= 2.2) return 3;
    if (m >= 1.6) return 2;
    if (m >= 1.25) return 1;
    if (m <= 0.7) return -1;
    return 0;
  }
  // 売りに出せる量（AI は暮らしの分を残す）
  function avail(S, f, g, nd) {
    const st = S.f[f].stock[g];
    if (f === 'player') {
      // 麦は暮らしの2か月ぶん、工房の材料（羊毛・鉄）は1か月ぶんを残して運ぶ
      const keep = S.f.player.keep && S.f.player.keep[g] != null ? S.f.player.keep[g] : (g === 'grain' ? Math.ceil((nd || needs(S, f)).grain * 2) : g === 'wool' || g === 'iron' ? Math.ceil((nd || needs(S, f))[g]) : 0);
      return Math.max(0, Math.floor(st - keep));
    }
    nd = nd || needs(S, f);
    // 暮らしに使う品は、ふだんの蔵の6割5分を残す（1度の隊商で「とても欲しい」にならないように）
    return Math.max(0, Math.floor(st - Math.max(nd[g] * 1.5, targetStock(S, f, g, nd) * 0.65)));
  }
  function sieged(S, cid) { return S.armies.some(a => a.mode === 'siege' && a.at === cid); }

  // ---------------------------------------------------------------- 道さがし
  // mode 'caravan' | 'army'。途中の都市が owner と戦争中なら通れない。
  function findPath(S, from, to, owner, mode) {
    if (from === to) return [from];
    const dist = {}, prev = {}, done = {};
    CITY_IDS.forEach(c => { dist[c] = Infinity; });
    dist[from] = 0;
    for (;;) {
      let u = null, best = Infinity;
      for (const c of CITY_IDS) if (!done[c] && dist[c] < best) { best = dist[c]; u = c; }
      if (u === null) break;
      if (u === to) break;
      done[u] = true;
      if (u !== from && mode !== 'force') {
        const o = S.c[u].owner;
        if (isWar(S, owner, o)) continue;               // 敵の都市は通り抜けられない
        if (mode === 'caravan' && sieged(S, u)) continue;
        if (mode === 'army' && !friendly(S, owner, o) && rel(S, owner, o) < 30) continue; // 軍勢は自分・味方・親しい国の都市だけを通る
      }
      for (const e of ADJ[u]) {
        const v = e.a === u ? e.b : e.a;
        const am = mode === 'army' || mode === 'force';
        const sp = e.type === 'sea' ? (am ? SPEED.armySea : SPEED.caravanSea) : (am ? SPEED.armyLand : SPEED.caravanLand);
        const w = e.len / sp;
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      }
    }
    if (dist[to] === Infinity) return null;
    const path = [to];
    while (path[0] !== from) path.unshift(prev[path[0]]);
    return path;
  }
  function edgeOf(a, b) { return ADJ[a].find(e => e.a === b || e.b === b); }
  function pathDays(path, mode) {
    let d = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const e = edgeOf(path[i], path[i + 1]);
      const sp = e.type === 'sea' ? (mode === 'army' ? SPEED.armySea : SPEED.caravanSea) : (mode === 'army' ? SPEED.armyLand : SPEED.caravanLand);
      d += e.len / sp;
    }
    return d;
  }
  function pathHasSea(path) {
    for (let i = 0; i < path.length - 1; i++) if (edgeOf(path[i], path[i + 1]).type === 'sea') return true;
    return false;
  }

  // ---------------------------------------------------------------- 交易
  function caravanCap(S, f) {
    let n = 0;
    if (f !== 'player') {
      citiesOf(S, f).forEach(cid => { n += 1 + (S.c[cid].L >= 4 ? 1 : 0); });
      return n;
    }
    citiesOf(S, f).forEach(cid => { n += LEVELS[S.c[cid].L].caravans + (S.c[cid].b.market ? 1 : 0); });
    return n;
  }
  function routesOf(S, f) { return S.routes.filter(r => r.owner === f); }
  function cargoCap(S, owner, home, path) {
    const c = S.c[home];
    let cap = owner === 'player' ? 15 + 5 * c.L : 8 + 4 * c.L;
    if (path && pathHasSea(path) && c.b.shipyard) cap = Math.round(cap * 1.5);
    return cap;
  }
  function tradeOk(S, a, b) {
    if (a === b) return { ok: false, why: '自分の国です' };
    if (!S.f[b].alive) return { ok: false, why: 'もうありません' };
    if (isWar(S, a, b)) return { ok: false, why: '戦争中です' };
    if (rel(S, a, b) < -40) return { ok: false, why: '敵対していて取り引きしてくれません' };
    return { ok: true };
  }
  // 関係による値の上下（sell: 相手に売るときの倍率、buy: 相手から買うときの倍率）
  function relMod(S, a, b) {
    if (friendly(S, a, b)) return { sell: 1.15, buy: 0.85 };
    const r = rel(S, a, b);
    if (r >= 20) return { sell: 1.08, buy: 0.92 };
    if (r < -10) return { sell: 0.9, buy: 1.1 };
    return { sell: 1, buy: 1 };
  }
  // 自分の都市のうち、相手にいちばん近いもの
  function bestHome(S, f, to) {
    let best = null, bd = Infinity;
    citiesOf(S, f).forEach(h => {
      const p = findPath(S, h, to, f, 'caravan');
      if (p) { const d = pathDays(p, 'caravan'); if (d < bd) { bd = d; best = h; } }
    });
    return best;
  }
  // 1往復の見積もり（画面の予想に使う）
  function routePreview(S, owner, home, to, sell, buy) {
    const partner = S.c[to].owner;
    const path = findPath(S, home, to, owner, 'caravan');
    if (!path) return { ok: false, why: '道がありません（戦で通れない）' };
    const cap = cargoCap(S, owner, home, path);
    const nd = needs(S, partner), ndo = needs(S, owner);
    const mod = relMod(S, owner, partner);
    const res = { ok: true, path, days: Math.round(pathDays(path, 'caravan') * 2 + 1), cap, sellN: 0, sellGold: 0, buyN: 0, buyGold: 0, sellUnit: 0, buyUnit: 0 };
    if (sell) {
      const n = Math.min(cap, avail(S, owner, sell, ndo));
      const u = priceFor(S, partner, sell, n, nd) * mod.sell;
      res.sellN = n; res.sellUnit = r1(u); res.sellGold = Math.round(n * u);
      res.sellWant = want(S, partner, sell, nd);
    }
    if (buy) {
      const n = Math.min(cap, avail(S, partner, buy, nd));
      const u = priceFor(S, partner, buy, -n, nd) * mod.buy;
      res.buyN = n; res.buyUnit = r1(u); res.buyGold = Math.round(n * u);
    }
    return res;
  }
  function openRoute(S, owner, home, to, sell, buy, silent) {
    const partner = S.c[to].owner;
    const ok = tradeOk(S, owner, partner);
    if (!ok.ok) return ok;
    if (routesOf(S, owner).length >= caravanCap(S, owner)) return { ok: false, why: '隊商が足りません' };
    const path = findPath(S, home, to, owner, 'caravan');
    if (!path) return { ok: false, why: '道がありません（戦で通れない）' };
    const r = { id: S.nextId++, owner, home, to, sell: sell || null, buy: buy || null, path, ei: 0, d: 0, dir: 1, phase: 'go', wait: 0, cargo: null, trips: 0, last: null, blocked: false, born: S.day };
    loadCargo(S, r);
    S.routes.push(r);
    if (!silent) {
      ev(S, { t: 'route', id: r.id, owner, home, to });
      if (owner === 'player' || partner === 'player') S.known[to] = true;
    }
    return { ok: true, route: r };
  }
  function closeRoute(S, id, why) {
    const i = S.routes.findIndex(r => r.id === id);
    if (i < 0) return;
    const r = S.routes[i];
    // 帰りの荷はそのまま家に入れる
    if (r.cargo && r.dir === -1 && S.f[r.owner].alive) S.f[r.owner].stock[r.cargo.g] += r.cargo.n;
    if (r.cargo && r.dir === 1 && S.f[r.owner].alive) S.f[r.owner].stock[r.cargo.g] += r.cargo.n;
    S.routes.splice(i, 1);
    if (why && (r.owner === 'player' || S.c[r.to].owner === 'player')) {
      news(S, cname(r.home) + '〜' + cname(r.to) + 'の交易路が閉じた（' + why + '）', 'route_cut', [r.home, r.to], 2);
      ev(S, { t: 'routecut', home: r.home, to: r.to, why, owner: r.owner });
    }
  }
  function setRouteGoods(S, id, sell, buy) {
    const r = S.routes.find(x => x.id === id);
    if (!r) return false;
    r.sell = sell || null; r.buy = buy || null;
    return true;
  }
  function loadCargo(S, r) {
    r.cargo = null;
    if (!r.sell) return;
    const cap = cargoCap(S, r.owner, r.home, r.path);
    const n = Math.min(cap, avail(S, r.owner, r.sell));
    if (n > 0) { S.f[r.owner].stock[r.sell] -= n; r.cargo = { g: r.sell, n }; }
  }
  // 相手の都市に着いた
  function arriveTrade(S, r) {
    const owner = r.owner, partner = S.c[r.to].owner;
    const P = S.f[partner], O = S.f[owner];
    const nd = needs(S, partner);
    const mod = relMod(S, owner, partner);
    const out = { sold: null, soldN: 0, earned: 0, bought: null, boughtN: 0, spent: 0, wantLv: 0 };
    if (r.cargo) {
      const g = r.cargo.g;
      let n = r.cargo.n;
      const u = priceFor(S, partner, g, n, nd) * mod.sell;
      out.wantLv = want(S, partner, g, nd);
      const afford = Math.floor(Math.max(0, P.gold) / Math.max(0.1, u));
      n = Math.min(n, afford);
      const gold = Math.round(n * u);
      P.gold -= gold; O.gold += gold; P.stock[g] += n;
      if (owner === 'player') ledger(S, 'sell', gold); else if (partner === 'player') ledger(S, 'buy', gold);
      r.cargo.n -= n;
      out.sold = g; out.soldN = n; out.earned = gold;
      // 売れ残りは持ち帰る
      if (r.cargo.n > 0) O.stock[g] += r.cargo.n;
      r.cargo = null;
      // 戦争中の相手の敵は、こちらを恨む
      if (n > 0) enemiesOf(S, partner).forEach(e => { if (e !== owner) addRel(S, owner, e, g === 'arms' ? -4 : -1.5); });
    }
    if (r.buy) {
      const g = r.buy;
      const cap = cargoCap(S, owner, r.home, r.path);
      const n0 = Math.min(cap, avail(S, partner, g, nd));
      const u = priceFor(S, partner, g, -n0, nd) * mod.buy;
      let n = Math.min(n0, Math.floor(Math.max(0, O.gold - (owner === 'player' ? 0 : 30)) / Math.max(0.1, u)));
      n = Math.max(0, n);
      if (n > 0) {
        const gold = Math.round(n * u);
        O.gold -= gold; P.gold += gold; P.stock[g] -= n;
        if (owner === 'player') ledger(S, 'buy', gold); else if (partner === 'player') ledger(S, 'sell', gold);
        r.cargo = { g, n };
        out.bought = g; out.boughtN = n; out.spent = gold;
      }
    }
    // 友好が育つ
    const tf = Math.min(FACTIONS[partner].trade, FACTIONS[owner].trade || 1) * (1 - FACTIONS[partner].iso);
    let gain = (out.soldN + out.boughtN > 0 ? 1.6 : 0.3) + (out.wantLv >= 2 ? 1.6 : out.wantLv >= 1 ? 0.8 : 0);
    const cur = rel(S, owner, partner);
    if (cur > 60) gain *= 0.5; else if (cur > 35) gain *= 0.9;
    addRel(S, owner, partner, gain * tf);
    r.last = out;
    if (owner === 'player') {
      S.stats.tradeGold += out.earned;
      if (out.wantLv >= 3 && out.earned >= 80) S.stats.bigDeals++;
    }
    ev(S, { t: 'sale', id: r.id, owner, partner, city: r.to, home: r.home, ...out });
  }
  function arriveHome(S, r) {
    const O = S.f[r.owner];
    let got = null;
    if (r.cargo) { O.stock[r.cargo.g] += r.cargo.n; got = r.cargo; r.cargo = null; }
    r.trips++;
    if (r.owner === 'player') S.stats.trips++;
    ev(S, { t: 'deliver', id: r.id, owner: r.owner, city: r.home, partner: S.c[r.to].owner, got, last: r.last });
  }
  function stepRoutes(S) {
    for (let i = S.routes.length - 1; i >= 0; i--) {
      const r = S.routes[i];
      if (!S.routes.includes(r)) continue;
      const owner = r.owner, partner = S.c[r.to].owner;
      if (S.c[r.home].owner !== owner) { closeRoute(S, r.id, cname(r.home) + 'を失った'); continue; }
      if (!tradeOk(S, owner, partner).ok) { closeRoute(S, r.id, isWar(S, owner, partner) ? '戦争になった' : '相手が取り引きをやめた'); continue; }
      if (r.phase === 'wait') {
        if (r.wait > 0) { r.wait--; continue; }
        const p = findPath(S, r.home, r.to, owner, 'caravan');
        if (!p) { r.blocked = true; r.wait = 10; continue; }
        r.blocked = false; r.path = p; r.ei = 0; r.d = 0; r.dir = 1; r.phase = 'go';
        loadCargo(S, r);
        continue;
      }
      // 進む
      const nodes = r.dir === 1 ? r.path : r.path.slice().reverse();
      let e = edgeOf(nodes[r.ei], nodes[r.ei + 1]);
      if (!e) { r.phase = 'wait'; r.wait = 5; continue; }
      const sp = e.type === 'sea' ? SPEED.caravanSea : SPEED.caravanLand;
      r.d += sp;
      while (r.d >= e.len) {
        r.d -= e.len;
        r.ei++;
        const node = nodes[r.ei];
        if (r.ei >= nodes.length - 1) {
          // 終点
          if (r.dir === 1) {
            arriveTrade(S, r);
            r.dir = -1; r.ei = 0; r.d = 0;
            // 帰り道（通れるか）
            const back = findPath(S, r.to, r.home, owner, 'caravan');
            if (!back) { // 帰れない：荷は相手の国で売れたことにする
              if (r.cargo) { S.f[owner].stock[r.cargo.g] += r.cargo.n; r.cargo = null; }
              r.phase = 'wait'; r.wait = 10; r.blocked = true;
            } else r.path = back.slice().reverse();
          } else {
            arriveHome(S, r);
            r.phase = 'wait'; r.wait = 1;
          }
          break;
        }
        // 途中の都市：敵になっていたら道を探しなおす
        if (isWar(S, owner, S.c[node].owner) || sieged(S, node)) {
          const goal = r.dir === 1 ? r.to : r.home;
          const p = findPath(S, node, goal, owner, 'caravan');
          if (!p) {
            // 荷を失う
            if (r.cargo) { news(S, '隊商が' + cname(node) + 'で足止めされ、荷を失った', 'route_cut', [node], 1); r.cargo = null; }
            r.phase = 'wait'; r.wait = 15; r.blocked = true;
            break;
          }
        }
        e = edgeOf(nodes[r.ei], nodes[r.ei + 1]);
        if (!e) { r.phase = 'wait'; r.wait = 5; break; }
      }
    }
  }
  // 隊商の今の位置（描画用）
  function routePos(S, r) {
    if (r.phase === 'wait') return null;
    const nodes = r.dir === 1 ? r.path : r.path.slice().reverse();
    const a = nodes[r.ei], b = nodes[r.ei + 1];
    if (!b) return null;
    const e = edgeOf(a, b);
    if (!e) return null;
    const p = D.edgePoint(e, a, r.d);
    return { x: p[0], y: p[1], ang: p[2], sea: e.type === 'sea' };
  }

  // ---------------------------------------------------------------- 戦
  function inTruce(S, a, b) { return (S.truce[pk(a, b)] || 0) > S.day; }
  function declareWar(S, a, b, why, depth) {
    depth = depth || 0;
    if (a === b || isWar(S, a, b) || !S.f[a].alive || !S.f[b].alive) return false;
    // 主従・同盟を切る
    if (isAlly(S, a, b)) delete S.ally[pk(a, b)];
    S.war[pk(a, b)] = { since: S.day, by: a, lost: {}, why: why || '' };
    S.rel[pk(a, b)] = Math.min(rel(S, a, b), -50);
    if (depth === 0) {
      if (a === 'player') S.stats.warsDeclared++;
      const txt = FACTIONS[a].name + 'が' + FACTIONS[b].name + 'に宣戦した' + (why ? '（' + why + '）' : '');
      news(S, txt, 'war', citiesOf(S, b).concat(citiesOf(S, a)).slice(0, 4), a === 'player' || b === 'player' ? 3 : 2);
      ev(S, { t: 'war', a, b, why });
      // 世界が戦を見た：見ている者は怖がる
      if (a !== 'player') FACTION_IDS.forEach(o => { if (o !== a && o !== b && S.f[o].alive) addRel(S, a, o, -3); });
    }
    // 臣従している者は主と一緒に
    vassalsOf(S, a).forEach(v => { if (v !== b && !isWar(S, v, b)) declareWar(S, v, b, '', depth + 1); });
    vassalsOf(S, b).forEach(v => { if (v !== a && !isWar(S, a, v)) declareWar(S, a, v, '', depth + 1); });
    if (depth === 0) {
      // 守る側の同盟国が加わる（プレイヤーには尋ねる）
      alliesOf(S, b).forEach(x => {
        if (x === a || isWar(S, x, a) || isAlly(S, x, a)) return;
        if (x === 'player') {
          addReq(S, { kind: 'callToArms', from: b, enemy: a, until: S.day + 40 });
        } else if (rnd(S) < 0.35 + FACTIONS[x].honor * 0.6) {
          declareWar(S, x, a, FACTIONS[b].short + 'との同盟により', depth + 1);
          news(S, FACTIONS[x].name + 'が同盟国' + FACTIONS[b].short + 'を助けて参戦した', 'war', citiesOf(S, x).slice(0, 2), x === 'player' ? 3 : 2);
        } else {
          delete S.ally[pk(x, b)];
          addRel(S, x, b, -25);
          news(S, FACTIONS[x].name + 'は' + FACTIONS[b].short + 'を見捨て、同盟が切れた', 'ally', [], 1);
        }
      });
      // 攻められたプレイヤーには同盟国がつく
      if (b === 'player') {
        // （上の allies ループで扱い済み）
      }
    }
    // 交易を止める
    S.routes.slice().forEach(r => {
      const p = S.c[r.to].owner;
      if ((r.owner === a && p === b) || (r.owner === b && p === a)) closeRoute(S, r.id, '戦争になった');
    });
    // 相手の都市にいた援軍は帰る
    S.armies.forEach(ar => {
      if ((ar.owner === a && ar.mode === 'station' && S.c[ar.at] && S.c[ar.at].owner === b) || (ar.owner === b && ar.mode === 'station' && S.c[ar.at] && S.c[ar.at].owner === a)) sendHome(S, ar);
    });
    // 依頼の整理
    S.reqs = S.reqs.filter(q => !((q.from === a && b === 'player') || (q.from === b && a === 'player')) || q.kind === 'peace');
    return true;
  }
  function makePeace(S, a, b, terms) {
    if (!isWar(S, a, b)) return false;
    delete S.war[pk(a, b)];
    S.rel[pk(a, b)] = Math.max(rel(S, a, b), -25);
    S.truce[pk(a, b)] = S.day + 300;
    // 包囲をやめて帰る
    S.armies.slice().forEach(ar => {
      if (ar.mode === 'siege' && ((ar.owner === a && S.c[ar.at].owner === b) || (ar.owner === b && S.c[ar.at].owner === a))) sendHome(S, ar);
      if (ar.mode === 'march' && ar.target && ((ar.owner === a && S.c[ar.target].owner === b) || (ar.owner === b && S.c[ar.target].owner === a))) sendHome(S, ar);
    });
    // 臣従している者も和睦
    vassalsOf(S, a).forEach(v => { if (isWar(S, v, b)) makePeace(S, v, b); });
    vassalsOf(S, b).forEach(v => { if (isWar(S, a, v)) makePeace(S, a, v); });
    let txt = FACTIONS[a].name + 'と' + FACTIONS[b].name + 'が和睦した';
    if (terms && terms.gold) {
      const payer = terms.payer, recv = payer === a ? b : a;
      const g = Math.min(terms.gold, Math.max(0, S.f[payer].gold));
      S.f[payer].gold -= g; S.f[recv].gold += g;
      txt += '（' + FACTIONS[payer].short + 'が金' + g + 'を払う）';
    }
    if (terms && terms.vassal) {
      makeVassal(S, terms.lord, terms.vassal, true);
      txt += '（' + FACTIONS[terms.vassal].short + 'は' + FACTIONS[terms.lord].short + 'に臣従する）';
    }
    news(S, txt, 'peace', citiesOf(S, a).slice(0, 1).concat(citiesOf(S, b).slice(0, 1)), a === 'player' || b === 'player' ? 3 : 2);
    ev(S, { t: 'peace', a, b, terms: terms || null });
    S.reqs = S.reqs.filter(q => !(q.kind === 'peace' && ((q.from === a && b === 'player') || (q.from === b && a === 'player'))));
    return true;
  }
  function makeAlliance(S, a, b) {
    if (isAlly(S, a, b) || isWar(S, a, b)) return false;
    S.ally[pk(a, b)] = S.day;
    addRel(S, a, b, 10);
    if (a === 'player' || b === 'player') S.stats.alliances++;
    news(S, FACTIONS[a].name + 'と' + FACTIONS[b].name + 'が同盟を結んだ', 'ally', citiesOf(S, a).slice(0, 1).concat(citiesOf(S, b).slice(0, 1)), a === 'player' || b === 'player' ? 3 : 2);
    ev(S, { t: 'ally', a, b });
    return true;
  }
  function breakAlliance(S, a, b, why) {
    if (!isAlly(S, a, b)) return false;
    delete S.ally[pk(a, b)];
    addRel(S, a, b, -30);
    news(S, FACTIONS[a].name + 'と' + FACTIONS[b].name + 'の同盟が切れた' + (why ? '（' + why + '）' : ''), 'ally', [], 2);
    return true;
  }
  function makeVassal(S, lord, v, quiet) {
    const V = S.f[v];
    if (V.overlord === lord) return false;
    // 互いの戦をやめ、臣従する側の同盟はほどく
    if (isWar(S, lord, v)) { delete S.war[pk(lord, v)]; }
    alliesOf(S, v).forEach(x => { delete S.ally[pk(v, x)]; });
    if (isAlly(S, lord, v)) delete S.ally[pk(lord, v)];
    // 臣従する側の戦は、主の敵でなければ和睦
    enemiesOf(S, v).forEach(e => { if (!isWar(S, lord, e)) { delete S.war[pk(v, e)]; S.truce[pk(v, e)] = S.day + 200; } });
    // 主の敵は臣従者の敵
    enemiesOf(S, lord).forEach(e => { if (e !== v && !isWar(S, v, e)) S.war[pk(v, e)] = { since: S.day, by: e, lost: {}, why: '' }; });
    V.overlord = lord;
    S.rel[pk(lord, v)] = Math.max(rel(S, lord, v), 40);
    if (lord === 'player') S.stats.vassals++;
    if (!quiet) news(S, FACTIONS[v].name + 'が' + FACTIONS[lord].name + 'に臣従した', 'vassal', citiesOf(S, v), lord === 'player' || v === 'player' ? 3 : 2);
    ev(S, { t: 'vassal', lord, v });
    // 包囲はやめる
    S.armies.slice().forEach(ar => { if (ar.mode === 'siege' && ((ar.owner === lord && S.c[ar.at].owner === v) || (ar.owner === v && S.c[ar.at].owner === lord))) sendHome(S, ar); });
    return true;
  }

  // 兵を集める（その都市の守りに入る）
  function recruit(S, f, cid, n, free, merc) {
    const c = S.c[cid];
    if (c.owner !== f) return { ok: false, why: '自分の都市ではありません' };
    const room = garCap(S, cid) - c.gar;
    n = Math.min(n, Math.floor(room));
    if (n <= 0) return { ok: false, why: 'これ以上は置けません（兵舎・格上げで増える）' };
    const F = S.f[f];
    if (merc) {
      if (F.gold < D.MERC.gold * n) return { ok: false, why: '金が足りません' };
      F.gold -= D.MERC.gold * n;
    } else if (!free) {
      const gNeed = D.RECRUIT.gold * n, aNeed = D.RECRUIT.arms * n;
      if (F.gold < gNeed) return { ok: false, why: '金が足りません' };
      if (F.stock.arms < aNeed) return { ok: false, why: '武具が足りません' };
      F.gold -= gNeed; F.stock.arms -= aNeed;
    }
    c.gar += n;
    if (f === 'player') S.stats.maxTroops = Math.max(S.stats.maxTroops, troopsOf(S, 'player'));
    ev(S, { t: 'recruit', f, city: cid, n });
    return { ok: true, n };
  }
  function minGar(S, cid) { return 1 + (CITIES[cid].capital ? 2 : 0); }
  // 出陣
  function marchArmy(S, f, from, n, target, force) {
    const c = S.c[from];
    if (c.owner !== f) return { ok: false, why: '自分の都市ではありません' };
    n = Math.min(n, c.gar);
    if (n < 1) return { ok: false, why: '兵がいません' };
    const path = findPath(S, from, target, f, force ? 'force' : 'army');
    if (!path) return { ok: false, why: '道がありません' };
    const to = S.c[target].owner;
    if (to !== f && !friendly(S, f, to) && !isWar(S, f, to)) return { ok: false, why: '戦争中ではありません（先に宣戦が要る）' };
    c.gar -= n;
    const a = { id: S.nextId++, owner: f, troops: n, n0: n, q: quality(S, f, from), at: null, from, target, path, ei: 0, d: 0, mode: 'march', home: from, born: S.day };
    if (force) a.force = true;
    if (path.length === 1) { a.at = from; a.mode = 'idle'; }
    S.armies.push(a);
    ev(S, { t: 'march', id: a.id, f, from, target, n });
    if (f === 'player') S.known[target] = true;
    return { ok: true, army: a };
  }
  function sendHome(S, a) {
    // いちばん近い自分（または味方）の都市へ
    const here = a.at || a.path[Math.min(a.ei + (a.d > 0 ? 1 : 0), a.path.length - 1)];
    let best = null, bd = Infinity, bp = null;
    citiesOf(S, a.owner).forEach(h => {
      const p = findPath(S, here, h, a.owner, 'army');
      if (p) { const d = pathDays(p, 'army'); if (d < bd) { bd = d; best = h; bp = p; } }
    });
    if (!best) { removeArmy(S, a, '帰る場所がなく散った'); return; }
    a.mode = 'march'; a.target = best; a.path = bp; a.ei = 0; a.d = 0; a.at = null; a.retreat = true;
    if (bp.length === 1) arriveArmy(S, a, best);
  }
  function removeArmy(S, a, why) {
    const i = S.armies.indexOf(a);
    if (i >= 0) S.armies.splice(i, 1);
    if (why && a.owner === 'player') news(S, '軍勢が' + why, 'army', [], 2);
  }
  function redirectArmy(S, id, target) {
    const a = S.armies.find(x => x.id === id);
    if (!a) return { ok: false, why: 'その軍勢はいません' };
    const here = a.at || (a.path[a.ei + 1] || a.path[a.ei]);
    if (a.mode === 'march' && !a.at && a.d > 0) {
      // 道の途中：次の都市まで行ってから向きを変える
      a.next = target;
      return { ok: true, later: true };
    }
    const to = S.c[target].owner;
    if (to !== a.owner && !friendly(S, a.owner, to) && !isWar(S, a.owner, to)) return { ok: false, why: '戦争中ではありません' };
    const path = findPath(S, here, target, a.owner, 'army');
    if (!path) return { ok: false, why: '道がありません' };
    a.mode = 'march'; a.target = target; a.path = path; a.ei = 0; a.d = 0; a.at = null; a.retreat = false;
    if (path.length === 1) arriveArmy(S, a, target);
    return { ok: true };
  }
  // 同じ都市で同じ構えの自軍があれば、ひとつにまとめる（地図が旗だらけにならないように）
  function mergeInto(S, a, cid, mode) {
    const m = S.armies.find(x => x !== a && x.owner === a.owner && x.at === cid && x.mode === mode && !x.aid);
    if (!m) return false;
    const n = m.troops + a.troops;
    m.q = (m.q * m.troops + a.q * a.troops) / Math.max(0.01, n);
    m.troops = n;
    m.n0 = (m.n0 || 0) + (a.n0 || a.troops);
    removeArmy(S, a);
    return true;
  }
  function arriveArmy(S, a, cid) {
    a.at = cid;
    if (a.aid) { if (cid === a.target) arriveAid(S, a); else removeArmy(S, a); return; }
    const o = S.c[cid].owner;
    if (o === a.owner) {
      // 自分の都市：守りに入る
      const room = Math.max(0, garCap(S, cid) * 2 - S.c[cid].gar);
      const n = Math.min(a.troops, room);
      S.c[cid].gar += n;
      a.troops -= n;
      if (a.troops < 0.5) removeArmy(S, a); else { a.mode = 'idle'; }
      ev(S, { t: 'arrive', f: a.owner, city: cid });
    } else if (friendly(S, a.owner, o)) {
      ev(S, { t: 'arrive', f: a.owner, city: cid, help: true });
      if (mergeInto(S, a, cid, 'station')) return;
      a.mode = 'station';
      if (a.owner === 'player') news(S, '援軍が' + cname(cid) + 'に着いた', 'army', [cid], 1);
    } else if (isWar(S, a.owner, o)) {
      if (mergeInto(S, a, cid, 'siege')) { ev(S, { t: 'arrive', f: a.owner, city: cid }); return; }
      a.mode = 'siege';
      a.n0 = Math.max(a.n0, a.troops);
      if (!S.c[cid].siegeStart || !sieged(S, cid)) { S.c[cid].siegeStart = S.day; S.c[cid].siegeD0 = S.c[cid].gar; }
      ev(S, { t: 'siege', f: a.owner, city: cid, owner: o });
      // 会議のあいだの攻防を覚えておく（結末で語る）
      if (S.council && !S.council.done && a.owner === 'march') {
        if (cid === 'rievel') S.council.rievel = true;
        else if (o === 'player' || friendly(S, 'player', o)) { S.council.shields = S.council.shields || []; if (!S.council.shields.includes(cid)) { S.council.shields.push(cid); ev(S, { t: 'shield', city: cid }); } }
      }
      if (a.owner === 'player' || o === 'player' || friendly(S, 'player', o)) news(S, FACTIONS[a.owner].short + 'の軍勢が' + cname(cid) + 'を囲んだ', 'siege', [cid], o === 'player' ? 3 : 2);
      if (a.owner === 'player') S.stats.sieges++;
    } else {
      sendHome(S, a);
    }
  }
  function stepArmies(S) {
    S.armies.slice().forEach(a => {
      if (!S.armies.includes(a)) return;
      if (a.mode !== 'march') return;
      let e = edgeOf(a.path[a.ei], a.path[a.ei + 1]);
      if (!e) { arriveArmy(S, a, a.path[a.ei]); return; }
      const sp = e.type === 'sea' ? SPEED.armySea : SPEED.armyLand;
      a.d += sp;
      while (a.d >= e.len) {
        a.d -= e.len;
        a.ei++;
        const node = a.path[a.ei];
        if (a.next) {
          const t = a.next; a.next = null;
          a.d = 0; a.at = node;
          const r = redirectArmy(S, a.id, t);
          if (!r.ok) sendHome(S, a);
          return;
        }
        if (a.ei >= a.path.length - 1) { a.d = 0; arriveArmy(S, a, node); return; }
        // 途中の都市が敵になった（押し通る本隊は止まらない）
        if (!a.force && isWar(S, a.owner, S.c[node].owner)) {
          const p = findPath(S, node, a.target, a.owner, 'army');
          if (!p) { a.d = 0; a.at = node; sendHome(S, a); return; }
          a.path = p; a.ei = 0;
        }
        e = edgeOf(a.path[a.ei], a.path[a.ei + 1]);
        if (!e) { arriveArmy(S, a, a.path[a.ei]); return; }
      }
    });
  }
  function armyPos(S, a) {
    if (a.at && a.mode !== 'march') { const C = CITIES[a.at]; return { x: C.x, y: C.y, ang: 0, at: a.at }; }
    const e = edgeOf(a.path[a.ei], a.path[a.ei + 1]);
    if (!e) { const C = CITIES[a.path[a.ei]]; return { x: C.x, y: C.y, ang: 0 }; }
    const p = D.edgePoint(e, a.path[a.ei], a.d);
    return { x: p[0], y: p[1], ang: p[2], sea: e.type === 'sea' };
  }
  // 包囲戦の見込み（画面の予想）
  function siegeForecast(S, attackerF, troops, q, cid) {
    const c = S.c[cid], o = c.owner;
    let D0 = c.gar * quality(S, o, cid);
    S.armies.forEach(a => { if (a.at === cid && a.mode === 'station') D0 += a.troops * a.q; });
    const w = WALL_MUL[c.walls] * (CITIES[cid].land === 'mountain' ? 1.15 : 1);
    const A0 = troops * q;
    const win = A0 * A0 > w * D0 * D0 * 1.05;
    let days = 0, A = A0, Dd = D0;
    for (; days < 400 && A > 0.05 && Dd > 0.05; days++) { const la = 0.015 * Dd * w, ld = 0.015 * A; A -= la; Dd -= ld; }
    return { win, days, attackerLeft: Math.max(0, A / q), defense: D0, wall: w, ratio: A0 / Math.max(0.01, Math.sqrt(w) * D0) };
  }
  // 会議を阻む辺境伯の本隊が敗れた
  function strikeDone(S, a, cid, how) {
    const C = S.council;
    if (!C || C.done || a.id !== C.strikeId || C.repelled) return;
    C.repelled = cid;
    news(S, '辺境伯の本隊が' + cname(cid) + 'の前で' + how + '！', 'peace', [cid], 3);
    ev(S, { t: 'repelled', city: cid, how });
  }
  // 行軍の残り日数
  function armyEta(S, a) {
    if (a.mode !== 'march') return 0;
    let d = -a.d / 1, days = 0;
    for (let i = a.ei; i < a.path.length - 1; i++) {
      const e = edgeOf(a.path[i], a.path[i + 1]);
      const sp = e.type === 'sea' ? SPEED.armySea : SPEED.armyLand;
      days += (e.len + (i === a.ei ? d : 0)) / sp;
    }
    return Math.max(0, Math.ceil(days));
  }
  function stepSieges(S) {
    const by = {};
    S.armies.forEach(a => { if (a.mode === 'siege') (by[a.at] = by[a.at] || []).push(a); });
    for (const cid in by) {
      const c = S.c[cid], o = c.owner;
      const att = by[cid].filter(a => isWar(S, a.owner, o));
      by[cid].forEach(a => { if (!att.includes(a)) sendHome(S, a); });
      if (!att.length) continue;
      const def = S.armies.filter(a => a.at === cid && a.mode === 'station' && isWar(S, a.owner, att[0].owner));
      const qd = quality(S, o, cid);
      const w = WALL_MUL[c.walls] * (CITIES[cid].land === 'mountain' ? 1.15 : 1);
      let A = 0; att.forEach(a => { A += a.troops * a.q; });
      let Dd = c.gar * qd; def.forEach(a => { Dd += a.troops * a.q; });
      const k = 0.015;
      const la = k * Dd * w * (0.8 + rnd(S) * 0.4);
      const ld = k * A * (0.8 + rnd(S) * 0.4);
      // 攻め手の損害を割り振る
      att.forEach(a => { const share = (a.troops * a.q) / A; a.troops = Math.max(0, a.troops - la * share / a.q); });
      // 守り手
      if (Dd > 0) {
        const gshare = (c.gar * qd) / Dd;
        c.gar = Math.max(0, c.gar - ld * gshare / qd);
        def.forEach(a => { const share = (a.troops * a.q) / Dd; a.troops = Math.max(0, a.troops - ld * share / a.q); });
      }
      def.forEach(a => { if (a.troops < 0.3) removeArmy(S, a, a.owner === 'player' ? cname(cid) + 'を守って全滅した' : null); });
      // 攻め手の退却・全滅
      att.forEach(a => {
        if (a.troops < 0.3) {
          removeArmy(S, a, a.owner === 'player' ? cname(cid) + 'の前で全滅した' : null);
          if (a.owner === 'player') S.stats.battlesLost++;
          strikeDone(S, a, cid, '崩れた');
          ev(S, { t: 'wiped', f: a.owner, city: cid, id: a.id });
        }
      });
      const left = att.filter(a => S.armies.includes(a));
      let Dleft = c.gar * qd; def.forEach(a => { if (S.armies.includes(a)) Dleft += a.troops * a.q; });
      if (left.length && Dleft < 0.25) { captureCity(S, cid, left); continue; }
      // 勝ち目がなければ退く
      let Al = 0; left.forEach(a => { Al += a.troops * a.q; });
      if (left.length && Al < 0.45 * Math.sqrt(w) * Dleft) {
        left.forEach(a => {
          if (a.force) return;   // 会議を阻む本隊は退かない
          if (a.owner === 'player' && !a.warned) { a.warned = true; news(S, cname(cid) + 'の包囲は苦戦している。勝ち目がなく退いた', 'army', [cid], 2); }
          strikeDone(S, a, cid, '退いた');
          ev(S, { t: 'retreat', f: a.owner, city: cid, id: a.id });
          sendHome(S, a);
        });
      }
      // 戦いの火花（描画用）
      if (S.day % 2 === 0) ev(S, { t: 'clash', city: cid, a: Math.round(Al), d: Math.round(Dleft) });
    }
  }
  function captureCity(S, cid, attackers) {
    const c = S.c[cid];
    const prev = c.owner;
    attackers.sort((x, y) => y.troops - x.troops);
    const winner = attackers[0].owner;
    c.owner = winner;
    c.gar = 0;
    attackers.forEach(a => {
      if (a.owner === winner) { c.gar += a.troops; removeArmy(S, a); }
      else sendHome(S, a);
    });
    c.gar = Math.min(c.gar, garCap(S, cid) * 2);
    c.unrest = 8; c.walls = Math.max(0, c.walls - 1); c.prosp = Math.max(10, c.prosp - 30);
    c.siegeStart = 0;
    if (winner !== 'player') c.b = {};
    // 戦利品
    const share = 1 / Math.max(1, citiesOf(S, prev).length + 1);
    const loot = Math.round(Math.max(0, S.f[prev].gold) * 0.35 * share);
    S.f[prev].gold -= loot; S.f[winner].gold += loot;
    const lootGoods = {};
    GOOD_IDS.forEach(g => { const n = Math.floor(S.f[prev].stock[g] * 0.3 * share); if (n > 0) { S.f[prev].stock[g] -= n; S.f[winner].stock[g] += n; lootGoods[g] = n; } });
    // 恐れ
    FACTION_IDS.forEach(o => {
      if (o === winner || o === prev || !S.f[o].alive) return;
      if (friendly(S, o, winner)) return;
      addRel(S, o, winner, -(o === 'elves' ? 8 : 4));
    });
    addRel(S, prev, winner, -20);
    // 交易路
    S.routes.slice().forEach(r => {
      if (r.home === cid && r.owner === prev) closeRoute(S, r.id, cname(cid) + 'が落ちた');
      else if (r.to === cid && !tradeOk(S, r.owner, winner).ok) closeRoute(S, r.id, cname(cid) + 'が' + fname(winner) + 'の手に落ちた');
    });
    // その都市にいた援軍は退く
    S.armies.slice().forEach(a => { if (a.at === cid && a.mode === 'station') sendHome(S, a); });
    if (winner === 'player') { S.stats.captures++; S.known[cid] = true; }
    news(S, cname(cid) + 'が陥落した。' + FACTIONS[winner].name + 'のものになった', 'capture', [cid], winner === 'player' || prev === 'player' ? 3 : 2);
    ev(S, { t: 'capture', city: cid, by: winner, from: prev, loot, lootGoods });
    // 都を失った
    if (!citiesOf(S, prev).length) {
      S.f[prev].alive = false;
      Object.keys(S.war).forEach(k => { if (k.split('|').includes(prev)) delete S.war[k]; });
      Object.keys(S.ally).forEach(k => { if (k.split('|').includes(prev)) delete S.ally[k]; });
      vassalsOf(S, prev).forEach(v => { S.f[v].overlord = null; });
      S.routes.slice().forEach(r => { if (r.owner === prev) closeRoute(S, r.id); });
      S.reqs = S.reqs.filter(q => q.from !== prev);
      news(S, FACTIONS[prev].name + 'は滅んだ', 'fall', [cid], 2);
    } else if (CITIES[cid].capital && CITIES[cid].f === prev && winner === 'player' && isWar(S, 'player', prev)) {
      // 都を落とされた勢力は臣従を申し出る
      addReq(S, { kind: 'surrender', from: prev, until: S.day + 60 });
    }
    S.f[winner].mood.lastCapture = S.day;
    if (winner !== 'player') {
      const ai = S.f[winner].ai;
      ai.cooldown = Math.max(ai.cooldown, S.day + 240);
      if (ai.goal === cid || !ai.goal) { ai.goal = null; ai.consolidate = S.day + 150; }
    }
  }

  // ---------------------------------------------------------------- 依頼（使者）
  function addReq(S, q) {
    if (S.reqs.some(x => x.kind === q.kind && x.from === q.from)) return null;
    q.id = S.nextId++;
    q.day = S.day;
    S.reqs.push(q);
    ev(S, { t: 'req', id: q.id, kind: q.kind, from: q.from });
    return q;
  }
  function expireReqs(S) {
    for (let i = S.reqs.length - 1; i >= 0; i--) {
      const q = S.reqs[i];
      if (q.until <= S.day || !S.f[q.from].alive) {
        S.reqs.splice(i, 1);
        if (S.f[q.from].alive) {
          onReqExpired(S, q);
          if (q.kind !== 'callToArms') news(S, FACTIONS[q.from].short + 'の使者は、返事を待ちきれずに帰っていった', 'info', q.city ? [q.city] : [], 1);
        }
      }
    }
    // 引き受けた務め
    for (let i = S.tasks.length - 1; i >= 0; i--) {
      const t = S.tasks[i];
      if (taskDone(S, t)) {
        S.tasks.splice(i, 1);
        addRel(S, 'player', t.from, t.rel || 20);
        S.f.player.gold += t.gold || 0;
        S.stats.reqDone++;
        news(S, FACTIONS[t.from].short + 'への務めを果たした（友好 +' + (t.rel || 20) + (t.gold ? '・金 +' + t.gold : '') + '）', 'deal', [t.city], 2);
        ev(S, { t: 'taskdone', from: t.from, city: t.city, gold: t.gold || 0, rel: t.rel || 20 });
      } else if (t.until <= S.day || !S.f[t.from].alive) {
        S.tasks.splice(i, 1);
        if (S.f[t.from].alive) { addRel(S, 'player', t.from, -15); news(S, FACTIONS[t.from].short + 'への務めを果たせなかった（友好 -15）', 'warn', [t.city], 2); }
      }
    }
  }
  function taskDone(S, t) {
    if (t.kind === 'defend') {
      let n = 0;
      S.armies.forEach(a => { if (a.owner === 'player' && a.at === t.city && a.mode === 'station') n += a.troops; });
      return n >= t.n;
    }
    return false;
  }
  function onReqExpired(S, q) {
    if (q.kind === 'callToArms') {
      if (isAlly(S, 'player', q.from)) breakAlliance(S, 'player', q.from, '求めに応じなかった');
    }
    if (q.kind === 'ultimatum') {
      // 返事がない＝断った
      const ai = S.f[q.from].ai;
      if (ai.intent && ai.intent.target === 'player') ai.intent.declare = Math.min(ai.intent.declare, S.day + 5);
    }
  }
  // 依頼に答える
  function answerReq(S, id, yes) {
    const i = S.reqs.findIndex(q => q.id === id);
    if (i < 0) return { ok: false, why: 'もう終わった話です' };
    const q = S.reqs[i];
    const P = S.f.player;
    const f = q.from;
    if (yes) {
      if (q.kind === 'aid') {
        if (P.stock[q.g] < q.n) return { ok: false, why: FACTIONS[f] && GOODS[q.g].name + 'が足りません' };
        P.stock[q.g] -= q.n;
        const city = q.city;
        const home = bestHome(S, 'player', city) || 'rievel';
        const path = findPath(S, home, city, 'player', 'caravan');
        if (!path) return { ok: false, why: '道がありません' };
        S.armies.push({ id: S.nextId++, owner: 'player', aid: { g: q.g, n: q.n, f, gold: q.gold, rel: q.rel }, troops: 0, q: 1, at: null, from: home, target: city, path, ei: 0, d: 0, mode: 'march', home, born: S.day });
        news(S, FACTIONS[f].short + 'へ' + GOODS[q.g].name + q.n + 'を送り出した', 'deal', [city], 1);
      } else if (q.kind === 'trade') {
        const r = openRoute(S, f, q.home, q.to, q.sell, q.buy);
        if (!r.ok) return r;
        news(S, FACTIONS[f].short + 'の隊商がリーヴェルに通いはじめた', 'route', [q.home, q.to], 1);
      } else if (q.kind === 'ally') {
        makeAlliance(S, 'player', f);
      } else if (q.kind === 'callToArms') {
        if (isWar(S, 'player', q.enemy)) { /* もう戦っている */ }
        else if (inTruce(S, 'player', q.enemy)) { delete S.truce[pk('player', q.enemy)]; declareWar(S, 'player', q.enemy, FACTIONS[f].short + 'との同盟により'); }
        else declareWar(S, 'player', q.enemy, FACTIONS[f].short + 'との同盟により');
        addRel(S, 'player', f, 8);
      } else if (q.kind === 'defend') {
        S.tasks.push({ kind: 'defend', from: f, city: q.city, n: q.n, until: S.day + 120, rel: 25, gold: q.gold });
      } else if (q.kind === 'vassalOffer') {
        makeVassal(S, 'player', f);
      } else if (q.kind === 'peace' || q.kind === 'surrender') {
        if (q.kind === 'surrender') makePeace(S, 'player', f, { vassal: f, lord: 'player' });
        else makePeace(S, 'player', f, q.terms || null);
      } else if (q.kind === 'ultimatum') {
        if (P.gold < q.gold) return { ok: false, why: '金が足りません' };
        P.gold -= q.gold; S.f[f].gold += q.gold;
        S.f[f].ai.intent = null;
        S.truce[pk('player', f)] = S.day + 360;
        addRel(S, 'player', f, 10);
        news(S, FACTIONS[f].short + 'に金' + q.gold + 'を贈り、一年の和を約した', 'peace', ['rievel'], 2);
      }
      S.reqs.splice(i, 1);
      ev(S, { t: 'answer', id, yes: true, kind: q.kind, from: f });
      return { ok: true };
    }
    // 断る
    S.reqs.splice(i, 1);
    if (q.kind === 'callToArms') breakAlliance(S, 'player', f, '求めに応じなかった');
    else if (q.kind === 'aid' || q.kind === 'defend') addRel(S, 'player', f, -3);
    else if (q.kind === 'ultimatum') { const ai = S.f[f].ai; if (ai.intent) ai.intent.declare = Math.min(ai.intent.declare, S.day + 5); }
    else if (q.kind === 'trade') S.f[f].ai.lastOffer.player = S.day;
    ev(S, { t: 'answer', id, yes: false, kind: q.kind, from: f });
    return { ok: true };
  }
  // 支援の荷車が着いた
  function arriveAid(S, a) {
    const x = a.aid;
    removeArmy(S, a);
    if (!S.f[x.f].alive) return;
    S.f[x.f].stock[x.g] += x.n;
    S.f.player.gold += x.gold || 0;
    addRel(S, 'player', x.f, x.rel || 15);
    S.stats.reqDone++;
    news(S, FACTIONS[x.f].short + 'に' + GOODS[x.g].name + 'が届いた。感謝された（友好 +' + (x.rel || 15) + (x.gold ? '・金 +' + x.gold : '') + '）', 'deal', [a.target], 2);
    ev(S, { t: 'aiddone', city: a.target, from: x.f, gold: x.gold || 0, rel: x.rel || 15 });
  }

  // ---------------------------------------------------------------- 月ごとの暮らし
  function monthly(S) {
    FACTION_IDS.forEach(f => {
      const F = S.f[f];
      if (!F.alive) return;
      const cs = citiesOf(S, f);
      let income = 0;
      const nd0 = needs(S, f);
      // 生産と工房は毎日（dailyProd）。ここでは暮らしの消費から
      // 暮らし（麦）
      const nd = needs(S, f);
      const fed = F.stock.grain >= nd.grain;
      F.stock.grain = Math.max(0, F.stock.grain - nd.grain);
      F.hungry = !fed;
      // ぜいたく品
      let lux = false;
      if (nd.cloth > 0) {
        if (F.stock.cloth >= nd.cloth) { F.stock.cloth -= nd.cloth; lux = true; }
        else { F.stock.cloth = Math.max(0, F.stock.cloth - nd.cloth * 0.5); }
      }
      F.lux = lux;
      let built = true;
      if (f !== 'player') {
        if (F.stock.timber >= nd.timber) F.stock.timber -= nd.timber; else { built = false; F.stock.timber = 0; }
        if (nd.crystal > 0) F.stock.crystal = Math.max(0, F.stock.crystal - nd.crystal);
        if (nd.arms > 0) F.stock.arms = Math.max(0, F.stock.arms - (enemiesOf(S, f).length ? 3 : 0));
      }
      // 税
      cs.forEach(cid => {
        const c = S.c[cid];
        let t = LEVELS[c.L].tax;
        if (c.b.market) t *= 1.2;
        if (lux && c.L >= 3) t *= 1.3;
        if (!fed) t *= 0.75;
        if (c.unrest > 0) t *= 0.5;
        if (sieged(S, cid)) t *= 0.3;
        income += t;
      });
      // 兵のまかない
      const tr = troopsOf(S, f);
      income -= tr * D.UPKEEP.gold;
      F.gold += income;
      F.lastIncome = income;
      if (f === 'player') {
        ledger(S, 'tax', income + tr * D.UPKEEP.gold); ledger(S, 'upkeep', tr * D.UPKEEP.gold);
        const L0 = F.led || { tax: 0, sell: 0, buy: 0, upkeep: 0, g0: F.gold };
        const run = L0.tax + L0.sell - L0.buy - L0.upkeep;
        F.lastLed = { tax: Math.round(L0.tax), sell: Math.round(L0.sell), buy: Math.round(L0.buy), upkeep: Math.round(L0.upkeep), run: Math.round(run), other: Math.round(F.gold - L0.g0 - run) };
        F.led = { tax: 0, sell: 0, buy: 0, upkeep: 0, g0: F.gold };
      }
      // 飢えると兵が減る
      if (!fed && tr > 0) {
        cs.forEach(cid => { S.c[cid].gar *= 0.95; });
        S.armies.forEach(a => { if (a.owner === f) a.troops *= 0.95; });
        if (f === 'player') { news(S, '麦が足りない。兵が逃げはじめた', 'warn', ['rievel'], 2); ev(S, { t: 'hunger' }); }
      }
      if (F.gold < 0 && tr > 0) {
        cs.forEach(cid => { S.c[cid].gar *= 0.93; });
        if (f === 'player') news(S, '金が尽きた。兵に払えず、兵が去っていく', 'warn', ['rievel'], 2);
      }
      // 自警団
      if (f === 'player') cs.forEach(cid => { const c = S.c[cid]; const m = militia(S, cid); if (c.gar < m && !sieged(S, cid)) c.gar = Math.min(m, c.gar + 1); });
      // 臣従の貢ぎ
      if (F.overlord && S.f[F.overlord].alive) {
        const t = Math.max(0, income * 0.2);
        F.gold -= t; S.f[F.overlord].gold += t;
        F.tribute = t;
      }
      // 都市の繁栄
      cs.forEach(cid => {
        const c = S.c[cid];
        let d = fed ? 3 : -6;
        if (c.L >= 3) d += lux ? 2 : -1;
        if (f !== 'player') d += built ? 1 : -2;
        if (sieged(S, cid)) d -= 8;
        if (c.unrest > 0) { c.unrest--; d -= 1; }
        c.prosp = clamp(c.prosp + d, 0, 100);
      });
      // AI の格上げ
      if (f !== 'player') {
        cs.forEach(cid => {
          const c = S.c[cid];
          if (c.L >= maxLevelAI(cid) || c.prosp < 85 || c.unrest > 0 || sieged(S, cid)) return;
          if (S.day - (c.grewAt || 0) < 360) return;
          if (c.L >= 3 && !lux) return;
          const needT = 30 * c.L, needG = 100 * c.L;
          if (F.stock.timber >= needT && F.gold >= needG + 40) {
            F.stock.timber -= needT; F.gold -= needG;
            c.L++; c.prosp = 45; c.grewAt = S.day;
            news(S, cname(cid) + 'が' + LEVELS[c.L].name + 'に育った', 'grow', [cid], 1);
            ev(S, { t: 'grow', city: cid, L: c.L, f });
          }
        });
      }
      // 貯めこみすぎた金は宮廷や神殿に消える（AI）
      if (f !== 'player' && F.gold > 500) F.gold -= (F.gold - 500) * 0.08;
      // 在庫の上限（傷む）
      GOOD_IDS.forEach(g => { const cap = f === 'player' ? 999 : 400; if (F.stock[g] > cap) F.stock[g] = cap; });
      // 贈り物の効きめは戻る
      F.gifts = Math.max(0, F.gifts - 0.34);
      void nd0;
    });
    // 関係のうつろい
    driftRelations(S);
  }
  function driftRelations(S) {
    for (let i = 0; i < FACTION_IDS.length; i++) for (let j = i + 1; j < FACTION_IDS.length; j++) {
      const a = FACTION_IDS[i], b = FACTION_IDS[j];
      if (!S.f[a].alive || !S.f[b].alive) continue;
      const k = pk(a, b);
      let r = S.rel[k] || 0;
      if (isWar(S, a, b)) { r = Math.min(r, -50) - 0.5; }
      else {
        // 共通の敵
        const ea = enemiesOf(S, a), eb = enemiesOf(S, b);
        if (ea.some(x => eb.includes(x))) r += 1.5;
        // 相手の敵と戦っている（味方の味方）
        // 同盟
        if (isAlly(S, a, b)) r += 0.8;
        // ゆるやかに戻る（友好は少しずつ冷める）
        if (r > 30 && !isAlly(S, a, b) && !friendly(S, a, b)) r -= 0.35;
        if (r < -20) r += 0.3;
      }
      S.rel[k] = clamp(r, -100, 100);
    }
  }

  // ---------------------------------------------------------------- 1日すすめる
  // 産物と工房は毎日少しずつ（月に一度まとめて入ると、相場がのこぎりの歯のように揺れる）
  function dailyProd(S) {
    FACTION_IDS.forEach(f => {
      const F = S.f[f];
      if (!F.alive) return;
      citiesOf(S, f).forEach(cid => {
        const p = cityProd(S, cid);
        for (const g in p) F.stock[g] += p[g] / MONTH;
        cityConv(S, cid).forEach(([from, to, n]) => {
          const m = sieged(S, cid) ? 0.3 : 1;
          const k = Math.min(n * m / MONTH, F.stock[from]);
          if (k > 0) { F.stock[from] -= k; F.stock[to] += k; }
        });
      });
    });
  }
  function step(S, days) {
    days = days || 1;
    for (let n = 0; n < days; n++) {
      if (S.phase !== 'play') return;
      S.day++;
      dailyProd(S);
      stepRoutes(S);
      // 支援の荷車
      S.armies.slice().forEach(a => { if (a.aid && a.mode !== 'march') arriveAid(S, a); });
      stepArmies(S);
      S.armies.slice().forEach(a => { if (a.aid && S.armies.includes(a) && a.at === a.target) arriveAid(S, a); });
      stepSieges(S);
      if (S.day % 5 === 0) expireReqs(S);
      if (S.day % MONTH === 0) {
        monthly(S);
        if (RF4.AI) RF4.AI.monthly(S);
        unlocks(S);
        checkCouncil(S);
        S.stats.maxTroops = Math.max(S.stats.maxTroops, troopsOf(S, 'player'));
        ev(S, { t: 'month', day: S.day });
      } else if (RF4.AI) {
        RF4.AI.daily(S);
      }
      if (S.council && S.day >= S.council.due && S.phase === 'play') checkCouncil(S);
      checkEnd(S);
    }
  }

  // ---------------------------------------------------------------- 段階の解放
  function unlocks(S) {
    const U = S.unlock;
    const say = (k, txt) => { U[k] = true; ev(S, { t: 'unlock', k }); news(S, txt, 'unlock', [], 2); };
    if (!U.build && (S.stats.trips >= 1 || S.day >= 90)) say('build', '建物を建てられるようになった');
    if (!U.gift && (S.c.rievel.L >= 2 || S.day >= 150)) say('gift', '使者を送り、贈り物ができるようになった');
    const marchWar = Object.keys(S.war).length > 0;
    if (!U.war && U.build && (marchWar || S.f.player.stock.arms >= 5 || S.day >= 360)) say('war', '兵を集め、軍勢を出せるようになった');
    let maxRel = -100;
    FACTION_IDS.forEach(f => { if (f !== 'player') maxRel = Math.max(maxRel, rel(S, 'player', f)); });
    if (!U.ally && U.gift && (maxRel >= 30 || S.day >= 540)) say('ally', '同盟と臣従の申し入れができるようになった');
    if (!U.crown && U.ally) { U.crown = true; ev(S, { t: 'unlock', k: 'crown' }); }
  }

  // ---------------------------------------------------------------- 諸侯会議・結末
  function checkCouncil(S) {
    const n = sphere(S, 'player').length;
    const marchThreat = S.f.march.alive && S.f.march.overlord !== 'player' && !isAlly(S, 'player', 'march');
    if (!S.council) {
      const ready = n >= D.CROWN_NEED && S.c.rievel.owner === 'player';
      if (ready && !S.councilReady) { ev(S, { t: 'councilReady' }); news(S, '勢力圏が' + D.CROWN_NEED + 'に届いた。諸侯会議を開けば、あなたが盟主に選ばれる', 'council', ['rievel'], 3); }
      S.councilReady = ready;
    } else {
      if (!marchThreat && S.council.due - S.day > 2 * MONTH) S.council.due = S.day + MONTH;
      if (S.day >= S.council.due) {
        if (n >= D.CROWN_NEED && S.c.rievel.owner === 'player') endGame(S, 'won', 'crown');
        else {
          S.council = null;
          news(S, '勢力圏が足りず、諸侯会議は流れた。もう一度' + D.CROWN_NEED + 'つの都市を束ねよう', 'council', ['rievel'], 3);
          ev(S, { t: 'councilFail' });
        }
      }
    }
  }
  // 諸侯会議を開く（プレイヤーが決める）
  function councilCheck(S) {
    if (S.council) return { ok: false, why: 'もう開かれることになっています' };
    const n = sphere(S, 'player').length;
    if (n < D.CROWN_NEED) return { ok: false, why: '勢力圏が' + D.CROWN_NEED + 'に届いていません（いま' + n + '）' };
    const marchThreat = S.f.march.alive && S.f.march.overlord !== 'player' && !isAlly(S, 'player', 'march');
    return { ok: true, months: marchThreat ? D.COUNCIL_MONTHS : 2, marchThreat };
  }
  function convene(S) {
    const c = councilCheck(S);
    if (!c.ok) return c;
    S.council = { due: (Math.floor(S.day / MONTH) + c.months) * MONTH, start: S.day, marchWar: !!c.marchThreat };
    S.councilReady = false;
    news(S, '諸侯会議がリーヴェルで開かれることになった。' + c.months + 'か月後、あなたが盟主に選ばれる', 'council', ['rievel'], 3);
    ev(S, { t: 'council', due: S.council.due });
    if (c.marchThreat) {
      const ai = S.f.march.ai;
      if (!isWar(S, 'march', 'player')) ai.intent = { target: 'player', city: 'rievel', since: S.day, declare: S.day + 20, why: '戴冠を阻むため' };
      // 戴冠を阻むため、辺境伯は傭兵を雇い集める
      const extra = 6 + Math.floor(S.day / MONTH / 6);
      const cs = citiesOf(S, 'march');
      cs.forEach(cid => { S.c[cid].gar += extra / cs.length * 1.0; });
      news(S, '辺境伯が戴冠を阻もうと、傭兵を雇い集めている（兵 +' + extra + '）', 'intent', [capitalOf(S, 'march') || 'galvan'], 3);
      S.reqs = S.reqs.filter(q => q.kind !== 'ultimatum');
    }
    return { ok: true, months: c.months };
  }
  function checkEnd(S) {
    if (S.phase !== 'play') return;
    if (S.c.rievel.owner !== 'player') { endGame(S, 'lost', 'rievel'); return; }
    if (S.f.march.alive) {
      const n = sphere(S, 'march').length;
      if (n >= D.MARCH_CROWN) endGame(S, 'lost', 'march');
    }
  }
  function endGame(S, phase, kind) {
    S.phase = phase;
    S.result = { kind, day: S.day, sphere: sphere(S, 'player').length };
    ev(S, { t: 'end', phase, kind });
    news(S, phase === 'won' ? 'あなたは湾岸諸侯の盟主となった' : (kind === 'rievel' ? 'リーヴェルが落ちた' : '辺境伯が王を名乗った'), 'end', ['rievel'], 3);
  }
  // 結末のあともそのまま治める
  function continueAfterEnd(S) {
    if (S.phase === 'won') { S.phase = 'play'; S.free = true; S.council = { due: Infinity, start: S.day, done: true }; }
  }

  // ---------------------------------------------------------------- プレイヤーの行い
  function canPay(S, f, cost) {
    const F = S.f[f];
    for (const k in cost) {
      if (k === 'gold') { if (F.gold < cost[k]) return { ok: false, why: '金が足りません', lack: k }; }
      else if (F.stock[k] < cost[k]) return { ok: false, why: GOODS[k].name + 'が足りません', lack: k };
    }
    return { ok: true };
  }
  function pay(S, f, cost) {
    const F = S.f[f];
    for (const k in cost) { if (k === 'gold') F.gold -= cost[k]; else F.stock[k] -= cost[k]; }
  }
  function upgradeCost(S, cid) { return UPGRADE[S.c[cid].L] || null; }
  function upgradeCity(S, cid) {
    const c = S.c[cid];
    if (c.owner !== 'player') return { ok: false, why: '自分の都市ではありません' };
    const cost = UPGRADE[c.L];
    if (!cost) return { ok: false, why: 'これ以上は大きくなりません' };
    const p = canPay(S, 'player', cost);
    if (!p.ok) return p;
    if (sieged(S, cid)) return { ok: false, why: '包囲されています' };
    pay(S, 'player', cost);
    c.L++;
    S.stats.upgrades++;
    news(S, cname(cid) + 'が' + LEVELS[c.L].name + 'になった', 'grow', [cid], 3);
    ev(S, { t: 'upgrade', city: cid, L: c.L });
    // 大きくなった都は諸侯の目にとまる
    FACTION_IDS.forEach(f => { if (f !== 'player' && S.f[f].alive && !isWar(S, 'player', f)) addRel(S, 'player', f, c.L >= 4 ? 4 : 2); });
    return { ok: true };
  }
  function buildCost(S, cid, b) {
    const B = BUILDINGS[b];
    const cost = Object.assign({}, B.cost);
    const n = S.c[cid].b[b] || 0;
    if (B.costUp && n >= 1) for (const k in B.costUp) cost[k] = (cost[k] || 0) + B.costUp[k];
    if (n >= 1) for (const k in cost) cost[k] = Math.round(cost[k] * (1 + 0.5 * n));
    return cost;
  }
  function slotsUsed(S, cid) { let n = 0; const b = S.c[cid].b; for (const k in b) if (!BUILDINGS[k].noSlot) n += b[k]; return n; }
  function canBuild(S, cid, b) {
    const c = S.c[cid], B = BUILDINGS[b], C = CITIES[cid];
    if (c.owner !== 'player') return { ok: false, why: '自分の都市ではありません' };
    if ((c.b[b] || 0) >= B.max) return { ok: false, why: 'これ以上は建てられません', max: true };
    if (B.land && !B.land.includes(C.land)) return { ok: false, why: 'この土地には向きません', never: true };
    if (B.port && !C.port) return { ok: false, why: '港がありません', never: true };
    if (!B.noSlot && slotsUsed(S, cid) >= LEVELS[c.L].slots) return { ok: false, why: '区画がいっぱい（格上げで増える）', slots: true };
    return canPay(S, 'player', buildCost(S, cid, b));
  }
  function build(S, cid, b) {
    const ok = canBuild(S, cid, b);
    if (!ok.ok) return ok;
    pay(S, 'player', buildCost(S, cid, b));
    const c = S.c[cid];
    c.b[b] = (c.b[b] || 0) + 1;
    if (b === 'walls') c.walls = Math.min(3, c.walls + 1);
    news(S, cname(cid) + 'に' + BUILDINGS[b].name + 'を建てた', 'build', [cid], 1);
    ev(S, { t: 'build', city: cid, b });
    return { ok: true };
  }
  // 贈り物
  function giftValue(S, f, gold) {
    const F = S.f[f];
    const eff = Math.max(0.2, 1 - F.gifts * 0.25) * (1 - FACTIONS[f].iso * 0.5);
    const v = Math.round(gold / 8 * eff * 10) / 10;
    // 贈り物で上がるのは GIFT_CAP まで
    return Math.max(0, Math.min(v, Math.round((D.GIFT_CAP - rel(S, 'player', f)) * 10) / 10));
  }
  function gift(S, f, gold) {
    if (!S.unlock.gift) return { ok: false, why: 'まだできません' };
    if (isWar(S, 'player', f)) return { ok: false, why: '戦争中です' };
    if (S.f.player.gold < gold) return { ok: false, why: '金が足りません' };
    if (rel(S, 'player', f) >= D.GIFT_CAP) return { ok: false, why: '贈り物で上がる友好は' + D.GIFT_CAP + 'まで。ここからは交易と頼みで' };
    const v = giftValue(S, f, gold);
    S.f.player.gold -= gold; S.f[f].gold += gold;
    S.f[f].gifts += 1;
    addRel(S, 'player', f, v);
    S.stats.gifts++;
    S.known[capitalOf(S, f)] = true;
    ev(S, { t: 'gift', f, gold, v, city: capitalOf(S, f) });
    return { ok: true, v };
  }
  // 脅かされているか（同盟・臣従を受けやすくなる）
  function threatened(S, f) {
    if (enemiesOf(S, f).length) return true;
    const mi = S.f.march.ai.intent;
    if (mi && mi.target === f) return true;
    if (f !== 'march' && S.f.march.alive && power(S, 'march') > power(S, f) * 2.5 && rel(S, 'march', f) < -15) return true;
    return false;
  }
  function allianceCheck(S, f) {
    if (!S.unlock.ally) return { ok: false, why: 'まだできません' };
    if (isAlly(S, 'player', f)) return { ok: false, why: 'もう同盟しています' };
    if (isWar(S, 'player', f)) return { ok: false, why: '戦争中です' };
    if (S.f[f].overlord) return { ok: false, why: FACTIONS[S.f[f].overlord].short + 'に臣従しています' };
    if (f === 'march' && enemiesOf(S, 'player').length === 0 && rel(S, 'player', 'march') < 60) return { ok: false, why: '辺境伯は誰とも手を組む気がない' };
    // 敵の味方とは結べない
    if (enemiesOf(S, 'player').some(e => isAlly(S, f, e))) return { ok: false, why: 'あなたの敵と同盟しています' };
    const r = rel(S, 'player', f);
    const th = threatened(S, f);
    const lo = Math.round(40 + FACTIONS[f].iso * 25), hi = Math.round(60 + FACTIONS[f].iso * 30);
    const need = th ? lo : hi;
    if (r < need) return { ok: false, why: '友好が' + need + 'に届いていません（いま' + Math.floor(r) + '）。' + (th ? 'いまは脅かされているので低め（ふだんは' + hi + '）' : '脅かされているときは' + lo + 'まで下がる'), need };
    return { ok: true, need };
  }
  function proposeAlliance(S, f) {
    const c = allianceCheck(S, f);
    if (!c.ok) return c;
    makeAlliance(S, 'player', f);
    return { ok: true };
  }
  function vassalCheck(S, f) {
    if (!S.unlock.ally) return { ok: false, why: 'まだできません' };
    if (S.f[f].overlord === 'player') return { ok: false, why: 'もう臣従しています' };
    if (S.f[f].overlord) return { ok: false, why: FACTIONS[S.f[f].overlord].short + 'に臣従しています' };
    const cs = citiesOf(S, f);
    const big = cs.length >= 2 && !FACTIONS[f].minor;
    const myP = isWar(S, 'player', f) || big ? blocPower(S, 'player') : power(S, 'player'), theirP = Math.max(1, power(S, f));
    const ratio = myP / theirP;
    const r = rel(S, 'player', f);
    if (isWar(S, 'player', f)) {
      // 降伏
      const capLost = !cs.some(c => CITIES[c].capital && CITIES[c].f === f);
      const besieged = S.armies.some(a => a.owner === 'player' && a.mode === 'siege' && S.c[a.at].owner === f);
      const need = big ? 3.2 : 2;
      if (ratio >= need && (besieged || capLost)) return { ok: true, surrender: true, ratio };
      return { ok: false, why: '降伏させるには、相手の都市を囲み、兵力で' + need + '倍まさること（いま' + f1(ratio) + '倍）', ratio };
    }
    if (big) {
      if (ratio >= 3 && r >= 45 && threatened(S, f)) return { ok: true, ratio };
      return { ok: false, why: '大きな国は、兵力3倍・友好45・ほかの脅威があるときだけ臣従します（いま' + f1(ratio) + '倍・友好' + Math.floor(r) + '）', ratio };
    }
    const th = threatened(S, f);
    const needR = th ? 20 : 40, needP = th ? 1.5 : 2.5;
    if (r >= needR && ratio >= needP) return { ok: true, ratio };
    return { ok: false, why: '友好' + needR + '・兵力' + needP + '倍が要ります' + (th ? '' : '（脅かされている町ならもっと低い）') + '（いま友好' + Math.floor(r) + '・' + f1(ratio) + '倍）', ratio };
  }
  function demandVassal(S, f) {
    const c = vassalCheck(S, f);
    if (!c.ok) return c;
    if (c.surrender) makePeace(S, 'player', f, { vassal: f, lord: 'player' });
    else makeVassal(S, 'player', f);
    return { ok: true };
  }
  function warCheck(S, f) {
    if (!S.unlock.war) return { ok: false, why: 'まだ兵を動かせません' };
    if (isWar(S, 'player', f)) return { ok: false, why: 'もう戦争中です' };
    if (S.f[f].overlord === 'player') return { ok: false, why: '臣従している相手です' };
    if (isAlly(S, 'player', f)) return { ok: false, why: '同盟国です' };
    if (inTruce(S, 'player', f)) return { ok: false, why: '和睦の約束の間です（あと' + Math.ceil((S.truce[pk('player', f)] - S.day) / MONTH) + 'か月）' };
    // 巻きこまれる国
    const join = alliesOf(S, f).filter(x => x !== 'player').concat(S.f[f].overlord && S.f[f].overlord !== 'player' ? [S.f[f].overlord] : []).concat(vassalsOf(S, f));
    return { ok: true, join };
  }
  function playerDeclareWar(S, f) {
    const c = warCheck(S, f);
    if (!c.ok) return c;
    // 宣戦された側の同盟国は加わる（declareWar の中）。こちらの同盟国のうち相手を嫌う国も加わる
    declareWar(S, 'player', f, '');
    alliesOf(S, 'player').forEach(x => { if (!isWar(S, x, f) && rel(S, x, f) < -20 && !isAlly(S, x, f)) { declareWar(S, x, f, 'リーヴェルとともに', 1); news(S, FACTIONS[x].name + 'もリーヴェルとともに戦う', 'war', [], 2); } });
    // 世界の目
    FACTION_IDS.forEach(o => { if (o !== 'player' && o !== f && S.f[o].alive && !friendly(S, o, 'player') && rel(S, o, f) > 0) addRel(S, 'player', o, -4); });
    return { ok: true };
  }
  // 和睦を持ちかける（AI が判断する）
  function peaceCheck(S, f) {
    if (!isWar(S, 'player', f)) return { ok: false, why: '戦争していません' };
    const w = S.war[pk('player', f)];
    const months = (S.day - w.since) / MONTH;
    const myP = blocPower(S, 'player'), theirP = blocPower(S, f);
    const ratio = myP / Math.max(1, theirP);
    // 相手が攻めた側で、まだ強いなら断る
    if (w.by === f && ratio < 0.9 && months < 10) return { ok: false, why: '相手はまだ戦うつもりです（こちらが押し返すか、時が経てば応じる）' };
    if (ratio < 0.6 && months < 14) return { ok: false, why: '相手が優勢で、聞く耳を持ちません' };
    // こちらが強ければ金をとれる
    const terms = ratio >= 1.6 ? { gold: Math.round(Math.min(S.f[f].gold * 0.4, 300)), payer: f } : null;
    return { ok: true, terms };
  }
  function proposePeace(S, f) {
    const c = peaceCheck(S, f);
    if (!c.ok) return c;
    makePeace(S, 'player', f, c.terms);
    return { ok: true, terms: c.terms };
  }
  function playerRecruit(S, cid, n, merc) { if (!S.unlock.war) return { ok: false, why: 'まだできません' }; return recruit(S, 'player', cid, n, false, merc); }
  // 自警団：プレイヤーの都市は、町の人が少しずつ守りにつく（包囲されていなければ月に1隊、格+2まで）
  function militia(S, cid) { return 2 + S.c[cid].L; }
  function playerMarch(S, from, n, target) { if (!S.unlock.war) return { ok: false, why: 'まだできません' }; return marchArmy(S, 'player', from, n, target); }
  function playerRetreat(S, id) {
    const a = S.armies.find(x => x.id === id && x.owner === 'player');
    if (!a) return { ok: false, why: 'その軍勢はいません' };
    sendHome(S, a);
    return { ok: true };
  }
  function playerOpenRoute(S, to, sell, buy, home) {
    home = home || bestHome(S, 'player', to);
    if (!home) return { ok: false, why: '道がありません' };
    const r = openRoute(S, 'player', home, to, sell, buy);
    if (r.ok) {
      const p = S.c[to].owner;
      S.known[to] = true;
      // 相手の取引先の町を知る
      routesOf(S, p).forEach(x => { S.known[x.to] = true; });
      S.routes.forEach(x => { if (S.c[x.to].owner === p) S.known[x.home] = true; });
    }
    return r;
  }

  // ---------------------------------------------------------------- 保存
  function save(S) { const o = Object.assign({}, S); o.ev = []; return JSON.stringify(o); }
  function load(str) { const S = JSON.parse(str); S.ev = []; if (S.council && S.council.due === null) S.council.due = Infinity; return S; }

  RF4.Sim = {
    rnd, clamp, pk, newGame, step, monthly, save, load, news, ev, addReq,
    rel, addRel, isWar, isAlly, friendly, lordOf, isVassal, enemiesOf, alliesOf, vassalsOf, stage, inTruce,
    citiesOf, capitalOf, quality, troopsOf, power, blocPower, sphere, garCap, minGar,
    cityProd, cityConv, needs, targetStock, priceMult, price, priceFor, want, avail, sieged,
    findPath, pathDays, edgeOf, caravanCap, routesOf, cargoCap, tradeOk, relMod, bestHome, routePreview,
    openRoute, closeRoute, setRouteGoods, routePos, armyPos, siegeForecast, armyEta,
    declareWar, makePeace, makeAlliance, breakAlliance, makeVassal, recruit, marchArmy, sendHome, redirectArmy, captureCity,
    answerReq, threatened, allianceCheck, proposeAlliance, vassalCheck, demandVassal, warCheck, playerDeclareWar, peaceCheck, proposePeace,
    upgradeCost, upgradeCity, buildCost, canBuild, build, slotsUsed, giftValue, gift, canPay,
    playerRecruit, militia, playerMarch, playerRetreat, playerOpenRoute, continueAfterEnd, councilCheck, convene, endGame, checkEnd, sphereCount: (S, f) => sphere(S, f).length
  };
})(typeof window !== 'undefined' ? window : globalThis);
