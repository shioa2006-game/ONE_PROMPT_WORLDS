"""性能の測定。ほかの処理と同時に動かさないこと。1回に約90秒かかる（遅い条件では2分ほど）。
  python tools/measure.py                         このPCで［性能を測る］を動かし、結果の文章を出す
  python tools/measure.py --cpu 2                 CPU を 2分の1 に制限する
  python tools/measure.py --nogpu --size 1366x768 GPU を使わない描画・小さい画面
  python tools/measure.py --url "town=heavy&zoom=fit&time=night" --sec 20   アドレスで指定した場面だけを測る
CPU の制限は、ページのプログラムを遅くするだけで、GPU やメモリ、発熱は変わらない。内蔵GPUの実機の代わりにはならない。"""
import argparse, json, pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
a = argparse.ArgumentParser(); a.add_argument('--cpu', type=int, default=1); a.add_argument('--nogpu', action='store_true'); a.add_argument('--size', default='1920x1080')
a.add_argument('--url'); a.add_argument('--sec', type=float, default=20); a.add_argument('--json'); a = a.parse_args()
here = pathlib.Path(__file__).resolve().parent.parent; w, h = map(int, a.size.split('x'))
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
SOFT = ['--disable-gpu', '--disable-gpu-compositing', '--disable-accelerated-2d-canvas']
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=SOFT if a.nogpu else GPU); pg = b.new_page(viewport={'width': w, 'height': h}); errors = []
    pg.on('pageerror', lambda e: errors.append(e.message))
    if a.cpu > 1: pg.context.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': a.cpu})
    pg.goto((here / 'index.html').as_uri() + ('?' + a.url if a.url else '')); pg.wait_for_function('typeof Bench!=="undefined"&&Probe.summary()', timeout=60000)
    print(f'### 条件：CPU {"1/" + str(a.cpu) if a.cpu > 1 else "制限なし"}・{"GPUなし" if a.nogpu else "GPUあり"}・{w}×{h}')
    if a.url:
        pg.wait_for_function('Lab.ready||!Scene.perf.late', timeout=60000); pg.wait_for_timeout(3000); pg.evaluate('Probe.clear(1)'); pg.wait_for_timeout(a.sec * 1000)
        r = pg.evaluate('Probe.summary()'); f = lambda d, *k: '・'.join(f'{d[x]:.1f}' for x in k)
        print(f"{a.url}\nfps {r['fps']:.0f}　コマ間隔 95%・99%・最大 {f(r['gap'], 'p95', 'p99', 'max')}　1コマ全体 平均・95%・最大 {f(r['work'], 'mean', 'p95', 'max')}　34ms超 {r['over34']}／{r['frames']}"); print('内訳 ' + '　'.join(f'{k} {v:.2f}' for k, v in r['parts'].items()))
    else:
        r = pg.evaluate('Bench.run()'); print(r['text'] if r else '途中で止まりました：' + pg.inner_text('#benchNote')); r = r and {k: r[k] for k in ('env', 'rows', 'ops', 'ready', 'boot', 'marks')}
    if a.json: pathlib.Path(a.json).write_text(json.dumps(r, ensure_ascii=False), encoding='utf-8')
    if errors: print('ページのエラー', errors)
    b.close(); sys.exit(bool(errors) or not r)
