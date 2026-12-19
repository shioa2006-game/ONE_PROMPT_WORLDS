# 任意の HTML を headless Edge で開いてスクリーンショットを撮る
# 使い方: python tools/snap.py <html相対パス> <出力png> [幅] [高さ] [待ちms]
import sys, os, pathlib
from playwright.sync_api import sync_playwright

src = sys.argv[1]
out = sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
h = int(sys.argv[4]) if len(sys.argv) > 4 else 900
wait = int(sys.argv[5]) if len(sys.argv) > 5 else 300
url = pathlib.Path(os.path.abspath(src)).as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    pg = b.new_page(viewport={'width': w, 'height': h})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
    pg.goto(url)
    pg.wait_for_timeout(wait)
    pg.screenshot(path=out)
    b.close()
    for e in errs:
        print('ERR', e)
print('saved', out)
