/* バルドルとボルグ。Phase 2.7.2 の town.js から二人分の原画パスを継承。
   y=1004 が接地。腕は肩・肘・手首の順に局所変換し、槌の柄と打点も同じ座標で測る。 */
((rigs,P)=>{
 'use strict';
 const ink='#36202b', skinLine='#743829', ironLine='#222031';
 const brass=['#904126','#f4ab4c','#fff3ac','#d88a37','#763429'];
 const steel=['#303046','#9392a5','#d6d3c9','#847d87','#403344'];
 const indigo=['#252036','#434364','#54587d','#3b3857','#292437'];
 const linen=['#a5644c','#e0ad7e','#ffe4b1','#e5b783','#ad6857'];
 const hide=['#4e2526','#994934','#c47041','#94492e','#552628'];
 const cream=['#b98576','#f1c9ab','#fff9e4','#ffe8c9','#c89278'];
 const moss=['#335b4a','#6c9552','#a4c768','#759e49','#3f6749'];
 const olive=['#31534c','#629073','#aaca85','#92b87e','#456959'];
 const leather=['#381d26','#6b352a','#965535','#653328','#361c26'];
 const light='#fff7d7';
 function kit(c,o){
   const p=(d,f,k,w=2.3)=>P.p(c,d,f,k,w),l=(d,k,w=1.6)=>p(d,null,k,w);
   const e=(x,y,w,h,f,k,v=1.5,rot=0)=>P.e(c,x,y,w,h,f,k,v,rot);
   const box=(...a)=>P.rr(c,...a);
   const g=(...a)=>P.lg(c,...a), r=(x,y,s,...a)=>P.rg(c,x,y,0,s,...a);
   const clip=(d,f)=>{c.save();c.clip(P.path(d));f();c.restore()};
   const at=(x,y,s,a,f)=>P.at(c,x,y,s,a,f);
   const pair=fn=>{for(const s of [-1,1])at(0,0,[s,1],0,()=>fn(s))};
   const stud=(x,y,k,metal=brass)=>{
     e(x,y,k,k,r(x-.37*k,y-.6*k,k*1.8,light,metal[1],metal[0],metal[3]),ink,1.5);
     if(o.lod>0)e(x-k*.3,y-k*.45,k*.43,k*.21,'#fff9d7',null,0,-.35);
   };
   return {p,l,e,box,g,r,clip,at,pair,stud,c,gear:o.gear,fine:o.lod===2,detail:o.lod>0};
 }
 // 虹彩の外輪・反射・瞳孔を共有。目尻、目頭、まぶた、眉の曲線は人物ごとに変える。
 function iris(B,aperture,x,y,w,h,colors,s){
   const {p,e,g,clip,at,l,detail,fine}=B;
   p(aperture,g(0,-12,0,12,'#c7917f','#fff7e6','#fffdf1'),'#713234',1.5);
   // 虹彩は円形のまま、瞬きの開口で隠す。
   clip(aperture,()=>at(x+B.gaze*s,(y+B.down)/B.open,[s*w/10,h/(13*B.open)],0,()=>{
     e(0,0,10,13,g(0,-12,0,12,...colors),'#391b28',1.5);
     p('M-9-6Q1-12 9-6L8 1Q1-2-9 2Z','#20132650');
     if(detail){
       p('M-8 4Q0 10 8 4Q7 11 0 12Q-8 10-8 4Z',g(0,3,0,12,colors[2],colors[3]));
       if(fine)for(let a=.24;a<3;a+=.41)l(`M${6*Math.cos(a)} ${8*Math.sin(a)}l${2.1*Math.cos(a)} ${2.8*Math.sin(a)}`,'#ffe9aa9a',.64);
       e(-1.7,8,3.2,1.3,'#fff8bd9a');
     }
     e(0,-1,4,6.3,'#231528');e(-4.6,-5.1,2.63,2.25,'#fffcff');
     e(4.6,3.2,1.45,1.27,'#fff9df');
     if(fine)e(-5.5,4.7,.79,.79,light);
   }));
 }
 function ear(B,x,y,k,green=false){
   const {at,p,g,l}=B;
   at(x,y,k,.21,()=>{
     p('M-8-6Q4-25 14-14C23-3 7 20-2 17L-12 12Z',g(0,-16,9,10,green?'#d5e3a6':'#ffd3a6',green?'#729776':'#de8262'),green?'#375447':skinLine,2.1);
     p('M-3 4C-1-7 9-13 11-7Q8-11 4-2Q8 8-2 10Z',green?'#8f7c5b':'#ad4d3f');l('M-4 9Q3 16 8 6',green?'#eddb95':'#ffbf89');
   });
 }
 // 素手を下ろす。握った手は各道具を通す向きに合わせて別に描く。
 function hand(B,x,y,k,a,col,edge,cuff=null){
   const {at,p,l,g,detail}=B;
   const [shade,mid,bright]=col;
   at(x,y,k,a,()=>{
     p('M-20-22L-18-5Q-24 7-22 16L-17 37Q-7 44 8 40L22 23Q27 10 19-7L18-23Z',g(-23,0,22,9,mid,bright,mid),edge,2.3);
     p('M-20-22L-17-8Q0-3 21 4L17-21Z',shade+'92');
     if(cuff)cuff();
     p('M-16 26Q-17 42-11 44Q-5 48-2 44Q3 47 7 43C16 43 19 33 22 23L24 11Q20 2 11 4Q5 3 2 10L-11 15Z',g(-7,7,10,44,bright,mid,mid,shade),edge,1.86);
     l('M-3 44L1 33L4 25M8 42L12 32L14 24M3 10Q2 21-4 24',edge,1.4);
     p('M-19-1Q-27 7-25 19L-24 30C-21 35-14 33-13 27L-11 17L-5 12Q-1 8-4 1',g(-24,0,-6,19,mid,bright,mid),edge,2);
     if(detail){l('M-22 28L-22 23L-17 23L-16 27M-5 39L-9 38M5 39L2 38M13 37L11 36',shade,1.2);l('M-21 8L-18 3M11 9L16 7',bright,1.35);}
   });
 }
 // 裾から覗く靴も、靴底、甲、革紐、金具を描き分ける。
 function shoe(B,x,y,k,metal=false){
   const {at,p,l,g,stud,e,detail}=B;
   at(x,y,k,0,()=>{
     p('M-40-27L-42-5Q-21 0-9-2L-8-6L4-2Q43 5 81-4L81-19Q72-30-40-27Z',g(-33,0,77,0,'#1b1827','#5b403c','#321e29'),ink,3);
     p('M-36-109Q-40-92-34-74Q-47-50-39-19Q1-6 78-14Q88-39 49-55L34-72Q38-78 37-104Z',g(-43,0,60,0,...leather),ink,3.1);
     p('M-35-98L-24-61L-8-52L-30-46L-23-30L-10-11L-38-20Q-45-39-35-76Z','#20152870');
     p('M-17-15C-12-53 26-59 53-53Q83-43 80-17Q47-8-17-15Z',g(30,-57,42,-14,...(metal?steel:hide)),ink,2.25);
     l('M-33-65Q-6-81 36-70M-27-54Q0-70 42-62','#391925',3.6);
     l('M-33-67Q-6-83 36-72M-27-56Q0-72 42-64','#cf8d57',1.54);
     e(40,-42,18,4.6,metal?'#fff9ce96':'#ffaa6b88',null,0,-.06);
     l('M-39-18Q6-6 78-14','#c28854',2.6);
     if(detail){l('M25-43l9-4M30-41l11-5',light,1.3);l('M-19-9L-11-9M9-8L67-8','#a77354',1.35);}
     if(metal){stud(-4,-25,4);stud(14,-39,4);}
   });
 }


 const clamp=v=>Math.max(0,Math.min(1,v));
 const ramp=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
 const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
 const pivot=(B,x,y,r,f)=>B.at(x,y,1,r,()=>{B.c.translate(-x,-y);f()});

 // 表情と身体に別の解放時刻を置く。顔は不透明な単一パスで描く。
 function signals(B,o){
   const {u,action:a,amp,t,level,power,float:f,mood:m}=o;
   const beat=(x,b,c,d)=>pulse(u,x,b,c,d);
   const acting=beat(.07,.28,.69,.96);
   const troll=o.id==='borg';
   const posing=a==='smile'?acting:0;
   const laughing=a==='laugh'?beat(.06,.24,.73,.95):0;
   const startled=a==='wow'?beat(.1,.19,.51,.88):0;
   const smile=Math.max(m==='smile'||m==='happy'||m==='relief'?1:0,o.manual?0:posing);
   const laugh=Math.max(m==='laugh'?1:0,o.manual?0:laughing);
   const wow=Math.max(m==='wow'?1:0,o.manual?0:startled);
   const worryTilt=m==='sad'?.18:0;
   const pain=a==='hit'?beat(.18,.255,.35,.8):0;
   const heave=Math.sin(6*Math.PI*u);
   const idle=level>1?amp*pulse(u,.21,.37,.58,.76):0;
   const roll=level>2?.28*Math.sin(4*Math.PI*u):0;
   const chuckle=laughing*(.58+.42*Math.sin((o.id==='borg'?8:13)*t));
   const worry=Math.max(m==='sad'||m==='worry'?1:0,troll||o.manual?0:f);
   const stern=m==='angry'?1:m==='brave'?.63:0;
   const study=m==='think'?1:m==='tired'?.55:0;
   const gazeDown=m==='think'||m==='sad'?2:0;
   B.o=o;
   B.gaze=(troll?5:3)*o.look;
   const squeeze=(m==='sad'?.18:m==='tired'?.49:m==='relief'?.75:0);
   B.open=(1-o.blink)*(1-.97*laugh-.17*smile-.38*study-.74*pain)*(1+.16*wow)*(1-squeeze);
   B.browY=3*stern-8*wow-4*worry-3*laugh-2*smile;
   B.browR=.25*worry-.14*stern+.16*study+.07*wow+worryTilt;
   B.joy=Math.max(smile,laugh);
   B.worry=worry;B.wow=wow;B.stern=stern;
   B.lips=Math.max(o.talk,laugh*(.52+.48*chuckle),.76*wow,o.manual?0:.4*f,.33*pain,m==='happy'?.47:0);
   B.down=(troll?7:3)*f-1.3*wow+gazeDown;
   B.lean=power*(.03*startled+.065*pain-.023*chuckle)+.005*o.breath*amp;
   B.bob=-3*o.breath*amp+power*(-8*startled+16*pain-9*chuckle-.8*idle);
   B.neck=(troll?19:12)*f-5*posing-9*startled-8*chuckle+5*pain;
   B.tilt=.027*idle+.02*roll+.052*posing+.075*study+.024*chuckle+.065*startled+.063*f;
   B.fx={beat,smile,wow:startled,pain,chuckle,idle,roll,heave,f,power};
 }
 // 閉眼でもまぶたの線幅を残す。
 function eyelids(B,troll,draw){
   const k=Math.max(0,B.open);
   const y=(1-k)*(B.joy>0?-2:5);
   if(k>.055) B.at(0,y,[1,k],0,draw);
   if(k<.38){
     const up=B.joy>.4;
     B.at(0,y,[troll?1.16:1,up?-1:1],0,()=>{
       B.l('M-21 0Q1 10 23-2',troll?'#302333':'#3c1420',4*(1-k/.38));
     });
   }
 }
 // バルドル。目尻の上がり、飴色の瞳、銅の髪はロッタの親族のしるし。
 function smithHair(B){
   const {p,l,g,at,pair,detail,fine}=B;
   p('M-96 4Q-110-12-101-37Q-112-53-103-73L-115-85Q-99-84-87-93Q-94-101-93-117Q-84-105-74-107Q-35-141 12-131Q37-130 49-142L46-126Q76-121 91-98L105-103L99-85Q115-61 103-27Q110-11 98-1L88 22L76 8Q86-35 61-59Q54-43 21-45L28-54Q-2-45-26-55L-46-65Q-76-56-76-16L-74 21Z',g(-29,-137,6,4,'#ec813c','#ca4728','#992421','#5e1924'),ink,3);
   pair(s=>at(0,0,1,0,()=>{
     p('M93-90Q106-75 101-52L93-58Q98-22 87-7Q89-27 68-64L82-56L78-84Z','#812220');
     l('M96-75Q99-53 85-37M78-89Q74-76 84-64','#f28240',1.9);
     p('M101-62Q101-37 89-24L95-42L90-39L97-58Z',s===1?'#e98547':'#ffae55');
   }));
   p('M-85-98Q-62-130 4-130Q21-130 46-140Q39-117 21-111Q47-120 68-94L59-95Q98-61 73-57Q48-54 32-70L39-59C13-46-42-56-49-84Q-43-68-64-56Q-79-49-97-69Q-74-70-85-98Z',g(-23,-125,10,-52,'#ffae56','#eb6333','#af2c20','#732023'),'#682125',2.3);
   p('M-81-103Q-39-132 15-125Q-12-121-29-111L-3-113Q-46-100-34-70L-48-85L-52-82L-63-104L-66-83Z','#b33222');
   p('M-71-102Q-46-128-5-127Q-35-122-41-110L-34-111L-44-99L-47-104L-61-93Z M-99-68L-84-88L-84-75M22-112Q56-114 72-87L57-99L55-92Z','#ffbb62');
   p('M-23-86Q-9-82 3-87L-7-91Q10-102 28-98Q5-88 28-72Q-4-65-23-86Z','#c54629');
   l('M-42-84Q-19-54 17-62M-69-85Q-62-71-81-65M-25-71Q-6-53 18-56M37-87Q45-73 69-69','#ff9345',2.5);
   if(detail)l('M-62-113L-48-120M-56-112L-39-118M-85-89L-81-84M-10-105Q16-108 36-125M12-93L19-91M48-101L58-92','#ffdb8c',1.4);
   if(fine)l('M-7-122Q13-126 27-124M-71-88Q-65-78-72-70M35-82Q48-62 62-63M-26-83Q-21-76-14-72M-17-91L-12-88','#742121',1.16);
 }
 function smithHead(B,pin){
   const {p,l,g,e,at,pair,stud,r,fine}=B;
   at(0,145,1,0,()=>{
     pin('eyes',0,0);
     pin('head',0,-66);
     pair(s=>{ear(B,87,7,1.15);if(s<0)stud(96,25,5.8)});
     p('M-86-33Q-88-113-5-111Q85-109 87-50L86 28Q83 79 5 98Q-77 86-86 30Z',r(-18,3,112,'#ffdeb3','#f8b579','#df895c','#ab503b'),ink,2.7);
     p('M-86 11Q-68-31-56-52Q-44-32 13-36L10-42Q54-31 64-47L85 2L88-66L-67-92Z','#ad423b8a');
     smithHair(B);
     pair(s=>{
       e(49,15,32,18,r(42,14,30,'#eb574aa6','#ec644200'));
       at(39,-1,1,0,()=>{
         eyelids(B,false,()=>{
           iris(B,'M-21 3Q-14-13 5-12Q19-12 23-8Q17 11 0 11Q-13 11-21 3Z',-2,0,11.7,12.4,['#482028','#a63b15','#f78325','#ffe669'],s);
           p('M-23 4Q-22-8-4-13Q13-18 28-12L21-10L26-8L22-5Q7-15-11-6Z','#3c1420','#3c1420',1.5);
         });
         at(0,B.browY,1,B.browR,()=>{
           p('M-26-19Q-41-24-21-27Q-11-27 7-35Q22-42 31-25L18-29Q9-27-3-22Q-17-15-26-19Z M-28-17l-5-7 11 3Z',g(0,-34,0,-17,'#ac451e','#65151e'),'#5a201c',1.88);
           l('M-21-22L6-31M10-33L20-33','#e16636',1.2);
         });
         l('M19 4L28 5M17 7L24 11M-12 10Q-3 16 7 13','#ac4430',1.3);
       });
       if(fine){for(const [x,y] of [[35,17],[42,20],[51,16]])e(x,y,1.4,1.55,'#9d432b');l('M7-22L4-14','#bd5938',1.25);}
     });
     // 双鬢から顎へ続く髭。下唇の見える面積を空ける。
     p('M-86-17L-75-7Q-67 33-42 30Q-27 27-25 35Q-35 48-18 57Q0 63 18 57Q32 49 25 35Q27 27 42 30Q67 33 75-7L86-17Q91 14 83 32L93 29Q91 53 74 65L80 69Q71 79 55 86L57 94L34 98Q17 119-4 115L-1 108Q-30 113-48 92L-64 94L-60 84Q-77 77-85 61L-75 60Q-88 47-93 23L-83 29Z',g(-16,18,14,114,'#ff8c38','#bc3920','#8d221f','#551724'),ink,2.75);
     pair(()=>{
       p('M70 24Q61 54 38 56L57 56Q44 74 23 78Q30 67 17 62L26 56L35 43L36 35Q53 39 70 24Z M12 78L1 96L-3 73Z','#92201e');
       l('M73 19L78 7M65 48Q51 65 45 62M31 54Q23 65 17 64M13 67L9 75M66 62L53 74M30 84L18 92','#ff8035',2.1);
       l('M35 25Q47 17 54 22M73 31L77 23M66 38L69 32M38 57L36 60','#ffbe5d',1.55);
     });
     // 笑いでは顎を下げる。高所では笑みがすぼむ。
     const {c,lips,worry,wow,stern,joy}=B;
     const half=33-10*worry-13*wow-4*stern+4*joy;
     const corner=36+11*worry+9*wow+5*stern-2*joy;
     const bottom=54+14*lips-6*stern;
     c.beginPath();
     c.moveTo(-half,corner+2);
     c.quadraticCurveTo(-4,39-11*worry-10*wow,half,corner-2);
     c.bezierCurveTo(.62*half,bottom+6,-.5*half,bottom+6,-half,corner+2);
     c.closePath();
     P.fs(c,'#681e25','#662220',2);
     c.save();c.clip();
     at(0,-4*worry-8*wow,[1-.22*wow,1],0,()=>{
       p('M-31 35Q6 26 28 31Q14 44-1 45Q-18 45-31 35Z','#fff7d9');
     });
     e(-1,bottom+2,17,7,'#ff8868');
     c.restore();
     p('M-51 34Q-33 37-24 23Q-10 15 0 23Q17 11 31 23Q44 30 53 26Q40 42 8 34L1 30Q-29 48-51 34Z',g(0,17,0,43,'#f2762c','#ae361f','#661522'),'#6c1c21',2);
     l('M-33 34L-15 26M12 24Q20 22 34 30','#ff9d3f',1.8);
     p('M-10 7Q-23 14-9 23Q2 28 14 20Q20 13 9 7',g(0,7,0,25,'#f6b07b','#e4784b','#b4422c'));
     l('M-15 14Q-16 22-7 21M3 23Q8 24 13 20','#873127',1.8);
     e(-4,12,5,2.5,'#ffe9b6');
   });
 }
 const smithWrist=.13, hammerAngle=-.55, smithHand=1.48, hammerScale=.925;
 function forgeHammer(B,pin){
   const {p,g,l,box,at,stud}=B;
   at(0,0,hammerScale,hammerAngle,()=>{
     // 柄頭を握りの内側に収め、槌頭と手首の距離、柄の軸は保つ。
     box(-11,3,22,137,6,g(-10,0,11,0,...hide),ink,2.5);
     l('M-7 19L-6 103','#f7b85a',1.5);
     pin('shaft',0,27/(smithHand*hammerScale));
     pin('axis',0,80);
     for(let y=37;y<=86;y+=12)l(`M-10 ${y}l20 6`,'#612e21',3.1);
     box(-15,89,30,23,3,g(-12,0,14,0,...brass),ink,2);
     p('M-86 108L-73 101L-32 110L-20 102H20L31 111L76 114L76 158L30 163L20 172H-19L-27 166L-73 176L-86 169Z',g(0,98,0,178,'#cdc4bc','#615665','#423748','#271e31'),ink,3);
     p('M-86 109L-71 118L-70 164L-86 169Z M-20 102L-10 116L20 117L32 108L18 101Z M-71 103L-66 116L-23 122L-31 110Z M35 113L74 115L74 126L35 121Z',g(0,101,8,166,...steel),ink,1.7);
     l('M-85 110L-70 103L-31 111M-81 112L-71 120L-69 162M23 116L32 121L75 126',light,1.65);
     box(-16,115,37,45,5,g(0,114,0,161,...brass),ink,1.8);stud(2,137,9,steel);
     pin('tip',-80,140);
     pin('impact',-86,140);
     p('M-11 23H11V45Q-2 42-11 48Z',g(0,27,0,48,'#391725c7','#42162000'));
   });
 }
 // 右手を下げた鍛冶屋。反転した片腕の中で外側が +x。腕当ての下から甲を一続きにする。
 function hammerGrip(B,pin,cuff){
   const {at,p,l,g,r,detail,fine}=B;
   at(196,518,smithHand,smithWrist,()=>{
     pin('grip',Math.sin(-hammerAngle)*27/smithHand,Math.cos(hammerAngle)*27/smithHand);
     pin('wrist',0,0);
     // 奥へ畳んだ指の側面。槌を持ち上げる時も同じ手首から柄へ変換する。
     p('M-16 6L16 3L27 23C34 32 26 44 20 42Q11 49 3 45Q-12 46-16 29Z',
       g(2,25,1,44,'#9c3c23','#bf5930','#e4804a'),skinLine,2.1);
     forgeHammer(B,pin);
     // 虎口から斜めに柄が出る。小指側の山は甲に続き、爪は奥を向く。
     const k=B.squeeze;
     // 握り込みで親指の腹だけを柄に回す。手首から甲へは同じ面を保つ。
     const web=`C${-2+11*k} 28 ${4+15*k} ${42-7*k} ${-5+11*k} 41`;
     const back='M-19-18L18-17C18 1 26 6 29 17L31 25Q34 34 28 36Q25 37 23 33Q20 35 17 30Q12 31 9 26L6 25'+web+'C-11 41-15 35-18 29Q-25 16-21 5Z';
     p(back,r(18,5,43,'#ffbd83','#f49a60','#db7243','#ac4c2c'),skinLine,2.15);
     p('M-19-10L19-10L21 1Q7-5-20 1Z','#8232286c');
     p('M-21 10Q-16 20-7 22L-1 20Q-7 29-3 40Q-10 39-15 32Q-21 25-21 18Z','#9c38293e');
     p('M25 15Q32 23 30 31L28 35L23 31L19 31L16 28L11 28L6 24L10 19Q17 21 25 15Z','#a43e2539');
     l('M6 25Q1 24-2 17M23 33Q25 29 22 25M17 30L16 24M9 26L10 23','#963e28',1.42);
     at(k*9,0,1,0,()=>{
       l('M-7 31Q-6 36-4 36','#963e28',1.42);
       if(detail)l('M-9 34Q-7 37-5 36','#ffd197',1.63);
     });
     if(detail){
       l('M24 9L27 15M20 17L18 16M12 18L10 18','#ffd197',1.63);
       l('M-15 27L-12 26M26 27L25 24','#b45030',1.15);
     }
     if(fine)l('M26 18L27 21M4 8L6 11','#ffe1ac',.95);
     cuff();
   });
 }

 // 肘の回転軸を上腕の丸みに収め、打ち込みにかけて肩、前腕、重い槌を順に返す。
 function smithMotion(B){
   const {beat,idle,wow,pain,heave,f,chuckle,power}=B.fx;
   const {action:a,u}=B.o;
   const blow=a==='strike';
   const lift=a==='raise';
   const ready=a==='ready'||lift||blow?beat(.035,.2,.70,.94):0;
   // 肩から始動し、振り下ろしの後半で槌頭が加速する。
   const rise=(lead,lag)=>blow?
     ramp(u,.18+lead,.36+lag)*(1-ramp(u,.393+lag,.52)**2.6):
     lift?beat(.18+lead,.4+lag,.62,.84):0;
   const drive=blow?beat(.41,.52,.54,.67):0;
   const shock=blow?beat(.52,.558,.564,.63):0;
   const beat1=beat(.31,.39,.4,.48),beat2=beat(.5,.57,.59,.715);
   const chest=a==='chest'?beat(.055,.27,.72,.968):0;
   const thump=chest*(beat1+beat2);
   const upper=rise(-.025,0),lower=rise(0,.022),wrist=rise(.029,.036);
   const tension=.88+.12*power;
   B.lean+=power*(.027*ready+.055*upper-.112*drive+.047*f+.018*thump);
   B.bob+=(-7*upper+19*drive-6*shock-6*thump)*power;
   B.tilt+=-.04*ready-.073*lower+.086*drive-.089*f-.038*thump;
   B.neck+=11*drive-6*lower-6*chest;
   B.gaze-=2*ready;
   B.down+=1.8*ready-3.2*upper;
   B.open*=1-.23*ready-.48*thump-.49*drive;
   B.browR-=.079*ready;
   const half=chest*1.31+.28*thump;
   B.squeeze=clamp(.65*ready+.35*lower+.35*drive+.4*f);
   const idleArm=.006*B.o.breath*B.o.amp+.01*idle;
   const shoulder=idleArm-(.185*ready+.305*upper-.035*drive+.13*f)*tension-.07*pain;
   const forearm=-(.77*ready+.78*lower-.02*drive+.19*shock+.16*f+.045*f*heave)*tension-.067*chuckle;
   const turn=-.35*ready-.13*wrist+.23*f;
   // 打面を水平にする向きから肩と肘による回転を引く。命中直前まで手首は追随。
   const contact=-Math.PI/2+B.lean-shoulder-forearm-smithWrist-hammerAngle;
   const align=blow?beat(.502,.52,.535,.58):0;
   B.arms=[
     [shoulder,forearm,turn+align*(contact-turn)],
     [idleArm-.22*upper-.13*drive-.15*wow-.1*chest-.33*f-.07*pain,
      half-.085*upper-.12*wow-.07*chuckle-f*(.6+.28*heave),
      .08*thump-.05*chest-.08*f]
   ];
 }
 function smithArm(B,pin,s,front){
   const {at,p,g,l,stud,gear}=B;
   const [shoulder,elbow,wrist]=B.arms[s<0?0:1];
   const tag=name=>s<0?name:name+'2';
   pivot(B,149,286,shoulder,()=>{
     if(!front){
       pin(tag('shoulder'),149,286);
       pin(tag('elbow'),184,382);
       p('M106 246C185 225 226 276 217 343L127 366Z',g(147,256,175,355,'#776777','#51435b','#352941'),ink,3);
       p('M133 330L196 311Q226 344 222 378C226 436 144 438 144 382Z',
         g(135,400,239,375,'#8c402f','#d37745','#f6aa72','#ffa975','#c15b37'),ink,3);
       p('M153 370Q180 384 200 367L181 389L152 401Z','#ae492d92');
       l('M166 376Q195 380 209 357','#b75534',2);
       l('M195 339Q209 342 211 352','#ffcb8b',2.3);
       p('M131 314Q172 295 215 292L223 300L220 310L227 318L225 334Q181 337 139 358L124 331Z',g(124,325,226,304,...cream),ink,3);
       p('M128 328Q167 324 184 311L177 319L201 312L142 343Z M194 327L209 312L220 313Z','#ae705a9a');
       l('M134 321Q166 307 213 301M144 341Q177 326 208 325','#fff4ca',2);
       return;
     }
     pivot(B,184,382,elbow,()=>{
       // 肘頭の片側は上腕に溶け込ませる。前腕の向きが変わっても隙間を作らない。
       p('M144 382Q175 365 222 378Q249 407 230 473L166 475Q133 426 144 382Z',
         g(135,400,239,375,'#8c402f','#d37745','#f6aa72','#ffa975','#c15b37'));
       p('M144 383Q142 414 166 435Q152 414 154 382Z','#984a31ae');
       l('M222 378Q249 407 230 473M166 475Q133 426 144 382',ink,3);
       p('M146 382Q167 380 181 389Q164 431 181 456L151 451L146 402Z M216 376Q206 397 202 404L226 387Z','#ae492d92');
       l('M170 418Q177 399 196 389M218 378Q228 388 229 403','#b75534',2);
       l('M191 400L182 414M227 409L225 425','#ffcb8b',2.3);
       at(196,487,1,s<0?smithWrist:-.04,()=>{
         p('M-45-48Q-17-39 44-47L31 20Q-6 29-32 20Z',g(-44,0,44,0,...leather),ink,3);
         for(const y of [-43,-15,8]){
           p(`M-42 ${y}Q4 ${y+10} 42 ${y}L39 ${y+12}Q3 ${y+20}-39 ${y+12}Z`,g(-40,0,41,0,...hide),ink,2);
           stud(13,y+10,4);
         }
       });
       pivot(B,196,508,wrist,()=>{
         const k=s<0?smithHand:1.41;
         if(s>0||!gear){
           pin(tag('wrist'),196,520);
           pin(s<0?'grip':'hand',196,539);
         }
         const cuff=()=>at(0,-20,.75,0,()=>{
           p('M-36-2Q4 6 36-2L31 16Q2 21-31 16Z',g(-30,0,32,0,...hide),ink,2.6);
           l('M-32 2Q0 9 32 2','#daa063',1.65);stud(11,9,4.5);
         });
         if(gear&&s<0)hammerGrip(B,pin,cuff);
         else hand(B,196,s<0?518:520,k,s<0?smithWrist:-.04,['#9a422b','#ce6b40','#ffa86e'],skinLine,cuff);
       });
     });
   });
 }
 function smith(B,pin){
   const {p,l,g,e,at,pair,stud,box,gear,fine}=B;
   const {heave,f}=B.fx;
   smithMotion(B);
   pair(s=>pivot(B,82,582,-f*(.13+.085*s*heave),()=>at(82,0,1,0,()=>{
     p('M-78 514L54 506Q74 597 56 685L63 712L49 779L41 829H-45L-52 736L-43 709Q-55 653-78 605Z',g(-66,550,55,590,'#211923','#514251','#423445','#281f30'),ink,3.4);
     p('M-54 630L4 704L-42 677L-37 711L-13 726L-41 770L-42 801L-50 736L-42 710Z M44 653L22 723L58 708L48 690Z','#2515227f');
     l('M21 687L11 715L28 704M-9 771L38 744','#645263',2.8);
     p('M-48 772Q7 789 54 770L47 863L51 884L42 931H-42L-45 857Z',g(-50,809,48,811,...leather),ink,3.3);
     for(const y of [784,837]){box(-54,y,111,27,8,g(-50,y,53,y+18,...hide),ink,2.6);box(10,y-3,32,33,4,g(14,y,14,y+33,...steel),ink,2);box(17,y+5,19,18,3,leather[0]);}
     l('M-33 816L-33 831M-34 890L-36 911','#bc7751',2.4);
     shoe(B,0,1001,1.19,true);
     pin(s<0?'foot':'foot2',0,1004,!f);
   })));
   at(0,580+B.bob,1,B.lean,()=>{
     B.c.translate(0,-580);
     pair(s=>smithArm(B,pin,s,false));
     p('M-57 199L-50 226L-152 248Q-158 335-133 398L-121 468L-142 573L0 603L146 573L119 458Q172 299 148 248L56 226L52 198Z',g(-31,239,14,520,'#786577','#43344b','#302638'),ink,3.3);
     p('M-54 223Q-46 251-70 253L0 314L71 251Q53 247 55 216Z',g(0,227,0,306,'#732e22','#c5673a','#ffb47a'),ink,2);
     pair(()=>{
       p('M66 227L110 235L67 301L35 284Z',g(51,232,73,303,...indigo),ink,2.25);
       p('M96 231L117 237L92 364L69 352Z',g(79,280,112,288,...hide),ink,2);
       l('M111 238L93 317','#fac068',1.7);
     });
     p('M-87 299Q0 324 87 299L123 453L149 681Q75 717 0 700Q-99 714-148 680L-123 458Z',g(-139,363,152,412,'#652d25','#b65f34','#bc6c3b','#934629','#532129'),ink,3.4);
     p('M-130 540L-78 675L-120 654Z M-102 436L-77 389L-93 413L-60 314Z M67 326L90 428L62 395L98 455L119 425Z M38 508Q146 613 113 673L143 667L121 501Z','#501f263d');
     l('M-86 308Q-8 330 86 308M-138 674Q-36 708 3 690Q69 704 139 674','#f19144',3);
     pair(()=>{
       l('M86 329L115 460L139 673','#582324',2.1);stud(75,323,8);
       if(fine)l('M32 357l7-4M51 426l13-4M65 643l-8 5M107 661l13-4M74 570l-11 8M83 556l9-5','#edb376',1.1);
     });
     // 炉の炎は工具を外したときにも革の焼印に残る。
     p('M-53 358Q0 370 53 358L48 421L1 438L-48 420Z',g(-46,370,47,416,...hide),'#522421',2.4);
     l('M-52 368Q0 382 52 368M-42 408L-2 426L45 414','#f6b466',1.6);
     p('M-4 419Q-26 414-13 394L-11 401Q0 394-2 382Q10 389 9 401L15 395Q26 412 5 420Q12 414 4 404L-4 410Z','#fda54e','#793122',1.8);
     p('M-121 436L-127 482L-141 550L-93 521L-110 489Z M122 446L139 543L90 507L108 452Z',g(-17,430,-5,528,'#53262b','#44212b'),ink,2.8);
     p('M-134 452Q0 464 135 451L141 492Q0 509-141 491Z',g(0,450,0,496,...leather),ink,3);
     box(-38,451,76,53,7,g(-27,450,-17,509,...brass),ink,3);
     box(-28,460,56,35,5,'#603227',ink,2);box(8,474,27,6,3,'#ffc55d',ink,1.2);
     if(gear){
       at(107,494,1,-.11,()=>{
         p('M-13-4Q-31 20-9 43L15 134L24 132L4 36Q-16 16-13-4ZM11-5Q32 13 8 43L-9 137L-18 135L-4 36Q12 17 11-5Z',g(-17,0,20,0,...steel),ironLine,2.3);
         stud(0,36,6,steel);box(-24,59,47,29,3,g(-25,0,24,0,...hide),ink,2.3);stud(-16,74,4);stud(14,74,4);
       });
     }
     p('M-129 497L-107 510Q-51 533-12 533L-104 521L-72 557L-92 550L-122 541Z M90 493L123 506L120 518L74 508Z','#4a1b2358');
     l('M-76 514L-31 523M-97 543L-39 574M-108 569L-87 624M-6 685L25 679M-103 349L-119 409','#e4955685',2.7);
     at(B.gaze,222+B.neck,1,B.tilt,()=>{
       B.c.translate(0,-222);
       smithHead(B,pin);
     });
     pair(s=>smithArm(B,pin,s,true));
   });
 }
 // ボルグ。体格と対照的な、小さく内側へ集まる口や眉。冠は髪として残す。
 function crystal(B,x,y,k){
   const {at,p,g,l}=B;
   at(x,y,k,0,()=>{
     p('M0-23L19 0L0 24L-19 0Z',g(-13,-17,11,22,...brass),ink,2.1);
     p('M0-17L13 0L0 17L-13 0Z',g(0,-19,0,17,'#eef7b9','#3ec9b3','#19545a'),'#583d36',1.3);
     p('M-13 0L0-17L6-1L0-5Z','#fffce2');
     p('M7-2L13 0L0 17L4 3Z','#116769');l('M-9 1L-3 10','#a6f4d3',1.4);
   });
 }
 function crown(B){
   const {p,e,g,l,at,fine,r}=B;
   function daisy(x,y,k,a,blush){
     at(x,y,k,a,()=>{
       for(let i=0;i<5;i++)at(0,0,1,1.2566*i,()=>{
         p('M0 0C-19-8-8-23 0-18C10-25 18-6 0 0Z',g(0,-17,-1,1,'#fffce9',blush?'#ffb6a7':'#ffed94'),'#855431',1.3);
         if(fine)l('M0-12V-6',blush?'#eb8978':'#e6aa41',1);
       });
       e(0,0,6,6,r(-2,-3,9,'#fff59f','#f3a421','#c7611c'),'#a65a2a',1.3);
     });
   }
   p('M-104-72Q-127-96-106-116Q-125-150-78-133Q-56-157-31-131Q0-166 17-144Q44-173 77-134Q103-132 100-110Q128-89 100-65Q77-71 61-55Q42-58 27-49Q11-45 2-54Q-12-40-37-61Q-61-52-76-69Q-93-62-104-72Z',g(-12,-144,17,-48,...moss),'#263d35',2.75);
   const tuft=(x,y,a,k)=>at(x,y,k,a,()=>{
     p('M0 0Q-11-4-15-16Q-30-17-21-39Q-12-42-4-36Q5-58 21-41Q27-29 16-26Q29-9 0 0Z',g(-8,-42,15,-3,'#b4db63','#74a639','#2c6d44'),'#355e37',1.55);
     p('M-20-31Q-11-43-6-25Q6-51 14-36L7-35Q3-22-4-20Z','#d0e772');
     if(fine)l('M-13-25L-8-23M0-8L11-22','#bbd071',1.7);
   });
   for(const item of [[-67,-90,-.55,1.29],[-21,-99,-.39,1.22],[36,-104,.46,1.17],[72,-66,.57,1.2],[5,-59,.38,1.34],[-58,-63,-.5,.9]])tuft(...item);
   for(const i of [[-73,-96,.8,0,true],[30,-114,1.03,.3,false],[61,-87,.53,0,true],[-22,-94,1.23,.35,false]])daisy(...i);
   p('M8-100Q-8-143 16-162Q30-141 8-100Z M-85-66Q-115-62-125-97Q-92-104-85-66Z M40-71Q44-90 74-69Q67-55 40-71Z',g(-17,-132,21,-57,...moss),'#31573c',1.5);
   l('M-111-89L-85-66M10-116L14-145M43-72L62-71','#def59aff',1.35);
 }
 function trollHead(B,pin){
   const {p,e,l,g,r,at,pair,stud,gear,fine}=B;
   at(0,169,1,0,()=>{
     pin('eyes',0,0);
     pin('head',0,-64);
     pair(s=>{
       p('M92-7Q127-25 132-29C176-68 200-28 194 6Q186 61 144 58L112 48Z',g(116,-26,184,32,...olive),ink,3.2);
       p('M131 3Q173-58 180-11Q180 17 156 32Q169 12 144 15Q148 5 134 17Z',g(131,-10,172,10,'#345346','#b99869','#758657'),'#365445',1.8);
       l('M142-23Q184-55 188-13M147 44L158 43','#cde899',2.4);
       if(gear){
         stud(158,40,8.5);
         pivot(B,158,40,s*B.swing,()=>crystal(B,158,66,1));
       }
     });
     p('M-124-35C-101-132-18-143 32-127Q119-114 128-26L133 25C148 91 72 120-1 117Q-114 121-134 57Q-141 24-124-35Z',r(-22,3,152,'#cfdf92','#a8c181','#6d9e69','#386154'),ink,3.5);
     p('M-117-53Q-74-137 7-119Q92-106 119-49Q103-65 88-55L79-56Q63-46 48-54Q31-43 5-46Q-17-33-31-51Q-81-41-117-53Z','#29483d72');
     pair(s=>{
       e(87,37,42,28,r(79,33,38,'#fa977283','#f7a85900'));
       at(48,0,1,.03,()=>{
         eyelids(B,true,()=>{
           iris(B,'M-26 1C-24-32 20-28 24-2Q26 22 1 23Q-24 23-26 1Z',-1,0,17.9,20.7,['#281a2c','#71412e','#ac6325','#ffcf65'],s);
           p('M-28 9Q-31-16-8-24Q17-30 26-5L25 7Q21-22-4-18Q-23-14-28 9Z','#302333');
         });
         l('M-16 25Q-7 31 8 29M18 18L25 15M-22-21L-16-25','#3b604c',1.64);
       });
       at(48,-40+B.browY,1,B.browR,()=>{
         B.c.translate(-48,40);
         p('M19-48Q37-43 53-46Q79-43 84-24Q70-39 52-34Q36-32 19-37Z',g(37,-50,63,-22,'#41673c','#23483d','#142531'),'#253634',1.85);
         l('M33-42Q44-40 57-43','#729941',2.2);
       });
       for(const [x,y,a] of [[87,20,3.7],[101,12,2.85],[104,26,4.2]])e(x,y,a,a,'#4d7d58');
       if(fine)l('M75 36l-5 8M81 37l-5 8M87 38l-5 8','#b27951');
     });
     // 臆病なボルグは口を小さく丸める。口角を上げ、遅れて目を細める。
     const {c,lips,joy,worry,wow,stern}=B;
     const width=69-26*lips-27*worry-18*wow-12*stern, y=63-11*joy+18*worry+13*stern+6*wow;
     c.beginPath();
     c.moveTo(-width,y);
     c.quadraticCurveTo(0,90-21*worry-17*lips-12*stern,width,y);
     c.bezierCurveTo(.63*width,87+19*lips+7*joy-16*worry-11*stern,
       -.63*width,87+19*lips+7*joy-16*worry-11*stern,-width,y);
     c.closePath();
     P.fs(c,'#442833','#24362e',2);
     if(lips>.35){
       c.save();c.clip();e(0,95-13*worry-6*stern,17,8,'#db8070');c.restore();
     }
     pair(()=>{
       p('M44 74Q53 61 55 48Q66 57 62 67Q55 74 44 74Z',g(54,52,61,70,...cream),'#463630',2.35);
       l('M65 62L69 57M84 59Q77 72 68 73','#4d684b',1.4);
     });
     p('M-33 19C-31 9 30 10 33 20Q42 52 2 56Q-40 54-33 19Z',r(-13,18,46,'#d1e08f','#92bb77','#48785d'),'#2e473f',2.8);
     e(-13,22,12,4,'#eef9b591');e(-21,40,5,2.7,'#476952',null,0,.7);e(21,40,5,2.7,'#476952',null,0,-.7);
     l('M-21 96Q1 102 20 95','#508062',2);
     pivot(B,0,-68,B.tuft,()=>crown(B));
   });
 }
 // 袋でなく板状の道具差し。道具と留め石を取り外しても、布の奥行きが残る。
 function pocket(B){
   const {p,g,at,pair,l,box,gear,fine,stud,e}=B;
   p('M-108 535Q0 558 108 535L104 671L-107 669Z','#9f5c38',ink,3);
   if(gear){
     at(-43,559,1,-.18,()=>{
       box(-12,-104,24,142,5,g(-12,0,12,0,...leather),ink,2.6);
       box(-16,-121,32,25,6,g(-16,0,16,0,...brass),ink,2.1);
       stud(0,-109,7,steel);
       for(let i=0;i<3;i++)l(`M-12 ${-78+i*18}l21 8`,'#d48646',2.6);
     });
     at(55,561,.85,.32,()=>{
       box(-12,-144,24,193,7,g(-11,0,15,0,...hide),ink,3);
       p('M-6-154L-4-203H4L6-146Z',g(-6,0,4,0,...steel),ink,2.4);
       box(-16,-165,32,35,6,g(-16,0,16,0,...brass),ink,2.4);
       l('M-5-119V-57','#e18b59',2);
     });
   }
   p('M-110 555L0 579L111 555L109 674Q3 706-111 675Z',g(-112,627,110,618,...linen),'#703526',3.1);
   p('M-108 562L0 586L110 563L109 582L0 604L-110 580Z','#a05533a0');
   l('M-110 564L0 589L109 564M-102 666Q2 695 100 667','#b05b33',3);
   pair(()=>{stud(97,572,7);l('M98 587L98 654','#a86c40',1.9)});
   if(gear)crystal(B,0,601,1.42);
   if(fine)for(let i=-6;i<=6;i++)l(`M${i*14} ${673-i*i*.45}l6 ${-i*.3}`,'#c18c4d',1.6);
   // 飼いネコを思わせる小さな足跡の刺繍。
   at(66,633,1,.23,()=>{
     for(let i=-1;i<2;i++)e(10*i,-9+5*i*i,3.5,5,'#b75b33');
     p('M-11 7Q0-11 11 7Q16 14 9 15L0 13L-7 15Q-17 15-11 7Z','#b75b33');
   });
 }

 // 袖に隠れる上腕と腕輪より下の手を分離。腹に触れるときだけ肘から手前に出す。
 function trollArm(B,pin,s,front){
   const {p,l,g,e,r,clip,detail,fine}=B;
   const tag=name=>s===1?name:name+'2';
   const [upper,lower,wrist]=B.arms[s<0?0:1];
   const inFront=s===1&&B.fore;
   pivot(B,179,327,upper,()=>{
     if(!front){
       pin(tag('shoulder'),179,327);
       pin(tag('elbow'),237,487);
       const arm='M108 285Q158 232 214 268Q274 309 292 482C292 550 188 550 181 483L126 443Z';
       p(arm,g(214,432,286,410,'#34544a','#679471','#a8c783','#8eb87a','#42705a'),ink,3.3);
       clip(arm,()=>{
         p('M183 376Q217 423 229 480Q241 476 262 493Q239 494 229 513L195 493Z','#2d544d8c');
         p('M194 360L254 367Q264 379 267 394Q236 383 195 416Z','#28494376');
         l('M258 368Q276 413 279 444','#426951',2.1);
         l('M210 278Q249 317 253 355',s<0?'#d7ec96':'#b4d787',3);
         if(detail)l('M258 403Q265 422 264 436','#d8e99a98',2.3);
       });
     }
     if(inFront!==front)return;
     pivot(B,237,487,lower,()=>{
       const fore='M181 483Q228 444 292 482L290 496Q313 539 309 648L212 673Q180 609 181 483Z';
       p(fore,g(214,432,286,410,'#34544a','#679471','#a8c783','#8eb87a','#42705a'));
       clip(fore,()=>{
         p('M202 509C242 487 267 483 292 503Q319 548 313 643L202 660Z',
           r(s<0?279:262,540,87,'#b3cd83','#8ab776','#629769','#385e51'));
         p('M212 505Q238 473 271 505Q248 493 237 513L248 508Q231 553 251 607L221 631Z','#27483f68');
         p('M294 511Q310 545 296 604L310 621V530Z','#4a795ab0');
         l('M237 487Q255 481 271 498M270 507L258 502','#426951',2.1);
         l('M281 516Q302 562 298 592',s<0?'#d7ec96':'#b4d787',3);
         if(detail){
           l('M247 494Q254 491 267 500','#d8e99a98',2.3);
           l('M284 470Q289 487 284 494M236 562Q237 594 246 601','#d4e29869',1.8);
         }
       });
       l('M292 482L290 496Q313 539 309 648M212 673Q180 609 181 483',ink,3.3);
       for(const [x,y,k] of [[266,530,3.8],[274,542,3.2],[282,528,3.6]])e(x,y,k,1.16*k,'#497956');
       pin(tag('wrist'),263,633);
       pivot(B,263,633,wrist,()=>{
         pin(s===1?'grip':'hand',268,702);
         trollHand(B,s,pin);
       });
       p('M202 608Q256 625 313 598L322 627Q276 650 220 648Z',g(212,624,314,603,...moss),'#2e392e',3.2);
       l('M212 621Q268 637 314 611','#d8d988',3);
       if(fine)l('M237 615Q266 619 299 606','#eff4ac',1.9);
     });
   });
 }
 // 大きな掌。指は緩く曲げ、奥の小指、手の甲、手前の親指の順を保つ。
 function trollHand(B,s,pin){
   const {p,l,g,r,clip,detail,fine}=B, edge='#284337';
   const k=s===1?B.extend:0;
   // 掌の外形のうち人差し指の輪郭だけをほどき、親指は根元に残す。
   const index=k?`C${263+7*k} ${765+78*k} ${236-13*k} ${775+65*k} ${239-7*k} ${746+29*k}L239 746`:'Q244 774 239 746';
   const shape='M216 624L309 622L309 650C313 667 326 675 323 704C321 727 313 745 301 745Q295 758 282 756Q274 766 262 764'+index+'Q211 741 215 702Z';
   p(shape,r(s<0?286:269,684,83,'#bfd884','#97bd78','#759f6d','#3f6955'),edge,3.5);
   clip(shape,()=>{
     p('M220 625L316 600L316 653Q278 653 234 672Z',g(265,633,273,668,'#203d40d0','#284b4160'));
     p('M308 657C323 679 306 705 284 722L286 711Q276 727 262 732L252 720L221 707L221 781H336L331 664Z','#2f5c474e');
     p('M232 737Q251 724 248 701Q254 729 263 732L254 739L265 766Q252 743 232 750Z M275 709Q280 733 256 768Q287 745 275 709Z M299 701Q298 731 281 758Q311 729 299 701Z','#234b4457');
     p('M303 745Q319 715 316 688Q327 697 319 734Z','#afd88b80');
     if(k){
       p('M236 736Q259 706 271 726L275 861H218Z',g(230,760,264,765,'#628b5d','#8cb577','#a8c982','#527859'));
       l('M239 754Q247 749 259 753','#4d7643',2);
       if(detail){
         B.at(243,757+26*k,1,0,()=>{
           l('M-14 3Q-4-1 7 3','#548055',1.7);
           l('M6 8L5 21','#e5f4a3',2.4);
         });
       }
       pin('tip',249-7*k,766+54*k);
     }
     l('M262 764C268 742 278 729 275 709M282 756Q301 726 299 701M301 745Q316 722 315 697',edge,2.75);
     if(detail){
       l('M257 748l6 1M279 741l5 1M299 732l4 1','#42644f',2.2);
       l('M257 701Q266 696 271 699M282 696Q289 689 296 692M304 689Q310 685 313 690','#eff5af9e',2.8);
       if(fine)l('M265 717l3 1M285 711l4 1M304 704l4 1','#507e58',1.65);
     }
   });
   p('M244 664Q269 675 258 693C262 710 258 731 244 738Q231 742 225 733L216 682Z','#2b554676');
   p('M222 661Q240 652 252 669Q262 682 253 692L252 719Q249 739 225 732Q213 710 213 688',
     g(224,668,246,726,'#9eba73','#a7c77a','#69945f','#426b54'),edge,3);
   l('M253 692Q245 688 237 690M246 720L245 714L237 713','#42664a',1.95);
   if(detail)l('M236 665Q245 665 248 672','#e1ec9e',2.55);
 }
 // 腹の下で沈む靴口と、手前に張ったつま先。足裏の接地位置は共通。
 function trollBoot(B){
   const {p,g,l,r,at,detail,fine}=B;
   p('M39 736L163 721L168 905H37Z',g(44,738,162,743,...indigo),ink,3);
   at(102,1002,1.43,0,()=>{
     p('M-48-131L48-125L45-76Q69-66 78-21L73-10L-46-18L-48-42L-43-83Z',g(-43,-53,65,-42,'#342338','#734661','#8d6274','#674259','#301f37'),ink,2.8);
     p('M-51-108L49-104L46-79L-50-86Z',g(-48,-86,53,-97,...leather),ink,2.4);
     p('M-50-108L47-120L46-94Q23-80-45-81Z',g(0,-105,6,-81,'#17142add','#27162749'));
     l('M-44-84Q-11-86 43-79','#4b2935',3.3);
     if(detail)l('M-20-86Q12-86 37-82','#d38855',1.8);
     p('M-50-24Q2-81 59-57Q81-43 78-18L58-9L-49-13Z',r(26,-49,52,'#ac7983','#81526b','#56334a','#302036'),ink,2.7);
     p('M-50-24Q22-21 78-31L78-18L58-9L-49-13Z','#2a193569');
     p('M-51-19Q-18-14 13-16L80-22V-3Q-2 3-51-3Z',g(-52,0,80,-1,...leather),ink,2.6);
     p('M-50-9Q-5-5 79-11V-4Q14 1-50-3Z','#20152a95');
     l('M1-43Q14-57 50-49M-49-14Q3-11 75-18','#d39972',1.8);
     for(let i=-3;i<=3;i++)l(`M${i*13} ${-74+i*1.9}l5 10`,'#c9a47f',2.2);
     if(fine)l('M8-42Q13-46 21-46M25-46L29-46','#ffc88e',1.38);
   });
 }

 // 一歩ずつ遊脚だけを送る。足裏はワールド座標に固定し、腰は両支持点を追う。
 function step(u,s){
   const t=8*clamp((u-.02)/.96);
   const route=s===1?[0,48,48,106,106,106,58,58,0]:[0,0,48,48,106,58,58,0,0];
   const i=Math.min(7,Math.floor(t)),v=ramp(t-i,.055,.945);
   const from=route[i],to=route[i+1],k=from===to?0:Math.sin(Math.PI*v);
   return {x:from+v*(to-from),h:28*k,angle:-Math.sign(to-from)*.07*k};
 }
 function trollMotion(B){
   const {beat,heave,f,idle,roll,wow,pain,chuckle,power}=B.fx;
   const {action:a,u,breath}=B.o;
   const bow=a==='bow'?beat(.08,.38,.47,.87):0;
   const bend=a==='bend'?beat(.04,.35,.68,.95):0;
   const point=a==='point'?beat(.11,.37,.66,.94):0;
   const touch=a==='pocket'?beat(.17,.38,.68,.87):0;
   const drift=f*(.82+.18*heave);
   const steps=[-1,1].map(s=>step(a==='walk'?u:0,s));
   const [L,R]=steps;
   B.steps=steps;
   const stride=(R.x-L.x)/58;
   B.advance=(L.x+R.x)/2;
   B.bob+=power*(7*drift+35*bend+16*bow)-.39*(L.h+R.h);
   B.lean+=power*(.026*f+.066*point+.035*touch+.052*bend)-.029*stride;
   B.tilt+=.084*bend+.068*point+.061*touch-.12*drift+.034*stride;
   B.neck+=71*bow+52*bend+20*touch+35*drift;
   B.open*=1-.84*bow-.17*B.fx.smile;
   B.gaze+=5*point+3*touch+3.7*stride+5*f*heave;
   B.down+=7*bow+5*bend+7*touch+5*f;
   B.swing=-B.tilt-B.lean+.11*stride+.048*roll+.078*chuckle-.125*wow-.09*touch;
   B.tuft=.018*chuckle-.022*wow+.026*stride-.023*drift;
   B.extend=a==='point'?beat(.22,.38,.64,.79):0;
   const free=.01*breath*B.o.amp-.062*bow-.03*bend-.2*wow-.15*pain-.12*drift-.043*chuckle;
   const fore=-.19*bow-.24*wow-.27*drift-.021*idle;
   const curve=a==='pocket'?beat(.035,.17,.87,.985):0;
   B.fore=curve>.8;
   B.arms=[
     [free+.061*stride,fore-.06*stride-.2*point,.063*drift],
     [free-.061*stride-.27*point-.19*curve+.175*touch,fore+.06*stride-1.19*point+1.22*touch,-.07*point+.074*touch]
   ];
   B.raiseToe=f*(.5+.5*heave);
 }
 function troll(B,pin){
   const {p,l,g,r,at,pair,c,clip,fine,detail}=B;
   const {f,heave}=B.fx;
   trollMotion(B);
   pair(s=>{
     const q=B.steps[s<0?0:1];
     at(s*q.x,-q.h-14*(s>0?B.raiseToe:f-B.raiseToe),1,0,()=>{
       pivot(B,102,844,s*q.angle-f*(.16+.09*heave*s),()=>{
         trollBoot(B);
         pin(s===1?'foot':'foot2',102,1004,!f&&q.h<.01);
       });
     });
   });
   // 伸縮せず衣装ごと腰から傾く。
   at(B.advance,771+B.bob,1,B.lean,()=>{
     c.translate(0,-771);
     pair(s=>trollArm(B,pin,s,false));
     const body='M-102 260C-207 279-218 427-232 583Q-247 837-153 854Q5 900 149 857C254 822 234 649 227 550Q204 254 97 256Z';
     p(body,r(-33,548,378,'#c3dd8d','#92b26c','#5a9262','#37564a'),ink,3.5);
     const apron='M-149 317Q-4 345 148 318C193 434 210 674 148 778Q92 840-2 834Q-109 837-154 773Q-228 602-149 317Z';
     clip(body,()=>{
       pair(()=>{
         p('M124 316Q214 381 244 366L209 409Q193 413 167 448L139 427Z','#223b406e');
         p('M174 575Q208 726 164 802Q206 755 215 679L200 691L206 624Z','#26473e38');
         if(detail)l('M190 787Q212 759 221 722','#bdda8366',2.6);
       });
       // 前掛けの落ち影は胴に沿わせる。腰の下で幅を広げて裾の厚みを出す。
       at(4,19,1,0,()=>p(apron,'#24354255'));
       at(1,8,1,0,()=>p(apron,'#1e343878'));
     });
     pair(()=>{
       p('M60 265Q136 221 187 271Q246 303 259 374Q210 365 170 419L135 378L79 326Z',g(199,264,125,381,...moss),'#29473b',3.1);
       for(let i=0;i<5;i++)at(182+13*i,372-5*i,1,-.34,()=>{
         p('M0 13Q-18 0-5-24L0-8L6-25Q20-1 0 13Z',g(-6,-20,5,9,...moss),'#476535',1.8);
         if(fine)l('M0 4L-4-14','#c9d96b',2);
       });
       l('M191 303Q208 313 215 339M196 298Q216 312 225 337','#c6d971',2.35);
       p('M110 342L157 281L173 289L139 361Z',g(132,321,171,314,...leather),ink,2.85);
     });
     p(apron,r(-13,556,304,'#fff3cb','#ffe3b4','#e4b072','#a36339'),ink,3.3);
     clip(apron,()=>{
       p('M-200 315L-137 323Q-15 360 150 328L181 360L193 793L11 850H-204Z',
         g(-182,0,183,0,'#a5472a3e','#b45e2300','#fbdb8600','#d4772d00','#7e392352'));
       p('M-185 685Q-157 814-6 821Q127 813 180 688L183 790L10 858L-192 812Z','#7934274d');
       if(detail)l('M-150 362Q-197 509-179 640M-113 786Q-73 817-14 819','#ffdb9499',3.4);
     });
     pair(()=>{
       p('M155 422Q141 486 166 583L154 566L158 636L171 590Q162 719 107 775Q156 740 170 704L178 572Z','#ac593446');
       l('M148 395Q213 733 97 791M12 822Q79 820 122 782','#b07145',3);
     });
     l('M-141 331Q2 359 142 331','#be7f45',3);
     pair(()=>B.stud(134,341,10));
     P.glyph(c,'gran',0,422,70,'#ad562f',2.25);
     P.glyph(c,'gran',0,419,70,'#da8b45',1.45);
     // 帆布に落ちる道具差しの影と、ふくらみに沿った折り返し。縫い目は High のみ。
     p('M-109 590L-99 690Q2 724 113 682L120 570L111 552Z','#86411b56');
     p('M-127 740Q-39 785 59 764L-1 780Q46 788 92 781Q-28 816-127 740Z','#ac552329');
     if(fine){
       pair(()=>{
         l('M73 351L115 356L97 360L120 379M99 699l34 8-20-14M114 713l9 5','#a4542f66',2);
         c.save();c.setLineDash([7,6]);l('M152 383Q224 816 0 811','#eac48a',2.5);c.restore();
       });
       l('M-66 778L-34 786M-74 782L-67 784M-143 425L-126 393M-133 416L-128 408','#ffe6b4a6',2.8);
     }
     pocket(B);
     pin('pocket',97,572);
     pair(s=>trollArm(B,pin,s,true));
     at(B.gaze*1.2,261+B.neck,1,B.tilt,()=>{
       c.translate(0,-261);
       trollHead(B,pin);
     });
   });
 }
 for(const [id,paint] of [['uncle',smith],['borg',troll]]){
   rigs[id]=(c,o,pin)=>{
     const B=kit(c,o);
     signals(B,o);
     B.at(0,-1004,1,0,()=>paint(B,pin));
   };
 }
})(window.Motion.rigs,HV.pen);
