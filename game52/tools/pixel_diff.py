# 二つの版の画面を、同じ場面・同じカメラ・同じ乱数で描いて、画素ごとに比べる。
#   python tools/pixel_diff.py 比べる元のフォルダ 新しい方のフォルダ 出力フォルダ [--only 名前の一部] [--size 1920x1080] [--dpr 1] [--q 1] [--flags ...] [--js 新しい方で先に実行するJS]
# ゲームの時計は止めて、1/60 秒ずつ手で進める。乱数は種を決めて差しかえる。文字（HUD）は含まず、描画面だけを比べる。
import sys, json, pathlib, argparse, base64, io
import math
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('a'); ap.add_argument('b'); ap.add_argument('out'); ap.add_argument('--only', default=''); ap.add_argument('--size', default='1920x1080'); ap.add_argument('--dpr', type=float, default=1); ap.add_argument('--q', type=float, default=1); ap.add_argument('--js', default=''); ap.add_argument('--save', action='store_true')
A = ap.parse_args(); W, H = map(int, A.size.split('x')); out = pathlib.Path(A.out); out.mkdir(parents=True, exist_ok=True); here = pathlib.Path(__file__).resolve().parent
SEED = '(()=>{let a=1;window.__seed=(n)=>{a=n>>>0};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})()'
# 場面: [こま数…] の所で撮る
SHOTS = {'title': [60], 'walk': [90, 200], 'dig': [120, 420], 'bones': [200, 700], 'roll1': [60, 110], 'roll2': [60, 130], 'roll3': [50, 100], 'roll4': [60, 110, 170], 'roll5': [60, 140], 'roll6': [60, 130, 200], 'head': [60, 300, 560], 'ride': [200, 700, 1200], 'ending': [120, 220, 260, 420, 500, 600, 700, 800, 1000, 1150, 1500]}
EXTRA = '''()=>{const S=P52.scenes,T=T52;for(const k of [0,2,4])S['roll'+(k+1)]=()=>{S.roll2();const a=__HO;HO.clearEnding(a.view);a.newSim(null);a.view.cine=null;a.mode='play';a.view.fade=0;T.at(k,true,[1,2,3])};
 S.head=()=>{S.roll2();const a=__HO;a.newSim(null);a.view.cine=null;a.mode='play';a.view.fade=0;T.at(5,true,[1,2,3,4,5]);a.testInput=null;for(let i=0;i<6;i++)a.sim.wake(i);a.sim.ev.length=0;a.view.waves.length=0;const p=a.sim.p;p.x=900;p.y=3300;p.ball=false;a.view.snap();a.headScene()};}'''
GRAB = '''([n,f,prev])=>{const a=__HO;for(let i=prev;i<f;i++){__seed(i*7+1);a.frame(1/60)}__seed(99);a.view.draw();const c=document.querySelector('#gl');return [c.toDataURL('image/png').slice(22),a.view.cam.x,a.view.cam.y,a.view.cam.z,a.lastErr||null]}'''
def shots(pw, root, js):
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=A.dpr).new_page(); pg.add_init_script(SEED)
    pg.goto((pathlib.Path(root).resolve() / 'index.html').as_uri()); pg.wait_for_timeout(700)
    for f in ('shot_lib.js', 'bot.js', 'perf_lib.js'): pg.add_script_tag(path=str(here / f))
    pg.evaluate('(q)=>{__HO.hold=true;__HO.noBlur=true;__HO.noSave=true;__HO.opt.quality=q;__HO.applyOpt()}', A.q); pg.evaluate(EXTRA)
    if js: pg.evaluate(js)
    for n, fr in SHOTS.items():
        if A.only and not any(k in n for k in A.only.split(',')): continue
        pg.evaluate("(n)=>{__seed(5);__HO.view.time=0;__HO.acc=0;P52.scene(n)}", n); prev = 0
        for f in fr:
            r = pg.evaluate(GRAB, [n, f, prev]); prev = f
            yield f'{n}_{f}', Image.open(io.BytesIO(base64.b64decode(r[0]))).convert('RGB'), r[1:]
    b.close()
with sync_playwright() as pw:
    a = {k: (im, c) for k, im, c in shots(pw, A.a, '')}; tot = []
    for k, im, c in shots(pw, A.b, A.js):
        ref, c0 = a[k]
        if ref.size != im.size: print(k, '大きさがちがう', ref.size, im.size); continue
        dc = ImageChops.difference(ref, im); hs = dc.histogram(); N = im.size[0] * im.size[1]; mse = sum(n * (i % 256) ** 2 for i, n in enumerate(hs)) / (N * 3); mean = sum(n * (i % 256) for i, n in enumerate(hs)) / (N * 3); tot.append(mse)
        r, g, bl = dc.split(); d = ImageChops.lighter(ImageChops.lighter(r, g), bl); h = d.histogram(); over = lambda v: sum(h[v:]) / N * 100
        print(f'{k:12s} 平均差 {mean:.3f}  最大 {max(i for i in range(256) if h[i]):3d}  3以上 {over(3):6.2f}%  8以上 {over(8):5.2f}%  20以上 {over(20):5.3f}%  PSNR {99 if mse == 0 else 10 * math.log10(65025 / mse):.1f}dB', '' if all(abs(x - y) < 1e-6 for x, y in zip(c[:3], c0[:3])) else 'カメラがちがう', c[3] or '')
        if A.save: ref.save(out / f'{k}_a.png'); im.save(out / f'{k}_b.png'); d.point(lambda v: min(255, v * 12)).save(out / f'{k}_d.png')
    print('全体の PSNR', round(10 * math.log10(65025 / max(1e-9, sum(tot) / len(tot))), 1) if tot else '-')
