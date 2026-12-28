"""資料用の比較画像を撮る。ゲームの素材には使わない（素材は export.py が作る）。
  python -B tools/capture.py                    すべての組を同時に
  python -B tools/capture.py ways place pick fine    組ごと（互いに独立）
すべて同じ描画コードと同じ条件から描き、切り抜きの位置も数値で指定する。"""
import base64
import io
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from room import ROOT, room

OUT = ROOT / 'docs'
FONT = ImageFont.truetype('C:/Windows/Fonts/YuGothB.ttc', 22)
DRAW = """async ([o, w, h, box, format]) => { const RB = RenderBench, S = RB.scene; S.reset(); RB.files.format = format || 'lossless'; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const s = S.base({ still: true, ...o }); await S.prepare(s, w); S.paint(cv.getContext('2d'), s); const [x, y, bw, bh] = box || [0, 0, w, h], k = document.createElement('canvas'); k.width = bw; k.height = bh; k.getContext('2d').drawImage(cv, -x, -y); return k.toDataURL('image/png').split(',')[1]; }"""
SHAPES = """([kind, seeds, z, gx, gy, cols, w, h, lods]) => { const cv = document.createElement('canvas'), list = lods ? seeds.flatMap(s => lods.map(l => [s, l])) : seeds.map(s => [s, 2]); cv.width = w * cols; cv.height = h * Math.ceil(list.length / cols); const c = cv.getContext('2d'); c.fillStyle = '#f4efe2'; c.fillRect(0, 0, cv.width, cv.height); list.forEach(([s, lod], i) => { const X = w * (i % cols), Y = h * Math.floor(i / cols); c.save(); c.translate(X + gx, Y + gy); c.scale(z, z); RenderBench.original(c, kind, s, { cache: false, lod, role: kind === 'tree' ? 'scenery' : 'target' }); c.restore(); c.font = '600 22px "Yu Gothic UI",sans-serif'; c.fillStyle = '#3a3048'; c.fillText(s + '番' + (lods ? '　' + ['Light', 'Standard', 'High'][lod] : ''), X + 14, Y + 30); }); return cv.toDataURL('image/png').split(',')[1]; }"""


def picture(data):
    return Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')


def board(name, rows, quality=88, gap=6):
    """[[（説明, 絵）…]…] を、説明の帯つきで並べて保存する"""
    h = 36; widths = [max(r[i][1].width for r in rows if i < len(r)) for i in range(max(map(len, rows)))]; heights = [max(p.height for _, p in r) + h for r in rows]
    out = Image.new('RGB', (sum(widths) + gap * (len(widths) - 1), sum(heights) + gap * (len(rows) - 1)), '#2c2740'); d = ImageDraw.Draw(out); y = 0
    for r, high in zip(rows, heights):
        x = 0
        for i, (label, p) in enumerate(r):
            d.text((x + 10, y + 6), label, font=FONT, fill='#fff7e2'); out.paste(p, (x, y + h)); x += widths[i] + gap
        y += high + gap
    out.save(OUT / f'{name}.jpg', quality=quality, optimize=True, progressive=True); print(f'{name}.jpg {out.size} {(OUT / f"{name}.jpg").stat().st_size // 1024}KB')


def ways():
    with room(900, 600) as page:
        shot = lambda o, w=1920, h=1080, box=None, f=None: picture(page.evaluate(DRAW, [o, w, h, box, f])); names = {'A': 'A 毎回コード', 'B2': 'B′ 実行時に保存', 'C': 'C 書き出し（可逆）', 'Q': 'C 書き出し（品質90）'}
        way = lambda k, o, **kw: (names[k], shot({**o, 'way': 'C' if k == 'Q' else k}, f='lossy' if k == 'Q' else None, **kw))
        board('ways-100', [[way(k, {'scene': 'grove', 't': 5}, box=[420, 300, 480, 560]) for k in names]])
        board('ways-400', [[way(k, {'scene': 'grove', 't': 5, 'z': 4, 'cx': 560, 'cy': 560}, box=[700, 260, 480, 560]) for k in names]])
        board('ways-25', [[way(k, {'scene': 'grove', 't': 5, 'z': .25}, box=[720, 405, 480, 270]) for k in names]])
        board('ways-times', [[(f'{t}　{names[k]}', shot({'scene': 'court', 'time': i, 'way': k}).resize((640, 360), Image.LANCZOS)) for i, t in (('day', '昼'), ('dusk', '夕方'), ('night', '夜'))] for k in ('A', 'C')])
        a = shot({'scene': 'grove', 't': 5, 'way': 'A'}); from PIL import ImageChops
        board('ways-diff', [[(f'A と {names[k]} の差（8倍に強調）', ImageChops.difference(a, way(k, {'scene': 'grove', 't': 5})[1]).point(lambda v: min(255, v * 8)).resize((640, 360), Image.LANCZOS)) for k in ('B2', 'C', 'Q')]])
        assert not page.errors, page.errors[:2]


def place():
    with room(900, 600) as page:
        shot = lambda o, w=1920, h=1080, box=None: picture(page.evaluate(DRAW, [o, w, h, box, None]))
        board('order', [[(t, shot({'scene': 'grove', 'pack': p, 't': 3.2, 'way': 'B2'}, box=[330, 250, 480, 500])) for p, t in (('each', '50本を1本ずつ'), ('bands', '歩く帯だけ1本ずつ'), ('sheet', '森を1枚に（幹の前へ出る）'))]])
        board('magic', [[(f'{t}秒　{n}', shot({'scene': 'magic', 't': t, 'way': 'C'}).resize((640, 360), Image.LANCZOS)) for t, n in r] for r in (((1.6, '石が浮く'), (3.8, '石が大きく・丸太が燃える'), (6.4, 'しげみに花・岩が熱い')), ((8.2, '丸太が焦げる'), (9.6, '岩にひび'), (0, '最初')))])
        board('grand', [[(t, shot({'scene': 'grand', 'time': i, 't': 6.4, 'way': 'D'}).resize((640, 360), Image.LANCZOS)) for i, t in (('day', '複合・昼'), ('dusk', '複合・夕方'), ('night', '複合・夜'))]])
        board('gorge-feet', [[('見分け問題の配置（フィンは常に中央）', shot({'scene': 'gorge', 'quiz': 34, 'way': 'A'}).resize((800, 450), Image.LANCZOS)), ('比較室の石橋の谷（本編に近い立ち位置）', shot({'scene': 'gorge', 'way': 'A'}).resize((800, 450), Image.LANCZOS))]])
        assert not page.errors, page.errors[:2]


def pick():
    with room(1600, 900, clean=True) as page:
        def view(**o):
            page.evaluate('o => lab.render(o)', o); page.wait_for_timeout(120); b = page.locator('#mat').bounding_box()
            return Image.open(io.BytesIO(page.screenshot(clip=b))).convert('RGB')
        both = lambda name, a, b, box: board(name, [[(a[0], view(**a[1]).crop(box)), (b[0], view(**b[1]).crop(box))]])
        both('night', ('夜　補助なし', dict(tab='see', place='court', quiz=13, time='night')), ('夜　縁を月明かりで照らす（試作）', dict(tab='see', place='court', quiz=13, time='night', aid=True)), (0, 400, 780, 700))
        page.evaluate("() => lab.render({ tab: 'see', place: 'gorge', quiz: 34, how: 'rect' })"); r = []
        for how, t in (('rect', '矩形（3.0-B）で (516,474) を押す'), ('shape', '輪郭（提案）で同じ点を押す')):
            page.evaluate("how => lab.render({ tab: 'see', place: 'gorge', quiz: 34, how })", how)
            p = page.evaluate("() => { const b = document.querySelector('#left canvas').getBoundingClientRect(), k = Math.min(b.width / 1600, b.height / 900); return [b.left + b.width / 2 + (516 - 800) * k, b.top + b.height / 2 + (474 - 450) * k]; }"); page.mouse.click(*p); page.wait_for_timeout(150)
            r.append((t, Image.open(io.BytesIO(page.screenshot(clip={'x': p[0] - 330, 'y': p[1] - 200, 'width': 660, 'height': 340}))).convert('RGB')))
        board('pick', [r]); assert not page.errors, page.errors[:2]
    with room(1600, 900) as page:
        for name, o in {'desk-view': {'scene': 'grand', 'time': 'dusk', 't': 6.4, 'lw': 'A', 'rw': 'D'}, 'desk-cache': {'tab': 'cache'}}.items():
            page.evaluate('o => lab.render(o)', o)
            if o.get('tab') == 'cache':
                page.click('#play'); page.wait_for_timeout(1200); page.click('#play')
            page.wait_for_timeout(300); page.screenshot(path=str(OUT / f'{name}.jpg'), type='jpeg', quality=86); print(name)
        assert not page.errors, page.errors[:2]


def fine():
    with room(900, 600) as page:
        sheet = lambda *a: picture(page.evaluate(SHAPES, list(a))); shot = lambda o, w=1920, h=1080, box=None: picture(page.evaluate(DRAW, [o, w, h, box, None]))
        board('fine-shapes', [[('大きな岩（約2.6倍）', sheet('rock', [3], 2.6, 250, 260, 3, 640, 310, [2, 1, 0]))], [('しげみ（約2.6倍）', sheet('bush', [2], 2.6, 250, 260, 3, 640, 310, [2, 1, 0]))], [('広葉樹（約1.5倍）', sheet('tree', [15], 1.5, 230, 575, 3, 640, 615, [2, 1, 0]))]])
        board('fine-scene', [[(t, shot({'scene': 'grove', 't': 5, 'way': 'B2', 'lod': l, 'back': b}, 1280, 720, [280, 200, 620, 420])) for l, b, t in ((2, 2, 'すべて High'), (2, 0, '物 High・背景 Light'), (0, 0, 'すべて Light'))]])
        board('dots-trees', [[('広葉樹　Dots の指摘 P30B-004', sheet('tree', [45, 15, 81], 1.6, 240, 605, 3, 640, 645, None))]]); board('dots-logs', [[('丸太　Dots の指摘 P30B-005', sheet('log', [1, 2, 3, 4, 5, 6], 2.3, 270, 215, 3, 540, 260, None))]]); assert not page.errors, page.errors[:2]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); names = sys.argv[1:]
    if len(names) == 1:
        globals()[names[0]](); sys.exit()
    runs = [subprocess.Popen([sys.executable, '-B', str(Path(__file__)), n]) for n in names or ['ways', 'place', 'pick', 'fine']]; sys.exit(max(p.wait() for p in runs))
