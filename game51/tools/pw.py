# 実ブラウザ（Edge・GPU）で遊ぶための共通部品
import pathlib, io, math
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
root = pathlib.Path(__file__).resolve().parent.parent; OUT = root / 'tools/out'; OUT.mkdir(exist_ok=True)
class Game:
    def __init__(s, page='index.html?dev', w=1280, h=720, headless=True, touch=False, dpr=1, args=()):
        s.p = sync_playwright().start(); s.b = s.p.chromium.launch(channel='msedge', headless=headless, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--autoplay-policy=no-user-gesture-required', *args]); s.cx = s.b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, device_scale_factor=dpr); s.pg = s.cx.new_page(); s.err = []
        s.pg.on('console', lambda m: m.type in ('error', 'warning') and len(s.err) < 12 and s.err.append(m.text[:700])); s.pg.on('pageerror', lambda e: s.err.append('ERR ' + str(e)[:700])); s.pg.goto((root / page.split('?')[0]).as_uri() + ('?' + page.split('?')[1] if '?' in page else '')); s.im = []
    def until(s, c, sec=15):
        try: s.pg.wait_for_function(c, timeout=sec * 1000)
        except Exception as e: print('時間切れ', c); s.close(); raise SystemExit(1)
        return s
    def ready(s): return s.until("window.__G&&__G.mode==='title'", 20)
    def js(s, c): return s.pg.evaluate(c)
    def wait(s, ms): s.pg.wait_for_timeout(ms)
    def key(s, *k):
        for x in k: s.pg.keyboard.press(x, delay=40); s.wait(60)
    def shot(s, name=''): im = Image.open(io.BytesIO(s.pg.screenshot(type='png'))).convert('RGB'); s.im.append((name, im)); return im
    def sheet(s, out, cols=3, w=853):
        ims = s.im; h = round(w * ims[0][1].height / ims[0][1].width); r = -(-len(ims) // cols); sh = Image.new('RGB', (w * cols, h * r)); d = ImageDraw.Draw(sh)
        for i, (n, im) in enumerate(ims): x, y = (i % cols) * w, (i // cols) * h; sh.paste(im.resize((w, h), Image.LANCZOS), (x, y)); d.text((x + 6, y + h - 14), n, fill=(255, 255, 0))
        sh.save(OUT / out); s.im = []
    def close(s):
        for e in s.err: print('[c]', e)
        s.b.close(); s.p.stop()
