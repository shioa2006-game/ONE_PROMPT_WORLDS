/* 六秒の演技を一つの時刻から復元する。進行や当たり判定は呼び出し側の責務。 */
window.Motion=(()=>{
 'use strict';
 const rigs={}, actions={
  fin:'idle look walk run talk think wow joy worry ready chant cast fail float hit',
  lotta:'idle walk talk joy laugh think angry wow ready raise cast float land hit',
  nils:'idle walk talk think tired wow smile carry hug open read page close cast float hit',
  uncle:'idle talk laugh chest ready raise strike smile wow float hit',
  borg:'idle walk talk smile bow bend point pocket wow float laugh hit',
  hegel:'idle look tilt talk hug warn wow smile hit',
  shimi:'idle search walk approach eat wow escape hit calm',
  shika:'idle walk limp alert threat lower charge bolt hit kneel calm leave wow',
  yoroi:'idle walk alert ready windup raise strike guard hit calm stop wow'
 };
 const ids=Object.keys(actions);
 for(const id of ids)actions[id]=actions[id].split(' ');
 const labels={idle:'待機',look:'周囲を見る',walk:'歩く',run:'走る',talk:'話す',think:'考える',wow:'驚く',joy:'喜ぶ',worry:'困る',ready:'構える',chant:'詠唱',cast:'魔法を放つ',fail:'失敗して慌てる',float:'浮遊',hit:'被弾',laugh:'大笑い',angry:'怒る',raise:'振り上げる',land:'着地',tired:'呆れる',smile:'微笑む',carry:'本を片手に',hug:'抱え直す',open:'本を開く',read:'読む',page:'頁をめくる',close:'本を閉じる',chest:'胸をたたく',strike:'振り下ろす',bow:'お辞儀',bend:'かがむ',point:'指差す',pocket:'道具差しに触れる',tilt:'首をかしげる',warn:'静かに！',search:'文字を探す',approach:'文字に近づく',eat:'文字を食べる',escape:'逃げる',calm:'鎮まる',limp:'脚をかばう',alert:'警戒',threat:'威嚇',lower:'頭を下げる',charge:'蓄電',bolt:'放電',kneel:'膝をつく',leave:'立ち去る',windup:'攻撃の予備動作',guard:'盾で防ぐ',stop:'停止'};
 const moods={auto:'おまかせ',normal:'通常',smile:'微笑み',happy:'喜び',laugh:'大笑い',wow:'驚き',worry:'困惑',sad:'悲しみ',angry:'怒り',think:'思案',brave:'真剣',relief:'安堵',tired:'呆れ'};
 const names=['フィン','ロッタ','ニルス','バルドル','ボルグ','ヘーゲル司書','紙魚','カミナリジカ','さまようよろい'];
 const name=id=>names[ids.indexOf(id)],{clamp,smooth,wave}=Uniform;
 const cues=(id,a)=>({
   cast:{ready:.17,chant:.43,release:.545},bolt:{charge:.27,release:.55},eat:{bite:.5},strike:{windup:.2,contact:id==='uncle'?.52:.56},float:{lift:.12,land:.89},page:{turn:.5},land:{land:.46}
 }[a]||{});
 // 句点と三点リーダーに時間を配り、表示を終えた行では口を休める。
 function speak(text,f){
   const beats=Array.from(text,ch=>/[！？、。…　 ]/.test(ch)?2.35:1);
   let n=clamp(f)*beats.reduce((sum,x)=>sum+x,0);
   for(let i=0;i<beats.length;i++){
     if(n<beats[i])return {line:text.slice(0,i+1),talk:beats[i]===1?(.24+.63*Math.sin(Math.PI*n))*(.8+.2*Math.cos(1.8*i)):0};
     n-=beats[i];
   }
   return {line:text,talk:0};
 }
 function sample(id,v){
   const seed=ids.indexOf(id),level=v.level??2,amp=[0,.45,1,1.45][level],t=6*clamp((v.t??0)/6),u=t/6;
   const time=v.clock??t,beat=time*Math.PI/3,phase=seed*1.71;
   const action=level?v.action||'idle':'idle',state=level?v.state||'none':'none';
   const power=v.power??1;
   const active=wave(u,.02,.19,.73,.975);
   const amount=v.amount??active;
   const float=!level?0:v.float??(action==='land'?1-smooth(u/.46):(action==='float'||state==='float')?wave(u,.09,.31,.67,.89):0);
   const breath=Math.sin(beat*(id==='borg'?1:2)+phase);
   const blink=level?Math.max(...[.91,3.34,level===3?5.26:-20].map(x=>{
      const s=(time+seed*.67+(id==='hegel'?.32:0)+6)%6;return wave(s,x-.096,x,x+.039,x+.148);
   })):0;
   const glance=wave((time+seed*.91)%6,.7,1.04,1.72,2.06)-.58*wave((time+seed*.91)%6,3.44,3.8,4.16,4.55);
   const look=v.look??(action==='look'?glance:glance*amp*.32);
   const talk=v.talk??(action==='talk'?speak('ねえ、聞こえた？　……今の、何の音だろう。',u*1.23).talk:0);
   return {...v,id,t,u,seed,level,amp,power,action,state,breath,look,amount,talk,beat,phase,float,
     blink:Math.max(blink,state==='sleep'?amount:0),gear:v.gear!==false,face:v.face||0,
     lod:v.lod??2,mood:v.mood&&v.mood!=='auto'?v.mood:'normal',manual:!!v.mood&&v.mood!=='auto'};
 }
 // pin は部品を描く瞬間の局所行列から舞台へ変換。CSS倍率・DPRは含まない。
 function draw(c,id,x,y,h,v={}){
   const o=sample(id,v),creature=Atlas.data[id],H=creature?.height||1000;
   const k=1+o.amount*(o.state==='small'?-.42:o.state==='big'?.2:0);
   const lift=o.float*h*(v.altitude??.235)*(1+.043*Math.sin(o.beat*3+o.phase));
   const mirror=id!=='hegel'&&o.face===1;
   const inv=c.getTransform().inverse(),pts={};
   const pin=(key,a,b,planted)=>{
     const q=inv.multiply(c.getTransform()).transformPoint({x:a,y:b});
     pts[key]={x:q.x,y:q.y,...(planted===undefined?{}:{planted})};
   };
   const scale=h*k/H;
   if(v.shadow!==false){
     c.save();c.globalAlpha*=.26-.16*o.float;
     const r=h*k*(id==='borg'?.34:creature?.width/H*.39||.22);
     const drift=id==='shika'&&o.action==='leave'?(mirror?1:-1)*152*scale*smooth((o.u-.11)/.79):0;
     c.translate(x+drift,y);c.scale(1,.08);
     HV.pen.e(c,0,0,r,r,HV.pen.rg(c,0,0,0,r,'#2a1328','#462139af','#49233b00'));c.restore();
   }
   c.save();c.translate(x,y-lift);c.scale(mirror?-scale:scale,scale);c.lineCap=c.lineJoin='round';
   pin('foot',0,0);pin('head',0,-H*.92);
   if(!o.level&&!(id==='yoroi'&&!o.gear)&&!(id==='hegel'&&o.face===1)){
     const data=(creature?Atlas.draw:Folio.actor)(c,id,0,0,H,{gear:o.gear,lod:o.lod});
     for(const [key,p] of Object.entries(data))if(Number.isFinite(p?.x))pin(key,p.x,p.y);
   }else rigs[id](c,o,pin);
   c.restore();
   const r=(creature?.width||Folio.data[id].width)*scale*.5;
   const bounds={x:x-r,y:y-lift-h*k,w:2*r,h:h*k};
   const model={o,pts,bounds,events:{...cues(id,o.action),end:1},x,y,h};
   if(!v.raw&&o.level)effects(c,model);
   return model;
 }
 function effects(c,{o,pts,x,y,h}){
   const {e,p,star,glow}=HV.pen;
   const a=o.amount,head=pts.head,tip=pts.tip,eye=pts.eyes||head;
   c.save();c.globalAlpha*=a;
   if(o.state==='flower'){
     c.translate(head.x,head.y);c.scale(h/1000*a,h/1000*a);
     p(c,'M0 5Q4-40 32-71M11-33Q-30-31-27-63Q-4-65 11-33Z','#7cbe74','#325747',4);
     for(let j=0;j<6;j++)e(c,32+24*Math.cos(j*1.047),-71+24*Math.sin(j*1.047),21,18,'#ffacbb','#a7415e',2);
     e(c,32,-71,17,17,'#ffdf7f','#a56132',3);
   }else if(o.state==='sleep'){
     for(let j=0;j<3;j++){
       const f=(o.u*3+j/3)%1;
       c.fillStyle='#565288';c.font='bold '+h*(.03+.05*f)+'px Georgia';
       c.fillText('z',eye.x+h*(.13+f*.13),eye.y-h*(.03+.21*f));
     }
   }else if(o.state==='wet'){
     for(let j=0;j<29;j++){
       const f=(o.u*5+j*.717)%1,X=x+.29*h*Math.sin(6.8*j),Y=y-h*(1.07-f);
       e(c,X,Y,h*.004,h*.013,'#76dcffe8','#396fab',1);
     }
   }
   c.restore();
   if((o.gear||o.id==='shika')&&tip&&!o.drained&&['cast','fail','chant','bolt'].includes(o.action)){
     const start=o.action==='bolt'?.55:.545,fire=o.action!=='chant';
     const charge=wave(o.u,.16,.51,fire?start:.65,fire?.64:.85);
     if(charge>0){
       const color=o.id==='lotta'?'#ff9741':o.id==='shika'?'#94eaff':'#73ffd5';
       c.save();c.globalAlpha*=charge;
       glow(c,tip.x,tip.y,h*.18,color,.85);
       for(let j=0;j<8;j++){
         const t=o.u*12+j*.785,r=h*(.11-.055*charge);
         star(c,tip.x+r*Math.cos(t),tip.y+r*Math.sin(t),h*(.006+.008*(j%2)),j%2?'#ffffed':color);
       }c.restore();
     }
     if(fire&&o.u>=start&&o.u<.79&&!o.directed){
       const d=(o.u-start)/(.79-start),dir=o.face===1?1:-1;
       const target={x:tip.x+dir*h*.5,y:tip.y-h*.17};
       projectile(c,tip,target,d,o.action==='fail'?'fizzle':o.action==='bolt'?'bolt':o.id==='lotta'?'fire':'wind',h);
     }
   }
 }
 function projectile(c,from,to,f,type,h=450){
   if(!from||f<0||f>=1)return;
   const {e,glow,star}=HV.pen,color=({water:'#42b9ff',heal:'#72fcae',bolt:'#95e9ff',fire:'#ff893d',fizzle:'#ffa65e'})[type]||'#78ffdb';
   c.save();c.globalAlpha*=1-smooth((f-.78)/.22);
   const speed=Math.min(1,f*1.38);
   if(type==='bolt'){
     c.lineJoin='round';c.beginPath();c.moveTo(from.x,from.y);
     for(let j=1;j<=18;j++){
       const t=j/18*Math.min(1,3*f),d=j===18?0:h*.034*Math.sin(j*17+Math.floor(f*12));
       c.lineTo(from.x+(to.x-from.x)*t+d,from.y+(to.y-from.y)*t+d);
     }
     for(const [s,w] of [['#4352cc75',.039],[color,.021],['#fffffa',.008]]){
       c.strokeStyle=s;c.lineWidth=h*w;c.stroke();
     }
   }
   for(let j=12;j>=0;j--){
     const t=Math.max(0,speed-j*.022),k=1-j/14;
     const x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t-.19*h*Math.sin(t*Math.PI);
     if(type==='fizzle')star(c,from.x+f*h*.24*Math.cos(j*1.9),from.y+f*h*(f*.2+.2*Math.sin(j*1.9)),k*h*.028,color);
     else if(type!=='bolt'){
       glow(c,x,y,h*.089*k,color,.48);
       e(c,x,y,h*.029*k,h*.029*k,j?'#faffffc0':'white');
       if(j%2)star(c,x,y+Math.sin(j+f*8)*h*.05,h*.014,color);
     }
   }
   if(speed===1&&type!=='fizzle')glow(c,to.x,to.y,h*.35,color,.84);
   c.restore();
 }
 return {rigs,ids,actions,labels,moods,name,sample,draw,projectile,cues,speak};
})();
