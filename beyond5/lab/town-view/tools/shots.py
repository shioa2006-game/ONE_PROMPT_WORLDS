"""説明用の画像を screenshots/ に撮り直す。 python tools/shots.py [名前の一部]
Playwright（Python）・Edge・Pillow を使う。実際のページを開き、本物のマウス操作で編集や透過の場面を作る。"""
import pathlib, sys, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent.parent
out = here / 'screenshots'
# 引数なしなら、場面の頭文字ごとに分けて同時に撮る。
if len(sys.argv) < 2:
    import subprocess
    jobs = [subprocess.Popen([sys.executable, __file__, c]) for c in ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']]
    sys.exit(max(j.wait() for j in jobs))
only = sys.argv[1]
font = ImageFont.truetype('C:/Windows/Fonts/YuGothB.ttc', 22)
VIEWS = ['基本の向き', '右へ90°', '180°', '左へ90°']

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        def page(q, w=1440, h=900, touch=False):
            pg = b.new_page(viewport={'width': w, 'height': h}, has_touch=touch)
            pg.on('pageerror', lambda e: print('エラー', e.message))
            pg.goto((here / 'index.html').as_uri() + '?' + q)
            pg.wait_for_function('Perf.summary()', timeout=15000)
            return pg
        def save(pg, name, raw=False):
            data = pg.screenshot()
            if raw: return Image.open(io.BytesIO(data)).convert('RGB')
            put(Image.open(io.BytesIO(data)).convert('RGB'), name)
        def put(im, name):
            # 色数を落とさず、容量だけ抑える。
            im.quantize(256, dither=Image.Dither.NONE).save(out / (name + '.png'), optimize=True); print(name)
        def scene(name, q, w=1440, h=900):
            if not name.startswith(only): return
            pg = page(q + '&ui=0', w, h); pg.wait_for_timeout(1900); save(pg, name); pg.close()
        def four(name, q, w=720, h=460, prep=None):
            # 同じ場所を4方向から撮り、一枚に並べる。
            if not name.startswith(only): return
            pg = page(q + '&ui=0&pause', w, h); pg.wait_for_timeout(1800); shots = []
            for v in range(4):
                if v: pg.keyboard.press('e'); pg.wait_for_timeout(250)
                if prep: prep(pg)
                im = save(pg, '', True); d = ImageDraw.Draw(im)
                d.rectangle([8, 8, 8 + d.textlength(VIEWS[v], font) + 20, 42], fill='#113638'); d.text((18, 11), VIEWS[v], '#ffd887', font); shots.append(im)
            sheet = Image.new('RGB', (w * 2 + 6, h * 2 + 6), '#113638')
            for n, im in enumerate(shots): sheet.paste(im, ((n & 1) * (w + 6), (n >> 1) * (h + 6)))
            put(sheet, name); pg.close()

        scene('A1_settlement_day', 'stage=A&i=26&j=24')
        scene('A2_settlement_whole', 'stage=A&zoom=fit')
        scene('B1_port_town_day', 'stage=B')
        scene('B2_port_town_whole', 'stage=B&zoom=fit')
        scene('B3_port_town_dusk', 'stage=B&time=dusk&view=3&i=25&j=30')
        scene('B4_port_town_night', 'stage=B&time=night')
        scene('C1_city_day', 'stage=C&i=27&j=21')
        scene('C2_city_whole', 'stage=C&size=64&zoom=fit')
        scene('C3_city_castle_dusk', 'stage=C&time=dusk&view=1&i=31&j=12')
        four('D1_four_views_plaza', 'stage=B&i=26&j=28')
        four('D2_four_views_houses', 'stage=B&i=24&j=14')
        four('D3_four_views_bridge', 'stage=B&i=15.5&j=24')
        four('D4_four_views_castle', 'stage=C&i=33&j=6')
        scene('E1_dense_houses', 'stage=C&i=23&j=11&zoom=3')
        scene('E2_back_alley_other_side', 'stage=C&view=2&i=41&j=28&zoom=3')
        scene('F1_harbor_day', 'stage=B&i=25&j=42&zoom=3')
        scene('F2_harbor_from_sea_side', 'stage=B&view=2&i=26&j=43&zoom=3')
        scene('F3_harbor_night', 'stage=B&time=night&view=3&i=25&j=42&zoom=3')
        scene('F4_riverside_terrace', 'stage=B&view=3&i=18&j=30&zoom=4')

        # ---- 遮蔽対策。同じ場所を同じ向きから比べる。
        names = {'normal': '通常表示', 'fade': '自動透過', 'low': '低層表示', 'peek': 'のぞき窓'}
        if only[0] == 'G':
            for time in ['noon']:
                shots = []
                for mode in names:
                    pg = page(f'stage=C&i=25&j=14&time={time}&mode={mode}&pause&zoom=2', 720, 460)
                    pg.add_style_tag(content='.bar,#tip{visibility:hidden}')
                    at = pg.evaluate('(()=>{const p=Scene.toScreen(25,10);return [p.x,p.y]})()')
                    pg.mouse.move(*at); pg.mouse.move(at[0] + 1, at[1]); pg.wait_for_timeout(900)
                    im = save(pg, '', True); d = ImageDraw.Draw(im)
                    x, y = at; d.line([x, y, x, y + 18, x + 5, y + 13, x + 13, y + 13, x, y], '#ffffff', 3)
                    d.rectangle([8, 8, 8 + d.textlength(names[mode], font) + 20, 42], fill='#113638'); d.text((18, 11), names[mode], '#ffd887', font); shots.append(im); pg.close()
                sheet = Image.new('RGB', (1446, 926), '#113638')
                for n, im in enumerate(shots): sheet.paste(im, ((n & 1) * 726, (n >> 1) * 466))
                put(sheet, 'G1_compare_four_modes')
        for mode, name in [('fade', 'G2_auto_fade'), ('low', 'G3_low_view'), ('peek', 'G4_peek')]:
            if not name.startswith(only): continue
            pg = page(f'stage=C&i=27&j=16&mode={mode}'); at = pg.evaluate('(()=>{const p=Scene.toScreen(25,10);return [p.x,p.y]})()')
            pg.mouse.move(*at); pg.wait_for_timeout(1200); save(pg, name); pg.close()
        scene('G5_low_view_night', 'stage=B&mode=low&time=night')

        # ---- 建築操作。本物のクリックで、家の裏にベンチを置く。
        if only[0] == 'H':
            pg = page('stage=B&i=25&j=14&mode=fade')
            pg.click('#build'); pg.click('#cats button:has-text("住まい")'); pg.click('#items button:has-text("石造りの家")') if pg.query_selector('#items button:has-text("石造りの家")') else pg.click('#items button >> nth=2')
            at = pg.evaluate('(()=>{const p=Scene.toScreen(36.2,18);return [p.x,p.y]})()'); pg.mouse.move(700, 300); pg.mouse.move(*at); pg.wait_for_timeout(700); save(pg, 'H1_build_blocked')
            pg.click('#cats button:has-text("家具")'); pg.click('#items button:has-text("ベンチ")')
            at = pg.evaluate('(()=>{const p=Scene.toScreen(18.6,10);return [p.x,p.y]})()'); pg.mouse.move(*at); pg.wait_for_timeout(800); save(pg, 'H2_build_bench_behind_house')
            pg.keyboard.press('e'); pg.wait_for_timeout(500); pg.keyboard.press('e'); pg.wait_for_timeout(900); save(pg, 'H3_build_after_turning')
            pg.close()
            pg = page('stage=B&i=24&j=26&perf'); pg.click('#folk'); pg.fill('#find', 'エルナ'); pg.wait_for_timeout(400); pg.click('#peopleList button'); pg.wait_for_timeout(1500); save(pg, 'H4_follow_resident'); pg.close()
        if only[0] == 'I':
            pg = page('stage=B', 390, 844, True); save(pg, 'I1_phone_portrait'); pg.close()
        b.close()
main()
