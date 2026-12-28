/* 住民の動き。位置も向きも世界座標で持つので、カメラを回しても歩く道筋や座る椅子は変わらない。
   行き先ごとの経路の場（Board.field）を全員で使い回し、一度の更新で新しく作る場の数に上限を置く。 */
const Folk=(()=>{
 'use strict';
 const {floor:F,round:R,min,max,abs,hypot,sin,cos,PI}=Math;
 const DI=[1,0,-1,0],DJ=[0,1,0,-1];
 let board=null,list=[],places=null,seed=7,want=0,walkShare=.6,quota=0,gathering=false;
 const perf={ms:0,waiting:0};
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const pickOf=a=>a[F(rand()*a.length)];

 // 座席へ近づけるマス。正面と両脇。背もたれの後ろからは座らない。
 function approach(b,o){
  const c=Specs.of[o.k],r=[];
  for(let n=0;n<c.W;n++)r.push(b.front(o,n));
  // 両脇
  if(o.f&1){r.push([o.i-1,o.j],[o.i+o.w,o.j])}else r.push([o.i,o.j-1],[o.i,o.j+o.h]);
  return r.filter(([i,j])=>b.open(i,j))
 }
 // 戸口の位置（世界座標）。建物の部品表に書いた扉から求める。
 const doorCache=new Map();
 function doorAt(o,n){
  const c=Specs.of[o.k];
  if(!c.kit){const [i,j]=board.front(o,c.doors[n]);return {i:i-DI[o.f]*.7,j:j-DJ[o.f]*.7}}
  let l=doorCache.get(o.k);
  if(!l){l=Kit.bake(c.draw,{view:0}).marks.filter(m=>m.kind==='door'&&m.d===0).map(m=>m.at);doorCache.set(o.k,l)}
  // 入口の前のマスにいちばん近い扉。城のように門の内側にしか扉がなければ、敷地の縁で中へ消える。
  const [i,j]=board.front(o,c.doors[n]);let best={i:i-DI[o.f]*.6,j:j-DJ[o.f]*.6},d=2.3;
  for(const m of l){const [u,v]=View.spin(m[0],m[1],o.f),a=o.ci+u/16,b=o.cj+v/16,e=hypot(a-i,b-j);if(e<d){d=e;best={i:a,j:b}}}
  return best
 }

 // 行ける場所の一覧。街が変わったら作り直す。
 function survey(){
  const b=board,f=b.field(b.size&&24,23),ok=(i,j)=>b.inside(i,j)&&f.dist[Board.key(i,j)]<65535;
  const p={version:b.version,seats:[],homes:[],shops:[],stalls:[],plaza:[],pier:[],river:[],road:[],farm:[],view:[]};
  for(const o of b.list()){
   const c=Specs.of[o.k];
   if(c.seat){const a=approach(b,o).filter(([i,j])=>ok(i,j));if(a.length)p.seats.push({o,a})}
   b.doors(o).forEach(([i,j],n)=>{
    if(!ok(i,j))return;const e={o,n,i,j};
    if(o.k==='stall')p.stalls.push(e);else if(c.cat==='家'||c.cat==='開拓')p.homes.push(e);else p.shops.push(e)
   });
   if(c.cat==='農'||o.k==='fruit')for(let n=0;n<c.W;n++){const [i,j]=b.front(o,n);if(ok(i,j))p.farm.push([i,j])}
   if(['fountain','statue','well','flower','garden','hearth','fire'].includes(o.k))for(let f=0;f<4;f++){const q=b.front({...o,f},F((f&1?o.w:o.h)/2));if(ok(...q))p.view.push({i:q[0],j:q[1],o})}
  }
  for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++){
   if(!ok(i,j))continue;const t=b.floorAt(i,j);
   if(t===3)p.plaza.push([i,j]);else if(t===4)p.pier.push([i,j]);else if(t===2||t===5)p.road.push([i,j]);
   else if(b.road(i,j)&&(i+j)%3===0)p.road.push([i,j]);
   else if(!t&&[[1,0],[-1,0]].some(([d,e])=>b.waterAt(i+d,j+e)===1)&&j>16&&j<40&&i>=16)p.river.push([i,j])
  }
  if(!p.plaza.length)for(let j=18;j<23;j++)for(let i=21;i<27;i++)if(ok(i,j))p.plaza.push([i,j]);
  p.ok=ok;places=p
 }

 function spawn(n){
  const c=Looks.person(n),f={id:n,who:c.id,name:c.name,job:c.job,hero:!!c.hero,dir:F(rand()*4),act:'idle',face:null,state:'think',timer:rand()*4,
   ox:(rand()-.5)*.5,oy:(rand()-.5)*.5,speed:1.5+rand()*.6,hidden:false,seat:null,rank:undefined,near:0,sit:rand()*.6+.4};
  const at=pickOf(rand()<.6&&places.plaza.length?places.plaza:places.road.length?places.road:places.plaza);
  f.ci=at[0];f.cj=at[1];f.i=f.ci+f.ox;f.j=f.cj+f.oy;return f
 }
 function use(b,n){
  board=b;list=[];gathering=false;survey();want=n;fill();
  // 街道を行き来する荷馬車
  if(b.stage!=='A'||true)list.push({id:900,who:2,name:'荷馬車',job:'街道を行き来する荷',cart:true,dir:0,act:'walk',i:b.i0+1,j:23.5,state:'cart',timer:0,speed:1.25});
  for(const f of list)if(!f.cart&&rand()<.5)think(f,true)
 }
 function fill(){
  const people=list.filter(f=>!f.cart),carts=list.filter(f=>f.cart);
  while(people.length>want)leave(people.pop());
  while(people.length<want)people.push(spawn(people.length));
  list=[...people,...carts]
 }
 function leave(f){if(f.seat){f.seat.sitter=null;f.seat=null}f.goal=null}
 function setCount(n){want=n;fill()}

 // ---- 次にすることを決める
 function go(f,i,j,then){f.goal=[i,j];f.then=then;f.state='walk';f.face=null;f.act='idle';f.stuck=0}
 function think(f,first){
  const p=places,night=Scene.S.time==='night',r=rand();
  if(gathering&&p.plaza.length){const c=p.plaza[(f.id*7)%p.plaza.length];go(f,c[0],c[1],'cheer');return}
  if(!first&&rand()>walkShare){f.state='rest';f.act='idle';f.face=rand()<.4?'down':null;f.timer=2+rand()*6;return}
  // 夜は、家や宿に入る人が増える。
  if(night&&r<.42){const h=pickOf(rand()<.6&&p.homes.length?p.homes:p.shops.length?p.shops:p.homes);if(h){go(f,h.i,h.j,{enter:h,stay:18+rand()*22});return}}
  const roll=rand();
  if(roll<.34){
   const free=p.seats.filter(s=>!s.o.sitter&&!s.o.booked);
   if(free.length){const s=pickOf(free),a=pickOf(s.a);s.o.booked=f;f.book=s.o;go(f,a[0],a[1],{sit:s.o});return}
  }
  if(roll<.52&&p.shops.length){const h=pickOf(p.shops);go(f,h.i,h.j,{enter:h,stay:4+rand()*8});return}
  if(roll<.60&&p.homes.length){const h=pickOf(p.homes);go(f,h.i,h.j,{enter:h,stay:5+rand()*9});return}
  if(roll<.70&&p.stalls.length){const h=pickOf(p.stalls);go(f,h.i,h.j,{look:h.o,stay:3+rand()*5});return}
  if(roll<.76&&p.view.length){const h=pickOf(p.view);go(f,h.i,h.j,{look:h.o,stay:3+rand()*5});return}
  if(roll<.80&&p.farm.length){const c=pickOf(p.farm);go(f,c[0],c[1],{work:true,stay:5+rand()*6});return}
  if(roll<.88&&p.pier.length){const c=pickOf(p.pier);go(f,c[0],c[1],{gaze:true,stay:4+rand()*7});return}
  if(roll<.93&&p.river.length){const c=pickOf(p.river);go(f,c[0],c[1],{gaze:true,stay:4+rand()*6});return}
  const c=pickOf(p.plaza.length&&rand()<.4?p.plaza:p.road.length?p.road:p.plaza);
  if(c)go(f,c[0],c[1],{stay:1+rand()*3});else{f.state='rest';f.timer=3}
 }
 const toward=(f,i,j)=>{const x=i-f.i,y=j-f.j;f.dir=abs(x)>abs(y)?(x>0?0:2):y>0?1:3};
 function release(f){if(f.book){if(f.book.booked===f)f.book.booked=null;f.book=null}if(f.seat){f.seat.sitter=null;f.seat=null}f.rank=undefined;f.near=0}

 function arrive(f){
  const t=f.then||{};f.goal=null;f.then=null;f.act='idle';
  if(t==='cheer'){f.state='rest';f.act='greet';f.face='down';f.timer=6+rand()*8;return}
  f.timer=t.stay??2;
  if(t.sit){
   const o=t.sit;
   if(o.sitter||!board.objects.has(o.id)){release(f);f.state='rest';f.timer=1;return}
   f.state='seat-in';f.from={i:f.i,j:f.j};f.to={i:o.ci,j:o.cj};f.k=0;f.target=o;toward(f,o.ci,o.cj);return
  }
  if(t.enter){
   const h=t.enter;if(!board.objects.has(h.o.id)){f.state='rest';return}
   f.state='enter';f.from={i:f.i,j:f.j};f.to=doorAt(h.o,h.n);f.k=0;f.house=h;f.stay=t.stay;f.dir=(h.o.f+2)&3;return
  }
  f.state='rest';
  if(t.look){toward(f,t.look.ci,t.look.cj);f.act=rand()<.25?'greet':'idle'}
  else if(t.work)f.act='gather';
  else if(t.gaze){
   // 水のある方を向く。
   const d=[0,1,2,3].find(d=>board.waterAt(f.ci+DI[d],f.cj+DJ[d])&&board.floorAt(f.ci+DI[d],f.cj+DJ[d])<4);if(d!==undefined)f.dir=d
  }else f.face=rand()<.4?'down':null
 }
 function shift(f,dt,time){
  f.k=min(1,f.k+dt/time);f.i=f.from.i+(f.to.i-f.from.i)*f.k;f.j=f.from.j+(f.to.j-f.from.j)*f.k;f.act='walk';return f.k>=1
 }
 function step(f,dt){
  switch(f.state){
   case 'think':f.timer-=dt;if(f.timer<=0)think(f);return;
   case 'rest':f.timer-=dt;if(f.timer<=0)think(f);return;
   case 'walk':return walk(f,dt);
   case 'enter':{
    // 戸口が奥を向いていれば家の後ろ、手前なら家の前に重なる。
    const h=f.house;if(!board.objects.has(h.o.id)){eject(f);return}
    f.rank=doorRank(h.o);
    if(shift(f,dt,.55)){f.hidden=true;f.state='inside';f.timer=f.stay}return}
   case 'inside':
    if(!board.objects.has(f.house.o.id)){f.hidden=false;eject(f);return}
    f.timer-=dt;if(f.timer<=0||gathering){const [i,j]=[f.house.i,f.house.j];if(!board.open(i,j)){f.timer=2;return}f.hidden=false;f.state='leave';f.from={i:f.i,j:f.j};f.to={i,j};f.k=0;f.dir=f.house.o.f}return;
   case 'leave':
    if(!board.objects.has(f.house.o.id)){eject(f);return}
    f.rank=doorRank(f.house.o);if(shift(f,dt,.55)){f.rank=undefined;f.ci=f.house.i;f.cj=f.house.j;f.house=null;think(f,true)}return;
   case 'seat-in':{
    const o=f.target;if(!board.objects.has(o.id)||o.sitter){release(f);eject(f);return}
    if(f.k>.45)f.rank=seatRank(o);
    if(shift(f,dt,.4)){
     f.back=[f.ci,f.cj];f.seat=o;o.sitter=f;o.booked=null;f.book=null;f.state='seated';f.dir=o.f;f.act='idle';f.i=o.ci;f.j=o.cj;
     const q=board.front(o,0),t=board.obj(...q);f.eating=!!(t&&Specs.of[t.k].table);f.timer=(8+rand()*18)*(.6+f.sit)
    }return}
   case 'seated':
    if(!board.objects.has(f.seat.id)){release(f);eject(f);return}
    f.timer-=dt;if(f.timer<=0||gathering){
     const a=approach(board,f.seat).filter(c=>places.ok(...c));if(!a.length){f.timer=3;return}
     const c=a.find(c=>c[0]===f.back[0]&&c[1]===f.back[1])||a[0];
     f.from={i:f.i,j:f.j};f.to={i:c[0],j:c[1]};f.k=0;f.rank=seatRank(f.seat);f.seat.sitter=null;f.seat=null;f.state='seat-out';f.ci=c[0];f.cj=c[1];toward(f,c[0],c[1])
    }return;
   case 'seat-out':if(f.k>.5)f.rank=undefined;if(shift(f,dt,.4)){f.rank=undefined;think(f,true)}return;
   case 'cart':return drive(f,dt)
  }
 }
 const objRank=o=>Scene.rank().obj.get(o.id)??0;
 const doorRank=o=>objRank(o)+(((o.f+Scene.S.view)&3)<2?.3:-.3);
 const seatRank=o=>objRank(o)+(((o.f+Scene.S.view)&3)<2?.3:-.3);
 // 足場を失った人を、いちばん近い歩けるマスへ移す。
 function eject(f){
  f.hidden=false;f.rank=undefined;f.house=null;f.goal=null;
  const i=R(f.i),j=R(f.j);let best=null,d=1e9;
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(board.open(i+x,j+y)&&places.ok(i+x,j+y)&&abs(x)+abs(y)<d){d=abs(x)+abs(y);best=[i+x,j+y]}
  best??=[24,23];f.ci=best[0];f.cj=best[1];f.i=best[0];f.j=best[1];f.state='rest';f.act='idle';f.timer=1
 }
 function walk(f,dt){
  if(!f.goal){f.state='rest';f.timer=1;return}
  const [gi,gj]=f.goal,key=Board.key(gi,gj);
  let field=board.fields.get(key);
  if(!field){if(quota<=0){perf.waiting++;f.act='idle';return}quota--;field=board.field(gi,gj)}
  f.act='walk';let left=f.speed*dt;
  for(let guard=0;guard<4&&left>0;guard++){
   const a=Board.key(f.ci,f.cj);
   const last=f.ci===gi&&f.cj===gj,d=last?-1:field.next[a];
   if(!last&&(d<0||!board.open(f.ci,f.cj))){release(f);if(!board.open(f.ci,f.cj))eject(f);else{f.goal=null;f.state='rest';f.timer=1+rand()}return}
   const exact=f.then&&(f.then.sit||f.then.enter);
   if(last){
    const x=gi+(exact?0:f.ox),y=gj+(exact?0:f.oy),e=hypot(x-f.i,y-f.j);
    if(e<=left){f.i=x;f.j=y;arrive(f);return}
    f.i+=(x-f.i)/e*left;f.j+=(y-f.j)/e*left;return
   }
   // 道の中央を避け、進む向きの左側に寄って歩く。細い所では寄りを小さくする。
   const ni=f.ci+DI[d],nj=f.cj+DJ[d],s=(d+3)&3,room=board.open(ni+DI[s],nj+DJ[s])?.2:.06;
   const x=ni+DI[s]*room+f.ox*.4,y=nj+DJ[s]*room+f.oy*.4,e=hypot(x-f.i,y-f.j);
   f.dir=d;
   if(e<=left){f.i=x;f.j=y;f.ci=ni;f.cj=nj;left-=e}else{f.i+=(x-f.i)/e*left;f.j+=(y-f.j)/e*left;left=0;
    // マスの半分を越えたら、足元のマスを移す（前後関係と通行判定に使う）。
   }
  }
 }
 function drive(f,dt){
  const b=board;
  if(f.timer>0){f.timer-=dt;f.act='idle';return}
  f.act='walk';f.i+=(f.dir===0?1:-1)*f.speed*dt;f.j=f.dir===0?23.62:23.38;
  const stop=f.dir===0?28:30;
  if(!f.rested&&abs(f.i-stop)<.05){f.rested=true;f.timer=7;return}
  if(f.dir===0&&f.i>b.i1+1||f.dir===2&&f.i<b.i0-2){f.dir=f.dir===0?2:0;f.rested=false;f.timer=4}
 }
 function update(dt){
  const t0=performance.now();perf.waiting=0;quota=4;
  if(places.version!==board.version){
   survey();
   for(const f of list){if(f.cart||f.seat||f.hidden)continue;if(!board.open(f.ci,f.cj)&&!['enter','leave','seat-in','seat-out'].includes(f.state)){release(f);eject(f)}else if(f.goal&&!places.ok(...f.goal)){release(f);f.goal=null;f.state='rest';f.timer=.5}}
  }
  for(const f of list)step(f,dt);
  perf.ms=performance.now()-t0
 }
 function gather(on=true){
  gathering=on;
  for(const f of list){if(f.cart||['enter','leave','seat-in','seat-out','inside','seated'].includes(f.state))continue;release(f);f.goal=null;f.state='think';f.timer=rand()*.8}
 }
 const placeName=o=>Specs.of[o.k].name;
 function describe(f){
  if(f.cart)return f.act==='walk'?'荷を積んで街道を進んでいます':'広場のそばで荷を下ろしています';
  switch(f.state){
   case 'walk':{const t=f.then||{};return t.enter?placeName(t.enter.o)+'へ向かっています':t.sit?placeName(t.sit)+'へ向かっています':t.look?placeName(t.look)+'を見に行きます':t==='cheer'?'広場へ集まっています':t.work?'畑へ向かっています':t.gaze?'水辺へ向かっています':'街を散歩しています'}
   case 'inside':return placeName(f.house.o)+'の中にいます';
   case 'enter':return placeName(f.house.o)+'に入ります';
   case 'leave':return placeName(f.house.o)+'から出てきました';
   case 'seated':return placeName(f.seat)+(f.eating?'で食事をしています':'で休んでいます');
   case 'seat-in':case 'seat-out':return 'いすのそばにいます'
  }
  return f.act==='gather'?'畑の手入れをしています':f.act==='greet'?'あいさつをしています':'ひと息ついています'
 }
 return {use,update,gather,describe,setCount,approach,doorAt,perf,
  get list(){return list},get count(){return want},get gathering(){return gathering},get places(){return places},
  get share(){return walkShare},set share(n){walkShare=n}}
})();
