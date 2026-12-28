/* 街の計算（sim）の土台その1：地形、置けるものの寸法、施設としての役割。
   sim のファイルは、画面・カメラ・絵・時計（実時間）を一切参照しない。Node だけでも動く。
   座標は世界のマス番号 (i, j)。現行の 48×48 の番号をそのまま使い、広い地図は負の番号と 48 以上へ広げる。 */
const Terrain=(()=>{
 'use strict';
 const {round:R,sin}=Math;
 // 川の西岸。盤の内側は現行と同じ値。
 function bank(j){
  if(j<0)return R(13+sin(j*.28)*2.3+sin(j*.17)*2);
  if(j<5)return 13;if(j<9)return 12;if(j<16)return 13;if(j<19)return 12;
  if(j===19)return 13;if(j<=30)return 14;if(j<=33)return 13;if(j<=36)return 12;return 11
 }
 // 汀線。
 function shore(i){
  if(i<0||i>=48)return R(41+sin(i*.29)*2.4+sin(i*.45));
  if(i<4)return 41;if(i<8)return 40;if(i<12)return 39;if(i<17)return 38;if(i<21)return 39;
  if(i<24)return 40;if(i<32)return 41;if(i<37)return 40;if(i<41)return 39;return 41
 }
 function type(i,j){
  if(j>=shore(i))return 'sea';
  const k=i-bank(j);
  return k>=0&&k<(j>=37?5:j===36||j===19?4:3)?'river':'land'
 }
 return {bank,shore,type}
})();

/* 置けるものの一覧。W は正面の幅、D は奥行き、h は絵の高さ（px）、turns は向きの数、doors は入口のある列。
   描画の側は、この表に絵を描く関数だけを足す（render/view.js）。 */
const Specs=(()=>{
 'use strict';
 const S={};
 // ---- 建物（kit:true）。寸法は render/buildings.js と同じ値。食い違いは自動検査で見つける。
 const kit=(k,name,cat,W,D,h,o={})=>{S[k]={k,name,cat,W,D,h,styles:3,turns:4,doors:[W>>1],solid:true,kit:true,...o}};
 kit('cabin','小さな木の家','家',2,2,45,{doors:[0]});
 kit('cottage','木組みの家','家',3,3,64);
 kit('house','二階建ての家','家',3,3,86,{doors:[2]});
 kit('stonehouse','石造りの家','家',3,3,66);
 kit('villa','庭付きの家','家',4,3,72,{doors:[1]});
 kit('row','長屋','家',6,3,74,{doors:[0,2,4]});
 kit('farmhouse','農家','家',4,3,66);
 kit('bakery','パン屋','店',3,3,82,{doors:[2]});
 kit('store','雑貨店','店',3,3,80);
 kit('diner','食堂','店',4,3,78,{doors:[1]});
 kit('tea','紅茶店','店',3,3,72,{doors:[0]});
 kit('florist','花屋','店',2,3,64);
 kit('inn','宿屋','店',5,4,108);
 kit('tavern','酒場','店',4,3,84);
 kit('stall','露店','店',2,2,42,{doors:[0,1]});
 kit('smithy','鍛冶屋','仕事',4,3,74);
 kit('workshop','木工所','仕事',4,3,64,{doors:[1]});
 kit('barn','納屋','仕事',4,4,78);
 kit('warehouse','倉庫','港',4,5,80);
 kit('fisher','漁師小屋','港',3,2,56);
 kit('church','教会','公共',4,7,150,{doors:[1]});
 kit('hall','役場','公共',5,4,112);
 kit('clock','時計塔','公共',3,3,146);
 kit('manor','領主館','公共',7,5,116);
 kit('castle','小さな城','公共',8,8,168);
 kit('windmill','風車','仕事',3,3,122,{sails:true});
 kit('lighthouse','灯台','港',3,3,134);
 kit('fountain','噴水','広場',3,3,40,{doors:[],turns:1});
 kit('well','井戸','広場',1,1,34,{doors:[],turns:2});
 kit('statue','記念像','広場',2,2,46,{doors:[]});
 kit('wheat','麦畑','農',4,3,16,{doors:[],turns:2});
 kit('veg','野菜畑','農',4,3,10,{doors:[],turns:2});
 kit('garden','花の庭','広場',3,2,18,{doors:[],turns:2});
 kit('laundry','物干し','景観',2,1,26,{doors:[],turns:2});
 kit('cargo','積み荷','港',1,1,28,{doors:[],turns:1});
 kit('woodpile','薪の山','景観',2,1,18,{doors:[],turns:2,styles:1});
 kit('boat','漁船','船',1,2,40,{doors:[],water:true});
 kit('ship','帆船','船',3,6,128,{doors:[],water:true});
 kit('crane','荷揚げ機','港',2,2,66,{doors:[]});
 // ---- 家具・景観・自然。絵は本編のものを使う。
 const add=(k,name,cat,W,D,h,o={})=>{S[k]={k,name,cat,W,D,h,styles:1,turns:1,doors:[],solid:true,...o}};
 add('chair','木の椅子','家具',1,1,22,{turns:4,across:true,seat:1,styles:3});
 // seat は座れる人数。二人掛けは、同じ2マスの幅に左右の席がある。bench1 は見比べるための、中央に一人だけ座るベンチ。
 add('bench','木のベンチ','家具',2,1,22,{turns:4,across:true,seat:2,styles:3,art:'bench2'});
 add('bench1','一人掛けのベンチ','家具',2,1,22,{turns:4,across:true,seat:1,styles:3,art:'bench'});
 add('logbench','丸太の長椅子','家具',2,1,14,{turns:4,across:true,seat:1});
 add('log','丸太の腰掛け','家具',2,1,14,{turns:4,across:true,seat:1});
 add('table','長卓','家具',2,1,18,{turns:2,across:true,styles:3,table:true});
 add('plank','板の卓','家具',2,1,16,{turns:2,across:true,table:true});
 add('folding','小さな卓','家具',1,1,16,{turns:2,across:true,table:true});
 add('parasol','日傘','家具',1,1,46,{styles:3});
 add('lamp','街灯','景観',1,1,34,{light:46,styles:1});
 add('lantern','ランタン','景観',1,1,14,{light:30});
 add('flower','花壇','景観',1,1,14,{styles:3});
 add('pot','植木鉢','景観',1,1,18,{styles:3});
 add('hedge','生け垣','景観',1,1,16,{turns:2,across:true});
 add('fence','木の柵','景観',1,1,14,{turns:2,across:true});
 add('sign','木の看板','景観',1,1,26,{turns:4,across:true,styles:3});
 add('guide','道しるべ','景観',1,1,34,{turns:4});
 add('flag','王国の旗','景観',1,1,60);
 add('barrel','樽','景観',1,1,16);
 add('crate','木箱','景観',1,1,16);
 add('tree','広葉樹','自然',2,2,62,{styles:3,tall:true});
 add('pine','針葉樹','自然',1,1,66,{styles:2,tall:true});
 add('fruit','果樹','自然',2,2,54,{styles:2,tall:true});
 add('rock','岩','自然',1,1,14);
 add('hitch','馬つなぎ場','開拓',2,1,24,{turns:2,across:true});
 add('hearth','調理用焚き火','開拓',2,2,34,{light:54,turns:4});
 add('fire','焚き火','開拓',2,2,16,{light:54,turns:4});
 add('royal','領主のテント','開拓',3,3,76,{turns:4,styles:3,doors:[1],light:30});
 add('crew','開拓団のテント','開拓',2,3,52,{turns:4,styles:3,doors:[1],light:24});
 add('guest','客用テント','開拓',2,2,50,{turns:4,styles:3,doors:[1],light:24});
 add('wagon','荷馬車','開拓',2,3,44,{turns:4,light:24});
 add('desk','帳簿机','開拓',2,1,30,{turns:4,across:true,light:26});
 add('sawmill','製材所','開拓',2,3,60,{turns:4,light:24});
 // 地面の舗装。番号は床の種類と同じ。pace は歩くときの重み（小さいほど選ばれやすい）、go は歩く速さの倍率。
 const floors=[null,
  {k:'dirt',name:'土の道',pace:7,go:1.08},{k:'cobble',name:'石畳',pace:6,go:1.15},{k:'brick',name:'赤い敷石',pace:6,go:1.15},
  {k:'deck',name:'木の桟橋',pace:7,go:1.05,water:true},{k:'quay',name:'石の岸壁',pace:6,go:1.15,water:true},
  {k:'timber',name:'木の橋',pace:6,go:1.1,water:true},{k:'arch',name:'石の橋',pace:6,go:1.15,water:true}];

 // ---- 施設としての役割。ここへ一行足せば、住民が使うようになる。
 // beds 住める人数　live 店の上などに住み込める人数　rooms 旅人を泊める人数
 // eat {n:屋内の席, open:[開く, 閉まる]時刻, style}　take 持ち帰りの食べ物　shop {n:同時に入れる客, open}
 // work {n:働ける人数, out:外で働く割合}
 const roles={
  cabin:{beds:2},cottage:{beds:2},house:{beds:3},stonehouse:{beds:2},villa:{beds:3},row:{beds:6},farmhouse:{beds:3,work:{n:3,out:.95}},
  royal:{beds:1},crew:{beds:3},guest:{rooms:2},manor:{beds:3,work:{n:2,out:.1}},castle:{beds:6,work:{n:4,out:.2}},
  diner:{eat:{n:6,open:[6,21],style:'diner'},work:{n:3,out:.25}},
  inn:{rooms:8,live:1,eat:{n:6,open:[6.5,21],style:'inn'},work:{n:2,out:.3}},
  tavern:{live:1,eat:{n:8,open:[16,24],style:'tavern'},work:{n:2,out:.25}},
  tea:{eat:{n:4,open:[9,19],style:'tea'},shop:{n:2,open:[9,19]},work:{n:2,out:.4}},
  bakery:{live:1,take:{n:3,open:[6,15.5]},shop:{n:3,open:[6,15.5]},work:{n:2,out:.25}},
  stall:{take:{n:4,open:[8,18.5]},shop:{n:4,open:[8,18.5]},work:{n:1,out:1}},
  hearth:{eat:{n:0,open:[5.5,21],style:'fire'},work:{n:1,out:1}},
  store:{shop:{n:4,open:[8,18.5]},work:{n:2,out:.35}},florist:{shop:{n:2,open:[8,18.5]},work:{n:2,out:.6}},
  smithy:{shop:{n:1,open:[9,17]},work:{n:2,out:.7}},workshop:{work:{n:3,out:.7}},sawmill:{work:{n:2,out:1}},
  barn:{work:{n:2,out:.8}},windmill:{work:{n:1,out:.6}},warehouse:{work:{n:4,out:.85}},fisher:{live:1,work:{n:3,out:.95}},
  church:{live:1,work:{n:2,out:.35},visit:{n:4,open:[7,19]}},hall:{work:{n:4,out:.12},visit:{n:4,open:[8.5,17]}},
  clock:{work:{n:1,out:.3}},lighthouse:{live:1,work:{n:1,out:.5}},desk:{work:{n:1,out:1}}
 };
 for(const [k,r] of Object.entries(roles))S[k].role=r;
 // 座り心地。本編の cushion と同じ考え方。
 for(const [k,n] of Object.entries({log:0,logbench:4,chair:6,bench:8,bench1:8}))S[k].soft=n;
 return {of:S,floors}
})();
