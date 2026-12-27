/* 街の建物。正面を +u（面0）に向けて一度だけ書く。W は正面の幅、D は奥行き（マス）。
   doors は正面の左から数えた戸口のマス。styles は屋根などの配色違い。
   面0＝正面、面1＝正面に向かって右の横、面2＝裏、面3＝左の横。 */
const Buildings=(()=>{
 'use strict';
 const {floor:F,round:R,abs,min,max,sqrt,sin,cos,PI}=Math;
 const p=Kit.pal,C=Kit.C,M={};
 const def=(id,name,cat,W,D,h,o)=>{M[id]={id,name,cat,W,D,h,styles:3,doors:[F(W/2)],turns:4,solid:true,...o}};
 const plaster=(tone,o)=>n=>Kit.api.tex.plaster(n,{tone,...o});
 const stone=(tone,o)=>n=>Kit.api.tex.stone(n,{tone,...o});
 const board=(tone,o)=>n=>Kit.api.tex.board(n,{tone,...o});
 const brick=()=>n=>Kit.api.tex.brick(n);

 // ---- 低層表示で見える室内
 const room={
  bed(k,u,v,c=p.blue){
   k.block(u-9,v-5,u+9,v+5,1,5,(t,z,L)=>z===3?(L?k.pine:k.oak):L?k.oak:k.wood,(i,j)=>i<5?(min(i,j,10-j)<1?k.sand:k.white):i<7?c[5]:(F(j)%4===0?c[4]:c[3]));
   k.block(u-10,v-5,u-9,v+5,1,9,(t,z,L)=>L?k.pine:k.oak,()=>k.sand)
  },
  table(k,u,v,s=6){
   k.block(u-s,v-s+2,u+s,v+s-2,1,6,(t,z,L)=>z>3?(L?k.pine:k.oak):(t<2||t>2*s-6)?k.wood:0,(i,j)=>F(i)%4===0?k.oak:C('#ffd9a0'));
   k.stamp(u,v,6,e=>{e(-2,0,k.white);e(-1,0,k.white);e(-1,-1,k.sand);e(2,-1,C('#ed803b'));e(2,0,k.white);e(3,0,k.white)},3)
  },
  counter(k,u,v,len,axis='v'){
   const a=axis==='v'?3:len/2,b=axis==='v'?len/2:3;
   k.block(u-a,v-b,u+a,v+b,1,9,(t,z,L)=>z===7?(L?k.sand:k.pine):t%6===0?k.ink:L?k.pine:k.oak,(i,j)=>k.hash(F(i/3),F(j/3))%7===0?C('#d74134'):k.sand)
  },
  shelf(k,u,v,len,axis='v'){
   const a=axis==='v'?3:len/2,b=axis==='v'?len/2:3;
   k.block(u-a,v-b,u+a,v+b,1,11,(t,z,L)=>z%5===0?k.wood:[p.red,p.teal,p.amber,p.blue][k.hash(F(t/3),F(z/5))%4][L?3:2],()=>L=>k.oak)
  },
  oven(k,u,v){
   k.block(u-7,v-7,u+7,v+7,1,10,(t,z,L)=>abs(t-6.5)<3.5&&z<6?k.glow(z<3?'#ffb73c':'#f0521f'):(t+(F(z/3)&1)*2)%5===0||z%3===0?C('#8f4a3c'):C(L?'#c9714a':'#8f4c44'),(i,j)=>C('#6d4550'))
  }
 };

 // 裏庭の小物を面の端に寄せる
 const clutter=(k,b,d,seed)=>k.face(b,d,f=>{
  const n=seed%4;
  if(n===0){f.logs(2,13,10);f.barrel(f.w-6)}
  else if(n===1){f.barrel(5);f.crate(f.w-8,7)}
  else if(n===2){f.crate(8,7);f.pot(f.w-6);f.pot(f.w-13)}
  else{f.logs(f.w-15,13,10);f.bush(5)}
 });

 // ==== 住宅
 def('cabin','小さな木の家','家',2,2,45,{doors:[0],low:'roof',draw(k,s){
  const c=[p.brown,p.straw,p.green][s];
  const b=k.box({w:26,d:26,h:19,wall:board(s===2?'dark':'oak',{flat:true,step:4}),rug:c,inside(){room.bed(k,-3,-5,p.red)}});
  k.gable(b,{axis:'u',p:1.25,over:4,end:3,pal:c,tex:s===1?k.thatch(c):null,wall:board('dark',{flat:true,step:4})});
  k.face(b,0,f=>{f.door(9,{w:4,h:17,p:[p.teal,p.red,p.blue][s]});f.window(20,7,{w:3,h:8});f.pot(20,3)});
  k.face(b,1,f=>{f.window(13,7,{w:3,h:8,p:[p.teal,p.red,p.blue][s]});f.logs(1,10,8)});
  k.face(b,2,f=>{f.window(13,7,{w:3,h:8});f.barrel(22,4)});
  k.face(b,3,f=>{f.window(14,7,{w:3,h:8});f.bush(4)});
  k.chimney(-6,6,22,16,{w:6,tone:'gray'})
 }});

 def('cottage','木組みの家','家',3,3,64,{doors:[1],draw(k,s){
  const c=[p.red,p.teal,p.amber][s],e=[p.teal,p.red,p.green][s],tone=['cream','white','rose'][s];
  const b=k.box({w:38,d:40,h:25,u:-1,wall:plaster(tone),rug:c,inside(){room.bed(k,-10,-10,e);room.table(k,-8,10)}});
  k.face(b,0,f=>{f.stud(12,5);f.stud(26,5);f.brace(3,18,10,7)
   ;f.window(7,9,{p:null,box:p.red});f.window(33,9,{box:p.amber});f.door(20,{p:e,lamp:true})});
  k.face(b,1,f=>{f.stud(18,5);f.window(10,9,{p:e});f.window(28,9,{p:e});f.bush(19);f.vine(35,4,18)});
  k.face(b,2,f=>{f.door(12,{w:4,h:18,p:p.brown,glass:false,arch:false});f.window(28,10,{});f.barrel(20,4);f.logs(24,14,8)});
  k.face(b,3,f=>{f.stud(18,5);f.window(11,9,{p:e});f.window(28,9,{});f.pot(19,4,p.iris)});
  k.gable(b,{axis:'u',p:1.18,over:5,end:4,pal:c,tone});
  k.face({...b,z0:25,z1:49},0,f=>f.window(20,6,{w:3,h:9,p:e,box:p.berry}));
  k.face({...b,z0:25,z1:49},2,f=>f.window(19,6,{w:3,h:9}));
  k.dormer(b,1,17,{pal:c,tone,back:2});
  k.chimney(-9,-9,34,19)
 }});

 def('house','二階建ての家','家',3,3,86,{doors:[2],draw(k,s){
  const c=[p.blue,p.red,p.green][s],e=[p.amber,p.teal,p.red][s],tone=['white','ochre','cream'][s];
  const b=k.box({w:36,d:38,h:23,u:-1,wall:stone(['warm','sand','gray'][s]),rug:c,inside(){room.table(k,-6,8);room.shelf(k,-14,-8,16)}});
  const u=k.box({w:40,d:42,h:22,z:23,u:-1,wall:plaster(tone,{base:0,floors:[0]})});
  k.face(b,0,f=>{f.window(10,8,{w:5,box:p.berry});f.door(29,{p:e,lamp:false});f.lantern(19,16)});
  k.face(u,0,f=>{f.stud(20,3);f.window(10,6,{p:c,box:p.red});f.window(31,6,{p:c,box:p.red});f.brace(16,17,20,5)});
  k.face(b,1,f=>{f.window(10,8,{});f.window(26,8,{});f.bush(18,3,p.amber)});
  k.face(u,1,f=>{f.stud(19,3);f.window(10,6,{p:c});f.window(30,6,{p:c})});
  k.face(b,2,f=>{f.door(9,{w:4,h:18,p:p.brown,glass:false,arch:false});f.window(27,9,{w:3,h:8});f.crate(20,7)});
  k.face(u,2,f=>{f.stud(20,3);f.window(12,6,{});f.window(31,6,{});});
  k.face(b,3,f=>{f.window(24,8,{});f.vine(6,2,20);f.barrel(33,4)});
  k.face(u,3,f=>{f.stud(19,3);f.window(12,6,{p:c});f.window(30,6,{})});
  k.gable(u,{axis:'v',p:1.15,over:4,end:3,pal:c,tone});
  k.dormer(u,0,20,{pal:c,tone,back:2,w:13});
  k.dormer(u,2,20,{pal:c,tone,back:2,w:11});
  k.chimney(-10,13,56,18)
 }});

 def('stonehouse','石造りの家','家',3,3,66,{doors:[1],draw(k,s){
  const c=[p.slate,p.brown,p.teal][s],e=[p.red,p.blue,p.amber][s],t=['warm','sand','gray'][s];
  const b=k.box({w:38,d:40,h:28,u:-1,wall:stone(t),rug:e,inside(){room.bed(k,-10,10,e);room.shelf(k,-15,-10,14)}});
  k.face(b,0,f=>{f.window(8,10,{h:12,arch:true,p:e});f.window(32,10,{h:12,arch:true,p:e});f.door(20,{p:e});f.bush(6);f.bush(34,3,p.amber)});
  k.face(b,1,f=>{f.window(11,10,{h:12,arch:true});f.window(27,10,{h:12,arch:true});f.vine(4,2,22)});
  k.face(b,2,f=>{f.window(29,11,{});f.door(11,{w:4,h:18,p:p.brown,glass:false});f.logs(22,15,10)});
  k.face(b,3,f=>{f.window(19,10,{h:12,arch:true});f.barrel(33);f.pot(5)});
  k.hip(b,{axis:'v',p:1.12,over:5,pal:c});
  k.dormer(b,0,20,{pal:c,tone:'cream',back:4,w:12});
  k.chimney(-4,-12,42,15,{tone:'gray'})
 }});

 def('villa','庭付きの家','家',4,3,72,{doors:[1],draw(k,s){
  // 主屋に直角の棟をつないだ L 字。残った角は小さな庭になる。
  const c=[p.teal,p.berry,p.orange][s],e=[p.red,p.teal,p.blue][s],tone=['cream','white','mint'][s];
  const b=k.box({w:26,d:56,h:25,u:-9,wall:plaster(tone),rug:c,inside(){room.bed(k,-10,-18,e);room.table(k,-8,12)}});
  const n=k.box({w:20,d:26,h:25,u:12,v:14,wall:plaster(tone),rug:e});
  k.face(n,0,f=>{f.window(13,8,{w:6,h:13,box:p.red,p:e})});
  k.face(n,3,f=>f.window(9,9,{w:3}));k.face(n,1,f=>f.window(10,9,{p:e}));
  k.face(b,0,f=>{f.door(36,{p:e});f.window(48,9,{w:3,box:p.amber})});
  k.face(b,1,f=>{f.window(13,9,{p:e})});
  k.face(b,2,f=>{for(const t of [10,26,44])f.window(t,9,{p:t===26?e:null});f.barrel(35,4);f.bush(18);f.bush(50,3,p.iris)});
  k.face(b,3,f=>{f.window(13,9,{});f.vine(22,3,19)});
  k.gable(b,{axis:'v',p:1.25,over:4,end:3,pal:c,tone});
  k.gable({...n,u0:-4},{axis:'u',p:1.15,over:4,end:3,pal:c,tone});
  k.face({...n,z0:25,z1:44},0,f=>f.window(13,4,{w:3,h:8}));
  k.chimney(-12,-14,38,17);
  // 角の庭
  k.flat(4,22,-26,-2,0,(i,j)=>i<1||j<1||i>17||j>23?C('#8a5a3c'):k.hash(F(i/2),F(j/2))%3?C('#4c8f3f'):C('#6cb03f'),-6);
  k.bush(9,-22,p.berry);k.bush(17,-22,p.amber);k.bush(18,-12,p.red);k.pot(8,-13,p.iris)
 }});

 def('row','長屋','家',6,3,74,{doors:[0,2,4],draw(k,s){
  const T=[['cream','rose','sky'],['ochre','white','mint'],['sky','cream','ochre']][s],c=[p.red,p.slate,p.orange][s],E=[[p.teal,p.blue,p.red],[p.red,p.green,p.blue],[p.amber,p.red,p.teal]][s];
  for(let n=0;n<3;n++){
   const b=k.box({w:36,d:30,h:n===1?39:37,u:-2,v:30-n*30,wall:plaster(T[n],{floors:[20]}),rug:E[n],inside(){room.bed(k,-9,30-n*30,E[n])}});
   k.face(b,0,f=>{f.door(9,{w:4,h:18,p:E[n]});f.window(22,7,{w:4,h:10,box:p.red});f.window(9,25,{w:3,h:9,p:E[n]});f.window(22,25,{w:3,h:9,p:E[n]});if(n===1)f.lantern(16,14)});
   k.face(b,2,f=>{f.window(8,25,{w:3,h:9});f.window(21,25,{w:3,h:9});f.door(8,{w:4,h:16,p:p.brown,glass:false,arch:false});f.window(21,8,{w:3,h:8});n===0?f.barrel(15,4):n===1?f.logs(12,8,8):f.pot(15,4)});
   if(n===0)k.face(b,1,f=>{f.window(12,25,{});f.window(25,25,{});f.window(18,8,{});f.bush(7)});
   if(n===2)k.face(b,3,f=>{f.window(12,25,{});f.window(25,25,{});f.vine(18,3,18)})
  }
  const z={u0:-20,u1:16,v0:-45,v1:45,z0:0,z1:38};
  k.gable(z,{axis:'v',p:1.1,over:4,end:2,pal:c,tone:T[0]});
  for(const v of [30,0,-30])k.dormer(z,0,45-v,{pal:c,tone:'cream',back:2,w:11});
  for(const v of [15,-15])k.chimney(-6,v,50,14,{w:7})
 }});

 def('farmhouse','農家','家',4,3,66,{doors:[2],draw(k,s){
  const tone=['cream','ochre','white'][s],e=[p.teal,p.blue,p.red][s];
  const b=k.box({w:38,d:54,h:29,u:-1,wall:plaster(tone),rug:e,inside(){room.oven(k,-8,16);room.table(k,-6,-10)}});
  k.face(b,0,f=>{f.window(11,8,{w:4,p:e,box:p.amber});f.door(33,{w:6,h:19,p:p.brown,glass:false});f.window(47,8,{w:3});});
  k.face(b,1,f=>{f.window(19,8,{p:e});f.barrel(6);f.barrel(33)});
  k.face(b,2,f=>{f.window(12,8,{});f.window(40,8,{});f.logs(18,16,12);f.door(48,{w:4,h:16,p:p.brown,glass:false,arch:false})});
  k.face(b,3,f=>{f.window(19,8,{});f.bush(7);f.bush(31,3,p.red)});
  k.hip(b,{axis:'v',p:1.2,over:5,pal:p.straw,tex:k.thatch()});
  k.dormer(b,0,18,{pal:p.straw,tone,back:3});k.dormer(b,2,30,{pal:p.straw,tone,back:3});
  k.chimney(-4,16,46,18,{tone:'warm'});
  k.sack(23,-2);k.sack(22,-9)
 }});

 // ==== 商い
 def('bakery','パン屋','店',3,3,82,{doors:[2],draw(k,s){
  const c=[p.orange,p.red,p.teal][s],e=[p.teal,p.blue,p.red][s];
  const b=k.box({w:36,d:40,h:24,u:-4,wall:brick(),rug:p.amber,inside(){room.oven(k,-12,-10);room.counter(k,6,8,18)}});
  const u=k.box({w:38,d:42,h:17,z:24,u:-4,wall:plaster('cream',{base:0,floors:[0]})});
  k.face(b,0,f=>{
   // 焼きたての棚が見える大窓
   f.window(12,6,{w:9,h:14,bars:false});
   for(let n=0;n<4;n++){const t=5+n*4.6;for(let i=-1;i<=2;i++){f.px(t+i,8,'#d3752b',5);f.px(t+i,9,'#ffc265',5);f.px(t+i,13,'#d3752b',5);f.px(t+i,14,'#ffe09a',5)}f.box(3,7,19,1,k.oak,5);f.box(3,12,19,1,k.oak,5)}
   f.door(32,{p:e});f.awning(0,24,23,c,9);f.crate(8,6)});
  k.face(u,0,f=>{f.window(12,5,{w:3,h:9,p:e,box:p.red});f.window(30,5,{w:3,h:9,p:e,box:p.red});
   f.sign(21,6,g=>{for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)if(i*i/16+j*j/4<=1.1)g(i,j,j<0?C('#ffc265'):C('#d3752b'));g(-2,-1,k.white);g(1,-1,k.white)})});
  k.face(b,1,f=>{f.window(10,8,{});f.window(26,8,{});f.barrel(18)});
  k.face(u,1,f=>{f.window(12,5,{w:3,h:9});f.window(27,5,{w:3,h:9})});
  k.face(b,2,f=>{f.logs(3,18,14);f.door(31,{w:4,h:17,p:p.brown,glass:false,arch:false})});
  k.face(u,2,f=>f.window(20,5,{w:3,h:9}));
  k.face(b,3,f=>{f.window(24,8,{});f.crate(8,7);});
  k.face(u,3,f=>f.window(20,5,{w:3,h:9,p:e}));
  k.gable(u,{axis:'v',p:1.12,over:4,end:3,pal:c,tone:'cream'});
  k.dormer(u,0,21,{pal:c,back:3,w:12});
  k.chimney(-13,-11,40,34,{w:10});k.sack(-6,-24)
 }});

 def('store','雑貨店','店',3,3,80,{doors:[1],draw(k,s){
  const c=[p.green,p.iris,p.red][s],e=[p.amber,p.teal,p.blue][s],tone=['ochre','sky','cream'][s];
  const b=k.box({w:36,d:42,h:40,u:-4,wall:plaster(tone,{floors:[22]}),rug:c,inside(){room.shelf(k,-14,0,30);room.counter(k,4,-10,14)}});
  k.face(b,0,f=>{f.window(8,6,{w:5,h:13});f.window(34,6,{w:5,h:13});f.door(21,{p:e});f.awning(0,42,22,e,9);
   f.window(9,27,{w:3,h:9,p:c});f.window(33,27,{w:3,h:9,p:c});
   f.sign(21,26,g=>{for(let i=-3;i<=3;i++)for(let j=-2;j<=3;j++)g(i,j,abs(i)===3||j===3?C('#b86b3d'):C('#ffce50'));g(-1,-3,k.white);g(0,-4,k.white);g(1,-3,k.white)});
   f.barrel(16,6);f.crate(38,6)});
  k.face(b,1,f=>{f.window(10,7,{});f.window(26,7,{});f.window(18,27,{w:3,h:9,p:c});f.crate(5,6)});
  k.face(b,2,f=>{f.door(10,{w:4,h:17,p:p.brown,glass:false,arch:false});f.window(28,27,{w:3,h:9});f.window(12,27,{w:3,h:9});f.crate(24,7);f.crate(35,7);f.barrel(30,5)});
  k.face(b,3,f=>{f.window(18,7,{});f.window(18,27,{w:3,h:9,p:c});f.vine(31,3,22)});
  k.gable(b,{axis:'u',p:1.15,over:4,end:3,pal:c,tone});
  k.face({...b,z0:40,z1:62},0,f=>f.window(21,4,{w:3,h:8}));
  k.chimney(-10,9,50,17)
 }});

 def('diner','食堂','店',4,3,78,{doors:[1],draw(k,s){
  const c=[p.red,p.amber,p.teal][s],e=[p.green,p.red,p.amber][s];
  const b=k.box({w:34,d:56,h:26,u:-4,wall:plaster('cream'),rug:c,inside(){room.oven(k,-12,-18);room.table(k,-4,6);room.table(k,-4,20)}});
  k.face(b,0,f=>{f.window(9,7,{w:5,h:12});f.door(22,{p:e,lamp:false});f.window(37,7,{w:5,h:12});f.window(50,7,{w:4,h:12});f.awning(28,28,25,c,12);f.awning(0,15,25,c,9);f.lantern(29,14)});
  k.face(b,1,f=>{f.window(10,8,{p:e});f.window(25,8,{p:e});f.bush(18)});
  k.face(b,2,f=>{f.window(12,8,{});f.door(30,{w:4,h:17,p:p.brown,glass:false,arch:false});f.barrel(38);f.barrel(45);f.crate(20,7)});
  k.face(b,3,f=>{f.window(17,8,{p:e});f.logs(1,10,10)});
  k.gable(b,{axis:'v',p:1.25,over:4,end:4,pal:c});
  k.dormer(b,0,16,{pal:c,back:2,w:13,shut:null});k.dormer(b,0,40,{pal:c,back:2,w:13});
  k.dormer(b,2,28,{pal:c,back:2,w:13});
  k.chimney(-14,-18,30,34,{w:9,tone:'warm'});
  // 角に下げた大鍋の看板
  k.block(17,27,19,29,0,34,(t,z,L)=>t<1?(L?k.pine:k.oak):L?k.oak:k.wood,()=>k.gold);
  k.stamp(18,28,25,g=>{for(let j=-6;j<=5;j++)for(let i=-6;i<=6;i++){const r=i*i+j*j;if(r>40)continue;g(i,j,r>30?k.ink:r>21?k.gold:C('#24504f'))}
   for(let i=-3;i<=3;i++){g(i,0,k.white);g(i,1,C('#ee803b'));if(abs(i)<3)g(i,2,k.white)}g(-1,-3,k.white);g(1,-2,k.white);g(1,-4,k.white)},8)
 }});

 def('tea','紅茶店','店',3,3,72,{doors:[0],draw(k,s){
  const c=[p.teal,p.berry,p.amber][s],e=[p.berry,p.teal,p.red][s];
  const b=k.box({w:34,d:40,h:25,u:-4,wall:plaster('white'),rug:e,inside(){room.table(k,-6,-8);room.shelf(k,-14,6,18)}});
  // 張り出した丸窓の小部屋
  k.drum(13,-9,14,0,25,(w,z,i,m,up,deg)=>{const n=F((deg+720)/18),g=((deg+720)%18)/18;
   if(z<6)return z===5?k.white:w<0?k.stone:k.gray;if(up<=2)return k.oak;
   if(g<.16||z<8||z===19)return w<0?k.oak:k.wood;
   return z<20?(k.lit?k.glow(z>14?'#ffe07a':'#ffb73c'):C(z>15?'#aee6dd':w<0?'#5396a9':'#40658c')):C(w<0?'#fffaf0':'#d9b99c')});
  k.cone(13,-9,17,25,16,c);k.finial(13,-9,40);
  if(k.lit)k.mark('win',24,-9,12,{r:22});
  k.face(b,0,f=>{f.door(10,{p:e,lamp:true})});
  k.face(b,1,f=>{f.window(10,8,{arch:true,p:e});f.window(25,8,{arch:true,p:e});f.pot(17,4,p.iris)});
  k.face(b,2,f=>{f.window(10,8,{arch:true});f.window(30,8,{arch:true});f.bush(20,3,p.berry);f.vine(4,3,19)});
  k.face(b,3,f=>{f.window(12,8,{arch:true,p:e});f.barrel(26)});
  k.gable(b,{axis:'v',p:1.2,over:4,end:3,pal:c,tone:'white'});
  k.dormer(b,2,20,{pal:c,tone:'white',back:2});
  k.chimney(-12,-12,38,14);
  k.face(b,0,f=>f.sign(1,18,g=>{for(let i=-3;i<=2;i++){g(i,0,k.white);g(i,1,k.white);if(i>-3&&i<2)g(i,2,k.white)}g(3,0,k.white);g(3,1,k.white);g(-1,-2,k.sand);g(1,-3,k.sand)}));
  k.pot(18,16,p.red);k.pot(18,3,p.amber)
 }});

 def('florist','花屋','店',2,3,64,{doors:[1],draw(k,s){
  const c=[p.berry,p.green,p.iris][s],e=[p.green,p.berry,p.amber][s];
  const b=k.box({w:32,d:28,h:24,u:-6,wall:plaster('mint'),rug:c,inside(){room.shelf(k,-16,0,20)}});
  k.face(b,0,f=>{f.window(8,6,{w:5,h:13});f.door(21,{w:4,h:19,p:e});f.awning(0,28,23,c,9)});
  k.face(b,1,f=>{f.window(16,8,{p:c,box:p.red});f.bush(5);f.bush(27,3,p.iris)});
  k.face(b,2,f=>{f.window(14,8,{});f.pot(4);f.pot(23,4,p.amber)});
  k.face(b,3,f=>{f.window(16,8,{p:c,box:p.amber});f.vine(27,3,18)});
  k.gable(b,{axis:'u',p:1.2,over:4,end:3,pal:c,tone:'mint'});
  k.face({...b,z0:24,z1:44},0,f=>f.window(14,4,{w:3,h:8,box:p.red}));
  // 店先の花棚
  for(const [v,h] of [[9,9],[2,6]]){}
  k.block(12,2,22,14,0,6,(t,z,L)=>z===4?(L?k.pine:k.oak):t%4===0?k.wood:L?k.oak:k.wood,()=>C('#4c3a2f'));
  for(let n=0;n<9;n++){const u=13.5+(n%3)*3.6,v=3.5+F(n/3)*4;k.stamp(u,v,6,g=>{const a=[p.red,p.amber,p.berry,p.iris][n%4];g(0,0,'#2f7a4a');g(0,-1,'#42994b');g(-1,-1,'#74b83f');g(0,-2,a[3]);g(1,-2,a[2]);g(0,-3,a[5]);g(-1,-3,a[4])},3)}
  k.pot(17,-13,p.iris)
 }});

 def('inn','宿屋','店',5,4,108,{doors:[2],draw(k,s){
  const c=[p.teal,p.red,p.blue][s],e=[p.red,p.amber,p.berry][s];
  const b=k.box({w:50,d:70,h:25,u:-3,wall:stone('warm'),rug:c,inside(){room.counter(k,-4,24,14);for(const v of [-24,-6])room.table(k,2,v);room.bed(k,-16,20,e);room.bed(k,-16,-20,c)}});
  const u=k.box({w:54,d:74,h:23,z:25,u:-3,wall:plaster('cream',{base:0,floors:[0]})});
  k.face(b,0,f=>{f.door(35,{w:7,h:22,p:e,lamp:true});f.lantern(24,16);for(const t of [9,20-3,53,63])if(t!==17)f.window(t,8,{w:4,h:12,arch:true});f.bush(17);f.bush(47,3,p.amber)});
  k.face(u,0,f=>{for(const t of [9,24,50,65])f.window(t,6,{p:c,box:p.red});f.stud(16,3);f.stud(31,3);f.stud(42,3);f.stud(57,3);
   f.sign(37,3,g=>{for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const a=i*i+j*j,d2=(i-2)**2+(j+1)**2;if(a<17&&d2>9)g(i,j,j<0?k.light:k.gold)}})});
  // 二階の張り出し廊下
  k.face(u,0,f=>{for(let t=0;t<74;t+=4){f.box(t,0,1,6,k.wood,9);f.box(t+1,0,1,6,f.L?k.pine:k.oak,9)}f.box(0,6,74,1,f.L?k.sand:k.pine,9);f.box(0,5,74,1,f.L?k.oak:k.wood,9)});
  k.face(b,1,f=>{f.window(12,8,{h:12,arch:true});f.window(36,8,{h:12,arch:true});f.vine(24,3,20);f.barrel(4);f.crate(46,6)});
  k.face(u,1,f=>{f.window(12,6,{p:c});f.window(40,6,{p:c});f.stud(25,3);f.brace(21,18,25,6)});
  k.face(b,2,f=>{f.door(16,{w:5,h:19,p:p.brown,glass:false});for(const t of [36,58])f.window(t,8,{});f.barrel(26);f.barrel(5);f.logs(43,12,12)});
  k.face(u,2,f=>{for(const t of [11,29,47,64])f.window(t,6,{});f.stud(20,3);f.stud(38,3);f.stud(56,3)});
  k.face(b,3,f=>{f.window(14,8,{h:12,arch:true});f.window(36,8,{h:12,arch:true});f.logs(20,10,10)});
  k.face(u,3,f=>{f.window(14,6,{p:c});f.window(40,6,{p:c});f.stud(27,3)});
  const g=k.gable(u,{axis:'v',p:1.05,over:5,end:4,pal:c});
  for(const t of [14,37,60])k.dormer(u,0,t,{pal:c,back:3,w:14,h:10,shut:null});
  for(const t of [20,54])k.dormer(u,2,t,{pal:c,back:3,w:13});
  k.chimney(-15,-22,62,24,{w:9});k.chimney(-15,24,62,20,{w:8})
 }});

 def('tavern','酒場','店',4,3,84,{doors:[2],draw(k,s){
  const c=[p.brown,p.iris,p.red][s],e=[p.red,p.amber,p.green][s];
  const b=k.box({w:36,d:54,h:24,u:-3,wall:stone('sand'),rug:e,inside(){room.counter(k,-10,0,34);room.table(k,6,-14)}});
  const u=k.box({w:40,d:58,h:18,z:24,u:-3,wall:board('dark')});
  k.face(b,0,f=>{f.window(10,7,{w:6,h:12});f.door(35,{w:6,h:21,p:e});f.window(48,8,{w:3,h:10});f.lantern(25,15);f.barrel(5,6);f.barrel(17,6)});
  k.face(u,0,f=>{for(const t of [12,29,46])f.window(t,4,{w:3,h:10,p:e});f.sign(21,2,g=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=3;j++)g(i,j,j<0?k.white:abs(i)===2?k.oak:C('#ffb73c'));g(3,0,k.oak);g(3,2,k.oak);g(4,1,k.oak);g(-1,-3,k.white);g(1,-3,k.white)})});
  k.face(b,1,f=>{f.window(18,8,{});f.barrel(8);f.barrel(28)});k.face(u,1,f=>f.window(20,4,{w:3,h:10,p:e}));
  k.face(b,2,f=>{f.door(12,{w:5,h:18,p:p.brown,glass:false});for(const t of [24,31,38,45])f.barrel(t,5);f.barrel(28,12);f.barrel(35,12)});
  k.face(u,2,f=>{f.window(16,4,{w:3,h:10});f.window(42,4,{w:3,h:10})});
  k.face(b,3,f=>{f.window(18,8,{});f.logs(2,11,12)});k.face(u,3,f=>f.window(20,4,{w:3,h:10}));
  k.gable(u,{axis:'v',p:1.1,over:4,end:4,pal:c,wall:board('dark')});
  k.dormer(u,0,29,{pal:c,back:2,w:15});k.chimney(-12,16,56,18,{tone:'sand'})
 }});

 def('stall','露店','店',2,2,42,{doors:[0,1],draw(k,s){
  const c=[p.red,p.teal,p.amber][s];
  for(const [u,v] of [[-12,-13],[-12,13],[10,-13],[10,13]])k.block(u-1,v-1,u+1,v+1,0,u<0?31:25,(t,z,L)=>t?(L?k.oak:k.wood):(L?k.pine:k.oak));
  k.block(-2,-13,9,13,0,9,(t,z,L)=>z===8?(L?k.sand:k.pine):z===7?k.ink:t%5===0?k.wood:L?k.pine:k.oak,()=>k.wood);
  const goods=[[p.red,p.amber,p.green,p.orange],[p.blue,p.berry,p.iris,p.teal],[p.straw,p.brown,p.amber,p.red]][s];
  for(let a=0;a<4;a++)for(let n=0;n<8;n++){const g=goods[a];k.stamp(-.5+(n%3)*3.2,-10.5+a*6.6+F(n/3)*1.9,9,e=>{e(0,0,g[1]);e(1,0,g[1]);e(0,-1,g[3]);e(1,-1,g[2]);e(0,-2,g[5]);e(1,-2,g[4])},3)}
  k.crate(-9,-9,4);k.sack(-9,7);
  const T=k.stripes(c);
  for(const [d,run] of [[0,17],[2,10]])k.slope({d,base:d===0?-4:4,rz:39,run,p:.62,a:-17,b:17,tex:T,bias:2});
  k.vface(0,13,-17,17,24,29,(t,z,L)=>{const n=F((t+383)/4)&1,e=(t+383)%4;return z===0?(e===0||e===3?0:k.ink):n?c[L?3:1]:L?k.sand:C('#d39a74')},4);
  k.vface(2,6,-17,17,29,34,(t,z,L)=>{const n=F((t+383)/4)&1,e=(t+383)%4;return z===0?(e===0||e===3?0:k.ink):n?c[L?3:1]:L?k.sand:C('#d39a74')},4);
  for(const d of [1,3])k.vface(d,17,d===1?-14:-13,d===1?13:14,t=>{const u=d===1?t:-t;return 39-.62*abs(u+4)-3},t=>{const u=d===1?t:-t;return 39-.62*abs(u+4)+1},(t,z,L)=>z<1?k.ink:c[L?4:2],3);
  k.stamp(9,-12,15,e=>{for(let j=0;j<5;j++)for(let i=-2;i<=2;i++)e(i,-j,abs(i)===2||j===4?k.ink:k.lit?k.glow('#ffd060'):k.gold)},5);
  if(k.lit)k.mark('lamp',9,-12,17,{r:34})
 }});

 // ==== 仕事場
 def('smithy','鍛冶屋','仕事',4,3,74,{doors:[2],draw(k,s){
  const c=[p.slate,p.brown,p.red][s];
  const b=k.box({w:36,d:34,h:25,u:-4,v:-10,wall:stone('gray'),rug:p.slate,room:false,inside(){room.oven(k,-10,-8)}});
  k.face(b,0,f=>{f.window(27,8,{h:10});f.door(9,{p:p.blue,glass:false});f.sign(18,16,g=>{for(let i=-4;i<=4;i++)g(i,-2,k.white);for(let i=-2;i<=3;i++)g(i,-1,k.stone);g(0,0,k.stone);g(0,1,k.stone);for(let i=-3;i<=3;i++)g(i,2,k.gray)})});
  k.face(b,2,f=>{f.window(17,9,{});f.logs(2,10,12);f.barrel(28)});
  k.face(b,3,f=>{f.window(18,9,{});f.crate(30,6);f.barrel(5)});
  k.gable(b,{axis:'v',p:1.2,over:4,end:3,pal:c,wall:stone('gray')});
  // 吹き放しの火床
  for(const [u,v] of [[11,28],[-20,28],[11,9]])k.block(u-2,v-2,u+2,v+2,0,22,(t,z,L)=>t<1?(L?k.pine:k.oak):t<3?(L?k.oak:k.wood):k.ink);
  k.flat(-22,14,8,30,1,(i,j,u,v)=>(F(u/6)+F(v/6))&1?C('#8d8494'):C('#a59a9f'),-4);
  k.block(-20,14,-4,28,0,13,(t,z,L)=>abs(t-7)<5&&z>3&&z<11?k.glow(z<6?'#ffe07a':z<8?'#ff9226':'#d8391c'):(t+(F(z/4)&1)*3)%7===0||z%4===0?C('#5d5468'):L?k.stone:k.gray,()=>C('#6b6072'));
  k.mark(k.lit?'win':'ember',-2,20,8,{r:34});
  k.block(0,16,7,20,0,8,(t,z,L)=>z>5?(L?k.stone:k.gray):t>1&&t<4?k.slate:0,()=>k.white);
  k.slope({d:1,base:7,rz:35,run:25,p:.45,a:-24,b:15,tex:k.tiles(c,5),bias:1});
  if(k.seen(1))k.vface(1,32,-24,15,21,25,(t,z,L)=>z<1?k.ink:c[L?3:1],3);
  if(k.seen(0))k.vface(0,15,-32,-7,t=>35-.45*(-t-7)-3,t=>35-.45*(-t-7)+1,(t,z,L)=>z<1?k.ink:k.oak,3);
  k.chimney(-15,21,13,48,{w:11,tone:'gray'});k.keg(16,24)
 }});

 def('workshop','木工所','仕事',4,3,64,{doors:[1],draw(k,s){
  const c=[p.green,p.orange,p.blue][s];
  const b=k.box({w:36,d:36,h:25,u:-4,v:-10,wall:board('oak'),rug:p.green,room:false,inside(){room.counter(k,0,-6,20)}});
  k.face(b,0,f=>{f.door(12,{w:7,h:20,p:p.brown,glass:false,arch:false});f.window(27,9,{h:10,p:c});
   f.sign(20,18,g=>{for(let i=-4;i<=3;i++)g(i,i>0?0:-1,k.white);for(let i=-3;i<=3;i+=2)g(i,1,k.stone);g(3,-1,k.oak);g(4,-2,k.oak);g(4,0,k.oak)})});
  k.face(b,2,f=>{f.window(10,9,{});f.window(26,9,{});f.crate(18,7)});
  k.face(b,3,f=>{f.window(18,9,{p:c});f.logs(1,11,14)});
  k.gable(b,{axis:'u',p:1.12,over:4,end:3,pal:c,wall:board('dark')});
  k.face({...b,z0:25,z1:45},0,f=>{f.window(18,5,{w:3,h:8})});
  // 材木置き場
  for(const [u,v] of [[10,27],[-20,27]])k.block(u-1.5,v-1.5,u+1.5,v+1.5,0,19,(t,z,L)=>t<1?(L?k.pine:k.oak):L?k.oak:k.wood);
  for(let n=0;n<3;n++)k.block(-19,10+n*4,7-n*3,14+n*4+(n?0:3),0,11-n*3,(t,z,L)=>{const y=z%4,x=t%5;return y===0?k.ink:L?(y===3?C('#ffd9a0'):k.pine):x===0?k.ink:x>1&&x<4&&y===2?C('#ffd9a0'):k.oak},(i,j)=>F(j)%3===0?k.oak:C('#ffd9a0'));
  k.slope({d:1,base:7,rz:31,run:24,p:.42,a:-23,b:14,tex:k.tiles(c,5),bias:1});
  if(k.seen(1))k.vface(1,31,-23,14,18,22,(t,z,L)=>z<1?k.ink:c[L?3:1],3);
  if(k.seen(0))k.vface(0,14,-31,-7,t=>31-.42*(-t-7)-3,t=>31-.42*(-t-7)+1,(t,z,L)=>z<1?k.ink:k.oak,3);
  // 切りかけの丸太台
  k.block(16,-2,20,12,2,6,(t,z,L)=>L?k.oak:z===3?C('#ffd9a0'):k.pine,()=>C('#c98a55'));k.block(17,0,19,2,0,2,()=>k.wood);k.block(17,8,19,10,0,2,()=>k.wood)
 }});

 def('barn','納屋','仕事',4,4,78,{doors:[2],draw(k,s){
  const t=['red','oak','teal'][s],c=[p.slate,p.brown,p.straw][s];
  const b=k.box({w:54,d:52,h:26,wall:board(t,{step:5}),rug:p.straw,room:false,inside(){for(const [u,v] of [[-14,12],[-14,0],[-14,-12]])k.block(u-6,v-5,u+6,v+5,1,8,(a,z,L)=>a%3===0?C('#94632f'):L?C('#efc866'):C('#bd8638'),(i,j)=>F(i+j)%3===0?C('#d9a748'):C('#ffe99c'))}});
  k.face(b,0,f=>{
   for(let i=0;i<22;i++)for(let j=0;j<22;j++){const e=min(i,21-i,21-j),x=abs(i-j)<1.5||abs(i+j-21)<1.5;f.px(24+i-1,j,e<2?k.white:i===10||i===11?k.ink:x&&j<21?k.sand:Kit.api.boards[t][f.L?0:1][1],3)}
   f.window(12,10,{w:4});});
  k.face(b,1,f=>{for(const x of [13,40])f.window(x,10,{w:4});f.crate(26,7)});
  k.face(b,2,f=>{f.window(12,10,{});f.logs(20,22,14);f.barrel(46)});
  k.face(b,3,f=>{for(const x of [13,40])f.window(x,10,{w:4});f.barrel(26);f.barrel(33)});
  // 腰折れ屋根
  const T=k.tiles(c,7),W=board(t,{step:5});
  for(const d of [0,2]){
   if(!k.seen(d))continue;
   const top=x=>{const a=abs(x+.5);return a<16?62-a*.55:53.2-(a-16)*2.05};
   k.vface(d,27,-26,26,26,top,(x,z,L,up)=>up<=2?k.ink:up<=5?Kit.api.boards[t][L?0:1][0]:abs(x-26)<6&&z>7&&z<19?(abs(x-26)>4||z<9||z>17?k.white:k.ink):W(52,d)(x,z+30,L,up+6),.5)
  }
  for(const d of [1,3]){
   k.slope({d,base:0,rz:65,run:16,p:.55,a:-30,b:30,tex:T});
   k.slope({d,base:16,rz:56.2,run:15,p:2.05,a:-30,b:30,tex:(x,dn,L)=>T(x,dn+4,L)});
   if(k.seen(d))k.vface(d,31,-30,30,23,27,(x,z,L)=>z<1?k.ink:c[L?3:1],1)
  }
  for(const d of [0,2]){
   if(!k.seen(d))continue;
   const top=x=>{const a=abs(x+.5);return R(a<16?65-a*.55:56.2-(a-16)*2.05)+1};
   k.vface(d,30,-31,31,x=>top(x)-6,top,(x,z,L,up)=>up<=1?c[L?5:4]:up<=2?c[0]:up<=5?k.white:k.ink,1.5)
  }
  k.sack(30,24);k.sack(30,17)
 }});

 def('warehouse','倉庫','港',4,5,80,{doors:[2],draw(k,s){
  const c=[p.brown,p.slate,p.teal][s],t=['warm','sand','gray'][s];
  const b=k.box({w:72,d:54,h:32,wall:stone(t,{row:7,len:11}),rug:c,room:false,inside(){for(let n=0;n<8;n++)k.crate(-26+(n%4)*13,n<4?-15:14,5);for(let n=0;n<3;n++)k.keg(22,-8+n*8)}});
  const gate=f=>{for(let i=-10;i<=10;i++){const h=24-R(10-sqrt(max(0,100-i*i)))*.8;for(let j=0;j<h;j++)f.px(36+i-1,j,abs(i)===10||j>=h-1?k.ink:abs(i)===9||j>=h-2?k.white:i===0?k.ink:j===4||j===14?k.stone:(i+30)%4===0?k.wood:f.L?k.oak:k.wood,3)}};
  k.face(b,0,f=>{gate(f);f.window(12,12,{w:4,h:11,arch:true});f.crate(8,8);f.crate(19,8);f.barrel(13,15)});
  k.face(b,1,f=>{for(const x of [14,36,58])f.window(x,14,{w:4,h:10,arch:true});f.crate(25,7);f.barrel(47)});
  k.face(b,2,f=>{f.window(14,14,{w:4,h:10,arch:true});f.window(40,14,{w:4,h:10,arch:true});f.barrel(22);f.barrel(29);f.crate(48,7)});
  k.face(b,3,f=>{for(const x of [14,36,58])f.window(x,14,{w:4,h:10,arch:true});f.crate(47,7);f.crate(25,7)});
  k.gable(b,{axis:'u',p:1.05,over:4,end:4,pal:c,wall:stone(t,{quoin:false})});
  k.face({...b,z0:32,z1:60},0,f=>{
   for(let i=-5;i<=5;i++)for(let j=0;j<13;j++)f.px(27+i,3+j,abs(i)===5||j===12?k.white:i===0?k.ink:f.L?k.oak:k.wood,3);
   // 荷揚げの梁と綱
   for(let i=0;i<13;i++){const [u,v,z]=f.out(27,i,22);k.stamp(u,v,z,e=>{e(0,0,k.ink);e(0,-1,k.pine);e(0,-2,k.oak)},4)}
   const [u,v,z]=f.out(27,12,21);k.stamp(u,v,z,e=>{for(let j=1;j<16;j++)e(0,j,k.sand);for(let j=0;j<7;j++)for(let i=-4;i<=4;i++)e(i,16+j,abs(i)===4||j===0||j===6?k.pine:k.oak)},10)});
  k.face({...b,z0:32,z1:60},2,f=>f.window(27,5,{w:4,h:9,arch:true}))
 }});

 def('fisher','漁師小屋','港',3,2,56,{doors:[1],draw(k,s){
  const t=['teal','oak','gray'][s],c=[p.slate,p.teal,p.orange][s];
  const b=k.box({w:26,d:38,h:21,u:-2,z:3,wall:board(t),rug:p.blue,inside(){room.bed(k,-3,-10,p.teal)}});
  for(const u of [-14,10])for(const v of [-17,0,17])k.block(u-1,v-1,u+1,v+1,0,3,()=>k.wood);
  k.face(b,0,f=>{f.door(19,{w:4,h:17,p:p.red,step:false});f.window(8,7,{w:3,h:8,p:p.red});f.window(31,7,{w:3,h:8});
   // 干した網と浮き
   for(let i=0;i<13;i++)for(let j=0;j<8;j++)if((i+j)%3===0||(i-j+30)%3===0)f.px(25+i,2+j-R(sin(i/12*PI)*3),'#f0dcae',6);for(let i=0;i<4;i++){f.box(26+i*3,0,2,2,i%2?p.red[3]:p.amber[4],7)}});
  k.face(b,1,f=>{f.window(13,7,{w:3,h:8});f.barrel(4)});
  k.face(b,2,f=>{f.window(10,7,{w:3,h:8});f.window(28,7,{w:3,h:8});f.crate(19,6);f.barrel(35)});
  k.face(b,3,f=>{f.window(13,7,{w:3,h:8});f.barrel(22)});
  k.gable(b,{axis:'v',p:1.2,over:4,end:3,pal:c,wall:board(t)});
  k.chimney(-6,10,34,13,{w:6,tone:'gray'})
 }});

 // ==== 公共・ランドマーク
 def('church','教会','公共',4,7,150,{doors:[1],draw(k,s){
  const c=[p.teal,p.blue,p.red][s];
  // 正面に鐘楼、奥へ身廊、突き当たりに丸い後陣。
  const n=k.box({w:62,d:44,h:36,u:-11,v:0,wall:stone('warm',{row:7,len:11}),rug:p.red,inside(){for(let i=0;i<4;i++)for(const v of [-10,10])k.block(-30+i*11,v-6,-27+i*11,v+6,1,6,(t,z,L)=>L?k.pine:k.oak,()=>k.sand);k.stamp(-38,0,1,e=>{for(let j=0;j<12;j++)e(0,-j,k.gold);for(let i=-3;i<=3;i++)e(i,-8,k.gold)})}});
  k.drum(-42,0,24,0,30,(w,z,i,m,up,deg)=>{const a=F((deg+720)/9),g=(deg+720)%45;if(up<3)return k.stone;if(g>17&&g<28&&z>8&&z<23)return g<19||g>26?k.ink:k.lit?k.glow(z>16?'#ffe07a':'#ff9226'):C(z%4<2?'#53cab1':'#4e82cb');if(z%7===0||a%2===0&&(deg+720)%9<1.4)return C('#c9b39f');return C(w<-.1?'#f3e6ce':w<.4?'#dcc8b6':'#b5a6ac')});
  k.cone(-42,0,27,30,20,c);
  const stained=(f,t,z,h)=>{f.window(t,z,{w:4,h,arch:true,bars:false});if(!k.low)for(let j=2;j<h-3;j++)for(let i=-2;i<=2;i++){const g=[p.teal,p.red,p.amber,p.blue,p.iris][(F(j/3)+abs(i))%5];f.px(t+i,z+j,k.lit?k.glow(['#7ff0d8','#ff9a7a','#ffe07a','#9fd4ff','#e0b0ff'][(F(j/3)+abs(i))%5]):g[f.L?4:3],5)}};
  for(const d of [1,3])k.face(n,d,f=>{for(const t of [12,29,46])stained(f,d===1?t:62-t,9,20);for(const t of [3,20,37,54]){f.box((d===1?t:61-t),0,4,28,f.L?k.white:k.stone,4);f.box((d===1?t+3:61-t),0,1,28,f.L?k.stone:k.gray,5)}f.bush(d===1?33:20,4)});
  k.gable(n,{axis:'u',p:1.2,over:5,end:3,pal:c,wall:stone('warm',{quoin:false})});
  const tw=k.box({w:28,d:28,h:84,u:32,v:8,wall:stone('warm',{row:7,len:9}),rug:p.red,room:false});
  k.face(n,0,f=>f.window(36,12,{w:3,h:14,arch:true}));
  k.face(tw,0,f=>{f.door(14,{w:7,h:24,p:c,lamp:true});
   if(!k.low)for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const r=i*i+j*j;if(r>40)continue;f.px(14+i,36+j,r>30?k.ink:r>23?k.gold:(i===0||j===0||abs(i)===abs(j))?c[1]:k.lit?k.glow(r>9?'#ff9a7a':'#ffe07a'):[p.red,p.teal,p.amber,p.blue][(i>0?1:0)+(j>0?2:0)][4],4)}});
  k.face(tw,1,f=>stained(f,14,14,18));k.face(tw,3,f=>stained(f,14,14,18));
  for(let d=0;d<4;d++)k.face(tw,d,f=>{
   f.box(0,50,28,2,f.L?k.white:k.stone,3);f.box(0,49,28,1,f.L?k.stone:k.gray,3);
   if(k.low)return;
   for(let i=-6;i<=6;i++){const h=17-R(6-sqrt(36-i*i));for(let j=0;j<h;j++)f.px(14+i,54+j,abs(i)===6||j===h-1?k.white:abs(i)===5?k.stone:j>4&&j<12&&abs(i)<5-F((j-4)/3)?(i<0?k.gold:k.brass):j===4&&abs(i)<5?k.light:C('#4a3550'),4)}
  });
  k.hip(tw,{axis:'u',p:2.6,over:4,pal:c,z:84});k.finial(32,8,122)
 }});

 def('hall','役場','公共',5,4,112,{doors:[2],draw(k,s){
  const c=[p.red,p.blue,p.green][s],e=[p.blue,p.red,p.amber][s];
  const b=k.box({w:50,d:70,h:44,u:-4,wall:stone('sand',{row:7,len:11}),rug:e,inside(){room.counter(k,-4,0,30);room.shelf(k,-22,22,18);room.shelf(k,-22,-22,18)}});
  const banner=(f,t,z,h)=>{for(let i=-3;i<=3;i++)for(let j=0;j<h-abs(i);j++)f.px(t+i,z+h-j-1+0,j===0?k.gold:abs(i)===3?e[1]:j>4&&j<9&&abs(i)<2?k.gold:e[f.L?3:2],5)};
  k.face(b,0,f=>{f.door(35,{w:8,h:25,p:e,lamp:true});f.lantern(22,17);for(const t of [9,61])f.window(t,8,{w:5,h:14,arch:true});for(const t of [9,22,35,48,61])f.window(t,28,{w:4,h:12,arch:true});f.box(0,24,70,2,f.L?k.white:k.stone,3);banner(f,17,20-6,16);banner(f,53,20-6,16)});
  k.face(b,1,f=>{for(const t of [10,25,40]){f.window(t,8,{w:4,h:13,arch:true});f.window(t,28,{w:4,h:12,arch:true})}f.box(0,24,50,2,f.L?k.white:k.stone,3);f.bush(18);f.bush(33,3,p.red)});
  k.face(b,2,f=>{for(const t of [12,30,58])f.window(t,8,{w:4,h:13});for(const t of [12,30,46,60])f.window(t,28,{w:4,h:12});f.door(45,{w:5,h:19,p:p.brown,glass:false});f.crate(21,7);f.barrel(5);f.box(0,24,70,1,k.gray,3)});
  k.face(b,3,f=>{for(const t of [10,25,40]){f.window(t,8,{w:4,h:13,arch:true});f.window(t,28,{w:4,h:12,arch:true})}f.box(0,24,50,2,f.L?k.white:k.stone,3);f.vine(18,3,36)});
  k.hip(b,{axis:'v',p:.92,over:5,pal:c});
  for(const t of [16,54])k.dormer(b,0,t,{pal:c,tone:'cream',back:4,w:13});
  // 棟の上の小さな鐘塔
  const t=k.box({w:16,d:16,h:26,z:58,u:-4,wall:plaster('cream',{base:0})});
  for(let d=0;d<4;d++)k.face(t,d,f=>{for(let i=-4;i<=4;i++){const h=14-R(4-sqrt(16-i*i));for(let j=0;j<h;j++)f.px(8+i,9+j,abs(i)===4||j===h-1?k.oak:j>3&&j<10&&abs(i)<3?(i<0?k.gold:k.brass):C('#4a3550'),4)}});
  k.hip(t,{axis:'v',p:1.6,over:3,pal:e,z:84});k.flag(-4,0,100,e)
 }});

 def('clock','時計塔','公共',3,3,146,{doors:[1],draw(k,s){
  const c=[p.blue,p.red,p.teal][s];
  const b=k.box({w:36,d:36,h:20,wall:stone('gray',{row:6}),rug:c,room:false});
  k.block(-17,-17,17,17,20,22,(t,z,L)=>L?k.white:k.stone,()=>k.stone);
  const t=k.box({w:28,d:28,h:80,z:20,wall:stone('warm',{row:7,len:9})});
  k.face(b,0,f=>f.door(18,{w:6,h:18,p:c,step:true}));
  k.face(b,2,f=>{f.crate(8,7);f.barrel(28)});k.face(b,1,f=>f.bush(18));k.face(b,3,f=>f.bush(18,3,p.amber));
  for(let d=0;d<4;d++)k.face(t,d,f=>{
   f.window(14,8,{w:3,h:13,arch:true});f.window(14,27,{w:3,h:11,arch:true});
   f.box(0,43,28,2,f.L?k.white:k.stone,3);f.box(0,71,28,2,f.L?k.white:k.stone,3);
   for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){const r=i*i+j*j;if(r>108)continue;
    const tick=r>58&&r<82&&(i===0||j===0||(abs(abs(i)-abs(j))<1));
    const hand=(i>=0&&i<=5&&j===F(i*.5))||(i===0&&j>=0&&j<=7);
    f.px(14+i,57+j,r>92?k.ink:r>78?k.gold:hand||r<3?k.ink:tick?k.wood:k.lit?k.glow(r<30?'#fff8c4':'#ffe6a0'):f.L?k.white:C('#f0dcc0'),4)}
  });
  k.hip(t,{axis:'u',p:2,over:3,pal:c,z:100});k.finial(0,0,130);
  if(k.lit)k.mark('lamp',0,0,60,{r:60})
 }});

 def('manor','領主館','公共',7,5,116,{doors:[3],draw(k,s){
  const c=[p.blue,p.teal,p.berry][s],e=[p.red,p.amber,p.blue][s];
  const b=k.box({w:48,d:88,h:46,u:-10,wall:plaster('white',{base:7,floors:[25]}),rug:c,inside(){room.table(k,-10,0,9);room.bed(k,-20,30,e);room.shelf(k,-28,-20,24);room.shelf(k,-28,8,18)}});
  const wings=[];
  for(const v of [38,-38]){
   const n=k.box({w:62,d:26,h:46,u:-2,v,wall:plaster('white',{base:7,floors:[25]}),rug:e});wings.push(n);
   k.face(n,0,f=>{f.window(13,10,{w:5,h:12,p:c,box:p.red});f.window(13,30,{w:5,h:12,p:c})});
   k.face(n,2,f=>{f.window(13,10,{});f.window(13,30,{})});
   k.face(n,v>0?1:3,f=>{for(const t of [12,31,50]){f.window(t,10,{p:c});f.window(t,30,{p:c})}f.bush(21);f.bush(41,3,p.iris)});
   k.gable(n,{axis:'u',p:1.2,over:4,end:3,pal:c,tone:'white'});
   k.face({...n,z0:46,z1:66},0,f=>f.window(13,3,{w:3,h:8,arch:true}));
   k.chimney(-20,v,54,20,{w:8,tone:'warm'})
  }
  k.gable({...b,v0:-30,v1:30},{axis:'v',p:1.05,over:5,end:0,pal:c,tone:'white'});
  k.face(b,0,f=>{for(const t of [26,62])f.window(t,10,{w:4,h:12,p:c});for(const t of [26,62])f.window(t,30,{w:4,h:12,p:c})});
  k.face(b,2,f=>{for(const t of [27,44,61]){f.window(t,30,{});if(t!==44)f.window(t,10,{})}f.door(44,{w:6,h:21,p:p.brown});f.pot(36);f.pot(52)});
  // 玄関の張り出しと露台
  const o=k.box({w:16,d:26,h:25,u:20,wall:stone('warm'),rug:e});
  k.flat(12,28,-13,13,25,(i,j)=>min(i,j,16-i,26-j)<1.5?k.white:(F(i/4)+F(j/4))&1?C('#d9c8b4'):C('#efe0c8'));
  k.face(o,0,f=>{f.door(13,{w:7,h:22,p:e,lamp:false});f.lantern(2,15);f.lantern(24,15)});
  if(!k.low)for(const [d,n] of [[0,26],[1,16],[3,16]])k.face({...o,z0:25,z1:33},d,f=>{for(let t=0;t<n;t+=3){f.box(t,0,2,5,f.L?k.white:k.stone,3)}f.box(0,5,n,2,f.L?k.white:k.stone,3)});
  k.dormer(b,0,44,{pal:c,tone:'white',back:2,w:20});
  for(const t of [28,60])k.dormer(b,2,t,{pal:c,tone:'white',back:3,w:12});
  k.flag(4,0,94,e);
  k.bush(34,20,p.red);k.bush(34,-20,p.red);k.bush(34,28,p.amber);k.bush(34,-28,p.amber)
 }});

 // 塔。円筒に狭間と円錐の屋根を載せる。
 function tower(k,u,v,r,h,c,{cap=26,flag=null,tone='blue',windows=true}={}){
  const s=k.stones[tone];
  k.drum(u,v,r,0,h,(w,z,i,m,up,deg)=>{
   const L=w<.05,row=F(z/6),a=F((deg+720+(row&1)*13)/26),g=(deg+720+(row&1)*13)%26,o=L?0:3;
   const wd=(deg+720)%90;
   if(windows&&abs(wd-45)<9&&[16,34,52].some(y=>z>=y&&z<y+10&&y+14<h)){const e=abs(wd-45)>6||[16,34,52].includes(z)||[25,43,61].includes(z);return e?k.ink:k.lit?k.glow(z%6<3?'#ffe07a':'#ffb73c'):C(L?'#5396a9':'#40658c')}
   if(up<=2)return s[o+2];if(up<=5)return s[o+1];if(z<3)return s[o+1];
   if(z%6===0||g<2.4)return s[o+1];if(z%6===5&&w<-.2)return s[2];
   return w>.72?s[4]:s[o][k.hash(a,row)%3]
  });
  if(k.low)return;
  // 胸壁
  for(let a=0;a<360;a+=30){const x=u+cos(a*PI/180)*(r/1.414),y=v+sin(a*PI/180)*(r/1.414);k.block(x-2,y-2,x+2,y+2,h,h+5,(t,z,L)=>L?k.white:s[3][0],()=>k.white)}
  k.disc(u,v,r-1,h,()=>s[4]);
  if(cap){k.drum(u,v,r-3,h,h+6,(w)=>w<0?s[0][0]:s[3][0]);k.cone(u,v,r+1,h+6,cap,c);flag?k.flag(u,v,h+cap+5,flag):k.finial(u,v,h+cap+4)}
 }
 def('castle','小さな城','公共',8,8,168,{doors:[4],draw(k,s){
  const c=[p.blue,p.red,p.iris][s],e=[p.red,p.blue,p.amber][s],W=n=>k.tex.stone(n,{tone:'blue',row:6,len:10,quoin:false});
  // 中庭
  k.flat(-50,50,-50,50,1,(i,j,u,v)=>{const a=F((u+100)/8),b=F((v+100)/8);return (u+100)%8<1||(v+100)%8<1?C('#a69a94'):abs(v)<9?C(['#f0dcb8','#e6cfa8'][k.hash(a,b)%2]):C(['#cdbfae','#d8cab6','#c4b5a7'][k.hash(a,b)%3])},-8);
  const wall=(w,d,u,v,h)=>{
   const b=k.box({w,d,h,u,v,wall:W,rug:c,room:false,top:(i,j)=>(F(i/5)+F(j/5))&1?C('#aab4c4'):C('#bcc5d0')});
   if(!k.low){
    // 城壁の上の狭間
    const len=max(w,d);for(let n=-len/2+3;n<len/2;n+=9)for(const o of [-1,1]){const x=w>d?u+n:u+o*(w/2-1.5),y=w>d?v+o*(d/2-1.5):v+n;k.block(x-(w>d?2.5:1.5),y-(w>d?1.5:2.5),x+(w>d?2.5:1.5),y+(w>d?1.5:2.5),h,h+5,(t,z,L)=>L?C('#e6ebe8'):C('#97a1b6'),()=>k.white)}
   }
   return b
  };
  const back=wall(12,100,-50,0,28),l=wall(100,12,0,50,28),r=wall(100,12,0,-50,28);
  const f1=wall(12,34,50,33,28),f2=wall(12,34,50,-33,28);
  k.face(l,1,f=>{for(const t of [25,50,75])f.window(t,10,{w:3,h:11,arch:true})});
  k.face(r,3,f=>{for(const t of [25,50,75])f.window(t,10,{w:3,h:11,arch:true});f.vine(38,2,24)});
  k.face(back,2,f=>{for(const t of [24,76])f.window(t,10,{w:3,h:11,arch:true});f.door(50,{w:6,h:20,p:p.brown,glass:false});f.crate(38,7);f.barrel(62)});
  for(const [b,x] of [[f1,17],[f2,17]])k.face(b,0,f=>{for(let i=-4;i<=4;i++)for(let j=0;j<19-abs(i);j++)f.px(x+i,24-j,j===0?k.gold:abs(i)===4?e[1]:j>5&&j<12&&abs(i)<3-abs(j-8)*.6?k.gold:e[f.L?3:2],5)});
  // 門楼
  const g=k.box({w:18,d:34,h:40,u:50,wall:W,rug:e,room:false,top:()=>C('#bcc5d0')});
  k.face(g,0,f=>{for(let i=-9;i<=9;i++){const h=25-R(9-sqrt(81-i*i));for(let j=0;j<h;j++)f.px(17+i-1,j,abs(i)===9||j===h-1?k.ink:abs(i)===8||j===h-2?k.white:k.lit&&j<h-5?k.glow(j%5===0?'#c9722c':'#ffd98a'):j>h-8?(i%3===0||j%3===0?k.gray:C('#3a2c44')):C(abs(i)<6?'#b98a5e':'#6b4a42'),4)}f.lantern(3,18);f.lantern(31,18);f.window(17,29,{w:3,h:8,arch:true})});
  k.face(g,2,f=>{for(let i=-8;i<=8;i++){const h=23-R(8-sqrt(64-i*i));for(let j=0;j<h;j++)f.px(17+i,j,abs(i)===8||j===h-1?k.white:C('#4b3a50'),4)}});
  if(!k.low)for(const v of [-14,-5,5,14])for(const u of [42,58])k.block(u-2,v-2.5,u+2,v+2.5,40,45,(t,z,L)=>L?C('#e6ebe8'):C('#97a1b6'),()=>k.white);
  for(const [u,v] of [[50,50],[50,-50]])tower(k,u,v,17,48,c,{cap:27});
  for(const [u,v] of [[-50,50],[-50,-50]])tower(k,u,v,17,56,c,{cap:30,flag:e});
  // 主塔と居館
  const m=k.box({w:44,d:60,h:62,u:-18,wall:n=>k.tex.stone(n,{tone:'warm',row:7,len:11}),rug:e,inside(){room.table(k,-14,0,9);room.shelf(k,-34,18,18);room.bed(k,-22,-18,c)}});
  k.face(m,0,f=>{f.door(30,{w:7,h:23,p:c,lamp:true});for(const t of [11,49]){f.window(t,12,{w:4,h:13,arch:true});f.window(t,38,{w:4,h:14,arch:true})}f.window(30,36,{w:6,h:18,arch:true})});
  k.face(m,1,f=>{for(const t of [11,33])for(const z of [34])f.window(t,z,{w:4,h:14,arch:true})});
  k.face(m,2,f=>{for(const t of [12,30,48])f.window(t,38,{w:4,h:13,arch:true})});
  k.face(m,3,f=>{for(const t of [11,33])f.window(t,36,{w:4,h:14,arch:true})});
  k.hip(m,{axis:'v',p:1.15,over:4,pal:c});
  k.dormer(m,0,30,{pal:c,tone:'white',back:3,w:15});
  if(!k.low){tower(k,-30,-26,15,92,c,{cap:34,flag:e,tone:'warm'});tower(k,-30,26,12,76,c,{cap:26,tone:'warm'})}
  k.bush(22,28,p.red);k.bush(32,28,p.amber);k.bush(22,-28,p.red);k.bush(32,-28,p.amber);k.pot(8,20,p.iris);k.pot(8,-20,p.iris)
 }});

 def('windmill','風車','仕事',3,3,122,{doors:[1],sails:true,draw(k,s){
  const c=[p.red,p.blue,p.brown][s];
  k.drum(0,0,28,0,8,(w,z,i,m,up)=>up<2?k.white:(i+(F(z/4)&1)*4+90)%9===0||z%4===0?k.gray:w<0?k.stone:C('#a394a0'));
  k.disc(0,0,28,8,(r)=>r>.86?k.sand:C('#c98a55'));
  k.drum(0,0,23,8,66,(w,z,i,m,up,deg)=>{
   const a=(deg+720)%90;
   if(abs(a-45)<9&&z>30&&z<42)return abs(a-45)>6||z<32||z>40?k.wood:k.lit?k.glow(z>37?'#ffe07a':'#ffb73c'):C(w<0?'#5396a9':'#40658c');
   if(up<4)return w<0?k.oak:k.wood;if(z>27&&z<31)return w<0?k.pine:k.oak;
   if(k.hash(F((deg+720)/5),F(z/5))%9===0)return C(w<-.2?'#ecd3b0':w<.3?'#d8b596':'#a88a90');
   return C(w<-.72?'#ffe5a9':w<-.1?'#fff8e3':w<.2?'#fff4cf':w<.5?'#e2c6a6':w<.8?'#c1a3a1':'#91798a')
  },8);
  const b={u0:-16,u1:16,v0:-16,v1:16,z0:8,z1:60};
  k.face(b,0,f=>{f.door(16,{w:5,h:19,p:p.teal,step:false})});
  k.block(16,-7,24,7,0,8,(t,z,L)=>z%4===3?k.white:L?k.stone:k.gray,(i)=>F(i)%4===0?k.gray:C('#efe0c8'));
  k.cone(0,0,19,66,24,c);
  if(!k.low){k.block(-20,-2,-8,2,70,73,(t,z,L)=>L?k.oak:k.wood,()=>k.pine);k.block(10,-2,21,2,68,72,(t,z,L)=>L?k.oak:k.wood,()=>k.pine)}
  k.mark('sails',22,0,70);
  k.sack(18,16);k.sack(12,20);k.sack(20,-18);k.keg(-18,18)
 }});

 def('lighthouse','灯台','港',3,3,134,{doors:[1],draw(k,s){
  const c=[p.red,p.blue,p.teal][s];
  k.drum(0,0,31,0,7,(w,z,i,m,up)=>up<2?k.white:(i+(F(z/3)&1)*4+90)%8===0||z%3===0?k.gray:w<0?k.stone:C('#a394a0'));k.disc(0,0,31,7,r=>r>.9?k.white:C('#d3c4b4'));
  k.drum(0,0,22,7,80,(w,z,i,m,up,deg)=>{
   const band=F(z/15)%2===1,a=(deg+720)%90,row=F(z/5);
   if(abs(a-45)<8&&[20,48].some(y=>z>=y&&z<y+9))return abs(a-45)>5.4?k.ink:k.lit?k.glow('#ffd060'):C('#40658c');
   const n=w<-.7?3:w<-.05?4:w<.35?3:w<.75?2:1;
   if(z%15===0)return k.wood;
   return band?c[z%5===0?n-1:n]:C(z%5===0?(w<0?'#ecd3b0':'#b99a98'):w<-.7?'#ffe9bd':w<0?'#fff8e3':w<.4?'#f3dcc0':'#c1a3a1')
  },7);
  k.face({u0:-15,u1:15,v0:-15,v1:15,z0:7,z1:60},0,f=>f.door(15,{w:5,h:19,p:p.teal,step:false}));
  k.block(15,-6,23,6,0,7,(t,z,L)=>z%3===2?k.white:L?k.stone:k.gray,()=>C('#efe0c8'));
  if(!k.low){
   k.drum(0,0,21,80,83,(w)=>w<0?k.pine:k.oak);k.disc(0,0,21,83,()=>C('#d79a62'));
   for(let a=0;a<360;a+=20){const u=cos(a*PI/180)*14,v=sin(a*PI/180)*14;for(let z=83;z<90;z++)k.stamp(u,v,z,e=>e(0,0,z===89?k.gold:k.wood),1)}
   k.drum(0,0,11,83,97,(w,z,i,m,up,deg)=>(deg+720)%45<8?k.wood:z<2||up<2?k.oak:k.glow(k.lit?(abs(w)<.5?'#fffbd8':'#ffe07a'):(abs(w)<.4?'#fff0a8':'#ffce60')));
   k.cone(0,0,15,97,15,c);k.finial(0,0,111);k.mark('beacon',0,0,90,{r:90})
  }
  k.crate(20,20,5);k.keg(-20,20)
 }});

 // ==== 景観
 def('fountain','噴水','広場',3,3,40,{doors:[],turns:1,solid:true,draw(k,s){
  const c=[p.teal,p.berry,p.amber][s];
  k.drum(0,0,31,0,7,(w,z,i,m,up)=>up<=2?k.white:z===0?k.slate:(i+90)%9===0?k.gray:C(w<-.1?'#efd3a0':w<.4?'#c5b5b0':'#91798a'));
  k.disc(0,0,31,7,(r,i,j)=>r>.86?C('#fff0c8'):r>.82?k.gray:k.hash(F(i/3),j)%6===0?C('#c8ffff'):r>.6?C('#46dcda'):C('#2bb8cc'));
  k.drum(0,0,7,7,19,(w)=>C(w<-.3?'#fff4cf':w<.3?'#e3c4a0':'#a08a90'));
  k.drum(0,0,16,19,23,(w,z,i,m,up)=>up<2?k.white:C(w<0?'#efd3a0':'#a08a90'));k.disc(0,0,16,23,(r,i,j)=>r>.84?k.white:k.hash(i,j)%5===0?C('#ecfff7'):C('#46dcda'));
  k.drum(0,0,4,23,31,(w)=>C(w<0?'#fff4cf':'#c5b5b0'));
  k.stamp(0,0,31,e=>{for(let j=0;j<7;j++)for(let i=-3+F(j/2);i<=3-F(j/2);i++)e(i,-j,i<0?c[4]:c[2]);e(0,-7,k.gold);e(0,-8,k.light)},6);
  k.mark('spray',0,0,24)
 }});
 def('well','井戸','広場',1,1,34,{doors:[],turns:2,draw(k,s){
  k.drum(0,0,10,0,8,(w,z,i,m,up)=>up<2?k.white:(i+(F(z/3)&1)*3+60)%6===0||z%3===0?k.gray:w<0?C('#e8d6ba'):C('#a799a4'));k.disc(0,0,9,8,r=>r>.75?k.stone:C('#1f5f7c'));
  for(const v of [-6,6])k.block(-1,v-1,1,v+1,6,22,(t,z,L)=>t?(L?k.oak:k.wood):(L?k.pine:k.oak));
  const c=[p.red,p.teal,p.brown][s];
  for(const d of [0,2])k.slope({d,base:0,rz:30,run:8,p:1.05,a:-9,b:9,tex:k.tiles(c,4),bias:2});
  for(const d of [1,3])if(k.seen(d))k.vface(d,9,-8,8,t=>30-1.05*abs(t+.5)-4,t=>30-1.05*abs(t+.5)+1,(t,z,L)=>z<1?k.ink:L?k.pine:k.oak,2);
  k.stamp(3,0,9,e=>{for(let j=0;j<5;j++)for(let i=-2;i<=2;i++)e(i,-j,abs(i)===2?k.ink:j===3?k.gray:k.oak)},5)
 }});
 def('statue','記念像','広場',2,2,46,{doors:[],turns:4,draw(k,s){
  k.block(-13,-13,13,13,0,3,(t,z,L)=>L?k.white:k.stone,()=>C('#e6d9c2'));k.block(-8,-8,8,8,3,15,(t,z,L)=>z===11?k.white:z===0?k.gray:t%8===0?k.gray:L?C('#e8d6ba'):C('#a799a4'),()=>k.white);
  // 旅立ちの日の娘の像。片手に灯りを掲げる。
  k.stamp(0,0,15,e=>{
   const f=k.lee(0)||k.lee(3)?-1:1,G=[C('#3f5f5c'),C('#5d9483'),C('#7fbda0'),C('#b9dcc0')],back=!k.seen(0);
   const rows=[5,5,5,5,4,4,4,3,3,3,2,2,3,3,3,2];
   rows.forEach((r,j)=>{for(let i=-r;i<=r;i++)e(i,-j,abs(i)===r?G[0]:i<-r*.3?G[3]:i<r*.4?G[2]:G[1]);if(j<9&&j%3===0)e(1,-j,G[0])});
   for(let j=0;j<7;j++)for(let i=-3;i<=3;i++){if(abs(i)===3&&(j===0||j===6))continue;e(i,-16-j,abs(i)===3||j===6?G[0]:back||j>3?G[1]:i<1?G[3]:G[2])}
   if(!back){e(f-1,-18,G[0]);e(f+1,-18,G[0])}
   for(let j=0;j<9;j++){e(f*(4+(j>3?1:0)),-12-j,G[2]);e(f*(5+(j>3?1:0)),-12-j,G[0])}
   for(let j=0;j<5;j++)for(let i=-2;i<=2;i++)e(f*6+i,-21-j,abs(i)===2||j===4||j===0?G[0]:k.lit?k.glow('#ffe07a'):k.gold);
   for(let j=0;j<6;j++)e(-f*(4-(j>3?1:0)),-7-j,G[1])
  },6);
  for(const [u,v,c] of [[10,10,p.red],[10,-10,p.amber],[-10,10,p.iris],[-10,-10,p.berry]])k.bush(u,v,c)
 }});
 def('wheat','麦畑','農',4,3,16,{doors:[],turns:2,styles:3,draw(k,s){
  field(k,48,64,(u,v,n)=>{
   if(s===2)return;const a=s===0?p.amber:p.green;
   k.stamp(u,v,2,e=>{const h=9+n%4;for(let j=0;j<h;j++)e(j>h-4?-1:0,-j,j>h-5?a[j%2?4:3]:s?C('#4f9a44'):C('#b8862f'));e(0,-h+1,a[4]);e(-1,-h,a[5]);e(1,-h+3,a[2])},1)
  },4,3)
 }});
 def('veg','野菜畑','農',4,3,10,{doors:[],turns:2,draw(k,s){
  field(k,48,64,(u,v,n,r)=>{
   const c=[p.green,p.red,p.amber][(r+s)%3];
   k.stamp(u,v,2,e=>{for(let j=0;j<4;j++)for(let i=-3+F(j/2);i<=3-F(j/2);i++)e(i,-j,(i+j+n)%4===0?'#cfe07c':i<0?'#6fb43f':'#3b8a48');if((r+s)%3){e(0,-3,c[3]);e(1,-2,c[2]);e(-1,-2,c[4])}},1)
  },8,6)
 }});
 function field(k,w,d,crop,step,gap){
  k.flat(-w/2+1,w/2-1,-d/2+1,d/2-1,1,(i,j,u,v)=>min(i,j,w-2-i,d-2-j)<1.5?C('#7a4a35'):F((u+99)%gap)<2?C('#8a5438'):F((u+99)%gap)<3?C('#c08552'):k.hash(F(u),F(v))%9===0?C('#7a4a35'):C('#a86b45'));
  let r=0;for(let u=-w/2+4;u<w/2-2;u+=max(gap,4),r++)for(let v=-d/2+4;v<d/2-2;v+=step)crop(u,v,k.hash(R(u),R(v)),r)
 }
 def('garden','花の庭','広場',3,2,18,{doors:[],turns:2,draw(k,s){
  k.flat(-15,15,-23,23,1,(i,j)=>min(i,j,30-i,46-j)<2?C('#d9c8b4'):min(i,j,30-i,46-j)<3?C('#8a7385'):C(k.hash(F(i/2),F(j/2))%3?'#4c8f3f':'#6cb03f'));
  const c=[[p.red,p.amber,p.berry],[p.iris,p.blue,p.berry],[p.amber,p.orange,p.red]][s];
  for(let a=0;a<3;a++)for(let n=0;n<7;n++)k.stamp(-9+a*9,-18+n*6,1,e=>{const q=c[a],t=k.hash(a,n);for(let j=0;j<6;j++)for(let i=-3;i<=3;i++)if(abs(i)+j<6)e(i,-j,(i+j+t)%4===0?'#aede4a':i<0?'#5ba544':'#2f7a4a');for(const [i,j] of [[-2,-3],[1,-5],[2,-2],[-1,-6],[0,-4]]){e(i,j,q[3]);e(i+1,j,q[2]);e(i,j-1,q[5])}},2)
 }});

 // ==== 裏庭の小物
 def('laundry','物干し','景観',2,1,26,{doors:[],turns:2,draw(k,s){k.laundry(0,0,'v',25,[[p.teal,p.red,p.amber],[p.blue,p.berry,p.straw],[p.iris,p.green,p.orange]][s])}});
 def('cargo','積み荷','港',1,1,28,{doors:[],turns:1,draw(k,s){
  k.crate(-1,-1,6);if(s!==1){k.block(-6,-5,2,3,12,20,(t,z,L)=>t===0||z===0||t===7||z===7?(L?k.pine:k.oak):t===z?(L?k.pine:k.oak):L?k.oak:k.wood,()=>k.pine)}
  if(s!==2){k.keg(7,2)}k.sack(3,7);
  if(s===2)k.stamp(-1,0,20,e=>{for(let j=0;j<4;j++)for(let i=-5;i<=5;i++)if(abs(i)+j<8)e(i,-j,[p.red,p.amber,p.green][(i+j+9)%3][3])},5)
 }});
 def('woodpile','薪の山','景観',2,1,18,{doors:[],turns:2,styles:1,draw(k){
  k.block(-5,-13,5,13,0,12,(t,z,L)=>{const r=F(z/4),x=(t+(r&1)*2)%5,y=z%4;return x===4||y===3?k.ink:(x===1||x===2)&&y===1?C('#ffd9a0'):L?k.pine:k.oak},(i,j)=>F(i)%4===0?k.wood:F(j)%7===0?k.wood:C('#b86b3d'));
  for(const d of [0,2])k.slope({d,base:0,rz:18,run:8,p:.5,a:-15,b:15,tex:k.tiles(p.brown,4),bias:1});
  for(const d of [1,3])if(k.seen(d))k.vface(d,15,-8,8,t=>18-.5*abs(t+.5)-3,t=>18-.5*abs(t+.5)+1,(t,z,L)=>z<1?k.ink:L?k.pine:k.oak,1)
 }});

 // ==== 船。水の上に置く。長さ方向が u。
 function hull(k,len,beam,h,c,{deck=4,rise=6,stern=.72}={}){
  for(let l=-len/2;l<=len/2;l+=.5){
   const a=2*l/len,w=beam/2*(a>0?sqrt(max(0,1-a**2.6)):1-(1-stern)*a*a),up=R(rise*max(0,a)**2.4+rise*.45*max(0,-a)**3);
   for(let v=-w;v<=w;v+=.5){
    const e=w-abs(v);
    if(e<.8)for(let z=0;z<h+up;z++){
     const top=h+up-1-z;
     k.vox(l,v,z,top===0?k.sand:top===1?c[1]:top<4?c[3]:top===4?k.gold:z===0?k.ink:(z+R(up*.6))%3===0?k.wood:k.oak)
    }else k.vox(l,v,deck+up*.6,e<1.8?k.wood:F(l+200)%4===0?k.oak:F(v+40)%3===0?C('#d0925a'):C('#e6b070'))
   }
  }
  // 船尾の板
  const w=beam/2*stern,up=R(rise*.45);
  for(let v=-w;v<=w;v+=.5)for(let z=0;z<h+up;z++){const top=h+up-1-z;k.vox(-len/2,v,z,top===0?k.sand:top===1?c[1]:top<4?c[3]:top===4?k.gold:z===0?k.ink:F(v+40)%5===0?k.wood:k.oak,.5)}
  // 水際
  for(let l=-len/2-1;l<=len/2+1;l+=.5){const a=2*l/(len+2),w=(beam/2+1.4)*(a>0?sqrt(max(0,1-a**2.6)):1);for(const s of [-1,1]){k.vox(l,s*w,0,F(l*1.3+90)%5<3?C('#c8fff0'):C('#6fd6d2'),-2)}}
 }
 // 帆布は面として描く。
 function cloth(k,d,plane,a,b,z0,z1,col){
  const e=k.seen(d)?d:d^2,pl=e===d?plane:-plane;
  k.vface(e,pl,e===d?a:-b,e===d?b:-a,z0,z1,(t,z,L,up)=>col(e===d?t:b-a-1-t,z,L,up),1)
 }
 def('boat','漁船','船',1,2,40,{doors:[],water:true,draw(k,s){
  const c=[p.red,p.blue,p.teal][s];
  hull(k,30,13,6,c,{deck:3,rise:5});
  for(let z=4;z<34;z++)k.vox(2,0,z,z%2?k.oak:k.pine,3);
  if(!k.low)cloth(k,1,0,-13,3,9,31,(t,z,L,up)=>t<z*.62?0:t>14?k.wood:z===0?k.wood:t-z*.62<1?k.sand:F(t/4)%2&&z>4?c[L?4:3]:L?k.white:C('#ecd3b0'));
  k.keg(-9,0)
 }});
 def('ship','帆船','船',3,6,128,{doors:[],water:true,draw(k,s){
  const c=[p.red,p.blue,p.teal][s],w=[p.blue,p.red,p.amber][s];
  hull(k,86,30,15,c,{deck:9,rise:13,stern:.86});
  // 船尾楼
  const b={u0:-42,u1:-24,v0:-11,v1:11,z0:12,z1:26};
  k.block(b.u0,b.v0,b.u1,b.v1,12,26,(t,z,L)=>z===13?k.gold:t%5===0?k.wood:L?k.oak:C('#8f4f36'),(i,j)=>min(i,j,18-i,22-j)<1.5?k.sand:F(j)%4===0?k.oak:C('#e6b070'));
  k.face(b,2,f=>{for(const t of [5,11,17])f.window(t,4,{w:2,h:7})});k.face(b,0,f=>f.door(11,{w:3,h:11,p:c,step:false}));
  for(const d of [1,3])k.face(b,d,f=>{f.window(5,4,{w:2,h:7});f.window(13,4,{w:2,h:7})});
  k.crate(8,5,4);k.keg(18,-4);k.keg(-14,6);
  const mast=(u,h)=>{for(let z=9;z<h;z++){k.vox(u,0,z,z%9===0?k.gold:k.oak,2);k.vox(u+1,0,z,k.wood,2)}};
  mast(4,112);mast(-26,88);mast(28,84);
  // 舳先の檣と三角帆
  for(let i=0;i<26;i++)k.vox(36+i,0,26+i*.5,k.oak,2);
  if(!k.low){
   const sail=(u,z0,z1,half)=>{for(let z=z0;z<=z1;z++){const y=(z-z0)/(z1-z0),bow=sin(y*PI)*5,m=half*(1-.14*y);
     for(let v=-m;v<=m;v+=.5){const q=bow*(1-(v/m)**2*.5),e=m-abs(v),st=F((v+60)/5)%2===0;
      k.vox(u+q,v,z,z===z0||z===z1?k.wood:e<1?k.sand:(z===z1-2||z===z0+2)?w[3]:abs(v)<4&&abs(z-(z0+z1)/2)<5-abs(v)?w[3]:v*(k.q===1||k.q===2?-1:1)>m*.3?C('#ead3b2'):v*(k.q===1||k.q===2?-1:1)>0?k.ivory:k.white,1)}}
    for(let v=-half-2;v<=half+2;v+=.5){k.vox(u,v,z1+1,k.wood,3);k.vox(u,v,z1+2,k.pine,3)}};
   sail(5,38,66,19);sail(5,72,96,14);sail(-25,46,76,14);sail(29,42,72,14);
   cloth(k,1,0,33,60,33,76,(t,z,L,up)=>z>42-t*1.55?0:z<t*.42?0:t<1?k.sand:L?k.white:C('#ecd3b0'));
   k.flag(4,0,112,w);k.flag(-26,0,88,c)
  }
  k.stamp(-42,0,28,e=>{for(let j=0;j<6;j++)for(let i=-2;i<=2;i++)e(i,-j,abs(i)===2||j===5?k.ink:k.lit?k.glow('#ffd060'):k.gold)},6);
  if(k.lit)k.mark('lamp',-42,0,31,{r:40})
 }});
 def('crane','荷揚げ機','港',2,2,66,{doors:[],draw(k,s){
  k.block(-12,-12,12,12,0,5,(t,z,L)=>z===4?(L?k.sand:k.pine):t%6===0?k.wood:L?k.oak:k.wood,(i,j)=>F(j)%5===0?k.oak:C('#d79a62'));
  for(let z=5;z<46;z++){for(const [u,v] of [[-4,-4],[-4,4],[4,-4],[4,4]])k.vox(u*(1-z/70),v*(1-z/70),z,z%8<2?k.ink:v>0?k.pine:k.oak)}
  for(let i=-10;i<30;i++)for(let n=0;n<3;n++)k.vox(i,n-1,42+i*.55,n===1?k.pine:k.oak,2);
  for(let z=18;z<58;z++)k.vox(29,0,z,k.sand,1);
  k.stamp(29,0,10,e=>{for(let j=0;j<9;j++)for(let i=-5;i<=5;i++)e(i,-j,abs(i)===5||j===0||j===8?k.pine:i===j-4?k.pine:k.oak)},4);
  k.stamp(-8,0,14,e=>{for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const r=i*i+j*j;if(r<30&&r>14||i===0&&r<30||j===0&&r<30)e(i,j,r>24?k.ink:k.pine)}},6)
 }});

 // 風車の羽根。frame は 0〜7 で、4枚羽根の90度を8つに分ける。
 function sails(view,frame){
  return Kit.bake(k=>{
   const a0=frame*PI/16+.2,seenFront=k.seen(0),e=seenFront?0:2;
   k.vface(e,seenFront?24:-24,-46,46,-46,46,(t,z,L)=>{
    let x=t-45.5,y=z-45.5;if(!seenFront)x=-x;
    for(let n=0;n<4;n++){
     const a=a0+n*PI/2,u=x*cos(a)+y*sin(a),v=-x*sin(a)+y*cos(a);
     if(u<0||u>43||v<-1.2||v>11)continue;
     if(v<1)return v<0?k.wood:k.pine;if(u<9)continue;
     const w=7+u*.07;if(v>w)continue;
     if(u<10.4||u>41.5||v>w-1.2)return k.wood;
     return u>38?p.red[L?3:2]:F(u)%8===0?k.pine:L?(v>w*.6?k.sand:k.white):v>w*.6?C('#d8b596'):C('#f0dcc0')
    }
    return x*x+y*y<20?(x*x+y*y>12?k.ink:k.gold):0
   })
  },{view})
 }
 return {list:M,sails,get:id=>M[id]}
})();
