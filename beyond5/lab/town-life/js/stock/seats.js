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
  function log({box,dot,line},back){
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
    // 小さな敷布の房を膝の側に垂らし、空席でも腰掛ける向きを読めるようにする。
    const d=back?-1:1;
    for(let v=-3;v<=3;v++){
      const x=-v,y=-8+v/2;
      line(x-5,y-2.5,x+5,y+2.5,ink,3);
      line(x-4,y-2,x+4,y+2,v===d*3?gold:v===-d*3?oak:v===d*2?'#aa3040':'#e55333',2);
      if(v===0)line(x-4,y-2,x+4,y+2,'#ff8840');
    }
    for(const i of [-3,0,3]){
      const x=i-d*3,y=-7+R((i+d*3)/2);
      box(x,y,1,back?1:3,cream);
      if(!back)dot(x,y+3,gold);
    }
  }

  // 割った丸太を平らに削り、短い丸太の脚に載せた長椅子。
  function logbench({box,dot,line},back){
    const wood=['#65302b','#9c482b','#b85b27','#e5873f','#ffa853','#ffd376'];
    for(const u of [-9,8]){
      const y=R(u/2);
      box(u-3,y-6,7,8,ink);box(u-2,y-5,5,7,wood[1]);box(u-2,y-5,5,1,wood[4]);
      box(u-2,y-1,5,1,wood[0]);dot(u,y-3,wood[3]);
    }
    for(let i=-14;i<=13;i++){
      const y=R(i/2)-8;
      box(i,y-2,1,7,ink);
      box(i,y-1,1,2,wood[i%3?4:5]);box(i,y+1,1,2,wood[2]);box(i,y+3,1,1,wood[1]);
      if(i%6===0)dot(i,y,wood[3]);
    }
    for(let j=-2;j<=3;j++)box(12,R(13/2)-8+j,3,1,j===-2||j===3?ink:wood[5]);
    dot(13,-2,wood[2]);
    for(const x of [-13,5]){
      const y=R(x/2)+2;
      box(x-1,y-2,3,3,'#235043');box(x-1,y-3,3,2,'#579c31');dot(x-1,y-4,'#ebf35e');
    }
    const d=back?-1:1;
    for(const i of [-6,4])box(i-d*2,R(i/2)-10,3,1,cream);
  }
  // face は上体の向き（省けば座った向きのまま）。nod を 1 にすると、頭だけを 1 px 下げてうなずく。
  function seated(g,brush,who,t,flip,back,posture,hasBowl,face='',nod=0){
    const {box,dot,line}=brush,front=back?1:-1;
    const c=who<8?null:People.tint(who),cloth=c?c.hem:hems[who],fold=c?c.fold:folds[who],skin=c?c.hand:hands[who];
    // 座面に腰を下ろす直前に少し身を浮かせ、膝を前に出す。足先は地面に残す。
    const liftHip=R(2*posture+2*sin(Math.PI*posture));
    for(const i of [-2,2]){
      const x=i+front*R(5*posture),y=R((i/2-2*front)*posture);
      box(x-1,y-6,3,7,ink);box(x,y-5,1,4,bark);
      box(x-1+front,y-1,4,3,ink);box(x+front-1,y,2,1,oak);
      box(x-1,y-4,3,1,bark);dot(x,y-4,gold);
      const hip=-6-liftHip+R(i*posture/2),knee=y-6-R(2*posture);
      line(i,hip,x,knee,ink,4,2);
      line(i,hip+1,x,knee+1,fold,2);
      line(i,hip+1,x,knee+1,cloth);
    }
    g.translate(0,2-liftHip);
    box(-4,-8,9,3,ink);box(-3,-8,7,2,cloth);
    const time=t+who*.7;
    const lift=posture===1?[0,0,1,2,3,3,2,1,0,0,0,0][F(time*5)%12]:0;
    const x=front*((back?9:7)-R(lift/3)),y=-9-lift-(back?2:0);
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
    // 背を向けたときは器、頭と上着、手前の袖と指の順に重ねる。
    if(back&&hasBowl)bowl();
    g.save();g.beginPath();g.rect(-16,-32,32,27);g.clip();g.translate(0,-2);
    const dir=face||(back?(flip?'up-left':'up-right'):(flip?'right':'left'));
    if(nod){
      g.save();g.beginPath();g.rect(-16,-13,32,16);g.clip();People.draw(g,who,time,dir,'seated');g.restore();
      g.save();g.beginPath();g.rect(-16,-31,32,19);g.clip();g.translate(0,nod);
    }
    People.draw(g,who,time,dir,'seated');
    if(nod)g.restore();
    g.restore();
    const wrist=hasBowl?x-front*2:front*R(1+posture*3),cuff=hasBowl?y+2:-7;
    line(front,-11,wrist,cuff-1,ink,4,2);
    line(front,-10,wrist,cuff,fold,2,2);
    line(front,-10,wrist,cuff,cloth,1,2);
    dot(wrist-front,cuff,gold);
    if(!back&&hasBowl)bowl();
    box(wrist,cuff-1,2,2,skin);dot(wrist+1,cuff,bark);
  }
  const cache=new Map();
  // posture は立位 0 から着席 1。dx,dy は席の中心から接近中の足元までの原画上の差。
  function draw(g,k,s=0,r=0,who=null,t=0,posture=1,hasBowl=true,dx=0,dy=0){
    const flip=!!(r%2),back=r>=2;
    const key=k+'/'+s+'/'+r;
    if(!cache.has(key)){
      const image=document.createElement('canvas');
      image.width=48;image.height=40;
      const ctx=image.getContext('2d');ctx.translate(24,28);
      if(k==='log')log(brush(ctx,flip),back);
      else if(k==='logbench')logbench(brush(ctx,flip),back);
      else Furnish.draw(ctx,k,s,flip,0,back);
      let rail;
      if(back&&k!=='log'&&k!=='logbench'){
        rail=image.cloneNode();
        const layer=rail.getContext('2d');layer.translate(24,28);
        Furnish.draw(layer,k,s,flip,0,back,true);
      }
      cache.set(key,{image,rail});
    }
    const {image,rail}=cache.get(key);
    g.drawImage(image,-24,-28);
    if(who==null)return;
    g.save();g.translate(R(dx),R(dy));
    seated(g,brush(g,flip),who,t,flip,back,posture,hasBowl);
    g.restore();
    if(rail)g.drawImage(rail,-24,-28);
  }
  // 椅子を描かず、座った人だけを描く。並んだ席で、椅子・奥の人・手前の人・背もたれを順に重ねるために使う。
  function person(g,r,who,t,hasBowl,face,nod,posture=1){const flip=!!(r%2);seated(g,brush(g,flip),who,t,flip,r>=2,posture,hasBowl,face,nod)}
  return {draw,person}
})();
