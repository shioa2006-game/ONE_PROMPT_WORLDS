"""Edge で谷を歩く。実行例は検証記録を参照。保存先を指定した時だけ画面を記録する。"""
import argparse
import sys
sys.stdout.reconfigure(encoding='utf-8')
from pathlib import Path
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument('--url', default=(Path(__file__).resolve().parents[1] / 'index.html').as_uri())
args.add_argument('--screens', type=Path)
args.add_argument('--small', action='store_true')
args.add_argument('--wide-touch', action='store_true')
opt = args.parse_args()
widths = [(1920,1080), (1366,768), (1280,720), (844,390), (667,375)]
if opt.screens:
    opt.screens.mkdir(exist_ok=True, parents=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True)
    def new(w,h):
        page = browser.new_page(viewport=dict(width=w,height=h), has_touch=w<1000)
        page.on('pageerror',lambda exc: errors.append(str(exc)))
        page.set_default_timeout(12000)
        page.goto(opt.url)
        page.locator('#actions button').first.wait_for()
        return page
    errors = []
    opt.small = opt.small or opt.wide_touch
    page = new(844,390) if opt.wide_touch else new(667,375) if opt.small else new(1280,720)
    def click(sel):
        if opt.small:
            page.locator(sel).first.tap()
        else:
            page.locator(sel).first.click()
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('beyond8.valley.1'))")
    def snap(tag):
        page.wait_for_timeout(250)
        if opt.screens:
            page.screenshot(path=opt.screens / (('wide-' if opt.wide_touch else 'touch-' if opt.small else '')+tag+'.png'))
        assert not errors,errors[:3]
    def audit(tag):
        assert page.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
        ['#game','#rail','#blow','#desk','#top'].every(sel=>document.querySelector(sel).getBoundingClientRect().right<=innerWidth+1)"""), tag
        out=page.evaluate("""() => [...document.querySelectorAll('#result,#examples,#modelWords,#top,#desk,button,.message,#rail,#work,.tile em')].filter(b=>b.clientWidth&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2||b.matches('button')&&(b.offsetWidth<44||b.offsetHeight<44))).map(b=>[b.id||b.className,b.textContent.slice(0,12),b.clientWidth,b.scrollWidth,b.clientHeight,b.scrollHeight])""")
        if out: print('点検',tag,out,flush=True)
    def sizes(tag):
        if opt.small:
            audit(tag)
            return
        for w,h in widths:
            page.set_viewport_size(dict(width=w,height=h))
            snap(tag+str(w))
            audit(tag+str(w))
        page.set_viewport_size(dict(width=1280,height=720))
    def ready(n):
        page.wait_for_function("(n)=>document.querySelector('#hint:not(:disabled)') && JSON.parse(localStorage.getItem('beyond8.valley.1'))?.stage===n",arg=n)
        print('場面',n,flush=True)
    def blow(words):
        for k in words.split():click('.tile[data-id="'+k+'"]')
        click('#blow')
        page.wait_for_function("!document.querySelector('#hint').disabled")
        assert not errors,errors[:2]
    def clear():
        while not page.locator('#erase').is_disabled():click('#erase')
    def next_stage(n):
        click('#next')
        ready(n)
    def resume():
        page.reload()
        click('#actions button')
        page.wait_for_selector('#desk:visible')
    try:
        snap('title')
        sizes('title')
        click('#actions button')
        snap('letter')
        click('#paper .primary')
        ready(1)
        snap('meeting')
        sizes('first')
        click('#audio')
        assert page.evaluate('Sound.ready && Sound.st.mute')
        click('#audio')
        click('#examples')
        snap('model')
        click('#closePaper')
        click('#settings')
        click('#paper button:text("早送り")')
        click('#closePaper')
        click('#copy')
        audit('机')
        blow('')
        assert state()['previous'][0]['targets'][1]['changed']
        next_stage(2)
        snap('field')
        blow('mur')
        assert [t['id'] for t in state()['previous'][0]['targets']]==['cloud','sheep']
        snap('point')
        click('#copy')
        click('#line [data-id=gat]')
        blow('mur')
        assert state()['previous'][0]['tokens']==['mur','ra','tio']
        snap('sheep')
        sizes('float')
        click('#undo')
        clear()
        blow('mur ra gat')
        snap('stone')
        click('#undo')
        clear()
        blow('tam ra bo')
        assert page.locator('#next').is_visible()
        click('#undo')
        clear()
        blow('mur ra tio')
        next_stage(3)
        blow('gat ra tio')
        click('#hint')
        click('#paper .primary')
        assert '標準に戻す' in page.locator('#paper').inner_text()
        click('#paper .primary')
        ready(3)
        blow('gat ra mur')
        snap('cushion')
        click('#notes')
        snap('journal')
        sizes('notes')
        click('#b8-journal .jr-help')
        click('#b8-journal .jr-memo')
        page.locator('#b8-journal textarea').fill('雲の仲間？')
        page.keyboard.press('Escape')
        assert state()['book']['pages']['mur']['note']=='雲の仲間？'
        assert state()['book']['pages']['mur']['hint']
        next_stage(4)
        snap('dusk')
        blow('tio ra luk')
        snap('beacon')
        next_stage(5)
        snap('starry')
        blow('tio ra nu luk')
        snap('stars')
        next_stage(6)
        snap('forest')
        sizes('night')
        for _ in range(9):click('.tile[data-id="tio"]')
        snap('long')
        audit('九枚')
        sizes('nine')
        clear()
        click('.tile[data-id="luk"]')
        click('#settings')
        click('#paper button:text("表紙へ戻る")')
        snap('continue')
        click('#actions button')
        assert state()['line']==['luk']
        clear()
        blow('gat ra luk')
        assert [e['speaker'] for e in state()['previous']]==['me','granny']
        snap('granny')
        sizes('wake')
        before=state()
        resume()
        assert state()==before
        assert state()['book']['pages']['mur']['note']=='雲の仲間？'
        click('#result')
        snap('history')
        click('#closePaper')
        click('#undo')
        assert state()['line']==['gat','ra','luk'] and not state()['previous']
        clear()
        blow('tio ra luk')
        assert len(state()['previous'])==2
        click('#hint')
        click('#paper .primary')
        snap('hint')
        click('#paper .primary')
        blow('')
        snap('sheeplight')
        assert state()['book']['records'][0]['event']['helped']
        sizes('success')
        print('ブラウザ',browser.version,'音声の初期化',page.evaluate('Sound.ready'),'保存文字数',page.evaluate("localStorage.getItem('beyond8.valley.1').length"))
        click('#next')
        snap('end')
        assert state()['done']
        click('#paper button:text("ことば帖")')
        snap('lastbook')
        page.keyboard.press('Escape')
        click('#paper button:text("場面を選ぶ")')
        click('#paper button:text("大岩の向こう")')
        ready(1)
        assert state()['latest']==6 and not state()['done']
        print('完走',len(state()['book']['records']),'記録',len(errors),'例外')
    except Exception:
        print(page.url,page.locator('body').inner_text()[:500],errors[:3])
        if opt.screens:page.screenshot(path=opt.screens/'error.png')
        raise
    finally:
        browser.close()
