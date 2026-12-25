// 実行: node game57/tools/rules.cjs
// UIを介さないルール試験。方針の入力は自分の札、局数、相手の読みだけ。
'use strict';
const assert = require('node:assert/strict');
const K = require('../engine.js');

// プレイヤーにしか見えない札を変えても、伏せた後の公開情報と次の判断は同じ。
function first(i, show) {
  const s = K.journey(40);
  K.next(s);
  assert.deepEqual(s.hand, [1,5,7]);
  K.select(s, i);
  K.play(s, 'up');
  assert.equal(s.phase, 'show');
  assert.deepEqual(s.score, [1,0]);
  K.reveal(s, show);
  assert.equal(s.history[0].card, show ? s.hand[i] : null);
  K.next(s);
  return s;
}
const hidden = first(0, false), other = first(1, false), shown = first(0, true);
assert.deepEqual(hidden.history, other.history);
assert.deepEqual(K.publicView(hidden), K.publicView(other));
assert.deepEqual([hidden.read, shown.read], [56,20]);
for (const s of [hidden, other, shown]) {
  assert.equal(s.rival[s.active], 3);
  assert.deepEqual(s.dice, hidden.dice);
  assert.equal(s.hand[1], 7);
  K.select(s, 1);
  K.play(s, 'up');
}
assert.deepEqual(hidden.outcome, other.outcome);
assert.equal(hidden.outcome.fold, 1);
assert.equal(shown.outcome.fold, null);
assert.deepEqual(hidden.score, [2,0]);
assert.deepEqual(shown.score, [4,0]);
assert.equal(shown.read, 66);
assert.deepEqual(shown.echo, {rank:1,fold:false});
assert.equal(hidden.echo, null);
console.log('seed 40　1で上げ、次は7で上げる。伏せると読み56・相手が降りて2対0、見せると読み20・相手が受けて4対0。');

const seen = new Set();
function turn(s, plan) {
  const score = s.score.slice();
  const n = s.n;
  assert.ok(n <= 120, '過剰な延長');
  const i = plan.order[(n-1)%3];
  K.select(s, i);
  assert.equal(s.phase, 'bet');
  const card = s.hand[i];
  const up = card>=7 || (plan.bluff && s.read>=60 && card<=3);
  K.play(s, up ? 'up' : 'call');
  if (s.phase==='react') {
    const counter = plan.counter && s.stake===3 && card>=5;
    K.play(s, counter ? 'up' : card>=5 ? 'call' : 'fold');
  }
  if (s.phase==='show') K.reveal(s, !plan.hide);
  assert.equal(s.phase, 'result');
  const o = s.outcome;
  const winner = o.fold===null ? (o.card===o.enemy ? -1 : +(o.card<o.enemy)) : 1-o.fold;
  const points = winner===-1 ? 0 : o.stake-(o.fold===null ? 0 : 2);
  if (winner!==-1) score[winner]+=points;
  assert.equal(o.winner,winner);
  assert.equal(o.pts,points);
  assert.deepEqual(s.score,score);
  assert.equal(s.history.length,n);
  assert.equal(s.history[n-1].card,o.shown ? card : null);
  if (!o.shown || !o.raised) assert.equal(s.read,o.before);
  seen.add('点'+points);
  if (o.fold!==null) seen.add('降り'+o.fold);
  K.next(s);
  if (s.scene==='table') {
    assert.equal(s.n,n+1);
    assert.equal(s.hand.length,3-n%3);
    if (s.over) seen.add('延長');
  } else {
    assert.equal(s.scene,score[0]>score[1] ? 'won' : 'lost');
    assert.ok(Math.abs(score[0]-score[1])>5*(s.limit-n));
    if(n<s.limit)seen.add('勝敗確定');
  }
}

// 各席の初戦開始状態を複製し、選び方を変える。勝率は人間の成績予測ではない。
const plans = [
  {name:'小→大→中・7以上で上げる', order:[0,1,0]},
  {name:'同じ＋読み60以上なら1～3も上げる', order:[0,1,0], bluff:true},
  {name:'同じ＋相手が降りたら常に伏せる', order:[0,1,0], bluff:true, hide:true},
  {name:'2番目の方針で小→中→大', order:[0,0,0], bluff:true},
  {name:'2番目の方針で誘いに5以上で再上げ', order:[0,1,0], bluff:true, counter:true}
];
const N = 500, wins = plans.map(()=>[0,0,0,0]);
for (let i=1;i<=N;i++) {
  const s = K.journey(Math.imul(i,0x9e3779b1));
  for (let id=0;id<4;id++) {
    assert.equal(s.scene,'intro');
    assert.equal(s.id,id);
    K.next(s);
    plans.forEach((plan,j)=>{
      const t = structuredClone(s);
      while (t.scene==='table') turn(t,plan);
      if (t.scene==='won') wins[j][id]++;
    });
    // 次席へ進む基準は2番目の方針。偶数例は短期、奇数例は通常再戦。
    let retries=0;
    while (s.scene!=='won') {
      if (s.scene==='lost') {
        assert.ok(++retries<=100, '再戦での行き詰まり');
        const short = i%2===0, read=s.read;
        K.retry(s,short);
        assert.equal(s.read,short ? read : K.riders[id].read);
        assert.equal(s.limit,short ? 6 : K.riders[id].rounds);
        assert.deepEqual(s.score,[0,0]);
        seen.add(short?'短期':'通常');
      }
      turn(s,plans[1]);
    }
    assert.equal(s.stamps.length,id+1);
    K.next(s);
  }
  assert.equal(s.scene,'end');
}
for (const event of ['点0','点1','点3','点5','降り0','降り1','延長','短期','通常','勝敗確定']) assert.ok(seen.has(event),event);
console.log('初戦勝率（%） 各'+N+'例　'+K.riders.map(r=>r.name).join(' / '));
plans.forEach((p,i)=>console.log(wins[i].map(n=>(100*n/N).toFixed(1)).join(' / '),p.name));
