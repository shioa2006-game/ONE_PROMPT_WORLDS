# 通常操作（マウス・キーボード）だけで、タイトルから夜市・エンディング・続きの町づくりまで通す（検証用）
# 建設・時間送り・カメラ移動はすべて画面の操作で行う。JS は「画面に見えている情報を読む」ためだけに使う。
# 使い方: python tools/playthrough.py OUTDIR
import json, os, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + ROOT + '/index.html'
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
LOG = []
T0 = time.time()

def log(msg):
    line = '[%5.0fs] %s' % (time.time() - T0, msg)
    LOG.append(line)
    print(line, flush=True)

PLAN = [
    {'kind': 'stairs', 'a': (30, 98), 'b': (57, 71), 'center': (44, 86)},
    {'kind': 'building', 'type': 'altar', 'x': 63, 'y': 55, 'center': (62, 60)},
    {'kind': 'stairs', 'a': (66, 56), 'b': (62, 52), 'center': (64, 54)},
    {'kind': 'stairs', 'a': (63, 51), 'b': (67, 47), 'center': (64, 50)},
    {'kind': 'building', 'type': 'forge', 'x': 70, 'y': 44, 'center': (68, 48)},
    {'kind': 'building', 'type': 'market', 'x': 41, 'y': 97, 'center': (42, 92)},
    {'kind': 'stairs', 'a': (61, 70), 'b': (48, 57), 'center': (55, 63)},
    {'kind': 'plat', 'a': (48, 56), 'b': (61, 56), 'center': (55, 58)},
    {'kind': 'stairs', 'a': (68, 46), 'b': (62, 40), 'center': (66, 43)},
    {'kind': 'stairs', 'a': (62, 39), 'b': (75, 26), 'center': (68, 33)},
    {'kind': 'building', 'type': 'loom', 'x': 110, 'y': 23, 'center': (108, 26)},
    {'kind': 'building', 'type': 'bench', 'x': 77, 'y': 25, 'center': (80, 28)},
    {'kind': 'building', 'type': 'house', 'x': 116, 'y': 23, 'center': (112, 27)},
]
CAT = {'stairs': 'road', 'ladder': 'road', 'plat': 'road', 'lift': 'road', 'dig': 'road', 'house': 'home',
       'forge': 'work', 'kiln': 'work', 'market': 'work', 'smoke': 'work', 'rack': 'work', 'loom': 'work', 'dye': 'work', 'wax': 'work', 'mill': 'work', 'bakery': 'work',
       'altar': 'rest', 'tavern': 'rest', 'bench': 'rest', 'lamp': 'rest', 'flower': 'rest', 'swing': 'rest', 'stall': 'market'}

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        pg = ctx.new_page()
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        pg.goto(URL)
        pg.wait_for_timeout(1200)
        J = pg.evaluate
        def shot(name):
            pg.screenshot(path=os.path.join(OUT, name + '.png'))
            log('screenshot ' + name)
        def st():
            return J("(() => { const S = FMA.S; if (!S) return null; return { day: FM.Sim.dayOf(S), h: +FM.Sim.hourOf(S).toFixed(2), res: S.res, pop: S.agents.length, zd: FM.Render.R.zd, lan: Object.fromEntries(Object.entries(S.lantern).map(([c, L]) => [c, (L.road?'道':'・')+(L.bond?'縁':'・')+(L.goods?'品':'・')])), market: S.market.state, ending: !!S.flags.ending, shown: !!S.flags.endingShown, hint: S.hint ? S.hint.id : null }; })()")
        def click_hint():
            if pg.is_visible('#hint .hok'):
                pg.click('#hint .hok'); pg.wait_for_timeout(300)
        def mini(cx, cy):
            r = pg.locator('#mini').bounding_box()
            pg.mouse.click(r['x'] + r['width'] * (cx + 0.5) / 200, r['y'] + r['height'] * (cy + 0.5) / 120)
            pg.wait_for_timeout(900)
        def zoom_to(z):
            for _ in range(6):
                cur = J('FM.Render.R.zd')
                if cur == z: return
                pg.mouse.move(640, 330)
                pg.mouse.wheel(0, 120 if cur > z else -120)
                pg.wait_for_timeout(150)
        def cs(x, y):
            return J('FMA.cellScreen(%d,%d)' % (x, y))
        def speed(i):
            pg.click('#speed button[data-sp="%d"]' % i)
        def tool(kind):
            pg.click('#cats button[data-cat="%s"]' % CAT[kind]); pg.wait_for_timeout(150)
            name = J('(FM.D.B["%s"] || FM.D.R["%s"]).name' % (kind, kind))
            pg.locator('#tools .tool', has_text=name).first.click(); pg.wait_for_timeout(150)
        def cost(step):
            if step['kind'] == 'building':
                return J('FM.D.B["%s"].cost' % step['type'])
            return J('FM.World.checkConnector(FMA.S.w, "%s", %d, %d, %d, %d).cost' % (step['kind'], step['a'][0], step['a'][1], step['b'][0], step['b'][1]))
        def wait_game(cond_js, real_s, label=''):
            t = time.time()
            while time.time() - t < real_s:
                if J(cond_js): return True
                click_hint()
                pg.wait_for_timeout(500)
            log('  (待ちきれず: %s)' % label)
            return False
        def toast():
            return pg.inner_text('#toast') if pg.is_visible('#toast') else ''

        def do_step(i, step):
            c = cost(step)
            if J('FMA.S.res') < c:
                speed(3)
                wait_game('FMA.S.res >= %d' % c, 120, 'res for step %d' % i)
            zoom_to(1)
            mini(*step['center'])
            tool(step['kind'] if step['kind'] != 'building' else step['type'])
            before = J('FMA.S.w.structs.size')
            if step['kind'] == 'building':
                w, h = J('[FM.D.B["%s"].w, FM.D.B["%s"].h]' % (step['type'], step['type']))
                cx, cy = step['x'] + w // 2, step['y'] + h - 1
                x, y = cs(cx, cy)
                pg.mouse.move(x, y); pg.wait_for_timeout(250)
                pg.mouse.click(x, y)
            else:
                x0, y0 = cs(*step['a']); x1, y1 = cs(*step['b'])
                pg.mouse.move(x0, y0); pg.mouse.down()
                pg.mouse.move(x1, y1, steps=14); pg.wait_for_timeout(200)
                pg.mouse.up()
            pg.wait_for_timeout(300)
            after = J('FMA.S.w.structs.size')
            okb = after > before
            log('step %d %s %s -> %s (%s) %s' % (i, step['kind'], step.get('type', ''), 'built' if okb else 'FAILED', toast(), json.dumps(st(), ensure_ascii=False)))
            pg.keyboard.press('Escape')
            return okb

        # ---- タイトル ----
        shot('p00_title')
        pg.click('#btnNew'); pg.wait_for_timeout(400)
        shot('p01_intro')
        pg.click('#btnIntro'); pg.wait_for_timeout(1200)
        shot('p02_start')
        click_hint()  # start → piko
        pg.wait_for_timeout(1500)
        # ピコの目線をのぞく
        xy = J("FMA.agentScreen('piko')")
        pg.mouse.click(xy[0], xy[1]); pg.wait_for_timeout(2400)
        shot('p03_gaze_piko')
        log('ピコの想像: ' + J("FM.Sim.agentById(FMA.S,'piko').dream ? FM.Sim.agentById(FMA.S,'piko').dream.text : '-'"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        click_hint()
        speed(1)

        done = 0
        milestones = {}
        for i, step in enumerate(PLAN):
            ok = do_step(i, step)
            if not ok:
                # 1回だけ、少し待ってやり直す
                speed(3); pg.wait_for_timeout(4000)
                ok = do_step(i, step)
            done += 1 if ok else 0
            speed(3)
            if i == 0:
                # はじめての階段：だれかが使うまで見守る
                zoom_to(2); mini(44, 86)
                wait_game("FMA.S.book.some(e => e.kind === 'use')", 60, 'first use')
                speed(1); pg.wait_for_timeout(1200)
                shot('p04_first_use')
                # 火使いの子の目線
                speed(3)
                wait_game("(() => { const a = FM.Sim.agentById(FMA.S,'ru'); return a && !a.hidden && a.dream && a.dream.key; })()", 40, 'ru dream')
                a = J("(() => { const a = FM.Sim.agentById(FMA.S,'ru'); return [a.x/16, a.y/16]; })()")
                zoom_to(2); mini(int(a[0]), int(a[1]))
                xy = J("FMA.agentScreen('ru')")
                if xy:
                    pg.mouse.click(xy[0], xy[1]); pg.wait_for_timeout(2200)
                    shot('p05_gaze_ru')
                    log('ルゥの想像: ' + J("(() => { const d = FM.UI.UI.gaze && FM.UI.UI.gaze.dream; return d ? d.text : '-'; })()"))
                    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.keyboard.press('Escape')
            if i == 4:
                # 鍛冶場：夜の火花を見る
                speed(3)
                wait_game("FM.Sim.hourOf(FMA.S) > 19.6 || FM.Sim.hourOf(FMA.S) < 5", 120, 'night')
                zoom_to(2); mini(70, 44); speed(1); pg.wait_for_timeout(1500)
                shot('p06_forge_night')
                speed(3)
            if i == 6:
                # 朝の札と、ふみあと表示
                wait_game("FM.Sim.hourOf(FMA.S) > 6.3 && FM.Sim.hourOf(FMA.S) < 9", 120, 'morning')
                zoom_to(1); mini(50, 80); pg.wait_for_timeout(600)
                pg.keyboard.press('t'); pg.wait_for_timeout(700)
                shot('p07_trailview')
                pg.keyboard.press('t')
                mk = J("(() => { const m = FMA.S.markers.filter(m => !m.done).pop(); return m ? [m.cell % 200, (m.cell/200)|0] : null; })()")
                if mk:
                    zoom_to(2); mini(mk[0], mk[1] - 2)
                    xy = J("FM.Render.worldToScreen(%d*16+8, %d*16-10)" % (mk[0], mk[1]))
                    pg.mouse.click(xy[0], xy[1]); pg.wait_for_timeout(500)
                    shot('p08_marker')
                    pg.keyboard.press('Escape')
        log('計画の建設 %d/%d 完了 %s' % (done, len(PLAN), json.dumps(st(), ensure_ascii=False)))
        shot('p09_after_plan')
        # 灯の板を開いて読む
        pg.click('#lanterns .lan[data-com="fire"]'); pg.wait_for_timeout(300)
        shot('p10_lantern_tip')
        log('灯の説明: ' + pg.inner_text('#lanTip').replace('\n', ' / '))
        pg.click('#lanterns .lan[data-com="fire"]')
        # 夜市まで見守る（時間を速める）
        speed(3)
        t = time.time()
        while time.time() - t < 600:
            s = st()
            if s['market'] == 'on': break
            click_hint()
            pg.wait_for_timeout(2000)
            if int(time.time() - t) % 60 < 2: log('  待機中 ' + json.dumps(s, ensure_ascii=False))
        log('夜市 ' + json.dumps(st(), ensure_ascii=False))
        pg.wait_for_timeout(2500)
        shot('p11_market_start')
        wait_game("FM.Sim.hourOf(FMA.S) > 20.5", 60, 'market night')
        shot('p12_market_night')
        # エンディング
        wait_game("FMA.S.flags.ending", 120, 'ending')
        pg.wait_for_timeout(4000)
        shot('p13_ending_pan')
        pg.wait_for_timeout(7000)
        shot('p14_ending_plaza')
        wait_game("!document.getElementById('modal').classList.contains('hidden')", 30, 'ending book')
        pg.wait_for_timeout(600)
        shot('p15_ending_book')
        pg.click('#eCont'); pg.wait_for_timeout(800)
        log('町づくりをつづける ' + json.dumps(st(), ensure_ascii=False))
        # エンディング後の自由な建設：屋台をひとつ
        speed(1)
        unlocked = J("!!FMA.S.unlocked.stall")
        if unlocked:
            zoom_to(2); mini(86, 24)
            tool('stall')
            x, y = cs(94, 25); pg.mouse.move(x, y); pg.wait_for_timeout(200); pg.mouse.click(x, y); pg.wait_for_timeout(400)
            log('屋台: ' + toast())
            pg.keyboard.press('Escape')
        shot('p16_after_ending')
        # セーブしてタイトルへ → つづきから
        pg.click('#btnSet'); pg.wait_for_timeout(300)
        pg.click('#sTitle'); pg.wait_for_timeout(1200)
        shot('p17_title_after')
        log('タイトルのセーブ情報: ' + pg.inner_text('#contInfo'))
        pg.click('#btnCont'); pg.wait_for_timeout(1500)
        log('つづきから ' + json.dumps(st(), ensure_ascii=False))
        shot('p18_continue')
        err = J('FMA.err()')
        log('ゲーム内エラー: ' + str(err))
        log('コンソール/ページのエラー: %d 件 %s' % (len(errors), ' | '.join(errors[:5])))
        book = J("FMA.S.book.filter(e => e.big).map(e => e.day + '日 ' + (e.title || '') + '：' + e.text)")
        log('思い出帳（大きなできごと） %d 件' % len(book))
        for line in book: LOG.append('    ' + line)
        b.close()
    open(os.path.join(OUT, 'playthrough_log.txt'), 'w', encoding='utf-8', newline='\n').write('\n'.join(LOG))

if __name__ == '__main__':
    main()
