"""Chrome の通常入力による通し試験。ゲームの状態を注入しない。
game55 から python tools/play.py で実行。--shots で途中画面も記録する。
"""
from pathlib import Path
import sys, json, subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
plan=json.loads(subprocess.check_output(['node',str(root/'tools/verify.js'),'--routes']))
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome", headless=True)
    page=b.new_page(viewport={"width":1280,"height":720})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda r:errors.append(r.url))
    page.goto((root/'index.html').as_uri())
    mouse=page.mouse
    scale=1280/1440
    def snap(name):
        if '--shots' in sys.argv:
            page.screenshot(path=root/'tools'/(name+'.png'))
    def click(x,y,pause=150):
        mouse.click(x*scale,y*scale)
        page.wait_for_timeout(pause)
    def progress():
        # 保存内容は観測のみ
        return page.evaluate("JSON.parse(localStorage.getItem('star-net-55.v1'))")
    click(430,556)
    for i,row in enumerate(plan,1):
        w,h=row['w'],row['h']
        d=min(150,872/w,518/h)
        def pos(j):
            return ((720+(j%w+.5-w/2)*d)*scale,(458+(j//w+.5-h/2)*d)*scale)
        if i in [2,6,7,12,13,15,17,19,23,25,27,29,30]:snap('stage'+str(i))
        for j,(first,second) in enumerate(row['steps']):
            mouse.move(*pos(first))
            if (i+j)%2:
                mouse.down()
            else:
                mouse.click(*pos(first))
            mouse.move(*pos(second),steps=3)
            if (i,j) in [(15,0),(23,0),(30,0)]:snap('plan'+str(i))
            if (i+j)%2: mouse.up()
            else: mouse.click(*pos(second))
            last=j+1==len(row['steps'])
            page.wait_for_timeout((1050 if last else 803)+140*row['chain'][j])
            assert not errors, errors
            if not last:assert len(progress()['path'])==j+1,(i,j,progress())
        save=progress()
        assert save['best'][i-1]==len(row['steps']),(i,save)
        print(i,save['best'][i-1],save['fish'],flush=True)
        if i in [3,6,30]:snap('won'+str(i))
        click(1040,623,220)
    page.wait_for_timeout(3070)
    snap('end')
    click(722,735)
    click(730,575)
    snap('book')
    click(1234,115)
    click(327,734)
    snap('chart')
    click(1225,360)
    click(1195,541)
    snap('retry')
    assert progress()['place']==29 and all(progress()['best'])
    assert progress()['fish']==32767
    assert not errors, errors
    print('OK',b.version,flush=True)
    b.close()
