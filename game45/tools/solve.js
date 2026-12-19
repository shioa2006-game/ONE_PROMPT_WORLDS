// 一手泥棒 ― 階の探索ツール（ネタバレを含む出力を出すので、結果はプレイヤー向け資料に載せない）
// 使い方:
//   node tools/solve.js            全階の最短手数・解の数・最少被弾を表示
//   node tools/solve.js 5 --lines  5階の最短解を列挙
//   node tools/solve.js 5 --tree   5階の1手目ごとの評価
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));
const FLOORS = require(path.join(__dirname, '..', 'js', 'floors.js'));

// 幅優先探索：最短勝利手数と、その手数での勝ち筋
function bfs(S0, maxDepth, opts) {
  opts = opts || {};
  let frontier = [{ S: S0, path: [] }];
  const seen = new Map();
  seen.set(R.key(S0), 0);
  const wins = [];
  for (let depth = 1; depth <= maxDepth; depth++) {
    const next = [];
    for (const node of frontier) {
      for (const a of R.actions(node.S)) {
        const r = R.step(node.S, a);
        if (!r) continue;
        const p = node.path.concat([a]);
        if (r.S.status === 'win') { if (!opts.pred || opts.pred(r.S)) wins.push({ path: p, S: r.S }); continue; }
        if (r.S.status === 'lose') continue;
        if (opts.maxDmg != null && r.S.st.dmg > opts.maxDmg) continue;
        const k = R.key(r.S) + (opts.keyDmg ? '#' + r.S.st.dmg : '');
        if (seen.has(k)) continue;
        seen.set(k, depth);
        next.push({ S: r.S, path: p });
      }
    }
    if (wins.length && !opts.all) return { depth, wins, states: seen.size };
    if (wins.length && opts.all) return { depth, wins, states: seen.size };
    frontier = next;
    if (!frontier.length) break;
    if (seen.size > (opts.cap || 3e6)) return { depth: null, wins: [], states: seen.size, capped: true };
  }
  return { depth: null, wins: [], states: seen.size };
}

function label(S, a) { return R.actionLabel(S, a); }

function pathLabels(S0, p) {
  let S = S0;
  const out = [];
  for (const a of p) {
    out.push(label(S, a));
    S = R.step(S, a).S;
  }
  return out.join(' → ');
}

function analyze(f, verbose) {
  const S0 = R.createState(f);
  const maxD = f.searchDepth || 7;
  const t0 = Date.now();
  const res = bfs(S0, maxD, {});
  const out = { id: f.id, par: f.par, best: res.depth, nWins: res.wins.length, states: res.states, ms: 0 };
  if (res.depth) {
    out.minDmgAtBest = Math.min(...res.wins.map(w => w.S.st.dmg));
    const firsts = new Set(res.wins.map(w => label(S0, w.path[0])));
    out.firstMoves = firsts.size;
    out.sample = pathLabels(S0, res.wins[0].path);
    // 無傷での最短
    const nd = bfs(S0, maxD + 2, { maxDmg: 0 });
    out.noDmgBest = nd.depth;
    out.noDmgSample = nd.depth ? pathLabels(S0, nd.wins[0].path) : null;
    if (f.trick) {
      const T = R.TRICKS[f.trick];
      const tr = bfs(S0, maxD + 2, { pred: T.test });
      out.trickBest = tr.depth;
      out.trickSample = tr.depth ? pathLabels(S0, tr.wins[0].path) : null;
    }
  }
  out.ms = Date.now() - t0;
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const ids = args.filter(a => /^\d+$/.test(a)).map(Number);
  const list = ids.length ? FLOORS.filter(f => ids.includes(f.id)) : FLOORS;
  for (const f of list) {
    if (args.includes('--lines')) {
      const S0 = R.createState(f);
      const res = bfs(S0, f.searchDepth || 7, {});
      console.log(require('./gen.js').ascii(f));
      console.log(`F${f.id} best=${res.depth} wins=${res.wins.length}`);
      const uniq = new Set();
      for (const w of res.wins) uniq.add(pathLabels(S0, w.path) + `  [被弾${w.S.st.dmg} 同士討ち${w.S.st.ff} 決め手:${w.S.st.finishHow}]`);
      [...uniq].slice(0, 40).forEach(l => console.log('  ' + l));
      continue;
    }
    if (args.includes('--tree')) {
      const S0 = R.createState(f);
      const par = f.par;
      console.log(`F${f.id} par=${par}`);
      for (const a of R.actions(S0)) {
        const r = R.step(S0, a);
        let tag;
        if (r.S.status === 'win') tag = 'WIN';
        else if (r.S.status === 'lose') tag = 'lose';
        else {
          const sub = bfs(r.S, Math.max(0, (f.searchDepth || 7) - 1), {});
          tag = sub.depth ? `勝ちまで残り${sub.depth}` : '勝ち筋なし(探索範囲)';
        }
        console.log(`  ${label(S0, a).padEnd(10)} 被弾${r.S.st.dmg}  ${tag}`);
      }
      continue;
    }
    const o = analyze(f);
    console.log(`F${String(f.id).padStart(2)} par=${o.par} best=${o.best} 勝ち筋=${o.nWins} 初手=${o.firstMoves} 最短時最少被弾=${o.minDmgAtBest} 無傷最短=${o.noDmgBest} 妙技[${f.trick || '-'}]最短=${o.trickBest || '-'} states=${o.states} ${o.ms}ms`);
    if (args.includes('-v')) {
      console.log('    例: ' + o.sample);
      console.log('    無傷例: ' + o.noDmgSample);
      if (f.trick) console.log('    妙技例: ' + o.trickSample);
    }
  }
}

if (require.main === module) main();
module.exports = { bfs, analyze, pathLabels };
