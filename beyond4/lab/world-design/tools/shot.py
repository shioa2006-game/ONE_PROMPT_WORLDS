# 世界設計図を実際のブラウザ（Edge）で開き、画面を写す。表示の確認用。
#
#   python tools/shot.py 出力フォルダ 名前:view=jp;v=S;stage=1  名前2:box=100,20,125,42;sel=nation:ming ...
#
# 指定できるもの：view（all/jp/ea/sea/sas/ias/was/eeu/weu）、box（経度0,緯度0,経度1,緯度1）、v（Rまたは旧S/M/L）、
#   mode（nation/unit/blank/culture/area/region/diff）、stage（0〜3）、sel（nation:id / city:id）、on / off（表示するものの鍵、+ 区切り）、
#   left=0（左の欄を閉じる）、table=1（国力の一覧を開く）、size=幅x高さ
import os
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file:///' + ROOT.replace('\\', '/') + '/index.html'


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    shots = []
    for a in sys.argv[2:]:
        name, _, spec = a.partition(':')
        opt = dict(kv.split('=', 1) for kv in spec.split(';') if '=' in kv)
        shots.append((name, opt))
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', headless=True)
        size = (1600, 950)
        page = b.new_page(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=1)
        page.on('console', lambda m: errors.append(m.text) if m.type in ('error', 'warning') else None)
        page.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        page.goto(URL)
        page.wait_for_function('window.WDV !== undefined', timeout=15000)
        page.wait_for_timeout(600)
        for name, opt in shots:
            research = opt.get('v', 'R') == 'R'
            if page.evaluate('!!WORLD_DESIGN.research') != research:
                page.goto(URL + ('?edition=survey' if research else '?edition=old#v=' + opt['v']))
                page.wait_for_function('window.WDV !== undefined', timeout=15000)
            if 'size' in opt:
                w, h = opt['size'].split('x')
                page.set_viewport_size({'width': int(w), 'height': int(h)})
                page.wait_for_timeout(200)
            js = {}
            for k in ('v', 'mode', 'view'):
                if k in opt:
                    js[k] = opt[k]
            if 'stage' in opt:
                js['stage'] = int(opt['stage'])
            if 'box' in opt:
                js['box'] = [float(x) for x in opt['box'].split(',')]
            layers = {}
            for k in opt.get('on', '').split('+'):
                if k:
                    layers[k] = True
            for k in opt.get('off', '').split('+'):
                if k:
                    layers[k] = False
            if layers:
                js['layers'] = layers
            if 'sel' in opt:
                t, _, i = opt['sel'].partition(':')
                js['sel'] = None if t == 'none' else {'type': t, 'id': i}
            if opt.get('left') == '0':
                page.evaluate("document.body.classList.add('noleft'); window.dispatchEvent(new Event('resize'))")
            elif opt.get('left') == '1':
                page.evaluate("document.body.classList.remove('noleft'); window.dispatchEvent(new Event('resize'))")
            page.wait_for_timeout(150)
            page.evaluate('(o) => window.WDV.set(o)', js)
            page.wait_for_timeout(350)
            if opt.get('table') == '1':
                page.click('#btnTable')
                page.wait_for_timeout(200)
            ms = page.evaluate('() => { const a = []; for (let i = 0; i < 5; i++) a.push(window.WDV.drawNow()); a.sort((x, y) => x - y); return a[2]; }')
            info = page.evaluate('() => window.WDV.info()')
            path = os.path.join(out, name + '.png')
            page.screenshot(path=path)
            if opt.get('table') == '1':
                page.click('#sheetClose')
            print(f"{name}: 描画 {ms:.1f} ms  縮尺 {info['scale']:.1f} 画素/度  L{info['level']}  都市 {info['stats']['cities']} 国家 {info['stats']['nations']} 地方 {info['stats']['areas']}")
        b.close()
    if errors:
        print('コンソールの警告・エラー:')
        for e in errors[:20]:
            print('  ', e)
    else:
        print('コンソールの警告・エラーなし')


if __name__ == '__main__':
    main()
