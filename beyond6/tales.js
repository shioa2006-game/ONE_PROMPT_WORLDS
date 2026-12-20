/* 旅の絵本。時刻は戦闘速度から独立したミリ秒。本文は最初から読める。 */
(() => {
 'use strict';
 // 見開きの左は絵、右は地の文と会話。章間の行き先は面を挿入しても変わらない。
 const pages={
  prologue:{
   label:'序章',title:'影のない少女',chapter:1,time:8000,
   alt:'袖に通した針の穴から黒い月へ。子どもより先に影が動き、影のないリラのそばに黒猫が寄る。',
   lines:[
    [0,'リラが袖のほつれを縫う夜、<br>空に黒い月が昇った。'],
    [2070,'影が先に動き、持ち主を引っぱる。<br>けれど、リラには影がない。'],
    [5080,'私の足元になら、<br>みんなの影を縫える。','リラ'],
    [6450,'影には持ち主の技が宿るんだ。<br>さあ、影の王がいる王城へ！','ノクス']
   ],
   cues:[[650,'needle'],[2200,'darkMoon'],[3600,'tug'],[5600,'paws'],[6900,'takeNeedle']]
  },
  N06:{
   label:'第1章　角冠の広場',title:'角冠のアルク',chapter:1,actor:'crown',
   alt:'木立の広場をふさぐ大きな角。逃げ遅れた月兎が、番人のそばで立ちすくんでいる。',
   lines:[[0,'森を通る小さな獣たちを、<br>一匹ずつ数えて見送るのが彼の仕事。'],
    [0,'今夜は、角から伸びた影が<br>四方の道をふさいでいた。'],
    [0,'あの子も、通してあげたいね。','リラ']]
  },
  canal:{
   label:'第2章',title:'水鏡の運河',chapter:2,time:4000,after:'N06',
   alt:'アルクが角を下げ、月兎が水辺へ跳ぶ。運河の向こうに水車が見える。',
   lines:[[0,'ぼくの耳、角に引っかからない？','ノクス'],
    [1040,'ふふ。耳を立てても大丈夫だよ。','リラ'],
    [2170,'白い足が水を蹴る。<br>しずくの向こうに、水車が見えた。']],
   cues:[[1250,'paws'],[2200,'splash'],[3100,'water']]
  },
  N12:{
   label:'第2章　潮縫いの水門',title:'水門守ミオ',chapter:2,actor:'mio',
   alt:'閉ざされた水門の間にミオ。水を隔てた二つの花に、同じ波紋が浮かぶ。',
   lines:[[0,'右の岸にも、左の岸にも。<br>いつもミオは、舟に手を振っていた。'],
    [0,'今はその手に、黒い糸。<br>水門は、ぴたりと閉じたまま。'],
    [0,'あの糸を、ほどいてあげよう。','リラ']]
  },
  sky:{
   label:'第3章',title:'風の歌う空',chapter:3,time:4000,after:'N12',
   alt:'水に映ったふたりの間から石段が現れ、見上げると草の波が丘を渡っていく。',
   lines:[[0,'ほら。水の中でも、いっしょだね。','リラ'],
    [1100,'ひげの先まで、そっくりだ。','ノクス'],
    [2400,'石段をのぼると、<br>舟歌の続きを、草が歌っていた。']],
   cues:[[250,'water'],[1100,'stairs'],[2400,'wind']]
  },
  N18:{
   label:'第3章　空の鐘楼',title:'鐘守シラベ',chapter:3,actor:'shirabe',
   alt:'空の鐘楼で、ノクスの呼び声と同じ形の響きがシラベの鐘から返る。',
   lines:[[0,'やあ、世界一の名案内役！','ノクス'],
    [0,'鐘楼から、一拍遅れて<br>「やあ、世界一の名案内役！」'],
    [0,'……それが聞きたかったの？','リラ']]
  },
  castle:{
   label:'第4章',title:'黒月の王城',chapter:4,time:4000,after:'N18',
   alt:'シラベの鐘が鳴ると橋の灯が順に揺れ、王城の門の刺繍が近づく。',
   lines:[[0,'今度は、シラベが先に鳴らした。<br>たった一音。城への道しるべ。'],
    [1140,'あっ。あの灯り、こっちを……','ノクス'],
    [2480,'うん、待ってる。行こう。','リラ']],
   cues:[[400,'tower'],[2800,'stride'],[3450,'stride']]
  },
  N24:{
   label:'第4章　月の裏縫い',title:'影の王',chapter:4,actor:'moon',
   alt:'月の刺繍の裏側。王国を縫いとめる黒い糸が、王の手にも巻きついている。',
   lines:[[0,'リラは月の刺繍を裏返した。<br>村から、運河から、空の橋から。'],
    [0,'すべての糸が集まるその先で、<br>王の指も、固く縛られていた。'],
    [0,'手を離したら、はぐれてしまう。','影の王']]
  },
  epilogue:{
   label:'終章',title:'ふたりの帰り道',chapter:4,time:8000,after:'N24',
   alt:'王の手から糸がほどける。朝の村では、子どもが手を振ったあとに影が手を振る。ノクスがリラの腕へ。',
   lines:[[0,'王の手から糸がするりと抜けた。<br>王国に朝が来た。'],
    [3100,'村の子が手を振ると、<br>あとから、影も手を振った。'],
    [5060,'ねえ、ノクス。<br>私にも影ができたみたい。','リラ'],
    [6670,'失礼な。ぼくは、きみの相棒だろ？','ノクス']],
   cues:[[1200,'loose'],[2200,'takeNeedle'],[3500,'finch'],[5500,'needle'],[6700,'paws']]
  }
 };
 function paint(canvas,id,ms,freed){
  const c=canvas.getContext('2d'),page=pages[id];
  c.save();
  c.scale(canvas.width/800,canvas.height/560);
  if(page.actor)frontispiece(c,page);
  else if(page.after&&id!=='epilogue')Crossing.draw(c,id,ms);
  else Fable.draw(c,id,ms,freed);
  c.restore()
 }
 // 主との出会いは一枚の口絵。四つの窓、影を縫いとめる糸、土地ごとの前景。
 function frontispiece(c,{chapter,actor}){
  const [a,b,gem,light]=[
    null,['#072040','#137871','#65ffe0','#ffe491'],
    ['#081539','#185baa','#8ffdf7','#c0eeff'],
    ['#261547','#975888','#ffbb98','#fff2b3'],
    ['#100d2e','#572560','#fc8bb6','#ffe0ab']
  ][chapter];
  const forest=chapter===1,lake=chapter===2,air=chapter===3,king=chapter===4;
  const night='#100f31',gold='#edba73',tau=Math.PI*2;
  const path=(d,f,s,w=2)=>{
   const p=new Path2D(d);
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  };
  function oval(x,y,w,h,f,s,width=2){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
   if(f){c.fillStyle=f;c.fill()}
   if(s){c.strokeStyle=s;c.lineWidth=width;c.stroke()}
  }
  const stamp=(x,y,scale,angle,fn)=>{
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()
  };
  const star=(x,y,r,color)=>stamp(x,y,r,0,()=>path(
    'M0 -1Q.11 -.12 .72 0Q.11 .12 0 1Q-.11 .12 -.72 0Q-.11 -.12 0 -1',color));
  const haze=(x,y,r,color)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');oval(x,y,r,r,g)
  };
  const mirror=fn=>{for(const side of [1,-1]){c.save();c.translate(400,0);c.scale(side,1);fn();c.restore()}};
  const grad=c.createLinearGradient(0,0,0,560);
  [a,b,a].forEach((col,i)=>grad.addColorStop(i/2,col));
  c.fillStyle=grad;c.fillRect(0,0,800,560);c.lineJoin=c.lineCap='round';
  haze(400,245,311,gem+'aa');
  // 森の枝、水門の格子、鐘楼の柱、玉座の壁掛け。
  mirror(()=>{
   if(forest){
    path('M410 552L313 522Q358 381 321 249Q287 149 167 110Q245 113 294 143L235 -10H410Z',night);
    path('M152 -10Q274 57 349 69L368 310L349 275Q344 89 209 62Z',a);
    path('M376 436Q393 129 256 58',null,'#62939184',4);
    for(let i=0;i<27;i++)stamp(158+i*9,58+Math.cos(i*2)*43,1.1+(i%4)*.27,i*.32,()=>{
     path('M-31 1Q-2 -33 31 0Q4 26 -31 1Z',i%2?'#134454':'#175c65',a);
     path('M-23 0L18 -2',null,'#55baa987')
    })
   }else{
    path('M413 -15H200Q341 115 291 467L416 480Z',night,gold,4);
    for(let i=0;i<6;i++){
     const x=310+i*19;
     c.fillStyle=i%2?b+'88':a;c.fillRect(x,0,15,455);
     path('M'+x+' 0v456',null,i%2?gold+'50':light+'42',2)
    }
    if(king){
     path('M413 -8H231Q259 148 370 285Q346 114 413 30Z','#601e49',gold,3);
     path('M393 0Q350 128 355 230Q307 151 276 0','#8d3454',gold,2)
    }
   }
   for(const x of [132,241,327]){
    const y=x===132?76:x===241?139:211;
    path('M'+x+' 0V'+y,null,gold,1.8);
    haze(x,y,42,light+'8f');
    stamp(x,y,1,0,()=>{
     if(air){
      path('M-23 11C-10 -3 -27 -20 0 -25C27 -20 10 -3 23 11Z',gold,night,4);
      oval(0,11,23,5,'#813c50',gold);oval(0,15,5,6,light)
     }else{
      path('M0 -22L11 0L0 22L-11 0Z',a,gold);
      path('M0 -12L5 0L0 12L-5 0Z',gem)
     }
    })
   }
  });
  // 与えられた土地を示す円窓。王だけは光の中心が欠けている。
  oval(400,239,212,212,king?'#130b2b':'#0d154356',gold,3);
  oval(400,239,201,201,null,light,1);
  for(let i=0;i<40;i++)stamp(400,239,1,tau*i/40,()=>{
   path('M0 -191L4 -205L0 -217L-4 -205Z',i%5===0?light:gold);
   if(i%5===0)path('M-33 -195Q0 -111 33 -195Q0 -168 -33 -195',gem+'56',gold)
  });
  for(let i=1;i<75;i++)star((i*307)%800,(i*119)%410,2+i%7,i%3?light:gem);
  // 影が先に動く。左右で形と高さを違え、外側に黒い糸を残す。
  for(const sign of [-1,1])stamp(400,475,1,0,()=>{
   c.scale(sign,sign===1?1:.87);
   path('M0 10Q178 15 215 -80T397 -223Q252 -157 303 -93Q369 -28 400 -156Q431 -32 330 -7T0 22','#150d37ba','#b674ed',3);
   path('M12 0Q185 -26 244 -125T422 -254',null,'#090c20',9);
   path('M12 -2Q185 -28 244 -127T422 -256',null,'#d880fc',1.8)
  });
  oval(400,469,250,53,'#130e37d9',gem+'a8',3);
  oval(400,469,224,42,null,gold,1.5);
  for(let i=0;i<8;i++)star(211+i*54,485+18*Math.sin(i*.44),i%2?6:13,light);
  haze(400,264,218,gem+'ab');
  Actors.draw(c,actor,400,294,king?404:392,.34,{skill:'king'});
  if(forest)Actors.draw(c,'jump',145,417,134,.37,{});
  mirror(()=>{
   if(lake){
    for(let i=0;i<4;i++)oval(275,437,38+32*i,10+10*i,null,i%2?light:gem,2);
    for(let i=-2;i<=2;i++)stamp(275,430,1,i*.62,()=>{
     path('M0 0Q-30 -30 0 -62Q30 -30 0 0Z','#64bce6',light,2.5);
     path('M0 -6L0 -44',null,gem,4)
    });
    star(275,424,26,'#fff6b3')
   }
   if(air){
    for(let i=0;i<4;i++)stamp(235+i*30,298,.82+i*.08,0,()=>{
     path('M0 -58Q32 0 0 58',null,light,3)
    })
   }
   if(king){
    for(let i=0;i<3;i++){
     const knot='M165 355C245 '+(426+i*16)+' 348 '+(284+100*i)+' 451 '+(166+i*78);
     path(knot,null,'#08091e',14);path(knot,null,gem+'99',1.7)
    }
    star(166,353,17,light)
   }
   for(let i=0;i<17;i++)stamp(75+i*22,580-((i*13)%40)-i*i*.21,1+(i%3)*.22,i*.56,()=>{
    path('M-30 0Q4 -28 42 0Q1 28 -30 0',i%2?night:a,gem+'87');
    path('M-19 1L26 -2',null,gem+'6c')
   });
   for(let i=0;i<9;i++)star(119+i*34,534-(i*23%42),3+i,light)
  });
 }
 window.Tales={pages,paint};
})();
