"""初期移植の確認。原型 game30 と beyond4 を同じオリジン（GitHub Pages と同じ配置）で開き、
セーブが互いに干渉しないことを通常操作で確かめる。python tools/port_check.py [画像の保存先]
原型のフォルダが無い場合は beyond4 単独の起動と保存・復帰だけを確かめる。"""
import functools, http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
origin = (root / 'game30' / 'index.html').exists()
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass
handler = functools.partial(Quiet, directory=str(root))
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/' % server.server_address[1]

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    # ブラウザが自動で探す /favicon.ico はどちらの作品にも無いので、読み込み失敗は URL で判定する。
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    failed = []
    page.on('response', lambda r: failed.append(r.url) if r.status >= 400 and not r.url.endswith('/favicon.ico') else None)

    def act(name):
        box = page.locator('#modal') if page.locator('#veil').is_visible() else page
        box.locator('[data-act="' + name + '"]:visible').first.click()

    def keys():
        return page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))")

    def shot(name):
        page.wait_for_timeout(400)
        if out:
            page.screenshot(path=out / (name + '.png'))

    def open_game(folder):
        page.goto(base + folder + '/index.html')
        page.wait_for_selector('[data-act=start]', timeout=20000)

    def play_one_month():
        """新規開始 → 募兵 → 翌月。通常のボタン操作だけを使う。"""
        act('start')
        if page.locator('#veil').is_visible():
            act('new')
        act('recruit')
        act('draft')
        act('turn')
        page.wait_for_timeout(700)
        return page.locator('#date').inner_text()

    if origin:
        open_game('game30')
        date = play_one_month()
        old = keys()
        assert all(k.startswith('tenkai1582.1.') for k in old), old
        print('原型 game30：', date, sorted(old))

    open_game('beyond4')
    assert 'Beyond' in page.title()
    shot('beyond4-title')
    # 原型の保存があっても「続きから」は出ない。
    assert page.locator('[data-act=resume]').count() == 0, 'beyond4 が原型のセーブを読んでいる'
    print('beyond4 の表題：続きからの表示なし（原型のセーブを読まない）')
    date = play_one_month()
    shot('beyond4-month2')
    act('build')
    shot('beyond4-build')
    mine = {k: v for k, v in keys().items() if k.startswith('tenkaiBeyond.0.')}
    assert set(mine) == {'tenkaiBeyond.0.save', 'tenkaiBeyond.0.chapter'}, sorted(mine)
    saved = json.loads(mine['tenkaiBeyond.0.save'])
    assert saved['turn'] == 1 and saved['stats']['recruits'] == 1
    print('beyond4：', date, sorted(mine), 'セーブ', len(mine['tenkaiBeyond.0.save']), '文字')
    # 読み直して続きから。
    page.reload()
    page.wait_for_selector('[data-act=resume]', timeout=20000)
    act('resume')
    assert page.locator('#date').inner_text() == date
    print('beyond4：再読み込み後に「続きから」で', date, 'へ復帰')

    if origin:
        now = keys()
        assert {k: v for k, v in now.items() if k.startswith('tenkai1582.1.')} == old, '原型のセーブが変化した'
        open_game('game30')
        act('resume')
        assert page.locator('#date').inner_text() == '1582年 6月'
        assert page.locator('#mark').inner_text() == '箱庭歴史戦略絵巻　／　1582'
        print('原型 game30：セーブは不変、続きから復帰できる')
    # beyond4 は game30 配下のファイルを一切読まない（原型を開いた時の読み込みは対象外）。
    assert not failed, failed
    assert not errors, errors
    print('例外・コンソールエラー・読み込み失敗なし　合格')
    browser.close()
server.shutdown()
