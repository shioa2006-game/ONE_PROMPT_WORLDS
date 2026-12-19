// 一手泥棒 ― ルールの単体テスト（node tools/rules_test.js）
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; console.log('  NG: ' + msg); }
}
function mk(map, units) { return R.createState({ id: 0, map: map || ['.....', '.....', '.....', '.....', '.....'], units }); }
function U(S, i) { return S.units[i]; }
function steal(S, i, dir) { return R.step(S, { type: 'steal', target: i, dir }); }
function test(name, fn) {
  const before = fail;
  try { fn(); } catch (e) { fail++; console.log('  例外: ' + e.stack); }
  console.log((fail === before ? 'OK  ' : 'NG  ') + name);
}

test('突き：1ダメージで押し出し、壁でぶつかると追加ダメージ', () => {
  const S = mk(null, [
    { k: 'thief', x: 1, y: 2 },
    { k: 'shield', x: 1, y: 3, o: 1 },
    { k: 'shield', x: 4, y: 2, o: 2, cap: true, hp: 3, stay: true }
  ]);
  // 怪盗が右を向いて突いても届かない（隣が空）
  let r = steal(S, 1, 1);
  ok(U(r.S, 2).hp === 3, '空振りで隊長が無傷');
  // 盗まれた盾兵は動かない
  ok(r.ev.some(e => e.t === 'skip' && e.u === 1), '盗まれた敵はスキップ');
  // 隊長は stay なので位置が変わらない
  ok(U(r.S, 2).x === 4, '隊長はその場');
});

test('突きで壁に押し込むと合計2ダメージ', () => {
  const S = mk(null, [
    { k: 'thief', x: 3, y: 2 },
    { k: 'shield', x: 3, y: 3, o: 1 },
    { k: 'shield', x: 4, y: 2, o: 2, cap: true, hp: 3, stay: true }
  ]);
  const r = steal(S, 1, 1);
  ok(U(r.S, 2).hp === 1, '壁ドンで2ダメージ (hp=' + U(r.S, 2).hp + ')');
  ok(r.ev.some(e => e.t === 'bump' && e.wall), '壁衝突イベント');
});

test('突きで兵どうしをぶつけると両方に1ダメージ', () => {
  const S = mk(null, [
    { k: 'thief', x: 0, y: 2 },
    { k: 'shield', x: 0, y: 3, o: 1 },
    { k: 'shield', x: 1, y: 2, o: 2, cap: true, hp: 3, stay: true },
    { k: 'cannon', x: 2, y: 2, o: 3, hp: 2 }
  ]);
  const r = R.step(S, { type: 'steal', target: 1, dir: 1 }, { playerOnly: true });
  ok(U(r.S, 2).hp === 1, '隊長 3→1');
  ok(U(r.S, 3).hp === 1, '砲兵 2→1');
  // 続く敵の手番で、砲兵の砲撃が隣の隊長に当たってとどめになる
  const r2 = steal(S, 1, 1);
  ok(r2.S.status === 'win' && r2.S.st.finisher === 3, '砲兵の砲撃がとどめ');
});

test('砲撃は最初の相手で止まり、穴は飛び越え、柱で止まる', () => {
  const S = mk(['.....', '.....', '.o.#.', '.....', '.....'], [
    { k: 'thief', x: 0, y: 2 },
    { k: 'cannon', x: 0, y: 0, o: 1 },
    { k: 'shield', x: 4, y: 2, o: 2, cap: true, hp: 2, stay: true }
  ]);
  const tr = R.trace(S, 0, 2, 1);
  ok(tr.stop === 'pillar' && tr.end[0] === 3, '柱で止まる');
  const S2 = mk(['.....', '.....', '.o...', '.....', '.....'], [
    { k: 'thief', x: 0, y: 2 },
    { k: 'cannon', x: 0, y: 0, o: 1 },
    { k: 'shield', x: 4, y: 2, o: 2, cap: true, hp: 2, stay: true }
  ]);
  const tr2 = R.trace(S2, 0, 2, 1);
  ok(tr2.hit && tr2.hit.id === 2, '穴を越えて隊長に当たる');
});

test('避けると砲撃が後ろの隊長に当たる（同士討ち）', () => {
  const S = mk(null, [
    { k: 'thief', x: 2, y: 2 },
    { k: 'cannon', x: 0, y: 2, o: 1 },
    { k: 'shield', x: 4, y: 2, o: 2, cap: true, hp: 1, stay: true }
  ]);
  const r = R.step(S, { type: 'move', dir: 0 });
  ok(r.S.status === 'win', '勝利');
  ok(r.S.st.finisher === 1 && r.S.st.ff === 1, '決め手は砲兵、同士討ち1');
});

test('押し出された敵の予告は位置といっしょに動く', () => {
  const S = mk(null, [
    { k: 'thief', x: 1, y: 1 },
    { k: 'shield', x: 1, y: 2, o: 1 },
    { k: 'cannon', x: 3, y: 4, o: 2, face: 0 },
    { k: 'shield', x: 2, y: 1, o: 3, cap: true, hp: 2, stay: true }
  ]);
  ok(U(S, 2).intent.dir === 0, '砲兵は上向き');
  const r = steal(S, 1, 1);
  ok(r.S.status === 'win', '押し込みで勝利');
});

test('鉤縄：引き寄せ、途中の穴に落とす', () => {
  const S = mk(['.....', '.....', '..o..', '.....', '.....'], [
    { k: 'thief', x: 0, y: 2 },
    { k: 'hook', x: 0, y: 4, o: 1 },
    { k: 'shield', x: 4, y: 2, o: 2, cap: true, hp: 5, stay: true }
  ]);
  const r = steal(S, 1, 1);
  ok(r.S.status === 'win', '穴に落ちて勝利');
  ok(r.ev.some(e => e.t === 'fall'), '落下イベント');
  // 怪盗は落ちない：鉤兵に引かれても穴の手前で止まる
  const S2 = mk(['.....', '.....', '..o..', '.....', '.....'], [
    { k: 'thief', x: 4, y: 2 },
    { k: 'hook', x: 0, y: 2, o: 1 },
    { k: 'shield', x: 4, y: 4, o: 2, cap: true, hp: 5, stay: true }
  ]);
  const r2 = R.step(S2, { type: 'wait' });
  const th = R.thiefOf(r2.S);
  ok(th.x === 3 && th.y === 2 && th.alive, '怪盗は穴の手前で止まる (' + th.x + ',' + th.y + ')');
});

test('爆弾：2マス先の十字、使い手は巻き込まれない', () => {
  const S = mk(null, [
    { k: 'thief', x: 2, y: 4 },
    { k: 'bomber', x: 0, y: 4, o: 1 },
    { k: 'shield', x: 2, y: 2, o: 2, cap: true, hp: 3, stay: true },
    { k: 'shield', x: 1, y: 2, o: 3 },
    { k: 'shield', x: 2, y: 1, o: 4 }
  ]);
  const r = steal(S, 1, 0);
  ok(U(r.S, 2).hp === 2, '隊長に1');
  ok(!U(r.S, 3).alive && !U(r.S, 4).alive, '周りの兵も倒れる');
  ok(R.thiefOf(r.S).hp === 3, '怪盗は無傷');
});

test('入替：最初の相手と位置を入れ替え、狙いが身代わりに当たる', () => {
  const S = mk(null, [
    { k: 'thief', x: 2, y: 2 },
    { k: 'mirror', x: 0, y: 0, o: 1, face: 1 },
    { k: 'cannon', x: 2, y: 0, o: 2 },
    { k: 'cannon', x: 0, y: 2, o: 3 },
    { k: 'shield', x: 2, y: 4, o: 4, cap: true, hp: 2, stay: true }
  ]);
  // 怪盗は下へ入替 → 隊長が(2,2)へ。砲兵2門が隊長を撃つ
  const r = steal(S, 1, 2);
  ok(r.S.status === 'win', '身代わりで勝利 status=' + r.S.status);
  ok(R.thiefOf(r.S).y === 4, '怪盗は隊長の位置へ');
});

test('火薬樽：誘爆の連鎖', () => {
  const S = mk(null, [
    { k: 'thief', x: 1, y: 0 },
    { k: 'cannon', x: 0, y: 4, o: 1, face: 1 },
    { k: 'keg', x: 2, y: 4 },
    { k: 'keg', x: 3, y: 4 },
    { k: 'shield', x: 4, y: 4, o: 2, cap: true, hp: 1, stay: true }
  ]);
  const r = R.step(S, { type: 'wait' });
  ok(r.S.status === 'win', '樽の連鎖で隊長撃破');
  ok(r.ev.filter(e => e.t === 'keg').length === 2, '2回の爆発');
  ok(r.S.st.finisher === 1, '決め手は砲兵の手柄');
});

test('行動前に倒された敵は行動しない', () => {
  const S = mk(null, [
    { k: 'thief', x: 2, y: 2 },
    { k: 'cannon', x: 0, y: 2, o: 1 },
    { k: 'cannon', x: 4, y: 2, o: 2 },
    { k: 'shield', x: 0, y: 0, o: 3, cap: true, hp: 3, stay: true }
  ]);
  // 怪盗が上に避ける → 1番の砲撃が2番を倒す → 2番は撃たない
  const r = R.step(S, { type: 'move', dir: 0 });
  ok(!U(r.S, 2).alive, '2番が倒れた');
  ok(!r.ev.some(e => e.t === 'act' && e.u === 2), '2番は行動しない');
  ok(U(r.S, 1).alive, '1番は無事');
});

test('零時は直前に盗んで使った技を真似る', () => {
  const S = mk(null, [
    { k: 'thief', x: 2, y: 4 },
    { k: 'shield', x: 2, y: 3, o: 1 },
    { k: 'boss', x: 2, y: 0, o: 2 }
  ]);
  ok(U(S, 2).intent.tech === 'shot', '最初は砲撃');
  const r = steal(S, 1, 3);
  ok(U(r.S, 2).intent.tech === 'thrust', '突きを真似る');
  const r2 = R.step(r.S, { type: 'move', dir: 1 });
  ok(U(r2.S, 2).intent.tech === 'shot', '移動の後は砲撃に戻る');
});

test('勝利と敗北が同時なら先に起きた方', () => {
  // 隊長とぶつかって怪盗が倒れる前に隊長が倒れる
  const S = mk(null, [
    { k: 'thief', x: 2, y: 2 },
    { k: 'shield', x: 2, y: 1, o: 1, hp: 2 },
    { k: 'shield', x: 2, y: 3, o: 2, cap: true, hp: 1, stay: true }
  ]);
  // 盾兵(上)が怪盗を突く → 怪盗が下に押されて隊長とぶつかる
  const S2 = R.clone(S);
  R.thiefOf(S2).hp = 2;
  const r = R.step(S2, { type: 'wait' });
  // 盾兵(1)の突き：怪盗 2→1、押されて隊長と衝突：怪盗 1→0 で敗北が先
  ok(r.S.status === 'lose', '先に怪盗が倒れる status=' + r.S.status);
});

test('Undo用：stepは元の状態を変えない', () => {
  const S = mk(null, [
    { k: 'thief', x: 1, y: 2 },
    { k: 'shield', x: 1, y: 3, o: 1 },
    { k: 'shield', x: 2, y: 2, o: 2, cap: true, hp: 2, stay: true }
  ]);
  const k0 = R.key(S);
  R.step(S, { type: 'steal', target: 1, dir: 1 });
  R.step(S, { type: 'wait' });
  ok(R.key(S) === k0, '元の状態が保たれる');
});

test('盾兵は一歩近づいてから向き直る', () => {
  const S = mk(null, [
    { k: 'thief', x: 0, y: 0 },
    { k: 'shield', x: 3, y: 0, o: 1 },
    { k: 'shield', x: 4, y: 4, o: 2, cap: true, hp: 2, stay: true }
  ]);
  const r = R.step(S, { type: 'wait' });
  ok(U(r.S, 1).x === 2 && U(r.S, 1).intent.dir === 3, '左へ一歩、左向き');
  const r2 = R.step(r.S, { type: 'wait' });
  ok(U(r2.S, 1).x === 1 && U(r2.S, 1).intent.dir === 3, '隣まで来て怪盗を向く');
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
