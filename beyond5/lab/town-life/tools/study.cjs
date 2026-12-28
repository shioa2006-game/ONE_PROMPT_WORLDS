/* 一日の長さの比較と、街づくりの比較実験（画面なし。性能は測らない）。
     node tools/study.cjs             全部（条件ごとに別々の Node で並行し、約1分）。結果は表で出る
     node tools/study.cjs len port 10 2      港町・10分・種2 の一回分だけ
     node tools/study.cjs A 1                実験A・種1 の一回分だけ
     node tools/study.cjs only FG            実験FとGだけ（まとめの表つき）
   A 川辺のベンチ　B 食堂の屋外席　C 橋と小道　D 好み　E 常連　F 一人掛けと二人掛け　G 街じゅうのベンチ　H 食堂の料理人と大工の時間
   実験は、同じ街・同じ種を3日目の朝まで進めて控え、そこから「変える所だけを変えた街」を並べて進める。
   置いた直後は「新しい物」に人が集まるので、2日おいてから7日間を数える。結果を良く見せるための特別な処理は無い。 */
const L=require('./simload.cjs'),{Town,Clock,Folk,Specs,Board,Census,Scenes,Places,Roster}=L;
const sum=a=>a.reduce((n,x)=>n+x,0),mean=a=>a.length?sum(a)/a.length:0,pick=(a,q)=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*q))]:0};

// ---- 用事を一件ずつ記録する。始まりは p.plan が入れ替わって use になったとき。
class Diary{
 constructor(t){this.t=t;this.l=[];this.cur=new Map();this.f=new Map();this.f0=new Map();this.l.full=o=>this.f.get(o)||0}
 add(){
  const t=this.t;
  for(const p of t.people){
   const c=this.cur.get(p.id);
   if(c&&(p.plan!==c.q||p.mode!=='use')){c.end=t.t;this.cur.delete(p.id);if(c.end>c.at||c.k==='buy')this.l.push(c)}
   if(p.mode==='use'&&p.plan&&!this.cur.has(p.id))this.cur.set(p.id,{q:p.plan,id:p.id,kind:p.kind,k:p.plan.k,key:p.plan.key,o:p.plan.o,by:p.plan.by||0,use:p.plan.use,seat:p.plan.seat||0,a:p.a,at:t.t,why:p.plan.why||[]})
  }
  for(const id of this.cur.keys())if(!t.ids.has(id))this.cur.delete(id);
  // 満席で別の場所を選んだ回数。街の記録は日ごとに0へ戻るので、増えた分だけを足す。
  for(const o in t.uses){const n=t.uses[o].f,b=this.f0.get(o)||0;if(n>b)this.f.set(+o,(this.f.get(+o)||0)+n-b);this.f0.set(o,n)}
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
// 食事をした場所の分類。一件の食事を、必ずどれか一つに入れる。
const PLACES=['自宅','食堂の屋内','食堂の屋外席','ほかの店の中','ほかの店の席','焚き火のまわり','持ち帰りを座席で','持ち帰りを立って','そのほか'];
function mealAt(t,e,home){
 const o=t.board.objects.get(e.o),by=e.by&&t.board.objects.get(e.by),k=o?.k;
 if(e.use==='in')return e.o===home?'自宅':k==='diner'?'食堂の屋内':Specs.of[k]?.role?.eat?'ほかの店の中':'そのほか';
 if(e.use==='sit'){if(!by)return '持ち帰りを座席で';return by.k==='diner'?'食堂の屋外席':['hearth','fire'].includes(by.k)?'焚き火のまわり':'ほかの店の席'}
 return e.use==='stand'?'持ち帰りを立って':'そのほか'
}
// 「昼食」は、11時から14時までに始めた食事。人数は、同じ日に同じ人を二度数えない。
const isNoon=e=>{const h=Clock.hour(e.at);return h>=11&&h<14};
const heads=l=>new Set(l.map(e=>e.id+'/'+Clock.day(e.at))).size/DAYS;
// B. 食堂の混み具合。テラスの卓といすを片付けた街を「屋外席なし」とする。
function B(seed){
 const base=grown('life',seed),b=base.board,diner=b.list().find(o=>o.k==='diner').id,P=Places.of(b),out=P.eat.filter(s=>s.by===diner).map(s=>s.o);
 for(const o of b.list())if(o.k==='table'&&o.i>=16&&o.i<=21&&o.j>=25&&o.j<=30)out.push(o.id);const set=[...new Set(out)].map(id=>b.objects.get(id));for(const o of set)base.do({k:'take',id:o.id});const s=base.save();
 const row=(name,change)=>{
  const r=fork(s,change),t=r.t,eat=r.d.filter(e=>e.k==='eat').map(e=>({...e,w:mealAt(t,e,t.ids.get(e.id)?.home)})),home=eat.filter(e=>e.kind==='home'),guest=eat.filter(e=>e.kind==='guest'),noon=home.filter(isNoon),mine=eat.filter(e=>(e.by||e.o)===diner);
  const at=(l,w)=>l.filter(e=>w.includes(e.w)).length/DAYS,pct=(l,f)=>100*l.filter(f).length/(l.length||1),DIN=['食堂の屋内','食堂の屋外席'],SHOP=['ほかの店の中','ほかの店の席','焚き火のまわり'],BAG=['持ち帰りを座席で','持ち帰りを立って'];
  return {name,noon:noon.length/DAYS,noonIn:at(noon,['食堂の屋内']),noonOut:at(noon,['食堂の屋外席']),noonHome:at(noon,['自宅']),noonShop:at(noon,SHOP),noonBag:at(noon,BAG),
   outdoor:pct(noon,e=>e.use!=='in'),away:pct(noon,e=>e.w!=='自宅'),awayHeads:heads(noon.filter(e=>e.w!=='自宅')),
   all:home.length/DAYS,allIn:at(home,['食堂の屋内']),allOut:at(home,['食堂の屋外席']),allHome:at(home,['自宅']),allShop:at(home,SHOP),allBag:at(home,BAG),dinerHeads:heads(home.filter(e=>DIN.includes(e.w))),
   guests:guest.length/DAYS,guestIn:at(guest,['食堂の屋内']),guestOut:at(guest,['食堂の屋外席']),
   diner:mine.length/DAYS,other:r.id?eat.filter(e=>(e.by||e.o)===r.id).length/DAYS:0,peak:Math.max(...Array.from({length:DAYS*24*6},(_,n)=>{const x=Clock.at(START+SETTLE,5)+n*Clock.MIN*10;return mine.filter(e=>e.at<=x&&e.end>x).length})),
   buy:r.d.filter(e=>e.k==='buy'&&e.kind==='home').length/DAYS,full:r.d.full(diner)/DAYS,noMeal:mean(r.past.map(p=>p.noMeal)),rest:[...new Set(eat.map(e=>e.w))].filter(w=>!PLACES.includes(w)||w==='そのほか').length}};
 return [row('屋外席なし'),row('屋外席を6つ足す',t=>{for(const o of set)put(t,o.k,o.i,o.j,o.f,o.s);return 0}),row('住宅街に食堂をもう一軒',t=>put(t,'diner',41,17,1,1))]
}
// C. 橋。農夫の家を片付けて納屋を川上の西岸へ移し、街の側（東岸）の家から西岸の納屋へ、川を越えて通う街を作る。
//    そこへ「川上の橋と、その両側の小道」を足すかどうかで比べる。橋だけの効果ではなく、道も合わせた効果になる。
//    出勤＝自宅を出て、職場に着くまでの一回の移動。帰宅＝西岸を出て、自宅に着くまでの一回の移動。
//    仕事のあとは寄り道をしてから帰る人が多いので、帰宅は「職場から」ではなく「西岸から」で数える。東岸へ寄ってから帰った分は入らない。
function C(seed){
 const base=Scenes.town('life',64,{seed,hour:5});for(const o of base.board.list())if(o.k==='farmhouse'||o.k==='barn')base.do({k:'take',id:o.id});for(const o of base.board.list())if(o.i>=5&&o.i<=11&&o.j>=0&&o.j<=7&&['tree','pine','fruit','rock'].includes(o.k))base.do({k:'take',id:o.id});put(base,'barn',7,2,0,0);until(base,Clock.at(START,5));const s=base.save(),west=o=>o&&o.ci<13,b=base.board;
 const cross=base.people.filter(p=>p.kind==='home'&&p.home&&p.work&&west(b.objects.get(p.home))!==west(b.objects.get(p.work))).map(p=>p.id);
 const row=(name,change)=>{
  const t=Town.load(JSON.parse(JSON.stringify(s)));change?.(t);until(t,Clock.at(START+SETTLE,5));const go=[],back=[],any=[],leg=new Map(),last=new Map(),bridge={old:0,new:0},was=new Map(),d=new Diary(t),c=new Census.Ledger(t);
  while(t.t<Clock.at(START+SETTLE+DAYS,5)){t.step();d.add();c.add();
   for(const p of t.people){
    const i=Board.I(p.a),j=Board.J(p.a),on=t.board.floorAt(i,j)>=6?(j<20?'new':'old'):'';if(on&&was.get(p.id)!==on)bridge[on]++;was.set(p.id,on);
    if(!cross.includes(p.id))continue;
    const q=p.plan,to=p.mode==='walk'&&q?q.k==='work'&&q.o===p.work?'work':q.o===p.home&&q.use==='in'?'home':'':'';
    if(to&&!leg.has(p.id))leg.set(p.id,[t.t,p.tiles,to,to==='work'?last.get(p.id)==='home':i<13]);
    else if(!to&&leg.has(p.id)){const [a,n,w,from]=leg.get(p.id);leg.delete(p.id);const e=[(t.t-a)/Clock.MIN,p.tiles-n];if(e[1]>4)any.push(e);if(from)(w==='work'?go:back).push(e)}
    if(p.mode==='use'&&q)last.set(p.id,q.o===p.home&&q.use==='in'?'home':q.k==='work'?'work':'')
   }}
  const side=id=>west(t.board.objects.get(t.ids.get(id)?.home)),farm=d.l.filter(e=>e.kind==='home'&&side(e.id)),town=d.l.filter(e=>e.kind==='home'&&!side(e.id)),free=['rest','view','talk','fish','stroll'],westSide=e=>Board.I(e.a)<13;
  return {name,n:cross.length,go:mean(go.map(e=>e[0])),back:mean(back.map(e=>e[0])),goN:go.length/DAYS,backN:back.length/DAYS,any:mean(any.map(e=>e[0])),tiles:mean(go.concat(back).map(e=>e[1])),old:bridge.old/DAYS,new:bridge.new/DAYS,visit:town.filter(e=>free.includes(e.k)&&westSide(e)).length/DAYS,walk:mean(c.trips.map(e=>e[2]))}};
 return [row('今のまま（橋は街道の一本）'),row('川上に橋と、その両側の小道を足す',t=>{const j=13,w=L.Terrain.bank(j);pave(t,6,w,j,w+2,j);pave(t,1,9,j,w-1,j);pave(t,1,w+3,j,16,j)})]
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
 for(const e of l){const k=e.id+'|'+e.key.replace(/b\d$/,'b'),y=k+'|'+Clock.day(e.at);(D.get(k)||D.set(k,new Set()).get(k)).add(Clock.day(e.at));R.set(y,(R.get(y)||0)+1)}
 for(const [k,s] of D){const p=k.split('|')[0];best.set(p,Math.max(best.get(p)||0,s.size));kinds.set(p,(kinds.get(p)||0)+1)}
 const v=[...best.values()],r=[...R.values()],n=[...D].filter(([k])=>k.endsWith('|'+id+'b')).sort((x,y)=>y[1].size-x[1].size)[0];
 return [{name:'見本町の住民50人',six:v.filter(n=>n>=6).length,days:mean(v),kinds:mean([...kinds.values()]),twice:100*r.filter(n=>n>1).length/r.length,three:100*r.filter(n=>n>2).length/r.length,top:n?`${t.ids.get(+n[0].split('|')[0]).name} ${n[1].size}日`:'—'}]
}
// ---- 席の様子を、一歩ごとに数える。ids は調べるベンチ。
class Seats{
 constructor(t,ids,area){this.t=t;this.ids=new Set(ids);this.area=area;this.one=this.two=this.twin=this.near=this.talkMin=0;this.sits=[];this.pairs=[];this.chats=0;this.now=new Map();this.on=new Map();this.stands=0;this.seen=new Map();this.full=0;this.f0=new Map()}
 add(){
  const t=this.t,by=new Map(),M=t.stride/Clock.MIN;
  for(const p of t.people){
   const q=p.plan,sat=p.pos==='sit'&&p.mode==='use'&&this.ids.has(p.on)&&q.k!=='idle';
   if(sat){const l=by.get(p.on)||[];l.push(p);by.set(p.on,l)}
   // 着席一回。用事が変わっても、立つまでは一回と数える。
   const c=this.now.get(p.id);if(c&&(!sat||c.o!==p.on)){c.end=t.t;this.sits.push(c);this.now.delete(p.id)}
   if(sat&&!this.now.has(p.id))this.now.set(p.id,{id:p.id,kind:p.kind,o:p.on,at:t.t,k:q.k,with:0,likes:p.likes});
   if(this.area&&p.mode==='use'&&p.pos!=='in'&&!['idle','work','patrol','stroll','sleep','round','stranded'].includes(q.k)&&Math.abs(Board.I(p.a)-this.area[0])<=2&&Math.abs(Board.J(p.a)-this.area[1])<=3.5)this.near+=M;
   // 立ち話
   const m=p.mode==='use'&&q?.k==='talk'?q:null;if(m&&this.seen.get(p.id)!==m)this.stands++;this.seen.set(p.id,m)
  }
  let busy=0;const pair=new Set();
  for(const [o,l] of by){busy++;if(l.length>1){this.two+=M;for(const p of l)this.now.get(p.id).with+=M;const k=l.map(p=>p.id).sort((a,b)=>a-b).join('-');pair.add(o+'/'+k);if(!this.on.has(o+'/'+k)){const c={o,k,at:t.t,home:l.every(p=>p.kind==='home'),talk:0,likes:l.map(p=>p.likes)};this.on.set(o+'/'+k,c);this.pairs.push(c)}
    const talk=!!Folk.chatting?.(t,l[0]),c=this.on.get(o+'/'+k);if(talk){this.talkMin+=M;if(!c.now){this.chats++;c.talk++}}c.now=talk}
   else this.one+=M}
  if(busy>1)this.twin+=M;
  for(const k of this.on.keys())if(!pair.has(k))this.on.delete(k);
  for(const o of this.ids){const f=t.uses[o]?.f||0,b=this.f0.get(o)||0;if(f>b)this.full+=f-b;this.f0.set(o,f)}
 }
 // 並んだ住民どうしに、同じ好みがあるか。住民すべての組み合わせを基準にして比べる。
 alike(pr,D){
  const all=this.t.people.filter(p=>p.kind==='home'),L=new Map(all.map(p=>[p.id,p.likes])),same=(a,b)=>L.get(a)?.some(x=>L.get(b)?.includes(x)),pct=l=>l.length?100*l.filter(([a,b])=>same(a,b)).length/l.length:0,ids=k=>k.split('-').map(Number),two=[...D].filter(([,s])=>s.size>1).map(([k])=>ids(k)),base=[];
  for(let a=0;a<all.length;a++)for(let b=0;b<a;b++)base.push([all[a].id,all[b].id]);
  return {both:pr.length/DAYS,base:pct(base),share:pct(pr.map(c=>ids(c.k))),share2:pct(two),faces:new Set(two.flat()).size,most:Math.max(0,...[...D.values()].map(s=>s.size))}
 }
 report(){
  for(const c of this.now.values()){c.end=this.t.t;this.sits.push(c)}this.now.clear();
  const h=this.sits.filter(e=>e.kind==='home'),g=this.sits.filter(e=>e.kind==='guest'),days=new Map(),D=new Map();for(const e of h)(days.get(e.id)||days.set(e.id,new Set()).get(e.id)).add(Clock.day(e.at));
  const pr=this.pairs.filter(c=>c.home);for(const c of pr)(D.get(c.k)||D.set(c.k,new Set()).get(c.k)).add(Clock.day(c.at));const mins=l=>l.map(e=>(e.end-e.at)/Clock.MIN),has=(l,k)=>l.filter(e=>e.likes.some(x=>k.includes(x))).length;
  return {uses:this.sits.length/DAYS,home:h.length/DAYS,guest:g.length/DAYS,people:days.size,regular:[...days.values()].filter(s=>s.size>=4).length,stay:mean(mins(h)),one:this.one/DAYS,two:this.two/DAYS,twin:this.twin/DAYS,pairs:this.pairs.length/DAYS,chats:this.chats/DAYS,talkMin:this.talkMin/DAYS,
   ...this.alike(pr,D),duos:D.size,again:pr.length-D.size,againDays:[...D.values()].filter(s=>s.size>=2).length,full:this.full/DAYS,near:this.near/DAYS,water:100*has(h,['water','nature','fish'])/(h.length||1),flower:100*has(h,['flower'])/(h.length||1),talker:100*has(h.filter(e=>e.with>0),['talk','lively'])/(h.filter(e=>e.with>0).length||1),talkerAll:100*has(h,['talk','lively'])/(h.length||1),stands:this.stands/DAYS}
 }
}
const watchSeats=(s,change,area,tune)=>{const t=Town.load(JSON.parse(JSON.stringify(s))),old={...Folk.TUNE};Object.assign(Folk.TUNE,tune||{});const ids=change(t);
 // 置いたベンチに、歩いて行ける足場があることを確かめる。無ければ、その条件は比較にならない。
 for(const o of ids)if(!Places.of(t.board).seat.some(s=>s.o===o))throw new Error('座れないベンチ '+o);
 until(t,Clock.at(START+SETTLE,5));const w=new Seats(t,ids,area);w.add();w.sits=[];w.pairs=[];w.near=w.one=w.two=w.twin=w.talkMin=w.full=w.stands=w.chats=0;until(t,Clock.at(START+SETTLE+DAYS,5),w);Object.assign(Folk.TUNE,old);return w.report()};
// F. 一人掛けと二人掛け。同じ街・同じ種・同じ場所で、置く物だけを変える。
//    「席が増えた効果」は一人掛け2台（D）と、「同じ場所で過ごせる効果」は二人掛け1台（C）と D の差で見る。
//    where は、静かな川辺（川）と、人通りの多い市場の広場（広）の二か所。
function F(seed,where='川'){
 const base=grown('life',seed),plaza=where==='広',[i,j,f]=plaza?[34,25,0]:[16,7,2];
 const s=base.save(),area=[i,j+1.5],two=[i,j+2],one=k=>t=>[put(t,k,i,j,f)],row=(name,change,tune)=>({name,...watchSeats(s,change,area,tune)});
 const green=plaza?[['flower',34,28],['flower',34,30],['lamp',34,29]]:[['flower',15,5],['flower',16,9],['lamp',17,7]];
 return [row('A ベンチなし',()=>[]),row('B 一人掛け1台',one('bench1')),row('C 二人掛け1台',one('bench')),row('D 一人掛け2台',t=>[put(t,'bench1',i,j,f),put(t,'bench1',...two,f)]),row('E 二人掛け＋花壇2つ＋街灯',t=>{const l=one('bench')(t);for(const [k,x,y] of green)put(t,k,x,y);return l}),
  row('C-1 二人掛け（隣に人がいても遠慮しない）',one('bench'),{company:0}),row('C-2 二人掛け（会話なし）',one('bench'),{talk:0})]
}
// G. 街じゅうのベンチを、一人掛けにした街と二人掛けにした街。
function G(seed,town='life'){
 const base=grown(town,seed),s=base.save(),all=t=>t.board.list().filter(o=>o.k==='bench'||o.k==='bench1');
 const swap=k=>t=>{for(const o of all(t)){t.do({k:'take',id:o.id});put(t,k,o.i,o.j,o.f,o.s)}return all(t).map(o=>o.id)};
 return [{name:'すべて一人掛け',...watchSeats(s,swap('bench1'))},{name:'すべて二人掛け',...watchSeats(s,swap('bench'))}]
}
// H. 第3段階の前の現状調べ。食堂に「割り当てられた人」と「いま働いている人」の差、大工たちが仕事に使っている時間。何も変えない街で数える。
function H(seed){
 return ['life','port'].map(k=>{
  const t=grown(k,seed),b=t.board,open=Specs.of.diner.role.eat.open,shops=b.list().filter(o=>o.k==='diner').map(o=>o.id),seen=new Map(),gap=new Map(),hrs=new Map(),D=new Diary(t);let on=0,off=0,meals=0,alone=0,worst=0,mid=0,midOff=0;
  const cooks=o=>t.people.filter(p=>p.work===o),busy=o=>cooks(o).some(p=>p.mode==='use'&&p.plan?.k==='work');
  while(t.t<Clock.at(START+DAYS,5)){
   t.step();D.add();if(t.tick%5)continue;const h=t.hour,st=t.stride*5/Clock.HOUR;
   for(const o of shops){if(h<open[0]||h>=open[1]){gap.set(o,0);continue}const w=busy(o),m=h>=11&&h<14;if(m)mid+=st;if(w){on+=st;gap.set(o,0)}else{off+=st;if(m)midOff+=st;gap.set(o,(gap.get(o)||0)+st);worst=Math.max(worst,gap.get(o))}}
   for(const p of t.people)if(p.kind==='home'){const c=Folk.cat(p),e=hrs.get(p.id)||{work:0,free:0,move:0};if(e[c]!==undefined)e[c]+=st;hrs.set(p.id,e)}
   for(const p of t.people)if(p.mode==='use'&&p.plan?.k==='eat'&&seen.get(p.id)!==p.plan){seen.set(p.id,p.plan);const o=shops.find(o=>o===(p.plan.by||p.plan.o));if(o){meals++;if(!busy(o))alone++}}
  }
  const of=(f,c)=>{const l=t.people.filter(p=>p.kind==='home'&&f(p));return l.length?sum(l.map(p=>hrs.get(p.id)[c]))/l.length/DAYS:0},bald=p=>p.name==='バルド',carp=p=>['carpenter','woodcutter','smith'].includes(p.job);
  return {name:Scenes.of[k].name,cooks:cooks(shops[0]).length,off:100*off/(on+off),noon:100*midOff/mid,worst,meals:meals/DAYS,alone:100*alone/meals,bw:of(bald,'work'),bf:of(bald,'free'),bm:of(bald,'move'),cn:t.people.filter(p=>p.job==='carpenter').length,cw:of(carp,'work'),all:of(()=>true,'work')}
 })
}
const LOVE=new Set(['rest','view','talk','wait','fish','tea','drink','visit']),EXP={A,B,C,D,E,F,G,H};
const SEATED=w=>({uses:w+'の利用 回/日',home:'　住民',guest:'　旅人',people:'使った住民（7日間の実人数）',regular:'常連（7日のうち4日以上使った住民）',stay:'一回の着席（住民・分）',one:'一人だけが座っていた時間 分/日',two:'二人が並んでいた時間 分/日',twin:'二台以上に同時に人がいた時間 分/日',pairs:'二人が並んだ 回/日（旅人を含む）',both:'　うち住民どうし 回/日',chats:'会話 回/日',talkMin:'会話の時間 分/日',duos:'並んだ住民どうしの組（7日間）',again:'同じ二人が再び並んだ回数（7日間）',againDays:'別の日にも並んだ組（7日間）',most:'一番よく並んだ二人の日数（7日のうち）',faces:'別の日にも並んだ組に入る住民（実人数）',base:'同じ好みを持つ割合%：住民すべての組み合わせ',share:'　並んだ住民どうし',share2:'　別の日にも並んだ組',full:'席が空かず、よそへ行った 回/日',near:'一帯でくつろいだ延べ時間 分/日',water:'水辺・自然・釣り好きの割合%',flower:'花好きの割合%',talker:'並んで座った住民のうち、おしゃべり・にぎわい好き%',talkerAll:'座った住民すべてのうち、同じ好みの人%',stands:'街の立ち話 回/日'});
const HEAD={
 H:{cooks:'食堂に割り当てられた料理人（人）',off:'営業時間（6〜21時）のうち、だれも働いていない時間%',noon:'　昼どき（11〜14時）だけでは%',worst:'働く人がいない時間の、いちばん長い続き（時間）',meals:'食堂での食事 回/日',alone:'　そのうち、だれも働いていないときに始まった食事%',bw:'バルドの仕事 時間/日',bf:'バルドの自由時間 時間/日',bm:'バルドの移動 時間/日',cn:'バルド以外の大工（人）',cw:'大工・木こり・鍛冶屋の仕事 時間/人日',all:'住民全体の仕事 時間/人日'},
 len:{move:'起床中の移動%',work:'仕事%',eat:'食事%',free:'自由時間%',idle:'ひと息・待機%',worst:'最も歩く人の移動%',heavy:'移動45%超の人%',trip:'一回の移動 中央（ゲーム内の分）',trip9:'同 9割',tripMax:'同 最長',tripReal:'一回の移動 中央（実時間の秒）',tiles:'一回の移動 中央（マス）',commute:'出勤（ゲーム内の分）',noMeal:'食べそこね/日',noWork:'欠勤/日',noHome:'帰宅できず/日',full:'満席で変更/日',rests:'くつろぎ/人日',restReal:'くつろぎ一回（実時間の秒）',acts:'用事/人日',kinds:'行動の種類/人日',out8:'屋外率 8時台',out12:'同 12時台',out15:'同 15時台',out18:'同 18時台',out20:'同 20時台',council:'会議の開始（時）',councilMax:'同 最も遅い日',fullDays:'全員出席の日%',play:'5時〜会議（実時間の分）',night:'会議〜翌5時（同）'},
 A:{area:'一帯の利用/日',bench:'ベンチの利用/日',people:'使った住民',stay:'滞在（分）',water:'水辺・自然・釣り好き%',flower:'花好き%',dark:'夜の利用/日',meals:'食事/日',top:'一番の常連'},
 B:{noon:'【住民の昼食】回/日',noonIn:'　食堂の屋内',noonOut:'　食堂の屋外席',noonShop:'　ほかの店・焚き火',noonBag:'　持ち帰りを座席や立って',noonHome:'　自宅',outdoor:'屋外で食べた昼食の割合%',away:'自宅以外で食べた昼食の割合%',awayHeads:'自宅以外で昼食を取った住民（実人数/日）',
  all:'【住民の一日の食事】回/日',allIn:'　食堂の屋内',allOut:'　食堂の屋外席',allShop:'　ほかの店・焚き火',allBag:'　持ち帰りを座席や立って',allHome:'　自宅',dinerHeads:'食堂で食べた住民（実人数/日）',guests:'【旅人の食事】回/日',guestIn:'　食堂の屋内',guestOut:'　食堂の屋外席',
  diner:'【食堂】食事 回/日（住民＋旅人）',other:'二軒目の食事 回/日',peak:'同時に食べていた最大人数',buy:'住民が持ち帰りを買った 回/日',full:'食堂の席が空かず、よそで食べた 回/日',noMeal:'食事を取れなかった 回/日',rest:'分類できなかった食事'},
 C:{n:'東岸の家から西岸の職場へ通う人',go:'出勤（分）',back:'帰宅（分）',goN:'出勤の回数/日（3人の合計）',backN:'帰宅の回数/日（3人の合計）',any:'第2段階の数え方（職場か自宅へ向かう移動すべて・分）',tiles:'出勤と帰宅（マス）',old:'街道の橋の通行/日',new:'新しい橋の通行/日',visit:'東岸の住民が西岸でくつろぐ/日',walk:'街全体の一回の移動（マス）'},
 D:{water:'水辺/日',flower:'花のそば/日',busy:'にぎやかな所/日',rest:'そのほか/日',talk:'人と話す/日',tea:'紅茶店・教会など/日',places:'使った場所の数',like:'好きな人の割合%',others:'ほかの人の割合%'},
 F:SEATED('ベンチ'),G:(({regular,near,...l})=>l)(SEATED('街じゅうのベンチ')),
 E:{six:'7日のうち6日以上通う場所がある人',days:'一番のお気に入りへ通った日数',kinds:'くつろぎに使った場所の数/人',twice:'同じ日に2回以上%',three:'同じ日に3回以上%',top:'置いたベンチの一番の常連'}
};
const [,,job,...a]=process.argv,only=job==='only'?a[0]:'';
if(job&&!only){const r=job==='len'?len(a[0],+a[1],+a[2]):EXP[job](+a[0],a[1]);console.log(process.send?'':JSON.stringify(r,null,1));process.send?.(r,()=>process.exit(0))}
else{
 const {fork:spawn}=require('child_process'),os=require('os'),jobs=[],TOWNS=['camp','port','life'],SEEDS=[1,2,3];
 for(const t of TOWNS)for(const l of Clock.LENGTHS)for(const s of SEEDS)jobs.push(['len',t,l,s]);for(const x of 'ABCDEH')for(const s of [1,2,3,4])jobs.push([x,s]);
 for(const s of [1,2,3,4,5,6]){jobs.push(['F',s,'川'],['F',s,'広']);if(s<5)jobs.push(['G',s,'life'],['G',s,'port'])}
 // 文字を付けて呼ぶと、その実験だけを動かす（例：node tools/study.cjs only FG）。
 if(only)for(let n=jobs.length-1;n>=0;n--)if(!only.includes(jobs[n][0]))jobs.splice(n,1);
 jobs.sort((p,q)=>(q[0]!=='len')-(p[0]!=='len')||(p[1]==='camp')-(q[1]==='camp'));const got=[],t0=Date.now(),w=Math.min(8,Math.max(2,os.cpus().length-4));let open=0;
 const f=x=>typeof x!=='number'?String(x??'—'):Math.abs(x)>=100?x.toFixed(0):Math.abs(x)>=10?x.toFixed(1):x.toFixed(2),avg=l=>typeof l[0]==='number'?mean(l):l.join('、');
 const table=(cols,rows)=>{console.log('| | '+cols.join(' | ')+' |\n|---|'+cols.map(()=>'---:|').join(''));for(const r of rows)console.log('| '+r.join(' | ')+' |')};
 const done=()=>{
  if(!only||only.includes('len'))for(const t of TOWNS){console.log(`\n### 一日の長さ：${Scenes.of[t].name}（種${SEEDS.join('・')}の平均、3〜9日目）`);table(Clock.LENGTHS.map(l=>l+'分'),Object.entries(HEAD.len).map(([k,n])=>[n,...Clock.LENGTHS.map(l=>f(avg(got.filter(g=>g.j[0]==='len'&&g.j[1]===t&&g.j[2]===l).map(g=>g.r[k]))))]))}
  const SUB={川:'川辺',広:'市場の広場',life:'見本町',port:'港町'};
  for(const y of ['A','B','C','D','E','H','F川','F広','Glife','Gport']){const x=y[0],w=y.slice(1),g0=got.filter(g=>g.j[0]===x&&(g.j[2]||'')===w).sort((p,q)=>p.j[1]-q.j[1]),l=g0.map(g=>g.r);if(!l.length)continue;console.log(`\n### 実験${x}${w?'・'+SUB[w]:''}（種${g0.map(g=>g.j[1]).join('・')}の平均。括弧は種ごとの最小〜最大）`);
   const names=l[0].map(e=>e.name);table(names,Object.entries(HEAD[x]).map(([k,n])=>[n,...names.map((_,c)=>{const v=l.map(r=>r[c][k]);return v[0]===undefined?'—':typeof v[0]==='number'?`${f(mean(v))}（${f(Math.min(...v))}〜${f(Math.max(...v))}）`:v.join('、')})]))}
  console.log(`\n${got.length} 回分　${((Date.now()-t0)/1000).toFixed(0)}秒`)
 };
 const work=()=>{const j=jobs.shift();if(!j){if(--open===0)done();return}const c=spawn(__filename,j.map(String),{stdio:['ignore','ignore','inherit','ipc']});let ok=false;c.on('message',r=>{ok=true;got.push({j,r})});c.on('exit',()=>{if(!ok)console.error('失敗 '+j.join(' '));work()})};
 for(let k=0;k<w;k++){open++;work()}
}
