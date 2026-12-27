/* node beyond8/tools/rules.js。発言前の集合、変化の証拠と救済を画面から独立に照合する。 */
'use strict';
const assert=require('node:assert/strict');
global.window=global;
for(const file of ['lang','world','valley','journal'])require('../js/'+file+'.js');
const V=Valley, W=World, L=Lang;
function start(n,carry){
  const w=V.setup(n,carry);
  for(const [speaker,sentence] of V.scene(n).demo){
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
// 終盤では一つの印に複数の願いを含む。達成済みの一部分だけを壊す助言も弾く。
function checks(w){
  const a=id=>W.get(w,id).a;
  if(w.stage===24)return [!a('hut').water,a('snail').water,a('flower').water,
    a('snail').light,!a('hut').light,!a('flower').light,!a('bird').light];
  if(w.stage===26)return [W.get(w,'flower').owner==='me',a('me').light,a('flower').light];
  if(w.stage===27)return [a('me').living,a('giant').living,
    W.get(w,'me').size>0||W.get(w,'giant').size===0];
  return V.wishes(w).map(q=>q.ok);
}
function support(w){
  const snap=V.copy(w);
  let route='hint';
  const limit=w.stage>=23?6:3;
  for(let i=0;i<limit;i++){
    const before=V.copy(snap);
    let help=V.advice(snap);
    assert.deepEqual(snap,before);
    if(help.done){assert(V.won(snap));return 'done';}
    if(help.restore){
      assert.equal(i,0);
      if(w.stage<17)return 'restore';
      assert.match(help.why,/標準/);
      // 「標準に戻す」は住民の実演を含む同じ場面の初期状態。
      Object.assign(snap,start(w.stage));
      help=V.advice(snap);
      route='restore';
    }
    assert(help.tokens?.length && help.tokens.length<=9,JSON.stringify([w.stage,help]));
    assert(help.tokens.every(t=>V.words(w.stage).includes(t)));
    const kept=w.stage>=23?checks(snap):[];
    const ev=V.turn(snap,help.tokens)[0];
    if(w.stage>=17){
      assert(help.clue && help.shape && help.why);
      if(w.stage>=23){
        const next=checks(snap);
        assert(kept.every((ok,i)=>!ok||next[i]),JSON.stringify([w.stage,kept,next,help]));
        assert(ev.targets.some(t=>t.changed));
        assert(V.status(snap));
      } else assert(ev.gained.length && !ev.lost.length);
      assert.equal(help.more,!V.won(snap));
      for(const t of ev.targets.filter(t=>t.changed))assert(V.names[t.id]&&help.why.includes(V.names[t.id]),t.id);
    }
    if(V.won(snap))return route;
    assert(help.more);
  }
  assert.fail(limit+'声で復帰できない '+JSON.stringify(w));
}
let count=0;
const festival={done:0,hint:0,restore:0};
const late=Array.from({length:5},()=>({done:0,hint:0,restore:0}));
assert.equal(new Set(V.stages.slice(1).map(s=>s.id)).size,27);
assert.deepEqual(V.stages.slice(17).map(s=>s.id),
  ['S14','S15','S15a','S16','S17','S18','S18a','S18b','S19','S19a','S20']);
assert.deepEqual(V.chapters.slice(1).map((_,i)=>V.stages.filter(s=>s?.chapter===i+1).length),
  [3,3,5,5,6,3,2]);
const followUp={20:'gat tio ra pin',21:'yom bo ra luk',24:'hol lil ra luk',26:'io ra luk'};
for(let n=1;n<=27;n++){
  const w=start(n);
  assert(!V.won(w));
  if(n>=23)assert(V.status(w));
  assert.equal(V.words(n).includes('yom'),n>=17);
  assert.equal(V.words(n).includes('pin'),n>=16);
  if(n>=17)assert.equal(new Set(V.words(n)).size,13);
  const main=test(n,V.stages[n].example).w;
  if(followUp[n]){
    assert(!V.won(main));
    const second=followUp[n];
    assert.deepEqual(V.advice(main).tokens,second.split(' '));
    V.turn(main,second.split(' '));
  }
  assert(V.won(main));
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
      const result=support(sandbox);
      if(n>=23)late[n-23][result]++;
      else if(n>=17)festival[result]++;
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

// 祭りは文面ではなく、今の姿で成功を判定。逆の順や一度の巻き込みも通す。
const alternatives=[
  [17,'ra lil'],[17,'nu tam ra lil'],
  [18,'ra tam'],[18,'nu tam ra tam'],
  [19,'tio nu tam ra pin'],[19,'tio ra pin','tio tam ra nu tam'],[19,'gat ra pin','gat nu tio ra nu pin'],[19,'tio ra pin','tam ra nu pin'],
  [20,'gat tio ra pin','gat nu tio ra mur'],[20,'gat ra mur','tio ra nu mur pin'],
  [20,'gat nu tio ra nu gat','gat tio ra pin'],[20,'gat ra pin','nu tio ra mur'],
  [21,'yom bo ra luk','yom nu bo ra tam'],[21,'yom bo ra luk','yom nu luk ra tam'],
  [21,'yom ra tam','bo ra nu tam luk'],[21,'yom nu bo ra tam','yom ra luk'],
  [22,'tio ra nu tio'],[22,'luk ra nu tio'],[22,'ra nu tio']
];
function sequence(n,lines){
  const w=start(n), events=[];
  for(const line of lines){
    assert(!V.won(w),line);
    const tokens=line.split(' ');
    assert(tokens.length<=9 && tokens.every(t=>V.words(n).includes(t)));
    const ev=V.turn(w,tokens)[0];
    assert.equal(ev.kind,'act',line);
    events.push(ev);
  }
  return {w,events};
}
for(const [n,...lines] of alternatives){
  const {w}=sequence(n,lines);
  assert(V.won(w),lines.join(' / '));
  assert(V.wishes(w).every(q=>q.ok));
}
assert.deepEqual(selected(17,'yom'),['flower','scare','tree']);
assert.deepEqual(selected(19,'gat'),['bell','rock']);
assert.deepEqual(selected(19,'tio'),['bell','bird']);
assert.deepEqual(selected(19,'tio gat'),['bell']);
assert.deepEqual(selected(20,'gat nu tio'),['bread']);
assert.deepEqual(selected(21,'yom nu bo'),['flower','scare']);
assert.deepEqual(selected(21,'yom bo'),['tree']);
assert.deepEqual(selected(22,'luk'),['moon','tree']);
assert.deepEqual(selected(22,'tio luk'),['moon']);

// 実際に失敗した状態のまま、願いのチェック、直前の増減と次の一手を照合。
// 4列目は最終手で外れた印。直接直せる例で、初期化に逃げていないことも確かめる。
const mishaps=[
  [17,['yom ra nu yom'],[],[]],
  [18,['gat ra nu tam'],[],['rock']],
  [19,['gat ra pin'],['bell','bird'],['rock']],
  [19,['ra pin'],['bell'],['rock','bird']],
  [20,['gat ra mur'],['bread'],[]],
  [20,['gat ra pin'],['bell'],[]],
  [20,['gat tio ra pin','gat ra mur'],['bread'],['bell']],
  [20,['gat ra nu gat'],['bread'],[]],
  [20,['gat nu tio ra mur','mur ra nu mur'],[],['bread']],
  [21,['yom ra tam'],['scare'],['roots']],
  [21,['yom bo ra luk','yom ra tam'],['scare','light'],['roots']],
  [21,['yom ra tam','yom ra nu tam'],['roots'],['scare']],
  [21,['yom bo ra tio'],[],['roots']],
  [22,['tio luk ra nu luk'],[],['light']],
  [22,['luk ra nu luk','tio ra nu tio'],['down'],[]],
  [22,['tio luk ra nu luk nu tio'],['down'],['light']]
];
for(const [n,lines,ok,lost] of mishaps){
  const {w,events}=sequence(n,lines), ev=events.at(-1);
  const wishes=V.wishes(w);
  assert.deepEqual(wishes.filter(q=>q.ok).map(q=>q.id),ok);
  assert.deepEqual(ev.lost,lost);
  assert(ev.gained.every(id=>ok.includes(id)));
  assert(wishes.filter(q=>!q.ok).every(q=>V.status(w).includes(q.text)));
  assert.equal(support(w),'hint',lines.join(' / '));
}
// 現在の姿で条件が一致したときは再選択できない。標準復元の後にも必ず手がある。
const merged=test(20,'ra nu tio').w;
assert.equal(support(merged),'restore');
const retry=start(20,merged);
assert.deepEqual(retry,start(20));
assert.deepEqual(V.execute(retry,['gat','tio']).targets.map(t=>t.id),['bell']);
const spoiled=sequence(20,['gat tio ra pin','gat ra mur']);
assert.deepEqual(spoiled.events.map(e=>e.gained),[['bell'],['bread']]);
assert(W.get(spoiled.w,'bell').a.fluffy && W.get(spoiled.w,'bread').a.fluffy);
assert.match(V.status(spoiled.w),/毛/);
V.turn(spoiled.w,V.advice(spoiled.w).tokens);
assert(!W.get(spoiled.w,'bell').a.fluffy && W.get(spoiled.w,'bread').a.fluffy);
assert(V.won(spoiled.w));
assert.deepEqual(start(21,spoiled.w),start(21));
const walkers=sequence(21,['yom bo ra luk','yom ra tam']).w;
assert(W.get(walkers,'tree').a.light && W.get(walkers,'tree').a.living);
V.turn(walkers,V.advice(walkers).tokens);
assert(V.won(walkers));
assert(W.get(walkers,'tree').a.light && !W.get(walkers,'tree').a.living);
assert.deepEqual(start(22,walkers),start(22));
const lowered=test(22,'tio ra nu tio');
assert.deepEqual(lowered.ev[0].targets.map(t=>t.id).sort(),['bell','bird','moon']);
assert(lowered.ev[0].targets.every(t=>t.before.a.sky&&!t.after.a.sky));
assert(W.get(lowered.w,'moon').a.light && V.won(lowered.w));
const dark=test(22,'tio luk ra nu luk').w;
assert.equal(V.execute(dark,['tio','luk']).kind,'none');
V.turn(dark,V.advice(dark).tokens);
assert(W.get(dark,'moon').a.light && W.get(dark,'moon').a.sky);

// 一枚の指さし、本人の観察、別の場所での使い直し。手本と予想を混同しない。
const garden=Journal.create();
Journal.hint(garden,'yom');
assert(!Journal.short(garden,'yom') && !garden.records.length);
const morning=start(17);
Journal.record(garden,V.execute(morning,['yom'],'gardener'));
assert.equal(Journal.short(garden,'yom'),'花・木・？');
assert.deepEqual(garden.pages.yom.chosen,['flower','scare','tree']);
assert(!garden.pages.yom.signs.includes('tried'));
const demonstration=V.copy(garden.records[0]);
Journal.record(garden,V.turn(morning,['yom','ra','lil'])[0]);
assert.equal(Journal.short(garden,'yom'),'葉とわら');
assert.deepEqual(garden.records[1],demonstration);
assert.equal(garden.records[0].event.speaker,'me');
assert.deepEqual(garden.pages.lil.given,['flower','scare','tree']);
const dancing=start(18);
Journal.record(garden,V.turn(dancing,['yom','ra','tam'])[0]);
assert.equal(Journal.short(garden,'yom'),'草木・わら');
assert(!garden.pages.tam.signs.includes('rest'));
Journal.record(garden,V.execute(V.copy(dancing),['yom','ra','nu','tam'],'gardener'));
assert.match(Journal.comment(garden,'tam'),/ヌ タム/);
assert(W.get(dancing,'flower').a.living);
assert(!garden.pages.yom.given.length);
const sprout=V.execute(dancing,['gat','ra','yom']);
Journal.record(garden,sprout);
assert.deepEqual(garden.pages.yom.given,['rock']);
assert.match(Journal.comment(garden,'yom'),/岩/);
assert.deepEqual(V.execute(dancing,['yom']).targets.map(t=>t.id),['rock','flower']);
const partial=Journal.create();
for(const [n,line,target] of [[21,'yom nu bo ra tam','かかし'],[20,'tio gat ra pin','鐘'],[22,'luk tio','月']]){
  const ev=test(n,line).ev[0];
  Journal.record(partial,ev);
  for(const term of L.parse(ev.tokens).np){
    assert(!partial.pages[term.w].chosen.length);
    assert(!Journal.short(partial,term.w));
    assert(Journal.comment(partial,term.w).includes(target));
  }
}
assert(!partial.pages.yom.signs.includes('straw'));
assert(!partial.pages.tam.given.length && !partial.pages.pin.given.length);
assert(!Journal.comment(partial,'pin').includes('こもる'));
Journal.record(partial,spoiled.events[1]);
assert.match(Journal.comment(partial,'pin'),/こもる/);
assert.match(Journal.comment(partial,'gat'),/パンと鐘/);

// 終盤の比較。行は場面、列は全体のみ・一条件のみ・二条件のみ。
// ヌは条件として数えず、複合作用は一手として数える。最短手数の主張ではない。
const routes=[
  [23,['ra luk'],['gat ra luk'],['gat tio ra luk']],
  [24,null,['nu tam ra nu lil','lil ra luk','yom ra lil'],['hol nu tam ra nu lil','hol lil ra luk']],
  [25,['ra mur'],['gat ra tio'],['gat bo ra tio']],
  [26,['ra io luk'],['yom ra io','io ra luk'],['yom nu tam ra io','io nu luk ra luk']],
  [27,['ra nu bo'],['io ra bo'],['bo tam ra nu bo']]
];
for(const [n,...paths] of routes)paths.forEach((lines,conditions)=>{
  if(!lines)return;
  const {w,events}=sequence(n,lines);
  assert(V.won(w),lines.join(' / '));
  for(const e of events)assert.equal(L.parse(e.tokens).np.length,conditions);
});
// 全体だけでは小屋と殻のぬれ方を区別できない。最後の「水」への作用は一律に届く。
for(const line of ['ra luk','ra nu lil','ra nu lil luk','ra lil nu luk']){
  const {w}=test(24,line);
  assert.equal(W.get(w,'hut').a.water,W.get(w,'snail').a.water);
  assert(!V.won(w));
}
for(let n=23;n<=27;n++){
  const w=start(n);
  for(const [,say] of V.scene(n).demo){
    V.turn(w,say.split(' '));
    assert(!V.won(w),'見た声の反復だけで成立 '+n);
  }
}
// 小屋と殻。光を先に渡してから、光を選別に使い直す。
assert.deepEqual(selected(24,'hol'),['hut','snail']);
assert.deepEqual(selected(24,'lil'),['flower','hut','snail']);
assert.deepEqual(selected(24,'hol nu tam'),['hut']);
const reverse=sequence(24,['hol tam ra luk','hol nu luk ra nu lil']);
assert(V.won(reverse.w));
assert.deepEqual(reverse.events.map(e=>e.gained),[['beacon'],['hut']]);
const soaked=sequence(24,['hol nu tam ra nu lil','ra lil']);
assert.deepEqual(soaked.events.at(-1).lost,['hut']);
assert.equal(support(soaked.w),'hint');
const glare=test(24,'ra luk').w;
assert(!V.won(glare));
assert.equal(support(glare),'hint');
// 「すみか」を増やしても消しても、しずくや命の違いは残る。
for(const line of ['ra hol','ra nu hol','yom ra hol','tam ra nu hol'])
  assert.equal(support(test(24,line).w),'hint',line);

// 実演を含む、声を出した当時の所有と位置。後から主人公が花を受け取っても変わらない。
const voices=Journal.create();
function hears(w,speaker,line){
  const e=V.execute(w,line.split(' '),speaker);
  Journal.record(voices,e);
  return e.targets.map(t=>t.id);
}
const trail=start(23);
assert.deepEqual(hears(trail,'giant','io'),['giant','lantern']);
assert.deepEqual(hears(trail,'me','io'),['me']);
assert.deepEqual(voices.records.map(r=>r.event.speaker),['me','giant']);
assert(voices.records[1].keep);
const gift=V.setup(26);
assert.deepEqual(hears(gift,'giant','yom ra io'),['flower']);
assert.deepEqual(hears(gift,'giant','io'),['giant','flower']);
const beforeGift=V.copy(voices.records.slice(0,2));
assert(!Journal.comment(voices,'io').includes('きみの手へ'));
assert.deepEqual(hears(gift,'me','io'),['me']);
assert.deepEqual(hears(gift,'me','yom ra io'),['flower']);
const handOff=voices.records[0].event.targets[0];
assert.deepEqual([handOff.before.owner,handOff.after.owner],['giant','me']);
assert.notEqual(handOff.before.x,handOff.after.x);
assert.deepEqual(hears(gift,'me','io'),['me','flower']);
assert.deepEqual(hears(gift,'giant','io'),['giant']);
assert.deepEqual(voices.records.filter(r=>r.event.stage===26&&r.event.speaker==='giant'&&
  r.event.targets.some(t=>t.id==='flower')),beforeGift);
assert.match(Journal.comment(voices,'io'),/ボータムの手から、きみの手へ/);
hears(gift,'me','io ra luk');
assert(V.won(gift));

// せなかを支えている間の制約と、八つの解放条件。記憶として持ち越すのは岩山の姿。
const blocked=test(25,'bo tam ra nu tam tio io nu bo');
assert(blocked.ev[0].targets[0].cant);
assert.deepEqual(blocked.w,start(25));
const release=[
  ['gat ra tio','風'],['gat ra nu bo','小さ'],['gat ra tam','足'],['gat ra mur','毛'],
  ['gat ra nu gat','やわらか'],['gat ra yom','根'],['gat ra hol','窓'],['bo tam ra bo','追い越し']
];
for(const [line,why] of release){
  const {w}=test(25,line);
  assert(V.won(w)&&W.peakFree(w),line);
  assert(V.after(w).includes(why),line);
  const memory=W.snap(W.get(w,'peak'));
  const next=start(26,{memory});
  assert(next.giantOk);
  assert.equal(W.get(next,'giant').size,3);
  assert.equal(support(next),'hint');
  const dance=start(27,next);
  assert.deepEqual(dance.memory,memory);
  assert.notEqual(dance.memory,memory);
  assert(!V.ending(dance));
  for(const [line,route] of [['bo tam ra nu bo','A'],['io ra bo','B']]){
    const fork=V.copy(dance);
    V.turn(fork,line.split(' '));
    assert.equal(V.ending(fork),route);
    assert(V.won(fork));
  }
  assert.deepEqual(dance,start(27,{memory}));
}
assert.equal(V.ending(test(27,'ra nu bo').w),'A');
assert.equal(V.ending(test(27,'ra bo').w),'B');
const tie=sequence(27,['io ra nu tam bo','bo tam ra nu bo']).w;
assert.equal(V.ending(tie),null);
assert(W.get(tie,'me').size>0&&W.get(tie,'giant').size===0);
assert.equal(support(tie),'hint');
V.turn(tie,['nu','tam','ra','tam']);
assert.equal(V.ending(tie),'A'); // ふたりの条件が同時に整ったら広場を優先

// あそび野。三つの場所の小さな願いを無視しても、どんな姿でも本編の成立にはならない。
assert.equal(V.scene(28).chapter,0);
assert.deepEqual(V.words(28),V.words(27));
assert.equal(V.areas.length,3);
const wild=Journal.create(), wildLines=[
  'ra bo tio luk tam pin mur yom lil','ra bo bo hol gat io','ra nu bo nu bo nu bo nu bo',
  'ra nu tio nu tam nu mur nu luk','ra nu lil nu gat nu hol nu pin','ra nu io nu yom'
];
for(let area=0;area<V.areas.length;area++){
  const w=start(28,{area}), fresh=V.copy(w);
  assert(!V.wishFulfilled(w));
  assert(w.ents.every(e=>V.names[e.id]));
  const request=['gat ra tam','lil ra tio','gat nu tio ra pin'][area];
  V.turn(w,request.split(' '));
  assert(V.wishFulfilled(w)&&!V.won(w));
  for(let i=0;i<120;i++){
    const tokens=wildLines[i%wildLines.length].split(' ');
    const previous=V.copy(w);
    const [ev]=V.turn(w,tokens);
    assert(tokens.length<=9&&tokens.every(t=>V.words(28).includes(t)));
    assert.equal(ev.kind,'act');
    assert.equal(ev.targets.length,w.ents.length);
    assert(!V.won(w)&&!V.ending(w)&&!V.wishes(w).length);
    assert(w.ents.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&e.size>=-1&&e.size<=4));
    if(i===0){
      const selected=V.execute(w,['mur','luk','tio','tam','pin','yom','lil']);
      assert.equal(selected.targets.length,w.ents.length);
      assert.equal(W.get(w,'giant').size,4);
    }
    if(i===1)assert.equal(W.get(w,'giant').owner,'me');
    if(i===2)assert.equal(W.get(w,'giant').size,0);
    if(i===3)assert(!W.get(w,'giant').a.living);
    // 直前の保存状態から同じ発言を再適用しても一致する。
    V.turn(previous,tokens);
    assert.deepEqual(previous,w);
    Journal.record(wild,ev);
  }
  assert.deepEqual(start(28,{area}),fresh);
}
assert(wild.records.every(r=>r.event.stage===28));
assert(voices.records.every(r=>r.event.stage!==28));
assert(wild.records.filter(r=>!r.keep).length<=80);
console.log('終盤の条件数別 '+routes.reduce((n,[,...paths])=>n+paths.filter(Boolean).length,0)+
  '経路、岩山 '+release.length+'通りから両結末へ。あそび野 3 地点 × 120 手、ことば帖 '+Buffer.byteLength(JSON.stringify(wild))+' bytes。');
const festivalCount=festival.done+festival.hint+festival.restore;
console.log(count+'通り、27場面、別解・反作用・引き継ぎ・記録の照合を完了');
console.log('うち第5章 '+festivalCount+'通り　成立済み '+festival.done+'、助言で復帰 '+festival.hint+
  '、標準復元後に助言で復帰 '+festival.restore+'。別解・順序違い '+alternatives.length+'例、失敗からの直接修正 '+mishaps.length+'例。');
late.forEach(({done,hint,restore},i)=>console.log(V.scene(23+i).id+' '+(done+hint+restore)+
  '通り　成立済み '+done+'、助言で復帰 '+hint+'、標準復元後に助言で復帰 '+restore));
