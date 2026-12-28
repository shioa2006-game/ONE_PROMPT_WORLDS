/* 一日の長さの比較と、街づくりの比較実験（画面なし。性能は測らない）。
     node tools/study.cjs             全部（条件ごとに別々の Node で並行し、約1分）。結果は表で出る
     node tools/study.cjs len port 10 2      港町・10分・種2 の一回分だけ
     node tools/study.cjs A 1                実験A・種1 の一回分だけ
   実験は、同じ街・同じ種を3日目の朝まで進めて控え、そこから「変える所だけを変えた街」を並べて進める。
   置いた直後は「新しい物」に人が集まるので、2日おいてから7日間を数える。結果を良く見せるための特別な処理は無い。 */
const L=require('./simload.cjs'),{Town,Clock,Folk,Specs,Board,Census,Scenes,Places,Roster}=L;
const sum=a=>a.reduce((n,x)=>n+x,0),mean=a=>a.length?sum(a)/a.length:0,pick=(a,q)=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*q))]:0};

// ---- 用事を一件ずつ記録する。始まりは p.plan が入れ替わって use になったとき。
class Diary{
 constructor(t){this.t=t;this.l=[];this.cur=new Map()}
 add(){
  const t=this.t;
  for(const p of t.people){
   const c=this.cur.get(p.id);
   if(c&&(p.plan!==c.q||p.mode!=='use')){c.end=t.t;this.cur.delete(p.id);if(c.end>c.at||c.k==='buy')this.l.push(c)}
   if(p.mode==='use'&&p.plan&&!this.cur.has(p.id))this.cur.set(p.id,{q:p.plan,id:p.id,kind:p.kind,k:p.plan.k,key:p.plan.key,o:p.plan.o,by:p.plan.by||0,use:p.plan.use,a:p.a,at:t.t,why:p.plan.why||[]})
  }
  for(const id of this.cur.keys())if(!t.ids.has(id))this.cur.delete(id)
 }
}
const until=(t,at,...w)=>{while(t.t<at){t.step();for(const e of w)e.add()}};

// ---- 一日の長さ。3日目から7日間。
function len(town,minutes,seed){
 const t=Scenes.town(town,64,{seed,len:minutes,hour:5});until(t,Clock.at(3,5));
 const c=new Census.Ledger(t),d=new Diary(t),skip=t.past.length,DAYS=7,real=x=>x/t.stride/Clock.RATE;let late=0,commute=[],leg=new Map();
 while(t.t<Clock.at(3+DAYS,5)){t.step();c.add();d.add();for(const p of t.people)if(p.kind==='home'){const go=p.mode==='walk'&&p.plan?.k==='work'&&p.plan.use==='in'&&p.pos==='out';if(go&&!leg.has(p.id))leg.set(p.id,t.t);else if(!go&&leg.has(p.id)){commute.push((t.t-leg.get(p.id))/Clock.MIN);leg.delete(p.id)}}}
 const past=t.past.slice(skip),n=t.people.filter(p=>p.kind==='home').length,W=[...c.who.values()],frac=k=>100*sum(W.map(w=>w[k]))/sum(W.map(w=>w.awake)),per=k=>sum(past.map(p=>p[k]))/past.length;
 const home=d.l.filter(e=>e.kind==='home'),rest=home.filter(e=>['rest','view','talk','fish','tea','drink','visit','wait'].includes(e.k)),trips=c.trips,H=h=>c.hours[h],out=h=>{const e=H(h);return 100*e.out/(e.home-e.sleep||1)};
 const kinds=mean([...new Set(home.map(e=>e.id))].map(id=>{const l=home.filter(e=>e.id===id);let s=0;for(let k=3;k<3+DAYS;k++)s+=new Set(l.filter(e=>Clock.day(e.at)===k).map(e=>e.k)).size;return s/DAYS}));
 const calls=past.map(p=>p.council).filter(Boolean).map(s=>{const [h,m]=s.split(' ')[0].split(':');return +h+m/60}),full=past.filter(p=>{const [a,b]=(p.council||'0/1').split(' ').pop().split('/');return a===b}).length;
 return {
  move:frac('move'),work:frac('work'),eat:frac('eat'),free:frac('free'),idle:frac('idle'),
  worst:Math.max(...W.map(w=>100*w.move/w.awake)),heavy:100*W.filter(w=>w.move/w.awake>.45).length/W.length,
  trip:pick(trips.map(e=>e[1]),.5),trip9:pick(trips.map(e=>e[1]),.9),tripMax:Math.max(...trips.map(e=>e[1])),tripReal:pick(trips.map(e=>e[1]*Clock.MIN),.5)/t.stride/Clock.RATE,tiles:pick(trips.map(e=>e[2]),.5),commute:mean(commute),
  noMeal:per('noMeal'),noWork:per('noWork'),noHome:per('noHome'),full:per('full'),
  rests:rest.length/n/DAYS,restReal:real(pick(rest.map(e=>e.end-e.at),.5)),acts:home.filter(e=>!['idle','sleep','prepare'].includes(e.k)).length/n/DAYS,kinds,
  out8:out(8),out12:out(12),out15:out(15),out18:out(18),out20:out(20),council:mean(calls),councilMax:Math.max(...calls),fullDays:full/past.length*100,
  play:(mean(calls)-5)/24*minutes,night:(29-mean(calls))/24*minutes
 }
}

// ---- 実験の共通部分。
const START=3,SETTLE=2,DAYS=7;
function fork(base,change){const t=Town.load(JSON.parse(JSON.stringify(base)));const id=change?.(t)||0;until(t,Clock.at(START+SETTLE,5));const d=new Diary(t),c=new Census.Ledger(t),n=t.past.length;until(t,Clock.at(START+SETTLE+DAYS,5),d,c);return {t,d:d.l,c,past:t.past.slice(n),id}}
const put=(t,what,i,j,f=0,s=0)=>{const no=t.do({k:'put',what,i,j,f,s});if(no)throw new Error(what+' '+i+','+j+' '+no);return t.board.list().at(-1).id};
const pave=(t,f,i,j,p,q)=>{const c=[];for(let y=j;y<=q;y++)for(let x=i;x<=p;x++)c.push([x,y,f]);const no=t.do({k:'pave',cells:c});if(no)throw new Error(no)};
const grown=(town,seed)=>{const t=Scenes.town(town,64,{seed,hour:5});until(t,Clock.at(START,5));return t};
const liked=(t,id,l)=>t.ids.get(id)?.likes.some(k=>l.includes(k));

// A. 川辺のベンチ。住宅街の小道が川に突き当たる、何もない岸。
function A(seed){
 const base=grown('life',seed),s=base.save(),I=16,J=13,near=(e,r=2)=>Math.abs(Board.I(e.a)-I)<=r&&Math.abs(Board.J(e.a)-J)<=r,row=(name,change)=>{
  const r=fork(s,change),l=r.d.filter(e=>near(e)&&!['stroll','idle','patrol','work'].includes(e.k)),b=r.id?r.d.filter(e=>e.o===r.id):[],home=b.filter(e=>e.kind==='home'),by={};for(const e of home)by[e.id]=(by[e.id]||0)+1;const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  return {name,area:l.length/DAYS,bench:b.length/DAYS,people:Object.keys(by).length,stay:mean(b.map(e=>(e.end-e.at)/Clock.MIN)),water:100*home.filter(e=>liked(r.t,e.id,['water','nature','fish'])).length/(home.length||1),flower:100*home.filter(e=>liked(r.t,e.id,['flower'])).length/(home.length||1),dark:b.filter(e=>Clock.hour(e.at)>=18.5||Clock.hour(e.at)<5.5).length/DAYS,meals:b.filter(e=>e.k==='eat').length/DAYS,top:top?r.t.ids.get(+top[0]).name+' '+top[1]+'回':'—'}};
 const bench=t=>put(t,'bench',I,J,2,0);
 return [row('何もない'),row('ベンチを置く',bench),row('＋花壇2つと街灯',t=>{const id=bench(t);put(t,'flower',I,J-2,0,0);put(t,'flower',I,J+3,0,1);put(t,'lamp',I,J-3);return id}),row('同じベンチを役場の裏手に置く',t=>put(t,'bench',35,27,2,0))]
}
// B. 食堂の混み具合。テラスの卓といすを片付けた街を「席が少ない」とする。
function B(seed){
 const base=grown('life',seed),b=base.board,diner=b.list().find(o=>o.k==='diner').id,P=Places.of(b),out=P.eat.filter(s=>s.by===diner).map(s=>s.o);
 for(const o of b.list())if(o.k==='table'&&o.i>=16&&o.i<=21&&o.j>=25&&o.j<=30)out.push(o.id);const set=[...new Set(out)].map(id=>b.objects.get(id));for(const o of set)base.do({k:'take',id:o.id});const s=base.save();
 const row=(name,change)=>{
  const r=fork(s,change),eat=r.d.filter(e=>e.k==='eat'),home=eat.filter(e=>e.kind==='home'),mine=eat.filter(e=>(e.by||e.o)===diner),walk=r.c.trips.map(e=>e[2]),noon=home.filter(e=>{const h=Clock.hour(e.at);return h>=11&&h<14}),t=r.t,place=e=>e.o&&t.board.objects.get(e.o)?.k;
  return {name,diner:mine.length/DAYS,seats:mine.filter(e=>e.use==='sit').length/DAYS,peak:Math.max(...Array.from({length:DAYS*24*6},(_,n)=>{const x=Clock.at(START+SETTLE,5)+n*Clock.MIN*10;return mine.filter(e=>e.at<=x&&e.end>x).length})),
   other:r.id?eat.filter(e=>(e.by||e.o)===r.id).length/DAYS:0,full:mean(r.past.map(p=>p.full)),home:100*home.filter(e=>e.o&&e.o===t.ids.get(e.id)?.home).length/home.length,noonOut:100*noon.filter(e=>e.use!=='in').length/(noon.length||1),bench:home.filter(e=>place(e)==='bench'&&!e.by).length/DAYS,walk:mean(walk),noMeal:mean(r.past.map(p=>p.noMeal)),lateLunch:mean(noon.map(e=>Clock.hour(e.at)))}};
 return [row('屋外席なし'),row('屋外席を6つ足す',t=>{for(const o of set)put(t,o.k,o.i,o.j,o.f,o.s);return 0}),row('住宅街に食堂をもう一軒',t=>put(t,'diner',41,17,1,1))]
}
// C. 橋。農夫の家を片付けて納屋を川上の西岸へ移し、農夫たちが街の側の家から通う街を作る。そこへ川上の橋を足すかどうかで比べる。
function C(seed){
 const base=Scenes.town('life',64,{seed,hour:5});for(const o of base.board.list())if(o.k==='farmhouse'||o.k==='barn')base.do({k:'take',id:o.id});for(const o of base.board.list())if(o.i>=5&&o.i<=11&&o.j>=0&&o.j<=7&&['tree','pine','fruit','rock'].includes(o.k))base.do({k:'take',id:o.id});put(base,'barn',7,2,0,0);until(base,Clock.at(START,5));const s=base.save(),west=o=>o&&o.ci<13,b=base.board;
 const cross=base.people.filter(p=>p.kind==='home'&&p.home&&p.work&&west(b.objects.get(p.home))!==west(b.objects.get(p.work))).map(p=>p.id);
 const row=(name,change)=>{
  const t=Town.load(JSON.parse(JSON.stringify(s)));change?.(t);until(t,Clock.at(START+SETTLE,5));const go=[],leg=new Map(),bridge={old:0,new:0},was=new Map(),shops={},P=t.past.length,d=new Diary(t),c=new Census.Ledger(t);
  while(t.t<Clock.at(START+SETTLE+DAYS,5)){t.step();d.add();c.add();
   for(const p of t.people){
    const i=Board.I(p.a),j=Board.J(p.a),on=t.board.floorAt(i,j)>=6?(j<20?'new':'old'):'';if(on&&was.get(p.id)!==on)bridge[on]++;was.set(p.id,on);
    if(!cross.includes(p.id))continue;const w=p.mode==='walk'&&p.plan&&(p.plan.k==='work'&&p.plan.o===p.work||p.plan.o===p.home&&p.plan.use==='in');
    if(w&&!leg.has(p.id))leg.set(p.id,[t.t,p.tiles]);else if(!w&&leg.has(p.id)){const [a,n]=leg.get(p.id);leg.delete(p.id);if(p.tiles-n>4)go.push([(t.t-a)/Clock.MIN,p.tiles-n])}
   }}
  const farm=d.l.filter(e=>e.kind==='home'&&west(t.board.objects.get(t.ids.get(e.id)?.home))),town=d.l.filter(e=>e.kind==='home'&&!west(t.board.objects.get(t.ids.get(e.id)?.home))),free=['rest','view','talk','fish','stroll'],westSide=e=>Board.I(e.a)<13;
  const all=c.trips;return {name,commute:mean(go.map(e=>e[0])),tiles:mean(go.map(e=>e[1])),n:cross.length,old:bridge.old/DAYS,new:bridge.new/DAYS,visit:town.filter(e=>free.includes(e.k)&&westSide(e)).length/DAYS,east:farm.filter(e=>free.includes(e.k)&&!westSide(e)).length/DAYS,shop:farm.filter(e=>e.k==='shop').length/DAYS,walk:mean(all.map(e=>e[2]))}};
 return [row('今のまま（橋は街道の一本）'),row('川上に橋と小道を足す',t=>{const j=13,w=L.Terrain.bank(j);pave(t,6,w,j,w+2,j);pave(t,1,9,j,w-1,j);pave(t,1,w+3,j,16,j)})]
}
// D. 好みだけを入れ替える。同じ街・同じ種・同じ家と仕事で、ある一人の好みだけを変える。
function D(seed){
 const base=grown('life',seed),s=base.save(),name='ソフィ',out=[];
 const KIND=t=>e=>{const m=Places.mood(Places.of(t.board),e.a),n=Math.max(m.water,m.flower,m.bustle);return m.water>.45?'水辺':m.flower>.45?'花のそば':m.bustle>.45?'にぎやかな所':'そのほか'};
 for(const l of [['water'],['flower'],['lively','talk'],['book','quiet'],['food']]){
  const r=fork(s,t=>{const p=t.people.find(p=>p.name===name);p.likes=l;p.fond={}}),p=r.t.people.find(p=>p.name===name),f=KIND(r.t),e=r.d.filter(e=>e.id===p.id&&['rest','view','talk','wait','tea','visit','drink','shop'].includes(e.k)),o={},w={};
  for(const x of e){if(['rest','view','talk','wait'].includes(x.k))o[f(x)]=(o[f(x)]||0)+1;w[x.k]=(w[x.k]||0)+1}
  out.push({name:l.map(k=>Roster.LIKES[k].name).join('・'),water:(o['水辺']||0)/DAYS,flower:(o['花のそば']||0)/DAYS,busy:(o['にぎやかな所']||0)/DAYS,rest:(o['そのほか']||0)/DAYS,talk:(w.talk||0)/DAYS+(w.wait||0)/DAYS,tea:((w.tea||0)+(w.visit||0))/DAYS,places:new Set(e.map(x=>x.key)).size})
 }
 // 街全体でも、好みのある人とない人を比べる。
 const r=fork(s),f=KIND(r.t),home=r.d.filter(e=>e.kind==='home'&&e.k==='rest');
 for(const [k,at] of [['water','水辺'],['flower','花のそば']]){const share=y=>{const l=home.filter(e=>!!liked(r.t,e.id,[k])===y);return 100*l.filter(e=>f(e)===at).length/(l.length||1)};out.push({name:'街全体：'+Roster.LIKES[k].name+'が好きな人／ほかの人',like:share(true),others:share(false)})}
 return out
}
// E. お気に入り。Aと同じ所にベンチを置き、10〜16日目の7日間に、同じ場所へ何日通ったかを数える。
function E(seed){
 const t=grown('life',seed),id=put(t,'bench',16,13,2);until(t,Clock.at(10,5));const d=new Diary(t);until(t,Clock.at(10+DAYS,5),d);
 const l=d.l.filter(e=>e.kind==='home'&&LOVE.has(e.k)&&e.key),D=new Map(),R=new Map(),best=new Map(),kinds=new Map();
 for(const e of l){const k=e.id+'|'+e.key,y=k+'|'+Clock.day(e.at);(D.get(k)||D.set(k,new Set()).get(k)).add(Clock.day(e.at));R.set(y,(R.get(y)||0)+1)}
 for(const [k,s] of D){const p=k.split('|')[0];best.set(p,Math.max(best.get(p)||0,s.size));kinds.set(p,(kinds.get(p)||0)+1)}
 const v=[...best.values()],r=[...R.values()],n=[...D].filter(([k])=>k.endsWith('|'+id+'b')).sort((x,y)=>y[1].size-x[1].size)[0];
 return [{name:'見本町の住民50人',six:v.filter(n=>n>=6).length,days:mean(v),kinds:mean([...kinds.values()]),twice:100*r.filter(n=>n>1).length/r.length,three:100*r.filter(n=>n>2).length/r.length,top:n?`${t.ids.get(+n[0].split('|')[0]).name} ${n[1].size}日`:'—'}]
}
const LOVE=new Set(['rest','view','talk','wait','fish','tea','drink','visit']),EXP={A,B,C,D,E};
const HEAD={
 len:{move:'起床中の移動%',work:'仕事%',eat:'食事%',free:'自由時間%',idle:'ひと息・待機%',worst:'最も歩く人の移動%',heavy:'移動45%超の人%',trip:'一回の移動 中央（ゲーム内の分）',trip9:'同 9割',tripMax:'同 最長',tripReal:'一回の移動 中央（実時間の秒）',tiles:'一回の移動 中央（マス）',commute:'出勤（ゲーム内の分）',noMeal:'食べそこね/日',noWork:'欠勤/日',noHome:'帰宅できず/日',full:'満席で変更/日',rests:'くつろぎ/人日',restReal:'くつろぎ一回（実時間の秒）',acts:'用事/人日',kinds:'行動の種類/人日',out8:'屋外率 8時台',out12:'同 12時台',out15:'同 15時台',out18:'同 18時台',out20:'同 20時台',council:'会議の開始（時）',councilMax:'同 最も遅い日',fullDays:'全員出席の日%',play:'5時〜会議（実時間の分）',night:'会議〜翌5時（同）'},
 A:{area:'一帯の利用/日',bench:'ベンチの利用/日',people:'使った住民',stay:'滞在（分）',water:'水辺・自然・釣り好き%',flower:'花好き%',dark:'夜の利用/日',meals:'食事/日',top:'一番の常連'},
 B:{diner:'食堂での食事/日',seats:'うち屋外席',peak:'同時の最大',other:'二軒目での食事/日',full:'満席で変更/日',home:'自宅で食べる%',noonOut:'昼を外で%',bench:'ベンチで食事/日',walk:'一回の移動（マス）',noMeal:'食べそこね/日',lateLunch:'昼食の時刻'},
 C:{n:'川を越えて通う人',commute:'片道（分）',tiles:'片道（マス）',old:'街道の橋の通行/日',new:'新しい橋の通行/日',visit:'街の人が西岸でくつろぐ/日',east:'農地の人が東岸でくつろぐ/日',shop:'農地の人の買い物/日',walk:'街全体の一回の移動（マス）'},
 D:{water:'水辺/日',flower:'花のそば/日',busy:'にぎやかな所/日',rest:'そのほか/日',talk:'人と話す/日',tea:'紅茶店・教会など/日',places:'使った場所の数',like:'好きな人の割合%',others:'ほかの人の割合%'},
 E:{six:'7日のうち6日以上通う場所がある人',days:'一番のお気に入りへ通った日数',kinds:'くつろぎに使った場所の数/人',twice:'同じ日に2回以上%',three:'同じ日に3回以上%',top:'置いたベンチの一番の常連'}
};
const [,,job,...a]=process.argv;
if(job){const r=job==='len'?len(a[0],+a[1],+a[2]):EXP[job](+a[0]);console.log(process.send?'':JSON.stringify(r,null,1));process.send?.(r,()=>process.exit(0))}
else{
 const {fork:spawn}=require('child_process'),os=require('os'),jobs=[],TOWNS=['camp','port','life'],SEEDS=[1,2,3];
 for(const t of TOWNS)for(const l of Clock.LENGTHS)for(const s of SEEDS)jobs.push(['len',t,l,s]);for(const x of 'ABCDE')for(const s of [1,2,3,4])jobs.push([x,s]);
 jobs.sort((p,q)=>(q[0]!=='len')-(p[0]!=='len')||(p[1]==='camp')-(q[1]==='camp'));const got=[],t0=Date.now(),w=Math.min(8,Math.max(2,os.cpus().length-4));let open=0;
 const f=x=>typeof x!=='number'?String(x??'—'):Math.abs(x)>=100?x.toFixed(0):Math.abs(x)>=10?x.toFixed(1):x.toFixed(2),avg=l=>typeof l[0]==='number'?mean(l):l.join('、');
 const table=(cols,rows)=>{console.log('| | '+cols.join(' | ')+' |\n|---|'+cols.map(()=>'---:|').join(''));for(const r of rows)console.log('| '+r.join(' | ')+' |')};
 const done=()=>{
  for(const t of TOWNS){console.log(`\n### 一日の長さ：${Scenes.of[t].name}（種${SEEDS.join('・')}の平均、3〜9日目）`);table(Clock.LENGTHS.map(l=>l+'分'),Object.entries(HEAD.len).map(([k,n])=>[n,...Clock.LENGTHS.map(l=>f(avg(got.filter(g=>g.j[0]==='len'&&g.j[1]===t&&g.j[2]===l).map(g=>g.r[k]))))]))}
  for(const x of 'ABCDE'){const l=got.filter(g=>g.j[0]===x).sort((p,q)=>p.j[1]-q.j[1]).map(g=>g.r);if(!l.length)continue;console.log(`\n### 実験${x}（種${got.filter(g=>g.j[0]===x).map(g=>g.j[1]).sort().join('・')}の平均。括弧は種ごとの最小〜最大）`);
   const names=l[0].map(e=>e.name);table(names,Object.entries(HEAD[x]).map(([k,n])=>[n,...names.map((_,c)=>{const v=l.map(r=>r[c][k]);return v[0]===undefined?'—':typeof v[0]==='number'?`${f(mean(v))}（${f(Math.min(...v))}〜${f(Math.max(...v))}）`:v.join('、')})]))}
  console.log(`\n${got.length} 回分　${((Date.now()-t0)/1000).toFixed(0)}秒`)
 };
 const work=()=>{const j=jobs.shift();if(!j){if(--open===0)done();return}const c=spawn(__filename,j.map(String),{stdio:['ignore','ignore','inherit','ipc']});let ok=false;c.on('message',r=>{ok=true;got.push({j,r})});c.on('exit',()=>{if(!ok)console.error('失敗 '+j.join(' '));work()})};
 for(let k=0;k<w;k++){open++;work()}
}
