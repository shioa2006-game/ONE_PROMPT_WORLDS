# タイトル・遊びかた・音のオン/オフ・メニューを、実際のクリックで確かめる
#   python tools/menu_check.py <出力フォルダ>
# 音の設定がこのゲーム専用のキーにだけ保存されること、ほかのキーを書きかえないことも見る。
import os, sys, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        n = [0]

        def shot(name):
            n[0] += 1
            pg.screenshot(path=os.path.join(out, '%02d_%s.png' % (n[0], name)))

        def btn(text, wait=400):
            pg.locator('button', has_text=text).first.click()
            pg.wait_for_timeout(wait)

        pg.goto(URL)
        # 他のゲームの保存データに見立てたキーを置いておく
        pg.evaluate("localStorage.clear(); localStorage.setItem('other_game_save', 'keep-me')")
        pg.reload()
        pg.wait_for_timeout(900)
        shot('title')
        # 遊びかた
        btn('遊びかた', 500)
        shot('help')
        if pg.locator('#modal .help').count() == 0:
            errs.append('help modal not shown')
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(300)
        if pg.locator('#modal .help').count() != 0:
            errs.append('help modal did not close with Esc')
        # 音のオン・オフ（ボタンとMキー）
        btn('音あり', 300)
        st = pg.evaluate("localStorage.getItem('kakeiju47_settings_v1')")
        if not st or not json.loads(st).get('muted'):
            errs.append('mute not saved: %s' % st)
        pg.keyboard.press('m')
        pg.wait_for_timeout(300)
        st2 = pg.evaluate("localStorage.getItem('kakeiju47_settings_v1')")
        if json.loads(st2).get('muted'):
            errs.append('M key did not unmute: %s' % st2)
        # はじめから → 導入をとばす → 丘でメニュー
        btn('はじめから', 900)
        if pg.locator('button', has_text='とばす').count():
            btn('とばす', 900)
        pg.wait_for_timeout(600)
        for _ in range(3):
            loc = pg.locator('#hints button', has_text='わかった')
            if loc.count():
                loc.first.click()
                pg.wait_for_timeout(250)
        pg.locator('button', has_text='≡').first.click()
        pg.wait_for_timeout(400)
        shot('menu')
        btn('タイトルへもどる', 900)
        shot('title_with_save')
        if pg.locator('button', has_text='つづきから').count() == 0:
            errs.append('no resume button after starting a game')
        keys = pg.evaluate("Object.keys(localStorage).sort()")
        print('localStorage keys:', keys)
        if pg.evaluate("localStorage.getItem('other_game_save')") != 'keep-me':
            errs.append('other key was changed')
        for k in keys:
            if k not in ('other_game_save', 'kakeiju47_save_v1', 'kakeiju47_settings_v1'):
                errs.append('unexpected key ' + k)
        print('ERRORS:', len(errs))
        for e in errs[:20]:
            print(' ', e)
        b.close()


if __name__ == '__main__':
    main()
