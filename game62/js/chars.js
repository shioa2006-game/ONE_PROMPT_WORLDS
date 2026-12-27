/* 人物の絵。足もとが (0,0)、上がマイナス。
 * e … { t 時刻, mood 表情, talk 話している, look 視線(-1..1), cast 杖をあげる(0..1), walk, dir 向き, staff 杖の見た目, robe, sleep, stiff } */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, C = HV.chars = {}, INK = P.INK, sin = Math.sin, TAU = P.TAU, p = P.p;

  // ---- 表情 ----
  const M = {
    normal: ['open', 0, 0, 'smile'], smile: ['open', 0, -2, 'open1'], happy: ['arc', 0, -4, 'open2'], laugh: ['arc', .1, -5, 'big'], wow: ['wide', -.05, -9, 'o'], sad: ['soft', -.38, -3, 'frown'], worry: ['open', -.34, -4, 'wavy'],
    angry: ['sharp', .42, 4, 'shout'], pout: ['half', .22, 1, 'pout'], smug: ['half', .16, -4, 'smirk'], sleepy: ['sleep', -.1, 0, 'tiny'], shy: ['aside', -.25, -3, 'wavy'], think: ['up', .12, -3, 'flat'], pain: ['pain', .36, 2, 'grit'], brave: ['open', .34, 2, 'smirk'], cry: ['soft', -.42, -4, 'wavy'], calm: ['relax', 0, -2, 'smile'], blank: ['open', 0, 0, 'flat'],
  };
  const blink = (t, seed) => { const k = (t * .23 + seed * .377) % 1; return k < .03 || (k > .05 && k < .075 && seed % 3 < 1); };
  function eye(c, x, y, side, e, o, type) {
    c.save(); c.translate(x, y); c.scale(side * (o.eyeS || 1), o.eyeS || 1);
    const ink = o.lash || INK;
    if (type !== 'arc' && type !== 'pain' && type !== 'sleep' && type !== 'relax' && type !== 'wide' && blink(e.t || 0, o.seed || 1)) type = 'shut';
    if (type === 'arc') { p(c, 'M-12 4C-8-9 8-10 13 3', null, ink, 4.2); c.restore(); return; }
    if (type === 'sleep' || type === 'shut') { p(c, 'M-12 1C-7 9 7 9 13 0L16-1', null, ink, 3.6); c.restore(); return; }
    if (type === 'relax') { p(c, 'M-11 2C-6 7 7 7 12 1', null, ink, 3.2); c.restore(); return; }
    if (type === 'pain') { p(c, 'M-9-8L8 1L-9 9', null, ink, 4); c.restore(); return; }
    const wide = type === 'wide', half = type === 'half', w = wide ? 1.06 : 1, h = wide ? 1.14 : half ? .8 : 1;
    c.scale(w, h);
    p(c, 'M-12.500 0C-12.500-18 12-18 13-1C12.500 15-11.500 16-12.500 0Z', '#fffdf8');
    c.save(); c.clip(P.path('M-12.500 0C-12.500-18 12-18 13-1C12.500 15-11.500 16-12.500 0Z'));
    const lk = type === 'aside' ? -4 : (e.look || 0) * 3 * side, uy = type === 'up' ? -4 : type === 'soft' ? 1 : 0, ir = wide ? .78 : 1, col = o.eye || ['#2c3a28', '#5b8f4a', '#c5e37a'];
    P.e(c, lk + .5, uy, 9.600 * ir, 12.800 * ir, P.lg(c, 0, uy - 12, 0, uy + 12, col[0], col[1], col[2]), P.a(col[0], .9), 1.500);
    P.e(c, lk + .5, uy - .5, 4.600 * ir, 6.600 * ir, '#1e1426');
    c.fillStyle = 'rgba(40,16,50,.28)'; c.fillRect(-14, -18, 28, 9);
    P.e(c, lk + .5, uy + 8, 5.600, 2.600, P.a(col[2], .75));
    c.restore();
    P.e(c, lk - 3 * side, uy - 5.500, 3.900, 4.300, '#fff'); P.e(c, lk + 3.800 * side, uy + 4, 1.900, 2.100, '#fff');
    if (type === 'soft' || o.glint) P.e(c, lk + 2 * side, uy - 2, 1.200, 1.200, '#fff');
    if (type === 'sharp') p(c, 'M-15-9C-6-15 8-13 16-2L15 1C6-9-6-10-14-4Z', ink);
    else if (half) { p(c, 'M-15-6L16-7L14-2C6-7-6-7-13-2Z', ink); c.fillStyle = o.skin1 || '#ffe3cc'; c.fillRect(-13, -18, 27, 11); p(c, 'M-14-6L16-7', null, ink, 3.600); }
    else p(c, o.girl ? 'M-14.500-2C-12-20 10-21 14-8L20-13L17-6L20-7L15.500 1C11-13-8-13-14.500-2Z' : 'M-14.500-2C-12-19 11-20 14.500-5L17.500-8L15 0C10-13-8-13-14.500-2Z', ink);
    p(c, 'M4 13.500C8 12.500 11 10 12.500 6', null, ink, 1.700); if (!half) p(c, 'M-9-18C-3-21 5-21 10-18', null, P.a(o.crease || '#a0524a', .55), 1.500);
    if (type === 'soft') p(c, 'M-10 12C-6 16 4 16 9 13', '#9fdcff', null);
    c.restore();
  }
  function mouth(c, x, y, e, o, type) {
    const tk = e.talk ? Math.abs(sin((e.t || 0) * 13)) : 0; c.save(); c.translate(x, y); const s = o.mouthS || 1; c.scale(s, s); const line = '#7c3140';
    if (tk > .25 && !['grit', 'big'].includes(type)) type = tk > .7 ? 'open2' : 'open1';
    const cave = (d, tongue) => { p(c, d, '#8e2f43', line, 2.400); c.save(); c.clip(P.path(d)); P.e(c, 0, tongue, 7.500, 5, '#f58a86'); c.fillStyle = '#fffaf2'; c.fillRect(-16, -8, 32, 6.500); c.restore(); };
    switch (type) {
      case 'smile': p(c, 'M-8-1Q0 6 8-1', null, line, 2.700); break; case 'open1': cave('M-8-2Q0 0 8-2Q7 8 0 8Q-7 8-8-2Z', 7); break; case 'open2': cave('M-11-3Q0 0 11-3Q11 12 0 12Q-11 12-11-3Z', 10); break; case 'big': cave('M-14-5Q0-1 14-5Q14 16 0 16Q-14 16-14-5Z', 14); break;
      case 'o': P.e(c, 0, 4, 5.500, 7.500, '#8e2f43', line, 2.400); P.e(c, 0, 8, 3.500, 3, '#f58a86'); break; case 'frown': p(c, 'M-7 5Q0-3 7 5', null, line, 2.700); break; case 'wavy': p(c, 'M-9 2Q-5-3-1 2T8 1', null, line, 2.600); break;
      case 'shout': cave('M-10-1Q0-6 10-1Q12 11 0 11Q-12 11-10-1Z', 10); break; case 'pout': p(c, 'M-6 4Q0-2 6 4', null, line, 2.700); break; case 'smirk': p(c, 'M-8 1Q2 6 9-3', null, line, 2.800); break; case 'flat': p(c, 'M-6 1L6 1', null, line, 2.600); break; case 'tiny': P.e(c, 0, 2, 2.800, 3.400, '#8e2f43', line, 2); break;
      case 'grit': p(c, 'M-10-2Q0-5 10-2L9 6Q0 8-9 6Z', '#fffaf2', line, 2.400); p(c, 'M-9 2H9M-3-3V6M3-3V6', null, line, 1.400); break;
    }
    c.restore();
  }
  function face(c, e, o) {
    const m = M[e.sleep ? 'sleepy' : e.mood || 'normal'] || M.normal, gx = o.gap || 21, fx = (e.look || 0) * 3, ey = o.eyeY || 4;
    const bl = e.mood === 'shy' ? .75 : e.hot ? .8 : o.blush === undefined ? .42 : o.blush, bc = e.chill ? '#8fb8ff' : o.blushC || '#ff6f61';
    [-1, 1].forEach(s => { P.e(c, fx + s * (gx + 11), ey + 17, 11, 6.500, P.a(bc, bl * .8)); P.e(c, fx + s * (gx + 11), ey + 17, 7, 4, P.a(bc, bl * .5)); if (o.girl) p(c, `M${fx + s * (gx + 11) - 5} ${ey + 19}l3-4M${fx + s * (gx + 11)} ${ey + 19}l3-4`, null, P.a('#c8483f', .5), 1.300); });
    eye(c, fx - gx, ey, -1, e, o, m[0] === 'aside' ? 'aside' : m[0]); eye(c, fx + gx, ey, 1, e, o, m[0]);
    [-1, 1].forEach(s => { const a = m[1] * s, r = m[2] + (e.mood === 'think' && s > 0 ? -5 : 0); c.save(); c.translate(fx + s * (gx + 1), ey - 25 + r); c.rotate(a); p(c, o.browD || 'M-10 1C-5-4 5-4 11 0C5-1.500-4-1-10 1Z', o.brow || INK, o.brow || INK, o.browW || 2); c.restore(); });
    p(c, `M${fx - 1} ${ey + 13}q-2 3 1 4`, null, P.a('#b5564a', .7), 2);
    mouth(c, fx, ey + 25, e, o, m[3]);
    if (e.mood === 'cry' || e.mood === 'sad') [-1, 1].forEach(s => { const k = ((e.t || 0) * .5 + (s > 0 ? .5 : 0)) % 1; if (e.mood === 'cry') p(c, `M${fx + s * (gx + 9)} ${ey + 12 + k * 14}q-4 7 0 9q4-2 0-9Z`, P.a('#aee2ff', 1 - k * .6), P.a('#5a90b8', .7), 1.200); });
    if (e.mood === 'worry' || e.sweat) p(c, 'M40-34q-7 10 0 14q7-4 0-14Z', '#bfe8ff', '#5a90b8', 1.600);
  }
  const FACE = 'M-47-6C-49-38-27-51 0-51C27-51 49-38 47-6C46 14 32 32 13 40Q0 45-13 40C-32 32-46 14-47-6Z';
  function headBase(c, e, o) {
    [-1, 1].forEach(s => { P.at(c, s * 46, 5, [s, 1], 0, () => { p(c, o.ear || 'M-4-10C6-14 12-6 10 3C8 11 1 13-4 9Z', o.skin, 1, 2.800); p(c, 'M1-5C6-5 6 2 2 5', null, P.a('#a8483f', .6), 1.800); }); });
    p(c, FACE, P.lg(c, -20, -46, 18, 42, o.skin1 || '#fff0df', o.skin, P.mix(o.skin, '#d8704f', .34)), 1, 3.200);
    c.save(); c.clip(P.path(FACE)); P.e(c, 0, -44, 60, 26, P.a(o.hairS || '#6a2a2a', .2)); c.restore();
  }

  // ---- 杖 ----
  const STAFF = {
    plain: c => { p(c, 'M-2-52C-8-58-6-68 2-68C9-68 11-60 6-56', null, INK, 8); p(c, 'M-2-52C-8-58-6-68 2-68C9-68 11-60 6-56', null, '#a5774d', 4.500); return ['#fff2b8', 2, -61]; },
    oak: c => { p(c, 'M-3-50C-15-54-15-72-4-76C-7-68 0-66 2-62C6-68 12-70 14-78C22-66 15-52 4-50Z', '#8a5c38', 1, 3); P.e(c, 2, -63, 6.500, 6.500, '#7fd6a0', 1, 2.400); P.e(c, 0, -65, 2, 2, '#fff'); return ['#a6ffc4', 2, -63]; },
    fire: c => { p(c, 'M-8-52L-12-64L-4-62L0-78L6-62L14-66L10-52Z', '#d9a441', 1, 2.800); P.e(c, 1, -58, 6, 6, '#ff6b3d', 1, 2.200); P.e(c, -1, -60, 2, 2, '#fff'); return ['#ffb066', 1, -60]; },
    wind: c => { p(c, 'M0-50C-22-58-14-84 6-80C22-76 18-58 6-60C-2-61-1-70 5-70', null, INK, 8.500); p(c, 'M0-50C-22-58-14-84 6-80C22-76 18-58 6-60C-2-61-1-70 5-70', null, '#67c4bd', 4.600); P.e(c, 3, -68, 3, 3, '#effffb'); return ['#b5fff2', 2, -68]; },
    bolt: c => { p(c, 'M-2-50L-14-66L-10-82L-4-70L2-92L6-70L16-80L14-62L4-50Z', '#e9dcb4', 1, 3); p(c, 'M1-54L-4-66L3-68L1-80', null, '#ffd24a', 2.600); return ['#fff07a', 1, -68]; },
    shade: c => { P.e(c, 2, -66, 15, 15, null, INK, 8); P.e(c, 2, -66, 15, 15, null, '#9aa6d6', 4.400); P.e(c, 2, -66, 5, 5, '#2b2450', 1, 2); return ['#c7d0ff', 2, -66]; },
  };
  function staff(c, e, look, glow) { p(c, 'M-1 74C1 30-3-10 0-52', null, INK, 8.500); p(c, 'M-1 74C1 30-3-10 0-52', null, look === 'bolt' ? '#cdbb8a' : look === 'shade' ? '#5a5a86' : '#8f633f', 5); p(c, 'M-2 70C0 30-4-8-1-50', null, 'rgba(255,240,200,.4)', 1.500); const g = (STAFF[look] || STAFF.plain)(c); P.glow(c, g[1], g[2], 14 + (glow || 0) * 34 + sin(e.t * 3) * 2, g[0], .3 + (glow || 0) * .5); }

  // ---- からだ ----
  const WINE = ['#c4526a', '#96304e', '#651f3e'];
  function arm(c, x, y, rot, len, sl, cuff, skin, hold) { P.at(c, x, y, 1, rot, () => { p(c, `M-8-5C0-10 8-7 9 0L12 ${len - 10}Q0 ${len - 2}-12 ${len - 10}Z`, sl, 1, 2.800); if (cuff) p(c, `M-11 ${len - 15}Q0 ${len - 8} 11 ${len - 15}`, null, cuff, 4); if (hold) hold(c, len); P.e(c, 0, len - 2, 8, 7.500, skin, 1, 2.600); }); }
  function boots(c, e, o) { const w = e.walk ? sin(e.t * 11) * 7 : 0, b = o.boot || ['#8a5540', '#5d3230']; [-1, 1].forEach(s => { P.at(c, s * 14, e.walk ? -Math.max(0, w * s) : 0, [s, 1], 0, () => { p(c, 'M-9-40H8L9-26L-9-26Z', o.sock || '#f6e7cf', 1, 2.500); p(c, 'M-10-29L10-29L11-13C18-12 23-7 22-1Q22 2 18 2L-9 2Q-13-2-11-12Z', P.lg(c, -8, -28, 12, 2, b[0], b[1]), 1, 2.800); p(c, 'M-9-24L9-24', null, '#e8b765', 2.600); p(c, 'M-9-1H20', null, '#3a1f2c', 2); }); }); }
  // 学院の制服：ぶどう色のケープ、生成りのチュニック
  function pupil(c, e, o) {
    const br = sin(e.t * 2.1 + (o.seed || 0)) * 1.300, W = o.cape || WINE, sway = sin(e.t * 1.500 + (o.seed || 0)) * 2.500, cast = e.cast || 0, sk = o.skin, plain = e.robe === 'none';
    if (!plain) p(c, `M-26-104C-58-74-${60 - sway}-36-${56 - sway}-22Q-28-10 0-15Q28-10 ${56 + sway}-22C${60 + sway}-36 58-74 26-104Z`, P.lg(c, 0, -100, 0, -14, W[1], W[2]), 1, 3); if (!plain) p(c, `M-${53 - sway}-25Q-28-14 0-19Q28-14 ${53 + sway}-25`, null, '#e6bb62', 3);
    if (o.behind) o.behind(c, e);
    boots(c, e, o);
    if (o.skirt) p(c, 'M-24-62Q0-68 24-62L36-34Q0-24-36-34Z', P.lg(c, -30, 0, 30, 0, P.mix(o.skirt, '#ffffff', .15), o.skirt, P.mix(o.skirt, '#2a1436', .3)), 1, 2.800); else p(c, 'M-22-58H22L25-30L3-30L0-40L-3-30L-25-30Z', o.pants || '#4a4668', 1, 2.800);
    p(c, `M-23-${103 + br}Q0-${110 + br} 23-${103 + br}L27-54Q0-46-27-54Z`, P.lg(c, -24, 0, 24, 0, '#fffaf0', '#f3e2c6', '#d3b294'), 1, 2.800);
    p(c, 'M-26-61Q0-53 26-61L27-52Q0-44-27-52Z', '#7b4a3a', 1, 2.400); P.rr(c, -6, -61, 12, 11, 2, '#f1cd6c', 1, 2);
    p(c, `M0-${100 + br}V-62`, null, 'rgba(150,90,70,.4)', 1.600); [0, 1].forEach(i => P.e(c, 0, -90 + i * 13, 2.200, 2.200, '#c98f4a'));
    const swg = e.walk ? sin(e.t * 11) * .3 : 0;
    arm(c, -25, -95 + br * -.5, .3 + (o.armL || 0) + swg + sin(e.t * 2) * .02 + (e.mood === 'wow' ? .7 : 0), 47, P.lg(c, -10, 0, 10, 0, '#fffaf0', '#e6cfb0'), '#c9925a', sk, o.holdL && (cc => o.holdL(cc, e)));
    if (plain) { p(c, `M-24-${103 + br}L-9-${106 + br}L-6-62H-27ZM24-${103 + br}L9-${106 + br}L6-62H27Z`, P.lg(c, 0, -106, 0, -60, '#7fa86a', '#4f7a4c'), 1, 2.8); p(c, `M-20-${108 + br}Q0-${92 + br} 20-${108 + br}L13-${95 + br}L4-${90 + br}L9-${74 + br}L-3-${76 + br}L-4-${91 + br}L-14-${96 + br}Z`, '#e0a04a', 1, 2.6); return br; }
    // 前のケープ
    p(c, `M-28-${105 + br}Q0-${114 + br} 28-${105 + br}C44-92 50-72 51-54Q38-46 25-50L15-94Q0-86-15-94L-25-50Q-38-46-51-54C-50-72-44-92-28-${105 + br}Z`, P.lg(c, -46, -100, 46, -50, W[0], W[1], W[2]), 1, 3);
    p(c, `M-49-57Q-37-50-26-54L-16-93Q0-85 16-93L26-54Q37-50 49-57`, null, '#e6bb62', 3); p(c, 'M-40-84C-44-74-45-66-45-60', null, 'rgba(255,220,220,.35)', 3);
    if (o.collar) p(c, `M-26-${106 + br}Q0-${96} 26-${106 + br}L22-${116}Q0-${106}-22-${116}Z`, o.collar, 1, 2.600);
    P.crest(c, 0, -91 + br * -.5, .82);
    if (e.robe === 'tabi') p(c, 'M-44-80L-26-52M44-80L26-52', null, '#7aa06a', 5); if (e.robe === 'moss') P.leaves(c, 0, -76, 40, 20, '#7fb25a', 5, 16, 9);
    return br;
  }
  function rightArm(c, e, o, br) { const cast = e.cast || 0, W = o.sleeve || ['#fffaf0', '#e6cfb0']; arm(c, 26, -94 - br * .5, -.5 - cast * 1.550 - (o.armR || 0) + sin(e.t * 2 + 1) * .02, 47, P.lg(c, -10, 0, 10, 0, W[0], W[1]), '#c9925a', o.skin, o.staff === false ? o.holdR && (cc => o.holdR(cc, e)) : cc => { P.at(cc, 1, 46, .92, .5 + cast * 1.150, () => { if (e.staff !== 'none') staff(cc, e, e.staff || o.staffLook || 'plain', cast); }); }); }
  const head = (c, e, o, y, f) => { const tilt = (e.sleep ? .16 : 0) + sin(e.t * 1.300 + (o.seed || 0)) * .018 + (e.mood === 'think' ? .06 : 0) + (e.talk ? sin(e.t * 7) * .02 : 0); P.at(c, (e.look || 0) * 2, y + (e.sleep ? 4 : 0), o.hs || 1, tilt, f); };
  const shine = (c, d, col, w) => p(c, d, null, col, w || 4);

  // ================ 三人 ================
  // フィン：茶色のくせっ毛、よく見える大きな目
  C.fin = (c, e) => {
    const o = { seed: 1, skin: '#ffdcbd', skin1: '#fff2e2', eye: ['#274a35', '#4fa06a', '#d6f28c'], brow: '#5a3626', hairS: '#5a3626', pants: '#4b4f78', collar: '#f0c25a', cape: e.robe === 'seven' ? ['#6a72b8', '#454a90', '#2c2c62'] : null }, H = c => P.lg(c, -30, -64, 30, 30, '#b57a4a', '#7d4a30', '#553026'), br = pupil(c, e, o);
    head(c, e, o, -148 - br, () => {
      p(c, 'M-53 6C-62-28-50-60-8-64C38-68 62-38 55 6C54 24 47 33 38 38L30 28L-30 28L-39 38C-49 32-53 22-53 6Z', '#553026', 1, 3); headBase(c, e, o); face(c, e, o); [[-34, 24], [-29, 27], [30, 25], [35, 23]].forEach(q => P.e(c, q[0], q[1], 1.300, 1.300, 'rgba(180,90,60,.6)'));
      p(c, 'M-10-60C-20-74-10-88 6-88C0-81 0-76 5-70C10-80 22-86 34-78C24-76 20-69 21-60Z', H(c), 1, 3);
      p(c, 'M-55 8C-63-28-46-64-4-66C38-68 63-38 55 8C52 0 49-8 45-15C43-6 39 0 33 3C35-9 32-20 26-29C22-15 13-7 2-5C7-13 8-22 5-31C-3-16-15-7-28-6C-22-14-20-22-21-30C-30-16-41-6-55 8Z', H(c), 1, 3.200);
      shine(c, 'M-38-34C-30-48-18-55-4-57', 'rgba(255,222,170,.55)', 5); shine(c, 'M8-57C20-55 30-48 36-40', 'rgba(255,222,170,.35)', 4); shine(c, 'M-24-30C-24-36-22-42-18-47M8-30C9-38 8-44 5-50', 'rgba(80,40,30,.35)', 2);
    });
    rightArm(c, e, o, br);
  };
  // ロッタ：鍛冶屋の娘。炎のような ふたつ結び、大きな手袋
  C.lotta = (c, e) => {
    const o = { seed: 2, skin: '#d99468', skin1: '#eeb488', eye: ['#6a2a1c', '#d9762c', '#ffd86a'], brow: '#8a2f22', browW: 3, hairS: '#7a241c', skirt: '#4b5a78', girl: 1, blush: .5, blushC: '#e8453a', collar: '#5a8f8a', boot: ['#7a6a62', '#443a44'], sock: '#e8b45a', armL: .25, staff: false, crease: '#8a3a2a' }, hot = ['#ffa45c', '#f0623e', '#b8323a'], sw = sin(e.t * 2.200) * .07;
    [-1, 1].forEach(s => P.at(c, s * 46, -168, [s, 1], sw * s + (e.walk ? .1 : 0), () => { p(c, 'M-6 2C10-22 44-26 50 4C54 26 44 40 50 58C36 56 34 48 34 48C34 58 28 66 18 70C20 60 14 54 14 54C8 60 2 60-4 58C4 44-14 24-6 2Z', P.lg(c, 0, -20, 30, 70, hot[0], hot[1], hot[2]), 1, 3.200); shine(c, 'M8-4C22-12 34-8 38 6C40 18 36 26 36 34', 'rgba(255,232,170,.65)', 5); }));
    o.holdL = null; const br = pupil(c, e, o);
    head(c, e, o, -147 - br, () => {
      p(c, 'M-52 4C-60-30-46-62 0-62C46-62 60-30 52 4C50 18 44 26 38 28L-38 28C-44 26-50 18-52 4Z', hot[2], 1, 3); headBase(c, e, o); face(c, e, o); p(c, 'M26 28l9-3M28 33l10-4', null, 'rgba(60,30,40,.5)', 2.600);
      p(c, 'M-54 6C-62-30-44-64 0-64C44-64 62-30 54 6C49 0 45-8 42-16C36-10 28-12 20-20C20-12 14-6 6-6C8-14 4-22 0-28C-6-14-18-6-30-8C-26-12-25-16-26-20C-32-8-42 0-54 6Z', P.lg(c, -30, -64, 30, 10, hot[0], hot[1], hot[2]), 1, 3.200);
      shine(c, 'M-36-36C-28-48-16-54-2-55', 'rgba(255,240,190,.7)', 5); shine(c, 'M12-54C24-50 33-42 37-34', 'rgba(255,240,190,.4)', 4);
      p(c, 'M-53-20C-40-38 40-38 53-20L52-29C38-47-38-47-52-29Z', '#5a8f8a', 1, 2.800); [-1, 1].forEach(s => { p(c, `M${s * 46}-28l${s * 12}-10l${s * 3} 14l${s * -6} 8Z`, '#5a8f8a', 1, 2.600); P.e(c, s * 49, -24, 5, 5, '#f1cd6c', 1, 2.200); });
    });
    // 大きなハンマー杖
    const k = e.cast || 0; arm(c, 26, -94 - br * .5, -.55 - k * 1.500, 45, P.lg(c, -10, 0, 10, 0, '#fffaf0', '#e6cfb0'), '#c9925a', '#6b4b40', cc => P.at(cc, 1, 44, .95, .55 + k * 1.100, () => { p(cc, 'M0 62L0-46', null, INK, 9.500); p(cc, 'M0 62L0-46', null, '#a06c44', 6); P.rr(cc, -25, -74, 50, 30, 6, P.lg(cc, 0, -74, 0, -44, '#c3ccd8', '#8b94ab', '#5e6382'), 1, 3.200); P.rr(cc, -25, -74, 9, 30, 4, '#e9b44c', 1, 2.600); P.rr(cc, 16, -74, 9, 30, 4, '#e9b44c', 1, 2.600); P.glyph(cc, 'ig', 0, -59, 18, '#ff8a4c', 3); P.glow(cc, 0, -59, 16 + k * 34, '#ff8a4c', .3 + k * .4); }));
    P.at(c, -25, -94, 1, 0, () => { });
  };
  // ニルス：銀の髪、片目がかくれている。どこか影がうすい
  C.nils = (c, e) => {
    const o = { seed: 3, skin: '#f6dfd6', skin1: '#fff5f0', eye: ['#4a4470', '#8a86bd', '#dcdcff'], brow: '#8d88a8', browW: 1.600, hairS: '#6a648c', pants: '#5d607c', collar: '#b9c4dc', cape: ['#b58a9a', '#8c6478', '#62465c'], blush: .28, boot: ['#80798c', '#54506a'], staffLook: 'plain', armL: -.1, holdL: cc => P.at(cc, 0, 46, .9, .1, () => { P.rr(cc, -15, -11, 30, 24, 3, '#6f7ea6', 1, 2.600); P.rr(cc, -11, -8, 22, 18, 2, '#dfe5f2'); p(cc, 'M-7-3H7M-7 2H5M-7 7H7', null, '#8792b4', 1.500); }) }, G = cc => P.lg(cc, -30, -60, 24, 40, '#f4f4ff', '#c5c3de', '#8f8bb2'), br = pupil(c, e, o);
    head(c, e, o, -148 - br, () => {
      p(c, 'M-55 4C-62-30-46-62 0-62C46-62 62-30 55 4C58 22 54 36 44 44C40 36 36 32 36 32L-36 32C-36 32-40 40-46 46C-56 36-58 20-55 4Z', '#8f8bb2', 1, 3); headBase(c, e, o); face(c, e, o);
      p(c, 'M-55 10C-62-28-46-64 0-64C46-64 62-28 55 10C53 20 50 26 46 32C46 18 45 4 40-8C38 6 36 16 28 22C30 4 26-14 18-28C6-16-10-10-26-10C-24-14-23-18-24-22C-34-8-44 2-55 10Z', G(c), 1, 3.200);
      shine(c, 'M-36-36C-28-50-14-56 0-57', 'rgba(255,255,255,.95)', 5); shine(c, 'M34-32C40-20 43-8 43 4', 'rgba(255,255,255,.6)', 3); shine(c, 'M4-42C14-34 22-22 26-8', 'rgba(110,104,150,.4)', 2);
    });
    rightArm(c, e, Object.assign(o, { staffLook: 'plain' }), br);
  };
  // アクセル：前髪に命をかける名門の子
  C.axel = (c, e) => {
    const o = { seed: 4, skin: '#ffe2cc', skin1: '#fff6ea', eye: ['#1d3a6e', '#3f82c8', '#aee6ff'], brow: '#b98a2c', hairS: '#8a6420', pants: '#3f3a5e', collar: '#ffffff', staffLook: 'fire' }, br = pupil(c, e, o), g = cc => P.lg(cc, -30, -80, 30, 10, '#fff0a8', '#f1c04a', '#b9812a');
    p(c, 'M-16-108Q-8-88 0-100Q8-88 16-108Q0-98-16-108Z', '#fff', 1, 2.400);
    head(c, e, o, -148 - br, () => {
      p(c, 'M-52 2C-58-30-44-58 0-58C44-58 58-30 52 2C50 16 44 24 38 28L-38 28C-44 24-50 16-52 2Z', '#b9812a', 1, 3); headBase(c, e, o); face(c, e, o);
      const wet = e.wet, bz = sin(e.t * 2) * 2;
      if (wet) p(c, 'M-53 6C-58-32-42-60 0-60C42-60 58-32 53 6C48 4 46-6 44-14C42 6 40 18 34 22C32 6 30-6 24-16C20 4 14 14 6 18C6 2 0-12-6-20C-10 0-18 10-26 14C-26 0-28-10-32-18C-38-6-44 2-53 6Z', g(c), 1, 3.200);
      else { p(c, 'M-53 6C-58-28-44-58-6-60C36-62 58-32 53 6C48-2 46-10 44-18C30-20 0-24-20-26C-34-20-42-8-53 6Z', g(c), 1, 3.200); p(c, `M-44-30C-58-62-34-96 ${10 + bz}-96C46-96 60-70 46-54C38-44 22-46 20-58C19-66 28-70 32-65C16-52-14-34-44-30Z`, g(c), 1, 3.200); shine(c, 'M-36-48C-38-68-20-84 4-86', 'rgba(255,255,240,.85)', 5); shine(c, 'M18-84C34-82 44-74 44-66', 'rgba(255,255,240,.6)', 4); }
    });
    rightArm(c, e, o, br);
  };
  // 同級生（名もなき）
  const extra = (seed, hair, skin, girl, style) => (c, e) => { const o = { seed, skin, skin1: P.mix(skin, '#ffffff', .4), eye: girl ? ['#4a2a4e', '#9a5a94', '#ffc6d8'] : ['#33302a', '#7a6a4a', '#e6d9a2'], brow: P.mix(hair, '#200a20', .4), hairS: P.mix(hair, '#200a20', .5), girl, skirt: girl ? '#4b5a78' : null, staff: false }, g = cc => P.lg(cc, -30, -60, 30, 30, P.mix(hair, '#ffffff', .35), hair, P.mix(hair, '#200a30', .4)), br = pupil(c, e, o);
    head(c, e, o, -147 - br, () => { p(c, style === 1 ? 'M-54 4C-62-30-46-62 0-62C46-62 62-30 54 4C62 40 56 60 44 66L-44 66C-56 60-62 40-54 4Z' : 'M-53 4C-60-30-46-62 0-62C46-62 60-30 53 4C51 18 46 28 38 32L-38 32C-46 28-51 18-53 4Z', P.mix(hair, '#200a30', .4), 1, 3); headBase(c, e, o); face(c, e, o); p(c, style === 1 ? 'M-55 8C-62-30-46-64 0-64C46-64 62-30 55 8C50-4 46-14 40-22C20-16-20-16-40-22C-46-14-50-4-55 8Z' : 'M-54 6C-60-32-44-64 2-64C46-64 60-32 54 6C50-4 46-14 42-20C30-14 20-18 12-26C2-14-16-8-34-10C-42-6-48 0-54 6Z', g(c), 1, 3.200); shine(c, 'M-36-36C-28-50-14-56 0-57', 'rgba(255,255,255,.45)', 5); }); rightArm(c, e, o, br); };
  C.pupilA = extra(5, '#4a6a9a', '#ffe0c8', 1, 1); C.pupilB = extra(6, '#6a4a8a', '#e8b890', 0, 0); C.pupilC = extra(7, '#c88a9a', '#ffe6d6', 1, 1);

  // ================ 大人 ================
  function gown(c, e, o) { // 長い衣。o.h=肩の高さ
    const br = sin(e.t * 1.800 + (o.seed || 0)) * 1.400, h = o.h || 150, w = o.w || 34, f = o.f || 54, sw = sin(e.t * 1.300) * 2, G = o.gown; if (o.behind) o.behind(c, e, br);
    [-1, 1].forEach(s => p(c, `M${s * 6} -10Q${s * 26} -16 ${s * 32} -2Q${s * 30} 3 ${s * 20} 3H${s * 6}Z`, o.shoe || '#5d3230', 1, 2.600));
    p(c, `M-${w}-${h + br}Q0-${h + 9 + br} ${w}-${h + br}C${w + 10}-${h * .6} ${f - 4}-40 ${f + sw}-9Q0 5-${f - sw}-9C-${f - 4}-40-${w + 10}-${h * .6}-${w}-${h + br}Z`, P.lg(c, -f, 0, f, 0, P.mix(G, '#ffffff', .2), G, P.mix(G, '#1e1034', .36)), 1, 3.200);
    if (o.front) o.front(c, h, br, f, sw); return br;
  }
  const garm = (c, e, o, s, rot, len, hold) => arm(c, s * ((o.w || 34) - 6), -(o.h || 150) + 12, rot, len || 62, P.lg(c, -10, 0, 12, 0, P.mix(o.gown, '#ffffff', .15), P.mix(o.gown, '#1e1034', .2)), o.cuff || '#e6bb62', o.skin, hold);
  // モルテン先生：ウル語。いつもパンを持っている
  C.morten = (c, e) => {
    const o = { seed: 8, h: 168, w: 32, f: 48, gown: '#5d7f5a', skin: '#ffe0c6', skin1: '#fff3e6', eye: ['#3a2c22', '#80603c', '#dcc088'], brow: '#8f7a52', browW: 3.400, hairS: '#7a6640', hs: .96, blush: .3, mouthS: .95, front: (c, h, br, f, sw) => { p(c, `M-12-${h + br}L-14-14L14-12L12-${h + br}Z`, '#f3e6cc', 1, 2.400); p(c, `M-16-104Q0-98 17-104V-96Q0-90-17-96Z`, '#7b4a3a', 1, 2.200); [0, 1, 2].forEach(i => P.e(c, 0, -h + 24 + i * 18, 2.500, 2.500, '#b98a4a')); p(c, `M-${f - sw - 4}-15Q-30-8-15-10M${f + sw - 4}-15Q30-8 15-10`, null, '#d9c07a', 3.200); p(c, 'M-34-60h14v16h-14Z', '#4e6c4c', 1, 2.200); p(c, 'M-31-60q5-8 9 0', '#e8b56a', 1, 1.800); } };
    const br = gown(c, e, o); garm(c, e, o, -1, .5 + sin(e.t * 1.700) * .03, 62);
    p(c, `M-34-${o.h - 2}Q0-${o.h - 22} 34-${o.h - 2}L30-${o.h + 14}Q0-${o.h - 4}-30-${o.h + 14}Z`, '#c96f4a', 1, 2.800); p(c, `M12-${o.h - 12}L28-${o.h - 8}L32-${o.h - 54}L16-${o.h - 58}Z`, '#b55b3c', 1, 2.600);
    head(c, e, o, -212 - br, () => {
      p(c, 'M-54 2C-62-30-46-60 0-60C46-60 62-30 54 2C60 14 56 26 46 30L-46 30C-56 26-60 14-54 2Z', '#8f7748', 1, 3); headBase(c, e, o); face(c, e, o);
      p(c, 'M-20 24C-12 18-4 20 0 23C4 20 12 18 20 24C14 29 6 28 0 26C-6 28-14 29-20 24Z', '#b99c62', 1, 2.200);
      [-1, 1].forEach(s => P.e(c, (e.look || 0) * 3 + s * 21, 4, 17, 17, 'rgba(210,240,255,.2)', '#8a6a34', 2.800)); p(c, 'M-4 2Q0-1 4 2', null, '#8a6a34', 2.600); p(c, 'M-30-6l8-6M12-6l8-6', null, 'rgba(255,255,255,.8)', 2.600);
      p(c, 'M-55 6C-66-26-50-58-22-58C-24-68-10-74-2-64C6-76 24-72 22-60C48-60 66-30 55 6C48 0 46-10 45-18C36-18 30-24 26-32C18-22 2-20-8-30C-14-20-30-14-42-18C-44-8-48 0-55 6Z', P.lg(c, -30, -70, 30, 10, '#e9d49a', '#c4a663', '#927645'), 1, 3.200); shine(c, 'M-38-34C-32-46-22-52-12-53', 'rgba(255,250,215,.7)', 5);
    });
    garm(c, e, o, 1, -1.100 - (e.cast || 0) * .8 - (e.talk ? sin(e.t * 4) * .06 : 0), 56, (cc, l) => P.at(cc, 0, l + 4, 1, 1, () => { if (e.noBun) return; p(cc, 'M-19 4C-21-14 21-14 19 4C18 11-18 11-19 4Z', P.lg(cc, 0, -12, 0, 10, '#ffd58a', '#d98f45', '#a05c2c'), 1, 2.800); p(cc, 'M-9-5l5 6M-1-8l5 7M8-6l4 5', null, '#fff0c4', 2.200); }));
  };
  // ブリュン先生：実技。小さくて、いちばん強い
  C.brun = (c, e) => {
    const o = { seed: 9, h: 104, w: 36, f: 52, gown: '#5a6a92', skin: '#f3cdb0', skin1: '#ffeadb', eye: ['#3a2f56', '#6f63a8', '#cfc4ff'], brow: '#c9c4cf', browW: 4, hairS: '#8a8496', blush: .5, front: (c, h, br) => { p(c, `M-14-${h + br}L-20-12H20L14-${h + br}Z`, '#e9dcc4', 1, 2.400); p(c, 'M-40-58Q0-46 40-58L42-46Q0-34-42-46Z', '#8a4a3c', 1, 2.600); P.rr(c, -9, -57, 18, 15, 3, '#f1cd6c', 1, 2.200); } }, br = gown(c, e, o);
    garm(c, e, o, -1, .65, 48); p(c, 'M-42-104C-30-118 30-118 42-104C54-88 56-72 50-58L34-66L22-54L8-64L-8-54L-22-64L-36-54L-50-58C-56-72-54-88-42-104Z', P.lg(c, 0, -112, 0, -54, '#e08a9c', '#b45674'), 1, 3); for (let i = 0; i < 9; i++) P.e(c, -38 + i * 9.500, -76 - (i % 2) * 14, 2.200, 2.200, '#ffd9df');
    head(c, e, o, -146 - br, () => {
      p(c, 'M-50 0C-56-32-40-58 0-58C40-58 56-32 50 0C48 14 44 22 38 26L-38 26C-44 22-48 14-50 0Z', '#a7a1b4', 1, 3); headBase(c, e, o); face(c, e, o); p(c, 'M-36 16q6 4 10 3M36 16q-6 4-10 3', null, 'rgba(160,90,80,.5)', 1.600);
      p(c, 'M8-10C16-18 34-18 40-8C42 6 34 18 24 18C12 18 6 4 8-10Z', '#6a3a58', 1, 2.800); p(c, 'M8-8L-44-26M40-6L50-14', null, INK, 3); P.flowers(c, 24, 24.1, 0, .1, ['#ffd0dc'], 3, 1, 8);
      p(c, 'M-52 2C-56-34-40-60 0-60C40-60 56-34 52 2C44-14 30-26 0-28C-30-26-44-14-52 2Z', P.lg(c, 0, -60, 0, 0, '#fbf8ff', '#cfcadb', '#a09ab0'), 1, 3.200); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.080 + i * .105); P.e(c, Math.cos(a) * 50, Math.sin(a) * 52 - 4, 11, 9, i % 2 ? '#efecf8' : '#d9d4e6', 1, 2.400, a); } P.flowers(c, -42, -41, -44, -43, ['#ff9db0'], 1, 1, 8); P.flowers(c, 40, 41, -46, -45, ['#ffd27a'], 1, 1, 7);
    });
    garm(c, e, o, 1, -.6 - (e.cast || 0) * 1.500, 48, (cc, l) => P.at(cc, 0, l, .9, .6 + (e.cast || 0) * .9, () => { p(cc, 'M-5 24V-6H-14V-14H14V-6H5V24Z', '#8a5c38', 1, 2.800); p(cc, 'M-8-14L-6-78L0-90L6-78L8-14Z', '#d8b27c', 1, 3); p(cc, 'M0-20V-76', null, 'rgba(120,70,40,.5)', 2); }));
  };
  // オーディル校長：いつも なにかを数えている
  C.odile = (c, e) => {
    const o = { seed: 10, h: 112, w: 30, f: 62, gown: '#4b4478', skin: '#f6e0d4', skin1: '#fff4ec', eye: ['#3a3a66', '#7a86c4', '#e4ecff'], brow: '#e9e6f2', browW: 3.400, hairS: '#a8a2c0', blush: .3, behind: (c, e) => { p(c, `M-46-150C-86-90-80-30-${74 - sin(e.t) * 3}-4Q-50 8-30-6L30-6Q50 8 ${74 + sin(e.t) * 3}-4C80-30 86-90 46-150Z`, P.lg(c, 0, -150, 0, 0, '#ffffff', '#dcd8ec', '#a9a4c6'), 1, 3); p(c, 'M-60-90C-66-60-66-30-58-10M60-90C66-60 66-30 58-10M-48-80C-52-50-50-30-44-8M48-80C52-50 50-30 44-8', null, 'rgba(120,112,160,.4)', 2.200); }, front: (c, h, br, f) => { p(c, `M-10-${h + br}L-16-8H16L10-${h + br}Z`, '#7a72ac', 1, 2.400); for (let i = 0; i < 6; i++) P.at(c, -46 + i * 18.400, -20 - Math.abs(i - 2.500) * 1.200, .62, 0, () => p(c, 'M-7 8V-4H-9V-8L0-16L9-8V-4H7V8Z', '#f1cd6c', 1, 2)); } }, br = gown(c, e, o);
    garm(c, e, o, -1, -.7, 44); garm(c, e, o, 1, .7, 44); p(c, 'M-34-112Q0-92 34-112L28-122Q0-108-28-122Z', '#efe9ff', 1, 2.600);
    head(c, e, o, -154 - br, () => { p(c, 'M-52 6C-60-32-44-60 0-60C44-60 60-32 52 6L46 34L-46 34Z', '#c4bfd8', 1, 3); headBase(c, e, o); face(c, Object.assign({}, e, { mood: e.mood || 'calm' }), o); p(c, 'M-34 17q6 4 10 3M34 17q-6 4-10 3', null, 'rgba(150,100,110,.45)', 1.600);
      p(c, 'M-55 26C-64-28-46-62 0-62C46-62 64-28 55 26C50 6 44-12 34-26C22-34 8-38 0-40C-8-38-22-34-34-26C-44-12-50 6-55 26Z', P.lg(c, 0, -62, 0, 20, '#ffffff', '#e4e0f0', '#b8b2d0'), 1, 3.200); shine(c, 'M-40-30C-32-46-18-54-4-55', '#fff', 5);
      for (let i = 0; i < 6; i++) { const a = Math.PI * (1.180 + i * .128); P.at(c, Math.cos(a) * 50, Math.sin(a) * 58 - 2, .8, a + Math.PI / 2, () => p(c, 'M-7 8V-4H-9V-8L0-18L9-8V-4H7V8Z', '#f1cd6c', 1, 2.200)); } });
  };
  // 町や村の人（髪と服を かえて使う）
  const folk = (seed, q) => (c, e) => {
    const o = Object.assign({ seed, h: 126, w: 32, f: 44, skin: '#ffdcc0', skin1: '#fff0e0', eye: ['#3a2a22', '#8a5f3a', '#e6c48a'], brow: P.mix(q.hair, '#200a20', .3), hairS: P.mix(q.hair, '#200a20', .4), gown: '#8a6a9a', cuff: '#f3e2c4' }, q); o.front = (c, h, br, f, sw) => { if (q.apron) { p(c, `M-20-${h - 14}Q0-${h - 22} 20-${h - 14}L30-14Q0-4-30-14Z`, q.apron, 1, 2.600); p(c, `M-26-70Q0-62 26-70`, null, P.mix(q.apron, '#806050', .4), 2.600); } if (q.front2) q.front2(c, h); };
    P.at(c, 0, 0, q.sc || 1, 0, () => { const br = gown(c, e, o); garm(c, e, o, -1, .4 + (q.armL || 0), 54, q.holdL && (cc => q.holdL(cc, e))); if (q.scarf) p(c, `M-30-${o.h - 2}Q0-${o.h - 18} 30-${o.h - 2}L26-${o.h + 12}Q0-${o.h}-26-${o.h + 12}Z`, q.scarf, 1, 2.600);
      head(c, e, o, -o.h - 42 - br, () => { p(c, q.back || 'M-52 4C-58-30-46-60 0-60C46-60 58-30 52 4C50 16 44 26 38 28L-38 28C-44 26-50 16-52 4Z', P.mix(q.hair, '#200a30', .35), 1, 3); headBase(c, e, o); face(c, e, o); if (q.beard) q.beard(c, e); if (q.top !== null) { p(c, q.top || 'M-54 6C-60-32-44-62 0-62C44-62 60-32 54 6C50-6 44-16 36-22C18-14-18-14-36-22C-44-16-50-6-54 6Z', P.lg(c, -30, -60, 30, 10, P.mix(q.hair, '#ffffff', .32), q.hair, P.mix(q.hair, '#200a30', .3)), 1, 3.200); shine(c, 'M-34-36C-26-48-14-53-2-54', 'rgba(255,255,255,.45)', 4.500); } if (q.hat) q.hat(c, e); });
      garm(c, e, o, 1, -.4 - (q.armR || 0) - (e.cast || 0), 54, q.holdR && (cc => q.holdR(cc, e))); });
  };
  const cap = (col, puff) => c => { p(c, 'M-54-18C-60-60-24-80 0-78C26-80 60-60 54-18C36-30-36-30-54-18Z', P.lg(c, 0, -78, 0, -18, P.mix(col, '#ffffff', .3), col), 1, 3); if (puff) P.e(c, 0, -80, 11, 11, '#fff', 1, 2.600); };
  C.inga = folk(11, { hair: '#c8803a', gown: '#4f8c96', apron: '#fbf0d8', girl: 1, scarf: '#e6a24a', back: 'M-52 4C-58-30-46-60 0-60C46-60 58-30 52 4C60 20 66 44 56 60C48 50 44 36 40 28L-40 28C-44 36-48 50-56 60C-66 44-60 20-52 4Z', hat: cap('#e06a5a') });
  C.hanne = folk(12, { hair: '#8a5a3a', gown: '#d88a5a', apron: '#fff8ea', w: 40, f: 58, skin: '#ffd6b8', girl: 1, blush: .6, hat: c => { p(c, 'M-44-34C-66-50-54-82-30-78C-22-96 22-96 30-78C54-82 66-50 44-34C28-42-28-42-44-34Z', '#fffdf4', 1, 3); p(c, 'M-46-34Q0-46 46-34L44-24Q0-36-44-24Z', '#f3e2c4', 1, 2.600); }, armR: .5, holdR: (cc) => P.at(cc, 0, 56, 1, .4, () => { p(cc, 'M-4-8H4V34H-4Z', '#c99a64', 1, 2.400); P.rr(cc, -9, 24, 18, 26, 7, '#e2b67e', 1, 2.600); }) });
  C.uncle = folk(13, { hair: '#7a2f28', gown: '#6a5a62', apron: '#8a5a40', w: 46, f: 58, h: 140, skin: '#c98a62', skin1: '#e0a880', blush: .4, eye: ['#5a2018', '#c4622a', '#ffcf6a'], beard: c => p(c, 'M-44 10C-46 40-26 62 0 62C26 62 46 40 44 10C36 20 24 18 12 22Q0 16-12 22C-24 18-36 20-44 10Z', P.lg(c, 0, 10, 0, 60, '#e0633c', '#97322e'), 1, 3), top: 'M-54 2C-58-30-44-56 0-56C44-56 58-30 54 2C50-14 40-28 0-30C-40-28-50-14-54 2Z', armR: .4 });
  C.tilda = folk(14, { hair: '#a5683e', gown: '#e8a0a8', apron: '#fffaf0', sc: .74, girl: 1, h: 92, w: 28, f: 40, back: 'M-52 4C-58-30-46-60 0-60C46-60 58-30 52 4L40 28H-40Z', hat: (c) => { [-1, 1].forEach(s => P.at(c, s * 50, -22, [s, 1], sin(Date.now() / 400) * .05, () => { p(c, 'M-4-4C12-14 26-2 24 14C30 24 22 40 12 42C6 30-8 14-4-4Z', '#a5683e', 1, 3); p(c, 'M-4-10l12-10l4 14l-10 6Z', '#e2574c', 1, 2.400); })); } });
  C.yorn = folk(15, { hair: '#e8e4ea', gown: '#7a6a58', scarf: '#8aa0b0', h: 104, w: 34, f: 46, skin: '#f3cdb0', blush: .4, eye: ['#4a3a3a', '#8a7a70', '#e0d6cc'], top: 'M-54 4C-58-20-56-30-46-36C-44-26-42-18-36-14C-20-22 20-22 36-14C42-18 44-26 46-36C56-30 58-20 54 4C50-4 46-8 40-10H-40C-46-8-50-4-54 4Z', beard: c => { p(c, 'M-40 14C-36 46-16 58 0 58C16 58 36 46 40 14C30 24 18 22 10 26Q0 20-10 26C-18 22-30 24-40 14Z', '#f4f1f6', 1, 2.800); }, hat: c => p(c, 'M-50-28C-52-58-22-66 4-64C36-62 54-52 60-30C68-28 70-22 62-20C30-30-24-34-50-28Z', '#5f7a6a', 1, 3) });
  C.petter = folk(16, { hair: '#e8c45a', gown: '#5a9ac0', sc: .74, h: 90, w: 28, f: 38, scarf: '#e0604a', top: 'M-54 4C-60-34-40-62 4-62C44-62 58-34 54 4C46-10 40-20 34-26C22-20 10-22 2-30C-8-18-26-12-40-14C-46-8-50-2-54 4Z' });
  C.lamper = folk(17, { hair: '#5a5a6a', gown: '#3f4a72', scarf: '#e6c25a', h: 146, w: 30, f: 42, skin: '#f3d2b8', beard: c => p(c, 'M-18 24C-10 18-4 20 0 23C4 20 10 18 18 24C10 28 4 27 0 25C-4 27-10 28-18 24Z', '#5a5a6a', 1, 2), hat: c => { p(c, 'M-34-30V-92Q0-100 34-92V-30Z', '#2f365a', 1, 3); p(c, 'M-34-44Q0-36 34-44V-32Q0-24-34-32Z', '#e6c25a', 1, 2.400); p(c, 'M-60-28Q0-10 60-28Q56-40 34-36Q0-28-34-36Q-56-40-60-28Z', '#2f365a', 1, 3); }, armR: .3, holdR: cc => P.at(cc, 0, 50, 1, .5, () => { p(cc, 'M0 60V-110', null, INK, 7); p(cc, 'M0 60V-110', null, '#a5774d', 3.600); p(cc, 'M-4-110C-10-122-2-130 4-128', null, INK, 6); }) });
  C.face = face; C.eye = eye; C.staff = staff; C.moods = Object.keys(M);
  // 顔のあたりの高さ（会話の絵に使う）
  C.HEAD = { fin: 150, lotta: 150, nils: 150, axel: 158, pupilA: 148, pupilB: 148, pupilC: 148, morten: 212, brun: 148, odile: 156, inga: 170, hanne: 172, uncle: 180, tilda: 102, yorn: 146, petter: 100, lamper: 196, hegel: 200, mogo: 96, borg: 250, gate: 60 };
})();
