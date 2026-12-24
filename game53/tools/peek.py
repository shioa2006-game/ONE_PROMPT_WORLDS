# 制作用：ゲームを時間を止めて少しずつ進め、好きな瞬間を画像にする
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
def run(script, out, w=1600, h=900, url='index.html?dev=1&hold=1'):
    s, base = serve()
    with sync_playwright() as p:
        b = launch(p); pg = b.new_page(viewport={'width': w, 'height': h})
        pg.on('console', lambda m: print('console', m.type, m.text)); pg.on('pageerror', lambda e: print('PAGEERROR', e))
        pg.goto(base + url); pg.wait_for_function('window.ready===true', timeout=60000); pg.evaluate('()=>{ window.S=__yz.sim; window.V=__yz.V; __yz.map=(cx,cy,wide)=>{V.free=true;V.cam.x=cx;V.cam.y=cy;V.cam.z=V.W/(V.H/YZ.BASE_H)/wide;V.render(S)} }')
        n = 0
        for st in script:
            if 'js' in st: r = pg.evaluate(st['js']); print('=>', json.dumps(r, ensure_ascii=False)[:1500]) if r is not None else None
            if 'step' in st: pg.evaluate('(s)=>__yz.step(s)', st['step'])
            if 'shot' in st: pg.screenshot(path=out + st['shot'] + '.png')
        b.close()
if __name__ == '__main__':
    run(json.loads(open(sys.argv[1], encoding='utf-8').read()), sys.argv[2], *(int(x) for x in sys.argv[3:5]))
