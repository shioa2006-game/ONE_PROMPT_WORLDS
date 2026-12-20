# v0.2.0 の画面確認（検証用）
# 画面サイズごとに、開始・願いのアイコン・願いの板・建てるとき・願いが叶った瞬間・発展した町・夜・夜市を撮り、
# 画面の部品どうしの重なりを数値でも確かめる。
# 使い方: python tools/shots_v020.py OUTDIR [幅x高さ ...]   例: python tools/shots_v020.py out 1366x768 1920x1080
#   環境変数 UI=1.15 などで「表示の大きさ」を変えて撮れる
import json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'

# 通しプレイ（tools/playthrough.py）と同じ計画。最初の階段は画面の操作で架ける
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

QUIET = ('FM.UI.closeModal(); FMA.S.hint = null; const U = FM.UI.UI; U.lastFeed = FMA.S.feed.length ? FMA.S.feed[FMA.S.feed.length - 1].id : U.lastFeed;'
         'U.banners = []; FM.UI.hideBanner(); document.getElementById("feed").innerHTML = ""; document.getElementById("toast").classList.add("hidden"); document.getElementById("zone").style.opacity = 0;')

# 部品どうしの重なり（見えているものだけ）
OVERLAP = '''(() => {
  const ids = ['topL', 'lanBox', 'topR', 'feed', 'hint', 'panel', 'toolbar', 'miniWrap', 'banner', 'gazeBar', 'toast', 'tip'];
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
    const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
    if (w > 2 && h > 2) out.push(a.id + '×' + b.id + ' ' + Math.round(w) + 'x' + Math.round(h));
  }
  const off = R.filter(r => r.x0 < -1 || r.y0 < -1 || r.x1 > innerWidth + 1 || r.y1 > innerHeight + 1).map(r => r.id + ' はみ出し');
  return out.concat(off);
})()'''

# 願いのある住民がいちばん集まっている所（マス）
DENSE = '''(() => {
  const L = FMA.S.agents.filter(a => !a.hidden && a.dream && !a.dream.done && !a.dream.muse);
  let best = null;
  for (const a of L) {
    const n = L.filter(b => Math.abs(b.x - a.x) < 160 && Math.abs(b.y - a.y) < 64).length;
    if (!best || n > best.n) best = { n, x: a.x / 16, y: a.y / 16 };
  }
  return best;
})()'''

def shoot(pg, out, tag, name, report, park=True):
    if park: pg.mouse.move(60, 30)   # マウスを左上の日付の上に置き、建物の説明が出ないようにする
    pg.wait_for_timeout(120)
    pg.screenshot(path=os.path.join(out, tag + '_' + name + '.png'))
    ov = pg.evaluate(OVERLAP)
    report.append({'shot': tag + '_' + name, 'overlap': ov, 'err': pg.evaluate('FMA.err()')})
    print(tag, name, 'overlap:', ov or 'なし')

def run(p, out, vw, vh, ui, report):
    tag = '%dx%d' % (vw, vh) + ('' if ui == 1 else '_ui%s' % ui)
    b = p.chromium.launch(channel='msedge')
    ctx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)
    pg = ctx.new_page()
    logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    J = pg.evaluate
    if ui != 1:
        J('localStorage.setItem("fumiato_gakemachi_beyond7_settings", JSON.stringify({vol:{bgm:0.5, sfx:0.7}, muted:true, ui:%s, wish:true}))' % ui)
        pg.goto(URL); pg.wait_for_timeout(800)
    J('FMA.newGame(7); FMA.skipHint(); FMA.sim(40); FMA.M.S.speed = 0;')
    J(QUIET)
    # 1 開始直後の浜（願いのアイコン）
    J('FMA.cam(40, 95, 2)'); pg.wait_for_timeout(700)
    shoot(pg, out, tag, '01_start', report)
    # 2 アイコンにマウスを重ねる → 説明
    h = J('(() => { const h = FM.Render.R.wishHits[0]; return h ? [(h.x0+h.x1)/2, (h.y0+h.y1)/2] : null; })()')
    if h:
        pg.mouse.move(h[0], h[1]); pg.wait_for_timeout(400)
        shoot(pg, out, tag, '02_wish_hover', report, park=False)
        # 3 クリック → 目線と願いの板
        pg.mouse.click(h[0], h[1]); pg.wait_for_timeout(1600)
        shoot(pg, out, tag, '03_wish_panel', report)
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # 4 資材の内訳
    r = J('(() => { const r = document.getElementById("resBox").getBoundingClientRect(); return [r.left + 20, r.top + 10]; })()')
    pg.mouse.move(r[0], r[1]); pg.wait_for_timeout(400)
    shoot(pg, out, tag, '04_res_tip', report, park=False)
    pg.mouse.move(vw / 2, vh / 2)
    # 5 建てるとき（階段を選んで引きはじめ：途中の形と資材）
    J('FMA.cam(42, 91, 2)'); pg.wait_for_timeout(300)
    J('FM.UI.selectTool("stairs")')
    a = J('FMA.cellScreen(30, 98)'); c = J('FMA.cellScreen(41, 87)')
    pg.mouse.move(a[0], a[1]); pg.mouse.down(); pg.mouse.move(c[0], c[1], steps=10); pg.wait_for_timeout(300)
    shoot(pg, out, tag, '05_build_drag', report, park=False)
    pg.keyboard.press('Escape'); pg.mouse.up(); pg.wait_for_timeout(200)
    J('FM.UI.selectTool(null)')
    print('stairs', J('FMA.build({kind: "stairs", x0: 30, y0: 98, x1: 57, y1: 71})'))
    # 6 願いが叶った瞬間（ピコの願い：坑道の入口へ）
    J('FMA.M.S.speed = 1;')
    for _ in range(40):
        J('FMA.sim(0.5)')
        if J('FMA.S.agents.find(a => a.id === "piko").dreamsDone.includes("piko_up")'): break
    J('FMA.M.S.speed = 0;')
    pos = J('(() => { const a = FMA.S.agents.find(a => a.id === "piko"); return [a.x / 16, a.y / 16]; })()')
    J('FMA.cam(%f, %f, 2)' % (pos[0], pos[1] - 2)); pg.wait_for_timeout(900)
    shoot(pg, out, tag, '06_wish_granted', report)
    # 7 発展した町（数日すすめる）
    J('(plan) => { FMA.M.planK = 1; return FMA.runPlan(plan, 4, 9); }', PLAN)
    J(QUIET); J('FMA.M.S.speed = 0; FMA.cam(60, 62, 2)'); pg.wait_for_timeout(900); J(QUIET); pg.wait_for_timeout(100)
    shoot(pg, out, tag, '07_town', report)
    # 8 人の集まる所（アイコンの束）
    for _ in range(30):
        d = J(DENSE)
        if d and d['n'] >= 4: break
        J('FMA.sim(2)')
    print('crowd', d)
    J(QUIET); J('FMA.cam(%f, %f, 2)' % (d['x'], d['y'] - 1)); pg.wait_for_timeout(700)
    shoot(pg, out, tag, '08_crowd', report)
    # 9 夜
    J('(() => { const S = FMA.S; const d = Math.floor(S.time / 24); let t = d * 24 + 21; if (t < S.time) t += 24; while (S.time < t) FM.Sim.tick(S, 0.1); })()')
    J(QUIET); J('FMA.cam(56, 60, 2)'); pg.wait_for_timeout(900); J(QUIET); pg.wait_for_timeout(100)
    shoot(pg, out, tag, '09_night', report)
    # 10 夜市
    st = J('(plan) => FMA.runPlan(plan, 12, 0, "market")', PLAN)
    print('market', st)
    if st.get('market') == 'on':
        J('(() => { const S = FMA.S; let t = S.time + 1.5; while (S.time < t) FM.Sim.tick(S, 0.1); })()')
        J(QUIET); J('FMA.cam(80, 24, 2)'); pg.wait_for_timeout(1200)
        shoot(pg, out, tag, '10_market', report)
    report.append({'tag': tag, 'state': J('FMA.state()')['day'], 'logs': logs})
    b.close()

def main():
    out = sys.argv[1]
    sizes = sys.argv[2:] or ['1366x768', '1536x864', '1920x1080']
    ui = float(os.environ.get('UI', '1'))
    if ui == int(ui): ui = int(ui)
    os.makedirs(out, exist_ok=True)
    report = []
    with sync_playwright() as p:
        for s in sizes:
            vw, vh = map(int, s.split('x'))
            run(p, out, vw, vh, ui, report)
    json.dump(report, open(os.path.join(out, 'report_%s.json' % ui), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for r in report:
        if r.get('logs'): print('LOGS', r['tag'], r['logs'][:5])
        if r.get('err'): print('ERR', r['shot'], r['err'][:300])

if __name__ == '__main__':
    main()
