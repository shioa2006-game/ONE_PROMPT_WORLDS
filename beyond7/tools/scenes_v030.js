// 比較撮影と検証のための町を作り、セーブ（JSON）として書き出す（検証用。資材と建て方の解放は手で与えている）
// 使い方: node tools/scenes_v030.js 出力フォルダ [jsフォルダ]
//   jsフォルダに前の版の js/ を渡すと、その版のコードでセーブを作る（互換性の確認にも使う）
const fs = require('fs'), path = require('path'), vm = require('vm');
const OUT = process.argv[2] || '.';
const JS = process.argv[3] || path.join(__dirname, '..', 'js');
globalThis.FM = undefined;
for (const f of ['util.js', 'data.js', 'world.js', 'sim.js', 'story.js', 'save.js']) vm.runInThisContext(fs.readFileSync(path.join(JS, f), 'utf8'), { filename: f });
const FM = globalThis.FM, Sim = FM.Sim, D = FM.D;
// spawnAgent だけが使う Math.random を固定して、同じ町を作れるようにする
let seed = 1; Math.random = () => { seed = (Math.imul(seed, 48271) >>> 0) % 2147483647; return seed / 2147483647; };

const st = (x0, y0, x1, y1) => ({ kind: 'stairs', x0, y0, x1, y1 });
const pl = (x0, x1, y) => ({ kind: 'plat', x0, y0: y, x1, y1: y });
const ld = (x, y0, y1) => ({ kind: 'ladder', x0: x, y0, x1: x, y1 });
const lf = (x, y0, y1) => ({ kind: 'lift', x0: x, y0, x1: x, y1 });
const dg = (x0, y0, x1, y1) => ({ kind: 'dig', x0, y0, x1, y1 });
const b = (type, x, y) => ({ kind: 'building', type, x, y });

// 発展した町（夜市のあとの、いろいろな建物が集まった町）
const TOWN = [
  st(30, 98, 57, 71), b('market', 41, 97), st(66, 56, 62, 52), st(63, 51, 67, 47), b('altar', 63, 55), b('forge', 70, 44),
  st(61, 70, 48, 57), pl(48, 61, 56), st(68, 46, 62, 40), st(62, 39, 75, 26),
  b('house', 51, 54), b('house', 55, 54), b('lamp', 49, 55), b('house', 51, 51), b('lamp', 60, 55), b('smoke', 49, 97),
  b('house', 19, 96), b('house', 19, 93), b('house', 35, 93), b('house', 38, 96), b('swing', 26, 97), b('lamp', 34, 97), b('bench', 46, 89), b('flower', 48, 89), b('lamp', 45, 88),
  lf(54, 86, 98), pl(54, 54, 85), b('bench', 56, 86),
  b('bench', 77, 25), b('kiln', 94, 23), b('house', 98, 23), b('flower', 101, 24), b('tavern', 103, 22), b('loom', 110, 23), b('house', 115, 23), b('house', 115, 20), b('rack', 119, 24), b('dye', 122, 24),
  b('mill', 150, 21), b('bakery', 153, 23), b('house', 128, 20), b('lamp', 97, 24), b('lamp', 114, 24), b('flower', 126, 25), b('stall', 87, 24), b('stall', 90, 24), b('bench', 80, 25),
  dg(90, 65, 95, 68), b('house', 91, 68), b('lamp', 96, 69), dg(98, 72, 110, 75), b('house', 100, 73), b('house', 104, 73),
  pl(158, 165, 25), b('wax', 176, 23), b('house', 186, 23), b('house', 192, 23), b('flower', 180, 25), b('flower', 184, 25), b('bench', 168, 25), b('swing', 196, 24),
  pl(158, 165, 40), pl(158, 165, 52),
];

function unlockAll(S) { for (const k of Object.keys(D.B).concat(Object.keys(D.R))) S.unlocked[k] = true; S.w.longBridge = true; }
function runTo(S, day, hour) { while (Sim.dayOf(S) < day || (Sim.dayOf(S) === day && Sim.hourOf(S) < hour)) Sim.update(S, 1 / 20); }
function save(S, name) { fs.writeFileSync(path.join(OUT, name + '.json'), FM.Save.serialize(S)); console.log(name, 'day', Sim.dayOf(S), Sim.hourOf(S).toFixed(1) + 'h', 'pop', S.agents.length, 'structs', S.w.structs.size, 'market', S.market.state, 'ending', !!S.flags.ending); }

fs.mkdirSync(OUT, { recursive: true });
// 1. はじめたばかり
let S = Sim.newGame(20261220); runTo(S, 1, 9); save(S, 'start');
// 2. 発展した町（クリア後まで）
S = Sim.newGame(7); S.res = 99999; unlockAll(S);
const ok = [];
for (const p of TOWN) { const r = Sim.build(S, p); if (!r.ok) console.log('  置けない', JSON.stringify(p), r.reason); else ok.push(p); S.res = 99999; }
S.speed = 1; runTo(S, 3, 8); save(S, 'town3');
let guard = 0; while (!S.flags.ending && guard++ < 24 * 14) runTo(S, Math.floor((S.time + 1) / 24) + 1, (S.time + 1) % 24);
save(S, 'ending');
S.flags.endingShown = 1; S.res = 240; runTo(S, Sim.dayOf(S) + 1, 9); save(S, 'town');
