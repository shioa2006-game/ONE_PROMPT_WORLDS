# 画面を撮る： python tools/shot.py <出力フォルダ> <幅x高さ> <JSの式を ; で> … デバッグ用
import sys,os,time
from playwright.sync_api import sync_playwright
out,size=sys.argv[1],sys.argv[2]; w,h=map(int,size.split('x'))
u='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')).replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':w,'height':h})
    pg.on('console',lambda m:print('LOG',m.text) if m.type in('error','warning') else None); pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:600]))
    pg.goto(u); time.sleep(.8); n=0
    for a in sys.argv[3:]:
        if a.startswith('wait'): time.sleep(float(a[4:]))
        elif a.startswith('shot'): pg.screenshot(path=f'{out}/{a[4:]}.jpg',type='jpeg',quality=80)
        elif a.startswith('click'): x,y=a[5:].split(','); pg.mouse.click(float(x),float(y))
        else:
            r=pg.evaluate(a)
            if r is not None: print(r)
    b.close()
