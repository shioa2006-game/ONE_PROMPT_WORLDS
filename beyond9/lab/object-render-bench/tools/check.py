"""比較室の自動検査。  python -B tools/check.py [組...]
組：image（書き出した画像と元のコードの一致）　scene（方式どうしの一致・前後関係・保存の動き）　pick（選択判定）　desk（画面の操作）　wide（画面の大きさ・file://）
組は互いに独立で、引数なしなら全部を同時に走らせる。時間は測らない（計測は bench.py）。"""
import base64
import io
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageChops
from room import GAME, ROOT, digest, room

LOG = []


def ok(name, good, note=''):
    LOG.append(bool(good)); print(('合格 ' if good else '不合格') + f' {name}' + (f'　{note}' if note != '' else ''))


GAP = """() => { const px = (cv, x = 0, y = 0, w = cv.width, h = cv.height) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, x, y, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  // 透明度を掛けた値どうしの差。[平均, 最大]
  window.gap = (a, b) => { let s = 0, m = 0; for (let i = 0; i < a.length; i += 4) for (let j = 0; j < 4; j++) { const p = j < 3 ? a[i + j] * a[i + 3] / 255 : a[i + 3], q = j < 3 ? b[i + j] * b[i + 3] / 255 : b[i + 3], d = Math.abs(p - q); s += d; if (d > m) m = d; } return [s / a.length, m]; }; window.px = px;
  window.shot = async (o, w = 1280, h = 720) => { const S = RenderBench.scene, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const s = S.base({ still: true, ...o }); await S.prepare(s, w); S.paint(cv.getContext('2d'), s); return cv; }; }"""


def image():
    book = json.loads((ROOT / 'image/manifest.js').read_text(encoding='utf-8').split('window.RENDER_FILES = ', 1)[1].rstrip().rstrip(';')); now = digest(); old = [k for k in now if book['source'].get(k) != now[k]]
    ok('書き出した画像は、いまの描画コードから作られている', not old, '変わったコード：' + '、'.join(old) if old else f'{len(now)}ファイルの指紋が一致')
    disk = {p.name for p in (ROOT / 'image').glob('*.webp')}; used = {e['f'] for e in book['sprites'].values()} | {e[k] for e in book['layers'].values() for k in ('f', 'lossy')}
    ok('一覧と画像ファイルに過不足がない', disk == used == set(book['files']), f'{len(disk)}枚'); ok('一覧の容量が実物と同じ', all((ROOT / 'image' / f).stat().st_size == v['bytes'] for f, v in book['files'].items()))
    with room(900, 600, '?tab=bench') as page:  # 見本の場面を出さない画面で開く。出すと、画面側の後片づけが検査中の画像も捨てる
        page.evaluate(GAP); r = page.evaluate("""async () => { const RB = RenderBench, S = RB.scene, F = RB.FILES, all = new Map(), add = o => S.needs(S.base(o), 2560).forEach(n => all.set(n.key, n)); ['grove', 'grand', 'magic', 'court', 'hill', 'forest', 'gorge', 'stand'].forEach(scene => add({ scene, pack: 'each' })); add({ scene: 'grove', pack: 'each', variety: 'few' }); add({ scene: 'field', n: 100 }); for (let quiz = 1; quiz <= 12; quiz++) add({ scene: 'forest', quiz });
          const list = [...all.values()], lost = list.filter(n => !F.sprites[n.key]).map(n => n.key); await RB.files.load([...new Set(list.map(n => F.sprites[n.key]?.f).filter(Boolean))]); let top = 0, mean = 0, small = 0, edge = 0; for (const n of list) { const e = F.sprites[n.key]; if (!e) continue; if (e.q + .006 < n.real) small++; /* 倍率は4分の1きざみ。0.005 までの不足は、作るときに切り捨てている */ const p = RB.picture(n.kind, n.seed, n.o, e.q), a = px(p.cv), k = document.createElement('canvas'); k.width = e.w; k.height = e.h; k.getContext('2d').drawImage(RB.files.get(e.f), e.sx, e.sy, e.w, e.h, 0, 0, e.w, e.h); if (p.w !== e.w || p.h !== e.h || Math.abs(p.x - e.x) > .001 || Math.abs(p.y - e.y) > .001) { edge++; continue; } const g = gap(a, px(k)); mean = Math.max(mean, g[0]); top = Math.max(top, g[1]); p.cv.width = 0; } return { n: list.length, lost, top, mean, small, edge }; }""")
        ok('場面に必要な絵が、すべて書き出されている', not r['lost'], r['lost'][:3] or f"{r['n']}点"); ok('書き出した絵の大きさと原点が、コードと同じ', r['edge'] == 0); ok('書き出した絵の画素が、コードで描いた絵と同じ', r['mean'] < .05, f"平均の差の最大 {r['mean']:.4f}、1画素の最大 {r['top']:.1f}"); ok('2560×1440 で引き伸ばしにならない解像度がある', r['small'] == 0)
        r = page.evaluate("""async () => { const RB = RenderBench, L = RB.layers, out = {}; for (const [id, d] of Object.entries(L.defs)) for (const n of Object.keys(d)) { const e = RB.FILES.layers[id + '/' + n]; await RB.files.load([e.f]); const b = L.bake(id, n, 1.6), k = document.createElement('canvas'); k.width = 2560; k.height = 1440; k.getContext('2d').drawImage(RB.files.get(e.f), Math.round(e.x * 1.6), Math.round(e.y * 1.6)); out[id + '/' + n] = gap(px(b.cv), px(k)); L.clear(); RB.files.drop(); } return out; }""")
        w = max(r, key=lambda k: r[k][0]); ok('書き出した背景の層が、実行時に焼いた層と同じ', r[w][0] < .05, f'{len(r)}枚、平均の差の最大 {r[w][0]:.4f}（{w}）'); ok('画面のエラーなし', not page.errors, page.errors[:2] or '')


def scene():
    with room(900, 600, '?tab=bench') as page:
        page.evaluate(GAP); d = page.evaluate("""async () => { const out = {}; for (const [name, o] of [['木立', { scene: 'grove', t: 5 }], ['複合・夕方', { scene: 'grand', time: 'dusk', t: 6.4 }], ['魔法', { scene: 'magic', t: 9.6 }], ['中庭・夜', { scene: 'court', time: 'night' }], ['谷', { scene: 'gorge' }], ['100点', { scene: 'field', n: 100 }], ['木12本', { scene: 'stand' }]]) { const a = px(await shot({ ...o, way: 'A' })); for (const way of ['B', 'B2', 'C', 'C2', 'D']) out[name + ' ' + way] = gap(a, px(await shot({ ...o, way })))[0]; RenderBench.scene.reset(); } return out; }""")
        w = max(d, key=d.get); ok('どの方式でも、毎回コードで描いた絵とほぼ同じ', d[w] < 2.5, f'{len(d)}通り、平均の差の最大 {d[w]:.2f}／255（{w}）')
        r = page.evaluate("""async () => { const out = {}; for (const t of [2.4, 3.8, 5.2, 6.1, 6.4, 8.2, 9.1]) for (const [x, n] of [[430, 'しげみ'], [690, '大きくなる石'], [800, '岩'], [940, '丸太']]) { const at = async way => px(await shot({ scene: 'magic', t, way }), x, 330, 170, 200), a = await at('A'); for (const way of ['B', 'B2', 'C', 'C2', 'D']) out[`${t}秒 ${n} ${way}`] = gap(a, await at(way))[0]; } RenderBench.scene.reset(); return out; }""")
        w = max(r, key=r.get); ok('魔法で変わっている途中も、どの方式でも同じ絵になる', r[w] < 3, f'{len(r)}通り、物の周りだけの平均の差の最大 {r[w]:.2f}（{w}）')
        r = page.evaluate("""async () => { const RB = RenderBench, S = RB.scene, out = {}; for (const [k, o] of Object.entries({ grove: { scene: 'grove', pack: 'each' }, few: { scene: 'grove', pack: 'each', variety: 'few' }, sheet: { scene: 'grove', pack: 'sheet' }, grand: { scene: 'grand', t: 8 }, magic: { scene: 'magic', t: 6 }, field: { scene: 'field', n: 100 }, quiz: { scene: 'hill', quiz: 7 } })) { S.reset(); await shot({ ...o, way: 'C' }); out[k] = RB.keep.meter.fallback; } S.reset(); return out; }""")
        ok('方式Cは、コードでの代用なしに全場面を描ける', not any(r.values()), r)
        r = page.evaluate("""async () => { const RB = RenderBench, S = RB.scene, one = way => S.base({ scene: 'grove', pack: 'bands', still: true, way }), paint = way => { const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const z = { ...one(way), z: 2 }; S.paint(cv.getContext('2d'), z); return px(cv); }, alone = {}, out = {};
          for (const way of ['C', 'C2']) { S.reset(); await S.prepare(one(way), 1280); alone[way] = paint(way); }
          S.reset(); const first = S.prepare(one('C'), 1280), seen = []; await S.prepare(one('C'), 1280); seen.push(S.files(one('C')).filter(f => !RB.files.got.get(f)?.bmp).length); await S.prepare(one('C2'), 1280); await first; RB.keep.meter.fallback = 0;
          for (const way of ['C', 'C2', 'C']) out[way] = gap(alone[way], paint(way))[0]; return { left: seen[0], fallback: RB.keep.meter.fallback, ...out, apart: gap(alone.C, alone.C2)[0], held: ['C', 'C2'].map(w => S.held(one(w), 1280).pixels) }; }""")
        ok('同じ画像を同時に読んでも、全部そろうまで待つ', r['left'] == 0 and r['fallback'] == 0, f"残り {r['left']}枚、代用 {r['fallback']}回"); ok('左右に C と C′ を並べても、それぞれの絵になる', r['C'] == 0 and r['C2'] == 0 and r['apart'] > .1 and r['held'][0] > r['held'][1] * 1.5, f"単独で描いた絵との差 {r['C']:.2f}・{r['C2']:.2f}、互いの差 {r['apart']:.2f}、画素数 {r['held'][0] / 1e6:.1f}・{r['held'][1] / 1e6:.1f}百万")
        r = page.evaluate("""async () => { const S = RenderBench.scene, box = async (pack, people) => px(await shot({ scene: 'grove', pack, t: 3.2, way: 'B2', people }), 330, 250, 220, 300), out = {}; for (const p of ['each', 'bands', 'sheet']) { const a = await box(p, true), b = await box(p, false); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; out[p] = n; } S.reset(); return out; }""")
        ok('歩く帯の木を1本ずつ置けば、フィンが幹に隠れる', abs(r['bands'] - r['each']) < r['each'] * .03 and r['sheet'] > r['each'] * 1.3, f"見えているフィンの画素　1本ずつ {r['each']}／帯だけ {r['bands']}／森を1枚に {r['sheet']}")
        r = page.evaluate("""() => { const A = ObjectArt, B = A.bench, RB = RenderBench, K = RB.keep, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 2560; cv.height = 1440; const s = { task: 'tree', res: '2560×1440', ver: 'new', lod: 2, cache: true, n: 4 }, items = [...B.items(s, 3000), ...B.items({ ...s, task: 'mix' }, 3000)], go = mode => { K.frame++; Object.assign(RB.route, { mode, tree: null }); B.paint(c, s, 0, items); }; A.bank.clear(); go('lru'); const m = A.bank.meter, a = { ...m }; go('lru'); const lru = [m.hits - a.hits, m.misses - a.misses]; const was = K.limit.pixels; K.limit.pixels = 4e6; K.clear(); go('keep'); go('keep'); const b = { ...K.meter }; go('keep'); const keep = [K.meter.hits - b.hits, K.meter.misses - b.misses, K.meter.direct - b.direct]; const px2 = K.pixels; K.limit.pixels = was; K.clear(); go('keep'); const f = { ...K.meter }; go('keep'); const full = [K.meter.hits - f.hits, K.meter.misses - f.misses]; K.clear(); A.bank.clear(); return { lru, keep, px2, full }; }""")
        ok('3.0-Bの保存では、報告どおり16点すべてが作り直しになる', r['lru'] == [0, 16], f"使い回し {r['lru'][0]}・作り直し {r['lru'][1]}"); ok('場面単位の保存は、同じ上限でも作り直しを繰り返さない', r['keep'][1] == 0 and r['keep'][0] >= 12 and r['px2'] <= 4e6, f"使い回し {r['keep'][0]}・直接 {r['keep'][2]}"); ok('場面単位の保存は、本来の上限なら全点を使い回す', r['full'] == [16, 0])
        r = page.evaluate("""async () => { const RB = RenderBench, S = RB.scene; S.reset(); let top = 0; const seen = []; for (let n = 0; n < 5; n++) for (const scene of ['court', 'hill', 'forest', 'gorge', 'grove']) { await shot({ scene, way: 'B2' }); const m = S.memory(); top = Math.max(top, m.keep); seen.push(m.layers); } const f = async () => (RB.files.got.size); await shot({ scene: 'grove', way: 'C' }); const a = await f(); RB.files.drop(new Set()); const b = await f(); S.reset(); return { top, limit: RB.keep.limit.pixels, layers: [Math.max(...seen.slice(0, 10)), Math.max(...seen.slice(-5))], a, b, after: S.memory() }; }""")
        ok('場面を往復しても、保存が上限の中に収まる', r['top'] <= r['limit'] and r['layers'][1] <= r['layers'][0], f"物 最大 {r['top'] / 1e6:.1f}M／背景 最大 {r['layers'][1] / 1e6:.1f}M画素"); ok('使わない画像を手放せる', r['a'] > 0 and r['b'] == 0 and r['after']['layers'] == r['after']['keep'] == 0)
        r = page.evaluate("""async () => { const S = RenderBench.scene, a = px(await shot({ scene: 'grand', t: 7.3, way: 'B2', time: 'night' })); S.reset(); const b = px(await shot({ scene: 'grand', t: 7.3, way: 'B2', time: 'night' })); S.reset(); const L = RenderBench.layers, one = L.bake('grove', 'back', 1); const p = px(one.cv); L.clear(); await RenderBench.slices(L.jobs('grove', 'back', 1), 6); const q = px(L.bake('grove', 'back', 1).cv); L.clear(); return { same: gap(a, b)[0], slice: gap(p, q) }; }""")
        ok('同じ条件からは、いつも同じ絵になる', r['same'] < .02, f"平均の差 {r['same']:.4f}"); ok('分割して焼いた背景が、まとめて焼いた背景と同じ', r['slice'][0] < .05, f"平均の差 {r['slice'][0]:.4f}"); ok('画面のエラーなし', not page.errors, page.errors[:2] or '')


def pick():
    with room(1363, 936) as page:
        r = page.evaluate("""() => { const RB = RenderBench, H = RB.hit, S = RB.scene, items = S.items(S.base({ scene: 'gorge', quiz: 34 })), n = (k, x, y) => { const i = H.pick(k, items, x, y, { scale: .7 }); return i < 0 ? '' : items[i].kind; }; return [n('rect', 516, 474), n('shape', 516, 474), n('shape', 517, 460)]; }""")
        ok('P30B-002：矩形では岩、輪郭では石が選ばれる', r == ['rock', 'stone', 'stone'], r)
        r = page.evaluate("""() => { const RB = RenderBench, H = RB.hit, S = RB.scene; let same = true, order = true, n = 0; for (const place of ['court', 'gorge']) for (let quiz = 1; quiz < 9; quiz++) { const a = S.items(S.base({ scene: place, quiz })), b = a.map(it => it.kind === 'fin' ? it : { ...it, role: it.role === 'target' ? 'scenery' : 'target' }), c = a.map((it, i) => [it, i]).reverse(), d = c.map(v => v[0]); for (let x = 40; x < 1600; x += 41) for (let y = 440; y < 660; y += 17) { n++; const i = H.pick('shape', a, x, y, { scale: .5 }); if (i !== H.pick('shape', b, x, y, { scale: .5 })) same = false; const j = H.pick('shape', d, x, y, { scale: .5 }); if ((j < 0 ? -1 : c[j][1]) !== i) order = false; } } return { same, order, n }; }""")
        ok('正解かどうかを入れ替えても、選ばれる物は同じ', r['same'], f"{r['n']}か所"); ok('配列の順番を逆にしても、選ばれる物は同じ', r['order'])
        r = page.evaluate("""() => { const RB = RenderBench, H = RB.hit, S = RB.scene, t = { ok: 0, points: 0 }; for (const place of ['court', 'hill', 'forest', 'gorge']) for (const quiz of [21, 22]) { const a = H.audit(S.items(S.base({ scene: place, quiz })), { scale: .8, step: 5, hows: ['shape'] }); t.ok += a.shape.ok; t.points += a.points; } return t; }""")
        ok('見えている部分を押すと、その物が選ばれる（輪郭）', r['ok'] / r['points'] > .995, f"{r['ok'] / r['points']:.2%}　{r['points']}か所")
        r = page.evaluate("""() => { const H = RenderBench.hit, F = RenderBench.FILES.outlines, keys = Object.keys(F), bad = keys.filter(k => { const [kind, seed, state, up, mag] = k.split('|'), q = H.trace(kind, +seed, { state, up: up === '1', mag: +mag }); return q.join() !== F[k].join(); }); return [keys.length, bad, Math.max(...keys.map(k => F[k].length / 2))]; }""")
        ok('保存した輪郭が、いまの絵からたどった輪郭と同じ', not r[1], f'{r[0]}個、点の数は最大 {r[2]}　{r[1][:3] or ""}'); ok('画面のエラーなし', not page.errors, page.errors[:2] or '')


def desk():
    with room(1600, 900) as page:
        texts = []
        for t in ('cache', 'see', 'fine', 'bench', 'view'):
            page.click(f'nav button[data-value={t}]'); page.wait_for_timeout(350); texts.append(page.evaluate("() => document.getElementById('title').textContent"))
        ok('5つの画面を切り替えられる', len(set(texts)) == 5 and not page.errors, page.errors[:2] or '')
        ready = "() => !lab.pane.l.ready || !lab.pane.r.ready ? false : document.getElementById('busy').hidden"; pic = "() => { const c = lab.sheet(); return c.toDataURL('image/jpeg', .5).length + ':' + c.width; }"
        page.wait_for_function(ready); page.select_option('select[data-key=rw]', 'D'); page.select_option('select[data-key=scene]', 'grand'); page.wait_for_function(ready); page.wait_for_timeout(200); ok('描き方と場面を選べる', page.evaluate("() => lab.s.rw === 'D' && lab.s.scene === 'grand'") and '併用' in page.inner_text('#tagR'), page.inner_text('#tagR').replace('\n', '　'))
        a = page.evaluate(pic); page.click('button[data-key=time][data-value=night]'); page.wait_for_timeout(300); ok('明るさを変えると絵が変わる', page.evaluate(pic) != a)
        b = page.locator('#bar').bounding_box(); page.mouse.move(b['x'] + 13, 400); page.mouse.down(); page.mouse.move(b['x'] - 240, 400, steps=4); page.mouse.up(); ok('境目をドラッグできる', page.evaluate('() => lab.s.cut') < 40, round(page.evaluate('() => lab.s.cut'), 1))
        page.click('#views button[data-value=diff]'); page.wait_for_timeout(700); ok('差を見る画面で、差の大きさが数字で出る', '平均の差' in page.inner_text('#tagR'), page.inner_text('#tagR').replace('\n', '　')); page.click('#views button[data-value=pair]'); page.wait_for_function(ready); page.wait_for_timeout(200)
        m = page.locator('#mat').bounding_box(); page.mouse.move(m['x'] + 200, m['y'] + 400); page.mouse.wheel(0, -500); page.mouse.wheel(0, -500); page.wait_for_timeout(200); z = page.evaluate('() => lab.s.z'); x = page.evaluate('() => lab.s.cx'); page.mouse.down(); page.mouse.move(m['x'] + 60, m['y'] + 380, steps=4); page.mouse.up(); ok('拡大し、つかんで動かせる', z > 1.2 and page.evaluate('() => lab.s.cx') > x, f'{z:.2f}倍'); page.keyboard.press('0'); ok('0キーで元の倍率へ戻る', page.evaluate('() => lab.s.z') == 1)
        page.click('#play'); page.wait_for_timeout(900); t = page.evaluate('() => lab.s.t'); page.click('#play'); page.wait_for_timeout(150); u = page.evaluate('() => lab.s.t'); page.wait_for_timeout(300); ok('再生と一時停止ができる', t > 5.05 and page.evaluate('() => lab.s.t') == u, f'{t:.2f}')
        page.evaluate("() => lab.render({ tab: 'see', place: 'gorge', quiz: 34, how: 'shape' })"); p = page.evaluate("() => { const b = document.querySelector('#left canvas').getBoundingClientRect(), k = Math.min(b.width / 1600, b.height / 900); return [b.left + b.width / 2 + (516 - 800) * k, b.top + b.height / 2 + (474 - 450) * k]; }"); page.mouse.click(*p); page.wait_for_timeout(200); tag = page.inner_text('#tagL'); ok('押した場所で、3つの判定の結果が並ぶ', '矩形（現行）：大きな岩' in tag and '輪郭（提案）：石' in tag and page.evaluate('() => lab.s.marks.length') == 1, tag.replace('\n', '　'))
        page.click('button[data-key=answer]'); page.click('button[data-key=quiz][data-value="1"]'); ok('答え合わせと、次の問題へ進む操作', page.evaluate('() => lab.s.quiz === 35 && !lab.s.answer && !lab.s.marks.length'))
        page.evaluate("() => lab.render({ tab: 'view', view: 'pair', scene: 'magic', lw: 'B', rw: 'C', time: 'dusk', t: 6.4, z: 2, cx: 700, cy: 500 })"); q = page.evaluate('() => lab.query()'); keep = lambda: Image.open(io.BytesIO(base64.b64decode(page.evaluate("() => lab.sheet().toDataURL('image/png').split(',')[1]")))).convert('RGB'); a = keep(); page.goto(page.home + '?' + q); page.wait_for_function('() => window.lab'); page.wait_for_function(ready); page.wait_for_timeout(300); b = keep(); d = max(v[1] for v in ImageChops.difference(a, b).getextrema()) if a.size == b.size else 255
        ok('URL から同じ表示を再現できる', page.evaluate('() => lab.query()') == q and d <= 2, f'1画素の差の最大 {d}（GPU の丸めで1ずれることがある）　{q}')
        page.goto(page.home + '?tab=zzz&lw=__proto__&z=999&t=abc&scene=constructor&quiz=-5&lb=9'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(400); ok('おかしな URL でも止まらない', page.evaluate("() => lab.s.tab === 'view' && lab.s.z === 4 && lab.s.scene === 'grove' && lab.s.quiz === 1 && lab.s.lb === 2") and not page.errors, page.errors[:2] or '')
        page.evaluate("() => { lab.change('tab', 'cache'); }"); page.wait_for_timeout(500); page.click('#play'); page.wait_for_timeout(900); page.click('#play'); r = page.evaluate('() => lab.counts'); ok('保存の上限の画面で、左は作り直し・右は使い回しになる', r['l'] == {'hit': 0, 'make': 16, 'direct': 0} and r['r'] == {'hit': 16, 'make': 0, 'direct': 0}, json.dumps(r))
        page.evaluate("() => { lab.change('tab', 'bench'); lab.change('scene', 'court'); lab.change('size', '1280×720'); }"); page.click('button[data-key=measure]'); page.wait_for_function('() => lab.report && lab.report.info && document.querySelectorAll("#sheet td").length > 40', timeout=40000); ok('計測の表が出る', page.evaluate("() => document.querySelectorAll('#sheet tr').length") == 7)
        r = page.evaluate("() => [performance.getEntriesByType('resource').map(e => e.name).filter(n => !n.startsWith(location.origin)), localStorage.length, sessionStorage.length]"); ok('外部への通信と、端末への保存をしない', r == [[], 0, 0], r); ok('画面のエラーなし', not page.errors, page.errors[:2] or '')


def wide():
    over = "() => document.documentElement.scrollWidth - innerWidth"
    for w, h, s in ((390, 844, 2), (844, 390, 2), (1280, 720, 1), (1920, 1080, 1), (2560, 1440, 1)):
        with room(w, h, scale=s) as page:
            bad = []
            for t in ('view', 'cache', 'see', 'fine', 'bench'):
                page.evaluate("t => lab.change('tab', t)", t); page.wait_for_timeout(250)
                if page.evaluate(over) > 0 or page.evaluate("() => { const b = document.querySelector('#mat').getBoundingClientRect(); return b.width < 200 || b.height < 90; }"):
                    bad.append(t)
            ok(f'{w}×{h}（倍率{s}）で横にはみ出さない', not bad and not page.errors, bad or page.errors[:2] or '')
    with room(1280, 720, url=(ROOT / 'index.html').as_uri()) as page:
        page.evaluate("() => lab.render({ view: 'diff', lw: 'B2', rw: 'C' })"); page.wait_for_timeout(200); page.evaluate("() => lab.render({ tab: 'see', way: 'C' })"); page.evaluate("() => lab.render({ tab: 'view', rw: 'D', scene: 'grand' })"); ok('ファイルを直接開いても動く（file://）', page.evaluate('() => RenderBench.files.got.size') > 0 and not page.errors, page.errors[:2] or '')
    text = ''.join(p.read_text(encoding='utf-8') for p in [ROOT / 'index.html', *ROOT.glob('core/*.js'), *ROOT.glob('gallery/*')]); ok('パスはすべて相対（先頭が / や http でない）', not any(x in text for x in ('src="/', 'href="/', 'http://', 'https://')))
    out = subprocess.run(['git', 'status', '--porcelain', '--', '.'], cwd=GAME, capture_output=True, text=True, encoding='utf-8').stdout.splitlines(); mine = [l for l in out if l[:2].strip() and 'object-render-bench' not in l]
    print('参考　この作業フォルダーの外で変わっている beyond9 のファイル：', mine or 'なし')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); names = sys.argv[1:]
    if len(names) == 1:
        globals()[names[0]](); print(f'{names[0]}：{sum(LOG)}／{len(LOG)} 合格'); sys.exit(not all(LOG))
    runs = {n: subprocess.Popen([sys.executable, '-B', str(Path(__file__)), n], stdout=subprocess.PIPE, stderr=subprocess.STDOUT) for n in names or ['image', 'scene', 'pick', 'desk', 'wide']}; bad = 0
    for n, p in runs.items():
        print(f'── {n}\n' + p.communicate()[0].decode('utf-8', 'replace').rstrip()); bad += p.returncode != 0
    print('すべて合格' if not bad else f'{bad}組に不合格あり'); sys.exit(bad)
