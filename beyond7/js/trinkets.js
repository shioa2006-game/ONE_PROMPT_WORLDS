// ふみあと崖町 ― 小さな絵（アイコン・夜市の屋台・運ぶ荷物・生き物・粒子）
(function (G) {
  'use strict';
  const FM = G.FM;
  const X = FM.Px, Na = FM.Nature, B_ = FM.Build, P_ = FM.People;
  const { C, Buf, mixC, tone, h2, PAL, U01, rng } = X;
  const PLUM = PAL.plum, W_ = PAL.wood, WD = PAL.woodD, IR = PAL.iron, RO = PAL.rope, ST = PAL.stone;
  const cache = new Map();
  const get = (k, fn) => { let c = cache.get(k); if (!c) { c = fn(); cache.set(k, c); } return c; };
  const WH = C('#fffaf0');

  // ---------------- アイコン（22×22 ドット） ----------------
  const IC = {
    '!': (b) => { b.poly([[8, 2], [14, 2], [13, 13], [9, 13]], PAL.red[4]); b.rect(9, 3, 2, 8, PAL.red[5]); b.ball(11, 18, 2.6, 2.6, PAL.red, { d: 0, lo: 0.4 }); },
    '?': (b) => { for (let a = -200; a < 70; a += 6) { const q = a * Math.PI / 180; b.rect(11 + Math.cos(q) * 5 - 1.5, 7 + Math.sin(q) * 5 - 1.5, 4, 4, PAL.blue[4]); } b.rect(10, 11, 4, 4, PAL.blue[4]); b.ball(11.5, 19, 2.2, 2.2, PAL.blue, { d: 0, lo: 0.4 }); },
    heart: (b) => { b.fn(1, 1, 20, 20, (x, y) => { const u = (x - 11) / 8.6, v = -(y - 10.5) / 8.6; const q = u * u + v * v - 0.72; return q * q * q - u * u * v * v * v < 0 ? tone(PAL.pink, U01(0.78 - (x + y - 20) * 0.03), x, y, 0.2) : 0; }); b.rect(6, 6, 3, 2, WH); b.set(6, 8, WH); },
    note: (b) => { b.rect(8, 4, 2, 13, PAL.purple[3]); b.rect(16, 2, 2, 12, PAL.purple[3]); b.poly([[8, 4], [18, 1], [18, 5], [8, 8]], PAL.purple[4]); b.ball(6.5, 17, 3.4, 2.7, PAL.purple, { d: 0, lo: 0.3 }); b.ball(14.5, 14, 3.4, 2.7, PAL.purple, { d: 0, lo: 0.3 }); },
    talk: (b) => { for (const x of [5, 11, 17]) b.ball(x, 11, 2.5, 2.5, PAL.blue, { d: 0, lo: 0.2 }); },
    star: (b) => { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k & 1 ? 4.2 : 9.6; p.push([11 + Math.cos(a) * r, 11.6 + Math.sin(a) * r]); } b.poly(p, (x, y) => tone(PAL.gold, U01(0.92 - (x + y - 14) * 0.03), x, y, 0.2)); },
    sad: (b) => { b.ball(11, 11, 9, 9, PAL.blue, { d: 0, lo: 0.45 }); b.rect(7, 9, 2, 3, PLUM); b.rect(14, 9, 2, 3, PLUM); for (let k = 0; k < 7; k++) b.set(8 + k, 16 - Math.round(Math.sin(k / 6 * 3.14) * 2), PLUM); b.rect(15, 13, 2, 4, PAL.teal[5]); },
    sweat: (b) => { for (const [x, y, r] of [[7, 13, 4], [15, 9, 3.2]]) { b.poly([[x, y - r * 2.2], [x + r, y], [x - r, y]], PAL.teal[4]); b.ball(x, y, r, r, PAL.teal, { d: 0, lo: 0.35 }); } },
    cough: (b) => { for (const [x, y, r] of [[6, 12, 4], [12, 9, 5], [17, 13, 3.6], [11, 15, 4]]) b.ball(x, y, r, r * 0.9, ST, { d: 0.3, lo: 0.35 }); },
    zzz: (b) => { for (const [x, y, s] of [[2, 11, 8], [10, 6, 6], [16, 1, 5]]) { b.rect(x, y, s, 2, PAL.navy[3]); b.line(x + s - 1, y + 1, x, y + s - 1, PAL.navy[3], 2); b.rect(x, y + s - 1, s, 2, PAL.navy[3]); } },
    hook: (b) => { b.ball(14, 4, 2.6, 2.6, IR, { d: 0, lo: 0.4 }); b.rect(13, 6, 3, 8, IR[4]); for (let a = 0; a <= 190; a += 8) { const q = a * Math.PI / 180; b.rect(9.6 + Math.cos(q) * 5 - 1, 14 + Math.sin(q) * 5 - 1, 3, 3, IR[a < 90 ? 3 : 5]); } b.line(4, 13, 7, 9, IR[5], 2); },
    fish: (b) => { Na.fishB(b, 11, 11, 19, PAL.blue); },
    rope: (b) => { for (const r of [9, 6.4, 3.8]) { b.ell(11, 11, r, r * 0.86, RO[3]); for (let a = 0; a < 24; a++) { const q = a / 24 * 6.283; b.set(11 + Math.cos(q) * r, 11 + Math.sin(q) * r * 0.86, RO[a & 1 ? 1 : 2]); } } b.ell(11, 11, 1.6, 1.4, RO[0]); b.line(18, 15, 21, 20, RO[3], 2); },
    tool: (b) => { b.line(5, 19, 15, 7, W_[4], 3); b.line(5, 18, 14, 7, W_[5]); b.poly([[9, 3], [14, 1], [20, 8], [17, 12]], (x, y) => tone(IR, U01(0.9 - (x + y - 14) * 0.04), x, y, 0.2)); },
    glass: (b) => { b.rect(8, 1, 6, 3, W_[3]); b.ball(11, 12, 8, 8, PAL.teal, { d: 0, lo: 0.3 }); b.poly([[11, 5], [18, 12], [11, 19]], PAL.pink[3]); b.poly([[11, 9], [14, 12], [11, 15], [8, 12]], PAL.gold[5]); b.rect(6, 8, 2, 4, WH); },
    cloth: (b) => { b.poly([[2, 6], [16, 3], [20, 15], [5, 19]], (x, y) => tone(((x + y) >> 2) % 3 === 0 ? PAL.cream : PAL.pink, U01(0.8 - (x + y - 16) * 0.018), x, y, 0.2)); b.rect(4, 17, 14, 2, PAL.pink[2]); for (let k = 0; k < 6; k++) b.rect(6 + k * 2.6, 19, 1, 2, PAL.pink[4]); },
    honey: (b) => { b.rect(5, 5, 12, 14, PAL.honey[3]); b.rect(6, 6, 3, 11, PAL.honey[5]); b.rect(14, 6, 3, 13, PAL.honey[2]); b.rect(4, 2, 14, 4, PAL.cream[3]); b.rect(4, 2, 14, 1, PAL.cream[4]); b.rect(7, 10, 8, 5, PAL.cream[4]); b.rect(9, 11, 4, 3, PAL.honey[4]); },
    bread: (b) => { b.ball(11, 12, 9.6, 6.6, PAL.copper, { d: 0.2, lo: 0.35 }); for (const x of [6, 11, 16]) b.line(x - 1, 10, x + 2, 6 + (x === 11 ? 0 : 1), PAL.cream[4], 2); },
    ore: (b) => { b.ball(9, 13, 8, 7, PAL.rockC, { d: 0.3 }); b.ball(16, 15, 5, 5, PAL.rockC, { d: 0.3, lo: 0.2 }); Na.gem(b, 9, 8, 8, 3, Na.CRY, 0.2); b.rect(14, 13, 3, 3, PAL.gold[4]); b.rect(6, 14, 3, 2, PAL.gold[5]); },
    vine: (b) => { b.sag(3, 6, 19, 6, 9, PAL.leafD[2], 2); for (const [x, y] of [[5, 9], [9, 14], [14, 14], [18, 9]]) { b.ell(x, y, 3.4, 2.4, PAL.leafD[4]); b.set(x, y, PAL.leafD[5]); } P_.flower(b, 11, 7, 1.8, PAL.pink); },
    flour: (b) => { b.ball(11, 13, 8, 7.4, PAL.cream, { d: 0, lo: 0.5 }); b.rect(7, 3, 8, 3, PAL.cream[3]); b.rect(6, 6, 10, 2, RO[2]); b.line(11, 10, 11, 17, PAL.honey[3]); for (let k = 0; k < 3; k++) { b.line(11, 13 + k * 2 - 1, 8, 10 + k * 2, PAL.honey[3]); b.line(11, 13 + k * 2 - 1, 14, 10 + k * 2, PAL.honey[3]); } },
    chalk: (b) => { b.line(4, 18, 17, 5, C('#e8e4d4'), 4); b.line(4, 17, 16, 5, WH, 2); b.line(15, 5, 18, 8, PAL.blue[4], 2); b.set(3, 20, WH); },
    box: (b) => { Na.crateB(b, 2, 4, 18, 16); },
    coinbox: (b) => { Na.crateB(b, 1, 7, 20, 13); b.rect(4, 4, 14, 3, W_[5]); b.rect(6, 2, 10, 3, W_[4]); },
    person: (b) => { b.ball(11, 7, 5, 5, PAL.skin[0], { d: 0, lo: 0.5 }); b.ball(11, 4, 5.4, 3.4, W_, { d: 0 }); b.poly([[5, 20], [6, 13], [16, 13], [17, 20]], PAL.blue[3]); b.rect(6, 13, 4, 7, PAL.blue[4]); },
    sun: (b) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; b.line(11 + Math.cos(a) * 7, 11 + Math.sin(a) * 7, 11 + Math.cos(a) * 10, 11 + Math.sin(a) * 10, PAL.gold[3], 2); } b.ball(11, 11, 6, 6, PAL.gold, { d: 0, lo: 0.6 }); },
    moon: (b) => { b.fn(1, 1, 20, 20, (x, y) => Math.hypot(x - 11, y - 11) < 9 && Math.hypot(x - 15, y - 8) > 7.4 ? tone(PAL.gold, U01(0.95 - (y - 4) * 0.03), x, y, 0.3) : 0); b.set(16, 6, WH); b.set(18, 11, WH); },
    dawn: (b) => { b.fn(2, 3, 18, 11, (x, y) => Math.hypot(x - 11, y - 13) < 7 ? tone(PAL.copper, U01(0.7 + (13 - y) * 0.03), x, y, 0.2) : 0); b.rect(1, 14, 20, 2, PAL.blue[4]); b.rect(4, 17, 14, 2, PAL.blue[3]); for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 5; b.line(11 + Math.cos(a) * 8, 13 + Math.sin(a) * 8, 11 + Math.cos(a) * 11, 13 + Math.sin(a) * 11, PAL.gold[3], 1); } },
  };
  // 線にする道具のアイコン
  const icon = (k, ol) => get('ic' + k + (ol || ''), () => { const b = new Buf(24, 24), t = new Buf(22, 22); (IC[k] || IC.box)(t); b.blit(t, 1, 1); return b.outline(ol === 'w' ? C('#fff6e0') : PLUM).canvas(); });

  // 肩や両手に持つ荷物（足もと基準。人の手の高さに置く）
  const cargo = (k) => get('cg' + k, () => {
    const b = new Buf(34, 30), x = 16, y = 28;
    if (k === 'fish') { Na.basketB(b, 5, 14, 22, 13); for (const [i, j, R] of [[10, 13, PAL.blue], [17, 11, PAL.teal], [22, 14, PAL.pink]]) Na.fishB(b, i, j, 13, R); Na.basketB(b, 5, 19, 22, 9); }
    else if (k === 'ore') { b.poly([[4, 16], [28, 16], [25, 28], [7, 28]], W_[3]); b.rect(3, 15, 26, 2, W_[5]); for (const [i, j, r, R] of [[9, 13, 5, PAL.rockC], [16, 11, 5, ST], [23, 13, 5, PAL.rockC]]) b.ball(i, j, r, r * 0.9, R, { d: 0.3 }); Na.gem(b, 15, 6, 8, 2.6, Na.CRY, 0.1); b.rect(21, 11, 2, 2, PAL.gold[5]); b.rect(9, 20, 16, 1, W_[1]); }
    else if (k === 'vine') { for (let i = 0; i < 7; i++) b.limb(4, 16 + i, 28, 13 + i * 1.6, 3, i % 2 ? PAL.leafD : PAL.leafT); b.rect(13, 11, 4, 16, RO[3]); for (let i = 0; i < 6; i++) b.ell(4 + (i % 3) * 2, 13 + i * 2.4, 3, 2, PAL.leafD[4]); P_.flower(b, 25, 13, 1.6, PAL.pink); }
    else if (k === 'honey') { for (const i of [5, 14]) { b.rect(i, 14, 11, 13, PAL.honey[3]); b.rect(i + 1, 15, 3, 10, PAL.honey[5]); b.rect(i - 1, 11, 13, 4, PAL.cream[3]); b.rect(i - 1, 11, 13, 1, PAL.cream[4]); } b.rect(3, 26, 24, 2, W_[4]); }
    else if (k === 'flour') { b.ball(16, 19, 12, 8.6, PAL.cream, { d: 0.1, lo: 0.45 }); b.rect(24, 12, 5, 5, PAL.cream[3]); b.rect(23, 13, 2, 7, RO[2]); }
    else Na.crateB(b, 6, 12, 20, 15);
    return b.outline(PLUM).canvas();
  });

  // ---------------- 夜市の屋台 ----------------
  // 幅100×高さ104ドット。下のふちが地面。L は灯りの層
  const stallArt = (com) => get('tent' + com, () => {
    const b = new Buf(108, 112), L = new Buf(108, 112), y1 = 110, x0 = 12, x1 = 96;
    const post = (x, t) => { b.rect(x, t, 5, y1 - t, W_[3]); b.rect(x, t, 2, y1 - t, W_[5]); b.rect(x + 4, t, 1, y1 - t, W_[1]); };
    const counter = (R, R2) => { b.rect(x0 - 2, y1 - 32, 90, 5, W_[4]); b.rect(x0 - 2, y1 - 32, 90, 2, W_[6]); b.rect(x0 - 2, y1 - 28, 90, 1, W_[1]); for (let y = 0; y < 27; y++) for (let x = 0; x < 84; x++) { const f = Math.floor(x / 12), e = 23 + Math.abs(((x % 12) - 6)) * -0.7 + 3; if (y > e) continue; b.set(x0 + 1 + x, y1 - 27 + y, tone(f & 1 ? R2 : R, U01(0.72 + Math.sin(x * 0.55) * 0.12 - y * 0.008), x, y, 0.3)); } b.rect(x0 + 1, y1 - 27, 84, 1, W_[0]); };
    const it = (x, k) => B_.item(b, x, y1 - 32, k);
    if (com === 'fish') {          // 帆布の屋根と、ガラスの浮き玉
      post(x0 + 2, 40); post(x1 - 6, 40);
      b.poly([[4, 46], [20, 14], [54, 6], [92, 16], [104, 46]], (x, y) => { const s = Math.floor((x + (y - 30) * (x - 54) * 0.008) / 11) & 1; return tone(s ? PAL.blue : PAL.cream, U01(0.96 - (y - 6) * 0.013 - (x - 54) * 0.002), x, y, 0.3); });
      for (let k = 0; k < 10; k++) b.ell(9 + k * 10, 46, 5, 4, (k & 1 ? PAL.blue : PAL.cream)[k & 1 ? 3 : 2]);
      b.rect(53, 0, 2, 8, W_[4]); b.poly([[55, 0], [70, 4], [55, 8]], PAL.red[4]);
      b.sag(18, 52, 92, 52, 8, RO[3], 1); for (const [x, R] of [[28, PAL.teal], [44, PAL.green], [62, PAL.teal], [80, PAL.pink]]) { b.ball(x, 62, 6, 6, R, { d: 0, lo: 0.4 }); b.rect(x - 3, 58, 2, 2, WH); L.ball(x, 62, 7, 7, R.map(c => mixC(c, '#fff0b0', 0.45)), { d: 0, lo: 0.7 }); }
      counter(PAL.blue, PAL.cream);
      b.poly([[16, y1 - 32], [20, y1 - 42], [62, y1 - 42], [66, y1 - 32]], W_[2]); for (let k = 0; k < 40; k++) b.ell(20 + h2(k, 1, 2) * 42, y1 - 41 + h2(k, 2, 2) * 6, 2, 1.4, PAL.teal[4 + (k & 1)]); for (const [x, R] of [[24, PAL.blue], [36, PAL.pink], [48, PAL.teal], [58, PAL.blue]]) Na.fishB(b, x, y1 - 42 - (x % 8 ? 0 : 2), 16, R); it(74, 'bowl'); it(84, 'fish');
    } else if (com === 'fire') {   // 銅の丸屋根、炉と金物
      post(x0 + 2, 34); post(x1 - 6, 34);
      b.fn(6, 4, 96, 40, (x, y) => { const u = (x - 54) / 48, t = 42 - Math.sqrt(Math.max(0, 1 - u * u)) * 32; if (y < t || y > 42) return 0; const seam = Math.abs((u * 6) % 1) < 0.08; return seam ? PAL.copper[1] : tone(PAL.copper, U01(0.86 - u * 0.36 - (y - t) * 0.012), x, y, 0.5); });
      b.rect(4, 41, 100, 5, IR[3]); b.rect(4, 41, 100, 1, IR[5]); for (let k = 0; k < 12; k++) b.rect(8 + k * 8, 43, 2, 2, PAL.gold[4]); b.rect(74, 0, 12, 14, IR[2]); b.rect(72, 0, 16, 3, IR[4]); b.ball(54, 9, 4, 4, PAL.gold, { d: 0 });
      for (const [x, R] of [[24, PAL.copper], [84, PAL.copper]]) { b.line(x, 46, x, 52, IR[3]); b.poly([[x - 6, 53], [x + 6, 53], [x + 4, 66], [x - 4, 66]], IR[2]); b.rect(x - 3, 55, 6, 9, PAL.gold[4]); L.rect(x - 4, 54, 8, 11, PAL.gold[5]); }
      for (const [x, k] of [[36, 0], [46, 1], [56, 2], [66, 3]]) { b.line(x, 46, x, 56, IR[4]); if (k === 0) b.rect(x - 4, 56, 9, 5, IR[4]); else if (k === 1) { b.ball(x, 60, 4, 5, PAL.copper, { d: 0 }); } else if (k === 2) { b.line(x, 56, x + 3, 64, IR[5], 2); b.line(x, 56, x - 3, 64, IR[5], 2); } else b.ball(x, 61, 4, 4, IR, { d: 0 }); }
      counter(PAL.red, PAL.copper);
      b.rect(16, y1 - 46, 26, 14, IR[2]); b.rect(15, y1 - 47, 28, 3, IR[4]); for (let k = 0; k < 9; k++) b.rect(18 + k * 2.6, y1 - 42 + (k % 3), 2, 5, PAL.gold[3 + (k % 3)]); L.rect(17, y1 - 44, 24, 10, PAL.copper[4]); it(48, 'helm'); it(60, 'glassy'); it(70, 'glassr'); it(80, 'glassp'); it(88, 'glassb');
    } else if (com === 'vine') {   // 花の咲く木のアーチと、色とりどりの布
      for (const [a, d] of [[14, 1], [92, -1]]) { b.limb(a, y1, a + d * 2, 44, 7, WD); b.limb(a + d * 2, 46, a + d * 18, 20, 6, WD); }
      b.sag(18, 32, 92, 32, -20, WD[3], 6);
      Na.foliage(b, [[14, 30, 13], [32, 18, 15], [54, 13, 16], [76, 18, 15], [94, 30, 13], [44, 26, 10], [66, 26, 10]], PAL.leafD, 88); for (let k = 0; k < 18; k++) P_.flower(b, 6 + h2(k, 3, 5) * 96, 10 + h2(k, 4, 5) * 26, 1.7, [PAL.pink, PAL.honey, PAL.purple, PAL.cream][k & 3]);
      b.rect(18, 46, 72, 3, W_[4]); [PAL.pink, PAL.blue, PAL.honey, PAL.green, PAL.purple].forEach((R, k) => { const h = 20 + (k * 7) % 9; for (let y = 0; y < h; y++) for (let x = 0; x < 11; x++) b.set(21 + k * 14 + x, 48 + y, tone(y > h - 5 && y < h - 2 ? PAL.cream : R, U01(0.7 + Math.sin(x * 0.9) * 0.16 - x * 0.01), x, y, 0.3)); });
      for (const x of [17, 91]) { b.ball(x, 56, 5, 6, PAL.honey, { d: 0, lo: 0.5 }); L.ball(x, 56, 6, 7, PAL.gold, { d: 0, lo: 0.8 }); }
      counter(PAL.green, PAL.cream); for (let k = 0; k < 6; k++) { const R = [PAL.red, PAL.blue, PAL.honey, PAL.purple, PAL.teal, PAL.pink][k]; b.ball(20 + k * 9, y1 - 36, 5, 4, R, { d: 0, lo: 0.3 }); b.line(17 + k * 9, y1 - 37, 23 + k * 9, y1 - 35, R[2]); } it(78, 'plant'); it(88, 'thread');
    } else {                       // 蜂の巣のかたちの屋根と、蜜のびん
      post(x0 + 2, 44); post(x1 - 6, 44);
      for (let r = 0; r < 6; r++) { const hw = [14, 26, 36, 43, 48, 50][r], y = 6 + r * 7; for (let i = -hw; i < hw; i++) for (let j = 0; j < 8; j++) { const u = i / hw; if (Math.abs(u) > 0.96 && (j < 2 || j > 5)) continue; b.set(54 + i, y + j, tone(PAL.honey, U01(0.9 - u * 0.3 - j * 0.055 - (((i + r * 3) & 3) === 0 ? 0.1 : 0)), i, j, 0.3)); } }
      b.ball(54, 6, 5, 4, PAL.cream, { d: 0, lo: 0.5 }); b.poly([[46, 48], [46, 36], [54, 29], [62, 36], [62, 48]], C('#5a3020')); b.poly([[49, 48], [49, 38], [54, 33], [59, 38], [59, 48]], PAL.gold[4]); L.poly([[48, 48], [48, 37], [54, 31], [60, 37], [60, 48]], PAL.gold[5]);
      for (const [x, y] of [[26, 26], [84, 30], [72, 14]]) { b.ball(x, y, 3, 2.2, PAL.gold, { d: 0 }); b.rect(x, y - 1, 1, 3, PLUM); b.ell(x - 1, y - 3, 2, 1.4, WH); }
      for (const x of [26, 40, 68, 82]) { b.line(x, 48, x, 54, RO[2]); b.poly([[x, 53], [x + 5, 56], [x + 5, 62], [x, 65], [x - 5, 62], [x - 5, 56]], PAL.gold[3]); b.rect(x - 2, 56, 4, 5, PAL.gold[5]); L.poly([[x, 52], [x + 6, 55], [x + 6, 63], [x, 66], [x - 6, 63], [x - 6, 55]], PAL.gold[5]); }
      counter(PAL.honey, PAL.cream); ['jar', 'jar', 'candle', 'jar', 'bread', 'candle', 'jar', 'cheese'].forEach((k, i) => it(16 + i * 9.6, k));
    }
    return { c: b.outline(PLUM).canvas(), lit: L.canvas(), ax: 54, ay: 110 };
  });

  // 吊り提灯（色ちがい）と空の灯り
  const bulb = (n) => get('blb' + n, () => { const R = [PAL.gold, PAL.pink, PAL.teal, PAL.green, PAL.copper][n % 5], b = new Buf(16, 20); b.rect(5, 1, 6, 3, W_[2]); if (n % 2) b.ball(8, 9, 5.4, 5.4, R, { d: 0, lo: 0.6 }); else { b.ball(8, 9, 4.6, 6, R, { d: 0, lo: 0.6 }); b.rect(4, 7, 9, 1, R[3]); b.rect(4, 11, 9, 1, R[3]); } b.rect(6, 6, 2, 3, WH); b.rect(7, 15, 2, 3, R[3]); return b.outline(PLUM).canvas(); });
  const skylan = (n) => get('sky' + n, () => { const b = new Buf(20, 26), R = [PAL.gold, PAL.copper, PAL.pink][n % 3]; b.poly([[4, 5], [10, 1], [16, 5], [15, 20], [5, 20]], (x, y) => tone(R, U01(0.55 + (y - 2) * 0.026), x, y, 0.5)); b.rect(5, 20, 10, 2, W_[2]); b.rect(8, 21, 4, 3, PAL.gold[5]); return b.outline(C('#7a2c38')).canvas(); });
  // 柱の旗と灯り
  const flag = (com, f) => get('flg' + com + f, () => { const R = { fish: PAL.blue, fire: PAL.copper, vine: PAL.green, bee: PAL.honey }[com], b = new Buf(40, 34); for (let i = 0; i < 32; i++) { const o = Math.sin(i * 0.26 - f / 6 * 6.283) * (i / 32) * 4; for (let j = 0; j < 22; j++) { if (i > 25 && Math.abs(j - 11) < (i - 25) * 1.6) continue; const e = j < 3 || j > 18; b.set(2 + i, 6 + j + o, e ? PAL.cream[Math.cos(i * 0.26 - f / 6 * 6.283) > 0 ? 4 : 3] : R[Math.cos(i * 0.26 - f / 6 * 6.283) > 0.1 ? 4 : 3]); } } const y = Math.round(17 + Math.sin(3.4 - f / 6 * 6.283) * 1.4); const w = WH; if (com === 'fish') { b.ell(14, y, 6, 3, w); b.poly([[19, y], [24, y - 4], [24, y + 4]], w); } else if (com === 'fire') { b.poly([[14, y - 8], [20, y + 1], [14, y + 7], [8, y + 1]], w); b.ell(14, y + 2, 2.4, 3, R[3]); } else if (com === 'vine') { b.poly([[14, y - 8], [20, y], [14, y + 7], [8, y]], w); b.line(14, y - 5, 14, y + 8, R[2]); } else b.poly([[14, y - 7], [20, y - 3], [20, y + 3], [14, y + 7], [8, y + 3], [8, y - 3]], w); return b.outline(PLUM).canvas(); });
  // 夜市の夜だけ立つ高い柱と、柱から柱へ渡す飾り（綱・三角の旗・電球）。f はゆれのコマ
  const mast = () => get('mast', () => { const b = new Buf(30, 212); for (let y = 14; y < 210; y++) for (let x = 0; x < 6; x++) { const s = ((y + x * 2) >> 3) & 1; b.set(12 + x, y, (s ? PAL.red : PAL.cream)[x < 1 ? 4 : x < 4 ? 3 : 2]); } b.ball(15, 9, 5, 5, PAL.gold, {}); b.rect(5, 16, 20, 3, W_[4]); b.rect(5, 18, 20, 1, W_[2]); b.rect(8, 206, 14, 5, PAL.stone[3]); b.rect(8, 206, 14, 1, PAL.stone[5]); return b.outline(PLUM).canvas(); });
  const garland = (w, f) => get('gar' + w + '_' + f, () => {
    const b = new Buf(w, 74), F = [PAL.red, PAL.gold, PAL.teal, PAL.pink, PAL.blue, PAL.green], y0 = (x) => 3 + Math.sin(Math.PI * x / w) * (34 + f * 2);
    for (let x = 0; x < w; x++) b.rect(x, y0(x), 1, 2, PAL.rope[1]);
    for (let k = 0, x = 9; x < w - 8; k++, x += 10) { const y = Math.round(y0(x)) + 2; if (k % 3 === 1) { b.rect(x - 1, y, 3, 2, W_[2]); b.ball(x + 0.5, y + 6, 4, 4.4, PAL.gold, { d: 0, lo: 0.75 }); b.rect(x - 1, y + 4, 2, 3, WH); } else { const c = F[(k * 5 + w) % 6], l = ((f + k) & 1); b.poly([[x - 4, y], [x + 4, y], [x + l, y + 10]], c[3]); b.poly([[x - 4, y], [x, y], [x + l - 1, y + 9]], c[4]); } }
    return b.outline(PLUM).canvas();
  });
  const poleLamp = (lit) => get('plp' + lit, () => { const b = new Buf(24, 32); b.line(12, 0, 12, 6, IR[3]); b.poly([[4, 10], [12, 4], [20, 10]], IR[2]); b.rect(4, 10, 16, 2, IR[4]); for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) b.set(5 + x, 12 + y, lit ? tone(PAL.gold, U01(1 - Math.hypot(x - 6.5, y - 7) / 13), x, y, 0.4) : tone([C('#4a3e58'), C('#64587a'), C('#8078a0')], U01(0.7 - x / 20), x, y, 0.4)); for (const x of [5, 11, 18]) b.rect(x, 12, 1, 14, IR[2]); b.rect(4, 26, 16, 3, IR[3]); return b.outline(PLUM).canvas(); });

  // 風見の回る羽
  const rotor = (f) => get('rot' + f, () => { const b = new Buf(52, 52), c = 26; for (let k = 0; k < 8; k++) { const a = (k + f / 8 * 2) * Math.PI / 4, a2 = a + 0.62, R = [PAL.red, PAL.cream, PAL.teal, PAL.honey][k & 3]; b.poly([[c, c], [c + Math.cos(a) * 22, c + Math.sin(a) * 22], [c + Math.cos(a2) * 15, c + Math.sin(a2) * 15]], R[4]); b.line(c, c, c + Math.cos(a) * 22, c + Math.sin(a) * 22, R[2]); } b.ball(c, c, 4, 4, PAL.gold, { d: 0 }); return b.outline(PLUM).canvas(); });

  // ---------------- 生き物・粒子 ----------------
  const gull = (f) => get('gull' + f, () => { const b = new Buf(34, 26); b.poly([[8, 13], [20, 10], [27, 12], [20, 16], [12, 16]], WH); b.rect(12, 15, 8, 1, C('#b8c4dc')); b.ball(25, 11, 3, 2.6, [C('#c8d0e4'), WH, WH], { d: 0 }); b.rect(28, 11, 3, 2, PAL.gold[3]); b.set(26, 10, PLUM); const up = [[14, 12, 9, 1], [14, 12, 7, 6], [14, 14, 9, 22], [14, 13, 6, 17]][f]; b.poly([[up[0] - 2, up[1]], [up[0] + 6, up[1]], [up[2], up[3]]], C('#dfe6f4')); b.line(up[2], up[3], up[2] + 2, up[3] + (f === 2 || f === 3 ? -3 : 3), C('#50506c'), 2); return b.outline(C('#4a4a78')).canvas(); });
  const butterfly = (n, f) => get('btf' + n + f, () => { const b = new Buf(14, 12), R = [PAL.honey, PAL.pink, PAL.blue, PAL.cream][n & 3]; if (f) { b.ell(4, 4, 3.4, 3, R[4]); b.ell(9, 4, 3.4, 3, R[4]); b.ell(4.6, 8, 2, 1.8, R[3]); b.ell(8.6, 8, 2, 1.8, R[3]); b.set(3, 4, WH); b.set(10, 4, WH); } else { b.ell(6.6, 3.6, 1.6, 3.2, R[4]); b.ell(6.6, 7.6, 1.2, 2, R[3]); } b.rect(6, 3, 1, 6, PLUM); return b.canvas(); });
  const bee = (f) => get('bee' + f, () => { const b = new Buf(12, 10); b.ball(6, 6, 3.6, 2.6, PAL.gold, { d: 0, lo: 0.4 }); b.rect(5, 4, 1, 5, PLUM); b.rect(7, 4, 1, 5, PLUM); b.ell(5, f ? 2 : 3, 2.4, f ? 1.8 : 1, C('#e8f4ff')); b.set(9, 5, PLUM); return b.canvas(); });
  const swimmer = (n, f) => get('swm' + n + f, () => { const b = new Buf(34, 22), R = [PAL.blue, PAL.copper, PAL.pink, PAL.teal, PAL.gold][n % 5]; b.ball(19, 11, 9, 5 + (n % 2) * 1.6, R, { d: 0.1, lo: 0.3 }); b.poly([[11, 11], [3 + f, 5], [5 + f, 11], [3 + f, 17]], R[3]); b.poly([[15, 6], [21, 2], [23, 7]], R[4]); b.line(17, 13, 20, 13 + f, R[2], 2); b.rect(24, 9, 2, 2, WH); b.set(25, 9, PLUM); if (n % 2) { b.rect(17, 7, 2, 9, WH); } return b.outline(C('#12305c')).canvas(); });
  // もくもくの煙（大きさ4・色4）
  const PUF = { d: ['#4a4258', '#6a6076', '#8c8296', '#b0a8b4'], w: ['#8c86a4', '#b4b0c4', '#d8d4e0', '#f6f2f2'], s: ['#7a5a58', '#a08078', '#c4a698', '#e6d0bc'], g: ['#a89478', '#c8b494', '#e4d4b4', '#fbf2d8'] };
  const puff = (k, n) => get('pf' + k + n, () => { const r = 4 + n * 3.2, S_ = Math.ceil(r * 2.6) + 2, b = new Buf(S_, S_), R = (PUF[k] || PUF.d).map(C), c = S_ / 2; for (const [a, q, m] of [[0, 0, 1], [-0.62, 0.2, 0.7], [0.6, 0.24, 0.66], [0.1, -0.5, 0.72], [-0.3, 0.55, 0.5]]) b.ball(c + a * r, c + q * r, r * m, r * m * 0.94, R, { d: 0.9, lo: 0.1 }); return b.canvas(); });
  // 炎（揺れる6枚）
  const FL = ['#fff6c4', '#ffdc6c', '#ffa838', '#f4682c', '#c03838'].map(C);
  const flame = (n, f) => get('flm' + n + f, () => { const w = [12, 20, 32][n], h = [18, 30, 46][n], b = new Buf(w + 6, h + 4), cx = w / 2 + 3, ph = f / 6 * 6.283; b.fn(0, 0, w + 6, h + 4, (x, y) => { const t = (h + 2 - y) / h; if (t < 0 || t > 1.02) return 0; const sw = Math.sin(ph + t * 5) * t * w * 0.13, base = Math.sin(Math.min(1, (t + 0.13) * 1.05) * Math.PI) ** 0.75 * (1 - t * 0.42) * w * 0.5 * (0.93 + Math.sin(ph * 2 + t * 9) * 0.08), d = Math.abs(x + 0.5 - cx - sw) / Math.max(0.6, base); if (d > 1) return 0; const q = d * 0.62 + t * 0.62; return FL[q < 0.3 ? 0 : q < 0.5 ? 1 : q < 0.76 ? 2 : q < 1 ? 3 : 4]; }); return b.canvas(); });
  // 海藻（ゆれる4枚）
  const weed = (v, f) => get('wed' + v + f, () => { const h = 40 + (v % 3) * 18, b = new Buf(30, h + 4), R = v & 1 ? PAL.leafD : PAL.teal; for (let k = 0; k < 4; k++) { const L_ = h * (0.6 + h2(v, k, 3) * 0.4); for (let y = 0; y < L_; y++) { const u = y / L_, x = 6 + k * 6 + Math.sin(u * 4 + f / 4 * 6.283 + k) * u * 4; b.rect(x, h + 3 - y, 3 - u * 1.6, 1, R[u > 0.85 ? 4 : u > 0.4 ? 3 : 2]); if (y % 7 === 3) b.ell(x + (y % 2 ? 3 : -1), h + 3 - y, 2.4, 1.2, R[3]); } } return b.canvas(); });
  const coral = (v) => get('crl' + v, () => { const b = new Buf(40, 34), R = [PAL.pink, PAL.copper, PAL.purple][v % 3]; for (const [x0, a, l] of [[20, -1.57, 20], [20, -2.1, 18], [20, -1.05, 18], [16, -2.5, 12], [24, -0.7, 12]]) { const x = x0 + Math.cos(a) * l, y = 32 + Math.sin(a) * l; b.limb(x0, 32, x, y, 4, R); b.ball(x, y, 3, 3, R, { d: 0, lo: 0.5 }); } return b.outline(C('#14305c')).canvas(); });
  // 札（まだ見に行っていない新しいふみあと）
  const sign = (com, done) => get('sgn' + com + done, () => { const b = new Buf(36, 50), R = { fish: PAL.blue, fire: PAL.copper, vine: PAL.green, bee: PAL.honey }[com] || PAL.cream, Q = done ? PAL.woodG.concat(PAL.woodG[5]) : W_; b.rect(15, 20, 5, 28, Q[3]); b.rect(15, 20, 2, 28, Q[5]); b.rect(3, 3, 30, 22, Q[4]); b.rect(3, 3, 30, 2, Q[6]); b.rect(3, 23, 30, 2, Q[2]); b.rect(5, 6, 26, 16, done ? PAL.cream[1] : PAL.cream[4]); for (const [x, y] of [[9, 12], [18, 9]]) { b.ell(x + 3, y + 3, 2.6, 4, Q[2]); b.set(x + 1, y - 2, Q[2]); b.set(x + 3, y - 3, Q[2]); b.set(x + 5, y - 2, Q[2]); } b.rect(26, 1, 6, 8, R[3]); b.rect(26, 1, 6, 2, R[4]); b.poly([[26, 9], [29, 7], [32, 9], [32, 12], [29, 10], [26, 12]], R[3]); return b.outline(PLUM).canvas(); });
  // 吹き出し
  const balloon = (k) => get('bln' + k, () => { const b = new Buf(36, 42), f = k ? C('#2c3a44') : C('#fffaf0'), e = k ? C('#f4eeda') : PLUM; b.rect(4, 2, 28, 30, f); b.rect(2, 4, 32, 26, f); b.rect(3, 3, 30, 28, f); if (k) { b.ell(12, 35, 3, 2.4, f); b.ell(8, 40, 1.6, 1.4, f); } else b.poly([[8, 31], [17, 31], [8, 39]], f); if (!k) b.rect(3, 28, 30, 2, C('#efe0c4')); return b.outline(e).canvas(); });

  // きらめき（建築・願いの成就）
  const twinkle = (n) => get('twk' + n, () => { const b = new Buf(18, 18), R = [PAL.gold, PAL.pink, PAL.teal][n % 3], r = 8; for (let k = -r; k <= r; k++) { const w = Math.max(0, 1.6 - Math.abs(k) * 0.24); b.rect(9 + k, 9 - w, 1, Math.max(1, w * 2), Math.abs(k) < 3 ? WH : R[4]); b.rect(9 - w, 9 + k, Math.max(1, w * 2), 1, Math.abs(k) < 3 ? WH : R[4]); } return b.canvas(); });

  FM.Art = { icon, cargo, stallArt, mast, garland, bulb, skylan, flag, poleLamp, rotor, gull, butterfly, bee, swimmer, puff, flame, weed, coral, sign, balloon, twinkle, IC };
})(typeof window !== 'undefined' ? window : globalThis);
