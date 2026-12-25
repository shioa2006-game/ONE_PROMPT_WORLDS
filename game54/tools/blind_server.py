"""初見確認の道具（受け手側）。ページの時計を止めておき、頼まれた分だけ進める。
python tools/blind_server.py ポート 画像の置き場
考えている間は時間が進まない。渡すのは画面の画像だけで、内部の状態は渡さない。"""
import http.server, io, pathlib, sys, time, json
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent.parent; port = int(sys.argv[1]); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
pw = sync_playwright().start(); b = pw.chromium.launch(channel='msedge'); ctx = b.new_context(viewport={'width': 1280, 'height': 720}); pg = ctx.new_page(); errs = []; T = [0]; n = [0]; log = open(out / 'log.txt', 'a', encoding='utf-8')
pg.on('pageerror', lambda e: errs.append(str(e))); pg.clock.install(); pg.goto(H.as_uri() + '/index.html'); pg.clock.pause_at(int(time.time() * 1000) + 3000)
def run(ms):
    while ms > 0: d = min(ms, 100); pg.clock.run_for(int(d)); T[0] += d; ms -= d
def grab(): return Image.open(io.BytesIO(pg.screenshot(type='jpeg', quality=88)))
def save(im): n[0] += 1; f = out / f'{n[0]:04d}.jpg'; im.save(f, quality=88); return str(f).replace('\\', '/')
def do(src):
    shots = []; res = []
    for c in [x.strip() for x in src.split(';') if x.strip()]:
        a = c.split(); k = a[0]
        if k == 'run': run(min(20000, float(a[1])))
        elif k == 'film':                                   # film 全体ms コマ数
            tot, m = min(20000, float(a[1])), min(16, int(a[2]))
            for i in range(m): run(tot / m); im = grab().resize((480, 270)); ImageDraw.Draw(im).text((6, 254), f'{T[0]:.0f}ms', fill='#ff0'); shots.append(im)
        elif k == 'move': pg.mouse.move(float(a[1]), float(a[2]))
        elif k == 'down': pg.mouse.down(button=a[1] if len(a) > 1 else 'left')
        elif k == 'up': pg.mouse.up(button=a[1] if len(a) > 1 else 'left')
        elif k == 'click': (pg.mouse.move(float(a[1]), float(a[2])) if len(a) > 2 else None); pg.mouse.down(); run(34); pg.mouse.up()
        elif k == 'key': pg.keyboard.down(a[1]); run(34); pg.keyboard.up(a[1])
        elif k == 'keydown': pg.keyboard.down(a[1])
        elif k == 'keyup': pg.keyboard.up(a[1])
        elif k == 'wheel': pg.mouse.wheel(0, float(a[1]))
        elif k == 'look': res.append('画面: ' + save(grab()))
        else: res.append('知らない命令: ' + c)
    if shots:
        S = Image.new('RGB', (480 * min(4, len(shots)), 270 * ((len(shots) + 3) // 4)))
        for i, im in enumerate(shots): S.paste(im, ((i % 4) * 480, (i // 4) * 270))
        res.append('連続コマ: ' + save(S))
    if not any(r.startswith('画面') for r in res): res.append('いまの画面: ' + save(grab()))
    return '\n'.join(res + [f'経過 {T[0]/1000:.1f} 秒'] + (['ページのエラー: ' + errs[-1]] if errs else []))
class R(http.server.BaseHTTPRequestHandler):
    def do_POST(s):
        src = s.rfile.read(int(s.headers['Content-Length'])).decode('utf-8')
        try: r = do(src)
        except Exception as e: r = '失敗: ' + repr(e)
        log.write(json.dumps([src, r], ensure_ascii=False) + '\n'); log.flush(); d = r.encode('utf-8'); s.send_response(200); s.send_header('Content-Length', str(len(d))); s.end_headers(); s.wfile.write(d)
    def log_message(s, *a): pass
print('ready', flush=True); http.server.HTTPServer(('127.0.0.1', port), R).serve_forever()
