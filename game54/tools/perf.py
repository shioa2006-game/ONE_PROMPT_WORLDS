"""描画の重さを実時間で測る： python tools/perf.py [gpu|warp|soft] [幅x高さ] [秒]
場面ごとに requestAnimationFrame の間隔を集め、中央値と 95% 値を出す。"""
import pathlib, sys
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent.parent; kind = sys.argv[1] if len(sys.argv) > 1 else 'gpu'; w, h = map(int, (sys.argv[2] if len(sys.argv) > 2 else '1280x720').split('x')); sec = float(sys.argv[3]) if len(sys.argv) > 3 else 4
ARG = {'gpu': ['--use-angle=d3d11', '--ignore-gpu-blocklist'], 'warp': ['--use-angle=d3d11-warp', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'], 'soft': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}[kind]
ALL = ['frog', 'sakura', 'lotus', 'whirl', 'light', 'nap', 'ice', 'chime', 'wheel', 'bamboo', 'ura']
SCN = [('はじめの岩', {'lit': [], 'base': 'start'}), ('さくら島', {'lit': ALL[:3], 'base': 'sakura'}), ('氷のほこら', {'lit': ALL[:9], 'base': 'ice'}), ('岬・全灯', {'lit': ALL, 'base': 'cape', 'h': 3.0})]
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=ARG); pg = b.new_page(viewport={'width': w, 'height': h}); err = []
    pg.on('pageerror', lambda e: err.append(str(e))); pg.goto(H.as_uri() + '/index.html?debug'); pg.wait_for_function('window.__mk')
    print(kind, f'{w}x{h}', pg.evaluate('(()=>{const g=document.createElement("canvas").getContext("webgl2"),x=g.getExtension("WEBGL_debug_renderer_info");return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):"?"})()'))
    MEAS = '''(sec)=>new Promise(r=>{const a=[];let l=performance.now(),t0=l;(function f(){requestAnimationFrame(t=>{const n=performance.now();a.push(n-l);l=n;if(n-t0<sec*1000)f();else{a.sort((x,y)=>x-y);r([a.length,+a[a.length>>1].toFixed(1),+a[Math.floor(a.length*.95)].toFixed(1),+a[a.length-1].toFixed(1),__mk.R.scale,!!__mk.R.lowFx,!!__mk.R.reflect,__mk.R.draws.length])}})})()})'''
    for n, o in SCN:
        pg.evaluate('(o)=>{__mk.g.newGame();__mk.setup(o)}', o); pg.wait_for_timeout(900)
        r = pg.evaluate(MEAS, sec); print(f'  {n}（ねらい）', r)
        pg.mouse.move(w / 2, h / 2); pg.mouse.down(); pg.wait_for_timeout(800); pg.mouse.up(); r = pg.evaluate(MEAS, 2.5); print(f'  {n}（飛行）', r)
    print('  列：コマ数, 中央値ms, 95%ms, 最大ms, 解像度倍率, 粒を減らす, 映りこみ, 描画数', err[:2]); b.close()
