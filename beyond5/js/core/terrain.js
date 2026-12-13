// 描画と通行・建築の両方で使う固定地形。橋の下も川として返す。
const Terrain=(()=>{
 const {round:R,sin}=Math;
 // 盤外にも同じ川と汀線を延ばす。i=14〜16、j=23・24 の橋の下も川。
 function bank(j){
  if(j<0)return R(13+sin(j*.28)*2.3+sin(j*.17)*2);
  if(j<5)return 13;
  if(j<9)return 12;
  if(j<16)return 13;
  if(j<19)return 12;
  if(j===19)return 13;
  if(j<=30)return 14;
  if(j<=33)return 13;
  if(j<=36)return 12;
  return 11;
 }
 function shore(i){
  if(i<0||i>=48)return R(41+sin(i*.29)*2.4+sin(i*.45));
  if(i<4)return 41;
  if(i<8)return 40;
  if(i<12)return 39;
  if(i<17)return 38;
  if(i<21)return 39;
  if(i<24)return 40;
  if(i<32)return 41;
  if(i<37)return 40;
  if(i<41)return 39;
  return 41;
 }
 function type(i,j){
  if(j>=shore(i))return 'sea';
  const k=i-bank(j);
  return k>=0&&k<(j>=37?5:j===36||j===19?4:3)?'river':'land';
 }
 return {bank,shore,type};
})();
