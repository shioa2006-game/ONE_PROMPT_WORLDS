// ふみあと崖町 ― 住民の暮らし・時間・経済（DOMに依存しない）
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World;
  const { idx } = Wd;
  const M = Wd.M, CLIMBISH = Wd.CLIMBISH;
  const W = D.W, H = D.H, N = W * H, CS = D.CS;
  const COM_KEYS = ['fish', 'fire', 'vine', 'bee'];
  const CI = { fish: 0, fire: 1, vine: 2, bee: 3 };

  const xy = (i) => [i % W, (i / W) | 0];

  // ---------------- 時刻 ----------------
  function hourOf(S) { return S.time % 24; }
  function dayOf(S) { return Math.floor(S.time / 24) + 1; }
  function secPerHour(S) {
    const h = hourOf(S);
    if (S.market && S.market.state === 'on') return 13;
    if (h >= 6 && h < 20) return 11;
    return 4.2;
  }
  function isNight(S) { const h = hourOf(S); return h >= 20.5 || h < 5.5; }

  // ---------------- 新しいゲーム ----------------
  function newGame(seed) {
    seed = seed || 20261220;
    const S = {
      v: 1, seed, rngState: seed,
      w: Wd.create(seed),
      time: 6.0, speed: 1,
      res: D.ECON.start, resTotal: 0, ledger: newLedger(1),
      agents: [], nextAgent: 1,
      met: {}, unlocked: {}, unlockDone: {},
      tr: { walk: new Float32Array(N), climb: new Float32Array(N), day: new Float32Array(N), com: [new Float32Array(N), new Float32Array(N), new Float32Array(N), new Float32Array(N)] },
      purpose: new Map(),
      markers: [], book: [], feed: [], fx: [], trips: [],
      discover: {}, lantern: {}, stats: { builds: 0, climbs: 0, stairsUse: 0, trades: 0, meets: 0, dreams: 0, arrivals: 0, cellsWalked: 0 },
      market: { state: 'none' },
      flags: {}, undo: [], lastHour: 6, encT: 0, chkT: 0, dreamT: 0,
      beeKnown: false,
    };
    S.rng = U.mulberry32(seed);
    for (const k of ['stairs', 'ladder', 'plat']) S.unlocked[k] = true;
    for (const k of ['house', 'forge', 'altar', 'market', 'rack', 'loom', 'bench', 'lamp', 'flower', 'swing']) S.unlocked[k] = true;
    for (const c of COM_KEYS) S.lantern[c] = { road: false, bond: false, goods: false, lit: false };
    for (const r of D.ROSTER) spawnAgent(S, r, null);
    // 家に住まわせる
    assignInitialHomes(S);
    for (const a of S.agents) placeAtHome(S, a, true);
    // 子どもたちは朝のうちから遊びに出る
    return S;
  }

  // ---------------- 資材の帳簿（どこから増えて、どこへ使ったか） ----------------
  function newLedger(day) { return { day, today: { in: {}, out: 0, refund: 0 }, yday: null, recent: [] }; }
  function ledger(S) {
    if (!S.ledger) S.ledger = newLedger(dayOf(S));
    return S.ledger;
  }
  function noteGain(S, kind, n, label) {
    const L = ledger(S);
    L.today.in[kind] = (L.today.in[kind] || 0) + n;
    // ふだんの仕事・品づくり・商いは数が多いので、合計だけを残す
    if (kind === 'work' || kind === 'craft' || kind === 'trade') return;
    L.recent.push({ n, kind, label: label || '', day: dayOf(S), h: Math.floor(hourOf(S) * 4) / 4 });
    if (L.recent.length > 6) L.recent.shift();
  }
  function noteSpend(S, n) { ledger(S).today.out += n; }
  function noteRefund(S, n) { ledger(S).today.refund += n; }

  function spawnAgent(S, r, homeId) {
    const a = {
      id: r.id || ('n' + (S.nextAgent++)), name: r.name, com: r.com, age: r.age, sex: r.sex,
      traits: r.traits || [], look: Object.assign({ skin: 0, hair: 0 }, r.look || {}), courage: r.courage,
      x: 0, y: 0, cell: -1, facing: 1,
      home: homeId, job: null, mood: 62, needs: {}, acq: {}, lastMet: {},
      act: null, path: null, wait: 0, bubble: null, dream: null, dreamsDone: [],
      stats: { climb: 0, trips: 0, uses: 0, meets: 0 }, seen: {}, carry: null,
      wake: 5.4 + Math.random() * 1.0, hidden: false, newcomer: !!r.newcomer, born: S.time,
      pain: [], longing: null, hooksUntil: 0, ate: -1, lastSocial: null, anim: 'idle', animT: 0,
    };
    a.prof = Wd.profFor(a.age, a.courage);
    S.agents.push(a);
    return a;
  }

  function assignInitialHomes(S) {
    const houses = [...S.w.structs.values()].filter(s => s.kind === 'building' && s.type === 'house');
    const want = { fish: ['thomas', 'nelly', 'piko', 'bobbin'], fire: ['gram', 'ilsa', 'ru', 'oben'], vine: ['silva', 'elda', 'jorun', 'finn'], bee: ['hanika', 'pom', 'bald'] };
    const pref = { jorun: 'pod', finn: 'pod' };
    for (const c of COM_KEYS) {
      const hs = houses.filter(h => h.com === c);
      for (const id of want[c]) {
        const a = S.agents.find(x => x.id === id);
        let h = null;
        if (pref[id]) h = hs.find(x => x.style === pref[id] && x.residents.length < 3);
        if (!h) h = hs.find(x => x.style !== 'pod' && x.residents.length < 2) || hs.find(x => x.residents.length < 3);
        if (h) { h.residents.push(a.id); a.home = h.id; }
      }
    }
  }

  function homeCell(S, a) {
    const h = S.w.structs.get(a.home);
    if (!h) return comHub(a.com);
    return idx(h.x + 1, h.y + h.h - 1);
  }
  function comHub(c) { const p = D.COMS[c].hub; return idx(p[0], p[1]); }

  function setCell(S, a, c) {
    a.cell = c;
    const [x, y] = xy(c);
    const p = anchor(S.w, c);
    a.x = p[0]; a.y = p[1];
  }
  function placeAtHome(S, a, sleeping) {
    setCell(S, a, homeCell(S, a));
    a.hidden = !!sleeping && false;
  }

  // セルの中で足の位置
  function anchor(w, c) {
    const x = c % W, y = (c / W) | 0;
    const f = w.F[c];
    let ax = x * CS + 8, ay = y * CS + 16;
    if (f & Wd.STAIR) { ay = y * CS + 9; }
    else if ((f & Wd.CLIMB) && !(f & (Wd.STAND | Wd.LADDER | Wd.LIFT))) {
      const wl = Wd.climbFaceAt(w, x - 1, y);
      ax = x * CS + (wl ? 5 : 11);
    }
    return [ax, ay];
  }

  function profNow(S, a) { return a.prof; }

  // ---------------- 経路 ----------------
  function planPath(S, a, target) {
    if (a.cell === target) { a.path = { cells: [target], moves: [0], i: 0, prog: 0, ver: S.w.ver, target }; return true; }
    const r = Wd.findPath(S.w, a.cell, target, a.prof, isNight(S));
    if (!r) { a.path = null; return false; }
    a.path = { cells: r.path, moves: r.moves, i: 0, prog: 0, ver: S.w.ver, target, cost: r.cost, start: a.cell, climbN: r.moves.reduce((n, m) => n + (CLIMBISH[m] ? 1 : 0), 0) };
    return true;
  }

  function edgeCost(a, m, c0, c1, S) {
    const p = a.prof;
    switch (m) {
      case M.WALK: case M.HOP: return p.walk;
      case M.STEPUP: return p.stepUp;
      case M.STEPDOWN: return p.stepDown;
      case M.DROP: return p.drop + 0.15;
      case M.CLIMBUP: return p.climbUp;
      case M.CLIMBDOWN: return p.climbDown;
      case M.MANTLE: case M.DESCEND: return p.mantle;
      case M.JUMP: return p.jump;
      case M.STAIR: return p.stair;
      case M.LADDER: return p.ladder;
      case M.LIFT: {
        const F = S.w.F;
        return p.lift + (((F[c0] & Wd.LIFT) && (F[c1] & Wd.LIFT)) ? 0 : p.board);
      }
    }
    return p.walk;
  }

  function moveAgent(S, a, dt) {
    const P = a.path;
    if (!P) return true;
    let rem = dt;
    let guard = 0;
    while (rem > 0 && P.i < P.cells.length - 1 && guard++ < 20) {
      // 世界が変わったら次のセルで引き直す
      if (P.prog === 0 && P.ver !== S.w.ver) {
        if (!replan(S, a)) return true;
        return false;
      }
      const c0 = P.cells[P.i], c1 = P.cells[P.i + 1], m = P.moves[P.i + 1];
      const cost = edgeCost(a, m, c0, c1, S);
      P.prog += rem / cost;
      if (P.prog >= 1) {
        rem = (P.prog - 1) * cost;
        P.prog = 0; P.i++;
        enterCell(S, a, c1, m, c0);
      } else rem = 0;
    }
    // 位置の補間
    if (P.i < P.cells.length - 1) {
      const c0 = P.cells[P.i], c1 = P.cells[P.i + 1], m = P.moves[P.i + 1];
      const p0 = anchor(S.w, c0), p1 = anchor(S.w, c1);
      const t = P.prog;
      a.x = p0[0] + (p1[0] - p0[0]) * t;
      a.y = p0[1] + (p1[1] - p0[1]) * t;
      if (m === M.DROP || m === M.JUMP) a.y -= Math.sin(t * Math.PI) * 6;
      a.moveM = m;
      const dx = p1[0] - p0[0];
      if (CLIMBISH[m] && m !== M.MANTLE && m !== M.DESCEND) {
        const x = c1 % W, y = (c1 / W) | 0;
        a.facing = Wd.climbFaceAt(S.w, x - 1, y) ? -1 : 1;
      } else if (Math.abs(dx) > 0.5) a.facing = dx > 0 ? 1 : -1;
      a.cell = t < 0.5 ? c0 : c1;
      if (t >= 0.5 && a.cell !== c1) a.cell = c1;
      return false;
    }
    const p = anchor(S.w, P.cells[P.cells.length - 1]);
    a.x = p[0]; a.y = p[1]; a.cell = P.cells[P.cells.length - 1];
    a.moveM = -1;
    return true;
  }

  function replan(S, a) {
    const target = a.path.target;
    const c = a.path.cells[a.path.i];
    a.cell = c;
    if (!(S.w.F[c] & (Wd.STAND | Wd.LADDER | Wd.LIFT | Wd.STAIR | Wd.CLIMB))) rescue(S, a);
    if (!planPath(S, a, target)) { a.path = null; abandon(S, a, 'route'); return false; }
    return true;
  }

  // 埋まった・宙に浮いた住民を近くの足場へ
  function rescue(S, a) {
    const [x, y] = xy(a.cell);
    const c = Wd.snapNode(S.w, x, y, a.prof);
    if (c >= 0) { setCell(S, a, c); a.bubble = { icon: 'sweat', t: 0, dur: 1.5 }; }
    else { setCell(S, a, homeCell(S, a)); }
    a.path = null;
  }

  function enterCell(S, a, c, m, from) {
    const tr = S.tr;
    const ci = CI[a.com];
    if (CLIMBISH[m]) {
      tr.climb[c] += 1; tr.day[c] += 1; a.stats.climb++; S.stats.climbs++;
      if (a.act && a.act.purpose) {
        let o = S.purpose.get(c);
        if (!o) { o = {}; S.purpose.set(c, o); }
        const k = a.com + '|' + a.act.purpose;
        o[k] = (o[k] || 0) + 1;
      }
    } else if (m === M.STAIR || m === M.LADDER || m === M.LIFT) {
      tr.walk[c] += 0.5;
    } else tr.walk[c] += 1;
    tr.com[ci][c] += 1;
    S.stats.cellsWalked++;
    // 新しい道の初利用
    const sid = S.w.sOcc[c];
    if (sid >= 0) {
      const s = S.w.structs.get(sid);
      if (s && !s.nature) {
        s.uses = (s.uses || 0) + 1;
        s.usesToday = (s.usesToday || 0) + 1;
        if (!s.firstUser && (m === M.STAIR || m === M.LADDER || m === M.LIFT || (s.kind === 'plat'))) {
          s.firstUser = a.name;
          const verb = { stairs: '階段をのぼった', ladder: 'はしごを使った', lift: '滑車に乗った', plat: '橋をわたった' }[s.kind] || '道を使った';
          const name = s.kind === 'plat' ? (s.span === 'terrace' ? 'テラスに立った' : '橋をわたった') : verb;
          FM.Story.event(S, a.name + 'が、新しい' + (s.kind === 'plat' ? '' : '') + name.replace(/^/, '') + '！', 'use', c, { who: a.id, struct: s.id, big: !S.flags.firstUse });
          S.flags.firstUse = true;
          a.bubble = { icon: 'star', t: 0, dur: 2.2 };
        }
        if (!a.seen['s' + sid]) { a.seen['s' + sid] = 1; a.stats.uses++; }
      }
    }
    const b = S.w.bOcc[c];
    if (b >= 0) {
      const s = S.w.structs.get(b);
      if (s && !s.nature) { s.visits = (s.visits || 0) + 1; s.visitsToday = (s.visitsToday || 0) + 1; }
    }
  }

  // ---------------- 行き先の候補 ----------------
  function buildings(S, pred) {
    const out = [];
    for (const s of S.w.structs.values()) if (s.kind === 'building' && pred(s)) out.push(s);
    return out;
  }
  function bSpot(s) {
    const def = D.B[s.type];
    const sp = def.spot || [Math.floor(s.w / 2), s.h - 1];
    return idx(s.x + sp[0], s.y + s.h - 1);
  }
  function bFloorCell(s, k) { return idx(s.x + Math.min(s.w - 1, k), s.y + s.h - 1); }
  function spotCell(sp) { return idx(sp.x, sp.y); }

  // 候補の中で一番近い（経路の時間）もの
  function nearestOf(S, a, cands, maxCost) {
    if (!cands.length) return null;
    const set = new Uint8Array(N);
    const map = new Map();
    for (const c of cands) { set[c.cell] = 1; if (!map.has(c.cell)) map.set(c.cell, c); }
    const r = Wd.search(S.w, a.cell, a.prof, { goalSet: set, maxCost: maxCost || 1e9, night: isNight(S), noPath: true });
    if (!r) return null;
    const o = map.get(r.end);
    return o ? Object.assign({ cost: r.cost }, o) : null;
  }

  // 複数の候補までの時間（重み付き選択用）
  function costsTo(S, a, cands, maxCost) {
    const field = new Float32Array(N).fill(Infinity);
    Wd.search(S.w, a.cell, a.prof, { field, maxCost: maxCost || 120, goal: -1, night: isNight(S) });
    return cands.map(c => Object.assign({ cost: field[c.cell] }, c)).filter(c => isFinite(c.cost));
  }

  function wpick(S, list) {
    let sum = 0;
    for (const o of list) sum += Math.max(0, o.wgt);
    if (sum <= 0) return null;
    let r = S.rng() * sum;
    for (const o of list) { r -= Math.max(0, o.wgt); if (r <= 0) return o; }
    return list[list.length - 1];
  }

  // ---------------- 一日の予定 ----------------
  function sleepTime(S, a) {
    const h = hourOf(S);
    const owl = a.traits.includes('夜更かし') ? 2 : 0;
    const bed = (a.age === 'child' ? 20.5 : 21.2) + owl;
    if (h >= bed || h < a.wake) return true;
    return false;
  }

  function startAct(S, a, act) {
    a.act = Object.assign({ phase: 'go', t: 0 }, act);
    a.hidden = false;
    if (act.target === undefined || act.target === a.cell) { a.path = null; a.act.phase = 'do'; return true; }
    if (!planPath(S, a, act.target)) { a.act = null; a.path = null; return false; }
    a.act.tripStart = a.cell;
    a.act.tripT = S.time;
    return true;
  }

  function abandon(S, a, why) {
    a.act = null; a.path = null;
    a.idleUntil = S.time + 0.15;
  }

  function choose(S, a) {
    const h = hourOf(S);
    const mk = S.market;
    if (mk.state === 'on' || (mk.state === 'prep' && h >= 17.5 && dayOf(S) === mk.day)) {
      if (planMarket(S, a)) return;
    }
    if (sleepTime(S, a)) { goHome(S, a, true); return; }
    if (a.wishTrip && tryWishTrip(S, a)) return;
    if (h >= 12 && h < 13 && a.ate !== dayOf(S) && a.age !== 'child') { a.ate = dayOf(S); startAct(S, a, { type: 'eat', anim: 'eat', dur: 7 + S.rng() * 4, label: 'お昼ごはん' }); return; }
    if (a.age === 'adult') {
      if (h < 17.2) {
        if (h >= 12.8 && tryErrand(S, a)) return;
        if (h < 12.8 && h > 9.5 && S.rng() < 0.12 && tryErrand(S, a)) return;
        if (h < 16 && tryNewRoad(S, a, 0.18)) return;
        if (planWork(S, a)) return;
      } else if (h < 21) { if (planSocial(S, a)) return; }
    } else if (a.age === 'child') {
      if (h < 17.5 && tryNewRoad(S, a, 0.45)) return;
      if (h < 17.5) { if (planPlay(S, a)) return; }
      else if (planSocial(S, a)) return;
    } else {
      if (h >= 13 && h < 16.5 && S.rng() < 0.35 && tryErrand(S, a)) return;
      if (h > 8 && h < 16 && tryNewRoad(S, a, 0.22)) return;
      if (h < 17) { if (planElder(S, a)) return; }
      else if (planSocial(S, a)) return;
    }
    // どれもできない：その場で一休み
    startAct(S, a, { type: 'idle', anim: 'idle', dur: 4 + S.rng() * 4, label: 'ひと休み' });
  }

  // 叶った願いのもとへ（新しい道を通る・新しい建物を使う）
  function tryWishTrip(S, a) {
    const t = a.wishTrip;
    a.wishTrip = null;
    if (!t || S.time > t.until) return false;
    if (t.bld !== undefined && t.bld !== null && !S.w.structs.has(t.bld)) return false;
    // 品のあこがれ：ふだんの買い物と同じように、近くなった店へ実際に買いに行く
    if (t.type === 'buy') return startAct(S, a, { type: 'buy', target: t.cell, anim: 'trade', dur: 3.5, label: t.label, purpose: t.label, good: t.good, bld: t.bld === null ? undefined : t.bld, hub: t.hub, wish: t.arrive || 1 });
    return startAct(S, a, { type: t.sit ? 'sit' : 'play', target: t.cell, anim: t.anim || 'look', dur: 10 + S.rng() * 8, label: t.label, purpose: t.label, bld: t.bld === null ? undefined : t.bld, wish: t.arrive || 1 });
  }

  function goHome(S, a, sleep) {
    const hc = homeCell(S, a);
    if (!startAct(S, a, { type: 'home', target: hc, anim: 'idle', dur: sleep ? 9999 : 6, sleep, label: sleep ? '家に帰って眠る' : '家でひと休み', purpose: '家へ' })) {
      // 家に帰れない：その場で眠る
      startAct(S, a, { type: 'home', anim: 'sleepout', dur: 9999, sleep: true, label: '家に帰れず、外で眠る' });
    }
  }

  // ---- 仕事 ----
  function planWork(S, a) {
    const job = a.job ? S.w.structs.get(a.job) : null;
    if (job) {
      const def = D.B[job.type];
      const raw = rawSource(job.type);
      if (raw && (job.raw || 0) < 1) {
        const src = findRaw(S, a, job.type);
        if (src) return startAct(S, a, { type: 'gather', target: src.cell, anim: src.anim, dur: 9 + S.rng() * 3, label: src.label, purpose: def.name + 'の材料を取りに', job: job.id });
      } else {
        return startAct(S, a, { type: 'craft', target: bSpot(job), anim: craftAnim(job.type), dur: 11 + S.rng() * 4, label: def.name + 'で働く', purpose: def.name + 'へ仕事に', job: job.id });
      }
    }
    // 自然の仕事場
    const spots = S.w.spots.filter(sp => sp.kind === 'work' && sp.com === a.com);
    if (!spots.length) return false;
    const cands = costsTo(S, a, spots.map(sp => ({ cell: spotCell(sp), sp })), 110);
    for (const c of cands) {
      c.wgt = 3 / (1 + c.cost / 25) * (c.sp.act === 'boat' ? (a.id === 'thomas' || a.sex === 'm' ? 1.4 : 0.4) : 1);
      const busy = S.agents.filter(o => o !== a && o.act && o.act.target === c.cell).length;
      if (busy) c.wgt *= (c.sp.act === 'boat' ? 0 : 0.3);
    }
    const pk = wpick(S, cands);
    if (!pk) return false;
    return startAct(S, a, { type: 'work', target: pk.cell, anim: pk.sp.act, dur: 10 + S.rng() * 5, label: pk.sp.label, purpose: pk.sp.label, spot: pk.sp.id });
  }

  function rawSource(type) {
    return { market: 'fish', smoke: 'fish', forge: 'mine', kiln: 'mine', loom: 'cut', dye: 'cut', bakery: 'mill', wax: 'hive' }[type] || null;
  }
  function craftAnim(type) {
    return { forge: 'hammer', kiln: 'blow', market: 'sell', smoke: 'tend', rack: 'hang', loom: 'weave', dye: 'stir', wax: 'tend', mill: 'tend', bakery: 'knead', tavern: 'serve' }[type] || 'tend';
  }
  function findRaw(S, a, type) {
    const kind = rawSource(type);
    let cands = [];
    if (kind === 'mill') {
      cands = buildings(S, s => s.type === 'mill' && (s.goods || 0) > 0).map(s => ({ cell: bSpot(s), anim: 'carry', label: '風車から粉を運ぶ', bld: s.id }));
    } else {
      const acts = kind === 'cut' ? ['cut', 'weave'] : [kind];
      cands = S.w.spots.filter(sp => acts.includes(sp.act)).map(sp => ({ cell: spotCell(sp), anim: sp.act, label: sp.label }));
      if (kind === 'cut') cands = cands.concat(buildings(S, s => s.type === 'rack').map(s => ({ cell: bSpot(s), anim: 'hang', label: '干し場から蔦を運ぶ', bld: s.id })));
      if (kind === 'fish') cands = cands.filter(c => c.anim === 'fish');
    }
    return nearestOf(S, a, cands, 130);
  }

  // ---- 買い物 ----
  function demandGoods(S, a) {
    const out = [];
    for (const g in D.GOODS) {
      const G2 = D.GOODS[g];
      if (!G2.who.includes(a.com)) continue;
      if (G2.needCom && !metComs(S, a.com, G2.needCom)) continue;
      out.push(g);
    }
    return out;
  }
  function shopsFor(S, g) {
    const G2 = D.GOODS[g];
    const out = [];
    for (const f of G2.from) {
      if (f.endsWith('hub')) {
        const sp = S.w.spots.find(s => s.id === f);
        if (sp) out.push({ cell: spotCell(sp), hub: sp.id, label: sp.label });
      } else {
        for (const s of buildings(S, s => s.type === f && s.workers.length > 0)) out.push({ cell: bSpot(s), bld: s.id, label: D.B[f].name });
      }
    }
    return out;
  }
  function tryErrand(S, a) {
    const now = S.time;
    const gs = demandGoods(S, a);
    let best = null;
    for (const g of gs) {
      if (a.needs[g] === undefined) { a.needs[g] = now + S.rng() * D.GOODS[g].every * 24; continue; }
      if (a.needs[g] > now) continue;
      const over = now - a.needs[g];
      if (!best || over > best.over) best = { g, over };
    }
    if (!best) return false;
    const g = best.g;
    const patience = a.age === 'elder' ? 55 : 80;
    // 工房があればそちらを優先し、なければ一族の置き場（魚かご等）へ
    const all = shopsFor(S, g);
    let shop = nearestOf(S, a, all.filter(o => o.bld), patience);
    if (!shop) shop = nearestOf(S, a, all.filter(o => o.hub), patience);
    if (!shop) {
      // 行けない・遠すぎる：あこがれとして残す
      a.needs[g] = now + 10;
      const any = shopsFor(S, g);
      if (any.length) a.longing = { g, cell: any[0].cell, t: now, label: D.GOODS[g].name };
      return false;
    }
    return startAct(S, a, { type: 'buy', target: shop.cell, anim: 'trade', dur: 3.5, label: D.GOODS[g].name + 'を買いに' + shop.label + 'へ', purpose: D.GOODS[g].name + 'を買いに' + shop.label + 'へ', good: g, bld: shop.bld, hub: shop.hub });
  }

  // ---- 集まり ----
  function socialPlaces(S, a) {
    const out = [];
    for (const sp of S.w.spots) {
      if (sp.kind === 'social' && sp.com === a.com) out.push({ cell: spotCell(sp), base: 2.4, label: sp.label, anim: 'talk' });
      else if (sp.kind === 'social') {
        // 知り合いの一族の集まり場所
        const fr = friendsIn(S, a, sp.com);
        if (fr >= 1 && metComs(S, a.com, sp.com)) out.push({ cell: spotCell(sp), base: 0.6 + fr * 0.5, label: sp.label, anim: 'talk', visit: sp.com });
      }
      if (sp.kind === 'rest') out.push({ cell: spotCell(sp), base: 1.2, label: sp.label, anim: 'sit' });
    }
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building') continue;
      const t = s.type;
      if (t === 'altar') out.push({ cell: bFloorCell(s, 0), base: a.com === 'fire' ? 3 : 1.2, label: '火の祭壇', anim: 'pray', bld: s.id });
      else if (t === 'tavern') out.push({ cell: bFloorCell(s, 1 + Math.floor(S.rng() * 3)), base: 3.2, label: '酒場', anim: 'drink', bld: s.id });
      else if (t === 'bench') out.push({ cell: bFloorCell(s, Math.floor(S.rng() * 2)), base: (a.age === 'elder' ? 2.2 : 1.1) + (s.view ? 1.2 : 0), label: s.view ? '眺めのベンチ' : 'ベンチ', anim: 'sit', bld: s.id });
      else if (t === 'market' && s.grill) out.push({ cell: bFloorCell(s, 2), base: 2.6, label: '炭火焼きの魚市場', anim: 'eat', bld: s.id });
      else if (t === 'swing' && a.age === 'child') out.push({ cell: bFloorCell(s, 0), base: 2, label: 'ブランコ', anim: 'swing', bld: s.id });
    }
    return out;
  }
  function planSocial(S, a) {
    let list = costsTo(S, a, socialPlaces(S, a), a.age === 'elder' ? 55 : 75);
    if (!list.length) return false;
    for (const o of list) {
      const here = S.agents.filter(b => b !== a && b.act && b.act.target === o.cell && b.act.type === 'social');
      let fr = 0;
      for (const b of here) fr += (a.acq[b.id] || 0) > 0 ? 0.6 : 0.2;
      const lit = isNight(S) ? 0 : 0;
      o.wgt = (o.base + fr + lit) / (1 + o.cost / 22);
      if (a.lastSocial === o.cell) o.wgt *= 1.6;
    }
    const pk = wpick(S, list);
    if (!pk) return false;
    a.lastSocial = pk.cell;
    return startAct(S, a, { type: 'social', target: pk.cell, anim: pk.anim, dur: 16 + S.rng() * 16, label: pk.label + 'へ', purpose: pk.label + 'へ集まりに', bld: pk.bld, visit: pk.visit });
  }
  function friendsIn(S, a, com) {
    let n = 0;
    for (const id in a.acq) { const b = agentById(S, id); if (b && b.com === com && a.acq[id] >= 1) n++; }
    return n;
  }

  // ---- 子どもの遊び ----
  function planPlay(S, a) {
    const out = [];
    for (const sp of S.w.spots) {
      if (sp.kind === 'play' && sp.com === a.com) out.push({ cell: spotCell(sp), base: 2.5, label: sp.label, anim: sp.act === 'look' ? 'look' : 'play' });
      if (sp.kind === 'play' && sp.com !== a.com && metComs(S, a.com, sp.com)) out.push({ cell: spotCell(sp), base: 1.0, label: sp.label, anim: 'play' });
    }
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building' || s.nature) continue;
      if (s.type === 'swing') out.push({ cell: bFloorCell(s, 0), base: 3.2, label: 'ブランコで遊ぶ', anim: 'swing', bld: s.id });
      if ((s.type === 'forge' || s.type === 'kiln') && s.workers.length) out.push({ cell: bFloorCell(s, 0), base: 2.2, label: D.B[s.type].name + 'を見物', anim: 'watch', bld: s.id, watch: 1 });
      if (s.type === 'bench' && s.view) out.push({ cell: bFloorCell(s, 0), base: 1.4, label: '海をながめる', anim: 'look', bld: s.id });
    }
    // 友だちのところへ
    for (const id in a.acq) {
      const b = agentById(S, id);
      if (b && b.age === 'child' && b.com !== a.com && b.act && !b.hidden && a.acq[id] >= 1) out.push({ cell: b.cell, base: 2.5, label: b.name + 'と遊ぶ', anim: 'play', friend: b.id });
    }
    let list = costsTo(S, a, out, 70);
    // 探検
    if (S.rng() < 0.3) {
      const ex = exploreTarget(S, a);
      if (ex) list.push({ cell: ex.cell, cost: ex.cost, base: 1.6, label: '探検', anim: 'look', explore: 1 });
    }
    for (const o of list) {
      o.wgt = o.base / (1 + o.cost / 30);
      if (o.cell === a.lastPlay) o.wgt *= 0.5;
    }
    const pk = wpick(S, list);
    if (!pk) return false;
    a.lastPlay = pk.cell;
    return startAct(S, a, { type: 'play', target: pk.cell, anim: pk.anim, dur: 12 + S.rng() * 12, label: pk.label, purpose: pk.explore ? '探検に' : pk.label, bld: pk.bld, watch: pk.watch, explore: pk.explore });
  }

  // ---- 新しい道を見に行く（好奇心） ----
  function roadEnds(S, s) {
    const out = [];
    const w = S.w;
    const ends = [s.cells[0], s.cells[s.cells.length - 1]];
    for (const [x, y] of ends) {
      let found = -1;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [0, 1], [-1, 1], [1, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const i = idx(nx, ny);
        if ((w.F[i] & Wd.STAND) && w.sOcc[i] !== s.id) { found = i; break; }
      }
      if (found >= 0) out.push(found);
    }
    return out;
  }
  function tryNewRoad(S, a, p) {
    if (S.rng() > p) return false;
    const list = [];
    for (const s of S.w.structs.values()) {
      if (s.nature || s.kind === 'building' || s.kind === 'dig') continue;
      if (S.time - (s.built || 0) > 30 || a.seen['s' + s.id]) continue;
      if (a.age === 'elder' && s.kind === 'ladder') continue;
      for (const c of roadEnds(S, s)) list.push({ cell: c, kind: s.kind, sid: s.id });
    }
    if (!list.length) return false;
    const cands = costsTo(S, a, list, 90);
    if (!cands.length) return false;
    // 同じ道の両はしが届くなら、遠いほう（＝道を通った先）へ
    const bySid = {};
    for (const c of cands) if (!bySid[c.sid] || c.cost > bySid[c.sid].cost) bySid[c.sid] = c;
    const opts = Object.values(bySid).filter(c => c.cost > 4);
    if (!opts.length) return false;
    const pk = opts[Math.floor(S.rng() * opts.length)];
    const nm = { stairs: '階段', ladder: 'はしご', lift: '滑車', plat: '橋' }[pk.kind] || '道';
    return startAct(S, a, { type: 'play', target: pk.cell, anim: 'look', dur: 6 + S.rng() * 6, label: '新しい' + nm + 'の先をながめる', purpose: '新しい' + nm + 'を見に', explore: 1 });
  }

  function exploreTarget(S, a) {
    const field = new Float32Array(N).fill(Infinity);
    Wd.search(S.w, a.cell, a.prof, { field, maxCost: 75, goal: -1 });
    const F = S.w.F;
    let best = null, bw = -1;
    // 届く場所のなかから選ぶ
    const off = Math.floor(S.rng() * 5);
    for (let c = off; c < N; c += 5) {
      if (!isFinite(field[c]) || !(F[c] & Wd.STAND)) continue;
      if (S.rng() > 0.12) continue;
      const [x, y] = xy(c);
      const zone = Wd.zoneAt(x, y);
      const novel = a.seen['z' + zone] ? 0.3 : 2;
      const wgt = novel * (0.4 + field[c] / 60) * (0.6 + S.rng());
      if (wgt > bw) { bw = wgt; best = { cell: c, cost: field[c] }; }
    }
    return best;
  }

  // ---- お年寄り ----
  function planElder(S, a) {
    const out = [];
    for (const sp of S.w.spots) {
      if (sp.kind === 'social' && sp.com === a.com) out.push({ cell: spotCell(sp), base: 2, label: sp.label, anim: 'sit' });
      if (sp.kind === 'rest') out.push({ cell: spotCell(sp), base: a.com === 'vine' ? 2.6 : 1.4, label: sp.label, anim: 'sit' });
      if (sp.kind === 'play' && sp.view && sp.com === a.com) out.push({ cell: spotCell(sp), base: 1, label: sp.label, anim: 'look' });
    }
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building') continue;
      if (s.type === 'bench') out.push({ cell: bFloorCell(s, 0), base: 2.4 + (s.view ? 1.8 : 0), label: s.view ? '眺めのベンチ' : 'ベンチでひなたぼっこ', anim: 'sit', bld: s.id });
      if (s.type === 'altar' && a.com === 'fire') out.push({ cell: bFloorCell(s, 0), base: 2.4, label: '火の祭壇で祈る', anim: 'pray', bld: s.id });
      if (s.type === 'flower') out.push({ cell: bFloorCell(s, 0), base: 1.2, label: '花をながめる', anim: 'look', bld: s.id });
    }
    out.push({ cell: homeCell(S, a), base: 1, label: '家の前でのんびり', anim: 'sit' });
    let list = costsTo(S, a, out, 50);
    for (const o of list) o.wgt = o.base / (1 + o.cost / 18);
    const pk = wpick(S, list);
    if (!pk) return false;
    return startAct(S, a, { type: 'sit', target: pk.cell, anim: pk.anim, dur: 25 + S.rng() * 25, label: pk.label, purpose: pk.label, bld: pk.bld });
  }

  // ---- 夜市 ----
  function planMarket(S, a) {
    const P = D.PLAZA;
    const spots = [];
    for (let x = 77; x <= 97; x++) {
      const c = idx(x, 25);
      if (S.w.F[c] & Wd.STAND) spots.push({ cell: c });
    }
    for (const s of buildings(S, s => s.type === 'stall')) spots.push({ cell: bFloorCell(s, 0), stall: s.id });
    const pk = spots[Math.floor(S.rng() * spots.length)];
    if (!pk) return false;
    const ok = startAct(S, a, { type: 'market', target: pk.cell, anim: S.rng() < 0.4 ? 'dance' : 'talk', dur: 14 + S.rng() * 10, label: '夜市へ', purpose: '夜市へ' });
    if (!ok) {
      // 行けない人は、遠くから灯りをながめる
      startAct(S, a, { type: 'idle', anim: 'look', dur: 20, label: '遠くから夜市の灯りをながめる' });
    }
    return true;
  }

  // ---------------- 活動の実行 ----------------
  function updateAgent(S, a, dt) {
    if (a.bubble) { a.bubble.t += dt; if (a.bubble.t > a.bubble.dur) a.bubble = null; }
    a.animT += dt;
    if (a.wait > 0) { a.wait -= dt; return; }
    if (!a.act) {
      if (a.idleUntil && S.time < a.idleUntil) return;
      choose(S, a);
      if (!a.act) return;
    }
    const act = a.act;
    if (act.phase === 'go') {
      const arrived = moveAgent(S, a, dt);
      if (!a.act) return;
      if (arrived) {
        if (a.path && a.cell !== act.target && act.target !== undefined) {
          // 途中で止まった（経路が消えた）
          abandon(S, a, 'stuck'); return;
        }
        recordTrip(S, a);
        act.phase = 'do'; act.t = 0;
        onArrive(S, a, act);
      }
      return;
    }
    // do
    act.t += dt;
    if ((act.type === 'social' || act.type === 'play' || act.type === 'sit' || act.type === 'idle' || act.type === 'work') && sleepTime(S, a) && act.anim !== 'boat') {
      a.act = null; return;
    }
    if (act.type === 'home' && act.sleep) {
      a.hidden = act.anim !== 'sleepout';
      if (!sleepTime(S, a)) { a.hidden = false; a.act = null; }
      return;
    }
    if (act.type === 'work' && act.anim === 'boat') {
      a.hidden = true; a.boatT = Math.min(1, act.t / act.dur);
    }
    if (act.t >= act.dur) {
      a.hidden = false; a.boatT = 0;
      const next = onDone(S, a, act);
      if (a.act === act) a.act = null;
      if (next) startAct(S, a, next);
    }
  }

  function recordTrip(S, a) {
    const act = a.act;
    if (act.tripStart === undefined || act.tripStart === a.cell || !a.path) return;
    const P = a.path;
    const climbN = P.climbN || 0;
    S.trips.push({ com: a.com, age: a.age, who: a.id, from: act.tripStart, to: a.cell, purpose: act.purpose || act.label, cost: P.cost || 0, climb: climbN, day: dayOf(S), t: S.time });
    if (S.trips.length > 400) S.trips.splice(0, S.trips.length - 400);
    a.stats.trips++;
    if (climbN >= 6) {
      a.pain.push({ from: act.tripStart, to: a.cell, climb: climbN, purpose: act.purpose, t: S.time, cells: P.cells.filter((c, k) => CLIMBISH[P.moves[k]]) });
      if (a.pain.length > 8) a.pain.shift();
    }
    // 見たことのない場所
    const [x, y] = xy(a.cell);
    const z = Wd.zoneAt(x, y);
    if (!a.seen['z' + z]) { a.seen['z' + z] = 1; FM.Story.onNewZone(S, a, z); }
  }

  function onArrive(S, a, act) {
    if (act.type === 'buy') {
      const b = act.bld ? S.w.structs.get(act.bld) : null;
      if (b && (b.goods || 0) <= 0 && rawSource(b.type)) {
        act.soldOut = true;
      }
    }
    if (act.type === 'home' && !act.sleep) act.dur = 5;
    if (act.type === 'social' && act.bld) {
      const b = S.w.structs.get(act.bld);
      if (b && b.type === 'bench' && b.view && a.age === 'elder') FM.Story.discover(S, 'viewbench', a.cell, a);
    }
    if (act.type === 'sit' && act.bld) {
      const b = S.w.structs.get(act.bld);
      if (b && b.type === 'bench' && b.view && a.age === 'elder') FM.Story.discover(S, 'viewbench', a.cell, a);
    }
    if (act.type === 'play' && act.watch) FM.Story.discover(S, 'hammerkids', a.cell, a);
    if (act.wish) {
      a.bubble = { icon: 'note', t: 0, dur: 2.4 };
      if (typeof act.wish === 'string') FM.Story.note(S, act.wish, 'use', a.cell, { who: a.id });
    }
    if (act.type === 'social' && act.bld) {
      const b = S.w.structs.get(act.bld);
      if (b && b.type === 'tavern') FM.Story.checkTavern(S, b);
    }
    FM.Story.onArrive(S, a, act);
  }

  function gain(S, amount, cell, kind, label) {
    S.res += amount; S.resTotal += amount;
    noteGain(S, kind, amount, label);
    if (cell !== undefined && cell >= 0) {
      const [x, y] = xy(cell);
      S.fx.push({ k: 'gain', x: x * CS + 8, y: y * CS, n: amount, t: 0, kind, label: label || '' });
      if (S.fx.length > 60) S.fx.shift();
    }
  }

  function moodBonus(a) { return a.mood >= 78 ? 1 : 0; }

  function onDone(S, a, act) {
    switch (act.type) {
      case 'work': {
        let y = 1 + moodBonus(a);
        if (act.anim === 'fish' || act.anim === 'boat') { if (a.hooksUntil > S.time) y += 1; if (act.anim === 'boat') y += 1; }
        gain(S, y, a.cell, 'work');
        a.mood = Math.min(100, a.mood + 0.5);
        return null;
      }
      case 'gather': {
        a.carry = rawIcon(act.anim);
        const job = S.w.structs.get(act.job);
        if (!job) { a.carry = null; return null; }
        if (act.anim === 'carry') { const m = S.w.structs.get(act.bld || -1); if (m) m.goods = Math.max(0, (m.goods || 0) - 2); }
        if (act.anim === 'hang') { const r = S.w.structs.get(act.bld || -1); if (r) r.goods = Math.max(0, (r.goods || 0) - 1); }
        return { type: 'deliver', target: bSpot(job), anim: 'idle', dur: 1.5, label: D.B[job.type].name + 'へ運ぶ', purpose: D.B[job.type].name + 'へ材料を運びに', job: job.id };
      }
      case 'deliver': {
        const job = S.w.structs.get(act.job);
        a.carry = null;
        if (job) job.raw = (job.raw || 0) + 3;
        return null;
      }
      case 'craft': {
        const job = S.w.structs.get(act.job);
        if (!job) return null;
        const def = D.B[job.type];
        if (rawSource(job.type)) { if ((job.raw || 0) <= 0) return null; job.raw--; }
        let y = 2 + moodBonus(a);
        if (job.type === 'rack') { y = 1; if (S.w.warm.has(job.id)) { y = 3; FM.Story.discover(S, 'warmrack', bSpot(job), a); } job.goods = Math.min(6, (job.goods || 0) + 1); }
        if (job.type === 'wax') { if (S.w.warm.has(job.id)) { y += 1; FM.Story.discover(S, 'calmbee', bSpot(job), a); } if (flowersNear(S, job, 6)) { y += 1; FM.Story.discover(S, 'honeyflower', bSpot(job), a); } }
        if (job.type === 'mill') { const wv = Wd.windAt(S.w, job.x + 1, job.y); y = 1 + Math.round(wv * 2); job.goods = Math.min(8, (job.goods || 0) + 2); }
        if (def.sells) job.goods = Math.min(9, (job.goods || 0) + 2);
        job.cycles = (job.cycles || 0) + 1;
        if (job.type === 'smoke' && S.w.warm.has(job.id)) y += 1;
        gain(S, y, bSpot(job), 'craft');
        if (job.cycles === 1) FM.Story.firstCraft(S, job, a);
        job.lastCraftCom = a.com;
        a.mood = Math.min(100, a.mood + 0.5);
        return null;
      }
      case 'buy': {
        const g = act.good;
        const b = act.bld ? S.w.structs.get(act.bld) : null;
        if (b && rawSource(b.type) && (b.goods || 0) <= 0) {
          a.bubble = { icon: 'sad', t: 0, dur: 2 };
          a.needs[g] = S.time + 3;
          return null;
        }
        if (b) {
          b.goods = Math.max(0, (b.goods || 0) - 1);
          const sp = D.B[b.type].special;
          if (sp && sp !== a.com) { b.sales = (b.sales || 0) + 1; S.lanternDirty = true; }
        }
        a.needs[g] = S.time + D.GOODS[g].every * 24 * (0.8 + S.rng() * 0.4);
        if (g === 'hooks') a.hooksUntil = S.time + 48;
        a.bubble = { icon: D.GOODS[g].icon, t: 0, dur: 2.4 };
        a.mood = Math.min(100, a.mood + 3);
        S.stats.trades++;
        gain(S, 2, a.cell, 'trade');
        FM.Story.onTrade(S, a, g, b, act.hub);
        return null;
      }
      case 'home': return null;
      case 'social': {
        a.mood = Math.min(100, a.mood + 1);
        if (act.visit) FM.Story.onVisit(S, a, act.visit);
        return null;
      }
      case 'play': a.mood = Math.min(100, a.mood + 1); return null;
      case 'sit': a.mood = Math.min(100, a.mood + 1); return null;
      case 'market': return null;
      case 'arrive': return null;
    }
    return null;
  }
  function rawIcon(anim) { return { fish: 'fish', mine: 'ore', cut: 'vine', weave: 'vine', hang: 'vine', hive: 'honey', carry: 'flour' }[anim] || 'box'; }
  function flowersNear(S, b, r) {
    for (const s of S.w.structs.values()) if (s.kind === 'building' && s.type === 'flower' && Math.abs(s.x - b.x) <= r && Math.abs(s.y - b.y) <= 3) return true;
    return false;
  }

  // ---------------- 出会い ----------------
  function metComs(S, c1, c2) {
    if (c1 === c2) return true;
    return !!S.met[c1 < c2 ? c1 + '_' + c2 : c2 + '_' + c1];
  }
  function agentById(S, id) { return S.agentMap ? S.agentMap.get(id) : S.agents.find(a => a.id === id); }

  function encounters(S) {
    const grid = new Map();
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      const k = ((a.x / 24) | 0) + ',' + ((a.y / 24) | 0);
      let l = grid.get(k); if (!l) { l = []; grid.set(k, l); } l.push(a);
    }
    const now = S.time;
    for (const a of S.agents) {
      if (a.hidden || a.wait > 0) continue;
      const gx = (a.x / 24) | 0, gy = (a.y / 24) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const l = grid.get((gx + dx) + ',' + (gy + dy));
        if (!l) continue;
        for (const b of l) {
          if (b === a || b.hidden || b.wait > 0) continue;
          if (a.id > b.id) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > 20) continue;
          const last = a.lastMet[b.id];
          if (a.com !== b.com) {
            if (last !== undefined && now - last < 5) continue;
            meet(S, a, b);
          } else if ((last === undefined || now - last > 8) && S.rng() < 0.02) {
            a.lastMet[b.id] = now; b.lastMet[a.id] = now;
            if (!a.act || a.act.phase === 'go') { a.bubble = { icon: 'talk', t: 0, dur: 1.4 }; }
          }
        }
      }
    }
  }

  function meet(S, a, b) {
    const now = S.time;
    a.lastMet[b.id] = now; b.lastMet[a.id] = now;
    const first = !a.acq[b.id];
    a.acq[b.id] = (a.acq[b.id] || 0) + 1;
    b.acq[a.id] = (b.acq[a.id] || 0) + 1;
    a.wait = 2.2; b.wait = 2.2;
    a.facing = b.x > a.x ? 1 : -1; b.facing = -a.facing;
    a.greet = { with: b.id, t: S.time }; b.greet = { with: a.id, t: S.time };
    const ico = first ? '!' : (a.acq[b.id] >= 3 ? 'heart' : 'note');
    a.bubble = { icon: ico, t: 0, dur: 2.2 }; b.bubble = { icon: first ? '!' : 'note', t: 0, dur: 2.2 };
    a.mood = Math.min(100, a.mood + 1.5); b.mood = Math.min(100, b.mood + 1.5);
    if (first) {
      a.stats.meets++; b.stats.meets++; S.stats.meets++;
      FM.Story.onMeet(S, a, b);
    }
  }

  // ---------------- 一時間ごと・一日ごと ----------------
  function hourly(S) {
    const tr = S.tr;
    const k = 0.986;
    for (let i = 0; i < N; i++) {
      if (tr.walk[i] > 0.01) tr.walk[i] *= k; else tr.walk[i] = 0;
      if (tr.climb[i] > 0.01) tr.climb[i] *= k; else tr.climb[i] = 0;
    }
    for (const arr of tr.com) for (let i = 0; i < N; i++) if (arr[i] > 0.01) arr[i] *= k; else arr[i] = 0;
    // 気分はゆっくり元に戻る
    for (const a of S.agents) a.mood += (60 - a.mood) * 0.04;
  }

  function daily(S) {
    const L = ledger(S);
    L.yday = L.today; L.today = { in: {}, out: 0, refund: 0 }; L.day = dayOf(S);
    FM.Story.dawn(S);
    S.tr.day.fill(0);
    S.purpose.clear();
    for (const s of S.w.structs.values()) { s.usesToday = 0; s.visitsToday = 0; }
    assignJobs(S);
  }

  // ---- 働き手の割り当て ----
  // 家から仕事場までの道のり（遠すぎるか、道がなければ null）
  const COMMUTE = 140;
  function commute(S, a, s) {
    const r = Wd.findPath(S.w, homeCell(S, a), bSpot(s), a.prof);
    return r && r.cost <= COMMUTE ? r.cost : null;
  }
  const canWork = (a, s) => a.age === 'adult' && (!D.B[s.type].com || D.B[s.type].com === a.com);
  // cands のうち、いちばん近くから通える人（extra：後まわしにしたい分の上乗せ）
  function nearestWorker(S, s, cands, extra) {
    let best = null, bc = 1e9;
    for (const a of cands) {
      const d = commute(S, a, s);
      if (d === null) continue;
      const c = d + extra(a);
      if (c < bc) { bc = c; best = a; }
    }
    return best;
  }
  function hire(S, a, s) {
    const from = a.job ? S.w.structs.get(a.job) : null;
    if (from) from.workers = from.workers.filter(id => id !== a.id);
    if (a.act && (a.act.type === 'work' || (from && a.act.job === from.id))) { a.act = null; a.path = null; a.carry = null; }
    a.job = s.id; s.workers.push(a.id);
    FM.Story.onJob(S, a, s, from);
    return from;
  }
  function assignJobs(S) {
    const w = S.w;
    const shops = buildings(S, s => !s.nature && D.B[s.type].workers);
    // 消えた職場を外す
    for (const a of S.agents) if (a.job && !w.structs.has(a.job)) a.job = null;
    for (const s of shops) s.workers = s.workers.filter(id => { const a = agentById(S, id); return a && a.job === s.id; });
    // 手のあいている人から選ぶ
    const hireFree = (s) => {
      const def = D.B[s.type];
      const a = nearestWorker(S, s, S.agents.filter(o => canWork(o, s) && !o.job), (o) => {
        // 一族に自然の仕事が一人は残るように
        const left = S.agents.filter(b => b.com === o.com && b.age === 'adult' && !b.job && b !== o).length;
        return left === 0 && def.com !== o.com ? 200 : 0;
      });
      if (a) hire(S, a, s);
      return !!a;
    };
    // 一：一族の自慢の工房には、まず一人。手のあいた人がいなければ、一族の人にほかの仕事場から移ってもらう
    //     （人の減る仕事場は、二人いる所 → 一人の所の順。粉を待つパン窯があるうちは、風車はその後）
    const left = [];
    for (const s of shops) {
      if (!D.B[s.type].special || s.workers.length || hireFree(s)) continue;
      const jobOf = (a) => w.structs.get(a.job);
      const a = nearestWorker(S, s, S.agents.filter(o => canWork(o, s) && o.job && (jobOf(o).workers.length > 1 || !D.B[jobOf(o).type].special)), (o) => {
        const f = jobOf(o);
        if (f.workers.length > 1) return 0;
        return 200 + (f.type === 'mill' && shops.some(b => b.type === 'bakery' && b.workers.length) ? 200 : 0);
      });
      if (a) left.push(hire(S, a, s));
    }
    // 二：だれもいない仕事場に一人ずつ。三：残りの席
    for (const s of shops) if (!s.workers.length) hireFree(s);
    for (const s of shops) while (s.workers.length < D.B[s.type].workers && hireFree(s)) { /* 席がうまるまで */ }
    for (const s of shops) s.noWorker = !s.workers.length;
    for (const s of left) if (s && !s.workers.length) FM.Story.onJobless(S, s);
  }
  // 働き手がいない仕事場について、働ける人がいまどうしているか（画面の説明用。町は変えない）
  function whyNoWorker(S, s) {
    const adults = S.agents.filter(a => canWork(a, s)), at = (a) => a.job ? S.w.structs.get(a.job) : null;
    // ここへ来られるはずの人：手があいているか、（自慢の工房なら）移ってこられる仕事場にいる人
    const could = adults.filter(a => !at(a) || (D.B[s.type].special && (at(a).workers.length > 1 || !D.B[at(a).type].special)));
    const cut = could.filter(a => commute(S, a, s) === null);
    const busy = adults.filter(a => !could.includes(a)).map(a => ({ a, at: at(a) }));
    return { com: D.B[s.type].com, adults: adults.length, busy, cut, soon: could.length > cut.length };
  }

  // 家の持ち主（一族）を決める
  function assignHouse(S, s) {
    if (s.nature) return;
    let best = null, bc = 1e9;
    for (const c of COM_KEYS) {
      if (c === 'bee' && !S.beeKnown) continue;
      const r = Wd.findPath(S.w, comHub(c), idx(s.x + 1, s.y + s.h - 1), Wd.PROF.adult);
      if (r && r.cost < bc && r.cost < 150) { bc = r.cost; best = c; }
    }
    if (!s.residents.length) s.com = best;
  }

  // ---------------- 建設・撤去 ----------------
  function canAfford(S, cost) { return S.res >= cost; }

  function build(S, spec, opts) {
    const w = S.w;
    let chk;
    if (spec.kind === 'building') chk = Wd.checkBuilding(w, spec.type, spec.x, spec.y);
    else chk = Wd.checkConnector(w, spec.kind, spec.x0, spec.y0, spec.x1, spec.y1);
    if (!chk.ok) return { ok: false, reason: chk.reason };
    if (!S.unlocked[spec.kind === 'building' ? spec.type : spec.kind]) return { ok: false, reason: 'まだ思いついていない建て方です' };
    if (!canAfford(S, chk.cost)) return { ok: false, reason: '資材が足りません（あと' + (chk.cost - S.res) + '）' };
    let s;
    if (spec.kind === 'building') {
      s = Wd.addStruct(w, { kind: 'building', type: spec.type, x: spec.x, y: spec.y, cost: chk.cost, built: S.time });
      if (spec.type === 'house') assignHouse(S, s);
      if (spec.type === 'bench') s.view = isViewSpot(S, s);
    } else if (spec.kind === 'dig') {
      s = Wd.addStruct(w, { kind: 'dig', cells: chk.cells, cost: chk.cost, built: S.time });
    } else {
      s = Wd.addStruct(w, { kind: spec.kind, cells: spec.kind === 'ladder' || spec.kind === 'lift' ? chk.cells : chk.cells, dir: chk.dir, land: chk.land, cost: chk.cost, span: chk.span, built: S.time });
    }
    S.res -= chk.cost;
    noteSpend(S, chk.cost);
    S.stats.builds++;
    if (!opts || !opts.noUndo) S.undo.push({ op: 'build', id: s.id });
    if (S.undo.length > 30) S.undo.shift();
    afterWorldChange(S);
    FM.Story.onBuild(S, s);
    return { ok: true, id: s.id, cost: chk.cost };
  }

  function isViewSpot(S, s) {
    // 海側（左）が大きく開けていて、高い場所
    const y = s.y;
    if (y > 92) return false;
    let open = 0;
    for (let k = 1; k <= 12; k++) if (!Wd.solidAt(S.w, s.x - k, y) && !Wd.solidAt(S.w, s.x - k, y + 1)) open++;
    return open >= 9;
  }

  function demolish(S, id, opts) {
    const s = S.w.structs.get(id);
    if (!s || s.nature) return { ok: false, reason: '昔からあるものは動かせません' };
    if (s.kind === 'dig') {
      for (const [x, y] of s.cells) {
        const i = idx(x, y);
        if (S.w.bOcc[i] >= 0 || S.w.sOcc[i] >= 0) return { ok: false, reason: '掘った場所に建物や道があるので埋め戻せません' };
      }
    }
    const spec = snapshotStruct(s);
    // 住人と働き手
    if (s.kind === 'building') {
      for (const rid of s.residents || []) { const a = agentById(S, rid); if (a) { a.home = null; rehome(S, a); } }
      for (const wid of s.workers || []) { const a = agentById(S, wid); if (a) { a.job = null; if (a.act && a.act.job === id) { a.act = null; a.path = null; a.carry = null; } } }
    }
    Wd.removeStruct(S.w, id);
    S.res += s.cost || 0;
    noteRefund(S, s.cost || 0);
    if (!opts || !opts.noUndo) S.undo.push({ op: 'demolish', spec });
    afterWorldChange(S);
    return { ok: true, refund: s.cost || 0 };
  }

  function snapshotStruct(s) {
    const o = {};
    for (const k in s) if (k !== 'cellKind') o[k] = s[k];
    return JSON.parse(JSON.stringify(o));
  }

  function rehome(S, a) {
    const hs = buildings(S, s => s.type === 'house' && s.com === a.com && s.residents.length < D.B.house.cap);
    const h = hs[0];
    if (h) { h.residents.push(a.id); a.home = h.id; }
  }

  function moveBuilding(S, id, nx, ny) {
    const s = S.w.structs.get(id);
    if (!s || s.kind !== 'building' || s.nature) return { ok: false, reason: '動かせません' };
    const ox = s.x, oy = s.y;
    // 一度外して確かめる
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) S.w.bOcc[idx(x, y)] = -1;
    const chk = Wd.checkBuilding(S.w, s.type, nx, ny);
    if (!chk.ok) {
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) S.w.bOcc[idx(x, y)] = s.id;
      return { ok: false, reason: chk.reason };
    }
    s.x = nx; s.y = ny;
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) S.w.bOcc[idx(x, y)] = s.id;
    s.raw = s.raw || 0;
    if (s.type === 'bench') s.view = isViewSpot(S, s);
    Wd.recompute(S.w);
    S.undo.push({ op: 'move', id, x: ox, y: oy });
    if (s.type === 'house') { if (!s.residents.length) assignHouse(S, s); }
    afterWorldChange(S);
    FM.Story.onBuild(S, s, true);
    return { ok: true };
  }

  function undo(S) {
    const u = S.undo.pop();
    if (!u) return { ok: false, reason: 'もとに戻せる操作はありません' };
    if (u.op === 'build') { const r = demolish(S, u.id, { noUndo: true }); return Object.assign({ undone: '建設' }, r); }
    if (u.op === 'demolish') {
      const sp = u.spec;
      const c = sp.cost || 0;
      // 撤去を取り消すと資材がまた要る。足りないときは、あとで戻せるように残しておく
      if (S.res < c) { S.undo.push(u); return { ok: false, reason: '資材が足りないので、まだもとに戻せません（あと' + (c - S.res) + '）' }; }
      if (!canRestore(S, sp)) return { ok: false, reason: 'その場所にほかのものがあるので、もとに戻せません' };
      const s = Wd.addStruct(S.w, sp);
      S.res -= c;
      noteSpend(S, c);
      if (s.kind === 'building') {
        s.residents = []; s.workers = [];
        if (s.type === 'house') assignHouse(S, s);
      }
      afterWorldChange(S);
      return { ok: true, undone: '撤去' };
    }
    if (u.op === 'move') {
      const s = S.w.structs.get(u.id);
      if (!s) return { ok: false };
      const r = moveBuilding(S, u.id, u.x, u.y);
      // 動かしなおしたぶんの記録は残さない（失敗したときは何も積まれていない）
      if (r.ok) S.undo.pop();
      return Object.assign({ undone: '移動' }, r);
    }
    return { ok: false };
  }

  // 撤去したものを、もとの場所にもう一度置けるか
  function canRestore(S, sp) {
    const w = S.w;
    if (sp.kind === 'building') return Wd.checkBuilding(w, sp.type, sp.x, sp.y).ok;
    if (sp.kind === 'dig') {
      const inDig = new Set(sp.cells.map(([x, y]) => idx(x, y)));
      for (const [x, y] of sp.cells) {
        const i = idx(x, y);
        if (w.bOcc[i] >= 0 || w.sOcc[i] >= 0) return false;
        if (y > 0 && w.bOcc[idx(x, y - 1)] >= 0 && !inDig.has(idx(x, y - 1))) return false;
      }
      return true;
    }
    for (const [x, y] of sp.cells.concat(sp.land || [])) if (!Wd.freeAir(w, x, y)) return false;
    return true;
  }

  function afterWorldChange(S) {
    const w = S.w;
    for (const a of S.agents) {
      if (a.cell < 0) continue;
      const f = w.F[a.cell];
      const ok = (f & (Wd.STAND | Wd.LADDER | Wd.LIFT | Wd.STAIR)) || ((f & Wd.CLIMB) && a.prof.climb);
      if (!ok) { rescue(S, a); if (a.act) a.act.phase = 'go'; }
      if (a.hidden && a.act && a.act.type === 'home') {
        const h = w.structs.get(a.home);
        if (!h) { a.hidden = false; a.act = null; }
      }
    }
    for (const s of w.structs.values()) {
      if (s.kind === 'building' && s.type === 'market') {
        s.grill = !!buildings(S, f => (f.type === 'forge' || f.type === 'kiln') && Math.abs(f.y + f.h - (s.y + s.h)) <= 1 && (f.x <= s.x + s.w + 3 && f.x + f.w >= s.x - 3)).length;
        if (s.grill) FM.Story.discover(S, 'grill', bSpot(s));
      }
    }
    S.jobDirty = true;
    S.lanternDirty = true;
    FM.Story.onWorldChange(S);
  }

  // ---------------- 更新 ----------------
  function update(S, dtReal) {
    if (!S.agentMap || S.agentMap.size !== S.agents.length) S.agentMap = new Map(S.agents.map(a => [a.id, a]));
    let dt = dtReal * S.speed;
    if (dt <= 0) return;
    let left = Math.min(dt, 2.0);
    while (left > 0) {
      const step = Math.min(0.1, left);
      left -= step;
      tick(S, step);
    }
  }

  function tick(S, dt) {
    const prevH = hourOf(S);
    S.time += dt / secPerHour(S);
    const h = hourOf(S);
    if (Math.floor(S.time) !== Math.floor(S.time - dt / secPerHour(S))) hourly(S);
    if (prevH < 6 && h >= 6) daily(S);
    if (S.jobDirty) { S.jobDirty = false; assignJobs(S); }
    for (const a of S.agents) updateAgent(S, a, dt);
    S.encT += dt;
    if (S.encT > 0.25) { S.encT = 0; encounters(S); }
    S.chkT += dt;
    if (S.chkT > 1.0) { S.chkT = 0; FM.Story.periodic(S); }
    for (const f of S.fx) f.t += dt;
    if (S.fx.length && S.fx[0].t > 3) S.fx.shift();
  }

  FM.Sim = {
    newGame, update, tick, build, demolish, moveBuilding, undo, choose, assignJobs, whyNoWorker, assignHouse,
    hourOf, dayOf, isNight, metComs, agentById, buildings, bSpot, bFloorCell, homeCell, comHub, anchor,
    planPath, startAct, gain, spawnAgent, shopsFor, ledger, canRestore, setCell, rescue, afterWorldChange, secPerHour, isViewSpot,
    COM_KEYS, CI, xy,
  };
})(typeof window !== 'undefined' ? window : globalThis);
