# ギャラリー用のサムネイル候補を撮る（検証用）
# 計画どおりに建てながら数日すすめた町を、いくつかの場所・時刻で撮る。
# 使い方: python tools/thumb.py OUTDIR [seed]
#   候補は OUTDIR/cand_*.png。選んだものを --make NAME で assets/thumbs/beyond7(.webp/-640.webp) にする:
#   python tools/thumb.py OUTDIR --make cand_2
import json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'
OUT = sys.argv[1]

PLAN = [
    {'kind': 'stairs', 'x0': 30, 'y0': 98, 'x1': 57, 'y1': 71},
    {'kind': 'building', 'type': 'altar', 'x': 63, 'y': 55},
    {'kind': 'stairs', 'x0': 66, 'y0': 56, 'x1': 62, 'y1': 52},
    {'kind': 'stairs', 'x0': 63, 'y0': 51, 'x1': 67, 'y1': 47},
    {'kind': 'building', 'type': 'forge', 'x': 70, 'y': 44},
    {'kind': 'building', 'type': 'market', 'x': 41, 'y': 97},
    {'kind': 'stairs', 'x0': 61, 'y0': 70, 'x1': 48, 'y1': 57},
    {'kind': 'plat', 'x0': 48, 'y0': 56, 'x1': 61, 'y1': 56},
    {'kind': 'building', 'type': 'house', 'x': 44, 'y': 53},
    {'kind': 'building', 'type': 'lamp', 'x': 52, 'y': 54},
    {'kind': 'building', 'type': 'swing', 'x': 33, 'y': 97},
    {'kind': 'stairs', 'x0': 68, 'y0': 46, 'x1': 62, 'y1': 40},
    {'kind': 'stairs', 'x0': 62, 'y0': 39, 'x1': 75, 'y1': 26},
]
SHOTS = [
    # name, center cell, zoom, hour
    ('cand_1', (60, 63), 2, 9.5),
    ('cand_2', (48, 86), 2, 10.5),
    ('cand_3', (64, 52), 2, 16.8),
    ('cand_4', (56, 60), 2, 17.6),
]

def make(name):
    from PIL import Image
    src = os.path.join(OUT, name + '.png')
    repo = os.path.dirname(ROOT)
    im = Image.open(src).convert('RGB')
    assert im.size == (1280, 720), im.size
    im.save(os.path.join(repo, 'assets', 'thumbs', 'beyond7.webp'), 'WEBP', quality=86, method=6)
    im.resize((640, 360), Image.LANCZOS).save(os.path.join(repo, 'assets', 'thumbs', 'beyond7-640.webp'), 'WEBP', quality=88, method=6)
    print('made thumbs from', src)

def main():
    if '--make' in sys.argv:
        make(sys.argv[sys.argv.index('--make') + 1]); return
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 7
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        pg = ctx.new_page()
        pg.goto(URL); pg.wait_for_timeout(800)
        J = pg.evaluate
        J('FMA.newGame(%d); FMA.skipHint();' % seed)
        r = J('(plan) => { const r = FMA.runPlan(plan, 4, 8); FMA.S.res += 0; return r; }', PLAN)
        print(json.dumps(r, ensure_ascii=False))
        for name, (cx, cy), z, hour in SHOTS:
            J('''([h]) => { const S = FMA.S; const d = Math.floor(S.time / 24); let t = d * 24 + h; if (t < S.time) t += 24;
                  while (S.time < t) FM.Sim.tick(S, 0.1); }''', [hour])
            quiet = 'FM.UI.closeModal(); FMA.S.hint = null; const U = FM.UI.UI; U.lastFeed = FMA.S.feed.length ? FMA.S.feed[FMA.S.feed.length - 1].id : U.lastFeed; U.banners = []; FM.UI.hideBanner(); document.getElementById("feed").innerHTML = ""; document.getElementById("toast").classList.add("hidden"); document.getElementById("zone").style.opacity = 0;'
            J(quiet)
            J('FMA.cam(%d, %d, %d)' % (cx, cy, z))
            pg.wait_for_timeout(1800)
            J(quiet)
            pg.wait_for_timeout(100)
            pg.screenshot(path=os.path.join(OUT, name + '.png'))
            print('shot', name, J('[FM.Sim.dayOf(FMA.S), +FM.Sim.hourOf(FMA.S).toFixed(1), FMA.S.res]'))
        b.close()

if __name__ == '__main__':
    main()
