/* 第一章の抜粋と研究室だけの小芝居。台詞の時計と身体の時計を別々に指定する。 */
window.Plays=((M,P)=>{
 'use strict';
 const {smooth,wave,clamp}=Uniform,{rr,e,lg,at,star,glow}=P;
 const scripts={
  A:{title:'ロッタとトランク',place:'court',tag:'第一章より抜粋',seconds:22,marks:[[0,'詠唱'],[4.35,'浮遊'],[6.7,'大笑い'],[9.35,'困惑'],[13.9,'ひも'],[20.7,'着地']],lines:[
    [0,'lotta','ハンマー、六本！　あと 金とこ！　それと、くつした！'],
    [2.8,'fin','ルフ！'],
    [4,'lotta','えっ、軽っ！？　……あ、あれ？　手が 離れな……'],
    [6.35,'lotta','うわーーーっ！　あはははは！　飛んでるーーー！'],
    [9,'fin','ま、待って！ 『ルフ』しか 知らないんだ！　下ろしかた、わからない！'],
    [12.9,'nils','……ひも、ついてたよ。'],
    [14.9,'fin','うわっ！？　い、いつから そこに！？'],
    [16.9,'nils','さいしょから。'],
    [18.4,'lotta','ぜんぜん 気づかなかった！'],
    [20.6,'lotta','わたし、ロッタ！　鍛冶屋の子！']
  ]},
  B:{title:'町の職人たち',place:'town',tag:'研究室の仮台詞',seconds:15,marks:[[0,'構え'],[3.12,'打撃'],[5.7,'呼び声'],[8.4,'高笑い'],[12.3,'お辞儀']],lines:[
    [0,'uncle','よーく見てろよ。鉄の色が、今だって言う。'],
    [2.75,'uncle','……そらっ！'],
    [4.9,'fin','バルドルさん！　いまの、魔法みたいだ！'],
    [7.55,'uncle','おう、フィン！　がっはっは！　こいつは、腕の魔法だ！'],
    [11.35,'borg','……あのね。音も、とっても きれいだよ。']
  ]},
  C:{title:'石橋の谷の雷',place:'gorge',tag:'第一章の鎮静例',seconds:19,marks:[[0,'遭遇'],[3.2,'放電'],[7.27,'アク'],[10.3,'放電'],[13.27,'サナ'],[16.6,'安堵']],lines:[
    [0,'nils','……雷。空は、晴れてるのに。'],
    [2.7,'shika','——————ッ！！'],
    [4.18,'fin','あの角……雷を、つかまえてるんだ！'],
    [6.7,'fin','アク！'],
    [8.25,'nils','……足を、かばってる。'],
    [10.2,'fin','雷が、水を伝って……！'],
    [12.7,'nils','サナ。'],
    [14.6,'shika','…………。'],
    [16.3,'','シカは、なおった足で そっと 地面を ふんだ。……一歩。もう一歩。']
  ]},
  dialogue:{title:'大図書館のふたり',place:'library',tag:'研究室の仮台詞',seconds:12,marks:[[0,'問い'],[3.1,'注意'],[7.4,'相づち']],lines:[
    [0,'fin','あの、先生。この本、さっきから 小さな声が……'],
    [3.1,'hegel','図書館では、お静かに！！！！'],
    [6.75,'fin','……いちばん大きいの、先生の声だ。'],
    [9.5,'hegel','……こほん。失礼。']
  ]}
 };
 function type(c,value,x,y,n,color,align='left',family='sans-serif'){
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
   c.font='bold '+n+'px "Yu '+(family==='serif'?'Mincho':'Gothic UI')+'","Hiragino Sans",'+family;
   c.fillText(value,x,y);
 }
 function caption(c,id,line,t){
   const color=({fin:'#81e2cb',lotta:'#ffad75',nils:'#c8c6ff',borg:'#aeda74',uncle:'#ffb878',hegel:'#b2dfff'})[id]||'#f6cf91';
   const border='#e9cb91',name=id?M.name(id):'石橋の谷';
   rr(c,59,734,1482,144,22,lg(c,0,730,0,874,'#152a40f7','#111a31fa'),'#1a1734',6);
   rr(c,66,741,1468,130,17,null,border,2.5);
   rr(c,85,709,272,58,14,'#1e3446',border,3);
   for(const x of [111,331,1494])star(c,x,x===1494?835:738,x===1494?9+3*Math.sin(t*5):10,border);
   type(c,name,221,740,31,color,'center','serif');
   type(c,line,114,814,34,'#fff9eb');
 }
 function string(c,A,B,bend=0){
   for(const [color,w] of [['#3f2534',7],['#efbd77',3.6]]){
     c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(A.x,A.y);
     c.quadraticCurveTo((A.x+B.x)/2,(A.y+B.y)/2+bend,B.x,B.y);c.stroke();
   }
 }
 function scene(c,s,draw){
   const {t,mode}=s,story=scripts[mode],{lines}=story;
   const i=lines.findLastIndex(x=>x[0]<=t),[start,speaker,text]=lines[i];
   const age=t-start,total=(lines[i+1]?.[0]??story.seconds)-start;
   const speech=M.speak(text,age/Math.min(text.length*.097,total*.77));
   const acting=s.level!==0;
   const actor=(id,x,y,h,action,atTime,opts={})=>draw(id,x,y,h,{action,t:clamp(atTime/6)*6,clock:t,
     talk:speaker===id?speech.talk:0,listen:speaker!==id?.45*wave(age,.2,.42,.51,.87):0,directed:true,...opts});
   const move=(a,b)=>smooth((t-a)/(b-a));
   // 台詞の切り替わりに表情を先行させ、顔の数値にだけ短い遷移をかける。
   function expression(first,...changes){
     let from=first;
     for(const [when,to] of changes){
       if(t<when-.1)break;
       if(t<when+.19)return {from,to,weight:move(when-.1,when+.19)};
       from=to;
     }
     return {from,to:from,weight:1};
   }
   if(mode==='A'){
     const lift=move(4.5,5.68)-.49*move(12.7,13.65)-.51*move(19.56,20.65);
     const reach=move(11.85,12.95),pull=move(12.53,13.42);
     const panic=wave(t,5.45,6.23,12.8,13.56);
     const fin=actor('fin',332,703,532,t<5?'cast':t<8?'wow':t<13?'worry':t<17?'wow':'talk',
       t<5?t:t<8?(t-5)*2:t<13?(t-8)*1.2:t<17?(t-13)*1.5:t-17,
       {face:1,look:-.67,expression:expression('brave',[3.8,'wow'],[5.9,'worry'],[13.4,'wow'],[18,'smile']),fluster:panic});
     const lotta=actor('lotta',759,703,493,t<4?'talk':t<19.55?'float':'land',t<4?t:t<19.55?6*(t-4)/15.55:(t-19.55)*2.5,
       {trunk:true,look:t<12?-.8:.9,expression:expression('happy',[4,'wow'],[6.25,'laugh'],[11.6,'smile'],[17.8,'wow'],[20.1,'happy']),float:lift,altitude:.326});
     const n=actor('nils',1322-135*reach,676+27*reach,490+37*reach,'idle',t%6,{face:1,look:.69,expression:expression('normal',[12.86,'calm'],[14.78,'normal'],[16.95,'smile'],[18.52,'normal']),tether:pull,approach:clamp((t-11.85)/1.10)});
     const trunk={x:969,y:699-153*(move(3.85,5)-.49*move(12.7,13.65)-.51*move(19.56,20.65))};
     const high=trunk.y-110,corner={x:trunk.x+66,y:trunk.y-33};
     const hand=acting?n.pts.hand:null;
     const grip=acting?lotta.pts.hand:null;
     // ひもの輪もトランクと一緒に浮く。手が追いついてから引く。
     const catchUp=move(12.46,12.56),free={x:1145,y:trunk.y-56};
     const taut=hand?{x:free.x+(hand.x-free.x)*catchUp,y:free.y+(hand.y-free.y)*catchUp}:free;
     string(c,corner,taut,(1-pull)*76+pull*10);
     if(!catchUp)e(c,taut.x,taut.y-5,7,8,null,'#6d3926',4);
     string(c,grip||{x:831,y:490},{x:969,y:high},42-35*lift);
     at(c,trunk.x,trunk.y,1.82,acting?.044*lift*Math.sin(t*3):0,()=>HV.propArt.trunk(c,{}));
     if(acting&&s.gear)M.projectile(c,fin.pts.tip,{x:969,y:632},(t-3.27)/.83,'wind');
     const spell=wave(t,3.65,4.12,19.58,20.77);
     if(spell){
       c.save();c.globalAlpha*=spell;
       glow(c,969,trunk.y-34,164,'#82ffdc',.48);
       for(let j=0;j<20;j++){
         const a=(j*.37+t*.72)%1;
         star(c,974+116*Math.sin(17*j+t),trunk.y+7-178*a,Math.sin(a*Math.PI)*8,'#fffad7');
       }c.restore();
     }
   }else if(mode==='B'){
     const x=836,h=517;
     const impact={x:x-.515*h,y:702-.389*h};
     at(c,impact.x-58,impact.y+201,[3.12,4.57],0,()=>HV.propArt.anvil(c,{}));
     actor('fin',245,702,405,t<5?'wow':'talk',t<5?t:t-5,{face:1,look:-.8,mood:t<5?'wow':'smile'});
     actor('uncle',x,702,h,t<5.9?'strike':t<11.8?'laugh':'chest',t<5.9?t:t<11.8?t-5.9:(t-11.8)*1.875,
       {look:-.75+1.35*move(10.8,11.25),power:1+(s.power-1)*(1-wave(t,2.4,3,3.39,3.82))});
     actor('borg',1280,704,624,t<6?'bend':t<10?'smile':'bow',t<6?t:t<10?1.5*(t-6):(t-10)*1.2,{look:-.65});
     const f=t-3.12;
     if(f>=0&&f<.72&&s.gear&&acting){
       c.save();c.globalAlpha*=1-f/.72;glow(c,impact.x,impact.y,102,'#ffc154');
       for(let j=0;j<31;j++)star(c,impact.x+f*385*Math.cos(4.7*j),impact.y-f*(104+318*Math.abs(Math.sin(j*3.7)))+340*f*f,3+j%7,'#ffdb6d');
       c.restore();
     }
   }else if(mode==='C'){
     const boltTime=t<6?t:t-7, wet=wave(t,7.85,8.25,12.86,14.6);
     const deer=actor('shika',1196,706,571,t<1?'alert':t<6?'bolt':t<7?'idle':t<13?'bolt':'calm',t<1?t*6:t>=13?t-13:boltTime,
       {state:wet?'wet':'none',amount:wet,drained:t>=10.55});
     const finn=actor('fin',403,710,428,t<3.5?'ready':t<4.5?'hit':t<10?'cast':'idle',t<3.5?t*6/3.5:t<4.5?(t-3.5)*6:t-4,
       {face:1,look:-.76,expression:expression('wow',[4,'brave'],[15,'smile'])});
     actor('lotta',165,684,379,t<4?'wow':t<14?'ready':'joy',t<4?t:t<14?(t-4)*.6:(t-14)*1.2,{look:.72});
     const nils=actor('nils',662,686,411,t<10?'think':t<16?'cast':'smile',t<10?t*.6:t<16?t-10:t-16,{look:.8});
     if(acting){
       M.projectile(c,deer.pts.tip,{x:finn.pts.eyes.x-34,y:finn.pts.eyes.y+85},(t-3.3)/.88,'bolt');
       M.projectile(c,deer.pts.tip,{x:1170,y:672},(t-10.3)/.87,'bolt');
       if(s.gear){
         M.projectile(c,finn.pts.tip,{x:1140,y:430},(t-7.27)/.91,'water');
         M.projectile(c,nils.pts.tip,deer.pts.thorn||{x:1066,y:610},(t-13.27)/1.06,'heal');
       }
     }
   }else{
     const swap=s.face===1;
     actor('fin',swap?1190:410,1424,1312,'talk',t%6,{look:-.86,face:swap?0:1,expression:expression('normal',[3.12,'wow'],[6.75,'worry'],[9.5,'normal'])});
     actor('hegel',swap?410:1190,1530,1418,t<3?'tilt':t<8?'warn':'hug',t<3?t*2:t<8?(t-3)*1.2:(t-8)*1.5,{face:swap?1:-1,look:swap?.8:-.8});
   }
   return ()=>caption(c,speaker,speech.line,t);
 }
 return {scripts,type,scene};
})(Motion,HV.pen);
