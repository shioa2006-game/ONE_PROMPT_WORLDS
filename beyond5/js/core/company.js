// 開拓団の道具と一頭の馬。客の人数・予約・会計とは切り離す。
const Company=(()=>{
 const {key,I,J,adj,area,road,near}=Ground;
 const kits={
  wood:{title:'大工の道具',who:2,items:['chair','bench','table','fence','sign','guide']},
  garden:{title:'庭のしつらえ',who:3,items:['flower','tree','hedge']},
  goods:{title:'街道の雑貨',who:4,items:['lamp','pot','parasol']},
  cargo:{title:'旅の積み荷',who:2,items:['crate','barrel']}
 };
 const group=Object.fromEntries(Object.entries(kits).flatMap(([id,q])=>q.items.map(k=>[k,id])));
 const available=(s,k)=>!group[k]||s.learned.includes(group[k]);
 function learn(s,id){
  if(!Object.hasOwn(kits,id)||s.learned.includes(id))return false;
  s.learned.push(id);
  const q=kits[id];
  // 入荷は日誌と道具欄に反映。初売上や再訪の吹き出しを奪わない。
  Camp.line(s,q.who,'「'+q.title+'」が使えるようになりました。'+q.items.map(Ground.name).join('・'),true,false);
  return true
 }
 function prepare(s,b,legacy){
  if(legacy&&!Object.hasOwn(s,'learned'))s.learned=Object.keys(kits);
  if(!Array.isArray(s.learned)||!s.learned.every(k=>Object.hasOwn(kits,k)))throw Error('道具の記録を確認してください');
  if(!s.horse){
   const at=[key(25,22),...around(b,b.find('wagon')),key(25,23)].find(a=>b.reach(a));
   s.horse={who:8,id:-1,at,path:[],dir:'right',progress:0,task:'graze',until:s.time+3,round:0,loaded:false}
  }
  const f=s.horse;
  if(f.id!==-1||f.who!==8||!Number.isInteger(f.at)||!b.reach(f.at)||!Array.isArray(f.path)||
    !Number.isSafeInteger(f.round)||typeof f.loaded!=='boolean'||
    !Number.isFinite(f.progress)||f.progress<0||f.progress>=1||!Number.isFinite(f.until)||
    !Object.hasOwn(behaviors,f.task)||!f.path.every((a,i)=>Number.isInteger(a)&&b.reach(a)&&near(a,i?f.path[i-1]:f.at)===1))
   throw Error('マロンの記録を確認してください')
 }
 const behaviors={graze:'草を食べている',drink:'川の水を飲んでいる',rest:'ひと休み',load:'荷を積んでいる',deliver:'荷を下ろしている'};
 const status=f=>!f.path.length?behaviors[f.task]:f.loaded?'荷物を運んでいる':({drink:'川へ水を飲みに',load:'荷馬車へ',rest:'寝床へ'})[f.task]||'散歩中';
 function around(b,p){
  return area(p).flatMap(adj).filter(a=>b.reach(a))
 }
 const banks=[];
 for(let j=0;j<37;j++)for(const i of [Terrain.bank(j)-1,Terrain.bank(j)+3]){
  const a=key(i,j);
  if(!road(a)&&adj(a).some(n=>Terrain.type(I(n),J(n))==='river'))banks.push(a)
 }
 // 建築や取り消しの直後。馬を理由に設営を妨げず、塞がった足元だけを近くの空き地に移す。
 function edited(w,changed){
  const {b,s}=w,f=s.horse;
  if(!b.reach(f.at)){
   const queue=[f.at],seen=new Set(queue);
   for(const a of queue){
    if(b.reach(a)){f.at=a;break}
    for(const n of adj(a))if(!seen.has(n)){seen.add(n);queue.push(n)}
   }
   w.stop(f,'rest',.25)
  }else if(changed||f.path.some(a=>!b.open(a))){
   if(f.path.length&&b.open(f.path[0])){f.path.length=1;f.task='rest';f.until=s.time+.4}
   else w.stop(f,'rest',.25)
  }
  if(!b.find('hitch'))f.loaded=false
 }
 function tick(w,dt){
  const {s,b}=w,f=s.horse;
  if(f.path.length){w.move(f,dt);return}
  if(s.time<f.until)return;
  const post=b.find('hitch'),cart=b.find('wagon');
  if(f.until===0){
   if(f.task==='drink'){
    const water=adj(f.at).find(n=>Terrain.type(I(n),J(n))==='river');
    if(water!=null)f.dir=Ground.pos(water).x<Ground.pos(f.at).x?'left':'right'
   }
   if(f.task==='load')f.loaded=true;
   if(f.task==='deliver'){
    f.loaded=false;f.delivered=true;learn(s,'cargo')
   }
   f.until=s.time+(f.task==='load'?1.4:f.task==='rest'?7:4);
   return
  }
  const h=Camp.hour(s.time),route=b.routes(f.at);
  const pick=(cells,task)=>{
   let best,score=Infinity;
   for(const a of cells){
    if(a<0)continue;
    const cost=route.dist[a]+(road(a)?45:0)+(s.roster.some(g=>g.at===a||g.to===a)?70:0);
    if(cost<score){best=a;score=cost}
   }
   return best!==undefined&&w.go(f,best,task)
  };
  const base=around(b,post||cart);
  if(post&&!f.delivered&&base.length&&pick(f.loaded?base:around(b,cart),f.loaded?'deliver':'load'))return;
  f.loaded=false;
  if(h>=20||h<6){
   if(pick(base,'rest'))return
  }else if(++f.round%3===1){
   if(pick(banks,'drink'))return
  }else{
   const field=base.flatMap(adj).flatMap(adj).filter(a=>near(a,f.at)>1&&!road(a)&&!b.obj(a)&&b.open(a)&&
    adj(a).every(n=>!road(n)&&!b.at.has(n)));
   if(pick(field,'graze'))return
  }
  w.stop(f,'rest',4)
 }
 return {kits,available,learn,prepare,edited,tick,status,around}
})();
