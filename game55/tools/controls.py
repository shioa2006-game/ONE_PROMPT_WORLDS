"""操作別試験。Chrome での通常入力。保存内容のみ、読取用に参照する。"""
from pathlib import Path
import time,sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    a=b.new_page(viewport=dict(width=1440,height=810))
    errors=[]
    a.on('pageerror',lambda e:errors.append(str(e)))
    a.goto((root/'index.html').as_uri())
    wait=a.wait_for_timeout
    def point(i):
        w,h=[(5,3),(5,5),(6,4),(7,5),(7,5),(8,5),(7,3)][stage-1]
        d=min(150,872/w,518/h)
        return 720+(i%w+.5-w/2)*d,458+(i//w+.5-h/2)*d
    def click(x,y,pause=180):
        a.mouse.click(x,y)
        if pause:wait(pause)
    def move(m,n,pause=750):
        click(*point(m),0)
        click(*point(n),pause)
    def next_stage():
        global stage
        click(1040,623,300)
        stage+=1
    def save():
        return a.evaluate("JSON.parse(localStorage.getItem('star-net-55.v1'))")
    def snap(name):
        if '--shots' in sys.argv:
            a.screenshot(path=root/'tools'/(name+'.png'))
    wait(270)
    stage=1
    click(1382,50)
    assert save()['muted']
    a.reload()
    wait(250)
    assert save()['muted']
    click(1382,50)
    assert not save()['muted']
    click(401,566,300)
    snap('learn')
    move(4,10,1200)
    click(449,630)
    assert save()['read']&2
    snap('discover')
    a.keyboard.press('Escape')
    wait(160)
    next_stage()
    move(2,22)
    s=save()
    assert s['path']==[[2,22]]
    a.reload()
    wait(200)
    click(448,553,350)
    assert save()['path']==s['path']
    click(1304,452)
    assert save()['path']==[]
    click(1296,538)
    snap('clue')
    move(2,22)
    move(10,14,1180)
    next_stage()
    move(0,23,1200)
    next_stage()
    move(2,29)
    move(17,32)
    move(5,14,1250)
    assert save()['best'][3]==3
    snap('normal')
    click(1051,711)
    move(0,32)
    move(5,34,1200)
    assert save()['best'][3]==2
    snap('gold')
    next_stage()
    move(5,14)
    a.mouse.move(*point(2))
    snap('dead')
    move(2,20)
    assert len(save()['path'])==1
    a.keyboard.press('z')
    wait(170)
    assert not save()['path']
    move(2,27)
    move(14,33,1250)
    next_stage()
    move(1,21,0)
    t=time.perf_counter()
    wait(310)
    click(*point(8),0)
    first=time.perf_counter()-t
    wait(180)
    click(*point(34),0)
    second=time.perf_counter()-t
    print('fast',round(first,3),round(second,3),save()['path'],flush=True)
    assert len(save()['path'])==2
    wait(780)
    move(15,37,1250)
    next_stage()
    click(*point(0))
    a.mouse.move(*point(20))
    wait(250)
    snap('blocked')
    click(*point(20))
    assert not save()['path']
    click(*point(16))
    assert save()['path']==[[0,16]]
    click(1320,358)
    assert not save()['path']
    click(94,50)
    snap('map7')
    assert not errors, errors
    print('OK',b.version)
    b.close()
