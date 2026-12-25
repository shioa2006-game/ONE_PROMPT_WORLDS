/* 相手が隠し札を覗いていないことの確認。
 * 1) 場に見えることと相手の手札が同じなら、こちらの隠し札だけを入れかえても、相手の決断は変わらない。
 * 2) 相手の人形えらびは、こちらが選ぶ前に終わっている。 */
const R = require('../js/rules.js'); let n = 0, bad = 0, early = 0;
const rand = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
for (let k = 0; k < 4000; k++) {
  const opp = R.ORDER[k % 4], s = R.newMatch(opp, k * 31 + 7); s.fast = true;
  while (s.phase !== 'over') {
    R.startAct(s); const oc = s.op.card; if (!oc) early++; R.pick(s, s.pp.hand[Math.floor(rand() * s.pp.hand.length)]); if (s.op.card !== oc) early++;
    while (s.phase === 'player' || s.phase === 'opp') {
      if (s.phase === 'player') { const l = R.legal(s); R.playerAct(s, l[Math.floor(rand() * l.length)]); continue; }
      const t = JSON.parse(JSON.stringify(s)); const hid = [...t.pp.hand, ...t.pp.box, t.pp.card]; t.pp.card = hid[Math.floor(rand() * hid.length)]; t.pp.hand = []; t.pp.box = [];
      const a = R.oppAct(s), b = R.oppAct(t); n++; if (a !== b) bad++;
    }
    if (s.phase === 'choose') R.choose(s, rand() < .5); R.learn(s);
    if (s.pub.lights.p < 0 || s.pub.lights.o < 0 || s.pub.lights.p + s.pub.lights.o !== (opp === 'toro' ? 22 : 24)) { console.log('灯の数が合わない', s.pub.lights); process.exit(1); }
  }
}
console.log(`相手の決断 ${n} 回 / 隠し札の入れかえで変わったもの ${bad} 回 / 選ぶ順のくずれ ${early} 回`); process.exit(bad || early ? 1 : 0);
