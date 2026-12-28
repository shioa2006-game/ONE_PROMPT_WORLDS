/* 三人の制服・装備・顔は既存の筆を使う。片手の指先は Phase 2.7.1 folio.js の形。 */
((M,U,P)=>{
 'use strict';
 const {sin,cos,PI}=Math,{at,p}=P,{wave,smooth,clamp}=U;
 // 両手の奥と手前を別々に描くため、Phase 2.1 arms.js の袖・カフス・支持形を局所利用。
 const {lg}=P,{atan2,hypot}=Math,ink='#271929',rim='#532619';
 function sleeve(c,o,a,lower){
  const {sx,sy,x,y,ex,ey}=a;
  const X=lower?ex:sx,Y=lower?ey:sy,dx=(lower?x:ex)-X,dy=(lower?y:ey)-Y;
  const len=hypot(dx,dy),theta=atan2(-dx,dy);
  at(c,X,Y,1,theta,()=>{
   const color=lg(c,-24,0,24,5,'#292136','#47405b','#39334f','#282033');
   const d=lower?`M-23 3C-20-31 22-25 23-3L21 ${len}H-22Z`:`M-26 0Q0-37 28-4L23 ${len+3}Q0 ${len+31}-23 ${len+2}Z`;
   p(c,d,color,ink,2.4);
   if(o.lod){
    if(lower){
     p(c,`M-22 21Q-6-1 17 2L-13 4L-20 ${len-18}Z M21 9L3 40L18 28Z`,'#21192c8a');
     if(o.lod===2)p(c,`M17 30L16 ${len-22}`,null,'#77668965',2.8);
    }else p(c,`M-22 36L23 50L19 ${len}Q13 ${len-19}-21 ${len-14}Z`,'#1d1629a6');
   }
  });
 }
 function cuff(c,o,{x,y,ex,ey}){
  at(c,x,y,1,atan2(ex-x,y-ey),()=>{
   p(c,'M-30-2Q-24 10 29 1L26 11Q0 18-25 10Z','#8d573d',rim,1.9);
   p(c,'M-27-40Q0-49 26-42Q30-40 30-34L31 4Q15-6-12 0L-27 5Q-32 5-31 2L-31-34Z',lg(c,-29,-12,30,-15,'#c39177','#f2d5b7','#ffedcf','#ffe9d0'),rim,2.3);
   p(c,'M-29 6L-28-38L-18-41L-20 5Z','#8c5b4a47');
   at(c,20,-21,[.68,1],0,()=>U.stud(c,0,0,6.6,o.lod));
  });
 }
 const fingers={
  loose:[-13,-21,-17,11,-26,26,-22,43,-21,62,-18,76,-11,68,-10,56,-6,43,-2,62,-10,77,-23,81,-15,87,-19,94,-10,94,11,82,16,79,16,72,23,44,16,-17],
  clasp:[-15,-23,-21,16,-22,29,-18,36,-16,41,-16,60,-10,65,-10,65,-10,65,-10,65,-10,65,-8,73,1,74,4,75,11,73,21,70,24,67,29,58,25,22,15,-16],
  brace:[-15,-18,-20,13,-24,24,-27,38,-29,45,-28,53,-20,50,-20,50,-20,50,-20,50,-20,50,-20,64,-10,60,-8,70,2,63,2,63,8,66,13,55,24,34,14,-16]
 };
 function support(c,o,a){
  const {x,y,fold:k,roll}=a;
  at(c,x,y,1,roll,()=>{
   const f=U.smooth((k-.03)/.8),grip=a.s<0,start=grip?fingers.clasp:fingers.loose;
   const col=lg(c,-18,17,26,53,'#df8659','#ffdbb9','#ffe3c0','#ec9e67');
   const joints=fingers.brace.map((v,i)=>start[i]+(v-start[i])*f);
   c.beginPath();
   let j=0;
   for(const cmd of 'MLQLQLLLLQQLQLL'){
    if(cmd==='Q')c.quadraticCurveTo(joints[j++],joints[j++],joints[j++],joints[j++]);
    else if(cmd==='L')c.lineTo(joints[j++],joints[j++]);
    else c.moveTo(joints[j++],joints[j++]);
   }
   c.closePath();P.fs(c,col,rim,2.1);
   if(f<1){
    c.save();c.clip();c.globalAlpha*=1-f;
    if(grip)p(c,'M-15 57L-6 38L-4 59L6 68M7 48L11 63L16 68',null,'#aa5637',1.8);
    else p(c,'M-20 57L-14 62L-8 42L-2 34L-5 41L-1 63L-9 78L-14 80L-6 64L-8 55L-14 68L-19 66Z','#a54b32');
    c.restore();
   }
   if(f>0){
    c.save();c.globalAlpha*=f;
    p(c,'M-20 50Q-17 44-15 33M-10 60Q-7 51-5 37M2 63Q5 51 6 40',null,'#ad5135',1.8);
    p(c,'M-17 10Q3 17 18 6L12 0L-16-6Z','#a44a3955');
    if(o.lod)p(c,'M-26 45L-23 39M-16 50L-14 42M-6 51L-5 44M6 50L8 43',null,'#fff5d8',2);
    c.restore();
   }
  });
 }

 function bookCorner(c,q,fold=0){
   // 同じ輪郭を片手の下支えから両手の下支えへ。指の終点を二重に重ねない。
   c.scale(1-.12*fold,1-.25*fold);
   const {p,lg}=HV.pen;
   p(c,'M32-37L41-30L36 11Q36 16 23 19Q29 31 28 48L36 61L35 71L19 66L12 19L25 13L27 6L31 7Z','#130d2469');
   // 親指は背の奥。人差し指の腹を下縁に沿わせ、第一関節から奥へ返す。
   const shape='M-22 10Q-25 20-25 26L-31 44Q-34 54-30 61L-23 70Q-21 73-15 72Q-12 80-3 79Q4 88 14 83Q26 89 36 83Q41 79 36 77L31 76Q33 70 29 60L21 46Q24 30 18 13Q-2 14-22 10Z';
   p(c,shape,lg(c,-10,11,10,80,'#df8b59','#ffe2bb','#ffd0a1','#e18c5e'));
   c.save();c.clip(HV.pen.path(shape));
   p(c,'M-22 8L18 10L21 21Q3 16-24 20Z','#b3563866');
   p(c,'M-31 56Q-25 65-18 62Q-14 68-6 66Q-1 73 7 70Q17 76 29 71L40 69L40 90L-33 88Z',
     lg(c,0,64,0,83,'#ec9a5f','#a34d36'));
   p(c,'M-15 73Q-21 63-18 48M-3 79Q-11 68-5 49M14 83Q8 78 8 65L7 50M21 46L19 39',null,'#aa5234',1.7);
   p(c,'M25 85Q32 81 31 76L39 77L38 84Z','#ffbb7a92');
   p(c,'M31 76Q30 80 27 81',null,'#88422e',1.4);
   if(q)p(c,'M-28 40L-25 30M-14 59L-13 54M-1 65L0 59M13 67L13 61',null,'#fff1cf',2);
   c.restore();
   p(c,shape,null,'#552519',2.1);
 }

 // このページの演技データだけ、既存の数値表から眉・まぶた・口を一筆で補間する。
 const baseValues=U.faceValues;
 U.faceValues=(o,table,start,end)=>{
   if(!o.expression)return baseValues(o,table,start,end);
   const {from,to,weight}=o.expression;
   return table[from].map((n,i)=>n+(table[to][i]-n)*weight);
 };
 function emotion(a,i,t){
   let from='normal',to=({wow:'wow',joy:'happy',hit:'pain',think:i===1?'smug':'think',angry:'angry',worry:'worry',
     ready:'brave',raise:'brave',chant:'think',cast:'brave',laugh:'laugh',tired:'pout',smile:'smile',read:'think',page:'think',
     hug:'smile',run:'brave',land:'happy'})[a.action]||'normal';
   let weight=wave(t,.035,.2,.76,.975);
   if(a.float||a.action==='fail'){
     from=a.action==='fail'?'brave':'wow';
     to=a.action==='fail'?'worry':['worry','laugh','pout'][i];
     weight=smooth((t-(a.action==='fail'?.54:.26))/.115);
     if(a.action==='fail'&&t<.46){from='normal';to='brave';weight=smooth(t/.24);}
     else if(t<.24){from='normal';to='wow';weight=smooth((t-.08)/.13);}
     if(t>.74){from=to;to='normal';weight=smooth((t-.74)/.22);}
   }
   if(a.manual||a.state==='sleep'){
     from=({relief:'calm',tired:'pout'})[a.mood]||a.mood;
     to=a.state==='sleep'?'sleepy':from;weight=a.state==='sleep'?a.amount:1;
   }
   return {from,to,weight};
 }
 function plan(a,i){
   const {u,amp,level,phase,beat,power,gear,action,look}=a;
   const running=action==='run',walk=running||action==='walk';
   const isBook=i===2&&gear&&['hug','read','open','page','close','cast'].includes(action);
   const hug=action==='hug'||(i===2&&a.float>0);
   const pose=({run:'walk',think:i===2?'tilt':'study',angry:'study',laugh:'win',raise:'cast',fail:'cast',chant:'ready',worry:'tilt',
     hug:'ready',read:'watch',open:'ready',page:'watch',close:'ready'})[action]||action;
   const time=running?(2*u)%1:u,cycle=Math.min(.999999,time);
   const o=U.frame(i,{pose,t:cycle*4,mood:'blank',lod:a.lod,talk:a.talk,look,
     gear:gear?U.gear:{staff:'none',hat:false,bag:false,hammer:false,book:'none'}});
   const expr=a.expression||emotion(a,i,u);
   o.mood=expr.weight<.5?expr.from:expr.to;o.expression=expr;
   const breath=a.breath*amp,sway=sin(beat*2+phase-.73)*amp;
   const gesture=level<2?0:wave(u,.33,.46,.49,.69)+(level===3?wave(u,.01,.14,.15,.31):0);
   o.blink=a.blink;o.breath=breath;
   o.turn=look*.48;
   o.sway=clamp(.5+.15*sway+.19*o.gait+.36*o.fire-.23*o.hit)-.5;
   o.lift+=2.6*(sin(i*1.38+(walk?cycle*PI*2:o.t*(1.8+.24*o.d.k)))-breath);
   o.tilt+=.011*sway+o.turn*.058+(i===2?-.032:.034)*gesture+(action==='think'?-.07*o.a:0);
   o.nod+=a.listen||0;
   if(action==='idle'||action==='carry'){
     o.lift=-2.6*breath-gesture*2;
     o.tilt=sway*.009+o.turn*.058+(i===2?-.032:.034)*gesture;
     o.lean+=.014*gesture*(i===2?-1:1);
   }
   if(action==='raise'){o.fire=0;o.cast=wave(u,.1,.39,.63,.9);o.lean=-.075*o.cast;}
   if(action==='fail'){o.surprise=wave(u,.54,.61,.7,.92);o.lean+=.12*o.surprise;}
   if(action==='land'){
     const dip=wave(u,.38,.5,.51,.69);
     o.lift+=dip*28;o.tilt-=.115*dip;o.sway-=.57*sin((u-.46)*21)*wave(u,.38,.46,.55,.8);
   }
   o.lean+=a.float*(i===1?.07:i===2?-.03:.092*sin(beat*3))+(running?-.08:0);
   o.tilt+=a.float*(i===1?.09*sin(beat*2):i===2?-.075:.13);
   o.nod+=a.float*(i===0?1.45:i===1?-.44:.6);
   o.sway+=a.float*sin(beat*3-1)*.6;
   o.lean*=power;o.tilt*=power;o.dy*=power;
   if(i===0&&a.float)o.look=-.58*a.float;
   if(i===1&&a.float&&!a.trunk)o.watch=a.float;

   if(i===2&&gear&&(isBook||hug)){
     o.pose=action==='cast'?'cast':action==='read'||action==='page'?'watch':'ready';
     const transfer=action==='close'?1.82+2.18*smooth(u):action==='open'?2.71*smooth(u):4*u;
     o.t=hug?(a.float?.23+.598*a.float:Math.min(.828,4*u,4*(1-u))):transfer;

     o.ready=o.watch=0;o.book='auto';
   }
   const arms=U.arms(o);
   if(i===0&&a.float){
     const m=arms[1];
     m.x+=72*a.float;m.ex+=46*a.float;m.y-=48*a.float;
     m.roll-=a.float*(.86+.28*cos(beat*3));m.front=true;
   }
   if(walk){
     const turn=o.turn;o.turn=0;U.walkCycle(o,arms);o.turn=turn;
     if(running){
       for(const f of o.strides){f.ay-=44*f.lift;f.pitch+=.22*f.lift;}
       for(const arm of arms){arm.y-=40+27*arm.s*o.gait;arm.ex+=25;arm.ey-=12;arm.roll+=.32*arm.s*o.gait;}
       o.lift+=6*cos(12*PI*cycle);o.sway+=.25*sin(cycle*6*PI-.37);
     }
   }
   if(!walk&&a.float){
     // ふわりと踵が上がる。フィンは左右交互に足場を探し、ニルスは膝をそろえる。
     o.strides=[-1,1].map(s=>{
       const lift=a.float*([.48,.7,.28][i]+[.39,.27,.11][i]*s*sin(beat*3+phase));
       const offset=lift*(i===2?-18:18);
       return {s,planted:false,lift,offset,ax:(i===1?81:65)+offset,ay:850-75*lift,pitch:-.27*lift};
     });
   }
   if(i===2&&gear){
     const r=arms[0],b=arms.book,k=b?.carry||0;
     r.x-=9*(1-k);r.roll=1.37*k;
     if(!b){r.open=.46;r.front=false;}
     else{
       // 2.7.1 で胸元へ寄せたぶんだけ背表紙の開始位置を直し、開く前に差をゼロにする。
       b.x+=16.36*(1-k);b.y-=29.9*(1-k);b.turn-=.046*(1-k);
       if(action!=='page')o.t=1.5;
     }
   }
   if(i===1&&a.trunk){
     // トランク側の手は腰に戻さず、持ち手の方向へ伸ばしたまま。
     Object.assign(arms[1],{x:189,y:515,ex:140,ey:417,roll:-.31,hip:0,hand:'',front:true});
   }
   // 中庭でニルスがひもを取りに寄る。向きが逆なので画面左への一歩は局所の正方向。
   if(i===2&&a.approach>0&&a.approach<1){
     const z=a.approach, progress=smooth(z),h=490+37*progress;
     o.strides=[-1,1].map(s=>{
       const j=s>0?0:1;
       const first=smooth(4*z-j),second=smooth(4*z-j-2);
       const plant=.5*(first+second);
       const lift=sin(PI*first)+sin(PI*second);
       const offset=(s*135000*(plant-progress)+85*37*(plant-progress))/h;
       return {s,lift,planted:lift<.001,offset,ax:65+offset,ay:850-50*lift+27000*(plant-progress)/h,pitch:.06*lift};
     });
   }
   if(i===2&&a.tether){
     const m=arms[1],f=a.tether;
     m.x+=60*f;m.y-=111*f;m.ex+=27*f;m.roll-=.95*f;m.front=true;
   }
   if(i===0&&a.fluster){
     const m=arms[1],f=a.fluster;
     m.x+=55*f;m.y-=148*f;m.ex+=9*f;m.ey+=43*f;
     m.roll-=f*(1.23+.22*sin(beat*7));m.front=true;
   }
   return {o,arms};
 }
 for(const [i,id] of U.ids.slice(0,3).entries())M.rigs[id]=(c,a,pin)=>{
   const {o,arms}=plan(a,i),d=o.d;
   const tip=(x,y)=>pin('tip',x,y);
   c.save();c.translate(o.dx,-1004+o.dy);
   const upper=fn=>at(c,0,d.y,[d.sx,d.sy],0,()=>{
     c.translate(0,474);c.rotate(o.lean);c.translate(0,-474+o.lift);fn();
   });
   upper(()=>U.lining(c,o));
   // 顔の向きは支持足へ流さない。
   U.legs(c,{...o,turn:0},pin);
   if(!o.strides)for(const s of [-1,1])pin(s<0?'rightSole':'leftSole',s*(d.skirt?100:85),1004,!a.float&&!o.dy);
   upper(()=>{
     const layer=n=>{
       if(n===2&&arms.book){
         for(const m of arms)at(c,0,0,[m.s,1],0,()=>sleeve(c,o,m,true));
         // 腕のない配列で見開きだけを描く。近い側の指と袖はその後に置く。
         U.armLayer(c,o,Object.assign([],{book:arms.book}),2,tip);
         support(c,o,arms[1]);
         for(const m of arms)at(c,0,0,[m.s,1],0,()=>cuff(c,o,m));
       }else U.armLayer(c,o,arms,n,tip);
     };
     layer(0);U.torso(c,o);
     const [r]=arms,corner=id==='nils'&&a.gear,k=arms.book?.carry||0;
     if(corner&&k<.2)at(c,-r.x,r.y,1,0,()=>{
       c.globalAlpha*=1-smooth(k/.2);
       p(c,'M51-44L134-29L106 93Q106 98 101 97L43 86Z','#130e238c');
     });
     layer(1);U.cape(c,o);
     for(const m of arms){
       const suffix=m.s<0?'':'2';
       pin('shoulder'+suffix,m.s*m.sx,m.sy);pin('elbow'+suffix,m.s*m.ex,m.ey);
       pin('wrist'+suffix,m.s*m.x,m.y);
       at(c,m.s*m.x,m.y,[m.s,1],m.roll,()=>{
         pin(m.s<0?'grip':'hand',8,52);
         if(m.s<0&&corner)pin('support',-32*(1-.12*k),76*(1-.25*k));
       });
     }
     at(c,o.turn*6,(d.chin-d.y)/d.sy+o.nod*8+o.hit*5,1,o.tilt,()=>{
       c.scale(1/d.sx,1/d.sy);c.translate(-d.x,-d.chin);
       pin('eyes',d.x,d.eye);pin('head',d.x,i===1&&o.hat?25:42);
       U[id](c,o);
     });
     layer(2);
     if(corner)at(c,-r.x,r.y,1,-r.roll,()=>{
       bookCorner(c,o.lod,k);
     });
   });
   c.restore();
 };
})(Motion,Uniform,HV.pen);
