"""書き出し・検査・計測・撮影で共通に使う部品。Playwright と Microsoft Edge を使う。
beyond9 フォルダーを手元の http で配って開く。file:// で開くと、画像を貼った面の画素をブラウザーが読ませないため。"""
import functools
import hashlib
import http.server
import threading
from contextlib import contextmanager
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT.parents[1]
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-precise-memory-info']
# 画像の元になる描画コード。どれかが変わったら、書き出し直しが要る
SOURCES = [*sorted((GAME / 'lab/object-art/art').glob('*.js')), GAME / 'lab/object-art/gallery/world.js',
           *(GAME / 'js' / n for n in ('pen.js', 'props.js', 'things.js', 'scenes/kit.js', 'scenes/outdoor.js')), ROOT / 'core/layers.js', ROOT / 'core/scene.js', ROOT / 'core/source.js']


def digest():
    """元のコードの指紋。改行の違いは無視する"""
    return {p.relative_to(GAME).as_posix(): hashlib.sha1(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:12] for p in SOURCES}


class Quiet(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *a):
        pass


@contextmanager
def served():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(GAME)))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        yield f'http://127.0.0.1:{srv.server_port}/lab/object-render-bench/index.html'
    finally:
        srv.shutdown()


@contextmanager
def room(width=1600, height=900, query='', args=(), scale=1, url=None, gpu=True, clean=False):
    """比較室を開く。page.errors に画面のエラーがたまる。url を渡すと、そのページを開く"""
    with sync_playwright() as p, served() as home:
        browser = p.chromium.launch(channel='msedge', args=(GPU if gpu else ['--disable-gpu', '--enable-precise-memory-info']) + list(args))
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=scale)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)[:400]))
        page.on('console', lambda m: errors.append(m.text[:400]) if m.type in ('error', 'warning') and 'willReadFrequently' not in m.text else None)
        page.on('requestfailed', lambda r: errors.append('読み込み失敗 ' + r.url))
        page.goto((url or home) + query)
        page.wait_for_function('() => window.lab', timeout=12000)
        if clean:
            page.evaluate("document.body.classList.add('clean')")
        page.errors, page.version, page.home = errors, browser.version, url or home
        try:
            yield page
        finally:
            browser.close()
