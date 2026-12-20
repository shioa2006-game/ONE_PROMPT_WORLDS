# v0.2.1 の画面確認（検証用）
# 外部プレイテスト（Dots）で指摘された場面を、画面サイズと「表示の大きさ」ごとに撮り、部品の重なりも数値で確かめる。
# 修正前（v0.2.0）と同じ手順で撮れるように、ゲームの場所を環境変数 FM_ROOT で差しかえられる。
# 使い方:
#   python tools/shots_v021.py OUTDIR 1363x936 1366x768@1.3 ...      （@ のあとは表示の大きさ。省略で 100%）
#   環境変数 SCENES=early（序盤の場面だけ）/ late（町・夜・エンディング・再開）/ all（既定）
#   環境変数 FM_ROOT=別の版の beyond7 フォルダ（修正前の比較用）
# ブラウザは毎回まっさらな一時プロファイルで起動するので、ふだん遊んでいるセーブには触れない。
import json, os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = (os.environ.get('FM_ROOT') or HERE).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'
SCENES = os.environ.get('SCENES', 'all')

# 通しプレイ（tools/playthrough.py）と同じ計画
PLAN = [
    {'kind': 'stairs', 'x0': 30, 'y0': 98, 'x1': 57, 'y1': 71},
    {'kind': 'building', 'type': 'altar', 'x': 63, 'y': 55},
    {'kind': 'stairs', 'x0': 66, 'y0': 56, 'x1': 62, 'y1': 52},
    {'kind': 'stairs', 'x0': 63, 'y0': 51, 'x1': 67, 'y1': 47},
    {'kind': 'building', 'type': 'forge', 'x': 70, 'y': 44},
    {'kind': 'building', 'type': 'market', 'x': 41, 'y': 97},
    {'kind': 'stairs', 'x0': 61, 'y0': 70, 'x1': 48, 'y1': 57},
    {'kind': 'plat', 'x0': 48, 'y0': 56, 'x1': 61, 'y1': 56},
    {'kind': 'stairs', 'x0': 68, 'y0': 46, 'x1': 62, 'y1': 40},
    {'kind': 'stairs', 'x0': 62, 'y0': 39, 'x1': 75, 'y1': 26},
    {'kind': 'building', 'type': 'loom', 'x': 110, 'y': 23},
    {'kind': 'building', 'type': 'bench', 'x': 77, 'y': 25},
    {'kind': 'building', 'type': 'house', 'x': 116, 'y': 23},
]

QUIET = ('FM.UI.closeModal(); const U = FM.UI.UI; U.lastFeed = FMA.S.feed.length ? FMA.S.feed[FMA.S.feed.length - 1].id : U.lastFeed;'
         'U.banners = []; FM.UI.hideBanner(); document.getElementById("feed").innerHTML = ""; document.getElementById("toast").classList.add("hidden"); document.getElementById("zone").style.opacity = 0;')

# 部品どうしの重なり（見えているものだけ）と、画面からのはみ出し
OVERLAP = '''(() => {
  const ids = ['topL', 'topR', 'lanTip', 'feed', 'hint', 'panel', 'toolbar', 'miniWrap', 'banner', 'gazeBar', 'toast', 'tip'];
  const R = [];
  for (const id of ids) {
    const e = document.getElementById(id);
    if (!e || e.classList.contains('hidden')) continue;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (id === 'feed' && !e.children.length) continue;
    R.push({ id, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom });
  }
  const out = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const a = R[i], b = R[j];
    if ((a.id === 'topR' && b.id === 'lanTip') || (a.id === 'lanTip' && b.id === 'topR')) continue;
    const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
    if (w > 2 && h > 2) out.push(a.id + '×' + b.id + ' ' + Math.round(w) + 'x' + Math.round(h));
  }
  const off = R.filter(r => r.x0 < -1 || r.y0 < -1 || r.x1 > innerWidth + 1 || r.y1 > innerHeight + 1).map(r => r.id + ' はみ出し');
  return out.concat(off);
})()'''

STATE = '''(() => { const S = FMA.S; const U = FM.UI.UI; const g = document.getElementById('gazeBar');
  return { speed: S.speed, gaze: U.gaze ? U.gaze.agent : null, tool: U.tool, sel: U.sel, hint: S.hint ? S.hint.id : null,
    gazeBar: g.classList.contains('hidden') ? '' : g.textContent, toast: document.getElementById('toast').classList.contains('hidden') ? '' : document.getElementById('toast').textContent,
    ui: getComputedStyle(document.documentElement).getPropertyValue('--ui').trim() }; })()'''


def run(p, out, vw, vh, ui, report):
    tag = '%dx%d' % (vw, vh) + ('' if ui == 1 else '_ui%s' % ui)
    b = p.chromium.launch(channel='msedge')
    ctx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)
    pg = ctx.new_page()
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
    pg.goto(URL); pg.wait_for_timeout(700)
    J = pg.evaluate
    J('localStorage.setItem("fumiato_gakemachi_beyond7_settings", JSON.stringify({vol:{bgm:0.5, sfx:0.7}, muted:true, ui:%s, wish:true}))' % ui)
    pg.goto(URL); pg.wait_for_timeout(700)
    rec = {'tag': tag, 'shots': []}

    def shoot(name, park=True, extra=None):
        if park: pg.mouse.move(vw - 40, vh - 40)   # 右下の地図の上に逃がす（建物や住民の説明が出ないように）
        pg.wait_for_timeout(150)
        pg.screenshot(path=os.path.join(out, tag + '_' + name + '.png'))
        ov = J(OVERLAP)
        r = {'shot': name, 'overlap': ov, 'state': J(STATE), 'err': J('FMA.err()')}
        if extra: r.update(extra)
        rec['shots'].append(r)
        print(tag, name, 'overlap:', ov or 'なし', '| err' if r['err'] else '')

    def drag(a, c, hold_shot=None):
        x0, y0 = J('FMA.cellScreen(%d, %d)' % a); x1, y1 = J('FMA.cellScreen(%d, %d)' % c)
        pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x1, y1, steps=12); pg.wait_for_timeout(250)
        if hold_shot: shoot(hold_shot, park=False)
        pg.mouse.up(); pg.wait_for_timeout(250)

    def tool_btn(name):
        loc = pg.locator('#tools .tool', has_text=name).first
        return loc

    if SCENES in ('early', 'all'):
        # 1 チュートリアル：ピコを案内している場面（はじめから → 最初のヒントを閉じる）
        J('FMA.newGame(20261220)'); pg.wait_for_timeout(600)
        pg.click('#hint .hok'); pg.wait_for_timeout(1800)
        pg.keyboard.press(' '); pg.wait_for_timeout(200)   # 一時停止（同じ絵で比べるため）
        shoot('01_tutorial_piko')
        # 2 ボビンの願いとチョークの絵
        J('FMA.select("bobbin")'); pg.wait_for_timeout(2600)
        shoot('02_bobbin_chalk')
        # 3 チョークの絵に沿って階段を引く（目線のまま、階段の道具で）
        pg.click('#cats button[data-cat="road"]'); tool_btn('階段').click(); pg.wait_for_timeout(300)
        drag((40, 98), (47, 91), hold_shot='03_stairs_drag')
        rec['esc'] = {'before': J(STATE)}
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        rec['esc']['after1'] = J(STATE)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        rec['esc']['after2'] = J(STATE)
        # 4 ピコの願いとチョークの絵
        J('FMA.select("piko")'); pg.wait_for_timeout(2600)
        shoot('04_piko_chalk')
        # 5 目線のまま道具にマウスを重ねる（建築費用の説明）
        pg.click('#cats button[data-cat="road"]'); pg.wait_for_timeout(150)
        bb = tool_btn('はしご').bounding_box()
        pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_timeout(300)
        shoot('05_tool_tip_gaze', park=False)
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        J('FM.UI.UI.sel = null; document.getElementById("panel").classList.add("hidden")')
        # 6 一時停止中に、上段のはしごだけを架ける（ピコの願い）
        # 小さい画面でも、はしごの上下が道具箱や上の帯にかからない倍率で見る
        J(QUIET); J('FMA.cam(57, 78, 1.2)'); pg.wait_for_timeout(900)
        pg.click('#cats button[data-cat="road"]'); tool_btn('はしご').click(); pg.wait_for_timeout(200)
        drag((57, 86), (57, 70))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        pb = {'built': J('FMA.S.w.structs.size'), 'pikoDoneWhilePaused': J('!!FMA.S.agents.find(a => a.id === "piko").dreamsDone.includes("piko_up")')}
        shoot('06_paused_build', extra={'paused': pb})
        pg.keyboard.press(' ')   # 再開
        J('FMA.sim(3)'); pg.wait_for_timeout(400)
        pb['pikoDoneAfterResume'] = J('!!FMA.S.agents.find(a => a.id === "piko").dreamsDone.includes("piko_up")')
        pg.keyboard.press(' '); pg.wait_for_timeout(150)
        rec['pausedBuild'] = pb
        # 7 夜市の灯の詳細と、住民の板を同時に
        J(QUIET)
        pg.click('#lanterns .lan[data-com="fire"]'); pg.wait_for_timeout(200)
        J('FMA.select("jorun")'); pg.wait_for_timeout(2400)
        shoot('07_lantern_panel')
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        if J('FM.UI.UI.lanPinned'): pg.keyboard.press('Escape')
        # 8 二人の願いが重なった場面：ひとつ目を選んだあと
        J('FMA.M.S.speed = 1')
        found = None
        for _ in range(80):
            found = J('(() => { const h = FM.Render.R.wishHits.find(h => h.ids.length >= 2); return h ? { x: (h.x0+h.x1)/2, y: (h.y0+h.y1)/2, ids: h.ids } : null; })()')
            if found: break
            d = J('''(() => { const L = FMA.S.agents.filter(a => !a.hidden && a.dream && !a.dream.done && !a.dream.muse);
              for (const a of L) for (const b of L) if (a !== b && Math.abs(a.x - b.x) < 14 && Math.abs(a.y - b.y) < 8) return { x: a.x / 16, y: a.y / 16 };
              return null; })()''')
            if d: J('FMA.cam(%f, %f, 2)' % (d['x'], d['y'] - 2)); pg.wait_for_timeout(200); continue
            J('FMA.sim(1.5)'); pg.wait_for_timeout(60)
        J('FMA.M.S.speed = 0')
        if found:
            J(QUIET); pg.wait_for_timeout(200)
            found = J('(() => { const h = FM.Render.R.wishHits.find(h => h.ids.length >= 2); return h ? { x: (h.x0+h.x1)/2, y: (h.y0+h.y1)/2, ids: h.ids } : null; })()')
        if found:
            pg.mouse.click(found['x'], found['y']); pg.wait_for_timeout(2400)
            shoot('08_cluster_first', extra={'cluster': found['ids']})
            nxt = pg.locator('#panel button[data-act="gnext"]')
            if nxt.count():
                nxt.first.click(); pg.wait_for_timeout(2400)
                shoot('08_cluster_next')
            pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        else:
            print(tag, '重なった願いが見つからなかった')
        # 9 画面の左端にいる住民の名前
        J(QUIET)
        J('''(() => { const a = FMA.S.agents.find(a => a.id === "piko"); const R = FM.Render.R; FMA.cam(a.x / 16, a.y / 16, 2);
              R.cam.x = a.x - 3 * R.dpr / R.zd; FM.UI.UI.glide = null; })()''')
        pg.wait_for_timeout(200)
        xy = J('FMA.agentScreen("piko")')
        pg.mouse.move(max(2, xy[0]), xy[1]); pg.wait_for_timeout(300)
        shoot('09_edge_name', park=False)
        # 10 セーブしてタイトルへ → つづきから（一時停止のままセーブ）
        pg.keyboard.press(' ')
        J('FMA.M.S.speed = 0; FM.UI.setSpeed(0); FM.Save.save(FMA.S); FMA.toTitle()'); pg.wait_for_timeout(500)
        pg.click('#btnCont'); pg.wait_for_timeout(700)
        shoot('10_resume')
        rec['resume'] = J(STATE)

    if SCENES in ('late', 'all'):
        J('FMA.newGame(7); FMA.skipHint();'); J('FMA.M.S.speed = 0'); J(QUIET)
        st = J('(plan) => { FMA.M.planK = 0; return FMA.runPlan(plan, 4, 21); }', PLAN)
        J(QUIET); J('FMA.M.S.speed = 0; FMA.cam(60, 62, 2)'); pg.wait_for_timeout(900); J(QUIET); pg.wait_for_timeout(100)
        shoot('11_night_town')
        # 夜の町で、灯の詳細と住民の板
        pg.click('#lanterns .lan[data-com="vine"]'); pg.wait_for_timeout(200)
        J('(() => { const a = FMA.S.agents.find(a => !a.hidden && a.com === "fire"); if (a) FMA.select(a.id); })()'); pg.wait_for_timeout(2400)
        shoot('12_night_lantern_panel')
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        if J('FM.UI.UI.lanPinned'): pg.keyboard.press('Escape')
        st = J('(plan) => FMA.runPlan(plan, 14, 0, "ending")', PLAN)
        print(tag, 'ending', st)
        J(QUIET)
        # エンディングの演出を早送りして、思い出帳まで
        for _ in range(40):
            J('FMA.step(60, 1/30)')
            if J('!document.getElementById("modal").classList.contains("hidden")'): break
        pg.wait_for_timeout(500)
        eb = J('''(() => { const b = document.getElementById("eCont"); if (!b) return null; const r = b.getBoundingClientRect(); const m = document.querySelector("#modal .mbox").getBoundingClientRect();
                   return { btnTop: Math.round(r.top), btnBottom: Math.round(r.bottom), boxTop: Math.round(m.top), boxBottom: Math.round(m.bottom), visible: r.top >= m.top && r.bottom <= m.bottom + 1 && r.bottom <= innerHeight, books: document.querySelectorAll("#modal .be").length }; })()''')
        shoot('13_ending_book', extra={'endingBtn': eb})
        rec['ending'] = eb
        if eb:
            pg.click('#eCont'); pg.wait_for_timeout(600)
            rec['afterEnding'] = J('({ state: FMA.M.state, cine: document.body.classList.contains("cine"), modal: !document.getElementById("modal").classList.contains("hidden") })')
    rec['logs'] = logs
    report.append(rec)
    b.close()


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    sizes = sys.argv[2:] or ['1363x936']
    report = []
    with sync_playwright() as p:
        for s in sizes:
            ui = 1
            if '@' in s: s, u = s.split('@'); ui = float(u)
            vw, vh = map(int, s.split('x'))
            run(p, out, vw, vh, ui, report)
    with open(os.path.join(out, 'report.json'), 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
