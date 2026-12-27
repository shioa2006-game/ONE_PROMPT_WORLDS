"""検証デモの自動検査。 python tools/check.py
Playwright（Python）と Edge を使う。実際の index.html を開き、tools/check.js をページ内で実行する。"""
import pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    page = b.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(e.message))
    page.goto((here.parent / 'index.html').as_uri())
    page.wait_for_timeout(1200)
    result = page.evaluate((here / 'check.js').read_text(encoding='utf-8'))
    ok = 0
    for name, (good, note) in result.items():
        ok += good
        print('OK ' if good else 'NG ', name, '—' if note else '', note)
    print(f'{ok} / {len(result)} 件が合格。ページのエラー {len(errors)} 件', *errors)
    b.close()
    sys.exit(0 if ok == len(result) and not errors else 1)
