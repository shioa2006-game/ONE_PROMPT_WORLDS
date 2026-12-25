// Node で全盤面を検査する。 --routes は操作テスト入力用の解法を出す。
const N=require('../js/net.js'), levels=require('../js/levels.js');
const assert=require('node:assert/strict');
if(process.argv.includes('--routes')){
  console.log(JSON.stringify(levels.map(l=>({
    w:l.w,h:l.s.length/l.w,steps:N.solve(l.s,l.w).map(m=>[m.a,m.b]),
    chain:N.solve(l.s,l.w).map(m=>m.cells.reduce((d,c)=>Math.max(d,c.depth),0))
  }))));
  process.exit();
}
let states=0,stuck=0,won=0,edges=0,stars=0,casts=0;
const species=new Set();
for(let l of levels){
  const memo=new Map();
  function shortest(s){
    if(memo.has(s))return memo.get(s);
    states++;
    let v=Infinity;
    if(!N.count(s)){won++;v=0}
    else for(let m of N.actions(s,l.w,true)){
      edges++;
      assert.equal(N.cast(s,l.w,m.b,m.a).next,m.next);
      assert.equal(N.count(m.next)+m.stars,N.count(s));
      v=Math.min(v,1+shortest(m.next));
    }
    if(v===Infinity)stuck++;
    memo.set(s,v);
    const ans=N.solve(s,l.w);
    assert.equal(ans?.length??Infinity,v);
    return v;
  }
  function trace(s){
    for(const m of N.solve(s,l.w)){
      for(const {i} of m.cells)if(/[a-f]/.test(s[i]))species.add(l.ids[s.charCodeAt(i)-97]);
      s=m.next;
    }
  }
  assert.equal(shortest(l.s),l.par);
  stars+=N.count(l.s);casts+=l.par;
  trace(l.s);
}
console.log({states,stuck,won,edges,stars,casts,species:species.size});
assert.equal(species.size,15);

// 盤面で予告の星が多い網を優先。詰み表示でだけ元へ戻し、同点は左上から。
function greedy(l){
  let moves=0,undos=0;
  function search(s){
    if(!N.count(s))return true;
    const plan=N.actions(s,l.w,true).sort((a,b)=>
      b.stars-a.stars||b.opened-a.opened||b.waves.length-a.waves.length||b.caught-a.caught);
    for(const m of plan){
      moves++;
      if(N.solve(m.next,l.w)&&search(m.next))return true;
      undos++;
    }
    return false;
  }
  assert(search(l.s));
  return {moves,undos};
}
const results=levels.map(greedy);
console.log('星の多い順',results.reduce((n,m)=>n+m.moves,0),'投',
  results.reduce((n,m)=>n+m.undos,0),'回戻す');
console.log('各面で戻す回数',results.map(r=>r.undos).join(','));
for(const [k,moves] of [[15,[[0,4],[6,38]]],[18,[[7,13],[0,10]]],[23,[[0,15],[8,12]]]]){
  const {s,w}=levels[k-1];
  for(const [a,b] of moves){
    const m=N.cast(s,w,a,b);
    console.log(k,'面',a,b,'星',m.stars,'貝',m.opened,'波',m.waves.length,
      '最少残り投数',N.solve(m.next,w)?.length??'詰み');
  }
}
