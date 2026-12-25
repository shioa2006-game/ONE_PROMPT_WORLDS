"""一幕ごとに、選べない時間（演出を待つ時間）が何秒あるかを等速で測る。 python tools/tempo.py normal|fast|skip [種]"""
import sys, pathlib, time
from playwright.sync_api import sync_playwright
mode = sys.argv[1]; seed = sys.argv[2] if len(sys.argv) > 2 else '12'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.goto(pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + '?seed=' + seed)
    if mode == 'fast': pg.evaluate('NEZUMI.save.opt.fast=true')
    pg.click('#titleBtns .btn'); pg.wait_for_selector('#skip:not([hidden])'); pg.click('#skip'); pg.click('#townUI .btn'); pg.wait_for_selector('#skip:not([hidden])'); pg.click('#skip')
    t0 = time.time(); acts = []; cur = 0; picks = 0
    while time.time() - t0 < 50 and picks < 6:
        s = pg.evaluate("({h:!!document.querySelector('#hand.on .card'),a:[...document.querySelectorAll('#acts .act')].map(e=>e.dataset.id),o:!document.getElementById('talk').hidden||!document.getElementById('over').hidden})")
        if s['o']: break
        if s['h']:
            if picks: acts.append(round(cur, 1))
            cur = 0; picks += 1; pg.click('#hand.on .card')
        elif s['a']: pg.click('.act[data-id=%s]' % next(x for x in ('show', 'call', 'stay', 'raise') if x in s['a']))
        else:
            t = time.time()
            if mode == 'skip': pg.mouse.click(640, 440)
            pg.wait_for_timeout(50); cur += time.time() - t
    print(mode, '終わりの状態', s, '灯', pg.inner_text('#cntP b'), '所要', round(time.time() - t0)); print(mode, '一幕あたりの待ち（秒）', acts, '平均', round(sum(acts) / max(1, len(acts)), 1)); b.close()
