/* 住まいと職場の割り当て、住民の数、街の外から来る旅人。 */
const Homes=(()=>{
 'use strict';
 const role=o=>Specs.of[o.k].role||{},near=(a,b)=>Math.abs(a.ci-b.ci)+Math.abs(a.cj-b.cj);
 // 空いている職場。job に合うものを、at の順に探す。
 function vacancy(t,p,used){
  const J=Roster.JOBS[p.job];if(!J.at)return 0;
  for(const k of J.at)for(const o of t.board.objects.values())if(o.k===k&&(p.hero>=0||(used.get(o.id)||0)<role(o).work.n))return o.id;
  return 0
 }
 // 住まいを決める。住み込みの店、職場に近い家の順。
 function dwell(t,p,lived){
  const b=t.board,w=b.objects.get(p.work),free=o=>(role(o).beds||role(o).live||0)-(lived.get(o.id)||0);
  if(p.hero===0)for(const k of ['manor','castle','royal'])for(const o of b.objects.values())if(o.k===k&&free(o)>0)return o.id;
  if(w&&role(w).live&&free(w)>0)return w.id;
  if(p.job==='farmer'&&w?.k==='farmhouse'&&free(w)>0)return w.id;
  let best=0,v=1e9;
  for(const o of b.objects.values()){
   const r=role(o);if(!r.beds||free(o)<1||p.hero!==0&&(o.k==='manor'||o.k==='castle'||o.k==='royal'))continue;
   if(o.k==='farmhouse'&&p.job!=='farmer')continue;
   const d=(w?near(o,w):0)+Town.mix(p.id,o.id)/4294967296*22;if(d<v){v=d;best=o.id}
  }
  if(!best)for(const o of b.objects.values())if(role(o).beds&&free(o)>0)return o.id;
  return best
 }
 // 家や職場を失った人に、次を探す。全員が落ち着いていれば何もしない。
 function settle(t){
  const b=t.board,used=new Map(),lived=new Map(),up=(m,k)=>m.set(k,(m.get(k)||0)+1);let loose=false;
  for(const p of t.people){
   if(p.kind!=='home')continue;
   if(p.home&&!b.objects.has(p.home)){p.home=0;Folk.note(t,p,'nohome',null)}
   if(p.work&&!b.objects.has(p.work)){p.work=0;Folk.note(t,p,'nowork',null)}
   if(p.work)up(used,p.work);if(p.home)up(lived,p.home);
   if(!p.home||!p.work&&Roster.JOBS[p.job].at)loose=true
  }
  if(!loose)return;
  for(const p of t.people){
   if(p.kind!=='home')continue;
   if(!p.work){const o=vacancy(t,p,used);if(o){p.work=o;up(used,o);Folk.note(t,p,'newwork',{o})}}
   if(!p.home){const o=dwell(t,p,lived);if(o){p.home=o;p.room=0;up(lived,o);Folk.note(t,p,'newhome',{o})}}
  }
 }
 // 働く人のいない店へ、同じ仕事の人が二人以上いる店から一人が移る。一日の変わり目に、店ごとに一人まで。
 // 新しい食堂や店を建てると、翌日から人が立ち、客が来はじめる。
 function balance(t){
  const b=t.board,staff=new Map();for(const p of t.people)if(p.kind==='home'&&p.work)staff.set(p.work,(staff.get(p.work)||0)+1);
  for(const o of b.objects.values()){
   const r=role(o);if(!r.work||staff.get(o.id)||!(r.eat||r.shop||r.take)||!Specs.of[o.k].doors.length&&!r.shop)continue;
   let best=null,v=1e9;
   for(const p of t.people){
    if(p.kind!=='home'||p.hero>=0||!Roster.JOBS[p.job].at?.includes(o.k)||(staff.get(p.work)||0)<2)continue;
    const h=b.objects.get(p.home),d=h?near(h,o):99;if(d<v){v=d;best=p}
   }
   if(best){staff.set(best.work,staff.get(best.work)-1);best.work=o.id;staff.set(o.id,1);Folk.note(t,best,'newwork',{o:o.id})}
  }
 }
 // 住民の数を合わせる。first は街をはじめて開くとき（全員が家で眠っているところから始める）。
 function populate(t,n,first){
  const all=t.people.filter(p=>p.kind==='home');
  for(const p of all.slice(n)){t.free(p);p.gone=1}
  if(all.length>n){for(const p of t.people)if(p.gone)t.ids.delete(p.id);t.people=t.people.filter(p=>!p.gone);return}
  const names=new Set(all.map(p=>p.name)),used=new Map(),counts={};
  for(const p of all){if(p.work)used.set(p.work,(used.get(p.work)||0)+1);counts[p.job]=(counts[p.job]||0)+1}
  const add=o=>{
   const like=o.likes||tastes(t,o.job),p=Folk.make(t,{...o,likes:like,pace:o.pace||1.75+Town.rnd(t)*.6});
   p.work=vacancy(t,p,used);if(p.work)used.set(p.work,(used.get(p.work)||0)+1);
   counts[p.job]=(counts[p.job]||0)+1;names.add(p.name);return p
  };
  let have=all.length;
  for(let h=0;h<4&&have<n;h++)if(!all.some(p=>p.hero===h)){add({...Roster.HEROES[h],hero:h,title:''});have++}
  const slot=j=>{const J=Roster.JOBS[j];return J.at?J.at.some(k=>[...t.board.objects.values()].some(o=>o.k===k&&(used.get(o.id)||0)<role(o).work.n)):false};
  const roam=j=>Roster.ROAMERS[j]&&(counts[j]||0)<Math.max(j==='artist'?0:n>=12?1:0,Math.floor(n/Roster.ROAMERS[j]));
  // 仕事の空きに合わせて、順番に一人ずつ。どこにも空きがなければ手伝いになる。
  for(let k=0,idle=0;have<n;k++){
   const j=Roster.ORDER[k%Roster.ORDER.length];
   if(!(Roster.JOBS[j].roam?roam(j):slot(j))){if(++idle<=Roster.ORDER.length)continue}else idle=0;
   add(someone(t,idle?'hand':j,names));have++
  }
  settle(t);
  for(const p of t.people){
   if(!first||p.kind!=='home')continue;
   const s=p.home&&Places.of(t.board).spots.get(p.home+'h');if(s?.a.length)p.a=Board.key(...s.a[0]);
   const w=Folk.daysOf(p).wake;
   if(s?.a.length&&Folk.hourOf(t,p)>=Folk.daysOf(p).bed-24*(Folk.hourOf(t,p)<w)){p.pos='in';p.on=p.home;p.slept=0;p.plan={k:'sleep',key:p.home+'h',o:p.home,use:'in',a:p.a,dur:-1,why:['home']};t.book(p,p.home+'h');Folk.begin(t,p)}
  }
  t.seen=t.board.version
 }
 function tastes(t,job){
  const l=[...(Roster.LEAN[job]||[])],all=Object.keys(Roster.LIKES);if(l.length>1&&Town.rnd(t)<.35)l.splice(Math.floor(Town.rnd(t)*l.length),1);
  const want=2+(Town.rnd(t)<.45?1:0);while(l.length<want){const k=all[Math.floor(Town.rnd(t)*all.length)];if(!l.includes(k))l.push(k)}
  return l
 }
 // 名簿から、その仕事に合う人を選ぶ。いなければ、名前の一覧から作る。
 function someone(t,job,names){
  const k=Roster.CAST.findIndex(c=>c[2]===job&&!names.has(c[0]));
  if(k>=0){const c=Roster.CAST[k];return {name:c[0],look:8+k,job,title:c[3]||''}}
  const g=Town.rnd(t)<.5?'f':'m',list=Roster.NAMES[g].filter(n=>!names.has(n)),same=Roster.CAST.map((c,n)=>c[1]===g?n:-1).filter(n=>n>=0);
  const fit=same.filter(n=>Roster.CAST[n][2]===job),pool=fit.length?fit:same;
  return {name:list.length?list[Math.floor(Town.rnd(t)*list.length)]:(g==='f'?'アンナ':'ヤン')+' '+(names.size+1),look:8+pool[Math.floor(Town.rnd(t)*pool.length)],job,title:''}
 }
 return {settle,balance,populate}
})();

/* 旅人。街道の端から来て、用を済ませて出ていく。定住する人とは別の枠で数える。 */
const Guests=(()=>{
 'use strict';
 const {floor:F,max,min}=Math,H=Clock.HOUR,MIN=Clock.MIN;
 // 一日のうち、街にいてよい旅人の割合。宿泊客は夜も残る。
 const CURVE=[[0,.2],[5,.2],[7,.45],[9.5,.85],[11.5,1],[15,1],[17,.8],[19,.5],[20.5,.3],[24,.2]];
 const share=h=>{for(let k=1;k<CURVE.length;k++)if(h<=CURVE[k][0]){const [a,x]=CURVE[k-1],[b,y]=CURVE[k];return x+(y-x)*(h-a)/(b-a)}return .2};
 const KINDS=[['pass',.24],['eat',.24],['shop',.2],['stay',.18],['stroll',.14]];
 const TODO={pass:[],eat:['meal','free'],shop:['shop','shop','free'],stay:['free','shop','meal','free'],stroll:['free','free','free']};
 function arrive(t){
  if(t.t<t.nextGuest)return;
  const h=t.hour,now=t.people.reduce((n,p)=>n+(p.kind==='guest'),0),want=Math.round(t.guests*share(h));
  t.nextGuest=t.t+F((3+Town.rnd(t)*9)*MIN*min(6,max(.35,18/max(1,t.guests))));
  if(now>=want||now>=t.guests||h<5.5||h>20)return;
  let r=Town.rnd(t),k='pass';for(const [n,w] of KINDS){k=n;if((r-=w)<0)break}
  // 泊まれる宿がなければ、宿泊の旅人は散策に変わる。夕方からは、泊まる人が増える。
  if(h>17&&Town.rnd(t)<.45)k='stay';
  const P=Places.of(t.board);if(k==='stay'&&!P.room.length)k='stroll';
  const b=t.board,west=Town.rnd(t)<.5,g=Town.rnd(t)<.5?'f':'m',same=Roster.CAST.map((c,n)=>c[1]===g?n:-1).filter(n=>n>=0),all=Object.keys(Roster.LIKES),likes=[];
  while(likes.length<2){const l=all[F(Town.rnd(t)*all.length)];if(!likes.includes(l))likes.push(l)}
  const a=Board.key(west?b.i0:b.i1-1,west?24:23);if(!b.openAt(a))return;
  const p=Folk.make(t,{kind:'guest',name:'',look:8+same[F(Town.rnd(t)*same.length)],job:'guest',likes,pace:1.7+Town.rnd(t)*.6,a,dir:west?0:2,
   trip:{k,west:west?1:0,todo:[...TODO[k]],born:t.t,nights:0,back:Town.rnd(t)<(k==='pass'?0:.4)?1:0}});
  t.tally.came++;return p
 }
 function exit(t,p){
  const b=t.board,west=p.trip.back?p.trip.west:1-p.trip.west,j=west?23:24,a=Board.key(west?b.i0:b.i1-1,j);
  Folk.set(t,p,{k:'leave',key:'c'+a,o:0,use:'stand',a,dur:0,why:[]});t.free(p)
 }
 function think(t,p,P){
  const h=t.hour,q=p.trip,age=(t.t-q.born)/H;
  if(age>40){exit(t,p);return}
  // 夜。泊まる人は宿へ、ほかの人は帰る。
  if(q.k==='stay'&&!q.nights&&(h>=21||h<4)){
   q.nights=1;q.todo=['meal'];
   if(Folk.room(t,p,P,t.board.field(Board.I(p.a),Board.J(p.a)).dist))return;
   exit(t,p);return
  }
  if(h>=20.5&&q.k!=='stay'||h<4.5){exit(t,p);return}
  const todo=q.todo[0];
  if(!todo){if(q.k==='stay'&&!q.nights)q.todo.push('free');else{exit(t,p);return}}
  else q.todo.shift();
  if(todo==='meal'||p.bag){if(meal(t,p,P))return;p.bag=0;think(t,p,P);return}
  if(todo==='shop'){
   const c=Folk.chooser(t,p,2);for(const s of P.shop)if(Folk.staffed(t,s.o))c.try(s,'shop',10,{scene:.4});
   if(c.best){Folk.take(t,p,c,{dur:Folk.span(p,7,16)});return}
  }
  Folk.leisure(t,p,P,max(1.2,min(3,20.5-h)))
 }
 function meal(t,p,P){
  const c=Folk.chooser(t,p,3);
  if(p.bag){for(const s of P.seat)c.try(s,'eat',6-(s.by?3:0));for(const s of P.view)c.try(s,'eat',-4)}
  else{
   for(const s of P.eat)c.try(s,'eat',14+(s.style==='inn'?3:0)-(Folk.staffed(t,s.by||s.o)?0:12),{scene:.4});
   for(const s of P.take)if(Folk.staffed(t,s.o))c.try(s,'buy',11,{scene:.2})
  }
  if(!c.best)return false;
  if(c.best.k==='buy'){Folk.take(t,p,c,{dur:Folk.span(p,3,6),meal:0});p.trip.todo.unshift('meal')}else Folk.take(t,p,c,{dur:Folk.span(p,22,42),meal:0,food:1});
  return true
 }
 return {arrive,think,share}
})();
