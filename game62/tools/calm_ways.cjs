// 「わけ」の別解しらべ： node tools/calm_ways.cjs … 相手一体に、一語・二語（とノン）の呪文を 総当たりして、たたかわずに おさまるものを ならべる
const HV = require('./load.cjs'), B = HV.battle, G = HV.gear, N = ['ruf', 'ig', 'ak', 'gran', 'som', 'sil', 'tera', 'sana', 'lumi', 'ami', 'tor', 'vita'];
const one = []; N.forEach(w => one.push([w], ['non', w])); const all = one.concat(...one.map(a => one.map(b => a.concat(b)))), kana = f => f.map(w => HV.WORDS[w].kana).join('・');
const S = { exp: G.NEED[6], eq: { staff: 'mebae', robe: 'seifuku', charm: 'none' } };
const calm = (k, fx) => { const b = B.create({ hero: G.hero(S), lotta: G.lotta(6), nils: G.nils(6), foes: [k], env: [], palKnown: 1 }); if (fx.length > b.breath) return false; B.cast(b, { who: { id: B.foes(b)[0].id }, fx }); const f = b.ents.find(e => e.side === 'e'); return f.gone === 'calm' || f.gone === 'flee'; };
Object.keys(HV.beasts).filter(k => HV.beasts[k].calm && !HV.beasts[k].boss).forEach(k => {
  const a = one.filter(f => calm(k, f)), two = all.filter(f => !one.includes(f) && calm(k, f)), fresh = two.filter(f => !a.some(q => (' ' + f.join(' ') + ' ').includes(' ' + q.join(' ') + ' ')));
  console.log(`${HV.beasts[k].name}：一語 ${a.length}（${a.map(kana).join('、') || 'なし'}）／二語で はじめて とどくもの ${fresh.length}（${fresh.slice(0, 8).map(kana).join('、')}${fresh.length > 8 ? ' ほか' : ''}）`);
});
