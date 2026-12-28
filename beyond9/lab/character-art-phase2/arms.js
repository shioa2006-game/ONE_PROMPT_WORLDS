/* 腕と道具。画面外側を正の x とする片腕の座標を使う。握りの奥、道具、親指の順。 */
((U,H)=>{
 'use strict';
 const P=H.pen,{at,p,rr,e,lg,rg,glow,glyph,star}=P,{sin,cos,atan2,hypot,PI}=Math;
 const ink='#271929',rim='#532619', skin='#ffdbb9';
 function staff(c,o,pin){
  const {staff:s,lod:q}=o;
  const r={crystal:134,mebae:135,kashi:162,hiuchi:148,kazakiri:159,inazuma:169}[s]||129;
  const wood=s==='kazakiri'?['#28544e','#79b799','#2b514a']:['#45271e','#ba7442','#5e392b','#44211c'];
  const paint={crystal:['#cfff8c','#58b82a','#0e7443'],hiuchi:['#fff793','#ff9743','#a02613'],kazakiri:['#cdfefd','#6bddd8','#025670'],inazuma:['#fff1af','#c1aeff','#523487']}[s];
  at(c,0,0,[1,r/125],0,()=>{
   p(c,'M-5-21Q-9-24-3-28L5-27Q9-26 6-12L5 50L8 81H-7L-5 47Z',lg(c,-6,0,7,0,...wood),ink,2);
   if(q)p(c,'M-3 14L0 32L-2 43M3 39L1 54L4 67M2 6L2 21',null,'#e59a566e',1.4);
   if(s==='kashi'||s==='mebae'){
    p(c,'M-6 72L-7 104L-3 125L4 125L7 90L6 67Z',lg(c,-7,0,7,0,...wood),rim,2);
    if(s==='kashi'){
     p(c,'M1 96L-23 71L-21 84L-6 114M4 109L18 89L16 80L4 92',lg(c,-8,80,4,109,...wood),rim,2);
     p(c,'M-12 83Q-25 63-11 55Q-1 71-12 83Z','#78ad50','#2a4227',2);
    }
   }else{
    const [a,b,d]=paint||['#d2e7b7','#5a9681','#206d4f'];
    if(s!=='crystal')for(const side of [-1,1])at(c,0,80,[side,1],0,()=>{
      p(c,s==='inazuma'?'M3 8L16 4L28-22L26 9L19 9L16 25L5 30Z':'M3 4Q21 6 25-14Q31 17 5 25Z',U.gold(c,0,-14,22,45),rim,2);
    });
    p(c,'M0 75L15 93L0 125L-15 93Z',lg(c,-12,96,12,94,d,b,a),'#24402b',2);
    p(c,'M0 76V96L-11 93Z',d);
    p(c,'M0 96L0 123L11 93Z',a);
    p(c,'M0 123L-11 93L0 96Z',d);
    if(q)p(c,'M-10 92L0 96L10 92M0 80V120',null,'#fffdb4',1.5);
   }
   rr(c,-9,71,18,11,4,U.gold(c,-8,70,17,5),rim,1.8);
   p(c,'M-7 77L7 77',null,'#ffe097',1.5);
   pin(0,125);
   if(o.cast+o.ready>0)glow(c,0,125,51,(paint||['#fff4ab'])[0],.67*(o.cast+o.ready));
  });
 }
 const hammerTurn=o=>-2.55*o.cast+1.87*o.fire-2.17*o.ready;
 function hammer(c,o,pin){
  rr(c,-9,-26,18,115,5,lg(c,-9,0,8,0,'#472323','#ba7044','#663727'),ink,2.4);
  if(o.lod)for(let j=0;j<6;j++)p(c,'M-8 '+(11+j*11)+'q8-4 16-3',null,'#422221',1.8);
  rr(c,-13,70,26,16,3,U.gold(c,-12,64,25,17),rim,2);
  p(c,'M-44 86L-30 78H36L48 86V126L33 137H-35L-45 129Z',lg(c,-40,74,46,135,'#b69a83','#644f50','#513c3b','#382930'),ink,2.7);
  p(c,'M-30 79L-23 87L-24 126L-35 136L-45 128V87Z','#3f3034');
  p(c,'M-44 88L-25 87L-23 126L-34 136M-22 87L45 87M-23 126L44 126M-31 79L-24 87',null,'#ecceba9f',1.9);
  at(c,9,108,[-1,1],o.ready?-hammerTurn(o):hammerTurn(o),()=>{
   p(c,'M-13 3Q-16-5-8-10L-6-4Q2-9 1-20Q9-13 10-4L14-9Q18 10 4 15Q-8 18-13 3Z','#f96615','#983413',1.5);
   p(c,'M-8 7Q-8-1 2-6L1 6L9 3Q8 13 1 14Q-5 13-8 7Z','#ffe566');
  });
  pin(9,108);
  // 肩で休む間は頭の内側に火をため、打撃時にのみ刃先から噴き出す。
  if(o.ready)glow(c,9,108,42,'#ff812a',(.63+.14*cos(o.t*14))*o.ready);
  if(o.cast){
   c.save();c.globalAlpha*=o.cast;
   glow(c,9,104,106,'#ff812a',.84);
   for(let j=-2;j<=2;j++){
    const h=34+12*cos(o.t*17+j);
    at(c,j*16,130,1,.14*sin(o.t*12+j),()=>p(c,`M-11 -2Q-7 13 2 ${h}Q-1 21 10 18L9 -3Z`,lg(c,0,0,0,h,'#fff49f','#ff9525','#ff411000')));
   }
   c.restore();
  }
 }
 function volume(c,o,pin,open,roll){
  c.save();c.rotate(-roll);
  const embrace=Math.max(o.study,open,o.ready,o.cast,o.watch);
  at(c,-34-16*embrace,18-65*embrace,[1.08,1],-.22+.1*embrace,()=>{
   const q=o.lod;
   rr(c,-78,-53,109,141,6,lg(c,-79,0,28,86,'#133239','#425c5e','#21424a'),ink,3);
   rr(c,-71,-49,92,130,2,lg(c,-72,0,-37,0,'#af7f5a','#ffe1b2','#a87a55'),rim,2);
   if(q)for(let j=0;j<4;j++)p(c,'M'+(-69+j*4)+'-45v122',null,'#a968486e',1.5);
   moonCover(c,q);
   pin(-11,8);
  });c.restore();
 }
 function moonCover(c,q){
   rr(c,-55,-55,92,137,4,lg(c,-54,-55,37,82,'#153747','#345863','#203641'),ink,2.8);
   rr(c,-47,-46,76,118,1,null,U.gold(c,-47,-41,68,98),3.6);
   if(q)for(const x of [-41,23])for(const y of [-40,66])e(c,x,y,2.4,2.4,'#fcc16c');
   p(c,'M-23-12C4-15 4 36-25 27C-7 58 28 24 7-6Q-7-21-23-12Z',U.gold(c,-22,-6,33,53),'#563529',1.3);
 }
 // ニルスの魔法書。背を先に胸へ運び、次に裏表紙を回して左右の下角を支える。
 // 身体から見た右手は s=-1。閉じたままの通常・抱擁は従来の片手経路を通す。
 function cradle(o,plans){
  const fixed=o.book==='open';
  const carry=fixed?1:U.wave(o.t,.23,.94,3.1,3.84);
  if(!carry)return;
  const b=fixed?1:U.wave(o.t,.83,1.54,2.72,3.3);
  const rise=o.fire*16,turn=.22*(1-carry);
  const [right]=plans;
  const mix=(a,d,f)=>a+(d-a)*f;
  const hinge={
   x:mix(-right.x+34-39.96*cos(turn)+55*sin(turn),-54+54*b,carry),
   y:mix(right.y+18-39.96*sin(turn)-55*cos(turn),352+36*b-rise,carry),
   b,turn,carry
  };
  // 片方の手で背の下を持ち直し、反対の手が表紙に届いてから開く。
  // 裏表紙の投影が背を越える頂点を丸め、手の軌道の折れを避ける。
  const edge=118-211*b, backEdge=(hypot(edge,14)-edge)/2;
  for(const a of plans){
   const R=a.s<0, k=R?carry:fixed?1:U.wave(o.t,.29,.92,3.1,3.8);
   const X=R?54-54*b+9*b+backEdge+37:82+55*b;
   const Y=465-14*b-rise-(R?6:0);
   a.x=mix(a.x,X,k); a.y=mix(a.y,Y,k);
   a.ex=mix(a.ex,166+3*b,k);a.ey=mix(a.ey,401+6*b-rise*.3,k);
   a.roll=mix(a.roll,1.31+.06*b,k);
   a.fold=k;
  }
  if(o.pose==='watch'||o.pose==='ready'||o.pose==='cast'){
   o.read=carry*(o.pose==='watch'?1:o.pose==='ready'?.72:.76*(1-o.fire));
   o.nod+=o.read*.87;
  }
  return hinge;
 }
 function spread(c,o,h,pin){
  const {b,turn}=h, q=o.lod;
  at(c,h.x,h.y,1,turn,()=>{
   const w=118-211*b,hgt=141-31*b, x=6-15*b, y=2-33*b;
   const gold=U.gold(c,0,0,80,93), page=lg(c,-98,0,112,0,'#c88d56','#fff3ce','#f3ca95','#fff0cf','#c08252');
   // 先に向こう側の板。小口が左へ回り込むにつれ裏表紙がこちらを向く。
   function backCover(){
    c.save();c.transform(w/118,(y-2)/118,0,hgt/141,x,2);
    rr(c,0,0,118,141,5,lg(c,0,0,115,141,'#103341','#345863','#183441'),ink,2.7);
    if(w<0){
     rr(c,9,9,100,123,3,null,gold,3);
     if(q){
      p(c,'M58 40L63 64L78 69L63 74L58 97L53 74L38 69L53 64Z',gold);
      for(const i of [16,102])for(const j of [16,125])e(c,i,j,2,2,'#ffd38e');
     }
    }
    c.restore();
   }
   if(w>1)backCover();
   // 折りたたんだ紙束の厚みを背の回転に合わせて小口から天へ移す。
   const end=116-19*b, depth=18*b;
   P.poly(c,[[0,5],[end,5-48*b],[end,134-61*b],[0,134-27*b]],page,rim,1.6);
   if(q)for(let j=1;j<=3;j++)P.line(c,[[end-j*4*(1-b),7-48*b],[end-j*4*(1-b),132-61*b]],'#af805d',1.2);
   if(b>.001){
    // 外側の肩が上がり、中央の綴じ目が下がる。紙面は本人に向く。
    for(const side of [-1,1])at(c,0,0,[side,1],0,()=>{
     const r=side>0?end:Math.max(0,-x-w-4);
     if(r<=.5)return;
     const dy=-32*b, up=dy-depth;
     p(c,`M0 5L${r} ${dy+4}V${up}Q${.63*r} ${up-6*b} 0 ${-depth*.42}Z`,page,rim,1.8);
     if(q)for(const f of [1/3,2/3])p(c,`M0 ${-f*depth*.4}Q${.6*r} ${dy-f*depth} ${r} ${dy-f*depth}`,null,'#ca976f',1.2);
    });
    // 指を動かさず天を渡る一枚。小口の下へはみ出さない。
    const f=U.wave(o.t,1.54,1.86,2.14,2.52)*b;
    if(f>0){
     const edge=86*cos(U.smooth((o.t-1.54)/.98)*PI), top=-43-22*f;
     c.save();c.globalAlpha*=U.smooth(f*6);
     p(c,`M0 0Q${edge*.4-17*f} ${top} ${edge} ${top}l0 -10Q${edge*.4-18*f} ${top-15} 0 -6Z`,'#fff2d4','#a5653e',1.5);
     c.restore();
    }
   }
   if(w<-1)backCover();
   // 月のある表紙も同じ背で傾ける。正面からは装丁の外側が見える。
   c.save();c.transform(1-.08*b,-.32*b,0,1-.2*b,9*b,0);
   at(c,39.96,55,[-1.08,1],0,()=>moonCover(c,q));
   c.restore();
   if(b>.01){
    at(c,0,0,[b,1],0,()=>{
     const length=137-27*b;
     rr(c,-9,-2,18,length+6,4,lg(c,-9,0,9,0,'#112a35','#578186','#234759','#0b2231'),ink,2.25);
     for(const z of [6,14,length-15,length-7])rr(c,-9,z,18,4,1,gold,rim,1.1);
     if(q)star(c,0,length/2,6,'#fed890');
    });
   }
   // 閉じた本の月から、見開きの天へ発光の支点を上げる。
   pin(51.84*(1-h.carry),63*(1-h.carry)-8*b);
   if(b>.35){
    c.save();c.globalAlpha*=U.smooth((b-.35)/.65);
    for(let j=0;j<3;j++){
     const u=(o.t*.5+j/3)%1,Y=-32-82*u,X=[-60,42,65][j]-6*sin(PI*u);
     const opacity=U.wave(u,0,.22,.65,1);
     glow(c,X,Y,26,'#89edff',.78*opacity);glyph(c,['ak','ruf','sana'][j],X,Y,20,'#79f8ff',2.2,opacity);
    }
    c.restore();
   }
  });
 }
 // 片手持ちと手ぶらから、左右の指を違う時刻で曲げて表紙の下角にまわす。
 // 指の関節を同じ順番で対応させ、片手持ちと手ぶらからそれぞれ角を包む。
 const fingers={
  loose:[-13,-21,-17,11,-26,26,-22,43,-21,62,-18,76,-11,68,-10,56,-6,43,-2,62,-10,77,-23,81,-15,87,-19,94,-10,94,11,82,16,79,16,72,23,44,16,-17],
  clasp:[-15,-23,-21,16,-22,29,-18,36,-16,41,-16,60,-10,65,-10,65,-10,65,-10,65,-10,65,-8,73,1,74,4,75,11,73,21,70,24,67,29,58,25,22,15,-16],
  brace:[-15,-18,-20,13,-24,24,-27,38,-29,45,-28,53,-20,50,-20,50,-20,50,-20,50,-20,50,-20,64,-10,60,-8,70,2,63,2,63,8,66,13,55,24,34,14,-16]
 };
 function support(c,o,a){
  const {x,y,fold:k,roll}=a;
  at(c,x,y,1,roll,()=>{
   const f=U.smooth((k-.03)/.8),grip=a.s<0,start=grip?fingers.clasp:fingers.loose;
   const col=lg(c,-18,17,26,53,'#df8659','#ffdbb9','#ffe3c0','#ec9e67');
   const joints=fingers.brace.map((v,i)=>start[i]+(v-start[i])*f);
   c.beginPath();
   let j=0;
   for(const cmd of 'MLQLQLLLLQQLQLL'){
    if(cmd==='Q')c.quadraticCurveTo(joints[j++],joints[j++],joints[j++],joints[j++]);
    else if(cmd==='L')c.lineTo(joints[j++],joints[j++]);
    else c.moveTo(joints[j++],joints[j++]);
   }
   c.closePath();P.fs(c,col,rim,2.1);
   if(f<1){
    c.save();c.clip();c.globalAlpha*=1-f;
    if(grip)p(c,'M-15 57L-6 38L-4 59L6 68M7 48L11 63L16 68',null,'#aa5637',1.8);
    else p(c,'M-20 57L-14 62L-8 42L-2 34L-5 41L-1 63L-9 78L-14 80L-6 64L-8 55L-14 68L-19 66Z','#a54b32');
    c.restore();
   }
   if(f>0){
    c.save();c.globalAlpha*=f;
    p(c,'M-20 50Q-17 44-15 33M-10 60Q-7 51-5 37M2 63Q5 51 6 40',null,'#ad5135',1.8);
    p(c,'M-17 10Q3 17 18 6L12 0L-16-6Z','#a44a3955');
    if(o.lod)p(c,'M-26 45L-23 39M-16 50L-14 42M-6 51L-5 44M6 50L8 43',null,'#fff5d8',2);
    c.restore();
   }
  });
 }
 function palm(c,o,hand){
  const flesh=lg(c,0,0,21,86,'#e49261','#ffe2c3','#ffd8ad','#efab7f');
  if(hand==='open'){
   p(c,'M-14-17L-23 18L-37 33Q-42 46-32 42L-19 32L-17 73Q-13 87-7 76L-6 46L-3 86Q0 93 6 86L7 48L12 80Q17 88 21 79L19 42L29 65Q36 71 37 61L26 23L15-13Z',flesh,rim,2.2);
   p(c,'M-16 9Q-3 22-14 30L4 23M6 40L19 33',null,'#cc794a',1.7);return;
  }
  p(c,'M-13-21L-17 11Q-26 26-22 43L-21 62Q-18 76-11 68L-10 56L-6 43L-2 62L-10 77Q-23 81-15 87Q-19 94-10 94L11 82Q16 79 16 72L23 44L16-17Z',flesh,rim,2.3);
  p(c,'M-20 57L-14 62L-8 42L-2 34L-5 41L-1 63L-9 78L-14 80L-6 64L-8 55L-14 68L-19 66Z','#a54b32');
  p(c,'M-20 65Q-18 60-13 63M-15 87L-4 80L4 70M-11 76Q-2 74 0 67',null,'#b8613c',1.6);
  if(o.lod===2)p(c,'M-19 29Q-21 39-18 56M12 22L17 41',null,'#fff6d5',2.4);
 }
 function grippingThumb(c){
  p(c,'M-16 15Q-21 36-13 51L-9 61Q-2 72 3 60L1 50Q-1 41 4 36L22 48L26 62Q32 60 29 47L28 25L15-3L-12-4Z',lg(c,-3,4,18,59,'#efac78','#ffdfc0','#ffd0a4'),rim,2);
 }
 function hold(c,o,kind,pin,angle,open,roll){
  const book=kind==='book';
  if(book)volume(c,o,pin,open,roll);
  p(c,'M-15-23L-21 16L-16 41Q-16 75 3 75L21 70L29 58L25 22L15-16Z',lg(c,0,-1,22,69,'#ec9b6f','#ffdfb8','#fbc293','#d48462'),rim,2.35);
  if(!book){
   at(c,8,52,1,angle,()=>kind==='hammer'?hammer(c,o,pin):staff(c,o,pin));
   grippingThumb(c);
  }else{
   p(c,'M-14 10Q-25 23-20 56Q-18 65-10 59L-6 39L-4 58L7 68L18 66L28 55L25 21L14-4Z',lg(c,-8,10,24,66,'#ffdfbf','#ffcfa8','#e79968'));
   p(c,'M-18 54Q-12 50-9 56M-6 38L-4 59L6 68M7 48L11 63L16 68',null,'#aa5637',2);
  }
  if(o.lod)p(c,'M-8 58q1-5 6-3M22 33L18 19',null,'#fff0d7',1.9);
 }
 // 指の腹を脇腹につけ、甲を正面へ向ける。手首を原点に、袖から出る向きを前腕に合わせる。
 function hipHand(c,o,k){
  const flesh=lg(c,-9,5,12,76,'#e49261','#ffe2c3','#ffd8ad','#efab7f');
  const mix=(a,b)=>a+(b-a)*k;
  // つまみかけた指を開く。親指は奥、四本はベルトの側面から前へ回す。
  const thumb=mix(62,39),index=mix(77,68),mid=mix(94,76);
  p(c,`M-13-21L-17 11Q-26 26 ${mix(-22,-25)} ${mix(43,31)}L${mix(-21,-28)} ${thumb}
       Q${mix(-18,-26)} ${thumb+13} ${mix(-11,-17)} ${thumb+6}L${mix(-10,-14)} ${mix(56,34)}
       L${mix(-6,-14)} ${mix(43,39)}L${mix(-2,-13)} ${mix(62,53)}L${mix(-10,-8)} ${index}
       Q${mix(-20,-4)} ${index+4} ${mix(-15,1)} ${mix(87,68)}
       Q${mix(-19,4)} ${mid} ${mix(-10,10)} ${mid}
       Q${mix(1,19)} ${mix(88,75)} ${mix(11,24)} ${mix(82,63)}
       Q${mix(16,29)} ${mix(79,61)} ${mix(16,28)} ${mix(72,55)}
       L${mix(23,22)} ${mix(44,33)}L16-17Z`,flesh,rim,2.3);
  p(c,`M${mix(-11,-19)} ${thumb+6}L${mix(-6,-14)} ${mix(43,34)}L${mix(-2,-9)} 29Q${mix(-5,-16)} 28 ${mix(-10,-19)} ${thumb+6}`,'#b15b37');
  if(o.lod===2)p(c,'M13 20L18 36M-18 19L-20 25',null,'#fff6d5',2.4);
  c.save();c.globalAlpha*=k;
  p(c,'M-3 47Q-1 60 1 69M7 46Q10 60 12 75M16 41L23 65M-25 38Q-22 36-20 39',null,'#b76141',1.65);
  if(o.lod)p(c,'M-10 51L-7 62M1 53L5 67M13 50L16 62',null,'#fff6d5',2);
  c.restore();
 }
 // 担ぎ上げる途中、手が手前を通る。柄より袖を奥、握りの指を最前面に置く。
 function shoulderGrip(c,o,a,pin){
  const {x,y,roll,angle}=a;
  const tight=U.smooth((o.ready-.05)/.3);
  at(c,x,y,1,roll,()=>{
   p(c,'M-15-15L-19 26Q-22 47 -9 64L12 69L27 52L25 29L15-15Z',lg(c,0,-2,18,64,'#ca774e','#ffe1bd','#ffcca0'),rim,2.2);
  });
  cuff(c,o,a);
  at(c,x,y,1,roll,()=>at(c,8,52,1,angle-roll,()=>{
   hammer(c,o,pin);
   if(tight<1)at(c,0,0,1,roll-angle,()=>{
    c.translate(-8,-52);c.globalAlpha*=1-tight;grippingThumb(c);
   });
   c.globalAlpha*=tight;
   // 指の関節を柄の角度に追従させる。
   p(c,'M-12-18Q-3-25 8-22Q14-21 14-15Q21-13 21-6Q25 0 21 4Q22 15 14 17L-6 21Q-16 21-18 15L-20-2Q-19-14-12-18Z',
     lg(c,-16,-13,18,13,'#ee966b','#ffe4c0','#ffcc99','#dd8052'),rim,2);
   p(c,'M14-15L2-12M21-6L3-3M21 4L5 7',null,'#b95a3a',1.65);
   p(c,'M-20 7C-20 15-15 25-5 25L10 19Q13 8 2 10L-5 12Q-12-4-20 1',
     lg(c,-19,7,-4,24,'#ffc899','#ffe0b2','#ed9a62'),rim,1.9);
   if(o.lod)p(c,'M-6 13L-2 21M6-18L9-18M8-9L14-10M10 1L16 0',null,'#fff0d7',1.64);
  }));
 }
 function armPlan(o,s){
  const left=s<0,{i,gait,ready,cast,fire,study,watch,joy,a,hit,surprise}=o;
  let x=130+(i===1?18:0)+(left?4:0)-(left&&i===2?4:0)+gait*7+surprise*45+hit*26+(o.perk?9:0),y=546+(i===1?12:0)-14*Math.max(0,s*gait)-12*hit;
  let angle=i===1?-.36:-.68,roll=-.21+.07*o.sway,open=0,hand='';
  const move=(k,X,Y,R)=>{x+=(X-x)*k;y+=(Y-y)*k;roll+=(R-roll)*k;};
  if(left&&i===0&&o.staff!=='none'){
   hand='staff';move(ready+cast,196,292,-1.96);move(fire,254,346,-1.46);angle-=1.98*(ready+cast)-.87*fire;
  }else if(left&&i===1&&o.hammer){
   hand='hammer';move(cast,174,329,-2.33);move(ready,112,411,2.09);move(fire,251,400,-1.35);angle+=hammerTurn(o);
  }else if(left&&i===2&&o.book!=='none'){
   hand='book';open=o.book==='open'?1:o.book==='closed'?0:watch+ready+cast;
   move(Math.max(study,watch,ready+cast,open),96,436,1.05);
  }else if(!left){
   if(i===0||i===3){
    move(study,57,326,2.49);
    move(watch,224,395,-1.88);if(watch>.48)hand='open';
    move(cast,187,479,-.7);
   }else if(i===1){
    move(Math.max(study,ready),104,441,1);
    move(watch,219,287,-2.78+sin(o.t*12)*.4);if(watch>.22)hand='open';
   }else if(i===2&&o.book!=='none'){
    move(Math.max(study,watch,cast+ready,o.book==='open'?1:0),79,428,1.39);
   }
   if(joy&&i!==2){move(a,187,257,-2.82);if(a>.5)hand='open';}
  }
  if(!hand&&left)move(cast+ready,238,353,-2);
  // 二節を曲げ、手首の先に掌を置く。肘は体の外側または下方に向ける。
  const sx=76,sy=319, dx=x-sx,dy=y-sy,len=Math.max(1,hypot(dx,dy));
  const bend=Math.min(111,Math.sqrt(Math.max(0,115*115-len*len/4)));
  const t=U.clamp((475-y)/115),side=dx>0?-1:1;
  let ex=sx+dx*.51+dy/len*bend*(1-2*U.smooth((dx-29)/60))*t,ey=sy+dy*.51-dx/len*bend*side*t;
  const lower=U.smooth((dy-82)/35);ex+=Math.min(10,Math.max(0,dx*.1))*lower;ey-=6*lower;
  const hip=i===1&&!left?Math.max(study,ready):0;
  if(hip){
   const ease=hip*(2-hip);
   ex+=(183-ex)*ease;ey+=(400-ey)*ease;
   x+=13*sin(hip*PI);
   roll+=(atan2(ex-x,y-ey)-.096*hip-roll)*U.smooth(hip/.18);
  }
  if(hand==='hammer'&&ready){
   const bend=sin(ready*PI);
   ex+=(177-ex)*ready+52*bend;ey+=(438-ey)*ready-25*bend;
   x+=17*bend;
   roll+=(atan2(ex-x,y-ey)+.13*ready-roll)*U.smooth(ready/.18);
  }
  return {s,sx,sy,x,y,ex,ey,hand,roll,angle,open,hip,front:y<492||!!open};
 }
 function sleeve(c,o,a,lower){
  const {sx,sy,x,y,ex,ey}=a;
  const X=lower?ex:sx,Y=lower?ey:sy,dx=(lower?x:ex)-X,dy=(lower?y:ey)-Y;
  const len=hypot(dx,dy),theta=atan2(-dx,dy);
  at(c,X,Y,1,theta,()=>{
   const color=lg(c,-24,0,24,5,'#292136','#47405b','#39334f','#282033');
   const d=lower?`M-23 3C-20-31 22-25 23-3L21 ${len}H-22Z`:`M-26 0Q0-37 28-4L23 ${len+3}Q0 ${len+31}-23 ${len+2}Z`;
   p(c,d,color,ink,2.4);
   if(o.lod){
    if(lower){
     p(c,`M-22 21Q-6-1 17 2L-13 4L-20 ${len-18}Z M21 9L3 40L18 28Z`,'#21192c8a');
     if(o.lod===2)p(c,`M17 30L16 ${len-22}`,null,'#77668965',2.8);
    }else p(c,`M-22 36L23 50L19 ${len}Q13 ${len-19}-21 ${len-14}Z`,'#1d1629a6');
   }
  });
 }
 function forearm(c,o,a,pin){
  const {hand,x,y,angle,roll,open,ex,ey}=a;
  sleeve(c,o,a,true);
  if(hand==='hammer'&&o.ready){shoulderGrip(c,o,a,pin);return;}
  at(c,x,y,1,roll,()=>{
   if(['staff','book','hammer'].includes(hand))hold(c,o,hand,pin,angle-roll,open,roll);
   else if(a.hip)hipHand(c,o,U.smooth(a.hip));
   else{palm(c,o,hand);pin(0,62);}
   if(o.watch&&a.s===1&&o.i===0){
    c.save();c.globalAlpha*=o.watch;
    at(c,5,132,[-1,1],-roll,()=>{glow(c,0,0,95,'#fff097',.6);glyph(c,'ruf',0,0,55,'#c77520',2);star(c,34,12,8,'#ffe073');});c.restore();
   }
  });
  cuff(c,o,a);
 }
 function cuff(c,o,{x,y,ex,ey}){
  at(c,x,y,1,atan2(ex-x,y-ey),()=>{
   p(c,'M-30-2Q-24 10 29 1L26 11Q0 18-25 10Z','#8d573d',rim,1.9);
   p(c,'M-27-40Q0-49 26-42Q30-40 30-34L31 4Q15-6-12 0L-27 5Q-32 5-31 2L-31-34Z',lg(c,-29,-12,30,-15,'#c39177','#f2d5b7','#ffedcf','#ffe9d0'),rim,2.3);
   p(c,'M-29 6L-28-38L-18-41L-20 5Z','#8c5b4a47');
   at(c,20,-21,[.68,1],0,()=>U.stud(c,0,0,6.6,o.lod));
  });
 }
 U.arms=o=>{
  const opened=o.i===2&&(o.book==='open'||o.book==='auto'&&['watch','ready','cast'].includes(o.pose));
  const base=opened?{...o,book:'closed',study:0,ready:0,watch:0,cast:0}:o;
  const plans=[-1,1].map(s=>armPlan(base,s));
  if(opened)plans.book=cradle(o,plans);
  return plans;
 };
 U.armLayer=(c,o,plans,layer,pin)=>{
  if(plans.book&&layer>0){
   if(layer===2){
    for(const a of plans)at(c,0,0,[a.s,1],0,()=>sleeve(c,o,a,true));
    spread(c,o,plans.book,pin);
    for(const a of plans)at(c,0,0,[a.s,1],0,()=>{support(c,o,a);cuff(c,o,a);});
   }
   return;
  }
  plans.forEach(a=>at(c,0,0,[a.s,1],0,()=>{
   if(layer===0)sleeve(c,o,a,false);
   if(layer===(a.front?2:1))forearm(c,o,a,a.s<0?pin:()=>{});
  }));
 };
})(Uniform,HV);
