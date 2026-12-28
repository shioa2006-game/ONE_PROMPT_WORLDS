"""素材の描画負荷を測る。  python -B tools/bench.py [出力.json] [回数]
・ほかの検査や撮影と同時に走らせないこと（値が狂う）
・条件の順番は毎回入れ替え、時間の経過による偏りを散らす
・JS時間は描画命令を出すまでの時間で、GPU側の処理は含まない。GPU側の遅れはフレーム間隔に出る"""
import json
import random
import statistics as st
import sys
import time
from lab import lab

SIZES = ('1280×720', '1920×1080')


def cases():
    out = []
    add = lambda **k: out.append({'task': 'mix', 'n': 10, 'res': SIZES[0], 'ver': 'new', 'lod': 2, 'cache': True, **k})
    for res in SIZES:
        for n in (1, 10, 30):
            add(res=res, n=n, ver='old'); add(res=res, n=n); add(res=res, n=n, cache=False)
        add(task='tree', res=res, ver='old'); add(task='tree', res=res); add(task='tree', res=res, cache=False)
        add(task='stage', res=res, ver='old'); add(task='stage', res=res)
    for lod in (1, 0):
        add(res=SIZES[1], n=30, lod=lod); add(res=SIZES[1], n=30, lod=lod, cache=False)
        add(task='tree', res=SIZES[1], lod=lod); add(task='tree', res=SIZES[1], lod=lod, cache=False)
    for kind in ('rock', 'stone', 'bush', 'log'):
        add(task=kind, res=SIZES[1], n=10, cache=False)
    return out


key = lambda s: '|'.join(str(s[k]) for k in ('task', 'n', 'res', 'ver', 'lod', 'cache'))


def series(rounds, args, frames):
    """同じ条件を rounds 回。1回ごとにブラウザーを立ち上げ直す"""
    got, info = {}, {}
    for r in range(rounds):
        order = cases(); random.Random(100 + r).shuffle(order)
        with lab(1920, 1080, args=args) as page:
            info = page.evaluate("() => { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); lab.render({ tab: 'one' }); return { gpu: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '不明', dpr: devicePixelRatio, cores: navigator.hardwareConcurrency }; }")
            info['browser'] = page.browser_version
            page.evaluate("() => { window.benchCanvas = document.createElement('canvas'); document.body.append(benchCanvas); benchCanvas.style.cssText = 'position:fixed;inset:0;z-index:99'; }")
            page.evaluate("s => ObjectArt.bench.measure(benchCanvas, s, 40, 5)", order[0])  # 慣らし
            for s in order:
                got.setdefault(key(s), []).append(page.evaluate("([s, f]) => ObjectArt.bench.measure(benchCanvas, s, f, 12)", [s, frames]))
            if page.errors:
                raise SystemExit(page.errors[:3])
    return got, info


def brief(runs):
    mid = lambda f: st.median(f(r) for r in runs); span = lambda f: [round(min(f(r) for r in runs), 3), round(max(f(r) for r in runs), 3)]
    pick = {'js_mean': lambda r: r['js']['mean'], 'js_mid': lambda r: r['js']['mid'], 'js_p95': lambda r: r['js']['p95'], 'gap_mid': lambda r: r['gap']['mid'], 'gap_p95': lambda r: r['gap']['p95'], 'fps': lambda r: r['fps'], 'first': lambda r: r['first']}
    out = {k: {'mid': round(mid(f), 3), 'span': span(f)} for k, f in pick.items()}
    return {**{k: runs[0][k] for k in ('task', 'n', 'res', 'ver', 'lod', 'cache', 'images', 'evicted')}, 'mib': round(runs[0]['mib'], 2), **out}


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    path, rounds = (sys.argv[1] if len(sys.argv) > 1 else 'bench.json'), int(sys.argv[2]) if len(sys.argv) > 2 else 3
    t0 = time.time(); free = ['--disable-frame-rate-limit', '--disable-gpu-vsync']
    a, info = series(rounds, (), 60); b, _ = series(rounds, free, 60)
    data = {'date': time.strftime('%Y-%m-%d %H:%M'), 'env': info, 'rounds': rounds, 'frames': 60, 'vsync60': [brief(v) for v in a.values()], 'free': [brief(v) for v in b.values()]}
    order = [key(s) for s in cases()]
    for k in ('vsync60', 'free'):
        data[k].sort(key=lambda r: order.index('|'.join([r['task'], str(r['n'] if r['task'] not in ('tree', 'stage') else 10), r['res'], r['ver'], str(r['lod']), str(r['cache'])])))
    json.dump(data, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    print(info, f'{time.time() - t0:.0f}秒')
    for name in ('vsync60', 'free'):
        print(name)
        for r in data[name]:
            print(f"{r['task']:5} {r['n']:2} {r['res']:9} {r['ver']} 品質{r['lod']} 保存{int(r['cache'])}  JS平均 {r['js_mean']['mid']:.3f} {r['js_mean']['span']}  p95 {r['js_p95']['mid']:.2f}  間隔 {r['gap_mid']['mid']:.2f} p95 {r['gap_p95']['mid']:.2f}  fps {r['fps']['mid']:.0f}  初回 {r['first']['mid']:.1f}  {r['images']}枚 {r['mib']}MiB")
