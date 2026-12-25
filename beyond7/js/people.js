// ふみあと崖町 ― 住民の絵（姿・しぐさ・肖像）
// 体つき・髪・帽子・服・持ち物の組み合わせ（装い）と、手足の位置（ポーズ）から、一枚ずつ描いてためておく。
// 装いは住民の id と look だけから決まるので、セーブを読み直しても変わらない。当たり判定や速さには関わらない。
(function (G) {
  'use strict';
  const FM = G.FM;
  const X = FM.Px, { C, Buf, ramp, mixC, dark, light, tone, h2, rng, strHash, PAL, U01 } = X;
  const PW = 52, PH = 64, OX = 26, FY = 60;   // 一枚の大きさと足もと
  const PLUM = PAL.plum;
  const R_ = (...a) => a.map(C);

  const HAIR = [
    R_('#2a1a30', '#442638', '#6a3c40', '#8e5a48', '#b88060', '#dcac84'),   // 栗色
    R_('#1c1830', '#2c2842', '#443e5a', '#625c78', '#8a88a0', '#b8bccc'),   // 墨色
    R_('#4a1e34', '#7a2c38', '#ae4634', '#d86c38', '#f09c50', '#fccc84'),   // 赤毛
    R_('#6a3c30', '#a06438', '#d29444', '#f0c05c', '#fce08c', '#fff6c8'),   // 金髪
    R_('#33202c', '#523434', '#785040', '#a07450', '#c89c6c', '#e8c89c'),   // 亜麻色
    R_('#241c3c', '#3a2c58', '#584478', '#7e669a', '#a890bc', '#d4c2dc'),   // すみれ
    R_('#1c2e38', '#2a4a4c', '#3e6a5c', '#5c8e6c', '#8cb484', '#c4dcac'),   // 苔色
  ];
  const WHITE = R_('#5c5470', '#8a849c', '#b8b4c0', '#dcd8d8', '#f2efe8', '#fffdf6');
  const GREY = R_('#3e3a54', '#5e5a72', '#84808e', '#aaa6aa', '#ccc8c4', '#ece8de');

  // ---------------- 装い ----------------
  // hs 髪型 / hr 髪の色 / hat 帽子 / hc 帽子の色 / bd ひげ / top 服 / c1 c2 c3 服の色 / leg 脚 / boot 靴 / ac 小物 / fa 顔 / eye 瞳 / w 体の幅
  const P = PAL;
  const LOOK = {
    // 漁師
    thomas: { skin: 1, hs: 'short', hr: HAIR[0], hat: 'sou', hc: P.honey, bd: 'full', top: 'sweater', c1: P.navy, c2: P.cream, c3: P.honey, leg: P.woodG, boot: P.honey, ac: ['coil'], eye: '#4a7ab0', w: 2, brow: 1 },
    nelly: { skin: 0, hs: 'wave', hr: HAIR[2], hat: 'kerchief', hc: P.teal, top: 'dress', c1: P.blue, c2: P.cream, c3: P.teal, leg: P.cream, boot: P.woodD, ac: ['shell', 'apron'], eye: '#3a9a92' },
    bobbin: { skin: 1, hs: 'side', hr: WHITE, hat: 'captain', hc: P.navy, bd: 'big', top: 'coat', c1: P.navy, c2: P.cream, c3: P.gold, leg: P.stone, boot: P.woodD, ac: ['pipe', 'cane'], eye: '#4a6a9a', w: 2, belly: 1, cane: 1 },
    piko: { skin: 0, hs: 'messy', hr: HAIR[3], hat: 'knit', hc: P.red, top: 'stripe', c1: P.cream, c2: P.red, c3: P.blue, leg: P.blue, short: 1, boot: P.skin[0], ac: ['scope', 'scarfR'], fa: ['freck'], eye: '#3a7ac0', scarf: P.red },
    // 火使い
    gram: { skin: 2, hs: 'bald', hr: HAIR[1], hat: 'gogs', hc: P.woodD, bd: 'braid', top: 'apron', c1: P.red, c2: P.woodD, c3: P.iron, leg: P.woodD, boot: P.iron, ac: ['belt'], eye: '#8a4a30', w: 3, brow: 2 },
    ilsa: { skin: 2, hs: 'pony', hr: HAIR[2], hat: 'band', hc: P.honey, top: 'tank', c1: P.red, c2: P.woodD, c3: P.iron, leg: P.stone, boot: P.iron, ac: ['gloves', 'belt'], fa: ['soot'], eye: '#b86a28', w: 2 },
    oben: { skin: 1, hs: 'side', hr: GREY, hat: 'hood', hc: P.copper, bd: 'long', top: 'robe', c1: P.copper, c2: P.woodD, c3: P.gold, leg: P.woodD, boot: P.woodD, ac: ['beads', 'cane'], eye: '#7a5a50', cane: 1, brow: 2 },
    ru: { skin: 1, hs: 'buns', hr: HAIR[5], hat: null, hc: P.gold, top: 'poncho', c1: P.copper, c2: P.honey, c3: P.purple, leg: P.woodD, boot: P.woodD, ac: ['starpin'], fa: ['lash'], eye: '#8a5ab0', sleepy: 1 },
    // 蔦編み
    silva: { skin: 0, hs: 'braid', hr: HAIR[6], hat: 'leafpin', hc: P.green, top: 'dress', c1: P.green, c2: P.cream, c3: P.pink, leg: P.cream, boot: P.woodD, ac: ['apron', 'shawl'], fa: ['lash'], eye: '#4a8a5a', worry: 1 },
    jorun: { skin: 1, hs: 'swept', hr: HAIR[4], hat: 'feather', hc: P.green, top: 'vest', c1: P.cream, c2: P.green, c3: P.woodD, leg: P.woodG, boot: P.woodD, ac: ['coil', 'cape'], eye: '#4a7a4a', w: 0 },
    elda: { skin: 0, hs: 'bun', hr: GREY, hat: null, hc: P.green, top: 'robe', c1: P.leafT, c2: P.cream, c3: P.gold, leg: P.woodD, boot: P.woodD, ac: ['shawl', 'glasses', 'book', 'cane'], eye: '#4a7a6a', cane: 1 },
    finn: { skin: 2, hs: 'messy', hr: HAIR[0], hat: 'sprout', hc: P.green, top: 'tunic', c1: P.leafY, c2: P.woodD, c3: P.green, leg: P.woodG, short: 1, boot: P.woodD, ac: ['leafcape'], fa: ['freck', 'fang'], eye: '#7a9a30' },
    // 蜂飼い
    hanika: { skin: 0, hs: 'fluffy', hr: HAIR[3], hat: 'straw', hc: P.sand, top: 'dress', c1: P.cream, c2: P.honey, c3: P.pink, leg: P.cream, boot: P.woodD, ac: ['stripeskirt', 'flowerhat'], fa: ['lash'], eye: '#a0702a' },
    bald: { skin: 1, hs: 'side', hr: WHITE, hat: 'straw', hc: P.sand, bd: 'round', top: 'overall', c1: P.cream, c2: P.honey, c3: P.green, leg: P.honey, boot: P.green, ac: ['flowerhat', 'flowerpocket', 'cane'], eye: '#6a8a4a', w: 1, belly: 1, cane: 1 },
    pom: { skin: 0, hs: 'twin', hr: HAIR[4], hat: 'antenna', hc: P.honey, top: 'stripe', c1: P.honey, c2: P.woodD, c3: P.honey, leg: P.woodD, boot: P.honey, ac: ['wings'], fa: ['blushy'], eye: '#8a5a2a', bell: 1 },
  };
  // 引っ越してきた人：一族の服の文化の中から、id で決まる組み合わせ
  const POOL = {
    fish: {
      c1: [P.navy, P.blue, P.teal, P.cream, P.red], c2: [P.cream, P.red, P.honey, P.navy], c3: [P.honey, P.teal, P.red, P.rope], leg: [P.woodG, P.navy, P.stone, P.cream], boot: [P.woodD, P.honey, P.navy],
      hatM: ['sou', 'knit', 'bandana', 'cap'], hatF: ['kerchief', 'straw', 'bandana', 'knit'], hc: [P.honey, P.red, P.teal, P.navy, P.cream],
      topM: ['sweater', 'stripe', 'vest', 'overall'], topF: ['dress', 'stripe', 'sweater', 'overall'], ac: ['coil', 'shell', 'scarfR', 'bag', 'net'],
    },
    fire: {
      c1: [P.red, P.copper, P.honey, P.stone, P.purple], c2: [P.woodD, P.iron, P.copper], c3: [P.gold, P.iron, P.copper], leg: [P.woodD, P.stone, P.iron], boot: [P.iron, P.woodD],
      hatM: ['gogs', 'miner', 'band', 'bandana'], hatF: ['gogs', 'band', 'kerchief', 'miner'], hc: [P.woodD, P.honey, P.red, P.iron, P.copper],
      topM: ['apron', 'tank', 'vest', 'coat'], topF: ['apron', 'tank', 'poncho', 'overall'], ac: ['belt', 'gloves', 'beads', 'bag'],
    },
    vine: {
      c1: [P.green, P.leafT, P.leafY, P.cream, P.purple], c2: [P.cream, P.woodD, P.green, P.pink], c3: [P.pink, P.gold, P.leafY], leg: [P.woodG, P.woodD, P.green], boot: [P.woodD, P.green],
      hatM: ['feather', 'leafpin', 'hood', 'sprout'], hatF: ['leafpin', 'crown', 'hood', 'kerchief'], hc: [P.green, P.leafT, P.woodD, P.pink],
      topM: ['tunic', 'vest', 'poncho', 'robe'], topF: ['dress', 'robe', 'poncho', 'tunic'], ac: ['shawl', 'leafcape', 'bag', 'coil'],
    },
    bee: {
      c1: [P.honey, P.cream, P.pink, P.green], c2: [P.honey, P.woodD, P.cream], c3: [P.pink, P.green, P.gold], leg: [P.woodD, P.cream, P.honey], boot: [P.woodD, P.honey],
      hatM: ['straw', 'veil', 'cap', 'straw'], hatF: ['straw', 'crown', 'veil', 'kerchief'], hc: [P.sand, P.honey, P.cream],
      topM: ['overall', 'vest', 'stripe', 'tunic'], topF: ['dress', 'overall', 'stripe', 'poncho'], ac: ['flowerpocket', 'bag', 'flowerhat', 'shawl'],
    },
  };
  const HS = { m: ['short', 'swept', 'messy', 'curly', 'bowl', 'slick'], f: ['bob', 'wave', 'pony', 'braid', 'fluffy', 'bun', 'twin', 'long'], cm: ['messy', 'short', 'bowl', 'curly'], cf: ['twin', 'buns', 'bob', 'pony'], em: ['side', 'bald', 'slick'], ef: ['bun', 'bob', 'fluffy'] };
  const BD = ['full', 'must', 'goat', 'round', 'braid', 'long'];
  const lookCache = new Map();
  function lookOf(a) {
    let L = lookCache.get(a.id);
    if (L && L.age === a.age) return L;
    const base = LOOK[a.id];
    if (base) L = Object.assign({}, base);
    else {
      const r = rng(strHash(a.id + '|' + a.name));
      const q = POOL[a.com] || POOL.fish, f = a.sex === 'f', lk = a.look || {};
      const pk = (arr) => arr[Math.floor(r() * arr.length)];
      L = { skin: lk.skin || 0, hr: a.age === 'elder' ? pk([WHITE, GREY]) : HAIR[(lk.hair || 0) % HAIR.length] };
      L.hs = pk(HS[a.age === 'child' ? (f ? 'cf' : 'cm') : a.age === 'elder' ? (f ? 'ef' : 'em') : (f ? 'f' : 'm')]);
      const h1 = pk(f ? q.hatF : q.hatM), h3 = r();
      L.hat = lk.hat || h3 < 0.35 ? h1 : null; L.hc = pk(q.hc);
      if (lk.beard) L.bd = pk(BD);
      L.top = pk(f ? q.topF : q.topM);
      L.c1 = pk(q.c1); do { L.c2 = pk(q.c2); } while (L.c2 === L.c1); L.c3 = pk(q.c3);
      L.leg = pk(q.leg); L.boot = pk(q.boot); L.short = a.age === 'child' && r() < 0.6;
      L.ac = [pk(q.ac)]; if (r() < 0.4) L.ac.push(pk(q.ac));
      if (f && r() < 0.4) L.ac.push('apron');
      L.fa = [];
      if (r() < 0.25) L.fa.push('freck'); if (f) L.fa.push('lash'); if (r() < 0.14) L.ac.push('glasses');
      if (L.hat === 'straw' && r() < 0.6) L.ac.push('flowerhat');
      L.eye = pk(['#4a7ab0', '#3a9a92', '#8a5a2a', '#4a8a5a', '#8a5ab0', '#a0602a', '#5a5a7a']);
      L.w = a.age === 'child' ? 0 : Math.floor(r() * (f ? 2 : 3)); L.belly = a.age !== 'child' && r() < 0.2 ? 1 : 0;
      L.cane = a.age === 'elder' && r() < 0.7 ? 1 : 0;
      const t = (a.traits && a.traits[0]) || '';
      if (/心配/.test(t)) L.worry = 1; if (/夢|のんびり/.test(t)) L.sleepy = 1; if (/頑固/.test(t)) L.brow = 2;
    }
    L.id = a.id; L.com = a.com; L.age = a.age; L.sex = a.sex; L.f = a.sex === 'f';
    L.ac = L.ac || []; L.fa = L.fa || []; L.S = PAL.skin[(L.skin || 0) % 4]; L.w = L.w || 0;
    L.seed = strHash(a.id) & 1023;
    lookCache.set(a.id, L);
    return L;
  }
  const has = (L, k) => L.ac.indexOf(k) >= 0, hf = (L, k) => L.fa.indexOf(k) >= 0;

  // ---------------- 頭（s=1 で町の中の大きさ、s≒2.2 で肖像） ----------------
  // e: { eye, mouth, brow, back, dir }
  function hairFill(L, cx, cy, s, over) {
    const H = over || L.hr, sd = L.seed;
    return (x, y) => {
      const dx = (x + 0.5 - cx) / s, dy = (y + 0.5 - cy) / s;
      const st = Math.floor((dx * 1.0 + Math.abs(dy) * 0.2 * (dx < 0 ? -1 : 1)) * (s > 1.5 ? 1.15 : 0.62));
      const n = h2(st, 3, sd);
      let v = 0.5 - dx * 0.022 - dy * 0.03 + (n - 0.5) * 0.2;
      const band = dy + 5.2 - dx * dx * 0.018;
      if (band > -1.3 && band < 0.7 && dx < 5 && n > 0.25) v += 0.26;
      return tone(H, U01(v), x, y, 0);
    };
  }
  function cap(b, cx, cy, s, f, g, bot) {   // 頭のまるみに沿った髪。bot(dx) まで
    const rx = 9.6 + g, ry = 9.4 + g;
    for (let x = Math.floor(cx - rx * s); x <= Math.ceil(cx + rx * s); x++) {
      const dx = (x + 0.5 - cx) / s, q = 1 - dx * dx / (rx * rx); if (q <= 0) continue;
      const y0 = Math.round(cy - ry * Math.sqrt(q) * s), y1 = Math.round(cy + bot(dx) * s);
      for (let y = y0; y < y1; y++) { const c = f(x, y); if (c) b.set(x, y, c); }
    }
  }
  const pts = (cx, cy, s, a) => a.map(p => [cx + p[0] * s, cy + p[1] * s]);

  // 頭のうしろに回る髪（体より先に描く）
  function hairBack(b, cx, cy, s, L, e) {
    const f = hairFill(L, cx, cy, s), hs = L.hs, sw = (e.sw || 0), bk = e.back;
    const covered = L.hat === 'hood';
    if (hs === 'wave' || hs === 'long') {
      const len = L.age === 'child' ? 13 : 19;
      const a = [[-8, -4], [-11, 2], [-11.5, 8], [-12.5 + sw, len - 2], [-9 + sw, len + 1], [-6 + sw, len - 1], [-3 + sw * 0.6, len + 1], [bk ? 5 : 0, len - 1], [bk ? 9 : 3, len - 3], [bk ? 11 : 6, 6], [9, 0]];
      b.poly(pts(cx, cy, s, a), f);
      if (hs === 'wave') for (let k = 0; k < 3; k++) b.ell(cx + (-11.4 + sw * k * 0.3) * s, cy + (5 + k * 5) * s, 2.2 * s, 2.6 * s, f(Math.round(cx - 11 * s), Math.round(cy + (3 + k * 5) * s)));
    }
    if (hs === 'fluffy') { for (const [x, y, r] of [[-8, 4, 6], [-9, 9, 5.5], [-5, 12, 5], [7, 5, 5], [6, 10, 4.5], [0, 12, 5]]) hb(b, cx + (x + sw * (y / 12)) * s, cy + y * s, r * s, L.hr); }
    if (hs === 'pony' && !covered) { b.poly(pts(cx, cy, s, [[-7, -6], [-12, -8], [-15 + sw, -3], [-16 + sw * 1.6, 4], [-14 + sw * 2, 10], [-12 + sw * 2, 5], [-10 + sw, 0], [-7, -2]]), f); }
    if (hs === 'twin') {
      for (const m of [-1, 1]) {
        const ox = m < 0 ? -10.5 : 9.5;
        for (const [x, y, r] of [[0, 1, 4.2], [m * 1.5, 5, 4.6], [m * 1.2 + sw, 9.5, 3.8]]) hb(b, cx + (ox + x + sw * 0.5) * s, cy + (y - 1) * s, r * s, L.hr);
      }
    }
    if (hs === 'braid' && bk) for (let k = 0; k < 6; k++) hb(b, cx + (-1 + (k % 2)) * s, cy + (6 + k * 3.1) * s, 2.7 * s, L.hr);
  }
  function hb(b, x, y, r, R) { b.ball(x, y, r, r, R, { lo: 0.1, hi: 0.85, d: 0 }); }

  function face(b, cx, cy, s, L, e) {
    const S = L.S, ch = L.age === 'child';
    // 耳
    if (!e.back) { b.ball(cx - 7.6 * s, cy + 1.6 * s, 2.4 * s, 2.9 * s, S, { lo: 0.2, hi: 0.75, d: 0 }); if (s > 1.5) b.ell(cx - 7.2 * s, cy + 1.8 * s, 1.1 * s, 1.6 * s, S[1]); }
    // 輪郭（あごを少し細く）
    const rx = 9 * s, ry = 9 * s;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const ny = (y + 0.5 - cy) / ry; if (ny * ny > 1) continue;
      const jaw = ny > 0.3 ? 1 - (ny - 0.3) * (ny - 0.3) * (ch ? 0.12 : 0.28) : 1;
      const w = rx * Math.pow(1 - Math.pow(Math.abs(ny), 2.3), 1 / 2.3) * jaw;
      for (let x = Math.round(cx - w + 0.5 * s); x < Math.round(cx + w + 0.5 * s); x++) {
        const nx = (x + 0.5 - cx) / rx;
        let i = 3;
        if (nx * 0.55 + ny * 0.7 > 0.62) i = 2; else if (nx * 0.4 + ny * 0.6 < -0.1 && nx > -0.55) i = 3;
        if (ny > 0.86) i = 2;
        if (s > 1.5 && nx * 0.5 + ny * 0.8 < 0.12 && nx < 0.5 && nx > -0.6 && ny > -0.25) i = 4;
        b.set(x, y, S[i]);
      }
    }
  }
  function features(b, cx, cy, s, L, e) {
    const S = L.S, eye = e.eye || 'open', m = e.mouth || 'smile', old = L.age === 'elder', ch = L.age === 'child';
    const lk = e.look || 0;
    const K = C('#3a1c34'), W = C('#ffffff'), I = C(L.eye || '#4a7ab0'), I2 = light(I, 0.45), BL = mixC(S[3], '#f0647a', 0.42), MO = C('#9a3448');
    const lipC = mixC(S[1], '#8a2a40', 0.35);
    if (s < 1.5) {
      // 町の中：2×4 の瞳
      const x1 = Math.round(cx + 0.5 + lk), x2 = Math.round(cx + 6.5 + lk), y = Math.round(cy - 0.5) + (ch ? 1 : 0);
      const bl = (x) => { b.set(x, y + 5, BL); b.set(x + 1, y + 5, BL); if (hf(L, 'blushy') || ch) b.set(x + 2, y + 5, BL); };
      bl(x1 - 3); if (x2 + 2 < cx + 9) b.set(x2 + 2, y + 5, BL).set(x2 + 1, y + 5, BL);
      for (const x of [x1, x2]) {
        if (eye === 'open' || eye === 'wide') {
          b.rect(x, y, 2, 4, K); b.set(x, y + 1, W); b.set(x + 1, y + 2, I); b.set(x, y + 3, I); b.set(x + 1, y + 3, I2);
          if (eye === 'wide') { b.rect(x, y - 1, 2, 1, K); b.set(x, y, W); }
          if (L.sleepy) { b.rect(x, y, 2, 1, S[2]); b.rect(x - (x === x1 ? 1 : 0), y + 1, 3, 1, K); b.set(x, y + 2, W); }
          if (old && !L.brow) b.rect(x, y, 2, 1, S[2]);
          if (hf(L, 'lash') && !L.sleepy) b.set(x === x1 ? x - 1 : x + 2, y + 1, K);
        } else if (eye === 'half') { b.rect(x, y + 1, 2, 1, S[1]); b.rect(x, y + 2, 2, 2, K); b.set(x + 1, y + 3, I); }
        else if (eye === 'happy') { b.set(x - 1, y + 2, K); b.set(x, y + 1, K); b.set(x + 1, y + 1, K); b.set(x + 2, y + 2, K); }
        else { b.set(x - 1, y + 2, K); b.set(x, y + 3, K); b.set(x + 1, y + 3, K); if (x === x1) b.set(x + 2, y + 2, K); }
        const bc = mixC(L.hr[1], S[2], 0.15);
        if (L.brow || e.brow) { const by = y - 2, t = e.brow || (L.brow ? 'firm' : ''); const inn = x === x1 ? 1 : -1; b.rect(x - 1, by, 3, L.brow === 2 ? 2 : 1, bc); if (t === 'sad') { b.set(x + inn, by, S[3]); b.set(x + inn, by - 1, bc); } }
        else if (L.worry) { b.set(x === x1 ? x + 1 : x, y - 2, bc); b.set(x === x1 ? x : x + 1, y - 1, bc); }
      }
      const mx = Math.round(cx + 4 + lk), my = y + (ch ? 6 : 7);
      if (!(L.bd === 'full' || L.bd === 'big' || L.bd === 'long' || L.bd === 'braid' || L.bd === 'round')) mouthS(b, mx, my, m, lipC, MO, W, hf(L, 'fang'));
      else if (m === 'open' || m === 'o' || m === 'eat') b.rect(mx - 1, my + 1, 3, 2, MO);
      if (hf(L, 'freck')) { b.set(x1 - 1, y + 4, S[1]); b.set(x1 + 3, y + 4, S[1]); b.set(x1 + 1, y + 5, S[2]); }
      if (hf(L, 'soot')) { b.set(x2 + 1, y + 5, C('#5a3a3c')); b.set(x2, y + 6, C('#5a3a3c')); }
      if (!old || true) b.set(mx + 1, y + 4, S[2]);
      return;
    }
    // 肖像：まぶた・虹彩・光まで描く
    const ew = 6, eh = ch ? 9 : 8, x1 = Math.round(cx + (-0.5 + lk) * s), x2 = Math.round(cx + (5.7 + lk) * s), y = Math.round(cy - 0.5 * s) + (ch ? 1 : 0);
    const bl = (x, r) => { for (let j = -2; j <= 2; j++) for (let i = -r; i <= r; i++) if (i * i / (r * r) + j * j / 5 < 1) b.tint(Math.round(x + i), Math.round(y + eh + 3 + j), C('#f0647a'), (i + j) & 1 ? 0.34 : 0.22); };
    bl(x1 - 2, 5); bl(x2 + 5, 3);
    for (const x of [x1, x2]) {
      const w = x === x1 ? ew : ew - 1;
      if (eye === 'open' || eye === 'wide' || eye === 'half') {
        const top = eye === 'wide' ? y - 1 : eye === 'half' || L.sleepy ? y + 3 : y;
        b.rect(x, top, w, y + eh - top, C('#fdf8f0'));
        b.rect(x + (x === x1 ? 1 : 0), top, w - 1, y + eh - top, I);
        b.rect(x + (x === x1 ? 1 : 0), top, w - 1, Math.max(2, Math.round(eh * 0.4)) - (top - y > 2 ? 1 : 0), dark(I, 0.62));
        b.rect(x + (x === x1 ? 2 : 1), top + 2, 2, Math.max(2, eh - 5 - (top - y)), K);
        b.rect(x + (x === x1 ? 1 : 0), y + eh - 2, w - 2, 1, I2); b.set(x + (x === x1 ? 3 : 2), y + eh - 3, I2);
        b.rect(x + (x === x1 ? 1 : 0), top + 1, 2, 2, W); b.set(x + w - 1, y + eh - 3, W);
        b.rect(x - 1, top - 1, w + 2, 1, K); b.rect(x, top - 2, w, 1, K);
        if (hf(L, 'lash') || L.f) { b.set(x === x1 ? x - 2 : x + w + 1, top, K); b.set(x === x1 ? x - 1 : x + w, top, K); b.set(x === x1 ? x - 3 : x + w + 2, top - 1, K); b.set(x === x1 ? x - 2 : x + w + 1, top - 1, K); }
        b.rect(x + 1, y + eh, w - 2, 1, S[1]);
        if (top - y > 2) b.rect(x, top - 4, w, 1, S[2]);
      } else if (eye === 'happy') { for (let i = -1; i <= w; i++) { const q = Math.round(3.4 * Math.pow((i - (w - 1) / 2) / (w / 2 + 0.6), 2)); b.rect(x + i, y + 2 + q, 1, 2, K); } }
      else { for (let i = -1; i <= w; i++) { const q = Math.round(3 * Math.pow((i - (w - 1) / 2) / (w / 2 + 0.6), 2)); b.rect(x + i, y + 6 - q, 1, 2, K); } }
      const bc = L.hr[L.hr === WHITE || L.hr === GREY ? 1 : 2], th = L.brow === 2 ? 3 : L.brow ? 2 : 1, inn = x === x1 ? 1 : -1;
      const t = e.brow || (L.worry ? 'sad' : L.brow ? 'firm' : '');
      const by = y - 6 - (eye === 'wide' ? 2 : 0);
      for (let i = -1; i <= w; i++) { const u = (i + 1) / (w + 1) - 0.5; const q = t === 'sad' ? -u * inn * 4 : t === 'firm' ? u * inn * 3.4 : Math.abs(u) * 2.4; b.rect(x + i, Math.round(by + q), 1, Math.round(th), bc); }
    }
    b.set(Math.round(cx + 5 * s), Math.round(cy + 2.9 * s), S[1]); b.set(Math.round(cx + 5 * s) + 1, Math.round(cy + 2.9 * s), S[2]); b.set(Math.round(cx + 5 * s) - 1, Math.round(cy + 2.5 * s), S[4]);
    if (old) { for (const x of [x1 - 3, x2 + 6]) { b.line(x, y + eh + 1, x + 2, y + eh + 3, S[2]); } }
    if (hf(L, 'freck')) for (const [i, j] of [[-3, 1], [-1, 3], [1, 1], [9, 3], [11, 1], [17, 2]]) b.set(x1 + i, y + eh + j, S[1]);
    if (hf(L, 'soot')) { b.ell(x2 + 2, y + eh + 5, 3, 1.4, C('#5a3a3c')); b.set(x1 - 4, y + eh + 4, C('#5a3a3c')); }
    const mx = Math.round(cx + 4.1 * s), my = Math.round(cy + (ch ? 5.6 : 5.9) * s);
    const covered = L.bd === 'full' || L.bd === 'big' || L.bd === 'long' || L.bd === 'braid' || L.bd === 'round';
    const mc = covered ? C('#7a2c40') : lipC;
    if (m === 'smile') { for (let i = -4; i <= 4; i++) b.set(mx + i, my + (Math.abs(i) > 3 ? -1 : Math.abs(i) > 1 ? 0 : 1), mc); }
    else if (m === 'open' || m === 'eat') { b.poly([[mx - 5, my - 1], [mx + 5, my - 1], [mx + 3, my + 5], [mx - 3, my + 5]], MO); b.rect(mx - 4, my - 1, 9, 1, mc); b.rect(mx - 3, my, 6, 1, W); b.ell(mx, my + 3.4, 2, 1.2, C('#f08a8a')); }
    else if (m === 'o') { b.ell(mx, my + 1, 2.4, 2.8, MO); b.ell(mx, my + 2, 1.3, 1.2, C('#e07a80')); }
    else if (m === 'frown') { for (let i = -3; i <= 3; i++) b.set(mx + i, my + (Math.abs(i) > 2 ? 2 : Math.abs(i) > 0 ? 1 : 0), mc); }
    else { b.rect(mx - 3, my, 6, 1, mc); }
    if (hf(L, 'fang') && m === 'smile') b.set(mx + 2, my + 1, W).set(mx + 2, my + 2, W);
  }
  function mouthS(b, x, y, m, c, MO, W, fang) {
    if (m === 'smile') { b.set(x - 1, y, c); b.set(x, y + 1, c); b.set(x + 1, y + 1, c); b.set(x + 2, y, c); if (fang) b.set(x + 1, y + 2, W); }
    else if (m === 'open') { b.rect(x - 1, y, 4, 1, c); b.rect(x - 1, y + 1, 4, 1, MO); b.rect(x, y + 2, 2, 1, C('#f08a8a')); }
    else if (m === 'eat') { b.rect(x, y, 3, 2, MO); }
    else if (m === 'o') { b.rect(x, y, 2, 2, MO); }
    else if (m === 'frown') { b.set(x - 1, y + 1, c); b.set(x, y, c); b.set(x + 1, y, c); b.set(x + 2, y + 1, c); }
    else { b.rect(x, y, 2, 1, c); }
  }

  function beard(b, cx, cy, s, L, e) {
    const k = L.bd; if (!k) return;
    const f = hairFill(L, cx, cy + 14 * s, s), H = L.hr;
    const mo = (w, d) => { const x = cx + 4.4 * s, y = cy + 4.6 * s; b.poly([[x - w * s, y + 1.4 * s], [x - w * 0.6 * s, y - 0.4 * s], [x, y + 0.4 * s], [x + w * 0.6 * s, y - 0.4 * s], [x + (w - 0.6) * s, y + 1.4 * s], [x + w * 0.4 * s, y + d * s], [x, y + (d - 0.8) * s], [x - w * 0.5 * s, y + d * s]], H[4]); if (s > 1.5) { for (let i = -3; i <= 3; i++) b.line(x + i * 2.4, y + 1, x + i * 3.2, y + d * s * 0.8, H[3]); b.line(x, y, x, y + d * s * 0.6, H[2]); } };
    if (k === 'must') { mo(6, 2.6); return; }
    if (k === 'goat') { b.poly(pts(cx, cy, s, [[1.5, 7], [7, 7], [6, 11], [4, 13.5], [2.4, 11]]), f); return; }
    const A = { full: [[-7, 1], [-5.4, 4], [-1, 4.4], [4, 5.6], [8.6, 4], [9.4, 1], [9.6, 5], [8, 10], [4, 12.4], [-1, 11.4], [-5, 8.6]],
      round: [[-7.4, 1], [-5.4, 4], [-1, 4.6], [4, 5.4], [8.6, 4], [9.6, 1], [11, 6], [9, 12], [4, 14.4], [-2, 13.6], [-6.6, 9.6]],
      big: [[-7.6, 0], [-5.4, 4], [-1, 4.2], [4, 5.2], [8.6, 3.6], [9.8, 0], [12, 5], [11.4, 11], [8, 15.6], [4, 18], [0, 16], [-4, 14.6], [-8, 9]],
      long: [[-7.4, 1], [-5.4, 4], [-1, 4.4], [4, 5.4], [8.6, 4], [9.6, 1], [10.4, 7], [9.4, 15], [6.4, 22], [4, 26], [1.4, 21], [-3, 15], [-6, 9]],
      braid: [[-8, 0], [-5.4, 4], [-1, 4.2], [4, 5.4], [8.8, 4], [10, 0], [11.4, 6], [9, 11.4], [6.4, 13.6], [2, 13.6], [-3, 12], [-7, 8]] }[k];
    b.poly(pts(cx, cy, s, A), f);
    if (k === 'big' || k === 'round') for (const [x, y, r] of (k === 'big' ? [[-5, 8.4, 3.2], [-1, 12.6, 3.4], [4.4, 14.4, 3.6], [9, 10, 3.2]] : [[-4, 8.6, 3], [0, 11, 3], [5, 11.6, 3], [8.6, 8, 2.6]])) b.ball(cx + x * s, cy + y * s, r * s, r * s, H, { lo: 0.42, hi: 1, d: 0 });
    if (k === 'braid') for (const m of [0.4, 7.2]) { for (let j = 0; j < 3; j++) b.ball(cx + (m + (m > 2 ? 0.4 : 0) * j) * s, cy + (13.4 + j * 3.2) * s, 2.3 * s, 2.1 * s, H, { lo: 0.15, hi: 0.95, d: 0 }); b.rect(cx + (m - 1.6) * s, cy + 21.2 * s, 3.6 * s, 1.6 * s, PAL.gold[3]); b.poly(pts(cx, cy, s, [[m - 1.6, 22.6], [m + 2, 22.6], [m + 0.4, 25.6]]), H[2]); }
    mo(k === 'big' ? 6.6 : 5.6, k === 'big' ? 3.4 : 2.8);
  }

  function hairFront(b, cx, cy, s, L, e) {
    const f = hairFill(L, cx, cy, s), hs = L.hs, bk = e.back, H = L.hr;
    const hat = L.hat;
    const brim = hat === 'sou' || hat === 'straw' || hat === 'captain' || hat === 'veil' || hat === 'miner' || hat === 'knit' || hat === 'cap' || hat === 'bandana' || hat === 'hood';
    const zig = (dx, amp, w) => amp * Math.abs(((dx / w) % 2 + 2) % 2 - 1);
    if (bk) { cap(b, cx, cy, s, f, 0.9, dx => (hs === 'bald' ? 4 : 7.4) + zig(dx, 1.6, 2.2) - Math.abs(dx) * 0.25); if (hs === 'bald' || hs === 'side') { b.ell(cx, cy - 4 * s, 8 * s, 6 * s, L.S[3]); } }
    else if (hs === 'bald') { cap(b, cx, cy, s, (x, y) => ((x + 0.5 - cx) / s < -5.4 && (y - cy) / s > -4) ? f(x, y) : 0, 0.7, () => 4); b.ell(cx - 1 * s, cy - 7 * s, 3 * s, 1.2 * s, L.S[4]); }
    else if (hs === 'side') {
      cap(b, cx, cy, s, (x, y) => ((x + 0.5 - cx) / s < -4.6 && (y - cy) / s > -5.5) ? f(x, y) : 0, 1, () => 6);
      for (const [x, y, r] of [[-8.6, -2, 2.6], [-9.6, 1.6, 3], [-8.4, 5, 2.6]]) b.ball(cx + x * s, cy + y * s, r * s, r * s, H, { lo: 0.35, hi: 1, d: 0 });
      if (!brim) b.ball(cx + 8.4 * s, cy - 2 * s, 1.8 * s, 2.4 * s, H, { lo: 0.4, hi: 1, d: 0 });
    } else {
      const long = hs === 'bob' || hs === 'wave' || hs === 'long' || hs === 'fluffy';
      const backLen = hs === 'bob' ? 8.6 : long ? 7 : hs === 'bowl' ? 3.6 : 4.4;
      const fr = { bob: dx => -2.6 + zig(dx + 1, 0.8, 1.6), bowl: dx => -2.2 + (dx > 6 ? 1.6 : 0), wave: dx => -3 - (dx > 2 ? (dx - 2) * 0.5 : 0) + (dx < 0 ? 0.8 : 0), long: dx => -2.8 + zig(dx, 1.6, 2), fluffy: dx => -3 + zig(dx, 1.8, 2.4), short: dx => -4 + zig(dx, 1.4, 1.8), swept: dx => -5.4 + (dx + 5) * 0.34, slick: dx => -5.6 + Math.abs(dx - 2) * 0.12, curly: dx => -3.6 + zig(dx, 1.4, 2.2), messy: dx => -3.6 + zig(dx + 0.6, 3, 2.1), pony: dx => -3 - (dx - 1) * 0.28 + zig(dx, 0.8, 2), braid: dx => -2.6 - Math.abs(dx - 2) * 0.24, twin: dx => -2.6 + zig(dx, 1.8, 2.3), buns: dx => -2.4 + zig(dx, 1.2, 1.7), bun: dx => -4.4 - (dx - 3) * 0.12 }[hs] || (dx => -4);
      cap(b, cx, cy, s, f, hs === 'fluffy' || hs === 'curly' ? 1.8 : 1, dx => dx < -5.6 ? backLen - (dx < -8 ? 1.4 : 0) : dx < -4 ? 1.6 : dx > 8 ? (long ? 5 : hs === 'messy' ? 1 : -0.4) : fr(dx));
      if (hs === 'messy' || hs === 'short') { const T = hs === 'messy' ? [[-9, -4, -13, -7], [-6, -8, -10, -13], [-2, -9, -3, -15], [3, -9, 5, -14], [7, -7, 11, -11], [-9.4, 2, -13, 3]] : [[-7, -7, -10, -10], [-2, -9, -4, -12], [4, -9, 6, -12]]; for (const t of T) { if (brim && t[1] < -3) continue; b.poly(pts(cx, cy, s, [[t[0] - 2, t[1] + 1.6], [t[2], t[3]], [t[0] + 2.4, t[1] + 0.8]]), f); } }
      if (hs === 'curly' || hs === 'fluffy') for (const [x, y, r] of [[-9, -3, 3.4], [-7, -7.4, 3.4], [-2, -9.8, 3.4], [3.4, -9.4, 3.2], [8, -6.4, 3], [-10, 2, 3.2], [9.6, -1.6, 2.4]]) { if (brim && y < -5) continue; hb(b, cx + x * s, cy + y * s, r * s, H); }
      if (hs === 'buns') for (const m of [-6.4, 6.6]) { hb(b, cx + m * s, cy - 9.6 * s, 4 * s, H); b.rect(cx + (m - 1.6) * s, cy - 6.6 * s, 3.4 * s, 1.3 * s, PAL.gold[3]); }
      if (hs === 'bun') { hb(b, cx - 5 * s, cy - 10 * s, 4.2 * s, H); b.line(cx - 10 * s, cy - 13 * s, cx - 0.4 * s, cy - 7.4 * s, PAL.gold[4], Math.max(1, Math.round(s * 0.7))); b.ball(cx - 10 * s, cy - 13 * s, 1.3 * s, 1.3 * s, PAL.red, { d: 0 }); }
      if (hs === 'pony') b.rect(cx - 9.6 * s, cy - 6.6 * s, 2.4 * s, 3 * s, PAL.honey[3]);
      if (hs === 'twin') for (const m of [-9, 8.4]) b.ball(cx + m * s, cy - 2.6 * s, 1.7 * s, 1.7 * s, L.c1 === PAL.honey ? PAL.red : L.c3, { d: 0 });
      if (hs === 'swept') b.poly(pts(cx, cy, s, [[-2, -9.6], [6, -11.6], [11, -7.6], [8, -5], [2, -7]]), f);
    }
  }
  function braidFront(b, cx, cy, s, L, e) {
    if (L.hs !== 'braid' || e.back) return;
    for (let k = 0; k < 5; k++) hb(b, cx + (-8 + (k % 2) * 0.8 + k * 0.5) * s, cy + (7.6 + k * 2.9) * s, 2.5 * s, L.hr);
    b.rect(cx - 7.6 * s, cy + 20.6 * s, 3.4 * s, 1.5 * s, L.c3[3]); b.poly(pts(cx, cy, s, [[-7.4, 22], [-4.2, 22], [-5.6, 25.4]]), L.hr[2]);
  }

  function hat(b, cx, cy, s, L, e) {
    const k = L.hat, H = L.hc; if (!k) return;
    const bk = e.back;
    const B = (x, y, rx, ry, R, o) => b.ball(cx + x * s, cy + y * s, rx * s, ry * s, R, Object.assign({ d: 0.3 }, o));
    const Q = (a, c) => b.poly(pts(cx, cy, s, a), c);
    const RR = (x, y, w, h, c) => b.rect(cx + x * s, cy + y * s, Math.max(1, w * s), Math.max(1, h * s), c);
    const sh = (R, lo) => (x, y) => tone(R, U01((lo || 0.55) - (x - cx) / s * 0.026 - (y - cy + 9 * s) / s * 0.03), x, y, 0.4);
    if (k === 'knit') {
      cap(b, cx, cy, s, (x, y) => { const q = Math.floor((x - cx) / s / 1.7); return tone(H, U01(0.6 - (x - cx) / s * 0.028 - ((q & 1) ? 0.12 : 0)), x, y, 0); }, 1.8, () => -5.4);
      for (let x = Math.round(cx - 10.4 * s); x < cx + 10.4 * s; x++) for (let y = Math.round(cy - 6.6 * s); y < cy - 3.6 * s; y++) { const q = Math.floor((x - cx) / (1.4 * s)); b.set(x, y, L.id === 'piko' ? PAL.cream[(q & 1) ? 3 : 4] : H[(q & 1) ? 3 : 4]); }
      B(-1.6, -12.4, 3, 3, L.id === 'piko' ? PAL.cream : H, { lo: 0.3 });
    } else if (k === 'sou') {
      cap(b, cx, cy, s, sh(H, 0.62), 2, () => -4.4);
      Q([[-15, 0], [-12, -5], [-6, -5.8], [4, -5.8], [11, -4.6], [13, -2.4], [8, -3.2], [-4, -3.4], [-10, -1.4]], sh(H, 0.8));
      Q([[-15, 0], [-10, -1.4], [-4, -3.4], [8, -3.2], [13, -2.4], [8, -2.2], [-4, -2.2], [-10, 0]], H[1]);
      RR(-1, -11.4, 1, 6, H[2]);
    } else if (k === 'captain') {
      Q([[-11, -7], [-12.4, -12], [-6, -15], [4, -14.6], [11, -12], [10, -7]], (x, y) => tone(PAL.cream, U01(0.8 - (x - cx) / s * 0.03 - (y - cy + 13 * s) / s * 0.05), x, y, 0.3));
      RR(-10.6, -8.6, 21, 3.4, H[2]); RR(-10.6, -8.6, 21, 0.9, H[3]);
      RR(-10.6, -6, 21, 0.8, PAL.gold[3]);
      Q([[1, -5.4], [11, -5.4], [13.4, -3], [9, -2.4], [2, -3.4]], PAL.navy[0]); RR(3, -4.8, 6, 0.7, PAL.navy[3]);
      B(4.6, -8, 1.9, 1.9, PAL.gold, { d: 0 });
    } else if (k === 'cap') {
      Q([[-10.6, -4], [-11, -9], [-5, -12.4], [4, -12], [10, -8], [10, -4.6]], sh(H, 0.7)); Q([[3, -5.6], [12.6, -5], [14, -3], [6, -3.4]], H[1]); B(-0.6, -12.4, 1.2, 1, H, { d: 0 });
    } else if (k === 'kerchief' || k === 'bandana') {
      cap(b, cx, cy, s, (x, y) => { const dx = Math.floor((x - cx) / s + 40), dy = Math.floor((y - cy) / s + 40); if ((dx % 5 === 1) && (dy % 4 === ((dx / 5 | 0) & 1 ? 0 : 2))) return PAL.cream[4]; return tone(H, U01(0.68 - (x - cx) / s * 0.03), x, y, 0.3); }, 1.5, dx => k === 'bandana' ? -4 - (dx - 2) * 0.05 : (bk ? 6 : dx < -5 ? 1 - (dx + 5) * 0.4 : -5 + Math.abs(dx - 2) * 0.12));
      if (k === 'kerchief') { if (!bk) Q([[-10.4, 1], [-15 + (e.sw || 0), 4], [-14 + (e.sw || 0), 7], [-9, 3.6]], H[2]); }
      else { Q([[-9.6, -4.6], [-15 + (e.sw || 0), -4], [-14 + (e.sw || 0), -1], [-9.6, -3]], H[2]); Q([[-9.6, -4], [-13 + (e.sw || 0), 0], [-11, 1], [-9, -2.6]], H[3]); }
    } else if (k === 'straw' || k === 'veil') {
      cap(b, cx, cy, s, (x, y) => tone(H, U01(0.62 - (x - cx) / s * 0.03 + (((y / Math.max(1, s | 0)) | 0) & 1 ? 0.1 : -0.04)), x, y, 0), 1.6, () => -5.4);
      RR(-9.8, -7.6, 19.6, 2.4, (k === 'veil' ? PAL.woodD : L.c3)[3]); RR(-9.8, -7.6, 19.6, 0.8, (k === 'veil' ? PAL.woodD : L.c3)[4]);
      for (let x = Math.round(cx - 15.6 * s); x <= cx + 15.6 * s; x++) { const u = (x - cx) / (15.6 * s), y0 = cy + (-5.4 + u * u * 1.8) * s, th = (2.4 - u * u * 1.2) * s; for (let y = Math.round(y0); y < y0 + th; y++) b.set(x, y, (y - y0) < th * 0.4 ? H[4] : H[((x / Math.max(1, s)) | 0) % 3 ? 3 : 2]); b.set(x, Math.round(y0 + th), H[1]); }
      if (has(L, 'flowerhat')) { const F = [[-8, -7.4, PAL.pink], [-5, -8.6, PAL.cream], [-2, -7.6, PAL.honey]]; for (const [x, y, R] of F) flower(b, cx + x * s, cy + y * s, s, R); Q([[-10, -6], [-12.6, -9], [-9, -8]], PAL.green[3]); }
      if (k === 'veil') { for (let y = Math.round(cy - 3 * s); y < cy + 10 * s; y++) for (let x = Math.round(cx - 11.6 * s); x < cx + 11.8 * s; x++) if ((x + y) % 3 === 0) b.tint(x, y, C('#fff8e0'), 0.55); }
    } else if (k === 'feather') {
      Q([[-11, -4], [-11, -9], [-4, -13.6], [5, -11], [13, -6.6], [16, -4.4], [8, -4.6]], sh(H, 0.7)); Q([[-11.6, -5.4], [15.6, -5], [8, -3.4], [-11, -2.6]], H[1]);
      Q([[-7, -8], [-13, -17], [-10, -18.4], [-4.4, -9]], PAL.red[3]); Q([[-7, -9], [-12, -17.4], [-10.6, -17.8]], PAL.red[4]);
    } else if (k === 'hood') {
      cap(b, cx, cy, s, sh(H, 0.6), 2.6, dx => bk ? 9 : dx < -5 ? 9 - (dx < -8 ? 2 : 0) : dx > 8.4 ? 4 : -5.4 + Math.abs(dx - 2) * 0.14);
      Q([[-6, -11], [-12, -14], [-10, -7]], H[2]);
      if (!bk) for (let x = -5; x <= 9; x += 0.5) { const y = -5.4 + Math.abs(x - 2) * 0.14; RR(x, y - 0.4, 0.6, 1.4, (L.com === 'fire' ? PAL.cream : H)[4]); }
      if (L.com === 'vine') leaf(b, cx - 2 * s, cy - 12 * s, s * 1.2, PAL.leafY);
    } else if (k === 'gogs') {
      RR(-10, -6.2, 20, 2, H[2]); RR(-10, -6.2, 20, 0.7, H[4]);
      if (!bk) for (const x of [0.6, 7]) { B(x, -5.6, 3, 2.8, PAL.iron, { d: 0 }); B(x, -5.6, 2, 1.9, PAL.honey, { d: 0, lo: 0.4 }); RR(x - 1.2, -6.8, 0.9, 0.9, '#ffffff'); }
    } else if (k === 'miner') {
      cap(b, cx, cy, s, sh(H, 0.66), 2, () => -5.2); RR(-11.6, -6, 24, 1.6, H[1]); RR(-11.6, -6, 24, 0.7, H[4]);
      if (!bk) { B(4, -8.6, 2.8, 2.8, PAL.iron, { d: 0 }); B(4, -8.6, 1.8, 1.8, PAL.gold, { lo: 0.6, d: 0 }); }
    } else if (k === 'band') { RR(-10, -5.8, 20, 2.4, H[3]); RR(-10, -5.8, 20, 0.8, H[4]); Q([[-9.6, -5], [-14 + (e.sw || 0), -3], [-13 + (e.sw || 0), 0], [-9.2, -3.2]], H[2]); }
    else if (k === 'leafpin') { leaf(b, cx - 7 * s, cy - 7 * s, s * 1.3, PAL.leafY); leaf(b, cx - 4.4 * s, cy - 8.6 * s, s * 1.1, PAL.green); if (L.f) flower(b, cx - 6 * s, cy - 5.4 * s, s, PAL.pink); }
    else if (k === 'sprout') { b.line(cx - 1 * s, cy - 9 * s, cx - 0.4 * s, cy - 14 * s, PAL.green[2], Math.max(1, Math.round(s * 0.7))); leaf(b, cx - 3.4 * s, cy - 15 * s, s * 1.5, PAL.leafY); b.poly(pts(cx, cy, s, [[-0.4, -13.6], [3.4, -17.6], [5.6, -15.4], [3, -13.2]]), PAL.leafY[4]); b.poly(pts(cx, cy, s, [[-0.4, -13.4], [5.6, -15.4], [3, -13.2]]), PAL.leafY[3]); }
    else if (k === 'crown') { for (let i = 0; i < 7; i++) { const x = -9 + i * 3; const y = -6.4 - Math.sqrt(Math.max(0, 1 - Math.pow((x) / 11, 2))) * 1.6; leaf(b, cx + (x + 1.4) * s, cy + (y + 0.4) * s, s * 0.8, PAL.green); flower(b, cx + x * s, cy + y * s, s, [PAL.pink, PAL.cream, PAL.honey, PAL.purple][i % 4]); } }
    else if (k === 'antenna') { RR(-9.6, -8.4, 18.6, 1.6, PAL.woodD[1]); for (const m of [-3.4, 5]) { b.line(cx + m * s, cy - 9 * s, cx + (m + (m < 0 ? -2 : 2)) * s, cy - 14.4 * s, PAL.woodD[1], Math.max(1, Math.round(s * 0.7))); B(m + (m < 0 ? -2.4 : 2.4), -15, 1.9, 1.9, PAL.honey, { d: 0, lo: 0.3 }); } }
  }
  function flower(b, x, y, s, R) {
    x = Math.round(x); y = Math.round(y);
    if (s < 1.5) { b.set(x - 1, y, R[4]).set(x + 1, y, R[3]).set(x, y - 1, R[4]).set(x, y + 1, R[3]).set(x, y, R === PAL.honey ? PAL.copper[3] : PAL.gold[4]); return; }
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; b.ball(x + Math.cos(a) * 1.35 * s, y + Math.sin(a) * 1.35 * s, 1.15 * s, 1.15 * s, R, { d: 0, lo: 0.45 }); }
    b.ball(x, y, 0.95 * s, 0.95 * s, R === PAL.honey ? PAL.copper : PAL.gold, { d: 0, lo: 0.4 });
  }
  function leaf(b, x, y, s, R) { b.poly([[x - 2.2 * s, y + 1.2 * s], [x - 0.6 * s, y - 1.6 * s], [x + 2.4 * s, y - 1.4 * s], [x + 0.8 * s, y + 1.4 * s]], R[3]); b.poly([[x - 2.2 * s, y + 1.2 * s], [x - 0.6 * s, y - 1.6 * s], [x + 2.4 * s, y - 1.4 * s]], R[4]); }

  function drawHead(b, cx, cy, s, L, e) {
    const w = b.w, h = b.h;
    const layer = (fn, k) => { const t = new Buf(w, h); fn(t); t.outline(null, k); b.blit(t, 0, 0); };
    layer(t => { face(t, cx, cy, s, L, e); }, 0.66);
    if (!e.back) { hairShadow(b, cx, cy, s, L); features(b, cx, cy, s, L, e); }
    if (L.bd && !e.back) { layer(t => beard(t, cx, cy, s, L, e), 0.6); const m = e.mouth; if (s < 1.5 && (m === 'open' || m === 'o' || m === 'eat')) b.rect(cx + 3, cy + 7, 3, 2, C('#8a3040')); if (s > 1.5 && (m === 'open' || m === 'eat')) { b.ell(cx + 4.4 * s, cy + 7.8 * s, 1.9 * s, 1.1 * s, C('#8a3040')); } }
    layer(t => hairFront(t, cx, cy, s, L, e), 0.6);
    if (!e.back && has(L, 'glasses')) {
      const G2 = PAL.gold[2], y = Math.round(cy + (s > 1.5 ? 0.6 * s : 1.5));
      for (const x of [cx + (s > 1.5 ? 1.2 : 1.2) * s, cx + 7.2 * s]) { const r = 3.1 * s; for (let a = 0; a < 40; a++) b.set(x + Math.cos(a / 40 * 6.283) * r, y + Math.sin(a / 40 * 6.283) * r, G2); if (s > 1.5) { b.set(x - r * 0.5, y - r * 0.6, C('#ffffff')); b.set(x - r * 0.5 + 1, y - r * 0.6 - 1, C('#ffffff')); } }
      b.line(cx - 7 * s, y - 0.4 * s, cx - 2 * s, y, G2);
    }
    if (L.hat) layer(t => hat(t, cx, cy, s, L, e), 0.66);
    if (has(L, 'pipe') && !e.back && e.mouth !== 'open') { const x = cx + 8 * s, y = cy + 6 * s; layer(t => { t.line(x - 3 * s, y, x + 3 * s, y + 1 * s, PAL.woodD[3], Math.max(1, Math.round(s))); t.rect(x + 2.4 * s, y - 2.6 * s, 2.8 * s, 3.8 * s, PAL.woodD[3]); t.rect(x + 2.4 * s, y - 2.6 * s, 2.8 * s, 1 * s, PAL.copper[4]); }, 0.7); }
    if (has(L, 'starpin') && !e.back) { const x = Math.round(cx - 6 * s), y = Math.round(cy - 5 * s), c = PAL.gold[4]; b.rect(x - s, y, 3 * s, Math.max(1, s | 0), c); b.rect(x, y - s, Math.max(1, s | 0), 3 * s, c); b.set(x, y, PAL.gold[5]); }
  }
  function hairShadow(b, cx, cy, s, L) {
    if (L.hs === 'bald' && !L.hat) return;
    for (let x = Math.round(cx - 6 * s); x < cx + 9 * s; x++) { const y = Math.round(cy + (-3.2) * s); for (let j = 0; j < Math.max(1, Math.round(1.6 * s)); j++) { const c = b.get(x, y + j); if (c === L.S[3] || c === L.S[4]) b.set(x, y + j, L.S[2]); } }
  }

  // ---------------- 体 ----------------
  function dims(L) {
    const a = L.age, w = L.w, f = L.f;
    if (a === 'child') return { leg: 6, tor: 9, sw: 5, hw: 5.4, ax: 0.72, hcy: 6.4, hdx: 0.5, arm: 8.4, th: 3.4, bw: 4 };
    if (a === 'elder') return { leg: 7, tor: 12, sw: 5.6 + w * 0.6, hw: 6.2 + w * 0.6 + (L.belly ? 1.6 : 0), ax: 0.62, hcy: 5.4, hdx: 2.4, arm: 10.4, th: 4, bw: 5, stoop: 2 };
    return { leg: 9, tor: 14, sw: (f ? 5 : 6) + w * 0.7, hw: (f ? 6 : 5.8) + w * 0.5 + (L.belly ? 1.6 : 0), ax: 1, hcy: 6.6, hdx: 0.8, arm: 11.4, th: f ? 3.6 : 4 + (w > 1 ? 0.8 : 0), bw: 5 };
  }
  function elbow(sx, sy, hx, hy, l, dir) {
    const dx = hx - sx, dy = hy - sy, d = Math.min(l - 0.2, Math.hypot(dx, dy)) || 0.1, u = Math.sqrt(Math.max(0, l * l / 4 - d * d / 4));
    return [(sx + hx) / 2 - dy / (d || 1) * u * dir, (sy + hy) / 2 + dx / (d || 1) * u * dir];
  }
  const TOP = {};   // 服の塗り方：(u:左右 -1〜1, v:上下 0〜1, x, y, L) → [段, 明るさの足し引き]
  TOP.tunic = (u, v, L) => v > 0.62 && v < 0.76 ? [L.c2, 0] : v > 0.93 ? [L.c3, 0] : [L.c1, 0];
  TOP.stripe = (u, v, L, y) => [(((y + 100) >> 1) & 1) ? L.c2 : L.c1, 0];
  TOP.sweater = (u, v, L, y, x) => v < 0.14 ? [L.c2, 0] : v > 0.86 ? [L.c1, ((x & 1) ? -0.12 : 0.05)] : v > 0.36 && v < 0.5 ? [((x + y) & 3) < 2 ? L.c2 : L.c1, 0] : [L.c1, ((x + (y >> 1)) & 3) === 0 ? -0.08 : 0];
  TOP.coat = (u, v, L, y) => (u > 0.1 && u < 0.62) ? (v < 0.3 ? [L.c2, 0] : (Math.abs(u - 0.36) < 0.12 ? [L.c1, -0.3] : [L.c1, 0.05])) : [L.c1, 0];
  TOP.apron = (u, v, L) => (u > -0.35 && v > 0.22) ? [L.c2, 0.08] : [L.c1, 0];
  TOP.tank = (u, v, L) => v < 0.12 && Math.abs(u) < 0.5 ? [L.S, 0.1] : v > 0.7 ? [L.c2, 0] : [L.c1, 0];
  TOP.robe = (u, v, L) => v > 0.94 ? [L.c3, 0] : (u > 0.2 && u < 0.42 ? [L.c3, -0.1] : [L.c1, 0]);
  TOP.poncho = (u, v, L, y, x) => v > 0.86 ? [L.c2, 0] : v > 0.56 && v < 0.72 ? [((x + y) & 3) < 2 ? L.c2 : L.c3, 0] : [L.c1, 0];
  TOP.dress = (u, v, L, y, x) => has(L, 'stripeskirt') && v > 0.46 && ((x + 60) % 6 < 3) ? [L.c2, 0] : v > 0.36 && v < 0.46 ? [L.c3, 0] : v > 0.94 ? [L.c2, 0] : [L.c1, 0];
  TOP.vest = (u, v, L) => (u > 0.02 && u < 0.6 && v < 0.8) ? [L.c1, 0] : v > 0.8 ? [L.c3, 0] : [L.c2, 0];
  TOP.overall = (u, v, L) => v < 0.26 ? (Math.abs(u - 0.1) > 0.42 && Math.abs(u - 0.1) < 0.68 ? [L.c2, 0] : [L.c1, 0]) : [L.c2, u < -0.7 ? -0.1 : 0.04];

  function sleeve(L) {
    const t = L.top;
    if (t === 'apron' || t === 'tunic' || t === 'robe' || t === 'coat' || t === 'sweater' || t === 'poncho' || t === 'dress') return L.c1;
    if (t === 'tank') return L.S;
    if (t === 'stripe') return L.c1;
    return L.c1;
  }

  // ポーズ：feet n=手前の足 f=奥の足 [前後, 上げ]、手 nh/fh（肩から）、dy 体の上下、ln 前かがみ
  function drawPerson(L, p) {
    const b = new Buf(PW, PH), d = dims(L);
    if (p.lie) { lying(b, L, p); return b; }
    const layer = (fn, k) => { const t = new Buf(PW, PH); fn(t); t.outline(null, k === undefined ? 0.66 : k); b.blit(t, 0, 0); };
    const bk = p.back, ax = d.ax, dy = p.dy || 0, ln = (p.ln || 0) * ax + (d.stoop && !p.sit ? 0.6 : 0);
    const sitH = p.sit ? (L.age === 'child' ? 1 : L.age === 'elder' ? 0 : -1) : 0;
    const hipY = FY - d.leg + dy + (p.sit ? -sitH - (L.age === 'child' ? 3 : 0) + 1 : 0);
    const shY = hipY - d.tor;
    const cx = OX + (p.sit ? -3 : 0), scx = cx + ln * 1.4 + (d.stoop || 0) * 0.5;
    const skirt = L.top === 'dress' ? (L.age === 'child' ? 3 : 5) : L.top === 'robe' ? d.leg - 2 : L.top === 'coat' ? 3 : L.top === 'poncho' ? 1 : L.top === 'stripe' || L.top === 'tank' || L.top === 'sweater' || L.top === 'vest' ? 0 : 2;
    const hx = scx + d.hdx + (p.hx || 0) + ln * 0.8, hy = shY - d.hcy + (p.hy || 0) + (d.stoop || 0) * 0.6;
    const e = { eye: p.eye, mouth: p.mouth, brow: p.brow, back: bk, look: p.look, sw: p.sw || 0 };
    const nS = [scx - (bk ? d.sw - 1 : 3.4 + L.w * 0.4), shY + 3], fS = [scx + (bk ? d.sw - 1 : 4 + L.w * 0.3), shY + 3];
    const armK = d.arm / 11.4;
    const NH = p.nh || [-2, 11], FH = p.fh || [2, 11];
    const nH = [nS[0] + NH[0] * armK, nS[1] + NH[1] * armK], fH = [fS[0] + FH[0] * armK, fS[1] + FH[1] * armK];
    const SL = sleeve(L), bare = L.top === 'tank' || (L.short && L.top !== 'stripe');
    const glove = has(L, 'gloves') ? PAL.woodD : null;
    const arm = (t, s, h, dir, drk) => {
      const el = elbow(s[0], s[1], h[0], h[1], d.arm, dir), th = d.th;
      const R1 = drk ? SL.map(c => dark(c, 0.22)) : SL;
      t.limb(s[0], s[1], el[0], el[1], th + 0.6, R1);
      const S2 = drk ? L.S.map(c => dark(c, 0.14)) : L.S;
      if (bare || L.top === 'apron') t.limb(el[0], el[1], h[0], h[1], th - 0.4, S2); else { t.limb(el[0], el[1], h[0] * 0.75 + el[0] * 0.25, h[1] * 0.75 + el[1] * 0.25, th, R1); }
      if (L.top === 'stripe') for (let y = 0; y < PH; y++) if (((y + 100) >> 1) & 1) for (let x = 0; x < PW; x++) { const i = L.c1.indexOf(t.get(x, y)); if (i >= 0) t.set(x, y, L.c2[i]); }
      t.ball(h[0], h[1], L.age === 'child' ? 1.8 : 2.3, L.age === 'child' ? 1.8 : 2.3, glove || S2, { d: 0, lo: 0.35, hi: 0.95 });
    };
    // --- 背中のもの
    if (!bk) {
      if (has(L, 'cape')) layer(t => t.poly([[scx - 5, shY + 1], [scx + 2, shY + 1], [cx - 4 - (p.sw || 0), hipY + 3], [cx - 11 - (p.sw || 0) * 2, hipY + 1]], (x, y) => tone(L.hc, U01(0.35 - (x - cx) * 0.02), x, y, 0.4)));
      if (has(L, 'leafcape')) layer(t => { for (let k = 0; k < 4; k++) leaf(t, scx - 6 - (k & 1) * 2 - (p.sw || 0) * k * 0.3, shY + 4 + k * 3.4, 1.7, k & 1 ? PAL.green : PAL.leafY); });
      if (has(L, 'wings')) { const f = p.flap ? 1 : 0; layer(t => { t.ball(scx - 9, shY + 1 - f * 2, 5, 3.4 + f, PAL.cream, { lo: 0.6, d: 0 }); t.ball(scx - 9, shY + 6 - f, 3.8, 2.6, PAL.cream, { lo: 0.5, d: 0 }); }, 0.4); }
      if (has(L, 'net')) layer(t => { t.ball(scx - 7, shY + 6, 4.4, 6, PAL.teal, { d: 0.9 }); });
    }
    layer(t => hairBack(t, hx, hy, 1, L, e), 0.6);
    // --- 奥の腕（体の前に出るときは後で描く）
    if (!bk) layer(t => arm(t, fS, fH, p.fe || -1, true));
    if (p.tool && p.tool.on === 'f' && !bk) layer(t => tool(t, p.tool, fH, L), 0.75);
    // --- 足
    const hipN = [cx - 2.4, hipY - 1], hipF = [cx + 2.6, hipY - 1];
    const LG = L.short ? L.S : L.leg, BT = L.boot;
    const leg = (t, hp, ft, drk) => {
      const fx = hp[0] + (ft[0] || 0) * ax, fy = FY - 1 - (ft[1] || 0) * ax;
      const R1 = drk ? LG.map(c => dark(c, 0.22)) : LG, B1 = drk ? BT.map(c => dark(c, 0.2)) : BT;
      const knee = [(hp[0] + fx) / 2 + (ft[1] ? 1.4 : 0.4), (hp[1] + fy) / 2];
      t.limb(hp[0], hp[1], knee[0], knee[1], d.bw - 0.6, L.short ? (drk ? L.leg.map(c => dark(c, 0.22)) : L.leg) : R1); t.limb(knee[0], knee[1], fx, fy - 2, d.bw - 1, R1);
      const rot = ft[2] || 0;
      t.rect(Math.round(fx - 2.4), Math.round(fy - 3), d.bw, 4, B1[3]); t.rect(Math.round(fx - 2.4), Math.round(fy - 3), d.bw, 1, B1[4]);
      t.rect(Math.round(fx - 2.4) + (bk ? 0 : 1), Math.round(fy - 1 - rot), d.bw + (bk ? 0 : 1), 2, B1[3]); t.rect(Math.round(fx - 2.4) + (bk ? 0 : 0), Math.round(fy), d.bw + 1, 1, B1[1]);
    };
    const sitLeg = (t, hp, o, drk) => {
      const R1 = drk ? LG.map(c => dark(c, 0.22)) : LG, B1 = drk ? BT.map(c => dark(c, 0.2)) : BT;
      const kn = [hp[0] + (L.age === 'child' ? 6 : 8), hp[1] + 0.6], fx = kn[0] + 0.6 + (o || 0) * 2, fy = Math.min(FY - 1, kn[1] + (L.age === 'child' ? 6 : 9));
      t.limb(hp[0], hp[1], kn[0], kn[1], d.bw, L.short ? (drk ? L.leg.map(c => dark(c, 0.2)) : L.leg) : R1); t.limb(kn[0], kn[1], fx, fy - 2, d.bw - 1, R1);
      t.rect(Math.round(fx - 2), Math.round(fy - 3), d.bw, 4, B1[3]); t.rect(Math.round(fx - 1), Math.round(fy - 1), d.bw + 1, 2, B1[3]); t.rect(Math.round(fx - 2), Math.round(fy), d.bw + 1, 1, B1[1]);
    };
    if (p.sit) { layer(t => sitLeg(t, hipF, p.kick ? -p.kick : 0, true)); layer(t => sitLeg(t, hipN, p.kick || 0, false)); }
    else { layer(t => leg(t, hipF, p.f || [0, 0], true)); layer(t => leg(t, hipN, p.n || [0, 0], false)); }
    // --- 胴と服
    layer(t => {
      const T = TOP[L.top] || TOP.tunic, y1 = hipY + (p.sit ? Math.min(3, skirt) : skirt);
      for (let y = Math.round(shY); y < y1; y++) {
        const v = (y - shY) / (y1 - shY), vv = (y - shY) / d.tor;
        const cxx = scx + (cx - scx) * Math.min(1, vv);
        let hw = vv < 0.18 ? d.sw - (0.18 - vv) * 9 : d.sw + (d.hw - d.sw) * Math.min(1, vv);
        if (L.f && L.top === 'dress' && L.age !== 'child') hw -= Math.max(0, 1 - Math.abs(vv - 0.5) * 3.4) * 1.1;
        if (vv > 1) hw = d.hw + (vv - 1) * d.tor * (L.top === 'dress' ? 0.5 : L.top === 'robe' ? 0.22 : 0.3);
        if (L.top === 'poncho') hw = Math.min(d.hw + 3.4, d.sw - 1 + vv * 6.5);
        if (L.belly && vv > 0.3) hw += Math.sin(Math.min(1, (vv - 0.3) / 0.8) * 3.14) * 1.2;
        const xa = Math.round(cxx - hw), xb = Math.round(cxx + hw + (L.belly && !bk ? Math.sin(Math.min(1, vv) * 3.1) * 1 : 0));
        for (let x = xa; x < xb; x++) {
          const u = (x + 0.5 - cxx) / hw, uu = bk ? 0 : u;
          const q = T(bk ? -1 : uu, v, L, y, x);
          let vv2 = 0.62 - u * 0.26 - Math.max(0, u - 0.4) * 0.5 - v * 0.1 + q[1];
          if ((L.top === 'dress' || L.top === 'robe') && v > 0.5 && (Math.round((x - cxx) * 1.0 + v * 2) % 4 === 0)) vv2 -= 0.16;
          t.set(x, y, tone(q[0], U01(vv2), x, y, 0));
        }
      }
      if (!bk) {
        const top = Math.round(shY), X1 = Math.round(scx + 1.6);
        if (has(L, 'apron')) { t.fn(cx - 2, shY + d.tor * 0.55, 8, y1 - (shY + d.tor * 0.55) - 1, (x, y, i, j) => (i === 0 && j > 6) ? 0 : L.c2[i > 5 ? 2 : 3 + ((i + j) % 5 === 0 ? 0 : 0)]); t.rect(cx - 5, shY + d.tor * 0.5, 11, 1, L.c2[2]); }
        if (L.top === 'overall') { t.set(X1 - 3, top + 4, PAL.gold[4]).set(X1 + 2, top + 4, PAL.gold[4]); t.rect(cx - 1, shY + d.tor * 0.5, 5, 3, L.c2[2]); }
        if (L.top === 'coat') { for (let k = 0; k < 3; k++) t.set(X1 + 2, top + 4 + k * 3, PAL.gold[4]); }
        if (L.top === 'apron') { t.rect(scx - 1, top, 1, 4, L.c2[2]); t.rect(scx + 5, top, 1, 4, L.c2[2]); t.rect(cx, shY + d.tor * 0.62, 5, 3, L.c2[1]); t.set(cx + 1, Math.round(shY + d.tor * 0.62) - 1, PAL.iron[4]).set(cx + 3, Math.round(shY + d.tor * 0.62) - 1, PAL.iron[4]); }
        if (has(L, 'belt')) { t.rect(cx - d.hw + 1, hipY - 3, d.hw * 2 - 2, 2, PAL.woodD[1]); t.rect(cx + 1, hipY - 3, 3, 2, PAL.gold[4]); }
        if (has(L, 'flowerpocket')) { flower(t, cx + 2, shY + d.tor * 0.5 - 1, 1, PAL.pink); t.set(cx, Math.round(shY + d.tor * 0.5), PAL.green[3]); }
        if (has(L, 'beads')) for (let k = 0; k < 5; k++) t.set(scx - 1 + k * 1.6, top + 3 + Math.round(Math.sin(k / 4 * 3.14) * 3), PAL.gold[k & 1 ? 4 : 3]);
        if (has(L, 'shell')) { for (let k = 0; k < 5; k++) t.set(scx - 1 + k * 1.5, top + 1 + Math.round(Math.sin(k / 4 * 3.14) * 2), PAL.cream[4]); }
      }
      if (has(L, 'coil')) { for (let k = 0; k <= 12; k++) { const x = scx - d.sw + 1 + k * (d.sw * 2 - 1) / 12, y = shY + 1 + k * (d.tor - 3) / 12; t.rect(x, y, 2, 3, PAL.rope[(k & 1) ? 2 : 3]); } }
      if (has(L, 'bag')) { t.line(scx + 4, shY + 1, cx - 5, hipY - 2, PAL.woodD[3]); t.rect(cx - 8, hipY - 4, 6, 5, PAL.woodD[3]); t.rect(cx - 8, hipY - 4, 6, 2, PAL.woodD[4]); }
      if (has(L, 'scope')) { t.line(cx - 6, hipY - 1, cx - 2, hipY - 4, PAL.gold[3], 2); t.set(cx - 7, hipY, PAL.gold[5]); }
    });
    if (has(L, 'shawl')) layer(t => { t.poly([[scx - d.sw - 1.4, shY + 5], [scx - d.sw + 1, shY - 0.4], [scx + d.sw - 1, shY - 0.4], [scx + d.sw + 1, shY + 4], [scx + 2, shY + 8], [scx - 3, shY + 6]], (x, y) => tone(L.c3, U01(0.66 - (x - scx) * 0.04 - ((x + y) % 4 === 0 ? 0.14 : 0)), x, y, 0)); });
    if (has(L, 'scarfR') || L.scarf) { const R1 = L.scarf || L.c3; layer(t => { t.rect(scx - 4, shY - 1, 10, 3, R1[3]); t.rect(scx - 4, shY - 1, 10, 1, R1[4]); t.poly([[scx - 4, shY], [scx - 10 - (p.sw || 0) * 1.4, shY + 1 + (p.sw || 0) * 0.4], [scx - 10 - (p.sw || 0) * 1.4, shY + 4 + (p.sw || 0) * 0.4], [scx - 3, shY + 3]], R1[2]); }); }
    if (has(L, 'book') && !bk && !p.tool && !p.sit) layer(t => { t.rect(cx + 4, hipY - 7, 6, 7, PAL.red[2]); t.rect(cx + 9, hipY - 6, 1, 5, PAL.cream[4]); t.rect(cx + 6, hipY - 5, 2, 2, PAL.gold[4]); });
    if (bk && has(L, 'cape')) layer(t => t.poly([[scx - d.sw, shY + 1], [scx + d.sw, shY + 1], [cx + 8, hipY + 3], [cx - 8, hipY + 3]], (x, y) => tone(L.hc, U01(0.6 - (x - cx) * 0.03), x, y, 0.4)));
    // --- 頭
    drawHead(b, hx, hy, 1, L, e);
    layer(t => braidFront(t, hx, hy, 1, L, e), 0.6);
    // --- 手前の腕と持ち物
    if (p.fFront && !bk) layer(t => arm(t, fS, fH, p.fe || -1, false));
    const drawTool = () => { if (p.tool && p.tool.on !== 'f') layer(t => tool(t, p.tool, nH, L, fH), 0.75); };
    if (p.tool && p.tool.under) drawTool();
    layer(t => arm(t, nS, nH, p.ne || -1, false));
    if (bk) layer(t => arm(t, fS, fH, p.fe || 1, false));
    if (!(p.tool && p.tool.under)) drawTool();
    if (L.cane && !p.tool && !bk && !p.sit && !p.nocane) layer(t => { const x = fH[0] + 2; t.line(x, Math.min(fH[1], FY - 10), x + 1 + (p.cane || 0), FY - 1, PAL.woodD[3], 2); t.line(x - 2, Math.min(fH[1], FY - 10) - 1, x + 1, Math.min(fH[1], FY - 10) - 1, PAL.woodD[4], 2); t.ball(fH[0], fH[1], 2, 2, L.S, { d: 0, lo: 0.4 }); });
    if (p.seat) layer(t => stool(t, cx - 1, hipY + 2, L), 0.7);
    if (p.lamp) layer(t => lantern(t, fH[0] + 1, fH[1] + 1), 0.8);
    return b.outline(PLUM);
  }
  function stool(t, x, y, L) { const h = FY - y; t.rect(x - 7, y, 13, 3, PAL.wood[4]); t.rect(x - 7, y + 2, 13, 1, PAL.wood[2]); t.rect(x - 6, y + 3, 2, h - 3, PAL.wood[2]); t.rect(x + 3, y + 3, 2, h - 3, PAL.wood[1]); }
  function lantern(t, x, y) { t.line(x, y, x, y + 2, PAL.iron[2]); t.rect(x - 2, y + 2, 5, 1, PAL.iron[1]); t.rect(x - 2, y + 3, 5, 5, PAL.gold[4]); t.rect(x - 1, y + 4, 2, 3, PAL.gold[5]); t.rect(x - 2, y + 8, 5, 1, PAL.iron[1]); }

  // 外で眠るとき：毛布にくるまる
  function lying(b, L, p) {
    const layer = (fn, k) => { const t = new Buf(PW, PH); fn(t); t.outline(null, k === undefined ? 0.66 : k); b.blit(t, 0, 0); };
    const len = L.age === 'child' ? 18 : 25, br = p.dy || 0;
    layer(t => { t.rect(3, FY - 4, 14, 4, PAL.cream[3]); t.rect(3, FY - 4, 14, 1, PAL.cream[4]); });
    drawHead(b, 13, FY - 9, 1, Object.assign({}, L, { hat: null, bd: L.bd && L.bd !== 'long' && L.bd !== 'braid' ? L.bd : null }), { eye: 'shut', mouth: 'flat' });
    layer(t => { t.poly([[17, FY], [16, FY - 6], [21, FY - 11 - br], [21 + len * 0.6, FY - 10 - br * 0.5], [21 + len, FY - 6], [22 + len, FY]], (x, y) => { const st = Math.floor((x - 16) / 5) & 1; return tone(st ? L.c1 : L.c2, U01(0.72 - (y - FY + 11) * 0.05), x, y, 0.3); }); t.rect(16, FY - 7, 3, 7, PAL.cream[4]); });
    b.outline(PLUM);
  }

  // ---------------- 道具（手の位置 h から） ----------------
  function tool(t, T, h, L, h2_) {
    const [x, y] = h, a = (T.a || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const at = (r, q) => [x + ca * r - sa * (q || 0), y + sa * r + ca * (q || 0)];
    const W = PAL.wood, I = PAL.iron;
    const stick = (r0, r1, th, R) => { const p = at(r0), q = at(r1); t.limb(p[0], p[1], q[0], q[1], th || 2, R || W); };
    const quad = (r0, q0, r1, q1, c) => t.poly([at(r0, q0), at(r1, q0), at(r1, q1), at(r0, q1)], c);
    switch (T.k) {
      case 'hammer': stick(-2, 8, 2.2); quad(7, -4.4, 11.4, 4.4, I[3]); quad(7, -4.4, 8.4, 4.4, I[4]); quad(10.2, -4.4, 11.4, 4.4, I[1]); break;
      case 'pick': stick(-3, 11, 2.2); { const c = at(10.6), p = at(8, -7), q = at(8, 7); t.limb(c[0], c[1], p[0], p[1], 2.4, I); t.limb(c[0], c[1], q[0], q[1], 2.4, I); } break;
      case 'rod': { const p = at(-4), q = at(20); t.limb(p[0], p[1], q[0], q[1], 1.6, W); const lx = Math.min(PW - 2, q[0]); t.line(q[0], q[1], lx + (T.sw || 0), FY + 3, C('#f4f0e4')); break; }
      case 'sickle': stick(-1, 5, 2); { for (let k = 0; k <= 10; k++) { const an = k / 10 * 3.0 - 1.4, p = at(8 + Math.cos(an) * 4.4, Math.sin(an) * 4.4); t.rect(p[0], p[1], 2, 2, I[k > 5 ? 4 : 3]); } } break;
      case 'poker': stick(-2, 14, 1.8, I); { const p = at(14); t.ball(p[0], p[1], 1.6, 1.6, PAL.copper, { d: 0, lo: 0.4 }); } break;
      case 'pipe': stick(-3, 15, 1.8, I); { const p = at(17.6), r = 2.4 + (T.r || 0); t.ball(p[0], p[1], r + 0.6, r, PAL.honey, { d: 0, lo: 0.35 }); t.set(p[0] - 1, p[1] - 1, C('#fffbe0')); } break;
      case 'ladle': stick(-3, 13, 2); { const p = at(13.4); t.ball(p[0], p[1], 2.4, 2, I, { d: 0 }); } break;
      case 'paddle': stick(-3, 12, 2); quad(10, -2, 17, 2, W[4]); break;
      case 'smoker': t.ball(x + 4, y - 1, 3.4, 4, I, { d: 0 }); t.poly([[x + 6, y - 5], [x + 10, y - 7], [x + 8, y - 2]], I[2]); t.rect(x - 1, y - 1, 3, 4, PAL.woodD[3]); break;
      case 'mug': t.rect(x - 1, y - 5, 6, 6, W[4]); t.rect(x - 1, y - 3, 6, 1, W[2]); t.rect(x + 5, y - 4, 1, 4, W[2]); t.rect(x - 1, y - 6, 6, 2, PAL.cream[4]); break;
      case 'bun': t.ball(x + 1.6, y - 2, 3.4, 2.6, PAL.honey, { d: 0, lo: 0.2, hi: 0.9 }); if (T.r) t.ball(x + 4.6, y - 3.4, 1.8, 1.8, [0, 0, 0, 0, 0, 0], { d: 0 }); break;
      case 'skewer': stick(-1, 8, 1.2); { const p = at(6); t.ball(p[0], p[1], 4, 2, PAL.copper, { d: 0, lo: 0.2 }); } break;
      case 'needle': t.line(x, y, x + 4, y - 2, I[5]); break;
      case 'shuttle': t.poly([[x - 3, y - 1], [x + 1, y - 3], [x + 6, y - 1], [x + 1, y + 1]], W[4]); t.rect(x, y - 2, 2, 2, PAL.pink[3]); break;
      case 'thread': { const q = h2_ || [x + 6, y]; t.line(x, y - 1, q[0], q[1] - 1, PAL.green[4]); t.line(x, y, (x + q[0]) / 2, (y + q[1]) / 2 + 3, PAL.green[3]); break; }
      case 'netw': { const q = h2_ || [x + 8, y]; for (let k = 0; k <= 6; k++) for (let j = 0; j < 9; j++) { const X0 = x + (q[0] - x + 5) * k / 6; if ((k + j) % 2 === 0) t.set(X0, y + j, PAL.rope[3]); else if (j % 3 === 0) t.set(X0, y + j, PAL.rope[2]); } break; }
      case 'dough': t.ball(x + 4, y + 1.6, 5 - (T.r || 0), 2.4 + (T.r || 0), PAL.cream, { d: 0, lo: 0.3 }); break;
      case 'bucket': t.poly([[x - 3, y + 2], [x + 5, y + 2], [x + 4, y + 9], [x - 2, y + 9]], W[3]); t.rect(x - 3, y + 2, 8, 1, W[5]); t.rect(x - 2, y + 5, 7, 1, I[2]); t.line(x - 3, y + 2, x + 1, y - 1, I[3]); t.line(x + 1, y - 1, x + 5, y + 2, I[3]); break;
      case 'shellp': t.ball(x + 2, y - 2, 2.6, 2.4, PAL.pink, { d: 0, lo: 0.4 }); t.set(x + 2, y - 3, PAL.cream[4]); break;
      case 'coin': t.ball(x + 2, y - 3, 1.9, 1.9, PAL.gold, { d: 0, lo: 0.4 }); break;
      case 'parcel': t.rect(x - 1, y - 6, 8, 7, W[4]); t.rect(x + 2, y - 6, 2, 7, PAL.red[3]); t.rect(x - 1, y - 6, 8, 1, W[5]); break;
      case 'vineb': for (let k = 0; k < 5; k++) t.line(x - 1 + k, y - 3, x + k * 1.6 - 1 + (T.sw || 0), y + 9 - (k % 2) * 2, PAL.green[k % 2 ? 3 : 4]); break;
      case 'book': t.rect(x - 1, y - 4, 9, 6, PAL.cream[4]); t.rect(x + 3, y - 4, 1, 6, PAL.cream[2]); t.rect(x - 1, y + 2, 9, 1, PAL.red[2]); break;
      case 'flowers': for (const [i, j, R] of [[0, -6, PAL.pink], [3, -8, PAL.honey], [5, -5, PAL.purple]]) { t.line(x + 1, y, x + i, y + j, PAL.green[3]); flower(t, x + i, y + j, 1, R); } break;
    }
  }

  // ---------------- ポーズ集 ----------------
  const o = (...a) => Object.assign({}, ...a);
  const ST = {};
  const WK = [[5, 0, -5, 1, 0], [3, 0, -3, 2, 1], [0, 0, 1, 3, -1], [-5, 1, 5, 0, 0], [-3, 2, 3, 0, 1], [1, 3, 0, 0, -1]];
  const walk = (ex, k) => WK.map((w, i) => o({ n: [w[0], w[1]], f: [w[2], w[3]], dy: w[4], ln: 0.8, nh: [-w[0] * 0.9 - 1, 10.4], fh: [-w[2] * 0.9 + 1, 10.4], sw: [0, 1, 1, 0, 1, 1][i], cane: [2, 1, 0, -1, 0, 1][i] }, ex || {}));
  const A = {
    idle: { fps: 1.6, f: [{}, { dy: 0, hy: 0.6, nh: [-2.4, 10.8], fh: [2.2, 10.8] }] },
    walk: { fps: 9, f: walk() },
    run: { fps: 11, f: walk({ ln: 1.6 }).map((p, i) => o(p, { nh: [p.nh[0] * 1.3, 7], fh: [p.fh[0] * 1.3, 7], dy: p.dy * 1.5 - 0.5, mouth: 'open' })) },
    stairUp: { fps: 7, f: walk({ ln: 1.8 }).map(p => o(p, { n: [p.n[0] * 0.8, p.n[1] + (p.n[0] > 2 ? 2 : 0)], f: [p.f[0] * 0.8, p.f[1] + (p.f[0] > 2 ? 2 : 0)] })) },
    stairDown: { fps: 8, f: walk({ ln: -0.4 }) },
    carry: { fps: 8, f: walk({ ln: 0.4, nh: [5, 5], fh: [6, 5], fFront: 1, nocane: 1, cane: 0 }) },
    climb: { fps: 5, f: [{ back: 1, nh: [-1, -9], fh: [1, -3], n: [-1, 1], f: [1, 5] }, { back: 1, dy: -1, nh: [-1, -6], fh: [1, -6], n: [-1, 3], f: [1, 3] }, { back: 1, nh: [-1, -3], fh: [1, -9], n: [-1, 5], f: [1, 1] }, { back: 1, dy: -1, nh: [-1, -6], fh: [1, -6], n: [-1, 3], f: [1, 3] }] },
    ladder: { fps: 5, f: [{ back: 1, nh: [1, -8], fh: [-1, -4], n: [0, 0], f: [0, 4], dy: 0 }, { back: 1, nh: [1, -6], fh: [-1, -6], n: [0, 2], f: [0, 2], dy: -1 }, { back: 1, nh: [1, -4], fh: [-1, -8], n: [0, 4], f: [0, 0], dy: 0 }, { back: 1, nh: [1, -6], fh: [-1, -6], n: [0, 2], f: [0, 2], dy: -1 }] },
    lift: { fps: 1.4, f: [{ fh: [3, -6], hy: 0, look: 1, nocane: 1 }, { fh: [3, -6], hy: 0.5, look: 1, dy: 0, nocane: 1 }] },
    fall: { fps: 6, f: [{ nh: [-7, -6], fh: [7, -6], n: [-3, 3], f: [3, 5], mouth: 'o', eye: 'wide', nocane: 1 }, { nh: [-8, -4], fh: [8, -4], n: [-2, 5], f: [3, 3], mouth: 'o', eye: 'wide', nocane: 1 }] },
    sit: { fps: 0.9, f: [{ sit: 1, nh: [5, 8], fh: [5, 8] }, { sit: 1, nh: [5, 8.4], fh: [5, 8.4], hy: 0.6 }, { sit: 1, nh: [5, 8], fh: [5, 8], look: 1 }, { sit: 1, nh: [5, 8.4], fh: [5, 8.4], hy: 0.6, eye: 'shut' }] },
    sitStool: { fps: 0.9, f: [{ sit: 1, seat: 1, nh: [5, 8], fh: [5, 8] }, { sit: 1, seat: 1, nh: [5, 8.4], fh: [5, 8.4], hy: 0.6 }, { sit: 1, seat: 1, nh: [5, 8], fh: [5, 8], look: 1 }] },
    lie: { fps: 0.8, f: [{ lie: 1 }, { lie: 1, dy: 1 }] },
    talk: { fps: 3, f: [{ fh: [7, 2], mouth: 'open', fFront: 1 }, { fh: [7.6, 0], mouth: 'smile', hy: 0.6, fFront: 1 }, { fh: [6, 4], nh: [4, 6], mouth: 'open', fFront: 1 }, { fh: [4, 9], mouth: 'smile' }] },
    listen: { fps: 1.8, f: [{ look: 1 }, { hy: 1, eye: 'happy' }, { look: 1 }, { hy: 0.4 }] },
    joy: { fps: 7, f: [{ dy: 1, nh: [-5, 4], fh: [5, 4], eye: 'happy', mouth: 'open', nocane: 1 }, { dy: -4, nh: [-9, -6], fh: [8, -7], n: [-1, 4], f: [1, 4], eye: 'happy', mouth: 'open', nocane: 1 }, { dy: -7, nh: [-9, -7], fh: [8, -8], n: [-2, 8], f: [2, 6], eye: 'happy', mouth: 'open', sw: 1, nocane: 1 }, { dy: -4, nh: [-9, -6], fh: [8, -7], n: [-1, 4], f: [1, 4], eye: 'happy', mouth: 'open', nocane: 1 }] },
    joyOld: { fps: 4, f: [{ nh: [-5, -4], fh: [6, -5], eye: 'happy', mouth: 'open', nocane: 1 }, { hy: 1, nh: [-6, -6], fh: [6, -7], eye: 'happy', mouth: 'open', dy: 0, nocane: 1 }] },
    dance: { fps: 4.5, f: [{ ln: 1, nh: [-7, -6], fh: [6, 3], n: [-2, 0], f: [2, 4], eye: 'happy', mouth: 'open', sw: 1, nocane: 1 }, { dy: -2, nh: [-5, 2], fh: [5, 2], n: [-1, 1], f: [1, 1], eye: 'happy', nocane: 1 }, { ln: -1, nh: [-6, 3], fh: [7, -6], n: [-2, 4], f: [2, 0], eye: 'happy', mouth: 'open', sw: -1, nocane: 1 }, { dy: -2, nh: [-5, 2], fh: [5, 2], n: [-1, 1], f: [1, 1], eye: 'open', nocane: 1 }] },
    fish: { fps: 1.5, f: [{ nh: [6, 5], fh: [5, 6], tool: { k: 'rod', a: -38 }, look: 1, fFront: 1 }, { nh: [6, 5.4], fh: [5, 6.4], hy: 0.5, tool: { k: 'rod', a: -36, sw: 1 }, look: 1, fFront: 1 }, { nh: [6, 5], fh: [5, 6], tool: { k: 'rod', a: -38 }, eye: 'shut', fFront: 1 }, { nh: [6, 5.4], fh: [5, 6.4], hy: 0.5, tool: { k: 'rod', a: -36, sw: 1 }, look: 1, fFront: 1 }, { nh: [6, 5], fh: [5, 6], tool: { k: 'rod', a: -40 }, fFront: 1, look: 1 }, { ln: -1.4, nh: [3, 1], fh: [3, 3], tool: { k: 'rod', a: -72, sw: -3 }, eye: 'wide', mouth: 'o', fFront: 1 }, { ln: -1.8, nh: [2, 0], fh: [2, 2], tool: { k: 'rod', a: -84, sw: -5 }, eye: 'happy', mouth: 'open', fFront: 1 }, { nh: [6, 5], fh: [5, 6], tool: { k: 'rod', a: -44 }, fFront: 1, eye: 'happy' }] },
    mend: { fps: 2.4, f: [{ sit: 1, seat: 1, nh: [5, 6], fh: [7, 5], tool: { k: 'netw' }, hy: 1, fFront: 1 }, { sit: 1, seat: 1, nh: [6, 4], fh: [7, 5], tool: { k: 'netw' }, hy: 1, fFront: 1 }, { sit: 1, seat: 1, nh: [7, 5], fh: [7, 5], tool: { k: 'netw' }, hy: 1.4, fFront: 1 }] },
    tend: { fps: 1.8, f: [{ ln: 1.6, nh: [6, 6], fh: [6, 6], tool: { k: 'poker', a: 18 }, fFront: 1 }, { ln: 2, nh: [8, 6], fh: [8, 6], tool: { k: 'poker', a: 14 }, fFront: 1 }, { ln: 1.6, nh: [6, 5], fh: [6, 6], tool: { k: 'poker', a: 8 }, eye: 'half', fFront: 1 }] },
    mine: { fps: 5, f: [{ ln: -1, nh: [-3, -5], fh: [-2, -5], tool: { k: 'pick', a: -120 }, mouth: 'flat' }, { ln: -1.4, dy: -1, nh: [-2, -8], fh: [0, -8], tool: { k: 'pick', a: -100 }, mouth: 'flat' }, { ln: 1.4, nh: [7, -1], fh: [7, 0], tool: { k: 'pick', a: -20 }, mouth: 'open', fFront: 1 }, { ln: 2.4, dy: 1, nh: [7, 5], fh: [7, 6], tool: { k: 'pick', a: 28 }, eye: 'shut', mouth: 'flat', fFront: 1, hit: 1 }, { ln: 2, nh: [7, 4], fh: [7, 5], tool: { k: 'pick', a: 20 }, mouth: 'flat', fFront: 1 }, { ln: 0.4, nh: [4, 4], fh: [4, 4], tool: { k: 'pick', a: -50 }, mouth: 'flat', fFront: 1 }] },
    hammer: { fps: 5, f: [{ ln: 0, nh: [-1, -5], fh: [6, 7], tool: { k: 'hammer', a: -110 }, mouth: 'flat' }, { ln: -0.6, dy: -1, nh: [0, -8], fh: [6, 7], tool: { k: 'hammer', a: -95 }, mouth: 'flat' }, { ln: 1, nh: [6, -2], fh: [6, 7], tool: { k: 'hammer', a: -30 }, mouth: 'open' }, { ln: 1.8, dy: 1, nh: [7, 5], fh: [6, 7], tool: { k: 'hammer', a: 18 }, eye: 'shut', mouth: 'flat', hit: 1 }, { ln: 1.4, nh: [6, 3], fh: [6, 7], tool: { k: 'hammer', a: 4 }, mouth: 'flat' }] },
    blow: { fps: 2, f: [{ ln: 0.4, nh: [6, 0], fh: [7, 0], tool: { k: 'pipe', a: 8, r: 0 }, mouth: 'o', fFront: 1 }, { ln: 0.6, nh: [6, 0], fh: [7, 0], tool: { k: 'pipe', a: 9, r: 1 }, mouth: 'o', eye: 'half', fFront: 1 }, { ln: 0.6, nh: [6, 0], fh: [7, 0], tool: { k: 'pipe', a: 10, r: 2 }, mouth: 'o', eye: 'half', fFront: 1 }, { ln: 0, nh: [5, 3], fh: [7, 1], tool: { k: 'pipe', a: -6, r: 2 }, eye: 'happy', fFront: 1 }] },
    weave: { fps: 3, f: [{ ln: 0.8, nh: [6, 3], fh: [7, 2], tool: { k: 'shuttle' }, fFront: 1 }, { ln: 1, nh: [8, 2], fh: [5, 4], tool: { k: 'shuttle' }, fFront: 1 }, { ln: 1, nh: [9, 0], fh: [6, 5], fFront: 1 }, { ln: 0.8, nh: [6, 5], fh: [8, 0], fFront: 1, hy: 0.6 }] },
    twine: { fps: 2.6, f: [{ nh: [3, 4], fh: [6, 1], tool: { k: 'thread' }, fFront: 1, hy: 0.6 }, { nh: [4, 2], fh: [7, 3], tool: { k: 'thread' }, fFront: 1, hy: 0.8 }, { nh: [2, 5], fh: [7, 0], tool: { k: 'thread' }, fFront: 1, hy: 0.6 }] },
    cut: { fps: 3, f: [{ nh: [4, -5], fh: [6, -2], tool: { k: 'sickle', a: -60 }, fFront: 1 }, { nh: [6, -1], fh: [6, -3], tool: { k: 'sickle', a: -10 }, fFront: 1 }, { nh: [6, 3], fh: [6, -1], tool: { k: 'sickle', a: 20 }, fFront: 1 }] },
    hive: { fps: 1.8, f: [{ ln: 0.6, nh: [6, 3], fh: [7, 1], tool: { k: 'smoker' }, fFront: 1 }, { ln: 0.8, nh: [6, 2], fh: [7, 0], tool: { k: 'smoker' }, fFront: 1, eye: 'happy' }, { ln: 0.6, nh: [5, 4], fh: [8, 2], tool: { k: 'smoker' }, fFront: 1, hy: 0.6 }] },
    look: { fps: 0.8, f: [{ look: 1, hx: 0.6 }, { look: 1, hx: 0.6, fh: [2, -6], fFront: 1 }, { look: 1, hx: 0.6, fh: [2, -6], fFront: 1, hy: 0.5 }, { look: 0 }] },
    scope: { fps: 0.8, f: [{ hx: 0.4, fh: [5, -6], nh: [4, -4], fFront: 1, spy: 1 }, { hx: 0.4, fh: [5, -6], nh: [4, -4], fFront: 1, spy: 1, hy: 0.5 }] },
    play: { fps: 3.4, f: [{ ln: 2, dy: 2, nh: [5, 10], fh: [6, 9], n: [-1, 0], f: [2, 0], eye: 'open', mouth: 'smile' }, { ln: 1.4, dy: 1, nh: [6, 7], fh: [6, 6], tool: { k: 'shellp' }, eye: 'happy', mouth: 'open' }, { nh: [6, -6], fh: [4, 6], tool: { k: 'shellp' }, eye: 'happy', mouth: 'open', dy: -2, n: [0, 2], f: [0, 2] }, { nh: [6, -6], fh: [5, 5], tool: { k: 'shellp' }, eye: 'happy', mouth: 'open' }] },
    chase: { fps: 6, f: [{ dy: -3, nh: [6, -7], fh: [6, -7], n: [-3, 4], f: [3, 3], eye: 'happy', mouth: 'open' }, { dy: 0, nh: [5, -3], fh: [6, -4], n: [-3, 0], f: [3, 1], mouth: 'open' }, { dy: 1, nh: [4, 2], fh: [6, 1], n: [-2, 0], f: [2, 0], mouth: 'open' }] },
    eat: { fps: 2.6, f: [{ sit: 1, seat: 1, nh: [6, 3], fh: [4, 8], tool: { k: 'bun' } }, { sit: 1, seat: 1, nh: [7, -3], fh: [4, 8], tool: { k: 'bun', r: 1 }, mouth: 'eat' }, { sit: 1, seat: 1, nh: [6, 2], fh: [4, 8], tool: { k: 'bun', r: 1 }, eye: 'happy' }, { sit: 1, seat: 1, nh: [6, 3], fh: [4, 8], tool: { k: 'bun', r: 1 }, eye: 'happy', hy: 0.6 }] },
    drink: { fps: 1.4, f: [{ nh: [6, 3], tool: { k: 'mug' }, mouth: 'smile' }, { nh: [7, -2], tool: { k: 'mug' }, eye: 'happy', hy: -0.6 }, { nh: [6, 2], tool: { k: 'mug' }, eye: 'happy', mouth: 'open' }, { nh: [7, -6], tool: { k: 'mug' }, eye: 'happy', mouth: 'open' }] },
    sell: { fps: 1.6, f: [{ nh: [3, 8], fh: [7, 4], fFront: 1 }, { nh: [3, 8], fh: [7, 1], fFront: 1, mouth: 'open' }, { nh: [4, 6], fh: [6, 5], fFront: 1, eye: 'happy', hy: 0.8 }, { nh: [-1, 10], fh: [6, -5], fFront: 1, mouth: 'open' }] },
    trade: { fps: 1.8, f: [{ nh: [6, 4], fh: [6, 5], tool: { k: 'coin' }, fFront: 1 }, { nh: [6, 4], fh: [6, 5], tool: { k: 'parcel' }, fFront: 1, eye: 'happy' }, { nh: [6, 3], fh: [6, 4], tool: { k: 'parcel' }, fFront: 1, eye: 'happy', mouth: 'open' }] },
    hang: { fps: 2, f: [{ nh: [3, 4], fh: [5, 3], tool: { k: 'vineb' }, fFront: 1 }, { nh: [4, -6], fh: [6, -7], tool: { k: 'vineb', sw: 1 }, fFront: 1, dy: -1, hy: -0.6 }, { nh: [4, -7], fh: [6, -8], tool: { k: 'vineb' }, fFront: 1, dy: -1, hy: -0.6 }] },
    stir: { fps: 3, f: [{ ln: 0.8, nh: [6, 2], fh: [7, 0], tool: { k: 'paddle', a: 62 }, fFront: 1 }, { ln: 1.2, nh: [8, 3], fh: [8, 1], tool: { k: 'paddle', a: 74 }, fFront: 1 }, { ln: 1, nh: [7, 4], fh: [7, 2], tool: { k: 'paddle', a: 88 }, fFront: 1 }, { ln: 0.6, nh: [5, 3], fh: [6, 1], tool: { k: 'paddle', a: 74 }, fFront: 1 }] },
    knead: { fps: 3.4, f: [{ ln: 1, nh: [6, 5], fh: [7, 5], tool: { k: 'dough', r: 0 }, fFront: 1 }, { ln: 1.6, dy: 1, nh: [7, 6], fh: [8, 6], tool: { k: 'dough', r: 1 }, fFront: 1, eye: 'shut' }, { ln: 1, nh: [5, 5], fh: [8, 4], tool: { k: 'dough', r: 0 }, fFront: 1 }] },
    pray: { fps: 0.7, f: [{ nh: [6, 3], fh: [4, 3], eye: 'shut', mouth: 'flat', hy: 1, fFront: 1, nocane: 1 }, { nh: [6, 3], fh: [4, 3], eye: 'shut', mouth: 'flat', hy: 1.6, fFront: 1, nocane: 1 }] },
    swing: { fps: 1, f: [{ sit: 1, nh: [4, -7], fh: [5, -7], eye: 'happy', mouth: 'open', kick: 1, sw: 1 }, { sit: 1, nh: [4, -7], fh: [5, -7], eye: 'happy', mouth: 'open', kick: -1, sw: -1 }] },
    watch: { fps: 1, f: [{ look: 1, nh: [3, 3], fh: [5, 3], eye: 'wide', mouth: 'o', fFront: 1 }, { look: 1, nh: [3, 3], fh: [5, 3], eye: 'open', mouth: 'open', fFront: 1, hy: 0.6 }] },
    mix: { fps: 2, f: [{ nh: [5, 4], fh: [6, 3], tool: { k: 'ladle', a: 70 }, fFront: 1 }, { nh: [6, 3], fh: [6, 3], tool: { k: 'ladle', a: 82 }, fFront: 1 }] },
    // --- 立っているときの、小さなしぐさ
    g_blink: { fps: 6, f: [{ eye: 'shut' }] },
    g_look: { fps: 2, f: [{ look: 1, hx: 0.6 }, { look: 1, hx: 0.8 }, { look: -2, hx: -1 }, { look: -2, hx: -1 }] },
    g_hat: { fps: 3, f: [{ nh: [5, -5] }, { nh: [5, -9], eye: 'shut' }, { nh: [6, -9], hy: 0.4, eye: 'shut' }, { nh: [5, -5] }] },
    g_tilt: { fps: 1.6, f: [{ hx: 1, hy: 0.6, fh: [4, -1], fFront: 1, mouth: 'flat' }, { hx: 1.2, hy: 0.8, fh: [4, -1], fFront: 1, mouth: 'flat', eye: 'half' }] },
    g_beard: { fps: 2.4, f: [{ nh: [7, 0], eye: 'half' }, { nh: [7, 3], eye: 'half' }, { nh: [7, 1], eye: 'shut' }] },
    g_stretch: { fps: 2, f: [{ nh: [-3, -8], fh: [3, -8], eye: 'shut', mouth: 'o', dy: -1, nocane: 1 }, { nh: [-4, -9], fh: [4, -9], eye: 'shut', mouth: 'open', dy: -2, hy: -0.6, nocane: 1 }, { nh: [-6, -2], fh: [6, -2], eye: 'happy', nocane: 1 }] },
    g_nod: { fps: 3, f: [{ hy: 1.2, eye: 'shut' }, { hy: 0 }, { hy: 1.2, eye: 'happy' }] },
    g_hop: { fps: 7, f: [{ dy: 1 }, { dy: -3, n: [0, 3], f: [0, 3], mouth: 'open' }, { dy: -4, n: [0, 4], f: [0, 4], mouth: 'open' }, { dy: -2, n: [0, 2], f: [0, 2] }] },
    g_hum: { fps: 2, f: [{ hx: -0.6, eye: 'shut', mouth: 'o' }, { hx: 0.8, eye: 'shut', mouth: 'open' }] },
    g_yawn: { fps: 1.4, f: [{ fh: [5, -3], fFront: 1, eye: 'shut', mouth: 'open', hy: -0.4 }, { fh: [5, -3], fFront: 1, eye: 'shut', mouth: 'open' }] },
    g_flex: { fps: 2, f: [{ fh: [7, -4], fFront: 1, eye: 'open' }, { fh: [6, -6], fFront: 1, eye: 'happy', mouth: 'open' }] },
    g_worry: { fps: 1.4, f: [{ nh: [6, 3], fh: [4, 3], fFront: 1, mouth: 'frown', brow: 'sad' }, { nh: [6, 3], fh: [4, 3], fFront: 1, mouth: 'frown', brow: 'sad', look: 1 }] },
    g_read: { fps: 0.8, f: [{ nh: [5, 3], fh: [6, 3], tool: { k: 'book' }, fFront: 1, hy: 1 }, { nh: [5, 3], fh: [6, 3], tool: { k: 'book' }, fFront: 1, hy: 1, eye: 'half' }] },
    g_flower: { fps: 0.8, f: [{ nh: [6, 1], tool: { k: 'flowers' }, eye: 'happy' }, { nh: [6, 0], tool: { k: 'flowers' }, eye: 'shut', hy: 0.8 }] },
    g_sad: { fps: 1, f: [{ hy: 1.6, eye: 'half', mouth: 'frown', brow: 'sad', nh: [-1, 11] }, { hy: 1.8, eye: 'shut', mouth: 'frown', brow: 'sad', nh: [-1, 11] }] },
  };
  // 人ごとに、好きなしぐさ
  const GES = {
    thomas: ['g_nod', 'g_look', 'g_beard'], nelly: ['g_hum', 'g_hum', 'g_look'], bobbin: ['g_beard', 'g_nod', 'g_yawn'], piko: ['scope', 'g_hop', 'g_look'],
    gram: ['g_beard', 'g_hat'], ilsa: ['g_flex', 'g_stretch'], oben: ['g_beard', 'g_nod'], ru: ['g_tilt', 'g_yawn'],
    silva: ['g_worry', 'g_look'], jorun: ['g_look', 'g_hat', 'g_stretch'], elda: ['g_read', 'g_nod'], finn: ['g_hop', 'g_look', 'g_tilt'],
    hanika: ['g_yawn', 'g_hum', 'g_stretch'], bald: ['g_flower', 'g_nod'], pom: ['g_hop', 'g_hum'],
  };
  function gestures(L) {
    if (GES[L.id]) return GES[L.id];
    const g = ['g_look', 'g_stretch', 'g_tilt'];
    if (L.hat) g.push('g_hat'); if (L.bd) g.push('g_beard', 'g_beard'); if (L.age === 'child') g.push('g_hop', 'g_hop'); if (L.age === 'elder') g.push('g_nod', 'g_yawn'); if (L.f) g.push('g_hum'); if (L.worry) g.push('g_worry');
    return g;
  }

  // ---------------- ためておく ----------------
  const cache = new Map();
  let made = 0;
  function sprite(a, anim, fi, v) {
    const L = lookOf(a), key = a.id + '|' + anim + '|' + fi + '|' + (v || '');
    let c = cache.get(key);
    if (c) return c;
    const an = A[anim] || A.idle;
    let p = an.f[fi % an.f.length];
    if (v) { p = Object.assign({}, p); if (v.indexOf('L') >= 0) { p.lamp = 1; p.fh = [5, 7]; p.fFront = 1; p.nocane = 1; } if (v.indexOf('B') >= 0) p.eye = p.eye === undefined || p.eye === 'open' ? 'shut' : p.eye; if (v.indexOf('S') >= 0) p.seat = 0; if (v.indexOf('H') >= 0) { p.eye = 'happy'; } }
    if (a.id === 'pom') p = Object.assign({ flap: fi & 1 }, p);
    c = drawPerson(L, p).canvas();
    if (p.hit) c._hit = 1;
    cache.set(key, c); made++;
    if (cache.size > 2200) { let n = 0; for (const k of cache.keys()) { cache.delete(k); if (++n > 500) break; } }
    return c;
  }
  const hits = {};
  for (const k in A) A[k].f.forEach((p, i) => { if (p.hit) hits[k] = i; });

  // ---------------- 肖像 ----------------
  const PO = 72;
  const porC = new Map();
  const EXPR = {
    normal: { eye: 'open', mouth: 'smile' }, happy: { eye: 'happy', mouth: 'open' }, sad: { eye: 'half', mouth: 'frown', brow: 'sad' }, wow: { eye: 'wide', mouth: 'o' }, talk: { eye: 'open', mouth: 'open' }, sleep: { eye: 'shut', mouth: 'flat' }, blink: { eye: 'shut', mouth: 'smile' }, firm: { eye: 'open', mouth: 'flat' },
  };
  const BG = {
    fish: (x, y) => { const h = 44; if (y < h) { const c = tone(R_('#5cb8e4', '#86d2ee', '#b4e6f2', '#e0f6f2'), y / h, x, y, 1.6); return c; } const w = Math.sin(x * 0.5 + y * 1.7) > 0.72; return w ? C('#a8ecdc') : tone(R_('#38a4b8', '#2a86a4', '#1f6a90'), (y - h) / (PO - h), x, y, 1.4); },
    fire: (x, y) => { const d = Math.hypot(x - 14, y - 60) / 80; return tone(R_('#f8b458', '#d8703c', '#983c40', '#5c2840', '#3a1e38'), U01(d * 1.15), x, y, 1.6); },
    vine: (x, y) => { const n = X.vn(x / 7, y / 6, 4) * 0.55 + X.vn(x / 3, y / 3, 9) * 0.25 + (1 - Math.hypot(x - 20, y - 8) / 90) * 0.3; return tone(R_('#24585c', '#2f7650', '#58a854', '#96d058', '#d8ee90'), U01(n), x, y, 1); },
    bee: (x, y) => { if (y > 56) return tone(R_('#6cb850', '#4c9a50'), X.vn(x / 4, y / 3, 3), x, y, 1); return tone(R_('#fcd878', '#fce8a4', '#fff6d0'), 1 - y / 56, x, y, 1.6); },
  };
  function portrait(a, expr) {
    const L = lookOf(a); expr = EXPR[expr] ? expr : 'normal';
    const key = a.id + '|' + expr;
    let c = porC.get(key);
    if (c) return c;
    const b = new Buf(PO, PO), bg = BG[a.com] || BG.fish;
    const s = 2.12, ch = L.age === 'child', cx = 34, cy = ch ? 42 : L.age === 'elder' ? 38 : 37;
    const e = Object.assign({ sw: 0 }, EXPR[expr]);
    const layer = (fn, k) => { const t = new Buf(PO, PO); fn(t); t.outline(null, k === undefined ? 0.66 : k); b.blit(t, 0, 0); };
    const m = new Buf(PO, PO);
    const B0 = b;
    // 肩と服
    const shY = cy + 17 * (ch ? 0.98 : 1), hw = (ch ? 17 : 21) + L.w * 2.6;
    layer(t => hairBack(t, cx, cy, s, L, e), 0.6);
    if (has(L, 'wings')) layer(t => { t.ball(cx - 26, shY + 4, 11, 8, PAL.cream, { lo: 0.6, d: 0.3 }); t.ball(cx + 26, shY + 4, 10, 8, PAL.cream, { lo: 0.5, d: 0.3 }); }, 0.4);
    layer(t => { t.rect(cx - 4, cy + 12, 11, 12, L.S[2]); t.rect(cx - 4, cy + 12, 8, 12, L.S[2]); });
    layer(t => {
      const T = TOP[L.top] || TOP.tunic;
      for (let y = Math.round(shY); y < PO; y++) {
        const j = (y - shY), w = hw - Math.max(0, 7 - j) * Math.max(0, 7 - j) * 0.22;
        for (let x = Math.round(cx - w); x < cx + w; x++) {
          const u = (x + 0.5 - cx) / hw, q = T(u, j / 34, L, Math.round(y / 2), Math.round(x / 2));
          let v = 0.64 - u * 0.22 - j * 0.006 + q[1];
          if ((x * 3 + y) % 17 === 0) v -= 0.1;
          t.set(x, y, tone(q[0], U01(v), x, y, 0.35));
        }
      }
      if (L.top !== 'poncho' && L.top !== 'sweater') t.poly([[cx - 6, shY - 1], [cx + 9, shY - 1], [cx + 2, shY + 6]], L.S[2]);
      if (L.top === 'coat') { t.poly([[cx - 6, shY], [cx + 2, shY + 14], [cx - 9, shY + 9]], L.c1[4]); t.poly([[cx + 10, shY], [cx + 3, shY + 14], [cx + 13, shY + 8]], L.c1[3]); }
      if (has(L, 'coil')) for (let k = 0; k < 14; k++) { const x = cx - hw + 5 + k * 3, y = shY + 1 + k * 1.3; t.limb(x, y - 2, x + 2, y + 4, 3.4, PAL.rope); }
      if (has(L, 'bag')) t.line(cx + 12, shY + 1, cx - 14, PO, PAL.woodD[3], 3);
      if (has(L, 'beads')) for (let k = 0; k < 9; k++) t.ball(cx - 9 + k * 2.8, shY + 2 + Math.sin(k / 8 * 3.14) * 8, 1.7, 1.7, k & 1 ? PAL.gold : PAL.red, { d: 0, lo: 0.3 });
      if (has(L, 'shell')) { for (let k = 0; k < 9; k++) t.ball(cx - 8 + k * 2.4, shY + Math.sin(k / 8 * 3.14) * 6, 1.3, 1.3, PAL.cream, { d: 0, lo: 0.5 }); t.ball(cx + 1.6, shY + 8, 3, 2.6, PAL.pink, { d: 0, lo: 0.5 }); }
      if (has(L, 'flowerpocket')) { t.rect(cx + 6, shY + 8, 9, 7, L.c2[2]); flower(t, cx + 9, shY + 6, 1.7, PAL.pink); flower(t, cx + 13, shY + 5, 1.5, PAL.purple); }
    });
    if (has(L, 'shawl')) layer(t => t.poly([[cx - hw - 1, PO], [cx - hw + 3, shY + 1], [cx - 6, shY - 3], [cx + 1, shY + 9], [cx + 10, shY - 3], [cx + hw - 3, shY + 1], [cx + hw + 1, PO], [cx + 8, PO], [cx + 1, shY + 13], [cx - 7, PO]], (x, y) => tone(L.c3, U01(0.66 - (x - cx) * 0.012 - ((x + y) % 7 < 1 || (x - y + 70) % 7 < 1 ? 0.12 : 0)), x, y, 0.3)));
    if (L.scarf || has(L, 'scarfR')) { const Q = L.scarf || L.c3; layer(t => { t.poly([[cx - 13, shY - 3], [cx + 15, shY - 3], [cx + 16, shY + 4], [cx - 14, shY + 4]], (x, y) => tone(Q, U01(0.72 - (x - cx) * 0.012 - (y - shY) * 0.03 - ((x + y) % 6 === 0 ? 0.14 : 0)), x, y, 0.2)); t.poly([[cx - 12, shY + 3], [cx - 4, shY + 3], [cx - 7, shY + 14], [cx - 15, shY + 13]], Q[2]); }); }
    drawHead(b, cx, cy, s, L, e);
    layer(t => braidFront(t, cx, cy, s, L, e), 0.6);
    if (expr === 'wow') { b.line(4, 10, 9, 15, C('#fff6c0'), 2); b.line(12, 4, 14, 10, C('#fff6c0'), 2); }
    B0.outline(PLUM);
    m.fn(0, 0, PO, PO, bg); m.blit(b, 0, 0);
    c = m.canvas();
    porC.set(key, c);
    return c;
  }
  // 住民のいまの気持ちに合った表情
  function moodOf(S, a) {
    if (a.act && a.act.type === 'home' && (a.hidden || a.act.anim === 'sleepout')) return 'sleep';
    if (a.bubble) { const i = a.bubble.icon; if (i === 'heart' || i === 'star' || i === 'note') return 'happy'; if (i === 'sad' || i === 'sweat' || i === 'cough') return 'sad'; if (i === '!') return 'wow'; if (i === 'talk') return 'talk'; }
    if (a.dream && a.dream.done) return 'happy';
    if (a.act && a.act.phase === 'do' && /dance|play|swing|drink|eat/.test(a.act.anim || '')) return 'happy';
    if (a.mood !== undefined && a.mood < 34) return 'sad';
    if (a.mood !== undefined && a.mood > 82) return 'happy';
    return 'normal';
  }

  function clear() { cache.clear(); porC.clear(); lookCache.clear(); }
  FM.People = { PW, PH, OX, FY, PO, A, hits, sprite, portrait, lookOf, gestures, moodOf, clear, drawPerson, LOOK, get made() { return made; }, flower, leaf };
})(typeof window !== 'undefined' ? window : globalThis);
