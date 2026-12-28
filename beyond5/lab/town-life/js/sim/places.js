/* 施設と場所。盤面から「使える場所」の一覧と、マスごとの景観を作る。
   中身は盤面だけで決まる。編集されたら次に使うときに作り直すので、保存はしない。

   場所（spot）の形
    key   予約の名前。施設は「物の番号＋用途」、立つ場所は「c＋マス番号」。同じ名前の枠は、街全体で一つだけ
    use   in＝中に入る　sit＝座る　stand＝立つ
    a     そこへ入る・座るために立つマス（いくつかあれば近いほうを使う）
    cap   同時に使える人数
    seat  並んだ席の何番目か（正面を見て左から 0、1…）。mates は、同じ物のほかの席の予約名
   並んだ席は、一席を一つの場所として扱う。予約も着席も一人ずつなので、片方が立っても、もう片方は変わらない。 */
const Places=(()=>{
 'use strict';
 const {min,max,abs,hypot,exp,floor:F}=Math,DI=[1,0,-1,0],DJ=[0,1,0,-1],key=Board.key;
 const seatKey=(o,n)=>o+'b'+(n||'');
 // 座った物が、座ったときと同じ場所・同じ向きにあるかを確かめる印。
 const stand=o=>key(o.i,o.j)*4+o.f;
 // 席 n の中心。物の中心から、横並びの向きへずらす。正面を見て左から数える。
 function seatAt(o,n){const c=Specs.of[o.k].seat||1,u=(n-(c-1)/2)*(Specs.of[o.k].W/c);return o.f===0?[o.ci,o.cj-u]:o.f===1?[o.ci+u,o.cj]:o.f===2?[o.ci,o.cj+u]:[o.ci-u,o.cj]}

 // ---- 景観。物がまわりへ与える印象を、マスごとに足し合わせる。[種類, 強さ, 届く距離]
 const AURA={
  flower:[['flower',.8,4]],pot:[['flower',.45,3]],garden:[['flower',1.6,6]],hedge:[['flower',.15,2],['tree',.1,2]],fruit:[['tree',.6,4],['flower',.2,3]],
  tree:[['tree',.7,4]],pine:[['tree',.5,4]],rock:[['tree',.1,2]],lamp:[['lamp',1,5]],lantern:[['lamp',.7,3]],
  fountain:[['sight',1,6],['bustle',.5,7]],statue:[['sight',.8,5]],well:[['sight',.35,3]],church:[['sight',.5,7]],clock:[['sight',.7,7]],windmill:[['sight',.6,7]],lighthouse:[['sight',.7,7]],castle:[['sight',.8,9]],manor:[['sight',.5,7]],ship:[['sight',.7,7]],flag:[['sight',.15,3]],
  stall:[['bustle',.8,7],['food',.6,7]],diner:[['bustle',.7,7],['food',1,8]],inn:[['bustle',.6,7],['food',.8,8]],tavern:[['bustle',.6,7],['food',.7,8],['lamp',.6,5]],tea:[['food',.7,7]],bakery:[['bustle',.5,6],['food',.7,7]],
  store:[['bustle',.6,6]],florist:[['bustle',.3,5],['flower',.7,5]],smithy:[['bustle',.6,6]],workshop:[['bustle',.4,6]],hall:[['bustle',.4,7]],warehouse:[['bustle',.4,7]],crane:[['bustle',.3,5]],
  hearth:[['fire',1,6],['food',1,7],['lamp',1,6],['bustle',.3,5]],fire:[['fire',1,6],['lamp',1,6]],table:[['food',.1,2]]
 };
 const hash=s=>{let h=2166136261;for(let n=0;n<s.length;n++)h=Math.imul(h^s.charCodeAt(n),16777619);return h>>>0};
 const NAMES=['flower','tree','lamp','sight','bustle','food','fire'];
 function moods(b){
  const m={};for(const n of NAMES)m[n]=new Float32Array(4096);
  for(const o of b.objects.values()){
   const l=AURA[o.k];if(!l)continue;
   for(const [n,p,r] of l){
    const M=m[n],i0=max(-8,F(o.i-r)),i1=min(55,o.i+o.w-1+r),j0=max(-10,F(o.j-r)),j1=min(53,o.j+o.h-1+r);
    for(let j=j0;j<=j1;j++){
     const y=j<o.j?o.j-j:max(0,j-o.j-o.h+1);
     for(let i=i0;i<=i1;i++){const x=i<o.i?o.i-i:max(0,i-o.i-o.w+1),d=x>y?x+y*.4:y+x*.4;if(d<=r)M[key(i,j)]+=p*(1-d/(r+1))}
    }
   }
  }
  // 重ねるほど良くなるが、伸びはだんだん小さくなる（0〜1）。
  for(const n of NAMES){const M=m[n],k=n==='flower'?.75:n==='tree'?.55:n==='bustle'?.6:1;for(let a=0;a<4096;a++)if(M[a])M[a]=1-exp(-M[a]*k)}
  return m
 }
 // 水辺。橋や桟橋を架けたときだけ変わる。
 function shores(b){
  const M=new Float32Array(4096);
  for(let a=0;a<4096;a++){
   if(!b.wet[a]||b.floor[a]>=4)continue;const x=a&63,y=a>>6;
   for(let q=-3;q<=3;q++)for(let p=-3;p<=3;p++){const X=x+p,Y=y+q;if(X<0||Y<0||X>63||Y>63)continue;const d=max(abs(p),abs(q)),v=d<=1?1:d===2?.66:.33,c=Y*64+X;if(v>M[c])M[c]=v}
  }
  return M
 }
 // そのマスの景観を、名前つきでまとめる。
 function mood(P,a){
  const m=P.mood,bustle=m.bustle[a];
  return {water:P.water[a],flower:m.flower[a],tree:m.tree[a],lamp:m.lamp[a],sight:m.sight[a],bustle,food:m.food[a],fire:m.fire[a],quiet:max(0,1-bustle*1.8)}
 }

 // ---- 使える場所の一覧
 function build(b){
  const main=b.field(24,23).dist,ok=(i,j)=>b.inside(i,j)&&main[key(i,j)]<65535;
  const P={version:b.version,spots:new Map(),seat:[],eat:[],take:[],shop:[],visit:[],room:[],view:[],talk:[],fish:[],road:[],posts:new Map(),mood:moods(b),ok};
  if(!b.shoreAt||b.shoreAt.floor!==b.floor.join()){b.shoreAt={floor:b.floor.join(),map:shores(b)}}P.water=b.shoreAt.map;
  const add=(list,s)=>{const old=P.spots.get(s.key);if(old)s=old;else{s.m=mood(P,s.a.length?key(...s.a[0]):0);s.n??=hash(s.key);s.f??=s.use!=='stand'?s.key:s.o?'o'+s.o:'r'+(key(...s.a[0])>>8)*16+','+((key(...s.a[0])&63)>>2);P.spots.set(s.key,s)}list?.push(s);return s};
  const cell=(i,j,o,more)=>({key:'c'+key(i,j),o,use:'stand',a:[[i,j]],cap:1,...more});
  P.add=add;P.cell=cell;
  const all=b.list(),food=[];
  for(const o of all){
   const c=Specs.of[o.k],r=c.role,doors=b.doors(o).filter(d=>ok(...d));
   if(!r)continue;
   const inn=(u,cap,more)=>({key:o.id+u,o:o.id,use:'in',a:doors,cap,...more});
   if(r.eat||r.take)food.push({o,open:(r.eat||r.take).open,style:r.eat?.style||'take'});
   if(o.k==='stall'){
    // 露店の客は、店先の二列に立つ。
    if(!doors.length)continue;
    const l=[];for(const [i,j] of b.doors(o))for(const [p,q] of [[0,0],[DI[o.f],DJ[o.f]]])if(ok(i+p,j+q)&&l.length<r.shop.n)l.push(add(null,cell(i+p,j+q,o.id,{dir:(o.f+2)&3})));
    for(const s of l){P.shop.push({...s,open:r.shop.open,style:'stall',o:o.id});P.take.push({...s,open:r.take.open,o:o.id})}continue
   }
   if(!doors.length)continue;
   if(r.beds||r.live)add(null,inn('h',99));
   if(r.rooms)add(P.room,inn('r',99,{rooms:r.rooms}));
   if(r.work&&c.doors.length)add(null,inn('w',r.work.n+1));
   if(r.eat?.n)add(P.eat,inn('e',r.eat.n,{open:r.eat.open,style:r.eat.style}));
   if(r.take)add(P.take,inn('t',r.take.n,{open:r.take.open}));
   if(r.shop)add(P.shop,inn('s',r.shop.n,{open:r.shop.open,style:o.k}));
   if(r.visit)add(P.visit,inn('v',r.visit.n,{open:r.visit.open}));
   if(['hall','manor','castle'].includes(o.k))add(null,inn('m',99))
  }
  // 座席。卓に向いた席は、近くの食堂や露店の屋外席になる。焚き火のまわりの席も食卓になる。
  for(const o of all){
   const c=Specs.of[o.k];if(!c.seat)continue;
   const a=b.approach(o).filter(e=>ok(...e));if(!a.length)continue;
   const t=b.obj(...b.front(o,0))||b.obj(...b.front(o,c.W-1)),table=!!(t&&Specs.of[t.k].table);
   let best=null,far=table?10:5.5;
   for(const f of food){if(!table&&f.style!=='fire')continue;const d=hypot(max(0,abs(f.o.ci-o.ci)-f.o.w/2),max(0,abs(f.o.cj-o.cj)-f.o.h/2));if(d<far){far=d;best=f}}
   // 並んだ席は、近いほうの足場から座る。そこがふさがっていれば、反対の端から入って横へずれる。
   // 親しみ（f）と好みのゆらぎ（n）は物ごとに一つ。席が二つあるだけで、二倍選ばれやすくなることを防ぐ。
   const keys=Array.from({length:c.seat},(_,n)=>seatKey(o.id,n));
   for(let n=0;n<c.seat;n++){
    const at=seatAt(o,n),side=c.seat>1?a.filter(e=>hypot(e[0]-at[0],e[1]-at[1])<1.2):a;
    const s={key:keys[n],o:o.id,use:'sit',a:side.length?side:a,cap:1,soft:c.soft||0,table,f:keys[0],n:hash(keys[0])};
    if(c.seat>1){s.seat=n;s.mates=keys.filter(k=>k!==keys[n])}
    if(best){s.by=best.o.id;s.open=best.open;s.style=best.style}
    add(P.seat,s);if(best)P.eat.push(s)
   }
  }
  // 立って過ごす場所。水辺・見どころ・広場・道。
  for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++){
   if(!ok(i,j))continue;const f=b.floorAt(i,j),mark=(i*7+j*13&1023)%3;
   let wet=-1;for(let d=0;d<4;d++)if(b.waterAt(i+DI[d],j+DJ[d])&&b.floorAt(i+DI[d],j+DJ[d])<4&&!b.obj(i+DI[d],j+DJ[d])){wet=d;break}
   if(wet>=0&&f<6&&!b.road(i,j)&&mark<2){const s=add(P.view,cell(i,j,0,{dir:wet}));if(mark===0||f===4)P.fish.push(s)}
   if(f===3)P.talk.push(add(null,cell(i,j,0)));
   if((f===1||f===2||f===5||b.road(i,j))&&mark===0)P.road.push(add(null,cell(i,j,0)))
  }
  for(const o of all)if(['fountain','statue','well','garden','flower','hearth','fire'].includes(o.k)){
   const l=b.around(o);for(let n=0;n<l.length;n+=o.k==='flower'?2:1){const [i,j]=l[n];if(ok(i,j))add(P.view,cell(i,j,o.id,{dir:facing(i,j,o)}))}
  }
  // 広場がまだない街では、焚き火と街道のまわりが集まる場所になる。
  if(P.talk.length<6)for(const o of all)if(['hearth','fire','well'].includes(o.k))for(const [i,j] of b.around({i:o.i-1,j:o.j-1,w:o.w+2,h:o.h+2}))if(ok(i,j))P.talk.push(add(null,cell(i,j,0)));
  P.food=food;
  // 何度も同じ一覧に入ったものを除く。
  for(const n of ['view','talk','road','fish'])P[n]=[...new Set(P[n])];
  return P
 }
 // (i,j) から物を見る向き。
 function facing(i,j,o){const x=o.ci-i,y=o.cj-j;return abs(x)/o.w>abs(y)/o.h?(x>0?0:2):y>0?1:3}
 const of=b=>b.places?.version===b.version?b.places:(b.places=build(b));

 // ---- 屋外の持ち場。職場の近くで、その仕事の人が立つ場所。
 // [目印になる物, 届く距離, しぐさ]
 const YARD={
  field:[[['wheat','veg'],16,'gather'],[['fruit','garden'],12,'gather']],
  garden:[[['garden','flower','pot'],9,'gather']],
  craft:[[['woodpile'],7,'chop'],[['crate','barrel','cargo','workshop','smithy','sawmill','table'],6,'work']],
  wood:[[['pine','tree'],15,'chop'],[['woodpile'],8,'chop']],
  dock:[[['cargo','crane','crate','barrel'],14,'carry']],
  sea:[[['boat'],16,'net'],[['barrel','crate'],8,'work']],
  store:[[['crate','barrel','pot','sign'],3,'work']],
  cook:[[['hearth'],2,'work'],[['table','plank','folding'],6,'serve']],serve:[[['table','plank','folding'],6,'serve']],desk:[[['desk'],2,'work']],mill:[[['windmill'],2,'work'],[['wheat'],10,'gather']]
 };
 function posts(b,o,yard){
  const P=of(b),id=o.id+yard;let l=P.posts.get(id);if(l)return l;
  l=[];const seen=new Set(),push=(i,j,more)=>{const k=key(i,j);if(seen.has(k)||!P.ok(i,j)||b.road(i,j)&&yard!=='store')return;seen.add(k);l.push({...P.add(null,P.cell(i,j,0)),...more})};
  for(const [kinds,far,act] of YARD[yard]||[])for(const e of b.list()){
   if(!kinds.includes(e.k))continue;
   const d=max(0,abs(e.ci-o.ci)-(e.w+o.w)/2)+max(0,abs(e.cj-o.cj)-(e.h+o.h)/2);if(d>far)continue;
   for(const [i,j] of b.around(e))push(i,j,{dir:facing(i,j,e),act,d})
  }
  // 店先。入口の左右に、外を向いて立つ。
  if(['store','mill','craft','serve'].includes(yard)||yard==='cook'&&o.k!=='hearth')for(const [i,j] of b.doors(o))for(const s of [-1,1]){const p=i+(o.f&1?s:0),q=j+(o.f&1?0:s);if(P.ok(p,q))push(p,q,{dir:o.f,act:yard==='mill'||yard==='craft'?'work':'serve',d:0,front:true})}
  if(o.k==='stall'){
   // 露店の売り手は、台の横に立つ。
   l=[];seen.clear();for(const [i,j] of b.around(o)){const [x,y]=[i-o.ci,j-o.cj],side=o.f&1?abs(x)>o.w/2:abs(y)>o.h/2;if(side)push(i,j,{dir:o.f,act:'serve',d:0,front:true})}
   if(!l.length)for(const [i,j] of b.around(o))push(i,j,{dir:o.f,act:'serve',d:0,front:true})
  }
  l.sort((p,q)=>p.d-q.d);P.posts.set(id,l);return l
 }
 return {of,posts,facing,mood,AURA,seatKey,seatAt,stand}
})();
