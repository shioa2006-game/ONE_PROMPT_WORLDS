# セーブの互換性の確認（v0.2.1 の検証用）
# 前の版（v0.1.0・v0.2.0）で作ったセーブと設定を、いまの版で読みこめるかを確かめる。クリア前とクリア後の両方。
# 原作 game49 のセーブと設定が書きかわらないことも確かめる。
# 毎回まっさらな一時プロファイルのブラウザで行うので、ふだん遊んでいるセーブには触れない。
# 使い方:
#   git archive 8a5fe17 beyond7 | tar -x -C 作業用フォルダ/v010    （v0.1.0 を取り出す。v0.2.0 は d22e687）
#   python tools/compat_v021.py 作業用フォルダ/v010/beyond7 作業用フォルダ/v020/beyond7
import json, os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
REPO = os.path.dirname(HERE)
NOW = 'file:///' + HERE + '/index.html'
G49 = 'file:///' + REPO + '/game49/index.html'
SAVE = 'fumiato_gakemachi_beyond7_save_v1'
SETK = 'fumiato_gakemachi_beyond7_settings'
RESULTS = []


def ok(cond, msg):
    RESULTS.append((bool(cond), msg))
    print(('OK  ' if cond else 'NG  ') + msg, flush=True)


SNAP = '''(() => { const S = FMA.S; return { day: FM.Sim.dayOf(S), res: S.res, pop: S.agents.length, structs: S.w.structs.size,
  dreams: S.agents.reduce((n, a) => n + a.dreamsDone.length, 0), lit: Object.values(S.lantern).filter(L => L.lit).length,
  ending: !!S.flags.ending, endingShown: !!S.flags.endingShown, market: S.market.state }; })()'''


def case(p, old, after_ending):
    old_url = 'file:///' + old.replace('\\', '/') + '/index.html'
    b = p.chromium.launch(channel='msedge')
    ctx = b.new_context(viewport={'width': 1280, 'height': 720})
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    J = pg.evaluate
    # 原作のセーブと設定（書きかわらないことを確かめるための目印）
    pg.goto(G49); pg.wait_for_timeout(800)
    J("FMA.newGame(3); FMA.skipHint(); FMA.sim(120); FM.Save.save(FMA.S); localStorage.setItem('fumiato_gakemachi_settings', JSON.stringify({vol:{bgm:0.11,sfx:0.22},muted:true}))")
    # 前の版で遊んでセーブ
    pg.goto(old_url); pg.wait_for_timeout(900)
    ver = J('FM.D.VERSION')
    tag = 'v%s %s' % (ver, 'クリア後' if after_ending else 'クリア前')
    J("localStorage.setItem('%s', JSON.stringify({vol:{bgm:0.31,sfx:0.42}, muted:true, ui:1.15, wish:false}))" % SETK)
    pg.goto(old_url); pg.wait_for_timeout(900)
    g49 = J("[localStorage.getItem('fumiato_gakemachi_save_v1'), localStorage.getItem('fumiato_gakemachi_settings')]")
    J('FMA.newGame(7); FMA.skipHint();')
    if after_ending:
        plan = [
            {'kind': 'stairs', 'x0': 30, 'y0': 98, 'x1': 57, 'y1': 71}, {'kind': 'building', 'type': 'altar', 'x': 63, 'y': 55},
            {'kind': 'stairs', 'x0': 66, 'y0': 56, 'x1': 62, 'y1': 52}, {'kind': 'stairs', 'x0': 63, 'y0': 51, 'x1': 67, 'y1': 47},
            {'kind': 'building', 'type': 'forge', 'x': 70, 'y': 44}, {'kind': 'building', 'type': 'market', 'x': 41, 'y': 97},
            {'kind': 'stairs', 'x0': 61, 'y0': 70, 'x1': 48, 'y1': 57}, {'kind': 'plat', 'x0': 48, 'y0': 56, 'x1': 61, 'y1': 56},
            {'kind': 'stairs', 'x0': 68, 'y0': 46, 'x1': 62, 'y1': 40}, {'kind': 'stairs', 'x0': 62, 'y0': 39, 'x1': 75, 'y1': 26},
            {'kind': 'building', 'type': 'loom', 'x': 110, 'y': 23}, {'kind': 'building', 'type': 'bench', 'x': 77, 'y': 25},
            {'kind': 'building', 'type': 'house', 'x': 116, 'y': 23},
        ]
        J('(plan) => { FMA.M.planK = 0; return FMA.runPlan(plan, 14, 0, "ending"); }', plan)
        for _ in range(40):
            J('FMA.step(60, 1/30)')
            if J('!document.getElementById("modal").classList.contains("hidden")'): break
        pg.click('#eCont'); pg.wait_for_timeout(300)
        J('FMA.sim(30)')
    else:
        J('FMA.sim(300)')
        J("FMA.build({kind: 'ladder', x0: 57, y0: 86, x1: 57, y1: 70})")
        J('FMA.sim(60)')
    J('FM.Save.save(FMA.S)')
    before = J(SNAP)
    raw = J("localStorage.getItem('%s')" % SAVE)
    ok(raw and len(raw) > 1000, '%s のセーブを作った（%d 文字・%s）' % (tag, len(raw or ''), json.dumps(before, ensure_ascii=False)))
    # いまの版で開く
    pg.goto(NOW); pg.wait_for_timeout(900)
    info = J("document.getElementById('contInfo').textContent")
    ok(not J("document.getElementById('btnCont').disabled"), '%s：タイトルの「つづきから」が押せる（%s）' % (tag, info))
    if after_ending: ok('夜市のあと' in info, '%s：タイトルに「夜市のあと」と出る' % tag)
    st = J("({ bgm: FM.Audio.A.vol.bgm, sfx: FM.Audio.A.vol.sfx, muted: FM.Audio.A.muted, ui: FM.UI.UI.uiScale, wish: FM.UI.UI.wishOn })")
    want_ui = 1.15 if ver != '0.1.0' else st['ui']
    ok(abs(st['bgm'] - 0.31) < 1e-6 and abs(st['sfx'] - 0.42) < 1e-6 and st['muted'] and st['ui'] == want_ui and st['wish'] is False,
       '%s：設定が引きつがれる（%s）' % (tag, json.dumps(st)))
    pg.click('#btnCont'); pg.wait_for_timeout(800)
    now = J(SNAP)
    same = all(now[k] == before[k] for k in ('day', 'res', 'pop', 'structs', 'dreams', 'lit', 'ending', 'endingShown'))
    ok(same, '%s：町の状態がそのまま読みこめる（%s）' % (tag, json.dumps(now, ensure_ascii=False)))
    ok(not J("document.body.classList.contains('cine')") and J("document.getElementById('modal').classList.contains('hidden')"),
       '%s：エンディングの演出や窓に閉じこめられず、そのまま遊べる' % tag)
    toast = J("document.getElementById('toast').textContent")
    ok('再開しました' in toast and '速さ' in toast, '%s：再開の案内：%s' % (tag, toast.replace('\n', ' ')))
    # 時間を進め、建ててみる
    t0 = J('FMA.S.time'); pg.wait_for_timeout(2500); t1 = J('FMA.S.time')
    built = J("FMA.S.res = Math.max(FMA.S.res, 50); FMA.build({kind: 'ladder', x0: 20, y0: 97, x1: 20, y1: 94}) || FMA.build({kind: 'ladder', x0: 96, y0: 60, x1: 96, y1: 56})")
    J('FMA.sim(30)')
    ok(t1 > t0 and J('FMA.err()') is None and not errs, '%s：読みこんだあと時間が進み、エラーがない（%.3f → %.3f）%s' % (tag, t0, t1, errs[:2]))
    ok(J("FMA.S.w.structs.size") >= now['structs'], '%s：読みこんだ町に建てられる（建てた：%s）' % (tag, built))
    J('FM.Save.save(FMA.S)')
    ok(json.loads(J("localStorage.getItem('%s')" % SAVE)).get('ver') == J('FM.D.VERSION'), '%s：いまの版でセーブしなおせる' % tag)
    g49b = J("[localStorage.getItem('fumiato_gakemachi_save_v1'), localStorage.getItem('fumiato_gakemachi_settings')]")
    ok(g49b == g49, '%s：原作 game49 のセーブと設定は書きかわっていない' % tag)
    b.close()


def main():
    olds = sys.argv[1:]
    with sync_playwright() as p:
        for old in olds:
            case(p, old, False)
            case(p, old, True)
    ng = [m for c, m in RESULTS if not c]
    print('NG %d 件' % len(ng) if ng else 'すべて OK')
    sys.exit(1 if ng else 0)


if __name__ == '__main__':
    main()
