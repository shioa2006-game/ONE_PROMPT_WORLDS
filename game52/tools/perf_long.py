# 長時間プレイの検査。掘る・転がる・最後の転がりを1分ずつくり返し、こま間隔・メモリが悪くなっていかないかを見る。
#   python tools/perf_long.py [分数 12] [--root ゲームのフォルダ]
import sys, pathlib, argparse, subprocess
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); here = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser(); ap.add_argument('mins', nargs='?', type=int, default=12); ap.add_argument('--root', default=str(here.parent)); A = ap.parse_args()
def smi():
    try: return subprocess.run(['nvidia-smi', '--query-gpu=memory.used', '--format=csv,noheader,nounits'], capture_output=True, text=True, timeout=5).stdout.strip()
    except Exception: return '-'
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required']); pg = b.new_context(viewport={'width': 1920, 'height': 1080}).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((pathlib.Path(A.root).resolve() / 'index.html').as_uri()); pg.wait_for_timeout(1200)
    for f in ('shot_lib.js', 'bot.js', 'perf_lib.js'): pg.add_script_tag(path=str(here / f))
    pg.mouse.click(5, 5); pg.evaluate('()=>{__HO.noBlur=__HO.noSave=true;__HO.audio.start()}'); c = pg.context.new_cdp_session(pg)
    for m in range(A.mins):
        sc = ('dig', 'roll4', 'ride', 'bones')[m % 4]; pg.evaluate('(s)=>P52.scene(s)', sc); pg.wait_for_timeout(1500); r = pg.evaluate('()=>P52.rec(57000)'); c.send('HeapProfiler.collectGarbage'); h = pg.evaluate('()=>performance.memory.usedJSHeapSize/1048576')
        print(f"{m + 1:2d}分 {sc:6s} fps {r['fps']} p99 {r['p99']} 最大 {r['max']} 50ms超 {r['over50']}% JS {r['js']} 片付け後のメモリ {h:.1f}MB 粒 {r['parts']} GPUメモリ全体 {smi()}MB", r['err'] or '', flush=True)
    print('エラー', errs[:3]); b.close()
