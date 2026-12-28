/* 地面は舞台座標、旧背景は本編の描画関数から。戦闘パネルは占有範囲を見る静止見本。 */
((F)=>{
 'use strict';
 const {data,shadow,caption}=F;
 const {min,max}=Math;
 F.stage=(c,w,h,s,labels)=>{
   const q=min(w/1600,h/900),dx=(w-1600*q)/2,dy=(h-900*q)/2;
   const units=[],boxes=[],battle=s.shot==='battle',ids=F.idsFor(s);
   const drawRow=(keys,left,right,offset)=>{
     let plants=0;
     const row=keys.map((key,i)=>{
       const d=data[key],enemy=battle&&d.hp;
       const scale=d.state?d.unit*(enemy&&keys.length<4?1.22:1):238*d.scale*s.size/100000;
       const width=max(123,scale*d.width+13);
       return {d,key,scale,width,index:key==='kabu'?plants++%6:0,enemy};
     });
     const full=row.reduce((s,b)=>s+b.width,0),fit=min(1,(right-left)/full);
     const gap=min(200,(right-left-full*fit)/row.length);
     let x=(left+right-full*fit-row.length*gap)*.5;
     row.forEach((item,i)=>{
       const {d,key}=item,bw=item.width*fit+gap;
       item.x=x+bw/2;
       item.y=offset+(i%2)*43;
       item.scale*=fit;
       item.span=bw;
       if(!battle&&['portrait','door'].includes(key))item.y=key==='portrait'?400:465;
       if(['shimi','libra'].includes(key))item.y-=55;
       units.push(item);x+=bw;
     });
   };
   if(battle){
     drawRow(['nils','lotta','fin'],75,554,516);
     // 戦闘の前衛はフィン。谷では川を空けて右岸から敵を並べる。
     units[0].y=580;units[1].y=505;units[2].y=560;
     drawRow(ids.slice(3),s.place==='gorge'?1100:640,1568,537);
   }else if(s.place==='gorge'&&ids.join()===F.places.gorge[1].join()){
     drawRow(F.trio,51,655,541);
     drawRow(['birds'],805,1000,610);
     drawRow(['shika'],1120,1550,554);
   }
   else drawRow(ids,46,1554,561);
   c.save();c.translate(dx,dy);c.scale(q,q);c.beginPath();c.rect(0,0,1600,900);c.clip();
   // 本編の古木に合わせる。自由配置に切り替えたら比較用の整列に戻す。
   if(!battle&&s.place==='forest'&&ids.join()===F.places.forest[1].join()){
     const owl=units.find(u=>u.key==='owl');
     owl.x=1397;owl.y=398;
     HV.pen.at(c,1427,538,.9,0,()=>HV.propArt.bigtree(c,{t:0,seed:0,s:{}}));
   }
   units.sort((a,b)=>a.y-b.y);
   for(const {d,key,scale,x,y,index,enemy,span} of units){
     const height=(d.state?d.height:1004-d.top)*scale,width=d.width*scale;
     if(s.ink!=='shadow'&&!['portrait','birds'].includes(key)&&y!==398)shadow(c,x,y+(['shimi','libra'].includes(key)?55:0),width*.54,min(height*.1,21),.5);
     F.renderActor(c,key,x,y,scale,index,s.lod);
     boxes.unshift({id:key,left:dx+q*(x-width/2),top:dy+q*(y-height),wide:q*width,high:q*height});
     if(s.names)labels.push(ctx=>{
       ctx.save();ctx.translate(dx,dy);ctx.scale(q,q);
       const cy=y+36+(key==='libra'||key==='shimi'?45:0),bw=min(223,span-4);
       HV.pen.rr(ctx,x-bw/2,cy-22,bw,enemy?90:43,12,'#191e36ee','#dfb773',2.2);
       const code=enemy&&ids.filter(k=>k===key).length>1?'ＡＢＣＤＥＦＧＨ'[units.filter(u=>u.key===key&&u.x<x).length]:'';
       caption(ctx,d.name+code,x,cy,25,bw-16,'#fff6e1');
       if(enemy){
         HV.pen.rr(ctx,x-bw/2+10,cy+22,bw-20,10,4,'#7ee2bb');
         caption(ctx,'HP '+d.hp,x,cy+49,21,bw-20,'#fff4d0');
       }
       ctx.restore();
     });
   }
   c.restore();
   if(battle&&s.names)labels.push(ctx=>{
     ctx.save();ctx.translate(dx,dy);ctx.scale(q,q);
     HV.pen.rr(ctx,52,718,1496,149,17,'#181d35f5','#ebb865',3);
     caption(ctx,'ニルス　　ロッタ　　フィン',302,756,26,460,'#ffeec0');
     caption(ctx,'たたかう　　 まほう　　 ぼうぎょ',302,811,27,467,'#fff');
     caption(ctx,'戦闘の配置見本　／　'+F.places[s.place][0],1064,756,26,845,'#ffdb98');
     const hint={library:'紙魚が　言葉をねらっている。',greenhouse:'カブっこたちが　とびだした！',ruin2:'大紙魚リブラが、言葉を さがしている……。',gorge:'しっぽの火が　ゆれている。'};
     caption(ctx,hint[s.place]||'相手の様子を　よく見てみよう。',1064,810,28,858,'#fff8e2');
     ctx.restore();
   });
   return boxes;
 };
})(Book);
