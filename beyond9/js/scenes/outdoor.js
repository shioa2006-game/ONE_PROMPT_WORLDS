/* 屋外の場面：村・中庭・丘・町・森・谷・扉絵 */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, K = HV.kit, H = HV.hash, p = P.p, S = HV.scenes = HV.scenes || {};
  const LEAF=['#155058','#237658','#60ac55','#b5df61'], AUT=['#682d45','#b74835','#e77832','#ffbc49'];
  const lit = () => ['dusk','night'].includes((HV.stage||{}).time);
  const bloom = ['#fff4d9','#ff8672','#ffcc47','#dbedff'];
  const ash='#392a50';
  const vine = (c,x,y,h,cols,seed) => {
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+11,y+h*.3,x,y+h);P.fs(c,null,cols[1],2.2);
    for(let j=0;j<h/9;j++){
      const d=j%2?1:-1, yy=y+j*9, u=j*9/h;
      P.at(c,x+4*(1-u),yy,[d*(.6+H(seed+j)*.77),1-u*.56],0,()=>{
        p(c,'M0 0Q12-5 17 12Q3 10 0 0',cols[1+j%3]);
        p(c,'M0 0L11 7',null,'#fff2a350',1.1);
      });
    }
  };
  const breeze = (c,t,col='#faeda9',n=14) => {
    if(HV.opts.calm) return;
    c.save();
    for(let i=0;i<n;i++){
      const u=(H(i+1)+t*(.038+H(i+18)*.038))%1,x=H(i*3+8)*1730-90+u*189+Math.sin(t*1.6+i*3)*30;
      const y=u*561+22+Math.cos(t*1.6+i)*14;
      c.globalAlpha=.74*Math.sin(u*Math.PI);
      P.e(c,x,y,4+H(i)*3,1+Math.abs(Math.cos(t*1.4+i))*2,col,null,null,i+t*1.9);
    }
    c.restore();
  };
  const chimney = (c,x,y,t) => {
    if(HV.opts.calm) return;
    c.save();
    for(let i=0;i<5;i++){
      const u=(i*.2+t*.13)%1;
      c.globalAlpha=.4*Math.sin(u*Math.PI);
      P.e(c,x+u*56+Math.sin(t+i)*8,y-u*95,7+16*u,10+9*u,'#fff8e2');
    }
    c.restore();
  };
  S.village = {
    name: 'ミルデ村・市の広場', bgm: 'village', out: 1,
    back(c) {
      K.sky(c, '#5fb4e6', '#a4dcf2', '#e6f6e8', '#fff2d2'); K.birds(c, 1123, 136, .77);
      [[240, 96, .95], [610, 60, .6], [980, 120, .8], [1450, 190, .7]].forEach(q => K.cloud(c, q[0], q[1], q[2]));
      K.mount(c,330,111,3,'#93b1d0','#fffdf2');
      K.grove(c,331,42,4,'#54a387'); P.hill(c,312,22,1,'#9fd0a8');
      c.save(); c.globalAlpha=.7;
      P.hill(c,289,17,1.6,'#759aa7');
      K.castle(c,948,274,.26,'#d8d6ea',['#8aa0cc','#9a94cc','#a08cc8','#8aa8cc','#9ab0d4','#8f9ccc']);
      c.restore();
      K.fill(c,P.lg(c,0,142,0,282,'#a9dff100','#b0dcf17d'));
      P.hill(c, 338, 26, 4, '#84c288'); for (let i = 0; i < 40; i++) P.pine(c, H(i * 3) * 1600, 356 + H(i) * 16, 30 + H(i * 7) * 24, '#5fa57c'); P.hill(c, 366, 14, 7, '#74b56c');
    },
    mid(c) {
      K.house(c, 150, 430, 230, 116, { thatch: 1, roof: '#d9a85a', chim: 1, door: .02, dcol: '#5a86a0' }); K.house(c, 430, 408, 180, 98, { roof: '#c65f48', wall: '#fff2dc', door: -.2, dcol: '#7a5a8a', wins: [[.2, .72]] });
      K.tower(c, 640, 410, 58, 138, '#efe4d2', '#5f86b0', 0, { win: 1, rh: 92 }); P.e(c, 640, 304, 17, 17, '#fffaf0', '#7a5a4a', 3); P.line(c, [[640, 304], [640, 293]], '#4a3040', 3); P.line(c, [[640, 304], [649, 308]], '#4a3040', 3);
      K.house(c, 1130, 410, 210, 104, { thatch: 1, roof: '#cfa05a', wall: '#fff4e0', chim: 1, door: .22, dcol: '#a05a4a', wins: [[-.24, .7]] }); K.house(c, 1420, 434, 250, 124, { roof: '#5f8a86', wall: '#fbead0', door: -.16, dcol: '#6a5a9a', chim: 1, wins: [[.2, .72], [-.36, .78]] });
      K.tree(c,772,412,.69,LEAF,5); K.tree(c,1590,417,.79,AUT,13); K.cobble(c, 410, 900, '#dcc9ae', '#b49c8a', '#f6e8cc', 2); P.grass(c, -40, 1640, 412, 14, ['#7fbf5a', '#a7d86c', '#5da150'], 3, 200); c.fillStyle = P.lg(c, 0, 405, 0, 480, 'rgba(90,60,110,.26)', 'rgba(90,60,110,0)'); c.fillRect(-60, 405, 1720, 80);
      K.bunting(c, 60, 260, 640, 226, 60, ['#e2574c', '#ffd45e', '#5aa0c8', '#fff4dc', '#7ab86a'], 13); K.bunting(c, 640, 226, 1330, 250, 74, ['#5aa0c8', '#fff4dc', '#7ab86a', '#e2574c', '#ffd45e'], 15);
      for(const x of [18,326,789,1262,1554])K.border(c,x,422,.62,x,LEAF,bloom);
      for(const x of [980,1150])P.e(c,x+20,463,99,19,'#52395d59');
      P.at(c,980,460,.86,0,()=>HV.propArt.stall(c,{d:{col:'#5a9ac0'},t:0}));
      P.at(c,1150,470,.92,0,()=>HV.propArt.stall(c,{d:{col:'#7ab86a'},t:0}));
      for(let i=0;i<9;i++) {
        const x=1105+i*11,y=402+i%2*5;
        P.e(c,x,y,8,8,['#e2574c','#f0b84e','#8ac05a'][i%3],1,2);
        P.e(c,x-2,y-3,2.4,2,'#ffed8b');
        P.e(c,x+3,y-9,6,2,'#2d765c',null,null,-.5);
      }
      for(let i=0;i<6;i++) P.at(c,934+i*15,401,1,0,()=>{
        p(c,'M-6 0V-13L-3-17V-23H3V-17L6-13V0Z',['#7dcfd0','#e0badc','#a8e7aa'][i%3],ash,1.8);
        p(c,'M-3-10V-4',null,'#fbffd7',1.7);
        P.rr(c,-4,-25,8,4,1,'#996440',ash,1.1);
      });
    },
    anim(c,t){
      chimney(c,208,195,t);chimney(c,1481,180,t);breeze(c,t,'#ffd773',9);
    },
    front(c) { K.frontLeaves(c, -10, 60, '#3a7a52', 5, 90); K.frontLeaves(c, 1610, 40, '#3f8557', 9, 90); P.at(c, 60, 740, 1.5, 0, () => HV.propArt.barrel(c, { t: 0 })); P.at(c, 1560, 760, 1.7, 0, () => HV.propArt.crate(c, { t: 0 })); },
  };
  const court = c => {
    // 七つの影：塔は六つ なのに。
    const D = [[150,40],[330,48],[505,66],[700,58],[880,50],[1070,40],[1250,54]];
    c.fillStyle=lit()?P.lg(c,0,414,0,643,'#24173e66','#221f6080'):'#123a5b48';
    D.forEach((q, i) => { const x = q[0] + 60, w = q[1], y0 = 414, len = [150, 190, 226, 236, 214, 178, 158][i], dx = 150 + i * 6; c.beginPath(); c.moveTo(x - w * .5, y0); c.lineTo(x + w * .5, y0); c.lineTo(x + w * .52 + dx * .72, y0 + len * .62); c.lineTo(x + w * .72 + dx * .74, y0 + len * .63); c.lineTo(x + dx, y0 + len); c.lineTo(x - w * .72 + dx * .7, y0 + len * .63); c.lineTo(x - w * .5 + dx * .7, y0 + len * .62); c.fill(); });
  };
  S.court = {
    name: 'ハルヴェルン魔法学院・中庭', bgm: 'school', out: 1,
    back(c) {
      K.sky(c,'#4a9ade','#92d0f0','#dcf2ec','#fff0cc');
      K.cloud(c,207,160,.92); K.cloud(c,1214,107,.76);
      K.mount(c,334,124,8,'#93acd2','#fff8e1');
      K.grove(c,315,60,8,'#517e8c');
      K.birds(c,755,73,.54);
    },
    mid(c) {
      const light=lit(), wall=light?'#ffd9ca':'#f9e7cc', R=['#de6845','#4282c0','#7053a2','#258e8d','#e99648','#af4a7b'];
      [[195,74,196,0],[345,81,237,1],[1070,75,226,4],[1330,80,214,5]].forEach(q=>{
        K.tower(c,q[0],420,q[1],q[2],wall,R[q[3]],false,{win:3});
      });
      K.tower(c,610,424,99,294,wall,R[2],false,{win:4,rh:80,flag:'#cf385d',rose:1});
      K.tower(c,912,424,85,246,wall,R[3],false,{win:3,rh:114});
      // 回廊。外壁の切石、アーチの奥、控え柱の順で重ねる。
      K.fill(c,P.lg(c,0,260,0,424,'#f9ebd2','#efcdba','#af90a1'),-60,270,1720,154);
      for(let i=0;i<44;i++)P.rr(c,-60+i*40,250,24,20,1,wall,'#654c66',2.1);
      for(let j=0;j<9;j++){
        const y=270+j*18;
        P.line(c,[[-60,y],[1660,y]],'#72506b44',1.5);
        for(let i=0;i<37;i++)P.line(c,[[-60+47*i+j%2*22,y],[-60+47*i+j%2*22,y+17]],'#72506b33',1.5);
      }
      P.rr(c,-60,272,1720,10,2,wall,'#987282',2);
      K.fill(c,'#5640684d',-60,282,1720,9);
      for(let i=0;i<20;i++){
        const x=-20+i*88;
        if(x>580&&x<925)continue;
        K.arch(c,x,422,74,125); P.fs(c,'#f4dcc3','#a77d89',2.6);
        K.arch(c,x,422,60,116); P.fs(c,P.lg(c,0,314,0,420,'#362c60','#53618d','#ada0be'),'#685074',3.1);
        P.at(c,x,420,1,0,()=>{
          p(c,'M-30 0V-80L-19-98V0Z','#35295885');
          p(c,'M-44-131L-54-115L-54-104H-34V-115Z',wall,'#a17078',2);
          p(c,'M-50-104H-38V0H-50Z',P.lg(c,-50,0,-38,0,wall,'#bb9299'),'#a07078',2);
          p(c,'M-57-104H-31V-96H-57ZM-55-32H-33V-25H-55Z',wall,'#986980',2);
          p(c,'M-8-123H8L5-109H-5Z','#ffe3a1','#a07078',2);
          K.lancet(c,5,-34,.97,light);
          p(c,'M-30-11L-10-20H30V0H-30Z','#b5a6c3');
          if(i%3===0)p(c,'M-55-112H-33V-56L-44-45L-55-56Z','#a23661','#f5c475',2);
        });
      }
      for(const [x,y,w] of [[40,269,128],[461,274,53],[1160,270,60],[1540,265,184]]){
        for(let i=-2;i<=2;i++)vine(c,x+i*w*.39,y,36+H(i+x)*91,LEAF,x+i);
        K.bush(c,x,y,w,24,LEAF,x+5);
        P.flowers(c,x-w,x+w,y-17,y+18,bloom,x+20,15,4.5);
      }
      for(let j=0;j<23;j++) {
        const x=-10+j*78;
        if(x>565&&x<948) continue;
        K.bush(c,x,415,46,18,LEAF,j+1);
      }
      K.meadow(c,420,['#c6de6c','#8ccb61','#5ca760','#286e61'],3,{amp:3});
      K.path(c,[[760,424],[768,470],[790,540],[800,640],[800,990]],46,320,P.lg(c,0,424,0,800,'#f8e4bd','#e1bc99'),'#c18f7680');
      for(let i=0;i<9;i++){
        const y=428+i*17+i*i*1.9, w=44+(y-416)*.54;
        P.line(c,[[778-w,y],[786+w,y]],'#90686128',1.8);
        for(let j=-1;j<2;j++)P.line(c,[[773+j*w*.54+(i%2)*21,y],[774+j*(w+13)*.54+(i%2)*21,y+14+i*4]],'#90686129',1.6);
      }
      K.pebbles(c,568,1030,470,820,51,3,['#a67c643e','#fff5d682']);
      K.gate(c,760,413,.91,light);
      if(light) {
        K.beam(c,402,146,102,536,533,'#ffe693',.17);
        P.glow(c,463,207,251,'#ffb954',.24);
      }
      court(c);
      K.tree(c,37,470,.95,LEAF,5); K.tree(c,1500,462,1.06,AUT,9);
      P.flowers(c,160,560,450,620,['#fff','#ffe07a','#ffb4c8'],4,40,5);
      P.flowers(c,1040,1440,450,620,['#fff','#c8b4ff','#ffb4c8'],8,40,5);
      for(const x of [14,1530])K.border(c,x,618,1.27,x,LEAF,bloom);
    },
    front(c) {
      K.frontLeaves(c,20,40,'#2f7450',5); K.frontLeaves(c,1590,50,'#7e3842',11);
      K.frontGrass(c,'#3a8050',3,740);
    },
    anim(c,t) {
      breeze(c,t,lit()?'#ffcb68':'#ffcb5e',12);
      if(!HV.stage||HV.stage.time!=='dusk'||!HV.S||!HV.ph('dusk')||HV.F('tower7'))return;
      P.glyph(c,'nil',884,586,50,P.a('#ece2ff',.6+Math.sin(t*1.7)*.28),2.6);
      P.glow(c,884,586,43,'#a282ff',.27+Math.sin(t*1.7)*.12);
    },
    // 空白の輪郭は出現時まで描かない。最上階の窓は台本の @win7 まで消灯。
    seven(c,k,t) {
      const x=762, y=296;
      c.save(); c.globalAlpha=k;
      P.glow(c,x,110,380,'#8f9cff',.55*k);
      c.save();
      c.clip(P.path('M668-5H860V245L760 184L668 245Z'));
      K.tower(c,x,y,76,181,'#e6e7fa','#39458c',0,{win:2,rh:90,secret:1});
      if(HV.stage.win7) {
        const wx=x-7.6, wy=180.55, f=.85+Math.sin(t*5)*.08;
        K.lancet(c,wx,wy,1.14,1);
        P.glow(c,wx,wy-20,139,'#ff9a40',f*.41);
        P.glow(c,wx,wy-20,47,'#ffc860',f*.85);
        P.star(c,wx,wy-22,7*f,'#fffedd');
      }
      c.restore();
      P.glow(c,x,26,46,'#cdd6ff',(.7+Math.sin(t*2)*.2)*k);
      P.star(c,x,24,11,'#fffbe8',t*.4);
      for(let i=0;i<26;i++){
        const q=(t*.12+H(i*3))%1;
        P.star(c,x-90+H(i)*180,y-q*330,5*(1-q)+1,'#dce2ffe6',t+i);
      }
      c.restore();
    },
  };
  S.hill = {
    name:'風車の丘',bgm:'field',out:1,
    back(c) {
      K.sky(c,'#338cd9','#88cef4','#cef3ed','#fff6d6');
      K.cloud(c,624,102,[.7,.54]);
      K.cloud(c,1240,112,[1.37,.84]);K.cloud(c,43,116,.9);
      K.birds(c,720,83,.94);
      K.mount(c,331,138,13,'#7fa3cb','#fffaff');
      K.grove(c,308,47,3,'#5e9faf');
      P.hill(c,292,15,1.4,'#7aba9c');
      for(let i=0;i<60;i++) {
        const x=H(i+13)*1690-30;
        K.fir(c,x,333+Math.sin(x*.004)*12,27+H(i)*39,'#4e967b');
      }
      P.hill(c,328,14,2.8,'#abce6c');
      p(c,'M-61 310Q132 268 460 362L440 394H-61Z','#f1c763');
      p(c,'M-61 342Q176 292 425 380L-61 382','#7fb951');
      p(c,'M1180 397Q1366 294 1662 325V490H1180Z','#bacb56');
      for(let i=0;i<44;i++) {
        const x=870+i*15;
        K.fir(c,x,354+H(i)*9,17+H(i+4)*58,'#408a61');
      }
      for(const [x,y,col,s] of [[880,345,'#cc9453',.73],[939,352,'#ba6345',1.3],[1010,356,'#e3a444',1.18],[1080,358,'#5c8ba1',1.45],[1142,351,'#bc6559',.64]]) {
        P.at(c,x,y,s,0,()=>K.house(c,0,0,54,36,{roof:col,ws:5,box:0,wins:[[-.23,.63]],door:.15,dw:9,dh:20,plain:1,rh:29}));
      }
      P.hill(c,350,5,3.1,'#92bf4e');
      for(const x of [881,933,980,1061,1124])P.e(c,x+14,350,42,6,'#46624f56');
      p(c,'M1052 352C883 371 1176 382 982 415L1038 429C1184 382 949 376 1064 352Z','#ebd9a3');
      K.fill(c,P.lg(c,0,285,0,409,'#fff0b400','#fff6c169'));
    },
    mid(c) {
      p(c,'M-63 361C260 340 530 424 844 378Q959 357 1034 380C950 436 1510 296 1665 352V558H-63Z',
        P.lg(c,0,358,0,428,'#b4d952','#549c55'));
      for(let i=0;i<12;i++) K.bush(c,34+i*46,382+H(i)*5,32,13,LEAF,2+i);
      K.tree(c,34,417,.95,AUT,293);
      K.tree(c,1562,432,.9,LEAF,11);
      K.meadow(c,420,['#cadd63','#91cc59','#5ba95a','#37844e'],6,{amp:16});
      p(c,'M1024 401Q1027 416 977 423Q490 476 618 586L664 635L741 964H1110Q1000 647 770 553Q614 488 997 431Q1051 422 1043 401Z',
        P.lg(c,0,400,0,800,'#efd7a0','#d4a578'),'#8b653951',2.6);
      K.pebbles(c,660,795,518,751,33,17,['#97654c73','#ffe29a66']);
      for(let i=0;i<6;i++) {
        const x=60+i*62;
        P.rr(c,x-5,384+Math.sin(i)*5,11,48,2,'#a66a40',ash,2);
      }
      for(let j=0;j<2;j++)P.at(c,0,403+j*16,1,0,()=>{
        p(c,'M56 0C160-8 280 4 376-4',null,ash,9);
        p(c,'M56-1C160-9 280 3 376-5',null,'#d39458',5);
      });
      for(const [a,b] of [[0,536],[944,1600]]) {
        P.flowers(c,a,b,440,640,bloom,12+a,57,4.7);
      }
      K.border(c,36,565,1.29,18,LEAF,bloom);K.border(c,1581,514,1.2,93,LEAF,bloom);
      for(let r=0;r<4;r++)for(let i=0;i<42;i++) {
        const x=1045+i*14+r*8, y=419+r*14, h=27+H(r*7+i)*36;
        c.strokeStyle='#ad802e'; c.lineWidth=2.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-5,y-h*.6,x+4,y-h);c.stroke();
        for(let j=0;j<5;j++)P.e(c,x+3+(j%2?2:-2),y-h+4-j*3,2.2,4.3,j%2?'#ffe779':'#ecaa3f',null,null,j%2?.41:-.61);
      }
    },
    anim(c,t) {
      breeze(c,t,'#fff99e',26);
      if(HV.opts.calm) return;
      for(let i=0;i<5;i++) {
        const u=(H(i*5)+t*.078)%1;
        P.at(c,1735*u-50,212+H(i+5)*430+Math.sin(u*6)*38,.52+H(i)*.67,Math.cos(u*6)*.18,()=>{
          p(c,'M0 0Q99 2 175-17Q154-25 153-13Q139 0 214-13',null,P.a('#fffdd2',.55*Math.sin(u*Math.PI)),2.7);
        });
      }
    },
    front(c) {
      K.frontGrass(c,'#3f9150',7,742);
      for(const x of [52,225,1486])K.border(c,x,742,1.28,x,LEAF,bloom);
    },
  };
  // 町の三軒の店は看板・金具だけ共通。オレンジのパン屋、鉄の炉、苔むす丸い道具屋。
  const sign=(c,x,y,s,text)=>{
    P.at(c,x,y,s,0,()=>{
      p(c,'M-122-20H122L130-12V12L122 20H-122L-130 12V-12Z',
        P.lg(c,0,-22,0,20,'#a85d33','#60303a','#472235'),ash,3);
      p(c,'M-113-16H113L122-10V10L113 16H-113L-122 10V-10Z',null,'#e8b361',1.6);
      P.star(c,-111,0,7,'#ffdb76');P.star(c,111,0,7,'#ffdb76');
      c.fillStyle='#fff3bd';c.textAlign='center';c.font='bold 21px serif';
      c.fillText(text,0,7,199);
    });
  };
  const forge = c=>{
    P.bricks(c,-59,200,368,225,44,21,'#ad8c8c',7,'#57394e','#ffdeac','#785768');
    const roof='M-65 202L8 90H270L340 202Z';
    p(c,roof,P.lg(c,0,92,0,205,'#80749b','#674d70','#332f52'),ash,4.5);
    K.roofTile(c,roof,-60,92,400,115,'#613f58');
    p(c,'M-60 203H335M-45 194H327M0 90H272',null,'#c48954',4);
    p(c,'M-30 210H310V232H-30Z','#4421434e');
    P.bricks(c,226,34,42,108,21,14,'#99646c',11,'#643d53','#ffd9a9','#563451');
    P.rr(c,220,32,54,11,2,'#674155',ash,3);
    P.rr(c,220,47,54,8,2,'#8a5760',ash,2);
    P.line(c,[[220,38],[272,38]],'#ca8852',2.2);
    // 金槌と蹄鉄。紋章は炉の状態と無関係なので赤熱させない。
    P.at(c,155,157,1,0,()=>{
      P.e(c,0,0,43,43,'#402a47','#d5905b',4);
      P.e(c,0,0,36,36,null,'#f9bf72',1.5);
      p(c,'M-12-23C-39 33 39 33 12-23',null,'#df9863',11);
      for(const dx of [-1,1])P.at(c,0,0,[dx,1],0,()=>{
        for(let i=0;i<3;i++)P.e(c,16-i,-12+i*12,2,2,'#493550');
      });
      p(c,'M0-10V29',null,'#c88155',6);
      p(c,'M-11-15H8L16-7H-11Z','#fae0ac');
    });
    P.rr(c,51,257,218,169,5,ash);
    P.rr(c,60,262,200,166,3,P.lg(c,0,250,0,425,'#34203d','#624455','#845056'));
    for(let i=0;i<4;i++){
      const x=68+i*48;
      P.line(c,[[x,267],[x,417]],'#361e3e80',3);
    }
    for(const x of [42,277]){
      P.rr(c,x-9,206,18,222,2,'#633541',ash,3);
      P.line(c,[[x-4,210],[x-4,426]],'#b9774e',2.5);
      for(let i=0;i<3;i++)P.rr(c,x-11,226+79*i,22,11,2,'#575572',ash,2.2);
    }
    P.line(c,[[72,275],[247,275]],'#bea77e',3);
    for(let i=0;i<5;i++){
      P.at(c,90+i*35,272,.92,.1-H(i)*.2,()=>{
        P.rr(c,-3,-3,6,42,2,'#e3a465',ash,1.8);
        P.rr(c,-13,32,26,14,2,P.lg(c,0,32,0,46,'#c8d4e4','#6a7295'),ash,2);
      });
    }
    sign(c,157,232,.89,'かじ屋 バルドル');
  };
  const bakery=c=>{
    P.rr(c,1290,197,380,230,3,P.lg(c,0,204,0,430,'#f6b774','#fff4cc','#b97560'),ash,3);
    const roof='M1262 205L1330 91H1640L1700 205Z';
    p(c,roof,P.lg(c,0,92,0,204,'#ffb96c','#ec7640','#ae4240'),ash,3.4);
    K.roofTile(c,roof,1262,90,390,116,'#e07041');
    for(let i=0;i<3;i++)P.at(c,1415+i*38,144,1,i*.26-.3,()=>{
      p(c,'M-10-35C-10-46 10-44 10-33V31Q0 47-10 31Z',P.lg(c,-10,0,10,0,'#fff6a9','#ed9e3d','#c46e3f'),'#7e3742',2.8);
      for(let j=0;j<4;j++)P.line(c,[[-5,j*13-20],[5,j*13-27]],'#ffedac',3.6);
    });
    p(c,'M1265 206H1660M1302 208V424M1595 206V424',null,'#803e33',10);
    p(c,'M1267 201H1660M1300 210V422',null,'#ffc376',3);
    sign(c,1451,234,.85,'パン・ハンネ');
    P.rr(c,1318,295,170,93,4,P.lg(c,0,290,0,388,'#3f374e','#7e6665','#f2bb7c'),'#693347',6);
    for(let j=0;j<2;j++) {
      for(let i=0;i<6;i++)P.at(c,1336+i*27,344+31*j-(i%2)*3,.9,i%2*.16,()=>{
        P.e(c,0,0,16,11,P.lg(c,0,-11,0,8,'#ffde91','#e38a3f','#bb6136'),'#773345',2);
        p(c,'M-7-2L-2-9M1-1L5-8M7 1L11-6',null,'#fff0aa',2.6);
      });
      P.rr(c,1314,353+31*j,179,7,1,'#964836','#71343c',2);
    }
    p(c,'M1339 301L1319 342V387L1362 301M1370 301L1327 387H1338L1380 301','#fff3ca4a');
    K.arch(c,1545,426,76,129);P.fs(c,'#693337',ash,2.8);
    K.arch(c,1545,426,62,119);P.fs(c,'#ba6538',ash,2);
    for(const x of [1531,1546,1561])P.line(c,[[x,323],[x,425]],'#68364662',2.5);
    P.e(c,1545,343,19,19,'#ffdb75','#753b33',4);
    p(c,'M1526 343H1564M1545 325V362',null,'#7f4330',3);
    P.e(c,1566,384,4,5,'#ffce64',ash,2.5);
    for(let i=0;i<10;i++)P.at(c,1270+i*38,261,1,0,()=>{
      const a=i%2?'#ffeaba':'#e85840';
      p(c,'M4 0H38L41 36Q21 53 1 36Z',P.lg(c,0,0,0,45,a,P.mix(a,'#fffabc',.26),P.mix(a,'#401c45',.35)),'#773241',2.1);
      p(c,'M2 32Q19 44 39 33',null,'#f3c978',2.5);
    });
  };
  const troll = c=>{
    p(c,'M601 428C599 297 634 212 793 210C930 210 990 298 987 428Z',
      P.lg(c,611,200,973,403,'#cbd36a','#659454','#265757'),ash,4);
    P.e(c,807,295,149,49,'#1e3a4642');
    K.arch(c,800,432,170,175);P.fs(c,'#ce9150',ash,4);
    K.arch(c,800,432,146,160);P.fs(c,P.lg(c,0,282,0,432,'#3d2034','#87553b','#ffb34a'),ash,3);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/11;
      P.e(c,800+79*Math.cos(a),347-79*Math.sin(a),4,4,'#ffda79',ash,1.3);
    }
    for(const x of [674,928]){
      P.e(c,x,363,31,31,'#a46e39',ash,3.5);
      P.e(c,x,363,23,23,'#ffda70','#64313a',3);
      P.line(c,[[x,340],[x,386]],'#743a38',4);
      P.line(c,[[x-23,363],[x+23,363]],'#743a38',4);
      P.glow(c,x,363,52,'#ffbe59',.33);
    }
    for(let j=0;j<8;j++){
      const x=668+j*38,y=200+Math.pow((x-800)/19,2);
      vine(c,x,y,78+H(j)*35,LEAF,8+j);
      K.bush(c,x,y,46,33,LEAF,j+4);
    }
    P.flowers(c,650,949,202,257,bloom,6,54,6);
    K.bush(c,800,187,70,27,LEAF,13);
    sign(c,800,218,.97,'ボルグの どうぐ屋');
  };
  S.town = {
    name:'ソルベリの町',bgm:'town',out:1,
    back(c) {
      K.sky(c,'#5cb0e4','#a8def2','#f0f4e0','#ffeac4');
      K.birds(c,665,97,.84);
      K.mount(c,313,102,21,'#a8c8dc','#f8fdff');
      K.grove(c,323,54,17,'#359296');
      P.hill(c,319,16,3,'#9acc98');
      for(let i=0;i<11;i++) {
        const x=286+i*107,y=373+H(i+3)*17;
        K.house(c,x,y,94+H(i)*17,99+H(i+7)*85,{plain:1,ws:10,door:0,box:0,rh:52,roof:['#b8795d','#b65751','#466f88','#ac4e58','#947fad'][i%5]});
      }
      K.fill(c,P.lg(c,0,80,0,404,'#bcecff00','#f5d9b3af'));
    },
    mid(c) {
      for(const [x,roof] of [[492,'#a86a8a'],[1105,'#5f92a0']]) {
        K.house(c,x,422,157,146,{roof,gable:1,door:0,rh:104,wins:[[-.24,.65],[.24,.65]]});
      }
      for(const x of [350,1210])K.tree(c,x,419,.7,LEAF,x);
      forge(c); bakery(c); troll(c);
      K.cobble(c,424,900,'#d2bea8','#a08a86','#ecdcc4',6);
      K.fill(c,P.lg(c,0,420,0,500,'#45205178','#46235d00'),-60,424,1720,80);
      for(const x of [360,516,625,1146,1241,1599])K.border(c,x,427,.56,x,LEAF,bloom);
      K.bunting(c,307,142,667,201,48,['#ffd45e','#e2574c','#5aa0c8'],10);
      K.bunting(c,958,163,1302,117,31,['#7ab86a','#ffd45e','#e2574c'],10);
    },
    anim(c,t){ breeze(c,t,'#ffe292',9); },
    front(c) {
      P.at(c,40,760,1.6,0,()=>HV.propArt.barrel(c,{t:0}));
      K.border(c,1565,720,1.42,34,LEAF,bloom);
      K.bunting(c,-20,30,520,-30,60,['#e2574c','#ffd45e','#5aa0c8'],8);
    },
  };
  const firGreen=['#092843','#0f454c','#247962','#78b869'];
  // 森の木立。枝の分かれ目・根元は同じ位置に揃え、樹皮の縦の割れだけを変える。
  const trunk=(c,x,y,w,h,col,seed)=>P.at(c,x,y,[w/80,h/460],0,()=>{
    const hi=P.mix(col,'#cbe091',.36), lo=P.mix(col,'#15133b',.53);
    const d='M-100 8Q-49-20-36-103C-31-217-48-249-76-291Q-90-320-173-357L-192-448Q-96-392-43-337L-62-530H47Q31-399 40-274Q61-327 133-361L143-334Q44-257 39-169C34-63 67-12 121 0L80-3L52-13L55-3L23-11L-4 12L-17 1L-44-8Z';
    p(c,d,P.lg(c,-54,0,53,0,hi,col,lo));
    c.save();c.clip(P.path(d));
    p(c,'M-61-483Q-18-324-32-282L-91-339L-101-304Q-17-257-20-151L-14-171Q-22-47-86-6Q-59-22-47-21L-10-79L-13-38Q25-98-14-321L-7-304Q0-501 3-532L-47-542Z',hi+'55');
    p(c,'M10-451Q-8-303 16-221L4-266Q26-126-13-34L2-39L-18 0L55-7L64-124L42-179L46-268L101-343L143-350V-460Z',lo+'7a');
    for(let i=0;i<34;i++){
      const xx=-46+H(i+seed)*87, yy=-16-H(i*2.7+seed)*494;
      c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx-19,yy-35,xx-5,yy-89);
      c.quadraticCurveTo(xx-11,yy-49,xx,yy);
      P.fs(c,i%3?lo+'74':hi+'82');
    }
    c.restore();
    p(c,'M-8-50Q18-86 4-198M-8-232Q-9-292-74-337M25-214Q26-277 98-333',null,hi+'74',3.2);
    p(c,'M-75-7Q-32-29-32-84M-4-39L-14-26Q7-53 9-96L14-76Q19-113 14-175M25-55Q36-24 81-3',null,lo,4.2);
  });
  const fern=(c,x,y,k,col)=>P.at(c,x,y,k,0,()=>{
    for(let j=-2;j<=2;j++) P.at(c,0,0,.94-Math.abs(j)*.09,.6*j,()=>{
      p(c,'M0 0Q-8-33 0-69',null,col,2);
      for(let i=0;i<8;i++)P.at(c,-4+i*.25,-6-i*7,.95-i*.077,.24,()=>{
        p(c,'M0 0Q-12 2-18-17Q-7-13 0 0Q9-15 19-18Q15-4 0 0',col);
      });
    });
  });
  S.forest = {
    name:'シダルの森',bgm:'forest',out:1,
    back(c) {
      K.fill(c,P.lg(c,0,0,0,510,'#073859','#25918d','#70c28a','#d6f28f'));
      for(let i=0;i<33;i++) {
        const x=H(i*6.7)*1700-51;
        trunk(c,x,435,17+H(i+8)*30,460,'#389799',i);
      }
      for(let i=0;i<22;i++) K.bush(c,i*80,377+Math.cos(i*.83)*21,90,61,['#356f71','#3e8e78','#65ad75','#87c477'],i+32);
      K.fill(c,P.lg(c,0,110,0,409,'#95e8bb00','#bdf0b0a4'));
      P.glow(c,806,188,415,'#f8ff9e',.72);
      for(let i=0;i<12;i++)K.bush(c,29+i*143,12+H(i)*87,147,82,['#145564','#2e806e','#4b9c69','#93d169'],i+7);
    },
    mid(c) {
      for(const x of [100,254,401,584,1004,1170,1307,1420,1550]) {
        const k=H(x+7);
        trunk(c,x,431+13*k,55+k*50,491,'#34726d',x);
      }
      for(let i=0;i<25;i++){
        const x=40+i*64;
        if(x>713&&x<863)continue;
        K.bush(c,x,395+H(i)*24,56,23+H(i+3)*28,['#18585b','#287b66','#47a355','#7ecc6e'],i+33);
      }
      for(let i=0;i<9;i++){
        const x=(i<5?-70:420)+149*i;
        K.bush(c,x,55+H(i)*35,170,88,firGreen,i+95);
        const length=83+H(i+133)*145;
        vine(c,x,112,length,firGreen,13+i);
        vine(c,x+33,131,length*.6,firGreen,12+i);
      }
      K.meadow(c,426,['#8ac761','#479963','#236d60','#183d4e'],9,{amp:8,blades:['#3e9a64','#79c868','#256551']});
      p(c,'M786 417L849 418Q776 472 910 504C1103 546 948 678 1088 934H420Q732 591 732 564C728 505 627 486 786 417Z',
        P.lg(c,0,418,0,750,'#dee595','#a6b773','#665c62'));
      K.pebbles(c,521,1043,445,733,63,8,['#fffab543','#12465b34']);
      K.fill(c,P.lg(c,-30,0,1642,0,'#0b203d9f','#102e483e','#bded7500','#14304c43','#09204299'),-60,0,1720,965);
      for(let i=0;i<106;i++) {
        const x=33+H(i*6)*1436,y=428+H(i+61)*279;
        P.e(c,x,y,17+H(i+8)*61,3+H(i+86)*8,i%3?'#e2ff9033':'#16284d29',null,null,.08-H(i)*.18);
      }
      // 晩夏の木漏れ日。中央は日なた、外側ほど青緑の翳り。
      P.glow(c,794,256,372,'#eaff94',.3);
      for(const [x,w,l,dx,alpha] of [[307,80,570,191,.08],[512,131,653,217,.17],[604,22,724,164,.24],[704,70,661,232,.41],[769,19,624,233,.29],[850,67,550,176,.16],[1130,70,668,204,.12]]) {
        K.beam(c,x,0,w,l,dx,'#fff9af',alpha);
      }
      for(const x of [138,1465]){
        P.e(c,x+34,481,161,33,'#1c244b5d');
        trunk(c,x,487,147,573,'#40595a',x);
        K.bush(c,x,464,116,21,firGreen,x);
        vine(c,x,81,219,firGreen,x);vine(c,x+29,63,159,firGreen,x+7);
        for(let i=0;i<3;i++){
          const xx=x-68+i*82;
          K.bush(c,xx,92+H(i)*42,107,92,firGreen,i+x);
        }
      }
      for(let i=0;i<21;i++){
        const x=[12,192,318,467,1150,1310,1521][i%7]+H(i)*61;
        fern(c,x,433+H(i+88)*192,.55+H(i+41)*.46,i%2?'#217861':'#61af67');
      }
      for(const x of [44,1511])K.border(c,x,633,1.8,x,firGreen,['#f5ca74','#d1d8ff','#cdf5c0']);
    },
    front(c) {
      trunk(c,-75,920,169,980,'#113444',5);
      trunk(c,1660,915,154,960,'#113444',6);
      K.frontLeaves(c,140,10,'#1f5a4a',5); K.frontLeaves(c,1460,6,'#1f5a4a',12);
      for(const x of [21,260,1360,1558]){
        fern(c,x,789,2.4,'#092d44'); fern(c,x+80,782,2.11,'#145051');
      }
    },
    anim(c,t) {
      if(HV.opts.calm) return;
      breeze(c,t,'#c9ec84',9);
      for(let i=0;i<27;i++) {
        const x=H(i)*1550+Math.sin(t*.6+i)*36,y=128+H(i*3.2)*385+Math.sin(t*.36+i)*28;
        P.glow(c,x,y,16,'#caff6b',.35+.2*Math.sin(t*1.9+i));P.e(c,x,y,1.7,1.7,'#fffcd4');
      }
    },
  };
  // 谷。崖・橋の断面・水底は静止画。波と滝壺、川や橋に実際にかけた状態だけを動かす。
  const cliff = (c,d,seed) => {
    p(c,d,P.lg(c,0,164,0,447,'#f1bc78','#bf7d67','#705375','#42416b'),ash,3);
    c.save();c.clip(P.path(d));
    for(let i=0;i<16;i++){
      const yy=174+i*18;
      c.beginPath(); c.moveTo(-68,yy);
      for(let j=0;j<18;j++) c.lineTo(j*110,yy+Math.sin(seed+j*.7)*8+H(i*10+j)*11);
      P.fs(c,null,i%2?'#ffcb8f55':'#4f375740',3+H(i)*11);
    }
    for(let i=0;i<26;i++) {
      const x=-74+i*70,y=211+H(i+seed)*88;
      P.at(c,x,y,H(i)*.9+.58,0,()=>{
        p(c,'M-29-115L-41-42L-19-11L-12 74L11 92L29 289H-23L-40 94L-53 88L-67-8L-57-45Z','#3725534f');
        p(c,'M43-102L24-32L43 53L34 36L26 81L12 15L14 2L6-19L26-89Z','#ffe6a33f');
        p(c,'M-33-93L-44-35L-19-4L-15 18L-3 24M37-25L34-1L40 16',null,'#54365273',2);
      });
    }
    c.restore();
  };
  const spray=(c,t)=>{
    if(HV.opts.calm) return;
    c.save();
    for(let i=0;i<36;i++) {
      const x=747+H(i)*86,k=(H(i+2)+t*(.68+H(i)*.6))%1,y=177+k*220;
      c.globalAlpha=.67*Math.sin(k*Math.PI);
      P.e(c,x,y,1.2+H(i)*2.3,9+H(i)*32,'#faffff');
      if(i%2) {
        P.e(c,x+(x-790)*k*1.6,427-32*Math.sin(k*Math.PI),4,4,'#eefefa');
        P.e(c,x+(x-790)*k*1.2,431+21*k,9+H(i)*17,1.8,'#ddffff');
      }
    }
    c.restore();
  };
  function bridgeEnd(c,x,dir) {
    P.at(c,x,452,[dir,1],0,()=>{
      p(c,'M-6 0L91-15L125 16L107 32L91 32L67 61L43 55L14 76L-7 68Z',
        P.lg(c,0,-10,0,76,'#e1c8aa','#938093','#5b4869'),ash,3.6);
      p(c,'M-6 0L91-15L125 16L107 32L67 22L-6 29Z','#efc599',ash,2.2);
      p(c,'M-6 28L27 19L21 9L67 23L91 16L111 22L90 38L23 33Z','#8d6873');
      p(c,'M43-7L54 22L44 51M74-10L89 21L83 32M6 39L28 44L15 73',null,'#543e61',2.3);
      p(c,'M-10-51H20V7L15 17H-10Z',P.lg(c,-11,0,20,0,'#f4d7b5','#b99283','#715b73'),ash,3);
      p(c,'M-13-54L5-61L22-54V-44H-13Z','#e4c6a7',ash,2.8);
      p(c,'M-12 4H20M-12-37H20',null,'#865c6b',4);
      P.star(c,5,-18,8,'#ffe599');
      P.e(c,70,80,54,5,'#33244942');
    });
  }
  const banks = c=>{
    for(const [x,y,dir] of [[705,444,1],[1118,444,-1]])P.at(c,x,y,[dir,1],0,()=>{
      p(c,'M-791-31Q-565-30-123-18L0 1Q37 36 8 150Q40 296-4 532H-793Z',
        P.lg(c,0,-10,0,400,'#d7d778','#98ba63','#538867','#356660'),ash,3.3);
      p(c,'M-123-18L0 1Q37 36 8 150Q40 296-4 532H-34Q-2 287-19 157Q0 42-28 9Z',
        P.lg(c,-25,0,17,0,'#925c58','#a57575','#614874'),ash,2);
      for(let i=0;i<10;i++) {
        const y=95+41*i;
        P.line(c,[[-13,y-6],[7,y+5]],'#654263',2.2);
      }
      K.pebbles(c,-645,-61,35,283,57,x,['#fce6a5','#bd9b6c','#8f885c']);
      for(let i=0;i<18;i++) {
        const xx=-692+i*36;
        P.grass(c,xx,xx+22,-18+(xx+380)*.03,23,['#76b253','#b4dc6d','#539956'],x+i,17);
      }
      for(let i=0;i<4;i++)K.bush(c,-390-i*97,-21,76,27,LEAF,x+i);
      K.border(c,-532,192,1.67,x,LEAF,bloom);
      for(let i=0;i<5;i++)K.border(c,-66,173+57*i,.46,i*x,LEAF);
    });
    bridgeEnd(c,669,1);bridgeEnd(c,1145,-1);
  };
  const water = (c,t,field)=>{
    spray(c,t);
    const r=!field&&HV.world&&HV.world.get('river'), b=!field&&HV.world&&HV.world.get('bridge');
    const s=r&&r.s, frozen=s&&s.ice, dry=s&&!s.wet, rock=s&&s.stone, still=s&&!s.move;
    if(!field&&(frozen||rock||dry||still)){
      c.save();
      const d='M726 496Q726 554 713 594Q742 739 701 969H1120Q1081 764 1110 594Q1096 523 1102 497L1079 507L1054 483L1038 484L1020 468L1054 437Q888 454 760 437L794 468L775 484L760 484L735 509Z';
      const palette=frozen?['#93dcf5','#4eb5de','#5d86ba']:rock?['#a69eb3','#80748e','#635579']:dry?['#f5d59d','#c58370','#836479']:['#a5e5e7','#51aec5','#4889b8'];
      p(c,d,P.lg(c,0,441,0,768,...palette));
      c.clip(P.path(d));
      if(frozen) {
        for(let i=0;i<18;i++){
          const x=710+H(i)*457,y=436+H(i+42)*406;
          P.poly(c,[[x-184,y+92],[x,y],[x+80,y],[x-155,y+104]],'#eaffff68');
          P.star(c,x-72,y+36,6+H(i+1)*5,'#ffffffdf');
        }
        p(c,'M701 573L774 559L830 588L909 541L994 559L1021 521L1093 552M742 488L783 502L800 488M1020 591L956 613L965 679',null,'#fffdf6ca',3);
      } else {
        if(rock)for(let i=0;i<9;i++)P.at(c,719,462+46*i,1,0,()=>{
          p(c,'M-32-16Q78 18 108 0T221-3T419-15',null,'#66537992',5);
          p(c,'M-32-22Q78 12 108-6T221-9T419-21',null,'#fff4d785',3);
        });
        if(dry) {
          P.e(c,953,490,48,9,'#80bbd9'); P.e(c,780,617,40,11,'#6eaccc');
          p(c,'M818 478L834 497L815 492Z M954 628L995 665L1007 660L1011 674L1036 683',null,'#97493c8c',2.4);
          for(let i=0;i<2;i++){
            const k=HV.opts.calm?0:Math.max(0,Math.sin(t*4+i*2));
            P.at(c,i?982:782,(i?490:613)-k*8,.65,k*.7,()=>{
              p(c,'M-18 0Q-6-14 10-3L20-8L18 8L10 3Q-6 14-18 0','#f39c5b',ash,2);
              P.e(c,-10,-1,2,2,ash);
            });
          }
          K.pebbles(c,725,1110,460,763,47,12,['#fae0a0','#955e5a']);
        }
        if(still&&!dry&&!rock)for(let i=0;i<7;i++) {
          const x=751+47*i,y=507+H(i+4)*47;
          P.e(c,x,y,27,13,'#46637f');P.e(c,x,y-4,27,9,'#91adac','#4c758f',2.2);
        }
      }
      c.restore();
    } else for(let i=0;i<(field?25:38);i++){
      const k=(t*(.12+H(i*3)*.09)+H(i*7))%1;
      const x=(field?-40:730)+k*(field?1600:333),y=field?451+H(i)*25:459+H(i)*394;
      P.line(c,[[x,y],[x+31+H(i+4)*21,y+3]],P.a('#e8ffff',.79*Math.sin(k*Math.PI)),2.7);
    }
    if(s&&(s.vine||s.plant)) {
      for(let i=0;i<6;i++) {
        const u=i%2===0?749:1082, v=537+Math.floor(i/2)*47;
        vine(c,u,v,52,LEAF,5+i);
        P.e(c,u,v,18,6,'#76af55','#315e56',2.1);
        if(s.flower)K.blossom(c,u,v-7,.79,'#ffe8b4');
      }
    }
    if(b&&(b.s.vine||b.s.plant)) {
      p(c,'M742 460Q899 549 1071 461L1084 478Q894 573 750 484Z','#579043',ash,3);
      p(c,'M674 403Q913 464 1143 403M755 462Q899 539 1066 455',null,'#37653e',6);
      for(let i=0;i<15;i++){
        const x=765+i*20, yy=464+Math.sin(i*Math.PI/14)*35;
        P.at(c,x,yy,.72,i*.9,()=>p(c,'M0 0Q9-23 33-22Q28 4 0 0','#9ace49','#265e3d',2.4));
        if(!(i%3))P.line(c,[[x,427],[x,yy+11]],'#47773f',4);
      }
    } else if(b&&b.size>b.size0) {
      p(c,'M747 441H1066V483Q928 469 917 507L900 507Q876 472 747 487Z','#a49399',ash,3);
      for(let i=0;i<10;i++) {
        P.rr(c,743+32*i,441,32,31,1,P.lg(c,0,441,0,472,'#ffdd9a','#c69476'),ash,2);
        P.line(c,[[747+32*i,446],[771+32*i,446]],'#fde2ae',3);
      }
    }
    if(b&&b.s.ice){
      for(const [x,d] of [[669,1],[1145,-1]])P.at(c,x,452,[d,1],0,()=>{
        p(c,'M-6 2L91-13L124 16L113 25L109 50L103 29L75 28L67 58L59 25L3 28Z','#b1f4ffd4','#f0ffff',2.6);
      });
    }
  };
  const gorgeScene=(c,field)=>{
    cliff(c,'M531 431L599 352L622 215L674 173L937 173L966 215L1002 326L1021 381L1078 441Z',9);
    cliff(c,'M-60 467V193L324 187L418 218L444 296L482 322L504 395L568 460Z',3);
    cliff(c,'M1665 467V191L1363 178L1205 212L1185 302L1148 347L1129 399L1056 469Z',7);
    // 人物の後ろに落ちる涼しい滝。水しぶきは手前の川と独立。
    p(c,'M747 174H833L848 427H729Z',P.lg(c,731,0,845,0,'#408ebc','#70d9f2','#e7fffb','#73d8f7','#429ac0'));
    for(let i=0;i<15;i++){
      const x=748+i*5.8;
      P.line(c,[[x,174],[x+(x-790)*.25,421]],i%2?'#fffbeea2':'#4198b94d',1+H(i)*4);
    }
    for(const [x,y] of [[-70,183],[126,183],[268,181],[1241,181],[1410,168],[1587,173]]){
      for(let i=0;i<9;i++)K.fir(c,x+21*i,y+H(i)*18,59+H(i+x)*96,i%2?'#287470':'#37647c');
    }
    for(const [x,y,n] of [[-24,193,10],[1227,194,10],[678,171,2],[876,171,3]]) {
      for(let i=0;i<n;i++) {
        const u=x+46*i,v=y+Math.sin(i*.89)*9;
        vine(c,u,v,23+H(i+x)*106,LEAF,u);
        K.bush(c,u,v,42,22,i%6===1?AUT:LEAF,u);
      }
    }
    K.fill(c,P.lg(c,0,326,0,470,'#73d0ee00','#97dcfa66'),-60,326,1720,144);
    K.fill(c,P.lg(c,0,420,0,740,'#83dee2','#39abc6','#2774ae','#484579'),-60,420,1720,550);
    K.river=[690,1130];
    for(let i=0;i<96;i++){
      const x=H(i*3.7)*1700-30,y=425+H(i+4)*50;
      P.e(c,x,y,9+H(i)*35,2+H(i)*1.2,i%2?'#25729460':'#b9ffefb5');
    }
    for(let i=0;i<33;i++)P.e(c,733+H(i)*125,421+H(i+3)*19,7+H(i)*20,7+H(i*3)*14,'#e8ffff8c');
    P.glow(c,791,407,116,'#bdffea',.43);
    if(field) {
      K.meadow(c,497,['#e2d079','#a6b661','#51765b'],3,{amp:8});
      K.pebbles(c,0,1600,510,657,80,4,['#cbb898','#a0948c','#e8d8b8']);
    }else banks(c);
  };
  S.gorge = {
    name:'石橋の谷',bgm:'field',out:1,
    back(c) {
      K.sky(c,'#508acc','#a0d0ec','#f0ecd8','#ffdcb0');
      K.cloud(c,74,77,.71);K.cloud(c,1417,80,.8);K.birds(c,986,56,.82);
      K.mount(c,360,188,31,'#7896bf','#fff5dd');K.mount(c,410,114,45,'#6394b0');
      K.grove(c,376,73,42,'#2f7384');K.grove(c,420,76,28,'#276574');
    },
    mid(c){gorgeScene(c,0);},
    anim(c,t){water(c,t,0);},
    front(c) {
      K.frontGrass(c,'#44674d',5,744);
      P.at(c,80,770,1.7,0,()=>HV.propArt.rock(c,{t:0}));
    },
  };
  S.gorgeB=Object.assign({},S.gorge,{id:'gorgeB',mid(c){gorgeScene(c,1);},anim(c,t){water(c,t,1);}});
  // 扉絵。雲海の向こうは必ず六つの塔。人物と魔法は舞台側で描く。
  const nightLeaves=['#0d183d','#193053','#245071','#43879a'], nightFlowers=['#ffdc86','#ed788c','#fff1bd','#ede9ff'];
  function titleTree(c,x,y,dir) {
    P.at(c,x,y,[dir,1],0,()=>{
      p(c,'M-180 0C-74-112-146-262-109-397Q-144-507-204-564L-197-615Q-114-566-82-464C-8-580-71-654 20-774L47-737C-28-618 39-604-18-494Q25-603 156-615L187-694L210-686L185-620Q271-663 395-622L395-608C160-637 23-527 9-396C-30-285 38-45 125 0Z',
        P.lg(c,-140,0,64,0,'#111837','#232148','#42325b','#805570'),'#221b43',6);
      p(c,'M100-10Q-4-64-21-234Q-24-126 7-74Q-55-144-36-399Q-95-239-48-130Q-77-140-81-239Q-102-74-124 0Z','#151b3b');
      p(c,'M8-72Q-43-238-7-385Q20-503 142-560M44-56Q-11-125-6-225M25-458Q83-568 251-599',null,'#995775',3.7);
      for(let i=0;i<9;i++) {
        const xx=30+i*43, yy=-673+Math.sin(i*.48)*40;
        K.bush(c,xx,yy-11,102,78,[...nightLeaves.slice(0,3),'#72618b'],i*4+2);
        if(!(i%3)&&i!==6)vine(c,xx,yy+56,58+H(i)*132,nightLeaves,23+i);
      }
      for(let i=0;i<5;i++)K.bush(c,20,-568+i*59,55-i*4,72,nightLeaves,92+i);
    });
  }
  function titleRailing(c) {
    // 日没の色を映す石の露台。空中の校舎と人物の間に一段、暗い縁を設ける。
    const dark='#272248',edge='#ffbf7a', face=P.lg(c,0,560,0,667,'#6d5c86','#40395f','#8c6582');
    for(let i=0;i<25;i++){
      P.at(c,-40+i*74,564,1,0,()=>{
        p(c,'M-18 0Q-23 13-6 22C-30 58-6 53-6 62L-17 74V83H17V74L6 62C6 53 30 58 6 22Q23 13 18 0Z',
          P.lg(c,-20,0,20,0,'#d28584','#78638e','#43426b','#282649'),dark,2.4);
        p(c,'M-10 27Q-24 48-10 54M-14 71H14M-14 13H14',null,'#ce8294',2.4);
      });
    }
    P.rr(c,-65,553,1730,17,3,face,dark,3);P.rr(c,-65,634,1730,19,3,face,dark,3);
    P.line(c,[[-62,556],[1667,556]],edge,3.4);
    for(const x of [145,730,1500]){
      P.rr(c,x-23,540,46,111,3,P.lg(c,x-23,0,x+23,0,'#b57582','#65567e','#343659'),dark,3);
      P.rr(c,x-30,532,60,14,2,'#9d7087',dark,3);
      P.rr(c,x-30,619,60,22,2,'#665880',dark,3);
      P.line(c,[[x-28,534],[x+28,534]],edge,2.2);
      P.e(c,x,512,20,20,P.rg(c,x-5,501,2,29,'#ffbd83','#e98667','#5a4874','#343051'),dark,3);
      P.star(c,x,510,12,'#fff5b4');P.glow(c,x,499,73,'#ff9c51',.54);
    }
    K.fill(c,P.lg(c,0,650,0,960,'#ab7892','#735d86','#34365e','#191e40'),-62,650,1724,313);
    for(let i=-13;i<=13;i++){
      const x=1130+i*120;
      P.line(c,[[x,650],[x+i*178,970]],'#443659',2.5);
    }
    for(const y of [654,679,719,782,889]){
      P.line(c,[[-65,y],[1665,y]],'#342753',3);
      P.line(c,[[-65,y+2],[1665,y+2]],'#ffce9550',2.3);
    }
    P.e(c,1130,819,446,120,null,'#ecd08b88',3);
    P.e(c,1130,819,431,114,null,'#ebc17475',1.4);
    P.glow(c,1130,681,290,'#fe9d64',.22);
  }
  S.title = {
    name:'',bgm:'title',out:1,
    back(c) {
      K.fill(c,P.lg(c,0,0,0,476,'#191c54','#483f8e','#9c63ad','#f49396','#ffe797'));
      K.fill(c,P.rg(c,1062,343,1,656,'#fffbea','#ffdc93c9','#ff819960','#db559400'));
      K.stars(c,344,293,18);
      const palette=['#ffeab1','#ffbb97','#ca6fa0'];
      K.cloud(c,1400,224,[1.51,.89],palette);
      K.cloud(c,728,255,[1.71,.88],palette);
      K.cloud(c,1640,238,[1.19,1.03],palette);
      K.cloud(c,749,124,[.82,.57],['#ffc2b0','#b471ab','#714990']);
      K.cloud(c,1572,106,[1.53,1.26],['#ffd5a8','#c5719e','#8e599a']);
      for(let i=0;i<16;i++)P.at(c,530+H(i*23)*1100,82+H(i)*270,H(i+13)+.52,-.15,()=>{
        p(c,'M-62 3Q-3 0 9-6L6-2Q27-7 158-3L102-2Q39 1 17 1Z','#fff4b749');
      });
      P.glow(c,1022,337,362,'#ffc37c',.64);
      K.mount(c,439,174,32,'#8d72aa','#ffc39d');
      K.mount(c,491,116,31,'#695c96');
      K.grove(c,479,60,12,'#464373');
      K.birds(c,685,186,.72);
      K.birds(c,1322,86,.54);
    },
    mid(c) {
      p(c,'M304 700Q712 355 1130 393Q1470 342 1690 611V900H304Z',P.lg(c,0,381,0,679,'#625084','#3c3a6b','#20254f'));
      const wall='#dfaba3', roofs=['#c54b60','#266195','#6452a1','#1b8693','#de803f','#923f77'];
      K.castle(c,1130,406,.834,wall,roofs,{lit:1});
      // 栗色の夕日を受ける橋
      p(c,'M1680 391L1272 402H1020L516 395L510 413L640 416Q693 418 684 487H715Q710 419 777 419Q834 417 832 464H884Q882 419 929 419L1410 419Q1456 416 1461 463H1491Q1487 414 1546 412Q1602 412 1608 478H1700Z','#784c74','#462e5b',2);
      p(c,'M1680 391L1272 402H1020L516 395',null,'#f9b37b',3);
      P.glow(c,1130,387,187,'#ff9d44',.47);
      for(let i=0;i<78;i++){
        const x=480+H(i+12)*1220;
        if(Math.abs(x-1130)>168)K.fir(c,x,416+H(i+27)*65,25+Math.abs(x-1130)*.16*H(i),'#373364');
      }
      for(let i=0;i<24;i++)K.bush(c,720+37*i,447+Math.abs(1130-720-i*37)*.14,50,28,['#242951','#343362','#5f4b86','#bd728a'],i+29);
      for(let i=0;i<10;i++)K.cloud(c,110+i*185,512+H(i)*24,[1.1,.53+H(i+2)*.6],['#ffd7ab','#e593a6','#945f99']);
      K.fill(c,P.lg(c,0,500,0,650,'#d58daa00','#d591ab','#735d98'),-61,500,1722,153);
      titleRailing(c);
      titleTree(c,43,685,1);titleTree(c,1618,652,-1);
      for(let i=0;i<4;i++) {
        K.border(c,1613,693+i*78,1.28,41+i,nightLeaves,nightFlowers);
        K.border(c,30+H(i)*83,693+i*78,1.62,16+i,nightLeaves,nightFlowers);
      }
      for(let i=0;i<6;i++)K.border(c,50+136*i,887+H(i)*62,1.55,21+i,nightLeaves,nightFlowers);
      K.border(c,1471,903,1.61,81,nightLeaves,nightFlowers);
      K.fill(c,P.lg(c,0,0,1016,0,'#0d173a95','#101741d9','#111b49c7','#1d1b4d65','#1b185600'));
      P.glow(c,795,651,245,'#d280b1',.16);
    },
    anim(c,t){
      if(HV.opts.calm)return;
      c.save();
      for(let i=0;i<43;i++){
        const x=80+H(i*7)*1400,y=16+H(i)*171;
        c.globalAlpha=.47+.43*Math.sin(t*(1.5+H(i))+i);
        P.star(c,x,y,2.1+H(i*13)*4,'#ffffda');
      }
      for(let i=0;i<28;i++){
        const u=(H(i*3)+t*.04)%1,x=H(i*7)*1700+Math.sin(t*.85+i)*21,y=899-u*476;
        c.globalAlpha=Math.sin(u*Math.PI)*.9;
        P.star(c,x,y,2+H(i)*4,'#ffe69a',t*.43+i);
        P.glow(c,x,y,18,'#ffb64a',.4);
      }
      c.restore();
    },
    front() {},
  };
})();
