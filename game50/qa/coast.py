# 配信確認と鑑賞モード。ゲーム外から時刻や状態を書き換えない。
import http.server, threading, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
dest=root/'qa'/'shots'
dest.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    print('Chrome',b.version,flush=True)
    q=b.new_page(viewport={'width':1366,'height':768})
    errs=[]
    q.on('pageerror',lambda e:errs.append(str(e)))
    q.goto('http://127.0.0.1:%d/index.html'%server.server_port)
    key=q.keyboard.press
    click=q.mouse.click
    text=lambda s:q.get_by_text(s,exact=True).filter(visible=True).last.click()
    wait=q.wait_for_timeout
    def shot(k):
        wait(430)
        q.screenshot(path=str(dest/(k+'.png')))
        print(k,errs,flush=True)
        assert not errs
    text('町をつくる')
    key('Space')
    text('階段')
    for xy in [(720,522),(720,316),(1205,314),(1205,525)]:click(*xy)
    key('Escape')
    for name,x,y in [('魚市場',833,565),('鍛冶場',831,351),('織物工房',597,344),('干し場',834,138),('風車小屋',353,532),('パン屋',1083,324),('酒場',1090,554)]:
        text(name)
        click(x,y)
        key('Escape')
    key('f')
    key('f')
    q.mouse.move(42,357)
    wait(5700)
    key('Tab')
    q.set_viewport_size({'width':1540,'height':856})
    shot('coast')
    key('Tab')
    q.locator('#date').get_by_text('20時 ・ 夜',exact=True).wait_for(timeout=50000)
    key('f')
    key('Tab')
    shot('nightcoast')
    key('Tab')
    q.reload()
    text('つづきから')
    shot('http')
    b.close()
server.shutdown()
