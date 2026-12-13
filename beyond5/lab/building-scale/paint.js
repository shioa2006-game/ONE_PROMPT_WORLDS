/* 既存の原画と検証用部品を同じ内部ピクセルで描く。 */
const Paint=(()=>{
 const {R,F,sin,cos,abs,max,min,use,sheet,diamond,edge,star,rect,dot,oval,line,int,set}=Ink;
 const {house,large,pieces,ground}=Plan, cache=new Map();
 const tall=k=>house(k)||['tree','stall','boat','parasol'].includes(k);
 const heights={bench:23,chair:20,table:19,parasol:42,sign:25,pot:17,barrel:16,crate:16,boat:74,flower:13,hedge:13,stall:51,castle:122,inn:75,chapel:112};
 const high=k=>heights[k]||Meadow.height(Plan.source(k))||12;
 function sprite(p,night,t=0){
  const {k,s,turn}=p,flip=!!(turn%2);
  if(!pieces(k)&&!large(k)&&!ground(k))return {img:Meadow.sprite(Plan.source(k),s,k==='fence'?(flip?10:5):0,t,night),ox:41,oy:114,mirror:flip&&house(k)};
  const key=[k,turn,s,night].join('/');
  if(cache.has(key))return cache.get(key);
  const [ox,oy,y2]=large(k)?[88,132,44]:[44,83,26];
  const img=sheet(ox*2,oy+y2,ox,oy,g=>{
   if(large(k))Landmarks.draw(g,k,s,flip,night,t);
   else if(pieces(k))Furnish.draw(g,k,s,flip,night,turn>1);
   else{
    tile(k,0,0,1,s,1);
    if(k==='bridge'||k==='pier'){
     for(const x of [-14,14])post(x,0);
     line(-14,-8,0,-15,'#7c4530',1,3);line(-14,-9,0,-16,'#ffde92');
    }
   }
  });
  const result={img,ox,oy};cache.set(key,result);return result
 }
 function stamp(g,r,x,y){
  if(r.mirror){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(r.img,-r.ox,-r.oy);g.restore()}
  else g.drawImage(r.img,x-r.ox,y-r.oy)
 }
 // いったん生成したマスクは夜間・選択判定で共有。
 const masks=new WeakMap();
 function pixels(img){
  if(!masks.has(img))masks.set(img,img.getContext('2d').getImageData(0,0,img.width,img.height).data);
  return masks.get(img)
 }
 function lightMap(p,r){
  const key='light'+[p.k,p.s,p.turn].join();
  if(!cache.has(key)){
   const day=sprite(p,0),a=pixels(day.img),b=pixels(r.img);
   const img=sheet(r.img.width,r.img.height,0,0,g=>{
    const v=g.createImageData(r.img.width,r.img.height);
    for(let i=0;i<b.length;i+=4){
     const d=b[i]-a[i];if(d<5)continue;
     v.data.set([255,152,49,44+d*.38],i)
    }
    g.putImageData(v,0,0)
   });
   cache.set(key,{...r,img})
  }
  return cache.get(key)
 }
 function icon(canvas,k,s=0,turn=0){
  const g=canvas.getContext('2d'),{width:w,height:h}=canvas;
  use(g);g.clearRect(0,0,w,h);
  const r=sprite({k,s,turn},0),a=ground(k)?17:high(k),below=large(k)?(k==='castle'?40:32):k==='boat'?24:16;
  const z=min(3.3,(h-2)/(a+below),(w-3)/(large(k)?k==='castle'?154:k==='chapel'?126:94:k==='boat'?79:ground(k)?37:pieces(k)?43:62));
  g.save();g.translate(R(w/2),R((h+(a-below)*z)/2));g.scale(z,z);stamp(g,r,0,0);g.restore()
 }
 function post(x,y){
  rect(x-2,y-8,5,12,'#522c34');rect(x-1,y-7,3,10,'#a96743');rect(x-1,y-7,1,8,'#f5be63');
  diamond(x,y-8,4,2,'#703f30');diamond(x,y-9,3,2,'#ffe39a');dot(x,y-9,'#ab7442')
 }
 function tile(k,x,y,step,s,seed){
  set(seed+73);
  const w=step*16,h=step*8;
  const dirt=k==='dirt',stone=k==='stone';
  if(stone||dirt){
   const colors=(dirt?[['#b87344','#d69351','#efb969','#fdd883'],['#894b3c','#ac6c4f','#cd8b62','#edaf67'],['#c39953','#e0b46e','#f3ce86','#f9dc9a']]:
    [['#b28762','#d7af78','#ebca93','#ffe5ab'],['#77747c','#9198a2','#b4b8b8','#e0dad0'],['#90413d','#be6648','#de8c59','#ffba78']])[s];
   diamond(x,y,w,h,colors[1]);
   for(let v=-h;v<h;v+=4)for(let u=-h;u<h;u+=4){
    const a=x+u-v,b=y+(u+v)/2+2;
    diamond(a,b,4,2,colors[int(0,6)<1?1:2]);rect(a-2,b-2,4,1,colors[3]);
    if(int(0,4)===0)rect(a-2,b+1,4,1,colors[0]+'75')
   }
   if(dirt)for(let n=0;n<10*step;n++)dot(x+int(-6,6)*step,y+int(-3,3),colors[int(1,3)]);
  }else{
   const p=[['#683d36','#a85f37','#c78048','#e49f60','#ffe49a'],['#513443','#815044','#965245','#c27a4f','#e3ad69'],['#715435','#a67b54','#cf9561','#dbac74','#ffdc91']][s];
   diamond(x,y+2,w,h,p[0]);diamond(x,y,w,h,p[1]);
   for(let d=-h;d<h;d++){
    const i=(d+h)%4;
    for(let l=-h;l<h;l++){
     const a=x+d-l,b=y+F((d+l)/2);
     rect(a,b,2,1,p[i===0?1:i===1?4:int(2,3)]);
     if(i===2&&(l===-h+2||l===h-3))dot(a,b,p[0])
    }
   }
  }
 }
 function pavement(b){
  const all=[...b.floor.values()].sort((a,z)=>a.y-z.y);
  return sheet(1600,840,800,420,g=>{
   for(const p of all){
    const {x,y,k}=p,h=8*b.step;
    const wood=k==='bridge'||k==='pier';
    if(wood)diamond(x+4,y+5,h*2+1,h+1,'#11445555');
    diamond(x,y+1,h*2+2,h+1,wood?'#542e35':k==='dirt'?'#9a673c':'#976448')
   }
   // 地面は素材ごとに16柄。連続入力で全ての石や木目を描き直さない。
   const w=b.step*16+2,h=b.step*8+3;
   for(const p of all){
    const pattern=(p.i*7+p.j*11)&15,key=['floor',p.k,p.s,b.step,pattern].join('/');
    if(!cache.has(key))cache.set(key,sheet(2*w,2*h,w,h,()=>tile(p.k,0,0,b.step,p.s,pattern*307)));
    g.drawImage(cache.get(key),p.x-w,p.y-h)
   }
   for(const p of all){
    if(!['bridge','pier'].includes(p.k))continue;
    const {x,y}=p,h=8*b.step;
    for(const [di,dj,a,c] of [[-1,0,-1,-1],[0,-1,1,-1],[1,0,1,1],[0,1,-1,1]]){
     if(b.road(p.i+di,p.j+dj))continue;
     const X=x+2*h*a,Y=y+h*c;
     line(X,y,x,Y,'#7d453a',1,3);line(X,y-1,x,Y-1,'#ffcf7c');
     if(p.k==='bridge'){
      line(X,y-7,x,Y-7,'#603531',1,3);line(X,y-8,x,Y-8,'#ffd17c');post(X,y);post(x,Y)
     }else if((p.i+p.j)%2)post(X,y)
    }
   }
  })
 }
 function drawLow(g,p){
  // 敷地の形のまま屋根を外す。奥に梁と腰壁、中央に絨毯、手前には玄関を残す。
  const b=scene.board,du=p.w*8*b.step,dv=p.h*8*b.step,left=b.entry(p).left;
  const code=['cut',du,dv,p.s,left,p.k].join('/');
  if(!cache.has(code)){
   const c=['#b34438','#237070','#625280'][p.s],trim='#ffe099',beam='#69353b';
   const img=sheet(208,124,104,68,()=>{
    const xy=(u,v)=>[u-v,(u+v)/2];
    function bar(u,v,a,d,y,color,h=1){
     const [x0,y0]=xy(u,v),[x1,y1]=xy(a,d);
     line(x0,y0+y,x1,y1+y,color,1,h)
    }
    for(let j=-dv;j<dv;j++){
     bar(-du,j,du,j,0,beam,5);
     bar(1-du,j,du-1,j,-1,['#a7694a','#eeba75','#d79a62','#e7ab71'][j&3],2)
    }
    for(const z of [0,1]){
     const u=z?dv:du,v=z?du:dv;
     const wall=(i,j,a,d,...etc)=>z?bar(j,i,d,a,...etc):bar(i,j,a,d,...etc);
     wall(-u,-v,u,-v,-10,beam,12);
     wall(1-u,-v,u-1,-v,-8,z?'#e1a965':'#f4d89e',7);
     wall(-u,-v,u,-v,-10,trim);
     for(let i=4-u;i<u-5;i+=12){
      wall(i,-v,i+6,-v,-8,beam,7);wall(i+1,-v,i+5,-v,-7,'#49747b',4);
      wall(i+1,-v,i+2,-v,-7,'#afe6da',3)
     }
     wall(-u,v,u,v,-3,beam,5);wall(-u,v,u,v,-3,trim)
    }
    const a=du-7,b=dv-7;
    for(let j=-b;j<=b;j++)bar(-a,j,a,j,-2,abs(j)===b-2?trim:c,2);
    for(const i of [2-a,a-2])bar(i,-b,i,b,-2,trim);
    diamond(0,-2,8,4,beam);diamond(0,-3,7,3,trim);star(0,-4,4,'#fffcce');
    for(const i of [-du,du])for(const j of [-dv,dv]){
     const [x,y]=xy(i,j);post(x,y)
    }
    for(let j=-2;j<3;j++){
     if(left)bar(-5,dv+j,5,dv+j,-2,j%2?trim:c,2);
     else bar(du+j,-5,du+j,5,-2,j%2?trim:c,2)
    }
   });
   cache.set(code,img)
  }
  g.drawImage(cache.get(code),p.x-104,p.y-68)
 }
 let scene;
 function highlight(p,c,fill){
  const w=scene.board.step*16;
  scene.board.each(p,(i,j)=>{
   const a=scene.board.point(i,j);
   if(fill)diamond(a.x,a.y,w,w/2,fill);
   edge(a.x,a.y,w,w/2,c)
  })
 }
 function door(p){
  const d=scene.board.entry(p);
  if(!d)return;
  const u=d.left?-1:1,x=d.x+u*4,y=d.y+2;
  diamond(x,y,8,5,'#32263a');diamond(x,y,6,4,d.linked?'#73ffd1':'#ffb94c');
  line(x+u*2,y+1,x-u*2,y-1,'#273733');rect(x-u*2-1,y-2,3,2,'#273733')
 }
 function glow(g,x,y,r,color){
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,color);a.addColorStop(1,'#f6531a00');rect(x-r,y-r,2*r,2*r,a)
 }
 function covers(p,q){
  if(!q||p===q||q.seat===p)return false;
  const dx=abs(q.x-p.x),dy=p.y-q.y;
  const radius=large(p.k)?(p.k==='castle'?75:p.k==='chapel'?61:44):p.k==='tree'?25:30;
  return dx<radius+6&&dy>=-3&&dy<high(p.k)+6
 }
 function draw(g,e,t){
  scene=e;
  const {cam,board:b,actors,night,quiet,shade,hover,ghost,sel,watch}=e;
  const on=(x,y)=>abs(x-cam.x)<cam.w/2+94&&abs(y-cam.y)<cam.h/2+138;
  const focus=quiet?null:ghost||hover;
  const pile=[],lights=[],paintGrid=!quiet&&(e.grid||e.tool!=='select'||e.flash>performance.now());
  const minified=!quiet&&shade===2;
  const seats=new Map();
  const dusk=night>.4?1:0;
  use(g);g.save();g.translate(-cam.l,-cam.top);
  Shore.draw(g,cam,t);
  if(!e.floor)e.floor=pavement(b);
  g.drawImage(e.floor,-800,-420);
  for(const f of actors)if(f.seat)seats.set(f.seat,f);else pile.push({z:f.y+2,f});
  const show=!quiet&&e.foot;
  for(const p of b.objects.values()){
   if(!on(p.x,p.y))continue;
   const r=house(p.k)?(large(p.k)?(p.k==='castle'?55:42):24):p.k==='tree'?15:p.k==='boat'?29:10;
   oval(p.x+3,p.y+2,r,F(r*.4),'#1d434653');
   if(show)highlight(p,'#6df5efd0','#2ea0a980');
   const chair=seats.get(p);
   const z=p.y+(large(p.k)?10:p.k==='table'?2:chair?1:0);
   pile.push({z,p,chair})
  }
  if(paintGrid){
   for(let j=0;j<b.n;j++)for(let i=0;i<b.n;i++){
    const a=b.point(i,j);
    if(!on(a.x,a.y))continue;
    const sea=b.tile(i,j)==='sea';
    if(sea&&e.tool!=='pier'&&e.tool!=='boat'&&!e.grid)continue;
    const w=16*b.step;
    edge(a.x,a.y,w,w/2,sea?'#b8fff642':'#103c405a')
   }
  }
  const hits=e.hits=[];
  const point=hover&&b.obj(hover.i,hover.j);
  for(const {p,f,chair} of pile.sort((a,c)=>a.z-c.z)){
   if(f){
    if(!f.alpha)continue;
    const x=R(f.x),y=R(f.y);
    g.save();g.globalAlpha=f.alpha;
    oval(x,y,7,2,'#15224266');
    g.translate(x,y);People.draw(g,f.who,t+f.who*.7,f.dir,f.act);g.restore();
    hits.push({f,x,y});
    continue
   }
   const {k,turn,s,x}=p,y=p.y+(k==='boat'?R(sin(t*1.8+x)):0);
   const low=minified&&house(k);
   const auto=!quiet&&shade===1;
   const hide=tall(k)&&((auto&&((point!==p&&covers(p,focus))||covers(p,sel)))||(!quiet&&watch?.shop!==p&&covers(p,watch)));
   const fade=e.moving===p ? .24 : hide ? .21 : 1;
   g.globalAlpha=fade;
   const r=sprite(p,dusk,t);
   if(low)drawLow(g,p);
   else if(chair){
    g.save();g.translate(x,y);
    Furnish.seated(g,k,s,!!(turn%2),dusk,chair.who,t,turn>1);
    g.restore()
   }
   else stamp(g,r,x,y);
   if(!low){
    const ch=Houses.chimney(Plan.source(k));
    if(ch&&k!=='inn')for(let n=0;n<3;n++){
     const u=(t*.35+n/3+p.id)%1;
     oval(x+ch[0]*(turn%2?-1:1)+u*7+sin(u*5+t)*2,y+ch[1]-u*24,2+R(u*2),2+R(u*2),u<.55?'#fff9e897':'#fff9e040')
    }
    if(k==='lamp'){
     rect(x-2,y-16,1,12,'#f4aa59');rect(x-2,y-5,5,1,'#ffce71');
     rect(x-5,y-2,11,2,'#4e3640');rect(x-4,y-2,7,1,'#bd7140');
     rect(x-4,y-27,8,1,'#ae5b31');dot(x-2,y-28,'#fff5a1');
     rect(x,y-24,1,7,'#bf6932');rect(x-3,y-21,7,1,'#c7742f');
     dot(x-2,y-24,'#fff');dot(x+1,y-24,'#fff');
     for(const u of [-1,1])line(x+u*5,y-17,x,y-11,'#512835');
    }
    if(k==='fountain')for(let n=0;n<22;n++){
     const u=(t*1.2+n/11)%1;
     dot(x+(n%2?1:-1)*u*16,y-19-12*sin(u*4)+u*6,'#eeffff')
    }
    if(night>.02&&fade===1&&(house(k)||k==='lamp'||k==='boat'||k==='stall'||k==='fountain'))lights.push({p,r})
   }
   if(!low)hits.push({p,r,x,y,faded:fade<1});
   if(chair)hits.push({f:chair,x,y:y-3});
   g.globalAlpha=1
  }
  if(night>.02){
   g.globalAlpha=night;
   rect(cam.l,cam.top,cam.w,cam.h,'#18175f90');
   g.globalCompositeOperation='lighter';
   for(const {p,r} of lights){
    const {k,x,y}=p;
    if(house(k)&&dusk)stamp(g,lightMap(p,r),x,y);
    const isLamp=k==='lamp';
    const h=isLamp?22:k==='boat'?12:large(k)?28:14;
    glow(g,x,y-h,(isLamp?37:large(k)?49:24)+R(2*sin(t*3+p.id)),k==='fountain'?'#52def997':'#ff9d4079');
    if(isLamp)star(x,y-21,3,'#ffe998');
   }
   for(const f of actors)if(f.seat||f.alpha)glow(g,f.x,f.y-12,18,'#ffb95a50');
   glow(g,-475,-314,42,'#ffc153ab');
   for(let n=0;n<55;n++){
    const x=R(sin(n*15.7+n*n)*528+sin(t+n)*8),y=R(255*cos(n*12+t*.05));
    if(sin(n+t)>0){star(x,y,1,'#fcdd53');glow(g,x,y,7,'#ffbc4477')}
   }
   g.globalCompositeOperation='source-over';g.globalAlpha=1
  }
  if(!quiet){
   if(show)for(const {p} of pile)if(p){
    if(house(p.k))highlight(p,'#a9ffeead','#3b989233');
    door(p)
   }
   if(sel&&!ghost){highlight(sel,'#fffdc0','#ffcc502f');door(sel)}
   if(focus){
    if(ghost){
     const ok=!e.reason;
     if(ok&&ground(ghost.k)){
      g.globalAlpha=.86;tile(ghost.k,ghost.x,ghost.y,b.step,ghost.s,307*((ghost.i*7+ghost.j*11)&15));g.globalAlpha=1
     }
     highlight(ghost,ok?'#dcffda':'#ffceba',ok?'#8ff6bc73':'#ef313b98');
     if(!ground(ghost.k)){
      g.globalAlpha=ok?.81:.43;stamp(g,sprite(ghost,dusk,t),ghost.x,ghost.y);g.globalAlpha=1
     }
     door(ghost)
    }else if(e.tool==='erase'&&e.target)highlight(e.target,'#ffddd3','#f0434b80');
    else if(e.target)highlight(e.target,'#fff0a3','#ffda5228');
    else if(hover&&paintGrid)edge(hover.x,hover.y,b.step*16,b.step*8,'#fff8c6')
   }
   if(watch){
    const x=R(watch.x),y=R(watch.y-32+sin(t*4)*2);
    diamond(x,y,6,5,'#573a32');diamond(x,y,5,4,'#fff386');star(x,y,2,'#ff9e21')
   }
  }
  g.restore()
 }
 function pick(e,x,y,person,behind=false){
  for(let n=e.hits.length-1;n>=0;n--){
   const h=e.hits[n],dx=F(x-h.x),dy=F(y-h.y);
   if(h.f){if(person&&abs(dx)<9&&dy<=0&&dy>=-24)return h.f;continue}
   if(person||h.faded&&!behind)continue;
   const {img,ox,oy,mirror}=h.r,a=ox+(mirror?-dx-1:dx),b=oy+dy;
   if(a>=0&&b>=0&&a<img.width&&b<img.height&&pixels(img)[(b*img.width+a)*4+3]>60)return h.p
  }
 }
 return {draw,icon,pick,high}
})();
