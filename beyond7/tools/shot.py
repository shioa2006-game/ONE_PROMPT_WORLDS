# 検証用：ゲームを headless Edge で開き、JS の手順を実行して画面を保存する
# 使い方: python tools/shot.py OUTDIR steps.json   （steps は [{"js": "..."}, {"shot": "name"}, {"wait": ms}, {"click": [x,y]}, {"key": "t"}, ...]）
import json, os, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'

def main():
    out = sys.argv[1]
    steps = json.load(open(sys.argv[2], encoding='utf-8'))
    vw = int(os.environ.get('VW', '1280')); vh = int(os.environ.get('VH', '720'))
    dpr = float(os.environ.get('DPR', '1'))
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] if os.environ.get('GPU') else []
        b = p.chromium.launch(channel='msedge', args=args)
        ctx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=dpr)
        pg = ctx.new_page()
        logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        pg.goto(URL)
        pg.wait_for_timeout(800)
        for s in steps:
            if 'js' in s:
                r = pg.evaluate(s['js'])
                if r is not None: print('js ->', json.dumps(r, ensure_ascii=False)[:600])
            elif 'shot' in s:
                pg.screenshot(path=os.path.join(out, s['shot'] + '.png'))
                print('shot', s['shot'])
            elif 'wait' in s:
                pg.wait_for_timeout(s['wait'])
            elif 'click' in s:
                pg.mouse.click(s['click'][0], s['click'][1], button=s.get('button', 'left'))
            elif 'move' in s:
                pg.mouse.move(s['move'][0], s['move'][1])
            elif 'down' in s:
                pg.mouse.move(s['down'][0], s['down'][1]); pg.mouse.down()
            elif 'up' in s:
                pg.mouse.move(s['up'][0], s['up'][1], steps=8); pg.mouse.up()
            elif 'key' in s:
                pg.keyboard.press(s['key'])
            elif 'clicksel' in s:
                pg.click(s['clicksel'])
            elif 'clickjs' in s:
                xy = pg.evaluate(s['clickjs'])
                print('clickjs ->', xy)
                if xy: pg.mouse.click(xy[0], xy[1], button=s.get('button', 'left'))
            elif 'dragjs' in s:
                q = pg.evaluate(s['dragjs'])
                print('dragjs ->', q)
                pg.mouse.move(q[0], q[1]); pg.mouse.down()
                pg.mouse.move(q[2], q[3], steps=12)
                pg.wait_for_timeout(s.get('hold', 200))
                if s.get('shotmid'): pg.screenshot(path=os.path.join(out, s['shotmid'] + '.png'))
                pg.mouse.up()
            elif 'movejs' in s:
                q = pg.evaluate(s['movejs'])
                pg.mouse.move(q[0], q[1], steps=4)
        err = pg.evaluate('window.FMA ? FMA.err() : "no FMA"')
        if err: print('GAME ERR:', err)
        for l in logs[-30:]: print(l)
        b.close()

if __name__ == '__main__':
    main()
