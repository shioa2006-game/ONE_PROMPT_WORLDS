/* 試験の条件。どのPCでも同じ街を測れるよう、街の段階ごとの人数・建物・飾りの数をここで決める。
   街は A・B・C・L の見本を土台に、建物を足し引きし、飾りを散らして作る。乱数の種は固定なので、毎回同じ街になる。
   folk は定住する人、guests は来訪者の上限。life だけは飾りを散らさず、見本の配置のまま使う。 */
const Scenes=(()=>{
 'use strict';
 const {floor:F,round:R,hypot}=Math;
 const of={
  life:{name:'川と港の見本町',base:'L',folk:50,guests:20},
  A:{name:'開拓集落',base:'A',folk:8,guests:4},B:{name:'小さな港町',base:'B',folk:42,guests:15},C:{name:'港湾都市',base:'C',folk:84,guests:35},
  camp:{name:'開拓初期',base:'A',folk:4,guests:5,houses:5,deco:30},
  village:{name:'村',base:'A',folk:15,guests:10,houses:15,deco:150},
  town:{name:'町',base:'B',folk:30,guests:15,houses:30,deco:300},
  port:{name:'目標の港町',base:'B',folk:50,guests:20,houses:45,deco:500},
  heavy:{name:'高負荷',base:'C',folk:75,guests:30,houses:60,deco:1000},
  limit:{name:'限界',base:'C',folk:100,guests:50,houses:80,deco:2000}
 };
 const people=s=>(s.folk||0)+(s.guests||0);
 const RING=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
 const near=o=>hypot(o.ci-24,o.cj-23);

 // 入口や椅子に、街道から歩いて行けなくなった所がいくつあるか。飾りとして散らした椅子（deco）は数えない。
 function shut(b){
  const f=b.field(24,23),ok=(i,j)=>b.inside(i,j)&&f.dist[Board.key(i,j)]<65535;let n=0;
  for(const o of b.list()){for(const [i,j] of b.doors(o))if(b.inside(i,j)&&!ok(i,j))n++;if(Specs.of[o.k].seat&&!o.deco&&!b.approach(o).some(c=>ok(...c)))n++}
  return n
 }
 // 主要な建物の数を合わせる。減らすときは中心から遠い順。増やすときは中心に近い空き地へ。
 // まずまわり一周が空いた場所に建て、足りなければ、どの入口もふさがない場所を探す。
 function houses(b,want){
  const l=b.list().filter(o=>Towns.main(o)&&o.k!=='royal').sort((p,q)=>near(q)-near(p));
  let n=Towns.count(b);
  while(n>want&&l.length){b.take(l.shift());n--}
  if(n>=want)return;
  const spots=[];for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++)spots.push([i,j]);
  spots.sort((p,q)=>hypot(p[0]-24,p[1]-23)-hypot(q[0]-24,q[1]-23));
  for(const tight of [false,true])for(const [i,j] of spots){
   if(n>=want)return;
   const o=b.shape('cottage',i,j,(n*3+1)&3,n%3);let ok=!b.refuse(o);
   if(!tight)for(let y=o.j-1;ok&&y<=o.j+o.h;y++)for(let x=o.i-1;x<=o.i+o.w;x++)if(!b.open(x,y)){ok=false;break}
   if(!ok)continue;
   b.put(o,true);if(shut(b))b.take(o);else n++
  }
 }
 // 飾りを散らす。まずは近くの道を断たない場所へ。足りなければ、どの入口と椅子へも行けるまま置ける場所を埋める。
 function dress(b,want){
  const keep=new Set(),free=[],later=[],KIND=['flower','pot','lamp','fence','hedge','chair','barrel','sign'];
  for(const o of b.list()){
   for(const [i,j] of b.doors(o))keep.add(i+','+j);
   if(Specs.of[o.k].seat)for(const [i,j] of b.approach(o))keep.add(i+','+j)
  }
  for(let j=b.j0;j<b.j1;j++)for(let i=b.i0;i<b.i1;i++)if(b.open(i,j)&&!b.floorAt(i,j)&&!b.road(i,j)&&!b.waterAt(i,j)&&!keep.has(i+','+j))free.push([i,j]);
  let s=9,n=0;const rnd=()=>((s=Math.imul(s,1103515245)+12345>>>0)/4294967296);
  // 置いても、まわりの歩けるマスどうしがつながったままか。
  const safe=(i,j)=>{
   const on=RING.map(([x,y])=>b.open(i+x,j+y));let groups=0,all=true;
   for(let k=0;k<8;k++){if(!on[k])all=false;if(on[k]&&!on[(k+7)&7]){let has=false;for(let m=k,c=0;c<8&&on[m];m=(m+1)&7,c++)if(!(m&1))has=true;if(has)groups++}}
   return all||groups<=1
  };
  const put=([i,j])=>{const o=b.shape(KIND[n%8],i,j,F(rnd()*4),0);if(!b.refuse(o)){o.deco=true;b.put(o,true);n++}};
  while(n<want&&free.length){const c=free.splice(F(rnd()*free.length),1)[0];if(safe(...c))put(c);else later.push(c)}
  while(n<want&&later.length){const m=n;put(later.shift());if(n>m&&shut(b)){const o=b.list().at(-1);b.take(o);n--}}
  return n
 }
 function make(key,size=64){
  const s=of[key],b=Towns.make(s.base,size);
  if(s.houses!==undefined)houses(b,s.houses);
  b.deco=s.deco?dress(b,s.deco):0;
  b.undoing.length=0;b.version++;b.fields.clear();return b
 }
 // 計算を始めた状態の街。朝4時から、指定した日の指定した時刻まで、実際に進めてから渡す。
 function town(key,size=64,{seed=1,len=10,hour=7.5,day=1,auto}={}){
  const s=of[key];
  const t=Town.make(make(key,size),{seed,len,pop:s.folk,guests:s.guests||0,hour:Math.max(4,day>1?23.9:hour)});
  if(day>1)t.until(Clock.at(day,hour));if(auto)Object.assign(t.auto,auto);return t
 }
 // アドレスで書かれた条件。段階を土台に、書かれた項目だけを差し替える。
 function fromURL(q){
  const base=of[q.get('town')]?q.get('town'):of[q.get('stage')]?q.get('stage'):'life',num=k=>q.get(k)!==null&&q.get(k)!==''&&+q.get(k)>=0?R(+q.get(k)):null;
  const p=num('people'),v=num('guests'),h=num('houses'),d=num('deco');
  if(p===null&&v===null&&h===null&&d===null)return base;
  const s=of.url={...of[base],name:of[base].name+'（条件を変更）'};
  if(p!==null)s.folk=Math.min(150,p);if(v!==null)s.guests=Math.min(80,v);
  if(h!==null)s.houses=h;if(d!==null)s.deco=d;
  return 'url'
 }
 return {of,people,make,town,shut,fromURL,STEPS:['life','camp','village','town','port','heavy','limit']}
})();
