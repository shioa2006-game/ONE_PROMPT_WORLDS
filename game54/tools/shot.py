"""画面の撮影用。手順(JSON)を順に実行し、PNGを保存する。
python tools/shot.py 手順.json 出力フォルダ [--gpu] [--size 1280x720]
手順: {"js": "..."} {"step": 秒} {"wait": ミリ秒} {"shot": "名前"} {"click":[x,y]} {"down":[x,y]} {"up":1} {"move":[x,y]} {"key":"KeyM"}
ページは ?debug で開き、時間は step でだけ進める（hold）。"""
import json, sys, time, pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith('--')]
gpu = '--gpu' in sys.argv
size = (1280, 720)
for i, a in enumerate(sys.argv):
    if a == '--size':
        size = tuple(int(v) for v in sys.argv[i + 1].split('x')); args.remove(sys.argv[i + 1])
steps = json.loads(pathlib.Path(args[0]).read_text(encoding='utf-8'))
out = pathlib.Path(args[1]); out.mkdir(parents=True, exist_ok=True)
flags = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] if gpu else []
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=flags)
    pg = b.new_page(viewport={'width': size[0], 'height': size[1]})
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    pg.goto(HERE.as_uri() + '/index.html?debug')
    pg.wait_for_function('window.__mk && __mk.g.mode==="title"', timeout=60000)
    pg.evaluate('__mk.hold()')
    for s in steps:
        if 'js' in s:
            r = pg.evaluate(s['js'])
            if r is not None: print('js>', json.dumps(r, ensure_ascii=False)[:900])
        if 'step' in s: pg.evaluate('(t)=>{const n=Math.round(t*60);for(let i=0;i<n;i++){__mk.step(1,1/60);}}', s['step'])
        if 'wait' in s: pg.wait_for_timeout(s['wait'])
        if 'move' in s: pg.mouse.move(*s['move'])
        if 'click' in s: pg.mouse.click(*s['click'])
        if 'down' in s: pg.mouse.move(*s['down']); pg.mouse.down()
        if 'up' in s: pg.mouse.up()
        if 'key' in s: pg.keyboard.press(s['key'])
        if 'shot' in s:
            pg.evaluate('__mk.step(1,1/60)'); pg.screenshot(path=str(out / (s['shot'] + '.png'))); print('shot', s['shot'])
    e = pg.evaluate('__mk.state().err')
    if e: print('ERR', e)
    for l in logs[:14]: print(l)
    b.close()
