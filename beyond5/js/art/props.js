/* 街道のキャンプ　原画は敷地の中心から1px単位。入口は右手前、反転時は左手前。
   布の陰影は左上光源。火と旗は同じ2秒で一巡する。 */
const Props=(()=>{
  'use strict';
  const {round:R,floor:F,abs,min,max,sin,cos,sqrt,PI}=Math;
  const ink='#422b3c',plum='#692f4e',slate='#5a475f',gray='#91798a',stone='#c5b5b0';
  const bark='#68373a',wood='#98512e',oak='#bf6e3d',pine='#e29a52',tan='#e1ac82';
  const ivory='#fff4cf',white='#fff8e3',sand='#ffe5a9',gold='#ffce50',brass='#e59534',glint='#fff8af';
  const red=['#792b41','#aa3040','#d74134','#ed5031','#ff7b3e','#ffbb62'];
  const blue=['#2b3460','#344483','#3e60a9','#4e82cb','#71b7e6','#a8f3ff'];
  const teal=['#243d55','#195565','#1b787e','#239590','#53cab1','#acf0bd'];
  const berry=['#612851','#992e63','#c53c70','#df5982','#ff89a2','#ffcc9a'];
  const linen=[bark,'#b87762',tan,sand,ivory,white];
  const fire=['#922837','#d94225','#ff711c','#ffa42a','#ffdf4e','#fff6a3'];

  function draw(ctx,k,s=0,flip=false,lit=false,t=0){
    const dir=flip?-1:1,phase=t*PI,royal=k==='royal';
    const p=royal?blue:k==='crew'?teal:[red,teal,berry][s];
    function box(x,y,w,h,c){
      ctx.fillStyle=c;ctx.fillRect(flip?1-R(x)-w:R(x),R(y),w,h);
    }
    const dot=(x,y,c)=>box(x,y,1,1,c);
    function line(x,y,u,v,c,h=1,w=1){
      const n=max(1,R(max(abs(u-x),abs(v-y))));
      for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,h,c);
    }
    function oval(x,y,a,b,c){
      for(let j=-b;j<=b;j++){
        const r=F((a+.3)*sqrt(1-(j/(b+.3))**2));
        box(x-r,y+j,2*r+1,1,c);
      }
    }
    function star(x,y){
      box(x-3,y,7,1,gold);box(x,y-4,1,9,gold);box(x-1,y-1,3,3,glint);
      dot(x,y,white);dot(x,y+3,brass);
    }
    function post(x,y,h){
      box(x-1,y-h,3,h+1,ink);box(x-1,y-h,2,h,wood);
      box(x-dir,y-h+1,1,h-2,pine);box(x-1,y-h,2,1,sand);
    }
    function peg(x,y,a,b){
      line(x,y,a,b,ink,2);line(x,y,a,b,dir*a<0?ivory:tan);
      post(a,b,4);dot(a,b-3,gold);box(a-2,b-2,5,1,bark);
    }
    function lamp(x,y){
      box(x-3,y-5,7,7,ink);box(x-2,y-4,5,5,lit?fire[2]:oak);
      box(x-1,y-4,3,4,lit?glint:gold);box(x-dir,y-4,1,3,white);
      box(x-2,y-6,5,1,bark);box(x-1,y-7,3,1,brass);dot(x,y-8,sand);
      box(x-2,y+2,5,1,brass);dot(x,y+3,bark);
    }
    // 入口の敷物、奥の灯、左右で縛った垂れ幕。
    function flap(x,y,w,h){
      const trim=royal?red:p;
      for(let j=5;j>=0;j--){
        for(let i=-w+1;i<w;i++){
          const a=x+i+j,b=y+R((j-i)/2),edge=w-1-abs(i);
          if(j===5&&i%2)continue;
          box(a,b,1,2,edge===1||j===4?gold:j===5?sand:trim[1]);
          if(edge>1&&j<4)dot(a,b,trim[(i+j)%3?3:2]);
        }
      }
      for(let i=-w;i<=w;i++){
        const edge=abs(i),v=y-R(i*.44),u=v-h+R(edge**2*5/w**2);
        box(x+i,u,1,v-u+1,ink);
        if(edge<w-1){
          box(x+i,u+2,1,v-u-3,lit?'#eb681e':'#34213c');
          if(lit&&edge<w-2){
            const d=R(3*edge/w);
            box(x+i,u+4+d,1,v-u-5-d,fire[3]);
            box(x+i,u+6+d,1,v-u-8-d,edge<w*.4?glint:gold);
          }else if(!lit){
            box(x+i,v-5,1,4,slate);box(x+i,v-3,1,2,bark);
          }
        }
      }
      for(const sign of [-1,1]){
        const ax=x+sign*(w-1);
        for(let i=-2;i<=w-1;i++){
          const a=ax-sign*i,b=y-R((a-x)*.44);
          for(let j=0;j<h-R(abs(a-x)*.45);j++){
            const width=R(abs(j-7)*.45);
            if(i>width)continue;
            dot(a,b-j,i===width?gold:i===width-1?trim[4]:i===-2?trim[0]:trim[dir*sign<0?3:2]);
          }
        }
        const ty=y-7-R((ax-x)*.44);
        box(ax-1,ty,4,2,brass);box(ax-1,ty,3,1,glint);box(ax+sign,ty+2,1,3,gold);
      }
      for(let i=-w-1;i<=w+1;i++){
        const b=y-R(i*.44)-h+R(abs(i)*.55);
        box(x+i,b-1,1,4,trim[0]);box(x+i,b-1,1,2,brass);dot(x+i,b-1,glint);
      }
      oval(x,y-h,3,3,trim[0]);star(x,y-h-1);
    }
    function lattice(x,y,tilt){
      for(let i=-4;i<=4;i++){
        const a=x+i,b=y+R(i*tilt),h=abs(i)>3?2:abs(i)>2?3:4;
        box(a,b-h,1,2*h+1,p[0]);
        if(abs(i)>2)continue;
        box(a,b-h+1,1,2*h-1,lit?brass:blue[2]);
        if(i){
          box(a,b-2,1,2,lit?glint:blue[5]);box(a,b+1,1,2,lit?gold:blue[4]);
        }
        dot(a,b-h,sand);
      }
    }
    // 円形の天幕。頂点から縫い目を放射状に伸ばし、手前の弧に沿って房飾りを落とす。
    function pavilion(){
      const r=royal?34:22,h=royal?26:19,top=royal?60:38,ex=royal?19:11;
      const arc=(x,radius)=>R(.45*sqrt(max(0,radius*radius-x*x)));
      const wall=r-3;
      oval(0,0,wall,R(wall*.45),ink);
      for(let i=-wall;i<=wall;i++){
        const y=arc(i,wall),side=i*dir/wall;
        const val=side<-.82?3:side<-.2?4:side<.3?3:side<.7?2:1;
        const seam=(i+wall)%(royal?10:8);
        box(i,y-h,1,h+1,ink);
        if(abs(i)===wall)continue;
        const cloth=lit?fire:linen;
        const tone=lit?3-R(abs(i/wall)*1.6):val;
        box(i,y-h+1,1,h-2,cloth[tone]);
        box(i,y-h+2,1,6,cloth[tone-1]);
        if(!seam)box(i,y-h+2,1,h-4,cloth[tone-1]);
        if(seam===1)box(i,y-h+3,1,h-6,cloth[tone+1]);
        if(lit&&seam>1&&tone>1){
          const glow=R(h*.46-abs(seam-4)*.8);
          box(i,y-6-glow,1,glow,fire[tone+1]);
        }
        box(i,y-4,1,4,p[max(1,val-1)]);dot(i,y-4,gold);dot(i,y-1,p[0]);
        if(abs(i)%5===1)dot(i,y-3,p[4]);
      }
      if(royal){
        lattice(-23,0,.5);lattice(-8,3,.1);
      } else lattice(-9,1,.25);
      for(const side of [-1,1])peg(side*(r-2),-h+4,side*(r+(royal?9:7)),1);
      // 天幕が端で急に曲がるところも前の帯まで塗り、整数化による隙間を防ぐ。
      const edge=[];
      let previous=2;
      for(let j=0;j<=top-h;j++){
        const f=j/(top-h),w=R(2+(r-2)*(.44*f+.56*f*f));
        for(let x=-w;x<=w;x++){
          const y=-top+j+arc(x,w),n=x/w,light=n*dir;
          const panel=(Math.asin(n)/PI+.5)*9,u=panel%1;
          const cloth=F(panel)%2?linen:p;
          let val=light<-.82?3:light<-.24?4:light<.23?3:light<.7?2:1;
          if(u<.12||u>.88)val--;
          if(u>.2&&u<.36)val++;
          let color=cloth[val];
          if(f>.91)color=p[light<0?2:1];
          else if(f>.84)color=light<0?sand:brass;
          else if(f>.8)color=cloth[max(0,val-1)];
          else if(f<.17)color=light<0?gold:brass;
          const start=edge[x+r]??(-top+j-1);
          box(x,start,1,y-start+2,abs(x)===w?ink:color);
          if(abs(x)>previous)dot(x,start,ink);
          edge[x+r]=y+1;
        }
        previous=w;
      }
      for(let i=-r;i<=r;i++){
        const u=i+r,y=arc(i,r)-h;
        const drop=R(2+2*abs(sin(u*PI/(royal?10:8))));
        const v=i*dir<0?3:2;
        box(i,y,1,drop+2,ink);box(i,y,1,drop,p[v]);
        dot(i,y,p[v+1]);dot(i,y+drop,gold);
        if(u%(royal?10:8)===0){
          box(i,y+drop,1,5,brass);dot(i,y+drop+2,glint);dot(i,y+drop+4,p[0]);
        }
        if(u%(royal?10:8)===(royal?5:4)){
          box(i-1,y+1,3,1,gold);box(i,y,1,3,sand);dot(i,y+1,white);
        }
      }
      if(royal){
        post(0,-top,13);star(0,-top-14);
        for(let i=1;i<=19;i++){
          const a=-top-11+R(1.4*sin(i*.38)),v=R(8-i*.35);
          box(i,a,1,v+2,plum);box(i,a,1,v,i>7&&i<13?red[2]:red[3]);dot(i,a,gold);
        }
        box(5,-top-8,3,1,glint);box(6,-top-9,1,3,white);
      }
      oval(0,-top,4,2,ink);oval(0,-top-1,3,1,brass);dot(-dir,-top-2,glint);
      if(!royal)star(0,-top-3);
      flap(ex,royal?12:8,royal?10:7,royal?23:17);
      const x=royal?3:1,y=royal?17:11;
      post(x,y,royal?19:15);lamp(x,y-(royal?12:8));
      if(royal){
        peg(-15,-7,-16,15);
        oval(0,-25,6,6,ink);oval(0,-25,5,5,brass);
        oval(0,-25,4,4,blue[0]);star(0,-25);
        dot(-3,-29,glint);dot(-4,-28,glint);
      }
    }
    // 長い棟木を二本の支柱で受ける、開拓団の帆布テント。
    function crew(){
      for(let i=-13;i<=13;i++){
        const y=9-R(i/2),h=35-R(abs(i)*1.15);
        box(18+i,y-h,1,h+1,ink);
        box(18+i,y-h+2,1,h-3,lit?fire[3]:linen[flip?4:2]);
        box(18+i,y-3,1,3,p[1]);dot(18+i,y-3,gold);
      }
      for(let i=-19;i<=19;i++){
        const b=R(i/2);
        box(i-13,b-6,1,14,ink);box(i-13,b-5,1,11,lit?fire[3]:linen[flip?2:4]);
        box(i-13,b+3,1,2,p[2]);
      }
      for(let j=0;j<=15;j++)for(let i=-19;i<=19;i++){
        const x=i-j,y=R(i/2-35+1.55*j+2*sin((i+19)*PI/38));
        const q=(i+19)%10;
        let v=flip?2:3;
        if(q===1||q===8)v++;
        if(!q||j>12||j===6)v--;
        box(x,y,1,4,abs(i)===19?ink:j===12?gold:j===2||q===2?sand:p[v]);
      }
      line(-34,-17,4,2,ink,2);line(-34,-17,4,2,p[4]);
      for(let i=-30;i<4;i+=7){
        const b=R(i/2)-1;
        box(i,b,3,2,p[1]);dot(i+1,b+2,brass);dot(i+1,b+3,glint);
      }
      lattice(-20,-3,.5);lattice(-5,4,.5);
      line(-19,-45,19,-26,ink,2);line(-19,-45,19,-26,sand);
      for(const a of [-19,19]){
        const b=-35+R(a/2);
        line(a,b,a-16,b+24,ink,2);line(a,b,a-15,b+23,gold);
        peg(a-14,b+23,a-17,b+41);
        post(a,b+1,6);oval(a,b-4,2,1,brass);dot(a-1,b-5,white);
      }
      line(19,-25,32,-18,ink,3);line(19,-25,32,-18,p[2],2);
      peg(31,-17,37,1);
      flap(18,10,8,23);post(5,15,17);lamp(5,5);
    }
    function wheel(x,y,r){
      function ring(a,b,c,w){
        for(let i=0;i<64;i++){
          const d=i*PI/32,u=R(a*cos(d));
          box(x+u-1,y+R(b*sin(d)+u*.32)-1,w,w,c);
        }
      }
      for(let j=0;j<8;j++){
        const i=R(cos(j*PI/4)*(r-1)),u=x+i,v=y+R(sin(j*PI/4)*r+i*.32);
        line(x,y,u,v,bark,2);line(x,y,u,v,pine);
      }
      ring(r-1,r,ink,4);ring(r-1,r,gray,3);ring(r-1,r,wood,2);
      ring(r-1,r,pine,1);
      oval(x,y,3,3,ink);oval(x,y-1,2,2,oak);box(x-1,y-2,2,2,gold);dot(x-1,y-2,ivory);
    }
    // 覆いの幌は丸い骨組みに沿わせる。荷台の後ろには切り出した材木。
    function wagon(){
      wheel(23,-8,7);
      for(let i=-17;i<=17;i++){
        const y=R(i/2);
        box(i-10,y-14,1,14,ink);box(i-10,y-13,1,11,wood);
        for(let j=0;j<3;j++){
          box(i-10,y-13+j*4,1,3,j===1?oak:wood);
          dot(i-10,y-13+j*4,pine);
        }
      }
      for(let i=-10;i<=10;i++){
        const y=R(8-i/2);
        box(17+i,y-19,1,14,ink);box(17+i,y-18,1,11,bark);
        for(let j=0;j<3;j++)dot(17+i,y-19+j*4,oak);
      }
      for(const i of [-15,0,15])post(i-10,R(i/2)-2,15);
      for(let i=-13;i<=13;i++){
        const y=R(6-i/2),h=R(17*sqrt(1-(i/13)**2));
        box(12+i,y-17-h,1,6+h,bark);
        if(abs(i)<11)box(12+i,y-15-h,1,4+h,ink);
        if(abs(i)<9)box(12+i,y-13-h,1,1+h,plum);
      }
      for(let i=-19;i<=12;i++){
        for(let j=-13;j<=0;j++){
          const a=i+j,b=R((i-j)/2-17-17*sqrt(1-(j/13)**2));
          box(a,b,1,min(9,R((i-j)/2-16)-b),linen[flip?1:3]);
        }
      }
      for(let j=0;j<=17;j++){
        const v=R(13*sin(j/17*PI*.5));
        for(let i=-19;i<=12;i++){
          const y=R((i+v)/2)-34+j;
          const q=(i+19)%10,band=j>=13||q===0;
          let l=j<5?4:flip?2:3;
          if(j===0||j===1||q===2)l++;
          if(j>11||q===9||q===1)l--;
          box(i-v,y-1,1,3,band?red[l]:linen[l]);
          if(j===15)dot(i-v,y,glint);
        }
      }
      for(const i of [-19,12]){
        for(let j=-13;j<=13;j++){
          if(i<0&&j>0)continue;
          const a=i+j,b=R((i-j)/2-17-17*sqrt(1-(j/13)**2));
          box(a,b-2,1,7,ink);box(a,b-1,1,5,red[2]);dot(a,b-2,ivory);
          if(j%3===0)dot(a,b,gold);
        }
      }
      // 幌の縁を荷台に留め、下に木目を足す。
      line(-32,-21,-1,-5,ink,3);line(-32,-21,-1,-5,red[1],2);line(-32,-22,-1,-6,gold);
      for(let i=-27;i<=0;i++){
        const b=R((i+10)/2);
        box(i,b-6,1,7,ink);box(i,b-6,1,5,wood);
        dot(i,b-6,pine);dot(i,b-4,bark);dot(i,b-3,oak);
      }
      // 幌と荷台をつなぐ革帯。
      for(const x of [-27,-18,-9]){
        const y=R((x+13)/2)-12;
        box(x-1,y-5,3,6,bark);box(x,y-5,1,5,pine);dot(x,y,gold);
      }
      line(-25,-21,-12,-14,bark,2);
      for(const [x,y,c] of [[-23,-18,red],[-19,-16,blue],[-15,-14,teal]]){
        box(x,y-1,1,4,wood);oval(x,y+3,2,3,ink);
        oval(x,y+2,1,2,c[3]);dot(x-1,y+1,c[5]);
      }
      for(const [x,y] of [[17,1],[22,-2],[27,-5],[19,-4],[24,-7]]){
        line(x-7,y-5,x,y,wood,5,3);line(x-7,y-5,x,y,pine,2,3);
        oval(x,y,3,3,bark);oval(x,y,2,2,sand);oval(x,y,1,1,pine);dot(x,y,wood);
      }
      line(8,6,29,-5,ink,6);line(8,6,29,-5,wood,4);line(8,6,29,-5,pine);
      line(8,9,29,-2,bark);dot(11,7,gold);dot(26,0,gold);
      line(15,-17,19,-15,bark,3);line(15,-17,19,-15,oak);
      line(18,-15,20,-11,brass,1,2);
      box(12,-16,3,4,red[1]);box(12,-16,3,1,red[4]);dot(13,-14,gold);
      line(12,8,24,14,bark,3);line(12,8,24,14,pine);
      line(22,3,34,9,bark,3);line(22,3,34,9,pine);
      wheel(-23,-7,8);wheel(2,5,9);
      post(5,1,18);lamp(5,-11);
    }
    function hearth(){
      oval(0,0,20,10,'#53302f88');
      oval(0,0,17,8,ink);oval(0,0,15,7,red[2]);
      for(let n=0;n<16;n++){
        const a=PI*n/8,x=R(17*cos(a)),y=R(8*sin(a));
        oval(x,y,4,3,ink);oval(x,y-1,3,2,y>0?gray:slate);
        box(x-2,y-3,4,2,y>0?stone:pine);dot(x-dir*2,y-3,y>0?sand:gold);
        if(y>0)box(x-1,y-2,3,1,pine);
      }
      for(const sign of [-1,1]){
        line(-11,sign*4-3,11,sign*-4-3,bark,6);
        line(-11,sign*4-2,11,sign*-4-2,oak,3);
        oval(11,sign*-4,3,3,bark);oval(11,sign*-4,2,2,pine);dot(11,sign*-4,wood);
      }
      for(let i=-12;i<=12;i++){
        const d=abs(i),q=sin(phase*5+i*.6)+cos(phase*3+i*1.3);
        const h=R(10-d*.32+q*3),a=R(7-d*.35);
        box(i,a-h-4,1,h+3,fire[1]);box(i,a-h-2,1,h+1,fire[2]);
        box(i,a-h,1,h,fire[3]);box(i,a-F(h*.6),1,F(h*.6),fire[4]);
        if(i%4)box(i,a-F(h*.43),1,F(h*.4),fire[5]);
      }
      // 組み木に掛けた鉄鍋。赤い反射は炉に向いた下端だけ。
      for(const x of [-1,1]){
        const a=16*x;
        line(a-1,3,a/2-1,-23,ink,2,4);
        line(a,2,a/2,-22,wood,1,2);
        line(a,1,a/2,-21,pine);
        line(a-1,-1,a/2-6*x,-23,bark,2,3);
        box(a/2-3,-19,5,4,bark);box(a/2-3,-18,5,1,tan);
      }
      line(-13,-21,13,-21,ink,3);line(-13,-21,13,-21,pine);
      for(const x of [-8,8])line(0,-20,x,-13,ink,2);
      for(let j=0;j<11;j++){
        const w=R(7.5+2.7*sin(.24+j*.4)),y=-15+j;
        box(-w,y,w*2+1,1,ink);
        box(-w+1,y,w*2-1,1,j>9?brass:j===9?red[2]:blue[0]);
        if(j<9){
          box(-w+1,y,5,1,blue[1]);box(-w+2,y,2,1,j<6?blue[4]:gray);
          box(w-3,y,3,1,ink);dot(w-1,y,oak);
        }
      }
      for(const x of [-11,11]){
        oval(x,-13,3,2,ink);oval(x,-13,1,1,gray);dot(x,-14,stone);
      }
      oval(0,-15,10,4,ink);oval(0,-15,9,3,stone);oval(0,-15,8,2,wood);
      oval(0,-15,8,2,brass);box(-5,-12,9,1,gray);box(-5,-12,3,1,white);
      for(let i=0;i<8;i++){
        const x=i*5%13-6,y=-15+R(sin(i*1.5+phase*2));
        box(x,y,2,1,[glint,'#7bc43e',red[2]][i%3]);
      }
      line(4,-14,11,-24,bark,1,3);line(5,-14,12,-24,pine);dot(12,-24,ivory);
      for(let n=0;n<3;n++){
        const f=(n/3+t*.5)%1;
        for(let j=0;j<6;j++){
          const x=R(sin(f*7+n*2+j*.4)*2)+n*4-5,y=-17-j-F(f*18);
          box(x,y,2,2,f<.55?'#fff9d689':f<.8?'#fff7da55':'#fff7da28');
        }
      }
      for(let i=0;i<10;i++){
        const f=(t+i*.19)%1,x=(i%2?1:-1)*R(9+sin(phase*2+i)*3+f*5);
        box(x,1-F(f*23),1,f<.65?2:1,f<.5?glint:f<.8?gold:brass);
      }
    }
    function desk(){
      for(const x of [-11,11])for(const z of [-4,4])post(x-z,R((x+z)/2),11);
      for(let j=-6;j<=6;j++){
        const x=-13-j,y=-11+R((j-13)/2);
        line(x,y,x+26,y+13,ink,4);line(x,y,x+26,y+13,wood,3);
        line(x,y,x+26,y+13,j%3?pine:oak);
      }
      line(-19,-15,7,-2,sand);line(7,-2,19,-8,oak);
      // 左に本の山、右に見開きの帳簿と羽根ペン。
      for(let n=0;n<3;n++){
        const a=-10+n%2,b=-17-3*n;
        oval(a,b,7,3,ink);oval(a,b-1,6,2,[teal,red,blue][n][3]);
        box(a-5,b,6,1,sand);dot(a+3,b+1,gold);
      }
      for(let i=-6;i<=6;i++){
        const a=4+i,b=-12+R(i/2);
        line(a-4,b+2,a+4,b-2,bark,4);
        line(a-4,b+1,a+4,b-3,i===0?oak:i<0?sand:white,3);
        if(i%2)line(a-2,b+2,a+2,b,gray);
      }
      line(3,-9,5,-6,red[2],1,2);dot(5,-6,gold);
      oval(13,-9,3,2,ink);box(11,-13,5,4,blue[0]);dot(12,-12,blue[4]);
      line(13,-12,18,-25,bark,1,2);
      for(let j=0;j<=8;j++){
        const a=R(15+j*.6),w=j>6?1:2;
        box(a-w,-17-j,2*w+1,1,teal[1]);
        box(a-w,-17-j,w,1,j%3?white:blue[5]);dot(a,-17-j,sand);
      }
    }
    function guide(){
      post(0,1,29);oval(0,-29,3,2,bark);oval(0,-30,2,1,pine);dot(-1,-31,ivory);
      for(const d of [-1,1]){
        const y=d===-1?-22:-13;
        for(let j=-5;j<=13;j++){
          const q=max(j-9,0),x=j*d,v=y+R(j*.22);
          box(x,v-4+q,1,9-2*q,ink);
          if(q<4){
            box(x,v-3+q,1,7-2*q,wood);box(x,v-3+q,1,4-q,oak);
            dot(x,v-3+q,pine);dot(x,v-2+q,sand);
          }
        }
        dot(-3*d,y,stone);dot(8*d,y+2,gold);
        if(d===-1){
          box(-5,y-1,5,2,blue[0]);box(-4,y-3,2,2,ivory);
          dot(-5,y-2,sand);
        }else{
          line(1,y+1,3,y-1,ivory);line(3,y-1,6,y+3,ivory);dot(4,y+2,gold);
        }
      }
      for(let i=-3;i<=3;i++){
        box(i*2,-R(abs(i)/2),2,2,'#246055');dot(i*2,-2,'#b5de3c');
      }
      oval(-4,-4,2,1,red[3]);dot(-5,-5,sand);
    }
    function flag(){
      oval(0,0,6,3,bark);oval(0,-1,5,2,pine);oval(0,-1,3,1,wood);
      post(0,0,55);
      for(const y of [-52,-33,-9,-5]){
        box(-2,y,5,3,bark);box(-2,y,4,1,gold);dot(-1,y,glint);
      }
      oval(0,-54,3,3,bark);star(0,-55);
      const wave=x=>R((.6+x*.065)*sin(x*.28-phase)+.4*cos(phase*2));
      for(let i=2;i<=28;i++){
        const y=-50+wave(i),c=cos(i*.28-phase),v=c<-.4?1:c<.4?2:3;
        for(let j=0;j<=17;j++){
          const notch=8-abs(j-8);
          if(i>28-notch)continue;
          const edge=j===0||j===17||i===28-notch;
          const hem=j===1||j===16||i===27-notch||i===4;
          const color=i<5||i>=21?red:blue;
          dot(i,j+y,edge?ink:hem?(v>2?gold:brass):color[v]);
        }
        if(i>5&&i<19){
          const d=abs(i-12),h=d===0?6:d===1?3:d===2?2:1;
          box(i,y+9-h,1,2*h,gold);dot(i,y+8,glint);
          if(d<2)box(i,y+7,1,3,white);
          if(d===4){dot(i,y+4,glint);dot(i,y+13,glint)}
        }
      }
    }
    switch(k){
      case 'royal':case 'guest':pavilion();break;
      case 'crew':crew();break;
      case 'wagon':wagon();break;
      case 'hearth':hearth();break;
      case 'flag':flag();break;
      case 'desk':desk();break;
      case 'guide':guide();break;
    }
  }
  const has=k=>['royal','crew','guest','wagon','hearth','flag','desk','guide'].includes(k);
  return {has,draw};
})();
