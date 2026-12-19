# 途中セーブ（tools/make_states.js が作る）を読みこみ、終盤・失敗・再訪の場面を、ふつうのマウス操作で確かめる
# 使い方: python tools/late_check.py <セーブのフォルダ> <出力フォルダ>
import sys, os, pathlib, json
from playwright.sync_api import sync_playwright

states = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else '.'
only = sys.argv[3] if len(sys.argv) > 3 else 'ABCD'  # 確かめる場面（例: D）
os.makedirs(out, exist_ok=True)
url = pathlib.Path(os.path.abspath('index.html')).as_uri()
n = [0]
W = 19

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)

        def shot(name):
            n[0] += 1
            path = os.path.join(out, '%02d_%s.png' % (n[0], name))
            pg.screenshot(path=path)
            print('shot', path)

        def btn(text, wait=400):
            pg.locator('button', has_text=text).first.click()
            pg.wait_for_timeout(wait)

        def has_btn(text):
            loc = pg.locator('button', has_text=text)
            return loc.count() > 0 and loc.first.is_visible()

        def at(expr):
            return pg.evaluate(expr)

        def click_xy(pt, wait=300):
            pg.mouse.click(pt['x'], pt['y'])
            pg.wait_for_timeout(wait)

        def dismiss_hints():
            for _ in range(3):
                if pg.locator('.hint button').count() and pg.locator('.hint button').first.is_visible():
                    pg.locator('.hint button').first.click()
                    pg.wait_for_timeout(200)

        def load(name):
            txt = open(os.path.join(states, name), encoding='utf-8').read()
            pg.goto(url)
            pg.evaluate("t => localStorage.setItem('kakeiju47_save_v1', t)", txt)
            pg.reload()
            pg.wait_for_timeout(700)
            btn('つづきから', 1200)
            dismiss_hints()
            print('loaded', name, 'scene', at('__kj.scene()'))

        def wait_idle(timeout=20000):
            # 歩きおわる（queue と anim が空）まで待つ
            t = 0
            while t < timeout:
                # 碑・種の知らせは読んでとじる
                for cls in ('.tablet-modal', '.seed-modal'):
                    loc = pg.locator('#modal ' + cls + ' button')
                    if loc.count() and loc.last.is_visible():
                        loc.last.click()
                        pg.wait_for_timeout(300)
                busy = at('(function(){var m=KJ.SC.map; return !!(m && m.busy && m.busy());})()')
                if not busy:
                    return True
                pg.wait_for_timeout(250)
                t += 250
            return False

        def cid(c, r):
            return r * W + c

        # ---- A. 二度目の帰還のあと：植える → 芽吹き → 旅支度（世代が入れ替わる場面）
        if 'A' in only:
            load('gen3_plant.json')
            shot('A_plant_start')
            # となりに木のない空き地（面影の実の予告）と、木の陰になった空き地
            lone = at('''(function(){var S=__kj.state(); var P=KJ.E.HILL.plots;
              for (var i=0;i<P.length;i++){ if(S.plots[i]||!KJ.E.plotOpen(S,i)) continue; var nb=false;
                for (var j=0;j<P[i].nb.length;j++){ if(S.plots[P[i].nb[j]]) nb=true; } if(!nb) return i; } return -1;})()''')
            if lone >= 0:
                pt = at('__kj.plot(%d)' % lone)
                pg.mouse.move(pt['x'], pt['y'])
                pg.wait_for_timeout(400)
                shot('A_plant_lone')
            s = at('__kj.state()')
            first = True
            guard = 0
            while at('__kj.state().pend.length') > 0 and guard < 8:
                guard += 1
                s = at('__kj.state()')
                # となりに木のある空き区画
                target = at('''(function(){var S=__kj.state(); var P=KJ.E.HILL.plots;
                  for (var i=0;i<P.length;i++){ if(S.plots[i]||!KJ.E.plotOpen(S,i)) continue; for (var j=0;j<P[i].nb.length;j++){ if(S.plots[P[i].nb[j]]) return i; } }
                  return -1;})()''')
                pt = at('__kj.plot(%d)' % target)
                pg.mouse.move(pt['x'], pt['y'])
                pg.wait_for_timeout(350)
                if first:
                    shot('A_plant_hover')
                    first = False
                click_xy(pt, 700)
            shot('A_planted')
            btn('実りへ', 900)
            dismiss_hints()
            shot('A_sprout')
            for i in range(2):
                loc = pg.locator('.frow button', has_text='芽吹かせる')
                if loc.count() == 0:
                    break
                loc.first.click()
                pg.wait_for_timeout(600 if i == 0 else 1500)
                if i == 1:
                    shot('A_born')
            btn('旅支度へ', 900)
            if has_btn('旅支度へ'):
                btn('旅支度へ', 900)
            dismiss_hints()
            shot('A_party')
            r0 = at('__kj.state().roster[0]')
            kp = at("__kj.kid('%s')" % r0)
            pg.mouse.move(kp['x'], kp['y'] - 10)
            pg.wait_for_timeout(350)
            shot('A_party_tip')
            # おまかせで選ぶ → 3人そろう
            if has_btn('おまかせで選ぶ'):
                btn('おまかせで選ぶ', 500)
                npt = at('KJ.SC.hill.debug().party.length')
                if npt != 3:
                    errs.append('auto party size %s' % npt)
                shot('A_party_auto')
                btn('えらびなおす', 400)
                if at('KJ.SC.hill.debug().party.length') != 0:
                    errs.append('reselect did not clear party')
            else:
                errs.append('no auto party button')
            # 家系の書の家系図
            pg.keyboard.press('b')
            pg.wait_for_timeout(500)
            pg.locator('#modal .btab', has_text='家系図').first.click()
            pg.wait_for_timeout(500)
            shot('A_book_tree')
            pg.keyboard.press('Escape')
            pg.wait_for_timeout(400)

        # ---- B. 終盤：源泉へ行ける子をそろえて出発 → 縦穴 → 源泉 → 結末
        if 'B' in only:
            load('late_party.json')
            ids = json.load(open(os.path.join(states, 'late_party_ids.json'), encoding='utf-8'))
            # いったん選びなおす（自動で選ばれている子をはずす）
            for rid in at('__kj.state().roster'):
                pass
            cur = at('KJ.SC.hill.debug ? KJ.SC.hill.debug().party : []')
            for rid in cur:
                if rid not in ids:
                    click_xy(at("__kj.kid('%s')" % rid), 250)
            cur = at('KJ.SC.hill.debug ? KJ.SC.hill.debug().party : []')
            for rid in ids:
                if rid not in cur:
                    click_xy(at("__kj.kid('%s')" % rid), 250)
            print('party now', at('KJ.SC.hill.debug().party'), 'want', ids)
            shot('B_party')
            btn('旅立つ', 1200)
            dismiss_hints()
            shot('B_map_start')
            ab = at('KJ.E.abilities(__kj.state(), __kj.state().exp.members)')
            print('abilities', {k: v for k, v in ab.items() if v})
            route = json.load(open(os.path.join(states, 'late_route.json'), encoding='utf-8'))['route']
            print('route steps', len(route))
            shot_marks = {len(route) // 3: 'B_route1', (2 * len(route)) // 3: 'B_route2'}
            for i, hid in enumerate(route):
                pos = at('__kj.state().exp ? __kj.state().exp.pos : -1')
                if pos == hid:
                    continue
                if pos < 0:
                    break
                pt = at('__kj.hex(%d)' % hid)
                if i == len(route) - 1:
                    pg.mouse.move(pt['x'], pt['y']); pg.wait_for_timeout(350)
                    shot('B_hover_spring')
                # つるで縦穴を下りる一手は、ボタンでも下りられる
                kind = at('(function(){var S=__kj.state(); var ab=KJ.E.abilities(S,S.exp.members); var m=KJ.E.moves(S,S.exp.pos,ab,true).find(function(x){return x.to===%d;}); return m?m.kind:null;})()' % hid)
                if kind == 'shaft' and has_btn('縦穴をくだる'):
                    shot('B_at_shaft')
                    btn('縦穴をくだる', 300)
                else:
                    click_xy(pt, 120)
                wait_idle(15000)
                if i in shot_marks:
                    shot(shot_marks[i])
                if pg.locator('#modal .kcard').count():
                    break
            pg.wait_for_timeout(900)
            shot('B_at_spring')
            if pg.locator('#modal .kcard').count() == 0 and has_btn('源泉に根を下ろす'):
                btn('源泉に根を下ろす', 600)
            if pg.locator('#modal .kcard').count():
                pg.locator('#modal .kcard').first.click()
                pg.wait_for_timeout(2500)
                shot('B_revive')
                pg.wait_for_timeout(5000)
                shot('B_ending_flow1')
                pg.wait_for_timeout(6000)
                shot('B_ending_flow2')
                if has_btn('つぎへ'):
                    btn('つぎへ', 1500)
                pg.wait_for_timeout(1500)
                shot('B_ending_final')
                if has_btn('家系図を見る'):
                    btn('家系図を見る', 800)
                    shot('B_book_tree')
                    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
                btn('タイトルへ', 900)
                shot('B_title_after')
                # 終わったあとの「つづきから」
                if has_btn('つづきから'):
                    btn('つづきから', 1200)
                    shot('B_resume_after_end')
            else:
                print('!! revive dialog not found; pos', at('__kj.state().exp && __kj.state().exp.pos'), 'scene', at('__kj.scene()'))

        # ---- C. 荒野に仲間の木がある旅：木へ寄る
        if 'C' in only:
            load('wild_exp.json')
            shot('C_map')
            tree = at("(function(){var S=__kj.state(); var t=KJ.E.wildTrees(S)[0]; return t ? t.hex : -1;})()")
            if tree >= 0:
                pt = at('__kj.hex(%d)' % tree)
                pg.mouse.move(pt['x'], pt['y']); pg.wait_for_timeout(350)
                shot('C_hover_tree')
                click_xy(pt, 400)
                wait_idle()
                pg.wait_for_timeout(400)
                shot('C_at_tree')
            pg.keyboard.press('b'); pg.wait_for_timeout(600)
            shot('C_book')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)

        # ---- D. 水が少ない旅：帰れない先をのぞく → 根を張る → 帰る
        if 'D' in only:
            load('low_exp.json')
            shot('D_low')
            far = at('''(function(){var S=__kj.state(); var M=KJ.E.M; var best=-1,bd=-1;
                for (var i=0;i<M.cells.length;i++){ if(!S.map.rev[i]) continue; var c=M.cells[i]; if(c.ch==='M') continue; var d=KJ.E.dist(i,M.home); if(d>bd){bd=d;best=i;} } return best;})()''')
            pt = at('__kj.hex(%d)' % far)
            pg.mouse.move(pt['x'], pt['y']); pg.wait_for_timeout(350)
            shot('D_hover_far')
            btn('根を張る', 600)
            shot('D_root_dialog')
            if pg.locator('#modal .kcard').count():
                pg.locator('#modal .kcard').first.click()
                pg.wait_for_timeout(3200)
                shot('D_rooted')
            if has_btn('丘へ帰る'):
                btn('丘へ帰る', 500)
                wait_idle(30000)
                pg.wait_for_timeout(1200)
                shot('D_home_summary')
                if has_btn('丘へ'):
                    btn('丘へ', 800)
                dismiss_hints()
                shot('D_hill')

        # ---- E. 裂け目そのものをクリック：綿毛のある仲間なら、向こう岸へ飛ぶ
        if 'E' in only:
            load('late_party.json')
            ids = json.load(open(os.path.join(states, 'late_party_ids.json'), encoding='utf-8'))
            cur = at('KJ.SC.hill.debug().party')
            for rid in cur:
                if rid not in ids:
                    click_xy(at("__kj.kid('%s')" % rid), 250)
            cur = at('KJ.SC.hill.debug().party')
            for rid in ids:
                if rid not in cur:
                    click_xy(at("__kj.kid('%s')" % rid), 250)
            btn('旅立つ', 1200)
            dismiss_hints()
            # 丘にいちばん近い、見えている裂け目
            ch = at('''(function(){var S=__kj.state(), M=KJ.E.M || null; var best=-1, bd=1e9;
              for (var r=0;r<14;r++) for (var c=0;c<19;c++){ var id=r*19+c; var row=KJ.D.MAP[r]; if(row[c]!=='~'||!S.map.rev[id]) continue;
                var d=Math.abs(c-9)+Math.abs(r-13); if(d<bd){bd=d;best=id;} } return best;})()''')
            print('chasm', ch, ch % W if ch >= 0 else None, ch // W if ch >= 0 else None)
            if ch >= 0:
                pt = at('__kj.hex(%d)' % ch)
                pg.mouse.move(pt['x'], pt['y']); pg.wait_for_timeout(350)
                shot('E_hover_chasm')
                click_xy(pt, 500)
                wait_idle()
                pos = at('__kj.state().exp.pos')
                print('after chasm click pos', pos % W, pos // W)
                if pos % W >= ch % W:
                    errs.append('chasm click did not cross: pos col %d, chasm col %d' % (pos % W, ch % W))
                shot('E_crossed')
            else:
                errs.append('no revealed chasm')

        print('ERRORS:', len(errs))
        for e in errs[:20]:
            print('  ', e)
        b.close()

main()
