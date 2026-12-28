# 段の記録（play.py が のこしたもの）から ふつうの速さで開いて撮る： python tools/view.py <出力> <幅x高さ> 道すじ_段[@待ち秒] …
import sys,os,time,tempfile
from playwright.sync_api import sync_playwright
out,size=sys.argv[1],sys.argv[2]; w,h=map(int,size.split('x')); CK=os.path.join(tempfile.gettempdir(),'beyond9_ck')
u='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')).replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    for a in sys.argv[3:]:
        n,_,t=a.partition('@'); n,_,js=n.partition('#'); pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
        pg.on('pageerror',lambda e:print('ERR',n,e,(e.stack or '')[:400])); pg.goto(u); time.sleep(.3)
        pg.evaluate("s=>{HV.auto=1;HV.speed=30;HV.S=JSON.parse(s);HV.begin(HV.S)}",open(f'{CK}/{n}.json',encoding='utf-8').read()); time.sleep(1.6)
        pg.evaluate("()=>{HV.auto=0;HV.speed=1}"); time.sleep(float(t or 1)); pg.screenshot(path=f'{out}/v_{n}.jpg',type='jpeg',quality=82); pg.close()
    b.close()
