// ふみあと崖町 ― 描画（場面の組み立て・光・粒子・チョークの想像）
// 絵そのものは px / people / nature / build / trinkets / ways / backdrop が描く。ここは「どこに・どの順で・どう光らせるか」。
(function (G) {
  'use strict';
  const FM = G.FM;
  const D = FM.D, U = FM.U, Wd = FM.World, A = FM.Art;
  const X_ = FM.Px, Pp = FM.People, Na = FM.Nature, Bu = FM.Build, Wy = FM.Ways, Bd = FM.Backdrop;
  const halfOf = X_.halfOf;
  const T = D.T, W = D.W, H = D.H, CS = D.CS, N = W * H, SEA = D.SEA;
  const WPX = W * CS, HPX = H * CS;
  const CH = 16, CPX = CH * CS, CART = CH * Na.CA;          // チャンク：16マス＝256（世界）＝512（絵のドット）
  const CW = Math.ceil(W / CH), CHN = Math.ceil(H / CH);
  const M = Wd.M;

  const R = {
    cv: null, g: null, dpr: 1, zd: 2, cam: { x: 0, y: 0 }, vw: 0, vh: 0, t: 0,
    lastTer: null, lastBg: null, worldVer: -1, fields: null,
    parts: [], known: new Map(), liftPos: {}, lastFrame: {},
    wind: 0.6, windT: 0, expo: null, lm: null, lmg: null, lmBase: null, lmKey: '',
    // 画面に重ねる表示の大きさ（設定の「表示の大きさ」）と、願いのアイコンの当たり判定
    ui: 1, wishHits: [], wishTop: {}, gfx: [], seenFx: new WeakSet(),
    // 場面を描く倍率（奇数倍のズームだけ、一段大きく描いて縮める）
    rs: 2, lod: false, sc: null, scg: null, slow: 0, light: false, clean: false,
  };

  // ---------------- 色 ----------------
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c, a) => a === undefined ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')' : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  const shadeHex = (h, k) => { const c = hex(h); return rgb(c.map(v => U.clamp(v * k, 0, 255))); };
  function hh(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 時刻ごとの明るさ（day）と、地上の物にかぶせる夜の色（ov）、日なたの光の色（sun）
  const NIGHT = [[0, 0.2, [22, 26, 86], 0.6], [4.4, 0.22, [30, 30, 92], 0.58], [5.5, 0.5, [92, 58, 116], 0.42], [6.6, 0.88, [120, 84, 110], 0.12], [7.6, 1, [120, 90, 110], 0], [16.4, 1, [150, 70, 80], 0], [17.4, 0.9, [170, 74, 70], 0.1], [18.4, 0.7, [120, 46, 90], 0.3], [19.5, 0.42, [58, 34, 104], 0.5], [20.8, 0.24, [26, 28, 90], 0.58], [24, 0.2, [22, 26, 86], 0.6]];
  function skyAt(h) {
    for (let i = 0; i < NIGHT.length - 1; i++) { const a = NIGHT[i], b = NIGHT[i + 1]; if (h >= a[0] && h <= b[0]) { const t = (h - a[0]) / (b[0] - a[0]); return { day: a[1] + (b[1] - a[1]) * t, ov: mix(a[2], b[2], t), oa: a[3] + (b[3] - a[3]) * t, h }; } }
    return { day: 0.2, ov: NIGHT[0][2], oa: 0.6, h };
  }

  // ---------------- 初期化・カメラ ----------------
  function init(cv) {
    R.cv = cv;
    R.g = cv.getContext('2d', { alpha: false });
    R.lm = document.createElement('canvas'); R.lm.width = W * 2; R.lm.height = H * 2;
    R.lmg = R.lm.getContext('2d');
    R.lmBase = document.createElement('canvas'); R.lmBase.width = W * 2; R.lmBase.height = H * 2;
    R.fg = document.createElement('canvas'); R.fgg = R.fg.getContext('2d');
    R.sc = document.createElement('canvas'); R.scg = R.sc.getContext('2d', { alpha: false });
    makeGlows();
    resize();
  }
  function resize() {
    const dpr = Math.max(1, Math.min(3, G.devicePixelRatio || 1));
    R.dpr = dpr;
    const w = Math.floor(G.innerWidth * dpr), h = Math.floor(G.innerHeight * dpr);
    R.cv.width = w; R.cv.height = h;
    R.cv.style.width = G.innerWidth + 'px'; R.cv.style.height = G.innerHeight + 'px';
    R.vw = w; R.vh = h;
    if (R.zd < 1) R.zd = zoomLevels()[0];
    clampCam();
  }
  // ズームの段。いちばん引くと町ぜんたいが入り、寄ると住民の表情まで見える
  function zoomLevels() {
    const fit = Math.max(R.vw / WPX, R.vh / HPX), top = Math.max(6, Math.round(5 * R.dpr)), out = [];
    if (fit < 0.9) out.push(Math.round(fit * 1000 + 0.5) / 1000);
    for (const z of [1, 2, 3, 4, 6, 8, 10, 12]) if (z <= top && z >= Math.min(1, fit)) out.push(z);
    return out;
  }
  function clampCam() {
    const vw = R.vw / R.zd, vh = R.vh / R.zd;
    if (vw >= WPX) R.cam.x = (WPX - vw) / 2; else R.cam.x = U.clamp(R.cam.x, 0, WPX - vw);
    if (vh >= HPX) R.cam.y = (HPX - vh) / 2; else R.cam.y = U.clamp(R.cam.y, 0, HPX - vh);
  }
  function screenToWorld(sx, sy) { return [R.cam.x + sx * R.dpr / R.zd, R.cam.y + sy * R.dpr / R.zd]; }
  function worldToScreen(wx, wy) { return [(wx - R.cam.x) * R.zd / R.dpr, (wy - R.cam.y) * R.zd / R.dpr]; }
  function centerOn(wx, wy) { R.cam.x = wx - R.vw / R.zd / 2; R.cam.y = wy - R.vh / R.zd / 2; clampCam(); }
  function setZoom(z, sx, sy) {
    const [wx, wy] = sx === undefined ? [R.cam.x + R.vw / R.zd / 2, R.cam.y + R.vh / R.zd / 2] : screenToWorld(sx, sy);
    R.zd = z;
    if (sx === undefined) centerOn(wx, wy);
    else { R.cam.x = wx - sx * R.dpr / R.zd; R.cam.y = wy - sy * R.dpr / R.zd; clampCam(); }
  }
  function view() {
    const x0 = R.cam.x, y0 = R.cam.y, x1 = x0 + R.vw / R.zd, y1 = y0 + R.vh / R.zd;
    return { x0, y0, x1, y1, cx0: Math.max(0, Math.floor(x0 / CS) - 1), cy0: Math.max(0, Math.floor(y0 / CS) - 1), cx1: Math.min(W - 1, Math.ceil(x1 / CS) + 1), cy1: Math.min(H - 1, Math.ceil(y1 / CS) + 1) };
  }
  let XZ = 0;   // 0 なら画面の倍率（zd）、場面を描いている間は rs
  function worldXf(g) {
    const z = XZ || R.zd;
    g.setTransform(z, 0, 0, z, -Math.round(R.cam.x * z), -Math.round(R.cam.y * z));
  }
  // 絵を世界座標に置く（絵は世界の2倍の細かさ）。引いたときは半分の絵を使う
  function put(g, c, x, y) { if (R.lod) g.drawImage(halfOf(c), x, y); else g.drawImage(c, x, y, c.width / 2, c.height / 2); }
  function putS(g, c, x, y, k) { g.drawImage(R.lod ? halfOf(c) : c, x, y, c.width / 2 * k, c.height / 2 * k); }
  const snap = (v) => Math.round(v * 2) / 2;

  // ---------------- 地形（16マス四方の板を、少しずつ描きためる） ----------------
  const isOpenT = (t) => t === T.AIR || t === T.WATER;
  const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const Ck = []; for (let k = 0; k < CW * CHN; k++) Ck.push({ hi: null, lo: null, st: 0, empty: false, use: 0 });
  const HI_MAX = 80;
  let job = null, jb32 = null, dirty = [], tmpC = null, rough = null, useN = 0;
  const now = () => (G.performance ? G.performance.now() : Date.now());
  function syncWorld(w) {
    if (R.worldVer === w.ver) return;
    R.worldVer = w.ver;
    const F = Na.fields(w), O = R.fields;
    if (!R.lastTer) {
      for (const c of Ck) c.st = 0;
      job = null; dirty = [];
    } else {
      const m = new Uint8Array(N); let any = false;
      for (let i = 0; i < N; i++) {
        const big = R.lastTer[i] !== w.ter[i] || R.lastBg[i] !== w.bg[i];
        const small = !big && (O.cov[i] !== F.cov[i] || O.far[i] !== F.far[i] || O.dep[i] !== F.dep[i]);
        if (!big && !small) continue;
        any = true; const x = i % W, y = (i / W) | 0, r = big ? 3 : 1;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Wd.inb(x + dx, y + dy)) m[(y + dy) * W + x + dx] = 1;
      }
      if (any) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { let e = x; while (e + 1 < W && m[y * W + e + 1] && Math.floor((e + 1) / CH) === Math.floor(x / CH)) e++; dirty.push([x, y, e - x + 1]); x = e; }
      // 大きく変わった板（別の町を読みこんだときなど）は、行ごとに直すより描き直すほうが早い
      const cnt = {}; for (const [x, y] of dirty) { const k = Math.floor(y / CH) * CW + Math.floor(x / CH); cnt[k] = (cnt[k] || 0) + 1; }
      for (const k in cnt) if (cnt[k] > 7) { Ck[k].st = 0; Ck[k].empty = false; if (job && job.k === +k) job = null; }
      dirty = dirty.filter(([x, y]) => Ck[Math.floor(y / CH) * CW + Math.floor(x / CH)].st !== 0);
    }
    R.lastTer = new Uint8Array(w.ter); R.lastBg = new Uint8Array(w.bg); R.fields = F;
    computeExposure(w); makeRough(w); R.lmKey = '';
  }
  // まだ描けていない所の、とりあえずの色（1マス1画素）
  function makeRough(w) {
    rough = rough || mkC(W, H); const g = rough.getContext('2d'), im = g.createImageData(W, H), d = new Uint32Array(im.data.buffer), P = X_.PAL;
    for (let i = 0; i < N; i++) { const t = w.ter[i], y = (i / W) | 0; d[i] = t === T.AIR ? (w.bg[i] ? P.cave[2] : R.fields.far[i] ? P.navy[3] : 0) : t === T.WATER ? 0 : t === T.SAND ? P.sand[3] : t === T.SOIL ? P.soil[3] : t === T.BASALT ? P.basalt[2] : R.fields.dep[i] > 3 ? P.deep[4] : (y < 46 ? P.rockA : y < 72 ? P.rockD : P.rockC)[3]; }
    g.putImageData(im, 0, 0);
  }
  function startJob(k) { if (!jb32) jb32 = new Uint32Array(CART * CART); jb32.fill(0); job = { k, row: 0 }; }
  function stepJob(w) {
    const ci = job.k % CW, cj = (job.k / CW) | 0, nx = Math.min(CH, W - ci * CH), ny = Math.min(CH, H - cj * CH);
    if (job.row < ny) { Na.paint(w, R.fields, ci * CH, cj * CH + job.row, nx, 1, jb32, CART, 0, job.row * Na.CA); job.row++; return; }
    const c = Ck[job.k]; let any = false; for (let i = 0; i < jb32.length; i += 3) if (jb32[i]) { any = true; break; }
    c.empty = !any; c.st = 2; job = null;
    if (!any) { c.hi = c.lo = null; return; }
    if (!c.hi) c.hi = mkC(CART, CART); if (!c.lo) c.lo = mkC(CART / 2, CART / 2);
    c.hi.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(jb32.buffer), CART, CART), 0, 0);
    const lg = c.lo.getContext('2d'); lg.imageSmoothingEnabled = true; lg.globalCompositeOperation = 'copy'; lg.drawImage(c.hi, 0, 0, CART / 2, CART / 2);
    lg.globalCompositeOperation = 'source-over';   // もどしておかないと、あとで1マスだけ直したときに板のほかの部分が消える
    c.use = ++useN; evict();
  }
  function evict() { let n = 0; for (const c of Ck) if (c.hi) n++; while (n > HI_MAX) { let o = null; for (const c of Ck) if (c.hi && (!o || c.use < o.use)) o = c; o.hi = null; o.st = 1; n--; } }
  function stepDirty(w) {
    const [x, y, n] = dirty.shift(), ci = Math.floor(x / CH), cj = Math.floor(y / CH), k = cj * CW + ci, c = Ck[k];
    if (job && job.k === k) startJob(k);
    if (c.st === 0) return;
    if (c.empty) { c.st = 0; c.empty = false; return; }
    const pw = n * Na.CA, b = new Uint32Array(pw * Na.CA); Na.paint(w, R.fields, x, y, n, 1, b, pw, 0, 0);
    if (!tmpC) tmpC = mkC(CART, Na.CA); const tg = tmpC.getContext('2d'); tg.putImageData(new ImageData(new Uint8ClampedArray(b.buffer), pw, Na.CA), 0, 0);
    const lx = (x - ci * CH) * Na.CA, ly = (y - cj * CH) * Na.CA;
    if (c.hi) { const g = c.hi.getContext('2d'); g.clearRect(lx, ly, pw, Na.CA); g.drawImage(tmpC, 0, 0, pw, Na.CA, lx, ly, pw, Na.CA); }
    if (c.lo) { const g = c.lo.getContext('2d'); g.clearRect(lx / 2, ly / 2, pw / 2, Na.CA / 2); g.imageSmoothingEnabled = true; g.drawImage(tmpC, 0, 0, pw, Na.CA, lx / 2, ly / 2, pw / 2, Na.CA / 2); }
  }
  // 見えている板 → 近い板の順に、決めた時間だけ描きためる
  function pickChunk(v, visOnly) {
    let best = -1, bd = 1e9; const mx = (v.x0 + v.x1) / 2 / CPX - 0.5, my = (v.y0 + v.y1) / 2 / CPX - 0.5, hx = (v.x1 - v.x0) / 2 / CPX + 0.5, hy = (v.y1 - v.y0) / 2 / CPX + 0.5;
    for (let k = 0; k < Ck.length; k++) { const c = Ck[k]; if (c.st === 2) continue; const dx = Math.abs(k % CW - mx), dy = Math.abs(((k / CW) | 0) - my), vis = dx < hx && dy < hy; if (visOnly && !vis) continue; if (c.st === 1 && !(vis && !R.lod)) continue; const q = dx * dx + dy * dy + (vis ? 0 : 1000); if (q < bd) { bd = q; best = k; } }
    return best;
  }
  function pump(w, ms, visOnly) {
    const t0 = now(), v = view(); let n = 0;
    while (now() - t0 < ms) {
      if (dirty.length) { stepDirty(w); n++; continue; }
      if (!job) { const k = pickChunk(v, visOnly); if (k < 0) return n; startJob(k); }
      stepJob(w); n++;
    }
    return n;
  }
  function flush(S) {
    R.flushed = 1; syncWorld(S.w); pump(S.w, 60000, true); while (job) stepJob(S.w); }
  function warmChunks(S, ms) { syncWorld(S.w); return pump(S.w, ms || 2, false); }
  function visibleMissing(v) { for (let cj = Math.max(0, Math.floor(v.y0 / CPX)); cj <= Math.min(CHN - 1, Math.floor(v.y1 / CPX)); cj++) for (let ci = Math.max(0, Math.floor(v.x0 / CPX)); ci <= Math.min(CW - 1, Math.floor(v.x1 / CPX)); ci++) { const c = Ck[cj * CW + ci]; if (c.st === 0) return true; if (!R.lod && c.st === 1) return true; } return false; }
  function drawTerrain(g, S, v) {
    const z = XZ || R.zd, ox = Math.round(R.cam.x * z), oy = Math.round(R.cam.y * z);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const ci0 = Math.max(0, Math.floor(v.x0 / CPX)), ci1 = Math.min(CW - 1, Math.floor(v.x1 / CPX)), cj0 = Math.max(0, Math.floor(v.y0 / CPX)), cj1 = Math.min(CHN - 1, Math.floor(v.y1 / CPX));
    for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
      const c = Ck[cj * CW + ci]; if (c.empty) continue;
      const x0 = Math.round(ci * CPX * z) - ox, y0 = Math.round(cj * CPX * z) - oy, x1 = Math.round((ci + 1) * CPX * z) - ox, y1 = Math.round((cj + 1) * CPX * z) - oy;
      if (c.hi && !R.lod) { c.use = ++useN; g.drawImage(c.hi, x0, y0, x1 - x0, y1 - y0); }
      else if (c.lo) g.drawImage(c.lo, x0, y0, x1 - x0, y1 - y0);
      else g.drawImage(rough, ci * CH, cj * CH, Math.min(CH, W - ci * CH), Math.min(CH, H - cj * CH), x0, y0, Math.min(CH, W - ci * CH) * CS * z, Math.min(CH, H - cj * CH) * CS * z);
    }
  }
  // 地形の板は捨てない。次の町との違いだけを描き直すので、タイトルから入ったときに待たせない
  function resetWorld() { bulbCache = null; R.worldVer = -1; R.known.clear(); R.parts.length = 0; R.birds = []; R.joys = {}; R.lastDone = null; R.firstFrame = true; }

  // ---------------- 明るさ（日光の届き方） ----------------
  function computeExposure(w) {
    const dist = new Uint8Array(N).fill(255), q = new Int32Array(N); let qh = 0, qt = 0;
    for (let i = 0; i < N; i++) { const t = w.ter[i]; if ((t === T.AIR && !w.bg[i]) || t === T.WATER) { dist[i] = 0; q[qt++] = i; } }
    while (qh < qt) {
      const c = q[qh++], x = c % W, y = (c / W) | 0, d = dist[c] + 1;
      if (d > 30) continue;
      if (x > 0 && dist[c - 1] > d) { dist[c - 1] = d; q[qt++] = c - 1; }
      if (x < W - 1 && dist[c + 1] > d) { dist[c + 1] = d; q[qt++] = c + 1; }
      if (y > 0 && dist[c - W] > d) { dist[c - W] = d; q[qt++] = c - W; }
      if (y < H - 1 && dist[c + W] > d) { dist[c + W] = d; q[qt++] = c + W; }
    }
    R.expo = dist;
  }
  const CAVE = [38, 20, 58];
  // 1マスを2×2に分けた、暗さの地図。洞の中はすみれ色、夜の外は群青
  function buildLightBase(w, sky) {
    const key = sky.day.toFixed(2) + '|' + sky.oa.toFixed(2) + '|' + R.worldVer;
    if (key === R.lmKey) return;
    R.lmKey = key;
    const g = R.lmBase.getContext('2d'), img = g.createImageData(W * 2, H * 2), d = img.data, ov = sky.ov, oa = sky.oa;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, dist = R.expo[i], open = isOpenT(w.ter[i]);
      const e = U.clamp(dist / 6, 0, 1), hs = w.bOcc[i] >= 0 ? 0.35 : 1, cv = hs * (open ? U.clamp((dist - 1.5) * 0.06, 0, 0.36) : U.clamp((dist - 2) * 0.04, 0, 0.18));   // 建物の中は、灯があるので暗くしすぎない
      const a = 1 - (1 - oa * (1 - e * 0.35)) * (1 - cv), t = a > 0.001 ? cv / (cv + oa * (1 - e * 0.35) + 0.0001) : 0, al = Math.round(U.clamp(a, 0, 0.78) * 255);
      const r = ov[0] + (CAVE[0] - ov[0]) * t, gg = ov[1] + (CAVE[1] - ov[1]) * t, b = ov[2] + (CAVE[2] - ov[2]) * t;
      for (let k = 0; k < 4; k++) { const o = ((y * 2 + (k >> 1)) * W * 2 + x * 2 + (k & 1)) * 4; d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = al; }
    }
    g.putImageData(img, 0, 0);
  }
  function needDark(v, sky) {
    if (sky.oa > 0.004) return true;
    for (let y = v.cy0; y <= v.cy1; y += 2) for (let x = v.cx0; x <= v.cx1; x += 2) if (R.expo[y * W + x] > 2) return true;
    return false;
  }
  // 光の形（キャッシュ）
  const GLOW = {};
  function makeGlows() {
    const mkG = (key, inner, outer) => {
      const c = mkC(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); GLOW[key] = c;
    };
    mkG('cut', 'rgba(255,255,255,1)', 'rgba(255,255,255,0.62)');
    mkG('warm', 'rgba(255,196,110,0.9)', 'rgba(255,150,60,0.25)');
    mkG('fire', 'rgba(255,170,70,1)', 'rgba(255,100,30,0.35)');
    mkG('cool', 'rgba(130,240,240,0.9)', 'rgba(60,190,220,0.25)');
    mkG('gold', 'rgba(255,230,140,1)', 'rgba(255,190,80,0.35)');
    mkG('pink', 'rgba(255,160,200,1)', 'rgba(255,110,170,0.3)');
  }

  // ---------------- ふみあと ----------------
  const P0 = X_.PAL;
  const trailC = new Map();
  // 踏まれた地面：うすい足あと → 道すじ → 踏み固められた道 → 住民が石を敷いた道
  function trailCell(mat, lv, v) {
    const key = mat + lv + v; let c = trailC.get(key); if (c) return c;
    const b = new X_.Buf(32, 14), PAT = mat === 's' ? [P0.sandW[3], P0.sandW[4], P0.sand[5]] : [X_.C('#c89a68'), X_.C('#e8c48c'), X_.C('#fbe6b4')];
    if (lv === 0) { for (let k = 0; k < 3; k++) { const x = 3 + k * 10 + ((v * 5 + k * 3) % 5), y = 3 + (k & 1); b.ell(x, y, 2.6, 1.3, PAT[mat === 's' ? 0 : 1]); b.set(x + 3, y - 1, PAT[mat === 's' ? 0 : 1]); } }
    else {
      const h = lv === 1 ? 4 : lv === 2 ? 6 : 7;
      for (let x = 0; x < 32; x++) { const q = X_.vn(x / 5 + v * 32 / 5, lv, 77), e = h - 1.4 + q * 2.4; for (let y = 0; y < e; y++) { if (lv === 1 && X_.h2(x, y, v) < 0.24) continue; b.set(x, 1 + y, y < 1 ? PAT[2] : y > e - 1.6 ? PAT[0] : X_.h2(x >> 1, y, v + 4) < 0.16 ? PAT[2] : PAT[1]); } }
      if (lv >= 1) for (let k = 0; k < 3; k++) { const x = 4 + k * 10 + (v * 3 % 4); b.ell(x, 3 + (k & 1), 2, 1, PAT[0]); }
      if (lv === 3) for (let k = 0; k < 4; k++) { const x = k * 8 + ((v + k) & 1), R1 = (k + v) % 3 === 0 ? P0.rockC : P0.stone; b.rect(x, 1, 7, 5, R1[3]); b.rect(x, 1, 6, 1, P0.stone[5]); b.rect(x, 2, 1, 3, R1[4]); b.rect(x, 6, 7, 1, R1[1]); b.rect(x + 7, 2, 1, 4, P0.stone[1]); }
      if (lv === 2) for (let k = 0; k < 2; k++) { const x = 5 + k * 17 + v; b.ball(x, h, 2, 1.6, P0.stone, { d: 0, lo: 0.5 }); }
    }
    c = b.canvas(); trailC.set(key, c); return c;
  }
  // 登られた岩肌：白いこすれ → 手がかりの杭 → 住民が張った綱
  function climbCell(lv, v) {
    const key = 'c' + lv + v; let c = trailC.get(key); if (c) return c;
    const b = new X_.Buf(20, 34), WT = X_.C('#fffdf2'), W2 = X_.C('#e8d8d0'), n = [3, 4, 6, 7, 7][lv];
    // 手と靴がこすった、短い斜めの筋（3本ひと組）
    for (let k = 0; k < n; k++) { const y = 1 + (k * 32 / n) + X_.h2(k, v, 3) * 3, x = 1 + X_.h2(k, v, 4) * 8, l = 3 + X_.h2(k, v, 5) * (3 + lv), d = k & 1 ? 0.8 : -0.5; for (let m = 0; m < (lv > 0 ? 3 : 2); m++) b.line(x + m * 3 + (d < 0 ? 3 : 0), y + m, x + m * 3 + l * d + (d < 0 ? 3 : 0), y + l - m, m === 1 ? WT : W2, lv > 1 && m === 1 ? 2 : 1); if (lv > 0) b.set(x + 9, y + l + 1, W2); }
    if (lv >= 3) { for (const y of [6, 22]) { b.rect(0, y, 12, 4, P0.wood[3]); b.rect(0, y, 12, 1, P0.wood[5]); b.rect(0, y + 4, 12, 1, P0.plum); b.rect(11, y - 1, 2, 6, P0.wood[4]); } }
    if (lv >= 4) { for (let y = 0; y < 34; y++) { b.rect(14, y, 3, 1, P0.rope[(y >> 1) & 1 ? 3 : 2]); b.set(13, y, P0.plum); b.set(17, y, P0.plum); } b.ball(15, 14, 3, 2.4, P0.rope, { d: 0, lo: 0.4 }); }
    c = b.canvas(); trailC.set(key, c); return c;
  }
  function drawTrails(g, S, v) {
    const tr = S.tr, F = S.w.F, w = S.w; worldXf(g);
    for (let cy = v.cy0; cy <= v.cy1; cy++) for (let cx = v.cx0; cx <= v.cx1; cx++) {
      const i = cy * W + cx, wv = tr.walk[i], cv = tr.climb[i];
      if (wv > 2 && (F[i] & Wd.STAND) && !(F[i] & (Wd.PLAT | Wd.BFLOOR)) && cy + 1 < H && !isOpenT(w.ter[i + W])) {
        const lv = wv < 6 ? 0 : wv < 18 ? 1 : wv < 45 ? 2 : 3;
        g.globalAlpha = lv === 0 ? 0.5 + wv / 14 : 1; put(g, trailCell(w.ter[i + W] === T.SAND ? 's' : 'r', lv, (cx * 7 + cy) & 3), cx * CS, (cy + 1) * CS - 0.5); g.globalAlpha = 1;
      }
      if (cv > 0.8 && (F[i] & Wd.CLIMB)) {
        const wl = Wd.climbFaceAt(w, cx - 1, cy), lv = cv < 3 ? 0 : cv < 6 ? 1 : cv < 9 ? 2 : cv < 28 ? 3 : 4, c = climbCell(lv, (cx + cy) & 3);
        g.globalAlpha = tr.day[i] > 0 ? 1 : 0.78;
        if (wl) { g.save(); g.translate(cx * CS, 0); g.scale(-1, 1); put(g, c, 1, cy * CS); g.restore(); g.globalAlpha = 1; } else { put(g, c, (cx + 1) * CS + 1, cy * CS); g.globalAlpha = 1; }
      }
    }
  }
  function drawTrailView(g, S, v) {
    const tr = S.tr, F = S.w.F;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(10,14,30,0.58)'; g.fillRect(0, 0, R.vw, R.vh);
    worldXf(g);
    const cols = FM.Sim.COM_KEYS.map(c => mix(hex(D.COMS[c].color), [255, 255, 255], 0.15));
    const sc = Math.max(1, 2 / R.zd);
    for (let cy = v.cy0; cy <= v.cy1; cy++) for (let cx = v.cx0; cx <= v.cx1; cx++) {
      const i = cy * W + cx;
      const wv = tr.walk[i], cv = tr.climb[i];
      if (wv + cv < 0.6) continue;
      let best = 0, bv = 0;
      for (let k = 0; k < 4; k++) if (tr.com[k][i] > bv) { bv = tr.com[k][i]; best = k; }
      const c = cols[best];
      if (cv > 0.6) {
        const k = Math.min(1, Math.log(1 + cv) / Math.log(30));
        g.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * k).toFixed(2) + ')';
        g.fillRect(cx * CS + 8 - 2 * sc, cy * CS, 4 * sc, CS);
        g.fillStyle = rgb(c, 0.95); g.fillRect(cx * CS + 8 - sc, cy * CS, 2 * sc, CS);
      }
      if (wv > 0.6) {
        const k = Math.min(1, Math.log(1 + wv) / Math.log(60));
        const hgt = Math.round((2 + k * 4) * sc);
        const fy = (F[i] & Wd.STAIR) ? cy * CS + 7 : (cy + 1) * CS - hgt;
        g.fillStyle = rgb(c, 0.45 + 0.55 * k);
        g.fillRect(cx * CS, fy, CS, hgt);
      }
    }
  }

  // ---------------- 小物 ----------------
  const flameAt = (g, n, x, y, ph) => { const c = A.flame(n, (Math.floor(R.t * 10 + (ph || 0)) % 6 + 6) % 6); put(g, c, x - c.width / 4, y - c.height / 2 + 1); };
  const LOW = { bench: 1, flower: 1, lamp: 1, swing: 1, stall: 1 };
  // 建物が建った・足もとが掘られた所の草木は片づける
  function rooted(w, p) {
    const i = p.y * W + p.x, b = w.bOcc[i] >= 0 ? w.structs.get(w.bOcc[i]) : null; if (b && !b.nature && !(p.k === 'tree' && LOW[b.type])) return false;   // 木の足もとのベンチや花壇は、木陰になるので残す
    return p.y + 1 >= H || !isOpenT(w.ter[i + W]);
  }
  const PLANT = { tree: 1, bush: 1, flowers: 1, grass: 1, fern: 1, mushroom: 1, shell: 1, rocks: 1, driftwood: 1, tidepool: 1, stones: 1, crates: 1, basket: 1, oldbeam: 1, beam: 1, cart: 1 };
  function drawProps(g, S, v, sky) {
    worldXf(g); const w = S.w, h = sky.h;
    for (const p of w.props) {
      const px = p.x * CS + 8, py = (p.y + 1) * CS;
      if (px < v.x0 - 130 || px > v.x1 + 130 || py < v.y0 - 20 || py > v.y1 + 200) continue;
      if (p.k === 'vines') { const fr = Na.vineSheet((p.h || 12) * 32, 3), f = Math.floor((R.t * (0.8 + R.wind)) % 4); put(g, fr[f], p.x * CS - 6, p.y * CS - 3); continue; }
      if (p.k === 'boat' && !p.away) continue; // 漁に出る舟は別に描く
      if (PLANT[p.k] && !rooted(w, p)) continue;
      const o = Na.prop(p.k, p.s !== undefined ? p.s : p.v);
      if (o.trunk) {
        const x = px - o.ax / 2, y = py - o.ay / 2, s = Math.sin(R.t * 1.2 + p.x * 0.7) * R.wind * 1.3, lf = R.lod ? halfOf(o.leaf) : o.leaf, k = R.lod ? 1 : 2, lw = o.leaf.width / 2, lh = o.leaf.height / 2, cut = Math.round(lh * 0.42);
        if (p.k === 'bigtree') { put(g, o.leaf, x + snap(s * 0.6), y); put(g, o.trunk, x, y); }
        else { put(g, o.trunk, x, y); g.drawImage(lf, 0, cut * k, lf.width, lf.height - cut * k, x + snap(s * 0.45), y + cut, lw, lh - cut); g.drawImage(lf, 0, 0, lf.width, cut * k, x + snap(s), y, lw, cut); }
        if (o.front) put(g, o.front, x + snap(s * 0.6), y);
        continue;
      }
      put(g, o.c, px - o.ax / 2, py - o.ay / 2);
      if (p.k === 'pole' && p.com) {
        const L = S.lantern[p.com], lit = L && L.lit ? 1 : 0;
        put(g, A.flag(p.com, Math.floor(R.t * (4 + R.wind * 5) + p.x) % 6), px + 1, py - 51);
        put(g, A.poleLamp(lit), px - 13, py - 37);
      }
      if (p.k === 'vane') put(g, A.rotor(Math.floor(R.t * (5 + R.wind * 14)) % 8), px - 13, py - 65);
      if (p.k === 'campfire') { const big = h > 16 || h < 7.5; flameAt(g, big ? 1 : 0, px, py - 5, p.x); if (big) { flameAt(g, 0, px - 5, py - 4, 2); flameAt(g, 0, px + 5, py - 4, 4); } }
      if (p.k === 'hearth') { flameAt(g, 1, px - 9, py - 3, 1); flameAt(g, 1, px + 9, py - 3, 3); flameAt(g, 2, px, py - 3, 0); }
      if (p.k === 'torch') flameAt(g, 0, px, py - 17, p.x);
    }
  }

  // ---------------- 道・建物 ----------------
  function inView(s, v) {
    if (s.kind === 'building') return !((s.x + s.w + 3) * CS < v.x0 || (s.x - 3) * CS > v.x1 || (s.y + s.h + 1) * CS < v.y0 || (s.y - 5) * CS > v.y1);
    const b = s._bb || (s._bb = Wy.bbox(s.cells));
    return !((b[2] + 3) * CS < v.x0 || (b[0] - 3) * CS > v.x1 || (b[3] + 12) * CS < v.y0 || (b[1] - 4) * CS > v.y1);
  }
  // 建つときの動き：0→1（建物 0.95 秒、道はマスの数に合わせる）
  function bornP(s) {
    if (R.snap) return 1;
    let k = R.known.get(s.id);
    if (!k) {
      const bb = s.kind === 'building' ? [s.x, s.y, s.x + s.w - 1, s.y + s.h - 1] : Wy.bbox(s.cells);
      k = { t: R.firstFrame ? -99 : R.t, bb, dig: s.kind === 'dig', dur: s.kind === 'building' ? 0.95 : Math.min(1.1, 0.35 + (s.cells ? s.cells.length : 1) * 0.05) }; R.known.set(s.id, k);
      if (!R.firstFrame) { if (k.dig) digBurst(s); else dustBox(bb, 10, s.kind === 'building' ? 7 : 4); if (FM.Audio) FM.Audio.sfx('build'); }
    }
    return U.clamp((R.t - k.t) / k.dur, 0, 1);
  }
  const back1 = (t) => { t = U.clamp(t, 0, 1); const q = t - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; };
  function liftBasket(S, s) {
    const top = s.cells[0], bot = s.cells[s.cells.length - 1], yT = top[1] * CS, yB = (bot[1] + 1) * CS; let target = yB - 1, rider = null;
    for (const a of S.agents) { if (a.hidden || a.moveM !== M.LIFT || !a.path) continue; if (a.cell % W === top[0] && a.y >= yT - 2 && a.y <= yB + 2) { target = a.y; rider = a; break; } }
    const cur = R.liftPos[s.id] === undefined ? target : R.liftPos[s.id];
    if (!R.snap && s._bT !== R.t) { s._bT = R.t; R.liftPos[s.id] = rider ? cur + (target - cur) * Math.min(1, R.dt * 14) : cur + U.clamp(target - cur, -46 * R.dt, 46 * R.dt); }
    return snap(R.snap ? cur : R.liftPos[s.id]);
  }
  function drawStructs(g, S, v, ghostId, part) {
    worldXf(g);
    for (const s of S.w.structs.values()) {
      if (s.kind === 'building' || (part === 'front' && s.kind !== 'lift') || !inView(s, v) || s.id === ghostId) continue;
      const p = bornP(s);
      if (p < 1) {
        g.save(); const b = s._bb || (s._bb = Wy.bbox(s.cells)), up = s.kind === 'ladder' || s.kind === 'lift', x0 = (b[0] - 3) * CS, x1 = (b[2] + 4) * CS, y0 = (b[1] - 4) * CS, y1 = (b[3] + 12) * CS, L = s.kind === 'stairs' ? (s.dir || 1) > 0 : true;
        g.beginPath(); if (up) g.rect(x0, y1 - 8 * CS - (y1 - 8 * CS - y0) * p, x1 - x0, y1); else g.rect(L ? x0 : x1 - (x1 - x0) * p, y0, (x1 - x0) * p, y1 - y0); g.clip();
      }
      Wy.draw(g, S, s.kind, s.cells, s, { lod: R.lod, basketY: s.kind === 'lift' ? liftBasket(S, s) : 0, part });
      if (p < 1) g.restore();
    }
  }
  // 建物のすぐ上が空いているか（屋根の形を合わせる）
  function flatOf(w, s) {
    if (s._fv === w.ver) return s._fl;
    s._fv = w.ver; let f = 0;
    const busy = (y) => { for (let x = s.x; x < s.x + s.w; x++) { if (y < 0) continue; const i = y * W + x; if (!isOpenT(w.ter[i]) || w.bOcc[i] >= 0 || w.sOcc[i] >= 0) return true; } return false; };
    if (busy(s.y - 1)) f = 2; else if (busy(s.y - 2)) f = 1;
    return s._fl = f;
  }
  const atWork = (S, s) => (s.workers || []).some(id => { const a = FM.Sim.agentById(S, id); return a && !a.hidden && a.act && a.act.phase === 'do' && a.act.type === 'craft' && a.act.job === s.id; });
  const homeOf = (S, s) => s.residents && s.residents.some(id => { const a = FM.Sim.agentById(S, id); return a && a.hidden; });
  // 窓の明るさ（0〜1）
  function litOf(S, s, h) {
    const dusk = h > 17.2 || h < 6.8;
    if (s.type === 'house') return homeOf(S, s) && dusk && h < 23.2 ? 1 : homeOf(S, s) && (h >= 23.2 || h < 5) ? 0.22 : 0;
    if (s.type === 'lamp') return h > 16.6 || h < 7 ? 1 : 0;
    if (s.type === 'stall') return dusk ? 1 : 0;
    if (!D.B[s.type].workers) return 0;
    if (!(s.workers.length || s.nature)) return 0;
    return s.type === 'tavern' ? (dusk ? 1 : 0.25) : dusk && h < 22 && h > 17.2 ? 1 : 0;
  }
  function assemble(g, s, art, p, img) {   // 組み立て：床と壁 → 中ほど → 屋根の順に、上から降ろす
    const W2 = img.width, Hh = img.height, x = s.x * CS - art.ox, y = s.y * CS - art.oy, cuts = [Hh, Hh * 0.72, Hh * 0.5, 0];
    for (let k = 0; k < 3; k++) { const t = U.clamp(p * 2.1 - k * 0.5, 0, 1); if (t <= 0) continue; const a = Math.round(cuts[k + 1] / 2) * 2, b = Math.round(cuts[k] / 2) * 2; g.globalAlpha = Math.min(1, t * 2.4); g.drawImage(img, 0, a, W2, b - a, x, y + a / 2 - snap((1 - back1(t)) * 26), W2 / 2, (b - a) / 2); }
    g.globalAlpha = 1;
  }
  function drawBuildingsBack(g, S, v, opts, sky) {
    worldXf(g); drawMarketTents(g, S, v, sky);
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building' || !inView(s, v) || s.id === opts.ghostId) continue;
      const art = Bu.building(s, flatOf(S.w, s)), p = bornP(s), X = s.x * CS, Y = s.y * CS, x = X - art.ox, y = Y - art.oy;
      if (p < 1) { assemble(g, s, art, p, art.back); scaffold(g, s, p); continue; }
      put(g, art.back, x, y);
      const L = litOf(S, s, sky.h); if (L > 0) { g.globalAlpha = L; put(g, art.lit, x, y); g.globalAlpha = 1; }
      if (art.goods && ((s.goods || 0) > 0 || s.workers.length || s.nature)) put(g, art.goods, x, y);
      const on = s.nature || s.workers.length > 0;
      for (const f of art.fires) { if (!on) continue; const n = f.low ? 0 : f.forge && atWork(S, s) ? 1 : 0, c = A.flame(n, Math.floor(R.t * 10 + s.id * 3 + f.x) % 6); g.globalAlpha = f.flame || f.forge || f.low ? 1 : 0.95; put(g, c, X + f.x + f.w / 2 - c.width / 4, Y + f.y + f.h - c.height / 2 + 1); g.globalAlpha = 1; }
      if (s.type === 'rack') drawRackGoods(g, S, s);
      if (s.type === 'loom' && on) { const q = Math.sin(R.t * (atWork(S, s) ? 5 : 0.6)) * 0.5 + 0.5; g.fillStyle = X_.css(P0.wood[4]); g.fillRect(snap(X + 37 + q * 15), Y + s.h * CS - 22, 4, 1.5); g.fillStyle = X_.css(P0.pink[4]); g.fillRect(snap(X + 38 + q * 15), Y + s.h * CS - 22.5, 2, 1); }
      for (const q of art.cloth) if (q.k !== 'drape') { const fr = Bu.clothFrames(q); put(g, fr.f[Math.floor(R.t * (3 + R.wind * 4) + s.id) % fr.f.length], X + q.x - fr.ax / 2, Y + q.y - fr.ay / 2); }
    }
  }
  function drawBuildingsFront(g, S, v, opts) {
    worldXf(g);
    for (const s of S.w.structs.values()) {
      if (s.kind !== 'building' || !inView(s, v) || s.id === opts.ghostId) continue;
      const art = Bu.building(s, flatOf(S.w, s)), p = bornP(s), X = s.x * CS, Y = s.y * CS;
      if (p < 1) { assemble(g, s, art, p, art.front); continue; }
      put(g, art.front, X - art.ox, Y - art.oy);
      if (s.type === 'stall' || s.type === 'lamp') { const L = litOf(S, s, FM.Sim.hourOf(S)); if (L > 0) { g.globalAlpha = L; put(g, art.lit, X - art.ox, Y - art.oy); g.globalAlpha = 1; } }
      for (const q of art.cloth) if (q.k === 'drape') { const fr = Bu.clothFrames(q); put(g, fr.f[Math.floor(R.t * (3 + R.wind * 4) + s.id) % fr.f.length], X + q.x - fr.ax / 2, Y + q.y - fr.ay / 2); }
      if (s.type === 'mill') { const wv = Wd.windAt(S.w, s.x + 1, s.y), sp = (s.workers.length ? 1.2 : 0.4) * (0.4 + wv), k = Math.floor((R.t * sp) / (Math.PI / 2) * 12) % 12; put(g, Bu.millSails()[k], X + 24 - 39, Y + 10 - 39); }
      if (s.type === 'altar') flameAt(g, 1, X + 16, Y + 11, s.id);
      if (s.type === 'swing') drawSwing(g, S, s);
    }
  }
  function scaffold(g, s, p) {   // 足場とロープ：できあがると消える
    const a = U.clamp((1 - p) * 4, 0, 1), X = s.x * CS, Y = s.y * CS, w = s.w * CS, h = s.h * CS; g.globalAlpha = a;
    g.fillStyle = X_.css(P0.plum); for (const x of [-4, w + 1]) g.fillRect(X + x - 0.5, Y - 10, 4, h + 10);
    g.fillStyle = X_.css(P0.wood[4]); for (const x of [-4, w + 1]) g.fillRect(X + x, Y - 10, 3, h + 10);
    for (let y = Y; y < Y + h - 6; y += 15) { g.fillStyle = X_.css(P0.plum); g.fillRect(X - 7, y - 0.5, w + 14, 3); g.fillStyle = X_.css(P0.wood[5]); g.fillRect(X - 7, y, w + 14, 2); }
    g.globalAlpha = 1;
  }
  function drawRackGoods(g, S, s) {
    const n = Math.min(6, (s.goods || 0) + (s.workers.length ? 2 : 0)), X = s.x * CS, Y = s.y * CS + 5, warm = S.w.warm.has(s.id), Q = warm ? P0.honey : P0.green;
    for (let k = 0; k < n; k++) {
      const x = X + 5 + k * 6.6, len = 12 + (k % 3) * 3;
      for (let q = 0; q < 3; q++) for (let j = 0; j < len - q * 1.5; j += 0.5) { const sw = Math.sin(R.t * 1.8 + k + j * 0.15) * R.wind * (j / len) * 1.6; g.fillStyle = X_.css(Q[(Math.floor(j * 2) + q) % 5 === 0 ? 5 : 3 + (q & 1)]); g.fillRect(snap(x + q * 1.4 + sw), Y + j, 1, 0.5); if (Math.floor(j * 2) % 7 === q) g.fillRect(snap(x + q * 1.4 + sw) - 1, Y + j, 2.5, 1); }
      g.fillStyle = X_.css(P0.rope[3]); g.fillRect(x - 0.5, Y, 5, 1.5);
    }
  }
  function swingAngle(s) { return Math.sin(R.t * 2.2 + s.id) * 0.45; }
  function drawSwing(g, S, s) {
    const px = s.x * CS + 16, py = s.y * CS + 3, a = swingAngle(s), L = 20, ex = px + Math.sin(a) * L, ey = py + Math.cos(a) * L;
    const ln = (d) => { for (let k = 0; k <= 40; k++) { const t = k / 40; g.fillRect(snap(px + d + (ex - px) * t) - 0.25, snap(py + (ey - py) * t), 1, 0.75); } };
    g.fillStyle = X_.css(P0.plum); g.fillRect(snap(ex) - 7, snap(ey) - 0.5, 14, 3.5); g.fillStyle = X_.css(P0.rope[3]); ln(-5); ln(5);
    g.fillStyle = X_.css(P0.wood[4]); g.fillRect(snap(ex) - 6.5, snap(ey), 13, 2.5); g.fillStyle = X_.css(P0.wood[6]); g.fillRect(snap(ex) - 6.5, snap(ey), 13, 0.5);
  }

  // ---------------- 夜市の屋台と吊り灯り ----------------
  function marketShow(S) { const h = FM.Sim.hourOf(S); return S.market.state === 'on' || (S.market.state === 'prep' && S.market.day === FM.Sim.dayOf(S) && h > 16) || R.endingFx; }
  const MASTS = [77.25, 85.25, 91.25, 98.25];   // 夜市の夜だけ立つ柱（マス）
  const TENTS = [{ com: 'fish', x: 79 }, { com: 'fire', x: 82 }, { com: 'vine', x: 87 }, { com: 'bee', x: 93 }];
  function tentsList(S) { return TENTS.filter(t => t.com !== 'bee' || S.market.bees || (S.lantern.bee && S.lantern.bee.lit)); }
  function drawMarketTents(g, S, v, sky) {
    if (!marketShow(S)) return;
    const py = (D.PLAZA[1] + 1) * CS; if (py < v.y0 - 40 || py > v.y1 + 120) return;
    for (let k = 0; k < MASTS.length - 1; k++) { const x0 = MASTS[k] * CS, w = (MASTS[k + 1] - MASTS[k]) * CS; if (x0 + w > v.x0 && x0 < v.x1) put(g, A.garland(w * 2, Math.sin(R.t * 1.1 + k * 2) * R.wind > 0.25 ? 1 : 0), x0, py - 98); }
    for (const m of MASTS) put(g, A.mast(), m * CS - 7.5, py - 105);
    for (const t of tentsList(S)) { const o = A.stallArt(t.com), x = t.x * CS + 16 - o.ax / 2, y = py - o.ay / 2; put(g, o.c, x, y); if (sky.day < 0.95) { g.globalAlpha = U.clamp((0.95 - sky.day) * 2.4, 0, 1); put(g, o.lit, x, y); g.globalAlpha = 1; } }
  }
  let bulbCache = null;
  function bulbs(S) {   // 柱から柱へ吊った灯り
    if (bulbCache) return bulbCache;
    const py = (D.PLAZA[1] + 1) * CS, an = [], out = [];
    for (const p of S.w.props) { if (p.y !== D.PLAZA[1]) continue; if (p.k === 'pole') an.push([p.x * CS + 8, py - 45]); if (p.k === 'vane') an.push([p.x * CS + 8, py - 46]); if (p.k === 'tree' && p.x < D.PLAZA[0]) an.push([p.x * CS + 14, py - 38]); }
    an.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < an.length - 1; k++) { const [x0, y0] = an[k], [x1, y1] = an[k + 1], n = Math.max(2, Math.round((x1 - x0) / 11)); for (let j = 0; j <= n; j++) { const t = j / n; out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * 9, k * 3 + j, j === 0 || j === n]); } }
    return bulbCache = out;
  }
  function drawMarketLights(g, S, v) {
    if (!marketShow(S)) return;
    const B = bulbs(S); if (!B.length || B[0][1] > v.y1 + 20 || B[0][1] < v.y0 - 80) return;
    worldXf(g); g.fillStyle = X_.css(P0.rope[1]);
    for (let k = 0; k < B.length - 1; k++) { const [x0, y0] = B[k], [x1, y1] = B[k + 1]; if (B[k + 1][3] && B[k][3]) continue; const n = Math.ceil(Math.abs(x1 - x0) * 2); for (let j = 0; j < n; j++) g.fillRect(snap(x0 + (x1 - x0) * j / n), snap(y0 + (y1 - y0) * j / n), 0.5, 1); }
    for (const [x, y, c, end] of B) if (!end) put(g, A.bulb(c), snap(x - 4.5 + Math.sin(R.t * 1.4 + x) * R.wind * 0.8), snap(y));
  }

  // ---------------- 住民 ----------------
  const ACT = { sleepout: 'lie', boat: 'fish', home: 'idle', grill: 'tend' };
  // 立ち止まっているときの小さなしぐさ。人ごとに間合いも中身もちがう
  function gesture(a, t, base) {
    const L = Pp.lookOf(a), ph = X_.strHash(a.id) % 97, per = 5 + (ph % 5), n = Math.floor((t + ph) / per), u = (t + ph) - n * per;
    if (X_.h2(n, ph, 21) < 0.42) return null;
    const G1 = Pp.gestures(L), g = G1[Math.floor(X_.h2(n, ph, 22) * G1.length)], an = Pp.A[g]; if (!an) return null;
    const len = an.f.length / an.fps * (an.f.length > 2 ? 1 : 2); return u < len ? [g, Math.floor(u * an.fps)] : null;
  }
  const MATE = { forge: 'tend', loom: 'twine' };
  function poseOf(S, a) {   // [動き, 何枚め, 変種]
    const act = a.act, t = a.animT, ph = X_.strHash(a.id) % 13 * 0.31, fr = (n, k) => Math.floor((t + ph) * Pp.A[n].fps * (k || 1));
    const age = a.age === 'child' ? 1.18 : a.age === 'elder' ? 0.78 : 1, blink = ((R.t * 0.9 + ph * 7) % 3.6) < 0.13 ? 'B' : '';
    if (R.joys[a.id] !== undefined && R.t - R.joys[a.id] < 3.4 && !(act && act.phase === 'go' && a.moveM >= 0 && Wd.CLIMBISH[a.moveM])) { const n = a.age === 'elder' ? 'joyOld' : 'joy'; return [n, Math.floor((R.t - R.joys[a.id]) * Pp.A[n].fps), '']; }
    if (a.wait > 0 && a.greet && S.time - a.greet.t < 1.2) return Math.floor(R.t * 0.8 + ph) & 1 ? ['talk', fr('talk'), 'H'] : ['listen', fr('listen'), blink];
    if (act && act.phase === 'go' && a.path && a.moveM >= 0) {
      const m = a.moveM;
      if (m === M.LADDER) return ['ladder', fr('ladder', age), ''];
      if (m === M.LIFT) return ['lift', fr('lift'), blink];
      if (m === M.DROP || m === M.JUMP) return ['fall', fr('fall'), ''];
      if (Wd.CLIMBISH[m]) return ['climb', fr('climb', age), ''];
      if (a.carry) return ['carry', fr('carry', age), blink];
      if (m === M.STAIR) { const P = a.path, i0 = P.cells[P.i], i1 = P.cells[Math.min(P.cells.length - 1, P.i + 1)], up = i1 < i0 - 1; return [up ? 'stairUp' : 'stairDown', fr('stairUp', age), blink]; }
      if (a.age === 'child' && act.type === 'play') return ['run', fr('run'), blink];
      return ['walk', fr('walk', age), blink];
    }
    if (act && act.phase === 'do') {
      if (act.type === 'home' && act.anim === 'sleepout') return ['lie', fr('lie'), ''];
      let n = ACT[act.anim] || act.anim; if (!Pp.A[n]) n = 'idle';
      if (act.type === 'craft') { const s = S.w.structs.get(act.job); if (s && s.workers.indexOf(a.id) === 1 && MATE[s.type]) n = MATE[s.type]; }   // 二人めは、火の番や糸のしたくを受けもつ
      if (n === 'talk' && Math.floor((t + ph) / 2.6 + X_.strHash(a.id) % 3) % 2) n = 'listen';
      if (n === 'play' && Math.floor((t + ph) / 4) % 2) n = 'chase';
      if (n === 'mine' || n === 'hammer') { if (((t + ph) % 7) > 5.6) return ['g_stretch', Math.floor((((t + ph) % 7) - 5.6) * 2), '']; }   // ひと息
      if (n === 'sit') { const bl = act.bld ? S.w.structs.get(act.bld) : null; if (bl && bl.type === 'bench') return ['sit', fr('sit'), 'S' + blink]; if (((t + ph) % 11) > 8.6) return ['sit', fr('sit'), blink]; return ['sit', fr('sit'), blink]; }
      if (n === 'look' && Pp.lookOf(a).id === 'piko') n = 'scope';
      if (n !== 'idle' && n !== 'look') return [n, fr(n, n === 'hammer' || n === 'mine' ? 1 : age), blink];
      const q = gesture(a, t); if (q) return [q[0], q[1], '']; return [n, fr(n), blink];
    }
    const q = gesture(a, t); if (q) return [q[0], q[1], '']; return ['idle', fr('idle'), blink];
  }
  function agentAt(S, a, anim) {   // 見た目の立ち位置と向き（計算のほうの位置は変えない）
    let x = a.x, y = a.y, face = a.facing; const act = a.act;
    if (anim === 'climb' && a.cell >= 0 && !(S.w.F[a.cell] & Wd.STAND)) face = Wd.climbFaceAt(S.w, a.cell % W - 1, (a.cell / W) | 0) ? -1 : 1;
    if (anim === 'lift' && a.cell >= 0 && Math.abs(R.liftPos[S.w.sOcc[a.cell]] - y) < 12) y = R.liftPos[S.w.sOcc[a.cell]];   // かごの底に立つ
    if (act && act.phase === 'do') {
      const s = S.w.structs.get(act.bld !== undefined ? act.bld : act.job !== undefined ? act.job : -1);
      if (act.anim === 'swing' && s && s.type === 'swing') { const an = swingAngle(s); x = s.x * CS + 16 + Math.sin(an) * 20; y = s.y * CS + 3 + Math.cos(an) * 20 + 9; face = Math.cos(R.t * 2.2 + s.id) > 0 ? 1 : -1; }
      else if (act.type === 'craft' && s && Bu.STATION[s.type]) { const st = Bu.STATION[s.type], k = Math.max(0, s.workers.indexOf(a.id)) % st.length; x += st[k][0]; face = st[k][1]; }
      else if (act.anim === 'fish' || act.anim === 'boat') face = -1;
      else if (act.anim === 'mine') { const c = a.cell % W, r = (a.cell / W) | 0; if (Wd.solidAt(S.w, c + 1, r)) face = 1; else if (Wd.solidAt(S.w, c - 1, r)) face = -1; }
      else if (act.anim === 'talk' || act.anim === 'dance' || act.anim === 'play') { let b = null, bd = 60; for (const o of S.agents) if (o !== a && !o.hidden && Math.abs(o.y - a.y) < 10) { const d = Math.abs(o.x - a.x); if (d < bd && d > 1) { bd = d; b = o; } } if (b) face = b.x > a.x ? 1 : -1; }
    } else if (a.wait > 0 && a.greet && a.greet.id) { const o = FM.Sim.agentById(S, a.greet.id); if (o && Math.abs(o.x - a.x) > 1) face = o.x > a.x ? 1 : -1; }
    return [x, y, face];
  }
  const OXh = Pp.OX / 2, FYh = Pp.FY / 2;
  function drawAgents(g, S, v, opts) {
    worldXf(g); const night = FM.Sim.isNight(S); let sel = null;
    for (const a of S.agents) { if (a.hidden || a.cell < 0) continue; if (a.x < v.x0 - 30 || a.x > v.x1 + 30 || a.y < v.y0 - 10 || a.y > v.y1 + 40) continue; if (opts.sel === a.id) { sel = a; continue; } drawOneAgent(g, S, a, night, opts); }
    if (sel) drawOneAgent(g, S, sel, night, opts);
    drawBoat(g, S);
  }
  function drawOneAgent(g, S, a, night, opts) {
    const [anim, fi, va] = poseOf(S, a), an = Pp.A[anim], f = fi % an.f.length, [x, y, face] = agentAt(S, a, anim);
    const walking = a.act && a.act.phase === 'go' && a.moveM >= 0, lamp = night && walking && a.age !== 'child' && !/climb|ladder|fall|carry/.test(anim);
    const spr = Pp.sprite(a, anim, f, va + (lamp ? 'L' : '')), key = anim + f;
    // 打つ瞬間に、音と火花・石くずを合わせる
    if (Pp.hits[anim] === f && R.lastFrame[a.id] !== key && !R.snap && S.speed !== 0) {
      if (anim === 'hammer') { sparks(x + face * 9, y - 9, 7); if (FM.Audio) FM.Audio.hit('hammer', x, y); }
      if (anim === 'mine') { chips(x + face * 11, y - 9, 4, -face); if (FM.Audio) FM.Audio.hit('pick', x, y); }
    }
    if (!R.snap) R.lastFrame[a.id] = key;
    const sx = snap(x), sy = snap(y);
    if (opts.sel === a.id) { const c = hex(D.COMS[a.com].color), k = 0.6 + 0.25 * Math.sin(R.t * 5); g.fillStyle = 'rgba(42,26,48,0.7)'; g.fillRect(sx - 9, sy - 0.5, 18, 3); g.fillStyle = rgb(mix(c, [255, 255, 255], 0.35), k); g.fillRect(sx - 8.5, sy, 17, 1.5); g.fillRect(sx - 6, sy + 1.5, 12, 0.5); }
    else if (!R.lod && anim !== 'climb' && anim !== 'ladder' && anim !== 'swing' && anim !== 'fall') { g.fillStyle = 'rgba(30,16,44,0.26)'; g.fillRect(sx - 6, sy - 0.5, 12, 1.5); }
    if (face < 0) { g.save(); g.translate(sx, 0); g.scale(-1, 1); put(g, spr, -OXh, sy - FYh); g.restore(); } else put(g, spr, sx - OXh, sy - FYh);
    if (a.carry && anim === 'carry') { const c = A.cargo(a.carry), bob = f % 3 === 1 ? -0.5 : 0, ch = a.age === 'child' ? 3 : 0; put(g, c, sx - 8.5 + face * 5, sy - 20 + ch + bob); }
  }
  function drawBoat(g, S) {
    let t = 0, who = null;
    for (const a of S.agents) if (a.boatT > 0 && a.act && a.act.anim === 'boat') { t = a.boatT; who = a; break; }
    const bx = 9 * CS + 8 - Math.sin(Math.PI * t) * 112, by = SEA * CS + 3 + Math.sin(R.t * 1.8) * 1.2, o = Na.prop('boat', 0);
    if (who) { const spr = Pp.sprite(who, 'fish', Math.floor(R.t * 1.5) % Pp.A.fish.f.length, ''); g.save(); g.translate(snap(bx - 2), 0); g.scale(-1, 1); put(g, spr, -OXh, snap(by) - FYh - 3); g.restore(); }
    put(g, o.c, snap(bx - o.ax / 2), snap(by - o.ay / 2 + 1));
  }

  // ---------------- 手前の海 ----------------
  let watC = null, watKey = '';
  function drawWater(g, S, v, sky) {
    if (v.y1 < SEA * CS - 8 || v.x0 > 60 * CS) return;
    const w = S.w, top = SEA * CS, P = Bd.at(sky.h), key = (Math.round(sky.h * 4) / 4) + ''; let xb = 0; while (xb < W && w.ter[SEA * W + xb] === T.WATER) xb++;
    const X1 = xb * CS, hp = HPX - top;
    if (watKey !== key || !watC) {   // 上は青緑、底へ行くほど群青（網点でつなぐ）
      watKey = key; watC = watC || mkC(32, hp * 2); const wg = watC.getContext('2d'), im = wg.createImageData(32, hp * 2), d = new Uint32Array(im.data.buffer), N1 = 10, dk = 1 - sky.day, cs = [];
      for (let k = 0; k <= N1; k++) { const q = k / N1; cs.push(X_.mixC(X_.mixC(X_.C('#3cc0cc'), X_.C('#1c4a94'), Math.min(1, q * 1.25)), P.sea[0], 0.24 + dk * 0.62)); }
      for (let y = 0; y < hp * 2; y++) for (let x = 0; x < 32; x++) { const c = cs[U.clamp(Math.round(y / (hp * 2) * N1 + X_.bay(x, y)), 0, N1)], a = 168 + Math.round(y / (hp * 2) * 60); d[y * 32 + x] = ((c & 0xffffff) | (a << 24)) >>> 0; }
      wg.putImageData(im, 0, 0); watC._half = null;
    }
    worldXf(g);
    // 海の底の草とサンゴ、魚
    for (let cx = Math.max(0, v.cx0); cx < xb; cx++) {
      let bot = SEA; while (bot < H && w.ter[bot * W + cx] === T.WATER) bot++;
      if (hh(cx, 5) < 0.62 && bot - SEA > 2) { const c = A.weed(cx % 6, Math.floor(R.t * 1.6 + cx) & 3); put(g, c, cx * CS - 2, bot * CS - c.height / 2 + 2); } else if (bot - SEA > 2 && hh(cx, 7) < 0.6) { const c = A.coral(cx % 3); put(g, c, cx * CS - 2, bot * CS - c.height / 2 + 2); }
    }
    for (let k = 0; k < 9; k++) {
      const span = X1 - 30, sp = 7 + (k * 5) % 11, x = (R.t * sp + k * 83) % (span * 2), r = x < span, fx = 10 + (r ? x : span * 2 - x), fy = top + 24 + (k * 37) % 150 + Math.sin(R.t * 0.8 + k) * 5, c = A.swimmer(k, Math.floor(R.t * 5 + k) & 1);
      if (w.ter[((fy / CS) | 0) * W + ((fx / CS) | 0)] !== T.WATER) continue; g.globalAlpha = 0.9; if (r) put(g, c, snap(fx - 8), snap(fy)); else { g.save(); g.translate(snap(fx), 0); g.scale(-1, 1); put(g, c, -8, snap(fy)); g.restore(); } g.globalAlpha = 1;
    }
    g.save(); g.beginPath();
    for (let cx = Math.max(0, v.cx0); cx < xb; cx++) { let bot = SEA; while (bot < H && w.ter[bot * W + cx] === T.WATER) bot++; g.rect(cx * CS, top - 1, CS, (bot - SEA) * CS + 1); }
    g.clip();
    for (let x = Math.floor(Math.max(0, v.x0) / 16) * 16; x < Math.min(X1, v.x1); x += 16) put(g, watC, x, top);
    // 水の中へさす光
    if (sky.day > 0.6) { g.fillStyle = '#e8fff0'; for (let k = 0; k < 6; k++) { const x = k * 38 + Math.sin(R.t * 0.3 + k) * 10, wd = 8 + (k % 3) * 5; g.globalAlpha = 0.09 + 0.04 * Math.sin(R.t * 0.7 + k * 2); g.beginPath(); g.moveTo(x, top); g.lineTo(x + wd, top); g.lineTo(x + wd - 34, top + 130); g.lineTo(x - 48, top + 130); g.fill(); } g.globalAlpha = 1; }
    // 泡
    g.fillStyle = 'rgba(230,252,255,0.8)'; for (let k = 0; k < 14; k++) { const u = (R.t * (0.12 + (k % 4) * 0.04) + k * 0.37) % 1, x = hh(k, 9) * (X1 - 12) + Math.sin(R.t * 2 + k) * 2, s = 1 + (k % 3) * 0.5; g.fillRect(snap(x), snap(top + 170 * (1 - u)), s, s); }
    g.restore();
    // 波がしら
    const nb = sky.day > 0.5; for (let x = Math.floor(Math.max(0, v.x0)); x < Math.min(X1, v.x1); x += 0.5) {
      const e = U.clamp((X1 - x) / 40, 0, 1), y = top + snap(Math.sin(x * 0.07 + R.t * 1.5) * 1.3 + Math.sin(x * 0.023 - R.t) * 1);
      g.fillStyle = nb ? '#f4fff8' : '#b8ccf4'; g.fillRect(x, y - 1, 0.5, 1); g.fillStyle = nb ? 'rgba(150,236,224,0.9)' : 'rgba(96,130,200,0.8)'; g.fillRect(x, y, 0.5, 1.5); if (Math.sin(x * 0.21 + R.t * 0.8) > 0.55) { g.fillStyle = 'rgba(210,250,240,0.7)'; g.fillRect(x, y + 4 + Math.sin(x * 0.05) * 2, 0.5, 0.5); }
      if (e < 1) { const f = (Math.sin(R.t * 1.2) * 0.5 + 0.5) * (1 - e); if (hh(Math.floor(x * 2), 3) < 0.4 + f * 0.6) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(x, y - 1 - f * 2.5, 0.5, 1 + f * 2); } }
    }
    // 波打ち際：寄せては返す白い泡
    const f = Math.sin(R.t * 1.2) * 0.5 + 0.5, reach = 6 + f * 20; for (let x = 0; x < reach; x += 0.5) { if (hh(Math.floor(x * 2 + Math.floor(R.t * 2) * 3), 8) < 0.72) { g.fillStyle = nb ? 'rgba(255,255,255,' + (0.95 - x / reach * 0.5).toFixed(2) + ')' : 'rgba(180,200,250,0.7)'; g.fillRect(X1 + x, (SEA - 1) * CS + 0.5 + Math.max(0, 1 - x * 0.1), 0.5, x > reach - 3 ? 1.5 : 0.75); } }
  }

  // ---------------- 粒子 ----------------
  function addP(o) { if (R.parts.length < 700) R.parts.push(o); }
  const rnd = Math.random;   // 見た目だけに使う乱数（町の計算の乱数とは別）
  function sparks(x, y, n) { for (let k = 0; k < n; k++) addP({ k: 'spark', x, y, vx: (rnd() - 0.5) * 70, vy: -20 - rnd() * 50, life: 0, max: 0.35 + rnd() * 0.45 }); }
  function chips(x, y, n, d) { for (let k = 0; k < n; k++) addP({ k: 'chip', x, y, vx: d * (6 + rnd() * 26), vy: -18 - rnd() * 26, life: 0, max: 0.6 + rnd() * 0.3, col: X_.css([P0.rockC[4], P0.rockC[3], P0.stone[4], P0.rockD[4]][(rnd() * 4) | 0]), s: 1 + ((rnd() * 3) | 0) * 0.5 }); }
  function dust(x, y, n, c) { for (let k = 0; k < n; k++) addP({ k: 'puff', c: c || 'g', n: 0, x: x + (rnd() - 0.5) * 8, y, vx: (rnd() - 0.5) * 18, vy: -5 - rnd() * 9, life: 0, max: 0.5 + rnd() * 0.4 }); }
  function dustBox(bb, n, wood) {
    const x0 = bb[0] * CS, x1 = (bb[2] + 1) * CS, y = (bb[3] + 1) * CS;
    for (let k = 0; k < n; k++) addP({ k: 'puff', c: 'g', n: (rnd() * 2) | 0, x: x0 + rnd() * (x1 - x0), y: y - 2 - rnd() * 4, vx: (rnd() - 0.5) * 26, vy: -6 - rnd() * 12, life: -rnd() * 0.25, max: 0.6 + rnd() * 0.4 });
    for (let k = 0; k < (wood || 0); k++) addP({ k: 'chip', x: x0 + rnd() * (x1 - x0), y: y - rnd() * (bb[3] - bb[1] + 1) * CS, vx: (rnd() - 0.5) * 60, vy: -30 - rnd() * 30, life: -rnd() * 0.5, max: 0.8, col: X_.css(P0.wood[4 + ((rnd() * 3) | 0)]), s: 1.5 });
  }
  function digBurst(s) { for (const [x, y] of s.cells.slice(0, 40)) { const X = x * CS, Y = y * CS; for (let k = 0; k < 5; k++) addP({ k: 'chip', x: X + rnd() * 16, y: Y + rnd() * 14, vx: (rnd() - 0.5) * 60, vy: -20 - rnd() * 40, life: -rnd() * 0.15, max: 0.6 + rnd() * 0.4, col: X_.css([P0.rockA[4], P0.rockC[3], P0.rockB[4], P0.soil[4]][(rnd() * 4) | 0]), s: 1.5 + rnd() * 2 }); addP({ k: 'puff', c: 's', n: 1, x: X + 8, y: Y + 12, vx: (rnd() - 0.5) * 20, vy: -8, life: -rnd() * 0.2, max: 0.7 }); } }
  function twinkles(x, y, n, spr) { for (let k = 0; k < n; k++) addP({ k: 'twk', n: k % 3, x: x + (rnd() - 0.5) * spr, y: y - rnd() * spr * 0.8, vx: 0, vy: -6 - rnd() * 6, life: -rnd() * 0.7, max: 0.8 }); }
  function removedCheck(S) {
    for (const q of S.w.structs.values()) if (!R.known.has(q.id)) bornP(q);   // 画面の外で建ったものも、ここで覚える
    for (const [id, k] of R.known) if (!S.w.structs.has(id)) { dustBox(k.bb, 10, 4); if (FM.Audio) FM.Audio.sfx('build'); R.known.delete(id); }
    // 建ちあがった合図／願いがかなった住民のよろこび
    for (const [, k] of R.known) if (!k.done && R.t - k.t >= k.dur) { k.done = 1; if (k.t > -90 && !k.dig) { const b = k.bb; twinkles((b[0] + b[2] + 1) * CS / 2, (b[1] + 1) * CS, 5, (b[2] - b[0] + 1) * CS); } }
    const D1 = R.lastDone || (R.lastDone = {}), first = R.firstFrame; for (const a of S.agents) { const d = a.dream && a.dream.done ? a.dream : null, st = a.bubble && (a.bubble.icon === 'heart' || a.bubble.icon === 'star'); const on = !!st; if (on && !D1[a.id] && !first) { R.joys[a.id] = R.t; if (!a.hidden) twinkles(a.x, a.y - 14, 8, 30); } D1[a.id] = on; }
  }
  const nearC = (S, src, pl) => { if (src === 'vent') return null; const b = S.w.structs.get(src); if (!b) return null; const c = Bu.building(b, flatOf(S.w, b)).chims[0]; return c ? [b.x * CS + c.x, b.y * CS + c.y] : null; };
  function emitAmbient(S, v, sky, dt) {
    const w = S.w, night = sky.day < 0.5;
    R.smokeT = (R.smokeT || 0) + dt; const step = 0.34;
    if (R.smokeT > step * 4) R.smokeT = step * 4;
    while (R.smokeT > step) {
      R.smokeT -= step;
      for (const pl of w.plumes) {
        if (!pl.cells.length) continue;
        const [x0, y0] = pl.cells[0]; if (x0 * CS < v.x0 - 260 || x0 * CS > v.x1 + 260 || y0 * CS < v.y0 - 200 || y0 * CS > v.y1 + 420) continue;
        let on = true, col = 'd', busy = 1;
        if (pl.src === 'vent') { col = 'w'; on = rnd() < 0.55; }
        else { const b = w.structs.get(pl.src); if (!b) continue; on = b.workers.length > 0 || b.nature; busy = atWork(S, b) ? 1 : 0.4; col = b.type === 'forge' || b.type === 'kiln' ? 'd' : b.type === 'bakery' ? 'w' : 's'; }
        if (!on || rnd() > busy) continue;
        const from = nearC(S, pl.src, pl); addP({ k: 'smoke', pl, u: 0, life: 0, max: pl.cells.length * 0.55, c: col, off: (rnd() - 0.5) * 6, from, str: pl.str });
      }
      // 家の煙突：ごはんどき、だれかが中にいるときだけ、細い湯気
      const h = sky.h; if ((h > 5.8 && h < 8) || (h > 17.5 && h < 21)) for (const s of w.structs.values()) if (s.type === 'house' && rnd() < 0.3 && inView(s, v) && homeOf(S, s)) { const c = Bu.building(s, flatOf(w, s)).chims[0]; if (c) addP({ k: 'puff', c: 'w', n: 0, x: s.x * CS + c.x, y: s.y * CS + c.y, vx: R.wind * 6, vy: -9, life: 0, max: 1.7, th: 1 }); }
    }
    if (!night && rnd() < dt * 1.6) {
      const tr = w.props.filter(p => (p.k === 'tree' || p.k === 'bigtree') && p.x * CS > v.x0 - 100 && p.x * CS < v.x1 + 100);
      if (tr.length) { const p = tr[(rnd() * tr.length) | 0]; addP({ k: 'leaf', x: p.x * CS + (rnd() - 0.5) * 40, y: (p.y + 1) * CS - 56 - rnd() * 20, vx: 8 + R.wind * 20, vy: 6, life: 0, max: 5, col: X_.css(rnd() < 0.5 ? P0.green[4] : P0.honey[4]), ph: rnd() * 6 }); }
    }
    R.birdT = (R.birdT || 0) - dt;
    if (!night && R.birdT <= 0 && v.x0 < 70 * CS) { R.birdT = 3 + rnd() * 5; const L = rnd() < 0.5; addP({ k: 'bird', x: L ? -14 : 75 * CS, y: (v.y0 / CS + 3 + rnd() * 14) * CS, vx: (L ? 1 : -1) * (28 + rnd() * 16), vy: 0, life: 0, max: 34, ph: rnd() * 6 }); }
    if (rnd() < dt * 0.12) { const x = (1 + rnd() * 11) * CS; for (let k = 0; k < 9; k++) addP({ k: 'drop', x, y: SEA * CS, vx: (rnd() - 0.5) * 26, vy: -30 - rnd() * 24, life: 0, max: 0.8 }); addP({ k: 'jump', x, y: SEA * CS, vx: 14, vy: -62, life: 0, max: 1.05, n: (rnd() * 5) | 0 }); }
    if (S.market.state === 'on' || R.endingFx) {
      if (R.endingFx && rnd() < dt * 1.5) addP({ k: 'skylan', n: (rnd() * 3) | 0, x: (74 + rnd() * 30) * CS, y: 24 * CS, vx: 4 + R.wind * 6, vy: -10 - rnd() * 6, life: 0, max: 24, ph: rnd() * 6 });
      if (rnd() < dt * 0.8) addP({ k: 'rocket', x: (80 + rnd() * 16) * CS, y: 25 * CS, vx: (rnd() - 0.5) * 10, vy: -140 - rnd() * 40, life: 0, max: 1.1 + rnd() * 0.4, col: ['#ffd36a', '#ff8aa0', '#8ad0ff', '#b8f080', '#e0a0ff'][(rnd() * 5) | 0] });
      if (rnd() < dt * 2.2) addP({ k: 'skylan', n: (rnd() * 3) | 0, x: (77 + rnd() * 22) * CS, y: 24 * CS, vx: 4 + R.wind * 6, vy: -10 - rnd() * 6, life: 0, max: 24, ph: rnd() * 6 });
      if (rnd() < dt * 3) addP({ k: 'note', x: (80 + rnd() * 14) * CS, y: 23 * CS, vx: (rnd() - 0.5) * 6, vy: -12, life: 0, max: 2.2 });
    }
    for (const s of w.structs.values()) if (s.type === 'tavern' && s.workers.length && sky.h > 17 && rnd() < dt * 0.8) addP({ k: 'note', x: (s.x + 2.5) * CS, y: s.y * CS, vx: (rnd() - 0.5) * 6, vy: -10, life: 0, max: 2 });
  }
  function updateParts(dt, real) {
    const P = R.parts;
    for (let k = P.length - 1; k >= 0; k--) {
      const p = P[k], q = p.k === 'chip' || p.k === 'twk' || p.k === 'puff' || p.k === 'spark' ? real : dt;   // 建築の演出は、止めていても進む
      p.life += q; if (p.life < 0) continue;
      if (p.life >= p.max) { P[k] = P[P.length - 1]; P.pop(); continue; }
      if (p.k === 'smoke') { p.u += q * 1.8 * (0.7 + 0.3 * p.str); continue; }
      if (p.k === 'spark') p.vy += 130 * q; else if (p.k === 'chip') { p.vy += 170 * q; p.vx *= 1 - q; }
      else if (p.k === 'puff') { p.vx *= 1 - q * 2; p.vy *= 1 - q * (p.th ? 0.1 : 1.4); if (p.th) p.vx += R.wind * 3 * q; }
      else if (p.k === 'leaf') { p.vx = 8 + R.wind * 20 + Math.sin(p.life * 2 + p.ph) * 10; p.vy = 7 + Math.sin(p.life * 3 + p.ph) * 6; }
      else if (p.k === 'drop' || p.k === 'jump') { p.vy += 120 * q; if (p.y > SEA * CS + 2 && p.vy > 0) p.life = p.max; }
      else if (p.k === 'rocket') { p.vy += 60 * q; if (p.life > p.max - 0.05 && !p.burst) { p.burst = 1; for (let j = 0; j < 34; j++) { const a = j / 34 * Math.PI * 2, s = j % 2 ? 1 : 0.62; addP({ k: 'spark2', x: p.x, y: p.y, vx: Math.cos(a) * (48 + rnd() * 16) * s, vy: Math.sin(a) * (48 + rnd() * 16) * s, life: 0, max: 1.3, col: j % 2 ? p.col : '#fff4c8' }); } if (FM.Audio) FM.Audio.sfx('pop'); } }
      else if (p.k === 'spark2') { p.vx *= 1 - q * 1.7; p.vy = p.vy * (1 - q * 1.7) + 25 * q; }
      p.x += p.vx * q; p.y += p.vy * q;
    }
  }
  function drawParts(g, S, v, layer) {
    worldXf(g);
    for (const p of R.parts) {
      if (p.life < 0) continue; const a = 1 - p.life / p.max;
      if (p.k !== 'smoke' && (p.x < v.x0 - 30 || p.x > v.x1 + 30 || p.y < v.y0 - 30 || p.y > v.y1 + 30)) continue;
      if (layer === 'back') {
        if (p.k === 'smoke') {
          const cs = p.pl.cells, u = Math.min(cs.length - 1.001, p.u), i0 = Math.floor(u), f = u - i0, c0 = cs[i0], c1 = cs[Math.min(cs.length - 1, i0 + 1)];
          let x = (c0[0] + (c1[0] - c0[0]) * f) * CS + 8 + p.off + Math.sin(p.life * 2 + p.off) * 3, y = (c0[1] + (c1[1] - c0[1]) * f) * CS + 8;
          if (p.from && p.u < 2.2) { const t = p.u / 2.2, q = t * t * (3 - 2 * t); x = p.from[0] + (x - p.from[0]) * q; y = p.from[1] - p.life * 9 * (1 - q) + (y - p.from[1]) * q; }
          if (x < v.x0 - 30 || x > v.x1 + 30 || y < v.y0 - 30 || y > v.y1 + 30) continue;
          const c = A.puff(p.c, Math.min(3, Math.floor(p.life * 1.1))); g.globalAlpha = Math.min(0.78, a * 0.95) * Math.min(1, p.life * 4) * (p.u > cs.length - 2 ? 0.5 : 1); put(g, c, snap(x - c.width / 4), snap(y - c.height / 4)); g.globalAlpha = 1;
        } else if (p.k === 'puff') { const c = A.puff(p.c, Math.min(3, p.n + (p.th ? 0 : Math.floor(p.life / p.max * 2)))); g.globalAlpha = Math.min(1, a * 1.3) * (p.th ? 0.5 : 0.9); put(g, c, snap(p.x - c.width / 4), snap(p.y - c.height / 4)); g.globalAlpha = 1; }
        else if (p.k === 'leaf') { const f = Math.sin(p.life * 6 + p.ph); g.fillStyle = p.col; g.fillRect(snap(p.x), snap(p.y), f > 0 ? 2.5 : 1.5, f > 0 ? 1 : 1.5); g.fillRect(snap(p.x) + 0.5, snap(p.y) - 0.5, 1, 1); }
        else if (p.k === 'bird') { const c = A.gull([0, 1, 2, 1][Math.floor(R.t * 7 + p.ph) % 4]), gl = Math.sin(p.life * 0.9 + p.ph) > 0.2, q = gl ? A.gull(1) : c, x = snap(p.x), y = snap(p.y + Math.sin(p.life + p.ph) * 7); if (p.vx < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); put(g, q, -8, y); g.restore(); } else put(g, q, x - 8, y); }
        else if (p.k === 'chip') { g.globalAlpha = Math.min(1, a * 2); g.fillStyle = '#2a1a30'; g.fillRect(snap(p.x) - 0.5, snap(p.y) - 0.5, p.s + 1, p.s + 1); g.fillStyle = p.col; g.fillRect(snap(p.x), snap(p.y), p.s, p.s); g.globalAlpha = 1; }
        else if (p.k === 'drop') { g.fillStyle = 'rgba(232,250,255,0.95)'; g.fillRect(snap(p.x), snap(p.y), 1, 1.5); }
        else if (p.k === 'jump') { const c = A.swimmer(p.n, 0); g.save(); g.translate(p.x, p.y); g.rotate(U.clamp(p.vy / 60, -1, 1)); put(g, c, -8, -5); g.restore(); }
      } else {
        if (p.k === 'spark') { g.globalAlpha = Math.min(1, a * 1.6); g.fillStyle = p.life < 0.12 ? '#fffbe0' : p.life < 0.3 ? '#ffd860' : '#ff8a38'; g.fillRect(snap(p.x), snap(p.y), 1, 1); g.fillRect(snap(p.x - p.vx * 0.015), snap(p.y - p.vy * 0.015), 0.5, 0.5); g.globalAlpha = 1; }
        else if (p.k === 'spark2') { g.globalAlpha = Math.min(1, a * 1.5); g.fillStyle = p.col; g.fillRect(snap(p.x), snap(p.y), 1.5, 1.5); g.globalAlpha *= 0.6; g.fillRect(snap(p.x - p.vx * 0.05), snap(p.y - p.vy * 0.05), 1, 1); g.fillRect(snap(p.x - p.vx * 0.1), snap(p.y - p.vy * 0.1), 0.5, 0.5); g.globalAlpha = 1; }
        else if (p.k === 'rocket') { g.fillStyle = '#fff4c8'; g.fillRect(snap(p.x), snap(p.y), 1, 3); g.fillStyle = '#ff9a40'; g.fillRect(snap(p.x), snap(p.y) + 3, 1, 3); }
        else if (p.k === 'skylan') { const c = A.skylan(p.n), x = snap(p.x + Math.sin(p.life + p.ph) * 4); g.globalAlpha = Math.min(1, a * 5); g.drawImage(GLOW.gold, x - 13, p.y - 12, 26, 26); put(g, c, x - 5.5, snap(p.y - 6)); g.globalAlpha = 1; }
        else if (p.k === 'note') { const c = A.icon('note', 'w'); g.globalAlpha = Math.min(1, a * 2); put(g, c, snap(p.x + Math.sin(p.life * 3) * 3 - 6), snap(p.y - 6)); g.globalAlpha = 1; }
        else if (p.k === 'twk') { const s = Math.sin(p.life / p.max * Math.PI); if (s > 0.1) putS(g, A.twinkle(p.n), p.x - 5 * s, p.y - 5 * s, s); }
      }
    }
    if (layer === 'back') drawCritters(g, S, v);
  }
  // 状態を持たない生き物（蜂・蛍・蝶）
  function drawCritters(g, S, v) {
    const h = FM.Sim.hourOf(S), day = h > 6.5 && h < 18.5, wing = Math.floor(R.t * 20);
    if (day) {
      const bees = (cx, cy, n, rx, ry, sd) => { if (cx < v.x0 - 50 || cx > v.x1 + 50 || cy < v.y0 - 50 || cy > v.y1 + 50) return; for (let k = 0; k < n; k++) { const t = R.t * (1.3 + k * 0.27) + k * 2 + sd; put(g, A.bee((wing + k) & 1), snap(cx + Math.sin(t) * (rx + k * 2.4) + Math.sin(t * 2.3) * 3 - 3), snap(cy + Math.cos(t * 1.3) * ry - k - 2)); } };
      for (const p of S.w.props) if (p.k === 'hive') bees(p.x * CS + 8, (p.y + 1) * CS - 14, 5, 9, 7, p.x);
      for (const s of S.w.structs.values()) if (s.type === 'flower' || s.type === 'wax') bees((s.x + s.w / 2) * CS, s.y * CS + 2, 3, 12, 5, s.id);
    }
    const zones = day ? [[170, 196, 21, 25, 'b'], [100, 120, 21, 25, 'b'], [124, 150, 21, 25, 'b']] : [[124, 156, 16, 25, 'f'], [168, 196, 19, 25, 'f'], [96, 120, 19, 25, 'f']];
    for (const [x0, x1, y0, y1, kind] of zones) {
      if (x1 * CS < v.x0 || x0 * CS > v.x1 || y1 * CS < v.y0 || y0 * CS > v.y1) continue;
      for (let k = 0; k < (kind === 'f' ? 18 : 6); k++) {
        const t = R.t * (kind === 'f' ? 0.26 : 0.4) + k * 7, x = (x0 + (x1 - x0) * (0.5 + 0.5 * Math.sin(t * 0.7 + k))) * CS, y = (y0 + (y1 - y0) * (0.5 + 0.5 * Math.sin(t * 1.1 + k * 2))) * CS;
        if (kind === 'f') { const b = Math.max(0, Math.sin(R.t * 1.7 + k * 1.7)); if (b < 0.2) continue; g.globalAlpha = b; g.drawImage(GLOW.gold, x - 6, y - 6, 12, 12); g.fillStyle = '#f8ffb0'; g.fillRect(snap(x) - 0.5, snap(y) - 0.5, 1.5, 1.5); g.globalAlpha = 1; }
        else put(g, A.butterfly(k, Math.sin(R.t * 13 + k * 2) > -0.2 ? 1 : 0), snap(x), snap(y + Math.sin(R.t * 5 + k) * 2));
      }
    }
  }

  // ---------------- 光 ----------------
  function lightSources(S, sky, v) {
    const L = [], h = sky.h, dark = sky.day < 0.93, w = S.w;
    const push = (x, y, r, kind, k) => { if (x + r < v.x0 || x - r > v.x1 || y + r < v.y0 || y - r > v.y1) return; L.push([x, y, r, kind, k === undefined ? 1 : k]); };
    for (const s of w.structs.values()) {
      if (s.kind !== 'building' || !inView(s, { x0: v.x0 - 90, x1: v.x1 + 90, y0: v.y0 - 90, y1: v.y1 + 90 })) continue;
      const art = Bu.building(s, flatOf(w, s)), X = s.x * CS, Y = s.y * CS, on = s.nature || s.workers.length > 0;
      if (on) for (const f of art.fires) push(X + f.x + f.w / 2, Y + f.y + f.h / 2, f.forge ? 78 : f.low ? 34 : 50, 'fire', f.low ? 0.7 : 0.95);
      const lit = litOf(S, s, h);
      if (lit > 0.3 && dark) { for (const q of art.win) push(X + q.x + q.w / 2, Y + q.y + q.h / 2, q.lamp ? (s.type === 'lamp' ? 78 : 50) : q.roof ? 26 : 34, 'warm', (q.lamp ? 1 : 0.75) * lit); push(X + s.w * 8, Y + s.h * CS - 14, s.w * 14, 'warm', 0.62 * lit); }
      if (s.type === 'altar') push(X + 16, Y + 4, 74, 'fire', 1);
    }
    for (const p of w.props) {
      const x = p.x * CS + 8, y = (p.y + 1) * CS;
      if (p.k === 'hearth') push(x, y - 10, 124, 'fire', 1);
      else if (p.k === 'campfire' && (h > 16 || h < 7.5)) push(x, y - 8, 84, 'fire', 1);
      else if (p.k === 'torch') push(x, y - 20, 58, 'fire', 0.9);
      else if (p.k === 'mushroom') push(x, y - 8, 34, 'cool', 0.8);
      else if (p.k === 'beam') push(x, y - 20, 40, 'warm', 0.75);
      else if (p.k === 'pole' && p.com && S.lantern[p.com] && S.lantern[p.com].lit && dark) push(x - 7, y - 28, 46, 'warm', 1);
      else if (p.k === 'bigtree' && dark) push(x, y - 60, 60, 'warm', 0.34);
    }
    for (let y = 30; y < 62; y += 6) push(80 * CS + 8, y * CS, 26, 'fire', 0.4);
    if (marketShow(S) && dark) {
      const B = bulbs(S); for (let k = 1; k < B.length; k += 2) push(B[k][0], B[k][1] + 5, 36, ['gold', 'pink', 'cool', 'gold', 'warm'][B[k][2] % 5], 0.85);
      const py = (D.PLAZA[1] + 1) * CS; for (const t of tentsList(S)) { push(t.x * CS + 16, py - 24, 58, 'warm', 1); push(t.x * CS + 16, py - 4, 40, 'warm', 0.6); }
      // 飾りの電球の光と、広場ぜんたいを包む暖かい光
      for (let k = 0; k < MASTS.length - 1; k++) { const w = MASTS[k + 1] - MASTS[k], n = Math.round(w * 0.55); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; push((MASTS[k] + w * t) * CS, py - 92 + Math.sin(Math.PI * t) * 17, 34, 'gold', 1.25); } }
      push(82 * CS, py - 26, 150, 'warm', 1.1); push(92 * CS, py - 26, 150, 'warm', 1.1);
    }
    for (const p of R.parts) if (p.k === 'skylan') push(p.x, p.y, 18, 'gold', 0.6);
    if (dark && FM.Sim.isNight(S)) for (const a of S.agents) if (!a.hidden && a.act && a.act.phase === 'go' && a.moveM >= 0 && a.age !== 'child') push(a.x + a.facing * 6, a.y - 8, 34, 'warm', 0.85);
    return L;
  }
  function drawDarkness(g, S, sky, v, lights, w, h) {
    buildLightBase(S.w, sky);
    const lg = R.lmg; lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'copy'; lg.drawImage(R.lmBase, 0, 0);
    lg.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, kind, k] of lights) { const rr = r / 8; lg.globalAlpha = Math.min(1, k * (kind === 'cool' ? 0.6 : 0.92)); lg.drawImage(GLOW.cut, x / 8 - rr, y / 8 - rr, rr * 2, rr * 2); }
    lg.globalAlpha = 1;
    // 夕日の色は、暗さの下に先に重ねておく（画面ぜんたいを塗る回数を1回へらす）
    const cx = R.cam.x / 8, cy = R.cam.y / 8, k8 = R.rs * 8, gr = washGrad(lg, sky, cx, cy, cx + w / k8, cy + h * 0.5 / k8);
    if (gr) { lg.globalCompositeOperation = 'destination-over'; lg.fillStyle = gr; lg.fillRect(Math.floor(cx) - 2, Math.floor(cy) - 2, Math.ceil(w / k8) + 5, Math.ceil(h / k8) + 5); }
    lg.globalCompositeOperation = 'source-over';
    worldXf(g); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'source-atop';
    const sx = Math.max(0, Math.floor(v.x0 / 8) - 1), sy = Math.max(0, Math.floor(v.y0 / 8) - 1), sw = Math.min(W * 2 - sx, Math.ceil((v.x1 - v.x0) / 8) + 3), sh = Math.min(H * 2 - sy, Math.ceil((v.y1 - v.y0) / 8) + 3);
    g.drawImage(R.lm, sx, sy, sw, sh, sx * 8, sy * 8, sw * 8, sh * 8);
    g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = R.rs < 1;
  }
  function drawLightGlow(g, S, sky, v, lights) {
    worldXf(g); g.globalCompositeOperation = 'lighter'; const night = 1 - sky.day;
    for (const [x, y, r, kind, k] of lights) {
      const cave = R.expo[U.clamp((y / CS) | 0, 0, H - 1) * W + U.clamp((x / CS) | 0, 0, W - 1)] > 3 ? 1 : 0, a = k * (0.05 + 0.26 * Math.max(night, cave * 0.75)) * (kind === 'fire' ? 0.92 + 0.08 * Math.sin(R.t * 9 + x) : 1);
      g.globalAlpha = Math.min(0.36, a); const rr = r * 0.8; g.drawImage(GLOW[kind] || GLOW.warm, x - rr, y - rr, rr * 2, rr * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // 朝夕の、横からさす光と長い影の色（前景ぜんたいに、うすくかぶせる）
  const washOf = (t) => t > 5.2 && t < 8.2 ? Math.sin((t - 5.2) / 3 * Math.PI) * 0.16 : t > 15.8 && t < 19.4 ? Math.sin((t - 15.8) / 3.6 * Math.PI) * 0.24 : 0;
  function washGrad(g, sky, x0, y0, x1, y1) {
    const a = washOf(sky.h); if (a < 0.01) return null; const e = sky.h > 12, gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, e ? 'rgba(255,150,70,' + a.toFixed(3) + ')' : 'rgba(255,214,130,' + a.toFixed(3) + ')'); gr.addColorStop(1, e ? 'rgba(150,60,130,' + (a * 0.8).toFixed(3) + ')' : 'rgba(190,170,230,' + (a * 0.6).toFixed(3) + ')');
    return gr;
  }
  function drawWash(g, sky, w, h) {
    const gr = washGrad(g, sky, 0, 0, w, h * 0.5); if (!gr) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }

  // ---------------- 札・選択・設置の下書き ----------------
  function drawMarkers(g, S, v, opts) {
    worldXf(g);
    const today = FM.Sim.dayOf(S);
    for (const m of S.markers) {
      const x = (m.cell % W) * CS + 8, y = ((m.cell / W) | 0) * CS;
      if (x < v.x0 - 30 || x > v.x1 + 30 || y < v.y0 - 30 || y > v.y1 + 30) continue;
      const fresh = !m.done && today - m.day <= 1;
      const bob = fresh ? Math.round(Math.sin(R.t * 3) * 1.5) : 0;
      g.globalAlpha = m.done ? 0.45 : 1;
      if (fresh || opts.hoverMarker === m.id) {
        g.globalAlpha = 0.5 + 0.3 * Math.sin(R.t * 4);
        g.drawImage(GLOW.gold, x - 18, y - 22 + bob, 36, 36);
        g.globalAlpha = 1;
      }
      const sg = A.sign(m.coms && m.coms[0] ? m.coms[0] : '', m.done ? 1 : 0);
      g.drawImage(sg, x - sg.width / 4, y - 18 + bob, sg.width / 2, sg.height / 2);
      g.globalAlpha = 1;
    }
  }
  function drawSelection(g, S, v, opts) {
    worldXf(g);
    if (opts.sel) {
      const a = FM.Sim.agentById(S, opts.sel);
      if (a && a.path && a.act && a.act.phase === 'go') {
        const P = a.path;
        const col = D.COMS[a.com].color;
        g.fillStyle = col;
        for (let k = P.i + 1; k < P.cells.length; k++) {
          if ((k + Math.floor(R.t * 6)) % 2) continue;
          const [x, y] = FM.Sim.anchor(S.w, P.cells[k]);
          g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 2);
        }
        const [ex, ey] = FM.Sim.anchor(S.w, P.cells[P.cells.length - 1]);
        g.fillStyle = '#3a2a20'; g.fillRect(Math.round(ex), Math.round(ey) - 12, 1, 12);
        g.fillStyle = col; g.fillRect(Math.round(ex) + 1, Math.round(ey) - 12, 6, 4);
      }
    }
    if (opts.selStruct) {
      const s = S.w.structs.get(opts.selStruct);
      if (s) outlineStruct(g, s, 'rgba(255,240,160,' + (0.6 + 0.3 * Math.sin(R.t * 5)).toFixed(2) + ')');
      if (s && s.kind === 'building' && D.B[s.type].fire) {
        const pl = S.w.plumes.find(p => p.src === s.id);
        if (pl) drawPlumePath(g, pl.cells, S.w.warm, s.id);
      }
    }
    if (opts.hoverStruct && opts.hoverStruct !== opts.selStruct) {
      const s = S.w.structs.get(opts.hoverStruct);
      if (s) outlineStruct(g, s, opts.demolish ? 'rgba(255,90,70,0.9)' : 'rgba(255,255,255,0.5)');
    }
  }
  function outlineStruct(g, s, col) {
    let x0, y0, x1, y1;
    if (s.kind === 'building') { x0 = s.x * CS; y0 = s.y * CS - 4; x1 = (s.x + s.w) * CS; y1 = (s.y + s.h) * CS; }
    else {
      // 道は、マスそのものをなぞる
      g.fillStyle = col;
      const set = new Set(s.cells.map(c => c[0] + ',' + c[1]));
      for (const [x, y] of s.cells) {
        const X = x * CS, Y = y * CS;
        g.globalAlpha = 0.18; g.fillRect(X, Y, CS, CS); g.globalAlpha = 1;
        if (!set.has(x + ',' + (y - 1))) for (let k = 0; k < CS; k += 4) g.fillRect(X + k, Y, 2, 1);
        if (!set.has(x + ',' + (y + 1))) for (let k = 0; k < CS; k += 4) g.fillRect(X + k, Y + CS - 1, 2, 1);
        if (!set.has((x - 1) + ',' + y)) for (let k = 0; k < CS; k += 4) g.fillRect(X, Y + k, 1, 2);
        if (!set.has((x + 1) + ',' + y)) for (let k = 0; k < CS; k += 4) g.fillRect(X + CS - 1, Y + k, 1, 2);
      }
      return;
    }
    g.fillStyle = col;
    const z = 1;
    for (let x = x0; x < x1; x += 4) { g.fillRect(x, y0, 2, z); g.fillRect(x, y1, 2, z); }
    for (let y = y0; y < y1; y += 4) { g.fillRect(x0, y, z, 2); g.fillRect(x1, y, z, 2); }
  }
  function drawPlumePath(g, cells, warm, srcId) {
    for (let k = 0; k < cells.length; k++) {
      const [x, y] = cells[k];
      const a = 0.65 * (1 - k / cells.length) + 0.15;
      g.fillStyle = 'rgba(255,170,90,' + a.toFixed(2) + ')';
      const wob = Math.round(Math.sin(k * 0.9 + R.t * 3) * 2);
      g.fillRect(x * CS + 7 + wob, y * CS + 4, 2, 2);
      g.fillRect(x * CS + 6 - wob, y * CS + 11, 2, 2);
    }
  }
  // 置く前の屋根の形（すぐ上がふさがっているか）
  function ghostFlat(w, gh) {
    const d = D.B[gh.type]; let f = 0;
    for (let k = 2; k >= 1; k--) for (let x = gh.x; x < gh.x + d.w; x++) { const y = gh.y - k; if (!Wd.inb(x, y)) continue; const i = y * W + x, b = w.bOcc[i]; if (!isOpenT(w.ter[i]) || (b >= 0 && b !== gh.moveId) || w.sOcc[i] >= 0) f = k === 1 ? 2 : Math.max(f, 1); }
    return f;
  }
  function drawGhost(g, S, v, gh) {
    if (!gh) return;
    worldXf(g);
    const chk = gh.chk;
    const ok = chk && chk.ok && gh.afford !== false;
    if (gh.kind === 'building') {
      const art = Bu.building({ type: gh.type, com: gh.com || null, style: gh.style, id: gh.moveId || -1, nature: false, x: gh.x, y: gh.y }, ghostFlat(S.w, gh));
      g.globalAlpha = 0.8;
      put(g, art.back, gh.x * CS - art.ox, gh.y * CS - art.oy);
      put(g, art.front, gh.x * CS - art.ox, gh.y * CS - art.oy);
      g.globalAlpha = 1;
      const def = D.B[gh.type];
      g.fillStyle = ok ? 'rgba(120,255,150,0.18)' : 'rgba(255,80,60,0.25)';
      g.fillRect(gh.x * CS, gh.y * CS, def.w * CS, def.h * CS);
      g.fillStyle = ok ? 'rgba(140,255,160,0.9)' : 'rgba(255,100,80,0.95)';
      g.fillRect(gh.x * CS, (gh.y + def.h) * CS, def.w * CS, 2);
      if (chk && chk.bad) for (const [x, y] of chk.bad) crossCell(g, x, y);
      if (def.fire && chk) {
        const pc = Wd.plumeCellsFor(S.w, gh.type, gh.x, gh.y);
        drawPlumePath(g, pc.cells);
        for (const bid of pc.hits) { const s = S.w.structs.get(bid); if (s) outlineStruct(g, s, 'rgba(255,180,90,0.95)'); }
      }
      if (gh.warmHere) {
        g.globalAlpha = 0.4 + 0.3 * Math.sin(R.t * 4);
        g.drawImage(GLOW.warm, gh.x * CS - 10, gh.y * CS - 20, def.w * CS + 20, def.h * CS + 20);
        g.globalAlpha = 1;
      }
      return;
    }
    if (gh.kind === 'dig') {
      if (!chk) return;
      for (const [x, y] of chk.cells) { g.fillStyle = ok ? 'rgba(255,230,160,0.35)' : 'rgba(255,120,90,0.3)'; g.fillRect(x * CS, y * CS, CS, CS); g.fillStyle = 'rgba(80,50,30,0.6)'; g.fillRect(x * CS, y * CS, CS, 1); g.fillRect(x * CS, y * CS, 1, CS); }
      for (const [x, y] of chk.bad) crossCell(g, x, y);
      return;
    }
    if (!chk) return;
    g.globalAlpha = ok ? 0.85 : 0.55;
    const fake = { id: -1, dir: chk.dir, land: chk.land, span: chk.span, cells: chk.cells };
    if (chk.cells.length) { const lp = gh.kind === 'lift' ? (chk.cells[chk.cells.length - 1][1] + 1) * CS - 1 : 0; for (const part of ['back', 'front']) if (part === 'back' || gh.kind === 'lift') Wy.draw(g, S, gh.kind, chk.cells, fake, { lod: R.lod, ghost: 1, basketY: lp, part }); }
    g.globalAlpha = 1;
    g.fillStyle = ok ? 'rgba(120,255,150,0.16)' : 'rgba(255,80,60,0.22)';
    for (const [x, y] of chk.cells) g.fillRect(x * CS, y * CS, CS, CS);
    for (const [x, y] of chk.bad) crossCell(g, x, y);
    for (const e of chk.ends || []) {
      const X = e.x * CS + 8, Y = e.y * CS + 8;
      if (e.st === 'ok') { g.fillStyle = 'rgba(120,255,150,0.95)'; ringPix(g, X, Y, 5); }
      else if (e.st === 'land') { g.fillStyle = 'rgba(255,220,120,0.95)'; g.fillRect(X - 4, Y - 4, 8, 1); g.fillRect(X - 4, Y + 3, 8, 1); g.fillRect(X - 4, Y - 4, 1, 8); g.fillRect(X + 3, Y - 4, 1, 8); }
      else if (e.st === 'mid') noJoinMark(g, X, Y);   // 支えにはなるが、乗り移れない（階段・滑車の途中）
      else crossCell(g, e.x, e.y);
    }
    for (const [x, y] of (chk.midPlat || []).concat(chk.midFloor || [])) noJoinMark(g, x * CS + 8, y * CS + 8);
  }
  // 橙の輪にななめの線：「ふれているが、ここからは乗り移れない」
  function noJoinMark(g, X, Y) {
    g.fillStyle = 'rgba(255,170,80,0.95)';
    ringPix(g, X, Y, 5);
    for (let k = -3; k <= 3; k++) g.fillRect(X + k, Y - k, 1, 1);
  }
  function ringPix(g, cx, cy, r) {
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); }
  }
  function crossCell(g, x, y) {
    g.fillStyle = 'rgba(255,70,50,0.95)';
    for (let k = 3; k < 13; k++) { g.fillRect(x * CS + k, y * CS + k, 2, 2); g.fillRect(x * CS + 15 - k, y * CS + k, 2, 2); }
  }
  function drawGrid(g, cell, r) {
    if (!cell) return;
    worldXf(g);
    const [cx, cy] = cell;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const d = Math.max(Math.abs(x - cx), Math.abs(y - cy));
      const a = 0.22 * (1 - d / (r + 1));
      g.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
      g.fillRect(x * CS, y * CS, CS, 1); g.fillRect(x * CS, y * CS, 1, CS);
    }
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillRect(cx * CS, cy * CS, CS, 1); g.fillRect(cx * CS, (cy + 1) * CS - 1, CS, 1); g.fillRect(cx * CS, cy * CS, 1, CS); g.fillRect((cx + 1) * CS - 1, cy * CS, 1, CS);
  }

  // ---------------- 吹き出し・数字（画面座標） ----------------
  function drawBubbles(g, S, v, opts) {
    worldXf(g);
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      if (a.x < v.x0 - 20 || a.x > v.x1 + 20 || a.y < v.y0 - 10 || a.y > v.y1 + 56) continue;
      let icon = null, sc = 1;
      if (a.bubble) { icon = a.bubble.icon; const t = a.bubble.t; sc = t < 0.15 ? t / 0.15 : 1; }
      else if (a.act && a.act.type === 'home' && a.act.anim === 'sleepout') icon = 'zzz';
      if (!icon) continue;
      const thought = icon === 'chalk' ? 1 : 0, bl = A.balloon(thought), bx = snap(a.x) - 1, by = snap(a.y) - 48;
      g.save();
      g.translate(bx + 5, by + 20); g.scale(sc, sc); g.translate(-(bx + 5), -(by + 20));
      put(g, bl, bx, by); put(g, A.icon(icon), bx + 3, by + 2);
      g.restore();
    }
  }
  // ---------------- 願いのアイコン（画面に対して一定の大きさで、歩いていても出す） ----------------
  // 9×9 の絵（#＝チョーク）。connect＝道、build＝建物、place＝居場所、meet＝会いに行く、market＝夜市、synergy＝思いつき
  const WISH_PIX = {
    connect: ['.......##', '.......#.', '.....###.', '.....#...', '...###...', '...#.....', '.###.....', '.#.......', '##.......'],
    build: ['....#....', '...###...', '..##.##..', '.##...##.', '..#...#..', '..#.#.#..', '..#.#.#..', '..#####..', '.........'],
    place: ['.........', '.........', '.#######.', '.#######.', '.........', '.#######.', '.#.....#.', '.#.....#.', '.........'],
    meet: ['.##...##.', '.##...##.', '.........', '###...###', '###...###', '###...###', '.#.....#.', '.#.....#.', '.........'],
    market: ['....#....', '...###...', '..#####..', '..#.#.#..', '..#####..', '..#.#.#..', '..#####..', '...###...', '....#....'],
    synergy: ['....#....', '....#....', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '....#....', '....#....'],
  };
  const wishCache = {};
  // 黒板の札（枠は木、絵はチョーク）。p = 1目盛りの画素数
  function wishArt(kind, p, hl) {
    const key = kind + '|' + p + '|' + (hl ? 1 : 0);
    if (wishCache[key]) return wishCache[key];
    const b = new X_.Buf(26, 36), rim = hl ? P0.gold : P0.cream, bd = [X_.C('#1f2c38'), X_.C('#2b3c46'), X_.C('#38505a')], ck = X_.C('#ffffff'), pix = WISH_PIX[kind] || WISH_PIX.build;
    // 建物や人ごみの前でも見つけやすいよう、明るいふち＋濃い黒板＋白いチョーク
    b.rect(2, 1, 22, 24, rim[4]); b.rect(1, 2, 24, 22, rim[4]); b.rect(2, 1, 22, 1, rim[rim.length - 1]); b.rect(2, 24, 22, 1, rim[2]); b.rect(24, 3, 1, 20, rim[2]);
    b.fn(3, 3, 20, 20, (x, y) => X_.tone(bd, X_.U01(0.8 - (x + y - 6) * 0.024), x, y, 0.5));
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (pix[y][x] === '#') b.rect(4 + x * 2, 4 + y * 2, 2, 2, ck);
    b.ell(8, 28, 2.4, 1.9, rim[4]); b.ell(5, 33, 1.6, 1.4, rim[4]);
    const s = b.outline(P0.plum).canvas(), c = document.createElement('canvas'); c.width = 13 * p; c.height = 18 * p;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = p % 2 === 1; g.drawImage(s, 0, 0, 26, 36, 0, 0, 13 * p, 18 * p);
    wishCache[key] = c;
    return c;
  }
  function drawWishes(g, S, opts) {
    R.wishHits = []; R.wishTop = {};
    const wo = opts.wish;
    if (!wo || !wo.on) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    const z = R.zd, p = Math.max(1, Math.round(2 * R.dpr * (R.ui || 1)));
    const bw = 13 * p, bh = 18 * p;
    const items = [];
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      const d = a.dream;
      if (!d || d.done || d.muse) continue;
      // 気持ちの泡（ハートなど）や眠りの泡が出ているあいだは、そちらを見せる
      if (a.bubble || (a.act && a.act.anim === 'sleepout')) continue;
      if (wo.hide === a.id) continue;
      const sx = (a.x - R.cam.x) * z, sy = (a.y - 30 - R.cam.y) * z;
      if (sx < -bw || sx > R.vw + bw || sy < -bh || sy > R.vh + bh * 2) continue;
      items.push({ a, sx, sy, kind: d.kind });
    }
    items.sort((p1, p2) => p1.sx - p2.sx || p1.sy - p2.sy);
    // 近くに集まった人の願いは、ひとつにまとめて人数を出す
    const cl = [];
    for (const it of items) {
      const c = cl.find(c => Math.abs(c.sx - it.sx) < bw * 0.9 && Math.abs(c.sy - it.sy) < bh * 0.6);
      if (c) c.items.push(it); else cl.push({ sx: it.sx, sy: it.sy, items: [it] });
    }
    g.globalAlpha = wo.dim ? 0.35 : 1;
    const fs = Math.round(11 * R.dpr * (R.ui || 1));
    for (const c of cl) {
      const rep = c.items.find(it => it.a.id === wo.sel) || c.items.find(it => it.a.id === wo.hover) || c.items.find(it => it.a.id === wo.guide) || c.items[0];
      const hl = c.items.some(it => it.a.id === wo.sel || it.a.id === wo.hover || it.a.id === wo.guide);
      const bob = Math.round(Math.sin(R.t * 1.6 + rep.a.id.length) * 0.6) * p;
      const x0 = Math.round(rep.sx - 3 * p), y0 = Math.round(rep.sy - bh) + bob;
      g.drawImage(wishArt(rep.kind, p, hl), x0, y0);
      if (c.items.length > 1) {
        const cx = x0 + bw - p, cy = y0 + p;
        g.fillStyle = '#e8a04a'; g.beginPath(); g.arc(cx, cy, fs * 0.72, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#3a2410'; g.lineWidth = Math.max(1, R.dpr); g.stroke();
        g.font = 'bold ' + fs + 'px "Yu Gothic UI","Meiryo",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#2a1808'; g.fillText(String(c.items.length), cx, cy + R.dpr * 0.5);
      }
      for (const it of c.items) R.wishTop[it.a.id] = y0;
      if (!wo.dim) R.wishHits.push({ x0: x0 / R.dpr, y0: y0 / R.dpr, x1: (x0 + bw) / R.dpr, y1: (y0 + 13 * p) / R.dpr, ids: c.items.map(it => it.a.id), rep: rep.a.id });
    }
    g.globalAlpha = 1;
  }
  // 画面の座標（CSS px）にある願いのアイコン。ids に rep（いま絵が見えている人）を添えて返す
  function pickWish(cx, cy) {
    for (let k = R.wishHits.length - 1; k >= 0; k--) {
      const h = R.wishHits[k];
      if (cx >= h.x0 - 3 && cx <= h.x1 + 3 && cy >= h.y0 - 3 && cy <= h.y1 + 3) { const ids = h.ids.slice(); ids.rep = h.rep; return ids; }
    }
    return null;
  }
  // チュートリアルで案内している住民を、やわらかく光らせる（名前は drawLabels で出す）
  function drawGuide(g, S, id) {
    const a = FM.Sim.agentById(S, id);
    if (!a || a.hidden || a.cell < 0) return;
    worldXf(g);
    g.globalAlpha = 0.32 + 0.16 * Math.sin(R.t * 3);
    g.drawImage(GLOW.gold, a.x - 26, a.y - 42, 52, 54);
    g.globalAlpha = 1;
    const c = 'rgba(255,224,138,' + (0.6 + 0.3 * Math.sin(R.t * 3)).toFixed(2) + ')';
    g.fillStyle = c;
    g.fillRect(Math.round(a.x) - 7, Math.round(a.y) + 1, 14, 1); g.fillRect(Math.round(a.x) - 5, Math.round(a.y) + 2, 10, 1);
  }

  function drawLabels(g, S, opts) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const fs = Math.round(13 * R.dpr * (R.ui || 1));
    g.font = 'bold ' + fs + 'px "Yu Gothic UI","Meiryo","Hiragino Sans",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'bottom';
    const lab = (txt, wx, wy, col) => {
      const tw = g.measureText(txt).width;
      // 画面の左右の端で切れないように、札を内側へ寄せる
      const m = tw / 2 + 7 * R.dpr;
      const sx = U.clamp((wx - R.cam.x) * R.zd, m, Math.max(m, R.vw - m)), sy = (wy - R.cam.y) * R.zd;
      g.fillStyle = 'rgba(20,16,24,0.78)';
      g.fillRect(sx - tw / 2 - 5 * R.dpr, sy - fs - 6 * R.dpr, tw + 10 * R.dpr, fs + 6 * R.dpr);
      g.fillStyle = col || '#fff';
      g.fillText(txt, sx, sy - 3 * R.dpr);
    };
    const shown = new Set();
    for (const id of [opts.hover, opts.sel, opts.guide]) {
      if (!id || shown.has(id)) continue;
      shown.add(id);
      const a = FM.Sim.agentById(S, id);
      if (!a || a.hidden) continue;
      const col = D.COMS[a.com].color === '#e4b53a' ? '#ffe08a' : shadeHex(D.COMS[a.com].color, 1.35);
      if (R.wishTop[id] !== undefined) lab(a.name, a.x, R.cam.y + (R.wishTop[id] - 2 * R.dpr) / R.zd, col);
      else lab(a.name, a.x, a.y - (a.bubble ? 50 : 31), col);   // 気持ちの泡が出ているときは、その上に
    }
    // 資材の増減
    const z = R.zd;
    for (const f of S.fx) {
      if (f.k !== 'gain' || !f.label || R.seenFx.has(f)) continue;
      R.seenFx.add(f);
      R.gfx.push({ x: f.x, y: f.y, n: f.n, label: f.label, kind: f.kind, rt: 0 });
      if (R.gfx.length > 8) R.gfx.shift();
    }
    const ui = R.ui || 1;
    g.font = 'bold ' + Math.round(14 * R.dpr * ui) + 'px "Yu Gothic UI","Meiryo",sans-serif';
    for (const f of R.gfx) {
      f.rt += R.dt;
      const sx = (f.x - R.cam.x) * z, sy = (f.y - R.cam.y) * z - Math.min(1.2, f.rt) * 18 * R.dpr - 10 * R.dpr;
      if (sx < -200 || sy < -40 || sx > R.vw + 200 || sy > R.vh + 40) continue;
      g.globalAlpha = Math.max(0, Math.min(1, (3.4 - f.rt) / 0.6));
      const txt = '+' + f.n + '  ' + f.label;
      g.lineWidth = 4 * R.dpr; g.strokeStyle = 'rgba(40,24,16,0.92)';
      g.strokeText(txt, sx, sy);
      g.fillStyle = f.kind === 'dream' ? '#ffe27a' : f.kind === 'meet' ? '#ffc0d0' : '#ffd8a0';
      g.fillText(txt, sx, sy);
      g.globalAlpha = 1;
    }
    R.gfx = R.gfx.filter(f => f.rt < 3.4);
    g.font = 'bold ' + Math.round(12 * R.dpr * ui) + 'px "Yu Gothic UI","Meiryo",sans-serif';
    for (const f of S.fx) {
      if (f.k !== 'gain' || f.label) continue;
      const t = f.t;
      const sx = (f.x - R.cam.x) * z, sy = (f.y - R.cam.y) * z - t * 14 * R.dpr;
      if (sx < -40 || sy < -40 || sx > R.vw + 40 || sy > R.vh + 40) continue;
      const a = Math.max(0, 1 - t / 2.6);
      g.globalAlpha = a;
      g.lineWidth = 3 * R.dpr; g.strokeStyle = 'rgba(40,24,16,0.9)';
      const txt = '+' + f.n;
      g.strokeText(txt, sx, sy);
      g.fillStyle = f.kind === 'dream' || f.kind === 'disc' || f.kind === 'lantern' ? '#ffe27a' : '#f4f0e0';
      g.fillText(txt, sx, sy);
      g.globalAlpha = 1;
    }
  }

  // ---------------- 目線モード（チョークの想像） ----------------
  const chalkCache = new Map();
  function chalkBuilding(type) {
    if (chalkCache.has(type)) return chalkCache.get(type);
    const art = Bu.building({ type, com: null, id: -2 }, 0);
    const w = art.back.width, h = art.back.height;
    const c = mkC(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(art.back, 0, 0); g.drawImage(art.front, 0, 0);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    const out = g.createImageData(w, h), o = out.data;
    const lum = (k) => d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4;
      if (d[k + 3] < 60) continue;
      let edge = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || d[((ny * w + nx) * 4) + 3] < 60) edge = true;
      }
      let inner = false;
      if (!edge && x + 1 < w && y + 1 < h) {
        const l0 = lum(k), l1 = lum(k + 4), l2 = lum(k + w * 4);
        if (Math.abs(l0 - l1) > 74 || Math.abs(l0 - l2) > 74) inner = hh(x, y) < 0.42;
      }
      if (edge || inner) { o[k] = 248; o[k + 1] = 244; o[k + 2] = 230; o[k + 3] = edge ? 235 : 120; }
    }
    g.clearRect(0, 0, w, h);
    g.putImageData(out, 0, 0);
    const r = { c, ox: art.ox, oy: art.oy };
    chalkCache.set(type, r);
    return r;
  }

  // チョークの線を集めて、少しずつ描く
  // segs の5番目：その線が描くマスが、いまの地形でぶつかるなら理由（'rock' / 'basalt' / 'bld' / 'water'）
  function Chalk() { this.segs = []; this.runs = []; this.nBlk = 0; this.badBld = []; }
  Chalk.prototype.line = function (x0, y0, x1, y1, b) { this.segs.push([x0, y0, x1, y1, b || null]); };
  Chalk.prototype.poly = function (pts, close) { for (let k = 0; k < pts.length - 1; k++) this.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]); if (close) this.line(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1]); };
  Chalk.prototype.circle = function (cx, cy, r, n) { const pts = []; n = n || 12; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } this.poly(pts); };
  Chalk.prototype.arc = function (cx, cy, r, a0, a1, n) { const pts = []; n = n || 8; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } this.poly(pts); };

  // 道の絵が、いまの町でそのとおりに架けられるか（World.planSketch ＝ 本物の建設の判定）。町か絵が変わったときだけ調べ直す
  let planMemo = {};
  function planOf(S, d) {
    if (planMemo.w !== S.w || planMemo.ver !== S.w.ver || planMemo.sk !== d.sketch) planMemo = { w: S.w, ver: S.w.ver, sk: d.sketch, plan: Wd.planSketch(S.w, d.sketch) };
    return planMemo.plan;
  }
  function sketchParts(S, d, ch, extras) {
    const C = (c) => [c[0] * CS + 8, c[1] * CS + 8];
    const w = S.w;
    // 道の絵ひとつ分のマスごとに、架けられない理由を返す（架けられるなら null）。架けられない区間はまとめて覚える
    // 叶ったあとの絵は、もう確かめない
    const live = !d.done, plan = live ? planOf(S, d) : null;
    const runOf = (k, cells) => {
      const q = plan && plan.parts[k];
      const res = !q || q.ok ? cells.map(() => null) : q.blk.some(b => b) ? q.blk : cells.map(() => q.why);
      let cur = null;
      res.forEach((b, j) => {
        if (b) { ch.nBlk++; if (cur && cur.why === b) cur.cells.push(cells[j]); else { cur = { why: b, cells: [cells[j]] }; ch.runs.push(cur); } }
        else cur = null;
      });
      return res;
    };
    (d.sketch || []).forEach((p, pk) => {
      switch (p.t) {
        case 'stairs': {
          // 実際の階段と同じく、1マスに1段。下の端から上の端へ
          const cells = Wd.sketchCells(p), bl = runOf(pk, cells), n = cells.length;
          const [ax, ay] = cells[0], [zx, zy] = cells[n - 1], s = zx >= ax ? 1 : -1;
          const dx = ((zx - ax) + s) * CS / n, dy = (zy - ay - 1) * CS / n;
          let x = (s > 0 ? ax : ax + 1) * CS, y = (ay + 1) * CS;
          for (let k = 0; k < n; k++) {
            const b = bl[k];
            ch.line(x, y, x, y + dy, b); ch.line(x, y + dy, x + dx, y + dy, b);
            // 手すりと桁も、段ごとに分けて描く（架けられない段だけ点線にするため）
            ch.line(x, y + 6, x + dx, y + dy + 6, b);
            ch.line(x, y - 12, x + dx, y + dy - 12, b);
            x += dx; y += dy;
          }
          break;
        }
        case 'dig': {
          // 掘る所：囲みと斜めの線、つるはし。もう掘ってあれば描かない
          const cells = Wd.sketchCells(p), q = plan && plan.parts[pk];
          if (q && q.done) break;
          const bl = runOf(pk, cells), wd = p.x1 - p.x0 + 1, b = bl.find(e => e) || null;
          const X0 = p.x0 * CS, X1 = (p.x1 + 1) * CS;
          for (let y = p.y0; y <= p.y1; y++) {
            const Y = y * CS, br = bl[(y - p.y0) * wd];
            ch.line(X0, Y, X0, Y + CS, br); ch.line(X1, Y, X1, Y + CS, br);
            if ((y - p.y0) % 2 === 0) ch.line(X0 + 3, Y + CS - 3, X0 + 13, Y + 3, br);
          }
          if (!digAt(d, p, p.y0 - 1)) ch.line(X0, p.y0 * CS, X1, p.y0 * CS, b);
          ch.line(X0, (p.y1 + 1) * CS, X1, (p.y1 + 1) * CS, b);
          if (wd > 1) { const px = X1 + 14, py = ((p.y0 + p.y1 + 1) / 2) * CS; ch.line(px - 7, py + 9, px + 5, py - 5); ch.arc(px + 1, py + 1, 11, -Math.PI * 0.78, Math.PI * 0.05, 7); }
          break;
        }
        case 'ladder': {
          const X = p.x * CS;
          const cells = []; for (let y = p.y0; y <= p.y1; y++) cells.push([p.x, y]);
          const bl = runOf(pk, cells);
          cells.forEach(([, y], k) => {
            const b = bl[k], Ya = y * CS - (k === 0 ? 4 : 0), Yb = (y + 1) * CS;
            ch.line(X + 3, Ya, X + 3, Yb, b); ch.line(X + 13, Ya, X + 13, Yb, b);
            ch.line(X + 3, y * CS, X + 13, y * CS, b); ch.line(X + 3, y * CS + 8, X + 13, y * CS + 8, b);
          });
          break;
        }
        case 'lift': {
          const X = p.x * CS + 8, Y0 = p.y0 * CS, Y1 = (p.y1 + 1) * CS;
          const cells = []; for (let y = p.y0; y <= p.y1; y++) cells.push([p.x, y]);
          const bl = runOf(pk, cells), bt = bl[0], bb = bl[bl.length - 1];
          const c0 = new Chalk(); c0.circle(X, Y0 - 4, 5, 10); for (const s of c0.segs) ch.line(s[0], s[1], s[2], s[3], bt);
          ch.line(X - 12, Y0 - 10, X + 12, Y0 - 10, bt);
          cells.forEach(([, y], k) => { const ya = Math.max(Y0, y * CS), yb = Math.min(Y1 - 14, (y + 1) * CS); if (yb > ya) { ch.line(X - 3, ya, X - 3, yb, bl[k]); ch.line(X + 3, ya, X + 3, yb, bl[k]); } });
          const car = [[X - 8, Y1 - 14], [X + 8, Y1 - 14], [X + 7, Y1 - 2], [X - 7, Y1 - 2], [X - 8, Y1 - 14]];
          for (let k = 0; k < 4; k++) ch.line(car[k][0], car[k][1], car[k + 1][0], car[k + 1][1], bb);
          ch.poly([[X + 18, Y0 + 30], [X + 18, Y0 + 10], [X + 14, Y0 + 16]]); ch.line(X + 18, Y0 + 10, X + 22, Y0 + 16);
          break;
        }
        case 'bridge': {
          const X0 = p.x0 * CS, X1 = (p.x1 + 1) * CS, Y = (p.y + 1) * CS;
          const cells = []; for (let x = p.x0; x <= p.x1; x++) cells.push([x, p.y]);
          const bl = runOf(pk, cells);
          const bAt = (px) => bl[U.clamp(Math.floor(px / CS) - p.x0, 0, bl.length - 1)];
          cells.forEach(([x], k) => { ch.line(x * CS, Y, (x + 1) * CS, Y, bl[k]); ch.line(x * CS, Y + 3, (x + 1) * CS, Y + 3, bl[k]); });
          ch.line(X0, Y, X0, Y - 14, bl[0]); ch.line(X1, Y, X1, Y - 14, bl[bl.length - 1]);
          const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([X0 + (X1 - X0) * t, Y - 14 + Math.sin(Math.PI * t) * 8]); }
          for (let k = 0; k < 10; k++) ch.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], bAt((pts[k][0] + pts[k + 1][0]) / 2));
          for (let k = 1; k < 10; k += 2) { const t = k / 10; const x = X0 + (X1 - X0) * t; ch.line(x, Y - 14 + Math.sin(Math.PI * t) * 8, x, Y, bAt(x)); }
          break;
        }
        case 'bld': {
          if (!p.site) break;
          // 建物の下絵も、いまその場所に建てられるかを確かめる（建てた・掘ったあとも、地形と食いちがわないように）
          const ok = !live || !D.B[p.b] || Wd.checkBuilding(w, p.b, p.site.x, p.site.y).ok;
          extras.push({ bld: p.b, x: p.site.x, y: p.site.y, ng: !ok });
          if (!ok) ch.badBld.push(p.b);
          break;
        }
        case 'people': {
          const n = p.n || 1;
          for (let k = 0; k < n; k++) {
            const x = p.at[0] * CS + 8 + k * 10, y = (p.at[1] + 1) * CS;
            ch.circle(x, y - 17, 3, 8); ch.line(x, y - 14, x, y - 6); ch.line(x, y - 6, x - 3, y); ch.line(x, y - 6, x + 3, y);
            ch.line(x - 4, y - 11, x, y - 12); ch.line(x, y - 12, x + 4, y - 15);
          }
          extras.push({ dot: p.com, x: p.at[0], y: p.at[1] });
          break;
        }
        case 'glow': { const [x, y] = C(p.at); ch.circle(x, y, 4, 8); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ch.line(x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a) * 13, y + Math.sin(a) * 13); } break; }
        case 'star': {
          const [x, y] = C(p.at); const pts = [];
          for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? 4 : 10; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
          ch.poly(pts); break;
        }
        case 'sparks': { const [x, y] = C(p.at); for (let k = 0; k < 7; k++) { const a = hh(k, 3) * Math.PI * 2, r = 6 + hh(k, 4) * 12; const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r; ch.line(xx - 2, yy, xx + 2, yy); ch.line(xx, yy - 2, xx, yy + 2); } break; }
        case 'steam': { const [x, y] = C(p.at); for (let k = -1; k <= 1; k++) { const pts = []; for (let j = 0; j <= 8; j++) pts.push([x + k * 7 + Math.sin(j * 0.9) * 3, y + 10 - j * 4]); ch.poly(pts); } break; }
        case 'stalls': {
          const Y = (p.y + 1) * CS;
          for (let x = p.x0; x <= p.x1; x += 4) {
            const X = x * CS;
            ch.poly([[X, Y - 16], [X + 16, Y - 28], [X + 32, Y - 16]], true);
            ch.line(X + 2, Y - 16, X + 2, Y); ch.line(X + 30, Y - 16, X + 30, Y);
          }
          const pts = []; const X0 = p.x0 * CS, X1 = (p.x1 + 2) * CS;
          for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push([X0 + (X1 - X0) * t, Y - 40 + Math.sin(Math.PI * t * 4) * 3 + Math.sin(Math.PI * t) * 6]); }
          ch.poly(pts);
          for (let k = 1; k < 16; k += 2) { const [x, y] = pts[k]; ch.circle(x, y + 4, 2, 6); }
          break;
        }
        case 'path': {
          const [x0, y0] = C(p.from), [x1, y1] = C(p.to);
          const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.15 - 20;
          const q = (t) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1];
          const n = U.clamp(Math.round(Math.hypot(x1 - x0, y1 - y0) / 18) * 2, 16, 96);
          for (let k = 0; k < n; k += 2) { const a = q(k / n), b = q((k + 1) / n); ch.line(a[0], a[1], b[0], b[1]); }
          // 矢じり。長い矢印は先が画面の外に出ることがあるので、途中にも小さく置く
          const head = (t, r) => {
            const [x, y] = q(t), [ux, uy] = q(t - 0.02), an = Math.atan2(y - uy, x - ux);
            ch.poly([[x - Math.cos(an - 0.7) * r, y - Math.sin(an - 0.7) * r], [x, y], [x - Math.cos(an + 0.7) * r, y - Math.sin(an + 0.7) * r]]);
          };
          if (n > 40) for (let k = 1; k < 6; k++) head((Math.round(k * n / 12) * 2 + 1) / n, 8);
          head(1, 10);
          break;
        }
        default: {
          // 小さな絵（魚・炎・葉・雲・花・蜂・貝・針・音符・品物）
          const at = p.at || [p.x || 0, p.y || 0];
          const [x, y] = C(at);
          smallSketch(ch, p.t === 'good' ? (D.GOODS[p.g] ? D.GOODS[p.g].icon : 'box') : p.t, x, y);
        }
      }
    });
  }
  // (x0, y) が、ほかの「掘る所」の中か（つながった掘り跡の間に線を引かないため）
  function digAt(d, p, y) { return d.sketch.some(o => o !== p && o.t === 'dig' && y >= o.y0 && y <= o.y1 && o.x0 <= p.x0 && o.x1 >= p.x0); }
  function smallSketch(ch, k, x, y) {
    switch (k) {
      case 'fish': ch.poly([[x - 9, y], [x - 4, y - 5], [x + 4, y - 4], [x + 8, y], [x + 4, y + 4], [x - 4, y + 5]], true); ch.poly([[x + 8, y], [x + 13, y - 5], [x + 13, y + 5]], true); ch.circle(x - 5, y - 1, 1, 4); break;
      case 'flame': ch.poly([[x, y - 12], [x + 6, y - 2], [x + 4, y + 5], [x - 4, y + 5], [x - 6, y - 2]], true); ch.poly([[x, y - 4], [x + 2, y + 2], [x - 2, y + 2]], true); break;
      case 'leaf': ch.poly([[x - 9, y + 4], [x - 2, y - 6], [x + 9, y - 4], [x + 2, y + 6]], true); ch.line(x - 9, y + 4, x + 9, y - 4); break;
      case 'cloud': ch.arc(x - 8, y, 6, Math.PI * 0.5, Math.PI * 1.6, 6); ch.arc(x, y - 4, 8, Math.PI * 1.1, Math.PI * 1.95, 6); ch.arc(x + 9, y, 6, Math.PI * 1.4, Math.PI * 2.5, 6); ch.line(x - 8, y + 6, x + 9, y + 6); break;
      case 'flower': ch.circle(x, y - 6, 3, 8); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; ch.circle(x + Math.cos(a) * 6, y - 6 + Math.sin(a) * 6, 3, 6); } ch.line(x, y - 3, x, y + 10); ch.line(x, y + 4, x + 5, y); break;
      case 'bee': ch.circle(x, y, 5, 10); ch.line(x - 2, y - 5, x - 2, y + 5); ch.line(x + 2, y - 5, x + 2, y + 5); ch.circle(x - 2, y - 9, 4, 8); ch.circle(x + 4, y - 9, 4, 8); ch.line(x + 5, y, x + 9, y); break;
      case 'shell': for (let j = 0; j <= 4; j++) { const a = Math.PI + j / 4 * Math.PI; ch.line(x, y + 4, x + Math.cos(a) * 9, y + 4 + Math.sin(a) * 9); } ch.arc(x, y + 4, 9, Math.PI, Math.PI * 2, 8); break;
      case 'hook': ch.line(x + 3, y - 10, x + 3, y + 4); ch.arc(x, y + 4, 3, 0, Math.PI, 5); ch.line(x - 3, y + 4, x - 3, y + 1); break;
      case 'note': ch.line(x + 3, y - 10, x + 3, y + 4); ch.line(x + 3, y - 10, x + 9, y - 7); ch.circle(x, y + 5, 3, 8); break;
      case 'honey': ch.poly([[x - 5, y - 5], [x + 5, y - 5], [x + 6, y + 6], [x - 6, y + 6]], true); ch.line(x - 4, y - 8, x + 4, y - 8); break;
      case 'rope': ch.circle(x, y, 7, 12); ch.circle(x, y, 3, 8); break;
      default: ch.poly([[x - 6, y - 6], [x + 6, y - 6], [x + 6, y + 6], [x - 6, y + 6]], true); ch.line(x - 6, y - 6, x + 6, y + 6);
    }
  }

  function drawGaze(g, S, gz) {
    const a = FM.Sim.agentById(S, gz.agent);
    if (!a) return;
    const d = gz.dream;
    const p = U.clamp((R.t - gz.t0) / 1.8, 0, 1);
    const fade = U.clamp((R.t - gz.t0) / 0.4, 0, 1);
    if (gz.dim !== false) {
      // 世界を少し暗く
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = 'rgba(16,20,34,' + (0.5 * fade).toFixed(2) + ')';
      g.fillRect(0, 0, R.vw, R.vh);
      const vg = g.createRadialGradient(R.vw / 2, R.vh / 2, Math.min(R.vw, R.vh) * 0.3, R.vw / 2, R.vh / 2, Math.max(R.vw, R.vh) * 0.7);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + (0.45 * fade).toFixed(2) + ')');
      g.fillStyle = vg; g.fillRect(0, 0, R.vw, R.vh);
      // 本人を明るく
      worldXf(g);
      g.globalAlpha = 0.5 * fade; g.drawImage(GLOW.warm, a.x - 30, a.y - 44, 60, 60); g.globalAlpha = 1;
      if (!a.hidden) drawOneAgent(g, S, a, false, { sel: null });
    }
    if (!d) return;
    // チョーク
    const ch = new Chalk();
    const extras = [];
    sketchParts(S, d, ch, extras);
    // 頭から想像へ、小さな泡
    const fx = d.focus ? d.focus[0] * CS + 8 : a.x, fy = d.focus ? d.focus[1] * CS : a.y - 40;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const z = R.zd;
    const S2 = (wx, wy) => [(wx - R.cam.x) * z, (wy - R.cam.y) * z];
    const jitT = Math.floor(R.t * 6);
    const lw = Math.max(1.5, z * 0.85);
    g.lineCap = 'round';
    // 泡
    const [hx, hy] = S2(a.x, a.y - 26);
    const [tx, ty] = S2(fx, fy);
    for (let k = 1; k <= 4; k++) {
      const t = k / 5 * Math.min(1, p * 3);
      const x = hx + (tx - hx) * t * 0.35, y = hy + (ty - hy) * t * 0.35 - Math.sin(t * Math.PI) * 20 * R.dpr;
      g.strokeStyle = 'rgba(246,241,227,0.8)'; g.lineWidth = lw;
      g.beginPath(); g.arc(x, y, (2 + k) * R.dpr * 0.9, 0, Math.PI * 2); g.stroke();
    }
    // 道具を選んで建てている間は、想像図を少し控えめにして、実際の下書き（緑・赤）を目立たせる
    const quiet = gz.dim === false ? 0.6 : 1;
    // 建物の下絵
    for (const e of extras) {
      if (e.bld) {
        const cb = chalkBuilding(e.bld);
        const def = D.B[e.bld];
        const ww = cb.c.width / 2, hh2 = cb.c.height / 2;
        const reveal = U.clamp(p * 1.4, 0, 1);
        const [sx, sy] = S2(e.x * CS - cb.ox + Math.sin(R.t * 3) * 0.3, e.y * CS - cb.oy);
        g.save();
        g.beginPath(); g.rect(sx, sy + hh2 * z * (1 - reveal), ww * z, hh2 * z * reveal + 2); g.clip();
        g.globalAlpha = (e.ng ? 0.4 : 0.9) * quiet;
        g.imageSmoothingEnabled = false;
        g.drawImage(cb.c, sx, sy, ww * z, hh2 * z);
        g.restore();
        g.globalAlpha = 1;
        // 地面の線と名前（いまは建てられない場所なら、そう添える）
        const [lx, ly] = S2(e.x * CS - 6, (e.y + def.h) * CS + 1);
        g.save();
        if (e.ng) g.setLineDash([Math.max(3, 2.2 * z), Math.max(3, 2.6 * z)]);
        g.strokeStyle = 'rgba(246,241,227,' + ((e.ng ? 0.45 : 0.75) * quiet).toFixed(2) + ')'; g.lineWidth = lw;
        g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + (def.w * CS + 12) * z, ly); g.stroke();
        g.restore();
        g.font = 'bold ' + Math.round(13 * R.dpr * (R.ui || 1)) + 'px "Yu Gothic UI","Meiryo",sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'top';
        g.fillStyle = 'rgba(246,241,227,' + (0.9 * reveal * quiet).toFixed(2) + ')';
        g.fillText(def.name + '？' + (e.ng ? '（いまは、ここには建たない）' : ''), lx + (def.w * CS / 2 + 6) * z, ly + 4 * R.dpr);
      }
      if (e.dot) {
        const [sx, sy] = S2(e.x * CS + 8, (e.y + 1) * CS - 26);
        g.fillStyle = D.COMS[e.dot].color; g.beginPath(); g.arc(sx, sy, 3 * R.dpr, 0, Math.PI * 2); g.fill();
      }
    }
    // 線（いまの町では架けられない区間は、点線で薄く描く）
    let total = 0;
    for (const s of ch.segs) total += Math.hypot(s[2] - s[0], s[3] - s[1]);
    let budget = total * p;
    const solid = new Path2D(), dashed = new Path2D();
    let k = 0;
    for (const s of ch.segs) {
      const L = Math.hypot(s[2] - s[0], s[3] - s[1]);
      if (budget <= 0) break;
      const f = Math.min(1, budget / Math.max(0.01, L));
      budget -= L;
      const [ax, ay] = S2(s[0], s[1]);
      const [bx, by] = S2(s[0] + (s[2] - s[0]) * f, s[1] + (s[3] - s[1]) * f);
      const j = (n) => (hh(k * 7 + n, jitT) - 0.5) * 1.6 * R.dpr;
      const P = s[4] ? dashed : solid;
      P.moveTo(ax + j(1), ay + j(2));
      const mx = (ax + bx) / 2 + j(3), my = (ay + by) / 2 + j(4);
      P.lineTo(mx, my); P.lineTo(bx + j(5), by + j(6));
      k++;
    }
    g.strokeStyle = 'rgba(246,241,227,' + (0.92 * quiet).toFixed(2) + ')';
    g.lineWidth = lw;
    g.stroke(solid);
    g.strokeStyle = 'rgba(255,255,255,' + (0.3 * quiet).toFixed(2) + ')'; g.lineWidth = Math.max(1, lw * 0.5);
    g.stroke(solid);
    if (ch.nBlk) {
      // ぶつかる区間は、だいだい色のチョークの点線（実際の下書きの赤い×とは描き方を変える）
      g.save();
      g.setLineDash([Math.max(3, 2.2 * z), Math.max(3, 2.8 * z)]);
      g.strokeStyle = 'rgba(255,184,140,' + (0.62 * quiet).toFixed(2) + ')'; g.lineWidth = lw;
      g.stroke(dashed);
      g.restore();
      drawBlockTags(g, ch, S2, U.clamp((p - 0.6) * 2.5, 0, 1) * quiet);
    }
    drawGoalMarks(g, S, d, S2, U.clamp((p - 0.5) * 2, 0, 1));
  }
  // ぶつかる区間に、短い札（最初の区間と、掘れない玄武岩の区間だけ。札だらけにしない）
  const BLOCK_TAG = { rock: '岩にぶつかる', basalt: '玄武岩（掘れない）', bld: '建物にぶつかる', water: '水の中', way: 'ほかの道と重なる', end: '足場につながらない' };
  function drawBlockTags(g, ch, S2, al) {
    if (al <= 0 || !ch.runs.length) return;
    const pick = [ch.runs[0]];
    const bas = ch.runs.find(r => r.why === 'basalt');
    if (bas && bas !== ch.runs[0]) pick.push(bas);
    const ui = R.ui || 1;
    g.font = 'bold ' + Math.round(12 * R.dpr * ui) + 'px "Yu Gothic UI","Meiryo",sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    for (const r of pick) {
      const [cx, cy] = r.cells[(r.cells.length / 2) | 0];
      const [sx, sy] = S2(cx * CS + 16, cy * CS + 4);
      const txt = BLOCK_TAG[r.why] || '';
      const tw = g.measureText(txt).width, th = 16 * R.dpr * ui;
      g.fillStyle = 'rgba(30,36,34,' + (0.7 * al).toFixed(2) + ')';
      g.fillRect(sx + 6 * R.dpr, sy - th / 2, tw + 10 * R.dpr, th);
      g.fillStyle = 'rgba(255,196,160,' + (0.92 * al).toFixed(2) + ')';
      g.fillText(txt, sx + 11 * R.dpr, sy + R.dpr * 0.5);
    }
  }
  // 目線の絵が、いまの地形でぶつかるところ（右の板の添え書き用）
  function sketchCheck(S, d) {
    if (!d || d.done) return { n: 0, whys: [], bld: [] };
    const ch = new Chalk();
    sketchParts(S, d, ch, []);
    return { n: ch.nBlk, whys: Array.from(new Set(ch.runs.map(r => r.why))), bld: ch.badBld };
  }
  // 願いの条件（どこからどこまで・どのあたりに）を、黄色いチョークで示す
  function drawGoalMarks(g, S, d, S2, al) {
    const t = d.test;
    if (!t || al <= 0) return;
    const ui = R.ui || 1;
    const col = 'rgba(255,226,140,' + (0.95 * al).toFixed(2) + ')';
    g.font = 'bold ' + Math.round(13 * R.dpr * ui) + 'px "Yu Gothic UI","Meiryo",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'bottom';
    // below: 札を円の下に出す（出発点には本人が立っていて、名札が上に出るため）
    const mark = (cell, txt, below) => {
      const [sx, sy] = S2((cell % W) * CS + 8, ((cell / W) | 0) * CS + 8);
      g.strokeStyle = col; g.lineWidth = Math.max(2, R.zd);
      g.beginPath(); g.arc(sx, sy, 9 * R.dpr * ui, 0, Math.PI * 2); g.stroke();
      const tw = g.measureText(txt).width, th = 17 * R.dpr * ui;
      const top = below ? sy + 12 * R.dpr * ui : sy - 12 * R.dpr * ui - th;
      g.fillStyle = 'rgba(30,36,34,' + (0.8 * al).toFixed(2) + ')';
      g.fillRect(sx - tw / 2 - 4 * R.dpr, top, tw + 8 * R.dpr, th);
      g.fillStyle = col; g.fillText(txt, sx, top + th - 2 * R.dpr);
    };
    const good = t.good || (t.t === 'reach' && d.key && d.key.indexOf('long_') === 0);
    if (t.t === 'reach') {
      if (t.from !== undefined) mark(t.from, good ? '家' : 'ここから', true);
      if (t.to !== undefined) mark(t.to, good ? 'いまの売り場' : 'ここまで');
    } else if (t.t === 'near') {
      const ax = t.at % W, ay = (t.at / W) | 0;
      const [x0, y0] = S2((ax - t.r) * CS, (ay - 6) * CS), [x1, y1] = S2((ax + t.r + 1) * CS, (ay + 7) * CS);
      g.save();
      g.setLineDash([6 * R.dpr, 5 * R.dpr]); g.strokeStyle = col; g.lineWidth = Math.max(2, R.zd * 0.8);
      g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      g.restore();
      g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = col;
      g.fillText('このあたりに', x0 + 6 * R.dpr, y0 + 4 * R.dpr);
    }
  }

  // ---------------- 1フレーム ----------------
  // 空から住民までの「場面」を g に描く。sw, sh は描く先の大きさ
  function scene(g, S, sky, v, opts, sw, sh, dt) {
    const rs = R.rs; XZ = rs; R.lod = rs < 1.5; const smooth = rs < 1;
    g.imageSmoothingEnabled = smooth;
    Bd.draw(g, { x: R.cam.x, y: R.cam.y, w: sw / rs, h: sh / rs, z: rs }, sky.h, R.t, { all: R.snap || R.flushed || R.firstFrame }); if (!R.snap) R.flushed = 0;
    g.imageSmoothingEnabled = smooth;
    const dark = needDark(v, sky), wash = !dark ? 0 : 1; let f = g;
    if (dark || (sky.h > 5.2 && sky.h < 8.2) || (sky.h > 15.8 && sky.h < 19.4)) {   // 前景だけに暗さと夕日をかけるため、別の板に描く
      f = R.fgg; if (R.fg.width !== sw || R.fg.height !== sh) { R.fg.width = sw; R.fg.height = sh; }
      f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, sw, sh); f.imageSmoothingEnabled = smooth;
    }
    drawTerrain(f, S, v);
    drawTrails(f, S, v);
    drawProps(f, S, v, sky);
    drawStructs(f, S, v, opts.ghostId);
    drawBuildingsBack(f, S, v, opts, sky);
    drawAgents(f, S, v, opts);
    drawStructs(f, S, v, opts.ghostId, 'front');
    drawBuildingsFront(f, S, v, opts);
    drawMarketLights(f, S, v);
    drawWater(f, S, v, sky);
    drawParts(f, S, v, 'back');
    if (f !== g) {
      if (!dark) drawWash(f, sky, sw, sh);
      const lights = dark ? lightSources(S, sky, v) : null;
      if (dark) drawDarkness(f, S, sky, v, lights, sw, sh);
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(R.fg, 0, 0, sw, sh, 0, 0, sw, sh);
      if (dark) drawLightGlow(g, S, sky, v, lights);
    }
    drawParts(g, S, v, 'glow');
    XZ = 0;
  }
  function frame(S, dt, opts) {
    opts = opts || {};
    R.dt = Math.min(0.1, dt); R.t += R.dt; R.windT += R.dt;
    R.wind = 0.55 + 0.3 * Math.sin(R.windT * 0.13) + 0.15 * Math.sin(R.windT * 0.41);
    const g = R.g; g.imageSmoothingEnabled = false;
    if (!R.joys) R.joys = {};
    syncWorld(S.w);
    if (R.firstFrame === undefined) R.firstFrame = true;
    const sky = skyAt(FM.Sim.hourOf(S)); R.sky = sky;
    const v = view(), simDt = R.dt * Math.min(3, Math.max(0, S.speed || 0));
    R.lod = R.zd < 1.5;
    // 地形を描きためる。見えている所が足りないときだけ、時間を多めに使う
    const miss = visibleMissing(v); R.fn = (R.fn || 0) + 1; if (miss || dirty.length || R.fn % 3 === 0) pump(S.w, R.firstFrame && miss ? 500 : miss ? 9 : dirty.length ? 8 : 1, false);
    removedCheck(S);
    emitAmbient(S, v, sky, simDt > 0 ? simDt : 0);
    updateParts(simDt, R.dt);
    const odd = R.zd > 1 && Math.round(R.zd) % 2 === 1 && !R.light; R.rs = odd ? R.zd + 1 : R.zd;
    if (odd) {
      const k = R.rs / R.zd, sw = Math.ceil(R.vw * k), sh = Math.ceil(R.vh * k); if (R.sc.width !== sw || R.sc.height !== sh) { R.sc.width = sw; R.sc.height = sh; }
      scene(R.scg, S, sky, v, opts, sw, sh, dt); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(R.sc, 0, 0, sw, sh, 0, 0, R.vw, R.vh); g.imageSmoothingEnabled = false;
    } else scene(g, S, sky, v, opts, R.vw, R.vh, dt);
    R.rs = R.zd;
    if (R.clean) { R.wishHits = []; R.wishTop = {}; R.gfx = []; R.firstFrame = false; if (opts.trailView) drawTrailView(g, S, v); if (opts.gaze) drawGaze(g, S, opts.gaze); if (opts.glowTrails) drawGlowTrails(g, S, v, opts.glowTrails); drawBubbles(g, S, v, opts); return; }
    if (opts.trailView) drawTrailView(g, S, v);
    if (opts.glowTrails) drawGlowTrails(g, S, v, opts.glowTrails);
    drawMarkers(g, S, v, opts);
    if (opts.guide) drawGuide(g, S, opts.guide);
    drawSelection(g, S, v, opts);
    if (opts.grid) drawGrid(g, opts.grid, 4);
    drawGhost(g, S, v, opts.ghost);
    drawBubbles(g, S, v, opts);
    drawWishes(g, S, opts);
    if (opts.gaze) drawGaze(g, S, opts.gaze);
    drawLabels(g, S, opts);
    if (opts.lanHub) drawLanHub(g, opts.lanHub);
    R.firstFrame = false;
  }
  // 夜市の灯の〈道〉を確かめている場所（灯のくわしい表示を開いている間だけ出す）
  function drawLanHub(g, h) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const ui = R.ui || 1, z = R.zd;
    const sx = ((h.cell % W) * CS + 8 - R.cam.x) * z, sy = (((h.cell / W) | 0) * CS + 8 - R.cam.y) * z;
    if (sx < -120 || sy < -80 || sx > R.vw + 120 || sy > R.vh + 80) return;
    const col = 'rgba(255,226,140,' + (0.75 + 0.25 * Math.sin(R.t * 3)).toFixed(2) + ')';
    g.strokeStyle = col; g.lineWidth = Math.max(2, z);
    g.beginPath(); g.arc(sx, sy, 11 * R.dpr * ui, 0, Math.PI * 2); g.stroke();
    const fs = Math.round(13 * R.dpr * ui);
    g.font = 'bold ' + fs + 'px "Yu Gothic UI","Meiryo","Hiragino Sans",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'bottom';
    const tw = g.measureText(h.label).width, th = fs + 6 * R.dpr, top = sy + 14 * R.dpr * ui;
    const m = tw / 2 + 7 * R.dpr, cx = U.clamp(sx, m, Math.max(m, R.vw - m));
    g.fillStyle = 'rgba(30,24,18,0.85)';
    g.fillRect(cx - tw / 2 - 5 * R.dpr, top, tw + 10 * R.dpr, th);
    g.fillStyle = '#ffe08a';
    g.fillText(h.label, cx, top + th - 3 * R.dpr);
  }
  // 思い出帳の絵：その場所を小さく描いて残す
  function snapshot(S, cell, w, h) {
    w = w || 320; h = h || 200; const z = 2;
    const sv = { x: R.cam.x, y: R.cam.y, zd: R.zd, vw: R.vw, vh: R.vh, fg: R.fg, fgg: R.fgg, lod: R.lod, rs: R.rs };
    if (!R.snapC) { R.snapC = mkC(w, h); R.snapF = mkC(w, h); }
    R.snapC.width = w; R.snapC.height = h; R.snapF.width = w; R.snapF.height = h;
    let url = null; R.snap = true;
    try {
      R.zd = z; R.rs = z; R.vw = w; R.vh = h; R.fg = R.snapF; R.fgg = R.snapF.getContext('2d');
      R.cam.x = (cell % W) * CS + 8 - w / z / 2; R.cam.y = ((cell / W) | 0) * CS - 6 - h / z / 2; clampCam();
      syncWorld(S.w); R.lod = false; pump(S.w, 400, true);
      scene(R.snapC.getContext('2d'), S, skyAt(FM.Sim.hourOf(S)), view(), {}, w, h, 0);
      // 思い出帳はセーブに入るので、重い絵は画質を下げて収める（1枚 16000 字を超えると保存されない決まり）
      for (const q of [0.66, 0.5, 0.36]) { url = R.snapC.toDataURL('image/jpeg', q); if (url.length < 10500) break; }
    } catch (e) { url = null; }
    XZ = 0; R.cam.x = sv.x; R.cam.y = sv.y; R.zd = sv.zd; R.vw = sv.vw; R.vh = sv.vh; R.fg = sv.fg; R.fgg = sv.fgg; R.lod = sv.lod; R.rs = sv.rs; R.snap = false;
    return url;
  }
  // エンディング：歩いた跡が金色に光る
  function drawGlowTrails(g, S, v, k) {
    worldXf(g);
    g.globalCompositeOperation = 'lighter';
    const tr = S.tr;
    for (let cy = v.cy0; cy <= v.cy1; cy++) for (let cx = v.cx0; cx <= v.cx1; cx++) {
      const i = cy * W + cx;
      const val = tr.walk[i] + tr.climb[i] * 2;
      if (val < 1) continue;
      const a = Math.min(0.85, Math.log(1 + val) / 4) * k * (0.7 + 0.3 * Math.sin(R.t * 2 + cx * 0.3));
      g.fillStyle = 'rgba(255,214,110,' + a.toFixed(2) + ')';
      if (tr.climb[i] > tr.walk[i]) g.fillRect(cx * CS + 6, cy * CS, 4, CS);
      else g.fillRect(cx * CS, (cy + 1) * CS - 3, CS, 3);
    }
    g.globalCompositeOperation = 'source-over';
  }

  // ---------------- 当たり判定 ----------------
  function pickAgent(S, wx, wy) {
    let best = null, bd = 1e9;
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      const dx = wx - a.x, dy = wy - (a.y - 8);
      if (Math.abs(dx) > 9 || dy < -19 || dy > 9) continue;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  function pickStruct(S, wx, wy) {
    const cx = Math.floor(wx / CS), cy = Math.floor(wy / CS);
    if (!Wd.inb(cx, cy)) return null;
    const i = cy * W + cx;
    let id = S.w.bOcc[i];
    if (id < 0) id = S.w.sOcc[i];
    if (id < 0) {
      // ふちの近く（橋の下、階段のすぐそば）
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        if (!Wd.inb(cx + dx, cy + dy)) continue;
        const j = (cy + dy) * W + cx + dx;
        if (S.w.sOcc[j] >= 0) { id = S.w.sOcc[j]; break; }
      }
    }
    if (id < 0) {
      for (const s of S.w.structs.values()) if (s.kind === 'dig' && s.cells.some(([x, y]) => x === cx && y === cy)) return s;
      return null;
    }
    return S.w.structs.get(id) || null;
  }
  function pickMarker(S, wx, wy) {
    for (const m of S.markers) {
      const x = (m.cell % W) * CS + 8, y = ((m.cell / W) | 0) * CS - 10;
      if (Math.abs(wx - x) < 10 && Math.abs(wy - y) < 12) return m;
    }
    return null;
  }

  // ---------------- 小さな地図 ----------------
  let miniBase = null, miniVer = -1;
  function drawMinimap(c, S, opts) {
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    if (miniVer !== S.w.ver || !miniBase) {
      miniVer = S.w.ver;
      miniBase = document.createElement('canvas'); miniBase.width = W; miniBase.height = H;
      const mg = miniBase.getContext('2d');
      const img = mg.createImageData(W, H);
      for (let i = 0; i < N; i++) {
        const t = S.w.ter[i];
        let col;
        const y = (i / W) | 0, x = i % W, up = y > 0 ? S.w.ter[i - W] : T.AIR, n = hh(x, y) * 16 - 8;
        if (t === T.WATER) col = y === SEA ? [150, 226, 226] : [34 + (SEA + 20 - y), 110 - (y - SEA) * 2, 176 - (y - SEA) * 3];
        else if (S.w.bOcc[i] >= 0) { const b = S.w.structs.get(S.w.bOcc[i]), roof = b && y <= b.y; col = roof ? [216, 90, 76] : [250, 214, 140]; }
        else if (S.w.sOcc[i] >= 0) col = [232, 184, 112];
        else if (t === T.AIR) col = S.w.bg[i] ? [58, 40, 70] : (R.fields && R.fields.far[i] ? [92, 100, 160] : [126 + y * 0.9, 190 + y * 0.35, 236]);
        else if (t === T.SAND) col = [240, 214, 150];
        else if (t === T.SOIL) col = up === T.AIR ? [120, 200, 84] : [120, 78, 66];
        else if (t === T.BASALT) col = [64, 66, 100];
        else { col = y < 50 ? [206, 150, 104] : y < 74 ? [184, 108, 82] : [150, 122, 124]; if (up === T.AIR) col = [240, 206, 156]; else col = [col[0] + n, col[1] + n, col[2] + n]; }
        img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = 255;
      }
      mg.putImageData(img, 0, 0);
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(miniBase, 0, 0, w, h);
    const sx = w / W, sy = h / H;
    for (const a of S.agents) {
      if (a.hidden || a.cell < 0) continue;
      g.fillStyle = D.COMS[a.com].color;
      g.fillRect(Math.floor(a.x / CS * sx) - 1, Math.floor(a.y / CS * sy) - 2, 2, 2);
    }
    for (const m of S.markers) if (!m.done) { g.fillStyle = '#ffe080'; g.fillRect(Math.floor((m.cell % W) * sx) - 1, Math.floor(((m.cell / W) | 0) * sy) - 1, 3, 3); }
    const v = view();
    g.strokeStyle = '#fff'; g.lineWidth = 1;
    g.strokeRect(Math.floor(v.x0 / CS * sx) + 0.5, Math.floor(v.y0 / CS * sy) + 0.5, Math.floor((v.x1 - v.x0) / CS * sx), Math.floor((v.y1 - v.y0) / CS * sy));
  }

  FM.Render = {
    R, init, resize, frame, snapshot, screenToWorld, worldToScreen, centerOn, setZoom, zoomLevels, clampCam, view,
    pickAgent, pickStruct, pickMarker, drawMinimap, resetWorld, warmChunks, skyAt, chalkBuilding, pickWish, sketchCheck, flush, pump, chunks: Ck, poseName: (S, a) => poseOf(S, a)[0],
  };
})(window);
