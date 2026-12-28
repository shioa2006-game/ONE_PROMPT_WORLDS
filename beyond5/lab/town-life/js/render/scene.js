/* 場面の描画。
   前後関係：建物の敷地と、空いているマス一つ一つを節にして、「画面で奥隣にあるものを先に描く」順を求める。
   大きな建物の裏も路地も、数値の微調整なしに正しく重なる。順番は向きごとに一度だけ計算し、街を編集したら作り直す。 */
const Scene=(()=>{
 'use strict';
 const {floor:F,round:R,min,max,abs,sin,cos,sqrt,PI,hypot}=Math;
 const S={board:null,view:0,time:'noon',mode:'normal',cam:{i:23.5,j:23.5,scale:2,fit:false},t:0,
  grid:false,shadowPeople:false,chrome:true,hover:null,ghost:null,selected:null,pointer:null,quick:false};
 let cvs,g,vw=800,vh=600,dpr=1,W=0,Hh=0;
 // 直前の一枚の内訳（ms）と、画面内の数。order は重なり順と透過の判定、late はまだ焼き直していない地面の区画。
 const perf={draw:0,ground:0,order:0,things:0,folk:0,rest:0,objects:0,people:0,late:0};
 const MODES={normal:'通常',fade:'自動透過',low:'低層',peek:'のぞき窓'};

 // ---- 前後関係
 let ranks=[];
 function rank(v=S.view){
  const b=S.board;let r=ranks[v];
  if(r&&r.version===b.version&&r.board===b)return r;
  const cell=new Float32Array(4096),obj=new Map(),seen=new Uint8Array(4096);
  const back=[(2-v)&3,(3-v)&3],DI=[1,0,-1,0],DJ=[0,1,0,-1];let n=0;
  // 奥隣を先に数える。奥へ奥へと進むだけなので、再帰は地図の幅の2倍で必ず止まる。
  function visit(x,y){
   if(x<0||y<0||x>63||y>63)return;
   const a=y*64+x;if(seen[a])return;
   const id=b.at[a];
   if(!id){
    seen[a]=1;for(const d of back)visit(x+DI[d],y+DJ[d]);cell[a]=n++;return
   }
   const o=b.objects.get(id),l=[];
   for(let j=o.j;j<o.j+o.h;j++)for(let i=o.i;i<o.i+o.w;i++){const X=i+8,Y=j+10;seen[Y*64+X]=1;l.push([X,Y])}
   for(const [X,Y] of l)for(const d of back)visit(X+DI[d],Y+DJ[d]);
   for(const [X,Y] of l)cell[Y*64+X]=n;
   obj.set(id,n++)
  }
  for(let y=0;y<64;y++)for(let x=0;x<64;x++)visit(x,y);
  const list=b.list().map(o=>({o,rank:obj.get(o.id)}));
  // 橋の欄干。水に面した辺だけに立てる。
  for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++){
   const f=b.floorAt(i,j);if(f<6)continue;
   for(let d=0;d<4;d++){
    const p=i+DI[d],q=j+DJ[d];
    if(b.floorAt(p,q)>=4||!b.waterAt(p,q))continue;
    const s=View.seen(d,v),front=s<2;
    const axis=s&1?0:1,r=cell[Board.key(i,j)]+(front?.45:-.45);
    list.push({rail:f,i:i+DI[d]*.5,j:j+DJ[d]*.5,axis,rank:r});
    // 欄干は画面の奥側の端にだけ柱を持つので、並びの手前の端に親柱を足す。
    const e=(axis?1:0)-v&3,a=i+DI[e],h=j+DJ[e];
    if(b.floorAt(a,h)<6||b.floorAt(a+DI[d],h+DJ[d])>=4||!b.waterAt(a+DI[d],h+DJ[d]))list.push({rail:f,i:i+DI[d]*.5+DI[e]*.5,j:j+DJ[d]*.5+DJ[e]*.5,axis:2,rank:r+.01})
   }
  }
  list.sort((p,q)=>p.rank-q.rank);
  r={version:b.version,board:b,cell,obj,list};ranks[v]=r;
  return r
 }
 const cellRank=(i,j)=>{const x=F(i+.5)+8,y=F(j+.5)+10;return x<0||y<0||x>63||y>63?(x+y>63?1e6:-1):rank().cell[y*64+x]};

 // ---- 灯りと影。地面の焼き込みが使う。
 let lampCache=[],levelCache=new Map(),lampKey='';
 const lowNow=o=>S.mode==='low'&&Art.canLow(Specs.of[o.k]);
 function refresh(){const k=S.board.version+'/'+S.mode;if(k!==lampKey){lampKey=k;lampCache=[];levelCache.clear();streaks=[]}}
 const facing=(o,v)=>(o.f+v)&3;
 function lamps(v){
  refresh();
  if(lampCache[v])return lampCache[v];
  const l=[];
  for(const o of S.board.list()){
   const e=Art.base(o.k,o.s,facing(o,v),true,lowNow(o));if(!e.marks.length)continue;
   const p=View.project(o.ci,o.cj,v);
   for(const m of e.marks){
    if(m.kind==='win'){if(m.z<26)l.push({x:p.x+m.x,y:p.y+m.y+m.z+3,r:(m.r||14)*2,p:.62,z:m.z,win:true})}
    else if(m.kind==='lamp'||m.kind==='ember')l.push({x:p.x+m.x,y:p.y+m.y+m.z+2,r:(m.r||30)*1.5,p:1.05,z:m.z});
    else if(m.kind==='beacon')l.push({x:p.x+m.x,y:p.y+m.y+m.z,r:150,p:.8,z:m.z,beacon:true})
   }
  }
  return lampCache[v]=l
 }
 // 物や人の立つ場所の明るさを4段で返す。
 function level(x,y,v=S.view){
  let n=0;
  for(const l of lamps(v)){const dx=(x-l.x)/l.r,dy=(y-l.y)/l.r*2,d=dx*dx+dy*dy;if(d<1){n+=(1-sqrt(d))*l.p;if(n>1)return 3}}
  return n<.16?0:n<.36?1:n<.62?2:3
 }
 function objLevel(o,x,y,v=S.view,time=S.time){
  if(time!=='night')return 0;refresh();
  const k=o.id+'/'+v+'/'+o.i+'/'+o.j;let n=levelCache.get(k);
  if(n===undefined){n=min(2,max(level(x,y+6,v),Specs.of[o.k].kit&&Specs.of[o.k].cat!=='農'?1:0));if(Specs.of[o.k].light)n=3;levelCache.set(k,n)}
  return n
 }
 // 動く人の明るさは、3px 以上動いたときだけ数え直す。
 function glow(f,x,y){
  const g=f.glow;if(g&&g.key===lampKey&&g.v===S.view&&abs(g.x-x)<3&&abs(g.y-y)<3)return g.n;
  const n=level(x,y);f.glow={key:lampKey,v:S.view,x,y,n};return n
 }
 function shades(v){
  const l=[];
  for(const o of S.board.list()){
   const c=Specs.of[o.k];if(c.water)continue;
   const p=View.project(o.ci,o.cj,v);
   if(c.kit&&c.h>24){
    const [a,b]=View.spin(o.ci-View.C,o.cj-View.C,v),odd=v&1,w=(odd?o.h:o.w)*8,h=(odd?o.w:o.h)*8,e=c.W>1?4:9;
    l.push({a0:a*16-w+e,a1:a*16+w-e,b0:b*16-h+e,b1:b*16+h-e,h:S.mode==='low'?10:c.h*.62})
   }else if(c.tall)l.push({round:true,x:p.x,y:p.y,r:S.mode==='low'?8:o.k==='pine'?15:20});
   else if(!c.kit&&c.h>10&&!c.table)l.push({round:true,x:p.x,y:p.y+1,r:c.W+c.D>4?26:c.W+c.D>3?20:c.h>30?7:8})
  }
  return l
 }

 // ---- 水面に落ちる灯りの筋
 let streaks=[];
 function reflections(v){
  refresh();
  if(streaks[v])return streaks[v];
  const out=[];
  for(const l of lamps(v)){
   if(l.win&&l.r<30&&hash(l.x,l.y)%3===0)continue;
   const len=l.beacon?70:min(46,l.z+22);let run=0;
   for(let y=R(l.y)+3;y<l.y+l.z+len;y++){
    // 岸壁の側面（高さ約11px）に隠れる水面には映さない。
    if(!Ground.waterAt(R(l.x),y,v)||!Ground.waterAt(R(l.x),y-12,v))continue;
    out.push({x:R(l.x),y,w:l.beacon?5:l.win?1:2,a:.8*(1-run/len),p:hash(l.x,y)%628/100});
    if(++run>=len)break
   }
  }
  return streaks[v]=out
 }
 const hash=(a,b)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0};

 // ---- カメラ
 function resize(w,h){vw=w;vh=h;dpr=window.devicePixelRatio||1;fit()}
 const steps=()=>[1,2,3,4,5,6].map(n=>n/dpr);
 function fitScale(){const n=S.board.size;return min(vw/(n*32+90),vh/(n*16+170),1)}
 function fit(){
  if(S.cam.fit)S.cam.scale=fitScale();
  const s=S.cam.scale;W=Math.ceil(vw/s)+2;Hh=Math.ceil(vh/s)+2;
  if(cvs&&(cvs.width!==W||cvs.height!==Hh)){cvs.width=W;cvs.height=Hh}
  if(cvs)cvs.style.imageRendering=s*dpr<1||abs(s*dpr-R(s*dpr))>.01?'auto':'pixelated'
 }
 function setScale(s,at){
  const c=S.cam,before=at&&toWorld(at.x,at.y);
  c.fit=s==='fit';c.scale=c.fit?fitScale():s;fit();
  if(c.fit){const b=S.board;c.i=(b.i0+b.i1-1)/2;c.j=(b.j0+b.j1-1)/2}
  else if(before){const p=toWorld(at.x,at.y);c.i+=before.i-p.i;c.j+=before.j-p.j}
  clamp()
 }
 function zoom(d,at){
  const l=steps(),s=S.cam.scale;
  if(d<0){const n=l.filter(e=>e<s-.01).pop();setScale(n&&n>fitScale()?n:'fit',n&&n>fitScale()?at:null)}
  else{const n=l.find(e=>e>s+.01);if(n)setScale(n,at)}
 }
 function clamp(){const b=S.board,c=S.cam;c.i=max(b.i0,min(b.i1-1,c.i));c.j=max(b.j0,min(b.j1-1,c.j))}
 // 画面（CSS px）→ 原寸px → 世界
 const center=()=>View.project(S.cam.i,S.cam.j,S.view);
 function toPixel(x,y){const c=center(),s=S.cam.scale;return {x:c.x+(x-vw/2)/s,y:c.y+(y-vh/2)/s}}
 function toWorld(x,y){const p=toPixel(x,y);return View.unproject(p.x,p.y,S.view)}
 function toScreen(i,j,z=0){const p=View.project(i,j,S.view),c=center(),s=S.cam.scale;return {x:(p.x-c.x)*s+vw/2,y:(p.y-z-c.y)*s+vh/2}}
 function pan(dx,dy){const s=S.cam.scale,c=center(),p=View.unproject(c.x-dx/s,c.y-dy/s,S.view);S.cam.i=p.i;S.cam.j=p.j;S.cam.fit=false;clamp()}
 // 回転。世界座標の中心はそのまま、向きの番号だけを変える。
 function turn(n){S.view=(S.view+n+4)&3;S.turned=performance.now()}

 // ---- 遮っているものを探す。target より手前にあり、その画素を不透明に覆うもの。
 const fades=new Map();
 function cover(points,r,skip,set){
  for(const e of rank().list){
   const o=e.o;if(!o||e.rank<=r||skip&&skip.has(o.id)||set.has(o.id))continue;
   const c=Specs.of[o.k];if(c.h<20&&!c.kit)continue;
   const p=View.project(o.ci,o.cj,S.view),q=facing(o,S.view),h=c.h+40,w=(o.w+o.h)*8+12;
   for(const [x,y] of points){
    if(abs(x-p.x)>w||y>p.y+w||y<p.y-h-w)continue;
    if(Art.solidAt(Art.base(o.k,o.s,q,false,false),R(x-p.x),R(y-p.y))){set.add(o.id);break}
   }
  }
 }
 function hiders(){
  const set=new Set(),b=S.board;
  if(S.pointer&&S.hover&&!S.ghost&&performance.now()-S.hover.since>110){
   const {i,j}=S.hover,o=b.obj(i,j),p=S.hover;
   if(b.inside(i,j))cover([[p.x,p.y],[p.x-4,p.y-3],[p.x+4,p.y-3]],o?rank().obj.get(o.id):cellRank(i,j),o?new Set([o.id]):null,set)
  }
  if(S.ghost){
   const o=S.ghost.o,pts=[];let r=1e9;
   for(const [i,j] of b.cells(o)){const p=View.project(i,j,S.view);pts.push([p.x,p.y],[p.x-9,p.y],[p.x+9,p.y],[p.x,p.y-8]);if(b.inside(i,j))r=min(r,cellRank(i,j))}
   const h=min(40,Specs.of[o.k].h),p=View.project(o.ci,o.cj,S.view);for(let z=8;z<h;z+=8)pts.push([p.x,p.y-z]);
   cover(pts,r,S.ghost.from?new Set([S.ghost.from.id]):null,set)
  }
  const s=S.selected;
  if(s?.person&&!s.person.hidden){
   const f=s.person,p=View.project(f.i,f.j,S.view),r=f.seat?rank().obj.get(f.seat.id):f.rank??cellRank(f.i,f.j);
   cover([[p.x,p.y-3],[p.x-5,p.y-14],[p.x+5,p.y-14],[p.x,p.y-24]],r,f.seat?new Set([f.seat.id]):null,set)
  }
  if(s?.object&&!Specs.of[s.object.k].kit){
   const o=s.object,p=View.project(o.ci,o.cj,S.view);cover([[p.x,p.y],[p.x,p.y-8],[p.x-8,p.y-4],[p.x+8,p.y-4]],rank().obj.get(o.id),new Set([o.id]),set)
  }
  return set
 }

 // ---- 描画
 function blit(e,x,y,lv,mirror){g.drawImage(Art.tint(e,S.time,lv),x-e.ox,y-e.oy)}
 let sitCost=0,primed=false;
 function drawObject(o,now,hide,l,r,t,b){
  const c=Specs.of[o.k],p=View.project(o.ci,o.cj,S.view),x=p.x,y=p.y;
  const reach=(o.w+o.h)*8+30;
  if(x+reach<l||x-reach>r||y+reach/2+14<t||y-c.h-50>b)return;
  const q=facing(o,S.view),lit=S.time==='night',lv=objLevel(o,x,y);
  let low=lowNow(o),a=1;
  if(S.mode==='fade'||S.mode==='peek'){
   // 透け始めと戻りをなめらかにし、カーソルが揺れても点滅しないよう少し待つ。
   let f=fades.get(o.id);const hid=hide.has(o.id);
   if(hid&&!f)fades.set(o.id,f={a:0,hold:0});
   if(f){
    if(hid)f.hold=now+(S.mode==='peek'?420:140);
    const aim=now<f.hold?1:0,step=S.quick?1:.16;f.a+=max(-step,min(step,aim-f.a));
    if(f.a<=0&&!aim)fades.delete(o.id);
    if(S.mode==='peek')low=f.a>.5&&Art.canLow(c);else a=1-.72*f.a
   }
  }
  perf.objects++;
  const phase=o.k==='hearth'||o.k==='fire'||o.k==='flag'?F(S.t*6)%12:0;
  if(o.sitters){
   // 椅子、奥に座る人、手前に座る人、背もたれの順に重ねる。
   blit(Art.base(o.k,o.s,q,lit,false),x,y,lv);
   for(const f of o.sitters){const e=View.project(f.i,f.j,S.view);f.y=e.y;f.x=e.x}
   for(const f of o.sitters)f.turn=f.mate?f.mate.y>f.y?1:-1:0;
   if(o.sitters.length>1)o.sitters.sort((a,b)=>a.y-b.y);
   for(const f of o.sitters)drawSitter(f,q,lv,lit);
   const e=Art.back(o.k,o.s,q);if(e)blit(e,x,y,lv);
   for(const f of o.sitters)if(f.say)bubble(f.px.x,f.px.y-33);
   return
  }
  const e=Art.base(o.k,o.s,q,lit,low,phase);
  if(c.sails&&!low&&q>1)sails(o,q,x,y,lv,a);
  if(a<1){g.globalAlpha=a;blit(e,x,y,lv);g.globalAlpha=min(1,a+.35);g.drawImage(Art.rim(e,S.time,lv),x-e.ox,y-e.oy);g.globalAlpha=1}
  else blit(e,x,y,lv);
  if(c.sails&&!low&&q<2)sails(o,q,x,y,lv,a);
  if(a<1)g.globalAlpha=a;
  for(const m of e.marks){
   if(m.kind==='smoke'&&(m.thin||hash(o.id,m.u*7+m.v)%5<3))smoke(x+m.x,y+m.y,hash(o.id,m.u|0)%100/9,m.thin);
   else if(m.kind==='flag')blit(Art.flag(m.p,F(S.t*7+o.id)%8,m.h),x+m.x,y+m.y,lv);
   else if(m.kind==='spray')spray(x+m.x,y+m.y,lit)
  }
  g.globalAlpha=1
 }
 // 座っている人、腰を下ろす途中の人。f.i・f.j は席の位置（途中なら、足元からそこへ寄る位置）。
 function drawSitter(f,q,lv,lit){
  const x=R(f.x),y=R(f.y),at=performance.now(),face=f.turn?FACES[q][f.turn>0?0:1]:'',nod=f.nod?1:0,code=[q,f.who,+f.eating,S.time,face,f.low].join('/'),old=f.shape;
  // 座った人の絵は1枚2msほどかかる。大勢が同時に座り始めたコマでは、前のしぐさのまま少し待たせる。
  const img=sitCost>3&&old?.code===code?old.img:Art.sit(q,f.who,F(S.t*5+f.id*3)%12,f.eating,face,nod,f.low);
  shown.add(img);g.drawImage(Art.tone(img,S.time,max(lv,lit?glow(f,x,y+4):0)),x-24,y-42);sitCost+=performance.now()-at;
  perf.people++;f.px={x,y};f.shape={img,ox:24,oy:42,code}
 }
 // 隣を向くときの上体の向き。[画面で手前の隣を見る, 奥の隣を見る]。正面を向いた椅子で奥を見るときは、もとの横顔がそのまま相手を見る形になる。
 const FACES=[['down',''],['down',''],['left','up'],['right','up']];
 // 話している人の頭の上に出す、小さな吹き出し。
 let puff=null;
 function bubble(x,y){
  if(!puff){
   puff=Art.small(13,11);const c=puff.getContext('2d'),box=(k,a,b,w,h)=>{c.fillStyle=k;c.fillRect(a,b,w,h)};
   box('#422b3c',2,0,9,9);box('#422b3c',1,1,11,7);box('#422b3c',0,2,13,5);box('#422b3c',5,9,3,1);box('#422b3c',6,10,1,1);
   box('#fffaf0',2,1,9,7);box('#fffaf0',1,2,11,5);box('#fffaf0',6,8,1,1);box('#d9cbb8',2,7,9,1)
  }
  const n=F(S.t*3)%4;g.drawImage(puff,R(x)-6,R(y)-11);g.fillStyle='#8c4832';for(let k=0;k<3;k++)if(k<n)g.fillRect(R(x)-3+k*3,R(y)-7,1,2)
 }
 function sails(o,q,x,y,lv,a){const e=Art.sail(q,F(S.t*3.4+o.id)%8);if(a<1)g.globalAlpha=a;blit(e,x,y-70,lv);g.globalAlpha=1}
 function smoke(x,y,p,thin){
  if(S.time==='noon'&&!thin&&p%2>1.2)return;
  const c=S.time==='night'?'#8f9ac4':S.time==='dusk'?'#ffd9c0':'#fffaf0';
  for(let n=0;n<4;n++){
   const u=(S.t*.22+p+n/4)%1,r=1+R(u*(thin?2.4:3.6)),a=x+R(u*13+sin(u*7+p+n)*2),b=y-R(u*26);
   g.globalAlpha*=1;g.fillStyle=c;const keep=g.globalAlpha;g.globalAlpha=keep*(.42*(1-u));
   g.fillRect(a-r,b-r+1,2*r+1,2*r-1);g.fillRect(a-r+1,b-r,2*r-1,2*r+1);g.globalAlpha=keep
  }
 }
 function spray(x,y,lit){
  for(let n=0;n<14;n++){
   const u=(S.t*.9+n*.137)%1,d=(n%7-3)*2.6,px=R(x+d*u*1.5),py=R(y-6-18*u+30*u*u+(abs(d)<4?2:0));
   g.fillStyle=n%3?(lit?'#9fd4ff':'#d9fbff'):'#ffffff';g.fillRect(px,py,1,u<.4?3:2)
  }
 }
 const DIR=['right','left','up-left','up-right'];
 function pose(f){return f.face==='down'?'down':DIR[(f.dir+S.view)&3]}
 function drawPerson(f,l,r,t,b){
  const p=View.project(f.i,f.j,S.view),x=R(p.x),y=R(p.y)+(f.sink||0);f.px={x,y};
  if(x<l-20||x>r+20||y<t-4||y>b+36)return;
  perf.people++;
  const lv=S.time==='night'?glow(f,x,y):0;
  g.fillStyle=S.time==='night'?'#0a103066':'#21383052';g.fillRect(x-5,y-1,11,3);g.fillRect(x-7,y,15,1);
  if(f.cart){cart(f,x,y,lv);return}
  const {img,mirror}=People.pose(f.who,S.t+f.id*.27,pose(f),f.act),c=Art.tone(img,S.time,lv);shown.add(img);
  f.shape={img,mirror,ox:16,oy:30};
  const back=f.prop&&((f.dir+S.view)&3)>1;if(back)held(f,x,y,lv);
  if(mirror){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(c,-17,-30);g.restore()}else g.drawImage(c,x-16,y-30);
  if(f.prop&&!back)held(f,x,y,lv);
  if(f.say)bubble(x,y-31)
 }
 // 色を、いまの時間帯と明るさに合わせる。
 const hues=new Map();
 function hue(c,lv){
  const k=c+S.time+lv;let v=hues.get(k);
  if(!v){const n=parseInt(c.slice(1),16),p=Ground.toner(S.time,lv)((0xff000000|(n&255)<<16|n&0xff00|n>>16)>>>0);v='#'+((1<<24|(p&255)<<16|p&0xff00|p>>16&255)>>>0).toString(16).slice(1);hues.set(k,v)}
  return v
 }
 // 手に持つ物。釣り竿・荷物・買い物の包み・夜警の灯り。向きは体に合わせる。
 function held(f,x,y,lv){
  const s=(f.dir+S.view)&3,sx=s===0||s===3?1:-1,sy=s<2?1:-1,tone=c=>S.time==='noon'?c:hue(c,lv),dot=(c,a,b,w,h)=>{g.fillStyle=tone(c);g.fillRect(x+(sx>0?a:-a-w+1),y+b,w,h)};
  if(f.prop==='rod'){
   for(let k=0;k<11;k++)dot(k<4?'#6b4a34':'#b98a55',5+k,-12-R(k*.9),1,2);
   const bob=R(sin(S.t*2+f.id)*1.2),X=16,top=-22,end=(sy>0?6:-9)+bob;g.globalAlpha*=.55;dot('#ffffff',X,top,1,end-top);g.globalAlpha/=.55;dot('#e8553f',X-1,end,3,2);dot('#ffffff',X-1,end+2,3,1)
  }else if(f.prop==='crate'){dot('#5a3a2c',2,-19,10,8);dot('#c08a55',3,-18,8,6);dot('#8a5d3b',3,-16,8,1);dot('#e0b27a',3,-18,8,1)}
  else if(f.prop==='bag'){dot('#5a3a2c',4,-13,7,7);dot('#e6cfa2',5,-12,5,5);dot('#d99a4e',5,-14,2,3);dot('#d99a4e',8,-15,2,4)}
  else if(f.prop==='lantern'){
   dot('#3a2b35',8,-14,1,3);g.fillStyle='#ffd77a';g.fillRect(x+(sx>0?6:-10),y-11,5,5);g.fillStyle='#fff6c8';g.fillRect(x+(sx>0?7:-9),y-10,3,3);
   if(S.time==='night'){g.globalCompositeOperation='lighter';for(const [r,a] of [[16,.10],[10,.14],[6,.2]]){g.globalAlpha=a;g.fillStyle='#ffb254';g.beginPath();g.ellipse(x+sx*8,y-6,r,r*.7,0,0,7);g.fill()}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  }
 }
 // 荷馬車。馬が先、荷台が後ろ。画面で手前に来るほうを後に描く。
 const carts=new Map();
 function cart(f,x,y,lv){
  const s=(f.dir+S.view)&3,sign=s<2?1:-1,ax=s&1?-1:1,go=f.act==='walk',n=go?F(S.t*8)%8:0,code=s+'/'+n;
  let c=carts.get(code);
  if(!c){
   c=Ground.sheet(190,150,95,90,gg=>{
    const horse=()=>{gg.save();gg.translate(ax*sign*26,sign*13);const F0={dir:['right','down','left','up'][s],path:go?[1]:[],task:''};Caravan.companion(gg,F0,n/8/1.65*2);gg.restore()};
    const wagon=()=>{gg.save();gg.translate(-ax*sign*22,-sign*11);Props.draw(gg,'wagon',0,!!(s&1),false,0,s>1);gg.restore()};
    if(sign>0){wagon();horse()}else{horse();wagon()}
   });carts.set(code,c)
  }
  f.shape={img:c,ox:95,oy:90};
  g.drawImage(Art.tone(c,S.time,lv),x-95,y-90-(go&&n%4===0?1:0))
 }
 function silhouettes(people){
  // 建物の裏に隠れた人だけを、影絵で上に重ねる。
  const L=rank().list;
  for(const f of people){
   if(f.hidden||!f.px||f.cart)continue;
   const p=f.px,r=f.seat?rank().obj.get(f.seat.id):f.rank??cellRank(f.i,f.j),set=new Set();
   cover([[p.x,p.y-20],[p.x,p.y-8]],r,f.seat?new Set([f.seat.id]):null,set);
   if(!set.size||S.mode==='low')continue;
   const {img,mirror}=People.pose(f.who,S.t+f.id*.27,pose(f),f.seat?'idle':f.act),c=Art.shadeOf(img,f.who<5?'#ffd76a':'#fff6de');
   const put=(im,a,b)=>{if(mirror){g.save();g.translate(p.x+a,p.y+b);g.scale(-1,1);g.drawImage(im,-17,-30);g.restore()}else g.drawImage(im,p.x-16+a,p.y-30+b)};
   if(f===S.selected?.person){
    const gold=Art.shadeOf(img,'#ffd76a');
    for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])put(gold,a,b);
    put(Art.tone(img,S.time,3),0,0);continue
   }
   g.globalAlpha=.5;put(c,0,0);g.globalAlpha=1
  }
 }

 // ---- 編集の案内
 function diamond(i,j,fill,line){
  const p=View.project(i,j,S.view);
  for(let y=0;y<16;y++){const w=y<8?2*y+2:2*(15-y)+2;if(fill){g.fillStyle=fill;g.fillRect(p.x-w,p.y-8+y,2*w,1)}if(line){g.fillStyle=line;g.fillRect(p.x-w,p.y-8+y,2,1);g.fillRect(p.x+w-2,p.y-8+y,2,1)}}
 }
 function gridLines(l,r,t,b){
  const B=S.board;g.fillStyle=S.time==='night'?'#cfe0ff30':'#1f473a40';
  for(let j=B.j0;j<B.j1;j++)for(let i=B.i0;i<B.i1;i++){
   const p=View.project(i,j,S.view);if(p.x<l-18||p.x>r+18||p.y<t-10||p.y>b+10)continue;
   for(let n=0;n<8;n++){g.fillRect(p.x-2*n-2,p.y-8+n,2,1);g.fillRect(p.x+2*n,p.y-8+n,2,1)}
  }
 }
 function arrow(o,color='#ffe27a'){
  // 入口の前のマスに、外から入口へ向かう矢印を置く。
  const c=Specs.of[o.k],list=c.doors.length?S.board.doors(o):c.turns>2?[S.board.front(o,F(c.W/2))]:[];
  const s=(o.f+S.view)&3,ax=s===0||s===3?1:-1,ay=s<2?1:-1;
  for(const [i,j] of list){
   const p=View.project(i,j,S.view),k=R(sin(S.t*5)*1.5),x=p.x+ax*k*2,y=p.y+ay*k;
   for(const [d,col] of [[1,'#422b3c'],[0,color]])for(let n=0;n<8;n++){
    const u=x-ax*8+ax*n*2,v=y-ay*4+ay*n,w=n<5?n+1:2;
    g.fillStyle=col;for(let e=-w-d;e<=w+d;e++)g.fillRect(u-ax*e-d,v+R(ay*e/2)-d,2+2*d,1+2*d)
   }
  }
 }
 // まだ開いていない地区には、うすい覆いと境界の線をかける。
 function borders(){
  const B=S.board;if(B.lands.length===Lands.length)return;
  const box=(i0,j0,i1,j1)=>[[i0-.5,j0-.5],[i1+.5,j0-.5],[i1+.5,j1+.5],[i0-.5,j1+.5]].map(([i,j])=>View.project(i,j,S.view));
  for(const e of Lands){
   if(B.lands.includes(e.k))continue;
   const i0=max(e.i[0],B.i0),i1=min(e.i[1],B.i1-1),j0=max(e.j[0],B.j0),j1=min(e.j[1],B.j1-1);if(i0>i1||j0>j1)continue;
   const p=box(i0,j0,i1,j1);g.beginPath();p.forEach((q,n)=>n?g.lineTo(q.x,q.y+4):g.moveTo(q.x,q.y+4));g.closePath();
   g.fillStyle=S.time==='night'?'#0a103040':'#24454a33';g.fill();if(S.chrome){g.strokeStyle='#fff3ceaa';g.setLineDash([6,5]);g.lineWidth=1;g.stroke();g.setLineDash([])}
  }
 }
 function guides(l,r,t,b){
  borders();
  // 選んだ住民の家・職場・行き先の目印。
  if(S.chrome&&!S.ghost)for(const m of S.marks||[])for(const [i,j] of m.cells)diamond(i,j,m.color+'38',m.color+'cc');
  if(S.grid||S.ghost)gridLines(l,r,t,b);
  if(S.paint)for(const [i,j] of S.paint.cells)diamond(i,j,S.paint.ok?'#7ff0a866':'#ff6a5a77',S.paint.ok?'#e8ffd0':'#ffd0c0');
  const s=S.selected?.object;
  if(s&&S.chrome&&!S.ghost){for(const [i,j] of S.board.cells(s))diamond(i,j,'#ffe27a30','#ffe27acc');if(!Specs.of[s.k].seat)arrow(s)}
 }
 function ghost(){
  const G=S.ghost;if(!G)return;
  const o=G.o,ok=!G.reason,c=Specs.of[o.k],p=View.project(o.ci,o.cj,S.view);
  for(const [i,j] of S.board.cells(o))diamond(i,j,ok?'#6cf0a072':'#ff5a4a80',ok?'#e4ffd4':'#ffd2c4');
  arrow(o,ok?'#ffe27a':'#ff9a86');
  g.globalAlpha=ok?.86:.55;
  const e=Art.base(o.k,o.s,facing(o,S.view),S.time==='night',S.mode==='low'&&Art.canLow(c));
  blit(e,p.x,p.y,S.time==='night'?2:0);
  if(c.sails&&S.mode!=='low')blit(Art.sail(facing(o,S.view),0),p.x,p.y-70,2);
  g.globalAlpha=1
 }

 // ---- 灯台の光。水平に回る二筋の光を、投影に合わせてつぶした扇で描く。
 function beam(x,y){
  g.save();g.translate(x,y);g.scale(1,.5);g.globalCompositeOperation='lighter';
   const c=g.createRadialGradient(0,0,6,0,0,300);c.addColorStop(0,'rgba(255,222,140,.17)');c.addColorStop(.5,'rgba(255,214,130,.07)');c.addColorStop(1,'rgba(255,205,120,0)');g.fillStyle=c;
   for(const k of [0,PI])for(const w of [.2,.11,.05]){const a=S.t*.5+k;g.beginPath();g.moveTo(0,0);g.arc(0,0,300,a-w,a+w);g.fill()}
   g.restore()
 }
 function beacon(){if(S.time==='night')for(const l of lamps(S.view))if(l.beacon)beam(l.x,l.y-l.z)}
 function render(people,now){
  const t0=performance.now(),c=center(),s=S.cam.scale;
  perf.objects=perf.people=sitCost=0;
  // 端数は Canvas の外側の移動で受け持ち、原寸の絵は常に整数位置へ置く。
  const cx=R(c.x),cy=R(c.y),snap=n=>R(n*dpr)/dpr;
  cvs.style.width=W*s+'px';cvs.style.height=Hh*s+'px';
  cvs.style.transform=`translate(${snap(vw/2-((W>>1)+c.x-cx)*s)}px,${snap(vh/2-((Hh>>1)+c.y-cy)*s)}px)`;
  const ox=(W>>1)-cx,oy=(Hh>>1)-cy,l=-ox,t=-oy,r=l+W,b=t+Hh;
  g.setTransform(1,0,0,1,ox,oy);g.imageSmoothingEnabled=false;
  const cam={x:l+W/2,y:t+Hh/2,w:W,h:Hh};
  // 光の描き方は、最初の一回だけGPU側の準備に約0.1秒かかる。最初の夜に止まらないよう、開いた直後に地面の下で一度描いておく。
  if(!primed){primed=true;beam(cx,cy)}
  if(fresh.length)send(cam);
  perf.late=Ground.draw(g,cam,S.view,S.time);
  if(S.time==='night'){
   for(const e of reflections(S.view)){
    if(e.x<l||e.x>r||e.y<t||e.y>b)continue;
    const h=sin(S.t*3+e.p);if(h<-.35)continue;
    g.fillStyle='rgba(255,190,92,'+(e.a*(.55+.45*h)).toFixed(2)+')';const w=e.w+R(h);g.fillRect(e.x-w,e.y,2*w+1,1)
   }
  }
  Ground.shine(g,cam,S.view,S.t,S.time);
  perf.ground=performance.now()-t0;
  guides(l,r,t,b);
  const hide=S.mode==='fade'||S.mode==='peek'?hiders():new Set(),L=rank(),walkers=[];
  for(const f of people){
   if(f.hidden||f.seat)continue;
   f.key=(f.rank??cellRank(f.i,f.j))+.01+((f.i+f.j)%1)*.001;walkers.push(f)
  }
  walkers.sort((p,q)=>p.key-q.key);
  const t1=performance.now();perf.order=t1-t0-perf.ground;
  let n=0,who=0;
  // 人と物は重なり順に混ぜて描く。人を描いた時間だけを別に足し合わせ、残りを物の時間とする。
  const crowd=end=>{const a=performance.now();while(n<walkers.length&&walkers[n].key<end)drawPerson(walkers[n++],l,r,t,b);who+=performance.now()-a};
  for(const e of L.list){
   if(n<walkers.length&&walkers[n].key<e.rank)crowd(e.rank);
   if(e.o)drawObject(e.o,now,hide,l,r,t,b);
   else{
    const p=View.project(e.i,e.j,S.view);if(p.x<l-20||p.x>r+20||p.y<t-10||p.y>b+30)continue;
    const a=Art.rail(e.rail,e.axis);g.drawImage(Art.tint(a,S.time,S.time==='night'?glow(e,p.x,p.y):0),p.x-a.ox,p.y-a.oy)
   }
  }
  crowd(Infinity);
  const t2=performance.now();perf.folk=who;perf.things=t2-t1-who;
  // 選んだ住民は、建物の裏へ入っても見失わないよう、いつも人影を出す。
  if(S.shadowPeople)silhouettes(people);else if(S.selected?.person&&S.chrome)silhouettes([S.selected.person]);
  // 手前の縁の森。低層表示では消す。
  if(S.mode!=='low')for(const w of Ground.front(S.view)){
   if(w.x<l-38||w.x>r+38||w.y<t||w.y>b+86)continue;
   g.drawImage(Art.tone(w.p.img,S.time,0),w.x-36,w.y-84)
  }
  beacon();ghost();
  const f=S.selected?.person;
  if(f&&!f.hidden&&S.chrome){
   const p=View.project(f.i,f.j,S.view),x=R(p.x),y=R(p.y)-36+R(sin(S.t*5));
   g.fillStyle='#422b3c';for(let k=0;k<6;k++)g.fillRect(x-6+k,y+k-1,13-2*k,2);g.fillStyle='#ffe27a';for(let k=0;k<4;k++)g.fillRect(x-4+k,y+k,9-2*k,1)
  }
  const t3=performance.now();perf.rest=t3-t2;perf.draw=t3-t0
 }

 // ---- 何を指しているか。物も人も、描いた絵の不透明な画素で判定する。
 // 重なった人は、体の中央（足元から CENTER 上）が指した点に近い順に選ぶ。
 // 体は縦長なので縦の距離は TALL 倍に縮めて数え、いちばん手前に絵が見えている人は FRONT px だけ近いとみなす。
 // 二つの値は、4つの街の多数の場面で「中央を押す」「見えている端を押す」の両方が95%を超えるものを選んだ。
 const CENTER=14,TALL=.7,FRONT=3;
 // 絵の形で、その点に人がいるか。指しやすいよう、絵の外側 slack px までは当たりとする。
 // 戻り値は 0 外れ、1 絵のすぐ外、2 絵の上。座っている人は、器や湯気を除いた体の幅だけを見る。
 function touches(f,X,Y,slack){
  const q=f.px,s=f.shape;if(!q||!s)return 0;
  const {img}=s,W=img.width,m=Art.maskOf(img),x=(s.mirror?q.x+W-s.ox-X:X-q.x+s.ox),y=Y-q.y+s.oy;
  if(f.seat&&(abs(X-q.x)>9||Y>q.y+3||Y<q.y-33))return 0;
  const at=(a,b)=>a>=0&&b>=0&&a<W&&b<img.height&&m[b*W+a];
  if(at(x,y))return 2;
  for(let b=-slack;b<=slack;b++)for(let a=-slack;a<=slack;a++)if(at(x+a,y+b))return 1;
  return 0
 }
 // 手前から順に調べ、透けていない物に当たったら止める。
 // people は、そこに見えている人を選ばれる順に並べたもの。thing は、いちばん手前の物（人の裏でもよい）。
 function pick(x,y,people){
  const p=toPixel(x,y),X=R(p.x),Y=R(p.y),slack=max(1,R(2/S.cam.scale)),hits=[],near=[];
  for(const f of people){
   if(f.hidden||f.seat||!f.px)continue;const w=f.cart?70:18,q=f.px;
   if(abs(X-q.x)<w&&Y<q.y+w&&Y>q.y-w-16)near.push(f)
  }
  near.sort((a,b)=>b.key-a.key);
  // いま実際に透けて見えている物は、指しても裏へ通り抜けるものとして扱う。
  const thin=id=>(S.mode==='fade'||S.mode==='peek')&&(fades.get(id)?.a||0)>.35;
  const add=f=>{const n=touches(f,X,Y,slack);if(n)hits.push({person:f,on:n===2,far:hypot(X-f.px.x,(Y-f.px.y+CENTER)*TALL)})};
  const L=rank().list;let n=0,thing=null;
  for(let k=L.length-1;k>=0&&!thing;k--){
   const e=L[k],o=e.o;while(n<near.length&&near[n].key>=e.rank)add(near[n++]);
   if(!o)continue;
   const q=View.project(o.ci,o.cj,S.view),c=Specs.of[o.k];
   if(abs(X-q.x)>(o.w+o.h)*8+14||Y<q.y-c.h-50||Y>q.y+(o.w+o.h)*4+14)continue;
   if(o.sitters)for(let n=o.sitters.length-1;n>=0;n--)if(o.sitters[n].px)add(o.sitters[n]);
   if(!Art.solidAt(Art.base(o.k,o.s,facing(o,S.view),false,lowNow(o)),X-q.x,Y-q.y))continue;
   hits.push({object:o,thin:thin(o.id)});if(!thin(o.id))thing=o
  }
  if(!thing)while(n<near.length)add(near[n++]);
  const top=hits.find(h=>h.person&&h.on);if(top)top.far-=FRONT;
  const list=hits.filter(h=>h.person).sort((a,b)=>a.far-b.far).map(h=>h.person);
  thing??=hits.find(h=>h.object)?.object||null;
  const w=toWorld(x,y);
  return {cell:{i:F(w.i+.5),j:F(w.j+.5)},person:list[0]||null,object:list.length?null:thing,people:list,thing,hits}
 }
 function init(canvas){cvs=canvas;g=cvs.getContext('2d',{alpha:false});Ink.use(g);fit()}
 function use(board){
  S.board=board;board.lamps=lamps;board.shades=shades;board.changed=a=>Ground.dirty(a);
  ranks=[];lampKey='';fades.clear();S.selected=null;S.ghost=null;S.hover=null;refresh();Ground.use(board);if(cvs)fit();clamp()
 }
 // 手が空いた間に、ほかの向きと低層表示の絵を先に用意する。
 let warmKey='',warmAt=0;
 function warm(budget=4){
  const t0=performance.now(),key=[S.board.stage,S.board.version,S.view,S.time,S.mode].join('/'),lit=S.time==='night';
  if(key!==warmKey){warmKey=key;warmAt=0}
  const list=S.board.list(),jobs=[[1,S.mode==='low'],[3,S.mode==='low'],[2,S.mode==='low'],[0,S.mode!=='low']];
  // 一つの向きにつき二巡する。夜の明るさは、その向きの灯りつきの絵がすべてそろわないと決まらないので、一巡目で絵だけを作る。
  while(warmAt<list.length*8){
   const [d,low]=jobs[F(warmAt/list.length/2)],o=list[warmAt%list.length],second=F(warmAt/list.length)&1,v=(S.view+d)&3,c=Specs.of[o.k];warmAt++;
   if(d===0&&!Art.canLow(c))continue;
   const e=Art.base(o.k,o.s,facing(o,v),lit,low&&Art.canLow(c));
   if(second){const p=View.project(o.ci,o.cj,v);Art.tint(e,S.time,objLevel(o,p.x,p.y,v))}
   if(performance.now()-t0>budget)return false
  }
  return true
 }
 // 次の時間帯の絵を、いまの向きの分だけ先に用意する。済んだら true。街を変えたら、変わった物だけやり直す。
 // shown は、最近描いた人の絵。色を変えるための画素の読み取りを、変わる瞬間に重ねないよう先に済ませる。
 // fresh は、用意したがまだ画面に出ていない絵。出す前に1点だけ描いて、GPUへ少しずつ送っておく（点は地面の下に隠れる）。
 const shown=new Set();let nextKey='',nextAt=0,fresh=[];
 function send(cam){
  const x=R(cam.x),y=R(cam.y);for(const c of fresh.splice(0,14))if(c.width)g.drawImage(c,0,0,c.width,c.height,x,y,1,1)
 }
 function ahead(time,budget=4){
  const t0=performance.now(),low=S.mode==='low',key=[S.board.version,S.view,time,S.mode].join('/');
  if(key!==nextKey){nextKey=key;nextAt=0}
  const list=S.board.list(),edge=low?[]:Ground.front(S.view),night=time==='night';
  // 灯りのついた絵 → 色をつけた絵 → 縁の森 → 地面 → 人。夜の地面は、灯りの一覧がそろってから焼く。
  const len=list.length*2+edge.length;
  while(nextAt<len){
   const n=nextAt++,o=list[n%list.length];
   if(n>=list.length*2)fresh.push(Art.tone(edge[n-list.length*2].p.img,time,0));
   else{
    const e=Art.base(o.k,o.s,facing(o,S.view),night,low&&Art.canLow(Specs.of[o.k]));
    if(n>=list.length){
     const p=View.project(o.ci,o.cj,S.view),l=objLevel(o,p.x,p.y,S.view,time),back=Specs.of[o.k].seat&&Art.back(o.k,o.s,facing(o,S.view));
     fresh.push(Art.tint(e,time,l));if(back)fresh.push(Art.tint(back,time,l))
    }
   }
   if(performance.now()-t0>budget)return false
  }
  if(!Ground.ahead(camera(S.view),S.view,time,budget,fresh))return false;
  for(const img of shown){for(const l of night?[0,3]:[0])fresh.push(Art.tone(img,time,l));shown.delete(img);if(performance.now()-t0>budget)return false}
  return true
 }
 const camera=v=>{const c=View.project(S.cam.i,S.cam.j,v);return {x:c.x,y:c.y,w:W,h:Hh}};
 return {S,MODES,perf,init,use,resize,zoom,setScale,fitScale,pan,turn,toWorld,toPixel,toScreen,render,pick,rank,cellRank,cover,camera,fit,steps,clamp,warm,ahead,
  get size(){return [W,Hh]},get streaks(){return reflections(S.view).length}}
})();
