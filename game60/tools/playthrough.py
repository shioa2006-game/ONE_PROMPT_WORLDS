# はじめから おわりまで、実際のマウス操作で通す（ネタバレを含む）
#  python tools/playthrough.py [記録を書き出すフォルダ]
# 途中で再読みこみして「つづきから」も確かめ、各段階の記録を書き出す（routes.py が分岐の確認に使う）
import sys, os, time, json
sys.path.insert(0,os.path.dirname(__file__)); sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from km import Game
out=sys.argv[1] if len(sys.argv)>1 else None
if out: os.makedirs(out,exist_ok=True)
t0=time.time()
with sync_playwright() as pw:
    g=Game(pw)
    def mark(n):
        i=g.info(); print(f"{time.time()-t0:5.1f}s {n:9s} {i['phase']:8s} {i['place']:8s} {i['goal']}"); assert not g.errs,g.errs[:3]
        if out: open(f'{out}/{n}.json','w',encoding='utf-8').write(g.state())
    try:
        g.title('はじめから'); mark('gate0'); g.tap('gal'); g.tap('corne'); g.tap('crate'); g.act(); mark('hall0'); g.tap('eternal'); g.tap('portrait'); g.act(); mark('lesson1')
        S='tika sura'; assert g.cast(S,'lamp','flower2'); print('   訳:',g.tr); g.cast(S,'lamp','cfrog'); g.cast(S,'flower2','noe'); g.cast(S,'flower1','corne'); g.tap('cup'); mark('lesson1b'); g.bell(); mark('tower'); g.go('tower'); mark('towerdark'); g.go('class')
        g.cast(S,'lamp','noe'); g.go('tower'); g.cast(S,'noe','kara'); assert g.F('kara'); g.cast(S,'kara','globe'); mark('heat'); g.go('court'); g.tap('fountain'); g.go('kitchen'); mark('heat2'); assert g.cast('horma sura','oven','kara'); mark('heat3'); g.go('lake'); mark('mud')
        # 再読みこみ
        g.pg.reload(); g.pg.wait_for_function('KM.ui&&KM.ui.onTitle'); g.ev('()=>{KM.fast=true;KM.opts.fastText=true}'); g.title('つづきから'); mark('resume'); assert g.info()['place']=='lake'
        g.cast('dorum sura','don','boat'); g.cast('dorum sura','don','nushi'); mark('fest'); g.go('town'); mark('fest2'); R='riran sura'; g.cast(R,'corne','pump'); g.cast(R,'don','doll'); g.cast(R,'cat','bell'); mark('gorge'); g.go('gorge'); mark('gorge2')
        g.cast(R,'fall','sdoor'); assert g.F('doorOpen'); g.cast('horma sura','fall','grock'); g.cast('dorum sura','don','grock'); assert g.F('crossed'); mark('crossed'); g.act(); mark('ruin')
        g.cast(S,'rshroomA','sconce'); g.pg.wait_for_function("KM.things.mural.pickable()",timeout=8000); g.cast(S,'rshroomB','mural'); assert g.F('mural'); mark('mural'); assert g.cast('tika nosta','gui'); mark('nosta'); g.cast('dorum riran nosta','gui'); mark('light'); g.go('hall'); g.cast('tika nosta','eternal'); mark('sky'); r=g.cast('horma sura','noe','kara'); assert g.pg.query_selector('#end'); print('   記録:',g.pg.inner_text('#end .rec').replace('\n',' ')); g.pg.click('#end >> text=学校を 見てまわる'); g.idle(); mark('end')
        print('OK',round(time.time()-t0,1),'秒', 'casts',g.ev('()=>KM.S.casts'),'found',g.ev('()=>Object.keys(KM.S.found).length'))
    except Exception as e:
        print('NG',repr(e)[:900]); print(g.errs[:4]); print(g.info()); g.shot((out or '.')+'/ng.png')
    g.close()
