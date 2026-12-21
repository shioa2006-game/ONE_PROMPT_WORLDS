// 琵琶湖の帆掛け船と桟橋。帆・舷側も湖上の座標から投影する。
function landing(g,cam,time,stage) {
  const {s,pt}=cam;
  const ink='#3c2c2a',sun='#ffc673',rope='#714530';
  function line(p,q,c,w=1) {
    const [x,y]=pt(...p),[a,b]=pt(...q);
    const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);
    g.fillStyle=c;
    for(let i=0;i<=n;i+=Math.max(1,Math.floor(s)))g.fillRect(Math.round(x+(a-x)*i/n),Math.round(y+(b-y)*i/n),Math.ceil(w*s),Math.ceil(w*s));
  }
  if(stage>1)for(let j=19;j>=0;j--){
    const x=-4.62-j*.092;
    if(!(j%6))for(const y of [3.09,3.61]){
      line([x,y,0],[x,y,10],ink,3);
      line([x,y,10],[x,y,11],sun,2);
    }
    line([x,3.1,3],[x,3.6,3],ink,4);
    line([x,3.1,6],[x,3.6,6],j%3?'#a26841':'#82482c',4);
    line([x,3.1,7],[x,3.6,7],'#e1a861');
  }
  for(let i=0;i<stage;i++){
    const x=[-7.85,-8.05,-8.87][i]+.28*Math.sin(time*.3+i),y=[1.1,-3.98,5.8][i];
    if(pt(x,y)[0]<-80*s||pt(x,y)[0]>cam.w+80*s)continue;
    const a=i===0?.3:1.34;
    const p=(u,v,z)=>[x+(u*Math.cos(a)-v*Math.sin(a))/45,y+(u*Math.sin(a)+v*Math.cos(a))/45,z+Math.sin(time*1.6+i)*.85];
    for(let k=0;k<6;k++)line(p(-23+6*Math.sin(k),k*3-9,-2),p(18+4*Math.sin(k*8),k*3-9,-2),k%2?'#a1e4d7aa':'#174c6855',1);
    for(let k=0;k<9;k++)for(let j=-23;j<=23;j++){
      const d=(5+k*.37)*(1-(j/24)**2),h=k+3*(j/23)**4;
      line(p(j,-d,h),p(j,d,h),k===8?(j%4?'#c38d4d':rope):k===5?sun:ink,2);
    }
    line(p(0,0,8),p(0,0,49),ink,2);
    line(p(-21,0,11),p(0,0,44),rope);
    line(p(0,0,44),p(22,0,11),rope);
    for(let k=-12;k<=12;k++){
      const l=2*Math.sin(time*1.7+k*.1);
      line(p(k,l,42),p(k,3+l,15),k%4?'#fff0ca':'#d9ba8d',2);
      if(Math.abs(k)<4)line(p(k,l+2,31),p(k,l+2,24),'#bc4223',2);
    }
    line(p(0,0,48),p(-9,0,47),'#da4823',3);
  }
}
