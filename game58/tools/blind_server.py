# 初見プレイ用の中継：画面の絵と、ふつうの入力だけを渡す（中身・答え・状態は返さない）
#   python tools/blind_server.py 8758 出力フォルダ
# 物語の時間は、命令をうけた間だけ進む（考えている間は止まる）。
import sys, io, pathlib, threading, queue
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs, unquote
from PIL import Image
from common import Game
port = int(sys.argv[1]); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
g = Game(); g.js('G.fastWipe=false'); p = g.page; n = 0
def grab(): return Image.open(io.BytesIO(p.screenshot())).convert('RGB')
def film(sec, auto):
    global n
    fs = []; t = 0; lim = 26 if auto else sec; dt = 0.6
    while t < lim - 1e-6:
        w = g.js("document.querySelector('#wipe').className")
        if w: p.wait_for_timeout(350); g.step(.1); t += .35; fs.append(grab()) if len(fs) < 48 else None; continue
        g.step(dt); t += dt; p.wait_for_timeout(5); fs.append(grab())
        if auto and t > 1.2 and g.js("G.title||!document.querySelector('#letter').classList.contains('off')||!document.querySelector('#end').classList.contains('off')||(G.control&&!G.busy&&!G.speaking)"):
            auto = False; lim = t + 1.8   # ひと段落してから少しだけ続ける
    p.wait_for_timeout(250); last = grab(); n += 1; a = out / f'{n:03d}_now.png'; last.save(a); res = [f'いまの画面: {a}']
    for k in range(0, len(fs), 12):
        part = fs[k:k + 12]; W, H = 660, 371; S = Image.new('RGB', (W * 3, H * ((len(part) + 2) // 3)), (0, 0, 0))
        for i, m in enumerate(part): S.paste(m.resize((W, H), Image.LANCZOS), ((i % 3) * W, (i // 3) * H))
        b = out / f'{n:03d}_film{k // 12 + 1}.png'; S.save(b); res.append(f'途中のようす（左上から右へ 0.6秒ごと）: {b}')
    return '\n'.join(res)
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        u = urlparse(self.path); q = {k: v[0] for k, v in parse_qs(u.query).items()}; msg = ''
        try:
            x, y = float(q.get('x', 0)), float(q.get('y', 0)); c = u.path.strip('/')
            if c == 'click': p.mouse.click(x, y)
            elif c == 'rclick': p.mouse.click(x, y, button='right')
            elif c == 'clicks':
                for xy in q['at'].split('_'): a, b = xy.split(','); p.mouse.click(float(a), float(b)); p.wait_for_timeout(40)
            elif c == 'key': p.keyboard.press(q['k'])
            elif c == 'type': p.keyboard.type(q['t'])
            elif c != 'watch': msg = '使える命令：click?x=&y= / clicks?at=x,y_x,y / rclick / key?k= / type?t= / watch  （どれも sec=秒数 か sec=auto を付けられる）'
            s = q.get('sec', '0'); msg = msg or film(0 if s == 'auto' else min(float(s), 30), s == 'auto')
        except Exception as e: msg = '失敗: ' + str(e)[:200]
        b = msg.encode('utf-8'); self.send_response(200); self.send_header('Content-Type', 'text/plain; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
print('準備できた', port, flush=True); HTTPServer(('127.0.0.1', port), H).serve_forever()
