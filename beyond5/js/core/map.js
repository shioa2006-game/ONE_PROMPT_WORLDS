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
 // 名称・幅・高さ・v0.2 までの銀貨の価格・用途。v0.3 からの素材は Craft が持つ。
 const specs={
  path:['土の小道',1,1,1,'土を踏み固めると、草地よりも早く歩けます。'],
  chair:['木の椅子',1,1,5,'背もたれのある一人分の席。卓のそばでゆっくり。'],
  bench:['木のベンチ',2,1,9,'背もたれと肘掛けのある、旅人一人分の席。'],
  table:['長卓',2,1,8,'布を掛けた長い卓。向かい合って食事ができます。'],
  guest:['客用テント',2,2,28,'夕方から一人一泊、銀貨16枚。入口を空けておきましょう。'],
  guide:['道しるべ',1,1,7,'街道沿いに立てると、急ぐ人も遠くの鍋に気づきます。'],
  lamp:['街灯',1,1,6,'夜道と、近くの席を照らします。'],
  flower:['野花の花壇',1,1,3,'摘んだ野花を植えた花壇。花のそばで憩うのが好きな人もいます。'],
  tree:['樹木',2,2,8,'緑の木陰。通り抜けはできません。'],
  log:['丸太の腰掛け',2,1,0,'森の倒木で作る素朴な一人席。'],
  pot:['植木鉢',1,1,3,'小さな花をひと鉢。卓や道の脇に。'],
  parasol:['日傘',1,1,9,'風になびく縁飾りの下で日差しを避けます。'],
  hedge:['生け垣',1,1,2,'席と道のあいだを彩る低木。'],
  fence:['簡易柵',1,1,2,'柵をつなげて、道の縁取りに。'],
  crate:['木箱',1,1,2,'旅の荷物をまとめた木箱。'],
  barrel:['樽',1,1,3,'水や酒を蓄える樽。'],
  flag:['王国の旗',1,1,5,'遠くからでも見える開拓団の印。'],
  sign:['木の看板',1,1,3,'店先の小さな目印。'],
  hearth:['調理用焚き火',2,2,0,'鍋をかけた焚き火。豆のスープを一杯銀貨8枚で提供します。'],
  royal:['領主のテント',3,3,0,'若い領主シオンが、ここで明日の地図を広げます。'],
  crew:['開拓団のテント',3,2,0,'開拓団の寝床。みんなの着替えと毛布もここに。'],
  wagon:['荷馬車',3,2,0,'開拓団の荷物と素材の置き場。バルドの仕事場でもあります。'],
  hitch:['馬つなぎ場',2,1,0,'マロンの帰る場所。荷馬車から通える草地に。'],
  desk:['帳簿机',2,1,0,'旅人の数と今日の売上をエルナが書き留めます。'],
  rock:['岩',1,1,0,'河岸や森に転がる岩。割ると石が取れます。'],
  fire:['焚き火',2,2,0,'石を組んだ焚き火。近くの席が温まり、夜を照らします。'],
  lantern:['ランタン',1,1,0,'王国から持ってきた灯り。夜の席を照らします。'],
  folding:['折りたたみテーブル',1,1,0,'旅の荷に積んできた小さな卓。'],
  plank:['簡易テーブル',2,1,0,'板を渡しただけの素朴な卓。'],
  logbench:['丸太の長椅子',2,1,0,'割った丸太に脚をつけた長椅子。足を伸ばして座れます。'],
  sawmill:['製材所',3,2,0,'大鋸で原木を挽き、木材を効率よく作ります。']
 };
 const permanent=k=>['royal','crew','wagon','hearth','desk','hitch','sawmill'].includes(k);
 const seat=k=>['chair','bench','log','logbench'].includes(k);
 const tent=k=>['royal','crew','guest'].includes(k);
 // 卓の種類ごとの居心地。scenery は近くの最も良い卓を使う。
 const tables={folding:20,plank:22,table:30};
 // 正面は画面の時計回りに +i, +j, -i, -j。保存値 r は v0.1 の絵の向きを守る。
 const turns=k=>tent(k)||seat(k)||['wagon','hearth','desk','sign','guide','sawmill'].includes(k)?4:
  ['table','fence','hedge','hitch','plank','folding'].includes(k)?2:1;
 const turnable=k=>turns(k)>1;
 const across=k=>seat(k)||k==='desk'||k==='sign';
 const front=p=>across(p.k)?p.r^1:p.r;
 const rotate=(k,r)=>(r+(across(k)?3:1))%turns(k);
 const directions=['右手前','左手前','左奥','右奥'];
 const colorable=k=>['royal','crew','guest','flower','tree','chair','table','bench','path','pot','lamp','sign','parasol','hedge'].includes(k);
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
 // 偶数幅では手前側の中央マスを選ぶ。盤外にも予告を描けるよう座標とキーを分ける。
 function outside(p,d){
  const i=p.i+Math.floor(p.w/2),j=p.j+Math.floor(p.h/2);
  return d===0?[p.i+p.w,j]:d===1?[i,p.j+p.h]:d===2?[p.i-1,j]:[i,p.j-1]
 }
 const side=(p,d=0)=>key(...outside(p,d));
 const door=p=>side(p,front(p));
 const chef=p=>side(p,p.r^1);
 const waters=a=>a>=0&&Terrain.type(I(a),J(a))==='river';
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
  open(a){return a>=0&&(road(a)||Terrain.type(I(a),J(a))==='land'&&!this.at.has(a))}
  check(p,old){
   for(const a of area(p)){
    if(a<0)return '地図の外です';
    if(road(a))return '街道は旅人の通り道です';
    if(Terrain.type(I(a),J(a))!=='land')return '水辺の陸地に置けます';
    const other=this.obj(a);
    if(other&&other.id!==old?.id&&!(p.k==='path'&&other.k==='path'))return name(other.k)+'と重なります'
   }
   return ''
  }
  // 正面に卓がある場合は両脇から回り込む。背もたれは通らない。
  approaches(p,connected=a=>this.open(a)){
   const sideIndex=front(p);
   const aims=[side(p,sideIndex),side(p,(sideIndex+1)%4),side(p,(sideIndex+3)%4)];
   return [...new Set(aims)].filter(connected)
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
   const table=Math.max(0,...close.map(q=>tables[q.k]||0));
   return {river:area(p).some(bank)||area(p).some(v=>all[v].some(bank)),table,flowers:has('flower','pot','tree','parasol','hedge'),
    bloom:has('flower','pot'),lamp:has('lamp','lantern'),fire:has('hearth','fire')}
  }
 }
 function vegetation(){
  const b=new Board();
  // v0.1 の自然物は ID 25 から。野花の柄と保存済みの物件番号を保つ。
  b.seq=24;
  function add(k,i,j,r=0,s=0){
   const p=make(k,i,j,r,s);
   if(!b.check(p))b.put(p)
  }
  let seed=501;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [i,j,s] of [[16,15,1],[21,11,2],[23,12,0],[28,12,2],[30,15,0],[12,20,1],[10,21,2],[32,20,1],[18,28,1],[25,28,0],[30,27,2],[12,26,2],[35,17,2],[16,9,0]])add('tree',i,j,0,s);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const density=j<7||i<6||i>40?.22:.058;
   if(i>=13&&i<=33&&j>=11&&j<=29||j>=21&&j<=25||rnd()>density)continue;
   const k=rnd()<.13?'rock':rnd()<.85?'tree':'flower';
   add(k,i,j,0,rnd()<.17?1:rnd()<.5?2:0)
  }
  // v0.3 で足した河原の岩場と草原の野花。既存の物件番号と野花の柄は変えない。
  for(const [i,j,s] of quarry)add('rock',i,j,0,s);
  for(const [i,j] of meadow)add('flower',i,j,0,0);
  return b.list()
 }
 const quarry=[[18,8,2],[19,9,1],[18,11,2],[20,10,1],[17,12,1],[33,26,2],[34,28,1],[32,28,2]];
 const meadow=[[24,13],[26,15],[27,17],[29,19],[25,27],[27,29],[22,28],[31,21],[30,26],[23,16],[18,18],[20,27],[26,19],[29,14],[24,30],[19,13]];
 // 野花も配置時には間隔を取るが、ゲーム中は地表の絵としてだけ扱う。
 const nature=vegetation();
 const wildflowers=nature.filter(p=>p.k==='flower');
 const obstacles=nature.filter(p=>p.k!=='flower');
 // 旧版の街に足すのは v0.3 の岩場だけ。空いているマスに限る。
 const outcrop=obstacles.filter(p=>p.k==='rock'&&quarry.some(([i,j])=>p.i===i&&p.j===j));
 function initial(){return new Board(obstacles.map(p=>({...p})))}
 return {Board,initial,wildflowers,outcrop,tables,key,I,J,point,pos,tile,near,adj,road,side,outside,door,chef,make,area,specs,tent,seat,permanent,turnable,turns,rotate,front,directions,colorable,cost,name}
})();
