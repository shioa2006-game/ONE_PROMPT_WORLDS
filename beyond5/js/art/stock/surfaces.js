/* 舗装、桟橋の杭、屋根を外した建物の断面。step=1 で 32×16、2 で 64×32。
   post と tile の描画先は Ink.use(ctx) または Ink.sheet で指定する。 */
const SurfaceArt=(()=>{
 'use strict';
 const {F,abs,sheet,set,int,rect,dot,line,diamond,star}=Ink;
 const cache=new Map();
 function post(x,y){
  rect(x-2,y-8,5,12,'#522c34');rect(x-1,y-7,3,10,'#a96743');rect(x-1,y-7,1,8,'#f5be63');
  diamond(x,y-8,4,2,'#703f30');diamond(x,y-9,3,2,'#ffe39a');dot(x,y-9,'#ab7442')
 }
 // k は stone（石畳）、dirt（土）、または木床。s は配色 0〜2、seed は木目や石の乱数種。
 function tile(k,x,y,step=1,s=0,seed=0){
  set(seed+73);
  const w=step*16,h=step*8;
  const dirt=k==='dirt',stone=k==='stone';
  if(stone||dirt){
   const colors=(dirt?[['#b87344','#d69351','#efb969','#fdd883'],['#894b3c','#ac6c4f','#cd8b62','#edaf67'],['#c39953','#e0b46e','#f3ce86','#f9dc9a']]:
    [['#b28762','#d7af78','#ebca93','#ffe5ab'],['#77747c','#9198a2','#b4b8b8','#e0dad0'],['#90413d','#be6648','#de8c59','#ffba78']])[s];
   diamond(x,y,w,h,colors[1]);
   for(let v=-h;v<h;v+=4)for(let u=-h;u<h;u+=4){
    const a=x+u-v,b=y+(u+v)/2+2;
    diamond(a,b,4,2,colors[int(0,6)<1?1:2]);rect(a-2,b-2,4,1,colors[3]);
    if(int(0,4)===0)rect(a-2,b+1,4,1,colors[0]+'75')
   }
   if(dirt)for(let n=0;n<10*step;n++)dot(x+int(-6,6)*step,y+int(-3,3),colors[int(1,3)]);
  }else{
   const p=[['#683d36','#a85f37','#c78048','#e49f60','#ffe49a'],['#513443','#815044','#965245','#c27a4f','#e3ad69'],['#715435','#a67b54','#cf9561','#dbac74','#ffdc91']][s];
   diamond(x,y+2,w,h,p[0]);diamond(x,y,w,h,p[1]);
   for(let d=-h;d<h;d++){
    const i=(d+h)%4;
    for(let l=-h;l<h;l++){
     const a=x+d-l,b=y+F((d+l)/2);
     rect(a,b,2,1,p[i===0?1:i===1?4:int(2,3)]);
     if(i===2&&(l===-h+2||l===h-3))dot(a,b,p[0])
    }
   }
  }
 }
 // w,h は向き反映後の敷地幅と奥行き。left は入口が手前左なら true。
 function drawLow(g,{x,y,w,h,s=0},left=false,step=1){
  // 敷地の形のまま屋根を外す。奥に梁と腰壁、中央に絨毯、手前には玄関を残す。
  const du=w*8*step,dv=h*8*step;
  const code=[du,dv,s,left].join('/');
  if(!cache.has(code)){
   const c=['#b34438','#237070','#625280'][s],trim='#ffe099',beam='#69353b';
   const img=sheet(208,124,104,68,()=>{
    const xy=(u,v)=>[u-v,(u+v)/2];
    function bar(u,v,a,d,y,color,h=1){
     const [x0,y0]=xy(u,v),[x1,y1]=xy(a,d);
     line(x0,y0+y,x1,y1+y,color,1,h)
    }
    for(let j=-dv;j<dv;j++){
     bar(-du,j,du,j,0,beam,5);
     bar(1-du,j,du-1,j,-1,['#a7694a','#eeba75','#d79a62','#e7ab71'][j&3],2)
    }
    for(const z of [0,1]){
     const u=z?dv:du,v=z?du:dv;
     const wall=(i,j,a,d,...etc)=>z?bar(j,i,d,a,...etc):bar(i,j,a,d,...etc);
     wall(-u,-v,u,-v,-10,beam,12);
     wall(1-u,-v,u-1,-v,-8,z?'#e1a965':'#f4d89e',7);
     wall(-u,-v,u,-v,-10,trim);
     for(let i=4-u;i<u-5;i+=12){
      wall(i,-v,i+6,-v,-8,beam,7);wall(i+1,-v,i+5,-v,-7,'#49747b',4);
      wall(i+1,-v,i+2,-v,-7,'#afe6da',3)
     }
     wall(-u,v,u,v,-3,beam,5);wall(-u,v,u,v,-3,trim)
    }
    const a=du-7,b=dv-7;
    for(let j=-b;j<=b;j++)bar(-a,j,a,j,-2,abs(j)===b-2?trim:c,2);
    for(const i of [2-a,a-2])bar(i,-b,i,b,-2,trim);
    diamond(0,-2,8,4,beam);diamond(0,-3,7,3,trim);star(0,-4,4,'#fffcce');
    for(const i of [-du,du])for(const j of [-dv,dv]){
     const [x,y]=xy(i,j);post(x,y)
    }
    for(let j=-2;j<3;j++){
     if(left)bar(-5,dv+j,5,dv+j,-2,j%2?trim:c,2);
     else bar(du+j,-5,du+j,5,-2,j%2?trim:c,2)
    }
   });
   cache.set(code,img)
  }
  g.drawImage(cache.get(code),x-104,y-68)
 }
 return {post,tile,drawLow};
})();
