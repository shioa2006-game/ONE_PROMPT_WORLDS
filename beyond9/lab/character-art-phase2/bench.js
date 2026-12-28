/* 画面と自動試験で使う共通描画。計測器やゲームの進行には依存しない。 */
((U,A,P)=>{
  'use strict';
  const moods=['normal','smile','brave','wow','worry','shy','angry','sad','cry','laugh'];
  const snapshots=new Map();
  let pixels=0,hits=0,draws=0;
  const maxPixels=8000000;
  function clear(){
    snapshots.clear();
    pixels=hits=draws=0;
  }
  function stats(){return {hits,draws,bytes:pixels*4,entries:snapshots.size};}
  function alloc(k,w,h){
    if(snapshots.has(k))return snapshots.get(k);
    while(snapshots.size && (pixels+w*h>maxPixels||snapshots.size>=10)){
      const key=snapshots.keys().next().value;
      const cv=snapshots.get(key).c.canvas;
      pixels-=cv.width*cv.height;
      snapshots.delete(key);
    }
    const entry={c:P.canvas(w,h).getContext('2d')};
    snapshots.set(k,entry);
    pixels+=w*h;
    return entry;
  }
  function bench(c,s){
    const {task,n,w,h,v,lod,clone,cache,place}=s;
    const stage=['field','dialog','battle','magic'].includes(task);
    const t=task==='static'?0:s.t;
    const k=Math.min(w/1600,h/900);
    c.save();
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle=stage?'#14212d':'#fffaf6';c.fillRect(0,0,w,h);
    if(!cache||stage)clear();
    if(stage){
      c.translate((w-1600*k)/2,(h-900*k)/2);c.scale(k,k);
      U.stage(c,v,{...s,mode:task,place:place==='none'?'forest':place,pose:'idle',mood:'normal',
        gear:{...U.gear},size:100,space:100,x:0,y:0,target:-1,pair:0,line:0,solo:false,spell:0});
      c.restore();return;
    }
    if(place && place!=='none'){
      const q=Math.max(w/1600,h/900);
      c.save();c.translate((w-1600*q)/2,(h-900*q)/2);c.scale(q,q);
      A.land(c,place,t); c.restore();
    }
    const portrait=w<h;
    const cols=portrait?(n<=3?1:2):n<=3?n:n/2;
    const rows=Math.ceil(n/cols),cw=w/cols,ch=h/rows;
    const height=Math.floor(Math.min(cw*(task==='cast'?1:1.15),ch*.82));
    const pose=task==='static'?'idle':task;
    const bw=2*Math.ceil(height*.82),bh=Math.ceil(height*1.34),foot=Math.round(height*1.25);
    // ベンチ内の装備は固定。複製時は時刻ごとに描き直し、同じ姿勢だけを転写する。
    const canReuse=cache&&(task==='static'||(clone&&n>1))&&bw*bh*(clone?1:n)<=maxPixels;
    for(let j=0;j<n;j++){
      const ix=clone?0:j;
      const id=(ix+(s.offset||0))%3;
      const mood=moods[ix%moods.length];
      const time=task==='static'?0:(t+ix*.31)%4;
      const x=Math.round((j%cols+.5)*cw),y=Math.round((Math.floor(j/cols)+.5)*ch+height*.5);
      function draw(g,x,y){
        U.actor(g,id,v,{pose,mood,t:time,still:task==='static',lod},x,y,height,false);
        draws++;
      }
      if(canReuse){
        const key=[v,lod,task,height,id,mood].join('/');
        const entry=alloc(key,bw,bh);
        if(entry.time!==time){
          entry.c.clearRect(0,0,bw,bh);
          draw(entry.c,bw/2,foot);
          entry.time=time;
        }else hits++;
        c.drawImage(entry.c.canvas,x-bw/2,y-foot);
      }else draw(c,x,y);
    }
    c.restore();
  }
  Object.assign(U,{bench,clearBench:clear,benchStats:stats});
})(Uniform,Atelier,HV.pen);
