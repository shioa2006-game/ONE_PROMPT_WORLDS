/* 「見せる」「伏せる」だけを変えた比較。
 * 同じ配札・同じ乱数・同じ打ち方で一幕すすめ、相手が降りたところで枝分かれさせる。
 * 使い方: node tools/show_or_hide.js [相手] [種の数] … 一例と集計。相手ごとに並べて走らせると速い */
const R = require('../js/rules.js');
const pc = a => a.map((x, i) => R.CLASS_NAMES[i] + (x * 100).toFixed(0) + '%').join(' ');
const small = s => Math.min(...s.pp.hand), big = s => Math.max(...s.pp.hand);
/* 一幕目：いちばん小さい人形で寄せる。二幕目：いちばん大きい人形で寄せる */
function branch(opp, seed, show, fast) {
  const s = R.newMatch(opp, seed); R.startAct(s); s.fast = !!fast; const a = small(s); R.pick(s, a); const c1 = s.op.card; R.playerAct(s, 'raise'); const d1 = R.oppAct(s);
  if (d1 !== 'fold' || R.cls(a) !== 0) return null;
  R.choose(s, show); const r = R.learn(s), after = r.after, ev = r.added[0] || null;
  R.startAct(s); const b = big(s); R.pick(s, b); const c2 = s.op.card; if (R.cls(b) !== 2) return null;
  let first = null; if (s.phase === 'opp') first = R.oppAct(s);
  let d2 = first; if (s.phase === 'player' && R.legal(s).includes('raise')) { R.playerAct(s, 'raise'); if (s.phase === 'opp') d2 = R.oppAct(s); }
  if (s.phase === 'player') R.playerAct(s, 'call'); if (s.phase === 'choose') R.choose(s, false);
  const res = s.result; return { a, b, c1, c2, first, d2, ev, after, known: s.pub.log.length ? s.pub.log[0].p : null, moved: (res.win === 'p' ? 1 : res.win ? -1 : 0) * res.moved };
}
module.exports = { branch };
if (require.main === module) {
  const J = { fold: '降りる', call: '受ける', raise: '寄せ返す', stay: '動かない' };
  for (const opp of process.argv[2] ? [process.argv[2]] : R.ORDER) {
    let one = null; const T = { n: 0, show: { fold: 0, call: 0, raise: 0, sum: 0 }, hide: { fold: 0, call: 0, raise: 0, sum: 0 } };
    for (let seed = 1; seed <= (+process.argv[3] || 2000); seed++) {
      const x = branch(opp, seed, true, true), y = branch(opp, seed, false, true); if (!x || !y || x.c2 !== y.c2) continue; T.n++;
      for (const [k, z] of [['show', x], ['hide', y]]) { T[k][z.d2] = (T[k][z.d2] || 0) + 1; T[k].sum += z.moved; }
      if (!one && x.d2 !== y.d2) one = { seed, x: branch(opp, seed, true), y: branch(opp, seed, false) };
    }
    console.log(`■ ${opp}  二幕目に大物で寄せたとき（同じ配札 ${T.n} 組）`);
    for (const k of ['show', 'hide']) console.log(`  ${k === 'show' ? '見せた' : '伏せた'}: 降りる ${(T[k].fold / T.n * 100).toFixed(0)}%  受ける ${(T[k].call / T.n * 100).toFixed(0)}%  寄せ返す ${(T[k].raise / T.n * 100).toFixed(0)}%  二幕目の平均 ${(T[k].sum / T.n).toFixed(2)}灯`);
    if (one) { const { x, y } = one; console.log(`  一例 種${one.seed}: 一幕目 こより${x.a} 相手${x.c1}（降りた） → 二幕目 こより${x.b} 相手${x.c2}`); for (const [n, z] of [['見せた', x], ['伏せた', y]]) console.log(`    ${n}: 相手が知った人形=${z.known === null ? 'なし' : R.NAMES[z.known]} / 根拠=${z.ev ? z.ev.kind : 'なし'} / 寄せたときの見立て ${pc(z.after.R)} / 降りる見込み ${(z.after.fold * 100).toFixed(0)}% → ${J[z.d2]}（${z.moved > 0 ? '+' : ''}${z.moved}灯）`); }
  }
}
