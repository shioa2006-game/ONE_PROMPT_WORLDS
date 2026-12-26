// ことばの規則のテスト（ブラウザなし）： node tools/rules_test.cjs
const { Lang } = require('../js/lang.js'), { World } = require('../js/world.js');
let ok = 0, ng = 0; const is = (n, a, b) => { const p = JSON.stringify(a) === JSON.stringify(b); p ? ok++ : (ng++, console.log('×', n, '期待', JSON.stringify(b), '実際', JSON.stringify(a))); };
const S = s => s.split(' ').filter(Boolean);
const world = () => ({ exitX: 1330, ents: [['me', 'me', 100], ['kid', 'kid', 200], ['sheep', 'sheep', 300], ['cloud', 'cloud', 400], ['rock', 'rock', 500], ['bell', 'bell', 600], ['tree', 'tree', 700], ['flower', 'flower', 800], ['moon', 'moon', 900], ['snail', 'snail', 1000], ['giant', 'giant', 640]].map(a => World.make(a[0], a[1], a[2], 490)) });
const who = (s, sp, w) => World.resolve(w || world(), S(s), sp || 'me', Lang).targets.map(e => e.id);
const kind = s => World.resolve(world(), S(s), 'me', Lang).kind;
// 名ざし
is('石', who('gat'), ['rock', 'bell']); is('空', who('tio'), ['cloud', 'bell', 'moon']); is('石で空', who('gat tio'), ['bell']); is('語順は自由', who('tio gat'), who('gat tio')); is('石で空でない', who('gat nu tio'), ['rock']); is('ヌは直後の一語だけ', who('nu tio gat'), ['rock']);
is('大きい', who('bo'), ['tree', 'giant']); is('大きい生きもの＝山のひと', who('bo tam'), ['giant']); is('植物で大きくない', who('yom nu bo'), ['flower']); is('ふわふわ', who('mur'), ['sheep', 'cloud']); is('家', who('hol'), ['snail']); is('二重のヌは元に', who('nu nu gat'), who('gat'));
is('自分（わたし）', who('io'), ['me']); is('話す人でかわる', who('io', 'kid'), ['kid']); is('からの名ざし＝ぜんぶ', who('ra tio').length, 11);
// 種類
[['', 'empty'], ['gat', 'look'], ['gat ra', 'noPred'], ['ra', 'raOnly'], ['nu', 'dangling'], ['gat nu', 'dangling'], ['gat ra nu', 'dangling'], ['gat ra tio ra bo', 'twice'], ['gat mur', 'none'], ['gat ra tio', 'act']].forEach(([s, k]) => is('種類 ' + (s || '空'), kind(s), k));
// 述部
const run = (s, id, w, sp) => { w = w || world(); World.run(w, S(s), sp || 'me', Lang); return w.ents.find(e => e.id === id); };
is('石を空へ', run('gat ra tio', 'rock').a.sky, true); is('羊は変わらない', run('gat ra tio', 'sheep').a.sky, false); is('ふたつ同時に', (e => [e.a.sky, e.a.light])(run('gat ra tio luk', 'rock')), [true, true]); is('石をやめる', run('gat ra nu gat', 'rock').a.stone, false);
{ const w = world(); run('gat ra bo', 'rock', w); is('大きくなると「大きい」に入る', who('bo', 'me', w).includes('rock'), true); run('gat ra bo', 'rock', w); run('gat ra bo', 'rock', w); is('大きさの上限', w.ents.find(e => e.id === 'rock').size, 2); run('gat ra nu bo', 'rock', w); is('一段ずつ小さく', w.ents.find(e => e.id === 'rock').size, 1); }
{ const w = world(); run('gat ra mur', 'rock', w); is('石をふわふわにすると、ふわふわの仲間', who('mur', 'me', w).includes('rock'), true); is('変えた後も石の仲間', who('gat', 'me', w).includes('rock'), true); }
{ const w = world(); run('mur ra io', 'sheep', w); is('自分のものになる', who('io', 'me', w), ['me', 'sheep', 'cloud']); is('相手から見れば別', who('io', 'kid', w), ['kid']); run('mur ra nu io', 'sheep', w); is('手放す', who('io', 'me', w), ['me']); }
{ const w = world(); run('mur tio ra nu tio', 'cloud', w); const c = w.ents.find(e => e.id === 'cloud'); is('降りたものは、ほかのものに重ならない', w.ents.filter(e => e !== c && !e.a.sky && e.sp !== 'giant').every(e => Math.abs(e.x - c.x) > 40), true); }
{ const w = world(); World.run(w, S('tam ra io'), 'me', Lang); const L = w.ents.filter(e => e.owner === 'me').map(e => e.x).sort((a, b) => a - b); is('大勢を呼んでも、一か所に重ならない', L.every((x, i) => !i || x - L[i - 1] > 20), true); is('山のひとは、ふだんは「わたしのもの」にならない', w.ents.find(e => e.id === 'giant').owner, null); w.giantOk = true; World.run(w, S('bo tam ra io'), 'me', Lang); is('ゆるされた場面では、なる', w.ents.find(e => e.id === 'giant').owner, 'me'); }
is('巨人は小さくなれる', run('bo tam ra nu bo', 'giant').size, 0);
// 道
const road = (sp, x, o) => ({ exitX: 1330, ents: [World.make('me', 'me', 100, 490), World.make('x', sp, x, 490, Object.assign({ road: true }, o))] }), far = (w, s) => { s && World.run(w, S(s), 'me', Lang); return World.reach(w) > 1300; };
is('岩はふさぐ', far(road('rock', 500)), false); [['gat ra tio', 1], ['gat ra nu bo', 1], ['gat ra mur', 1], ['gat ra tam', 1], ['gat ra nu gat', 1], ['io ra tio', 1], ['io ra bo', 1], ['gat ra bo', 0], ['gat ra luk', 0]].forEach(([s, v]) => is('岩：' + s, far(road('rock', 500), s), !!v));
is('自分が石になると歩けない', far(road('rock', 500, { road: false }), 'io ra gat'), false);
{ const w = road('rock', 500, { road: false }); w.dark = [420, 800]; is('暗いと進めない', far(w), false); is('自分が光れば進める', far(w, 'io ra luk'), true); }
{ // でたらめな文を大量に：止まらない・例外を出さない・文の反復で値がこわれない
  const K = Object.keys(Lang.WORDS); let s = 7; const R = n => (s = (s * 16807) % 2147483647) % n; const w = world(); let n = 0; for (let i = 0; i < 40000; i++) { const t = Array.from({ length: 1 + R(9) }, () => K[R(K.length)]); World.run(w, t, R(2) ? 'me' : 'kid', Lang); World.reach(w); if (w.ents.some(e => !(e.size >= -1 && e.size <= 4) || !(e.x >= 0 && e.x <= 1280) || Object.keys(e.a).length !== 9)) n++; } is('でたらめ40000文で値がこわれない', n, 0); }
console.log(`${ng ? '不合格' : '合格'}　○${ok}　×${ng}`); process.exit(ng ? 1 : 0);
