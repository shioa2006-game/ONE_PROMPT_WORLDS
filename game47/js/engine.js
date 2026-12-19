/* 家系樹 ― ルールエンジン（描画を含まない。node からも動かせる） */
(function (root) {
  'use strict';
  const KJ = root.KJ;
  const U = KJ.U, D = KJ.D;
  const E = KJ.E = {};
  const N = D.NUM;

  // =====================================================================
  //  地図の前計算
  // =====================================================================
  const M = E.M = { W: D.W, H: D.H, cells: [], home: -1, spring: -1, shaft: {}, byAx: {} };
  (function buildMap() {
    for (let r = 0; r < D.H; r++) {
      for (let c = 0; c < D.W; c++) {
        const ch = D.MAP[r][c];
        const ax = U.offToAx(c, r);
        const cell = { id: r * D.W + c, c, r, q: ax[0], ar: ax[1], ch, t: D.TERR[ch], nb: [-1, -1, -1, -1, -1, -1], objs: [] };
        M.cells.push(cell);
        M.byAx[ax[0] + ',' + ax[1]] = cell.id;
        if (ch === 'H') M.home = cell.id;
        if (ch === 'S') M.spring = cell.id;
      }
    }
    for (const cell of M.cells) {
      for (let d = 0; d < 6; d++) {
        const k = (cell.q + U.DIRS[d][0]) + ',' + (cell.ar + U.DIRS[d][1]);
        if (k in M.byAx) cell.nb[d] = M.byAx[k];
      }
    }
    D.OBJECTS.forEach((o, i) => { M.cells[o[1] * D.W + o[0]].objs.push(i); });
    D.SHAFTS.forEach((p, i) => {
      const a = p[0][1] * D.W + p[0][0], b = p[1][1] * D.W + p[1][0];
      M.shaft[a] = { to: b, pair: i }; M.shaft[b] = { to: a, pair: i };
    });
  })();
  E.idOf = (c, r) => r * D.W + c;
  E.cell = (id) => M.cells[id];
  E.dist = (a, b) => { const A = M.cells[a], B = M.cells[b]; return U.axDist(A.q, A.ar, B.q, B.ar); };

  // =====================================================================
  //  丘の区画（半径3の六角）
  // =====================================================================
  const HILL = E.HILL = { plots: [], byAx: {} };
  (function buildHill() {
    const R = D.HILL_RMAX;
    for (let r = -R; r <= R; r++) {
      for (let q = -R; q <= R; q++) {
        if (Math.abs(q + r) > R) continue;
        const i = HILL.plots.length;
        HILL.plots.push({ i, q, r, nb: [], ring: Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) });
        HILL.byAx[q + ',' + r] = i;
      }
    }
    for (const p of HILL.plots) {
      for (let d = 0; d < 6; d++) {
        const k = (p.q + U.DIRS[d][0]) + ',' + (p.r + U.DIRS[d][1]);
        if (k in HILL.byAx) p.nb.push(HILL.byAx[k]);
      }
    }
  })();

  // =====================================================================
  //  子と特徴
  // =====================================================================
  E.combo = (k) => (k && k.traits.length === 2 ? D.comboOf(k.traits[0], k.traits[1]) : null);
  E.has = (k, t) => k.traits.indexOf(t) >= 0 || E.combo(k) === t;
  E.kidCap = (k) => N.kidWater + (k.traits.indexOf('succ') >= 0 ? N.succBonus : 0);
  E.abilities = function (S, ids) {
    const a = { tendril: 0, glow: 0, fluff: 0, root: 0, succ: 0, thorn: 0, vine: 0, firefly: 0, spring: 0 };
    for (const id of ids) {
      const k = S.kids[id]; if (!k) continue;
      for (const t of k.traits) a[t]++;
      const c = E.combo(k); if (c) a[c]++;
    }
    return a;
  };
  // その力をもつ最初の仲間
  E.whoHas = function (S, ids, t) {
    for (const id of ids) { const k = S.kids[id]; if (k && E.has(k, t)) return id; }
    return null;
  };

  function takeName(S) {
    const free = D.NAMES.filter((n) => S.usedNames.indexOf(n) < 0);
    let name;
    if (free.length) name = free[Math.floor(U.rnd(S) * free.length)];
    else name = D.NAMES[Math.floor(U.rnd(S) * D.NAMES.length)] + (S.usedNames.length % 9 + 2);
    S.usedNames.push(name);
    return name;
  }

  function newKid(S, o) {
    const id = o.id || ('k' + (S.nextId++));
    const k = {
      id, name: o.name, gen: o.gen, parents: o.parents || [], traits: o.traits.slice(0, 2),
      looks: Object.assign({ hue: 110, leaf: 'round', flower: 'white', eyes: 'round', size: 1, pattern: 'none', rare: false }, o.looks || {}),
      pers: o.pers || 'nonbiri', status: o.status || 'home', plot: null, hex: null, rootedGen: null,
      mem: [], words: null, ancient: !!o.ancient, origin: !!o.origin, elder: !!o.elder, founderKid: !!o.founderKid,
      keepOf: o.keepOf || null, src: o.src || null, bornGen: S.gen, trips: 0, plantedGen: null,
    };
    S.kids[id] = k;
    if (o.name && S.usedNames.indexOf(o.name) < 0) S.usedNames.push(o.name);
    return k;
  }

  // ---- 交配：特徴（親の組で決まる）と見た目（芽吹くときに決まる）----------
  E.crossTraits = function (S, A, B) {
    const a = A.traits.filter(Boolean), b = B.traits.filter(Boolean);
    const pairs = [];
    for (const x of a) for (const y of b) {
      if (x === y) continue;
      const key = [x, y].sort().join('+');
      if (!pairs.some((p) => p.key === key)) pairs.push({ key, t: [x, y] });
    }
    const lo = A.id < B.id ? A.id : B.id, hi = A.id < B.id ? B.id : A.id;
    const r = U.hrand(S.seed, 'cross', lo, hi);
    if (!pairs.length) return [a[0] || b[0]];
    const p = pairs[Math.floor(r() * pairs.length) % pairs.length];
    // 一人目の特徴は「どちらから来たか」を表示に使うため、A 由来を先頭にする
    return a.indexOf(p.t[0]) >= 0 ? [p.t[0], p.t[1]] : [p.t[1], p.t[0]];
  };
  // 子の特徴を、どの親がもっていたか
  E.traitSource = function (S, k, t) {
    return k.parents.filter((p) => S.kids[p] && S.kids[p].traits.indexOf(t) >= 0);
  };

  function mixLooks(S, A, B) {
    const r = () => U.rnd(S);
    const L = {}, src = {};
    const from = (key) => { const useA = r() < 0.5; src[key] = useA ? A.id : B.id; return (useA ? A : B).looks[key]; };
    // 体の色：どちらかの親に寄せ、少しだけもう一方と混ざる
    const hA = A.looks.hue, hB = B.looks.hue;
    const useA = r() < 0.5; src.hue = useA ? A.id : B.id;
    const base = useA ? hA : hB, other = useA ? hB : hA;
    let diff = other - base; if (diff > 180) diff -= 360; if (diff < -180) diff += 360;
    L.hue = Math.round((base + diff * 0.25 + (r() - 0.5) * 12 + 360) % 360);
    L.leaf = r() < 0.05 ? U.pick(r, D.LEAVES) : from('leaf');
    L.flower = r() < 0.05 ? U.pick(r, D.FLOWERS).id : from('flower');
    L.eyes = r() < 0.06 ? U.pick(r, D.EYES) : from('eyes');
    L.pattern = r() < 0.08 ? U.pick(r, D.PATTERNS) : from('pattern');
    L.size = U.clamp(((A.looks.size || 1) + (B.looks.size || 1)) / 2 + (r() - 0.5) * 0.14, 0.84, 1.14);
    if (A.ancient && A.looks.size > 1.05) L.size = U.clamp(L.size - 0.08, 0.84, 1.14);
    if (B.ancient && B.looks.size > 1.05) L.size = U.clamp(L.size - 0.08, 0.84, 1.14);
    L.rare = r() < 0.05;
    L.src = src;
    return L;
  }

  function persFrom(S, parents) {
    const r = U.rnd(S);
    const ps = parents.filter((p) => p && !p.ancient);
    if (ps.length && r < 0.45) return ps[Math.floor(U.rnd(S) * ps.length)].pers;
    return D.PERS_IDS[Math.floor(U.rnd(S) * D.PERS_IDS.length)];
  }

  // =====================================================================
  //  新しいゲーム
  // =====================================================================
  E.newGame = function (seed) {
    seed = (seed >>> 0) || ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) || 1;
    const S = {
      v: 1, seed, rng: seed, gen: 1, phase: 'hill', step: 'party',
      kids: {}, nextId: 1, keyId: {}, roster: [], usedNames: [],
      plots: HILL.plots.map(() => null), hillR: D.HILL_R, foot: [],
      drops: 0,
      map: { rev: {}, taken: {}, opened: {}, vines: {}, foot: {}, edges: {}, stash: {}, seen: {}, greenR: 1 },
      exp: null, pend: [], planted: [], fruits: [], keeps: [], fid: 1,
      chron: [], tablets: [], blocks: [], combosSeen: [],
      flags: {}, stats: { exps: 0, born: 0, returned: 0, rooted: 0, drops: 0, steps: 0, springs: 0, wipes: 0 },
      last: null, ended: false, endKid: null, journeyNo: 0,
    };
    for (const f of D.FOUNDERS) {
      const k = newKid(S, { name: f.name, gen: 0, traits: f.traits, looks: f.looks, ancient: !!f.ancient, origin: !!f.origin, elder: !!f.elder, status: 'hill', pers: 'nonbiri' });
      k.plot = HILL.byAx[f.ax[0] + ',' + f.ax[1]]; k.plantedGen = 0; k.bornGen = 0;
      S.plots[k.plot] = k.id; S.keyId[f.key] = k.id;
      k.mem.push({ gen: 0, text: f.origin ? '芽吹きの一族が丘に来たときから立っている、いちばん古い木。' : 'ふちの丘に根を下ろした、先代の木。' });
    }
    for (const s of D.START_KIDS) {
      const k = newKid(S, { name: s.name, gen: 1, traits: s.traits, looks: s.looks, pers: s.pers, parents: s.parents.map((p) => S.keyId[p]) });
      k.bornGen = 1;
      const pn = k.parents.map((p) => S.kids[p].name);
      if (pn.length === 1) { k.fromKind = 'elder'; k.mem.push({ gen: 1, text: pn[0] + 'が落とした実から生まれた。' }); }
      else k.mem.push({ gen: 1, text: pn[0] + 'と' + pn[1] + 'の実から生まれた。' });
      S.roster.push(k.id);
    }
    revealAround(S, M.home, 3);
    // 山並みは霧の上にそびえ、はじめから見えている
    for (const cell of M.cells) if (cell.ch === 'M') S.map.rev[cell.id] = 1;
    // 山並みと源泉の場所は、はじめから見えている（霧の上にそびえる）
    S.chron.push({ gen: 1, text: 'ふちの丘で、四人の子が旅立ちの日を待っている。' });
    return S;
  };

  // =====================================================================
  //  地形の判定
  // =====================================================================
  E.treesAt = function (S, id) {
    const out = [];
    for (const kid in S.kids) { const k = S.kids[kid]; if (k.status === 'wild' && k.hex === id) out.push(k); }
    return out;
  };
  E.wildTrees = function (S) {
    const out = [];
    for (const kid in S.kids) { const k = S.kids[kid]; if (k.status === 'wild') out.push(k); }
    return out;
  };
  E.hillCount = function (S) {
    let n = 0;
    for (const id of S.plots) if (id && !S.kids[id].origin && !S.kids[id].elder) n++;
    return n + (S.foot ? S.foot.length : 0);
  };
  E.greenR = (S) => Math.min(N.greenMax, 1 + Math.floor(E.hillCount(S) / N.greenStep));
  // 丘に立っている木のぜんぶ（はじまりの木・先代の木・種の木・ふもとの木もふくむ）
  E.hillTotal = (S) => S.plots.filter(Boolean).length + (S.foot ? S.foot.length : 0);
  E.dew = (S) => Math.floor(E.hillCount(S) / N.dewStep);
  E.isOasis = (S, id) => M.cells[id].ch === 'O' || !!S.map.opened[id];
  E.isGreen = function (S, id) {
    const cell = M.cells[id];
    if (cell.ch === 'H') return true;
    if (!cell.t.greenable) return false;
    return E.dist(id, M.home) <= S.map.greenR;
  };
  E.treeAge = (S, k) => S.gen - k.rootedGen;
  E.treeGain = (S, k) => (E.treeAge(S, k) >= N.treeGrowGens ? N.treeRefill[1] : N.treeRefill[0]);

  E.canEnter = function (S, id, ab) {
    const t = M.cells[id].t;
    if (t.pass === false) return false;
    if (t.need && !ab[t.need]) return false;
    return true;
  };
  E.stepCost = function (S, id, ab) {
    const cell = M.cells[id];
    if (cell.ch === 'H') return 0;
    if (E.isGreen(S, id)) return 0;
    for (const kid in S.kids) { const k = S.kids[kid]; if (k.status === 'wild' && k.hex === id) return 0; }
    if (cell.t.rootFree && ab.root) return 0;
    return cell.t.cost;
  };
  // 位置 p から行ける一手の一覧（rev を渡すと、見えている場所だけに限る）
  E.moves = function (S, p, ab, revOnly) {
    const out = [];
    const cell = M.cells[p];
    const seen = (id) => !revOnly || !!S.map.rev[id];
    for (let d = 0; d < 6; d++) {
      const n = cell.nb[d];
      if (n < 0) continue;
      const nc = M.cells[n];
      if (E.canEnter(S, n, ab)) {
        if (seen(n)) out.push({ to: n, kind: 'walk', cost: E.stepCost(S, n, ab), d });
        continue;
      }
      // 飛びこえ
      if (nc.ch === '~' || nc.ch === '=') {
        const m1 = nc.nb[d];
        if (m1 < 0) continue;
        if (nc.ch === '~' && (ab.fluff || ab.firefly) && E.canEnter(S, m1, ab) && seen(m1)) {
          out.push({ to: m1, kind: 'jump', cost: Math.max(1, E.stepCost(S, m1, ab)), d, over: [n] });
          continue;
        }
        if (ab.firefly) {
          if (nc.ch === '=' && E.canEnter(S, m1, ab) && seen(m1)) {
            out.push({ to: m1, kind: 'fly', cost: Math.max(1, E.stepCost(S, m1, ab)), d, over: [n] });
            continue;
          }
          const mc = M.cells[m1];
          if (mc.ch === '~' || mc.ch === '=') {
            const m2 = mc.nb[d];
            if (m2 >= 0 && E.canEnter(S, m2, ab) && seen(m2)) out.push({ to: m2, kind: 'fly', cost: Math.max(1, E.stepCost(S, m2, ab)), d, over: [n, m1] });
          }
        }
      }
    }
    const sh = M.shaft[p];
    if (sh && (ab.vine || S.map.vines[sh.pair]) && seen(sh.to)) out.push({ to: sh.to, kind: 'shaft', cost: N.shaftCost, d: -1 });
    return out;
  };

  // =====================================================================
  //  霧と発見
  // =====================================================================
  function revealAround(S, center, rad) {
    const C = M.cells[center];
    const fresh = [];
    for (const cell of M.cells) {
      if (U.axDist(C.q, C.ar, cell.q, cell.ar) <= rad && !S.map.rev[cell.id]) {
        S.map.rev[cell.id] = 1; fresh.push(cell.id);
      }
    }
    return fresh;
  }
  E.visionAt = function (S, id, ab) {
    let v = N.vision;
    if (ab.glow) v += N.visionGlow;
    if (M.cells[id].t.high) v += N.visionHigh;
    return v;
  };
  // 越えられない場所の種類（初めて見たときに覚える）
  E.blockKind = function (S, id) {
    const ch = M.cells[id].ch;
    if (ch === '^') return 'cliff';
    if (ch === '#') return 'thorn';
    if (ch === '~') return 'chasm';
    if (ch === 'D') return 'dark';
    if (ch === '=') return 'rift';
    if (ch === 'V') return 'shaft';
    if (ch === 'U' && !S.map.opened[id]) return 'dspring';
    if (ch === 'S') return 'spring';
    return null;
  };
  E.BLOCK_NEED = { cliff: 'tendril', thorn: 'thorn', chasm: 'fluff', dark: 'glow', rift: 'firefly', shaft: 'vine', dspring: 'spring', spring: 'spring' };
  E.canHandle = function (S, kind, ab) {
    if (kind === 'chasm') return !!(ab.fluff || ab.firefly);
    if (kind === 'shaft') return !!(ab.vine || Object.keys(S.map.vines).length);
    return !!ab[E.BLOCK_NEED[kind]];
  };

  // =====================================================================
  //  旅（遠征）
  // =====================================================================
  E.startExpedition = function (S, ids) {
    if (S.phase !== 'hill' || S.step !== 'party') throw new Error('not party step');
    ids = ids.filter((id, i) => S.roster.indexOf(id) >= 0 && ids.indexOf(id) === i);
    if (ids.length < 1 || ids.length > 3) throw new Error('party size');
    S.roster = S.roster.filter((x) => ids.indexOf(x) < 0);
    let cap = 0;
    for (const id of ids) { const k = S.kids[id]; k.status = 'exp'; k.trips++; cap += E.kidCap(k); }
    S.journeyNo++;
    const greenBefore = S.map.greenR;
    S.map.greenR = E.greenR(S);
    S.exp = {
      members: ids.slice(), start: ids.slice(), water: cap, cap, pos: M.home, used: {},
      carry: { drops: 0, seeds: [], keeps: [] }, steps: 0, trail: [M.home], rooted: [],
      deeds: {}, newHexes: 0, tablets: [], springs: [], vines: [], gen: S.gen, firsts: [], kinSeen: {},
    };
    for (const id of ids) S.exp.deeds[id] = { drops: 0, abil: {}, seed: null, spring: false, vine: false, rest: [] };
    S.phase = 'exp'; S.step = null;
    const ab = E.abilities(S, ids);
    const fresh = revealAround(S, M.home, Math.max(E.visionAt(S, M.home, ab), S.map.greenR + 1));
    S.exp.newHexes += fresh.length;
    const ev = [{ type: 'depart', ids: ids.slice() }];
    if (S.map.greenR > greenBefore) ev.push({ type: 'greener', from: greenBefore, to: S.map.greenR });
    return ev.concat(discoverEvents(S, fresh, ab));
  };

  function discoverEvents(S, fresh, ab) {
    const ev = [];
    for (const id of fresh) {
      const kind = E.blockKind(S, id);
      if (kind && S.blocks.indexOf(kind) < 0) {
        S.blocks.push(kind);
        ev.push({ type: 'discover', kind, at: id, can: E.canHandle(S, kind, ab) });
      }
      for (const oi of M.cells[id].objs) {
        if (!S.map.seen[oi]) { S.map.seen[oi] = 1; }
      }
    }
    if (fresh.length) ev.push({ type: 'reveal', ids: fresh });
    return ev;
  }

  E.validMove = function (S, to, kind) {
    const ex = S.exp; if (!ex) return null;
    const ab = E.abilities(S, ex.members);
    return E.moves(S, ex.pos, ab, true).find((m) => m.to === to && (!kind || m.kind === kind)) || null;
  };

  E.doMove = function (S, mv) {
    const ex = S.exp;
    if (!ex) return [];
    const ab = E.abilities(S, ex.members);
    const real = E.moves(S, ex.pos, ab, true).find((m) => m.to === mv.to && (!mv.kind || m.kind === mv.kind));
    if (!real) return [{ type: 'invalid' }];
    if (ex.water < real.cost) return [{ type: 'nowater', need: real.cost }];
    const from = ex.pos;
    ex.water -= real.cost; ex.pos = real.to; ex.steps++; S.stats.steps++;
    ex.trail.push(real.to);
    S.map.foot[real.to] = (S.map.foot[real.to] || 0) + 1;
    const ek = Math.min(from, real.to) + '-' + Math.max(from, real.to);
    S.map.edges[ek] = (S.map.edges[ek] || 0) + 1;
    const ev = [{ type: 'move', from, to: real.to, kind: real.kind, cost: real.cost, over: real.over || null }];
    // 力を使った瞬間
    const cell = M.cells[real.to];
    const use = (abil, trait) => {
      const who = E.whoHas(S, ex.members, trait);
      if (who) { const dd = ex.deeds[who].abil; dd[abil] = (dd[abil] || 0) + 1; }
      ev.push({ type: 'abil', abil, kid: who });
    };
    if (real.kind === 'jump') use('jump', ab.fluff ? 'fluff' : 'firefly');
    if (real.kind === 'fly') use('firefly', 'firefly');
    if (real.kind === 'shaft') {
      const sh = M.shaft[from];
      if (!S.map.vines[sh.pair]) {
        const who = E.whoHas(S, ex.members, 'vine');
        S.map.vines[sh.pair] = who || true;
        ex.vines.push(sh.pair);
        if (who) ex.deeds[who].vine = true;
        ev.push({ type: 'vineplaced', kid: who });
      }
      use('vine', 'vine');
    }
    if (cell.ch === '^') use('climb', 'tendril');
    if (cell.ch === '#') use('thorn', 'thorn');
    if (cell.ch === 'D') use('glow', 'glow');
    if (cell.t.rootFree && ab.root && real.cost === 0 && !E.isGreen(S, real.to)) ev.push({ type: 'rootfree', kid: E.whoHas(S, ex.members, 'root') });
    if (cell.ch === 's' || cell.ch === 'd') ev.push({ type: 'harsh', kind: cell.ch });
    arrive(S, real.to, ev, ab);
    return ev;
  };

  function arrive(S, id, ev, ab) {
    const ex = S.exp;
    const cell = M.cells[id];
    const fresh = revealAround(S, id, E.visionAt(S, id, ab));
    // 縦穴の口：光るつるをたらせる（たらしてある）なら、底のまわりも見える
    const sh = M.shaft[id];
    if (sh && (ab.vine || S.map.vines[sh.pair])) for (const f of revealAround(S, sh.to, 1)) fresh.push(f);
    ex.newHexes += fresh.length;
    for (const e of discoverEvents(S, fresh, ab)) ev.push(e);
    if (id === M.home) { ev.push({ type: 'home' }); return; }
    // 涸れ泉をひらく
    if (cell.ch === 'U' && !S.map.opened[id] && ab.spring) {
      const who = E.whoHas(S, ex.members, 'spring');
      S.map.opened[id] = who || true; S.stats.springs++;
      ex.springs.push(id);
      if (who) ex.deeds[who].spring = true;
      ev.push({ type: 'springopen', at: id, kid: who });
    }
    // 水場（ひらいた泉もふくむ）：何度でも、水がいっぱいになる
    if (E.isOasis(S, id)) {
      const miss = ex.cap - ex.water;
      if (miss > 0) {
        ex.water = ex.cap;
        ev.push({ type: 'refill', src: 'oasis', gain: miss, at: id });
      }
    }
    // 荒野の木（仲間の木陰）
    for (const t of E.treesAt(S, id)) {
      const key = 't' + t.id;
      if (!ex.used[key]) {
        const g = E.treeGain(S, t);
        const miss = ex.cap - ex.water;
        if (miss >= g) {
          ex.used[key] = 1; ex.water += g;
          for (const m of ex.members) ex.deeds[m].rest.push(t.id);
          ev.push({ type: 'rest', tree: t.id, gain: g, at: id });
        } else if (miss > 0) {
          ex.water = ex.cap;
          ev.push({ type: 'sip', gain: miss, at: id, tree: t.id });
        } else {
          ev.push({ type: 'visit', tree: t.id, at: id });
        }
      } else {
        ev.push({ type: 'visit', tree: t.id, at: id });
      }
      // 形見の実（根を張った次の世代から実る）
      if (!t.keepTaken && E.treeAge(S, t) >= 1) {
        t.keepTaken = true;
        ex.carry.keeps.push(t.id);
        ev.push({ type: 'keep', tree: t.id });
      }
    }
    // 倒れた探索隊が残したもの
    const st = S.map.stash[id];
    if (st) {
      ex.carry.drops += st.drops;
      for (const s of st.seeds) ex.carry.seeds.push(s);
      for (const k of st.keeps) ex.carry.keeps.push(k);
      delete S.map.stash[id];
      ev.push({ type: 'stash', drops: st.drops, seeds: st.seeds.slice(), at: id });
    }
    // 置かれたもの
    for (const oi of cell.objs) {
      if (S.map.taken[oi]) continue;
      const o = D.OBJECTS[oi];
      if (o[2] === 'drop') {
        S.map.taken[oi] = 1; ex.carry.drops += o[3];
        const who = ex.members[(ex.steps + oi) % ex.members.length];
        ex.deeds[who].drops += o[3];
        ev.push({ type: 'drop', n: o[3], kid: who, at: id, obj: oi });
      } else if (o[2] === 'seed') {
        S.map.taken[oi] = 1; ex.carry.seeds.push(o[3]);
        const who = ex.members[0];
        ex.deeds[who].seed = o[3];
        ev.push({ type: 'seed', trait: o[3], kid: who, at: id, obj: oi });
      } else if (o[2] === 'tablet') {
        S.map.taken[oi] = 1;
        if (S.tablets.indexOf(o[3]) < 0) S.tablets.push(o[3]);
        ex.tablets.push(o[3]);
        ev.push({ type: 'tablet', id: o[3], at: id, obj: oi });
      }
    }
    if (cell.ch === 'S') ev.push({ type: 'spring', can: !!ab.spring, at: id });
  }

  // 根を張る（いつでも選べる。水を託し、その場所に木として残る）
  // 根はどこにでも張れる（丘の上をのぞく）。水が尽きて動けなくなっても、根を張れば旅を終えられる
  E.canRoot = function (S) {
    const ex = S.exp;
    return !!ex && ex.pos !== M.home;
  };
  E.rootKid = function (S, kidId) {
    const ex = S.exp;
    if (!ex || ex.members.indexOf(kidId) < 0 || !E.canRoot(S)) return [{ type: 'invalid' }];
    const k = S.kids[kidId];
    const words = D.LINES.root[k.pers] || D.LINES.root.nonbiri;
    k.words = words[Math.floor(U.rnd(S) * words.length)];
    k.status = 'wild'; k.hex = ex.pos; k.rootedGen = S.gen;
    ex.members = ex.members.filter((x) => x !== kidId);
    ex.rooted.push(kidId);
    ex.cap -= E.kidCap(k);
    const before = ex.water;
    ex.water = Math.min(ex.cap, ex.water + N.rootGift);
    ex.used['t' + k.id] = 1;
    S.stats.rooted++;
    const ev = [{ type: 'rooted', kid: kidId, at: ex.pos, gain: ex.water - before }];
    if (!ex.members.length) {
      // 全員が根を張った：持ち物は最後の木の根元に眠る
      const st = S.map.stash[ex.pos] || { drops: 0, seeds: [], keeps: [] };
      st.drops += ex.carry.drops; st.seeds = st.seeds.concat(ex.carry.seeds); st.keeps = st.keeps.concat(ex.carry.keeps);
      if (st.drops || st.seeds.length || st.keeps.length) S.map.stash[ex.pos] = st;
      S.stats.wipes++;
      ev.push({ type: 'wipe', at: ex.pos });
      ev.push.apply(ev, E.endExpedition(S, false));
    }
    return ev;
  };

  // 旅のおわり（帰還 or 全員が根を張った）
  E.endExpedition = function (S, returned) {
    const ex = S.exp;
    const ret = returned ? ex.members.slice() : [];
    const sum = {
      gen: S.gen, start: ex.start.slice(), returned: ret, rooted: ex.rooted.slice(),
      drops: returned ? ex.carry.drops : 0, lostDrops: returned ? 0 : ex.carry.drops,
      seeds: returned ? ex.carry.seeds.slice() : [], keeps: returned ? ex.carry.keeps.slice() : [],
      tablets: ex.tablets.slice(), springs: ex.springs.slice(), vines: ex.vines.slice(),
      steps: ex.steps, newHexes: ex.newHexes, bonus: 0, dew: 0, greenBefore: S.map.greenR, greenAfter: S.map.greenR,
    };
    // 思い出
    for (const id of ex.start) {
      const k = S.kids[id];
      const dd = ex.deeds[id];
      k.mem.push({ gen: S.gen, text: memoryText(S, k, dd, ret.indexOf(id) >= 0) });
    }
    if (returned) {
      S.drops += ex.carry.drops; S.stats.drops += ex.carry.drops;
      if (ex.start.length === 3 && ret.length === 3) { sum.bonus = N.fullReturnBonus; S.drops += sum.bonus; }
      for (const id of ret) { S.kids[id].status = 'returned'; S.pend.push({ kind: 'kid', id }); }
      for (const t of ex.carry.seeds) S.pend.push({ kind: 'seed', trait: t });
      S.keeps = ex.carry.keeps.slice();
      S.stats.returned += ret.length;
    } else {
      S.keeps = [];
    }
    S.chron.push({ gen: S.gen, text: chronText(S, sum) });
    S.last = sum;
    S.exp = null;
    S.stats.exps++;
    // 次の世代へ
    S.gen += 1;
    S.phase = 'hill';
    S.planted = []; S.fruits = [];
    S.step = S.pend.length ? 'plant' : 'sprout';
    if (S.step === 'sprout') E.beginSprout(S);
    return [{ type: 'end', returned: !!returned, sum }];
  };

  function memoryText(S, k, dd, back) {
    const parts = [];
    if (dd.seed) parts.push('いにしえの「' + D.TRAITS[dd.seed].name + '」の種を見つけた');
    if (dd.spring) parts.push('涸れ泉をひらいた');
    if (dd.vine) parts.push('縦穴に光るつるを垂らした');
    const ab = dd.abil;
    if (ab.climb) parts.push('巻きひげで崖をのぼった');
    if (ab.jump) parts.push('綿毛で裂け目を飛びこえた');
    if (ab.firefly) parts.push('夜風に乗って大裂け目をわたった');
    if (ab.thorn) parts.push('茨をかきわけた');
    if (ab.glow) parts.push('暗い洞を照らした');
    if (dd.drops) parts.push('しずくを' + dd.drops + 'つ見つけた');
    if (dd.rest.length) {
      const t = S.kids[dd.rest[0]];
      if (t) parts.push(t.name + 'の木陰で休んだ');
    }
    let s = '第' + S.gen + '世代の旅。';
    s += parts.length ? parts.slice(0, 3).join('。') + '。' : '荒野を歩いた。';
    if (back) s += '丘に帰り、根を下ろした。';
    else if (k.status === 'wild') s += '旅の途中で根を張った。';
    return s;
  }
  function chronText(S, sum) {
    const names = (ids) => ids.map((id) => S.kids[id].name).join('・');
    let s = '第' + sum.gen + '世代の旅（' + names(sum.start) + '）：';
    if (sum.returned.length) s += names(sum.returned) + 'が帰り、しずく' + (sum.drops + sum.bonus) + 'を持ち帰った。';
    else s += 'だれも丘に帰らなかった。';
    if (sum.rooted.length) s += names(sum.rooted) + 'が荒野に根を張った。';
    for (const t of sum.seeds) s += 'いにしえの「' + D.TRAITS[t].name + '」の種を見つけた。';
    if (sum.springs.length) s += '涸れ泉をひらいた。';
    if (sum.vines.length) s += '縦穴に光るつるを垂らした。';
    return s;
  }

  // =====================================================================
  //  丘：植える・実る・芽吹く
  // =====================================================================
  E.pendItem = (S, i) => S.pend[i];
  E.plotOpen = (S, i) => HILL.plots[i].ring <= (S.hillR || D.HILL_R);
  E.freePlots = function (S) {
    let n = 0;
    for (let i = 0; i < S.plots.length; i++) if (!S.plots[i] && E.plotOpen(S, i)) n++;
    return n;
  };
  // ある区画に植えたら、どの実ができるか（植える前の予告）
  E.previewPlant = function (S, item, plot) {
    if (S.plots[plot] || !E.plotOpen(S, plot)) return null;
    const probe = item.kind === 'kid' ? S.kids[item.id] : { id: 'seed-' + item.trait + '-' + S.gen, traits: [item.trait], looks: D.ANCIENT[item.trait].looks, ancient: true };
    const out = [];
    for (const nb of HILL.plots[plot].nb) {
      const tid = S.plots[nb];
      if (!tid) continue;
      const T = S.kids[tid];
      const pid = item.kind === 'kid' ? probe.id : 'anc_' + item.trait;
      const traits = E.crossTraits(S, { id: pid, traits: probe.traits }, T);
      out.push({ with: tid, plot: nb, traits, combo: D.comboOf(traits[0], traits[1]) });
    }
    // となりに木がなければ、自分の面影の実（同じ特徴）がひとつ
    if (!out.length) out.push({ with: null, self: true, plot, traits: probe.traits.slice(), combo: D.comboOf(probe.traits[0], probe.traits[1]) });
    return out;
  };

  E.plant = function (S, pendIndex, plot) {
    if (S.phase !== 'hill' || S.step !== 'plant') throw new Error('not plant step');
    const item = S.pend[pendIndex];
    if (!item || S.plots[plot] || !E.plotOpen(S, plot)) return null;
    let k;
    if (item.kind === 'kid') {
      k = S.kids[item.id];
    } else {
      const A = D.ANCIENT[item.trait];
      // 種から育つ木の id は種ごとに決まっている（予告と結果を一致させ、植えなおしで実が変わらないように）
      k = newKid(S, { id: 'anc_' + item.trait, name: A.name, gen: 0, traits: [item.trait], looks: A.looks, ancient: true, status: 'hill', pers: 'yume' });
      k.mem.push({ gen: S.gen, text: '荒野で見つかった、いにしえの種から育った木。' });
    }
    k.status = 'hill'; k.plot = plot; k.plantedGen = S.gen;
    S.plots[plot] = k.id;
    S.pend.splice(pendIndex, 1);
    const fruits = [];
    for (const nb of HILL.plots[plot].nb) {
      const tid = S.plots[nb];
      if (!tid || tid === k.id) continue;
      const T = S.kids[tid];
      const traits = E.crossTraits(S, k, T);
      const f = { id: 'f' + (S.fid++), kind: 'pair', a: k.id, b: tid, pa: plot, pb: nb, traits, combo: D.comboOf(traits[0], traits[1]) };
      S.fruits.push(f); fruits.push(f);
    }
    if (!fruits.length) {
      const f = { id: 'f' + (S.fid++), kind: 'self', a: k.id, b: null, pa: plot, traits: k.traits.slice(), combo: E.combo(k) };
      S.fruits.push(f); fruits.push(f);
    }
    S.planted.push({ id: k.id, item, plot, fruits: fruits.map((f) => f.id) });
    // 丘が木でいっぱいになってきたら、ひとまわり広がる
    let expanded = false;
    if (E.freePlots(S) < 3 && S.hillR < D.HILL_RMAX) {
      S.hillR = D.HILL_RMAX; expanded = true;
      S.chron.push({ gen: S.gen, text: '丘が木でいっぱいになり、ふもとまで緑がひろがった。' });
    }
    return { kid: k.id, fruits, expanded };
  };
  // 丘にもう空きがないとき：ふもとに植える（となりの木がないので、自分の面影の実がひとつ）
  E.plantFoot = function (S, pendIndex) {
    if (S.phase !== 'hill' || S.step !== 'plant' || E.freePlots(S) > 0) return null;
    const item = S.pend[pendIndex];
    if (!item) return null;
    let k;
    if (item.kind === 'kid') k = S.kids[item.id];
    else {
      const A = D.ANCIENT[item.trait];
      k = newKid(S, { id: 'anc_' + item.trait, name: A.name, gen: 0, traits: [item.trait], looks: A.looks, ancient: true, status: 'hill', pers: 'yume' });
    }
    S.fruits.push({ id: 'f' + (S.fid++), kind: 'self', a: k.id, b: null, pa: null, traits: k.traits.slice(), combo: E.combo(k) });
    k.status = 'hill'; k.plot = null; k.plantedGen = S.gen;
    S.pend.splice(pendIndex, 1);
    S.foot.push(k.id);
    return { kid: k.id };
  };
  // 植えなおし（芽吹かせる前なら取り消せる）
  E.unplant = function (S, kidId) {
    if (S.step !== 'plant') return false;
    const pi = S.planted.findIndex((p) => p.id === kidId);
    if (pi < 0) return false;
    const p = S.planted[pi];
    S.fruits = S.fruits.filter((f) => p.fruits.indexOf(f.id) < 0);
    S.plots[p.plot] = null;
    const k = S.kids[kidId];
    if (p.item.kind === 'kid') { k.status = 'returned'; k.plot = null; k.plantedGen = null; }
    else { delete S.kids[kidId]; }
    S.pend.push(p.item);
    S.planted.splice(pi, 1);
    return true;
  };

  E.beginSprout = function (S) {
    S.step = 'sprout';
    // 形見の実を、芽吹かせられる実として並べる
    for (const tid of S.keeps) {
      const T = S.kids[tid];
      if (!T) continue;
      S.fruits.push({ id: 'f' + (S.fid++), kind: 'keep', a: tid, b: null, traits: T.traits.slice(), combo: E.combo(T) });
    }
    S.keeps = [];
    // 一族からある力が消えかけたら、その力をもつ古い木（はじまりの木々・いにしえの木）が実を落とす
    for (const t of D.TRAIT_IDS) {
      const inRoster = S.roster.some((id) => S.kids[id].traits.indexOf(t) >= 0);
      const inFruit = S.fruits.some((f) => f.traits.indexOf(t) >= 0);
      if (inRoster || inFruit) continue;
      const elder = Object.values(S.kids).find((k) => k.status === 'hill' && (k.origin || k.elder || k.ancient) && k.traits.indexOf(t) >= 0);
      if (!elder) continue;
      S.fruits.push({ id: 'f' + (S.fid++), kind: 'elder', a: elder.id, b: null, pa: elder.plot, traits: [t], combo: null });
    }
    // 源泉に要る「いずみ根」の子が一族にいなければ、はじまりの木（根と多肉の葉をもつ）が実を落とす
    if (!S.roster.some((id) => E.combo(S.kids[id]) === 'spring') && !S.fruits.some((f) => f.combo === 'spring')) {
      const o = S.kids[S.keyId.origin];
      if (o && o.status === 'hill') S.fruits.push({ id: 'f' + (S.fid++), kind: 'elder', a: o.id, b: null, pa: o.plot, traits: ['root', 'succ'], combo: 'spring' });
    }
    // 朝露（丘の木が多いほど、しずくを結ぶ）
    const dew = E.dew(S);
    if (dew > 0 && !S.flags['dew' + S.gen]) {
      S.flags['dew' + S.gen] = 1;
      S.drops += dew;
      if (S.last) S.last.dew = dew;
    }
  };
  E.finishPlanting = function (S) {
    if (S.step !== 'plant') return;
    if (S.pend.length) return false;
    E.beginSprout(S);
    return true;
  };

  E.canSprout = (S) => S.drops > 0 && S.roster.length < N.rosterMax;
  E.sprout = function (S, fruitId) {
    if (S.step !== 'sprout') throw new Error('not sprout step');
    const fi = S.fruits.findIndex((f) => f.id === fruitId);
    if (fi < 0 || !E.canSprout(S)) return null;
    const f = S.fruits[fi];
    S.fruits.splice(fi, 1);
    S.drops -= 1;
    let k;
    if (f.kind === 'pair') {
      const A = S.kids[f.a], B = S.kids[f.b];
      const looks = mixLooks(S, A, B);
      k = newKid(S, { name: takeName(S), gen: S.gen, traits: f.traits, looks, pers: persFrom(S, [A, B]), parents: [A.id, B.id] });
    } else {
      // 形見の実・面影の実・古い木が落とした実：ひとりの親の面影を継ぐ
      const T = S.kids[f.a];
      const looks = U.deepCopy(T.looks);
      looks.hue = Math.round((looks.hue + (U.rnd(S) - 0.5) * (f.kind === 'elder' ? 22 : 8) + 360) % 360);
      looks.size = U.clamp((looks.size || 1) + (U.rnd(S) - 0.5) * 0.06, 0.84, 1.14);
      if (T.ancient && looks.size > 1.05) looks.size = 1.0;
      looks.src = { hue: T.id, leaf: T.id, flower: T.id, eyes: T.id, pattern: T.id };
      k = newKid(S, { name: takeName(S), gen: S.gen, traits: f.traits, looks, pers: T.pers, parents: [T.id], keepOf: f.kind === 'keep' ? T.id : null });
      k.fromKind = f.kind;
    }
    k.bornGen = S.gen;
    k.mem.push({ gen: S.gen, text: bornText(S, k) });
    S.roster.push(k.id);
    S.stats.born++;
    const c = E.combo(k);
    let newCombo = false;
    if (c && S.combosSeen.indexOf(c) < 0) { S.combosSeen.push(c); newCombo = true; }
    return { kid: k.id, newCombo: newCombo ? c : null };
  };
  function bornText(S, k) {
    const ps = k.parents.map((p) => S.kids[p]).filter(Boolean);
    if (k.keepOf) return '第' + S.gen + '世代。荒野に根を張った' + ps[0].name + 'の形見の実から生まれた。';
    if (k.fromKind === 'self') return '第' + S.gen + '世代。ひとりで根を下ろした' + ps[0].name + 'の、面影の実から生まれた。';
    if (k.fromKind === 'elder') return '第' + S.gen + '世代。一族から「' + (E.combo(k) ? D.COMBOS[E.combo(k)].name : D.TRAITS[k.traits[0]].name) + '」が消えかけたとき、' + ps[0].name + 'が落とした実から生まれた。';
    return '第' + S.gen + '世代。' + ps.map((p) => p.name).join('と') + 'の実から生まれた。';
  }

  // 旅支度へ（子が三人に満たなければ、はじまりの木が実を落とす）
  E.toParty = function (S) {
    if (S.step !== 'sprout' && S.step !== 'party') return [];
    S.fruits = [];
    S.step = 'party';
    const added = [];
    const origin = S.kids[S.keyId.origin];
    while (S.roster.length < 3) {
      const r = U.rnd(S);
      const t = origin.traits[Math.floor(r * origin.traits.length)];
      const looks = U.deepCopy(origin.looks);
      looks.size = 0.92 + U.rnd(S) * 0.1;
      looks.hue = Math.round((looks.hue + (U.rnd(S) - 0.5) * 24 + 360) % 360);
      looks.flower = U.pick(() => U.rnd(S), D.FLOWERS).id;
      looks.eyes = U.pick(() => U.rnd(S), D.EYES);
      looks.leaf = U.pick(() => U.rnd(S), D.LEAVES);
      const k = newKid(S, { name: takeName(S), gen: S.gen, traits: [t], looks, pers: D.PERS_IDS[Math.floor(U.rnd(S) * 8)], parents: [origin.id], founderKid: true });
      k.mem.push({ gen: S.gen, text: '第' + S.gen + '世代。一族がとだえないよう、はじまりの木が落とした実から生まれた。' });
      S.roster.push(k.id);
      added.push(k.id);
      S.stats.born++;
    }
    return added;
  };

  // =====================================================================
  //  源泉（結末）
  // =====================================================================
  // 根を張る前の見通し：その子がぬけると、なくなる力・水・帰り道
  E.rootPreview = function (S, kidId) {
    const ex = S.exp;
    if (!ex || ex.members.indexOf(kidId) < 0) return null;
    const k = S.kids[kidId];
    const rest = ex.members.filter((x) => x !== kidId);
    if (!rest.length) return { last: true, lost: [], water: 0, cap: 0, need: 0, canReturn: false, why: null };
    const before = E.abilities(S, ex.members), after = E.abilities(S, rest);
    const lost = Object.keys(before).filter((t) => before[t] > 0 && !after[t]);
    const cap = ex.cap - E.kidCap(k);
    const water = Math.min(cap, ex.water + N.rootGift);
    const nm = E.needMap(S, after, cap, ex.used);
    const need = nm[ex.pos];
    const canReturn = need !== Infinity && need <= water;
    return { last: false, lost, water, cap, need, canReturn, why: canReturn ? null : need === Infinity ? 'path' : 'water' };
  };
  // 見つけた碑と種の数
  E.progress = function (S) {
    const out = { tablets: 0, tabletsAll: 0, seeds: 0, seedsAll: 0 };
    D.OBJECTS.forEach((o, i) => {
      if (o[2] === 'tablet') { out.tabletsAll++; if (S.map.taken[i]) out.tablets++; }
      if (o[2] === 'seed') { out.seedsAll++; if (S.map.taken[i]) out.seeds++; }
    });
    return out;
  };

  E.canRevive = function (S) {
    const ex = S.exp;
    if (!ex || ex.pos !== M.spring) return false;
    return ex.members.some((id) => E.combo(S.kids[id]) === 'spring');
  };
  E.revive = function (S, kidId) {
    if (!E.canRevive(S)) return false;
    const k = S.kids[kidId];
    if (!k || E.combo(k) !== 'spring' || S.exp.members.indexOf(kidId) < 0) return false;
    const ex = S.exp;
    for (const id of ex.start) {
      const kk = S.kids[id];
      const dd = ex.deeds[id];
      kk.mem.push({ gen: S.gen, text: memoryText(S, kk, dd, false).replace('荒野を歩いた。', '源泉にたどりついた。') });
    }
    k.status = 'spring'; k.hex = M.spring; k.rootedGen = S.gen;
    k.words = '水よ、めぐれ。みんなの木まで。';
    k.mem.push({ gen: S.gen, text: '源泉の底に根を下ろし、水をよみがえらせた。' });
    S.endKid = kidId;
    S.endParty = ex.members.slice();
    S.chron.push({ gen: S.gen, text: '第' + S.gen + '世代の旅：' + k.name + 'が源泉に根を下ろし、水がよみがえった。' });
    // 仲間たちは、よみがえった川をくだって丘へ帰る
    for (const id of ex.members) if (id !== kidId) { S.kids[id].status = 'hill-home'; }
    S.exp = null;
    S.phase = 'ending';
    S.ended = true;
    S.stats.exps++;
    return true;
  };

  // =====================================================================
  //  帰り道の計算（木陰・水場での回復も考える）
  // =====================================================================
  // need[h]: h に立っているとき（h での回復のあと）丘へ帰るのに要る最小の水。
  // need.par[h] は、そこから帰るときに進む一手。
  // 休み場は一つの道で一度しか使えないので、帰り道は「同じ場所を二度通らない道」に限る
  // （水場と木陰を行き来して水がふえ続ける、という見かけの近道を数えない）。
  E.needMap = function (S, ab, cap, used) {
    const n = M.cells.length;
    const need = new Float64Array(n).fill(Infinity);
    const par = new Array(n).fill(null);
    need[M.home] = 0;
    const nodes = [];
    const mv = {};
    const here = S.exp ? S.exp.pos : -1;
    for (const cell of M.cells) {
      if (!S.map.rev[cell.id]) continue;
      if (!E.canEnter(S, cell.id, ab) && cell.id !== M.home && cell.id !== here) continue;
      nodes.push(cell.id);
      mv[cell.id] = E.moves(S, cell.id, ab, true);
    }
    const gainAt = {};
    for (const id of nodes) gainAt[id] = refillInfo(S, id, ab, used);
    // from から丘までの道すじに h がふくまれるか
    const inChain = (from, h) => {
      let cur = from, g = 0;
      while (cur !== M.home && g++ < n) {
        if (cur === h) return true;
        const p = par[cur];
        if (!p) return false;
        cur = p.to;
      }
      return false;
    };
    let changed = true, iter = 0;
    while (changed && iter < 300) {
      changed = false; iter++;
      for (const h of nodes) {
        if (h === M.home) continue;
        for (const m of mv[h]) {
          if (need[m.to] === Infinity) continue;
          const x = arrivalNeed(gainAt[m.to], need[m.to], cap);
          if (x === Infinity) continue;
          const v = m.cost + x;
          if (v > cap || v > need[h]) continue;
          if (v === need[h]) {
            // 同じ水なら、丘に近づく一手を選ぶ（値は変わらないので、くり返しの合図は出さない）
            if (!par[h] || E.dist(m.to, M.home) >= E.dist(par[h].to, M.home) || inChain(m.to, h)) continue;
            par[h] = m;
            continue;
          }
          if (inChain(m.to, h)) continue;
          need[h] = v; par[h] = m; changed = true;
        }
      }
    }
    need.par = par;
    return need;
  };
  function refillInfo(S, id, ab, used) {
    if (!id && id !== 0) return null;
    if (id === M.home) return null;
    const cell = M.cells[id];
    if (cell.ch === 'O' || S.map.opened[id] || (cell.ch === 'U' && ab.spring)) return { full: true };
    let g = 0;
    const trees = [];
    for (const t of E.treesAt(S, id)) if (!used['t' + t.id]) { g += E.treeGain(S, t); trees.push(t); }
    return g ? { gain: g, trees } : null;
  }
  // その場所に着いたときの水の変化（arrive と同じきまり）。used を書きかえる
  function applyRest(S, id, ab, used, w, cap) {
    const info = refillInfo(S, id, ab, used);
    if (!info) return w;
    if (info.full) return cap;
    for (const t of info.trees) {
      const g = E.treeGain(S, t), miss = cap - w;
      if (miss >= g) { used['t' + t.id] = 1; w += g; }
      else if (miss > 0) w = cap;
    }
    return w;
  }
  E.applyRest = applyRest;
  function arrivalNeed(info, needN, cap) {
    if (needN === Infinity) return Infinity;
    if (!info) return needN;
    if (info.full) return needN <= cap ? 0 : Infinity;
    return Math.max(0, needN - info.gain);
  }

  // 最小の水で行ける経路（見えている場所だけを通る）
  E.findPath = function (S, from, to, ab) {
    if (from === to) return [];
    const n = M.cells.length;
    const dist = new Float64Array(n).fill(Infinity);
    const prev = new Array(n).fill(null);
    dist[from] = 0;
    const open = [from];
    const inOpen = new Uint8Array(n); inOpen[from] = 1;
    while (open.length) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
      const h = open[bi]; open.splice(bi, 1); inOpen[h] = 0;
      if (h === to) break;
      if (h === M.home && h !== from) continue; // 丘を通り抜けない
      for (const m of E.moves(S, h, ab, true)) {
        // 一歩ごとに少し上乗せして、同じ水なら歩数の少ない道を選ぶ
        const foot = S.map.foot[m.to] ? 0 : 0.002;
        const v = dist[h] + m.cost + 0.01 + foot;
        if (v < dist[m.to]) {
          dist[m.to] = v; prev[m.to] = { from: h, m };
          if (!inOpen[m.to]) { open.push(m.to); inOpen[m.to] = 1; }
        }
      }
    }
    if (!prev[to]) return null;
    const path = [];
    let cur = to;
    while (cur !== from) { const p = prev[cur]; path.unshift(p.m); cur = p.from; }
    return path;
  };

  // 経路を歩いたときの水の動きを先読みする
  E.simulate = function (S, path) {
    const ex = S.exp;
    const ab = E.abilities(S, ex.members);
    let w = ex.water;
    const used = Object.assign({}, ex.used);
    const steps = [];
    let fail = -1;
    for (let i = 0; i < path.length; i++) {
      const m = path[i];
      if (w < m.cost) { fail = i; break; }
      w -= m.cost;
      const before = w;
      w = applyRest(S, m.to, ab, used, w, ex.cap);
      steps.push({ to: m.to, cost: m.cost, gain: w - before, water: w, kind: m.kind });
    }
    return { steps, fail, water: w, used };
  };
  // ここから丘へ帰るのに要る水（いまの仲間・いまの回復状況で）
  E.returnNeed = function (S, at, usedOverride) {
    const ex = S.exp;
    const ab = E.abilities(S, ex.members);
    const need = E.needMap(S, ab, ex.cap, usedOverride || ex.used);
    return need[at === undefined ? ex.pos : at];
  };
  // 丘へ帰るいちばん楽な道（帰り道の計算がえらんだ一手をたどる）
  E.returnPath = function (S) {
    const ex = S.exp;
    const ab = E.abilities(S, ex.members);
    const need = E.needMap(S, ab, ex.cap, ex.used);
    if (need[ex.pos] === Infinity) return E.findPath(S, ex.pos, M.home, ab);
    const path = [];
    let cur = ex.pos, guard = 0;
    while (cur !== M.home && guard++ < M.cells.length) {
      const m = need.par[cur];
      if (!m) return E.findPath(S, ex.pos, M.home, ab);
      path.push(m);
      cur = m.to;
    }
    return path;
  };

  // =====================================================================
  //  家族のつながり（a から見た b）
  // =====================================================================
  E.kin = function (S, aId, bId) {
    if (aId === bId) return null;
    const P = (id) => (S.kids[id] ? S.kids[id].parents : []);
    const pa = P(aId);
    if (pa.indexOf(bId) >= 0) return '親木';
    if (P(bId).indexOf(aId) >= 0) return '子';
    for (const p of pa) if (P(p).indexOf(bId) >= 0) return '親木の親木';
    // きょうだい
    const pb = P(bId);
    if (pa.some((p) => pb.indexOf(p) >= 0)) return 'きょうだい';
    // 親木のきょうだい
    for (const p of pa) { const pp = P(p); if (pp.some((x) => pb.indexOf(x) >= 0) && p !== bId) return '親木のきょうだい'; }
    // いとこ
    for (const p of pa) for (const q of pb) { const pp = P(p), qq = P(q); if (pp.some((x) => qq.indexOf(x) >= 0)) return 'いとこ'; }
    // ご先祖（5代まで）
    let frontier = pa.slice(), depth = 0;
    while (frontier.length && depth < 6) {
      const next = [];
      for (const f of frontier) { const ff = P(f); if (ff.indexOf(bId) >= 0) return 'ご先祖'; next.push.apply(next, ff); }
      frontier = next; depth++;
    }
    return null;
  };

  // =====================================================================
  //  保存
  // =====================================================================
  E.serialize = (S) => JSON.stringify(S);
  E.deserialize = function (txt) {
    const S = JSON.parse(txt);
    if (!S || S.v !== 1 || !S.kids) throw new Error('bad save');
    return S;
  };

  // 旅の目当て：見つけたのにまだ越えられない場所
  E.goals = function (S, ids) {
    const ab = E.abilities(S, ids || []);
    return S.blocks.map((kind) => ({ kind, can: E.canHandle(S, kind, ab) }));
  };
  // 見えているのにまだ取っていないもの
  E.seenItems = function (S) {
    const out = { drops: 0, seeds: [], tablets: 0 };
    D.OBJECTS.forEach((o, i) => {
      if (S.map.taken[i]) return;
      const id = o[1] * D.W + o[0];
      if (!S.map.rev[id]) return;
      if (o[2] === 'drop') out.drops += o[3];
      else if (o[2] === 'seed') out.seeds.push(o[3]);
      else if (o[2] === 'tablet') out.tablets++;
    });
    return out;
  };
  // 霧の向こうでかすかに光る、いにしえの種
  E.seedGlints = function (S) {
    const out = [];
    D.OBJECTS.forEach((o, i) => {
      if (o[2] !== 'seed' || S.map.taken[i]) return;
      let stashed = false;
      for (const k in S.map.stash) if (S.map.stash[k].seeds.indexOf(o[3]) >= 0) stashed = true;
      out.push({ id: o[1] * D.W + o[0], trait: o[3], obj: i });
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
