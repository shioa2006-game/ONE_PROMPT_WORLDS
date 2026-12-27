# 絵の一覧を撮る： python tools/sheet.py <出力png> <JSの式（items配列）> 列 幅 高さ 倍率
import sys,os
from playwright.sync_api import sync_playwright
out,js,cols,cw,ch,s=sys.argv[1],sys.argv[2],*sys.argv[3:7]
u='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'sheet.html')).replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge'); pg=b.new_page(viewport={'width':1400,'height':900}); pg.on('console',lambda m:print('LOG',m.text) if m.type=='error' and 'ERR_FILE' not in m.text else None); pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto(u); pg.evaluate(f"()=>sheet({js},{cols},{cw},{ch},{s})"); pg.locator('#k').screenshot(path=out); b.close()
