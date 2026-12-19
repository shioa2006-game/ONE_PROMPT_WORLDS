"""手順を既知とした、画面上のボタンとキーだけでの進行確認。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

root = Path(__file__).resolve().parents[1]
paths = ['11','0203','1044','22021333','112300','1333214421','11','03205401','32015441','230131542202','4020541020','2033430143']
dest = Path(__file__).parent/'shots'
url = sys.argv[1] if len(sys.argv)>1 else (root/'index.html').as_uri()
def screen(name):
    if os.environ.get('CAPTURE'):
        dest.mkdir(exist_ok=True)
        page.screenshot(path=dest/(name+'.png'))
def button(cmd):
    page.locator('button[data-cmd="'+cmd+'"]').last.click()
def tile(pos):
    page.locator('[data-p="'+str(pos)+'"]').click()
def press(k):
    page.keyboard.press(k)
def play(path):
    for a,d in zip(path[::2],path[1::2]):
        if a!='0':page.locator('.row[data-id="'+a+'"]').click()
        press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][int(d)])
        if os.environ.get('FAST'):
            press('Space')
        else:
            page.wait_for_function("""() => document.querySelector('#dialog h2') || /次の一手|残り一手|一歩移動　|クリックで盗む|次の手で解錠/.test(document.querySelector('#guide h3').innerText)""")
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
    title = '一手泥棒 ― 黒猫は夜明けを盗み返す ―'
    assert page.title() == title
    assert page.locator('#marque h1').text_content() == title
    page.wait_for_timeout(250)
    screen('title')
    button('help')
    screen('help')
    button('close')
    button('begin')
    button('first')
    screen('play')
    tile(17)
    page.locator('[data-p="13"]').hover()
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
    button('sound')
    button('undo')
    assert '残り 2 手' in ' '.join(page.locator('#stats').inner_text().split())
    tile(7)
    press('Space')
    tile(2)
    press('Space')
    assert '鐘が鳴った' in page.locator('#dialog').inner_text()
    screen('lose')
    button('undo')
    button('retry')
    tile(17)
    tile(7)
    press('Space')
    tile(4)
    tile(2)
    press('Space')
    assert '捕まる' in page.locator('#dialog').inner_text()
    screen('ko')
    button('replay')
    press('Space')
    button('undo')
    assert '残り 1 手' in ' '.join(page.locator('#stats').inner_text().split())
    press('r')
    button('hint')
    button('more')
    screen('hint')
    button('close')
    for i,path in enumerate(paths):
        assert page.locator('#floorNo').inner_text().startswith('第 %02d 階'%(i+1))
        page.mouse.move(1300,600)
        screen('floor%d'%(i+1))
        if i in (5,7,9,11):
            page.locator('.row[data-id="2"]').click()
            screen('select%d'%(i+1))
            press('Escape')
        if i in (0,1,2,4,8,11):
            a,cell_id=[(1,13),(0,17),(1,2),(1,24),(3,22),(2,7)][[0,1,2,4,8,11].index(i)]
            if a:press(str(a))
            page.locator('[data-p="'+str(cell_id)+'"]').hover()
            screen('preview%d'%(i+1))
            if a:press('Escape')
            page.mouse.move(1300,600)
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
    page.wait_for_timeout(400)
    screen('end')
    assert '12 / 12' in page.locator('#dialog').inner_text()
    button('backtitle')
    page.reload()
    button('map')
    button('ending')
    button('map')
    screen('map')
    button('floor-6')
    assert '踊る人形' in page.locator('#floorName').inner_text()
    button('menu')
    button('backtitle')
    button('begin')
    assert '踊る人形' in page.locator('#floorName').inner_text()
    assert not errors,errors
    print('All OK')
    b.close()
