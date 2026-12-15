// 開拓。自然の木・岩・野花への指示と、仲間の作業。採取の結果は取り消し履歴に入れない。
const Wilds=(()=>{
 const {key,I,J,adj,area,near}=Ground;
 // who は作業に向かう順。バルドとシオンが伐採と採石、エルナとシオンが野花を摘む。
 const kinds={
  tree:{label:'木',verb:'伐る',task:'fell',act:'chop',time:5,gain:{timber:3,sapling:1},who:[2,0]},
  rock:{label:'岩',verb:'割る',task:'quarry',act:'mine',time:4,gain:{stone:3},who:[2,0]},
  bloom:{label:'野花',verb:'摘む',task:'pick',act:'gather',time:2,gain:{bloom:2},who:[1,0]}
 };
 const tasks=Object.values(kinds).map(q=>q.task);
 const regrow=192;
 const wild=p=>!!p&&(p.k==='tree'||p.k==='rock')&&!p.use&&!p.kit&&!p.paid;
 const patches=new Map(Ground.wildflowers.map(p=>[p.id,p]));
 const patchAt=new Map(Ground.wildflowers.map(p=>[key(p.i,p.j),p]));
 const kindOf=x=>x.k==='tree'||x.k==='rock'?x.k:'bloom';
 // 摘んだ野花は二日で咲き戻る。小道や建物の下の野花は摘めない。
 const blooming=(s,b,p)=>!(s.picked[p.id]>s.time)&&!b.obj(key(p.i,p.j));
 function bloomAt(w,a){
  const p=patchAt.get(a);
  return p&&blooming(w.s,w.b,p)?p:null
 }
 function target(w,m){
  if(m.kind==='bloom'){const p=patches.get(m.id);return p&&blooming(w.s,w.b,p)?p:null}
  const p=w.b.objects.get(m.id);
  return wild(p)&&p.k===m.kind?p:null
 }
 const marked=(s,x)=>s.marks.find(m=>m.id===x.id&&m.kind===kindOf(x));
 function mark(w,x,on=true){
  const s=w.s,kind=kindOf(x),m=marked(s,x);
  if(kind!=='bloom'&&!wild(x))return '植えた木は撤去で苗木に戻せます';
  if(kind==='bloom'&&!blooming(s,w.b,x))return 'まだ咲いていません';
  if(on){if(!m)s.marks.push({id:x.id,kind});return ''}
  if(m)drop(w,m);
  return ''
 }
 function drop(w,m){
  const s=w.s;
  s.marks=s.marks.filter(z=>z!==m);
  for(const f of s.roster)if(f.mark===m.id&&f.markKind===m.kind){
   f.mark=0;f.markKind=null;
   if(f.path.length&&f.progress>0)w.go(f,f.path[0],'idle');else w.stop(f,'idle',.2)
  }
 }
 // 範囲指定。kinds の中の対象だけを指示・解除する。
 function region(w,i0,j0,i1,j1,filter,on=true){
  const s=w.s,b=w.b,[a,c]=[Math.min(i0,i1),Math.max(i0,i1)],[d,e]=[Math.min(j0,j1),Math.max(j0,j1)];
  const inside=(i,j)=>i>=a&&i<=c&&j>=d&&j<=e;
  let n=0;
  const list=[...b.list().filter(p=>wild(p)&&filter.includes(p.k)&&area(p).some(v=>inside(I(v),J(v)))),
   ...(filter.includes('bloom')?Ground.wildflowers.filter(p=>inside(p.i,p.j)&&blooming(s,b,p)):[])];
  for(const x of list){
   const had=!!marked(s,x);
   if(on!==had&&!mark(w,x,on))n++
  }
  return n
 }
 // 作業する場所。木や岩は隣のマス、野花はそのマスか隣。
 function spots(w,x){
  const b=w.b,cells=kindOf(x)==='bloom'?[key(x.i,x.j),...adj(key(x.i,x.j))]:area(x).flatMap(adj).filter(a=>!area(x).includes(a));
  return [...new Set(cells)].filter(a=>a>=0&&b.reach(a)&&!Ground.road(a))
 }
 function claimed(w,f,m){return w.s.roster.some(z=>z!==f&&z.mark===m.id&&z.markKind===m.kind)}
 // 手の空いた仲間に一番近い指示を渡す。
 function assign(w,f){
  const s=w.s;
  if(!s.marks.length)return null;
  const route=w.b.routes(f.at);
  let best=null,score=Infinity;
  for(const m of s.marks){
   const q=kinds[m.kind];
   if(!q.who.includes(f.who)||claimed(w,f,m))continue;
   const x=target(w,m);
   if(!x){continue}
   for(const a of spots(w,x)){
    const d=route.dist[a]+(q.who[0]===f.who?0:30);
    if(d<score){score=d;best={m,a,x}}
   }
  }
  if(!best||!w.go(f,best.a,'errand'))return null;
  f.job=kinds[best.m.kind].task;f.mark=best.m.id;f.markKind=best.m.kind;
  return best
 }
 // 着いたら道具を振る。対象が消えていたら手を止める。
 function begin(w,f){
  const m=w.s.marks.find(z=>z.id===f.mark&&z.kind===f.markKind),x=m&&target(w,m);
  if(!x){f.mark=0;f.markKind=null;return false}
  const q=kinds[m.kind];
  w.stop(f,q.task,q.time+(f.who===2&&m.kind!=='bloom'?-1:0),q.act);
  const p=Ground.point(x.i+((x.w||1)-1)/2,x.j+((x.h||1)-1)/2),here=Ground.pos(f.at);
  f.dir=p.x<here.x?'left':'right';
  return true
 }
 function finish(w,f){
  const s=w.s,m=s.marks.find(z=>z.id===f.mark&&z.kind===f.markKind),x=m&&target(w,m);
  f.mark=0;f.markKind=null;
  if(!x)return null;
  const q=kinds[m.kind],gain={...q.gain};
  s.marks=s.marks.filter(z=>z!==m);
  for(const [g,n] of Object.entries(gain))s.stock[g]+=n;
  const at=kindOf(x)==='bloom'?Ground.point(x.i,x.j):{x:x.x,y:x.y};
  if(m.kind==='bloom'){s.picked[x.id]=s.time+regrow;s.stats.picked++}
  else{
   w.b.take(x);
   if(m.kind==='tree')s.stats.felled++;else s.stats.quarried++;
   if(m.kind==='tree')s.stumps.push({i:x.i,j:x.j,until:s.time+144})
  }
  w.fx('gain',{x:at.x,y:at.y,gain,who:f.who});
  if(s.stats.felled===1&&m.kind==='tree')Camp.line(s,f.who,f.who===2?'倒れるぞぉ！　……よし、いい原木だ。':'倒れるよー！　……ふう、最初の一本だ。');
  return gain
 }
 // 切り株は地表の絵だけ。数日で草に戻る。
 function tidy(s){
  s.stumps=s.stumps.filter(z=>z.until>s.time);
  for(const [id,t] of Object.entries(s.picked))if(t<=s.time)delete s.picked[id]
 }
 // 保存した指示から消えた対象を外す。
 function sanitize(w){
  const s=w.s;
  s.stumps??=[];
  s.marks=s.marks.filter(m=>kinds[m.kind]&&Number.isSafeInteger(m.id)&&target(w,m));
 }
 const yieldText=kind=>Object.entries(kinds[kind].gain).map(([g,n])=>Craft.names[g]+n).join('・');
 return {kinds,tasks,wild,patches,patchAt,bloomAt,blooming,kindOf,target,marked,mark,drop,region,spots,assign,begin,finish,tidy,sanitize,yieldText,regrow}
})();
