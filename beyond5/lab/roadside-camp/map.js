// 32×16 の原画を基準に、物件IDと通行マスを別々に持つ。
const Ground=(()=>{
 const N=48,key=(i,j)=>i<0||j<0||i>=N||j>=N?-1:j*N+i;
 const I=a=>a%N,J=a=>Math.floor(a/N);
 const point=(i,j)=>({x:16*(i-j),y:8*(i+j-47)});
 const pos=a=>point(I(a),J(a));
 const tile=(x,y)=>key(Math.floor(24+y/16+x/32),Math.floor(24+y/16-x/32));
 const near=(a,b)=>Math.abs(I(a)-I(b))+Math.abs(J(a)-J(b));
 const adj=a=>[key(I(a)+1,J(a)),key(I(a),J(a)+1),key(I(a)-1,J(a)),key(I(a),J(a)-1)].filter(v=>v>=0);
 const road=a=>a>=0&&(J(a)===23||J(a)===24);
 const specs={
  path:['小道',1,1,1,'土を踏み固めると、草地よりも早く歩けます。'],
  chair:['椅子',1,1,5,'一人分の席。長卓のそばでゆっくり。'],
  bench:['ベンチ',2,1,9,'荷物を隣に置ける、旅人一人分の席。'],
  table:['長卓',2,1,8,'近くに座れると、食器を並べてひと息つけます。'],
  guest:['客用テント',2,2,28,'夕方から一人一泊、銀貨16枚。入口を空けておきましょう。'],
  guide:['道しるべ',1,1,7,'街道沿いに立てると、急ぐ人も遠くの鍋に気づきます。'],
  lamp:['街灯',1,1,6,'夜道と、近くの席を照らします。'],
  flower:['花壇',1,1,3,'花のそばで憩うのが好きな人もいます。'],
  tree:['樹木',2,2,8,'緑の木陰。通り抜けはできません。'],
  log:['丸太の席',2,1,0,'森の倒木で作る素朴な一人席。'],
  pot:['植木鉢',1,1,3,'小さな花をひと鉢。'],
  parasol:['日傘',1,1,9,'風になびく縁飾りの下で日差しを避けます。'],
  hedge:['生け垣',1,1,2,'席と道のあいだを彩る低木。'],
  fence:['木柵',1,1,2,'柵をつなげて、道の縁取りに。'],
  crate:['木箱',1,1,2,'旅の荷物をまとめた木箱。'],
  barrel:['樽',1,1,3,'馬車から降ろした水の樽。'],
  flag:['王国旗',1,1,5,'遠くからでも見える開拓団の印。'],
  sign:['木の看板',1,1,3,'店先の小さな目印。'],
  hearth:['焚き火と鍋',2,2,0,'豆と野菜のスープ。銀貨8枚で提供、仕入れは一杯3枚。'],
  royal:['領主のテント',3,3,0,'若い領主シオンが、ここで明日の地図を広げます。'],
  crew:['仲間のテント',3,2,0,'開拓団の寝床。みんなの着替えと毛布もここに。'],
  wagon:['荷馬車',3,2,0,'バルドの仕事場。街道から材木が届きます。'],
  desk:['帳簿机',2,1,0,'旅人の数と今日の売上をエルナが書き留めます。'],
  rock:['岩',1,1,0,'河岸や森に転がる岩。']
 };
 const permanent=k=>['royal','crew','wagon','hearth','desk'].includes(k);
 const seat=k=>['chair','bench','log'].includes(k);
 const tent=k=>['royal','crew','guest'].includes(k);
 const art=k=>['royal','crew','guest','wagon','hearth','flag','desk','guide'].includes(k);
 const turnable=k=>tent(k)||seat(k)||['wagon','hearth','desk','fence','table','sign','guide','hedge'].includes(k);
 const colorable=k=>['guest','flower','tree','chair','table','bench','path','pot','lamp','sign','parasol','hedge'].includes(k);
 const cost=k=>specs[k][3],name=k=>specs[k][0];
 const all=Array.from({length:N*N},(_,v)=>adj(v));
 const area=p=>{
  let a=[];
  for(let i=p.i;i<p.i+p.w;i++)for(let j=p.j;j<p.j+p.h;j++)a.push(key(i,j));
  return a
 };
 function make(k,i,j,r=0,s=0,id=0,paid=0){
  let [,w,h]=specs[k];if(r%2)[w,h]=[h,w];
  return {k,i,j,r,s,id,paid,w,h,...point(i+(w-1)/2,j+(h-1)/2)}
 }
 function side(p,d=0){
  const i=p.i+Math.floor(p.w/2),j=p.j+Math.floor(p.h/2);
  return [key(p.i+p.w,j),key(i,p.j+p.h),key(p.i-1,j),key(i,p.j-1)][d]
 }
 const door=p=>side(p,p.r%2);
 const chef=p=>side(p,1-p.r%2);
 const waters=a=>a>=0&&Land.type(I(a),J(a))==='river';
 const bank=a=>a>=0&&all[a].some(waters)&&!road(a);
 class Board{
  constructor(list=[]){this.seq=0;this.reset(list)}
  reset(list){
   this.objects=new Map();this.at=new Map();this.paths=new Map();
   this.clear();
   for(const p of list)this.put(p)
  }
  clear(){this.cache=new Map();this.version=(this.version||0)+1}
  put(p){
   if(!p.id)p.id=++this.seq;
   this.seq=Math.max(p.id,this.seq);
   this.objects.set(p.id,p);
   for(const a of area(p))(p.k==='path'?this.paths:this.at).set(a,p);
   this.clear();return p
  }
  take(p){
   this.objects.delete(p.id);
   for(const a of area(p))(p.k==='path'?this.paths:this.at).delete(a);
   this.clear()
  }
  list(){return [...this.objects.values()]}
  find(k){return this.list().find(p=>p.k===k)}
  obj(a){return this.at.get(a)||this.paths.get(a)}
  open(a){return a>=0&&(road(a)||Land.type(I(a),J(a))==='land'&&!this.at.has(a))}
  check(p,old){
   for(const a of area(p)){
    if(a<0)return '地図の外です';
    if(road(a))return '街道は旅人の通り道です';
    if(Land.type(I(a),J(a))!=='land')return '水辺の陸地に置けます';
    const other=this.obj(a);
    if(other&&other.id!==old?.id&&!(p.k==='path'&&other.k==='path'))return name(other.k)+'と重なります'
   }
   return ''
  }
  // 正面に卓がある場合は両脇から回り込む。背もたれは通らない。
  approaches(p){
   const sideIndex=(p.r%2?0:1)+(p.r>=2?2:0);
   const aims=[side(p,sideIndex),side(p,(sideIndex+1)%4),side(p,(sideIndex+3)%4)];
   return [...new Set(aims)].filter(v=>this.open(v))
  }
  weight(a){return road(a)?6:this.paths.has(a)?7:11}
  // 整数の所要時間順に探索し、経路と重みを同時に得る。地面の編集で破棄。
  routes(a){
   if(this.cache.has(a))return this.cache.get(a);
   const dist=new Float64Array(N*N).fill(Infinity),from=new Int16Array(N*N).fill(-1);
   if(this.open(a)){
    const buckets=[[a]];dist[a]=0;
    for(let n=0;n<buckets.length;n++)if(buckets[n])for(const v of buckets[n]){
     if(n!==dist[v])continue;
     for(const u of all[v]){
      const z=n+this.weight(u);
      if(z>=dist[u]||!this.open(u))continue;
      dist[u]=z;from[u]=v;(buckets[z]??=[]).push(u)
     }
    }
   }
   const r={dist,path:z=>{
    if(!Number.isFinite(dist[z]))return null;
    const nodes=[];for(let v=z;v!==a;v=from[v])nodes.push(v);
    return nodes.reverse()
   }};
   if(this.cache.size>36)this.cache.clear();
   this.cache.set(a,r);return r
  }
  reach(a){return Number.isFinite(this.routes(key(23,23)).dist[a])}
  // 置いた後の通行域を予告する。物件ID、予約、本番の経路表は変えない。
  preview(p,old){
   const tag=[p.i,p.j,p.w,p.h,old?.id,this.version].join('/');
   if(this.probe?.tag===tag)return this.probe.connected;
   const cells=area(p),seen=new Uint8Array(N*N),queue=[key(23,23)];
   for(const a of cells)seen[a]=2;
   seen[queue[0]]=1;
   for(let n=0;n<queue.length;n++)for(const a of all[queue[n]]){
    if(seen[a])continue;
    if(!this.open(a)&&!(old&&this.at.get(a)===old))continue;
    seen[a]=1;queue.push(a)
   }
   const connected=a=>seen[a]===1;
   this.probe={tag,connected};return connected
  }
  seatPoint(p,from){
   const d=this.routes(from).dist;
   return this.approaches(p).filter(a=>Number.isFinite(d[a])).sort((a,b)=>d[a]-d[b])[0]
  }
  scenery(p){
   const a=key(p.i,p.j),close=this.list().filter(q=>q!==p&&Math.abs(q.x-p.x)<=48&&Math.abs(q.y-p.y)<=24&&near(key(q.i,q.j),a)<=3);
   const has=(...ks)=>close.some(q=>ks.includes(q.k));
   return {river:area(p).some(bank)||area(p).some(v=>all[v].some(bank)),table:has('table'),flowers:has('flower','pot','tree','parasol'),lamp:has('lamp'),fire:has('hearth')}
  }
 }
 function initial(){
  const b=new Board();
  function add(k,i,j,r=0,s=0){
   const p=make(k,i,j,r,s);
   if(!b.check(p))b.put(p)
  }
  add('royal',19,15);add('crew',25,14,1);add('wagon',19,19,0);
  add('desk',23,16);add('flag',22,15);add('hearth',24,19);
  add('log',26,22,0);add('barrel',19,21);add('crate',20,21);add('crate',19,18);
  add('pot',19,14,0,2);add('lamp',18,22);add('flag',30,22,0,1);
  add('barrel',28,15);add('crate',27,15);
  for(const [i,j] of [[23,22],[23,21],[23,20],[23,19],[23,18],[22,18],[26,21],[25,21],[24,21]])add('path',i,j);
  let seed=501;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [i,j,s] of [[16,15,1],[21,11,2],[23,12,0],[28,12,2],[30,15,0],[12,20,1],[10,21,2],[32,20,1],[18,28,1],[25,28,0],[30,27,2],[12,26,2],[35,17,2],[16,9,0]])add('tree',i,j,0,s);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const density=j<7||i<6||i>40?.22:.058;
   if(i>=13&&i<=33&&j>=11&&j<=29||j>=21&&j<=25||rnd()>density)continue;
   const k=rnd()<.13?'rock':rnd()<.85?'tree':'flower';
   add(k,i,j,0,rnd()<.17?1:rnd()<.5?2:0)
  }
  return b
 }
 return {Board,initial,key,I,J,point,pos,tile,near,adj,road,side,door,chef,make,area,specs,tent,seat,art,permanent,turnable,colorable,cost,name}
})();
