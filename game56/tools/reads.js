/* 見立てが一手でどう動くか。寄せたら降りる見込み（場に見えることだけからの見積もり）を並べる */
const R = require('../js/rules.js');
const f = x => (x * 100).toFixed(0).padStart(3) + '%', sh = a => a.map(f).join('/');
for (const opp of R.ORDER) {
  const base = () => { const s = R.newMatch(opp, 7); R.startAct(s); return s; };
  const o = R.OPP[opp], row = (name, evid, seen) => {
    const s = base(); s.pub.evid = evid.map((e, i) => Object.assign({ id: i + 1 }, e)); s.pub.seenP = seen;
    const F = R.foldRead(s.pub);
    console.log(opp.padEnd(8), name.padEnd(16), '寄せたら', sh(R.share(s.pub, 'R')), '降りる', f(R.predictFold(s.pub)), '| 静か', sh(R.share(s.pub, 'Q')), '寄せてくる', f(R.predictPush(s.pub, true)), '| 退く', f(F));
  };
  const S = (p, r) => { const v = [0, 0, 0]; v[R.cls(r)] = o.seenW; return { page: p, kind: 'seen', rank: r, v }; };
  const H = { page: 'R', kind: 'hidden', v: o.hide }, FO = x => ({ page: 'F', fold: x, w: 1.1, v: [0, 0, 0] });
  row('初対面', [], []); row('小物を見せた', [S('R', 1)], [1]); row('小物を二度', [S('R', 1), S('R', 2)], [1, 2]);
  row('大物を見せた', [S('R', 8)], [8]); row('伏せた', [H], []); row('二度伏せた', [H, H], []);
  if (o.pages.includes('Q')) { row('静かで小物', [S('Q', 2)], [2]); row('静かで大物', [S('Q', 8)], [8]); }
  if (o.pages.includes('F')) { row('一度退いた', [FO(1)], []); row('二度退いた', [FO(1), FO(1)], []); row('二度受けた', [FO(0), FO(0)], []); }
}
