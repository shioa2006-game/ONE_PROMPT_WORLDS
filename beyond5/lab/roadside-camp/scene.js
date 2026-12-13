// 地面から順に影・足元・夜の灯り・選択を重ねる。倍率を変えても原画の単位は同じ。
const Scene=(()=>{
 const {rect,oval,dot,diamond,star,edge,sheet,use,line,R,F,min,max,abs,sin,cos,set,int}=Ink;
 const {art,seat,tent,area,pos,key,door,chef,I,J,point}=Ground;
 const memo=new Map(),alpha=new WeakMap();
 const height={royal:80,crew:52,wagon:50,desk:30,hearth:44,guest:46,guide:34,flag:60,log:16,
  chair:21,bench:25,table:22,crate:15,barrel:16,tree:56,hedge:20,parasol:41,sign:27,flower:16,pot:18,lamp:32,rock:10,fence:16,path:10};
 function paving(s,n){
  set(711+n*37);const pal=[['#a47347','#cf9253','#e4ac66','#ffd38a'],['#7c6253','#998c78','#bdb59b','#ede2b5'],['#9b5b40','#ad6b45','#c47d4e','#eeae67']][s];
  diamond(0,0,16,8,pal[1]);
  for(let i=-8;i<8;i+=4)for(let j=-8;j<8;j+=4){
   const x=i-j,y=(i+j)/2+2;diamond(x,y,4,2,pal[s===0?2:int(1,2)]);
   rect(x-2,y-2,4,1,pal[3]);dot(x+2,y,pal[1])
  }
  for(let i=0;i<11;i++)rect(int(-6,6),int(-3,3),int(1,3),1,pal[int(0,3)])
 }
 function sprite(p,lit,t){
  const {k,s,r}=p,flip=!!(r%2);
  const phase=k==='hearth'||k==='flag'?F(t*12)%24:k==='path'?(p.i+p.j*3)&7:0;
  const code=[k,s,r,+lit,phase].join(':');
  if(!memo.has(code)){
   const img=sheet(112,120,56,90,g=>{
    set(82);
    if(art(k))Props.draw(g,k,s,flip,lit,phase/12);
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
   memo.set(code,img)
  }
  return memo.get(code)
 }
 function icon(canvas,k,s=0,r=0){
  const g=canvas.getContext('2d');use(g);const w=canvas.width,h=canvas.height;
  g.clearRect(0,0,w,h);
  const low=tent(k)?19:13,scale=min(3,(h-3)/(height[k]+low),(w-2)/(tent(k)?70:k==='tree'?60:44));
  g.save();g.translate(R(w/2),R((h+scale*(height[k]-low))/2));g.scale(scale,scale);
  g.drawImage(sprite({k,s,r,i:0,j:0},false,0),-56,-90);g.restore()
 }
 function pick(e,x,y){
  for(let n=e.hits.length-1;n>=0;n--){
   const {p,f,img,u,v}=e.hits[n],dx=F(x-u),dy=F(y-v);
   if(f){
    if(abs(dx)<9&&dy<=1&&dy>=-25)return {f};
   }else if(abs(dx)<55&&dy>=-89&&dy<29){
    if(!alpha.has(img))alpha.set(img,img.getContext('2d').getImageData(0,0,112,120).data);
    if(alpha.get(img)[((dy+90)*112+dx+56)*4+3]>75)return {p}
   }
  }
  return {}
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
 function mark(b,p,connected=a=>b.reach(a)){
  if(!tent(p.k)&&p.k!=='hearth')return;
  for(const a of p.k==='hearth'?[door(p),chef(p)]:[door(p)]){
   if(a<0)continue;const {x,y}=pos(a);
   diamond(x,y,9,5,'#493039');diamond(x,y,7,4,!connected(a)?'#ff7050':a===door(p)?'#8affc5':'#ffde61');
   const d=(x>p.x?1:-1);
   line(x-d*2,y-1,x+d*2,y+1,'#284147',2,1);rect(x-d*3,y-2,3,2,'#284147')
  }
 }
 function glow(g,x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,c);a.addColorStop(1,'#ef732200');
  rect(x-r,y-r,2*r,2*r,a)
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
 // 夜の照明で目や衣装の輪郭が白く飛ばないよう、見えている部分だけ原色を少し戻す。
 const detail=Ink.canvas(1,1);
 function lamplight(g,hits,c,t,night,b){
  if(!night||c.w>1200)return;
  if(detail.width!==c.w||detail.height!==c.h){detail.width=c.w;detail.height=c.h}
  const layer=detail.getContext('2d');
  layer.clearRect(0,0,c.w,c.h);
  for(const {u,v,p,img,f} of hits){
   layer.setTransform(1,0,0,1,u-c.l,v-c.top);
   if(f){
    layer.globalCompositeOperation='source-over';
    if(f.task==='eat'){
     const seat=b.objects.get(f.seat);Seats.draw(layer,seat.k,seat.s,seat.r,f.who,t)
    }else People.draw(layer,f.who,t+f.id*.27,f.dir,f.act)
   }else if(p){
    layer.globalCompositeOperation='destination-out';layer.drawImage(img,-56,-90)
   }
  }
  layer.resetTransform();g.globalAlpha=night*.43;
  g.drawImage(detail,c.l,c.top);g.globalAlpha=1
 }
 const clamp=v=>min(1,max(0,v));
 function draw(g,e,t){
  const {cam:c,world:w,quiet}=e,s=w.s,b=w.b,h=Camp.hour(s.time);
  const dusk=clamp(1-abs(17.7-h)/2.5)+clamp(1-abs(6-h)/1.5)*.62;
  const night=max(clamp((h-17)/3),clamp((7.25-h)/2.6));
  const focus=quiet?null:e.ghost||e.hover;
  const visible=(x,y)=>abs(x-c.x)<c.w/2+60&&abs(y-c.y)<c.h/2+94;
  use(g);g.save();g.translate(-c.l,-c.top);
  Land.draw(g,c,t);
  const rows=[],lights=[],hits=e.hits=[],seated=new Map(),beds=new Set();
  const watch=s.roster.find(f=>!quiet&&f.id===e.person);
  const watched=watch?.task==='sleep'?b.objects.get(watch.bed):watch?w.position(watch):null;
  for(const f of s.roster){
   if(f.task==='sleep'){beds.add(f.bed);continue}
   if(f.task==='eat'){seated.set(f.seat,f);continue}
   const {x,y}=w.position(f);
   if(visible(x,y)){
    const cook=f.who===3&&f.task==='work';
    const reach=cook&&f.act==='serve'?clamp(min(f.until-t,t+1.25-f.until)*4):0;
    rows.push({f,x:R(x)+(cook?(f.dir==='right'?1:-1)*R(3+reach*4):0),y:R(y)-(cook?R(15-reach*11):0),z:y+3})
   }
  }
  for(const p of b.paths.values())if(visible(p.x,p.y))g.drawImage(sprite(p,false,0),p.x-56,p.y-90);
  if(!quiet&&(e.grid||e.ghost||e.moving||e.tool==='erase')){
   for(let j=0;j<48;j++)for(let i=0;i<48;i++){
    const {x,y}=point(i,j);
    if(visible(x,y)&&Land.type(i,j)==='land')edge(x,y,16,8,'#173d4350')
   }
  }
  if(!quiet){
   let route,origin;
   if(watch){origin=watch.at;route=watch.path}
   else if(e.sel&&seat(e.sel.k)){
    origin=door(w.fire);route=b.routes(origin).path(b.seatPoint(e.sel,origin))
   }
   if(route)for(const step of route){trail(origin,step);origin=step}
  }
  for(const p of b.objects.values()){
   const {x,y,k}=p;if(k==='path'||!visible(x,y))continue;
   shadow(g,x,y,k==='royal'?39:tent(k)||k==='wagon'?29:k==='tree'?20:seat(k)||k==='table'||k==='hearth'?14:8,dusk);
   rows.push({x,y,p,z:y+(tent(k)?4:0)})
  }
  for(const row of rows.sort((a,z)=>a.z-z.z)){
   const {x,y,p,f}=row;
   if(f){
    shadow(g,x,y,7,dusk);
    g.save();g.translate(x,y);
    People.draw(g,f.who,t+f.id*.27,f.dir,f.act);
    if(f.bowl){
     const d=f.dir==='left'?-5:5;
     oval(d,-8,4,2,'#542d38');oval(d,-9,4,2,'#fff5c3');oval(d,-9,3,1,'#e89437');
     dot(d,-12-R(sin(t*7)),'#fffeed')
    }
    g.restore();hits.push({f,u:x,v:y});continue
   }
   const {k,r}=p;
   const lit=(k==='guest'?beds.has(p.id):night>.15);
   const img=sprite(p,lit,t),patron=seated.get(p.id);
   const tall=height[k]>=30;
   const behind=focus&&b.obj(focus.a)!==p&&covers(p,focus);
   const hide=!quiet&&tall&&((e.auto&&(behind||covers(p,e.sel)))||covers(p,watched));
   g.globalAlpha=!quiet&&p===e.moving ? .24 : hide ? .23 : 1;
   if(patron){
    g.save();g.translate(x,y);Seats.draw(g,k,p.s,r,patron.who,t);g.restore();
    hits.push({f:patron,u:x,v:y});
   }else g.drawImage(img,x-56,y-90);
   if(!hide&&!patron)hits.push({p,img,u:x,v:y});
   if(!hide&&(k==='hearth'||k==='lamp'||lit&&tent(k)))lights.push(p);
   g.globalAlpha=1
  }
  if(dusk>0){g.globalAlpha=dusk;rect(c.l,c.top,c.w,c.h,'#ff802840');g.globalAlpha=1}
  if(night>0){
   g.globalAlpha=night;rect(c.l,c.top,c.w,c.h,'#1718549b');g.globalAlpha=1
  }
  g.globalCompositeOperation='lighter';
  for(const p of lights){
   const {x,y,k}=p;
   if(k==='hearth'){
    glow(g,x,y-6,44+R(sin(t*8)*3),'#ff761927');g.globalAlpha=night;
    glow(g,x,y-6,75,'#ff8a2660');glow(g,x,y-6,20,'#ff76138a')
   }else if(k==='lamp'){
    g.globalAlpha=night;glow(g,x,y-21,45,'#ff9e3cc0');star(x,y-21,4,'#fff5b5')
   }else{
    g.globalAlpha=night;glow(g,x,y-8,44,'#ff8e3f64');
    glow(g,x+(p.r%2?-13:13),y-7,23,'#ff9d3388')
   }
   g.globalAlpha=1
  }
  if(night>.05){
   g.globalAlpha=night;
   for(const f of s.roster)if(f.task!=='sleep'){
    const {x,y}=w.position(f);glow(g,x,y-13,24,'#ffc88134')
   }
   for(let i=0;i<110;i++){
    const x=R(462*cos(15*i)+9*sin(t+i)),y=R(249*sin(73*i)+6*cos(t*2+i));
    if(sin(i+t*2)>.27){star(x,y,1,'#ffe77a');glow(g,x,y,7,'#ffd44f8f')}
   }
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  lamplight(g,hits,c,t,night,b);
  if(!quiet){
   const selected=e.sel,ghost=e.ghost;
   if(selected&&!ghost){highlight(selected,'#ffda5926','#fff5aa');mark(b,selected)}
   if(focus){
    if(ghost){
     const ok=!e.error;
     highlight(ghost,ok?'#a4ffb992':'#f04140a1',ok?'#fffee4':'#ffd3bb');
     g.globalAlpha=ok?.8:.46;g.drawImage(sprite(ghost,false,t),ghost.x-56,ghost.y-90);
     g.globalAlpha=1;mark(b,ghost,ok?b.preview(ghost,e.moving):()=>false)
    }else if(e.target?.p){
     highlight(e.target.p,e.tool==='erase'?'#eb434188':'#ffdd6633',e.tool==='erase'?'#ffe4c2':'#fff2ad')
    }else if(e.grid)edge(focus.x,focus.y,16,8,'#fff2ac')
   }
   if(watched){
    const x=R(watched.x),y=R(watched.y-(watch.task==='sleep'?50:watch.who===3&&watch.task==='work'?48:33)+sin(t*4)*2);
    diamond(x,y,6,5,'#442e2c');diamond(x,y,5,4,'#ffdf59');star(x,y,2,'#fff6cb')
   }
  }
  if(!quiet)for(const a of e.effects){
   const u=(performance.now()-a.time)/1300;if(u>1)continue;
   const x=a.x,y=a.y-R(32+u*21);
   g.globalAlpha=clamp((1-u)*4);
   if(a.value){
    oval(x,y,5,5,'#562f34');oval(x,y-1,4,4,'#f5a827');oval(x,y-2,3,3,'#ffffaa');star(x,y-2,2,'#ffc049');
    g.font='bold 11px Georgia';g.lineWidth=2;g.strokeStyle='#472c28';g.fillStyle='#fff2b8';
    g.strokeText('+'+a.value,x+7,y+3);g.fillText('+'+a.value,x+7,y+3)
   }
   for(let n=0;n<7;n++)star(x+sin(n*5)*u*30,y+cos(n*5)*u*19,1+n%2,'#fff1a2');
   g.globalAlpha=1
  }
  g.restore()
 }
 return {draw,icon,pick,height}
})();
