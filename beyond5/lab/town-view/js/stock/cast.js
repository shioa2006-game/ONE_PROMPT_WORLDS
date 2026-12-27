// 街道のキャンプ。小さな人物の足元は (16,30)、肖像は 64×64。
// 【town-view 用の改変】人物番号で分けていた図案を持ち物の印（traits）に置き換え、住民の見た目を足せるようにした。
// 0〜7 番の絵は本編と同じになる。
// 原型の people.js の描画筆と色階調を使い、開拓団と訪問客の図案を描き起こす。
const People = (() => {
  'use strict';
  const ink = '#312039', iris = '#26192d', snow = '#fffcef';
  const palette = s => s.split(' ').map(c => '#' + c);
  const gold = palette('88422d c57732 f6b947 ffe483 fff5be');
  const white = palette('725773 a798b1 d9ccd0 fff3df fffff9');
  const rust = palette('702139 af293e df4644 ff8252 ffc580');
  const teal = palette('194254 136169 1a9890 54c6a1 b6efbb');
  const navy = palette('272242 383567 425491 6084b2 97cbda');
  const skin = palette('9c4745 cf6757 e99673 ffcb94 ffdfad fff0cc');
  // 細い線をぼかさないよう、塗りも輪郭も整数座標でラスタライズ。
  function brush(ctx) {
    function box(c,x,y,w=1,h=1){
      ctx.fillStyle = c;
      ctx.fillRect(x,y,w,h);
    }
    function line(c,...xy){
      for(let i=0;i<xy.length-2;i+=2){
        const x=xy[i], y=xy[i+1], dx=xy[i+2]-x, dy=xy[i+3]-y;
        const n=Math.max(1,Math.abs(dx),Math.abs(dy));
        for(let k=0;k<=n;k++) box(c,x+Math.round(dx*k/n),y+Math.round(dy*k/n));
      }
    }
    function poly(c,...xy){
      let lo=Infinity, hi=-Infinity;
      xy.push(xy[0],xy[1]);
      for(let i=1;i<xy.length;i+=2){
        lo=Math.min(lo,xy[i]); hi=Math.max(hi,xy[i]);
      }
      for(let y=lo;y<hi;y++){
        const crosses=[];
        for(let i=0;i<xy.length-2;i+=2){
          const a=xy[i+1], b=xy[i+3];
          if((a>y)!==(b>y)) crosses.push(Math.round(xy[i]+(y-a)*(xy[i+2]-xy[i])/(b-a)));
        }
        crosses.sort((a,b)=>a-b);
        for(let i=0;i<crosses.length;i+=2) box(c,crosses[i],y,crosses[i+1]-crosses[i]+1);
      }
      line(c,...xy);
    }
    function part(c,...xy){
      poly(c,...xy);
      line(ink,...xy,xy[0],xy[1]);
    }
    function oval(c,x,y,w,h=w){
      for(let i=-h;i<=h;i++){
        const a=Math.round(w*Math.sqrt(1-(i/(h+.3))**2));
        box(c,x-a,y+i,2*a+1);
      }
    }
    function star(x,y,s=2,c=gold){
      poly(c[0],x,y-s-1,x+1,y-1,x+s+1,y,x+1,y+1,x,y+s+1,x-1,y+1,x-s-1,y,x-1,y-1);
      poly(c[2],x,y-s,x+1,y,x+s,y,x,y+1,x,y+s,x-1,y,x-s,y,x,y-1);
      line(c[3],x,y-s,x,y,x-s,y); box(snow,x,y);
    }
    function jewel(x,y,c,r=3){
      oval(ink,x,y,r+1,r+2); oval(gold[2],x,y,r,r+1);
      line(gold[4],x-r,y,x-1,y-r-1,x+1,y-r-1);
      oval(c[0],x,y,r-1,r); oval(c[2],x,y+1,r-1,r-1);
      box(c[4],x,y+r-1,1); box(snow,x-1,y-1);
    }
    return {box,line,poly,part,oval,star,jewel};
  }


  const green = palette('163d3e 1a6541 289451 6bc358 b8eb78');
  const blue = palette('242448 282f63 39589c 548dd2 95e3ff');
  const rose = palette('482147 692b55 aa3e73 e15a80 ffa598');
  const leather = palette('442634 642f2e 9c502a d47c39 ffb965');
  const orange = palette('5c2930 8f3931 cb6038 ff9d49 ffe38b');
  const tan = palette('682337 993734 c85c3c e78751 ffa96a ffd19b');
  const umber = palette('451e34 722838 984636 bd6845 e58b58 ffac77');
  // 髪・上着・虹彩・肌。肖像と歩行の両方で参照する。
  const cast = [
    ['25203f 353059 524979 7871a6 b7b9ec',blue,teal,skin],       // シオン
    ['522536 853635 b95330 e0833d ffbc68',green,green,skin],     // エルナ
    ['592335 872832 bb3d21 ea6023 ffa943',leather,gold,tan],    // バルド
    ['9c4f43 d78051 f8b650 ffdc87 fff5cc',white,teal,skin],      // ミルカ
    ['482539 673338 90503b ce8055 ffae60',teal,blue,tan],        // テオ
    ['392041 5f2f59 934069 c05a7b f59790',rose,teal,skin],      // リナ
    ['221e34 31213f 46304a 6b4756 976265',blue,gold,umber],     // ユール
    ['61506b 907e94 b9a7b9 e0d8d7 fffbea',orange,blue,tan]      // オルド
  ].map(([hair,coat,eye,face])=>[palette(hair),coat,eye,face]);
  // 図案の印。0〜7 は本編の8人。
  const traits=[
    {lock:0,cape:1,trim:1,lead:1},{lock:1,cape:1,strap:1,braid:1,bag:-8},{lock:2,dwarf:1,sleeve:navy},{lock:3,cat:1,sleeve:teal},
    {lock:4,strap:1,pack:1,hat:'straw',bag:-11},{lock:5,cape:1,collar:1,hood:1,sprig:1},{lock:6,collar:1,strap:1,hat:'feather',lute:1},
    {lock:7,old:1,cape:1,trim:1,collar:1,staff:1}
  ];
  const plum=palette('3a1f4c 5d3480 8450ad b07ad2 e6b8ef'), olive=palette('2f3527 4d5a30 77853c a6b04f dbdc85');
  const linen=palette('6b4a4a 9c7566 cfae8d ecd6b0 fff3d6'), wine=palette('3c1a33 641f3f 983150 c9566a f2978f');
  const slate=palette('26283f 3d4562 5c6a8c 8a9cb8 c6d6df'), sky=palette('23405f 2f6a94 459cc4 80cbe0 cbf1f0');
  const coats={rust,teal,navy,green,blue,rose,leather,orange,plum,olive,linen,wine,slate,sky,white,gold};
  const skins=[skin,tan,umber,palette('8c3f42 b85a4c d9826a f4b98e fbd3a8 fff0d6')];
  const hairs=['2a1f33 453049 6b4a62 94708a c4a3b4','4a2530 7a3a31 a8582f d58842 f4bd74','7d4a34 b37a3f dfa94f f7d47c fff0b8','3b2030 5c2f38 824838 ab6a4a d49a70',
    '54505f 837d8c b0a9b2 d8d2d2 f6f2ea','5a1f2c 8f2c2c c2442b e8743a ffae62','1f2140 30355e 47508a 6b7ab8 a4b4e2','70382e a45a38 cf8447 edb35f ffdf95','2e2a24 4b4334 6f624a 9a8a68 cbbd98','4b2747 77396a a75490 d17fb0 f2b3cf'].map(palette);

  // 17 列の頭頂・前髪。最下段の基準は眉。側面の生え際、後頭部、帽子は別に描く。
  const locks = [
    [
      '.......XX..XX....',
      '....XXX33XX2X....',
      '...X433332223XX..',
      '..X432233221223X.',
      '.X3224332221122X.',
      '.X23322122222221X',
      'X123221112122111X',
      'X11221.11.1221.1X',
      '.X121..1...1.....',
      '.X11.............'
    ],[
      '.....XXXXXX......',
      '...XX333332XX....',
      '..X3433222222X...',
      '.X343223332112X..',
      '.X2323322232212X.',
      'X12233221123321X.',
      'X1222211..112221X',
      'X12211......1121X',
      '.X11..........1X.',
      '.X1..............'
    ],[
      '....XX....XX.....',
      '...X33XXXX23XX...',
      '..X43333332223X..',
      '.X3334422322332X.',
      '.X2322221111122X.',
      '.X221111.....112X',
      'X221..........12X',
      'X21............1X',
      '.X1..............'
    ],[
      '.....XX.XXX......',
      '....X44X434XXX...',
      '...X4433333433X..',
      '..X433443333332X.',
      '..X333334333233X.',
      '.X3332233332133X.',
      '.X322123321..122X',
      '.X32..121.....12X',
      '.X2....1.......2X'
    ],[
      '......XXXXX......',
      '....XX33332XX....',
      '..XX333232233X...',
      '.X332222132223X..',
      '.X222321112322XX.',
      'X123221..112212X.',
      'X22211.....11121X',
      '.X21..........11X',
      '.X1..............'
    ],[
      '.....XXXXXXX.....',
      '...XX3332222XX...',
      '..X33323322222X..',
      '..X322333222122X.',
      '.X2222212332122X.',
      '.X2211..1122121X.',
      '.X21......11221X.',
      '.X1.........112X.'
    ],[
      '.....XXXXXXX.....',
      '..XXX3332222XXX..',
      '.X3323233222322X.',
      '.X2222212232232X.',
      'X321111.1221222XX',
      'X221......11.112X',
      'X21............2X',
      '.X1..............'
    ],[
      '.....XXXXX.......',
      '...XX44444XXX....',
      '..X4444433344X...',
      '.X443333223334X..',
      '.X4322211112233X.',
      '.X32.........123X',
      'X432..........123',
      'X32............2X'
    ],
    // 8 短髪　9 切りそろえ　10 巻き毛　11 分け髪　12 まとめ髪　13 逆立て
    [
      '.....XXXXXXX.....',
      '....X3333222XX...',
      '...X433322222XX..',
      '..X4332222222 2X.'.replace(' ',''),
      '..X332221122222X.',
      '.X22211111112222X',
      '.X21..........12X'
    ],[
      '.....XXXXXXX.....',
      '...XX3343332XX...',
      '..X334443333222X.',
      '.X3344333332222X.',
      '.X3333333332222X.',
      '.X3222222222212X.',
      'X322222222222212X',
      'X321..........12X',
      'X32............2X',
      'X31............1X',
      '.X..............X'
    ],[
      '....XX.XXX.XX....',
      '...X33X343X32X...',
      '..X3443333443 2X.'.replace(' ',''),
      '.X33433223343 2X.'.replace(' ',''),
      'X343322332233 32X'.replace(' ',''),
      'X332X3322X33222X.',
      'X3221221122122 2X'.replace(' ',''),
      'X22X.........X2X.',
      '.XX...........XX.'
    ],[
      '......XXXXX......',
      '....XX43333XX....',
      '...X44433X3322X..',
      '..X44433X333322X.',
      '.X4433 3X3333222X'.replace(' ',''),
      '.X333 2X22332222X'.replace(' ',''),
      'X3322X.....12222X',
      'X321.........122X',
      'X32............2X',
      'X31............1X'
    ],[
      '.....XXXXXXX.....',
      '...XX3334332XX...',
      '..X33443333222X..',
      '.X3344333332222X.',
      '.X3322221222222X.',
      '.X32211...112222X',
      '.X21..........12X',
      '.X1............1X'
    ],[
      '...X..XX.X..X....',
      '..X3XX43X3XX3X...',
      '..X334433333 2XX.'.replace(' ',''),
      '.XX33333332222X..',
      '.X3332322322222X.',
      'X3322221122222XX.',
      '.X211.1..1.1122X.',
      '.X1...........1X.'
    ]
  ].map(rows=>rows.map(r=>r.padEnd(17,'.').slice(0,17)));

  function frame(ctx,id,side,back,act,n) {
    const {box:b,line:l,poly:p,part:a,oval:o,star}=brush(ctx);
    const [h,c,e,s]=cast[id];
    const T=traits[id],{dwarf,cat,old}=T,ac=T.accent||rust;
    const walk=act==='walk', work=act==='work', wave=act==='greet', seated=act==='seated';
    const reach=[0,1,2,2,1,0,-1,-1][n], step=walk?[0,1,2,1,0,-1,-2,-1][n]:0;
    const sway=Math.sign(step), shift=side?1:0, r=dwarf?5:side?2:3;
    const rise=walk?Number(step===0):act==='idle'||seated?n%2:reach===2?1:0;
    const blink=(act==='idle'||seated)&&n>1||wave&&n===6;
    const sleeve=T.sleeve||c;
    // 足裏を固定し、歩幅と逆に腕を振る。
    if(!seated)for(const d of [-1,1]){
      const x=side?d*(walk?step:1):d*(dwarf?3:2), y=d*step>0?-2:0;
      const toe=x+(side||d>0?0:-2);
      b(ink,x-1,y-5,3,6);b(ink,toe-1,y-1,5,2);
      b(leather[2],x,y-3,1,3);b(leather[3],toe,y-1,2);
    }
    ctx.translate(0,rise);
    if(cat){
      const y=-8+(walk?sway:n%2);
      for(const [color,w] of [[ink,2],[h[3],1]]){
        for(let i=0;i<=8;i++)o(color,-2-i,-5+Math.round(Math.sin(i*.5)*2),w);
        o(color,-10,y,w);
      }
      b(h[4],-11,y-1,2,2);b(h[1],-8,-5,2,2);
    }
    if(T.cape){
      const x=side?-7-sway:-6;
      a(c[1],-4,-12,3,-12,5,-4,0,-3,x,-4,x+2,-7);
      p(c[2],-3,-10,0,-9,x+2,-5,x+3,-7);
      l(T.trim?gold[2]:c[3],x+1,-5,x+4,-4,0,-4);
    }
    function arm(d,x,y){
      const ox=side?0:d*r;
      for(let border of [true,false])for(let i=0;i<=5;i++){
        const u=Math.round(ox+(x-ox)*i/5),v=Math.round(-10+(y+10)*i/5);
        if(border)b(ink,u-2,v-2,5,5);
        else{b(sleeve[2],u-1,v-1,3,3);b(sleeve[3],u-1,v-1,2);b(sleeve[1],u-1,v+1,3)}
      }
      b(ink,x-2,y-1,4,3);b(gold[2],x-1,y-1,2);
      b(s[4],x-1,y,2);b(s[2],x+1,y);
    }
    if(T.long&&!back){
      const x=side?-2:0;
      a(h[1],x-7,-19,x+(side?3:7),-19,x+(side?2:8),-8,x+3,-6,x-4,-6,x-8,-8);
      l(h[2],x-6,-17,x-6,-8);if(!side)l(h[2],x+6,-17,x+6,-8);
    }
    if(!side)arm(-1,-r-1,-6-sway);
    // 腰帯と上着。背面にも固有の紋章と荷物を置く。
    b(ink,-r,-12,2*r+1,10);b(c[1],1-r,-11,2*r-1,8);
    b(c[2],1-r,-10,r+1,7);b(c[3],1-r,-10,1,6);
    if(!back||dwarf){
      b(leather[0],1-r,-6,2*r-1,2);b(gold[2],shift,-6,2,1);
      b(gold[4],shift,-6);
    }
    if(T.lead){
      if(!back)b(white[3],shift-1,-10,3,4);
      l(gold[2],-3,-10,shift,-8,3,-10);star(back?0:shift-1,back?-7:-9,1);
    }
    if(cat){
      b(white[3],-2,-9,5,6);b(snow,-2,-9,3,5);
      b(rust[1],-4,-12,8,4);b(rust[2],-4,-11,7,2);
      l(rust[3],-4,-11,-2,-10,1,-10);b(gold[3],2,-10);
      b(rust[2],-4,-9,2,2);b(rust[1],-5,-8,2,2);
    }
    if(T.collar)l(gold[3],-3,-10,0,-8,3,-10);
    if(T.strap){
      l(ink,-3,-6,2,-11);l(leather[3],-3,-7,2,-12);
    }
    // 前掛けと裾の長い服
    if(T.dress&&!seated){
      const w=side?1:0;
      a(c[1],-r-1,-6,r+1,-6,r+3-w,-1,-r-3+w,-1);p(c[2],-r,-5,0,-5,1,-2,-r-1+w,-2);l(c[3],-r,-5,-r-1+w,-2);l(ac[2],-r-1+w,-2,r+1-w,-2);
    }
    if(T.apron&&!back){
      b(white[2],shift-2,-9,5,seated?6:8);b(white[3],shift-2,-9,4,seated?6:7);b(snow,shift-2,-9,2,4);b(white[1],shift-3,-6,7);
    }else if(T.apron){b(white[3],-r,-6,2*r+1);b(white[2],-1,-6,3,3)}
    if(T.vest){b(ac[1],1-r,-11,2,8);b(ac[2],1-r,-11,1,7);if(!side){b(ac[1],r-1,-11,2,8)}}
    if(T.pack&&(side||back)){
      const x=side?-7:-4;
      b(ink,x,-14,9,11);b(leather[2],x+1,-13,7,9);
      b(leather[3],x+1,-11,6,4);b(gold[3],x+1,-8,5);
      b(ink,x+3,-8,2,2);b(gold[3],x+3,-8);
    }
    if(!wave&&!work&&!seated)arm(1,side?-step:r+2,-6+sway);
    ctx.save();
    ctx.translate(side&&work&&reach>0?1:0,dwarf?2:old?1:0);
    // 目と前髪。横顔は視線を進行方向へ寄せる。
    if(T.hood){
      o(ink,0,-17,9,9);o(c[1],0,-17,8,8);
      o(c[2],-1,-18,7,7);o(c[3],-2,-19,6,5);
    }
    o(ink,0,-17,dwarf?8:7,7);o(h[0],0,-17,dwarf?7:6,6);
    if(!back){
      const x=side?3:0;
      o(s[2],x,-16,side?4:6,5);o(s[4],x+1,-15,side?3:5,4);
      b(s[3],x-3,-11,6);
      if(!cat){
        o(ink,side?-2:-6,-15,1,2);
        b(s[3],side?-2:-6,-16,2,3);b(s[1],side?-2:-6,-15);
      }
      for(const eye of side?[4]:[-3,3]){
        if(blink)b(iris,eye-1,-15,3);
        else{
          b(snow,eye-1,-16,2,2);b(iris,eye,-16,2,2);
          b(e[2],eye,-14,2);b(ink,eye-1,-16,3);b(snow,eye,-16);
          if(dwarf||old)b(h[1],eye-1,-18,4,2);
        }
        b(s[2],eye-1,-13,2);
      }
      b(s[1],side?6:0,-12,2);
      if(side){
        o(h[0],-3,-18,4,4);o(h[1],-3,-18,3,4);
        b(h[2],-6,-19,2,4);b(h[3],-5,-18);b(s[2],-1,-16,2,3);
      }
    }else{
      o(h[1],0,-17,6,6);o(h[2],-1,-19,5,4);
      for(const d of [-4,-2,1,4])l(h[0],d,-16,d+1,-13);
    }
    if(cat){
      for(const d of [-1,1]){
        a(h[3],d*8,-18,d*8,-26,d*7,-27,d*1,-22,d*3,-20);
        l(h[4],d*7,-25,d*6,-21);
        if(!back)p('#f98b76',d*6,-24,d*4,-21,d*7,-21);
      }
    }
    if(!back||!T.hood){
      const rows=locks[T.lock];
      for(let j=0;j<(back?5:rows.length);j++){
        for(let i=0;i<17;i++){
          const key=rows[j][i];
          if(key==='.'||!key)continue;
          const x=i-8;
          if(side&&j>5&&x>0&&x<6)continue;
          b(key==='X'?ink:h[+key],x,j-24);
        }
      }
    }
    if(dwarf&&!back){
      // 赤茶のひげを脇へ広げ、中央に三つ編みと留め輪。
      a(h[1],-6,-15,-3,-13,2,-13,6,-15,6,-9,2,-6,-3,-7,-6,-11);
      l(h[3],-5,-13,-3,-10,-3,-12,0,-9,3,-10,5,-13);
      b(h[3],-3,-10,2,3);b(h[2],3,-10,2,3);
      if(!side){l(h[4],-5,-18,-2,-17);l(h[4],5,-18,2,-17)}
      b(h[2],shift-1,-9,3,3);b(gold[3],shift-1,-7,3);
      o(s[1],shift+1,-14,2,1);b(s[4],shift,-15,2);
      l(h[4],shift,-13,shift-2,-12,-5,-12);
      b(ink,shift-1,-11,3);b(white[3],shift,-11,2);
    }
    if(old&&!back){
      a(h[2],-5,-14,-1,-12,5,-14,4,-9,1,-7,-1,-8);
      b(h[4],-2,-12,5,2);b(ink,shift,-12,2);b(h[3],shift,-9);
      l(gold[2],-4,-15,-2,-14,2,-14,5,-15);
    }
    if(T.hat){
      const straw=T.hat==='straw',hat=straw?gold:c;
      o(ink,0,-22,8,4);o(hat[2],0,-22,7,3);
      b(hat[3],-5,-24,7);b(hat[4],-4,-24,3);
      b(T.accent?ac[2]:straw?rust[1]:teal[2],-7,-22,14,2);
      o(ink,0,-20,10,2);o(hat[2],0,-20,9,1);b(hat[4],-8,-20,10);
      if(straw){
        if(id===4)star(-5,-21,1,teal);
      }else if(T.hat==='feather'){
        a(rust[2],-6,-22,-11,-25,-11,-28,-7,-26,-5,-22);
        l(rust[4],-10,-27,-6,-22);b(gold[3],-6,-22,2);
      }
    }
    if(T.scarf){
      a(ac[1],-7,-18,-7,-21,-4,-25,1,-26,5,-24,7,-21,7,-19,2,-21,-3,-21);
      p(ac[2],-6,-20,-3,-24,2,-24,5,-22,1,-22,-3,-22);l(ac[4],-4,-23,0,-24);
      if(side){a(ac[1],-2,-20,-7,-21,-8,-17,-7,-12,-4,-12,-3,-16);l(ac[2],-6,-20,-6,-14)}
      else if(back){a(ac[1],-7,-20,-6,-15,-1,-11,1,-11,6,-15,7,-20);p(ac[2],-5,-19,-4,-15,0,-13,1,-19);l(ac[3],-5,-20,3,-20)}
    }
    if(T.cap){
      a(ac[1],-7,-20,-7,-23,-3,-26,4,-26,7,-23,side?10:8,-20);p(ac[2],-6,-22,-3,-25,3,-25,5,-22);l(ac[3],-4,-24,1,-25);
    }
    if(T.bun){
      const x=side?-4:0,y=side?-24:-26;o(ink,x,y,4,3);o(h[1],x,y,3,2);o(h[2],x-1,y,2,1);b(h[3],x-1,y-1,2);if(!side)b(ac[2],x-2,-24,5);
    }
    if(T.pony){
      const n=side||back?7:4,x=j=>side?-7-[0,1,2,2,2,1,1][j]-(j>3?sway:0):back?(j>3?sway:0):7,y=j=>side||back?-21+2*j:-15+2*j;
      for(let j=0;j<n;j++)o(ink,x(j),y(j),j===n-1?1:2);
      for(let j=0;j<n;j++){o(h[2],x(j),y(j),j===n-1?0:1);b(h[3],x(j)-1,y(j)-1)}
      if(side||back)b(ac[3],x(0)-1,y(0)-1,3,2);
    }
    if(T.long&&back){
      a(h[1],-7,-17,7,-17,5,-12,5,-8,2,-6,-2,-6,-5,-8,-5,-12);p(h[2],-6,-18,2,-18,1,-9,-2,-7,-4,-9,-4,-12);l(h[3],-5,-18,-4,-14,-4,-10);l(h[0],3,-15,3,-9);l(h[0],-1,-13,-1,-8);
    }
    if(T.beard&&!back){
      a(h[1],-5,-13,5,-13,4,-9,0,-7,-4,-9);b(h[2],-4,-12,8,2);b(h[3],-3,-12,3);b(s[1],shift,-12,2);
    }
    if(T.braid){
      const x=side?-7:back?3:-6;
      o(ink,x,-19,3,4);o(h[1],x,-19,2,3);b(h[3],x-1,-21,2,2);
      for(let j=0;j<4;j++){
        const u=x-(j%2)+sway,v=-15+2*j;
        o(ink,u,v,2);o(h[2],u,v,1);b(h[4],u-1,v-1);
      }
      star(x,-18,1);b(green[3],x-1+sway,-8,3);
    }
    if(T.hood){
      a(c[2],-8,-15,-8,-21,-5,-24,0,-26,5,-24,8,-21,8,-15,6,-18,3,-22,0,-23,-5,-20);
      if(back)o(c[2],0,-17,7,6);
      l(c[4],-8,-17,-6,-22,-1,-25);star(-6,-17,2);
    }
    // 斜め後ろでは手前の耳と頬だけをのぞかせ、後頭部に沿った房と頭巾の折り目を描く。
    if(side&&back&&!T.long){
      if(T.hood){
        l(c[1],-6,-13,-2,-11,3,-12,6,-16,7,-20);
        l(c[3],-5,-18,-4,-20,0,-22,4,-21);
        l(c[3],-4,-14,-1,-15,3,-18);
        b(c[4],-3,-20,2);b(c[4],-5,-16,2);
      }else{
        l(h[0],-6,-15,-4,-13,0,-11,4,-12,5,-16);
        l(h[3],-5,-17,-3,-16,0,-16);b(h[4],-4,-17,2);
        l(h[2],-3,-15,1,-14,4,-16);
        b(s[1],4,-16,2,3);b(s[3],4,-16,2,2);
      }
      b(ink,7,-17,1,4);b(ink,6,-13,1,2);
      b(s[2],6,-16,1,3);b(s[4],6,-16);
      if(old)b(h[4],5,-13,2,2);
    }
    if(id===0)b(h[3],-5,-20,2);
    if(cat&&!back){b(rust[1],-6,-18,3,2);b(gold[3],-5,-18)}
    ctx.restore();
    if(T.bag){
      const x=side?-9:-8,y=T.bag;
      b(ink,x,y,6,6);b(leather[2],x+1,y+1,4,4);
      b(y<-8?gold[3]:leather[4],x+1,y+1,4,2);b(gold[3],x+2,y+3);
      if(y===-8)b(white[3],x+1,y-1,4,2);
      else {b(ink,x,y-2,6,3);b(orange[2],x+1,y-1,4);b(white[3],x+1,y-1);}
    }
    if(T.lead&&!side)star(-1,-8,2);
    if(T.sprig){
      l(green[1],-5,-6,-8,-11);b(green[2],-9,-10,3,2);
      b(green[4],-7,-11,2);b(gold[3],-8,-8);
    }
    if(T.lute&&!back){
      o(ink,-5,-7,3,3);o(leather[3],-5,-7,2,2);
      l(gold[1],-5,-7,-9,-12);b(leather[1],-5,-8,1,2);
      b(gold[4],-6,-6,2);
    }
    if(T.staff&&!seated){
      l(ink,7,-16,8,0);l(leather[3],8,-15,9,-1);
      o(ink,7,-16,2);o(gold[2],7,-16,1);b(snow,7,-17);
    }

    if(wave){
      arm(1,8+reach,-13-Math.abs(reach));
      b(s[4],8+reach,-15-Math.abs(reach),2,2);
    }else if(act==='eat'||act==='serve'){
      const x=act==='serve'?7+reach:shift+3,y=act==='serve'?-8:-10-reach;
      arm(1,x-1,y+2);o(ink,x,y,4,2);b(white[2],x-2,y,5,2);
      b(snow,x-3,y-1,7);b(orange[3],x-2,y-1,5);b(green[1],x+1,y-1);
      b(snow,x+1,y-3-(n%3));b(snow,x-1,y-4-((n+1)%3));
    }else if(act==='chop'||act==='mine'){
      // 斧とつるはし。振りかぶって、振り下ろす。刃が当たる瞬間に木屑や石片が飛ぶ。
      const lift=[3,3,2,0,-2,-3,0,2][n],hx=6,hy=-10+(lift>0?-1:1);
      const tx=hx+4+(lift<0?3:0),ty=hy-3-lift*2;
      arm(1,hx,hy);
      l(ink,hx,hy+1,tx,ty);l(leather[3],hx,hy,tx,ty-1);
      if(act==='chop'){b(ink,tx-1,ty-3,4,5);b(snow,tx,ty-2,2,3);b(white[3],tx+1,ty-2)}
      else{l(ink,tx-3,ty,tx+3,ty-2);l(snow,tx-2,ty-1,tx+2,ty-2)}
      if(n===4||n===5){
        const c=act==='chop'?gold[3]:snow;
        b(c,tx+3,ty+2);b(c,tx+5,ty);b(leather[4],tx+2,ty-2)
      }
    }else if(act==='gather'){
      // 片手に籠、もう片手で足元の野花を摘む。
      const y=-5+(n%4<2?0:1);
      arm(1,7,y);b(s[4],6,y+1,2,2);
      o(ink,-7,-7,4,3);b(leather[3],-10,-8,7,3);b(leather[4],-10,-8,7,1);
      b(orange[3],-9,-10,2,2);b(gold[3],-7,-11,2,2);b(green[2],-5,-10,2,1);
    }else if(work){
      // シオンの地図、エルナの羽根ペン、バルドの木槌、ミルカのお玉。
      const x=side?5:1;
      if(id===0||id===1){
        arm(1,x+3,-8+reach);
        a(leather[1],x-5,-10,x,-9,x+4,-11,x+5,-5,x,-4,x-5,-5);
        b(gold[4],x-4,-9,4,4);b(snow,x,-9,4,4);
        b(leather[3],x-3,-8,2);b(leather[3],x+1,-7,3);
        if(id===1){
          const u=x+2+reach;
          l(ink,u,-7,u+4,-14);b(teal[1],u+2,-13,3,3);b(teal[4],u+3,-14,2,3);
        }else l(teal[2],x-3,-7,x,-6,x+2,-8);
      }else if(dwarf){
        const u=8+reach,v=-10+reach*2;
        arm(1,6,-7+reach);
        b(ink,0,-6,14,4);b(leather[3],1,-5,12,2);b(gold[3],1,-5,10);
        l(ink,5,-5,u,v);l(leather[3],6,-5,u+1,v);
        b(ink,u-2,v-2,6,4);b(leather[2],u-1,v-1,4,2);b(gold[3],u-1,v-1,3);
        if(reach===2){b(gold[3],13,-8);b(gold[3],8,-9)}
      }else if(cat){
        // 鍋の脇で仕事中の足元から、スープの表面まで横 13、奥へ 16。
        const y=-11+Math.round(Math.sin(n*.785)),u=13+Math.sign(reach),v=-16+Math.round(Math.cos(n*.785))-rise;
        arm(1,8,y);
        l(ink,7,y+2,u-1,v);l(ink,9,y+2,u+1,v);
        l(leather[3],8,y+2,u,v);
        o(ink,u,v,1,1);b(gold[2],u-1,v,3);b(gold[4],u-1,v-1);
        b(s[4],7,y,3);b(s[2],8,y+1,2);
      }else{
        arm(1,x+3,-8+reach);o(ink,x+2,-8+reach,3,2);b(gold[2],x,-8+reach,5);b(gold[4],x+1,-9+reach,3);
      }
    }
  }


  // 会話用の原画。表情は通常・まばたき・笑顔の 3 種類。
  function bust(ctx,id,mood){
    const {box:b,line:l,poly:p,part:a,oval:o,star,jewel}=brush(ctx);
    const [h,c,e,s]=cast[id], smile=mood===2;
    const dwarf=id===2,cat=id===3,old=id===7,hat=id===4||id===6;
    const cape=dwarf?navy:cat?teal:c;
    if(id===1||cat||id===5){
      a(h[0],10,21,47,20,52,36,56,47,51,45,57,55,47,61,4,59,10,52,5,49,9,43,7,43);
      p(h[2],10,28,20,36,11,46,13,47,8,50,12,43,9,44);
      p(h[1],45,29,50,36,49,41,54,52,47,46,42,50);
      l(h[3],48,36,49,44,52,47);
    }
    if(id===5){
      o(ink,30,27,28,26);o(c[1],30,27,27,25);o(c[2],29,26,25,24);
      o(c[0],32,31,22,21);
    }
    // 肩の布、襟、首元の小物。
    a(cape[1],0,65,4,56,13,51,24,46,40,45,57,53,64,63,64,65);
    p(cape[2],1,64,7,55,24,50,38,53,45,65);
    p(cape[3],4,61,8,55,22,51,17,56,25,56,15,59,17,63);
    l(cape[4],5,59,9,55,20,52);
    a(s[2],24,39,42,40,40,50,37,56,30,55,23,49);
    p(s[4],28,45,37,48,39,50,35,54,30,52);
    if(id===0){
      a(white[3],21,47,35,54,44,48,49,54,40,65,32,65,25,56);
      l(white[1],23,49,31,57,35,54,40,57,46,51);
      a(c[2],2,56,9,45,10,39,19,44,33,55,38,65,2,65,9,57);
      p(c[3],5,55,11,46,12,42,28,55,15,51,18,54,30,57,15,58);
      l(c[4],8,53,12,46,19,50);
      l(gold[2],4,56,14,53,28,56,36,64);l(gold[4],6,55,14,52,22,54);
      a(c[1],40,64,46,50,55,40,55,50,60,51,58,57,51,65);
      l(gold[2],55,45,47,56,43,65);
      l(gold[2],25,57,35,61,42,61,50,56);
      star(23,56,6);jewel(23,56,teal,2);
    }else if(id===1){
      a(white[3],19,48,28,45,35,51,42,46,48,50,44,59,37,55,30,58);
      l(white[1],23,51,27,54,35,52,43,55);
      a(green[2],7,53,14,43,27,49,38,60,46,48,51,44,59,56,48,55,42,65,23,65,26,61);
      p(green[3],11,52,15,46,26,51,36,60,24,57);
      l(gold[3],11,52,23,56,37,63,49,53,55,54);
      jewel(37,57,green,3);
      a(leather[2],46,65,53,52,58,54,52,65);l(gold[2],51,59,55,61);
    }else if(dwarf){
      for(const x of [9,44]){
        a(leather[2],x,55,x+6,52,x+11,65,x+4,65);
        l(leather[4],x+1,55,x+5,64);b(gold[3],x+5,58,2,2);
      }
    }else if(cat){
      a(white[3],10,56,18,51,28,58,44,58,49,52,54,54,50,64,21,65);
      p(snow,14,55,18,53,26,60,44,60,48,57,46,64,24,64);
      a(rust[1],15,43,25,47,41,48,50,43,51,51,45,56,30,58,22,55,19,63,9,64,14,54);
      p(rust[2],16,46,25,49,44,49,49,46,46,53,32,56,21,52,12,61,17,52);
      l(rust[3],17,48,27,52,41,53);l(rust[4],14,58,18,53,23,52);
      jewel(21,52,gold,3);
    }else{
      const accent=id===4?orange:id===5?rose:id===6?teal:orange;
      a(accent[1],5,46,15,42,28,51,40,53,51,44,55,48,48,57,44,65,34,61,23,58,8,57);
      p(accent[2],8,46,15,45,23,51,42,56,51,48,46,56,41,62,26,56,13,54);
      l(accent[3],11,47,21,54,38,58,44,57);
      l(accent[4],8,49,16,54,27,56);
      if(id===4){
        a(leather[2],5,65,10,53,16,55,12,65);
        l(leather[4],11,55,7,64);b(gold[3],10,58,3,2);
      }
      jewel(31,57,id===4?teal:id===5?gold:rust,3);
    }

    // 肌の境界に一段濃い影を置き、頬と鼻梁に暖色を残す。
    o(ink,31,25,21,20);o(h[0],31,25,20,19);
    a(s[3],13,25,21,12,42,12,50,22,49,29,50,36,47,42,40,47,34,48,26,45,19,39,15,32);
    p(s[2],14,25,27,18,48,21,49,29,41,24,38,29,34,26,24,32,21,37,27,44,18,37);
    p(s[4],21,32,30,25,41,25,48,29,48,36,45,42,36,47,30,45,24,40);
    p(s[5],28,35,34,28,38,30,42,39,38,43,32,43);
    if(!cat){
      a(s[3],20,32,15,28,12,30,12,35,17,39,22,39);
      l(s[1],14,34,14,31,17,32,19,36);
      l(s[4],15,35,17,34,17,36,20,37);
    }
    const narrow=dwarf||old, lash=cat||id===1||id===5;
    function eye(x,far){
      const y=narrow?30:31,d=far?-1:1,w=far?6:8,v=narrow?4:lash?6:5;
      const u=dx=>x+dx*d;
      const brow=narrow?h[2]:h[0];
      l(brow,u(0),y-5,u(3),y-7,u(w),smile?y-6:y-4);
      if(narrow){l(brow,u(-1),y-4,u(2),y-6,u(w),y-3);l(h[4],u(-1),y-6,u(2),y-7,u(w),y-5)}
      if(mood){
        const dy=smile?-1:2;
        l(iris,u(-1),y+2,u(2),y+dy,u(w-2),y+dy,u(w),y+2);
        l(iris,u(0),y+3,u(2),y+dy+1,u(w-2),y+dy+1,u(w),y+2);
        return;
      }
      b(snow,Math.min(x,u(w)),y,w+1,v);
      b(snow,Math.min(u(1),u(w-1)),y+v,w-1);
      const cx=far?x-3:x+5,r=far?1:2;
      b(e[0],cx-r,y,2*r+1,v+1);b(e[2],cx-r,y+v-2,2*r+1,2);
      b(e[3],cx-r+1,y+v-1,2*r-1,2);b(e[4],cx,y+v);
      b(iris,cx-1,y,2,v-1);
      l(iris,u(-1),y-1,u(1),y-2,u(w-3),y-2,u(w),y);
      l(iris,u(0),y+2,u(1),y-1,u(w-2),y-1,u(w),y);
      b(iris,x,y-1,2,2);
      if(lash)l(iris,u(-2),y-3,u(1),y,u(w-2),y-1);
      b(snow,cx-1,y,2,narrow?1:2);b(e[4],cx+r,y+v-2);
      l(s[1],u(1),y+v,u(3),y+v+1);
    }
    eye(22,false);eye(47,true);
    for(const x of [24,45]){
      b(s[2],x-2,38,5,2);b(smile?'#ff7765':s[1],x-1,38);b(s[1],x+1,38);
      if(id===4||id===1){b(s[0],x-2,37);b(s[1],x+2,40)}
    }
    l(s[2],37,35,39,37,37,38);b(s[5],37,36);b(s[1],38,38);
    if(smile){
      p(s[0],31,40,35,41,41,40,39,44,35,45,33,44);
      b(snow,33,41,7);b(rust[3],34,43,5);b('#ffa598',35,44,3);
    }else if(cat)l(s[0],32,41,34,42,36,41,38,42,40,41);
    else{
      l(s[0],32,41,35,42,39,42,41,id===0?41:40);b(s[3],34,43,4);
    }

    if(narrow){
      b(iris,33,43,7,2);b(smile?snow:rust[2],34,43,5);
      if(smile)b(rust[3],35,45,3);
    }

    // 額にかかる毛束は分け目から一房ずつ。外套の襟と同じ色の反射光。
    function lock(x,y,z,w,dx){
      const d=z>x?1:-1,t=Math.round((x+z)/2)+dx,v=Math.round((y+w)/2);
      p(h[0],x-4,y,t-4,v,z,w,t+5,v-2,x+4,y-2);
      p(h[1],x-3,y,t-3,v,z,w-2,t+4,v-2,x+3,y-2);
      p(h[2],x-3,y,t-3,v,z-d,w-6,t+1,v+1,x+3,y-1);
      l(h[3],x-2,y,t-2,v-1,t,v+1);
      b(h[4],t-3,v-2,3);
    }
    if(dwarf||old){
      a(h[1],11,27,8,35,11,43,8,47,13,47,17,56,21,54,26,60,32,57,37,63,43,57,48,57,51,50,55,48,53,42,52,33,48,38,40,40,32,41,23,38,17,32);
      p(h[2],12,34,17,37,29,44,27,56,22,50,20,54,15,43,11,44);
      p(h[2],30,45,39,45,50,39,48,51,46,48,39,59);
      l(h[3],14,39,17,44,19,43,24,51,25,48);
      l(h[3],31,48,36,57,37,53,40,55,46,47);
      l(h[4],34,49,37,54);l(h[4],16,42,18,44);
      o(ink,36,43,6,3);b(smile?snow:h[0],32,42,9,2);b(rust[3],34,45,5);
      for(const d of [-1,1]){
        const u=j=>36+d*j;
        a(h[2],36,38,u(8),37,u(13),41,u(16),39,u(14),44,u(10),46,u(3),43,36,40);
        l(h[3],u(1),40,u(5),39,u(11),43,u(14),42);
        l(h[4],u(2),39,u(7),39);
      }
      o(s[1],36,36,5,3);o(s[3],36,35,4,2);b(s[5],33,34,4);
      if(old){
        for(const x of [26,44]){
          for(let i=0;i<32;i++)b(gold[2],x+Math.round(6*Math.cos(.196*i)),32+Math.round(5*Math.sin(.196*i)));
          b(snow,x-5,31,2);
        }
        l(gold[2],32,32,35,31,38,32);l(gold[2],14,30,20,32);
      }else{
        b(leather[0],28,54,11,4);b(gold[2],29,54,9,3);b(gold[4],30,54,6);b(leather[1],33,55);
      }
    }

    a(h[1],10,31,8,22,12,12,19,8,27,5,38,6,47,10,52,17,53,26,48,23,42,19,33,19,21,23,18,30,15,27,13,30);
    p(h[2],10,24,13,14,23,9,32,6,43,9,48,13,50,20,39,16,24,17,14,25);
    p(h[3],13,17,16,12,25,9,30,9,21,13,17,18,18,15);
    l(h[4],15,15,18,12,22,11);
    if(id===0){
      a(h[2],10,21,6,18,11,16,16,10,13,7,22,8,29,3,37,5,46,3,42,8,48,11,53,10,51,14,55,19,53,24,37,15,17,19);
      p(h[3],14,15,19,11,24,11,28,7,35,6,30,10,24,12);
      l(h[4],16,14,23,11,26,11);
      lock(39,12,54,31,3);lock(36,11,43,25,-1);
      lock(32,11,32,28,-4);lock(25,12,17,31,-2);lock(17,14,9,27,-2);
      p(h[2],19,14,28,9,38,10,43,15,35,13,32,15,27,13,25,16);
      l(h[3],28,10,35,9,40,12);
      b(h[4],28,10,3);b(h[4],15,20,2);
    }else if(id===1){
      lock(35,12,17,31,-4);lock(26,11,12,27,-3);
      lock(39,10,51,33,5);lock(33,12,45,24,-2);
      o(ink,12,18,9,10);o(h[1],12,18,8,9);o(h[2],10,17,6,7);
      l(h[3],5,18,8,13,13,11,17,13);l(h[4],6,17,9,13,12,13);
      for(let j=0;j<5;j++){
        const x=11+(j%2)*2,y=29+j*6;
        a(h[1],x-5,y-4,x+3,y-4,x+5,y+2,x+1,y+6,x-5,y+2);
        p(h[2],x-4,y-3,x+1,y-3,x+4,y+1,x+1,y+3,x-3,y+1);
        l(h[4],x-3,y-2,x,y-1,x+2,y+1);
      }
      jewel(12,56,green,3);star(11,23,5);star(16,19,2);
      // 帳簿からのぞく書類と羽根ペン。
      a(leather[2],46,65,45,54,59,51,61,65);
      b(gold[2],48,55,9);b(gold[4],48,56,5);
      l(ink,50,63,59,43);l(gold[3],51,63,60,43);
      a(teal[2],54,54,55,47,61,40,63,46,62,50,57,54);
      l(teal[4],54,55,61,43);b(snow,57,46,2);
    }else if(cat){
      for(const d of [-1,1]){
        const u=j=>31+d*j;
        a(h[3],u(10),11,u(19),2,u(23),1,u(25),16,u(21),24,u(19),18);
        p(h[4],u(14),11,u(21),3,u(23),16,u(20),21,u(20),15);
        p('#ef8065',u(16),11,u(21),5,u(22),17);
        l('#ffae87',u(19),11,u(21),9,u(21),15);
      }
      lock(29,11,19,32,-4);lock(33,12,33,26,2);
      lock(37,11,50,30,3);lock(20,14,9,34,-4);
      a(rust[2],13,21,6,18,7,26,13,25,18,28,20,19);
      l(rust[3],8,20,11,22,16,22,19,20);
      star(13,23,3);
      for(const d of [-1,1])l(s[1],35+d*10,40,35+d*14,41);
      // 木のお玉。
      a(leather[2],48,65,54,51,57,51,52,65);
      o(ink,56,48,6,7);o(leather[3],56,48,5,6);o(leather[1],57,48,4,5);
      l(gold[3],51,48,53,44,56,42);b(gold[3],53,55);
    }else if(hat){
      lock(22,12,17,33,-3);lock(32,12,25,26,-1);lock(38,12,50,28,4);
      const rim=id===4?gold:c, band=id===4?rust:teal;
      a(rim[2],9,22,9,13,15,6,24,3,38,4,49,8,53,14,54,19);
      p(rim[3],12,14,17,7,27,4,40,6,48,10,39,9,30,12,22,11);
      l(rim[4],15,11,22,6,30,6);
      a(band[1],9,13,20,15,40,14,52,11,53,16,40,20,20,20,8,18);
      l(band[3],10,14,18,16,35,16,49,13);
      a(rim[1],3,14,13,18,29,19,49,16,59,13,60,17,54,21,42,23,21,24,6,22,2,19);
      p(rim[2],4,16,17,19,29,20,48,17,58,15,54,19,41,21,18,23,5,20);
      l(rim[4],5,17,15,20,27,21,38,20);
      if(id===4){
        if(!smile){
          l(s[0],30,41,35,42,40,42,42,40);
          b(snow,34,42,5);l(s[0],34,43,38,43,40,42);
        }
        jewel(14,16,teal,4);star(18,10,2);
        a(leather[2],2,58,5,45,14,41,19,44,20,64,4,65);
        b(leather[3],4,48,14,9);l(gold[2],6,59,15,56);
        o(ink,11,45,9,5);o(gold[3],11,45,8,4);
        b(rust[1],8,41,3,9);b(rust[3],8,42,2,3);b(gold[4],11,42,6);
      }else{
        a(rust[2],16,17,6,12,2,2,9,4,16,10);
        p(rust[3],4,4,9,6,14,13,7,10);l(gold[4],5,5,16,17);
        jewel(16,17,gold,2);star(15,41,2);
        // 肩越しの弦楽器の棹。
        a(leather[1],43,65,54,46,59,49,51,65);
        l(gold[3],45,64,55,47);l(leather[4],49,64,57,49);
        a(leather[2],53,47,56,41,62,44,60,50);
        for(let j=0;j<3;j++)b(gold[3],55-j,42+2*j,3);
      }
    }else if(id===5){
      lock(32,14,18,32,-6);lock(29,12,40,27,3);lock(41,14,50,37,2);
      a(c[2],4,34,4,20,12,10,23,4,32,2,45,6,55,17,57,36,55,41,50,24,42,17,34,13,21,17,13,25,11,37);
      p(c[3],5,27,8,18,17,10,30,4,39,6,27,7,17,14,11,19);
      l(c[4],7,20,11,15,21,9);l(gold[2],11,31,18,18,34,12,44,17,52,27);
      star(11,29,5);jewel(11,29,green,2);
      // 薬草を束ねて旅をする。
      a(green[1],50,65,43,57,45,53,52,57,55,44,58,50,55,58,63,52,62,58,55,65);
      p(green[3],46,56,53,60,55,48,56,54,53,61,60,56,54,63);
      l(green[4],52,62,54,56);star(57,51,2);star(47,54,2);
      l(c[3],12,41,17,49,24,53);
    }else{
      lock(22,12,13,30,-3);lock(42,12,52,30,4);
      p(h[3],16,14,27,8,39,9,45,14,38,11,30,13,27,12,23,15);
      l(h[4],18,13,28,9,36,10);l(h[0],23,20,36,19,44,21);
      if(dwarf){
        a(navy[1],9,17,21,16,42,14,51,16,52,20,39,18,21,20,9,21);
        l(navy[3],10,18,30,16,45,16);b(gold[3],13,17,3,3);
        a(leather[2],46,65,53,48,57,50,51,65);
        a(leather[2],46,49,49,42,63,47,60,55);
        p(leather[3],47,48,50,44,61,48,59,52);l(gold[3],49,44,61,48);
        l(leather[0],51,50,54,45,56,46,54,51);
      }else{
        o(ink,8,48,6);o(gold[2],8,48,5);o(orange[1],8,48,3);
        l(gold[4],5,46,8,44,11,46);
        b(leather[0],6,53,4,11);b(leather[3],7,53,2,11);
      }
    }
  }

  // 方向と動作ごとに必要になったコマを一度だけ描く。
  const frames=new Map(), faces=new Map();
  function canvas(w){
    const img=document.createElement('canvas');img.width=img.height=w;return img;
  }
  function draw(ctx,id,t=0,dir='down',act='idle'){
    const diagonal=dir==='up-left'||dir==='up-right';
    const side=dir==='left'||dir==='right'||diagonal,back=dir==='up'||diagonal;
    const mirror=dir==='left'||dir==='up-left';
    if(act==='joy')act='greet';
    const n=act==='idle'||act==='seated'?Math.floor(t*1.8)%2+(t%3.9>3.76?2:0):Math.floor(t*(act==='walk'?10:7))%8;
    const key=[id,diagonal?3:side?1:back?2:0,act,n].join('/');
    if(!frames.has(key)){
      const img=canvas(32),g=img.getContext('2d');g.translate(16,30);
      frame(g,id,side,back,act,n);frames.set(key,img);
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(mirror)ctx.scale(-1,1);
    ctx.drawImage(frames.get(key),mirror?-17:-16,-30);
    ctx.restore();
  }

  function portrait(ctx,id,t=0,smile=false){
    const mood=smile?2:t%3.9>3.76?1:0,key=id*3+mood;
    if(!faces.has(key)){
      const img=canvas(64);bust(img.getContext('2d'),id,mood);
      faces.set(key,img);
    }
    ctx.drawImage(faces.get(key),0,0);
  }
  // 住民の見た目を一人分登録する。返る番号は draw の id。
  function add({hair=0,coat='teal',eye='blue',face=0,...t}){
    cast.push([hairs[hair],coats[coat],coats[eye],skins[face]]);
    traits.push({...t,accent:coats[t.accent||'rust']});return cast.length-1;
  }
  // 絵のコマを直に返す。夜の色変換や重なり順はこの外で扱う。
  function pose(id,t,dir,act){
    const diagonal=dir==='up-left'||dir==='up-right',side=dir==='left'||dir==='right'||diagonal,back=dir==='up'||diagonal;
    if(act==='joy')act='greet';
    const n=act==='idle'||act==='seated'?Math.floor(t*1.8)%2+(t%3.9>3.76?2:0):Math.floor(t*(act==='walk'?10:7))%8;
    const key=[id,diagonal?3:side?1:back?2:0,act,n].join('/');
    if(!frames.has(key)){const img=canvas(32),g=img.getContext('2d',{willReadFrequently:true});g.translate(16,30);frame(g,id,side,back,act,n);frames.set(key,img)}
    return {img:frames.get(key),mirror:dir==='left'||dir==='up-left'};
  }
  // 椅子の絵が使う、上着と手の色。
  const tint=id=>({hem:cast[id][1][2],fold:cast[id][1][1],hand:cast[id][3][4]});
  return {draw,portrait,add,pose,tint,get frames(){return frames.size}};
})();
