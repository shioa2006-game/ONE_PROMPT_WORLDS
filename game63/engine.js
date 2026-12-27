// セーブには画面座標やDOMを含めず、会話の途中も復元する。
const KEY='opw63.finn.tide.v1', clone=x=>JSON.parse(JSON.stringify(x));
const $=s=>document.querySelector(s);
const read=(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let g=null,prefs=read(KEY+'.options',{music:48,sfx:60,mute:false,motion:true}),tempSave=null,noSave=false;
let undo=null,focus='',mode='do',multi=false,negative=false,hint=0,overlay='',tab='',demo=null;
const saved=()=>tempSave||read(KEY);
function save(){
 try{if(g){tempSave=clone(g);localStorage.setItem(KEY,JSON.stringify(g))}
 localStorage.setItem(KEY+'.options',JSON.stringify(prefs));noSave=false;}catch{noSave=true}
}
function stageKey(o){return (o.tags.includes('friend')?'party':g.loc)+'.'+o.id}
function scene(){
 const b=g.battle;
 return [...crew,...(b?[...b.props,...enemies()]:natives(g.loc))].filter(o=>o.id!=='whale'||g.step>=5).map(o=>{
  let s=(b?b.states[o.id]:g.world[stageKey(o)])||Tide.init(o);
  return {...o,s,name:o.id==='whale'&&g.step>=14?'こなみ':o.name};
 });
}
function find(id){return scene().find(o=>o.id===id)}
function record(str){g.journal.unshift(Places[g.loc][0]+'　'+str);g.journal.length=Math.min(g.journal.length,80)}
const unknown=()=>!g.translated&&g.lex.includes('voice');
const wordLabel=k=>k==='voice'&&unknown()?'？？？':Tide.lex[k][1];
function award(str,xp,item){
 const was=level();g.xp+=xp;
 if(xp)str+='　経験 ＋'+xp;
 if(item==='except'){
  if(!g.lex.includes(item))g.lex.push(item);
 }else if(item&&!g.inventory.includes(item)){
  g.inventory.push(item);str+='　'+Gear[item][0]+'を入手！';
  if(Gear[item][1]==='杖'&&(Gear[item][2]&&Gear[item][3]> (Gear[g.wand][3]||0))){g.wand=item;str+=' 装備した。'}
 }
 if(was<level()){str+='　Lv.'+level()+'に成長！';audioFX('up')}
 g.note=str;record(str);return str;
}
function sideDone(id){
 if(g.quests.includes(id))return;
 g.quests.push(id);const q=Secrets[id];g.tea++;
 const txt=award('寄り道「'+q[2]+'」 '+q[5]+'　紅茶＋1',6,q[6]);
 say([['story',txt,'happy']]);audioFX('find');
 if(g.quests.length===Object.keys(Secrets).length)say([['teacher','寄り道の記録、全十五編。これはもう君だけの冒険誌だね。製本は先生に任せなさい。','happy']]);
}
function checkSides(){
 for(const [id,[loc,key,,,req]] of Object.entries(Secrets)){
  if(loc!==g.loc||!key||g.quests.includes(id))continue;
  const s=find(key)?.s;if(s&&req.split(' ').every(k=>s[k]))sideDone(id);
 }
}
function say(lines){
 const was=g.talk.length;
 g.talk.push(...lines);g.log.push(...lines);if(g.log.length>250)g.log.splice(0,g.log.length-250);
 if(!was)perform();
}
function perform(){
 demo=null;const line=g.talk[0];
 if(!line?.[3])return;
 const [keys,...verbs]=line[3].split(' ');
 demo={keys:keys.split(','),verbs};
 for(const id of demo.keys){
  const o=find(id);if(!o)continue;
  g.world[stageKey(o)]=Tide.apply(o,o.s,verbs).s;
 }
 pulse(demo.keys,verbs);audioFX('cast',verbs[0]);
}
function next(fast=false){
 do{g.talk.shift();perform()}while(fast&&g.talk.length&&!demo);
 if(!g.talk.length&&g.endQueue){g.endQueue=false;overlay='end'}
}
function entry(){
 if(done()||act()[0]!==g.loc||g.seen[g.step])return;
 g.seen[g.step]=true;
 const words=act()[3].split(' ').filter(Boolean);
 for(const w of words)if(!g.lex.includes(w))g.lex.push(w);
 const lines=parse(act()[4]).slice(farewell[g.step]||0);
 if(words.length)lines.push(['learn',words.map(k=>Tide.lex[k][0]+'（'+wordLabel(k)+'）').join('　')]);
 g.lesson=words;
 if(lines.length)say(lines);
 g.note=g.step===0?'まず絵の旅行鞄を選ぼう。ルメを押し、唱える。':g.step===2?'条件はオムから。緑の印で宛先を確かめよう。':'絵で相手を選ぶと説明が読めます。';
}
function resetChoice(reset=true){
 if(reset){g.spell=initialSpell();focus='';mode='do';multi=false;negative=false;g.echo=null}
 undo=null;hint=0;demo=null;
}
function start(fresh){
 g=fresh?newDiary():saved();resetChoice(false);focus=g.spell.ids[0]||'';mode='do';negative=false;multi=false;
 if(fresh)entry();
 else if(g.talk[0]?.[3]){const [k,...verbs]=g.talk[0][3].split(' ');demo={keys:k.split(','),verbs}}
 overlay='';save();
}
function advance(){
 if(done()||!progress()?.ok||g.battle)return;
 const bell=find('bell')?.s,was=g.step;
 const score=award('「'+act()[1]+'」達成！',5);
 g.step++;resetChoice();g.lesson=[];g.note=score;
 if(done()){
  g.endQueue=true;g.finish=bell;g.note='第一章を終えた。みんなと、もう少し寄り道しよう。';
  say(ending(bell));audioFX('bell',['cold','fire','rain','light','air','small','big'].find(k=>bell[k])||'voice');
 }else{
  if(was===8)say([['keeper','井戸に真水が戻った！　お礼にこれを。こだま貝。次の魔法のあと、景色を見てもう一つ唱えてくれるよ。','happy'],
   ['mina','じゃ「浮いた道具を光らせる」って先に貝に言っておけば、あとから浮いたものに届くんだね！'],
   ['lev','魔法欄の「貝」で予約だね。学校に戻ったら、みんなで実験しない？　魔法書に部活のページを作るよ。']]);
  if(was===11)g.note='番人から時計の針を受け取った。学校へ戻ろう。';
  if(was===15)g.note='三語まで重ねられるようになった。地図から山の水脈へ。';
  if(farewell[g.step])say(parse(act()[4]).slice(0,farewell[g.step]));
  entry();audioFX('find');
 }
}
function travel(loc){
 if(unlock[loc]>g.step||g.battle)return;
 g.loc=loc;resetChoice();g.lesson=[];overlay='';
 if(!g.visits.includes(loc))g.visits.push(loc);g.note=Places[loc][1];
 entry();audioFX('paper');
}
function converse(){
 const id=focus,o=find(id);if(!o||g.battle)return;
 if(g.step===9&&id==='girl'){g.asked=true;say([['girl','やっと話せた！　ねえ、あのね、あたしの右の靴……。','sad']]);return}
 const idx=done()?2:g.step>=10?1:0;
 const lines=[[id,chat[id]?.[idx]||o.info,idx===2?'happy':'normal']];
 if(id==='finn'&&g.loc==='town')lines.push(['mina','君の家の看板、絵だけでわかるね。','happy'],['finn','字の読めない子供だってお客さんだよ。父さんの口癖。']);
 if(id==='lev'&&g.loc==='tower')lines.push(['lev','この机の下にちょっと背の低い椅子がある。……僕が来るのを待ってたのかな。','sad']);
 if(id==='mina'&&g.loc==='dorm')lines.push(['mina','朝食のパン、いつもひとつ余分にもらうの。部員になったら半分あげる。','happy'],['finn','あれ、僕まだ入部してなかった？','shock']);
 if(id==='whale'&&g.step<13)lines[0][1]='……きゅう。ぷくぷく。';
 say(lines);
}
const maxWords=()=>g.seen[15]?3:2;
function choose(id){
 if(!find(id))return;
 focus=id;const s=g.spell;
 if(multi&&!s.all){
  if(s.ids.includes(id))s.ids=s.ids.filter(k=>k!==id);
  else s.ids.push(id);
 }else s.ids=[id];
 s.all=false;s.where=[];mode='do';negative=false;
 g.note=find(id).info;audioFX('tap');
}
function inputWord(k){
 const s=g.spell;
 if(k==='all'){s.all=true;s.ids=[];mode='where';multi=false;negative=false;audioFX('word',k);return}
 if(mode==='where'){
  if(k==='except'){negative=!negative;audioFX('word',k);return}
  if(k==='clear')return;
  const w=(negative?'!':'')+k;negative=false;
  if(s.where.includes(w))s.where=s.where.filter(j=>j!==w);
  else if(s.where.length<6)s.where.push(w);
  else g.note='条件は六つまで。使っている語を押して外そう。';
 }else{
  if(!Tide.actions.includes(k))return;
  if(s.do.includes(k)){s.do=s.do.filter(j=>j!==k);return}
  if(s.do.length>=maxWords()){g.note='変化は今、'+maxWords()+'語まで。外したい語をもう一度押そう。';return}
  s.do.push(k);
 }
 audioFX('word',k);
}
function cast(){
 const spell=g.spell,{hits,missing}=Tide.select(scene(),spell);
 function fail(text){g.note=text;audioFX('fail')}
 if(!hits.length)return fail(missing||'届く相手がいない。絵の中から選んでね。');
 if(!spell.do.length)return fail('「変える」で言葉をひとつ以上選ぼう。');
 if(g.battle&&cost(spell)>g.battle.mp)return fail('魔力が足りない。「杖打ち」で MP＋6、青インクで全快。');
 const tr=Tide.translate(scene(),spell);
 const changes=hits.map(o=>({o,...Tide.apply(o,o.s,spell.do)}));
 if(!g.battle)undo=clone(g.world);
 let fresh=[];
 for(const c of changes){
  if(g.battle)g.battle.states[c.o.id]=c.s;
  else g.world[stageKey(c.o)]=c.s;
  for(const f of c.fx)if(!g.found.includes(f)){fresh.push(f);g.found.push(f)}
 }
 const echo=g.echo&&!g.battle?ringEcho():null;
 if(echo){
  for(const c of echo.list)for(const f of c.fx)if(!g.found.includes(f)){fresh.push(f);g.found.push(f)}
 }
 if((spell.do.includes('voice')||echo?.list.some(c=>c.s.voice))&&!g.translated){
  g.translated=true;say([['lev','ネイ……「声を与える」だ。言葉がわかる！　ただの道具にも、話したいことがあるのかな。','shock']]);
 }
 const hist={spell:clone(spell),tr,loc:g.loc};
 g.history=[hist,...g.history.filter(h=>h.tr!==tr)].slice(0,18);
 if(!echo?.list.length)pulse(hits.map(o=>o.id),spell.do);
 audioFX('cast',spell.do.at(-1));
 if(g.battle)turn(changes);
 else{
  const c=changes.find(c=>c.o.id===focus)||changes[0];
  const unchanged=changes.filter(c=>c.steps.every(x=>!x.change));
  const phenomena=[...new Set(changes.flatMap(c=>c.fx))].map(k=>Tide.signs[k][0]);
  const team=changes.filter(v=>v.s.friend);
  let r=(hits.length>1?hits.length+'件に届いた。':'')+reaction(c.o,c.s,spell.do);
  if(team.length===3&&hits.length===3){
   const chorus={air:'三人が同時に浮いた。ミーナ「ちょっと待って、真ん中の人、手をつないで！」',light:'三人の灯りが重なる。レヴ「うん。本が読める。誰かめくってくれる？」',small:'三人で紅茶一杯を飲みきれそうにない。フィン「これは……お得だ」',big:'三人はお互いの頭を見比べた。ミーナ「ずるい！　帽子の高さも入れてよ！」',rain:'雨の輪が三つ。ミーナが自分の帽子を三人の真ん中へ差し出した。',voice:'三人の声がひとつになった。「おなかすいた！」'};
   r=chorus[spell.do.at(-1)]||r;
  }
  if(unchanged.length)r+='　'+unchanged.map(c=>c.o.name).join('・')+'はすでに同じ姿。';
  if(phenomena.length)r='【'+phenomena.join('・')+'】'+r;
  if(changes.some(c=>c.s.fog))r+='　火と水分が相殺して湯煙に。';
  if(c.s.voice&&c.o.id==='bell')audioFX('bell',spell.do.at(-1));
  g.note=r+(echo?'　'+echo.r:'');
  if(spell.all&& !Tide.select(scene(),spell).hits.length)g.note+='　変化で条件から外れたよ。';
  checkSides();
  checkClub(echo?.list.map(c=>c.o.id)||[]);
 }
 if(fresh.length){const f='新発見　'+fresh.map(k=>Tide.signs[k].join(' ＝ ')).join(' ／ ');g.note=f+'　'+g.note;audioFX('find')}
 record(tr+'　'+g.note);
}
function restore(one){
 if(g.battle)return;
 if(one&&undo){g.world=undo;undo=null;g.note='一つ前の姿に戻った。記録や報酬は残る。'}
 if(!one){undo=clone(g.world);for(const o of scene())delete g.world[stageKey(o)];g.note='仲間とこの場所の魔法を解いた。記録や報酬は残る。'}
}
function reuse(index){
 const h=g.history[index].spell,s=clone(h);
 if(!s.all){
  const current=g.spell.ids.filter(k=>find(k));
  s.ids=s.ids.filter(k=>find(k));
  if(!s.ids.length)s.ids=current;
 }
 g.spell=s;mode='do';negative=false;multi=s.ids.length>1;focus=s.ids[0]||'';
 g.note='呪文を写した。相手と訳を確認しよう。';overlay='';
}
