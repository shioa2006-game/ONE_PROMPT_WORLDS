/* 住民の縮尺を比べるための配役。店の売上や欲求は計算しない。 */
const Parade=(()=>{
 const seats=new Map([['テラス奥',3],['テラス手前',5],['木陰の席',1],['パン屋のベンチ',4]]);
 const walks=[
  [0,22,21,22,15],[2,8,24,22,24],[4,31,10,31,25],
  [1,24,24,30,24],[5,25,38,32,38],[3,8,17,8,30],
  [0,27,25,31,26],[2,32,33,24,32],[5,8,18,22,18],
  [4,24,45,24,39],[1,22,25,22,34],[3,31,24,40,24]
 ];
 function build(b){
  const result=[],legal=p=>p&&!b.obj(p.i,p.j);
  const free=Array.from(b.floor.values()).filter(legal);
  function near(i,j){
   return free.reduce((best,p)=>{
    const d=Math.hypot(p.i*b.step-i,p.j*b.step-j);
    return d<best.d?{d,p}:best
   },{d:4}).p
  }
  function route(a,z){
   const via=new Map([[a,null]]),queue=[a];
   for(const p of queue){
    if(p===z)break;
    for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1]]){
     const q=b.road(p.i+i,p.j+j);
     if(legal(q)&&!via.has(q)){via.set(q,p);queue.push(q)}
    }
   }
   const path=[];
   if(via.has(z))for(let p=z;p;p=via.get(p))path.unshift(p);
   return path
  }
  const show=(who,p,id)=>result.push({who,seat:p,id,x:p.x,y:p.y,act:'sit'});
  if(!b.blank){
   const shop=[...b.objects.values()].find(p=>p.tag==='リコのパン屋');
   const door=shop&&b.entry(shop);
   walks.forEach(([who,i,j,u,v],id)=>{
    const visit=id===0&&door?.linked;
    const a=visit?b.road(door.i,door.j):near(i,j),z=near(u,v);
    if(!a||!z)return;
    const path=route(a,z);
    if(path.length>1)result.push({who,id,path,x:a.x,y:a.y,act:'walk',alpha:1,shop:visit?shop:null})
   });
  }
  // 更地や道を外した地区でも新しい椅子・ベンチの寸法を見られる。
  for(const p of b.objects.values()){
   const who=p.sitter===undefined?seats.get(p.tag):p.sitter;
   if(who!=null)show(who,p,p.id+100);
  }
  return result
 }
 function update(actors,time,step){
  for(const f of actors){
   if(f.seat)continue;
   const {path,id}=f,d=(path.length-1),pace=36/(Math.sqrt(320)*step),span=d/pace+1.8;
   const s=(time+id*2.31)%(span*2),back=s>=span;
   const progress=Math.min(d,(s%span)*pace),n=Math.min(d-1,Math.floor(progress));
   const a=path[back?d-n:n],z=path[back?d-n-1:n+1],r=progress-n;
   f.x=a.x+(z.x-a.x)*r;f.y=a.y+(z.y-a.y)*r+2;
   f.dir=progress===d?'down':z.x>a.x?'right':'left';
   f.act=progress===d?(id===0?'work':'idle'):'walk';
   f.alpha=1;
   // 店先での折り返しだけ、原画の扉 (12,5) まで歩いて一度店内に隠れる。
   if(f.shop&&back&&progress===d){
    const elapsed=s-span-d/pace,enter=elapsed<.9;
    const u=Math.min(1,(enter?elapsed:1.8-elapsed)/.58),p=f.shop;
    f.x+=(p.x+(p.turn?-12:12)-f.x)*u;f.y+=(p.y+6-f.y)*u;
    f.alpha=Math.min(1,Math.max(0,3*(1-u)));f.dir=enter?'up':'down';f.act='walk'
   }
  }
 }
 return {build,update}
})();
