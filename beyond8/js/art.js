/* 絵：ものの描画。どのものにも、どの性質でも重ね描きできるようにしてある */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

  // ざらっとした絵の具の質感
  let grainCv = null;
  function grain() {
    if (grainCv) return grainCv;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), im = x.createImageData(256, 256), r = rng(77);
    const lo = new Float32Array(33 * 33); for (let i = 0; i < lo.length; i++) lo[i] = r();
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const u = i / 8, v = j / 8, iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv;
      const g = (a, b) => lo[((b % 32) * 33) + (a % 32)];
      const n = lerp(lerp(g(iu, iv), g(iu + 1, iv), fu), lerp(g(iu, iv + 1), g(iu + 1, iv + 1), fu), fv);
      const q = (r() * 0.65 + n * 0.55);
      const k = (j * 256 + i) * 4, d = q > 0.6 ? 255 : 0;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = d; im.data[k + 3] = Math.abs(q - 0.6) * 150;
    }
    x.putImageData(im, 0, 0);
    return (grainCv = c);
  }
  const pats = new WeakMap();
  function grainPat(ctx) { let p = pats.get(ctx); if (!p) { p = ctx.createPattern(grain(), 'repeat'); pats.set(ctx, p); } return p; }

  // 点列をなめらかに閉じる
  function blob(ctx, pts, open) {
    const n = pts.length;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const p0 = pts[open ? Math.max(0, i - 1) : (i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[open ? Math.min(n - 1, i + 2) : (i + 2) % n];
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    if (!open) ctx.closePath();
  }
  const ell = (cx, cy, rx, ry, n, wob) => { const o = []; for (let i = 0; i < n; i++) { const a = Math.PI + i / n * TAU, k = wob ? 1 + (hash(i * 3.1 + wob) - 0.5) * 0.16 : 1; o.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return o; };
  const E = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); };

  /* 立体感のある塗り：上からの光、下の影、紙のざらつき */
  function solid(ctx, pathFn, c, b, o) {
    o = o || {};
    ctx.save();
    pathFn(ctx);
    const g = ctx.createLinearGradient(b[0], b[1], b[0] + b[2] * 0.35, b[1] + b[3]);
    const warm = [255, 244, 214], cool = [58, 48, 92];
    g.addColorStop(0, css(mix(c, warm, o.hi === undefined ? 0.26 : o.hi)));
    g.addColorStop(0.45, css(c));
    g.addColorStop(1, css(mix(c, cool, o.lo === undefined ? 0.3 : o.lo)));
    ctx.fillStyle = g; ctx.fill();
    ctx.clip();
    const opacity=ctx.globalAlpha;
    ctx.globalAlpha *= (o.grain === undefined ? 0.16 : o.grain); ctx.fillStyle = grainPat(ctx);
    ctx.fillRect(b[0] - 10, b[1] - 10, b[2] + 20, b[3] + 20);
    ctx.globalAlpha = opacity;
    if (o.inner) o.inner(ctx);
    ctx.restore();
  }

  // ---- 性質による色の変化 ----
  function tint(v, nat, base) {
    let c = base;
    const ex = k => Math.max(0, v[k] - (nat[k] ? 1 : 0));
    const st = ex('stone'); if (st > 0) { const l = lum(c); c = mix(c, [l * 0.5 + 66, l * 0.5 + 68, l * 0.5 + 76], st * 0.9); }
    const wa = ex('water'); if (wa > 0) c = mix(c, [104, 172, 205], wa * 0.46);
    const pl = ex('plant'); if (pl > 0) c = mix(c, [126, 164, 92], pl * 0.28);
    // 光をまとっても暗い毛並みや装飾の線は残す。
    const li = ex('light'); if (li > 0) c = mix(c, [255, 222, 120], li * (0.13 + 0.49 * clamp((lum(c)-55)/128,0,1)));
    return c;
  }

  // ---- 個々のもの（原点は足もと中央） ----
  const P = {};
  const C = {
    wool: hex('#f4ead6'), woolSh: hex('#d9c6ae'), sheepSkin: hex('#e9b9a0'), dark: hex('#4a3b45'),
    rock: hex('#9a96a0'), moss: hex('#7f9a5e'), pudding: hex('#eab98c'), cloud: hex('#f3f1ea'), cloudFlat: hex('#b9c3d6'),
    moon: hex('#f8e6a4'), moonOff: hex('#6d6d86'), wood: hex('#a77a55'), woodD: hex('#7c5642'), roof: hex('#c0604c'), wall: hex('#efdcb8'),
    leaf: hex('#6f9b55'), leafD: hex('#4c7a4a'), straw: hex('#dcb564'), bread: hex('#d49a5a'), bronze: hex('#8f9a74'), bird: hex('#5a8fb5'),
    river: hex('#5c9fbd'), cliff: hex('#c39a76'), skin: hex('#f3cfae'), ink: hex('#3a2c35'),
  };

  P.sheep = {
    outline: () => ell(4, -46, 52, 34, 14), eye: null, door: [12, -14, 0.9], top: [6, -80], mouth: [-52, -40], bb: [-68, -88, 136, 88],
    draw(ctx, k) {
      const v=k.v, f=v.fluffy, sleep=1-v.living, t=k.t, wave=Math.sin(t*2.5);
      const dark=k.col(hex('#50394b')), hoof=k.col(hex('#332237'));
      const wool=k.col(C.wool), sh=k.col(hex('#d6bba5')), sun=k.col(hex('#fff9ea'));
      const step=k.walk?Math.sin(t*14)*6:v.sky*Math.sin(t*5)*4, dy=sleep*12;
      // 濡れると重い毛をぶるっとふるう。眠ったり石になったりしたら止まる。
      const wet=v.water*v.living*(1-v.stone), chill=wet*Math.pow(Math.max(0,Math.cos(t*2.2)),4);
      ctx.save();ctx.translate(chill*Math.sin(t*42)*2.1,dy+wet*3);
      [-23,-10,21,36].forEach((x,i)=>{
        const off=step*(i%2?1:-1),y=-5-dy-Math.abs(off)*0.45;
        line(ctx,css(dark),8,[[x,-23],[x+off,y]]);
        dab(ctx,x+off-1,y,5.6,4.1,css(hoof),off*0.1);
      });
      ctx.translate(0,wave*0.9);
      const rx=lerp(40,44,f), ry=lerp(22,27,f);
      if (f>0.02) {
        dab(ctx,60,-49+Math.sin(t*6)*3,10*f,8*f,css(sun),-0.47);
        for (let i=0;i<14;i++) {
          const a=i/14*TAU+0.17, x=6+Math.cos(a)*rx,y=-46+Math.sin(a)*ry;
          dab(ctx,x,y+1,15*f,14*f,css(sh));
          dab(ctx,x-1,y-2,14*f,13*f,css(mix(sun,sh,Math.max(0,Math.sin(a))*0.6)));
        }
      }
      solid(ctx,c=>E(c,6,-46,rx,ry),mix(k.col(C.sheepSkin),wool,f),[-43,-78,99,64],{lo:0.15,hi:0.87});
      if (f>0.1) {
        [[-13,-54],[7,-65],[29,-54],[7,-42],[33,-34],[-11,-28]].forEach(([x,y],i)=>{
          dab(ctx,x,y,11*f,9*f,css(sun,0.35));
          line(ctx,css(sh,f*0.74),2.2,[[x-9,y-1],[x-5,y+6],[x+3,y+6],[x+6,y],[x+3,y-4],[x-1,y-2]]);
        });
      }
      // 鈴の飾りは弾むが、ピノをもらうまでは鳴らさない。
      const nod=Math.pow(Math.max(0,Math.cos(t*1.3)),10)*(1-v.sky);
      ctx.save();ctx.translate(-41,-50+sleep*10+nod*8-v.sky*6+wet*6);
      ctx.rotate(sleep*-0.25+Math.sin(t*1.4)*0.09+v.sky*0.16-nod*0.29+chill*Math.sin(t*35)*.15);
      line(ctx,'#b74245',6,[[-10,15],[1,20],[15,8]]);
      dab(ctx,-5+wave*2,23,6,6.7,'#f1ac38');dab(ctx,-7+wave*2,21,2,1.9,'#ffdf8d');
      const flick=Math.pow(Math.max(0,Math.sin(t*2.1)),12);
      [-1,1].forEach(s=>{
        const a=s*(0.13+flick*0.54+wet*.66);
        dab(ctx,-2+s*20,-8+flick*2+wet*5,11.8,6.5,css(dark),a);
        dab(ctx,-2+s*22,-6.5+flick*2+wet*5,6.6,2.5,'#d09788',a);
      });
      solid(ctx,c=>E(c,-2,1,18.5,20.4,0.15),dark,[-21,-21,39,43],{lo:0.16,hi:0.35});
      if(f>0.02) [[0,-17,9],[-10,-14,7],[10,-14,8]].forEach(([x,y,r])=>dab(ctx,x,y,r*f,r*f*0.84,css(sun)));
      eyes(ctx,-5,-1,12.7,5,k,1);
      dab(ctx,-5.7,7,3.2,2.4,'#f7b89b');
      dab(ctx,8,6.4,3.7,1.9,'#bb7472');
      if(wet>.4) line(ctx,'#ffe6cf',1.7,[[-11,14],[-8,11],[-5,13],[-2,11],[0,13]]);
      else if(k.mood==='o') dab(ctx,-5,13,2.4,3,'#ffded1');
      else line(ctx,'#ffdfc9',1.6,[[-10,11],[-6,13],[-2,11]]);
      ctx.restore();ctx.restore();
    },
  };
  // 糸の切れ端と紙帯を残し、羊からほどいた毛だと分かるように。
  P.wool = {
    outline: () => ell(0,-37,41,37,16), eye: [0,-44,20,6], door: [3,-1,.64],
    top: [0,-75], mouth: [1,-32], bb: [-45,-76,90,76],
    draw(c,k) {
      const f=k.v.fluffy;
      line(c,css(k.col(C.wool)),5,[[-3,-13],[-22,-1],[-43,-7],[-54,-1],[-68,-3-k.v.sky*9]]);
      c.save();c.scale(.67+f*.33,.56+f*.44);
      const thread=k.col(hex('#d89a69')), ivory=k.col(hex('#ffefcf'));
      if(f>.04)for(let i=0;i<17;i++){
        const a=TAU*i/17;
        dab(c,Math.cos(a)*36,-37+Math.sin(a)*32,8*f,8*f,css(mix(ivory,thread,.24+.22*Math.sin(a))));
      }
      solid(c,x=>E(x,0,-37,40,37),ivory,[-40,-74,80,74],{lo:.23,inner(x){
        for(let i=0;i<14;i++){
          const d=i*8-58;
          const pts=i<8?[[-43,-74+d],[-17,-37+d],[33,-26+d]]:[[-30,-2+d],[16,-66+d],[36,-78+d]];
          line(x,css(thread,.6),2.6,pts);
          line(x,css(ivory,.9),2.6,pts.map(([a,b])=>[a,b+3]));
        }
      }});
      c.rotate(-.17);
      solid(c,x=>blob(x,[[-34,-44],[5,-37],[45,-46],[45,-27],[6,-18],[-34,-24]]),
        k.col(hex('#409989')),[-34,-46,80,28]);
      line(c,'#b9dfb2',1.6,[[-31,-39],[5,-33],[44,-41]]);
      for(let i=-1;i<=1;i++)dab(c,8+i*10,-26-i*i,3,5,'#fff2bb',i*.63);
      c.restore();
    }
  };
  P.cloud = {
    outline: () => ell(0, -36, 82, 30, 18), eye: [-6, -34, 30, 8], door: [30, -10, 0.9], top: [0, -70], mouth: [-4, -20], bb: [-88, -74, 176, 76],
    draw(ctx, k) {
      const f = k.v.fluffy, c = k.col(mix(C.cloudFlat, C.cloud, f)), sh = k.col(mix(hex('#8f9bb8'), hex('#c3cce0'), f));
      if (f > 0.02) {
        const q = [[-60, -22, 24], [-34, -40, 30], [0, -48, 34], [36, -40, 29], [62, -22, 23], [-20, -20, 28], [22, -20, 28]];
        q.forEach(([x, y, r], i) => { ctx.fillStyle = css(sh); E(ctx, x, y + 5, r * f, r * f * 0.9); ctx.fill(); });
        q.forEach(([x, y, r], i) => {
          const g=ctx.createLinearGradient(x-6,y-r,x+8,y+r);
          g.addColorStop(0,css(mix(c,[255,249,230],0.54)));
          g.addColorStop(0.42,css(c));g.addColorStop(1,css(sh));
          dab(ctx,x,y-2+Math.sin(k.t*1.4+i)*1.7,r*f*0.94,r*f*0.84,g);
        });
        if (k.v.stone>0.01) {
          // 結晶面をつける。ふわふわも残っているので、上面の丸さを保つ。
          ctx.save();ctx.globalAlpha*=k.v.stone*f;
          ctx.fillStyle='#77798d';ctx.beginPath();
          [[-76,-19],[-45,-40],[-30,-30],[-1,-66],[29,-42],[38,-49],[52,-32],[77,-18],[51,-6],[8,-4],[-48,-8]]
            .forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
          ctx.fillStyle='#b5b5c1';ctx.beginPath();ctx.moveTo(-30,-30);ctx.lineTo(-1,-66);
          ctx.lineTo(13,-38);ctx.lineTo(-7,-26);ctx.fill();
          line(ctx,'#5b5367',2.6,[[-57,-22],[-33,-17],[-26,-8]]);
          ctx.restore();
        }
        ctx.save(); ctx.globalAlpha = 0.5 * f; ctx.strokeStyle = css(sh); ctx.lineWidth = 3; ctx.lineCap = 'round';
        [[-30, -36, 12], [10, -44, 14], [40, -30, 10]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 3.4, 5.6); ctx.stroke(); }); ctx.restore();
      }
      if (f < 0.98) { ctx.save(); ctx.globalAlpha = 1 - f; solid(ctx, x => E(x, 0, -34, 80, 17), c, [-80, -52, 160, 36]); ctx.fillStyle = 'rgba(255,255,255,.5)'; E(ctx, -26, -42, 34, 4, -0.05); ctx.fill(); ctx.restore(); }
    },
  };
  const rockPts = [[-64, -6], [-58, -52], [-34, -86], [4, -98], [40, -84], [62, -48], [66, -8], [30, 0], [-30, 0]];
  P.rock = {
    outline: () => rockPts, eye: [-6, -56, 32, 10], door: [6, 0, 1.15], top: [4, -98], mouth: [-4, -34], bb: [-66, -100, 134, 102],
    draw(ctx, k) {
      const st = k.v.stone, w = 1 - st, wob = Math.sin(k.t * 5) * 3 * w;
      const pts = rockPts.map(([x, y]) => [x * (1 + w * 0.04) - wob * (y / 98), y * (1 - w * 0.12) + Math.abs(wob) * 0.6 * (y / 98)]);
      solid(ctx, c => blob(c, pts), k.col(mix(C.pudding, C.rock, st)), [-66, -100, 134, 102], {
        inner(c) {
          c.globalAlpha = st; c.fillStyle = css(k.col(mix(C.rock, [255, 250, 240], 0.32))); c.beginPath(); c.moveTo(-50, -56); c.lineTo(-28, -84); c.lineTo(8, -94); c.lineTo(-6, -64); c.closePath(); c.fill();
          c.fillStyle = css(k.col(mix(C.rock, [60, 52, 88], 0.28))); c.beginPath(); c.moveTo(20, -60); c.lineTo(70, -56); c.lineTo(74, 4); c.lineTo(34, 4); c.closePath(); c.fill();
          c.fillStyle = css(k.col(C.moss)); E(c, -8, -98, 40, 14, -0.06); c.fill(); E(c, 34, -88, 20, 10, 0.4); c.fill();
          c.strokeStyle = css(k.col(hex('#6a6574')), 0.7); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-40, -34); c.lineTo(-20, -28); c.lineTo(-12, -12); c.stroke();
          c.fillStyle=css(k.col(hex('#716879')),0.58);
          c.beginPath();c.moveTo(-70,-18);c.lineTo(8,-5);c.lineTo(69,-19);c.lineTo(68,5);c.lineTo(-68,5);c.fill();
          line(c,css(k.col(hex('#6d6478'))),3.2,[[33,-78],[16,-59],[22,-50],[9,-39]]);
          for(let i=0;i<29;i++) {
            const tint=i%3?'#796f7e':'#d7c7bc';
            dab(c,hash(i+55)*126-63,hash(i+471)*89-93,1.3+hash(i)*2.1,1.4,css(k.col(hex(tint)),0.61),0.4);
          }
          c.globalAlpha = w * 0.8; c.fillStyle = 'rgba(150,84,40,.7)'; E(c, 0, -86, 54, 18); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; E(c, -28, -62, 8, 16, 0.4); c.fill(); c.globalAlpha = 1;
        },
      });
    },
  };
  P.moon = {
    outline: () => ell(0, -58, 57, 57, 18), eye: [-4, -64, 34, 10], door: [4, -6, 1.1], top: [0, -114], mouth: [-4, -40], bb: [-58, -116, 116, 116],
    draw(ctx, k) {
      const c = mix(C.moonOff, C.moon, k.v.light);
      if(k.stage===22){
        // 木の下の指人形と、月に住むうさぎ。灯りを消した時にも月の輪郭は残す。
        const lit=k.v.light, rim=mix(hex('#acadcc'),hex('#fffbce'),lit);
        solid(ctx,x=>E(x,0,-58,56,56),k.col(mix(c,hex('#fff1bf'),lit*.63)),[-56,-114,112,112],{
          hi:.33,lo:.075,grain:.23,inner(x){
            const shade=css(k.col(mix(hex('#443d6b'),hex('#df8936'),lit)));
            const sheen=css(k.col(rim));
            x.save();x.globalAlpha*=.19;
            [[-31,-80,9],[-24,-89,3],[31,-85,5],[35,-75,2],[-30,-29,5],[19,-21,7],
              [-41,-49,3],[38,-42,8],[29,-34,3],[-8,-14,3],[-39,-72,2]].forEach(([u,v,r])=>{
              dab(x,u,v+2,r,r*.93,sheen);dab(x,u,v,r,r*.93,shade);
            });
            x.restore();
            if(lit>.02&&k.v.living<.98){
              x.save();x.globalAlpha*=(1-k.v.living)*lit*(.32+.08*(k.fete||0));
              x.fillStyle=shade;x.beginPath();
              for(const [u,v,a,b,r] of [[-4,-47,15,21,.66],[9,-67,12,11,0],[0,-83,5,14,-.5],
                [10,-85,4.4,14,.09],[11,-51,10,4,-.41],[-22,-47,6,6,0],[-1,-31,15,4,0]]){
                x.moveTo(u,v);x.ellipse(u,v,a,b,r,0,TAU);
              }
              x.fill();x.restore();dab(x,14,-69,2.4,2.4,sheen);
            }
          }
        });
        ctx.lineWidth=3;ctx.strokeStyle=css(k.col(rim));E(ctx,0,-58,55,55);ctx.stroke();
        if(lit>.01&&!k.noFx)for(let i=0;i<3;i++){
          const u=1.9*i+.2,twinkle=k.still?.6:.64+.35*Math.cos(k.t*2+i*4);
          spark(ctx,57*Math.cos(u),-58+57*Math.sin(u),twinkle*1.5,lit);
        }
        return;
      }
      solid(ctx, x => E(x, 0, -58, 56, 56), k.col(c), [-56, -114, 112, 112], {
        lo: 0.16, inner(x) { x.fillStyle = css(k.col(mix(c, hex('#b08a5a'), 0.32)), 0.75);[[-22, -78, 13, 10], [18, -46, 17, 13], [-14, -32, 8, 6], [26, -86, 7, 6], [-38, -52, 6, 7]].forEach(q => { E(x, q[0], q[1], q[2], q[3]); x.fill(); }); },
      });
    },
  };
  P.lantern = {
    outline: () => [[-24, 0], [-14, -44], [-30, -56], [-26, -92], [-8, -112], [8, -112], [26, -92], [30, -56], [14, -44], [24, 0]], eye: [-2, -74, 20, 7], door: [0, 0, 0.8], top: [0, -118], mouth: [0, -56], bb: [-34, -122, 68, 122],
    draw(ctx, k) {
      const st = k.col(mix(C.pudding, hex('#a8a29a'), k.v.stone)), B = [-34, -120, 68, 120];
      solid(ctx, c => { c.beginPath(); c.moveTo(-24, 0); c.lineTo(-18, -10); c.lineTo(-9, -14); c.lineTo(-8, -46); c.lineTo(8, -46); c.lineTo(9, -14); c.lineTo(18, -10); c.lineTo(24, 0); c.closePath(); }, st, B);
      ctx.fillStyle = css(mix(hex('#4b4658'), hex('#ffe08a'), k.v.light)); ctx.fillRect(-19, -88, 38, 34);
      if (k.v.light > 0.05) { const g = ctx.createRadialGradient(0, -70, 1, 0, -70, 20); g.addColorStop(0, `rgba(255,255,230,${k.v.light})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(-19, -88, 38, 34); }
      solid(ctx, c => { c.beginPath(); c.rect(-26, -56, 52, 8); c.rect(-21, -90, 5, 36); c.rect(16, -90, 5, 36); c.rect(-2.5, -90, 5, 36); }, st, B);
      solid(ctx, c => blob(c, [[-36, -88], [-20, -100], [-6, -112], [0, -122], [6, -112], [20, -100], [36, -88], [0, -84]]), st, B);
      const moss=css(k.col(hex('#7e9456')),k.v.stone),rim=css(mix(st,[57,40,69],0.52));
      line(ctx,rim,3,[[-34,-86],[-13,-84],[15,-84],[34,-86]]);
      line(ctx,rim,3,[[-23,-49],[0,-48],[24,-49]]);
      line(ctx,css(mix(st,[255,234,188],0.65)),3,[[-20,-4],[-13,-8],[13,-8],[20,-4]]);
      dab(ctx,-12,-101,11,4,moss,-0.51); dab(ctx,-19,-95,10,3,moss,-0.5);
      dab(ctx,4,-110,8,3.5,moss,0.64);
      dab(ctx,0,-119,6,6,css(st));dab(ctx,-2,-121,3,2,css(mix(st,[255,229,157],0.65)));
      if(k.v.light>0.02) {
        ctx.save();ctx.globalAlpha*=k.v.light;
        const y=Math.sin(k.t*4.4)*1.7;
        [-9,9].forEach(x=>dab(ctx,x,-72+y,5,10+y,'#fffbe6',0.12));
        line(ctx,'#ffcd5e',3.5,[[-20,-55],[0,-54],[20,-55]]);
        ctx.restore();
      }
    },
  };
  P.hut = {
    outline: () => [[-52, 0], [-52, -60], [-66, -66], [-30, -104], [0, -122], [30, -104], [66, -66], [52, -60], [52, 0]], eye: [-2, -76, 34, 9], door: [0, 0, 1], top: [0, -122], mouth: [-2, -50], bb: [-68, -126, 136, 128],
    draw(ctx, k) {
      const h = k.v.house;
      if (h < 0.99) { ctx.save(); ctx.globalAlpha = 1 - h; solid(ctx, c => { c.beginPath(); c.rect(-52, -92, 104, 92); }, k.col(C.wood), [-52, -92, 104, 92]); ctx.strokeStyle = css(k.col(C.woodD)); ctx.lineWidth = 3; [-28, -2, 24].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -90); ctx.lineTo(x + 2, -2); ctx.stroke(); }); ctx.strokeRect(-50, -90, 100, 88); ctx.restore(); }
      if (h > 0.01) {
        ctx.save(); ctx.globalAlpha = h;
        solid(ctx, c => { c.beginPath(); c.rect(26, -118, 14, 34); }, k.col(C.woodD), [26, -118, 14, 34]);
        solid(ctx, c => { c.beginPath(); c.moveTo(-50, 0); c.lineTo(-53, -66); c.lineTo(0, -104); c.lineTo(53, -66); c.lineTo(50, 0); c.closePath(); }, k.col(C.wall), [-53, -104, 106, 104], { lo: 0.2 });
        ctx.strokeStyle = css(k.col(C.wood)); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-49, -2); ctx.lineTo(-51, -62); ctx.moveTo(49, -2); ctx.lineTo(51, -62); ctx.moveTo(-50, -34); ctx.lineTo(-20, -34); ctx.moveTo(22, -34); ctx.lineTo(50, -34); ctx.stroke();
        solid(ctx, c => blob(c, [[-68, -60], [-34, -92], [-4, -124], [4, -124], [34, -92], [68, -60], [56, -56], [0, -96], [-56, -56]]), k.col(C.roof), [-68, -126, 136, 72]);
        ctx.strokeStyle = css(k.col(hex('#8c4238')), 0.6); ctx.lineWidth = 2; [[-44, -72], [-28, -88], [-12, -104], [44, -72], [28, -88], [12, -104]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0.3, 2.6); ctx.stroke(); });
        line(ctx,css(k.col(hex('#873c42'))),4,[[-62,-58],[-9,-98],[1,-101],[15,-93],[60,-58]]);
        line(ctx,css(k.col(hex('#ffbf74'))),3,[[-65,-63],[-12,-113],[0,-122],[13,-113],[62,-66]]);
        line(ctx,css(k.col(C.woodD)),6,[[24,-117],[43,-117]]);
        line(ctx,css(k.col(C.woodD)),5,[[-53,-4],[0,-3],[53,-4]]);
        for(const s of [-1,1]){
          const x=s*33;
          win(ctx,x,-41,9,1,k);
          line(ctx,css(k.col(hex('#6e4b40'))),4,[[x-11,-29],[x+11,-29]]);
          // 窓の下の鉢
          line(ctx,css(k.col(hex('#a95b45'))),7,[[x-8,-21],[x+8,-21]]);
          for(let i=-2;i<=2;i++){
            dab(ctx,x+i*4,-26,3,5,css(k.col(i%2?C.leaf:C.leafD)),i*.44);
            if(i%2)dab(ctx,x+i*4,-30,2.8,3,i===1?'#ffd878':'#ea856c');
          }
        }
        ctx.restore(); door(ctx, 0, 0, 1, h, k);
        win(ctx, 0, -73, 10, h, k); smoke(ctx, 33, -122, k.t, h);
      }
    },
  };
  // 茎、束ねたわら、太い幹。ひとつの羽根形を三つの素材に使う。
  function sprig(c,x,y,r,paint,t) {
    c.save();c.translate(x,y);c.rotate(t);c.scale(r,r);
    c.fillStyle=paint;blob(c,[[0,0],[3,-7],[0,-15],[-3,-7]]);c.fill();
    line(c,'#fff1a590',.95,[[0,0],[0,-9]]); c.restore();
  }
  function spark(c,x,y,size,a) {
    c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha*=a;
    c.fillStyle='#fff9cb';blob(c,[[0,-8],[1,-2],[6,0],[1,2],[0,8],[-1,2],[-6,0],[-1,-2]]);c.fill();c.restore();
  }
  // しずくが葉やわらにたまってから落ちる。袖を振ると、しずくも一緒に踊る。
  function dew(c,k,x,y,phase) {
    if(k.v.water<.02)return;
    const q=(k.still||k.noFx) ? .59 : (k.t*.87+phase)%1;
    const fall=Math.max(0,(q-.62)/.38);
    c.save();c.translate(x,y+fall*fall*(-y-4));
    c.globalAlpha*=k.v.water*(1-fall*.74);
    const s=.68+Math.min(1,q*2)*.36;c.scale(s,s);
    blob(c,[[0,-6],[5,3],[4,8],[0,10],[-5,7],[-5,3]]);
    c.fillStyle='#53bbec';c.fill();c.strokeStyle='#c1eeff';c.lineWidth=1.4;c.stroke();
    dab(c,-2,4,1.6,2.2,'#fff');c.restore();
  }
  function danceFace(c,k,gap,r) {
    c.save(); c.globalAlpha*=k.v.living;
    eyes(c,0,0,gap,r,k,1);
    if(k.v.sound<.25)line(c,'#632c39',2,[[ -4,r+2],[0,r+4],[4,r+2]]);
    else dab(c,0,r+3,r*.64,r*(.53+Math.sin(k.t*7.33)*.2),'#7b3436');
    for(const d of [-1,1])dab(c,(gap/2+r*.9)*d,r*.95,r*.7,r*.38,'#ff8b69b0');
    c.restore();
  }
  P.flower = {
    outline: () => [[-22,0],[-24,-24],[-10,-40],[-26,-62],[-8,-88],[14,-86],[26,-62],[10,-40],[24,-22],[20,0]],
    eye: [0,-62,14,5.5], face:true, door: [0,0,.62], top: [0,-88], mouth: [0,-52], bb: [-30,-90,60,90],
    draw(c,k) {
      const p=k.v.plant, m=k.v.living, move=k.still?0:1;
        const sway=Math.sin(k.t*1.5)*.08+Math.sin(k.t*7.33)*m*.23;
      const stem=css(k.col(mix(C.woodD,C.leafD,p)));
      c.save(); c.rotate(sway*move); c.lineCap='round';
      line(c,stem,7,[[0,0],[-2,-26],[0,-56]]);
      line(c,'#d5e56388',2,[[-2,-5],[-4,-26],[0,-56]]);
      for(const d of [-1,1]) {
          if(p>.01)sprig(c,0,-15+d*3,1.94*p,css(k.col(d>0?C.leaf:hex('#479877'))),d*(.97+m*.48*move*Math.cos(7.33*k.t)));
      }
        dew(c,k,18*p,-41,.23);
        dew(c,k,-16*p,-25,.62);
      c.translate(0,-60+(k.droop||0)*22);c.rotate(-sway*1.6*move);
      if(p>.01)for(let i=0;i<9;i++){
        const a=i/9*TAU+.34;
        c.save(); c.rotate(a);c.scale(p,p);
        dab(c,0,-18,10,13,css(k.col(hex(i%2?'#f46c7b':'#dc4969'))));
        dab(c,-.8,-18,8,10,css(k.col(hex(i%2?'#ff9d85':'#fc8196'))));
        dab(c,-2,-23,2,3,'#ffe3a980',.2);
        c.restore();
      }
      solid(c,q=>E(q,0,0,16,16),k.col(mix(C.woodD,hex('#ffc43c'),p)),[-16,-16,32,32]);
      for(let j=0;j<10;j++)dab(c,13*Math.cos(.628*j),13*Math.sin(.628*j),1.3,1.3,'#a851375e');
      if(m>.01)danceFace(c,k,12,5);
      c.restore();
    }
  };
  P.tree = {
    outline: () => [[-16,0],[-16,-62],[-66,-76],[-84,-118],[-60,-166],[-14,-202],[34,-196],[74,-156],[86,-112],[62,-74],[18,-62],[18,0]],
    eye:[0,-118,44,11],face:true,door:[1,0,.8],top:[0,-204],mouth:[0,-90],bb:[-90,-208,180,208],
    draw(c,k) {
      const p=k.v.plant, m=k.v.living, lit=k.v.light, roots=(1-m)*(1-k.v.sky);
      const bark=css(k.col(C.woodD));
      if(roots>.01){
        c.save();c.globalAlpha*=roots;
        for(const d of [-1,1]){
          const pts=[[d*9,-27],[d*21,-12],[d*37,-11],[d*47,-5]];
          line(c,bark,10,pts);line(c,'#c68d4e',3,pts);
          line(c,bark,6,[[d*19,-17],[d*19,-8],[d*31,-2]]);
          line(c,bark,5,[[d*32,-11],[d*38,-4]]);
        }
        c.restore();
      }
      solid(c,x=>blob(x,[[-20,0],[-14,-18],[-13,-70],[-38,-108],[-35,-116],[-5,-87],[4,-138],[14,-141],[13,-86],[33,-108],[40,-102],[18,-62],[14,-20],[20,0]]),
        k.col(hex('#975b41')),[-32,-130,70,130]);
      line(c,'#633c395c',3,[[-1,-8],[-4,-39],[1,-75],[7,-125]]);
      line(c,'#ffcf7766',2.5,[[-12,-4],[-9,-33],[-11,-67]]);
      if(p>.02){
        c.save();c.translate(0,-60);c.scale(p,p);c.translate(0,60);c.globalAlpha*=Math.min(1,p*2);
        const canopy=[[-51,-104,39],[48,-106,39],[1,-89,44],[-35,-142,41],[37,-144,41],[2,-170,38],[1,-125,48]];
        canopy.forEach(([x,y,r])=>dab(c,x,y+5,r,r*.86,css(k.col(hex('#35614a')))));
        canopy.forEach(([x,y,r],i)=>{
          const a=k.still?0:Math.sin(k.t*1.2+i)*1.7;
          const leaf=k.col(mix(hex(i>2?'#76a755':'#468451'),hex('#f4b42a'),lit*.54));
          solid(c,q=>E(q,x+a,y,r*.94,r*.82),leaf,[x-r,y-r,r*2,r*2],{hi:.27,lo:.35});
          for(let j=0;j<8;j++){
            const n=i*11+j,u=x+(hash(n+28)-.5)*r*1.39+a,v=y-r*.54+hash(n)*r*.94;
            const light=hash(n+5);
            dab(c,u,v,3+2*hash(n+38),2.6,css(mix(leaf,light>.5?[255,244,157]:[26,92,59],.48)),hash(n+88)*2-1.2);
          }
        });
        // 枝の先の小さな灯りは、足を引っ込めても木に残る。
        if(lit>.01)for(const [i,[x,y]] of [[-59,-108],[-42,-153],[-5,-180],[40,-146],[62,-112],[8,-80],[-14,-138]].entries()){
          const b=lit*(.87+Math.sin(k.t*2+i)*.13);
          dab(c,x,y,13,13,css([255,231,83],b*.35));
          dab(c,x,y,6,6,css([255,255,171],b));
          spark(c,x,y,1.45,b);
        }
        c.restore();
      }
        if(lit>.01&&p<.98)for(const [x,y] of [[-36,-113],[8,-136],[34,-106]]){
          const strength=lit*(1-p);
          dab(c,x,y,10,10,css([255,239,113],strength*.60));
          spark(c,x,y,1.45,strength);
        }
        for(const d of [-1,1])dew(c,k,50*p*d,-58-11*p,d*.24+.37);
        if(m>.02){c.save();c.translate(1,-58-55*p);danceFace(c,k,12+24*p,5+6*p);c.restore();}
    }
  };
  P.scare = {
    outline: () => [[-8,0],[-10,-34],[-26,-46],[-46,-78],[-44,-88],[-16,-84],[-20,-108],[-8,-128],[10,-128],[20,-108],[16,-84],[44,-88],[46,-78],[26,-46],[10,-34],[8,0]],
    eye:[0,-103,16,5.5],face:true,door:[0,-22,.7],top:[0,-130],mouth:[0,-92],bb:[-52,-140,104,140],
    draw(c,k) {
        const p=k.v.plant,m=k.v.living, ph=k.still?0:Math.sin(k.t*7.33);
      const coat=k.col(hex('#367dad')), edge=css(k.col(hex('#203f6c'))), kerchief=css(k.col(hex('#d94f38')));
      if(m<.98){
        c.save();c.globalAlpha*=1-m;
        line(c,css(k.col(hex('#603f37'))),10,[[0,0],[0,-83]]);
        line(c,'#ecab6d',2,[[-2,-4],[-2,-42]]);c.restore();
      }
      c.save();c.translate(0,-73);c.rotate(k.still?0:m*ph*.085+.025*Math.sin(k.t*2.5));c.translate(0,73);
      // 同じ麦わらを帽子、手、裾で反復。支柱だけの時は真っ直ぐな袖。
      for(const d of [-1,1]){
        c.save();c.translate(13*d,-79);c.scale(d,1);
        c.rotate(-m*(.34+.62*ph*d));
        line(c,edge,17,[[0,0],[29,1]]);
        line(c,css(coat),14,[[0,-2],[29,-1]]);
        line(c,'#f2da8f',3,[[23,-8],[23,7]]);
        if(p>.02)for(let j=0;j<6;j++){
          const pts=[[33,j*2-6],[34+(13+hash(j)*7)*p,(j-2.5)*5*p]];
          line(c,css(k.col(j%2?C.straw:hex('#ffde74'))),3.7,pts);
        }
          line(c,'#9c4936',4,[[33,-6],[33,6]]); c.restore();
          const tilt=m*(.34+.62*ph*d);
          dew(c,k,d*(13+(28+p*14)*Math.cos(tilt)),-72-(28+p*14)*Math.sin(tilt),.37+d*.23);
      }
      if(p>.02)for(let j=0;j<13;j++)line(c,css(k.col(j%2?C.straw:hex('#ffde74'))),3.6,
        [[(j-6)*3.4,-40],[(j-6)*4.1,-36+(10+hash(j)*9)*p]]);
      solid(c,q=>blob(q,[[-23,-35],[-18,-71],[-21,-84],[1,-91],[21,-84],[18,-72],[23,-35],[0,-31]]),coat,[-24,-90,48,60]);
      line(c,edge,3.8,[[-21,-35],[-4,-32],[22,-35]]);
      for(let j=0;j<3;j++)dab(c,-4,-63+j*9,2.1,2.5,'#fff1be');
      c.save();c.translate(10,-48);c.rotate(-.19);c.fillStyle='#efab44';c.fillRect(-7,-7,14,14);
      line(c,edge,1.5,[[-4,-8],[-4,-5]]);line(c,edge,1.5,[[2,-8],[2,-5]]);c.restore();
        const flap=k.still?0:5*Math.sin(4*k.t);
      c.fillStyle=kerchief;blob(c,[[-8,-81],[1,-69],[22,-68],[32,-65+flap],[22,-79],[4,-84]]);c.fill();
      line(c,kerchief,8,[[-16,-86],[1,-79],[16,-86]]);
      line(c,'#ffe8ae',2,[[-12,-86],[0,-81],[14,-86]]);
      c.translate(0,-103);c.rotate(-.09*m*ph);
      solid(c,q=>E(q,0,0,20,19),k.col(mix(C.wall,hex('#edbe74'),.52*p)),[-20,-19,40,38]);
      for(const d of [-1,1]){
        if(p>.01)for(let j=0;j<4;j++)sprig(c,d*(15+j),-14,1.3*p,css(k.col(j%2?C.straw:hex('#ffdf89'))),d*(1.8+j*.25));
        if(m<.5)for(const a of [-1,1])line(c,'#623b2d',2.6,[[d*8-3,-1-3*a],[d*8+3,-1+3*a]]);
        dab(c,d*14,6,3,2.4,'#ec9169');
      }
      if(m>.1)danceFace(c,k,16,5.9);
      else line(c,'#985645',1.7,[[-6,8],[1,10],[6,8]]);
      c.rotate(.085);
      solid(c,q=>blob(q,[[-20,-13],[-10,-34],[10,-32],[21,-13]]),k.col(C.straw),[-22,-36,44,24]);
      line(c,kerchief,5,[[-17,-19],[0,-17],[16,-19]]);
      solid(c,q=>E(q,1,-13,33,5),k.col(hex('#dfa444')),[-33,-18,66,10]);
      if(p>.02)for(let j=0;j<3;j++)sprig(c,12,-17,1.25*p,'#ffe391',.55+.29*j);
      c.restore();
    }
  };
  P.bread = {
    outline: () => [[-46,-4],[-46,-26],[-28,-46],[4,-50],[32,-42],[47,-22],[46,-3],[0,0]],
    eye:[0,-23,26,7],door:[2,0,.6],top:[2,-54],mouth:[0,-10],bb:[-48,-60,96,60],
    draw(c,k) {
      // ガトが残っていてもムルを加えれば食べられる。切れ目が開き、湯気が戻る。
      const st=k.v.stone*(1-k.v.fluffy), soft=1-st;
      const crust=k.col(mix(hex('#e89836'),hex('#89756a'),st));
      const incision=css(k.col(mix(hex('#fff1c2'),hex('#584a4b'),st)));
      const top=-50-13*soft;
      solid(c,q=>blob(q,[[-43,-5],[-46,-27],[-31,top+8],[1,top],[34,top+9],[47,-22],[43,-5],[0,0]]),
        crust,[-48,top,96,-top],{hi:.39,lo:.51,inner(q){
          dab(q,-22,top+6,50,18,'#fff2b728',-.28);
          line(q,'#512d3c4d',7,[[-47,-14],[-16,-8],[18,-9],[48,-15]]);
          for(const j of [-1,0,1]){
            const x=23*j,y=top+7*Math.abs(j);
            line(q,'#6d422fa0',7,[[x-8,y],[x,y+8],[x+5,y+17]]);
            dab(q,x-3,y+6,3.4+soft*1.6,12,incision,-.68);
            line(q,'#ffdf9788',2,[[x-11,y+6],[x-6,y+12],[x-1,y+18]]);
          }
          for(let i=0;i<10;i++){
            const x=-36+hash(i)*73,y=top+17+hash(i+8)*17;
            dab(q,x,y,1.3,2.1,'#ffebad9c',hash(i+4)*2-1);
          }
          if(st>.02){
            q.globalAlpha*=st;
            line(q,'#4c4052b0',2,[[-40,-35],[-31,-22],[-34,-17],[-26,-5]]);
            line(q,'#4c4052b0',2,[[42,-30],[29,-20],[31,-9]]);
          }
        }});
      if(soft>.2&&!k.noFx)for(const d of [-1,1])smoke(c,d*14,top+4,k.still?.6:k.t+d*.4+.4,soft);
    }
  };
  P.bell = {
    outline: () => [[-36,-6],[-30,-20],[-24,-56],[-8,-74],[8,-74],[24,-56],[30,-20],[36,-6],[0,-2]],
    eye:[0,-42,20,7],door:[0,-4,.62],top:[0,-80],mouth:[0,-28],bb:[-38,-86,76,86],
    draw(c,k) {
      const st=k.v.stone, padded=k.v.fluffy, ring=k.v.sound, clear=st*(1-padded);
      const gold=k.col(mix(C.pudding,hex('#ebb445'),st)), copper=k.col(mix(hex('#ce877b'),hex('#a45c29'),st));
      const beat=k.still?0:Math.sin(k.t*7)*ring;
      c.save();c.translate(0,-80);c.rotate(beat*(.04+.19*clear));c.translate(0,80);
      c.strokeStyle=css(copper);c.lineWidth=5;E(c,0,-79,6,7);c.stroke();
      c.strokeStyle='#ffeeaf';c.lineWidth=1.8;c.beginPath();c.arc(0,-79,7,Math.PI,Math.PI*1.6);c.stroke();
      solid(c,q=>blob(q,[[-37,-7],[-29,-22],[-23,-54],[-12,-69],[0,-73],[12,-69],[23,-54],[29,-22],[37,-7],[0,-12]]),
        gold,[-38,-74,76,74],{hi:.5,lo:.56,inner(q){
          line(q,'#80321e50',13,[[4,-74],[15,-55],[23,-14]]);
          line(q,'#fff3b480',8,[[-6,-66],[-12,-54],[-17,-26]]);
          line(q,css(copper),3,[[-28,-54],[0,-59],[28,-54]]);
          line(q,'#fff3aa',2,[[-28,-51],[0,-56],[28,-51]]);
          line(q,css(copper),10,[[-36,-18],[0,-24],[36,-18]]);
          line(q,css(k.col(hex('#317972'))),6,[[-36,-18],[0,-24],[36,-18]]);
          for(let j=-3;j<=3;j++)dab(q,j*9,-24+j*j*.44,1.85,2.2,'#ffc962');
          if(k.v.living<.4&&k.v.sound<.3)spark(q,0,-41,1.25,.82);
        }});
      dab(c,0,-8,37,6,css(copper));
      dab(c,0,-7,32,4.2,'#58343d');
      line(c,'#ffdc81',3,[[-36,-10],[-18,-14],[11,-15],[36,-10]]);
      const x=-beat*(7+clear*14);
      solid(c,q=>E(q,x,-5,7,8),k.col(hex('#ca7532')),[x-7,-13,14,16]);
      dab(c,x-2,-8,2,2,'#ffe294');
      if(padded>.01)for(let j=-1;j<=1;j++)dab(c,x+j*7,-4-j*j*2,8*padded,9*padded,'#f6ebdc');
      c.restore();
      if(ring>.1&&clear>.1&&!k.noFx)for(const d of [-1,1]){
        c.save();c.scale(d,1);c.globalAlpha*=ring*clear;
        for(let i=0;i<2;i++){
          const r=44+i*7+d*beat*6;
          line(c,i?'#ffd876':'#fff4c4',3-i,[[r-5,-59],[r+2,-43],[r,-28]]);
        }
        spark(c,44,-68,1+d*beat*.3,.96); c.restore();
      }
    }
  };
  P.bird = {
    outline: () => ell(2, -24, 27, 19, 12), eye: null, door: [4, -6, 0.42], top: [0, -44], mouth: [-30, -28], bb: [-38, -48, 78, 48],
    draw(ctx, k) {
      const c = k.col(C.bird), fly = k.v.sky * (k.v.living), wing = fly > 0.3 ? Math.sin(k.t * 9) : 0.2;
      ctx.fillStyle = css(mix(c, [40, 40, 90], 0.3)); ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(44, -36); ctx.lineTo(42, -22); ctx.closePath(); ctx.fill();
      if (fly < 0.4 && k.v.living > 0.5) { ctx.strokeStyle = css(k.col(hex('#d48a3a'))); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(-2, 0); ctx.moveTo(8, -8); ctx.lineTo(8, 0); ctx.stroke(); }
      solid(ctx, q => E(q, 0, -24, 27, 19, 0.05), c, [-28, -44, 56, 40]);
      ctx.fillStyle = css(k.col(hex('#f3e4c8'))); E(ctx, -6, -16, 17, 10, 0.2); ctx.fill();
      ctx.fillStyle = css(k.col(hex('#e8a13f'))); const op = k.v.sound > 0.4 ? 3 + Math.abs(Math.sin(k.t * 8)) * 6 : 0; ctx.beginPath(); ctx.moveTo(-24, -34); ctx.lineTo(-41, -30 - op * 0.4); ctx.lineTo(-25, -27); ctx.closePath(); ctx.fill(); if (op) { ctx.beginPath(); ctx.moveTo(-24, -29); ctx.lineTo(-38, -25 + op * 0.5); ctx.lineTo(-24, -23); ctx.closePath(); ctx.fill(); }
      eyes(ctx, -14, -32, 0, 4.6, k, 1);
      ctx.save(); ctx.translate(6, -28); ctx.scale(1, wing); ctx.fillStyle = css(mix(c, [30, 30, 90], 0.25)); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(4, -34, 26, -30); ctx.quadraticCurveTo(22, -6, 8, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    },
  };
  P.boat = {
    outline: () => [[-74, -34], [-50, -4], [50, -4], [74, -34], [30, -36], [26, -82], [-26, -82], [-30, -36]], eye: [-46, -22, 0, 6], door: [0, -12, 0.75], top: [0, -88], mouth: [-46, -10], bb: [-76, -92, 152, 92],
    draw(ctx, k) {
      const h = k.v.house, bob = k.v.water > 0.5 ? Math.sin(k.t * 1.6) * 0.03 : 0; ctx.save(); ctx.rotate(bob);
      if (h > 0.02) { ctx.save(); ctx.globalAlpha = h; solid(ctx, c => { c.beginPath(); c.rect(-28, -70, 56, 44); }, k.col(C.wall), [-28, -70, 56, 44]); solid(ctx, c => blob(c, [[-38, -66], [-20, -84], [20, -84], [38, -66], [0, -72]]), k.col(hex('#5f8f8a')), [-38, -88, 76, 24]); ctx.restore(); win(ctx, -12, -50, 7, h, k); win(ctx, 12, -50, 7, h, k); }
      solid(ctx, c => { c.beginPath(); c.moveTo(-76, -38); c.quadraticCurveTo(-60, -2, -40, -2); c.lineTo(40, -2); c.quadraticCurveTo(60, -2, 76, -38); c.quadraticCurveTo(0, -24, -76, -38); c.closePath(); }, k.col(C.wood), [-76, -38, 152, 38]);
      ctx.strokeStyle = css(k.col(C.woodD)); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-64, -20); ctx.quadraticCurveTo(0, -8, 64, -20); ctx.stroke(); ctx.restore();
      if (k.v.water > 0.4) { ctx.strokeStyle = 'rgba(190,226,238,.9)'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = -5; i <= 5; i++) ctx.lineTo(i * 15, -2 + Math.sin(i * 1.7 + k.t * 3) * 3); ctx.stroke(); }
    },
  };
  P.snail = {
    outline: () => [[-54, -6], [-40, -24], [-18, -40], [-6, -74], [22, -82], [46, -62], [50, -26], [40, -4]], eye: null, door: [22, -8, 0.62], top: [20, -84], mouth: [-46, -26], bb: [-60, -86, 116, 86],
    draw(ctx, k) {
      const h=k.v.house,a=k.v.living,m=k.v.sound*a, bob=Math.sin(k.t*7.33);
      const wiggle=a*Math.sin(k.t*2.23)*(1-k.v.stone), body=k.col(hex('#ffc475'));
      solid(ctx,c=>blob(c,[[-54,-32],[-57,-13],[-50,-3],[-15,0],[34,-.5],[60,-5],[36,-15],
        [-13,-15],[-28,-19],[-35,-34]]),body,[-60,-42,124,42]);
      line(ctx,'#ffedbd',3,[[-50,-10],[-29,-6],[2,-7],[40,-6]]);
      for(let i=0;i<5;i++)dab(ctx,i*8-26,-12+(i%2)*3,2.2,1.7,'#cc7347');
      ctx.save();ctx.translate(-44+wiggle*2,-31+6*(1-a)+wiggle*2-4*m);
      ctx.rotate(wiggle*.13+m*.12*bob);
      for(const s of [-1,1]){
        const x=12*s+wiggle*2,y=-6-a*(19+s*wiggle*3+m*bob*4);
        line(ctx,css(body),6,[[s*7,-6],[x,y]]);
        dab(ctx,x,y,9,9,css(body));
        if(a>.4)eyes(ctx,x-1,y,0,7,k,1);
        else line(ctx,css(C.ink),1.8,[[x-3,y],[x,y+2],[x+3,y]]);
      }
      solid(ctx,c=>E(c,0,0,18,15),body,[-18,-15,36,30],{hi:.46,lo:.08});
      dab(ctx,-13,-2,4,2.8,'#e98368');
      dab(ctx,10,-2,4.4,2.8,'#e98368');
      if(m>.2||k.mood==='o'){
        dab(ctx,-3,2,4,4+m*bob*2,'#732f36');
        dab(ctx,-3,4+m*bob,3,1.6,'#ff8d7b');
      } else line(ctx,'#783839',2,[[-8,-1],[-5,2],[-1,2],[3,-1]]);
      ctx.restore();
      // 殻には小屋と同じ丸い扉。大きくなると旅の荷物も載る。
      if(h>.02){
        ctx.save();ctx.translate(18,-9);ctx.scale(h,h);
        ctx.rotate(.025*wiggle+.04*m*bob);
        const shadow=k.col(hex('#913f45')), glaze=k.col(hex('#ffca70'));
        solid(ctx,c=>E(c,0,-34,37,39),k.col(hex('#de5943')),[-37,-73,74,78],
          {hi:.58,lo:.58,inner(c){
            for(let i=0;i<17;i++) {
              const a=i*TAU/17;
              dab(c,34*Math.cos(a),-34+35*Math.sin(a),7,3,css(glaze,.5),a);
            }
            const coil=[];
            for(let i=0;i<70;i++){
              const q=i*.168,r=32-i*.43;
              coil.push([Math.sin(q)*r,-37+Math.cos(q)*r]);
            }
            line(c,css(shadow),7,coil);
            line(c,css(glaze),4,coil.map(([x,y])=>[x-2,y-2]));
            dab(c,-19,-57,10,3,'#fff3c295',-.63);
          }});
        door(ctx,3,4,.54,1,k);
        if(k.baggage>.03) {
          ctx.save();ctx.translate(0,-70);ctx.scale(k.baggage,k.baggage);
          line(ctx,'#633443',4,[[-24,-1],[0,1],[23,-1]]);
          solid(ctx,c=>blob(c,[[-18,-3],[-18,-19],[17,-19],[18,-4]]),
            k.col(hex('#308d80')),[-20,-21,40,20]);
          line(ctx,'#edbc7e',2.5,[[-17,-11],[0,-9],[18,-11]]);
          line(ctx,'#b9563c',10,[[-19,-23],[1,-24],[20,-23]]);
          for(const s of [-1,1])line(ctx,'#ffe6ac',3,[[s*11,-25],[s*11,-4]]);
          dab(ctx,0,-11,3,2.8,'#ffcd6e');
          ctx.restore();
        }
        ctx.restore();
      }
    },
  };
  P.fish = {
    outline: () => ell(-4, -28, 36, 21, 12), eye: null, door: [4, -10, 0.42], top: [-2, -50], mouth: [-38, -24], bb: [-46, -54, 98, 54],
    draw(ctx, k) {
      const c = k.col(hex('#e58a5c')), w = Math.sin(k.t * (k.v.living > 0.5 ? 6 : 0)) * 0.22; ctx.save(); ctx.rotate(k.v.water > 0.5 ? Math.sin(k.t * 2) * 0.06 : 0.05);
      ctx.save(); ctx.translate(28, -28); ctx.rotate(w); ctx.fillStyle = css(mix(c, [120, 40, 60], 0.25)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -20, 26, -20); ctx.quadraticCurveTo(18, 0, 26, 18); ctx.quadraticCurveTo(12, 14, 0, 4); ctx.fill(); ctx.restore();
      ctx.fillStyle = css(mix(c, [120, 40, 60], 0.2)); ctx.beginPath(); ctx.moveTo(-14, -46); ctx.quadraticCurveTo(4, -62, 16, -44); ctx.fill();
      solid(ctx, q => E(q, -4, -28, 36, 21), c, [-40, -50, 74, 44]);
      ctx.strokeStyle = css(mix(c, [255, 240, 210], 0.5), 0.9); ctx.lineWidth = 2.4; [[2, -34], [12, -26], [2, -20], [18, -34]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, -1.2, 1.2); ctx.stroke(); });
      eyes(ctx, -24, -32, 0, 5.4, k, 1); ctx.restore();
    },
  };

  // ---- 地形のもの ----
  P.river = {
    outline: () => [[-150, -4], [-132, -12], [-60, -14], [40, -13], [132, -12], [150, -4], [158, 26], [150, 62], [60, 68], [-60, 68], [-150, 62], [-158, 26]], eye: [-40, 14, 60, 12], door: [30, 48, 1], top: [0, -14], mouth: [-40, 38], bb: [-160, -16, 320, 86], big: 1.2,
    draw(ctx, k) {
      const w = k.v.water, up = k.flood || 0;
      // 空へ浮いたら両岸から離れて水のかたまりになる。
      const end=84+(k.tail||0)*(1-k.v.sky);
      ctx.save();
      const bed = [[-154,2],[-109,-12],[-54,-18],[-16,-12],[41,-20],[115,-13],[152,1],
        [178,28],[167,57],[204,end],[0,end+17],[-193,end],[-176,57],[-185,24]];
      solid(ctx,c=>blob(c,bed),k.col(mix(hex('#d9a579'),hex('#716965'),w)),[-192,-20,384,end+20],{
        lo:.36,inner(c){
          for(let i=0;i<37;i++){
            const x=hash(5+i)*354-177,y=hash(i)*end;
            dab(c,x,y,3+11*hash(47+i),2+4*hash(12+i),'#48375548',-.18);
            dab(c,x-1,y-2,2+10*hash(47+i),1+4*hash(12+i),'#fff1bc85',-.18);
          }
          // 水が引くと川底で見つかる長靴。
          if(w<.7){
            c.save();c.translate(40,31);c.rotate(-.29);c.globalAlpha*=1-w;
            solid(c,x=>blob(x,[[-7,-16],[9,-16],[11,-1],[23,7],[19,13],[-7,11]]),
              k.col(hex('#ad4a3b')),[-8,-16,32,31]);
            line(c,'#ffcf61',4,[[-8,-13],[9,-13]]);
            line(c,'#583545',4,[[-8,11],[6,13],[23,12]]);
            c.restore();
          }
        }
      });
      const s = Math.max(0.001, w); ctx.translate(0, (1 - w) * 40); ctx.scale(lerp(0.85, 1, up) * lerp(0.4, 1, s), s);
      const top = 5 - up * 19, pts = [[-152,top+11],[-100,top+Math.sin(k.t*1.4)*3],
        [-41,top+3],[14,top-2],[100,top+Math.cos(k.t*1.3)*3],[151,top+11],[169,32],
        [157,63],[195,end],[0,end+10],[-180,end],[-164,65],[-179,33]];
      if (w > 0.02) solid(ctx, c => blob(c, pts), k.col(mix(hex('#43b6b3'), hex('#3972a3'), up)), [-180, -20, 360, end+27], {
        lo: 0.34, inner(c) {
            line(c,'#c1fff5ac',9,[[-161,top+10],[-87,top],[0,top+1],[95,top],[163,top+12]]);
            for(let i=0;i<9;i++){
              const y=top+i*10,r=Math.sin(k.t*2+i)*11+hash(i+54)*52;
              line(c,'#aff1ec30',5,[[r-58,y],[r-38,y+2],[r+3,y-1],[r+34*hash(i+11),y]]);
            }
          const speed=28+up*69;
          for(let i=0;i<17+end*.12;i++) {
            const dx=hash(i+8)*1.1+.43, x=((hash(i+50)*440+k.t*speed*dx)%440)-239;
            const y=top+hash(i)*Math.max(85,end+9),d=13+hash(i+4)*29;
            line(c,css([222,255,252],.15+hash(i+7)*.43),2+hash(i+2)*3,[[x,y],[x+d*.5,y-3+Math.sin(k.t*2+i)*2],[x+d,y]]);
          }
          if(up>.05)for(let i=0;i<11;i++){
            const phase=(k.t*1.26+hash(i))%1,x=hash(i+57)*316-158;
            c.strokeStyle=css([210,246,255],up*(1-phase)*.82); c.lineWidth=1.8;
            E(c,x,top+hash(i+101)*86,18*phase,6*phase);c.stroke();
          }
        },
      });
      ctx.restore();
      // 砂利と葦で水際の形を崩す。浮かんだり干上がったりしても川の位置は失わない。
      for(let i=0;i<34;i++) {
        const side=i%2?1:-1,key=hash(i*3+10);
        const x=i<12?(i-5)*24:side*(121+hash(i+12)*42+up*16);
        const y=i<12?-10+key*9-6*up:hash(i+42)*100-1;
        const r=i<12?5+6*key:5+key*9;
        const pebble=k.col(mix(hex('#746878'),hex('#806c54'),key));
        dab(ctx,x-2,y+2,r*1.24,r*.43,'#45345077');
        dab(ctx,x,y,r,r*.62,css(pebble),.1*side);
        dab(ctx,x-1.6,y-r*.24,r*.85,r*.36,css(mix(pebble,[255,239,215],.32)),.11*side);
        if(i>11&&i%3===0&&k.v.sky<.5) {
          for(let j=-1;j<=1;j++){
            const u=x+9*side;
            const start=y-5,tip=start-key*18-11;
            line(ctx,j===0?'#507d60':'#86a651',3,[[u,start],[u+j*2,start-10],[u+j*10+Math.sin(k.t*2+i)*3,tip+5*Math.abs(j)]]);
          }
        }
        if(i>=12&&w>.3)line(ctx,css([213,255,243],w*.69),1.8,[[x-side*r*1.5,y],[x-side*r,y+5],[x-side*3,y+8]]);
      }
    },
  };
  P.steps = {
    outline: () => [[-120, 4], [-90, -8], [-60, 2], [-34, -10], [0, 2], [34, -10], [60, 2], [90, -8], [120, 4], [90, 16], [0, 16], [-90, 16]], eye: [0, -2, 22, 6], door: [0, 12, 0.4], top: [0, -12], mouth: [0, 8], bb: [-124, -14, 248, 34],
    draw(ctx, k) {
      const sub=k.sub||0;
      [-96,-32,32,96].forEach((x,i)=>{
        const y=-6+(i%2)*5+sub*14;
        const rock=k.col(mix(C.pudding,hex('#918487'),k.v.stone));
        const side=mix(rock,hex('#4b779d'),sub*.8),flat=mix(rock,hex('#ffe4a9'),.54);
        solid(ctx,c=>blob(c,[[x-30,y+6],[x-21,y-9],[x,y-13],[x+21,y-9],[x+30,y+6],[x+23,y+13],[x-18,y+14]]),side,[x-30,y-14,60,30]);
        dab(ctx,x-1,y-6,26,9,css(mix(flat,hex('#72b1c8'),sub*.89)));
        line(ctx,css([253,248,215],1-sub*.84),2.4,[[x-22,y-9],[x-10,y-13],[x+6,y-14]]);
        if(k.flow>.02){
          const d=sub*20+Math.sin(i+k.t*3)*2;
          line(ctx,css([189,246,255],k.flow*.85),3,[[x-32,y+8-d],[x-15,y+15-d],[x+19,y+12-d],[x+34,y+13-d]]);
          if(sub>.03)line(ctx,css([209,247,255],sub*.8),2,[[x-17,y-6],[x+6,y-5],[x+18,y-9]]);
        }
      });
      if(sub>.03){
        for(let i=0;i<3;i++){
          const x=-115+i*63+Math.sin(k.t*2+i)*13,y=4+i*7;
          line(ctx,css([66,146,198],.43*sub),7,[[x,y],[x+33,y-4],[x+60,y+1],[x+88,y-3]]);
          line(ctx,css([219,255,255],.74*sub),2,[[x,y],[x+30,y-3],[x+62,y]]);
        }
      }
    },
  };
  const cliffPts = [[-215,6],[-213,-38],[-194,-55],[-201,-85],[-183,-111],[-194,-120],
    [-180,-153],[-196,-168],[-170,-204],[-60,-208],[80,-206],[240,-208],[300,-206],[300,90],[-215,90]];
  P.cliff = {
    outline: () => [[-212, 0], [-204, -70], [-188, -120], [-194, -168], [-170, -204], [-60, -208], [80, -206], [205, -206], [205, 0]], eye: [-120, -140, 70, 20], door: [-130, 2, 1.7], top: [-60, -208], mouth: [-120, -84], bb: [-216, -212, 520, 310], big: 1.6,
    draw(ctx, k) {
      const st=k.v.stone, up=k.v.sky;
      const pts=cliffPts.map(([x,y])=>[x,y>0?lerp(y===90?y+(k.tail||0):y,10,up):y]);
      solid(ctx, c => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }, k.col(mix(C.pudding, C.cliff, st)), [-216, -210, 520, 300], {
        lo: 0.36, inner(c) {
          const facet=(paint,pts)=>{
            c.fillStyle=paint;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill();
          };
          for(let i=0;i<7;i++) {
            const x=-213+i*76,y=-138+hash(i+22)*67,dx=hash(i)*52,foot=x+hash(i+83)*21;
            facet('#ffd18f8c',[[x,-202],[x+31,-190],[x+dx+24,y],[foot,6],[x-17,y-8]]);
            facet('#5e406853',[[x+18,-202],[x+53,-171],[x+60,y],[x+31,y+41],[foot,94],[x+8,y+5],[x+24,y-17]]);
            facet('#ffc29059',[[x+52,-202],[x+81,-183],[x+47,y+11]]);
            facet('#60334066',[[x,-207],[x+94,-201],[x+38,-169],[x+10,-170]]);
          }
          for(let i=0;i<68;i++){
            const x=-225+hash(i+53)*470,y=hash(i+144)*225-180,l=hash(i)*41;
            line(c,i%3?'#4d3f532e':'#ffdfad69',1+3*hash(i+52),[[x,y],[x+l*.4,y-4],[x+l*.67,y-1],[x+l,y-9]]);
          }
          c.globalAlpha = 1; c.fillStyle = css(k.col(hex('#688853'))); c.beginPath(); c.moveTo(-220, -214); c.lineTo(310, -214); c.lineTo(310, -190); for (let i = 26; i >= 0; i--) c.lineTo(-206 + i * 20, -194+hash(i)*16); c.closePath(); c.fill();
        },
      });
      // 近い岩棚には小さな花とつる、崖上の道には祭りの色。
      for(let i=0;i<6;i++){
        const x=i===0?-180:i===1?-185:-120+hash(i+38)*283,y=i<2?-149+i*68:hash(i+71)*160-180;
        const ledge=css(k.col(hex('#765057')));
        line(ctx,ledge,9,[[x-10,y+4],[x+12,y-1],[x+25,y]]);
        for(let j=0;j<6;j++)dab(ctx,x+j*6-8,y-3,9,4+j%3,j%2?'#667955':'#929347');
        for(let j=0;j<5;j++){
          const u=x+1+5*Math.sin(j);
          dab(ctx,u,y+j*6,4.8,4,j%2?'#516853':'#6b8e54',Math.cos(j));
        }
      }
      line(ctx,css(k.col(hex('#dec17a'))),9,[[-168,-201],[-61,-204],[85,-202],[275,-204]]);
      for(const x of [-86,102]){
        line(ctx,'#614550',4,[[x,-204],[x,-262]]);
        dab(ctx,x,-262,5,5,'#ffdb8c');
      }
      line(ctx,'#724655',2.2,[[-86,-258],[6,-244],[102,-258],[194,-244]]);
      for(let i=0;i<11;i++){
        const x=i*24-73,y=-245-Math.pow(Math.abs((x<102?6:194)-x)/25,2);
        ctx.fillStyle=['#cb4952','#f2b444','#51a3a0','#fff3b0'][i%4];
        ctx.beginPath();ctx.moveTo(x-8,y);ctx.lineTo(x+4*Math.sin(k.t*2+i),y+17);ctx.lineTo(x+9,y);ctx.fill();
      }
      for(let i=0;i<27;i++){
        const x=-164+i*14,y=-202+hash(i)*10;
        dab(ctx,x,y,8,6,css(k.col(hash(i)>.5?C.moss:C.leafD)),.22);
        if(i%3===0){
          const dx=Math.sin(k.t*2+i)*2;
          line(ctx,'#6f8646',2,[[x,y],[x+dx,y-14]]);
          dab(ctx,x+dx,y-14,4,3,i%2?'#fff7ac':'#ff9b81');
        }
      }
    },
  };
  // 傾いた岩山（終盤）
  const peakPts = [[-150, 0], [-168, -90], [-120, -190], [-90, -290], [-30, -400], [10, -420], [44, -392], [70, -300], [130, -210], [170, -96], [176, 0]];
  P.peak = {
    outline: () => peakPts, eye: [0, -230, 74, 20], door: [0, -4, 2], top: [6, -420], mouth: [0, -170], bb: [-176, -424, 352, 430], big: 2.4,
    draw(ctx, k) {
      const st = k.v.stone, w = (1 - st), wob = Math.sin(k.t * 4) * 9 * w;
      const pts = peakPts.map(([x, y]) => [x * (1 + w * 0.08) - wob * (y / 420), y * (1 - w * 0.16)]);
      solid(ctx, c => { blob(c, pts); }, k.col(mix(C.pudding, hex('#796e85'), st)), [-176, -424, 352, 430], {
        lo: 0.4, inner(c) {
          c.globalAlpha = 0.8 * st + 0.12; c.fillStyle = css(k.col(mix(hex('#8a8090'), [255, 246, 232], 0.3))); c.beginPath(); c.moveTo(-150, -100); c.lineTo(-90, -290); c.lineTo(-10, -430); c.lineTo(-24, -300); c.lineTo(-70, -200); c.lineTo(-84, -80); c.closePath(); c.fill();
          c.fillStyle = css(k.col(mix(hex('#8a8090'), [50, 40, 80], 0.34))); c.beginPath(); c.moveTo(40, -420); c.lineTo(200, -100); c.lineTo(200, 10); c.lineTo(70, 10); c.lineTo(96, -140); c.lineTo(40, -260); c.closePath(); c.fill();
          c.globalAlpha = 1; c.strokeStyle = css(k.col(hex('#5b5266')), 0.5 * st); c.lineWidth = 4; [[-60, -260, -30, -200, -46, -150], [20, -330, 36, -270, 14, -220], [-20, -110, 10, -80, 0, -30]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.stroke(); });
          c.fillStyle = css(k.col(hex('#f2f0ee')), 0.9 * st); c.beginPath(); c.moveTo(-60, -350); c.lineTo(-30, -372); c.lineTo(-10, -350); c.lineTo(14, -378); c.lineTo(34, -352); c.lineTo(60, -366); c.lineTo(30, -440); c.lineTo(-20, -440); c.closePath(); c.fill();
          // 月を向いた岩角にだけ、青白い縁が走る。地層と棚の上の木立で高さを見せる。
          c.save(); c.globalAlpha*=st;
          for(let j=0;j<9;j++){
            const y=-343+j*41,x=hash(j+35)*52-33;
            const band=[[-180,y+4],[x-76,y+13],[x-15,y+8],[x+24,y-5],[x+73,y+16],[181,y+21]];
            c.fillStyle=j%2?'#332e513b':'#e9c4aa1b';
            blob(c,band.concat([[195,y+39],[70,y+36],[x+10,y+21],[-55,y+43],[-195,y+41]]));c.fill();
            line(c,'#39294459',2.7,band);
            line(c,'#ffeac147',3,band.slice(0,4).map(([u,v])=>[u,v+3]));
          }
          for(let i=0;i<125;i++){
            const x=hash(i*5.5)*330-165,y=-358+hash(i*13.8)*354;
            dab(c,x,y,2+hash(i+117)*7,1+hash(i+1)*2,i%3?'#52485d4f':'#e8eaff50',-.2+i%3*.19);
          }
          for(const [x,y,s] of [[23,-295,.72],[-73,-126,.96],[72,-78,1.3],[18,-23,1.1]]){
            c.save(); c.translate(x,y); c.scale(s,s);
            line(c,'#433651',9,[[-37,0],[-4,4],[24,2],[38,-2]]);
            line(c,'#86a288',6,[[-30,-1],[0,1],[33,-2]]);
            for(let i=-1;i<2;i++){
              c.save();c.translate(i*17,-1);c.transform(1,0,-(k.lean||0),1,0,0);
              const h=i?27:41;
              line(c,'#3c3041',3,[[0,1],[0,-h+5]]);
              for(let j=0;j<3;j++){
                const v=-h+7*j,r=6+j*2;
                c.fillStyle=['#426468','#355064','#254757'][j];blob(c,[[0,v],[r,v+15],[-r,v+15]]);c.fill();
                line(c,'#95bbab',2,[[-r,v+14],[-2,v+5]]);
              }
              c.restore();
            } c.restore();
          }
          line(c,'#e2f7ff9b',11,peakPts.slice(0,7));
          line(c,'#4e436b99',11,peakPts.slice(6));
          c.restore();
          if(w>.02){
            c.save();c.globalAlpha*=w;
            for(let i=0;i<6;i++){
              const y=-322+i*50,dx=Math.sin(i+k.t*.8)*14;
              line(c,'#d47b502e',13,[[-170,y+12],[-44+dx,y+6],[34,y-13],[114,y-7],[194,y+8]]);
              line(c,'#fff0a642',6,[[-170,y+6],[-44+dx,y],[34,y-19],[114,y-13],[194,y+2]]);
            }
            c.restore();
          }
        },
      });
      if(k.v.plant>.02){
        // 岩肌を割って伸びた根が、足元の地面を自分でつかむ。
        ctx.save(); ctx.globalAlpha*=k.v.plant;
        for(const d of [-1,1])for(let j=0;j<3;j++){
          const x=(40+j*42)*d;
          const pts=[[x-d*16,-72+j*13],[x,-27-j*4],[x+7*d,-8],[x+39*d,4],[x+65*d,8]];
          line(ctx,'#473044',15,pts);
          line(ctx,'#8c6749',9,pts.map(([u,v])=>[u-1,v-3]));
          line(ctx,'#d5aa6d',3,pts.slice(0,4).map(([u,v])=>[u-3,v-4]));
          dab(ctx,x-d*14,-66+j*13,15,8,'#78b172',d*.34);
          dab(ctx,x-d*6,-58+j*13,9,5,'#9ab465',-d*.66);
        }
        ctx.restore();
      }
    },
  };

  // 朝の一行。足を置いたまま首と布を遅らせる。
  function dab(c,x,y,r,h,color,a=0) {
    c.fillStyle=color; E(c,x,y,r,h,a); c.fill();
  }
  function line(c, color, width, pts) {
    c.strokeStyle=color; c.lineWidth=width; c.lineJoin='round'; c.lineCap='round';
    blob(c,pts,true); c.stroke();
  }
  function traveler(c, k, id, Q) {
    const red=id==='me', old=id==='granny', leaf=id==='kid', braid=id==='girl', farm=id==='farmer';
    const baker=id==='baker', ring=id==='ringer', garden=id==='gardener';
    const color=h=>k.col(hex(h)), ink=css(C.ink), trim=css(color(Q.trim)), skin=color(Q.skin);
    const robe=color(Q.robe), shade=mix(robe,[57,24,55],0.35), hair=color(Q.hair);
    const t=k.t, sleep=1-k.v.living, bed=old?sleep:0;
    const dance=k.still?0:(k.dance||0)*k.v.living*(1-k.v.stone);
      const step=k.walk?Math.sin(t*13):Math.sin(t*7.33+(garden?0:k.seed||0))*.76*dance;
    const hush=baker?(k.hush||0)*k.v.living:0;
    const sing=k.v.sound*k.v.living, beat=Math.sin(t*7.33+(k.seed||0)),tip=k.tip||0;
    const joy=k.mood==='happy', puzzled=k.mood==='sad', oh=k.mood==='o', talk=k.talk||sing*(.58+.42*beat);
    const breath=Math.sin(t*2.3+(k.seed||0))*0.9, turn=clamp(k.look||0,-1,1), blow=red?k.horn||0:0;
    const lift=Math.max(k.arms||0,sing*(.56+.29*beat),dance*(.59+.22*beat)), jump=joy?Math.max(Math.sin(t*6),0)*4:0;
    const shape=(pts,paint)=>{ c.fillStyle=paint; blob(c,pts); c.fill(); };
    // 枕の真ん中は判定の位置。寝息と一緒に肩掛けの縁が上下する。
    if (bed>0.01) {
      c.save();c.globalAlpha*=bed;
      solid(c,x=>blob(x,[[-38,-6],[-32,-16],[-34,-31],[-18,-30],[14,-32],[31,-34],[28,-15],[35,-5],[0,-4]]),color('#fff2d4'),[-38,-34,76,33]);
      line(c,'#cc9c83',1.7,[[-30,-12],[-18,-10],[18,-12],[30,-10]]);
      c.restore();
    }
    c.save();c.translate(0,-jump);
    if(bed<0.8) [-1,1].forEach(s=>{
      if(k.seated){
        const x=s*16-3, y=-8+s*Math.sin(t*4)*3;
        line(c,css(color('#67414a')),7,[[s*8,-22],[x,y]]);
        dab(c,x-2,y,7,5,css(color('#4a3041')),s*-.38);
        return;
      }
      const foot=-2-Math.max(0,s*step)*7;
      line(c, css(color('#67414a')),7,[[s*8,-22],[s*7+step*s*9,foot]]);
      dab(c,s*8+step*s*9+2*turn,foot,7.3,4.3,css(color('#4a3041')),s*step*0.3);
    });
    c.rotate(step*0.05+(k.lean||0)+.08*beat*sing); c.translate(0,-Math.abs(step)*2);
    if (red) {
      const wave=Math.sin(t*2.1)*4;
      shape([[-10,-43],[-23,-35],[-36-step*3,-37+wave],[-32,-32+wave],[-38,-29+wave],[-24,-28],[-6,-38]],css(shade));
      line(c, trim,1.3,[[-31,-34+wave],[-29,-29+wave]]);
    }
    c.save();
    c.scale(1+bed*0.33,1-bed*0.47);
    const left=leaf?17:25;
    solid(c,x=>blob(x,[[-left,-8],[-19,-23],[-14,-43+breath],[0,-51+breath],[15,-43+breath],[19,-24],[left,-8],[0,-5]]),robe,[-25,-51,50,46],{lo:0.4});
    shape([[-left,-10],[-13,-34],[-10,-17],[-5,-10],[0,-7]],css(shade,0.6));
    line(c,trim,3.4,[[-left+2,-11],[1,-8],[left-2,-11]]);
    if (leaf) {
      shape([[-17,-21],[16,-22],[18,-12],[13,-8],[1,-10],[-13,-8],[-18,-12]],css(color('#475567')));
      line(c,trim,2.5,[[-13,-30],[0,-29],[14,-31]]);
      dab(c,1,-30,2.7,2.8,css(color('#966433')));
    }
    if (braid) {
      solid(c,x=>blob(x,[[-13,-14],[-9,-31],[-8,-41],[10,-41],[10,-31],[14,-14],[0,-10]]),color('#fce7b6'),[-14,-43,28,34]);
      line(c,css(color('#c38466')),2.5,[[-11,-28],[-2,-27],[10,-28]]);
      dab(c,3,-22,5.5,3.6,css(color('#de9c7f')));
    }
    if (old) {
      shape([[-22,-24],[-21,-36],[-9,-50],[9,-49],[21,-36],[23,-24],[0,-36]],css(color('#b48bb6')));
      line(c,trim,2.5,[[-22,-24],[0,-34],[22,-25]]);
    }
    // 同じ広場で働く三人。白い粉の手、葉のポケット、鐘の留め具。
    if(garden||baker) {
      const apron=color(baker?'#fff8e6':'#edb856');
      solid(c,x=>blob(x,[[-15,-12],[-10,-31],[-7,-42],[8,-42],[11,-30],[15,-12],[0,-9]]),apron,[-15,-43,30,34]);
      line(c,trim,2.6,[[-16,-27],[0,-24],[16,-27]]);
      shape([[-8,-22],[8,-22],[7,-15],[-5,-14]],css(mix(apron,shade,.23)));
      if(garden){
        dab(c,-4,-24,3,5,css(color('#245345')),-.67);
        dab(c,2,-24,3,6,css(color('#42784b')),.64);
        dab(c,0,-21,2,2,'#ffe9b4');
      }else for(const s of [-1,1]){
        dab(c,4*s,-34,1.5,1.5,'#a65a32');
        line(c,'#d76c46',1.4,[[s*12,-13],[s,-11]]);
      }
    }
    if(ring){
      line(c,trim,3.6,[[-12,-42],[0,-26],[13,-42]]);
      line(c,trim,2.3,[[-16,-21],[0,-18],[16,-21]]);
      dab(c,0,-27,6,6,css(color('#27435a')));
      dab(c,0,-27,4,4,trim);dab(c,-1.4,-28,1.5,1.4,'#fffaea');
    }
    if(farm){
      shape([[-11,-10],[-9,-32],[-4,-42],[7,-43],[10,-32],[14,-10]],css(color('#34516a')));
      line(c,'#d9a564',1.9,[[-8,-24],[0,-21],[8,-24]]);
      for(const s of [-1,1]){
        line(c,css(color('#314459')),4,[[s*12,-43],[s*6,-30]]);
        dab(c,s*6,-31,1.9,1.9,'#ffcd6e');
      }
      shape([[-16,-44],[10,-43],[17,-37],[1,-33]],css(color('#c05542')));
    }
    if(red) {
      line(c,css(color('#794036')),4.5,[[-10,-43],[2,-26],[15,-16]]);
      c.save();c.translate(-17,-18);c.rotate(0.19*step+Math.sin(t*1.6)*0.1);
      shape([[-9,-7],[7,-9],[10,5],[-8,6]],css(color('#8c4c32')));
      if(!k.noHands){
        shape([[-8,-9],[7,-12],[8,-4],[-6,-2]],'#fff4d9');
        line(c,'#a48989',1,[[-7,-9],[0,-5],[6,-11]]);
      }
      shape([[-9,-6],[9,-6],[7,1],[-9,1]],css(color('#ba7437')));
      dab(c,0,0,2,2,'#f6c658');c.restore();
    }
    if(!k.noHands)[-1,1].forEach(s=>{
      const wave=lift>0.3?Math.sin(t*11+s)*3:0;
      if(red && s===1) {
        line(c,css(shade),9,[[13,-38],[17,-30-blow*12],[3+blow*7,-21-blow*27]]);
        return;
      }
      const greet=s===1?tip:0;
      const pose=garden&&s===1?.5+Math.sin(4*t)*.13:0;
      const x=lerp(s*(17+lift*9+pose*13)+step*7*s+14*greet,s*19,hush);
      const y=lerp(lerp(-24-lift*31+wave+s*step*3-pose*6,-56,greet),-58,hush);
      line(c,css(shade),10,[[s*13,-39],[s*18+step*s*4,-32-lift*10],[x,y]]);
      if(baker||garden||ring)dab(c,x*.86,y*.76-9,6.3,4.2,ring?'#f4d890':trim,s*.23);
      dab(c,x,y+1,4.9,5.1,css(baker?mix(skin,[255,250,240],.74):skin));
    });
    c.restore();
    // 目線と頭の向きは別にずらす
    const y=-60+sleep*3+breath+bed*28;
    c.save();c.translate(turn*1.4-bed*5,y);
    c.rotate(sleep*0.48+(k.tilt||0)+turn*0.08+step*0.04+(puzzled?0.13:0)-blow*0.16);
    if (red) {
      solid(c,x=>blob(x,[[-21,13],[-20,-5],[-13,-19],[3,-25],[28,-26],[18,-17],[21,-5],[21,14],[4,19],[-8,18]]),robe,[-22,-28,50,46],{hi:0.25,lo:0.34});
      line(c,css(color('#ff9770')),2.2,[[-17,-6],[-10,-18],[3,-22],[18,-24]]);
      dab(c,turn,-1,16.7,17,css(color('#732c3a')));
    } else {
      dab(c,0,-2,18.8,18.2,css(hair));
      if(old) {
        solid(c,x=>E(x,5,-20,10,9),hair,[-6,-29,21,18]);
        line(c,'#925f62',2.1,[[-2,-18],[14,-15]]);
      }
    }
    c.translate(turn*2,0);
    solid(c,x=>E(x,0,1,15.1,14.5),skin,[-16,-13,32,29],{lo:0.12,grain:0.06});
    shape([[-15,-3],[-13,-11],[-3,-15],[10,-13],[15,-3],[7,-6],[4,-9],[1,-6],[-4,-5],[-5,-8]],css(hair));
    [-1,1].forEach(s=>{
      dab(c,s*10,5.5,3.9,2.6,'rgba(232,111,80,.48)');
      if(braid){
        c.save();c.translate(s*15,-4); c.rotate(-s*0.12+step*0.16+Math.sin(t*2.5)*0.06);
        for(let j=0;j<4;j++) dab(c,j%2,3+j*6,5.3-j*0.5,5.4,css(mix(hair,[255,201,123],j%2*0.2)));
        dab(c,0,24,4.9,2.8,trim);
        dab(c,1,28,3.2,4.5,css(hair)); c.restore();
      }
    });
    const lx=turn*1.6;
    if(joy&&jump>1.3||hush>.5) [-1,1].forEach(s=>line(c,ink,2.4,[[s*6-3,2],[s*6,-1],[s*6+3,2]]));
    else eyes(c,lx,0.8,11.6,3.1,k,0);
    if(puzzled||oh) [-1,1].forEach(s=>line(c,ink,1.7,[[s*3,-4.9],[s*8,puzzled?-2.4:-5.8]]));
    if(old) {
      c.strokeStyle=css(color('#704747'));c.lineWidth=1.35;
      [-1,1].forEach(s=>{E(c,s*6.8,2.4,5.8,5);c.stroke()});
      line(c,c.strokeStyle,1.4,[[-1,2],[1,2]]);
    }
    if(farm)for(const s of [-1,1]){
      dab(c,lx+s*5,6.9,6,2.9,css(hair),s*.15);
      dab(c,lx+s*10,6,2.9,1.6,css(hair),-s*.48);
    }
    if(talk>0.05||oh||joy||blow>0.5||sing>.3) {
      dab(c,lx,8.4,oh?2.6:3.9,oh?3.6:2.9+talk*1.4,'#843638');
      if(joy) dab(c,lx,10,2.3,1.2,'#f69071');
    } else if (puzzled) line(c,ink,1.8,[[-3,10],[0,8],[3,10]]);
    else line(c,ink,1.9,[[-3+lx,7],[lx,9],[3+lx,7]]);
    if (red) {
      shape([[-13,12],[0,15],[17,11],[16,17],[0,22],[-16,17]],css(shade));
      dab(c,-1,18,3.2,3.4,'#f6cd5a');
    }
    if(leaf) {
      c.rotate(Math.sin(t*2.3)*0.1+step*0.15);
      shape([[-3,-15],[-4,-24],[16,-29],[11,-18]],css(color('#629054')));
      dab(c,-8,-19,8,4,css(color('#85ab46')),0.54);
      line(c,css(color('#354c39')),1.8,[[-2,-14],[2,-21],[12,-26]]);
    }
    if(braid) {
      for(let j=0;j<5;j++) dab(c,13+3*Math.cos(j*TAU/5),-10+3*Math.sin(j*TAU/5),2.5,2.3,trim);
      dab(c,13,-10,2.4,2.4,'#ef7556');
    }
    if(baker){
      const white=color('#fffaf1');
      solid(c,x=>blob(x,[[-15,-9],[-19,-21],[0,-29],[19,-22],[15,-9],[0,-7]]),white,[-19,-26,38,20]);
      for(const s of [-1,0,1]){
        const x=s*13,y=s?-23:-29;
        solid(c,q=>E(q,x,y,11.5,s?10:12),white,[x-12,y-11,24,22],{lo:.14});
        dab(c,x-2,y-6,5,2.2,'#ffffffb3',-.3);
      }
      line(c,trim,4.4,[[-15,-11],[0,-9],[15,-11]]);
      line(c,'#fff0c3',2,[[8,-16],[11,-10]]);
      for(const s of [-1,1])dab(c,s*11,4,3,1.4,'#fff5e8c9',-.46*s);
    }
    if(garden){
      const cloth=color('#e58365');
      solid(c,x=>blob(x,[[-18,-6],[-16,-19],[-4,-24],[10,-21],[18,-7],[1,-10]]),cloth,[-18,-25,36,20]);
      line(c,trim,2.8,[[-18,-6],[-7,-12],[5,-11],[16,-7]]);
      for(let j=0;j<4;j++)dab(c,-11+7*j,-17,1.5,1.5,'#ffe4a8');
      c.save();c.translate(-14,-13);c.rotate(-.21+.1*Math.sin(4*t));
      for(const a of [-.78,.95])dab(c,-4,-6,4,10,css(cloth),a);
      dab(c,0,0,5.5,4.4,trim);dab(c,1,0,3,3,'#efb73d');c.restore();
      line(c,css(color('#8b503f')),2.2,[[9,8],[11,6]]);
      dab(c,14,8,2.6,3.5,trim);
    }
    if(ring){
      shape([[-13,6],[-2,13],[13,6],[9,16],[1,20],[-9,16]],css(hair));
      solid(c,x=>blob(x,[[-20,-8],[-13,-25],[2,-34],[19,-29],[14,-21],[19,-9],[0,-11]]),robe,[-20,-34,40,29]);
      line(c,trim,4,[[-19,-9],[-4,-12],[18,-9]]);
      shape([[-3,-21],[0,-25],[4,-21],[0,-16]],trim);
      dab(c,20,-27+2*Math.sin(t*3),4.5,5.1,trim);
    }
    if(farm) {
      // 雨乞いの麦わら帽。話すたびに穂先が揺れる。
      c.translate(27*tip,-13*Math.sin(tip*Math.PI)+17*tip);
      c.rotate(-.11+talk*.08+1.84*tip);
      const straw=color('#e8ae51');
      solid(c,x=>blob(x,[[-22,-10],[-15,-29],[11,-32],[21,-10]]),straw,[-22,-34,44,27]);
      line(c,css(color('#8c473a')),5,[[-19,-17],[2,-15],[17,-18]]);
      solid(c,x=>E(x,0,-11,34,6),straw,[-34,-17,68,12],{hi:.5,lo:.41});
      line(c,'#fdd883',1.4,[[-23,-11],[0,-9],[23,-11]]);
      for(let i=0;i<5;i++)dab(c,17+i*2,-17-i*3,3,5,css(color(i%2?'#af702f':'#ffca55')),i%2?1:.12);
    }
    c.restore();
    if(leaf&&k.shadow>.01){
      // 親指を合わせてウサギの耳を作る。
      c.save();c.globalAlpha*=k.shadow;
      const x=turn<0?-23:23;
      for(const s of [-1,1]){
        line(c,css(shade),8,[[s*10,-39],[x*.6+s*8,-36],[x+s*4,-48]]);
        dab(c,x+s*3,-50,5.4,6,css(skin));
        dab(c,x+s*6,-58,3,8,css(skin),s*(.24+.11*Math.sin(t*3)));
      }
      c.restore();
    }
    if(old&&bed>0.02) {
      c.save();c.globalAlpha*=bed;
      const blanket=-21+breath;
      solid(c,x=>blob(x,[[-23,-3],[-17,blanket],[-1,blanket+4],[23,blanket-4],[41,-21],[50,-4],[23,0]]),robe,[-26,-30,78,32]);
      line(c,trim,4,[[-17,blanket+3],[-2,blanket+6],[24,blanket-1],[40,-18]]);
      for(let i=0;i<5;i++) dab(c,-9+i*12,-7-2*(i%2),1.8,2.2,'#dbc9ec',0.5);
      c.restore();
    }
    if(red&&!k.noHands) horn(c,blow,k);
    c.restore();
  }
  const PEOPLE = {
    me: { robe: '#df3937', trim: '#f4d9a0', hat: 'hood', skin: '#ffdaaa', hair: '#5b3d38' },
    kid: { robe: '#e8b23e', trim: '#fff1c8', hat: 'leaf', skin: '#e9bd94', hair: '#3f3033' },
    girl: { robe: '#359693', trim: '#f4e4c0', hat: 'braids', skin: '#f3cfae', hair: '#8a5a3a' },
    granny: { robe: '#8a6fa3', trim: '#e6d6ea', hat: 'bun', skin: '#ecc7a8', hair: '#e9e4de' },
    farmer: { robe: '#65884b', trim: '#e7dba8', hat: 'straw', skin: '#e6ac7f', hair: '#5d3935' },
    baker: { robe: '#efe6d4', trim: '#c96f56', hat: 'puff', skin: '#f0c6a2', hair: '#7a4b34' },
    gardener: { robe: '#5e8f6a', trim: '#f2d2c0', hat: 'scarf', skin: '#e9bd94', hair: '#5b3d38' },
    ringer: { robe: '#4f6590', trim: '#e9c86c', hat: 'cap', skin: '#ecc7a8', hair: '#d8d2c8' },
  };
  Object.keys(PEOPLE).forEach(id => {
    const Q = PEOPLE[id], s = id === 'kid' ? 0.84 : id === 'granny' ? 0.9 : id === 'girl' ? 0.94 : 1;
    const sc = p => p.map(([x, y]) => [x * s, y * s]);
    const h = { baker:100, ringer:96, gardener:88 }[id] || 78;
    P[id] = {
      person: true,
      outline: () => sc([[-24,0],[-19,-30],[-18,-52],[-14,-h+8],[0,-h],[14,-h+8],[18,-52],[19,-30],[24,0]]),
      eye:null, door:[2*s,0,.42*s], top:[0,-h*s], mouth:[-3*s,-46*s], bb:[-26*s,-(h+6)*s,52*s,(h+6)*s],
      draw(ctx, k) {
        ctx.save(); ctx.scale(s,s); traveler(ctx,k,id,Q); ctx.restore();
      }
    };
  });
  function horn(c, up, k) {
    c.save();c.translate(lerp(-4,2,up),lerp(-29,-51,up));
    c.rotate(lerp(0.68,-0.05,up)); c.scale(1.1,1.1);
    solid(c,x=>blob(x,[[0,-2],[10,-2],[22,-13],[31,-4],[18,4],[9,5],[0,2]]),k.col(hex('#eeb345')),[0,-14,32,21],{hi:0.68,lo:0.42});
    line(c,'#ac6135',2.2,[[14,-4],[17,3]]);
    line(c,'#ffdd75',1.9,[[16,-6],[19,2]]);
    dab(c,27,-9,8.6,4.4,'#ffdc7b',0.76);
    dab(c,27,-9,6.9,3.1,'#733432',0.76);
    dab(c,8,3,4.4,4,css(k.col(C.skin)));
    c.restore();
  }
  P.giant = { person: false, bb: [-220, -330, 440, 330], top: [0, -330], mouth: [0, -100], outline: () => [], door: [0, 0, 1], draw() { } };

  // ---- 共通の部品 ----
  function eyes(ctx, x, y, gap, r, k, white) {
    const slp = 1 - k.v.living, bl = k.blink || 0, open = clamp((1 - slp * 1.05) * (1 - bl), 0, 1), lx = (k.look || 0) * r * 0.3;
    (gap ? [-gap / 2, gap / 2] : [0]).forEach(d => {
      if (open < 0.2) { ctx.strokeStyle = white ? '#fff7e8' : css(C.ink); ctx.lineWidth = Math.max(1.6, r * 0.42); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x + d, y - r * 0.4, r * 0.85, 0.5, 2.64); ctx.stroke(); return; }
      if (white) { ctx.fillStyle = '#fffaf0'; E(ctx, x + d, y, r, r * 1.08 * open); ctx.fill(); ctx.fillStyle = css(C.ink); E(ctx, x + d - r * 0.18 + lx, y + r * 0.1, r * 0.55, r * 0.68 * open); ctx.fill(); ctx.fillStyle = '#fff'; E(ctx, x + d - r * 0.34 + lx, y - r * 0.2, r * 0.18, r * 0.2 * open); ctx.fill(); }
      else { ctx.fillStyle = css(C.ink); E(ctx, x + d, y, r * 0.82, r * 1.12 * open); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; E(ctx, x + d - r * 0.25, y - r * 0.4, r * 0.26, r * 0.3 * open); ctx.fill(); }
    });
  }
  function door(ctx, x, y, s, a, k) {
    if (a < 0.02) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); ctx.globalAlpha *= a;
    ctx.fillStyle = css(k.col ? mix(C.woodD, [40, 24, 20], 0.35) : C.woodD); ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -30); ctx.arc(0, -30, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = css(hex('#b4713f')); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-14, -30); ctx.arc(0, -30, 14, Math.PI, 0); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,30,.6)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-5, -42); ctx.moveTo(5, 0); ctx.lineTo(5, -42); ctx.stroke();
    ctx.fillStyle = '#f0c860'; E(ctx, 9, -18, 2.4, 2.4); ctx.fill(); ctx.restore();
  }
  function win(ctx, x, y, r, a, k) {
    if (a < 0.02) return;
    const li=k.v.light;
    ctx.save(); ctx.globalAlpha *= a;
    if(li>.02){
      const g=ctx.createRadialGradient(x,y,r,x,y,r*3.4);
      g.addColorStop(0,css([255,213,72],li*.76));g.addColorStop(1,'#ffd54800');
      dab(ctx,x,y,r*3.4,r*3.4,g);
    }
    dab(ctx,x,y,r+2.4,r+2.4,css(C.woodD));
    dab(ctx,x,y,r,r,css(mix(hex('#667c8e'),hex('#fff7a6'),li)));
    dab(ctx,x-r*.37,y-r*.39,r*.22,r*.22,'#fff2d77a');
    ctx.strokeStyle = css(C.woodD); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); ctx.restore();
  }
  function smoke(ctx, x, y, t, a) {
    ctx.save(); for (let i = 0; i < 3; i++) { const p = (t * 0.32 + i / 3) % 1; ctx.fillStyle = `rgba(255,252,244,${0.6 * (1 - p) * a})`; E(ctx, x + Math.sin(p * 6 + i) * 5, y - p * 36, 3.5 + p * 8, 3 + p * 7); ctx.fill(); } ctx.restore();
  }
  function note(ctx, x, y, s, a, c, two) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    E(ctx, 0, 0, 5, 3.8, -0.4); ctx.fill(); ctx.beginPath(); ctx.moveTo(4.4, -1); ctx.lineTo(4.4, -20); if (two) { ctx.lineTo(17, -23); ctx.lineTo(17, -4); } else ctx.quadraticCurveTo(12, -16, 11, -9); ctx.stroke(); if (two) { E(ctx, 12.6, -3, 5, 3.8, -0.4); ctx.fill(); }
    ctx.restore();
  }
  function resample(pts, step) {
    const out = []; let acc = 0; const n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = acc; while (d < L) { out.push([lerp(a[0], b[0], d / L), lerp(a[1], b[1], d / L), Math.atan2(b[1] - a[1], b[0] - a[0])]); d += step; } acc = d - L; }
    return out;
  }
  const cache = {};
  function edge(sp, step) { const key = sp + step; return cache[key] || (cache[key] = resample(P[sp].outline(), step)); }

  /* ---- 一つのものを、いまの性質で描く ----
     v：性質の強さ（0〜1）、o：向き・瞬き・地面までの距離など */
  const NAT = {};
  const ownerColor = owner => owner==='giant'?'#76ac4f':owner==='kid'?'#efaa25':'#df3937';
  function natOf(sp) { if (!NAT[sp]) { NAT[sp] = {}; root.World.ATTRS.forEach(k => (NAT[sp][k] = (' ' + root.World.SPECIES[sp].a + ' ').indexOf(' ' + k + ' ') >= 0)); } return NAT[sp]; }

  function draw(ctx, sp, v, t, o) {
    o = o || {};
    const p = P[sp], nat = natOf(sp), big = p.big || 1, B = p.bb;
    const ex = k => nat[k] ? 0 : clamp(v[k], 0, 1.2);
    const k = Object.assign({ v, t, col: c => tint(v, nat, c) }, o);
    const liv = ex('living'), fl = ex('fluffy'), st = ex('stone'), wa = ex('water'), pl = ex('plant'), ho = ex('house'), li = clamp(v.light, 0, 1.2), so = clamp(v.sound, 0, 1) * (nat.living && v.living < 0.5 ? 0 : 1);
    const fk = p.person ? .66 : sp==='bread' ? .55 : p.face||sp==='bell' ? .72 : 1;
    ctx.save();
    const cx = B[0] + B[2] / 2, cy = B[1] + B[3] / 2;
    if (li > 0.02 && !o.noGlow) {
      const R = Math.max(B[2], Math.min(B[3], 240)) * 0.95 + 20; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, R), pu = 0.36 + Math.sin(t * 2.2) * 0.04;
      g.addColorStop(0, `rgba(255,214,120,${pu * li})`); g.addColorStop(0.5, `rgba(255,190,90,${pu * 0.4 * li})`); g.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = g; E(ctx, cx, cy, R, R); ctx.fill(); ctx.restore();
    }
    const act = o.still ? 0 : 1;
    if (liv>.02 && p.face) {
      // かかしの一本足 → 踊り靴。木は根を抜いて、大股で足踏み。
      const tree=sp==='tree', scare=sp==='scare';
        const ph=Math.sin(7.33*t)*act, size=tree?1.34:scare?1:.73;
      const lift=((tree?24:scare?6:17)+Math.abs(ph)*5)*liv;
      ctx.save();ctx.globalAlpha*=Math.min(1,liv*1.5);
      for(const d of [-1,1]){
        const kick=Math.max(0,d*ph), x=d*(10+kick*13)*size, y=-size*(3+kick*9);
        const pts=[[scare?d*8:tree?d*6:0,-lift-(scare?33:2)],[x*.75,-lift*.5-(scare?15:4)-kick*8],[x,y]];
        line(ctx,css(k.col(tree?C.woodD:scare?hex('#503448'):C.leafD)),size*7.5,pts);
        line(ctx,'#ffcf69',3*size,[[x-3*size,y-5*size],[x+3*size,y-5*size]]);
        dab(ctx,x+d*3*size,y,9*size,4.6*size,css(k.col(tree?hex('#673f32'):hex('#bf4438'))),-ph*.3);
      }
      ctx.restore();ctx.translate(0,-lift);ctx.rotate(ph*.052*liv);
    } else if (liv > 0.02) { // 命をもらったものは、足をはやして弾む
      const ph = Math.sin(t * 6 + (o.seed || 0)); const lift = (sp==='cloud'?23:15) * Math.min(1, big) * liv;
      ctx.save(); ctx.strokeStyle = css(k.col(hex('#7a5648'))); ctx.lineWidth = 7 * big; ctx.lineCap = 'round';
      [-1, 1].forEach(s => { const fx = cx + s * B[2] * 0.17, up = Math.max(0, s * ph) * 9 * act; const base = Math.min(0, B[1] + B[3]); ctx.beginPath(); ctx.moveTo(fx, base - lift - 4); ctx.lineTo(fx + s * 2, base - up - 3 * big); ctx.lineTo(fx - 7 * big + s * 2, base - up - 2 * big); ctx.stroke(); });
      ctx.restore(); ctx.translate(0, -lift - Math.abs(ph) * 3 * act); ctx.rotate(ph * 0.025 * act);
    }
    if (so > 0.3 && !p.person && sp !== 'bell' && !P[sp].big) { const b = 1 + Math.sin(t * 7.33) * 0.035 * so; ctx.scale(2 - b, b); }
    if (st > 0.5 || (nat.living && v.living < 0.5)) k.walk = false;
    if (fl > 0.02) {
      const step = 17 * big, col = mix(k.col(o.tone || [236, 220, 206]), [255, 250, 240], 0.72);
      edge(sp, step).forEach((q, i) => { const r = (13 + hash(i) * 5) * big * fl * fk; ctx.fillStyle = css(mix(col, [150, 130, 160], q[1] > cy ? 0.24 : 0.08)); E(ctx, q[0] + Math.sin(t * 1.5 + i) * 0.8, q[1], r, r * 0.92); ctx.fill(); });
    }
    p.draw(ctx, k);
    // 重ね描き（形の内側）
    if (fl > 0.02 || st > 0.02 || wa > 0.02 || pl > 0.02) {
      ctx.save(); blob(ctx, p.outline()); ctx.clip();
      if (st > 0.02) {
        ctx.strokeStyle = `rgba(66,60,78,${0.55 * st})`; ctx.lineWidth = 2.2 * big; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) { let x = B[0] + hash(i + 11) * B[2], y = B[1] + hash(i + 31) * B[3]; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (hash(i * 7 + j) - 0.5) * 34 * big; y += (6 + hash(i * 5 + j) * 14) * big; ctx.lineTo(x, y); } ctx.stroke(); }
        for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? `rgba(255,255,255,${0.32 * st})` : `rgba(50,46,66,${0.3 * st})`; E(ctx, B[0] + hash(i + 3) * B[2], B[1] + hash(i + 77) * B[3], 2 * big, 1.6 * big); ctx.fill(); }
      }
      if (wa > 0.02&&!p.face) { const g = ctx.createLinearGradient(0, B[1], 0, B[1] + B[3]); g.addColorStop(0, 'rgba(120,190,220,0)'); g.addColorStop(1, `rgba(70,140,190,${0.5 * wa})`); ctx.fillStyle = g; ctx.fillRect(B[0], B[1], B[2], B[3]); ctx.fillStyle = `rgba(255,255,255,${0.5 * wa})`; E(ctx, B[0] + B[2] * 0.3, B[1] + B[3] * 0.3, 4 * big, 10 * big, 0.4); ctx.fill(); }
      ctx.restore();
    }
    if (fl > 0.02) {
      const step = 26 * big, col = mix(k.col(o.tone || [236, 220, 206]), [255, 250, 240], 0.78);
      if (sp==='rock') {
        // ふかふかになった座面のやわらかさと、下から覗く硬い石目の両方を残す。
        ctx.save();ctx.globalAlpha*=fl;
        const q=ctx.createLinearGradient(0,-98,2,-29);
        q.addColorStop(0,css(col));q.addColorStop(0.65,css(mix(col,[200,176,184],0.36)));q.addColorStop(1,css(col,0));
        dab(ctx,0,-61,54*fl,42*fl,q);
        for(let i=0;i<5;i++){
          const x=-32+16*i,y=-73+Math.cos(i*2.1)*10+Math.sin(t*2+i)*1.6;
          dab(ctx,x,y,16*fl,15*fl,css(col,0.76));
          line(ctx,'#d3b8a2',2.3,[[x-7,y-1],[x-4,y+5],[x+3,y+5],[x+5,y],[x,y-3]]);
        }
        ctx.restore();
      }
      if (sp === 'river') for (let i = 0; i < 46; i++) { const x = B[0] + 14 + ((i * 0.618) % 1) * (B[2] - 28), y = B[1] + 6 + (i / 46) * (B[3] - 8), r = (17 + hash(i) * 9) * fl; ctx.fillStyle = css(mix(col, [168, 196, 220], 0.12 + hash(i + 9) * 0.2)); E(ctx, x, y + Math.sin(t * 1.4 + i) * 1.5, r * 1.25, r * 0.8); ctx.fill(); }
      // 顔の周囲では毛を外側に逃がし、石になった人も笑ったまま見えるようにする。
      const curlX=q=>lerp(q[0],cx,p.person&&q[1]<cy?-0.32:0.12);
      const curlY=q=>lerp(q[1],cy,p.person&&q[1]<cy?-0.05:0.12);
      // 花は踊ると顔ごと横に振れるので、顔の高さでは奥側だけに毛を残す。
      const backOnly=q=>sp==='flower'&&q[1]<-34||sp==='scare'&&q[1]<-83;
      edge(sp,step).forEach((q,i)=>{
        if(backOnly(q))return;
        const r=(10+hash(i+5)*5)*big*fl*fk;
        dab(ctx,curlX(q),curlY(q),r,r*0.9,css(col,0.96));
      });
      ctx.strokeStyle=css([190,165,160],0.7*fl);ctx.lineWidth=2*big;
      edge(sp,step*2).forEach((q,i)=>{
        if(backOnly(q))return;
        ctx.beginPath();ctx.arc(curlX(q),curlY(q),5*big*fk,i,i+2.8);ctx.stroke();
      });
    }
    if (ho > 0.02) {
      const [dx, dy, ds] = p.door; door(ctx, dx, dy, ds, ho, k); const [tx, ty] = p.top;
      const hs = Math.max(0.55, Math.min(1.5, ds)), chimney=ty+(p.person?-12:6);
      if (p.person) {
        ctx.save(); ctx.translate(tx, ty - 10); ctx.scale(ho*.82, ho*.82);
        solid(ctx, c => { c.beginPath(); c.moveTo(-34, 15); c.lineTo(-3, -19); c.lineTo(3, -19); c.lineTo(34, 15); c.quadraticCurveTo(0, 8, -34, 15); }, C.roof, [-34, -19, 68, 36]);
        ctx.restore();
      }
      ctx.save();ctx.translate(tx+12*hs,chimney);ctx.scale(ho*hs,ho*hs);
      solid(ctx,c=>{c.beginPath();c.rect(-6,-22,12,26);},C.roof,[-6,-22,12,26]);
      ctx.fillStyle=css(mix(C.roof,[60,30,40],.4));ctx.fillRect(-8,-25,16,5);ctx.restore();
      smoke(ctx,tx+12*hs,chimney-23*hs,t,ho);
      if (ds > 0.5) win(ctx, dx + 34 * ds, dy - 40 * ds, 7 * ds, ho, k);
    }
    if (pl > 0.02) {
      const q = edge(sp, 15 * big).filter(e => e[1] < cy + B[3] * 0.22);
      q.forEach((e, i) => { const a = Math.atan2(e[1] - cy, e[0] - cx) + Math.sin(t * 1.4 + i) * 0.08, L = (10 + hash(i) * 10) * big * pl; ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(a); ctx.fillStyle = css(mix(C.leaf, i % 3 ? C.leafD : [176, 196, 96], hash(i + 2) * 0.6)); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(L * 0.5, -6 * big * pl, L, 0); ctx.quadraticCurveTo(L * 0.5, 6 * big * pl, -3, 0); ctx.fill(); ctx.restore();
        if (i % 4 === 1) { ctx.fillStyle = i % 8 === 1 ? '#f3a0ae' : '#fff2c0'; for (let j = 0; j < 5; j++) { E(ctx, e[0] + Math.cos(j * 1.257) * 4 * big * pl, e[1] - 3 * big + Math.sin(j * 1.257) * 4 * big * pl, 3 * big * pl, 3 * big * pl); ctx.fill(); } ctx.fillStyle = '#e8a33c'; E(ctx, e[0], e[1] - 3 * big, 2.2 * big * pl, 2.2 * big * pl); ctx.fill(); } });
    }
    if (p.eye && !p.face && liv > 0.02) { ctx.save(); ctx.globalAlpha = clamp(liv * 1.4, 0, 1); eyes(ctx, p.eye[0], p.eye[1], p.eye[2], p.eye[3] * Math.min(1, 0.3 + liv), k, 1); ctx.restore(); }
    if (sp==='rock'&&o.stage===18&&liv>.3&&so<.05)line(ctx,'#503243',3,[[-12,-38],[-4,-34],[4,-38]]);
    if (so > 0.05) {
      if (p.eye && !(p.face&&liv>.1) && !nat.sound && sp !== 'bell') { ctx.fillStyle = '#7b3436'; const m = 3 + Math.abs(Math.sin(t * 7.33)) * 7; E(ctx, p.mouth[0], p.mouth[1], 6 * big, m * big * so); ctx.fill(); ctx.fillStyle = '#e88a86'; E(ctx, p.mouth[0], p.mouth[1] + m * big * 0.5, 3.6 * big, m * big * 0.36 * so); ctx.fill(); }
      const mf = sp === 'bell' && (v.fluffy > 0.5 || v.stone < 0.5); // 鐘は、かたくないと くぐもる
      if (!o.noFx) for (let i = 0; i < 3; i++) { const q = (t * 0.42 + i / 3) % 1; note(ctx, p.mouth[0] + (i - 1) * 20 * big + Math.sin(q * 5 + i) * 10, p.top[1] - 2 - q * (mf ? -26 : 46) + (mf ? 74 : 0), 0.9 * Math.sqrt(big) * (mf ? 0.7 : 1), Math.sin(q * Math.PI) * so, mf ? '#8b8496' : ['#fff6d8', '#ffd98a', '#ffe9f0'][i], i === 1); }
    }
    if (v.living < 0.5 && nat.living && sp!=='granny' && !o.noFx) {
      for(let i=0;i<2;i++) {
        const q=(t*0.3+i/2)%1,s=5+q*7,x=p.mouth[0]+14+q*18,y=p.top[1]-q*24+6;
        line(ctx,'rgba(255,255,255,'+Math.sin(q*Math.PI)*0.95+')',2.4,[[x-s/2,y-s/2],[x+s/2,y-s/2],[x-s/2,y+s/2],[x+s/2,y+s/2]]);
      }
    }
    if (wa > 0.05 && !o.noFx) {
      const gd = o.ground || 0, n = Math.round((gd > 40 ? 16 : 6) * Math.sqrt(big) * (gd > 40 ? Math.max(1, B[2] / 90) : 1)); ctx.strokeStyle = `rgba(150,208,232,${0.85 * wa})`; ctx.lineCap = 'round';
      const y0 = B[1] + B[3] - 6;
      for (let i = 0; i < n; i++) { const q = (t * (gd > 40 ? 1.3 : 0.8) + hash(i)) % 1, x = B[0] + (0.12 + hash(i + 20) * 0.76) * B[2]; if (gd > 40) { ctx.lineWidth = 2.4; const y = y0 + q * gd; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 1, y + 15); ctx.stroke(); } else { ctx.fillStyle = `rgba(130,196,226,${0.9 * wa * (1 - q * 0.6)})`; const y = lerp(cy, y0 + 6, q * q); E(ctx, x, y, 3 * Math.sqrt(big), 4.4 * Math.sqrt(big)); ctx.fill(); } }
      if (gd < 40 && !p.big) { ctx.fillStyle = `rgba(120,186,216,${0.4 * wa})`; E(ctx, cx, 2, B[2] * 0.62, 7); ctx.fill(); }
    }
    if (v.mine > 0.02) { // イオ：持ち主の色のリボン
      const [tx,ty]=p.top,col=o.mineCol||ownerColor(o.owner);
      const knot=v.mine*(p.person||sp==='bird'?.61:1);
      ctx.save();ctx.translate(tx,ty-(p.person||sp==='bird'?14:3));ctx.scale(knot,knot);
      for(const d of [-1,1]){
        ctx.save();ctx.scale(d,1);
        const tail=[[1,1],[5,9],[10+Math.sin(t*2+d)*4,15]];
        line(ctx,'#fff2c8',9,tail);line(ctx,col,6,tail);
        blob(ctx,[[1,0],[16,-9],[19,0],[16,9]]);
        ctx.strokeStyle='#fff2c8';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle=col;ctx.fill();
        dab(ctx,12,2,4.3,2.5,'#66214352',.16);
        ctx.restore();
      }
      dab(ctx,0,0,5.5,6,'#fff1c8');
      dab(ctx,0,0,3.5,4,col);
      ctx.restore();
    }
    ctx.restore();
  }

  const SCALE = { '-3': 0.3, '-2': 0.4, '-1': 0.56, '0': 1, '1': 1.6, '2': 2.25 };
  const scaleOf = e => SCALE[clamp(e.size - e.base, -3, 2)];
  // 状態スナップショット（スケッチ・願いごとの絵用）
  function visOf(s) { const v = { mine: s.mine ? 1 : 0 }; root.World.ATTRS.forEach(k => (v[k] = s.a[k] ? 1 : 0)); return v; }
  function thumb(ctx, s, x, y, w, h, t, o) {
    const p = P[s.sp] || null, v = visOf(s);
    if (s.sp === 'giant') { root.Giant.thumb(ctx, s, x, y, w, h, t || 0); return; }
    const B = p.bb, k = scaleOf(s), fit = Math.min(w / Math.max(B[2] + 30, 110), h / Math.max(B[3] + 34, 104));
    const bottom = v.sky > 0.5 ? 0.72 : 0.9;
    const sc = Math.min(fit * (k > 1 ? 1.12 : k < 1 ? 0.55 : 0.84), h*bottom/(B[3]+v.fluffy*10+v.living*(p.eye?14:0)+v.mine*17+(p.person?26*v.house:0)));
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (v.sky > 0.5) { ctx.fillStyle = 'rgba(150,190,220,.5)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(255,255,255,.6)'; E(ctx, x + w * 0.22, y + h * 0.82, w * 0.2, 4); ctx.fill(); E(ctx, x + w * 0.8, y + h * 0.7, w * 0.16, 3); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(150,166,104,.45)'; ctx.fillRect(x, y + h * 0.84, w, h * 0.16); }
    if (v.light > 0.5) { ctx.fillStyle = 'rgba(70,60,110,.4)'; ctx.fillRect(x, y, w, h); }
    ctx.translate(x + w / 2 - (B[0] + B[2] / 2) * sc, y + h * bottom + (B[3] > 0 && B[1] + B[3] > 4 ? -(B[1] + B[3]) * sc : 0)); ctx.scale(sc, sc);
    draw(ctx, s.sp, v, t || 1.3, Object.assign({ ground: v.sky > 0.5 ? 60 : 0, flood: 1, owner:s.owner }, o || {}));
    ctx.restore();
  }

  root.Art = { TAU, hex, mix, css, lum, clamp, lerp, rng, hash, grain, grainPat, blob, ell, E, solid, tint, P, draw, thumb, visOf, scaleOf, eyes, note, door, win, smoke, C, edge, ownerColor };
})(window);
