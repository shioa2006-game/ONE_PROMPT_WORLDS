// 一手泥棒 ― 方針ボット
// ボットは盤面の全情報と「その手番の結果」を完全に先読みできる（人間の画面より多くを知っている）。
// 人間の難しさの証拠にはしない。単純な方針で突破できてしまう階を見つけるために使う。
//   node tools/bots.js           全階×全方針の結果表
//   node tools/bots.js 7 greedy  7階を greedy で1手ずつ表示
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
const FLOORS = require(path.join(__dirname, '..', 'js', 'floors.js'));

const POWER = { bomb: 4, shot: 3, thrust: 2, hook: 1, swap: 1 };

function capHp(S) {
  let s = 0;
  for (const u of S.units) if (u.alive && (u.cap || u.k === 'boss')) s += u.hp;
  return s;
}
function enemyHp(S) {
  let s = 0;
  for (const u of S.units) if (u.alive && u.k !== 'thief' && u.k !== 'keg') s += u.hp;
  return s;
}
function thiefHp(S) { const t = R.thiefOf(S); return t && t.alive ? t.hp : 0; }

// 怪盗の行動だけによる隊長へのダメージ
function directCapDmg(S, a) {
  const r = R.step(S, a, { playerOnly: true });
  if (!r) return -1;
  if (r.S.status === 'win') return 99;
  return capHp(S) - capHp(r.S);
}

function evalTurn(S, a) {
  const r = R.step(S, a);
  if (!r) return null;
  return {
    a, r,
    win: r.S.status === 'win',
    lose: r.S.status === 'lose',
    capDmg: capHp(S) - capHp(r.S),
    selfDmg: thiefHp(S) - thiefHp(r.S),
    enemyDmg: enemyHp(S) - enemyHp(r.S),
    ff: r.S.st.ff - S.st.ff,
    direct: directCapDmg(S, a)
  };
}

function pickBy(list, score) {
  let best = null, bs = -Infinity;
  for (const x of list) {
    const s = score(x);
    if (s > bs) { bs = s; best = x; }
  }
  return best;
}

const POLICIES = {
  // 強そうな技を優先して盗み、隊長に向ける（隊長に当たる向きがなければ一番強そうな向き）
  strong(S) {
    const acts = R.actions(S).map(a => evalTurn(S, a)).filter(Boolean);
    const steals = acts.filter(x => x.a.type === 'steal');
    if (!steals.length) return pickBy(acts, x => -x.selfDmg).a;
    return pickBy(steals, x => {
      const e = R.byId(S, x.a.target);
      return POWER[e.intent.tech] * 100 + x.direct * 10 + x.enemyDmg;
    }).a;
  },
  // 自分への攻撃を防ぐことを最優先（その中で隊長へのダメージ）
  defend(S) {
    const acts = R.actions(S).map(a => evalTurn(S, a)).filter(Boolean);
    return pickBy(acts, x => (x.win ? 1e6 : 0) - x.selfDmg * 1000 + x.capDmg * 10 + x.enemyDmg).a;
  },
  // 隊長への直接攻撃を優先（自分の一撃のダメージだけを見る）
  direct(S) {
    const acts = R.actions(S).map(a => evalTurn(S, a)).filter(Boolean);
    return pickBy(acts, x => x.direct * 1000 - x.selfDmg * 10 + x.capDmg).a;
  },
  // 敵の攻撃を残して同士討ちを狙う（移動・見送りを好む）
  ff(S) {
    const acts = R.actions(S).map(a => evalTurn(S, a)).filter(Boolean);
    return pickBy(acts, x => (x.win ? 1e6 : 0) + x.ff * 100 + (x.a.type !== 'steal' ? 30 : 0) - x.selfDmg * 60 + x.capDmg * 20).a;
  },
  // その手番の結果を全部見比べて一番よいものを選ぶ（予告を総当たりする人の上限）
  greedy(S) {
    const acts = R.actions(S).map(a => evalTurn(S, a)).filter(Boolean);
    return pickBy(acts, x => (x.win ? 1e6 : 0) + (x.lose ? -1e6 : 0) + x.capDmg * 100 - x.selfDmg * 40 + x.enemyDmg * 5).a;
  },
  // 2手先まで読む（あえて移動して次の手番を有利にする方針）
  look2(S) {
    const acts = R.actions(S).map(a => evalTurn(S, a)).filter(Boolean);
    return pickBy(acts, x => {
      if (x.win) return 1e7;
      if (x.lose) return -1e7;
      let best = -Infinity;
      for (const b of R.actions(x.r.S)) {
        const y = evalTurn(x.r.S, b);
        if (!y) continue;
        const s = (y.win ? 1e5 : 0) + (y.lose ? -1e5 : 0) + (x.capDmg + y.capDmg) * 100 - (x.selfDmg + y.selfDmg) * 40;
        if (s > best) best = s;
      }
      return best;
    }).a;
  },
  // 何もしない（見送りだけ）
  wait() { return { type: 'wait' }; },
  // ランダム（再現性のため簡易乱数）
  random(S, rng) {
    const acts = R.actions(S);
    return acts[Math.floor(rng() * acts.length)];
  }
};

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function run(floor, policy, opts) {
  opts = opts || {};
  let S = R.createState(floor);
  const rng = mulberry(opts.seed || 1);
  const maxT = opts.maxTurns || 12;
  const log = [];
  for (let t = 0; t < maxT; t++) {
    const a = POLICIES[policy](S, rng);
    log.push(R.actionLabel(S, a));
    const r = R.step(S, a);
    S = r.S;
    if (S.status !== 'play') break;
  }
  return { status: S.status, turns: S.turn, dmg: S.st.dmg, ff: S.st.ff, log };
}

function main() {
  const args = process.argv.slice(2);
  const ids = args.filter(a => /^\d+$/.test(a)).map(Number);
  const pol = args.find(a => POLICIES[a]);
  const list = ids.length ? FLOORS.filter(f => ids.includes(f.id)) : FLOORS;
  if (pol) {
    for (const f of list) {
      const r = run(f, pol);
      console.log(`F${f.id} ${pol}: ${r.status} ${r.turns}手 被弾${r.dmg} 同士討ち${r.ff}`);
      console.log('   ' + r.log.join(' → '));
    }
    return;
  }
  const names = ['strong', 'defend', 'direct', 'ff', 'greedy', 'look2', 'wait'];
  console.log('階  par | ' + names.map(n => n.padEnd(9)).join('') + ' random(勝率/20)');
  for (const f of list) {
    const cells = names.map(n => {
      const r = run(f, n);
      return (r.status === 'win' ? `○${r.turns}手` + (r.dmg ? `-${r.dmg}` : '') : r.status === 'lose' ? '×負' : '△' + r.turns).padEnd(9);
    });
    let rw = 0;
    for (let s = 1; s <= 20; s++) if (run(f, 'random', { seed: s }).status === 'win') rw++;
    console.log(`F${String(f.id).padStart(2)} ${String(f.par).padStart(3)} | ` + cells.join('') + ` ${rw}/20`);
  }
}

if (require.main === module) main();
module.exports = { POLICIES, run, evalTurn, capHp };
