"""既読の冒険を「はじめから」で遊び直す。検査用のブラウザだけに旧版相当の記録を作る。"""
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
KEY = 'onePromptWorlds.beyond6.v2'
PATHS = [
    '11', '0203', '1044', '11', '2001', '441044',
    '22021333', '112300', '10', '110334', '1333214421', '00031331',
    '11', '2101', '03205401', '33234432', '32015441', '0033021242',
    '230131542202', '54', '4020541020', '215001', '2033430143', '2340543040',
]
PAGES = {6: ['N06'], 7: ['grove', 'canal'], 12: ['N12'], 13: ['gate', 'sky'], 18: ['N18'],
         19: ['bridge', 'castle'], 20: ['N20'], 24: ['stitch', 'N24']}
VISITS = {20, 22, 24}


def check(browser, width, height):
    touch = width < 600
    p = browser.new_page(viewport=dict(width=width, height=height), is_mobile=touch, has_touch=touch)
    p.set_default_timeout(3000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    # 最短600msの共闘演出も、表示の直後に取りこぼさず検査する。
    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.goto((ROOT / 'index.html').as_uri())
    key = p.keyboard.press

    def button(cmd):
        b = p.locator(f'[data-cmd="{cmd}"]:visible').last
        r = b.bounding_box()
        x, y = r['x'] + r['width']/2, r['y'] + r['height']/2
        assert 0 <= x < width and 0 <= y < height, (cmd, r)
        assert b.evaluate('(b,[x,y])=>b.contains(document.elementFromPoint(x,y))', [x, y]), cmd
        (p.touchscreen.tap if touch else p.mouse.click)(x, y)

    def save():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def scene(name):
        assert p.locator(f'.story[data-story="{name}"]').is_visible(), name

    def board():
        assert p.locator('#game').is_visible()
        assert not p.locator('#game.visiting, #shade:visible').count(), save()['id']

    def move(code):
        for src, direction in zip(code[::2], code[1::2]):
            if src != '0':
                key(src)
            key(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][int(direction)])
            key('Space')

    def restart():
        button('restart')
        button('restart-confirm')
        scene('prologue')

    assert not p.locator('[data-cmd=restart]').count()
    button('begin')
    scene('prologue')
    button('first')
    assert save()['id'] == 'O01'

    # 第2面の途中からの再出発では、未開放の面や終幕を開けない。
    move('11')
    button('next')
    move('02')
    button('menu')
    button('backtitle')
    partial = save()
    assert partial['id'] == 'O02' and partial['path'] == [[0, 2]]
    restart()
    button('close')
    assert save() == partial
    restart()
    button('first')
    assert save()['id'] == 'O01' and save()['path'] == []
    assert save()['unlocked'] == ['O01', 'O02'] and not save()['ending']
    assert save()['record'] == partial['record']
    p.reload()
    button('begin')
    board()
    assert save()['id'] == 'O01' and save()['path'] == []

    # v1.0.0で全金取得後に第16面に戻り、一手だけ指した記録。全挿絵・全共闘が既読。
    p.evaluate("""key=>{
      const record=Object.fromEntries(Floors.map(l=>[l.id,{steps:l.par,gold:true}]));
      localStorage.setItem(key,JSON.stringify({
        id:'N16',record,unlocked:Floors.map(l=>l.id),path:[[3,3]],
        started:true,ended:false,sound:false,fast:true,ending:true,honors:{clear:[12,24],gold:[12,24]}
      }));
      for(const id in Tales.pages)localStorage.setItem('onePromptWorlds.beyond6.story.'+id,'1');
      for(const id of ['N20','N22','N24'])
        localStorage.setItem('onePromptWorlds.beyond6.welcome.'+id,id==='N24'?'111':'1')
    }""", KEY)
    p.reload()
    original = save()
    before = p.evaluate('({...localStorage})')
    assert 'つづきから' in p.locator('#title').inner_text()
    assert 'はじめから' in p.locator('#title').inner_text()
    button('restart')
    button('close')
    assert not p.locator('#shade').is_visible()
    assert p.evaluate('({...localStorage})') == before
    restart()
    p.clock.fast_forward(12200)
    scene('prologue')
    key('Escape')
    assert p.evaluate('({...localStorage})') == before
    p.reload()
    button('begin')
    board()
    assert save() == original and '風見の五線譜' in p.locator('#floorName').inner_text()
    assert p.locator('.row.locked[data-id="3"]').is_visible()
    button('menu')
    button('backtitle')
    restart()
    button('finish-page')
    button('finish-page')  # プロローグをもう一度再生しても、出発前の記録を維持。
    assert p.evaluate('({...localStorage})') == before
    button('first')
    assert save()['id'] == 'O01' and not save()['path'] and not save()['ended']

    def retained():
        now = save()
        for field in ('record', 'unlocked', 'honors', 'ending', 'sound', 'fast'):
            assert now[field] == original[field], (now['id'], field)
        stored = p.evaluate('({...localStorage})')
        for name, value in before.items():
            if name != KEY:
                assert stored.get(name) == value, (now['id'], name)

    retained()
    assert '×2' in p.locator('nav').inner_text()
    assert '音を出す' in p.locator('nav .sound').get_attribute('title')
    button('menu')
    button('map')
    button('album')
    assert p.locator('.leaves button:enabled').count() == 15
    for _ in range(3):
        button('close')

    # 初回進入だけ再生。再挑戦や一手戻しはすぐ盤面へ。途中で閉じても残りの挿絵を再生。
    for n, code in enumerate(PATHS, 1):
        for name in PAGES.get(n, []):
            scene(name)
            button('story-next')
        if n in VISITS:
            assert p.locator('#game.visiting').is_visible(), n
            key('Space')
        board()
        assert p.locator('#floorNo').inner_text().endswith(f'{n:02d} / 24')
        if n in PAGES or n in VISITS:
            button('retry')
            board()
            if n in (6, 20, 24):
                button('menu')
                button('map')
                button('chapter-' + str((n - 1)//6 + 1))
                button('floor-' + str(n - 1))
                board()
            if len(code) > 2:
                move(code[:2])
                assert len(save()['path']) == 1
                button('undo')
                board()
                assert not save()['path']
        if n in (6, 16, 22):
            move(code[:2])
            snapshot = save()
            p.reload()
            button('begin')
            board()
            assert save() == snapshot
            code = code[2:]
        move(code)
        assert p.locator('.win .medal:not(.dim)').is_visible(), n
        retained()
        button('next')
    scene('release')
    button('story-next')
    scene('epilogue')
    button('story-next')
    assert p.locator('.end.home').is_visible() and save()['ended']
    button('backtitle')
    p.reload()
    restart()
    button('first')
    board()
    assert save()['id'] == 'O01' and not save()['path'] and not save()['ended']
    retained()
    # 序章を見ている間に他のタブで記録が変わった場合は、上書きせずに表紙へ。
    button('menu')
    button('backtitle')
    restart()
    p.evaluate('([k,data])=>localStorage.setItem(k,JSON.stringify(data))', [KEY, partial])
    button('first')
    assert p.locator('#title').is_visible() and save() == partial
    assert '別のタブ' in p.locator('#notice').inner_text()
    p.reload()
    button('begin')
    board()
    assert save() == partial
    assert not errors, errors
    p.close()
    print(width, height, '取消・再開、全24面の再出発、全15場面・共闘3面、終幕後の再出発と記録保持に合格')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in [(1366, 768), (375, 667)]:
            check(browser, *size)
        browser.close()
