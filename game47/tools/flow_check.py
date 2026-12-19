# 実画面での通しの流れを、ふつうのマウス操作で確かめる（headless Edge）
# 使い方: python tools/flow_check.py <出力フォルダ>
# タイトル → はじまりの語り → 旅支度 → 荒野（歩く・帰る）→ 植える → 芽吹き → 旅支度 → 二度目の旅
import sys, os, pathlib, json
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else '.'
os.makedirs(out, exist_ok=True)
url = pathlib.Path(os.path.abspath('index.html')).as_uri()
n = [0]

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        pg.goto(url)
        pg.evaluate("localStorage.removeItem('kakeiju47_save_v1')")
        pg.reload()
        pg.wait_for_timeout(600)

        def shot(name):
            n[0] += 1
            path = os.path.join(out, '%02d_%s.png' % (n[0], name))
            pg.screenshot(path=path)
            print('shot', path)

        def btn(text, wait=350):
            pg.locator('button', has_text=text).first.click()
            pg.wait_for_timeout(wait)

        def at(expr):
            return pg.evaluate(expr)

        def click_xy(pt, wait=300):
            pg.mouse.click(pt['x'], pt['y'])
            pg.wait_for_timeout(wait)

        def scene():
            return at('__kj.scene()')

        shot('title')
        btn('はじめから', 500)
        shot('intro1')
        for i in range(4):
            btn('つぎへ', 400)
        print('scene', scene())
        shot('hill_party')
        if pg.locator('.hint button').count():
            btn('わかった')
        roster = at('__kj.state().roster')
        print('roster', [at("__kj.state().kids['%s'].name" % r) for r in roster])
        for rid in roster[:3]:
            pt = at("__kj.kid('%s')" % rid)
            click_xy(pt)
        shot('party_selected')
        btn('旅立つ', 900)
        print('scene', scene())
        shot('map_start')
        if pg.locator('.hint button').count():
            btn('わかった')
        # 北へ一歩ずつ
        pos = at('__kj.state().exp.pos')
        print('pos', pos)
        # (9,11)=10,11 の碑あたりまで
        pt = at('__kj.hexCR(10,11)')
        pg.mouse.move(pt['x'], pt['y'])
        pg.wait_for_timeout(300)
        shot('map_hover')
        click_xy(pt, 1500)
        shot('map_after_walk')
        if pg.locator('.tablet-modal').count():
            shot('tablet')
            btn('とじる', 400)
        # もう少し遠くへ（東の崖の種）
        pt = at('__kj.hexCR(11,12)')
        click_xy(pt, 900)
        pt = at('__kj.hexCR(13,12)')
        pg.mouse.move(pt['x'], pt['y'])
        pg.wait_for_timeout(300)
        shot('map_hover_cliff')
        click_xy(pt, 1500)
        shot('map_seed')
        if pg.locator('.seed-modal').count():
            btn('持ち帰ろう', 400)
        if pg.locator('.tablet-modal').count():
            shot('tablet2')
            btn('とじる', 400)
        ex = at('__kj.state().exp')
        print('water', ex['water'], '/', ex['cap'], 'carry', ex['carry'])
        btn('丘へ帰る', 300)
        pg.wait_for_timeout(4000)
        print('scene', scene())
        shot('summary')
        btn('丘へ', 500)
        shot('plant')
        # 植える：区画に順にのせて、実のできる場所をさがす
        S = at('__kj.state()')
        print('pend', S['pend'], 'step', S['step'])
        plots = at('__kj.G.S.plots.map((x,i)=>[x,i])')
        tries = 0
        while at('__kj.state().pend.length') > 0 and tries < 40:
            tries += 1
            free = at("""(() => { const S=__kj.state(); const E=__kj.KJ.E; const out=[];
              for (const p of E.HILL.plots) { if (S.plots[p.i] || !E.plotOpen(S,p.i)) continue;
                const nb = p.nb.filter(n=>S.plots[n]).length; if (nb) out.push([nb,p.i]); }
              out.sort((a,b)=>b[0]-a[0]); return out.map(x=>x[1]); })()""")
            pt = at('__kj.plot(%d)' % free[0])
            pg.mouse.move(pt['x'], pt['y'])
            pg.wait_for_timeout(250)
            if tries == 1:
                shot('plant_preview')
            click_xy(pt, 600)
        shot('planted')
        btn('実りへ', 600)
        shot('sprout')
        if pg.locator('.hint button').count():
            btn('わかった')
        fr = at('__kj.state().fruits.map(f=>f.id)')
        print('fruits', fr, 'drops', at('__kj.state().drops'))
        for fid in fr[:2]:
            pt = at("__kj.fruit('%s')" % fid)
            if pt:
                click_xy(pt, 900)
        shot('born')
        btn('旅支度へ', 500)
        if at('__kj.state().step') != 'party':
            btn('旅支度へ', 500)
        shot('party2')
        roster = at('__kj.state().roster')
        for rid in roster[:3]:
            click_xy(at("__kj.kid('%s')" % rid), 250)
        btn('旅立つ', 900)
        shot('map2')
        # 保存して読みなおし
        pg.reload()
        pg.wait_for_timeout(800)
        shot('title_resume')
        btn('つづきから', 800)
        print('resumed scene', scene())
        shot('resumed')
        b.close()
        print('ERRORS:', len(errs))
        for e in errs:
            print('ERR', e)

main()
