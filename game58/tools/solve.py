# 文の網羅：各場面の「操作できるようになった瞬間」の世界を本体から取り出し、
# そのとき知っていることばだけで作れる短い文（ラの前0〜2語・後ろ1語、それぞれヌ付きも）を全部ためす。
#   python tools/solve.py 0 2   … 並列用（3つに分けたうちの0番目、など： 番号 分割数）
import sys, json
from common import Game, kana
part, parts = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, 1)
W1 = 'bo tam gat ra tio'.split(); W2 = W1 + ['mur']; W3 = W2 + ['luk', 'nu']; W4 = W3 + ['lil']; W5 = W4 + ['hol', 'io']; W6 = W5 + ['yom', 'pin']
CASES = [
 ('s1', 0, W1, "World.reach(w)>575", '大岩'), ('s1b', 0, W2, "World.reach(w)>1200", '羊'),
 ('s2', 0, W3, "World.reach(w)>1200&&!(World.lit(w,1015,454,-10)&&!get('granny').a.stone)", '夜の森（おばあさんを起こさない）'),
 ('s3', 0, W4, "World.reach(w)>1200", '川'), ('s4', 0, W5, "World.reach(w)>1200", '崖'),
 ('s5', 0, W6, None, 'パンと鐘'), ('s5', 1, W6, None, '木とかかし'), ('s5', 2, W6, None, '月'),
 ('s6', 0, W6, "World.peakFree(w)", '岩山'), ('s7', 0, W6, "get('giant').size===0||get('me').size>0", 'さそい'),
]
JS = r'''([words,goal,ph])=>{
  const conds=words.filter(x=>x!=='ra'&&x!=='nu'),neg=words.includes('nu'),lits=[];conds.forEach(c=>{lits.push([c]);if(neg)lits.push(['nu',c]);});
  const nps=[[]];lits.forEach((a,i)=>{nps.push(a);lits.forEach((b,j)=>{if(j>i&&a[a.length-1]!==b[b.length-1])nps.push(a.concat(b));});});
  const base=JSON.stringify(G.w,(k,v)=>k==='vis'?undefined:v),clone=()=>JSON.parse(base);
  const wt=G.wishes.map(q=>q.id),real=G.w,out={n:0,act:0,none:0,ok:[],wish:{}},sig=new Set();wt.forEach(k=>out.wish[k]=[]);
  for(const np of nps)for(const p of lits){const t=np.concat('ra',p),w=clone(),get=id=>w.ents.find(e=>e.id===id);out.n++;const r=World.run(w,t,'me',Lang);if(r.kind==='none'){out.none++;continue;}
    if(r.changes&&r.changes.some(c=>c.changed)){out.act++;sig.add(JSON.stringify(r.changes.filter(c=>c.changed).map(c=>[c.id,c.after])));}
    if(goal){if(eval(goal))out.ok.push(t.join(' '));}
    else{G.w=w;const ok=G.wishes.map(q=>q.test());G.w=real;ok.forEach((b,i)=>{if(b)out.wish[wt[i]].push(t.join(' '));});if(ok.every(b=>b))out.ok.push(t.join(' '));}}
  out.sig=sig.size;return out;}'''
g = Game()
for i, (sc, ph, words, goal, name) in enumerate(CASES):
    if i % parts != part: continue
    g.js("([s,p])=>{G.noSave=true;G.seen.letter=1;G.known=['bo'];G.start(s,p);}", ['s1' if sc == 's1b' else sc, ph]); g.ready(60)
    if sc == 's1b': g.js("G.speak(['gat','ra','tio'])"); g.until('G.timers.b', 40); g.ready()
    r = g.js(JS, [words, goal, ph]); sh = lambda L, n=10: ' / '.join(kana(x) for x in sorted(L, key=lambda x: len(x.split()))[:n])
    print(f"■ {sc}-{ph} {name}：ことば{len(words)}  文{r['n']}  なにか変わる{r['act']}（結果の種類{r['sig']}）  該当なし{r['none']}  一文でめあて達成{len(r['ok'])}")
    print('   ', sh(r['ok']))
    for k, v in r['wish'].items(): print(f'    [{k}] {len(v)}とおり：', sh(v))
print('JSエラー', g.errors); g.close()
