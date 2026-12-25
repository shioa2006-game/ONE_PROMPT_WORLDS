// ふみあと崖町 ― 道の絵（階段・はしご・橋・足場・滑車・トンネルの支え）
// 通れる場所や性能は world.js が決める。ここは見た目だけ。
// 「使われるほど暮らしの跡が残る」：マスごとの足あとの濃さ（tr.walk / tr.climb）から、板のすり減りを決める。
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, Wd = FM.World, X = FM.Px, Na = FM.Nature;
  const { C, Buf, mixC, dark, light, tone, h2, PAL, U01, halfOf } = X;
  const W = D.W, H = D.H, CS = D.CS, SEA = D.SEA;
  const PLUM = PAL.plum, W_ = PAL.wood, WD = PAL.woodD, WG = PAL.woodG, IR = PAL.iron, RO = PAL.rope, ST = PAL.stone;
  const R_ = (...a) => a.map(C);
  // 板の色：新しい木 → なじんだ木 → 踏まれて角のとれた木 → 飴色に光る木
  const FRESH = R_('#6a4030', '#9a6640', '#c08a50', '#dcac68', '#f0cc8a', '#fce6b4');
  const USED = R_('#4e2e30', '#7a4a36', '#a06a42', '#c08c54', '#d8ac72', '#ecca94');
  const WORN = R_('#3e2630', '#643c38', '#885844', '#a67854', '#c8a078', '#ead0a8');
  const AMBER = R_('#3a2030', '#5e3034', '#8a4a38', '#b06c42', '#e0a868', '#fce2b0');
  const PLK = [FRESH, USED, WORN, AMBER];

  const cache = new Map();
  const get = (key, fn) => { let c = cache.get(key); if (!c) { c = fn(); cache.set(key, c); } return c; };
  let lod = false;
  // 世界座標 (x,y) を左上にして描く
  function put(g, c, x, y) { if (lod) { const h = halfOf(c); g.drawImage(h, x, y); } else g.drawImage(c, x, y, c.width / 2, c.height / 2); }
  function putPart(g, c, sy, sh, x, y) { if (sh <= 0) return; if (lod) { const h = halfOf(c); const a = Math.min(h.height, sh / 2); g.drawImage(h, 0, sy / 2, h.width, a, x, y, h.width, a); } else g.drawImage(c, 0, sy, c.width, sh, x, y, c.width / 2, sh / 2); }

  // すり減りの段（0〜3）。値は「そのマスを通った回数」なので、長い橋だけ早く古びることはない
  function wear(S, i) { const v = S.tr.walk[i] + S.tr.climb[i]; return v < 5 ? 0 : v < 22 ? 1 : v < 70 ? 2 : 3; }

  // ---------------- 階段 ----------------
  // 1マスの絵：斜めの桁・4段の踏み板・手すり。左上の余白は (10, 40)
  function stairCell(d, v, wr, post, end) {
    return get('st' + d + v + wr + post + end, () => {
      const b = new Buf(56, 96), ox = 12, oy = 42, P = PLK[wr];
      const fx = (x, w) => d > 0 ? ox + x : ox + 32 - x - (w || 1);
      const px = (x, y, w, h, c) => b.rect(fx(x, w), oy + y, w, h, c);
      // うしろの手すり
      for (let i = -4; i < 36; i++) { const y = 4 - i; const Y = Math.round(y); px(i, Y - 4, 1, 1, W_[6]); px(i, Y - 3, 1, 2, W_[4]); px(i, Y - 1, 1, 1, W_[1]); }
      for (const q of [3, 11, 19, 27]) { px(q, 8 - q, 2, 16, WD[4]); px(q + 1, 8 - q, 1, 16, WD[2]); }
      if (post) { px(14, -22, 6, 38, W_[3]); px(14, -22, 1, 38, W_[5]); px(19, -22, 1, 38, W_[1]); px(13, -25, 8, 4, W_[4]); px(13, -25, 8, 1, W_[6]); px(13, -21, 8, 1, W_[1]); }
      // 桁（太い斜めの梁）と金具
      for (let i = -3; i < 35; i++) { const y = 31 - i; px(i, y, 1, 13, WD[2]); px(i, y, 1, 2, WD[4]); px(i, y + 2, 1, 1, WD[3]); px(i, y + 11, 1, 2, WD[0]); if ((i + 40) % 9 === 0) px(i, y + 5, 1, 3, WD[1]); }
      for (const q of [6, 24]) { const y = 31 - q + 5; px(q, y, 3, 3, IR[3]); px(q, y, 1, 1, IR[5]); }
      // 踏み板
      for (let s = 0; s < 4; s++) {
        const x = s * 8 - 2, y = 24 - s * 8, k = h2(s, v, 3);
        px(x + 1, y + 5, 9, 4, WD[0]);
        px(x, y, 12, 5, P[3]); px(x, y, 12, 2, P[4]); px(x, y + 4, 12, 1, P[1]); px(x, y, 1, 5, P[2]); px(x + 11, y, 1, 5, P[2]);
        px(x + 3 + (k * 4 | 0), y + 2, 3, 1, P[2]);
        if (wr >= 1) px(x + 3, y, 6, 1, P[5]);
        if (wr >= 2) { px(x + 2, y, 8, 2, P[5]); px(x + 4, y + 2, 4, 1, P[4]); b.clear(fx(x, 1), oy + y, 1, 1); }
        if (wr >= 3 && k < 0.3) { px(x + 1, y + 1, 5, 3, PAL.woodG[4]); px(x + 1, y + 1, 1, 1, IR[4]); px(x + 5, y + 3, 1, 1, IR[4]); }   // 打ち直した板
      }
      if (post && wr >= 3) { px(12, -12, 10, 3, [PAL.red, PAL.blue, PAL.honey, PAL.green][v & 3][3]); px(12, -9, 3, 7, [PAL.red, PAL.blue, PAL.honey, PAL.green][v & 3][4]); }
      if (post && wr < 1 && v === 1) { px(13, -13, 8, 2, RO[3]); px(13, -11, 8, 1, RO[1]); }
      return b.outline(PLUM).canvas();
    });
  }
  // 支柱（長い一本を作っておき、いる長さだけ使う）
  function pillar(kind) {
    return get('pl' + kind, () => {
      const w = kind === 'pier' ? 14 : 12, b = new Buf(w, 420), R = kind === 'pier' ? WG : WD;
      for (let y = 0; y < 420; y++) for (let x = 1; x < w - 1; x++) { let v = 0.84 - x / w * 0.7; if (h2(x, y >> 3, 5) < 0.14) v -= 0.18; b.set(x, y, tone(R, U01(v), x, y, 0)); }
      for (let y = 0; y < 420; y++) { b.set(0, y, PLUM); b.set(w - 1, y, PLUM); }
      for (let y = 26; y < 420; y += 56) { b.rect(0, y, w, 5, RO[3]); b.rect(0, y + 1, w, 1, RO[4]); b.rect(0, y + 4, w, 1, RO[1]); }
      return b.canvas();
    });
  }
  function brace(len, dir) {   // 斜めの支え（len マス）
    return get('br' + len + dir, () => { const n = Math.round(len * 32), b = new Buf(n + 10, n + 14); const x0 = dir > 0 ? 4 : n + 4, x1 = dir > 0 ? n + 4 : 4; b.limb(x0, 4, x1, n + 6, 7, WD); for (let k = 1; k < 3; k++) { const t = k / 3; b.rect(x0 + (x1 - x0) * t - 3, 4 + (n + 2) * t - 3, 7, 5, RO[3]); } return b.outline(PLUM).canvas(); });
  }

  // ---------------- 床板（橋・足場・桟橋） ----------------
  function deckCell(kind, v, wr) {   // 左上は、マスの左・床の高さより 4 ドット上
    return get('dk' + kind + v + wr, () => {
      const b = new Buf(36, 26), ox = 2, P = PLK[wr];
      if (kind === 'branch') { for (let i = 0; i < 32; i++) { const y = 5 + Math.sin(i * 0.2 + v) * 0.8; for (let j = 0; j < 9; j++) b.set(ox + i, y + j, tone(WD, U01(0.86 - j * 0.1 + (h2(i >> 2, j, v) - 0.5) * 0.2), i, j, 0)); } for (let k = 0; k < 6; k++) { b.ell(ox + 3 + k * 5, 5 - (k & 1), 3, 2, PAL.leafD[3 + (k & 1)]); } return b.outline(PLUM).canvas(); }
      b.rect(ox, 11, 32, 6, WD[2]); b.rect(ox, 11, 32, 1, WD[0]); b.rect(ox, 13, 32, 1, WD[3]); b.rect(ox, 16, 32, 1, WD[0]);
      for (let k = 0; k < 4; k++) {
        const x = ox + k * 8, q = h2(k, v, 11), y = 4;
        b.rect(x, y, 8, 7, P[q < 0.3 ? 2 : 3]); b.rect(x, y, 7, 2, P[4]); b.rect(x + 7, y, 1, 7, P[0]); b.rect(x, y + 6, 8, 1, P[1]); b.set(x + 2, y + 3, P[1]); b.set(x + 5, y + 3, P[1]); if (q > 0.6) b.rect(x + 2, y + 4, 4, 1, P[2]);
        if (wr >= 1) b.rect(x + 1, y, 5, 1, P[5]); if (wr >= 2) b.rect(x, y, 7, 2, P[5]); if (wr >= 3 && q > 0.8) { b.rect(x, y + 2, 7, 4, WG[4]); b.set(x + 1, y + 3, IR[5]); b.set(x + 5, y + 3, IR[5]); }
      }
      if (kind === 'bridge') { b.rect(ox, 17, 32, 2, RO[2]); for (let k = 0; k < 4; k++) b.rect(ox + 2 + k * 8, 15, 3, 5, RO[3]); }
      if (kind === 'pier' && v === 1) { b.line(ox + 20, 17, ox + 20, 24, RO[2]); b.line(ox + 26, 17, ox + 26, 22, RO[2]); }
      return b.outline(PLUM).canvas();
    });
  }
  // 橋ぜんたいの綱と柱：n マス
  function bridgeRig(n) {
    return get('rig' + n, () => {
      const L = n * 32, m = 36, b = new Buf(L + m * 2, 116), yd = 90, x0 = m, x1 = m + L, top = yd - 58;
      const sagTop = (x) => { const t = (x - x0) / L, d = Math.min(42, 14 + n * 3); return top + 6 + 4 * d * t * (1 - t); };
      for (let x = x0; x <= x1; x++) { const y = Math.round(sagTop(x)); b.rect(x, y, 1, 3, x % 4 < 2 ? RO[3] : RO[2]); b.set(x, y, RO[4]); if ((x - x0) % 16 === 8) for (let q = y + 3; q < yd; q++) b.set(x, q, RO[q % 6 === 0 ? 4 : 2]); }
      for (let x = x0; x <= x1; x++) { const y = Math.round(yd - 17 + Math.sin(((x - x0) % 64) / 64 * Math.PI) * 3); b.set(x, y, RO[4]); b.set(x, y + 1, RO[2]); }
      for (const [x, s] of [[x0 + 3, -1], [x1 - 3, 1]]) {
        b.line(x, top + 6, x + s * 30, yd + 8, RO[2], 3); b.line(x, top + 6, x + s * 30, yd + 8, RO[4]);
        b.rect(x - 4, top, 9, yd - top + 14, W_[3]); b.rect(x - 4, top, 2, yd - top + 14, W_[5]); b.rect(x + 3, top, 2, yd - top + 14, W_[1]); for (let y = top + 12; y < yd; y += 13) b.rect(x - 2, y, 4, 1, W_[2]);
        b.rect(x - 7, top - 5, 15, 6, W_[4]); b.rect(x - 7, top - 5, 15, 1, W_[6]); b.ball(x, top - 8, 4, 4, PAL.gold, { d: 0 }); b.rect(x - 5, top + 5, 11, 5, RO[3]); b.rect(x - 5, top + 9, 11, 1, RO[1]); b.rect(x - 6, yd - 4, 13, 4, IR[3]); b.rect(x - 6, yd - 4, 13, 1, IR[5]);
        b.rect(x + s * 30 - 4, yd + 2, 9, 7, ST[3]); b.rect(x + s * 30 - 4, yd + 2, 9, 2, ST[5]);
        const F = s < 0 ? PAL.red : PAL.blue; for (let i = 0; i < 11; i++) b.rect(x + s * (5 + i), top + 1 + i * 0.3, 1, 9 - i * 0.7, F[i % 3 ? 3 : 4]);
      }
      return b.outline(PLUM).canvas();
    });
  }
  // 足場・桟橋の手すり
  function railRig(n, kind, sd) {
    return get('rail' + n + kind + (sd & 3), () => {
      const L = n * 32, m = 8, b = new Buf(L + m * 2, 60), yd = 44, st = n < 2 ? 32 : 64;
      const ps = []; for (let x = 0; x < L; x += st) ps.push(x); ps.push(L);
      for (let k = 0; k < ps.length - 1; k++) for (let x = ps[k]; x < ps[k + 1]; x++) {
        const t = (x - ps[k]) / (ps[k + 1] - ps[k]);
        if (kind === 'pier') { const y = Math.round(yd - 19 + 4 * 5 * t * (1 - t)); b.rect(m + x, y, 1, 2, x % 5 < 2 ? RO[4] : RO[3]); b.set(m + x, y + 2, RO[1]); }
        else { b.set(m + x, yd - 22, W_[6]); b.rect(m + x, yd - 21, 1, 2, W_[4]); b.set(m + x, yd - 19, W_[1]); if (x % 8 === 4) b.rect(m + x, yd - 18, 2, 18, WD[4]); }
      }
      ps.forEach((x, k) => { const X1 = Math.min(m + x, m + L - 3) - (k ? 2 : 0); b.rect(X1, yd - 27, 5, 27, W_[3]); b.rect(X1, yd - 27, 1, 27, W_[5]); b.rect(X1 + 4, yd - 27, 1, 27, W_[1]); b.rect(X1 - 1, yd - 29, 7, 3, W_[5]); if (kind === 'pier' && k % 2 === 0) { b.ball(X1 + 2, yd - 12, 4, 4, k % 4 ? PAL.red : PAL.cream, { d: 0 }); } });
      if (kind !== 'pier' && n >= 2) { const x = m + 18 + (sd % 3) * 8, F = [PAL.pink, PAL.honey, PAL.purple, PAL.red][sd & 3]; b.rect(x, yd - 17, 24, 6, W_[3]); b.rect(x, yd - 17, 24, 1, W_[5]); for (let k = 0; k < 8; k++) { b.ell(x + 1 + k * 3, yd - 19 - (k & 1), 2, 2, PAL.leafD[2 + (k & 1)]); if (k % 2) FM.People.flower(b, x + 1 + k * 3, yd - 21, 1, F); } }
      return b.outline(PLUM).canvas();
    });
  }

  // ---------------- はしご ----------------
  function ladderCell(kind, v, wr, top, bot) {
    return get('ld' + kind + v + wr + (top ? 't' : '') + (bot ? 'b' : ''), () => {
      const b = new Buf(40, 60), ox = 4, oy = 18, P = kind === 'old' ? WG : PLK[wr];
      if (kind === 'rope') {
        for (const x of [6, 24]) for (let y = top ? -8 : 0; y < 32; y++) { const s = Math.round(Math.sin((y + v * 32) * 0.1) * 1.2); b.rect(ox + x + s, oy + y, 3, 1, (y >> 1) & 1 ? RO[3] : RO[2]); b.set(ox + x + s, oy + y, RO[4]); }
        for (let k = 0; k < 4; k++) { const y = 3 + k * 8, s = Math.round(Math.sin((y + v * 32) * 0.1) * 1.2), t = Math.round((h2(k, v, 7) - 0.5) * 2); b.line(ox + 4 + s, oy + y, ox + 28 + s, oy + y + t, P[1], 4); b.line(ox + 4 + s, oy + y, ox + 28 + s, oy + y + t, P[3], 2); b.line(ox + 5 + s, oy + y - 1, ox + 27 + s, oy + y + t - 1, P[4]); for (const x of [5, 23]) { b.rect(ox + x + s, oy + y - 2, 5, 5, RO[3]); b.rect(ox + x + s, oy + y - 2, 5, 1, RO[4]); } }
        if (top) { b.rect(ox - 1, oy - 10, 34, 5, W_[3]); b.rect(ox - 1, oy - 10, 34, 1, W_[5]); }
      } else {
        for (const x of [4, 23]) { const y0 = top ? -14 : 0, h = 32 - y0; b.rect(ox + x, oy + y0, 5, h, P[2]); b.rect(ox + x, oy + y0, 2, h, P[4]); b.rect(ox + x + 4, oy + y0, 1, h, P[1]); for (let y = y0 + 5; y < 32; y += 13) b.rect(ox + x + 2, oy + y, 1, 4, P[1]); }
        for (let k = 0; k < 4; k++) { const y = 2 + k * 8; if (kind === 'old' && h2(k, v, 9) < 0.12) continue; b.rect(ox + 7, oy + y, 18, 4, P[3]); b.rect(ox + 7, oy + y, 18, 1, P[5]); b.rect(ox + 7, oy + y + 3, 18, 1, P[1]); if (wr >= 1) b.rect(ox + 12, oy + y, 8, 2, P[5]); if (wr >= 3) b.rect(ox + 11, oy + y + 2, 10, 1, P[4]); }
        for (const x of [3, 22]) { b.rect(ox + x, oy + 9, 7, 5, RO[3]); b.rect(ox + x, oy + 9, 7, 1, RO[4]); b.rect(ox + x, oy + 13, 7, 1, RO[1]); }
        if (v % 2 === 0) for (const x of [0, 28]) { b.rect(ox + x, oy + 24, 5, 3, IR[3]); b.rect(ox + x, oy + 24, 5, 1, IR[5]); }
        if (top) for (const x of [3, 22]) { b.rect(ox + x, oy - 16, 7, 3, W_[5]); b.rect(ox + x + 1, oy - 4, 6, 3, IR[4]); }
        if (bot) { b.rect(ox + 1, oy + 28, 30, 4, WD[3]); b.rect(ox + 1, oy + 28, 30, 1, WD[5]); }
        if (wr >= 3 && top) b.ball(ox + 6, oy - 8, 3, 3, PAL.red, { d: 0 });
      }
      return b.outline(PLUM).canvas();
    });
  }

  // ---------------- 滑車のかご ----------------
  const liftTower = () => get('tower', () => {
    const b = new Buf(92, 96), cx = 46, g0 = 94;   // 下のふちがマスの上端
    b.limb(cx - 26, g0, cx - 12, 30, 6, W_); b.limb(cx + 26, g0, cx + 12, 30, 6, W_); b.limb(cx - 22, 74, cx + 22, 74, 4, WD); b.limb(cx - 20, 72, cx + 14, 44, 3, WD); b.limb(cx + 20, 72, cx - 14, 44, 3, WD);
    b.rect(cx - 30, 22, 60, 8, W_[3]); b.rect(cx - 30, 22, 60, 2, W_[5]); b.rect(cx - 30, 28, 60, 2, W_[1]); for (const x of [-24, 20]) { b.rect(cx + x, 24, 3, 3, IR[4]); }
    b.poly([[cx - 36, 22], [cx, 2], [cx + 36, 22]], (x, y) => { const r = Math.floor(y / 5), k = Math.floor((x + (r & 1) * 4) / 8); return y % 5 === 4 || (x + (r & 1) * 4) % 8 === 0 ? PAL.red[1] : tone(PAL.red, U01(0.7 - (x - cx) / 100 + (h2(k, r, 4) - 0.5) * 0.2), x, y, 0.3); }); b.line(cx - 36, 22, cx, 2, PAL.red[5]); b.ball(cx, 2, 3, 3, PAL.gold, { d: 0 });
    return b.outline(PLUM).canvas();
  });
  const wheel = (n) => get('wheel' + n, () => {
    const b = new Buf(38, 38), c = 19, a0 = n / 6 * (Math.PI / 3);
    b.ell(c, c, 16, 16, WD[2]); b.ell(c, c, 15, 15, W_[4]); b.ell(c, c, 11, 11, 0); for (let y = 0; y < 38; y++) for (let x = 0; x < 38; x++) if (Math.hypot(x - c, y - c) < 11) b.d[y * 38 + x] = 0;
    for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; b.line(c, c, c + Math.cos(a) * 14, c + Math.sin(a) * 14, W_[3], 3); b.line(c, c, c + Math.cos(a) * 14, c + Math.sin(a) * 14, W_[5]); b.rect(c + Math.cos(a + 0.5) * 16 - 2, c + Math.sin(a + 0.5) * 16 - 2, 4, 4, IR[3]); }
    b.ball(c, c, 4, 4, PAL.gold, { d: 0 }); return b.outline(PLUM).canvas();
  });
  const gear = (n) => get('gear' + n, () => { const b = new Buf(24, 24), c = 12; for (let k = 0; k < 8; k++) { const a = n / 4 * (Math.PI / 4) + k * Math.PI / 4; b.rect(c + Math.cos(a) * 8 - 2, c + Math.sin(a) * 8 - 2, 4, 4, PAL.copper[3]); } b.ball(c, c, 8, 8, PAL.copper, { d: 0, lo: 0.2 }); b.ell(c, c, 3, 3, IR[1]); return b.outline(PLUM).canvas(); });
  const basket = () => get('basket', () => {   // かごの床は下から 6 ドット
    const b = new Buf(44, 74), x0 = 5, w = 34, y1 = 70;
    b.line(22, 2, x0 + 2, 22, RO[3], 2); b.line(22, 2, x0 + w - 3, 22, RO[3], 2); b.ball(22, 3, 3, 3, IR, { d: 0, lo: 0.4 });
    for (const x of [x0, x0 + w - 4]) { b.rect(x, 20, 4, y1 - 20, W_[3]); b.rect(x, 20, 1, y1 - 20, W_[5]); } b.rect(x0, 20, w, 3, W_[4]); b.rect(x0, 20, w, 1, W_[6]);
    b.rect(x0 - 1, y1 - 3, w + 2, 6, W_[3]); b.rect(x0 - 1, y1 - 3, w + 2, 1, W_[6]); b.rect(x0 - 1, y1 + 2, w + 2, 1, W_[1]);
    return b.outline(PLUM).canvas();
  });
  const basketFront = () => get('basketF', () => { const b = new Buf(44, 30); for (let y = 8; y < 22; y++) for (let x = 0; x < 34; x++) b.set(5 + x, 4 + y, ((x >> 2) + (y >> 2)) & 1 ? RO[3 - ((y & 3) === 3 ? 1 : 0)] : RO[2 - ((x & 3) === 3 ? 1 : 0)]); b.rect(4, 9, 36, 4, W_[4]); b.rect(4, 9, 36, 1, W_[6]); b.rect(4, 24, 36, 3, W_[2]); return b.outline(PLUM).canvas(); });
  const railL = () => get('liftrail', () => { const b = new Buf(8, 420); for (let y = 0; y < 420; y++) { b.set(1, y, PLUM); b.set(2, y, WD[5]); b.set(3, y, WD[4]); b.set(4, y, WD[2]); b.set(5, y, PLUM); if (y % 48 < 6) b.rect(0, y, 8, 1, y % 48 === 0 ? IR[5] : IR[3]); } return b.canvas(); });
  const weight = () => get('weight', () => { const b = new Buf(18, 26); b.line(9, 0, 9, 6, RO[3]); b.ball(9, 15, 7, 9, ST, { d: 0.2 }); b.rect(1, 12, 16, 3, RO[3]); b.rect(1, 12, 16, 1, RO[4]); return b.outline(PLUM).canvas(); });
  const station = () => get('station', () => { const b = new Buf(72, 44), y = 32; b.rect(4, y, 64, 8, W_[3]); b.rect(4, y, 64, 2, W_[5]); b.rect(4, y + 7, 64, 1, W_[1]); for (let x = 12; x < 66; x += 9) b.rect(x, y + 2, 1, 5, W_[1]); b.rect(56, 10, 10, 22, WD[3]); b.rect(56, 10, 10, 2, WD[5]); b.ball(61, 18, 6, 6, RO, { d: 0.4 }); b.ball(61, 18, 2, 2, IR, { d: 0 }); b.line(61, 18, 68, 12, IR[4], 2); return b.outline(PLUM).canvas(); });

  // ---------------- トンネルの支え ----------------
  const lintel = (v) => get('lin' + v, () => { const b = new Buf(36, 14), ox = 2; for (let i = 0; i < 32; i++) for (let j = 0; j < 7; j++) b.set(ox + i, 1 + j, j === 0 ? WD[5] : j > 5 ? WD[0] : (h2((i + v * 32) >> 2, j, 3) < 0.25 ? WD[2] : WD[3])); if (v === 1) { b.rect(ox + 12, 0, 6, 9, IR[2]); b.rect(ox + 12, 0, 6, 1, IR[4]); } return b.outline(PLUM).canvas(); });
  const prop = () => get('dprop', () => { const b = new Buf(14, 260); b.rect(2, 0, 8, 260, WD[3]); b.rect(2, 0, 2, 260, WD[5]); b.rect(9, 0, 1, 260, WD[1]); for (let y = 10; y < 260; y += 17) b.rect(5, y, 2, 6, WD[2]); return b.outline(PLUM).canvas(); });
  const propFoot = () => get('dfoot', () => { const b = new Buf(18, 10); b.rect(1, 2, 15, 7, ST[2]); b.rect(1, 2, 15, 2, ST[4]); return b.outline(PLUM).canvas(); });

  function groundBelow(w, x, y, max) { for (let k = 1; k <= max; k++) { if (y + k >= H) return -1; if (Wd.solidAt(w, x, y + k)) return y + k; } return -1; }
  function bbox(cells) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of cells) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; }

  // 一つの道を描く。lp: 滑車のかごの位置を返す関数。part: 'back' | 'front'（かごの手前側）
  function draw(g, S, kind, cells, s, o) {
    o = o || {}; lod = !!o.lod;
    const w = S.w, W1 = (x, y) => o.ghost ? 0 : wear(S, y * W + x), sid = (s && s.id) || 0;
    if (kind === 'stairs') {
      const d = s.dir || 1;
      for (let k = 0; k < cells.length; k++) {
        const [x, y] = cells[k];
        if (k % 3 === 0 || k === cells.length - 1) { const gy = groundBelow(w, x, y, 11); if (gy > 0) { const X1 = x * CS + 5, Y1 = y * CS + 14; putPart(g, pillar('p'), 0, (gy * CS - Y1) * 2, X1, Y1); put(g, propFoot(), X1 - 2, gy * CS - 4); } else if (k === 0 && cells.length > 3) put(g, brace(1, d), x * CS + (d > 0 ? 8 : -16), y * CS + 14); }
      }
      for (let k = 0; k < cells.length; k++) { const [x, y] = cells[k]; const c = stairCell(d, (x * 7 + y) & 3, W1(x, y), k % 2 === 0 || k === cells.length - 1 ? 1 : 0, 0), X1 = x * CS - 6, Y1 = y * CS - 21; if (Wd.solidAt(w, x, y + 1)) { putPart(g, c, 0, 75, X1, Y1); put(g, propFoot(), x * CS + (d > 0 ? -1 : 9), (y + 1) * CS - 4); } else put(g, c, X1, Y1); }   // 地面に着くところで桁を止め、石の台で受ける
      if (s.land) for (const c of s.land) deck(g, S, c[0], c[1], 'land', w, W1);
      return;
    }
    if (kind === 'ladder') {
      const kd = s.rope ? 'rope' : s.old ? 'old' : 'wood';
      for (let k = 0; k < cells.length; k++) { const [x, y] = cells[k]; put(g, ladderCell(kd, y & 1, s.old ? 0 : W1(x, y), k === 0, k === cells.length - 1), x * CS - 2, y * CS - 9); }
      return;
    }
    if (kind === 'plat') {
      const b = bbox(cells), span = s.span || (s.pier ? 'pier' : s.branch ? 'branch' : 'terrace'), y = b[1], n = b[2] - b[0] + 1, kd = s.pier ? 'pier' : s.branch ? 'branch' : span === 'bridge' ? 'bridge' : 'terrace';
      if (kd === 'terrace') {
        const L = Wd.solidAt(w, b[0] - 1, y) || Wd.solidAt(w, b[0] - 1, y + 1), Rr = Wd.solidAt(w, b[2] + 1, y) || Wd.solidAt(w, b[2] + 1, y + 1), ln = Math.min(2.5, Math.max(1, n * 0.75));
        if (L) put(g, brace(ln, -1), b[0] * CS - 2, y * CS + 19); if (Rr) put(g, brace(ln, 1), (b[2] + 1) * CS - ln * 16 - 2, y * CS + 19);
        for (let x = b[0]; x <= b[2]; x += 3) { const xx = L && !Rr ? b[2] - (x - b[0]) : x; const gy = groundBelow(w, xx, y, 7); if (gy > 0 && gy > y + 1) { putPart(g, pillar('p'), 0, (gy * CS - y * CS - 20) * 2, xx * CS + 5, y * CS + 20); put(g, propFoot(), xx * CS + 3, gy * CS - 4); } }
      }
      if (kd === 'bridge' && n >= 9) { for (let x = b[0] + 4; x < b[2] - 2; x += 5) { const gy = groundBelow(w, x, y, 9); if (gy > 0) { putPart(g, pillar('p'), 0, (gy * CS - y * CS - 20) * 2, x * CS + 5, y * CS + 20); put(g, propFoot(), x * CS + 3, gy * CS - 4); } } }
      if (kd === 'bridge') put(g, bridgeRig(n), b[0] * CS - 18, y * CS + 14 - 45); else if (kd === 'terrace' || kd === 'pier') put(g, railRig(n, kd, sid), b[0] * CS - 4, y * CS + 14 - 22);
      for (const [x, yy] of cells) deck(g, S, x, yy, kd, w, W1);
      return;
    }
    if (kind === 'lift') {
      const top = cells[0], bot = cells[cells.length - 1], X1 = top[0] * CS, yT = top[1] * CS, yB = (bot[1] + 1) * CS, by = o.basketY === undefined ? yB - 1 : o.basketY;
      if (o.part === 'front') { put(g, basketFront(), X1 + 8 - 11, by - 12); return; }
      for (const x of [-2, 14]) putPart(g, railL(), 0, Math.min(420, (yB - yT) * 2), X1 + x, yT); if ((yB - yT) * 2 > 420) for (const x of [-2, 14]) putPart(g, railL(), 0, Math.min(420, (yB - yT) * 2 - 420), X1 + x, yT + 210);
      put(g, station(), X1 + 8 - 18, yB - 16);
      put(g, liftTower(), X1 + 8 - 23, yT - 47);
      const turn = by * 0.09; g.fillStyle = X.css(RO[3]); g.fillRect(X1 + 7.5, yT - 18, 1.5, Math.max(0, by - 36 - yT + 18)); const cw = yT + 4 + (yB - by) * 0.86; g.fillStyle = X.css(RO[2]); g.fillRect(X1 + 15.5, yT - 18, 1, Math.max(2, cw - yT + 18)); put(g, weight(), X1 + 11.5, cw);
      put(g, wheel(((Math.floor(turn * 3) % 6) + 6) % 6), X1 + 8 - 9.5, yT - 31); put(g, gear(((Math.floor(-turn * 4) % 4) + 4) % 4), X1 + 16, yT - 23);
      put(g, basket(), X1 + 8 - 11, by - 35);
      return;
    }
    if (kind === 'dig') {
      for (const [x, y] of cells) {
        if (Wd.solidAt(w, x, y)) continue;
        const roofed = Wd.solidAt(w, x, y - 1) && (o.ghost || !(w.bOcc[(y - 1) * W + x] >= 0));
        if (x % 3 === 0 && Wd.solidAt(w, x, y + 1)) { let t = y; for (let k = 0; k < 4 && !Wd.solidAt(w, x, t - 1); k++) t--; if (Wd.solidAt(w, x, t - 1)) { putPart(g, prop(), 0, (y + 1 - t) * CS * 2, x * CS, t * CS); put(g, propFoot(), x * CS - 1, (y + 1) * CS - 4.5); } }
        if (roofed) put(g, lintel(x % 3 === 0 ? 1 : 0), x * CS - 1, y * CS - 1);
      }
    }
  }
  function deck(g, S, x, y, kind, w, W1) {
    const Y1 = y * CS + 14;
    if (kind === 'pier' && x % 3 === 1) putPart(g, pillar('pier'), 0, (7 * CS - 4) * 2, x * CS + 4, Y1 + 6);
    if (kind === 'land') { const gy = groundBelow(w, x, y, 8); if (gy > 0 && gy > y + 1) { putPart(g, pillar('p'), 0, (gy * CS - Y1 - 6) * 2, x * CS + 5, Y1 + 6); put(g, propFoot(), x * CS + 3, gy * CS - 4); } }
    put(g, deckCell(kind === 'land' ? 'terrace' : kind, (x * 5 + y * 3) & 3, W1(x, y)), x * CS - 1, Y1 - 2);
  }

  FM.Ways = { draw, wear, groundBelow, bbox, stairCell, deckCell, bridgeRig, railRig, clear() { cache.clear(); } };
})(typeof window !== 'undefined' ? window : globalThis);
