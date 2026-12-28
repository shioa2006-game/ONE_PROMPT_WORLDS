/* 図版のレイアウトと出力を共有する。単位は表示上の CSS px、舞台のみ 1600×900。 */
((F)=>{
 'use strict';
 const {data,actor,categories,measure}=F, {min,max}=Math;
 const places={
   village:['ミルデ村',['yorn','fin','tilda']],court:['学院の中庭',categories.students[1]],
   hall:['大広間',categories.faculty[1]],class:['ウル語教室',['morten','pupilB','pupilC','fin','pupilA']],
   library:['大図書館',['fin','hegel','nils']],greenhouse:['大温室',['lotta','mogo','fin']],
   hill:['風車の丘',['fin','inga','lotta']],town:['ソルベリの町',['uncle','lamper','fin','borg','petter','hanne']]
 };
 const colors={paper:'#fffaf1',white:'#ffffff',gray:'#e8e7e9',ink:'#27293f',clear:null};
 const idsFor=s=>s.mode==='stage'?s.party:s.mode==='pick'?s.ids:s.mode==='sheet'?categories[s.group][1]:s.mode==='old'?[s.id,s.id]:[s.id];
 function caption(c,msg,x,y,sz,w,color){
   c.fillStyle=color;c.font=`600 ${sz}px 'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP',serif`;
   c.textBaseline='middle';c.textAlign='center';c.fillText(msg,x,y,w);
 }
 function shadow(c,x,y,w,h,alpha=.15){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,.22,0,0,1);g.addColorStop(0,'rgba(38,18,39,'+alpha+')');g.addColorStop(1,'rgba(38,18,39,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 // 旧作はフィンの設定高 205 を基準に測定。新作は帽子・靴を含む外形高か台帳の身長比を使う。
 // 帽子などを外したまま「高さを揃える」ときのみ、見えている頭頂を採用。
 const bareTop={lotta:83,mogo:105,yorn:35,inga:12,hanne:61,lamper:89,tera:9};
 const idExtent=d=>({hegel:460,lotta:394,borg:400,mogo:770})[d.id]||0;
 function layout(w,h,s){
   const ids=idsFor(s),n=ids.length,full=s.view==='full'||s.mode==='old',face=s.view==='face';
   const tag=s.names||s.mode==='old'?min(32,max(21,h*.039)):0;
   const gap=min(w,h,960)*.013, pad=gap*1.24;
   const items=ids.map((id,i)=>{
     const d=data[id],old=s.mode==='old'&&!i;
     const crown=full&&s.equal&&!s.gear?(bareTop[id]??d.top):d.top;
     const art=old?measure(id):{width:d.width,height:1004-crown};
     const ratio=s.equal?1:old?art.height/205:d.scale*art.height/1000;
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
       let size,y,low=top+ah;
       if(full){size=fit*ratio/art.height;y=floor-(old?art.end:0)*size;low=floor;}
       else{
         // 同じ目線に揃え、くちばしや髪飾りも残す。顔は輪郭の幅、胸像は頭頂から腰までで倍率を決める。
         const eyeY=ah*(face?.57:.37);
         size=min((cw-gap)/(face?max(d.face*1.98,idExtent(d)):max(d.width*.79,d.face*1.85,idExtent(d))),eyeY/(d.eye-d.top+10),
           (ah-eyeY)/(face?d.face*.68:(1004-d.eye)*.4));
         y=top+eyeY+(1004-d.eye)*size;
         low=min(low,top+eyeY+size*(face?d.face*.86:(1004-d.eye)*.54));
       }
       boxes.push({...j,x:x+cw/2,y,size,left:x,top,wide:cw,high:low-top+(full?max(1,3*size):0),label:low+tag*.62,tag,full});
       x+=cw;
     });
     cursor+=ah+tag+1.5*gap;
   });
   return boxes;
 }
 function portraits(c,w,h,s,labels){
   const boxes=layout(w,h,s),dark=s.bg==='ink';
   for(const b of boxes){
     const {x,y,size,left,top,wide,high,id,d,old,art}=b;
     c.save();c.beginPath();c.rect(left,top,wide,high+1);c.clip();
     if(b.full&&s.bg!=='clear'&&s.ink!=='shadow')shadow(c,x,y-1,size*art.width*.48,size*art.height*.014);
     if(old){c.translate(x,y);c.scale(size,size);F.original(c,id);}
     else{
       // オーレの点灯竿の先だけが頭の横に残らないよう顔図版の左右を絞る。
       if(id==='lamper'&&!b.full&&s.view==='face'){
         c.beginPath();c.rect(x-148*size,top,296*size,high);c.clip();
       }
       actor(c,id,x,y,size*1000,{gear:s.gear});
     }
     c.restore();
     if(b.tag)labels.push(c=>{
       const text=s.mode==='old'?(old?'本編　v0.1.0':'新作　Phase 2.7.2'):(F.future.includes(id)?'◇ ':'')+d.name;
       caption(c,text,x,b.label,min(b.tag*.57,max(11,wide*.16)),wide-4,dark?'#ffebc5':'#382e3b');
     });
   }
   return boxes;
 }
 function stage(c,w,h,s,labels){
   const q=min(w/1600,h/900),dx=(w-1600*q)/2,dy=(h-900*q)/2;
   const ids=s.shot==='talk'?s.party.slice(0,2):s.party,boxes=[];
   c.save();c.translate(dx,dy);c.scale(q,q);
   c.beginPath();c.rect(0,0,1600,900);c.clip();
   if(s.shot==='talk') {c.fillStyle='#14203a42';c.fillRect(0,0,1600,900);}
   const units=ids.map(id=>max(178,data[id].width*data[id].scale*238*s.size/100000+12));
   const span=s.place==='class'&&ids.length<=5?1080:1490;
   const total=units.reduce((a,k)=>a+k,0),pad=(min(span,((ids.length-1)*364+total))-total)/ids.length;
   let now=(1600-total-ids.length*pad)/2;
   ids.forEach((id,i)=>{
     const d=data[id],talk=s.shot==='talk';
     const x=talk?(ids.length===1?800:376+i*848):now+(units[i]+pad)/2;
     const ht=talk?min(1295*d.scale**.7,725000/d.width):238*d.scale*s.size/100;
     const y=talk?43+ht*(1004-d.top)/1000:588+(ids.length===2?0:(i%2)*46);
     if(!talk)shadow(c,x,y,ht*d.width/2060,ht*.046,.39);
     actor(c,id,x,y,ht,{gear:s.gear});
     boxes.push({id,left:dx+q*(x-ht*d.width/2000),top:dy+q*(y-ht),wide:q*ht*d.width/1000,high:q*ht});
     now+=units[i]+pad;
     if(s.names)labels.push(c=>{
       c.save();c.translate(dx,dy);c.scale(q,q);
       const yw=talk?779:y+44,bw=talk?555:min(205,units[i]+pad-6);
       HV.pen.rr(c,x-bw/2,yw-26,bw,talk?112:50,13,'#171b34ee','#f3cd86',2.7);
       caption(c,d.name,x,yw+(talk?10:0),talk?38:27,bw-16,'#fff1cc');
       if(talk)caption(c,d.job,x,yw+58,25,bw-16,'#f6ce88');
       c.restore();
     });
   });
   c.restore();return boxes;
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
   const labels=[],boxes=(scene?stage:portraits)(c,w,h,s,labels);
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
   if(!boxes.length)caption(base,'人物名を選んでください',w/2,h/2,18,w-20,s.bg==='ink'?'#fff':'#75644e');
   return boxes;
 };
})(Folio);
