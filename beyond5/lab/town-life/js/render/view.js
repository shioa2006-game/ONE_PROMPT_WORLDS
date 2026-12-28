/* 向きと投影。世界座標（マスの小数）と画面の原寸px を行き来する。街の計算はここを参照しない。
   カメラの中心は世界座標で持つので、何度回しても誤差がたまらない。 */
const View=(()=>{
 'use strict';
 const C=23.5;                                   // 回転の軸。48×48 の中心。
 const spin=(a,b,v)=>v===0?[a,b]:v===1?[-b,a]:v===2?[-a,-b]:[b,-a];
 // マス中心の座標 → 画面px
 function project(i,j,v){const [a,b]=spin(i-C,j-C,v);return {x:16*(a-b),y:8*(a+b)}}
 // 画面px → マス中心の座標
 function unproject(x,y,v){const a=y/16+x/32,b=y/16-x/32,[p,q]=spin(a,b,(4-v)&3);return {i:p+C,j:q+C}}
 function tile(x,y,v){const p=unproject(x,y,v);return {i:Math.floor(p.i+.5),j:Math.floor(p.j+.5)}}
 // 世界の向き（0=東南 +i、1=南西 +j、2、3）が、画面でどちら向きに見えるか
 const seen=(d,v)=>(d+v)&3;
 // 寸法の表（sim/catalog.js）に、建物の絵を描く関数を足す。
 for(const [k,b] of Object.entries(Buildings.list))if(Specs.of[k])Specs.of[k].draw=b.draw;
 return {C,spin,project,unproject,tile,seen}
})();
