# 初見プレイで記録した操作（log.txt）を、別の版のゲームでそのまま再生する。時計は送った秒数だけ進む。
#   python tools/replay.py ゲームのindex.html log.txt 何番まで 出力.png [最後に実行するJS]
import sys, json, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
url = pathlib.Path(sys.argv[1]).resolve().as_uri(); n = int(sys.argv[3])
L = [json.loads(x) for x in open(sys.argv[2], encoding='utf-8')][:n]
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.clock.install(time=0); pg.goto(url); pg.clock.pause_at(3000); pg.clock.run_for(500)
    for r in L:
        for s in r['steps']:
            if 'mouse' in s: pg.mouse.move(*s['mouse'])
            if 'click' in s: pg.mouse.click(*s['click'])
            if 'rclick' in s: pg.mouse.click(*s['rclick'], button='right')
            if 'press' in s: pg.keyboard.press(s['press'])
            for k in s.get('keys', []): pg.keyboard.down(k)
            if s.get('left'): pg.mouse.down()
            t = min(8.0, float(s.get('t', .1)))
            while t > 1e-6: d = min(.5, t); pg.clock.run_for(int(d * 1000)); t -= d
            if s.get('left'): pg.mouse.up()
            for k in s.get('keys', []): pg.keyboard.up(k)
        q = pg.evaluate('()=>{const s=__HO.sim;return [Math.round(s.p.x),Math.round(s.p.y),s.p.ball?1:0,+s.stat.time.toFixed(1)]}'); print(r['n'], '記録', r['state'][5:7], '今回', q)
    pg.screenshot(path=sys.argv[4])
    if len(sys.argv) > 5: print(pg.evaluate(sys.argv[5]))
    b.close()
