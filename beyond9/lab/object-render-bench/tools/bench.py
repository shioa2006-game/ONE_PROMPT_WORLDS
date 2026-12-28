"""描画方式の性能を測る。  python -B tools/bench.py 組 [出力フォルダー]
組：objects（小物30・100点、木12本）　grove（木立50本のまとめ方）　places（本編の場所）　grand・phone・free・dpr2（複合場面と画面の大きさ）
　　load・boot（場面の読み込み、起動から最初の場面まで）　move（場面の往復・大きさの変更・長時間）　magic（状態が変わる瞬間）　fit（書き出した背景の持ち方）
　　make（1点ずつの生成と作り込み）　cache（保存の上限）　memory（GPU の使用量）　idle（止まった場面の描き直し）　cpu4・nogpu（遅い環境のまね）
・ほかの検査・撮影・計測と同時に走らせない（値が狂う）
・1条件を3回、毎回ブラウザーを立ち上げ直して測る。条件の順番は毎回入れ替える
・JS時間は描画命令を出し終えるまで。GPU の遅れは更新の間隔と「描き終わるまで」に出る"""
import json
import random
import statistics as st
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from room import GPU, ROOT, room, served

ROUNDS = 3
FREE = ['--disable-frame-rate-limit', '--disable-gpu-vsync']
HD, FHD, QHD = [1280, 720], [1920, 1080], [2560, 1440]
ONE = """async ([o, size, opt]) => { const RB = RenderBench, S = RB.scene, M = RB.meter, cv = lab.pane.l.cv, s = S.base({ still: false, ...o }); RB.files.format = opt.format || 'lossless'; const enter = await M.enter(cv, s, size, { files: true }); const run = await M.run(cv, s, { frames: opt.frames || 60, warm: 8, limit: opt.limit || 2600 }); delete run.list; const held = S.held(s); return { total: enter.total, first: enter.first, stop: enter.gap, prepare: enter.prepare, run, held }; }"""
READY = "() => { lab.change('tab', 'bench'); document.getElementById('sheet').hidden = true; const c = lab.pane.l.cv; c.getContext('2d').fillRect(0, 0, 9, 9); RenderBench.meter.settle(c); RenderBench.meter.settle(c); }"
mid = lambda a: st.median(a)


def quiet(page):
    if page.errors:
        raise SystemExit(page.errors[:3])


def rounds(cases, args=(), n=ROUNDS, before=None, **kw):
    """cases：[名前, 条件, 大きさ, 追加の指定]。名前ごとに n 回の結果を並べて返す"""
    got = {}
    for r in range(n):
        order = list(cases); random.Random(70 + r).shuffle(order)
        with room(1280, 720, args=args, **kw) as page:
            page.evaluate(READY); before and before(page); page.evaluate(ONE, [order[0][1], order[0][2], {'frames': 20}])  # 慣らし
            for name, o, size, opt in order:
                got.setdefault(name, []).append(page.evaluate(ONE, [o, size, opt]))
            quiet(page); info = {**page.evaluate('() => RenderBench.meter.info()'), 'browser': page.version}
    return got, info


def brief(runs):
    f = lambda pick, d=2: round(mid([pick(r) for r in runs]), d); span = lambda pick, d=2: [round(min(pick(r) for r in runs), d), round(max(pick(r) for r in runs), d)]; r0 = runs[-1]
    return {'js': f(lambda r: r['run']['js']['mean']), 'js_span': span(lambda r: r['run']['js']['mean']), 'js_mid': f(lambda r: r['run']['js']['mid']), 'js_p95': f(lambda r: r['run']['js']['p95']), 'js_max': f(lambda r: r['run']['js']['max']), 'gap': f(lambda r: r['run']['gap']['mid']), 'gap_p95': f(lambda r: r['run']['gap']['p95']), 'gap_max': f(lambda r: r['run']['gap']['max']), 'fps': f(lambda r: r['run']['fps'], 1), 'js16': f(lambda r: r['run']['js16'], 3), 'late1': f(lambda r: r['run']['late1'], 3), 'late2': f(lambda r: r['run']['late2'], 3),
            'enter': f(lambda r: r['total'], 0), 'enter_span': span(lambda r: r['total'], 0), 'stop': f(lambda r: r['stop'], 0), 'images': r0['held']['images'], 'mpx': round(r0['held']['pixels'] / 1e6, 2), 'mib': round(r0['held']['pixels'] * 4 / 1048576, 1), 'misses': r0['run']['misses'], 'direct': r0['run']['direct'], 'evicted': r0['run']['evicted'], 'fallback': r0['run']['fallback'], 'frames': r0['run']['frames']}


def table(cases, **kw):
    got, info = rounds(cases, **kw); out = {c[0]: brief(got[c[0]]) for c in cases}
    for k, r in out.items():
        print(f"{k:34} JS {r['js']:7.2f} {str(r['js_span']):18} 遅い5% {r['js_p95']:6.1f} 最大 {r['js_max']:6.1f}｜間隔 {r['gap']:6.1f} 遅い5% {r['gap_p95']:6.1f}｜{r['fps']:6.1f}fps 取りこぼし {r['late1']:.0%}｜入る {r['enter']:5.0f} 停止 {r['stop']:4.0f}｜{r['images']:3}枚 {r['mib']:6.1f}MiB 作り直し{r['misses']} 直接{r['direct']} 代用{r['fallback']}")
    return {'env': info, 'rows': out}


def objects():
    out = []
    for n, v, label in ((30, 'few', '30点・24種'), (100, 'few', '100点・24種'), (100, 'many', '100点・100種')):
        out += [[f'小物{label} {w}', {'scene': 'field', 'n': n, 'variety': v, 'way': w}, FHD, {}] for w in ('A', 'B', 'B2', 'C')]
    return table(out + [[f'木12本 {w}', {'scene': 'stand', 'way': w}, FHD, {}] for w in ('A', 'B', 'B2', 'C')])


def grove(size=FHD, args=(), n=ROUNDS):
    g = lambda name, w, pack, v='many': [f'{name} {w}', {'scene': 'grove', 'way': w, 'pack': pack, 'variety': v}, size, {}]
    return table([g('50本を1本ずつ', w, 'each') for w in ('A', 'B', 'B2', 'C')] + [g('50本・少数を使い回す', w, 'each', 'few') for w in ('B', 'B2', 'C')] + [g('歩く帯だけ1本ずつ', w, 'bands') for w in ('A', 'B', 'B2', 'C')] + [g('森を1枚に', w, 'sheet') for w in ('B2', 'C')], args=args, n=n)


def places():
    p = lambda i, w, t='day': [f'{i} {t} {w}', {'scene': i, 'way': w, 'time': t}, FHD, {}]
    return table([p(i, w) for i in ('court', 'hill', 'forest', 'gorge') for w in ('A', 'B', 'C', 'D')] + [p('court', w, 'night') for w in ('A', 'B', 'C', 'D')])


GRAND = lambda size, w: [f'{size[0]}×{size[1]} {w}', {'scene': 'grand', 'way': w, 'time': 'dusk', 't': 6}, size, {}]
WAYS = ('A', 'B', 'B2', 'C', 'C2', 'D')


def grand():
    return table([GRAND(z, w) for z in (HD, FHD, QHD) for w in (WAYS if z != HD else ('A', 'B2', 'D'))])


def phone():
    """スマホの横画面に相当する大きさ（844×390 の2倍）。大きさだけで、実機ではない"""
    return table([GRAND([1688, 780], w) for w in WAYS])


def free():
    """更新回数の上限を外したとき"""
    return table([GRAND(z, w) for z in (FHD, QHD) for w in WAYS], args=FREE)


def dpr2():
    """画面の倍率2（1280×720 の表示に 2560×1440 で描く）"""
    return table([GRAND(QHD, w) for w in ('B2', 'C', 'C2', 'D')], scale=2)


def fit():
    """書き出した背景を、そのまま持つか、読むときに画面の大きさへ縮めて持つか"""
    return table([[f'{i} {z[0]}×{z[1]} {w}', {'scene': i, 'way': w}, z, {}] for i in ('grove', 'court') for z in (HD, FHD) for w in ('C', 'C2')])


def load():
    """何も読んでいない状態から、最初の1枚を描き終えるまで。通信は手元の http に遅さを足したもの"""
    nets = {'手元のhttp': None, '20Mbps・往復40ms': (20, 40), '5Mbps・往復80ms': (5, 80)}; out = {}
    ways = [('A', 'lossless'), ('B', 'lossless'), ('B2', 'lossless'), ('C', 'lossless'), ('C', 'lossy'), ('C2', 'lossless'), ('D', 'lossless')]
    for r in range(ROUNDS):
        for net, v in nets.items():
            with room(1280, 720) as page:
                page.evaluate(READY); cdp = page.context.new_cdp_session(page); cdp.send('Network.enable'); cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
                if v:
                    cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': v[1], 'downloadThroughput': v[0] * 125000, 'uploadThroughput': 125000})
                jobs = [(s, w, f) for s in ('grove', 'court') for w, f in ways if not (v and w in ('A', 'B', 'B2') or v and s == 'court' and w == 'D')]; random.Random(r).shuffle(jobs)
                page.evaluate(ONE, [{'scene': 'field', 'way': 'A'}, FHD, {'frames': 20}])  # 慣らし。起動直後の1回だけにかかる時間は boot で測る
                for scene, w, f in jobs:
                    out.setdefault(f'{scene}|{w}{"" if f == "lossless" else " 品質90"}|{net}', []).append(page.evaluate(ONE, [{'scene': scene, 'way': w}, FHD, {'format': f, 'frames': 3}]))
                if r == 0:  # ページそのもの（コード一式）の読み込み
                    page.goto(page.home + '?tab=bench'); page.wait_for_function('() => window.lab'); out[f'page|{net}'] = page.evaluate("() => { const n = performance.getEntriesByType('navigation')[0], r = performance.getEntriesByType('resource').filter(e => /\\.(js|css|svg)/.test(e.name)); return { ready: n.domContentLoadedEventEnd, files: r.length + 1, bytes: r.reduce((a, e) => a + e.decodedBodySize, n.decodedBodySize) }; }")
                quiet(page)
    rows = {}
    for k, runs in sorted(out.items()):
        if k.startswith('page'):
            rows[k] = runs; print(k, runs); continue
        l = [(x['prepare'] or {}).get('load') or {'wall': 0, 'decode': 0, 'bytes': 0, 'count': 0} for x in runs]; rows[k] = {'total': round(mid([x['total'] for x in runs])), 'span': [round(min(x['total'] for x in runs)), round(max(x['total'] for x in runs))], 'stop': round(mid([x['stop'] for x in runs])), 'first': round(mid([x['first'] for x in runs]), 1), 'read': round(mid([x['wall'] for x in l])), 'decode_sum': round(mid([x['decode'] for x in l])), 'bytes': l[0]['bytes'], 'files': l[0]['count']}
        q = rows[k]; print(f"{k:34} 全体 {q['total']:5} {q['span']}　最長の停止 {q['stop']:4}　読み込み {q['read']:5}（展開の合計 {q['decode_sum']}）　{q['files']}枚 {q['bytes'] / 1e6:.2f}MB　最初の1枚 {q['first']}")
    return rows


def boot():
    """ブラウザーを起動し、ページを開き始めてから、最初の場面が画面に出るまで。毎回まっさらな状態で始める。
    画素の読み戻しは初回だけ約1秒かかるので使わず、描いたあと画面更新を2回待った時刻で測る"""
    JS = """async ([o, format]) => { const RB = RenderBench, S = RB.scene, cv = lab.pane.l.cv; RB.files.format = format; cv.width = 1920; cv.height = 1080; const s = S.base({ still: false, ...o }), code = performance.now(); await S.prepare(s, 1920); S.paint(cv.getContext('2d'), s); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return { code, total: performance.now() }; }"""
    got = {}; cases = [(s, w, f, n) for s, ws in (('grove', (('B2', 'lossless'), ('C', 'lossless'), ('C', 'lossy'), ('D', 'lossless'))), ('court', (('B2', 'lossless'), ('C', 'lossless')))) for w, f in ws for n in (None, (20, 40))]
    with sync_playwright() as p, served() as home:
        for r in range(ROUNDS):
            random.Random(r).shuffle(cases)
            for scene, w, f, net in cases:
                browser = p.chromium.launch(channel='msedge', args=GPU); page = browser.new_page(viewport={'width': 1280, 'height': 720}); cdp = page.context.new_cdp_session(page); cdp.send('Network.enable')
                if net:
                    cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': net[1], 'downloadThroughput': net[0] * 125000, 'uploadThroughput': 125000})
                page.goto(home + '?tab=bench', wait_until='domcontentloaded'); got.setdefault(f"{scene}|{w}{'' if f == 'lossless' else ' 品質90'}|{'20Mbps・往復40ms' if net else '手元のhttp'}", []).append(page.evaluate(JS, [{'scene': scene, 'way': w}, f])); browser.close()
    rows = {k: {'code': round(mid([x['code'] for x in v])), 'total': round(mid([x['total'] for x in v])), 'span': [round(min(x['total'] for x in v)), round(max(x['total'] for x in v))]} for k, v in sorted(got.items())}
    for k, v in rows.items():
        print(f"{k:32} コードを読み終わる {v['code']:5}　最初の場面が出る {v['total']:5} {v['span']}")
    return rows


def idle():
    """動きのない場面を、毎フレーム描き直すか、1回だけ描いて止めるか。4秒間に使った CPU 時間の割合"""
    JS = """async ([o, loop]) => { const S = RenderBench.scene, cv = lab.pane.l.cv, c = cv.getContext('2d'); cv.width = 1920; cv.height = 1080; S.reset(); const s = S.base({ still: true, ...o }); if (s.way !== 'A') await S.prepare(s, 1920); S.paint(c, s); window.going = loop; const f = () => { if (!window.going) return; S.paint(c, s); requestAnimationFrame(f); }; requestAnimationFrame(f); }"""
    got = {}
    for r in range(ROUNDS):
        with room(1280, 720) as page:
            page.evaluate(READY); cdp = page.context.browser.new_browser_cdp_session(); used = lambda: {k: sum(p['cpuTime'] for p in cdp.send('SystemInfo.getProcessInfo')['processInfo'] if p['type'] == k) for k in ('renderer', 'GPU')}
            jobs = [(s, w, loop) for s in ('court', 'grand') for w, loop in (('A', True), ('B2', True), ('B2', False))]; random.Random(r).shuffle(jobs)
            for s, w, loop in jobs:
                page.evaluate(JS, [{'scene': s, 'way': w}, loop]); page.wait_for_timeout(400); a = used(); t = time.time(); page.wait_for_timeout(4000); b = used(); d = time.time() - t; page.evaluate('() => { going = false; }')
                got.setdefault(f"{s} {w} {'毎フレーム' if loop else '止める'}", []).append({k: (b[k] - a[k]) / d for k in a})
            quiet(page)
    rows = {k: {n: round(mid([x[n] for x in v]) * 100, 1) for n in ('renderer', 'GPU')} for k, v in sorted(got.items())}
    for k, v in rows.items():
        print(f"{k:22} 画面側 {v['renderer']}%　GPU側の処理 {v['GPU']}%（CPU 1コアに対する割合）")
    return rows


def move():
    """場面の往復と、画面の大きさの変更。1回目＝何もない状態、2回目以降＝前に作った物が残っている状態"""
    JS = """async way => { const RB = RenderBench, S = RB.scene, M = RB.meter, cv = lab.pane.l.cv, c = cv.getContext('2d'), out = {}; cv.width = 1920; cv.height = 1080; S.reset(); const go = async (name, o, w = 1920) => { cv.width = w; cv.height = w * 9 / 16; const s = S.base({ way, still: false, ...o }); S.needs(s); const t = performance.now(), [, gap] = await M.watch(async () => { if (way !== 'B') await S.prepare(s, w); else RB.layers.trim(S.board(s.scene), w / 1600); S.paint(c, s); M.settle(cv); }); out[name] = { ms: Math.round(performance.now() - t), stop: Math.round(gap) }; };
      await go('中庭（1回目）', { scene: 'court' }); await go('木立（1回目）', { scene: 'grove' }); await go('中庭（2回目）', { scene: 'court' }); await go('木立（2回目）', { scene: 'grove' }); await go('昼から夜へ', { scene: 'grove', time: 'night' }); await go('1280×720へ変更', { scene: 'grove' }, 1280); await go('1920×1080へ戻す', { scene: 'grove' }); S.reset(); return out; }"""
    LONG = """async way => { const RB = RenderBench, S = RB.scene, cv = lab.pane.l.cv, c = cv.getContext('2d'), out = []; cv.width = 1920; cv.height = 1080; S.reset(); for (let n = 0; n < 24; n++) { for (const scene of ['court', 'hill', 'forest', 'gorge', 'grove', 'magic']) { const s = S.base({ way, scene, still: false }); await S.prepare(s, 1920); RB.files.drop(new Set(S.fileKeys(s, 1920))); for (let i = 0; i < 4; i++) { S.paint(c, { ...s, t: i * 2 }); await new Promise(requestAnimationFrame); } } const m = S.memory(); out.push({ heap: +(m.heap / 1048576).toFixed(1), mpx: +((m.lru + m.keep + m.layers + m.files) / 1e6).toFixed(1), images: m.images }); } S.reset(); return out; }"""
    got = {}; long = {}
    for r in range(ROUNDS):
        with room(1280, 720) as page:
            page.evaluate(READY); ways = ['B', 'B2', 'C', 'D']; random.Random(r).shuffle(ways)
            for w in ways:
                for k, v in page.evaluate(JS, w).items():
                    got.setdefault(w, {}).setdefault(k, []).append(v)
            quiet(page)
    for w in ('B2', 'D'):
        with room(1280, 720, args=['--js-flags=--expose-gc']) as page:
            page.evaluate(READY); long[w] = page.evaluate(LONG, w); page.evaluate('() => gc()'); long[w + '_後始末のあと'] = page.evaluate('() => +(performance.memory.usedJSHeapSize / 1048576).toFixed(1)'); quiet(page)
    rows = {w: {k: {'ms': mid([x['ms'] for x in v]), 'stop': mid([x['stop'] for x in v])} for k, v in d.items()} for w, d in got.items()}
    for w, d in sorted(rows.items()):
        print(w, '　'.join(f"{k} {v['ms']}ms（停止{v['stop']}）" for k, v in d.items()))
    for w in ('B2', 'D'):
        print('往復24周', w, '最初', long[w][0], '12周目', long[w][11], '最後', long[w][-1], '後始末のあと', long[w + '_後始末のあと'], 'MiB')
    return {'switch': rows, 'long': long}


def magic():
    """魔法の時間割12秒を通しで描き、変わり始めの1枚と、変わっている最中の重さを分けて記録する"""
    JS = """async ([way, states]) => { const RB = RenderBench, S = RB.scene, cv = lab.pane.l.cv, c = cv.getContext('2d'); cv.width = 1920; cv.height = 1080; S.reset(); const s = S.base({ way, scene: 'magic', still: false }), starts = Object.values(S.SPELLS).flat().map(v => [v[0], v[1], v[2]]); if (way !== 'A' && way !== 'B') await S.prepare(s, 1920, { states }); for (let i = 0; i < 5; i++) { S.paint(c, s); await new Promise(requestAnimationFrame); } const rows = []; let last = 0; for (let i = 0; i < 480; i++) { const t = i / 40, now = await new Promise(requestAnimationFrame), a = performance.now(); S.paint(c, { ...s, t }); rows.push([t, performance.now() - a, last ? now - last : 16.7]); last = now; }
      const kind = t => { for (const [a, , d] of starts) { if (t >= a - 1e-6 && t < a + .024) return 'start'; if (t >= a && t < a + d) return 'during'; } return 'still'; }, out = {}; for (const [t, js, gap] of rows) { const k = kind(t); (out[k] = out[k] || { js: [], gap: [] }).js.push(js); out[k].gap.push(gap); } const M = RB.meter, r = {}; for (const k in out) r[k] = { js: M.stat(out[k].js), gap: M.stat(out[k].gap), n: out[k].js.length }; r.late = rows.filter(v => v[2] > 25).length; r.held = S.held(s); S.reset(); return r; }"""
    got = {}
    for r in range(ROUNDS):
        with room(1280, 720) as page:
            page.evaluate(READY); jobs = [('A', True), ('B', True), ('B2', False), ('B2', True), ('C', True), ('D', True)]; random.Random(r).shuffle(jobs)
            for w, pre in jobs:
                got.setdefault(w + ('' if pre else ' 状態は先に作らない'), []).append(page.evaluate(JS, [w, pre]))
            quiet(page)
    rows = {}
    for w, runs in sorted(got.items()):
        rows[w] = {k: {'mean': round(mid([x[k]['js']['mean'] for x in runs]), 2), 'max': round(mid([x[k]['js']['max'] for x in runs]), 1), 'gap_max': round(mid([x[k]['gap']['max'] for x in runs]), 1)} for k in ('still', 'start', 'during')}; rows[w]['late'] = mid([x['late'] for x in runs]); rows[w]['mib'] = round(runs[0]['held']['pixels'] * 4 / 1048576, 1)
        print(f'{w:18}', '　'.join(f"{n} 平均{rows[w][k]['mean']} 最大{rows[w][k]['max']}" for k, n in (('still', '変化なし'), ('start', '変わり始め'), ('during', '変化中'))), '取りこぼし', rows[w]['late'], '／480枚', rows[w]['mib'], 'MiB')
    return rows


def make():
    """1点の生成を、形の計算・描画命令・描き終わりに分ける。作り込み3段階も同じ方法で"""
    JS = """base => { const RB = RenderBench, M = RB.meter, K = ObjectArt.kinds, out = {}; for (const [kind, role, z] of [['rock', 'target', 1.2], ['stone', 'target', 1.2], ['bush', 'target', 1.2], ['log', 'target', 1.2], ['tree', 'scenery', 1.2]]) for (const lod of [2, 1, 0]) { let a = 0, b = 0, c = 0, px = 0; const n = 12; for (let i = 0; i < n; i++) { const seed = ++base, t0 = performance.now(); K[kind].shape(seed, { lod }); const t1 = performance.now(), p = RB.picture(kind, seed, { role, lod }, z), t2 = performance.now(); M.settle(p.cv); const t3 = performance.now(); a += t1 - t0; b += t2 - t1; c += t3 - t2; px += p.w * p.h; p.cv.width = 0; } out[kind + '|' + lod] = [a / n, b / n, c / n, px / n]; } let e = 0; for (let i = 0; i < 20; i++) { const k = document.createElement('canvas'); k.width = k.height = 300; k.getContext('2d').fillRect(0, 0, 9, 9); const t = performance.now(); M.settle(k); e += performance.now() - t; } out.settle = e / 20;
      const L = RB.layers; for (const [id, n] of Object.entries(L.defs).flatMap(([id, d]) => Object.keys(d).map(n => [id, n]))) for (const lod of [2, 0]) { L.lod = lod; L.clear(); const t = performance.now(), b = L.bake(id, n, 1.2), t1 = performance.now(); M.settle(b.cv); out[`layer ${id}/${n}|${lod}`] = [t1 - t, performance.now() - t1]; } L.lod = 2; L.clear(); return out; }"""
    runs = []
    for _ in range(ROUNDS):
        with room(1280, 720) as page:
            page.evaluate(READY); page.evaluate(JS, 6000); runs.append(page.evaluate(JS, 9000)); quiet(page)  # 慣らしと違う番号で測る。同じ番号だと、形の計算が使い回されて0になる
    rows = {k: [round(mid([r[k][i] for r in runs]), 2) for i in range(len(v))] if isinstance(v, list) else round(mid([r[k] for r in runs]), 2) for k, v in runs[0].items()}
    for k, v in rows.items():
        print(f'{k:24}', v)
    return rows


def cache():
    JS = """async () => { const A = ObjectArt, B = A.bench, RB = RenderBench, K = RB.keep, cv = lab.pane.l.cv, c = cv.getContext('2d'), out = { sweep: [], runs: [] };
      const set = (res, base) => { const s = { task: 'tree', res, ver: 'new', lod: 2, cache: true, n: 4 }; return [s, [...B.items(s, base), ...B.items({ ...s, task: 'mix' }, base)]]; }, clear = () => { A.bank.clear(); K.clear(); K.scene = ''; };
      for (const res of ['1920×1080', '2560×1440']) for (let base = 0; base < 20000; base += 1000) { const [w, h] = res.split('×').map(Number); cv.width = w; cv.height = h; const [s, items] = set(res, base); clear(); Object.assign(RB.route, { mode: 'lru', tree: null }); B.paint(c, s, 0, items); const m = A.bank.meter, a = { ...m }; B.paint(c, s, 0, items); let need = 0; const k = w / 1600; items.forEach(it => { const v = A.world.view(it, 0), G = A.kinds[it.kind].shape(it.seed, {}), b = A.kinds[it.kind].box(G), q = Math.max(.25, Math.ceil(v.k * k * 4 - .02) / 4); need += Math.ceil((b.x1 - b.x0 + 12) * q) * Math.ceil((b.y1 - b.y0 + 12) * q); }); out.sweep.push({ res, base, need, hits: m.hits - a.hits, misses: m.misses - a.misses }); }
      for (const [res, base] of [['1920×1080', 3000], ['2560×1440', 1000], ['2560×1440', 3000]]) for (const mode of ['lru', 'keep', 'keep小']) { const [w, h] = res.split('×').map(Number); cv.width = w; cv.height = h; const [s, items] = set(res, base), was = K.limit.pixels; clear(); if (mode === 'keep小') K.limit.pixels = 4e6; Object.assign(RB.route, { mode: mode === 'lru' ? 'lru' : 'keep', tree: null }); const draw = () => { K.frame++; B.paint(c, s, 0, items); }; draw(); const r = await RB.meter.run(cv, {}, { frames: 40, warm: 4, limit: 5000, draw }); const n = r.frames; out.runs.push({ res, base, mode, rate: r.hits / (r.hits + r.misses + r.direct), hits: r.hits / n, misses: r.misses / n, direct: r.direct / n, evicted: r.evicted / n, images: mode === 'lru' ? A.bank.size : K.store.size, pixels: mode === 'lru' ? A.bank.meter.pixels : K.pixels, js: r.js.mean, gap: r.gap.mid, fps: r.fps }); K.limit.pixels = was; } clear(); return out; }"""
    with room(1280, 720) as page:
        page.evaluate(READY); d = page.evaluate(JS); quiet(page)
    for res in ('1920×1080', '2560×1440'):
        s = [x for x in d['sweep'] if x['res'] == res]; bad = [x['base'] for x in s if x['misses']]; print(res, f"基準値20通りのうち作り直しが起きる {len(bad)}通り {bad}　必要な画素数 {min(x['need'] for x in s) / 1e4:.0f}万〜{max(x['need'] for x in s) / 1e4:.0f}万")
    for r in d['runs']:
        print(f"{r['res']} 基準値{r['base']} {r['mode']:6} 命中率 {r['rate']:.0%}　1枚あたり 使い回し{r['hits']:.0f} 作り直し{r['misses']:.0f} 直接{r['direct']:.0f} 破棄{r['evicted']:.0f}　保存 {r['images']}枚 {r['pixels'] / 1e4:.0f}万画素 {r['pixels'] * 4 / 1048576:.1f}MiB　JS {r['js']:.1f}ms 間隔 {r['gap']:.0f}ms {r['fps']:.0f}fps")
    return d


def memory():
    """Windows の性能カウンターから、このブラウザーの GPU プロセスが使う専用メモリを読む。
    描き続けている間に3回読んで中央値をとり、同じ大きさの無地を描き続けたときとの差を出す。
    値はブラウザーごとに分かれるので、同時に測ってよい"""
    def used(pid):
        cmd = f"(Get-Counter '\\GPU Process Memory(pid_{pid}_*)\\Dedicated Usage' -SampleInterval 1 -MaxSamples 3) | % {{ ($_.CounterSamples | Measure-Object CookedValue -Sum).Sum }}"
        return mid([float(v) for v in subprocess.run(['powershell', '-NoProfile', '-Command', cmd], capture_output=True, text=True).stdout.split()]) / 1048576
    BLANK = "([w, h]) => { RenderBench.scene.reset(); lab.pane.r.cv.width = 1; const c = lab.pane.l.cv, g = c.getContext('2d'); c.width = w; c.height = h; window.going = 1; let i = 0; const f = () => { if (going !== 1) return; g.fillStyle = i++ % 2 ? '#123' : '#124'; g.fillRect(0, 0, w, h); requestAnimationFrame(f); }; f(); }"
    LOOP = "async ([o, w, h]) => { going = 2; const S = RenderBench.scene, cv = lab.pane.l.cv, c = cv.getContext('2d'); const s = S.base({ still: false, ...o }); S.reset(); await S.prepare(s, w); let i = 0; const f = () => { if (going !== 2) return; S.paint(c, { ...s, t: i++ / 60 % 12 }); requestAnimationFrame(f); }; f(); await new Promise(r => setTimeout(r, 1200)); return S.held(s).pixels * 4 / 1048576; }"
    def one(case):
        scene, w, pack, size = case
        with room(1280, 720, '?tab=bench') as page:  # 見本の場面を出さない画面で開く。出すと、その画像が基準の値に混ざる
            cdp = page.context.browser.new_browser_cdp_session(); pid = next(p['id'] for p in cdp.send('SystemInfo.getProcessInfo')['processInfo'] if p['type'] == 'GPU'); page.evaluate(BLANK, size); page.wait_for_timeout(1500); a = used(pid)
            est = page.evaluate(LOOP, [{'scene': scene, 'way': w, 'pack': pack}, *size]); b = used(pid); quiet(page); return f'{scene} {pack} {w} {size[0]}×{size[1]}', a, b, est
    cases = [('grove', 'B2', 'bands', FHD), ('grove', 'C', 'bands', FHD), ('grove', 'C2', 'bands', FHD), ('grove', 'B2', 'each', FHD), ('grove', 'C', 'each', FHD), ('grove', 'C', 'sheet', FHD), ('grand', 'B2', 'bands', QHD), ('grand', 'D', 'bands', FHD), ('court', 'B2', 'bands', FHD), ('court', 'C', 'bands', FHD)]; got = {}
    with ThreadPoolExecutor(5) as pool:
        for name, a, b, est in pool.map(one, cases * ROUNDS):
            got.setdefault(name, []).append((a, b, est))
    rows = {k: {'blank': round(mid([x[0] for x in v]), 1), 'added': round(mid([x[1] - x[0] for x in v]), 1), 'span': [round(min(x[1] - x[0] for x in v), 1), round(max(x[1] - x[0] for x in v), 1)], 'estimate': round(v[0][2], 1)} for k, v in got.items()}
    for k, v in rows.items():
        print(f"{k:30} 無地 {v['blank']}　増えた分 {v['added']} {v['span']}　画素数からの推定 {v['estimate']} MiB")
    return rows


CASE = lambda s, w, z: [f'{s} {w} {z[0]}×{z[1]}', {'scene': s, 'way': w, 'time': 'dusk' if s == 'grand' else 'day', 't': 6}, z, {'frames': 40, 'limit': 2000}]


def cpu4():
    """CPU の速さを4分の1に抑えたとき。実機の代わりにはならない"""
    slow = lambda page: page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': 4})
    return table([CASE(s, w, FHD) for s in ('grove', 'grand', 'court') for w in WAYS], before=slow, n=2)


def nogpu():
    """GPU を使わず、すべて CPU で描いたとき。実機の代わりにはならない"""
    return table([CASE(s, w, HD) for s in ('grove', 'grand', 'court') for w in ('B2', 'C', 'C2', 'D')], gpu=False, n=2)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); name = sys.argv[1]; t0 = time.time(); data = {'date': time.strftime('%Y-%m-%d %H:%M'), 'rounds': ROUNDS, 'data': globals()[name]()}
    print(name, f'{time.time() - t0:.0f}秒'); out = (ROOT / sys.argv[2]) if len(sys.argv) > 2 else None
    if out:
        out.mkdir(parents=True, exist_ok=True); json.dump(data, open(out / f'{name}.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
