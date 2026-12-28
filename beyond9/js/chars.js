/* 人物の絵。足もとが (0,0)、上がマイナス。
 * e … { t 時刻, mood 表情, talk 話している, look 視線(-1..1), cast 杖をあげる(0..1), walk, staff 杖の見た目, robe ローブ, sleep 眠り, cover 扉絵用のポーズ } */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, C = HV.chars = {}, INK = P.INK, sin = Math.sin, p = P.p;

  // ---- 表情 ----
  const M = {
    normal: ['open', 0, 0, 'smile'], smile: ['open', 0, -2, 'open1'], happy: ['arc', 0, -4, 'open2'], laugh: ['arc', .1, -5, 'big'], wow: ['wide', -.05, -9, 'o'], sad: ['soft', -.38, -3, 'frown'], worry: ['open', -.34, -4, 'wavy'],
    angry: ['sharp', .42, 4, 'shout'], pout: ['half', .22, 1, 'pout'], smug: ['half', .16, -4, 'smirk'], sleepy: ['sleep', -.1, 0, 'tiny'], shy: ['aside', -.25, -3, 'wavy'], think: ['up', .12, -3, 'flat'], pain: ['pain', .36, 2, 'grit'], brave: ['open', .34, 2, 'smirk'], cry: ['soft', -.42, -4, 'wavy'], calm: ['relax', 0, -2, 'smile'], blank: ['open', 0, 0, 'flat'],
  };
  const line = (c, d, col, w) => p(c, d, null, col, w);
  const pair = (c, f) => { P.at(c, 0, 0, [-1, 1], 0, () => f(-1)); P.at(c, 0, 0, 1, 0, () => f(1)); };
  const brass = (c, y, h) => P.lg(c, -4, y, 3, y + h, '#c27235', '#fff4a3', '#ffc259', '#ad592e');
  const gem = (c, x, y, r, col, lo) => {
    P.e(c, x, y, r, r, brass(c, y - r, r * 2), INK, 1.9);
    P.e(c, x, y, r * .68, r * .68, P.rg(c, x + 1, y + r * .37, 0, r, '#fffddb', col, lo), '#723c38', 1.3);
    P.e(c, x - r * .28, y - r * .29, r * .24, r * .2, '#fffdf4');
  };
  const blade = (c, x, y, size, rot, col) => P.at(c, x, y, size, rot,
    () => p(c, 'M0-11Q2-3 7 0Q2 3 0 11Q-2 3-7 0Q-2-3 0-11Z', col));
  // まぶたの形と虹彩は別。両目で同じ方向を向き、光の映りこみは左上に。
  const lids = {
    round: 'M-14 0C-12-20 13-21 14-3',
    level: 'M-14-2Q-8-19 14-10',
    half: 'M-14-5Q-2-9 14-7',
    soft: 'M-14-7Q-3-19 14-2',
    sharp: 'M-14-1Q-2-7 15-14',
    wide: 'M-14 0C-14-21 14-21 14 0'
  };
  function eye(c, x, y, side, e, o, type) {
    const seed = o.seed || 1, t = e.t || 0, s = o.eyeS || 1;
    const period = 3.55 + seed * .093, k = (t + seed * 1.127) % period;
    const shut = type !== 'wide' && !e.sleep && k < .146 ? Math.min(1, k / .055, (.146 - k) / .076) : 0;
    const wide = type === 'wide', soft = type === 'soft', sharp = type === 'sharp', half = type === 'half';
    const h = wide ? 1.08 : seed === 3 ? .91 : seed === 1 ? 1.05 : seed >= 8 ? .88 : 1;
    c.save(); c.translate(x, y + shut * 2); c.scale(side * s, s * h);
    const ink = o.lash || '#321d36';
    if (type === 'arc' || type === 'pain' || type === 'relax' || type === 'sleep' || shut > .82) {
      const arc = type === 'arc', pain = type === 'pain', calm = type === 'relax';
      line(c, arc ? 'M-12 3C-6-10 8-11 14 1' : pain ? 'M-9-9L10 0L-9 8' :
        calm ? 'M-12 1Q0 10 13 1' : 'M-13 0Q0 12 14-1', ink, arc ? 4.7 : 3.8);
      if (o.girl && !pain) line(c, arc ? 'M12 0Q16 0 18-4' : 'M10 2L17 1', ink, 2.5);
      c.restore(); return;
    }
    c.scale(1, 1 - shut);
    const lid = lids[type] || (seed === 3 ? 'M-14-3C-10-14 3-19 14-7' : seed === 4 || seed === 9 ? lids.level : lids.round);
    const outline = lid + 'C15 7 9 14-1 14Q-14 14-14 0Z';
    p(c, outline, P.lg(c, 0, -14, 0, 6, '#ac8091', '#f7f6f7', '#fffef6'));
    c.save(); c.clip(P.path(outline));
    const iris = o.eye || ['#273948', '#329067', '#bafb78'];
    const sx = type === 'aside' ? -3.8 : (e.look || 0) * 2.8 + .54 * sin(t * 1.9 + seed);
    const sy = type === 'up' ? -4.25 : soft || type === 'aside' ? 1.55 : -.25;
    const ir = wide ? .72 : sharp ? .88 : 1;
    c.translate(sx * side - .74, sy); c.scale(ir, ir);
    P.e(c, 0, 0, 10.8, 14.25, P.lg(c, 0, -12, 0, 13, iris[0], iris[1], iris[2]), iris[0], 2);
    P.e(c, 0, -3.25, 6.55, 10, iris[0]);
    p(c, 'M-11-2Q0-8 11-2V-16H-11Z', '#29173c6e');
    p(c, 'M-9 5Q-1 14 9 5C7 15-7 15-9 5', iris[2]);
    P.e(c, -4 * side, -6, 4.1, 4.4, '#fffef6');
    P.e(c, 5.8 * side, -.5, 2.05, 2.1, '#fff');
    blade(c, 3.2 * side, 8.6, .32, 0, '#ffffed');
    P.e(c, -5 * side, 8, 1.35, 1.2, '#fff5d7');
    c.restore();
    line(c, lid, ink, o.girl ? 4.15 : 3.7);
    P.at(c, 13.5, sharp ? -14 : half ? -7 : soft ? -2 : wide ? 0 : lid === lids.level ? -10 : seed === 3 ? -7 : -3, 1, 0,
      () => p(c, o.girl ? 'M-5-7Q2-3 7-11Q7-7 3-4L8-5Q6 0 0 2Z' : 'M-3-4Q1-3 4-7Q4-1 0 1Z', ink));
    line(c, 'M5 13Q10 11 12 8', ink, 1.75);
    if (soft) {
      P.e(c, 6, 12.4, 6, 2.45, '#b7f2ff', '#6591bb', 1.2);
      P.e(c, 5, 12, 3.2, .9, '#fff');
    }
    c.restore();
  }
  function mouth(c, x, y, e, o, type) {
    const k = e.talk ? Math.abs(sin(e.t * 13)) : 0, s = o.mouthS || 1, ink = '#762b3f';
    c.save(); c.translate(x, y); c.scale(s, s);
    // 語尾で息をつく。悲しみや不安が台詞の途中で笑顔に戻らないように。
    if (e.talk && type !== 'grit' && !e.sleep) {
      if (k > .27) {
        if (['frown','wavy','pout','flat','tiny'].includes(type)) type = 'ask';
        if (['smile', 'smirk'].includes(type)) type = 'open1';
      }
      c.scale(.93 + .1 * k, .47 + .6 * k);
    }
    const cave = (d, tongue) => {
      p(c, d, '#8c2a45', ink, 2.3); c.save(); c.clip(P.path(d));
      P.e(c, 0, tongue, 8, 5, '#ff9884');
      if (type !== 'ask') p(c, 'M-14-9H14L8-1Q0 2-8-1Z', '#fff7e4');
      c.restore();
    };
    switch (type) {
      case 'smile': line(c, 'M-8-1Q0 6 8-1', ink, 2.65); break;
      case 'open1': cave('M-9-2Q0 1 9-2Q8 7 0 8Q-7 8-9-2Z', 8); break;
      case 'open2': cave('M-11-3Q0 0 11-3Q9 11 0 11Q-9 11-11-3Z', 10); break;
      case 'big': cave('M-14-6Q0-3 14-6Q12 12 0 12Q-12 12-14-6Z', 11); break;
      case 'o': P.e(c, 0, 2, 5.6, 7.5, '#8e2f43', ink, 2.4); P.e(c, 0, 6, 3.4, 2.7, '#f58a86'); break;
      case 'ask': cave('M-6 3Q0-6 6 3Q6 8 0 8Q-7 8-6 3Z', 9); break;
      case 'frown': line(c, 'M-7 4Q0-3 7 4', ink, 2.7); break;
      case 'wavy': line(c, 'M-8 2Q-5-3-1 2T8 1', ink, 2.6); break;
      case 'shout': cave('M-10-1Q0-6 10-1Q12 10 0 10Q-12 10-10-1Z', 10); break;
      case 'pout': line(c, 'M-5 4Q0 0 6 4M-1 7L1 7', ink, 2.45); break;
      case 'smirk': line(c, 'M-8 1Q2 6 9-3', ink, 2.8); break;
      case 'flat': line(c, 'M-6 1L6 1', ink, 2.6); break;
      case 'tiny': P.e(c, 0, 2, 2.8, 3.4, '#8e2f43', ink, 2); break;
      case 'grit': p(c, 'M-10-2Q0-5 10-2L9 6Q0 8-9 6Z', '#fffaf2', ink, 2.4); line(c, 'M-8 2H9M-3-3V6M3-3V6', '#c17578', 1.4); break;
    }
    c.restore();
  }
  function brows(c, e, o) {
    const m = M[e.sleep ? 'sleepy' : e.mood] || M.normal, ink = o.brow || INK;
    for (const side of [-1, 1]) {
      const dy = m[2] * .5 + (e.mood === 'think' && side > 0 ? -5 : 0);
      P.at(c, (e.look || 0) * 3 + side * (o.gap || 21), (o.eyeY || 4) - 21 + dy, [side, 1], -m[1] * side,
        () => p(c, o.browD || 'M-10 1C-5-4 5-4 11 0C5-1-4-1-10 1Z', ink, ink, o.browW || 1.75));
    }
  }
  function face(c, e, o) {
    const m = M[e.sleep ? 'sleepy' : e.mood] || M.normal, gx = o.gap || 21, fx = (e.look || 0) * 3, ey = o.eyeY || 4;
    const bl = e.mood === 'shy' ? .81 : e.hot || e.s?.fire ? .83 : o.blush === undefined ? .47 : o.blush;
    const bc = e.chill || e.s?.cold ? '#8fb8ff' : o.blushC || '#ff6358';
    for (const side of [-1, 1]) {
      P.at(c, fx + side * (gx + 10), ey + 17, 1, 0, () => {
        P.e(c, 0, 0, 15, 8.1, P.rg(c, 0, 0, 0, 15, P.a(bc, bl), P.a(bc, bl * .52), P.a(bc, 0)));
        if (o.girl || o.lead || bl > .5) {
          line(c, 'M-5 2l2-4M0 2l2-4M5 2l2-4', P.a('#c8483f', .57), 1.4);
          P.e(c, -6, -.65, 1.9, 1.1, '#ffefe2');
        }
      });
      eye(c, fx + side * gx, ey, side, e, o, m[0]);
    }
    if (!o.lead) brows(c, e, o);
    P.at(c, fx, ey + 14, 1, 0, () => line(c, 'M-1 0Q-1 2 1 2', '#cb745d', 1.9));
    if (o.beard) o.beard(c, e);
    mouth(c, fx, ey + 24, e, o, m[3]);
    if (e.mood === 'cry') for (const side of [-1, 1]) {
      const k = ((e.t || 0) * .69 + (side > 0 ? .5 : 0)) % 1;
      P.at(c, fx + side * (gx + 9), ey + 12 + k * 14, 1, 0, () => {
        c.globalAlpha *= 1 - k * k;
        p(c, 'M0 0q-5 7 0 10q6-2 0-10Z', '#aee2ff', '#5a90b8', 1.2);
        P.e(c, -1, 6, 1.1, 1.6, '#fff');
      });
    }
    if ((e.mood === 'worry' || e.sweat) && !o.lead) p(c, 'M41-24q-7 10 0 14q7-4 0-14Z', '#bfe8ff', '#5a90b8', 1.6);
  }
  const FACE = 'M-48-11C-48-42-27-51 0-51C27-51 48-40 48-11C48 17 40 31 13 40Q0 45-13 40C-40 31-48 17-48-11Z';
  function headBase(c, e, o) {
    pair(c, () => {
      p(c, o.ear || 'M42-4C52-12 61-3 56 9Q52 18 45 15Z', o.skin, 1, 2.8);
      line(c, 'M47 4C53-1 55 5 49 9', '#b85f55', 1.7);
    });
    p(c, FACE, P.rg(c, -7, 6, 9, 58, o.skin1 || '#fff0df', o.skin, P.mix(o.skin, '#ce694d', .56)), 1, 3.1);
    c.save(); c.clip(P.path(FACE));
    if (o.locks) P.at(c, 1, 4, 1, 0, () => p(c, o.locks, '#ad43492f'));
    else P.e(c, 0, -42, 60, 27, P.a(o.hairS || '#6a2a2a', .2));
    c.restore();
  }

  // ---- 杖 ----
  // 杖の石、柄の金具、発射点は手首からの局所座標。tip と実際の描画で共有。
  const STAFF = {
    plain: { point: [1, -63], light: '#fff2b8', paint(c) {
      line(c, 'M-2-52C-8-58-6-68 2-68C9-68 11-60 6-56', INK, 8);
      line(c, 'M-2-52C-8-58-6-68 2-68C9-68 11-60 6-56', '#a5774d', 4.5);
      p(c, 'M-4-56Q-14-68-11-74Q0-68-4-56Z', P.lg(c, -11, -71, -5, -57, '#fff8a6', '#74b468'), INK, 1.75);
      line(c, 'M-5-55Q-10-67 1-70Q11-70 10-61', '#efb95e', 2.3);
      gem(c, ...this.point, 5.9, '#60d9ac', '#264b60');
    }},
    oak: { point: [2, -63], light: '#a6ffc4', paint(c) {
      p(c, 'M-3-50C-15-54-15-72-4-76C-7-68 0-66 2-62C6-68 12-70 14-78C22-66 15-52 4-50Z',
        P.lg(c, -13, -74, 9, -50, '#edba5c', '#935232', '#613735'), 1, 3);
      line(c, 'M-9-67Q-12-61-7-58M11-57L15-67', '#ffcc6c', 1.9);
      gem(c, ...this.point, 7.3, this.light, '#2a947f');
    }},
    fire: { point: [1, -58], light: '#ffb066', paint(c) {
      p(c, 'M-8-52L-12-64L-4-62L0-78L6-62L14-66L10-52Z', brass(c, -74, 22), 1, 2.8);
      gem(c, ...this.point, 7.3, '#ff7940', '#aa223b');
    }},
    wind: { point: [3, -68], light: '#b5fff2', paint(c) {
      const d = 'M0-50C-22-58-14-84 6-80C22-76 18-58 6-60C-2-61-1-70 5-70';
      line(c, d, INK, 8.5);
      line(c, d, '#67c4bd', 4.6);
      line(c, 'M-11-69Q-8-80 4-79', '#fffeb7', 1.7);
      P.e(c, ...this.point, 3, 3, '#effffb');
    }},
    bolt: { point: [1, -68], light: '#fff07a', paint(c) {
      p(c, 'M-2-50L-14-66L-10-82L-4-70L2-92L6-70L16-80L14-62L4-50Z',
        P.lg(c, 0, -86, 0, -54, '#fffde6', '#e9dcb4', '#a96432'), 1, 3);
      line(c, 'M1-54L-4-66L3-68L1-80', '#ffd24a', 2.6);
    }},
    shade: { point: [2, -66], light: '#c7d0ff', paint(c) {
      P.e(c, ...this.point, 15, 15, null, INK, 8);
      P.e(c, ...this.point, 15, 15, null, '#9aa6d6', 4.4);
      P.e(c, ...this.point, 5, 5, '#2b2450', 1, 2);
      blade(c, ...this.point, .65, .12, '#c6daff');
    }}
  };
  function staff(c, e, look, glow = 0) {
    const shaft = look === 'bolt' ? '#cdbb8a' : look === 'shade' ? '#5a5a86' : '#925236';
    line(c, 'M0 48L0-54', INK, 8.8);
    line(c, 'M0 48L0-54', shaft, 5.2);
    line(c, 'M-1.2 46V-52', '#ffdc9d', 1.65);
    P.rr(c, -4, -53, 8, 10, 2, brass(c, -53, 10), INK, 1.9);
    P.rr(c, -4, 41, 8, 9, 2, brass(c, 41, 9), INK, 1.9);
    P.rr(c, -4, -12, 8, 23, 2, '#6f3b3a', INK, 1.9);
    line(c, 'M-3-9L3-11M-3 10L3 8M-3-39H3M-3-48L3-48', '#f4c56d', 2.1);
    const ornament = STAFF[look] || STAFF.plain;
    ornament.paint(c);
    const a = HV.opts.calm ? .36 : 1;
    P.glow(c, ...ornament.point, 15 + glow * 32 + sin(e.t * 3) * 2, ornament.light, a * (.25 + glow * .54));
    if (glow > .08) blade(c, ...ornament.point, .85 * glow * a, e.t * .8, '#fffad9');
  }
  function hammer(c, e, k) {
    line(c, 'M0 48V-46', INK, 10);
    line(c, 'M0 48V-46', '#ae5737', 6);
    line(c, 'M-1 45V-46', '#ffcf78', 1.7);
    P.rr(c, -5, 42, 10, 8, 2, brass(c, 42, 8), INK, 1.9);
    P.rr(c, -6, -48, 12, 12, 3, brass(c, -48, 12), INK, 2);
    P.rr(c, -25, -74, 50, 30, 6, P.lg(c, 0, -74, 0, -44, '#ffefbe', '#b1c4d3', '#5a5e80', '#383450'), 1, 3.2);
    for (const x of [-25, 16]) {
      P.rr(c, x, -75, 9, 32, 3, brass(c, -75, 32), 1, 2.4);
      P.e(c, x + 4.5, -60, 1.8, 1.8, '#fffbd3', '#945232', 1.1);
    }
    P.rr(c, -12, -71, 24, 24, 6, '#633042', '#ffce79', 1.3);
    P.glyph(c, 'ig', 0, -59, 19, '#ffc16a', 3);
    P.glow(c, 0, -59, 16 + k * 34, '#ff7936', HV.opts.calm ? .19 : .3 + k * .5);
  }

  // ---- からだ ----
  const WINE = ['#e96869', '#ac2d51', '#541e41'];
  const glove = '#734035';
  function hand(c, skin, hold, open) {
    const leather = skin === glove;
    const color = P.lg(c, -6, -6, 5, 9, leather ? '#ca7851' : '#fff1d4', skin, leather ? '#482337' : '#dc8968');
    if (open) {
      p(c, 'M-6-3L-10 2Q-14 7-8 6L-6 5Q-9 15-4 12Q-3 16 1 13Q6 15 6 10Q12 10 8 4L5-4Z', color, 1, 2.35);
      line(c, 'M-4 8V11M0 8L1 12M4 7L6 9', '#9a5553', 1.4);
    } else {
      p(c, 'M-8-3Q-10 8-4 9Q-1 11 1 9Q4 11 6 8Q11 8 9 0Q8-6 4-6Q-7-9-8-3Z', color, 1, 2.45);
      line(c, 'M-1 9L-1 6M5 8L4 5', leather ? '#542238' : '#ba7055', 1.5);
      if (hold) p(c, 'M-8 2Q-13-7-5-7L0-4Q3 0-1 1L-5 0', color, 1, 1.85);
    }
    if (leather) line(c, 'M-2 3L5 2', '#f2b05b', 1.8);
  }
  // 袖の長さが違っても、袖口と握りが離れないよう手首だけを座標移動。
  function arm(c, x, y, rot, len, sl, cuff, skin, hold, open, fabric) {
    P.at(c, x, y, 1, rot, () => {
      P.at(c, 0, 0, [1, len / 47], 0, () => {
        p(c, 'M-10 2C-9-10 7-10 10 1Q10 18 13 35Q0 43-13 35Z', sl, 1, 2.65);
        p(c, 'M5 4Q8 22-10 24L5 24Q6 29-9 32L11 34Z', '#58274535');
        line(c, 'M-6 10L-7 21', '#fff0cd88', 2);
        if (cuff) {
          p(c, 'M-12 29Q0 36 12 29L13 36Q0 42-13 36Z', cuff, INK, 1.8);
          line(c, 'M-11 32Q0 37 11 32', '#fff0a3', 1.55);
        }
      });
      if (fabric) {
        // 外套越しに見える袖。肩の回転に合わせて畳まれた布の縁も動かす。
        p(c, 'M-13 0C-12-11 5-13 11-5Q17 5 17 19L10 18L5 24L-2 21L-13 24Q-15 12-13 0Z',
          P.lg(c, -12, 0, 14, 20, ...fabric), 1, 2.3);
        line(c, 'M-11 7L-10 20L-2 17L5 20L10 15L14 16', '#ffce64', 1.8);
        blade(c, 1, 8, .64, 0, '#fff3b0');
        P.e(c, -5, 12, 1.05, 1.05, '#ffeb8d');
        P.e(c, 8, 5, 1.35, 1.35, '#fff2ae');
      }
      if (hold) hold(c, len);
      P.at(c, 0, len - 2, skin === glove ? 1.14 : 1, 0, () => hand(c, skin, hold, open));
    });
  }
  function boots(c, e, o) {
    const w = e.walk ? sin(e.t * 11) * 7 : 0, b = o.boot || ['#ab6241', '#56253a'];
    pair(c, side => {
      if (e.cover) c.translate(side === 1 ? 2.5 : 1, 0);
      if (e.walk) c.translate(-w, -Math.max(0, w * side));
      c.translate(14, 0);
      p(c, 'M-9-40H8L9-22L-9-22Z', o.sock || '#f6e7cf', 1, 2.5);
      p(c, 'M-10-27L10-28L11-13Q24-12 22-1Q22 2 18 2H-9Q-13-2-11-12Z', P.lg(c, -8, -28, 8, 1, b[1], b[0], b[1]), 1, 2.8);
      p(c, 'M-11-29L11-29L10-22L-11-23Z', b[0], INK, 1.95);
      line(c, 'M-10-24L10-23M-10-15L10-19', '#efb263', 2.2);
      line(c, 'M-9-1H20', '#311834', 3.5);
      P.rr(c, 1, -20, 6, 5, 1, '#ffc950', '#793c28', 1.4);
      P.e(c, 13, -8, 3.8, 1.35, '#ffdfaf', null, 0, .25);
    });
  }
  function satchel(c) {
    P.at(c, -24, -54, 1, .16, () => {
      P.rr(c, -12, -7, 24, 21, 4, P.lg(c, 0, -7, 0, 13, '#bf6d38', '#693334'), 1, 2.3);
      p(c, 'M-13-7Q0-10 13-7V1L0 6L-13 2Z', '#ae5737', 1, 2);
      line(c, 'M-10-5H8M-10 4L-10 9', '#ffd988', 1.3);
      P.rr(c, -3, 0, 6, 8, 1, brass(c, 0, 8), '#6b2f33', 1.45);
    });
  }
  function tagAtWrist(c) {
      P.rr(c, -16, -16, 32, 30, 3, '#586390', 1, 2.7);
      P.rr(c, -12, -12, 24, 22, 2, '#f4e5cc', '#c38c62', 1.2);
      line(c, 'M-8-7H7M-8-3H4M-8 1H7', '#8991aa', 1.7);
      p(c, 'M9-15V17L5 14L1 17V-15Z', '#989ac0', INK, 1.5);
  }
  function mantle(c, e, o, W, br) {
    const cold = o.seed === 3, lotta = o.seed === 2, blue = e.robe === 'seven';
    P.at(c, 0, -br * .55, 1, 0, () => {
      p(c, 'M-24-106Q0-116 24-106C36-100 41-84 50-79L42-72L34-73L27-68L14-91Q0-84-14-91L-26-68L-35-73L-41-72L-50-79C-41-84-36-100-24-106Z', P.lg(c, -39, -106, 35, -70, ...W), 1, 2.8);
      pair(c, () => {
        p(c, 'M16-96L30-74L43-77L32-82Z', '#3417374d');
        line(c, 'M17-94Q23-83 28-72L35-76L41-75L46-79', '#ffda75', 2.3);
        blade(c, 33, -86, .48, .15, '#ffeb9b');
        if (e.robe === 'moss') p(c, 'M30-73Q44-79 42-93Q31-89 30-73Z', '#bed872', INK, 1.6);
      });
      // タグを留める盾と、襟の着こなし。
      const collar = cold ? '#bccbe3' : lotta ? '#298585' : o.collar || '#fff4d4';
      p(c, 'M-23-107L-7-106L0-94L-15-81Z M23-107L7-106L0-94L15-81Z', '#fff4d5', 1, 2);
      p(c, 'M-29-109Q0-97 29-109L27-99Q0-87-27-99Z', P.lg(c, -20, -104, 18, -98, P.mix(collar, '#fff2c7', .54), collar, P.mix(collar, '#622044', .36)), 1, 2.4);
      line(c, 'M-24-103Q-9-96 3-98M15-99L22-102', '#fff7c3', 1.65);
      P.crest(c, 0, -93, .78);
      // 三人の襟を留める小さな留め石。主役の上着には耳元をかすめる羽根の刺繡。
      if (o.lead) {
        const col = cold ? '#bfdbff' : lotta ? '#ffac48' : '#67e2b2';
        gem(c, 0, -89, 5.8, col, cold ? '#433570' : lotta ? '#b64236' : '#25546e');
        if (o.seed === 1) {
          p(c, 'M-6-91Q-23-95-28-89L-19-88L-21-85L-14-85L-16-81Q-9-81-6-91Z', '#ffe4a6', '#7a393f', 1.4);
          line(c, 'M-7-90L-20-89', '#ce8448', 1.4);
        }
      }
      if (blue) for (let i = 0; i < 7; i++) {
        P.at(c, (i - 3) * 5, -79 + Math.abs(i - 3), .43, 0, () => p(c, 'M-4 5V-4L0-11L4-4V5Z', '#f8d977', '#793a3b', 1.8));
      }
    });
  }
  function leftArm(c, e, o, br, fabric) {
    const lotta = o.seed === 2, nils = o.seed === 3;
    const shy = e.mood === 'shy' || e.mood === 'sad' || e.mood === 'cry' || e.mood === 'worry';
    const thinking = e.mood === 'think', hurt = lotta && e.s && e.s.hurt;
    const y = -93 - br * .65;
    const sl = P.lg(c, -13, 15, 14, 26, '#fff9dd', '#f4e1b9', '#c49589');
    const sk = lotta && !hurt ? glove : o.skin;
    if (thinking || shy || hurt || (nils && e.cover)) {
      // 腕をたたむ。持ち物は肘と同じ曲線で顔の下におさめる。
      P.at(c, -28, y, 1, 0, () => {
        p(c, 'M-6-2C-15 8-16 28-3 27Q8 26 12 12L9-3Z', sl, INK, 2.8);
        const a = thinking && !nils ? -2.66 : -2.23;
        arm(c, -2, 20, a, thinking ? 32 : 27, sl, '#b67546', sk, nils ? cc => P.at(cc, -2, 27, .89, -a + .08, () => tagAtWrist(cc)) : null);
        if (hurt) line(c, 'M14 3L19 5L16 7L21 9', '#b43838', 2.15);
      });
      return;
    }
    const swg = e.walk ? sin(e.t * 11) * .3 : 0;
    const wow = e.mood === 'wow', laugh = e.mood === 'laugh' || (lotta && e.mood === 'happy');
    const a = wow ? 1.17 : laugh ? 1.4 : (e.cover && o.seed === 1 ? .92 : .3 + (o.armL || 0));
    arm(c, -25, y, a + swg + sin(e.t * 2) * .026 + (e.cast || 0) * .42,
      46, sl, '#b67546', sk, o.holdL && (cc => o.holdL(cc, e)), !o.holdL && (wow || laugh || e.cover), fabric);
  }
  const MOSS = ['#9fbe76', '#3a7857', '#1f3844'];
  const TABI = ['#629a9b', '#355779', '#2c2044'];
  const fabricOf = (e, o) => e.robe === 'none' ? null : e.robe === 'moss' ? MOSS : e.robe === 'tabi' ? TABI : o.cape || WINE;
  // 学院の制服。重なりは後ろ裾、足、胴、肩、手首、留め具の順。
  const breath = (e, seed) => sin((e.t || 0) * 2.1 + seed) * 1.3 + (e.mood === 'wow' ? 3 : e.mood === 'cry' ? -2 : 0);
  function pupil(c, e, o) {
    const br = breath(e, o.seed);
    const W = fabricOf(e, o);
    const sway = sin(e.t * 1.5 + o.seed) * 2.4, plain = e.robe === 'none';
    if (!plain) {
      c.save();
      c.transform(1, 0, (sway + (e.cover ? 7 : 0)) * .012, 1, sway, 0);
      p(c, 'M-26-103C-61-88-42-39-61-20Q-44-12-34-17Q-21-8 0-16Q21-8 34-17Q46-11 61-20C43-40 61-88 26-103Z', P.lg(c, 0, -99, 0, -10, W[2], W[1], W[2]), 1, 3);
      pair(c, () => {
        p(c, 'M40-76L45-37L55-21Q43-14 32-26Z', W[0] + '73');
        p(c, 'M36-59Q38-27 46-17L31-14Z', '#2f174969');
        line(c, 'M20-18Q32-20 34-22Q43-17 56-22', '#eeb95a', 2.35);
        blade(c, 42, -33, .53, 0, '#ffe395');
      });
      c.restore();
    }
    boots(c, e, o);
    if (o.skirt) {
      p(c, 'M-24-62Q0-68 24-62L36-34Q0-24-36-34Z', P.lg(c, -30, 0, 30, 0, '#726187', o.skirt, '#322445'), 1, 2.8);
      p(c, 'M-21-50L-26-33L-17-32Z M-6-46L-9-31H-3Z M13-50L10-31L19-32Z', '#201d395e');
      line(c, 'M-31-37Q0-30 31-37', '#efbd69', 1.7);
    } else {
      p(c, 'M-22-58H22L25-30L3-30L0-40L-3-30L-25-30Z', P.lg(c, 0, -50, 0, -30, '#2a213c', o.pants || '#4a4668'), 1, 2.8);
      line(c, 'M-22-33H-5M5-33H22', '#9185ad', 1.6);
    }
    p(c, 'M-23-104Q0-113 23-104L25-59L30-47L15-40L0-46L-15-40L-30-47L-25-59Z', P.lg(c, -23, -82, 23, -56, '#fffdf3', '#f4dfb9', '#bf9692'), 1, 2.6);
    line(c, 'M0-97V-62M-20-75L-13-62M18-70L14-64', '#b78969', 1.55);
    if (plain) {
      p(c, 'M-24-104L-11-106L-5-53L-15-43L-30-46ZM24-104L11-106L5-53L15-43L30-46Z', P.lg(c, -25, -93, 22, -54, '#a6c963', '#367763', '#283b3c'), 1, 2.55);
      line(c, 'M-12-85L-10-63M12-85L10-63', '#ffe293', 2);
      p(c, 'M-23-108Q0-99 21-108L15-95L4-90L11-75L-3-76L-4-91L-15-96Z', brass(c, -108, 35), 1, 2.6);
      line(c, 'M-17-101L0-96L14-101', '#fff1b9', 1.7);
    } else {
      P.e(c, 0, -74, 2.3, 2.3, '#ffdc78', '#99533a', 1.4);
      if (o.seed === 1) {
        line(c, 'M-22-58L19-96', '#572438', 8);
        line(c, 'M-22-58L19-96', '#bc7142', 5.1);
        line(c, 'M-22-58L19-96', '#ffe088', 1.4);
      }
    }
    p(c, 'M-26-61Q0-53 26-61L27-52Q0-44-27-52Z', '#80402d', 1, 2.4);
    line(c, 'M-24-58Q0-51 24-58', '#ea964d', 1.6);
    P.rr(c, -7, -59, 14, 12, 2, brass(c, -59, 12), 1, 1.9);
    P.rr(c, -3, -56, 6, 6, 1, '#763d2c');
    if (o.seed === 1 && !plain) satchel(c);
    if (!plain) mantle(c, e, o, W, br);
    leftArm(c, e, o, br, W);
    return br;
  }
  // 手首と杖を一体で回す。村では素手が魔法の出発点。
  function wrist(cast, cover, hammer, br) {
    const a = -.51 - cast * 1.52 - (cover ? .33 : 0), r = .125 + cast * .4 + (cover ? .19 : 0) + (hammer ? .195 * (1 - cast) : 0);
    const lift = -.5 * br * (1 - cast);
    return {a, r, lift, x: 26 - sin(a) * 44, y: -94 + lift + Math.cos(a) * 44};
  }
  C.tip = e => {
    const mallet = e.kind === 'lotta', empty = e.staff === 'none';
    // 舞台で補間中の腕・呼吸を参照し、ためている間も手元の文字が離れないようにする。
    const pose = e._o || e, seed = mallet ? 2 : e.kind === 'nils' ? 3 : 1;
    const q = wrist(pose.cast || 0, !!pose.cover && seed !== 3, mallet, breath(pose, seed));
    const [u, v] = mallet ? [0, -59] : empty ? [0, 0] : (STAFF[e.staff] || STAFF.plain).point;
    return {x: q.x + u * Math.cos(q.r) - v * sin(q.r), y: q.y + u * sin(q.r) + v * Math.cos(q.r)};
  };
  function rightArm(c, e, o, br) {
    const k = e.cast || 0, lotta = o.seed === 2;
    const q = wrist(k, e.cover && o.seed !== 3, lotta, br);
    c.save();
    c.translate(0, q.lift);
    arm(c, 26, -94, q.a, 46, P.lg(c, -13, 10, 13, 31, '#fff9dd', '#f4e1b9', '#ba897c'), '#c98a49', lotta ? glove : o.skin,
      o.staff === false || e.staff === 'none' ? null : cc => P.at(cc, 0, 44, 1, q.r - q.a,
        () => lotta ? hammer(cc, e, k) : staff(cc, e, e.staff || o.staffLook || 'plain', k)),
      e.staff === 'none' && k > .5, fabricOf(e, o));
    c.restore();
  }
  const tilts = {think: .115, worry: -.062, angry: -.038, shy: .12, wow: -.115, calm: .035, sad: .066, cry: .075, smug: -.068, laugh: -.087, happy: .05};
  function head(c, e, o, y, f) {
    const sleepy = e.sleep || e.mood === 'sleepy', wow = e.mood === 'wow', quiet = sleepy || e.mood === 'sad' || e.mood === 'cry';
    const intensity = o.seed === 3 ? .68 : o.seed === 2 ? 1.22 : 1;
    const tilt = ((sleepy ? .15 : tilts[e.mood] || 0) + sin(e.t * 1.3 + o.seed) * .018 +
      (e.talk ? sin(e.t * 6) * .023 : 0) + (e.cast || 0) * .056) * intensity;
    P.at(c, (e.look || 0) * 2.3 + (wow ? -4 : 0), y + (quiet ? 3 : 0) - (e.talk ? sin(e.t * 6) : 0), o.hs || 1, tilt, f);
  }
  const shine = (c, d, col, w) => line(c, d, col, w || 4);

  // ================ 三人 ================
  // 後ろ髪 → 地肌と目 → 前髪 → 眉。毛先の形と額に落ちる影で同じ経路を使う。
  const FIN = {
    seed: 1, lead: true, skin: '#ffdfb8', skin1: '#fff7dd',
    eye: ['#173547', '#108579', '#aff969'], brow: '#633021', hairS: '#5a3626',
    pants: '#424768', collar: '#f2b13b',
    locks: 'M-59-13Q-69-18-68-27Q-61-23-55-33Q-50-52-39-56L-46-62Q-34-61-26-65Q6-75 32-61L34-67Q52-60 54-42Q57-30 65-36Q67-26 60-19Q57-9 65-6L55-4Q51 11 43 17L43-2Q39-4 40-14Q36-16 30-14Q31-31 19-35Q22-18 4-10Q10-20 4-31Q-4-15-21-12L-13-22Q-27-18-39-18Q-34-20-33-27Q-43-16-42 11L-48 6L-50 18Q-59 11-56-2Q-61 0-66-2Q-61-5-59-13Z'
  };
  const LOTTA = {
    seed: 2, lead: true, skin: '#ea9e70', skin1: '#ffc692',
    eye: ['#592037', '#d95b2f', '#ffda4b'], brow: '#913222', browW: 2.3, hairS: '#7a241c',
    skirt: '#453b63', girl: 1, blush: .6, blushC: '#dc3e38', collar: '#5a8f8a',
    boot: ['#936154', '#40293b'], sock: '#ffc451', armL: .18, crease: '#8a3a2a',
    locks: 'M-55 4C-63-41-38-64-6-65C37-69 61-39 55 3L51 0Q54 10 47 21Q46 15 42 11Q37 1 40-14L35-10Q21-17 19-30Q19-16 4-13Q8-20 0-27Q-8-16-23-14L-18-20Q-23-17-33-17L-30-22Q-40-14-40 1Q-39 11-49 19L-50 6Z'
  };
  const NILS = {
    seed: 3, lead: true, skin: '#ffe2d5', skin1: '#fff7e9',
    eye: ['#312a66', '#7d70c7', '#9fe8ff'], brow: '#665993', browW: 1.55, hairS: '#6a648c',
    pants: '#52537b', collar: '#b9c4dc', cape: ['#e19ba3', '#985678', '#513053'],
    blush: .32, mouthS: .8, boot: ['#7e6572', '#3d3458'], staffLook: 'plain', armL: -.18,
    holdL: cc => P.at(cc, 0, 44, 1, -.3, () => tagAtWrist(cc)),
    locks: 'M-56 10C-66-25-49-61-7-64Q19-69 36-51Q53-50 58-19Q63-4 57 7Q58 24 47 34Q49 17 42-2Q42 16 29 28Q33 9 23-9L27-7Q23-17 14-25Q7-16-18-13L-10-22Q-28-16-36-15Q-32-16-30-24Q-42-6-44 5L-46 1L-44 23Q-51 18-55 1Z'
  };
  function sweat(c, e) {
    if (e.mood !== 'worry' && !e.sweat) return;
    P.at(c, 46, -19 + sin(e.t * 3.8) * 1.5, 1, 0, () => {
      p(c, 'M0-6Q-9 6 0 9Q9 6 0-6Z', '#bfe8ff', '#3f5e8a', 1.7);
      P.e(c, -1, 2, 1.2, 2.6, '#fff');
    });
  }
  function breeze(e, seed) {
    if (e.s && e.s.stone) return 0;
    const mild = HV.opts.calm || e.mood === 'sad' || e.sleep;
    return (mild ? .32 : 1) * ((e.walk ? .95 * sin(e.t * 11) : 0) +
      sin(e.t * 2.4 + seed) * .65 + sin(e.t * 1.22) * .41 + (e.cast || 0) * 1.4);
  }
  // フィン。目を引く二束のくせ毛、頬に散る小さなそばかす。
  C.fin = (c, e) => {
    const o = e.robe === 'seven' ? {...FIN, cape: ['#737ac2', '#4e4f93', '#2a265a']} : FIN;
    const br = pupil(c, e, o), wind = breeze(e, 1);
    head(c, e, o, -148 - br, () => {
      p(c, 'M-54-19Q-60-59-18-62Q41-71 54-33Q65-17 57 6L61 14L54 13Q54 29 39 35L41 27Q35 41 16 41L-19 40Q-32 40-41 29L-39 36Q-52 32-54 16L-59 20Q-64 8-58-5Z', P.lg(c, 0, -43, 0, 37, '#93432b', '#53232c', '#30172e'), 1, 3.15);
      line(c, 'M-49 17Q-48 24-43 26M51 15Q50 23 45 27', '#b26144', 1.8);
      headBase(c, e, o); face(c, e, o);
      pair(c, () => {
        P.e(c, 11.6, 18, 1, 1.2, '#b25d44');
        P.e(c, 16, 20.5, 1.25, 1.25, '#bd6e49');
        P.e(c, 20, 19, .98, 1, '#b25d44');
      });
      P.at(c, -7, -61, 1, .07 * wind, () => {
        p(c, 'M-5 0C-21-12-9-29 8-28Q-1-21 5-11Q16-29 38-17Q24-16 21 2Z',
          P.lg(c, 2, -28, 12, 2, '#e9924d', '#954931', '#54243a'), 1, 3);
        line(c, 'M-8-12Q-9-19-2-23M14-13L21-17', '#ffe3a3', 2.1);
      });
      c.save(); c.rotate(.014 * wind);
      p(c, o.locks, P.rg(c, -20, -61, 0, 88, '#f4b469', '#ac5935', '#572635'), '#3a1c2b', 3);
      // 逆光の細いふちと、上へはねるくせ毛から続く大きな房。
      p(c, 'M-55-33Q-45-48-34-47Q-42-42-43-35L-39-38L-42-32Q-35-38-25-40Q-35-36-42-26Q-51-21-59-27L-52-27Z M-31-19Q-26-32-11-44Q-17-32-31-19Z M-13-22Q-4-33-3-47Q6-39-13-22Z M19-53Q29-38 37-40Q32-48 19-53Z M49-49L48-29Q54-24 61-29Q50-20 50-12L45-26L39-24Q42-35 35-39L46-34Z', '#4d203077');
      p(c, 'M-53-38Q-42-60-24-61L-31-56Q-22-61-12-58L-21-55L-27-48L-27-52L-36-47L-35-51L-44-46L-42-49Z M-16-50L-11-55L-5-54L-12-47Z M12-60Q29-61 42-49Q31-54 27-52L30-54L16-55Z', '#ffca79cd');
      line(c, 'M-46-44L-41-49M-33-54Q-28-57-23-57M-14-54L-12-55M17-58L22-57', '#fff1b1', 2.45);
      line(c, 'M-52-8Q-53-16-48-21M-30-28Q-18-34-17-43M11-49Q21-43 19-34M41-31Q43-23 49-17M26-37L33-28', '#682934', 1.7);
      line(c, 'M-53-12L-51-16M-37-30L-34-32M1-40L3-45M19-42L23-38M52-24L56-25', '#e5905e', 1.9);
      c.restore();
      brows(c, e, o); sweat(c, e);
    });
    rightArm(c, e, o, br);
  };
  // ロッタ。前髪を止める青緑の帯と、金床の火花のような二つ結び。
  function tail(c, e, side, wind) {
    const flip = side > 0 ? 1 : -1;
    P.at(c, side * 46, -173 + sin(e.t * 2.1 + 2), [flip, 1], (wind * .082 + (e.walk ? -.08 : 0)) * side, () => {
      p(c, 'M-8 1C9-25 44-27 51-2C59 20 39 41 54 52Q48 57 39 52Q42 65 18 71Q24 59 15 51Q14 63 0 62Q5 49 0 39C-9 26-9 19-8 1Z',
        P.lg(c, 9, -15, 33, 66, '#ffbe62', '#f96634', '#cc2c3b', '#8c2242'), '#661c38', 3.15);
      p(c, 'M9 2Q27-15 39 2Q48 17 36 38L37 28Q25 44 29 58Q21 52 24 34L16 41Q21 22 13 14Q24 16 22 7Z', '#ff8547');
      p(c, 'M39-2Q49 5 42 22Q36 38 42 45Q36 44 35 39Q31 47 34 55Q28 51 29 38Q43 12 39-2Z M7 25Q23 39 13 52Q12 40 7 37Z', '#93203b85');
      p(c, 'M8-8Q27-21 41-8Q47-1 47 5L40 0L42 4L33 0L34-5Q25-8 21-4L21-8Z', '#ffe59d');
      line(c, 'M24-10Q32-11 37-6M42 7L42 11M9 4Q16 1 20 2', '#fff7c0', 2);
      line(c, 'M13 10Q26 21 19 34M33 12L32 21M27 46L27 53M45 30L45 36', '#ffbc68', 1.9);
    });
  }
  C.lotta = (c, e) => {
    const o = LOTTA, wind = breeze(e, 2);
    tail(c, e, -1, wind); tail(c, e, 1, -wind + .44);
    const br = pupil(c, e, o);
    head(c, e, o, -147 - br, () => {
      p(c, 'M-52 4C-60-30-46-62 0-62C46-62 60-30 52 4C50 18 44 26 38 28L-38 28C-44 26-50 18-52 4Z', '#ae2a3c', 1, 3);
      headBase(c, e, o); face(c, e, o);
      line(c, 'M25 28l10-3M27 32l10-4', '#723137cc', 2.35);
      c.save(); c.rotate(.012 * wind);
      p(c, o.locks, P.rg(c, -19, -57, 0, 84, '#ffc660', '#fc6537', '#b32940'), '#681935', 3.05);
      p(c, 'M-41-7Q-51-10-45-20L-48-19L-43-33L-37-26Z M-7-47Q-8-28-25-21L-15-22L-17-17Q0-28-7-47Z M12-18Q10-32 4-40Q21-33 12-18 M26-38Q26-21 35-17L35-25L41-19L36-33Z M45-20Q54-14 48 4L43-7Z', '#9e254075');
      p(c, 'M-44-43Q-37-56-17-59L-18-56L-9-60L-5-55L-15-51L-14-55L-26-48L-25-52L-35-46L-34-50Z M4-57Q23-61 36-44L26-47L26-50L18-49L17-53L7-52Z', '#ffe492');
      line(c, 'M-36-48L-32-51M-23-56L-18-57M12-56L17-55M20-27L23-23M-31-24L-28-27M-44-21L-45-17', '#ffedaa', 2.35);
      line(c, 'M-22-27L-19-32M7-30L10-24M32-30Q36-28 36-22M44-11L45-6', '#92253c', 1.65);
      c.restore();
      p(c, 'M-54-20C-40-37 40-37 54-20L53-30C38-49-38-49-53-30Z',
        P.lg(c, -53, -39, 53, -25, '#24787e', '#75e3bf', '#2c888c', '#193d58'), 1, 2.65);
      line(c, 'M-48-30Q-8-49 47-30', '#ffe499', 1.8);
      pair(c, () => {
        p(c, 'M46-28L56-43L59-31L66-28L55-17Z', '#347f80', 1, 2.4);
        line(c, 'M50-25L57-32', '#ffe595', 1.9);
        gem(c, 50, -24, 7.2, '#ff9d32', '#952541');
        blade(c, 54, -18, .43, 0, '#fff6b2');
      });
      brows(c, e, o); sweat(c, e);
    });
    rightArm(c, e, o, br);
  };
  // ニルス。右目にかかる銀の前髪。顔の左右で長さの異なる後れ毛。
  C.nils = (c, e) => {
    const o = NILS, br = pupil(c, e, o), wind = breeze(e, 3);
    head(c, e, o, -148 - br, () => {
      p(c, 'M-55-6C-62-30-46-62 0-62C46-62 62-30 55-4Q58 26 47 42L43 34L36 45Q30 38 24 36L-27 34Q-32 43-44 44L-41 36Q-50 34-54 23L-55 32Q-61 22-55-6Z',
        P.lg(c, -36, -44, 6, 46, '#fcfaff', '#b0acd7', '#6b598e'), '#43325b', 3);
      line(c, 'M-51 19L-48 28M49 15L45 24', '#d3d2eb', 2.2);
      headBase(c, e, o); face(c, e, o);
      c.save(); c.rotate(wind * .016);
      p(c, o.locks, P.rg(c, -23, -56, 2, 88, '#fffef7', '#edeefa', '#aba7d6'), '#46335d', 3.15);
      p(c, 'M-51-16Q-51-31-35-42Q-44-29-44-17L-38-26Q-40-18-46-8L-47-12L-50-2Z M-28-23Q-13-28-7-45Q-4-33-18-25L-16-29Z M-5-19Q3-30 1-48Q12-34-5-19Z M30-12Q28-31 17-40Q35-33 37-14L39-18L36 8L34-9L31-4Z M45-32Q57-19 51-4L53 3L50 16Q48 3 43-9Z', '#7c79b35c');
      p(c, 'M-46-34Q-29-56 0-59L-7-53L1-54Q-9-45-23-43L-19-49L-37-39L-35-43Z M8-57Q23-59 35-46L26-47L28-44L17-48L18-51Z M37-39Q47-35 47-21L40-32L41-28Z', '#fffef5');
      line(c, 'M-50-17Q-46-31-31-40M-26-32L-17-40M-13-26Q-2-35-1-46M12-43Q29-34 32-14M41-41Q52-34 54-18M49-4L50 8', '#837db7', 1.55);
      line(c, 'M-49-32Q-41-51-20-56M10-56L16-54M-4-38L-6-31M31-33Q39-23 37-14M51-27L53-20', '#fff', 2.9);
      line(c, 'M-48-16L-43-22M-29-29L-21-34M31-20L33-12M47-9L48-5', '#c2e6fc', 2.3);
      c.restore();
      brows(c, e, o); sweat(c, e);
    });
    rightArm(c, e, o, br);
  };
  // アクセル：前髪に命をかける名門の子
  C.axel = (c, e) => {
    const o = { seed: 4, skin: '#ffe2cc', skin1: '#fff6ea', eye: ['#1d3a6e', '#3f82c8', '#aee6ff'], brow: '#b98a2c', hairS: '#8a6420', pants: '#3f3a5e', collar: '#ffffff', staffLook: 'fire' }, br = pupil(c, e, o), g = cc => P.lg(cc, -30, -80, 30, 10, '#fff0a8', '#f1c04a', '#b9812a');
    p(c, 'M-16-108Q-8-88 0-100Q8-88 16-108Q0-98-16-108Z', '#fff', 1, 2.400);
    head(c, e, o, -148 - br, () => {
      p(c, 'M-52 2C-58-30-44-58 0-58C44-58 58-30 52 2C50 16 44 24 38 28L-38 28C-44 24-50 16-52 2Z', '#b9812a', 1, 3); headBase(c, e, o); face(c, e, o);
      const wet = e.wet;
      if (wet) p(c, 'M-53 6C-58-32-42-60 0-60C42-60 58-32 53 6C48 4 46-6 44-14C42 6 40 18 34 22C32 6 30-6 24-16C20 4 14 14 6 18C6 2 0-12-6-20C-10 0-18 10-26 14C-26 0-28-10-32-18C-38-6-44 2-53 6Z', g(c), 1, 3.200);
      else P.at(c, 0, 0, 1, .018 * sin(e.t * 1.88), () => { p(c, 'M-53 6C-58-28-44-58-6-60C36-62 58-32 53 6C48-2 46-10 44-18C30-20 0-24-20-26C-34-20-42-8-53 6Z', g(c), 1, 3.200); p(c, 'M-44-30C-58-62-34-96 10-96C46-96 60-70 46-54C38-44 22-46 20-58C19-66 28-70 32-65C16-52-14-34-44-30Z', g(c), 1, 3.200); shine(c, 'M-36-48C-38-68-20-84 4-86', 'rgba(255,255,240,.85)', 5); shine(c, 'M18-84C34-82 44-74 44-66', 'rgba(255,255,240,.6)', 4);
        p(c, 'M-37-35Q-22-39 3-62L-6-48L10-57Q-11-38-37-35 M16-53Q13-69 31-73Q23-64 23-56Z', '#bc612e85');
        line(c, 'M-31-53Q-22-75 6-77M-20-48L-11-55M17-78Q31-78 36-73', '#dc8a2a', 1.8);
        blade(c, -25, -73, .92, .16, '#fffce9');
      });
    });
    rightArm(c, e, o, br);
  };
  // 同級生の髪の房。遠目でも見分けられるよう耳の位置と前髪の分け方を変える。
  function silk(c, d, hair, shine, shadow, glint) {
    p(c, d, P.rg(c, -20, -54, 0, 85, shine, hair, shadow), 1, 3);
    c.save(); c.clip(P.path(d));
    p(c, 'M-51-34Q-39-51-31-48L-35-44L-25-46L-31-40L-33-42L-43-36L-43-40Z M-25-49L-9-56L-13-50L-24-44Z M7-54Q21-56 39-40L21-45L23-48L14-47Z', P.a(glint, .77));
    p(c, 'M-50-11Q-51-34-35-35Q-46-28-50-11 M-32-15Q-20-25-19-42Q-15-24-32-15 M8-21Q17-29 11-43Q25-27 8-21 M44-4Q49-28 30-38Q52-34 44-4', P.a(shadow, .55));
    line(c, 'M-42-44L-37-46M-21-50L-15-53M21-49L26-48', glint, 2.3);
    c.restore();
  }
  const extra = (seed, hair, skin, girl) => {
    const shade = P.mix(hair, '#200a20', .5);
    const o = {seed, skin, skin1: P.mix(skin, '#fffaf0', .64),
      eye: girl ? ['#4a2a4e', '#9a5a94', '#ffc6d8'] : ['#33302a', '#7a6a4a', '#e6d9a2'],
      brow: shade, hairS: shade, girl, skirt: girl ? '#4b5a78' : null, staff: false};
    return (c, e) => {
      const br = pupil(c, e, o);
      head(c, e, o, -147 - br, () => {
        const back = girl
          ? 'M-54 4C-62-30-46-62 0-62C46-62 62-30 54 4Q64 45 44 57L45 38L31 31H-31L-45 38L-44 57Q-64 45-54 4Z'
          : 'M-53 4C-60-30-46-62 0-62C46-62 60-30 53 4C51 18 46 28 38 32L-38 32C-46 28-51 18-53 4Z';
        p(c, back, P.lg(c, 0, -15, 0, 55, shade, hair), 1, 3);
        headBase(c, e, o); face(c, e, o);
        const d = seed === 5
          ? 'M-55 8C-62-30-46-64 0-64C46-64 62-30 55 8L50 4L45 23L40-22L26-16L18-20L16-16L-18-15L-19-23L-24-16L-40-22L-46 16Z'
          : seed === 7
          ? 'M-55 4Q-63-58-1-61Q64-64 55 5L46 23L43-16Q24-22 20-32Q21-18 13-12L10-21Q0-13-12-14L-8-20Q-18-13-33-15L-34-21Q-44-17-47 15Z'
          : 'M-54 6Q-56-27-46-42L-51-53L-37-51Q-22-65-11-64L-4-78L2-66Q36-69 50-40L59-42L54-27L56 8Q43 1 42-19Q23-15 12-27Q7-17-2-14L-1-22Q-13-11-34-14Q-43-7-46 8Z';
        silk(c, d, hair, P.mix(hair, '#ffffff', .47), shade, '#ffefc9');
        if (seed === 5) {
          gem(c, -42, -20, 6.3, '#50d6ce', '#2a608e');
          pair(c, side => P.at(c, 46, 22, 1, sin(e.t * 2) * .047 * side, () => {
            for (let y = 0; y < 28; y += 9) P.e(c, 0, y, 8, 6.9, hair, shade, 1.8, .45);
            p(c, 'M-4 29L-7 43L0 40L5 44L3 29Z', hair, 1, 2.1);
            line(c, 'M-6 28H6', '#f7ca61', 3.7);
          }));
        }
        if (seed === 7) P.flowers(c, 42, 43, -32, -31, ['#fffbd5'], 4, 1, 8);
      });
      rightArm(c, e, o, br);
    };
  };
  C.pupilA = extra(5, '#4a6a9a', '#ffe0c8', 1);
  C.pupilB = extra(6, '#6a4a8a', '#e8b890', 0);
  C.pupilC = extra(7, '#c88a9a', '#ffe6d6', 1);

  // ================ 大人 ================
  function gown(c, e, o) {
    const br = sin(e.t * 1.8 + o.seed) * 1.4, h = o.h || 150, f = o.f || 54;
    const sw = sin(e.t * 1.3) * 1.8, G = o.gown;
    if (o.behind) o.behind(c, e, br);
    pair(c, () => {
      p(c, 'M6-13Q24-16 32-4Q32 3 20 2H6Z', o.shoe || '#70403a', 1, 2.6);
      line(c, 'M20-8L24-7', '#e1b16f', 1.8);
    });
    // 衣のひだ、裾の縁取り。基準幅に正規化し、身長方向の伸縮は胴だけ。
    c.save();
    c.transform(f / 50, 0, sw / h, (h + br) / 140, sw, 0);
    const d = o.w >= 38 ? 'M-40-140Q0-148 40-140Q52-91 50-8Q0 4-50-8Q-52-91-40-140Z'
      : 'M-31-140Q0-148 31-140Q32-84 50-8Q0 4-50-8Q-32-84-31-140Z';
    p(c, d, P.lg(c, -48, -98, 49, -70, P.mix(G, '#ffdca6', .39), G, P.mix(G, '#170c36', .55)), 1, 3);
    pair(c, () => {
      p(c, 'M29-77L44-12L34-9L31-46L29-32L24-16Z', '#2e16392b');
      p(c, 'M19-103Q39-89 35-54L25-67L17-65Z', '#2a153534');
      line(c, 'M20-7L45-12', o.cuff || '#efbd65', 2.1);
      line(c, 'M32-12L28-12M28-66L32-58', '#ffe7b448', 2.3);
    });
    c.restore();
    if (o.front) o.front(c, h, br, f, sw);
    return br;
  }
  const garm = (c, e, o, side, rot, len, hold) => {
    const shoulder = (o.h || 150) - 12;
    const talk = e.talk ? sin(e.t * 5.3) * .052 : 0;
    const gesture = (e.mood === 'wow' || e.mood === 'happy') && !hold && o.seed !== 10 ? .38 : 0;
    const sleeve = P.lg(c, -10, 0, 12, 0, P.mix(o.gown, '#ffefc2', .23), o.gown, P.mix(o.gown, '#1e1034', .34));
    const x = side * ((o.w || 34) - 6);
    const broad = o.seed === 13, stretch = broad ? 1.28 : 1;
    P.at(c, x, -shoulder, [stretch, 1], 0,
      () => arm(c, 0, 0, rot - side * (gesture + talk), len || 62, sleeve, o.cuff || '#e6bb62', o.skin, hold, !hold && gesture));
  };
  function tabs(c, x, y, cols) {
    P.at(c, x, y, 1, 0, () => {
      p(c, 'M0 0L-8 19L-14 15L-15 22L-19 18L-7-3Z', cols[1], 1, 1.8);
      p(c, 'M0 0L3 19L-2 15L-6 19L-7-2Z', cols[0], 1, 1.8);
      gem(c, -4, 0, 6.8, cols[0], cols[1]);
    });
  }
  // モルテン先生。丸眼鏡と毛織のマフラー。手のパンは台本が noBun で隠す。
  const MORTEN = {
    seed: 8, h: 168, w: 32, f: 48, gown: '#45765d', skin: '#ffdcc0', skin1: '#fff4d6',
    eye: ['#3f2730', '#805031', '#fabc65'], eyeS: .89, brow: '#87603d', browW: 3,
    hairS: '#7a6640', hs: .96, blush: .4, mouthS: .95,
    front: c => {
      p(c, 'M-14-168L-16-14Q0-10 16-14L14-168Z', P.lg(c, -17, 0, 17, 0, '#dabf88', '#fff1cf', '#d7ad76'), 1, 2.4);
      p(c, 'M-30-161L-16-116L-35-133L-28-134L-39-157Z M30-161L16-116L35-133L28-134L39-157Z', '#86a86b', 1, 2);
      for (let i = 0; i < 5; i++) P.e(c, 0, -127 + i * 18, 2.7, 2.7, '#dea84f', '#894528', 1.6);
      p(c, 'M-40-102Q0-96 39-102V-92Q0-85-39-92Z', '#7b4a3a', 1, 2.3);
      P.rr(c, -8, -101, 16, 13, 3, brass(c, -101, 13), INK, 1.8);
      P.rr(c, -4, -98, 8, 6, 1, '#6a3d34');
      p(c, 'M-35-59Q-36-78-21-69L-20-61Z', '#e8b56a', 1, 1.8);
      line(c, 'M-30-69L-26-67M-29-64L-25-62', '#fff0be', 1.6);
      p(c, 'M-37-61H-18V-45Q-29-38-37-45Z', '#436b57', 1, 2.1);
      line(c, 'M-34-58L-21-58 M-33-49L-30-46M-25-46L-22-49', '#d9c075', 1.5);
      line(c, 'M30-92C27-73 4-73 3-90', '#f6b845', 1.7);
      gem(c, 30, -81, 6, '#98e0bc', '#315847');
      pair(c, () => {
        blade(c, 25, -30, .63, 0, '#efbb62');
        line(c, 'M16-49L16-23', '#f8dd88', 2.4);
      });
    }
  };
  C.morten = (c, e) => {
    const o = MORTEN, br = gown(c, e, o);
    garm(c, e, o, -1, .5 + sin(e.t * 1.7) * .03, 62);
    P.at(c, 0, -o.h - br, 1, 0, () => {
      p(c, 'M-34 2Q0 22 34 2L30-14Q0 4-30-14Z', '#c96f4a', 1, 2.8);
      p(c, 'M12 12L28 8L32 54L16 58Z', '#b54836', 1, 2.6);
      line(c, 'M-28-2Q-10 9 12 6M17 14L20 54M17 43L30 40M17 50L30 47', '#f9984b', 2.3);
      line(c, 'M22 57L22 61M26 56L26 60M30 54L31 59', '#b55b3c', 1.7);
    });
    head(c, e, o, -212 - br, () => {
      p(c, 'M-54 2Q-53-58-13-58Q54-71 54 2Q63 8 53 14Q60 24 45 30L-46 30Q-60 24-53 14Q-64 10-54 2Z', '#a36a40', 1, 3);
      headBase(c, e, o); face(c, e, o);
      p(c, 'M-24 21Q-17 24-10 20Q-4 17 0 22Q5 17 12 20Q20 24 24 20Q19 31 0 25Q-19 31-24 21Z', '#d9a655', 1, 2.2);
      line(c, 'M-4 2Q0-1 4 2M-39 2L-48-1M39 2L48-1', '#69352b', 2.6);
      for (const side of [-1, 1]) P.at(c, (e.look || 0) * 3 + side * 21, 4, 1, 0, () => {
        P.e(c, 0, 0, 17.4, 17.4, P.lg(c, 0, -15, 0, 19, '#a5ceff33', '#ffffff00', '#9fdeeb50'), '#633730', 3.3);
        line(c, 'M-14-7Q-4-21 10-12 M-12 11Q0 23 12 11', '#ffdb78', 1.55);
        p(c, 'M-14-5L-6-14L2-14L-13 1Z M-9 2L3-10L4-8L-7 4Z', '#ffffff75');
      });
      silk(c, 'M-55 6C-66-26-50-58-22-58C-24-68-10-74-2-64C6-76 24-72 22-60C48-60 66-30 55 6C48 0 46-10 45-18C36-18 30-24 26-32Q25-20 12-25Q0-19-8-30Q-12-18-28-22Q-34-17-42-18C-44-8-48 0-55 6Z', '#cb914a', '#ffdc89', '#90552e', '#fff2c1');
      line(c, 'M-5-58Q-17-65-15-56Q-12-50-10-57M16-60Q11-66 5-60M-43-25Q-36-22-36-31', '#935b3b', 1.8);
    });
    garm(c, e, o, 1, -1.1 - (e.cast || 0) * .8, 56, e.noBun ? null : (cc, l) =>
      P.at(cc, -8, l + 3, 1, .99, () => {
        p(cc, 'M-19 4C-21-14 21-14 19 4C18 11-18 11-19 4Z', P.lg(cc, 0, -12, 0, 10, '#ffe085', '#d98f45', '#923e31'), 1, 2.8);
        line(cc, 'M-9-5L-5 0M-1-8L3-2M8-6L12-1', '#fff0c4', 2.5);
        P.e(cc, 14, 3, 1.4, 1, '#e2a73e');
      }));
  };
  // ブリュン先生。手には木剣、眼帯には一輪の花。
  const BRUN = {
    seed: 9, h: 104, w: 36, f: 52, gown: '#505489', skin: '#f3cdb0', skin1: '#ffeadb',
    eye: ['#3a2f56', '#6f63a8', '#cfc4ff'], brow: '#806780', browW: 3.5, hairS: '#8a8496', blush: .5,
    front: c => {
      p(c, 'M-14-104L-20-12H20L14-104Z', '#e9dcc4', 1, 2.4);
      p(c, 'M-40-58Q0-46 40-58L42-46Q0-34-42-46Z', '#8a4a3c', 1, 2.6);
      P.rr(c, -9, -57, 18, 15, 3, brass(c, -57, 15), 1, 2.2);
      P.rr(c, -4, -53, 8, 7, 1, '#803a3b');
      pair(c, () => {
        line(c, 'M17-40L17-16', '#a54d69', 2.5);
        blade(c, 28, -26, .64, 0, '#ffbf58');
        P.e(c, 24, -48, 2, 2, '#ffe292');
      });
    }
  };
  C.brun = (c, e) => {
    const o = BRUN, br = gown(c, e, o);
    garm(c, e, o, -1, .65, 48);
    p(c, 'M-42-104C-30-118 30-118 42-104C54-88 56-72 50-58L34-66L22-54L8-64L-8-54L-22-64L-36-54L-50-58C-56-72-54-88-42-104Z',
      P.lg(c, -27, -108, 32, -54, '#ffae95', '#bf496b', '#78234c'), 1, 3);
    line(c, 'M-47-61L-37-58L-22-69L-8-59L8-69L22-59L34-71L48-64', '#ffc980', 2.1);
    for (let i = 0; i < 9; i++) blade(c, -38 + i * 9.5, -76 - i % 2 * 12, .38, 0, '#ffe6a8');
    tabs(c, -22, -97, ['#ff7762', '#8f2843']);
    head(c, e, o, -146 - br, () => {
      p(c, 'M-50 0C-56-32-40-58 0-58C40-58 56-32 50 0C48 14 44 22 38 26L-38 26C-44 22-48 14-50 0Z', '#a7a1b4', 1, 3);
      headBase(c, e, o); face(c, e, o);
      line(c, 'M-36 16q6 4 10 3M36 16q-6 4-10 3', '#a05a5080', 1.6);
      p(c, 'M8-10C16-18 34-18 40-8C42 6 34 18 24 18C12 18 6 4 8-10Z', '#692844', 1, 2.8);
      line(c, 'M8-8L-44-26M40-6L50-14', INK, 3);
      line(c, 'M12-9Q29-19 36-7', '#ebaf68', 1.9);
      P.flowers(c, 24, 24.1, 0, .1, ['#ffd0dc'], 3, 1, 8);
      silk(c, 'M-52 2C-56-34-40-60 0-60C40-60 56-34 52 2C44-14 30-26 0-28C-30-26-44-14-52 2Z', '#e0d8ef', '#fffceb', '#8689bd', '#fff');
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.08 + i * .105);
        P.at(c, Math.cos(a) * 50, sin(a) * 52 - 4, 1, a, () => {
          P.e(c, 0, 0, 11, 9, P.rg(c, 6, 0, 0, 18, '#fffde6', '#efecf8', '#a194bd'), 1, 2.4);
          line(c, 'M-6-3Q6-6 4 3', '#afa6c7', 1.6);
        });
      }
      P.flowers(c, -42, -41, -44, -43, ['#ff9db0'], 1, 1, 8);
      P.flowers(c, 40, 41, -46, -45, ['#ffd27a'], 1, 1, 7);
    });
    garm(c, e, o, 1, -.66 - (e.cast || 0) * 1.5, 48, (cc, l) => P.at(cc, 0, l, .9, .78 + (e.cast || 0) * 1.24, () => {
      p(cc, 'M-5 24V-6H-14V-14H14V-6H5V24Z', '#8a5c38', 1, 2.8);
      p(cc, 'M-8-14L-6-78L0-90L6-78L8-14Z', P.lg(cc, -8, -60, 8, -60, '#ffea9a', '#cb8052', '#935836'), 1, 3);
      line(cc, 'M0-20V-76M-5 15H5', '#87452b', 2);
      line(cc, 'M-10-10H9', '#ecb163', 2);
      gem(cc, 0, 21, 5, '#ff8b88', '#a43251');
    }));
  };
  // オーディル校長。髪飾りと裾の塔は各六本。
  function towerPin(c) {
    p(c, 'M-7 8V-4H-9V-8L0-18L9-8V-4H7V8Z', brass(c, -16, 24), 1, 2.2);
    p(c, 'M-2 5V-2Q0-6 2-2V5Z', '#a2532e');
    line(c, 'M-5-7L0-13', '#fff6bf', 1.8);
  }
  const ODILE = {
    seed: 10, h: 112, w: 30, f: 62, gown: '#413269', skin: '#f6e0d4', skin1: '#fff4ec',
    eye: ['#3a3a66', '#7a86c4', '#e4ecff'], brow: '#957ea9', browW: 2.8, hairS: '#a8a2c0', blush: .3,
    behind: (c, e) => {
      pair(c, () => {
        P.at(c, 47, -148, 1, sin(e.t * 1.45) * .012, () => {
          p(c, 'M-25 3L0 0C39 69 30 118 28 145Q8 156-16 142L-19 137L-27 136Z',
            P.lg(c, -22, 50, 31, 55, '#7974a0', '#aaa9d4', '#fffbf0'), 1, 3);
          p(c, 'M10 25Q28 75 22 113L19 107L16 129Q18 56 10 25Z', '#fffbe8');
          line(c, 'M8 48Q22 86 15 118M22 69Q29 103 22 133', '#8f8abe', 1.8);
        });
      });
    },
    front: c => {
      p(c, 'M-10-112L-16-8H16L10-112Z', '#8173ad', 1, 2.4);
      line(c, 'M-19-16L-14-84M19-16L14-84M-53-32Q0-23 53-32', '#dbab55', 2.1);
      for (let i = 0; i < 6; i++) P.at(c, -46 + i * 18.4, -16 - Math.abs(i - 2.5) * 1.2, .61, 0, () => towerPin(c));
      pair(c, () => {
        blade(c, 30, -49, .6, 0, '#ffd677');
        P.e(c, 38, -40, 1.6, 1.6, '#fffde4');
      });
    }
  };
  C.odile = (c, e) => {
    const o = ODILE, br = gown(c, e, o);
    garm(c, e, o, -1, -.62, 44); garm(c, e, o, 1, .62, 44);
    p(c, 'M-38-112Q0-91 38-112L34-122Q0-108-34-122Z', '#efe9ff', 1, 2.6);
    line(c, 'M-29-107Q0-63 29-107', '#ffda77', 2.1);
    gem(c, 0, -92, 7.4, '#97e5ff', '#453389');
    head(c, e, o, -154 - br, () => {
      p(c, 'M-52 6C-60-32-44-60 0-60C44-60 60-32 52 6L46 34L-46 34Z', '#c4bfd8', 1, 3);
      headBase(c, e, o); face(c, {...e, mood: e.mood || 'calm'}, o);
      line(c, 'M-34 17q6 4 10 3M34 17q-6 4-10 3', '#96646e80', 1.6);
      silk(c, 'M-55 26C-64-28-46-62 0-62C46-62 64-28 55 26C50 6 44-12 34-26C22-34 8-38 0-40C-8-38-22-34-34-26C-44-12-50 6-55 26Z', '#e3e4ff', '#fffef4', '#a19cc5', '#fff');
      pair(c, () => {
        p(c, 'M39-14Q49-7 48 26L51 21Q51 43 40 51Q46 44 42 30Q38 19 39-14Z', '#dad8ee', 1, 2.2);
        line(c, 'M42-2Q47 26 46 36', '#fff', 1.8);
      });
      line(c, 'M-46-30Q0-62 46-30', '#b47539', 4);
      line(c, 'M-46-30Q0-62 46-30', '#fce294', 2);
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * (1.18 + i * .128);
        P.at(c, Math.cos(a) * 50, sin(a) * 58 - 2, .8, a + Math.PI / 2, () => towerPin(c));
      }
    });
  };
  // 町や村。仕事着は胸当て・腰紐・ポケット、顔は前髪と帽子で識別する。
  function apron(c, o, h) {
    const leather = o.seed === 13, child = o.seed === 14;
    const col = o.apron, w = child ? .88 : leather ? 1.27 : 1;
    P.at(c, 0, -12, [w, (h - 18) / 112], 0, () => {
      p(c, 'M-23-107L-11-110Q0-89 11-110L23-107L20-59L30-3Q0 5-30-3L-20-59Z',
        P.lg(c, -20, -84, 25, -38, P.mix(col, '#fff3c6', .24), col, P.mix(col, '#97454b', .3)), INK, 2.3);
      p(c, 'M-20-58L-26-8L-21-15L-15-40L-15-14L-6-57M17-49Q14-21 23-11L14-36L10-27L11-57Z', '#65213328');
      p(c, 'M-25-62Q0-58 25-62L25-55Q0-49-25-55Z', leather ? '#6e332d' : '#e0ad79', '#7f4342', 1.7);
      line(c, 'M-26-7Q0-1 26-7', leather ? '#de9a54' : '#cc8452', 2);
      pair(c, () => P.e(c, 15, -99, 2.7, 2.7, '#f8c65e', '#915628', 1.2));
      if (leather) {
        P.rr(c, -8, -62, 16, 11, 2, '#d69841', INK, 2);
        P.rr(c, -5, -60, 10, 7, 1, '#673134');
        p(c, 'M-17-87Q-12-88-3-84L12-88L13-70Q4-65-15-69Z', '#854130', '#492034', 1.8);
        line(c, 'M-13-82L9-83M-10-73L8-73', '#c68554', 1.4);
        line(c, 'M-17-44L-12-23M-7-28L-6-23M10-36L7-20', '#684039', 1.5);
      } else if (child) {
        P.flowers(c, -7, 7, -39, -32, ['#e86b64'], 3, 1, 7);
        for (let i = -2; i <= 2; i++) P.e(c, i * 9, -7, 2.2, 2.2, '#fff0bb');
      } else {
        p(c, 'M-13-44H12V-26Q0-18-13-26Z', '#fff5db', '#be845a', 1.7);
        line(c, 'M-10-40H10', '#e6956e', 1.8);
        line(c, 'M-3-71Q0-78-6-92M-1-73L6-84', '#b67135', 1.5);
        for (let i = 0; i < 3; i++) P.e(c, i * 1.6 - 5, -89 + 4 * i, 1.8, 3.7, '#ecac48', null, 0, -.6);
      }
    });
  }
  function scarf(c, o) {
    const color = o.scarf;
    P.at(c, 0, -o.h + 4, 1, 0, () => {
      p(c, 'M-32-6Q-11 8 28-8L31 10Q-1 25-32 9Z',
        P.lg(c, -28, 0, 30, 0, P.mix(color, '#ffeaca', .4), color, P.mix(color, '#501f38', .38)), 1, 2.6);
      p(c, 'M-12 12L-24 33L-16 31L-12 36L-5 18L6 36L15 28L2 10Z', color, INK, 2.1);
      line(c, 'M-28 4Q-18 9-10 7M9 12L25 7M-18 28L-12 30M4 30L10 26', '#fff1b3', 1.75);
      gem(c, -5, 12, 5.5, '#ffc567', '#bd653e');
    });
  }
  function vest(c, o) {
    if (o.apron) apron(c, o, o.h);
    else {
      const old = o.seed === 15, lamp = o.seed === 17;
      P.at(c, 0, -o.h, [1, o.h / 110], 0, () => {
        p(c, 'M-11 13L-5 95L7 96L13 13Z', old ? '#ac8d64' : lamp ? '#605380' : '#84c1cf', INK, 2);
        line(c, 'M0 28L0 90', '#79394b77', 2.1);
        for (let i = 0; i < 3; i++) P.e(c, 0, 38 + i * 15, 2.3, 2.3, '#f3c367', '#8f4c28', 1.2);
        p(c, 'M-32 66Q-28 57-13 59L-14 77Q-32 84-32 66Z', o.gown, INK, 2);
        line(c, 'M-28 64L-17 62M-27 69L-24 73', '#ddb56e', 1.5);
        if (lamp) {
          line(c, 'M-27 49Q0 54 28 49', INK, 7.6);
          line(c, 'M-27 49Q0 54 28 49', '#aa5942', 4);
          gem(c, 3, 51, 5.7, '#f2de79', '#6b516a');
          blade(c, 20, 78, .85, 0, '#f9cd58');
        }
        if (old) {
          p(c, 'M14 75L32 79L30 92L12 87Z', '#8e604f', '#562d3a', 1.4);
          line(c, 'M15 79L18 79M21 80L25 81M26 84L28 85M16 84L19 85', '#eed69e', 1.5);
        }
      });
    }
  }
  const folk = (seed, q) => {
    const o = {
      seed, h: 126, w: 32, f: 44, skin: '#ffdcc0', skin1: '#fff0e0',
      eye: ['#40202d', '#8a5f3a', '#f1b557'], brow: P.mix(q.hair, '#200a20', .48),
      hairS: P.mix(q.hair, '#200a20', .4), gown: '#8a6a9a', cuff: '#f3e2c4', ...q
    };
    const glint = P.mix(q.hair, '#ffe8c2', .45);
    const fringe = o.top || 'M-54 6C-60-32-44-62 0-62C44-62 60-32 54 6C50-6 44-16 36-22Q37-15 39-13Q18-13 12-25Q3-15-13-16L-9-21Q-22-13-37-17L-34-23Q-46-14-48 8Z';
    const back = o.back || 'M-52 4C-58-30-46-60 0-60C46-60 58-30 52 4C50 16 44 26 38 28L-38 28C-44 26-50 16-52 4Z';
    return (c, e) => P.at(c, 0, 0, o.sc || 1, 0, () => {
      const br = gown(c, e, o);
      vest(c, o);
      if (o.scarf) scarf(c, o);
      if (seed === 14) tabs(c, 6, -83, ['#f4848a', '#b6384b']);
      garm(c, e, o, -1, .4 + (o.armL || 0), 54);
      head(c, e, o, -o.h - 42 - br, () => {
        p(c, back, P.lg(c, -26, -22, 25, 41, o.hair, o.hairS), 1, 3);
        headBase(c, e, o); face(c, e, o);
        silk(c, fringe, q.hair, glint, o.hairS, '#fff0c8');
        if (o.hat) o.hat(c, e);
      });
      garm(c, e, o, 1, -.4 - (o.armR || 0) - (e.cast || 0), 54, o.holdR);
    });
  };
  C.inga = folk(11, {
    hair: '#c8803a', gown: '#418697', apron: '#fbf0d8', girl: 1, scarf: '#e6a24a',
    back: 'M-52 4C-58-30-46-60 0-60C46-60 58-30 52 4C60 20 66 44 56 60C48 50 44 36 40 28L-40 28C-44 36-48 50-56 60C-66 44-60 20-52 4Z',
    hat: c => {
      p(c, 'M-54-18C-60-60-24-80 0-78C26-80 60-60 54-18C36-30-36-30-54-18Z',
        P.lg(c, -27, -74, 18, -15, '#ffb575', '#db4e3d', '#9c273d'), 1, 3);
      line(c, 'M-46-28Q1-46 46-28M-44-42Q-38-56-26-62', '#ffd08c', 2);
      line(c, 'M-31-65Q-3-77 19-65M16-61Q27-59 30-49', '#b84235', 1.7);
      P.flowers(c, 35, 36, -35, -34, ['#fff7cc'], 1, 1, 8);
      pair(c, () => {
        line(c, 'M50 17Q57 32 55 43', '#fdb85b', 2.1);
        gem(c, 49, 18, 5.4, '#3da8ad', '#245170');
      });
    }
  });
  C.hanne = folk(12, {
    hair: '#8a5a3a', gown: '#d88a5a', apron: '#fff8ea', w: 40, f: 58, skin: '#ffd6b8', girl: 1, blush: .6,
    hat: c => {
      p(c, 'M-44-34C-66-50-54-82-30-78C-22-96 22-96 30-78C54-82 66-50 44-34C28-42-28-42-44-34Z',
        P.lg(c, -15, -74, 9, -38, '#ffffea', '#fff6d6', '#c5a79b'), 1, 3);
      p(c, 'M-46-34Q0-46 46-34L44-24Q0-36-44-24Z', '#f3e2c4', 1, 2.6);
      line(c, 'M-36-52L-29-41M-22-65L-17-40M2-42L7-56M22-44L29-63M37-45L40-52', '#bf9e7c', 1.7);
      line(c, 'M-39-30Q-6-39 33-31', '#efad63', 2);
      p(c, 'M-37 20L-32 18L-30 21L-36 25Z M32 26L37 22L35 28Z', '#fff3de');
    },
    armR: .5, holdR: cc => P.at(cc, 0, 54, 1, .4, () => {
      p(cc, 'M-4-8H4V34H-4Z', '#c99a64', 1, 2.4);
      P.rr(cc, -9, 24, 18, 26, 7, P.lg(cc, -9, 0, 9, 0, '#ffcf88', '#b7733f'), 1, 2.6);
      line(cc, 'M-4 30V43M3 33V39', '#f6dc92', 1.7);
    })
  });
  C.uncle = folk(13, {
    hair: '#a03a27', gown: '#635269', apron: '#955031', w: 46, f: 58, h: 140, skin: '#c98a62', skin1: '#e0a880', blush: .4,
    eye: ['#5a2018', '#c4622a', '#ffcf6a'], eyeS: .87, browW: 3.5, armR: .4,
    beard: c => {
      p(c, 'M-45 9Q-47 44-23 54L-23 49Q-10 64 1 63Q23 61 25 49L26 54Q48 43 45 9Q34 20 20 15Q10 15 14 23Q26 27 16 38Q0 43-15 37Q-25 28-13 23Q-10 15-20 15Q-33 20-45 9Z',
        P.lg(c, 0, 10, 12, 60, '#e96c36', '#ac392c', '#722337'), 1, 2.7);
      line(c, 'M-37 24Q-35 35-29 39M-16 45L-10 51M0 47L4 55M32 26L30 36', '#ef8c46', 2);
      p(c, 'M-22 23Q-8 12 0 20Q12 13 24 22Q16 27 0 23Q-15 28-22 23Z', '#a33927', 1, 1.7);
    },
    top: 'M-54 2Q-59-28-43-44L-52-54L-31-53Q-11-70 7-60L19-65L19-59Q57-52 54 2Q38-11 37-24Q27-19 7-28L11-23Q-12-21-26-31Q-39-26-43-6Z'
  });
  C.tilda = folk(14, {
    hair: '#a5683e', gown: '#e87987', apron: '#fffaf0', sc: .74, girl: 1, h: 92, w: 28, f: 40,
    eye: ['#492342', '#8e543c', '#ffbf5a'],
    back: 'M-52 4C-58-30-46-60 0-60C46-60 58-30 52 4L40 28H-40Z',
    hat: (c, e) => pair(c, side => {
      P.at(c, 50, -22, 1, sin(e.t * 2.6) * .054 * side, () => {
        p(c, 'M-4-4C12-14 26-2 24 14Q33 38 12 42L14 32L9 36Q-5 21-4-4Z', P.lg(c, 0, 0, 19, 38, '#d78a44', '#8a432e', '#532535'), 1, 3);
        line(c, 'M12 4Q18 12 15 18M12 22L15 27', '#ffbb68', 2.4);
        p(c, 'M-5 0L-7-17L3-11L13-17L14-2L6 3Z', '#e2574c', 1, 2.4);
        gem(c, 3, -4, 5.5, '#ffd67c', '#b34345');
      });
      P.e(c, 16, 19, 1.2, 1.2, '#b37140');
      P.e(c, 21, 22, 1.1, 1, '#b37140');
    })
  });
  C.yorn = folk(15, {
    hair: '#e8e4ea', gown: '#776552', scarf: '#779697', h: 104, w: 34, f: 46, skin: '#f3cdb0',
    blush: .4, eye: ['#4a3a3a', '#8a7a70', '#e0d6cc'], eyeS: .81, browW: 3.3,
    top: 'M-54 4Q-57-25-45-38Q-42-16-35-10L-45-12L-42-5Q-50-4-54 4Z M54 4Q57-25 45-38Q42-16 35-10L45-12L42-5Q50-4 54 4Z',
    beard: c => {
      p(c, 'M-40 14Q-36 48-18 50L-12 48Q-2 61 12 56L11 52Q33 53 40 14Q24 19 15 17Q9 18 11 22Q22 29 13 38Q0 43-13 38Q-22 29-11 22Q-9 18-15 17Q-24 19-40 14Z',
        P.lg(c, 0, 10, 7, 58, '#fffdfa', '#f3edf5', '#afa4c0'), 1, 2.6);
      line(c, 'M-28 27L-24 36M-17 42L-11 45M4 46L8 50M29 27L24 36', '#b8abb6', 1.8);
      p(c, 'M-22 24Q-6 16 0 21Q8 16 22 24Q11 29 0 24Q-14 29-22 24Z', '#fffbf0', INK, 1.75);
    },
    hat: c => {
      p(c, 'M-50-28C-52-58-22-66 4-64C36-62 54-52 60-30C68-28 70-22 62-20C30-30-24-34-50-28Z',
        P.lg(c, -15, -64, 10, -24, '#9dac79', '#477061', '#314452'), 1, 3);
      p(c, 'M-48-31Q19-47 53-27L65-23Q67-17 59-17Q6-31-50-26Z', '#436257', INK, 2.4);
      line(c, 'M-42-39Q-31-55-13-54M6-60Q21-50 19-44M31-41L37-38M-24-33Q-7-35 18-33', '#e1cb7c', 1.8);
      line(c, 'M-33 11L-37 13M33 11L37 13', '#ba7c65', 1.7);
      gem(c, -35, -37, 5.4, '#ffdb7f', '#98633b');
    }
  });
  C.petter = folk(16, {
    hair: '#ebac35', gown: '#3b81ad', sc: .74, h: 90, w: 28, f: 38, scarf: '#e0604a',
    top: 'M-54 4Q-56-32-43-43L-47-58L-32-54Q-22-63 2-62L-7-76Q12-72 21-60Q56-48 54 4Q46-2 34-26Q20-7 2-30Q-3-15-16-12L-12-19Q-27-12-40-14Z'
  });
  C.lamper = folk(17, {
    hair: '#464157', gown: '#3f4a72', scarf: '#e6c25a', h: 146, w: 30, f: 42, skin: '#f3d2b8', eyeS: .84,
    beard: c => p(c, 'M-18 23Q-9 17 0 21Q10 16 18 23Q11 26 0 23Q-11 27-18 23Z', '#5a5a6a', 1, 1.8),
    hat: c => {
      p(c, 'M-34-30V-92Q0-100 34-92V-30Z', P.lg(c, -36, 0, 30, 0, '#292641', '#636592', '#27203f'), 1, 3);
      p(c, 'M-34-44Q0-36 34-44V-32Q0-24-34-32Z', brass(c, -44, 18), 1, 2.4);
      p(c, 'M-60-28Q0-10 60-28Q56-40 34-36Q0-28-34-36Q-56-40-60-28Z', '#2f365a', 1, 3);
      line(c, 'M-25-86L-25-50M-19-86L-19-61M-38-28Q-9-22 11-23', '#9597ce', 2.3);
      blade(c, 15, -66, 1.15, 0, '#ffe688');
      blade(c, 3, -50, .56, 0, '#ffc159');
      gem(c, -13, -36, 6, '#ffdc78', '#a75531');
    },
    armR: .37,
    holdR: cc => P.at(cc, 0, 52, 1, .95, () => {
      line(cc, 'M0 58V-108Q1-121 9-117', INK, 7);
      line(cc, 'M0 58V-108Q1-121 9-117', '#bf874d', 3.6);
      P.rr(cc, -5, -108, 10, 14, 3, brass(cc, -108, 14), 1, 2);
      line(cc, 'M-2-90L3-90M-2 44L3 44', '#efb454', 2);
    })
  });
  C.face = face; C.eye = eye; C.staff = staff; C.moods = Object.keys(M);
  // 顔のあたりの高さ（会話の絵に使う）
  C.HEAD = { fin: 150, lotta: 150, nils: 150, axel: 158, pupilA: 148, pupilB: 148, pupilC: 148, morten: 212, brun: 148, odile: 156, inga: 170, hanne: 172, uncle: 180, tilda: 102, yorn: 146, petter: 100, lamper: 196, hegel: 200, mogo: 96, borg: 250, gate: 60 };
})();
