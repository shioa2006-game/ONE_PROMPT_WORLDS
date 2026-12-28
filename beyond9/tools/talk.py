# 会話・本・地図・戦いの画面を ふつうの速さで撮る： python tools/talk.py <出力> <幅x高さ> <段の記録> <名前=JSまたは空…> （JSを実行→1秒→撮影）
import sys,os,time,tempfile
from playwright.sync_api import sync_playwright
out,size,n=sys.argv[1:4]; w,h=map(int,size.split('x')); CK=os.path.join(tempfile.gettempdir(),'beyond9_ck')
u='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')).replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':w,'height':h},has_touch=h<520); pg.on('pageerror',lambda e:print('ERR',n,e,(e.stack or '')[:400])); pg.goto(u); time.sleep(.3)
    pg.evaluate("s=>{HV.auto=1;HV.speed=30;HV.S=JSON.parse(s);HV.begin(HV.S)}",open(f'{CK}/{n}.json',encoding='utf-8').read()); time.sleep(1.5); pg.evaluate("()=>{HV.auto=0;HV.speed=1;document.querySelector('#toast').innerHTML=''}")
    pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'bot.js'))
    for a in sys.argv[4:]:
        k,_,js=a.partition('='); k,_,t=k.partition('@')
        if js:
            r=pg.evaluate(js if js.startswith('(') else '()=>{'+js+'}')
            if r is not None: print(k,r)
        time.sleep(float(t or 1)); pg.screenshot(path=f'{out}/{k}.jpg',type='jpeg',quality=82)
    b.close()
