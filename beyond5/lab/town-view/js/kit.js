/* 建築部品とドット絵の焼き出し。
   建物は「敷地中心を原点にした立体の部品表」として一度だけ書く。
   向き q（0〜3）を渡すと、見えている面だけを Z バッファに原寸で打ち、輪郭と陰影をつけて一枚の絵にする。

   座標：u は画面右下、v は画面左下、z は上。1マス = 16。
     画面 x = u − v　　画面 y = (u + v) / 2 − z
   面の番号 d：0 = +u、1 = +v、2 = −u、3 = −v（画面上では時計回り）。
   面に沿う t は「外から見て左から右」。面 0 は −v、1 は u、2 は v、3 は −u。
   光は画面の左上に固定。左手前の面が明るく、右手前の面が陰になる。 */
const Kit=(()=>{
 'use strict';
 const {floor:F,round:R,ceil:CE,abs,min,max,sqrt,sin,cos,PI}=Math;
 const W=420,H=440,OX=210,OY=300;
 const col=new Uint32Array(W*H),dep=new Float32Array(W*H);
 let q=0,lit=false,cut=0,seed=1,x0,x1,y0,y1,marks,low=false;

 // 色は ABGR の整数。不透明度 254 は「自ら光る点」の印で、夜の色変換から外す。
 const memo=new Map();
 const C=s=>{
  let n=memo.get(s);
  if(n===undefined){n=(0xff000000|parseInt(s.slice(5,7)+s.slice(3,5)+s.slice(1,3),16))>>>0;memo.set(s,n)}
  return n
 };
 const glow=s=>(C(s)&0xffffff|0xfe000000)>>>0;
 const P=(...a)=>a.map(C);
 const mix=(a,b,t)=>{
  const f=s=>F(((a>>>s)&255)+(((b>>>s)&255)-((a>>>s)&255))*t+.5);
  return (f(0)|f(8)<<8|f(16)<<16|0xff000000)>>>0
 };
 const hash=(a,b=0,c=0)=>{
  let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul((c|0)+seed,1274126177);
  h=Math.imul(h^h>>>13,1103515245);return (h^h>>>16)>>>0
 };
 const chance=(p,a,b=0,c=0)=>hash(a,b,c)%1000<p*1000;

 // ---- 色
 const ink=C('#422b3c'),slate=C('#5a475f'),gray=C('#91798a'),stone=C('#c5b5b0'),white=C('#fff8e3');
 const wood=C('#743c32'),oak=C('#b86b3d'),pine=C('#e29a52'),sand=C('#ffe5a9'),ivory=C('#fff4cf');
 const gold=C('#ffce50'),brass=C('#e59534'),light=C('#fff8af'),bark=C('#5a2f33');
 // 瓦と布。暗い軒下から照り返しまでの6階調。
 const pal={
  red:P('#792b41','#aa3040','#d74134','#ed5031','#ff7b3e','#ffbb62'),
  orange:P('#7a3035','#a8452f','#cf6230','#e87d38','#f9a04c','#ffd287'),
  brown:P('#4f2a35','#74403a','#94553f','#ab6a49','#c98a5c','#edbd85'),
  blue:P('#2b3460','#344483','#3e60a9','#4e82cb','#71b7e6','#a8f3ff'),
  slate:P('#34304a','#474566','#5b6086','#7581a5','#97abc6','#cfe2e8'),
  teal:P('#243d55','#195565','#1b787e','#239590','#53cab1','#acf0bd'),
  green:P('#23404a','#2a5c4c','#3b7a4c','#56964d','#85b856','#cfe07c'),
  berry:P('#612851','#992e63','#c53c70','#df5982','#ff89a2','#ffcc9a'),
  iris:P('#482961','#583a85','#7650ad','#9862ca','#c091ea','#ffd2ef'),
  amber:P('#7c3b33','#b15a2b','#d68125','#eda133','#ffcc50','#fff594'),
  straw:P('#6b4530','#94632f','#bd8638','#d9a748','#efc866','#ffe99c')
 };
 // 壁。lit は左手前、shade は右手前。
 const plasters={
  cream:['#fff4cf','#ffe9bd','#e1ac82','#e1ac82','#d39a74','#b5725a'],
  white:['#fffaf0','#f7ead7','#d9b99c','#d6baa9','#c6a597','#a07a78'],
  rose:['#ffe0c4','#fbcfad','#dd9a7c','#d99a80','#c98670','#a05c58'],
  mint:['#eef3d2','#dfe7bd','#b7bd8a','#b9ba93','#a7a783','#7f7a69'],
  sky:['#e4eeea','#d2e0de','#a5b4b8','#a9a9ba','#9896a9','#726c86'],
  ochre:['#fbd592','#f4c479','#c98a54','#cf9058','#bd7c4b','#8f553e']
 };
 const plasterC=Object.fromEntries(Object.entries(plasters).map(([k,a])=>[k,a.map(C)]));
 const stones={
  // 明（地3・目地・照り返し）、陰（地3・目地・照り返し）
  warm:[P('#f3e6ce','#e8d6ba','#fff0d6'),C('#c9b39f'),C('#fffaf0'),P('#b5a6ac','#a799a4','#c2b3b0'),C('#8a7385'),C('#d8c9ba')],
  gray:[P('#cfc9c3','#beb7b7','#ddd8cc'),C('#978d98'),C('#f1ede0'),P('#8f8799','#827a90','#9d95a2'),C('#645c78'),C('#b4acb2')],
  blue:[P('#cbd3da','#b7c2cf','#dfe6e6'),C('#8f9bb0'),C('#f6faf2'),P('#8791ab','#7a84a1','#97a1b6'),C('#5c6387'),C('#b2bccb')],
  sand:[P('#f0cf98','#e4bd83','#fadfae'),C('#bd8e60'),C('#fff0c8'),P('#c1936b','#b38560','#cfa477'),C('#8a5d4d'),C('#e0b98a')]
 };
 const boards={
  oak:[P('#6d3a30','#c07a42','#d08c4d','#eaad68'),P('#4b2a30','#8a4f38','#99593d','#b5704a')],
  dark:[P('#4b2a30','#8f5638','#9f6340','#c4854f'),P('#38222c','#643a32','#714236','#8f5842')],
  gray:[P('#6e6270','#b3a597','#c2b5a3','#ded3bd'),P('#4d4458','#81758a','#8d8090','#a79a9e')],
  red:[P('#7b2a38','#c9483b','#d65841','#f08058'),P('#5a2234','#8f3038','#9c373b','#b84c43')],
  teal:[P('#1f4b59','#2f8a88','#3a9c94','#6fc7ad'),P('#1f3650','#226570','#29737a','#3f8d8c')]
 };

 // ---- 画素
 function clear(){
  col.fill(0);dep.fill(-1e9);x0=W;x1=0;y0=H;y1=0;marks=[]
 }
 function put(x,y,d,c){
  x+=OX;y+=OY;
  if(x<1||y<1||x>=W-1||y>=H-1)return;
  const k=y*W+x;
  if(d<dep[k])return;
  dep[k]=d;col[k]=c;
  if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y
 }
 const spin=(u,v,n=q)=>n===0?[u,v]:n===1?[-v,u]:n===2?[-u,-v]:[v,-u];
 const seen=d=>((d+q)&3)<2;
 const lee=d=>((d+q)&3)===1;            // 左手前＝光の当たる面

 // ---- 面。plane は外向きの法線に沿った位置、a〜b は面に沿う範囲。
 function vface(d,plane,a,b,bot,top,tex,bias=0){
  const vd=(d+q)&3;if(vd>1)return;
  const L=vd===1;
  for(let t=CE(a);t<b;t++){
   const x=L?t-plane:plane+t,Y=F((plane+(L?t:-t-1))/2);
   const lo=typeof bot==='function'?bot(t):bot;
   let hi=typeof top==='function'?top(t):top;
   if(cut&&hi>cut)hi=cut;
   for(let z=CE(lo);z<hi;z++){
    const c=tex(t-a,z-lo,L,hi-z,z);
    if(c)put(x,Y-z,plane+(L?t:-t)+z+bias,c)
   }
  }
 }
 // 棟から d の側へ下る斜面。base は棟の位置、run は水平の長さ、p は勾配。ka・kb は軒へ向けた端の広がり。
 function slope({d,base=0,rz,run,p,a,b,ka=0,kb=0,tex,bias=0,from=0}){
  if(cut)return;
  const vd=(d+q)&3,L=vd===1||vd===2;
  if(vd>1&&p>=1)return;
  const pts=[];
  for(const m of [from,run])for(const t of [a-ka*m,b+kb*m]){
   const n=base+m;
   const [u,v]=vd===0?[n,-t]:vd===1?[t,n]:vd===2?[-n,t]:[-t,-n];
   pts.push([u-v,(u+v)/2-rz+p*m])
  }
  const l=F(min(...pts.map(e=>e[0])))-1,r=CE(max(...pts.map(e=>e[0])))+1;
  const o=F(min(...pts.map(e=>e[1])))-2,e=CE(max(...pts.map(e=>e[1])))+2;
  for(let x=l;x<=r;x++){
   const hx=F(x/2);
   for(let y=o;y<=e;y++){
    let m,t,s;
    if(vd===1){m=(y-hx-base+rz)/(1+p);t=x+base+m;s=t+base+m}
    else if(vd===0){m=(y+hx+1-base+rz)/(1+p);t=x-base-m;s=base+m-t}
    else if(vd===3){m=-(y-hx+base+rz)/(1-p);t=base+m-x;s=-t-base-m}
    else{m=-(y+hx+1+base+rz)/(1-p);t=-(base+m)-x;s=t-base-m}
    if(m<from||m>=run||t<a-ka*m||t>=b+kb*m)continue;
    const c=tex(F(t),F(m*(1+p)),L,m,run,t-(a-ka*m),b+kb*m-t);
    if(c)put(x,y,s+rz-p*m+bias,c)
   }
  }
 }
 // 水平面。部品表の座標で塗り分ける。
 function flat(u0,u1,v0,v1,z,tex,bias=0){
  if(cut&&z>=cut)return;
  const A=spin(u0,v0),B=spin(u1,v1);
  const a0=min(A[0],B[0]),a1=max(A[0],B[0]),b0=min(A[1],B[1]),b1=max(A[1],B[1]);
  const back=(4-q)&3;
  for(let x=F(a0-b1);x<=a1-b0;x++)for(let y=F((a0+b0)/2-z)-1;y<=(a1+b1)/2-z+1;y++){
   const s=y+.5+z,h=(x+.5)/2,a=s+h,b=s-h;
   if(a<a0||a>=a1||b<b0||b>=b1)continue;
   const [u,v]=spin(a,b,back);
   const c=tex(u-u0,v-v0,u,v);
   if(c)put(x,y,a+b+z+bias,c)
  }
 }
 // ---- 円い形。r は画面上の半径。
 function drum(cu,cv,r,z0,z1,tex,taper=0){
  const [a,b]=spin(cu,cv),X=R(a-b),Y=(a+b)/2;
  const top=cut?min(z1,cut):z1;
  for(let z=z0;z<top;z++){
   const m=r-R((z-z0)*taper/(z1-z0));
   for(let i=-m;i<=m;i++){
    const arc=sqrt(m*m-i*i+.01)/2,w=i/(m+.01);
    const c=tex(w,z-z0,i,m,z1-z,Math.asin(max(-1,min(1,w)))/(PI/2)*90-q*90);
    if(c)put(X+i,R(Y+arc)-z,2*(Y+arc)+z,c)
   }
  }
  if(cut&&z1>cut){
   // 切り口の縁と、奥側の内壁。
   const m=r-R((top-z0)*taper/(z1-z0)),rim=C('#ffe9b0');
   for(let i=-m;i<=m;i++){
    const arc=sqrt(m*m-i*i+.01)/2;
    for(let z=2;z<top;z++)put(X+i,R(Y-arc)-z,2*(Y-arc)+z,abs(i)>m-2?ink:(z+(i>>2))%6===0?C('#7d6f7c'):C('#a3949a'));
    for(const e of [-1,1])for(let k=0;k<2;k++)put(X+i,R(Y+e*arc)-top-(e>0?-k:k)+(e<0?1:0),2*(Y+e*arc)+top+1,rim)
   }
  }
  if(cut&&z1>cut)disc(cu,cv,r-3,2,(k,i,j)=>((i>>2)+(j>>1))&1?C('#d79a62'):C('#c98a55'));
 }
 function disc(cu,cv,r,z,tex,bias=0){
  if(cut&&z>=cut)return;
  const [a,b]=spin(cu,cv),X=R(a-b),Y=(a+b)/2;
  for(let j=-R(r/2);j<=R(r/2);j++){
   const m=F(sqrt(max(0,r*r-4*j*j))+.3);
   for(let i=-m;i<=m;i++){const c=tex(sqrt(i*i+4*j*j)/r,i,j);if(c)put(X+i,R(Y+j)-z,2*(Y+j)+z+bias,c)}
  }
 }
 // 円錐と丸屋根。瓦の段は周に沿わせる。
 function cone(cu,cv,r,z0,h,p,dome=false){
  if(cut)return;
  const [a,b]=spin(cu,cv),X=R(a-b),Y=(a+b)/2,last=new Map();
  for(let j=h;j>=0;j--){
   const k=j/h,m=max(1,R(r*(dome?sqrt(1-k*k):(1-k)*(.98-k*.26)+.02)));
   for(let i=-m;i<=m;i++){
    const w=i/m,y=R(Y+sqrt(m*m-i*i)/2)-z0-j;
    let n=w<-.76?3:w<-.4?4:w<-.12?3:w<.24?2:w<.6?1:0;
    if(j%6===0)n++;else if(j%6===5||(i+((j/6|0)&1)*3+90)%7===0)n--;
    n=max(0,min(5,n));
    for(let g=last.get(i)??y;g<=y;g++)put(X+i,g,2*(Y+sqrt(m*m-i*i)/2)+z0+j,abs(i)===m&&m>2?p[0]:p[n]);
    last.set(i,y+1)
   }
  }
 }
 // 立て札のように正面を向く小物。y は上が負。
 function stamp(u,v,z,fn,bias=2){
  if(cut&&z>=cut)return;
  const [a,b]=spin(u,v),X=R(a-b),Y=F((a+b)/2)-z,D=a+b+z+bias;
  fn((x,y,c)=>{if(c&&!(cut&&z-y>cut+14))put(X+R(x),Y+R(y),D+(y<0?-y:2*y),typeof c==='string'?C(c):c)},{X,Y})
 }
 // 点を一つ置く。船体や帆のような曲面は、細かい間隔でこれを並べる。
 function vox(u,v,z,c,bias=0){
  if(cut&&z>=cut)return;
  const [a,b]=spin(u,v),x=R(a-b),y=F((a+b)/2)-R(z);
  put(x,y,a+b+z+bias,c);put(x+1,y,a+b+z+bias-.1,c)
 }
 // 既存の家具の絵（Canvas）をそのまま立てる。
 const pics=new WeakMap();
 function prop(img,ox,oy,u,v,z=0,bias=4){
  if(!pics.has(img))pics.set(img,new Uint32Array(img.getContext('2d').getImageData(0,0,img.width,img.height).data.buffer));
  const px=pics.get(img),w=img.width;
  stamp(u,v,z,p=>{for(let k=0;k<px.length;k++)if(px[k]>>>24>200)p(k%w-ox,F(k/w)-oy,px[k])},bias)
 }
 // 灯り・煙・旗などの基準点。絵の中の位置として残す。
 function mark(kind,u,v,z,extra){
  if(cut&&z>=cut)return;
  const [a,b]=spin(u,v);marks.push({kind,x:R(a-b),y:R((a+b)/2-z),z,u,v,...extra})
 }

 // ---- 壁の質感。すべて (t, z, 明るい面か, 上端までの距離) を受ける。
 const tex={
  plaster(w,{tone='cream',base=5,posts=true,floors=[],hue=0}={}){
   const c=plasterC[tone];
   return (t,z,L,up)=>{
    const o=L?0:3;
    if(z<base){
     if(z===base-1)return L?white:stone;
     const j=(t+(z>1?4:0))%8;
     return j===0?(L?gray:slate):z===0?(L?gray:slate):L?stone:gray
    }
    if(posts){
     const e=min(t,w-1-t);
     if(e<1)return L?pine:oak;
     if(e<2)return L?oak:wood;
     if(e<3)return t<w/2?ink:wood
    }
    for(const f of floors){
     if(z===f+2)return L?pine:oak;if(z===f+1)return L?oak:wood;if(z===f)return ink;
     if(z<f&&z>=f-3)return c[o+2]
    }
    if(up<=2)return L?oak:wood;
    if(up<=6)return c[o+2];
    if(z===base)return L?oak:wood;
    const n=hash(t>>1,z>>1,w);
    if(n%31===0)return c[o+1];
    if(z<base+5&&(t*3+z*5)%4===0)return c[o+1];
    return c[o]
   }
  },
  stone(w,{tone='warm',row=6,len=9,quoin=true}={}){
   const s=stones[tone];
   return (t,z,L,up)=>{
    const o=L?0:3,r=F(z/row),j=z%row,off=(r&1)*F(len/2),n=F((t+off)/len),i=(t+off)%len;
    if(up<=3)return s[o+1];
    if(quoin){
     const e=min(t,w-1-t),q=(r&1)?6:4;
     if(e<q){
      if(j===0||e===q-1)return s[o+1];
      return j===row-1?s[o+2]:s[o][2]
     }
    }
    if(j===0||i===0)return s[o+1];
    if(j===row-1&&i<len-2)return s[o+2];
    return s[o][hash(n,r)%3]
   }
  },
  board(w,{tone='oak',step=5,flat=false,posts=true}={}){
   const b=boards[tone];
   return (t,z,L,up)=>{
    const c=b[L?0:1];
    if(z<3)return z===2?(L?white:stone):t%7===0?slate:(L?stone:gray);
    if(posts){const e=min(t,w-1-t);if(e<2)return e?c[0]:c[3]}
    if(up<=3)return c[0];
    const a=flat?z:t,n=F(a/step),i=a%step;
    if(i===0)return c[0];
    if(i===1)return c[3];
    if(chance(.05,flat?t>>2:t,flat?z:z>>2,n))return c[0];
    return c[1+hash(n)%2]
   }
  },
  brick(w){
   const A=[P('#c9714a','#b9603f','#da8559'),C('#8f4a3c'),C('#efa772')],B=[P('#8f4c44','#82433f','#9d5748'),C('#5d3038'),C('#b56a52')];
   return (t,z,L,up)=>{
    const s=L?A:B,r=F(z/4),i=(t+(r&1)*3)%7,j=z%4;
    if(j===0||i===0)return s[1];if(j===3&&i<5)return s[2];
    return s[0][hash(F((t+(r&1)*3)/7),r)%3]
   }
  }
 };
 // 瓦。6px ごとの継ぎ目を段ごとに3pxずらし、下端に照り返しを置く。
 function tiles(p,row=6){
  return (t,dn,L)=>{
   const k=L?0:1;
   if(dn<2)return p[5-k];
   if(dn===2)return p[1-k];
   const r=F((dn-3)/row),j=(dn-3)%row,a=t+600+(r&1)*3,i=a%6,n=F(a/6);
   if(j===row-1)return p[i===0?2-k:((n+r)%5===0?5:4)-k];
   if(j===0)return p[i%3===0?0:1-k];
   if(i===0)return p[1-k];
   return p[2+(hash(n,r)%7<5?1:0)-k]
  }
 }
 function thatch(p=pal.straw){
  return (t,dn,L,m,run)=>{
   const k=L?0:1;
   if(dn<3)return p[5-k-(t%4===0?1:0)];
   const r=F(dn/11),j=dn%11,n=hash(t,r);
   if(j===0)return p[1-k];if(j===1)return p[4-k];
   return p[max(0,(n%9<2?1:n%9<6?3:n%9<8?2:4)-k)]
  }
 }
 function stripes(p,w=4){
  return (t,dn,L,m,run)=>{
   const s=F((t+400)/w)&1,e=(t+400)%w===0;
   if(s)return p[e?(L?2:1):m<2?(L?5:4):(L?4:3)-(m>run*.6?1:0)];
   return e?(L?sand:C('#d39a74')):L?(m>run*.6?ivory:white):C('#f0c79c')
  }
 }

 // ---- 面に描く小さな絵。w は面の幅、中心と下端で位置を決める。
 function face(b,d,fn){
  if(!seen(d))return;
  const plane=d===0?b.u1:d===1?b.v1:d===2?-b.u0:-b.v0;
  const a=d===0?-b.v1:d===1?b.u0:d===2?b.v0:-b.u1;
  const w=(d&1)?b.u1-b.u0:b.v1-b.v0,L=lee(d),h=b.z1-b.z0;
  const px=(t,z,c,bias=2)=>{
   t=R(t)+a;z=R(z)+b.z0;
   if(!c||cut&&z>=cut)return;
   put(L?t-plane:plane+t,F((plane+(L?t:-t-1))/2)-z,plane+(L?t:-t)+z+bias,typeof c==='string'?C(c):c)
  };
  const box=(t,z,W,H,c,bias)=>{for(let i=0;i<W;i++)for(let j=0;j<H;j++)px(t+i,z+j,c,bias)};
  const line=(t,z,s,y,c,h=1)=>{
   const n=max(1,abs(s-t),abs(y-z));for(let i=0;i<=n;i++)box(t+(s-t)*i/n,z+(y-z)*i/n,1,h,c)
  };
  // 面の外へ n だけ離れた点の部品表座標
  const out=(t,n,z=0)=>{
   const s=t+a,e=plane+n;
   return [...(d===0?[e,-s]:d===1?[s,e]:d===2?[-e,s]:[-s,-e]),z+b.z0]
  };
  const f={d,w,h,L,px,box,line,out,
   beam(z,t=0,len=w){box(t,z,len,1,ink);box(t,z+1,len,1,L?oak:wood);box(t,z+2,len,1,L?pine:oak)},
   stud(t,z=0,H=h){box(t,z,1,H,L?pine:oak);box(t+1,z,1,H,L?oak:wood);box(t+2,z,1,H,ink)},
   brace(t,z,s,y){line(t,z,s,y,L?oak:wood,3);line(t,z,s,y,ink)},
   window(t,z,{w=4,h=11,p=null,box:pot=null,arch=false,dark=false,bars=true}={}){
    const on=lit&&!dark&&(hash(t,z,d)%10<8);
    const g=on?[glow('#ff9226'),glow('#ffb73c'),glow('#ffe07a'),glow('#fff8c4')]:[C('#34486e'),C('#40658c'),C('#5396a9'),C('#aee6dd')];
    for(let i=-w;i<=w;i++){
     const drop=arch?R(w-sqrt(max(0,w*w-i*i))):0,top=h-drop;
     for(let j=0;j<top;j++){
      const e=i===-w||i===w||j===0||j>=top-1;
      let c=e?ink:i===-w+1||j===top-2?(L?oak:wood):
       bars&&(i===0||j===R(h*.55))?(on?C('#8a4a2c'):ink):
       on?g[hash(i,j)%5<2?1:j>h*.5?3:2]:j>h*.6&&i<0?g[3]:i<0?g[2]:g[1];
      if(!e&&j===1)c=on?g[1]:g[0];
      px(t+i,z+j,c,3)
     }
    }
    box(t-w-1,z-1,2*w+3,1,L?sand:stone,4);box(t-w-1,z-2,2*w+3,1,L?oak:wood,4);
    if(p)for(const s of [-1,1])for(let i=1;i<=3;i++)for(let j=0;j<h;j++){
     const X=t+s*(w+i);
     px(X,z+j,j===0||j===h-1?p[0]:i===3?p[1]:j%3===0?p[1]:p[L?4:2],3)
    }
    if(pot){
     box(t-w-1,z-4,2*w+3,3,L?oak:wood,6);box(t-w-1,z-2,2*w+3,1,L?pine:oak,6);
     for(let i=-w-1;i<=w+1;i++){
      const n=hash(i,t,z);
      px(t+i,z-1,n&1?'#42994b':'#2f7a4a',8);
      if(n%3)px(t+i,z,n%5<2?'#74b83f':'#42994b',8);
      if(i%2===0)px(t+i,z+(n%2),n%3===0?pot[5]:pot[3],9)
     }
    }
    if(on)mark('win',...out(t,2,z+h/2),{r:14})
   },
   door(t,{w=5,h=21,p=pal.teal,step=true,glass=true,arch=true,lamp=false,wide=false}={}){
    if(low){
     // 低層表示。敷居と開いた戸口だけを残す。
     for(let i=-w-1;i<=w+1;i++)for(let j=0;j<h;j++)px(t+i,j,abs(i)>w-1?(L?pine:oak):j<2?C('#fff0b5'):p[L?3:2],3)
    }else for(let i=-w-1;i<=w+1;i++){
     const drop=arch?R((w+1)-sqrt(max(0,(w+1)**2-i*i))):0,top=h-drop;
     for(let j=0;j<top;j++){
      const e=abs(i)===w+1||j>=top-1,fr=abs(i)===w||j===top-2;
      let c=e?ink:fr?(L?pine:oak):i===0&&w>5?ink:(i+20)%3===0?p[L?1:0]:p[L?3:2];
      if(!e&&!fr&&glass&&j>h*.55&&j<h*.8&&abs(i)<w-1)c=lit?glow(j%3?'#ffd060':'#fff1a0'):C(i<0?'#98ddde':'#5396a9');
      if(!e&&!fr&&(j===2||j===R(h*.45)))c=p[L?4:3];
      px(t+i,j,c,3)
     }
    }
    if(!low){box(t+w-2,R(h*.38),1,2,gold,4);if(glass&&lit)mark('win',...out(t,2,h*.6),{r:14})}
    if(step){
     const [u,v]=out(t,3);
     const n=w+2,m=3;
     const [au,av]=(d&1)?[n,m]:[m,n];
     block(u-au,v-av,u+au,v+av,b.z0,b.z0+2,()=>L?stone:gray,(i,j)=>(F(i+j)%5===0?C('#d9c8b4'):C('#f0e2c8')))
    }
    if(lamp)f.lantern(t+w+4,h-6);
    mark('door',...out(t,4),{d,at:out(t,1)})
   },
   lantern(t,z){
    const [u,v,y]=out(t,3,z);
    stamp(u,v,y,p=>{
     for(let j=0;j<6;j++)for(let i=-2;i<=2;i++)p(i,-j,abs(i)===2||j===0||j===5?ink:lit?glow(i?'#ffb73c':'#fff4b0'):C(i<0?'#ffe07a':'#e59534'));
     p(0,-6,ink);p(0,-7,brass);p(-1,-6,ink);p(1,-6,ink)
    },6);
    if(lit)mark('lamp',u,v,y+3,{r:30})
   },
   vine(t,z,H){
    for(let j=0;j<H;j++){
     const i=t+R(sin(j*.7)*1.5),n=hash(j,t);
     for(let k=-2;k<=2;k++)if(abs(k)<2||n%3)px(i+k,z+H-j,abs(k)===2?'#235450':k<0?(n%4?'#74b83f':'#aede4a'):'#42994b',5);
     if(n%7===0)px(i+1,z+H-j,'#fff4cf',6);if(n%9===0)px(i-1,z+H-j,'#ff89a2',6)
    }
   },
   // 軒の布。n は張り出し。
   awning(t,W,z,p,n=9){
    slope({d,base:plane,rz:b.z0+z,run:n,p:.55,a:a+t,b:a+t+W,tex:stripes(p),bias:3});
    if(!cut)vface(d,plane+n,a+t,a+t+W,b.z0+z-R(n*.55)-4,b.z0+z-R(n*.55)+1,(i,j)=>{
     const s=F((i+a+t+400)/4)&1,e=(i+a+t+400)%4;
     if(j===0)return e===0||e===3?0:ink;if(j===1&&(e===0||e===3))return ink;
     return s?p[L?3:1]:L?sand:C('#d39a74')
    },4)
   },
   sign(t,z,fn){
    const [u,v,y]=out(t,7,z);
    for(let i=0;i<9;i++){const [e,g,o]=out(t,i,z+13);stamp(e,g,o,p=>{p(0,0,ink);p(0,-1,L?pine:oak)},5)}
    stamp(u,v,y,p=>{
     for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      const r=i*i+j*j;if(r>42)continue;
      p(i,j-5,r>32?ink:r>20?(i+j<0?gold:brass):C('#41315d'))
     }
     p(-2,-12,ink);p(2,-12,ink);p(0,-12,ink);
     fn((i,j,c)=>p(i,j-5,c))
    },8)
   },
   logs(t,W,H){
    // 壁に寄せた薪の山。木口の年輪が並ぶ。
    const [u,v]=out(t+W/2,4);
    const [au,av]=(d&1)?[W/2,3]:[3,W/2];
    block(u-au,v-av,u+au,v+av,b.z0,b.z0+H,(i,z)=>{
     const r=F(z/5),x=(i+(r&1)*2)%5,y=z%5;
     return x===4||y===4?ink:(x===1||x===2)&&(y===1||y===2)?C('#ffd9a0'):L?pine:oak
    },(i,j)=>F(j)%4===0?wood:C('#a65d38'))
   },
   barrel(t,n=5){const [u,v]=out(t,n);keg(u,v)},
   crate(t,n=5){const [u,v]=out(t,n);crate(u,v)},
   bush(t,n=3,p=pal.berry){const [u,v]=out(t,n);bush(u,v,p)},
   pot(t,n=4,p=pal.red){const [u,v]=out(t,n);pot(u,v,p)}
  };
  fn(f)
 }

 // ---- 立体の組み立て
 const roomy=(u,v)=>{
  const a=F(v)%5,b=F((u+(F(v/5)&1)*7))%14;
  return a===0?C('#9c6040'):b===0?C('#a86a45'):C(['#dfa66c','#d79a62','#e7b478'][hash(F(v/5),F(u/14))%3])
 };
 // 上面つきの直方体。低層表示では床・低い壁・戸口に置き換える。
 function block(u0,v0,u1,v1,z0,z1,side,top){
  u0=R(u0);v0=R(v0);u1=R(u1);v1=R(v1);
  const S=typeof side==='function'?()=>side:side.of;
  for(let d=0;d<4;d++){
   if(!seen(d))continue;
   const plane=d===0?u1:d===1?v1:d===2?-u0:-v0,a=d===0?-v1:d===1?u0:d===2?v0:-u1;
   const w=(d&1)?u1-u0:v1-v0;
   vface(d,plane,a,a+w,z0,z1,S(w,d))
  }
  if(top)flat(u0,u1,v0,v1,z1,top)
 }
 function box(o){
  const {w,d,h,z=0,u=0,v=0,wall,rug=pal.red,room=true}=o;
  const b={u0:R(u-w/2),u1:R(u+w/2),v0:R(v-d/2),v1:R(v+d/2),z0:R(z),z1:R(z+h)};
  if(low&&z<cut&&z+h>cut){
   const T=3,{u0,u1,v0,v1}=b,top=()=>white;
   const cap=(i,j)=>C('#ffe7b0');
   flat(u0+T,u1-T,v0+T,v1-T,z+1,(i,j,a,c)=>{
    const e=min(i,j,u1-u0-2*T-i,v1-v0-2*T-j);
    if(room&&e>5&&e<=min(u1-u0,v1-v0)/2-3){if(e<7)return rug[4];if(e<8)return rug[1];return rug[(F(a+100)+F(c+100))%6===0?4:2]}
    return roomy(a+200,c+200)
   });
   const side={of:(n,f)=>wall(n,f)};
   for(const [a,c,e,g] of [[u0,v0,u1,v0+T],[u0,v1-T,u1,v1],[u0,v0,u0+T,v1],[u1-T,v0,u1,v1]]){
    for(let f=0;f<4;f++){
     if(!seen(f))continue;
     const plane=f===0?e:f===1?g:f===2?-a:-c,s=f===0?-g:f===1?a:f===2?c:-e,n=(f&1)?e-a:g-c;
     vface(f,plane,s,s+n,z,cut,wall(n,f))
    }
    flatAt(a,e,c,g,cut,cap)
   }
   if(o.inside)o.inside(b);
   return b
  }
  for(let f=0;f<4;f++){
   if(!seen(f))continue;
   const plane=f===0?b.u1:f===1?b.v1:f===2?-b.u0:-b.v0,a=f===0?-b.v1:f===1?b.u0:f===2?b.v0:-b.u1;
   const n=(f&1)?w:d;
   vface(f,plane,a,a+n,z,z+h,wall(n,f))
  }
  if(o.top&&!cut)flat(b.u0,b.u1,b.v0,b.v1,b.z1,o.top);
  return b
 }
 function flatAt(u0,u1,v0,v1,z,t){const c=cut;cut=0;flat(u0,u1,v0,v1,z,t);cut=c}

 let roof=null;                       // 直前に葺いた屋根。屋根窓の高さ合わせに使う。
 // 切妻。axis は棟の向き。over は軒と妻の張り出し。
 function gable(b,{axis='u',p=1.2,over=4,end=3,pal:c=pal.red,tex:tx,wall,tone='cream',z=b.z1,timber=true,trim=7}={}){
  if(cut)return null;
  const ru=axis==='u',c0=ru?(b.v0+b.v1)/2:(b.u0+b.u1)/2,w=ru?b.v1-b.v0:b.u1-b.u0,run=w/2+over;
  const top=R(z+p*w/2),A=(ru?b.u0:b.v0)-end,B=(ru?b.u1:b.v1)+end;
  const T=tx||tiles(c),pc=plasterC[tone];
  // 妻壁
  for(const s of [1,-1]){
   const d=ru?(s>0?0:2):(s>0?1:3);
   if(!seen(d))continue;
   const plane=ru?(s>0?b.u1:-b.u0):(s>0?b.v1:-b.v0);
   // t の中心
   const tc=d===0?-c0:d===1?c0:d===2?c0:-c0;
   const L=lee(d),o=L?0:3;
   vface(d,plane,tc-w/2,tc+w/2,z,t=>top-p*abs(t+.5-tc),(t,y,l,up)=>{
    if(wall)return wall(w,d)(t,y+40,l,up+6);
    if(up<=2)return ink;if(up<=6)return pc[o+2];
    if(timber){
     if(y<3)return y===2?(L?pine:oak):y===1?(L?oak:wood):ink;
     const m=t-w/2;
     if(abs(m+.5)<1.6&&w>26)return m<0?(L?pine:oak):(L?oak:wood);
     if(w>34&&y>=R(top-z)*.42&&y<R(top-z)*.42+2)return L?oak:wood
    }
    return hash(t>>1,y>>1)%31===0?pc[o+1]:pc[o]
   },.5)
  }
  for(const s of [1,-1]){
   const d=ru?(s>0?1:3):(s>0?0:2);
   const base=s*c0;
   // 斜面の t の範囲
   const [a,e]=d===0?[-B,-A]:d===1?[A,B]:d===2?[A,B]:[-B,-A];
   slope({d,base,rz:top+3,run,p,a,b:e,tex:T});
   // 軒先
   if(seen(d))vface(d,base+run,a,e,R(top+3-p*run)-3,R(top+3-p*run)+1,(t,y,L)=>y===0?ink:y<3?c[L?(t%6===0?1:3):(t%6===0?0:1)]:c[L?5:4],1)
  }
  // 破風板
  for(const s of [1,-1]){
   const d=ru?(s>0?0:2):(s>0?1:3);
   if(!seen(d))continue;
   const plane=ru?(s>0?B:-A):(s>0?B:-A),tc=d===0?-c0:d===1?c0:d===2?c0:-c0;
   const hi=t=>R(top+3-p*abs(t+.5-tc))+1;
   vface(d,plane,tc-run,tc+run,t=>hi(t)-trim,hi,(t,y,L,up)=>
    up<=1?c[L?5:4]:up<=2?(trim<6?c[1]:c[L?3:2]):trim<6?(up<=4?(L?pine:oak):ink):up<=3?c[0]:up<=5?(L?pine:oak):up<=6?(L?oak:wood):ink,1.5)
  }
  return roof={top:top+3,p}
 }
 // 寄棟・方形。ridge は棟の長さ。
 function hip(b,{axis='u',p=1.1,over=4,pal:c=pal.red,tex:tx,z=b.z1}={}){
  if(cut)return null;
  const ru=axis==='u',cu=(b.u0+b.u1)/2,cv=(b.v0+b.v1)/2,wu=b.u1-b.u0,wv=b.v1-b.v0;
  const half=(ru?wv:wu)/2,L=(ru?wu:wv)/2-half,run=half+over,top=R(z+p*half)+3,T=tx||tiles(c);
  for(let d=0;d<4;d++){
   const along=(d&1)===(ru?1:0),cc=d===0?cu:d===1?cv:d===2?-cu:-cv,t0=d===0?-cv:d===1?cu:d===2?cv:-cu;
   const base=along?cc:cc+L,r=along?L:0;
   slope({d,base,rz:top,run,p,a:t0-r,b:t0+r,ka:1,kb:1,tex:(t,dn,l,m,R,e,g)=>min(e,g)<1.6&&dn>1?c[l?5:4]:min(e,g)<3&&dn>3?c[l?1:0]:T(t,dn,l)});
   if(seen(d))vface(d,base+run,t0-r-run,t0+r+run,R(top-p*run)-3,R(top-p*run)+1,(t,y,l)=>y===0?ink:y<3?c[l?(t%6===0?1:3):(t%6===0?0:1)]:c[l?5:4],1)
  }
  return roof={top,p}
 }
 // 屋根窓。直前に葺いた屋根の斜面に高さを合わせ、d の側へ張り出す小さな切妻。
 function dormer(b,d,t,{w=13,h=11,deep=20,pal:c=pal.red,tone='cream',back=0,shut=null}={}){
  if(cut||!roof)return;
  const edge=d===0?b.u1:d===1?b.v1:d===2?-b.u0:-b.v0,plane=edge-back,a=(d===0?-b.v1:d===1?b.u0:d===2?b.v0:-b.u1)+t;
  const half=((d&1)?b.v1-b.v0:b.u1-b.u0)/2;deep=min(deep,R(half-back)-3);   // 棟の向こうへ突き抜けない
  const z=R(roof.top-roof.p*(half-back))-2,n=plane-deep/2,keep=roof;
  const [u,v]=d===0?[n,-a]:d===1?[a,n]:d===2?[-n,a]:[-a,-n];
  const e=box({w:(d&1)?w:deep,d:(d&1)?deep:w,h,z,u,v,wall:n=>tex.plaster(n,{tone,base:0,posts:false})});
  gable(e,{axis:(d&1)?'v':'u',p:1.05,over:2,end:2,pal:c,tone,timber:false,trim:4});
  face(e,d,f=>f.window(F(w/2),3,{w:3,h:8,p:shut}));roof=keep
 }
 function chimney(u,v,z,h,{w=8,tone='brick',smoke=true}={}){
  if(cut)return;
  const b={u0:R(u-w/2),u1:R(u+w/2),v0:R(v-w/2),v1:R(v+w/2)};
  const T=tone==='brick'?n=>tex.brick(n):n=>tex.stone(n,{tone,quoin:false,row:5,len:6});
  block(b.u0,b.v0,b.u1,b.v1,z,z+h,{of:T});
  block(b.u0-1,b.v0-1,b.u1+1,b.v1+1,z+h,z+h+3,(t,y,L)=>y===2?(L?sand:stone):L?oak:wood,(i,j)=>min(i,j,w+2-i,w+2-j)<2?C('#f0cf9c'):C('#3a2434'));
  if(smoke)mark('smoke',u,v,z+h+4)
 }
 // ---- 小物
 // 店先の小物を敷地の内側へ収める。通りを歩く人と重ならないようにする。
 let room=null;
 const hold=(u,v,r)=>room?[max(r-room[0],min(room[0]-r,u)),max(r-room[1],min(room[1]-r,v))]:[u,v];
 function bush(u,v,p=pal.berry){
  [u,v]=hold(u,v,4);
  stamp(u,v,0,e=>{
   for(const [x,y,r] of [[-4,-2,3],[3,-2,4],[0,-4,4]])for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    if(i*i+j*j>r*r+1)continue;
    const n=hash(i+x+R(u),j+y,R(v));
    e(x+i,y+j,j>1?'#235450':n%5===0?'#aede4a':i+j<0?'#74b83f':'#42994b')
   }
   for(let n=0;n<6;n++){const i=hash(n,R(u),R(v))%13-6,j=-(hash(n,R(v),3)%7)-1;e(i,j,p[3]);e(i+1,j,p[2]);e(i,j-1,p[5])}
  },4)
 }
 function pot(u,v,p=pal.red){
  [u,v]=hold(u,v,3);
  stamp(u,v,0,e=>{
   for(let j=0;j<5;j++)for(let i=-3+(j<2?1:0);i<=3-(j<2?1:0);i++)e(i,-j,abs(i)===3-(j<2?1:0)||j===0?ink:j===4?C('#ffb877'):i<0?C('#d8764a'):C('#a84f3c'));
   for(let n=0;n<26;n++){const i=hash(n,1)%11-5,j=hash(n,2)%7;if(abs(i)+j<8)e(i,-5-j,n%3===0?'#aede4a':n%3===1?'#42994b':'#2c6b4c')}
   for(let n=0;n<5;n++){const i=(n*3)%9-4,j=-7-(n*5)%5;e(i,j,p[3]);e(i+1,j,p[2]);e(i,j-1,p[5])}
  },4)
 }
 function keg(u,v){
  [u,v]=hold(u,v,4);
  stamp(u,v,0,e=>{
   for(let j=0;j<12;j++){
    const r=j<2||j>9?4:5;
    for(let i=-r;i<=r;i++)e(i,-j,abs(i)===r?ink:j===3||j===9?(i<0?C('#cbbfb6'):gray):i===-3?pine:i<1?oak:wood)
   }
   for(let i=-4;i<=4;i++){e(i,-12,i<-2||i>2?ink:pine);if(abs(i)<4)e(i,-13,i<1?C('#ffd9a0'):oak)}
  },4)
 }
 function crate(u,v,s=5){
  [u,v]=hold(u,v,s+1);
  block(u-s,v-s,u+s,v+s,0,s*2,(t,z,L)=>t===0||z===0||t===s*2-1||z===s*2-1?(L?pine:oak):t===z?(L?pine:oak):z%4===0?ink:L?oak:wood,(i,j)=>min(i,j,2*s-i,2*s-j)<1.3?C('#ffd9a0'):F(j)%3===0?wood:pine)
 }
 function sack(u,v){
  [u,v]=hold(u,v,4);
  stamp(u,v,0,e=>{
   for(let j=0;j<10;j++){const r=[4,5,5,5,5,4,4,3,2,3][j];for(let i=-r;i<=r;i++)e(i,-j,abs(i)===r||j===0?wood:j===8?brass:i<-1?ivory:i<2?sand:C('#d8a56c'))}
  },4)
 }
 // 裏庭の物干し。二本の柱に染め布を並べる。
 function laundry(u,v,axis,len,p=[pal.teal,pal.red,pal.amber,pal.blue]){
  if(cut&&cut<20)return;
  const d=axis==='u'?[1,0]:[0,1];
  for(const s of [-1,1])for(let z=0;z<22;z++)stamp(u+d[0]*s*len/2,v+d[1]*s*len/2,z,e=>{e(0,0,ink);e(-1,0,pine)},3);
  for(let i=-len/2;i<=len/2;i++){
   const sag=R(2*(1-(2*i/len)**2)),k=F((i+len/2)/8),j=(i+len/2)%8,c=p[k%p.length];
   stamp(u+d[0]*i,v+d[1]*i,21-sag,e=>{
    e(0,0,C('#efe0c4'));
    if(j>=1&&j<7&&k<F(len/8)){const h=9+(k%2)*3;for(let y=1;y<h;y++)e(0,y,y===1?c[5]:y===h-1?c[1]:j===1||j===6?c[2]:k%3===2&&y%3===0?white:c[4])}
   },3)
  }
 }
 function flag(u,v,z,p=pal.red,h=16){
  if(!cut)mark('flag',u,v,z,{h,p})
 }
 function finial(u,v,z){
  stamp(u,v,z,e=>{for(let j=0;j<8;j++)e(0,-j,j<5?wood:gold);for(const [i,j] of [[-1,-6],[1,-6],[0,-9],[0,-10]])e(i,j,gold);e(0,-7,light)},4)
 }

 // ---- 仕上げ。奥の物との段差を暗くし、外周を1pxの輪郭で囲む。
 function finish(){
  const l=max(1,x0-1),r=min(W-2,x1+1),t=max(1,y0-1),b=min(H-2,y1+1);
  if(l>r)return null;
  const w=r-l+1,h=b-t+1,out=new Uint32Array(w*h);
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
   const k=y*W+x,c=col[k];
   let n=c;
   if(!c){
    if(col[k-1]||col[k+1]||col[k-W]||col[k+W])n=ink;
   }else if(c>>>24!==254){
    // 手前の面との奥行きの差が大きい所だけを一段暗くする。
    const d=dep[k]+13;
    if(col[k-1]&&dep[k-1]>d||col[k+1]&&dep[k+1]>d||col[k+W]&&dep[k+W]>d+2)n=mix(c,ink,.62);
    else if(col[k-W]&&dep[k-W]>d+8)n=mix(c,ink,.38)
   }
   out[(y-t)*w+x-l]=n
  }
  return {w,h,ox:OX-l,oy:OY-t,px:out,marks:marks.slice()}
 }
 // model(kit, style) を向き q で焼く。low なら低層表示。
 function bake(model,{view=0,night=false,flatten=false,style=0,salt=1,W=0,D=0}={}){
  room=W?[D*8,W*8]:null;
  q=view&3;lit=night;low=flatten;cut=flatten?11:0;seed=salt*97+style*13+7;
  clear();model(api,style);
  const s=finish();cut=0;low=false;return s
 }
 const api={C,P,pal,stones,boards,tex,tiles,thatch,stripes,glow,mix,hash,box,block,face,gable,hip,dormer,chimney,drum,disc,cone,
  slope,vface,flat,stamp,vox,prop,mark,bush,pot,keg,crate,sack,laundry,flag,finial,spin,seen,lee,
  ink,slate,gray,stone,white,wood,oak,pine,sand,ivory,gold,brass,light,bark,
  get lit(){return lit},get low(){return low},get q(){return q}};
 return {bake,api,pal,C,mix}
})();
