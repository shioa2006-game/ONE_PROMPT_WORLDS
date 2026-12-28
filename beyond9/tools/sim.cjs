// 戦闘のシミュレーション： node tools/sim.cjs [方針,方針…]
//  one   … 一体を指さして、いちばん素直な一語だけ
//  many  … 条件で まとめて ねらう・二語以上を使う（一手先だけを読む）
//  calm  … 相手の「わけ」を取りのぞくことを めざす
const HV = require('./load.cjs'), B = HV.battle, G = HV.gear;
const ENV = { rock: { kind: 'rock', name: '岩', tags: 'tera', size: 2 }, stone: { kind: 'stone', name: '石', tags: 'tera', size: 1 }, puddle: { kind: 'puddle', name: '水たまり', tags: 'ak', water: 1, wave: 1, size: 1 }, bush: { kind: 'bush', name: 'しげみ', tags: 'sil', size: 1 }, lamp: { kind: 'lamp', name: 'ランプ', tags: 'lumi', size: 1 } };
const W1 = ['ruf', 'ig', 'ak'], W2 = W1.concat('non', 'gran'), W3 = W2.concat('sana', 'som', 'sil', 'tera'), W4 = W3.concat('vel', 'lumi', 'ami'), W5 = W4.concat('tor');
const CASES = [
  ['稽古 木人×2', 1, 'mebae', ['mokujin', 'mokujin'], ['stone', 'puddle'], W1, {}], ['丘 ウサギ×2', 2, 'mebae', ['usagi', 'usagi'], ['stone', 'bush'], W1, { p: 1 }], ['池 カエル×3', 2, 'mebae', ['kaeru', 'kaeru', 'kaeru'], ['stone'], W1, {}], ['図書館', 3, 'kashi', ['shimi', 'hokori', 'hokori', 'hokori'], ['lamp'], W2, {}], ['温室 カブ×6', 3, 'kashi', ['kabu', 'kabu', 'kabu', 'kabu', 'kabu', 'kabu'], ['puddle', 'bush'], W3, {}],
  ['決闘', 4, 'kashi', ['axel'], ['stone', 'puddle'], W3, { solo: 1 }], ['森 キノコ', 5, 'kazakiri', ['dake', 'dake', 'usagi'], ['rock', 'bush'], W4, {}], ['谷 トカゲとモグラ', 5, 'kazakiri', ['hino', 'mogu', 'hino'], ['puddle', 'rock'], W4, {}], ['シカ', 5, 'kazakiri', ['shika'], ['puddle', 'rock'], W4, {}], ['書庫', 6, 'kazakiri', ['yoroi', 'shimi', 'shimi', 'shimi'], ['lamp', 'stone'], W5, {}], ['リブラ', 6, 'kazakiri', ['libra'], ['lamp', 'stone', 'stone'], W5, { boss: 1 }], ['再訪 ウサギ×2', 7, 'inazuma', ['usagi', 'usagi'], ['stone', 'bush'], W5, {}],
];
function mk(c) { const [, lv, staff, foes, env, , o] = c, S = { exp: G.NEED[lv], eq: { staff, robe: lv >= 3 ? 'tabi' : 'seifuku', charm: 'none' } }; return B.create({ hero: G.hero(S), lotta: o.solo ? null : G.lotta(lv), nils: o.solo ? null : G.nils(lv), foes, env: env.map((k, i) => Object.assign({ id: k + i, x: 700, y: 560 }, ENV[k])), palKnown: 1, opt: { stale: lv >= 3, look: !!o.look } }); }
const val = b => { let v = 0; b.ents.forEach(e => { if (!e.max) return; if (e.side === 'e' && !e.gone) { v -= 12 + e.hp + (e.t.bind || e.s.sleep || e.s.ice || e.t.stun ? -5 : 0) - (e.t.blind ? 4 : 0) + (e.size - e.size0) * 5; } if (e.side === 'a') v += (e.down || e.gone ? -25 : e.hp * .9); }); return v + b.voice * .35; };
function cands(b, words, calm) {
  const out = [], F = B.foes(b), objs = b.ents.filter(e => e.side === 'o' && !e.gone), fx = []; const sig = w => [[w], ['non', w]];
  words.filter(w => w !== 'non').forEach(w => { fx.push([w]); if (words.includes('non')) fx.push(['non', w]); }); [['ak', 'non', 'ig'], ['ruf', 'non', 'ruf'], ['ig', 'ak'], ['ak', 'tor'], ['sil', 'ig'], ['ig', 'ig'], ['gran', 'ruf', 'non', 'ruf'], ['ruf', 'ruf', 'non', 'ruf']].forEach(f => { if (f.every(w => words.includes(w))) fx.push(f); });
  const whos = F.map(f => ({ id: f.id })).concat(objs.map(o => ({ id: o.id })), [{ id: 'fin' }]);
  const sels = [[]]; ['ruf', 'ig', 'ak', 'gran', 'sil', 'tera', 'lumi', 'vel', 'ami'].forEach(w => { if (words.includes(w)) { sels.push([w]); if (words.includes('non')) sels.push(['non', w]); } }); if (words.includes('ami')) sels.push(['non', 'ami', 'sil'], ['non', 'ami', 'non', 'tera']);
  if (!calm || 1) sels.forEach(s => whos.push({ sel: s }));
  whos.forEach(who => fx.forEach(f => { const sp = { who, fx: f }; if (f.includes('vel') && f[f.indexOf('vel') - 1] !== 'non') { if (F[0]) sp.to = F[0].id; } if (!f.every(w => words.includes(w)) || B.check(b, sp)) return; out.push(sp); })); return out;
}
function choose(b, words, pol, r) {
  const F = B.foes(b); if (!F.length) return null;
  if (pol === 'one') { const t = F[0], w = t.d.fireBody ? 'ak' : t.s.ruf && 0 ? '' : 'ig'; const u = b.eaten[w] ? ['ak', 'ruf', 'ig'].find(q => !b.eaten[q]) : w; return u && b.voice >= 1 ? { who: { id: t.id }, fx: [u] } : null; }
  let best = null, bv = -1e9; cands(b, words, pol === 'calm').forEach(sp => { const c = B.clone(b); B.cast(c, sp); let v = val(c); if (pol === 'calm') v += c.ents.filter(e => e.side === 'e' && e.gone === 'calm').length * 40 - c.ents.filter(e => e.side === 'e' && e.gone === 'ko').length * 40; v -= B.cost(sp) * .6; if (v > bv) { bv = v; best = sp; } }); return b.voice < 3 ? null : best;
}
function run(c, pol) {
  const b = mk(c), words = c[5], log = []; if (pol === 'calm') b.stance = 'watch'; let r = 0, res = null;
  while (r++ < 40) {
    const sp = choose(b, words, pol, r); if (sp) { B.cast(b, sp); log.push((sp.who.id || '[' + sp.who.sel.join(' ') + ']') + '>' + sp.fx.join(' ') + (b.ev.x || '')); } else { B.breathe(b); log.push('いき'); }
    if ((res = B.outcome(b))) break;
    ['lotta', 'nils'].forEach(id => { if (B.get(b, id)) B.friendAct(b, id, B.autoFriend(b, id)); }); B.allyActs(b); if ((res = B.outcome(b))) break;
    const boss = b.ents.find(e => e.d.boss); if (boss && !boss.m.phase2 && (boss.hp <= boss.max * .55 || boss.m.tasted)) { boss.m.phase2 = 1; boss.m.n = 0; b.gold = words.slice(); b.eaten = {}; } if (boss && (boss.hp <= 1 || boss.m.fed)) { res = boss.m.fed ? 'fed' : 'win'; break; }
    B.foes(b).forEach(u => { if (u.d.id !== 'x') B.enemyAct(b, u); }); if ((res = B.outcome(b))) break; B.endRound(b); if ((res = B.outcome(b))) break;
  }
  const f = B.get(b, 'fin'); return { res: res || '時間切れ', r, hp: Math.round(100 * f.hp / f.max), down: b.ents.filter(e => e.side === 'a' && e.down).length, calm: b.ents.filter(e => e.gone === 'calm').length, log };
}
const pols = (process.argv[2] || 'one,many,calm').split(','), v = process.argv[3];
CASES.forEach(c => { if (v && !c[0].includes(v)) return; console.log(c[0].padEnd(12), 'Lv' + c[1], pols.map(p => { const x = run(c, p); return `${p}: ${x.res} ${x.r}巡 HP${x.hp}%${x.down ? ' 倒' + x.down : ''}${x.calm ? ' 和' + x.calm : ''}` + (v ? '\n   ' + x.log.join(' / ') : ''); }).join(' | ')); });
