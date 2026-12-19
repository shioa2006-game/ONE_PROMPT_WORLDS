"""v0.1.0 移植時の比較専用。引数は同じ配信元にある原型と移植版の URL の順。"""
import base64
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


OLD = 'onePromptWorlds.game46.clockThief.v1'
NEW = 'onePromptWorlds.beyond6.v1'


def open_game(browser, url, errors, width=1366, height=768, touch=False, freeze=False):
    # new_page ごとに一時プロファイル内の独立したコンテキストを使う。
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch)
    page.set_default_timeout(6000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    if freeze:
        # Canvas のアイドル動作と時計を、両作品とも同じ描画時刻で撮る。
        page.clock.install(time='2026-01-01T00:00:00Z')
        page.clock.pause_at('2026-01-01T00:00:05Z')
    page.goto(url)
    return page


def check_storage(browser, original, port, errors):
    page = open_game(browser, original, errors)

    def command(name):
        page.locator(f'[data-cmd="{name}"]:visible').last.click()

    def read(key):
        return page.evaluate('key => localStorage.getItem(key)', key)

    def play(*keys):
        for key in keys:
            page.keyboard.press(key)
        page.keyboard.press('Space')

    # テスト用の原型で第2階まで遊び、設定と途中手順を保存する。
    command('begin')
    command('first')
    command('speed')
    command('sound')
    play('1', 'ArrowRight')
    command('next')
    play('ArrowDown')
    old = read(OLD)
    assert json.loads(old) == dict(record={'0': dict(steps=1, gold=True)}, index=1,
                                   path=[[0, 2]], started=True, ended=False, sound=False, fast=True)
    assert read(NEW) is None
    page.goto(port)
    assert read(OLD) == old and read(NEW) is None
    assert page.locator('[data-cmd="begin"]').inner_text() == '盗みに入る'
    command('begin')
    command('first')
    assert json.loads(read(NEW)) == dict(record={}, index=0, path=[], started=True,
                                        ended=False, sound=True, fast=False)

    # 金なしの勝利、金の獲得、再挑戦での最短記録と印の保持。
    def direct_win():
        play('3', 'ArrowUp')
        play('2', 'ArrowRight')
        assert page.locator('#dialog .medal.dim').is_visible()

    direct_win()
    assert json.loads(read(NEW))['record']['0'] == dict(steps=2, gold=False)
    command('retry')
    play('1', 'ArrowRight')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    command('retry')
    direct_win()
    command('next')
    play('ArrowDown')
    saved = read(NEW)
    assert json.loads(saved) == dict(record={'0': dict(steps=1, gold=True)}, index=1,
                                     path=[[0, 2]], started=True, ended=False, sound=True, fast=False)
    assert read(OLD) == old
    page.reload()
    command('begin')
    assert '弾の行方' == page.locator('#floorName').inner_text()
    assert read(NEW) == saved and read(OLD) == old
    page.goto(original)
    command('begin')
    assert read(OLD) == old and read(NEW) == saved
    page.close()
    print('同一オリジンでの新規開始・記録・再開・相互分離を確認')


def capture(browser, url, errors, width, height, touch, port):
    page = open_game(browser, url, errors, width, height, touch, freeze=True)
    # CSS の途中フレームとブラウザ固有のタップの点滅は静止画比較の対象外。
    page.add_style_tag(content="""
        * { transition: none !important; animation: none !important;
            -webkit-tap-highlight-color: transparent !important; }
    """)
    images = {}

    def select(selector):
        target = page.locator(selector)
        if touch:
            target.tap()
        else:
            target.click()

    def snapshot(name):
        page.clock.run_for(64)
        image = page.screenshot()
        if os.getenv('PORT_SHOTS'):
            dest = Path(os.environ['PORT_SHOTS']) / ('beyond6' if port else 'game46')
            dest.mkdir(exist_ok=True, parents=True)
            (dest / f'{width}x{height}-{name}.png').write_bytes(image)
        if port and name == 'title':
            version = page.locator('#title .version')
            assert version.is_visible() and version.inner_text() == 'v0.1.0'
            box = version.bounding_box()
            assert box['x'] >= 0 and box['x'] + box['width'] <= width
            assert box['y'] >= 0 and box['y'] + box['height'] <= height
            # 比較画像だけ版表示を隠す。保存した画像には版表示が残る。
            image = page.screenshot(style='#title .version{visibility:hidden}')
        images[name] = image

    snapshot('title')
    select('[data-cmd="begin"]')
    select('[data-cmd="first"]')
    assert page.locator('#cells button').count() == 25
    snapshot('play')
    select('[data-p="17"]')
    assert page.locator('.row.chosen').get_attribute('data-id') == '1'
    if not touch:
        page.locator('[data-p="13"]').hover()
        assert '赤は操作直後の予告' in page.locator('#queue').inner_text()
    snapshot('aim')
    select('[data-p="13"]')
    page.keyboard.press('Space')
    page.clock.fast_forward(1100)
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    snapshot('win')
    page.close()
    return images


def max_delta(page, src, dst):
    if src == dst:
        return 0
    # クリア画面の背景ぼかしでは合成時に丸め差が出るため、PNG の各色の差を測る。
    urls = ['data:image/png;base64,' + base64.b64encode(png).decode() for png in (src, dst)]
    return page.evaluate("""async urls => {
        const [a, b] = await Promise.all(urls.map(async url => {
            const image = new Image();
            image.src = url;
            await image.decode();
            const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d');
            ctx.drawImage(image, 0, 0);
            return ctx.getImageData(0, 0, image.width, image.height).data;
        }));
        return a.reduce((max, v, i) => Math.max(max, Math.abs(v - b[i])), 0);
    }""", urls)


if __name__ == '__main__':
    original, port = sys.argv[1:]
    a, b = urlsplit(original), urlsplit(port)
    assert a.scheme in ('http', 'https') and (a.scheme, a.netloc) == (b.scheme, b.netloc)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        check_storage(browser, original, port, errors)
        comparison = browser.new_page()
        for w, h, touch in [(1366, 768, False), (1024, 768, True), (390, 844, True), (844, 390, True)]:
            src = capture(browser, original, errors, w, h, touch, False)
            dst = capture(browser, port, errors, w, h, touch, True)
            diff = {name: max_delta(comparison, src[name], dst[name]) for name in src}
            print(w, h, '画素の最大差', diff)
            for name, delta in diff.items():
                assert delta <= (1 if name == 'win' else 0), (w, h, name, delta)
        browser.close()
    assert not errors, errors
    print('例外、コンソールエラー、通信失敗、HTTPエラーなし')
