# 全場面で「すべての呪文 × すべての もと × すべての さき」を試し、規則・翻訳・反応の文を検査する
#  python tools/rules_test.py [段階,段階…]    段階：tower fest gorge ruin end（分けて同時に走らせると速い）
import sys, os
sys.path.insert(0,os.path.dirname(__file__)); sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from km import Game
JS="""(PH)=>{
 const bad=[],add=m=>{if(bad.length<25&&!bad.includes(m))bad.push(m)};let n=0,ok=0;const texts=new Set();const ALL=['tika','horma','dorum','riran','sura','kurura','nosta'];
 const qs=[];for(const a of KM.QS){qs.push([a],[a,a]);for(const b of KM.QS)if(a<b)qs.push([a,b]);}
 const bub=KM.ui.bubble;let last=null;KM.ui.bubble=(id,t)=>{last=t;};KM.sfx=null;
 for(const ph of PH)for(const sc of KM.story.PLACES){
  KM.S=KM.newState();KM.fillDrops(KM.S);const f=KM.S.flags;KM.S.phase=ph;KM.S.place=sc;KM.S.words=ALL;f.nostaKnown=ph==='end';if(ph!=='tower')f.kara=1;if(ph==='end')f.karaStar=f.starUp=f.guiDone=1;
  KM.stage.scene=KM.scenes[sc];KM.stage.cur=null;const ids=KM.stage.list().filter(o=>!o.d.ghost).map(o=>o.id);const keep=JSON.stringify(KM.S.d),tot=KM.totalDrops();
  for(const q of qs)for(const v of ['sura','kurura','nosta'])for(const s of ids)for(const d of v==='nosta'?[null]:ids){
   if(s===d)continue;KM.S.d=JSON.parse(keep);n++;const sp={q,v},before={},l0={};for(const i of [s,d])if(i){before[i]=KM.phenomena(i);for(const z of KM.QS)l0[i+z]=KM.lv(i,z);}
   const tr=KM.translate(sp,s,d);if(/undefined|NaN|null/.test(tr))add('訳 '+tr);const r=KM.cast(sp,s,d);
   if(KM.totalDrops()!==tot)add(`しずくの数が変わった ${ph} ${sc} ${s}->${d} ${q}${v}`);
   if(!r.ok){if(!r.why)add('理由なし');last=null;KM.play.fail(r,s,d);if(!last||/undefined|NaN|null/.test(last))add('失敗文 '+r.why+last);continue;}
   ok++;for(const i of KM.QS.map(q2=>[s,d].map(z=>z&&KM.lv(z,q2)>KM.cap(z,q2)&&v==='sura'?z+q2:0)).flat())if(i)add('上限こえ '+i);
   for(const i of [...new Set(r.moves.flatMap(m=>[m.to,m.from]))]){if(!KM.stage.find(i)||i==='gui')continue;const nw=before[i]?KM.play.newly(i,before[i],l0):[],gain=r.moves.some(m=>m.to===i),m=r.moves.find(x=>gain?x.to===i:x.from===i);last=null;KM.play.react(i,nw,m,gain,l0[i+m.q]===0);if(!nw.length&&!last)add(`反応なし ${i}`);if(last){texts.add(last);if(/undefined|NaN|null|\\[object/.test(last))add(`反応の文 ${i} ${nw} ${last}`);}else if(nw.length&&!(KM.things[i].react&&nw.some(p=>typeof KM.things[i].react[p]==='function'||KM.things[i].react[p]===null)))add(`反応の文なし ${i} ${nw}`);}
   const b=KM.returnAll();if(KM.totalDrops()!==tot)add('鈴で数が変わった');if(v==='sura'&&KM.borrowedCount())add('鈴で もどらない '+s+d);
  }
 }
 return {試した組:n,効いた組:ok,反応の文の種類:texts.size,bad};}"""
with sync_playwright() as pw:
    g=Game(pw); PH=sys.argv[1].split(',') if len(sys.argv)>1 else ['tower','fest','gorge','ruin','end']; r=g.ev(JS,PH); print(r); print('errs',g.errs[:3]); g.close(); sys.exit(1 if r['bad'] or g.errs else 0)
