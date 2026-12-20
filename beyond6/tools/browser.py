"""手順を既知とした、画面上のボタンとキーだけでの進行確認。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

root = Path(__file__).resolve().parents[1]
paths = ['11','0203','1044','11','2001','441044','22021333','112300','10','110334','1333214421','00031331','11','2101','03205401','33234432','32015441','0033021242','230131542202','54','4020541020','215001','2033430143','2340543040']
dest = Path(os.environ.get('SHOTS_DIR', Path(__file__).parent/'shots'))
url = sys.argv[1] if len(sys.argv)>1 else (root/'index.html').as_uri()
def screen(name):
    if os.environ.get('CAPTURE'):
        dest.mkdir(exist_ok=True, parents=True)
        page.wait_for_timeout(300)
        page.screenshot(path=dest/(name+'.png'))
def button(cmd):
    page.locator('button[data-cmd="'+cmd+'"]').last.click()
def tile(pos):
    page.locator('[data-p="'+str(pos)+'"]').click()
def press(k):
    page.keyboard.press(k)
def story(scene, watch=False, following=None):
    panel = page.locator(f'.story[data-story="{scene}"]')
    assert panel.is_visible(), scene
    key = 'onePromptWorlds.beyond6.story.' + scene
    if watch and not os.environ.get('FAST'):
        # 全15場面を実時計で最後まで見る。終章も読み終えるまでその頁に残る。
        page.wait_for_function('k=>localStorage.getItem(k)==="1"', arg=key, timeout=13500)
        assert panel.is_visible() and 'is-still' in panel.get_attribute('class').split()
        assert not panel.locator('.unspoken').count(), scene
    screen('story-' + scene)
    button('first' if scene == 'prologue' else 'story-next')
    if following:
        assert page.locator(f'.story[data-story="{following}"]').is_visible(), (scene, following)
    else:
        assert not page.locator('.story:visible').count()
    assert page.evaluate('k=>localStorage.getItem(k)', key) == '1', scene
def play(path):
    for a,d in zip(path[::2],path[1::2]):
        if a!='0':page.locator('.row[data-id="'+a+'"]').click()
        press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][int(d)])
        if os.environ.get('FAST'):
            press('Space')
        else:
            page.wait_for_function("""() => !document.querySelector('#queue .qtitle small').textContent.includes('行動中')""")
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    page=b.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(5500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.goto(url)
    print('Chromium',b.version,url,flush=True)
    title = '影縫いの少女'
    assert page.title() == title
    assert page.locator('#title .version').inner_text() == 'v1.1.0'
    assert page.locator('#marque h1').text_content() == title
    page.wait_for_timeout(250)
    screen('title')
    button('help')
    screen('help')
    button('close')
    button('begin')
    screen('intro')
    story('prologue', watch=True)
    screen('play')
    tile(17)
    page.locator('[data-p="13"]').hover()
    assert '右へ1マス押し出す' in page.locator('#guide').inner_text()
    screen('aim')
    page.mouse.click(500,420,button='right')
    assert '解除' not in page.locator('#guide').inner_text()
    tile(4)
    tile(13)
    press('Space')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    screen('wounded')
    button('replay')
    press('Space')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    button('speed')
    button('sound')
    page.reload()
    button('begin')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    assert page.locator('.row.locked').get_attribute('data-id')=='2'
    assert '×2' in page.locator('nav').inner_text()
    assert '音を出す' in page.locator('nav .sound').get_attribute('title')
    if not os.environ.get('FAST'):
        button('speed')
        assert '×1' in page.locator('nav').inner_text()
    button('sound')
    button('undo')
    assert '残り 2 手' in ' '.join(page.locator('#stats').inner_text().split())
    tile(7)
    press('Space')
    tile(2)
    press('Space')
    assert '影が満ちた' in page.locator('#dialog').inner_text()
    screen('lose')
    button('undo')
    button('retry')
    tile(17)
    tile(7)
    press('Space')
    tile(4)
    tile(2)
    press('Space')
    assert 'リラ、ひと休み' in page.locator('#dialog').inner_text()
    screen('ko')
    button('replay')
    press('Space')
    button('undo')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    press('r')
    button('hint')
    assert 'ノクスのヒント' in page.locator('#dialog').inner_text()
    screen('note')
    button('more')
    assert '槍突き' in page.locator('#dialog').inner_text()
    screen('hint')
    button('close')
    for i,path in enumerate(paths):
        if i+1 in (6,12,18,20):
            story(f'N{i+1:02d}', watch=True)
        if i in (6,12,18,23):
            before, after = {6:('grove','canal'),12:('gate','sky'),18:('bridge','castle'),23:('stitch','N24')}[i]
            story(before, watch=True, following=after)
            story(after, watch=True)
        if i+1 in (20,22,24):
            # 開幕を自然に見届け、最初の操作を演出送りに使わない。
            page.locator('#game.visiting').wait_for(state='detached')
        chapter = 1+i//6
        label = page.locator('#floorNo').inner_text()
        assert label.startswith('第%d章'%chapter) and label.endswith('%02d / 24'%(i+1)), label
        page.mouse.move(1300,600)
        if i in (3,4,5,8,9,11,13,15,17,19,21,23):
            assert ('ミオ' if i==21 else 'ノクス') in page.locator('#guide').inner_text()
            button('hint')
            button('more')
            assert {3:'跳ね針',4:'糸引き',5:'四方跳ね',8:'跳ね針',9:'鏡渡り',11:'一歩',13:'火球',15:'左に向けて',17:'一歩',19:'アルクの助け',21:'火球',23:'鏡渡り'}[i] in page.locator('#dialog').inner_text()
            button('close')
        page.mouse.move(1300,600)
        screen('floor%d'%(i+1))
        assert page.locator('#tools').evaluate('(el) => el.getBoundingClientRect().bottom < el.parentNode.getBoundingClientRect().bottom')
        assert page.locator('.row').evaluate_all('(els) => els.every(el => el.scrollWidth <= el.clientWidth + 1)')
        if i in (10,14,16,18,20,22):
            page.locator('.row[data-id="2"]').click()
            screen('select%d'%(i+1))
            press('Escape')
        previews={0:(1,13),1:(0,17),2:(1,2),3:(1,12),4:(2,2),5:(4,7),7:(1,24),8:(1,10),9:(1,24),11:(0,19),13:(2,24),15:(3,10),16:(3,22),17:(0,13),19:(5,11),21:(2,4),22:(2,7),23:(2,20)}
        if i in previews:
            a,cell_id=previews[i]
            if a:press(str(a))
            page.locator('[data-p="'+str(cell_id)+'"]').hover()
            if i==5:
                guide=page.locator('#guide').inner_text()
                assert all(name in guide for name in ['アルク','糸蜘蛛','火の魔女','一斉']),guide
            if i in (8,9):
                guide=page.locator('#guide').inner_text()
                assert '紋' in guide and '影の主' in guide, guide
            if i==19:
                assert '敵は全員行動' in page.locator('#guide').inner_text()
                assert '休み' not in page.locator('.order').inner_text()
            if i==21:
                assert 'リラ自身' in page.locator('#guide').inner_text()
            if i==23:
                assert '影の王' in page.locator('#stats').inner_text()
                assert '次 鏡渡り←' in page.locator('.reply').inner_text()
            if i in (13,15,17):
                row=page.locator('.row[data-echo]')
                assert row.locator('.echoNow').inner_text()=='影の刃'
                assert row.locator('.reply').inner_text()=={13:'次 火球→',15:'次 火球←',17:'次 影の刃✛'}[i]
            screen('preview%d'%(i+1))
            if a:press('Escape')
            page.mouse.move(1300,600)
        if i==11:
            play('000344')
            loss=page.locator('.lose').inner_text()
            assert 'リラ自身' in loss and '合わせ紋' in loss and '0番' not in loss, loss
            screen('self')
            button('retry')
            play('0003130201')
            assert '金の印の条件' in page.locator('.win').inner_text()
            assert page.locator('.tally b').last.inner_text()=='2'
            screen('simultaneous')
            button('retry')
        if i==13:
            # 借りた影で真逆の向きを選んだら、次の敵番では盤外を向いたまま不発。
            play('21')
            row=page.locator('.row[data-echo]')
            assert '右へ火球' in row.get_attribute('aria-label')
            press('1')
            assert '向き' in page.locator('#guide').inner_text()
            page.locator('[data-p="20"]').hover()
            assert '次 火球←' in row.inner_text()
            assert '休み' in row.get_attribute('aria-label') and row.locator('.echoNow').inner_text()=='火球'
            screen('reverse')
            press('ArrowLeft')
            press('Space')
            assert row.locator('.pick').inner_text()=='奪えない'
            assert '左へ火球' in row.get_attribute('aria-label') and '不発' in row.get_attribute('aria-label')
            button('undo')
            assert '右へ火球' in row.get_attribute('aria-label')
            button('retry')
        if i==15:
            # 見かけ上同じ空振りでも、記憶の向きが違えば残り手数内の勝敗も変わる。
            for direction,word in [('30','上'),('33','左')]:
                play(direction)
                assert word+'へ火球' in page.locator('.row[data-echo]').get_attribute('aria-label')
                button('hint')
                button('more')
                hint=page.locator('#dialog').inner_text()
                assert ('手数内に届かない' if word=='上' else '糸引き') in hint, hint
                button('close')
                button('undo')
        play(path)
        page.locator('[data-cmd="next"]').wait_for()
        assert '金の印を獲得' in page.locator('#dialog').inner_text()
        assert page.locator('#dialog').bounding_box()['y']>0
        screen('win%d'%(i+1))
        if i==0:
            button('replay')
            press('Space')
            page.locator('[data-cmd="next"]').wait_for()
        print('Clear',i+1,flush=True)
        button('next')
    story('release', watch=True, following='epilogue')
    story('epilogue', watch=True)
    page.wait_for_timeout(400)
    screen('end')
    assert '24 / 24' in page.locator('#dialog').inner_text() and page.locator('.farewell').is_visible()
    button('backtitle')
    page.reload()
    button('map')
    button('album')
    assert page.locator('.leaves button:enabled').count() == 15
    button('read-epilogue')
    story('epilogue')
    assert page.locator('.leaves').is_visible()
    button('close')
    button('ending')
    story('release', following='epilogue')
    story('epilogue')
    button('map')
    screen('map')
    assert page.locator('.lands .gilt').count()==24
    for chapter in range(1,5):
        button('chapter-'+str(chapter))
        assert page.locator('.stop .gilt').count()==6
        screen('chapter'+str(chapter))
        button('chapter-0')
    button('chapter-3')
    button('floor-12')
    assert '風渡る丘' in page.locator('#floorName').inner_text()
    button('menu')
    button('backtitle')
    button('begin')
    assert '風渡る丘' in page.locator('#floorName').inner_text()
    # 盤面を動かしたまま地図を往復。再選択しない限りは戻す履歴も維持する。
    button('menu')
    button('map')
    button('chapter-2')
    button('floor-6')
    play('22')
    snapshot = page.evaluate("localStorage.getItem('onePromptWorlds.beyond6.v2')")
    labels = page.locator('#cells button').evaluate_all('els=>els.map(e=>e.ariaLabel)')
    button('menu')
    button('map')
    button('ending')
    story('release', following='epilogue')
    story('epilogue')
    button('resume')
    assert page.evaluate("localStorage.getItem('onePromptWorlds.beyond6.v2')")==snapshot
    assert page.locator('#cells button').evaluate_all('els=>els.map(e=>e.ariaLabel)')==labels
    button('menu')
    button('map')
    button('chapter-4')
    press('Escape')
    press('Escape')
    assert page.evaluate("localStorage.getItem('onePromptWorlds.beyond6.v2')")==snapshot
    assert page.locator('#cells button').evaluate_all('els=>els.map(e=>e.ariaLabel)')==labels
    button('undo')
    assert '残り 4 手' in ' '.join(page.locator('#stats').inner_text().split())
    assert not errors,errors
    print('All OK')
    b.close()
