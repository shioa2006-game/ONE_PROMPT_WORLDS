# セーブを読みこんで「つづきから」で再開し、その場面を撮る（見た目の調整用）
# 使い方: python tools/scene_snap.py <セーブ.json> <出力png> [マウスを置く列,行]
import sys, os, pathlib
from playwright.sync_api import sync_playwright

state, out = sys.argv[1], sys.argv[2]
hov = sys.argv[3] if len(sys.argv) > 3 else None
url = pathlib.Path(os.path.abspath('index.html')).as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
    pg.goto(url)
    pg.evaluate("t => localStorage.setItem('kakeiju47_save_v1', t)", open(state, encoding='utf-8').read())
    pg.reload(); pg.wait_for_timeout(600)
    pg.locator('button', has_text='つづきから').first.click()
    pg.wait_for_timeout(900)
    for _ in range(3):
        if pg.locator('.hint button').count() and pg.locator('.hint button').first.is_visible():
            pg.locator('.hint button').first.click(); pg.wait_for_timeout(200)
    if hov:
        c, r = [int(x) for x in hov.split(',')]
        pt = pg.evaluate('__kj.hexCR(%d,%d)' % (c, r))
        pg.mouse.move(pt['x'], pt['y']); pg.wait_for_timeout(400)
    pg.wait_for_timeout(500)
    pg.screenshot(path=out)
    b.close()
    for e in errs: print('ERR', e)
print('saved', out)
