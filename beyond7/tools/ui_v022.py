# v0.2.2 の画面確認（検証用）：マウスで操作し、新しい表示を画面と数値で確かめる
#  - 橋の端が階段の途中の段にかかるとき：橙の印・注意の文が出る（建てる前、ドラッグ中）
#  - 階段の下の端の踊り場から架ける橋：注意は出ない
#  - 滑車が途中の足場の横を通るとき：「上と下の端だけ」の注意
#  - 夜市の灯の〈道〉：どこから確かめているかの名前と「見る」。「見る」で、その場所へ目が向き、地図に印が出る
#  - 遊び方：つながり方の行と、〈道〉の確かめ方
#  - 部品どうしの重なり（灯の詳細の幅がふえたため）
# 毎回まっさらな一時プロファイルのブラウザで行うので、ふだん遊んでいるセーブには触れない。
# 使い方: python tools/ui_v022.py OUTDIR 1363x936 1366x768@1.3 1024x640 ...
import os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + HERE + '/index.html'
RESULTS = []
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shots_v021 import OVERLAP, QUIET  # 重なりの数え方と、画面を静かにする手順は v0.2.1 と同じ


def ok(cond, msg):
    RESULTS.append((bool(cond), msg))
    print(('OK  ' if cond else 'NG  ') + msg, flush=True)


# 蜂飼いの谷：上の橋と、二本の階段で真ん中の岩穴の高さの近くまで下りる（もとからあるはしごは残す）
BASE = [
    {'kind': 'plat', 'x0': 158, 'y0': 25, 'x1': 165, 'y1': 25},
    {'kind': 'stairs', 'x0': 158, 'y0': 26, 'x1': 164, 'y1': 32},
    {'kind': 'stairs', 'x0': 164, 'y0': 33, 'x1': 159, 'y1': 38},
]


def run(p, out, spec):
    size, _, sc = spec.partition('@')
    vw, vh = map(int, size.split('x'))
    ui = float(sc) if sc else 1.0
    tag = spec.replace('@', '_')
    b = p.chromium.launch(channel='msedge')
    pg = b.new_page(viewport={'width': vw, 'height': vh})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    J = pg.evaluate
    pg.goto(URL); pg.wait_for_timeout(600)
    J('localStorage.setItem("fumiato_gakemachi_beyond7_settings", JSON.stringify({vol:{bgm:0.5,sfx:0.7}, muted:true, ui:%s, wish:true}))' % ui)
    pg.goto(URL); pg.wait_for_timeout(800)
    J('FMA.newGame(20261220); FMA.skipHint(); FMA.S.speed = 0; FMA.S.res = 9999; FMA.S.beeKnown = true;'
      'FMA.S.unlocked.lift = true; FMA.S.unlocked.dig = true; FM.UI.refreshTools();')
    for sp in BASE:
        J('FMA.build(%s)' % sp)
    J(QUIET)
    shot = lambda name: pg.screenshot(path=os.path.join(out, 'v022_%s_%s.png' % (tag, name)))
    tip = lambda: J('document.getElementById("tip").classList.contains("hidden") ? "" : document.getElementById("tip").textContent')

    def drag(tool_cat, tool_name, a, c, cam, keep=False):
        J('FMA.cam(%s, %s, %s)' % cam); pg.wait_for_timeout(500)
        pg.click('#cats button[data-cat="%s"]' % tool_cat); pg.locator('#tools .tool', has_text=tool_name).first.click(); pg.wait_for_timeout(100)
        x0, y0 = J('FMA.cellScreen(%d, %d)' % a); x1, y1 = J('FMA.cellScreen(%d, %d)' % c)
        pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x1, y1, steps=8); pg.wait_for_timeout(250)
        return x1, y1

    def cancel():
        pg.mouse.click(5, vh // 2, button='right'); pg.wait_for_timeout(100)
        pg.mouse.up(); pg.wait_for_timeout(100)
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)

    # 1. 階段の途中を通りすぎる階段を足してから、その途中の段に橋の端を寄せる
    J('FMA.build({kind:"stairs", x0:159, y0:39, x1:164, y1:44})')
    n0 = J('FMA.S.w.structs.size')
    drag('road', '橋', (161, 40), (165, 40), (163, 40, 2.4))
    t = tip(); g = J('(() => { const g = FM.UI.UI.ghost; return g && g.chk ? { ok: g.chk.ok, ends: g.chk.ends.map(e => e.st), mid: g.chk.midJoin || null } : null })()')
    shot('1_bridge_mid')
    ok(g and g['ends'][0] == 'mid' and '階段の途中の段' in t and '上と下の端でしか' in t,
       '%s 橋の端が階段の途中：橙の印と注意（印 %s、説明「%s」）' % (tag, g and g['ends'], t))
    ov = J(OVERLAP); ok(not ov, '%s 建てる前の説明が、ほかの部品と重ならない %s' % (tag, ov))
    cancel()
    ok(J('FMA.S.w.structs.size') == n0 and not J('FM.UI.UI.tool'), '%s 右クリックで取り消すと、橋は建たない' % tag)
    # 2. 下の端の踊り場から架ける橋（注意は出ない）。いま足した階段は撤去して、下の端が真ん中の岩穴の高さに来る階段にかえる
    J('FM.Sim.demolish(FMA.S, [...FMA.S.w.structs.values()].find(s => s.kind === "stairs" && s.cells.some(c => c[0] === 160 && c[1] === 40)).id)')
    J('FMA.build({kind:"stairs", x0:159, y0:39, x1:160, y1:40})')
    drag('road', '橋', (162, 40), (165, 40), (163, 40, 2.4))
    t = tip(); g = J('(() => { const g = FM.UI.UI.ghost; return g && g.chk ? { ends: g.chk.ends.map(e => e.st), mid: g.chk.midJoin || null } : null })()')
    shot('2_bridge_end')
    ok(g and g['ends'] == ['ok', 'ok'] and '途中' not in t, '%s 階段の下の端の踊り場からの橋：両端とも緑・注意なし（%s）' % (tag, t))
    pg.mouse.up(); pg.wait_for_timeout(300)
    pg.keyboard.press('Escape'); pg.keyboard.press('Escape')
    J('FMA.S.speed = 1'); pg.wait_for_timeout(1200); J('FMA.S.speed = 0')
    ok(J('FMA.S.lantern.bee.road'), '%s その橋を架けると、蜂飼いの灯の〈道〉がつく' % tag)
    # 3. 滑車が真ん中の岩穴の横を通る
    for sp in ({'kind': 'dig', 'x0': 172, 'y0': 38, 'x1': 178, 'y1': 40}, {'kind': 'dig', 'x0': 172, 'y0': 50, 'x1': 181, 'y1': 52}, {'kind': 'dig', 'x0': 179, 'y0': 25, 'x1': 179, 'y1': 49}):
        J('FMA.build(%s)' % sp)
    # 28マスの長い滑車なので、縮めて、上の端が右上のボタン、下の端が道具の板にかからないようにする
    z = min(1.4, vh * 0.25 / (16 * 16))
    drag('road', '滑車', (179, 24), (179, 52), (179, 40, round(z, 2)))
    t = tip(); shot('3_lift_mid')
    ok('上と下の端だけ' in t and '途中の足場には止まりません' in t, '%s 途中の足場の横を通る滑車：注意が出る（%s）' % (tag, t))
    cancel()
    # 4. 灯の詳細：〈道〉の場所の名前と「見る」
    J(QUIET); J('FMA.cam(86, 25, 1.4)'); pg.wait_for_timeout(300)
    pg.click('#lanterns .lan[data-com="bee"]'); pg.wait_for_timeout(200)
    lt = J('document.getElementById("lanTip").textContent')
    ok('岩窟の居間（ハニカ・ポムの家）から' in lt and pg.is_visible('#lanTip [data-act="lanhub"]'), '%s 蜂飼いの灯：〈道〉を確かめる場所の名前と「見る」（%s）' % (tag, lt[:60]))
    c0 = J('[FM.Render.R.cam.x, FM.Render.R.cam.y]')
    pg.click('#lanTip [data-act="lanhub"]'); pg.wait_for_timeout(1600)
    c1 = J('[FM.Render.R.cam.x, FM.Render.R.cam.y]')
    hx, hy = J('FMA.cellScreen(170, 40)')
    ok(c0 != c1 and 0 < hx < vw and 0 < hy < vh and J('FM.UI.renderOpts().lanHub && FM.UI.renderOpts().lanHub.cell') == 40 * 200 + 170,
       '%s 「見る」で岩窟の居間へ目が向き、地図に「灯の〈道〉はここから」の印（画面の %d,%d）' % (tag, hx, hy))
    shot('4_lan_bee')
    ov = J(OVERLAP); ok(not ov, '%s 灯の詳細が、ほかの部品と重ならない %s' % (tag, ov))
    names = {}
    for c in ('fish', 'fire', 'vine'):
        pg.click('#lanterns .lan[data-com="%s"]' % c); pg.wait_for_timeout(150)
        names[c] = J('document.querySelector("#lanTip b:nth-of-type(3)") ? document.getElementById("lanTip").textContent : ""')
    ok('浜の魚かご' in names['fish'] and '坑道の炉' in names['fire'] and '蔦編みの森' in names['vine'],
       '%s ほかの灯にも〈道〉の場所の名前（浜の魚かご・坑道の炉・蔦編みの森）' % tag)
    pg.click('#lanTip [data-act="lanclose"]'); pg.wait_for_timeout(100)
    ok(not J('FM.UI.renderOpts().lanHub'), '%s 灯の詳細をとじると、地図の印も消える' % tag)
    # 5. 遊び方
    pg.click('#btnHelp'); pg.wait_for_timeout(300)
    ht = J('document.getElementById("modal") ? document.getElementById("modal").textContent : document.body.textContent')
    ok('つながり方' in ht and '途中の段からは乗り移れません' in ht and 'どの高さでも横に渡れます' in ht and '集まり場所から確かめます' in ht,
       '%s 遊び方：つながり方の行と、〈道〉の確かめ方' % tag)
    J('[...document.querySelectorAll("#modal td")].find(e => e.textContent === "つながり方").scrollIntoView({block: "center"})'); pg.wait_for_timeout(150)
    shot('5_help')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    ok(not errs, '%s ページのエラーなし %s' % (tag, errs))
    b.close()


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        for spec in sys.argv[2:] or ['1363x936']:
            run(p, out, spec)
    ng = [m for c, m in RESULTS if not c]
    print('NG %d 件' % len(ng) if ng else 'すべて OK')
    sys.exit(1 if ng else 0)


if __name__ == '__main__':
    main()
