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
 // h=1000 で作画原寸。身長比を使う配置では、基準高に scale を掛けて渡す。
 function actor(c,id,x,y,h,options={}){
   const d=data[id],o={lod:2,gear:true,...options,t:0,still:true,mood:'normal',pose:'idle',shadow:false};
   if(!d)throw Error('未登録の人物 '+id);
   if(!d.draw)return Cast.actor(c,id,x,y,h,o);
   const a=h/1000,pts={foot:{x,y}};
   c.save();c.translate(x,y);c.scale(a,a);c.translate(0,-1004);
   try{d.draw(c,o,(key,u,v)=>{pts[key]={x:x+u*a,y:y+(v-1004)*a};});}
   finally{c.restore();}
   return pts;
 }
 return {add,all,added,future,chapter,categories,data,actor,original,measure};
})();
