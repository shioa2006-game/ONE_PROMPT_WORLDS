"""ブラウザでデモの時刻と表示条件を固定して撮影する。人物データには使用しない。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / 'docs'
out.mkdir(exist_ok=True)


def shoot(name, w=1280, h=720, ui=False, **state):
    pg.set_viewport_size(dict(width=w, height=h))
    if state.get('t'):
        state['still'] = False
    pg.evaluate("""async ([s,ui])=>{
        document.body.classList.toggle('clean',!ui);
        lab.render(s);
        await document.fonts.ready;
        await new Promise(resolve=>requestAnimationFrame(()=>{lab.paint();resolve()}));
    }""", [state, ui])
    pg.screenshot(path=out / (name + '.jpg'), quality=92, type='jpeg')
    assert not errors, errors


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', args=[
        '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = browser.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto((root / 'index.html').as_uri())
    ids = pg.evaluate('Cast.all')
    shoot('desk', 1440, 850, ui=True)
    shoot('lineup', 2048, 1220)
    shoot('students', 1750, 732, roster=ids[:5], arrange='row')
    shoot('adults', 1500, 780, roster=ids[5:], arrange='row')
    shoot('faces', 1950, 975, mode='faces')
    shoot('gray', 1560, 800, mode='faces', names=False, gear=False, view='gray')
    shoot('silhouette', 1836, 1000, view='shadow', gear=False, names=False)
    shoot('gestures', 2080, 1190, pose='unique', mood='unique', t=1.69)
    for actor in ids:
        shoot(actor, 644, 1096, mode='one', id=actor)
        shoot(actor + '-sheet', 1280, 862, mode='sheet', id=actor)
    for j, line in enumerate([0, 4, 2, 3, 3, 2, 3]):
        place = pg.evaluate('i=>Cast.lines[i][2]', j)
        shoot('talk-' + str(j), mode='dialog', place=place, pair=j, line=line, t=2.37 if j!=4 else 2.47)
    for place in ['class', 'town', 'forest', 'library']:
        shoot(place, mode='field', place=place, lod=1, names=False)
    for size in [100, 105, 110, 115, 120]:
        shoot('court-' + str(size), mode='field', lod=1, size=size, names=False)
    shoot('crowd', mode='field', place='class', people=9, lod=1, focus='obj2')
    for j, t in enumerate([3.76, 2.52, 2.02, 3.75]):
        shoot(['lesson', 'spell', 'duel', 'flowers'][j], mode='show', show=j, t=t)
    shoot('water', mode='show', show=2, t=6.29)
    shoot('phone', 390, 844, ui=True)
    shoot('phone-talk', 844, 390, ui=True, mode='dialog', pair=1, line=4, place='class', t=2.4)
    browser.close()
