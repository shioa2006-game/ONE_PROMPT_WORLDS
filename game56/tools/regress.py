"""保存・復帰・再挑戦・設定・鍵盤操作・画面の大きさの確認。
 python tools/regress.py <名前>   名前: resume retry keys menu sizes free （別々に並べて走らせられる）
 retry と free は、保存データを検査用に作ってから始める（通しプレイの確認とは別）。"""
import sys, pathlib
from playwright.sync_api import sync_playwright
which = sys.argv[1]; SHOT = sys.argv[2] if len(sys.argv) > 2 else None
base = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri()
ok = lambda c, t: print(('OK  ' if c else 'NG  ') + which + ' ' + t)
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 1280, 'height': 720}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    def start(q='?seed=7&speed=8'):
        pg.goto(base + q); pg.click('#titleBtns .btn')
        for sel in ('#townUI .btn', None):
            pg.wait_for_selector('#skip:not([hidden])'); pg.click('#skip')
            if sel: pg.click(sel)
        pg.wait_for_selector('#hand.on .card')
    hand = lambda: pg.eval_on_selector_all('#hand.on .card', 'a=>a.map(e=>+e.dataset.r)')
    st = lambda: pg.evaluate("({h:[...document.querySelectorAll('#hand.on .card')].map(e=>+e.dataset.r),a:[...document.querySelectorAll('#acts .act')].map(e=>e.dataset.id),o:!document.getElementById('over').hidden,t:!document.getElementById('talk').hidden})")
    def one_act(prefer=('raise', 'hide', 'call', 'stay')):
        """人形をひとつ置き、次の人形えらびか結果まで進める"""
        pg.click('#hand.on .card'); pg.wait_for_timeout(120)
        for _ in range(600):
            s = st()
            if s['a']: pg.click('.act[data-id=%s]' % next(x for x in prefer if x in s['a']))
            elif s['h'] or s['o'] or s['t']: return s
            pg.wait_for_timeout(40)
    if which == 'resume':
        start(); one_act(); h = hand(); L = pg.inner_text('#cntP b'); n = pg.inner_text('#notes .bars'); pg.reload(); ok(pg.locator('#titleBtns .btn').first.inner_text() == 'つづきから', '途中で閉じても「つづきから」が出る')
        pg.click('#titleBtns .btn'); pg.wait_for_selector('#hand.on .card'); ok(hand() == h and pg.inner_text('#cntP b') == L and pg.inner_text('#notes .bars') == n, f'手もと・灯・見立てが同じ {h} {L}')
        pg.click('#hand.on .card'); pg.wait_for_selector('.act'); pg.reload(); pg.click('#titleBtns .btn'); pg.wait_for_selector('#hand.on .card'); ok(hand() == h, 'かけひきの途中で閉じたら、その幕の初めから')
    if which == 'retry':
        start(); one_act(); pg.evaluate("()=>{const s=NEZUMI.save.match;s.pub.lights={p:1,o:21};s.op.card=9;localStorage.setItem(NEZUMI.KEY,JSON.stringify(NEZUMI.save))}"); pg.reload(); pg.click('#titleBtns .btn'); pg.wait_for_selector('#hand.on .card')
        for _ in range(8):
            s = one_act(('call', 'stay', 'hide', 'raise'))
            if s['o']: break
        ok('トロの勝ち' in pg.inner_text('#over'), '灯が尽きると負けの画面'); pg.click('#over .btn'); pg.wait_for_selector('#hand.on .card'); ok(pg.inner_text('#cntP b') == '13', '再挑戦で灯をひとつ借りる'); ok(pg.evaluate("(()=>{const a=NEZUMI.save.match.pub.evid,b=NEZUMI.save.carry.toro.evid;return a.length>0&&a.length===b.length})()"), '前の見立ての根拠を引きつぐ')
    if which == 'keys':
        pg.goto(base + '?seed=9&speed=8'); pg.focus('#titleBtns .btn'); pg.keyboard.press('Enter'); done = False
        for i in range(1400):
            s = st()
            if s['o']: done = True; break
            if s['t']: pg.wait_for_timeout(170); pg.keyboard.press('Enter')
            elif s['h'] or s['a']: pg.keyboard.press('1')
            elif pg.locator('#townUI .btn').count(): pg.focus('#townUI .btn'); pg.keyboard.press('Enter')
            else: pg.keyboard.press('Space')
            pg.wait_for_timeout(30)
        ok(done, '鍵盤だけで一番を終えられる')
    if which == 'menu':
        start(); pg.click('#bHow'); ok('あそびかた' in pg.inner_text('#over'), 'あそびかたが開く'); 
        if SHOT: pg.wait_for_timeout(200); pg.screenshot(path=SHOT + '/how.png')
        pg.keyboard.press('Escape'); ok(pg.locator('#over').is_hidden(), 'Esc で閉じる'); pg.click('#bSnd'); ok(pg.evaluate('NEZUMI.save.opt.mute'), '音を消せる'); pg.click('#bSet'); pg.check('.set input[type=checkbox]'); ok(pg.evaluate('NEZUMI.save.opt.fast'), '演出をはやくできる')
        if SHOT: pg.screenshot(path=SHOT + '/set.png')
        pg.click('.set [data-id=quit]'); pg.wait_for_selector('#titleBtns .btn'); pg.click('#titleBtns [data-id=new]'); pg.click('#over [data-id=n]'); ok(pg.evaluate('!!NEZUMI.save.match'), '「はじめから」は取り消せる'); pg.click('#titleBtns [data-id=new]'); pg.click('#over [data-id=y]'); pg.wait_for_timeout(300); ok(pg.evaluate('!NEZUMI.save.match && NEZUMI.save.opt.fast'), 'はじめからで記録が消え、設定は残る')
    if which == 'sizes':
        start()
        for w, h in ((1920, 1080), (1366, 768), (1024, 640), (800, 900)):
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(700); r = pg.evaluate("(()=>{const q=document.getElementById('stage').getBoundingClientRect();return [q.left,q.top,q.right,q.bottom]})()"); ok(r[0] >= -1 and r[1] >= -1 and r[2] <= w + 1 and r[3] <= h + 1, f'{w}×{h} で画面に収まる')
            if SHOT: pg.screenshot(path=f'{SHOT}/size_{w}.png')
    if which == 'free':
        pg.goto(base + '?seed=3&speed=8'); pg.evaluate("()=>{const s=NEZUMI.save;s.prog=4;s.cleared=true;s.pics={toro:4,osumi:7,tetsu:3,ookage:1};s.faces=[4,7,3,1];s.met={toro:1,osumi:1,tetsu:1,ookage:1};s.snaps={toro:{R:[.6,.1,.3]},osumi:{R:[.3,.3,.4],Q:[.2,.2,.6]},tetsu:{R:[.5,.2,.3],Q:[.3,.3,.4],F:.7}};localStorage.setItem(NEZUMI.KEY,JSON.stringify(s))}"); pg.reload(); pg.click('#titleBtns .btn'); pg.wait_for_selector('.stop'); ok(pg.locator('.stop').count() == 4, 'クリア後は四人から選べる')
        if SHOT: pg.wait_for_timeout(400); pg.screenshot(path=SHOT + '/free.png')
        pg.click('[data-id=gal]'); ok(pg.locator('.gal canvas').count() == 4, '見立て絵帳に四枚')
        if SHOT: pg.wait_for_timeout(200); pg.screenshot(path=SHOT + '/gal.png')
        pg.click('#over .btn'); pg.locator('.stop').nth(3).click(); pg.click('#townUI .btn'); pg.wait_for_selector('#hand.on .card')
        for _ in range(9):
            s = one_act()
            if s['o'] or s['t']: break
        while st()['t']: pg.wait_for_timeout(170); pg.click('#talk')
        pg.wait_for_selector('#over .btn'); pg.locator('#over .btn').last.click(); pg.wait_for_selector('.stop'); ok(True, '頂の相手ともう一番あそんで町へもどれる')
    ok(not errs, 'エラーなし ' + ' '.join(errs[:2])); b.close()
