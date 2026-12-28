"""描画コードから、比較に使う画像を書き出す。  python -B tools/export.py
手作業の切り抜きはしない。流れは次のとおり。
  1. 比較室の全場面を空回しし、必要な絵（種類・番号・状態・役割・色）と最大の倍率を洗い出す
  2. 1点ずつコードで透過の画像にし、可逆WebP で保存する。木は1本1枚、小物はまとめ画像
  3. 背景の層を 2560×1440 で描き、周りの透明を切り落として、可逆と非可逆(品質90)で保存する
  4. 位置・寸法・選択用の輪郭・元のコードの指紋を image/manifest.js に書く
書き出したあと、画像を読み直して元の画素と一致するかを確かめる。"""
import base64
import io
import json
import re
import shutil
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops
from room import ROOT, digest, room

OUT = ROOT / 'image'
WIDTH = 2560  # 本編の描画面の横幅の上限（js/stage.js）
NEEDS = """() => {
  const RB = RenderBench, S = RB.scene, all = new Map(), add = (tag, o) => S.needs(S.base(o), 2560).forEach(n => { const p = all.get(n.key) || { ...n, tags: [] }; p.real = Math.max(p.real, n.real); if (!p.tags.includes(tag)) p.tags.push(tag); all.set(n.key, p); });
  add('grove', { scene: 'grove', pack: 'each' }); add('few', { scene: 'grove', pack: 'each', variety: 'few' }); add('grand', { scene: 'grand' }); add('magic', { scene: 'magic' });
  ['court', 'hill', 'forest', 'gorge'].forEach(id => { add('place', { scene: id }); for (let quiz = 1; quiz <= 40; quiz++) add('quiz', { scene: id, quiz }); });
  add('field', { scene: 'field', n: 100 }); add('field', { scene: 'field', n: 30, variety: 'few' });
  // 省略した設定は鍵ごと落とす。残すと Python を通るときに null になり、素材側の既定値が効かなくなる
  return [...all.values()].map(n => ({ ...n, o: Object.fromEntries(Object.entries(n.o).filter(([, v]) => v !== undefined)) }));
}"""
PICTURE = "([n, q]) => { const p = RenderBench.picture(n.kind, n.seed, n.o, q), r = { x: p.x, y: p.y, data: p.cv.toDataURL().split(',')[1] }; p.cv.width = 0; return r; }"
LAYER = "([id, n]) => { const L = RenderBench.layers, b = L.bake(id, n, 1.6), d = b.cv.toDataURL().split(',')[1]; L.clear(); return d; }"


def webp(im, **kw):
    f = io.BytesIO()
    im.save(f, 'WEBP', method=6, **kw)
    return f.getvalue()


def drift(a, b):
    """透明度を掛けた色で比べた、最大のずれ（0〜255）"""
    lay = lambda im, bg: Image.alpha_composite(Image.new('RGBA', im.size, bg), im).convert('RGB')
    return max(hi for bg in ('#000000ff', '#ffffffff') for _, hi in ImageChops.difference(lay(a.convert('RGBA'), bg), lay(b.convert('RGBA'), bg)).getextrema())


def pack(items, width=2048, gap=2):
    """高い順に棚へ並べるだけの単純な詰め方"""
    items = sorted(items, key=lambda e: (-e['h'], e['key'])); x = y = shelf = 0
    for e in items:
        if x + e['w'] > width:
            x, y, shelf = 0, y + shelf + gap, 0
        e['sx'], e['sy'] = x, y; x += e['w'] + gap; shelf = max(shelf, e['h'])
    sheet = Image.new('RGBA', (width, y + shelf))
    for e in items:
        sheet.paste(e['im'], (e['sx'], e['sy']))
    box = sheet.getbbox()
    return sheet.crop((0, 0, box[2], box[3]))


def main():
    sys.stdout.reconfigure(encoding='utf-8'); t0 = time.time(); jobs = {}; sprites = {}; layers = {}
    opened = lambda d: Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA')
    with room() as page:
        need = page.evaluate(NEEDS); groups = {}
        for n in need:
            q = max(.25, -(-(n['real'] * 4 - .02) // 1) / 4); r = page.evaluate(PICTURE, [n, q]); im = opened(r['data'])
            e = {'key': n['key'], 'im': im, 'x': r['x'], 'y': r['y'], 'q': q, 'w': im.width, 'h': im.height, 'sx': 0, 'sy': 0}; tags = set(n['tags'])
            if n['kind'] == 'tree':
                e['f'] = f"tree-{n['seed']}-{round((n['o'].get('far') or 0) * 100)}.webp"; jobs[e['f']] = (im, {'lossless': True, 'quality': 90})
            else:
                groups.setdefault('field' if tags == {'field'} else 'quiz' if tags <= {'quiz', 'field'} else 'things', []).append(e)
            sprites[n['key']] = e
        for name, items in groups.items():
            jobs[f'{name}.webp'] = (pack(items), {'lossless': True, 'quality': 90})
            for e in items:
                e['f'] = f'{name}.webp'
        names = page.evaluate("() => Object.entries(RenderBench.layers.defs).flatMap(([id, d]) => Object.keys(d).map(n => [id, n]))")
        for i, n in names:
            im = opened(page.evaluate(LAYER, [i, n])); b = im.getbbox(); cut = im.crop(b); solid = cut.getextrema()[3][0] == 255; cut = cut.convert('RGB') if solid else cut
            layers[f'{i}/{n}'] = {'f': f'{i}-{n}.webp', 'lossy': f'{i}-{n}-q90.webp', 'x': b[0] / 1.6, 'y': b[1] / 1.6, 'w': cut.width, 'h': cut.height, 'q': 1.6}
            jobs[f'{i}-{n}.webp'] = (cut, {'lossless': True, 'quality': 90}); jobs[f'{i}-{n}-q90.webp'] = (cut.copy(), {'quality': 90})  # Pillow は保存の設定を画像側に持つので、同時に保存する2つは別の画像にする
        lines = page.evaluate("""need => { const H = RenderBench.hit, out = {}; need.filter(n => n.kind !== 'tree').forEach(n => { const k = H.key(n.kind, n.seed, n.o.state || 'normal', n.o.up, n.o.mag); if (!out[k]) out[k] = H.trace(n.kind, n.seed, { ...(n.o.state ? { state: n.o.state } : {}), up: !!n.o.up, mag: +(n.o.mag || 1).toFixed(2) }); }); return out; }""", need)
        errors = page.errors
    if errors:
        raise SystemExit(errors[:3])
    t1 = time.time()
    with ThreadPoolExecutor(8) as pool:
        made = dict(zip(jobs, pool.map(lambda j: webp(j[0], **j[1]), jobs.values())))
        worst = dict(zip(jobs, pool.map(lambda f: drift(jobs[f][0], Image.open(io.BytesIO(made[f]))), jobs)))
    bad = {f: v for f, v in worst.items() if 'q90' not in f and v > 0}
    if bad:
        raise SystemExit(f'可逆のはずの画像が元と違う: {bad}')
    if OUT.exists():  # この道具が作ったフォルダーだけを作り直す
        shutil.rmtree(OUT)
    OUT.mkdir()
    for f, data in made.items():
        (OUT / f).write_bytes(data)
    tidy = lambda v: int(v) if float(v).is_integer() else round(v, 4)
    book = {'width': WIDTH, 'source': digest(), 'files': {f: {'w': jobs[f][0].width, 'h': jobs[f][0].height, 'bytes': len(made[f])} for f in sorted(made)},
            'sprites': {k: {'f': e['f'], **{n: tidy(e[n]) for n in ('sx', 'sy', 'w', 'h', 'x', 'y', 'q')}} for k, e in sprites.items()}, 'layers': {k: {n: v if isinstance(v, str) else tidy(v) for n, v in e.items()} for k, e in layers.items()}, 'outlines': lines}
    text = json.dumps(book, ensure_ascii=False, indent=0, separators=(',', ':')); text = re.sub(r'\n(?=[-\d\]}])', '', text)
    (OUT / 'manifest.js').write_text('/* tools/export.py が書き出した一覧。手で直さない。\n   sprites：1点ごとの切り出し位置と原点、layers：背景の層、outlines：選択用の輪郭、source：元のコードの指紋 */\nwindow.RENDER_FILES = ' + text + ';\n', encoding='utf-8', newline='\n')
    size = lambda pick: sum(len(v) for f, v in made.items() if pick(f)) / 1e6; q90 = lambda f: 'q90' in f; layer = lambda f: any(f.startswith(i + '-') for i, _ in names)
    print(f'絵 {len(sprites)}点　輪郭 {len(lines)}　画像 {len(made)}枚')
    print(f'木 {size(lambda f: f.startswith("tree")):.2f}MB　小物 {size(lambda f: not layer(f) and not f.startswith("tree")):.2f}MB　背景 可逆 {size(lambda f: layer(f) and not q90(f)):.2f}MB　背景 品質90 {size(q90):.2f}MB　一覧 {(OUT / "manifest.js").stat().st_size / 1e3:.0f}KB')
    print('非可逆の最大のずれ', max(v for f, v in worst.items() if q90(f)), '／ 描いて取り出す', f'{t1 - t0:.0f}秒', '／ 保存と照合', f'{time.time() - t1:.0f}秒')
    for f in sorted(made, key=lambda f: -len(made[f]))[:14]:
        print(f'  {len(made[f]) // 1024:5}KB  {f}  {jobs[f][0].size}')


if __name__ == '__main__':
    main()
