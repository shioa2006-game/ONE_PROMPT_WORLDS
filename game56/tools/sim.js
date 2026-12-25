/* 模擬対戦。画面で読める情報だけを使う方針どうしを比べ、相手の強さと仕込みの効き目を見る。
 * 使い方: node tools/sim.js [回数] [方針名]（方針ごとに別プロセスで並べて走らせると速い）
 * ここでの勝率は、人にとっての手ごたえの証拠ではない。 */
const R = require('../js/rules.js');
const N = +process.argv[2] || 1500, ONLY = process.argv[3];
const pickBy = (h, f) => h.slice().sort((a, b) => f(b) - f(a))[0];
const rand = Math.random;
function oppDist(pub) { const d = []; for (let c = 1; c <= 9; c++) if (!pub.seenO.includes(c)) d.push(c); return d; }

const bots = {
  /* でたらめ */
  random: {
    pick: s => s.pp.hand[Math.floor(rand() * s.pp.hand.length)],
    act: (s, l) => l[Math.floor(rand() * l.length)], show: () => rand() < .5
  },
  /* 灯を一度も動かさない */
  passive: { pick: s => Math.max(...s.pp.hand), act: (s, l) => l.includes('stay') ? 'stay' : (s.pp.card >= 5 ? 'call' : 'fold'), show: () => false },
  /* 強いときだけ寄せる正直者 */
  honest: {
    pick: s => pickBy(s.pp.hand, r => (s.pub.act === s.pub.acts ? r : r === 9 ? 5 : r)),
    act: (s, l) => {
      const c = s.pp.card;
      if (l.includes('stay')) return c >= 7 ? 'raise' : 'stay';
      return c >= 8 && l.includes('raise') ? 'raise' : c >= 5 ? 'call' : 'fold';
    }, show: () => true
  },
  /* いつでも寄せて、いつも伏せる */
  alwaysHide: { pick: s => s.pp.hand[Math.floor(rand() * s.pp.hand.length)], act: (s, l) => l.includes('stay') ? 'raise' : (s.pp.card >= 6 ? 'call' : 'fold'), show: () => false },
  alwaysShow: { pick: s => s.pp.hand[Math.floor(rand() * s.pp.hand.length)], act: (s, l) => l.includes('stay') ? 'raise' : (s.pp.card >= 6 ? 'call' : 'fold'), show: () => true },
  /* ふつうの人の見立て：最後に大物を残し、大物で寄せ、ときどき小物でも寄せる */
  casual: {
    pick: s => {
      const h = s.pp.hand, last = s.pub.act === s.pub.acts, big = h.filter(r => r >= 7);
      if (last) return Math.max(...h);
      const c = big.length > 1 || rand() < .3 ? h : h.filter(r => r !== Math.max(...h));
      return rand() < .5 ? Math.max(...c) : c[Math.floor(rand() * c.length)];
    },
    act: (s, l) => {
      const c = s.pp.card;
      if (l.includes('stay')) return c >= 7 || (c <= 3 && rand() < .4) ? 'raise' : 'stay';
      return c >= 8 && l.includes('raise') ? 'raise' : c >= 5 || rand() < .1 ? 'call' : 'fold';
    }, show: () => rand() < .5
  },
  /* 画面の「降りやすい／乗ってくる」を見て、反対の札を出す素朴な企み */
  schemer: {
    pick: s => {
      const f = R.predictFold(s.pub), h = s.pp.hand, last = s.pub.act === s.pub.acts, big = h.filter(r => r >= 7);
      if (last) return f > .72 && !big.length ? Math.min(...h) : Math.max(...h);
      if (f > .5) return h[0] <= 4 ? h[0] : h[1];
      return big.length ? big[big.length > 1 ? big.length - 2 : 0] : Math.max(...h);
    },
    act: (s, l) => {
      const c = s.pp.card, f = R.predictFold(s.pub);
      if (l.includes('stay')) return (f > .5 && c <= 4) || c >= 7 ? 'raise' : 'stay';
      if (c >= 8 && l.includes('raise')) return 'raise';
      return c >= (R.foldRead(s.pub) > .5 ? 4 : 5) ? 'call' : 'fold';
    },
    show: s => R.cls(s.pp.card) === 0 && s.pp.hand.concat(s.pp.box).some(r => r >= 7)
  },
  /* 相手の判断の仕組みを知り尽くした一手読み。人の証拠ではなく、読みの利用でどこまで伸びるかの上限の目安 */
  expert: {
    pick: s => {
      const last = s.pub.act === s.pub.acts; let best = null;
      for (const c of s.pp.hand) { const v = value(s, c).v - (last ? 0 : c * COST); if (!best || v > best.v) best = { v, c }; }
      return best.c;
    },
    act: (s, l) => value(s, s.pp.card).act(l),
    show: s => R.cls(s.pp.card) === 0 && s.pp.hand.concat(s.pp.box).some(r => r >= 7)
  }
};
const COST = +process.env.COST || .7;
const sgn = (a, b) => (a > b ? 1 : a < b ? -1 : 0);
function value(s, c) {
  const p = s.pub, a = p.base, D = oppDist(p), Z = [-1, 0, 1];
  const facing = lv => { /* こちらが lv に寄せた直後の期待値 */
    let v = 0;
    const q = Object.assign({}, p, { lv, put: { p: lv, o: lv - 1 } });
    for (const oc of D) for (const z of Z) {
      const d = R.decideFacing(q, oc, [z, 0]).act, L = R.LEVELS[lv] * a;
      v += d === 'fold' ? R.LEVELS[lv - 1] * a : d === 'call' ? L * sgn(c, oc) : Math.max(-L, 6 * a * sgn(c, oc) * .8);
    }
    return v / D.length / 3;
  };
  const quiet = () => {
    if (p.stayed.o) return D.reduce((x, oc) => x + sgn(c, oc), 0) / D.length * a;
    const q = Object.assign({}, p, { lv: 0, put: { p: 0, o: 0 }, stayed: { p: true, o: false } });
    let v = 0, push = 0, w = 0;
    for (const oc of D) for (const z of Z) { if (R.decideOpen(q, oc, [z, 0]).act === 'raise') { push++; w += sgn(c, oc); } else v += a * sgn(c, oc); }
    if (push) v += Math.max(-a * push, 3 * a * w);
    return v / D.length / 3;
  };
  const called = () => { /* 迫られている：相手が寄せそうな札だけで勝ち目を数える */
    let w = 0, n = 0;
    const q = Object.assign({}, p, { lv: 0, put: { p: 0, o: 0 }, raised: { p: false, o: false } });
    for (const oc of D) for (const z of Z) if (R.decideOpen(q, oc, [z, 0]).act === 'raise' || p.raised.p) { n++; w += sgn(c, oc); }
    return n ? w / n : 0;
  };
  const start = p.lv === 0;
  const v = start ? Math.max(facing(1), quiet()) : 0;
  return { v, act: l => {
    if (l.includes('stay')) return facing(1) > quiet() ? 'raise' : 'stay';
    const L = R.LEVELS[p.lv] * a, m = R.LEVELS[p.put.p] * a, e = called() * L;
    const re = l.includes('raise') ? facing(2) : -99;
    return re > e && re > -m ? 'raise' : e > -m ? 'call' : 'fold';
  } };
}
function play(opp, bot, seed, opts, stat) {
  const s = R.newMatch(opp, seed, opts); s.fast = true;
  while (s.phase !== 'over') {
    R.startAct(s); R.pick(s, bot.pick(s));
    while (s.phase === 'player' || s.phase === 'opp') s.phase === 'player' ? R.playerAct(s, bot.act(s, R.legal(s))) : R.oppAct(s);
    if (s.phase === 'choose') { stat.choose++; R.choose(s, bot.show(s)); }
    const r = R.learn(s);
    stat.acts++; if (r.credit) stat.credit++; if (r.folder === 'o') stat.oFold++; if (r.folder === 'p') stat.pFold++;
    if (s.pub.raised.o) stat.oRaise++; if (s.pub.raised.p) stat.pRaise++; stat.moved += r.moved;
    if (s.pub.lv === 2 && !r.folder) stat.six++;
  }
  if (s.pub.act < s.pub.acts) stat.ko++;
  stat.margin += s.pub.lights.p - s.pub.lights.o;
  return s;
}
if (require.main === module) {
  for (const [name, bot] of Object.entries(bots)) {
    if (ONLY && ONLY !== name) continue;
    let clear = 0; const out = [];
    const agg = R.ORDER.map(() => ({ win: 0, n: 0, acts: 0, credit: 0, choose: 0, oFold: 0, pFold: 0, oRaise: 0, pRaise: 0, moved: 0, six: 0, ko: 0, margin: 0 }));
    for (let i = 0; i < N; i++) {
      const list = []; let all = true;
      R.ORDER.forEach((opp, k) => {
        const s = play(opp, bot, (rand() * 2 ** 31) | 0, opp === 'ookage' ? R.rumorsFrom(list) : {}, agg[k]);
        agg[k].n++; if (s.won) agg[k].win++; else all = false;
        list.push({ opp, snap: R.snapshot(s.pub) });
      });
      if (all) clear++;
    }
    console.log(name.padEnd(11), agg.map((a, k) => `${R.ORDER[k]} ${(100 * a.win / a.n).toFixed(0)}% (差${(a.margin / a.n).toFixed(1)} 効${(a.credit / a.n).toFixed(1)} 選${(a.choose / a.n).toFixed(1)} 降${(a.oFold / a.acts * 100).toFixed(0)}/${(a.pFold / a.acts * 100).toFixed(0)} 寄${(a.oRaise / a.acts * 100).toFixed(0)} 6:${(a.six / a.n).toFixed(1)} KO${(a.ko / a.n * 100).toFixed(0)})`).join(' | '));
  }
}
module.exports = { bots, play };
