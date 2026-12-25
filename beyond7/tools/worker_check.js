// 働き手の割り当て・引っ越しの到着地点・働き手がいない理由を確かめる（検証用）
// 使い方: node tools/worker_check.js [種=7,11,3]
//   環境変数 FM_JS=読み込む js フォルダ（前の版とくらべるとき。例 作業用フォルダ/v031/beyond7/js）
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.FM_JS ? path.resolve(process.env.FM_JS) : path.join(__dirname, '..', 'js');
globalThis.FM = undefined;
for (const f of ['util.js', 'data.js', 'world.js', 'sim.js', 'story.js', 'save.js']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const { Sim, World: Wd, D, Save } = globalThis.FM, W = D.W, idx = (x, y) => y * W + x;
const SEEDS = (process.argv[2] || '7,11,3').split(',').map(Number);
let ng = 0;
const ok = (c, t) => { console.log((c ? 'OK  ' : 'NG  ') + t); if (!c) ng++; };
const st = (x0, y0, x1, y1) => ({ kind: 'stairs', x0, y0, x1, y1 }), pl = (x0, y0, x1, y1) => ({ kind: 'plat', x0, y0, x1, y1 }), b = (type, x, y) => ({ kind: 'building', type, x, y });
// 浜・坑道・崖の上・谷の向こうを階段と橋でつないだ町
const ROAD = [st(30, 98, 57, 71), st(61, 70, 48, 57), pl(48, 56, 61, 56), st(66, 56, 62, 52), st(63, 51, 67, 47), st(68, 46, 62, 40), st(62, 39, 75, 26), pl(158, 25, 165, 25)];
const put = (S, sp) => { const r = Sim.build(S, sp, { noUndo: true }); if (!r.ok) throw new Error((sp.type || sp.kind) + '：' + r.reason); return r.id; };
const near = (S, t, x, y) => { const s = Wd.findSite(S.w, t, x, y, 14); return put(S, b(t, s.x, s.y)); };
const step = (S, h) => { const e = S.time + h; while (S.time < e) Sim.update(S, 1 / 20); };
function town(seed, road) { const S = Sim.newGame(seed); S.res = 99999; for (const k of Object.keys(D.B).concat(Object.keys(D.R))) S.unlocked[k] = true; if (road) for (const p of ROAD) put(S, p); return S; }
const B = (S, id) => S.w.structs.get(id), names = (S, id) => B(S, id).workers.map(i => Sim.agentById(S, i).name).join('・') || 'なし';
// 職の帳じり：一人一職で、住民の側と建物の側が合い、働けない人がついていない
function ledgerOK(S) {
  const seen = new Set();
  for (const s of S.w.structs.values()) if (s.kind === 'building' && D.B[s.type].workers) for (const id of s.workers) { const a = Sim.agentById(S, id); if (!a || a.job !== s.id || seen.has(id) || a.age !== 'adult' || (D.B[s.type].com && D.B[s.type].com !== a.com)) return false; seen.add(id); }
  return S.agents.every(a => !a.job || seen.has(a.id)) && [...S.w.structs.values()].every(s => s.kind !== 'building' || s.workers.length <= (D.B[s.type].workers || 0));
}

console.log('== 1 パン窯と風車を先に建ててから、機織り小屋を建てる');
for (const seed of SEEDS) {
  const S = town(seed, true);
  put(S, b('market', 41, 97)); put(S, b('forge', 88, 23)); step(S, 30);
  const bk = put(S, b('bakery', 132, 23)), ml = near(S, 'mill', 104, 25); step(S, 4);
  const before = names(S, bk) + '／' + names(S, ml), lm = put(S, b('loom', 140, 23)); step(S, 1);
  const at = names(S, lm); step(S, 6 * 24);
  ok(B(S, lm).workers.length > 0 && (B(S, lm).sales || 0) >= 2 && S.lantern.vine.goods && ledgerOK(S), `種${seed}：パン窯／風車=${before} → 機織り小屋=${at}、6日で ${B(S, lm).sales || 0} 売れた（いま パン窯=${names(S, bk)} 風車=${names(S, ml)}）`);
}

console.log('== 2 どの一族でも、自慢の工房にまず一人つく（二つめの工房も）');
{
  const CASE = [['fish', ['tavern', 'bakery', 'mill'], [28, 98], ['market', 'smoke']], ['fire', ['tavern', 'bakery', 'mill'], [100, 70], ['forge', 'kiln']], ['vine', ['bakery', 'mill', 'rack'], [130, 25], ['loom', 'dye']], ['bee', ['bakery', 'mill'], [185, 25], ['wax']]];
  for (const [c, first, at, pride] of CASE) {
    const S = town(7, true);
    if (c === 'fire') for (const x of [90, 98, 104, 110]) put(S, { kind: 'dig', x0: x, y0: 66, x1: x + 4, y1: 68 });
    if (c === 'bee') { S.beeKnown = true; }
    // ほかの一族が先に取らないよう、その一族の大人を先にほかの仕事場へつける
    const ad = S.agents.filter(a => a.com === c && a.age === 'adult'), ids = [];
    for (const t of first.slice(0, ad.length)) { const s = Wd.findSite(S.w, t, at[0], at[1], 30); if (s) ids.push(put(S, b(t, s.x, s.y))); }
    ids.forEach((id, k) => { const s = B(S, id); if (D.B[s.type].com && D.B[s.type].com !== c) return; s.workers = [ad[k].id]; ad[k].job = id; });
    step(S, 1);
    const all = [];
    for (const t of pride) { const s = Wd.findSite(S.w, t, at[0], at[1], 40); const id = put(S, b(t, s.x, s.y)); step(S, 1); all.push(id); }
    ok(all.every(id => B(S, id).workers.length > 0) && ledgerOK(S), D.COMS[c].name + '：' + all.map(id => D.B[B(S, id).type].name + '=' + names(S, id)).join('、') + '（いま ' + ids.map(id => D.B[B(S, id).type].name + '=' + names(S, id)).join('、') + '）');
  }
}

console.log('== 3 割り当てが行ったり来たりしない');
{
  const S = town(7, true);
  for (const p of [b('market', 41, 97), b('forge', 88, 23), b('bakery', 132, 23), b('loom', 140, 23)]) put(S, p);
  near(S, 'mill', 104, 25); near(S, 'dye', 126, 25); near(S, 'wax', 180, 25); near(S, 'tavern', 96, 25); step(S, 2);
  const snap = () => S.agents.filter(a => a.job).map(a => a.id + a.job).join(), s0 = snap(); let ch = 0;
  for (let d = 0; d < 6; d++) { S.jobDirty = true; step(S, 24); if (snap() !== s0) ch++; }
  ok(ch === 0 && ledgerOK(S), '6日のあいだ、だれの仕事も変わらない：' + S.agents.filter(a => a.job).map(a => a.name + '=' + D.B[B(S, a.job).type].name).join(' '));
}

console.log('== 4 引っ越してきた人が、その日のうちに家まで行ける');
{
  // 一族ごとの家の場所。火使いのお年寄りは、はしごしかない下の坑道からは上がれない
  const HOME = { fish: [26, 98], fire: [66, 56], vine: [122, 25], bee: [178, 25] };
  for (const c of ['fish', 'fire', 'vine', 'bee']) {
    let n = 0, stuck = 0, far = 0; const age = {};
    for (const seed of SEEDS) {
      const S = town(seed, true); if (c === 'bee') S.beeKnown = true;
      for (let k = 0; k < 3; k++) { const s = Wd.findSite(S.w, 'house', HOME[c][0] + k * 3, HOME[c][1], 12); if (s) { const id = put(S, b('house', s.x, s.y)); B(S, id).com = c; } }
      const old = new Set(S.agents.map(a => a.id)), come = new Map();
      const end = S.time + 6 * 24;
      while (S.time < end) {
        step(S, 0.5);
        for (const a of S.agents) if (!old.has(a.id) && a.com === c) { const v = come.get(a.id) || { t: S.time, a, c0: a.cell, moved: false }; come.set(a.id, v); if (a.cell !== v.c0 || a.stats.trips) v.moved = true; }
      }
      for (const v of come.values()) { if (S.time - v.t < 20) continue; n++; age[v.a.age] = (age[v.a.age] || 0) + 1; if (!v.moved && v.c0 !== Sim.homeCell(S, v.a)) { stuck++; console.log('    動けない：', v.a.name, v.a.age, '種', seed, '着いた所', v.c0 % W, (v.c0 / W) | 0, '家', B(S, v.a.home).x, B(S, v.a.home).y, v.a.act && v.a.act.label); } if (!Wd.findPath(S.w, v.a.cell, Sim.homeCell(S, v.a), v.a.prof)) far++; }
    }
    ok(n > 0 && !stuck && !far, `${D.COMS[c].name}：来た人 ${n}（${Object.entries(age).map(([k, v]) => k + v).join(' ')}）　動けない ${stuck}　家へ帰れない ${far}`);
  }
}

console.log('== 5 入り口がふさがっていても、立てる所に着く');
{
  const S = town(7, true); let bad = 0, n = 0;
  put(S, { kind: 'dig', x0: 110, y0: 26, x1: 112, y1: 28 }); for (const x of [115, 118]) B(S, near(S, 'house', x, 25)).com = 'vine';
  const old = new Set(S.agents.map(a => a.id));
  for (let d = 0; d < 5 * 48; d++) { step(S, 0.5); for (const a of S.agents) if (!old.has(a.id)) { old.add(a.id); n++; if (!Wd.findPath(S.w, a.cell, Sim.homeCell(S, a), a.prof)) bad++; } }
  ok(n > 0 && !bad, `入り口の地面が掘られている：来た人 ${n}、立ち往生 ${bad}`);
}

console.log('== 6 働き手がいない理由');
if (Sim.whyNoWorker) {
  const S = town(7, true); const y = (id) => Sim.whyNoWorker(S, B(S, id));
  const l1 = put(S, b('loom', 140, 23)); step(S, 1); const l2 = near(S, 'dye', 126, 25), l3 = near(S, 'loom', 116, 25); step(S, 1);
  const r = y(l3); ok(!B(S, l3).workers.length && r.com === 'vine' && r.busy.length === 2 && !r.cut.length && !r.soon, '蔦編みの三つめの工房：' + r.busy.map(o => o.a.name + '=' + D.B[o.at.type].name).join('、'));
  const T = town(7, false), f = put(T, b('market', 41, 97)); ok(Sim.whyNoWorker(T, B(T, f)).soon, '建てた直後（時間がとまっている）：まもなく来る');
  const k = Wd.findSite(T.w, 'loom', 20, 97, 14), g = put(T, b('loom', k.x, k.y)); step(T, 1); const q = Sim.whyNoWorker(T, B(T, g));
  console.log('    浜の機織り小屋（道なし）：働き手 ' + names(T, g) + '　通えない ' + q.cut.map(a => a.name).join('・'));
} else ok(false, '理由を調べる処理がない版');

console.log('== 7 前の版のセーブ：働き手0人の町と、到着地点で動けない人');
{
  const S = town(7, true);
  put(S, b('market', 41, 97)); put(S, b('forge', 88, 23)); const bk = put(S, b('bakery', 132, 23)), ml = near(S, 'mill', 104, 25), lm = put(S, b('loom', 140, 23)); const h = near(S, 'house', 66, 56); step(S, 1);
  // 前の版の状態を作る：蔦編みの二人をパン窯と風車へ
  const [p, q] = S.agents.filter(a => a.com === 'vine' && a.age === 'adult');
  for (const s of S.w.structs.values()) if (s.workers) s.workers = s.workers.filter(id => id !== p.id && id !== q.id);
  B(S, bk).workers = [p.id]; p.job = bk; B(S, ml).workers = [q.id]; q.job = ml; for (const a of S.agents) if (a !== p && a !== q && (a.job === bk || a.job === ml)) a.job = null;
  B(S, h).com = 'fire'; const e = Sim.spawnAgent(S, { name: 'ためし', com: 'fire', age: 'elder', sex: 'm', traits: ['のんびり'], look: { skin: 1, hair: 1 }, newcomer: true }, h); B(S, h).residents.push(e.id); Sim.setCell(S, e, idx(130, 83));
  const T = Save.deserialize(Save.serialize(S)); step(T, 1);
  const e2 = Sim.agentById(T, e.id);
  ok(B(T, lm).workers.length === 1 && ledgerOK(T), '読みこむとすぐ、機織り小屋に ' + names(T, lm) + ' がつく');
  ok(!!Wd.findPath(T.w, e2.cell, Sim.homeCell(T, e2), e2.prof), '下の坑道で動けなかったお年寄りが、家へ帰れる');
  step(T, 5 * 24); ok((B(T, lm).sales || 0) >= 2, '5日で ' + (B(T, lm).sales || 0) + ' 売れた');
}
console.log(ng ? 'NG が ' + ng + ' 件' : 'すべて OK');
process.exit(ng ? 1 : 0);
