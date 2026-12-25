# v0.3.0 の見た目の確認と、前の版との比較のための撮影（検証用）
# 同じセーブ・同じカメラ・同じ時刻で、いまの版と前の版（FM_ROOT）を撮る。毎回まっさらな一時プロファイルで行う。
# 使い方:
#   node tools/scenes_v030.js SAVES前の版js   （比較用のセーブを作る）
#   python tools/shots_v030.py OUTDIR SAVEDIR [場面名の一部 ...]
#   FM_ROOT=前の版のフォルダ python tools/shots_v030.py ...   （前の版を撮る）
#   VW / VH / DPR：画面の大きさ、GPU=0：ソフトウェア描画
import json, os, sys, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
ROOT = os.environ.get('FM_ROOT', HERE).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'
KEY = 'fumiato_gakemachi_beyond7_save_v1'
VW = int(os.environ.get('VW', '1280')); VH = int(os.environ.get('VH', '720')); DPR = float(os.environ.get('DPR', '1'))
OUT, SAVES = sys.argv[1], sys.argv[2]
WANT = [a for a in sys.argv[3:] if ':' not in a]
# その場で決める場面： 名前:セーブ:時刻:x:y:倍率
ADHOC = [a.split(':') for a in sys.argv[3:] if ':' in a]
JPG = os.environ.get('JPG')

QUIET = '''(() => { const F = window.FM, U = F.UI.UI; F.UI.closeModal && F.UI.closeModal(); if (FMA.S) { FMA.S.hint = null; U.lastFeed = FMA.S.feed.length ? FMA.S.feed[FMA.S.feed.length - 1].id : U.lastFeed; }
 U.banners = []; F.UI.hideBanner(); document.getElementById('feed').innerHTML = ''; document.getElementById('toast').classList.add('hidden'); document.getElementById('zone').style.opacity = 0; })()'''
NOUI = "document.getElementById('hud').style.visibility = 'hidden'; document.getElementById('toast').style.visibility='hidden';"
TILL = '''(h) => { const S = FMA.S; let t = Math.floor(S.time / 24) * 24 + h; if (t < S.time) t += 24; while (S.time < t) FM.Sim.tick(S, 0.1); }'''

# name, save, hour, (cx, cy, zoom), opts
SC = [
    ('01_title', None, None, None, {'title': 1}),
    ('02_start_beach', 'start', 9.5, (36, 90, 2), {'ui': 1}),
    ('03_piko_bobbin', 'start', 9.5, (30, 96, 4), {'near': ['piko', 'bobbin']}),
    ('04_portrait', 'start', 10, (30, 92, 2), {'ui': 1, 'select': 'piko'}),
    ('05_fisher_house', 'town', 10, (24, 94, 4), {}),
    ('06_mine', 'town', 11, (108, 76, 2), {}),
    ('07_fire', 'town', 11, (82, 65, 3), {}),
    ('07b_forge', 'town', 11, (72, 44, 4), {}),
    ('08_vine', 'town', 11, (134, 20, 3), {}),
    ('08b_loom', 'town', 11, (113, 21, 4), {}),
    ('09_bee', 'town', 11, (170, 42, 3), {}),
    ('10_midcliff', 'town', 11, (62, 56, 2), {}),
    ('11_top', 'town', 11, (90, 20, 2), {}),
    ('12_stairs_bridge', 'town', 11, (54, 60, 3), {}),
    ('13_lift', 'town', 11, (54, 90, 3), {}),
    ('14_dug', 'town', 11, (103, 71, 3), {}),
    ('15_wish_chalk', 'start', 9.5, None, {'ui': 1, 'select': 'piko', 'wait': 150}),
    ('16_preview', 'start', 9.5, (40, 88, 2), {'ui': 1, 'tool': 'stairs', 'drag': (30, 98, 37, 91)}),
    ('16b_preview_house', 'start', 9.5, (40, 88, 2), {'ui': 1, 'tool': 'house', 'at': (36, 96)}),
    ('17_dense', 'town', 15, (108, 18, 2), {}),
    ('19_morning', 'town', 6.3, (40, 84, 2), {}),
    ('20_noon', 'town', 12, (40, 84, 2), {}),
    ('21_evening', 'town', 18.2, (40, 84, 2), {}),
    ('22_night', 'town', 21.5, (40, 84, 2), {}),
    ('22b_night_top', 'town', 21.5, (108, 20, 2), {}),
    ('25_wide', 'town', 14, (100, 60, 1), {}),
    ('18_crowd', 'town', None, (84, 21, 3), {'market': 0.4}),
    ('23_market', 'town', None, (86, 19, 2), {'market': 1.2}),
    ('23b_market_near', 'town', None, (82, 22, 4), {'market': 1.6}),
    ('27_viewing', 'town', 17.4, (100, 20, 2), {'ui': 1, 'viewing': 1}),
    ('26_life', 'town', 11.5, (106, 22, 4), {}),
    ('24_ending', 'ending', None, None, {'ending': 400}),   # 演出の途中で終わるので、最後に撮る
]

SC += [(a[0], a[1], float(a[2]), (float(a[3]), float(a[4]), float(a[5])), {}) for a in ADHOC]
if ADHOC: WANT += [a[0] for a in ADHOC]

def main():
    os.makedirs(OUT, exist_ok=True)
    args = ['--disable-gpu', '--disable-accelerated-2d-canvas'] if os.environ.get('GPU') == '0' else ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=args)
        ctx = b.new_context(viewport={'width': VW, 'height': VH}, device_scale_factor=DPR)
        pg = ctx.new_page()
        logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        J = pg.evaluate
        pg.goto(URL); pg.wait_for_timeout(1200)
        ext = '.jpg' if JPG else '.png'
        def shot(name):
            kw = {'type': 'jpeg', 'quality': 88} if JPG else {}
            pg.screenshot(path=os.path.join(OUT, name + ext), **kw)
            print('shot', name, flush=True)
        for name, save, hour, cam, o in SC:
            if WANT and not any(w in name for w in WANT): continue
            if o.get('title'):
                pg.goto(URL); pg.wait_for_timeout(2500); shot(name); continue
            raw = open(os.path.join(SAVES, save + '.json'), encoding='utf-8').read()
            J('([k, v]) => localStorage.setItem(k, v)', [KEY, raw])
            J("document.getElementById('hud').style.visibility = ''")
            J('FMA.hold(false); FMA.continueGame(); FMA.hold(true);')
            if hour is not None: J(TILL, hour)
            if 'market' in o: J("(d) => { const S = FMA.S; for (let k = 0; k < 60000 && S.market.state !== 'on'; k++) FM.Sim.tick(S, 0.1); const t = S.time + d; while (S.time < t) FM.Sim.tick(S, 0.1); }", o['market'])
            J(QUIET)
            if o.get('ending'): J('FMA.step(%d, 1/30)' % o['ending']); pg.wait_for_timeout(3200); shot(name); continue
            if o.get('near'):
                J('''(ids) => { const S = FMA.S; for (let k = 0; k < 3000; k++) { const a = ids.map(i => FM.Sim.agentById(S, i)); if (a.every(q => !q.hidden) && Math.abs(a[0].x - a[1].x) < 90 && Math.abs(a[0].y - a[1].y) < 40) break; FM.Sim.tick(S, 0.1); } }''', o['near'])
                q = J('''(ids) => { const a = ids.map(i => FM.Sim.agentById(FMA.S, i)); return [(a[0].x + a[1].x) / 32, (a[0].y + a[1].y) / 32 - 1]; }''', o['near'])
                cam = (q[0], q[1], cam[2])
            if cam: J('FMA.cam(%f, %f, %f * Math.round(FM.Render.R.dpr))' % cam)
            if o.get('select'): J("FMA.select('%s')" % o['select'])
            if o.get('viewing'): J('FM.UI.setViewing && FM.UI.setViewing(true)')
            if o.get('tool'): J("FM.UI.selectTool('%s')" % o['tool'])
            if o.get('key'): pg.keyboard.press(o['key'])
            if o.get('at'):
                q = J('(c) => { FMA.step(2, 1/30); return FMA.cellScreen(c[0], c[1]); }', o['at']); r = J('FM.Render.R.dpr'); pg.mouse.move(q[0] / r, q[1] / r); J('FMA.step(3, 1/30)')
            if o.get('drag'):
                r = J('FM.Render.R.dpr'); a = o['drag']; J('FMA.step(2, 1/30)')
                q = J('(c) => FMA.cellScreen(c[0], c[1])', a[:2]); pg.mouse.move(q[0] / r, q[1] / r); J('FMA.step(1, 1/30)'); pg.mouse.down()
                q = J('(c) => FMA.cellScreen(c[0], c[1])', a[2:]); pg.mouse.move(q[0] / r - 20, q[1] / r + 20); J('FMA.step(1, 1/30)'); pg.mouse.move(q[0] / r, q[1] / r); J('FMA.step(3, 1/30)')
            J('if (window.FM.Render.flush) FM.Render.flush(FMA.S); FMA.step(%d, 1/30)' % o.get('wait', 90 if o.get('select') else 40)); J(QUIET)
            if not o.get('ui'): J(NOUI)
            J('FMA.step(4, 1/30)'); 
            if o.get('select'): pass
            pg.wait_for_timeout(120)
            shot(name)
            if o.get('drag'): pg.keyboard.press('Escape'); pg.mouse.up()
        e = J('window.FMA ? FMA.err() : "no FMA"')
        if e: print('GAME ERR:', e)
        for l in logs[-20:]: print(l)
        b.close()

if __name__ == '__main__': main()
