// 「ふれているが、つながっていない」の表示の検証（v0.2.2）
// 建てる前の表示（橋の端の印・階段の途中の注意・滑車の途中の注意）が、住民の実際の歩き方（経路探索）と一致するかを確かめる。
//  1. 蜂飼いの谷の場面：階段の途中に橋をかける／階段の下の端から橋をかける／橋のあとに階段を通す／滑車の途中と端
//  2. ばらばらに建てた多数の道で、表示と実際が一致するか（お年寄りの一歩で移れるかどうか）
//  3. 灯の〈道〉の判定は変わっていない（蜂飼いの集まり場所から確かめる）
// 使い方: node tools/join_check.js
const L = require('./load.js');
const FM = L.load(L.CORE);
const { Sim, World: Wd, D, Story } = FM;
const W = D.W, idx = (x, y) => y * W + x;
let ng = 0;
const check = (ok, msg) => { console.log((ok ? 'OK  ' : 'NG  ') + msg); if (!ok) ng++; };

function fresh(seed) {
  const S = Sim.newGame(seed || 20261220);
  S.res = 1e7; for (const k in S.unlocked) S.unlocked[k] = true; S.unlocked.plat = S.unlocked.lift = S.unlocked.dig = true;
  S.beeKnown = true;
  return S;
}
const chk = (S, sp) => Wd.checkConnector(S.w, sp.kind, sp.x0, sp.y0, sp.x1, sp.y1);
const put = (S, sp) => { const r = Sim.build(S, sp); if (!r.ok) throw new Error('建たない ' + JSON.stringify(sp) + ' ' + r.reason); return r; };
// お年寄りが一歩で移れるか（二歩以上なら費用が 1.2 を超える）
const oneStep = (S, a, b) => { const r = Wd.search(S.w, a, Wd.PROF.elder, { goal: b, noPath: true }); return !!r && r.cost < 1.15; };
const reach = (S, a, b, p) => !!Wd.search(S.w, a, p || Wd.PROF.elder, { goal: b, noPath: true });
const plaza = idx(D.PLAZA[0], D.PLAZA[1]);
const FLIGHTS = [{ kind: 'plat', x0: 158, y0: 25, x1: 165, y1: 25 }, { kind: 'stairs', x0: 158, y0: 26, x1: 164, y1: 32 }, { kind: 'stairs', x0: 164, y0: 33, x1: 159, y1: 38 }];

// ---- 1. 場面 ----
{
  // a. 階段が真ん中の岩穴の高さを途中で通りすぎ、その途中の段に橋の端を寄せる
  const S = fresh();
  FLIGHTS.forEach(sp => put(S, sp));
  put(S, { kind: 'stairs', x0: 159, y0: 39, x1: 164, y1: 44 });
  const br = { kind: 'plat', x0: 161, y0: 40, x1: 165, y1: 40 };
  const c = chk(S, br);
  check(c.ok && c.ends[0].st === 'mid' && c.ends[1].st === 'ok' && c.midJoin && c.midJoin[0] === 'stairs',
    'a. 橋の左の端が階段の途中の段 → 橙の印（mid）と注意、右の端（はしご）は緑：' + JSON.stringify(c.ends.map(e => e.st)));
  put(S, br);
  check(!oneStep(S, idx(161, 40), idx(160, 40)) && !reach(S, idx(170, 40), plaza), 'a. 実際に、橋から階段へは移れず、お年寄りは真ん中の岩穴から広場へ行けない');
  check(reach(S, idx(170, 40), plaza, Wd.PROF.adult), 'a. おとなは、はしごで回り道して行ける（気づきにくい理由）');
  Story.updateLanterns(S);
  check(S.lantern.bee.road === false, 'a. 蜂飼いの灯の〈道〉はつかない（判定は前と同じ）');
}
{
  // b. 階段の下の端（自動の踊り場）から、はしごのとなりまで橋
  const S = fresh();
  FLIGHTS.forEach(sp => put(S, sp));
  put(S, { kind: 'stairs', x0: 159, y0: 39, x1: 160, y1: 40 });
  const br = { kind: 'plat', x0: 162, y0: 40, x1: 165, y1: 40 };
  const c = chk(S, br);
  check(c.ok && c.ends.every(e => e.st === 'ok') && !c.midJoin, 'b. 階段の下の端の踊り場から架けた橋は、両端とも緑：' + JSON.stringify(c.ends.map(e => e.st)));
  put(S, br);
  check(reach(S, idx(170, 40), plaza), 'b. お年寄りが、はしごの列を横に渡って、真ん中の岩穴から広場へ行ける');
  Story.updateLanterns(S);
  check(S.lantern.bee.road === true, 'b. 蜂飼いの灯の〈道〉がつく（もとからあるはしごは残したまま）');
}
{
  // c. 橋を先に架け、あとから階段がその端の横を途中で通る
  const S = fresh();
  FLIGHTS.forEach(sp => put(S, sp));
  put(S, { kind: 'plat', x0: 161, y0: 40, x1: 165, y1: 40 });
  const st = { kind: 'stairs', x0: 159, y0: 39, x1: 164, y1: 44 };
  const c = chk(S, st);
  check(c.ok && c.midPlat && c.midPlat.some(([x, y]) => x === 161 && y === 40), 'c. あとから通す階段にも、途中で橋にふれている注意が出る：' + JSON.stringify(c.midPlat));
  // 下の端の先にある橋は、注意に入らない
  const c2 = chk(S, { kind: 'stairs', x0: 158, y0: 38 - 0, x1: 160, y1: 40 });
  check(!c2.ok || !c2.midPlat || !c2.midPlat.some(([x, y]) => x === 161 && y === 40), 'c. 下の端の先の一マスにある橋は「つながる」側（注意しない）');
}
{
  // d. 滑車：途中の足場には止まらない。橋の端が滑車の途中なら橙、端なら緑
  const S = fresh();
  put(S, { kind: 'plat', x0: 158, y0: 25, x1: 165, y1: 25 });
  put(S, { kind: 'dig', x0: 172, y0: 38, x1: 178, y1: 40 });
  put(S, { kind: 'dig', x0: 172, y0: 50, x1: 181, y1: 52 });
  put(S, { kind: 'dig', x0: 179, y0: 25, x1: 179, y1: 49 });
  const lf = { kind: 'lift', x0: 179, y0: 24, x1: 179, y1: 52 };
  const c = chk(S, lf);
  check(c.ok && c.midFloor && c.midFloor.some(([x, y]) => x === 178 && y === 40), 'd. 真ん中の岩穴の横を通る滑車には「途中の足場には止まらない」の注意と印：' + JSON.stringify(c.midFloor));
  put(S, lf);
  check(!oneStep(S, idx(178, 40), idx(179, 40)), 'd. 実際に、真ん中の岩穴の右端から滑車には乗れない');
  put(S, { kind: 'dig', x0: 180, y0: 44, x1: 181, y1: 44 });
  const bm = chk(S, { kind: 'plat', x0: 180, y0: 44, x1: 181, y1: 44 });
  check(bm.ends[0].st === 'mid' && bm.midJoin && bm.midJoin[0] === 'lift', 'd. 橋の端が滑車の途中 → 橙の印と注意：' + JSON.stringify(bm.ends.map(e => e.st)));
  const lf2 = { kind: 'lift', x0: 176, y0: 40, x1: 176, y1: 48 };
  put(S, { kind: 'dig', x0: 176, y0: 41, x1: 176, y1: 48 });
  put(S, { kind: 'dig', x0: 177, y0: 48, x1: 178, y1: 48 });
  const c3 = chk(S, lf2);
  if (c3.ok) {
    put(S, lf2);
    const be = chk(S, { kind: 'plat', x0: 177, y0: 48, x1: 178, y1: 48 });
    // 右の端は、長い滑車（x=179）の途中なので橙
    check(be.ends[0].st === 'ok' && be.ends[1].st === 'mid', 'd. 橋の左の端が短い滑車の下の端 → 緑、右の端は長い滑車の途中 → 橙：' + JSON.stringify(be.ends.map(e => e.st)));
  } else check(false, 'd. 確かめ用の短い滑車が建たない：' + c3.reason);
}

// ---- 2. ばらばらに建てた道で、表示と実際の一致 ----
{
  let n = 0, nPlat = 0, nStair = 0, nLift = 0, nYes = 0, nNo = 0, bad = [];
  for (const seed of [20261220, 7, 11, 23, 42, 99]) {
    const S = fresh(seed);
    // mulberry32（ふつうの掛け算では桁があふれて、同じ値のくり返しになるため）
    let rnd = seed >>> 0;
    const R = (a, b) => {
      rnd = (rnd + 0x6D2B79F5) >>> 0;
      let z = rnd; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return a + (((z ^ (z >>> 14)) >>> 0) % (b - a + 1));
    };
    for (let t = 0; t < 3000; t++) {
      // 崖の中腹〜浜と、蜂飼いの谷のまわりで
      const area = R(0, 1) ? [20, 120, 55, 98] : [150, 190, 22, 80];
      let kind = ['stairs', 'plat', 'plat', 'lift', 'ladder'][R(0, 4)];
      let x0 = R(area[0], area[1]), y0 = R(area[2], area[3]);
      let sp;
      const roads = [...S.w.structs.values()].filter(s => s.cells && !s.nature && s.kind !== 'dig');
      const mode = R(0, 4);
      if (mode === 1 && roads.some(s => s.kind === 'stairs' || s.kind === 'lift')) {
        // 階段か滑車のどこかのマスの横に、橋の端を寄せる
        const L2 = roads.filter(s => s.kind === 'stairs' || s.kind === 'lift'), s0 = L2[R(0, L2.length - 1)], [cx, cy] = s0.cells[R(0, s0.cells.length - 1)];
        const len = R(1, 5);
        sp = R(0, 1) ? { kind: 'plat', x0: cx + 1, y0: cy, x1: cx + 1 + len, y1: cy } : { kind: 'plat', x0: cx - 1 - len, y0: cy, x1: cx - 1, y1: cy };
        kind = 'plat';
      } else if (mode === 2 && roads.some(s => s.kind === 'plat')) {
        // 橋の端の横を通る階段
        const L2 = roads.filter(s => s.kind === 'plat'), s0 = L2[R(0, L2.length - 1)];
        const [ex, ey] = R(0, 1) ? s0.cells[0] : s0.cells[s0.cells.length - 1];
        const sx = ex + (R(0, 1) ? 1 : -1), sy = ey, a = R(0, 1) ? 1 : -1, d1 = R(0, 5), d2 = R(1, 6);
        sp = { kind: 'stairs', x0: sx - a * d1, y0: sy - d1, x1: sx + a * d2, y1: sy + d2 };
        kind = 'stairs';
      } else if (mode === 3 && roads.some(s => s.kind === 'plat')) {
        // 橋の端の横を通る滑車（上か下の端が橋の高さになることもある）
        const L2 = roads.filter(s => s.kind === 'plat'), s0 = L2[R(0, L2.length - 1)];
        const [ex, ey] = R(0, 1) ? s0.cells[0] : s0.cells[s0.cells.length - 1];
        const lx = ex + (R(0, 1) ? 1 : -1), up = R(0, 8), dn = R(0, 8);
        sp = { kind: 'lift', x0: lx, y0: ey - up, x1: lx, y1: ey + Math.max(dn, 4 - up) };
        kind = 'lift';
      } else if (kind === 'stairs') { const d = R(2, 8); sp = { kind, x0, y0, x1: x0 + (R(0, 1) ? d : -d), y1: y0 + (R(0, 1) ? d : -d) }; }
      else if (kind === 'plat') sp = { kind, x0, y0, x1: x0 + R(1, 6), y1: y0 };
      else sp = { kind, x0, y0, x1: x0, y1: y0 + R(4, 14) };
      const c = chk(S, sp);
      if (!c.ok) continue;
      // 予想：橋の端の横の階段・滑車、階段の段の横の橋
      const preds = [];
      if (kind === 'plat') {
        const xa = Math.min(sp.x0, sp.x1), xb = Math.max(sp.x0, sp.x1);
        [[xa, xa - 1, c.ends[0]], [xb, xb + 1, c.ends[1]]].forEach(([px, nx, e]) => {
          if (Wd.sideJoin(S.w, px, sp.y0, nx, sp.y0)) preds.push({ a: idx(px, sp.y0), b: idx(nx, sp.y0), joined: e.st !== 'mid', what: 'plat-end' });
        });
      } else if (kind === 'lift') {
        // 途中の足場（印あり）からは乗れない。印のない足場（両端の横）からは乗れる
        const mf = new Set((c.midFloor || []).map(([x, y]) => idx(x, y)));
        c.cells.forEach(([cx, cy]) => { for (const d of [-1, 1]) { const p = idx(cx + d, cy); if (S.w.F[p] & 2) preds.push({ a: p, b: idx(cx, cy), joined: !mf.has(p), what: 'lift-side' }); } });
      } else if (kind === 'stairs') {
        const mid = new Set((c.midPlat || []).map(([x, y]) => idx(x, y)));
        c.cells.forEach(([cx, cy]) => { for (const d of [-1, 1]) { const p = idx(cx + d, cy); if (S.w.F[p] & 64) preds.push({ a: p, b: idx(cx, cy), joined: !mid.has(p), what: 'stair-side' }); } });
      }
      Sim.build(S, sp);
      for (const p of preds) {
        n++; if (p.what === 'plat-end') nPlat++; else if (p.what === 'lift-side') nLift++; else nStair++;
        const act = oneStep(S, p.a, p.b);
        if (p.joined) nYes++; else nNo++;
        if (act !== p.joined) {
          const so = S.w.structs.get(S.w.sOcc[p.b]);
          bad.push({ seed, sp, what: p.what, at: [p.a % W, (p.a / W) | 0], to: [p.b % W, (p.b / W) | 0], shown: p.joined, actual: act,
            other: so ? { kind: so.kind, dir: so.dir, cells: so.cells, F: S.w.F[p.b], links: S.w.links[p.a] } : null });
        }
      }
    }
  }
  check(n > 30 && bad.length === 0, '2. ばらばらに建てた道：表示と実際の一致 ' + (n - bad.length) + ' / ' + n + '（橋の端 ' + nPlat + '・階段の横 ' + nStair + '・滑車の横 ' + nLift + '／つながる ' + nYes + '・つながらない ' + nNo + '）' + (bad.length ? ' 例：' + JSON.stringify(bad.slice(0, 3)) : ''));
}

// ---- 3. 灯の〈道〉の判定の場所 ----
{
  const S = fresh();
  check(Sim.comHub('bee') === idx(170, 40) && Story.placeName(S, Sim.comHub('bee')) === '岩窟の居間', '3. 蜂飼いの〈道〉は「岩窟の居間」（ハニカ・ポムの家）から確かめる（判定は v0.2.1 と同じ）');
}

console.log(ng ? 'NG ' + ng + ' 件' : 'すべて OK');
process.exitCode = ng ? 1 : 0;
