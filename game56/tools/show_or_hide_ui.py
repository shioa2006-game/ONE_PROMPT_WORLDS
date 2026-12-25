"""同じ配札の画面で「見せる」「伏せる」だけを変え、通常のクリックだけで二幕目まで進めて撮る。
 python tools/show_or_hide_ui.py <出力フォルダ> show|hide   （トロ戦・配札の種2 = ?seed=-99）"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); way = sys.argv[2]
url = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + '?seed=-99&speed=2'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.goto(url); pg.click('#titleBtns .btn')
    def skip_talk():
        pg.wait_for_selector('#skip:not([hidden])'); pg.click('#skip')
    skip_talk(); pg.click('#townUI .btn'); skip_talk()
    def card(f):
        pg.wait_for_selector('#hand.on .card'); h = pg.eval_on_selector_all('#hand.on .card', 'a=>a.map(e=>+e.dataset.r)'); c = f(h); pg.wait_for_timeout(300); return c
    word = lambda: [pg.inner_text('#notes .bars').replace('\n', ' '), pg.inner_text('#notes .word')]
    c = card(min); pg.click(f'.card[data-r="{c}"]'); before = word(); pg.click('.act[data-id=raise]'); pg.click(f'.act[data-id={way}]'); pg.wait_for_timeout(1100); pg.screenshot(path=str(out / f'{way}_1.png')); said = pg.inner_text('#bubble'); line = pg.inner_text('#prompt')
    d = card(max); after = word(); pg.click(f'.card[data-r="{d}"]'); pg.wait_for_timeout(300)
    pg.wait_for_selector('.act[data-id=raise]'); pg.hover('.act[data-id=raise]'); pg.wait_for_timeout(600); pg.screenshot(path=str(out / f'{way}_2.png')); cap = pg.inner_text('#capP'); pg.click('.act[data-id=raise]')
    pg.wait_for_timeout(650); think = pg.inner_text('#bubble'); pg.wait_for_selector('#big:not([hidden])'); pg.wait_for_timeout(500); pg.screenshot(path=str(out / f'{way}_3.png')); big = pg.inner_text('#big')
    print(json.dumps({'選択': way, '一幕目': c, '二幕目': d, '見立ての前': before, 'せりふ': said, '変化の一行': line, '見立ての後': after, '影の説明': cap, '寄せられた時のせりふ': think, '結果': big}, ensure_ascii=False)); b.close()
