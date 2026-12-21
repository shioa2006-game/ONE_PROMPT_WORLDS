// 安土山、湖畔と宿場。位置はタイル、標高は基準投影時の画素で持つ。
const Azuchi = (() => {
  'use strict';
  const {sin,cos,abs,min,max,floor,hypot,imul} = Math;
  const seed = 1582;
  function rng(start = seed) {
    let n = start;
    return () => ((n = (imul(1664525,n)+1013904223) >>> 0) / 4294967296);
  }
  function hash(x,y) {
    let h = imul(x,374761393) + imul(y,668265263) + seed | 0;
    h = imul(h ^ h >>> 13,1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  function noise(x,y) {
    const i=floor(x), j=floor(y);
    x-=i; y-=j;
    return (hash(i,j)*(1-x)+hash(i+1,j)*x)*(1-y)+(hash(i,j+1)*(1-x)+hash(i+1,j+1)*x)*y;
  }
  const clamp=(n,a=0,b=1)=>max(a,min(n,b));
  const coast=y=>-5.55+1.3*sin(y*.66)+.45*cos(y*1.6)+.23*sin(y*2.8);
  const river=x=>8+sin(x*1.0472)*(.66+.18*sin(x*1.5))+max(0,x-8)*.46;
  const shore=(x,y)=>min(x-coast(y),abs(y-river(x))-.97-.12*cos(x*2));
  function height(x,y,d=shore(x,y)) {
    if(d<0)return 0;
    const r=max(abs(x),abs(y));
    // 城山の曲輪と大手道、東の稜線。斜面の粗さを平野で消す。
    const hill=r<3.28?clamp((3.03-r+.24*noise(x*2,y*2))*1.18)*24+clamp(2-r)*7:0;
    const ridge=max(0,(-y-3.4)*.22,(x-10)*.24,(y-16)*.2);
    const crag=ridge>0 ? min(1,ridge)*max(0,18+56*noise(x*.19,y*.19)+20*noise(x*.53,y*.53)
      +7*noise(x*1.55,y*1.55)+4*noise(4*x,4*y)+87*max(0,1-Math.sqrt((x-4)**2+(y+8.5)**2)*.29)) :0;
    return clamp(d*2.6)*(5+hill+crag+1.5*noise(x*.62,y*.62));
  }
  function road(x,y,stage) {
    const bend=y< -4?1.5*sin(.83*(y+4)):0;
    let dist=abs(x);
    if(stage>1) {
      dist=min(dist,abs(y-3.35),abs(x-6-bend));
      if(x>=-.3)dist=min(dist,abs(y+2.95));
    }
    if(stage===3) {
      if(y>-2.5 && y<6.5) dist=min(dist,abs(x-3.1),abs(x-9.2));
      if(y>0)dist=min(dist,abs(y-6.35),abs(y-10.4));
    }
    return dist;
  }
  const names={castle:'安土城 天主',wall:'石垣と塀',tower:'隅櫓',gate:'大手門',samurai:'武家屋敷',
    town:'町家',market:'六斎市',shop:'呉服商',pagoda:'五重塔',farm:'農家',barracks:'兵舎',forge:'鍛冶場',
    store:'蔵',bridge:'木橋',lot:'空き地',china:'中華の楼閣',dome:'ドームとミナレット',europe:'欧州の石造城郭'};
  const lot={kind:'lot',id:'lot',name:'空き地',x:4.05,y:-2.05};
  function scene(stage) {
    const rand=rng(), buildings=[], trees=[], glints=[], grass=[];
    function add(kind,x,y,id,name,turn=0) {
      buildings.push({kind,x,y,id:id||'b'+buildings.length,name:name||names[kind],turn,variant:hash(floor(x*2),floor(y*2))>.54?1:0});
    }
    add('castle',0,0,'keep');
    add('store',-1.9,-1.94,'hidden','御金蔵');
    add('bridge',0,8);
    if(stage>1) {
      add('bridge',6,8);
      add('pagoda',5,-1.05,'temple');
      for(const x of [-2,-1,0,1,2])add(!x?'gate':abs(x)===2?'tower':'wall',x,2);
      for(const y of [-1,0,1])for(const x of [-2,2]) add('wall',x,y,null,null,1);
      add('tower',2,-2);
      for(const x of [-1,0,1])add('wall',x,-2);
      if(stage===3){
        add('store',-3.35,-1.55);
        add('town',-3.63,1.02);
        add('tower',-3.74,2.48);
        add('shop',-3.4,-2.52);
      }
      add('samurai',-2.95,1.55);
      add('barracks',-3.15,-.25);
      add('forge',4.15,4.2,'smith','刀鍛冶');
      add('market',1,4.15);
      add('shop',2.1,4.24);
      add('store',-1.25,4.55);
      add('samurai',4.82,1.96);
      add('market',6.98,2.31);
    }
    for(const [x,y] of [[-1.3,10],[2.55,11.3],[1.2,5.33],[-2.65,5.52],[4.2,12.1],[7.6,10.95],[-1.3,13.65]])add('farm',x,y);
    if(stage>1) {
      const kinds=['town','shop','town','town','store','market','town','samurai','barracks'];
      for(const x of [-4,-3,-2,-1,1,2,4,5,7,8,10]) for(const y of [-2.04,-.96,.12,1.21,2.38,4.2,5.33,9.58,11.3]) {
        if((x<=2 && y<3) || (x===4&&y<0) || shore(x,y)<.66 || (stage===2&&hash(x,y*10|0)<.79)) continue;
        if(buildings.some(b=>hypot(b.x-x,b.y-y)<(stage===3?.86:1.05)))continue;
        const k=kinds[floor(hash(x,y*10|0)*kinds.length)];
        add(y>9?'farm':k,x+rand()*.12-.06,y+rand()*.12-.06);
      }
    }
    for(let i=0;i<13000;i++){
      const x=rand()*46-13,y=rand()*50-23,d=shore(x,y);
      if(d<-.25 && i%3===0)glints.push({x,y,k:rand()});
      if(d<.22 || road(x,y,stage)<.38) continue;
      const forest=y<-3.5||x>10.6||y>15.6;
      const farm=y>9&&x<10.5&&y<15.5;
      const rocky=forest&&height(x,y,d)>62;
      const chance=forest?(rocky?.04:.14+noise(x*.6,y*.6)**2*1.55):farm?.015:stage===1?.18:.065;
      if(!(x< -4 && y< -1 && y> -4) && rand()<=chance && !(x>-2.4&&x<2.4&&y>-2.4&&y<2.4)
          && hypot(x-lot.x,y-lot.y)>.6 && (forest||!buildings.some(b=>hypot(x-b.x,y-b.y)<.73))) {
        const k=rand();
        trees.push({x,y,type:k<(forest?.57:.19)?0:k>.94?3:k>.86?2:1,v:i%5,size:(forest?.85:.64)+.48*rand()});
      }else if(!farm)grass.push({x,y,v:i%7});
    }
    // 街路樹と城の紅葉。建て込み後も視線が抜ける間隔を空ける。
    for(const [x,y,type] of [[-2.55,2.5,3],[2.59,1.8,2],[-1.36,1.4,1],[1.45,-1.6,3],[3.9,-1.05,2],[.52,6.55,1],[-3,3.93,3],[-3.3,-3.7,2],[-3.6,-4.15,1],[-2.75,-3.32,3]])
      trees.push({x,y,type,v:1,size:.96});
    const units=[
      ['oda','織田本隊',0,10.8,0,3.1,0],['ambush','峠の赤備え',.7,-10.65,4,-10.65,1],
      ['forest','森の先鋒',0,-8.8,0,-3.7,0],['vanguard','柴田隊',1,3.35,9,3.35,0],
      ['east','敵先遣隊',8,3.35,12,3.35,1],['scout','斥候隊',6,10.5,6,5.5,0],
      ['guards','旗本隊',-3.9,3.35,-.94,3.35,0],['archer','敵弓隊',9.2,3.72,9.2,5.9,1],
      ['reserve','丹羽隊',6.4,-2.95,2.2,-2.95,0]
    ].slice(0,[0,3,5,9][stage]);
    const people=Array.from({length:stage*10},(_,i)=>({x:stage===1?0:[0,3.1,6,9.2][i%(stage===2?1:4)],v:i%5,k:rand()}));
    return {buildings,trees,glints,grass,units,people,stage};
  }
  function army(row,t) {
    const [id,name,x,y,u,v,enemy]=row, k=(t*.045+hash(name.length,id.charCodeAt(0)))%2;
    return {id,name,x:x+(u-x)*(1-abs(k-1)),y:y+(v-y)*(1-abs(k-1)),enemy,heading:Math.atan2(v-y,u-x)+(k>=1?Math.PI:0)};
  }
  return {seed,rng,hash,noise,shore,road,height,scene,names,army,lot,clamp,coast,river};
})();
