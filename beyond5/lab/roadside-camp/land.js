/* 街道のキャンプ専用の固定地形。北の森から流れ出る川と、南岸へ向けて開けた草原。 */
const Land=(()=>{
 const {R,F,sin,cos,abs,min,max,use,sheet,set,rand,int,rect,dot,line,oval,diamond,star,grad}=Ink;
 const X=1808,Y=1048,W=X*2,H=Y*2;
 const glints=[],motes=[];
 let field;

 // 盤外にも同じ川と汀線を延ばす。i=14〜16、j=23・24 の橋の下も川。
 function bank(j){
  if(j<0)return R(13+sin(j*.28)*2.3+sin(j*.17)*2);
  if(j<5)return 13;
  if(j<9)return 12;
  if(j<16)return 13;
  if(j<19)return 12;
  if(j===19)return 13;
  if(j<=30)return 14;
  if(j<=33)return 13;
  if(j<=36)return 12;
  return 11;
 }
 function shore(i){
  if(i<0||i>=48)return R(41+sin(i*.29)*2.4+sin(i*.45));
  if(i<4)return 41;
  if(i<8)return 40;
  if(i<12)return 39;
  if(i<17)return 38;
  if(i<21)return 39;
  if(i<24)return 40;
  if(i<32)return 41;
  if(i<37)return 40;
  if(i<41)return 39;
  return 41;
 }
 function type(i,j){
  if(j>=shore(i))return 'sea';
  const k=i-bank(j);
  return k>=0&&k<(j>=37?5:j===36||j===19?4:3)?'river':'land';
 }

 // 直交する2軸をそれぞれ16px単位で測る。街道は盤外で少し曲がる。
 const bend=u=>sin(max(0,abs(u)-385)*.012)*min(38,max(0,abs(u)-385)*.22);
 const world=(u,v)=>[R(u-v),R((u+v)/2)];
 const position=(i,j)=>world((i-23.5)*16,(j-23.5)*16);
 const palette=(...hex)=>hex.map(s=>0xff000000|parseInt(s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
 const grass=palette('518f4e','63a54c','7db84a','8ec743','9dce47','a8d750','b4dc59','bfdf62','c8e768');
 const sand=palette('b37849','c79255','dcaa65','edbe72','f8cf83','fadd9c','ffe6ab');
 const soil=palette('9a6d40','bc8047','d4954e','e3a958','edb362','f7c575','f8d083','fbd98e','ffe4a8');
 const waves=palette('fffed9','adf8de','77eaca','46d7c0','2bc8bb','20adb8','169abb','208ec0','2584b3','2581ae','2678ae','226ea0');
 const cliff=palette('508e43','bfdf40','e8ed6a','84633a','b37d49','cf9150','f0b75d','714741','66463f','43485b');

 // 値を段階的に変えた色面を共有。草の濃淡、浜の砂、川の深みで使う。
 function grain(){
  const p=new Int8Array(768*432);
  for(let y=0,k=0;y<432;y++)for(let x=0;x<768;x++,k++){
   const a=x*Math.PI/384,b=y*Math.PI/216;
   const h=a+.047*sin(b*4)+.026*cos(a*8-b*6),v=b+.073*cos(a*5)+.045*sin(a*6+b*6);
   p[k]=R(4*sin(h*7+v*5)+4*sin(h*4-v*6)+3*cos(h*15+v*12)+4*sin(h*3-v*2)+2*sin(h*31+v*11)+int(-2,2));
  }
  return p;
 }

 function landscape(g){
  // 先に地形の種類を決め、岸からの距離を2回の走査で近似する。
  const atlas=new Uint8Array(320*320);
  for(let i=-160;i<160;i++)for(let j=-160;j<160;j++){
   const k=type(i,j);
   atlas[i+160+(j+160)*320]=k==='sea'?2:k==='river'?1:0;
  }
  const surface=new Uint8Array(W*H),distance=new Uint8Array(W*H),noise=grain();
  const curve=new Float32Array(4096),coast=new Int16Array(320);
  for(let i=-160;i<160;i++)coast[i+160]=(shore(i)-24)*16;
  for(let i=-2048;i<2048;i++)curve[i+2048]=bend(i);
  for(let y=-Y,k=0;y<Y;y++)for(let x=-X,m=(y+Y)%432*768;x<X;x++,k++){
   const n=noise[m+(x+X)%768], r=noise[m+(x+X+401)%768];
   const i=(x+2*y+768+F(n*.42))>>5, j=(2*y-x+768+F(r*.39))>>5;
   const t=atlas[i+160+(j+160)*320];
   surface[k]=t;
   distance[k]=t?172:0;
  }
  for(let k=W+1;k<distance.length-W;k++)if(surface[k])
   distance[k]=min(distance[k],distance[k-1]+1,distance[k-W]+2,distance[k-W-1]+2,distance[k-W+1]+2);
  for(let k=distance.length-W-2;k>W;k--)if(surface[k])
   distance[k]=min(distance[k],distance[k+1]+1,distance[k+W]+2,distance[k+W+1]+2,distance[k+W-1]+2);

  const image=g.createImageData(W,H),pixels=new Uint32Array(image.data.buffer);
  const height=new Int8Array(W),edge=new Int16Array(W);
  for(let y=-Y,k=0;y<Y;y++)for(let x=-X,m=(y+Y)%432*768;x<X;x++,k++){
   const n=noise[m+(x+X)%768], r=noise[m+(x+X+401)%768];
   const a=x+X, t=surface[k];
   if(t){
    if(!surface[k-W]){
     edge[a]=0;
     height[a]=t===1?R(4+r*.12):R(3+r*.1);
    }
    const h=++edge[a],lim=height[a];
    if(h<=lim){
     const index=h===1?0:h===lim?9:max(3,min(8,F(5+n*.2+h/lim*1.1)));
     pixels[k]=t===1?cliff[index]:sand[h===1?3:1];
    }else{
     const s=min(distance[k],(h-lim)*2);
     const q=s+(n*.61+r*.25)*min(1,s*.05);
     const index=q<3?0:q<6?1:q<9?2:q<14?3:q<20?4:q<30?5:q<40?6:q<55?7:q<78?8:q<113?9:q<144?10:11;
     pixels[k]=waves[index];
    }
    continue;
   }
   const u=y+x*.5,v=y-x*.5,d=abs(v-curve[2048+F(u)]+n*.13);
   const beach=coast[R(23.5+u/16)+160]-v;
   const road=d+n*.04+r*.08;
   edge[a]=0;
   if(road<16.5){
    // 土に二筋の轍。縁の荒れとともに、編集可能な小道と街道の違いを見せる。
    const rut=abs(d-8.5);
    const l=5.32+n*.092+r*.08-(rut<1.35?1.65:rut<2.1?-.5:0)-max(0,road-12)*.54;
    pixels[k]=soil[max(0,min(8,F(l+rand()*.77)))];
   }else if(beach<16+n*.5+r*.18){
    pixels[k]=sand[max(1,min(6,F(4.6+n*.094+r*.095+rand()*.65)))];
   }else{
    const h=4.9+n*.154+r*.039-max(0,19-road)*.45-max(0,22-beach)*.18;
    pixels[k]=grass[max(0,min(8,F(h)))];
    if(surface[k+W]||surface[k-1]||surface[k+1]||surface[k-W])pixels[k]=cliff[0];
    else if(surface[k+W*2])pixels[k]=cliff[1+(n>0?1:0)];
   }
  }
  g.putImageData(image,0,0);

  for(let s=0;s<89500;s++){
   const x=int(-X+10,X-10),y=int(-Y+10,Y-10);
   const k=(y+Y)*W+x+X,t=surface[k],u=y+x*.5,v=y-x*.5;
   if(t){
    const d=distance[k];
    if(d<8||abs(v)<20&&t===1)continue;
    rect(x,y,int(1,9),1,s%3?'#93f5ec55':'#11719a72');
    if(s%6===0){
     rect(x+2,y-1,4,1,'#d7ffec72');
     dot(x+7,y-1,'#dbffef8d');
    }
    if((s%4===0||t===1||d<13)&&(v>=-380&&abs(u)<380||d>64))glints.push([x,y,rand()*6.28,t]);
    continue;
   }
   if(abs(v-bend(u))<16)continue;
   const beach=(shore(R(23.5+u/16))-24)*16-v;
   if(beach<14){
    rect(x,y,int(1,4),1,s%2?'#ebb96d':'#fff1be');
    if(s%18===0){rect(x-1,y,3,2,'#c77853');rect(x-1,y-1,2,2,'#fff6d4')}
    continue;
   }
   if(surface[k+W*4]||surface[k+6]||surface[k-6]){
    line(x,y,x-1,y-int(2,6),'#428443');line(x+1,y,x+2,y-int(1,5),'#74b237');
    dot(x-1,y-3,'#d9e560');
    continue;
   }
   const c=s%3?'#73b240':'#d5ef72';
   rect(x,y,int(1,4),1,c);
   if(s%4===0){dot(x+1,y-1,c);dot(x+3,y-2,c);dot(x-1,y,'#92cd3c')}
   if(s%19===0){
    const p=['#fffce6','#ffd74e','#fc986a','#fffbd8','#ffc6b9'][int(0,4)];
    for(let j=0;j<4;j++){
     const a=x+int(-6,6),b=y+int(-3,3);
     rect(a,b,1,2,'#4f9649');rect(a-1,b-1,2,2,p);dot(a,b-2,'#fffad2');
    }
    if(s%13===0)motes.push([x,y,rand()*6.28]);
   }
  }
  // 浅い川床の小石、背の低い葦と泡。建築地には張り出さない。
  for(let y=-Y+8;y<140;y++)for(let x=-512;x<1280;x++){
   const k=(y+Y)*W+x+X;
   if(surface[k]!==1||distance[k]<6||distance[k]>13||abs(y-x*.5)<28||rand()>.009)continue;
   oval(x+1,y+1,5,1,'#117f958c');
   rect(x-4,y+1,5,1,'#daffed');
   if(rand()<.49){
    oval(x,y,3,1,'#484754');oval(x-1,y-1,2,1,'#958970');
    rect(x-2,y-2,3,1,'#e3d7a0');dot(x-1,y-2,'#fff0bc');
   }else{
    for(let d=-2;d<=2;d++){
     const a=x+d,b=y-int(3,7);
     line(x+R(d*.5),y,a,b,d<0?'#86b335':'#37854d');
     rect(a,b,1,2,d%2?'#bbdd42':'#e5ef62');
    }
   }
  }
 }

 function road(){
  const stone=['#d19757','#d6a361','#dfa960','#f6cb89','#efd18f','#ffe0a0'];
  for(let n=0;n<2950;n++){
   const u=int(-1900,1900),d=int(-16,16);
   const [x,y]=world(u,bend(u)+d);
   if(n%4){
    rect(x,y,int(1,4),1,n%2?'#d89a51':'#ffe099');
   }else{
    const s=int(1,3);
    diamond(x,y+1,s+1,s,'#a66b3a85');
    diamond(x,y,s+1,s,stone[int(0,5)]);
    rect(x-s,y-1,s+1,1,'#ffe194');
   }
  }
  for(let u=-1860;u<1860;u+=6){
   for(const sign of [-1,1]){
    const [x,y]=world(u,bend(u)+sign*(15+rand()*1.8));
    if(rand()<.7){
     diamond(x,y+1,4,2,'#9c6e3b');
     diamond(x,y,4,2,'#d8af78');rect(x-2,y-1,4,1,'#ffe3a3');
    }
    if(rand()<.4){
     line(x,y,x-2,y-2,'#79993b');line(x,y,x+1,y-4,'#88b538');dot(x+1,y-4,'#e3f270');
    }
   }
  }
  // 橋のたもとには、土に埋まった石畳が残る。
  for(const dir of [-1,1])for(let t=24;t<62;t+=5)for(let z=0;z<6;z++){
   if(rand()<(t-24)*.025)continue;
   const [x,y]=world(-136+t*dir,-13+5*z);
   diamond(x,y+1,5,3,'#a26c48');diamond(x,y,5,3,stone[int(2,4)]);
   rect(x-2,y-2,4,1,'#fff0b5');
  }
 }

 function bridge(){
  const oak='#8c4832', edge='#542e35', sun='#ffe093';
  function beam(a,b,v,h,color,r=2){
   const [x,y]=world(a,v),[u,w]=world(b,v);
   line(x,y-h,u,w-h,color,1,r);
  }
  function pillar(u,v,high){
   const [x,y]=world(u,v);
   rect(x-2,y-high,5,high+7,edge);rect(x-1,y-high,3,high+6,oak);
   rect(x-1,y-high,1,high+5,'#e68e41');
   rect(x-2,y-high+1,5,2,'#643b39');rect(x-2,y-high+1,2,1,'#edb15c');
   diamond(x,y-high,4,2,edge);diamond(x,y-high-1,4,2,sun);
   dot(x,y-high-1,'#a36438');
  }
  for(let v=-16;v<=16;v++)beam(-161,-111,v,-6,'#15475695',3);
  for(const v of [-15,15])for(let u=-160;u<=-112;u+=24){
   const [x,y]=world(u,v);
   rect(x-3,y,7,9,edge);rect(x-2,y,4,8,'#b36333');rect(x-2,y,2,9,'#dc8437');
   rect(x-5,y+10,11,1,'#b6ffdd');rect(x-2,y+11,12,1,'#7ceccf');
  }
  for(let v=-17;v<=17;v++)beam(-163,-109,v,-1,edge,3);
  beam(-163,-109,17,-2,oak);
  beam(-162,-110,16,0,'#efae5c');
  for(let u=-162;u<=-110;u++){
   const m=(u+162)%4;
   const col=[edge,sun,'#de8b43','#c47039'][m];
   for(let v=-16;v<=16;v++){
    const x=u-v,y=F((u+v)/2);
    rect(x,y,2,1,m===2&&rand()<.22?'#f4a954':col);
    if(m===3&&(v===-12||v===12))dot(x,y,edge);
   }
  }
  for(let i=0;i<3;i++){
   const [x,y]=world(-109+i*2,-16);
   line(x,y,x-32,y+16,edge,1,2);
   line(x,y-1,x-32,y+15,i===0?'#ffcc74':'#d88d47');
  }
  for(const v of [-16,16]){
   beam(-162,-110,v,2,edge,3);beam(-162,-110,v,2,'#f2a84d',1);
   beam(-160,-112,v,6,edge,3);beam(-160,-112,v,6,oak,2);
   beam(-160,-112,v,7,sun,1);
   for(let u=-160;u<=-112;u+=12)pillar(u,v,u%24===-16?10:8);
  }
 }

 // 北の森に混じる露岩。柱の左の面に日を当て、段差には苔と草を生やす。
 function slope(x,y,w,h){
  const slate=['#494656','#665c5f','#8b7870','#ae9681','#d2b183','#e9cd92'];
  oval(x+4,y+2,w+9,21,'#24483877');
  for(let i=-w;i<=w;i++){
   const l=Math.sqrt(1-(i/w)**2),f=sin(i*.097)+cos(i*.24)+sin(i*.6)*.45;
   const cap=R(l*12+sin(i*.08)*3+sin(i*.5)+rand()*2);
   const floor=y+cap,top=floor-R((.52+.48*l)*h+sin(i*.12)*3+cos(i*.3)*1.7+int(-1,1));
   const k=max(0,min(4,R(1.9+f*.8-i/w*1.6)));
   rect(x+i,top,1,floor-top,slate[k]);
   rect(x+i,top,1,min(11,floor-top),slate[k+1]);
   rect(x+i,top-2,1,int(3,8),'#456d44');
   rect(x+i,top-2*cap,1,2*cap+2,'#7fb843');
   rect(x+i,top-2,1,int(1,4),'#c4df57');
   if(rand()<.26)rect(x+i,top+int(5,14),1,int(1,5),slate[k+1]);
  }
  for(let i=0;i<w/6;i++){
   const a=x+int(-w+4,w-4);
   if(i%3)Meadow.leaves(a,y+int(6,12),int(4,9),Meadow.greens[i%2]);
   else Meadow.rock(a,y+int(6,13),.82);
  }
  for(let i=0;i<w/16;i++){
   const a=x+int(-w+10,w-10);
   Meadow.pine(a,y-h+int(0,4),.6+rand()*.42);
  }
 }

 // 盤外の森では背の違う樹形を組み合わせ、街道、川筋、海岸を空ける。
 function wilds(g){
  const pines=[],hardwoods=[],brush=[];
  for(let i=0;i<28;i++){
   pines.push(sheet(72,84,36,78,()=>Meadow.pine(0,0,.76+rand()*.72)));
   hardwoods.push(sheet(72,84,36,78,()=>Meadow.tree(0,0,.75+rand()*.51,[1,1,0,1,0,1,1,0,2][i%9])));
   brush.push(sheet(58,48,29,39,()=>{
    if(i%4===0)Meadow.rock(0,0,.55+rand()*.75);
    else{
     Meadow.leaves(0,-4,int(5,12),Meadow.greens[i%2]);
     if(i%3===0)Meadow.flowers(6,1,5,Meadow.petal[int(0,3)]);
    }
   }));
  }
  const rocks=[];
  for(const [i,j,w,h] of [[3,-6,91,37],[24,-5,67,38],[36,-7,102,34],[-6,12,82,37],[56,10,82,32],[56,31,66,28]]){
   const [x,y]=position(i,j);
   rocks.push([x,y,null,w,h]);
  }
  const woods=rocks.slice();
  for(let y=-Y;y<Y+64;y+=9)for(let x=-X;x<X+14;x+=15){
   const a=x+int(-7,7),b=y+int(-4,4),u=b+a*.5,v=b-a*.5;
   const i=u/16+23.5,j=v/16+23.5;
   if(i>=-.5&&i<47.5&&j>=-.5&&j<47.5)continue;
   const d=abs(v-bend(u));
   if(d<23||type(R(i),R(j))!=='land')continue;
   const r=min(abs(i-bank(R(j))-1)*16-20,(shore(R(i))-j)*16-15,d-16);
   if(r<6)continue;
   const outside=max(-u-384,u-384,-v-384,v-384);
   const density=.48+.26*sin(a*.013+b*.005)+.18*cos(b*.037-a*.016)+.18*sin(b*.046)+.12*cos(a*.08);
   const clearing=rocks.some(([cx,cy,,w])=>abs(cx-a)<w*.88&&cy<=b&&b<cy+47);
   if(outside<18||r<21||d<40||u>384&&u<452||clearing){
    if(rand()<.28)woods.push([a,b,brush,29,39]);
   }else if(rand()<density){
    const pool=rand()<.68+.31*sin(a*.026)?pines:hardwoods;
    woods.push([a,b,pool,36,78]);
   }else if(rand()<.16)woods.push([a,b,brush,29,39]);
  }
  for(const [x,y,pool,a] of woods){
   if(!pool)continue;
   if(a===36){
    oval(x+2,y-8,24,12,'#18554155');oval(x+5,y-4,17,6,'#154b40a0');
   }else oval(x+3,y,9,3,'#17574165');
  }
  woods.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,pool,a,b] of woods){
   if(pool)g.drawImage(pool[int(0,pool.length-1)],x-a,y-b);
   else slope(x,y,a,b);
  }
  // 北の林の奥に霞を置く。
  rect(-X,-Y,W,Y-360,grad(-Y,Y-360,'#5294bebe','#5196b35a','#50b6ca00'));
  // 街道の東西両端に進路を示す矢羽と、苔むした道標。
  for(const side of [-1,1]){
   const [x,y]=world(406*side,-23+bend(406*side));
   oval(x+3,y,11,4,'#12443c52');
   rect(x-2,y-24,5,26,'#5f3937');rect(x-1,y-24,3,25,'#ad5a35');rect(x-1,y-24,1,25,'#e08c47');
   diamond(x,y-24,3,2,'#ffd277');
   for(const s of [-1,1]){
    const v=y-15-s*4;
    for(let n=-8;n<12;n++){
     const h=min(3,12-n);
     rect(x+n*s,v-h,1,2*h+1,'#5c3630');
     rect(x+n*s,v-h+1,1,2*h-1,s===1?'#dd8e3e':'#bd6534');
     dot(x+n*s,v-h+1,'#ffe09b');
    }
    for(let n=-5;n<=6;n+=3)rect(x+n,v,2,1,'#763936');
    dot(x+8*s,v,'#fff3c3');
   }
   Meadow.flowers(x+3,y+2,6,Meadow.petal[1]);
   Meadow.rock(x-6,y+3,.68);
  }
 }
 function init(){
  if(field)return;
  set(6681);
  field=sheet(W,H,X,Y,g=>{
   landscape(g);
   road();
   bridge();
   wilds(g);
  });
 }
 function draw(g,cam,t){
  use(g);
  const l=F(cam.x-cam.w/2)-1,r=l+cam.w+3,top=F(cam.y-cam.h/2)-1,bot=top+cam.h+3;
  g.drawImage(field,-X,-Y);
  for(const [x,y,p,k] of glints){
   if(x<l-9||x>r+9||y<top-5||y>bot+5)continue;
   const h=sin(t*2.6+p);
   if(h<.35)continue;
   const a=x+(k===1?-sin(t*1.36+p)*2:sin(t*1.03+p)*3);
   rect(a-2,y,1+h*4,1,h>.91?'#fffee5':'#b6fbeb');
   if(h>.97&&p<2.8)star(a,y,h>.994?3:1,'#fffee8');
  }
  for(const [x,y,p] of motes){
   if(x<l-18||x>r+18||y<top||y>bot+20)continue;
   const a=x+11*cos(t*.49+p),b=y-8+5*sin(t*1.23+p),d=1+sin(t*14+p);
   rect(a-d,b-1,d,1,'#fffee1');rect(a+1,b-1,d,1,'#ffffcf');dot(a,b,'#e3ad42');
  }
 }
 return {type,init,draw};
})();
