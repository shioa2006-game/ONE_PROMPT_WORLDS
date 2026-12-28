/* カミナリジカ。生き物図鑑 guardians.js の一枚絵から体幹・脚・耳・角を分離。
   肩と腰は胴のローカル座標、蹄は床の座標。荷重をかけた蹄から上へ解く。 */
((A)=>{
 'use strict';
 function iris(b,x,y,w,h,base,shine,rot=0,slit=false){
   const {at,e,g,p,l,star,fine}=b;
   at(x,y,[w/20,h/23],rot,()=>{
     e(0,0,20,23,g(0,-18,1,22,'#140e2c',base,shine),'#1c1231',3);
     p('M-18 3Q-4 32 18 1Q15 24-1 21Q-16 20-18 3',shine);
     e(0,-3,slit?4:11,17,'#17102b');
     e(-8,-10,6,5,'#fffef7');e(10,3,3,2.3,'#fffff7');
     if(fine){star(-5,14,4,'#fffbde');l('M-14 6L-11 4M9 11L12 14','#ffffffc0',1.3);}
   });
 }
 const rim='#262044';
 function hoof(b,x,y,s=1,a=0){
   const {p,g,at,l}=b;
   at(x,y,s,a,()=>{
     p('M-10-23L7-24L14-2Q6 2-24-1Q-23-11-10-23Z',g(-17,-11,12,-8,'#fff5c6','#d99d55','#916548','#fdd389'),rim,3);
     l('M-21-6L12-5M-14 0L-6-16',rim,2);
   });
 }
 function antler(b,x,y,s,angle,socket){
   const {p,l,g,at,detail,star}=b;
   at(x,y,s,angle,()=>{
     p('M-11 10Q-4-34 25-70L18-118L-11-137L-19-178L-1-147L19-139Q27-181 59-212Q32-158 47-97L80-133L83-177L103-225L98-161Q143-193 159-188Q117-161 96-124L114-127L144-157L133-122L93-108Q63-71 44-62L85-66L136-98L114-61L80-51L37-42Q14-19 10 5Z',g(66,-223,94,0,'#fff6ab','#fffbe4','#ffcf66','#c27939','#8b4430'),rim,4.3);
     p('M-4-4L36-58L33-114L39-146L48-86L85-124L41-63L57-63L16-37L8-1','#fff5a3');
     l('M5 1L17-24L33-42M43-65L89-126L91-169M34-83L26-137','#fffffa',3);
     if(detail){
       l('M14-28L29-24M19-36L34-31M30-78L41-80M64-89L72-84','#9d542d',2.3);
       star(94,-151,11,'#fffce9');star(35,-74,7,'#fffffd');
     }
     socket();
   });
 }

 Motion.rigs.shika=(c,o,pin)=>{
   const b=A.brush(c,o),{at,p,e,g,l,star,detail,fine,glow}=b;
   const {action,u,amp,power,level,breath}=o, tau=2*Math.PI, t=tau*u;
   const is=(...names)=>names.includes(action);
   const S=(a,z,t=u)=>{const f=Math.max(0,Math.min(1,(t-a)/(z-a)));return f*f*(3-2*f)};
   const pulse=(a,b,d,e,t=u)=>S(a,b,t)*(1-S(d,e,t));
   const healing=is('calm')?S(.222,.555):is('walk','leave')?1:0;
   const calm=healing>.65;
   const relief=is('calm')?pulse(.19,.44,.66,.88):0;
   const limp=is('limp'),leave=is('leave'),walking=limp||leave||is('walk');
   const surprise=is('wow')?pulse(.11,.18,.24,.48):0;
   const alert=is('alert')?pulse(.08,.22,.62,.92):surprise;
   const threat=is('threat')?pulse(.07,.24,.63,.9):0;
   const crouch=is('kneel')?pulse(.15,.49,.68,.96):0;
   const recoil=is('hit')?pulse(.14,.22,.26,.59):0;
   const fire=is('bolt')?pulse(.5,.55,.6,.75):0;
   const charged=is('charge','bolt')?pulse(.08,.48,is('bolt') ? .55:.68,is('bolt') ? .62:.9):0;
   const lower=((is('lower')?pulse(.09,.43,.68,.94):0)+threat*.72+crouch*.81+relief*.6)*power;
   const notice=level>1?pulse(.33,.41,.48,.68):0;
   const flick=notice+(level>2?pulse(.75,.81,.84,.89):0);
   const pace=leave?5:limp?3:4;
   const stride=walking?pulse(0,.17,.82,1):0;
   const beat=t*pace, push=stride*Math.cos(beat*2);
   const travel=time=>{
     const d=Math.max(0,Math.min(1,time));
     if(leave)return -152*S(.11,.9,d);
     return walking?-(limp?29:48)*Math.sin(Math.PI*d)**2:0;
   };
   const rootX=travel(u)+power*(21*recoil+14*surprise+11*charged-16*fire-5*threat+13*crouch)+2*amp*breath;
   const rootY=amp*breath*3+4*push+5*lower+9*recoil-6*alert+99*crouch+8*fire+(limp?8*stride*Math.sin(beat):0);
   const tilt=-.22*crouch-.035*threat+.075*recoil+.031*alert-.03*fire+.021*stride*Math.sin(beat);
   const point=(x,y)=>[rootX+x*Math.cos(tilt)-(y+282)*Math.sin(tilt),
     rootY-282+x*Math.sin(tilt)+(y+282)*Math.cos(tilt)];
   const body=fn=>at(rootX,rootY-282,1,tilt,()=>{c.translate(0,282);fn();});
   const pivot=(x,y,a,fn)=>at(x,y,1,a,()=>{c.translate(-x,-y);fn()});
   const blue=g(-100,-365,-4,-90,'#a2c3f9','#6b78bc','#373773','#8c97ce');
   const frost=g(-195,-428,-129,-250,'#fefaff','#d6ecff','#8c9ddd','#f4e5ed');

   // 遊脚だけを次の支持点へ送る。前脚は手根を前へ、後脚は飛節を後ろへ曲げる。
   function foot(base,phase){
     if(!walking)return [base,0,0];
     const v=u*pace-phase,n=Math.floor(v),r=v-n;
     // 区間の端をまたぐ支持点は開始位置または到達位置に固定。
     const contact=i=>i+phase<=.41?0:i+phase>=pace-1?travel(1):travel((i+phase+.3)/pace);
     const swing=S(.59,1,r),lift=Math.sin(swing*Math.PI)*stride;
     const x=base+contact(n)*(1-swing)+contact(n+1)*swing-23*lift;
     return [x,-36*lift,lift];
   }
   // 大腿から足首までは一筆でつなぎ、関節を境に塗りや輪郭が途切れないようにする。
   // 毎フレーム変わる輪郭はキャッシュに載せず、現在のパスに直接引く。
   const start=(x,y)=>{c.beginPath();c.moveTo(x,y);};
   const line=(x,y)=>c.lineTo(x,y),quad=(...ps)=>c.quadraticCurveTo(...ps);
   const paint=(fill,w)=>HV.pen.fs(c,fill,w?rim:null,w);
   function hind(near){
     const [x,y,lift]=foot(near?199:79,near ? .47:0);
     const [hipX,hipY]=point(near?149:120,-287);
     const kneeX=hipX-(near?11:19)-37*crouch-21*lift,kneeY=hipY+69-14*crouch;
     const hockX=(x+hipX)*.5+(near?12:23)+23*crouch+12*lift,hockY=-149+y*.52+21*crouch;
     const ink=near?blue:'#363463';
     pin(near?'knee3':'knee4',kneeX,kneeY);
     pin(near?'hock3':'hock4',hockX,hockY);
     const a=-.45*lift,ankle=x+18*Math.sin(a);
     start(...point(near?171:150,near?-339:-302));
     quad(hipX+(near?78:42),hipY-24,kneeX+(near?48:28),kneeY+8);
     quad(kneeX+44,kneeY+24,hockX+16,hockY-8);
     line(hockX+13,hockY+9);
     quad(hockX+1,hockY+67,ankle+16,y-39);
     line(ankle+11,y-17);line(ankle-10,y-15);
     quad(hockX-7,hockY+41,hockX-17,hockY+13);
     quad(hockX-29,hockY-10,kneeX-11,kneeY+15);
     quad(hipX-(near?72:41),hipY+25,hipX-27,hipY-15);
     paint(ink,3.7);
     if(near){
       start(hipX-21,hipY-9);
       quad(hipX-30,hipY+39,kneeX+34,kneeY+19);
       line(kneeX+17,kneeY+8);line(hockX+7,hockY-9);
       line(hockX-10,hockY-14);line(kneeX+6,kneeY+6);
       quad(hipX-58,hipY+42,hipX-21,hipY-9);paint('#343069');
       start(ankle+9,y-51);quad(hockX-6,hockY+56,hockX-2,hockY+21);
       line(hockX+8,hockY+10);quad(hockX+4,hockY+58,ankle+9,y-51);paint('#cddffe');
     }
     hoof(b,x,y,1,a);pin(near?'hoof3':'hoof4',x,y,!lift);
   }

   function fore(near){
     const [ax,ay]=point(near?-122:-99,-274);
     const carry=near?1-healing:0;
     const [gx,gy,lift]=foot(near?-167:-128,near ? .73:.23);
     const pain=limp?Math.sin(beat)*14*stride:0;
     const rest=near?-205:-136;
     const cx=(near?-165:-98)+travel(u)+(rootX-travel(u))*.57-21*lift-(near?18:0)*carry;
     const cy=(near?-156:-164)+rootY*.51-34*carry-31*lift;
     const kx=cx+(rest-cx)*crouch, ky=cy+(-19-cy)*crouch;
     const heldX=-81+rootX+pain-23*recoil, heldY=-81+pain-12*recoil;
     const x=(gx+(heldX-gx)*carry)*(1-crouch)+(rest+134)*crouch;
     const y=(gy+(heldY-gy)*carry)*(1-crouch)-24*crouch-4*Math.sin(crouch*Math.PI);
     const ink=near?blue:'#363463';
     const a=-.96*carry*(1-crouch)-1.43*crouch-.65*lift;
     const sx=x+18*Math.sin(a),sy=y-18*Math.cos(a);
     const len=Math.hypot(sx-kx,sy-ky), nx=13*(sy-ky)/len,ny=13*(kx-sx)/len;
     const edge=(fraction,side)=>[kx+(sx-kx)*fraction+nx*side,ky+(sy-ky)*fraction+ny*side];
     start(ax-2,ay-38);
     quad(ax-45,ay-28,kx-15,ky-17);
     quad(kx-27,ky+6,...edge(.12,-1.32));
     line(...edge(.76,-1.06));line(...edge(1,-.87));line(...edge(1,.85));
     quad(...edge(.75,1.45),...edge(.63,1.09));line(...edge(.18,1.34));
     quad(kx+24,ky-19,ax+40,ay+2);paint(ink,3.6);
     if(near){
       start(kx+3,ky-22);line(kx-11,ky-3);line(...edge(.73,-.62));
       line(...edge(.28,.42));line(...edge(.39,.15));line(kx+14,ky-5);paint('#c2d6fb');
       if(healing<1)at(...edge(.57,.12),1,Math.atan2(kx-sx,sy-ky),()=>{
         pin('thorn',0,0);
         c.globalAlpha*=1-healing;
         p('M7-30L-4 5L3 37L9 5Z','#bb4260','#812545',2);
         at(3+21*healing,0,1,-.1,()=>{
           p('M0 0L33-24L27-11L42-9L1 9Z','#fff4db',rim,2.7);
           l('M-5-6L13-10M-3 8L14 5','#ff805f',4);
         });
       });
     }
     hoof(b,x,y,1,a);
     pin(near?'knee1':'knee2',kx,ky);
     pin(near?'hoof1':'hoof2',x,y,Math.abs(y)<1e-6);
   }
   hind(false);fore(false);
   body(()=>{
     pivot(182,-302,-.2*alert+.15*lower+.13*amp*Math.sin(3*t)+.19*flick,()=>{
       p('M170-321Q206-370 241-378L233-354L258-369Q264-298 190-279Z',frost,rim,3.2);
       p('M181-314Q226-348 227-360L221-333L253-357Q241-314 203-311','#697eb7');
     });
     p('M-141-342Q-92-369-41-348C34-343 132-389 184-338C228-290 196-220 135-213Q90-213 48-205C-40-191-70-178-125-222Q-170-273-141-342Z',blue,rim,4);
     p('M-98-257Q19-179 181-260Q158-212 95-216Q-55-172-98-219Z',frost);
     p('M-69-330Q-14-303 57-338Q103-356 169-336Q119-328 88-305L115-309Q59-288-10-287L21-308Z','#9db0e747');
     l('M-55-334L-9-308L24-322L35-300L71-328L102-304L138-317M8-255L55-289L59-272L96-295','#bad6ff',2.6);
     for(const [x,y,u] of [[-10,-306,8],[35,-300,13],[72,-326,6],[103,-304,10],[140,-317,5],[9,-255,8],[60,-272,7],[157,-261,8],[103,-264,4]]){
       star(x,y,u,'#fff8c4',.15);if(fine)e(x,y,u*1.9,u*1.9,null,'#bee4ff77',1.3);
     }
   });
   hind(true);fore(true);
   body(()=>{
     pin('shoulder',-122,-274);pin('hip',149,-287);
     // 枝角の先、耳、目、口は頭部と同じ座標変換を使う。
     const neck=-(leave ? .14*pulse(0,.055,.075,.16):0)-.31*lower+.08*alert+.08*charged-.16*fire+.09*recoil
       +.032*stride*Math.sin(beat-.3)+.013*amp*breath+.038*flick;
     pivot(-117,-292,neck,()=>{
       p('M-171-455Q-139-459-94-466Q-113-388-73-359L-96-358Q-84-329-53-307L-84-310Q-63-275-26-276L-55-248Q-108-221-131-232L-152-214L-164-244L-195-232L-181-262L-217-243Q-214-298-191-327L-206-317Q-171-391-171-455Z',frost,rim,3.9);
       p('M-170-423L-130-442Q-117-367-96-347L-134-370L-98-308L-129-321L-116-292L-150-309Q-147-345-170-423','#8797c5');
       l('M-163-368L-175-330L-156-345Q-162-295-190-268M-103-292L-84-271L-120-287L-107-266','#ffffff',5);
       if(detail)l('M-60-281L-100-252M-88-289L-126-254M-190-297L-181-313','#fef2d1',2.3);
       const nod=-.055*lower+.08*alert+.045*charged-.09*fire+.12*recoil
         +.04*stride*Math.sin(beat-.76)+.04*threat*Math.sin(t*4)-.02*amp*breath;
       pivot(-142,-439,nod,()=>{
         pin('eyes',-177,-448);pin('head',-152,-477);pin('mouth',-242,-373);
         antler(b,-176,-485,[-.9,1.05],.17,()=>{
           pin('tip',103,-225);
           if(!o.drained&&(charged||fire)){
             glow(103,-225,90,'#ffd750',charged*.84+fire*.35);
             star(103,-225,26*charged+38*fire,'#fff9b8',t*2);
           }
         });
         antler(b,-109,-483,1.08,.14,()=>{
           pin('horn',103,-225);
           if(!o.drained&&charged)glow(103,-225,70,'#ffeb87',charged*.8);
         });
         const flash=o.drained?0:(1-healing)*(is('bolt')?1-S(.55,.66):1);
         if(flash){
           c.save();c.globalAlpha*=flash;
           const crackle=Math.sin(t*17)*charged;
             for(const d of ['M-276-697L-218-669L-245-659L-164-638','M-80-627L-8-672L-15-640L78-679','M34-569L-17-555L19-553L-10-527']){
               l(d,'#8384ed77',10);l(d,'#fadb5e',6);l(d,'#ffffea',2.9);
             }
           if(charged){
             c.globalAlpha*=charged;
             at(-125,-594,[1,1+.14*crackle],0,()=>{
               const arc='M-104-106L-100-68L-127-72L-67-30L-90-15L-42-4L-56 6L5 24L27 12L21 29L80 4L57 1L105-32L85-29L144-94';
               l(arc,'#fce0748e',18);l(arc,'#efaf37',7);l(arc,'#fffced',4);
               glow(-53,-2,85,'#ffe08a',.48);glow(86,-21,92,'#fffebb',.58);
             });
           }
           c.restore();
         }
         const twitch=.36*alert+.2*surprise+.16*flick-.13*lower+.16*recoil+.048*amp*Math.sin(t*2-.6);
         pivot(-198,-464,twitch,()=>{
           p('M-195-442Q-271-451-281-519Q-220-528-177-479',blue,rim,4);
           p('M-204-459L-270-507Q-236-507-200-465','#f4beaf');
         });
         pivot(-88,-449,-twitch,()=>{
           p('M-93-464Q-45-515 12-519Q-9-432-89-437Z',blue,rim,4);
           p('M-83-451Q-41-493-8-501L-37-463L-32-481Z','#f4beaf');
         });
         p('M-103-492C-155-536-215-496-223-440Q-230-416-259-397C-288-376-252-351-202-361L-164-383Q-96-380-79-455Q-74-475-103-492Z',g(-194,-497,-168,-360,'#adb8ff','#626aac','#333362'),rim,4);
         p('M-262-392L-222-391L-189-417L-164-423L-174-413L-131-423Q-146-390-187-388Q-228-349-259-373Z',frost);
         p('M-268-385Q-268-399-239-397L-245-384L-255-379Z','#211d39',rim,2);
         l('M-264-394L-251-394','#bddcef',3.4);
         l(calm?'M-250-375Q-227-366-212-383':'M-250-370Q-234-379-219-376',rim,2.6);
         const close=Math.max(o.blink,relief,crouch,recoil*.93);
         if(close>.84)l('M-200-449Q-180-426-149-451','#201c3c',5);
         else at(-177,-448,[1,1-close+.08*alert],0,()=>{
           c.translate(177,448);
           p('M-201-448Q-183-473-129-466L-146-448Q-169-414-201-448Z','#fff4e8',rim,3);
           iris(b,-177+o.look*3,-448,16,16,'#972f36','#ffca56',.15);
           p('M-205-447Q-199-474-152-468L-115-480L-138-456Q-173-476-205-447','#201c3c');
         });
         l(calm?'M-202-463Q-183-483-155-478':'M-199-485Q-189-474-153-479','#35315b',4.2);
         if(!calm)p('M-153-431Q-148-411-158-416Q-164-419-153-431','#aff6ff');
         p('M-204-491L-179-510L-176-480L-205-446L-200-467L-227-453Z',frost,rim,2.7);
         p('M-151-502L-120-522L-88-495L-97-475L-119-491L-151-480Z','#ffc850',rim,3);
         p('M-138-502L-118-514L-104-496L-123-484Z','#82eafa',rim,2);
         star(-128,-504,7,'white');
         if(detail)l('M-134-446L-114-455M-141-432L-124-438','#fef2d1',2.3);
       });
     });
   });
 };
})(Atlas);
