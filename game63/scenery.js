// 真夜中の海・背景原画。舞台は 1200×600。時間帯を変えても樹木や石の位置は変えない。
(() => {
  'use strict';
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  let c,seed,dusk,night,lit,ink,gold,ivory;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const r=(a,b)=>a+random()*(b-a);
  const one=arr=>arr[Math.floor(random()*arr.length)];
  const palette=(a,b,d)=>night?d:dusk?b:a;
  const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  const stops=(g,colors)=>{colors.forEach((s,i)=>typeof s==='string'?g.addColorStop(i/(colors.length-1),s):g.addColorStop(s[0],s[1]));return g};
  const grad=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors);
  const vert=(a,b,...colors)=>grad(0,a,0,b,...colors);
  const horiz=(a,b,...colors)=>grad(a,0,b,0,...colors);
  const halo=(x,y,a,col,to=col.slice(0,7)+'00')=>{
    const g=stops(c.createRadialGradient(x,y,0,x,y,a),[col,to]);box(x-a,y-a,a*2,a*2,g)
  };
  function at(x,y,scale,fn,rotation=0,sy=scale) {
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,sy);fn();c.restore()
  }
  function rotate(n,fn) {each(n,i=>at(0,0,1,()=>fn(i),i*tau/n))}
  function mask(d,fn) {c.save();c.clip(new Path2D(d));fn();c.restore()}
  function layer(opacity,fn) {c.save();c.globalAlpha*=opacity;fn();c.restore()}
  function paint(path,f,s,w=1.5) {
    if(f){c.fillStyle=f;c.fill(path)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}
  }
  const path=(d,...args)=>paint(new Path2D(d),...args);
  function oval(x,y,a,b,f,s,w,tilt=0) {
    let p=new Path2D();p.ellipse(x,y,a,b,tilt,0,tau);paint(p,f,s,w)
  }
  const dot=(x,y,a,...args)=>oval(x,y,a,a,...args);
  function box(x,y,a,b,f,s,w=1) {
    if(f){c.fillStyle=f;c.fillRect(x,y,a,b)}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.strokeRect(x,y,a,b)}
  }
  function lines(arr,s,w=1,f) {
    let p=new Path2D();p.moveTo(arr[0],arr[1]);
    for(let i=2;i<arr.length;i+=2)p.lineTo(arr[i],arr[i+1]);
    if(f)p.closePath();paint(p,f,s,w)
  }
  const poly=(arr,f,s,w)=>lines(arr,s,w,f);
  const line=(x,y,a,b,s,w)=>lines([x,y,a,b],s,w);
  const star=(x,y,a,col='#fff7b9',scale=1)=>poly([x,y-a*1.35,x+a*.19*scale,y-a*.26,x+a*scale,y,x+a*.19*scale,y+a*.26,x,y+a*1.35,x-a*.19*scale,y+a*.26,x-a*scale,y,x-a*.19*scale,y-a*.26],col);
  const moon=(x,y,a,col)=>at(x,y,a/20,()=>path('M1 -20A20 20 0 1 0 18 9 A19 19 0 0 1 1 -20',col));
  function motes(y,b,n,color) {
    each(n,()=>{
      let x=r(0,1200),v=r(y,b),a=r(.5,2.1);
      if(random()<.1){halo(x,v,a*8,color+'55');star(x,v,a*2.4,color)}
      else dot(x,v,a,color+'b0')
    })
  }
  // 雲の底に別の色を置き、上に光を溜める。
  function cloud(x,y,s,deep=false) {
    at(x,y,s,()=>{
      const col=deep?palette('#c9e7fa','#e48699','#5a639d'):palette('#eafcff','#ffc6ad','#786ead');
      const rim=deep?palette('#edffff','#ffba9c','#726ba5'):palette('#fffde9','#fff1c1','#ad92ce');
      let d='M-236 8C-130 -4 -144 -26 -83 -26C-69 -55 -26 -74 8 -55C43 -147 139 -116 136 -69Q192 -87 200 -44C224 -42 230 -8 301 -6C173 37 35 7 -21 21Q-88 28 -236 8';
      path(d,vert(-98,19,rim,col,col+'36'));
      mask(d,()=>{
        each(16,i=>{let v=r(-100,60);oval(v,r(-39,5),r(15,65),r(10,27),col+'6b')});
        path('M-166 -14Q-130 -34 -103 -22Q-60 -67 -12 -38Q29 -73 64 -22Q91 -49 123 -23Q163 -46 209 0L305 24H-211Z',vert(-35,23,col+'00',deep?col+'84':palette('#a9d9fa92','#ef88989e','#424781aa')))
      });
      path('M-50 -2Q-103 20 -192 9M-162 -8Q-199 3 -254 0M-53 -42Q-110 -39 -115 -19',null,rim+'ba',2)
    })
  }
  function sky(sun=368,clouds=true) {
    box(0,0,1200,600,palette(vert(0,335,'#388adc','#72d8f8','#c6f2ee','#fff2bf'),vert(0,318,'#7767c1','#e68ab2','#ffb477','#fff3b8'),vert(0,360,'#141848','#313b84','#376db2','#72c5d6')));
    if(night) {
      const daytimeSeed=seed;
      motes(0,276,182,'#c1e4ff');
      for(let i=0;i<4;i++) {
        const x=r(0,1180),y=r(0,146);
        poly([x,y,x+125,y-36,x+3,y+1],'#d2ecff81');star(x,y,3)
      }
      seed=daytimeSeed
    }
    let h=dusk?180:105;
    halo(sun,h,night?126:360,palette('#fffece9a','#fffcb2e4','#bdfdffab'));
    if(night)moon(sun,h,43,'#fffbc8');
    else {dot(sun,h,dusk?41:30,'#fffed0');halo(sun,h,87,'#ffffffad')}
    if(clouds) {
      layer(.85,()=>{
        cloud(1080,105,.52,true);cloud(133,132,1.06,true);cloud(633,149,.56);
        cloud(32,199,1.22);cloud(930,192,.82,true);cloud(1155,201,1.5);
        cloud(480,214,.92,true);cloud(264,228,.62)
      });
      for(let i=0;i<18;i++){
        let x=r(-30,1120),y=r(15,200);
        poly([x,y,x+r(80,218),y-r(4,18),x+30,y+2],night?'#d7e5ff13':'#fffbe85a')
      }
    }
  }
  // 晴れた尾根。雪を頂く峰から手前に向けて彩度を上げる。
  function mountain(x,y,s) {
    at(x,y,s,()=>{
      let p='M-284 206L-135 108L-121 107L-68 51L-55 53L-22 7L-14 10L0 -9L30 25L39 23L79 72L90 74L132 123L148 120L236 206Z';
      path(p,palette(vert(-1,193,'#7aaadc','#9cd6ee','#97cbd7'),vert(-1,198,'#9781b2','#da9ca7','#f1b09f'),vert(-9,191,'#5776ae','#4065a3','#4277a5')));
      let light=palette('#ddf1ff','#ffd3ad','#81b5db');
      path('M-231 176L-135 108L-121 107L-68 51L-55 53L-22 7L-14 10L0 -9L-42 75L-40 59L-98 117L-93 97L-151 145L-130 124Z',light+'98');
      path('M-88 74L-68 51L-55 53L-22 7L-14 10L0 -9L30 25L39 23L79 72L51 49L43 52L28 30L29 44L9 31L8 45L-5 26L-20 44L-22 31L-52 77L-51 59Z',light);
      path('M0 -9L32 25L39 23L55 50L26 34L29 44L9 31L14 47Z',palette('#aaccea','#c79fb6','#6e90c5'));
      mask(p,()=>{
        each(20,()=>{let x=r(-160,160),y=r(46,124),u=x+r(10,48)*Math.sign(x);poly([x,y,u,y+47,x+4,y+17],light+'41')})
      })
    })
  }
  function fir(x,y,h,f,edge) {
    at(x,y,h/100,()=>{
      let a=r(-5,5);
      poly([a,-103,-14,-67,-8,-70,-22,-41,-12,-45,-26,-16,-18,-19,-30,0,29,0,16,-20,24,-17,11,-44,19,-42,6,-68,13,-66],f);
      if(edge)poly([a,-103,-14,-67,-8,-70,-22,-41,-11,-45,-25,-16,-5,-33,0,-76],edge)
    })
  }
  function range() {
    mountain(657,137,1.03);mountain(244,136,.96);mountain(381,196,.71);
    mountain(-23,87,1.23);mountain(1190,116,1.06);
    let mid=palette('#5598bd','#9d7499','#304c86');
    path('M-10 197Q77 192 172 273Q203 264 266 303Q314 276 349 283Q439 219 516 203Q537 218 577 248Q622 235 702 275Q1055 202 1222 181V378H-10Z',vert(210,340,mid,mid+'6e'));
    let f=palette('#297f92','#785883','#223b6e');
    for(let i=0;i<1200;i+=5){
      let t=292+sin(i*.009-1.3)*28+sin(i*.019)*8;
      fir(i,t+32,r(29,49),f)
    }
    path('M0 269Q83 269 143 303Q270 350 477 284T909 287L1200 284V365H0Z',vert(268,354,f,palette('#439492','#a05c7c','#286487')));
    box(0,305,1200,100,vert(305,358,'#fffeda00',night?'#baeefa34':'#fffeda61'))
  }
  function water(y,h,from,to,rim='#fff9dd') {
    box(0,y,1200,h,vert(y,y+h,from,to));line(0,y,1200,y,rim+'97',1.5);
    each(160,()=>{
      let x=r(-10,1190),v=r(y+2,y+h);
      oval(x,v,r(2,62),r(.42,1.7),one([rim+'50',rim+'9a',to+'a3']))
    })
  }
  function birds(x,y,s,color) {
    each(5,i=>at(x+i*27*s,y+r(-14,19)*s,r(.35,.92)*s,()=>{
      path('M-15 -8Q-4 -9 0 -1Q5 -9 19 -5Q7 -4 0 4Q-9 -7 -15 -8',color)
    },r(-.3,.3)))
  }
  // 葉の茂みと手前の花。
  const leaf=(x,y,s,rot,f,vein)=>at(x,y,s,()=>{
    path('M0 0Q-20 -14 1 -45Q16 -15 0 0',f);
    if(vein)path('M0 0Q-2 -16 1 -32',null,vein,1.2)
  },rot);
  function bloom(x,y,s,color) {
    at(x,y,s,()=>{
      rotate(5,()=>oval(0,-6,4.8,6,color));
      dot(0,0,4.2,'#ee963c');dot(-.7,-1,3,'#fff498')
    },r(0,3))
  }
  const greens=()=>palette(['#144d55','#22795f','#49a865','#98ce5e','#e4ed7a'],['#3a385e','#634561','#9e655c','#e99b55','#fff083'],['#12264c','#18456a','#216575','#2b9886','#82ddb2']);
  function bush(x,y,s,colors=greens(),flowers=false) {
    at(x,y,s,()=>{
      oval(0,-12,64,23,colors[0]);
      each(18,()=>{let v=r(-50,50),h=r(-49,-8)+Math.abs(v)*.27;
        oval(v,h,r(12,24),r(11,17),colors[h<-29?2:1])
      });
      each(70,()=>{
        let v=r(-59,62),h=r(-50,0)+Math.abs(v)*.28;
        oval(v,h,r(3,11),r(2,5),colors[h<-37?r(0,1)<.33?4:3:h<-27?2:h<-14?1:0],null,0,r(-.7,.3))
      });
      if(flowers)each(15,()=>bloom(r(-55,51),r(-44,-8),r(.25,.73),one(['#fffed9','#fb9273','#ffccbd','#a6eafb'])))
    })
  }
  function flowers(x,y,s) {
    let g=greens();
    at(x,y,s,()=>{
      bush(1,6,1,g);
      each(32,()=>{let xx=r(-74,70);
        leaf(xx,r(-7,17),r(.7,1.7),r(-.8,.8)+xx/96,one(g.slice(1,4)),g[4]+'9c')
      });
      each(14,()=>{
        let xx=r(-68,70),v=r(-58,-3);line(xx,v,xx-r(-6,6),10,g[2],1.6);
        bloom(xx,v,r(.44,1.18),one(['#fffad0','#ffe4d1','#f97273','#ffe99e','#fff9ea']))
      })
    })
  }
  // 魚群は海面のきらめきとともに。
  function shoal(x,y,s,col) {
    each(11,()=>at(x+r(-98,98)*s,y+r(-33,35)*s,r(.35,.94)*s,()=>{
      path('M-17 1Q-4 -8 9 -1L17 -7Q13 0 17 6L9 1Q-6 9 -17 1',col)
    },r(-.1,.36)))
  }
  function pennant(x,y,s,fill) {
    at(x,y,s,()=>{
      line(0,-2,0,-49,gold,2);dot(0,-50,2.8,ivory);
      path('M1 -46 C23 -53 27 -37 51 -45 Q43 -34 35 -35 L47 -24 C17 -21 24 -33 1 -27Z',fill,ink,1.4);
      path('M1 -44 C20 -50 25 -38 41 -41M2 -30 C23 -35 24 -23 42 -27',null,gold,1.4);star(12,-37,5,ivory)
    })
  }
  // 学院の屋根・脇塔・時計塔。遠景で窓が潰れないよう輪郭を細くする。
  function gothic(x,y,s,f,frame=gold) {
    at(x,y,s,()=>{
      path('M-7 0V-21Q-6 -27 0 -30Q6 -27 7 -21V0Z',f,frame,1.7);
      line(-6,-18,6,-18,frame);line(0,-27,0,-1,frame)
    })
  }
  function rose(x,y,s,f,frame=gold) {
    at(x,y,s,()=>{
      dot(0,0,47,ink,frame,3);dot(0,0,41,f,frame,2);
      rotate(10,()=>{oval(0,-25,8,15,null,frame,1.9);dot(0,-44,1.8,ivory)});
      dot(0,0,11,ink,frame,2);star(0,0,7,ivory)
    })
  }
  const masonry=()=>palette(['#fff3ce','#edc8a3','#b398a8','#74648a'],['#ffdda2','#d78980','#946187','#5a487d'],['#a6b8e1','#777eb8','#535a93','#2b3763']);
  const tiles=()=>palette(['#90ecea','#1ba9b8','#157596','#233d79'],['#ffb998','#ba6b9a','#734983','#41366f'],['#79dbe6','#4085ba','#21558a','#16244e']);
  function turret(x,y,s,h,main=false,flag=false) {
    const [cream,bisque,stone,dark]=masonry(),[icy,aqua,tile,felt]=tiles();
    at(x,y,s,()=>{
      let pole=h+(main?94:102);
      if(flag)pennant(0,-pole,main?.89:1.12,palette('#e7575e','#d54255','#e84e6b'));
      box(-33,-h,66,h,horiz(-33,33,cream,cream,bisque,stone,dark),ink);
      box(17,-h,5,h,'#5946743d');
      for(let level=0;level<h-42;level+=53){
        if(main&&level===0) {
          rose(0,-h+36,.56,lit);
          level+=23
        }else for(let i=-1;i<=1;i++)gothic(21*i,-h+40+level,i===0?.97:.69,lit,i===1?stone:bisque);
        box(-36,-h+47+level,72,6,horiz(-30,33,cream,bisque,dark),ink,1.3);
        line(-36,-h+47+level,36,-h+47+level,gold,1.8)
      }
      for(let i=-3;i<=3;i++)box(i*10-2,-h+2,4,9,dark);
      path('M-41 0L-36 11Q0 17 36 11L41 0',horiz(-41,41,cream,bisque,dark),ink);
      // 円錐屋根に曲率とスレートの段差をつける。
      at(0,-h,1,()=>{
        path('M-39 0Q0 8 39 0L35 12Q0 19 -35 12Z',horiz(-41,41,cream,bisque,dark),ink);
        const outline=main?'M-49 0C-31 -16 -57 -43 -27 -63Q-4 -76 0 -95Q5 -76 27 -63 C57 -43 31 -16 49 0Q0 11 -49 0':'M-48 0Q-18 -28 0 -104Q18 -28 48 0Q0 10 -48 0';
        path(outline,horiz(-39,37,tile,aqua,tile,felt),ink,2.1);
        mask(outline,()=>{
          if(main)path('M-19 0Q-34 -42 -16 -64L0 -95Q-31 -69 -34 -60Q-43 -48 -31 -2Z',icy+'73');
          else path('M-37 -2Q-21 -15 1 -101Q-5 -55 -22 -1Z',icy+'96');
          for(let h=-68;h<0;h+=11) {
            const d='M-56 '+(h-5)+' q56 12 112 0';
            path(d,null,h===-35?gold:ink+'56',h===-35?2.1:1.25)
          }
          if(main)for(const i of [-1,1])path('M0 -95Q'+i*34+' -46 '+i*18+' 6',null,gold,1.6)
        });
        path('M-48 0Q0 10 48 0',null,gold,3.4);line(0,-113,0,-92,gold,2);dot(0,-101,4.1,gold,ink,1);star(0,-113,4.3,ivory)
      })
    })
  }
  function palace(x,y,s) {
    const [cream,bisque,stone,dark]=masonry(),[icy,aqua,tile,felt]=tiles();
    at(x,y,s,()=>{
      turret(-104,0,.58,228,false,true);turret(110,-12,.72,198);
      turret(37,0,.53,334);turret(-47,4,.66,215);
      box(-161,-84,322,84,vert(-92,0,cream,bisque,stone),ink);
      path('M-178 -81L-148 -134H149L179 -81Z',vert(-134,-81,aqua,tile,felt),ink,2);
      for(let i=-3;i<=3;i++)gothic(i*38,-26,1.35,lit,bisque);
      for(let i=-4;i<=4;i++){
        let a=i*36;
        poly([a-9,-88,a-8,-104,a,-115,a+8,-104,a+9,-88],cream,ink);
        gothic(a,-87,.54,lit,bisque)
      }
      line(-174,-81,176,-81,gold,3);
      turret(0,-6,1.05,171,true,true);
      turret(-147,5,.64,135,false);turret(146,5,.85,127,false,true);
      path('M-80 0V-67L-9 -142L58 -67V0Z',horiz(-80,58,cream,bisque,stone),ink,2.1);
      path('M-85 -63L-9 -145L65 -63',null,felt,11);
      path('M-85 -67L-9 -150L65 -67',null,gold,2.6);
      rose(-9,-81,.62,lit);
      path('M-30 0V-23Q-30 -39 -9 -50Q12 -39 12 -23V0',ink,bisque,4);
      for(let i of [-69,54])turret(i,7,.48,146);
      turret(-197,11,.44,132);turret(198,11,.54,139,false,true)
    })
  }
  function arch(x,y,w,h) {return 'M'+(x-w)+' '+y+'v-'+(h-w)+'a'+w+' '+w+' 0 0 1 '+w*2+' 0v'+(h-w)}
  function bridge(x,y,n,s) {
    let [cream,b,stone,dark]=masonry();
    at(x,y,s,()=>{
      each(n,i=>{
        let a=i*103;
        path('M'+a+' 185V0h103v185h-10V94a41.5 41.5 0 0 0 -83 0v91Z',vert(0,125,cream,stone,dark),ink);
        path(arch(a+51.5,163,45,117),null,b,4);
        line(a,23,a,158,b,6);
        gothic(a+52,38,.9,dark,cream)
      });
      box(-5,0,103*n+10,10,b,ink,2);
      line(0,1,103*n,1,cream,3)
    })
  }
  function floor(y,style='stone') {
    const wood=style==='oak',cold=style==='cold',violet=style==='pearl';
    let stone=wood?['#8c4e43','#cd8152','#814244','#532c37']:cold?['#203864','#5c77a4','#314673','#172c51']:violet?['#614d84','#b2839c','#5b5480','#3d3e6d']:palette(['#b29291','#f1d5aa','#ccad99','#8c7485'],['#ac625b','#f6aa70','#cc6f64','#814565'],['#41427b','#717aa0','#565593','#343762']);
    box(0,y,1200,600-y,vert(y,600,...stone));
    const x=(a,h)=>600+a*(1+(h-y)/168);
    let i=0;
    while(y+i<600) {
      let h=y+i,hh=h+(wood?10:21)*(1+i/128);
      const w=wood?197:125;
      for(let a=-820-(i%2)*w*.5;a<782;a+=w) {
        poly([x(a,h),h,x(a+w,h),h,x(a+w,hh),hh,x(a,hh),hh],one(['#5120400a','#fff5b50a','#64295916','#fffbd129']),stone[3]+'91',1);
        line(x(a,h)+2,h+1,x(a+w,h)-2,h+1,'#fff9bf44',1.5);
        if(wood)each(3,()=>{let u=r(h+2,hh);line(x(a+r(0,102),u),u,x(a+r(113,194),u),u,'#52233341',1)})
      }
      i=Math.round(hh-y)
    }
    if(!wood) {
      each(152,()=>{let a=r(0,1200),b=r(y,600);oval(a,b,r(1,8),r(.5,2),one(['#fff9b928',stone[3]+'47']))})
    }
    box(0,y,1200,68,vert(y,y+68,'#2b163648','#2b163600'))
  }
  function railing(x,y,n,s) {
    const [cream,bisque,stone,dark]=masonry();
    at(x,y,s,()=>{
      each(n,i=>at(i*39,0,1,()=>{
        path('M-14 0L-14 -7L-7 -15Q-17 -22 -5 -39L-11 -58H11L5 -39Q17 -22 7 -15L14 -7V0Z',horiz(-12,12,cream,bisque,stone,dark),ink,1.15);
        line(-8,-39,9,-39,bisque,3)
      }));
      for(let v of [-7,-63]){
        box(-22,v,n*39+6,11,vert(v,v+12,cream,bisque,stone,dark),ink);
        line(-22,v,n*39-16,v,cream,1.5)
      }
      for(let i=0;i<=n;i+=6)at(-20+i*39,2,1,()=>{
        box(-14,-69,28,75,horiz(-14,14,cream,bisque,stone,dark),ink);
        box(-18,-74,36,10,vert(-74,-64,cream,stone),ink);
        dot(0,-86,11,grad(-9,-95,4,-76,cream,bisque,stone,dark),ink);
        star(0,-34,9,gold)
      })
    })
  }
  function gate() {
    sky(388);range();
    birds(468,123,.87,ink);birds(252,190,.45,ink);
    water(328,122,palette('#58b6d9','#fba578','#457fc0'),palette('#197faa','#855889','#213464'));
    // 台地の背後を通る列柱橋と塔群。
    mask('M384 233H1200V355H384Z',()=>{bridge(410,285,5,.5);bridge(1017,249,5,.48)});
    turret(401,355,.32,220,true,true);
    let cliff=palette('#3e647e','#885373','#2b335d'),g=greens();
    for(let i=0;i<46;i++)fir(620+i*9,292,38+25*cos(i*.3)+r(6,63),g[1],g[2]);
    palace(814,277,.799);
    mask('M550 230H1040V307H550Z',()=>bridge(616,266,5,.79));
    path('M555 325L612 268L749 263L968 285L1013 263L1052 285L1124 347L1112 361L604 357Z',vert(273,364,cliff,ink));
    for(let i=0;i<57;i++){
      let x=r(602,1057),y=r(263,307);
      poly([x,y,x+r(8,39),y-2,x+14,362,x-11,354],one([cliff+'72','#acd8ca36',ink+'54']))
    }
    for(let i=0;i<24;i++){
      bush(611+i*18,289+sin(i*.63)*11,.38);
      bush(571+i*22,354+sin(i*.85)*4,.46)
    }
    each(82,()=>oval(r(364,1020),r(354,370),r(1,30),.8,one(['#fffadc9c','#b9fffaa8',cliff+'85'])));
    for(let x of [656,689,964]){
      let width=x===689?16:9;
      poly([x,282,x+width,282,x+width+6,357,x-11,357],vert(282,357,'#7be4e9','#e3ffff','#69caf1'));
      line(x,282,x-5,347,'#f6ffff',2);
      each(16,()=>oval(x+r(-20,24),r(348,359),r(4,17),r(1.5,8),'#d9fdffd9'))
    }
    for(let i=0;i<34;i++)fir(1025+i*6,365,r(51,135),g[0],g[1]);
    for(let i=0;i<27;i++)fir(i*9,361,r(43,113)-i,g[0],g[1]);
    halo(473,285,244,night?'#3fcde842':'#fff9b458');
    if(night){const daytimeSeed=seed;shoal(308,66,.62,'#b3f2ff83');shoal(533,183,.5,'#9ce3fa99');seed=daytimeSeed}
    floor(414);
    railing(32,410,36,.851);
    for(let side of [-1,1])at(side===1?0:1200,0,side,()=>{
      path('M-26 381Q32 324 20 182Q14 97 -14 76L-3 14L36 132Q57 85 163 37L194 44Q56 112 52 163C49 264 40 335 -7 359Z',ink);
      path('M9 333Q47 289 46 160Q79 89 148 64Q61 93 33 163Q40 232 9 333','#86526c');
      path('M34 191Q71 122 142 135Q60 135 52 219M83 96Q110 69 118 8L123 74M41 149Q65 106 66 78L66 141',ink);
      let foliage=palette(['#713e68','#ab536a','#e47883','#ffbda8','#fff1c0'],['#68305f','#ac3962','#df5153','#fd835c','#ffce78'],['#22184a','#312966','#574388','#9463af','#d08fc7']);
      each(22,i=>bush(r(-34,226),r(49,135)-i*4,r(.49,1.16),foliage));
      each(5,i=>bush(30+i*28,146-21*i,.59,foliage));
      each(21,()=>oval(r(14,330),r(0,297),r(3,7),2,one(foliage.slice(2)),null,0,r(-1,1)));
      for(let i=0;i<7;i++)bush(i*48,405+sin(i)*12,1-i*.084,g,true);
      path('M0 408Q193 391 286 418Q131 419 0 462Z',g[0]);
      each(7,i=>bush(25+i*34,448-i*6,1-i*.097,g));
      for(let i=0;i<6;i++)flowers(i*44,418+sin(i)*9,1-i*.089);
      for(let i=0;i<4;i++)flowers(i*57,604+i*4,1.6-i*.21)
    },0,1);
    motes(247,409,38,night?'#a4fff7':'#ffffcc')
  }
  // 校舎の内装。ろうそくの灯りと窓の光は別々の色で。
  const walnut='#562e3c',plum='#36233c',brass='#b0754d';
  function timber(x,y,w,h,s=1) {
    box(x,y,w,h,vert(y,y+h,'#d18b56','#8f453a','#62313c',walnut),plum,1.8*s);
    line(x,y+2*s,x+w,y+2*s,'#ffd28188',1.7*s);
    if(h>8*s)line(x,y+h-4*s,x+w,y+h-4*s,brass,1.3*s)
  }
  function post(x,y,w,h) {
    let a=x-w/2;
    box(a,y,w,h,horiz(a,a+w,walnut,brass,'#a05541','#73353a',plum),plum,3);
    for(let i of [0,.16,.74,.94])timber(a-6,y+h*i,w+12,14);
    line(a+5,y,a+5,y+h,'#fc98583d',2)
  }
  function bricks(x,y,w,h,colors,a,b,stroke) {
    mask('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',()=>{
      for(let j=0;j<h/b;j++){
        for(let i=x-a*((j%2)/2);i<x+w;i+=a) {
          let v=y+j*b;
          box(i,v,a,b,one(colors),stroke,1);
          line(i+2,v+2,i+a-4,v+2,'#ffeed438',1.5);
          if(random()<.28)line(i+7,v+5,i+a*.3,v+5,'#ffedd723',2)
        }
      }
    })
  }
  function flare(x,y,s) {
    at(x,y,s,()=>{
      halo(0,0,61,'#ffab37cc');
      path('M-1 6Q-8 4 -5 -6Q1 -12 -1 -20Q12 -5 5 3Q3 6 -1 6','#ffb833');
      path('M0 6Q-6 5 0 -9Q8 4 0 6','#fff9c8')
    })
  }
  function candle(x,y,s) {
    at(x,y,s,()=>{
      box(-6,-33,12,32,horiz(-6,6,'#ffdda4','#fffac8','#e98944'),walnut);
      oval(0,0,10,3,gold,plum,1);line(0,-31,0,-41,plum,1.5);flare(0,-42,.84)
    })
  }
  function lamp(x,y,s) {
    at(x,y,s,()=>{
      line(0,-240,0,-41,plum,3);dot(0,-42,7,null,gold,3);
      path('M-18 -19L-13 20L0 30L13 20L18 -19Z',vert(-19,19,'#ff9e45','#fffbd0','#f7a049'),plum,3);
      path('M-22 -19L0 -38L22 -19ZM-14 20L0 37L14 20Z',plum,gold);
      line(0,-18,0,23,walnut,2);
      halo(0,0,92,'#ffc03f89');star(0,2,9,'#fff9d6');dot(0,37,3.5,gold)
    })
  }
  function banner(x,y,s,f='#1f5c7c',trim=gold) {
    at(x,y,s,()=>{
      path('M-42 0V114L0 151L42 114V0Z',horiz(-42,42,ink,f,f,f,ink),plum,2);
      path('M-34 0V111L0 140L34 111V0 M-32 116L0 143L32 116',null,trim,2);
      path('M-22 89L0 112L22 89 M-22 24L0 40L22 24',null,trim,2);
      moon(-3,66,23,trim);star(6,61,11,ivory);
      star(0,112,7,ivory);star(-23,20,5,trim);star(23,20,5,trim);
      line(-56,0,56,0,brass,7);line(-56,-2,56,-2,trim,1.5);
      dot(-56,0,4,trim);dot(56,0,4,trim)
    })
  }
  function shelves(x,y,w,rows,s) {
    at(x,y,s,()=>{
      let width=w/s;
      box(0,0,width,rows*68,plum,walnut,4);
      each(rows,j=>{
        let h=(j+1)*68;
        box(0,h-62,width,56,vert(h-62,h,plum,'#6c3842'));
        let x=7;
        while(x<width-21) {
          let a=r(8,18),b=r(29,57);
          let f=one(['#2d7772','#944346','#36577d','#c16a41','#b68854','#683954','#685684','#476f87']);
          at(x,h-8,1,()=>{
            box(0,-b,a,b,horiz(0,a,plum,f,f,f,plum),plum,1);
            box(3,-b+6,a-6,2,brass);
            box(3,-7,a-6,1.7,brass);
            if(random()<.55)box(3,-b+10,a-6,b*.22,'#ffde9f8a')
          },x>16&&random()<.15?-.17:0);
          x+=a
        }
        timber(0,h-9,width,10,.7)
      });
      timber(-6,-11,width+12,17);
      for(let z of [4,width-4])post(z,0,15,rows*68)
    })
  }
  function bottle(x,y,s,f) {
    at(x,y,s,()=>{
      const d='M-6 -51V-32Q-23 -20 -17 -8Q-14 1 0 1Q15 1 17 -8Q23 -20 6 -32V-51Z';
      path(d,horiz(-17,17,'#91fff783','#ffffff35','#e3f8fb60'),plum,1.6);
      mask(d,()=>{
        box(-24,-22,48,25,vert(-22,0,f,plum));
        oval(0,-21,16,3,f);
        each(6,()=>dot(r(-11,11),r(-20,-5),r(.7,2),'#f9fff989'))
      });
      path('M-13 -16Q-15 -23 -6 -28M-3 -44V-34',null,'#ffffe8',2);
      box(-6,-57,12,8,brass,plum);box(-9,-51,18,5,'#ffd987',walnut)
    })
  }
  function vials(x,y,s,n) {
    each(n,i=>bottle(x+(i*44+r(-2,2))*s,y,s*r(.55,1.16),one(['#fc6d59','#05e6ea','#feae32','#be6cfc','#57e485'])))
  }
  function windowArch(x,y,s) {
    at(x,y,s,()=>{
      const d='M-86 0V-228Q-86 -298 0 -348Q86 -298 86 -228V0Z';
      path(d,palette(vert(-313,0,'#5cc5ed','#fff7bc'),vert(-340,0,'#a566aa','#ffd78f'),vert(-340,0,'#112954','#558dcc')),plum,26);
      path(d,null,'#bd8361',19);path(d,null,plum,9);
      mask(d,()=>{
        cloud(-12,-150,.41);
        if(night&&x>600)moon(48,-134,29,ivory);
        mountain(-36,-95,.64);
        for(let j=0;j<13;j++)fir(j*14-80,6,r(25,124),greens()[0],greens()[1]);
        for(let i=-3;i<=3;i++){
          line(i*42,-251,i*42,0,plum,5);
          line(-86,i*55-60,86,i*55-60,plum,4)
        }
        for(let i of [-1,1])path('M0 -302Q'+(i*14)+' -248 '+(i*86)+' -212',null,plum,6);
        rose(0,-268,.79,'#357f98');
        box(-86,-350,172,350,grad(-48,-60,146,0,'#ffea9d38','#ffea9d00'))
      });
      timber(-108,-8,216,21)
    })
  }
  function roundel(x,y,s,f,g) {
    at(x,y,s,()=>{
      dot(0,0,112,null,g,2);dot(0,0,105,null,f,1.8);dot(0,0,77,null,f,1.3);dot(0,0,56,null,g,1);
      rotate(48,i=>line(0,-103,0,i%4===0?-86:-97,i%4===0?g:f,i%4===0?3:1));
      rotate(8,i=>{
        poly([-6,-62,0,-90,6,-62,0,-43],i%2===0?g:f);
        dot(0,-46,4,f)
      });
      rotate(2,()=>path('M-81 0L0 -83L81 0',null,g,1.8));
      moon(-9,0,32,g);star(9,-5,14,f)
    })
  }
  function classroom() {
    box(0,0,1200,600,'#654143');
    bricks(0,0,1200,403,['#9a655d','#a46959','#b78061','#ac705e'],93,43,'#744350');
    box(0,0,1200,426,vert(0,417,'#231b39c7','#230e300a','#884f4638'));
    for(let x of [217,983])windowArch(x,349,.94);
    for(let x of [96,330,870,1104])post(x,-13,41,410);
    timber(-4,358,1210,58);
    for(let x of [-92,1116])shelves(x,50,180,7,.75);
    // 黒板の魔法陣。文字を読まなくても、軌道と星の形が感じられる。
    box(360,64,480,228,grad(370,70,773,282,'#1e555f','#256461','#153949'),walnut,19);
    box(356,61,488,234,null,'#cf8655',5);box(369,73,462,210,null,'#89ae8d73',1.5);
    timber(346,294,508,15);roundel(512,178,.79,'#d7efe4bb','#fffbbcce');
    layer(.72,()=>{
      path('M405 178L489 209L581 143L705 174L778 121M628 201L647 109L684 133L784 99',null,'#f1f7c58a',1);
      for(let [x,y] of [[405,178],[489,209],[581,143],[705,174],[778,121],[628,201],[647,109],[684,133],[784,99]])star(x,y,6,'#f8edd9');
      for(let i=0;i<4;i++){
        let a=637,v=215+i*14;
        while(a<799-i*19){
          let w=r(3,17);
          lines([a,v,a+w*.57,v-r(0,10),a+w,v],one(['#fff2bdb9','#f8fff3dc']),r(1,2));a+=w+r(1,4)
        }
      }
      oval(716,139,38,10,null,'#ffffdda6',1,-.32);dot(716,139,21,null,'#ffffdda6',1.5);
      each(40,()=>dot(r(381,822),r(77,272),r(.4,2),'#ffffd6ba'))
    });
    candle(387,291,.95);vials(673,294,.84,4);
    for(let i of [-1,1]) {
      at(i===1?0:1200,0,i,()=>{
        path('M70 -14Q136 77 359 113V136Q142 132 35 -14Z',walnut,plum,4);
        path('M39 -5Q129 121 361 126',null,brass,4);
        lamp(112,181,.91);banner(330,36,.95);
        vials(151,339,.7,6)
      },0,1)
    }
    timber(0,-12,1200,34);
    floor(406,'oak');
    box(383,349,434,68,vert(350,410,'#a44b3b',walnut),plum,4);
    for(let x=404;x<=777;x+=100)box(x,362,93,51,null,brass,3);
    timber(369,337,461,18);
    for(let x of [420,772])vials(x,337,.73,2);
    candle(522,337,.68);
    path('M532 337Q557 321 584 334Q606 317 640 334L636 340H530Z','#ffe0a9',walnut,2);
    if(!night) {
      poly([154,47,261,47,638,475,357,475],grad(120,80,458,469,'#fff7b159','#fff09e00'));
      poly([922,48,1028,48,863,395,576,395],vert(36,399,'#ffd38c29','#f9ffe901'))
    }
    halo(215,256,246,night?'#67a7da47':'#ffda8778');
    halo(939,230,221,night?'#88c9ee32':'#ffaf6466');
    if(night)box(0,0,1200,600,'#21154928');
    motes(48,327,61,'#ffe39d')
  }
  function bench(x,y,s) {
    at(x,y,s,()=>{
      for(let i of [22,367])post(i,4,28,100);
      timber(-10,-8,416,24);
      for(let j=0;j<5;j++){
        let a=j*78+39;
        oval(a,-10,39,8,'#fff3be',plum);
        if(j%2===0) {
          oval(a,-20,29,15,vert(-34,-8,'#ffcd5e','#e68e42','#ac4a2a'),walnut);
          for(let i=-1;i<2;i++)line(a+i*10,-29,a+i*10-5,-23,'#ffebb0',3)
        }else{
          path('M'+(a-17)+' -36q-2 18 9 25h16q10 -5 10 -25Z','#92cfd5',plum);oval(a,-36,18,5,'#ca6642',ivory)
        }
      }
      candle(130,-19,1.35);candle(144,-19,1);
      bottle(302,-27,1.04,'#b75d22')
    })
  }
  function dorm() {
    box(0,0,1200,600,vert(0,410,'#392038','#b2583d','#642c33'));
    for(let i=0;i<1200;i+=36)line(i,0,i,385,'#52303678',3);
    for(let x of [235,965])windowArch(x,332,.8);
    for(let x of [103,335,865,1097])post(x,-20,56,436);
    for(let i of [1,-1])at(i===1?0:1200,0,i,()=>{
      path('M-63 0H41Q134 66 436 18V-2Q128 31 110 -32',walnut,plum,5);
      path('M-36 15Q158 131 419 89M-9 15Q105 131 352 181',null,plum,12);
      path('M-30 17Q133 131 419 89M-29 17Q105 131 352 181',null,brass,2.8);
      banner(103,80,1.2,'#a4383a');lamp(309,91,.79);
      vials(176,324,.53,5)
    },0,1);
    // 暖炉の煙突と鯨の紋章
    bricks(393,0,414,419,['#94534a','#a15c4e','#b3664f','#995452'],84,34,'#714051');
    for(let x of [392,808])post(x,0,31,415);
    banner(600,-20,1.18,'#405877');
    for(let i of [1,-1])at(600,81,i,()=>{
      path('M45 5C68 5 123 48 166 -27C155 -6 122 -14 111 -19Q136 -32 158 -29Q145 -43 147 -57Q192 -17 148 21C112 50 76 24 45 5','#9b5050',walnut,3);
      path('M51 9C119 50 155 20 165 -18',null,gold,2);
      line(60,-8,68,17,brass,6);line(110,-2,126,23,brass,5)
    },0,1);
    path(arch(600,407,150,190),'#3a1927',plum,18);
    path(arch(600,407,169,211),null,'#ce7953',12);
    path(arch(600,407,157,197),null,'#e69358',6);
    timber(362,165,476,29);
    for(let x of [413,430,463,734,781,796])candle(x,164,r(.68,1.36));
    halo(601,373,241,'#ff7242ab');
    for(let i=0;i<11;i++)at(471+i*25,386,r(.69,1.39),()=>{
      path('M-17 -4Q-48 -48 -3 -109Q-17 -67 7 -68Q22 -78 21 -84Q42 -38 20 -6Z',vert(-104,2,'#fa4125','#ff9423','#ffdd4e'));
      path('M-13 -6Q1 -17 0 -51Q14 -44 12 -12Z','#fffcc0')
    });
    for(let i=0;i<6;i++){
      let a=i*48+491;
      oval(a,387,37,15,walnut,plum,2,i%2===0?.38:-.28);
      dot(a-10,390,12,brass,plum,2)
    }
    halo(594,350,188,'#ffc53878');timber(391,400,420,19);
    floor(413,'oak');
    poly([478,415,724,415,971,600,230,600],vert(415,600,'#871942','#ce5542','#671335'),plum,3);
    for(let i of [1,-1])line(600+i*107,422,600+i*327,600,'#e4a151',6);
    bench(24,321,1);bench(784,322,1);
    halo(157,280,231,'#f094537a');halo(943,280,167,'#efa35577');
    halo(605,422,291,'#ffbe622f');
    motes(81,395,45,'#ffe589')
  }
  function tome(x,y,s,tilt) {
    at(x,y,s,()=>{
      path('M-50 -21Q-25 -42 0 -6Q25 -37 50 -21L50 4Q19 -9 0 18Q-23 -9 -50 4Z',horiz(-50,50,'#dbc481','#fff1ac','#d59253','#fff8bb','#ffe996'),walnut,2);
      path('M-51 4Q-30 -12 0 18Q22 -10 51 4M0 -6V18',null,brass,4);
      for(let v=0;v<3;v++)for(let i of [-1,1])line(7*i,v*5-7,38*i,v*5-19,brass,1.5);
      star(0,20,8,gold)
    },tilt)
  }
  function tower() {
    box(0,0,1200,600,vert(0,380,'#0d1636','#243870','#653c61'));
    for(let i=0;i<7;i++)shelves(178*i-15,1,177,8,.77);
    for(let x of [164,1038])post(x,-20,47,442);
    box(0,0,1200,402,vert(0,396,'#1d164879','#18144332','#0f143c65'));
    // 藍色の大時計。時針の内側に彩色した星図。
    at(600,187,1,()=>{
      const face='M-226 0A226 226 0 1 0 226 0A226 226 0 1 0 -226 0';
      path(face,vert(-211,212,'#191951','#29468f','#228eb5','#59cdbf'),walnut,42);
      mask(face,()=>{
        layer(.64,()=>{
          cloud(98,-106,.64,true);cloud(-120,112,.56,true);cloud(17,169,.72)
        });
        for(let i=0;i<166;i++) {
          let a=r(-223,222),b=r(-190,193);
          dot(a,b,r(.5,2.5),'#fff7c8af');
          if(i%9===1)star(a,b,6)
        }
        for(let i=0;i<3;i++)oval(0,0,199,89,null,'#d8efff82',1.5,.59+i*tau/3);
        halo(0,0,118,'#b4ffffa3');
        shoal(-96,84,.6,'#80e3fbb5')
      });
      for(let i of [245,226,195,171,161])dot(0,0,i,null,i===226?brass:gold,i===226?12:2);
      rotate(60,i=>line(0,-212,0,i%5===0?-178:-198,i%5===0?ivory:'#daa36e',i%5===0?5:1.7));
      rotate(12,()=>{
        dot(0,-227,12,plum,gold,2.4);star(0,-227,7,ivory);
        poly([0,-151,-5,-142,0,-128,5,-142],gold)
      });
      roundel(0,0,1.12,'#ffed9f','#ffe8a7');
      poly([0,-4,-117,-83,-72,-36,-8,8,122,-124],plum,gold,3);
      dot(0,0,15,brass,plum,3);star(0,0,12,ivory)
    });
    for(let x of [242,948]) {
      lamp(x,68,.91);candle(x+20,320,1.13)
    }
    for(let x of [50,1148])banner(x,46,1.14,'#615899');
    timber(0,394,1200,26);
    floor(415,'pearl');
    at(600,482,2,()=>roundel(0,0,1,'#f7b66b70','#f9bd8671'),0,.54);
    for(let i=0;i<4;i++) {
      let x=[114,303,975,1062][i],y=[141,111,187,109][i];
      tome(x,y,r(.7,1.02),r(-.57,.57));halo(x,y,79,'#ffda705d')
    }
    halo(589,153,427,'#78edfb37');motes(13,351,122,'#fcdd98')
  }
  function column(x,y,s,h) {
    let [light,base,muted,dark]=masonry();
    at(x,y,s,()=>{
      box(-24,-h,48,h,horiz(-24,24,base,light,base,muted,dark),ink,2);
      for(let j=36;j<h-38;j+=44)line(-24,-j,24,-j,dark+'9d',1.2);
      for(let i=0;i<4;i++){
        let a=i*11-17;
        line(a,-h+18,a,-32,dark+'76',3);line(a+2,-h+18,a+2,-32,light+'b8',2)
      }
      for(let [v,w] of [[-24,32],[-12,39],[3,41],[-h,32],[-h-12,39]]){
        box(-w,v-12,w*2,13,horiz(-w,w,light,base,muted,dark),ink,2);
        line(-w+2,v-11,w-2,v-11,light,2)
      }
      line(-24,-h+8,24,-h+8,gold,4);line(-24,-30,24,-30,gold,4)
    })
  }
  function festoon(x,y,w,h,n) {
    let ys=t=>y+h*4*t*(1-t);
    path('M'+x+' '+y+'q'+w*.5+' '+2*h+' '+w+' 0',null,plum,2);
    each(n,i=>{
      let a=x+w*(i+.11)/n,b=x+w*(i+.89)/n,u=ys((i+.11)/n),v=ys((i+.89)/n);
      poly([a,u,b,v,(a+b)/2,(u+v)/2+(b-a)*1.3],['#de5a56','#ffcb51','#329293','#f28c58','#fff4b3'][i%5],plum,.7);
      line(a+2,u+4,b-2,v+4,'#fffad2a6',1)
    })
  }
  function arena() {
    sky(557);range();
    palace(670,270,.5);
    for(let i=0;i<87;i++)fir(i*14,334,r(48,161)-Math.max(0,50-Math.abs(i*14-665)*.35),greens()[1],greens()[2]);
    for(let i=0;i<24;i++)bush(i*53,350,r(.5,1.32));
    let [cream,base,shade,dark]=masonry(),[icy,aqua,tile,felt]=tiles();
    floor(339);
    for(let j=-1;j<=4;j++){
      let x=100+j*250;
      at(x,0,1,()=>{
        let d='M0 211V-1H250V211C232 106 164 50 125 31Q25 95 0 211';
        path(d,vert(0,209,cream,shade),ink,2.5);
        mask(d,()=>{
          for(let y=0;y<170;y+=27)line(0,y,250,y,dark+'6b',1.5)
        });
        path('M0 211Q25 84 125 31Q229 86 250 211',null,dark,23);
        path('M0 211Q25 84 125 31Q229 86 250 211',null,base,13);
        path('M0 211Q25 84 125 31Q229 86 250 211',null,cream,5);
        rose(125,30,.39,tile);
        for(let i of [40,210])star(i,57,11,gold);
        poly([0,0,62,0,0,121],dark+'32')
      })
    }
    railing(-2,340,40,.78);
    for(let i=0;i<6;i++){
      let x=100+250*i;
      column(x,365,1,196);
      banner(x,38,.95,i%2===0?'#bb404d':'#267694');
      if(i%2===1) {
        let a=night?78:72;
        lamp(x+58,a,.52)
      }
    }
    box(0,0,1200,17,vert(0,17,base,shade,dark),ink);
    line(0,17,1200,17,gold,2);
    for(let i of [1,-1])at(i===1?0:1200,0,i,()=>{
      column(0,411,1.62,284);bush(35,420,.97);flowers(86,405,.76)
    },0,1);
    for(let i=0;i<5;i++)bush(295+250*i,369,.61,greens(),true);
    if(!night) {
      poly([104,338,163,338,432,488,292,484],dark+'3b');
      poly([339,332,362,332,580,445,507,445],dark+'46')
    }
    at(597,466,3.17,()=>{
      dot(0,0,130,dark+'3b',dark,.8);dot(0,0,126,null,cream,1.6);
      roundel(0,0,.99,cream+'bd',dark+'af');
      rotate(16,()=>star(0,-117,4,gold))
    },0,.87);
    halo(550,142,295,night?'#85d5ff44':'#fff6904e');
    motes(103,349,53,ivory)
  }
  // 水車小屋と川沿いの街路。切妻と木組みの各戸に小さな違いを作る。
  function house(x,y,s,roof=0,shop=false) {
    const [cream,base,shade,dark]=masonry(),[icy,aqua,tile,felt]=tiles();
    const [sun,clay,shadow]=[[palette('#ffb769','#f5815c','#987092'),'#bd4d40','#6d3347'],[aqua,tile,felt],['#9eb565','#588278','#2d5557']][roof];
    at(x,y,s,()=>{
      let body='M-100 0V-202L0 -307L100 -202V0Z';
      path(body,horiz(-100,100,cream,base,cream,shade),plum,3);
      poly([90,0,90,-216,195,-193,195,-9],horiz(94,195,shade,dark),plum,3);
      path('M-85 -191L1 -286L92 -176V-212L1 -319L-95 -204Z',dark+'92');
      for(let i of [-90,-42,42,90])line(i,-210,i,0,walnut,9);
      for(let i of [-206,-105,-84,-10]){
        line(-102,i,91,i,walnut,11);line(91,i,195,i+6,plum,9);
        line(-98,i-5,89,i-5,brass,2)
      }
      for(let i of [-86,-40,43]){
        let end=i===-86?-44:i===-40?37:90;
        line(i,-202,end,-108,walnut,6);
        line(end,-202,i,-108,walnut,6)
      }
      for(let i of [-61,0,61]) {
        box(i-20,-183,40,58,vert(-183,-125,lit,night||dusk?'#ff9d39':'#5a9cad'),plum,5);
        line(i,-183,i,-125,brass,3);line(i-20,-160,i+20,-160,brass,3);
        timber(i-25,-128,50,9,.67);
        if(night)halo(i,-158,48,'#ffc93487')
      }
      for(let i of [-58,58]) {
        bush(i,-112,.39,greens(),true);timber(i-24,-114,48,10,.51)
      }
      for(let i of [129,171])gothic(i,-114,1.74,lit,plum);
      for(let i of [-64,64])gothic(i,-24,1.49,lit,walnut);
      path(arch(0,-9,28,71),walnut,brass,3);
      line(0,-8,0,-76,plum,2);dot(6,-34,2,gold);
      box(91,-341,28,87,shade,plum,3);box(89,-340,33,11,brass,plum,2);
      path('M-117 -196L0 -333L117 -196L86 -206L0 -301L-87 -205Z',vert(-316,-193,sun,clay),plum,3);
      path('M0 -333L121 -312L218 -183L117 -196Z',vert(-330,-185,clay,shadow),plum,3);
      for(let i=0;i<8;i++) {
        line(i*14+3,i*16-328,123+i*12,i*16-307,shadow,2);
        line(i*14+4,i*16-325,123+i*12,i*16-304,sun+'64',2)
      }
      line(0,-330,121,-309,sun,4);
      line(-109,-203,0,-327,sun,4);
      rose(0,-248,.56,lit,walnut);
      if(shop){
        each(10,i=>{
          let a=-103+20*i;
          path('M'+a+' -95 h20 l-18 41 a10 10 0 0 1 -20 0Z',i%2?ivory:'#ed6353',walnut,1.4)
        });
        lamp(104,-51,.68)
      }
    })
  }
  function wheel(x,y,s) {
    at(x,y,s,()=>{
      dot(0,0,114,null,plum,28);
      dot(0,0,114,null,brass,16);dot(0,0,116,null,'#fcb977',3);
      dot(0,0,83,null,walnut,8);
      rotate(16,i=>{
        if(i%2===0) {
          box(-9,-118,17,120,walnut,plum,2);
          line(-4,-114,-4,-9,brass,4);dot(1,-114,3,gold)
        }
        timber(-8,-137,21,32,1.7)
      });
      dot(0,0,29,brass,plum,4);dot(0,0,17,walnut,plum,3);
      rotate(8,()=>dot(0,-22,2,gold));
      dot(0,0,7,brass)
    })
  }
  function town() {
    sky(487);
    range();
    const [cream,base,shade,dark]=masonry();
    turret(505,273,.46,263,false,true);turret(573,268,.37,198,true);
    for(let i=0;i<9;i++)house(170+i*85,291,r(.27,.44),i%3);
    bridge(297,252,7,.68);
    for(let i=0;i<5;i++)bush(427+i*74,253,.45);
    box(0,0,1200,303,vert(55,303,'#ffe3ca00',palette('#fff7c375','#ffda8a5d','#9bd6fe42')));
    for(let i=0;i<5;i++)bush(280+i*51,291,.64);
    water(303,102,palette('#42bac2','#f1a06a','#4483af'),palette('#255e83','#a55b71','#234574'));
    for(let i=0;i<4;i++)house(285-i*133,317,.55+i*.08,(i+1)%3,true);
    house(784,320,.771,1);house(1020,327,.95,0,true);
    box(756,267,140,54,vert(267,321,'#4e3948','#794d4a'));
    line(768,239,902,293,walnut,15);
    line(768,295,902,239,walnut,15);
    box(850,299,350,46,vert(298,348,shade,plum),ink);
    wheel(880,230,.849);
    for(let i=0;i<47;i++)oval(r(768,973),r(336,350),r(3,26),r(.9,4.8),'#d2fdffe9');
    poly([0,304,423,304,479,324,0,347],vert(302,343,base,dark),ink);
    box(0,328,1200,52,vert(328,381,'#18367800',night?'#13235169':'#cfebe932'));
    for(let i=0;i<4;i++)bush(67+i*101,327,r(.41,.81),greens(),true);
    festoon(-39,28,558,122,13);festoon(513,28,641,61,16);
    pennant(515,48,.98,'#cf4542');line(514,30,514,267,walnut,4);
    birds(344,71,.68,plum);
    floor(383);
    for(let i=0;i<10;i++){
      let x=i*144-42;
      if(i!==3&&i!==4)path('M'+x+' 343Q'+(x+72)+' 402 '+(x+144)+' 343',null,walnut,5);
      post(x,334,21,66);
      timber(x-13,332,26,8,.67)
    }
    for(let x of [43,1115]) {
      post(x,384,63,26);
      flowers(x,384,1.02)
    }
    if(!night)halo(546,185,296,dusk?'#ffa76269':'#fff5ab6d');
    else {halo(164,194,245,'#ff993338');halo(1122,245,209,'#ffb44040')}
  }
  // 月桂樹の根と、葉の間を流れる光。
  function fungus(x,y,s) {
    at(x,y,s,()=>{
      path('M-7 0Q-3 -17 -9 -33H2Q6 -18 8 0Z',horiz(-8,8,'#699ab2','#f2fbc2','#8ac499'),'#143657');
      path('M-25 -27C-24 -63 14 -72 25 -32Q16 -20 -25 -27',vert(-56,-28,'#58f7cb','#2ca6c3','#123473'),'#173656',2);
      oval(0,-29,23,4.5,'#c7ffd1',null,0,-.1);
      for(let i=-1;i<=1;i++)dot(i*11,-43+(i===0?-5:0),2.4,'#f7ffe4');
      halo(0,-29,57,'#84ffc886')
    },r(-.38,.38))
  }
  function greatTree(x,y,s,flipped=false) {
    let bark=['#172247','#233959','#254964','#32596a','#487970'];
    at(x,y,flipped?-s:s,()=>{
      const crown='M-120 20C-85 -18 -87 -38 -59 -53C-17 -91 -42 -242 -88 -331C-143 -424 -199 -439 -263 -450L-122 -457L-186 -553H-27Q-9 -453 38 -351Q72 -410 136 -447Q232 -495 240 -543H281C244 -405 92 -408 68 -252Q59 -196 100 -145Q65 -165 65 -176Q75 -76 123 -54Q162 -50 228 -9Q156 -31 120 -29Q146 -9 218 9Q178 9 143 7Q165 17 191 25Q112 21 75 -6Q28 -35 14 7Q-5 26 -48 29Q-19 16 -20 -24Q-71 11 -120 20';
      path(crown,horiz(-100,90,bark[1],bark[0],bark[1],bark[3]),bark[0],2);
      mask(crown,()=>{
        path('M-3 -510Q50 -392 46 -341Q83 -430 226 -479Q31 -367 74 -233Q-12 -373 -3 -510M100 -2Q43 -16 41 -79Q65 -44 82 -45Q42 -118 52 -224Q44 -93 17 -193C55 -3 6 -69 -19 -30Q49 -49 44 12Z',bark[2]);
        path('M-76 -342C56 -188 -21 -155 30 -77Q-44 -161 -15 -93Q-87 16 -122 16Q-7 -63 -44 -183Q-48 -310 -76 -342',bark[0]);
        each(16,()=>{
          let a=r(-58,54),b=r(-401,7);
          path('M'+a+' '+b+'q-32 -61 -8 -139q4 44 8 139',one([bark[2]+'aa',bark[0]+'ae']))
        });
        path('M38 -353Q69 -407 189 -474M65 -190Q87 -26 176 -53M12 -33Q32 -44 70 -4',null,'#65beb4aa',5)
      });
      let moss=['#102744','#144657','#1b6e6a','#379e77','#81e196'];
      for(let a=0;a<5;a++)bush(55+a*29,-45+a*7,.42,moss);
      for(let a=0;a<5;a++)bush(126+a*32,-400-a*16,.7,moss);
      for(let a=0;a<5;a++){
        let u=r(92,240),h=r(-367,-152);
        path('M'+u+' -486Q'+(u-12)+' -359 '+u+' '+h,null,'#195667',2);
        for(let j=0;j<6;j++)leaf(u,h-j*12,.4,Math.PI+(j%2===0?.65:-.65),one(moss.slice(2,4)))
      }
    },0,s)
  }
  function wood() {
    const dawn=palette('#fffcab','#ffc287','#a2e4ea');
    const moss=['#0f2c4c','#194661','#186063','#2b8269','#68c581'];
    box(0,0,1200,600,vert(0,414,'#103459',palette('#3d9887','#a46576','#205a84'),dawn));
    // 遠景の林のあいだに道が二本。
    for(let i=0;i<21;i++){
      let x=i*64,a=x+r(-98,78),w=r(4,16);
      path('M'+x+' 401Q'+(a-13)+' 168 '+a+' -7H'+(a+w)+'Q'+(a+w-10)+' 188 '+(x+2*w)+' 401',moss[1]+'6b')
    }
    halo(548,207,308,dawn+'a7');
    for(let i=0;i<23;i++)bush(i*58,340,r(.61,1.43),moss);
    for(let x of [239,374,656,861,1032])greatTree(x,361,r(.61,.98),x>653);
    for(let i=0;i<16;i++)bush(i*78,98,r(.9,1.9),moss);
    box(0,129,1200,250,vert(129,372,'#9cdfff00',palette('#4fbdad67','#d7896f7a','#61c8ff57')));
    path('M0 342Q129 307 312 353Q543 388 762 319Q952 365 1200 329V600H0Z',vert(329,600,moss[3],moss[2],moss[0]));
    let trail='M80 610Q175 479 512 398Q485 373 370 342Q472 343 592 381Q716 371 807 320Q861 346 716 400Q778 455 1180 619Z';
    path(trail,vert(330,601,palette('#b9eb9c','#efaf74','#60bbaf'),palette('#67ae82','#b17470','#427c98'),moss[1]));
    mask(trail,()=>{
      for(let i=0;i<180;i++){
        let x=r(12,1180),y=r(332,599),a=r(7,29)*(y-272)/217;
        oval(x,y,a,a*.26,one(['#bafdad33','#f4ffa025','#19414c38']))
      }
    });
    for(let i of [1,-1])at(i===1?0:1200,0,i,()=>{
      greatTree(107,454,1.13);
      for(let j=0;j<5;j++)bush(78*j,454-j*17,r(.85,1.4)-j*.07,moss);
      for(let j=0;j<7;j++)bush(56*j,r(49,128)-j*4,r(.92,1.59),moss);
      for(let j=0;j<7;j++)fungus(j*37+r(9,51),457-j*16+r(-17,14),r(.29,1.12));
      for(let j=0;j<3;j++)bush(285+j*26,377-j*10,.42,moss);
      for(let j=0;j<4;j++)bush(j*46,633+j*4,1.5-j*.17,moss);
      for(let j=0;j<20;j++)leaf(r(-15,189),627,r(.89,2.41),r(-1,1),one(moss.slice(0,4)),moss[4]+'69');
      for(let j=0;j<4;j++)fungus(11+j*33,604+j*7,r(.65,1.2)-j*.08)
    },0,1);
    for(let i=0;i<74;i++){
      let y=r(414,600),x=600+(140+(y-414)*2)*one([-1,1])+r(-85,78);
      for(let j=0;j<5;j++)leaf(x+j*4,y,r(.15,.55),r(-.9,.9),one(moss.slice(1,4)))
    }
    bush(762,333,.4,moss);bush(675,358,.36,moss);bush(410,350,.42,moss);
    for(let i=0;i<11;i++){
      let x=r(457,793),v=r(10,103);
      poly([x,2,x+v,2,x-183+v,415,x-328,414],vert(0,407,dawn+'0a',dawn+'4a',dawn+'00'))
    }
    for(let i=0;i<63;i++){
      let x=r(30,1180),y=r(111,463);
      dot(x,y,r(.7,2.9),'#fffbd9');halo(x,y,r(6,22),'#f1ff7c94')
    }
    for(let i=0;i<22;i++)oval(r(0,1200),r(20,445),r(3.1,10),r(1.2,4),one(['#e6e77c','#ffbe76','#d1eca2']),null,0,r(-1,1));
    halo(493,195,331,dawn+'61');
    if(night)box(0,0,1200,600,'#10074926')
  }
  // 星屑の水脈。鍾乳石の間に沈んだ街道の一部が残る。
  function crag(x,y,s,col) {
    at(x,y,s,()=>{
      path('M-71 0L-48 -31L-41 -71L-1 -88L24 -78L39 -44L67 -36L74 2Z',col[1]);
      path('M-71 0L-48 -31L-41 -71L-9 -83L-14 -38L-23 -29L-19 0Z',col[0]);
      path('M-44 -68L-1 -88L24 -78L8 -69L-23 -66L-10 -72Z M8 -69L39 -44L67 -36L11 -45Z',col[2])
    })
  }
  function crystal(x,y,s,tilt=0,tint=false) {
    const [dark,base,light,shine]=tint?['#443273','#7654b8','#c79eea','#ffe6ff']:['#1e426e','#327ab0','#69e8fb','#e6fdff'];
    at(x,y,s,()=>{
      const d='M-14 2L-21 -102L-2 -141L22 -107L18 1Z';
      path(d,vert(-141,0,light,base,dark),dark,2);
      path('M-21 -102L-2 -141L2 -91Z',shine);
      path('M2 -91L-2 -141L22 -107Z',light);
      path('M2 -91L-21 -102L-14 2L4 1Z',vert(-100,0,base,light,dark));
      path('M-16 -34L18 -78L18 -60L-14 -16M-18 -60L-3 -75L-17 -50',shine+'7d');
      path('M-21 -102L2 -91L22 -107M2 -91L4 0M-21 -102L-2 -141L22 -107',null,shine,1.2);
      star(-5,-112,7,shine);
      halo(-2,-99,66,light+'8e')
    },tilt)
  }
  function cave() {
    let near=['#151638','#27214f','#384586'],mid=['#163056','#20416d','#387ca6'];
    box(0,0,1200,600,vert(0,400,'#12123f','#124681','#50c1cb','#283865'));
    for(let x=50;x<1150;x+=47)crag(x,312,r(.85,1.52),mid);
    for(let x=0;x<1200;x+=76)at(x,0,1,()=>crag(0,4,r(1.1,2.45),mid),0,-1);
    halo(629,215,312,'#53fffbbd');
    layer(.67,()=>bridge(340,212,9,.53));
    water(279,190,'#3198b2','#244987','#92fbff');
    // 高い岩棚から零れ落ちる地下水。
    for(let x of [419,438,467,477,710]) {
      let y=-11,w=r(4,12);
      poly([x,y,x+w,y,x+w+4,314,x-7,314],vert(y,314,'#9ce7ff39','#74eeffb8','#b5ffff'));
      line(x,y,x-2,307,'#d7ffff99',.9);
      each(20,()=>oval(x+r(-18,19),r(302,320),r(6,28),r(1.3,9.1),'#bdfffeb1'))
    }
    halo(454,267,154,'#8afbfba6');
    for(let i=0;i<18;i++) {
      let x=r(0,1330),w=r(8,124);
      poly([x,0,x+w,0,x+w-64,363,x-119,362],vert(0,351,'#82caff46','#a4e6ff00'))
    }
    for(let x=-40;x<1250;x+=39){
      let s=1+cos((x+144)*.006)*.65+r(0,.35);
      at(x,-25,1,()=>{
        if(random()<.43)crystal(7,24,s*.88,r(-.2,.2),random()<.47);
        crag(0,0,s,near)
      },0,-1)
    }
    for(let i of [1,-1])at(i===1?0:1200,0,i,()=>{
      for(let j=0;j<6;j++)crag(j*68,328,4.4-j*.69,mid);
      for(let j=0;j<11;j++)crystal(90+j*27,332,1.8-j*.152,r(-.08,.47),j%3===1);
      for(let j=0;j<7;j++)crag(j*45,351,r(.53,.86),near);
      for(let j=0;j<18;j++)oval(r(0,371),r(349,373),r(9,48),r(.5,2.3),'#8af4ffac')
    },0,1);
    path('M0 383L212 348L455 374L713 363L986 371L1200 353V600H0Z',vert(348,600,'#64c3c8','#414d7d','#262052'),'#7ad4e9',3);
    for(let i=0;i<40;i++){
      let x=r(0,1200),y=r(389,600),w=r(31,108);
      poly([x-w,y,x+w*.25,y-w*.145,x+w,y,x+w*.44,y+w*.22,x-w*.49,y+w*.18],one(['#1d184526','#c0eafa19','#151e4421']),'#9be1ff38',1)
    }
    for(let i of [1,-1])at(i===1?0:1200,0,i,()=>{
      crag(16,414,1.9,near);crystal(24,451,1.75,.21,true);
      crystal(61,440,.8,.53);crag(31,478,.81,near);
      for(let j=0;j<6;j++)crystal(3+j*12,614,1.11-j*.16,r(-.3,.62),j%2===1);
      crag(53,636,1.05,near);crag(128,626,.49,near)
    },0,1);
    motes(33,383,132,'#b5fcff');shoal(614,228,.53,'#173b61ac')
  }
  function jelly(x,y,s) {
    at(x,y,s,()=>{
      halo(0,0,68,'#61fff27d');
      for(let j=-2;j<=2;j++){
        path('M'+j*7+' 0q-14 25 2 40t-3 44',null,j%2===0?'#c6fcf983':'#92fcff7f',j%2===0?1.8:4)
      }
      path('M-31 7Q-27 -31 0 -31Q27 -31 31 7Q24 16 16 6Q8 16 1 7Q-7 16 -15 6Q-23 14 -31 7',vert(-31,11,'#abfffde6','#80eaff78','#ecffffb9'),'#ccfcff',1);
      path('M-21 -16Q-8 -32 8 -25M-29 2Q1 -14 27 1',null,'#f7ffffab',2);
      star(17,-17,7,'#bbfff8')
    },-.22)
  }
  function ruin() {
    // 水面が空を覆い、雫が海へと昇ってゆく。
    night=true;ink='#181638';gold='#eac078';lit='#ffe492';
    box(0,0,1200,600,vert(0,430,'#0a2558','#213875','#594ca3','#be87b5','#6683b2'));
    motes(15,324,178,'#f2d8ff');
    const sea='M-20 -10H1210V174C1076 215 966 136 893 145C758 164 737 98 588 116C448 127 340 236 224 191C101 149 97 207 -20 199Z';
    path(sea,vert(0,202,'#161756','#115093','#138bbf','#53eee1'),'#95fff7',2);
    mask(sea,()=>{
      // 水紋。中央から遠ざかるほど目の細かくなる、光の網。
      for(let i=0;i<34;i++){
        let x=r(-123,1180),b=r(0,215);
        path('M'+x+' '+b+'q33 -38 111 -10t165 -6t72 -14',null,'#8ff7ff38',r(.7,4.7))
      }
      for(let i=0;i<63;i++){
        let x=r(-50,1200),v=r(7,203);
        oval(x,v,r(8,63),r(.8,3.6),'#73f9ff46',null,0,sin(x*.01)*.18)
      }
      for(let x of [27,82,189,230,488,666,739,959,1038,1067,1174]) {
        let a=r(4,33);
        poly([x,-12,x+a,-12,x+a+38,207,x-45,207],vert(0,201,'#9efaff00','#8bfffb33','#c4fff956'))
      }
      shoal(182,118,.91,'#1329659c');shoal(926,111,.87,'#143d7b94');
      shoal(657,36,.59,'#a8fbff8c');
      for(let i=0;i<84;i++) {
        let x=r(0,1200),y=r(8,156);
        dot(x,y,r(.9,4),null,'#9afaff66',1)
      }
    });
    for(let i=0;i<80;i++) {
      let x=r(0,1200),v=138+42*cos((x-90)*.006),h=r(19,117),a=r(.67,4);
      line(x,v,x,v+h,vert(v,v+h,'#8cffed00','#adfff96d'),a*.36);
      dot(x,v+h,a,'#c9faffbd');
      if(i%8===0)star(x,v+h,a*3,'#fff3c3')
    }
    jelly(221,146,.91);jelly(303,204,.45);jelly(878,141,.74);
    halo(495,153,203,'#a9fceeac');
    // 千年前の潮位計。山の時計塔と同じ文様。
    at(495,155,1,()=>{
      dot(0,0,101,'#2e4b8986',gold,1.5);dot(0,0,94,null,'#fff1bfa6',1.2);
      rotate(48,i=>line(0,-88,0,i%4===0?-74:-82,i%4===0?ivory:gold,i%4===0?2:1));
      rotate(12,()=>star(0,-101,4,ivory));
      moon(-6,4,60,'#ffe8af');star(16,-7,21,ivory);
      halo(-8,5,103,'#ffe09b94')
    });
    layer(.79,()=>{
      cloud(42,354,1.05);cloud(449,326,.83,true);cloud(785,353,1.27,true);cloud(981,332,.75)
    });
    // 遠い旧市街と、水の中に溶けた列柱。
    layer(.67,()=>{
      for(let i=0;i<7;i++) {
        let x=i*200-100;
        bridge(x,318+sin(i*3.7)*13,4,.498);
        turret(x,359,r(.23,.42),r(113,165),true)
      }
      for(let x of [346,375,406,605,637])column(x,401,.41,r(173,274))
    });
    box(0,267,1200,175,vert(267,423,'#dc89c900','#6b75b8','#426b9f'));
    water(379,62,'#4db7ca','#283d70','#c3deff');
    for(let i of [1,-1])at(i===1?0:1200,0,i,()=>{
      let [a,b,d,e]=masonry();
      column(260,415,.57,224);
      column(166,410,.72,i===1?405:285);
      path('M16 123Q83 36 143 118L176 112L187 80L147 41L75 29L-8 21Z',horiz(12,164,e,b,d),ink,3);
      path('M47 99Q96 49 147 116',null,gold,2);
      if(i<0){
        poly([132,210,159,191,204,190,183,147,201,133,173,113,185,87,140,55,122,73],vert(75,221,d,b,e),ink,2);
        path('M142 169L179 174L141 196L158 216',null,ink,2)
      }
      line(12,44,157,58,gold,3);
      column(34,436,1.52,292);
      let reef=['#172253','#1d3769','#28618b','#4089a4','#61b9cd'];
      bush(25,440,1.4,reef);bush(131,424,.87,reef);bush(195,409,.52,reef);
      halo(235,260,136,'#67d5ff4d')
    },0,1);
    floor(415,'cold');
    at(651,507,3.66,()=>{
      dot(0,0,128,null,'#ffc9808b',1.7);dot(0,0,132,null,'#ffd19091',1);
      roundel(0,0,1,'#86f4e590','#f9cc9691');
      rotate(24,()=>star(0,-117,4,'#80fefa7e'))
    },0,.69);
    for(let i=0;i<8;i++){
      let x=r(0,1200),v=r(410,540);
      path('M'+x+' '+v+'l-29 15l65 13l-56 26l36 48',null,'#1814359e',2);
      path('M'+x+' '+(v+2)+'l-29 15l65 13l-56 26l36 48',null,'#69d5e56e',1.2)
    }
    motes(273,410,73,'#bcfffb');
    halo(628,325,301,'#fecef52a')
  }
  window.paintLand=function(ctx,place,time='day'){
    c=ctx;c.save();c.lineCap='round';c.lineJoin='round';
    seed=2513;night=time==='night';dusk=time==='sunset';
    lit=palette('#386389','#ffde88','#ffdc89');
    ink=palette('#343459','#342047','#11183e');
    gold=palette('#f5b750','#fda650','#d9a25c');
    ivory=palette('#fff4bb','#ffefab','#fff2b2');
    try{
      ({gate,class:classroom,dorm,tower,arena,town,wood,cave,ruin}[place]||gate)();
      // 遠近をまとめる周辺光量と、暖色の薄い反射。
      const edge=stops(c.createRadialGradient(598,289,251,598,283,710),['#1f154700','#1f154710','#1f15475e']);
      box(0,0,1200,600,edge)
    }finally{c.restore();c=null}
  }
})();
