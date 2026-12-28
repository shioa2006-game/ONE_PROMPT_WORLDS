# 見せ場を コマ撮り： python tools/film.py <出力> <段の記録> <はじめるJS> <枚数> <間隔秒> [速さ]
import sys,os,time,tempfile
from playwright.sync_api import sync_playwright
out,ck,js,n,iv=sys.argv[1:6]; sp=sys.argv[6] if len(sys.argv)>6 else '1.5'; H=os.path.dirname(os.path.abspath(__file__)); CK=os.path.join(tempfile.gettempdir(),'beyond9_ck'); u='file:///'+os.path.join(H,'..','index.html').replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':1280,'height':720}); pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:400])); pg.goto(u)
    pg.evaluate("s=>{HV.auto=1;HV.autoPick=0;HV.speed=30;HV.S=JSON.parse(s);HV.begin(HV.S)}",open(f'{CK}/{ck}.json',encoding='utf-8').read()); pg.add_script_tag(path=os.path.join(H,'bot.js')); time.sleep(1.4); pg.evaluate("sp=>{HV.speed=sp;HV.auto=0}",float(sp)); pg.evaluate("c=>{BOT.idle().then(()=>eval('(async()=>{'+c+'})()')).catch(e=>console.log(e));0}",js)
    for i in range(int(n)):
        time.sleep(float(iv)); pg.screenshot(path=f'{out}/{ck}_{i:02d}.jpg',type='jpeg',quality=74)
        pg.evaluate("()=>{const o=document.querySelector('.opts [data-i=\"0\"]')||document.querySelector('.learn [data-x]')||document.querySelector('.letter')&&document.querySelector('.sheet [data-x],.sheet .x');if(o){o.click();return}const t=document.querySelector('#talk');if(t&&!t.hidden){t.click();setTimeout(()=>t.click(),60)}}")
    b.close()
