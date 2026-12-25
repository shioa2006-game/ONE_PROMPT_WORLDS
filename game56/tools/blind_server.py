"""初見確認用。ゲームの画面だけを渡し、クリックと文字キーだけを受けつける小さな窓口（自分のPC内だけで動く）。
 python tools/blind_server.py <ポート> <画像の置き場> <種>
 GET /do?q=click 640 590   … 押して、次に選べるようになるまで待ち、画面の画像の場所を返す
 GET /do?q=hover 1080 520  … 重ねるだけ    GET /do?q=look … 見るだけ"""
import sys, pathlib, time, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image
port, out, seed = int(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]; out.mkdir(parents=True, exist_ok=True)
url = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + '?seed=' + seed
READY = """()=>{const v=q=>{const e=document.querySelector(q);return !!(e&&e.offsetParent!==null)};return ['#over .btn','#talk','#acts .act','#hand.on .card','#titleBtns .btn','#townUI .btn','#endUI .btn'].some(v)}"""
p = sync_playwright().start(); b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.goto(url); pg.wait_for_timeout(1500); n = 0
def act(q):
    global n
    n += 1; a = q.split(); frames = []
    if a[0] in ('click', 'hover'): x, y = float(a[1]), float(a[2]); pg.mouse.move(x, y); pg.wait_for_timeout(120)
    if a[0] == 'click':
        pg.mouse.click(x, y); t = time.time(); pg.wait_for_timeout(350)
        while time.time() - t < 22 and not pg.evaluate(READY):
            f = out / f'_m{len(frames)}.png'; pg.screenshot(path=str(f)); frames.append(Image.open(f).convert('RGB').resize((640, 360))); pg.wait_for_timeout(450)
    pg.wait_for_timeout(650); f = out / f'{n:03d}.png'; pg.screenshot(path=str(f)); r = str(f)
    if frames:
        k = frames if len(frames) <= 8 else [frames[round(i * (len(frames) - 1) / 7)] for i in range(8)]
        s = Image.new('RGB', (1280, 360 * ((len(k) + 1) // 2)))
        for i, m in enumerate(k): s.paste(m, (i % 2 * 640, i // 2 * 360))
        g = out / f'{n:03d}_between.png'; s.save(g); r = f'途中のようす: {g}\nいまの画面: {f}'
    return r
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        q = urllib.parse.unquote_plus(urllib.parse.urlparse(self.path).query.partition('q=')[2])
        try: r = act(q)
        except Exception as e: r = 'エラー ' + str(e)[:200]
        self.send_response(200); self.send_header('Content-Type', 'text/plain; charset=utf-8'); self.end_headers(); self.wfile.write(r.encode())
    def log_message(self, *a): pass
HTTPServer(('127.0.0.1', port), H).serve_forever()
