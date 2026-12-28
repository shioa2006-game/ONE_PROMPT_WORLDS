// 規則の自動テスト（画面なし）： node tools/rules_test.cjs
const HV = require('./load.cjs'), L = HV.laws, B = HV.battle, G = HV.gear, W = HV.WORD_ORDER, WD = HV.WORDS;
let ok = 0, ng = 0; const T = (n, c, x) => { if (c) ok++; else { ng++; if (ng < 40) console.log('✗', n, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
const N = W.filter(w => w !== 'non'), rnd = (s => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)(62), pick = a => a[Math.floor(rnd() * a.length)];
const bad = s => !s || /undefined|NaN|null|\{n\}|\{w\}|object/.test(s);

// 1. 言葉：かな・字・二つの顔・裏がえしが そろい、同じ読み／同じ訳が ない
W.forEach(w => { const o = WD[w]; T('かな ' + w, !!o.kana); if (w !== 'non') ['as', 'nas', 'cmd', 'ncmd', 'adj', 'nadj', 'te', 'nte', 'do', 'ndo', 'doTe', 'ndoTe'].forEach(k => T('訳 ' + w + '.' + k, !bad(o[k]), o[k])); });
T('読みの かさなり', new Set(W.map(w => WD[w].kana)).size === W.length); ['as', 'cmd', 'do', 'ndo', 'adj', 'nadj'].forEach(k => T('訳の かさなり ' + k, new Set(N.map(w => WD[w][k])).size === N.length, N.map(w => WD[w][k])));

// 2. 訳文：1〜4字の あらゆる並び（4字は 抜きとり）
let nP = 0; const seqs = [[]]; W.forEach(a => { seqs.push([a]); W.forEach(b => { seqs.push([a, b]); W.forEach(c => seqs.push([a, b, c])); }); }); for (let i = 0; i < 4000; i++) seqs.push([pick(W), pick(W), pick(W), pick(W)]);
seqs.forEach(q => { nP++; const p = HV.lang.phrase(q), d = HV.lang.deed(q), r = HV.lang.read(q); T('訳文 ' + q, !bad(p) && (!q.length || !bad(d)), [p, d]); T('ノンの かかりかた ' + q, r.list.length === q.filter(w => w !== 'non').length); });
T('ノンは 直後の一語', JSON.stringify(HV.lang.read(['ak', 'non', 'ig', 'ruf']).list) === JSON.stringify([{ w: 'ak', neg: false }, { w: 'ig', neg: true }, { w: 'ruf', neg: false }])); T('ノン・ノンは もとどおり', HV.lang.read(['non', 'non', 'ig']).list[0].neg === false);

// 3. すべての場所の もの（クリア後の状態で 置く）
HV.S = { phase: 'free', f: {}, side: {}, white: {}, shade: {}, words: W.slice(), exp: 500, eq: {}, seen: {}, rec: {}, items: {} };
const place = f => { HV.S.f = f; const out = {}; Object.keys(HV.places).forEach(p => { out[p] = HV.places[p].ents().filter(Boolean).map((d, i) => L.make(d, d.id || 'e' + i)); }); return out; };
const all = place({}), flat = Object.values(all).flat(); console.log('場所', Object.keys(all).length, '／もの', flat.length);
T('もの名', flat.every(e => !!e.name && (HV.things[e.kind] || HV.beasts[e.kind])), flat.filter(e => !e.name || !(HV.things[e.kind] || HV.beasts[e.kind])).map(e => e.id)); Object.entries(all).forEach(([p, a]) => T('番号の かさなり ' + p, new Set(a.map(e => e.id)).size === a.length, a.map(e => e.id).filter((q, i, z) => z.indexOf(q) !== i)));

// 4. 条件：言葉とノンは ちょうど二つに分かれる。条件を足すと 必ず しぼられる（and）。札の字と 条件が くいちがわない
Object.entries(all).forEach(([p, a]) => { const vis = a.filter(e => !e.s.hid); N.filter(w => w !== 'nil').forEach(w => { const y = L.targets(a, { sel: [w] }), n = L.targets(a, { sel: ['non', w] }); T(`二分 ${p} ${w}`, y.length + n.length === vis.length && !y.some(e => n.includes(e)), [y.length, n.length, vis.length]); if (w !== 'sana') a.forEach(e => T('札の字 ' + e.id + w, L.wordsOf(e).includes(w) === L.has(e, w))); });
  for (let i = 0; i < 300; i++) { const q = []; for (let k = 0; k < 3; k++) { if (rnd() < .4) q.push('non'); q.push(pick(N.filter(w => w !== 'nil'))); } const l = HV.lang.read(q).list, want = vis.filter(e => l.every(c => L.has(e, c.w) !== c.neg)); const got = L.targets(a, { sel: q }); T(`条件三つ ${p} ${q}`, got.length === want.length && got.every(e => want.includes(e))); } });

// 5. 法則：あらゆるものに でたらめな長い魔法。状態が こわれず、反応の文が 必ずある。つじつま（火と氷・乾いた氷 など）
const evs = {}, seen = {}; let nA = 0; const inv = (e, h) => { const s = e.s; T('火と氷 ' + e.kind, !(s.fire && s.ice), h); T('氷は 水 ' + e.kind, !s.ice || s.wet, h); T('燃えて ぬれている ' + e.kind, !(s.fire && s.wet) || e.d.water, h); T('重くて うく ' + e.kind, !(s.up && s.heavy), h); T('大きさ ' + e.kind, e.size >= 0 && e.size <= 5 && Number.isInteger(e.size), [e.size, h]); T('数 ' + e.kind, Object.values(s).every(v => Number.isFinite(+v))); };
Object.entries(all).forEach(([p, a]) => a.forEach(e0 => { for (let t = 0; t < 40; t++) { const e = L.make(e0.d, e0.id), h = []; for (let k = 0; k < 8; k++) { const tok = { w: pick(N), neg: rnd() < .4 }, was = JSON.stringify([e.s, e.size, e.lost]), ev = L.apply(e, tok, { dest: 1 }); nA++; h.push((tok.neg ? '-' : '') + tok.w + ':' + ev); evs[ev] = (evs[ev] || 0) + 1; (seen[ev] || (seen[ev] = new Set())).add(p); T('文 ' + ev, !!L.EV[ev] && !bad(L.text(ev, e, tok)), ev); inv(e, h); if (['already', 'capbig', 'capsmall', 'drynow', 'silent'].includes(ev) && !['already'].includes(ev)) T('「変わらない」のに 変わった ' + ev, JSON.stringify([e.s, e.size, e.lost]) === was, h); } } }));
const never = Object.keys(L.EV).filter(k => !evs[k]); console.log('法則を', nA, '回／できごと', Object.keys(evs).length, '種 のべ／出なかった:', never.join(' '));
L.REC.forEach(r => T('じっけん記録が 起こせる ' + r[0], !!seen[r[0]], r)); console.log('じっけん記録', L.REC.length, '種。起こせる場所が 1か所だけ:', L.REC.filter(r => seen[r[0]] && seen[r[0]].size === 1).map(r => r[0] + '@' + [...seen[r[0]]][0]).join(' ') || 'なし');

// 6. 順番：並べた順に 効く
const st = q => { const e = L.make({ kind: 'stone', name: '石', tags: 'tera', size: 1 }, 'x'); return HV.lang.read(q).list.map(t => L.apply(e, t, {})).concat([JSON.stringify(e.s)]); };
T('水→熱をうばう＝氷', st(['ak', 'non', 'ig'])[1] === 'freeze'); T('熱をうばう→水 は 氷ではない', st(['non', 'ig', 'ak'])[1] !== 'freeze'); T('火→水＝ひび', st(['ig', 'ak'])[1] === 'crack'); T('水→火＝湯気', st(['ak', 'ig'])[1] === 'steam'); T('重ねがけ', st(['ig', 'ig'])[1] === 'bigfire');

// 7. 探索と戦闘が 同じ法則か：同じ相手・同じ一語で、できごとと状態が 一致するか
let same = 0, diff = {}; Object.keys(HV.beasts).forEach(k => N.forEach(w => [false, true].forEach(neg => { if (w === 'vel') return; const S = { exp: G.NEED[6], eq: { staff: 'mebae', robe: 'seifuku', charm: 'none' } }, b = B.create({ hero: G.hero(S), lotta: G.lotta(6), nils: G.nils(6), foes: [k], env: [], palKnown: 1 }), f = B.foes(b)[0], e = L.make(f.d, 'q'); Object.assign(e.s, f.s); e.size = f.size; e.size0 = f.size0; b.voice = 99; const fx = neg ? ['non', w] : [w]; const ev = L.apply(e, { w, neg }, {}), r = B.cast(b, { who: { id: f.id }, fx }), h = r.steps[0].hits[0]; if (!h) return; if (h.ev === ev) same++; else diff[ev + '→' + h.ev] = (diff[ev + '→' + h.ev] || []).concat(k + ':' + fx.join(' ')); T('戦闘の文 ' + k + fx, !!(h.note || L.EV[h.ev] || B.BLOCK && B.BLOCK[h.ev]), h.ev); }))); console.log('探索と戦闘の一致', same, '／ちがい', JSON.stringify(diff).slice(0, 900));

// 8. 成長：必要経験は ふえていき、装備・道具の説明が そろう
T('成長', G.NEED.slice(2).every((v, i, a) => !i || v > a[i - 1])); for (let l = 1; l < 10; l++) { const a = G.base(l), b = G.base(l + 1); T('Lv' + l, b.hp > a.hp && b.voice > a.voice && b.breath >= a.breath && b.power >= a.power); } Object.entries(G.EQ).filter(q => q[0] !== 'none').forEach(([k, v]) => T('装備 ' + k, v.name && v.t && !bad(v.t)));
// 9. 行き止まり：敵が みな去り、白いものが 白いままでも、物語が くれない言葉の 手がかりが 三種類 のこる（ネムレズダケは、去ったあとも 数える：play.js の recall）
HV.S = { phase: 'free', f: new Proxy({}, { get: (o, k) => (String(k).startsWith('g_') ? 1 : undefined) }), side: {}, white: {}, shade: {}, words: [], exp: 500, eq: {}, seen: {}, rec: {}, items: {} };
const left = { lumi: new Set(['dake']) }; Object.keys(HV.places).forEach(p => HV.places[p].ents().filter(Boolean).forEach(d => { const e = L.make(d, d.id); if (e.s.hid || e.d.plan) return; L.wordsOf(e).forEach(w => { if (!e.d.person || ['ami', 'gran', 'vita'].includes(w)) (left[w] = left[w] || new Set()).add(e.d.person ? d.id : d.kind); }); }));
['gran', 'som', 'tera', 'lumi', 'vita'].forEach(w => T('手がかりの のこり ' + w, left[w] && left[w].size >= 3, [...(left[w] || [])])); console.log('敵が去ったあとの 手がかり', ['gran', 'som', 'tera', 'lumi', 'vita'].map(w => WD[w].kana + (left[w] ? left[w].size : 0)).join(' '));

console.log(ng ? '✗' : '✓', '成功', ok, '失敗', ng); process.exit(ng ? 1 : 0);
