/* 紙魚。筆・原型は生き物図鑑の libra.js。内側の拍を一節ずつ遅らせる。 */
((A)=>{
 'use strict';
 const border='#353153', line='#626195', tau=2*Math.PI;
 const knots=[[62,7,.91,-.12],[106,0,.86,-.13],[149,-1,.78,.09],[191,6,.69,.23],
   [232,14,.61,.09],[269,15,.53,-.09],[302,9,.46,-.21],[331,1,.4,-.25],[356,-5,.34,-.2]];

 function folio(b){
   const {p,l,g,detail}=b;
   const sheet='M-26-44Q-28-94 14-112Q53-126 69-154Q74-129 57-96L76-103Q72-82 46-55Q16-19-26-44Z';
   p(sheet,g(6,-149,27,-35,'#ffefc2','#fffffc','#deefff','#8388c4'),border,3);
   p('M-16-49Q-8-76 32-93Q57-106 69-154Q67-117 39-77L56-86L18-51Z','#94accd99');
   p('M-22-57C-17-118 35-104 59-139Q45-114 21-106Q-5-92-22-57','#ffffff');
   if(detail){
     l('M-14-58Q-4-86 24-98Q52-111 64-135M25-68L57-96','#ae86a0',1.6);
     l('M-8-66Q32-91 44-107M4-61L25-75','#ffe5a2',3);
   }
 }
 function plate(b,i){
   const {c,p,l,e,g,detail}=b;
   p('M-24-74Q1-95 25-76Q60-52 45 25C43 61 10 91-19 80C-65 61-75-38-24-74Z',g(-10,-82,6,85,'#fffffd','#c0f4fa','#e8e4ff','#9996cf','#52598e','#aab4df'),border,5);
   p('M-28-65Q8-90 27-58Q45-19 28 12Q18-43-28-65','#ffffffbb');
   p('M-34 31Q-1 74 42 30Q11 92-25 67Z','#635b9f');
   p('M4-84C46-87 62 8 27 53L9 65C38 30 51-53 4-84Z',g(25,-78,25,60,'#7883b0','#faf8ff','#a7d7f5','#5d5790'),line,2.2);
   l('M7-79C39-73 54-3 25 48','#f6feff',3);
   if(detail){
     l('M-17-59Q3-76 18-58M-10 53L5 65L21 47','#faf6ff',2.7);
     e(17,-45,10,5,'white',null,1,.62);
   }
   HV.pen.glyph(c,HV.WORD_ORDER[(i*5)%14],4,0,39,'#524283',2.2);
 }

 // 接線に波を加え、元の節間距離をそのまま積み上げる。単純な上下移動では尾がちぎれる。
 function chain(layout,wave,fullness){
   let x=0,y=0,lastX=0,lastY=0;
   return layout.map(([u,v,k,angle],i)=>{
     const dx=u-lastX,dy=v-lastY,a=wave(i),f=fullness(i);
     x+=dx*Math.cos(a)-dy*Math.sin(a);
     y+=dy*Math.cos(a)+dx*Math.sin(a);
     lastX=u;lastY=v;
     return {x,y,a:angle+a,k:[k*(1+.12*f),k*(1+.46*f)],f};
   });
 }

 Motion.rigs.shimi=(c,o,pin)=>{
   const b=A.brush(c,o),{at,p,g,l,e,r,star,detail,glow}=b;
   const {action,u,amp,power,level}=o;
   const S=(a,b,t=u)=>{const q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)};
   const pulse=(a,b,c,d,t=u)=>S(a,b,t)*(1-S(c,d,t));
   const is=name=>action===name;
   const swim=is('walk'),flee=is('escape'),eat=is('eat'),approach=is('approach'),search=is('search');
   const calm=is('calm')?pulse(.05,.33,.77,.99):0;
   const shock=(is('wow')||is('hit')||flee)?pulse(.13,.21,.23,.46)*power:0;
   const recoil=is('hit')?pulse(.16,.24,.28,.53):0;
   const flit=flee?pulse(.25,.4,.71,.95):swim?pulse(0,.18,.85,1):0;
   const inspect=search?pulse(.05,.2,.76,.95):0;
   const chase=(eat||approach)?pulse(.1,.48,.65,.97):0;
   const open=eat?pulse(.32,.46,.5,.535):0;
   const full=eat?pulse(.5,.61,.72,.95):0;
   const curious=(level>1?pulse(.57,.67,.69,.79):0)+(level>2?pulse(.12,.2,.23,.33):0);
   const tick=tau*u;
   const turn=power*(inspect*Math.sin(2*tick)+.6*chase-.7*full)-shock+.32*curious;
   const advance=swim?-Math.sin(tick)*31:flee?24*pulse(.11,.24,.27,.39)-50*pulse(.28,.53,.68,.99):0;
   const drift=amp*3*Math.sin(tick*2)+7*inspect*Math.sin(tick*2)+9*flit*Math.sin(tick*4);
   const hx=-85+advance-33*chase-13*inspect+14*shock+13*recoil;
   const hy=-105+drift+5*chase-17*shock-22*full-10*flit;
   const chew=eat?Math.sin(tick*11)*pulse(.53,.58,.7,.76):0;
   const tilt=-.19*turn+.032*amp*Math.sin(tick*2)+.04*chew;
   const beat=tick*(flee?9:5);
   const wave=i=>(.041*amp*Math.sin(2*tick-.54*i)+.052*turn*Math.cos(.45*i)
     +flit*power*(flee ? .4:.32)*Math.sin(beat-.72*i)+.14*shock*Math.sin(.6*i))
     *(1-.62*calm);
   const bolus=i=>eat?pulse(.49,.57,.73,.92,u-.015*i)*Math.max(0,1-i*.19):0;
   const nodes=chain(knots,wave,bolus),tail=nodes[nodes.length-1];

   at(hx,hy,.62,0,()=>{
     const wag=.09*amp*Math.sin(tick*2-5)+.2*flit*Math.sin(beat-7);
     pin('tail',tail.x,tail.y);
     for(const d of [-.31,0,.31])at(tail.x-7,tail.y+3,.82,d+wag,()=>{
       p('M-21-10C13-25 79-4 165-35C139-12 88-4 68 3Q11 18-21 8Z',g(0,-19,0,12,'#e8ffff','#aaa6d6','#726da3'),border,4);
       l('M4 0Q83 0 140-25','#fff9db',3);
     });
     // ひれと脚は甲の下。節と同じ根元から少し遅れて返す。
     const each=fn=>{for(let i=nodes.length-1;i>=0;i--){
       const {x,y,k,a,f}=nodes[i];at(x,y,k,a,()=>fn(i,f));
     }};
     each((i,f)=>{
       const flap=.1*amp*Math.sin(3*tick-i*.42)+.22*flit*Math.sin(beat-.72*i-.5);
       if(i<4)at(-20,40,[1,1-.23*f],flap,()=>{
         c.translate(20,-40);
       p('M-20 26Q-41 61-40 90L-57 126Q-38 119-25 100Q-5 91 3 55Z',g(-39,47,2,83,'#65618f','#adaacc','#fff5d7'),border,4);
       l('M-40 90L-25 100',border,3);
       });
       if(i>0&&i%2===0)at(0,-53,1,-flap,()=>{c.translate(0,53);folio(b);});
     });
     each((i,f)=>{
       pin('segment'+(i+1),0,0);
       plate(b,i+1);
       if(f>0)glow(4,0,58,'#ffbf59',.62*f);
     });

     at(0,0,[1+.055*full,1+.075*full+.018*chew],tilt,()=>{
       const fan=.09*amp*Math.sin(tick*3-.4)+.29*shock+.25*flit*Math.sin(beat-.47);
       at(54,-28,1.14,.47-fan,()=>folio(b));
       at(85,1,.77,1.23+fan,()=>folio(b));
       pin('head',0,-46);pin('eyes',-35,4);pin('mouth',-41,45);
       const shell='M-117-2C-107-83-39-110 32-89C92-73 123-18 99 49C81 102 1 107-52 81Q-122 57-117-2Z';
       p(shell,r(-58,-44,173,'#ffffff','#eeffff','#b4c9ed','#756bab'),border,4.8);
       p('M-113 7Q-76-6-36 25Q5-1 83-1Q96 43 46 79Q-79 111-113 7',g(-25,9,-30,86,'#e4dafa','#fff4ef','#a9afdd'));
       p('M-98-46C-50-102 50-113 86-32Q22-60-15-42L-40-16L-57-42Z','#ffffffad');
       for(const s of [-1,1])at(s<0?-79:16,s<0?1:10,s<0?[.8,.92]:1,s*.13,()=>{
         e(0,28,26,10,'#f38bbc66');
         const blink=Math.max(o.blink,calm,full*.96,recoil);
         if(blink>.86) l('M-24 1Q-4 31 25 0','#362649',7);
         else at(0,2,[1+.12*shock,(1-blink)*(1+.21*shock)],0,()=>{
           p(s>0?'M-24-8Q-6-7 30-33Q32 26-5 24Q-24 23-24-8Z':'M-18-27L23-6Q15 31-9 22Q-24 13-18-27Z','#f5fdff',border,4);
           c.translate(3*o.look-3*chase+4*inspect*Math.sin(2*tick+.4),3*chase-2*shock);
           e(-1,3,19,22,g(-4,-15,1,27,'#25163f','#4b3885','#9674e1','#7bf7ff'),border,2.7);
           e(-3,-1,10,15,'#201636');
           l('M-14 13Q-2 28 12 13','#8cefff',4);
           e(-10,-8,6,5,'white');star(6,9,6,'#fff3b7');
         });
       });
       if(calm>.54||full>.56) l('M-67 45Q-45 65-8 47',border,4.6);
       else at(-41,45,[1+.12*open,1+1.1*open+.85*shock-.75*full],0,()=>{
         c.translate(41,-45);
         p('M-77 40Q-41 31-5 48Q-45 83-77 40Z','#492343',border,3);
         p('M-61 50Q-45 43-28 53Q-42 62-61 50','#f19ca0');
         p('M-71 40L-65 49L-59 39M-24 43L-23 52L-15 45','#fffdf5');
       });
       if(detail){
         l('M51 24L76 14L65 28L81 23M-102 32L-94 39','#7776ad',2.5);
         p('M-50 23L-40 27L-33 23Q-40 35-50 23','#998eb9');
       }
       for(const [x,y,d] of [[-195,78,'M-64-49C-188-161-280-11-195 78'],[-238,-38,'M-54-55C-133-181-224-131-238-38']]){
         const a=(y>0?-1:1)*.055*amp*Math.sin(3*tick)+.16*shock-.1*chase+.09*inspect*Math.sin(3*tick);
         at(-58,-52,1,a,()=>{
           c.translate(58,52); l(d,border,8);l(d,'#ddf6ff',3.1);
           e(x,y,8,12,'#b4abdf',border,3,-.3);
         });
       }
       p('M-59-71L-33-100L-9-77L-40-39Z','#ebbd68',border,3.5);
       p('M-51-71L-34-91L-18-76L-39-50Z',g(-45,-88,-30,-49,'#493476','#4f74d0','#6afffd'),line,2);
       star(-43,-75,8,'#ffffff');

       // 食字の終点は口内の一点。顔の傾き、反転、倍率を含む同じ座標系で描く。
       if((eat&&u<=.5)||approach){
         const d=1-(eat?S(.33,.5):.32*chase), x=-41-(128-51*chase)*d;
         const y=45+(69+6*Math.sin(tick*4))*d, size=12+54*d;
         pin('glyph',x,y);
         c.save();c.globalAlpha*=pulse(0,.09,.84,1);
         if(detail)glow(x,y,1.05*size,'#ffdf63',.57);
         HV.pen.glyph(c,'ruf',x,y,size,'#613967',3.8);
         HV.pen.glyph(c,'ruf',x,y,size,'#ffe59b',1.8);
         c.restore();
       }
     });
   });
 };
})(Atlas);
