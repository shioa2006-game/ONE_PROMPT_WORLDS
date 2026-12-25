"""ローカルの Chrome で通常操作を通す。画面の文字・ボタンだけで方針を決める。"""
from pathlib import Path
from collections import Counter
import sys
from playwright.sync_api import sync_playwright

folder = Path(__file__).resolve().parent
events = Counter()
taken = set()
errors = []
screens = '--screens' in sys.argv


def shot(name):
    if screens and name not in taken:
        taken.add(name)
        page.wait_for_timeout(460)
        page.screenshot(path=folder / ('test_' + name + '.png'))


def click(text):
    page.get_by_role('button', name=text, exact=True).click(timeout=2600)
    page.wait_for_timeout(215)
    events[text] += 1


def tap(selector):
    button = page.locator(selector)
    text = button.inner_text().strip()
    button.click(timeout=2500)
    page.wait_for_timeout(215)
    events[text] += 1


def has(text):
    return page.get_by_role('button', name=text, exact=True).count() > 0


def txt(sel):
    return page.locator(sel).inner_text(timeout=1800)


def check():
    # 主要操作がフレーム外に出たり、説明とボタンが重なったりしないこと
    bad = page.evaluate("""() => {
      let q = s=>document.querySelector(s)?.getBoundingClientRect(), a = q('.actions .row'), p=document.querySelector('.actions p');
      let b = q('.chapter .row') || q('.chapter .gold'), t=q('.ticketWrap');
      return [...document.querySelectorAll('button,.handNote,.face span,.meterTitle,.speech p,.readHint')].some(el=>{
        const r=el.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2;
      }) || (a && p && p.scrollHeight>p.clientHeight+9) || (b && t && b.bottom>t.top);
    }""")
    if bad:
        shot('overflow')
        errors.append('表示領域 ' + page.locator('h2').inner_text())


def play():
    shot('start')
    click('遊び方')
    shot('help')
    click('閉じる')
    click('乗車する')
    last_stage = ''
    rank = None
    while sum(events.values()) < 950:
        check()
        if has('もう一度乗車する'):
            shot('end')
            print('終着駅', txt('.totals'), flush=True)
            click('タイトルへ')
            click('乗車する')
            assert '第一席' in txt('.location')
            return
        stage = txt('.location')
        if stage != last_stage:
            print(stage, flush=True)
            last_stage = stage
        i = stage[1]
        if page.locator('.chapter').count():
            if has('短期再戦'):
                shot('lost')
                click('短期再戦')
                continue
            shot(i + ('_won' if '検札印' in txt('h2') else '_intro'))
            tap('.chapter .gold')
            continue
        if has('見せる'):
            shot('offer')
            click('見せる')
            shot('shown')
        elif page.locator('.hand').count():
            shot(i + '_match')
            cards = page.get_by_role('button', name='を選ぶ')
            count = cards.count()
            idx = 1 if count == 2 else 0
            card = cards.nth(idx)
            rank = int(card.get_attribute('aria-label').split()[1])
            read = int(txt('.meterTitle b'))
            if count > 1:
                card.click()
                events['札選択'] += 1
            if events['再開'] == 0:
                old = txt('.actions')
                page.reload()
                click('つづきから')
                assert txt('.actions') == old
                events['再開'] += 1
                click('消音する')
                click('音を出す')
            tap('.actions .gold' if rank >= 7 or (rank <= 3 and read >= 60) else '.actions .dark')
        elif '上げた' in txt('.actions h2'):
            shot('react')
            tap('.actions .gold' if rank >= 5 else '.actions .dark')
        else:
            if '誘い成功' in txt('.sub'):
                shot('catch')
            if '対局記録' not in events and events['札選択'] >= 4:
                click('対局記録')
                shot('history')
                click('閉じる')
            tap('.actions .gold')
    raise AssertionError('操作上限を超過')


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':1280, 'height':720})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto((folder.parent / 'index.html').as_uri())
    try:
        play()
        print(events, errors)
        assert not errors
    finally:
        browser.close()
