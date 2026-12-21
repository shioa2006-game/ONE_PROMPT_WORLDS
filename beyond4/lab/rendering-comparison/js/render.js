// A の投影像、B の一枚絵、C の方向別スプライトは同じアンカーで合成する。
const Render = (() => {
  'use strict';
  const {sin,cos,abs,PI,min,max,round,floor}=Math, Q=PI/2, tile=32*Math.SQRT2;
  const {height,army,lot,clamp}=Azuchi;
  const sprites=new Map(), scenes=new Map();
  const empty=()=>({build:0,generated:0,land:0,other:0,chunks:[]});
  let stats=empty();
  const getScene=stage=>{
    if(!scenes.has(stage)){
      const scene=Azuchi.scene(stage);
      for(const items of [scene.buildings,scene.grass,scene.trees])for(const o of items)o.z=height(o.x,o.y);
      scenes.set(stage,scene);
    }
    return scenes.get(stage);
  };
  function cached(id,fn,building=false) {
    if(sprites.has(id))return sprites.get(id);
    const start=performance.now(),a=fn();
    if(building){stats.build+=performance.now()-start;stats.generated++}
    else stats.other+=performance.now()-start;
    sprites.set(id,a);
    if(sprites.size>420)sprites.delete(sprites.keys().next().value);
    return a;
  }
  function memory() {
    const {canvas,buffers}=Land.bytes();
    let image=canvas+AtlasView.bytes();
    for(const a of sprites.values())image+=a.canvas.width*a.canvas.height*4;
    const stack=stackBytes();
    return {image,cache:image+stack+buffers,stack,entries:sprites.size};
  }
  function clear(){
    sprites.clear();scenes.clear();clearStacks();Land.clear();AtlasView.clear();stats=empty();
  }
  function building(mode,kind,stage,variant,theta) {
    const q=round(theta/Q)&3;
    const dir=mode==='A'?(round(theta*360/PI)%720+720)%720:q;
    return cached([mode,kind,stage,variant,dir].join('.'),()=>mode==='A'
      ?makeStack(kind,stage,variant,theta)
      :makeFacade(kind,stage,variant,q,mode==='B'),true);
  }
  function camera(mode,state,w,h) {
    const theta=state.lock||mode==='B'?0:mode==='A'?round(state.a*360/PI)*PI/360:state.q*Q;
    const co=cos(theta+PI/4),si=sin(theta+PI/4);
    const s=state.scale, cx=tile*(state.x*co-state.y*si),cy=tile*(state.x*si+state.y*co)*.5-state.lift;
    return {mode,theta,co,si,w,h,cx,cy,s,tile,hits:[],
      pt(x,y,z=0){
        const d=(x*si+y*co)*tile*.5;
        return [round(w*.5+s*((x*co-y*si)*tile-cx)),round(h*.5+s*(d-cy-z)),d];
      },
      delta(x,y){return [(x*co+2*y*si)/tile/s,(-x*si+2*y*co)/tile/s]},
      unproject(x,y){
        const a=(x-w/2)/s, b=(y-h/2)/s;
        let best,err=Infinity;
        for(let z=0;z<=190;z++){
          const u=((a+cx)*co+2*(b+cy+z)*si)/tile,v=(-(a+cx)*si+2*(b+cy+z)*co)/tile;
          const diff=abs(height(u,v)-z);
          if(diff<=err){best={x:u,y:v};err=diff}
        }
        return best;
      }
    };
  }
  function label(g,str,x,y,color='#f8edc7',bg='#132927e8') {
    g.font='bold 12px "Yu Gothic",sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    const a=ceilHalf(g.measureText(str).width)+6;
    g.fillStyle=bg;g.fillRect(x-a,y-10,a*2,20);
    g.fillStyle=color;g.fillText(str,x,y+1);
    return a;
  }
  const ceilHalf=w=>Math.ceil(w/2);
  function print(g,a,x,y,s) {
    const l=round(x-a.x*s),t=round(y-a.y*s),w=round(a.canvas.width*s),h=round(a.canvas.height*s);
    g.drawImage(a.canvas,l,t,w,h);
    return {l,t,w,h,a};
  }
  function ring(g,x,y,r,col,fill) {
    g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-r/2);g.lineTo(x+r,y);g.lineTo(x,y+r/2);g.closePath();
    if(fill){g.fillStyle=fill;g.fill()}
    g.strokeStyle=col;g.lineWidth=2;g.stroke();
  }
  function ellipse(g,x,y,w,h,c) {
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill();
  }
  function gallery(g,cam,state) {
    const {w,h,mode,theta}=cam;
    const kinds=['china','dome','europe'],i=state.gallery-1,k=kinds[i];
    const s=min(w/215,h/290,4);
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#132a32');grad.addColorStop(.62,'#40635a');grad.addColorStop(1,'#152b2a');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    const x=round(w/2),y=round(h*.5+42*s);
    for(let j=10;j>=0;j--)ring(g,x,y+j*s,96*s,j?'#233633':'#f0c570',j?'#544333':'#a19b64');
    ellipse(g,x+9*s,y+6*s,68*s,23*s,'#19262977');
    print(g,building(mode,k,3,0,theta),x,y,s);
    label(g,Azuchi.names[k],x,round(y+71*s));
  }
  function paint(g,mode,state,w,h) {
    const cam=camera(mode,state,w,h);
    const {theta,pt,s}=cam, t=state.time, stage=state.stage;
    g.imageSmoothingEnabled=false;
    if(state.gallery){gallery(g,cam,state);return cam}
    if(state.zoom<=1){stats.other+=AtlasView.draw(g,w,h,state.zoom,state.px,state.py,t,state.armies)||0;return cam}
    const scene=getScene(stage), far=state.zoom<1.65;
    Land.paint(g,cam,stage,stats);
    const list=[],labels=[],units=[],markers=[];
    function visible(x,y,r=60){
      return x>-r*s&&x<w+r*s&&y>-r*s&&y<h+r*s;
    }
    for(const o of scene.glints){
      const [x,y]=pt(o.x,o.y);
      if(!visible(x,y,10))continue;
      const value=sin(t*2+o.k*55);
      g.fillStyle=value>.76?'#dafff0cd':'#a3e8dc75';
      g.fillRect(x,y,round((5+3*value)*s),max(1,round(s)));
      if(value>.985)g.fillRect(x+round(4*s),y-round(s*2),round(s),round(5*s));
    }
    landing(g,cam,t,stage);
    if(!far)for(const o of scene.grass) {
      const [x,y,d]=pt(o.x,o.y,o.z);
      if(!visible(x,y,8)||cam.buried(x,y,d))continue;
      g.fillStyle=o.v===2?'#f8d975':'#55763599';g.fillRect(x,y,round(2*s),round(2*s));
      g.fillStyle='#e3d966ab';g.fillRect(x+round(2*s),y-round(1*s),round(2*s),round(s));
    }
    const push=(o,type,z,r=70)=>{
      const [x,y,d]=pt(o.x,o.y,z);
      if(!visible(x,y,r))return;
      const obj={o,type,x,y,d};
      if(type==='army')units.push(obj);
      if(cam.buried(x,y,d) && type!=='building' && type!=='lot')return;
      list.push(obj);
    };
    let i=0;
    for(const o of scene.trees)if(!far||i++%3===0)push(o,'tree',o.z);
    for(const o of scene.buildings) {
      if(far&&o.kind!=='bridge'&&o.kind!=='castle'&&o.kind!=='pagoda')continue;
      push(o,'building',o.kind==='bridge'?5:o.z,o.kind==='castle'?240:130);
    }
    if(!far && (state.task===2||state.built))push(lot,state.built?'building':'lot',height(lot.x,lot.y));
    if(state.armies)for(const row of scene.units){
      const o=army(row,t);
      push(o,'army',height(o.x,o.y)+(abs(o.y-8)<1.25?12:0));
    }
    if(!far)for(const o of scene.people){
      const n=(o.k+t*.025)%1,x=o.x+.14*(o.v%2?1:-1),y=o.x===0?3+n*10:-2.7+n*9;
      push({x,y,v:o.v},'person',height(x,y)+(abs(y-8)<1.25?12:0));
    }
    if(state.stress) {
      // 計測専用の過密な配置。街の設計とは切り離す。
      for(let j=0;j<640;j++){
        const x=j%32*.56-6,y=floor(j/32)*.6-3;
        push({x,y,kind:j%2?'shop':'town',variant:j%2},'building',height(x,y));
        if(j%5===0)push({x,y,enemy:j%2,heading:0},'army',height(x,y));
      }
    }
    list.sort((a,b)=>a.d-b.d);
    for(const {type,o,x,y} of list) {
      if(type!=='building'&&type!=='tree'||o.kind==='bridge')continue;
      const r=type==='tree'?14*o.size:o.kind==='castle'?76:24;
      ellipse(g,x+r*.23*s,y+3*s,r*s,r*.4*s,type==='tree'?'#16343366':'#3a302b65');
    }
    const target=['','hidden','lot','forest','oda','smith','ambush'][state.task];
    for(const item of list){
      const {o,type,x,y}=item;
      const selected=!!o.id&&state.selected===o.id, highlight=!!o.id&&state.help&&target===o.id;
      if(selected||highlight)ring(g,x,y,s*34,'#ffe370','#ffcb2940');
      if(state.help&&!selected&&!highlight){
        if(type==='tree')g.globalAlpha=.22;
        if(type==='building'&&o.kind!=='bridge')g.globalAlpha=state.task===2?.18:.42;
      }
      if(type==='tree') {
        const box=print(g,cached('tree'+o.type+o.v,()=>foliage(o.type,o.v)),x,y,s*o.size);
        if(!state.help&&!far)cam.hits.push({...box,o,blocker:true});
      }else if(type==='person'){
        traveller(g,x,y,s,o.v,t);
      }else if(type==='lot'){
        ring(g,x,y,s*29,'#ffe585','#fcb33865');
        cam.hits.push({o,l:x-25*s,t:y-12*s,w:50*s,h:24*s});
      }else if(type==='building'){
        const kind=o===lot?'store':o.kind;
        const a=building(mode,kind,stage,o.variant||0,theta+(o.turn||0)*Q);
        const box=print(g,a,x,y,s);
        cam.hits.push({o,...box});
        if(kind==='forge'||(kind==='farm'&&o.variant===1)){
          const stack=mode==='A';
          const [u,v]=pt(o.x+(stack?.267:.1875),o.y+(stack?-.022:-.1875),o.z+(stack?41:35));
          for(let j=0;j<4;j++){
            const k=(t*.38+j/4)%1;
            g.fillStyle='rgba(255,244,213,'+((1-k)*.78)+')';
            g.fillRect(round(u+(k*12+sin(k*8)*3)*s),round(v-k*37*s),round((3+k*5)*s),round((3+k*4)*s));
          }
        }
        if((state.labels&&kind!=='wall')||selected||highlight||far&&kind==='castle')
          labels.push({o,x,y:y-round((kind==='castle'?130:27)*s),important:selected||highlight});
      }else if(type==='army'&&!far){
        const dir=round((theta+PI/4+o.heading)*16/PI)&31,phase=floor(t*6)&3;
        const a=cached('army'+[dir,o.enemy,phase].join('.'),()=>formation(dir*PI/16,o.enemy,phase));
        cam.hits.push({o,...print(g,a,x,y,s*.93)});
        if(state.selected===o.id&&state.dest){
          const [u,v]=pt(state.dest.x,state.dest.y,height(state.dest.x,state.dest.y));
          g.strokeStyle='#ffeb95';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
          ring(g,u,v,s*17,'#ffea81');
        }
      }
      g.globalAlpha=1;
    }
    if(far){
      g.save();g.strokeStyle='#ffd78b';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();
      for(let i=-14;i<=20;i+=.25){
        const x=9+.65*sin(i);
        const [u,v]=pt(x,i,height(x,i));g.lineTo(u,v);
      }
      g.stroke();g.restore();
      for(const [n,x,y] of [['八幡',-1,12],['街道口',10,3],['峠の砦',2,-7]]){
        const [u,v]=pt(x,y,height(x,y));label(g,n,u,v);
      }
    }
    for(const {o,x,y} of units)if(far||state.help||state.labels||state.selected===o.id){
      markers.push({o,x,y:y-(far?12:round(44*s)),important:true});
    }
    if(state.task===2&&state.help&&!state.built){
      const [x,y]=pt(lot.x,lot.y,height(lot.x,lot.y));
      ring(g,x,y,s*29,'#ffdb66','#ffe87077');
      markers.push({o:lot,x,y,important:true});
    }
    const used=[];
    for(const line of [...markers,...labels.sort((a,b)=>+!!b.important-+!!a.important)]) {
      const {o,x}=line;
      let y=line.y;
      const conflict=()=>used.some(p=>abs(p.x-x)<68&&abs(p.y-y)<21);
      if(!line.important&&conflict())continue;
      while(conflict())y-=22;
      if(y<16||y>h-8)continue;
      used.push({x,y});
      if(y!==line.y){g.beginPath();g.strokeStyle='#fff0b7';g.moveTo(x,y);g.lineTo(x,line.y);g.stroke()}
      const a=label(g,o.name,x,y,line.important?'#ffeb98':'#fff7ce',o.enemy===1?'#922d23':o.enemy===0?'#134e89':'#182c2ce6');
      cam.hits.push({o,l:x-a,t:y-11,w:2*a,h:22});
    }
    return cam;
  }
  // 透明部分を通した選択。背面の建物の空白に大きな矩形判定を残さない。
  function pick(cam,x,y) {
    for(let i=cam.hits.length-1;i>=0;i--){
      const {o,l,t,w,h,a,blocker}=cam.hits[i];
      if(x<l||x>=l+w||y<t||y>=t+h)continue;
      if(a&&!a.canvas.getContext('2d').getImageData(floor((x-l)*a.canvas.width/w),floor((y-t)*a.canvas.height/h),1,1).data[3])continue;
      return blocker?undefined:o;
    }
  }
  return {paint,clear,pick,memory,getScene,reset(){stats=empty()},get stats(){return stats}};
})();
