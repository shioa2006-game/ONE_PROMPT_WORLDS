// B・C 用の絵筆と建築図。単位は地面の二軸が各 32、鉛直はそのまま画素数。
// game40 の柱ごとの描き分け、Pixel Art Rendering Lab の色階調とアンカーを参考にした。
(() => {
  'use strict';
  const {round:R, floor:F, abs:A, max, min, sqrt, sin, cos, PI} = Math;
  // 32 ビットのまま塗り、最後に一度だけ転送する。
  function ramp(s) {
    return s.split(' ').map(c => parseInt('ff'+c.slice(4)+c.slice(2,4)+c.slice(0,2),16));
  }
  const tile = ramp('172132 213045 2e4058 405a73 54758c 7495a2 a7c3c4 dae3ce');
  const lacquer = ramp('0d1627 13233b 1c3051 253d60 375572 51728a 8aabbb d2e4d8');
  const lead = ramp('171d29 272737 383748 4b4e5c 636975 80858c ada89f d8cab2');
  const wood = ramp('281d27 462934 633630 894931 ac6538 cd8b49 ebbb70 ffdc91');
  const red = ramp('381e2d 691e2d 96232b bd3324 dc4928 f16a32 ff9240 ffca72');
  const gold = ramp('633921 975627 c08024 e6a127 fbc646 ffde61 fff394 fffde4');
  const straw = ramp('39232a 633827 865433 a3703d bf9149 ddb65f f2d984 fff1ae');
  const white = ramp('35303a 5e4950 8a6d63 b2957e d3b998 e6dabe fcf1d1 fff9e3');
  const stone = ramp('292838 41404b 575461 706e70 8e8980 a79e8c c8be9d e6ddbc');
  const jade = ramp('122237 143749 175963 177783 269e99 5dc8ab a3e9bf ddf6cc');
  const leaf = ramp('152c30 1a4438 245f46 347447 558e44 83b34c c2d955 e5eb97');
  const cobalt = ramp('172038 1d3154 284279 315895 367fbc 5eb6cd 9cdae0 d5faf4');
  const ink = tile[0], dark = wood[0], light = gold[6];

  window.makeFacade = function (kind, stage, variant, quarter, fixed) {
    // B でも城郭の塀には配置時の向きがある。
    const q = quarter&3, odd = q%2;
    const castle = kind==='castle', pagoda = kind==='pagoda', bridge = kind==='bridge';
    const large = ['china','dome','europe'].includes(kind);
    const X = castle ? 106 : large ? 92 : bridge ? 68 : pagoda ? 45 : 42;
    const Y = castle ? 225 : large ? 172 : bridge ? 64 : pagoda ? 132 : 72;
    const canvas = document.createElement('canvas');
    const W = canvas.width = X*2, H = canvas.height = Y+F(X/2)+4;
    const ctx = canvas.getContext('2d'), img = ctx.createImageData(W,H);
    const pix = new Uint32Array(img.data.buffer), origin = Y*W+X;
    function box(x,y,w,h,c) {
      const first = origin + R(x) + R(y)*W;
      for(let j=first; j<first+h*W; j+=W)
        for(let i=j;i<j+w;i++) pix[i]=c;
    }
    function dot(x,y,c) {pix[origin+R(x)+R(y)*W]=c}
    function line(x,y,u,v,c,h=1,w=1) {
      const n=max(A(R(x)-R(u)),A(R(v)-R(y)),1);
      for(let i=0; i<=n; i++) box(x+(u-x)*i/n,y+(v-y)*i/n,w,h,c);
    }
    function oval(x,y,w,h,c) {
      for(let i=-h;i<=h;i++){
        const r=F((w+.3)*sqrt(1-(i/(h+.3))**2));
        box(x-r,y+i,r*2+1,1,c);
      }
    }
    const point = (u,v,z) => {
      const a=u-v,b=u+v;
      return [[a,b/2-z],[-b,a/2-z],[-a,-b/2-z],[b,-a/2-z]][q];
    };
    // 面は軸に対して 0=南、1=東、2=北、3=西。左の面と右の面で明度を変える。
    function faces(x,y,a,b,paint) {
      const w=odd?b:a, d=odd?a:b, u=x+(w-d)/2, v=y+(w+d)/4;
      paint(u,v,1,d,(q+1)%4);
      paint(u,v,-1,w,q);
    }
    function band(x,y,s,n,h,c) {
      for(let i=0;i<=n;i++)box(x+s*i,y-i/2,1,h,c);
    }
    function floor(x,y,a,b,col) {
      const w=odd?b:a, d=odd?a:b;
      for(let i=0;i<=w+d;i++){
        const v=R(y+(w+d)/4-A(i-w)/2);
        const u=R(y-(w+d)/4+A(i-d)/2);
        box(x+i-(w+d)/2,u,1,v-u+1,col);
      }
    }
    // 反りのある石垣。隅石を縦に通し、下の段は大きな石にする。
    function base(x,y,a,b,h,batter=2,p=stone) {
      const m=R(a), n=R(b);
      for(let z=0;z<=h;z++) {
        const r=R(batter*(1-(1-z/h)**1.65));
        const row=F(z/4), v=z%4;
        faces(x,y-z,m-r*2,n-r*2,(u,t,s,w)=>{
          for(let i=0;i<=w;i++) {
            const k=i+row*5, span=(row%3)+7, j=k%span;
            const edge=i===0||i===w, corner=i<6||i>w-6;
            const g=(row*23+F(k/span)*7)%11;
            const shadow=v===0||j===0&&!corner;
            const l=edge?1:shadow?(s>0?1:2):
              min(7,(s>0?2:4)+(g>7?1:0)+(v===3||corner&&v>0?1:0));
            box(u+s*i,t-i/2,1,2,p[l]);
            if(fixed&&g%4===0&&v===2&&j===2) dot(u+s*i,t-i/2,p[l-1]);
          }
        });
      }
      floor(x,y-h,m-batter*2,n-batter*2,p[5]);
    }
    function lantern(x,y,p=red) {
      box(x-1,y-4,3,9,ink); oval(x,y,3,3,dark); oval(x,y,2,3,p[3]);
      box(x-1,y-2,2,4,p[5]); box(x-1,y-2,1,2,light); dot(x,y+4,gold[4]);
    }
    function crate(x,y,p=straw) {
      oval(x,y,5,2,dark); box(x-4,y-5,9,6,wood[1]);
      box(x-3,y-4,5,5,p[4]); box(x+1,y-4,3,5,p[2]);
      oval(x,y-5,4,2,p[5]); oval(x,y-5,3,1,p[3]);
      for(const i of [1,4])box(x-4,y-i,9,1,wood[1]);
      dot(x-2,y-6,white[7]);
    }
    function rail(x,y,a,b,p=red) {
      faces(x,y,a,b,(u,v,s,n)=>{
        band(u,v-1,s,n,3,ink); band(u,v-2,s,n,1,p[4]);
        for(let i=0;i<=n;i+=4) {
          const xx=u+i*s, yy=v-i/2;
          box(xx-1,yy-7,2,7,p[1]); box(xx-1,yy-6,1,4,p[s<0?5:3]);
          if(i%8===0) dot(xx-1,yy-8,gold[5]);
        }
        band(u,v-6,s,n,2,p[2]); band(u,v-6,s,n,1,p[s<0?6:4]);
      });
    }
    function wall(x,y,a,b,h,p,beam,mode='pane') {
      floor(x,y-h,a,b,beam[1]);
      faces(x,y,a,b,(u,v,s,n,face)=>{
        const k=s<0?1:0, front=face===0, tall=mode==='gate';
        const stripe=(z,h,col)=>band(u,v-z,s,n,h,col);
        stripe(h,h+1,ink); stripe(h-2,h-4,p[3+2*k]);
        stripe(h-2,3,p[1+2*k]); stripe(2,2,beam[2+k]);
        stripe(h,2,beam[0]);
        const bays=max(1,R(n/(mode==='shutter'?7:10)));
        for(let i=0;i<=bays;i++){
          const l=R(i*n/bays), xx=u+l*s, yy=v-l/2;
          box(xx-1,yy-h,3,h+1,beam[0]); box(xx-1,yy-h+2,2,h-3,beam[2+k]);
          box(xx-1,yy-h+4,1,h-5,beam[3+k]);
          if(p===gold||fixed&&p===tile)box(xx-1,yy-4,2,2,gold[4]);
          if(i===bays)break;
          const w=R((i+1)*n/bays)-l;
          if(mode==='blank')continue;
          if(mode==='slit'){
            box(xx+R(w/2)*s,yy-w/4-h+F(h*.55),2,3,ink);continue;
          }
          const gate=tall&&(face%2===0)&&A(i-(bays-1)/2)<=.6;
          const door=front&&i===F(bays/2)&&mode==='shutter';
          const bottom=gate||door?1:5, height=h-5-bottom, paper=mode==='pane'||mode==='shutter';
          for(let j=2;j<w-1;j++){
            const m=xx+s*j, t=R(yy-j/2)-bottom;
            box(m,t-height,1,height+1,ink);
            if(gate||door){
              box(m,t-height+1,1,height-1,j%3?beam[1+k]:dark);
              if(j%3===1)dot(m,t-3,gold[3]);
            } else if(j%3!==0){
              box(m,t-height+1,1,height-2,paper?white[3+k*2]:tile[2]);
              if(mode==='shutter'&&fixed&&j%3===1)dot(m,t-2,gold[6]);
              dot(m,t-F(height/2),beam[0]);
            }
          }
        }
        if(mode==='blank'||mode==='slit')return;
        stripe(h-3,1,beam[2+k]);
        if(p===gold||p===red||p===tile){
          stripe(4,1,gold[2+2*k]);
          for(let i=1;i<n;i+=4)box(u+s*i,v-i/2-h+1,2,2,gold[2+k]);
        }
      });
    }
    // 流れに沿う瓦の筋と、軒に平行な重なりを別々に刻む。
    // 断面を重ねず、棟・軒・隅棟を結ぶ二面を走査。片方の面は妻壁にもなる。
    function roof(x,y,a,b,h,p=tile,up=2,style='hip',seam=0) {
      const gable=style==='gable', regal=style==='palace', thatch=p===straw;
      const black=p===lacquer;
      const r=gable?a/2:seam, flip=odd?-1:1;
      const end=R((a+b)/2), prev=new Int16Array(end*2+1).fill(-999);
      const count=2*h+a+b;
      for(let j=0;j<=count;j++){
        const t=j/count, w=r+(a/2-r)*t,d=b/2*t;
        const m=R(-w-d), n=R(w-d), top=y-h*(1-t)**1.5;
        for(let i=m;i<=-m;i++){
          const left=i<=n, k=left?i+d:w-i;
          const l=left?w:d;
          // 丸めた端点で、短い隅棟の反りが一画素幅の縦線に化けるのを防ぐ。
          const f=min(1,A(k/(l||1)));
          const v=R(top+(left?i/2+d:w-i/2)-up*t*f*f*f*(black?1:f));
          const last=prev[i+end], xx=x+i*flip;
          if(last>=v&&j<count)continue;
          const lit=left===!odd, u=R(k)+96;
          const br=lit?2:0, grain=(u*17+13*F(t*5))%11;
          const course=F(t*(h+b/2))%5;
          let value=2+br+(u%3===0?1:0)-(grain>8?1:0);
          if(thatch)value=2+br+(grain>7?1:0)-(u%5===1?1:0);
          else if(course===0)value--;
          else if(course===1&&u%3===0)value++;
          if(fixed&&t>.49&&t<.57&&grain<6)value++;
          if(black&&u%3===0&&t>.55&&t<.85)value++;
          const cloth=kind==='market' && p!==tile;
          const color=cloth?(F(u/5)%2===0?p:white)[lit?5:3]:
            gable&&!left?(i%4?white[lit?5:3]:wood[2]):p[min(7,max(0,value))];
          const v0=last===-999?v:last+1;
          box(xx,v0,1,max(1,v-v0+1),color);
          prev[i+end]=v;
          if(j===count){
            box(xx,v+1,1,thatch?4:3,ink);
            dot(xx,v,thatch?p[3]:regal?gold[1+br]:p[2+br]);
            if(u%3===0)dot(xx,v+1,thatch?p[1]:regal?gold[4+br]:p[(black?4:3)+br]);
            if(black&&u%6===0)dot(xx,v+2,gold[3+br]);
            if(u%4===0)dot(xx,v+3,regal?red[4]:wood[2]);
          }
        }
      }
      const ridge=(i,j,k,l,c)=>{
        line(x+i*flip,y+j,x+k*flip,y+l,ink,3);
        line(x+i*flip,y+j,x+k*flip,y+l,c,1);
      };
      for(const s of [-1,1]){
        const v=(a+s*b)/4-up;
        const tip=a/2-s*b/2;
        ridge(r,r/2-h,tip,v,regal?gold[5]:p[s<0?4:6]);
        if(black&&!regal) {
          line(x+tip*flip,y+v,x+tip*flip*(1-.14)+r*flip*.14,
            y+v*.86+(r/2-h)*.14,gold[4],2);
          box(x+tip*flip-1,y+v-1,3,2,gold[5]);dot(x+tip*flip-1,y+v-2,light);
        }
        if(regal){
          const xx=x+tip*flip, yy=y+v;
          box(xx-1,yy-2,3,3,gold[3]); dot(xx-1,yy-2,light);
        }
      }
      ridge(-r,-r/2-h-1,r,r/2-h-1,thatch?straw[6]:regal?gold[5]:p[6]);
      if(r>0)for(const s of [-1,1]){
        const xx=x+flip*s*r, yy=y+s*r/2-h;
        box(xx-1,yy-2,3,4,ink);box(xx-1,yy-2,2,2,regal?gold[4]:p[5]);
        if(regal){
          line(xx,yy,xx+flip*s*4,yy-6,gold[1],2,2);
          line(xx,yy,xx+flip*s*4,yy-6,gold[5]);
          box(xx+flip*s*3,yy-7,3,2,light);
          if(black) {
            oval(xx,yy-2,3,2,gold[3]);oval(xx,yy-3,2,1,gold[5]);
            line(xx,yy-2,xx+flip*s*4,yy-8,gold[5],2,2);
            dot(xx-1,yy-3,ink);dot(xx+1,yy-3,light);
            line(xx+flip*s*4,yy-7,xx+flip*s*8,yy-10,gold[5],2);
            line(xx+flip*s*4,yy-7,xx+flip*s*3,yy-11,gold[4],2);
          }
        }
      }
    }
    // 唐破風と千鳥破風。B は金具を一画素ずつ足せるよう破風幅を広くとる。
    function dormer(x,y,s,r,h,curved=false) {
      const roofEdge=i=>y-i*s/2-h*(curved?.5+.5*cos(i/r*PI):1-A(i/r));
      for(let i=-r;i<=r;i++){
        const u=x+i,v=R(y-i*s/2), t=R(roofEdge(i));
        box(u,t,1,v-t+1,white[s<0?6:3]);
        if(A(i)<r*.38)box(u,t+1,1,v-t,i%3?ink:wood[2]);
        box(u,t-3,1,6,ink); dot(u,t+1,gold[s<0?5:3]);dot(u,t-3,tile[5]);
        if(fixed&&i%5===0)dot(u,t-1,gold[4]);
      }
      if(fixed){
        oval(x,y-h+2,3,3,gold[2]);oval(x,y-h+1,2,2,gold[5]);dot(x,y-h+1,gold[2]);
      } else box(x-1,y-h-3,3,3,gold[4]);
    }
    function hanging(x,y,p=red,n=18,crest=gold) {
      box(x,y-n-4,2,n+6,ink);box(x,y-n-4,1,n+5,wood[6]);
      box(x-8,y-n-3,11,1,ink);box(x,y-n-6,2,2,gold[5]);
      for(let i=0;i<n-2;i++){
        const a=x-8+R(sin(i*.45)), b=y-n-2+i;
        box(a,b,7,1,p[i<n-5?3:2]);box(a+1,b,3,1,p[4]);dot(a,b,p[5]);
      }
      const c=y-n+4;
      for(const i of [-1,1]){
        box(x-5,c+i*2,2,2,crest[6]);
        box(x-5+i*2,c,2,2,crest[6]);
      }
      dot(x-5,c,crest[3]);
    }
    function pine(x,y) {
      line(x,y,x+3,y-11,dark,1,3); line(x,y-6,x-5,y-12,dark,1,2);
      for(const [a,b,r] of [[5,-8,5],[-4,-11,6],[1,-15,5]]){
        oval(x+a,y+b,r,3,leaf[0]);oval(x+a-1,y+b-1,r-1,2,leaf[2]);
        oval(x+a-2,y+b-2,r-2,1,leaf[4]);dot(x+a,y+b-3,leaf[6]);
      }
    }
    // 固定視点では小天主と渡廊を天主の輪郭に合わせて、背の低い順に描き込む。
    // 左の棟、欄干の朱、金の円形飾りを、奥の大屋根と重ねない配置。
    function annex() {
      const x=-62,y=-10;
      base(x,y+16,29,28,16,4);
      wall(x,y,21,19,20,white,tile,'slit');
      roof(x,y-19,33,31,12,lacquer,4,'hip',8);
      wall(x,y-29,16,16,15,red,wood);
      rail(x,y-29,20,20);
      roof(x,y-43,27,26,15,lacquer,5,'palace',7);
      dormer(x-7,y-33,-1,7,7);
      hanging(x-15,y,red,24);
      pine(x-7,y+10);
      // 大手から入る小さな玄関と、庇を挟む提灯
      const u=-26,v=8;
      wall(u,v,23,15,16,white,wood,'shutter');
      roof(u,v-15,32,23,12,lacquer,4,'hip',10);
      dormer(u-10,v-7,-1,10,11,true);
      for(const i of [-1,1])lantern(u-8+9*i,v-1+i*4);
      pine(u+10,v+1);
    }
    function drum(x,y,r,h,p,windows=false,oct=false) {
      const arc = i => R(oct?min(.5*r,.7*r-.5*A(i)):.5*sqrt(r*r-i*i));
      for(let i=-r;i<=r;i++) {
        const k=i/r, v=y+arc(i);
        const shade=k<-.84?4:k<-.4?6:k<-.18?5:k<.42?4:k<.65?3:2;
        box(x+i,y-arc(i)-h,1,h+2*arc(i)+1,A(i)===r?ink:p[shade]);
        box(x+i,v-h,1,3,p[1]);
        box(x+i,v-2,1,3,ink);dot(x+i,v-2,gold[shade]);
        if(windows){
          const u=(i+2*r)%8;
          if(u<5){
            const a=R(A(u-2));
            box(x+i,v-h+4+a,1,h-8-a,ink);
            if(u===1||u===3)box(x+i,v-h+5+a,1,h-10-a,oct?gold[3]:cobalt[5]);
          } else if(oct&&u===6)box(x+i,v-h+1,1,h-3,gold[5]);
        }
      }
    }
    function azuchi() {
      // 半層ずらした御殿、下見板、白漆喰、朱の八角円堂と金の望楼。
      const early=stage===1, w=early?60:82;
      base(0,0,w,w,early?16:25,early?5:8);
      const entrance=(x,y,s,n,face)=>{
        if(face!==0)return;
        const u=x+s*n/2,v=y-n/4;
        for(let i=-6;i<=6;i++) {
          const pos=R(v-i*s/2), h=15-R(i*i/10);
          box(u+i,pos-h,1,h+1,ink);
          if(i%3===0)dot(u+i,pos-5,gold[3]);
          box(u+i,pos-h-1,1,2,stone[7]);
        }
      };
      if(!early)faces(0,0,w,w,entrance);
      const tiers=early ? [[44,38,19,14],[28,25,17,16]]
        : [[62,56,23,15],[51,46,19,15],[41,36,18,15]];
      let z=early?16:25;
      for(let i=0;i<tiers.length;i++) {
        const [a,b,h,pitch]=tiers[i];
        const p=i===1?tile:white;
        wall(0,-z,a,b,h,p,i?wood:tile,i===0?'slit':'pane');
        if(!early&&i===1||fixed&&i===2){
          floor(0,-z,a+3,b+3,wood[2]);
          // 前の庇と欄干のみ描き直す
          wall(0,-z,a,b,h,p,wood);
          rail(0,-z-1,a+4,b+4,i===1?red:wood);
        }
        if(!early&&i===1)faces(0,-z,a,b,(u,v,s,n)=>{
          band(u,v-14,s,n,6,tile[0]);
          for(let j=2;j<n-2;j+=5){
            box(u+s*j,v-j/2-14,2,6,wood[2]);dot(u+s*j,v-j/2-13,gold[5]);
          }
        });
        if(i===0&&!early)faces(0,-z,a,b,(u,v,s,n,face)=>{
          if(face===0||face===1&&fixed){
            band(u+s*9,v-8,s,n-18,1,wood[0]);
            for(let l=12;l<n-9;l+=7){
              box(u+s*l,v-l/2-13,4,6,ink);box(u+s*l+1,v-l/2-12,1,4,gold[4]);
            }
          }
        });
        z+=h;
        const cap=early&&i===1;
        const span=fixed?20:16;
        roof(0,-z,a+span,b+span,pitch,lacquer,cap?6:8,cap?'palace':'hip',R(a*.24));
        if(!early) faces(0,-z,a+span-2,b+span-2,(u,v,s,n,face)=>{
          const t=face%2===0;
          if(i===0&&t&&fixed) {
            for(const f of [.29,.71])dormer(u+s*R(n*f),v-n*f/2-2,s,11,11);
          } else if(t||i!==1) {
            dormer(u+s*n/2,v-n/4-2,s,R(n*(fixed?.28:.22)),i===1?15:11,i===1);
          }
        });
        z+=early?11:12;
      }
      if(early){
        if(fixed){hanging(-24,-14,cobalt,23);pine(18,-11)}
        return;
      }
      if(stage===3) {
        drum(0,-z,fixed?27:24,fixed?26:21,red,true,true);
        rail(0,-z,fixed?33:27,fixed?33:27,red);
        z+=fixed?24:20;
        roof(0,-z,fixed?46:42,42,13,lacquer,7,'hip',6);
        z+=fixed?8:10;
      }
      wall(0,-z,fixed?30:24,21,21,gold,wood,'slit');
      rail(0,-z,fixed?34:27,23,red);
      roof(0,-z-21,fixed?51:42,36,19,lacquer,7,'palace',fixed?16:12);
      faces(0,-z-21,fixed?50:41,35,(u,v,s,n,face)=>{
        if(face%2===0)dormer(u+s*n/2,v-n/4-2,s,fixed?16:8,fixed?16:8,true);
        else if(fixed)dormer(u+s*n/2,v-n/4-1,s,9,10);
      });
      for(const [u,v] of [[-29,29],[29,-29],[29,29],[-29,-29]]){
        const [x,y]=point(u,v,25);
        if(y<-30)continue;
        if(u<0||v<0)hanging(x,y,cobalt,28);
        else pine(x,y);
      }
      if(fixed){
        annex();
        pine(45,-14);
        hanging(71,-8,red,41);
        for(const i of [-1,1]) {
          lantern(i*22,-z-14,red);
          const x=i*16,y=-z-40+x*.5;
          box(x-3,y-3,6,4,gold[3]);
          line(x+i,y-4,x+5*i,y-9,gold[5],2,3);
          box(x-2,y-4,3,2,light);dot(x+i,y-2,ink);
        }
      } else if(q===1||q===2){
        const s=q===1?1:-1;
        // 搦手側は白壁の長い面を出格子と小庇で区切る。
        for(let i=0;i<3;i++) {
          const x=(14+i*17)*s,y=-8-i*8.5;
          box(x-4,y-5,9,6,tile[0]);
          for(let j=-3;j<=3;j+=3)box(x+j,y-5,1,6,wood[4]);
          line(x-6,y-6+s*3,x+6,y-6-s*3,tile[2],2);
          line(x-6,y-7+s*3,x+6,y-7-s*3,tile[6]);
        }
      }
    }
    function temple() {
      base(0,0,29,29,6);
      for(let i=0;i<5;i++) {
        const a=19-2*i,b=35-i*3,y=-6-i*17;
        wall(0,y,a,a,13,white,red);
        if(fixed||!i)rail(0,y,a+4,a+4,red);
        roof(0,y-12,b,b,12,lacquer,6,'hip');
        for(const x of [-b,b]){
          box(x,y-14,1,4,wood[1]);box(x-1,y-11,3,2,gold[4]);dot(x-1,y-12,light);
        }
      }
      box(-1,-115,3,22,ink);
      for(let i=0;i<6;i++){
        const w=4-F(i/2);
        box(-w,-99-i*3,2*w+1,2,wood[1]);box(-w,-99-i*3,2*w,1,gold[5]);
      }
      oval(0,-117,2,3,gold[3]);box(-1,-119,1,3,light);
      if(fixed){
        pine(-17,-2);
        hanging(18,-4,red,23);
        for(const x of [-14,14])lantern(x,-13,red);
      }
    }
    function parapet() {
      if(kind==='wall'){
        base(0,0,35,12,11,2);
        wall(0,-11,34,6,9,white,wood,'slit');
        roof(0,-20,35,9,4,tile,0,'gable');
      } else if(kind==='tower'){
        base(0,0,29,29,12,3);
        wall(0,-12,21,21,16,white,tile,'slit');
        roof(0,-27,33,33,10,lacquer,4,'hip',6);
        wall(0,-35,15,15,15,white,tile);
        roof(0,-48,28,26,12,lacquer,5,'hip',7);
        hanging(...point(10,10,13),cobalt,22);
      } else {
        // 門下は抜き、二本の石脚に櫓を渡す。
        const posts=[-12,12].map(u=>point(u,0,0)).sort((a,b)=>a[1]-b[1]);
        for(const [x,y] of posts) {
          base(x,y,10,18,5,1);
          wall(x,y-5,7,13,12,wood,wood,'blank');
        }
        wall(0,-17,31,15,14,white,wood,'slit');
        roof(0,-30,39,24,11,lacquer,4,'hip',12);
        faces(0,-17,31,15,(u,v,s,n,face)=>{
          if(face%2===0){
            dormer(u+s*n/2,v-n/4-12,s,8,7,true);
            for(const i of [5,n-5])lantern(u+s*i,v-i/2+3);
          }
        });
      }
    }
    function archedBridge(){
      const ys = q===0||q===3?1:-1, xs=q<=1?-1:1;
      const place=(x,y)=>point(x*xs*-1,y*ys,8-R(7*(y/45)**2));
      const balustrade=x=>{
        for(let i=-45;i<=45;i++){
          const [u,v]=place(x,i);
          if(i%9===0){
            box(u-1,v-10,3,13,dark);box(u-1,v-8,2,10,red[4]);
            box(u-1,v-11,3,2,gold[4]);dot(u-1,v-11,light);
          }
          box(u,v-7,1,3,red[1]);dot(u,v-7,red[5]);box(u,v-3,1,1,red[3]);
        }
      };
      balustrade(-12);
      for(let y=-45;y<=45;y++) {
        const [x,v]=place(12,y);
        if(y%15===0&&A(y)<45){box(x-2,v,5,13,wood[1]);box(x-1,v,1,12,wood[3])}
        box(x,v,2,5,dark);box(x,v,2,2,red[3]);
        for(let i=-12;i<=12;i++){
          const [a,b]=place(i,y);
          box(a,b,1,2,wood[y%4===0?2:y%4===1?6:4]);
        }
      }
      balustrade(12);
    }
    function awning(u,v,s,n,p,market) {
      const depth=market?8:5;
      for(let i=0;i<=n;i++) {
        const x=u+i*s, y=v-i/2-14;
        const cloth=F(i/4)%2===0?p:white;
        line(x,y,x-s*depth,y+depth,cloth[i%4===0?3:5],2);
        box(x-s*depth,y+depth,1,3,cloth[2]);
        dot(x-s*depth,y+depth,cloth[6]);
      }
      if(market){
        for(const i of [0,n])box(u+i*s-s*depth,v-i/2-7,1,10,wood[2]);
        band(u-s*4,v-1,s,n,4,wood[2]);band(u-s*4,v-1,s,n,1,straw[6]);
        for(let i=2;i<n-1;i+=4){
          const col=[leaf,red,straw][F(i/4)%3];
          oval(u-s*4+i*s,v-2-i/2,2,1,col[3]);
          dot(u-s*4+i*s,v-3-i/2,col[6]);
        }
      }
    }
    function house() {
      const market=kind==='market', farm=kind==='farm', shop=kind==='shop';
      const barracks=kind==='barracks', samurai=kind==='samurai';
      const forge=kind==='forge', store=kind==='store';
      const turn=kind==='town'&&variant;
      const a=turn?17:market?22:barracks?30:26,b=turn?26:market?15:18;
      const h=shop?29:samurai?24:store?20:market?15:farm?14:variant?18:17;
      const upper=h>22, roofCol=farm?straw:market?(variant?red:jade):variant&&!store?lead:tile;
      const fabric=variant?red:cobalt;
      const [x,y]=point(0,-2,0);
      base(x,y,a+2,b+2,3,1);
      // 均一な間口を避け、店蔵では二階の窓を横一列に並べる。
      const p=store||samurai||shop?white:market?wood:variant?wood:straw;
      wall(x,y-3,a,b,upper?15:h,p,store?tile:wood,
        store?'slit':market?'blank':'shutter');
      if(upper){
        wall(x,y-17,a,b,h-12,p,wood);
        if(shop)rail(x,y-17,a+2,b+2,wood);
      }
      if(turn){
        // 棟が地面の y 軸に走る町家。長辺方向の入れ替えに合わせて屋根だけ回す。
        roof(x,y-h-2,24,34,13,roofCol,2,'hip',5);
      } else {
        const pitch=farm?20:samurai?14:market?8:13;
        roof(x,y-h-2,a+6,b+7,pitch,roofCol,farm?1:2,
          farm||samurai||market?'hip':'gable',a*.34);
      }
      if(farm) {
        const [xx,yy]=point(0,-2,h+22);
        for(let i=-9;i<=9;i+=6){
          const u=xx+(odd?-1:1)*i,v=yy+i/2;
          line(u-3,v-3,u+3,v+3,wood[1],2);line(u+3,v-3,u-3,v+3,wood[3],2);
        }
      }
      if(forge){
        const [u,v]=point(6,-6,0);
        box(u-3,v-35,7,14,ink);box(u-2,v-33,4,11,stone[3]);
        for(let i=0;i<4;i++)box(u-2+i%2,v-33+i*3,3,1,stone[5]);
        box(u-4,v-36,9,4,dark);box(u-4,v-36,8,1,stone[5]);
      }
      faces(x,y-3,a,b,(u,v,s,n,face)=>{
        if(face===0||market&&face===2) {
          if(shop||market)awning(u,v,s,n,fabric,market);
          if(samurai)dormer(u+s*n/2,v-n/4-h,s,8,8,true);
          if(forge){
            for(let i=-6;i<=6;i++){
              const yy=v-n/4-i*s/2, l=11-F(i*i/8);
              box(u+s*n/2+i,yy-l,1,l,ink);
              box(u+s*n/2+i,yy-l+3,1,l-3,red[2]);
              if(A(i)<5){
                const h=3+(i*i+2)%4;
                box(u+s*n/2+i,yy-h,1,h,red[5]);box(u+s*n/2+i,yy-3,1,3,gold[5]);
              }
            }
          }
          if(kind==='town'||shop) {
            for(let j=-5;j<5;j++){
              const pos=u+s*(n/2+j),t=v-(n/2+j)/2-10;
              box(pos,t,1,6,fabric[j%3===0?2:4]);dot(pos,t+1,white[6]);
            }
            lantern(u+s*(n-3),v-n/2-6);
          }
          if(store){
            band(u+s*8,v-11,s,10,11,wood[1]);
            band(u+s*8,v-11,s,10,2,wood[4]);box(u+s*13,v-16,1,10,ink);
          }
        }
        if(face===1&&shop)hanging(u+s*(n-3),v-n/2,fabric,19);
        if(face%2===0&&barracks){
          for(const j of [3,6,9]){
            const xx=u+s*j, yy=v-j/2;
            line(xx,yy,xx+3,yy-21,dark);box(xx+2,yy-23,2,4,white[6]);
          }
        }
      });
      if(q===0||q===3){
        if(barracks) hanging(...point(11,10,0),cobalt,31);
        if(samurai) {
          pine(...point(-10,10,0));
          const [u,v]=point(3,11,0);
          wall(u,v,12,4,9,wood,wood,'blank');
          roof(u,v-10,16,8,5,tile,1,'gable');
        }
        if(farm||shop||forge||store||market)crate(...point(11,12,0),forge?stone:straw);
        if(fixed){
          if(farm||store)crate(...point(6,13,0),wood);
          if(kind==='town'||shop){
            const [u,v]=point(-10,12,0);
            oval(u,v,5,2,dark);oval(u,v-2,5,3,leaf[2]);
            oval(u-1,v-3,3,2,leaf[4]);dot(u-3,v-4,red[6]);dot(u,v-4,light);
          }
          if(shop)lantern(...point(10,9,18));
          if(shop||kind==='town'&&!variant){
            // 格子の外に差し掛けた庇。二階の虫籠窓と暖簾の境を強調。
            const yy=shop?-16:-10;
            roof(-9,yy,29,7,5,lead,1,'gable');
            if(shop){
              box(18,-27,2,29,dark);
              box(17,-28,11,2,wood[3]);box(20,-26,7,17,dark);
              box(21,-25,5,15,white[6]);
              for(const j of [-23,-18,-14]){
                box(22,j,3,1,red[2]);box(23,j-1,1,3,red[3]);
              }
            }
          }
          if(farm) {
            for(let i=0;i<3;i++){
              oval(-15-4*i,3-i,4,4,wood[1]);
              oval(-15-4*i,2-i,3,3,straw[5]);
              dot(-15-4*i,2-i,straw[2]);
            }
          }
          if(store)hanging(-18,-1,wood,22);
        }
      }else if(!fixed){
        if(forge||shop||market)crate(...point(-11,-11,0),forge?stone:wood);
        if(shop||barracks)hanging(...point(-11,-11,0),fabric,24);
        if(farm||samurai)pine(...point(-10,-11,0));
        if(forge) {
          const [u,v]=point(6,-6,0);
          box(u-6,v-28,14,3,wood[3]);box(u-5,v-28,12,1,gold[3]);
        }
      }
    }
    function palace() {
      base(0,0,64,46,25,5);
      faces(0,0,64,46,(x,y,s,n,f)=>{
        if(f%2!==0)return;
        for(let i=-9;i<=9;i++){
          const v=y-n/4-i*s/2,h=20-R(i*i/11);
          box(x+s*n/2+i,v-h,1,h,ink);
          box(x+s*n/2+i,v-h-3,1,3,white[5]);
          if(A(i)===8)box(x+s*n/2+i,v-h,1,h,white[4]);
        }
      });
      wall(0,-25,50,32,31,red,red);
      rail(0,-25,55,37,white);
      roof(0,-55,72,51,20,jade,10,'palace',21);
      wall(0,-70,38,26,24,red,red);
      rail(0,-70,44,30,red);
      roof(0,-93,63,44,26,jade,10,'palace',17);
      faces(0,-25,50,32,(x,y,s,n)=>{
        band(x,y-19,s,n,7,red[1]);
        for(let i=0;i<=n;i+=4) {
          box(x+s*i,y-i/2-19,2,7,red[s<0?5:3]);
          dot(x+s*i,y-i/2-18,gold[5]);
        }
      });
      faces(0,-70,38,26,(x,y,s,n,f)=>{
        if(f%2!==0)return;
        for(const i of [1,n-1])lantern(x+s*i,y-i/2-14);
        band(x+s*11,y-19-5,s,16,7,cobalt[1]);
        for(let i=13;i<27;i+=4){
          box(x+s*i,y-i/2-18,2,4,gold[4]);
          if(fixed)dot(x+s*i-s,y-i/2-17,light);
        }
      });
      if(fixed){
        for(const u of [-26,26])hanging(...point(u,18,25),red,34);
        for(const x of [-54,54,-60,60]){
          // 角の飾りは主棟と同じ金色。軒先に吊るす灯籠は朱色を残す。
          const k=x<0?-1:1;
          const yy=A(x)===54?-93+(x<0?-4.75:4.75)-10:-55+(x<0?-5.25:5.25)-10;
          line(x,yy,x+7*k,yy-6,gold[3],2);
          line(x,yy-1,x+5*k,yy-7,gold[6]);
          box(x+6*k,yy-9,2,4,gold[4]);
          line(x-k*4,yy+4,x-k*4,yy+11,wood[1]);
          lantern(x-k*4,yy+12);
        }
        for(let i=0;i<3;i++){
          box(-15+i*4,-16+i*2,2,12+i,wood[1]);
          lantern(-15+i*4,-4+3*i);
        }
        pine(48,8);
      }
    }
    // ドームの曲線とミナレットの天蓋。緯線の刻みをタイルの質感に使う。
    function cupola(x,y,r,h) {
      const big=r>10;
      for(let j=0;j<=h;j++) {
        const t=j/h, w=max(1,R(r*sin(t**.79*PI*.63)));
        for(let i=-w;i<=w;i++){
          const a=i/w, v=y-h+j+R(w*.45*sqrt(1-a*a));
          const rib=R(Math.asin(a)*8)%4===0;
          const c=A(i)===w?0:a<-.83?4:a<-.37?5:a<-.2?6:a<.04?5:a<.39?4:a<.72?3:2;
          const tile=big&&j%5===0;
          box(x+i,v-3,1,4,jade[max(0,min(7,c+(rib?1:0)-(tile?1:0)))]);
          if(big&&fixed&&j%6===4&&rib)dot(x+i,v,gold[5]);
          if(j===h)box(x+i,v,1,3,gold[c]);
        }
      }
      box(x-1,y-h-12,2,12,gold[2]);box(x-1,y-h-12,1,12,gold[5]);
      for(const i of [5,9])oval(x,y-h-i,2,2,gold[4]);
      if(big){
        for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
          if(i*i+j*j<19&&(i-2)**2+(j+1)**2>=14)dot(x+i,y-h-14+j,gold[5]);
        }
      }
    }
    function mosque() {
      const towers=[[-34,23],[34,-21]].map(([u,v])=>point(u,v,0)).sort((a,b)=>a[1]-b[1]);
      const minaret=(x,y)=>{
        drum(x,y,7,79,white);
        for(const z of [12,45,75])drum(x,y-z,8,4,cobalt);
        drum(x,y-76,10,6,white);drum(x,y-82,5,15,white,true);
        cupola(x,y-97,7,13);
      };
      minaret(...towers[0]);
      base(0,0,58,52,8,2,white);
      wall(0,-8,47,43,38,white,white,'blank');
      faces(0,-8,47,43,(x,y,s,n,f)=>{
        for(let i=8;i<=n-6;i+=14){
          const front=f===0&&i===22;
          for(let k=-5;k<=5;k++){
            const u=x+s*i+k,v=y-(i+s*k)/2,h=(front?30:24)-A(k);
            box(u,v-h-2,1,h+2,cobalt[3]);box(u,v-h,1,h,k%3?ink:jade[2]);
            if(fixed)dot(u,v-h-1,gold[6]);
            if(A(k)<4) {
              dot(u,v-h+4,gold[4]);dot(u,v-h+7,cobalt[6]);
            }
          }
        }
        band(x,y-37,s,n,4,cobalt[3]);band(x,y-36,s,n,1,jade[6]);
      });
      floor(0,-47,48,44,white[6]);
      faces(0,-47,48,44,(x,y,s,n)=>{
        for(let i=0;i<=n;i+=4) {
          box(x+s*i-1,y-i/2-3,3,4,white[s<0?6:4]);
          dot(x+s*i,y-i/2-4,gold[5]);
        }
      });
      drum(0,-47,26,19,white,true);
      cupola(0,-65,29,41);
      if(fixed){
        // 手前に小円蓋を二つ置き、主ドームから外壁へ高さをつなぐ。
        for(const s of [-1,1]) {
          drum(31*s,-47,11,9,white);
          cupola(31*s,-55,12,15);
        }
        for(let j=0;j<5;j++) {
          band(-30-j,5+1.5*j,-1,16,2,white[4]);
          band(-30-j,5+1.5*j,-1,16,1,white[6]);
        }
      }
      minaret(...towers[1]);
    }
    function europe() {
      const turret=(x,y,h)=>{
        drum(x,y,12,h,stone);
        for(let z=1;z<h;z+=5)for(let i=-11;i<=11;i++){
          const v=y-z+R(.5*sqrt(144-i*i));
          const b=i<-4?5:i<4?4:3;
          dot(x+i,v,stone[b-1]);
          if((i+z)%8===0)box(x+i,v-4,1,4,stone[b-1]);
          if((i+z)%8>1&&i<0)dot(x+i,v-1,stone[b+1]);
        }
        for(let j=12;j<h-7;j+=16){
          for(const i of [-6,4]){
            box(x+i,y-j,3,8,ink);box(x+i,y-j+2,1,4,gold[4]);
          }
          for(let i=-12;i<=12;i++) {
            const v=y-j-4+R(.5*sqrt(144-i*i));
            box(x+i,v,1,2,stone[1]);dot(x+i,v,stone[i<0?6:4]);
          }
        }
        drum(x,y-h+4,14,7,white);
        for(let i=-12;i<=12;i+=4) box(x+i-1,y-h+R(.5*sqrt(196-i*i)),3,4,stone[i<0?5:3]);
        for(let i=-14;i<=14;i++){
          const a=R(.5*sqrt(196-i*i));
          const v=y-h+a;
          const top=y-h-29+2*A(i),k=i<-6?5:i<1?4:i<6?3:1;
          box(x+i,top,1,v-top,tile[k]);
          for(let j=top+3;j<v;j+=6)dot(x+i,j,tile[k-1]);
          if(i%3===0)dot(x+i,v-1,tile[6]);
        }
        hanging(x,y-h-26,red,14);
      };
      const towers=[[-22,-21],[22,-21],[22,21],[-22,21]]
        .map(([u,v])=>[...point(u,v,0),v>0?43:65]).sort((a,b)=>a[1]-b[1]);
      turret(...towers[0]);
      base(0,0,45,42,42,1);
      base(0,-42,31,29,31,1,white);
      wall(0,-73,30,28,19,white,stone,'slit');
      roof(0,-91,35,33,33,lead,0,'hip',10);
      hanging(0,-120,red,17);
      faces(0,0,45,42,(x,y,s,n,f)=>{
        for(let i=0;i<n;i+=6)band(x+s*i,y-i/2-47,s,3,6,stone[5]);
        if(f===0){
          for(let i=-8;i<=8;i++){
            const v=y-n/4-s*i/2,h=27-R(i*i/10);
            box(x+s*n/2+i,v-h-3,1,3,white[5]);
            box(x+s*n/2+i,v-h,1,h,i%3?wood[1]:ink);
          }
          if(fixed)for(const i of [11,n-9])hanging(x+s*i,y-i/2-15,red,22);
        }
      });
      for(const t of towers.slice(1))turret(...t);
      if(fixed) {
        for(const [x,y] of [[-44,-20],[-31,-35],[3,-14],[39,-43]]){
          for(let i=0;i<11;i++){
            const u=x+R(2*sin(i)),v=y+i;
            box(u-1,v,4,2,leaf[1]);dot(u-1,v-1,leaf[4]);dot(u+1,v,leaf[3]);
          }
        }
        hanging(-13,-48,red,20);
        for(const s of [-1,1]){
          const x=s*11,y=-61+s*5;
          box(x-2,y-11,5,13,ink); box(x-1,y-10,3,10,cobalt[3]);
          box(x-1,y-9,1,7,gold[5]);box(x-2,y+1,6,1,white[6]);
        }
        for(let i=0;i<8;i++){
          band(-15-i,13+i/2,-1,12,2,wood[1]);band(-15-i,13+i/2,-1,12,1,wood[5]);
        }
      }
    }
    if(castle)azuchi();
    else if(pagoda)temple();
    else if(bridge)archedBridge();
    else if(['tower','gate','wall'].includes(kind))parapet();
    else if(kind==='china')palace();
    else if(kind==='dome')mosque();
    else if(kind==='europe')europe();
    else house();
    ctx.putImageData(img,0,0);
    return {canvas,x:X,y:Y};
  };
})();
