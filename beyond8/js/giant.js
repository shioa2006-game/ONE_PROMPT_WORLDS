/* 山のひと：顔・腕・手 */
(function (root) {
  'use strict';
  const { TAU, hex, mix, css, clamp, lerp, hash, blob, E, solid, note, smoke } = root.Art;
  const SK = hex('#cf9972'), SKD = hex('#915c51'), MOSS = hex('#7ba148'), MOSSD = hex('#355f45'), INK = hex('#432739');

  function make() {
    return {
      x: 640, y: 284, scale: 0.92, awake: 0, lid: 0, look: [640, 480], lx: 0, ly: 0, brow: 0, browT: 0, tilt: 0, tiltT: 0, bob: 0, blink: 0, nextBlink: 2,
      mouth: 'rest', mw: 0, mo: 0, ear: 0, blush: 0.4, happy: 0, strain: 0, strainT: 0, shift: 0, hidden: false,
      hands: [0, 1].map(i => ({ side: i ? 1 : -1, reach: 0, reachT: 0, x: 0, y: 0, tx: 0, ty: 0, curl: 0, curlT: 0, point: 0, pointT: 0, press: 0 })),
      vis: null, tap: 0, wink: 0, moonlight: 0,
    };
  }
  function pal(g, base) { return root.Art.tint(g.vis, { living: true }, g.amb ? mix(base, g.amb, g.ambK || 0) : base); }

  function update(g, dt) {
    const sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
    g.lid = sm(g.lid, g.awake * (g.vis && g.vis.living < 0.5 ? 0 : 1), 5);
    const dx = (g.look[0] - g.x) / 420, dy = (g.look[1] - (g.y - 20)) / 260;
    g.lx = sm(g.lx, clamp(dx, -1, 1), 9); g.ly = sm(g.ly, clamp(dy, -1, 1), 9);
    g.brow = sm(g.brow, g.browT, 8); g.tilt = sm(g.tilt, g.tiltT, 5); g.strain = sm(g.strain, g.strainT, 6);
    g.happy = sm(g.happy, g.mouth === 'smile' || g.mouth === 'laugh' ? 1 : 0, 7);
    g.nextBlink -= dt;
    if (g.nextBlink < 0 && g.ear < 0.2 && !g.hands.some(h => h.reachT)) {
      g.blinkAge = 0; g.nextBlink = 2.8 + Math.random() * 3.6;
    }
    if (g.blinkAge !== undefined) {
      g.blinkAge += dt;
      g.blink = clamp(Math.min(g.blinkAge / 0.06, (0.23 - g.blinkAge) / 0.15), 0, 1);
    }
    const mt = { rest: [0.5, 0.02], smile: [1, 0.06], laugh: [1.05, 0.62], o: [0.4, 0.55], puzz: [0.42, 0.1], flat: [0.6, 0.02], sing: [0.55, 0.5 + Math.sin(performance.now() / 130) * 0.25], strain: [0.8, 0.12] }[g.mouth] || [0.5, 0];
    g.mw = sm(g.mw, mt[0], 10); g.mo = sm(g.mo, mt[1], 12); g.ear = Math.max(0, g.ear - dt * 0.9);
    g.hands.forEach(h => {
      h.reach = sm(h.reach, h.reachT, h.reachT ? 10 : 6.5); h.x = sm(h.x, h.tx, 13); h.y = sm(h.y, h.ty, 13); h.curl = sm(h.curl, h.curlT, 14); h.point = sm(h.point, h.pointT, 14); h.press = Math.max(0, h.press - dt * 4);
    });
  }

  // 木漏れ日の落ちる顔。葉の向き、木目とそばかすは動かさず、毛先だけに風を通す。
  function dot(c, x, y, rx, ry, color, a = 0) {
    c.fillStyle = color; E(c, x, y, rx, ry, a); c.fill();
  }
  function brush(c, pts, color, width) {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = color; c.lineWidth = width;
    blob(c, pts, true); c.stroke();
  }
  function wash(c, x, y, r, color, opacity) {
    const q = c.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, css(color, opacity)); q.addColorStop(1, css(color, 0));
    c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const shape = [[-192,-53],[-154,-124],[-84,-156],[2,-166],[110,-146],[183,-86],[196,-20],[191,75],[131,142],[42,171],[-69,167],[-158,123],[-197,58]];
  const canopy = Array.from({length:17}, (_,i) => {
    const a = Math.PI * (1.085 - i * 1.17 / 16);
    return [Math.cos(a)*206, -24-Math.sin(a)*166, 38+hash(i)*23];
  });
  const whiskers = Array.from({length:13}, (_,i) => {
    const a = Math.PI * (0.01 + i * 0.98 / 12);
    return [Math.cos(a)*176, 66 + Math.sin(a)*121, 30+hash(i+30)*15];
  });
  function rosette(ctx,x,y,r,petal) {
    for (let j=0; j<5; j++) {
      const a = j*TAU/5;
      dot(ctx,x+Math.cos(a)*r*0.65,y+Math.sin(a)*r*0.65,r*0.53,r*0.47,petal,a);
    }
    dot(ctx,x,y,r*0.45,r*0.43,'#f4b43c');
  }
  // 木立の密度は上ほど細かく。描き直しが要らない二層は大きい絵でも一枚ずつだけ保持。
  const still = new Map();
  function paintLayer(ctx, name, g, paint) {
    const v=g.vis;
    const key = [g.amb, g.ambK, ...[v.fluffy,v.light,v.stone,v.water,v.plant].map(n=>Math.round(n*8))].join('/');
    let layer = still.get(name);
    if (!layer) {
      const cv = document.createElement('canvas'), ratio = 1.5;
      cv.width = ratio*568; cv.height = ratio*500;
      const c = cv.getContext('2d'); c.setTransform(ratio,0,0,ratio,284*ratio,256*ratio);
      layer = {key:null,cv,c}; still.set(name,layer);
    }
    if (layer.key !== key) {
      layer.c.clearRect(-284,-256,568,500);
      paint(layer.c); layer.key=key;
    }
    ctx.drawImage(layer.cv,-284,-256,568,500);
  }
  function tufts(ctx, g, list, beard) {
    const v=g.vis, k=1+0.21*v.fluffy, moss=pal(g,MOSS), dark=pal(g,MOSSD);
    const edge=mix(moss,pal(g,[249,227,107]),0.53), low=mix(dark,[18,42,46],0.33);
    const tint=color => css(mix(color,[255,249,231],v.fluffy*0.7));
    list.forEach(([x,y,r])=>dot(ctx,x,y+3,r*k*1.03,r*k*0.93,tint(low)));
    list.forEach(([x,y,r],i)=>{
      const left = clamp((180-x)/320,0,1);
      const base = mix(dark,moss,beard?0.23+left*0.39:0.35+left*0.4+hash(i+37)*0.25);
      const size=r*k, q=ctx.createRadialGradient(x-r*0.4,y-r*0.58,1,x,y,size*1.05);
      q.addColorStop(0,tint(mix(base,edge,beard?0.16:0.48)));
      q.addColorStop(0.54,tint(base)); q.addColorStop(1,tint(dark));
      dot(ctx,x,y,size,size*0.88,q);
      // 斜面の陰に細かい葉。上の輪郭をわずかに崩す。
      for(let n=0;n<34;n++){
        const id=i*100+n, a=hash(id)*TAU, d=Math.sqrt(hash(id+40))*0.9;
        const py=Math.sin(a)*d, R=(0.04+hash(id+5)*0.15)*size;
        const hue=mix(base, py>0.2?low:edge, hash(id+81)*0.47);
        dot(ctx,x+Math.cos(a)*size*d,y+py*size*0.87,R,R*0.55,tint(hue),a+0.7);
      }
      if(i%3===2){
        const bend=[[-0.42,-0.08],[-0.26,0.16],[0.07,0.22],[0.24,0.05],[0.2,-0.14],[0.03,-0.17],[-0.03,-0.06]];
        brush(ctx,bend.map(([dx,dy])=>[x+dx*r,y+dy*r]),css(dark,0.48),3.6);
      }
    });
    if(!beard) {
      [[-209,-42,7],[-188,-59,4],[-146,-160,6],[-74,-166,5],[74,-201,6],[157,-109,8],[188,-106,4],[203,3,6]]
        .forEach(([x,y,r],i)=>rosette(ctx,x,y,r,i===2||i===5?'#ffb177':'#fff4cc'));
    }
  }
  function bark(ctx,g) {
    const sk=pal(g,SK), skd=pal(g,SKD);
    solid(ctx, x=>blob(x,shape), sk, [-201,-168,404,360], {
      lo:0.32, hi:0.32,grain:0.29,inner(x) {
        wash(x,-66,9,167,pal(g,[255,214,147]),0.62);
        for(let j=0;j<14;j++) {
          const y=-140+j*24;
          brush(x,[[-209,y-13],[-76,y-6],[61,y+6],[195,y-30]],
            j%2?css(skd,0.1):'rgba(255,228,182,.12)',2+6*hash(j+9));
        }
        for(let i=0;i<60;i++) dot(x,(hash(i)-0.5)*393,hash(i+215)*288-145,1+hash(i+9)*3,1+hash(i+7)*2,css(skd,0.21));
        const rim=x.createRadialGradient(-14,7,115,-14,7,209);
        rim.addColorStop(0,css(skd,0));rim.addColorStop(1,css(mix(INK,skd,0.5),0.6));
        x.fillStyle=rim; x.fillRect(-215,-180,430,360);
      }
    });
    // 額に映る枝の影
    canopy.forEach(([x,y,r])=>dot(ctx,x*0.97,y+12,r*1.02,r*0.93,css(skd,0.32)));
    tufts(ctx,g,whiskers,true);
  }
  function treetops(ctx,g,t) {
    const c=b=>css(pal(g,b));
    const wind=Math.sin(t*1.6)*0.045 + g.tilt*0.045;
    [[-124,-170,0.78],[-82,-202,1.04],[-54,-199,0.56],[110,-178,1.0],[138,-160,0.68],[46,-193,0.58]].forEach(([x,y,s],i)=>{
      ctx.save(); ctx.translate(x,y); ctx.rotate(x/570+wind+Math.sin(t*1.3+i)*0.03); ctx.scale(s,s);
      ctx.fillStyle=c([108,71,53]);ctx.fillRect(-2.7,-27,5.4,35);
      for(let j=0;j<3;j++){
        const w=20-4.5*j, h=-7-j*14;
        ctx.fillStyle=c(mix([29,74,62],[70,121,70],j*0.55+0.15*i%0.3));
        blob(ctx,[[-w,h],[0,h-26],[w,h-1],[w*0.58,h-1],[w*0.38,h+2],[-w*0.4,h+3]]);ctx.fill();
        ctx.fillStyle=css(pal(g,[170,194,89]),0.57);
        blob(ctx,[[-w,h],[0,h-26],[-w*0.26,h-6],[-w*0.63,h-3]]);ctx.fill();
      }
      ctx.restore();
    });
    // 巣で眠る小鳥。聞き耳を立てると一緒に首をかしげる。
    ctx.save();ctx.translate(-10,-226);
    const hop = Math.sin(clamp(g.ear,0,1)*Math.PI);
    if(g.awake>0.7) ctx.translate(0,-hop*10);
    ctx.rotate(wind-0.16*g.ear);
    dot(ctx,1,-7,13,10,c([66,116,146]),0.15);dot(ctx,-6,-12,8,8,c([69,122,155]));
    dot(ctx,-5,-6,8.5,7,c([248,198,104]));dot(ctx,9,-6,10,5,c([41,79,112]),-0.38);
    dot(ctx,-14,-11,5,2.2,'#ef9b48');
    if(g.lid>0.55) dot(ctx,-9,-14,1.8,2.1,'#2a2431');
    else brush(ctx,[[-11,-14],[-9,-13],[-7,-14]],'#38293c',1.2);
    ctx.restore();
    dot(ctx,-10,-223,21,6,c([141,93,58]));
    brush(ctx,[[-29,-225],[-13,-221],[8,-226]],'#d7a655',2.2);
  }
  function gaze(ctx,g,s,t) {
    const ex=86*s, ey=-31, sk=pal(g,SK), dark=pal(g,MOSSD);
    // 睡眠から覚めるときだけ左右をずらす。
    const opening = s<0?g.lid*1.26:(g.lid-0.17)/0.83;
    const lid = clamp(clamp(opening,0,1)*(1-g.blink)*(1-(s<0?g.wink:0))-g.strain*0.5,0,1);
    const joy = g.happy, puzz=g.mouth==='puzz', a=g.awake, lift=joy*5;
    ctx.save();ctx.translate(ex,ey);
    wash(ctx,1,0,54,pal(g,[97,46,49]),0.42);
    const warm=mix([255,247,225],g.amb||[255,247,225],(g.ambK||0)*0.45);
    const top=lerp(14,-39+lift,lid), bottom=lerp(15,37-joy*7,lid), center=(top+bottom)*0.5;
    if(lid>0.09) {
      ctx.save();
      E(ctx,0,center,38,(bottom-top)*0.5);ctx.clip();
      ctx.fillStyle=css(warm);ctx.fillRect(-40,-44,80,88);
      const x=g.lx*14-s*2.4,y=g.ly*11+1, r=23+joy*1.4;
      const iris=ctx.createLinearGradient(x,y-r,x,y+r);
      iris.addColorStop(0,'#302338');iris.addColorStop(0.65,'#724035');iris.addColorStop(1,'#c57d3b');
      dot(ctx,x,y,r,r+1,iris);dot(ctx,x-0.2,y-0.7,16.7,18,'#241b2b');
      const shade=ctx.createLinearGradient(0,top,0,top+19);
      shade.addColorStop(0,'#3a213954');shade.addColorStop(1,'#3a213900');
      ctx.fillStyle=shade;ctx.fillRect(-38,top,76,20);
      dot(ctx,x-7,y-9,6.7,7.8,'#fffdf4',0.3);
      dot(ctx,x+8,y+6,2.7,2.7,'#fffdf4');
      dot(ctx,x-2,y+13,3.6,1.7,'#ff83689c');
      if(g.moonlight>.01){
        wash(ctx,x-7*s,y+13,17,[255,189,77],.45*g.moonlight);
        dot(ctx,x-7*s,y+10,4.2,4.2,css([255,247,195],.93*g.moonlight));
      }
      ctx.restore();
      ctx.beginPath();ctx.ellipse(0,center,38,(bottom-top)*0.5,0,Math.PI+0.25,TAU-0.24);
      ctx.lineWidth=4.5;ctx.lineCap='round';ctx.strokeStyle=css(mix(INK,sk,0.23));ctx.stroke();
      brush(ctx,[[-18,41-lift],[0,44-lift],[18,40-lift]],css(sk,0.6),3.4);
    } else brush(ctx,[[-31,3],[0,17],[31,2]],css(mix(INK,sk,0.24)),5.5);
    ctx.scale(s,1);
    ctx.translate(0,-55-11*g.brow+g.strain*15+(puzz?s*11:0)+12*(1-a));
    ctx.rotate(0.12-g.brow*0.18+g.strain*0.33+(puzz?s*0.19:0));
    const brows=[[-43,-1],[-23,-14],[6,-14],[29,-11],[46,0],[39,10],[5,6],[-30,12]];
    ctx.fillStyle=css(dark);blob(ctx,brows);ctx.fill();
    ctx.translate(0,-5);
    solid(ctx,c=>blob(c,brows),pal(g,[103,137,54]),[-44,-16,90,30]);
    for(let j=0;j<5;j++) dot(ctx,-25+j*12,-5+Math.sin(j*1.5)*3,6,2,css(pal(g,[208,213,95]),0.63),-0.7+j*0.27);
    ctx.restore();
  }
  function head(ctx, g, t) {
    const v=g.vis, c=b=>pal(g,b), sk=c(SK), skd=c(SKD), a=g.awake, joy=g.happy;
    [-1,1].forEach(s=>{
      ctx.save();ctx.translate(s*232,12);ctx.scale(s,1);
      const listen=g.ear*(0.76+0.24*s*g.lx);
      ctx.rotate(-0.25-listen*0.4);ctx.scale(1+listen*0.24,1+listen*0.1);
      solid(ctx,q=>blob(q,[[-18,-31],[26,-53],[53,-38],[47,8],[15,42],[-19,32]]),sk,[-20,-53,75,97]);
      dot(ctx,22,-7,18,31,css(mix(skd,[204,99,75],0.56)),0.38);
      brush(ctx,[[36,-22],[24,-31],[13,-20],[15,0]],css(sk),5);
      ctx.restore();
    });
    paintLayer(ctx,'face',g,q=>bark(q,g));
    if(g.moonlight>.01) {
      ctx.save();ctx.globalCompositeOperation='lighter';
      wash(ctx,0,154,185,[255,162,69],.21*g.moonlight);
      ctx.restore();
    }
    // 薄い陰影は頬を上げても鼻の下に残す。
    ctx.save();ctx.translate(g.lx*7,g.ly*4+Math.sin(t*1.35)*1.3);
    [-1,1].forEach(s=>{
      const x=120*s, y=40-joy*13;
      wash(ctx,x,y,66,[248,93,67],(0.4+g.blush*0.25+joy*0.22)*(0.7+0.3*a));
      for (let i=0;i<7;i++) dot(ctx,x+(hash(11+i)-0.5)*68,y+(hash(33+i)-0.5)*36,2+hash(i)*2,2.6,css(skd,0.53));
      for (let i=0;i<3;i++) dot(ctx,x-16+i*12,y+6-i*2,2.6,7,css([255,217,168],0.52),0.55);
    });
    const mw=22+g.mw*44, op=g.mo*40+(v.sound>0.5?14+Math.sin(t*7.33)*12:0), my=91;
    const curl=g.mouth==='puzz'?-10:g.mouth==='strain'?-12:10+joy*11;
    ctx.save();ctx.translate(g.lx*3,my);ctx.rotate(g.mouth==='puzz'?0.15:-joy*0.026);
    const mouth=css(mix(INK,[122,54,53],0.5));
    if(op>4) {
      ctx.fillStyle=mouth;ctx.beginPath();ctx.moveTo(-mw,-5);
      ctx.quadraticCurveTo(0,curl*0.38,mw,-5);
      ctx.bezierCurveTo(mw*0.58,curl+op*1.2,-mw*0.58,curl+op*1.2,-mw,-5);ctx.fill();ctx.clip();
      dot(ctx,-5,curl*0.64+op,mw*0.65,op*0.54,'#ef8872');
    } else {
      brush(ctx,[[-mw,-4],[0,curl*0.65],[mw,-4]],mouth,6.2);
      dot(ctx,0,curl*0.65+10,mw*0.45,2.6,css(sk,0.66));
    }
    ctx.restore();
    // 鼻先にひと葉。まばたきに合わせて露が揺れる。
    ctx.save();ctx.translate(g.lx*9,g.ly*4+Math.sin(t*1.35)*1.4);
    dot(ctx,1,43,48,23,css(skd,0.45));
    solid(ctx,x=>blob(x,[[-45,40],[-45,17],[-26,0],[-9,-20],[15,-15],[31,0],[50,21],[40,47],[0,56]]),mix(sk,[236,126,88],0.47),[-48,-22,98,78],{hi:0.44,lo:0.44});
    dot(ctx,-19,13,14,6,css([255,219,168],0.62),-0.43);
    dot(ctx,-29,44,7,3,css(skd,0.48),0.29);dot(ctx,29,44,7,3,css(skd,0.48),-0.29);
    dot(ctx,1,-17,17,5.5,css(c(MOSS)),0.06);
    dot(ctx,9,-21+g.blink*2,4,3.2,'#dcffef');
    ctx.restore();
    [-1,1].forEach(s=>gaze(ctx,g,s,t));
    ctx.restore();
    if(v.stone>0.02) for(let i=0;i<6;i++) {
      const x=(i%2?1:-1)*(132+hash(i+3)*35), y=-61+i%3*63;
      brush(ctx,[[x,y],[x+7,y+14],[x-11,y+22],[x-4,y+44]],css(INK,v.stone*0.49),3.8);
    }
    if(v.water>0.02) for(let i=0;i<9;i++){
      const x=-166+i*41, y=-120+((t*0.55+hash(i))%1)*245;
      brush(ctx,[[x,y],[x+3,y+17]],css([190,232,248],v.water*0.72),5);
    }
    paintLayer(ctx,'moss',g,q=>tufts(q,g,canopy,false));
    treetops(ctx,g,t);
    for(let i=0;i<14;i++) {
      const [x,y,r]=canopy[(i*5)%17], a=Math.sin(t*1.77+i)*0.18;
      dot(ctx,x+Math.sin(i)*r*0.59,y-0.55*r,9,4,css(c([184,199,78])),a+Math.cos(i)*1.2);
    }
    if (v.plant > 0.02) for (let i = 0; i < 24; i++) { const q = Math.PI * (1.04 - i / 23 * 1.08), r = 168 + hash(i) * 40, x = Math.cos(q) * r * 1.12, y = -34 - Math.sin(q) * r * 0.86, s = (6 + hash(i + 3) * 5) * v.plant; ctx.fillStyle = ['#f3a0ae', '#fff2c0', '#c9a7e0'][i % 3]; for (let j = 0; j < 5; j++) { E(ctx, x + Math.cos(j * 1.257 + i) * s, y + Math.sin(j * 1.257 + i) * s, s * 0.75, s * 0.75); ctx.fill(); } ctx.fillStyle = '#e8a33c'; E(ctx, x, y, s * 0.6, s * 0.6); ctx.fill(); }
    if (v.house > 0.02) { root.Art.door(ctx, -4, -100, 1.35, v.house, {}); root.Art.win(ctx, 56, -132, 11, v.house, {v}); smoke(ctx, 66, -214, t, v.house); solid(ctx, x => { x.beginPath(); x.rect(56, -226, 20, 40 * v.house); }, hex('#c0604c'), [56, -226, 20, 40]); }
    if (v.mine > 0.02) { ctx.save(); ctx.translate(-66, -168); ctx.rotate(-0.16); ctx.scale(3 * v.mine, 3 * v.mine); ctx.fillStyle = '#d8574a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -14, -17, 0); ctx.quadraticCurveTo(-16, 12, 0, 0); ctx.quadraticCurveTo(16, -14, 17, 0); ctx.quadraticCurveTo(16, 12, 0, 0); ctx.fill(); ctx.fillStyle = '#fff1c8'; E(ctx, 0, 0, 3.4, 3.8); ctx.fill(); ctx.restore(); }
    if (g.strain > 0.05) { ctx.fillStyle = `rgba(170,222,240,${g.strain})`; for (let i = 0; i < 4; i++) { const q = (t * 1.1 + i / 4) % 1, s = i % 2 ? 1 : -1; E(ctx, s * (150 + q * 60), -110 - Math.sin(q * 3.1) * 46 + q * 60, 6, 9, s * 0.6); ctx.fill(); } }
    // 大きな音符は口から頬の外へ。歌っている目元にかぶせない。
    if(v.sound>.05)for(let i=0;i<4;i++){
      const q=(t*.34+i/4)%1,side=i%2?1:-1;
      note(ctx,side*(78+Math.sin(q*1.75)*183)-12,92-q*204,
        1.83,Math.sin(q*Math.PI)*v.sound,'#fff3cf',i%2);
    }
    if (v.living < 0.5) for (let i = 0; i < 3; i++) { const q = (t * 0.25 + i / 3) % 1, s = 12 + q * 20, x = 150 + q * 60, y = -120 - q * 90; ctx.strokeStyle = `rgba(255,255,255,${Math.sin(q * Math.PI)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(x + s / 2, y - s / 2); ctx.lineTo(x - s / 2, y + s / 2); ctx.lineTo(x + s / 2, y + s / 2); ctx.stroke(); }
  }

  // ---- 手（原点は手のひらの中心、指は下向き） ----
  function hand(ctx, g, h) {
    const sk=pal(g,SK), skd=pal(g,SKD), cu=clamp(h.curl,0,1), pt=clamp(h.point,0,1);
    ctx.save();ctx.scale(h.side,1);
    const finger=(x,y,r,L,a,tuck,shade)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      const color=mix(sk,skd,shade+tuck*0.18);
      solid(ctx,c=>{c.beginPath();c.roundRect(-r,-13,2*r,L+13,r);},color,[-r,-13,2*r,L+13],{hi:0.39,lo:0.39});
      const tip=L-r*0.73;
      dot(ctx,-1,tip,r*0.66,Math.min(6,L*0.24),css(mix(sk,[255,234,195],0.48)));
      dot(ctx,-3,tip-1,r*0.37,2.3,'rgba(255,245,222,.51)',-0.18);
      if(L>35) brush(ctx,[[-r*0.59,tip-13],[-1,tip-11],[r*0.46,tip-12]],css(skd,0.46),1.7);
      ctx.restore();
    };
    // 親指を先に抱き込み、残りの三本は順に曲げていく。
    const lift = i => clamp((h.peel||0)*4.8-i*.91,0,1);
    finger(-37,-10,14,lerp(51,40,cu)-9*lift(0),lerp(0.93,0.27,Math.max(cu,pt))+.28*lift(0),cu,0.24);
    [[34,21,39,-0.21],[14,26,46,-0.11],[-8,27,47,0.01],[-29,25,44,0.18]].forEach(([x,y,L,a],i)=>{
      const index=i===3, tuck=index?cu*(1-pt):clamp(Math.max(cu*1.28,pt*1.3)-i*0.105,0,1);
      // 山の重さが抜けてから、親指、小指、薬指…と順に指先を浮かす。
      const up=lift(i+1),len=lerp(L,L*0.44,tuck)+(index?pt*17:0);
      finger(x,y-5*up,i===0?11.5:13,len*(1-.35*up),a*(1-tuck)*(1-pt+up),tuck+.6*up,0.03);
    });
    solid(ctx,q=>blob(q,[[-46,-24],[-28,-44],[28,-45],[45,-20],[45,18],[24,35],[-26,36],[-48,18]]),
      sk,[-48,-46,96,84],{hi:0.42,lo:0.28});
    for(let i=0;i<4;i++){
      const x=-32+i*21,y=14+(i===0||i===3?-5:1);
      dot(ctx,x,y,8,5.5,css(mix(sk,[253,210,137],0.31)),0.18);
      dot(ctx,x-3,y+7,2,1.5,css(skd,0.41));
    }
    dot(ctx,-3,-33,34,11,css(pal(g,MOSS)));dot(ctx,19,-26,18,8,css(pal(g,MOSS)),0.4);
    for(let j=0;j<4;j++) dot(ctx,-20+j*11,-33+(j%2)*4,6,3,css(pal(g,[196,196,84])),0.6);
    ctx.restore();
  }
  function shoulder(g, h) { return [g.x + h.side * 300 * g.scale, g.y + 190 * g.scale]; }
  function elbow(g,h) {
    const S=shoulder(g,h), d=(h.x-S[0])*h.side;
    // 道の方へ伸ばす腕は両目の下を通す。空では肘を曲げ、下から受け止める。
    const x=S[0]+h.side*clamp(149+d*0.55,-40,279);
    const y=lerp(g.y-25,g.y+65,clamp((h.y-100)/170,0,1));
    return [x,y];
  }
  function limb(ctx, g, a, b, w1, w2, base) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang);
    solid(ctx, c => { c.beginPath(); c.arc(0, 0, w1 / 2, Math.PI / 2, Math.PI * 1.5); c.lineTo(L, -w2 / 2); c.arc(L, 0, w2 / 2, -Math.PI / 2, Math.PI / 2); c.closePath(); }, base, [-w1 / 2, -w1 / 2, L + w1, w1], { hi: 0.2, lo: 0.32 });
    ctx.fillStyle = css(pal(g, MOSS), 0.9); for (let i = 0; i < 3; i++) { E(ctx, L * (0.12 + i * 0.26), -w1 * 0.3 * (Math.cos(ang) > 0 ? 1 : -1), 26, 10); ctx.fill(); }
    ctx.restore();
  }

  function drawBack(ctx, g, t) {
    if (g.hidden) return;
    g.hands.forEach(h => { if (h.busy || h.reach < (g.noRest ? 0.3 : 0.03)) return; const S = shoulder(g, h), e = elbow(g, h), k = h.reach; limb(ctx, g, S, [lerp(S[0], e[0], k), lerp(S[1], e[1], k)], 104 * g.scale, 92 * g.scale, pal(g, SK)); });
    const v = g.vis; ctx.save();
    ctx.translate(g.x + (g.strain > 0.1 && !g.reduce ? Math.sin(t * 37) * 2.4 * g.strain : 0), g.y - 10 + g.shift + Math.sin(t * 1.15) * (3 + 2 * (1-g.awake)) + g.bob - v.sky * 46);
    const gs = g.scale * (1 + (g.grow || 0) * 0.16); ctx.scale(gs, gs); ctx.rotate(g.tilt * 0.09);
    if (v.light > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(0, -10, 60, 0, -10, 400); q.addColorStop(0, `rgba(255,214,130,${0.42 * v.light})`); q.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = q; E(ctx, 0, -10, 400, 400); ctx.fill(); ctx.restore(); }
    head(ctx, g, t); ctx.restore();
  }
  // 丘のふちにかけた指
  function restFingers(ctx, g, h, t, ridge) {
    const k = 1 - clamp(h.reach * 3, 0, 1); if (k < 0.02) return;
    const x=g.x+h.side*318*g.scale, y=ridge(x)+(1-k)*40+(g.shift>40?g.shift:0);
    ctx.save();ctx.translate(x,y);ctx.scale(h.side*g.scale,g.scale);
    const sk=pal(g,SK),skd=pal(g,SKD);
    dot(ctx,0,14,81,16,'#29232c44');
    // 指を掛け直す息遣い。左右がそろいすぎないように。
    const squeeze=Math.pow(Math.max(0,Math.sin(t*1.3+h.side)),8);
    const tap=g.tap?Math.max(0,Math.sin(t*7.33+h.side))*8*g.tap:0;
    [[-51,6,0.16],[-18,0,0.05],[15,1,-0.05],[46,9,-0.16]].forEach(([fx,fy,a],i)=>{
      const lift=(i%2?tap:tap*0.4)+(i===0?5:1)*squeeze;
      const r=i===3?14:16.9, len=(i===3?42:54)*k+4;
      ctx.save();ctx.translate(fx,fy-13-lift);ctx.rotate(a);
      solid(ctx,c=>{c.beginPath();c.roundRect(-r,-14,2*r,len,r);},sk,[-r,-14,2*r,len],{hi:0.42,lo:0.42});
      const cy=len-27;
      dot(ctx,-1,cy,r*0.61,6.3,css(mix(sk,[254,232,211],0.44)));
      dot(ctx,-3,cy-2.4,4.8,1.9,'rgba(255,245,222,.6)',-0.21);
      brush(ctx,[[-8,cy-14],[2,cy-12],[8,cy-14]],css(skd,0.43),2.3);
      dot(ctx,-5,cy-20,2,2,css(skd,0.5));
      ctx.restore();
    });
    ctx.restore();
  }
  function drawFront(ctx,g,t) {
    if (g.hidden) return;
    g.hands.forEach(h=>{
      if(h.busy||h.reach<0.03)return;
      const S=shoulder(g,h), e=elbow(g,h), k=h.reach, el=[lerp(S[0],e[0],k),lerp(S[1],e[1],k)];
      const sc=1.16*g.scale/0.92;
      const rx=g.x+h.side*318*g.scale;
      const air=clamp((176-h.y)/74,0,1);
      const near=clamp((370-(h.x-g.x)*h.side)/230,0,1);
      // 月を迎えるときは下からすくい、手のひらを上向きに保ってそっと降ろす。
      const a=h.side*(h.support?2.39:lerp(0.52*near,2.32,air))*k;
      const length=lerp(54,86,h.point)*sc;
      const across=h.side*29*sc*h.point;
      const hx=lerp(rx,h.x+across*Math.cos(a)+length*Math.sin(a),k);
      const hy=lerp(S[1]-70*g.scale,h.y+length*(1-Math.cos(a))+across*Math.sin(a),k)-Math.sin(k*Math.PI)*30+h.press*8;
      const wr=[hx+Math.sin(a)*29*sc,hy-Math.cos(a)*29*sc];
      ctx.save();ctx.globalAlpha=g.noRest?clamp((k-0.28)*6,0,1):clamp((k-0.05)*7,0,1);
      limb(ctx,g,el,wr,92*g.scale,62*g.scale,pal(g,SK));
      ctx.translate(hx,hy);ctx.rotate(a);ctx.scale(sc,sc*(1-h.press*0.08));
      hand(ctx,g,h);ctx.restore();
    });
  }
  function drawRest(ctx, g, t, ridge) { if (!g.hidden && !g.noRest) g.hands.forEach(h => { if(!h.busy)restFingers(ctx, g, h, t, ridge); }); }

  // 小さくなった山のひと（全身）
  function small(ctx, g, x, y, s, t, o) {
    o = o || {}; const sk = pal(g, SK), v = g.vis, dance = o.dance || 0, wk = o.walk ? Math.sin(t * 9) : 0;
    ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t * 3.66)) * 19 * dance); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3.66) * 0.14 * dance + wk * 0.03);
    [-1, 1].forEach(q => solid(ctx, c => E(c, q * 26 + wk * 6 * q, -8 - Math.max(0, q * wk) * 6, 19, 12), mix(sk, pal(g, SKD), 0.3), [-50, -22, 100, 26]));
    const arm = (o.arms || 0) + dance * (0.5 + Math.sin(t * 4.6) * 0.4);
    [-1, 1].forEach(q => {
      const x=q*(o.flying?101:72+arm*6),y=-46-arm*(o.flying?45:74);
      limb(ctx,g,[q*44,-78],[x,y],30,22,sk);
      if(o.flying){
        ctx.save();ctx.translate(x,y);ctx.rotate(-q*(1.32+arm*.32));ctx.scale(.28,.28);
        hand(ctx,g,{side:q,curl:.15,point:0});ctx.restore();
      }
    });
    solid(ctx, c => blob(c, [[-50, -12], [-58, -50], [-42, -94], [0, -106], [42, -94], [58, -50], [50, -12], [0, -4]]), sk, [-58, -106, 116, 104]);
    ctx.fillStyle = css(pal(g, MOSS)); for (let i = 0; i < 9; i++) { E(ctx, -48 + i * 12, -30 + (i % 2) * 7 + Math.abs(i - 4) * -2, 12, 10); ctx.fill(); }
    ctx.save(); ctx.translate(0, -146); ctx.scale(0.36, 0.36); ctx.rotate(Math.sin(t * 2.3 + 0.6) * 0.06 * dance + g.tilt * 0.12); head(ctx, g, t); ctx.restore(); ctx.restore();
  }
  function thumb(ctx, s, x, y, w, h, t) {
    const g = make(); g.vis = root.Art.visOf(s); g.awake = 1; g.lid = s.a.living ? 1 : 0; g.mouth = 'smile'; g.mw = 0.8; g.happy = 0.4; g.lx = 0; g.ly = 0.1;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const k = Math.min(w / 540, h / 470) * (s.size > 3 ? 1.2 : s.size < 3 ? 0.55 : 1); ctx.translate(x + w / 2, y + h * 0.6); ctx.scale(k, k); head(ctx, g, t); ctx.restore();
  }
  root.Giant = { make, update, drawBack, drawFront, drawRest, small, thumb, head, hand, limb, pal, SK, SKD, MOSS, MOSSD };
})(window);
