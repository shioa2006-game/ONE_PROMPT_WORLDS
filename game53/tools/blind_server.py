# 制作用：初見プレイの受け渡し口。画面の画像を返し、マウスとキーボードの入力だけを受けつける。
#   python tools/blind_server.py 受け渡しフォルダ/ ポート 記録ファイル [とちゅうから始める保存データ.json]
#   時間は「待つ」と言われたぶんだけ進む。相手には、画面に出た文字と画像のほかは何も渡さない（記録ファイルは制作者用で、相手には伝えない）。
import sys, os, json, re, time, http.server
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
from PIL import Image
import io
W, H = 1280, 720
TEXT = """()=>{ const L=[]; for(const id of ['chap','hint','talk','plate','chain']){ const e=document.getElementById(id); if(e&&e.classList.contains('on')){ const t=e.innerText.replace(/\\s+/g,' ').trim(); if(t) L.push(t); } } document.querySelectorAll('.cap').forEach(e=>L.push(e.innerText.replace(/\\s+/g,' ').trim())); return L; }"""
STATE = "()=>{ const s=__yz.sim; return {st:__yz.state(),t:+s.t.toFixed(1),pt:+s.playTime.toFixed(1),x:Math.round(s.head.x),y:Math.round(s.head.y),zone:s.zone,fol:s.fol.length,lit:s.progress().lit,gems:s.gems,fires:s.fires,best:s.best,known:Object.keys(s.known).length,grp:s.w.groups.filter(g=>g.done).map(g=>g.name),eaten:__yz.ui.eaten||0,arrow:document.getElementById('arrow').classList.contains('on')}; }"
class Play:
    def __init__(s, p, out, log, save=None):
        s.out, s.log, s.n, s.clock = out, log, 0, 0.0; _, base = serve(); s.b = launch(p); s.pg = s.b.new_page(viewport={'width': W, 'height': H}); s.err = []
        if save: s.pg.add_init_script("if(!localStorage.getItem('onepromptworlds.game53.save.v1')) localStorage.setItem('onepromptworlds.game53.save.v1', %s)" % json.dumps(open(save, encoding='utf-8').read()))
        s.pg.on('pageerror', lambda e: s.err.append(str(e))); s.pg.goto(base + 'index.html?dev=1&hold=1'); s.pg.wait_for_function('window.ready===true', timeout=60000); s.pg.add_style_tag(content='*{transition-duration:.06s!important}'); s.step(1.5)
    def step(s, sec): s.pg.evaluate('(s)=>__yz.step(s)', sec); s.clock += sec
    def act(s, body):
        s.n += 1; seen, thumbs, t0 = [], [], s.clock; cmds = [c.strip() for c in re.split(r'[;\n]+', body) if c.strip()]; total = sum(float(c.split()[1]) for c in cmds if c.startswith('wait ')); every = max(.4, total / 6); nxt = every
        def pulse(sec):
            nonlocal nxt
            while sec > 1e-6:
                d = min(.1, sec); s.step(d); sec -= d
                for t in s.pg.evaluate(TEXT):
                    if t not in seen: seen.append(t)
                if s.clock - t0 >= nxt and len(thumbs) < 6: thumbs.append((s.clock - t0, s.pg.screenshot(type='jpeg', quality=70))); nxt += every
        for c in cmds[:40]:
            a = c.split()
            try:
                if a[0] == 'move': s.pg.mouse.move(float(a[1]), float(a[2])); pulse(.05)
                elif a[0] == 'click':
                    if len(a) > 2: s.pg.mouse.move(float(a[1]), float(a[2]))
                    s.pg.mouse.down(); s.pg.mouse.up(); pulse(.05)
                elif a[0] == 'key': s.pg.keyboard.press(a[1]); pulse(.05)
                elif a[0] == 'down': s.pg.keyboard.down(a[1])
                elif a[0] == 'up': s.pg.keyboard.up(a[1])
                elif a[0] == 'wait': pulse(min(10, float(a[1])))
                else: seen.append('（使えない指示：%s）' % c)
            except Exception as e: seen.append('（指示をのみこめない：%s）' % c)
        s.pg.wait_for_timeout(120); img = s.out + 'screen_%03d.jpg' % s.n; s.pg.screenshot(path=img, type='jpeg', quality=88); strip = ''
        if len(thumbs) > 1:
            strip = s.out + 'motion_%03d.jpg' % s.n; im = Image.new('RGB', (3 * 426, -(-len(thumbs) // 3) * 240), (20, 20, 20))
            for i, (_, b) in enumerate(thumbs): im.paste(Image.open(io.BytesIO(b)).resize((422, 237)), ((i % 3) * 426 + 2, (i // 3) * 240 + 1))
            im.save(strip, quality=80)
        q = s.pg.evaluate(STATE); q.update(n=s.n, cmd=body, text=seen, clock=round(s.clock, 1), err=s.err[-2:]); open(s.log, 'a', encoding='utf-8').write(json.dumps(q, ensure_ascii=False) + '\n')
        return '%d回目（はじめから %d分%02d秒）\n画面: %s\n%sこの間に画面に出た文字: %s\n' % (s.n, s.clock // 60, s.clock % 60, img, '途中のようす: %s\n' % strip if strip else '', ' ／ '.join(seen) or 'なし')
if __name__ == '__main__':
    out, port, log = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        G = Play(p, out, log, sys.argv[4] if len(sys.argv) > 4 else None)
        class R(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a): pass
            def do_POST(self):
                b = self.rfile.read(int(self.headers.get('Content-Length', 0))).decode('utf-8')
                try: r = G.act(b)
                except Exception as e: r = 'うまく動きませんでした: %s' % str(e)[:200]
                r = r.encode('utf-8'); self.send_response(200); self.send_header('Content-Length', str(len(r))); self.end_headers(); self.wfile.write(r)
        srv = http.server.HTTPServer(('127.0.0.1', port), R); print('ready', port, flush=True); srv.serve_forever()
