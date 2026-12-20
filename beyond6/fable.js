// 始まりと結びは同じ針、同じ窓、同じ子の手を別の順に動かす。
// 音と既読は呼び出し側が担当。どの時刻の絵でも 800×560 の一枚に戻せる。
window.Fable = (() => {
  'use strict';
  const {PI,sin,cos}=Math, ink='#1a1638', gold='#ffcf71', silk='#fff7ce', mint='#93ffef';
  let c;
  const cut=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
  function ease(x,a,b){
    const u=cut(x,a,b);
    return u*u*(3-2*u)
  }
  function place(x,y,s=1,r=0,h=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,h)
  }
  function pop(){c.restore()}
  function grad(g,colors){
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g
  }
  const wash=(y,h,...colors)=>grad(c.createLinearGradient(0,y,0,y+h),colors);
  const foil=(y,h)=>wash(y,h,'#fff7b7','#f8ae47','#b35d31','#ffe78c','#fffcd0','#e49841');
  function path(d,fill,stroke,w=3){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  const line=(d,col,w=3)=>path(d,null,col,w);
  function oval(x,y,r,h,col,stroke,w=2){
    c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);
    if(col){c.fillStyle=col;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function glow(x,y,r,f){
    const g=grad(c.createRadialGradient(x,y,0,x,y,r),[f,f.slice(0,7)+'00']);
    rect(x-r,y-r,r*2,r*2,g)
  }
  function spark(x,y,r,col=silk,a=0){
    place(x,y,r,a);
    path('M0 -1Q.05 -.08 .77 0Q.05 .08 0 1Q-.05 .08 -.77 0Q-.05 -.08 0 -1',col);pop()
  }
  function thread(d,w=1){
    line(d,'#ffac4942',13*w);line(d,'#ffa850',5*w);line(d,silk,2.7*w)
  }
  function gem(x,y,s){
    place(x,y,s);
    path('M0 -25L18 0L0 25L-18 0Z',foil(-25,50),ink);
    path('M0 -18L12 0L0 18L-12 0Z',wash(-18,36,'#274785','#00b4c5','#a8ffe9'),ink,2);
    path('M0 -18L-1 5L-12 0ZM0 18L3 -3L12 0Z','#baffe9a6');
    spark(-5,-5,8);pop()
  }
  function fireflies(t,n,day=false){
    for(let i=0;i<n;i++){
      const x=(i*79.3+31)%780+12*sin(i+t), y=580-(i*139.8+29*t)%613;
      const r=(1+i%4)*(.62+.38*sin(4*i+3*t));
      if(i%3===0){glow(x,y,6*r,day?'#fff9c09e':'#ffb84d80');spark(x,y,2.4*r)}
      else oval(x,y,r*.5,r*.5,i%2?mint:silk)
    }
  }
  // 下絵の細かな窓や星は、紙を切り替えたときだけ描く。現在の一枚だけ保持する。
  const sheet=document.createElement('canvas');
  sheet.width=1200;sheet.height=840;
  let sheetId='';
  function paper(key,paint){
    if(sheetId!==key){
      const ctx=c;
      c=sheet.getContext('2d');place(0,0,1.5);
      c.lineJoin=c.lineCap='round';
      paint();pop();c=ctx;sheetId=key
    }
    c.drawImage(sheet,0,0,800,560)
  }
  function sky(day){
    rect(0,0,800,560,day?wash(0,512,'#568cc5','#97dbed','#ffd1b6','#ffedb8','#fa917b'):
      wash(0,500,'#110d33','#282767','#4770ad','#e99498','#5a408b'));
    if(day){
      glow(555,116,310,'#ffffdbf4');
      for(let i=0;i<23;i++){
        place(555,116,1,i*2.4);
        path('M0 0L-48 -680H8Z','#fffde02a');pop()
      }
    }else{
      glow(342,203,290,'#5c74c07a');
      for(let i=0;i<420;i++){
        const x=i*307.119%800,y=(i*i*71.23)%431,r=.62+.48*sin(5*i);
        if(i%12===0){glow(x,y,12,'#b0eeff68');spark(x,y,4*r)}
        oval(x,y,r,r,i%3?'#fffae7c7':mint)
      }
      glow(555,116,184,'#fd955bce');
      glow(555,116,113,'#fff77d');
    }
    for(let i=0;i<122;i++){
      place(555,116,1,i*2.4);
      path('M-3 -73L0 -'+(78+i%27)+'L3 -73',day?'#fffddd23':'#ffd0794f');pop()
    }
    oval(555,116,74,74,day?'#ffffdf':'#100d30',silk,3.5);
    oval(555,116,81,81,null,'#ffdc8795',1);
    spark(604,60,19);spark(499,165,10);
    for(let i=0;i<10;i++){
      place((i*163+113)%800,183+i*15,.4+(i%3)*.3);
      path('M-266 12Q-220 7 -185 3Q-180 -28 -119 -27Q-118 -50 -66 -48C-43 -113 17 -92 29 -54Q88 -62 103 -17Q125 -23 139 -7L238 10L260 27H-232',wash(-86,120,day?'#fffad9':'#efb2cb9a','#fdc6d605'));pop()
    }
  }
  function house(x,y,s,day){
    place(x,y,s);
    const edge=day?'#74405c':'#221938';
    rect(-58,-120,116,148,day?'#e28973':'#434374');
    rect(18,-185,20,75,edge);
    path('M-77 -94Q-16 -129 -9 -206Q21 -123 77 -98Q24 -99 -7 -130Q-61 -92 -77 -94',wash(-196,111,day?'#be5561':'#454177',day?'#fc8669':'#ad5382',edge),edge,5);
    path('M-9 -208Q19 -134 72 -101Q12 -126 -9 -208',gold);
    line('M-44 -105V42M43 -104V40M-67 1H63M-53 -82H54',edge,8);
    for(const n of [-1,1]){
      place(n*19,-28,1);
      path('M-13 11V-28Q-1 -54 14 -28V11Z',wash(-34,44,'#ff9f55','#ffed93'),ink,4);
      line('M0 -42V10M-12 -16H14',edge,3);
      glow(0,-10,48,'#ffaf5390');pop()
    }
    oval(-5,-106,15,15,silk,ink,5);spark(-5,-106,16,'#ff8e4a');pop()
  }
  function landscape(day){
    sky(day);
    path('M0 274Q195 172 395 311C473 383 603 200 800 255V560H0',day?'#a6a1b8':'#3a3f7f');
    path('M0 247Q252 274 383 331Q633 230 800 284V560H0',day?'#7a8595':'#293666');
    for(let i=0;i<10;i++)house(i*91,369,.59+.42*cos(i*2.4),day);
    glow(420,306,240,day?'#fff9cdad':'#ffbd8183')
  }
  function petals(t,day){
    for(let i=0;i<17;i++){
      const x=(i*471+t*81)%930-63;
      place(x,(i*109+70*t)%590-15,1+i%3*.44,t+i);
      path('M-7 -6Q2 -8 7 6Q-7 6 -7 -6',day?'#ffc2b1':'#78fff3bf');pop()
    }
  }
  // 金の針。軸を横に描いて、針穴と月の光を同じ位置でつなぐ。
  function needle(s){
    place(0,0,s);
    path('M-359 0L-39 -10Q-13 -11 0 -22C37 -22 37 22 0 22Q-14 12 -40 10Z',foil(-19,38),'#793752',3.5);
    line('M-331 0L-41 -4M-34 -5L-15 -13',silk,2.2);
    oval(3,0,17,14,'#160f33','#984332',3);
    oval(3,0,18,16,null,silk,1.8);
    gem(-55,0,.77);
    spark(14,-13,10);pop()
  }
  function pinch(){
    const skin=wash(-79,138,'#ffc4a6','#fff1cc','#ffcaae','#f57989');
    path('M44 -5C16 -28 -25 -79 -93 -63Q-137 -60 -159 -31Q-168 -11 -147 -8L-106 -18Q-87 9 -55 27L2 72L115 28Z',skin,'#712f4e',4);
    line('M-146 -15Q-145 -40 -124 -40M-119 -14Q-96 -11 -93 2','#f49992');
    for(let i=0;i<3;i++){
      place(-125+i*17,9+16*i,1-.08*i,-.32);
      path('M-20 -13Q-46 -7 -25 11L21 18Q44 17 38 -3Q34 -14 -20 -13',skin,'#772d4e',3.5);
      line('M-22 -5L-14 -6',silk,4);pop()
    }
    path('M112 3Q43 -27 2 -22L-101 -31Q-129 -26 -121 -6Q-114 17 -68 18L-35 29Q-7 64 64 76L160 100L210 -3',skin,'#712f4e',4);
    path('M-115 -16Q-117 -8 -103 0Q-83 7 -83 -19Q-110 -25 -115 -16','#ffd4c6','#e99287',2);
    line('M-109 -14L-100 -14',silk,4);
    path('M94 -29L178 -43L200 93L34 95Q88 67 94 -29',wash(-30,155,'#ffd481','#fff6d6','#db8c55'),ink,5);
    path('M130 -36L930 -226L920 277L72 120Q128 43 130 -36',wash(-30,137,'#8095ea','#393f7b','#1c193c'),ink,5);
    gem(101,56,1.1)
  }
  function sleeve(t){
    const pull=ease(t,.55,1.6),swivel=ease(t,1.38,1.99),press=sin(PI*cut(t,0,1.07));
    const x=497+58*pull-41*press,y=139-23*pull+42*press;
    const dir=Math.atan2(y-335,x-286);
    place(555,116,1+3.6*swivel);
    c.translate(-555,-116);
    paper('cuff',()=>{
      rect(0,0,800,560,wash(0,560,'#100d29','#483973','#171431'));
      glow(170,109,268,'#e1548077');
      // 緋色の裏地を返した袖口。縫い目の一つずつが小さな星形。
      path('M-50 52Q44 112 115 69C272 -21 442 53 510 364L173 544L-50 490',wash(15,368,'#912450','#ef6587','#b53759','#622043'),ink,5);
      path('M-70 68L168 26Q234 154 390 176Q465 186 486 272Q424 332 427 423L-55 530Z',wash(72,294,'#817cce','#525898','#222452','#101331'),ink,6);
      line('M-33 102C108 136 249 306 225 208Q269 287 465 257','#7e8de075',5);
      const edge='M-26 82Q100 97 137 44Q237 178 391 187Q443 201 470 266';
      line(edge,ink,17);line(edge,foil(39,117),11);
      for(let i=0;i<7;i++){const x=i*32,y=148+i*14; spark(x,y,i%2?8:17,gold)}
      path('M-30 350C176 290 254 327 326 309Q416 288 531 267Q688 205 859 310V609H-40',wash(287,261,'#696ec3','#454882','#232454','#3d2154'),ink,6);
      const curve='M-10 379Q108 337 282 348C463 345 522 224 818 325';
      line(curve,ink,13);line(curve,foil(268,126),9);
      c.setLineDash([10,8]);line('M-53 417C107 346 239 385 314 365C506 340 537 240 865 355',gold,2.7);c.setLineDash([]);
      for(let j=0;j<7;j++){
        place(-65+147*j,494-56*sin(.46*j),.92);
        line('M-85 28Q-47 -27 0 14Q47 -27 86 28',gold);
        path('M-10 3Q-50 0 -52 -30Q-22 -32 -10 3M10 3Q34 -36 52 -31Q43 -3 10 3',wash(-30,40,'#9cffee','#1594ad'),ink);
        gem(0,-7,1.06);spark(68,2,12);pop()
      }
    });
    fireflies(t,45);
    const eye=swivel*8;
    thread('M-12 247Q115 109 193 266C262 433 150 415 163 338Q166 267 286 335C365 315 326 '+(77+58*press)+' '+x+' '+y,1.17);
    c.save();c.beginPath();c.rect(-30,-30,900,366);c.clip();
    place(x,y,1,dir);needle(1);pop();pop();
    place(x-150*cos(dir)+97,y-150*sin(dir)+35,.91,.3-.12*press);pinch();pop();
    glow(x,y,60+eye,'#ffad5b91');
    thread('M'+x+' '+y+'Q'+(x-46)+' '+(y-70)+' '+(x-114)+' '+(y-76));
    const point=28*sin(PI*cut(t,.28,1.15));
    glow(286,335,14+point*2,'#ffca54cb');spark(286,335,3+point);
    spark(x+13,y-23,12+4*sin(t*6));
    oval(x+2,y-2,12+eye*.56,12+eye*.56,'#0e0926',silk,2);
    glow(x,y,eye+13,'#ffbc5f56')
    pop()
  }
  // 同じ広場、同じ手の動き。夜は影が先、朝は子どもが先。
  function village(day){
    landscape(day);
    const edge=day?'#76587b':'#34355f';
    path('M389 458V249L810 122V459Z',day?wash(206,240,'#ffb27d','#fff0c2','#ca8491'):wash(212,235,'#826996','#8893c9','#6a6298'),ink,5);
    for(let i=0;i<9;i++){
      const x=430+(i*139)%342,y=235+(i*119)%210;
      rect(x,y,38,13,'#6d446432');rect(x-24,y+14,47,11,'#fff8cc22')
    }
    path('M346 265Q693 194 786 29L849 95V170L791 120Q658 234 346 265',wash(127,140,day?'#c34d66':'#752d67',edge),ink,6);
    line('M357 262Q625 223 780 140',gold,4);
    line('M415 258V453M726 186V451M387 444H824',edge,16);
    house(125,445,1.7,day);
    path('M-43 435Q397 470 859 434V586H-44Z',day?wash(430,143,'#fec19a','#ffd890','#f0808a'):wash(430,148,'#4e4a74','#78719c','#272349'));
    for(let i=0;i<28;i++){
      const x=(i*319)%812,y=461+((i*269)%111);
      oval(x,y,9+i%29,2,i%2?'#fff6b258':'#211a423a')
    }
    glow(212,316,155,'#ffcb7670')
  }
  function arch(day){
    for(const sign of [1,-1]){
      place(sign>0?0:800,0,sign,0,1);
      const wood=day?'#694362':'#141134';
      path('M-10 -10H311Q124 26 90 145Q53 203 60 580H-16Z',wood);
      line('M282 -9C99 28 29 126 43 524',gold,4);
      line('M147 30L120 65V136',wood,7);
      path('M120 124L140 158L120 197L100 158Z',foil(124,73),ink,5);
      glow(120,158,59,'#ffcb5ac5');spark(120,158,23);
      for(let i=0;i<17;i++){
        place(24+13*i,16+60*cos(i*.1),.78,i*.66);
        path('M0 0Q-42 -8 -46 -48Q-12 -45 0 0',day?'#398567':'#195070',ink,3);pop()
      }
      for(let i=0;i<12;i++){
        place(i*14,510+i*4+sin(i*4)*26,1+i%3*.27,i*2.7);
        oval(0,0,28,16,day?'#316765':'#223858',ink,3);
        for(let j=0;j<5;j++){c.rotate(.4*PI);oval(0,-10,6,10,day?'#fff2d6':'#b592ef')}
        spark(0,0,9,gold);pop()
      }
      pop()
    }
    path('M0 537Q411 519 830 542V566H-10',day?'#b6716e':'#282347',ink,5);
    line('M121 539Q275 527 611 536','#ffdc8b',3)
  }
  function child(x,angle,day,shade,t){
    const black=day?'#855870':'#1b103a',coat=shade?black:wash(-131,101,'#93ece1','#267e92','#17466d');
    const skin=shade?black:'#ffd3aa',edge=shade?black:'#4d2441';
    place(x,452,shade?1.02:1);
    for(const sign of [-1,1]){
      place(sign*19,0,sign,0,1);
      path('M-11 -63L7 -63L14 -17Q36 -9 23 0H-7Z',shade?black:'#642c46',edge,4);pop()
    }
    place(0,-36,1,day?.03*sin(7*t):-.04*ease(angle,0,2));
    place(42,-68,1,-angle);
    path('M-26 -9Q-11 -24 20 -12L60 -17L64 15L6 19Q-18 15 -26 -9',coat,edge,4);
    if(!shade)line('M44 -15V14',gold,5);
    place(62,0,1,-.12-.66*angle);
    path('M-5 -11L8 -13Q13 -28 21 -24L18 -14Q41 -21 41 -9L38 4Q35 14 18 14L-5 9Z',skin,edge,4);
    if(!shade)line('M38 -5L29 -4M37 3L29 3','#d97967',2);
    pop();
    pop();
    path('M-38 -97Q-57 -56 -77 -16Q-32 -1 0 -10Q33 3 56 -9L38 -98Z',coat,edge,5);
    if(!shade){
      line('M-66 -22Q-40 -10 -6 -20Q24 -7 48 -16',gold,4);
      path('M-32 -68L-63 -35L-45 -33L-45 -22L-6 -58','#d03b5c',ink)
    }
    oval(-31,-42,16,21,skin,edge,4);
    path('M-40 -83Q-5 -60 41 -93L40 -69Q6 -44 -48 -62Z',shade?black:'#e44262',edge,4);
    if(!shade)gem(5,-63,.66);
    place(0,-126,1,day?.05*sin(t*8):-.12*ease(angle,0,2));
    const hair=shade?black:wash(-108,156,'#f6b248','#d75d31','#8b2942','#521b42');
    oval(-23,-60,34,32,hair,edge,5);
    oval(-1,-4,69,62,hair,edge,5);
    oval(5,8,57,48,skin,edge,4);
    path('M-53 33Q-98 -24 -33 -59Q49 -83 69 -14L48 -24L58 -6Q35 -9 18 -36Q15 -11 -21 -5L-16 -20Q-35 4 -43 2L-33 41Z',hair,edge,4);
    if(!shade){
      line('M-60 -15Q-53 -44 -21 -49M-46 -26Q-26 -43 7 -43M-22 -77L-36 -71','#ffbf70',5);
      spark(-53,-6,17);
      oval(-29,26,11,5,'#ef9188');oval(47,24,9,4,'#ef9188');
      if(day)path('M3 28Q11 31 24 26Q16 52 3 28','#c74b5b',edge,2);
      else oval(14,33,6,7,'#a74349',edge);
    }
    for(const k of [-1,1]){
      place(k*26+11,12);
      if(day)line('M-10 1Q-1 -12 10 1',shade?black:edge,5);
      else {
        oval(0,0,10,14,shade?'#fb5290':'#471633');
        oval(3,-4,5,7,silk);
        if(shade)glow(0,-2,31,'#ff448567')
      }
      pop()
    }
    pop();pop();pop()
  }
  function square(t,day){
    paper(day?'dawn':'night',()=>village(day));
    const a=day?.69*ease(t,3.19,3.6)+.16*sin(11*t)*ease(t,3.43,3.71):.73*ease(t,3.48,4.28);
    const b=day?.69*ease(t,3.38,3.79)+.16*sin(11*(t-.19))*ease(t,3.62,3.9):.73*ease(t,2.78,3.53);
    const pull=ease(t,3.44,4.13),glint=ease(t,2.47,2.97);
    if(day)glow(517,229,240,'#fffdd58f');
    // 影と本人の靴は同じ敷石でつなぐ。
    path('M226 460Q470 431 590 440Q663 457 495 456L325 467Z',day?'#94557298':'#291439aa');
    child(503,b,day,true,t);
    child(285,a,day,false,t);
    if(!day){
      const x=327+62*cos(a)+18*cos(a*1.66),y=347-62*sin(a)-18*sin(a*1.66);
      const u=545+63*cos(b)+19*cos(b*1.66),v=347-63*sin(b)-19*sin(b*1.66);
      glow(555,116,135,'#fa6daa44');
      const strands='M608 165Q'+(687+sin(t*7)*20)+' 199 '+u+' '+v+'Q465 '+(508-117*pull)+' '+x+' '+y;
      c.save();c.globalAlpha*=glint;
      line(strands,'#944cbb90',14);line(strands,'#251039',8);line(strands,'#d789fb',2);
      glow(x,y,47,'#f24088cf');spark(x,y,8+6*sin(7*t),'#ffc0cf');
      pop();
    }
    fireflies(t,31,day);arch(day)
  }
  // 影の王の冠と腕を動かし、ほどけた黒糸の下から三つの見送りが浮かぶ。
  function throne(t,freed){
    const open=ease(t,.33,1.63),release=ease(t,.92,2.04);
    paper('throne',()=>{
      rect(0,0,800,560,wash(0,560,'#0a0d31','#322960','#ad5a86','#2d1646'));
      for(const sign of [-1,1]){
        place(400,0,sign,0,1);
        path('M0 0H410V560H300L288 88L0 26Z',wash(0,523,'#161134','#3f3965','#221c4a'),ink,5);
        line('M277 63L288 478M318 30L341 500M54 4Q215 116 325 10','#feac61',4);
        for(let i=0;i<6;i++)gem(311,99+i*64,.69);
        pop()
      }
      glow(400,272,360,'#ffb76488');
      place(400,256);
      for(const r of [188,228,249,258])oval(0,0,r,r,null,'#ffca8e91',2);
      for(let i=0;i<32;i++){
        c.rotate(PI/16);spark(0,-239,i%4?7:18,gold)
      }
      pop()
    });
    Actors.draw(c,'moon',400,253-open*40,466-open*97,t,{bow:open*.4,skill:'king'});
    for(const dir of [-1,1]){
      place(400,0,dir,0,1);
      c.globalAlpha*=1-release;
      const x=86+open*6, y=369-open*77;
      for(let i=0;i<3;i++){
        const dy=release*160+18*i;
        const d='M-7 '+(358-68*open+dy)+'C70 '+(341+dy)+' '+(183+40*i)+' '+(y-61+dy)+' '+x+' '+(y+dy)+'S307 '+(103+dy)+' 481 '+(255-i*103+dy);
        line(d,'#1c103c',10);line(d,'#bb80ff',2)
      }
      pop()
    }
    for(const sign of [-1,1]){
      const x=400+sign*93,y=367-open*72;
      const r=sin(PI*release);
      glow(x,y,94,'#ffd66d67');spark(x,y,4+r*26);
      for(let i=0;i<21;i++){
        const s=release*(73+i*5);
        spark(x+sign*(15+cos(i*2.4)*s),y+sin(i*2.4)*s,r*(3+i%7),i%2?mint:silk)
      }
    }
    fireflies(t,47);
    const arc=ease(t,1.27,1.84);
    if(!arc)return;
    place(0,44*(1-arc)); c.globalAlpha*=arc;
    thread('M-25 260C145 619 214 293 399 411S742 470 831 254',1.35);
    let i=0;
    for(const who of ['echo','mio','crown']){
      const n=ease(t,1.42+.21*i,1.82+.21*i);
      if(n){
        place(182+218*i,i===1?430:399,n);glow(0,0,137,'#ffbf79bb');
        oval(0,0,87,87,wash(-90,177,'#373370','#835a95','#3e3760'),gold,5);
        c.setLineDash([5,6]);oval(0,0,79,79,null,silk,2);c.setLineDash([]);
        if(freed[who]){
          const bow=ease(t,1.73+.28*i,2.15+.28*i);
          Actors.draw(c,['shirabe','mio','crown'][i],0,0,156,t+i,{
            ally:true,pose:{offer:.4+.48*bow,smile:true,launch:i===0?.52*bow:0},bow:bow*[.16,.2,.29][i]
          })
        }else spark(0,0,39);
        spark(-61,61,15);spark(61,-61,15);pop()
      }
      i++
    }
    pop()
  }
  function road(day){
    landscape(day);
    path('M-20 311Q236 268 840 325V579H-30Z',day?wash(281,266,'#ffa276','#ffe9a2','#dd8189'):wash(303,300,'#33375a','#8382af','#252455'));
    for(let i=0;i<65;i++){
      const y=326+i*184.62%247,x=i*177%814;
      oval(x,y,7+i%43,4, i%2?'#29144432':'#fff69e45')
    }
    for(let i=0;i<16;i++){
      const x=i%2?15+13*i:790-11*i;
      place(x,550-13*sin(i*8),.6+.71*(i%3),i*.39);
      oval(0,-18,27,13,'#23716d',ink);
      for(let j=0;j<5;j++){c.rotate(.4*PI);oval(0,-12,7,12,wash(-25,26,day?'#ffeed4':'#efc6ff',day?'#d0607f':'#773cb0'))}
      spark(0,0,9);pop()
    }
  }
  function shoe(x,y,s,tilt){
    place(x,y,s,tilt);
    path('M-44 -260L53 -256L31 -70L-36 -77Z',wash(-250,161,'#130e2e','#795187','#3b2e62'),ink,5);
    path('M-49 -152L52 -156L48 -34Q52 -16 47 -3Q-14 14 -113 1Q-152 -22 -106 -49L-60 -55Z',
      wash(-164,171,'#442748','#765284','#2d2448','#473059','#211c37'),ink,6);
    path('M-55 -169L57 -176L47 -129L-55 -112Z',foil(-175,58),ink,5);
    path('M-133 -25Q-90 -5 49 -20L49 -3Q-21 12 -117 4Z','#3b223f',ink,4);
    line('M-94 -46L-69 -53M-124 -24Q-45 -7 45 -21',gold,4);
    line('M-44 -88L-6 -74M-45 -71L-8 -88M-41 -63L-7 -55','#fbb875',4);
    gem(-29,-124,1.08);pop()
  }
  function boots(t){
    place(229,0,1);
    shoe(165,366,.94,-.08);shoe(25,418,1.18,.07*sin(t*2));
    path('M-327 -70H466V123Q391 185 259 130C255 176 201 174 189 167Q171 202 113 178Q43 212 -10 177Q-68 192 -81 167Q-132 177 -168 130L-320 59Z',wash(-22,217,'#574173','#b6afdf','#fff6d9'),ink,7);
    path('M-300 -17H530L437 95Q365 139 240 67C99 171 -73 129 -241 57Z',wash(-91,214,'#8387de','#363669','#141337','#323765'),ink,6);
    line('M-265 29Q56 192 231 48Q335 111 449 70',foil(22,75),8);
    c.setLineDash([7,12]);line('M-256 20Q57 168 231 29Q355 97 459 54',gold,3);c.setLineDash([]);
    for(let i=0;i<6;i++)spark(-138+i*52,32+23*sin(i*.56),i%2?17:9);
    gem(228,49,1.65);pop()
  }
  function friend(t,p,day){
    const lift=day?ease(p,.12,1):0;
    const y=315-34*sin(PI*p)-178*lift*lift-63*sin(lift*PI)+5*sin(t*8);
    place(793-258*p-136*lift,y,1.12-.06*lift,-.05-.13*p+.29*lift);
    place(23,72,1,.2*sin(t*6));
    path('M6 17C104 29 130 -16 104 -71C148 -58 165 17 107 39Q62 62 14 48Z',wash(-62,120,'#82fff1','#413679','#120f31'),ink,4);
    path('M108 -30Q94 -48 92 -76L108 -63L110 -101Q139 -66 126 -48Z',mint);
    spark(107,-114,11);pop();
    path('M-47 6Q-69 67 -29 97Q-1 128 58 108Q109 48 35 8Z',wash(0,108,'#493576','#10102a','#1a143b'),ink,4);
    path('M-46 19L47 22L50 46Q6 73 -45 44Z','#d92761',ink);
    gem(0,51,.59);
    for(const d of [-1,1]){
      place(d*33,62-27*lift+11*sin(12*t)*d*(1-p),1,d*(.2+lift*.4));
      oval(0,0,16,21,'#231e47',ink,4);
      line('M-5 16V11M3 16V12','#a488c7',2);pop()
    }
    place(-3,0,1,.1*sin(t*5));Storybook.nox(c,0,0,183,t,day?'joy':'guide');pop();pop()
  }
  function footsteps(t,day){
    paper(day?'light':'boots',()=>road(day));
    const p=ease(t,4.92,day?6.43:6.11),lift=ease(t,5.35,6.38);
    boots(t);
    const x=day?504-lift*105:431-54*lift;
    const y=day?105-320*lift:158-201*lift;
    place(x,y,.67,-1.05-.28*lift);needle(1);pop();
    place(x+21,y+60,.66,-.54);pinch();pop();
    if(!day)thread('M-45 334Q251 578 434 410Q510 294 '+x+' '+y);
    glow(x,y,76,'#ffd4638e');spark(x+4,y-11,18);
    friend(t,p,day);fireflies(t,38,day)
  }
  function portrait(t,day){
    paper(day?'home':'start',()=>{
      landscape(day);
      const base=day?'#376879':'#12214a';
      path('M0 323Q246 411 446 409Q695 410 812 342V596H0',wash(330,252,day?'#ffda91':'#77eadd',day?'#eca8ac':'#4771b4',base));
      for(let i=0;i<164;i++){
        const x=i*163%793,y=418+i*61%135;
        oval(x,y,4+i%27,.81+i%3,'#fff6be55')
      }
      glow(521,263,250,day?'#fff8cc':'#8f65d4ab');
      for(const side of [1,-1]){
        place(side===1?0:800,0,side,0,1);
        path('M0 567V392Q47 381 80 456Q139 455 236 569Z',base);
        for(let i=0;i<23;i++){
          const x=11+i*8;
          place(x,402+.85*x+25*sin(i),.45+(i*7.12%1),1.1*i);
          const color=day?'#fff4c9':i%2?'#c18aff':'#7ce3f5';
          path('M0 0Q-69 -8 -56 -44Q-33 -41 0 0','#328572',ink);
          for(let j=0;j<5;j++){
            c.rotate(PI*.4);oval(0,-14,9,15,wash(-28,25,color,day?'#cc4861':'#46439e'))
          }
          spark(0,0,11,gold);pop()
        }
        pop()
      }
    });
    const k=ease(t,6.13,7.97),size=day?429+k*49:487+k*69;
    fireflies(t,61,day);petals(t,day);
    Storybook.draw(c,day?408:370,(day?322:298)+(1-k)*28,size,t,day);
    if(day){
      glow(167,127,132,'#fffbd185');
      for(let i=0;i<13;i++){
        const a=i*1.7+2*t,r=13+8*(i%5);
        spark(401+cos(a)*r,319+sin(a)*r,4*(1-k))
      }
    }
  }
  // 針穴だけは同じ中心で黒月へ溶け込ませ、以降は金糸がページをめくる。
  // 前の場面は切り替わりの瞬間を焼き、送り・途中表示でも同じ絵を参照する。
  const leaf=document.createElement('canvas');
  leaf.width=1200;leaf.height=840;
  let fold='';
  function paint(n,t,day,freed){
    if(n===0)day?throne(t,freed):sleeve(t);
    else if(n===1)square(t,day);
    else if(n===2)footsteps(t,day);
    else portrait(t,day)
  }
  function draw(ctx,id,ms,freed={}){
    c=ctx;place(0,0);c.lineCap=c.lineJoin='round';
    const day=id==='epilogue',t=ms/1000;
    const a=day?2.84:1.97,b=4.81,d=day?6.35:6.14;
    const n=t<a?0:t<b?1:t<d?2:3,cutTime=n===1?a:n===2?b:d;
    const u=ease(t,cutTime,cutTime+.4);
    if(n>0&&u<1){
      const key=id+n+(day&&n===1?[freed.echo,freed.mio,freed.crown].join():'');
      if(fold!==key){
        c=leaf.getContext('2d');place(0,0,1.5);c.lineJoin=c.lineCap='round';
        paint(n-1,cutTime,day,freed);
        pop();c=ctx;fold=key
      }
      paint(n,t,day,freed);
      if(n===1&&!day){
        c.globalAlpha*=1-u;c.drawImage(leaf,0,0,800,560)
      }else{
        const x=-165+1130*u;
        const seam='M'+(x+115)+' -18q-225 182 -142 334t-107 277';
        c.save();c.clip(new Path2D(seam+'H1010V-20Z'));c.drawImage(leaf,0,0,800,560);pop();
        thread(seam,1.42);
        for(let i=1;i<7;i++)spark(x+sin(5*i)*46,i*77,7+i%4*3)
      }
    }else paint(n,t,day,freed);
    pop()
  }
  return {draw}
})();
