"""研究室の検査・撮影・計測で共通に使う部品。Playwright と Microsoft Edge を使う。
file:// で開くので、サーバーは要らない。"""
from contextlib import contextmanager
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARGS = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']


@contextmanager
def lab(width=1600, height=900, query='', clean=True, args=(), scale=1):
    """研究室を開く。page.errors に画面のエラーがたまる。"""
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', args=ARGS + list(args))
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=scale)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)[:400]))
        page.on('console', lambda m: errors.append(m.text[:400]) if m.type == 'error' else None)
        page.on('requestfailed', lambda r: errors.append('読み込み失敗 ' + r.url))
        page.goto((ROOT / 'index.html').as_uri() + query)
        page.wait_for_function('() => window.lab')
        if clean:
            page.evaluate("document.body.classList.add('clean')")
            page.wait_for_timeout(80)
        page.errors = errors
        page.browser_version = browser.version
        try:
            yield page
        finally:
            browser.close()
