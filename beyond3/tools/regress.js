// 回帰テスト：原版 game4（main.js ごと node で動かす）と、Beyond の進行ルール（js/flow.js）を、
// 同じ種・同じ入力で並べて動かし、操作のたびに状態（sim.js の S、ずらし・固定・工房の持ち物、保存データ、記録）を比べる。
//
//   node beyond3/tools/regress.js [ゲーム数=40] [開始の種=1]
//
// 入力は「でたらめ」と「工夫する」の二つの方針から作る。どちらも、
// 失敗と差し入れ・積み荷・工房の全操作（拒否される操作も含む）・保存からの再開・荒海を通る。
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame4 } = require('./headless.js');

const ROOT = path.resolve(__dirname, '..', '..');
const N = +process.argv[2] || 40;
const SEED0 = +process.argv[3] || 1;

// sim.js は原版と同一ファイルであること
const simA = fs.readFileSync(path.join(ROOT, 'game4/js/sim.js'));
const simB = fs.readFileSync(path.join(ROOT, 'beyond3/js/sim.js'));
if (!simA.equals(simB)) { console.error('NG: beyond3/js/sim.js が原版 game4/js/sim.js と異なる'); process.exit(1); }

const LR = require('../js/sim.js');
const F = require('../js/flow.js');

function prng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const stats = { games: 0, actions: 0, compares: 0, nights: 0, endings: 0, fails: 0, cargo: 0, reloads: 0, hard: 0,
  ops: {}, denies: {} };
const count = (k, o) => { (o || stats.ops)[k] = ((o || stats.ops)[k] || 0) + 1; };

function runGame(seed, hard, policy) {
  const rnd = prng(seed * 31 + 7);
  const ri = (n) => Math.floor(rnd() * n);
  const O = loadGame4(ROOT), D = O.D;
  let beyondSave = null;
  const hooks = { save: (mode) => { beyondSave = F.serialize(G, mode); }, clear: () => { beyondSave = null; } };
  let G = F.create(hooks);
  const best = {};
  const log = [];

  const step = (n, dt) => { for (let i = 0; i < n; i++) D.step(1, dt || 1 / 30); };
  const waitFor = (pred, max) => { for (let i = 0; i < (max || 300); i++) { if (pred()) return true; D.step(1, 0.1); } return pred(); };
  const items = () => { D.step(1, 1 / 60); return D.V.items; };
  const fail = (msg) => { const e = new Error(msg); e.log = log.slice(-12); throw e; };

  function compare(where) {
    stats.compares++;
    const a = JSON.stringify(D.S), b = JSON.stringify(G.S);
    if (a !== b) fail('S が一致しない @' + where + '\n原版: ' + a.slice(0, 600) + '\nBeyond: ' + b.slice(0, 600));
    if (D.V.scene === 'play' && G.phase !== 'shop') {
      if (JSON.stringify(D.V.offs) !== JSON.stringify(G.offs)) fail('ずらし量が一致しない @' + where);
      if (JSON.stringify(D.V.holds) !== JSON.stringify(G.holds)) fail('固定が一致しない @' + where);
    }
    if (D.V.shop || G.shop) {
      const sa = D.V.shop, sb = G.shop;
      if (!sa || !sb) fail('工房の有無が一致しない @' + where);
      if (sa.mode !== sb.mode) fail('工房の種類が一致しない @' + where);
      if (JSON.stringify(sa.held) !== JSON.stringify(sb.held)) fail('持ち物が一致しない @' + where + ' ' + JSON.stringify(sa.held) + ' / ' + JSON.stringify(sb.held));
      if (JSON.stringify(sa.confirm) !== JSON.stringify(sb.confirm)) fail('取り替え確認が一致しない @' + where);
      if (sa.mode !== 'cargo' && sa.rerolls !== sb.rerolls) fail('品ぞろえ替えの回数が一致しない @' + where);
      if (sa.mode === 'cargo' && JSON.stringify(sa.offers) !== JSON.stringify(sb.offers)) fail('積み荷の品が一致しない @' + where);
    }
    const sv = O.ls.get('lumenreel.save') || null;
    if (sv !== beyondSave) fail('保存データが一致しない @' + where);
  }
  const act = (name, fa, fb) => { stats.actions++; count(name); log.push(name); fa(); const r = fb(); compare(name); return r; };

  // ---- 開始 ----
  D.S = LR.newGame(seed, hard); D.beginNight();
  G.S = LR.newGame(seed, hard); F.beginNight(G);
  compare('start');

  function intro() {
    waitFor(() => D.V.overlay && D.V.time - D.V.overlay.t0 > 0.36);
    act('intro', () => D.primary(), () => F.dismissIntro(G));
    if (D.V.phase !== 'ready' || G.phase !== 'ready') fail('夜のはじめの状態が一致しない');
  }
  intro();

  // 「工夫する」方針：ゼンマイの範囲で、難破しそうな舟を救うずらしを探す（決め方は Beyond 側の状態だけを見る）
  function smartOffs() {
    const n = G.S.reels.length;
    const val = (offs) => {
      const res = LR.compute(LR.windowOf(G.S, offs), G.S.src), hit = LR.hitLanes(G.S, res.exits, false);
      let v = hit.guided.length * 10 + res.zoro.length * 3;
      for (const sh of G.S.ships) if (sh.dist - LR.SHIP[sh.type].speed <= 0.01 && hit.guided.indexOf(sh) < 0) v -= 30;
      return v;
    };
    let bestV = val(new Array(n).fill(0)) + 3, bestO = null;
    for (let c = 0; c < n; c++) for (const o of [-2, -1, 1, 2]) {
      if (Math.abs(o) > G.S.tokens) continue;
      const offs = new Array(n).fill(0); offs[c] = o;
      const v = val(offs) - Math.abs(o) * 3;
      if (v > bestV) { bestV = v; bestO = offs; }
    }
    return bestO;
  }

  function reload(where) {
    // 保存データから「つづきから」で再開する（原版はタイトル画面のボタンを押す）
    stats.reloads++;
    const saved = O.ls.get('lumenreel.save');
    D.toTitle(); D.step(1, 1 / 60);
    const it = D.V.items.find(x => x.x === 710 && x.y === 480 && x.cb);
    if (!it) fail('つづきからのボタンがない @' + where);
    it.cb();
    G = F.create(hooks);
    const r = F.restore(G, saved);
    compare('reload@' + where);
    log.push('reload ' + r.mode);
    if (r.mode === 'night') intro();
  }

  function shopActions() {
    const cargo = G.shop.mode === 'cargo';
    const offerItems = () => items().filter(x => x.h === 176 && x.y === 122).sort((a, b) => a.x - b.x);
    const cellItem = (c, i) => items().find(x => x.ref && x.ref.c === c && x.ref.i === i);
    const tool = (title) => items().find(x => x.info && x.info.title === title && x.w >= 100 && x.h >= 40);
    const rc = () => { const c = ri(G.S.reels.length); return [c, ri(G.S.reels[c].strip.length)]; };
    const clickCell = (c, i) => act('cell', () => { const it = cellItem(c, i); if (!it) fail('コマが見つからない ' + c + ',' + i); it.cb && it.cb(); }, () => {
      const r = F.cellAction(G, c, i); if (/deny|confirm|need/.test(r.r)) count(r.r, stats.denies); return r;
    });
    const n = cargo ? 1 + ri(3) : ri(14);
    for (let k = 0; k < n; k++) {
      if (cargo) {
        // 積み荷：ひとつ選んで置く（取り替え確認が要れば二度押す）
        const kk = ri(3);
        act('cargo-offer', () => { const it = offerItems()[kk]; it && it.cb && it.cb(); }, () => F.selectOffer(G, kk));
        if (!G.shop.held) continue;
        const [c, i] = rc();
        let r = clickCell(c, i);
        if (r.r === 'confirm') r = clickCell(c, i);
        if (r.r === 'placed' || r.r === 'upgraded') {
          stats.cargo++;
          step(40, 1 / 60);
          F.cargoDone(G); compare('cargo-done'); log.push('cargo-done');
          return;
        }
        continue;
      }
      const roll = rnd();
      if (roll < 0.42) {
        const kk = ri(G.S.offers.length);
        const r = act('offer', () => { const it = offerItems()[kk]; it && it.cb && it.cb(); }, () => F.selectOffer(G, kk));
        if (r === 'deny-coins') count('offer-coins', stats.denies);
        if (G.shop.held && rnd() < 0.9) {
          const [c, i] = policy === 'smart' && rnd() < 0.7 ? (() => { const bl = []; G.S.reels.forEach((rr, cc) => rr.strip.forEach((cl, ii) => { if (cl.t === 'blank' || cl.t === G.S.offers[kk].t) bl.push([cc, ii]); })); return bl.length ? bl[ri(bl.length)] : rc(); })() : rc();
          const r2 = clickCell(c, i);
          if (r2.r === 'confirm' && rnd() < 0.7) clickCell(c, i);
        }
      } else if (roll < 0.52) {
        act('tool-swap', () => tool('入れ替え').cb(), () => F.selectTool(G, 'swap'));
        if (G.shop.held) { const [c, i] = rc(); clickCell(c, i); const [c2, i2] = rnd() < 0.15 ? [c, i] : rc(); clickCell(c2, i2); }
      } else if (roll < 0.6) {
        act('tool-remove', () => tool('コマを外す').cb(), () => F.selectTool(G, 'remove'));
        if (G.shop.held && rnd() < 0.85) { const [c, i] = rc(); clickCell(c, i); }
      } else if (roll < 0.7) {
        act('wick', () => { const it = tool('灯芯を太く'); it.cb && it.cb(); }, () => F.buyWick(G));
      } else if (roll < 0.78) {
        act('zen', () => { const it = tool('ゼンマイ追加'); it.cb && it.cb(); }, () => F.buyZen(G));
      } else if (roll < 0.86) {
        act('reroll', () => tool('品ぞろえを替える').cb(), () => F.reroll(G));
      } else if (roll < 0.9) {
        act('reset', () => tool('最初からやり直す').cb(), () => F.resetShop(G));
      } else if (roll < 0.95) {
        act('escape', () => O.key('Escape'), () => F.dropHeld(G));
      } else {
        // 何も持たずにコマを押す
        act('drop+cell', () => O.key('Escape'), () => F.dropHeld(G));
        const [c, i] = rc(); clickCell(c, i);
      }
    }
  }
  function leaveShop() {
    const r = act('leave', () => { const it = items().find(x => x.x === 960 && x.w === 266 && x.cb); if (!it) fail('工房を出るボタンがない'); it.cb(); }, () => F.leaveShop(G));
    return r;
  }

  for (let turn = 0; turn < 700; turn++) {
    if (G.phase === 'ready') {
      // 固定
      if (rnd() < 0.3) {
        const tries = 1 + ri(3);
        for (let k = 0; k < tries; k++) {
          const c = ri(G.S.reels.length + 1);
          const r = act('hold', () => D.toggleHold(c), () => F.toggleHold(G, c));
          if (/deny/.test(r)) count(r, stats.denies);
        }
      }
      act('spin', () => { D.primary(); if (!waitFor(() => D.V.phase === 'aim')) fail('回転が止まらない'); }, () => { F.spin(G); F.stopped(G); });
      // ずらし
      let offs = null;
      if (policy === 'smart') offs = smartOffs();
      else if (rnd() < 0.5) { offs = new Array(G.S.reels.length).fill(0); const m = 1 + ri(5); for (let k = 0; k < m; k++) offs[ri(offs.length)] += rnd() < 0.5 ? -1 : 1; }
      if (offs) {
        offs.forEach((o, c) => {
          const d = o > 0 ? 1 : -1;
          for (let k = 0; k < Math.abs(o) + (rnd() < 0.1 ? 3 : 0); k++) {
            const r = act('nudge', () => { D.nudge(c, d); step(2, 0.1); }, () => F.nudge(G, c, d));
            if (/deny/.test(r)) count(r, stats.denies);
          }
        });
        // 一度ずらしたものを戻す操作も混ぜる
        if (rnd() < 0.2) { const c = ri(G.S.reels.length); if (G.offs[c]) { const d = G.offs[c] > 0 ? -1 : 1; act('nudge-back', () => { D.nudge(c, d); step(2, 0.1); }, () => F.nudge(G, c, d)); } }
      }
      // 照射 → 舟が進む → 分岐
      let next = null;
      act('fire', () => {
        D.primary();
        const ok = waitFor(() => (D.V.scene === 'play' && D.V.phase === 'ready' && !D.V.overlay) || D.V.scene === 'shop' || (D.V.overlay && (D.V.overlay.kind === 'fail' || D.V.overlay.kind === 'dawn')), 600);
        if (!ok) fail('照射のあとに進まない');
      }, () => { const ev = F.fire(G); const adv = F.advance(G); next = F.afterAdvance(G, adv, ev); });
      if (next === 'cargo') { if (D.V.scene !== 'shop' || D.V.shop.mode !== 'cargo') fail('積み荷の分岐が一致しない'); }
      else if (next === 'fail') { if (!D.V.overlay || D.V.overlay.kind !== 'fail') fail('失敗の分岐が一致しない'); }
      else if (next === 'dawn') { if (!D.V.overlay || D.V.overlay.kind !== 'dawn') fail('夜明けの分岐が一致しない'); }
      else if (D.V.overlay || D.V.phase !== 'ready') fail('続行の分岐が一致しない');
      continue;
    }
    if (G.phase === 'shop' && G.shop.mode === 'cargo') {
      shopActions();
      if (G.shop && G.shop.mode === 'cargo') {
        const r = leaveShop();
        if (r.r === 'cargo-next') continue;
      }
      if (G.phase === 'dawn' && !(D.V.overlay && D.V.overlay.kind === 'dawn')) fail('積み荷のあとの夜明けが一致しない');
      continue;
    }
    if (G.phase === 'fail') {
      stats.fails++;
      waitFor(() => D.V.time - D.V.overlay.t0 > 1.05);
      act('retry', () => D.primary(), () => F.retry(G));
      continue;
    }
    if (G.phase === 'dawn') {
      waitFor(() => D.V.time - D.V.overlay.t0 > 1.25);
      stats.nights++;
      const r = act('dawn', () => D.primary(), () => F.dawnNext(G));
      if (r === 'ending') {
        const better = F.updateBest(best, G.S);
        const oBest = O.ls.get('lumenreel.best');
        if (oBest !== JSON.stringify(best)) fail('記録が一致しない');
        if (D.V.scene !== 'ending') fail('結末の分岐が一致しない');
        if (O.ls.get('lumenreel.save') != null) fail('結末で保存データが消えていない');
        if (LR.rank(D.S) !== LR.rank(G.S)) fail('称号が一致しない');
        stats.endings++;
        return { turn, ending: true, better, rank: F.rankKey(G.S), wrecks: G.S.wrecks, retries: G.S.retries };
      }
      continue;
    }
    if (G.phase === 'shop') {
      if (rnd() < 0.15) reload('shop');
      shopActions();
      const r = leaveShop();
      if (r.r === 'night') {
        if (rnd() < 0.15) reload('night');
        else intro();
      }
      continue;
    }
    fail('想定外の状態 ' + G.phase);
  }
  return { turn: 700, ending: false };
}

const t0 = Date.now();
let ng = 0;
for (let k = 0; k < N; k++) {
  const seed = SEED0 + k * 7919;
  const hard = k % 5 === 4;
  const policy = k % 2 ? 'random' : 'smart';
  try {
    const r = runGame(seed, hard, policy);
    stats.games++; if (hard) stats.hard++;
    console.log(`game ${k + 1}/${N} seed=${seed} ${hard ? '荒海' : '通常'} ${policy}: ${r.ending ? '結末まで（' + r.rank + '・難破' + r.wrecks + '・やり直し' + r.retries + '）' : '打ち切り'} ターン${r.turn}`);
  } catch (e) {
    ng++;
    console.log(`game ${k + 1}/${N} seed=${seed}: NG ${e.message}`);
    if (e.log) console.log('  直前の操作: ' + e.log.join(' > '));
    if (!e.log) console.log(e.stack);
  }
}
console.log('\n== 回帰テストの結果 ==');
console.log(`ゲーム ${stats.games}/${N}（うち荒海 ${stats.hard}）、操作 ${stats.actions} 回、比較 ${stats.compares} 回、${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
console.log(`夜明け ${stats.nights} 回、結末 ${stats.endings} 回、失敗→差し入れ ${stats.fails} 回、積み荷 ${stats.cargo} 回、保存からの再開 ${stats.reloads} 回`);
console.log('操作の内訳: ' + JSON.stringify(stats.ops));
console.log('拒否・確認の内訳: ' + JSON.stringify(stats.denies));
console.log(ng ? `NG ${ng} 件` : 'すべて一致');
process.exit(ng ? 1 : 0);
