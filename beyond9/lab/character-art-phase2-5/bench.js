/* 同じ寸法・描画先を使う公開用の計測台。再利用するのは姿勢が同一のときだけ。 */
((C,H)=>{
  'use strict';
  const tasks={idle:'待機',static:'静止',mix:'別々の表情・動作',dialog:'二人会話',field:'探索',magic:'実技の魔法',duel:'模擬戦'};
  const staged={dialog:2,field:6,magic:5,duel:2};
  let memory=0,hits=0;
  const cache=new Map();
  const max=8000000;
  function clear(){memory=0;hits=0;cache.clear();}
  function stats(){return {bytes:memory*4+Atelier.boardBytes(),hits,entries:cache.size};}
  function bench(c,s){
    const {task,castType,n,w,h,t,lod}=s;
    if(staged[task]){
      C.art(c,w,h,{...s,mode:task==='dialog'||task==='field'?task:'show',show:task==='duel'?2:1,place:task==='dialog'?'class':'court',pair:1,line:1,names:false,gear:true,flip:false,pose:'idle',mood:'normal',people:6,focus:'',size:115,space:105,positions:{},dx:0,dy:0,z:1});
      return;
    }
    const repeat=castType==='clone',still=task==='static',mix=task==='mix';
    const ids=repeat?['fin']:castType==='previous'?C.groups.party:task==='idle'&&n===1?['axel']:C.all;
    const cols=w<h?(n===1?1:n<=6?2:3):n<=3?n:n<=6?3:n<=9?5:6;
    const rows=Math.ceil(n/cols),cw=w/cols,ch=h/rows;
    c.fillStyle='#fffbf3';c.fillRect(0,0,w,h);
    if(s.back){
      const k=Math.max(w/1600,h/900);
      H.pen.at(c,(w-1600*k)/2,(h-900*k)/2,k,0,()=>Atelier.land(c,'forest',still?0:t));
    }
    const height=Math.floor(Math.min(ch*.76,cw*(mix?.95:1.33)));
    const bw=2*Math.ceil(height*(mix?.687:.476)),bh=Math.ceil(height*1.3);
    const foot=Math.floor(height*1.23);
    const repeatCount=repeat?1:Math.min(n,ids.length);
    const reuse=s.cache&&(still||repeat)&&bw*bh*repeatCount<=max;
    for(let j=0;j<n;j++){
      const ix=repeat?0:j,id=ids[ix%ids.length];
      const pose=mix?Object.keys(C.poses)[ix%10]:'idle',mood=mix?Object.keys(C.moods)[ix%11]:'normal';
      const o={pose,mood,t:still?0:(t+ix*.224)%4,lod,still,gear:true};
      const hh=height*C.roster[id].scale;
      const x=Math.round((j%cols+.5)*cw),y=Math.round((Math.floor(j/cols)+.5)*ch+height*.56);
      if(!reuse){C.actor(c,id,x,y,hh,o);continue;}
      const key=[id,lod,mood,pose,hh,bw,bh].join('/');
      if(!cache.has(key)){
        if(memory+bw*bh>max||cache.size>=12)clear();
        const cv=H.pen.canvas(bw,bh);
        memory+=bw*bh;cache.set(key,{cv,ctx:cv.getContext('2d')});
      }
      const item=cache.get(key);
      if(item.t!==o.t){
        item.ctx.clearRect(0,0,bw,bh);C.actor(item.ctx,id,bw*.5,foot,hh,o);item.t=o.t;
      }else hits++;
      c.drawImage(item.cv,x-bw*.5,y-foot);
    }
  }
  Object.assign(C,{bench,clearBench:clear,stats,tasks,staged});
})(Cast,HV);
