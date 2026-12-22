# 性能の測定。決まった場面を自動で動かし、こま間隔・JavaScript の時間・GPU の時間を取る。
#   python tools/perf_bench.py [--root ゲームのフォルダ] [--browser msedge|chrome] [--headed] [--size 1920x1080] [--dpr 1]
#        [--hwoff] [--q 1] [--scenes dig,roll4,ride] [--secs 12] [--reps 1] [--gpu] [--steady] [--burst] [--parts 回数] [--sound] [--out 結果.jsonl] [--label 名前]
# --gpu はふだんの速さで動かしたときの GPU 時間、--steady は GPU のクロックが上がりきった状態での GPU 時間（版の比較用）。
# 画質は実際の設定値（きれい 1 / ふつう 0.75 / かるい 0.5）を使う。ほかの重い処理を止めてから使うこと。
# --hwoff は、ブラウザの設定「ハードウェア アクセラレーション」を切った一時プロファイルで開く（描画がCPUになる）。
# ブラウザは毎回まっさらな一時プロファイルで開くので、ふだんのセーブデータや設定には触れない。
import sys, json, pathlib, argparse, subprocess, threading, time, tempfile
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('--root', default=str(here.parent)); ap.add_argument('--browser', default='msedge'); ap.add_argument('--headed', action='store_true')
ap.add_argument('--size', default='1920x1080'); ap.add_argument('--dpr', type=float, default=1); ap.add_argument('--q', type=float, default=1)
ap.add_argument('--scenes', default='title,walk,dig,bones,roll2,roll4,roll6,ride,ending'); ap.add_argument('--secs', type=float, default=12); ap.add_argument('--reps', type=int, default=1)
ap.add_argument('--gpu', action='store_true'); ap.add_argument('--steady', action='store_true'); ap.add_argument('--burst', action='store_true'); ap.add_argument('--parts', type=int, default=0); ap.add_argument('--sound', action='store_true'); ap.add_argument('--out'); ap.add_argument('--label', default='')
ap.add_argument('--warm', type=float, default=2); ap.add_argument('--flags', default=''); ap.add_argument('--hwoff', action='store_true')
A = ap.parse_args(); W, H = map(int, A.size.split('x')); url = (pathlib.Path(A.root).resolve() / 'index.html').as_uri()

class Smi(threading.Thread):  # GPU の動作クロックと使用率（NVIDIA だけ）
    def __init__(s): super().__init__(daemon=True); s.v = []; s.on = True
    def run(s):
        while s.on:
            try: s.v.append([float(x) for x in subprocess.run(['nvidia-smi', '--query-gpu=clocks.gr,utilization.gpu,memory.used', '--format=csv,noheader,nounits'], capture_output=True, text=True, timeout=5).stdout.strip().split(',')])
            except Exception: return
            time.sleep(1)
    def get(s): v = s.v; s.v = []; return [round(sum(c) / len(v)) for c in zip(*v)] if v else None

args = ['--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info'] + ([] if A.headed else ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']) + [x for x in A.flags.split(' ') if x]
if A.headed: args += ['--window-position=0,0', f'--window-size={W},{H}', '--start-fullscreen']
smi = Smi(); smi.start()
with sync_playwright() as pw:
    if A.hwoff:
        td = tempfile.mkdtemp(prefix='p52_'); (pathlib.Path(td) / 'Local State').write_text(json.dumps({'hardware_acceleration_mode': {'enabled': False}, 'hardware_acceleration_mode_previous': False}), encoding='utf-8')
        kw = {'no_viewport': True} if A.headed else {'viewport': {'width': W, 'height': H}, 'device_scale_factor': A.dpr}
        args = [x for x in args if x not in ('--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization')]
        b = ctx = pw.chromium.launch_persistent_context(td, channel=A.browser, headless=not A.headed, args=args, **kw, ignore_default_args=['--enable-unsafe-swiftshader']); ver = b.browser.version if b.browser else A.browser
    else:
        b = pw.chromium.launch(channel=A.browser, headless=not A.headed, args=args); ver = b.version
        ctx = b.new_context(no_viewport=True) if A.headed else b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=A.dpr)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(1200)
    for f in ('shot_lib.js', 'bot.js', 'perf_lib.js'): pg.add_script_tag(path=str(here / f))
    pg.evaluate('(q)=>{__HO.noBlur=true;__HO.noSave=true;__HO.opt.quality=q;__HO.applyOpt()}', A.q)
    if A.sound: pg.mouse.click(5, 5); pg.evaluate('()=>__HO.audio.start()')
    info = pg.evaluate('()=>P52.info()'); print(ver, json.dumps(info, ensure_ascii=False))
    for sc in A.scenes.split(','):
        for rep in range(A.reps):
            pg.evaluate('(n)=>P52.scene(n)', sc); pg.wait_for_timeout(int(A.warm * 1000)); smi.get()
            r = {'label': A.label, 'browser': A.browser + ' ' + ver, 'hwoff': A.hwoff, 'headed': A.headed, 'size': A.size, 'dpr': info['dpr'], 'q': A.q, 'scene': sc, 'rep': rep}
            if A.gpu:
                if not pg.evaluate('()=>P52.gpuOn()'): print('GPU タイマーが使えない'); break
                pg.evaluate('()=>P52.gpuRead()'); pg.wait_for_timeout(int(A.secs * 1000)); r['gpu'] = pg.evaluate('()=>P52.gpuRead()')
            elif A.steady: r['steady'] = pg.evaluate('(ms)=>P52.steady(ms)', A.secs * 1000)
            elif A.burst: r['burst'] = [pg.evaluate('()=>P52.burst(150)') for _ in range(3)]
            elif A.parts: pg.evaluate('()=>{__HO.hold=true}'); r['parts'] = pg.evaluate('(n)=>P52.parts(n)', A.parts); pg.evaluate('()=>{__HO.hold=false}')
            else: r.update(pg.evaluate('(ms)=>P52.rec(ms)', A.secs * 1000))
            r['smi'] = smi.get()
            print(json.dumps({k: v for k, v in r.items() if k not in ('browser', 'headed', 'dpr', 'hwoff')}, ensure_ascii=False), flush=True)
            if A.out: open(A.out, 'a', encoding='utf-8').write(json.dumps(r, ensure_ascii=False) + '\n')
    if errs: print('ページのエラー', errs[:5])
    b.close()
smi.on = False
