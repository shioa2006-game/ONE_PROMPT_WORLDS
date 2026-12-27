# じっけん記録の20種が、本編と同じ判定（KM.play.newly）で すべて起こせるかを確かめ、短い手順をひとつずつ出す（ネタバレ）
#  python tools/records.py
import sys, os
sys.path.insert(0,os.path.dirname(__file__)); sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from km import Game
JS="""()=>{const out={};
 for(const [ph,words] of [['fest',['tika','horma','dorum','riran','sura']],['end',KM.WORD_ORDER]]){
  const best={};
  for(const sc of KM.story.PLACES){
   KM.S=KM.newState();KM.fillDrops(KM.S);const S=KM.S,f=S.flags;S.phase=ph;S.place=sc;S.words=words;f.kara=1;if(ph==='end')f.nostaKnown=f.karaStar=f.starUp=f.guiDone=1;if(!KM.story.open(sc))continue;
   KM.stage.scene=KM.scenes[sc];KM.stage.cur=null;const ids=KM.stage.list().filter(o=>!o.d.ghost).map(o=>o.id),keep=JSON.stringify(S.d);
   let seed=7;const R=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return Math.floor(seed/65536)%n};
   for(let t=0;t<2500;t++){S.d=JSON.parse(keep);const path=[];
    for(let k=0;k<5;k++){const a=ids[R(ids.length)],b=ids[R(ids.length)],q=KM.QS[R(4)],two=R(3)===0;if(a===b)continue;const l0={},was={};for(const i of [a,b]){was[i]=KM.phenomena(i);for(const z of KM.QS)l0[i+z]=KM.lv(i,z)}
     const r=KM.cast({q:two?[q,q]:[q],v:'sura'},a,b);if(!r.ok)continue;path.push(`${KM.Q[q].name}${two?'×2':''} ${KM.nm(a)}→${KM.nm(b)}`);
     for(const i of [a,b])for(const p of KM.play.newly(i,was[i],l0))if(!best[p]||best[p].length>path.length)best[p]=path.slice();}}
  }
  out[ph]={数:Object.keys(best).length,ない:KM.PHENO_ORDER.filter(p=>!best[p]),手順:KM.PHENO_ORDER.filter(p=>best[p]).map(p=>KM.PHENO[p][0]+'：'+best[p].join(' ／ '))};
 }return out}"""
with sync_playwright() as pw:
    g=Game(pw); r=g.ev(JS)
    for k,v in r.items(): print(k,v['数'],'種　起こせないもの',v['ない'] or 'なし')
    print(*r['end']['手順'],sep='\n'); print('errs',g.errs[:3]); g.close(); sys.exit(1 if any(v['ない'] for v in r.values()) or g.errs else 0)
