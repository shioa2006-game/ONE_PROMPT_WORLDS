/* 絵の用意。建物（Kit の部品表）と家具（本編の絵）を、同じ形式の一枚絵にそろえて保管する。
   素の絵：    種類・配色・見える向き・灯りの有無・通常／低層 ごとに一枚。
   色をつけた絵：素の絵 × 時間帯 × 明るさの段（夜だけ4段）。
   夜は毎フレーム全体へ色を重ねず、色を変えた絵をそのまま置く。 */
const Art=(()=>{
 'use strict';
 const {floor:F,round:R,min,max,abs,sin,cos,sqrt}=Math;
 const raw=new Map(),C=Kit.C;let bytes=0,rawBytes=0,count=0,bakeMs=0;
 const small=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const sheet=Ground.sheet;
 function canvas(px,w,h){
  const c=small(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer,px.byteOffset,w*h*4),w,h),0,0);
  bytes+=w*h*4;count++;return c
 }
 // 余白を落として {w,h,ox,oy,px} にする。
 function crop(img,ox,oy){
  const W=img.width,H=img.height,p=new Uint32Array(img.getContext('2d').getImageData(0,0,W,H).data.buffer);
  let l=W,r=0,t=H,b=0;
  for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++)if(p[k]>>>24){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}
  if(l>r)return {w:1,h:1,ox:0,oy:0,px:new Uint32Array(1),marks:[]};
  const w=r-l+1,h=b-t+1,px=new Uint32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)px[y*w+x]=p[(y+t)*W+x+l];
  return {w,h,ox:ox-l,oy:oy-t,px,marks:[]}
 }
 // 灯りを持つ家具の、炎や灯の画素だけを夜の色変換から外す。
 function ember(s){for(let k=0;k<s.px.length;k++){const c=s.px[k];if(c>>>24===255&&(c&255)>=0xf0&&(c>>8&255)>=0xb0&&(c>>16&255)<0xd0)s.px[k]=((c&0xffffff)|0xfe000000)>>>0}return s}

 const LIGHTS={lamp:[[0,-22,22,54]],lantern:[[0,-6,6,34]],hearth:[[0,-8,6,62]],fire:[[0,-6,6,60]],royal:[[0,-14,10,40]],crew:[[0,-12,10,32]],guest:[[0,-12,10,34]],wagon:[[0,-12,12,30]],desk:[[0,-14,12,30]],sawmill:[[0,-14,12,30]]};
 // 低層表示の対象。背の低い小物は、低層表示でもそのまま見せる。
 const canLow=c=>!!(c.kit?c.h>=40&&c.cat!=='景観'||c.k==='statue':c.tall);
 function furniture(k,s,q,lit,phase,low){
  const c=Specs.of[k];
  // q は画面で見た正面の向き。家具の保存向き r に読み替える。
  const r=c.across?(c.turns===2?(q&1)^1:q^1):c.turns===1?0:q,flip=!!(r&1);
  const img=sheet(128,128,64,96,g=>{
   Ink.set(82);
   if(Props.has(k))Props.draw(g,k,s,flip,lit,phase/6,r>=2);
   else if(k==='hitch')Caravan.hitch(g,flip);
   else if(c.seat)Seats.draw(g,c.art||k,s,r,null,0);
   else if(k==='rock')Meadow.rock(0,0,1);
   else if(k==='pine')Meadow.pine(0,0,s?1.02:.84);
   else if(k==='tree')Meadow.tree(0,0,1,s);
   else if(k==='fruit'){
    Meadow.tree(0,0,.8,0);
    for(const [x,y] of [[-7,-29],[3,-33],[9,-26],[-2,-24],[11,-20],[-11,-21],[4,-18],[-3,-35]]){Ink.oval(x,y,2,2,'#7b2a38');Ink.oval(x,y,1,1,s?'#ffb733':'#ee4b3c');Ink.dot(x-1,y-1,'#fff1c0')}
   }
   else if(k==='lamp'||k==='fence'){
    g.drawImage(Meadow.sprite(k,0,flip?10:5,0,lit?1:0),-41,-114);
    if(k==='lamp'){
     // 本編と同じ、柱の付け足し。
     const {rect,line}=Ink;
     rect(-4,-26,8,1,'#b06b33');rect(0,-24,1,6,'#a65b2c');rect(-3,-21,7,1,'#db8042');
     for(const u of [-1,1])line(u*5,-17,0,-11,'#563237');
     rect(-2,-16,1,11,'#e9a04d');rect(-3,-5,6,1,'#ffc577')
    }
   }else Furnish.draw(g,k,s,flip,lit?1:0,r>1)
  });
  if(low&&c.tall)return stump(k,s);
  const o=crop(img,64,96);
  if(lit&&LIGHTS[k]){ember(o);for(const [x,y,z,r] of LIGHTS[k])o.marks.push({kind:'lamp',x,y,z,r})}
  if(k==='hearth'||k==='fire')o.marks.push({kind:'smoke',x:0,y:k==='fire'?-14:-30,z:20,thin:true});
  return o
 }
 // 木の低層表示。切り株と、枝の広がりを示す点線の輪。
 function stump(k,s){
  const r=k==='pine'?11:k==='fruit'?15:18;
  return crop(sheet(64,48,32,30,()=>{
   const {rect,oval,dot}=Ink;
   for(let a=0;a<48;a++){const x=R(cos(a*Math.PI/24)*r),y=R(sin(a*Math.PI/24)*r/2);if(a%3)rect(x,y,1,1,a%3===1?'#2f7a4a':s===2?'#ff89a2':'#aede4a')}
   oval(1,1,6,2,'#2c5a3f');rect(-4,-8,9,9,'#422b3c');rect(-3,-7,7,8,'#743c32');rect(-3,-7,3,8,'#b86b3d');
   oval(0,-8,4,2,'#422b3c');oval(0,-8,3,1,'#ffd9a0');dot(0,-8,'#b86b3d');rect(-6,0,3,2,'#74b83f');rect(4,-1,3,2,'#42994b')
  }),32,30)
 }
 // 素の絵を得る。
 function base(k,s,q,lit,low,phase=0){
  const c=Specs.of[k],code=[k,s,c.kit&&c.turns===1?0:q,+lit,+low,phase].join('/');
  let e=raw.get(code);
  if(!e){
   const t0=performance.now();
   e=c.kit?Kit.bake(c.draw,{view:c.turns===1?0:q,night:lit,flatten:low,style:s,W:c.W,D:c.D}):furniture(k,s,q,lit,phase,low);
   e.toned=new Map();e.used=0;raw.set(code,e);rawBytes+=e.px.length*4;bakeMs+=performance.now()-t0
  }
  return e
 }
 // 時間帯と明るさの段に合わせた Canvas。
 function tint(e,time,level){
  const n=time==='night'?'n'+level:time;
  let c=e.toned.get(n);
  if(!c){
   let px=e.px;
   {
   // 昼も、自ら光る印（α=254）を普通の不透明へ戻す。
    px=new Uint32Array(e.px.length);const f=Ground.toner(time,level);
    for(let k=0;k<px.length;k++){const a=e.px[k];if(a>>>24)px[k]=a>>>24>200?f(a):a}
   }
   c=canvas(px,e.w,e.h);e.toned.set(n,c)
  }
  return c
 }
 // 輪郭だけの絵。透かした建物の外形を残すのに使う。
 function rim(e,time,level){
  const n='rim'+(time==='night'?level:time);let c=e.toned.get(n);
  if(!c){
   const {w,h,px}=e,o=new Uint32Array(w*h);
   for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
    if(!(px[k]>>>24))continue;
    if(x&&x<w-1&&y&&y<h-1&&px[k-1]>>>24&&px[k+1]>>>24&&px[k-w]>>>24&&px[k+w]>>>24)continue;
    o[k]=Ground.toner(time,level)(px[k])
   }
   c=canvas(o,w,h);e.toned.set(n,c)
  }
  return c
 }
 // 影絵。建物の裏に隠れた人の居場所を示す。
 function shadeOf(img,color){
  const code=color;let m=img.shades??=new Map(),c=m.get(code);
  if(!c){c=small(img.width,img.height);const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);bytes+=c.width*c.height*4;m.set(code,c)}
  return c
 }
 // すでにある Canvas（人物のコマ）の色を時間帯に合わせる。
 const tinted=new Set();
 function tone(img,time,level){
  if(time==='noon')return img;
  const n=time==='night'?'n'+level:time,m=img.toned??=new Map();let c=m.get(n);
  if(!c){
   const raw=img.raw??=new Uint32Array(img.getContext('2d').getImageData(0,0,img.width,img.height).data.buffer),p=new Uint32Array(raw.length),f=Ground.toner(time,level);
   for(let k=0;k<p.length;k++)p[k]=raw[k]>>>24>200?f((raw[k]|0xff000000)>>>0):raw[k];
   c=canvas(p,img.width,img.height);m.set(n,c);tinted.add(img)
  }
  return c
 }
 // 人物などの Canvas の、不透明な画素の表。人を選ぶとき、絵の形で判定するのに使う。
 const maskOf=img=>img.mask??=new Uint8Array(new Uint32Array(img.getContext('2d').getImageData(0,0,img.width,img.height).data.buffer).map(c=>c>>>24>100?1:0));
 const solidAt=(e,x,y)=>{x+=e.ox;y+=e.oy;return x>=0&&y>=0&&x<e.w&&y<e.h&&e.px[y*e.w+x]>>>24>100};

 // ---- 風車の羽根。向きと8コマ。
 const blades=new Map();
 function sail(q,n){const k=q+'/'+n;let e=blades.get(k);if(!e){e=Buildings.sails(q,n);e.toned=new Map();blades.set(k,e)}return e}
 // ---- 旗。画面では常に右へなびく。
 const flags=new Map();
 function flag(p,n,h){
  const code=p[2]+'/'+n+'/'+h;let e=flags.get(code);
  if(!e){
   const w=16,H=h+4,px=new Uint32Array(w*H),set=(x,y,c)=>{if(x>=0&&y>=0&&x<w&&y<H)px[y*w+x]=c};
   for(let y=0;y<H;y++)set(1,y,C(y?'#743c32':'#ffce50'));set(2,0,C('#ffce50'));set(0,0,C('#ffce50'));
   for(let x=0;x<12;x++){
    const d=R(sin(n*Math.PI/4-x*.62)*min(1.6,x*.28)),half=x>8?x-8:0;
    for(let y=0;y<8;y++){if(x>8&&abs(y-3.5)<half*.9)continue;set(2+x,2+y+d,y===0||y===7?p[1]:x>3&&x<7&&y>2&&y<5?C('#ffce50'):p[(sin(n*Math.PI/4-x*.62)>.2?4:3)])}
   }
   // 暗い縁取り。明るい屋根や帆の前でも読めるようにする。
   const w2=w+2,h2=H+2,out=new Uint32Array(w2*h2),ink=C('#422b3c');
   for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){
    const at=(a,b)=>a>0&&b>0&&a<=w&&b<=H?px[(b-1)*w+a-1]:0;
    out[y*w2+x]=at(x,y)||(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)?ink:0)
   }
   e={w:w2,h:h2,ox:2,oy:H+1,px:out,marks:[],toned:new Map()};flags.set(code,e)
  }
  return e
 }

 // ---- 座っている人。椅子とは別の絵にして、椅子 → 奥の人 → 手前の人 → 背もたれ の順に重ねる。
 // 人の絵は椅子の種類や隣の人によらないので、並んだ席でも絵の数は増えない。12コマで一巡する。
 // face は隣を向くときの上体の向き、nod はうなずき、low は腰を下ろす途中（0 立つ〜4 座る）。
 const seated=new Map(),SW=48,SH=52;
 // 何も持たずに座っている人は、息づかいとまばたきしか動かない（cast.js の 'seated' と同じ式）。12コマのうち同じ形のコマは、一枚を使い回す。
 const calm=[];
 const same=(who,frame)=>(calm[who]??=Array.from({length:12},(_,f)=>{const n=t=>(t+=who*.7,F(t*1.8)%2+(t%3.9>3.76?2:0));let k=0;while(n(k/5)!==n(f/5))k++;return k}))[frame];
 function sit(q,who,frame,bowl,face='',nod=0,low=4){
  if(!bowl)frame=same(who,frame);
  const r=q^1,code=[r,who,frame,+bowl,face,nod,low].join('/');let c=seated.get(code);
  if(!c){
   if(seated.size>900){for(const [k,e] of seated){drop(e,()=>true);bytes-=SW*SH*4;tinted.delete(e);seated.delete(k);if(seated.size<450)break}}
   // 夜の色へ変えるとき画素を読むので、読み取り向きの Canvas に描く。
   c=small(SW,SH);const g=c.getContext('2d',{willReadFrequently:true});g.translate(24,42);
   Ink.sheet(1,1,0,0,()=>{Ink.use(g);Seats.person(g,r,who,frame/5,bowl,face,nod,low/4)});seated.set(code,c);bytes+=SW*SH*4
  }
  return c
 }
 // 後ろから見た椅子の背もたれ。座った人の上に重ねる。
 const backs=new Map();
 function back(k,s,q){
  const c=Specs.of[k],r=q^1;if(r<2||k==='log'||k==='logbench')return null;
  const code=[k,s,q].join('/');let e=backs.get(code);
  if(!e){e=crop(sheet(64,64,32,44,g=>Furnish.draw(g,c.art||k,s,!!(r&1),0,true,true)),32,44);e.toned=new Map();backs.set(code,e)}
  return e
 }
 // ---- 橋の欄干。1マスぶん。axis 0 は画面右下がり、1 は左下がり。
 const rails=new Map();
 function rail(type,axis){
  const code=type+'/'+axis;let e=rails.get(code);
  if(!e){
   e=crop(sheet(48,48,24,32,()=>{
    const {rect,dot}=Ink,sx=axis?-1:1;
    const put=(u,h,w,c)=>rect(sx>0?u:-u-w+1,F(u/2)-h,w,1,c);
    if(axis===2){
     if(type===6){rect(-2,-13,5,15,'#542e35');rect(-1,-13,3,14,'#8c4832');rect(-1,-13,1,13,'#e68e41');rect(-2,-14,5,2,'#ffe093');dot(0,-15,'#fff8cd');rect(-1,-6,3,2,'#ffe27a')}
     else{rect(-3,-14,7,16,'#5f5264');rect(-2,-13,3,14,'#d8cbba');rect(1,-13,2,14,'#94858c');rect(-3,-16,7,3,'#6b5c66');rect(-2,-16,5,2,'#fff4e0')}
    }else if(type===6){
     for(let u=-8;u<8;u++){
      for(const [h,c] of [[2,'#542e35'],[3,'#f2a84d'],[4,'#542e35'],[7,'#542e35'],[8,'#8c4832'],[9,'#e68e41'],[10,'#ffe093'],[11,'#542e35']])put(u,h,1,c)
     }
     for(const u of [-8]){const x=sx*u,y=F(u/2);rect(x-2,y-13,5,15,'#542e35');rect(x-1,y-13,3,14,'#8c4832');rect(x-1,y-13,1,13,'#e68e41');rect(x-2,y-14,5,2,'#ffe093');dot(x,y-15,'#fff8cd');rect(x-1,y-6,3,2,'#ffe27a')}
    }else{
     for(let u=-8;u<8;u++)for(let h=-1;h<=11;h++){
      const row=F(h/4),j=(u+8+(row&1)*4)%8===0||h%4===0;
      put(u,h,1,h===11?'#fff4e0':h===10?'#e9dcc8':h===9?'#7a6670':h<0?'#6b5c66':j?(axis?'#8a7d84':'#5f5264'):axis?((u*7+row*3)%5?'#c2b4a8':'#d2c5b6'):((u*7+row*3)%5?'#94858c':'#a3949a'))
     }
     const x=-8*sx,y=-4;rect(x-3,y-14,7,16,'#5f5264');rect(x-2,y-13,3,14,'#d8cbba');rect(x+1,y-13,2,14,'#94858c');rect(x-3,y-16,7,3,'#6b5c66');rect(x-2,y-16,5,2,'#fff4e0')
    }
   }),24,32);
   e.toned=new Map();rails.set(code,e)
  }
  return e
 }
 function drop(e,test){for(const [n,c] of e.toned||[])if(test(n)){bytes-=c.width*c.height*4;count--;e.toned.delete(n)}}
 function forget(time){
  // 使わなくなった時間帯の色つき絵を捨てる。
  const keep=time==='night'?/^(n|rim\d)/:new RegExp('^(rim)?'+time+'$');
  const sweep=e=>drop(e,n=>!keep.test(n));
  for(const e of tinted){sweep(e);if(!e.toned.size)tinted.delete(e)}
  for(const e of raw.values())sweep(e);for(const e of blades.values())sweep(e);for(const e of flags.values())sweep(e);for(const e of rails.values())sweep(e);for(const e of backs.values())sweep(e)
 }
 // 作った絵をすべて捨て、起動直後と同じ状態にする。計測を、それまでの操作に左右されずに始めるため。
 function reset(){
  forget('');for(const c of seated.keys())bytes-=SW*SH*4;
  for(const m of [raw,seated,backs,blades,flags,rails])m.clear();rawBytes=0
 }
 return {canLow,maskOf,reset,base,tint,tone,rim,shadeOf,solidAt,sail,flag,sit,back,rail,forget,small,
  get bytes(){return bytes+rawBytes},get seats(){return seated.size},get count(){return count},get kinds(){return raw.size},get bakeMs(){return bakeMs}}
})();
