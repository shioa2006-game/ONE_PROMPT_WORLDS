"""Phase 0.5 追加レビュー。Edge・Playwright。画面を保存するのは --shots 指定時だけ。"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parents[1] / 'docs' / 'img'
errors = []


def run(page):
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type in ('error', 'warning') else None)
    page.set_default_timeout(6000)

    def shot(name):
        if '--shots' in sys.argv:
            page.mouse.move(20, 20)
            page.wait_for_timeout(180)
            page.screenshot(path=OUT / ('review-' + name + '.png'))

    def state():
        return page.evaluate('WDV.inspect()')

    def click(sel):
        page.locator(sel).click()

    def button(group, key):
        click(f'#{group} button[data-k="{key}"]')

    def choose(id_, value):
        page.select_option('#' + id_, value)

    def at(lon, lat):
        # 設計図の経緯度とカメラからクリック位置のみを計算。入力はブラウザのマウスで送る。
        x, y = page.evaluate("""([lon,lat]) => {
            const {x,y,s}=WDV.view;
            return [x+(lon+12)*Math.cos(Math.PI*40/180)*s,y+(72-lat)*s];
        }""", [lon, lat])
        box = page.locator('#map').bounding_box()
        assert 0 < x < box['width'] and 0 < y < box['height']
        page.mouse.click(box['x'] + x, box['y'] + y)

    def pixel(lon, lat):
        # file:// では地形画像を描いた Canvas の直接読み出しは不可。表示済みの画面を比較。
        from io import BytesIO
        from PIL import Image
        x, y = page.evaluate("""([lon,lat])=>{
          const {x,y,s}=WDV.view;
          return [x+(lon+12)*Math.cos(Math.PI*40/180)*s,y+(72-lat)*s];
        }""", [lon,lat])
        data = page.locator('#map').screenshot()
        return Image.open(BytesIO(data)).getpixel((int(x), int(y)))

    def capture(city):
        choose('cityPick', city)
        click('#takeCity')

    def owner(city):
        return page.evaluate("""id => {
          const W = WORLD_DESIGN;
          return WDV.inspect().owner[W.provinces.findIndex(p=>p.id===W.cities.find(c=>c.id===id).prov)];
        }""", city)

    page.goto((ROOT.parents[1] / 'index.html').as_uri())
    page.wait_for_selector('#launch button')
    assert page.title() == '万国布武 — 1582 —' and '天下布武、その先へ。' in page.inner_text('#intro')
    shot('title')
    page.goto((ROOT / 'index.html').as_uri() + '#v=M')
    page.wait_for_selector('#segMode button')
    shot('start')
    start = state()
    assert start['count']['ming'] == 8 and len(start['count']) == 45
    # 実際の描画パスの内外判定。テスト用にゲームの状態は変更しない。
    miss = page.evaluate("""() => {
        const W=WORLD_DESIGN, t=W.territory, k=W.geo.unit, ctx=document.createElement('canvas').getContext('2d');
        const paths=t.rings.map(rings=>{
          const path=new Path2D();
          for (const ring of rings) {
            let first=true;
            for (const ref of ring) {
              const a=t.arcs[Math.abs(ref)-1];
              for(let j=0;j<a.length;j+=2){
                const i=ref>0?j:a.length-2-j;
                path[first?'moveTo':'lineTo'](a[i]*k,a[i+1]*k);
                first=false;
              }
            }
            path.closePath();
          }
          return path;
        });
        return W.cities.filter(c=>{
          const indices=paths.flatMap((p,i)=>ctx.isPointInPath(p,c.lon,c.lat,'evenodd')?[W.provinces[i].id]:[]);
          return indices.length!==1||indices[0]!==c.prov;
        }).map(c=>c.id);
    }""")
    assert not miss, miss
    print('108 都市の共有境界パスを確認')
    click('#btnTable')
    click('th[data-s="c"]')
    assert page.locator('#sheetBody tr.row').first.get_attribute('data-id') == 'ming'
    click('#sheetClose')
    for v, count in [('S', 50), ('L', 108), ('M', 81)]:
        button('segVariant', v)
        assert sum(state()['count'].values()) == count
    for mode in ['area', 'region', 'culture', 'blank']:
        button('segMode', mode)
    choose('blankPick', page.evaluate("String(WORLD_DESIGN.provinces.findIndex(p=>p.id==='w_laos'))"))
    assert '独立小勢力' in page.inner_text('#detail')
    button('jump', 'sea')
    shot('blank')
    button('segStage', '2')
    button('segStage', '0')
    button('segMode', 'unit')
    button('jump', 'ea')
    page.locator('#map').hover()
    initial_zoom = page.evaluate('WDV.view.s')
    page.mouse.wheel(0, -100)
    page.wait_for_function('s=>WDV.view.s>s', arg=initial_zoom)
    x = page.evaluate('WDV.view.x')
    page.mouse.down()
    page.mouse.move(710, 420, steps=6)
    page.mouse.up()
    assert page.evaluate('WDV.view.x') != x
    s = page.evaluate('WDV.view.s')
    click('#zoomIn')
    assert page.evaluate('WDV.view.s') > s
    click('#zoomOut')
    choose('cityPick', 'busan')
    at(127.2, 35.35)
    assert state()['selected'] == {'type': 'city', 'id': 'busan'}, state()['selected']
    shot('unit')
    button('tools', 'take')
    south = pixel(127.2, 35.35)
    north = pixel(127.4, 38.5)
    at(129.04, 35.10)
    assert pixel(127.2, 35.35) != south and pixel(127.4, 38.5) == north
    assert owner('busan') == 'oda' and owner('hanseong') == 'joseon'
    assert state()['count']['joseon'] == 1 and '残り 1 都市' in page.inner_text('#detail')
    shot('busan')
    click('#undo')
    assert state()['owner'] == start['owner'] and pixel(127.2, 35.35) == south
    for target, hold in [('nanjing', 'hangzhou'), ('goa', 'lisbon'), ('malacca', 'goa'), ('manila', 'madrid')]:
        capture(target)
        assert owner(target) == 'oda' and owner(hold) != 'oda'
        click('#reset')
        assert state()['owner'] == start['owner']
    capture('madrid')
    capture('seville')
    choose('nationPick', 'spain')
    assert state()['count']['spain'] == 4 and state()['capital']['spain'] == 'brussels'
    assert owner('manila') == 'spain' and 'ブリュッセル' in page.inner_text('#detail')
    assert not errors, errors
    shot('spain')
    click('#reset')
    click('#unite')
    assert state()['count']['oda'] == 4
    click('#allCities')
    assert state()['count'] == {'oda': 81} and state()['joined'] == 0
    click('#annex')
    assert state()['joined'] == 29, state()['joined']
    assert any(x['t'] == '日本' for x in page.evaluate('WDV.labels()'))
    shot('united')
    click('#undo')
    assert state()['joined'] == 0
    click('#reset')
    assert state()['count'] == start['count']
    button('tools', 'sea')
    assert state()['routes'] == []
    for id_, route in [('ming', 'ningbo'), ('ottoman', 'black'), ('spain', 'atlantic'), ('portugal', 'cape')]:
        choose('nationPick', id_)
        assert route in state()['routes']
        assert len(state()['routes']) == page.locator('#detail .route').count()
    shot('portugal')
    click('#seaChecks input[data-k="off"]')
    assert '喜望峰回り' not in page.inner_text('#detail')
    click('#seaChecks input[data-k="off"]')
    click('#testJapan')
    assert len(state()['routes']) == 5
    click('#learn')
    assert 'japan' in state()['routes'] and len(state()['routes']) == 7
    button('jump', 'ea')
    shot('japan')
    page.reload()
    page.wait_for_selector('#segMode button')
    assert len(state()['routes']) == 7 and state()['count']['oda'] == 4
    click('#zoomAll')
    button('tools', 'view')
    button('segVariant', 'S')
    assert state()['count']['oda'] == 1
    button('segVariant', 'M')
    assert state()['count']['oda'] == 4
    assert not errors, errors
    print('表題・表示・選択・仮想征服・首都・復元・航路・再読込 OK。コンソール警告・エラーなし')


if __name__ == '__main__':
    with sync_playwright() as tool:
        browser = tool.chromium.launch(channel='msedge', headless=True)
        print('Edge', browser.version)
        run(browser.new_page(viewport={'width': 1512, 'height': 900}, device_scale_factor=1))
        browser.close()
