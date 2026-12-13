// 遠景の空・雲・城のある稜線・海面。地形と建物を重ねる前に描く。
const Horizon=(()=>{
 const {R,F,sin,cos,abs,min,use,sheet,set,int,rect,oval,star,grad}=Ink;
 let sea,sky,clouds,ridge;
 const spangles=[];
 const mod=(x,v)=>(x%v+v)%v;
 function vapor(x,y,r){
  const p=['#9bd8ec','#c2eaf0','#ffefd4','#fffbe5'];
  const knots=[];
  for(let i=0;i<49;i++){
   const a=int(-r,r),b=int(2,R(r*.25)),h=R(Math.exp(-((a/r)**2)*2)*b*2);
   knots.push([a,h,b])
  }
  for(let j=0;j<4;j++)for(const [a,h,b] of knots)oval(x+a,y-h-j*3,b,b,p[j]);
  for(let i=0;i<55;i++){const w=int(1,R(r*.5));rect(x+int(-r*1.4,r*1.2),y-int(1,14),w,int(1,3),p[int(0,3)])}
 }
 function init(){
  spangles.length=0;
  sky=sheet(16,410,0,0,()=>{
   rect(0,0,16,410,grad(130,280,'#2374bd','#309cdd','#7cd9f2','#ffe69e'));
  });
  clouds=sheet(1140,260,0,250,()=>{
   set(277);
   for(let i=0;i<15;i++)vapor(i*79,-35+int(-7,4),int(42,79));
   vapor(200,-90,67);vapor(374,-134,45);vapor(860,-70,103);vapor(640,-92,49);
   for(let n=0;n<52;n++)rect(int(0,1140),int(-180,-47),int(3,49),int(1,3),'#fffbe561');
  });
  ridge=sheet(1800,240,900,220,()=>{
   set(268);
   for(let l=0;l<4;l++){
    const p=[['#b4dcda','#dff4de'],['#79b9d0','#acd4d8'],['#488fb5','#78c2c6'],['#327fa3','#48acaf']][l];
    for(let x=-900;x<900;x++){
     const a=x+153*l;
     let y=-74+16*l+sin(a/61)*20+cos(a/25)*12+sin(a/11)*4+sin(a*.3)*2+int(-2,2);
     if(l===1){
      const d=min(abs(x-195),abs(x+88)*1.42,abs(x+370)*1.21);
      y=min(y,-143+d*.98+7*sin(x/11)+int(-2,2));
     }
     rect(x,y,1,15-y,p[0]);rect(x,y,1,int(2,7),p[1]);
     if(y<-90){rect(x,y,1,-86-y+sin(x*.24)*8+int(0,10),'#c8e0ed');rect(x,y,1,(-90-y)*(.7+.36*cos(x*.09))+int(0,10),'#fffbea')}
     if(l>=2)rect(x,y-int(1,7),1,int(5,9),p[0]);
    }
    if(l===2){
     for(let i=-6;i<=6;i++){
      const x=-200+i*6,h=int(6,30)+(6-abs(i))*4,b=-47;
      rect(x-4,b-h,9,h+5,'#468caf');rect(x-4,b-h,4,h,'#82b5c2');
      for(let j=0;j<16;j++)rect(x-5+j*.3,b-h-j,10-j*.63,1,'#4279a1');
      rect(x,b-h-22,1,9,'#367099');rect(x+1,b-h-22,6,3,'#de7b6f')
     }
    }
   }
   for(let i=0;i<850;i++){
    let x=int(-900,900),y=int(-32,5);
    oval(x,y,12,4,y<-16?'#36909b':'#217886');
    rect(x,y-6,1,7,'#29828e')
   }
   for(let i=0;i<170;i++)rect(int(-900,900),int(-18,10),int(4,26),1,'#7fccc4')
  });
  sea=sheet(1800,990,900,320,()=>{
   rect(-900,-320,1800,990,grad(-220,690,'#68d3d6','#229bbe','#1c82ae','#2fb8cd','#39c8d4'));
   for(let i=0;i<11400;i++){
    const x=int(-900,900),y=int(-223,680);
    rect(x,y,int(1,14),int(1,2),['#83f2e535','#276ab133','#74e9f636','#f4ffff5a'][i%4]);
    if(i%12===0)rect(x+int(-6,6),y+3,int(2,6),1,'#cafffa86');
   }
  });
  for(let i=0;i<1270;i++)spangles.push({x:int(-790,790),y:int(-200,500),f:Ink.rand()*16})
 }
 function draw(g,t,camera){
  const {x,y,w,h}=camera;
  const horizon=-191;
  use(g);
  if(abs(x)+w/2>899||y+h/2>660)rect(x-w,y-h,w*2,h*2,'#2cb6c7');
  g.drawImage(sea,-900,-320);
  if(y-h*.5<horizon+21){
   let a=R(x*.72);
   rect(x-w,-800,w*2,590,'#2374bd');
   g.drawImage(sky,x-w,horizon-410,w*2,410);
   const dx=mod(F(t*2)+a,1140);
   for(let i=-2;i<=1;i++)g.drawImage(clouds,dx+i*1140,horizon-250);
   g.drawImage(ridge,R(x*.41)-900,horizon-220)
  }
  for(const p of spangles){
   if(abs(p.y-y)>h/2+6||abs(p.x-x)>w/2+6)continue;
   const val=sin(t*1.85+p.f);
   if(val<.48)continue;
   const a=p.x+sin(t+p.f)*3;
   rect(a,p.y,2+val*4,1,val>.88?'#fcffdc':'#b4f5ed');
   if(val>.97&&p.f<6)star(a+3,p.y,val>.994?3:1,'#fffde5')
  }
 }
 return {init,draw};
})();
