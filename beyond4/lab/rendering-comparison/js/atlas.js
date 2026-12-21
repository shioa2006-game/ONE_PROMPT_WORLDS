/* L0・L1は全方式で共通。世界設計図の調査反映案Rを読み取り、北を上にして描く。
 * 海岸線・湖・河川は Natural Earth 1:50m。出典と精度は ../world-design/SOURCES.md。
 * 箱庭のタイルとは接続せず、安土の経緯度を拡縮の基準にする。 */
window.AtlasView = (() => {
  'use strict';
  const W = window.WORLD_DESIGN;
  const {geo:G, territory:T, meta} = W;
  const {lon0,lon1,lat0,lat1} = meta.window;
  const k = Math.cos(meta.proj.phi0*Math.PI/180);
  const X = lon => (lon-lon0)*k, Y = lat => lat1-lat;
  const width = X(lon1), height = Y(lat0);
  const D = W.derive('R'), base = D.byCity.get('azuchi');
  const ax = X(base.lon), ay = Y(base.lat);
  const ink = '#102726', gold = '#ffe392', paper = '#fff1ce';
  const serif = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
  const sans = '"Yu Gothic UI",Meiryo,sans-serif';
  let paths, whole, detail, grain, margin;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const mix = (a,b,t) => a+(b-a)*t;

  function canvas(w,h) {
    const c = document.createElement('canvas');
    c.width=Math.ceil(w); c.height=Math.ceil(h);
    return c;
  }

  function buildPaths() {
    // 一つの弧を両側の区画で共有する。負番号は終点から始点へたどる。
    const append = (p,r,reverse=false,move=true) => {
      for(let i=0; i<r.length; i+=2) {
        const j=reverse ? r.length-2-i : i;
        const x=X(r[j]*G.unit), y=Y(r[j+1]*G.unit);
        if(i===0 && move) p.moveTo(x,y); else p.lineTo(x,y);
      }
    };
    function rings(data) {
      const p=new Path2D();
      for(const r of data) { append(p,r); p.closePath(); }
      return p;
    }
    const regions=T.rings.map((rings,i)=>{
      const p=new Path2D();
      for(const ring of rings) {
        ring.forEach((ref,j)=>append(p,T.arcs[Math.abs(ref)-1],ref<0,j===0));
        p.closePath();
      }
      const color = D.nById.get(D.owner[i])?.color;
      return {p, color:color || (W.provinces[i].kind==='out'?'#998d78':'#aea785')};
    });
    const borders=new Path2D(), rivers=new Path2D(), mainRivers=new Path2D();
    T.arcs.forEach((r,i)=>{
      const a=T.pair[2*i]-1,b=T.pair[2*i+1]-1;
      if(a>=0 && b>=0 && D.owner[a]!==D.owner[b]) append(borders,r);
    });
    for(const [rank,r] of G.rivers) append(rank<=5?mainRivers:rivers,r);
    function routes(data) {
      const p=new Path2D();
      for(const route of data) {
        let first=true;
        for(const v of route.via) {
          if(v===null) { first=true; continue; }
          const city=D.byCity.get(v);
          const [x,y]=city ? [city.lon,city.lat] : W.landings[v]?.slice(2) || v;
          if(first) p.moveTo(X(x),Y(y)); else p.lineTo(X(x),Y(y));
          first=false;
        }
      }
      return p;
    }
    return {regions,borders,mainRivers,rivers,land:rings(G.land),lakes:rings(G.lakes),
      roads:routes(W.roads),lanes:routes(W.sealanes)};
  }

  // 紙の繊維と波紋は小さな反復模様。濃淡は位置だけで決まり、停止時にちらつかない。
  function texture() {
    const c=canvas(173,131), g=c.getContext('2d');
    let seed=1582;
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<5500;i++) {
      g.fillStyle=i%2?'#ffe4a608':'#04231e0b';
      g.fillRect(Math.floor(r()*173),Math.floor(r()*131),1+Math.floor(r()*2),1);
    }
    return c;
  }

  function waves() {
    const c=canvas(72,36),g=c.getContext('2d');
    g.fillStyle='#102f37';g.fillRect(0,0,72,36);
    g.lineWidth=1;g.strokeStyle='#57858633';g.beginPath();
    for(let row=0;row<3;row++) {
      for(let i=0;i<2;i++) {
        const u=(2*i+(row%2))*36,v=row*18;
        for(let r=5;r<=34;r+=5) {
          g.moveTo(u-r,v);g.arc(u,v,r,Math.PI,2*Math.PI);
        }
      }
    }
    g.stroke();
    return c;
  }

  // 屏風絵風の山形。実測標高とは無関係な装飾で、政治境界や経路には使わない。
  function peaks(g) {
    const ranges=[
      [[71,36],[78,32],[86,29],[94,28],[98,30]],[[93,28],[101,24],[103,18]],
      [[67,40],[74,43],[84,44],[88,47]],[[89,49],[96,46],[105,42]],
      [[105,54],[118,57],[128,56],[141,60]],[[52,66],[56,60],[58,53]],
      [[37,43],[46,41]],[[7,44],[11,46],[16,47]],[[11,62],[17,67]],
      [[28,40],[34,38],[41,38]],[[47,36],[51,31],[58,28]],
      [[127,41],[128,38],[128,36]],[[123,44],[125,48]],
      [[131,33],[131,31.9]],[[132,34.7],[134,35.1]],
      [[133,33.7],[134,33.9]],[[136.5,35.7],[138,36.4],[139,37]],
      [[139.5,37.2],[140.8,39.1],[141,40.5]],[[142,42.7],[143,44.4]]
    ];
    const front=new Path2D(), back=new Path2D(), snow=new Path2D();
    let seed=358;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(const ridge of ranges) {
      for(let i=1;i<ridge.length;i++) {
        const [a,b]=ridge[i-1],[u,v]=ridge[i];
        const step=a>120 ? .26 : .79;
        const len=Math.hypot((u-a)*k,v-b);
        for(let d=0;d<len;d+=step*.54) {
          const x=X(mix(a,u,d/len))+(rand()-.5)*step;
          const y=Y(mix(b,v,d/len))+(rand()-.5)*step*1.65;
          const r=step*(rand()*.57+.48);
          front.moveTo(x-r*.9,y); front.lineTo(x,y-r); front.lineTo(x-r*.2,y); front.closePath();
          back.moveTo(x-r*.2,y); back.lineTo(x,y-r); back.lineTo(x+r*.8,y); back.closePath();
          snow.moveTo(x-r*.34,y-r*.65); snow.lineTo(x,y-r); snow.lineTo(x+r*.3,y-r*.66);snow.closePath();
        }
      }
    }
    g.fillStyle='#50402e54';g.fill(back);
    g.fillStyle='#fff0b947';g.fill(front);
    g.fillStyle='#fff9e09c';g.fill(snow);
  }

  function makeMap(res,x,y,w,h) {
    const img=canvas(w*res,h*res), g=img.getContext('2d');
    paths ||= buildPaths();
    const {regions,borders,land,lakes,rivers,mainRivers} = paths;
    g.setTransform(res,0,0,res,-x*res,-y*res);
    g.lineJoin='round';
    function stroke(p,col,lw) {
      g.strokeStyle=col; g.lineWidth=lw; g.stroke(p);
    }
    // 生成りの縁取りを残して海岸と領土を分け、縮小しても島の輪郭を維持する。
    g.fillStyle='#174952'; g.fillRect(0,0,width,height);
    for(const [t,c] of [[1.05,'#47858144'],[.53,'#68b6a255'],[.22,'#99c5ac77']]) {
      stroke(land,c,t*Math.sqrt(16/res));
    }
    g.fillStyle='#cbbb91'; g.fill(land,'evenodd');
    g.save(); g.clip(land,'evenodd');
    for(const {p,color} of regions) {
      g.fillStyle=color; g.fill(p,'evenodd');
      stroke(p,color,.09);
    }
    const shade=g.createLinearGradient(0,0,0,height);
    shade.addColorStop(0,'#ffeac85c'); shade.addColorStop(.5,'#f3d7883a');
    shade.addColorStop(1,'#63532e48');
    g.fillStyle=shade; g.fillRect(0,0,width,height);
    peaks(g);
    stroke(mainRivers,'#346270b0',.055);
    if(res>20) stroke(rivers,'#31657487',.026);
    const line=.10*Math.sqrt(16/res);
    stroke(borders,'#ffebbaaa',line*2);
    stroke(borders,'#47352a',line);
    g.restore();
    g.fillStyle='#2e666e'; g.fill(lakes,'evenodd');
    for(const p of [land,lakes]) {
      stroke(p,'#183234',line*1.7);
      stroke(p,'#ede1b2',line*.65);
    }
    return {img,res,x,y};
  }

  // 全域1枚と、拡大中の周辺1枚だけを保持。文字と移動する旗は原寸で合成する。
  function background(g,w,h,s,tx,ty) {
    // 計測は各キャンバスの生成命令まで。非同期のGPU処理は含まない。
    let built=0;
    function timeBuild(fn) {
      const t=performance.now(), value=fn();
      built+=performance.now()-t;
      return value;
    }
    const x=clamp(-tx/s,0,width), y=clamp(-ty/s,0,height);
    const right=clamp((w-tx)/s,0,width), bottom=clamp((h-ty)/s,0,height);
    let sheet;
    if(s<=22 || right-x>49 || bottom-y>40) {
      sheet=whole ||= timeBuild(()=>makeMap(16,0,0,width,height));
    } else {
      const cw=50,ch=41;
      if(!detail || detail.x>x || detail.y>y || detail.x+cw<right || detail.y+ch<bottom) {
        const dx=clamp((x+right-cw)/2,0,width-cw), dy=clamp((y+bottom-ch)/2,0,height-ch);
        detail=timeBuild(()=>makeMap(46,dx,dy,cw,ch));
      }
      sheet=detail;
    }
    const {img,res}=sheet;
    g.imageSmoothingEnabled=true;
    if(tx>0||ty>0||tx+width*s<w||ty+height*s<h) {
      margin ||= timeBuild(waves);
      g.fillStyle=g.createPattern(margin,'repeat');g.fillRect(0,0,w,h);
    }
    g.drawImage(img,tx+sheet.x*s,ty+sheet.y*s,img.width*s/res,img.height*s/res);
    g.save(); g.translate(tx,ty); g.scale(s,s);
    g.beginPath(); g.rect(0,0,width,height); g.clip();
    const grid=s<10?15:s<32?5:2;
    g.strokeStyle='#f3e2a622'; g.lineWidth=.8/s; g.beginPath();
    for(let x=Math.ceil(lon0/grid)*grid;x<lon1;x+=grid) { g.moveTo(X(x),0);g.lineTo(X(x),height); }
    for(let y=Math.ceil(lat0/grid)*grid;y<lat1;y+=grid) { g.moveTo(0,Y(y));g.lineTo(width,Y(y)); }
    g.stroke();
    if(s>9) {
      g.strokeStyle='#5a3e2999';g.lineWidth=2.7/s;g.stroke(paths.roads);
      g.strokeStyle='#ffebb4dd';g.lineWidth=1.1/s;g.stroke(paths.roads);
      g.strokeStyle='#f4d681aa';g.lineWidth=1.2/s;g.setLineDash([4/s,4/s]);g.stroke(paths.lanes);
    }
    g.restore();
    grain ||= timeBuild(texture);
    g.fillStyle=g.createPattern(grain,'repeat'); g.fillRect(0,0,w,h);
    g.strokeStyle='#e9ca82bc';g.lineWidth=1;
    g.strokeRect(tx,ty,width*s,height*s);
    g.strokeStyle='#e9ca8244';g.strokeRect(tx-4,ty-4,width*s+8,height*s+8);
    g.fillStyle='#e9ca82a4';
    for(const u of [tx,tx+width*s]) for(const v of [ty,ty+height*s]) {
      g.fillRect(Math.round(u)-3,Math.round(v)-3,6,6);
    }
    return built;
  }

  // 旗は検証用の地点。軍団の数・座標・進路を史実として扱わない。
  const flags=[[136.93,35.31,true],[138.58,35.14,false],[132.31,34.45,false],
    [127.2,37.4,false],[117.4,39.55,false]];
  function banner(g,x,y,friend,time) {
    g.save(); g.translate(x,y);
    const dx=Math.round(Math.sin(time*4+(friend?1:0))*1.2);
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    rect(-3,-1,7,3,ink);rect(-1,-22,3,23,ink);rect(0,-20,1,20,gold);
    rect(-1,-23,3,3,gold);rect(1,-19,14+dx,15,ink);
    rect(2,-18,12+dx,13,friend?'#215dba':'#c63325');
    rect(2,-8,12+dx,2,gold);
    rect(5,-15,6,4,paper);rect(6,-16,4,6,paper);rect(7,-14,2,2,ink);
    g.restore();
  }

  // 小さな都市記号。地域図では門の両脇に楼を置き、中央の帯を領主の色で塗る。
  function city(g,c,x,y,r) {
    const fill=D.nById.get(c.nation).color;
    const box=(dx,dy,w,h,col)=>{g.fillStyle=col;g.fillRect(x+dx,y+dy,w,h);};
    if(r<5) {
      box(-r,-r,2*r+1,2*r+1,ink);
      box(1-r,1-r,2*r-1,2*r-1,paper);
      if(r>2) box(-1,-1,3,3,fill);
      return;
    }
    box(-5,-5,11,11,ink);
    box(-4,-4,9,9,paper);
    box(-1,-5,3,2,ink);
    box(-4,-2,9,3,fill);
    box(-1,2,3,3,ink);
    for(const dx of [-3,3]) box(dx,-3,1,3,ink);
  }

  const powers=[
    ['ming',110,31],['russia',47,59],['ottoman',36,35],['mughal',80,24],
    ['safavid',55,31],['kazakh',66,49],['france',2,47],['spain',-4,40],
    ['joseon',127.3,39.6],['khalkha',103,47],['sibir',71,60],
    ['jurchen',128,45],['tibet',88,31],['ayutthaya',101,15]
  ];
  const focus=['azuchi','beijing','istanbul','moscow','sikri','lisbon','london','cairo',
    'nanjing','malacca','karakorum','samarkand','ayutthaya','manila'];
  const cities=D.cities.slice().sort((a,b)=>{
    const score=c=>focus.includes(c.id)?100-focus.indexOf(c.id):c.tier;
    return score(b)-score(a);
  });

  function draw(g,w,h,z,panX=0,panY=0,time=0,armies=true) {
    g.save(); g.beginPath(); g.rect(0,0,w,h); g.clip();
    const s0=Math.max(1,Math.min((w-32)/width,(h-118)/height));
    const s1=Math.max(s0,Math.min((w-32)/11,(h-100)/8.8));
    const s=s0*(s1/s0)**(z**1.45);
    const glide=z*z*(3-2*z);
    const offset=w-width*s;
    const tx=(offset>0 ? offset/2 : Math.max(offset,w/2-ax*s))+panX;
    const ty=h/2+(ay-height/2)*s0*(1-glide)-ay*s+panY;
    const px=lon=>Math.round(tx+s*X(lon)), py=lat=>Math.round(ty+s*Y(lat));
    const built=background(g,w,h,s,tx,ty);
    g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
    const occupied=[];
    function reserve(x,y,r,b) {
      if(x-r<Math.max(3,tx+2)||x+r>Math.min(w-3,tx+width*s-2)||y-b<3||y+b>h-3||
        occupied.some(([u,v,a,d])=>Math.abs(x-u)<r+a && Math.abs(y-v)<b+d)) return false;
      occupied.push([x,y,r,b]);
      return true;
    }
    function label(name,x,y,n,col,outline,font=sans) {
      g.font='bold '+n+'px '+font;g.strokeStyle=outline;g.lineWidth=3;
      g.strokeText(name,x,y);g.fillStyle=col;g.fillText(name,x,y);
    }
    const bx=px(base.lon),by=py(base.lat);
    occupied.push([bx,by,13,13]);
    const size=w<600?12:14;
    const name=z>=.5?'安土城':'安土';
    const lx=clamp(bx,29,w-29),ly=by+24;
    if(bx>=0&&bx<w) occupied.push([lx,ly,31,14]);
    function countries() {
      for(const [id,lon,lat] of powers) {
        const x=px(lon),y=py(lat),n=size+(id==='ming'?5:1),text=D.nById.get(id).label;
        if(reserve(x,y,n*text.length/2+3,n*.6)) label(text,x,y,n,ink,'#f3e4b4c4',serif);
      }
    }
    if(z<.5) countries();
    const dots=[];
    for(const c of cities) {
      if(c===base || (z<.5 && c.tier===1 && !focus.includes(c.id))) continue;
      const x=px(c.lon),y=py(c.lat),r=z>=.5?5:focus.includes(c.id)?3:2;
      if(reserve(x,y,r+1,r+1)) dots.push({c,x,y,r});
    }
    if(armies && z>=.5) {
      for(const [lon,lat,friend] of flags) {
        const x=px(lon),y=py(lat);
        for(const [dx,dy] of [[0,0],[0,-15],[-18,-10],[12,-10],[18,0]]) {
          if(!reserve(x+dx+6,y+dy-10,10,13)) continue;
          if(dx||dy) {
            g.strokeStyle=ink;g.lineWidth=1.5;g.beginPath();
            g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
          }
          banner(g,x+dx,y+dy,friend,time);
          break;
        }
      }
    }
    for(const {c,x,y,r} of dots) {
      city(g,c,x,y,r);
      if(z<.5 && !focus.includes(c.id)) continue;
      if(s<16 && c.tier<2 && !focus.includes(c.id) && !['yoshida','hakata','busan'].includes(c.id)) continue;
      const t=c.name,n=size-1,hw=t.length*n/2+4;
      for(const [u,v] of [[x,y+r+11],[x,y-r-11],[x+r+hw+1,y],[x-r-hw-1,y],
                           [x+hw*.65,y+r+12],[x-hw*.65,y+r+12],
                           [x+hw*.65,y-r-12],[x-hw*.65,y-r-12]]) {
        if(reserve(u,v,hw,n*.65)) { label(t,u,v,n,paper,ink); break; }
      }
    }
    if(z>=.5) countries();
    if(s>=38) {
      for(const [id,lon,lat] of [['oda',137.4,36.65],['hojo',140.5,37.45],
        ['kyushu',130.9,32.4],['mori',133.5,33.75]]) {
        const x=px(lon),y=py(lat),text=D.nById.get(id).label;
        if(reserve(x,y,size*text.length/2+2,9)) label(text,x,y,size,ink,'#f3e4b4c4',serif);
      }
    }
    for(const [text,lon,lat] of [['イ ン ド 洋',76,1],['太 平 洋',143,27],['日 本 海',134,38.7],['東 シ ナ 海',125,30]]) {
      const x=px(lon),y=py(lat);
      if(reserve(x,y,50,10)) label(text,x,y,size,'#aed2c0','#16383f',serif);
    }
    if(bx>=0&&bx<w) {
      g.beginPath();g.arc(bx,by,10,0,Math.PI*2);
      g.fillStyle=ink;g.fill();g.lineWidth=2;g.strokeStyle=gold;g.stroke();
      for(const [i,a] of [[-5,5],[-1,9],[3,13]]) {
        g.fillStyle=paper;g.fillRect(bx-(a-3)/2,by+i+1,a-3,3);
        g.fillStyle=gold;g.fillRect(bx-(a-1)/2,by+i,a,1);
      }
      g.fillStyle=gold;g.fillRect(bx,by-8,1,3);
      g.fillStyle=ink;g.fillRect(lx-25,ly-10,50,20);
      g.strokeStyle=gold;g.lineWidth=1;g.strokeRect(lx-25.5,ly-10.5,51,21);
      label(name,lx,ly,14,gold,ink,serif);
    }
    g.restore();
    return built;
  }
  function clear() {
    for(const c of [whole?.img,detail?.img,grain,margin]) if(c) c.width=c.height=0;
    whole=detail=grain=margin=paths=null;
  }
  function bytes() {
    return [whole?.img,detail?.img,grain,margin].reduce((n,c)=>n+(c?c.width*c.height*4:0),0);
  }
  return {draw,clear,bytes};
})();
