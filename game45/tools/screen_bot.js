// 一手泥棒 ― 「画面の見通しだけを総当たりする人」のボット（課題7-1の確認用）
// 毎手番、全部の手にマウスを合わせて見通しを見比べ、いちばん良さそうな手を選ぶ人をまねる。
// 使う情報は、画面に出るものだけ：
//   ・怪盗の手の直接の結果（隊長へのダメージ、「怪盗の一撃で決着」）
//   ・この手番に怪盗が受けるダメージと、倒れるかどうか
//   ・怪盗の手のあとの盤で、隊長（零時）を狙っている攻撃の数（行動順の札と「隊長（残りN）を狙う攻撃」の行）と隊長の残り体力
// 敵どうしの連鎖の結末（押された敵や入れかわった敵のその後、樽の誘爆、隊長が本当に倒れるか）は使わない。
//   node tools/screen_bot.js
'use strict';
const path = require('path');
global.window = global;
global.ITTE = {};
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
ITTE.Rules = R;
require(path.join(__dirname, '..', 'js', 'art.js'));
require(path.join(__dirname, '..', 'js', 'view.js'));
const V = ITTE.View;
const FLOORS = require(path.join(__dirname, '..', 'js', 'floors.js'));

function capHp(S) {
  let s = 0;
  for (const u of S.units) if (u.alive && (u.cap || u.k === 'boss')) s += u.hp;
  return s;
}

// 画面の見通しから読み取れる「良さ」
function screenScore(S, a) {
  const pre = R.step(S, a, { playerOnly: true });
  const full = R.step(S, a);
  if (!pre || !full) return null;
  const th = R.thiefOf(S);
  let dmg = 0;
  for (const e of full.ev) if (e.t === 'dmg' && e.u === th.id) dmg += e.n;
  const lose = full.S.status === 'lose';
  if (pre.S.status === 'win') return { a, score: 1e6, guess: 'win' };
  const X = pre.S;
  const direct = capHp(S) - capHp(X);
  let aims = 0;
  for (const e of R.enemies(X)) {
    if (!e.alive || e.robbed || !e.intent) continue;
    const info = V.aimInfo(X, e);
    if (!info) continue;
    const hits = info.tech === 'bomb' ? (info.hits || []) : (info.hit ? [info.hit] : []);
    if (hits.some(u => u.cap || u.k === 'boss')) aims++;
  }
  const left = capHp(X);
  const expect = Math.min(aims, left);
  return { a, score: (lose ? -1e6 : 0) + (direct + expect) * 100 + (aims >= left && left > 0 ? 500 : 0) - dmg * 40, guess: aims >= left ? 'cap-falls?' : '' };
}

function run(floor, maxT) {
  let S = R.createState(floor);
  const log = [];
  for (let t = 0; t < (maxT || 12); t++) {
    let best = null;
    for (const a of R.actions(S)) {
      const x = screenScore(S, a);
      if (x && (!best || x.score > best.score)) best = x;
    }
    log.push(R.actionLabel(S, best.a));
    S = R.step(S, best.a).S;
    if (S.status !== 'play') break;
  }
  return { status: S.status, turns: S.turn, dmg: S.st.dmg, log };
}

if (require.main === module) {
  console.log('画面の見通しだけを総当たりする方針（最大12手番）');
  for (const f of FLOORS) {
    const r = run(f);
    const res = r.status === 'win' ? `○${r.turns}手` + (r.dmg ? `（被弾${r.dmg}）` : '') : r.status === 'lose' ? '×負け' : `△${r.turns}手番で決着せず`;
    console.log(`F${String(f.id).padStart(2)} 定刻${f.par}  ${res}`);
    if (process.argv.includes('-v')) console.log('     ' + r.log.join(' → '));
  }
}
module.exports = { run, screenScore };
