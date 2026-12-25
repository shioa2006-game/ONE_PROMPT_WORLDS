// ふみあと崖町 ― 画面まわりの飾り（木の枠・羊皮紙・黒板・ボタン・小さな絵・題字）
// どれも起動時に一度だけドットで描き、CSS の変数（--fr-*：枠、--ic-*：絵）として渡す。位置や大きさは style.css が決める。
(function (G) {
  'use strict';
  const FM = G.FM;
  const X = FM.Px, A = FM.Art, { C, Buf, mixC, h2, vn, PAL, U01 } = X;
  const PLUM = PAL.plum, W = PAL.wood, GD = PAL.gold;
  const root = () => document.documentElement.style;

  // 2倍に広げて data URL にする（枠は画面の画素の2倍の粒で見える）
  function up(c, k) {
    const o = document.createElement('canvas'); o.width = c.width * k; o.height = c.height * k;
    const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o;
  }
  const url = (c, k) => 'url(' + up(c, k || 1).toDataURL() + ')';
  const setV = (n, c, k) => root().setProperty(n, url(c, k));

  // ---------------- 枠（まんなかは繰り返しの柄） ----------------
  // n: 大きさ、fill(x,y): 中の柄、R: 枠の木の色、band: 枠の太さ、stud: 角の金具
  function frame(n, o) {
    const b = new Buf(n, n), R = o.R || W, bd = o.band === undefined ? 2 : o.band, r = o.round === undefined ? 2 : o.round;
    const inside = (x, y, m) => { const a = Math.min(x, n - 1 - x) - m, c = Math.min(y, n - 1 - y) - m; return a >= 0 && c >= 0 && a + c >= Math.max(0, r - m * 0.5); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!inside(x, y, 0)) continue;
      let c;
      if (!inside(x, y, 1)) c = PLUM;
      else if (!inside(x, y, 1 + bd)) {
        const t = Math.min(y - 1, x - 1), u = Math.min(n - 2 - y, n - 2 - x); let v = t < u ? (t === 0 ? 5 : 4) : (u === 0 ? 2 : 3);
        if (h2(x >> 2, y >> 1, 31) < 0.14) v -= 1; c = R[Math.max(1, v)];
      } else if (o.line !== null && !inside(x, y, 2 + bd)) c = o.line || PLUM;
      else c = o.fill(x, y, n);
      b.set(x, y, c);
    }
    if (o.stud) for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const px = (k) => sx ? n - 1 - k : k, py = (k) => sy ? n - 1 - k : k;
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { if (i + j < 2 || i + j > 7) continue; b.set(px(i), py(j), i + j === 2 || i === 0 || j === 0 || i + j === 7 ? PLUM : GD[i + j < 4 ? (sy ? 3 : 5) : (sy ? 2 : 4)]); }
      b.set(px(3), py(3), PLUM); b.set(px(3), py(2), GD[5]);
    }
    if (o.deco) o.deco(b, n);
    return b.canvas();
  }
  const NIGHT = [C('#2b1f38'), C('#33253f'), C('#3b2c47')];
  const plank = (x, y) => { const k = y % 12; return k === 0 ? C('#241a30') : k === 1 ? NIGHT[2] : h2((x + (y / 12 | 0) * 7) >> 3, y, 5) < 0.12 ? NIGHT[0] : NIGHT[1]; };
  const PAPER = [C('#ead6aa'), C('#f3e2ba'), C('#f8eac6'), C('#faeecd')];
  const paper = (x, y, n) => { const e = Math.min(x, y, n - 1 - x, n - 1 - y); if (e < 6 && h2(x, y, 8) < (6 - e) * 0.16) return PAPER[0]; const v = vn(x / 7, y / 5, 3); return v > 0.74 ? PAPER[3] : v < 0.12 ? PAPER[1] : PAPER[2]; };
  const slate = (x, y) => { const v = vn(x / 9, y / 6, 12); return v > 0.68 ? C('#3a5458') : v < 0.26 ? C('#263c44') : C('#2f474d'); };

  function makeFrames() {
    setV('--fr-wood', frame(48, { fill: plank, stud: 1 }), 2);
    setV('--fr-plain', frame(48, { fill: plank, band: 1 }), 2);
    setV('--fr-paper', frame(48, {
      fill: paper, stud: 1, band: 3, line: C('#b98a56'),
    }), 2);
    setV('--fr-note', frame(48, { fill: paper, band: 1, R: PAL.honey, line: C('#d8b070') }), 2);
    setV('--fr-slate', frame(48, { fill: slate, band: 3, line: C('#1c2c34') }), 2);
    setV('--fr-map', frame(32, { fill: () => C('#1c1626'), stud: 1, band: 3 }), 2);
    // ボタン：上が明るく、下に厚みのある木札
    const btn = (R, face, o) => {
      const n = 16, b = new Buf(n, n); o = o || {};
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = Math.min(x, n - 1 - x), c = Math.min(y, n - 1 - y); if (a + c < 1) continue;
        const edge = a === 0 || c === 0 || a + c < 2; let q;
        if (edge) q = PLUM; else if (y === 1 + (o.dn || 0)) q = R[5]; else if (y >= n - 3 + (o.dn || 0)) q = R[y === n - 2 ? 1 : 2]; else if (x === 1) q = R[4]; else if (x === n - 2) q = R[2]; else q = face;
        b.set(x, y, q);
      }
      return b.canvas();
    };
    setV('--bt', btn(PAL.copper, C('#a4603f')), 2); setV('--bt-h', btn(PAL.copper, C('#bd7448')), 2); setV('--bt-on', btn(GD, C('#f4c152')), 2); setV('--bt-dn', btn(PAL.copper, C('#8c4f38'), { dn: 1 }), 2);
    // 道具の札：羊皮紙に木の枠
    const card = (R, f) => frame(20, { fill: f, band: 1, round: 2, R, line: null });
    setV('--cd', card(W, (x, y) => h2(x, y, 4) < 0.1 ? PAPER[1] : y > 13 ? PAPER[1] : PAPER[2]), 2);
    setV('--cd-h', card(PAL.honey, () => PAPER[3]), 2);
    setV('--cd-on', card(GD, (x, y) => y > 13 ? C('#f8d070') : C('#ffe49a')), 2);
    setV('--cd-lock', card(PAL.stone, () => C('#a898a0')), 2);
  }

  // ---------------- 小さな絵 ----------------
  const pic = (w, h, fn) => { const b = new Buf(w, h); fn(b); return b.outline(PLUM).canvas(); };
  function lampPic(com, lit) {   // 一族ごとの形の提灯
    return pic(22, 28, (b) => {
      const R = com === 'fish' ? PAL.blue : com === 'fire' ? PAL.copper : com === 'vine' ? PAL.green : PAL.honey, L = lit ? [GD[3], GD[4], GD[5], C('#fff8d8')] : [C('#3c3048'), C('#4a3c56'), C('#5a4a64'), C('#6c5c74')];
      b.rect(10, 1, 2, 4, PAL.rope[3]); b.rect(6, 5, 10, 2, lit ? R[3] : R[1]); b.rect(6, 5, 10, 1, lit ? R[5] : R[2]);
      if (com === 'fish') { b.ball(11, 14, 8, 7, L.concat([L[3], L[3]]), { d: 0 }); for (const x of [6, 11, 16]) b.line(x, 8, x, 20, lit ? R[3] : R[1]); b.rect(3, 13, 16, 1, lit ? R[3] : R[1]); }
      else if (com === 'fire') { b.poly([[5, 7], [17, 7], [19, 20], [3, 20]], L[1]); b.poly([[7, 8], [12, 8], [12, 19], [6, 19]], L[2]); b.rect(3, 13, 16, 1, lit ? R[3] : R[1]); b.rect(10, 7, 1, 13, lit ? R[3] : R[1]); }
      else if (com === 'vine') { b.ball(11, 14, 6, 7, L.concat([L[3], L[3]]), { d: 0 }); for (let k = 0; k < 4; k++) { b.line(4 + k * 4, 8, 8 + k * 3, 20, lit ? R[3] : R[1]); b.line(18 - k * 4, 8, 14 - k * 3, 20, lit ? R[4] : R[1]); } }
      else { b.poly([[11, 6], [18, 10], [18, 17], [11, 21], [4, 17], [4, 10]], L[1]); b.poly([[11, 8], [15, 11], [15, 16], [11, 19], [7, 16], [7, 11]], L[2]); }
      if (lit) { b.ball(11, 14, 3, 3, [GD[5], C('#fff8d8'), C('#ffffff'), C('#ffffff'), C('#ffffff'), C('#ffffff')], { d: 0 }); }
      b.rect(6, 21, 10, 2, lit ? R[3] : R[1]); b.rect(10, 23, 2, 3, lit ? PAL.red[4] : R[1]);
    });
  }
  function makeIcons() {
    const M = {
      foot: (b) => { const f = (x, y, c) => { b.ell(x, y, 2.6, 3.6, c); b.ell(x, y + 5, 1.8, 1.8, c); for (let k = 0; k < 3; k++) b.set(x - 2 + k * 2, y - 5, c); }; f(5, 7, PAL.cream[4]); f(12, 10, GD[4]); },
      book: (b) => { b.rect(2, 3, 14, 12, PAL.red[3]); b.rect(2, 3, 14, 1, PAL.red[5]); b.rect(4, 4, 11, 9, PAL.cream[4]); b.rect(4, 13, 11, 1, PAL.cream[2]); b.rect(9, 4, 1, 9, PAL.cream[2]); b.rect(11, 6, 3, 1, PAL.wood[3]); b.rect(11, 8, 3, 1, PAL.wood[3]); b.rect(5, 6, 3, 4, PAL.blue[4]); b.rect(12, 2, 2, 7, GD[4]); },
      folk: (b) => { b.ell(6, 6, 3, 3, PAL.skin[0][3]); b.poly([[2, 16], [3, 10], [9, 10], [10, 16]], PAL.blue[4]); b.rect(3, 2, 7, 2, PAL.red[4]); b.ell(13, 8, 2.6, 2.6, PAL.skin[0][3]); b.poly([[10, 16], [11, 11], [15, 11], [16, 16]], PAL.green[4]); b.rect(10, 5, 6, 2, GD[4]); },
      eye: (b) => { b.poly([[1, 9], [6, 4], [12, 4], [17, 9], [12, 14], [6, 14]], PAL.cream[4]); b.ell(9, 9, 4, 4, PAL.teal[3]); b.ell(9, 9, 2, 2, PLUM); b.set(8, 7, PAL.cream[4]); b.set(7, 8, PAL.cream[4]); },
      gear: (b) => { for (let k = 0; k < 8; k++) { const a = k * 0.7854; b.rect(9 + Math.cos(a) * 6 - 1.5, 9 + Math.sin(a) * 6 - 1.5, 4, 4, PAL.iron[4]); } b.ell(9, 9, 5.5, 5.5, PAL.iron[4]); b.ell(8, 8, 3.6, 3.6, PAL.iron[5]); b.ell(9, 9, 2, 2, PLUM); },
      hand: (b) => { b.rect(2, 8, 11, 5, PAL.skin[0][3]); b.rect(9, 3, 3, 6, PAL.skin[0][3]); b.rect(2, 12, 11, 1, PAL.skin[0][1]); b.rect(1, 8, 2, 6, PAL.blue[4]); b.poly([[12, 6], [17, 10], [12, 14]], GD[4]); },
      axe: (b) => { b.line(4, 16, 12, 4, PAL.wood[4], 2); b.poly([[8, 2], [16, 4], [15, 9], [10, 7]], PAL.iron[4]); b.line(16, 4, 15, 9, PAL.iron[5]); },
      undo: (b) => { for (let k = 0; k <= 26; k++) { const a = -2.3 + k / 26 * 3.9; b.rect(Math.round(10 + Math.cos(a) * 5) - 1, Math.round(10 + Math.sin(a) * 5) - 1, 3, 3, GD[4]); } b.poly([[1, 6], [9, 1], [9, 11]], GD[5]); },
    };
    for (const k in M) setV('--ic-' + k, pic(19, 19, M[k]), 1);
    for (const k of ['sun', 'moon', 'dawn', 'coinbox', 'person', 'box', 'heart', 'chalk', 'rope', 'honey']) setV('--ic-' + k, A.icon(k), 1);
    for (const c of ['fish', 'fire', 'vine', 'bee']) { setV('--lm-' + c, lampPic(c, 0), 1); setV('--lm-' + c + '-lit', lampPic(c, 1), 1); }
    // 窓の角に添える小枝と花
    const sp = pic(44, 30, (b) => { b.sag(2, 4, 40, 10, 8, PAL.wood[3], 2); for (let k = 0; k < 9; k++) { const x = 4 + k * 4, y = 6 + Math.sin(k / 8 * 3.14) * 8, s = k & 1 ? 1 : -1; b.poly([[x, y], [x + 4, y + s * 5 - 1], [x + 8, y + s * 6], [x + 5, y + s * 2]], PAL.leafD[s > 0 ? 3 : 4]); b.line(x, y, x + 7, y + s * 5, PAL.leafD[5]); } FM.People.flower(b, 10, 8, 2, PAL.pink); FM.People.flower(b, 26, 15, 2, PAL.cream); FM.People.flower(b, 36, 9, 1, PAL.honey); });
    setV('--sprig', sp, 2);
    const rope = new Buf(6, 14); for (let y = 0; y < 14; y++) { rope.set(1, y, PLUM); rope.set(4, y, PLUM); rope.set(2, y, PAL.rope[(y >> 1) & 1 ? 4 : 2]); rope.set(3, y, PAL.rope[(y >> 1) & 1 ? 3 : 4]); } setV('--rope', rope.canvas(), 2);
  }

  // ---------------- 題字 ----------------
  // 手元にある太いゴシックを小さく描いて、ドットに落としてから、縁・日なた・かげをつける
  function logo(cv) {
    const T = 'ふみあと崖町', S = 46, PAD = 26, w = S * T.length + PAD * 2, h = S + 58, y0 = 34;
    const t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d', { willReadFrequently: true });
    g.font = '900 ' + S + 'px "Yu Gothic UI","Yu Gothic","Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans CJK JP",Meiryo,sans-serif'; g.textBaseline = 'top'; g.textAlign = 'center'; g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = 2.4; g.lineJoin = 'round';
    const lift = [2, -2, 1, -3, 2, -1]; [...T].forEach((c, k) => { const x = PAD + S * (k + 0.5), y = y0 + lift[k]; g.strokeText(c, x, y); g.fillText(c, x, y); });
    const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 118;
    const b = new Buf(w, h), near = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && on(x + i, y + j)) return true; return false; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (on(x, y)) {
        const v = U01((y - y0 + 2) / (S + 2)); let c = v < 0.3 ? C('#fff8dc') : v < 0.52 ? C('#ffe89c') : v < 0.74 ? C('#ffcb62') : C('#f49a48');
        const e = (v * 10) % 1; if (((x + y) & 1) && e > 0.72 && v > 0.22 && v < 0.8) c = mixC(c, '#f8b050', 0.3);
        if (!on(x, y - 1)) c = C('#ffffff'); else if (!on(x, y + 1) || !on(x + 1, y)) c = C('#cf6a3c'); b.set(x, y, c);
      } else if (near(x, y, 2)) b.set(x, y, PLUM); else if (near(x, y - 2, 3)) b.set(x, y, C('#7a3a3c')); else if (near(x, y - 1, 4)) b.set(x, y, PLUM);
    }
    cv.width = w; cv.height = h; const o = cv.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(b.canvas(), 0, 0);
    // 題字の上でくつろぐ、町のだれかたち
    const top = (cx) => { for (let y = 4; y < h; y++) for (let i = -3; i <= 3; i++) if (on(cx + i, y)) return y; return y0; };
    const D = FM.D, P = FM.People, seat = (id, an, f, cx, dy) => { const a = D.ROSTER ? D.ROSTER.find(p => p.id === id) : null; if (!a) return; o.drawImage(P.sprite(a, an, f, ''), Math.round(cx - P.OX), Math.round(top(cx) - P.FY + dy)); };
    seat('piko', 'sit', 0, PAD + S * 1.42, 5); seat('hanika', 'sit', 0, PAD + S * 5.62, 5);
    o.drawImage(A.gull(0), PAD + S * 4.1, 0);
    return cv;
  }

  function init() {
    makeFrames(); makeIcons();
    const L = document.getElementById('logoC'); if (L) { try { logo(L); document.getElementById('title').classList.add('drawn'); } catch (e) { console.warn('題字を描けませんでした', e); } }
  }
  FM.Skin = { init, logo, lampPic };
})(window);
