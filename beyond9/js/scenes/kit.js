/* 背景の部品。どの場面も 1600×900（見えるのは おもに 上の 640。下は操作パネルのうしろ） */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, H = HV.hash, p = P.p, INK = P.INK, K = HV.kit = {}; const TAU = P.TAU;
  K.W = 1600; K.H = 900;
  K.fill = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x === undefined ? -60 : x, y || 0, w || 1720, h || 900); };
  // 色・乱数はすべて場面に固定。カメラ移動やウィンドウのサイズ変更で模様がずれない。
  const ink = '#453458', gilt = '#ffcf78', deep = '#292551', gold = '#a86043';
  const lerp = HV.lerp, mix = P.mix, at = P.at;
  const vert = (c,y,z,...s) => P.lg(c,0,y,0,z,...s);
  const horiz = (c,x,z,...s) => P.lg(c,x,0,z,0,...s);
  const time = () => (HV.stage || {}).time;
  K.sun = (c, x, y, r, col) => {
    P.glow(c,x,y,r*7,col,.45);
    P.glow(c,x,y,r*3,col,.51);
    P.e(c,x,y,r,r,'#fffddf');
  };
  K.sky = (c,...cols) => {
    const dusk = time()==='dusk', night = time()==='night';
    const colors = night ? ['#202453','#525fa4','#6697bf','#fde6a3'] :
      dusk ? ['#5547a5','#c378be','#ffa77b','#ffebb0'] : [mix(cols[0],'#1e72c7',.58),'#69ceef',cols[2],'#ffefbe'];
    K.fill(c,vert(c,0,400,...colors));
    if (night) {
      K.stars(c,240,300,6);
      K.sun(c,465,90,41,'#abc9ff');
    } else {
      K.sun(c,451,dusk?190:85,dusk?52:33,'#ffea97');
      // 低く細い筋雲
      for(let i=0;i<28;i++){
        const x=H(i+3)*1740-150,y=16+H(i+31)*238;
        at(c,x,y,[.4+H(i+7)*1.4,.5+H(i+4)],-.09,()=>{
          p(c,'M0 0Q32 0 69-5L54-1Q97-4 174-2Q104 3 0 0',dusk?'#fff7ce40':'#effeff54');
        });
      }
    }
    [[200,226,1.4],[502,210,.61],[815,170,1.2],[1150,222,.82],[1580,133,1.45]].forEach(a=>K.cloud(c,...a));
  };
  K.stars = (c,n,y1,seed) => {
    for(let i=0;i<n;i++){
      const x=H(seed+i*1.3)*1600, y=Math.pow(H(seed+i*2.9),1.4)*y1, r=.5+H(i*5+seed)*1.4;
      P.e(c,x,y,r,r,P.a('#fffae1',.35+H(i*7)*.6));
      if(!(i%19)){P.glow(c,x,y,16,'#ffcb75',.33);P.star(c,x,y,r*5,'#ffefbe');}
    }
  };
  K.cloud = (c,x,y,s,tint) => at(c,x,y,s,-.05,()=>{
    const [hi,mid,lo] = tint || (time()==='night' ? ['#a19ad4','#685dad','#44488e'] :
      time()==='dusk' ? ['#ffe3ae','#f8998f','#ab6596'] : ['#ffffec','#fbffff','#acd9f0']);
    const d='M-178 5Q-123 3-114-13Q-105-23-87-19Q-88-42-63-38C-48-90 5-95 26-56C51-73 78-53 76-32Q102-41 110-17Q117-7 177-4Q139 3 96 5Q60 20 2 12Q-84 25-178 5Z';
    p(c,d,vert(c,-76,17,hi,mid,mid,lo+'44'));
    c.save(); c.clip(P.path(d));
    p(c,'M-143 15Q-114-14-76-5Q-68-28-47-22Q-29-51-5-34Q14-44 30-22Q51-33 68-19Q94-20 139 6V35H-143Z',vert(c,-28,17,lo+'ab',lo+'12'));
    p(c,'M-72-19Q-76-39-57-31Q-36-72 0-65L-5-97H-90Z',hi);
    c.restore();
    p(c,'M-130 14L-171 15L-211 14M95 8L146 3L191 6M-48-45Q-40-58-23-58',null,hi+'bc',2.5);
  });
  K.mount = (c,y,h,seed,col,snow) => {
    const hi=snow||mix(col,'#fff4e4',.33), lo=mix(col,'#463679',.2);
    for(let i=0;i<10;i++){
      const x=-60+i*194+H(seed+i)*44, sy=h*(.68+H(seed*4+i)*.68)/160;
      at(c,x,y,[.74+H(i+seed)*.47,sy],0,()=>{
        const path='M-220 10L-135-63L-119-65L-54-119L-43-116L-11-151L-7-150L1-160L29-130L36-131L59-102L71-103L140-54L159-43L208 12V700H-220Z';
        p(c,path,vert(c,-160,0,lo,col,mix(col,'#fff4dc',.42)));
        p(c,'M-220 10L-135-63L-119-65L-54-119L-43-116L-11-151L-7-150L1-160L-26-102L-29-113L-56-68L-58-79L-98-49L-104-50Z',hi+'75');
        p(c,'M1-160L29-130L36-131L59-102L71-103L140-54L159-43L208 12L78-72L98-48L49-84L53-78L15-127Z',lo+'84');
        if(snow) {
          p(c,'M-95-85L-54-119L-43-116L-11-151L-7-150L1-160L29-130L36-131L59-102L71-103L89-90L58-94L44-110L42-100L24-120L26-107L0-130L-29-98L-24-117L-72-73L-57-105Z',hi);
          p(c,'M1-160L29-130L36-131L59-102L44-110L42-100L24-120L26-107L0-130L9-128Z',col+'98');
        }
      });
    }
    K.fill(c,vert(c,y-h*.55,y,col+'00',mix(col,'#fff6be',.4)+'aa'),-60,y-h*.55,1720,h*.57);
  };
  K.fir = (c,x,y,h,col) => at(c,x,y,h/100,0,()=>{
    p(c,'M-3-11H3V0H-3Z','#3f3454');
    p(c,'M0-100Q-5-79-14-69L-8-71L-19-54L-10-57L-26-33L-16-36L-26-19L-22-20L-32-9Q-13-4 0-10Q15-5 30-10L22-16L28-15L15-33L25-31L12-54L19-52L7-69L13-67Z',col);
    p(c,'M0-100Q-5-79-14-69L-8-71L-19-54L-10-57L-26-33L-16-36L-26-19L-22-20L-32-9L-9-25L-4-38L-3-31L0-64L3-55Z',mix(col,'#ffe89e',.24));
  });
  K.grove = (c,y,w,seed,col) => {
    for(let i=0;i<112;i++) {
      const x=i*16-60, h=28+H(seed+i*2.6)*w;
      K.fir(c,x,y+22+Math.sin(x*.009+seed)*20,h,mix(col,'#abcbee',H(i)*.23));
    }
  };
  K.birds = (c,x,y,s) => {
    for(let i=0;i<6;i++){
      at(c,x+i*s*29,y+H(i+3)*28,(H(i+4)*.6+.5)*s,.42-H(i)*.9,()=>{
        p(c,'M-15-7Q-2-8 0 1Q5-9 15-6Q7-5 1 5H-1Q-4-3-15-7','#47416caa');
      });
    }
  };
  // なだらかな地面：上端 y0、光と影の帯、こまかい草
  K.meadow = (c, y0, cols, seed, o) => { o = o || {}; const edge = x => y0 + Math.sin(x * .004 + seed) * (o.amp || 12) + Math.sin(x * .011 + seed * 2) * (o.amp || 12) * .35; c.beginPath(); c.moveTo(-60, 970); for (let x = -60; x <= 1680; x += 20) c.lineTo(x, edge(x)); c.lineTo(1680, 970); c.closePath(); c.fillStyle = P.lg(c, 0, y0 - 14, 0, 860, ...cols); c.fill(); for (let i = 0; i < 26; i++) { const y = y0 + 20 + H(seed + i * 3) * 420, x = H(seed + i * 5) * 1600, w = 120 + H(i + seed) * 240; P.e(c, x, y, w, 7 + H(i * 3) * 12, i % 2 ? 'rgba(255,255,210,.10)' : 'rgba(30,70,70,.08)'); } P.grass(c, -40, 1640, x => edge(x) + 4, 16, o.blades || ['#7fbf5a', '#a7d86c', '#5da150'], seed, 260); for (let r = 0; r < 5; r++) P.grass(c, -40, 1640, y0 + 40 + r * r * 14 + r * 26, 13 + r * 5, o.blades || ['#6db254', '#93cc62', '#4f964c'], seed + r * 9, 60); };
  K.path = (c, q, w0, w1, col, edge) => { const L = [], R = [], n = q.length; q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], z = q[Math.max(0, i - 1)], dx = b[0] - z[0], dy = b[1] - z[1], l = Math.hypot(dx, dy) || 1, w = HV.lerp(w0, w1, i / (n - 1)); L.push([a[0] - dy / l * w, a[1] + dx / l * w * .55]); R.unshift([a[0] + dy / l * w, a[1] - dx / l * w * .55]); }); P.curve(c, L.concat(R), col, edge, 5); };
  K.pebbles = (c, x0, x1, y0, y1, n, seed, cols) => { for (let i = 0; i < n; i++) { const y = HV.lerp(y0, y1, H(seed + i * 3.1)), s = .5 + (y - y0) / (y1 - y0 + 1); P.e(c, HV.lerp(x0, x1, H(seed + i * 1.7)), y, (5 + H(i) * 9) * s, (2.5 + H(i * 2) * 4) * s, cols[i % cols.length]); } };
  // 石だたみ（遠近つき）
  K.cobble = (c,y0,y1,base,lo,hi,seed) => {
    // 道の幅に合わせて敷石の奥の辺を縮める。中央は明るく、両脇には建物の影。
    K.fill(c,mix(lo,'#554364',.24),-60,y0,1720,970-y0);
    const spread=y=>1+(y-y0)/194, X=(i,y)=>800+i*43*spread(y);
    let row=0;
    for(let y=y0;y<970;row++){
      const yy=y+13*spread(y);
      for(let i=-23;i<23;i++) {
        const ix=i+row%2*.5, k=H(seed+i*21.4+row*6.7), x0=X(ix,y), x1=X(ix+1,y), xx0=X(ix,yy), xx1=X(ix+1,yy);
        if(x1<-65||x0>1670) continue;
        const c0=mix(base,k<.5?lo:hi,Math.abs(k-.5)*.94);
        const pts=[[x0+3,y+.9],[x1-4,y+.9],[xx1-1.2,yy-4],[xx1-5,yy-1],[xx0+5,yy-1],[xx0+1,yy-3]];
        P.poly(c,pts,vert(c,y,yy,c0,mix(c0,hi,.19),mix(c0,ink,.16)));
        P.line(c,[pts[0],pts[1]],'#fffae496',1.7);
        if(k>.62) P.line(c,[[x0+7,y+4],[x0+24,y+4]],'#fff6de54',2.4);
      }
      y=yy;
    }
    K.fill(c,horiz(c,-20,1570,'#503c775e','#fff0a722','#ffe39721','#593d765c'),-60,y0,1720,970-y0);
    for(let i=0;i<2;i++) {
      const a=i===0?0:1600, d=i===0?1:-1;
      for(let j=0;j<72;j++)P.e(c,a+d*H(seed+j*3)*371,y0+H(seed+j*7)*410,12+H(j)*32,5+H(j*2)*9,'#362a5b13');
    }
  };
  // 板の間（一点透視）
  K.floor = (c, y0, base, seed, n) => { n = n || 26; K.fill(c, P.mix(base, '#2a1420', .2), -60, y0, 1720, 970 - y0); const vx = 800, vy = y0 - 260, kB = (970 - vy) / (900 - vy), e = x => vx + (x - vx) * kB; for (let i = 0; i < n; i++) { const a = -1100 + i * 3800 / n, b = a + 3800 / n, k0 = (y0 - vy) / (900 - vy), f = x => vx + (x - vx) * k0, q = H(seed + i * 3.3); P.poly(c, [[f(a), y0], [f(b), y0], [e(b), 970], [e(a), 970]], P.mix(base, q < .5 ? '#2a1420' : '#ffe2b0', Math.abs(q - .5) * .34)); P.line(c, [[f(a), y0], [e(a), 970]], 'rgba(40,18,30,.3)', 1.6); } c.fillStyle = P.lg(c, 0, y0, 0, y0 + 70, 'rgba(30,14,34,.42)', 'rgba(30,14,34,0)'); c.fillRect(-60, y0, 1720, 70); };
  K.tiles = (c, y0, a, b, seed) => { const vx = 800, vy = y0 - 250, X = (x, y) => vx + (x - vx) * (y - vy) / (900 - vy); let y = y0, r = 0, h = 12; while (y < 970) { const y2 = Math.min(970, y + h); for (let i = -14; i < 27; i++) { const x0 = i * 130, x1 = x0 + 130, q = H(seed + i * 7 + r * 3) * .16; P.poly(c, [[X(x0, y), y], [X(x1, y), y], [X(x1, y2), y2], [X(x0, y2), y2]], P.mix((i + r) % 2 ? a : b, '#1a1030', q)); } y = y2; h *= 1.34; r++; } c.fillStyle = P.lg(c, 0, y0, 0, y0 + 80, 'rgba(20,12,40,.45)', 'rgba(20,12,40,0)'); c.fillRect(-60, y0, 1720, 80); };
  K.arch = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w * .5); c.quadraticCurveTo(x - w / 2, y - h + w * .06, x, y - h); c.quadraticCurveTo(x + w / 2, y - h + w * .06, x + w / 2, y - h + w * .5); c.lineTo(x + w / 2, y); c.closePath(); };
  K.window = (c, x, y, w, h, sky, frame, o) => { o = o || {}; c.save(); K.arch(c, x, y, w + 18, h + 14); c.fillStyle = P.mix(frame, '#ffffff', .16); c.fill(); c.strokeStyle = P.mix(frame, '#1a1030', .5); c.lineWidth = 3; c.stroke(); K.arch(c, x, y - 4, w, h); c.fillStyle = P.lg(c, 0, y - h, 0, y, ...sky); c.fill(); c.clip(); if (o.in) o.in(); if (o.moon) { P.glow(c, x + w * .16, y - h * .68, w * .7, '#fff2c0', .7); P.e(c, x + w * .16, y - h * .68, w * .13, w * .13, '#fff6d4'); } c.restore(); c.strokeStyle = P.mix(frame, '#1a1030', .25); c.lineWidth = o.lw || 5; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y - h - 4); for (let i = 1; i < (o.rows || 4); i++) { const yy = y - 4 - h * .84 * i / (o.rows || 4); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); } c.stroke(); K.arch(c, x, y - 4, w, h); c.strokeStyle = P.mix(frame, '#1a1030', .4); c.lineWidth = 4; c.stroke(); P.rr(c, x - w / 2 - 16, y - 2, w + 32, 13, 4, P.mix(frame, '#ffffff', .24), P.mix(frame, '#1a1030', .5), 2.6); };
  // 光の筋
  K.beam = (c, x, y, w, len, dx, col, al) => { const o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.fillStyle = P.lg(c, 0, y, 0, y + len, P.a(col, al), P.a(col, 0)); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w * .9 + dx, y + len); c.lineTo(x - w * .9 + dx, y + len); c.fill(); c.globalCompositeOperation = o; };
  const BK = ['#8c3a52', '#3f6a8a', '#5a7a4a', '#a5703a', '#5a4a86', '#b8864a', '#2f5a5a', '#7a3a3a', '#c9a45a', '#46568a'];
  K.shelf = (c, x, y, w, h, rows, wood, seed, o) => { o = o || {}; P.rr(c, x - 7, y - 9, w + 14, h + 14, 4, P.lg(c, x, 0, x + w, 0, P.mix(wood, '#ffe0b0', .16), wood, P.mix(wood, '#1a1020', .34)), P.mix(wood, '#1a1020', .7), 3); const rh = h / rows; for (let r = 0; r < rows; r++) { const y0 = y + r * rh; c.fillStyle = P.mix(wood, '#1a0f20', .72); c.fillRect(x, y0, w, rh - 5); let q = x + 2, i = 0; while (q < x + w - 6) { const s = H(seed + r * 31 + i * 3.7), bw = 6 + s * 11; if (s > .92) { q += 13; i++; continue; } const bh = (rh - 9) * (.68 + H(seed + r * 11 + i * 7) * .3), col = o.pale ? P.mix('#e6e6f0', '#a8aac8', H(i + r * 3 + seed)) : BK[Math.floor(H(seed + r * 17 + i * 5) * BK.length)]; const ww = Math.min(bw, x + w - 2 - q); c.fillStyle = col; c.fillRect(q, y0 + rh - 5 - bh, ww - 1, bh); c.fillStyle = 'rgba(255,240,200,.24)'; c.fillRect(q, y0 + rh - 5 - bh, 1.6, bh); if (ww > 9) { c.fillStyle = 'rgba(255,225,140,.55)'; c.fillRect(q + 2, y0 + rh - 5 - bh * .82, ww - 5, 2); c.fillRect(q + 2, y0 + rh - 5 - bh * .3, ww - 5, 2); } q += bw; i++; } c.fillStyle = P.mix(wood, '#ffe0b0', .22); c.fillRect(x - 2, y0 + rh - 5, w + 4, 5); } c.fillStyle = P.lg(c, 0, y, 0, y + h, 'rgba(20,10,40,.28)', 'rgba(20,10,40,0)'); c.fillRect(x - 7, y - 9, w + 14, h + 14); };
  // 家：木組みの壁と、まるい かやぶき or 瓦
  K.house = (c,x,y,w,h,o={}) => at(c,x,y,1,0,()=>{
    const wall=o.wall||'#fceacf', roof=o.roof||'#ca623c', beam=o.beam||'#885339', dk=mix(beam,deep,.54);
    const rh=o.rh||h*.8, ov=o.plain?6:20, a=w/2, e=a+ov, b=a*(o.gable?.11:.65), top=-h-rh;
    P.rr(c,-a,-h,w,h,3,horiz(c,-a,a,wall,mix(wall,'#ffedc2',.6),mix(wall,'#a9859b',.35)),dk,2.6);
    if(!o.plain) {
      P.bricks(c,-a+1,-h*.26,w-2,h*.26,27,14,'#c6a698',x,'#895d68','#ffe9c4','#966f68');
      for(const sign of [-1,1])at(c,0,0,[sign,1],0,()=>{
        P.line(c,[[a-4,-h],[a-4,0]],dk,10);
        P.line(c,[[a-6,-h],[a-6,0]],beam,5);
        P.line(c,[[a-6,-h*.5],[a*.5,-h]],beam,7);
        P.line(c,[[3,-h],[3,-h*.5]],beam,6);
        if(a>91)P.line(c,[[a-5,-h*.5],[a*.85,-h]],beam,5);
      });
      P.rr(c,-a-5,-h*.52,w+10,9,2,beam,dk,2);
    }
    P.poly(c,[[-a,-h],[a,-h],[a,-h+22],[-a,-h+12]],'#39254a44');
    if(o.thatch){
      const d=`M${-e} ${-h+9}Q${-e+12} ${top} 0 ${top}Q${e-12} ${top} ${e} ${-h+9}Q0 ${-h-4} ${-e} ${-h+9}Z`;
      p(c,d,vert(c,top,-h+8,'#ffe18c',roof,'#b16038','#784933'),dk,3.5);
      c.save();c.clip(P.path(d));
      for(let i=0;i<150;i++) {
        const u=H(i+x)*2-1,v=lerp(top,-h,H(9+i*3));
        P.line(c,[[u*(a-10),v],[u*e,v+12+H(i)*30]],i%2?'#fff0a872':'#9e4f3646',2.4);
      }
      c.restore();
      P.grass(c,-a,a,-h+9,25,['#af6535','#e59745','#ffdd86'],x,82);
    }else{
      const d=`M${-e} ${-h+6}L${-b} ${top}H${b}L${e} ${-h+6}Z`;
      p(c,d,vert(c,top,-h,mix(roof,'#ffe999',.35),roof,mix(roof,deep,.27)),dk,3);
      if(!o.plain) {
        K.roofTile(c,d,-e,top+8,2*e,rh,roof);
        P.poly(c,[[b,top],[e,-h+5],[a*.54,-h+5]],'#40245838');
        P.line(c,[[-b,top],[b,top]],'#f4c888',3.4);
      }
      P.rr(c,-e,-h+5,2*e,o.plain?4:9,2,beam,dk,1.8);
    }
    if(!o.plain) {
      at(c,o.chim?-a*.32:0,-h-8,Math.min(1.12,w/213),0,()=>{
        p(c,'M-23 0V-29L0-54L23-29V0Z',wall,dk,2.8);
        p(c,'M-32-23L0-56L32-23',null,dk,7);
        p(c,'M-31-26L0-58L31-26',null,'#ffe6a9',2.6);
        P.e(c,0,-20,12,12,'#5b789a',beam,3.4);
        p(c,'M0-31V-9M-11-20H11',null,'#ffe692',2.2);
      });
    }
    if(o.chim) {
      P.rr(c,w*.2,top-14,24,rh*.6,2,horiz(c,w*.2,w*.2+24,'#f4c498','#c3856c','#784657'),dk,2.4);
      P.rr(c,w*.2-4,top-20,32,10,2,'#d79670',dk,2.6);
      for(let i=0;i<3;i++)P.line(c,[[w*.2,top+i*10],[w*.2+20,top+i*10]],'#7a4a536b',2);
    }
    for(const [u,v] of (o.wins||[[-.26,.74],[.26,.74]])){
      const wx=w*u,wy=-h*v,s=o.ws||17;
      at(c,wx,wy,s/17,0,()=>{
        P.rr(c,-23,-20,46,43,3,beam,dk,2);
        P.rr(c,-18,-16,36,33,3,vert(c,-16,16,'#535079','#74b8ce','#ffecb5'));
        p(c,'M-16 5L4-15H13L-16 14M0 14L16-2V6L8 14','#fff4d563');
        p(c,'M0-18V17M-18 0H18',null,dk,3);
        if(o.box!==0){
          P.rr(c,-24,16,48,11,2,'#a66541',dk,2);
          P.leaves(c,0,18,20,4,'#428359',x+u,22,11);
          P.flowers(c,-20,20,11,18,o.fl||['#f95258','#ffe575','#fff'],x+wx,10,4.1);
        }
      });
    }
    if(o.door!==0) {
      const dx=w*(o.door||0), dw=o.dw||32, dh=o.dh||62, col=o.dcol||'#508979';
      K.arch(c,dx,0,dw*1.26,dh*1.11);P.fs(c,beam,dk,2);
      K.arch(c,dx,0,dw,dh);P.fs(c,horiz(c,dx-dw*.5,dx+dw*.5,mix(col,'#fff',.2),col,mix(col,ink,.45)),dk,1.7);
      for(let i=-1;i<=1;i++)P.line(c,[[dx+i*dw*.24,0],[dx+i*dw*.24,-dh*.84]],'#1e132859',1.6);
      P.e(c,dx,-dh*.7,dw*.18,dw*.18,'#ffee92',dk,2);
      P.e(c,dx+dw*.31,-dh*.38,dw*.09,dw*.09,'#ffc66a',dk,1.3);
    }
  });
  // 学院の建築。真鍮の縁、銅板の鱗と切石を、村の遠景・扉絵・中庭で共有。
  K.lancet = (c,x,y,s,lit) => at(c,x,y,s,0,()=>{
    p(c,'M-13 2V-22Q-13-35 0-42Q13-35 13-22V2Z','#f6dcb3',ink,1.6);
    p(c,'M-10 0V-21Q-10-31 0-38Q10-31 10-21V0Z',lit?vert(c,-36,1,'#f59447','#fff7a5','#ffeaa1'):vert(c,-37,0,'#3f397a','#42a0c1','#b5f1ee'),deep,2);
    p(c,'M0 0V-25M-10-16H10M-8-25H-4L0-32L4-25H8',null,lit?'#b66d48':'#564b78',1.4);
    p(c,'M-14 1H14L11 5H-11Z',gilt,ink,1.4);
    P.star(c,0,-25,4.3,'#ffffce');
    if(lit) P.glow(c,0,-14,30,'#ffad54',.36);
  });
  K.rose = (c,x,y,s,lit) => at(c,x,y,s,0,()=>{
    P.e(c,0,0,34,34,vert(c,-32,32,'#fff1ba','#c6976f','#8e5c62'),ink,2.6);
    P.e(c,0,0,29,29,'#422e69',gilt,1.8);
    for(let j=0;j<8;j++)at(c,0,0,1,j*TAU/8,()=>{
      p(c,'M0-28Q13-20 0-7Q-13-20 0-28Z',lit?j%2?'#ffc358':'#ff9060':j%2?'#69dbda':'#669edb','#ffe6a6',1.4);
      P.e(c,-9,-22,2,2,'#fff7d5');
    });
    P.e(c,0,0,9,9,lit?'#7e335c':'#475899',gilt,2);
    P.star(c,0,0,7,'#fff0a6');
    if(lit) P.glow(c,0,0,64,'#ffa346',.45);
  });
  K.tower = (c,x,y,w,h,stone,roof,lit,o={}) => at(c,x,y-h,w/80,0,()=>{
    const top=-(o.rh||w*1.59)*80/w, base=h*80/w;
    const wall=horiz(c,-40,40,mix(stone,'#ffe4a3',.35),mix(stone,'#fff8d9',.52),stone,mix(stone,'#604579',.48),mix(stone,'#43325c',.65));
    P.rr(c,-40,0,80,base,1,wall,ink,2.1);
    p(c,'M-40 10H40V51Q-4 20-40 28Z','#43285744');
    for(let i=0;i<base/15;i++){
      const q=H(i*3+x), xx=-38+q*56;
      c.fillStyle=i%2?'#fffada56':'#51436c36';
      c.fillRect(xx,i*15+4,8+H(i+13)*12,8);
    }
    for(let i=0;i<(o.win||3);i++){
      const yy=69+i*76;
      if(yy>base) break;
      if(o.secret && i===0) K.lancet(c,-8,yy,1.2,lit);
      else if(o.rose && i===0) K.rose(c,0,48,.66,lit);
      else {
        K.lancet(c,0,yy,.97,lit); K.lancet(c,-27,yy-2,.64,lit);
        K.lancet(c,27,yy-2,.64,lit);
      }
      at(c,0,yy+11,1,0,()=>{
        p(c,'M-43-1Q0 4 43-1L40 8Q0 13-40 8Z',wall,ink,2);
        p(c,'M-42 0Q0 5 42 0',null,gilt,2.1);
      });
    }
    p(c,'M-50 0H50L45 16Q0 21-45 16Z',wall,ink,2.3);
    for(let j=-4;j<=4;j++){c.fillStyle='#615176';c.fillRect(10*j-2,6,4,7);}
    // 曲面に沿った銅板の継ぎ目。屋根の高さだけを変え、旗や窓をつぶさない。
    at(c,0,0,[1,-top/128],0,()=>{
      const d='M0-128Q15-43 60 0Q0 9-60 0Q-16-46 0-128Z';
      p(c,d,horiz(c,-55,45,roof,mix(roof,'#fff3c0',.36),roof,mix(roof,'#32255b',.48),mix(roof,'#241944',.74)),ink,2.5);
      c.save(); c.clip(P.path(d));
      p(c,'M1-126Q-19-24-48 0H-28Q-6-28 1-126','#fffac252');
      p(c,'M0-117Q16-25 42 9H15Q8-22 0-117','#24205444');
      for(let i=0;i<9;i++) {
        const v=-10-i*13;
        c.beginPath();c.moveTo(-56,v-5);c.quadraticCurveTo(0,v+6,56,v-5);P.fs(c,null,i===1||i===5?gilt:'#3024577a',i===1||i===5?2.7:1.6);
      }
      c.restore(); p(c,'M-56-1Q0 7 56-1',null,'#ffdd89',3.5);
    });
    at(c,0,top,1,0,()=>{
      P.e(c,0,0,5,5,gilt,gold,1.8);
      if(o.flag) {
        p(c,'M0-33V-3',null,ink,3);
        p(c,'M1-30C26-38 38-14 74-25L58-12L70-5C39 3 24-19 1-11Z',o.flag,ink,1.6);
        p(c,'M3-28Q18-31 35-23T67-22M3-14Q15-18 33-12T65-6',null,gilt,1.8);
        P.star(c,15,-22,6,'#fff6bc');
      } else p(c,'M0-20L4-10L0-3L-4-10Z',gilt,ink,1);
    });
  });
  K.roofTile = (c,outline,x,y,w,h,color) => {
    c.save();c.clip(P.path(outline));
    for(let i=0;i<h/13+1;i++){
      const yy=y+i*13;
      c.beginPath();
      for(let j=x-20+i%2*10;j<x+w;j+=20) {
        c.moveTo(j,yy-7);c.lineTo(j,yy-1);c.quadraticCurveTo(j+9,yy+7,j+20,yy-1);
      }
      P.fs(c,null,mix(color,ink,.59),1.65);
      c.translate(0,-1.8);P.fs(c,null,'#ffebc54d',1.24);c.translate(0,1.8);
    }
    c.restore();
  };
  K.gate = (c,x,y,s,lit) => at(c,x,y,s,0,()=>{
    const roof='M-207-127L-162-211H162L207-127Z';
    p(c,roof,vert(c,-211,-122,'#9583bd','#65569a','#352d67'),ink,3);
    K.roofTile(c,roof,-207,-206,414,81,'#7261a8');
    p(c,'M-164-211H164M-206-127H206',null,gilt,4);
    P.rr(c,-198,-124,396,123,2,vert(c,-123,0,'#c0a5ab','#ffedcb','#e6ccbf','#977d96'),ink,3);
    for(let i=0;i<9;i++){
      const v=-119+i*14;
      P.line(c,[[-198,v],[198,v]],'#64405e26',1.5);
      for(let j=-186+(i%2)*19;j<195;j+=36){c.fillStyle='#65496826';c.fillRect(j,v,1.5,14);}
    }
    for(const sign of [-1,1])at(c,0,0,[sign,1],0,()=>{
      p(c,'M-194-127H-170V0H-195Z',horiz(c,-195,-167,'#ffedbf','#ebb9a1','#976d82'),ink,2);
      p(c,'M-169-125H-80V-103H-169Z','#43336277');
      K.lancet(c,-130,-52,1.47,lit);K.lancet(c,-88,-52,1.20,lit);
      p(c,'M-200-46H-65V-38H-200Z','#f8deb3','#886675',2);
      for(let i=0;i<8;i++)P.e(c,-191+i*16,-33,3,4,'#88617a');
      p(c,'M-190-117H-172V-55L-181-45L-190-55Z','#ac3f5b',gilt,1.5);
      P.star(c,-181,-87,7,'#ffefa5');
      p(c,'M-143-164L-120-191L-97-164V-142H-143Z','#e7cbaf',ink,2.5);
      p(c,'M-148-161L-120-193L-92-161',null,'#ffdb85',4);
      K.lancet(c,-120,-146,.78,lit);
    });
    p(c,'M-75 1V-160L0-242L75-160V1Z',vert(c,-222,0,'#fff1c5','#e3b99a','#fff1d8','#947994'),ink,3);
    p(c,'M-86-155L0-248L86-155',null,ink,12);
    p(c,'M-86-157L0-251L86-157',null,gilt,4.3);
    p(c,'M-61 0V-62Q-61-106 0-127Q61-106 61-62V0Z','#b58f93',ink,2.6);
    p(c,'M-54 0V-58Q-54-99 0-118Q54-99 54-58V0Z',horiz(c,-50,52,'#613747','#924f43','#623246','#392544'),ink,4);
    p(c,'M0-115V0M-50-71H50M-54-23H54',null,'#392342',4);
    for(const u of [-1,1])at(c,0,0,[u,1],0,()=>{
      p(c,'M20-100V0M38-89V0',null,'#eaaf663b',2.5);
      p(c,'M-47-72Q-25-82-18-67T-36-62M-47-23Q-25-34-18-19T-36-15',null,'#ca8654',3);
      P.e(c,8,-47,3.8,6,gilt,ink,1.4);
      p(c,'M55 0V-139H68V0Z',horiz(c,55,68,'#ffeeb6','#ad8288'),ink,1.6);
    });
    K.rose(c,0,-168,1.13,lit);
    P.crest(c,0,-122,1.28);
    for(let i=0;i<4;i++)P.rr(c,-80-i*9,-9+i*5,160+i*18,6,1,vert(c,-9+i*5,-3+i*5,'#fff3cc','#907991'),'#755779',1);
  });
  K.castle = (c,x,y,s,wall,roof,o={}) => at(c,x,y,s,0,()=>{
    const R=Array.isArray(roof)?roof:Array(6).fill(roof);
    const T=(tx,w,h,i,rh,flag)=>K.tower(c,tx,0,w,h,wall,R[i],o.lit,{rh,win:4,flag,rose:!!flag});
    T(-315,69,172,0,111);
    T(315,72,175,5,112);
    T(-191,71,237,1,109);
    T(193,73,228,4,119);
    T(-67,89,283,2,131,'#d43e5c');
    T(69,75,200,3,110);
    P.rr(c,-360,-99,720,98,1,vert(c,-99,0,'#ffdaa4',wall,'#765574'),ink,2);
    for(let i=0;i<29;i++) {
      const tx=-360+i*25;
      P.rr(c,tx,-110,17,14,2,wall,ink,1.8);
      K.lancet(c,tx+6,-28,1,o.lit);
    }
    K.gate(c,0,0,.78,o.lit);
  });
  // 葉は暗いかたまりを先に置き、上側だけへ明るい小葉を散らす。
  K.bush = (c,x,y,w,h,cols,seed) => at(c,x,y,[w/70,h/42],0,()=>{
    const [a,b,d,e]=cols;
    P.e(c,0,0,67,37,a);
    for(let i=0;i<26;i++){
      const xx=H(seed+i*1.73)*120-60, yy=(H(seed+i*2.41)-.53)*57+Math.abs(xx)*.13;
      P.e(c,xx,yy,11+H(i)*13,10+H(i*7)*11,yy>12?a:yy>-10?b:d);
    }
    for(let i=0;i<110;i++){
      const xx=H(seed+i*3.72)*136-68, yy=(H(seed+i*6.17)-.54)*71+Math.abs(xx)*.16;
      P.e(c,xx,yy,4+H(i+3)*7,2+H(i+9)*3,
        yy<-21?e:yy<-8?d:yy<8?b:a,null,null,-.9+H(i)*1.6);
    }
  });
  K.blossom = (c,x,y,s,col) => at(c,x,y,s,x%6,()=>{
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      P.e(c,-Math.sin(a)*6,Math.cos(a)*6,4.5,6.5,col,'#5d324e5c',.95,a);
      P.e(c,-Math.sin(a)*4,Math.cos(a)*4,1.5,3.5,'#fffcda92',null,null,a);
    }
    P.e(c,0,0,4,4,'#f19544');
    P.e(c,-.8,-.7,3,3,'#fff599');
  });
  K.border = (c,x,y,s,seed,cols,flowers) => at(c,x,y,s,0,()=>{
    K.bush(c,0,-12,89,31,cols,seed);
    for(let i=0;i<42;i++){
      const u=H(seed+i*2.38)*176-88;
      const k=H(i+seed*7);
      at(c,u,H(seed+i*5.71)*26-14,[.4+k*.7,.4+H(i+2)*1.17],(H(i*6)-.5)*1.56+u*.007,()=>{
        p(c,'M0 0Q-19-27-3-63Q12-38 0 0',cols[1+i%3]);
        p(c,'M0 0Q-5-28-3-63Q12-38 0 0','#12143936');
        p(c,'M0 0L-3-54',null,'#fff6ae70',1.3);
      });
    }
    for(let i=0;flowers&&i<14;i++) {
      const u=H(seed+i*2.11)*161-81, v=-11-H(seed+i*3.67)*74;
      P.line(c,[[u+6,0],[u,v]],cols[2],2.7);
      K.blossom(c,u,v,.48+H(i+seed)*.69,flowers[i%flowers.length]);
    }
  });
  K.tree = (c,x,y,s,cols,seed,o) => at(c,x,y,s,0,()=>{
    P.e(c,19,1,81,12,'#342d583e');
    p(c,'M-45 7C-9-19-21-91-29-113L-66-151L-56-161L-16-130L-10-176H10L15-128L53-166L62-153L24-110C12-60 25-10 48 5L18 0L23 9L0 2L-15 10L-12 1Z',
      horiz(c,-25,27,'#df9662','#945c3c','#703e42','#382642'),ink,3);
    p(c,'M-12-120Q8-54-17-12Q3-71-19-101M11-95Q8-29 27-13Q12-55 19-101M-29-102L-34-113L-64-149', '#462c3c');
    p(c,'M-11-21Q-4-68-13-105M-30-133L-46-145M-19-16L-27-10',null,'#ffcd7c99',3);
    K.bush(c,-8,-199,118,76,cols,seed);
    K.bush(c,-66,-176,69,48,cols,seed+4);
    K.bush(c,44,-165,79,49,cols,seed+9);
    K.bush(c,-14,-248,90,55,cols,seed+35);
    P.leaves(c,-23,-265,70,20,'#ffe78c80',seed,33,17);
    P.grass(c,-39,47,5,24,[cols[1],cols[2]],seed,31);
  });
  K.bunting = (c,x0,y0,x1,y1,sag,cols,n) => {
    const f = k => [lerp(x0,x1,k),lerp(y0,y1,k)+Math.sin(k*Math.PI)*sag];
    const q = Array.from({length:25},(_,i)=>f(i/24));
    P.line(c,q,ink,2.2);
    for(let i=0;i<n;i++) {
      const a=f((i+.18)/n), b=f((i+.82)/n), m=f((i+.5)/n), d=[m[0]+(a[1]-b[1])*.8+3,m[1]+22+H(i)*7];
      const col=cols[i%cols.length];
      P.poly(c,[a,b,d],vert(c,m[1],d[1],mix(col,'#fff',.29),col,mix(col,ink,.35)),ink,1.4);
      P.poly(c,[a,m,d],'#fcf4b94e');
      if(i%2)P.star(c,m[0]+1,m[1]+8,4.9,'#fff5b4');
      else P.e(c,a[0]-2,a[1],2.8,2.8,'#ffe1a0');
    }
  };
  K.frontGrass = (c,col,seed,y=700) => {
    const cols=[mix(col,'#15244e',.5),col,mix(col,'#97ce5b',.46),mix(col,'#ffef8c',.48)];
    [0,161,328,1250,1422,1600].forEach((x,i)=>K.border(c,x,y+H(i+seed)*42,1.45,seed*2+i,cols));
  };
  K.frontLeaves = (c,x,y,col,seed) => {
    K.bush(c,x,y-30,163,95,[mix(col,deep,.5),col,mix(col,'#99ce52',.58),'#c9e582'],seed);
    P.leaves(c,x,y-5,175,81,col,seed,42,38);
  };
  K.vig = (c, col, al) => { const g = c.createRadialGradient(800, 360, 420, 800, 400, 1060); g.addColorStop(0, P.a(col, 0)); g.addColorStop(1, P.a(col, al)); c.fillStyle = g; c.fillRect(-60, 0, 1720, 970); };
  K.carpet = (c, x0, x1, X0, X1, y0, y1, col, edge) => { P.poly(c, [[x0, y0], [x1, y0], [X1, y1], [X0, y1]], P.lg(c, 0, y0, 0, y1, P.mix(col, '#1a1030', .3), col)); [[x0, X0, 1], [x1, X1, -1]].forEach(q => { P.line(c, [[q[0] + 7 * q[2], y0], [q[1] + 22 * q[2], y1]], edge, 5); }); };
})();
