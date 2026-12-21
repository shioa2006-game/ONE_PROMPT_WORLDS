// 高さ・地表色を区画単位で生成。各画面列を奥から手前へ走査し斜面を埋める。
const Land = (()=>{
  'use strict';
  const {abs,min,max,round,floor,cos,sin,ceil}=Math;
  const {noise,hash,height,road,shore,clamp}=Azuchi;
  const R=24, N=64*R, SIDE=2*R;
  // 角度によらない水際の曲線は軸ごとに一度だけ求める。
  const axis=fn=>Float64Array.from({length:N},(_,i)=>fn((i-N/2+.5)/R));
  const banks=axis(Azuchi.coast),stream=axis(Azuchi.river),widths=axis(x=>.97+.12*cos(x*2));
  // 岩肌の陰影には3画素隣の標高を使い、山の生成を重複させない。
  const relief=new Float32Array((SIDE+3)*(SIDE+1));
  const rgb=new Uint32Array(N*N), z=new Uint8Array(N*N);
  const views=new Map();
  let stage=0;
  function clear(){
    rgb.fill(0);views.clear();
  }
  const packed=(c,f=1)=>0xff000000|(min(255,(c&255)*f)<<16)|(min(255,((c>>8)&255)*f)<<8)|min(255,(c>>16)*f);
  function tile(i,j,index) {
    const x=(i-N/2+.5)/R, y=(j-N/2+.5)/R, k=j*N+i;
    const grain=hash(i,j), n=noise(x*2.8,y*2.8), m=noise(x*.65,y*.65);
    const d=min(x-banks[j],abs(y-stream[i])-widths[i])+(n-.5)*.22+grain*.045;
    const h=relief[index]*clamp(d*2.6);
    z[k]=round(h);
    if(d<0){
      // 水深の段差、白い汀線、沖の青。
      const a=-d+(m-.5)*.4;
      const c=d>-.068?0xe3efd3:a<.17?0x87cfc4:a<.45?0x53b6b6:a<.9?0x399ca9:a<1.7?0x2b8da3:a<3?0x237c98:0x206788;
      rgb[k]=packed(c,.94+floor(n*4)*.033+grain*.025);return;
    }
    let c=0;
    const fine=noise(x*9,y*9), field=y>9&&x<10.5&&y<15.5;
    const lane=road(x,y,stage)+(fine-.5)*.053;
    const patch=.45*m+.35*n+.2*fine;
    if(d<.16+.09*m)c=grain<.24?0x9a9571:0xdac486;
    else if(lane<(stage===1?.17:.255)){
      c=lane>.204?0xaf8b56:lane>.14?0xe2bf7c:0xe7cb90;
      if(abs(x)<.28 && y>2 && y<3.18)c=j%3===0?0x847a62:0xccc3a1;
      else if(grain<.12)c=0xc5a06c;
    }else if(field){
      const a=i%47,b=j%34,p=hash(floor(i/47),floor(j/34));
      if(a<3||b<3)c=a===1||b===1?0xceb467:0x7e743b;
      else if(p<.45)c=b%5<2?grain<.2?0xc4d554:0x869d36:0x547d40;
      else if(p<.71)c=a%6<2?0x83b69b:a%3===0?0x96bf57:0x499680;
      else c=grain<.5?0xedc455:0xd7a53e;
    }else if(h>16 && max(abs(x),abs(y))>3.1) {
      const slope=h-relief[index+SIDE+6];
      c=slope>3?0x525e58:slope>1.5?0x426657:slope< -2?0xa6ab7d:patch>.64?0x90a456:patch>.44?0x598450:0x3e7154;
      if(h>61+n*13){
        const r=slope+1.8*(noise(x*1.7,y*.69)-.5);
        c=r>1.5?0x505859:r>.3?0x767875:r>-.55?0x9a9580:r>-2?0xb6b09a:0xdaccaa;
        if(grain<.06)c=0x68695e;
      }
    }else if(h>11 && abs(x)<3.2&&abs(y)<3.2){
      c=h<26?(grain<.3?0x666954:0x827753):patch>.44?0xb4a263:0xab985d;
    }else if(stage>1 && x>-4&&x<9.2&&y>-2.5&&y<5.95&&patch>.33){
      c=patch>.54?0xc79d62:0xa89957;
    }else {
      c=patch<.31?0x608c49:patch<.42?0x7b9e46:patch<.55?0x94ad4d:patch<.67?0xabbc55:0xc5c663;
    }
    rgb[k]=packed(c,.913+grain*.12+fine*.068);
  }
  function chunk(i,j,stats) {
    const start=performance.now(), u=i-i%SIDE, v=j-j%SIDE;
    for(let y=0;y<=SIDE;y++)for(let x=0;x<SIDE+3;x++){
      const i=u+x,j=v+y;
      const px=(i-N/2+.5)/R,py=(j-N/2+.5)/R;
      relief[y*(SIDE+3)+x]=px<banks[j]-.15?0:height(px,py,1);
    }
    for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++)tile(u+x,v+y,y*(SIDE+3)+x);
    stats.chunks.push(performance.now()-start);
  }
  function project(cam,stats) {
    const {w,h,s,co,si,cx,cy,theta}=cam;
    const f=s<.78?.5:1;
    let v=views.get(theta);
    const ox=round(cx*f),oy=round(cy*f),rw=ceil(w*f/s/2),rh=ceil(h*f/s/2);
    if(v && v.f===f && abs(v.ox-ox)+rw<=v.w/2 && abs(v.oy-oy)+rh<=v.h/2)return v;
    const start=performance.now();
    const W=2*rw+112,H=2*rh+80, canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const g=canvas.getContext('2d',{alpha:false}),img=g.createImageData(W,H), buf=new Uint32Array(img.data.buffer);
    const depth=new Int16Array(W*H),last=new Int16Array(W);
    last.fill(-1);
    const dx=R*co/(cam.tile*f),dy=-R*si/(cam.tile*f);
    for(let y=0;y<H+ceil(186*f);y++){
      let a=N/2+dx*(ox-W/2)-2*dy*(oy+y-H/2),b=N/2+dy*(ox-W/2)+2*dx*(oy+y-H/2);
      for(let x=0;x<W;x++,a+=dx,b+=dy){
        const i=a|0,j=b|0;
        let col=0xff63462b, lift=0;
        if(i>=0&&j>=0&&i<N&&j<N){
          const index=j*N+i;
          if(!rgb[index])chunk(i,j,stats);
          col=rgb[index];lift=z[index];
        }
        const sy=round(y-lift*f);
        for(let yy=max(0,min(last[x]+1,sy));yy<=sy&&yy<H;yy++){
          buf[yy*W+x]=col;depth[yy*W+x]=y;
        }
        last[x]=sy;
      }
    }
    g.putImageData(img,0,0);
    // 俯瞰時の4向きと、自由回転中の最新像を残す。
    for(const t of views.keys())if(t%(Math.PI/2)!==0)views.delete(t);
    v={canvas,depth,ox,oy,f,w:W,h:H};views.set(theta,v);
    stats.land+=performance.now()-start;
    return v;
  }
  function paint(g,cam,level,stats) {
    if(stage!==level){clear();stage=level}
    const v=project(cam,stats);
    const k=cam.s/v.f,l=round(cam.w/2+(v.ox-v.w/2-cam.cx*v.f)*k),t=round(cam.h/2+(v.oy-v.h/2-cam.cy*v.f)*k);
    g.drawImage(v.canvas,l,t,round(v.w*k),round(v.h*k));
    cam.buried=(x,y,depth)=>{
      const i=round((x-l)/k),j=round((y-t)/k);
      return i>=0&&i<v.w&&j>=0&&j<v.h&&v.depth[j*v.w+i]>depth*v.f-v.oy+v.h/2+4;
    };
  }
  function bytes(){
    let canvas=0,buffers=z.byteLength+rgb.byteLength+relief.byteLength+3*banks.byteLength;
    for(const v of views.values()){canvas+=v.w*v.h*4;buffers+=v.depth.byteLength}
    return {canvas,buffers};
  }
  return {paint,clear,bytes};
})();
