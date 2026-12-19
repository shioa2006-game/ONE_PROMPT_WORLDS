// 予告（画面に描く狙い）と、実際に起きた攻撃が一致するかを、多数の局面で照合する
//   node tools/telegraph_check.js
// 調べること
//   1. 敵の手番で最初に動く敵：見通し（怪盗の手のあとの盤）で描く狙いの相手・爆心が、実際の結果と同じ
//   2. 盤が変わっていない間に動く敵：同上（2番目以降でも、それまでに移動・撃破・入替などが起きていなければ照合する）
//   3. 行動の順番が行動順の番号どおりで、盗まれた敵は「休み」、先に倒された敵は行動しない
//   4. 実際に出した技と向きが、予告の技と向きに一致する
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

const CHANGE = new Set(['move', 'push', 'pull', 'swapped', 'die', 'fall']);
let total = { states: 0, actions: 0, first: 0, later: 0, mism: 0, order: 0, techdir: 0, robbedAct: 0, deadAct: 0 };
const samples = [];

function techEventAfter(ev, i) {
  for (let j = i + 1; j < ev.length; j++) {
    const e = ev[j];
    if (['thrust', 'shot', 'hook', 'swap', 'bomb'].includes(e.t) && e.u === ev[i].u) return e;
    if (e.t === 'act' || e.t === 'skip' || e.t === 'phase') return null;
  }
  return null;
}

function checkAction(S, a, fid) {
  const pre = R.step(S, a, { playerOnly: true });
  const full = R.step(S, a);
  if (!pre || !full) return;
  total.actions++;
  if (pre.S.status !== 'play') return;
  const ev = full.ev;
  const ph = ev.findIndex(e => e.t === 'phase' && e.name === 'enemy');
  if (ph < 0) return;
  const robbedId = a.type === 'steal' ? a.target : null;
  let changed = false;
  let lastO = -1;
  const dead = new Set();
  for (let i = ph + 1; i < ev.length; i++) {
    const e = ev[i];
    if (e.t === 'phase') break;
    if (e.t === 'die') dead.add(e.u);
    if (e.t === 'act' || e.t === 'skip') {
      const u0 = R.byId(pre.S, e.u);
      if (u0.o < lastO) { total.order++; samples.push(['順番', fid, R.actionLabel(S, a)]); }
      lastO = u0.o;
      if (dead.has(e.u)) { total.deadAct++; samples.push(['撃破後に行動', fid, R.actionLabel(S, a)]); }
      if (e.t === 'skip' && e.u !== robbedId) { total.robbedAct++; samples.push(['盗まれていないのに休み', fid]); }
    }
    if (e.t === 'act') {
      if (e.u === robbedId) { total.robbedAct++; samples.push(['盗まれた敵が行動', fid, R.actionLabel(S, a)]); }
      const u0 = R.byId(pre.S, e.u);
      if (!u0.intent || u0.intent.tech !== e.tech || u0.intent.dir !== e.dir) { total.techdir++; samples.push(['技か向きが予告と違う', fid, R.actionLabel(S, a)]); }
      if (!changed) {
        const info = V.aimInfo(pre.S, u0);
        const te = techEventAfter(ev, i);
        let ok = true;
        if (te) {
          if (te.t === 'bomb') ok = JSON.stringify(te.target) === JSON.stringify(info.target || null);
          else ok = (te.hit == null ? null : te.hit) === (info.hit ? info.hit.id : null);
        }
        if (i === ev.findIndex((x, k) => k > ph && x.t === 'act')) total.first++; else total.later++;
        if (!ok) { total.mism++; samples.push(['狙いが違う', fid, R.actionLabel(S, a), e.u]); }
      }
    }
    if (CHANGE.has(e.t)) changed = true;
  }
}

for (const f of FLOORS) {
  const S0 = R.createState(f);
  const seen = new Set([R.key(S0)]);
  let frontier = [S0];
  const depthMax = (f.par || 3) + 2;
  for (let d = 0; d < depthMax && frontier.length; d++) {
    const next = [];
    for (const S of frontier) {
      total.states++;
      for (const a of R.actions(S)) {
        checkAction(S, a, f.id);
        const r = R.step(S, a);
        if (!r || r.S.status !== 'play') continue;
        const k = R.key(r.S);
        if (seen.has(k)) continue;
        seen.add(k);
        if (seen.size < 4000) next.push(r.S);
      }
    }
    frontier = next;
  }
}
console.log('局面', total.states, '／ 照合した手', total.actions);
console.log('狙いの照合：最初に動く敵', total.first, '回、盤が変わる前に動く2番目以降の敵', total.later, '回 → 不一致', total.mism);
console.log('行動順の逆転', total.order, '／ 盗まれた敵の行動', total.robbedAct, '／ 倒された後の行動', total.deadAct, '／ 技・向きの不一致', total.techdir);
if (samples.length) console.log('例:', samples.slice(0, 10));
process.exitCode = (total.mism + total.order + total.robbedAct + total.deadAct + total.techdir) ? 1 : 0;
