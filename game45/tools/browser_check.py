# ブラウザでの確認（Playwright ＋ Microsoft Edge、file:// で開く）
#   python tools/browser_check.py            … 通しプレイと機能確認の両方
#   python tools/browser_check.py play       … タイトルから結末まで、マウス操作だけで全12階を通す
#   python tools/browser_check.py check      … 負け・一手戻す・やり直し・途中再開・キーボード・各画面・保存
# 通しプレイの手順は tools/solutions.js（全探索の最短解）から取るので、これは「作り手の知識での入力経路の確認」であり、
# 初めて遊ぶ人の体験の代わりにはならない。スクリーンショットは一時フォルダ（実行時に表示）へ保存する。
# 注意：localStorage の ittedorobo45_v1 を消して使う（このブラウザ実行の中だけの保存なので、普段のブラウザには影響しない）。
import json, os, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()
OUT = Path(tempfile.gettempdir()) / 'ittedorobo45_check'
OUT.mkdir(exist_ok=True)
KEY = 'ittedorobo45_v1'
DX = [0, 1, 0, -1]; DY = [-1, 0, 1, 0]
results = []


def check(name, cond, info=''):
    results.append(('OK  ' if cond else 'NG  ') + name + ('' if cond else '  ' + str(info)))


def js(pg, code):
    return pg.evaluate(code)


def wait_mode(pg, modes, timeout=20):
    t0 = time.time()
    while time.time() - t0 < timeout:
        m = js(pg, "ITTE.app.mode")
        if m in modes:
            return m
        pg.wait_for_timeout(80)
    return js(pg, "ITTE.app.mode")


def unit_point(pg, uid):
    return js(pg, f"(() => {{ const u = ITTE.Rules.byId(ITTE.app.S, {uid}); const f = ITTE.View.footC(u.x, u.y); return [f.x, f.y - 40 * f.s]; }})()")


def dir_point(pg, d):
    return js(pg, f"(() => {{ const t = ITTE.Rules.thiefOf(ITTE.app.S); const p = ITTE.View.proj(t.x + 0.5 + {DX[d]}, t.y + 0.5 + {DY[d]}); return [p.x, p.y]; }})()")


def cell_point(pg, x, y):
    return js(pg, f"(() => {{ const p = ITTE.View.cellC({x}, {y}); return [p.x, p.y - 15]; }})()")


def state(pg):
    return js(pg, "({fid: ITTE.app.fid, turn: ITTE.app.S.turn, mode: ITTE.app.mode, scene: ITTE.app.scene, hp: ITTE.Rules.thiefOf(ITTE.app.S).hp, msg: document.getElementById('msgText').innerText})")


def do_action(pg, a):
    """画面上の位置をマウスでクリックして、1手を指す（盗む・移動・見送り）"""
    if a['type'] == 'wait':
        pg.locator('#btnWait').click()
        return
    if a['type'] == 'move':
        th = js(pg, "(() => { const t = ITTE.Rules.thiefOf(ITTE.app.S); return [t.x, t.y]; })()")
        x, y = cell_point(pg, th[0] + DX[a['dir']], th[1] + DY[a['dir']])
        pg.mouse.move(x, y); pg.wait_for_timeout(120)
        pg.mouse.click(x, y)
        return
    x, y = unit_point(pg, a['target'])
    pg.mouse.move(x, y); pg.wait_for_timeout(100)
    pg.mouse.click(x, y); pg.wait_for_timeout(120)
    x2, y2 = dir_point(pg, a['dir'])
    pg.mouse.move(x2, y2); pg.wait_for_timeout(150)
    pg.mouse.click(x2, y2)


def new_page(p):
    b = p.chromium.launch(channel='msedge', headless=True)
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []
    pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.goto(URL)
    return b, pg, errs


def playthrough(p):
    sol = json.loads(subprocess.run(['node', str(ROOT / 'tools' / 'solutions.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout.lstrip('\ufeff'))
    b, pg, errs = new_page(p)
    js(pg, f"localStorage.removeItem('{KEY}')")
    pg.reload(); pg.wait_for_timeout(600)
    pg.get_by_text('はじめる').click()
    for i in range(8):
        pg.wait_for_timeout(300)
        if js(pg, "ITTE.app.scene") == 'play':
            break
        pg.mouse.click(640, 560)
    tracks = {}
    for fid in range(1, 13):
        pg.wait_for_timeout(900)
        for i in range(12):
            if js(pg, "!!ITTE.app.talk"):
                pg.locator('.talk').click(position={'x': 300, 'y': 60}); pg.wait_for_timeout(150)
            elif js(pg, "ITTE.app.mode") == 'idle':
                break
            else:
                pg.wait_for_timeout(300)
        tracks[fid] = js(pg, "ITTE.Audio.track")
        for a in sol[str(fid)]['acts']:
            do_action(pg, a)
            wait_mode(pg, ['idle', 'clear', 'lose'])
        m = wait_mode(pg, ['clear', 'lose'], 12)
        st = state(pg)
        check(f'第{fid}刻を最短解（{sol[str(fid)]["label"]}）でクリア', m == 'clear' and st['turn'] == sol[str(fid)]['turns'], st)
        pg.screenshot(path=str(OUT / f'play_f{fid:02d}_clear.png'))
        if m != 'clear':
            break
        pg.wait_for_timeout(700)
        pg.get_by_text('次の刻へ' if fid < 12 else '時計を動かす').click()
    pg.wait_for_timeout(11000)
    for i in range(4):
        pg.mouse.click(640, 400); pg.wait_for_timeout(700)
    pg.wait_for_timeout(600)
    pg.screenshot(path=str(OUT / 'play_ending.png'))
    sv = js(pg, f"JSON.parse(localStorage.getItem('{KEY}'))")
    check('結末まで到達し、12刻すべてが記録される', len(sv['cleared']) == 12 and sv['ending'] is True and pg.get_by_text('おしまい').count() == 1, sv['cleared'])
    check('結末の集計に題名', 'からくり時計塔の十二刻' in pg.locator('.summary .ttl').inner_text())
    end_track = js(pg, "ITTE.Audio.track")
    check('曲が切り替わる（第一〜六刻・第七〜十一刻・第十二刻・結末）',
          all(tracks[f] == 'tower' for f in range(1, 7)) and all(tracks[f] == 'deep' for f in range(7, 12)) and tracks[12] == 'boss' and end_track == 'dawn',
          (tracks, end_track))
    check('音の再生（AudioContext）が動いている', js(pg, "ITTE.Audio.ctx && ITTE.Audio.ctx.state") == 'running', js(pg, "ITTE.Audio.ctx && ITTE.Audio.ctx.state"))
    check('通しプレイ中のエラーなし', not errs, errs)
    b.close()


def functional(p):
    seen = {str(i): True for i in range(1, 13)}
    save6 = {'v': 1, 'cleared': {str(i): True for i in range(1, 7)}, 'rec': {}, 'cur': None, 'seen': seen,
             'set': {'mute': False, 'vol': 0.8, 'speed': 1}, 'ending': False, 'story': True, 'stats': {'turns': 0, 'undos': 0, 'retries': 0}}
    b, pg, errs = new_page(p)
    js(pg, f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(save6))})")
    pg.reload(); pg.wait_for_timeout(700)
    check('タイトルに「つづきから」', pg.get_by_text('つづきから').count() == 1)
    check('タイトルに「刻の文字盤」', pg.get_by_text('刻の文字盤').count() == 1)
    check('HTML の title とタイトル画面にサブタイトル',
          pg.title() == '一手泥棒 ― からくり時計塔の十二刻 ―' and pg.locator('#title .sub').inner_text() == '― からくり時計塔の十二刻 ―',
          (pg.title(), pg.locator('#title .sub').inner_text()))
    # 文字盤から第七刻 → 見送り続けて負ける → 一手戻す → やり直す
    pg.get_by_text('刻の文字盤').click(); pg.wait_for_timeout(500)
    check('未解放の刻は押せない', pg.locator('.hbtn').nth(7).is_disabled() and not pg.locator('.hbtn').nth(6).is_disabled())
    pg.locator('.hbtn').nth(6).click(); pg.wait_for_timeout(2700)
    check('文字盤から第七刻', state(pg)['fid'] == 7, state(pg))
    for i in range(6):
        if js(pg, "ITTE.app.mode") != 'idle':
            break
        pg.locator('#btnWait').click()
        wait_mode(pg, ['idle', 'lose', 'clear'])
        if i == 0:
            check('手番後の要約が吹き出しに出る', len(state(pg)['msg']) > 3, state(pg))
    m = wait_mode(pg, ['lose'])
    pg.wait_for_timeout(900)
    pg.screenshot(path=str(OUT / 'check_lose.png'))
    check('見送り続けると負ける', m == 'lose', state(pg))
    t_lose = state(pg)['turn']
    pg.locator('#ov').get_by_text('一手戻す').first.click(); pg.wait_for_timeout(300)
    s = state(pg)
    check('負けの画面から一手戻す', s['mode'] == 'idle' and s['turn'] == t_lose - 1 and js(pg, "ITTE.app.S.status") == 'play', s)
    pg.keyboard.press('r'); pg.wait_for_timeout(300)
    s = state(pg)
    check('R でやり直し', s['turn'] == 0 and s['hp'] == 3, s)
    # 第五刻で1手 → 再読み込み → つづきから
    pg.evaluate("ITTE.debug.start(5)"); pg.wait_for_timeout(2700)
    do_action(pg, {'type': 'steal', 'target': js(pg, "ITTE.Rules.enemies(ITTE.app.S).find(u => u.o === 1).id"), 'dir': 1})
    wait_mode(pg, ['idle'])
    s1 = state(pg)
    pg.reload(); pg.wait_for_timeout(700)
    pg.get_by_text('つづきから').click(); pg.wait_for_timeout(2800)
    s2 = state(pg)
    check('再読み込みのあと、同じ階の同じ手番から再開', s2['fid'] == 5 and s2['turn'] == 1 and s1['turn'] == 1 and s2['hp'] == s1['hp'], (s1, s2))
    check('再開後も一手戻せる', not js(pg, "document.getElementById('btnUndo').disabled"))
    pg.keyboard.press('z'); pg.wait_for_timeout(200)
    check('Z で一手戻す', state(pg)['turn'] == 0, state(pg))
    # 第六刻：怪盗が最上段にいるとき、頭の上に出る「上」の金の矢印で向きを決められる
    pg.evaluate("ITTE.debug.start(6)"); pg.wait_for_timeout(2700)
    gid = js(pg, "ITTE.Rules.enemies(ITTE.app.S).find(u => u.o === 2).id")
    x, y = unit_point(pg, gid); pg.mouse.move(x, y); pg.mouse.click(x, y); pg.wait_for_timeout(150)
    check('えらんだ敵の行動順の札に「盗む」の印と「技を出せない」',
          js(pg, f"document.querySelector('.card[data-id=\"{gid}\"]').classList.contains('robbed') && document.querySelector('.card[data-id=\"{gid}\"]').innerText.includes('技を出せない')"))
    ax, ay = js(pg, "(() => { const t = ITTE.Rules.thiefOf(ITTE.app.S); const f = ITTE.View.footC(t.x, t.y); const p = ITTE.View.proj(t.x + 0.5, t.y - 0.5); return [p.x, Math.min(p.y, f.y - ITTE.View.headH(t) * f.s * 0.9 - 34)]; })()")
    pg.mouse.move(ax, ay); pg.wait_for_timeout(200)
    check('頭の上の金の矢印で上向きの見通し', js(pg, "ITTE.app.pv && ITTE.app.pv.a.dir") == 0, js(pg, "ITTE.app.pv && ITTE.app.pv.a"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    # 第一刻：怪盗の手で倒れる敵の札・早送りの案内・勲章の説明・次の階の吹き出し
    pg.evaluate("ITTE.debug.start(1)"); pg.wait_for_timeout(2700)
    cap = js(pg, "ITTE.Rules.enemies(ITTE.app.S).find(u => u.o === 2).id")
    sh = js(pg, "ITTE.Rules.enemies(ITTE.app.S).find(u => u.o === 1).id")
    x, y = unit_point(pg, cap); pg.mouse.move(x, y); pg.mouse.click(x, y); pg.wait_for_timeout(150)
    x2, y2 = dir_point(pg, 2); pg.mouse.move(x2, y2); pg.wait_for_timeout(200)
    check('見通しで、怪盗の手で倒れる敵の札が「倒れ、動かない」になる',
          js(pg, f"document.querySelector('.card[data-id=\"{sh}\"]').classList.contains('gone') && document.querySelector('.card[data-id=\"{sh}\"]').innerText.includes('動かない')")
          and '怪盗の手のあと' in js(pg, "document.getElementById('tlNote').textContent"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    # 第四刻：何もえらんでいないとき、頭の上の移動の矢印（その上半分）を指すと上へ移動の見通し
    pg.evaluate("ITTE.debug.start(4)"); pg.wait_for_timeout(2700)
    ux, uy = js(pg, "(() => { const t = ITTE.Rules.thiefOf(ITTE.app.S); const f = ITTE.View.footC(t.x, t.y); const p = ITTE.View.proj(t.x + 0.5, t.y - 0.5); return [p.x, Math.min(p.y, f.y - ITTE.View.headH(t) * f.s * 0.9 - 34)]; })()")
    pg.mouse.move(ux, uy - 9); pg.wait_for_timeout(200)
    a = js(pg, "ITTE.app.pv && ITTE.app.pv.a")
    check('頭の上の移動の矢印（上半分）で、上へ移動の見通し', bool(a) and a.get('type') == 'move' and a.get('dir') == 0, a)
    pg.mouse.move(5, 300); pg.wait_for_timeout(100)
    pg.evaluate("ITTE.debug.start(1)"); pg.wait_for_timeout(2700)
    # 移動の見通しを出してから、マウスを盤の外（下の吹き出し）へ出すと、見通しが消える
    th = js(pg, "(() => { const t = ITTE.Rules.thiefOf(ITTE.app.S); return [t.x, t.y]; })()")
    mx, my = cell_point(pg, th[0] - 1, th[1]); pg.mouse.move(mx, my); pg.wait_for_timeout(150)
    had = js(pg, "!!ITTE.app.pv")
    pg.mouse.move(640, 676); pg.wait_for_timeout(150)
    check('マウスが盤の外へ出ると、移動の見通しが消える', had and js(pg, "ITTE.app.pv") is None, (had, js(pg, "ITTE.app.pv && ITTE.app.pv.a")))
    # 演出中にマウスが左の板（ボタン）の上へ移っても、演出のあとに古い位置の見通しが出ない
    pg.evaluate("ITTE.debug.start(3)"); pg.wait_for_timeout(2700)
    th = js(pg, "(() => { const t = ITTE.Rules.thiefOf(ITTE.app.S); return [t.x, t.y]; })()")
    free = js(pg, "(() => { const S = ITTE.app.S, R = ITTE.Rules, t = R.thiefOf(S); for (let d = 0; d < 4; d++) if (R.isFree(S, t.x + R.DX[d], t.y + R.DY[d])) return [t.x + R.DX[d], t.y + R.DY[d]]; return null; })()")
    mx, my = cell_point(pg, free[0], free[1]); pg.mouse.move(mx, my); pg.wait_for_timeout(150)
    pg.locator('#btnWait').click(); pg.wait_for_timeout(100)
    wait_mode(pg, ['idle', 'lose', 'clear']); pg.wait_for_timeout(200)
    check('演出のあと、盤の外にあるマウスの古い位置で見通しが出ない', js(pg, "ITTE.app.pv") is None, js(pg, "ITTE.app.pv && ITTE.app.pv.a"))
    pg.evaluate("ITTE.debug.start(1)"); pg.wait_for_timeout(2700)
    do_action(pg, {'type': 'steal', 'target': sh, 'dir': 1})
    pg.wait_for_timeout(250)
    check('演出中の吹き出しに早送りと速さの案内', '早送り' in state(pg)['msg'] and 'F：演出の速さ' in state(pg)['msg'], state(pg))
    wait_mode(pg, ['clear'], 12); pg.wait_for_timeout(700)
    check('クリア画面に勲章の説明', pg.locator('#ov .mnote').count() == 1 and '消えない' in pg.locator('#ov .mnote').inner_text())
    check('クリア画面の吹き出しは手番の要約（演出中の案内が残らない）', '早送り' not in state(pg)['msg'] and 'ダメージ' in state(pg)['msg'], state(pg))
    sp0 = js(pg, f"JSON.parse(localStorage.getItem('{KEY}')).set.speed")
    pg.keyboard.press('f'); pg.wait_for_timeout(100)
    sp1 = js(pg, f"JSON.parse(localStorage.getItem('{KEY}')).set.speed")
    pg.keyboard.press('f'); pg.keyboard.press('f'); pg.wait_for_timeout(100)
    sp3 = js(pg, f"JSON.parse(localStorage.getItem('{KEY}')).set.speed")
    check('クリア画面でも F で演出の速さが3段で切り替わる', sp0 == 1 and sp1 == 0.55 and sp3 == 1, (sp0, sp1, sp3))
    pg.get_by_text('次の刻へ').click(); pg.wait_for_timeout(2900)
    s = state(pg)
    check('次の階の始めに、前の階の結果が残らない', s['fid'] == 2 and 'ダメージ' not in s['msg'] and '倒れた' not in s['msg'], s)
    # キーボードだけで第九刻
    pg.evaluate("ITTE.debug.start(9)"); pg.wait_for_timeout(2700)
    pg.keyboard.press('4'); pg.wait_for_timeout(150)
    check('数字キーで敵をえらぶ', js(pg, "ITTE.app.sel") is not None)
    pg.keyboard.press('ArrowDown'); pg.wait_for_timeout(200)
    check('矢印キーで見通しが出る', js(pg, "!!ITTE.app.pv"))
    pg.keyboard.press('ArrowDown')
    m = wait_mode(pg, ['clear'], 10)
    check('同じ矢印で決定して勝つ', m == 'clear', state(pg))
    pg.wait_for_timeout(600)
    pg.keyboard.press('z'); pg.wait_for_timeout(300)
    check('クリア画面から Z で一手戻す', state(pg)['mode'] == 'idle' and state(pg)['turn'] == 0, state(pg))
    pg.keyboard.press('h'); pg.wait_for_timeout(200)
    check('H でヒント', 'ヒント' in state(pg)['msg'], state(pg))
    pg.keyboard.press('Space'); pg.wait_for_timeout(200)
    check('Space で見送りの見通し', js(pg, "ITTE.app.pv && ITTE.app.pv.a.type") == 'wait')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    check('Esc で見通しを取り消し', js(pg, "ITTE.app.pv") is None)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check('Esc でメニュー', js(pg, "!!ITTE.app.modal"))
    pg.get_by_role('button', name='遊び方').last.click(); pg.wait_for_timeout(300)
    check('遊び方の「閉じる」が画面内に見える', pg.locator('.help .btn').first.is_visible() and pg.locator('.help .btn').first.bounding_box()['y'] < 700)
    pg.screenshot(path=str(OUT / 'check_help.png'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    check('Esc で遊び方を閉じる', not js(pg, "!!ITTE.app.modal"))
    pg.locator('#btnMenu').click(); pg.wait_for_timeout(200)
    pg.get_by_role('button', name='設定').last.click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(OUT / 'check_settings.png'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    pg.keyboard.press('m'); pg.wait_for_timeout(100)
    mute1 = js(pg, f"JSON.parse(localStorage.getItem('{KEY}')).set.mute")
    pg.reload(); pg.wait_for_timeout(500)
    check('ミュートが保存される', mute1 is True and js(pg, "document.getElementById('btnSound').textContent") == '音：切')
    keys = js(pg, "Object.keys(localStorage)")
    check('保存に使うキーは ittedorobo45_v1 だけ', keys == [KEY], keys)
    check('機能確認中のエラーなし', not errs, errs)
    b.close()


if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        if mode in ('all', 'play'):
            playthrough(p)
        if mode in ('all', 'check'):
            functional(p)
    for r in results:
        print(r)
    print('スクリーンショット：', OUT)
    print('合格', sum(r.startswith('OK') for r in results), '／ 不合格', sum(r.startswith('NG') for r in results))
    sys.exit(1 if any(r.startswith('NG') for r in results) else 0)
