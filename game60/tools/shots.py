# 全場面・時間帯の画面を撮る： python tools/shots.py <出力先フォルダ> [幅 高さ] [場面,場面…]
# 場面を分けて いくつか同時に走らせると速い（例：gate,hall,class,court ／ tower,kitchen,lake,town ／ gorge,ruin,sky,home,voyage）
import sys, os
from playwright.sync_api import sync_playwright
out=sys.argv[1]; w=int(sys.argv[2]) if len(sys.argv)>2 else 1280; h=int(sys.argv[3]) if len(sys.argv)>3 else 720
only=sys.argv[4].split(',') if len(sys.argv)>4 else None
os.makedirs(out,exist_ok=True)
page_url='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')).replace('\\','/')
cur=['title']
LIST=[('gate','gate0'),('hall','hall0'),('class','lesson1'),('gate','tower'),('hall','tower'),('court','tower'),('tower','tower'),('kitchen','heat'),('lake','mud'),('town','fest'),('gorge','gorge'),('ruin','ruin'),('court','light'),('hall','light'),('sky','light'),('gate','end'),('court','end'),('town','end'),('tower','end'),('home','gate0'),('voyage','gate0')]
W={'gate0':[],'hall0':[],'lesson1':['tika','sura'],'tower':['tika','sura'],'heat':['tika','sura','horma'],'mud':['tika','sura','horma','dorum']}
ALL=['tika','sura','horma','dorum','riran']
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge'); pg=b.new_page(viewport={'width':w,'height':h})
    seen=set(); pg.on('pageerror',lambda e:(str(e) in seen) or (seen.add(str(e)),print('ERR',cur[0],e,(e.stack or '')[:400]))); pg.on('console',lambda m:print('LOG',m.text) if m.type=='error' else None)
    pg.goto(page_url); pg.wait_for_timeout(900); pg.screenshot(path=f'{out}/title.png')
    pg.evaluate("()=>{KM.noSave=true;document.getElementById('title').remove();KM.ui.onTitle=false;}")
    for sc,ph in LIST:
        if only and sc not in only: continue
        cur[0]=sc+'_'+ph
        words=W.get(ph,ALL+(['nosta'] if ph in('ruin','light','end') else []))
        fl={'gorge':1}
        pg.evaluate("""([sc,ph,words])=>{const S=KM.S=KM.newState();KM.fillDrops(S);S.phase=ph;S.place=sc;S.words=words;const f=S.flags;f.mapUsed=1;const from=p=>KM.ph(ph)>=KM.ph(p);
          if(words.length)f.flower2=1; if(from('tower'))f.bellGot=f.l1done=1; if(ph==='tower')f.towerLit=0; if(from('heat'))f.kara=f.globe=f.towerLit=1; if(from('mud'))f.karaWarm=1; if(from('fest'))f.donFree=f.mudSeen=f.mudDone=1; if(from('gorge'))f.concert=f.lightsOut=f.karaGone=1; if(from('light')){delete f.karaGone;f.guiDone=f.lightsBack=f.nostaKnown=1;} if(ph==='end')f.karaStar=f.starUp=1;
          if(ph==='end')S.gift={q:'H',from:'noe'}; KM.busy=false; KM.stage.A={}; KM.stage.dirty(); KM.ui.clearBubbles(); KM.stage.show(sc,{cut:1}); KM.ui.layout();}""",[sc,ph,words])
        pg.wait_for_timeout(650); pg.screenshot(path=f'{out}/{sc}_{ph}.png')
    b.close()
