/* 屋内と地下の場面：大広間・教室・図書館・温室・談話室・しずかな書庫 */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, K = HV.kit, H = HV.hash, p = P.p, S = HV.scenes = HV.scenes || {};
  const A = () => HV.propArt, ink = '#422943', brass = '#efc679', ivory = '#fff1c4';
  const DAY = ['#5eb5e8', '#c0e9fe', '#fff4ca'], NIGHT = ['#18183e', '#324981', '#a0a0ed'];
  const haze = (c, x, y, rx, ry, color, a) => P.at(c, x, y, [rx, ry], 0, () => {
    c.fillStyle = P.rg(c, 0, 0, .1, 1, P.a(color, a), P.a(color, 0)); c.fillRect(-1, -1, 2, 2);
  });
  const edge = (c, col) => {
    for (const x of [-60, 1660]) {
      const dx = x < 0 ? 255 : -255;
      c.fillStyle = P.lg(c, x, 0, x + dx, 0, P.a(col, .66), P.a(col, .14), P.a(col, 0)); c.fillRect(x, 0, dx, 970);
    }
  };
  // 窓と斜めの光に揺れる微塵。空気の色と、浮かぶ範囲を場面ごとに指定する。
  const dust = (col, x, w) => (c, t) => {
    if (HV.opts && HV.opts.calm) return;
    c.save(); c.fillStyle = col;
    for (let i = 0, n = HV.stage && HV.stage.quality < 1 ? 9 : 27; i < n; i++) {
      const k = (t * (.032 + H(i) * .023) + H(i * 7)) % 1;
      const px = x + H(i * 13) * w + 18 * Math.sin(t * .5 + i * 9), py = 510 - k * 480;
      c.globalAlpha = Math.sin(Math.PI * k) * (.35 + .27 * Math.cos(t + i));
      if (i % 6) P.e(c, px, py, 1.7, 1.7, col); else P.star(c, px, py, 4, col, .3 * t + i);
    }
    c.restore();
  };
  const wall = (c, col, y, seed) => {
    c.fillStyle = P.lg(c, 0, 0, 0, y, P.mix(col, '#1a1030', .58), col, P.mix(col, '#fff0d0', .14)); c.fillRect(-60, 0, 1720, y);
    for (let j = 0; j < 12; j++) for (let i = -1; i < 20; i++) {
      const g = H(seed + i * 3 + j * 17);
      P.rr(c, i * 96 - 28 + j % 2 * 48, j * 39, 93, 36, 4, P.a(g < .5 ? '#341436' : '#fff1dc', g * .17));
    }
  };
  // 木組みと書架。紙の背を削られた廃墟の本には装幀を付けない。
  const timber = (c, x, y, w, h, col = '#894837') => {
    const dark = P.mix(col, ink, .64), light = P.mix(col, '#ffdda4', .56);
    P.rr(c, x, y, w, h, 3, P.lg(c, 0, y, 0, y+h, light, col, dark), ink, 2);
    P.line(c, [[x+1,y+2],[x+w-1,y+2]], P.a(ivory,.5), 1.6);
    for (let i=0; i < w/55; i++) {
      const l=x+H(3.9*i+w)*(w-50), a=y+4+H(i*8.1+y)*(h-6);
      P.line(c, [[l,a],[l+23,a-1.6],[l+50,a+.6]], P.a(dark,.42), 1.2);
    }
  };
  const wains = (c, y, h, col) => {
    c.fillStyle = P.lg(c, 0, y-h, 0, y, '#46263b', col, '#4a2933'); c.fillRect(-60,y-h,1720,h);
    for(let i=-1;i<17;i++) {
      const x=i*100+6;
      P.rr(c, x, y-h+12, 88, h-23, 3, null, '#48283c', 3);
      P.rr(c, x+5, y-h+16, 78, h-32, 2, null, P.a(brass,.45), 1.5);
      P.star(c, x+44, y-h*.5, 7, P.a(brass,.4));
    }
    timber(c,-60,y-h-8,1720,12,col); timber(c,-60,y-10,1720,10,col);
  };
  const bookColors = ['#975345','#a07448','#377e83','#573759','#9c3751','#4f7ca1','#bc7540','#824a6b'];
  const shelf = (c,x,y,w,h,rows,col,seed,old) => {
    const rh=h/rows, dark=P.mix(col,'#1e132a',.72), width=w-12;
    P.rr(c,x-8,y-10,w+16,h+15,5,dark,ink,3);
    for(let r=0;r<rows;r++) {
      const bottom=y+rh*(r+1)-6;
      let a=6, n=0;
      while (a<width-6) {
        const key=seed+r*11+n++*7.7, bw=Math.min(width-a, 9+H(key)*12), bh=(rh-10)*(.6+H(2*key)*.39);
        const tint=old? P.mix('#eef4ff','#9096ba',H(key*4)) : bookColors[Math.floor(H(key*4)*8)];
        const tilt=a>24&&H(key+9)>.85 ? .15:0;
        if(tilt) a+=bh*.13;
        P.at(c,x+a,bottom,1,-tilt,()=>{
          c.fillStyle=tint; c.fillRect(0,-bh,bw-1,bh);
          c.fillStyle='#ffffdf4d'; c.fillRect(0,-bh,1.7,bh);
          c.fillStyle='#240d392f'; c.fillRect(bw*.7,-bh,bw*.3,bh);
          if (!old) {
            c.fillStyle='#ffdf8dc9'; c.fillRect(2,-bh+4,bw-5,1.6); c.fillRect(2,-6,bw-5,1.6);
            if(bw>15) P.star(c,bw*.46,-bh*.46,4,brass);
            else if (bh>30) c.fillRect(2,-bh+8,bw-5,4);
          }
        });
        a+=bw+.5;
      }
      c.fillStyle=P.lg(c,0,bottom-rh+7,0,bottom,'#1d113790','#24123409','#130d2f46'); c.fillRect(x,bottom-rh+7,w,rh-7);
      c.fillStyle=col; c.fillRect(x,bottom,w,6); c.fillStyle=P.a(old?'#d5dcff':brass,.54); c.fillRect(x,bottom,w,1.8);
    }
    for(const l of [x-6,x+w-6]) {
      P.rr(c,l,y-4,12,h+6,2,P.lg(c,l,0,l+12,0,P.mix(col,'#ffe7cd',.43),col,dark),dark,2);
      for(const a of [y+8,y+h-16]) P.rr(c,l-1,a,14,5,1,old?'#9396bc':brass,ink,1.3);
    }
    timber(c,x-10,y-11,w+20,12,col);
  };
  const parquet = (c,col,seed) => {
    K.floor(c,440,col,seed,30);
    const x = (u,v) => 800 + (u-800)*(v-180)/720;
    for(let i=0;i<30;i++) {
      const left=-1100+i*3800/30, y=475+H(i*7+seed)*280;
      P.line(c,[[x(left,y),y],[x(left+126,y),y]],'#39213970',2);
      for(let k=0;k<10;k++){
        const ay=447+H(i*3+k*7)*400, u=left+H(i*9.7+k)*120;
        P.line(c,[[x(u,ay),ay],[x(u+4,ay+38),ay+38],[x(u,ay+82),ay+82]],k%3?'#47213932':'#ffddaa42',1.5);
      }
    }
    haze(c,800,858,1030,324,'#2a1733',.36);
  };
  const lamp = (c,x,y,s,cool=false) => P.at(c,x,y,s,0,()=>{
    const f=cool?'#a8e8ff':'#ffc25e';
    p(c,'M0-230V-50M-7-26Q-13-50 0-50Q13-50 7-26',null,ink,4);
    p(c,'M-17-16L0-39L17-16L13 14L0 28L-13 14Z',brass,ink,3);
    p(c,'M-15-14L0-19L15-14L11 12L0 17L-11 12Z',P.lg(c,0,-19,0,17,f,'#fffde2',f),ink,2);
    p(c,'M-7-16L-5 15M7-16L5 15M-17-17H17M-13 13H13M0 30V37',null,ink,2);
    P.e(c,0,38,3,4,brass,ink,1.5); P.glow(c,0,0,85,f,.65);
  });
  // 風防・真鍮の透かし・枠石を重ねた多弁の薔薇窓
  const glassRose = (c,x,y,r,colors,n) => P.at(c,x,y,r/100,0,()=>{
    const lead='#564367';
    P.e(c,0,0,100,100,P.lg(c,-70,-100,90,100,'#cceeff','#fffbd1','#ffc589'),lead,8);
    for(let j=0;j<n;j++) P.at(c,0,0,1,j*P.TAU/n,()=>{
      const f=colors[j%colors.length];
      p(c,'M0-96 C-46-78-20-49 0-24 C20-49 46-78 0-96Z',P.lg(c,0,-96,0,-24,f,'#fffcda'),lead,3.2);
      p(c,'M0-88Q-21-70 0-49Q21-70 0-88Z',P.a('#fffdf4',.52),lead,1.8);
      P.star(c,0,-69,9,f); P.e(c,0,-36,5,5,f,lead,2.1);
      P.at(c,0,0,1,Math.PI/n,()=>P.e(c,0,-87,9,9,'#fff5b5',lead,2.6));
    });
    P.e(c,0,0,98,98,null,brass,3); P.e(c,0,0,29,29,'#f9df98',lead,4);
    P.e(c,0,0,23,23,'#fffadc',lead,1.7); P.star(c,0,0,18,'#de8b45');
  });
  const lancet = (c,x,i,night) => P.at(c,x,320,1,0,()=>{
    const col=SIX[i][0], lead='#64506d', color=P.mix(col,night?'#1a234e':'#fff1c2',night ? .36:.32);
    const d='M-53 0V-169Q-53-215 0-249Q53-215 53-169V0Z';
    p(c,d,'#947b91',ink,30); p(c,d,null,'#eed5be',23); p(c,d,null,'#b28d84',14);
    p(c,d,P.lg(c,0,-240,0,0,color,night?'#b8a6da':'#fff3d1',color),lead,6);
    for(let j=0;j<3;j++) P.at(c,-34+j*34,0,1,0,()=>{
      p(c,'M-16 0V-119Q-16-142 0-155Q16-142 16-119V0',null,lead,3);
      for(let k=0;k<3;k++) P.at(c,0,-24-k*42,1,0,()=>{
        p(c,'M0-22L16 0L0 22L-16 0Z',P.a(k%2?col:ivory,.44),lead,1.6);
        P.e(c,0,0,3.6,4,'#fff5b0');
      });
    });
    glassRose(c,0,-182,39,[col,'#ffc679','#b0dff2'],8);
    P.rr(c,-74,0,148,12,2,'#efceb3',lead,2.4);
    if(!night) P.glow(c,0,-96,130,'#ffd8a2',.55);
  });
  const banner = (c,x,col,word) => P.at(c,x,100,1,0,()=>{
    const d='M-36 0H36V194L0 166L-36 194Z';
    P.at(c,8,7,1,0,()=>p(c,d,'#26133952'));
    const deep=P.mix(col,'#230f39',.47);
    p(c,d,P.lg(c,-36,0,36,0,deep,col,P.mix(col,'#ffdbb9',.21),col,deep),ink,3);
    p(c,'M-30 4V181L0 158L30 181V4M-26 9V42L0 61L26 42V9M-26 113L0 136L26 113',null,brass,2);
    p(c,'M-12 26L0 39L12 26L0 19Z M-7 145L0 152L7 145L0 137Z',brass);
    P.e(c,0,87,27,27,deep,brass,2); P.glyph(c,word,0,87,39,ivory,2.1);
    p(c,'M-44 0H44M-25 0L0-32L25 0',null,ink,6);
    p(c,'M-44-1H44M-25-1L0-33L25-1',null,brass,2.7);
    for(const a of [-44,44]) P.e(c,a,0,5,5,brass,ink,1.7);
    P.at(c,0,-33,.78,0,()=>A().peg(c));
  });
  const fluted = (c,x,deep=false) => P.at(c,x,0,1,0,()=>{
    const light=deep?'#b5bde1':'#fff0ce', shade=deep?'#747ba3':'#caa591', line=deep?'#2a2952':'#86627a';
    const stone=P.lg(c,-27,0,27,0,line,light,shade,line);
    P.rr(c,-26,-10,52,452,0,stone,line,3);
    for(const a of [-14,0,14]) {
      P.rr(c,a-4,92,8,300,4,null,P.a(line,.62),2);
      P.line(c,[[a-3,94],[a-3,390]],P.a(light,.65),1.7);
    }
    for(const y of [40,395]) {
      P.rr(c,-33,y,66,30,4,stone,line,3);
      for(const l of [y-3,y+25]) P.rr(c,-40,l,80,9,3,stone,line,2.5);
      for(let k=-2;k<=2;k++) P.star(c,k*13,y+15,7,line);
    }
  });
  // 六つの塔の しるし（塔ごとに ひとつの言葉）
  const SIX = [['#c8503f', 'ig'], ['#3f78b8', 'ak'], ['#7a5ab0', 'ruf'], ['#4a9a6a', 'sil'], ['#c88a34', 'lumi'], ['#b0527c', 'sana']]; S.SIX = SIX;
  const chandelier = (c,x,y,s) => P.at(c,x,y,s,0,()=>{
    p(c,'M0-210V-68L-87 0Q-48 38 0 12Q48 38 87 0L0-68V10',null,ink,5);
    p(c,'M0-210V-68L-87 0Q-48 38 0 12Q48 38 87 0L0-68V10',null,brass,2.5);
    P.e(c,0,0,90,15,null,ink,11); P.e(c,0,0,90,15,null,'#ce9045',7); P.e(c,0,-2,90,15,null,'#fff4be',1.8);
    for(let j=0;j<10;j++) {
      const a=j*P.TAU/10;
      P.at(c,90*Math.cos(a),15*Math.sin(a),1,0,()=>{
        P.rr(c,-4,-23,8,18,2,ivory,ink,1.8);
        p(c,'M-6 5L0 20L6 5Z',brass,ink,1.6);
        P.glow(c,0,-30,42,'#ffbe53',.74);
        p(c,'M0-38Q-10-24 0-23T0-38Z','#fff9c1');
      });
    }
    p(c,'M0 10L-12 31L0 56L12 31Z',brass,ink,2);
    P.star(c,0,31,10,ivory); P.glow(c,0,-20,172,'#ffb448',.32);
  });
  const table = (c,x,y,s,feast) => P.at(c,x,y,[s,1],0,()=>{
    haze(c,140,feast?72:107,270,38,'#34132b',.53);
    for(const a of [22,244]) {
      c.save(); if(feast) c.scale(1,.69);
      P.rr(c,a,16,24,98,3,P.lg(c,a,0,a+24,0,'#472444','#b66638','#4c2930'),ink,2.4);
      for (const b of [62,101]) P.rr(c,a-4,b,32,8,2,'#bb7543',ink,2);
      c.restore();
    }
    p(c,'M-80 0H322L362 35H-80',P.lg(c,0,0,0,35,'#bb7648','#f4b46c'),ink,3);
    timber(c,-80,35,442,16);
    if (feast) {
      p(c,'M-80 3H319L354 35V51Q316 44 280 51T210 51T140 51T70 51T0 51T-80 51Z',P.lg(c,0,3,0,70,'#edd3be','#fff8de','#c79293'),'#653344',2.5);
      p(c,'M-80 45Q-40 38 0 45T70 45T140 45T210 45T280 45T354 45',null,'#b87643',3);
      for (let i=2;i<5;i++) P.at(c,i*66+12,13,1,0,()=>{
        P.e(c,0,0,25,6,'#fbefd3','#674363',1.7); P.e(c,0,0,19,4,null,'#ebbd6b',1.4);
        if(i!==3) {
          P.e(c,0,-6,17,9,P.lg(c,0,-14,0,1,'#ffe293','#bc4a19'),ink,1.6);
          p(c,'M-10-8l4-5M-2-8l4-5M6-8l4-5',null,'#fff3ad',2);
        }
        p(c,'M30-3V-22M23-3H37',null,ink,4); p(c,'M30-3V-22M23-3H37',null,brass,2);
        p(c,'M19-32Q19-6 30-12Q41-6 41-32Z',brass,ink,1.8);
        P.e(c,30,-32,11,3,'#71333c',ivory,1.6);
      });
    } else {
      P.at(c,146,16,.85,0,()=>A().book(c,{t:0,seed:1}));
      P.at(c,18,20,.65,0,()=>A().bookpile(c,{t:0}));
      P.at(c,216,14,.88,.14,()=>A().feather(c,{}));
    }
  });
  S.hall = {
    name: '大広間', bgm: 'school', amb: '#cbbcd0', lights: [[400, 210, 300, '#ffe6b0'], [1200, 210, 300, '#ffe6b0'], [800, 260, 420, '#fff0cc']],
    back(c) {
      const night=HV.stage && HV.stage.time==='night';
      wall(c, '#c69580', 440, 3);
      for (let i=0;i<8;i++) if(i!==3 && i!==4) P.at(c,100+i*200,0,1,0,()=>{
        const d='M-97 342V143Q-97 38 0 10Q97 38 97 143V342';
        p(c,d,P.lg(c,0,0,0,342,'#463258','#a47077','#ecd1b4'),ink,19);
        p(c,d,null,'#d2a178',14); p(c,d,null,'#fceac2',3);
      });
      [100,300,500,1100,1300,1500].forEach((x,i)=>lancet(c,x,i,night));
      [0,200,400,600,1000,1200,1400,1600].forEach(x=>fluted(c,x));
      // 中央の大窓を上に寄せる。右下の壁には実際に選べる空き鉤だけが残る。
      p(c,'M646 338V0H954V338Z',P.lg(c,0,0,0,338,'#5b425f','#c79586','#efc9a8'),ink,4);
      for(const x of [662,938]) P.rr(c,x-10,-10,20,345,3,P.lg(c,x-10,0,x+10,0,'#855674','#ffdaab','#86536d'),ink,2);
      P.e(c,800,132,127,127,'#976644',ink,5); P.e(c,800,132,122,122,'#543853',brass,5);
      glassRose(c,800,132,110,SIX.map(q=>q[0]),12);
      P.glow(c,800,160,184,night?'#acbfff':'#fff1be',night ? .31:.64);
      if(night) { c.fillStyle='#15206652'; c.fillRect(-60,0,1720,440); }
      else for(const x of [100,300,500,1100,1300,1500]) haze(c,x,265,165,155,'#fff3b8',.25);
    },
    mid(c) {
      const night=HV.stage && HV.stage.time==='night';
      [200,400,600,1000,1200,1400].forEach((x,i)=>banner(c,x,SIX[i][0],SIX[i][1]));
      wains(c,440,92,'#a75f39'); K.tiles(c,440,'#e0c5ae','#9b777d',3);
      if(!night) for(let i=0;i<6;i++) {
        const x=[100,300,500,1100,1300,1500][i], dx=x<800?180:-180;
        K.beam(c,x,174,86,535,dx,ivory,.16);
        haze(c,x+dx,578,167,54,SIX[i][0],.32);
        P.at(c,x+dx,578,[1,.38],0,()=>{ c.globalAlpha=.23; glassRose(c,0,0,76,[SIX[i][0],ivory],8); });
      }
      K.carpet(c,730,870,534,1066,440,970,'#b43855',brass);
      for(let i=0;i<12;i++) for(const s of [-1,1]) {
        const x=800+s*(61+i*12), y=509+i*32;
        P.star(c,x,y,5+i*.65,brass);
      }
      haze(c,800,497,472,35,'#48213b',.5);
      p(c,'M470 440H1130L1170 474H430Z','#f2d6ac',ink,3);
      P.rr(c,430,474,740,20,2,P.lg(c,0,474,0,494,'#ffdaa4','#b88868','#85515c'),ink,3);
      p(c,'M730 440H870L886 474V494H714V474Z','#9c3654',ink,2.6);
      p(c,'M740 440L726 474V494M860 440L874 474V494',null,brass,4);
      table(c,0,446,1,true); table(c,1600,446,-1,true);
      for(const x of [300,1300]) chandelier(c,x,78,.77);
      if (night) for (const x of [100,500,1100,1500]) lamp(c,x,208,.92);
    },
    anim: dust(ivory,60,1480),
    front(c) { edge(c,'#2a1836'); },
  };
  const casement = (c,x,night,right) => P.at(c,x,333,1,0,()=>{
    const d='M-74 0V-177Q-74-236 0-274Q74-236 74-177V0Z';
    p(c,d,null,ink,29); p(c,d,null,'#ca8b5e',22); p(c,d,null,brass,14);
    p(c,d,P.lg(c,0,-274,0,0,...(night?NIGHT:DAY)),ink,7);
    c.save(); c.clip(P.path(d));
    if(night) {
      for(let i=0;i<45;i++) P.e(c,H(i*13)*148-74,-265+H(x+i)*195,1.5,1.6,'#fff1c2');
      if(right) { P.glow(c,21,-133,78,'#ffeabd',.48); P.e(c,21,-133,16,16,'#fff2c9'); }
    } else P.cloud(c,-32,-140,.54,'#ffffff','#c8eaff');
    p(c,'M-78 0V-48L-34-110L-12-63L14-82L68-31V8Z',night?'#353a6c':'#9abcce');
    P.tower(c,right?-44:37,-19,32,74,night?'#656399':'#e6c3a2',night?'#383968':'#507da9',night,{win:2});
    for(let j=0;j<11;j++) P.pine(c,-84+j*17,12,31+H(j+x)*45,night?'#282454':'#529879');
    p(c,'M-74-175Q-47-174 0-223Q47-174 74-175 M-74-123H74 M-74-67H74 M-74-15H74 M-36-184V0M36-184V0M0-214V0',null,'#543852',4);
    p(c,'M-72-266L72-103V-44L-72-207Z M-72-186L72-23V-10L-72-173Z','#fffce41f');
    glassRose(c,0,-207,37,night?['#8397ef','#79cef1']:['#42babc','#fade8d'],8);
    c.restore(); timber(c,-95,-4,190,16);
    P.glow(c,0,-101,168,night?'#718bff':'#ffe48b',night ? .38:.55);
  });
  const vial = (c,x,y,s,tint) => P.at(c,x,y,s,0,()=>{
    p(c,'M-6-52V-36C-6-32-25-26-18-10Q-16 0 0 0T18-10C25-26 6-32 6-36V-52Z','#d1fff86b',ink,2.6);
    p(c,'M-15-21C-24 4 24 4 15-21Z',P.lg(c,0,-22,0,0,tint,ink));
    P.e(c,0,-21,15,4,tint); P.rr(c,-7,-58,14,8,2,'#bd8151',ink,2);
    P.rr(c,-10,-52,20,6,2,brass,ink,2);
    p(c,'M-3-41V-36M-13-19Q-12-26-6-28',null,'#fffde9',3);
    P.e(c,7,-13,2,2,'#ffffffb0'); P.e(c,0,-17,1.2,1.2,'#ffffffb0');
  });
  const bottles = (c,x,y,n) => {
    const mix=['#37ebd6','#eb6390','#fbb152','#ba81fe','#8fd055'];
    for(let i=0;i<n;i++) vial(c,x+i*32,y,.5+.36*H(i+x),mix[(i+x)%5]);
  };
  S.class = {
    name: 'ウル語教室', bgm: 'class', amb: '#dccbc6', lights: [[260, 260, 420, '#fff2cc'], [1340, 260, 320, '#ffe6b0']],
    back(c) {
      wall(c,'#dc9568',440,6); casement(c,116,false,false); casement(c,320,false,true);
      for(const x of [12,218,424,1116,1352,1588]) {
        P.rr(c,x-15,-40,30,454,2,P.lg(c,x-15,0,x+15,0,'#563040','#b06443','#653443'),ink,3);
        P.line(c,[[x-6,0],[x-6,366]],'#ebaa676b',2);
      }
      timber(c,-60,36,1720,23);
      for(const x of [424,1116]) P.at(c,x,50,[x===424?1:-1,1],0,()=>{
        p(c,'M-142-9H0V126Q-46 41-142 10Z M142-9H0V126Q46 41 142 10Z','#7e443b',ink,3);
        p(c,'M-95 13Q-38 24 0 93Q38 24 95 13',null,brass,3);
        P.crest(c,0,26,1.4);
      });
      for (const x of [116,320]) bottles(c,x-57,329,5);
    },
    mid(c) {
      wains(c,440,70,'#9b5742');
      P.rr(c,516,104,573,253,7,'#4823396e'); P.rr(c,520,96,560,252,5,P.lg(c,520,96,1080,348,'#e6a560','#693639','#aa6744'),ink,4);
      P.rr(c,531,106,538,232,2,P.lg(c,536,110,1064,332,'#17444c','#376e60','#1e4045'),ink,4);
      P.rr(c,542,117,516,210,3,null,'#d2fff154',1.5);
      for(let i=0;i<80;i++){
        const x=562+H(i)*356, y=125+H(i*9)*178;
        P.line(c,[[x,y],[x+104,y-12]],'#f3fced0b',H(i*19)*8+1);
      }
      for(const x of [529,1071]) for (const y of [104,340]) P.e(c,x,y,5,5,brass,ink,1.6);
      timber(c,552,340,492,14);
      [[600,'#fff'],[650,'#ffd0dc'],[690,'#fff2a0']].forEach(q=>P.rr(c,q[0],334,26,7,3,q[1]));
      P.rr(c,940,330,50,12,3,'#6a5a8a',ink,2);
      ['ruf','ig','ak'].forEach((w,i)=>{
        const x=610+i*88;
        P.e(c,x,172,35,35,null,'#fffacd78',1.6);
        P.glyph(c,w,x,172,54,['#dcffe1','#ffb590','#a8edf9'][i],1.9);
        if(i<2) P.star(c,x+44,172,7,'#fffacd');
      });
      p(c,'M570 222Q686 218 830 222M833 224L857 229 M948 192V207L940 199M948 207L956 199',null,'#ffe8b5a3',2);
      c.fillStyle='#fffce6'; c.font='bold 22px serif';
      ['どれを','どうする'].forEach((q,i)=>{
        P.rr(c,862,142+i*66,176,46,8,null,'#ffe895bf',2.5);
        c.fillText(q,884,173+i*66);
      });
      c.fillText('言葉は、ならべた順に効く',566,262); c.font='18px serif';
      c.fillStyle='#ffdcc0'; c.fillText('※ 人にむかって イグ は いけません',566,300);
      P.at(c,473,214,.8,.12,()=> {
        p(c,'M-35-58H35V58H-35Z','#ffe5b6','#794450',3);
        for(const y of [-58,58]) P.rr(c,-40,y-5,80,10,4,'#e5b881',ink,2);
        for(const r of [27,23]) P.e(c,0,-18,r,r,null,'#986161',1.4);
        P.star(c,0,-18,20,'#88455d'); p(c,'M-22 22H23M-22 29H16M-22 36H20',null,'#b77c61',2);
      });
      shelf(c,1162,118,148,297,5,'#925139',4); shelf(c,1416,118,172,297,5,'#925139',9);
      for (const y of [160,236,312]) { timber(c,1322,y,80,8); bottles(c,1347,y,2); }
      bottles(c,1188,106,4); bottles(c,1430,106,5);
      lamp(c,218,121,.74); lamp(c,1362,79,.63);
      parquet(c,'#b67144',5); table(c,-162,441,1,false); table(c,1674,511,-1,false);
      for(const x of [116,320]) {
        K.beam(c,x,141,125,526,284,'#fff2be',.22);
        K.beam(c,x+57,160,7,482,255,'#fffada',.21);
        for (let i=0;i<3;i++) P.at(c,x+186+i*50,506,1,0,()=>{
          p(c,'M-26-46H14L99 44H54Z M61 52H106L162 114H113Z','#fff19e40');
        });
        haze(c,x,270,290,204,'#ffc678',.19);
      }
    },
    anim: dust(ivory,50,675),
    front(c) {
      edge(c,'#35203f');
      for(const x of [-86,1230]) {
        P.rr(c,x,788,460,204,3,'#542f32',ink,4);
        timber(c,x-10,766,480,25);
      }
      P.at(c,60,772,1.5,0,()=>A().bookpile(c,{})); P.at(c,1560,772,1.5,0,()=>A().book(c,{t:0,seed:1}));
    },
  };
  // 天文盤の窓にハルヴェルンの古い「裏がえし」のしるし。
  const dial = c => P.at(c,800,195,1,0,()=>{
    for(const a of [193,169]) P.e(c,0,0,a,a,null,'#e8b97166',2);
    for(let i=0;i<36;i++) P.at(c,0,0,1,P.TAU*i/36,()=>{
      p(c,'M0-161V-171',null,brass,2);
      if(i%3===0) P.star(c,0,-180,8,brass);
    });
    P.e(c,0,0,156,156,P.lg(c,-150,0,150,0,'#634259','#f2c481','#7a4b51'),ink,5);
    P.e(c,0,0,145,145,'#402f56',ink,3);
    glassRose(c,0,0,137,['#58e4dc','#7ba2ea','#9986d4','#ffc376'],12);
    P.e(c,0,0,43,43,'#3d4871',brass,3);
    P.glyph(c,'non',0,0,48,'#fffad5',1.9);
    P.glow(c,0,50,295,'#86cdfe',.47);
  });
  const balcony = (c,x) => P.at(c,x,179,1,0,()=>{
    p(c,'M0 0H575V55H0Z','#2519347f');
    for(let j=0;j<17;j++) P.at(c,15+34*j,0,1,0,()=>{
      p(c,'M0 0V59',null,ink,9); p(c,'M0 0V59',null,'#ce8856',5);
      p(c,'M0 13L-9 28L0 44L9 28Z','#d99f65',ink,1.7); P.star(c,0,28,6,ivory);
    });
    timber(c,0,-3,576,10); timber(c,0,53,576,16);
    p(c,'M0 68H576V76L550 88H10Z','#37193495');
  });
  S.library = {
    name: '大図書館', bgm: 'library', amb: '#a594b0', lights: [[800, 240, 420, '#dfe8ff'], [330, 430, 260, '#ffd890'], [1270, 430, 260, '#ffd890']],
    back(c) {
      c.fillStyle=P.lg(c,0,0,0,440,'#2d254d','#5e4668','#ac7379'); c.fillRect(-60,0,1720,440);
      for(const x of [358,536,944,1112]) shelf(c,x,57,139,336,7,'#61435c',40+x);
      haze(c,800,240,470,390,'#524576',.69);
      dial(c);
      for(const x of [598,1002]) lamp(c,x,252,.69);
      wains(c,440,52,'#6a3850');
    },
    mid(c) {
      for(const a of [-40,336,1102,1310]) shelf(c,a,a===336||a===1102?29:-25,a===336||a===1102?162:330,a===336||a===1102?390:444,7,'#8a4b37',a);
      for(const x of [-50,1074]) balcony(c,x);
      for(const x of [306,528,1072,1294]) fluted(c,x);
      for(const x of [306,1294]) lamp(c,x,138,1.12);
      for(const s of [-1,1]) P.at(c,800,0,[s,1],0,()=>{
        p(c,'M280 240V-14H58Q234 34 247 240Z','#66334a',ink,3);
        p(c,'M122 0Q234 44 260 213 M153 0Q236 42 264 163',null,brass,3);
        for(let j=0;j<4;j++) P.star(c,208+j*14,16+j*18,10-j,brass);
      });
      parquet(c,'#925741',8);
      haze(c,800,650,604,90,'#311037',.48);
      p(c,'M560 470H1040L1180 660H420Z',P.lg(c,0,470,0,660,'#442958','#71427f','#56306d'),brass,5);
      p(c,'M596 484H1004L1120 646H480Z',null,'#ffdda887',2.4);
      for(let j=0;j<16;j++) {
        const x=435+j*48;
        P.star(c,x,653,7,brass); P.star(c,573+j*30,477,6,brass);
        P.line(c,[[x,662],[x-4+(x-435)/90,669]],brass,2.6);
      }
      P.at(c,800,555,[1,.34],0,()=>{
        for(const r of [110,188,207]) P.e(c,0,0,r,r,null,'#f9cd8177',4);
        for(let i=0;i<8;i++) P.at(c,0,0,1,P.TAU*i/8,()=>{
          p(c,'M0-180L-25-89L0-40L25-89Z','#fad58b48','#fad58b75',3);
          P.star(c,0,-162,13,brass);
        });
      });
      for(const x of [330,1270]) P.at(c,x,430,1,0,()=>{
        haze(c,0,76,148,37,'#381839',.6);
        for(const a of [-81,81]) P.rr(c,a-8,14,16,62,2,'#8b4a34',ink,2.5);
        timber(c,-100,0,200,18);
        P.at(c,-46,0,.71,0,()=>A().bookpile(c,{}));
        P.at(c,12,0,.72,-.37,()=>A().feather(c,{}));
        p(c,'M56 0V-41',null,brass,6);
        p(c,'M24-38Q56-75 88-38Z','#278571',ink,2.8);
        P.e(c,56,-38,32,4,'#ffe5aa',ink,1.7); P.glow(c,56,-29,110,'#ffb542',.82);
      });
      K.beam(c,742,167,124,536,160,'#c3f6ff',.25); K.beam(c,883,160,48,525,167,'#d5faff',.18);
      haze(c,800,265,465,284,'#73caff',.12);
    },
    anim: dust('#fff2bf',270,1060),
    front(c) {
      shelf(c,-64,513,126,427,5,'#482538',6); shelf(c,1538,513,126,427,5,'#482538',17);
      edge(c,'#1a103c');
      P.at(c,190,850,1.8,0,()=>A().bookpile(c,{}));
    },
  };
  const fern = (c,x,y,s,a,shade) => P.at(c,x,y,s,a,()=>{
    p(c,'M0 0Q-23-56 0-112Q25-54 0 0',shade,'#284f4c',1.8);
    p(c,'M0-4Q-4-46 0-102 M-2-36l-7-13 M-2-52l-7-13 M-2-68l-5-12 M-1-42l9-12 M-1-59l8-13',null,'#e0ffc778',1.5);
  });
  const basket = (c,x,y,n) => P.at(c,x,y,1,0,()=>{
    p(c,'M0-235V-82L-43-5M0-82L43-5',null,'#704a36',3);
    p(c,'M-44-5Q-42 31 0 32Q42 31 44-5Z',P.lg(c,-44,0,44,0,'#994837','#eca860','#783538'),ink,2.8);
    p(c,'M-31 6Q0 23 31 6M-26 14Q0 30 26 14',null,brass,3);
    for(let i=0;i<6;i++) {
      const len=36+H(i*7+n)*76;
      P.at(c,-48+i*18,0,[i%2?1:-1,len/90],0,()=>{
        p(c,'M0 0Q11 20 4 51T7 90',null,'#3a7955',3);
        for(let j=0;j<6;j++) P.at(c,5,j*14+11,j%2?[1,.8]:[-1,.8],0,()=>{
          p(c,'M0 0Q-20-2-12 21Q4 12 0 0',j%3?'#47a262':'#9ac552','#275851',1.2);
        });
      });
    }
    P.leafMass(c,0,-11,53,16,['#156056','#47a865','#9cdb5b'],n,22,13);
    P.flowers(c,-45,45,-30,-4,[['#ff6d87','#b584ec','#f09646'][n%3],ivory],n,11,6);
    P.leaves(c,0,-19,48,16,'#beec77',n,24,16);
  });
  const canopy = c => {
    for(let i=0;i<18;i++) {
      const x=-62+i*104, y=418-H(i)*38, size=72+H(i*17)*46;
      P.leafMass(c,x,y,size,size*.59,['#266b5b','#418d5e','#85c464'],i*4,27,18);
      for(let j=0;j<6;j++) fern(c,x,y+44,.7+H(i*32+j)*.7,-1.1+j*.42,['#347f5b','#72b254','#98cc58'][j%3]);
      P.flowers(c,x-48,x+48,y-39,y+26,['#ff947a','#fff9d0','#f7c44e'],i*12,9,4.5);
    }
    for(const x of [65,1535]) {
      P.at(c,x,441,1,0,()=>{
        p(c,'M-17 0Q-29-114-11-224H11Q6-114 19 0Z',P.lg(c,-22,0,19,0,'#5f4132','#d09f54','#663e3a'),ink,3);
        for(let i=0;i<14;i++) p(c,'M-11-8Q0 4 11-8',null,'#60353580',2),c.translate(0,-15);
        for(let i=0;i<17;i++) fern(c,0,0,1.52+H(i)*.68,-2.02+i*.25,['#186955','#4b9a50','#86bd4e'][i%3]);
      });
    }
  };
  S.greenhouse = {
    name: '大温室', bgm: 'garden', out: 1, amb: '#e8f4dc', lights: [[800, 160, 700, '#fffbe0']],
    back(c) {
      K.sky(c,'#5baad9','#a5dbeb','#e4f4cf','#fff8be');
      [[300,110,.8],[980,70,.9],[1420,150,.7]].forEach(q=>P.cloud(c,...q,'#fff7de','#d8ecf2'));
      P.hill(c,322,28,3,'#95c39c');
      for(let i=0;i<42;i++) P.pine(c,H(i*3)*1600,375+H(i)*20,60+H(i*7)*52,'#68b192');
      P.glow(c,584,118,342,'#ffe9a3',.67);
    },
    mid(c) {
      c.fillStyle='#c6fff522'; c.fillRect(-60,0,1720,440);
      const rail = () => {
        c.strokeStyle='#438076'; c.lineWidth=13; c.stroke();
        c.strokeStyle='#e4edbd'; c.lineWidth=7; c.stroke();
        c.strokeStyle='#ffffe4'; c.lineWidth=2; c.stroke();
      };
      for(let i=0;i<=10;i++) {
        const x=i*160;
        c.beginPath(); c.moveTo(x,440); c.lineTo(x,190); c.quadraticCurveTo(x,60,800+(x-800)*.34,-40); rail();
        P.at(c,x,182,1,0,()=>{
          p(c,'M0 161V57Q0-6 80 3Q160-6 160 57V161M0 59Q28 48 31 11M160 59Q132 48 129 11',null,'#397765',4);
          P.e(c,0,0,9,9,brass,ink,1.6); P.star(c,0,0,8,ivory);
          p(c,'M32 11L67 9L20 115L7 115Z M74 11H83L43 96H35Z','#ffffed49');
        });
      }
      for(let i=0;i<4;i++) {
        const y=[430,312,198,96][i]; c.beginPath(); c.moveTo(-60,y); c.quadraticCurveTo(800,y-i*19,1660,y); rail();
      }
      canopy(c);
      for(let i=0;i<5;i++) basket(c,316+242*i,121+Math.abs(i-2)*19,i);
      K.meadow(c,436,['#bfab7e','#b79b69','#9a7c60','#6a5548'],4,{amp:2,blades:['#6db254','#93cc62','#4f964c']});
      for(const x of [0,1600]) P.at(c,x,456,[x?-1:1,1],0,()=>{
        haze(c,240,71,340,52,'#502634',.6);
        p(c,'M-60 0H520L560 58H-60Z',P.lg(c,0,0,0,58,'#7a5244','#5a3a38'),ink,3.4);
        for(let r=0;r<3;r++) for(let i=0;i<12;i++) {
          const a=-23+i*45+r*10, b=14+r*18;
          P.leafMass(c,a,b,12,7,['#236753','#87c652'],i+r*9,7,6);
          if((i+r)%3===0) P.e(c,a,b-6,5,5,['#e2574c','#f0b84e'][i%2]);
        }
        timber(c,-60,56,620,21); p(c,'M520 0L560 56',null,'#6a4533',10);
      });
      K.path(c,[[800,438],[800,520],[800,640],[800,990]],100,390,P.lg(c,0,440,0,800,'#f0e2c8','#d4bc9c'),'rgba(110,80,70,.35)');
      K.pebbles(c,560,1040,460,820,60,3,['rgba(150,120,100,.4)','rgba(255,250,230,.5)']);
      for(const x of [300,470,900,1130]) {
        K.beam(c,x,0,x===470?118:49,720,204,'#fffbd0',.27);
        haze(c,x+170,536,113,90,'#ffffaa',.24);
      }
    },
    anim: dust('#fff6b8',60,1470),
    front(c) {
      K.frontLeaves(c,35,30,'#137359',5,110); K.frontLeaves(c,1570,20,'#187551',9,110);
      K.frontGrass(c,'#216349',4,747);
      for(const x of [0,1600]) for(let i=0;i<9;i++) fern(c,x,758,1+H(i)*.8,-1.5+i*.4,i%2?'#237650':'#276456');
    },
  };
  const settee = (c,x,side) => P.at(c,x,540,[side,1],0,()=>{
    haze(c,0,0,167,36,'#321735',.63);
    p(c,'M-120 0V-70C-124-150-90-164 0-164C90-164 100-150 104-90L118-88C132-80 130 0 122 0Z',P.lg(c,0,-164,0,0,'#7288bb','#395586','#302852'),ink,4);
    p(c,'M-110-65Q-124-167 0-155Q100-154 97-78',null,brass,2.8);
    p(c,'M-91-134L-4-56L62-110L15-151L-46-93L1-60L55-108L93-79 M-86-83L0-111L51-79M-60-112L-106-66M-16-149L58-96',null,'#1c153940',2.8);
    for(const a of [-60,0,56]) P.e(c,a,-107,4,4,brass,ink,1.7);
    p(c,'M-104-46H100C116-46 116-14 100-14H-104C-120-14-120-46-104-46Z',P.lg(c,0,-46,0,-14,'#7a94cc','#4f68a4'),ink,3.4);
    P.at(c,-54,-73,1,-.3,()=>{
      p(c,'M-37-31Q-5-21 28-34Q20-2 30 27Q6 22-32 34Q-21 5-37-31Z',P.lg(c,0,-32,0,34,'#ffcc79','#be6230'),ink,3);
      p(c,'M-25 0L-4-21L21 0L-2 22Z',null,ivory,2);
      P.star(c,-3,1,15,ivory);
    });
    for(const x of [-109,109]) P.at(c,x,-72,1,0,()=>{
      P.rr(c,-14,0,28,72,8,'#425382',ink,3);
      P.e(c,0,0,18,17,'#526eaa',ink,3); P.e(c,0,0,11,11,null,brass,1.8); P.star(c,0,0,8,brass);
    });
  });
  const drapes = (c,x) => P.at(c,x,45,1,0,()=>{
    for(const s of [-1,1]) P.at(c,0,0,[s,1],0,()=>{
      const cloth=P.lg(c,49,0,144,0,'#b44555','#f48064','#881e43','#bf4450','#5d1d3a');
      p(c,'M-6 12Q66 132 106 188L89 300Q115 326 155 303Q121 236 116 187Q128 129 144 12Z',cloth,ink,3.5);
      p(c,'M44 18Q98 127 111 186L103 296 M79 12Q76 58 112 166 M128 14Q111 133 114 186Q139 303 147 304',null,'#40062b77',3);
      p(c,'M10 13Q72 129 109 186L94 295Q113 314 151 298',null,brass,3);
      p(c,'M97 194L131 177 M110 186Q124 198 130 228',null,brass,5.5);
      p(c,'M128 222q-6 4-6 19h16q0-16-10-19',brass,ink,1.5);
    });
    timber(c,-162,0,324,13);
    for(const a of [-158,158]) P.e(c,a,6,10,10,brass,ink,2.5);
  });
  S.lounge = {
    name: '談話室', bgm: 'lounge', amb: '#6a62a0', lights: [[800, 400, 460, '#ffb060'], [250, 330, 240, '#ffcf80'], [1370, 330, 240, '#ffcf80']],
    back(c) {
      wall(c,'#a15056',440,9);
      for(let j=0;j<5;j++) for(let i=0;i<22;i++) P.at(c,i*81+(j%2)*40,42+j*81,1,0,()=>{
        p(c,'M-40 0L0-40L40 0L0 40Z',null,'#ffba7f50',2);
        P.star(c,0,0,12,'#ffca8a55');
      });
      for(const x of [430,1170]) {
        casement(c,x,true,x>800); drapes(c,x);
        K.beam(c,x,162,95,478,x>800?-114:114,'#889fff',.2);
      }
      for(const x of [36,1370]) shelf(c,x,118,188,298,5,'#945742',x);
      for(const x of [249,1351]) lamp(c,x,176,.86);
      wains(c,440,74,'#934939');
      P.bricks(c,680,-10,240,452,36,18,'#a87868',6,'#7a4c4c','#d0a088','#54303c');
      P.rr(c,680,-20,240,460,2,null,ink,4);
      for(const x of [688,912]) P.rr(c,x-14,-15,28,455,2,P.lg(c,x-14,0,x+14,0,'#8a473e','#d49d63','#5d2834'),ink,3);
      P.at(c,800,154,1,0,()=>{
        P.e(c,0,0,80,80,P.lg(c,0,-80,0,80,'#542449','#8e2941'),ink,5);
        P.e(c,0,0,72,72,null,brass,3);
        for(let i=0;i<24;i++) P.at(c,0,0,1,i*P.TAU/24,()=>P.star(c,0,-62,i%3?3:7,brass));
        p(c,'M-19 35Q-62 6-49-34M19 35Q62 6 49-34',null,brass,2.7);
        P.crest(c,0,-4,3.4);
      });
      timber(c,658,251,284,24);
    },
    mid(c) {
      parquet(c,'#a16448',12);
      P.at(c,800,580,[1,.214],0,()=>{
        P.e(c,0,0,429,429,P.rg(c,0,0,20,430,'#cc6b59','#b73447','#7a2848'),brass,9);
        for(const r of [190,304,316,406]) P.e(c,0,0,r,r,null,'#ffdf9db0',5);
        for(let i=0;i<32;i++) P.at(c,0,0,1,P.TAU*i/32,()=>{
          p(c,'M-25-361L0-395L25-361L0-327Z',null,brass,2.8); P.star(c,0,-361,14,ivory);
        });
      });
      settee(c,286,1); settee(c,1314,-1);
    },
    anim(c,t) {
      const hearth=HV.world && HV.world.get('fireplace');
      if(!hearth || !hearth.s.fire || hearth.gone || hearth.s.hid) return;
      const a=HV.opts.calm ? .39:.39+.035*Math.sin(t*8)+.016*Math.cos(t*17);
      P.at(c,hearth.x,hearth.y+20,[1,.23],0,()=>P.glow(c,0,0,395,'#ff9438',a));
    },
    front(c) {
      edge(c,'#2b183d');
      for(const x of [38,1562]) P.e(c,x,858,253,175,P.lg(c,0,665,0,852,'#322047','#15122d'),ink,5);
    },
  };
  // 柱と古い天球図。書庫では光源・術による光量の変化を優先して色を抑える。
  const seal = (c,x,y,s) => P.at(c,x,y,s,0,()=>{
    for(const r of [52,59,88,97]) P.e(c,0,0,r,r,null,'#bcd6ffb5',2);
    for(let i=0;i<12;i++) P.at(c,0,0,1,i*P.TAU/12,()=>{
      p(c,'M0-86L-16-59H16Z M0-97V-111',null,'#bedbffb0',1.6);
      P.star(c,0,-67,6,'#bbdcffae'); P.e(c,0,-93,2.7,2.7,'#e5f5ff');
    });
    P.star(c,0,0,50,'#bcdfff8c'); P.star(c,0,0,34,'#e6fcffb0',Math.PI/4);
  });
  const webs = (c,x,s) => P.at(c,x,1,[s,1],0,()=>{
    c.strokeStyle='#cfcbfc88'; c.lineWidth=1.4;
    for(let j=0;j<7;j++) {
      const t=j*Math.PI/12, u=Math.cos(t), v=Math.sin(t), m=Math.max(u,v);
      P.line(c,[[0,0],[u*141/m,v*141/m]],'#c9d4ff84',1.4);
    }
    for(let j=0;j<6;j++) P.at(c,0,0,1,j*Math.PI/12,()=>{
      for(let k=0;k<5;k++) P.at(c,0,0,.28+k*.23,0,()=>p(c,'M103 0Q94 9 99.5 26.65',null,'#d5ddff85',1.2));
    });
  });
  S.ruin1 = {
    name: 'しずかな書庫', bgm: 'ruin', amb: '#4e5196', lights: [[800, 120, 330, '#8fa4e8']],
    back(c) {
      wall(c,'#7375a6',440,3);
      for(let i=0;i<5;i++) P.at(c,160+i*320,440,1,0,()=>{
        const d='M-112 0V-223Q-112-298 0-378Q112-298 112-223V0';
        p(c,d,null,'#2d244f',42); p(c,d,null,'#8684ae',35); p(c,d,null,'#b6c8eb',24);
        p(c,d,P.lg(c,0,-378,0,0,'#15193d','#494c75','#27224c'),'#433762',15);
        if(i!==2) {
          shelf(c,-89,-278,178,260,6,'#585681',60+i,true);
          for(let j=0;j<5;j++) P.at(c,H(i*3+j)*105-52,-302,1,H(j)-.5,()=>{
            p(c,'M0-30V-13L-14-7L-7 5L-23 15L-11 29',null,'#281e4590',1.4);
          });
          haze(c,0,-134,111,187,'#20204a',.72);
        } else {
          seal(c,0,-245,.77); P.glow(c,0,-230,180,'#94a9ff',.37);
        }
        P.rr(c,-116,-16,232,22,4,'#8187ae','#312c55',3);
      });
      for(const x of [0,320,640,960,1280,1600]) {
        fluted(c,x,true);
        for(const s of [1,-1]) P.at(c,x,60,[s,1],0,()=>{
          p(c,'M34 0Q67-31 120-72H78L12 0Z','#929ac3','#382d56',3);
          p(c,'M55-42L28-20L45-25L15 8L28-15L14-12','#2f2953');
        });
      }
      webs(c,24,1); webs(c,1576,-1);
    },
    mid(c) {
      K.tiles(c,440,'#9092bd','#6c6a99',5);
      haze(c,800,460,702,59,'#191532',.68);
      K.beam(c,796,0,162,660,15,'#bbd6ff',.24);
      for(const x of [320,640,960,1280]) P.at(c,x,330,1,0,()=>{
        p(c,'M0-40L16-28L0-12L-16-28Z','#343456','#979fc2',2);
        p(c,'M0-28V-40',null,'#403751',7);
      });
      for(let i=0;i<50;i++) {
        const x=H(i*3.3)*1600, y=452+H(i*5.7)*220, a=H(i*7)*3;
        P.at(c,x,y,.5+(y-440)/400,a,()=>{
          p(c,'M-15-5L12-9L19 10L-11 11Z','#31255780');
          p(c,'M-16-8L12-12L16 6L-12 10Z',i%4?'#e5e8f4bf':'#b6c6e8a0');
          p(c,'M-8-4L9-6M-7 0L6-2',null,'#7e7ca75c',1.8);
        });
      }
      for(const x of [72,448,1152,1528]) for (let i=0;i<6;i++)
        P.at(c,x+H(i)*96-48,452+H(i+3)*46,.26+H(i+1)*.37,0,()=>A().slab(c,{}));
    },
    anim: dust('#c8e6ff',0,1600),
    front(c) {
      edge(c,'#0a0920'); P.at(c,160,850,1.9,0,()=>A().bookpile(c,{})); P.at(c,1420,860,1.8,0,()=>A().stone(c,{}));
    },
  };
  S.ruin2 = {
    name: '名のない間', bgm: 'boss', amb: '#4a4c8c', lights: [[800, 160, 520, '#aab8ff'], [1100, 330, 300, '#8a98f0']],
    back(c) {
      c.fillStyle=P.lg(c,0,0,0,440,'#141b44','#3f4781','#868fcd'); c.fillRect(-60,0,1720,440);
      for(let i=0;i<17;i++) {
        const a=(i+.5)/17*Math.PI, x=800-Math.cos(a)*864, w=Math.sin(a)*159, y=43*Math.sin(a);
        for(let j=0;j<3;j++) shelf(c,x-w*.5+6,j*151-62+y,w-12,143,4,'#696e9c',i*13+j,true);
      }
      for(let j=0;j<4;j++) {
        c.beginPath(); c.moveTo(-60,j*151-60); c.quadraticCurveTo(800,j*151+16,1660,j*151-60);
        c.lineWidth=24; c.strokeStyle='#383856'; c.stroke();
        c.lineWidth=16; c.strokeStyle='#7e82b6'; c.stroke(); c.lineWidth=3; c.strokeStyle='#d1e6f4'; c.stroke();
      }
      c.fillStyle=P.lg(c,0,0,0,440,'#18215377','#2229658c','#282651aa'); c.fillRect(-60,0,1720,440);
      for(const x of [122,392,1208,1478]) {
        fluted(c,x,true);
        P.at(c,x,0,[x>800?-1:1,1],0,()=>{
          p(c,'M-22 245Q-25 132-120-14H-68Q-20 58 0 106Q18 36 55-12H126Q47 51 22 245Z','#8a8fb7','#433658',6);
          p(c,'M-95-20Q-22 94-15 173 M92-20Q25 46 13 173',null,'#c5d2f4',4);
          P.e(c,0,178,16,21,'#606497','#484271',3); P.star(c,0,178,14,'#bfcdf8');
        });
      }
      haze(c,800,222,383,376,'#6e88d3',.67);
      P.e(c,800,-40,310,90,'#d6edff','#382e5c',9);
      for(const r of [268,284,321,343]) P.e(c,800,-40,r,r*.31,null,'#c0dbff',4);
      P.glow(c,800,2,546,'#a5c9ff',.94); seal(c,800,221,1.18);
    },
    mid(c) {
      K.tiles(c,440,'#9da8d1','#67699d',7);
      haze(c,800,461,916,66,'#221634',.64);
      K.beam(c,800,0,420,685,0,'#ccedff',.29);
      K.beam(c,664,0,52,694,25,'#d3f3ff',.15);
      K.beam(c,988,0,35,705,-20,'#d3f3ff',.15);
      haze(c,800,572,568,131,'#c6eaff',.45);
      P.at(c,800,580,[1,.21],0,()=>{
        for(const r of [402,427,518,537]) P.e(c,0,0,r,r,null,'#d2efffc4',7);
        for(let j=0;j<14;j++) P.at(c,0,0,1,(j+.5)*P.TAU/14,()=>{
          p(c,'M397 0L297 39L200 0L297-39Z',null,'#c6ddffa4',6);
          P.star(c,299,0,28,'#effcffe0');
        });
        seal(c,0,0,1.84);
      });
      for(let i=0;i<14;i++) {
        const a=i/14*P.TAU;
        P.at(c,800+Math.cos(a)*474,580+Math.sin(a)*99,[1,.5],0,()=>P.glyph(c,HV.WORD_ORDER[i],0,0,40,'#effaff',2));
      }
      for(const q of [[90,500,1.3],[1510,500,1.3],[250,462,.9],[1350,462,.9]])
        P.at(c,...q,0,()=>{ P.e(c,0,0,80,18,'#c8cbe8','#2a2854',3); A().nest(c,{}); });
    },
    anim(c,t) {
      for(let i=0;i<20;i++) {
        const k=(t*.035+H(i*3))%1, x=H(i)*1600+Math.sin(t*.6+i)*50, y=660-k*700;
        P.at(c,x,y,1,t*.5+i,()=>{
          c.scale(1,Math.sin(t*1.3+i));
          c.globalAlpha=Math.sin(k*Math.PI)*.75;
          p(c,'M-13-9Q5-13 12-11L14 8Q9 6-12 10Z','#eef0ff');
          p(c,'M-7-4L8-6M-6 1L4-1',null,'#8173a099',1.5);
        });
      }
    },
    front(c) { edge(c,'#0a0920'); },
  };
})();
