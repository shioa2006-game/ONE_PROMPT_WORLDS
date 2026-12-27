/* 地形・盤面・経路。ここには画面の向きに関するものを一切置かない。
   マスは現行の 48×48 の座標をそのまま使い、広い地図は北・南・東・西へ窓を広げる。
   だから街道・川・橋・最初のキャンプの場所は、どの広さでも同じ番号になる。 */
const Terrain=(()=>{
 'use strict';
 const {round:R,floor:F,sin}=Math;
 // 川の西岸。盤の内側は現行と同じ値。
 function bank(j){
  if(j<0)return R(13+sin(j*.28)*2.3+sin(j*.17)*2);
  if(j<5)return 13;if(j<9)return 12;if(j<16)return 13;if(j<19)return 12;
  if(j===19)return 13;if(j<=30)return 14;if(j<=33)return 13;if(j<=36)return 12;return 11
 }
 // 汀線。
 function shore(i){
  if(i<0||i>=48)return R(41+sin(i*.29)*2.4+sin(i*.45));
  if(i<4)return 41;if(i<8)return 40;if(i<12)return 39;if(i<17)return 38;if(i<21)return 39;
  if(i<24)return 40;if(i<32)return 41;if(i<37)return 40;if(i<41)return 39;return 41
 }
 function type(i,j){
  if(j>=shore(i))return 'sea';
  const k=i-bank(j);
  return k>=0&&k<(j>=37?5:j===36||j===19?4:3)?'river':'land'
 }
 return {bank,shore,type}
})();

/* 向きと投影。世界座標（マスの小数）と画面の原寸px を行き来する。
   カメラの中心は世界座標で持つので、何度回しても誤差がたまらない。 */
const View=(()=>{
 'use strict';
 const C=23.5;                                   // 回転の軸。48×48 の中心。
 const spin=(a,b,v)=>v===0?[a,b]:v===1?[-b,a]:v===2?[-a,-b]:[b,-a];
 // マス中心の座標 → 画面px
 function project(i,j,v){const [a,b]=spin(i-C,j-C,v);return {x:16*(a-b),y:8*(a+b)}}
 // 画面px → マス中心の座標
 function unproject(x,y,v){const a=y/16+x/32,b=y/16-x/32,[p,q]=spin(a,b,(4-v)&3);return {i:p+C,j:q+C}}
 function tile(x,y,v){const p=unproject(x,y,v);return {i:Math.floor(p.i+.5),j:Math.floor(p.j+.5)}}
 // 世界の向き（0=東南 +i、1=南西 +j、2、3）が、画面でどちら向きに見えるか
 const seen=(d,v)=>(d+v)&3;
 return {C,spin,project,unproject,tile,seen}
})();

/* 置けるものの一覧。建物は Buildings、家具は現行の絵を使う。
   W は正面の幅、D は奥行き。turn は向きの数。 */
const Specs=(()=>{
 'use strict';
 const S={};
 for(const [k,b] of Object.entries(Buildings.list))S[k]={...b,k,kit:true};
 const add=(k,name,cat,W,D,h,o={})=>{S[k]={k,name,cat,W,D,h,styles:1,turns:1,doors:[],solid:true,...o}};
 add('chair','木の椅子','家具',1,1,22,{turns:4,across:true,seat:1,styles:3});
 add('bench','木のベンチ','家具',2,1,22,{turns:4,across:true,seat:1,styles:3});
 add('logbench','丸太の長椅子','家具',2,1,14,{turns:4,across:true,seat:1});
 add('log','丸太の腰掛け','家具',2,1,14,{turns:4,across:true,seat:1});
 add('table','長卓','家具',2,1,18,{turns:2,across:true,styles:3,table:true});
 add('plank','板の卓','家具',2,1,16,{turns:2,across:true,table:true});
 add('folding','小さな卓','家具',1,1,16,{turns:2,across:true,table:true});
 add('parasol','日傘','家具',1,1,46,{styles:3});
 add('lamp','街灯','景観',1,1,34,{light:46,styles:1});
 add('lantern','ランタン','景観',1,1,14,{light:30});
 add('flower','花壇','景観',1,1,14,{styles:3});
 add('pot','植木鉢','景観',1,1,18,{styles:3});
 add('hedge','生け垣','景観',1,1,16,{turns:2,across:true});
 add('fence','木の柵','景観',1,1,14,{turns:2,across:true});
 add('sign','木の看板','景観',1,1,26,{turns:4,across:true,styles:3});
 add('guide','道しるべ','景観',1,1,34,{turns:4});
 add('flag','王国の旗','景観',1,1,60);
 add('barrel','樽','景観',1,1,16);
 add('crate','木箱','景観',1,1,16);
 add('tree','広葉樹','自然',2,2,62,{styles:3,tall:true});
 add('pine','針葉樹','自然',1,1,66,{styles:2,tall:true});
 add('fruit','果樹','自然',2,2,54,{styles:2,tall:true});
 add('rock','岩','自然',1,1,14);
 add('hitch','馬つなぎ場','開拓',2,1,24,{turns:2,across:true});
 add('hearth','調理用焚き火','開拓',2,2,34,{light:54,turns:4});
 add('fire','焚き火','開拓',2,2,16,{light:54,turns:4});
 add('royal','領主のテント','開拓',3,3,76,{turns:4,styles:3,doors:[1],light:30});
 add('crew','開拓団のテント','開拓',2,3,52,{turns:4,styles:3,doors:[1],light:24});
 add('guest','客用テント','開拓',2,2,50,{turns:4,styles:3,doors:[1],light:24});
 add('wagon','荷馬車','開拓',2,3,44,{turns:4,light:24});
 add('desk','帳簿机','開拓',2,1,30,{turns:4,across:true,light:26});
 add('sawmill','製材所','開拓',2,3,60,{turns:4,light:24});
 // 地面の舗装。番号は床の種類と同じ。
 const floors=[null,
  {k:'dirt',name:'土の道',pace:7},{k:'cobble',name:'石畳',pace:6},{k:'brick',name:'赤い敷石',pace:6},
  {k:'deck',name:'木の桟橋',pace:7,water:true},{k:'quay',name:'石の岸壁',pace:6,water:true},
  {k:'timber',name:'木の橋',pace:6,water:true},{k:'arch',name:'石の橋',pace:6,water:true}];
 return {of:S,floors}
})();

class Board{
 // 記憶域は最大の広さ（64×64）で取り、使う窓だけを N で絞る。
 static W=64;static I0=-8;static J0=-10;
 static key(i,j){return (j-Board.J0)*64+i-Board.I0}
 static I(a){return (a&63)+Board.I0}
 static J(a){return (a>>6)+Board.J0}
 constructor(size=56){
  this.size=size;
  [this.i0,this.j0]=size===48?[0,0]:size===56?[-4,-5]:[-8,-10];
  this.i1=this.i0+size;this.j1=this.j0+size;
  this.objects=new Map();this.at=new Int32Array(4096);this.floor=new Uint8Array(4096);
  this.wet=new Uint8Array(4096);this.seq=0;this.version=1;this.undoing=[];this.fields=new Map();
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
 obj(i,j){return this.inside(i,j)?this.objects.get(this.at[Board.key(i,j)])||null:null}
 // f は正面の向き。0=+i、1=+j、2=−i、3=−j。
 shape(k,i,j,f=0,s=0){
  const c=Specs.of[k];f=c.turns===1?0:c.turns===2?f&1:f&3;
  const [w,h]=f&1?[c.W,c.D]:[c.D,c.W];
  return {k,i,j,f,s,w,h,ci:i+(w-1)/2,cj:j+(h-1)/2}
 }
 cells(o){const r=[];for(let j=o.j;j<o.j+o.h;j++)for(let i=o.i;i<o.i+o.w;i++)r.push([i,j]);return r}
 // 正面を見て左から n 番目のマスの、一つ外側。
 front(o,n){return o.f===0?[o.i+o.w,o.j+o.h-1-n]:o.f===1?[o.i+n,o.j+o.h]:o.f===2?[o.i-1,o.j+n]:[o.i+o.w-1-n,o.j-1]}
 doors(o){return Specs.of[o.k].doors.map(n=>this.front(o,n))}
 // 置けない理由。空なら置ける。
 refuse(o,ignore=0){
  const c=Specs.of[o.k];
  for(const [i,j] of this.cells(o)){
   if(!this.inside(i,j))return '地図の外です';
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
 put(o,quiet){
  if(!o.id)o.id=++this.seq;else this.seq=Math.max(this.seq,o.id);
  this.objects.set(o.id,o);
  for(const [i,j] of this.cells(o))this.at[Board.key(i,j)]=o.id;
  if(!quiet)this.touch(o);
  return o
 }
 take(o){
  this.objects.delete(o.id);
  for(const [i,j] of this.cells(o)){const a=Board.key(i,j);if(this.at[a]===o.id)this.at[a]=0}
  this.touch(o)
 }
 pave(i,j,f){this.floor[Board.key(i,j)]=f;this.touch({i,j,w:1,h:1,flat:true})}
 touch(area){this.version++;this.fields.clear();this.changed?.(area)}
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

 // ---- 経路。行き先を根にした一枚の場を作り、同じ場所へ向かう全員で使い回す。
 cost(a){
  const i=Board.I(a),j=Board.J(a);
  if(!this.inside(i,j)||this.at[a])return 0;
  const f=this.floor[a];
  if(this.wet[a]&&f<4)return 0;
  return f?Specs.floors[f].pace:this.road(i,j)?6:11
 }
 static stats={fields:0,ms:0};
 field(i,j){
  const goal=Board.key(i,j);let f=this.fields.get(goal);
  if(f)return f;
  const t0=performance.now();
  const dist=new Uint16Array(4096).fill(65535),next=new Int8Array(4096).fill(-1),B=[[goal]];
  dist[goal]=0;
  for(let n=0;n<B.length;n++){
   const q=B[n];if(!q)continue;
   for(let x=0;x<q.length;x++){
    const a=q[x];if(dist[a]!==n)continue;
    const ax=a&63,ay=a>>6;
    for(let d=0;d<4;d++){
     const bx=ax+(d===0?1:d===2?-1:0),by=ay+(d===1?1:d===3?-1:0);
     if(bx<0||by<0||bx>63||by>63)continue;
     const b=by*64+bx,c=this.cost(b);
     if(!c)continue;
     const m=n+c;
     if(m<dist[b]){dist[b]=m;next[b]=(d+2)&3;(B[m]??=[]).push(b)}
    }
   }
   B[n]=null
  }
  f={dist,next,goal};
  if(this.fields.size>=160)this.fields.delete(this.fields.keys().next().value);
  this.fields.set(goal,f);Board.stats.fields++;Board.stats.ms+=performance.now()-t0;
  return f
 }
}
