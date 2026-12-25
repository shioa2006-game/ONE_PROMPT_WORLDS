// ふみあと崖町 ― 大地と自然の絵（岩・土・砂・洞・草花・木・小物）
// 地形は「石を積んだ断面」として、画素ごとに色を決める。同じ場所は、いつも同じ絵になる（乱数の種は座標だけ）。
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, T = D.T, W = D.W, H = D.H, N = W * H, SEA = D.SEA;
  const X = FM.Px, { C, Buf, mixC, dark, light, tone, h2, vn, bay, PAL, U01, rng } = X;
  const CA = 32;   // 1マスのドット数
  const PLUM = PAL.plum;
  const R_ = (...a) => a.map(C);
  const openT = (t) => t === T.AIR || t === T.WATER;

  // ---------------- 地形の下ごしらえ（奥ゆき・向こうの岩壁・覆い） ----------------
  function fields(w) {
    const dep = new Float32Array(N), far = new Uint8Array(N), cov = new Uint8Array(N);
    for (let i = 0; i < N; i++) dep[i] = openT(w.ter[i]) ? 0 : 99;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!dep[i]) continue;
      let d = dep[i];
      if (x > 0) d = Math.min(d, dep[i - 1] + 1);
      if (y > 0) { d = Math.min(d, dep[i - W] + 1); if (x > 0) d = Math.min(d, dep[i - W - 1] + 1.4); if (x < W - 1) d = Math.min(d, dep[i - W + 1] + 1.4); }
      dep[i] = d;
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x; if (!dep[i]) continue;
      let d = dep[i];
      if (x < W - 1) d = Math.min(d, dep[i + 1] + 1);
      if (y < H - 1) { d = Math.min(d, dep[i + W] + 1); if (x > 0) d = Math.min(d, dep[i + W - 1] + 1.4); if (x < W - 1) d = Math.min(d, dep[i + W + 1] + 1.4); }
      dep[i] = d;
    }
    for (let y = 27; y < H; y++) for (let x = 61; x < W; x++) {
      const i = y * W + x;
      if (w.ter[i] !== T.AIR || w.bg[i]) continue;
      let l = false, r = false;
      for (let k = 1; k <= 20 && !l; k++) if (x - k >= 0 && (!openT(w.ter[i - k]) || w.bg[i - k])) l = true;
      for (let k = 1; k <= 20 && !r; k++) if (x + k < W && (!openT(w.ter[i + k]) || w.bg[i + k])) r = true;
      if (l && r) far[i] = 1;
    }
    for (let i = 0; i < N; i++) cov[i] = w.bOcc[i] >= 0 || w.sOcc[i] >= 0 ? 1 : 0;
    return { dep, far, cov };
  }

  // ---------------- 色の表 ----------------
  const STEPS = 9;
  function lut(R, deep, k0) {   // [奥ゆきの段][明るさの段]
    const o = [];
    for (let s = 0; s < STEPS; s++) { const t = Math.pow(s / (STEPS - 1), 0.85) * (k0 || 0.86); o.push(Uint32Array.from(R.map((c, i) => mixC(c, deep[Math.min(deep.length - 1, i)], t)))); }
    return o;
  }
  const deepBrown = R_('#3a2236', '#48293c', '#573444', '#67414e', '#785058', '#8a6064', '#9e7472');
  const deepPlum = R_('#2a1d3c', '#342547', '#3f2d52', '#4b375e', '#58426a', '#665076', '#766084');
  const deepIndi = R_('#22224a', '#2b2c56', '#363862', '#434670', '#52567e', '#63688c', '#777c9c');
  const deepRose = R_('#36203e', '#44294c', '#53355a', '#634368', '#745376', '#866484', '#997894');
  const deepTeal = R_('#182844', '#1f3450', '#29425e', '#35526c', '#44647a', '#557788', '#6a8c98');
  // 高さごとの岩の組み合わせ：[奥の色, 層ごとの岩]
  const ZONES = [[deepBrown, PAL.rockD, PAL.rockA, PAL.rockD, PAL.rockA, PAL.rockB], [deepRose, PAL.rockA, PAL.rockB, PAL.rockD, PAL.rockA, PAL.rockC], [deepIndi, PAL.rockB, PAL.rockA, PAL.rockC, PAL.rockD, PAL.rockA], [deepTeal, PAL.rockA, PAL.rockC, PAL.rockD, PAL.rockB, PAL.rockA]].map(z => z.slice(1).map(q => lut(q, z[0], 0.76)));
  const RL = { C: lut(PAL.rockC, deepPlum) };
  const SOIL = lut(PAL.soil.concat([C('#d8a878')]), deepBrown, 0.8);
  const SAND = lut([C('#8f6250'), ...PAL.sand.slice(1), C('#fff8e0')], R_('#4a3446', '#5a4250', '#6c5058', '#7e6060', '#8e7068', '#9e8070', '#ac9078'), 0.9);
  const BAS = lut([...PAL.basalt, C('#aab4c4')], R_('#14142a', '#1a1a32', '#20203a', '#282844', '#30304e', '#383858', '#404062'), 0.8);
  const RUB = lut(R_('#241c32', '#3a2f42', '#5a4a56', '#7e6c6c', '#a08c80', '#c0aa94', '#dcc8ac'), deepPlum, 0.5);
  const CAVE = [...PAL.cave];
  const CAVE1 = R_('#1e1626', '#2b1d30', '#39263a', '#4a3240', '#5c4046', '#70504e', '#866258');   // 掘った壁（あたたかい土色）
  const CAVE2 = R_('#141a30', '#1c253e', '#26334e', '#33455e', '#435a6e', '#587280', '#728e94');   // 自然の洞（青い石）
  const FARW = R_('#4a4470', '#5a5480', '#6c6690', '#807aa0', '#948eae', '#a8a2bc', '#bab6c8');
  const GR = PAL.grass, GR2 = R_('#1c4038', '#2c6040', '#4a8440', '#78a844', '#aece58', '#e0ec8c');

  // ---------------- 石の並び（ゆがんだ格子の、いちばん近い点ごとに一つの石） ----------------
  function Vor(px0, py0, pw, ph, GX, GY, seed, ax, ay) {
    const gx0 = Math.floor(px0 / GX) - 2, gy0 = Math.floor(py0 / GY) - 2, nx = Math.ceil(pw / GX) + 5, ny = Math.ceil(ph / GY) + 5;
    const X0 = new Float32Array(nx * ny), Y0 = new Float32Array(nx * ny), Wt = new Float32Array(nx * ny), Id = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const gx = gx0 + i, gy = gy0 + j, k = j * nx + i;
      X0[k] = (gx + ((gy & 1) ? 0.5 : 0) + 0.1 + h2(gx, gy, seed) * 0.8) * GX; Y0[k] = (gy + 0.1 + h2(gx, gy, seed + 1) * 0.8) * GY;
      const q = h2(gx, gy, seed + 2); Wt[k] = (q < 0.2 ? -0.10 : q > 0.8 ? 0.22 : 0) * GX * GY; Id[k] = h2(gx, gy, seed + 3);
    }
    const o = { id: 0, gap: 0, dx: 0, dy: 0, cx: 0, cy: 0 };
    o.at = function (px, py) {
      const gx = Math.floor(px / GX) - gx0, gy = Math.floor(py / GY) - gy0;
      let d1 = 1e9, d2 = 1e9, b = 0;
      for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 2; i <= gx + 1; i++) {
        const k = j * nx + i, dx = px - X0[k], dy = py - Y0[k];
        const d = dx * dx * ax + dy * dy * ay - Wt[k];
        if (d < d1) { d2 = d1; d1 = d; b = k; } else if (d < d2) d2 = d;
      }
      o.id = Id[b]; o.dx = px - X0[b]; o.dy = py - Y0[b]; o.cy = Y0[b]; o.cx = X0[b];
      o.gap = (d2 - d1) / (GX * 0.9);
      return o;
    };
    return o;
  }

  // ---------------- 画素を塗る ----------------
  // cx0..: 塗るマスの範囲。out: Uint32Array（stride 幅）、(ox,oy) に書く
  function paint(w, F, cx0, cy0, nx, ny, out, stride, ox, oy) {
    const PX0 = cx0 * CA, PY0 = cy0 * CA, PW = nx * CA, PH = ny * CA;
    const V = Vor(PX0, PY0, PW, PH, 30, 21, 11, 0.62, 1.2), V2 = Vor(PX0, PY0, PW, PH, 44, 30, 57, 0.6, 1.2), V3 = Vor(PX0, PY0, PW, PH, 15, 12, 91, 0.8, 1.1);
    const ter = w.ter, bg = w.bg, dep = F.dep, far = F.far;
    const tt = (x, y) => x < 0 ? ter[Math.max(0, Math.min(H - 1, y)) * W] : x >= W ? ter[Math.max(0, Math.min(H - 1, y)) * W + W - 1] : y < 0 ? T.AIR : y >= H ? T.ROCK : ter[y * W + x];
    const dp = (x, y) => x < 0 || x >= W || y >= H ? 6 : y < 0 ? 0 : dep[y * W + x];
    const isBg = (x, y) => x >= 0 && y >= 0 && x < W && y < H && ter[y * W + x] === T.AIR && (bg[y * W + x] || far[y * W + x]);

    function wallPix(px, py, cx, cy) {   // 洞の奥の壁・裂け谷の向こうの壁
      const i = cy * W + cx, b = bg[i];
      const s = V2.at(px, py);
      const L = !openT(tt(cx - 1, cy)), Rr = !openT(tt(cx + 1, cy)), Up = !openT(tt(cx, cy - 1)), Dn = !openT(tt(cx, cy + 1));
      const lx = px - cx * CA, ly = py - cy * CA;
      let d = 40; if (L) d = Math.min(d, lx); if (Rr) d = Math.min(d, CA - 1 - lx); if (Up) d = Math.min(d, ly * 0.8); if (Dn) d = Math.min(d, (CA - 1 - ly) * 1.6);
      if (!openT(tt(cx - 1, cy - 1)) && !L && !Up) d = Math.min(d, Math.hypot(lx, ly)); if (!openT(tt(cx + 1, cy - 1)) && !Rr && !Up) d = Math.min(d, Math.hypot(CA - 1 - lx, ly));
      const ao = Math.min(1, 0.35 + d / 26);
      let v;
      if (!b) {   // 裂け谷：もやの向こうの岩
        v = 0.5 + (s.id - 0.5) * 0.3 - s.dy * 0.01; if (s.gap < 1.4) v -= 0.22;
        v += (vn(px / 40, py / 90, 5) - 0.5) * 0.3;
        return tone(FARW, U01(v * (0.6 + ao * 0.4) + 0.06), px, py, 0.8);
      }
      if (b === 2) {
        const f = Math.sin(px * 0.16 + vn(px / 22, py / 60, 7) * 7);
        v = 0.4 + f * 0.14 + (s.id - 0.5) * 0.14; if (s.gap < 1.2) v -= 0.12;
        if (h2(px >> 1, py >> 1, 3) < 0.0016) return C('#a8e8e8');
        return tone(CAVE2, U01(v * ao), px, py, 0.7);
      }
      v = 0.5 + (s.id - 0.5) * 0.26 - s.dx * 0.006 - s.dy * 0.012;
      if (s.gap < 1.5) v -= 0.24; else if (s.gap < 3.4) v += s.dy < 0 ? 0.1 : -0.08;
      if (((px * 2 + py * 3 + ((s.id * 40) | 0)) % 37) < 2 && vn(px / 9, py / 9, 2) > 0.45) v -= 0.12;   // つるはしの跡
      return tone(CAVE1, U01(v * ao + 0.02), px, py, 0.5);
    }

    // 洞の口：外の空とのさかいは、まっすぐ切らずに岩らしくけずる
    const plain = (x, y) => x >= 0 && y >= 0 && x < W && y < H && openT(ter[y * W + x]) && !bg[y * W + x] && !far[y * W + x];
    function mouth(px, py, cx, cy) {
      let e = 99;
      const lx = px - cx * CA, ly = py - cy * CA;
      if (plain(cx - 1, cy)) e = Math.min(e, lx - 3 - vn(py / 17, cx, 35) * 13);
      if (plain(cx + 1, cy)) e = Math.min(e, CA - 1 - lx - 3 - vn(py / 17, cx, 36) * 13);
      if (plain(cx, cy - 1)) e = Math.min(e, ly - 2 - vn(px / 15, cy, 37) * 12);
      return e;
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const cx = cx0 + i, cy = cy0 + j;
      if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
      const c0 = cy * W + cx, t0 = ter[c0];
      const O0 = (oy + j * CA) * stride + ox + i * CA, X0 = cx * CA, Y0 = cy * CA;
      if (t0 === T.WATER) { for (let ly = 0; ly < CA; ly++) out.fill(0, O0 + ly * stride, O0 + ly * stride + CA); continue; }
      if (t0 === T.AIR) {
        if (bg[c0] || far[c0]) {
          const mo = plain(cx - 1, cy) || plain(cx + 1, cy) || plain(cx, cy - 1);
          for (let ly = 0; ly < CA; ly++) for (let lx = 0; lx < CA; lx++) {
            const e = mo ? mouth(X0 + lx, Y0 + ly, cx, cy) : 99;
            out[O0 + ly * stride + lx] = e < 0 ? 0 : e < 1.3 ? (bg[c0] ? PLUM : FARW[0]) : e < 3.4 ? light(wallPix(X0 + lx, Y0 + ly, cx, cy), 0.2) : wallPix(X0 + lx, Y0 + ly, cx, cy);
          }
        }
        else for (let ly = 0; ly < CA; ly++) out.fill(0, O0 + ly * stride, O0 + ly * stride + CA);
        continue;
      }
      // --- 岩・土・砂など
      const oL = openT(tt(cx - 1, cy)), oR = openT(tt(cx + 1, cy)), oU = openT(tt(cx, cy - 1)), oD = openT(tt(cx, cy + 1));
      const oUL = openT(tt(cx - 1, cy - 1)), oUR = openT(tt(cx + 1, cy - 1)), oDL = openT(tt(cx - 1, cy + 1)), oDR = openT(tt(cx + 1, cy + 1));
      const cave = oU && isBg(cx, cy - 1) && !far[c0 - W];
      const dC = [dp(cx - 1, cy - 1), dp(cx, cy - 1), dp(cx + 1, cy - 1), dp(cx - 1, cy), dp(cx, cy), dp(cx + 1, cy), dp(cx - 1, cy + 1), dp(cx, cy + 1), dp(cx + 1, cy + 1)];
      const gradX = (dC[2] + dC[5] + dC[8] - dC[0] - dC[3] - dC[6]) / 6, gradY = (dC[6] + dC[7] + dC[8] - dC[0] - dC[1] - dC[2]) / 6;
      const litC = Math.max(-0.16, Math.min(0.16, gradX * 0.05 + gradY * 0.09));
      const ns = [tt(cx - 1, cy), tt(cx + 1, cy), tt(cx, cy - 1), tt(cx, cy + 1), tt(cx - 1, cy - 1), tt(cx + 1, cy - 1), tt(cx - 1, cy + 1), tt(cx + 1, cy + 1)];
      const mixed = ns.some(q => !openT(q) && q !== t0 && !(q === T.ORE && t0 === T.ROCK) && !(q === T.ROCK && t0 === T.ORE));
      for (let ly = 0; ly < CA; ly++) {
        const py = Y0 + ly, fy = (ly + 0.5) / CA;
        for (let lx = 0; lx < CA; lx++) {
          const px = X0 + lx, o = O0 + ly * stride + lx;
          // 端のでこぼこ
          let e = 99, side = 0;
          if (oL) { const q = lx - (1 + vn(py / 8, cx, 21) * 4.6 + (h2(py >> 2, cx, 22) > 0.7 ? 1 : 0)); if (q < e) { e = q; side = 1; } }
          if (oR) { const q = CA - 1 - lx - (1 + vn(py / 8, cx, 23) * 4.6); if (q < e) { e = q; side = 2; } }
          if (oD) { const q = CA - 1 - ly - (vn(px / 7, cy, 25) * 5.4); if (q < e) { e = q; side = 3; } }
          if (oU) { const q = ly - (t0 === T.SAND || t0 === T.SOIL ? 0 : vn(px / 11, cy, 27) > 0.62 ? 1 : 0); if (q < e) { e = q; side = 4; } }
          if (oU && oL) { const a = 7 - lx, b = 7 - ly; if (a > 0 && b > 0) { const q = 7 - Math.hypot(a, b); if (q < e) { e = q; side = 4; } } }
          if (oU && oR) { const a = lx - (CA - 8), b = 7 - ly; if (a > 0 && b > 0) { const q = 7 - Math.hypot(a, b); if (q < e) { e = q; side = 4; } } }
          if (oD && oL) { const a = 9 - lx, b = ly - (CA - 10); if (a > 0 && b > 0) { const q = 9 - Math.hypot(a, b); if (q < e) { e = q; side = 3; } } }
          if (oD && oR) { const a = lx - (CA - 10), b = ly - (CA - 10); if (a > 0 && b > 0) { const q = 9 - Math.hypot(a, b); if (q < e) { e = q; side = 3; } } }
          if (e < 0) {
            // 欠けたところは、となりの空いたマスの奥を見せる
            const qx = side === 1 ? cx - 1 : side === 2 ? cx + 1 : cx, qy = side === 3 ? cy + 1 : side === 4 ? cy - 1 : cy;
            if (isBg(qx, qy)) out[o] = dark(wallPix(px, py, qx, qy), 0.3);
            else out[o] = 0;
            continue;
          }
          // 奥ゆき（なめらかに）
          const fx = (lx + 0.5) / CA;
          const ix = fx < 0.5 ? 0 : 1, iy = fy < 0.5 ? 0 : 1, ux = fx < 0.5 ? fx + 0.5 : fx - 0.5, uy = fy < 0.5 ? fy + 0.5 : fy - 0.5;
          const a = dC[iy * 3 + ix], b = dC[iy * 3 + ix + 1], c = dC[iy * 3 + ix + 3], d = dC[iy * 3 + ix + 4];
          let sd = (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy - 0.5; if (sd < 0) sd = 0;
          // 種類の境目をゆらす
          let t = t0;
          if (mixed) {
            const wx = px + (vn(px / 9, py / 9, 31) - 0.5) * 20, wy = py + (vn(px / 9, py / 9, 32) - 0.5) * 20;
            const q = tt(Math.floor(wx / CA), Math.floor(wy / CA)); if (!openT(q) && q !== T.VENT && t0 !== T.VENT) t = q;
          }
          let q = sd * 1.3 - 0.5 + (vn(px / 46, py / 38, 33) - 0.5) * 3 * Math.min(1, sd) + bay(px, py) * 1.1; q = q < 0 ? 0 : q > STEPS - 1 ? STEPS - 1 : Math.round(q);
          let col;
          if (t === T.ROCK || t === T.ORE || t === T.VENT) {
            const wob = Math.sin(px * 0.0105) * 14 + Math.sin(px * 0.0037 + 1) * 26;
            let v = 0, yy = py;
            // 0: 手前の石　1: 奥の大きな岩。大きな岩の中心の深さで決めるので、岩の形のまま入れ替わり、にじまない
            const sB = sd > 0.9 ? V2.at(px, py) : null, m = sB && dp(Math.floor(sB.cx / CA), Math.floor(sB.cy / CA)) > 2.4 + sB.id * 2.2 ? 1 : 0, s1 = m ? null : V.at(px, py);
            if (m < 1) {
              const s = s1;
              yy = s.cy;
              let u = 0.52 + (s.id - 0.5) * 0.24 - s.dx * 0.0085 - s.dy * 0.017 + (vn(px / 3.4, py / 2.6, 6) - 0.5) * 0.13;
              if (s.gap < 1.25) u = 0.1; else if (s.gap < 3.1) u += s.dy < 0 || s.dx < -6 ? 0.15 : -0.15;
              if (s.id > 0.9 && s.gap > 5 && Math.abs(s.dx * 0.6 - s.dy) < 0.9) u -= 0.26;   // 欠けたひび
              const k = Math.max(0.3, 1 - sd * 0.2);
              v = 0.46 + (u - 0.46) * k + litC * (1 - Math.min(1, sd * 0.4));
            }
            if (m > 0) {
              const s = V2.at(px, py); yy = s.cy;
              let u = 0.44 + (s.id - 0.5) * 0.26 - s.dx * 0.003 - s.dy * 0.007 + (vn(px / 13, py / 7, 8) - 0.5) * 0.16;
              if (s.gap < 1.2) u -= 0.16; else if (s.gap < 2.8) u += s.dy < 0 ? 0.09 : -0.05;
              v = v * (1 - m) + u * m;
            }
            const bp = (yy + wob) / 58, bn = Math.floor(bp), fr = (py + wob) / 58 - Math.floor((py + wob) / 58);
            if (sd > 1.2 && fr < 0.035) v -= 0.13; else if (sd > 1.2 && fr < 0.075) v += 0.08;
            if (sd > 2 && (((bn % 5) + 5) % 5) === 2) v += 0.05;
            const z = ZONES[Math.max(0, Math.min(3, Math.floor((yy / CA - 26) / 24 + (h2(bn, 5, 2) - 0.5) * 0.5)))];
            col = tone(z[((bn % 5) + 5) % 5][q], U01(v), px, py, 0.5);
            if (t === T.VENT) {
              const md = Math.abs(lx - 15.5 + Math.sin(py * 0.11) * 3.4 + (vn(py / 6, 3, 9) - 0.5) * 5);
              if (md < 2) col = C('#ffe08a'); else if (md < 4) col = C('#ff9a3c'); else if (md < 6) col = C('#d8502c'); else if (md < 9) col = mixC(col, '#7a2030', 0.6); else col = mixC(col, '#8a3a30', 0.25);
            }
          } else if (t === T.SOIL) {
            const s = V3.at(px, py);
            let v = 0.52 + (vn(px / 21, py / 9, 12) - 0.5) * 0.3 + (s.id - 0.5) * 0.16 - s.dy * 0.012 + (vn(px / 2.6, py / 2.2, 13) - 0.5) * 0.16 + litC;
            if (s.gap < 1) v -= 0.09;
            let pb = 0;
            if (s.id > 1.04 - vn(s.cx / 70, s.cy / 40, 24) * 0.42 && s.dx * s.dx / 24 + s.dy * s.dy / 14 < 0.4 + s.id * 0.6) { pb = 1; v = 0.58 - s.dy * 0.08 - s.dx * 0.04; }
            const root = Math.sin(px * 0.07 + Math.floor(px / 90) * 2) * 9 + 18 + (py - ((py / 60) | 0) * 60);
            if (!pb && sd < 2.4 && Math.abs((py % 64) - 26 - Math.sin(px * 0.09 + (px / 130 | 0)) * 7) < 1 && vn(px / 34, py / 40, 14) > 0.56) v = 0.86;
            col = pb ? tone(RL.C[Math.min(STEPS - 1, q)], U01(v), px, py, 0.3) : tone(SOIL[Math.min(STEPS - 1, q)], U01(v), px, py, 0.6);
          } else if (t === T.SAND) {
            let v = 0.66 + (vn(px / 13, py / 5, 15) - 0.5) * 0.2 + litC * 0.6;
            const rp = (py + Math.sin(px * 0.05) * 4 + vn(px / 30, 1, 16) * 12) % 17;
            if (rp < 1.2) v -= 0.16; else if (rp < 2.4) v += 0.08;
            if (h2(px, py, 17) < 0.02) v -= 0.2; else if (h2(px, py, 18) < 0.02) v += 0.2;
            const s = V3.at(px, py); let pb = 0;
            if (s.id > 1.12 - vn(s.cx / 90, s.cy / 40, 19) * 0.34 && sd > 0.6 && s.dx * s.dx / 26 + s.dy * s.dy / 13 < 0.1 + (s.id * 37 % 1) * 1.1) { pb = 1; v = 0.62 - s.dy * 0.09 - s.dx * 0.04; }
            const ly2 = Math.floor((py + Math.sin(px * 0.013) * 9 + vn(px / 50, 3, 20) * 16) / 38); if (!pb) v += (h2(ly2, 7, 21) - 0.5) * 0.16;   // 砂の層
            const wet = px < 14 * CA + 30 ? Math.min(1, (14 * CA + 30 - px) / 60) : 0;
            q = Math.min(STEPS - 1, Math.max(q, Math.round(wet * 3 + bay(px, py))));
            col = pb ? tone(RL.C[q], U01(v), px, py, 0.3) : tone(SAND[q], U01(v), px, py, 0.7);
          } else if (t === T.BASALT) {
            const cw = 11, cxn = Math.floor((px + Math.sin(py * 0.03) * 1.6) / cw), u = (px + Math.sin(py * 0.03) * 1.6) / cw - cxn;
            const jn = (py + ((h2(cxn, 3, 41) * 60) | 0)) % (34 + ((h2(cxn, 5, 42) * 26) | 0));
            let v = 0.52 + (h2(cxn, 1, 43) - 0.5) * 0.18 - (u - 0.35) * 0.4 + litC;
            if (u < 0.1) v = 0.04; else if (u < 0.26) v += 0.2; else if (u > 0.86) v -= 0.16;
            if (jn < 1) v = 0.05; else if (jn < 3) v += 0.16;
            v = 0.42 + (v - 0.42) * Math.max(0.4, 1 - sd * 0.16);
            col = tone(BAS[q], U01(v), px, py, 0.4);
          } else {   // 瓦礫
            const s = V3.at(px, py);
            let v = 0.52 + (s.id - 0.5) * 0.4 - s.dx * 0.03 - s.dy * 0.05;
            if (s.gap < 1.3) v = 0.03; else if (s.gap < 2.8) v += s.dy < 0 ? 0.14 : -0.16;
            col = tone(RUB[Math.min(STEPS - 1, q)], U01(v), px, py, 0.3);
          }
          // ふち
          if (side) {
            if (e < 1.3) col = t === T.SAND ? (side === 4 ? C('#fff6d8') : C('#8a5e54')) : PLUM;
            else if (e < 3.2 && t !== T.SAND) col = side === 1 || side === 4 ? light(col, 0.3) : dark(col, 0.34);
            else if (e < 7 && (side === 2 || side === 3)) col = dark(col, 0.2);
            else if (e < 5 && side === 4 && t !== T.SAND) col = light(col, 0.12);
          }
          // 地面の上の草・こけ
          if (oU && !cave && t !== T.SAND && t0 !== T.BASALT) {
            let gt;
            if (t0 === T.SOIL) gt = 8 + vn(px / 8, cy, 51) * 6 + (h2(px >> 1, cy, 52) * 4 | 0) + (oL && lx < 8 ? (8 - lx) * 1.6 : 0) + (oR && lx > 23 ? (lx - 23) * 1.4 : 0);
            else { const m = vn(px / 26, cy, 53) + (cx > 90 ? -0.2 : 0); gt = m > 0.42 ? (m - 0.36) * 16 + (h2(px >> 1, cy, 54) * 4 | 0) + (oL && lx < 6 ? 3 : 0) : 0; }
            if (e >= 0 && ly < gt) {
              const gR = t0 === T.SOIL && vn(px / 60, 3, 55) > 0.5 ? GR2 : GR;
              const v = 0.92 - ly / gt * 0.7 + (h2(px, ly >> 1, 56) - 0.5) * 0.22;
              col = ly >= gt - 1.2 ? gR[0] : ly < 1 ? gR[4] : tone(gR, U01(v), px, py, 0);
              if (side && side !== 4 && e < 1.3) col = gR[0];
            } else if (gt > 0 && ly < gt + 2.4) col = dark(col, 0.4);
          } else if (oU && cave && e < 4) col = light(col, 0.1);
          out[o] = col;
        }
      }
    }

    // --- 上に重ねる小さな絵（範囲の外からはみ出すものも、範囲の中だけ描く）
    const put = (b, x, y, flip) => {   // (x,y) は左上（ドット座標）
      x = Math.round(x); y = Math.round(y);
      const bx = ox - PX0, by = oy - PY0;
      for (let j = Math.max(0, PY0 - y); j < b.h && y + j < PY0 + PH; j++) for (let i = Math.max(0, PX0 - x); i < b.w && x + i < PX0 + PW; i++) {
        const c = b.d[j * b.w + (flip ? b.w - 1 - i : i)]; if (c >>> 24) out[(y + j + by) * stride + x + i + bx] = c;
      }
    };
    for (let cy = cy0 - 2; cy < cy0 + ny + 3; cy++) for (let cx = cx0 - 2; cx < cx0 + nx + 2; cx++) {
      if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
      const i = cy * W + cx, t = ter[i];
      if (t === T.ORE) { const s = (h2(cx, cy, 61) * 3) | 0; put(ORES[(cx % 2) * 3 + s], cx * CA + 1, cy * CA + 2, h2(cx, cy, 62) < 0.5); continue; }
      if (t === T.ROCK && cx % 7 === 3 && cy % 5 === 2 && dep[i] > 2.2 && h2(cx, cy, 63) < 0.62) {   // 岩に眠るもの
        const f = FOSSIL[((cx / 7 | 0) * 3 + (cy / 5 | 0) * 5) % FOSSIL.length]; let ok = true;
        const x = cx * CA - f.w / 2 + h2(cx, cy, 65) * 40, y = cy * CA - f.h / 2 + h2(cx, cy, 66) * 30;
        for (const [a, b] of [[x, y], [x + f.w, y], [x, y + f.h], [x + f.w, y + f.h]]) if (tt(Math.floor(a / CA), Math.floor(b / CA)) !== T.ROCK || dp(Math.floor(a / CA), Math.floor(b / CA)) < 1.4) ok = false;
        if (ok) fossilPut(f, x, y, out, stride, ox, oy, PX0, PY0, PW, PH, h2(cx, cy, 67) < 0.5);
        continue;
      }
      if (t === T.SAND && cx % 5 === 1 && cy % 3 === 0 && dep[i] > 1.6 && cx > 13 && h2(cx, cy, 63) < 0.6) {
        const f = BURIED[(cx / 5 + (cy / 3 | 0) * 2 | 0) % BURIED.length], x = cx * CA + h2(cx, cy, 65) * 50 - 20, y = cy * CA + h2(cx, cy, 66) * 24 - 6; let ok = true;
        for (const [a, b] of [[x, y], [x + f.w, y], [x, y + f.h], [x + f.w, y + f.h]]) if (tt(Math.floor(a / CA), Math.floor(b / CA)) !== T.SAND) ok = false;
        if (ok) put(f, x, y, h2(cx, cy, 67) < 0.5); continue;
      }
      if (t !== T.AIR || F.cov[i]) continue;
      const below = cy + 1 < H ? ter[i + W] : T.ROCK, above = cy > 0 ? ter[i - W] : T.AIR, inC = !!bg[i];
      const r = h2(cx, cy, 71), r2 = h2(cx, cy, 72), r3 = h2(cx, cy, 73), X1 = cx * CA, Y1 = (cy + 1) * CA;
      // 天井から：つらら石・根・つる
      if (!openT(above) && !(cy > 0 && F.cov[i - W]) && above !== T.BASALT) {
        if (r2 < (inC ? 0.3 : 0.34)) {
          const set = bg[i] === 2 ? DEC.icicle : inC ? (above === T.SOIL || cy < 34 ? DEC.root : DEC.stal) : DEC.hang;
          const s = set[(r3 * set.length) | 0]; put(s, X1 + 2 + r * 14, cy * CA - 3, r > 0.5);
        }
      }
      if (openT(below) || below === T.WATER) continue;
      if (cy === 70 && cx >= 88 && cx <= 119) put(DEC.rail, X1, Y1 - 4);
      if (cy === 83 && cx >= 96 && cx <= 131) put(DEC.rail, X1, Y1 - 4);
      let set = null, p = 0, n = 1;
      if (inC) { if (cy === 70 || cy === 83) { set = DEC.cobble; p = 0.3; } else if (bg[i] === 2) { set = DEC.cave2; p = 0.55; } else { set = DEC.cobble; p = 0.4; } }
      else if (below === T.SAND) { if (cx > 14) { set = cx > 44 ? DEC.shell : DEC.beach; p = 0.55; } }
      else if (below === T.SOIL) { n = 2; set = cx < 95 ? DEC.plaza : cx < 122 ? DEC.meadow : cx < 157 ? DEC.forest : DEC.bloom; p = 0.86; }
      else if (below === T.BASALT) { set = DEC.cobble; p = 0.2; }
      else if (far[i]) { set = DEC.cave2; p = 0.5; }
      else { set = DEC.ledge; p = 0.62; n = 2; }
      if (below === T.SOIL) put(BLADES[(r * BLADES.length) | 0], X1, Y1 - 12);
      else if (set === DEC.ledge && vn((cx * CA + 16) / 26, cy + 1, 53) > 0.42) put(BLADES[(r * BLADES.length) | 0], X1, Y1 - 12);
      for (let k = 0; k < n; k++) {
        const a = h2(cx, cy, 80 + k * 3), b = h2(cx, cy, 81 + k * 3), c = h2(cx, cy, 82 + k * 3);
        if (a > p) continue;
        const s = set[(b * set.length) | 0]; put(s, X1 + c * (CA - Math.min(CA, s.w)) + (n > 1 ? k * 4 - 2 : 0), Y1 - s.h + 1, c > 0.5);
      }
    }
  }

  // ---------------- 小さな絵 ----------------
  const ORES = [], FOSSIL = [], BURIED = [], BLADES = [], DEC = {};
  function gem(b, x, y, h, w, R, tilt) {
    const tx = x + tilt * h;
    b.poly([[x - w, y], [x - w + tilt * h * 0.7, y - h * 0.68], [tx, y - h], [x + w + tilt * h * 0.7, y - h * 0.68], [x + w, y]], R[3]);
    b.poly([[x - w, y], [x - w + tilt * h * 0.7, y - h * 0.68], [tx, y - h], [x + tilt * h * 0.4, y]], R[4]);
    b.poly([[x + w * 0.5, y], [x + w * 0.5 + tilt * h * 0.7, y - h * 0.6], [tx, y - h], [x + w + tilt * h * 0.7, y - h * 0.68], [x + w, y]], R[2]);
    b.set(tx - 1, y - h + 2, C('#ffffff')); b.line(x - w + 1 + tilt * h * 0.6, y - h * 0.6, x - w + 1, y - 2, R[5]);
  }
  const CRY = R_('#1c3a6a', '#2a64a0', '#3a98c8', '#62cce4', '#a4f0f0', '#e8ffff');
  const AME = R_('#3a1c5a', '#5c3288', '#8850b4', '#b47ed4', '#dcb4ee', '#fae8ff');
  (function makeOres() {
    for (let v = 0; v < 3; v++) {   // 金の粒と脈
      const b = new Buf(30, 28), r = rng(v * 77 + 5);
      for (let k = 0; k < 5; k++) { const x = 5 + r() * 20, y = 6 + r() * 17, s = 2.4 + r() * 2.4; b.ball(x, y, s + 1, s, PAL.gold, { d: 0.2, lo: 0.2 }); b.set(x - s * 0.4, y - s * 0.5, C('#fffbe0')); }
      b.sag(1, 8 + r() * 10, 28, 6 + r() * 14, r() * 4 - 2, PAL.gold[3], PAL.gold[4]);
      ORES.push(b.outline(PAL.gold[0]));
    }
    for (let v = 0; v < 3; v++) {
      const b = new Buf(30, 28), R = v === 1 ? AME : CRY;
      gem(b, 9, 25, 14, 3.2, R, -0.3); gem(b, 21, 25, 13, 3, R, 0.35); gem(b, 15, 26, 21, 4, R, 0.03 * (v - 1)); if (v) gem(b, 5, 26, 8, 2, R, -0.4);
      ORES.push(b.outline(C('#1a1c40')));
    }
    ORES.push(ORES[0]);
  })();
  function fossilPut(f, x, y, out, stride, ox, oy, PX0, PY0, PW, PH, flip) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) {
      const k = f.d[j * f.w + (flip ? f.w - 1 - i : i)]; if (!k) continue;
      const X_ = x + i, Y_ = y + j; if (X_ < PX0 || Y_ < PY0 || X_ >= PX0 + PW || Y_ >= PY0 + PH) continue;
      const o = (Y_ - PY0 + oy) * stride + X_ - PX0 + ox, c = out[o]; if (!(c >>> 24)) continue;
      out[o] = k === 1 ? mixC(c, '#14101f', 0.5) : k === 2 ? mixC(c, '#b89a90', 0.34) : mixC(c, '#e8d0b4', 0.46);
    }
  }
  (function makeFossils() {
    let b = new Buf(44, 40);   // アンモナイト
    b.ell(22, 20, 18, 17, 2); for (let y = 0; y < 40; y++) for (let x = 0; x < 44; x++) { if (!b.get(x, y)) continue; const dx = x - 22, dy = (y - 20) * 1.05, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / 6.2832, q = r / 6 - a, f = q - Math.floor(q); b.set(x, y, f < 0.2 ? 1 : (r > 9 && ((a * 26 + 40) % 1) < 0.24) ? 1 : f > 0.68 || dy < -r * 0.75 ? 3 : 2); }
    FOSSIL.push(b);
    b = new Buf(76, 30);   // 魚の骨
    b.line(16, 15, 62, 15, 3, 2); for (let k = 0; k < 11; k++) { const h = 9 - Math.abs(k - 3) * 0.9; b.line(20 + k * 4, 15, 23 + k * 4, 15 - h, 2); b.line(20 + k * 4, 16, 23 + k * 4, 16 + h, 2); }
    b.poly([[2, 15], [9, 7], [17, 9], [18, 21], [9, 23]], 2); b.ell(9, 13, 2, 2, 1); b.line(3, 17, 10, 18, 1); b.poly([[61, 15], [74, 5], [70, 15], [74, 26]], 2); b.line(63, 15, 72, 8, 3); b.line(63, 15, 72, 22, 1);
    FOSSIL.push(b);
    b = new Buf(40, 44);   // しだの葉
    b.line(20, 42, 22, 3, 2); for (let k = 0; k < 12; k++) { const y = 38 - k * 3, l = 14 - k; b.line(20 + k * 0.15, y, 20 - l, y - l * 0.55, k & 1 ? 2 : 3); b.line(21 + k * 0.15, y, 21 + l, y - l * 0.55, 2); }
    FOSSIL.push(b);
    b = new Buf(52, 40);   // 埋もれた壺
    b.poly([[16, 8], [34, 8], [32, 13], [42, 22], [38, 34], [28, 39], [18, 38], [9, 31], [10, 19], [19, 13]], 2); b.poly([[18, 13], [12, 20], [11, 30], [16, 35], [16, 20]], 3); b.rect(15, 7, 20, 2, 3); for (let k = 0; k < 9; k++) b.line(11 + k * 3, 23 + (k & 1) * 2, 14 + k * 3, 25 - (k & 1) * 2, 1); b.line(30, 9, 34, 22, 1); b.line(34, 22, 31, 30, 1);
    FOSSIL.push(b);
    b = new Buf(84, 22);   // 石英の脈
    for (const [y0, s, t] of [[5, 5, 2], [13, -4, 1]]) for (let k = 0; k < 84; k++) { const y = y0 + Math.sin(k * 0.09) * s + Math.sin(k * 0.4) * 0.8; b.rect(k, y, 1, t + (k % 11 < 4 ? 1 : 0), k % 7 < 3 ? 3 : 2); }
    FOSSIL.push(b);
    b = new Buf(56, 46);   // 丸い大岩
    b.ell(28, 24, 26, 20, 2); b.ell(24, 19, 18, 12, 3); b.ell(27, 22, 17, 12, 2); for (let a = 0; a < 90; a++) b.set(28 + Math.cos(a / 90 * 6.283) * 26, 24 + Math.sin(a / 90 * 6.283) * 20, 1); b.line(30, 8, 36, 22, 1); b.line(36, 22, 33, 32, 1);
    FOSSIL.push(b);
    b = new Buf(46, 34);   // 古い歯車
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; b.rect(23 + Math.cos(a) * 14 - 2, 17 + Math.sin(a) * 14 - 2, 5, 5, 2); } b.ell(23, 17, 13, 13, 2); b.ell(23, 17, 9, 9, 1); b.line(12, 17, 34, 17, 2, 2); b.line(23, 6, 23, 28, 2, 2); b.ell(23, 17, 3, 3, 3);
    FOSSIL.push(b);
  })();
  // 砂に埋もれたもの（貝・ひとで・いかり・びん・流木）
  (function makeBuried() {
    const S1 = PAL.sand, D1 = PAL.sandW; let b;
    b = new Buf(26, 22); for (let a = 0; a <= 8; a++) { const q = Math.PI * (1.05 + a / 8 * 0.9); b.line(13, 19, 13 + Math.cos(q) * 11, 19 + Math.sin(q) * 15, a & 1 ? PAL.cream[3] : PAL.pink[3], 2); } b.rect(10, 18, 6, 2, PAL.pink[2]); BURIED.push(b.outline(D1[1]));
    b = new Buf(26, 24); for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.2566; b.line(13, 13, 13 + Math.cos(a) * 9, 13 + Math.sin(a) * 9, PAL.copper[3], 4); b.line(13, 12, 13 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, PAL.copper[5]); } BURIED.push(b.outline(D1[1]));
    b = new Buf(40, 46); b.rect(18, 9, 4, 30, PAL.iron[2]); b.rect(18, 9, 1, 30, PAL.iron[4]); b.rect(11, 13, 18, 3, PAL.iron[2]); b.ell(20, 6, 4, 4, PAL.iron[2]); b.ell(20, 6, 2, 2, 0); b.sag(4, 28, 20, 40, 6, PAL.iron[2], 4); b.sag(20, 40, 36, 28, 6, PAL.iron[2], 4); b.poly([[2, 32], [4, 22], [10, 29]], PAL.iron[2]); b.poly([[38, 32], [36, 22], [30, 29]], PAL.iron[2]); b.rect(18, 24, 4, 3, PAL.copper[2]); BURIED.push(b.outline(D1[0]));
    b = new Buf(34, 16); b.ball(18, 8, 12, 5, PAL.teal, { d: 0 }); b.rect(3, 6, 6, 5, PAL.teal[2]); b.rect(1, 6, 3, 5, PAL.wood[3]); b.rect(14, 6, 9, 4, PAL.cream[3]); b.line(15, 7, 21, 7, PAL.cream[1]); BURIED.push(b.outline(D1[1]));
    b = new Buf(46, 16); b.line(4, 10, 40, 6, PAL.wood[2], 6); b.line(4, 8, 40, 4, PAL.wood[4], 2); b.line(28, 6, 34, 1, PAL.wood[3], 3); b.ell(41, 7, 3, 4, PAL.wood[5]); BURIED.push(b.outline(D1[1]));
  })();
  (function makeDecor() {
    const F = FM.People.flower;
    for (let v = 0; v < 8; v++) {
      const b = new Buf(CA, 13);
      for (let x = 0; x < CA; x++) { const h = 1 + vn(x / 3.1, v * 9, 90) * 6 + (h2(x, v, 91) < 0.24 ? 4 : 0); for (let k = 0; k < h; k++) b.set(x, 12 - k, k > h - 2 ? GR[5 - (h2(x, v, 93) < 0.5 ? 1 : 0)] : k < 2 ? GR[2] : GR[h2(x >> 1, v, 92) < 0.5 ? 3 : 4]); }
      BLADES.push(b);
    }
    const tuft = (n, hh, R, sp) => { const b = new Buf(sp, hh + 2), r = rng(n * 31 + hh); for (let k = 0; k < sp * 0.8; k++) { const x = 2 + r() * (sp - 4), l = hh * (0.45 + r() * 0.55) * (1 - Math.abs(x - sp / 2) / sp), t = (x - sp / 2) / sp * 6 + (r() - 0.5) * 3; b.line(x, hh + 1, x + t, hh + 1 - l, R[2 + ((r() * 3) | 0)]); b.set(x + t, hh + 1 - l, R[5]); } return b; };
    const flow = (cols, hh, n, sd) => { const b = new Buf(8 + n * 6, hh + 6), r = rng(sd); for (let k = 0; k < n; k++) { const x = 4 + k * 6 + r() * 2, l = hh * (0.6 + r() * 0.4), y = hh + 5 - l; b.line(x, hh + 5, x + (r() - 0.5) * 2, y + 1, GR[2]); b.line(x, hh + 3, x + 3, hh + 1, GR[3]); F(b, x, y, 1, cols[(r() * cols.length) | 0]); } return b; };
    const big = (R, hh, sd) => { const b = new Buf(16, hh + 8); b.line(8, hh + 7, 8, 8, GR[2]); b.line(8, hh + 4, 12, hh, GR[3], 2); b.line(8, hh + 1, 4, hh - 2, GR[4], 2); F(b, 8, 7, 1.8, R); return b.outline(null, 0.6); };
    const shrub = (w, h, R, dots, sd) => { const b = new Buf(w, h + 2); foliage(b, [[w * 0.3, h * 0.65, h * 0.42], [w * 0.7, h * 0.62, h * 0.44], [w * 0.5, h * 0.42, h * 0.46]], R, sd, 0.5); if (dots) for (let k = 0; k < 7; k++) { const x = 4 + h2(k, sd, 1) * (w - 8), y = 4 + h2(k, sd, 2) * (h - 8); if (b.get(x | 0, y | 0)) F(b, x, y, 1, dots); } return b.outline(null, 0.6); };
    const mush = (R, sd, n) => { const b = new Buf(20, 16); for (let k = 0; k < n; k++) { const x = 5 + k * 5, h = 5 + h2(k, sd, 1) * 6; b.rect(x - 1, 15 - h, 3, h + 1, PAL.cream[3]); b.rect(x + 1, 15 - h, 1, h + 1, PAL.cream[1]); b.ball(x, 15 - h, 4 + (k & 1), 3, R, { d: 0, clip: (a, c) => c <= 15 - h }); b.set(x - 1, 14 - h, PAL.cream[4]); b.set(x + 2, 14 - h, PAL.cream[4]); } return b.outline(PLUM); };
    const pebb = (R, n, sd) => { const b = new Buf(24, 9); for (let k = 0; k < n; k++) { const x = 4 + k * 7 + h2(k, sd, 1) * 3, r = 2 + h2(k, sd, 2) * 2.4; b.ball(x, 8 - r * 0.6, r + 1, r, R, { d: 0, lo: 0.2 }); } return b.outline(PLUM); };
    const fern = (sd) => { const b = new Buf(28, 18); for (let k = 0; k < 6; k++) { const a = -2.6 + k * 0.42, L = 12 + h2(k, sd, 1) * 4; for (let j = 0; j < L; j++) { const x = 14 + Math.cos(a) * j, y = 17 + Math.sin(a) * j * 1.1 + j * j * 0.022; b.set(x, y, PAL.leafT[3]); if (j > 3 && j % 2) { b.set(x, y + 1, PAL.leafT[2]); b.set(x, y - 1, PAL.leafT[4]); } } } return b; };
    const shell = (k) => { const b = new Buf(12, 9); if (k === 0) { for (let a = 0; a <= 6; a++) { const q = Math.PI + a / 6 * Math.PI; b.line(6, 8, 6 + Math.cos(q) * 5, 8 + Math.sin(q) * 6, a & 1 ? PAL.pink[4] : PAL.pink[3]); } } else if (k === 1) { b.poly([[1, 8], [6, 1], [11, 8]], PAL.sand[4]); b.line(3, 6, 8, 4, PAL.sand[1]); b.line(2, 8, 10, 6, PAL.sand[1]); } else { for (let a = 0; a < 5; a++) { const q = -1.57 + a * 1.2566; b.line(6, 5, 6 + Math.cos(q) * 4.6, 5 + Math.sin(q) * 4, PAL.red[3], 2); } b.set(6, 5, PAL.red[5]); } return b.outline(null, 0.6); };
    const drift = () => { const b = new Buf(26, 9); b.limb(2, 6, 22, 5, 4, PAL.woodG); b.limb(14, 5, 19, 1, 2, PAL.woodG); return b.outline(PLUM); };
    const bg = (sd) => tuft(sd, 15, PAL.leafY, 18);
    DEC.plaza = [tuft(1, 11, GR, 14), tuft(2, 9, GR2, 12), flow([PAL.cream, PAL.pink], 9, 2, 5), flow([PAL.blue, PAL.cream], 8, 2, 7), pebb(PAL.stone, 2, 4), tuft(3, 12, GR, 16)];
    DEC.meadow = [tuft(4, 13, GR, 16), tuft(5, 11, GR2, 14), flow([PAL.red, PAL.honey], 11, 2, 11), flow([PAL.purple, PAL.pink], 10, 3, 13), flow([PAL.cream], 8, 3, 15), big(PAL.red, 12, 1), shrub(28, 18, PAL.leafD, null, 3), tuft(6, 15, GR, 18), pebb(PAL.stone, 2, 9)];
    DEC.forest = [fern(1), fern(2), mush(PAL.red, 1, 3), mush(PAL.copper, 2, 2), tuft(7, 12, PAL.leafT, 16), flow([PAL.blue, PAL.purple], 9, 3, 21), shrub(30, 20, PAL.leafT, PAL.cream, 5), tuft(8, 14, GR, 16), fern(5)];
    DEC.bloom = [flow([PAL.honey, PAL.cream], 12, 3, 31), flow([PAL.pink, PAL.purple], 13, 3, 33), flow([PAL.red, PAL.honey], 12, 2, 35), big(PAL.honey, 16, 2), big(PAL.pink, 13, 3), big(PAL.purple, 14, 4), tuft(9, 13, GR2, 16), tuft(10, 15, GR, 18), flow([PAL.blue], 10, 3, 37)];
    DEC.ledge = [tuft(11, 11, GR, 14), tuft(12, 9, GR2, 12), flow([PAL.pink, PAL.cream], 8, 2, 41), shrub(28, 18, PAL.leafD, PAL.honey, 7), shrub(24, 15, PAL.leafY, null, 8), pebb(PAL.rockA, 3, 11), flow([PAL.purple], 9, 2, 43), pebb(PAL.rockB, 2, 13)];
    DEC.beach = [bg(1), bg(2), shell(0), shell(1), shell(2), pebb(PAL.rockC, 3, 17), pebb(PAL.rockB, 2, 19), drift(), bg(3)];
    DEC.shell = [shell(0), shell(1), shell(2), shell(0), pebb(PAL.rockB, 3, 23), bg(4), shell(1)];
    DEC.cobble = [pebb(PAL.rockC, 3, 25), pebb(PAL.rockB, 2, 27), pebb(PAL.stone, 3, 29)];
    const crys = (R, sd) => { const b = new Buf(22, 18); gem(b, 7, 17, 9, 2.4, R, -0.25); gem(b, 13, 17, 14, 3, R, 0.1); gem(b, 18, 17, 7, 2, R, 0.3); return b.outline(C('#1a1c40')); };
    DEC.cave2 = [fern(7), mush(PAL.teal, 5, 3), pebb(PAL.rockC, 3, 31), fern(9), pebb(PAL.stone, 2, 33), mush(PAL.blue, 7, 2)];
    const hang = (v) => { const b = new Buf(14, 30), r = rng(v * 13 + 7); for (let k = 0; k < 4; k++) { const x = 2 + k * 3, L = 10 + r() * 18; for (let j = 0; j < L; j++) { const X1 = x + Math.sin(j * 0.3 + k) * 1.2; b.set(X1, j, GR[2 + (j & 1)]); if (j % 4 === k % 4) { b.set(X1 - 1, j, GR[4]); b.set(X1 + 1, j + 1, GR[3]); } } } return b; };
    DEC.hang = [hang(1), hang(2), hang(3), hang(4)];
    const root = (v) => { const b = new Buf(16, 20), r = rng(v * 19 + 3); for (let k = 0; k < 4; k++) { let x = 3 + k * 3.4; const L = 7 + r() * 11; for (let j = 0; j < L; j++) { x += (r() - 0.5) * 1.1; b.set(x, j, PAL.woodG[j < 3 ? 3 : 2]); if (j < L * 0.5) b.set(x + 1, j, PAL.woodG[1]); } } return b; };
    DEC.root = [root(1), root(2), root(3)];
    const stal = (R, v) => { const b = new Buf(18, 18); for (let k = 0; k < 3; k++) { const x = 3 + k * 6, L = 6 + h2(k, v, 1) * 9; b.poly([[x - 3, 0], [x + 3, 0], [x + 0.6, L], [x - 0.4, L]], R[3]); b.line(x - 2, 1, x, L - 1, R[5]); b.line(x + 2, 1, x + 1, L - 2, R[1]); } return b; };
    DEC.stal = [stal(CAVE1, 1), stal(CAVE1, 2)]; DEC.icicle = [stal(CAVE2, 3), stal(CAVE2, 4), stal(CAVE2, 5)];
    DEC.crys = [crys(CRY, 1), crys(AME, 2)];
    const rl = new Buf(CA, 5); for (let x = 0; x < CA; x += 8) rl.rect(x + 1, 3, 5, 2, PAL.woodD[2]); rl.rect(0, 1, CA, 1, PAL.iron[4]); rl.rect(0, 2, CA, 1, PAL.iron[2]); DEC.rail = rl;
  })();

  // ---------------- 葉のしげみ ----------------
  function foliage(b, blobs, R, seed, holes) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const [x, y, r] of blobs) { y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); }
    const rn = rng(seed * 97 + 13);
    const L = blobs.map(q => q.slice()).sort((p, q) => q[1] - p[1]);
    for (const [bx, by, br] of L) {
      b.ell(bx, by + 1, br, br * 0.92, R[0]);
      const n = Math.round(br * br * 0.34) + 6, P = [];
      for (let k = 0; k < n; k++) { const a = rn() * 6.283, d = Math.sqrt(rn()) * br * 1.02; P.push([bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.94, rn()]); }
      P.sort((p, q) => q[1] - p[1]);
      for (const [x, y, k] of P) {
        const nx = (x - bx) / br, ny = (y - by) / br;
        const gl = 1 - (y - y0) / (y1 - y0 + 1), gx = 1 - (x - x0) / (x1 - x0 + 1);
        let v = 0.36 - nx * 0.2 - ny * 0.34 + gl * 0.2 + gx * 0.1 + (k - 0.5) * 0.22;
        const i = Math.max(1, Math.min(5, Math.round(U01(v) * 5))), s = 1.5 + k * 1.5;
        b.ell(x, y + 0.8, s + 0.9, s * 0.8, R[Math.max(0, i - 1)]); b.ell(x, y, s + 0.7, s * 0.72, R[i]);
        if (i >= 4 && k > 0.6) b.set(x - 1, y - 1, R[5]);
      }
    }
    return b;
  }
  function trunk(b, pts, R, seed) {
    for (let k = 0; k < pts.length - 1; k++) { const [x0, y0, t0] = pts[k], [x1, y1, t1] = pts[k + 1], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2)); for (let j = 0; j <= n; j++) { const u = j / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, t = t0 + (t1 - t0) * u; for (let q = -t / 2; q <= t / 2; q++) { const vv = 0.62 - q / t * 0.8 + (h2(Math.round(q * 1.0 + x0), Math.round(y / 5), seed) - 0.5) * 0.3; b.rect(x + q, y, 1, 3, tone(R, U01(vv), 0, 0, 0)); } } }
  }
  function tree(kind) {
    if (kind === 0) {   // 広場の、風に曲がった木
      const w = 132, h = 128, t = new Buf(w, h), l = new Buf(w, h);
      trunk(t, [[52, 127, 13], [50, 104, 9], [56, 84, 8], [68, 68, 7], [84, 58, 5]], PAL.woodD, 3); trunk(t, [[57, 82, 5], [44, 66, 4], [38, 58, 3]], PAL.woodD, 4); trunk(t, [[44, 127, 4], [52, 118, 6]], PAL.woodD, 5); trunk(t, [[62, 127, 4], [53, 118, 6]], PAL.woodD, 6);
      foliage(l, [[40, 54, 17], [60, 44, 20], [82, 44, 21], [102, 52, 16], [74, 32, 18], [92, 36, 15], [54, 58, 13]], PAL.leafD, 11);
      return fin(t, l, 52);
    }
    if (kind === 2) {   // 蔦の森の高い木
      const w = 116, h = 176, t = new Buf(w, h), l = new Buf(w, h);
      trunk(t, [[58, 175, 16], [56, 150, 11], [59, 110, 9], [58, 70, 7]], PAL.woodG, 7); trunk(t, [[58, 112, 5], [38, 90, 3]], PAL.woodG, 8); trunk(t, [[59, 100, 5], [80, 80, 3]], PAL.woodG, 9); trunk(t, [[46, 175, 5], [57, 160, 7]], PAL.woodG, 5); trunk(t, [[72, 175, 5], [59, 162, 7]], PAL.woodG, 6);
      foliage(l, [[30, 84, 19], [86, 78, 20], [58, 78, 22], [40, 56, 21], [76, 52, 21], [58, 34, 22], [58, 18, 14], [22, 68, 13], [96, 60, 13]], PAL.leafT, 21);
      return fin(t, l, 58);
    }
    const w = 124, h = 138, t = new Buf(w, h), l = new Buf(w, h);   // まるい木
    trunk(t, [[62, 137, 14], [60, 116, 10], [62, 84, 8]], PAL.wood, 5); trunk(t, [[61, 98, 5], [42, 78, 4]], PAL.wood, 8); trunk(t, [[61, 92, 5], [84, 72, 4]], PAL.wood, 9); trunk(t, [[52, 137, 5], [60, 126, 7]], PAL.wood, 4); trunk(t, [[74, 137, 5], [63, 126, 7]], PAL.wood, 6);
    foliage(l, [[28, 70, 19], [96, 68, 19], [60, 74, 22], [40, 48, 23], [82, 46, 23], [60, 30, 23], [62, 54, 22]], PAL.leafD, 31);
    for (let k = 0; k < 11; k++) { const x = 18 + h2(k, 3, 7) * 88, y = 24 + h2(k, 5, 7) * 60; if (l.get(x | 0, y | 0)) { l.ball(x, y, 2.8, 2.8, PAL.red, { d: 0, lo: 0.25 }); l.set(x - 1, y - 1, PAL.red[5]); } }
    return fin(t, l, 62);
  }
  function fin(t, l, ax) { t.outline(null, 0.7); l.outline(C('#142c38')); return { trunk: t.canvas(), leaf: l.canvas(), ax, ay: t.h }; }

  function bigTree() {   // 蔦の森の大樹（梢に巣箱の家）
    const w = 460, h = 470, t = new Buf(w, h), l = new Buf(w, h), f = new Buf(w, h);
    const cx = 230, R = PAL.woodD, g = h - 1;
    trunk(t, [[cx - 6, g, 96], [cx - 4, g - 26, 66], [cx, g - 80, 54], [cx + 4, g - 150, 50], [cx + 2, g - 220, 44], [cx - 2, g - 300, 32]], R, 3);
    for (const q of [[[cx - 70, g, 12], [cx - 44, g - 18, 20], [cx - 20, g - 50, 26]], [[cx + 66, g, 12], [cx + 40, g - 16, 20], [cx + 16, g - 50, 26]], [[cx - 6, g - 200, 26], [cx - 60, g - 250, 18], [cx - 118, g - 276, 11]], [[cx + 8, g - 190, 26], [cx + 70, g - 236, 18], [cx + 128, g - 262, 11]], [[cx - 2, g - 160, 18], [cx - 48, g - 184, 12], [cx - 92, g - 190, 7]], [[cx - 2, g - 290, 22], [cx + 36, g - 340, 14], [cx + 60, g - 370, 9]], [[cx - 2, g - 280, 20], [cx - 40, g - 330, 13], [cx - 70, g - 356, 8]]]) trunk(t, q, R, q[0][0] | 0);
    // 幹のうろ・こけ・きのこ
    t.ell(cx + 6, g - 66, 13, 19, R[0]); t.ell(cx + 7, g - 64, 10, 16, C('#170f1c')); for (let a = 0; a < 46; a++) { const q = a / 46 * 6.283; t.rect(cx + 6 + Math.cos(q) * 13, g - 66 + Math.sin(q) * 19, 2, 2, R[Math.sin(q) < 0 ? 4 : 2]); }
    for (let k = 0; k < 420; k++) { const y = g - h2(k, 1, 5) * 240, x = cx - 40 + h2(k, 2, 5) * 60; if (t.get(x | 0, y | 0) && vn(x / 12, y / 18, 6) > 0.52) t.ell(x, y, 2.2, 1.4, PAL.leafD[2 + ((h2(k, 3, 5) * 3) | 0)]); }
    for (const [x, y] of [[cx + 24, g - 112], [cx + 22, g - 122], [cx - 28, g - 96]]) { t.ball(x, y, 9, 4, PAL.copper, { d: 0, lo: 0.3 }); t.rect(x - 7, y + 2, 14, 2, PAL.cream[2]); }
    foliage(l, [[70, 178, 46], [390, 186, 46], [120, 214, 40], [342, 220, 40], [52, 214, 28], [412, 220, 28], [110, 130, 52], [350, 134, 52], [180, 152, 46], [284, 156, 46], [230, 118, 58], [160, 84, 52], [302, 84, 52], [230, 56, 52]], PAL.leafD, 41);
    foliage(f, [[34, 236, 22], [78, 244, 24], [122, 246, 18], [430, 240, 20], [384, 250, 24], [340, 252, 18]], PAL.leafT, 43);   // 手前の垂れた枝
    for (let k = 0; k < 9; k++) { const x = 40 + k * 46 + h2(k, 7, 3) * 20, y0 = 230 + h2(k, 8, 3) * 24; if (Math.abs(x - cx) < 60) continue; const L = 26 + h2(k, 9, 3) * 40; for (let j = 0; j < L; j++) { f.set(x + Math.sin(j * 0.2 + k) * 2, y0 + j, PAL.leafT[2 + (j & 1)]); if (j % 5 === 0) f.ell(x + Math.sin(j * 0.2 + k) * 2, y0 + j, 2, 1.2, PAL.leafD[4]); } }
    t.outline(null, 0.7); l.outline(C('#142c38')); f.outline(C('#142c38'));
    return { trunk: t.canvas(), leaf: l.canvas(), front: f.canvas(), ax: cx, ay: h };
  }

  // ---------------- 小物 ----------------
  const pc = {};
  function mk(w, h, ax, ay, fn, ol) { const b = new Buf(w, h); fn(b); if (ol !== 0) b.outline(ol || PLUM); return { c: b.canvas(), ax, ay }; }
  const W4 = PAL.wood, WD = PAL.woodD, WG = PAL.woodG, IR = PAL.iron, RO = PAL.rope;
  function crateB(b, x, y, w, h, R) { R = R || W4; b.rect(x, y, w, h, R[3]); for (let k = 0; k < h; k += 5) { b.rect(x, y + k, w, 1, R[4]); b.rect(x, y + k + 4, w, 1, R[1]); } b.rect(x, y, 2, h, R[4]); b.rect(x + w - 2, y, 2, h, R[2]); b.rect(x, y, w, 2, R[5]); b.rect(x, y + h - 2, w, 2, R[2]); b.line(x + 2, y + h - 3, x + w - 3, y + 2, R[2], 2); }
  function barrelB(b, x, y, w, h, R) { R = R || W4; for (let j = 0; j < h; j++) { const u = j / (h - 1) * 2 - 1, q = Math.round((1 - u * u) * 2); for (let i = -q; i < w + q; i++) { const v = 0.75 - (i / w) * 0.62; b.set(x + i, y + j, ((i + 40) % 4 === 0) ? R[1] : tone(R, U01(v), i, j, 0)); } } for (const j of [2, h - 4]) { b.rect(x - 1, y + j, w + 2, 2, IR[3]); b.rect(x - 1, y + j, 3, 1, IR[5]); b.rect(x + w - 2, y + j, 3, 2, IR[1]); } b.rect(x, y, w, 1, R[5]); }
  function basketB(b, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = j / h * 1.6; if (i < e || i > w - e) continue; b.set(x + i, y + j, ((i >> 1) + (j >> 1)) & 1 ? RO[3] : RO[2]); } b.rect(x - 1, y, w + 2, 2, RO[4]); b.rect(x - 1, y + 2, w + 2, 1, RO[1]); }
  function fishB(b, x, y, l, R, flip) { const s = flip ? -1 : 1; b.ball(x, y, l * 0.42, l * 0.2 + 1, R, { d: 0, lo: 0.2 }); b.poly([[x + s * l * 0.36, y], [x + s * l * 0.62, y - l * 0.2], [x + s * l * 0.62, y + l * 0.2]], R[2]); b.set(x - s * l * 0.26, y - 1, PLUM); b.line(x - s * l * 0.1, y - 1, x - s * l * 0.1, y + 1, R[1]); }
  const PROPS = {
    boat(v) {
      return mk(104, 78, 52, 66, b => {
        const y = 48;
        if (v === 0) { b.rect(50, 4, 3, 46, W4[3]); b.rect(50, 4, 1, 46, W4[5]); b.poly([[54, 8], [54, 40], [84, 38], [76, 22]], (x, yy) => tone(PAL.cream, U01(0.86 - (x - 54) * 0.012 - ((yy % 9) < 1 ? 0.2 : 0)), x, yy, 0.4)); b.poly([[54, 20], [54, 27], [80, 26], [77, 21]], PAL.blue[3]); b.poly([[48, 12], [48, 40], [28, 40]], (x, yy) => tone(PAL.cream, U01(0.6 + (x - 30) * 0.012), x, yy, 0.4)); b.poly([[52, 4], [62, 7], [52, 10]], PAL.red[3]); }
        b.poly([[6, y - 6], [14, y + 14], [84, y + 14], [99, y - 9], [92, y - 1], [14, y]], (x, yy) => { const k = Math.floor((yy - y + 8) / 5); return tone(v ? WG : PAL.blue, U01(0.78 - k * 0.14 - (x - 50) * 0.0025 - ((yy - y + 8) % 5 < 1 ? 0.24 : 0)), x, yy, 0.3); });
        b.poly([[5, y - 8], [13, y], [92, y - 1], [100, y - 11], [100, y - 7], [92, y + 3], [13, y + 4], [5, y - 4]], (x) => tone(v ? W4 : PAL.cream, 0.8 - (x - 40) * 0.003, x, 0, 0));
        b.ball(20, y + 6, 3.4, 3.4, PAL.red, { d: 0 }); b.ball(84, y + 5, 3.4, 3.4, PAL.honey, { d: 0 }); b.sag(24, y + 1, 80, y, 4, RO[3], RO[1]);
        if (v) { b.poly([[30, y - 2], [44, y - 12], [66, y - 11], [78, y - 1]], PAL.teal[3]); b.line(34, y - 3, 74, y - 3, PAL.teal[1]); }
      });
    },
    netpole() { return mk(76, 84, 38, 82, b => { for (const x of [8, 66]) { b.limb(x, 82, x + (x < 20 ? 3 : -3), 8, 4, WG); } b.limb(6, 12, 70, 12, 3, WG); for (let k = 0; k < 13; k++) for (let j = 0; j < 46; j++) { const x = 12 + k * 4.4 + Math.sin(j * 0.12 + k) * 1.4, sg = Math.sin(k / 12 * 3.14) * 9; if (j < 40 + sg - 8) { b.set(x, 14 + j, RO[j % 5 === 0 ? 3 : 2]); if (j % 6 === 3) b.line(x, 14 + j, x + 4.4, 14 + j + (k & 1 ? 1 : -1), RO[2]); } } for (const [x, y] of [[16, 48], [28, 55], [40, 57], [52, 53], [60, 46]]) b.ball(x, y, 3.2, 3.2, x % 3 ? PAL.red : PAL.cream, { d: 0 }); fishB(b, 25, 34, 15, PAL.blue); fishB(b, 48, 28, 13, PAL.teal, true); }); },
    campfire() { return mk(56, 30, 28, 28, b => { for (let k = 0; k < 7; k++) b.ball(6 + k * 7.4, 25 - (k % 2), 4.6, 3.6, PAL.stone, { d: 0.2, lo: 0.1 }); b.limb(12, 23, 42, 14, 5, WD); b.limb(44, 23, 14, 13, 5, WD); b.limb(28, 24, 29, 11, 4.4, WD); b.ell(12.4, 13, 2, 2, W4[5]); b.ell(43, 14, 2, 2, W4[5]); for (let k = 0; k < 8; k++) b.set(18 + k * 3, 21 + (k & 1), PAL.copper[4]); }); },
    basket() { return mk(48, 38, 24, 36, b => { basketB(b, 6, 16, 34, 20); fishB(b, 16, 14, 18, PAL.blue); fishB(b, 30, 12, 18, PAL.teal, true); fishB(b, 22, 9, 16, PAL.navy); fishB(b, 33, 16, 14, PAL.pink); }); },
    crates() { return mk(76, 56, 38, 54, b => { crateB(b, 6, 28, 26, 26); barrelB(b, 40, 26, 22, 28); crateB(b, 12, 8, 22, 20, WG); b.poly([[8, 10], [16, 3], [32, 3], [37, 10]], PAL.teal[3]); b.line(8, 10, 37, 10, PAL.teal[1]); b.sag(64, 32, 70, 50, 3, RO[3]); b.ball(68, 49, 5, 4, RO, { d: 0.4 }); }); },
    shell() { return mk(26, 20, 13, 18, b => { for (let a = 0; a <= 10; a++) { const q = Math.PI + a / 10 * Math.PI; b.line(13, 17, 13 + Math.cos(q) * 10, 17 + Math.sin(q) * 13, PAL.pink[a % 2 ? 4 : 3], 2); } b.rect(9, 16, 8, 2, PAL.pink[2]); }); },
    rocks() { return mk(64, 40, 32, 38, b => { b.ball(20, 27, 17, 13, PAL.rockB, { d: 0.4 }); b.ball(44, 30, 15, 10, PAL.rockC, { d: 0.4 }); b.ball(33, 32, 10, 7, PAL.rockA, { d: 0.3 }); for (let k = 0; k < 30; k++) { const x = 6 + h2(k, 1, 3) * 34, y = 15 + h2(k, 2, 3) * 8; if (b.get(x | 0, y | 0)) b.ell(x, y, 2, 1, PAL.leafD[3 + (k & 1)]); } }); },
    driftwood() { return mk(74, 30, 37, 28, b => { b.limb(6, 23, 62, 20, 9, WG); b.limb(40, 20, 54, 7, 5, WG); b.limb(22, 21, 14, 10, 4, WG); b.ell(64, 20, 4, 4.4, WG[5]); b.ell(64, 20, 2, 2.4, WG[3]); for (let k = 0; k < 6; k++) b.line(12 + k * 8, 21 + (k & 1) * 2, 17 + k * 8, 21 + (k & 1) * 2, WG[1]); }); },
    tidepool() { return mk(70, 20, 35, 18, b => { b.ell(35, 13, 33, 6, PAL.rockC[2]); b.ell(35, 12, 30, 5, PAL.teal[2]); b.ell(33, 11, 24, 3, PAL.teal[3]); b.line(18, 10, 34, 10, PAL.teal[5]); b.line(40, 13, 52, 13, PAL.teal[4]); for (let a = 0; a < 5; a++) { const q = a * 1.2566; b.line(48, 11, 48 + Math.cos(q) * 4, 11 + Math.sin(q) * 2.4, PAL.red[3], 2); } b.ball(6, 15, 5, 4, PAL.rockB, { d: 0 }); b.ball(64, 15, 5, 4, PAL.rockA, { d: 0 }); }); },
    nest() { return mk(44, 38, 22, 36, b => { for (let k = 0; k < 44; k++) { const x = 6 + h2(k, 1, 5) * 26, y = 25 + h2(k, 2, 5) * 9; b.line(x, y, x + 6, y + (k % 3) - 1, k & 1 ? RO[2] : RO[3]); } b.ball(17, 24, 4, 3.4, PAL.cream, { d: 0 }); b.ball(25, 24, 4, 3.4, PAL.blue, { d: 0, lo: 0.6 }); b.ball(29, 14, 7, 6, PAL.cream, { d: 0, lo: 0.4 }); b.ball(35, 9, 4, 4, PAL.cream, { d: 0, lo: 0.5 }); b.poly([[38, 9], [43, 10], [38, 12]], PAL.honey[3]); b.set(36, 8, PLUM); b.poly([[22, 13], [32, 12], [28, 18], [20, 17]], PAL.stone[3]); }); },
    grass() { return mk(40, 26, 20, 25, b => { b.blit(DEC.meadow[7], 2, 8); b.blit(DEC.ledge[2], 16, 11); b.blit(DEC.meadow[0], 22, 10); }, 0); },
    torch() { return mk(22, 52, 11, 50, b => { b.limb(11, 50, 11, 24, 4, WD); b.poly([[5, 16], [17, 16], [15, 26], [7, 26]], IR[2]); b.rect(5, 16, 12, 2, IR[4]); b.rect(6, 21, 10, 1, IR[4]); b.ball(11, 15, 5, 3, PAL.copper, { d: 0, lo: 0.4 }); }); },
    hearth() {
      return mk(132, 92, 66, 90, b => {   // 炉の大広間の、共同の炉
        const S2 = PAL.stone; stones(b, 8, 44, 116, 46, S2, 5); stones(b, 26, 8, 80, 38, S2, 7);
        b.poly([[22, 46], [32, 36], [100, 36], [110, 46]], S2[4]); b.rect(20, 44, 92, 4, S2[5]); b.rect(20, 48, 92, 2, S2[1]);
        for (let y = 50; y < 90; y++) for (let x = 34; x < 98; x++) { const u = (x - 66) / 32, a = 50 + 18 * (1 - Math.sqrt(Math.max(0, 1 - u * u))); if (y > a) b.set(x, y, tone(R_('#2a1420', '#541c24', '#8e2c28', '#d05a2c', '#f49a44'), U01((y - 56) / 40 + 0.1 - Math.abs(u) * 0.24), x, y, 1)); }
        for (let a = 0; a <= 22; a++) { const q = Math.PI + a / 22 * Math.PI, x = 66 + Math.cos(q) * 34, y = 68 + Math.sin(q) * 21; b.rect(x - 3, y - 3, 6, 6, S2[(a & 1) ? 4 : 3]); b.rect(x - 3, y + 2, 6, 1, S2[1]); }
        b.limb(44, 86, 88, 84, 6, WD); b.limb(52, 80, 80, 86, 5, WD); for (let k = 0; k < 16; k++) b.set(46 + k * 2.6, 87 - (k % 3), PAL.copper[3 + (k % 3)]);
        b.ball(66, 22, 11, 11, PAL.gold, { d: 0.3 }); b.ball(66, 22, 7, 7, PAL.copper, { d: 0.3 }); b.poly([[66, 14], [70, 22], [66, 29], [62, 22]], PAL.gold[5]);
        b.limb(14, 88, 18, 56, 2, IR); b.limb(20, 88, 22, 58, 2, IR); b.ball(116, 82, 7, 6, IR, { d: 0.2 });
      });
    },
    cart() { return mk(72, 54, 36, 52, b => { b.poly([[6, 14], [66, 14], [59, 38], [13, 38]], (x, y) => tone(IR, U01(0.66 - (x - 36) * 0.008 - ((x % 15) < 1 ? 0.24 : 0)), x, y, 0.3)); b.rect(4, 12, 64, 4, IR[4]); b.rect(4, 15, 64, 1, IR[1]); for (const [x, y, r, k] of [[16, 11, 7, 0], [28, 8, 8, 1], [42, 9, 8, 2], [55, 11, 6, 0]]) b.ball(x, y, r, r * 0.86, k === 1 ? PAL.gold : k === 2 ? PAL.stone : PAL.rockC, { d: 0.3 }); gem(b, 36, 9, 9, 2.6, CRY, 0.2); b.rect(12, 38, 48, 4, WD[3]); for (const x of [20, 52]) { b.ball(x, 45, 7, 7, IR, { d: 0, lo: 0.1, hi: 0.7 }); b.ball(x, 45, 3, 3, IR, { d: 0, lo: 0.5 }); } }); },
    beam() { return mk(76, 70, 38, 67, b => { for (const x of [6, 64]) { b.rect(x, 8, 7, 59, WD[3]); b.rect(x, 8, 2, 59, WD[4]); b.rect(x + 5, 8, 2, 59, WD[1]); for (let k = 0; k < 6; k++) b.rect(x + 2, 14 + k * 9, 3, 1, WD[2]); b.rect(x - 1, 60, 9, 7, PAL.stone[2]); b.rect(x - 1, 60, 9, 2, PAL.stone[4]); } b.rect(1, 3, 74, 8, WD[3]); b.rect(1, 3, 74, 2, WD[5]); b.rect(1, 9, 74, 2, WD[1]); for (let k = 0; k < 8; k++) b.rect(5 + k * 9, 6, 5, 1, WD[2]); b.line(13, 24, 25, 11, WD[4], 3); b.line(63, 24, 51, 11, WD[2], 3); b.line(38, 11, 38, 18, IR[3]); b.rect(35, 18, 7, 2, IR[2]); b.rect(35, 20, 7, 8, PAL.gold[4]); b.rect(37, 21, 3, 6, PAL.gold[5]); b.rect(35, 28, 7, 2, IR[1]); }); },
    oldbeam() { return mk(60, 84, 30, 80, b => { b.limb(10, 80, 16, 8, 7, WG); b.limb(48, 80, 42, 20, 7, WG); b.limb(6, 10, 52, 26, 7, WG); for (let k = 0; k < 6; k++) b.ball(6 + k * 9, 78 - (k % 3) * 2, 6, 5, PAL.rockC, { d: 0.3 }); b.sag(16, 14, 44, 30, 8, PAL.stone[4]); }); },
    mushroom() { return mk(44, 40, 22, 38, b => { const M = R_('#1c4a6a', '#2a7a98', '#44b4c0', '#80e4d8', '#c4fcec', '#f0fff8'); for (const [x, h, r] of [[13, 16, 9], [28, 27, 12], [37, 11, 6]]) { b.rect(x - 2, 38 - h, 5, h, PAL.cream[3]); b.rect(x + 1, 38 - h, 2, h, PAL.cream[1]); b.ball(x, 38 - h, r, r * 0.8, M, { d: 0.3, lo: 0.15, clip: (a, y) => y <= 39 - h }); b.rect(x - r + 1, 38 - h, r * 2 - 1, 1, M[1]); b.ell(x - r * 0.3, 38 - h - r * 0.4, 1.6, 1, M[5]); b.ell(x + r * 0.4, 38 - h - r * 0.2, 1.4, 1, M[4]); } }); },
    vane() { return mk(40, 118, 20, 116, b => { stones(b, 6, 96, 28, 20, PAL.stone, 3); b.rect(4, 94, 32, 4, PAL.stone[4]); b.rect(4, 97, 32, 1, PAL.stone[1]); b.limb(20, 94, 20, 14, 5, WD); b.rect(12, 34, 17, 3, WD[4]); b.line(14, 40, 20, 35, WD[2], 2); b.line(26, 40, 20, 35, WD[2], 2); b.ball(20, 12, 4, 4, PAL.gold, { d: 0 }); }); },
    stones() { return mk(50, 26, 25, 24, b => { b.ball(16, 17, 13, 8, PAL.stone, { d: 0.3 }); b.rect(4, 10, 24, 3, PAL.stone[5]); b.ball(37, 19, 10, 6, PAL.rockC, { d: 0.3 }); b.rect(29, 14, 17, 2, PAL.rockC[6]); for (let k = 0; k < 9; k++) b.set(6 + k * 4, 20 + (k & 1), PAL.leafD[3]); }); },
    pole() { return mk(40, 104, 20, 102, b => { b.limb(20, 102, 20, 6, 5, W4); b.rect(15, 94, 11, 8, PAL.stone[2]); b.rect(15, 94, 11, 2, PAL.stone[4]); b.ball(20, 6, 4, 4, PAL.gold, { d: 0 }); b.rect(6, 26, 14, 3, WD[3]); b.rect(6, 26, 14, 1, WD[5]); b.line(11, 34, 18, 29, WD[2], 2); for (let k = 0; k < 7; k++) b.rect(18, 40 + k * 8, 5, 2, k & 1 ? RO[3] : W4[2]); }); },
    bush() { return mk(72, 46, 36, 44, b => { foliage(b, [[18, 30, 14], [52, 30, 14], [35, 24, 17], [26, 18, 11], [44, 17, 11]], PAL.leafD, 51); for (let k = 0; k < 12; k++) FM.People.flower(b, 8 + h2(k, 1, 9) * 56, 12 + h2(k, 2, 9) * 24, 1, k % 3 ? PAL.pink : PAL.cream); }, C('#142c38')); },
    flowers() { return mk(72, 34, 36, 32, b => { for (let k = 0; k < 11; k++) { const x = 6 + k * 6, h = 14 + h2(k, 3, 9) * 12, R = [PAL.red, PAL.honey, PAL.purple, PAL.pink, PAL.blue][k % 5]; b.line(x, 32, x + (h2(k, 4, 9) - 0.5) * 4, 33 - h, GR[2]); b.line(x, 30, x + 4, 25, GR[3], 2); b.line(x, 28, x - 3, 23, GR[4]); FM.People.flower(b, x, 32 - h, 1.6, R); } for (let x = 2; x < 70; x++) { const h = 3 + vn(x / 3, 2, 8) * 8; b.line(x, 33, x, 33 - h, GR[2 + (x % 3)]); } }, C('#142c38')); },
    frame() { return mk(76, 78, 38, 76, b => { b.limb(10, 76, 14, 8, 5, W4); b.limb(66, 76, 62, 8, 5, W4); b.limb(6, 12, 70, 12, 5, W4); b.limb(8, 60, 68, 60, 4, W4); for (let k = 0; k < 13; k++) { const x = 17 + k * 3.5; b.line(x, 15, x, 58, RO[k & 1 ? 3 : 4]); } for (let j = 0; j < 22; j++) { const R = [PAL.green, PAL.leafY, PAL.pink, PAL.green, PAL.cream][(j / 3 | 0) % 5]; for (let k = 0; k < 44; k++) if (((k >> 1) + j) & 1) b.set(16 + k, 57 - j, R[3]); else b.set(16 + k, 57 - j, R[4]); } basketB(b, 4, 64, 18, 12); b.ball(9, 63, 4, 3, PAL.green, { d: 0 }); b.ball(16, 62, 4, 4, PAL.pink, { d: 0 }); }); },
    vinerope() { return mk(40, 60, 20, 58, b => { b.limb(20, 58, 20, 14, 7, WD); b.rect(12, 14, 17, 4, WD[4]); for (let k = 0; k < 6; k++) b.ell(20, 24 + k * 3, 8 - (k % 2), 2, RO[2 + (k & 1)]); b.line(27, 34, 38, 56, RO[3], 2); b.ball(12, 12, 4, 3, PAL.leafD, { d: 0 }); b.ball(27, 11, 5, 4, PAL.leafD, { d: 0 }); }); },
    pool() { return mk(150, 24, 75, 20, b => { b.ell(75, 14, 73, 8, PAL.stone[1]); b.ell(75, 13, 69, 7, PAL.teal[1]); b.ell(72, 12, 60, 5, PAL.teal[2]); b.line(24, 10, 64, 10, PAL.teal[4]); b.line(84, 13, 120, 13, PAL.teal[4]); b.line(50, 15, 74, 15, PAL.teal[3]); for (const [x, y] of [[40, 13], [102, 11], [116, 15]]) { b.ell(x, y, 6, 2, PAL.leafD[3]); b.line(x - 4, y - 1, x + 2, y - 1, PAL.leafD[4]); } FM.People.flower(b, 103, 8, 1.4, PAL.pink); }); },
    fern() { return mk(60, 40, 30, 39, b => { for (let k = 0; k < 9; k++) { const a = -2.75 + k * 0.29, L = 24 + h2(k, 1, 4) * 9; for (let j = 0; j < L; j++) { const x = 30 + Math.cos(a) * j, y = 38 + Math.sin(a) * j * 1.2 + j * j * 0.014, q = Math.sin(j / L * 3.14) * 5; b.set(x, y, PAL.leafT[4]); if (j > 4 && j % 2 === 0) { b.line(x, y, x - Math.sin(a) * q * 0.5, y + q * 0.6, PAL.leafT[3]); b.line(x, y, x + Math.sin(a) * q * 0.5, y - q * 0.5, PAL.leafT[2 + (k & 1)]); } } } }, C('#142c38')); },
    hive() { return mk(46, 58, 23, 56, b => { b.rect(6, 48, 34, 4, W4[3]); b.rect(6, 48, 34, 1, W4[5]); b.rect(9, 52, 4, 5, W4[2]); b.rect(33, 52, 4, 5, W4[1]); for (let k = 0; k < 6; k++) { const r = [9, 13, 15, 16, 16, 15][k]; b.ball(23, 14 + k * 6.4, r, 4.6, PAL.honey, { d: 0, lo: 0.25, hi: 0.95 }); b.rect(23 - r + 2, 17 + k * 6.4, r * 2 - 4, 1, PAL.honey[1]); } b.ell(23, 40, 5, 5, PAL.honey[0]); b.ell(23, 41, 3.6, 3.6, C('#2a1420')); b.rect(17, 46, 12, 2, W4[4]); b.poly([[14, 10], [23, 3], [32, 10]], PAL.copper[3]); b.line(14, 10, 32, 10, PAL.copper[1]); }); },
    ruinmill() {
      return mk(150, 172, 75, 170, b => {   // こわれた古い風車
        for (let y = 40; y < 170; y++) { const h = 26 + (y - 40) * 0.12; for (let x = Math.round(75 - h); x < 75 + h; x++) { if (y < 58 + h2(x >> 2, 3, 7) * 14 && x > 62) continue; const r = (y / 8) | 0, k = ((x + (r & 1) * 7) / 14) | 0; const mor = y % 8 === 0 || (x + (r & 1) * 7) % 14 === 0; b.set(x, y, mor ? PAL.stone[1] : tone(PAL.stone, U01(0.68 - (x - 75) / h * 0.26 + (h2(k, r, 8) - 0.5) * 0.2), x, y, 0.3)); } }
        b.rect(66, 136, 22, 34, C('#241a30')); b.ell(77, 136, 11, 9, C('#241a30')); for (const [x, y] of [[62, 92], [86, 112]]) { b.rect(x, y, 10, 13, C('#2c2038')); b.rect(x - 1, y + 13, 12, 2, PAL.stone[5]); }
        for (const [a, L] of [[0.5, 62], [2.2, 40], [3.7, 56], [5.2, 28]]) { const ex = 72 + Math.cos(a) * L, ey = 54 + Math.sin(a) * L; b.limb(72, 54, ex, ey, 4, WG); for (let k = 3; k < L / 7; k++) { const x = 72 + Math.cos(a) * k * 7, y = 54 + Math.sin(a) * k * 7; b.line(x, y, x - Math.sin(a) * 11, y + Math.cos(a) * 11, WG[3], 2); if (k % 2 && a < 4) b.poly([[x, y], [x - Math.sin(a) * 11, y + Math.cos(a) * 11], [x - Math.sin(a) * 9 + Math.cos(a) * 6, y + Math.cos(a) * 9 + Math.sin(a) * 6], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], PAL.cream[2]); } }
        b.ball(72, 54, 6, 6, WD, { d: 0 }); foliage(b, [[52, 160, 9], [100, 158, 11], [48, 140, 6], [54, 74, 6]], PAL.leafD, 61);
      });
    },
  };
  function stones(b, x, y, w, h, R, seed, sz) {   // 石積み
    sz = sz || 9;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = Math.floor(j / (sz * 0.72)), off = (r & 1) * sz * 0.7 + h2(r, seed, 1) * 5, k = Math.floor((i + off) / (sz * 1.5)), fx = (i + off) - k * sz * 1.5, fy = j - r * sz * 0.72;
      const m = fy < 1 || fx < 1;
      b.set(x + i, y + j, m ? R[1] : tone(R, U01(0.6 + (h2(k, r, seed) - 0.5) * 0.28 + (fy < 2.4 ? 0.14 : fy > sz * 0.72 - 1.6 ? -0.14 : 0) - (i / w - 0.4) * 0.16), i, j, 0.3));
    }
  }
  function prop(k, v) {
    const key = k + '|' + (v || 0);
    if (pc[key]) return pc[key];
    let o;
    if (k === 'tree') o = tree(v || 0); else if (k === 'bigtree') o = bigTree(); else o = PROPS[k] ? PROPS[k](v || 0) : mk(4, 4, 2, 4, () => { });
    return pc[key] = o;
  }
  // 崖にたれる蔦（ゆれる4枚）
  function vineSheet(len, seed) {
    const key = 'vs' + len + '|' + seed; if (pc[key]) return pc[key];
    const fr = [];
    for (let f = 0; f < 4; f++) {
      const b = new Buf(72, len);
      for (let k = 0; k < 9; k++) {
        const x0 = 8 + k * 6.4 + h2(k, seed, 1) * 5, L = len * (0.45 + h2(k, seed, 2) * 0.55), R = k % 3 === 1 ? PAL.leafT : PAL.leafD;
        for (let y = 0; y < L; y++) {
          const u = y / len, x = x0 + Math.sin(y * 0.045 + k * 1.7) * 3 + Math.sin(f / 4 * 6.283 + y * 0.02 + k) * u * 4;
          b.set(x, y, R[1]); b.set(x + 1, y, R[2]);
          const q = h2(k * 7, y >> 2, seed);
          if ((y & 3) === 0 && q < 0.72) { const s = q < 0.36 ? -1 : 1; b.ell(x + s * 2.6, y, 2.4, 1.5, R[3]); b.ell(x + s * 3, y - 0.6, 1.7, 0.9, R[4]); if (q < 0.05) FM.People.flower(b, x + s * 3, y + 2, 1, PAL.purple); }
        }
      }
      fr.push(b.outline(C('#1c3640')).canvas());
    }
    return pc[key] = fr;
  }

  FM.Nature = { CA, fields, paint, prop, vineSheet, foliage, trunk, stones, gem, CRY, AME, DEC, crateB, barrelB, basketB, fishB };
})(typeof window !== 'undefined' ? window : globalThis);
