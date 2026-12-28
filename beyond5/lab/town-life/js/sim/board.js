/* 盤面と経路。物と床の配置、開拓してよい地区、取り消し、行き先ごとの距離表を受け持つ。
   画面の向きに関するものは置かない（投影は render/view.js）。 */

// 開拓できる地区。最初から 64×64 の世界があり、建ててよい地区だけを開いていく。
// 名前・区切り・順番は検証用の仮のもの。ここの一覧を差し替えるだけで変えられる。
const Lands=[
 {k:'core',name:'最初の開拓地',i:[0,47],j:[0,53]},
 {k:'north',name:'北の丘',i:[-8,55],j:[-10,-1]},
 {k:'west',name:'西の野',i:[-8,-1],j:[0,53]},
 {k:'east',name:'東の浜辺',i:[48,55],j:[0,53]}
];

class Board{
 // 記憶域は最大の広さ（64×64）で取り、使う窓だけを N で絞る。
 static W=64;static I0=-8;static J0=-10;
 static key(i,j){return (j-Board.J0)*64+i-Board.I0}
 static I(a){return (a&63)+Board.I0}
 static J(a){return (a>>6)+Board.J0}
 constructor(size=64){
  this.size=size;
  [this.i0,this.j0]=size===48?[0,0]:size===56?[-4,-5]:[-8,-10];
  this.i1=this.i0+size;this.j1=this.j0+size;
  this.objects=new Map();this.at=new Int32Array(4096);this.floor=new Uint8Array(4096);
  this.wet=new Uint8Array(4096);this.seq=0;this.version=1;this.undoing=[];this.fields=new Map();this.spare=[];
  this.lands=Lands.map(l=>l.k);
  for(let a=0;a<4096;a++){const t=Terrain.type(Board.I(a),Board.J(a));this.wet[a]=t==='river'?1:t==='sea'?2:0}
  // 街道の橋。
  for(const j of [23,24])for(let i=Terrain.bank(j);i<Terrain.bank(j)+3;i++)this.floor[Board.key(i,j)]=6;
 }
 inside(i,j){return i>=this.i0&&j>=this.j0&&i<this.i1&&j<this.j1}
 road(i,j){return j===23||j===24}
 floorAt(i,j){return this.inside(i,j)?this.floor[Board.key(i,j)]:(this.road(i,j)&&Terrain.type(i,j)==='river'?6:0)}
 waterAt(i,j){const t=Terrain.type(i,j);return t==='land'?0:t==='river'?1:2}
 // 人が立てる面か（物の有無は見ない）
 ground(i,j){const f=this.floorAt(i,j);return f>=4||!this.waterAt(i,j)}
 open(i,j){return this.inside(i,j)&&!this.at[Board.key(i,j)]&&this.ground(i,j)}
 openAt(a){return this.cost(a)>0}
 obj(i,j){return this.inside(i,j)?this.objects.get(this.at[Board.key(i,j)])||null:null}

 // ---- 地区
 landOf(i,j){return Lands.find(l=>i>=l.i[0]&&i<=l.i[1]&&j>=l.j[0]&&j<=l.j[1])?.k}
 owned(i,j){return this.lands.length===Lands.length||this.lands.includes(this.landOf(i,j))}
 setLands(l){this.lands=Lands.map(e=>e.k).filter(k=>k==='core'||l.includes(k));this.version++}

 // f は正面の向き。0=+i、1=+j、2=−i、3=−j。
 shape(k,i,j,f=0,s=0){
  const c=Specs.of[k];f=c.turns===1?0:c.turns===2?f&1:f&3;
  const [w,h]=f&1?[c.W,c.D]:[c.D,c.W];
  return {k,i,j,f,s,w,h,ci:i+(w-1)/2,cj:j+(h-1)/2}
 }
 cells(o){const r=[];for(let j=o.j;j<o.j+o.h;j++)for(let i=o.i;i<o.i+o.w;i++)r.push([i,j]);return r}
 // まわり一周のマス。
 around(o){const r=[];for(let i=o.i;i<o.i+o.w;i++)r.push([i,o.j-1],[i,o.j+o.h]);for(let j=o.j;j<o.j+o.h;j++)r.push([o.i-1,j],[o.i+o.w,j]);return r}
 // 正面を見て左から n 番目のマスの、一つ外側。
 front(o,n){return o.f===0?[o.i+o.w,o.j+o.h-1-n]:o.f===1?[o.i+n,o.j+o.h]:o.f===2?[o.i-1,o.j+n]:[o.i+o.w-1-n,o.j-1]}
 doors(o){return Specs.of[o.k].doors.map(n=>this.front(o,n))}
 // 座席へ近づけるマス。正面と両脇。背もたれの後ろからは座らない。
 approach(o){
  const c=Specs.of[o.k],r=[];for(let n=0;n<c.W;n++)r.push(this.front(o,n));
  if(o.f&1)r.push([o.i-1,o.j],[o.i+o.w,o.j]);else r.push([o.i,o.j-1],[o.i,o.j+o.h]);
  return r.filter(([i,j])=>this.open(i,j))
 }
 // 置けない理由。空なら置ける。人がいることは理由にしない（人のほうが退く）。
 refuse(o,ignore=0){
  const c=Specs.of[o.k];
  for(const [i,j] of this.cells(o)){
   if(!this.inside(i,j))return '地図の外です';
   if(!this.owned(i,j))return 'まだ開拓していない土地です';
   const a=Board.key(i,j),id=this.at[a];
   if(id&&id!==ignore)return Specs.of[this.objects.get(id).k].name+'と重なります';
   const wet=this.wet[a],f=this.floor[a];
   if(c.water){if(!wet||f>=4)return '水の上に置きます'}
   else{
    if(wet&&f<4)return '陸か桟橋に置きます';
    if(this.road(i,j)||f>=6)return '街道と橋は空けておきます'
   }
  }
  return ''
 }
 // 敷けないマスの判定。水の上は桟橋・岸壁・橋だけ、草地と土は何でも敷ける。
 refusePave(i,j,f){
  if(!this.inside(i,j))return '地図の外です';
  if(!this.owned(i,j))return 'まだ開拓していない土地です';
  if(this.road(i,j)&&f!==2&&f!==0)return '街道には石畳だけを敷けます';
  if(this.road(i,j)&&this.waterAt(i,j))return '街道の橋はそのまま残します';
  if(f>=6&&this.obj(i,j))return Specs.of[this.obj(i,j).k].name+'があります';
  if(this.waterAt(i,j)){
   if(f&&!Specs.floors[f].water)return '水の上には桟橋・岸壁・橋を架けます';
   const o=this.obj(i,j);if(o&&!!Specs.of[o.k].water===f>=4)return Specs.of[o.k].name+'があります'
  }
  return ''
 }
 put(o,quiet){
  if(!o.id)o.id=++this.seq;else this.seq=Math.max(this.seq,o.id);
  this.objects.set(o.id,o);
  for(const [i,j] of this.cells(o))this.at[Board.key(i,j)]=o.id;
  // quiet は、街を組み立てている途中の印。画面には知らせないが、経路の下地は必ず作り直す。
  if(quiet)this.version++;else this.touch(o);
  return o
 }
 take(o){
  this.objects.delete(o.id);
  for(const [i,j] of this.cells(o)){const a=Board.key(i,j);if(this.at[a]===o.id)this.at[a]=0}
  this.touch(o)
 }
 pave(i,j,f){this.floor[Board.key(i,j)]=f;this.touch({i,j,w:1,h:1,flat:true})}
 touch(area){this.version++;this.changed?.(area)}
 list(){return [...this.objects.values()]}

 // ---- 編集と取り消し。操作一回を、逆に戻す関数の束として積む。
 edit(kind,...a){
  const undo=[];
  if(kind==='put'){const o=this.put(a[0]);undo.push(()=>this.take(o))}
  else if(kind==='take'){const o=a[0];this.take(o);undo.push(()=>this.put(o))}
  else if(kind==='move'){const [o,n]=a;this.take(o);n.id=o.id;this.put(n);undo.push(()=>{this.take(n);this.put(o)})}
  else if(kind==='pave'){for(const [i,j,f] of a[0]){const b=this.floor[Board.key(i,j)];if(b===f)continue;this.pave(i,j,f);undo.push(()=>this.pave(i,j,b))}}
  if(undo.length){this.undoing.push(undo);if(this.undoing.length>200)this.undoing.shift()}
  return undo.length
 }
 undo(){const u=this.undoing.pop();if(!u)return false;for(const f of u.reverse())f();return true}

 // ---- 経路。行き先を根にした一枚の距離表を作り、同じ場所へ向かう全員で使い回す。
 // 表は「盤面と行き先」だけで決まる。だから保管していても、作り直しても、街の結果は変わらない。
 cost(a){
  if(this.at[a])return 0;
  const f=this.floor[a];
  if(this.wet[a]&&f<4)return 0;
  if(this.size!==64&&!this.inside(Board.I(a),Board.J(a)))return 0;
  const j=(a>>6)+Board.J0;
  return f?Specs.floors[f].pace:j===23||j===24?6:11
 }
 static stats={fields:0};
 static KEEP=256;
 field(i,j){
  const goal=Board.key(i,j);
  if(this.fieldsAt!==this.version){for(const f of this.fields.values())this.spare.push(f);this.fields.clear();this.fieldsAt=this.version;this.costs=null}
  let f=this.fields.get(goal);
  if(f){f.used=++this.clock;return f}
  // 通れるマスの重みは、盤面が変わるまで使い回す。
  const cost=this.costs??=(()=>{const c=this.costPool??=new Uint8Array(4096);for(let a=0;a<4096;a++)c[a]=this.cost(a);return c})();
  if(this.fields.size>=Board.KEEP){let old=null;for(const e of this.fields.values())if(!old||e.used<old.used)old=e;this.fields.delete(old.goal);this.spare.push(old)}
  f=this.spare.pop()||{dist:new Uint16Array(4096),next:new Int8Array(4096)};
  const {dist,next}=f;dist.fill(65535);next.fill(-1);f.goal=goal;f.used=++this.clock;
  // 重みは1〜11の整数なので、12個の籠を順に回すだけで近い順に広がる。
  const B=this.baskets??=Array.from({length:12},()=>[]);
  dist[goal]=0;B[0].push(goal);let left=1;
  for(let n=0;left;n++){
   const q=B[n%12];
   for(let x=0;x<q.length;x++){
    const a=q[x];if(dist[a]!==n)continue;
    const ax=a&63,ay=a>>6;
    for(let d=0;d<4;d++){
     const bx=ax+(d===0?1:d===2?-1:0),by=ay+(d===1?1:d===3?-1:0);
     if(bx<0||by<0||bx>63||by>63)continue;
     const b=by*64+bx,c=cost[b];
     if(!c)continue;
     const m=n+c;
     if(m<dist[b]){dist[b]=m;next[b]=(d+2)&3;B[m%12].push(b);left++}
    }
   }
   left-=q.length;q.length=0
  }
  this.fields.set(goal,f);Board.stats.fields++;
  return f
 }
 clock=0;
 // 二つのマスの間を歩けるか。
 joined(i,j,p,q){return this.field(i,j).dist[Board.key(p,q)]<65535}

 // ---- 保存。物は [番号,種類,i,j,向き,配色]、床は一文字ずつ。取り消しの履歴は保存しない。
 save(){return {size:this.size,seq:this.seq,lands:[...this.lands],objects:this.list().map(o=>[o.id,o.k,o.i,o.j,o.f,o.s]),floor:Array.from(this.floor).join('')}}
 static load(d){
  if(![48,56,64].includes(d?.size)||!Array.isArray(d.objects)||typeof d.floor!=='string'||d.floor.length!==4096||/[^0-7]/.test(d.floor))throw new Error('街の記録が壊れています');
  const b=new Board(d.size);for(let a=0;a<4096;a++)b.floor[a]=+d.floor[a];
  for(const [id,k,i,j,f,s] of d.objects){
   if(!Specs.of[k]||![id,i,j,f,s].every(Number.isInteger)||b.objects.has(id))throw new Error('街の記録に、分からない物があります');
   const o=b.shape(k,i,j,f,s);if(b.refuse(o))throw new Error('街の記録で、物が重なっています');
   o.id=id;b.put(o,true)
  }
  b.seq=d.seq;b.lands=Lands.map(l=>l.k).filter(k=>k==='core'||d.lands.includes(k));b.version++;return b
 }
}
