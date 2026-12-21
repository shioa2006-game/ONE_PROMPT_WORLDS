// 樹冠を小さな葉の束に分け、杉の段と広葉樹の丸みを別々に描く。
function foliage(type,v) {
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
  canvas.width=48;canvas.height=64;
  g.translate(24,60);
  const {round:R,floor:F,sqrt}=Math, r=Azuchi.rng(211+97*v+type);
  const pal=[
    ['#183e3c','#1f5144','#28684b','#408052','#6e9d51','#9cb656'],
    ['#254838','#356043','#4a803b','#6d9f37','#97bd40','#cdd753'],
    ['#653932','#98522a','#c77522','#e69c2a','#f8bf37','#ffe070'],
    ['#583135','#882e2b','#b43c1e','#db5721','#f88129','#ffaf3f']
  ][type];
  function p(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
  p(-2,-30,5,32,'#45362d');p(-1,-29,2,28,'#9a6236');
  p(-4,-2,9,3,'#594133');
  function tuft(x,y,w,h,s) {
    for(let j=-h;j<=h;j++) {
      const span=R(w*sqrt(1-(j/(h+.2))**2));
      for(let i=-span;i<=span;i+=2){
        const shade=F(2.6+s-i/w*.83-j/h*1.65+r()*.9);
        p(x+i,y+j,2,1+(r()>.55),pal[Math.max(0,Math.min(5,shade))]);
      }
    }
    for(let i=0;i<w;i++) p(x+r()*w*1.6-w,y-r()*h,1+F(r()*3),1,pal[3+F(r()*3)]);
  }
  if(type===0){
    for(let k=0;k<6;k++){
      const width=14-k*2,y=-8-k*7;
      for(let j=0;j<14;j++){
        const w=R(width*(1-j/14));
        for(let i=-w;i<=w;i++){
          const b=i<0?2:0,l=F(1+b+r()*1.6+(j>9?1:0)-(j<3?1:0));
          p(i,y-j-F((w-Math.abs(i))*.42+r()*2),1,3,pal[l]);
        }
      }
      for(let i=0;i<5;i++)p(-width+r()*width,y-3-r()*4,2,1,pal[4]);
    }
  }else{
    for(let k=0;k<4;k++){
      const y=-13-k*6,w=12-k*2;
      tuft(0,y,13-k,8,-1);
      for(let i=1;i>=-1;i--)tuft(i*w*.91+r()*4-2,y+r()*4-3,6+F(r()*4),5+F(r()*3),-.8-i*.9+k*.21);
    }
    tuft(-4,-36,10,6,.3);
  }
  return {canvas,x:24,y:60};
}
function traveller(g,x,y,s,v,t) {
  const c=['#aa4530','#3a5971','#247868','#7c465e','#e7b149'][v];
  const a=(u,b,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x+u*s),Math.round(y+b*s),Math.ceil(w*s),Math.ceil(h*s))};
  const f=(Math.floor(t*6+v)%2)*2-1;
  a(-4,0,9,2,'#35243355'); a(-2+f,-4,2,5,'#342630');a(1-f,-4,2,5,'#352632');
  a(-3,-10,7,8,'#392b2b');a(-2,-9,5,6,c);a(-2,-7,5,1,'#f5cc66');a(-2,-13,5,4,'#edb175');
  a(-5,-14,11,2,'#54342b');a(-4,-15,9,2,'#e2a943');a(-2,-16,5,2,'#ffdb80');
}
