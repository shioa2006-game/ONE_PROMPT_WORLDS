"""素材と画面の自動検査。
  python -B tools/check.py            すべて
  python -B tools/check.py desk rest  一部だけ（sweep / bank / form / desk / rest / hand は互いに独立）
1項目でも通らなければ終了コード1で終わる。"""
import sys
from lab import lab, ROOT

RESULTS = []


def item(name, ok, note=''):
    RESULTS.append(ok)
    print(('○' if ok else '×'), name, note)


LIB = r'''
const A = ObjectArt, KINDS = ['rock', 'stone', 'bush', 'log', 'tree'];
const STATES = { rock: ['normal', 'hurt', 'hot'], stone: ['normal', 'up', 'hot', 'hurt'], bush: ['normal', 'bloom', 'burnt', 'stone'], log: ['normal', 'fire', 'burnt', 'bloom', 'stone'], tree: ['normal'] };
const make = (kind, seed, o = {}, q = 1, m = 60) => { const b = A.bounds(kind, seed), cv = document.createElement('canvas'); cv.width = Math.ceil((b.w + m * 2) * q); cv.height = Math.ceil((b.h + m * 2) * q); const g = cv.getContext('2d', o.cpu ? { willReadFrequently: true } : {}); g.setTransform(q, 0, 0, q, (m - b.x) * q, (m - b.y) * q); A.paint(g, kind, seed, { cache: false, ...o, up: o.state === 'up', state: o.state === 'up' ? 'normal' : o.state }); let h = g; if (!o.cpu) { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; h = k.getContext('2d', { willReadFrequently: true }); h.drawImage(cv, 0, 0); } return { cv, g, b, q, m, d: h.getImageData(0, 0, cv.width, cv.height).data }; };
// 見える差で比べる：色に不透明度を掛けてから比べる。ほぼ透明な画素は、色の丸めだけで値が大きく変わるため
const same = (a, b) => { if (a.d.length !== b.d.length) return 1; let n = 0; for (let i = 0; i < a.d.length; i += 4) { const p = a.d[i + 3] / 255, q = b.d[i + 3] / 255; if (Math.abs(a.d[i] * p - b.d[i] * q) + Math.abs(a.d[i + 1] * p - b.d[i + 1] * q) + Math.abs(a.d[i + 2] * p - b.d[i + 2] * q) + Math.abs(a.d[i + 3] - b.d[i + 3]) > 12) n++; } return n / (a.d.length / 4); };
'''

TESTS = {
    # 番号を広く振って、描画が止まらず、数値が壊れないか
    'sweep': r'''() => { LIB
      const bad = []; let n = 0; for (const kind of KINDS) for (let seed = 1; seed <= (kind === 'tree' ? 150 : 300); seed++) { try { const g = document.createElement('canvas').getContext('2d'); STATES[kind].forEach(state => { n++; A.paint(g, kind, seed, { cache: false, lod: kind === 'tree' ? 0 : 2, state, up: state === 'up', role: seed % 2 ? 'target' : 'scenery' }); }); } catch (e) { bad.push(kind + seed + ':' + e.message.slice(0, 80)); } } return { n, bad: bad.slice(0, 6), count: bad.length }; }''',
    # 同じ番号は同じ絵、違う番号は違う絵。形の記憶を消した別のページとも比べる
    'hash': r'''() => { LIB
      const out = {}; for (const kind of KINDS) for (let seed = 1; seed <= 12; seed++) { const { d } = make(kind, seed, { state: 'normal', cpu: true }); let h = 2166136261; for (let i = 0; i < d.length; i += 3) { h ^= d[i]; h = Math.imul(h, 16777619); } out[kind + seed] = h >>> 0; } return out; }''',
    # 保存した画像と直接描いた絵の差
    'cache': r'''() => { LIB
      const out = {}; for (const kind of KINDS) { A.bank.clear(); const a = make(kind, 2, {}), b1 = make(kind, 2, { cache: true }), b2 = make(kind, 2, { cache: true }); out[kind] = [same(a, b1), same(b1, b2), A.bank.meter.hits, A.bank.meter.misses]; } A.bank.clear(); return out; }''',
    # 状態を行き来しても前の絵が残らないか。上限を超えたら古い画像から捨てるか
    'bank': r'''() => { LIB
      A.bank.clear(); let worst = 0; const order = [['bush', 'normal'], ['bush', 'bloom'], ['bush', 'burnt'], ['bush', 'stone'], ['bush', 'normal'], ['log', 'fire'], ['log', 'burnt'], ['log', 'bloom'], ['log', 'fire'], ['rock', 'hot'], ['rock', 'normal'], ['rock', 'hurt'], ['rock', 'hot']];
      for (const [kind, state] of order) for (const lod of [2, 0, 1]) for (const role of ['target', 'scenery']) worst = Math.max(worst, same(make(kind, 1, { state, lod, role, cache: true }), make(kind, 1, { state, lod, role })));
      const c = document.createElement('canvas').getContext('2d'); let top = 0, px = 0; for (let i = 0; i < 160; i++) { A.paint(c, KINDS[i % 5], 1 + i, {}); top = Math.max(top, A.bank.size); px = Math.max(px, A.bank.meter.pixels); }
      const live = A.bank.meter.pixels, size = A.bank.size; A.bank.clear(); return { worst, top, px, live, size, after: [A.bank.size, A.bank.meter.pixels], limit: A.bank.limit }; }''',
    # 描画範囲からはみ出す画素がないか
    'bounds': r'''() => { LIB
      const out = []; for (const kind of KINDS) for (const state of STATES[kind]) for (let seed = 1; seed <= 24; seed++) { const { d, cv, b, m } = make(kind, seed, { state }); let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const over = [m - x0, x1 - m - b.w, m - y0, y1 - m - b.h].map(v => Math.round(v)); if (Math.max(...over) > 6) out.push([kind, state, seed, ...over].join(' ')); } return out; }''',
    # 品質を変えても外形・位置がずれないか（透明でない範囲の一致）
    'quality': r'''() => { LIB
      const out = {}; for (const kind of KINDS) { let worst = 1; for (let seed = 1; seed <= 6; seed++) { const m = [2, 1, 0].map(lod => make(kind, seed, { lod, grass: false, shadow: false })); for (const q of [1, 2]) { let a = 0, b = 0; for (let i = 3; i < m[0].d.length; i += 4) { const u = m[0].d[i] > 128, v = m[q].d[i] > 128; if (u && v) a++; if (u || v) b++; } worst = Math.min(worst, a / b); } } out[kind] = +worst.toFixed(3); } return out; }''',
    # 魔法の結果が、どの品質でも通常と違って見えるか（変わった画素の割合）
    'state': r'''() => { LIB
      const out = {}; for (const kind of KINDS.slice(0, 4)) for (const state of STATES[kind].slice(1)) out[kind + '.' + state] = [2, 1, 0].map(lod => +(() => { const a = make(kind, 1, { lod }), b = make(kind, 1, { lod, state }); let n = 0, all = 0; for (let i = 0; i < a.d.length; i += 4) { if (a.d[i + 3] < 128 && b.d[i + 3] < 128) continue; all++; if (Math.abs(a.d[i] - b.d[i]) + Math.abs(a.d[i + 1] - b.d[i + 1]) + Math.abs(a.d[i + 2] - b.d[i + 2]) > 60) n++; } return n / all; })().toFixed(2)); return out; }''',
    # 葉は枝先に付いているか。枝の親子が離れすぎていないか（刻み8.5の2つ分まで）。根もとは原点か
    'tree': r'''() => { LIB
      const bad = [], form = {}; let far = 0, off = 0; for (let seed = 1; seed <= 200; seed++) { const G = A.kinds.tree.shape(seed), F = form[G.T.form] = form[G.T.form] || []; F.push([G.T.h, G.T.w]); G.nodes.forEach(k => { if (k.p && Math.hypot(k.x - k.p.x, k.y - k.p.y) > 17) bad.push('枝の飛び' + seed); if (k.p && k.r > k.p.r * 1.35 && k.p.i > 2) bad.push('先の方が太い' + seed); }); G.tufts.forEach(t => { const d = Math.min(...G.nodes.map(k => Math.hypot(k.x - t.x, k.y - t.y))); far = Math.max(far, d / t.r); }); const m = G.tufts.reduce((s, t) => s + t.x * t.r * t.r, 0) / G.tufts.reduce((s, t) => s + t.r * t.r, 0); off = Math.max(off, Math.abs(m) / G.T.w); if (Math.hypot(G.nodes[0].x, G.nodes[0].y) > .01) bad.push('根もと' + seed); if (G.tufts.length < 18) bad.push('葉が少ない' + seed + ':' + G.tufts.length); } return { bad: [...new Set(bad)].slice(0, 8), n: bad.length, far: +far.toFixed(2), off: +off.toFixed(2), forms: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.length])) }; }''',
    # 本編の旗との対応。炎と色の重ねが二重にならないこと
    'resolve': r'''() => { const r = ObjectArt.resolve, j = (k, s) => { const v = r(k, s); return v.state + '|' + Object.keys(v.rest).sort().join(); }; return { hot: j('rock', { fire: 1, stone: 1 }), crack: j('rock', { fire: 0, hurt: 1, stone: 1 }), blaze: j('bush', { fire: 2, burnt: 1 }), blog: j('log', { fire: 2, burnt: 1 }), bloom: j('bush', { flower: 1, burnt: 0 }), stone: j('bush', { stone: 1, flower: 1 }), up: j('stone', { up: 1 }), wet: j('log', { wet: 1, flower: 1 }) }; }''',
}


DIFF = """async ([a, b]) => { const load = s => new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); r(g.getImageData(0, 0, c.width, c.height).data); }; i.src = s; }); const [x, y] = [await load(a), await load(b)]; let m = x.length === y.length ? 0 : 255; for (let i = 0; i < x.length && m < 255; i++) m = Math.max(m, Math.abs(x[i] - y[i])); return m; }"""
PICTURE = "(lab.paint(), document.getElementById('picture').toDataURL())"


def calls(page):
    return lambda k: page.evaluate(TESTS[k].replace('LIB', LIB))


def sweep():
    """番号・木・旗"""
    with lab() as page:
        call = calls(page)
        r = call('sweep'); item('番号と状態を広く振って描画が止まらない', r['count'] == 0, f"{r['n']}通り {r['bad']}")
        r = call('tree'); item('木の枝がつながり、葉が枝から離れない', r['n'] == 0 and r['far'] < 1.1, r)
        r = call('resolve')
        want = {'hot': 'hot|', 'crack': 'hurt|fire', 'blaze': 'burnt|fire', 'blog': 'fire|fire', 'bloom': 'bloom|burnt', 'stone': 'stone|flower', 'up': 'normal|up', 'wet': 'bloom|wet'}
        item('本編の状態の旗との対応', r == want, r if r != want else '')


def bank():
    """同じ番号・保存・状態の切り替え"""
    with lab() as page:
        call = calls(page); first = call('hash')
        page.reload(); page.wait_for_function('() => window.lab')
        second = call('hash'); item('再読み込みしても同じ番号は同じ絵', first == second, f'{len(first)}点')
        item('違う番号は違う絵', len(set(first.values())) == len(first))
        r = call('cache'); item('保存した画像と直接描いた絵が一致', all(v[0] < .002 and v[1] < .0005 and v[2] == 1 for v in r.values()), {k: round(v[0], 5) for k, v in r.items()})
        r = call('bank'); item('状態・品質・役割を行き来しても前の絵が残らない', r['worst'] < .002, round(r['worst'], 5))
        item('保存の上限を守り、古い画像から捨てる', r['top'] <= r['limit']['count'] and r['px'] <= r['limit']['pixels'] and r['after'] == [0, 0], f"最大{r['top']}枚 {r['px'] / 1e6:.2f}百万画素")


def form():
    """範囲・品質・状態の見え方"""
    with lab() as page:
        call = calls(page)
        r = call('bounds'); item('描画範囲からのはみ出しがない', not r, r[:6])
        r = call('quality'); item('品質を変えても外形がずれない', all(v > (.93 if k in ('rock', 'stone', 'log') else .86) for k, v in r.items()), r)
        r = call('state'); item('魔法の結果が全品質で通常と違って見える', all(min(v) > .05 for v in r.values()), r)


def desk():
    """画面の操作・URL"""
    with lab(clean=False) as page:
        tabs = page.evaluate("[...document.querySelectorAll('#tabs button')].map(b => b.dataset.value)")
        pressed = 0
        for tab in tabs:
            page.click(f'#tabs button[data-value={tab}]'); page.wait_for_timeout(60)
            keys = page.evaluate("[...document.querySelectorAll('#controls button[data-key], #views button[data-key]')].map(b => [b.dataset.key, b.dataset.value]).filter(k => !['part', 'measure', 'copy'].includes(k[0]))")
            for key, value in keys:
                b = page.query_selector(f'#controls button[data-key="{key}"][data-value="{value}"], #views button[data-key="{key}"][data-value="{value}"]')
                if b:
                    b.click(); page.evaluate('lab.paint()'); pressed += 1
        item('全タブの全ボタンを押してもエラーが出ない', not page.errors, f'{len(tabs)}タブ {pressed}回 {page.errors[:3]}')
        for cond in ({'tab': 'one', 'kind': 'log', 'st': {'log': 'burnt'}, 'no': {'log': 4}, 'bg': 'night', 'lod': 1, 'guide': True, 'z': 1.5, 'dx': .1}, {'tab': 'scene', 'place': 'hill', 'time': 'dusk', 'st': {'bush': 'bloom'}, 'at': {'stone3': {'x': 640, 'y': 560}}, 't': 2.5}, {'tab': 'trees', 'tview': 'one', 'season': 'autumn', 'no': {'tree': 77}}):
            page.evaluate('o => lab.render(o)', cond); q = page.evaluate('lab.query()'); a = page.evaluate(PICTURE)
            page.goto((ROOT / 'index.html').as_uri() + '?' + q + '&still=1'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(250)
            d = page.evaluate(DIFF, [a, page.evaluate(PICTURE)]); item('URL から同じ絵を再現する', d <= 3, f'最大の差 {d}/255  {q}')
        page.goto((ROOT / 'index.html').as_uri() + '?tab=__proto__&st=rock.constructor,x.y&no=rock.-3&z=99&at=fin0.1.e&lod=7'); page.wait_for_timeout(200)
        item('壊れた URL でも開ける', not page.errors and page.evaluate("lab.s.tab === 'set' && lab.s.z === 6 && lab.s.lod === 2 && lab.s.no.rock === 1"), page.errors[:2])


def rest():
    """見分け・本編の関数・画面の幅"""
    with lab(clean=False) as page:
        page.evaluate("lab.render({ tab: 'see', quiz: 3 })"); t = page.evaluate("lab.projection.hit.filter(h => h.it.role === 'target').length"); n = page.evaluate('lab.projection.hit.length')
        item('見分けの問題に正解と飾りが混ざる', 0 < t < n, f'{n}点中{t}点'); item('答え合わせの前は点数を出さない', '正解' not in page.inner_text('#controls'))
        item('背景を焼いたあと、本編の関数を元に戻す', page.evaluate("(() => { const T = HV.kit.tree, R = HV.propArt.rock, B = HV.propArt.bush; ObjectArt.world.clearBoards(); ObjectArt.world.board('gorge', true, 1); return HV.kit.tree === T && HV.propArt.rock === R && HV.propArt.bush === B; })()"))
        page.evaluate('lab.render({ tab: "one", kind: "bush", st: { bush: "bloom" } })')
        item('素材だけの画像の背景が透明', page.evaluate("(() => { const v = lab.sprite('bush', 2), d = v.getContext('2d').getImageData(0, 0, v.width, v.height).data; return d[3] === 0 && d[(v.width - 1) * 4 + 3] === 0 && d.some((k, i) => i % 4 === 3 && k === 255); })()"))
        for w, h in ((390, 844), (844, 390), (1280, 720), (1920, 1080)):
            page.set_viewport_size({'width': w, 'height': h}); page.wait_for_timeout(120); over = page.evaluate('document.documentElement.scrollWidth - innerWidth'); item(f'{w}×{h} で横にはみ出さない', over <= 0 and not page.errors, f'{over}px')


def hand():
    """手の操作：ドラッグ、ホイール、キー、保存、状態の移り変わり"""
    with lab(1600, 900, clean=False) as page:
        S = lambda e: page.evaluate('lab.s.' + e)
        box = lambda: page.query_selector('#picture').bounding_box()
        page.evaluate("lab.render({ tab: 'one', kind: 'rock' })"); b = box(); cx, cy = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        page.mouse.move(cx, cy); page.mouse.wheel(0, -300); page.wait_for_timeout(60); z = S('z'); item('ホイールで拡大する', z > 1, round(z, 2))
        page.mouse.down(); page.mouse.move(cx + 90, cy - 30, steps=4); page.mouse.up(); item('ドラッグで絵が動く', S('dx') > 0 and S('dy') < 0, [round(S('dx'), 3), round(S('dy'), 3)])
        page.keyboard.press('0'); item('0 で倍率と位置が戻る', [S('z'), S('dx'), S('dy')] == [1, 0, 0])
        page.keyboard.press('ArrowRight'); a = S('no.rock'); page.keyboard.press('ArrowLeft'); item('左右キーで番号が変わる', a == 2 and S('no.rock') == 1)
        page.keyboard.press('h'); a = page.evaluate("document.body.classList.contains('clean')"); page.keyboard.press('Escape'); item('H と Esc で操作欄を隠す・出す', a and not page.evaluate("document.body.classList.contains('clean')"))
        a = page.evaluate('lab.playing'); page.evaluate("document.activeElement && document.activeElement.blur()"); page.keyboard.press(' '); item('Space で再生と一時停止', page.evaluate('lab.playing') != a)
        # 場面で物を動かす
        page.evaluate("lab.render({ tab: 'scene', place: 'court' })"); page.wait_for_timeout(60)
        q = page.evaluate("(() => { const p = lab.projection, h = p.hit.find(h => h.it.kind === 'stone' && h.it.role !== 'scenery'); return { p: Object.fromEntries(Object.entries(p).filter(([k, v]) => typeof v === 'number')), x: h.x + h.w / 2, y: h.y + h.h / 2, id: h.id }; })()")
        b = box(); k = b['width'] / 1600; px, py = b['x'] + q['x'] * k, b['y'] + b['height'] / 2 + (q['y'] - 450) * k
        page.mouse.move(px, py); page.mouse.down(); page.mouse.move(px + 80, py + 20, steps=4); page.mouse.up(); item('場面で物を動かせる', len(S('at')) > 0, S('at'))
        # 状態の移り変わりが終わったら、静止画と同じ絵になる
        page.evaluate("lab.render({ tab: 'one', kind: 'bush' })"); page.wait_for_timeout(60)
        page.click('#controls button[data-value="bush.bloom"]'); page.wait_for_timeout(400); mid = page.evaluate(PICTURE); on = page.evaluate('!!lab.s.fx'); page.wait_for_function('() => !lab.s.fx', timeout=8000)
        page.evaluate('lab.s.t = 0; lab.s.still = true'); end = page.evaluate(PICTURE); page.evaluate("lab.render({ tab: 'one', kind: 'bush', st: { bush: 'bloom' } })"); still = page.evaluate(PICTURE)
        item('開花の途中が描かれ、終わると静止画と同じ絵になる', on and page.evaluate(DIFF, [mid, still]) > 30 and page.evaluate(DIFF, [end, still]) <= 3, f'終わりの差 {page.evaluate(DIFF, [end, still])}/255')
        # 見分け：押すと印が付く
        page.evaluate("lab.render({ tab: 'see', quiz: 3 })"); page.wait_for_timeout(60); h = page.evaluate("(() => { const h = lab.projection.hit.find(h => h.it.kind !== 'fin'); return [h.x + h.w / 2, h.y + h.h / 2]; })()")
        b = box(); k = b['width'] / 1600; page.mouse.click(b['x'] + h[0] * k, b['y'] + b['height'] / 2 + (h[1] - 450) * k); item('見分けで選んだ物に印が付く', len(S('marks')) == 1, S('marks'))
        # 保存
        with page.expect_download(timeout=8000) as d:
            page.click('#png')
        item('PNG保存', d.value.suggested_filename.endswith('.png'), d.value.suggested_filename)
        page.evaluate("lab.render({ tab: 'one', kind: 'log' })")
        with page.expect_download(timeout=8000) as d:
            page.click('#controls button[data-key=part]')
        item('素材だけの透過PNG保存', d.value.suggested_filename.endswith('.png'), d.value.suggested_filename)
        item('操作の間にエラーが出ない', not page.errors, page.errors[:3])


PARTS = {'sweep': sweep, 'bank': bank, 'form': form, 'desk': desk, 'rest': rest, 'hand': hand}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    for name in sys.argv[1:] or PARTS:
        PARTS[name]()
    print(f"{' '.join(sys.argv[1:]) or 'すべて'}　{sum(RESULTS)} / {len(RESULTS)} 項目")
    sys.exit(0 if all(RESULTS) else 1)
