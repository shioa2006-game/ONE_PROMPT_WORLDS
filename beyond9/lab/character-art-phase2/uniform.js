/* 生徒服。身頃の基準点はベルトの中心 (0,474)。左上からの光を共有する。 */
((U,P)=>{
 'use strict';
 const {p,e,at,lg,rg,rr,path}=P, ink='#291929', line='#493038', boot='#3b1e1b', black='#241a2c';
 const edge=['#ffe69c','#ffca6b','#c27b42','#f1b962'];
 const robes={
  seifuku:['#594d6c','#413955','#38314e','#292439','#701f31'],
  tabi:['#926c5b','#794e3f','#643e35','#402632','#b67243'],
  koke:['#64776c','#426154','#354a45','#1e3432','#9b7860'],
  seven:['#62508a','#403462','#33254e','#231737','#583076']
 };
 const gold=(c,x,y,w,h)=>lg(c,x,y,x+w,y+h,...edge);
 function stud(c,x,y,r,q){
  e(c,x+.4,y+1.5,r+1,r+1,'#25132176');
  e(c,x,y,r,r,q?rg(c,x-2,y-4,0,r*1.39,'#fff2b1','#ffbf5d','#ce7634','#ffce77'):'#f6ba60','#51252a',1.45);
  if(q===2){e(c,x-1.4,y-r*.51,r*.54,r*.23,'#fff4c6',null,0,-.26);e(c,x+r*.5,y-r*.35,1.1,1.2,'#ffe4a0');}
 }
 function clasp(c,q){
  p(c,'M-31 19L-29-12Q-21-19-2-12L1-10Q15-20 28-13L32 18Q11 14 5 20Q1 24-5 21Q-13 14-31 19Z','#4a2630',ink,2.3);
  for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
   p(c,'M0-10Q11-20 27-15L30 14Q15 11 0 18Z',lg(c,0,0,29,0,'#b36c35','#ffdc83','#c17d38'),'#522b21',1.4);
   p(c,'M1-9Q12-20 24-15L25 9Q13 7 1 15Z',q?lg(c,1,0,25,0,'#efa34c','#ffdd8e','#e69d4a','#ffde91'):'#ffc46a','#ffeb9a',1.2);
   if(q)for(let j=-7;j<=6;j+=5)p(c,'M5 '+j+' q6 -4 13 -3',null,'#fff1b5',q===2?1.65:1.2);
  });
  p(c,'M0-9V17',null,'#603025',1.5);
 }
 function shoe(c,o){
  const q=o.lod;
  p(c,'M-27-3Q-33 32-28 53L-29 77L-22 125L-25 139L1 145L5 152Q36 156 58 150Q61 137 56 132L48 111L34 93L26 58L27-3Z',lg(c,-32,47,38,36,'#512c24','#8c4d31','#654038','#4c2922'),ink,2.5);
  p(c,'M-27 41L27 43L25 72L-21 66L-27 81Z','#381d1b66');
  p(c,'M-21 95Q6 68 35 94Q37 109 52 117Q63 125 56 145Q18 151-12 143Q-22 130-21 95Z',lg(c,15,84,1,143,'#512b25','#9a5737','#b16c45','#693723'),boot,2);
  p(c,'M-18 121Q-8 101 9 105Q54 108 56 134Q31 125 9 130L-10 137Z','#67302270');
  p(c,'M-15 139Q-6 107 36 114Q58 118 57 138L56 145Q17 150-15 142Z',lg(c,-9,125,51,140,'#613323','#965638','#aa6942','#77402f'),boot,1.6);
  p(c,'M-26 128L-12 134L-9 142Q18 146 57 142L58 152Q34 156-13 153L-15 145L-26 144Z',lg(c,-26,0,54,0,'#211721','#432a2b','#28191f'),ink,2);
  if(q){
   p(c,'M-14 141Q12 147 56 142M-16 99Q7 80 33 96M7 49L12 84',null,'#d18b56',1.45);
   p(c,'M-4 123Q13 110 39 119Q45 126 20 125Z',lg(c,4,0,42,0,'#dc865220','#f9bc76bb','#ed965667'));
   if(q===2)p(c,'M38 121q-7-4-13-2M-10 119Q10 103 33 112M-19 75L-14 85',null,'#f6bb8299',1.5);
  }
  p(c,'M-41-1Q-38-13-9-12Q38-14 41-2L38 19L44 44Q32 52 0 53L-7 10L-14 54Q-35 53-43 45L-39 21Z',lg(c,-41,-1,42,7,'#53291e','#804531','#a86340','#673727'),boot,2.4);
  p(c,'M-41-1Q-33-14-6-12Q37-13 41-2Q23 10-7 9Q-31 8-41-1Z','#301c22',boot,1.7);
  p(c,'M-38 0Q-25 6-9 7L-16 49L-37 46L-41 43L-36 22Z M-5 7Q22 7 40-1L35 20L42 43Q27 50 1 49Z',lg(c,0,2,0,48,'#8e4f37','#764331','#875038'));
  p(c,'M-40-1Q-32 6-9 8L-16 49Q-30 48-40 44M-5 8Q18 8 39-1M-5 8L1 49Q31 50 41 43',null,'#da8a51',3.4);
  if(q){p(c,'M-35 22L-11 12L-17 44L-20 30ZM36 9L26 19L39 40L35 22Z','#391b1d4d');p(c,'M-3 11L3 48Q22 49 35 45M-36 3L-16 8',null,'#ffbb7d93',1.1);}
 }
 // 4秒で6歩。足跡を先に舞台側で決め、支持中は腰の移動を差し引く。
 // 前フレームを参照しないので逆再生・時刻指定でも同じ床を踏める。
 const marks=[15,53,33,-15,-53,-33];
 function walkCycle(o,arms){
  const count=marks.length*o.u, n=Math.floor(count), f=count-n;
  const support=n%2?-1:1, t=U.clamp((f-.045)/.91);
  // 支える側へ腰を寄せ、両足が地面を踏む瞬間に少し沈む。
  o.dx+=12*o.gait;
  o.dy=2-8*o.gait*o.gait;
  const mark=k=>marks[(k+marks.length)%marks.length];
  const stride=s=>{
   const fixed=s===support;
   const x=fixed?mark(n):mark(n-1)+(mark(n+1)-mark(n-1))*U.smooth(t);
   const planted=fixed||t===0||t===1;
   const lift=planted?0:Math.sin(Math.PI*t)*U.wave(t,0,.085,.915,1);
   const offset=s*(x-o.dx)-5*lift;
   return {s,planted,lift,offset,
    ax:(o.d.skirt?81:65)+o.turn*s*6+offset,
    ay:850-o.dy-59*lift,
    pitch:.16*lift*Math.cos(Math.PI*t)};
  };
  o.strides=[stride(-1),stride(1)];
  // 上がる脚の反対の前腕を前へ振り、杖と槌には短い遅れをつける。
  // 開いた本の両手は本を支えたままにする。
  if(arms&&!arms.book)for(const a of arms){
   const reach=a.s*o.gait*o.d.k, up=Math.max(0,reach);
   a.ex+=4*reach;
   a.ey-=4*up;
   a.x-=9*reach;
   a.y-=10*up;
   a.roll+=.075*reach;
   if(a.hand==='hammer'||a.hand==='staff')a.angle+=.095*Math.sin(Math.PI*count-.27);
  }
 }
 function legs(c,o,contact){
  const {d,lod:q,gait:g,back}=o, girl=d.skirt;
  if(girl)p(c,'M-52 464H49L63 556H-64Z','#21182b');
  if(!girl)p(c,'M-64 486L64 486L68 578H-73Z',lg(c,0,493,0,578,'#271b29','#443746'),black,2);
  for(const s of [-1,1]){
   const foot=o.strides?.[s<0?0:1];
   const step=s*g, lift=foot?foot.lift:Math.max(0,-step);
   const ax=foot?foot.ax:(girl?81:65)-g*6+o.turn*s*6;
   const ay=foot?foot.ay:850-lift*50+step*6+back*(s>0?9:-8);
   const drawBoot=()=>{
    shoe(c,o);
    if(foot&&contact)contact(s<0?'rightSole':'leftSole',20,154,foot.planted);
   };
   at(c,0,0,[s,1],0,()=>{
    const knee=(girl?65:53)+(foot ? .57*foot.offset+4*step : step*13);
    const ky=(girl?743:721)+(foot?-31*lift-o.dy*.5:-lift*25+step*17);
    const fill=lg(c,2,539,92,795,...(girl?['#291d2b','#3e303d','#4a3c49']:['#352839','#4b3d4b','#3e3342']));
    const d='M0 549L'+(girl?74:79)+' 545 Q84 626 '+(knee+30)+' '+(ky-23)+' l4 18 -4 19 Q'+(ax+36)+' '+(ay-70)+' '+(ax+27)+' '+(ay-19)+' L'+(ax+30)+' '+(ay+1)+' Q'+ax+' '+(ay+14)+' '+(ax-30)+' '+(ay+2)+' L'+(ax-27)+' '+(ay-15)+' Q'+(ax-42)+' '+(ay-79)+' '+(knee-26)+' '+(ky+28)+' L'+(knee-32)+' '+(ky+10)+' l3 -15 L0 582Z';
    if(girl){
     const pathLeg=`M25 693L91 685Q92 713 ${knee+22} ${ky-8}Q${ax+26} ${ay-62} ${ax+23} ${ay+1}Q${ax} ${ay+11} ${ax-22} ${ay+1}Q${ax-40} ${ay-74} ${knee-22} ${ky}L23 707Z`;
     p(c,pathLeg,lg(c,60,710,91,851,'#2b1d2a','#473747','#3c2c38'),black,2.2);
     at(c,ax,ay,[.94,1],foot?foot.pitch:.12*lift,drawBoot);
     p(c,'M'+(ax-23)+' '+(ay-13)+' l2 15 q24 8 43 0 l-1 -15','#3f303e',black,1.9);
     return;
    }
    p(c,d,fill,black,2.4);
    c.save();c.clip(path(d));
    p(c,'M-5 507H110V556L31 572L22 604L3 579L18 617L-1 604Z','#160f1c92');
    {
     p(c,'M43 547Q51 616 '+(knee+4)+' '+ky+' Q'+(ax+1)+' '+(ay-27)+' '+(ax+5)+' '+(ay+6),null,'#1f1525b5',1.6);
     at(c,knee,ky,1,0,()=>p(c,'M-35-23L-6 22L-20 17L-28 35L-39 9ZM39-8L9 24L32 20ZM-30 26L-5 51L-25 38Z','#281f2eaa'));
     if(q)p(c,'M21 573Q25 675 46 710L22 694L24 790L41 856L16 866L-5 625Z','#7d647024');
    }
    c.restore();
    at(c,ax,ay,1,foot?foot.pitch:.12*lift,drawBoot);
    p(c,'M'+(ax-29)+' '+(ay-19)+' l1 20 q24 10 56 0 l-1 -19',fill,black,2);
    if(q)p(c,'M'+(ax+4)+' '+(ay-39)+' l2 45 m-35 -22 l20 8 -18 -19',null,'#281c28',1.5);
   });
  }
  if(girl){
   at(c,0,0,1,o.sway*.007,()=>{
    p(c,'M-61 513L59 514L135 691Q91 722 0 719Q-98 716-135 689Z','#231a2d',ink,2);
    for(let j=-2;j<=2;j++){
     const a=j*24,b=j*54+(o.sway*6),w=j?27:41, y=723-7*j*j;
     const shape=`M${a-14} 505L${a+14} 505L${b+w} ${y-4*j}Q${b} ${y+5} ${b-w} ${y+4*j}Z`;
     p(c,shape,lg(c,b-w,665,b+w,674,'#2b2337','#48405b','#373049'),ink,2.3);
     c.save();c.clip(path(shape));
     p(c,`M${b-w-3} ${y-25+4*j} Q${b} ${y-19} ${b+w+3} ${y-25-4*j}`,null,gold(c,b-w,0,60,0),10);
     if(j&&q)p(c,`M${a} 550L${b-Math.sign(j)*w} ${y}l${j*6} 0Z`,'#1914288a');
     c.restore();
    }
    p(c,'M-78 540L-68 576L-4 551L42 576L80 539Z','#17112255');
   });
  }
 }
 function torso(c,o){
  const q=o.lod;
  p(c,'M-59 440L58 442Q64 482 87 546L21 558L1 500L-20 558L-91 546Q-61 486-59 440Z',lg(c,-82,501,76,538,'#373149','#4b445e','#322b44','#393349'),ink,2.8);
  p(c,'M-88 541L-21 553L0 492L21 553L84 541',null,gold(c,-91,537,176,8),6.6);
  if(q)p(c,'M-34 481L-60 545L-50 488ZM29 481L60 541L47 482Z','#2117305c');
  p(c,'M-80 298L-64 345L-65 408L-58 441L-65 453Q-63 475 5 474Q78 473 61 449L57 440L70 391L85 297Z',lg(c,-59,401,68,394,'#332b41','#463d59','#3d354d','#2e273b'),ink,2.4);
  p(c,'M-71 415L-42 429L-6 342L-6 436L4 434L4 341L43 429L67 421L71 361L40 278L-58 281Z','#190f24a6');
  p(c,'M-5 331Q-6 411-9 466',null,'#1f1322',8);
  p(c,'M-5 331Q-6 411-9 466',null,gold(c,0,333,0,135),4.6);
  if(q)p(c,'M-64 448Q-42 455-8 450L-18 463H-62ZM11 455L57 448L47 438L66 448L60 463H2Z','#1c1728a6');
  [365,403,441].forEach(y=>stud(c,7,y,8.1,q));
  p(c,'M-64 461Q-14 465 62 460L66 483Q0 488-67 483Z',lg(c,-66,465,67,465,'#5b332a','#8f553a','#6e3c2c','#915639','#603329'),boot,2.6);
  if(q)p(c,'M-61 464Q0 469 59 463M-62 481Q14 485 63 481',null,'#f5995b52',1.3);
  rr(c,-22,460,44,31,4,'#472725',boot,2.6);
  rr(c,-19,463,38,25,3,lg(c,0,466,0,489,'#7e482e','#633426'),gold(c,0,460,13,30),4);
  p(c,'M-20 475H-9',null,'#46222a',5);p(c,'M-20 474H-9',null,'#fcc46b',2.4);
  if(o.bag&&o.i===0)bag(c,o);
 }
 function bag(c,o){
  at(c,-64,494,1,.12+o.sway*.026,()=>{
   p(c,'M-39 21Q-33 10-25 12L24 10Q44 9 39 35L39 108Q36 119 20 116L-26 117Q-40 115-38 105Z',lg(c,0,24,33,80,'#a05e3c','#4e2a22','#7d442d','#512823'),boot,2.7);
   p(c,'M-38 105L-34 22L20 22L19 104Q16 114-32 111Z',lg(c,-30,24,18,106,'#9c5b39','#593128','#964f34','#6d392d'),boot,2.2);
   p(c,'M-40 61L-36 32Q-35 23-27 16Q-24 13 32 11Q22 14 19 30L16 55Q15 63 9 64Z',lg(c,-27,16,23,50,'#be7850','#935234','#754431'),boot,2.8);
   rr(c,-23,56,14,35,3,'#693826',boot,2);rr(c,-25,53,16,23,1,'#593125',gold(c,-23,47,15,25),3.4);
   p(c,'M-16 54V65',null,'#e2a363',2.5);
   if(o.lod)p(c,'M-34 100V106Q-14 108 13 105L15 69M-38 57L10 60L17 24Q19 16 22 15L-28 18L-34 28M31 18L30 98',null,'#fba56887',1.6);
  });
 }
 function lining(c,o){
  const col=(robes[o.robe]||robes.seifuku)[4];
  const long=o.robe!=='seifuku';
  p(c,long?'M-145 405Q-132 541-162 695Q-110 736 0 704Q98 733 163 692Q130 605 148 406L2 299Z':'M-151 414Q-143 445-73 457L0 467Q120 463 148 414L68 329H-90Z',lg(c,-146,390,130,418,col,'#341421',col,'#321327',col),ink,2.4);
  if(long)p(c,'M-160 690Q-95 725 0 698Q88 723 160 685',null,gold(c,-159,692,312,0),6);
 }
 function cape(c,o){
  const col=robes[o.robe]||robes.seifuku,q=o.lod;
  const lower=o.d.skirt?12:0;c.save();c.translate(0,lower);
  for(const s of [-1,1]){
   at(c,0,318,[s,1],o.sway*.015+s*(o.surprise*.07-o.rise*.042),()=>{
    const shape='M1-13Q15-51 44-45Q54-44 61-36L91-24Q97-21 101-9L111 21Q138 69 150 98C141 77 114 81 94 85L49 99L8 9L1 2Z';
    p(c,shape,lg(c,24,-39,79,96,...col.slice(0,4)),ink,2.6);
    c.save();c.clip(path(shape));
    p(c,'M-2-5L29-45Q81-20 93-19Q67-18 30 0L60-14L22 5L-4 3Z','#1d172b8f');
    p(c,'M59 102L74 40L72 93L75 79L87 94ZM107 12L155 76L149 97Z','#22182f91');
    if(q){
     p(c,'M88-21L24 9L57-1ZM-1-10L27-34L54-38L32-50L-3-17Z','#191227a6');
     p(c,'M52-39L94-20L123 44L97-5L88-17L58-22Z M109 81L128 54L151 89Q128 69 109 81Z','#ad96ab4d');
     if(q===2)p(c,'M26-42Q49-48 58-34L90-22M102-4L119 34',null,'#dac5eb48',1.6);
    }
    c.restore();
    const rim='M14 16L51 94Q136 67 146 94';
    p(c,rim,null,'#24172c',11);p(c,rim,null,gold(c,21,15,132,90),7.7);
    if(q===2)p(c,'M19 24L52 90Q123 68 140 82',null,'#fff1a7bc',1.4);
   });
  }
  // 立ち襟は首を包み込む二枚。背後の影は顎を動かしても襟内に残す。
  p(c,'M-31 258Q-38 278-51 283L-13 317H16L51 281Q36 279 31 253Z','#231b31',ink,2);
  p(c,'M-22 221H22L24 276L1 307L-23 275Z',lg(c,-3,236,4,291,'#8a432d','#dc895f','#ffcf9f'),boot,2);
  for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
   p(c,'M0 289L5 265Q26 261 33 253L31 276L1 310Z',lg(c,4,276,33,291,'#ffefda','#f2d9c3','#ab7962'),line,2.2);
   p(c,'M5 297L12 270L28 265L16 272Z','#bd8669');
   if(q)p(c,'M28 267L26 275L7 298',null,'#fff3db',1.7);
  });
  at(c,2,318,1,0,()=>clasp(c,q));c.restore();
 }
 Object.assign(U,{walkCycle,legs,torso,cape,lining,stud,gold});
})(Uniform,HV.pen);
