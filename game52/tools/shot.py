# 画面を撮る。 python tools/shot.py 出力フォルダ 手順.json [--soft] [--size WxH]
# 手順: {"js":..} {"wait":秒} {"shot":名前} {"click":[x,y]} {"rclick":[x,y]} {"down":[x,y]} {"up":1} {"key":..} {"keydown":..} {"keyup":..} {"move":[x,y]}
import sys, json, pathlib, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
steps = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding='utf-8'))
W, H = 1280, 720
if '--size' in sys.argv: W, H = map(int, sys.argv[sys.argv.index('--size') + 1].split('x'))
args = [] if '--soft' in sys.argv else ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
url = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=args + ['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
    pg.goto(url); pg.wait_for_timeout(1200)
    pg.evaluate('()=>{if(window.__HO)__HO.noBlur=true}')
    pg.add_script_tag(path=str(pathlib.Path(__file__).resolve().parent / 'shot_lib.js'))
    for s in steps:
        if 'js' in s:
            r = pg.evaluate(s['js'])
            if r is not None: print('js ->', json.dumps(r, ensure_ascii=False)[:1500])
        if 'click' in s: pg.mouse.click(*s['click'])
        if 'rclick' in s: pg.mouse.click(*s['rclick'], button='right')
        if 'move' in s: pg.mouse.move(*s['move'])
        if 'down' in s: pg.mouse.move(*s['down']); pg.mouse.down()
        if 'up' in s: pg.mouse.up()
        if 'key' in s: pg.keyboard.press(s['key'])
        if 'keydown' in s: pg.keyboard.down(s['keydown'])
        if 'keyup' in s: pg.keyboard.up(s['keyup'])
        if 'wait' in s: pg.wait_for_timeout(int(s['wait'] * 1000))
        if 'shot' in s: pg.screenshot(path=str(out / (s['shot'] + '.png')))
    print('err:', pg.evaluate('()=>window.__HO?[__HO.lastErr||null,__HO.mode,Math.round(__HO.fps||0)]:"no app"'))
    for l in logs[:20]: print(l[:600])
    b.close()
