/* 人物台帳。身長はフィンの原寸高に対する比。すべて足元 (x,y) から描く。 */
window.Folio=(()=>{
 'use strict';
 const archive={},data={}, chapter='fin lotta nils axel pupilA pupilB pupilC odile morten brun hegel mogo yorn tilda inga uncle hanne lamper petter borg'.split(' ');
 const added=chapter.filter(id=>!Cast.all.includes(id)), future=['mirea','tera','orve'],all=[...chapter,...future];
 const roles={
   yorn:['ヨルンじいちゃん','フィンの祖父','言葉が出てこないときも、孫にはまず空を指してみせる。'],
   tilda:['ティルダ','フィンの妹・8歳','ふわふわ浮かぶものを見つけたら、まっ先に兄のところへ走る。'],
   odile:['オーディル校長','ハルヴェルン魔法学院の校長','今日も一つずつ、学院の塔を数えている。'],
   hegel:['ヘーゲル司書','大図書館の司書','青サギの老紳士。静かに、と注意する声が誰よりも大きい。'],
   mogo:['モグ翁','大温室の管理人','草木の言葉を知るモグラの翁。畑にいても、一鉢ずつ土の具合を見る。'],
   pupilA:['リヴ','学院の同級生','青いおさげが揺れる、気さくな同級生。'],
   pupilB:['オーケ','学院の同級生','家の言葉は「ソム」。唱えると自分が眠ってしまう。'],
   pupilC:['シグネ','学院の同級生','リボンの形にこだわりのあるおしゃれ好き。'],
   inga:['インガ','風車の丘の粉ひき','風に耳を澄ませて、風車と暮らす働き者。'],
   uncle:['バルドル','ソルベリの鍛冶屋','丸太のような腕を持つ、面倒見のいいロッタのおじさん。'],
   hanne:['ハンネ','ソルベリのパン屋','ふっくら焼き上がったパンを見せるときが一番うれしい。'],
   lamper:['オーレ','ソルベリの点灯夫','夕暮れの街灯に明かりをともし、人々の帰り道を守る。'],
   petter:['ペッテル','ソルベリの少年','兄が作ってくれた凧が宝物。今日の風はどこまで運んでくれるだろう。'],
   borg:['ボルグ','ソルベリの道具屋','大きな体で小さな声。ネコのミケを大切にしているトロル。']
 };
 const categories={
   all:['全員',all],chapter:['第一章',chapter],added:['新デザイン',added],prior:['既存デザイン',Cast.all],future:['登場候補',future],
   tools:['道具を持つ手',['fin','lotta','uncle','hanne','lamper']],
   family:['フィンの家族',['fin','yorn','tilda']],kin:['ロッタの親族',['lotta','uncle']],
   boys:['男子生徒',['fin','nils','axel','pupilB']],girls:['女子生徒',['lotta','mirea','pupilA','pupilC']],
   students:['全生徒',['fin','lotta','nils','axel','mirea','pupilA','pupilB','pupilC']],
   faculty:['学院職員',['odile','morten','brun','hegel','mogo']],
   kids:['子供と学院生',['tilda','petter','fin','lotta']],elders:['年長者',['yorn','odile','orve','mogo']],
   town:['町と丘の住人',['inga','uncle','hanne','lamper','petter','borg','tera']],
   others:['異種族',['hegel','mogo','borg']],build:['身長と体格',['mogo','tilda','fin','brun','morten','uncle','lamper','borg']]
 };
 function add(id,d){
   if(!all.includes(id)||data[id])throw Error('人物IDを確認してください '+id);
   const [name,job,description]=roles[id]||[];
   data[id]={id,name,job,description,...d};
 }
 // 2.6 の既存画を待機・停止で直接参照。人物の外形寸法は比較画面用。
 const bounds={fin:[483,12],lotta:[476,18],nils:[350,20],axel:[478,7],mirea:[400,47],
    morten:[482,6],brun:[468,12],tera:[426,3],orve:[538,0]};
 for(const id of Cast.all){
   const {name,job,description,scale,eye,face}=Cast.roster[id], [width,top]=bounds[id];
   add(id,{name,job,description,scale,eye,face,width,top});
 }
 // 本編の人物は原寸のまま一度だけ測り、足裏と装飾を含む高さを取得。
 function original(c,id){
   HV.chars[id](c,{t:0,look:0,cast:0,s:{},mood:'normal',talk:false,walk:0});
 }
 function measure(id){
   if(archive[id])return archive[id];
   const cv=HV.pen.canvas(400,400),c=cv.getContext('2d');
   c.translate(200,365);original(c,id);
   const rgba=c.getImageData(0,0,400,400).data;
   let t=400,b=0,w=0;
   for(let i=3;i<rgba.length;i+=4)if(rgba[i]>30){
     const y=Math.floor(i/1600);
     t=Math.min(t,y);b=Math.max(b,y+1);w=Math.max(w,Math.abs(200-((i>>2)%400)));
   }
   return archive[id]={height:b-t,width:2*w,end:b-365};
 }
 // 図録のニルスだけ、手の甲から本の下角へ指を曲げる。手首原点、右が胴側。
 function bookCorner(c,q){
   const {p,lg}=HV.pen;
   p(c,'M32-37L41-30L36 11Q36 16 23 19Q29 31 28 48L36 61L35 71L19 66L12 19L25 13L27 6L31 7Z','#130d2469');
   // 親指は背の奥。人差し指の腹を下縁に沿わせ、第一関節から奥へ返す。
   const shape='M-22 10Q-25 20-25 26L-31 44Q-34 54-30 61L-23 70Q-21 73-15 72Q-12 80-3 79Q4 88 14 83Q26 89 36 83Q41 79 36 77L31 76Q33 70 29 60L21 46Q24 30 18 13Q-2 14-22 10Z';
   p(c,shape,lg(c,-10,11,10,80,'#df8b59','#ffe2bb','#ffd0a1','#e18c5e'));
   c.save();c.clip(HV.pen.path(shape));
   p(c,'M-22 8L18 10L21 21Q3 16-24 20Z','#b3563866');
   p(c,'M-31 56Q-25 65-18 62Q-14 68-6 66Q-1 73 7 70Q17 76 29 71L40 69L40 90L-33 88Z',
     lg(c,0,64,0,83,'#ec9a5f','#a34d36'));
   p(c,'M-15 73Q-21 63-18 48M-3 79Q-11 68-5 49M14 83Q8 78 8 65L7 50M21 46L19 39',null,'#aa5234',1.7);
   p(c,'M25 85Q32 81 31 76L39 77L38 84Z','#ffbb7a92');
   p(c,'M31 76Q30 80 27 81',null,'#88422e',1.4);
   if(q)p(c,'M-28 40L-25 30M-14 59L-13 54M-1 65L0 59M13 67L13 61',null,'#fff1cf',2);
   c.restore();
   p(c,shape,null,'#552519',2.1);
 }
 // 正面・閉じた本に限った静止画。既存の腕・本・袖をそのまま同じ関節から描く。
 function nilsStill(c,s,pin){
   const U=Uniform,o=U.frame(2,{...s,gear:U.gear}),{d}=o,arms=U.arms(o),[right]=arms;
   const {p,at}=HV.pen,sign=s.flip?-1:1;
   // armLayer の片手持ちでは open が抱き寄せ量を兼ねる。見開きの経路は使わない。
   right.x-=9;right.roll=0;right.open=.46;
   const inv=c.getTransform().inverse();
   c.scale(sign,1);
   at(c,0,d.y,1,0,()=>U.lining(c,o));
   U.legs(c,o);
   c.translate(0,d.y);
   U.armLayer(c,o,arms,0);
   U.torso(c,o);
   at(c,-right.x,right.y,1,0,()=>{
     p(c,'M51-44L134-29L106 93Q106 98 101 97L43 86Z','#130e238c');
   });
   U.armLayer(c,o,arms,1,(x,y)=>{
     const v=inv.multiply(c.getTransform()).transformPoint({x,y});
     pin('tip',v.x,v.y);
   });
   at(c,-right.x,right.y,1,0,()=>bookCorner(c,o.lod));
   // 手首の grip とは別に、閉じた本を下から支える指の接点を返す。
   pin('support',sign*(32-right.x),d.y+right.y+76);
   U.cape(c,o);
   at(c,-d.x,-d.y,1,0,()=>U.nils(c,o));
   pin('eyes',0,d.eye);
   for(const a of arms){
     pin(a.s<0?'grip':'hand',sign*a.s*a.x,d.y+a.y);
     pin(a.s<0?'elbow':'elbow2',sign*a.s*a.ex,d.y+a.ey);
   }
 }
 // h=1000 で作画原寸。身長比を使う配置では、基準高に scale を掛けて渡す。
 function actor(c,id,x,y,h,options={}){
   const d=data[id],o={lod:2,gear:true,...options,t:0,still:true,mood:'normal',pose:'idle',shadow:false};
   if(!d)throw Error('未登録の人物 '+id);
   const draw=id==='nils'&&o.gear!==false&&!o.turn?nilsStill:d.draw;
   if(!draw)return Cast.actor(c,id,x,y,h,o);
   const a=h/1000,pts={foot:{x,y}};
   c.save();c.translate(x,y);c.scale(a,a);c.translate(0,-1004);
   try{draw(c,o,(key,u,v)=>{pts[key]={x:x+u*a,y:y+(v-1004)*a};});}
   finally{c.restore();}
   return pts;
 }
 return {add,all,added,future,chapter,categories,data,actor,original,measure};
})();
