// 街道のキャンプ。座面は足元から 6 px、人物と家具の原点は敷地中心。
const Seats=(()=>{
  'use strict';
  const ink='#312039',bark='#64312c',oak='#bf6e3d',gold='#ffbc5f',cream='#fff4cf';
  const hems=['#39589c','#289451','#9c502a','#fff3df','#168b8b','#aa3e73','#415eab','#cb6038'];
  const folds=['#282f63','#164836','#602f2e','#aa8da2','#195466','#692b55','#2e3762','#8f3931'];
  const hands=['#ffdfad','#ffdfad','#ffa96a','#ffdfad','#ffa96a','#ffdfad','#e58b58','#ffa96a'];
  const {round:R,floor:F,sin}=Math;
  function brush(g,flip){
    function box(x,y,w,h,c){
      g.fillStyle=c;
      g.fillRect(flip?1-R(x)-w:R(x),R(y),w,h);
    }
    function dot(x,y,c){box(x,y,1,1,c)}
    function line(x,y,u,v,c,h=1,w=1){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let j=0;j<=n;j++)box(x+(u-x)*j/n,y+(v-y)*j/n,w,h,c);
    }
    return {box,dot,line}
  }
  // 皮付きの丸太。切り口の年輪・裂け目、樹皮の明暗と地際の葉。
  function log({box,dot,line}){
    const wood=['#65302b','#9c482b','#b85b27','#e5873f','#ffa853','#ffd376'];
    for(let j=-13;j<=12;j++){
      const y=R(j/2)-4;
      box(j-3,y-4,7,10,ink);
      box(j-2,y-4,5,9,wood[0]);
    }
    for(let i=-13;i<=12;i++){
      const y=R(i/2)-4;
      for(let j=-5;j<=5;j++){
        const n=[0,4,5,4,3,1,2,2,1,0,0][5+j];
        const split=(j===-2&&i>2&&i<10)||(j===1&&i<-2)||(j===2&&i>=-3&&i<=3);
        dot(i,y+j,split?wood[n-1]:wood[n]);
      }
      if(i%5===0)dot(i,y-3,cream);
    }
    line(-10,-10,-6,-8,wood[1]);line(-5,-4,0,-2,wood[3]);
    line(3,-2,8,1,wood[4]);line(-12,-4,-7,-1,bark);
    for(let j=-5;j<=5;j++){
      const dx=[1,2,3,4,4,4,4,4,3,2,1][j+5];
      box(12-dx,2+j,2*dx+1,1,ink);
      if(Math.abs(j)<5)box(13-dx,2+j,2*dx-1,1,wood[2]);
      if(Math.abs(j)<4)box(14-dx,2+j,2*dx-3,1,wood[5]);
    }
    line(14,0,12,-1,wood[3]);
    box(11,1,3,3,wood[3]);box(12,1,2,2,wood[5]);dot(12,2,wood[1]);
    line(13,6,13,4,bark);dot(10,1,cream);dot(11,-1,cream);
    for(const x of [-14,-11,4,7]){
      const y=R(x/2)+2;
      box(x-1,y-2,3,3,'#235043');box(x-1,y-3,3,2,'#579c31');
      box(x-1,y-3,2,1,'#a7d437');dot(x-1,y-4,'#ebf35e');
    }
    box(-12,-9,3,3,'#bf4b30');box(-13,-9,3,2,'#ff793a');dot(-12,-9,cream);
  }

  // 背を向ける席では、既存の背板と同じ形を人物の手前に重ねる。
  function rail({box,dot,line},bench,s){
    const w=bench?11:4;
    const dark=bench?oak:['#aa3040','#195565','#992e63'][s];
    const light=bench?gold:['#ff7b3e','#53cab1','#ff89a2'][s];
    for(const i of [-w,w]){
      const x=i-4,y=R((i+4)/2);
      box(x-1,y-16,3,17,'#422b3c');box(x-1,y-16,2,16,'#98512e');
      box(x-1,y-16,1,14,'#e29a52');box(x-1,y-16,2,1,'#ffe5a9');dot(x,y-17,gold);
    }
    for(const y of [-14,-10]){
      line(-w-5,y-(w+1)/2,w-3,y+(w+1)/2,'#422b3c',4);
      line(-w-4,y+1-w/2,w-4,y+1+w/2,dark,2);
      line(-w-4,y+1-w/2,w-4,y+1+w/2,light);
    }
    for(const i of [-w,w]){
      const y=R((i+4)/2);
      dot(i-4,y-14,cream);dot(i-4,y-10,gold);
    }
  }
  function seated(g,brush,who,t,flip,back){
    const {box,dot,line}=brush,front=back?1:-1;
    const cloth=hems[who],fold=folds[who],skin=hands[who];
    // ひざを座面の先に出し、左右の靴を地面の傾きに合わせる。
    for(const i of [-2,2]){
      const x=i+front*5,y=R(i/2)-2*front;
      box(x-1,y-6,3,7,ink);box(x,y-5,1,4,bark);
      box(x-1+(back?0:-1),y-1,4,3,ink);box(x-1,y,2,1,oak);
      line(i,-8+i/2,x,y-8,ink,4,2);
      line(i,-7+i/2,x,y-7,fold,2);
      line(i,-7+i/2,x,y-7,cloth);
    }
    box(-4,-8,9,3,ink);box(-3,-8,7,2,cloth);
    const time=t+who*.7;
    const lift=[0,0,1,2,3,3,2,1,0,0,0,0][F(time*5)%12];
    const x=front*(back?7:6),y=-9-lift-(back?2:0);
    function bowl(){
      box(x-3,y-1,7,4,ink);box(x-2,y,5,2,'#a5797a');
      box(x-3,y-2,7,2,ink);box(x-3,y-1,7,2,cream);box(x-2,y-1,5,1,'#ef803b');
      dot(x-1,y-1,'#ffbf45');dot(x+1,y-1,'#36994e');
      line(x-1,y+2,x+2,y+2,'#71404a');
      box(x-1,y+1,2,1,cream);box(x-1,y+3,2,1,skin);
      // 二筋の湯気は器と共に揺れ、口元で消える。
      for(let j=0;j<2;j++){
        const u=(time*1.4+j*.47)%1;
        const a=x+front*(1+j*2)+sin(u*6),b=y-3-u*6;
        box(a,b,1,2,u<.52?'#fff9d9ef':'#ffffff8c');
        if(u<.65)dot(a+1,b-1,'#fff9d9a1');
      }
    }
    if(back)bowl();
    g.save();g.beginPath();g.rect(-16,-32,32,27);g.clip();g.translate(0,-2);
    People.draw(g,who,time,back?'up':flip?'right':'left','idle');
    g.restore();
    if(!back){
      line(-1,-9,x+2,y+2,ink,3,2);
      line(-1,-8,x+2,y+3,cloth,1,2);
      bowl();box(x+2,y+1,2,2,skin);dot(x+3,y+2,bark);
    }
  }
  const cache=new Map();
  function draw(g,k,s=0,r=0,who=null,t=0){
    const flip=!!(r%2),back=r>=2;
    const key=k+'/'+s+'/'+r;
    if(!cache.has(key)){
      const image=document.createElement('canvas');
      image.width=48;image.height=40;
      const ctx=image.getContext('2d');ctx.translate(24,28);
      if(k==='log')log(brush(ctx,flip));
      else Furnish.draw(ctx,k,s,flip,0,back);
      cache.set(key,image);
    }
    g.drawImage(cache.get(key),-24,-28);
    if(who==null)return;
    const brushSet=brush(g,flip);
    seated(g,brushSet,who,t,flip,back);
    if(back&&k!=='log')rail(brushSet,k==='bench',s);
  }
  return {draw}
})();
