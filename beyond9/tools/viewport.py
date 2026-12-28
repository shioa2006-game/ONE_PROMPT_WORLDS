"""画面と入力の確認。play.py main → free.py の後に python -B tools/viewport.py 撮影先。

段ごとの読み込み・場所移動・戦闘開始・会話送りはテスト用の手順を使う。
対象の選択・呪文入力・メニュー操作は Playwright のマウスかタッチ。
小画面は Edge のビューポートとタッチの模擬。スマートフォン実機ではない。
"""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright
from capture import ROOT, ARGS, load, before


SIZES = ['844x390', '390x844', '1280x720', '1366x768', '1920x1080', '2560x1440']


def check(page, out, touch):
    page.set_default_timeout(5500)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    out.mkdir(parents=True, exist_ok=True)

    def shot(name):
        page.wait_for_timeout(340)
        page.screenshot(path=out/(name+'.jpg'), scale='css', quality=87)
        assert not errors, errors

    def press(selector):
        item = page.locator(selector)
        if touch:
            item.tap()
        else:
            item.click()

    def bounds(selector):
        # 画面全体の外に出ないことと、中央で押せること。意図的にスクロールする本の本文は除く。
        bad = page.eval_on_selector_all(selector, """a=>a.filter(e=>{
          const b=e.getBoundingClientRect();
          const p=document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5);
          return b.left<-.5 || b.top<-.5 || b.right>innerWidth+.5 || b.bottom>innerHeight+.5 ||
                 !b.width || !b.height || !p || !e.contains(p);
        }).map(e=>e.textContent)""")
        assert not bad, (selector, bad)

    def pick(name):
        # 巻き取り・ズームを含む実際の描画位置で押す。縦画面時の CSS 回転も反映。
        x, y = page.evaluate("""name=>{
          const G=HV.stage,b=G.body(HV.world.get(name)),p=G.screen(b.cx,b.cy);
          return G.view.port?[innerWidth-p.y,p.x]:[p.x,p.y];
        }""", name)
        if touch:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
        page.wait_for_function('id=>HV.ui.cardOf?.id===id', arg=name, timeout=1700)

    load(page, ROOT)
    shot('01-title')
    bounds('.ttl [data-g]')
    load(page, ROOT, 'v1')
    pick('kite')
    shot('02-village')
    bounds('#card [data-a=x]')
    load(page, ROOT, 'a1')
    pick('trunk')
    assert page.evaluate("""()=>{
      const G=HV.stage, b=G.box(HV.world.get('trunk'));
      return G.pick(b.x,b.y-4,14)?.id==='trunk';
    }""")
    load(page, ROOT, 'k1', 'class')
    pick('teacup')
    press('.tile[data-w=ruf]')
    press('.tile[data-w=ig]')
    assert page.evaluate("()=>HV.sp.who?.id==='teacup' && HV.sp.fx.join()==='ruf,ig'")
    shot('03-lesson')
    bounds('.tile,.cast')
    press('.cast')
    page.wait_for_function("()=>HV.world.get('teacup').s.up && HV.world.get('teacup').s.fire")
    shot('04-spell')

    # main_end は最短経路で11語。15語は寄り道を終えた main_free の実際の記録を使う。
    load(page, ROOT, 'free', 'court')
    assert page.locator('.tile').count() == 15
    shot('05-all-words')
    bounds('.tile,.cast,.tool')
    wh = page.locator('.tile').first.evaluate('e=>[e.offsetWidth,e.offsetHeight]')
    press('.tool[data-k=book]')
    shot('06-book')
    bounds('[data-tb],#over [data-x]')
    press('[data-tb=gear]')
    shot('07-gear')
    press('#over [data-x]')
    press('.tool[data-k=map]')
    shot('08-map')
    assert page.locator('.pin').count() == 13
    press('.pin[data-p=library]')
    page.wait_for_function("()=>HV.world.place==='library' && !HV.busy()")

    load(page, ROOT, 'f1', 'forest')
    before(page, 12)
    shot('09-battle')
    bounds('.tile,.cast')
    assert page.evaluate('()=>HV.battle.foes(HV.bt).length>1')

    load(page, ROOT, 's2', 'court', 'ぽっ、と。')
    page.wait_for_function("()=>HV.world.place==='court' && !HV.busy()")
    shot('10-dusk')
    pick('shadow7')
    press('.tile[data-w=non]')
    press('.tile[data-w=nil]')
    page.evaluate('()=>{HV.speed=12; HV.auto=1}')
    press('.cast')
    page.wait_for_function("()=>HV.stage.win7 && !HV.auto && !document.querySelector('#talk').hidden", timeout=11000)
    page.wait_for_timeout(930)
    shot('11-window')
    assert page.evaluate('()=>HV.stage.tower7===1')
    print(out.name, 'タッチ' if touch else 'マウス', '15札の1枚(px)', wh, 'OK', flush=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('out', type=Path)
    parser.add_argument('--only', nargs='+', choices=SIZES)
    args = parser.parse_args()
    failed = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', args=ARGS)
        for size in args.only or SIZES:
            w, h = map(int, size.split('x'))
            touch = min(w, h) < 520
            page = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch,
                                    device_scale_factor=2 if touch else 1)
            try:
                check(page, args.out/size, touch)
            except Exception as exc:
                failed.append(size)
                page.screenshot(path=args.out/size/'failed.jpg', scale='css')
                print(size, '失敗', repr(exc), flush=True)
            finally:
                page.close()
        browser.close()
    if failed:
        raise SystemExit('要確認 ' + ', '.join(failed))
