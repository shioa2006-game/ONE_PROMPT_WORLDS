/* 地面。二段構えで描く。
   1. 起動時に一度だけ、世界座標（1マス=16）の上に「素の地形」の色番号を焼く。向きには依存しない。
      草の濃淡も川の深みもこの一枚に固定されるので、回しても同じ場所に同じ模様が見える。
   2. 画面に入った 256×256 の区画だけを、いまの向きで組み立てる。
      素の地形 → 岸や岸壁の立ち上がり → 舗装 → 草花 → 影 → 外の森 → 時間帯の色 の順。
   区画は向きごとに保管し、古いものから捨てる。 */
const Ground=(()=>{
 'use strict';
 const {floor:F,round:R,abs,min,max,sin,cos,sqrt,PI}=Math;
 const H=1152,SZ=H*2,CH=256;
 const P=s=>s.split(' ').map(c=>Kit.C('#'+c));
 const COLORS=[
  ...P('518f4e 63a54c 7db84a 8ec743 9dce47 a8d750 b4dc59 bfdf62 c8e768'),                               // 0 草
  ...P('b37849 c79255 dcaa65 edbe72 f8cf83 fadd9c ffe6ab'),                                             // 9 砂
  ...P('9a6d40 bc8047 d4954e e3a958 edb362 f7c575 f8d083 fbd98e ffe4a8'),                               // 16 土
  ...P('fffed9 adf8de 77eaca 46d7c0 2bc8bb 20adb8 169abb 208ec0 2584b3 2581ae 2678ae 226ea0'),          // 25 川
  ...P('fffed9 adf8de 77eaca 46d7c0 2bc8bb 20adb8 169abb 208ec0 2584b3 2581ae 2678ae 226ea0')];         // 37 海
 const GRASS=0,SAND=9,SOIL=16,RIVER=25,SEA=37;
 const cliff=P('508e43 bfdf40 e8ed6a 84633a b37d49 cf9150 f0b75d 714741 66463f 43485b');
 const C=Kit.C,mix=Kit.mix;
 const bend=u=>sin(max(0,abs(u)-560)*.012)*min(38,max(0,abs(u)-560)*.22);
 let tone,shoreDist,noise,decor=[],board=null,ready=false,pool=null;

 let seed=6681;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const int=(a,b)=>F(a+rand()*(b+1-a));
 const hash=(a,b)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0};

 // ---- 1. 素の地形
 function init(){
  if(ready)return;
  noise=new Int8Array(512*512);
  for(let y=0,k=0;y<512;y++)for(let x=0;x<512;x++,k++){
   const a=x*PI/256,b=y*PI/256,h=a+.06*sin(b*4)+.03*cos(a*7-b*6),v=b+.06*cos(a*5)+.045*sin(a*6+b*6);
   noise[k]=R(4*sin(h*5+v*4)+4*sin(h*3-v*5)+3*cos(h*11+v*13)+4*sin(h*2-v*3)+2*sin(h*23+v*17)+int(-2,2))
  }
  tone=new Uint8Array(SZ*SZ);shoreDist=new Uint8Array(SZ*SZ);
  const span=SZ/16+3,at=(i,j)=>(j+49)*span+i+49,cell=new Uint8Array(span*span);
  // マス番号 i の中心は U=(i−23.5)*16。窓は −1152〜1151 なので i は −48.5〜95.5。
  for(let j=-49;j<span-49;j++)for(let i=-49;i<span-49;i++){const t=Terrain.type(i,j);cell[at(i,j)]=t==='river'?1:t==='sea'?2:0}
  const water=new Uint8Array(SZ*SZ);
  for(let y=0,k=0;y<SZ;y++){
   const V=y-H,pv=(V+.5)/16+23.5,j=F(pv),fv=pv-j;
   for(let x=0;x<SZ;x++,k++){
    const n=noise[(y&511)<<9|x&511],pu=(x-H+.5)/16+23.5,i=F(pu),fu=pu-i;
    const a=cell[at(i,j)],b=cell[at(i+1,j)],c=cell[at(i,j+1)],d=cell[at(i+1,j+1)];
    let t=a;
    if(a!==b||a!==c||a!==d){
     // 四隅のマスを混ぜて、岸の角に丸みをつける。まっすぐな岸はマスの境目を通る。
     const w=(a?1-fu:0)*(1-fv)+(b?fu:0)*(1-fv)+(c?1-fu:0)*fv+(d?fu:0)*fv;
     t=w+n*.006>.5?(a===2||b===2||c===2||d===2?(cell[at(R(pu),R(pv))]||2):1):0
    }
    water[k]=t
   }
  }
  // 岸からの距離。水と陸の両側を一枚に入れる。
  const D=shoreDist;D.fill(255);
  for(let k=SZ+1;k<D.length-SZ-1;k++){const w=!!water[k];if(!!water[k-1]!==w||!!water[k-SZ]!==w||!!water[k+1]!==w||!!water[k+SZ]!==w)D[k]=0}
  for(let k=SZ+1;k<D.length-SZ;k++)if(D[k])D[k]=min(D[k],D[k-1]+2,D[k-SZ]+2,D[k-SZ-1]+3,D[k-SZ+1]+3,255);
  for(let k=D.length-SZ-2;k>SZ;k--)if(D[k])D[k]=min(D[k],D[k+1]+2,D[k+SZ]+2,D[k+SZ+1]+3,D[k+SZ-1]+3,255);
  const coast=new Float32Array(SZ);
  for(let x=0;x<SZ;x++){const p=(x-H+.5)/16+23.5,i=F(p),f=p-i;coast[x]=((Terrain.shore(i)*(1-f)+Terrain.shore(i+1)*f)-24)*16}
  for(let y=0,k=0;y<SZ;y++)for(let x=0;x<SZ;x++,k++){
   const U=x-H,V=y-H,n=noise[(y&511)<<9|x&511],r=noise[((y+190)&511)<<9|(x+277)&511],t=water[k],e=D[k]/2;
   if(t){
    const s=min(172,e*1.6),q=s+(n*.61+r*.25)*min(1,s*.05);
    tone[k]=(t===1?RIVER:SEA)+(q<2?0:q<5?1:q<9?2:q<14?3:q<20?4:q<30?5:q<40?6:q<55?7:q<78?8:q<113?9:q<144?10:11);
    continue
   }
   const d=abs(V-bend(U)+n*.13),road=d+n*.04+r*.08,beach=min(coast[x]-V,V>200?e*1.2+4:999);
   if(road<16.5){
    const rut=abs(d-8.5),l=5.32+n*.092+r*.08-(rut<1.35?1.65:rut<2.1?-.5:0)-max(0,road-12)*.54;
    tone[k]=SOIL+max(0,min(8,F(l+rand()*.77)))
   }else if(beach<20+n*.6+r*.2)tone[k]=SAND+max(1,min(6,F(4.6+n*.094+r*.095+rand()*.65)));
   else{
    const h=4.9+n*.154+r*.039-max(0,19-road)*.45-max(0,26-beach)*.14;
    tone[k]=max(0,min(8,F(h)))
   }
  }
  scatter();ready=true
 }
 // 草むら・花・小石・水面の光。世界座標に固定する。
 const BK=128,NB=SZ/BK;
 function scatter(){
  decor=Array.from({length:NB*NB},()=>[]);
  const add=(u,v,k,r)=>decor[F((v+H)/BK)*NB+F((u+H)/BK)].push(u,v,k,r);
  for(let s=0;s<60000;s++){
   const u=int(-H+8,H-9),v=int(-H+8,H-9),k=(v+H)*SZ+u+H,t=tone[k],e=shoreDist[k]/2,r=int(0,1<<20);
   if(t>=RIVER){if(e>5)add(u,v,t>=SEA?6:5,r);else if(t<SEA&&e>2.5&&s%5===0)add(u,v,7,r);continue}
   if(abs(v-bend(u))<16){if(s%3===0)add(u,v,3,r);continue}
   if(t>=SAND&&t<SOIL){add(u,v,4,r);continue}
   if(e<4&&e>1){add(u,v,2,r);continue}
   if(t<SAND)add(u,v,s%19===0?1:0,r)
  }
  // 街道の縁石と草
  for(let u=-H+10;u<H-10;u+=5)for(const d of [-1,1])if(rand()<.6)add(u,R(bend(u)+d*(15.5+rand()*2)),8,int(0,1<<20))
 }

 // ---- 向きごとの読み替え。view の画面座標 (A,B) → 世界 (U,V)
 const toU=(A,B,v)=>v===0?A:v===1?B:v===2?-A-1:-B-1;
 const toV=(A,B,v)=>v===0?B:v===1?-A-1:v===2?-B-1:A;
 function waterAt(x,y,v){
  const A=(2*y+x)>>1,B=(2*y-x)>>1,U=toU(A,B,v),V=toV(A,B,v);
  if(U<-H||V<-H||U>=H||V>=H)return 0;
  if(tone[(V+H)*SZ+U+H]<RIVER)return 0;
  return board.floorAt((U+384)>>4,(V+384)>>4)>=4?0:1
 }

 // ---- 舗装の柄
 const cob={j:C('#a88d74'),hi:C('#f6ead0'),c:P('dcc6a2 d1b996 e6d4b3 c8b094 dfcba9'),e:C('#8a7262'),k:C('#efe0c0'),g:C('#8fae55')};
 const bri={j:C('#a26f5c'),hi:C('#eebd98'),c:P('cf9272 c58668 d8a07e bb7c60 ca8d6d'),e:C('#7f5148'),k:C('#eccfa4'),g:C('#8fae55')};
 const dec={j:C('#7a4433'),hi:C('#f3b56e'),c:P('d18a4c c67d43 da9656 bd7540 d08a4e')};
 const qua={j:C('#9b9098'),hi:C('#f4ecdf'),c:P('cfc5bb c4b9b1 d9d0c4 bbb0ab d3c9be'),e:C('#6e6474'),k:C('#efe6d8')};
 const arc={j:C('#97888a'),hi:C('#efe3d2'),c:P('cbbcae bfb0a5 d6c8b8 b7a89f cdbfb1'),e:C('#6b5c66'),k:C('#e9dcc8'),g:C('#86a558')};
 function setts(p,U,V,row,len,du,dv,wide){
  const r=F((V+4800)/row),x=U+4800+(r&1)*(len>>1),c=F(x/len);
  const joint=(U+dv*0,(V+4800)%row===0||x%len===0&&!(wide&&hash(c,r)%5===0));
  if(joint)return hash(U,V)%29===0&&p.g?p.g:p.j;
  // 光の当たる側の隣が目地なら、縁を明るくする。
  const V2=V+dv,U2=U+du,r2=F((V2+4800)/row),x2=U2+4800+(r2&1)*(len>>1);
  if((V2+4800)%row===0||x2%len===0)return p.hi;
  return p.c[hash(c,r)%5]
 }
 // 桟橋や岸壁の下に見える縦の面の高さ
 const face=[0,0,0,0,9,11,8,9];

 // ---- 2. 区画の組み立て
 const buf=new Uint32Array(CH*CH),lum=new Float32Array(CH*CH),wetpx=new Uint8Array(CH*CH);
 const run=new Int16Array(CH),kind=new Uint8Array(CH),dark=new Uint8Array(CH),lim=new Uint8Array(CH);
 let X0,Y0;
 const pset=(x,y,c)=>{x-=X0;y-=Y0;if(x>=0&&y>=0&&x<CH&&y<CH)buf[y*CH+x]=c};
 const blend=(x,y,c,t)=>{x-=X0;y-=Y0;if(x>=0&&y>=0&&x<CH&&y<CH){const k=y*CH+x;buf[k]=mix(buf[k],c,t)}};
 const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)pset(x+i,y+j,c)};
 function oval(x,y,a,b,c,t){for(let j=-b;j<=b;j++){const w=F((a+.3)*sqrt(1-(j/(b+.3))**2));for(let i=-w;i<=w;i++)blend(x+i,y+j,c,t)}}

 function surface(v){
  const du=[-1,0,1,0][v],dv=[0,1,0,-1][v];          // 画面の左上（−A）へ1進む世界の向き
  run.fill(99);kind.fill(0);
  const I0=board.i0,J0=board.j0,N=board.size,floors=board.floor;
  for(let y=-14;y<CH;y++){
   const Y=Y0+y;
   for(let x=0;x<CH;x++){
    const X=X0+x,A=(2*Y+X)>>1,B=(2*Y-X)>>1,U=toU(A,B,v),V=toV(A,B,v);
    if(U<-H||V<-H||U>=H||V>=H){if(y>=0){buf[y*CH+x]=C('#7fb8a4');wetpx[y*CH+x]=0}run[x]=99;continue}
    const t=tone[(V+H)*SZ+U+H],i=(U+384)>>4,j=(V+384)>>4;
    const inside=i>=I0&&j>=J0&&i<I0+N&&j<J0+N;
    const f=inside?floors[(j+10)*64+i+8]:board.floorAt(i,j);
    const wet=t>=RIVER;
    if(wet&&f<4){
     const h=++run[x];
     if(h===1){
      // どの岸から落ちているか。真上の画素のマスとの位置関係で、日なたの面か陰の面かが決まる。
      const a=(2*(Y-1)+X)>>1,b=(2*(Y-1)-X)>>1,u=toU(a,b,v),w=toV(a,b,v),g=board.floorAt((u+384)>>4,(w+384)>>4);
      dark[x]=(A>>0)!==a&&((U+384)>>4!==(u+384)>>4)===((v&1)===0)?1:0;
      kind[x]=g>=4?g:t>=SEA?1:2;
      const n=noise[(V&511)<<9|U&511];
      lim[x]=g>=4?face[g]:t>=SEA?R(3+n*.08):R(4+n*.12)
     }
     if(y<0)continue;
     const q=y*CH+x;
     wetpx[q]=1;
     const L=lim[x],kd=kind[x],D=dark[x];
     if(h<=L&&h<90){
      if(kd===2)buf[q]=cliff[h===1?0:h===L?9:max(3,min(8,F(5.4+h/L*1.4+(hash(X>>1,h)%3-1)*.6+D)))];
      else if(kd===1)buf[q]=COLORS[SAND+(h===1?2:0)];
      else if(kd===5){
       const row=h>>2,g=(X+row*4+800)%9===0||h%4===0;
       buf[q]=h===1?(D?qua.c[3]:qua.k):h>=L-1?C(D?'#4a5a68':'#64767c'):g?C(D?'#5f566a':'#857a86'):D?C(['#968b97','#8b808e','#a197a0'][hash((X+row*4)>>3,row)%3]):C(['#c6bcb4','#b9aea9','#d2c8bd'][hash((X+row*4)>>3,row)%3])
      }else if(kd===7){
       // 石橋の側面。水ぎわは暗く抜いてアーチに見せる。
       const g=(X+(h>>2)*4+800)%8===0||h%4===0,hole=h>4&&abs((X+800)%32-16)<11-(8-h);
       buf[q]=hole?C('#28536b'):h===1?arc.k:g?C(D?'#5f5264':'#8a7d84'):C(D?'#94858c':'#c2b4a8')
      }else{
       const post=(X+800)%12<2;
       buf[q]=h===1?C(D?'#b8703c':'#f0ae62'):h<=3?C(D?'#7d4634':'#b06538'):h===4?C('#4f3034'):post?C(h%4===0?'#5b3432':'#8c5238'):C('#1c6f8c')
      }
      continue
     }
     // 岸の影と水ぎわの泡
     let s=t;
     if(h===L+1&&kd>=4)s=(t>=SEA?SEA:RIVER)+1;
     else if(h<=L+5&&kd>=4)s=min(t+3,(t>=SEA?SEA:RIVER)+9);
     buf[q]=COLORS[s];continue
    }
    run[x]=0;
    if(y<0)continue;
    const q=y*CH+x;wetpx[q]=0;
    if(!f){
     let c=COLORS[t];
     if(t<SAND){
      const e=shoreDist[(V+H)*SZ+U+H];
      if(e<2)c=cliff[0];else if(e<4)c=cliff[1+(noise[(V&511)<<9|U&511]>0?1:0)]
     }
     buf[q]=c;continue
    }
    // 舗装。縁は隣のマスを見て決める。
    const lu=(U+384)&15,lv=(V+384)&15;
    let e=99,along=0;
    if(lu<4||lu>11||lv<4||lv>11){
     const join=(a,b)=>{const g=board.floorAt(a,b);return f===4||f===5?g>=4||!board.waterAt(a,b)&&(f===4||g>0||true)&&g!==0:g>0||f===1&&board.road(a,b)};
     if(lu<4&&!join(i-1,j)&&lu<e){e=lu;along=V}
     if(lu>11&&!join(i+1,j)&&15-lu<e){e=15-lu;along=V}
     if(lv<4&&!join(i,j-1)&&lv<e){e=lv;along=U}
     if(lv>11&&!join(i,j+1)&&15-lv<e){e=15-lv;along=U}
    }
    if(f===1){
     const n=noise[(V&511)<<9|U&511],r=noise[((V+190)&511)<<9|(U+277)&511];
     if(e+n*.16+r*.1<1.6){buf[q]=COLORS[max(0,min(8,t<SAND?t-1:3))];continue}
     buf[q]=COLORS[SOIL+max(0,min(8,F(5+n*.12+r*.1-(e<3?1.4:0)+(hash(U,V)%3-1)*.5)))];continue
    }
    if(f===4||f===6){
     // 板。進む向きに直交して敷く。
     const s=f===4?V:U,l=f===4?U:V,p=F((s+4800)/4),m=(s+4800)%4,end=(l+4800+hash(p,1)%24)%24===0;
     let c=m===0||end&&f===4?dec.j:m===1?dec.hi:dec.c[hash(p,3)%5];
     if(m>1&&hash(U,V)%19===0)c=dec.c[(hash(p,3)+1)%5];
     if(m===2&&(lu===2||lu===13)&&f===4)c=dec.j;
     if(e<1)c=C('#5a3236');else if(e<2)c=C('#f0b266');
     buf[q]=c;continue
    }
    const p=f===2?cob:f===3?bri:f===5?qua:arc;
    if(e<3&&f!==1){
     buf[q]=e===0?p.e:(along+4800)%7===0?p.j:e===1?p.k:p.c[2];continue
    }
    if(f===3){
     // 広場の敷石には、二マスごとに明るい帯を通す。
     const bu=(U+384)&31,bv=(V+384)&31;
     if(bu<2||bv<2){buf[q]=bu===1&&bv>1||bv===1&&bu>1?C('#d3b78f'):(bu<2?V:U)%5===0?C('#c9a983'):C('#ecd6af');continue}
    }
    buf[q]=f===5?setts(p,U,V,8,16,du,dv,true):f===3?setts(p,U,V,4,8,du,dv,false):setts(p,U,V,6,8,du,dv,true)
   }
  }
 }

 const tuft=P('73b240 d5ef72 92cd3c 428443 74b237 d9e560 4f9649'),petals=P('fffce6 ffd74e fc986a fffbd8 ffc6b9');
 function dress(v,glints){
  // 区画に重なる世界の範囲だけを調べる。
  const cs=[[X0-12,Y0-12],[X0+CH+12,Y0-12],[X0-12,Y0+CH+12],[X0+CH+12,Y0+CH+12]].map(([x,y])=>[toU(y+x/2,y-x/2,v),toV(y+x/2,y-x/2,v)]);
  const b=n=>max(0,min(NB-1,F((n+H)/BK)));
  const u0=b(min(...cs.map(e=>e[0]))),u1=b(max(...cs.map(e=>e[0]))),v0=b(min(...cs.map(e=>e[1]))),v1=b(max(...cs.map(e=>e[1])));
  for(let bv=v0;bv<=v1;bv++)for(let bu=u0;bu<=u1;bu++){
   const list=decor[bv*NB+bu];
   for(let n=0;n<list.length;n+=4){
    const U=list[n],V=list[n+1],k=list[n+2],r=list[n+3];
    const A=v===0?U:v===1?-V-1:v===2?-U-1:V,B=v===0?V:v===1?U:v===2?-V-1:-U-1;
    const x=A-B,y=(A+B)>>1;
    if(x<X0-12||y<Y0-12||x>X0+CH+12||y>Y0+CH+12)continue;
    const i=(U+384)>>4,j=(V+384)>>4,f=board.floorAt(i,j);
    if(k>=5&&k<=7){
     if(f>=4||board.inside(i,j)&&board.at[(j+10)*64+i+8])continue;
     const q=(y-Y0)*CH+x-X0,vis=x>=X0&&y>=Y0&&x<X0+CH&&y<Y0+CH;
     if(vis&&!wetpx[q])continue;
     if(k===7){
      if(r%2){oval(x+1,y+1,5,1,C('#117f95'),.5);oval(x,y,3,1,C('#484754'),1);oval(x-1,y-1,2,1,C('#958970'),1);rect(x-2,y-2,3,1,C('#e3d7a0'))}
      else for(let d=-2;d<=2;d++){const h=3+(r>>(d+3))%5;for(let e=0;e<h;e++)pset(x+R(d*.5+d*.5*e/h),y-e,C(d<0?'#86b335':'#37854d'));rect(x+d,y-h,1,2,C(d%2?'#bbdd42':'#e5ef62'))}
      continue
     }
     const w=1+r%8;for(let e=0;e<w;e++)blend(x+e,y,r%3?C('#93f5ec'):C('#11719a'),.36);
     if(r%6===0)for(let e=0;e<4;e++)blend(x+2+e,y-1,C('#d7ffec'),.45);
     if(vis&&(r%4===0||k===5&&r%2))glints.push(x,y,r%628/100,k===5?1:2);
     continue
    }
    if(f||board.inside(i,j)&&board.at[(j+10)*64+i+8]&&k!==0)continue;
    if(k===0){
     const c=tuft[r%3?0:1];rect(x,y,1+r%4,1,c);
     if(r%4===0){pset(x+1,y-1,c);pset(x+3,y-2,c);pset(x-1,y,tuft[2])}
    }else if(k===1){
     const c=petals[r%5];
     for(let e=0;e<4;e++){const a=x+(r>>e*3)%13-6,d=y+(r>>e*2)%7-3;rect(a,d,1,2,tuft[6]);rect(a-1,d-1,2,2,c);pset(a,d-2,C('#fffad2'))}
    }else if(k===2){
     const h=2+r%5;for(let e=0;e<h;e++){pset(x-(e>h/2?1:0),y-e,tuft[3]);if(e<h-1)pset(x+1+(e>h/2?1:0),y-e,tuft[4])}pset(x-1,y-3,tuft[5])
    }else if(k===3){
     if(r%4)rect(x,y,1+r%4,1,C(r%2?'#d89a51':'#ffe099'));
     else{rect(x-2,y+1,5,1,C('#a66b3a'));rect(x-2,y-1,4,2,C(['#d6a361','#f6cb89','#efd18f'][r%3]));rect(x-1,y-1,2,1,C('#ffe9b0'))}
    }else if(k===4){
     rect(x,y,1+r%4,1,C(r%2?'#ebb96d':'#fff1be'));if(r%18===0){rect(x-1,y,3,2,C('#c77853'));rect(x-1,y-1,2,2,C('#fff6d4'))}
    }else if(k===8){
     if(r%3){rect(x-3,y,7,2,C('#9c6e3b'));rect(x-3,y-1,6,2,C('#d8af78'));rect(x-2,y-1,4,1,C('#ffe3a3'))}
     if(r%5<2){for(let e=0;e<4;e++){pset(x-(e>>1),y-e,C('#79993b'));pset(x+(e>>2),y-e-1,C('#88b538'))}pset(x+1,y-4,C('#e3f270'))}
    }
   }
  }
 }

 // ---- 影。光は画面の左上にあるので、影は画面の右下向きの面（+A）へ伸びる。
 const shade={morning:[.62,.30,'#2c4a6a'],noon:[.34,.34,'#1d4a55'],dusk:[.7,.34,'#57305e'],night:[.22,.34,'#0c1438']};
 function shadows(v,time){
  const [len,alpha,hex]=shade[time],c=C(hex),lit=board.shades?.(v)||[];
  const done=new Uint8Array(CH*CH);
  for(const o of lit){
   if(o.round){
    // 木や小物は楕円。
    const X=o.x+R(o.r*.35),Y=o.y;
    if(X+o.r<X0||X-o.r>X0+CH||Y+o.r<Y0||Y-o.r>Y0+CH)continue;
    const b=max(1,R(o.r*.45));
    for(let j=-b;j<=b;j++){const w=F((o.r+.3)*sqrt(1-(j/(b+.3))**2)),y=Y+j-Y0;if(y<0||y>=CH)continue;
     for(let i=-w;i<=w;i++){const x=X+i-X0;if(x<0||x>=CH)continue;const k=y*CH+x;if(!done[k]){done[k]=1;buf[k]=mix(buf[k],c,alpha)}}}
    continue
   }
   const L=min(58,o.h*len),{a0,a1,b0,b1}=o;
   const lx=a0-b1-2,rx=a1+L-b0+L*.35+2,ty=(a0+b0-L*.35)/2-2,by=(a1+L+b1)/2+2;
   if(rx<X0||lx>X0+CH||by<Y0||ty>Y0+CH)continue;
   for(let y=max(0,F(ty-Y0));y<min(CH,by-Y0);y++)for(let x=max(0,F(lx-X0));x<min(CH,rx-X0);x++){
    const X=X0+x,Y=Y0+y,A=Y+X/2+.5,B=Y-X/2+.5;
    const lo=max(0,A-a1,(b0-B)/.35),hi=min(L,A-a0,(b1-B)/.35);
    if(lo>hi)continue;
    const k=y*CH+x;if(done[k])continue;done[k]=1;buf[k]=mix(buf[k],c,alpha)
   }
  }
 }

 // ---- 地図の外の森。手前の縁の木だけは人や家より後に描くので、別に返す。
 // 描いた直後に画素を読み取る台紙。GPU に置くと、読み戻すたびに GPU の仕事がすべて終わるまで待たされるので、読み取り向きの Canvas に描く。
 function sheet(w,h,x,y,paint){
  const c=Ink.canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.translate(x,y);
  Ink.sheet(1,1,0,0,()=>{Ink.use(g);paint(g)});return c
 }
 let wilds=null,sorted=[],fronts=[];
 function forest(){
  if(!pool){
   const pic=paint=>{const g=sheet(72,92,36,84,paint),d=g.raw=new Uint32Array(g.getContext('2d').getImageData(0,0,72,92).data.buffer);return {img:g,px:d}};
   Ink.set(4711);pool={pine:[],leaf:[],brush:[]};
   for(let i=0;i<20;i++){
    pool.pine.push(pic(()=>Meadow.pine(0,0,.76+Ink.rand()*.72)));
    pool.leaf.push(pic(()=>Meadow.tree(0,0,.75+Ink.rand()*.5,[1,1,0,1,0,1,1,0,2][i%9])));
    pool.brush.push(pic(()=>{
     if(i%4===0)Meadow.rock(0,0,.55+Ink.rand()*.75);
     else{Meadow.leaves(0,-4,Ink.int(5,12),Meadow.greens[i%2]);if(i%3===0)Meadow.flowers(6,1,5,Meadow.petal[Ink.int(0,3)])}
    }))
   }
  }
  seed=board.size*77+5;wilds=[];
  for(let v=-H+20;v<H-10;v+=13)for(let u=-H+20;u<H-10;u+=13){
   const a=u+int(-6,6),b=v+int(-6,6),i=(a+384)/16,j=(b+384)/16;
   if(i>=board.i0-.4&&i<board.i1+.4&&j>=board.j0-.4&&j<board.j1+.4)continue;
   const d=abs(b-bend(a)),k=(b+H)*SZ+a+H;
   if(d<24||tone[k]>=SAND)continue;
   const e=shoreDist[k]/2;if(e<8)continue;
   const den=.5+.24*sin(a*.013+b*.009)+.2*cos(b*.027-a*.016)+.12*cos(a*.05+b*.03);
   const near=e<16||d<40||b>(Terrain.shore(F(i))-27)*16;
   const p=rand();
   if(near){if(p<.3)wilds.push({u:a,v:b,p:pool.brush[int(0,19)]})}
   else if(p<den)wilds.push({u:a,v:b,p:(rand()<.62+.3*sin(a*.02+b*.01)?pool.pine:pool.leaf)[int(0,19)],tree:true});
   else if(p<den+.12)wilds.push({u:a,v:b,p:pool.brush[int(0,19)]})
  }
  sorted=[];fronts=[]
 }
 function woods(v){
  if(sorted[v])return;
  const e=16*board.size/2,cu=(board.i0+board.size/2-24)*16,cv=(board.j0+board.size/2-24)*16;
  const [ca,cb]=View.spin(cu,cv,v),all=[],near=[];
  for(const w of wilds){
   const [A,B]=View.spin(w.u,w.v,v),r={x:R(A-B),y:R((A+B)/2),p:w.p,tree:w.tree};
   const sa=A-ca-e,sb=B-cb-e;                     // 手前の縁からのはみ出し
   if((sa>0&&sa<86&&sb<86||sb>0&&sb<86&&sa<86)&&w.tree)near.push(r);else all.push(r)
  }
  const by=(a,b)=>a.y-b.y;sorted[v]=all.sort(by);fronts[v]=near.sort(by)
 }
 function grove(v){
  const L=sorted[v];let lo=0,hi=L.length;
  while(lo<hi){const m=lo+hi>>1;if(L[m].y<Y0-10)lo=m+1;else hi=m}
  const near=[];
  for(let n=lo;n<L.length&&L[n].y<Y0+CH+86;n++){const w=L[n];if(w.x>X0-38&&w.x<X0+CH+38)near.push(w)}
  for(const w of near)if(w.tree)oval(w.x+4,w.y-3,19,8,C('#174f48'),.42);else oval(w.x+3,w.y,8,3,C('#174f48'),.36);
  for(const w of near){
   const px=w.p.px;
   for(let y=max(0,Y0-w.y+84);y<92&&w.y-84+y<Y0+CH;y++)for(let x=max(0,X0-w.x+36);x<72&&w.x-36+x<X0+CH;x++){
    const c=px[y*72+x];if(c>>>24>127)buf[(w.y-84+y-Y0)*CH+w.x-36+x-X0]=(c|0xff000000)>>>0
   }
  }
 }
 // 地図の外は遠ざかるほど霞ませる。
 function haze(v){
  const e=8*board.size,cu=(board.i0+board.size/2-24)*16,cv=(board.j0+board.size/2-24)*16,[ca,cb]=View.spin(cu,cv,v),c=C('#a9d8cf');
  const far=(x,y)=>max(abs(y+x/2-ca),abs(y-x/2-cb))-e;
  if(max(far(X0,Y0),far(X0+CH,Y0),far(X0,Y0+CH),far(X0+CH,Y0+CH))<110)return;
  for(let y=0,k=0;y<CH;y++)for(let x=0;x<CH;x++,k++){
   const d=far(X0+x,Y0+y)-110;if(d<=0)continue;
   const s=min(9,F(d/38+((x+y&1)?.5:0)));if(s>0)buf[k]=mix(buf[k],c,s*.062);
   // 世界の端は、霞の色へ完全に溶かす。
   const q=max(abs(Y0+y+(X0+x)/2),abs(Y0+y-(X0+x)/2))-930;if(q>0)buf[k]=q>=200?c:mix(buf[k],c,F(q/20+((x+y&1)?.5:0))/10.5)
  }
 }

 // ---- 時間帯の色。夜は灯りの明るさを四段に分け、市松でつなぐ。
 const NIGHT=C('#16204f'),WARM=C('#ffab52');
 function grade(c,time,level){
  if(c>>>24===254)return (c|0xff000000)>>>0;
  if(time==='noon')return c;
  if(time==='morning')return mix(c,0xffc8ecff,.13);
  if(time==='dusk')return mix(mix(c,C('#ff7a30'),.2),C('#5a2a62'),.1);
  c=mix(c,NIGHT,[.62,.47,.31,.17][level]);
  return level?mix(c,WARM,[0,.09,.17,.24][level]):c
 }
 // ドット絵は色数が少ないので、変換結果を小さな表に覚えて使い回す。
 const toners={};
 function toner(time,level){
  return toners[time+level]??=(()=>{const K=new Uint32Array(8192),V=new Uint32Array(8192);return c=>{const h=Math.imul(c,0x9e3779b1)>>>19;if(K[h]===c)return V[h];K[h]=c;return V[h]=grade(c,time,level)}})()
 }
 function light(v,time){
  if(time!=='night'){if(time!=='noon'){const f=toner(time,0);for(let k=0;k<buf.length;k++)buf[k]=f(buf[k])}return}
  lum.fill(0);
  for(const l of board.lamps?.(v)||[]){
   const r=l.r,b=r/2;
   if(l.x+r<X0||l.x-r>X0+CH||l.y+b<Y0||l.y-b>Y0+CH)continue;
   for(let y=max(0,F(l.y-b)-Y0);y<min(CH,l.y+b-Y0+1);y++)for(let x=max(0,F(l.x-r)-X0);x<min(CH,l.x+r-X0+1);x++){
    const d=((X0+x-l.x)/r)**2+((Y0+y-l.y)/b)**2;
    if(d<1)lum[y*CH+x]+=(1-sqrt(d))*l.p
   }
  }
  const [f0,f1,f2,f3]=[0,1,2,3].map(n=>toner('night',n));
  for(let y=0,k=0;y<CH;y++)for(let x=0;x<CH;x++,k++){
   const n=lum[k]*4.2+((x+y&1)?.28:0);
   buf[k]=n<.75?f0(buf[k]):n<1.55?f1(buf[k]):n<2.6?f2(buf[k]):f3(buf[k])
  }
 }

 // ---- 区画の保管
 const store=new Map();let limit=280,clock=0;
 const stats={baked:0,ms:0,last:0};
 // ahead は、次の時間帯の絵を別の一枚に焼いておくとき。空の色が変わった瞬間に、差し替えるだけで済む。
 function bake(v,cx,cy,time,ahead){
  const t0=performance.now(),key=v+':'+cx+':'+cy;
  let c=store.get(key);
  if(!c){
   if(store.size>=limit){let old=null;for(const [k,e] of store)if(!old||e.used<old[1].used)old=[k,e];c=old[1];store.delete(old[0]);if(c.next)c.next.time=''}
   else c={img:Ink.canvas(CH,CH)};
   store.set(key,c)
  }
  X0=cx*CH;Y0=cy*CH;woods(v);
  const glints=[];
  surface(v);dress(v,glints);shadows(v,time);grove(v);haze(v);light(v,time);
  if(ahead){
   const n=c.next??={img:Ink.canvas(CH,CH)};n.g??=n.img.getContext('2d',{willReadFrequently:false});
   n.g.putImageData(new ImageData(new Uint8ClampedArray(buf.buffer),CH,CH),0,0);n.time=time
  }else{
   c.g??=c.img.getContext('2d',{willReadFrequently:false});
   c.g.putImageData(new ImageData(new Uint8ClampedArray(buf.buffer),CH,CH),0,0);
   Object.assign(c,{v,cx,cy,time,stale:false,glints,used:clock})
  }
  const ms=performance.now()-t0;stats.baked++;stats.ms+=ms;stats.last=ms;
  return c
 }
 const span=cam=>[F((cam.x-cam.w/2-1)/CH),F((cam.x+cam.w/2+1)/CH),F((cam.y-cam.h/2-1)/CH),F((cam.y+cam.h/2+1)/CH)];
 // 足りない区画はその場で焼く。古くなっただけの区画は、時間の余裕を見て中央から順に焼き直す。
 // 戻り値は、まだ焼き直していない区画の数。0 なら、この一枚で地面は描き終わっている。
 function draw(g,cam,v,time,budget=9){
  clock++;
  const [l,r,t,b]=span(cam),t0=performance.now(),late=[];
  for(let cy=t;cy<=b;cy++)for(let cx=l;cx<=r;cx++){
   let c=store.get(v+':'+cx+':'+cy);
   if(!c)c=bake(v,cx,cy,time);
   else if(c.time!==time&&swap(c,time)){c.used=clock;continue}
   else if(c.stale||c.time!==time)late.push(c);
   c.used=clock
  }
  late.sort((p,q)=>Math.hypot(p.cx*CH+128-cam.x,p.cy*CH+128-cam.y)-Math.hypot(q.cx*CH+128-cam.x,q.cy*CH+128-cam.y));
  let left=late.length;
  for(const c of late){if(performance.now()-t0>budget&&late.length>24)break;bake(v,c.cx,c.cy,time);left--}
  for(let cy=t;cy<=b;cy++)for(let cx=l;cx<=r;cx++)g.drawImage(store.get(v+':'+cx+':'+cy).img,cx*CH,cy*CH);
  return left
 }
 // 先に焼いた一枚と入れ替える。古い一枚は、次の用意に使い回す。
 function swap(c,time){
  const n=c.next;if(!n||n.time!==time||c.stale)return false;
  [c.img,n.img]=[n.img,c.img];[c.g,n.g]=[n.g,c.g];c.time=time;n.time='';return true
 }
 // 次の時間帯の絵を、いま見えている区画から用意する。用意が済んでいれば true。
 function ahead(cam,v,time,budget,made){
  const [l,r,t,b]=span(cam),t0=performance.now();
  for(let cy=t;cy<=b;cy++)for(let cx=l;cx<=r;cx++){
   const c=store.get(v+':'+cx+':'+cy);if(!c||c.stale||c.next?.time===time)continue;
   made.push(bake(v,cx,cy,time,true).next.img);if(performance.now()-t0>budget)return false
  }
  return true
 }
 // 手が空いたときに、ほかの向きの同じ場所を先に焼いておく。回した瞬間の引っかかりを消す。
 function prepare(cams,time,budget=6){
  const t0=performance.now();
  for(const [v,cam] of cams){
   const [l,r,t,b]=span(cam);
   if((r-l+1)*(b-t+1)*4>limit)return true;
   for(let cy=t;cy<=b;cy++)for(let cx=l;cx<=r;cx++){
    const c=store.get(v+':'+cx+':'+cy);
    if(c&&!c.stale&&(c.time===time||swap(c,time)))continue;
    bake(v,cx,cy,time);
    if(performance.now()-t0>budget)return false
   }
  }
  return true
 }
 function shine(g,cam,v,t,time){
  const [l,r,q,b]=span(cam),big=cam.w>1100;
  const hi=time==='night'?'#cfe6ff':time==='dusk'?'#fff0c0':'#fffee5',lo=time==='night'?'#7fa8e0':time==='dusk'?'#ffd9a0':'#b6fbeb';
  for(let cy=q;cy<=b;cy++)for(let cx=l;cx<=r;cx++){
   const c=store.get(v+':'+cx+':'+cy);if(!c)continue;
   const L=c.glints;
   for(let n=0;n<L.length;n+=big?8:4){
    const h=sin(t*2.6+L[n+2]);if(h<(time==='night'?.6:.35))continue;
    const a=L[n]+(L[n+3]===1?-sin(t*1.36+L[n+2])*2:sin(t*1.03+L[n+2])*3);
    g.fillStyle=h>.91?hi:lo;g.fillRect(R(a-2),L[n+1],R(1+h*4),1);
    if(h>.985&&L[n+2]<2.8){g.fillRect(R(a)-2,L[n+1],5,1);g.fillRect(R(a),L[n+1]-2,1,5)}
   }
  }
 }
 // 変わった範囲（マス）に触れる区画だけを古い印にする。
 function dirty(area,reach=120){
  for(const [k,c] of store){
   const p=View.project(area.i+(area.w-1)/2,area.j+(area.h-1)/2,c.v),e=8*(area.w+area.h)+reach;
   if(p.x+e>c.cx*CH&&p.x-e<c.cx*CH+CH&&p.y+e>c.cy*CH&&p.y-e<c.cy*CH+CH){c.stale=true;if(c.next)c.next.time=''}
  }
 }
 function use(b){init();board=b;store.clear();forest()}
 function flush(){for(const c of store.values()){c.stale=true;if(c.next)c.next.time=''}}
 return {sheet,init,use,draw,prepare,ahead,shine,dirty,flush,waterAt,toner,front(v){woods(v);return fronts[v]},stats,
  get chunks(){return store.size},get bytes(){let n=0;for(const c of store.values())if(c.next)n++;return (store.size+n)*CH*CH*4+tone.length*2},get limit(){return limit},set limit(n){limit=n},
  clear(){store.clear()}}
})();
