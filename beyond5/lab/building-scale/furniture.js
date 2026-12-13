// 港町の小道具。原点は敷地の投影中心。画面左上に光源を置く。
(() => {
  'use strict';
  const {round:R, floor:F, abs, sin, sqrt} = Math;
  const ink='#422b3c', bark='#68373a', wood='#98512e', oak='#bf6e3d', pine='#e29a52';
  const sun='#ffe5a9', honey='#ffbc5f', cream='#fff4cf', white='#fffcef', slate='#5a475f';
  const iron='#91798a', blue='#365170', green='#246055', leaf='#6cb633', lime='#c2e247';
  const red=['#792b41','#aa3040','#d74134','#ed5031','#ff7b3e','#ffbb62'];
  const teal=['#243d55','#195565','#1b787e','#239590','#53cab1','#acf0bd'];
  const berry=['#612851','#992e63','#c53c70','#df5982','#ff89a2','#ffcc9a'];
  const cloth=[red,teal,berry];
  const petals=[['#ab2949','#fa4356','#ffcac9'],['#593c9e','#9865ed','#ffe6ff'],['#a36221','#ffb621','#ffffc7']];
  const coats=['#df4847','#1a9890','#425491','#a64993','#1a9890','#a64993'];
  const shadows=['#902d3e','#195565','#383567','#5d305d','#195565','#5d305d'];

  function paint(g,kind,s,flip,night,back,who,time) {
    const p=cloth[s], side=flip?-1:1;
    const light=flip?oak:pine, shade=flip?pine:oak;
    function box(x,y,w,h,c){
      g.fillStyle=c;
      g.fillRect(flip?1-R(x)-w:R(x),R(y),w,h);
    }
    function dot(x,y,c){box(x,y,1,1,c)}
    function line(x,y,u,v,c,h=1,w=1) {
      const n=R(Math.max(1,abs(u-x),abs(v-y)));
      for(let i=0;i<=n;i++) box(x+(u-x)*i/n,y+(v-y)*i/n,w,h,c);
    }
    function oval(x,y,a,b,c){
      for(let j=-b;j<=b;j++){
        const r=F((a+.25)*sqrt(1-(j/(b+.25))**2));
        box(x-r,y+j,2*r+1,1,c);
      }
    }
    // 投影軸 u=(1,1/2)・v=(-1,1/2) に沿う板や布。
    function strip(x,y,l,r,v,c,h=1){
      line(x+l-v,y+(l+v)/2,x+r-v,y+(r+v)/2,c,h);
    }
    function board(x,y,w,d,t){
      for(let v=-d;v<=d;v++)strip(x,y,-w,w,v,ink,t+1);
      for(let v=-d+1;v<d;v++){
        strip(x,y,-w+1,w-1,v,shade,t);
        strip(x,y,-w+1,w-1,v,[honey,light,oak][(v+d)%3],1);
      }
      strip(x,y,-w+1,w-1,d,wood,t);
      strip(x,y,-w+1,w-1,d,honey);
      line(x+w-d+1,y+(w+d)/2,x+w+d-1,y+(w-d)/2,shade);
    }
    function post(x,y,h){
      box(x-1,y-h,3,h+1,ink);box(x-1,y-h,2,h,wood);
      box(x-1,y-h,1,h-2,pine);box(x-1,y-h,2,1,sun);
    }
    function blossom(x,y,c){
      line(x,y+1,x,y+4,green);box(x-2,y+2,2,1,leaf);dot(x+1,y+3,lime);
      box(x-1,y-1,3,3,c[0]);box(x-2,y-1,4,2,c[1]);box(x-1,y-2,2,1,c[2]);dot(x,y,sun);
    }
    function bunch(x,y){
      for(let i=0;i<9;i++){
        const a=x+(i*7%11)-5,b=y+(i*3%5)-3;
        oval(a,b,2,2,green);oval(a-1,b-1,1,1,leaf);dot(a-1,b-2,lime);
      }
      for(const [u,v,k] of [[-5,-3,s],[1,-5,s],[-1,-1,3],[4,0,s]]){
        blossom(x+u,y+v,petals[k]||['#888cb3',cream,white]);
      }
    }
    function lamp(x,y){
      box(x-2,y-4,5,6,ink);box(x-1,y-4,3,5,night?'#ff8d2e':wood);
      box(x-1,y-3,2,3,night?'#fff77b':honey);dot(x-1,y-3,white);
      box(x-3,y-5,7,1,bark);box(x-1,y-6,3,1,honey);dot(x,y+2,honey);
    }
    function vase(){
      for(let j=9;j>=0;j--){
        const r=R(3.5+1.6*sin(j*.33));
        box(-r,-j,2*r+1,2,ink);box(-r+1,-j,2*r-1,1,p[1]);
        box(-r+1,-j,r+1,1,p[3]);dot(-r+1,-j,p[4]);
      }
      box(-4,-4,9,1,sun);oval(0,-9,6,2,ink);oval(0,-10,6,2,p[4]);
      oval(0,-10,5,1,bark);bunch(0,-11);box(-5,-8,6,1,sun);
    }
    function garden(){
      board(0,-2,7,7,3);
      for(let v=-6;v<=6;v++) strip(0,-3,-6,6,v,green);
      for(const [x,y] of [[0,-7],[-6,-4],[6,-4],[0,-1]]) bunch(x,y);
    }
    function hedge(){
      for(let i=0;i<3;i++)post(i*6-6,i*3-3,7);
      for(let j=0;j<16;j++){
        const u=j%6*2-5,v=(j*13%9)-4,x=u-v,y=R((u+v)/2)-10;
        oval(x,y,4,4,green);oval(x,y-1,4,3,'#338653');oval(x-side,y-2,3,2,leaf);
        box(x-2,y-4,3,1,lime);dot(x+1,y-2,'#e6ed65');
      }
      oval(5,-5,5,4,green);oval(5,-7,4,4,'#338653');
      oval(4,-8,3,2,leaf);box(3,-10,3,1,lime);dot(8,-7,leaf);
      for(const u of [-6,1,5])blossom(u-2,u/2-9,petals[s]);
    }
    function keg(x,y) {
      for(let j=11;j>=0;j--){
        const r=j<2||j>9?5:6;
        box(x-r,y-j,2*r+1,2,ink);box(x-r+1,y-j,2*r-1,1,wood);
        box(x-r+1,y-j,r+1,1,oak);box(x-4,y-j,2,1,pine);
      }
      for(let i=-3;i<=3;i+=3)box(x+i,y-10,1,11,bark);
      for(const j of [-10,-3]){
        for(let i=-6;i<=6;i++){
          const b=y+j-R(i*i/15);
          box(x+i,b,1,3,slate);dot(x+i,b,side*i<1?cream:iron);
        }
      }
      oval(x,y-12,6,3,ink);oval(x,y-12,5,2,honey);oval(x,y-12,4,1,wood);
      box(x-1,y-12,4,1,oak);dot(x+2,y-12,bark);
    }
    function chest(x,y){
      for(let i=-9;i<=9;i++){
        const b=y+5-R(abs(i)/2);
        box(x+i,b-11,1,12,ink);box(x+i,b-10,1,10,side*i<0?oak:wood);
        if(i%3===0)box(x+i,b-10,1,10,bark);
        dot(x+i,b-1,pine);dot(x+i,b-10,pine);
        box(x+i,b-1-abs(i),1,2,side*i<0?sun:pine);
      }
      for(const i of [-9,0,9]){
        const b=y+5-R(abs(i)/2);
        box(x+i-1,b-11,2,12,bark);box(x+i,b-10,1,10,pine);
        dot(x+i,b-1,cream);
      }
      board(x,y-12,5,5,2);
      box(x-6,y-6,4,4,cream);box(x-5,y-5,2,1,p[2]);dot(x-5,y-4,p[2]);
    }
    function sign(){
      post(0,1,21);
      for(let i=-6;i<=6;i++){
        const y=-16+R(i/2);
        box(i,y,1,10,ink);box(i,y+1,1,8,pine);box(i,y+2,1,6,p[0]);
      }
      strip(0,-17,-7,7,0,ink,2);strip(0,-17,-7,7,0,sun);
      strip(0,-7,-6,6,0,oak);
      if(s===0){
        oval(0,-12,4,2,wood);oval(0,-13,4,1,honey);
        for(const x of [-2,0,2])dot(x,-14,cream);
      }else if(s===1){
        box(-3,-14,6,4,cream);box(-2,-10,4,1,sun);box(3,-13,1,2,white);
        box(-2,-14,4,1,wood);dot(-1,-16,white);dot(0,-15,white);
      }else{
        blossom(0,-13,petals[2]);
      }
      box(-1,-22,3,2,ink);dot(0,-22,honey);dot(0,-23,cream);
      blossom(-4,-3,petals[s]);
    }
    function umbrella(){
      oval(0,0,5,2,ink);oval(0,-1,4,2,oak);post(0,0,34);
      for(let i=-15;i<=15;i++){
        const x=abs(i),a=R(-37+x*.56),b=R(-21-x*x/31);
        const c=x<4||x>=11,d=side*i;
        const tuck=x===4||x===11||x===15;
        box(i,a,1,b-a+2,ink);
        box(i,a+1,1,b-a-1,c?p[d<1?3:2]:d<1?cream:sun);
        if(tuck)box(i,a+1,1,b-a-1,c?p[1]:oak);
        dot(i,a+1,c?p[4]:white);dot(i,b-2,c?p[1]:pine);dot(i,b-1,c?p[5]:cream);
        if(!tuck)dot(i,b,c?p[2]:oak);
      }
      oval(0,-37,2,2,ink);oval(0,-38,1,1,honey);dot(-1,-39,white);
      for(const i of [-14,0,14]){const y=-21-R(i*i/31);box(i,y+2,1,2,honey);dot(i,y+4,p[1]);}
    }
    function clothTop(){
      for(let v=-5;v<=5;v++){
        for(let u=-11;u<=11;u++){
          const check=(F((v+5)/3)+F((u+11)/3))%2;
          box(u-v,-10+R((u+v)/2),1,1,check?p[4]:cream);
        }
      }
      for(let u=-11;u<=11;u++){
        const y=-10+R((u+5)/2);
        box(u-5,y,1,3,ink);box(u-5,y,1,2,F((u+11)/3)%2?p[3]:sun);
      }
    }
    function table(){
      for(const i of [-10,10])for(const j of [-4,4])post(i-j,(i+j)/2,10);
      board(0,-10,12,6,3);clothTop();
      for(const d of [-1,1]){
        const x=d*6,y=3*d-11;
        oval(x,y,4,2,bark);oval(x,y-1,4,2,cream);
        oval(x,y-1,3,1,oak);box(x-2,y-3,5,2,honey);
        dot(x-1,y-3,white);dot(x+1,y-3,white);dot(x+2,y-1,green);
        box(x+d*4,y-4,3,3,teal[0]);box(x+d*4,y-4,2,2,cream);dot(x+d*4,y-4,oak);
      }
      box(0,-16,4,6,teal[0]);box(1,-18,2,3,teal[0]);box(1,-15,2,4,teal[3]);
      box(1,-19,2,1,honey);box(1,-14,2,2,sun);dot(1,-16,white);
      if(night){box(-3,-14,2,5,cream);box(-3,-16,2,3,honey);dot(-3,-15,white);}
    }

    // 座面は地面の 6 ドット上。手前の背もたれは最後に描き、奥の人物の胴を覆う。
    function seat(bench){
      const half=bench?11:4, rear=back?4:-4;
      for(const i of [-half,half])for(const j of [-3,3])post(i-j,(i+j)/2,7);
      board(0,-6,half+1,4,2);
      if(!bench){
        for(let i=-2;i<=2;i++)strip(0,-7,-4,4,i,i===2?p[1]:i===-2?p[4]:p[3]);
        dot(-3,-8,sun);dot(3,-5,sun);
      }
      function backrest(){
        for(const i of [-half,half]){
          const x=i-rear,y=R((i+rear)/2);
          post(x,y,16);dot(x,y-17,honey);
        }
        for(let k=0;k<2;k++){
          const y=-16+k*4;
          strip(0,y,-half-1,half+1,rear,ink,4);
          strip(0,y+1,-half,half,rear,bench?oak:p[1],2);
          strip(0,y+1,-half,half,rear,bench?honey:p[4]);
        }
        for(const i of [-half,half]){
          const x=i-rear,y=R((i+rear)/2);
          dot(x,y-14,cream);dot(x,y-10,honey);
        }
      }
      if(!back)backrest();
      if(who!=null) patron(bench);
      if(back)backrest();
      if(bench)blossom(-13,-6,petals[s]);
    }
    function patron(bench){
      const lean=back?1:-1;
      const cloth=coats[who], shadow=shadows[who];
      // 靴、ひざ、裾。立ち姿の脚は使わない。
      for(const i of [-2,2]){
        const x=i+lean*5,y=R(i/2)-lean*2;
        box(x-1,y-6,3,7,ink);box(x,y-5,1,4,wood);
        box(x-1+(back?0:-1),y-1,4,3,ink);box(x-1,y,2,1,oak);
        line(i,-8+i/2,x,y-8,ink,4,2);
        line(i,-7+i/2,x,y-7,shadow,2);
        line(i,-7+i/2,x,y-7,cloth);
      }
      oval(0,-7,4,2,ink);box(-3,-8,7,2,cloth);
      g.save();
      g.beginPath();g.rect(-15,-32,31,27);g.clip();
      g.translate(0,-2);
      // 本編の頭と上着を原寸のまま使い、手は膝上に置く。
      People.draw(g,who,time,back?'up':flip?'right':'left','idle');
      g.restore();
      if(!back){
        const lift=F(time*1.8)%2;
        box(-5,-9-lift,5,3,ink);box(-4,-8-lift,3,1,'#ffd19c');
        if(!bench){
          box(-7,-12-lift,5,4,teal[0]);box(-7,-12-lift,4,3,cream);
          box(-6,-12-lift,3,1,wood);dot(-6,-10-lift,honey);
        }else{
          box(-3,-8,2,1,sun);
        }
      }
    }
    function stall(){
      // 前下がりの縞の天幕、果物の箱、留め具と吊り灯。
      for(const i of [-12,12])for(const j of [-4,4])post(i-j,(i+j)/2,j>0?26:36);
      for(let i=-17;i<=17;i++){
        const y=i<7?R(i/2)+5:12-R(i/2);
        box(i,y-8,1,9,ink);box(i,y-7,1,6,i<7?light:shade);
        if(i%4===0)box(i,y-7,1,6,wood);
        dot(i,y-2,wood);
      }
      board(0,-8,13,5,2);
      for(let i=0;i<3;i++){
        const x=i*8-10,y=R(x/2)-6;
        const fruit=[red,berry,['',wood,honey,'#ffb621',cream],teal][(s+i)%4];
        for(const [u,v] of [[0,-4],[-2,-2],[2,-1],[0,0]]){
          oval(x+u,y+v-2,2,2,fruit[1]);oval(x+u,y+v-3,1,1,fruit[3]);
          dot(x+u-1,y+v-4,sun);dot(x+u+1,y+v-5,lime);
        }
        strip(x,y-1,-4,4,3,bark,2);strip(x,y-1,-4,4,3,pine);
      }
      for(const i of [-12,12])post(i-5,R((i+5)/2),23);
      strip(0,-23,-14,14,5,bark,2);strip(0,-23,-14,14,5,honey);
      for(let y=-46;y<=-15;y++)for(let x=-22;x<=20;x++){
        const v=(y+42-.5*x)/23,u=R(x-6+14*v);
        if(v<0||v>1||abs(u)>14)continue;
        const color=F((u+14)/4)%2===1;
        const seam=(u+14)%4===0;
        dot(x,y,abs(u)===14?bark:color?seam?p[5]:v<.4?p[4]:p[3]:seam?sun:cream);
      }
      for(let i=-14;i<=14;i++){
        const x=i+6,y=-39+R(i/2);
        const cloth=F((i+14)/4)%2===1,seam=(i+14)%4===0;
        box(x-14,y+16,1,6,ink);
        box(x-14,y+16,1,seam?3:5,cloth?p[1]:pine);
        box(x-14,y+16,1,3,cloth?p[4]:cream);
      }
      strip(0,-36,-15,15,-6,bark,2);strip(0,-36,-15,15,-6,honey);
      for(const i of [-14,14]){
        box(i+6,-43+R(i/2),2,6,bark);
        dot(i+6,-43+R(i/2),honey);
      }
      for(let i=-2;i<=3;i++){
        const c=i%2===0?p[3]:cream;
        const x=i*4+1;
        box(x,-4+R(x*.5),3,1,bark);box(x,-3+R(x*.5),3,2,c);dot(x+1,-1+R(x*.5),c);
      }
      line(14,-26,14,-10,bark);lamp(14,-9);
      for(let i=0;i<=8;i++){
        const y=-50+R(sin(i*.6));
        box(-8+i,y,1,R(5-i/2),p[1]);dot(-8+i,y,p[4]);
        if(i<5)dot(-8+i,y+2,cream);
      }
    }
    function sailboat(){
      // 水線と舷側。船首に向かって水線を絞り、甲板の舳先を持ち上げる。
      for(let x=-32;x<=32;x++){
        const a=x/32;
        const r=R((1-a*a)*12),y=R(x*.46),rise=R(a*a*8);
        const lip=y+r-rise-6;
        box(x,y-r,1,2*r+4,'#115572aa');
        if(x%7!==0)dot(x,y+r+4,'#68f0ed');
        if(x%11<6)dot(x,y+r+5,'#beffef');
        box(x,lip,1,8+rise,ink);box(x,lip+1,1,6+rise,bark);
        box(x,lip+1,1,3,p[1]);dot(x,lip+2,p[4]);dot(x,lip+4,honey);
        for(let j=6;j<6+rise;j+=3)dot(x,lip+j,wood);
        const far=lip-2*r;
        box(x,far,1,2*r+1,ink);box(x,far+1,1,Math.max(0,2*r-1),oak);
        for(let j=1;j<2*r;j++) {
          const stripe=(lip-j+R(x*.5))%5;
          if(!stripe)dot(x,lip-j,wood);
          else if(abs(stripe)===1)dot(x,lip-j,pine);
        }
        dot(x,far+1,honey);dot(x,lip-1,pine);
      }
      for(let i=-20;i<=17;i+=6) {
        const edge=R(i*.46+6-20*(i/32)**2);
        oval(i,edge+5,2,2,ink);oval(i,edge+5,1,1,honey);dot(i,edge+5,blue);
      }
      chest(-15,-12);keg(-20,-16);keg(6,-4);chest(13,-1);
      line(-30,-29,-5,-67,ink);line(-5,-67,31,0,bark);
      line(-5,-68,22,3,bark);
      post(-5,-9,61);
      for(let i=0;i<17;i++){
        const y=-68+R(sin(i*.48)*1.5);
        box(-4+i,y,1,7-F(i*.36),p[1]);
        dot(-4+i,y,p[4]);if(i<10)dot(-4+i,y+3,honey);
      }
      box(-6,-71,3,2,bark);dot(-5,-71,sun);
      // 白い前帆、帆桁と風でふくらむ大帆。縫い目を引き、中央に港の星印。
      for(let i=1;i<30;i++){
        const a=-57+R(i*1.88),b=-17+R(i*.45);
        if(b<=a)continue;
        box(i,a,1,b-a+1,bark);box(i,a+1,1,b-a-1,i<7?pine:sun);
        dot(i,a+1,white);dot(i,b-1,p[3]);
      }
      for(let j=0;j<=32;j++){
        const bend=R(sin(j*Math.PI/32)*6);
        for(let i=-16;i<=16;i++){
          const a=abs(i),x=-6+bend+i,y=-53+j+R((i+bend)/2);
          const dark=(i-bend+2)*side>2;
          const color=a>12?p[dark?2:3]:a===12||a===8?'#ebbb7f':dark?sun:cream;
          dot(x,y,a===16||j===32?bark:a===13?p[4]:color);
          if((j===4||j===28)&&a<13)dot(x,y,a===10?p[3]:pine);
        }
      }
      strip(-6,-55,-18,18,0,ink,3);strip(-6,-55,-18,18,0,pine);
      strip(-6,-20,-18,18,0,bark,2);strip(-6,-20,-18,18,0,honey);
      for(let i=-6;i<=6;i++){
        const h=R(8*(1-abs(i)/6)**2);
        box(i,-35+R(i/2)-h,1,2*h+1,p[2]);
      }
      oval(0,-35,2,2,p[3]);dot(0,-36,honey);dot(0,-35,white);
      line(26,2,35,-2,ink,3);line(26,2,35,-2,honey);
      line(34,-1,34,5,wood);lamp(34,7);
      post(-29,-22,9);lamp(-29,-29);
    }

    switch(kind){
      case 'chair': seat(false);break;
      case 'bench': seat(true);break;
      case 'table': table();break;
      case 'flower': garden();break;
      case 'pot': vase();break;
      case 'sign': sign();break;
      case 'hedge': hedge();break;
      case 'parasol': umbrella();break;
      case 'barrel': keg(0,0);break;
      case 'crate': chest(0,0);break;
      case 'stall': stall();break;
      case 'boat': sailboat();break;
    }
  }

  const seats=new Map();
  function seated(ctx,kind,s,flip,night,who,t=0,back=false){
    const time=t+who*.7;
    // People.draw の待機動作に合わせて呼吸とまばたきの 4 コマを保持。
    const phase=F(time*1.8)%2+(time%3.9>3.76?2:0);
    const key=[kind,s,+flip,+back,who,phase].join('/');
    if(!seats.has(key)){
      const canvas=document.createElement('canvas');
      canvas.width=48;canvas.height=48;
      const g=canvas.getContext('2d');
      g.translate(24,32);
      paint(g,kind,s,flip,night,back,who,time);
      seats.set(key,canvas);
    }
    ctx.drawImage(seats.get(key),-24,-32);
  }

  window.Furnish={
    draw(ctx,kind,s=0,flip=false,night=0,back=false){
      paint(ctx,kind,s,flip,night,back);
    },
    seated
  };
})();
