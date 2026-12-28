/* 足裏、目線、発光点の変換と比較用の画角。原画や本編の進行データは扱わない。 */
((A,H)=>{
  'use strict';
  const P=H.pen, {ids,centers,faces,frame}=A;
  const {sin,cos,PI}=Math;
  const cFaces=[[281,236],[751,350],[1263,218]];
  // 大きい画面・拡大時はベクターのまま。小さいフィールド用の同一姿勢だけ再利用する。
  const cache=new Map();
  let pixels=0, hits=0, misses=0;
  A.stats=()=>({hits,misses,entries:cache.size,bytes:pixels*4});
  A.flush=()=>{cache.clear();pixels=hits=misses=0;};
  A.fast=true;
  function shadow(c,v,i) {
    c.save();
    const w=v==='A'?255:v==='C'?238:209;
    c.translate(0,-13);
    c.scale(w,18);
    P.e(c,0,0,1,1,P.rg(c,0,0,.24,1,'#24193155','#36284337','#40304c00'));
    for(let j=0;j<52;j++){
      let a=(H.hash(j+3)-.5)*1.45, b=(H.hash(j+9)-.5)*1.24;
      P.e(c,a,b,.07+H.hash(j)*.22,.11,'#37203e0a');
    }
    c.restore();
  }
  function raw(c,i,v,o){
    let point;
    const base=c.getTransform(), tip=(x,y)=>{point=base.inverse().multiply(c.getTransform()).transformPoint({x,y})};
    c.save();
    if(v==='A'){
      const s=1000/[238,224,224][i];
      c.scale(s,s);
      const e={kind:ids[i],t:o.t,mood:o.mood,look:o.look,cast:o.cast,talk:o.talk>.25,
        robe:'cape',staff:'plain',s:{},seed:i+1};
      H.chars[e.kind](c,e);
      const p=H.chars.tip(e);tip(p.x,p.y);
    }else{
      c.translate(-centers[i],-1000);
      A[ids[i]](c,{...o,tip});
    }
    c.restore();
    return point;
  }
  function baked(c,i,v,o,r){
    const size=Math.ceil(r*1000/16)*16;
    const key=[i,v,size,o.mood,o.pose,o.t,o.look,o.talk,o.blink,o.cast,o.breath,o.sway,o.tilt,o.nod,o.fire,o.surprise].join('/');
    let item=cache.get(key);
    if(item){hits++;cache.delete(key);cache.set(key,item);}
    else{
      misses++;
      const q=size*1.35/1000, w=v==='B'?520:665;
      const pic=P.canvas(Math.ceil(2*w*q),Math.ceil(1450*q));
      const g=pic.getContext('2d');
      g.setTransform(q,0,0,q,q*w,q*1220);
      const point=raw(g,i,v,o);
      item={pic,point,w,q};cache.set(key,item);pixels+=pic.width*pic.height;
      while((cache.size>6 || pixels>6500000)&&cache.size>1){
        const [k,{pic:p}]=cache.entries().next().value;
        cache.delete(k);pixels-=p.width*p.height;
      }
    }
    const {pic,point,w,q}=item;
    c.drawImage(pic,-w,-1220,pic.width/q,pic.height/q);
    return point;
  }
  // 戻り値は呼び出し元の座標。反転、拡大、手首の関節、キャッシュ経由でも同じ。
  A.actor=(c,i,v,o,x,y,h,flip=false,shade=true,reuse=false)=>{
    c.save(); c.translate(x,y); c.scale((flip?-1:1)*h/1000,h/1000);
    if(shade)shadow(c,v,i);
    const m=c.getTransform(), r=Math.hypot(m.a,m.b);
    const p=A.fast&&reuse&&r<=.52?baked(c,i,v,o,r):raw(c,i,v,o);
    c.restore();
    if(p)return {x:x+p.x*h/1000*(flip?-1:1),y:y+p.y*h/1000};
  };
  A.bounds=(i,v,face)=>{
    const [x,y]=faces[i], [cx,cy]=cFaces[i];
    if(face){
      if(v==='A')return [0,-650,716,700];
      if(v==='C')return [cx-centers[i],cy-1000,534,490];
      return [x-centers[i],y-1000,237,222];
    }
    if(v==='D')return [x-centers[i],(i===1?215:171)-1000,386,i===1?450:374];
    return [0,-498,v==='C'?822:v==='A'?842:544,1050];
  };
  // 原画専用ペインとコード描画の双方に同じカメラを渡す。原画の読込は gallery.js に限定。
  A.layout=(c,w,h,v,s,paint)=>{
    const {mode,id,zoom,dx,dy}=s, trio=mode==='trio', face=mode==='face';
    const action=['cast','ready'].includes(s.pose);
    let sw=v==='A'||v==='C'?820:512;
    if(action)sw=Math.max(sw,v==='C'?1020:v==='A'?910:808);
    const [cx,cy,bw,bh]=trio?[0,-498,3*sw,1050]:A.bounds(id,v,face);
    const extra=action&&!face&&v!=='D';
    const scale=Math.min(w/(extra?Math.max(bw,sw):bw),h/(extra?bh+120:bh))*zoom;
    c.save();c.translate(w*(.5+dx),h*(.5+dy));c.scale(scale,scale);
    c.translate(-cx,-cy);
    paint(sw,scale);
    c.restore();
  };
  function single(c,i,v,o,x=0,shadowOn=true){
    return A.actor(c,i,v,o,x,0,1000,false,shadowOn);
  }
  function study(c,w,h,v,s){
    const grid=w/h<.94?2:5, rows=10/grid;
    const pad=4, cw=w/grid, ch=h/rows;
    const faceH=Math.min(ch*.85,cw*.91);
    Object.entries(A.moods).forEach(([k,n],j)=>{
      const x=cw*(j%grid),y=ch*Math.floor(j/grid);
      c.save();
      c.beginPath(); c.rect(x+pad,y+pad,cw-pad*2,ch-pad*2);c.clip();
      c.fillStyle=j%2?'#9f865010':'#a97a5007';c.fillRect(x,y,cw,ch);
      const [fx,fy,,fh]=A.bounds(s.id,v,true), q=faceH/fh*s.zoom;
      c.translate(x+cw*(.50+s.dx),y+ch*(.444+s.dy));c.scale(q,q);c.translate(-fx,-fy);
      single(c,s.id,v,frame(s.id,v,k,s.pose,s.t,s.still),0,false);c.restore();
      const fs=Math.min(20,Math.max(10,Math.min(cw*.118,ch*.075)));
      c.save();
      const ty=y+ch-fs*.99;
      P.rr(c,x+cw/2-fs*2.08,ty-fs*.8,fs*4.16,fs*1.6,fs*.8,'#19383bea','#f1ddae',1);
      c.fillStyle='#fff3d7';c.font='600 '+fs+'px "Yu Mincho",serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+cw/2,ty+1);c.restore();
    });
  }
  const colors={white:'#fff',gray:'#e4e7eb',dark:'#142334'};
  A.paper=(c,w,h,bg,t)=>{
    if(bg==='court'||bg==='forest'){
      c.save();
      const k=Math.max(w/1600,h/900);
      c.translate((w-1600*k)/2,(h-900*k)/2);c.scale(k,k);
      A.land(c,bg,t);c.restore();return;
    }
    if(bg==='alpha')return;
    c.fillStyle=colors[bg]||'#fefaf6';c.fillRect(0,0,w,h);
  };
  // 白紙を濁らせず、描いた面にだけ薄い紙目を載せる。乱数の種を固定してちらつきを防ぐ。
  let fibre;
  function glaze(c,w,h){
    if(!fibre){
      fibre=P.canvas(211,211);
      const g=fibre.getContext('2d'), field=g.createImageData(211,211);
      let a=9221;
      for(let k=0;k<field.data.length;k+=4){
        a=(Math.imul(a,1664525)+1013904223)>>>0;
        const light=(a>>>24)>103;
        field.data[k]=light?255:71;
        field.data[k+1]=light?225:42;
        field.data[k+2]=light?201:53;
        field.data[k+3]=3+((a>>>17)&31);
      }
      g.putImageData(field,0,0);
    }
    c.save();
    c.globalCompositeOperation='source-atop';c.globalAlpha=.61;
    c.fillStyle=c.createPattern(fibre,'repeat');
    c.scale(.89,.89); c.fillRect(0,0,w/.89,h/.89);c.restore();
  }
  A.paint=(c,w,h,v,s)=>{
    c.save();c.clearRect(0,0,w,h);
    if(['field','dialog','magic'].includes(s.mode)) {
      A.scene(c,w,h,v,s);
    }else{
      const finish=v!=='A'&&s.quality==='detail'&&!['court','forest'].includes(s.bg);
      if(!finish)A.paper(c,w,h,s.bg,s.t);
      if(s.mode==='sheet')study(c,w,h,v,s);
      else A.layout(c,w,h,v,s,sw=>{
        const group=s.mode==='trio', all=group?[0,1,2]:[s.id];
        for (const i of all){
          const o=frame(i,v,s.mood,s.pose,s.t,s.still);
          const x=group?(i-1)*sw+(v==='B'?centers[i]-(i*512+256):0):0;
          const tip=single(c,i,v,o,x);
          if(i===0&&tip&&o.cast>.01)A.spark(c,tip,o,v==='C'?2.5:1.68);
        }
      });
      if(finish){
        glaze(c,w,h);
        c.globalCompositeOperation='destination-over';
        A.paper(c,w,h,s.bg,s.t);
      }
    }
    c.restore();
  };
})(Atelier,HV);
