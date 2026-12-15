// node beyond5/tools/styles.cjs [日数] [--json]
// 4つの遊び方（A 宿泊・B 食事と席・C 景観と採取・D 素材の購入）と、放置・資金切れからの立て直しを
// 実際のゲームロジックで早回しし、日ごとの所持金・評判・作り方・発見の間隔を表にする。
// 方針は「プレイヤーがしそうなこと」を単純な規則にしたもの。最適解ではない。
'use strict';
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({});
for(const file of ['../js/core/terrain.js','../js/core/map.js','../js/core/company.js','../js/core/craft.js','../js/core/wilds.js',
 '../js/core/trade.js','../js/core/camp.js','../js/ui/talk.js']){
 vm.runInContext(readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}
const {Camp,Ground,Craft,Wilds,Trade}=vm.runInContext('({Camp,Ground,Craft,Wilds,Trade})',context);
const {make,key,I,J,area,door,seat,tent}=Ground;
const days=+process.argv[2]||7;
const asJson=process.argv.includes('--json');

// 置ける場所を、目印（既定は調理用焚き火）に近い順に探す。街道と川は check が弾く。
function place(w,k,near,{radius=12,rot=[0,1,2,3],s=0}={}){
 if(!Craft.price(w.s,k))return null;
 if(Object.keys(Craft.lacking(w.s,Craft.price(w.s,k))).length)return null;
 const c=near||{i:24,j:19};
 const cells=[];
 for(let j=c.j-radius;j<=c.j+radius;j++)for(let i=c.i-radius;i<=c.i+radius;i++){
  if(i<1||j<1||i>46||j>46)continue;
  cells.push([i,j,Math.hypot(i-c.i,(j-c.j)*1.2)]);
 }
 cells.sort((a,b)=>a[2]-b[2]);
 const turns=Ground.turns(k);
 const before=blocked(w);
 for(const [i,j] of cells){
  for(const r of rot.filter(r=>r<turns)){
   const p=make(k,i,j,r,s);
   if(w.check(p))continue;
   if(w.put(p)!=='')continue;
   // 入口や席に人が届かなくなる置き方は、プレイヤーも警告を見て直す。ここでは置き直す。
   if(blocked(w)>before){w.remove(w.b.objects.get(p.id)||p);continue}
   return p;
  }
 }
 return null
}
// 届かない入口・席の数。
function blocked(w){
 const b=w.b,from=w.fire?door(w.fire):null;
 let n=0;
 for(const p of b.list()){
  if(tent(p.k)&&!b.reach(door(p)))n++;
  else if(from!==null&&seat(p.k)&&b.seatPoint(p,from)===undefined)n++;
 }
 return n
}
const count=(w,k)=>w.b.list().filter(p=>p.k===k).length;
const seats=w=>w.b.list().filter(p=>seat(p.k)).length;
const beds=w=>w.b.list().filter(p=>tent(p.k)&&p.k!=='royal').length;
function mark(w,kind,n){
 const s=w.s,wagon=w.b.find('wagon'),at={x:wagon.x,y:wagon.y};
 let list;
 if(kind==='bloom')list=Ground.wildflowers.filter(p=>Wilds.blooming(s,w.b,p)).map(p=>({x:p,d:Math.hypot(Ground.point(p.i,p.j).x-at.x,Ground.point(p.i,p.j).y-at.y)}));
 else list=w.b.list().filter(p=>Wilds.wild(p)&&p.k===kind).map(p=>({x:p,d:Math.hypot(p.x-at.x,p.y-at.y)}));
 list.sort((a,b)=>a.d-b.d);
 let added=0;
 for(const {x} of list){
  if(added>=n)break;
  if(Wilds.marked(s,x))continue;
  if(!Wilds.mark(w,x,true))added++;
 }
 return added
}
function pending(w,kind){return w.s.marks.filter(m=>m.kind===kind).length}
// テオがいれば、足りない素材を買う。
function shop(w,want){
 if(!Trade.theo(w)||!w.s.shop)return;
 for(const [g,n] of Object.entries(want)){
  const need=n-w.s.stock[g];
  for(let k=0;k<need;k++)if(Trade.buy(w,g,1))break;
 }
}
function sellExtra(w,keep){
 if(!Trade.theo(w)||!w.s.shop)return;
 for(const [g,n] of Object.entries(keep)){
  while(w.s.stock[g]>n&&!Trade.sell(w,g,1)){}
 }
}
function caravan(w,buy,reserve=40){
 const s=w.s;
 if(s.trip||!s.open)return;
 const h=Camp.hour(s.time);if(h<6||h>13)return;
 const list={};
 for(const [g,n] of Object.entries(buy)){const need=n-s.stock[g];if(need>0)list[g]=need}
 if(!Object.keys(list).length)return;
 let q=Trade.quote(list);
 while(q.cost>s.cash-reserve&&Object.keys(list).length){
  const g=Object.keys(list).sort((a,b)=>list[b]-list[a])[0];
  if(--list[g]<=0)delete list[g];
  q=Trade.quote(list)
 }
 if(q.load>0)Trade.order(w,list,{});
}
function mill(w,lumber){
 const s=w.s,q=Trade.recipe(w);
 if(s.stock.lumber<lumber&&s.stock.timber>=q.timber&&!s.make)s.make=Math.min(3,Math.floor(s.stock.timber/q.timber));
}
// 最初の野営地。持参品と初期素材だけで作れる範囲。
function setup(w){
 const ok=[
  place(w,'royal',{i:19,j:14}),place(w,'hearth',{i:24,j:19}),
  place(w,'log',{i:26,j:21}),place(w,'log',{i:22,j:21}),place(w,'folding',{i:24,j:21}),
  place(w,'crew',{i:16,j:18}),place(w,'lantern',{i:23,j:21}),place(w,'flag',{i:20,j:19})
 ];
 if(ok.slice(0,3).some(p=>!p))throw Error('初期配置に失敗');
 const e=w.openCamp();if(e)throw Error(e);
}
const policies={
 // A 宿泊：客用テントと寝床を増やす。布と鉄は買う。席は寝床の数に合わせる。
 A(w){
  const s=w.s;
  shop(w,{cloth:6,iron:1,lumber:4});
  if(beds(w)<6)place(w,'guest',{i:18,j:18},{radius:14});
  if(seats(w)<beds(w)+2)place(w,'logbench')||place(w,'log');
  if(s.recipes.includes('table')&&count(w,'table')<1)place(w,'table');
  if(s.recipes.includes('lamp')&&count(w,'lamp')<2)place(w,'lamp');
  if(s.recipes.includes('sign')&&count(w,'sign')<1)place(w,'sign',{i:24,j:22});
  caravan(w,{cloth:12,iron:2,lumber:8});
  if(pending(w,'tree')<1&&s.stock.timber<4)mark(w,'tree',2);
 },
 // B 食事と席：席と卓を増やす。原木を伐って木材に挽く。
 B(w){
  const s=w.s;
  if(pending(w,'tree')<2&&s.stock.timber<8)mark(w,'tree',2);
  mill(w,6);
  shop(w,{lumber:6});
  const want=6+2*Math.floor(s.time/96);
  if(seats(w)<want)place(w,'chair')||place(w,'bench')||place(w,'logbench')||place(w,'log');
  if(count(w,'plank')+count(w,'table')<Math.floor(seats(w)/4))place(w,'table')||place(w,'plank');
  if(s.recipes.includes('desk')&&!count(w,'desk'))place(w,'desk');
  if(s.recipes.includes('lamp')&&count(w,'lamp')<2)place(w,'lamp');
  if(s.recipes.includes('parasol')&&count(w,'parasol')<1)place(w,'parasol');
  if(s.recipes.includes('sawmill')&&!count(w,'sawmill'))place(w,'sawmill',{i:30,j:16},{radius:14});
  if(beds(w)<2)place(w,'guest',{i:18,j:18},{radius:14});
 },
 // C 景観と採取：野花・木・岩を自分で集め、花壇・植木鉢・生け垣・小道で整える。買い物はしない。
 C(w){
  const s=w.s;
  if(pending(w,'bloom')<2)mark(w,'bloom',3);
  if(pending(w,'tree')<1&&s.stock.timber<6)mark(w,'tree',1);
  if(pending(w,'rock')<1&&s.stock.stone<3)mark(w,'rock',1);
  mill(w,3);
  place(w,'flower');
  if(s.recipes.includes('pot'))place(w,'pot');
  if(s.recipes.includes('hedge'))place(w,'hedge');
  if(s.recipes.includes('tree'))place(w,'tree');
  if(seats(w)<5)place(w,'logbench')||place(w,'log');
  if(count(w,'path')<8)place(w,'path',{i:24,j:21});
  if(count(w,'fence')<4)place(w,'fence',{i:21,j:17});
  sellExtra(w,{bloom:6,stone:6,timber:6});
 },
 // D 素材の購入：荷駄隊とテオで木材・布・鉄を買い、建てられるものを順に建てる。
 D(w){
  const s=w.s;
  caravan(w,{lumber:16,cloth:6,iron:3},20);
  shop(w,{lumber:6,cloth:4,iron:2});
  const want=5+2*Math.floor(s.time/96);
  if(seats(w)<want)place(w,'chair')||place(w,'bench')||place(w,'logbench');
  if(count(w,'table')+count(w,'plank')<Math.floor(seats(w)/4))place(w,'table')||place(w,'plank');
  if(beds(w)<3)place(w,'guest',{i:18,j:18},{radius:14});
  for(const k of ['desk','sign','guide','lamp','parasol','barrel'])if(s.recipes.includes(k)&&count(w,k)<(k==='lamp'?2:1))place(w,k);
 },
 // 放置：開営後は何もしない。発見が時間だけで起きないことと、資金と食材が尽きないかを見る。
 idle(){},
 // 資金切れ：開営直後に所持金を使い切り、食材も捨てる。王国の支援と売却で戻れるか。
 broke(w){
  const s=w.s;
  if(!s.brokeDone){
   s.brokeDone=1;
   Camp.money(s,'goods',s.cash);s.stats.foodIn-=s.stock.food;s.stock.food=0;
  }
  if(pending(w,'tree')<1)mark(w,'tree',1);
  sellExtra(w,{timber:2,stone:2,cloth:2});
 }
};
// 朝の便りで食材切れを知ったら、仕入れ量を4食分ずつ増やす（放置と資金切れの方針は触らない）。
function supply(w){
 const s=w.s;
 if(Camp.hour(s.time)<7||Camp.hour(s.time)>=8||s.adjusted===Camp.day(s.time))return;
 s.adjusted=Camp.day(s.time);
 if((s.previous?.why?.food||0)>=2)s.farmTarget=Math.min(40,s.farmTarget+4);
}
function run(name){
 const w=Camp.fresh();
 const finds=[];
 w.fx=(type,f)=>{if(type==='discover')finds.push({day:f.day,at:f.at,items:f.items.join('+'),who:f.who,t:w.s.time})};
 setup(w);
 const rows=[];
 let last=-1,lastHour=-1;
 const end=96*days;
 while(w.s.time<end){
  w.tick(.05);
  const h=Math.floor(w.s.time/4);
  if(h!==lastHour){lastHour=h;if(['A','B','C','D'].includes(name))supply(w);policies[name](w)}
  const d=Math.floor(w.s.time/96);
  if(d!==last&&w.s.time%96<1&&d>0){
   last=d;
   const s=w.s,y=s.yesterday;
   rows.push({day:d,cash:s.cash,fame:s.fame,bowls:y.food/8,stays:y.stay/16,missed:s.previous?.missed??0,
    recipes:s.recipes.length,objects:w.b.list().filter(p=>!Wilds.wild(p)&&p.k!=='path').length,
    timber:s.stock.timber,lumber:s.stock.lumber,food:s.stock.food,aid:s.total.aid||0,farm:s.farmTarget});
  }
 }
 const gaps=finds.slice(1).map((f,i)=>+(f.t-finds[i].t).toFixed(1));
 return {name,rows,finds,gaps,total:w.s.total,stats:w.s.stats,unknown:Object.keys(Craft.recipes).filter(k=>!w.s.recipes.includes(k))}
}
const results=Object.keys(policies).map(run);
if(asJson){console.log(JSON.stringify(results,null,1));process.exit(0)}
for(const r of results){
 console.log('\n== '+r.name+' ==');
 console.log('日 所持金 評判 杯 泊 見送 作り方 物件 原木 木材 食材 支援 仕入れ量');
 for(const q of r.rows)console.log([q.day,q.cash,q.fame,q.bowls,q.stays,q.missed,q.recipes,q.objects,q.timber,q.lumber,q.food,q.aid,q.farm].join('\t'));
 console.log('発見: '+r.finds.map(f=>f.day+'日'+f.at+' '+f.items).join(' / '));
 console.log('発見の間隔(単位): '+r.gaps.join(', ')+'　未発見: '+r.unknown.join(','));
 const t=r.total;
 console.log('累計 売上'+(t.food+t.stay+(t.sales||0))+' 仕入れ'+t.supply+' 建築'+(t.build-t.refund)+' 素材購入'+(t.goods||0));
}
