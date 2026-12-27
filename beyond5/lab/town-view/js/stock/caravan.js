/* 峠を越えて。馬車の中心を原点に、街道の勾配 (16,8) に沿って進む。 */
const Caravan=(()=>{
 'use strict';
 const {R,F,cos,sin,min,max,rect,dot,line,oval}=Ink;
 const ink='#382538',mane='#502336',shadow='#713140',sorrel='#a2422d',copper='#d56632',
  honey='#f99743',light='#ffca70',cream='#fff3cd',white='#fffdeb',
  gold='#ffcc4f',bronze='#cc7132',wood='#915333',slate='#4b4660';
 const hide=[ink,shadow,sorrel,copper,honey,light];
 const hair=[ink,mane,'#792e30','#ae4928','#ed8031'];
 const blue=['#172d4e','#20426b','#2b6298','#46a3d4','#a8edf8'];

 // 御者側の、白い流星を持つ栗毛。目の白点と鼻革の金具を別に置く。
 const face=[
  '       #######  ',
  '    ###neddbba# ',
  '  ##nedbbbaaba# ',
  ' #nddbbaebbyba# ',
  '#ndbbeecbbbybb# ',
  '#nbeeeecbbbybca#',
  '#deeeccbbbyybca#',
  '#beecbbbbyyybca#',
  ' #ccbbbabyyybca#',
  ' #cbbaaabyyybca#',
  '  #baaaabyyybca#',
  '   ##aaaayybbaa#',
  '     #aaaaabaa# ',
  '      ###aaa##  ',
  '         ###    '
 ];
 const colors={'#':ink,a:shadow,b:sorrel,c:copper,d:hair[3],e:hair[2],n:hair[4],y:cream};
 function head(x,y,t){
  for(const d of [0,1]){
   const a=x+3+d*9,lean=d?2+R(max(0,cos(t*5)-.7)*5):-2;
   line(a-2,y-1,a+lean-1,y-5,ink,4,4);
   line(a-1,y,a+lean,y-4,copper,2,3);
   line(a,y+1,a+lean+1,y-3,shadow);
   dot(a+lean+1,y-5,honey)
  }
  for(let j=0;j<face.length;j++)for(let i=0;i<face[j].length;i++){
   const c=colors[face[j][i]];if(c)dot(x+i,y+j,c)
  }
  // 額の革帯、頬に落ちる房飾り。
  line(x+3,y+5,x+14,y+2,ink,1,2);
  line(x+3,y+5,x+14,y+2,bronze);
  line(x+2,y+6,x+5,y+12,ink,2,1);
  rect(x+3,y+6,2,2,gold);dot(x+3,y+6,white);
  line(x+6,y+4,x+11,y+3,gold);
  rect(x+10,y+3,3,2,honey);dot(x+11,y+3,cream);
  if(t%4.3<4.15){
   rect(x+6,y+6,3,4,ink);rect(x+5,y+6,3,1,mane);
   dot(x+7,y+6,white);dot(x+8,y+9,gold);
   rect(x+14,y+6,1,3,ink);dot(x+14,y+6,white)
  }else line(x+6,y+8,x+8,y+8,ink);
  oval(x+13,y+14,5,5,ink);oval(x+13,y+14,4,4,'#8c4b56');
  oval(x+13,y+13,4,3,'#df8e6b');
  rect(x+10,y+11,4,3,light);rect(x+11,y+10,2,3,cream);
  line(x+8,y+13,x+16,y+11,ink,1,2);line(x+8,y+13,x+16,y+11,bronze);
  rect(x+7,y+12,2,2,gold);dot(x+7,y+12,white);
  rect(x+11,y+15,2,1,ink);dot(x+12,y+16,mane);dot(x+16,y+14,mane);
  rect(x+13,y+17,3,1,mane)
 }

 // 四拍子の常歩。接地中の足先は車体に対して街道に沿って後退する。
 function leg(x,y,t,front,near,reach,bob){
  const u=t%1,step=(u<.6?.5-u/.6:-.5+(u-.6)/.4)*24*.6*reach;
  const lift=u<.6?0:sin((u-.6)*Math.PI*2.5)*reach;
  const dx=R(step),dy=R(step*.5-lift*4),k=x+R(step*.34)+(front?1:-1)*(1+R(lift*2));
  const mid=y-7+R(dy*.57),p=near?hide:[ink,mane,shadow,sorrel];
  oval(x+dx,y+R(step*.5),4,1,'#23344165');
  line(x-3,y-15+bob,k-2,mid-2,p[0],5,4);
  line(k-2,mid-1,x+dx-1,y+dy-2,p[0],4,3);
  line(x-2,y-14+bob,k-1,mid-2,p[2],3,3);
  line(k-1,mid-1,x+dx,y+dy-2,p[1],2,2);
  line(x-2,y-14+bob,k-1,mid-1,p[3]);
  rect(x+dx,y+dy-4,2,3,near?cream:'#cd976b');
  rect(x+dx-1,y+dy-2,4,3,p[0]);dot(x+dx,y+dy-2,slate);
  rect(x+dx,y+dy-1,4,2,p[0])
 }
 function horse(t,pace,step,free=false,bend=0,loaded=false){
  const reach=min(1,pace*3),bob=R(sin(step*Math.PI*4)*pace);
  const nod=R(sin(step*Math.PI*4-.6)*pace*1.3+sin(t*2.5)*(1-pace)*.9+bend*18);
  const flick=R(sin(t*4)*1.8+sin(t*8)*pace);
  // 尾の先と奥の脚。
  for(let i=0;i<16;i++){
   const x=38-R(4*sin(i*.17)+i*.26)+R(flick*i/16),y=i-1+bob;
   rect(x-3,y,6,2,ink);rect(x-2,y,3,1,hair[2]);dot(x-1,y,hair[3])
  }
  leg(44,18,step+.5,false,false,reach,bob);
  leg(60,26,step+.75,true,false,reach,bob);
  leg(36,23,step,false,true,reach,bob);
  leg(53,32,step+.25,true,true,reach,bob);

  // 臀部と胸部を街道と同じ勾配でつなぐ。
  for(let i=0;i<6;i++){
   const x=39,y=4+bob;
   const dy=[0,0,-1,-3,-4,-5][i];
   const a=[8,7,6,5,3,1][i],b=[8,7,6,4,3,1][i];
   line(x,y-b+dy,55,y+8-b+dy,hide[i],1,b*2+1);
   oval(x,y+dy,a,b,hide[i]);oval(55,y+8+dy,a,b,hide[i])
  }
  // 紺の鞍敷きと金糸の縁取り。
  for(let i=0;i<12;i++){
   const x=39+i,y=R(i/2)+bob-4,j=min(i,11-i);
   rect(x,y,1,10+min(2,j),blue[0]);
   if(j){
    rect(x,y,1,9+min(2,j),j===1?gold:blue[2]);dot(x,y+8+min(2,j),gold);
    rect(x,y,1,2,blue[3]);
   }
  }
  rect(44,bob+1,1,5,gold);rect(42,bob+3,5,1,gold);dot(44,bob+3,white);
  // 胸当て、たてがみ、鋲。
  oval(55,10+bob,8,9,ink);oval(55,10+bob,7,8,sorrel);
  oval(54,8+bob,6,7,copper);
  for(let i=15;i>=0;i--){
   const x=50+R(i*(.39+bend*.59)),y=9-i+bob+R((nod-bob)*i/15);
   rect(x-1,y,12,2,ink);rect(x,y,10,1,copper);
   rect(x-2,y-2,i%4?5:4,3,mane);rect(x-1,y-2,2,1,hair[2]);
   dot(x-2,y-2,i%4<2?hair[3]:hair[4]);
   rect(x+3,y,3,1,i%6?honey:light)
  }
  line(50,6+bob,50,16+bob,ink,3);
  line(51,7+bob,51,16+bob,wood);
  line(50,14+bob,59,17+bob,ink,1,3);
  line(50,15+bob,59,18+bob,bronze);
  rect(48,10+bob,5,5,ink);rect(49,11+bob,3,3,gold);dot(50,12+bob,blue[2]);
  if(free){
   if(loaded){
    rect(37,bob-6,15,17,ink);rect(38,bob-5,13,15,wood);
    for(let y=-4;y<10;y+=4)rect(38,bob+y,13,2,'#d47a39');
    for(const x of [39,47]){
     rect(x,bob-6,3,17,mane);rect(x,bob-5,1,15,honey);rect(x,bob+1,3,3,gold)
    }
    rect(37,bob-6,14,2,light);dot(40,bob+1,white)
   }
   head(54+R(bend*9),-11+nod,t);return
  }
  // 手前の梶棒と手綱。
  line(20,11,49,14+bob,ink,1,3);line(20,12,49,15+bob,wood);
  line(26,12,48,14+bob,honey);
  line(19,-9,33,-1+bob,ink);
  line(33,-1+bob,60,2+nod,ink);
  line(32,-2+bob,60,1+nod,wood);
  head(54,-11+nod,t)
 }
 function wheel(x,y,r,phase){
  for(let i=-r;i<=r;i++){
   const h=F(Math.sqrt((r+.2)**2-i*i));
   rect(x+i,y+R(i*.32)-h,1,2*h+1,ink)
  }
  for(let j=0;j<8;j++){
   const a=phase+j*Math.PI/4,i=R(cos(a)*r),v=y+R(sin(a)*r+i*.32);
   line(x,y,x+i,v,wood,1,2);line(x,y,x+i,v,'#e29a52')
  }
  oval(x,y,3,3,ink);oval(x,y-1,2,2,wood);
  rect(x-1,y-2,2,2,gold);dot(x-1,y-2,white)
 }
 function draw(g,x,y,t,pace){
  // 街道上では x の増分が進んだ距離。歩幅と車輪の位相を移動量に合わせる。
  const distance=x+384;
  g.save();g.translate(R(x),R(y));Ink.use(g);
  const bob=R(pace*(.41*sin(distance*.48)+.25*cos(distance*.72)));
  function person(i,x,y){
   oval(x,y,8,3,'#21383052');
   const walking=pace>.08;
   g.save();g.translate(x,y);People.draw(g,i,(walking?distance/35:t)+i*.19,walking?'right':'down',walking?'walk':'idle');g.restore()
  }
  oval(-1,2,34,12,'#23344154');oval(1,3,26,9,'#2334414e');
  oval(47,22,19,7,'#23344154');
  for(const [u,v] of [[-23,1],[2,14]])oval(u,v,5,2,'#2334414e');
  // 後輪が木の床に乗ったら土ぼこりを止める。
  if(pace>.1&&(x<-152||x>-98))for(let i=0;i<7;i++){
   const u=(t*1.5+i*.39)%1;
   oval(R(-24-14*u+(i%3)*2),R(1-7*u-u*u*4+i%3),R(2*u),1,'#ffe59e59')
  }
  // 街道の横方向 v = y - x/2。欄干の内側に足を収め、幌の後ろは二列で歩く。
  person(1,-55,-37);
  person(3,-48,-14);
  g.save();g.translate(0,bob);
  Props.draw(g,'wagon',0,false,false,t);
  wheel(-23,-7,5,distance/8);wheel(2,5,6,distance/9);
  // 御者のバルドは幌の開口に座る。
  g.save();g.translate(17,0);People.draw(g,2,t,'right','idle');g.restore();
  line(9,5,27,-4,ink,1,3);line(9,5,27,-4,'#ce7542');dot(11,5,gold);
  for(const i of [0,1]){
   const u=17+i*5,v=-3-i*2;
   line(u,v-1,u+2,v+2,ink,4,3);line(u+1,v,u+2,v+1,wood,2);
   dot(u+1,v,gold);rect(u+4,v+3,2,1,shadow)
  }
  line(20,-10,24,-8,ink,2,2);rect(23,-9,3,2,light);
  g.restore();
  horse(t,pace,distance/24);
  // シオンは梶棒と重ならないよう馬を先導する。
  person(0,78,49);
  g.restore()
 }
 // 遠ざかるときは頭・肩から描き、手前の腰と尾が鞍の端に重なる。
 function away(t,loaded){
  const step=t*1.65,bob=R(sin(step*Math.PI*4));
  leg(43,27,step+.5,false,false,.87,bob);
  leg(58,18,step+.75,true,false,.87,bob);
  leg(64,23,step+.25,true,true,.87,bob);
  leg(35,33,step,false,true,.87,bob);
  head(52,-15+bob,t);
  for(let i=0;i<19;i++){
   const x=52-R(i*.27),y=i-13+bob;
   rect(x,y,11,2,ink);rect(x+1,y,9,2,sorrel);rect(x+7,y,3,1,copper);
   rect(x-1,y,7,2,mane);rect(x,y,3,1,hair[2]);dot(x+2,y,hair[3])
  }
  for(let i=0;i<5;i++){
   const x=39,y=11+bob-i,r=9-2*i;
   line(x,y-r,55,y-8-r,hide[i],1,2*r+1);
   oval(x,y,r,r,hide[i]);oval(55,y-8,r,r,hide[i])
  }
  for(let i=0;i<14;i++){
   const x=41+i,y=2-R(i/2)+bob;
   rect(x,y,1,13,blue[0]);rect(x,y,1,12,i===1||i===12?gold:blue[2]);
   dot(x,y+10,gold);dot(x,y,blue[3])
  }
  Ink.diamond(49,3+bob,3,4,gold);dot(49,2+bob,white);
  if(loaded){
   rect(41,-5+bob,15,16,ink);rect(42,-4+bob,13,14,wood);
   for(let i=0;i<3;i++)rect(42,i*4-4+bob,13,2,honey);
   for(const x of [43,52]){rect(x,bob-4,2,14,mane);rect(x,bob,2,3,gold)}
  }
  for(let i=0;i<18;i++){
   const x=35-R(4*sin(i*.13))+R(sin(t*4)*i*.13),y=9+bob+i;
   rect(x-3,y,7,1,ink);rect(x-2,y,5,1,mane);rect(x-1,y,2,1,hair[2]);dot(x,y,hair[3])
  }
 }
 function companion(g,f,t){
  const moving=f.path.length>0,down=!moving&&(f.task==='graze'||f.task==='drink');
  const bend=down?min(1,max(0,.45+.85*sin(t*1.75))):0;
  g.save();Ink.use(g);
  if(f.dir==='left'||f.dir==='down')g.scale(-1,1);
  g.translate(-48,-25);
  if(moving&&(f.dir==='left'||f.dir==='up'))away(t,f.loaded);
  else horse(t,moving?.87:0,t*1.65,true,bend,f.loaded);
  if(bend>.8&&f.task==='graze')for(let i=0;i<3;i++)line(74,24,72+i*3,27-i,'#689333');
  g.restore()
 }
 function portrait(g){
  const image=Ink.sheet(32,32,-47,19,()=>{
   horse(0,0,0,true)
  });
  g.imageSmoothingEnabled=false;g.drawImage(image,0,0,64,64)
 }
 // 榛の横木に編み綱、青い飾り布と干し草の桶。
 function hitch(g,flip){
  g.save();if(flip)g.scale(-1,1);
  for(const d of [-1,1]){
   const x=13*d,y=6*d;
   rect(x-3,y-19,7,22,ink);rect(x-2,y-18,5,20,wood);
   rect(x-2,y-18,2,18,honey);rect(x+1,y-15,1,14,sorrel);
   Ink.diamond(x,y-18,5,3,ink);Ink.diamond(x,y-19,4,2,light);
   rect(x-3,y-5,7,3,mane);dot(x-2,y-4,gold)
  }
  line(-16,-21,14,-6,ink,3,6);line(-15,-20,14,-6,wood,2,4);
  line(-15,-20,14,-6,light,2,1);
  for(const x of [-12,10])for(let i=0;i<3;i++){
   line(x+i,R(x/2)-15,x+i-2,R(x/2)-10,i===1?bronze:cream)
  }
  for(let i=-7;i<=7;i++){
   const y=R(i*.5+5*cos(i/5));
   rect(i,y-12,1,3,ink);dot(i,y-11,gold)
  }
  rect(3,-13,6,10,blue[0]);rect(4,-12,4,8,blue[2]);Ink.diamond(6,-9,2,2,gold);
  oval(-7,4,8,4,ink);rect(-15,-3,17,8,ink);rect(-14,-3,15,8,wood);
  for(let i=-13;i<1;i+=4)rect(i,-2,2,7,honey);
  rect(-14,2,15,2,mane);oval(-7,-3,8,4,ink);oval(-7,-3,7,3,bronze);
  for(let i=-6;i<=6;i++)line(-7+i,-3,-7+R(i*1.3),-6-(i*i%5),[gold,honey,cream][(i+6)%3]);
  g.restore()
 }
 return {draw,companion,portrait,hitch}
})();
