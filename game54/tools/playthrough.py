"""通し確認：はじめから結末・再開まで、本物のマウスとキーで操作する。
python tools/playthrough.py [--seed N] [--sd .06] [--miss .06] [--all] [--reload] [--shots DIR] [--gpu]
ページの時間は hold + step で進める（描画は撮影時だけ）。内部状態は読むが、書きかえない。"""
import argparse, json, pathlib, time
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--sd', type=float, default=.06); ap.add_argument('--miss', type=float, default=.06)
ap.add_argument('--all', action='store_true'); ap.add_argument('--reload', action='store_true'); ap.add_argument('--shots'); ap.add_argument('--limit', type=float, default=240)
a = ap.parse_args()
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge'); ctx = b.new_context(viewport={'width': 1280, 'height': 720}); pg = ctx.new_page(); logs = []
    pg.on('console', lambda m: logs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    url = HERE.as_uri() + '/index.html?debug'; drv = (HERE / 'tools/driver.js').read_text(encoding='utf-8')
    if a.shots: pathlib.Path(a.shots).mkdir(parents=True, exist_ok=True)
    def boot():
        pg.goto(url); pg.wait_for_function('window.__mk && __mk.g.mode==="title"'); pg.evaluate('__mk.hold(); __mk.g.noDraw = true'); pg.evaluate(drv)
        pg.evaluate('(o)=>__drv.init(o)', {'seed': a.seed, 'sd': a.sd, 'miss': a.miss, 'all': a.all, 'want': {'aim': 3, 'cross': 2, 'ride': 1, 'final': 1, 'finale': 1, 'ending': 1} if a.shots else None})
        pg.evaluate('__mk.step(30)')
    def shot(n):
        if a.shots: pg.evaluate('__mk.g.noDraw=false; __mk.step(1); __mk.g.noDraw=true'); pg.screenshot(path=f'{a.shots}/{n}.png')
    boot(); shot('00_title'); pg.click('#tNew'); pg.evaluate('__mk.step(2)'); assert pg.evaluate('__mk.g.mode') == 'intro', 'はじめから が効かない'
    OUT = False; idle = 0; mx, t0, n, reloaded, end = 640, time.time(), 0, False, False; pg.mouse.move(mx, 380)
    while time.time() - t0 < a.limit:
        r = pg.evaluate('__drv.run(400)'); k = r['a']; n += 1
        idle = idle + 1 if k in ('idle', 'nudge') else 0
        if idle > 40: print('入力待ちのまま進まない'); break
        if k == 'click': pg.mouse.down(); pg.mouse.up()
        elif k == 'down': mx = 640; pg.mouse.down()
        elif k == 'up': pg.mouse.up()
        elif k == 'key': pg.keyboard.down(r['k'])
        elif k == 'keyup': pg.keyboard.up(r['k'])
        elif k == 'press': pg.keyboard.press(r['k'])
        elif k == 'nudge':
            mx = min(1150, max(130, mx + r['px'])) if 130 <= mx + r['px'] <= 1150 else 640; pg.mouse.move(mx, 380)
        elif k == 'steer':
            base = pg.evaluate('__mk.g.inp.nx'); mx = int(base + r['v'] * 210); OUT = OUT or not 0 <= mx < 1280; mx = min(1275, max(4, mx)); pg.mouse.move(mx, 380)      # 画面の外は押せない
        elif k == 'shot': shot(f"{n:05d}_{r['n']}")
        elif k == 'err': print('エラー', r['e']); break
        elif k == 'end': end = True; break
        if a.reload and not reloaded and k == 'down' and pg.evaluate('__mk.W.litCount(__mk.g.st)') >= 4:
            pg.mouse.up(); before = pg.evaluate('JSON.stringify([__mk.g.st,__mk.g.owned,__mk.g.base,__mk.g.roads.length])'); boot(); pg.click('#tCont'); pg.evaluate('__mk.step(80)'); after = pg.evaluate('JSON.stringify([__mk.g.st,__mk.g.owned,__mk.g.base,__mk.g.roads.length])'); print('再読込→つづきから 一致:', before == after); reloaded = True; pg.evaluate('__drv.fresh()'); mx = 640; pg.mouse.move(mx, 380)
    s = pg.evaluate('({st:__mk.g.stats, lit:Object.keys(__mk.g.st.lit), grp:Object.keys(__mk.g.st.grp), sec:__drv.frames/60, log:__drv.log, roads:__mk.g.roads.length, owned:__mk.g.owned, mode:__mk.g.mode, hold:document.body.dataset.mode})')
    print('結末に到達' if end else '未到達', s['mode'], ' ゲーム内', round(s['sec'] / 60, 1), '分  実時間', round(time.time() - t0), '秒 入力', n); print('灯', len(s['lit']), s['lit'], '群れ', s['grp']); print('記録', json.dumps(s['st'], ensure_ascii=False), '道', s['roads'], '石', s['owned'])
    print('灯がついた時刻(分)', ' '.join(f"{x[1][3:]}:{x[0]/60:.1f}" for x in s['log'] if x[1].startswith('lit')))
    lg = [x for x in s['log'] if not x[1].startswith('lit')]; tm = {}
    for x, y in zip(lg, lg[1:]): tm[x[1]] = tm.get(x[1], 0) + y[0] - x[0]
    if OUT: print('（曲げるとき、マウスが画面の端に達した）')
    print('時間の内わけ(秒)', ' '.join(f'{k}:{v:.0f}' for k, v in tm.items()))
    if not end: print(s['log'][-6:], '最後の入力', r, pg.evaluate('__mk.state()'))
    if end:
        shot('99_end'); pg.click('#eCont'); pg.evaluate('__mk.step(90)'); print('続ける→', pg.evaluate('[__mk.g.mode,__mk.g.base,__mk.g.done]')); shot('99_after')
        pg.keyboard.press('Escape'); pg.evaluate('__mk.step(5)'); pg.click('#mTitle'); pg.evaluate('__mk.step(30)'); pg.click('#tNew'); pg.click('#tNew'); pg.evaluate('__mk.step(2)'); print('はじめから(再)→', pg.evaluate('[__mk.g.mode,__mk.W.litCount(__mk.g.st)]'))
    for l in logs[:10]: print('LOG', l)
    b.close()
