/* 街の地形・建築帳・願いの判定。座標は菱形の二軸。 */
const Town=(()=>{
 const catalog=[
  {name:'庭と道',items:[
   ['path','小道',0,'石畳・土・レンガ。ドラッグで続けて敷けます'],
   ['flower','花壇',0,'色とりどりの花が蝶を呼びます'],
   ['tree','木',0,'木陰をつくる広葉樹・桜・針葉樹'],
   ['bench','ベンチ',0,'散歩の途中に、ひと休み'],
   ['bridge','橋',1,'川に架けると小道の続きになります'],
   ['lamp','街灯',2,'夜の帰り道を灯します'],
   ['fence','柵',3,'隣り合う柵はつながります']
  ]},
  {name:'家と店',items:[
   ['bakery','パン屋',0,'焼きたての香りがする赤い屋根の店'],
   ['cottage','家',0,'暮らしが生まれる小さな家'],
   ['stall','露店',1,'果物や布が並ぶ市のお店'],
   ['inn','宿屋',2,'旅人が羽を休める大きな宿'],
   ['smith','鍛冶屋',4,'暮らしの道具を仕立てる工房'],
   ['atelier','仕立屋',5,'街じゅうの衣装を縫う店'],
   ['cafe','紅茶店',6,'茶葉を蒸らす甘い香り']
  ]},
  {name:'名所',items:[
   ['mill','風車',3,'風の魔法で小麦を挽きます'],
   ['fountain','噴水',3,'水の精が踊る広場の真ん中'],
   ['library','図書館',4,'魔法の書物が眠る古い館'],
   ['chapel','礼拝堂',6,'朝を告げる鐘のある聖堂'],
   ['observatory','星見の塔',8,'島いちばんの星空を探して'],
   ['stage','舞台',9,'音楽や踊りを披露する野外舞台'],
   ['castle','小さな城',12,'旅人を迎える、この街の象徴']
  ]},
  {name:'飾り',items:[
   ['wheat','麦畑',3,'風に揺れる金色の麦'],
   ['picnic','食卓',5,'みんなで囲むごちそう'],
   ['arch','花の門',7,'花のつるを絡ませたアーチ'],
   ['banner','旗',8,'街の晴れの日のために'],
   ['crystal','星の結晶',10,'星灯りを宿した魔法石'],
   ['pond','泉',11,'睡蓮の浮かぶ小さな泉。水辺になります'],
   ['balloon','気球',18,'空にも街の彩りを']
  ]}
 ];
 const items={};
 catalog.forEach(({items:list},tab)=>list.forEach(([kind,name,at,hint])=>items[kind]={kind,name,tab,at,hint}));
 items.sacred={kind:'sacred',name:'星の樹'};
 const cells=[],byXY=new Map();
 function coord(i,j){return byXY.get(i*1000+j)}
 function cell(i,j){return cells[coord(i,j)]}
 for(let v=-13;v<=13;v++)for(let u=-16;u<=16;u++){
  if((u+v)%2)continue;
  const i=(u+v)/2,j=(v-u)/2;
  const rim=(u/14.6)**2+(v/11.5)**2+.07*Math.cos(u*.68+v*.42)+.04*Math.sin(v*1.4);
  if(rim>1)continue;
  const river=-5.55+1.95*Math.cos(v*.42+.72)-.11*v;
  const water=Math.abs(u-river)<1.85;
  byXY.set(i*1000+j,cells.length);
  cells.push({i,j,u,v,x:u*32,y:v*16,water,id:cells.length,rim});
 }
 const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(const c of cells){
  c.dirs=dirs.map(([di,dj])=>coord(c.i+di,c.j+dj));
  c.near=c.dirs.filter(Number.isInteger);
  c.side=c.dirs.slice(0,4).filter(Number.isInteger);
  c.coast=c.near.length<8||c.near.some(k=>cells[k].water);
 }
 const root=coord(-2,-2);
 const fresh=()=>({plots:{[root]:{k:'sacred',s:0}},hearts:[],who:0,time:0,name:'リーヴェ',manual:0});
 const keyAt=(x,y)=>coord(Math.round(x/64+y/32),Math.round(y/32-x/64));
 function linked(plots,id,goal){
  const seen=new Set([id]),q=[id];
  for(const p of q)for(const n of cells[p].side){
   if(seen.has(n))continue;
   const kind=plots[n]?.k;
   if(p!==id&&goal.includes(kind))return true;
   if(kind==='path'||kind==='bridge'){q.push(n);seen.add(n)}
  }
  return false;
 }
 function check(state,quest){
  const {plots,hearts}=state,used=new Set(hearts.map(h=>h.place));
  const result=[];
  for(const c of cells){
   if(!quest.place.includes(plots[c.id]?.k)||used.has(c.id))continue;
   const counts=quest.needs.map(n=>n.water?+(c.coast||c.near.some(k=>plots[k]?.k==='pond')):
    n.road?+linked(plots,c.id,n.road):Math.min(n.count,c.near.filter(k=>n.near.includes(plots[k]?.k??(cells[k].wild?'tree':''))).length));
   const left=quest.needs.reduce((a,n,i)=>a+n.count-counts[i],0);
   result.push({id:c.id,counts,left});
  }
  return result.sort((a,b)=>a.left-b.left);
 }
 function allowed(state,id,k){
  const c=cells[id];
  if(!c)return '草地の内側に置けます';
  const old=state.plots[id];
  if(old?.k==='sacred')return '星の樹は街の中心です';
  if(k==='erase'&&!old)return '消したいものを選んでください';
  if(k!=='erase'&&c.water!==(k==='bridge'))return c.water?'川には橋を架けられます':'橋は川の上に架けられます';
  if(old&&old.k!==k){
   if(state.hearts.some(h=>h.place===id))return '思い出の場所です。見回す → 移す で引っ越せます';
   if(k!=='erase')return '先に「消す」で空けましょう';
  }
  return '';
 }
 function put(state,id,k,s=0){
  if(allowed(state,id,k))return false;
  if(k==='erase')delete state.plots[id];
  else state.plots[id]={k,s};
  return true;
 }
 return {cells,cell,coord,dirs,keyAt,catalog,items,root,fresh,check,put,allowed,linked};
})();
