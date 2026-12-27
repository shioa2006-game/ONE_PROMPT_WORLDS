// フィンと仲間たち。足元を基準とする切り絵。胸の上下、髪飾り、手首とまばたきは別々に動く。
(() => {
  'use strict';
  const paths = new Map();
  function path(d) {
    let shape = paths.get(d);
    if (!shape) paths.set(d,shape = new Path2D(d));
    return shape;
  }
  const ink = '#302338', cream = '#fff3cd', white = '#fffef4', brass = '#844625', stitch = '#ffd878';
  // 上から順に髪の反射、地色、暗部、輪郭、瞳孔まわり、虹彩、反射光。
  const colors = {
    finn:['#f1aa60','#9e5133','#4b2630','#311d2a','#183449','#0c9879','#bdfa6e'],
    mina:['#ffcf6f','#ff7941','#ae2c3e','#631939','#342046','#a13b22','#ffb32b'],
    lev:['#fffdfa','#e4f7fc','#a2b8d6','#514870','#202657','#367ac1','#77faf7'],
    teacher:['#e9b3e9','#8456a3','#453165','#271935','#311841','#7444b2','#ff9aca'],
    girl:['#fff49a','#ffb73e','#d05e38','#812c38','#202447','#3780a9','#aff2f3'],
    chef:['#e1894b','#80402d','#492333','#311826','#332436','#925033','#ebb34d'],
    keeper:['#fff4dd','#edd6cc','#b093a5','#604254','#1b3043','#198e85','#8ee894']
  };

  window.paintPerson = function(ctx,id,mood='normal',t=0) {
    if (!Object.prototype.hasOwnProperty.call(colors,id)) return;
    const finn=id==='finn', mina=id==='mina', lev=id==='lev', teacher=id==='teacher',
          girl=id==='girl', chef=id==='chef', keeper=id==='keeper',
          woman=teacher||keeper, lady=woman||mina||girl;
    const happy=mood==='happy', sad=mood==='sad', shock=mood==='shock',
          angry=mood==='angry', cast=mood==='cast';
    const phase=id.charCodeAt(0)*.64;
    const now=t+phase, breeze=Math.sin(now*2), sway=Math.sin(now*2.8), breath=Math.cos(now*2.35),
          excitement=happy?Math.sin(now*6):shock?Math.sin(now*14):0;
    const [shine,mane,dusk,root,deep,iris,gleam]=colors[id];
    ctx.save();
    ctx.lineCap=ctx.lineJoin='round';
    function p(d,fill,s=0,col=ink) {
      const shape=path(d);
      if(fill){ctx.fillStyle=fill; ctx.fill(shape);}
      if(s){ctx.strokeStyle=col; ctx.lineWidth=s; ctx.stroke(shape);}
    }
    const line=(d,col=ink,s=2)=>p(d,null,s,col);
    function e(x,y,w,h,c,s=0,col=ink,rot=0) {
      ctx.beginPath();ctx.ellipse(x,y,w,h,rot,0,Math.PI*2);
      if(c){ctx.fillStyle=c;ctx.fill();}
      if(s){ctx.strokeStyle=col;ctx.lineWidth=s;ctx.stroke();}
    }
    const dot=(x,y,r,c,s,col)=>e(x,y,r,r,c,s,col);
    function group(x,y,f,rot=0,sx=1,sy=sx) {
      ctx.save();ctx.translate(x,y);
      if(rot)ctx.rotate(rot);
      if(sx!==1||sy!==1)ctx.scale(sx,sy);
      f();
      ctx.restore();
    }
    function pair(f) {
      group(0,0,()=>f(-1),0,-1,1);
      f(1);
    }
    function ramp(g,cs) {
      cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));
      return g;
    }
    const v=(top,bottom,...cs)=>ramp(ctx.createLinearGradient(0,top,0,bottom),cs);
    const h=(left,right,...cs)=>ramp(ctx.createLinearGradient(left,0,right,0),cs);
    const glow=(x,y,r,...cs)=>ramp(ctx.createRadialGradient(x,y,0,x,y,r),cs);
    const gold=()=>h(-9,9,'#cd6c25','#ffde66','#fffaaf','#eca235','#b56120');
    const linen=()=>v(-155,-69,white,'#f9e7c3','#baa2ae');
    const leather=()=>v(-45,-3,'#ce703d','#863b31','#4b2335');
    function star(x,y,r,c=cream,s=0,a=0,col=brass) {
      group(x,y,()=>p('M0 -11Q2 -2 8 0Q1 2 0 11Q-2 2 -8 0Q-2 -1 0 -11Z',c,s,col),a,r/11);
    }
    function brooch(x,y,size,c=iris) {
      group(x,y,()=>{
        dot(0,0,10,gold(),2);
        dot(0,0,6.7,glow(1,3,8,white,c,deep),1.7,brass);
        dot(-2.4,-2.8,2.35,white);
        e(6,-6,1.8,1.2,cream);
      },0,size/10);
    }
    function flower(x,y,r,c=cream) {
      group(x,y,()=>{
        for(let i=0;i<6;i++)group(0,0,()=>e(0,-6,3.7,5,c,1.4,brass),i*Math.PI/3);
        dot(0,0,4.3,gold(),1.3,brass);
      },-.2,r/11);
    }
    const blush=chef?'#ab493b':'#e3695a';
    const skin=(x=0,y=0,r=60)=>glow(x,y,r,...(chef?['#ffce88','#eb9459','#b35440']:
      keeper?['#ffdfb6','#f9bd88','#c5695f']:['#fffae3','#ffe3be','#f69c85']));
    // 顔。上瞼のカーブ、瞳の幅、視線と眉を変える。
    function eye(side) {
      const blink=(now*1.13)%(3.25+phase%1.7);
      const shut=blink<.14&&blink>.015;
      const close=happy||shut||(keeper&&!shock&&!sad&&!angry);
      const height=(teacher?.82:chef?.71:lev?.92:1)*(shock?1.14:sad?.93:angry?.85:1);
      const gaze=side*(lev?-1.2:mina?-1.35:finn?1.55:0);
      group(23.8,1,()=>{
        if(close) {
          const lid=happy||keeper?'M-12 3 Q0 -12 14 2 L18 -1':'M-12 2 Q0 10 14 1 L17 0';
          line(lid,ink,lady?4.4:3.9);
          if(lady&&!keeper)line('M11 0Q14 1 16 -4',ink,2.3);
        } else {
          const contour=angry?'M-13 -3Q-3 -12 14 -14C16 6 8 15 -3 13Q-13 13 -13 -3Z':
            sad?'M-13 -9Q-4 -20 13 -5C15 2 9 14 -2 14Q-14 14 -13 -9Z':
            teacher?'M-15 -1C-9 -13 -1 -14 15 -10C16 5 9 14 -3 13Q-12 13 -15 -1Z':
            'M-14 -1C-11 -19 14 -20 15 -3C16 7 9 14 -2 14Q-14 14 -14 -1Z';
          p(contour,v(-12,4,'#c79196',white,white));
          ctx.save();ctx.clip(path(contour));
          group(gaze,-.4,()=>{
            const size=shock?.77:1;
            group(0,0,()=>{
              e(0,-.4,10.8,14.5,v(-13,13,deep,iris,gleam),2.1,deep);
              e(0,-3,6.75,11.3,deep);
              p('M-11 -9Q-1 -21 12 -10L11 -2Q2 -6 -11 -2Z','#271631aa');
              p('M-9 5Q0 15 9 5C6 14 -6 15 -9 5',gleam);
              dot(-side*4,-6,4.1,white);
              dot(side*4,0,1.9,white);
              star(side*3,9,3.2,white);
              dot(-side*4.4,8.4,1.05,cream);
            },0,size);
          });
          ctx.restore();
          const upper=angry?'M-13 -4Q-3 -12 15 -14L18 -16':sad?'M-12 -8Q-5 -21 13 -5L17 -7':
            teacher?'M-14 -1C-9 -14 3 -14 14 -10L19 -13':'M-13 -3C-8 -18 11 -18 15 -5L18 -7';
          line(upper,ink,lady?4.2:3.65);
          if(lady) p(angry?'M9 -11Q15 -13 21 -19L18 -10L22 -12Q18 -8 13 -7Z':
            'M7 -11Q16 -8 21 -16Q20 -8 16 -6L21 -8Q19 -3 14 -2Z',ink);
          line('M7 12L11 9 M-5 13L-1 14',root,1.8);
          if(sad) e(9,11.6,5,2.55,'#ccf6ff',1,'#6191cd');
        }
      },0,chef?.78:1,height);
      const brow=angry||cast?'M9 -14Q22 -21 36 -22':
          sad?'M11 -24Q25 -16 35 -18':shock?'M10 -25Q22 -34 34 -25':
          finn?'M10 -18Q24 -24 34 -20':'M11 -20Q22 -27 34 -21';
      line(brow,chef?root:lev?'#6b6581':root,chef?6:finn?3.25:2.55);
    }
    function mouth() {
      group(0,chef?30:25,()=>{
        if(shock) {
          e(0,0,5.5,7.8,'#752945',1.9,ink);
          e(0,3.4,3.8,2.9,'#ff996c');
        } else if(sad)line('M-6 3Q0 -2 6 2','#733843',2.65);
        else if(angry) {
          p('M-10 2Q-7 -6 9 0L8 4H-9Z',white,2,'#7b3446');
          line('M3 1V3M-4 0V3','#d09a94',1.1);
        } else if(happy||cast||(mina&&!sad)||girl) {
          p('M-11 -3Q0 0 11 -4C8 12 -7 12 -11 -3Z','#8c2842',2.1,'#642139');
          p('M-6 4Q-3 -1 6 3Q3 10 -6 4Z','#ff9481');
          p('M-9 -2Q0 0 9 -3L6 0Q1 2 -7 0Z',white);
        } else if(lev)line('M-5 1Q0 4 6 0','#823f4a',2.6);
        else line('M-9 0Q0 6 10 -2','#823448',2.6);
      },0,teacher?.85:1);
    }
    function glasses() {
      group(0,keeper?6:3,()=>{
        pair(()=>{
          line('M43 -6L56 -12',brass,3);
          dot(24,0,20.5,v(-20,17,'#8ae3ff33','#fff9e300','#d6f7ff55'),3.1,ink);
          line('M7 11Q21 30 40 12M9 -14Q19 -23 31 -19',stitch,1.75);
          p('M32 -15Q36 -14 39 -10L28 1L22 1Z M40 -7L41 -4L34 4L32 3Z','#ffffff56');
        });
        line('M-4 -1Q0 -5 4 -1',ink,2.2);
      },0,keeper?.93:1,keeper?.84:1);
    }
    function face() {
      pair(()=>{
        e(51,7,10,12,skin(48,4,14),2.7,ink,.3);
        line('M51 10Q54 -1 57 5','#ac4b51',2);
        if(teacher||mina)group(55,16,()=>{
          dot(0,0,3,stitch,1,ink);
          line('M0 2L0 6',brass,1.8);
          star(0,9,6,teacher?'#ffb2de':cream,2.5);
        },.14*breeze);
      });
      const chin=chef?'M-56 -18C-60 23 -49 51 0 51C50 49 61 32 55 -18Q49 -63 0 -62Q-53 -63 -56 -18Z':
        'M-53 -20C-54 16 -48 28 -28 38Q-8 47 0 47Q12 47 32 36Q54 25 52 -19Q48 -61 0 -62Q-51 -62 -53 -20Z';
      p(chin,skin(-7,9,63),3);
      ctx.save();ctx.clip(path(chin));
      p('M-52 29Q-62 -4 -49 -53L18 -70L59 -47L55 21Q42 7 37 -17L26 -8Q26 -18 20 -27Q11 -12 -10 -6L-6 -15Q-13 -9 -25 -8L-28 -16Q-40 -10 -52 29Z','#c646593c');
      pair(()=>{
        e(34,16,16,8,glow(34,16,17,'#ff684c70','#ff695100'));
        line('M29 15L27 18M34 15L32 18M39 15L37 18',blush,1.4);
        e(24,16.7,1.85,1.25,white);
        if(mina||finn) {dot(18,14,.92,'#bc5c42');dot(14,16,1.15,'#bc5c42');dot(10,14,.82,'#bc5c42');}
        if(woman)line('M36 10L40 9M37 8L41 7','#ae5855',1.25);
      });
      ctx.restore();
      pair(eye);
      line('M-1 13L1 14','#d67860',1.8);
      if(lev||keeper)glasses();
      mouth();
      if(chef){
        group(0,happy||shock?-4:0,()=>pair(()=>{
          p('M0 14C14 3 28 24 41 13C36 28 27 32 17 30L21 34Q0 35 -3 21Z',v(11,32,mane,dusk),2.4);
          line('M8 19Q22 27 33 22','#cb7752',1.6);
        }));
        e(0,12,11,7,'#de7356',1.8,'#9b413e');e(-4,9,3.4,1.8,'#ffc294');
      }
      if(teacher)dot(-32,20,1.7,root);
    }
    // 頭の後ろの輪郭と、頬の前にかかる髪を分ける。
    function backHair() {
      if(teacher){
        e(12,-67,35,32,h(-13,47,mane,dusk,root),3);
        p('M-14 -66Q-1 -96 17 -96Q-7 -86 -14 -66 M1 -55Q12 -88 36 -87Q19 -83 1 -55',shine);
        pair(()=>{
          p('M31 -18C77 -4 48 44 77 55Q72 58 67 57Q79 78 65 95Q68 85 62 83C69 129 38 141 21 119Q41 116 44 101Q14 100 10 65Z',
            v(-24,127,mane,dusk,root,mane),3);
          p('M50 4Q43 31 56 57Q70 84 50 101Q59 79 46 64Q29 42 50 4Z',mane+'66');
          line('M56 22Q52 43 65 65Q72 85 56 98M52 81Q61 111 39 117',shine,1.8);
          line('M46 30Q39 39 45 63M56 59Q65 76 55 87','#9275ba',2.5);
        });
      }
      if(girl)pair(()=>{
        group(47,-30,()=>{
          p('M0 -13Q42 -12 35 28Q28 54 43 54Q33 66 19 57L23 63C-8 59 -6 17 0 -13Z',
            v(-14,59,shine,mane,dusk,mane),3);
          line('M15 -1Q29 3 24 22T33 53',shine,2.8);
        },.075*breeze);
      });
      p(finn?'M-45 -35Q-75 -24 -64 3L-73 14Q-66 15 -60 13Q-61 29 -43 37L-47 28Q-37 47 -13 44L30 42L44 32L42 42Q60 33 64 15L62 5L72 8Q60 -7 65 -21Q55 -76 13 -73Q-36 -86 -45 -35Z':
        'M-60 9Q-68 -67 2 -73C78 -80 70 18 53 23Q58 21 61 20Q53 36 39 36L42 41Q22 47 3 43Q-44 46 -56 28L-51 29Q-60 22 -60 9Z',
        v(-62,43,mane,dusk,root),3);
      if(mina) {
        e(-49,18,15,19,dusk,2.2,root);
        e(50,18,15,19,dusk,2.2,root);
      }
    }
    function foreHair() {
      const hair=glow(-22,-60,89,shine,mane,dusk);
      const edge=lev?'#464261':root;
      if(finn){
        // 軽く跳ねたつむじとくせ毛。
        p('M-57 -42C-66 -49 -65 -58 -62 -61Q-60 -53 -43 -58Q-34 -74 -6 -74Q-14 -89 -36 -86Q-8 -102 5 -81Q6 -100 29 -99Q12 -93 15 -77Q40 -80 52 -59L47 -72Q65 -62 63 -38L74 -47Q77 -27 62 -18L72 -12Q52 -5 51 20Q42 12 40 -5L36 0Q38 -14 26 -29Q28 -17 15 -10Q20 -26 9 -34Q4 -13 -14 -6L-9 -18Q-21 -9 -38 -9Q-26 -16 -25 -25Q-42 -18 -40 11L-47 3L-47 19Q-62 8 -58 -10Q-68 -11 -73 -19Q-61 -18 -60 -26L-77 -32Q-66 -32 -57 -42Z',hair,3.2,edge);
        p('M-58 -28Q-42 -32 -41 -49Q-50 -36 -57 -39L-63 -34L-50 -36Z M-49 -13Q-51 -22 -37 -33Q-42 -19 -49 -13Z M-25 -30Q-2 -40 0 -55Q6 -35 -12 -21L-9 -31L-25 -16Z M14 -59Q21 -41 32 -40Q29 -57 14 -59Z M43 -49Q53 -19 68 -15L57 -14L49 -3Q45 -24 37 -32L47 -28Z',dusk+'a8');
        p('M-56 -48Q-37 -65 -17 -62Q-22 -60 -29 -53L-24 -53L-37 -48L-34 -54L-48 -47L-46 -51Z M-10 -60L0 -64L-2 -60L-13 -55Z M17 -69Q41 -69 47 -50Q35 -60 28 -58L30 -61Z','#ffd18b9c');
        line('M-40 -43Q-33 -50 -29 -49M-18 -56L-13 -58M15 -69L19 -68M-32 -87Q-15 -92 -5 -85','#ffe8a9',2.1);
        line('M-56 -17L-59 -25M-32 -34Q-21 -35 -15 -47M42 -25Q30 -40 39 -46M7 -64Q-14 -67 -15 -74',dusk,1.65);
        line('M17 -72Q31 -73 41 -65M-36 -58Q-42 -55 -45 -54','#ffcb7d',1.65);
        line('M48 -37L53 -27L61 -22M-62 -28L-54 -32','#b36b4d',2);
      } else if(mina) {
        p('M-64 -14Q-69 -69 -7 -72Q60 -81 65 -29Q68 -14 60 1Q60 -6 56 -6Q49 7 52 25Q36 12 41 -10Q46 -26 33 -28Q37 -18 34 -17Q25 -17 16 -31Q14 -18 -9 -11Q-3 -19 -3 -26Q-18 -11 -39 -10Q-33 -13 -32 -24Q-45 -17 -43 5Q-41 17 -52 26Q-49 10 -58 0L-61 4Z',hair,3,edge);
        p('M-45 -27Q-43 -41 -29 -48Q-33 -37 -45 -27M-22 -22Q-11 -33 -9 -54Q0 -34 -22 -22M6 -25Q10 -41 1 -50Q16 -43 6 -25M34 -35Q48 -31 48 -8Q57 -28 34 -35',dusk+'80');
        line('M-53 -23Q-54 -13 -49 -9M-42 -26L-39 -31M-23 -31L-19 -36M7 -36L10 -39M28 -39L35 -38M51 -21L52 -14',shine,3);
        star(-49,-13,9,stitch,2.4,-.22);
        star(-55,-20,5,cream,1.6,-.19);
      } else if(lev) {
        p('M-59 -42L-69 -39Q-63 -56 -47 -59Q-34 -79 -9 -76Q6 -86 23 -81L13 -78Q41 -81 54 -58Q61 -58 69 -41L62 -43Q69 -34 61 -10L70 -13Q65 -3 55 -4L47 15Q40 0 41 -15L38 -12L32 -32Q22 -16 6 -12Q14 -21 12 -30Q4 -9 -14 -6Q-6 -16 -4 -26Q-22 -8 -43 -12Q-39 -17 -35 -22Q-43 -14 -45 -1Q-46 9 -54 15L-52 2Q-69 -5 -64 -30Q-65 -38 -59 -42Z',hair,3,edge);
        p('M-41 -47Q-59 -37 -59 -23L-52 -28Q-52 -16 -41 -13L-48 -16Q-37 -41 -20 -40L-38 -37Z M-26 -17Q-3 -36 -4 -63Q4 -32 -26 -17 M-3 -15Q15 -37 11 -53Q19 -32 -3 -15 M17 -24Q33 -47 28 -57Q39 -42 17 -24 M45 -54Q59 -37 53 -13L62 -16Q56 -6 50 4Q53 -12 45 -26L55 -25Z',dusk+'bc');
        p('M-48 -49L-37 -59L-37 -54L-19 -60L-27 -46L-27 -52L-37 -49L-35 -46Z M15 -71Q41 -63 42 -44L35 -48L35 -53L25 -58L26 -55Z M9 -63L18 -54L15 -50Z',white);
        line('M-57 -19Q-50 -45 -30 -46M-33 -58Q-14 -72 -4 -67M14 -70Q33 -57 24 -40M-15 -38Q-23 -28 -31 -25','#8894bb',1.5);
        group(-52,-23,()=>{line('M-4 3L5 -3M-3 8L7 1',brass,4);line('M-5 3L4 -3M-4 8L6 1',stitch,2);});
      } else if(teacher||keeper) {
        p('M-59 -11Q-67 -69 -6 -72Q56 -77 61 -27Q62 -11 51 4C41 -4 40 -20 26 -25Q13 -29 6 -45Q-5 -22 -32 -18L-22 -26C-36 -23 -49 -8 -49 5Z',hair,3,edge);
        line('M-53 -14Q-37 -33 -23 -36Q-3 -42 -1 -59M13 -52Q27 -46 32 -38Q41 -27 48 -27',shine,2.2);
        line('M-42 -13Q-41 -24 -26 -27Q-2 -33 6 -53M28 -45Q39 -33 47 -33',dusk,2);
        if(teacher) {
          p('M-50 -31C-61 -9 -45 2 -54 25Q-44 24 -41 11L-43 21Q-34 17 -42 -8Q-45 -21 -35 -31',hair,2,edge);
          line('M-48 -21Q-50 -13 -46 -1',shine,2);
          group(11,-64,()=>{
            p('M-33 0L-41 -22L-17 -10L-9 -30L6 -11L29 -23L22 1Q-4 -6 -33 0Z',gold(),2.5);
            star(-9,-16,10,'#c85485',1.8);
            star(-29,-10,6,cream);star(16,-10,6,cream);
          },.15);
          group(49,-32,()=>{
            p('M0 0Q-17 -39 5 -52Q1 -35 12 -23L9 -23Q16 -11 0 0Z',v(-53,0,'#fff6ce','#5ad3ca','#366395'),2.3);
            line('M2 -34L7 -32M1 -39Q-2 -19 2 -7',cream,1.8);
            flower(1,-1,14,'#ff84aa');brooch(0,-1,6,'#6beedf');
          },.47);
        } else {
          p('M-61 7Q-87 -67 -15 -87Q47 -103 73 -50Q87 -28 60 4Q50 -45 13 -57Q-32 -63 -61 7Z',
            v(-88,1,'#a4daac','#379890','#185463'),3);
          p('M-50 -58Q-31 -67 -4 -68Q-20 -70 -36 -64 M25 -74Q42 -73 53 -53Q40 -64 25 -74Z','#166364');
          line('M-63 -7Q-23 -82 15 -64Q53 -50 65 -7',stitch,3);
          line('M45 -62Q61 -52 66 -35M-27 -77Q-6 -85 18 -82','#eafbaf',1.8);
          flower(-42,-50,14,'#ffc669');flower(-54,-40,9,'#fffac0');
          star(14,-76,7);star(-5,-76,4);star(29,-74,4);
        }
      } else if(girl) {
        p('M-58 12Q-69 -10 -61 -44Q-51 -71 -12 -77Q55 -83 61 -35L58 13L41 -2L35 -23Q21 -12 9 -11L11 -26Q0 -15 -27 -13L-23 -23L-42 -15Q-47 -2 -58 12Z',hair,3,edge);
        p('M-49 -23Q-43 -48 -25 -57Q-38 -44 -49 -23M-11 -21Q2 -36 2 -58Q6 -32 -11 -21M22 -23Q35 -29 32 -47Q41 -26 22 -23Z','#e8802f99');
        line('M-39 -39L-33 -46M-23 -39L-18 -46M1 -43L4 -49M19 -42L23 -45',shine,4.6);
        pair(()=>{
          p('M55 -33Q40 -55 54 -69Q74 -58 64 -37Q74 -44 86 -38Q85 -18 58 -26Z','#358988',2.7);
          flower(56,-32,12);
        });
      } else {
        p('M-55 3Q-66 -15 -61 -38L-39 -47Q-20 -70 8 -55L58 -42L55 2L43 -9L39 -35L12 -36Q-3 -20 -15 -24L-9 -34Q-45 -34 -49 -5Z',hair,3,edge);
        p('M-52 -38Q-54 -50 -64 -55C-81 -74 -59 -99 -34 -90C-24 -114 14 -105 21 -91C52 -106 81 -79 61 -57Q55 -49 54 -38Z',
          v(-105,-34,white,'#fff3da','#cda99c'),3);
        p('M-56 -51Q6 -64 56 -52L54 -37Q0 -46 -54 -35Z',white,2.8);
        p('M-64 -75C-50 -64 -37 -81 -33 -67L-26 -56L-53 -52Z M-1 -84Q-1 -72 -12 -60H8Q-2 -75 -1 -84 M54 -87Q50 -62 39 -55L56 -52Z','#d7b19f75');
        line('M-35 -84Q-37 -69 -25 -59M25 -86Q31 -80 23 -58M7 -53Q28 -49 42 -50','#d3ad9b',2.1);
        star(30,-46,7,stitch,2);
      }
    }
    function witchHat(){
      group(0,-40,()=>{
        p('M-71 2C-39 -34 -18 -106 27 -58Q40 -45 77 -51Q73 -27 36 -35Q62 -9 64 7Z',
          glow(-29,-32,75,'#585a94','#29355d','#211c3c'),3.3);
        line('M-36 -34Q-23 -62 2 -64Q17 -65 25 -58M52 -40Q59 -40 65 -44','#9082ac',2.7);
        p('M-41 -32L-19 -43Q-9 -42 6 -56Q6 -40 -24 -29L-35 -27Z M8 -38Q40 -40 44 -12Z','#211c3c');
        p('M-54 -21Q3 -31 55 -13L62 0Q0 -14 -63 -6Z',
          h(-51,63,'#ffce5d','#ff7140','#b83245','#6c253a'),2.4);
        line('M-45 -19Q4 -24 47 -14',stitch,1.9);
        star(-9,-45,10,stitch,2.3,.13);
        star(-19,-36,4);star(11,-52,3);
        // 帽子の裏地。向かって右の飾りは吊り下げる。
        p('M-100 13Q-61 -14 -6 -9Q75 -6 105 24Q109 41 63 39L61 29Q72 -12 -60 7L-64 23Q-103 28 -100 13Z',
          v(-7,40,'#657395','#323356','#191a3a'),3);
        p('M-96 15Q0 -12 103 29Q99 43 63 37L61 28Q54 10 -12 7Q-54 4 -66 23Q-98 25 -96 15Z','#872c44',1.9);
        line('M-98 14Q0 -15 104 28',stitch,3.4);
        line('M-80 5Q-54 -8 -18 -6','#819ab3',2.2);
        star(-63,2,6);star(-75,5,3);star(64,12,4);
        group(76,-49,()=>{
          line('M0 0L4 27',ink,3.2);line('M0 0L4 27',stitch,1.6);
          star(4,30,9,stitch,2.8);
          dot(4,18,3.1,'#ff7041',1.5);
        },.2*breeze-.1);
        group(48,-8,()=>{
          p('M0 0Q14 -38 36 -34Q30 -19 23 -17L30 -17Q16 -3 0 0Z',
            v(-34,0,'#fff7bf','#28d7be','#19617e'),2.8);
          line('M2 -3L26 -26M14 -14L16 -21M20 -20L23 -20',cream,1.75);
          p('M-10 -2L-28 -13L-26 4L-8 6L-22 23L3 12L22 22L13 4L26 -6Q16 -13 -10 -2Z',
            h(-23,26,'#f46233','#ab213d','#fd833c'),2.4);
          star(2,2,14,stitch,1.9);brooch(2,2,8,'#51ead6');
        });
      },-.13);
    }
    function braids(){
      pair(side=>group(49,24,()=>{
        for(let i=0;i<4;i++){
          group(i%2?3:1,12*i,()=>{
            p('M-1 12C-12 10 -15 0 -9 -7Q-6 -11 1 -8Q14 -9 10 2Q11 9 -1 12Z',
              h(-11,11,shine,mane,dusk),2.35,root);
            line('M-9 -5Q1 0 3 8M1 4L9 -4',dusk,2);
            line('M-5 1L-3 4',shine,2.7);
          },.15*(i%2?1:-1),1-.07*i);
        }
        p('M0 43Q20 47 14 60Q10 67 14 73Q5 75 0 67L2 71Q-8 64 0 43Z',
          v(43,75,dusk,mane,shine),2.4,root);
        p('M1 45Q-19 37 -11 55L1 51Q17 57 17 42Q8 37 1 45Z','#1a807f',2.2);
        star(2,48,7,stitch,2.7);
      },-.15+side*.06*breeze));
    }
    // 袖、靴、旅装の小物。
    const cloak=()=>v(-155,-26,...(finn?['#6fe5c8','#0e918d','#146478','#202949']:
      mina?['#53649c','#29426c','#28254d','#402040']:lev?['#5b7eb0','#2a4275','#1d3357','#221c39']:
      teacher?['#ba88dc','#7754b3','#563881','#261d4c']:keeper?['#92ce98','#3a9279','#246372','#2a3053']:
      ['#fff4ae','#ffb640','#da5745','#af2c41']));
    function boots(){
      pair(()=>{
        p('M3 -90L31 -89L27 -36L21 -27L9 -29L10 -40L5 -47Z',
          lady? '#372242':v(-75,-30,'#27213e','#465377','#232441'),2.6);
        line('M28 -55L24 -48L24 -37M7 -48L18 -41','#776589',1.7);
        p('M8 -42L29 -44L30 -26Q31 -16 38 -14Q48 -10 44 -3Q30 0 23 -2L9 -1L6 -9L10 -19Z',
          leather(),2.9);
        p('M8 -9Q20 -6 44 -10L45 -3Q34 1 22 -2L9 -1Z','#412333',2.3);
        line('M12 -6Q23 -4 37 -6','#a3614a',1.65);
        p('M10 -20L22 -22Q27 -17 36 -18Q34 -12 17 -12Q14 -12 10 -20Z','#db743a77');
        p('M6 -44Q20 -42 32 -48L30 -35L9 -31Z','#b85a30',2.15);
        line('M8 -43Q19 -41 31 -46M10 -21L29 -27',stitch,1.9);
        dot(24,-26,3,stitch,1.5,brass);
        e(34,-13,4.7,1.8,'#fcb361');
        dot(27,-14,1.3,'#fff1b1');
      });
    }
    function backCape(){
      const coat=teacher?'M-30 -157Q-43 -99 -75 -16Q-45 -4 1 -6Q50 -1 74 -13Q57 -69 31 -156Z':
        'M-29 -154C-61 -137 -42 -82 -79 -47Q-65 -36 -49 -42L-56 -36Q-30 -27 0 -37Q39 -26 68 -43Q44 -55 47 -107Q49 -154 29 -154Z';
      p(coat,cloak(),3);
      if(!teacher) {
        p('M-63 -45Q-37 -63 -32 -118L32 -118Q26 -60 58 -44Q27 -29 0 -37Q-27 -29 -63 -45Z',
          v(-82,-32,'#15182f',finn?'#24516b':'#48325d'),1.8);
        line('M-74 -48Q-63 -42 -50 -45M-47 -37Q-24 -32 -7 -39M33 -38L61 -44',stitch,2.25);
        star(-60,-57,6);star(-53,-64,3);
      }
    }
    function belt(){
      p('M-31 -101Q-4 -93 30 -100L33 -87Q-1 -82 -32 -89Z',h(-30,30,'#864138','#b46332','#6e3030'),2);
      line('M-29 -98L-13 -95M11 -95L30 -98',stitch,1.4);
      p('M-8 -97H9L10 -84H-9Z',gold(),1.5);
      line('M-4 -94H6L5 -88H-5Z','#7d302a',2);
      line('M3 -91H10','#ac5c2e',2);
    }
    function satchel(){
      group(-33,-81,()=>{
        p('M-14 11L-16 -10Q0 -17 15 -11L17 9Q10 17 -9 16Z',
          v(-14,16,'#e99140','#a64d2f','#782c35'),2.5);
        p('M-17 -11Q-8 -15 14 -13L15 -4Q-2 8 -17 -2Z','#c86736',1.9);
        line('M-13 -3Q-2 4 12 -5','#ffd177',1.7);
        brooch(-1,0,4.8);
        line('M-13 6L-12 10L-7 12','#dc9753',1.4);
      },.21+sway*.03);
    }
    function uniform(){
      if(mina){
        p('M-25 -98L27 -98L47 -59Q43 -56 39 -56L42 -50Q-4 -40 -44 -50L-45 -57Z',
          linen(),2.4);
        p('M-26 -98H27Q30 -78 48 -59Q37 -52 22 -56Q10 -47 0 -53Q-10 -50 -23 -54Q-32 -52 -48 -59Z',cloak(),2.6);
        line('M-42 -60L-30 -57L-18 -77M-19 -58L-8 -56L-4 -69M6 -56L18 -58L13 -77M36 -59L41 -61',stitch,1.9);
      } else {
        p('M-32 -104L31 -104L38 -67L9 -55L0 -66L-10 -58L-39 -67Z',cloak(),2.6);
        line('M-34 -70L-12 -62L-2 -71L10 -59L32 -69',stitch,2.2);
        line('M0 -90L-2 -71',ink,2.4);
      }
      p('M-35 -145L-19 -163L20 -162L37 -140L29 -116L32 -95L0 -89L-32 -94L-28 -113Z',
        mina?linen():cloak(),2.8);
      p('M-24 -153L20 -156L10 -108L1 -99L-12 -106Z',linen(),2);
      p('M-7 -149L8 -149L4 -139L8 -114L2 -106L-6 -116L-3 -138Z',
        lev?'#5dbaca':'#d7433e',1.9);
      pair(()=>{
        p('M18 -155L32 -144L24 -136L28 -129L10 -102L8 -114Z',cloak(),1.85);
        line('M29 -144L20 -136L25 -128L11 -109',stitch,1.7);
        dot(19,-113,2.55,stitch,1,brass);
      });
      if(!lev){
        p('M30 -151L35 -144L-28 -86L-37 -91Z','#9a4a2f',2.3);
        line('M25 -143L-28 -94','#ffc66e',1.4);
      }
      belt();
    }
    function dress(){
      p('M-36 -146Q-32 -113 -34 -97L-65 -22Q-55 -15 -43 -18L-35 -16Q-2 -11 35 -16L44 -19Q56 -14 65 -22L34 -98L36 -147L17 -167L-18 -165Z',
        cloak(),3);
      pair(()=>{
        p('M13 -87Q21 -45 37 -18L46 -20L26 -80Z','#2f154541');
        line('M0 -19Q29 -17 60 -24M22 -25L12 -61',stitch,1.9);
        star(41,-33,5);star(51,-30,3);star(37,-44,2.5);
      });
      p('M-24 -152Q1 -124 23 -152L14 -117L1 -104L-15 -119Z',
        linen(),2.3);
      if(teacher) {
        p('M-28 -107Q-16 -93 0 -92Q15 -93 28 -107L33 -92L0 -72L-34 -92Z',h(-33,33,'#db616e','#962f57','#57194a'),2.5);
        line('M-31 -94L0 -76L32 -95M-25 -102L0 -89L24 -101',stitch,2);
        brooch(0,-86,11,'#88f5ea');
        line('M0 -77V-55',stitch,2.2);star(0,-52,10,stitch,2);
        pair(()=>{
          p('M14 -152L32 -180L36 -130L12 -114Z',v(-173,-112,'#ca97db','#5b328e'),2.4);
          line('M23 -134L30 -153M22 -81L40 -63L55 -67',stitch,1.7);
          star(38,-63,6,cream,2);
          line('M15 -96Q23 -76 15 -65M3 -41L9 -33L5 -27','#da9bdf',1.4);
          star(14,-67,4.5);
        });
      } else {
        p('M-28 -143L-16 -147L-9 -125H9L16 -147L28 -143L21 -99L43 -37Q0 -17 -43 -37L-21 -99Z',
          v(-139,-24,'#fff6cd','#f8e2ba','#d8b5ac'),2.4);
        pair(()=>p('M14 -87L20 -44L30 -40Q20 -56 14 -87M9 -87L7 -40L3 -38Z','#ae696944'));
        line('M-38 -41Q-1 -21 38 -41',girl?'#e77545':'#419088',3);
        p('M-33 -100H33V-90H-33Z',girl?'#348582':'#a04930',2.2);
        flower(0,-103,13);
        if(girl){
          flower(0,-58,11,'#ff9860');
          flower(-18,-50,7,'#ffba48');flower(18,-50,7,'#ffba48');
        } else {
          line('M-21 -77L15 -54M-18 -66L3 -78',brass,4.4);
          dot(-21,-77,6,stitch,1.6);dot(3,-78,4,stitch,1.6);
          p('M-19 -74H19Q16 -44 0 -44Q-14 -44 -19 -74Z','#e5c4a0',1.9);
          line('M-16 -68H16M-13 -61H13','#fff2cb',2.2);
          line('M-6 -65L9 -51M-6 -51L9 -65M-8 -58H10M1 -67V-49','#5e867d',1.7);
          dot(1,-58,7,null,1.65,'#5e867d');
        }
      }
    }
    function cook(){
      p('M-47 -145L-25 -161L30 -162L49 -142Q78 -59 54 -45Q-7 -30 -57 -45Q-73 -66 -47 -145Z',
        h(-64,63,'#ae87a0','#fff6dd','#fffced','#d8b2a2'),3);
      line('M-59 -89Q8 -77 59 -89','#984043',9);
      line('M-53 -51Q0 -44 53 -51','#d89163',2);
      p('M-7 -62Q-18 -77 -2 -83L17 -83Q34 -82 12 -61Z','#ff913c',1.9);
      p('M2 -82Q-12 -98 7 -90Q7 -102 15 -93Q27 -95 20 -88Q37 -88 18 -81Z','#80c266',1.8);
      p('M-25 -71L27 -71Q26 -51 3 -51Q-18 -54 -25 -71Z',v(-71,-51,white,'#ebccba'),1.8);
      line('M-18 -67H23M-8 -60L16 -60','#d7845c',1.8);
      pair(()=>{
        dot(17,-118,3.8,ink);dot(17,-102,3.8,ink);
        dot(16,-119,1.5,stitch);dot(16,-103,1.5,stitch);
      });
    }
    function wand(){
      group(1,0,()=>{
        p('M-4 -71H4L3 68L0 75L-4 67Z',h(-4,4,'#723333','#ffbd55','#97482b'),2.3);
        p('M-5 -28H5V23H-5Z','#693441',1.8);
        line('M-5 -27H5M-4 -20L5 -24M-4 15L4 11M-5 20H5M-4 24H4',stitch,2);
        star(0,71,8,stitch,2);
        group(0,-77,()=>{
          p('M-11 2L-7 14L-4 19L1 24L8 14L10 3Z',gold(),2.4);
          p('M-2 -22C-34 -18 -27 15 -3 17Q17 18 22 -4Q4 12 -7 1Q-16 -12 -2 -22Z',gold(),2.6);
          line('M-17 -11Q-25 7 -5 12',white,2.4);
          if(cast)dot(4,-8,39,glow(4,-8,39,'#fffdec','#fff5818f','#fffaa800'));
          star(6,-9,15,cast?white:'#7ffad8',2.1,now*.47,cast?'#fffaa1':ink);
          star(6,-9,7,white);
          brooch(0,13,7,'#28afae');
          if(cast){star(-24,-8,6);star(16,-25,5);star(26,2,9);}
        });
      },cast?.29:.12+.026*sway);
    }
    function hand(){
      p('M-10 -5Q-13 5 -7 10Q-6 13 -1 11Q4 13 7 9Q13 7 11 2Q13 -3 8 -5Q6 -11 0 -9L-6 -8Z',
        skin(3,0,14),2.15);
      line('M8 0L5 1M7 6L4 6','#c97564',1.5);
      p('M-8 -3Q-6 -11 2 -10Q8 -8 3 -4L-2 -1',skin(0,-8,10),1.75);
    }
    function book(){
      group(-4,-106,()=>{
        p('M-34 -25L-26 -31L33 -33L35 24L27 28L-34 29Z','#893c35',2.8);
        p('M-32 -24L-25 -29H32L26 -24Z',cream,1.2);
        p('M-34 -25H29V29H-34Z',h(-34,29,'#804137','#ac5139','#682636'),2.2);
        line('M-22 -25V28M-18 -20H24V23H-18Z M-32 -18H-24M-32 20H-24',stitch,1.75);
        dot(3,1,12,null,1.5,stitch);
        star(3,1,17,stitch,1.8);
        brooch(3,1,6,'#53cce5');
        if(cast){
          dot(3,1,35,glow(3,1,35,'#ffffff','#77effeb3','#4592ff00'));
          dot(3,1,18,null,1.8,'#bffffa');
          group(3,1,()=>pair(()=>{star(17,0,8,white);star(0,17,5,white);}),t*1.8);
        }
        p('M-12 29V42L-7 37L-4 41V29Z','#29bbb0',1.8);
      },-.21+.02*sway);
    }
    function arms(){
      pair(side=>{
        const right=side===1, props=finn&&right||chef&&right;
        const up=cast&&right||shock||(happy&&mina);
        group(chef?45:31,-136,()=>{
          const sleeve=v(-8,61,...(finn?['#185768','#349e94','#214063']:mina||lev?['#252143','#3f5380','#29244b']:
            teacher?['#482b66','#a15bad','#31204c']:girl?['#ffa044','#f45435','#b12135']:['#38655d','#59a589','#284664']));
          const cloth=chef||mina?v(-7,50,'#ceb1a3','#fff9d6','#ebc7a2'):sleeve;
          p('M-7 -5Q11 -12 16 9L28 39L31 56L5 60Q1 53 4 41L-6 15Z',cloth,2.7);
          if(woman||girl) {
            p('M-9 6Q-10 -9 6 -8Q21 -7 23 15L2 24Q-8 21 -9 6Z',sleeve,2.4);
            line('M-1 20L20 12M5 16L2 5M15 12L12 4',stitch,1.45);
          }
          p('M4 41L27 36L30 53L6 59Z',chef?'#fbddb5':sleeve,2.25);
          line('M6 44L25 40M8 54L27 50',chef?'#d98148':stitch,2);
          star(17,47,5,cream,2);
          line('M6 37L12 32M8 36L21 33',chef?'#cdaa96':'#3020386e',1.7);
          if(!lev&&!props)group(19,62,()=>{
            hand();
            if(cast&&right) {
              dot(13,0,29,glow(13,0,29,white,mina?'#ffac4696':'#faaaff94','#ff7c5100'));
              star(12,1,14,white,0,t*1.25);
              star(15,-12,5);star(0,19,7);
            }
          },.16*side);
        },lev?.11:props?-.17:cast&&right?-1.28+.08*sway:up?-.86+.13*excitement:mina?.1+.03*breeze:teacher?-.16+.055*sway:.02*breeze);
      });
      if(lev) {
        book();
        pair(()=>{
          p('M46 -99Q63 -98 60 -79C57 -69 40 -71 28 -83L19 -91L31 -110Z',cloak(),2.65);
          line('M30 -85L41 -103M34 -81L46 -99',stitch,1.95);
          group(23,-102,hand,1.18);
        });
      }
      if(finn||chef){
        group(chef?72:59,-86,()=>{
          if(finn)wand();
          else{
            p('M-5 -70H4L3 31Q1 39 -4 32Z','#924532',2.45);
            e(0,-68,16,23,h(-15,16,'#febc6e','#b05e2e'),2.7);
            e(1,-67,10,15,'#a55130',1.8,'#823730');
          }
          hand();
        },0);
      }
    }
    function muffler(){
      if(finn)group(-28,-139,()=>{
        p('M0 -14C-23 -18 -37 7 -69 -1L-59 13L-71 25C-41 30 -33 11 -7 8Z',
          v(-11,25,'#ffce51','#ff5b30','#a12042'),2.9);
        line('M-59 5L-51 14L-58 22M-54 4L-46 14L-51 20',stitch,2);
        star(-34,8,5,cream);
      },.10*breeze);
    }
    function collar(){
      if(!chef){
        p('M-14 -176H14L15 -155L0 -139L-15 -156Z',v(-176,-141,'#a3534a','#e78b68','#ffeab7'),2.2);
      }
      if(girl||keeper){
        pair(()=>p('M0 -142Q17 -148 16 -160L35 -150Q29 -132 16 -129L2 -137Z',linen(),2.3));
        if(keeper){
          p('M-27 -155Q-1 -145 27 -155L19 -137L1 -122L-20 -137Z',
            v(-155,-123,'#df763c','#b13d39','#79324a'),2.25);
          line('M-20 -143L0 -127L19 -143',stitch,1.5);
          brooch(1,-140,7.3);
        }else{
          p('M-17 -145Q-13 -153 2 -144Q19 -152 17 -142Q17 -131 0 -139Q-18 -129 -17 -145Z','#499e86',1.9);
          flower(0,-141,7);
        }
      }
      if(finn||lev||mina){
        pair(()=>{
          p('M10 -131L20 -159Q49 -155 57 -119L63 -113L43 -112L45 -106Q18 -108 10 -131Z',
            cloak(),2.55);
          p('M17 -147L28 -155Q49 -145 53 -124Q43 -142 35 -142L44 -127L30 -138L35 -123L18 -128Z',finn?'#1b697580':'#21214772');
          line('M16 -129Q29 -117 39 -113L38 -118L56 -116',stitch,2.55);
          line('M40 -145Q49 -139 51 -130',finn?'#7ffad4':'#85a9d0',1.8);
          star(42,-126,6,cream,1.9);
          star(34,-124,3.6);star(40,-135,3);
        });
      }
      if(finn||chef){
        p('M-34 -149Q-25 -172 28 -164Q41 -164 37 -148Q8 -124 -34 -149Z','#bd3340',2.2);
        p('M-36 -156Q-16 -159 6 -151L36 -157Q45 -149 35 -140Q42 -133 28 -130Q18 -123 0 -125Q-18 -129 -32 -129Q-46 -134 -36 -141Q-44 -145 -36 -156Z',
          v(-159,-125,'#ffcb56','#ff652e','#c32c39','#891d3e'),3);
        p('M-35 -142Q-19 -131 17 -138Q-6 -132 11 -130Q-17 -135 -23 -132Z M-19 -152Q0 -140 26 -152Q11 -140 -19 -152Z','#8d194283');
        line('M-35 -143Q-22 -133 -4 -136M35 -140Q22 -129 8 -129','#a22b36',2.35);
        line('M-33 -150Q-20 -141 -10 -144M24 -143L29 -145',stitch,2);
        if(finn)brooch(-19,-135,10,'#4ae5d4');
      } else if(!keeper&&!girl) {
        p('M-29 -154L0 -148L27 -154L21 -134L0 -142L-22 -135Z',linen(),2.35);
        if(mina||teacher){
          p('M0 -140L-22 -128L-12 -125L-14 -116L0 -129L9 -118L12 -125L21 -122L10 -139L22 -136L23 -149L0 -145L-19 -150L-22 -134Z',
            v(-150,-115,'#ff975c','#df3053','#81183f'),2.15);
        }
        brooch(0,-141,10,mina?'#35e7c3':iris);
      }
    }
    const lean=(sad?-.08:happy?.08:shock?-.06:mina?-.035:lev?.032:0)+.021*breeze;
    const lift=(sad?5:shock?-4:0)-breath*1.4+excitement*2;
    const headY=(lev?-209:chef?-201:mina?-199:teacher?-208:girl?-202:-205);
    group(0,0,()=>{
      if(teacher||finn||mina||lev)group(0,0,backCape,breeze*.02);
      boots();
      muffler();
      if(woman||girl)dress();
      else if(chef)cook();
      else uniform();
      const head=(fn)=>group(0,headY,fn,lean,teacher?.94:girl?1.08:1);
      head(backHair);
      arms();
      if(finn||mina)satchel();
      collar();
      head(()=>{
        if(mina)braids();
        face();
        foreHair();
        if(mina)witchHat();
      });
    },0,1,1-lift/219);
    ctx.restore();
  };
})();
