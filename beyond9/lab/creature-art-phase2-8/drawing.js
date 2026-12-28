/* 図版のレイアウトと出力を共有する。単位は表示上の CSS px、舞台のみ 1600×900。 */
((F)=>{
 'use strict';
 const {data,categories,measure,places}=F, {min,max}=Math;
 const colors={paper:'#fffaf1',white:'#ffffff',gray:'#e8e7e9',ink:'#27293f',clear:null};
 const idsFor=s=>s.mode==='stage'?(s.shot==="battle"?[...F.trio,...F.fights[s.place]]:s.party):s.mode==='pick'?s.ids:s.mode==='sheet'?categories[s.group][1]:s.mode==='old'?[s.id,s.id]:[s.id];
 function caption(c,msg,x,y,sz,w,color){
   c.fillStyle=color;c.font=`600 ${sz}px 'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP',serif`;
   c.textBaseline='middle';c.textAlign='center';c.fillText(msg,x,y,w);
 }
 function shadow(c,x,y,w,h,alpha=.15){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,.22,0,0,1);g.addColorStop(0,'rgba(38,18,39,'+alpha+')');g.addColorStop(1,'rgba(38,18,39,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function layout(w,h,s){
   const ids=idsFor(s),n=ids.length,full=s.view==='full'||s.mode==='old',face=s.view==='face';
   const tag=s.names||s.mode==='old'?min(32,max(21,h*.039)):0;
   const gap=min(w,h,960)*.013, pad=gap*1.24;
   const items=ids.map((id,i)=>{
     const d=data[id],old=s.mode==='old'&&!i;
     const art=old?measure(id):d.state?d:{width:d.width,height:1004-d.top};
     const ratio=s.equal?1:old?art.height/205:d.state?d.anchor/274:d.scale*art.height/1000;
     return {id,old,d,art,ratio,unit:full?ratio*art.width/art.height:1};
   });
   if(!n)return [];
   // 先に列幅を配分する。大柄な人物が一人いても他の人物まで過度に縮小しない。
   let best;
   const cols=s.mode==='old'?2:s.line==='strip'?n:s.line==='large'?min(n,max(2,Math.floor(w/(full?177:215)))):0;
   const avail=w-2*pad;
   // 身長差を保ったまま行ごとに必要な高さを割り当てる。
   for(let count=cols||1;count<=(cols||n);count++){
     const rows=[];
     for(let i=0;i<n;i+=count)rows.push(items.slice(i,i+count));
     if(!cols&&count!==Math.ceil(n/rows.length))continue;
     const ratios=rows.map(row=>full?max(...row.map(j=>j.ratio)):1);
     const free=h-pad*2-rows.length*(tag+gap*1.5);
     const total=ratios.reduce((a,b)=>a+b,0);
     const fit=min(free/total,full?min(...rows.map(row=>(avail-gap*row.length)/row.reduce((a,j)=>a+max(j.unit,.34),0))):avail/count*(face?1.02:1.35));
     if(!best||fit>best.fit)best={fit,rows,ratios,room:(free-total*fit)/rows.length};
   }
   const {rows,ratios,room,fit}=best,boxes=[];
   let cursor=pad;
   rows.forEach((row,k)=>{
     const ah=fit*ratios[k]+room;
     const spare=(avail-row.reduce((a,j)=>a+max(j.unit,.34)*fit,0))/row.length;
     let x=pad;
     row.forEach(j=>{
       const cw=full?max(.34,j.unit)*fit+spare:avail/row.length;
       const top=cursor+gap*.45,floor=top+ah-max(0,room)*.44;
       const {d,art,old,ratio}=j;
       let size,y,low=top+ah,cx=x+cw/2;
       if(full){size=fit*ratio/art.height;y=floor-(old?art.end:0)*size;low=floor;}
       else{
         const pt=F.point(j.id,s.view==='face'?'eye':s.view);
         const reach=d.state?min(d.height,d.width)*(j.id.startsWith('libra')?.48:.68):d.face*1.9;
         size=min(cw,ah)/reach;
         y=top+ah*.5-pt.y*size;cx-=pt.x*size;
       }
       boxes.push({...j,x:cx,y,size,left:x,top,wide:cw,high:low-top+(full?max(1,3*size):0),label:low+tag*.62,tag,full});
       x+=cw;
     });
     cursor+=ah+tag+1.5*gap;
   });
   return boxes;
 }
 function portraits(c,w,h,s,labels){
   let count=0;const boxes=layout(w,h,s),dark=s.bg==='ink';
   for(const b of boxes){
     const {x,y,size,left,top,wide,high,id,d,old,art}=b;
     c.save();c.beginPath();c.rect(left,top,wide,high+1);c.clip();
     if(b.full&&s.bg!=='clear'&&s.ink!=='shadow')shadow(c,x,y-1,size*art.width*.48,size*art.height*.014);
     if(old){c.translate(x-art.center*size,y);c.scale(size,size);F.original(c,id);}
     else F.renderActor(c,id,x,y,size,id==='kabu'?count++%6:0,s.lod);
     c.restore();
     if(b.tag)labels.push(c=>{
       const text=s.mode==='old'?(old?'本編　v0.1.0':'新作　Phase 2.8・2.9'):(F.future.includes(id)?'◇ ':'')+d.name;
       caption(c,text,left+wide/2,b.label,min(b.tag*.57,max(10,wide*.16)),wide-4,dark?'#ffebc5':'#382e3b');
     });
   }
   return boxes;
 }
 Object.assign(F,{places,colors,idsFor,layout});
 // 画質は High 固定。白黒と影だけ中間面を用い、文字を別に仕上げる。
 F.render=(canvas,w,h,s,q=1)=>{
   q=min(q,7500/max(w,h),Math.sqrt(15500000/(w*h)));
   canvas.width=Math.round(w*q);canvas.height=Math.round(h*q);
   const base=canvas.getContext('2d'),scene=s.mode==='stage',z=s.zoom/100;
   base.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   if(scene){
     const k=min(w/1600,h/900);base.fillStyle='#1b2538';base.fillRect(0,0,w,h);
     base.save();base.translate(w*(.5+s.x),h*(.5+s.y));base.scale(z,z);base.translate(-w/2,-h/2);base.translate((w-1600*k)/2,(h-900*k)/2);base.scale(k,k);
     Atelier.land(base,s.place,0);base.restore();
   }else if(colors[s.bg]){
     base.fillStyle=colors[s.bg];base.fillRect(0,0,w,h);
   }
   const layer=s.ink==='color'?canvas:HV.pen.canvas(canvas.width,canvas.height);
   const c=layer.getContext('2d');
   c.setTransform(base.getTransform());
   c.translate(w*(.5+s.x),h*(.5+s.y));c.scale(z,z);c.translate(-w/2,-h/2);
   const labels=[],boxes=(scene?F.stage:portraits)(c,w,h,s,labels);
   if(layer!==canvas){
     const mat=c.getTransform();
     if(s.ink==='shadow'){
       c.save();c.resetTransform();c.globalCompositeOperation='source-in';
       c.fillStyle=!scene&&s.bg==='ink'?'#ffedd0':'#211e2d';c.fillRect(0,0,layer.width,layer.height);c.restore();
     }
     base.save();base.resetTransform();
     if(s.ink==='gray')base.filter='grayscale(1)';
     base.drawImage(layer,0,0);base.restore();layer.width=1;
     // 顔や衣服だけを変換した後、背景と同じ面に名前を載せる。
     base.setTransform(mat);
   }
   labels.forEach(fn=>fn(base));
   if(!boxes.length)caption(base,'図鑑から選んでください',w/2,h/2,18,w-20,s.bg==='ink'?'#fff':'#75644e');
   return boxes;
 };
 F.caption=caption;F.shadow=shadow;
})(Book);
