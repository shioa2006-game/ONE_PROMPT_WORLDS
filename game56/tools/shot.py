"""ローカルのページを撮るだけの小道具。 python tools/shot.py <url か相対パス> <出力png> [幅] [高さ]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
src, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1500; h = int(sys.argv[4]) if len(sys.argv) > 4 else 640
url = src if '://' in src else pathlib.Path(src).resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': w, 'height': h})
    pg.on('console', lambda m: print('console', m.text)); pg.on('pageerror', lambda e: print('ERR', e))
    pg.goto(url); pg.wait_for_timeout(500); pg.screenshot(path=out); b.close()
