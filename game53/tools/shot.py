# 制作用：ローカルページを開いて画面を保存する（GPU使用のヘッドレスChrome。環境変数 CH=msedge で Edge）
import sys, http.server, threading, functools, os, json
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
class Srv(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True
def serve():
    s = Srv(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, 'http://127.0.0.1:%d/' % s.server_address[1]
def launch(p, gpu=True, more=(), **kw):
    if gpu:
        return p.chromium.launch(channel=os.environ.get('CH', 'chrome'), headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', *more], **kw)
    return p.chromium.launch(headless=True, **kw)
if __name__ == '__main__':
    url, out = sys.argv[1], sys.argv[2]; w = int(sys.argv[3]) if len(sys.argv) > 3 else 1600; h = int(sys.argv[4]) if len(sys.argv) > 4 else 900
    wait = sys.argv[5] if len(sys.argv) > 5 else 'window.ready===true'
    s, base = serve()
    with sync_playwright() as p:
        b = launch(p); pg = b.new_page(viewport={'width': w, 'height': h})
        pg.on('console', lambda m: print('console', m.type, m.text)); pg.on('pageerror', lambda e: print('PAGEERROR', e))
        pg.goto(base + url); pg.wait_for_function(wait, timeout=30000)
        print(json.dumps(pg.evaluate('()=>({ms:window.ms,usedY:window.usedY})')))
        pg.screenshot(path=out); b.close()
