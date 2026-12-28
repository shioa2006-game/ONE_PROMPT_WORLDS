/* 素材の呼び出し口。
   ・resolve … 本編の状態の旗(e.s)を、素材が自分で描く状態と、共通演出に任せる残りに分ける
   ・paint   … 1点を描く。同じ条件の絵は画像として保存して使い回す
   ・box / pick … 描画範囲と選択範囲
   本編の法則・登録名・座標(足もとの中心が原点)には手を加えない。 */
(A => {
  'use strict';
  const { clamp } = A, K = A.kinds, { max, min, ceil, floor, abs, hypot } = Math;

  // 上から順に調べ、最初に当たったものを素材の状態にする。own はその状態を素材側で描き切る旗
  const RULES = {
    rock:  [['hot', s => s.fire, ['fire', 'stone']], ['hurt', s => s.hurt, ['hurt']]],
    stone: [['hot', s => s.fire, ['fire', 'stone']], ['hurt', s => s.hurt, ['hurt']]],
    bush:  [['stone', s => s.stone, ['stone']], ['burnt', s => s.burnt || s.fire, ['burnt']], ['bloom', s => s.flower, ['flower']]],
    log:   [['stone', s => s.stone, ['stone']], ['fire', s => s.fire, ['burnt']], ['burnt', s => s.burnt, ['burnt']], ['bloom', s => s.flower, ['flower']]],
    tree:  []
  };
  /* 例：しげみ {fire:2,burnt:1} → {state:'burnt', rest:{fire:2}}
     炎は本編の共通演出が rest を見て1回だけ描く。焦げ色の重ね塗りは rest から消えるので起きない。 */
  function resolve(kind, s = {}) {
    const rest = { ...s }, hit = (RULES[kind] || []).find(r => r[1](s));
    if (hit) hit[2].forEach(k => delete rest[k]);
    if (K[kind] && K[kind].id !== 'log' && K[kind].id !== 'bush') delete rest.stone; // 岩と石は、もともと石
    return { state: hit ? hit[0] : 'normal', up: !!s.up, rest };
  }

  // ---- 画像の保存 ----
  const bank = new Map(), LIMIT = { count: 48, pixels: 4e6, single: 1.6e6 };
  const meter = { hits: 0, misses: 0, direct: 0, evicted: 0, pixels: 0 };
  const drop = k => { const b = bank.get(k); if (!b) return; meter.pixels -= b.cv.width * b.cv.height; b.cv.width = b.cv.height = 0; bank.delete(k); };
  function clear() { [...bank.keys()].forEach(drop); Object.assign(meter, { hits: 0, misses: 0, direct: 0, evicted: 0, pixels: 0 }); }
  const keyOf = (kind, seed, o, q) => [kind, seed, o.form || '', o.state || 'normal', o.role || '', o.lod ?? 2, o.up ? 1 : 0, (o.mag || 1).toFixed(2), o.season || '', o.haze || '', (o.fade ?? '') + '', (o.far || 0).toFixed(2), o.shadow === false ? 0 : 1, o.grass === false ? 0 : 1, q].join('|');

  function paint(c, kind, seed, o = {}) {
    const T = K[kind], G = T.shape(seed, o);
    // 途中の姿（咲いていく間）は毎回描く
    if (o.cache === false || (o.grow !== undefined && o.grow < 1)) { T.draw(c, G, o); return G; }
    const m = c.getTransform(), real = hypot(m.a, m.b) || 1, q = max(.25, ceil(real * 4 - .02) / 4), b = T.box(G), pad = 6;
    const w = ceil((b.x1 - b.x0 + pad * 2) * q), h = ceil((b.y1 - b.y0 + pad * 2) * q);
    if (w * h > min(LIMIT.single, LIMIT.pixels)) { meter.direct++; T.draw(c, G, o); return G; }
    const key = keyOf(kind, seed, o, q); let pic = bank.get(key);
    if (pic) { meter.hits++; bank.delete(key); bank.set(key, pic); }
    else {
      meter.misses++;
      while (bank.size && (bank.size >= LIMIT.count || meter.pixels + w * h > LIMIT.pixels)) { drop(bank.keys().next().value); meter.evicted++; }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
      g.setTransform(q, 0, 0, q, (pad - b.x0) * q, (pad - b.y0) * q); T.draw(g, G, o);
      pic = { cv, q, x: b.x0 - pad, y: b.y0 - pad }; bank.set(key, pic); meter.pixels += w * h;
    }
    c.drawImage(pic.cv, pic.x, pic.y, pic.cv.width / pic.q, pic.cv.height / pic.q);
    return G;
  }

  // 登録寸法。本編の選択判定と同じ値を使い、絵のはみ出しでは変えない
  const size = kind => K[kind].size;
  const bounds = (kind, seed, o) => { const b = K[kind].box(K[kind].shape(seed, o)); return { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }; };

  Object.assign(A, { resolve, paint, size, bounds, bank: { clear, limit: LIMIT, meter, get size() { return bank.size; }, get bytes() { return meter.pixels * 4; }, keys: () => [...bank.keys()] } });
})(ObjectArt);
