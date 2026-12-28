# 描画の重さ（実GPU）： python tools/perf.py <幅x高さ> <倍率> [段…]   … 3秒ずつ、こまの間隔をはかる
import sys,os,time,tempfile
from playwright.sync_api import sync_playwright
w,h=map(int,sys.argv[1].split('x')); d=float(sys.argv[2]); H=os.path.dirname(os.path.abspath(__file__)); CK=os.path.join(tempfile.gettempdir(),'beyond9_ck'); u='file:///'+os.path.join(H,'..','index.html').replace('\\','/')
J="async()=>{const a=[];let p=performance.now();await new Promise(r=>{const f=t=>{const n=performance.now();a.push(n-p);p=n;if(a.length<180&&a.reduce((x,y)=>x+y,0)<4000)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});a.shift();a.sort((x,y)=>x-y);const c=document.querySelector('#view');return `平均${(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1)}ms 95%${a[Math.floor(a.length*.95)].toFixed(1)}ms 最大${a[a.length-1].toFixed(0)}ms 質${HV.stage.quality} 画布${c.width}x${c.height}`}"
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-gpu-rasterization'])
    for ck in sys.argv[3:] or ['main_l1','main_g1','main_f2','main_i2','main_e2']:
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d); pg=c.new_page(); pg.goto(u); pg.evaluate("s=>{HV.auto=1;HV.speed=30;HV.S=JSON.parse(s);HV.begin(HV.S)}",open(f'{CK}/{ck}.json',encoding='utf-8').read()); time.sleep(1.6); pg.evaluate("()=>{HV.auto=0;HV.speed=1}"); time.sleep(.3)
        print(f'{w}x{h}@{d:g}',ck,pg.evaluate("()=>HV.world.place"),pg.evaluate(J)); c.close()
    b.close()
