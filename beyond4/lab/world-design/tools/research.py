"""1582年版の新旧比較。Edge・Playwright。画面を保存するのは --shots 指定時だけ。"""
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
            page.screenshot(path=OUT / ('atlas-' + name + '.png'))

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

    def capture(city):
        choose('cityPick', city)
        click('#takeCity')

    def owner(city):
        return page.evaluate("""id => {
          const W = WORLD_DESIGN;
          return WDV.inspect().owner[W.provinces.findIndex(p=>p.id===W.cities.find(c=>c.id===id).prov)];
        }""", city)

    uri=(ROOT/'index.html').as_uri()
    page.goto(uri)
    page.wait_for_selector('#edition button')
    assert len(state()['count'])==78
    shot('world')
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
    for key,name in [('weu','europe'),('med','med'),('asia','central'),('sea','sea')]:
        button('jump',key)
        shot(name)
    for mode in ['area','culture','region','blank']:
        button('segMode',mode)
    button('jump','all')
    shot('zones')
    choose('blankPick',page.evaluate("String(WORLD_DESIGN.provinces.findIndex(p=>p.id==='lena'))"))
    assert 'サハ' in page.inner_text('#detail') and not page.is_visible('#annexRow')
    button('segMode','unit')
    button('jump','med')
    shot('units')
    button('jump','alps')
    at(7.45,46.95)
    assert state()['selected']['id']=='bern'
    shot('bern')
    click('#takeCity')
    assert owner('bern')=='oda' and owner('turin')=='savoy'
    click('#undo')
    assert owner('bern')=='swiss'
    click('#reset')
    button('tools','view')
    button('segMode','diff')
    button('jump','med')
    shot('changes')
    saved=page.evaluate('WDV.view.s')
    button('edition','M')
    page.wait_for_selector('#segVariant button[data-k=M]')
    assert len(state()['count'])==45 and abs(page.evaluate('WDV.view.s')-saved)<0.01
    shot('old-med')
    for key in ['weu','asia','sea','all']:
        button('jump',key)
        shot('old-'+key)
    button('edition','R')
    page.wait_for_selector('#segMode button[data-k=diff]')
    button('segMode','diff')
    shot('diff')
    for k in ['asia','malay','weu']:
        button('jump',k)
        shot('diff-'+k)
    button('segMode','nation')
    button('tools','sea')
    for n in ['spain','portugal','ming','ottoman']:
        choose('nationPick',n)
        assert page.evaluate('id=>WORLD_DESIGN.reach(WORLD_DESIGN.review("R"),id).routes.length',n)==len(state()['routes'])
    button('jump','med')
    shot('sea-med')
    click('#testJapan')
    assert state()['count']['oda']==4 and 'japan' not in state()['routes']
    click('#learn')
    assert 'japan' in state()['routes']
    button('tools','take')
    click('#reset')
    for a,b in [('muscat','hormuz'),('cebu','manila'),('tunis','algiers'),('johor','malacca'),('sikri','delhi'),('kabul','lahore'),('tournai','madrid'),('naples','palermo'),('milan','dole'),('venice','candia')]:
        capture(a)
        assert owner(a)=='oda' and owner(b)!='oda'
    click('#reset')
    click('#allCities')
    button('jump','all')
    assert state()['count']=={'oda':136} and state()['joined']==0
    shot('united')
    click('#reset')
    assert len(state()['count'])==78
    click('#btnTable')
    click('th[data-s="p"]')
    assert page.locator('#sheetBody tr.row').count()==78
    click('#sheetClose')
    assert not errors,errors
    print('改訂版の全拠点座標、比較、選択、移転、統一、復元、航路、一覧 OK。警告・エラーなし')


if __name__ == '__main__':
    with sync_playwright() as tool:
        browser = tool.chromium.launch(channel='msedge', headless=True)
        print('Edge', browser.version)
        run(browser.new_page(viewport={'width': 1512, 'height': 900}, device_scale_factor=1))
        browser.close()
