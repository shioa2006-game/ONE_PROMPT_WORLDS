// 暁環 ― セナとオルドの肖像
// このファイルの造形寸法は mm。顔の正面は +Z、両目の間がローカル原点。
(() => {
  'use strict';
  const T = THREE;
  const { PI, sin, cos, sqrt, abs, exp, max, min, pow } = Math;
  const tau = PI * 2;
  const clamp = (a, lo=0, hi=1) => min(hi, max(lo, a));
  const mix = (a,b,t) => a + (b-a)*t;
  const bell = (v,s=1) => exp(-v*v/(s*s));
  const V = (...p) => new T.Vector3(...p);
  const cols = new Map();
  function color(c) {
    if (c.isColor) return c;
    if (!cols.has(c)) cols.set(c,new T.Color(c));
    return cols.get(c);
  }
  const tint = (a,b,f) => color(a).clone().lerp(color(b),clamp(f));
  // 制御断面間の補間。位置と太さ、断面のひねりに同じ媒介変数を使う。
  function spline(path,t) {
    const s = clamp(t)*(path.length-1), i = min(path.length-2, Math.floor(s)), q = s-i;
    const a = path[max(0,i-1)], b = path[i], c = path[i+1], d = path[min(i+2,path.length-1)];
    return b.map((x,j) => x + .5*q*((c[j]-a[j]) + q*((2*a[j]-5*x+4*c[j]-d[j]) + q*(3*x-3*c[j]+d[j]-a[j]))));
  }
  const gold = 0xffcc6b, edge = 0xffefb3, bronze = 0xb96c2d, goldDeep = 0x794123;
  const ink = 0x120f23, dark = 0x141832, blue = 0x253663, blue2 = 0x47649b;
  const coral = 0xe53727, vermilion = 0xff7a42, wine = 0x89162a;
  const turquoise = 0x20e8d6, deepTeal = 0x008e99, cream = 0xfff2cf;

  window.makeHead = function makeHead(enemy=false) {
    const root = new T.Group(), base = new T.Group();
    root.add(base);
    base.scale.setScalar(.001);
    root.name = enemy ? '日喰いの面' : '暁の冠';
    const mats = {
      skin: new T.MeshPhongMaterial({specular:0x200e0a, shininess:21, emissive:0x200c08}),
      silk: new T.MeshPhongMaterial({specular:0x344065, shininess:49, emissive:0x020411}),
      metal: new T.MeshPhongMaterial({specular:0xb89570, shininess:69, emissive:0x0d0504, flatShading:true}),
      gem: new T.MeshBasicMaterial()
    };
    for (const mat of Object.values(mats)) {
      mat.vertexColors = true;
      mat.side = T.DoubleSide;
    }
    const bins = new Map();
    let owner = base;
    function group(x=0,y=0,z=0) {
      const g = new T.Group();
      g.position.set(x,y,z);
      base.add(g);
      return g;
    }
    // 剛体と材質単位で頂点を集める。細線・毛束・睫毛も別の描画呼び出しを生まない。
    function bucket(type) {
      if (!bins.has(owner)) bins.set(owner,{});
      const bin = bins.get(owner);
      return bin[type] ||= {p:[], c:[], idx:[], morph:[],focus:[],gaze:[[],[],[]]};
    }
    function put(b,[x,y,z,col,to,focus,gaze]) {
      const c = color(col);
      b.p.push(x,y,z);
      b.c.push(c.r,c.g,c.b);
      if (to) b.morph.push(...to);
      else if (b.morph.length) b.morph.push(x,y,z);
      if (focus) b.focus.push(...focus);
      if (owner===eyes && focus) {
        for (let i=0;i<b.gaze.length;i++) b.gaze[i].push(...(gaze?gaze[i]:[x,y,z]));
      }
    }
    function grid(type,n,m,f,rev=false) {
      const b=bucket(type), start=b.p.length/3;
      for (let j=0;j<=m;j++) for (let i=0;i<=n;i++) {
        put(b,f(i/n,j/m,i,j));
        if (!i||!j) continue;
        const k = start+j*(n+1)+i, a=k-n-2, d=k-1, r=a+1;
        if (rev) b.idx.push(a,d,r, d,k,r);
        else b.idx.push(a,r,d, d,r,k);
      }
    }
    // 楕円断面の束。断面は進行方向と指定された外向き法線から計算する。
    function lock(type,path,normal,shade,n=8,m=(path.length-1)*3,streaks=[]) {
      let pos, cross, out, w,h;
      function frame(v) {
        const [x,y,z,hw,hh=hw] = spline(path,v);
        pos=V(x,y,z); w=max(.036,hw); h=max(.036,hh);
        const tangent = V(...spline(path,v+.002)).sub(V(...spline(path,v-.002))).normalize();
        cross = V(...normal).cross(tangent).normalize();
        out = tangent.cross(cross);
      }
      grid(type,n,m,(u,v,i) => {
        if (!i) frame(v);
        const a=tau*u;
        const q=pos.clone().addScaledVector(cross,w*cos(a)).addScaledVector(out,h*sin(a));
        return [q.x,q.y,q.z,typeof shade==='function'?shade(u,v,i):shade];
      });
      // 同じ流線上に、両端が細くなる反射と陰を描く。
      for(const [a0,off,span,hex,start=.05,end=.95] of streaks){
        grid(type,1,m,(u,v,i)=>{
          if(!i) frame(mix(start,end,v));
          const a=PI*.5+a0+v*off+(u-.5)*span*sin(v*PI);
          const q=pos.clone().addScaledVector(cross,(w+.26)*cos(a)).addScaledVector(out,(h+.26)*sin(a));
          return [q.x,q.y,q.z,hex];
        });
      }
    }
    function bead(type,x,y,z,rx,ry,rz,shade,n=8,m=5) {
      grid(type,n,m,(u,v,i,j)=>{
        const a=tau*u, b=(v-.5)*PI;
        return [x+rx*cos(b)*sin(a), y+ry*sin(b), z+rz*cos(b)*cos(a),
          typeof shade==='function'?shade(u,v,i,j):shade];
      });
    }
    function hoop(x,y,z,rx,ry,r,shade,angle=0) {
      grid('metal',20,5,(u,v)=>{
        const a=tau*u,b=tau*v,dx=cos(a)*(rx+r*cos(b)),dz=r*sin(b);
        return [x+dx*cos(angle)+dz*sin(angle), y+sin(a)*(ry+r*cos(b)), z-dx*sin(angle)+dz*cos(angle),
          tint(shade,bronze,.32-.36*sin(a)+.25*cos(b))];
      });
    }
    function facet(type,pts,c) {
      const b=bucket(type),start=b.p.length/3;
      for(const p of pts) put(b,[...p.slice(0,3),p[3]??c]);
      for(let j=2;j<pts.length;j++) b.idx.push(start,start+j-1,start+j);
    }
    // 金の石座とカットした石。日輪の刻印に共通の菱形を繰り返す。
    function jewel(x,y,z,w,h,hot=false) {
      const hi=hot?0xffed94:0xc6ffff, light=hot?0xff9f28:turquoise, low=hot?0xc42c15:deepTeal;
      const corners=(r,d)=>[[x,y+h*r,z+d],[x+w*r,y,z+d],[x,y-h*r,z+d],[x-w*r,y,z+d]];
      const rim=corners(1,0), top=corners(.75,1.5);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        facet('metal',[rim[i],rim[j],top[j],top[i]],[gold,bronze,gold,edge][i]);
        facet('gem',[top[i],top[j],[x-w*.15,y+h*.21,z+w*.55+1.5]],[light,low,light,hi][i]);
      }
    }

    const eyes=group(), mouth=group(), hair=group(), pendants=[];
    function sena() {
      // 顎から頭頂までのレベル毎に幅・顔面・後頭部奥行きを変化させる。
      // 頬骨、眼窩、鼻筋、鼻翼、人中、上下唇は連続面上に起伏を加算する。
      const profile=[
        [-132,4,63,49],[-129,19,76,36],[-120,39,83,9],[-108,55,87,-21],
        [-95,67,91, -53],[-80,75,96,-87],[-60,84,98,-111],[-39,92,99,-122],
        [-20,97,103,-127],[0,98,105,-129],[20,97,107,-130],[40,98,105,-128],
        [60,98,102,-124],[80,93,95,-119],[102,83,82,-108],[125,63,58,-82],
        [139,38,30,-55],[145,1,-9,-10]
      ];
      const rows=new Map();
      function section(y){
        if(rows.has(y)) return rows.get(y);
        let i=0;
        while(i<profile.length-2&&profile[i+1][0]<y) i++;
        const a=spline(profile,(i+(y-profile[i][0])/(profile[i+1][0]-profile[i][0]))/(profile.length-1));
        rows.set(y,a);
        return a;
      }
      function face(x,y) {
        const [,w,f,b]=section(y), r=clamp(abs(x)/w), p=sqrt(1-r*r);
        const a=abs(x);
        const tip=bell(y+39,9);
        return f-(f-b)*.5*(1-p)*(.53+.47*r*r)
          + bell(x,10)*(bell(y+25,29)*14+tip*12)
          + bell(a-10,5)*bell(y+43,6)*5
          - bell(a-40,28)*bell(y-5,18)*4.5
          + bell(a-45,31)*bell(y+25,20)*3.1
          + bell(x,24)*bell(y+68,11)*4
          - bell(x,19)*bell(y+86,5)*1.3
          + bell(x,16)*bell(y+108,10)*1.8;
      }
      function tone(x,y) {
        const a=abs(x);
        let c=tint(0xdf966e,0xfac299,.61*bell(x,78)*bell(y+32,102));
        c=tint(c,0xbb4242,.34*bell(a-54,25)*bell(y+25,13)+.26*bell(x,11)*bell(y+40,7));
        c=tint(c,0x983942,.40*bell(a-45,34)*bell(y-12,14)+.19*bell(a-42,24)*bell(y+7,5));
        c=tint(c,0x7b2331,.33*bell(y+48,4)*bell(x,12)+.26*bell(y+83,5)*bell(x,16));
        return tint(c,0x682233,.45*clamp((y-43)/55)+.43*clamp((-y-110)/25)+.22*clamp((a-69)/31));
      }
      // 正面を細かく分割、後頭は髪で隠れるので粗くする。
      grid('skin',61,67,(u,v)=>{
        const y=mix(-132,145,.72*v+.28*pow(v,4)),[,w]=section(y);
        const r=u*2-1,x=w*Math.sign(r)*pow(abs(sin(PI*.5*r)),1.43);
        return [x,y,face(x,y),tone(x,y)];
      });
      grid('skin',14,31,(u,v)=>{
        const y=mix(-132,145,.72*v+.28*pow(v,4)),[,w,f,b]=section(y),a=PI*(u-.5);
        return [-sin(a)*w,y,(f+b)/2-cos(a)*(f-b)/2,tint(tone(w,y),0x924735,cos(a))];
      });
      for(const s of [-1,1]){
        // 耳介、対輪、耳飾り。後ろからも留め石が見える。
        bead('skin',s*95,-20,-2,15,27,12,0xd88665,16,10);
        bead('skin',s*100,-18,5,9,19,7,0x9f4340,12,7);
        lock('skin',[[91*s,-22,11,2],[99*s,-5,10,2.5],[108*s,-10,6,3.4],[106*s,-28,7,3],[99*s,-39,10,3]], [0,0,1],0xf0a175);
        lock('skin',[[97*s,-30,13,1.5],[104*s,-17,12,2],[99*s,-15,13,.3]], [0,0,1],0xe58b64,6);
        hoop(108*s,-15,3,6,4,1.5,edge,1.22*s);
        bead('metal',s*101,-39,10,6,6,5,gold);
        bead('gem',s*101,-39,14,3.5,3.5,2.5,turquoise);
        owner=group(102*s,-42,10); pendants.push(owner);
        hoop(2*s,-15,0,12,15,1.8,gold,.48*s);
        lock('metal',[[0,0,0,1],[2*s,-18,0,1],[5*s,-42,0,1]], [0,0,1],gold,5);
        bead('metal',3*s,-28,0,4,4,4,edge);
        jewel(5*s,-49,0,6.6,20, false);
        bead('gem',5*s,-48,-1,4,16,2,deepTeal,4,2);
        bead('metal',6*s,-71,0,1.8,3,1.8,gold);
        owner=base;

        // 顔の上に沿う細線、鼻孔・目尻の彩色・頬の金箔。
        function line2(type,path,c,offset=1,n=15) {
          grid(type,n,1,(u,v)=>{
            const [xx,yy,r]=spline(path,u),x=xx*s,y=yy+(2*v-1)*r;
            return [x,y,face(x,y)+offset,c];
          },s<0);
        }
        line2('skin',[[5,-47,.08],[9,-45.3,.72],[13,-46,.1]],0x973d34,.78);
        line2('skin',[[9,-45.8,.1],[12,-44,.4],[15,-44.8,.1]],0xfcc09d,.82);
        line2('skin',[[19,14,.15],[34,20,.65],[51,21.3,.95],[67,17,.1]],0x944137);
        line2('skin',[[21,-6,.1],[41,-10.1,.65],[52,-8,.1]],0xfabc8c,.55);
        line2('skin',[[53,-13,.05],[68,-9,2.1],[82,-2,2.7],[88,4,.12]],0xb32926);
        line2('skin',[[66,-15,0],[75,-12,1.45],[82,-8,.05]],0xd03a29);
        for (let i=0;i<3;i++) {
          const x=(52+i*6)*s,y=-20+i;
          bead('metal',x,y,face(x,y)+1,1.5-i*.24,2.2-i*.3,1,gold,5,3);
        }
        // 目は輪郭の境界を共有する曲面。虹彩と瞳孔を上下の瞼で切り取り、
        // まばたきは全頂点から閉眼時の座標への補間で描く。
        owner=eyes;
        const floor=x=>-7.2+13.8*pow((x-38)/30,2);
        const lid=x=>floor(x)+20.6*pow(max(0,sin(clamp((x-15)/52)*PI)),.79);
        function eyePt(x,y,h,c,offset=0) {
          const closed=-3+8*pow((x-36)/31,2)+offset;
          const focus=mix(y,closed,.19)+clamp((x-46)/26)*2.1;
          const bulge=3.6*bell(x-39,23)*bell(y-4,14);
          return [x*s,y,face(x,y)+.45+h+bulge,c,[x*s,closed,face(x,closed)+.45+h],[x*s,focus,face(x,focus)+.45+h+bulge]];
        }
        grid('gem',32,8,(u,v)=>{
          const x=mix(15,67,u),y=mix(floor(x),lid(x),v);
          return eyePt(x,y,.4,tint(0xffebdb,0x947686,.78*v*v+.35*pow(abs(2*u-1),6)));
        },s<0);
        const iris=(rx,ry,z,shade,cy=6,cx=38,n=21,m=12)=>{
          grid('gem',n,m,(u,v)=>{
            const x=cx-rx*cos(PI*u),raw=cy+(2*v-1)*ry*sin(PI*u),y=clamp(raw,floor(x),lid(x));
            const a=eyePt(x,y,z,typeof shade==='function'?shade((x-cx)/rx,(y-cy)/ry):shade);
            // 頭を横に振る時も相手を追う。虹彩の外周は視線ごとに上瞼と下瞼で切り直す。
            a.push([[-4*s,0],[4*s,0],[0,3.1]].map(([dx,dy])=>{
              const xx=x+dx, yy=clamp(raw+dy,floor(xx),lid(xx));
              return eyePt(xx,yy,z,0).slice(0,3);
            }));
            return a;
          },s<0);
        };
        iris(13.3,15.1,.82,(x,y)=>{
          const r=sqrt(x*x+y*y);
          let c=tint(0x15cfcc,0x10213c,(y+.49)*1.07);
          c=tint(c,0x8affee,.9*bell(y+.56,.21)*bell(x,.58));
          c=tint(c,0x24467d,.2+.18*sin(Math.atan2(y,x)*27));
          return tint(c,0x08122b,(r-.77)*6.2);
        });
        iris(6.5,8.9,1.15,0x08132c,6,38,13,6);
        iris(2.1,3.7,1.32,0x183b59,3,38,7,4);
        iris(3,2.7,1.6,0xfffcf1,8.7,38-6.7*s,11,4);
        iris(1.6,1.5,1.6,0x91fff3,.8,38+8*s,7,3);
        iris(1.25,.9,1.6,0xc2ffff,-4.8,37-2*s,7,3);
        grid('gem',40,1,(u,v)=>{
          const x=mix(15,67,u),y=lid(x),w=pow(sin(PI*u),.54)*(3.4+u*2.9)+1.9*u;
          return eyePt(x,y+w*(v-.36),1.8,ink,w*(v-.36)*.74);
        },s<0);
        grid('gem',32,1,(u,v)=>{
          const x=mix(15,67,u);
          return eyePt(x,floor(x)+(v-.6)*(.65+1.4*u*u),1.72,u<.55?0x803936:ink);
        },s<0);
        for (let i=0;i<3;i++){
          const x1=58+i*4, y1=lid(x1)+.3-i*.75;
          grid('gem',10,1,(u,v)=>{
            const x=mix(x1,77-i*1.5,u),w=(v-.28)*mix(4-i*.4,0,u);
            const y=mix(y1,20-i*6.2,u*u)+w;
            return eyePt(x,y,1.92,ink,w+(5-i*3)*u*u);
          },s<0);
        }
        grid('skin',24,2,(u,v)=>{
          const [x,p,r]=spline([[11,23,.1],[22,24,3.35],[42,30,3.85],[57,32,2.2],[74,26,.14]],u);
          const y=p+(v*2-1)*r, closed=y+3*bell(x-16,28),focus=y-5*bell(x-18,21);
          return [x*s,y,face(x,y)+.8,tint(0x221327,0x542a2c,v*.4),[x*s,closed,face(x,closed)+.8],[x*s,focus,face(x,focus)+.8]];
        },s<0);
        owner=base;
      }
      // 唇にも口角だけを上げるモーフを仕込み、勝ち名乗りに合わせる。
      owner=mouth;
      for(let i=0;i<3;i++) grid('skin',24,4,(u,v)=>{
        const x=43*(u-.5),q=2*u-1,a=abs(q), shape=1-a*a;
        const line=-70.2+.9*bell(a-.3,.25)-.44*a;
        const y=line+(i===2?(v-.5)*(1.4+.7*shape):i===1?-v*shape*6.9:v*shape*(4.9+1.5*bell(a-.27,.24)));
        const z=face(x,y)+(i===2?1.42:.54+1.28*shape*sin(PI*v));
        const c=i===2?0x65212e:i===1?tint(0xdb5f52,0xffbc91,.89*bell(v-.58,.17)*bell(q+.18,.44)):tint(0x992e35,0xc85348,v);
        const sx=x*(1+.17*a), sy=y+6*q*q;
        return [x,y,z,c,[sx,sy,z-face(x,y)+face(sx,sy)]];
      },i===1);
      owner=base;
      senaHair();
    }

    function senaHair() {
      const inkStreaks=[
        [-.31,.34,.067,0x506b9f,.11,.55],[-.6,.39,.023,0x7494cb,.28,.52],[-.74,.44,.08,ink,.28,.95],
        [.3,.31,.045,0x374a7e,.32,.82],[.5,.39,.13,0x0b1026]
      ];
      const strand=(path,normal=[0,0,1],shade=dark,glint=blue2,n=10,streaks=[]) => {
        lock('silk',path,normal,(u,v,i)=>{
          const a=u*tau, ridge=sin(a), split=cos(a);
          const t=bell(v-.36-.07*split,.077)*.93 + bell(v-.69,.13)*.22;
          return tint(tint(ink,shade,.7+.36*ridge),glint,(t+.09)*clamp(ridge+.4)*(.69+.31*sin(i*2.1)));
        },n,(path.length-1)*3,streaks);
      };
      grid('silk',46,17,(u,v)=>{
        const a=u*tau-PI,low=1.85-.89*cos(a)+.17*cos(2*a), b=(1-v)*low;
        const r=sin(b), wave=cos(22*a+3.5*v)*1.45;
        return [(109+wave)*sin(a)*r, 19+133*cos(b), -15+(133+wave)*cos(a)*r,
          tint(ink,blue,.49+.23*cos(26*a+3*v)+.15*cos(13*a+3*v))];
      });
      for(const s of [-1,1]){
        const path=p=>p.map(([x,...q])=>[s*x,...q]);
        for(let i=0;i<6;i++){
          const k=i/5;
          strand(path([[89-k*61,43+53*k,58+43*k,12,8],[106-53*k,69+64*k,-1+52*k,24,11],
            [90-49*k,101+43*k,-70+52*k,23,9],[44-24*k,115+15*k,-106,16,10],[13,130,-127,9,7]]),
            [s*.7,.8,-.15],dark,blue2,8,inkStreaks.slice(i%2?0:3,i%2?2:5));
        }
        for(let i=0;i<6;i++){
          const k=i/5;
          strand(path([[93-80*k,15-101*k,-52-24*k,13,10],[99-84*k,40-64*k,-79-65*k,22,10],
            [78-66*k,72+5*k,-106-37*k,20,10],[23-17*k,119,-122,10,8]]),[s*.45,.06,-1],dark,blue2,7);
        }
        strand(path([[90,25,-14,19,10],[109,42,-12,15,8],[97,55,-69,18,8],[74,86,-110,13,6],[30,130,-125,0,0]]),[s,0,0],dark,blue2,8,inkStreaks);
        strand(path([[83,9,-9,17,10],[106,17,-38,12,6],[99,45,-87,16,7],[78,73,-118,7,5],[46,98,-129,0,0]]),[s,0,-.1],dark,blue2,8);
        strand(path([[85,66,63,13,8],[103,23,34,18,8],[95,-28,49,11,6],
          [97,-76,59,7,4],[89,-114,82,0,0]]),[s*.54,0,1],dark,blue2,10,inkStreaks);
        strand(path([[77,78,81,11,7],[89,38,71,13,8],[83,-11,74,10,8],[84,-51,91,7,4],[77,-80,100,0,0]]),[s*.47,0,1],blue,blue2,10,inkStreaks);
        strand(path([[85,45,73,3,3],[76,5,75,4,3],[74,-41,83,3,1],[64,-75,103,0,0]]),[0,0,1],dark,blue2,6);
        strand(path([[97,30,59,3,3],[106,-20,53,4,3],[110,-57,48,2,1],[100,-98,64,0,0]]),[0,0,1],dark,blue2,6);
        strand(path([[84,9,-48,17,8],[99,-32,-61,15,8],[85,-81,-82,12,6],[72,-113,-110,0,0]]),[s,0,-1],dark,blue2,8,inkStreaks);
        strand(path([[90,30,-52,7,7],[99,-17,-39,7,5],[89,-52,-40,6,5],[98,-92,-30,0,0]]),[s,0,0],blue,blue2,7);
        strand(path([[88,30,-30,11,8],[104,15,24,10,5],[91,-14,37,6,4],[84,-43,26,0,0]]),[s,0,1],blue,blue2,7);
        // 日輪を束ねる鎖とこめかみの飾り。
        lock('metal',path([[0,48,113,2.4],[38,56,108,2.4],[70,69,93,2.7],[95,80,53,2.9],[96,86,12,3.5]]),[0,1,0],gold,6);
        lock('metal',path([[3,51,112,1.3],[42,51,109,1.1],[71,60,95,1.3],[97,69,58,1.5]]),[0,1,0],edge,6);
        hoop(103*s,49,42,21,21,3.6,gold,.85*s);
        bead('metal',s*105,49,43,15,16,13,bronze);
        bead('gem',s*110,49,49,10,10,9,(u,v)=>tint(deepTeal,turquoise,1-v*v));
        bead('gem',s*114,53,55,2.7,2.7,2.7,cream);
        for (let i=0;i<3;i++){
          const a=i*.56;
          bead('metal',s*(103+17*sin(a)),49-22*cos(a),42-12*sin(a),3.6,3.6,3.6,edge);
        }
        // 目元を隠さず、左右で異なる前髪の流れ。
        const off=s===1?1:-1;
        strand(path([[-9*off,112,88,21,12],[21,101,105,28,13],[56,78,103,20,11],
          [77,48+15*off,89,12,8],[83,18+16*off,79,0,0]]),[s*.38,.26,1],blue,blue2,11,inkStreaks);
        strand(path([[-6*off,122,67,13,9],[3,111,102,15,12],[24,89,117,19,12],[47,70,116,11,9],[64,47+11*off,105,0,0]]),[0,.3,1],dark,blue2,10,inkStreaks);
        strand(path([[4,104,100,7,6],[18,79,117,9,6],[27,51,121,4,3],[34,36+7*off,117,.1,.1]]),[0,0,1],blue,blue2,8,inkStreaks.slice(1,4));
        strand(path([[-4*off,103,97,2,2],[14,81,121,3,2],[17,62,123,1,1],[22,48+4*off,117,.1,.1]]),[0,0,1],blue,blue2,6);
        for(let i=0;i<4;i++) bead('metal',s*(15+5*i),49+1.2*i,112-1.5*i,1.6,2,2,gold,6,3);
      }
      hoop(0,46,115,14,14,2.4,gold);
      bead('metal',0,46,115,11,11,4,bronze);
      jewel(0,45,119,8,14);
      bead('metal',0,28,110,2.5,3.7,2,gold);
      // 朱の髪紐。先の房は付け根から独立させて揺らす。
      bead('silk',0,133,-110,47,45,43,coral,18,11);
      hoop(0,148,-111,47,36,5,gold);
      hair.position.set(0,133,-114);
      owner=hair;
      for(let i=0;i<10;i++){
        const a=i*tau/10, x=cos(a), y=sin(a),len=297+y*95+39*cos(a*3);
        strand([[x*18,y*19,0,17,13],[x*45,48+y*44,-93,34,26],
          [x*53+7,15+y*59,-188,32,28],[x*46+28,-81+y*50,-len,29,15],
          [x*33+72,-215+87*y,-len-45,20,11],[x*62+88,-285+114*y,-len-106,0,0]],
          [x,.15+y,-.36],i%3?dark:blue,blue2,8,inkStreaks.slice(i%2,4));
      }
      strand([[0,23,0,7,6],[24,92,-83,9,6],[14,83,-179,8,4],[5,9,-341,7,3],[44,-108,-479,3,2],[67,-111,-549,.01,.01]],[0,1,-1],blue,blue2,7);
      for (const s of [-1,1]) {
        lock('silk',[[s*19,12,0,15,6],[s*61,27,-44,20,4],[s*84,-14,-112,20,3],[s*77,-46,-205,16,2],
          [s*82,-36,-262,14,1.5],[s*112,-79,-304,0,0]], [s,.2,0],(u,v)=>v>.79&&v<.88?gold:tint(wine,coral,.6+.5*sin(u*tau)));
      }
      owner=base;
    }

    function ordo(){
      // 頭蓋、顎、流れる白い鬣。
      bead('silk',0,20,-18,120,146,143,dark,25,16);
      bead('metal',0,-48,14,99,104,111,ink,20,13);
      hair.position.set(0,80,-110);
      for(const s of [-1,1]){
        const path=p=>p.map(([x,...q])=>[s*x,...q]);
        const F=(pts,c,type='metal')=>facet(type,path(pts),c);
        function panel(a,b,colors) {
          for(let i=0;i<a.length-1;i++) F([a[i],a[i+1],b[i+1],b[i]],colors[i]);
        }
        owner=hair;
        for(let i=0;i<8;i++){
          const k=i/7,arc=sin(k*PI),offset=sin(i*2.2)*26;
          lock('silk',path([[95-k*87,-47,39,20,14],[105-k*98,-27,13-60*k,25,17],
            [137-126*k+arc*20,-86,-10-k*69,35,23],[132-k*110+arc*28,-180+offset,-49-k*55,30,17],
            [165-k*160+arc*20,-249-k*50+offset,-58-k*95,0,0]]),
            [s*(1-k),.12,-k],(u,v)=>tint(0xac744d,cream,.38+.45*sin(tau*u)+.15*sin(13*v)),8,12,
            [[.2,.31,.08,0xfffbee,.12,.78],[-.15,.08,.042,0xffffef,.42,.89],[-.7,.35,.1,0x9a6439]]);
        }
        lock('silk',path([[94,-57,39,13,8],[118,-77,26,22,9],[152,-150,9,21,11],[159,-213,-18,13,8],[204,-248,7,0,0]]),
          [s,0,.4],(u,v)=>tint(0xbc835c,cream,.4+.55*sin(u*tau)),8,12,[[.14,.33,.1,0xfffbed],[-.48,.24,.08,0xb27d57]]);
        owner=base;
        // 鬣の根元を覆う後立。額から続く金線を後頭部の飾り紐でまとめる。
        for(let j=0;j<8;j++) {
          const mk=(i,th,y,rad)=>{
            const a=i*PI/16;
            return [sin(a)*rad*.87,y+th*sin(a),-cos(a)*rad-18];
          };
          const row=(i)=>[mk(i,0,164,40),mk(i,0,129,114),mk(i,0,116,121),mk(i,0,95,139),mk(i,0,86,145),mk(i,0,79,153)];
          panel(row(j),row(j+1),[j%2?dark:blue,bronze,ink,bronze,gold]);
          F([mk(j,0,115,123),mk(j+.5,0,96,142),mk(j+1,0,115,123)],gold);
        }
        lock('metal',path([[7,150,32,4],[12,168,-15,4],[26,155,-75,4],[29,111,-145,5],[24,80,-170,5]]),[s,0,0],gold);
        lock('silk',path([[121,68,-25,9],[115,72,-106,10],[80,72,-152,10],[0,72,-178,11]]),[0,1,0],wine);
        lock('metal',path([[120,66,-34,2],[122,66,-112,2],[84,66,-160,2],[0,66,-187,2]]),[0,1,0],gold,5);
        // ジャッカルの耳。内耳は稜線と三重の沈み彫り。
        const ear=path([[39,80,43],[118,46,19],[146,206,-54],[163,331,-94],[70,214,-22]]);
        const center=path([[101,143,63]])[0];
        for(let i=0;i<ear.length;i++){
          const a=ear[i],b=ear[(i+1)%ear.length];
          const p=(a,t,z)=>a.map((v,j)=>mix(v,center[j],t)+(j===2?z:0));
          const back=[s*94,161,-112], rear=(a,t)=>a.map((v,j)=>mix(v-(j===2?46:0),back[j],t));
          facet('metal',[a,b,p(b,0,-9),p(a,0,-9)],bronze);
          facet('metal',[p(a,0,-9),p(b,0,-9),p(b,0,-41),p(a,0,-41)],i%2?blue:dark);
          facet('metal',[p(a,0,-41),p(b,0,-41),p(b,0,-46),p(a,0,-46)],gold);
          for(const [u,v,c] of [[0,.09,bronze],[.09,.38,ink],[.38,.45,gold],[.45,1,i%2?blue:dark]])
            facet('metal',[rear(a,u),rear(b,u),rear(b,v),rear(a,v)],c);
          for(const [u,v,d,z,c] of [[0,.11,0,0,gold],[.11,.22,0,1,bronze],[.22,.35,1,-8,ink],[.35,.4,-8,-10,edge],[.4,1,-10,-24,0x572335]])
            facet('metal',[p(a,u,d),p(b,u,d),p(b,v,z),p(a,v,z)],c);
        }
        // 輪郭を刻む頬鎧。縁の返しを隣接する板に重ねる。
        for(let i=0;i<3;i++){
          function tier(dx,dy,dz) {
            return [[42-i*5+dx*.12,-46-29*i+dy,139+dz],[88-i*8+dx*.7,-32-34*i+dy,110+dz*.68],
              [124-i*8+dx,-4-37*i+dy,54+dz*.2],[143-i*7+dx,21-39*i+dy,-11-dz*.1],[151-i*6+dx*.3,46-39*i+dy*.1,-56]];
          }
          const lip=tier(7,0,7),band=tier(7,-6,7),rise=tier(6,-22,5),base=tier(-7,-42,-5);
          panel(tier(-3,3,-4),lip,[bronze,bronze,gold,bronze]);
          panel(lip,band,[gold,edge,gold,gold]);
          panel(band,rise,[0x253455,0x1b2742,blue,dark]);
          panel(rise,base,[dark,ink,dark,ink]);
          panel(base,tier(-16,1,-9),[ink,ink,ink,ink]);
        }
        owner=group(s*148,-5,6);pendants.push(owner);
        hoop(0,-26,0,23,34,3.6,gold,1.1*s);
        hoop(0,-26,0,15,25,1.8,bronze,1.1*s);
        bead('metal',0,-58,0,5,5,5,gold);
        bead('metal',0,-74,0,6,14,6,bronze,6,2);
        owner=base;
        bead('metal',s*146,-6,6,13,14,13,gold);
        bead('gem',s*152,-6,11,9,9,9,(u,v)=>tint(0xff5a15,0xffdd60,v));
        // 眉庇から鼻梁へつながる強い V 字。
        const brow=[[0,11,151],[67,33,129],[115,61,76],[140,83,8]];
        const stripe=[[0,22,154],[68,43,131],[115,68,77],[140,83,8]];
        const roof=[[0,42,142],[68,67,118],[101,96,64],[119,98,4]];
        panel([[0,10,142],[68,32,120],[110,56,73],[120,62,6]],brow,[bronze,goldDeep,bronze]);
        panel(brow,stripe,[edge,gold,bronze]);
        panel(stripe,roof,[dark,blue,dark]);
        panel(roof,[[0,166,36],[45,137,60],[78,131,22],[91,116,-26]],[blue,dark,blue]);
        F([[51,56,130],[74,68,117],[101,99,66],[77,62,118]],gold);
        F([[56,63,128],[64,71,124],[74,72,119],[67,63,126]],bronze);
        F([[0,6,138],[63,36,121],[110,52,69],[129,21,-16],[94,-41,77],[32,-55,119]],ink);
        F([[0,-10,143],[10,21,146],[64,38,124],[110,50,68],[97,-7,87],[26,-36,146]],0x090a19);
        F([[19,6,148],[79,29,119],[91,35,99],[68,-7,122],[29,-15,147]],0x0c0b1e);
        F([[15,3,150],[72,22,125],[92,36,100],[70,4,129],[35,-8,147]],0xff6a0d,'gem');
        F([[20,4,152],[70,18,129],[57,7,138],[35,-4,150]],0xffe36e,'gem');
        F([[40,11,147],[45,14,146],[42,-4,149]],cream,'gem');
        F([[14,-9,150],[62,-4,125],[110,28,80],[68,-24,121],[23,-43,158]],bronze);
        F([[14,-9,150],[62,-4,125],[110,28,80],[66,-12,126],[24,-21,157]],gold);
        F([[66,-12,126],[110,28,80],[88,-19,102],[51,-49,133]],0x2d3557);
        // 鼻先と下顎
        const A=[[0,51,153],[0,4,176],[0,-43,231]];
        const B=[[0,51,153],[7,3,172],[12,-45,226]];
        const C=[[0,51,153],[17,0,154],[29,-52,214]];
        const D=[[33,-22,134],[53,-34,150],[42,-65,206]];
        const E=[[96,-44,103],[71,-49,143],[43,-74,205]];
        panel(A,B,[gold,edge]);panel(B,C,[dark,blue]);panel(C,D,[blue,0x202946]);panel(D,E,[dark,ink]);
        const lip=[[96,-49,103],[70,-61,143],[37,-89,202]];
        panel(E,lip,[bronze,gold]);
        F([[0,-43,231],[12,-45,226],[29,-52,214],[42,-65,206],[43,-74,205],[37,-89,202],[0,-98,212]],ink);
        F([[29,-52,214],[43,-74,205],[37,-89,202],[18,-76,218]],ink);
        F([[0,-43,231],[12,-45,226],[29,-52,214],[18,-61,225],[0,-61,233]],0x434963);
        F([[0,-61,233],[16,-61,225],[11,-79,223],[0,-88,219]],dark);
        const chin1=[[0,-98,212],[37,-89,202],[70,-61,143],[96,-49,103]];
        const chin2=[[0,-108,204],[34,-102,193],[70,-77,139],[93,-69,95]];
        const chin3=[[0,-115,196],[32,-110,186],[68,-82,137],[90,-75,93]];
        const chin4=[[0,-143,161],[28,-134,150],[62,-109,124],[73,-93,82]];
        panel(chin1,chin2,[ink,ink,ink]);
        panel(chin2,chin3,[gold,bronze,gold]);
        panel(chin3,chin4,[blue,dark,ink]);
        panel(chin4,[[0,-152,147],[25,-141,134],[53,-128,104],[67,-106,66]],[gold,bronze,dark]);
        F([[0,-115,196],[8,-126,183],[0,-142,165]],bronze);
        F([[0,-153,147],[55,-129,105],[77,-93,42],[0,-146,9]],ink);
      }
      hoop(0,73,-182,23,23,3,gold);
      bead('metal',0,73,-182,20,20,14,dark);
      bead('gem',0,73,-195,10,15,8,(u,v)=>tint(0xde3022,0xffd469,v),6,2);
      // 額飾りの石座は前後に厚みを持たせ、横顔の輪郭にも表れるようにする。
      const bezel=[[0,63],[41,65],[49,97],[48,117],[44,123],[36,123],[33,128],[23,136],[9,138],[0,138]];
      grid('metal',22,bezel.length-1,(u,v,i,j)=>{
        const [r,z]=bezel[j],a=u*tau;
        return [sin(a)*r,92+cos(a)*r,z,[ink,dark,blue,bronze,gold,dark,ink,blue,dark,ink][j]];
      });
      hoop(0,92,120,46,46,3.5,gold);
      for(let i=-4;i<=4;i++) {
        const a=i*.45;
        bead('metal',sin(a)*38,92+cos(a)*38,124,2.8,2.8,2.8,edge,5,3);
      }
      bead('metal',0,92,134,22,37,8,bronze,4,2);
      jewel(0,92,140,21,37,true);
    }
    if(enemy) ordo(); else sena();
    const blinking=[],smiling=[],tails=[];
    for(const [part,byType] of bins) for(const [type,b] of Object.entries(byType)){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
      g.setIndex(b.idx);
      g.computeVertexNormals();
      if(b.morph.length) g.morphAttributes.position=[new T.Float32BufferAttribute(b.morph,3)];
      if(b.focus.length) {
        g.morphAttributes.position.push(new T.Float32BufferAttribute(b.focus,3));
        if(type==='gem') for(const v of b.gaze) g.morphAttributes.position.push(new T.Float32BufferAttribute(v,3));
      }
      if (part===hair) {
        // 先端ほど大きくしなる。左右のうねりと上下の揺り戻しを別々の位相で合成。
        const side=[], lift=[];
        for(let i=0;i<b.p.length;i+=3){
          const x=b.p[i],y=b.p[i+1],z=b.p[i+2],span=enemy?284:535;
          const k=clamp(sqrt(x*x+y*y+z*z)/span);
          const bend=k*k*(.85+.15*sin(x*.025));
          const f=enemy?15:73;
          side.push(x+f*bend,y,z+x*bend*.099);
          lift.push(x,y+bend*f*.74,z-y*bend*.104);
        }
        g.morphAttributes.position=[side,lift].map(v=>new T.Float32BufferAttribute(v,3));
      }
      const mesh=new T.Mesh(g,mats[type]);
      part.add(mesh);
      if(part===eyes) blinking.push(mesh);
      if(part===mouth) smiling.push(mesh);
      if(part===hair) tails.push(mesh);
    }
    function update(t,action='idle',phase=0,energy=0) {
      const e=clamp(energy), hit=action==='hurt'?sin(PI*phase):0;
      const swipe=action==='cut'||action==='sun'?1:action==='back'?-1:0;
      const drag=swipe*e*sin(phase*tau-.65);
      for(const m of tails) {
        m.morphTargetInfluences[0]=.33*sin(t*2.6-.86)+.66*drag;
        m.morphTargetInfluences[1]=.36*sin(t*2.9-1.36)+.55*e*sin(phase*tau-1.23)+.28*hit;
      }
      if(enemy) {
        hair.rotation.set(.035*sin(t*2.3)+.1*e,.05*cos(t*1.9)+.08*hit,.024*sin(t*2.6));
        for(let i=0;i<pendants.length;i++) pendants[i].rotation.set(.08*sin(t*3.2+i)+.15*e,0,(i?1:-1)*.08+.055*cos(t*4+i));
        return;
      }
      const blink=clamp(1-abs((t+sin(.8*t)*.43)%3.54-2.57)*12);
      const f=max(blink,hit*.84,action==='lose'?clamp(phase*1.8):0);
      const q=root.quaternion;
      const look=clamp(-4*(q.x*q.z+q.w*q.y)+.062*cos(t*2.6),-.62,.62);
      const rise=action==='intro'?clamp((phase-.12)*6)*.66:action==='win'?.02:clamp(.23+2*(q.w*q.x-q.z*q.y),0,.36);
      for(const m of blinking) {
        const a=m.morphTargetInfluences;
        a[0]=f;
        a[1]=(1-f)*(action==='guard'?.9:action==='win'?.3:clamp(e*.65+.11));
        if(a.length>2) {
          const room=(1-f)*(1-a[1]);
          a[2]=max(0,-look)*room;
          a[3]=max(0,look)*room;
          a[4]=rise*room;
        }
      }
      for(const m of smiling) m.morphTargetInfluences[0]=action==='win'?clamp(phase*2):0;
      hair.rotation.x=.08*sin(t*2.9)+.17*e+.15*hit;
      hair.rotation.y=.088*cos(t*2.6)+.15*swipe*e*sin(phase*tau+.2)+.1*e*sin(t*7);
      hair.rotation.z=.08*cos(t*2)+.16*e;
      for(let i=0;i<pendants.length;i++) {
        const p=pendants[i];
        p.rotation.z=(i?1:-1)*.07+(.09+.26*e)*sin(5.1*t+i*.6);
        p.rotation.x=.13*sin(4.1*t+i*.9)+.23*e;
      }
    }
    return {root,update};
  };
})();
