/* 街の計算の検査（画面なし）。
     node tools/check_sim.cjs                 全部（約1〜2分）
     node tools/check_sim.cjs long 7 port     種7・港町で30日
   調べること：30日の長期運転、保存と復元、同じ操作の再現、1倍と2倍、無作為な建築と撤去、会議を手で進める場合。 */
const L=require('./simload.cjs');
const {Town,Towns,Clock,Folk,Places,Specs,Board,Council,Roster,Census,Scenes}=L;
const make=(stage,seed,o={})=>Scenes.town(stage,64,{seed,hour:5,...o});

// ---- 一歩ごとの決まりごと。破れたら文で返す。
function watch(t){
 const bad=new Map(),say=(k,x)=>{const e=bad.get(k);if(e)e.n++;else bad.set(k,{n:1,x})};
 const walkFrom=new Map(),actFrom=new Map(),prev=new Map();let last=t.board.version;
 const each=()=>{
  const b=t.board,sit=new Map(),edited=b.version!==last;last=b.version;
  for(const p of t.people){
   const at=p.name+p.id+' '+Clock.text(t.t);
   if(p.pos==='out'){
    if(!b.openAt(p.a))say('水や物の上に立っている',at+' '+Board.I(p.a)+','+Board.J(p.a));
    if(p.b>=0){const d=Math.abs(p.a-p.b);if(d!==1&&d!==64)say('隣でないマスへ歩いた',at);if(!b.openAt(p.b))say('通れないマスへ歩いた',at)}
    // 前の一歩の位置から、続いた道のりで来ているか。建物を抜けたり、水を飛び越えたりしていないか。
    const o=prev.get(p.id);if(o&&o.pos==='out'&&!edited&&!o.edited){const di=Math.abs(Board.I(o.a)-Board.I(p.a)),dj=Math.abs(Board.J(o.a)-Board.J(p.a));if(di+dj>1)say('離れたマスへ移った',at)}
   }else{
    if(!b.objects.has(p.on))say('無い建物や椅子の中にいる',at);
    if(p.pos==='sit'){if(sit.has(p.on))say('同じ椅子に二人いる',at);sit.set(p.on,p)}
   }
   prev.set(p.id,{pos:p.pos,a:p.a,edited});
   // 歩き続け・同じ用事の続きすぎ
   if(p.mode==='walk'){if(!walkFrom.has(p.id))walkFrom.set(p.id,[t.tick,p.tiles]);else{const [k,n]=walkFrom.get(p.id);if(t.tick-k>1400)say('140秒より長く歩き続けた',at+' '+(p.tiles-n)+'マス')}}else walkFrom.delete(p.id);
   const code=p.mode+(p.plan?.k||'')+(p.plan?.key||'')+p.until+p.hold,e=actFrom.get(p.id);
   if(!e||e[0]!==code)actFrom.set(p.id,[code,t.t]);else if(t.t-e[1]>Clock.HOUR*18)say('18時間より長く同じ状態のまま',at+' '+code)
  }
 };
 // 予約の帳簿と、人の側の記録の照合
 const audit=()=>{
  const b=t.board,P=Places.of(b),mine=new Map();
  for(const p of t.people){if(!p.book)continue;const l=mine.get(p.book)||[];l.push(p.id);mine.set(p.book,l);
   if(p.mode!=='think'&&p.plan&&p.plan.key!==p.book&&p.plan.k!=='leave')say('予定と違う場所を予約したまま',p.name+' '+p.book+' '+p.plan.k)}
  for(const [k,l] of t.books){const m=mine.get(k)||[];if(m.length!==l.length||l.some(i=>!m.includes(i)))say('持ち主のない予約',k);
   const s=t.seen===b.version&&Folk.spot(P,k);if(s&&l.length>s.cap)say('枠より多い予約',k+' '+l.length+'/'+s.cap)}
  for(const k of mine.keys())if(!t.books.has(k))say('帳簿にない予約',k);
  const beds=new Map(),rooms=new Map();
  for(const p of t.people){if(p.home)beds.set(p.home,(beds.get(p.home)||0)+1);if(p.room)rooms.set(p.room,(rooms.get(p.room)||0)+1);
   if(p.log.length>14||p.today.length>10||Object.keys(p.fond).length>10||Object.keys(p.avoid).length>9)say('記録が増えすぎている',p.name)}
  for(const [o,n] of beds){const r=Specs.of[b.objects.get(o)?.k]?.role;if(r&&n>(r.beds||r.live||0))say('家の定員より多く住んでいる',o)}
  for(const [o,n] of rooms){const r=Specs.of[b.objects.get(o)?.k]?.role;if(r&&n>r.rooms)say('客室より多く泊まっている',o)}
  if(t.people.filter(p=>p.kind==='guest').length>t.guests)say('旅人が上限より多い',t.people.length);
  if(t.past.length>30||Object.keys(t.uses).length>b.objects.size+40)say('履歴が増えすぎている',Object.keys(t.uses).length);
  if(t.ids.size!==t.people.length)say('名簿の数が合わない',t.ids.size+'/'+t.people.length)
 };
 return {bad,each,audit,run(n,f){for(let k=0;k<n;k++){t.step();each();if(t.tick%97===0)audit();f?.(k)}audit()},until(at,f){while(t.t<at){t.step();each();if(t.tick%97===0)audit();f?.()}audit()},text:()=>[...bad].map(([k,e])=>`${k}（${e.n}回、例：${e.x}）`)}
}

// ---- 長期運転
function long(stage,seed,days=30,len=10){
 const t0=performance.now(),t=make(stage,seed,{len}),w=watch(t);w.until(Clock.at(days+1,5));
 const sum=k=>t.past.slice(1).reduce((n,d)=>n+d[k],0),errs=w.text(),size=JSON.stringify(t.save()).length;
 for(const k of ['noMeal','noWork','noHome','stranded','nudge'])if(sum(k))errs.push(`${k} ${sum(k)}回`);
 for(const p of t.people)if(p.kind==='home'&&!p.home)errs.push('家がない '+p.name);
 const late=t.past.map(d=>d.council).filter(Boolean),short=late.filter(c=>{const [a,b]=c.split(' ')[1].split('/');return a!==b});
 if(late.length<days-1)errs.push('会議が開かれない日がある '+late.length);
 // 一日5分では、歩く時間が重く、集合が期限（22時）に間に合わない日がある。期限で始まれば正常とし、回数だけを出す。
 if(short.length&&len>=8)errs.push('会議に全員そろわない日 '+short.length);
 return {ok:!errs.length,text:`${stage} 種${seed} ${days}日 住民${t.people.filter(p=>p.kind==='home').length} 会議${late.length}回${short.length?`（うち欠席あり${short.length}）`:''} 保存${(size/1024).toFixed(0)}KB ${((performance.now()-t0)/1000).toFixed(1)}秒`,errs}
}
// ---- 保存と復元。いろいろな時刻で保存し、復元した街と、そのまま進めた街を比べる。
function resume(stage,seed){
 const t=make(stage,seed),errs=[];let n=0;const seen=new Set();
 t.until(Clock.at(2,5));
 for(let k=0;k<26;k++){
  t.run(211+k*7);for(const p of t.people)seen.add(p.mode==='use'?(p.plan.k==='eat'?'食事中':p.plan.k==='sleep'?'就寝中':p.pos==='sit'?'着席中':p.plan.k==='idle'||p.plan.k==='wait'?'待機中':'用事中'):p.mode==='walk'?'移動中':p.mode);if(t.still)seen.add('会議・領主の時間');
  const u=Town.load(JSON.parse(JSON.stringify(t.save())));if(u.mark()!==t.mark())errs.push('復元した直後に違う '+Clock.text(t.t));
  const v=Town.load(t.save());u.run(900);v.run(300);const w=Town.load(v.save());w.run(600);
  if(u.mark()!==w.mark())errs.push('途中で保存した街が食い違う '+Clock.text(t.t));
  if(k%6===0){const x=Town.load(t.save());const y=Town.load(t.save());x.until(t.t+Clock.DAY*3);y.run(x.tick-y.tick);if(x.mark()!==y.mark())errs.push('3日後に食い違う')}
  // そのまま進めた街とも比べる
  const s=t.save();t.run(900);if(t.mark()!==u.mark())errs.push('保存せずに進めた街と食い違う '+Clock.text(t.t));const back=Town.load(s);Object.assign(t,back);n++
 }
 // 4人だけの街では待つ場面がほとんど無いので、待機中は人の多い街でだけ求める。
 for(const s of ['移動中','食事中','着席中','就寝中',...(t.people.length>20?['待機中']:[])])if(!seen.has(s))errs.push('試せていない状態 '+s);
 return {ok:!errs.length,text:`${stage} 種${seed} 保存と復元 ${n}か所（${[...seen].join('・')}）`,errs}
}
// ---- 速さとコマの刻み。1倍・2倍・乱れたコマで、同じ歩数なら同じ街になるか。
function pace(stage,seed){
 const errs=[],drive=(speed,frame)=>{const t=make(stage,seed),p=new Clock.Pacer();let r=9,n=0;while(n<8000){r=(Math.imul(r,1103515245)+12345)>>>0;let k=p.take(frame(r/4294967296),speed);if(n+k>8000)k=8000-n;t.run(k);n+=k}return t.mark()};
 const a=drive(1,()=>1000/60);if(drive(2,()=>1000/60)!==a)errs.push('2倍速で違う');if(drive(2,r=>8+r*90)!==a)errs.push('乱れたコマで違う');if(drive(1,()=>1000/144)!==a)errs.push('144fpsで違う');
 const p=new Clock.Pacer();let s=0;for(let k=0;k<3600;k++)s+=p.take(1000/60,2);if(Math.abs(s-1200)>1)errs.push('60秒で '+s+' 歩');
 return {ok:!errs.length,text:`${stage} 1倍・2倍・乱れたコマの一致`,errs}
}
// ---- 無作為な編集。建てる・動かす・壊す・敷く・戻す・地区を開く。人のいる場所も避けない。
function chaos(stage,seed,edits=420){
 const run=()=>{
  const t=make(stage,seed),w=watch(t);let r=seed*7919+13;const R=n=>{r=(Math.imul(r,1103515245)+12345)>>>0;return Math.floor(r/4294967296*n)};
  const kinds=['bench','chair','table','flower','lamp','cottage','house','diner','stall','store','tree','fence','inn','tavern','garden','fountain','cabin'];const done={},at=()=>t.board.i0+4+R(t.board.i1-t.board.i0-8);let stuck=0,worst=0;const since=new Map();
  for(let k=0;k<edits;k++){
   const l=t.board.list(),q=R(100);let op;
   if(q<30)op={k:'put',what:kinds[R(kinds.length)],i:at(),j:at(),f:R(4),s:R(3)};
   else if(q<36&&t.people.length){const p=t.people[R(t.people.length)];op={k:'put',what:kinds[R(kinds.length)],i:Board.I(p.a),j:Board.J(p.a),f:R(4),s:0}}
   else if(q<56)op={k:'take',id:l[R(l.length)]?.id};
   else if(q<74)op={k:'move',id:l[R(l.length)]?.id,i:at(),j:at(),f:R(4)};
   else if(q<78){const p=t.people[R(t.people.length)];op=p.on?{k:'take',id:p.on}:{k:'undo'}}
   else if(q<90){const i=at(),j=at(),f=[0,1,2,3,4,6][R(6)],c=[];for(let n=0;n<4;n++)c.push([i+n,j,f]);op={k:'pave',cells:c}}
   else if(q<97)op={k:'undo'};
   else op={k:'lands',list:['core',...['north','west','east'].filter(()=>R(3)>0)]};
   const no=t.do(op);done[op.k]=(done[op.k]||0)+(no?0:1);
   // 停止中にまとめて編集したのと同じ場面も混ぜる
   if(R(4)===0)continue;
   w.run(20+R(60),()=>{for(const p of t.people){if(p.plan?.k==='stranded'){stuck++;since.delete(p.id);continue}const busy=p.mode!=='think';if(busy)since.delete(p.id);else{if(!since.has(p.id))since.set(p.id,t.tick);worst=Math.max(worst,t.tick-since.get(p.id))}}})
  }
  w.until(t.t+Clock.DAY);return {t,w,done,worst,stuck}
 };
 const a=run(),errs=a.w.text();if(a.worst>300)errs.push('次の行動に移れないまま '+a.worst/10+'秒');
 if(seed%2){const b=run();if(b.t.mark()!==a.t.mark())errs.push('同じ操作で違う街になった')}
 const u=Town.load(a.t.save());u.run(500);a.t.run(500);if(u.mark()!==a.t.mark())errs.push('編集後の保存と復元が食い違う');
 return {ok:!errs.length,text:`${stage} 種${seed} 編集${Object.entries(a.done).map(([k,v])=>k+v).join('・')} 退いた回数${a.t.tally.nudge+a.t.past.reduce((n,d)=>n+d.nudge,0)} 考える待ち最長${a.worst/10}秒 孤立${a.stuck?'あり（識別済み）':'なし'}`,errs}
}
// ---- 会議と就寝を手で進める。長く止めても、街が壊れず、翌朝が来るか。
function council(stage,seed){
 const errs=[],t=make(stage,seed,{auto:{council:false,sleep:false}}),w=watch(t);
 for(let d=1;d<=4;d++){
  for(let n=0;t.council.phase!=='meeting'&&n<20000;n++)w.run(1);if(t.council.phase!=='meeting'){errs.push(d+'日目の会議が始まらない');break}
  const at=t.t;w.run(1500);if(t.t!==at)errs.push('会議中に時計が進んだ');if(t.do({k:'sleep'})==='')errs.push('会議を飛ばして眠れてしまう');
  if(d===2){const o=t.board.objects.get(t.council.place);if(o)t.do({k:'take',id:o.id});w.run(200)}
  if(t.do({k:'adjourn'}))errs.push('会議を終えられない');w.run(3000);if(t.t!==at)errs.push('領主の時間に時計が進んだ');
  const m=t.people.filter(p=>p.hero>0&&p.plan?.k!=='sleep');if(m.length)errs.push('会議のあと眠らない仲間 '+m.map(p=>p.name+(p.plan?.k||p.mode)).join());
  if(t.do({k:'sleep'}))errs.push('眠れない');w.until(Clock.at(t.day+1,5.5));if(t.council.phase!=='day')errs.push('朝になっても会議が片付かない')
 }
 // 一人が来られない夜。川の向こうへ閉じ込めなくても、期限が来れば始まる。
 const p=t.people.find(p=>p.hero===3);w.until(Clock.at(t.day,20.3));for(let n=0;n<600&&t.council.phase!=='meeting';n++){Folk.stay(t,p,'idle',Clock.MIN*5);w.run(1)}
 for(let n=0;n<4000&&t.council.phase!=='meeting';n++){Folk.stay(t,p,'idle',Clock.MIN*5);w.run(1)}
 if(t.council.phase!=='meeting')errs.push('欠席者がいると会議が始まらない');else if(t.council.came!==3)errs.push('出席の数え方が違う '+t.council.came);
 return {ok:!errs.length&&!w.bad.size,text:`${stage} 会議と就寝を手で進める（場所を途中で撤去、欠席者あり）`,errs:[...errs,...w.text()]}
}
const JOBS={long:(s,g,d,l)=>long(g,+s,+(d||30),+(l||10)),resume:(s,g)=>resume(g,+s),pace:(s,g)=>pace(g,+s),chaos:(s,g,n)=>chaos(g,+s,+(n||420)),council:(s,g)=>council(g,+s)};
const [,,job,...a]=process.argv;
if(job){const r=JOBS[job](a[0],a[1]||'port',a[2],a[3]);console.log((r.ok?'合格 ':'不合格 ')+job+' '+r.text+(r.errs.length?'\n    '+r.errs.slice(0,8).join('\n    '):''));process.exit(r.ok?0:1)}
else{
 // 長いものから順に、空いた枠へ割り当てる。
 const {spawn}=require('child_process'),os=require('os'),list=[],STAGES=['camp','village','town','port','life'];
 for(const s of STAGES)for(const seed of [1,2,3,4,5])list.push(['long',seed,s,30]);
 list.push(['long',1,'limit',7]);for(const s of ['camp','port'])for(const len of [5,8,15])list.push(['long',11,s,7,len]);
 for(const s of STAGES){list.push(['resume',2,s],['council',3,s]);for(const seed of [1,2,3,4])list.push(['chaos',seed,s])}
 list.push(['pace',4,'port'],['pace',5,'camp'],['chaos',5,'limit',300]);
 const cost=e=>e[0]==='long'?e[3]*Scenes.people(Scenes.of[e[2]]):e[0]==='chaos'?500:300;list.sort((a,b)=>cost(b)-cost(a));
 let bad=0,n=0,open=0;const t0=Date.now(),w=Math.min(8,Math.max(2,os.cpus().length-4),list.length);
 const work=()=>{
  const e=list.shift();if(!e){if(--open===0){console.log(`\n${n-bad}/${n} 合格　${((Date.now()-t0)/1000).toFixed(0)}秒`);process.exit(bad?1:0)}return}
  const c=spawn(process.execPath,[__filename,...e.map(String)]);let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);
  c.on('close',k=>{n++;if(k)bad++;console.log(o.trim());work()})
 };
 for(let k=0;k<w;k++){open++;work()}
}
