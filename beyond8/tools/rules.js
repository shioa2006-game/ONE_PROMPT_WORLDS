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
  V.enter(w);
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
  // 峠で仲間を起こす場合、起床・呼び寄せ・合唱まで三声。
  for(let i=0;i<2&&help.more&&!V.won(snap);i++){
    const next=V.advice(snap);
    assert(next.tokens,JSON.stringify([w.stage,help,next]));
    assert(next.tokens.every(t=>V.words(w.stage).includes(t)));
    V.turn(snap,next.tokens);
  }
  assert(V.won(snap));
}
let count=0;
assert.equal(new Set(V.stages.slice(1).map(s=>s.id)).size,16);
for(let n=1;n<=16;n++){
  const w=start(n);
  assert(!V.won(w));
  assert(!V.words(n).includes('yom'));
  assert.equal(V.words(n).includes('pin'),n===16);
  assert(V.won(test(n,V.stages[n].example).w));
  assert.deepEqual(V.advice(w).tokens,(n===16?'hol ra io':V.stages[n].example).split(' '));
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
for(const [n,lines] of [
  [6,['tam nu bo nu mur ra luk']],
  [8,['nu tio ra luk']],
  [10,['tam ra nu lil','mur tam ra nu lil','nu tio ra nu lil']],
  [11,['tio ra nu lil','tam ra tio','lil ra gat','lil ra nu lil','tam ra bo']],
  [15,['gat bo ra nu bo','tam ra tio']],
  [16,['tam ra pin','ra pin']]
])for(const line of lines) assert(V.won(test(n,line).w),line);
const selected=(n,s)=>test(n,s).ev[0].targets.map(q=>q.id).sort();
assert.deepEqual(selected(7,'mur'),['cloud','sheep']);
assert.deepEqual(selected(7,'tio'),['bird','cloud']);
assert.deepEqual(selected(7,'tio mur'),['cloud']);
assert.deepEqual(selected(8,'mur nu tio'),['sheep','wool']);
assert.deepEqual(selected(12,'hol'),['hut','snail']);
assert.deepEqual(selected(12,'hol tam'),['snail']);
assert.deepEqual(test(12,'hol tam ra bo').ev[1].targets.map(c=>c.id),['giant','snail']);
assert(!W.get(test(10,'nu tio ra nu lil').w,'river').a.water);
assert(W.get(start(11),'river').a.water);
assert(!W.raining(test(11,'tio ra nu lil').w));
const own=Journal.create();
const cottage=V.setup(13);
const say=(w,text,speaker)=>{
  const e=V.execute(w,text.split(' '),speaker);
  Journal.record(own,e);
  return e.targets.map(c=>c.id);
};
say(cottage,'hol ra io','kid');
assert.deepEqual(say(cottage,'io','kid'),['kid','hut']);
const old=V.copy(own.records[0]);
say(cottage,'hol ra io');
const transfer=own.records[0].event.targets[0];
assert.deepEqual([transfer.before.owner,transfer.after.owner],['kid','me']);
assert(transfer.after.x<transfer.before.x);
const windows=start(14,cottage);
assert.deepEqual(say(windows,'io','kid'),['kid']);
assert.deepEqual(say(windows,'io'),['me','hut']);
say(windows,'io ra luk');
assert(V.won(windows));
assert(!W.get(cottage,'hut').a.light);
assert.deepEqual(own.records.find(r=>r.event.stage===13&&r.event.tokens.length===1),old);
assert.equal(Journal.owner({mine:true}),'');
const duet=start(16);
say(duet,'hol ra io');
say(duet,'io ra pin');
assert(V.won(duet));
const fragment=Journal.create();
Journal.record(fragment,test(10,'mur nu tio ra nu lil').ev[0]);
assert(!fragment.pages.mur.chosen.length&&!fragment.pages.tio.chosen.length);
assert.equal(fragment.records[0].event.targets[0].id,'sheep');
assert(!fragment.pages.pin&&!fragment.pages.io);
const discoveries=Journal.create();
for(let n=7;n<=16;n++){
  const w=V.setup(n);
  for(const [actor,line] of V.stages[n].demo)
    Journal.record(discoveries,V.execute(w,line.split(' '),actor));
  V.enter(w);
  if(n===9){
    assert(!Journal.comment(discoveries,'lil').includes('雨'));
    assert.deepEqual(discoveries.pages.lil.chosen,['river']);
  }
  if(n===10)assert(Journal.comment(discoveries,'lil').includes('雨'));
  if(n===12)assert.equal(Journal.short(discoveries,'hol'),'小屋と殻');
  if(n===14)assert.notEqual(Journal.short(discoveries,'io'),'自分と物');
  if(n===16)assert(!Journal.comment(discoveries,'pin').includes('かたつむり'));
  for(const e of V.turn(w,V.stages[n].example.split(' ')))Journal.record(discoveries,e);
}
for(const [id,label] of Object.entries({bo:'大きい',tam:'いのち',lil:'水・ぬれ',hol:'すみか',io:'自分と物',pin:'歌・音'}))
  assert.equal(Journal.short(discoveries,id),label);
assert(Journal.comment(discoveries,'pin').includes('かたつむり'));
const sleepy=start(16);
V.turn(sleepy,['hol','ra','nu','tam']);
const sleepingSong=V.turn(sleepy,['ra','pin'])[0];
assert(!V.won(sleepy));
assert(V.describe(sleepingSong.targets.find(t=>t.id==='snail')).includes('眠'));
support(sleepy);
const offCourse=start(14,test(13,'ra io').w);
assert(W.get(offCourse,'kid').owner==='me');
assert(!V.advice(offCourse).restore);
support(offCourse);
console.log(count+'通り、16場面、別解・反作用・引き継ぎ・記録の照合を完了');
