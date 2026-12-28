/* 足元と装備の接点を舞台座標で返す。顔の原寸座標は制服側で吸収する。 */
((U,A,P)=>{
 'use strict';
 U.actor=(c,i,v,opts,x,y,h,flip=false)=>{
  if(v!=='D'&&i!==3){
   const t=opts.t||0,keys=['normal','smile','laugh','wow','sad','worry','angry','brave','cry','shy'];
   const a=A.frame(i,v,v==='A'||keys.includes(opts.mood)?opts.mood||'normal':'normal',opts.pose||'idle',t,!!opts.still);
   if(opts.look!=null)a.look=opts.look;if(opts.talk!=null)a.talk=opts.talk;
   return {tip:A.actor(c,i,v,a,x,y,h,flip),eyes:{x,y:y-h*.77}};
  }
  const o=U.frame(i,opts),d=o.d,arms=U.arms(o);
  if(o.pose==='walk')U.walkCycle(o,arms);
  const inv=c.getTransform().inverse(),result={};
  const record=(name,x,y,planted)=>{
   const p=inv.multiply(c.getTransform()).transformPoint({x,y});
   result[name]={x:p.x,y:p.y};
   if(planted!==undefined)result[name].planted=planted;
  };
  const tip=(x,y)=>record('tip',x,y);
  c.save();c.translate(x,y);c.scale((flip?-h:h)/1000,h/1000);
  c.translate(o.dx,0);
  if(opts.shadow!==false){
   c.save();c.scale(1,.074);P.e(c,0,-134+o.back*192,167,165,P.rg(c,0,-130,4,166,'#69352f58','#7638314b','#7e493c38'));c.restore();
   // 広い胴の影とは別に、靴の真下の接触影は床に残す。
   if(o.strides)for(const foot of o.strides){
    c.save();c.globalAlpha*=1-.87*foot.lift;
    P.e(c,foot.s*(foot.ax+17),-1,45+6*foot.lift,5,'#451f2942');
    c.restore();
   }
  }
  c.translate(0,-1004+o.dy);
  record('foot',0,1004);
  function upper(f){
   c.save();c.translate(0,d.y);c.scale(d.sx,d.sy);c.translate(0,474);c.rotate(o.lean);c.translate(0,-474);
   c.translate(0,o.lift);f();c.restore();
  }
  upper(()=>U.lining(c,o));
  U.legs(c,o,record);
  upper(()=>{
   U.armLayer(c,o,arms,0,tip);
   U.torso(c,o);
   U.armLayer(c,o,arms,1,tip);
   U.cape(c,o);
   arms.forEach(a=>{record(a.s<0?'grip':'hand',a.s*a.x,a.y);record(a.s<0?'elbow':'elbow2',a.s*a.ex,a.ey);});
   c.save();c.translate(o.turn*6,(d.chin-d.y)/d.sy+o.nod*8+(o.low?6:0)+o.hit*5);
   c.rotate(o.tilt);c.scale(1/d.sx,1/d.sy);c.translate(-d.x,-d.chin);
   record('eyes',d.x,d.eye);
   U[i===3?'fin':U.ids[i]](c,o);
   c.restore();
   U.armLayer(c,o,arms,2,tip);
  });
  c.restore();return result;
 };
})(Uniform,Atelier,HV.pen);
