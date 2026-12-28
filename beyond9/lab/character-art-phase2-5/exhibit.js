/* 比較用の台紙と額。白黒・影絵は人物だけを別の透明面に描いた後に処理する。 */
((C,P)=>{
  'use strict';
  const {rr,e,lg,at,star}=P;
  const stageModes=['dialog','field','show'];
  const serif='"Yu Mincho","Hiragino Mincho ProN",serif';
  const text=(c,v,x,y,size,fill,align='center',font='"Yu Gothic UI","Hiragino Sans",sans-serif',weight=650)=>{
    c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px '+font;c.fillStyle=fill;c.fillText(v,x,y);
  };
  const base={mode:'group',id:'axel',roster:C.all,arrange:'auto',trim:'full',gear:true,names:true,align:false,view:'color',
    bg:'ivory',pose:'idle',mood:'normal',flip:false,turn:0,t:0,still:true,lod:2,z:1,dx:0,dy:0,place:'court',
    pair:0,line:0,show:0,size:115,space:105,positions:{},selected:'fin',focus:'',people:6,
    task:'idle',n:9,castType:'varied',cache:true,w:1280,h:720,back:false};
  const state=(changes={})=>({...structuredClone(base),...changes});
  function paper(c,w,h,s){
    c.clearRect(0,0,w,h);
    if(s.bg==='alpha')return;
    const dark=s.bg==='night',white=s.bg==='white';
    if(['forest','court','class','town','library'].includes(s.bg)){
      const k=Math.max(w/1600,h/900);
      at(c,(w-1600*k)/2,(h-900*k)/2,k,0,()=>Atelier.land(c,s.bg,s.t));
      c.fillStyle='#19163845';c.fillRect(0,0,w,h);return;
    }
    c.fillStyle=white?'#fff':lg(c,0,0,w*.2,h,...(dark?['#1b1a31','#403956','#27243f']:['#fffaf0','#fffcf7','#f8f0e3']));
    c.fillRect(0,0,w,h);
  }
  let layer;
  function drawFiltered(c,w,h,s,paint){
    if(s.view==='color')return paint(c);
    if(!layer||layer.width!==c.canvas.width||layer.height!==c.canvas.height)layer=P.canvas(c.canvas.width,c.canvas.height);
    const g=layer.getContext('2d');
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,layer.width,layer.height);g.setTransform(c.getTransform());
    paint(g);
    const dark=s.bg==='night';
    if(s.view==='shadow'){
      g.save();g.globalCompositeOperation='source-in';g.fillStyle=dark?'#f8edda':'#242037';g.fillRect(-w*6,-h*6,w*13,h*13);g.restore();
    }
    c.save();c.setTransform(1,0,0,1,0,0);if(s.view==='gray')c.filter='grayscale(1)';c.drawImage(layer,0,0);c.restore();
  }
  function label(c,id,x,y,fs,onDark=false,ornament=true){
    const name=C.roster[id]?.name||id;
    const fill=onDark?'#fff1ca':'#392c37';
    const space=Math.ceil(name.length*fs*.5)+fs*.74;
    if(onDark)rr(c,x-space-fs*.63,y-fs*.91,2*space+fs*1.26,fs*1.82,fs*.86,'#211e39ed','#e7c793',1);
    if(ornament&&fs>=11)for(const side of [-1,1]){
      star(c,x+side*space,y-.5,fs*.29,onDark?'#f8ce7d':'#ac773c');
    }
    text(c,name,x,y,fs,fill,'center',serif,700);
  }
  const isDark=s=>!['ivory','alpha','white'].includes(s.bg);
  function compare(c,w,h,s){
    const sheet=s.mode==='sheet',solo=s.mode==='one',face=sheet||s.mode==='faces'||(solo&&s.trim==='face');
    const list=sheet?Object.keys(C.moods).map(mood=>[s.id,mood]):(solo?[s.id]:s.roster).map(key=>[key,s.mood]);
    const count=list.length,ratio=w/h;
    let cols=count;
    if(sheet)cols=ratio<.94?3:ratio<1.78?4:6;
    else if(count>1&&s.arrange!=='row'){
      const target=face?1.01:.59;
      cols=Math.max(1,Math.min(count,Math.round(Math.sqrt(count*ratio/target))));
      if(count>=8&&count<=10&&ratio>=1.05&&ratio<2.65)cols=face&&ratio<1.3?3:5;
      if(count===9&&ratio<1.08)cols=3;
      if(count===5&&ratio>1.52&&!face)cols=5;
      if(s.arrange==='wrap')cols=Math.ceil(count/2);
      if(cols<count)cols=Math.ceil(count/Math.ceil(count/cols));
    }
    const rows=Math.ceil(count/cols),pad=Math.min(w,h)*.022,cw=(w-pad*2)/cols,ch=(h-pad*2)/rows;
    const names=!solo&&s.names, fs=Math.max(8,Math.min(19,cw/8.75,ch*.058+(face?2:0)));
    const visible=ch-(names?fs*2.15:0),hit=[],labels=[];
    const maxH=s.align||solo?1:Math.max(...list.map(([key])=>C.roster[key].scale));
    const mixed=s.pose==='mixed',action=mixed||['cast','unique','joy','think'].includes(s.pose);
    drawFiltered(c,w,h,s,g=>list.forEach(([id,mood],j)=>{
      const d=C.roster[id],row=Math.floor(j/cols),n=Math.min(cols,count-row*cols);
      const x=w/2+(j%cols+.5-n/2)*cw,y=pad+ch*row;
      const z=s.align||solo?1:d.scale;
      let height=Math.min(visible*.932,cw/(s.pose==='cast'||mixed?1.22:action?.81:.587))*z/maxH;
      let foot=y+visible*.965-Math.max(0,visible*.92-height*maxH/z)/2;
      if(face){
        // 顔幅で揃え、頭頂より目線を優先する。
        height=1000*Math.min(cw*.56,visible*.465)/d.face;
        foot=y+visible*.616+(1004-d.eye)*height/1000;
      }else if(solo&&s.trim==='upper'){
        height=Math.min(visible*1.91,cw*1.62);foot=y+height+visible*.02;
      }
      const opts={...s,mood,shadow:!face&&s.view!=='shadow',t:sheet?0:s.t,still:sheet||s.still};
      if(sheet)opts.pose='idle';
      else if(mixed){opts.pose=Object.keys(C.poses)[j%10];opts.mood=Object.keys(C.moods)[j%11];}
      if(!face&&!solo&&s.view!=='shadow'&&s.bg==='ivory'){
        c.save();c.globalAlpha=.35;c.fillStyle='#cba277';c.fillRect(x-cw*.431,foot,cw*.862,.72);c.restore();
      }
      g.save();g.beginPath();
      if(face||solo)g.rect(x-cw*.495,y,cw*.99,visible);
      else g.rect(x-cw*.59,y-2,cw*1.18,visible+4);
      g.clip();C.actor(g,id,x,foot,height,opts);g.restore();
      hit.push({id,mood,x:x-cw/2,y,w:cw,h:ch});
      if(names)labels.push(()=>label(c,sheet?(mood==='unique'?d.expression:C.moods[mood]):id,x,face?y+visible+fs*.95:foot+fs*1.59,fs,isDark(s),!sheet));
    }));
    labels.forEach(fn=>fn());
    return hit;
  }
  function art(c,w,h,s){
    const game=stageModes.includes(s.mode);
    if(!game)paper(c,w,h,s);
    else{c.fillStyle='#18182a';c.fillRect(0,0,w,h);}
    c.save();
    const k=(game?Math.min(w/1600,h/900):1)*s.z;
    const W=game?1600:w,H=game?900:h;
    const ox=w*(.5+s.dx)-W*k/2,oy=h*(.5+s.dy)-H*k/2;
    c.translate(ox,oy);c.scale(k,k);
    c.beginPath();c.rect(0,0,W,H);c.clip();
    let hit;
    if(game)hit=C.stage(c,s);
    else hit=compare(c,w,h,s);
    c.restore();return {hit,k,ox,oy};
  }
  Object.assign(C,{state,text,art,label,stageModes,clearLayer(){layer=null;}});
})(Cast,HV.pen);
