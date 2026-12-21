/* A 安土の積層模型。Beyond4/js/miniatures.js の水平断面・屋根・石積みをもとに、
 * 表層だけの疎な断面と、向きに応じて光を当て直す整数画素の合成に変更。 */
(() => {
  'use strict';
  const {abs, min, max, round, floor, sqrt, cos, sin, PI} = Math;
  const signs = [-1, 1], sides = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const ink = 0x211d28, beam = 0x552d22, timber = 0x99542c, oak = 0xd99851,
    gold = 0xffc646, flash = 0xffed9a, ivory = 0xffefca, indigo = 0x303142,
    tile = 0x2f4b6b, edge = 0x99b9c2, stone = 0x827b75, red = 0xd63620;
  const tint = (c, f) => (min(255, round((c >> 16 & 255) * f)) << 16) |
    (min(255, round((c >> 8 & 255) * f)) << 8) | min(255, round((c & 255) * f));
  function noise(x, y, z) {
    let h = Math.imul(x, 158345) ^ Math.imul(y, 842551) ^ Math.imul(z, 67343);
    h = Math.imul(h ^ (h >>> 8), 0x45d9f3b);
    return ((h ^ (h >>> 16)) & 255) / 255;
  }
  function model(kind, stage, variant) {
    const [r, height] = ({
      castle:[63,192], pagoda:[29,128], bridge:[67,27],
      china:[55,163], dome:[56,165], europe:[55,163],
    })[kind] || [27,76];
    const width = r * 2 + 1, plane = width * width;
    const vox = new Uint32Array(plane * height);
    const origin = r * width + r;
    function put(x,y,z,c) { vox[origin + x + y * width + z * plane] = c; }
    function post(x,y,z,top,c) {
      for (let n = origin + x + y * width + z * plane; z <= top; z++, n += plane) vox[n] = c;
    }
    function box(x,y,z,w,d,h,c) {
      for(let k = z; k < z + h; k++) for(let j = y-d; j <= y+d; j++) {
        const p = origin + x + j * width + k * plane;
        vox.fill(c, p-w, p+w+1);
      }
    }
    function foundation(x,y,z,w,d,h,base = stone, slope = .26) {
      // 隅石・一段ごとにずれる目地・笠石。鉢巻の下に緑がかった陰を置く。
      for (let k = 0; k < h; k++) {
        const cut = round(slope*k*(1.38-.38*k/h)), band = floor(k/5);
        const a = w-cut, b = d-cut;
        box(x,y,z+k,a,b,1, k === h-1 ? 0xcfb988 : base);
        for (const [u,v] of sides) {
          const m = u ? b : a, n = u ? a : b;
          for (let i=-m; i<=m; ++i) {
            const row = i + band*4 + 100, joint = (k%5===0 || row%9===0);
            const tone = k===h-1 ? 1.21 : k===0 ? .45 : joint ? .59 :
              (.76 + .48*noise(floor(row/9), band, 7) + .1*noise(i,k,4)) *
              (k%5===4 ? 1.13 : 1) * (abs(i)>m-4 ? 1.17 : 1);
            put(x+u*n+v*i, y+v*n+u*i, z+k, tint(base,tone));
          }
        }
      }
    }
    function hall(x,y,z,w,d,h,wall,wood,span,entry=0) {
      box(x,y,z,w,d,h,wall);
      box(x,y,z,w+1,d+1,2,wood);
      box(x,y,z+h-2,w+1,d+1,2,wood);
      for (const [u,v] of sides) {
        const a = u ? d : w, b = (u ? w : d)+1;
        const pitch = a/max(1,round(a/span));
        for (let i=-a; i<=a; ++i) {
          const X = x+u*b+v*i, Y = y+v*b+u*i;
          const f = abs(i/pitch - round(i/pitch));
          const royal = wood===gold || wood===red;
          if (entry && v && abs(i)<=entry) {
            post(X,Y,z,z+h-2,!i || abs(i)===entry ? ink : i%3 ? beam : timber);
            put(X,Y,z+2,ink);
            if (abs(i)===1) put(X,Y,z+floor(h*.4),gold);
          } else if (f*pitch < .7) {
            post(X,Y,z+1,z+h-1,wood);
            put(X,Y,z+2,royal?flash:oak);
          } else if (f>(wall===ivory?.31:.22)) {
            const low = z+floor(h*.32);
            post(X,Y,low,z+h-4, ink);
            if (i%3 && (wall===indigo || royal || wall===timber))
              post(X,Y,low+1,z+h-5, royal ? ivory : oak);
            put(X,Y,low-1,royal ? gold : timber);
          }
          if (i%4===0) post(X+u,Y+v,z+h-3,z+h-1,royal?gold:timber);
        }
      }
    }
    function railing(z,w,d,c) {
      box(0,0,z,w,d,1,beam);
      for (const [u,v] of sides) {
        const a = u ? d : w, b = u ? w : d;
        for (let i=-a;i<=a;i++) {
          const x=u*b+v*i, y=v*b+u*i;
          if (!((i+a)%5) || i===a) {
            post(x,y,z,z+5,c);
            put(x,y,z+6,gold);
          }
          put(x,y,z+1,c);
          put(x,y,z+4,tint(c,1.18));
        }
      }
    }
    // 図形の上位バイトは面の方位。屋根は段差に影が立たないよう面全体に同じ向きを与える。
    function roof(x,y,z,w,d,h,c=tile,lift=2,ornate=false,ridge=round(w*.47)) {
      const thatch = c===0xb37234 || c===0xce9545, glazed = c===0xe59224;
      for (let j=-d;j<=d;j++) for(let i=-w;i<=w;i++) {
        const u = (abs(i)-ridge)/(w-ridge), v = abs(j)/d;
        const f = max(u,v), t = 1-f;
        const up = round(lift * max(0,min(u,v))**3);
        const top = z+up+2+round(h*t*(.64+.36*t));
        const across = u>v ? j:i, rib = across%4===0;
        const high = abs(u-v) < 1.06/d;
        const light = thatch ? .79+.3*noise(i,j,z)+(j%4===0?.07:0) :
          (rib ? 1.39 : across%2===0 ? .92 : 1) * (1.13-.3*t+.07*noise(i,j,z));
        const face = u>v ? (i>0?1:2) : (j>0?3:4);
        const X=x+i, Y=y+j;
        post(X,Y,z+up,top-1,indigo);
        if(top>z+up+2)put(X,Y,top-1,tint(c,light*.84) | face<<24);
        if (f===1) put(X,Y,z+up+1,thatch?timber:glazed?0x298e80:rib&&ornate?gold:indigo);
        put(X,Y,top,tint(c,light) | face<<24);
        if (high || f===1) put(X,Y,top+1,thatch?oak:glazed?flash:high&&ornate?gold:edge);
      }
      const tip = z+h+3;
      box(x,y,tip,ridge+1,1,2,thatch ? beam : ornate ? gold : edge);
      for (const s of signs) {
        box(x+s*ridge,y,tip+1,1,1,2,thatch ? oak : ornate?gold:indigo);
        if (!ornate) continue;
        for (let k=0;k<6;k++) {
          const X=x+s*(ridge+round(3*sin(k*.52)));
          box(X,y,tip+1+k,k<4?1:0,1,1,gold);
          put(X+s,y+1,tip+2+k,flash);
        }
        for(const b of signs) post(x+s*w,y+b*d,z+lift+2,z+lift+5,gold);
      }
    }
    function dormer(z,w,d,radius) {
      // 大破風の三角を瓦面から突き出し、外から金の縁取り・漆喰・黒い格子の順に重ねる。
      for (const [u,v] of sides) for (let i=-radius;i<=radius;i++) {
        const h=round((radius-abs(i))*.93);
        for (let k=0;k<radius;k++) {
          const m=(u?w:d)-k, X=u*m+v*i, Y=v*m+u*i, peak=z+h+floor(k/4);
          if (!k) {
            post(X,Y,z,peak,ivory);
            if (h>=5 && i%3!==0) post(X,Y,z,peak-4,ink);
            put(X,Y,peak,ink);
          }
          put(X,Y,peak+1,k ? tile : gold);
          put(X,Y,peak+2,k ? (k%3===0 ? 0x50718a : tile) : edge);
          if (!k && radius>6 && abs(i)<4) {
            const hook=z+round(radius*.83);
            const r=abs(i)<2?3:abs(i)<3?2:1;
            for(let b=-r;b<=r;b++)
              put(X+u,Y+v,hook+b,abs(i)+abs(b)>3 ? timber:b>0?flash:gold);
            put(X+u,Y+v,hook,abs(i)===2 ? flash : gold);
          }
          if (!i) put(X,Y,peak+3,gold);
        }
      }
    }
    function lantern(x,y,z) {
      box(x,y,z,1,1,6,red);
      box(x,y,z+2,1,1,2,0xff9142);
      box(x,y,z+6,1,1,1,ink);
    }
    function banner(x,y,z,c) {
      post(x,y,z,z+34,beam);
      box(x+4,y,z+33,4,0,1,gold);
      box(x+4,y,z+14,3,0,19,c);
      box(x+4,y,z+16,3,0,1,ivory);
      box(x+4,y,z+30,3,0,1,ivory);
      box(x+4,y,z+22,2,0,3,ivory);
      box(x+4,y,z+21,1,0,5,ivory);
      put(x+4,y,z+23,c);
    }
    function keep() {
      if(stage===1) {
        foundation(0,0,0,45,39,17);
        hall(0,0,17,32,26,19,ivory,beam,8,7);
        roof(0,0,35,40,34,14,tile,4);
        dormer(39,40,34,13);
        hall(0,0,42,23,17,19,indigo,timber,7);
        railing(43,26,21,red);
        roof(0,0,60,32,25,13,tile,4,true);
        return;
      }
      foundation(0,0,0,59,55,26);
      hall(0,0,26,43,39,22,indigo,timber,9,7);
      railing(27,49,45,red);
      for(let k=0;k<9;k++)box(0,55-k,3*k,9,1,3,k%2 ? stone : 0xbdbcab);
      for(const s of signs) {
        for(let k=0;k<9;k++) {
          post(s*9,55-k,3*k,3*k+8,beam);
          put(s*9,55-k,3*k+8,gold);
        }
        box(s*8,45,26,1,1,13,red);
      }
      box(0,45,26,7,1,6,0x584738);
      roof(0,44,39,13,9,5,tile,2,true);
      roof(0,0,47,54,50,16,tile,5,true);
      dormer(51,54,50,17);
      hall(0,0,56,34,30,19,ivory,ivory,7);
      roof(0,0,74,43,39,14,tile,5,true);
      hall(0,0,82,28,24,18,indigo,gold,8);
      railing(83,33,29,red);
      roof(0,0,100,36,32,14,tile,5,true);
      dormer(104,36,32,12);
      hall(0,0,108,21,18,17,ivory,ivory,7);
      roof(0,0,125,29,26,11,tile,4,true);
      if(stage===2) return;
      // 朱塗り八角堂と金の最上階。
      for(let i=-16;i<=16;i++) for(let j=-16;j<=16;j++) {
        const u=abs(i),v=abs(j);
        if(u+v>23)continue;
        const pillar = min(u,v)===7 || !(u%5) && v===16 || !(v%5) && u===16;
        post(i,j,132,150,pillar ? gold : red);
        if(!pillar && (i+j)%4)post(i,j,139,146,abs(i+j)%2 ? 0xe24424 : gold);
      }
      railing(132,20,20,red);
      roof(0,0,149,23,23,8,tile,4,true,6);
      hall(0,0,155,13,12,15,gold,gold,6);
      roof(0,0,170,21,19,10,tile,4,true);
      dormer(174,21,19,7);
      for(const s of signs) {
        banner(s*51-4,46,17,0x254d88);
        lantern(s*8,41,34);
      }
    }
    function bridge() {
      for(let y=-63;y<=63;y++) {
        const z=round(9*(1-y*y/3969));
        box(0,y,z,18,0,3,beam);
        box(0,y,z+3,17,0,1,y%5 ? tint(oak,.92+.12*noise(y,1,3)):timber);
        for(const s of signs) {
          if (y%21===0) {
            box(17*s,y,0,1,1,z+12,beam);
            box(17*s,y,z+12,1,1,2,gold);
          } else if(y%7===0) post(17*s,y,z+3,z+9,red);
          put(17*s,y,z+5,red);
          post(17*s,y,z+9,z+10,red);
          put(17*s,y,z+11,oak);
        }
      }
    }
    function street() {
      if(kind==='bridge') return bridge();
      if(kind==='wall') {
        foundation(0,0,0,24,10,16,stone,.23);
        hall(0,0,16,22,2,9,ivory,ivory,6);
        roof(0,0,25,24,5,3,tile,1,false,22);
        return;
      }
      if(kind==='tower') {
        foundation(0,0,0,21,21,14);
        for(let i=0;i<2;i++) {
          hall(0,0,14+i*18,14-i*5,14-i*5,13,ivory,ivory,6);
          roof(0,0,27+i*18,20-i*5,20-i*5,9,tile,3,i===1);
        }
        banner(12,15,8,0x244a80);
        return;
      }
      if(kind==='gate') {
        for(const s of signs) {
          foundation(s*16,0,0,7,12,16,stone,.1);
          box(s*8,0,0,1,8,16,red);
          lantern(s*9,10,8);
        }
        for(let i=-7;i<=7;i++) {
          post(i,3,0,16, i%3 ? timber : beam);
          put(i,3,6,abs(i)===1 ? gold : ink);
          put(i,3,12,ink);
        }
        hall(0,0,16,18,9,12,ivory,ivory,6);
        roof(0,0,28,23,14,9,tile,3,true);
        dormer(32,23,14,8);
        return;
      }
      if(kind==='pagoda') {
        foundation(0,0,0,19,19,6);
        for(let i=0;i<5;i++) {
          const r=15-i*2, z=6+i*19;
          hall(0,0,z,r,r,13,ivory,red,6, i===0 ? 4:0);
          railing(z,r+3,r+3,red);
          roof(0,0,z+12,r+9,r+9,9,tile,5,false,1);
        }
        post(0,0,105,126,gold);
        for(let k=0;k<7;k++)box(0,0,108+2*k,k<4?2:1,k<4?2:1,1,gold);
        return;
      }
      if(kind==='market') {
        for(const s of signs) {
          const y=s*10, c=s===1 ? (variant?0x198b88:red) : (variant ? 0xcd4332:0xe49327);
          box(0,y,0,16,6,5,beam);
          for(let i=-17;i<=17;i++) for(let j=-8;j<=8;j++) {
            const z=22-round(abs(j)*.56);
            post(i,y+j,z-(abs(j)===8 ? 4:1),z,tint((i+18)%10<6?c:ivory,1-abs(j)*.03));
            if(abs(i)<15 && abs(j)<6) {
              const hue = [0xc83819,0xffc441,0x629437][floor((i+15)/10)];
              post(i,y+j,5,5+round(noise(i,j,1)*2),tint(hue,.73+noise(i,j,2)*.56));
            }
          }
          for(const a of signs) for(const b of signs)post(a*15,y+b*6,0,18,timber);
        }
        return;
      }
      foundation(0,0,0,20,18,3,0xac9269,0);
      function rice(x,y) {
        for(let i=-3;i<=3;i++) {
          const h=abs(i)>2 ? 3:5;
          box(x+i,y,3,0,2,h,abs(i)===2?timber:oak);
          box(x+i,y,h+3,0,1,1,abs(i)===2?beam:0xe8bc70);
        }
      }
      function hedge(x,y) {
        post(x,y,3,10,beam);
        for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++) {
          const d=i*i+j*j;
          const h=12+round(noise(i,j,x)*2)-floor(d*.22);
          if(d>20)continue;
          post(x+i,y+j,7,h,d>10 ? 0x2f533c:0x4d7942);
          put(x+i,y+j,h+1,tint(0x799438,.82+noise(i,j,x)*.41));
        }
      }
      const color=variant ? 0x54656b : 0x435875;
      if(kind==='farm') {
        hall(0,-4,3,14,11,13,oak,beam,7,4);
        roof(0,-4,15,20,16,variant?20:12,variant?0xce9545:0xb37234,1,false,variant?6:12);
        if(variant) {
          box(0,0,38,8,1,2,0xb7813b);
          box(-13,-12,4,2,2,29,beam);
          box(-13,-12,31,3,3,2,timber);
        }
        if(variant) {
          hedge(14,14);
          for(let i=-14;i<=-6;i+=4)box(i,14,3,1,1,12,0xdfaf4a);
          box(-10,14,10,6,1,2,timber);
        } else {
          rice(7,14); rice(15,14); hedge(-15,13);
        }
        return;
      }
      if(kind==='store') {
        hall(0,0,3,15,13,20,ivory,ivory,9,5);
        for(let k=0;k<3;k++) box(0,0,4+2*k,16,14,1,indigo);
        for(const s of signs) {
          box(0,15*s,3,5,0,13,indigo);
          box(0,15*s,6,3,0,4,beam);
        }
        roof(0,0,23,19,17,12,color,1,false,17);
        for (const s of signs) rice(s*11,17);
        return;
      }
      if(kind==='barracks') {
        hall(0,-6,3,16,9,12,timber,beam,6,4);
        roof(0,-6,15,20,13,8,indigo);
        for(let i=-19;i<=19;i++)for(const s of signs) {
          const z=10+(i%3 ? 0:3);
          post(s*19,i,2,z,i%3 ? beam:timber);
          if(abs(i)>6)post(i,s*18,2,z,i%3?beam:timber);
        }
        for (const s of signs) banner(s*11-3,13,3,0x255189);
        return;
      }
      if(kind==='forge') {
        hall(-5,-6,3,10,10,11,timber,beam,5,5);
        roof(-5,-6,14,15,13,8,indigo);
        for(let k=0;k<9;k++) foundation(12,-1,3+k*4,k<4?6:4,k<4?6:4,4,0x776061,0);
        box(12,-1,39,5,5,2,indigo);
        box(12,-1,41,3,3,1,ink);
        box(12,6,3,4,1,9,ink);
        box(12,8,4,3,2,5,red);
        box(12,8,4,2,2,3,gold);
        box(0,13,3,2,2,5,ink);
        box(0,13,8,5,2,2,0x61737e);
        return;
      }
      const manor=kind==='samurai', shop=kind==='shop';
      const high = shop || manor || (stage>1 && variant);
      hall(0,-3,3,15,11,16,shop?indigo:oak,beam,6,4);
      roof(0,-3,18,19,15,high ? 5 : 10,color,2,false,15);
      if (high) {
        hall(0,-4,22,12,9,13,manor||shop||variant ? ivory : timber,manor?ivory:beam,5);
        roof(0,-4,35,17,14,9,color,2,false,manor ? 7 : 14);
      }
      if (manor) {
        for(const s of signs) {
          box(s*19,0,3,1,17,8,ivory);
          box(s*19,0,11,2,17,2,indigo);
          box(s*13,17,3,6,1,8,ivory);
          box(s*13,17,11,6,2,2,indigo);
          post(s*6,17,3,15,beam);
        }
        roof(0,17,14,9,5,4,tile,2); hedge(14,14);
      } else if(shop) {
        for(let i=-12;i<=12;i++) {
          for(let j=0;j<=6;j++) {
            const z=18-round(j*.66);
            post(i,j+9,z-(j===6?3:1),z, i%6===0 ? ivory : variant?red:0x226179);
          }
        }
        for(const s of signs)lantern(s*14,12,11);
        box(16,15,4,0,0,29,beam);
        box(16,15,20,3,2,12,red);
        box(16,15,32,4,3,2,indigo);
        box(16,17,23,1,0,6,ivory);
        box(19,15,23,0,1,6,ivory);
        rice(-10,16);
      } else {
        lantern(6,10,8);
        rice(-11,13); hedge(15,13);
      }
    }
    function drum(x,y,z,radius,h,c,windows=false,cap=false) {
      for(let i=-radius;i<=radius;i++) for(let j=-radius;j<=radius;j++) {
        const d=i*i+j*j;
        if(d>radius*radius)continue;
        if(d<max(1,radius-2)**2 && !cap) {
          post(x+i,y+j,z,z+h-1,c);
          continue;
        }
        const angle=Math.atan2(j,i);
        const sector=round((angle+2*PI)*16/PI)%32;
        const face=(5+sector)<<24;
        if(cap) {
          const vein=cos(angle*16);
          if(vein>.96 && radius>5)put(x+i,y+j,z,tint(c,1.24)|face);
          else put(x+i,y+j,z,c|face);
        } else {
          post(x+i,y+j,z,z+h-1,c|face);
          const part=cos((radius<9?7:12)*angle);
          if(windows && part>.44)
            post(x+i,y+j,z+3,z+h-5+round((part-.44)*4),indigo);
        }
      }
    }
    function crown(x,y,z,r,h,c,bulb=false) {
      for(let k=0;k<=h;k++) {
        const t=k/h;
        const a=round(r*(bulb?sqrt(1-t*t):1-t));
        drum(x,y,z+k,a,1,tint(c,(k%7===0?.92:1)*(.85+t*.35)),false,true);
      }
      post(x,y,z+h,z+h+10,gold);
      box(x,y,z+h+3,1,1,2,flash);
    }
    function mosque() {
      foundation(0,0,0,43,40,7,ivory);
      box(0,0,7,32,28,32,ivory);
      for(const [u,v] of sides) for(const i of [-18,0,18]) {
        const b=u?33:29;
        for(let j=-7;j<=7;j++) {
          const x=u*b+v*(j+i), y=v*b+u*(j+i), k=abs(j);
          const cap=35-round(12*(k/7)**1.4);
          post(x,y,7,cap, k<4 && i===0 ? timber:indigo);
          post(x,y,cap+1,cap+3,0x2c8889);
          put(x,y,cap+4,gold);
          if(k===7)post(x,y,7,36,0x2c8889);
          if(k===5)post(x,y,7,cap,0x2f5a72);
        }
      }
      box(0,0,36,33,29,2,gold);
      box(0,0,39,34,30,3,0x386885);
      drum(0,0,42,27,17,ivory,true);
      drum(0,0,59,28,3,gold);
      crown(0,0,62,28,30,0x1ba6ac,true);
      // 月形の頂華と六色の彩釉帯。
      for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++) {
        if(i*i+j*j<=36 && (i-3)**2+(j-2)**2>25)box(i,0,106+j,0,1,1,gold);
      }
      const glaze=[0x286c8e,0x1cacac,ivory,0x296192,gold,0x1cacac];
      for(const [u,v] of sides) for(let i=-26;i<=26;i++) {
        const b=u?33:29, x=u*b+v*i, y=v*b+u*i;
        put(x,y,35,glaze[(i+30)%6]);
        put(x,y,9,glaze[(i+31)%6]);
      }
      for(const s of signs) {
        const x=s*39, y=-s*32;
        drum(x,y,5,7,80,ivory);
        for(const k of [34,63,85]) {
          drum(x,y,k,9,4,0x287893);
          drum(x,y,k+4,9,2,gold);
        }
        drum(x,y,90,5,19,ivory,true);
        crown(x,y,109,8,28,0x2f98aa);
        for(const b of signs) {
          drum(x,b*30,5,10,34,ivory,true);
          crown(x,b*30,39,11,11,0x287893,true);
        }
      }
    }
    function european() {
      const pale=0xd1c4a5;
      foundation(0,0,0,45,40,31,pale,.06);
      for(const [u,v] of sides) for(let i=-33;i<=33;i+=6)
        box(i*v+42*u,i*u+37*v,31,1,1,5,pale);
      for(const s of signs) for(const b of signs) {
        const x=s*35,y=b*33,h=b>0?46:59;
        drum(x,y,0,12,h,pale);
        for(let k=6;k<h-23;k+=7)drum(x,y,k,12,1,0xb79b77);
        drum(x,y,h-20,12,18,pale,true);
        drum(x,y,h-2,13,4,stone);
        crown(x,y,h+2,14,27,0x3f5978);
      }
      foundation(0,0,31,22,18,51,pale,0);
      for(let k=0;k<3;k++) {
        const z=31+k*17;
        box(0,0,z,23,19,2,stone);
        for(const [u,v] of sides)for(const i of [-11,0,11]) {
          for(let m=-3;m<=3;m++) {
            const b=u?23:19, x=u*b+v*(i+m), y=v*b+u*(i+m), h=z+14-abs(m);
            post(x,y,h,h+2,ivory);
            post(x,y,z+4,h-1, m===0 ? oak : indigo);
            put(x,y,z+4,ivory);
          }
        }
      }
      roof(0,0,82,25,21,32,0x3f5978,0,false,11);
      banner(0,0,115,red);
      for(let i=-9;i<=9;i++) {
        const cap=13+round(sqrt(81-i*i));
        post(i,41,0,cap, i%4 ? beam:ink);
        post(i,41,cap+1,cap+3,ivory);
        if(abs(i)===2)put(i,41,8,gold);
        if(i%4===0)put(i,41,13,oak);
      }
    }
    function chinese() {
      foundation(0,0,0,49,39,27,stone,.10);
      for(let i=-10;i<=10;i++) {
        const cap=10+round(sqrt(100-i*i));
        post(i,40,0,cap,i%5 ? red : beam);
        post(i,40,cap+1,cap+3,ivory);
        if(i%3===0)for(let k=3;k<cap;k+=4)put(i,40,k,gold);
      }
      for(const s of signs) {
        post(s*17,38,1,19,red);
        box(s*17,38,17,3,2,7,red);
        box(s*17,38,20,3,2,1,0xff8854);
        box(s*17,38,24,3,2,1,gold);
      }
      railing(27,47,37,ivory);
      for(let k=0;k<3;k++) {
        const z=28+k*32,w=36-7*k,d=w-9;
        hall(0,0,z,w,d,22,red,red,9,6);
        railing(z+2,w+4,d+4,red);
        box(0,0,z+19,w+4,d+4,3,0x237a70);
        roof(0,0,z+22,w+11,d+11,16,0xe59224,9,true);
        for(const s of signs)lantern(s*w,d+3,z+11);
      }
    }
    switch(kind) {
      case 'castle': keep(); break;
      case 'china': chinese(); break;
      case 'europe': european(); break;
      case 'dome': mosque(); break;
      default: street();
    }

    // 各断面から露出した画素を下から順に抽出。8バイトで位置・法線・色を保持する。
    let data=new Uint32Array((height*width*8+plane*6));
    let size=0;
    let left=0, down=0, up=0;
    for(let z=0;z<height;z++) for(let y=1-r;y<r;y++) {
      let p=origin+z*plane+y*width+1-r;
      for(let x=1-r;x<r;x++,p++) {
        let c=vox[p];
        if (!c)continue;
        const top=!vox[p+plane], side=!vox[p+1]?1:!vox[p-1]?2:!vox[p+width]?3:!vox[p-width]?4:0;
        if(!top && !side && vox[p+1+plane] && vox[p-1+plane] &&
          vox[p+width+plane] && vox[p-width+plane]) continue;
        const normal=(c>>>24) || (top ? 0 : side);
        if(!top && vox[p+plane*5+3] && vox[p+plane*5-3])c=tint(c,.76);
        if(size===data.length) {
          const more=new Uint32Array(size*2);
          more.set(data);
          data=more;
        }
        data[size++]=(x+128) | (y+128)<<8 | z<<16 | normal<<24;
        data[size++]=c&0xffffff;
        const reach=sqrt(x*x+y*y);
        left=max(left,reach); up=max(up,z+reach*.5); down=max(down,reach*.5-z);
      }
    }
    return {slices:data.slice(0,size), x:Math.ceil(left)+3, y:Math.ceil(up)+3, bottom:Math.ceil(down)+3};
  }

  const models=new Map();
  window.clearStacks=()=>models.clear();
  window.stackBytes=()=>{
    let n=0;
    for(const m of models.values())n+=m.slices.byteLength;
    return n;
  };
  window.makeStack=(kind,stage,variant,angle)=>{
    // 同じ造形の段階と配色は同じ断面を再利用。
    const id=kind+(kind==='castle'||kind==='town'?stage:'')+
      (['shop','samurai','town','market','store','farm'].includes(kind)?variant:'');
    if(!models.has(id))models.set(id,model(kind,stage,variant));
    const {slices,x,y,bottom}=models.get(id);
    const canvas=document.createElement('canvas');
    const w=canvas.width=x*2+1, h=canvas.height=y+bottom+1;
    const ctx=canvas.getContext('2d');
    const frame=ctx.createImageData(w,h), pixels=new Uint32Array(frame.data.buffer);
    const a=angle+PI/4,c=cos(a),s=sin(a);
    const light=[1.04,.89-.24*c,.89+.24*c,.89+.24*s,.89-.24*s];
    if(kind==='europe'||kind==='dome')for(let i=0;i<32;i++)light.push(.91-.29*cos(a+i*PI/16));
    const inkRGBA=0xff2e2224;
    const score=new Int32Array(w*h);
    // 12ビットの小数で回転を積和に絞り、調光は重なりを解いた最前面の画素だけに行う。
    const C=round(c*4096), S=round(s*4096);
    for(let i=0;i<slices.length;i+=2) {
      const p=slices[i], color=slices[i+1]|(p&0xff000000);
      const u=(p&255)-128,v=(p>>8&255)-128,z=p>>16&255;
      const px=u*C-v*S, py=(u*S+v*C)>>1, X=x+(px>>12), Y=y+((py+2048)>>12)-z;
      const idx=Y*w+X, delta=px&4095;
      // 回転で重なる断面内の画素は手前を優先。薄い格子が後ろの壁で潰れるのを避ける。
      const depth=10*(((z+100)<<12)+py);
      if(score[idx]<depth-7*delta) {
        score[idx]=depth-7*delta;
        pixels[idx]=color;
      }
      if(score[idx+1]<depth-7*(4096-delta)) {
        pixels[idx+1]=color;
        score[idx+1]=depth-7*(4096-delta);
      }
    }
    // 高コントラストな背景でも細い棟や手摺が途切れないよう輪郭を一画素置く。
    for(let i=w;i<pixels.length-w;i++) {
      const col=pixels[i];
      if(col) {
        const k=light[col>>>24];
        pixels[i]=0xff000000 | min(255,(col>>16&255)*k) |
          min(255,(col>>8&255)*k)<<8 | min(255,(col&255)*k)<<16;
      } else if(score[i-1]||score[i+1]||score[i-w]||score[i+w])pixels[i]=inkRGBA;
    }
    ctx.putImageData(frame,0,0);
    return {canvas,x,y};
  };
})();
