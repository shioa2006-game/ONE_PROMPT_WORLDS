// 地面から順に影・足元・夜の灯り・選択を重ねる。倍率を変えても原画の単位は同じ。
const Scene=(()=>{
 const {rect,oval,dot,diamond,star,edge,sheet,use,line,R,F,min,max,abs,sin,cos,set,int}=Ink;
 const {seat,tent,area,pos,key,door,chef,I,J,point}=Ground;
 const memo=new Map(),alpha=new WeakMap();
 const height={royal:80,crew:52,wagon:50,hitch:29,desk:30,hearth:44,guest:46,guide:34,flag:60,log:16,
  chair:21,bench:25,table:22,crate:15,barrel:16,tree:56,hedge:20,parasol:41,sign:27,flower:16,pot:18,lamp:32,rock:10,fence:16,path:10,
  fire:24,lantern:22,folding:16,plank:18,logbench:16,sawmill:52};
 // 野草は地表にだけ咲く。花壇のように土地を占有したり、代金がついたりしない。
 const wilds=Ground.wildflowers;
 function wildflowers(g,s,b,visible){
  for(const p of wilds){
   if(!visible(p.x,p.y)||!Wilds.blooming(s,b,p))continue;
   const variant=p.id%7,tag='wild'+variant;
   if(!memo.has(tag))memo.set(tag,sheet(26,20,13,12,()=>{
    set(745+variant);oval(0,1,9,4,'#3f762c44');
    Meadow.flowers(0,0,6,Meadow.petal[variant%4]);
    Meadow.flowers(1,0,2,Meadow.petal[3])
   }));
   g.drawImage(memo.get(tag),p.x-13,p.y-12)
  }
 }
 // 伐った跡。年輪の見える切り株と木屑。数日で草に戻る。
 function stumps(g,s,visible){
  if(!memo.has('stump'))memo.set('stump',sheet(26,20,13,13,()=>{
   set(77);oval(0,1,8,4,'#3f2b2a44');
   oval(0,0,6,3,'#422b3c');rect(-6,-4,13,4,'#422b3c');rect(-5,-4,11,4,'#7d4430');rect(-5,-4,4,4,'#a65d38');
   oval(0,-4,5,2,'#422b3c');oval(0,-4,4,2,'#e9b277');oval(0,-4,2,1,'#c98a52');dot(0,-4,'#8b5233');
   for(const [x,y] of [[-9,2],[8,1],[6,4],[-4,4]])rect(x,y,2,1,'#e8b06e')
  }));
  for(const z of s.stumps||[]){
   const {x,y}=point(z.i,z.j);
   if(visible(x,y))g.drawImage(memo.get('stump'),x-13,y-13)
  }
 }
 // 開拓の印。木と岩には赤い紐、野花には小さな籠の目印。作業中は手の動きに合わせて揺れる。
 function flags(g,s,b,t,visible){
  for(const m of s.marks){
   const x=Wilds.target({s,b},m);if(!x)continue;
   const at=m.kind==='bloom'?point(x.i,x.j):{x:x.x,y:x.y};
   if(!visible(at.x,at.y))continue;
   const busy=s.roster.some(f=>f.mark===m.id&&f.markKind===m.kind&&Wilds.tasks.includes(f.task));
   const top=m.kind==='tree'?-30:m.kind==='rock'?-16:-12,bob=R(sin(t*6+m.id)*(busy?2:1));
   const px=R(at.x),py=R(at.y+top+bob);
   rect(px-1,py,3,9,'#422b3c');rect(px,py+1,1,8,'#e8b06e');
   rect(px+1,py,7,5,'#422b3c');rect(px+1,py+1,6,3,m.kind==='bloom'?'#e05f8b':'#e24a3a');
   rect(px+2,py+1,4,1,m.kind==='bloom'?'#ffb4c6':'#ff9f62');
   if(busy)star(px+9,py-2,1+((t*6|0)%2),'#fff1a2')
  }
 }
 // 範囲指定の矩形。格子に沿って菱形の帯で描く。
 function region(g,h,c){
  const i0=min(I(h.a),I(h.b)),i1=max(I(h.a),I(h.b)),j0=min(J(h.a),J(h.b)),j1=max(J(h.a),J(h.b));
  const a=point(i0-.5,j0-.5),b=point(i1+.5,j0-.5),d=point(i1+.5,j1+.5),e=point(i0-.5,j1+.5);
  g.save();g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(d.x,d.y);g.lineTo(e.x,e.y);g.closePath();
  g.fillStyle=h.off?'#ff8a6a33':'#ffe08a2e';g.fill();
  g.setLineDash([4,3]);g.lineWidth=1.5;g.strokeStyle=h.off?'#ffc2a6':'#fff2ac';g.stroke();g.restore()
 }
 // 採れた素材。小さな絵に数を添えて浮かせる。
 function gains(g,a,u){
  const list=Object.entries(a.gain).filter(([,n])=>n),x0=R(a.x-list.length*13),y=R(a.y-38-u*22);
  g.globalAlpha=clamp((1-u)*3.5);
  list.forEach(([k,n],i)=>{
   const x=x0+i*26;
   if(!memo.has('g:'+k)){
    const img=Ink.canvas(16,16);Glyphs.paint(img,k);memo.set('g:'+k,img)
   }
   g.drawImage(memo.get('g:'+k),x-8,y-12);
   g.font='bold 11px Georgia';g.lineWidth=2;g.strokeStyle='#472c28';g.fillStyle='#e9ffd2';
   g.strokeText('+'+n,x+8,y);g.fillText('+'+n,x+8,y)
  });
  g.globalAlpha=1
 }
 function paving(s,n){
  set(711+n*37);const pal=[['#a47347','#cf9253','#e4ac66','#ffd38a'],['#7c6253','#998c78','#bdb59b','#ede2b5'],['#9b5b40','#ad6b45','#c47d4e','#eeae67']][s];
  diamond(0,0,16,8,pal[1]);
  for(let i=-8;i<8;i+=4)for(let j=-8;j<8;j+=4){
   const x=i-j,y=(i+j)/2+2;diamond(x,y,4,2,pal[s===0?2:int(1,2)]);
   rect(x-2,y-2,4,1,pal[3]);dot(x+2,y,pal[1])
  }
  for(let i=0;i<11;i++)rect(int(-6,6),int(-3,3),int(1,3),1,pal[int(0,3)])
 }
 // 幕の染めは原画の6階調を保ち、布だけを染め替える。
 const cloth={
  royal:['2b3460','344483','3e60a9','4e82cb','71b7e6','a8f3ff'],
  crew:['243d55','195565','1b787e','239590','53cab1','acf0bd'],
  wine:['612851','942c51','be3b4c','ea5047','ff8356','ffd585'],
  pine:['243b48','1b514f','197565','319c76','79cb8b','d0ed9c'],
  plum:['47295e','683983','9451a2','b473cb','e09de2','ffe2e0']
 };
 function dye(img,k,s){
  const from=cloth[k].map(c=>parseInt(c,16));
  const to=cloth[s===1?'wine':k==='royal'?'pine':'plum'].map(c=>parseInt(c,16));
  const ctx=img.getContext('2d'),data=ctx.getImageData(0,0,img.width,img.height),px=data.data;
  for(let i=0;i<px.length;i+=4){
   const n=from.indexOf(px[i]*65536+px[i+1]*256+px[i+2]);
   if(n<0)continue;
   px[i]=to[n]>>16;px[i+1]=(to[n]>>8)&255;px[i+2]=to[n]&255
  }
  ctx.putImageData(data,0,0)
 }
 // 一泊を見送った朝から、領主の天幕の前に三角旗を渡す。
 function welcome(g,x,y,t){
  const thread='#744032';
  for(const d of [-1,1]){
   const post=x+38*d;
   rect(post-1,y-22,3,28,'#4d3034');rect(post,y-21,1,26,'#df9554');
   diamond(post,y-22,3,4,'#8f4b2e');diamond(post,y-23,2,3,'#ffd355');dot(post,y-24,'#fff8d7');
   line(post,y-20,x+30*d,y-18,thread);line(x+30*d,y-18,x+15*d,y-21,thread);
   const colors=['#e24c46','#ffe18a','#19aa9c','#ea6b48'];
   for(let i=0;i<4;i++){
    const a=x+d*(18+i*5),b=y-20+R(2.3*sin(i*.85)),f=R(sin(4*t+i+d));
    rect(a-2,b-1,5,2,'#733c42');rect(a-2,b,5,2,colors[i]);
    rect(a-1,b+2,3,2,colors[i]);dot(a+f,b+4,colors[i]);rect(a-1,b,2,1,'#fff8be')
   }
   oval(post,y+4,6,3,'#366747');oval(post-2,y+2,4,2,'#6faf44');
   for(let a=-4;a<=4;a+=4){oval(post+a,y+2-abs(a),2,2,d>0?'#ff725d':'#fff4c2');dot(post+a,y+2-abs(a),'#ffbf3c')}
  }
 }
 function sprite(p,lit,t){
  const {k,s,r}=p,flip=!!(r%2);
  const phase=k==='hearth'||k==='flag'?F(t*12)%24:k==='path'?(p.i+p.j*3)&7:0;
  const code=[k,s,r,+lit,phase].join(':');
  if(!memo.has(code)){
   const img=sheet(112,120,56,90,g=>{
    set(82);
    if(Props.has(k))Props.draw(g,k,s,flip,lit,phase/12,r>=2);
    else if(k==='hitch')Caravan.hitch(g,flip);
    else if(seat(k))Seats.draw(g,k,s,r,null,0);
    else if(k==='path')paving(s,phase);
    else if(k==='rock')Meadow.rock(0,0,1);
    else if(['lamp','tree','fence'].includes(k)){
     g.drawImage(Meadow.sprite(k,s,flip?10:5,0,0),-41,-114);
     if(k==='lamp'){
      rect(-4,-26,8,1,'#b06b33');rect(0,-24,1,6,'#a65b2c');rect(-3,-21,7,1,'#db8042');
      for(const u of [-1,1])line(u*5,-17,0,-11,'#563237');
      rect(-2,-16,1,11,'#e9a04d');rect(-3,-5,6,1,'#ffc577')
     }
    }else Furnish.draw(g,k,s,flip,lit,r>1)
   });
   if(cloth[k]&&s)dye(img,k,s);
   memo.set(code,img)
  }
  return memo.get(code)
 }
 function icon(canvas,k,s=0,r=0){
  const g=canvas.getContext('2d');use(g);const w=canvas.width,h=canvas.height;
  g.clearRect(0,0,w,h);
  const low=tent(k)?19:k==='sawmill'?24:13,scale=min(3,(h-3)/(height[k]+low),(w-2)/(k==='royal'||k==='sawmill'?88:tent(k)||k==='wagon'?74:k==='tree'?60:k==='desk'?58:44));
  g.save();g.translate(R(w/2),R((h+scale*(height[k]-low))/2));g.scale(scale,scale);
  g.drawImage(sprite({k,s,r,i:0,j:0},false,0),-56,-90);g.restore()
 }
 function pick(e,x,y){
  for(let n=e.hits.length-1;n>=0;n--){
   if(e.hits[n].rail||e.hits[n].hidden)continue;
   const {p,f,img,u,v}=e.hits[n],dx=F(x-u),dy=F(y-v);
   if(f){
    if(f.who===8&&abs(dx)<21&&dy<6&&dy>=-39)return {f};
    const tx=dx-(e.hits[n].dx||0),ty=dy-(e.hits[n].dy||0);
    if(abs(tx)<9&&ty<=1&&ty>=-25)return {f};
   }else if(abs(dx)<55&&dy>=-89&&dy<29){
    if(!alpha.has(img))alpha.set(img,img.getContext('2d').getImageData(0,0,112,120).data);
    if(alpha.get(img)[((dy+90)*112+dx+56)*4+3]>75)return {p}
   }
  }
  return {}
 }
 // 営業の結果を、今の建築物から独立して実際に通ったマスに描く。
 function visitMap(g,counts,c){
  use(g);
  g.save();
  rect(c.l,c.top,c.w,c.h,'#092f3d5e');
  for(const [cell,n] of Object.entries(counts.steps)){
   const {x,y}=pos(+cell);
   if(x<c.l-20||x>c.l+c.w+20||y<c.top-10||y>c.top+c.h+10)continue;
   const d=n<2?4:n<4?7:n<8?10:14;
   diamond(x,y,d+1,R(d/2)+1,'#0d3e4a9e');
   diamond(x,y,d,R(d/2),n<2?'#bcfff1b8':n<4?'#75fbdac9':n<8?'#44e1becf':'#1ccbd6e0');
   diamond(x,y,2,1,'#fff8d3')
  }
  g.restore()
 }
 function labels(g,counts){
  g.save();
  // 札は足元の下へ出し、着席中の顔を残す。
  for(const [cell,n] of Object.entries(counts.bowls)){
   const {x,y}=pos(+cell),width=n>9?11:8;
   rect(x-1,y+1,3,9,'#512d29');rect(x,y+1,1,10,'#ffdb75');
   diamond(x,y+1,3,2,'#fff3ba');
   rect(x-width,y+8,width*2,13,'#522f27');
   rect(x-width+1,y+9,width*2-2,11,'#ffe49a');
   g.font='bold 10px Arial';g.fillStyle='#462b22';g.textAlign='center';g.fillText(n,x,y+18)
  }
  g.restore()
 }
 // 置いた物の素材ごとの粒の色。木くず・布の綿毛・石の粉・葉と花びら・土ぼこり。
 function debris(k){
  return ['royal','crew','guest','parasol','flag'].includes(k)?['#fff4dc','#f2d39f']:
   ['fire','hearth','pot'].includes(k)?['#c9c2b4','#8e877c']:['flower','hedge','tree'].includes(k)?['#a6e27f','#ffc8dc']:
   k==='path'?['#c49a68','#8f6b45']:['#d29a5c','#f3d29a']
 }
 function highlight(p,fill,stroke){
  for(const a of area(p)){
   if(a<0)continue;const {x,y}=pos(a);
   diamond(x,y,16,8,fill);edge(x,y,16,8,stroke)
  }
 }
 function trail(a,b){
  const start=pos(a),end=pos(b);
  for(let u=0;u<1;u+=.5){
   const x=R(start.x+(end.x-start.x)*u),y=R(start.y+(end.y-start.y)*u);
   diamond(x,y,3,2,'#204043ba');diamond(x,y,2,1,'#ffea99')
  }
 }
 // 屋根や背もたれより手前に重ねる。矢印の方向と経路の起点は同じ辺から求める。
 function mark(b,p,connected=a=>b.reach(a)){
  if(Ground.turns(p.k)!==4)return;
  const d=Ground.front(p);
  const marker=(dir,kind)=>{
   const [i,j]=Ground.outside(p,dir),a=key(i,j);
   const {x,y}=point(i,j),dx=dir===0||dir===3?1:-1,dy=dir<2?1:-1;
   const open=a>=0&&connected(a);
   if(kind==='access'){
    diamond(x,y,5,3,'#243537');diamond(x,y,3,2,open?'#91ffd2':'#ff7963');return
   }
   const color=kind==='face'?'#fff3ba':!open?'#ff8060':kind==='cook'?'#ffdb56':'#81ffce';
   diamond(x,y,12,7,'#283337');diamond(x,y,10,6,color);
   const ink='#234146';
   if(!open&&kind!=='face'){
    line(x-3,y-2,x+3,y+2,ink,2,1);line(x+3,y-2,x-3,y+2,ink,2,1)
   }else{
    // 斜めの軸を先に、矢尻の二辺を直角に打つ。左右上下で同じ太さを保つ。
    for(let u=-3;u<=2;u++)for(let v=0;v<2;v++){
     dot(x+dx*u,y+dy*(R(u*.75)-v),ink);
     dot(x+dx*(u+1),y+dy*R(u*.75),ink)
    }
    for(let u=-1;u<=3;u++)for(let v=0;v<2;v++){
     dot(x+dx*(3-v),y+dy*(u-1),ink);
     dot(x+dx*u,y+dy*(2-v),ink)
    }
   }
  };
  if(seat(p.k)){
   for(const offset of [1,3])marker((d+offset)%4,'access');
   // 正面が卓でも両脇から座れる。向きと通路を別の印で示す。
   marker(d,'face');
   const {x,y}=point(...Ground.outside(p,d));
   diamond(x,y+7,4,2,connected(door(p))?'#91ffd2':'#ff7963')
  }else marker(d,['sign','guide'].includes(p.k)?'face':'entrance');
  if(p.k==='hearth')marker(d^1,'cook')
 }
 function glow(g,x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,c);a.addColorStop(1,'#ef732200');
  rect(x-r,y-r,2*r,2*r,a)
 }
 // 初夜の光は外側を藍色に落とし、火の周りにだけ琥珀色を残す。
 // 鍋の湯気と火の粉は実時間。停止中も商い・足取りの時計には触れない。
 function firelight(g,c,fire,t,hits){
  const {x,y}=fire;
  const shade=g.createRadialGradient(x,y-10,26,x,y-10,max(102,min(c.w*.46,c.h)));
  shade.addColorStop(0,'#211e4b00');shade.addColorStop(.45,'#1a194e46');shade.addColorStop(1,'#0d113ac4');
  rect(c.l,c.top,c.w,c.h,shade);
  const flicker=sin(t*8)*.5+cos(t*5)*.28+sin(t*13)*.22;
  g.globalCompositeOperation='screen';
  glow(g,x,y-2,76+flicker*4,'#ff782328');
  glow(g,x,y,21+flicker*3,'#ff651462');
  // 火明かりの縁から草むらへ。ときどき、蛍が瞬く。
  for(let i=0;i<19;i++){
   const a=R(x+cos(i*2.4)*(67+i%5*14)+sin(t+i)*6);
   const b=R(y-8+sin(i*2.4)*(39+i%3*15)+cos(t*1.3+i)*4);
   const flash=sin(t*1.7+i*8);
   if(flash<0)continue;
   g.globalAlpha=flash;
   glow(g,a,b,8,'#ffd2418c');
   star(a,b,flash>.95?1:0,'#ffef84')
  }
  for(let i=0;i<18;i++){
   const u=(t*(.29+.04*(i%4))+i*.618)%1;
   const a=R(x+(i%2?1:-1)*(11+sin(i*11)*5)+u*(9+sin(i+t*3)*13));
   const b=R(y-4-u*(38+i%5*8));
   if(hits.some(h=>h.f&&abs(a-h.u)<10&&abs(b-h.v+16)<12))continue;
   g.globalAlpha=clamp((1-u)*4)*(.82+.17*sin(t*9+i));
   glow(g,a,b,4,'#ff6033a8');
   rect(a,b,1,u<.54?2:1,u<.6?'#ffec89':'#ff9a44')
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
 }
 function covers(p,q){
  if(!q||q===p)return false;
  const w=p.k==='tree'?24:p.k==='royal'?45:tent(p.k)||p.k==='wagon'?36:18;
  return abs(p.x-q.x)<w+4&&p.y-q.y>=0&&p.y-q.y<height[p.k]+7
 }
 function shadow(g,x,y,w,sunset){
  g.save();g.translate(R(x),R(y));g.transform(1,0,sunset*.92,1+sunset,0,0);
  oval(3+R(w*sunset*.35),1,w,R(w*.38),'#23344154');g.restore()
 }
 // 透過はゲーム内時刻に依存させない。カーソルが境界を横切る間は少し待ってから戻す。
 const fading=new WeakMap(),rims=new WeakMap();
 // 木の葉と屋根の外周だけは元の色を薄く残し、夜の灯りに溶け込むのを防ぐ。
 function rim(img){
  if(!rims.has(img)){
   const w=img.width,h=img.height,outline=Ink.canvas(w,h);
   const data=img.getContext('2d').getImageData(0,0,w,h),px=data.data,src=px.slice();
   for(let i=3;i<px.length;i+=4){
    if(src[i-4]&&src[i+4]&&src[i-4*w]&&src[i+4*w])px[i]=0
   }
   outline.getContext('2d').putImageData(data,0,0);rims.set(img,outline)
  }
  return rims.get(img)
 }
 function opacity(p,hide,now,quiet){
  let a=fading.get(p);
  if(quiet){fading.delete(p);return 1}
  if(!a){
   if(!hide)return 1;
   a={level:1,last:now,hold:now};fading.set(p,a)
  }
  if(hide)a.hold=now+100;
  const target=(hide||now<a.hold) ? .38 : 1;
  const step=min(1,(now-a.last)/165);a.last=now;
  a.level+=max(-step,min(step,target-a.level));
  if(a.level>=1&&!hide&&now>=a.hold)fading.delete(p);
  return a.level
 }
 function actor(g,hit,t){
  const {f,chair,dx,dy,posture}=hit;
  if(f.who===8){Caravan.companion(g,f,t);return}
  if(chair){
   Seats.draw(g,chair.k,chair.s,chair.r,f.who,t,posture,f.task!=='rise',dx,dy);
   return
  }
  People.draw(g,f.who,(hit.idleTime??t)+f.id*.27,hit.dir||f.dir,f.act);
  if(f.bowl){
   const d=f.dir==='left'?-5:5;
   oval(d,-8,4,2,'#542d38');oval(d,-9,4,2,'#fff5c3');oval(d,-9,3,1,'#e89437');
   dot(d,-12-R(sin(t*7)),'#fffeed')
  }
 }
 // 旅人が実際に鍋へ向かってから着席するまで、器の絵で視線を導く。
 function firstGuest(g,hit,t){
  const {f}=hit,served=f.bowl;
  const x=hit.u+(hit.dx||0),y=R(hit.v+(hit.dy||0)-40+sin(t*5)*1.3);
  const ink='#4c2b35',paper='#fff4d2';
  diamond(x,y+8,5,6,ink);oval(x,y,12,10,ink);
  diamond(x,y+8,4,4,paper);oval(x,y,11,9,paper);
  oval(x,y+2,6,4,ink);oval(x,y+2,5,3,'#be6335');
  oval(x,y,7,3,ink);oval(x,y,6,2,'#ffc566');oval(x,y,5,1,'#ee7629');
  rect(x-3,y,2,1,'#fff6b4');dot(x+1,y-1,'#569a42');
  rect(x-2,y+4,5,1,'#ffbd73');
  for(const d of [-1,1]){
   const dx=x+d*2+R(sin(t*7+d));
   rect(dx,y-6,1,2,'#b27e5c');dot(dx-1,y-7,'#d3a47b');
   if(served){star(x+d*12,y-6,3,'#ffe373');star(x+d*12,y-6,1,'#ffffff')}
  }
 }
 function heartAt(x,y){
  for(let i=0;i<8;i++){
   const r=[3,4,5,4,3,2,1,0][i];
   rect(x-r,y+i,r*2+1,1,'#802439');
   if(r>0)rect(x-r+1,y+i,r*2-1,1,i<3?'#ff9290':'#ed425b')
  }
  rect(x-1,y,3,1,'#802439');dot(x,y+1,'#802439');dot(x-2,y+1,'#fff7d0')
 }
 // 初めての精算だけ、ひと口目の喜びと銀貨の照りを実時間で見せる。
 function firstCoin(g,a,u,hits,popups,c){
  const {x,y}=a;
  const ink='#41283a',cream='#fff7bb';
  if(x<c.l-22||x>c.l+c.w+22||y<c.top||y>c.top+c.h+45)return;
  const side=a.side??=(x+55>c.l+c.w||x-55>=c.l&&hits.some(z=>z.f&&abs(z.u-x-34)<23&&abs(z.v-y+24)<22)?-1:1);
  const cx=x+side*34,cy=max(c.top+12,R(y-26-min(1,u*5)*8-u*8));
  popups.push({x:cx-10,y:cy});
  g.globalAlpha=clamp((1-u)*5);
  if(a.first.task==='eat')heartAt(x,R(y-37+sin(u*18)*1.5));
  // 金糸を縫った小さな飾り枠。
  for(const [r,color] of [[0,ink],[1,'#ffc76e'],[2,'#163c40']]){
   rect(cx-19+r,cy-7+r,39-2*r,15-2*r,color);
   rect(cx-16+r,cy-10+r,33-2*r,21-2*r,color)
  }
  oval(cx-9,cy,6,6,'#787da7');oval(cx-9,cy-1,6,5,'#fff9e8');
  oval(cx-9,cy-1,5,4,'#adc6de');diamond(cx-9,cy-1,3,4,'#7384ad');
  diamond(cx-9,cy-2,2,3,'#fff8dd');star(cx-13,cy-5,2,'#ffffff');
  g.font='bold 13px Georgia';g.fillStyle=cream;g.fillText('+'+a.value,cx-1,cy+4,15);
  for(let i=0;i<7;i++){
   const p=(i*.67+u*2)%1;
   star(cx+cos(i*2.4)*(21+p*6),cy+sin(i*2.4)*(11+p*5)-p*4,R(sin(p*3.14)*2),cream)
  }
 }
 // 記録当時の敷地を復元する。移設・撤去後の物件や選択中の道具とは独立。
 function landmark(g,m,age){
  const p=Ground.make(m.k,I(m.cell),J(m.cell),m.r),{x,y,w,h}=p;
  const corners=[point(p.i-.5,p.j-.5),point(p.i+w-.5,p.j-.5),
   point(p.i+w-.5,p.j+h-.5),point(p.i-.5,p.j+h-.5)];
  const ink='#462539',gold='#ffb859',ivory='#fff9c7';
  g.globalAlpha=clamp((5-age)*2);
  glow(g,x,y,38,'#ffb03f72');
  for(let i=0;i<4;i++){
   const a=corners[i],b=corners[(i+1)%4];
   line(a.x,a.y-1,b.x,b.y-1,ink,1,3);
   line(a.x,a.y,b.x,b.y,ivory)
  }
  for(const a of corners){
   diamond(a.x,a.y,4,3,ink);diamond(a.x,a.y,3,2,gold);dot(a.x-1,a.y-1,ivory)
  }
  const top=R(y-(p.k==='hearth'?52:41)+sin(age*4)*2);
  for(let i=y-3;i>top+12;i-=4)rect(x-1,i,2,2,ivory);
  diamond(x,y,5,3,ink);diamond(x,y,4,2,ivory);
  glow(g,x,top,24,'#ffdb698c');
  for(const [r,color] of [[0,ink],[1,gold],[3,'#164146']]){
   diamond(x,top+4,11-r,13-r*2,color);oval(x,top,10-r,10-r,color)
  }
  star(x,top,5,gold);star(x,top,3,ivory);
  for(const d of [-1,1])star(x+d*15,top+d*3,2,ivory);
  g.globalAlpha=1
 }
 // 光は一枚に重ね、強度の上限を決めてからスクリーン合成する。
 const lightSheet=Ink.canvas(1,1);
 function buffer(canvas,c){
  if(canvas.width!==c.w||canvas.height!==c.h){canvas.width=c.w;canvas.height=c.h}
  const ctx=canvas.getContext('2d');
  ctx.resetTransform();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  ctx.clearRect(0,0,c.w,c.h);use(ctx);
  ctx.translate(-c.l,-c.top);return ctx
 }
 // 炎の明滅で伸び縮みする影。重なる影は一度だけ暗くし、人物や手前の建物には被せない。
 function castShadows(g,c,fire,rows,t){
  const layer=buffer(lightSheet,c),length=1.13+.04*sin(t*4)+.025*cos(t*9);
  for(const {x,y,f} of rows){
   if(f?.task!=='night'&&!(f?.who===3&&f.task==='work'))continue;
   const dx=x-fire.x,dy=2*(y-fire.y),r=Math.hypot(dx,dy)||1;
   layer.save();layer.translate(x,y);
   layer.transform(dy/r,-dx/(2*r),-dx*length/r,-dy*length/(2*r),0,0);
   People.draw(layer,f.who,t,f.dir,'idle');layer.restore()
  }
  layer.globalCompositeOperation='source-in';rect(c.l,c.top,c.w,c.h,'#20183d7e');use(g);
  g.drawImage(lightSheet,c.l,c.top)
 }
 function lamplight(g,hits,c,t,night){
  if(!night)return;
  const layer=buffer(lightSheet,c);
  // 本来見えている輪郭だけを戻す。手前の物件、半透明の木、橋の欄干も同じ順に抜く。
  for(const hit of hits){
   const {u,v,p,img,f,rail}=hit;
   layer.globalCompositeOperation=f?'source-over':'destination-out';
   if(rail){Land.drawFront(layer);continue}
   layer.setTransform(1,0,0,1,u-c.l,v-c.top);
   if(f)actor(layer,hit,t);
   else if(p){
    layer.globalAlpha=hit.opacity;layer.drawImage(img,-56,-90);
    // 炎と鍋は灯りを発する側。火の芯と鍋の縁の明暗も、人物と同じ奥行きで残す。
    if(p.k==='hearth'||p.k==='fire'){
     layer.globalCompositeOperation='source-over';layer.drawImage(img,-56,-90)
    }
    layer.globalAlpha=1
   }
   layer.setTransform(1,0,0,1,-c.l,-c.top)
  }
  use(g);g.globalAlpha=night*.65;
  g.drawImage(lightSheet,c.l,c.top);g.globalAlpha=1
 }
 // 売上は顔の真上を避けて上昇。先に発生した表示の位置も予約する。
 function proceeds(g,a,u,hits,popups,c){
  if(a.x<c.l-24||a.x>c.l+c.w+24)return;
  if(a.lane===undefined){
   let best=Infinity;
   const left=c.l+8,right=c.l+c.w-28;
   for(const lift of [0,17,34,51])for(const dx of [-9,18,-36,44,-62]){
    const x=max(left,min(right,a.x+dx)),y=a.y-37-lift;
    let score=lift+abs(dx+9)*.42+(y<c.top+24?90:0);
    for(const h of hits)if(h.f&&abs(h.u+(h.dx||0)-x-10)<26&&abs(h.v+(h.dy||0)-y-10)<23)score+=110;
    for(const q of popups)if(abs(q.x-x)<35&&abs(q.y-y)<21)score+=180;
    if(score<best){a.lane=x;a.base=y;best=score}
   }
  }
  const x=a.lane,y=a.base-R(19*u);
  popups.push({x,y});
  g.globalAlpha=clamp((1-u)*4);
  oval(x,y,5,5,'#562f34');oval(x,y-1,4,4,'#f5a827');oval(x,y-2,3,3,'#ffffaa');star(x,y-2,2,'#ffc049');
  g.font='bold 11px Georgia';g.lineWidth=2;g.strokeStyle='#472c28';g.fillStyle='#fff2b8';
  g.strokeText('+'+a.value,x+7,y+3);g.fillText('+'+a.value,x+7,y+3);
  for(let n=0;n<4;n++)star(x+8+sin(n*5)*u*22,y+cos(n*5)*u*8,1,'#fff1a2')
 }
 const clamp=v=>min(1,max(0,v));
 // 鍋に身を寄せる動きだけを描画側で補間。回転直後も歩行の足元へ滑らかに戻す。
 const cookPose=new WeakMap();
 function besidePot(f,t,x,y){
  const prev=cookPose.get(f);
  if(prev){
   const step=max(0,t-prev.t)*90;
   x=prev.x+max(-step,min(step,x-prev.x));
   y=prev.y+max(-step,min(step,y-prev.y))
  }
  cookPose.set(f,{x,y,t});
  return [R(x),R(y)]
 }
 function draw(g,e,t){
  const {cam:c,world:w,fireside}=e,s=w.s,b=w.b,h=Camp.hour(s.time),quiet=e.quiet||fireside||!!e.diner;
  const now=performance.now(),ambience=fireside?now/1000:t,fire=w.fire;
  const dusk=clamp(1-abs(17.7-h)/2.5)+clamp(1-abs(6-h)/1.5)*.62;
  const night=max(clamp((h-17)/3),clamp((7.25-h)/2.6));
  const focus=quiet?null:e.ghost||e.hover;
  const visible=(x,y)=>abs(x-c.x)<c.w/2+60&&abs(y-c.y)<c.h/2+94;
  use(g);g.save();g.translate(-c.l,-c.top);
  Land.draw(g,c,ambience);wildflowers(g,s,b,visible);stumps(g,s,visible);
  const rows=[],lights=[],hits=e.hits=[],seated=new Map(),beds=new Set();
  const company=[...s.roster,s.horse];
  const watch=company.find(f=>!quiet&&f.id===e.person);
  const watched=watch?.task==='sleep'?b.objects.get(watch.bed):watch?w.position(watch):null;
  if(e.journey)rows.push({...e.journey,z:0,carriage:true});
  else for(const f of company){
   if(f.away)continue;
   if(f.task==='sleep'){beds.add(f.bed);continue}
   if(['sit','eat','rise'].includes(f.task)){seated.set(f.seat,f);continue}
   const {x,y}=w.position(f);
   if(visible(x,y)){
    const cook=f.who===3&&f.task==='work';
    const reach=cook&&f.act==='serve'?clamp(min(f.until-t,t+1.25-f.until)*4):0;
    const rear=(cook||f.task==='receive')&&fire.r>=2;
    const receive=rear&&f.task==='receive'?clamp(min(f.until-t,t+.85-f.until)*5):0;
    const direction=f.dir==='right'?1:-1;
    const [hand,offset]=f.who===3?
     besidePot(f,t,cook?direction*(rear?11+reach:3+reach*4):0,cook?(rear?3:reach*11-15):0):
     [direction*R(receive*11),R(receive*2)];
    rows.push({f,x:R(x)+hand,y:R(y)+offset,z:y+3})
   }
  }
  for(const p of b.paths.values())if(visible(p.x,p.y))g.drawImage(sprite(p,false,0),p.x-56,p.y-90);
  if(fireside)castShadows(g,c,fire,rows,ambience);
  const counts=!quiet&&e.flow&&(e.flow===2?s.previous:s.tracks);
  if(counts)visitMap(g,counts,c);
  if(!quiet&&e.harvest)region(g,{...e.harvest,off:e.unmark},c);
  if(!quiet&&(e.grid||e.ghost||e.moving||e.tool==='erase')){
   for(let j=0;j<48;j++)for(let i=0;i<48;i++){
    const {x,y}=point(i,j);
    if(visible(x,y)&&Terrain.type(i,j)==='land')edge(x,y,16,8,'#173d4350')
   }
  }
  if(!quiet){
   let route,origin;
   if(watch){origin=watch.at;route=watch.path}
   else if(e.ghost&&!e.error&&e.previewPath){
    origin=e.previewPath.start;route=e.previewPath.steps
   }else if(fire&&!e.ghost){
    const chair=e.sel;
    origin=door(fire);
    if(chair&&seat(chair.k)){
     const a=b.seatPoint(chair,origin);
     if(a!==undefined)route=b.routes(origin).path(a)
    }
   }
   if(route)for(const step of route){trail(origin,step);origin=step}
  }
  for(const p of b.objects.values()){
   const {x,y,k}=p;if(k==='path'||!visible(x,y)||(e.journey&&k==='wagon'))continue;
   shadow(g,x,y,k==='royal'?39:tent(k)||k==='wagon'?29:k==='tree'?20:seat(k)||k==='table'||k==='hearth'?14:8,dusk);
   // 隊列は街道に沿って長い。赴任中は街道の両側に分け、奥の木が馬に被らないようにする。
   const z=e.journey?y+(y<x*.5?-1024:1024):y+(tent(k)?4:0);
   rows.push({x,y,p,z})
  }
  // 奥の欄干は地面と一緒に焼き込み、手前の欄干だけを通行人の後に重ねる。
  rows.push({rail:true,z:e.journey?1:-45});
  const landing=new Map();
  const circle=fireside?[fire,...rows.filter(row=>row.f?.task==='night'||row.f?.who===3)]:null;
  const first=!quiet&&s.open&&!s.total.food&&s.roster.find(f=>f.visitor&&f.seat&&!f.paid);
  const diner=e.diner||first||(!quiet&&e.effects.find(a=>a.first?.task==='eat')?.first);
  const mealSpot=diner&&(e.diner||e.auto)?w.position(diner):null;
  // 置いた直後の物は、少し上から地面に収まる。入力は待たせない。
  if(!quiet)for(const a of e.effects)if(a.placed&&now-a.time<210)landing.set(a.id,R(-4*(1-max(0,now-a.time)/210)**2));
  for(const row of rows.sort((a,z)=>a.z-z.z)){
   if(row.rail){Land.drawFront(g);hits.push({rail:true});continue}
   const {x,y,p,f}=row;
   if(row.carriage){Caravan.draw(g,x,y,t,row.pace);use(g);continue}
   if(f){
    shadow(g,x,y,f.who===8?19:7,dusk);
    const hit={f,u:x,v:y};
    if(fireside&&f.task==='night'){
     hit.idleTime=ambience;
     if(x===fire.x&&y<fire.y)hit.dir='down'
    }
    g.save();g.translate(x,y);actor(g,hit,t);g.restore();hits.push(hit);continue
   }
   const {k,r}=p;
   const lit=(k==='guest'?beds.has(p.id):night>.15);
   const img=sprite(p,lit,ambience),patron=seated.get(p.id);
   const tall=height[k]>=30;
   const behind=focus&&b.obj(focus.a)!==p&&covers(p,focus);
   const hide=tall&&(fireside?p!==fire&&circle.some(q=>covers(p,q)):
    !quiet&&((e.auto&&(behind||covers(p,e.sel)))||covers(p,watched)));
   const shade=mealSpot&&tall&&p!==fire&&covers(p,mealSpot);
   const opacityNow=opacity(p,hide||shade,now,quiet&&!fireside&&!e.diner);
   g.globalAlpha=!quiet&&p===e.moving ? .24 : opacityNow;
   if(patron){
    const loc=w.position(patron),dx=R(loc.x-x),dy=R(loc.y-y);
    const u=clamp((patron.until-s.time)/.44);
    const progress=patron.task==='sit'?1-u:patron.task==='rise'?u:1;
    const hit={f:patron,u:x,v:y,chair:p,dx,dy,posture:clamp((progress-.48)/.52)};
    g.save();g.translate(x,y);actor(g,hit,t);g.restore();
    hits.push(hit)
   }else{
    g.drawImage(img,x-56,y-90+(landing.get(p.id)||0));
    hits.push({p,img,u:x,v:y,hidden:hide,opacity:g.globalAlpha});
    if(opacityNow<1&&p!==e.moving&&(tent(k)||k==='tree')){
     g.globalAlpha=(1-opacityNow)*.82;
     g.drawImage(rim(img),x-56,y-90);g.globalAlpha=opacityNow
    }
   }
   if(k==='royal'&&s.firstRest)welcome(g,x,y,t);
   if(k==='hearth'||k==='fire'||k==='lamp'||k==='lantern'||lit&&tent(k))lights.push({p,alpha:g.globalAlpha});
   g.globalAlpha=1
  }
  if(dusk>0){g.globalAlpha=dusk;rect(c.l,c.top,c.w,c.h,'#ff802840');g.globalAlpha=1}
  if(night>0){
   g.globalAlpha=night;rect(c.l,c.top,c.w,c.h,'#1718549b');g.globalAlpha=1
  }
  if(night>0){
   const layer=buffer(lightSheet,c);
   for(const {p,alpha} of lights){
    const {x,y,k}=p;
    layer.globalAlpha=night*alpha;
    if(k==='hearth'||k==='fire'){
     glow(layer,x,y-6,k==='fire'?64:75,'#ff8a266c');glow(layer,x,y-6,20,'#ff7613a6')
    }else if(k==='lamp'){
     glow(layer,x,y-21,45,'#ff9e3cd0');star(x,y-21,4,'#fff5b5')
    }else if(k==='lantern'){
     const dx=p.r%2?-5:5;
     glow(layer,x+dx,y-11,32,'#ff9e3cb8');star(x+dx,y-11,3,'#fff5b5')
    }else{
     const rear=p.r>=2;
     const wx=rear?(k==='royal'?-12:k==='guest'?11:18):13;
     glow(layer,x,y-8,44,'#ff8e3f64');
     glow(layer,x+(p.r%2?-wx:wx),y-(rear?(k==='guest'?4:1):7),23,'#ff9d3399')
    }
   }
   layer.globalAlpha=night;
   for(const f of company)if(f.task!=='sleep'){
    const {x,y}=w.position(f);glow(layer,x,y-13,24,'#ffc88134')
   }
   for(let i=0;i<110;i++){
    const x=R(462*cos(15*i)+9*sin(ambience+i)),y=R(249*sin(73*i)+6*cos(ambience*2+i));
    if(sin(i+ambience*2)>.27){star(x,y,1,'#ffe77a');glow(layer,x,y,7,'#ffd44f8f')}
   }
   layer.globalAlpha=1;use(g);
   g.globalCompositeOperation='screen';g.globalAlpha=.86;
   g.drawImage(lightSheet,c.l,c.top);g.globalAlpha=1
  }
  // 火の中心と街灯の光点だけは発光させ、周囲の人物には同じ光を何度も足さない。
  g.globalCompositeOperation='lighter';
  for(const {p,alpha} of lights){
   g.globalAlpha=alpha;
   if(p.k==='hearth'||p.k==='fire')glow(g,p.x,p.y-6,44+R(sin(ambience*8)*3),'#ff761927');
   if(p.k==='lamp'){g.globalAlpha=night*alpha;star(p.x,p.y-21,3,'#fff5b5')}
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  lamplight(g,hits,c,t,night);
  if(fireside)firelight(g,c,fire,ambience,hits);
  if(counts)labels(g,counts);
  if(!quiet&&s.marks.length)flags(g,s,b,t,visible);
  if(!quiet){
   const selected=e.sel,ghost=e.ghost;
   const heart=!e.journey&&(s.horse.loved>s.time||e.pat>now);
   if(heart){
    const loc=w.position(s.horse),x=R(loc.x),y=R(loc.y-54+sin(now/195)*2);
    heartAt(x,y)
   }
   if(selected&&!ghost){highlight(selected,'#ffda5926','#fff5aa');mark(b,selected)}
   if(focus){
    if(ghost){
     const ok=!e.error;
     highlight(ghost,!ok?'#f04140a1':e.caution?'#ffc93a9c':'#a4ffb992',!ok?'#ffd3bb':e.caution?'#fff0b8':'#fffee4');
     g.globalAlpha=ok?.8:.46;g.drawImage(sprite(ghost,false,t),ghost.x-56,ghost.y-90);
     g.globalAlpha=1;
     const usable=ok||!b.check(ghost,e.moving);
     mark(b,ghost,usable?b.preview(ghost,e.moving):()=>false)
    }else if(e.target?.p||e.target?.bloom){
     // 開拓では、クリックで印が付く物を金、外れる物を赤、何も起きない物を淡く示す。
     const x=e.target.p||e.target.bloom,wild=e.tool==='wilds',had=wild&&Wilds.marked(s,x);
     const red=e.tool==='erase'||wild&&e.unmark&&had,idle=wild&&(e.unmark?!had:had);
     const fill=red?'#eb434188':idle?'#ffffff1c':'#ffdd6633',stroke=red?'#ffe4c2':idle?'#d9e6df88':'#fff2ad';
     if(e.target.p)highlight(e.target.p,fill,stroke);
     else{const q=point(x.i,x.j);diamond(q.x,q.y,16,8,fill);edge(q.x,q.y,16,8,stroke)}
    }else if(e.grid)edge(focus.x,focus.y,16,8,'#fff2ac')
   }
   if(e.bloom){const q=point(e.bloom.i,e.bloom.j);edge(q.x,q.y,16,8,'#fff5aa');diamond(q.x,q.y,16,8,'#ffda5926')}
   if(watched&&!(watch===s.horse&&heart)){
    const x=R(watched.x),y=R(watched.y-(watch.task==='sleep'?50:watch.who===8?51:watch.who===3&&watch.task==='work'?48:33)+sin(t*4)*2);
    diamond(x,y,6,5,'#442e2c');diamond(x,y,5,4,'#ffdf59');star(x,y,2,'#fff6cb')
   }
  }
  // 置いた瞬間の足元。足場を淡く照らし、素材の色の小さな粒を外へ散らす。
  function settle(g,a,u){
   const v=min(1,u*1.55);if(v>=1)return;
   const [c1,c2]=debris(a.k);
   g.globalAlpha=(1-v)*.6;highlight(a,'#fff4bc66','#fffbe2');
   g.globalAlpha=clamp((1-v)*1.8);
   const rx=10+9*max(a.w,a.h),n=min(12,6+a.w*a.h);
   for(let i=0;i<n;i++){
    const angle=i*6.283/n+a.id*.7,spread=.75+.55*v;
    const x=R(a.x+cos(angle)*rx*spread),y=R(a.y+sin(angle)*rx*.5*spread-v*(5+i%3*2));
    rect(x,y,i%3?1:2,i%3?1:2,i%2?c1:c2)
   }
  }
  const popups=[];
  if(first){
   const guest=hits.find(h=>h.f===first);
   if(guest)firstGuest(g,guest,t)
  }
  if(e.diner){
   // 読書中も精算の印と湯気のそばのハートを残す。再読では表示しない。
   const a=e.effects.find(q=>q.first===e.diner);
   if(a)firstCoin(g,a,.38+.08*sin(now/650),hits,popups,c)
  }
  if(!quiet)for(const a of e.effects){
   const u=(now-a.time)/(a.first?3400:1300);if(u>1)continue;
   if(u<0)continue;
   if(a.first)firstCoin(g,a,u,hits,popups,c);
   else if(a.value)proceeds(g,a,u,hits,popups,c);
   else if(a.gain)gains(g,a,u);
   else if(a.placed)settle(g,a,u);
   else if(a.mark!==undefined){
    const v=min(1,u*2.2),r=R(6+v*12);
    g.globalAlpha=clamp(1-v);edge(a.x,a.y,r,R(r/2),a.mark?'#ffe06a':'#d8e4de');
    if(a.mark)star(a.x,a.y-R(8+v*10),2,'#fff1a2')
   }else{
    const x=a.x,y=a.y-R(32+u*21);
    g.globalAlpha=clamp((1-u)*4);
    for(let n=0;n<7;n++)star(x+sin(n*5)*u*30,y+cos(n*5)*u*19,1+n%2,'#fff1a2')
   }
   g.globalAlpha=1
  }
  if(!quiet&&e.landmark&&now-e.landmark.time<5000)landmark(g,e.landmark,(now-e.landmark.time)/1000);
  g.restore()
 }
 return {draw,icon,pick,height}
})();
