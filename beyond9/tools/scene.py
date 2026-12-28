# 場面の背景だけを撮る： python tools/scene.py <出力フォルダ> 場面名,場面名 [ものも出すなら 1]
import sys,os
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
out,names=sys.argv[1],sys.argv[2].split(',')
u='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'sheet.html')).replace('\\','/')
JS="n=>{const k=document.getElementById('k'),s=HV.scenes[n];k.width=1600;k.height=900;k.style.width='1600px';const c=k.getContext('2d');const t0=performance.now();s.back(c);s.mid(c);s.anim&&s.anim(c,1);s.front&&s.front(c);HV.kit.vig(c,'#1a1030',.25);return Math.round(performance.now()-t0)}"
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge'); pg=b.new_page(viewport={'width':1600,'height':900}); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto(u)
    for n in names:
        print(n,pg.evaluate(JS,n),'ms'); pg.locator('#k').screenshot(path=f'{out}/s_{n}.jpg',type='jpeg',quality=80)
    b.close()
