/* 街の様子を数える。読み取るだけで、街には何も書き込まない。
   now＝いまの人数の内訳。Ledger＝時間を通した集計（一日の長さの比較、実験、画面の表に使う）。 */
const Census=(()=>{
 'use strict';
 const CATS=['sleep','work','eat','free','move','home','duty','idle','trouble'];
 const NAMES={sleep:'就寝中',work:'仕事中',eat:'食事中',free:'自由時間',move:'移動中',home:'身支度',duty:'会議・領主の時間',idle:'ひと息',trouble:'動けない'};
 function now(t){
  const r={all:0,guest:0,inside:0,outside:0,gin:0,trouble:0,roofless:0,jobless:0};for(const c of CATS)r[c]=0;
  for(const p of t.people){
   const c=Folk.cat(p);
   if(p.kind==='guest'){r.guest++;if(Folk.inside(p))r.gin++;if(c==='trouble')r.trouble++;continue}
   r.all++;r[c]++;if(Folk.inside(p))r.inside++;else r.outside++;
   if(!p.home)r.roofless++;if(!p.work&&Roster.JOBS[p.job].at)r.jobless++
  }
  return r
 }
 // 施設の様子。
 function place(t,o){
  const P=Places.of(t.board),r=Specs.of[o.k].role||{},l=[];
  const at=(u,name,cap)=>{const s=P.spots.get(o.id+u);if(s)l.push({u,name,cap:cap??s.cap,here:t.people.filter(p=>p.book===s.key&&p.pos!=='out').length,due:t.people.filter(p=>p.book===s.key&&p.pos==='out').length})};
  if(r.eat?.n)at('e','食事の席');if(r.shop&&o.k!=='stall')at('s','店の中');if(r.take&&o.k!=='stall')at('t','持ち帰りの客');if(r.visit)at('v','訪れる人');if(r.work)at('w','建物の中で働く人',r.work.n);
  // 並んだ席は、一つの物の座席としてまとめる。
  if(Specs.of[o.k].seat){const s=P.seat.filter(e=>e.o===o.id);if(s.length)l.push({u:'b',name:'座席',cap:s.length,here:t.people.filter(p=>p.on===o.id&&p.pos==='sit').length,due:s.filter(e=>t.taken(e.key)).length-t.people.filter(p=>p.on===o.id&&p.pos==='sit'&&s.some(e=>e.key===p.book)).length})}
  if(r.beds||r.live)l.push({u:'h',name:'住む人',cap:r.beds||r.live,here:t.people.filter(p=>p.home===o.id&&p.pos==='in'&&p.on===o.id).length,due:0,own:t.people.filter(p=>p.home===o.id).map(p=>p.id)});
  if(r.rooms)l.push({u:'r',name:'客室',cap:r.rooms,here:t.people.filter(p=>p.room===o.id).length,due:0});
  // 屋外の席は、店に属する数として数える。
  const out=P.eat.filter(s=>s.by===o.id);if(out.length){const here=t.people.filter(p=>p.pos==='sit'&&out.some(s=>s.key===Places.seatKey(p.on,p.seat))).length;l.push({u:'o',name:'屋外の席',cap:out.length,here,due:Math.max(0,out.filter(s=>t.taken(s.key)).length-here)})}
  const u=t.uses[o.id],fans=[];
  for(const p of t.people)if(p.kind==='home')for(const f of [o.id+'b',o.id+'e',o.id+'v','o'+o.id]){const e=p.fond[f];if(e&&e[0]>=3)fans.push({id:p.id,n:e[0],w:Folk.warmth(t,e),day:e[1],k:e[2]})}
  fans.sort((a,b)=>b.w-a.w);
  return {rows:l,n:u?.n||0,y:u?.y||0,all:u?.all||0,f:u?.f||0,fy:u?.fy||0,who:u?.who||{},staff:t.people.filter(p=>p.work===o.id).map(p=>p.id),users:t.people.filter(p=>p.on===o.id&&p.pos!=='out').map(p=>p.id),fans}
 }
 // ---- 時間を通した集計。一歩ごと（または数歩ごと）に add を呼ぶ。
 class Ledger{
  constructor(t){this.t=t;this.n=0;this.hours=Array.from({length:24},()=>({n:0,out:0,in:0,home:0,guest:0,gout:0,...Object.fromEntries(CATS.map(c=>[c,0]))}));this.kinds={};this.food={};this.who=new Map();this.seen=new Map();this.awake=0;this.moveAwake=0;this.trips=[];this.on=new Map()}
  add(){
   const t=this.t;if(t.still)return;const H=this.hours[Math.floor(t.hour)];H.n++;this.n++;
   for(const p of t.people){
    const c=Folk.cat(p),inn=Folk.inside(p);
    // 歩きの長さ（一回ごと）
    if(p.mode==='walk'){if(!this.on.has(p.id))this.on.set(p.id,[t.t,p.tiles])}
    else if(this.on.has(p.id)){const [a,n]=this.on.get(p.id);this.on.delete(p.id);if(p.kind==='home')this.trips.push([p.id,(t.t-a)/Clock.MIN,p.tiles-n])}
    if(p.kind==='guest'){H.guest++;if(!inn)H.gout++}
    else{
     H.home++;H[c]++;if(inn)H.in++;else H.out++;
     if(c!=='sleep'){this.awake++;if(c==='move')this.moveAwake++;const w=this.who.get(p.id)||{awake:0,move:0,work:0,eat:0,free:0,idle:0,out:0};w.awake++;if(w[c]!==undefined)w[c]++;if(!inn)w.out++;this.who.set(p.id,w)}
    }
    // 用事の始まりを一回と数える。
    const k=p.mode==='use'&&p.plan?p.plan.k:'',m=k?k+p.plan.key+p.until:'';
    if(m!==this.seen.get(p.id)){this.seen.set(p.id,m);if(k&&p.kind==='home'){this.kinds[k]=(this.kinds[k]||0)+1;if(k==='eat'){const o=t.board.objects.get(p.on),f=p.pos==='in'?(p.on===p.home?'自宅':Specs.of[o.k].name+'の中'):p.pos==='sit'?(p.plan.by?'店のそばの屋外席':'ほかの座席'):'立って';this.food[f]=(this.food[f]||0)+1}}}
   }
   for(const id of this.on.keys())if(!t.ids.has(id))this.on.delete(id);for(const id of this.seen.keys())if(!t.ids.has(id))this.seen.delete(id)
  }
 }
 return {CATS,NAMES,now,place,Ledger}
})();
