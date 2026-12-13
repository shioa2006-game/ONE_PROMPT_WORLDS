/* Ink・Meadow を読み込んでから使う、48×48 マス用の港の遠景と海岸線。
   init(type) に type(i,j) を渡す。'land' が陸、'river' が川、他は海。
   draw(ctx,{x,y,w,h},秒) はカメラ中心と描画範囲をワールド座標で受け取る。
   ctx はカメラ中心が画面中央になるよう呼び出し側で平行移動しておく。 */
const Shore = (() => {
  'use strict';
  const {sheet, use, set, rand, int, rect, line, oval, dot, star, grad} = Ink;
  const {round: R, floor: F, sin, cos, min, max, abs, sqrt} = Math;
  const horizon = -363;
  const X = 860, Y = 442, W = 2*X, H = 2*Y;
  let land, sea, clouds, ridge, lighthouse, skerries, sail;
  const glints = [], ripples = [];

  // 谷の遠景で使う4色の雲と山の重なりを、海峡の向こうに置く。
  function panorama() {
    set(277);
    clouds = sheet(1344, 240, 0, 228, () => {
      const p = ['#8ed0ea', '#c2eaf0', '#ffefd4', '#fffbe5'];
      for (let n=0; n<14; n++) {
        const x = 69 + n*91, y = -int(30,124), r = int(33,56);
        const knots = [];
        for (let i=0; i<40; i++) {
          const dx = int(-r,r), h = int(2,R(r*.23));
          knots.push([dx, R(Math.exp(-((dx/r)**2)*2)*h*2), h]);
        }
        for (let j=0; j<4; j++) for (const [a,b,h] of knots) oval(x+a,y-b-j*3,h,h,p[j]);
        for (let i=0; i<28; i++) rect(x+int(-r,r), y-int(2,18), int(1,21), int(1,3), p[int(0,3)]);
      }
    });
    ridge = sheet(4096,218,2048,181, () => {
      set(268);
      const hue = [['#b4dcda','#dff4de'],['#79b9d0','#acd4d8'],['#488fb5','#78c2c6'],['#327fa3','#48acaf']];
      for (let l=0; l<4; l++) {
        const p = hue[l];
        for (let x=-2048; x<2048; x++) {
          const a = x+153*l;
          let y = R(-74+16*l+sin(a/61)*20+cos(a/25)*12+sin(a/11)*4+sin(a*.3)*2)+int(-2,2);
          if (l===1) {
            const d = abs((x+2233)%422-211);
            y = min(y, R(-143+d*.93+8*sin(x/11)+12*cos(x/47))+int(-2,2));
          }
          rect(x,y,1,10-y,p[0]);
          rect(x,y,1,int(2,8),p[1]);
          if (y<-89) {
            rect(x,y,1,-84-y+sin(x*.24)*6+int(0,7),'#c8e0ed');
            rect(x,y,1,(-90-y)*(.66+.34*cos(x*.09))+int(0,9),'#fffbea');
          }
          if (l>1) rect(x,y-int(1,7),1,int(5,9),p[0]);
        }
      }
      for (let i=0; i<1900; i++) {
        const x=int(-2048,2048), y=int(-18,6);
        oval(x,y,12,4,y<-8?'#36909b':'#217886');
        rect(x,y-6,1,7,'#29828e');
      }
      for (let i=0; i<600; i++) rect(int(-2048,2048),int(2,16),int(4,26),1,'#7fccc4');
    });
    sea = sheet(768,480,0,0, () => {
      const p = ['#85f2e535','#276ab130','#74e9f639','#f4ffff4d'];
      for (let j=0; j<2230; j++) {
        const x=int(0,767), y=int(0,479);
        rect(x,y,int(1,13),int(1,2),p[j%4]);
        if (j%14===0) {
          rect(x+1,y-2,6,1,'#cafffa77');
          rect(x+7,y-3,3,1,'#fff9db77');
          rect(x+10,y-2,2,1,'#cafffa77');
        }
      }
    });
  }

  // 盤面を細かなドットの高さ地図にする。揺らぎは岸で約2px以内。
  function coast(type) {
    const tiles = new Uint8Array(48*48);
    for (let j=0; j<48; j++) for (let i=0; i<48; i++) {
      const name=type(i,j);
      tiles[i+48*j]=name==='land'?1:name==='river'?2:0;
    }
    const ground = new Uint8Array(W*H);
    const depth = new Uint8Array(W*H);
    for (let y=-Y,k=0; y<Y; y++) {
      const dx=sin(y*.39)*.46, dy=cos(y*.11)*.59;
      for (let x=-X; x<X; x++,k++) {
        const a=(x+dx+sin(x*.22+y*.23)*.89)/32;
        const b=(y+dy+cos(x*.115-y*.35)*.74+rand()*.45-.22)/16+23.5;
        const i=R(b+a), j=R(b-a);
        ground[k]=i<0||i>=48||j<0||j>=48 ? 0 : tiles[i+j*48];
        depth[k]=ground[k]===1 ? 0 : 120;
      }
    }
    // 岸からの距離を横1、縦2として2回の走査で近似し、浅瀬に色の帯をつける。
    for (let k=W+1; k<depth.length; k++)
      depth[k]=min(depth[k],depth[k-1]+1,depth[k-W]+2,depth[k-W-1]+2,depth[k-W+1]+2);
    for (let k=depth.length-W-2; k>=0; k--)
      depth[k]=min(depth[k],depth[k+1]+1,depth[k+W]+2,depth[k+W+1]+2,depth[k+W-1]+2);
    const palette=(...p)=>p.map(s=>0xff000000|parseInt(s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
    const grass=palette('73b84b','86c549','93cc4b','9ed44f','a9d952','b2dd58','bfdf60','c8e665');
    const cliff=palette('5bae3f','bddd42','e2ec68','88743c','b37e49','cf9150','f0b75d','694b45','795343','4c5054');
    const reef=palette('edfdd8','9af1db','67e2c4','43d5bc','30c9bf','24b7bb','219dc0','248bbc');
    const block=(x,y)=>sin(x*.068+y*.057)*.36+sin(x*.026-y*.08)*.35+cos(y*.177+x*.121)*.16+cos(x*.047+y*.033)*.44;
    const inGrass=(x,y)=>ground[(y+Y)*W+x+X]===1;
    land = sheet(W,H,X,Y,g=>{
      const image=g.createImageData(W,H), pixels=new Uint32Array(image.data.buffer);
      for (let x=-X+1; x<X-1; x++) {
        let edge=0, height=0;
        const variation=sin(x*.13)*1.1+sin(x*.04)*1.2+sin(x*.77)*.6;
        for (let y=-Y+1; y<Y-1; y++) {
          const k=(y+Y)*W+x+X, d=depth[k];
          if (!d) {
            edge=0;
            const l=block(x,y)*1.13+block(x*.47,y*.41)+rand()*.5+.22*sin(y*.84);
            pixels[k]=grass[max(0,min(7,F(3.94+l*1.22)))];
            if (depth[k+W]||depth[k-1]||depth[k+1]||depth[k-W]) pixels[k]=cliff[0];
            else if (depth[k+W*2]) pixels[k]=cliff[int(1,2)];
            continue;
          }
          if (d>=81) continue;
          if (!depth[k-W]) {
            edge=1;
            height=ground[k]===2?R(4+variation*.46):R(8+variation);
          }
          if (edge>0 && edge<=height) {
            const n=sin(.19*x+.033*y)+.55*sin(.48*x)+.38*cos(.75*x+.14*y);
            const band=edge===1?0:edge===2?3:edge===height?9:max(3,min(8,F(5+n*1.7+edge/height*1.7+rand())));
            pixels[k]=cliff[band];
          } else {
            const s=edge>0 ? min(d,(edge-height)*2) : d;
            const q=s+block(x,y)*min(8,s*.43)+rand()*1.7;
            const col=q<3?0:q<5?1:q<8?2:q<12?3:q<19?4:q<30?5:q<43?6:7;
            const alpha=R(255*max(0,min(1,ground[k]===2?(71-q)/32:(63-q)/46)));
            pixels[k]=reef[col]&0xffffff | alpha<<24;
            if (s>5 && rand()<.0032) ripples.push([x,y,rand()*6.28]);
          }
          if (edge) edge++;
        }
      }
      g.putImageData(image,0,0);
      for (let j=0; j<17800; j++) {
        const x=int(-766,766),y=int(-384,384);
        if (!inGrass(x,y)) {
          const d=depth[(y+Y)*W+x+X];
          if (d>12 && d<58) rect(x,y,int(1,8),1,j%2?'#178bbd5a':'#cefff66b');
          continue;
        }
        const c=j%3?'#68ab43':'#d7ef6d';
        rect(x,y,int(1,4),1,c);
        if (j%4===0) {dot(x+1,y-1,c);dot(x+3,y-2,c);dot(x-1,y,'#96d444')}
        if (j%20===0) {
          const p=['#fffce6','#f9d74f','#fc986a','#fffbd8'][int(0,3)];
          for (let l=0;l<5;l++) {
            const a=x+int(-6,6),b=y+int(-3,3);
            if (!inGrass(a,b)) continue;
            rect(a,b,1,2,'#439047');rect(a-1,b-1,2,2,p);dot(a,b-2,'#fffad2');
          }
        }
      }
      for (let j=0; j<9600; j++) {
        const x=int(-766,766),y=int(-384,384);
        if (!inGrass(x,y)||inGrass(x,y+4)&&inGrass(x+6,y)&&inGrass(x-5,y)) continue;
        if (rand()<.08) Meadow.rock(x,y,.55);
        else {
          line(x,y,x-1,y-int(2,6),'#3b924c');line(x+1,y,x+2,y-int(1,4),'#6aae34');dot(x-1,y-3,'#c1df49');
        }
      }
    });
  }

  // 航路の外の岩礁と、手前左に陽の当たる赤白の灯台。
  function beacon() {
    const ink='#423448', brass='#ffbf56';
    for (let row=0; row<43; row++) {
      const r=R(12-row*.11);
      const stripe=(row>6&&row<14)||(row>24&&row<32);
      rect(-r,-row,2*r+1,1,ink);
      rect(1-r,-row,r*2-1,1,stripe?'#ab3543':'#b29092');
      rect(1-r,-row,r+1,1,stripe?'#ec5332':'#fff1cd');
      rect(2-r,-row,3,1,stripe?'#ff975a':'#fffbe1');
      if (row%6===0) rect(3-r,-row,4,1,stripe?'#e34631':'#ecc48f');
    }
    oval(0,-1,13,3,'#664753');
    oval(0,-3,13,3,'#b1816b');
    for (let i=0; i<3; i++) {
      const x=i===0?-5:i===1?4:-4,y=-10-i*12;
      const h=i===0?9:5;
      rect(x-2,y,5,h,ink);rect(x-1,y-1,3,h,ink);
      rect(x-1,y,2,h-1,i===0?'#9e4b32':'#428692');
      dot(x-1,y+1,brass);rect(x-2,y+h,5,1,'#fff3c2');
    }
    oval(0,-41,12,3,ink);oval(0,-43,12,3,'#be7544');
    oval(0,-44,11,2,brass);
    for (let x=-10;x<=10;x+=5) rect(x,-49,1,6,ink);
    rect(-11,-49,23,1,ink);rect(-10,-50,19,1,brass);
    rect(-6,-56,13,12,ink);rect(-5,-55,11,10,'#e68535');
    rect(-4,-54,8,8,'#ffce60');rect(-3,-53,5,6,'#fffbc9');
    for (const x of [-4,3]) rect(x,-55,1,10,'#6f3940');
    oval(0,-56,10,3,ink);
    for (let j=0; j<10; j++) {
      const w=10-j;
      rect(-w,-57-j,w*2+1,1,ink);
      rect(1-w,-57-j,w*2-1,1,'#9e2947');
      rect(1-w,-57-j,w,1,'#f8552c');dot(1-w,-57-j,'#ffc15b');
    }
    rect(0,-71,1,7,ink);oval(0,-71,1,1,brass);
    for (let j=0;j<11;j++) {
      const y=-69+R(sin(j*.45));
      rect(j+1,y,1,4-F(j/3),'#dd4441');dot(j+1,y,'#ffbb54');
    }
  }

  function headland(w, trees, tower=false) {
    return sheet(194,140,97,106,()=>{
      for (let m=0;m<3;m++) {
        const p=['#35c9c4ad','#71dfce','#c6ffeb'][m];
        oval(0,9,w+16-5*m,18-2*m,p);
      }
      for (let i=0;i<64;i++) {
        const a=int(-w-12,w+12), b=8+R((i%2?1:-1)*sqrt(1-(a/(w+13))**2)*17);
        rect(a,b+int(-3,3),int(2,10),1,i%3?'#d8ffe7':'#41a9b5');
      }
      for (let i=-w;i<=w;i++) {
        const r=sqrt(1-(i/w)**2), y=R(10*r+sin(i*.34)+cos(i*.7));
        const d=R(8*r+6+sin(i*.4)*1.6+rand()*3);
        rect(i,y,1,d,'#584454');rect(i,y,1,d-3,i%5===0?'#95604d':'#a87055');
        rect(i,y,1,int(3,7),'#e7a865');
        rect(i,-y,1,2*y+1,'#68a74b');rect(i,-y,1,2*y,'#98cb47');
        dot(i,y-1,'#dae965');
      }
      for (let j=0;j<12;j++) {
        const x=int(-w,w);
        Meadow.rock(x, R(10+sqrt(1-(x/w)**2)*11+rand()*3), rand()*.55+.34);
      }
      for (const k of trees) {
        Meadow.pine(R(w*k),-2,.38+rand()*.39);
      }
      if (tower) beacon();
      for (let i=0;i<7;i++) {
        const x=int(11,w-7)*(i%2?1:-1);
        Meadow.leaves(x,int(-2,5),int(4,8),Meadow.greens[i%2]);
      }
      for (let i=0;i<4;i++) Meadow.flowers(int(-w+4,w-4),int(5,9),4,Meadow.petal[i]);
    });
  }

  function cutter() {
    return sheet(52,48,26,39,()=>{
      oval(0,1,22,3,'#1b768c9c');rect(-21,0,12,1,'#b7f8e8');
      rect(-2,-31,1,29,'#785c49');
      for (let y=0;y<20;y++) {
        const r=R(y*.62+sin(y/7)*4);
        rect(-r-1,y-28,r,1,'#fff6d7');
        rect(-r-1,y-28,1,1,'#edb970');
        rect(0,y-25,F(y*.67),1,'#ffedb6');
        rect(0,y-25,F(y*.36),1,'#dfae67');
      }
      rect(-1,-31,7,2,'#db5342');
      for (let j=0;j<5;j++) rect(-16+j*2,-5+j,34-j*4,1,j?'#774d4b':'#ffca85');
      rect(5,-4,9,1,'#b9673b');rect(-12,0,17,1,'#f0ffde');
    });
  }

  function init(type) {
    glints.length=ripples.length=0;
    panorama();
    set(7706);
    coast(type);
    lighthouse=headland(64,[-.62,.48,.66],true);
    skerries=[headland(38,[-.62,.48,.66]), headland(26,[.2]), headland(49,[-.7,-.36,-.2,.25])];
    sail=cutter();
    for (let n=0;n<4100;n++) glints.push([int(-1900,1900),int(horizon+16,1180),rand()*6.28]);
  }

  function draw(g,cam,t) {
    const {x,y,w,h}=cam, l=F(x-w/2)-2, r=l+w+5, top=F(y-h/2)-2, bot=top+h+5;
    const inside=(a,b,u,v)=>a+u>=l && a-u<=r && b+v>=top && b-v<=bot;
    use(g);
    rect(l,top,w+5,h+5,grad(horizon,1150,'#7ad8db','#27a6c1','#207fac','#259fc0','#39c8d4'));
    for (let a=F(l/768)*768;a<r;a+=768) for (let b=F(top/480)*480;b<bot;b+=480) g.drawImage(sea,a,b);
    if (top<horizon+25) {
      rect(l,top,w+5,max(0,horizon+1-top),grad(horizon-360,360,'#2374bd','#35a5de','#89dafa','#ffe39a'));
      const dx=F(t*2+x*.72);
      for (let i=F((l-dx)/1344)*1344+dx;i<r;i+=1344) g.drawImage(clouds,i,horizon-228);
      g.drawImage(ridge,R(x*.41)-2048,horizon-181);
    }
    for (const [a,b,f] of glints) {
      if (!inside(a,b,8,4)) continue;
      const u=sin(f+t*1.86);
      if (u<.53) continue;
      const s=a+sin(f+t)*4;
      rect(s,b,1+u*4,1,u>.88?'#fffedc':'#acecef');
      if (u>.97 && f<1.85) star(s+2,b,u>.995?3:1,'#fffde5');
    }
    g.drawImage(land,-X,-Y);
    for (const [a,b,f] of ripples) {
      if (!inside(a,b,6,2)) continue;
      const u=sin(f+t*2.24);
      if (u<.3) continue;
      rect(a-3+sin(f+t)*2,b,1+u*4,1,u>.89?'#ffffdf':'#a7fff4');
      if (u>.95 && f<1) star(a,b,2,'#fffedd');
    }
    // 灯台と帆影は48×48の菱形の外。カメラを引いたときの海の広さを示す。
    const lx=-474, ly=-264;
    g.drawImage(lighthouse,lx-97,ly-106);
    star(lx-1,ly-50,sin(t*1.65)>.92?5:2,'#fff9b3');
    g.drawImage(skerries[0],539-97,-234-106);
    g.drawImage(skerries[1],-576-97,201-106);
    g.drawImage(skerries[2],665-97,220-106);
    for (const [a,b] of [[300,-303],[565,172],[-431,271]]) {
      const dx=R(sin(t*.057+a)*31), dy=R(2*sin(t*.12+b)+sin(t*2));
      g.drawImage(sail,a-26+dx,b-39+dy);
    }
    for (let i=0;i<12;i++) {
      const a=(t*17+i*283)%1740-870, b=-325+(i*157)%624+sin(t*.71+i)*7;
      if (!inside(a,b,7,5)) continue;
      const v=sin(t*5+i)*2;
      for (const d of [-1,1]) {
        line(a,b+1,a+d*4,b+v+1,'#275273');
        line(a,b,a+d*3,b+v,'#faffdf');
      }
    }
  }
  return {init,draw};
})();
