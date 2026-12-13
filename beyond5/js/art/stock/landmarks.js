/* 宿・礼拝堂・城を原寸で中核に使い、敷地に合わせて周囲を築き足す。
   座標は敷地の中心からの差。右下が +i、左下が +j。 */
// Houses 読込後に draw(ctx, 'inn' | 'chapel' | 'castle', 色番号, 反転, 夜, 秒)。
// 176×176 の画像に収める場合は (88,132) を原点にする。
const Landmarks = (() => {
  'use strict';
  const R=Math.round, abs=Math.abs;
  const ink='#422b3c', charcoal='#5a475f', gray='#91798a', stone='#c5b5b0';
  const shell='#ebd4b8', bone='#fff4cf', white='#fff8e3', umber='#743c32', oak='#b86b3d', honey='#e29a52';
  const brass='#e59534', sun='#ffce50', light='#fff7af';
  const blue=['#2b3460','#344483','#3e60a9','#4e82cb','#71b7e6','#a8f3ff'];
  const sea=['#243d55','#195565','#1b787e','#239590','#53cab1','#acf0bd'];
  const purple=['#482961','#583a85','#7650ad','#9862ca','#c091ea','#ffd2ef'];
  const red=['#792b41','#aa3040','#d74134','#ed5031','#ff7b3e','#ffbb62'];
  const colors={castle:[blue,red,purple],chapel:[sea,red,blue],inn:[sea,red,blue]};

  function draw(ctx,kind,style=0,flip=false,night=0,t=0) {
    const front=flip?-1:1, roof=colors[kind][style], trim=roof===red?blue:red;
    const glass=night?'#ff8820':'#305178', gleam=night?'#fffaa4':'#a6edf3';
    const opposite=night?'#ffca40':'#5d93bf';
    function box(x,y,w,h,c) {
      ctx.fillStyle=c;
      ctx.fillRect(R(x),R(y),w,h);
    }
    function dot(x,y,c){box(x,y,1,1,c)}
    function line(x,y,u,v,c,h=1) {
      const len=Math.max(abs(u-x),abs(v-y),1);
      for(let i=0;i<=len;i++)box(x+(u-x)*i/len,y+(v-y)*i/len,1,h,c);
    }
    function oval(x,y,w,h,c) {
      for(let i=-h;i<=h;i++){
        const k=R(w*Math.sqrt(1-(i/(h+.2))**2));
        box(x-k,y+i,2*k+1,1,c);
      }
    }
    function star(x,y,r=2){
      box(x-r,y,2*r+1,1,sun);box(x,y-r-1,1,2*r+3,light);
      box(x-1,y-1,3,3,sun);dot(x,y,white);
    }
    function flag(x,y,w=13){
      box(x,y-13,2,14,umber);box(x,y-13,1,13,brass);
      for(let i=1;i<w;i++){
        const top=R(y-12+Math.sin(i*5/w)*1.1),h=i<w-4?7:6-i%3;
        box(x+i,top,1,h+1,trim[0]);box(x+i,top,1,h-1,i<w/2?trim[3]:trim[2]);
        dot(x+i,top,trim[4]);if(i===1||i===w-5)box(x+i,top,1,h,sun);
      }
      star(x,y-13,1);box(x+5,y-10,1,3,light);box(x+4,y-9,3,1,sun);
    }
    function original(x,y){
      ctx.save();ctx.translate(x,y);
      Houses.draw(ctx,kind,style,t,night);
      ctx.restore();
    }
    // 敷石は面ごとに明るさを変え、縁に1段の段差をつける。
    function plinth(r){
      for(let i=-r;i<=r;i++){
        const h=R((r-abs(i))/2);
        box(i,-h,1,2*h+2,gray);box(i,-h,1,2*h+1,i<0?bone:stone);
        if(h>1)box(i,1-h,1,2*h-2,shell);
      }
      for(let i=2-r;i<r;i+=2) for(let j=2-r;j<r;j+=2){
        if((i-j)%4||abs(i)+2*abs(j)>r-5)continue;
        const m=abs(i*7+j*2)%11;
        if(m<3)box(i,j,3,1,m===1?'#ccad93':bone);
        if(m===5)box(i-1,j-1,2,1,'#dabc9a');
      }
      for(const s of [-1,1]){
        line(0,r/2-1,s*(r-1),0,s<0?white:bone);
        line(0,r/2-3,s*(r-5),-1,s<0?'#daae7a':'#a47a65');
      }
    }
    // 軒の下のアーチ窓。斜面に沿わせる場合は面の向きを渡す。
    function windowArch(x,y,h,s=0,stained=false){
      for(let i=-2;i<=2;i++){
        const base=y-R(i*s/2),cut=abs(i);
        box(x+i,base-h+cut,1,h-cut+1,ink);
        if(cut<2){
          box(x+i,base-h+2+cut,1,h-cut-3,i===-1?opposite:glass);
          if(i)box(x+i,base-h+3,1,3,gleam);
          if(stained&&i){
            for(let j=7;j<h-2;j+=3){
              const tint=[sea,red,purple,blue][(j+i)%4];
              box(x+i,base-h+j,1,2,night?light:tint[4]);
              dot(x+i,base-h+j+1,night?sun:tint[2]);
            }
          }
        }
        dot(x+i,base+1,i<1?bone:stone);
      }
      box(x,y-h+2,1,h-2,charcoal);
      line(x-2,y-h+6+s,x+2,y-h+6-s,ink);
      dot(x,y-h+1,gleam);
    }
    function rose(x,y,r){
      oval(x,y,r+1,r+1,ink);oval(x,y,r,r,sun);oval(x,y,r-1,r-1,roof[0]);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const u=x+R((r-3)*Math.cos(a)),v=y+R((r-3)*Math.sin(a));
        oval(u,v,1,1,night?sun:i%2?trim[3]:sea[4]);
        dot(u,v,night?white:gleam);
      }
      oval(x,y,2,2,brass);star(x,y,1);dot(x-2,y-r,light);
    }
    function garden(x,y,s,count){
      for(let j=0;j<count;j++){
        const a=x+3*j*s,b=y-R(j*1.5);
        oval(a,b,4,2,'#5d553e');oval(a,b-2,4,3,'#215856');
        oval(a-1,b-3,3,2,'#469440');oval(a-1,b-4-j%2,2,1,'#a6d736');
        for(let n=0;n<2;n++) {
          const bx=a+n*3-2,by=b-2-(n+j)%3-(j%2);
          box(bx,by,2,2,j%3?trim[3]:white);dot(bx,by,j%3?'#ffcaa5':sun);
          dot(bx-1,by+2,'#8bce3e');
        }
      }
    }
    function cypress(x,y,h){
      oval(x+1,y,6,2,'#45334e66');
      box(x-1,y-6,3,6,umber);box(x-1,y-5,1,4,honey);
      for(let i=0;i<h;i++){
        const w=R(4*Math.sin((i/h)**.75*Math.PI))+1;
        const b=y-4-i;
        box(x-w,b,2*w+1,1,'#154451');box(x-w+1,b,Math.max(1,2*w-1),1,'#1d6850');
        box(x-w+1,b,w+(i%3===0?1:0),1,'#4d9943');
        if(i>2&&i%3)box(x-w+1+i%2,b,Math.min(2,w),1,'#94cc3e');
      }
    }
    function lamp(x,y){
      box(x-1,y-12,3,13,ink);box(x-1,y-11,1,10,honey);
      box(x-3,y-16,7,7,ink);box(x-2,y-15,5,5,night?brass:oak);
      box(x-1,y-15,3,4,night?light:sun);box(x-1,y-15,1,3,night?white:light);
      dot(x,y-12,night?white:brass);box(x-1,y-8,3,1,brass);box(x-2,y-1,5,2,ink);
      box(x-4,y-17,9,2,ink);box(x-3,y-17,6,1,roof[4]);
      box(x-2,y-18,5,1,roof[2]);dot(x,y-19,brass);
    }
    function steps(x,y,s,w,n){
      for(let j=n-1;j>=0;j--){
        const a=x+j*2*s,b=y+j*2;
        for(let i=-w;i<=w;i++){
          const v=b-R(i*.5);
          box(a+i*s,v,1,3,charcoal);
          box(a+i*s,v,1,2,s<0?shell:stone);
          dot(a+i*s,v,abs(i)===w?gray:bone);
          if(abs(i)<w-2){box(a+i*s,v,1,3,trim[1]);dot(a+i*s,v,abs(i)===w-3?sun:trim[3])}
        }
      }
    }
    // 塔の石積みと円錐屋根。左面に反射光、右面にコバルト色の影。
    function turret(x,y,r,h,spire,banner=false){
      const arc=(i,w)=>R(Math.sqrt(Math.max(0,w*w-i*i))*.46);
      function band(b,w,depth){
        for(let i=-w;i<=w;i++){
          const v=b+arc(i,w);
          box(x+i,v,1,depth+1,charcoal);box(x+i,v,1,depth,i<1?shell:gray);
          dot(x+i,v,i<1?white:stone);
          if(i%4===0&&depth>1)box(x+i,v+1,1,depth,i<0?stone:charcoal);
        }
      }
      const top=y-h;
      for(let i=-r;i<=r;i++){
        const f=i/r,b=y+arc(i,r);
        box(x+i,b-h,1,h+1,abs(i)===r?ink:f<-.76?'#f0c297':f<-.28?white:f<.16?bone:f<.41?shell:f<.75?stone:gray);
        for(let k=6;k<h-5;k+=5){
          const m=(i+r+k*3)%7;
          if(m===0||m===1)dot(x+i,b-k,f<0?'#e5bc95':f>.65?charcoal:gray);
          if(m===0&&f<0)dot(x+i,b-k-1,white);
        }
      }
      band(y-3,r+1,3);band(top+2,r+2,3);
      for(let j=15;j<h-5;j+=16){
        for(const side of [-1,1])windowArch(x+side*R(r*.48),top+j+R(r*.4),10,side);
        if(h>34&&j===15)band(top+18,r,2);
      }
      if(!spire){
        oval(x,top+1,r+1,R(r*.46),charcoal);oval(x,top,r,R(r*.43),stone);
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4,u=x+R(r*Math.cos(a)),v=top+R(r*.46*Math.sin(a));
          box(u-2,v-3,5,5,gray);box(u-2,v-3,3,4,bone);box(u-2,v-3,5,1,white);
        }
        return;
      }
      const rad=r+3;
      oval(x,top,rad,R(rad*.46)+1,ink);
      for(let j=0;j<=spire;j++){
        const layer=j/spire,w=Math.max(1,R(rad*(1-layer)*(1-.32*layer)));
        for(let i=-w;i<=w;i++){
          const f=i/w,b=top-j+arc(i,w)-1;
          let level=f<-.77?3:f<-.45?4:f<-.15?3:f<.22?2:f<.65?1:0;
          if(j%5===0)level++;
          else if(j%5===4||(i+3*j)%7===0)level--;
          box(x+i,b,1,2,abs(i)===w?ink:roof[Math.min(5,Math.max(0,level))]);
        }
      }
      const tip=top-spire-1;
      box(x-1,tip-1,3,3,umber);dot(x,tip,brass);
      if(banner)flag(x,tip);
      else {box(x,tip-7,1,7,umber);star(x,tip-4)}
    }

    // 切妻の玄関棟。入り口の面だけ入れ替え、照らす側は固定する。
    function hall(x,y,s,w,d,h,pitch,kind) {
      const timber=kind==='inn', fortress=kind==='castle';
      const lower=y-h;
      for(const sign of [-1,1]){
        const width=sign===s?w:d,lit=sign<0;
        for(let i=0;i<=width;i++){
          const a=x+i*sign,b=y-R(i/2);
          box(a,b-h,1,h,lit?bone:'#d6aba0');
          box(a,b-h,1,5,lit?'#e2ae79':gray);
          box(a,b-3,1,4,gray);dot(a,b-3,lit?white:stone);
          if(!timber){
            for(let j=5;j<h-3;j+=6){
              if((i+R(j/2))%11<3)dot(a,b-j,lit?'#e7bc90':gray);
              if((i+2*R(j/2))%13===0)dot(a,b-j-1,lit?white:shell);
            }
          }
        }
        for(let i=0;i<=width;i+=width){
          const a=x+i*sign,b=y-R(i/2);
          box(a-1,b-h,3,h+1,timber?umber:gray);box(a-1,b-h,2,h-2,timber?oak:lit?white:shell);
          if(!timber){box(a-2,b-5,5,5,charcoal);box(a-2,b-5,4,4,stone);box(a-2,b-5,5,1,bone)}
        }
        if(sign===s)continue;
        for(let j=5;j<width-2;j+=8){
          const a=x+j*sign,b=y-R(j*.5);
          windowArch(a,b-6,timber?9:14,sign,kind==='chapel');
          if(timber){
            box(a+4*sign,b-h-2,2,h+2,umber);
            line(a-3*sign,b-17,a+3*sign,b-20,oak,2);
          }else {
            box(a+4*sign-1,b-h+1,3,h-2,gray);
            box(a+4*sign-1,b-h+1,1,h-3,bone);
            box(a+4*sign-2,b-9,5,2,stone);
          }
        }
      }
      const hw=w/2,mX=x+hw*s,mY=lower-R(hw/2)-pitch;
      for(let i=0;i<=w;i++){
        const rise=R(pitch*(1-abs(hw-i)/hw));
        const b=lower-R(i/2),a=x+i*s;
        box(a,b-rise,1,rise+2,s<0?bone:shell);
        if(timber&&i%5===0)box(a,b-rise,1,rise+1,umber);
      }
      const X=mX,Y=mY;
      for(let i=0;i<=d+4;i++){
        for(let j=0;j<=hw+3;j++){
          const xx=X-(i+j-2)*s, yy=Y+R((j/hw)*(pitch+hw/2))-R((i-2)/2);
          let a=s>0?3:2;
          if(j%4===3|| (i+3*Math.floor(j/4))%6===0)a--;
          if(j%4===0)a++;
          if((i+4*j)%9===0)a++;
          box(xx,yy,1,3,roof[Math.min(a,5)]);
          if(j%4===0&&(i+j)%6<3)dot(xx,yy,roof[5]);
        }
      }
      const right=x+(w+2)*s,left=x-2*s;
      for(const [ax,ay] of [[left,lower+4],[right,lower+3-hw]]){
        line(ax,ay,X+s,Y+1,ink,4);
        line(ax,ay,X+s,Y+1,timber?oak:stone,2);
        line(ax,ay,X+s,Y+1,ax<X?white:bone);
      }
      line(X-s*(d+2),Y-R(d/2)-2,X+s,Y,ink,3);
      line(X-s*(d+2),Y-R(d/2)-2,X+s,Y,roof[5]);
      line(x-s*(d+3),lower-R(d/2)+4,x-2*s,lower+4,ink,2);
      line(x-s*(d+3),lower-R(d/2)+4,x-2*s,lower+4,roof[1]);
      for(let j=0;j<d;j+=4)dot(X-s*j,Y-R(j/2)+1,roof[3]);
      star(X+s,Y-1);
      const base=y-R(hw/2),radius=fortress?8:timber?5:6,dh=fortress?19:17;
      for(let j=-radius-2;j<=radius+2;j++){
        const a=mX+j*s,b=base-R(j/2),u=abs(j);
        const v=R(4*(j/radius)**2);
        box(a,b-dh+v-4,1,dh+4-v,ink);
        if(u>radius+1)continue;
        box(a,b-dh+v-3,1,dh+3-v,timber?oak:stone);
        if(u===radius+1){box(a,b-dh+v-2,1,dh-v,white);continue}
        box(a,b-dh+v-1,1,dh-v+1,ink);
        if(u<radius){
          const c=fortress?u>radius-3?umber:night?'#f19b29':'#80504a':u%3===1?roof[2]:roof[1];
          box(a,b-dh+v+1,1,dh-v-1,c);
          if(fortress){
            box(a,b-dh+v,1,5+u%2*2,ink);
            if(u%2===0)dot(a,b-dh+v+4,stone);
            if(u<5){
              const high=13-u;
              box(a,b-high,1,high,night?sun:brass);
              if(u<3)box(a,b-high+1,1,high-1,night?light:sun);
              dot(a,b-high,night?light:honey);dot(a,b-2,night?white:bone);
            }
            if(u>3&&u%2)box(a,b-10,1,10,charcoal);
          } else {
            if(u===0)box(a,b-dh+1,1,dh-1,ink);
            if(u===2)dot(a,b-6,sun);
            if(u<radius-2)box(a,b-dh+v+3,1,3,u===0?ink:gleam);
          }
        }
      }
      if(!timber)rose(mX,base-dh-11,fortress?5:7);
      else {
        oval(mX,base-23,5,5,umber);oval(mX,base-23,4,4,blue[0]);
        oval(mX,base-23,3,3,sun);oval(mX+1,base-24,2,2,blue[0]);
      }
      for(const i of [-1,1]){
        const a=mX+i*s*(radius+4),b=base-R(i*(radius+4)/2);
        if(fortress){
          box(a-2,b-25,5,16,trim[1]);box(a-1,b-25,3,17,trim[3]);
          box(a-3,b-25,7,1,sun);star(a,b-20,1);
        }else if(!timber)windowArch(a,b-15,10,s,true);
      }
    }
    function battlements(s){
      for(let i=0;i<=56;i++){
        const x=i*s,y=31-R(i/2);
        box(x,y-17,1,18,s<0?bone:stone);
        box(x,y-2,1,3,s<0?stone:gray);
        for(let j=5;j<16;j+=5){
          if((i+j)%9<3)dot(x,y-j,s<0?'#dfb690':gray);
          if((j+i)%8===0)dot(x,y-j-1,s<0?white:shell);
        }
        box(x,y-19,1,4,charcoal);box(x,y-18,1,2,s<0?shell:gray);dot(x,y-18,bone);
        if(i%7<4){
          box(x,y-23,1,5,i%7===3?gray:s<0?bone:stone);
          dot(x,y-23,white);
        }
        if(i%10===6)box(x,y-12,2,6,charcoal);
      }
    }
    if(kind==='castle'){
      plinth(76);
      for(const s of [-1,1]){
        cypress(s*44,-9,24);
        turret(s*30,-14,8,56,28);
        turret(s*56,-1,10,43,27,true);
      }
      original(-front*4,-25);
      for(const s of [-1,1]){
        garden(s*14,15,s,7);
        battlements(s);
        turret(s*50,4,9,32,19);
      }
      turret(-front*22,15,9,32,19,true);
      hall(17*front,25,front,28,24,26,18,kind);
      steps(31*front,19,front,9,3);
      turret(0,26,10,26,0);
      for(const s of [-1,1]) {
        garden(s*7,31,s,4);
        garden(s*49,10,s,5);
      }
      flag(-2,1,14);
      lamp(22*front,25);lamp(44*front,14);
    } else if(kind==='chapel'){
      plinth(62);
      for(const s of [-1,1])cypress(45*s,-4,26);
      turret(27*front,-8,10,57,32);
      original(-front*11,-17);
      hall(-4*front,8,-front,26,28,27,17,kind);
      hall(4*front,20,front,28,28,30,21,kind);
      turret(-front*34,4,7,33,23);
      steps(18*front,14,front,8,4);
      lamp(12*front,23);lamp(35*front,12);
      garden(-3*front,24,-front,9);
      garden(39*front,8,front,4);
      cypress(-front*44,4,19);
    } else {
      plinth(46);
      cypress(-front*32,-2,20);
      original(-front*6,-7);
      hall(7*front,13,front,20,14,17,12,kind);
      steps(17*front,8,front,6,3);
      lamp(11*front,15);
      garden(32*front,5,front,3);
      garden(2*front,19,-front,7);
      lamp(-front*21,9);
    }
  }
  return {draw};
})();
