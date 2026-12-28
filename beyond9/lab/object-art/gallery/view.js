/* 展示の絵。1600×900 の紙面に、表示条件 s だけから決まる絵を描く。
   hit は紙面の座標。押して選ぶ・動かすために使う。 */
((A, H) => {
  'use strict';
  const P = H.pen, W = A.world, { sin, cos, PI, max, min, hypot, floor, ceil, abs, round, pow } = Math, { clamp, rng, lerp, mix, alpha } = A;
  const V = A.view = {}, FONT = '"Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif', INK = '#3a3450';
  const KINDS = V.KINDS = { rock: '大きな岩', stone: '石', bush: 'しげみ', log: '丸太', tree: '広葉樹' };
  V.PLACES = { court: '学院の中庭', hill: '風車の丘', forest: 'シダルの森', gorge: '石橋の谷' };
  V.TIMES = { day: '昼', dusk: '夕方', night: '夜' };
  V.PLAIN = { paper: '生成り', white: '白', night: '暗い背景', alpha: '透過' };
  V.LODS = { 2: 'High', 1: 'Standard', 0: 'Light' };

  V.base = o => Object.assign({
    tab: 'set', kind: 'rock', role: 'target', ver: 'new', lod: 2, bg: 'paper', look: 'color', place: 'court', time: 'day', names: true, guide: false,
    st: { rock: 'normal', stone: 'normal', bush: 'normal', log: 'normal', tree: 'normal' }, no: { rock: 1, stone: 1, bush: 1, log: 1, tree: 6 },
    cut: 50, struct: 115, small: 100, plan: 'all', tview: 'grid', season: 'green', first: 1, far: 0,
    quiz: 1, answer: false, marks: [], even: false, shrink: 100, at: {}, z: 1, dx: 0, dy: 0, t: 0, still: true,
    res: '1280×720', n: 10, cache: true, task: 'mix'
  }, o);

  const text = (c, str, x, y, size = 20, col = INK, align = 'center', w = 600) => { c.fillStyle = col; c.font = `${w} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y); };
  const dark = s => s.bg === 'night' || (V.PLACES[s.bg] && s.time === 'night');
  const label = (c, str, x, y, s, size = 19) => { if (!s.names) return; c.save(); c.font = `600 ${size}px ${FONT}`; const w = c.measureText(str).width + 22; P.rr(c, x - w / 2, y - size * .78, w, size * 1.56, 7, dark(s) ? '#272544d8' : '#fffaeee6', dark(s) ? '#e4bb7366' : '#cdb99299', 1); text(c, str, x, y + 1, size, dark(s) ? '#ffe9bd' : INK); c.restore(); };
  V.stateName = (kind, st) => W.STATES[kind][st][0];

  // ---- 影絵・白黒 ----
  let sheet;
  function ink(c, s, fn) {
    if (s.look !== 'ink') return fn(c);
    sheet = sheet || P.canvas(4, 4); if (sheet.width !== c.canvas.width || sheet.height !== c.canvas.height) { sheet.width = c.canvas.width; sheet.height = c.canvas.height; }
    const g = sheet.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, sheet.width, sheet.height); g.setTransform(c.getTransform()); fn(g);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = dark(s) ? '#e9e2d2' : '#24213c'; g.fillRect(0, 0, sheet.width, sheet.height); g.globalCompositeOperation = 'source-over';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sheet, 0, 0); c.restore();
  }
  // 無地のときの地面。物が宙に浮いて見えないよう、広い影だけを敷く
  function floor0(c, s, x, y, w) { if (s.bg === 'alpha') return; const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, s.bg === 'night' ? '#4a4a7a55' : '#a9976b3a'); g.addColorStop(1, '#a9976b00'); c.save(); c.translate(x, y); c.scale(1, .13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); }
  const item = (s, kind, o) => ({ kind, seed: s.no[kind], state: s.st[kind], role: kind === 'tree' ? 'scenery' : s.role, ver: s.ver, still: s.still, ...(s.fx && s.fx.kind === kind ? { fx: s.fx } : {}), ...o });

  // 魔法がかかる瞬間。前の姿の上へ新しい姿を重ね、花は1輪ずつ開く
  function drawItem(c, it, s, air) {
    const fx = it.fx, op = { lod: s.lod, cache: s.cache, air };
    if (!fx || it.ver === 'old') return W.draw(c, it, s.t, op);
    const u = clamp(fx.u, 0, 1), was = { ...it, state: fx.from }, bloom = it.state === 'bloom';
    const v = W.view(it, s.t), o = W.view(was, s.t), e = 1 - (1 - u) ** 3;
    if (v.mag !== o.mag || v.h !== o.h) { W.draw(c, { ...(u < .12 ? was : it), k: (it.k || 1) * lerp(o.mag, v.mag, e) / (u < .12 ? o.mag : v.mag), lift: it.state === 'up' ? e : 1 }, s.t, op); }
    else if (bloom) { if (u < .25) W.draw(c, was, s.t, op); c.save(); c.globalAlpha *= min(1, u * 4); W.draw(c, { ...it, grow: u }, s.t, op); c.restore(); }
    else { W.draw(c, was, s.t, op); c.save(); c.globalAlpha *= e; W.draw(c, it, s.t, op); c.restore(); }
    const r = W.rect(it, s.t), kind = bloom ? 'seed' : ({ hurt: 'strike', up: 'gust', big: 'gust', normal: 'heal', autumn: 'heal', stone: 'quiet' })[it.state];
    if (kind && u < .62) H.magic.accentPaint(c, { x: it.x, y: it.y, kind, r: clamp(r.w * .6, 34, 128), h: clamp(r.h, 48, 200) }, u / .62);
  }
  function guides(c, it, s) {
    if (!s.guide || it.kind === 'fin') return; const r = W.rect(it, s.t), v = W.view(it, s.t), k = v.k, b = A.kinds[it.kind] && it.ver !== 'old' ? A.bounds(it.kind, it.seed || 1) : null;
    c.save(); c.lineWidth = 1.4; c.setLineDash([6, 4]);
    if (b) { c.strokeStyle = '#7d7796aa'; c.strokeRect(it.x + b.x * k, it.y - v.h + b.y * k, b.w * k, b.h * k); }
    c.strokeStyle = '#d88a1f'; const pw = max(r.w, 52), ph = max(r.h, 44); if (it.kind !== 'tree') c.strokeRect(it.x - pw / 2, it.y - v.h - ph, pw, ph + 14);
    c.setLineDash([]); c.strokeStyle = '#2f7fd6'; c.strokeRect(r.x, r.y, r.w, r.h);
    c.strokeStyle = '#d6304a'; c.lineWidth = 2; c.beginPath(); c.moveTo(it.x - 13, it.y); c.lineTo(it.x + 13, it.y); c.moveTo(it.x, it.y - 8); c.lineTo(it.x, it.y + 8); c.stroke(); c.restore();
  }
  const hitOf = (it, s) => { const r = W.rect(it, s.t), w = max(r.w, 52), h = max(r.h, 44); return { id: it.id || it.kind, it, x: it.x - w / 2, y: r.y + r.h - h, w, h: h + 14 }; };
  const finHit = it => ({ id: it.id || 'fin', it, x: it.x - 42 * (it.k || 1), y: it.y - 270 * (it.k || 1), w: 84 * (it.k || 1), h: 274 * (it.k || 1) });

  // 物の列を、無地または場面の上に描く
  function plainRow(c, s, items) { ink(c, s, g => { items.forEach(it => { if (it.kind !== 'fin' && s.look !== 'ink') W.shadow(g, it, s.t); }); items.slice().sort((a, b) => a.y - b.y).forEach(it => drawItem(g, it, s)); }); if (V.PLAIN[s.bg] && s.bg !== 'alpha' && s.time !== 'day') { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = W.ambient('hill', s.time); c.fillRect(-4000, -4000, 9600, 8900); c.restore(); } items.forEach(it => guides(c, it, s)); }
  function sceneRow(c, s, id, items, fresh = s.ver !== 'old', extra = {}) {
    const q = min(2, max(1, ceil(hypot(c.getTransform().a, c.getTransform().b) * 2) / 2)), b = W.board(id, fresh, q), d = H.scenes[id];
    c.drawImage(b.a, 0, 0, 1600, 900); if (d.anim) { c.save(); d.anim(c, s.t); c.restore(); }
    if (s.look === 'ink') { c.fillStyle = '#f4efe2e0'; c.fillRect(0, 0, 1600, 900); }
    const list = items.slice().sort((a, z) => a.y - z.y);
    ink(c, s, g => { if (s.look !== 'ink') list.forEach(it => { if (it.kind !== 'fin') W.shadow(g, it, s.t); }); list.forEach(it => drawItem(g, it, s, W.AIR[id])); });
    if (s.look !== 'ink') { W.light(c, id, s.time, items, s.t); c.drawImage(b.f, 0, 0, 1600, 900); }
    list.forEach(it => guides(c, it, s));
  }

  const tabs = {
    // 集合：同じ地面に5点とフィン
    set(c, s) {
      const o = { ver: s.ver };
      if (V.PLACES[s.bg]) {
        const y = 604, items = [item(s, 'tree', { ...o, x: 1385, y: 520 }), item(s, 'rock', { ...o, x: 300, y }), { kind: 'fin', x: 505, y, still: s.still }, item(s, 'stone', { ...o, x: 650, y }), item(s, 'log', { ...o, x: 840, y }), item(s, 'bush', { ...o, x: 1055, y })];
        sceneRow(c, s, s.bg, items); items.forEach(it => label(c, it.kind === 'fin' ? 'フィン' : KINDS[it.kind], it.x, it.y + 38, s, 17));
        return items.map(it => it.kind === 'fin' ? finHit(it) : hitOf(it, s));
      }
      const k = 1.5, y = 1; floor0(c, s, 800, 716, 900); c.save(); c.translate(-18, 700); c.scale(k, k);
      const f = { ...o, flat: true, y }, items = [item(s, 'rock', { ...f, x: 100 }), { kind: 'fin', x: 238, y, still: s.still }, item(s, 'stone', { ...f, x: 338 }), item(s, 'log', { ...f, x: 474 }), item(s, 'bush', { ...f, x: 640 }), item(s, 'tree', { ...f, x: 868 })];
      plainRow(c, s, items); c.restore();
      items.forEach(it => { label(c, it.kind === 'fin' ? 'フィン' : KINDS[it.kind], it.x * k - 18, 762, s); if (it.kind !== 'fin' && it.state !== 'normal' && s.names) text(c, V.stateName(it.kind, it.state), it.x * k - 18, 796, 16, dark(s) ? '#d8cde4' : '#8a5f2c'); });
      return items.map(it => { const h = it.kind === 'fin' ? finHit(it) : hitOf(it, s); return { ...h, x: h.x * k - 18, y: h.y * k + 700, w: h.w * k, h: h.h * k }; });
    },
    // 個別：大きな1点と、番号違いの一覧
    one(c, s) {
      const kind = s.kind, big = ({ tree: 1.72, log: 4.4, stone: s.st.stone === 'big' ? 3.4 : 5.4 })[kind] || 5, gy = 628, hits = [];
      floor0(c, s, 800, gy + 6, 620); c.save(); c.translate(800, gy); c.scale(big, big); plainRow(c, s, [item(s, kind, { x: 0, y: 0, flat: true })]); c.restore();
      const n = 6, y = 846, k = kind === 'tree' ? .36 : kind === 'log' ? .8 : .95, z = { ...s, guide: false, fx: null };
      for (let i = 0; i < n; i++) { const no = kind === 'tree' ? floor((s.no.tree - 1) / 6) * 6 + i + 1 : i + 1, x = 300 + i * 200, on = no === s.no[kind]; if (on) P.rr(c, x - 92, 712, 184, 164, 10, s.bg === 'night' ? '#3a3866' : '#fff8e6', '#d9ab5c', 2); c.save(); c.translate(x, y - 10); c.scale(k, k); plainRow(c, z, [item(z, kind, { x: 0, y: 0, flat: true, seed: no })]); c.restore(); if (s.names) text(c, String(no), x - 78, 728, 15, dark(s) ? '#ffe2a6' : '#8a5f2c'); hits.push({ id: 'no', no, x: x - 92, y: 712, w: 184, h: 164 }); }
      return hits;
    },
    // 新旧比較：上は拡大、下は通常の大きさ。左が現行、右が新しい絵
    compare(c, s) {
      const kind = s.kind, big = kind === 'tree' ? 1.36 : 3.2, sc = V.PLACES[s.bg] && s.bg;
      const panel = (x, y, w, h, k, gx, gy, ver, fin) => {
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const it = [item(s, kind, { ver, x: 0, y: 0, flat: true })]; if (fin !== undefined) it.unshift({ kind: 'fin', x: fin, y: 0, still: s.still });
        if (sc) { const X = 800, Y = 590; c.translate(gx, gy); c.scale(k, k); c.translate(-X, -Y); sceneRow(c, s, sc, it.map(q => ({ ...q, x: q.x + X, y: Y })), ver !== 'old'); }
        else { floor0(c, s, gx, gy + 4, w * .42); c.translate(gx, gy); c.scale(k, k); plainRow(c, s, it); }
        c.restore();
      };
      panel(0, 0, 798, 548, big, 400, 486, 'old'); panel(802, 0, 798, 548, big, 1200, 486, 'new'); panel(0, 552, 798, 348, 1, 470, 862, 'old', -190); panel(802, 552, 798, 348, 1, 1270, 862, 'new', -190);
      if (s.bg !== 'alpha') { c.fillStyle = dark(s) ? '#e4bb7355' : '#cdb99288'; c.fillRect(799, 0, 2, 900); c.fillRect(0, 549, 1600, 2); }
      [['現行', 62], ['新しい絵', 880]].forEach(([n, x]) => label(c, n, x + 10, 34, { ...s, names: true }, 20));
      label(c, `${big.toFixed(big === 3.2 ? 1 : 2)}倍`, 755, 34, s, 15); label(c, '通常の大きさ', 735, 582, s, 15); return [];
    },
    scene(c, s) {
      const items = V.layout(s), draw = ver => sceneRow(c, { ...s, ver }, s.place, items.map(it => it.kind === 'fin' ? it : { ...it, ver }), ver !== 'old');
      if (s.ver === 'split') { const x = 16 * s.cut; draw('old'); c.save(); c.beginPath(); c.rect(x, 0, 1600 - x, 900); c.clip(); draw('new'); c.restore(); c.fillStyle = '#ffe2a0'; c.fillRect(x - 1.5, 0, 3, 900); label(c, '現行', max(46, x - 44), 30, { ...s, names: true }, 18); label(c, '新しい絵', min(1540, x + 62), 30, { ...s, names: true }, 18); }
      else draw(s.ver);
      if (s.names) items.forEach(it => { if (it.role !== 'scenery') label(c, it.kind === 'fin' ? 'フィン' : it.name || KINDS[it.kind], it.x, it.y + 34, s, 15); });
      return items.map(it => it.kind === 'fin' ? finHit(it) : hitOf(it, s));
    },
    // 構造物の倍率。基準は本編の配置倍率（街灯 1.24、ほか 1.00）
    scale(c, s) {
      const list = [['cart', '荷車', 1], ['well', '井戸', 1], ['signpost', '道しるべ', 1], ['lamp', '街灯', 1.24]], plans = s.plan === 'all' ? [100, 115, 134] : [s.struct], n = plans.length;
      const w = 1600 / n, k = n > 1 ? .86 : 1.5, y = n > 1 ? 520 : 720, small = s.small / 100;
      if (s.bg !== 'alpha') { c.fillStyle = s.bg === 'night' ? '#2c2d50' : '#e5dfc6'; c.fillRect(0, y - 40, 1600, 940 - y); const g = c.createLinearGradient(0, y - 70, 0, y - 36); g.addColorStop(0, '#e5dfc600'); g.addColorStop(1, s.bg === 'night' ? '#2c2d50' : '#e5dfc6'); c.fillStyle = g; c.fillRect(0, y - 70, 1600, 34); }
      plans.forEach((p, i) => {
        const cx = w * (i + .5), m = p / 100; c.save(); c.beginPath(); c.rect(w * i, -900, w, 2800); c.clip(); c.translate(cx, y); c.scale(k, k);
        const f = { flat: true, y: 0, still: s.still, ver: 'old' }, x = n > 1 ? [-226, -54, 188, 268] : [-420, -210, 210, 400];
        const items = [{ kind: 'fin', x: n > 1 ? 76 : 20, y: 0, still: s.still }, ...list.map(([kind, name, b], j) => ({ kind, name, x: x[j], k: b * m, ...f }))];
        const front = n > 1 ? [item(s, 'stone', { x: -240, y: 105, k: small, flat: true, ver: 'new' }), item(s, 'bush', { x: -122, y: 118, k: small, flat: true, ver: 'new' }), item(s, 'rock', { x: 28, y: 122, k: small, flat: true, ver: 'new' }), item(s, 'log', { x: 206, y: 112, k: small, flat: true, ver: 'new' })] : [item(s, 'bush', { x: -310, y: 60, k: small, flat: true, ver: 'new' }), item(s, 'stone', { x: 110, y: 62, k: small, flat: true, ver: 'new' }), item(s, 'log', { x: 310, y: 66, k: small, flat: true, ver: 'new' })];
        plainRow(c, { ...s, fx: null }, [...items, ...front]);
        if (s.names) { c.setLineDash([5, 5]); c.strokeStyle = dark(s) ? '#ffe9bd88' : '#8a5f2c88'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w / k * .47, -274); c.lineTo(w / k * .47, -274); c.stroke(); c.setLineDash([]); text(c, 'フィン 274', -w / k * .47 + 4, -288, 14, dark(s) ? '#ffe9bd' : '#8a5f2c', 'left'); items.slice(1).forEach(it => { const h = W.dim(it)[1] * it.k; text(c, `${it.name} ${round(h)}`, it.x, -h - 26, 15, dark(s) ? '#ffe9bd' : INK); text(c, `${round(h / 2.74)}%`, it.x, -h - 9, 13, dark(s) ? '#cfc4e0' : '#8a5f2c'); }); }
        c.restore(); label(c, `構造物 ×${m.toFixed(2)}`, cx, n > 1 ? 700 : 850, { ...s, names: true }, 24);
        if (n > 1) text(c, ({ 100: '現在の配置', 115: '控えめに上げる', 134: 'フィンの拡大率に合わせる' })[p], cx, 744, 17, dark(s) ? '#d8cde4' : '#6b5c49'); if (n > 1 && i) { c.fillStyle = '#cdb99288'; c.fillRect(w * i - 1, 60, 2, 760); }
      });
      return [];
    },
    trees(c, s) { return ({ grid, one: soloTree, former: formerTree, forest })[s.tview](c, s); },
    // 見分け：同じ種類を並べ、一部だけが「調べられる物」
    see(c, s) {
      const items = V.quiz(s), z = s.shrink / 100; c.save(); if (z < 1) { c.translate(800 * (1 - z), 450 * (1 - z)); c.scale(z, z); }
      sceneRow(c, { ...s, ver: 'new' }, s.place, items.map(it => s.even && it.kind !== 'fin' ? { ...it, role: 'target' } : it));
      items.forEach((it, i) => {
        if (it.kind === 'fin') return; const r = W.rect(it, s.t), hit = s.marks.includes(i), yes = it.role === 'target'; if (!hit && !(s.answer && yes)) return;
        const y = r.y - 20; c.lineWidth = 3; if (s.answer && yes) { c.strokeStyle = '#ffd873'; c.beginPath(); c.ellipse(it.x, it.y + 2, r.w * .62, r.w * .14 + 6, 0, 0, 7); c.stroke(); }
        if (hit) { P.e(c, it.x, y, 13, 13, s.answer ? (yes ? '#4f9d58' : '#c04a55') : '#353452', '#fff4d7', 2); text(c, s.answer ? (yes ? '○' : '×') : '？', it.x, y + 1, 16, '#fff8e4'); }
      });
      c.restore();
      if (s.answer) { const all = items.map((it, i) => it.role === 'target' ? i : -1).filter(i => i >= 0), ok = s.marks.filter(i => all.includes(i)).length; label(c, `調べられる物 ${all.length}点　／　見つけた ${ok}　まちがい ${s.marks.length - ok}`, 800, 40, { ...s, names: true, bg: 'night' }, 22); }
      return items.map((it, i) => it.kind === 'fin' ? null : (h => ({ ...h, id: 'guess', i, x: 800 + (h.x - 800) * z, y: 450 + (h.y - 450) * z, w: h.w * z, h: h.h * z }))(hitOf(it, s))).filter(Boolean);
    }
  };

  // ---- 場面の配置 ---- 石・しげみ・丸太・岩の一部は本編の座標のまま
  const SCENES = {
    court: [['fin', 505, 606], ['stone', 780, 600], ['bush', 640, 512], ['rock', 1085, 548], ['log', 1255, 618], ['bush', 255, 520, 'scenery', 3], ['rock', 1425, 508, 'scenery', 4], ['stone', 330, 560, 'scenery', 4]],
    hill: [['fin', 470, 600], ['signpost', 880, 470], ['bush', 730, 470], ['stone', 690, 606], ['rock', 1090, 540], ['log', 1270, 612], ['rock', 215, 492, 'scenery', 2], ['bush', 1450, 492, 'scenery', 5]],
    forest: [['fin', 470, 602], ['log', 1020, 598], ['bush', 700, 508], ['rock', 1255, 520], ['stone', 760, 612], ['rock', 235, 486, 'scenery', 5], ['bush', 1450, 500, 'scenery', 2], ['stone', 900, 482, 'scenery', 5]],
    gorge: [['fin', 350, 604], ['rock', 560, 480], ['bush', 160, 600], ['stone', 505, 612], ['log', 1395, 592], ['rock', 1440, 486, 'scenery', 3], ['bush', 300, 470, 'scenery', 4]]
  };
  V.layout = s => SCENES[s.place].map(([kind, x, y, role, seed], i) => { const id = kind + i, p = s.at[id] || {}, base = kind === 'fin' || !KINDS[kind] ? { kind, still: s.still, ver: 'old', name: kind === 'signpost' ? '道しるべ' : undefined } : role ? { kind, role, seed, state: 'normal', still: s.still } : item(s, kind, { role: 'target' }); return { ...base, id, x: p.x ?? x, y: p.y ?? y }; });
  V.quiz = s => {
    const R = rng(s.quiz, 200), spots = [], kinds = ['rock', 'bush', 'rock', 'bush', 'stone', 'rock', 'bush', 'stone', 'log', 'log'], out = [{ kind: 'fin', x: 800, y: 606, still: s.still }], wide = { rock: 74, bush: 66, stone: 48, log: 100 };
    const zone = s.place === 'gorge' ? [[70, 560], [1340, 1540]] : [[90, 1510]];
    for (const kind of kinds) for (let i = 0; i < 60; i++) { const z = R.pick(zone), x = R.in(...z), y = R.in(462, 626), w = wide[kind]; if (abs(x - 800) < 74 + w || spots.some(p => abs(p[0] - x) < p[2] + w && abs(p[1] - y) < 62)) continue; spots.push([x, y, w]); out.push({ kind, x: round(x), y: round(y), seed: 1 + floor(R() * 6), state: 'normal', role: R() < .42 ? 'target' : 'scenery', still: s.still }); break; }
    return out;
  };

  // ---- 樹木 ----
  const seasonOf = (s, i) => s.season === 'mix' ? (i % 3 === 1 ? 'autumn' : 'normal') : s.season === 'autumn' ? 'autumn' : 'normal';
  const treeIt = (s, no, o) => ({ kind: 'tree', seed: no, state: seasonOf(s, no), ver: 'new', flat: true, y: 0, x: 0, still: s.still, ...o });
  const row = (c, s, items) => ink(c, s, g => items.forEach(it => W.draw(g, it, s.t, { lod: s.lod, cache: s.cache })));
  function grid(c, s) {
    const hits = [], k = s.far ? .4 : .69;
    for (let i = 0; i < 12; i++) {
      const no = s.first + i, x = 134 + (i % 6) * 266.5, y = 398 + floor(i / 6) * 438, G = A.kinds.tree.shape(no), mid = (G.box.x0 + G.box.x1) / 2, kk = min(k, 262 / (G.box.x1 - G.box.x0));
      c.save(); c.translate(x - mid * kk * .7, y); c.scale(kk, kk); row(c, s, [treeIt(s, no, { far: s.far ? .32 : 0 })]); c.restore();
      if (s.names) { text(c, 'No.' + no, x, y + 26, 16, dark(s) ? '#ffe2a6' : '#8a5f2c', 'center', 700); text(c, G.T.name, x + 0, y + 46, 13, dark(s) ? '#cfc4e0' : '#6b5c49'); }
      hits.push({ id: 'tree', no, x: x - 130, y: y - 340, w: 260, h: 390 });
    }
    return hits;
  }
  function soloTree(c, s) {
    const k = s.far ? .7 : 2.05, y = 830; floor0(c, s, 830, y + 6, 760); c.save(); c.translate(880, y); c.scale(k, k); row(c, s, [treeIt(s, s.no.tree, { far: s.far ? .32 : 0 })]); row(c, s, [{ kind: 'fin', x: -225, y: 4, still: s.still }]); c.restore();
    const T = A.kinds.tree.shape(s.no.tree).T; label(c, `No.${s.no.tree}　${T.name}`, 1390, 60, s, 20); return [];
  }
  function formerTree(c, s) { const k = 1.72, y = 800; [0, 1].forEach(i => { floor0(c, s, 420 + i * 780, y + 5, 380); c.save(); c.translate(420 + i * 780, y); c.scale(k, k); row(c, s, [treeIt(s, s.no.tree, { ver: i ? 'new' : 'old' })]); c.restore(); label(c, i ? `新しい絵 No.${s.no.tree}` : '現行の木', 420 + i * 780, 858, { ...s, names: true }); }); c.save(); c.translate(810, y); c.scale(k * .78, k * .78); row(c, s, [{ kind: 'fin', x: 0, y: 0, still: s.still }]); c.restore(); return []; }

  // 林を歩く一枚。奥の木ほど空気の色へ溶け、手前は枝を頭上へ張り出させる
  const woods = new Map();
  const AIRS = { green: ['#d9efe6', '#a7d3c4', '#7fb5a0', '#fff6cf'], autumn: ['#fbe9cf', '#eac39a', '#cf9a78', '#fff0c4'] };
  function forest(c, s) {
    const q = min(2, max(1, ceil(c.getTransform().a * 2) / 2)), key = [s.first, s.season, s.lod, q].join(); let b = woods.get(key);
    if (!b) {
      if (woods.size > 1) { const k = woods.keys().next().value; woods.get(k).forEach(v => { v.width = 0; }); woods.delete(k); }
      const lay = f => { const cv = P.canvas(1600 * q, 900 * q), g = cv.getContext('2d'); g.scale(q, q); f(g); return cv; }, R = rng(s.first, 300), [sky, air, , sun] = AIRS[s.season === 'autumn' ? 'autumn' : 'green'];
      let no = s.first; const tree = (g, x, y, k, far, form) => { const n = no++; g.save(); g.translate(x, y); g.scale(k, k); A.paint(g, 'tree', n, { cache: false, form, lod: far > .3 ? min(s.lod, 1) : s.lod, role: 'scenery', season: seasonOf(s, n) === 'autumn' ? 'autumn' : undefined, far, haze: air }); g.restore(); };
      const wob = A.wave1(R, 9), wob2 = A.wave1(R, 13), pathAt = y => { const u = clamp((y - 482) / 418, 0, 1); return [845 - sin(u * 2.7 + .2) * 105 * (1 - u * .3) + 20, lerp(15, 238, u * u * .75 + u * .25)]; };
      const blades = (g, y0, y1, n, far, h, edge) => { const PAL = A.PALETTE.green.slice(1, 6).map(v => mix(v, air, far)); for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + R()) / n), [px, pw] = pathAt(y), x = edge ? px + (i % 2 ? 1 : -1) * pw * R.in(.93, 1.25) : R() * 1640 - 20; if (!edge && abs(x - px) < pw * 1.02) continue; A.tuft(g, x, y, h * R.in(.7, 1.3) * lerp(.55, 1.6, (y - 470) / 430), PAL, R, 7); } };
      const obj = (g, kind, x, y, k, o) => { g.save(); g.translate(x, y); g.scale(k, k); A.paint(g, kind, 1 + floor(R() * 6), { cache: false, lod: s.lod, role: 'scenery', haze: mix(air, '#56775a', .5), fade: .2, ...o }); g.restore(); };
      b = [lay(g => {
        const G = g.createLinearGradient(0, 0, 0, 480); G.addColorStop(0, mix(sky, air, .5)); G.addColorStop(.75, mix(sky, sun, .6)); G.addColorStop(1, sky); g.fillStyle = G; g.fillRect(0, 0, 1600, 900); P.glow(g, 850, 330, 430, '#fffbe0', .62);
        // 奥の三列。遠いほど小さく、空気の色へ溶ける
        [[.8, .5, 19, 470], [.62, .7, 14, 482], [.4, .92, 11, 500]].forEach(([far, k, n, y], d) => { for (let i = 0; i < n; i++) { const x = (i + .5 + R.pm(.38)) / n * 1720 - 60; if (d && abs(x - 860) < [0, 70, 150][d]) continue; tree(g, x, y + R.pm(5), k * R.in(.85, 1.15), far); } const f = g.createLinearGradient(0, y - 130, 0, y + 12); f.addColorStop(0, alpha(sky, 0)); f.addColorStop(1, alpha(mix(sky, sun, .4), .66 - d * .16)); g.fillStyle = f; g.fillRect(0, y - 130, 1600, 145); });
        const D = g.createLinearGradient(0, 470, 0, 900), base = s.season === 'autumn' ? ['#cfb36c', '#8d8443', '#43502f'] : ['#a9cb7e', '#4f8f52', '#1d5140']; D.addColorStop(0, base[0]); D.addColorStop(.3, base[1]); D.addColorStop(1, base[2]); g.fillStyle = D; g.beginPath(); g.moveTo(0, 496); g.bezierCurveTo(400, 478, 1100, 500, 1600, 484); g.lineTo(1600, 900); g.lineTo(0, 900); g.fill();
        // 道。踏み固められた中央が明るく、縁は草に隠れる
        const side = (d, w) => { const q2 = []; for (let i = 0; i <= 20; i++) { const y = lerp(488, 912, pow(i / 20, 1.3)), [x, r] = pathAt(y); q2.push([x + d * r * (w + (d > 0 ? wob : wob2)(i / 20) * .07), y]); } return q2; };
        [['#6b6040', 1.03], ['#94804f', .95], ['#b7a06c', .72], ['#ceba87', .4]].forEach(([h, w]) => { g.fillStyle = s.season === 'autumn' ? mix(h, '#b5672f', .16) : h; g.beginPath(); const l = side(-1, w), q3 = side(1, w).reverse(); g.moveTo(...l[0]); A.along(g, l); g.lineTo(...q3[0]); A.along(g, q3); g.fill(); });
        for (let i = 0; i < 110; i++) { const y = R.in(510, 895), [x, r2] = pathAt(y), k = lerp(1, 4, (y - 490) / 410); g.fillStyle = R() < .5 ? '#77674788' : '#ece0bb88'; g.beginPath(); g.ellipse(x + R.pm(r2 * .85), y, k * R.in(.6, 1.7), k * .5, 0, 0, 7); g.fill(); }
        // 木の影と木漏れ日
        const spot = (n, h, a0, a1, y0) => { for (let i = 0; i < n; i++) { const y = R.in(y0, 890), k = lerp(9, 52, (y - 490) / 410) * R.in(.4, 1.6); P.at(g, R() * 1600, y, [1, .2], 0, () => P.glow(g, 0, 0, k * 1.6, h, R.in(a0, a1))); } };
        g.globalCompositeOperation = 'multiply'; spot(60, s.season === 'autumn' ? '#7a5a3c' : '#2d6a55', .3, .6, 520); g.globalCompositeOperation = 'soft-light'; spot(120, '#fff3b0', .16, .5, 505); g.globalCompositeOperation = 'source-over';
        blades(g, 496, 560, 210, .3, 10); blades(g, 500, 640, 70, .2, 11, 1);
        [[585, 512, .72, .26], [1128, 512, .74, .26], [405, 528, .92, .18], [1255, 530, .94, .18], [180, 552, 1.12, .1], [1440, 556, 1.14, .1]].forEach(([x, y, k, far]) => { tree(g, x, y, k, far); if (R() < .8) obj(g, 'bush', x + R.pm(90), y + 10, k * 1.05, { fade: .2 + far }); });
        obj(g, 'rock', 1130, 588, .92); obj(g, 'bush', 1250, 604, 1.1); obj(g, 'log', 372, 622, 1.1); obj(g, 'bush', 500, 566, .9); obj(g, 'stone', 1062, 604, .85); obj(g, 'bush', 180, 640, 1.25);
        blades(g, 560, 720, 230, .06, 13); blades(g, 620, 800, 80, 0, 13, 1);
      }), lay(g => {
        // 頭上に張り出す枝。逆光で暗く、縁の葉だけが透ける
        const leaf = A.PALETTE[s.season === 'autumn' ? 'autumn' : 'green'], up = [];
        for (let i = 0; i < 34; i++) { const u = (i + R()) / 34, x = u * 1700 - 50, side2 = pow(abs(u - .52) * 2, 1.7), y = -26 + side2 * 128 * R.in(.45, 1.15) + R.pm(16); up.push({ x, y, z: R(), r: R.in(46, 68), light: -.15 + y / 260 * -.5 + R.pm(.25), size: R.in(15, 20), n: 92, squash: .7 }); }
        for (const [x0, x1, y1] of [[-40, 430, 62], [1650, 1160, 56], [-40, 290, 140], [1650, 1340, 150]]) {
          const q3 = [[x0, y1 - 50, 11], [lerp(x0, x1, .4), y1 - 22, 8], [lerp(x0, x1, .75), y1 - 4, 5], [x1, y1 + 12, 1.5]]; A.bark(g, q3, A.PALETTE.bark.map(v => mix(v, '#2b1f2c', .35)), R, { lod: 1 });
          for (let i = 0; i < 6; i++) { const u = .42 + i * .125; up.push({ x: lerp(x0, x1, u), y: y1 - 26 + u * 34 + R.pm(12), z: R(), r: R.in(34, 48) * (1.25 - u * .35), light: R.in(-.35, .15), size: R.in(14, 18), n: 62, squash: .72 }); }
        }
        up.sort((p, q2) => p.y - q2.y).forEach(k => { const l = A.cluster(R, k); l.forEach(f => { f.mark = R() < .3; }); A.core(g, k, leaf[0], R); A.paintLeaves(g, l, leaf.map((v, i) => mix(v, i > 3 ? sun : '#17363c', i > 3 ? .18 : .12)), s.lod); });
        tree(g, -92, 868, 2.3, 0, 'tall'); tree(g, 1672, 876, 2.35, 0, 'tall'); obj(g, 'bush', 205, 838, 1.9); obj(g, 'bush', 1420, 850, 2); blades(g, 770, 905, 190, 0, 15); blades(g, 770, 900, 60, 0, 15, 1);
        if (s.season !== 'green') for (let i = 0; i < 170; i++) { g.fillStyle = A.PALETTE.autumn[2 + floor(R() * 4)]; g.beginPath(); const y = R.in(520, 895); A.leaf(g, R() * 1600, y, R() * 7, lerp(5, 13, (y - 540) / 360), .3); g.fill(); }
      })]; woods.set(key, b);
    }
    c.drawImage(b[0], 0, 0, 1600, 900); W.draw(c, { kind: 'fin', x: 752, y: 736, k: 1.02, still: s.still, pose: s.still ? 'idle' : 'walk', turn: 0 }, s.t, { lod: s.lod });
    // 差し込む光
    c.save(); c.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 6; i++) { const x = 330 + i * 190, w = 46 + (i * 37) % 60, g = c.createLinearGradient(x, 0, x + 250, 760), a = .42 + (s.still ? 0 : sin(s.t * .5 + i * 1.7) * .1); g.addColorStop(0, alpha('#fffbd8', a)); g.addColorStop(1, alpha('#fffbd8', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + w, -20); c.lineTo(x + w * 2.4 + 250, 780); c.lineTo(x + 230, 780); c.fill(); } c.restore();
    c.drawImage(b[1], 0, 0, 1600, 900);
    if (s.time !== 'day') { W.light(c, '', s.time, [{ kind: 'fin', x: 752, y: 736 }], s.t); if (s.time === 'night') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = 100 + (i * 239) % 1420, y = 380 + (i * 97) % 380; P.glow(c, x + sin(s.t * .7 + i) * 14, y + cos(s.t * .9 + i * 2) * 9, 15, '#e6ff9a', .3 + .3 * sin(s.t * 2 + i * 3)); } c.restore(); } }
    return [];
  }
  V.release = () => { woods.forEach(v => v.forEach(k => { k.width = 0; })); woods.clear(); };

  V.art = (c, w, h, s) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); c.imageSmoothingQuality = 'high';
    const full = V.full(s); if (full) { c.fillStyle = '#16182b'; c.fillRect(0, 0, w, h); } else if (s.bg !== 'alpha') { c.fillStyle = ({ white: '#ffffff', night: '#22233f' })[s.bg] || '#f6f0e1'; c.fillRect(0, 0, w, h); }
    const k = min(w / 1600, h / 900) * s.z, ox = (w - 1600 * k) / 2 + s.dx * w, oy = (h - 900 * k) / 2 + s.dy * h; c.save(); c.translate(ox, oy); c.scale(k, k);
    if (full) { c.beginPath(); c.rect(0, 0, 1600, 900); c.clip(); }
    const hit = tabs[s.tab](c, s); c.restore();
    if (s.look === 'gray') { c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; if (s.bg === 'alpha' && !full) c.globalCompositeOperation = 'source-atop'; else c.fillRect(0, 0, w, h); c.restore(); }
    return { k, ox, oy, hit: hit || [] };
  };
  // 場面の絵で紙面いっぱいを埋める画面か
  V.full = s => s.tab === 'scene' || s.tab === 'see' || (s.tab === 'trees' && s.tview === 'forest') || (['set', 'compare'].includes(s.tab) && !!V.PLACES[s.bg]);
})(ObjectArt, HV);
