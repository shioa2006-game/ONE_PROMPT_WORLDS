/* 空のよろい。生き物図鑑 relics.js の金工を継承。
   金属部分は剛体。重なりの中でのみ関節が動き、板の拡縮は行わない。 */
((A)=>{
  'use strict';
  const line='#362338',etch='#602e30',sun='#fff1bb';
  function workshop(c,o) {
    const b=A.brush(c,o),{g,r,p,l,e,at,star,fine}=b;
    const gold=(top,bottom)=>g(0,top,3,bottom,'#b66030','#ffe795','#fff6b9','#e39b46','#a14e28','#ffd57b');
    const brass=(x,y,rad=4)=>{
      e(x,y+1,rad+1,rad+1,'#361d339e');
      e(x,y,rad,rad,r(x-rad*.4,y-rad*.5,rad*1.5,'#fffacc','#f9bd5d','#8d3b24','#ffda6c'),etch,1);
      if(fine)e(x-rad*.32,y-rad*.39,rad*.3,rad*.21,'#fff7cd');
    };
    const gem=(x,y,k=1)=>at(x,y,k,0,()=>{
      p('M0-24L19 0 0 25-19 0Z',gold(-24,25),line,2.4);
      p('M0-17L13 0 0 18-13 0Z',g(-4,-17,4,16,'#44387f','#1790ae','#8ffff6'),etch,1.6);
      p('M0-15L-12 0-6 1 0-6 5 0 0 16 11 0Z','#effff777');
      star(-4,-5,6,'#fffcec');e(4,7,1.5,1.5,'#fffce5');
    });
    return {...b,gold,brass,gem};
  }
  Motion.rigs.yoroi=(c,o,pin)=>{
    const {p,l,e,g,r,at,rr,pair,star,detail,fine,gold,brass,gem}=workshop(c,o);
    const steel=(a,b)=>g(a,0,b,0,'#514764','#8697b7','#d6eaff','#fffee4','#b7c8df','#787fa1','#494665','#8f94b5');
    const rim='#fff7d8',shade='#352942a1',ferric='#924d3f';
    function scar(x,y,k=1){
      if(!detail)return;
      at(x,y,k,-.24,()=>{
        p('M0 0L5 1 23-14 7 2 4 2-9 14Z','#f5dab3');
        p('M-11 14L0-2 4-2 23-14 5 1 1 1Z','#664654');
        if(fine){e(-6,1,2.5,1.4,ferric);e(-1,-4,.8,.9,'#573344');e(8,4,2.4,1.1,ferric);}
      });
    }
    function tower(x,y,k=1){
      at(x,y,k,0,()=>{
        p('M-29 20L-23 15V-10L-29-15V-29H-18V-23H-10V-30H0V-23H9V-30H20V-23H26V-12L20-9V15L26 20V26H6V9C6-4-9-4-9 9V26H-29Z',gold(-30,26),line,2);
        l('M-22-12H19M-14-8V-3M10-8V-3',etch,2);
      });
    }

    const {action,u,amp,power,level,gear}=o, tick=2*Math.PI*u;
    const S=(a,z,t=u)=>{const f=Math.max(0,Math.min(1,(t-a)/(z-a)));return f*f*(3-2*f)};
    const pulse=(a,b,d,e,t=u)=>S(a,b,t)*(1-S(d,e,t));
    const is=(...names)=>names.includes(action);
    const rest=is('stop')?S(.17,.66):is('calm') ? .57*pulse(.06,.4,.53,.96):0;
    const moving=is('walk')?pulse(0,.14,.84,1):0;
    const hit=is('hit')?pulse(.14,.21,.24,.58):0;
    const alert=is('alert')?pulse(.08,.24,.63,.92):is('wow')?pulse(.09,.18,.24,.55)*1.28:0;
    const block=is('guard')?pulse(.1,.33,.66,.92):0;
    const attack=is('strike'),lift=attack||is('raise'),prepare=lift||is('windup');
    const caution=is('ready')||prepare;
    // 構え → 胴を引く → 刀身を止めて見せる → 衝突 → 重い戻し。
    const ready=caution?pulse(.04,.17,.74,.96):0;
    const brace=prepare?pulse(.14,.29,lift ? .3:.6,lift ? .42:.87):0;
    const raise=lift?pulse(.23,.415,attack ? .49:.6,attack ? .56:.91):0;
    const strike=attack?pulse(.49,.56,.61,.9):0;
    const recoil=attack?Math.sin(43*(u-.56))*pulse(.56,.58,.63,.73):0;
    const watch=level>1?pulse(.35,.42,.55,.66)+(level>2?pulse(.13,.21,.24,.32):0):0;
    const quiet=(1-rest)*amp, swing=quiet*Math.sin(tick*2);
    const travel=t=>-22*Math.sin(Math.PI*Math.max(0,Math.min(1,t)))**2;
    const step=tick*3;
    const sway=moving*Math.sin(step);
    const rootX=(is('walk')?travel(u):0)+8*sway+(-12*brace+18*strike-16*hit)*power;
    const rootY=3*moving*Math.cos(step*2)+2*swing-3*alert+12*rest
      +power*(9*block+6*brace-6*raise+12*strike+5*hit);
    const lean=.011*swing-.026*sway+power*(-.075*brace-.04*raise+.105*strike-.12*hit-.055*block);
    const torso=fn=>at(rootX,rootY-195,1,lean,()=>{c.translate(0,195);fn()});
    const pivot=(x,y,a,fn)=>at(x,y,1,a,()=>{c.translate(-x,-y);fn()});
    const dir=(angle,len)=>[len*Math.sin(angle),len*Math.cos(angle)];
    const foot=(s)=>{
      const phase=s<0 ? .5:0,v=u*3-phase,n=Math.floor(v),r=v-n;
      const x=i=>i+phase<=.41||i+phase>=2?0:travel((i+phase+.32)/3);
      const step=S(.59,1,r),h=Math.sin(step*Math.PI)*moving;
      return [46*s+(is('walk')?x(n)*(1-step)+x(n+1)*step:0),-22*h,h];
    };

    // 後ろ布、脛当て、靴底。遊脚と別に接地座標を固定する。
    torso(()=>pivot(0,-298,.024*quiet*Math.sin(tick*2-.52)+.06*sway-.055*strike+.11*raise,()=>{
      p('M-78-326Q-142-230-155-78L-112-111-123-68-84-100-89-68Q-8-98 42-69L53-82 102-55 90-93 137-48 114-133 138-103Q116-277 76-321Z',g(-150,-111,125,-228,'#a03749','#47172e','#6f2538','#36152b','#a82f49'),line,4);
      p('M85-273L109-101 81-123 77-76 51-150-86-109-74-158-130-122-76-263Z','#300f2c9c');
    }));
    for(const s of [-1,1]){
      const [x,y,h]=foot(s),side=s>0?'R':'L';
      const ankleX=x,ankleY=y-36;
      pin('foot'+side,x,y,h===0);pin('ankle'+side,ankleX,ankleY);
      const ax=46*s+rootX+17*h*s;
      const angle=Math.atan2(ax-ankleX,78);
      at(ankleX,ankleY,[s,1],angle,()=>{
        pin('knee'+side,0,-67);
        c.translate(0,-124);
        // 濃い鎖帷子は膝の裏で脛当てと腰当てをつなぐ。
        p('M-34-9H23L24 125L-35 126Z',steel(-36,42),line,3.8);
        p('M-38 59L3 46L30 56L24 114Q4 123-30 118Z',steel(-38,29),line,3);
        p('M3 51L25 60L20 109 2 115Z','#4e4c7577');
        l('M2 58L-1 111',rim,2.4);l('M-31 109Q-9 116 21 108','#c5935a',4);
        p('M-41 59Q-36 28 0 32L31 46L29 76L2 87L-38 81Z',steel(-42,32),line,3.2);
        l('M-34 74L2 80 27 71','#ffe7a0',2.1);
        if(s===1)scar(1,68,.7);
      });
      at(x,y-2,[s,1],.11*h*s,()=>{
        c.translate(0,-154);
        p('M-35 138Q-20 118 21 116L43 128Q56 136 48 147Q26 153-34 148Z',steel(-35,48),line,3);
        l('M-22 139Q-2 119 36 127M-6 145Q23 130 46 135',shade,2.4);
      });
    }
    torso(()=>{
      pin('hip',0,-184);
      // 腰、胸甲
      p('M-74-205Q0-182 74-205L88-130 31-119 4-111-30-119-89-129Z',g(-86,0,79,0,'#532040','#a63f4f','#672239','#943146','#571932'),line,3.2);
      pair(()=>at(0,-193,1,0,()=>{
        p('M6-15L71-27 93 45 22 57Z',steel(8,93),line,3);
        l('M19 12L76 2M24 32L82 22',shade,3.6);
        l('M19 14L76 4M24 34L82 24',rim,1.6);brass(33,45);brass(77,38);
      }));
      p('M-81-316Q0-356 81-316L74-224 66-187Q0-171-67-187L-75-226Z',steel(-76,76),line,4);
      p('M-83-307L-59-286Q-62-233-35-229L0-203 72-231 68-199Q0-177-66-197Z',shade);
      p('M-78-254Q-29-241 0-217Q21-239 78-254L75-235 0-206-76-236Z',gold(-251,-205),line,2.5);
      l('M0-306V-222M-43-272L-44-259',rim,3);scar(49,-261,1.1);
      p('M-71-207Q0-190 71-207L70-181Q0-167-70-181Z','#4d3241',line,3);
      pair(()=>{brass(53,-191,4);brass(31,-188,3.5)});
      rr(-22,-202,44,32,4,gold(-203,-170),line,2.5);rr(-14,-196,28,18,2,'#482b38',etch,2);l('M-1-186H18','#f5bd6b',4);

      // 右画面の剣と左画面の盾。上腕・前腕を別に回す。
      const hands=[];
      for(const s of [-1,1]){
        const sword=s>0,side=sword?'':'2';
        const upper=.26+.018*swing+.14*sway*s+.13*alert
          +(sword ? .22*ready+.12*brace+1.46*raise+.76*strike+.18*block+.16*hit
            :-.18*block+.22*brace-.11*strike+.23*hit+.1*ready);
        const fore=.42+.019*swing+.22*sway*s+.16*alert
          +(sword ? .51*ready+.15*brace+1.25*raise-.56*strike+.48*block+.29*hit
            :-.51-1.88*block-.42*alert-.91*ready+.23*brace+.32*strike+.15*hit);
        const [a,b]=dir(upper,67),[d,e]=dir(fore,58);
        const elbowX=88+a,elbowY=-300+b;
        const x=elbowX+d+(sword?2:-2),y=elbowY+e;
        pin('shoulder'+side,88*s,-300);pin('elbow'+side,s*elbowX,elbowY);
        pin('wrist'+side,s*x,y);
        at(0,0,[s,1],0,()=>{
          at(88,-300,1,-upper,()=>{
            p('M-24-3H29L27 79H-25Z',steel(-25,28),line,3);
          });
          at(elbowX,elbowY,1,-fore,()=>{
            p('M-23-6H23L21 62H-22Z',steel(-25,28),line,3);
            p('M-27-6Q2-22 29-7L32 30-30 39Z',steel(-32,29),line,3);brass(16,9);
            l('M-26 27L26 19',rim,2);
          });
          // 肩に一番近い板を最後に重ねる。上腕より少ない角度で滑らせる。
          at(88,-300,1,-.26-.6*(upper-.26),()=>{
            for(let j=2;j>=0;j--)at(0,22*j,1,0,()=>{
              p('M-34 20C-47-25-15-55 25-37Q52-24 53 8L32 14L32 21Q-5 29-34 20Z',steel(-39,49),line,3.5);
              l('M-32 11Q-7 18 25 13L26 7 45 3',gold(0,17),5);
              if(!j){l('M-25-10Q-15-43 17-31',rim,3);brass(2,-3,6);if(s===1)scar(33,-16,.75);}
            });
          });
        });
        hands.push({x:x*s,y});
      }
      const [left,right]=hands;
      const glance=.044*watch*(1-rest)+.032*alert+.063*ready-.071*hit-.076*brace;
      at(0,-357+10*rest+4*block,1,-.03+.19*rest+glance+.016*swing+.062*strike,()=>{
        pin('head',0,-49);pin('eyes',0,-13);
        pivot(0,-100,.09*sway+.033*quiet*Math.sin(tick*2-.51)+.14*hit-.16*strike,()=>{
          p('M-13-77C-45-148 29-196 96-162Q64-157 60-132L52-140Q55-120 28-108L31-117Q18-108 16-79Z',g(-10,-168,36,-94,'#ffb47a','#dd3852','#9c233d','#601c38'),line,4);
          p('M-8-98Q-16-162 72-162Q38-155 10-121L16-135Z','#ff9769');
          if(detail)l('M-16-124Q-13-164 39-168M7-103Q15-129 45-143','#ffd38f',2.7);
        });
        rr(-20,-112,40,25,6,gold(-114,-90),line,3);
        p('M-67 34C-86-96-43-104 0-104S81-93 66 34L36 55H-36Z',steel(-79,73),line,4);
        p('M0-101Q62-101 67-49L48-54 40-67 42-55 5-60Z','#604b7163');
        p('M-6-103L-12-48H11L6-103Z',gold(-102,-50),etch,2);
        l('M-56-63Q-50-91-28-93',rim,4);
        p('M-77-54Q0-77 77-54L74-30Q0-45-74-30Z',gold(-62,-30),line,3.6);
        p('M-72-33Q0-44 72-33L62 6 0 18-63 6Z','#1d162f',line,3);
        pair(()=>{
          brass(57,-45,5);
          if(rest>.79||o.state==='sleep'&&o.blink>.79)l('M13-12Q26-1 38-13','#ffbb6b',4);
          else at(25,-13,[1,Math.max(.08,1-Math.max(rest,o.state==='sleep'?o.blink:0))+.14*alert+.11*raise],0,()=>{
            c.translate(-25,13);
            e(25,-13,23,19,r(25,-13,20,'#ffdb69','#ff9c356e','#ff963600'));
            p('M13-13Q23-22 38-22Q31 1 13-13Z','#fff69e');e(23,-13,5,4,'#fff9dc');
          });
        });
        p('M-73-2L0 3 73-2 64 41 0 65-64 41Z',steel(-68,71),line,3.4);
        p('M0 4L70 0 61 39 0 61Z','#32284472');
        pair(()=>{
          for(let x=14;x<=54;x+=17)at(x,13,1,.08,()=>{
            rr(-4,0,8,35-x*.36,4,shade,'#d5d7e0',1.2);
            rr(-4,-1,7,33-x*.36,4,'#2b213c');
          });
          l('M5 57L58 38',rim,2.4);
        });
        l('M0 10V56','#ffebbd',2.6);scar(-35,-72,.87);gem(0,-54,1.02);
      });

      // 柄と籠手、剣先に同じ変換を適用。重い剣は肩の動きより一拍遅れて返る。
      const blade=.135+.024*swing+.13*sway+.11*alert+.22*ready+.01*brace
        -.41*raise+1.53*strike-.1*recoil+.23*hit+.22*block+.34*rest;
      function fist(){
        rr(-24,-28,42,60,15,'#453750',line,3);
        for(let j=0;j<4;j++)at(4,-23+j*14,1,-.06,()=>{
          rr(-14,-3,37-j*1.3,16,7,steel(-13,22),line,2);
          l('M-7 0H14','#fff7d8',1.2);
        });
        p('M-22 21Q-39 10-25-22Q-14-41 5-23L8-7Q-1 2-13-8L-10 10Z',steel(-28,7),line,2.7);
        l('M-20-24L-13-8M-29 6L-13 1',shade,2);if(fine)brass(-22,-2,2.8);
      }
      at(right.x,right.y,1,blade,()=>{
        pin('grip',0,0);
        if(gear){
          pin('tip',0,-277);
          p('M-18-51L-13-235 0-277 13-235 18-51Z',steel(-16,16),line,3.7);
          p('M0-267L12-232 15-54 0-70Z','#8196b4');
          l('M0-245V-80',rim,2.3);l('M-10-217L-14-63','#faffff',2.8);scar(-3,-120,.65);
          rr(-9,-49,18,105,6,'#6e303c',line,3);
          p('M-50-62L0-76 50-62 51-41 44-39 36-46H-36L-43-39-51-41Z',gold(-76,-40),line,3.1);
          gem(0,-58,.84);e(0,59,14,13,gold(46,72),line,3);
        }
        fist();
      });
      at(left.x,left.y,1,.16-.22*block-.27*hit-.14*ready+.1*rest,()=>{
        pin('hand',0,0);
        if(gear)pin('shield',0,0);
        if(!gear)return at(0,0,[-1,1],0,fist);
        p('M-76-53Q-20-50 0-79Q21-50 76-53C85 22 47 72 0 98C-47 72-85 22-76-53Z',steel(-77,80),line,4);
        p('M-65-41Q-22-42 0-61Q22-41 65-41Q74 33 0 84Q-74 33-65-41Z',r(-24,-11,82,'#c83e42','#962945','#57203d'),line,3);
        l('M-55-31Q-23-30 0-48Q23-30 55-31Q57 33 0 73Q-57 33-55-31Z',gold(-46,66),4);
        tower(1,8,1.03);
        pair(()=>{brass(62,20);brass(68,-45);brass(32,64);});
        scar(-46,5,.9);scar(26,35,1);star(0,53,6,sun);
      });
    });
  };
})(Atlas);
