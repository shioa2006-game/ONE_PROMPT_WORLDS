# 初見プレイ用の小さな操作サーバー（headless Edge を1つ開いたままにする）
#   python tools/blind_server.py <出力フォルダ> [port]
# 操作（すべて GET、結果はスクリーンショットのパスを返す）:
#   /shot                 いまの画面
#   /click?x=..&y=..      その位置をクリック（座標は 1280x720 の画面そのまま）
#   /hover?x=..&y=..      その位置にマウスをのせる
#   /key?k=Escape         キーを押す（Escape, Enter, b, m など）
#   /wait?ms=1000         待つ
#   /quit                 終わる
# 遊ぶ側には画面しか見せない。進みぐあいは <出力フォルダ>/log.jsonl に記録する（検証用）。
import os, sys, json, time
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'blind'
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
os.makedirs(OUT, exist_ok=True)

pw = sync_playwright().start()
br = pw.chromium.launch(channel='msedge')
ctx = br.new_context(viewport={'width': 1280, 'height': 720})
pg = ctx.new_page()
errs = []
pg.on('pageerror', lambda e: errs.append(str(e)))
pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
pg.goto(URL)
pg.wait_for_timeout(800)
state = {'n': 0, 't0': time.time()}


def snap():
    state['n'] += 1
    path = os.path.join(OUT, 'b%04d.png' % state['n']).replace('\\', '/')
    pg.screenshot(path=path)
    return path


def log(kind, q):
    try:
        info = pg.evaluate("""(function(){ try { var S = window.__kj && __kj.state(); if (!S) return null;
          return { scene: __kj.scene(), gen: S.gen, exps: S.stats.exps, phase: S.phase, step: S.step,
                   water: S.exp ? S.exp.water : null, pos: S.exp ? S.exp.pos : null, ended: !!S.ended,
                   born: S.stats.born, rooted: S.stats.rooted, wipes: S.stats.wipes }; } catch (e) { return String(e); } })()""")
    except Exception as e:
        info = str(e)
    with open(os.path.join(OUT, 'log.jsonl'), 'a', encoding='utf-8') as f:
        f.write(json.dumps({'i': state['n'], 't': round(time.time() - state['t0'], 1), 'kind': kind, 'q': q, 'info': info, 'errs': len(errs)}, ensure_ascii=False) + '\n')


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        res = ''
        try:
            if u.path == '/click':
                pg.mouse.click(float(q['x']), float(q['y']))
                pg.wait_for_timeout(int(q.get('ms', 700)))
            elif u.path == '/hover':
                pg.mouse.move(float(q['x']), float(q['y']))
                pg.wait_for_timeout(int(q.get('ms', 400)))
            elif u.path == '/key':
                pg.keyboard.press(q['k'])
                pg.wait_for_timeout(int(q.get('ms', 500)))
            elif u.path == '/wait':
                pg.wait_for_timeout(min(10000, int(q.get('ms', 1000))))
            elif u.path == '/quit':
                self.send_response(200); self.end_headers(); self.wfile.write(b'bye')
                log('quit', q)
                os._exit(0)
            elif u.path != '/shot':
                raise ValueError('unknown command')
            res = snap()
            log(u.path, q)
            if errs:
                res += '\n(画面のエラー: %d 件)' % len(errs)
        except Exception as e:
            res = 'error: %s' % e
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.end_headers()
        self.wfile.write(res.encode('utf-8'))


print('ready on', PORT, flush=True)
HTTPServer(('127.0.0.1', PORT), H).serve_forever()
