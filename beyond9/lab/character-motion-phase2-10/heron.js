/* ヘーゲル司書。Phase 2.7.2 keepers.js の原画を首・翼・尾羽・目録ごとに分ける。
   正面を通って振り向くときも、身体、翼、片眼鏡の装着側を入れ替えない。 */
((M,P)=>{
 'use strict';
 function brush(c){
   const ink='#2b1d34',edge='#724238';
   const p=(d,f,s=ink,w=3.25)=>P.p(c,d,f,s,w),l=(d,f,w=1.8)=>P.p(c,d,null,f,w);
   const e=(...a)=>P.e(c,...a),g=(...a)=>P.lg(c,...a);
   const at=(...a)=>P.at(c,...a);
   const pair=fn=>{for(const s of [-1,1])at(0,0,[s,1],0,()=>fn(s));};
   const clip=(d,fn)=>{c.save();c.clip(P.path(d));fn();c.restore();};
   const gold=(x,y,u,v)=>g(x,y,u,v,'#ab5529','#ffcb65','#fff2a7','#df8c39','#9b4a2a','#ffd67b');
   const stud=(x,y,a=6)=>{
     e(x,y+1,a+1,a+1,'#35182b8a');
     e(x,y,a,a,gold(x-a,y-a,x+a*.65,y+a),edge,1.4);
     e(x-a*.31,y-a*.47,a*.34,a*.18,'#fff9d7',null,0,-.44);
   };
   const jewel=(x,y,z)=>at(x,y,z,0,()=>{
     p('M0-27L20-1 0 27-20-1Z',gold(-13,-20,17,23),ink,2.4);
     p('M0-20L14-1 0 19-14-1Z',g(0,-18,0,19,'#144c67','#17acb4','#b5ffef'),'#58383c',1.6);
     p('M-14-1L0-20-4-4 0 19Z','#9ffdf6a8',null);
     p('M14-1L0-20 5-2 0 19Z','#256e91aa',null);
     e(-3,-7,3.3,5,'#fff',null,0,.68);
   });
   return {c,p,l,e,g,at,pair,clip,ink,edge,gold,stud,jewel};
 }
 // ヘーゲル。肩から尾羽は正面、首の上で顔だけを少し振る。
 function shanks(B,f,pin){
   const {p,l,g,at,pair,ink,c}=B;
   // 睡眠時は右の脚へ重心を預け、もう片方を飛節から後ろへたたむ。
   pair(s=>{
     const fold=(s<0?f.sleep:0)+f.air*(s<0?.29:.17);
     at(46,710,1,.044+.097*fold,()=>{
       const amber=()=>g(-12,0,19,0,'#a45633','#efae58','#ffdd85','#bd6941');
       p('M-13 0L15 1Q7 86 11 126Q16 135 10 144L-7 144Q-15 135-7 124Z',amber(),ink,3.2);
       p('M-13 1L15 0L11 76L-8 95Z','#713d4666',null);
       at(1,135,1,-2.08*fold,()=>{
         c.translate(-1,-135);
         p('M11 126Q16 135 10 144L17 254Q40 259 53 277Q50 281 41 278L15 271Q26 286 16 294Q6 281 3 271Q-8 278-25 282L-29 279Q-19 266 1 256L-7 144Q-15 135-7 124',amber(),ink,3.2);
         l('M-4 142Q3 139 9 141M-5 132Q1 129 9 131M5 255Q10 251 17 253M3 261Q8 260 18 262M16 271L11 266','#914831',1.6);
         for(let j=0;j<6;j++)l(`M${-4+j*.7} ${179+j*12}q7 -2 14 -1`,'#99583ec2',1.36);
         l('M33 268Q42 272 45 276M8 268L13 277M-4 270L-15 276','#ffe197',2.2);
         pin(s===1?'foot':'foot2',16,294,!fold);
       });
     });
   });
   pair(()=>p('M30 704Q57 731 79 704Q79 759 77 799L68 790L57 810L49 791L42 802Z',g(34,717,77,793,'#697699','#d6d9f3','#8b95bb')));
 }
 function primaries(B,fan){
   const {p,l,g,pair,at}=B;
   at(95,670,1,fan*.18,()=>{
     B.c.translate(-95,-670);
     p('M58 683Q119 628 135 617Q133 731 220 779Q177 783 124 747Q152 785 169 808Q106 788 61 740Z',g(84,668,157,810,'#2c2446','#516198','#34375d'));
   });
   p('M-129 501Q-179 537-149 655Q-139 754-55 769L-26 773L-7 793L4 776Q102 776 134 673C198 516 108 448 22 444Z',g(-119,475,114,744,'#cddff1','#f4ffff','#a9bdd6','#7783ac'));
   p('M-118 613Q-77 733 12 723Q76 713 77 681Q49 739-3 753Q-69 760-118 613','#828fb654',null);
   pair(s=>at(0,0,1,(s===1?-.013:0)-fan*.04,()=>{
     p('M99 481C157 483 161 564 165 606Q174 661 196 695L176 686Q176 715 209 756Q184 758 163 742Q177 766 187 777C132 765 85 735 67 683Q42 618 72 540Z',g(52,545,188,732,'#92accf','#687fa8','#354673','#253156'));
     for(let i=0;i<3;i++)at(101+i*20,585-i*16,[1-i*.16,1-i*.12],-.28,()=>{
       p('M-26 0C-48 57-20 119 23 162Q-4 99 10 50Q20 4 18-18Z',g(-30,0,20,134,'#879ec3','#526c9b','#363c6b'),'#303359',2);
       l('M-25 22Q-32 72 10 139','#b9d8f578',2.4);
     });
   }));
 }
 function mantle(B){
   const {p,g,l,pair,at,gold,jewel,stud,ink}=B;
   p('M-40 423Q-129 412-163 502Q-179 564-218 591Q-205 617-163 613L-165 626Q-145 631-105 614L-112 633Q-59 618-35 592L0 620Q29 596 39 585Q72 617 112 616L107 604Q140 619 165 612L160 600Q192 601 211 576C158 548 170 463 95 435Q59 417-40 423Z',g(-149,422,103,620,'#552445','#955171','#632d52','#452344','#311f38'));
   pair(()=>{
     p('M22 546Q101 509 136 469Q99 505 88 568Q107 599 112 614Q80 605 43 574L0 613Z','#2d162966',null);
     p('M91 527Q142 499 143 483Q147 547 171 583Q116 556 98 584Z','#bb6c823f',null);
     l('M33 561Q113 564 154 541M94 518L126 486','#e790a457',2.4);
   });
   const hem='M-213 585Q-192 605-148 598L-149 609Q-122 606-84 583L-91 602Q-48 581-35 559L0 596L35 554Q70 593 93 598L87 580Q118 596 150 595L147 583Q177 588 203 571';
   l(hem,'#442032',9);l(hem,gold(-130,529,156,608),5.2);
   p('M-76 430Q-14 449 47 414L37 451L57 440Q47 470 16 481L9 502L-17 473L-33 476L-27 462Q-59 462-76 430Z',g(-20,428,10,490,'#fffceb','#9daeca','#616994'),'#4d4764',2.3);
   l('M-54 438Q-28 450-12 448L3 470L18 437','#fff6dd',3);
   p('M-118 437Q-53 449 12 481Q75 447 109 438L93 490L107 505Q62 502 11 551Q-53 506-113 513L-91 491Z',g(-90,427,66,530,'#e1d4eb','#f8ebdd','#d0bfd7','#6e6f9a'));
   l('M-103 461Q-50 475 11 535Q41 503 96 491','#78618b');
   p('M-69 476Q-45 465 4 506Q44 471 81 477L62 500L77 527Q29 520 5 538Q-37 527-69 538L-61 510Z',g(-61,470,22,533,'#844462','#ae4967','#4c2249'));
   l('M-52 486Q-20 491-4 510M63 486L23 505','#eba398',2);
   jewel(4,516,1.26);stud(-128,526,5);stud(124,521,5);
 }
 function ledger(B){
   const {p,g,l,at,edge,stud,gold}=B;
   at(-17,650,1,-.148,()=>{
     p('M-99-83L-87-97L72-101Q92-100 93-82L95 93L-86 98L-99 84Z','#24354a');
     p('M-99-83Q-94-95-82-94L78-98Q85-96 85-86L74-76L-85-69Z',g(-7,-98,-8,-74,'#c6894c','#fff2bd','#eba866'),edge,2);
     p('M27-99L43-99L46-122L35-114L28-120Z','#b83445','#76313f',2);
     p('M-99-83L75-83L78 94L-84 96Q-96 96-96 81Z',g(-70,-85,60,83,'#316b75','#214458','#203044'));
     l('M-81-79L-78 94','#142331',6);
     l('M-91-78L-89 85M-70-73H64V81H-68Z',gold(-87,-70,65,82),3.3);
     for(const j of [-1,1])at(62,j*79,[1,-j],0,()=>{
       p('M-27-8L10-8L10 26L5 25Q3-1-25-2Z',gold(-24,-6,4,20),edge,1.65);
       stud(3,1,3.4);
     });
     p('M-44-43H37V-8H-44Z','#e7bd86','#a46c42',2);
     l('M-33-32H24M-33-23H2M11-23H24','#735240',2.8);
     // 索引を差し込んだ目録。頁端の箔と三本の見出し札。
     for(let j=0;j<3;j++)at(77,-51+24*j,1,0,()=>p('M0 0H16L11 7L16 14H0Z',['#ac4749','#e6af4a','#619d89'][j],edge,1.5));
   });
 }
 function wing(B,s,grip){
   const {p,g,l,at}=B;
   at(0,0,[s,1],0,()=>{
     p('M149 537C177 626 159 690 110 711L89 708Q50 692 107 601Z','#435989');
     for(let i=0;i<4;i++){
       const A=grip?i*17-7:45+i*13,Y=grip?626+i*33:706+i*15;
       const shape=`M${129+i*10} ${556+i*8}C${134+i*8} ${606+i*18} ${A+43} ${Y-33} ${A} ${Y}C${A+17} ${Y+12} ${A+78} ${Y+10} ${149+i*9} ${Y-65}Q${190+i} 578 ${146+i*8} ${541+i*12}Z`;
       p(shape,g(80,575,168,720,'#afc9e4','#788eba','#465883','#33325e'),'#313253',2.6);
       l(`M${143+i*8} ${581+i*12}Q${146+i*8} ${Y-50} ${A+13} ${Y-2}`,'#eaf6ff73',2.1);
     }
     p('M139 552Q174 538 188 589Q198 621 179 665L170 625Q163 633 141 643Q151 620 142 603L123 615Q138 592 139 552Z',g(158,568,180,633,'#879dcc','#6685b0','#456491'),'#364269',2.1);
     l('M144 565Q168 549 179 593M165 583L173 615','#c2ddf5',2.4);
   });
 }
 function neck(B){
   const {p,g,l}=B;
   p('M-48 152C-103 253 28 277-11 376Q-22 405-89 418Q-64 446-42 449L-53 457Q-24 466-10 457L4 494Q42 462 42 435Q70 434 85 412L64 413C122 289 2 262 37 155Z',g(-49,248,70,225,'#94aacc','#edf3ff','#fffbec','#c5d0e4','#7789b5'));
   p('M-44 165Q-58 211-26 261Q-5 297-9 330Q-28 265-47 250Q-70 219-44 165Z','#657797',null);
   p('M-51 181Q-48 269 40 235L31 182Z','#3031524d',null);
   l('M-40 256Q37 353-28 409M-31 419Q-6 420 17 389M53 374Q54 425 38 435','#7e91b9',2);
   l('M-23 260Q52 358-17 421M5 452Q23 436 27 396','#fffbee',4);
   for(let i=0;i<6;i++){
     const x=[-27,-11,4,8,4,-8][i];
     p(`M${x} ${266+25*i}q8 20 14 20q-2-16 -14-20Z`,'#353854',null);
   }
 }

 const mix=(a,b,u)=>a+(b-a)*u, sat=x=>Math.min(1,Math.max(0,x));
 const smooth=(a,b,t)=>{const n=sat((t-a)/(b-a));return n*n*(3-2*n);};
 const lift=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));
 function acting(o){
   const {u,action,mood,power,level,amp}=o;
   const beat=(name,a,b,c,d)=>action===name?lift(a,b,c,d,u):0;
   const scan=dt=>beat('look',.12+dt,.33+dt,.62+dt,.85+dt);
   const dir=o.face===1?1:-1, yaw=dir*(1-2*scan(0));
   const peep=level>1?lift(.18,.23,.37,.48,u)*amp:0;
   const glance=level>2?lift(.65,.7,.77,.86,u):0;
   const breathe=o.breath*amp;
   const listen=level?o.listen||0:0;
   const talk=level?o.talk:0;
   const sleep=o.state==='sleep'?o.amount:0, wet=o.state==='wet'?o.amount:0, air=o.float;
   const tuck=smooth(.06,.96,sleep);

   const arch=beat('tilt',.14,.32,.6,.87);
   const startle=beat('wow',.145,.205,.285,.58);
   const brace=beat('hit',.1,.173,.25,.54);
   // 図書館の芝居では第四拍の長い「！」を無声の余韻にする。
   const scold=o.directed?beat('warn',.094,.143,.214,.49):beat('warn',.27,.35,.48,.71);
   const hush=o.directed?beat('warn',.012,.044,.071,.115):beat('warn',.052,.15,.19,.275);
   const ease=beat('smile',.14,.32,.56,.92);
   const gather=beat('hug',.12,.36,.67,.91);
   const cry=scold*(1-.65*lift(.361,.385,.397,.43,u));
   // 肩をすくめてから首を伸ばす。目、くちばし、冠羽の順で追う。
   const raise=beat('wow',.18,.245,.328,.69)+.44*(o.directed?beat('warn',.128,.205,.235,.59):beat('warn',.29,.39,.46,.8));
   const crest=power*(.58*raise+.3*brace)+.035*peep-.024*breathe+.12*wet;
   const hug=Math.min(1.18,power*(gather+.27*startle+.39*brace+.32*scold)+.76*wet+.55*tuck);
   const fan=power*(.88*startle+.64*scold+.32*hush+.38*brace)+.29*air;
   const sway=power*(.019*hush+.027*scold-.025*brace-.01*startle+.01*ease);
   const lean=-dir*(sway+.002*breathe+.003*peep)+.052*sleep;
   const dx=19*yaw+dir*(power*(27*hush+16*scold-45*startle-18*brace-12*gather)+9*peep-7*glance);
   const dy=123+power*(34*hush+9*scold+8*startle+33*brace+32*gather+9*ease+16*arch)
             +12*peep+8*glance+2.8*breathe+14*(1-yaw*yaw)+84*tuck+12*wet+21*listen;
   const turn=yaw*(.042+power*(.27*arch+.18*gather+.13*hush-.12*scold-.15*startle+.08*ease)
               +.009*breathe+.057*peep-.045*glance-.036*talk+.16*listen+.31*tuck+.12*wet-.17*air);
   const nod=power*(arch*.7+gather)+peep;
   const glad=Math.max(ease,mood==='laugh'?1:mood==='happy'?.82:mood==='smile'?.45:mood==='relief'?.64:0);
   const sharp=Math.max(scold,mood==='angry'?1:mood==='brave'?.65:mood==='think'?.34:0);
   const soft=Math.max(arch*.36,mood==='worry'?.88:mood==='sad'?1:mood==='tired'?.64:0);
   const astonished=Math.max(startle,mood==='wow'?1:0);
   const eyeX=dir*(1-2*scan(-.049));
   const look=3.5*eyeX+3.2*(level?o.look:0)-3*dir*gather+.94*peep;
   const lookY=3*nod-2*glance+2*soft-3*air+3*wet;
   const lids=Math.max(o.blink,brace,glad*glad,mood==='tired'?.59:0);
   const jaw=(1-sleep)*sat(o.directed?talk*(.67+.63*scold):Math.max(talk*.67,hush*.16,cry,.54*startle,.16*brace,
                mood==='laugh'?.5:mood==='wow'?.27:.13*glad));
   return {yaw,air,sleep:tuck,turn,dx,dy,breathe,lean,fan,crest,hug,sharp,glad,soft,astonished,
           lids,look,lookY,jaw,swing:12*peep+12*beat('look',.33,.42,.51,.62)-16*brace};
 }

 // 目の白い部分で虹彩を切る。片眼鏡の輪郭はまばたきの対象外。
 function eyes(B,f,lod,pin){
   const {p,l,e,g,ink,clip,at}=B;
   for(const side of [-1,1]){
     const far=sat(side*f.yaw),x=side*37.5+30.5*f.yaw;
     at(x,-1,[1-.43*far,1],0,()=>{
       const lid=f.lids,opening=(1-lid)*(1+.12*f.astonished-.09*f.sharp);
       const brow=-4*f.astonished-3*f.glad+4*f.sharp-3*f.soft;
       const shape='M-23 1C-21-20 8-25 24-7Q26 17 4 19Q-17 20-23 1Z';
       if(opening>.012)at(0,3*lid,[1,opening],0,()=>{
         p(shape,g(0,-18,0,19,'#ada5af','#fff9e5','#fffbeb'),'#6e4749',1.8);
         clip(shape,()=>at(f.look,f.lookY,[1-.12*f.astonished,1/opening],0,()=>{
           e(0,0,13,17,g(0,-16,0,16,'#411f32','#77402d','#dda935','#fff49d'),ink,1.8);
           e(-2,-2,6,10,'#221c32');e(-6,-8,4.5,4.2,'#fff');
           if(lod){e(5,9,3,2,'#fff8bf');e(-9,4,1.5,1.5,'white');}
         }));
       });
       at(0,5*lid,[side,1],0,()=>{
         const rise=-35*opening+lid*(8-23*f.glad);
         p(`M-24 1Q-6 ${rise-2} 26 ${-6*opening}L30 ${-11*opening}Q-2 ${rise-8} -24 1Z`,'#25203b',ink,1.7);
       });
       at(0,brow,[side,1],-.38*side*f.sharp+.38*side*f.soft,()=>{
         p('M-26-16Q-5-42 26-40L41-43Q34-28 15-29L24-25Q-5-28-26-16Z',g(-6,-39,0,-23,'#fffcef','#f2e3cb','#acacc2'),'#4c3d54',2);
       });
       if(lod)at(0,0,[side,1],0,()=>l('M-11 21Q4 28 20 16M28 11l10-5M30 17l7-2','#796076',1.6));
       if(side===1)pin('eyes',f.look,f.lookY);
     });
   }
 }

 // 同じ眼窩を追う片眼鏡。鎖の下端は胸元の鋲を頭の局所座標に逆変換して固定。
 function monocle(B,f,lod,pin){
   const {e,l,ink,gold,stud,at,c}=B;
   const k=1-.37*sat(f.yaw),x=39.5+30.5*f.yaw,post=x+35*k;
   const cs=Math.cos(f.turn),sn=Math.sin(f.turn);
   const ex=(64-f.dx)*cs+(435-f.dy)*sn,ey=(435-f.dy)*cs-(64-f.dx)*sn;
   const x1=post+66+f.swing,x2=ex+40+f.swing,y1=ey*.38,y2=ey*.70;
   c.beginPath();c.moveTo(post,3);c.bezierCurveTo(x1,y1,x2,y2,ex,ey);
   for(const [color,w] of [['#764531',4],['#f4c36c',2.15]]){
     c.strokeStyle=color;c.lineWidth=w;c.stroke();
   }
   const cubic=(a,b,d,e,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*d*t*t*(1-t)+e*t**3;
   const n=[0,10,20][lod];
   for(let j=0;j<n;j++){
     const t=(j+.4)/n;
     stud(cubic(post,x1,x2,ex,t),cubic(3,y1,y2,ey,t),2.12);
   }
   stud(ex,ey,5);pin('chain',ex,ey);
   const bar=`M${x+27*k} -2Q${mix(post,95,.48)} -10 95 0`;
   l(bar,'#764531',4);l(bar,'#f4c36c',2.15);stud(90,-3,4);
   at(x,0,[k,1],0,()=>{
     e(0,0,33,33,'#beeeff29',ink,7.6);e(0,0,33,33,'#ffffff08',gold(-29,-32,19,28),5.4);
     if(lod)l('M-26-11Q-21-25-6-27M5 26Q16 25 24 12','#fffef6bf',3.4);
     l('M9-24L-13-4M15-18L6-10','#fffceb85',2.7);
     pin('lens',0,0);
   });
 }

 // 嘴の斜めと正面で、根元の幅、稜線、先端の短縮を描き分ける。
 // 下嘴は根元を中心に弧を描く。上嘴の先端は発話で動かさない。
 function bill(B,f,pin){
   const {p,g,l,e,at}=B, a=Math.abs(f.yaw), sign=f.yaw>0?-1:1;
   const m=(front,oblique)=>mix(front,oblique,a),tipX=-207*a,tipY=m(106,89);
   const hingeX=m(25,-12),hingeY=m(26,37),theta=-.377*f.jaw*a;
   const span=f.jaw*a;
   at(0,0,[sign,1],0,()=>{
     // 口内は根元に限定し、開いた嘴の両先端の間から背景を見せる。
     if(span>0){
       B.c.save();B.c.globalAlpha*=smooth(0,.24,span);
       p(`M${-42*a} 25Q${-65*a} 36 ${-91*a} ${47+15*span}Q${-80*a} ${63+29*span} ${hingeX} ${hingeY-5}Z`,
         g(-78,24,-93,90,'#512136','#872940','#ca6464'),'#3a2234',2);
       B.c.restore();
     }
     at(hingeX,hingeY,1,theta,()=>{
       B.c.translate(-hingeX,-hingeY);
       p(`M${hingeX} ${hingeY}Q${m(20,-66)} ${m(82,68)} ${m(0,-206)} ${tipY+16*f.jaw*(1-a)}L${m(-25,-57)} 29Z`,
         g(-126*a,41,-108*a,81,'#c56832','#f49131','#ffda69'),'#3a2234',3);
       p(`M${m(19,-16)} 31Q${m(8,-92)} ${m(70,52)} ${m(0,-197)} ${m(100,87)}Q${m(-10,-122)} 64 ${m(-19,-29)} 46Z`,'#683333',null);
       if(span>.12){
         B.c.save();B.c.globalAlpha*=smooth(.12,.39,span);
         p(`M${-69*a} 39Q${-84*a} ${45-20*span} ${-133*a} 62Q${-99*a} 53 ${-69*a} 39Z`,'#e17a71','#6d3341',1.5);
         B.c.restore();
       }
       pin('mandible',m(0,-206),tipY+16*f.jaw*(1-a));
     });
     p(`M${m(26,-13)} ${m(26,29)}Q${m(24,-33)} ${m(34,35)} ${m(20,-41)} ${m(48,42)}
        Q${m(15,-137)} ${m(78,54)} ${tipX} ${tipY}
        Q${m(-15,-176)} ${m(78,56)} ${m(-20,-75)} ${m(48,7)}
        Q${m(-24,-55)} ${m(34,-14)} ${m(-26,-38)} ${m(26,0)}
        Q${m(0,-22)} ${m(-15,10)} ${m(26,-13)} ${m(26,29)}Z`,
        g(-79*a,4,-62*a,m(83,49),'#fff099','#ffc44d','#f79734','#ce6839'));
     p(`M${m(-3,-34)} 10Q${m(-16,-68)} ${m(27,7)} ${m(0,-166)} ${m(83,65)}Q${m(-18,-83)} ${m(34,11)} ${m(-13,-60)} ${m(24,7)}Z`,'#fffab7',null);
     l(`M${m(0,-185)} ${m(99,78)}Q${m(13,-119)} ${m(77,49)} ${m(17,-49)} ${m(50,42)}`,'#9d5437',1.7);
     e(m(-11,-56),m(32,17),m(3.5,9),2.8,'#92462b',null,0,-.37);
     if(a<.56)e(m(11,-30),m(32,17),3.5*(1-a/.56),2.8*(1-a/.56),'#92462b',null,0,.37);
     pin('bill',tipX,tipY);
   });
 }

 function scholar(B,o,f,pin){
   const {p,l,g,at,c}=B;
   at(f.dx,f.dy,1,f.turn,()=>{
     // 冠羽の根元は額の裏に隠し、正面で奥行き方向へ畳む。
     if(Math.abs(f.yaw)>.22)at(-f.yaw*38,-58,[-f.yaw,1],f.yaw*f.crest,()=>{
       c.translate(-38,58);
       p('M30-65C94-98 109-25 212-69C185-28 132-21 95-31Q127-5 186-14Q131 13 56-16Z',g(92,-80,120,-9,'#6b86b3','#314370','#21243d'));
       l('M79-56Q148-32 193-56M86-40Q118-17 162-13','#879cc7',2);
     });
     p('M-75-29C-51-95 48-99 80-51Q104-23 88 18L103 8Q98 32 68 46L86 46Q76 61 45 67L53 73Q27 87 7 84Q-31 89-66 58L-69 69Q-85 50-80 22Q-92 12-75-29Z',g(-55,-56,58,74,'#fffeef','#fffbec','#dce3ee','#869ec7'));
     p('M-70 35Q-45 73-18 58L-21 67Q13 76 47 57L42 63Q26 82-14 78Z','#afbdd969',null);
     const right=(1+f.yaw)/2;
     at(-18*right,0,[1-.17*right,1],0,()=>{
       p('M-88 3Q-77-63-41-75Q-2-102 49-82L72-88L62-75Q96-79 133-49Q87-51 58-26L64-40Q21-5-39-17L-56-18Q-72-15-88 3Z',g(-38,-69,13,-10,'#627fb2','#343f72','#222541','#323658'));
       l('M21-65Q60-71 76-61','#fffbdc95',3);
     });
     at(27*right,0,1,.19*right,()=>{
       p('M-63-18Q-56-58-33-77L-43-80Q-36-91-15-94L-29-99Q17-114 47-87L31-88L61-72Q-20-69-39-16Z',g(-7,-106,2,-26,'#c5d3e8','#fffdf1','#e8edf7','#a1b3d2'),'#423456',2.1);
       l('M-41-48Q-31-85 18-92M24-49L40-55','#fffbdc95',3);
     });
     l('M50 50Q77 46 88 31M42 40Q67 31 73 17M-65 45Q-59 58-60 63','#6a77a5',2.5);
     pin('head',0,-91);
     eyes(B,f,o.lod,pin);
     if(o.gear)monocle(B,f,o.lod,pin);
     bill(B,f,pin);
   });
 }

 M.rigs.hegel=(c,o,pin)=>{
   const B=brush(c),{at}=B,f=acting(o);
   at(0,-1004,1,0,()=>{
     shanks(B,f,pin);
     at(0,761,1,f.lean,()=>{
       c.translate(0,-761-3*f.breathe);
       primaries(B,f.fan);
       // 長い首を胸元で固定し、頭の付け根だけを追従させる。
       at(0,435,1,0,()=>{
         c.transform(1,0,-(f.dx+19)/275,1-(f.dy-123)/275,0,0);
         c.translate(0,-435);
         neck(B);
       });
       mantle(B);
       pin('collar',4,516);
       // 目録を支える画面左の翼と帳面は接触したまま。一方だけ少し開く。
       const hug=f.hug;
       at(6*hug,617-32*hug,1,.095*hug,()=>{
         c.translate(0,-617);
         if(o.gear)ledger(B);
         wing(B,-1,o.gear);
         pin('grip',o.gear?-10:-45,o.gear?659:706);
       });
       at(145,555,1,.39*hug-.83*f.fan,()=>{
         c.translate(-145,-555);
         wing(B,1,false);pin('hand',45,706);
       });
       scholar(B,o,f,pin);
     });
   });
 };
})(window.Motion,HV.pen);
