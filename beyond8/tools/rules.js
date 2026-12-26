/* node beyond8/tools/rules.js。発言前の集合、変化の証拠と救済を画面から独立に照合する。 */
'use strict';
const assert=require('node:assert/strict');
global.window=global;
for(const file of ['lang','world','valley','journal'])require('../js/'+file+'.js');
const V=Valley, W=World, L=Lang;
function start(n,carry){
  const w=V.setup(n,carry);
  for(const [speaker,sentence] of V.stages[n].demo){
    const tokens=sentence.split(' ');
    assert(tokens.every(t=>V.words(n).includes(t)));
    V.execute(w,tokens,speaker);
  }
  if(n===1)W.get(w,'rock').ghost=false;
  if(n===6)W.get(w,'granny').a.living=false;
  return w;
}
function test(n,text){
  const w=start(n);
  const ev=V.turn(w,text.split(' '));
  return {w,ev};
}
function support(w){
  const snap=V.copy(w);
  const help=V.advice(w);
  assert.deepEqual(snap,w);
  if(help.done){assert(V.won(w));return;}
  if(help.restore)return;
  assert(help.tokens.every(t=>V.words(w.stage).includes(t)));
  V.turn(snap,help.tokens);
  assert(V.won(snap));
}
let count=0;
for(let n=1;n<=6;n++){
  const w=start(n);
  assert(!V.won(w));
  assert.deepEqual(V.advice(w).tokens,V.stages[n].example.split(' '));
  support(w);
  const traits=V.words(n).filter(t=>L.WORDS[t].attr);
  const terms=traits.map(t=>[t]);
  if(n>=5)for(const t of traits)terms.push(['nu',t]);
  for(const pre of [[],...terms,...traits.flatMap(a=>terms.map(b=>[a,...b]))]){
    for(const post of terms){
      const sandbox=V.copy(w);
      const tokens=[...pre,'ra',...post];
      const ids=W.match(w,L.parse(tokens).np,'me').map(e=>e.id);
      if(pre.length)assert.deepEqual(V.execute(sandbox,pre).targets.map(e=>e.id),ids);
      assert.deepEqual(sandbox,w);
      const ev=V.turn(sandbox,tokens)[0];
      assert.deepEqual(ev.targets.map(t=>t.id),ids);
      support(sandbox);
      count++;
    }
  }
}
for (const [n,line] of [[1,'gat ra tam'],[2,'tam ra bo'],[2,'tam ra tio'],[3,'ra mur'],[4,'mur ra luk'],[5,'luk ra nu luk'],[6,'mur tam ra luk']])
  assert(V.won(test(n,line).w));
for (const [line,kind] of [['nu','dangling'],['ra','raOnly'],['gat ra','noPred'],['gat ra ra','twice'],['bo gat','none']])
  assert.equal(test(6,line).ev[0].kind,kind);
const wet=test(4,'ra luk').w;
const carry=start(5,wet);
assert(W.get(carry,'me').a.light && !W.get(carry,'lantern').a.light);
assert.equal(carry.stage,5);
assert.equal(wet.stage,4);
for(const x of ['gat','tio']){
  const {w,ev}=test(6,x+' ra luk');
  assert.deepEqual(ev.map(e=>e.speaker),['me','granny']);
  assert(ev[0].targets.every(r=>r.after.a.light));
  assert(!w.ents.some(e=>e.a.light));
  assert(!V.won(w));
}
const path=test(6,'mur ra luk');
assert(!V.pillow(path.w)&&W.reach(path.w)===1215);
for(let x=420;x<800;x+=8)assert(W.lit(path.w,x,494,0));
const b=Journal.create();
Journal.hint(b,'mur');
assert.equal(b.records.length,0);
Journal.record(b,test(2,'mur tam ra tio').ev[0]);
assert(!Journal.short(b,'mur')&&!Journal.short(b,'tio'));
Journal.record(b,V.execute(start(2),['mur'],'girl'));
assert.deepEqual(b.pages.mur.chosen,['cloud','sheep']);
assert(!b.pages.mur.given.length);
assert.equal(b.records[0].event.speaker,'girl');
Journal.record(b,test(2,'mur ra tio').ev[0]);
assert.deepEqual(b.pages.tio.given,['sheep']);
Journal.record(b,test(3,'gat ra mur').ev[0]);
assert.deepEqual(b.pages.mur.given,['rock']);
assert.equal(Journal.short(b,'mur'),'ふわふわ');
assert.equal(Journal.short(b,'gat'),'岩');
Journal.record(b,V.execute(start(4),['gat'],'kid'));
assert.equal(Journal.short(b,'gat'),'かたい');
Journal.record(b,test(4,'mur ra luk').ev[0]);
Journal.record(b,test(5,'tio ra nu luk').ev[0]);
assert.equal(Journal.short(b,'nu'),'次を逆に');
assert.equal(V.won(test(6,'mur ra nu nu luk').w),true);
console.log(count+'通り、6場面、別解・反作用・引き継ぎ・記録の照合を完了');
