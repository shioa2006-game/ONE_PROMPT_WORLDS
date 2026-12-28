/* 三つの発展段階の配置。座標は現行の 48×48 の番号で、どの広さでも共通。
   窓の外に出るものは置かず、広い地図では外側の農地や林が加わる。
   街道（j=23・24）、木の橋（i=14〜16）、最初のかまどの焚き火（23,20）は全段階で同じ場所。
   f は正面の向き：0=+i（東南） 1=+j（南西） 2=−i（北西） 3=−j（北東）。 */
const Towns=(()=>{
 'use strict';
 const NAMES={A:'開拓集落',B:'小さな港町',C:'発展した港湾都市',L:'川と港の見本町'};
 function builder(b){
  const missed=[];
  const put=(k,i,j,f=1,s=0)=>{
   const o=b.shape(k,i,j,f,s);
   if(b.cells(o).some(([x,y])=>!b.inside(x,y)))return null;
   const why=b.refuse(o);if(why){missed.push(`${k}(${i},${j}) ${why}`);return null}
   return b.put(o,true)
  };
  const pave=(f,i0,j0,i1=i0,j1=j0)=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   if(!b.inside(i,j))continue;const a=Board.key(i,j);
   if(b.wet[a]&&f<4)continue;if(b.road(i,j)&&b.wet[a])continue;b.floor[a]=f}};
  // 決まった並びの木立。空いている草地だけに植え、入口や道のそばは空ける。
  const grove=(i0,j0,i1,j1,rate,seed)=>{
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    let h=Math.imul(i*7+3+seed,374761393)^Math.imul(j*11+5,668265263);h=Math.imul(h^h>>>13,1274126177);h=(h^h>>>16)>>>0;
    if(h%1000>=rate*1000)continue;
    const k=h%7<4?'pine':'tree',o=b.shape(k,i,j,0,k==='pine'?h%2:[1,1,0,1,2][h%5]);
    if(b.cells(o).some(([x,y])=>!b.open(x,y)||b.floorAt(x,y)||[[1,0],[0,1],[-1,0],[0,-1]].some(([p,q])=>b.floorAt(x+p,y+q)||b.road(x+p,y+q)))||b.refuse(o))continue;
    b.put(o,true)
   }
  };
  const lamps=(...l)=>{for(const [i,j] of l)put('lamp',i,j)};
  // 卓を挟んで二脚。axis 0 は i 方向、1 は j 方向に並ぶ。
  const pair=(i,j,axis,s=0,k='folding')=>{put(k,i,j,axis?0:1,s);if(axis){put('chair',i,j-1,1,s);put('chair',i,j+1,3,s)}else{put('chair',i-1,j,0,s);put('chair',i+1,j,2,s)}};
  return {put,pave,grove,lamps,pair,missed}
 }

 // 全段階に共通する、最初のかまどの焚き火と丸太。
 const camp=({put})=>{put('hearth',23,20,0);put('log',23,18,1)};

 function A(b,t){
  const {put,pave,grove,lamps,pair}=t;
  pave(1,22,18,25,22);pave(1,21,22,26,22);pave(1,29,21,30,22);pave(1,19,22,20,22);
  pave(4,20,38,20,44);pave(4,19,43,22,44);pave(1,20,25,20,37);pave(1,33,25,33,29);pave(1,9,22);
  camp(t);
  put('royal',18,19,1);put('crew',26,19,1,0);put('guest',22,26,3,1);put('guest',26,27,3,2);put('guest',29,26,3,0);
  put('wagon',31,20,1);put('hitch',34,21,1);put('desk',21,18,1);
  put('diner',36,20,1);put('cottage',32,30,3,0);put('cabin',29,30,3,1);put('cabin',36,30,3,2);
  put('farmhouse',7,19,1);put('veg',3,19,1);put('wheat',3,15,1);put('wheat',8,14,1,1);
  put('fisher',21,34,2,1);put('sawmill',41,20,1);put('well',30,24-3,0,1);
  put('boat',18,42,1);put('boat',23,42,3,1);
  put('crate',30,19);put('barrel',30,20);put('crate',29,18);put('flag',22,17);put('guide',18,25,3);put('lantern',25,19);put('lantern',21,26);
  put('logbench',24,26,3);put('log',22,29,3);put('fire',24,30);put('log',24,32,3);put('logbench',26,30,2);
  pair(37,26,1);pair(40,26,1,1);put('bench',34,28,2);
  put('flower',35,19);put('flower',40,19,0,1);put('pot',35,20);put('pot',40,20,0,1);
  for(let i=2;i<7;i++)put('fence',i,18,1);for(let i=2;i<12;i++)if(i!==7)put('fence',i,13,1);
  put('woodpile',10,17,1);put('laundry',35,33,1);put('barrel',23,34);put('crate',23,36);
  put('fruit',10,27);put('fruit',7,28);put('fruit',9,31);
  lamps([20,18],[25,25],[41,25]);
  grove(17,1,46,15,.2,3);grove(17,26,19,33,.1,8);grove(28,34,46,38,.16,5);grove(38,29,46,34,.14,9);grove(0,0,11,11,.3,4);grove(0,26,10,37,.12,6);grove(43,13,47,22,.2,7);grove(27,13,42,17,.12,11);
 }

 // 港町と港湾都市に共通する街の骨格
 function core(b,t,big){
  const {put,pave,lamps,pair}=t,N=big?1:0;
  // ---- 道と広場
  pave(2,big?0:17,23,big?13:41,24);pave(2,17,23,45,24);
  pave(2,32,big?8:7,33,22);                                   // 北の大通り
  pave(1,22,18,25,22);pave(2,17,14,31,14);                    // かまどの広場、住宅街の小道
  pave(1,20,11,20,13);pave(1,27,11,27,13);pave(1,26,15,26,19);
  pave(2,34,10,44,10);pave(2,44,8,44,22);pave(2,34,11,34,16); // 教会まわり
  pave(3,22,25,30,32);pave(2,31,25,31,32);                    // 市場の広場
  pave(2,31,32,46,32);pave(1,36,28,46,28);pave(1,36,25,36,31);pave(1,40,25,40,31);
  pave(2,22,33,28,33);pave(2,22,33,23,37);pave(2,29,33,29,37);
  pave(1,34,36,44,36);pave(1,34,33,34,37);
  pave(3,17,28,20,31);pave(1,17,32,21,33);pave(1,21,25,21,33); // 川べりのテラス
  pave(5,17,38,big?42:34,41);pave(4,24,42,25,47);pave(4,30,42,30,47);
  camp(t);

  // ---- 街道の北側：食堂、パン屋、雑貨店、木工所、鍛冶屋、花屋
  put('diner',18,20,1);put('bakery',26,20,1);put('store',29,20,1);put('workshop',34,20,1);put('smithy',38,20,1);put('florist',42,20,1);
  put('sign',22,22,1);put('flower',22,18,0,2);put('flower',25,18);

  // ---- 北西の住宅街。小道を挟んで向かい合い、裏に細い庭が続く。
  put('cottage',17,11,1,0);put('house',21,11,1,0);put('stonehouse',24,11,1,0);put('villa',28,11,1,0);
  put('house',17,15,3,1);put('cottage',20,15,3,1);
  // ---- 教会と東の住宅
  put('church',35,12,2);
  // ---- 街道の南側
  put('tea',18,25,3);
  put('fountain',25,28,0,0);
  put('stall',22,26,0,0);put('stall',22,29,0,1);put('stall',29,26,2,2);put('stall',29,29,2,0);
  put('bench',25,26,1);put('bench',25,32,3,1);put('pot',22,28);put('pot',27,26,0,1);put('pot',24,32,0,2);put('lamp',25,31);put('lamp',28,28);put('pot',27,32);
  put('inn',32,26,2);
  put('hall',24,34,3);
  put('fisher',20,34,0);
  put('warehouse',30,33,1);
  put('tavern',35,33,3);
  // 川べりのテラス
  pair(18,29,0,1);pair(18,31,0,2);put('parasol',20,28,0,1);put('lamp',20,31);put('flower',17,28,0,1);put('bench',17,33,2,1);put('flower',17,32,0,2);
  // ---- 東の住宅街。背中合わせの二列のあいだが、荷物のたまる裏路地。
  put('house',37,25,3,2);put('stonehouse',41,25,3,1);put('cottage',44,25,3,2);
  put('cottage',37,29,1,1);put('villa',41,29,1,1);
  put('crate',39,28);put('barrel',43,28);put('crate',45,28);
  // ---- 港
  put('lighthouse',43,37,3);put('ship',26,42,1);put('boat',23,43,1);put('boat',22,45,3,1);put('boat',31,43,1,2);put('boat',29,45,3);
  put('crane',28,40,1);put('cargo',26,39,0,1);put('cargo',30,40,0,2);put('cargo',33,39);put('cargo',34,40,0,1);put('barrel',22,40);put('barrel',22,41);put('crate',21,41);put('cargo',19,40);
  put('bench',19,38,1);put('lamp',18,41);put('lamp',23,41);put('lamp',27,41);put('lamp',32,41);put('lamp',24,46);put('barrel',24,44);put('crate',30,46);
  put('flag',18,38);put('sign',22,38,1,1);
  lamps([26,22-4],[31,19],[34,19],[34,17],[31,15],[31,9],[34,9],[45,8],[45,22],[17,22],[36,25],[40,25]);
  lamps([22,25],[30,25],[22,32],[30,32],[21,28],[34,33],[46,33],[29,37],[21,37]);
 }

 function B(b,t){
  const {put,pave,grove,lamps,pair}=t;
  core(b,t,false);
  // 領主館と前庭
  put('manor',29,2,1);put('garden',28,8,1,0);put('flower',35,8);put('flower',35,9,0,2);put('lamp',40,33);put('tree',26,5,0,2);put('tree',37,4,0,2);put('hedge',31,8,1);put('hedge',34,8,1);
  // 住宅の続き
  put('cottage',23,15,3,2);put('stonehouse',27,15,3,2);put('house',45,9,2,1);put('cottage',45,13,2,0);put('house',45,17,2,2);
  put('stonehouse',36,7,1,2);put('cottage',40,7,1,1);
  put('well',30,16,0,0);put('bench',30,18,3);put('flower',31,16,0,1);put('pot',31,17,0,2);
  // 裏庭
  put('laundry',17,18,1,0);put('veg',17,7,1,0);put('laundry',21,9,1,1);put('garden',24,8,1,2);put('hedge',23,10,1);put('fruit',22,6);put('fruit',19,4,0,1);put('barrel',20,10);put('bench',25,10,3,1);put('woodpile',20,19,1);put('hedge',19,19,1);
  put('garden',42,17,0,1);put('tree',36,17,0,1);put('tree',39,17);put('bench',38,16,3,2);put('flower',35,17,0,1);put('tree',42,12,0,1);
  put('laundry',39,34,1,2);put('garden',41,34,1,0);put('bench',45,35,3);
  // 西岸の農地
  pave(1,8,20,11,22);pave(1,0,25,12,25);pave(1,6,26,6,36);pave(1,9,13,11,16);
  put('windmill',8,17,1);put('farmhouse',2,20,1);put('barn',1,26,3);put('cottage',8,26,3,0);
  put('wheat',2,16,1);put('wheat',2,12,1);put('wheat',2,8,1);put('veg',6,12,1,1);put('veg',7,8,1);put('wheat',1,32,1,1);
  put('fruit',8,30);put('fruit',11,30);put('fruit',8,33);put('fruit',8,36,0,1);
  for(let j=8;j<19;j++)put('fence',1,j,0);put('woodpile',6,20,1);put('barrel',7,21);put('sign',7,22,1,2);put('bench',12,21,0);put('tree',11,19,0,1);
  lamps([7,26],[13,22]);
  grove(16,0,27,6,.2,3);grove(38,0,47,6,.24,5);grove(0,0,11,7,.26,4);grove(35,38,42,40,.14,6);grove(0,36,10,40,.14,7);grove(46,20,47,38,.14,8);
  outskirts(b,t,false)
 }

 function CITY(b,t){
  const {put,pave,grove,lamps,pair}=t;
  pave(7,13,32,15,33);
  core(b,t,true);
  // 城と前の広場
  put('castle',29,0,1);pave(2,30,8,37,9);put('statue',35,8,1);put('lamp',30,9);put('lamp',37,9);put('flower',34,8,0,1);put('flower',31,8,0,2);
  // 住宅を詰める
  put('cottage',23,15,3,2);put('stonehouse',27,15,3,2);
  pave(2,17,9,31,9);pave(1,17,10,31,10);
  put('house',17,6,1,2);put('cottage',20,6,1,0);put('stonehouse',23,6,1,1);put('house',26,6,1,0);
  put('house',45,9,2,1);put('cottage',45,12,2,0);put('stonehouse',45,15,2,2);put('house',45,18,2,2);
  pave(2,37,6,47,6);put('cottage',38,7,1,1);put('house',41,7,1,0);put('stonehouse',38,3,1,0);put('house',41,3,1,1);put('cottage',45,3,1,2);
  put('well',30,16,0,0);put('bench',30,18,3);put('flower',31,16,0,1);put('barrel',31,17);
  // 教会の南の長屋
  pave(2,35,16,43,16);put('row',36,17,3,0);
  // 裏庭と路地
  put('laundry',18,10,1,0);put('barrel',22,10);put('laundry',23,10,1,1);put('crate',26,10);put('woodpile',28,10,1);put('laundry',17,18,1,2);put('garden',18,3,1,2);put('hedge',19,19,1);put('woodpile',20,19,1);
  put('fruit',21,3);put('tree',24,3,0,2);put('garden',26,3,1,1);put('garden',42,17,0,1);
  // 港の東側
  pave(4,38,42,38,47);put('warehouse',39,33,1,1);put('ship',35,42,1,1);put('ship',39,42,3,2);put('crane',36,40,1);put('cargo',39,39,0,1);put('cargo',41,40,0,2);put('lamp',35,41);put('lamp',41,41);put('cargo',36,38,0,0);
  // 西岸の新市街。石橋の先に時計塔の広場がある。
  pave(3,7,28,12,31);pave(2,0,32,12,33);pave(1,7,25,7,27);pave(1,11,25,12,31);pave(1,0,28,7,28);
  put('row',0,20,1,1);put('house',6,20,1,0);put('stonehouse',10,20,1,1);
  put('house',0,25,3,2);put('cottage',3,25,3,1);put('tavern',7,25,3,0);
  put('clock',8,28,1,0);put('villa',0,29,1,2);put('stonehouse',4,29,1,0);
  put('house',0,34,3,1);put('cottage',3,34,3,0);put('florist',6,34,3,1);put('workshop',8,34,3,1);
  put('bench',7,30,0,1);put('pot',7,29);put('stall',11,28,1,1);
  pair(11,31,0,1);lamps([12,25],[7,28],[13,22],[6,19]);
  put('windmill',8,15,1);put('wheat',2,16,1);put('wheat',2,12,1);put('veg',7,11,1,1);put('wheat',2,8,1,1);put('barn',7,6,1);pave(1,9,18,9,22);pave(1,9,10,10,10);
  put('fruit',1,37);put('fruit',4,37,0,1);put('fruit',7,37);
  for(let j=8;j<19;j++)put('fence',1,j,0);
  grove(16,0,27,3,.16,3);grove(38,0,47,2,.2,5);grove(0,0,11,6,.22,4);grove(0,36,10,39,.12,7);grove(46,30,47,38,.14,8);
  outskirts(b,t,true)
 }
 // 暮らしを眺めるための街。飾りの数はそろえず、置く理由のある場所にだけ置く。
 // 南北の大通り（i=34・35）が領主館と港を結び、街道（j=23・24）と交わる。川べりに食堂のテラス、その隣に市場の広場。
 function LIFE(b,t){
  const {put,pave,grove,lamps,pair}=t;
  // ---- 道
  pave(2,17,23,47,24);pave(2,34,7,35,37);
  pave(2,17,12,33,12);pave(1,17,6,30,6);pave(1,24,6,24,11);pave(1,25,13,26,22);     // 丘の住宅街
  pave(1,27,17,33,18);                                                            // 井戸の小公園への小道
  pave(3,24,25,33,32);pave(3,17,25,20,30);pave(2,18,31,19,33);pave(1,20,31,20,37);  // 市場の広場、川べりのテラス、遊歩道
  pave(2,36,32,47,32);pave(1,41,25,41,31);                                         // 職人通り
  pave(5,16,38,41,41);pave(1,20,37,35,37);pave(4,24,42,25,47);pave(4,31,42,31,46);pave(1,42,36,46,36);
  pave(1,36,12,44,12);                                                             // 教会の庭の小道
  put('hearth',22,18,0);put('logbench',22,17,1);put('log',21,19,0);pave(1,21,17,24,19);

  // ---- 街道の北：雑貨店、仕立屋、パン屋、花屋。店先に鉢と看板。
  put('bakery',22,20,1,0);put('store',27,20,1,0);put('store',30,20,1,1);put('florist',36,20,1,0);
  put('pot',21,22,0,1);put('sign',33,22,1,0);put('pot',33,21,0,2);put('flower',38,22,0,0);put('flower',38,21,0,1);put('pot',38,20,0,0);
  put('barrel',33,20);put('crate',18,22);put('bench',18,21,1);put('tree',17,18,0,1);put('flower',20,22,0,2);put('fruit',19,19,0,0);
  // ---- 丘の住宅街。小道を挟んで向かい合い、裏庭と洗濯物が続く。
  put('row',17,3,1,1);put('house',24,3,1,0);put('cottage',28,3,1,2);
  put('house',17,9,1,0);put('stonehouse',21,9,1,1);put('villa',25,9,1,0);put('cottage',30,9,1,1);
  put('cottage',17,13,3,0);put('house',21,13,3,2);put('villa',28,13,3,1);
  put('hedge',20,11,1);put('hedge',20,9,1);put('flower',29,11,0,1);put('pot',33,11,0,0);put('pot',20,13,0,2);put('flower',24,13,0,0);put('flower',27,13,0,2);put('hedge',32,13,0);
  put('laundry',18,7,1,0);put('pot',21,8,0,1);put('flower',22,8,0,2);put('garden',25,7,1,1);put('laundry',28,8,1,1);
  put('laundry',18,16,1,2);put('woodpile',21,16,1);put('fruit',23,1);put('tree',27,1,0,1);put('pine',21,1);put('pine',19,1,0,1);
  // 井戸の小公園
  put('well',30,17,0,0);put('bench',28,16,1,0);put('bench',31,19,3,0);put('flower',27,16,0,1);put('flower',30,16,0,0);put('flower',28,19,0,2);put('flower',29,19,0,1);put('tree',32,15,0,0);put('lamp',27,19);
  // ---- 大通りと領主館。前庭は花の庭。
  put('manor',31,1,1,0);put('garden',31,6,1,0);put('garden',36,6,1,1);put('hedge',38,5,0);put('hedge',38,4,0);
  put('bench',39,6,0,1);put('flower',41,7,0,2);put('statue',39,4,1);
  lamps([33,8],[39,13],[33,19],[36,19],[33,14]);
  // ---- 教会と静かな庭、紅茶店
  put('church',37,8,2,0);put('tea',36,16,2,0);
  pair(37,14,0,1);put('parasol',36,15,0,1);put('pot',39,16,0,1);put('pot',39,18,0,0);
  put('garden',41,13,1,2);put('garden',45,9,0,0);put('pine',46,13);put('bench',44,9,0,2);put('bench',41,15,3,2);put('flower',43,15,0,0);put('flower',39,15,0,2);
  put('hedge',44,14,0);put('hedge',44,13,0);put('fruit',45,6,0,1);put('lamp',40,13);
  // ---- 川べりの食堂とテラス
  put('diner',21,25,2,0);
  pair(18,26,1,0);pair(18,29,1,0);pair(20,29,1,1);put('parasol',17,29,0,0);put('pot',17,25,0,0);put('flower',17,27,0,1);put('pot',17,30,0,1);put('lamp',20,25);put('lamp',17,31);
  put('bench',17,32,2,0);put('flower',17,34,0,2);put('bench',21,30,3,1);put('flower',23,32,0,1);put('lamp',19,34);
  // ---- 市場の広場
  put('fountain',28,27,0,0);
  put('stall',24,26,0,0);put('stall',24,29,0,1);put('stall',32,26,2,2);put('stall',32,29,2,0);put('stall',29,31,3,1);
  put('bench',27,25,1,1);put('bench',30,25,1,1);put('pot',29,25,0,1);put('pot',26,25,0,0);put('pot',32,25,0,2);put('lamp',24,25);put('lamp',33,25);put('bench',25,32,3,1);put('lamp',28,32);
  put('crate',24,28);put('barrel',33,28);put('barrel',33,31);
  // ---- 酒場、役場、宿屋
  put('tavern',26,33,3,0);put('table',22,33,1,1);put('chair',22,32,1,1);put('chair',23,34,3,1);put('chair',22,34,3,1);put('barrel',25,34);
  put('hall',36,25,3,0);put('inn',42,25,3,0);put('sign',41,22,1,1);put('hitch',45,22,1);put('guide',47,25,3);
  // ---- 職人通り
  put('smithy',36,29,1,0);put('workshop',42,29,1,1);put('sawmill',46,29,1);put('row',41,33,3,2);put('barrel',40,30);put('crate',41,30,0,0);put('crate',36,33);put('barrel',37,33);
  put('table',38,33,1,2);put('chair',38,34,3,2);put('chair',39,34,3,2);put('lamp',40,33);put('cargo',47,28);
  // ---- 港
  put('fisher',17,35,1,0);put('fisher',22,35,1,1);put('warehouse',30,33,1,0);put('warehouse',36,35,1,1);put('lighthouse',43,37,3,0);
  put('ship',27,42,1,0);put('ship',37,42,1,1);put('boat',23,42,1,0);put('boat',26,49,1,1);put('boat',20,42,3,2);put('boat',32,43,3,1);put('boat',18,43,1,0);
  put('crane',34,39,1);put('cargo',29,39,0,1);put('cargo',30,40,0,2);put('cargo',35,41,0,0);put('barrel',23,40);put('crate',22,40);put('barrel',17,38);put('crate',18,38);
  put('bench',21,41,1,0);put('bench',32,41,1,0);put('bench',17,40,1,1);put('pot',27,41,0,1);put('flag',21,38);put('lamp',26,41);put('lamp',30,41);put('lamp',18,41);put('lamp',38,41);put('lamp',24,46);put('bench',42,40,1,1);put('flower',46,37,0,1);put('flower',46,38,0,0);
  // ---- 西岸の農地と風車。川を挟んで街を眺める、木かげのベンチ。
  pave(1,8,20,11,22);pave(1,0,25,12,25);pave(1,6,26,6,36);pave(1,9,13,11,16);
  put('windmill',8,17,1);put('farmhouse',2,20,1,0);put('farmhouse',1,26,3,1);put('barn',8,26,3);
  put('wheat',2,16,1);put('wheat',2,12,1);put('wheat',2,8,1,1);put('veg',6,12,1,1);put('veg',7,8,1);put('veg',1,30,1,2);put('wheat',1,34,1,1);
  put('fruit',8,31);put('fruit',11,31);put('fruit',8,34);put('fruit',9,36,0,1);put('flower',10,33,0,0);
  for(let j=8;j<19;j++)put('fence',1,j,0);put('woodpile',6,20,1);put('barrel',7,21);put('sign',7,22,1,2);
  put('bench',12,20,0,0);put('pine',11,18,0,1);put('flower',12,22,0,0);put('bench',12,27,0,0);put('tree',12,29,0,2);put('flower',12,26,0,1);
  lamps([7,26],[13,22],[43,22]);
  // ---- 森と町外れ。東は空き地のまま残す。
  grove(40,-1,47,5,.3,5);grove(0,0,11,7,.28,4);grove(16,-3,30,0,.2,3);grove(0,37,10,40,.16,7);
  put('sign',40,21,1,1);put('rock',46,19);put('fruit',45,16,0,0);
  outskirts(b,t,false);grove(48,5,52,16,.2,21)
 }

 // 48×48 の外側。農地と林、広い地図では街道沿いの家も足す。
 function outskirts(b,t,big){
  const {put,pave,grove}=t;
  if(b.size<56)return;
  put('wheat',-4,16,1);put('wheat',-4,12,1);put('veg',-4,26,1,1);put('wheat',-4,30,1);
  put('cottage',48,20,1,0);put('house',48,25,3,1);put('garden',48,29,1,1);put('laundry',48,18,1);
  if(b.size>56){
   put('farmhouse',-8,20,1);put('barn',-8,26,3);put('wheat',-8,15,1);put('wheat',-8,11,1,1);put('veg',-8,31,1);
   put('stonehouse',51,20,1,1);put('cottage',52,25,3,2);put('fruit',52,29);put('fruit',54,31,0,1);put('fruit',52,33);
   if(big){put('house',54,20,0,0);put('villa',49,12,2,0)}
  }
  grove(b.i0,b.j0,b.i1-1,-1,.24,13);grove(b.i0,0,-1,10,.2,14);grove(48,-1,b.i1-1,17,.2,15);grove(48,31,b.i1-1,38,.16,16);grove(b.i0,34,-1,40,.16,17)
 }

 const BUILD={A,B,C:CITY,L:LIFE};
 const POP={A:12,B:42,C:84,L:50};
 // 名所。ボタン一つで中心に映す。dense は見えにくさを確かめる場所。
 const SPOTS={
  A:[['かまどの広場',23.5,21],['街道の橋',15,23.5],['食堂',37.5,22],['小さな桟橋',20.5,40],['農家と畑',7,18]],
  B:[['市場の広場',26,29],['商店街',28,23],['港と帆船',26,41],['川べりのテラス',18,30],['住宅街',24,14,1],['東の裏路地',41,28,1],['領主館',32.5,7],['教会の裏',40,15,1],['風車と畑',7,16],['灯台',43,38]],
  L:[['川べりのテラス',19,28],['市場の広場',29,28],['商店街',29,22],['丘の住宅街',23,11],['井戸の小公園',30,17],['教会の庭',41,12],['大通りと領主館',34,8],['職人通り',41,31],['港',27,40],['西岸の農地',6,20]],
  C:[['市場の広場',26,29],['城',33,6],['城の裏',32,1,1],['港と帆船',30,41],['時計塔の広場',10,30],['石の橋',14,32.5],['密集住宅街',23,11,1],['東の裏路地',41,28,1],['長屋の裏',39,18,1],['川べりのテラス',18,30],['商店街',28,23]]
 };
 function make(stage,size){
  const b=new Board(size),t=builder(b);BUILD[stage](b,t);
  b.stage=stage;b.missed=t.missed;b.version++;return b
 }
 // 配置の点検。入口と座席に、街道から歩いて行けるか。
 function check(b){
  const bad=[...b.missed],f=b.field(24,23),ok=(i,j)=>b.inside(i,j)&&f.dist[Board.key(i,j)]<65535;
  for(const o of b.list()){
   const c=Specs.of[o.k];
   if(c.water)continue;
   b.doors(o).forEach(([i,j],n)=>{if(b.inside(i,j)&&!ok(i,j))bad.push(`${o.k}(${o.i},${o.j}) の入口 ${n} (${i},${j}) に行けない`)});
   if(c.seat&&!b.approach(o).some(([i,j])=>ok(i,j)))bad.push(`${o.k}(${o.i},${o.j}) に座りに行けない`)
  }
  return bad
 }
 // 「主要な建物」に数えるもの。
 const main=o=>['家','店','仕事','港','公共'].includes(Specs.of[o.k].cat)&&Specs.of[o.k].kit&&Specs.of[o.k].h>=45&&Specs.of[o.k].W>1||['royal','crew','guest','sawmill'].includes(o.k);
 const count=b=>b.list().filter(main).length;
 return {NAMES,POP,SPOTS,make,check,count,main}
})();
