// 絵巻の描画。背景は場面ごと、人物は表情と仕草の組ごとに描き溜める。
const board=$('#scene'),ctx=board.getContext('2d'),land=document.createElement('canvas');
land.width=board.width=1440;land.height=board.height=720;
ctx.scale(1.2,1.2);
let landKey='',frames=new Map(),spark=null,floatText=[],last=0,finishFrame=null;
const clock=()=>performance.now()/1000;
function pulse(keys,words){spark={keys,words,start:clock()}}
function splash(id,value,color){
 const row=floatText.filter(f=>f.id===id).length;
 floatText.push({id,value,color,start:clock(),row,at:find(id)});
}
function fallFx(t){
 const beat=finishFrame;
 if(!beat)return;
 const age=clock()-beat.start;
 if(age>.85||!prefs.motion||g.loc!==beat.loc){finishFrame=null;return}
 if(beat.fall){
  const x=beat.fall.x;
  const u=Math.min(1,age/.43),v=x+(830-x)*u,y=410-360*Math.sin(u*Math.PI);
  if(u<1){
   glow(v,y,138,'#f9ad43bb');
   drawArt(ctx,beat.fall.art,'normal',t,v,y+50,100+u*118);
  }else{
   const z=(age-.43)*2.38;
   path(830,411,z*372,'#ffdda4',6*(1-z),.17);
   for(let j=0;j<16;j++)star(830+Math.cos(j*2)*300*z,388-Math.abs(Math.sin(j*5))*250*Math.sin(z*Math.PI),10*(1-z),'#ffb665',j);
  }
 }
}
function art(id,mood,t){
 const human=People.includes(id),stamp=Math.floor(t*3)%12;
 const key=[id,mood,stamp].join('/');
 if(!frames.has(key)){
  const c=document.createElement('canvas'),p=c.getContext('2d');
  c.width=human?345:510;c.height=human?438:265;
  p.translate(c.width/2,c.height-6);p.scale(human?1.26:1.56,human?1.26:1.56);
  if(human)paintPerson(p,id,mood,stamp/3);
  else paintThing(p,id,stamp/3,mood);
  if(frames.size>148)frames.delete(frames.keys().next().value);
  frames.set(key,c);
 }
 return frames.get(key);
}
function drawArt(c,id,mood,t,x,y,h){
 const a=art(id,mood,t),s=h/(People.includes(id)?378:234);
 c.drawImage(a,x-a.width*s/2,y-(a.height-6)*s,a.width*s,a.height*s);
}
function point(o,t=0){
 let {x,y,h,s}=o;
 const m=s.small&&!o.tags.includes('small')?.64:s.big&&!o.tags.includes('big')?1.34:1;
 h*=m;
 const half=(['boss','whale'].includes(o.art)?1:o.art==='boat'?.64:People.includes(o.art)?.34:.51)*h;
 x=Math.max(half+8,Math.min(1192-half,x));
 y=Math.max(h+28,y-(s.air?(o.id==='whale'?35:y>=525?42:78)+Math.sin(t*2.6+x)*8:0));
 return {x,y,h,half};
}
function star(x,y,r,col,turn=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(turn);
 ctx.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,u=i%2?.26*r:r;ctx.lineTo(Math.cos(a)*u,Math.sin(a)*u*1.3)}
 ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.restore();
}
function path(x,y,r,col,w=3,ys=1,start=0,end=Math.PI*2){
 ctx.beginPath();ctx.ellipse(x,y,r,r*ys,0,start,end);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
}
function glow(x,y,r,col){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function dots(x,y,r,h,t,kind){
 const colors={light:'#fff4a5',rain:'#98e8ff',fire:'#ffa72a',heal:'#98ffb0',cold:'#cefaff',voice:'#ffbedb',fog:'#fffcf1'};
 for(let i=0;i<8;i++){
  let u=(i*.321+t*.69)%1,X=x+r*(Math.cos(2.37*i+t)*.98),Y=y-u*h;
  ctx.globalAlpha=.52+Math.sin(u*Math.PI)*.46;
  if(kind==='rain'){ctx.strokeStyle=colors.rain;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(X,y-(1-u)*h);ctx.lineTo(X-4,y-(1-u)*h+14);ctx.stroke()}
  else if(kind==='fog'){ctx.fillStyle='#ffffffe0';ctx.beginPath();ctx.arc(X,Y,8+20*u,0,Math.PI*2);ctx.fill()}
  else if(kind==='voice'){
   ctx.save();ctx.translate(X,Y);ctx.rotate(-.2);ctx.fillStyle='#823658';ctx.strokeStyle='#fff1c8';ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(0,0,7,5,0,0,7);ctx.fill();ctx.stroke();ctx.fillRect(5,-19,3,19);ctx.restore();
  }else star(X,Y,3+u*7,colors[kind],kind==='cold'?t:0);
 }
 ctx.globalAlpha=1;
}
function entity(o,t,selected,current){
 const {s,art:id}=o,{x,y,h,half:r}=point(o,t);
 const active=spark?.keys.includes(o.id)&&clock()-spark.start<.86;
 const casting=o.id==='finn'&&spark&&clock()-spark.start<.55;
 const line=g.talk[0],mood=line?.[0]===id?line[2]||'normal':casting?'cast':active?'shock':id==='boss'&&g.step>=20?'happy':s.foe?'angry':s.heal?'happy':s.cold?'shock':s.fire?'angry':'normal';
 const cy=y-h*.49,top=y-h;
 ctx.save();
 ctx.fillStyle='#33204541';ctx.beginPath();ctx.ellipse(o.x,o.y,r*.9,11,0,0,7);ctx.fill();
 if(selected||current){
  let c=selected?'#65ffe2':'#a5ffec';
  path(x,y-3,r+11,'#714530a8',8,.23);path(x,y-3,r+11,c,4,.23);
  glow(x,cy,h*.73,c+'9c');
 }
 if(s.light||s.fire||s.cold||s.heal){
  const col=s.fire?'#ff6e24':s.cold?'#42eeff':s.heal?'#6ff69c':'#ffe358';
  glow(x,cy,Math.max(r*1.65,h*.73),col+'a5');
  path(x,cy,Math.max(r,h*.48),col+'b8',2);
 }
 if(s.rain&&s.light)for(let j=0;j<5;j++)path(x,cy,r+10+j*5,['#fd7b85','#ffcf69','#fef68b','#71edd1','#91baff'][j],6,1,Math.PI,Math.PI*2);
 if(s.air){for(let j=0;j<2;j++)path(x,y+9+j*10,r*(.9-j*.2),'#bafffc',3,.2,t+j,t+j+4.3)}
 if(s.big||s.small||s.foe||s.air)ctx.translate(0,Math.sin(x+t*2)*2);
 if(active)ctx.translate(0,-12*Math.sin((clock()-spark.start)*3.6));
 drawArt(ctx,id,mood,t+(o.x%11)*.24,x,y,h);
 if(s.fire){
  for(let i=-3;i<4;i++){
   let u=x+i*r/3,v=20+(Math.sin(i+t*6)+1)*14;ctx.beginPath();ctx.moveTo(u-14,y);ctx.quadraticCurveTo(u-20,y-14,u+6,y-v);ctx.quadraticCurveTo(u+10,y-16,u+14,y);ctx.fillStyle='#ff7531c4';ctx.fill();
  }
 }
 if(s.cold){ctx.beginPath();for(let j=0;j<8;j++){ctx.lineTo(x+Math.cos(j*Math.PI/4)*(r+6),cy+Math.sin(j*Math.PI/4)*h*.55)}ctx.closePath();ctx.fillStyle='#b9ffff44';ctx.fill();ctx.strokeStyle='#dfffff';ctx.lineWidth=3;ctx.stroke()}
 for(const k of ['light','rain','fire','cold','heal','voice','fog'])if(s[k])dots(x,y,r+11,h+18,t+(o.x%9),k);
 if(s.broken){ctx.beginPath();ctx.moveTo(x-8,cy-25);ctx.lineTo(x+6,cy-7);ctx.lineTo(x-3,cy+1);ctx.lineTo(x+9,cy+23);ctx.strokeStyle='#562c36';ctx.lineWidth=4;ctx.stroke()}
 if(selected){
  let yy=Math.max(10,top-23+5*Math.sin(5*t));
  star(x,yy,16,'#11475e');star(x,yy,12,'#8cffe6');
 }
 if(active){
  let a=(clock()-spark.start)/.86,dx=138+(x-138)*Math.min(1,a*3),dy=305+(cy-305)*Math.min(1,a*3)-95*Math.sin(Math.min(1,a*3)*Math.PI);
  const col=Tide.lex[spark.words.at(-1)]?.[5]||'#ffe681';
  ctx.globalAlpha=1-a;
  glow(dx,dy,115,'#fffed9');star(dx,dy,35,'white',a*4);
  path(x,cy,r+60*a,col,8);path(x,cy,r+60*a+8,'#fffceb',4);
  for(let i=0;i<16;i++){
   const an=i*2.4+a,d=(r*.6+a*145)*(1+i%3*.1);
   star(x+Math.cos(an)*d,cy+Math.sin(an)*d,10+i%6,i%2?'#fff9a9':'#fff',an);
  }
 }
 ctx.restore();
}
function portrait(canvas,id,mood){
 if(!canvas)return;
 const c=canvas.getContext('2d'),human=People.includes(id);
 if(id==='story'||id==='learn'||!id)id='whale';
 drawArt(c,id,mood||'normal',0,96,human?344:145,human?347:['whale','boss'].includes(id)?87:139);
}
// 魔法を重ねたときだけ舞台の上まで水の帯が昇る。
function curtains(t,hue=156){
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let j=0;j<3;j++){
  const a=ctx.createLinearGradient(0,0,0,275);
  a.addColorStop(0,'hsla('+((hue+j*43)%360)+',80%,68%,.05)');
  a.addColorStop(.67,'hsla('+((hue+j*43)%360)+',90%,58%,.36)');
  a.addColorStop(1,'hsla('+((hue+j*43)%360)+',90%,70%,.61)');
  ctx.beginPath();ctx.moveTo(-10,0);
  for(let x=-10;x<1215;x+=12)ctx.lineTo(x,135+37*j+38*Math.sin(x*.008+t+j*2)+18*Math.sin(x*.014+t*.76));
  ctx.lineTo(1210,0);ctx.fillStyle=a;ctx.fill();
 }
 ctx.restore();
}
function reunion(t){
 const c=g.finish||find('bell')?.s||{};
 curtains(t,c.fire?9:c.cold?193:c.light?35:158);
 const high=180+Math.sin(t*.8)*15;
 for(let i=0;i<5;i++){
  let r=150+(t*75+i*90)%450;
  path(799,high,r,'#d6fffc5c',2,.36);
 }
 glow(780,high,309,'#a8f3ff90');
 drawArt(ctx,'boss','happy',t,842,high+128,279);
 ctx.save();ctx.translate(469+Math.sin(t*.71)*29,high+50+Math.sin(t)*15);ctx.scale(-1,1);drawArt(ctx,'whale','happy',t,0,0,131);ctx.restore();
 for(let i=0;i<24;i++)star((137*i+t*24)%1200,435-((t*42+i*25)%453),3+4*Math.sin(t+2*i),'#fff4b3',t+i);
 for(const [j,o] of crew.entries()){
  drawArt(ctx,o.id,'happy',t,367+j*212,548-(j===1?36:0),j===1?184:210);
 }
}
function sky(t,night){
 const key=(g?.loc||'gate')+night;
 if(landKey!==key){
  let p=land.getContext('2d');p.setTransform(1.2,0,0,1.2,0,0);paintLand(p,g?.loc||'gate',night);landKey=key;
 }
 ctx.drawImage(land,0,0,1200,600);
 if(!g||g.step>=7&&!done()&&!['tower','dorm','class','cave'].includes(g.loc)){
  const x0=1170-t*12%1400;
  for(let j=0;j<11;j++){
   ctx.save();ctx.translate((x0+j*68+1400)%1400-80,58+j%3*27+29*Math.sin(j*3+t*.7));ctx.scale(.75-j%3*.15,.75-j%3*.15);
   ctx.fillStyle='#c5fff5ab';ctx.beginPath();ctx.moveTo(-32,0);ctx.quadraticCurveTo(-10,-22,21,0);ctx.lineTo(37,-12);ctx.lineTo(37,11);ctx.lineTo(21,0);ctx.quadraticCurveTo(-10,19,-32,0);ctx.fill();ctx.restore();
  }
 }
 for(let i=0;i<31;i++)star((i*83+10*t)%1220,(780+i*49-(t*16)%620)%620,2.8+Math.sin(i+t*2)*2,'#fff9b6b0',i+t);
}
function animate(tm){
 requestAnimationFrame(animate);
 if(document.hidden||tm-last<(prefs.motion?1000/27:200))return;
 last=tm;
 const t=prefs.motion?tm/1000:0;
 const finale=g?.endQueue,homecoming=finale&&g.talk.length<=8;
 sky(t,!g?'night':finale?homecoming?'sunset':'night':timeOfDay());
 if(!g){
  let y=157+Math.sin(t)*11;
  glow(802,y,165,'#acfeff72');drawArt(ctx,'whale','happy',t,815,y+22,153);
  drawArt(ctx,'lev','normal',t,1035,537,277);
  drawArt(ctx,'mina','happy',t,703,523,275);
  drawArt(ctx,'finn','cast',t,868,576,333);
  return;
 }
 if(finale||g.step===21&&g.talk.length){reunion(t);return}
 const list=finishFrame&&g.report?finishFrame.before:scene();
 if(list.some(o=>Tide.fields(o.s).includes('aurora')))curtains(t);
 const sel=g.talk.length?demo?.keys||[]:Tide.select(list,g.spell).hits.map(o=>o.id);
 for(const o of list.sort((a,b)=>a.y-b.y))entity(o,t,sel.includes(o.id),!g.talk.length&&focus===o.id);
 fallFx(t);
 floatText=floatText.filter(f=>clock()-f.start<1.28);
 for(const f of floatText){
  const o=list.find(o=>o.id===f.id)||f.at;if(!o)continue;
  let d=clock()-f.start;ctx.save();ctx.font='bold 48px Georgia';ctx.fillStyle=f.color;ctx.strokeStyle='#3e1934';ctx.lineWidth=7;
  const y=Math.max(58,o.y-o.h-d*60)+f.row*54;
  ctx.strokeText(f.value,o.x-40,y);ctx.fillText(f.value,o.x-40,y);ctx.restore();
 }
}
requestAnimationFrame(animate);
