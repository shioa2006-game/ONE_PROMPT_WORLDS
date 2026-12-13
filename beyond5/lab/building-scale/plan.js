/* 検証専用。盤面の添字は各方式のマス、世界座標の単位は原画の1px。 */
const Plan=(()=>{
 const specs={},groups=['建物','家具','道と庭','港','原型比較'];
 function group(tab,rows){
  for(const [kind,name,w=1,h=1,a=1,b=1] of rows)specs[kind]??={kind,name,w,h,a,b,tab};
 }
 group(0,[['bakery','パン屋',2,2],['cottage','民家',2,2],['cafe','紅茶店',3,2],['atelier','仕立屋',3,2],['inn','宿屋',3,3,2,2],['mill','風車',3,3],['library','図書館',3,3],['chapel','教会',4,4,2,2],['castle','城',5,5,3,3]]);
 group(1,[['bench','ベンチ',2,1],['chair','椅子'],['table','長卓',2,1],['parasol','日傘'],['sign','看板'],['pot','植木鉢'],['lamp','街灯'],['stall','露店',2,1]]);
 group(2,[['stone','石畳'],['dirt','小道'],['bridge','橋'],['tree','樹木',2,2],['flower','花壇'],['hedge','生け垣'],['fence','柵'],['fountain','噴水',2,2],['banner','旗']]);
 group(3,[['deck','木の床'],['pier','桟橋'],['boat','帆船',4,2,2,1],['barrel','樽'],['crate','木箱'],['stall','露店',2,1],['lamp','街灯']]);
 // 面積を広げた店や増築した施設と、原型の一軒を同じ盤面に並べられる。
 const originals=['bakery','cottage','cafe','atelier','inn','mill','library','chapel','castle'];
 group(4,originals.slice(2).map(k=>['old-'+k,Town.items[k].name,2,2]));
 const source=k=>k.startsWith('old-')?k.slice(4):k;
 const ground=k=>['stone','dirt','bridge','deck','pier'].includes(k);
 const house=k=>specs[k].tab===0||specs[k].tab===4;
 const large=k=>['chapel','castle','inn'].includes(k);
 const pieces=k=>['bench','chair','table','parasol','sign','pot','barrel','crate','boat','flower','hedge','stall'].includes(k);
 const pass=k=>k&&!['boat','tree','hedge'].includes(k)&&!house(k);
 const spans=[[9,13],[6,16],[5,19],[3,20],[3,21],[2,21],[2,22],[1,22],[1,22],[2,21],[2,22],[1,22],[1,21],[2,22],[2,21],[2,21],[3,20],[3,21],[4,19],[6,19],[7,17],[8,9],[8,8],[1,0]];
 // 境界を両方式で一致させて同じ橋を架けられるよう、地形は親マス単位。
 function type(i,j){
  const x=Math.floor(i/2),y=Math.floor(j/2);
  if(!spans[y]||x<spans[y][0]||x>spans[y][1])return 'sea';
  const start=y<2?8:y<5?7:y<8?6:y<16?7:8;
  return x>=start&&x<start+(y>=18?3:2)?'river':'land'
 }
 const project=(i,j)=>({x:(i-j)*16,y:(i+j-47)*8});
 const districts=[
  ['全景',23.5,23.5],['商店街',21,19],['川辺',18,28],['噴水広場',27,23],['住宅地',8,22],['港',29,39],['大聖堂',30,11]
 ];
 class Board{
  constructor(step,blank){
   this.step=step;this.n=48/step;this.blank=blank;this.history=[];this.seq=0;
   this.objects=new Map();this.floor=new Map();this.at=new Map();
  }
  id(i,j){return i+j*100}
  tile(i,j){return type(i*this.step,j*this.step)}
  point(i,j){return project((i+.5)*this.step-.5,(j+.5)*this.step-.5)}
  key(x,y){return {i:Math.floor((24+y/16+x/32)/this.step),j:Math.floor((24+y/16-x/32)/this.step)}}
  obj(i,j){return this.at.get(this.id(i,j))}
  road(i,j){return this.floor.get(this.id(i,j))}
  make(k,i,j,turn=0,s=0,tag=''){
   const def=specs[k],flip=!!(turn%2);
   let [w,h]=this.step===1?[def.w,def.h]:[def.a,def.b];
   if(flip)[w,h]=[h,w];
   return {k,i,j,w,h,turn,s,tag,...this.point(i+(w-1)/2,j+(h-1)/2)}
  }
  each(p,fn){
   for(let j=p.j;j<p.j+p.h;j++)for(let i=p.i;i<p.i+p.w;i++)fn(i,j,this.id(i,j));
  }
  entry(p){
   if(!house(p.k)&&p.k!=='stall')return;
   const left=Boolean(p.turn%2)!==(['library','stall','old-library','old-inn','old-chapel'].includes(p.k));
   const i=p.i+(left?Math.floor(p.w/2):p.w),j=p.j+(left?p.h:Math.floor(p.h/2));
   const inside=this.point(i-(left?0:1),j-(left?1:0)),q=this.point(i,j);
   return {i,j,left,x:(q.x+inside.x)/2,y:(q.y+inside.y)/2,linked:!!this.road(i,j)&&!this.obj(i,j)}
  }
  check(p,omit){
   const k=p.k;
   let error='';
   this.each(p,(i,j,id)=>{
    if(error)return;
    const old=this.at.get(id),floor=this.floor.get(id),t=this.tile(i,j);
    if(i<0||j<0||i>=this.n||j>=this.n)error='敷地が地図の外です';
    else if((old&&old!==omit&&(!ground(k)||!pass(old.k)))||(!ground(k)&&floor&&!pass(k)))error='ほかの敷地と重なります';
    else if(k==='bridge'&&t!=='river')error='橋は川に架けます';
    else if((k==='boat'||k==='pier')&&t!=='sea')error='海のマスを選びます';
    else if(t!=='land'&&!['bridge','boat','pier'].includes(k)&&!(pass(k)&&floor?.k==='pier'))error='陸地を選びます';
   });
   return error
  }
  add(p){
   if(ground(p.k))this.floor.set(this.id(p.i,p.j),p);
   else{
    p.id??=++this.seq;
    this.objects.set(p.id,p);
    this.each(p,(i,j,id)=>this.at.set(id,p));
   }
   return p
  }
  remove(p){
   if(ground(p.k)){
    if(this.obj(p.i,p.j)&&p.k==='pier')return false;
    this.floor.delete(this.id(p.i,p.j));
   }else{
    this.objects.delete(p.id);this.each(p,(i,j,id)=>this.at.delete(id))
   }
   return true
  }
  // 配置レコードを変更せず置き換えるため、履歴では配列だけ複製する。
  snapshot(){return [...this.objects.values(),...this.floor.values()]}
  remember(before){if(this.history.length===64)this.history.shift();this.history.push(before)}
  restore(list){
   this.objects.clear();this.at.clear();this.floor.clear();
   list.forEach(p=>this.add(p))
  }
 }
 return {Board,type,project,specs,groups,source,ground,house,large,pieces,districts}
})();
