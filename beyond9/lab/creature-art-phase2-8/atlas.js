/* 足元を原点にした生き物の登録と筆。ゲーム状態は読まない。 */
window.Atlas=(()=>{
 'use strict';
 const P=HV.pen,data=Object.create(null);
 function brush(c,o={}){
   const p=(d,fill,edge,w=2.5)=>P.p(c,d,fill,edge,w);
   const l=(d,color,w=1.6)=>p(d,null,color,w);
   const e=(x,y,rx,ry,fill,edge,w=2,rot=0)=>P.e(c,x,y,rx,ry,fill,edge,w,rot);
   const g=(...args)=>P.lg(c,...args),r=(x,y,radius,...stops)=>P.rg(c,x,y,0,radius,...stops);
   const at=(...args)=>P.at(c,...args),rr=(...args)=>P.rr(c,...args);
   const clip=(d,fn)=>{c.save();c.clip(P.path(d));fn();c.restore();};
   const pair=fn=>{for(const s of [-1,1])at(0,0,[s,1],0,()=>fn(s));};
   // 発光のたびに別のビットマップを合成せず、同じ四段階の減衰を現在の面で描く。
   const glow=(x,y,radius,color,alpha=1)=>{
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
     const halo=c.createRadialGradient(x,y,0,x,y,radius);
     for(const [pos,opacity] of [[0,1],[.25,.55],[.6,.16],[1,0]])halo.addColorStop(pos,P.a(color,opacity));
     c.fillStyle=halo;c.fillRect(x-radius,y-radius,radius*2,radius*2);c.restore();
   };
   return {c,p,l,e,g,r,at,rr,clip,pair,star:(...a)=>P.star(c,...a),glow,
     ink:'#32233b',fine:o.lod===2,detail:o.lod>0};
 }
 function add(id,d){
   if(data[id]||!d.draw||!(d.width>0&&d.height>0))throw Error('図鑑登録を確認 '+id);
   data[id]={id,variants:{},...d};
 }
 function bounds(id,state){
   const d=data[id],[width,height]=d.sizes?.[state]||[d.width,d.height];
   return {width,height};
 }
 function draw(c,id,x,y,height,settings={}){
   const d=data[id],k=height/bounds(id,settings.state).height,points={},o={state:'base',index:0,lod:2,...settings};
   c.save();c.translate(x,y);c.scale(k,k);c.lineCap=c.lineJoin='round';
   try{d.draw(c,o,(key,u,v)=>{points[key]={x:x+k*u,y:y+k*v};});}
   finally{c.restore();}
   return points;
 }
 return {data,brush,add,bounds,draw};
})();
