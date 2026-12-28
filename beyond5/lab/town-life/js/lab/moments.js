/* 確かめたい場面へ、すぐに移るための一覧。
   どれも、ふつうに計算を進めた街の中から、その様子になった最初の瞬間をさがして映す。人を決まった場所へ置くことはしない。
   ただ一つ sample だけは、絵を見比べるために人を並べた場面で、画面にもそう書く。

   from 日と時刻　set さがす前に遊ぶ人として行う建築　want その様子になったか（映す物を返す）　look 映し方 */
const Moments=(()=>{
 'use strict';
 const using=(t,p)=>p.pos==='sit'&&p.mode==='use',benches=(t,k='bench')=>t.board.list().filter(o=>o.k===k);
 const on=(t,o)=>t.people.filter(p=>p.on===o.id&&using(t,p)),lit=t=>t.hour>8&&t.hour<16.4;
 // 始まったばかりで、しばらく続く場面だけを選ぶ。開いてすぐに終わらないように。
 const stays=(t,l,min=14)=>l.every(p=>p.until-t.t>min*Clock.MIN);
 const wet=(t,o)=>Places.of(t.board).spots.get(o.id+'b')?.m.water>.5;
 const RIVER={what:'bench',i:16,j:13,f:2};
 const LIST=[
  {k:'solo',name:'一人掛けのベンチで休む',note:'川辺に一人掛けを一つ置いたあと、住民が自分で選んで座ったところ',from:[3,8],view:2,zoom:3,
   set:t=>t.do({k:'put',...RIVER,what:'bench1'}),want:t=>lit(t)&&benches(t,'bench1').find(o=>on(t,o).some(p=>p.kind==='home'&&stays(t,[p])))},
  {k:'duo',name:'二人掛けを一人で使う',note:'同じ場所の二人掛けに、一人だけが座っているところ',from:[3,8],view:2,zoom:3,
   set:t=>t.do({k:'put',...RIVER}),want:t=>{const o=t.board.obj(16,13),l=lit(t)&&o?on(t,o):[];return l.length===1&&l[0].kind==='home'&&stays(t,l)&&t.taken(o.id+'b')+t.taken(o.id+'b1')===1&&o}},
  {k:'pair',name:'二人が並んで座る',note:'水辺で、話さずに並んで過ごしているところ',from:[2,9],zoom:3,front:[1,0],
   want:t=>lit(t)&&benches(t).find(o=>{const l=on(t,o);return l.length===2&&wet(t,o)&&!l[0].chat&&l.some(p=>p.kind==='home')&&stays(t,l)})},
  {k:'talk',name:'二人が話している',note:'並んで座った二人の会話が始まったところ',from:[2,9],zoom:3,front:[1,0],
   want:t=>lit(t)&&benches(t).find(o=>{const l=on(t,o);return l.length===2&&Folk.chatting(t,l[0])&&l.some(p=>p.kind==='home')&&stays(t,l,12)&&l[0].chat.l.some(([a,b])=>t.t>=a&&b-t.t>11*Clock.MIN)})},
  {k:'back',name:'並んだ二人の後ろ姿',note:'背もたれ越しに見る、並んだ二人',from:[2,9],zoom:3,front:[2,3],
   want:t=>lit(t)&&benches(t).find(o=>{const l=on(t,o);return l.length===2&&stays(t,l)})},
  {k:'river',name:'川辺の休憩場所',note:'川沿いのベンチに、人が来ているところ',from:[2,14],zoom:3,front:[0,1],
   want:t=>t.hour>14&&t.hour<16.4&&benches(t).find(o=>{return wet(t,o)&&o.j<36&&on(t,o).length&&stays(t,on(t,o))})},
  {k:'terrace',name:'食堂の屋外席',note:'昼食どきの、食堂のまわり',from:[2,11.5],zoom:3,
   want:t=>{const o=t.board.list().find(o=>o.k==='diner'),P=Places.of(t.board);return P.eat.filter(s=>s.by===o.id&&s.use==='sit'&&t.people.some(p=>p.book===s.key&&using(t,p))).length>=4&&o},at:[18.5,28]},
  {k:'dusk',name:'夕方の街',note:'仕事を終えた人が、街へ出てくる時間',from:[3,17.4],zoom:2,want:()=>true,at:[29,28]},
  {k:'council',name:'開拓会議',note:'会議が始まったところ。時計は止まり、歩いていた人はそれぞれの行き先へ着く',town:'camp',from:[2,20],zoom:3,want:t=>t.council.phase==='meeting'&&t.board.objects.get(t.council.place)},
  {k:'lord',name:'領主の時間',note:'会議を終え、三人が帰ったあと。何分ここにいても、明日の街は変わらない',from:[3,20],zoom:2,
   want:t=>{if(t.council.phase==='meeting')t.do({k:'adjourn'});return t.council.phase==='lord'&&t.people.find(p=>p.hero===0)}},
  {k:'asleep',name:'就寝後の街',note:'夜ふけ。夜警だけが歩いている',from:[2,23.6],zoom:2,auto:true,want:()=>true,at:[29,26]}
 ];
 const of=k=>LIST.find(e=>e.k===k);
 // 場面をさがす。見つからなければ null（検査で、すべて見つかることを確かめている）。
 function seek(e,seed=1){
  const t=Scenes.town(e.town||'life',64,{seed,day:e.from[0],hour:e.from[1],auto:{council:true,sleep:true}});
  if(!e.auto)Object.assign(t.auto,{council:false,sleep:false});
  e.set?.(t);
  for(let n=0;n<48000;n++){const o=e.want(t);if(o)return {t,o:typeof o==='object'?o:null};if(t.still){if(e.k==='council'||e.k==='lord')return null;t.do({k:'adjourn'});t.do({k:'sleep'})}t.step()}
  return null
 }
 /* 絵の見本。向き4つ × 座り方5つ（空席・一人（奥）・一人（手前）・二人・会話中）。
    人を直接ここへ座らせた、描画の確認だけのための街。自然に起きた場面ではない。 */
 function sample(){
  const t=new Town(new Board(64),{seed:1}),b=t.board,N=[[],[0],[1],[0,1],[0,1]];t.guests=0;
  for(let f=0;f<4;f++)N.forEach((l,n)=>{
   const o=b.shape('bench',20+n*4,4+f*4,f,f%3);b.put(o);
   const who=l.map(s=>{const p=Folk.make(t,{name:Roster.CAST[(f*10+n*3+s)%36][0],look:8+(f*10+n*3+s*5)%36,job:'hand',likes:['talk','water']});
    Object.assign(p,{pos:'sit',on:o.id,seat:s,mode:'use',a:Board.key(...b.front(o,s)),stood:Places.stand(o),dir:f,until:1e9,plan:{k:'rest',key:Places.seatKey(o.id,s),o:o.id,use:'sit',seat:s,a:Board.key(...b.front(o,s)),dur:1e9,why:[]}});t.book(p,p.plan.key);return p});
   if(n===4){const l=[[0,1e9]];who[0].chat={v:who[1].id,l};who[1].chat={v:who[0].id,l}}
  });
  // 計算を進めないまま、しぐさだけを動かす。
  b.version++;t.seen=b.version;t.t=Clock.at(1,12);t.council.phase='lord';t.auto={council:false,sleep:false};t.sample=true;return t
 }
 return {LIST,of,seek,sample}
})();
