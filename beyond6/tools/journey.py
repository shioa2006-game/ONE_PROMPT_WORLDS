"""4画面で初回の章遷移・月兎・地図・終幕を検査。記録は毎回空のブラウザで作る。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = "onePromptWorlds.beyond6.v2"
SIZES = [(375, 667), (390, 844), (1366, 768), (1920, 1080)]


def check(browser, width, height):
    touch = width < 600
    errors = []

    def create_page():
        page = browser.new_page(viewport=dict(width=width, height=height),
                                is_mobile=touch, has_touch=touch, device_scale_factor=2 if touch else 1)
        page.set_default_timeout(5000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        return page

    p = create_page()
    p.goto((ROOT / 'index.html').as_uri())

    def press(selector):
        target = p.locator(selector + ':visible').last
        target.tap() if touch else target.click()

    def button(cmd):
        press(f'[data-cmd="{cmd}"]')

    def tile(pos):
        press(f'[data-p="{pos}"]')

    def saved():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def screen(name):
        if not touch:
            p.mouse.move(2, 2)
        p.wait_for_timeout(115)
        assert p.evaluate("""() => [...document.querySelectorAll(
            '#dialog,#floorNo,#floorName,#nav,#tools,.row,.stop,.land,.chartTitle,#marque h1,#marque .sub,#board'
        )].every(e=>{
            const r=e.getBoundingClientRect();
            return !r.width || (r.left>=-1 && r.right<=innerWidth+1 &&
                r.top>=-1 && r.bottom<=innerHeight+1 && e.scrollWidth<=e.clientWidth+1)
        })"""), (width, name)
        if os.environ.get('SHOTS_DIR'):
            dest = Path(os.environ['SHOTS_DIR']) / str(width)
            dest.mkdir(exist_ok=True, parents=True)
            p.screenshot(path=dest / (name + '.png'), scale='css')

    screen('title')
    button('help')
    screen('help')
    button('close')
    button('begin')
    button('first')
    screen('forest')
    button('menu')
    button('map')
    screen('locked')
    button('chapter-4')
    assert p.locator('.stop:disabled').count() == 3
    button('chapter-0')
    button('close')
    button('close')

    # 操作マスのクリックまたはタップだけで新しい面へ。最初の三面は演出を送る。
    def play(code):
        for src, d in zip(code[::2], code[1::2]):
            pos = p.evaluate("""([id,d])=>{
                const v=JSON.parse(localStorage.getItem('onePromptWorlds.beyond6.v2'));
                let s=ClockRules.start(Floors.find(l=>l.id===v.id));
                for(const a of v.path)s=ClockRules.play(s,...a).s;
                return ClockRules.moves(s).find(a=>a.source===id && a.d===d).cells[0]
            }""", [int(src), int(d)])
            if src != '0':
                press(f'.row[data-id="{src}"]')
            tile(pos)
            p.keyboard.press('Space')
        p.locator('[data-cmd=next]').wait_for()

    for path in ['11', '0203', '1044']:
        play(path)
        button('next')
    assert saved()['id'] == 'N04'
    screen('rabbit')
    button('menu')
    button('map')
    screen('journey')
    button('chapter-1')
    screen('village')
    button('floor-3')
    # 有効な空マスに跳ね針。次手の鍵、再開、取り消しを確認。
    tile(24)
    tile(0)
    p.locator('.row.locked[data-id="1"]').wait_for()
    assert saved()['path'] == [[1, 0]]
    p.reload()
    button('begin')
    assert p.locator('.row.locked[data-id="1"]').count() == 1
    button('undo')
    tile(24)
    screen('choice')
    tile(12)
    p.locator('[data-cmd=next]').wait_for()
    assert saved()['record']['N04'] == dict(steps=1, gold=True)
    screen('victory')
    # 実時間での通しプレイと仮想時計を分離。直前の手順を別環境で復元して観察する。
    live, record = p, saved()
    p = create_page()
    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.goto(live.url)
    p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))', [KEY, record])
    p.reload()
    p.locator('#title [data-cmd=begin]').evaluate('el=>el.click()')
    p.clock.fast_forward(80)
    p.evaluate("""()=>{
        const draw=Art.draw;
        Art.draw=(c,v,t)=>{window.sample=[v.active?.actor??-1, v.motion?.ms]; return draw(c,v,t)}
    }""")
    p.locator('#dialog [data-cmd=replay]').evaluate('el=>el.click()')
    last = 0
    for ms in [72, 179, 305, 388, 466, 540, 619, 713, 818, 1050]:
        p.clock.fast_forward(ms-last)
        last = ms
        actor, start = (2,805) if ms>=805 else (0,340) if ms>=340 else (-1,0)
        assert p.evaluate('window.sample') == [actor, ms-start], (width, ms, p.evaluate('window.sample'))
        screen(f'p{ms}')
    p.clock.fast_forward(1600)
    assert saved()['path'] == [[1, 1]]
    assert p.locator(".win").is_visible() and saved() == record
    p.close()
    p = live
    button('next')
    for i, path in enumerate(['22021333', '112300', '1333214421', '11', '03205401',
                              '32015441', '230131542202', '4020541020', '2033430143'], 5):
        if i in (5, 8, 11, 13):
            screen(f'play{i}')
        play(path)
        button('next')
    p.locator('.end').wait_for()
    assert saved()['honors'] == dict(clear=[13], gold=[13])
    screen('ending')
    button('map')
    screen('complete')
    button('ending')
    assert saved()['ending'] and not errors, errors
    print(width, height, 'touch' if touch else 'mouse', 'OK', flush=True)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in SIZES:
            check(browser, *size)
        browser.close()
