/* 街の計算の検査（画面なし）。
     node tools/check_sim.cjs                 全部（約1〜2分）
     node tools/check_sim.cjs long 7 port     種7・港町で30日
   調べること：30日の長期運転、保存と復元、同じ操作の再現、1倍と2倍、無作為な建築と撤去、会議を手で進める場合、
             会議と領主の時間の長さ（still）、二人掛けの席（seats）。 */
const L=require('./simload.cjs');
const {Town,Towns,Clock,Folk,Places,Specs,Board,Council,Roster,Census,Scenes,Moments}=L;
const make=(stage,seed,o={})=>Scenes.town(stage,64,{seed,hour:5,...o});

// ---- 一歩ごとの決まりごと。破れたら文で返す。
function watch(t){
 const bad=new Map(),say=(k,x)=>{const e=bad.get(k);if(e)e.n++;else bad.set(k,{n:1,x})};
 const walkFrom=new Map(),actFrom=new Map(),prev=new Map();let last=t.board.version,film=t.film;
 const each=()=>{
  const b=t.board,sit=new Map(),edited=b.version!==last;last=b.version;
  // 会議の始まりと終わりに、時計を止めて一気に歩かせた足取り。飛んだり、物を抜けたりしていないか。
  if(t.film!==film){film=t.film;for(const e of film.of.values()){let o=null;for(const s of e.list){if(o&&o.pos==='out'&&s.pos==='out'&&!edited&&Math.abs(Board.I(o.a)-Board.I(s.a))+Math.abs(Board.J(o.a)-Board.J(s.a))>1)say('足取りが飛んだ',e.p.name);o=s}}if(film.n>=Town.SETTLE)say('止まった街が落ち着かない',Clock.text(t.t));prev.clear();walkFrom.clear()}
  if(t.still)for(const p of t.people)if(p.mode!=='use')say('止まっている間に動きかけの人がいる',p.name+' '+p.mode);
  for(const p of t.people){
   const at=p.name+p.id+' '+Clock.text(t.t);
   if(p.pos==='out'){
    if(!b.openAt(p.a))say('水や物の上に立っている',at+' '+Board.I(p.a)+','+Board.J(p.a));
    if(p.b>=0){const d=Math.abs(p.a-p.b);if(d!==1&&d!==64)say('隣でないマスへ歩いた',at);if(!b.openAt(p.b))say('通れないマスへ歩いた',at)}
    // 前の一歩の位置から、続いた道のりで来ているか。建物を抜けたり、水を飛び越えたりしていないか。
    const o=prev.get(p.id);if(o&&o.pos==='out'&&!edited&&!o.edited){const di=Math.abs(Board.I(o.a)-Board.I(p.a)),dj=Math.abs(Board.J(o.a)-Board.J(p.a));if(di+dj>1)say('離れたマスへ移った',at)}
   }else{
    if(!b.objects.has(p.on))say('無い建物や椅子の中にいる',at);
    if(p.pos==='sit'){
     const k=Places.seatKey(p.on,p.seat);if(sit.has(k))say('同じ席に二人いる',at);sit.set(k,p);
     if(!(p.seat<(Specs.of[b.objects.get(p.on)?.k]?.seat||0)))say('無い席に座っている',at+' '+k);if(p.mode==='use'&&p.plan.k!=='idle'&&p.book!==k)say('予約していない席に座っている',at+' '+p.book+' '+k)
    }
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
  for(const p of t.people)if(p.chat){const e=t.ids.get(p.chat.v);if(p.pos!=='sit'||!e||e.chat?.v!==p.id||e.on!==p.on)say('片方だけが覚えている会話',p.name)}
  const beds=new Map(),rooms=new Map();
  for(const p of t.people){if(p.home)beds.set(p.home,(beds.get(p.home)||0)+1);if(p.room)rooms.set(p.room,(rooms.get(p.room)||0)+1);
   if(p.log.length>14||p.today.length>10||Object.keys(p.fond).length>10||Object.keys(p.avoid).length>9)say('記録が増えすぎている',p.name)}
  for(const [o,n] of beds){const r=Specs.of[b.objects.get(o)?.k]?.role;if(r&&n>(r.beds||r.live||0))say('家の定員より多く住んでいる',o)}
  for(const [o,n] of rooms){const r=Specs.of[b.objects.get(o)?.k]?.role;if(r&&n>r.rooms)say('客室より多く泊まっている',o)}
  if(t.people.filter(p=>p.kind==='guest').length>t.guests)say('旅人が上限より多い',t.people.length);
  if(t.past.length>30||Object.keys(t.uses).length>b.objects.size+40)say('履歴が増えすぎている',Object.keys(t.uses).length);
  for(const [o,u] of Object.entries(t.uses)){if(Object.keys(u.who).length>12)say('使った人の記録が増えすぎている',o);if(u.pair&&Object.keys(u.pair).length>8)say('並んだ二人の記録が増えすぎている',o)}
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
  // 後半は、まだ試していない状態の人が出るまで進めてから保存する。
  if(k>=14&&!seen.has('待機中')&&t.people.length>20)for(let q=0;q<4000&&!t.people.some(p=>p.mode==='use'&&['idle','wait'].includes(p.plan.k)&&p.pos!=='sit');q++)t.run(1);
  if(t.people.some(p=>p.mode==='use'&&['idle','wait'].includes(p.plan.k)&&p.pos!=='sit'))seen.add('待機中');if(t.people.some(p=>p.chat))seen.add('並んで会話');
  const u=Town.load(JSON.parse(JSON.stringify(t.save())));if(u.mark()!==t.mark())errs.push('復元した直後に違う '+Clock.text(t.t));
  const v=Town.load(t.save());u.run(900);v.run(300);const w=Town.load(v.save());w.run(600);
  if(u.mark()!==w.mark())errs.push('途中で保存した街が食い違う '+Clock.text(t.t));
  if(k%6===0){const x=Town.load(t.save());const y=Town.load(t.save());x.until(t.t+Clock.DAY*3);while(y.t<x.t)y.run(1);if(x.mark()!==y.mark())errs.push('3日後に食い違う')}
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
  const kinds=['bench','bench1','chair','table','flower','lamp','cottage','house','diner','stall','store','tree','fence','inn','tavern','garden','fountain','cabin'];const done={},at=()=>t.board.i0+4+R(t.board.i1-t.board.i0-8);let stuck=0,worst=0;const since=new Map();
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
  const at=t.t,m0=t.mark();w.run(1500);if(t.t!==at||t.mark()!==m0)errs.push('会議中に街が進んだ');if(t.do({k:'sleep'})==='')errs.push('会議を飛ばして眠れてしまう');
  if(d===2){const o=t.board.objects.get(t.council.place);if(o)t.do({k:'take',id:o.id});w.run(200)}
  if(t.do({k:'adjourn'}))errs.push('会議を終えられない');const m1=t.mark();w.run(3000);if(t.t!==at||t.mark()!==m1)errs.push('領主の時間に街が進んだ');
  const m=t.people.filter(p=>p.hero>0&&p.plan?.k!=='sleep');if(m.length)errs.push('会議のあと眠らない仲間 '+m.map(p=>p.name+(p.plan?.k||p.mode)).join());
  if(t.do({k:'sleep'}))errs.push('眠れない');w.until(Clock.at(t.day+1,5.5));if(t.council.phase!=='day')errs.push('朝になっても会議が片付かない')
 }
 // 一人が来られない夜。川の向こうへ閉じ込めなくても、期限が来れば始まる。
 const p=t.people.find(p=>p.hero===3);w.until(Clock.at(t.day,20.3));for(let n=0;n<600&&t.council.phase!=='meeting';n++){Folk.stay(t,p,'idle',Clock.MIN*5);w.run(1)}
 for(let n=0;n<4000&&t.council.phase!=='meeting';n++){Folk.stay(t,p,'idle',Clock.MIN*5);w.run(1)}
 if(t.council.phase!=='meeting')errs.push('欠席者がいると会議が始まらない');else if(t.council.came!==3)errs.push('出席の数え方が違う '+t.council.came);
 return {ok:!errs.length&&!w.bad.size,text:`${stage} 会議と就寝を手で進める（場所を途中で撤去、欠席者あり）`,errs:[...errs,...w.text()]}
}
// ---- 会議と領主の時間の長さ。どれだけ待っても、いつ手を入れても、翌朝から数日後までの街が同じになるか。
// wait は一回の待ちの歩数（1倍で毎秒10歩）。0＝すぐ終える、300＝30秒、1200＝120秒、36000＝1時間。
function still(stage,seed,days=5){
 const errs=[],b0=make(stage,seed,{auto:{council:false,sleep:false}});while(b0.council.phase!=='meeting')b0.step();const base=JSON.stringify(b0.save());
 // 決まった建築。置く・動かす・敷く・取り消す・撤去・人数を、同じ順で行う。人がいま座っている物の撤去も含む。
 const edits=t=>{
  const l=t.board.list(),sat=t.people.find(p=>p.pos==='sit'),free=[];for(let j=2;j<40&&free.length<6;j++)for(let i=16;i<44&&free.length<6;i+=5)if(!t.board.refuse(t.board.shape('bench',i,j,1,0)))free.push([i,j]);
  const put=n=>()=>t.do({k:'put',what:'bench',i:free[n][0],j:free[n][1],f:1});
  return [put(0),put(1),()=>t.do({k:'pave',cells:[[free[2][0],free[2][1],1],[free[2][0]+1,free[2][1],1]]}),()=>t.do({k:'undo'}),()=>t.do({k:'move',id:t.last,i:free[3][0],j:free[3][1],f:3}),()=>sat&&t.do({k:'take',id:sat.on}),()=>t.do({k:'take',id:l.find(o=>o.k==='cottage'||o.k==='house'||o.k==='crew')?.id})]
 };
 const play=({meet=0,lord=0,build,slow=0,save})=>{
  let t=Town.load(JSON.parse(base));const m=[],w=watch(t);
  for(let d=1;d<=days;d++){
   while(t.council.phase!=='meeting')t.step();w.audit();
   t.run(meet);if(save&&d===1){const u=Town.load(JSON.parse(JSON.stringify(t.save())));if(u.mark()!==t.mark())errs.push('会議中の保存と復元が違う')}
   t.do({k:'adjourn'});t.run(lord);
   if(build&&d===1)for(const f of edits(t)){f();t.run(slow)}
   if(save){t=Town.load(JSON.parse(JSON.stringify(t.save())))}
   t.run(lord>>1);if(t.do({k:'sleep'}))errs.push('眠れない');
   while(!(t.council.phase==='day'&&t.hour>=6&&t.hour<12))t.step();m.push(t.mark()+'/'+t.past.map(p=>JSON.stringify(p)).join().length)
  }
  if(!save)errs.push(...w.text());return m.join(' ')
 };
 const same=(name,a,l)=>{const x=play(a);for(const [n,o] of l)if(play(o)!==x)errs.push(name+'：'+n+'で違う街になった');return x};
 const plain=same('何もしない',{},[['会議30秒',{meet:300}],['会議120秒',{meet:1200}],['領主の時間30秒',{lord:300}],['領主の時間120秒',{lord:1200}],['どちらも長く（1時間）',{meet:1200,lord:36000}],['保存と復元',{lord:300,save:true}]]);
 const built=same('同じ建築',{build:true},[['すぐ建てて120秒',{build:true,slow:0,lord:1200}],['30秒おきに建てる',{build:true,slow:300}],['120秒おきに建てる',{build:true,slow:1200,lord:300}],['建てて保存と復元',{build:true,save:true}]]);
 if(plain===built)errs.push('建築しても街が変わらない（検査が働いていない）');
 return {ok:!errs.length,text:`${stage} 種${seed} 待つ長さ・建てる間合い・保存を変えて${days}日後まで一致（12通り）`,errs:[...new Set(errs)]}
}
// ---- 二人掛けの席。二人を座らせて、起こりうる編集を一つずつ試す。
function seats(stage,seed){
 const errs=[],ok=(c,s)=>{if(!c)errs.push(s)};let n=0;
 const open=(t,f)=>{for(let j=3;j<40;j++)for(let i=15;i<44;i++){const o=t.board.shape('bench',i,j,f,0);if(t.board.refuse(o))continue;const a=t.board.approach(o);if(a.length>=4&&a.every(c=>Places.of(t.board).ok(...c)))return [i,j]}};
 // f の向きのベンチに、住民を席の数だけ向かわせる。本人の判断ではなく、席の仕組みだけを調べるための準備。
 const scene=(f,k='bench')=>{
  const t=make(stage,seed,{hour:10}),[i,j]=open(t,f);t.do({k:'put',what:k,i,j,f});const id=t.last;t.step();
  const l=t.people.filter(p=>p.kind==='home'&&p.hero<0&&p.pos==='out').slice(0,3);
  const go=(p,s)=>{Folk.drop(t,p,'gone');p.a=Board.key(...s.a[0]);p.b=-1;p.u=0;Folk.set(t,p,{k:'rest',key:s.key,o:id,use:'sit',a:p.a,dur:Clock.HOUR,why:[],...(s.seat?{seat:s.seat}:{})})};
  const S=()=>Places.of(t.board).seat.filter(s=>s.o===id);S().forEach((s,m)=>go(l[m],s));
  return {t,id,l,S,o:()=>t.board.objects.get(id),w:watch(t)}
 };
 const both=(e)=>e.l[0].pos==='sit'&&e.l[1].pos==='sit'&&e.l[0].on===e.id&&e.l[1].on===e.id;
 for(let f=0;f<4;f++){
  let e=scene(f);const {t}=e;ok(e.S().length===2,'席が二つない');e.w.run(12);ok(both(e),'二人が座れない 向き'+f);ok(e.l[0].seat!==e.l[1].seat,'同じ席にいる');
  // 席の位置は左右に1マス離れ、どちらもベンチのマスの中心にある
  const a=Places.seatAt(e.o(),0),b=Places.seatAt(e.o(),1);ok(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1&&t.board.cells(e.o()).some(c=>c.join()===a.join())&&t.board.cells(e.o()).some(c=>c.join()===b.join()),'席の位置が違う');
  // 三人目は予約も着席もできない。満席として数え、ほかを選ぶ
  const s=e.S();ok(s.every(x=>t.taken(x.key)===1),'予約が一席に一人でない');
  // 一人が先に立っても、もう一人は座ったまま
  e.l[0].until=t.t;const until=e.l[1].until;e.w.run(40);ok(e.l[1].pos==='sit'&&e.l[1].on===e.id&&e.l[1].until===until,'一人が立つと、もう一人も動いた');
  const free=e.S().find(x=>x.key!==e.l[1].book);ok(e.l[0].book!==e.l[1].book&&t.taken(free.key)<=1,'空いた席の予約が残った');
  // 撤去・移動・回転。二人とも立ち、予約が残らない
  for(const [name,op] of [['撤去',e=>({k:'take',id:e.id})],['移動',e=>{const [i,j]=open(e.t,f);return {k:'move',id:e.id,i,j,f}}],['回転',e=>{const o=e.o();for(const [x,y] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){const s=e.t.board.shape('bench',o.i+x,o.j+y,(f+1)&3,0);if(!e.t.board.refuse(s,e.id))return {k:'move',id:e.id,i:s.i,j:s.j,f:s.f}}return {k:'take',id:e.id}}]])for(const mid of [0,2,3,12]){
   // mid は編集するまでの歩数。0〜3 は歩き始めから腰を下ろす途中、12 は着席中。
   e=scene(f);e.w.run(mid);const no=e.t.do(op(e));ok(!no,name+'できない '+no);const keep=e.l.slice(0,2).map(p=>p.book);e.w.run(1);
   ok(e.l.slice(0,2).every(p=>!(p.pos==='sit'&&p.on===e.id&&p.mode==='use')),name+'しても座ったまま '+mid);e.w.run(200);n++;
   // 元の場所へ戻せば、また使える
   e.t.do({k:'undo'});e.w.run(60);ok(e.S().length===2,name+'を取り消しても席が戻らない');ok(e.S().every(x=>e.t.taken(x.key)<=1),'予約が残った');errs.push(...e.w.text())
  }
  // 足元だけをふさぐ。座ったまま、立つときは残った側へ
  e=scene(f);e.w.run(12);const c=e.t.board.front(e.o(),e.l[0].seat);e.t.do({k:'put',what:'pot',i:c[0],j:c[1]});e.w.run(5);ok(both(e),'足元をふさぐと立ち上がった 向き'+f);e.l[0].until=e.t.t;e.w.run(80);ok(e.t.board.openAt(e.l[0].a),'立ったあと、物の上にいる');errs.push(...e.w.text());
  // 着席の途中・会話中の保存と復元
  for(const mid of [1,2,3,4,12,60]){e=scene(f);e.w.run(mid);const u=Town.load(JSON.parse(JSON.stringify(e.t.save())));u.run(700);e.t.run(700);ok(u.mark()===e.t.mark(),'途中の保存と復元が違う '+mid);n++}
 }
 // 一人掛けは一席のまま
 {const e=scene(1,'bench1');ok(e.S().length===1&&!e.S()[0].mates,'一人掛けに席が二つある');const p=Places.seatAt(e.o(),0);ok(p[0]===e.o().ci&&p[1]===e.o().cj,'一人掛けの席が中央でない')}
 // 一席だけ空いているときは「満席」と数えない。二席とも埋まれば数える
 {const e=scene(1);e.w.run(12);const {t}=e,p=e.l[2],s=e.S(),c=k=>{const c=Folk.chooser(t,p,99);for(const x of s)c.try(x,'rest',500);return c};Folk.drop(t,p,'gone');p.a=Board.key(...s[0].a[0]);
  ok(!c().best&&c().full,'二人いるのに空いていることになっている');t.free(e.l[0]);ok(c().best&&!c().full,'隣が空いているのに満席と数えた');t.book(e.l[0],s.find(x=>x.key!==e.l[1].book).key)}
 return {ok:!errs.length,text:`${stage} 種${seed} 二人掛けの席：4方向の着席・離席・撤去・移動・回転・取り消し・足元の封鎖・途中の保存（${n}通り）`,errs:[...new Set(errs)]}
}
// ---- 場面の一覧。どの場面も、ふつうの計算の中で見つかるか。見つけた瞬間の街が、書いてあるとおりか。
function moments(){
 const errs=[],l=[];
 for(const e of Moments.LIST){const r=Moments.seek(e);if(!r){errs.push('見つからない '+e.name);continue}l.push(`${e.name} ${r.t.day}日目${Clock.text(r.t.t)}`);
  if(r.t.sample)errs.push('自然な場面でない '+e.name);const n=r.o?.k&&Specs.of[r.o.k].seat?r.t.people.filter(p=>p.on===r.o.id&&p.pos==='sit').length:-1,want={solo:1,duo:1,pair:2,talk:2,back:2}[e.k];if(want&&n!==want)errs.push(e.name+' の人数 '+n)}
 return {ok:!errs.length,text:'場面の一覧 '+l.length+'：'+l.join('、'),errs}
}
const JOBS={moments,still:(s,g,d)=>still(g,+s,+(d||5)),seats:(s,g)=>seats(g,+s),long:(s,g,d,l)=>long(g,+s,+(d||30),+(l||10)),resume:(s,g)=>resume(g,+s),pace:(s,g)=>pace(g,+s),chaos:(s,g,n)=>chaos(g,+s,+(n||420)),council:(s,g)=>council(g,+s)};
const [,,job,...a]=process.argv;
if(job){const r=JOBS[job](a[0],a[1]||'port',a[2],a[3]);console.log((r.ok?'合格 ':'不合格 ')+job+' '+r.text+(r.errs.length?'\n    '+r.errs.slice(0,8).join('\n    '):''));process.exit(r.ok?0:1)}
else{
 // 長いものから順に、空いた枠へ割り当てる。
 const {spawn}=require('child_process'),os=require('os'),list=[],STAGES=['camp','village','town','port','life'];
 for(const s of STAGES)for(const seed of [1,2,3,4,5])list.push(['long',seed,s,30]);
 list.push(['long',1,'limit',7]);for(const s of ['camp','port'])for(const len of [5,8,15])list.push(['long',11,s,7,len]);
 for(const s of STAGES){list.push(['resume',2,s],['council',3,s]);for(const seed of [1,2,3,4])list.push(['chaos',seed,s])}
 for(const [s,g] of [['life',1],['life',2],['camp',3],['port',4],['heavy',5]])list.push(['still',g,s,s==='heavy'?3:5]);list.push(['seats',1,'life'],['seats',2,'port'],['moments']);
 list.push(['pace',4,'port'],['pace',5,'camp'],['chaos',5,'limit',300]);
 const cost=e=>e[0]==='long'?e[3]*Scenes.people(Scenes.of[e[2]]):e[0]==='chaos'?500:e[0]==='still'?1900:300;list.sort((a,b)=>cost(b)-cost(a));
 let bad=0,n=0,open=0;const t0=Date.now(),w=Math.min(8,Math.max(2,os.cpus().length-4),list.length);
 const work=()=>{
  const e=list.shift();if(!e){if(--open===0){console.log(`\n${n-bad}/${n} 合格　${((Date.now()-t0)/1000).toFixed(0)}秒`);process.exit(bad?1:0)}return}
  const c=spawn(process.execPath,[__filename,...e.map(String)]);let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);
  c.on('close',k=>{n++;if(k)bad++;console.log(o.trim());work()})
 };
 for(let k=0;k<w;k++){open++;work()}
}
