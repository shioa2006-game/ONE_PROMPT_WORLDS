# 実際の画面（GPU）での描画の間隔。画面の外に小さく窓を出して数秒はかる。
import sys
from playwright.sync_api import sync_playwright
from common import URL
with sync_playwright() as q:
    b = q.chromium.launch(channel='msedge', headless=False, args=['--window-position=-2600,0', '--window-size=1940,1180', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=CalculateNativeWinOcclusion'])
    p = b.new_page(viewport={'width': 1920, 'height': 1080}); p.goto(URL); p.wait_for_timeout(400)
    for sc, ph, line in [('s1', 0, ''), ('s2', 0, 'mur ra luk'), ('s5', 2, 'ra mur'), ('field', 0, 'ra luk')]:
        p.evaluate("([s,h])=>{G.noSave=true;G.seen.letter=1;G.opt.mute=true;G.known=Object.keys(Lang.WORDS);G.start(s,h);G.speed=6}", [sc, ph]); p.wait_for_function('G.control', timeout=30000); p.evaluate('G.speed=1')
        r = p.evaluate('''async line=>{if(line)G.speak(line.split(' '));let up=0,re=0,n=0;const L=[];await new Promise(ok=>{let l=0;const f=t=>{if(l)L.push(t-l);l=t;if(L.length>240)ok();else requestAnimationFrame(f);};requestAnimationFrame(f);});L.sort((a,b)=>a-b);const t0=performance.now();for(let i=0;i<20;i++)G.step(1);return {median:L[L.length>>1],p95:L[(L.length*.95)|0],max:L[L.length-1],cpu:(performance.now()-t0)/20};}''', line)
        print(sc, ph, line, '間隔(ms) 中央値%.1f 95%%点%.1f 最大%.1f  1コマの計算%.1fms' % (r['median'], r['p95'], r['max'], r['cpu']))
    b.close()
