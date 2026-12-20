# 操作の確認（v0.2.1 の検証用）：マウスとキーボードで、ふつうの画面を操作して確かめる
#  - Esc / G / 右クリックの取り消しの順番と、目線の帯の案内が一致するか（道具・移動・撤去・灯の詳細・住民の板の組み合わせ）
#  - 建てる前の費用の予告と、実際に減った資材が同じか（階段・はしご・橋・掘る・建物）
#  - 移動とそのキャンセル、撤去と資材の返還、もとに戻す、追いかける、ふみあと表示、一時停止と速さ
#  - 重なった願いの切りかえ（◀ ▶）で、名前・顔・願い・チョークの絵が切りかわるか
# 毎回まっさらな一時プロファイルのブラウザで行うので、ふだん遊んでいるセーブには触れない。
# 使い方: python tools/ops_v021.py [幅x高さ]
import json, os, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + HERE + '/index.html'
RESULTS = []


def ok(cond, msg):
    RESULTS.append((bool(cond), msg))
    print(('OK  ' if cond else 'NG  ') + msg, flush=True)


def main():
    vw, vh = map(int, (sys.argv[1] if len(sys.argv) > 1 else '1363x936').split('x'))
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        pg = b.new_page(viewport={'width': vw, 'height': vh})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(800)
        J = pg.evaluate
        J('localStorage.setItem("fumiato_gakemachi_beyond7_settings", JSON.stringify({vol:{bgm:0.5,sfx:0.7}, muted:true, ui:1, wish:true}))')
        pg.goto(URL); pg.wait_for_timeout(800)
        # はじめの案内：ピコの顔・名前・「見る」、町の中の光。案内が進めば光は残らない
        guide = lambda: J('FM.UI.renderOpts().guide')
        J('FMA.newGame(20261220)'); pg.wait_for_timeout(400)
        pg.click('#hint .hok'); pg.wait_for_timeout(400)
        ok(J('FMA.S.hint && FMA.S.hint.id') == 'piko' and pg.is_visible('#hint .hwho') and 'ピコ' in J('document.querySelector("#hint .hwho").textContent') and guide() == 'piko',
           'はじめの案内：ピコの顔と名前が出て、町の中のピコが光る（%s）' % J('document.querySelector("#hint .hwho").textContent'))
        c0 = J('[FM.Render.R.cam.x, FM.Render.R.cam.y]'); pg.click('#hint .hfind'); pg.wait_for_timeout(1500); c1 = J('[FM.Render.R.cam.x, FM.Render.R.cam.y]')
        ok(c0 != c1, '「ピコを見る」でカメラがピコへ動く')
        J('FMA.select("bobbin")'); pg.wait_for_timeout(300)
        ok(J('FMA.S.hint.id') == 'piko' and guide() is None, 'ほかの住民（ボビン）を選んでもよい。目線をのぞいている間は光を出さない')
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        ok(guide() == 'piko', '目線をとじると、案内が終わっていないので、またピコが光る')
        J('FMA.select("piko")'); pg.wait_for_timeout(300)
        ok(J('FMA.S.hint && FMA.S.hint.id') == 'build' and guide() is None, 'ピコの目線をのぞくと、案内が次へ進み、光は消える')
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        ok(guide() is None, 'そのあとも光は残らない')
        J('FMA.newGame(20261220)'); pg.wait_for_timeout(400)
        pg.click('#hint .hok'); pg.wait_for_timeout(300); pg.click('#hint .hok'); pg.wait_for_timeout(300)
        ok(guide() is None and not J('FMA.S.hint'), 'ピコの案内を「わかった」で閉じても、光は残らない')
        J('FMA.newGame(20261220); FMA.skipHint();'); pg.wait_for_timeout(300)
        pg.keyboard.press(' '); pg.wait_for_timeout(400)
        ok(J('FMA.S.speed') == 0 and pg.is_visible('#pauseTag'), 'スペース：一時停止し、「一時停止中」の札が出る')
        pg.keyboard.press(' '); pg.wait_for_timeout(400)
        ok(J('FMA.S.speed') == 1 and not pg.is_visible('#pauseTag'), 'スペース：再開し、札が消える')
        pg.keyboard.press('3'); pg.wait_for_timeout(100); ok(J('FMA.S.speed') == 5, '3：とてもはやい')
        pg.keyboard.press('2'); pg.wait_for_timeout(100); ok(J('FMA.S.speed') == 2.5, '2：はやい')
        pg.keyboard.press('1'); pg.wait_for_timeout(100); ok(J('FMA.S.speed') == 1, '1：ふつう')
        pg.keyboard.press(' ')
        # 一時停止中の建設の案内は、続けて建てても一度だけ（ピコの願いの上段・下段のはしご）
        J('FMA.cam(56, 86, 1)'); pg.wait_for_timeout(300)
        pg.click('#cats button[data-cat="road"]'); pg.locator('#tools .tool', has_text='はしご').first.click(); pg.wait_for_timeout(100)
        toasts = []
        for a, c in (((57, 86), (57, 70)), ((54, 98), (54, 86))):
            x0, y0 = J('FMA.cellScreen(%d, %d)' % a); x1, y1 = J('FMA.cellScreen(%d, %d)' % c)
            J('document.getElementById("toast").textContent = ""')
            pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x1, y1, steps=8); pg.mouse.up(); pg.wait_for_timeout(200)
            toasts.append(J('document.getElementById("toast").textContent'))
        ok(J('FMA.S.speed') == 0 and '建設しました' in toasts[0] and '時間を進めると更新されます' in toasts[0] and '時間を進めると更新されます' not in toasts[1],
           '一時停止中の建設：案内は1回目だけ（%s / %s）' % (toasts[0].replace('\n', ' '), toasts[1] or '（なし）'))
        ok(not J('FMA.S.agents.find(a => a.id === "piko").dreamsDone.includes("piko_up")'), '一時停止中の建設：建っても、願いはまだ叶っていない（建設と願いを区別）')
        pg.keyboard.press(' '); pg.wait_for_timeout(1500)
        ok(J('FMA.S.agents.find(a => a.id === "piko").dreamsDone.includes("piko_up")'), '一時停止中の建設：再開するとピコの願いが叶う')
        pg.keyboard.press(' '); pg.wait_for_timeout(100)
        J('FMA.build({kind: "ladder", x0: 70, y0: 99, x1: 70, y1: 97}) || FMA.build({kind: "ladder", x0: 20, y0: 97, x1: 20, y1: 95})')
        ok('時間を進めると更新されます' in J('document.getElementById("toast").textContent'), '一時停止中の建設：一度再開して止めなおせば、また案内する（%s）' % J('document.getElementById("toast").textContent').replace('\n', ' '))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        bar = lambda: J('document.getElementById("gazeBar").classList.contains("hidden") ? "" : document.getElementById("gazeBar").textContent')
        st = lambda: J('({ gaze: FM.UI.UI.gaze ? FM.UI.UI.gaze.agent : null, tool: FM.UI.UI.tool, mode: FM.UI.UI.mode, moving: !!FM.UI.UI.moving, sel: FM.UI.UI.sel, lan: FM.UI.UI.lanPinned, panel: !document.getElementById("panel").classList.contains("hidden") })')

        def gaze(id='bobbin'):
            J('FMA.select("%s")' % id); pg.wait_for_timeout(500)

        # 1 目線だけ
        gaze()
        ok('Esc または G：目線をとじる' in bar(), '目線だけ：帯は「Esc または G：目線をとじる」')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        ok(st()['gaze'] is None, '目線だけ：Esc 1回で目線がとじる')
        gaze(); pg.keyboard.press('g'); pg.wait_for_timeout(100)
        ok(st()['gaze'] is None, '目線だけ：G で目線がとじる')
        # 2 目線＋道具
        gaze()
        pg.click('#cats button[data-cat="road"]'); pg.locator('#tools .tool', has_text='階段').first.click(); pg.wait_for_timeout(150)
        ok('Esc：道具の選択を解除' in bar() and 'G：目線をとじる' in bar(), '目線＋道具：帯は「Esc：道具の選択を解除 ／ G：目線をとじる」')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        s = st(); ok(s['tool'] is None and s['gaze'] == 'bobbin' and 'Esc または G' in bar(), '目線＋道具：Esc 1回目は道具だけが外れ、帯の案内も変わる')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        ok(st()['gaze'] is None, '目線＋道具：Esc 2回目で目線がとじる')
        gaze(); pg.locator('#tools .tool', has_text='階段').first.click(); pg.wait_for_timeout(100)
        pg.keyboard.press('g'); pg.wait_for_timeout(100)
        s = st(); ok(s['gaze'] is None and s['tool'] == 'stairs', '目線＋道具：G なら目線だけがとじる（道具は選んだまま）')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        # 3 目線＋撤去
        gaze(); pg.keyboard.press('x'); pg.wait_for_timeout(100)
        ok('Esc：撤去をやめる' in bar(), '目線＋撤去：帯は「Esc：撤去をやめる」')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        s = st(); ok(s['mode'] is None and s['gaze'] == 'bobbin', '目線＋撤去：Esc 1回目は撤去だけをやめる')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        # 4 目線＋移動（建物を持ち上げる）
        site = J('FM.World.findSite(FMA.S.w, "bench", 36, 97, 8)')
        J('(s) => { FMA.S.res = 999; FMA.build({kind: "building", type: "bench", x: s.x, y: s.y}); }', site); pg.wait_for_timeout(100)
        bid = J('[...FMA.S.w.structs.values()].find(s => s.type === "bench").id')
        gaze(); pg.keyboard.press('v'); pg.wait_for_timeout(100)
        ok('Esc：移動をやめる' in bar(), '目線＋移動（選ぶ前）：帯は「Esc：移動をやめる」')
        J('(s) => FMA.cam(s.x + 1, s.y - 1, 2)', site); pg.wait_for_timeout(200)
        xy = J('(s) => FMA.cellScreen(s.x, s.y)', site); pg.mouse.click(xy[0], xy[1]); pg.wait_for_timeout(150)
        ok(st()['moving'] and 'Esc：移動をキャンセル' in bar(), '目線＋移動（持ち上げた）：帯は「Esc：移動をキャンセル」')
        pos0 = J('(() => { const s = FMA.S.w.structs.get(%d); return [s.x, s.y]; })()' % bid)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        pos1 = J('(() => { const s = FMA.S.w.structs.get(%d); return [s.x, s.y]; })()' % bid)
        s = st(); ok(not s['moving'] and s['mode'] == 'move' and pos0 == pos1, '目線＋移動：Esc 1回目で持ち上げた建物がもとの場所にもどる（%s）' % pos1)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        ok(st()['mode'] is None and st()['gaze'] == 'bobbin', '目線＋移動：Esc 2回目で移動の道具をやめる（目線はそのまま）')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        # 右クリック（道具 → 目線）
        gaze(); pg.locator('#tools .tool', has_text='はしご').first.click(); pg.wait_for_timeout(100)
        J('FMA.cam(40, 92, 2)'); pg.wait_for_timeout(150)
        pg.mouse.click(vw // 3, vh // 3, button='right'); pg.wait_for_timeout(100)
        s = st(); ok(s['tool'] is None and s['gaze'] == 'bobbin', '右クリック：道具だけが外れる（Esc と同じ順番）')
        pg.mouse.click(vw // 3, vh // 3, button='right'); pg.wait_for_timeout(100)
        ok(st()['gaze'] is None, '右クリック：2回目で目線がとじる')
        # 5 灯の詳細＋住民の板＋目線（Esc は 目線 → 灯 → 板 の順）
        pg.click('#lanterns .lan[data-com="fish"]'); pg.wait_for_timeout(100)
        gaze('piko')
        r1 = J('document.getElementById("lanTip").getBoundingClientRect().toJSON()'); r2 = J('document.getElementById("panel").getBoundingClientRect().toJSON()')
        ok(r1['right'] <= r2['left'] + 1, '灯の詳細と住民の板が重ならずに並ぶ（灯の右端 %d・板の左端 %d）' % (r1['right'], r2['left']))
        pg.click('#lanTip [data-act="lanclose"]'); pg.wait_for_timeout(100)
        ok(st()['lan'] is None and st()['panel'], '灯の詳細の × で灯だけがとじる')
        pg.click('#lanterns .lan[data-com="fish"]'); pg.wait_for_timeout(100)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); s1 = st()
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); s2 = st()
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); s3 = st()
        ok(s1['gaze'] is None and s1['lan'] == 'fish' and s2['lan'] is None and s2['panel'] and not s3['panel'], 'Esc：目線 → 灯の詳細 → 住民の板 の順にとじる')
        # 6 建てる前の予告と、実際に減った資材
        J('FMA.S.res = 500'); J('FMA.cam(44, 90, 2)'); pg.wait_for_timeout(200)
        pl = J('''(() => { for (let y = 99; y > 60; y--) for (let x = 20; x < 90; x++) { const c = FM.World.checkConnector(FMA.S.w, "plat", x, y, x + 3, y); if (c.ok) return [x, y]; } return null; })()''')
        ld = J('''(() => { for (let y = 99; y > 60; y--) for (let x = 60; x < 90; x++) { const c = FM.World.checkConnector(FMA.S.w, "ladder", x, y, x, y - 4); if (c.ok) return [x, y]; } return null; })()''')
        for kind, name, a, c in [('stairs', '階段', (30, 98), (36, 92)), ('ladder', 'はしご', (ld[0], ld[1]), (ld[0], ld[1] - 4)), ('plat', '橋・テラス', (pl[0], pl[1]), (pl[0] + 3, pl[1]))]:
            J('FMA.cam(%d, %d, 2)' % ((a[0] + c[0]) // 2, (a[1] + c[1]) // 2)); pg.wait_for_timeout(200)
            pg.locator('#tools .tool', has_text=name).first.click(); pg.wait_for_timeout(100)
            x0, y0 = J('FMA.cellScreen(%d,%d)' % a); x1, y1 = J('FMA.cellScreen(%d,%d)' % c)
            pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x1, y1, steps=8); pg.wait_for_timeout(200)
            tip = J('document.getElementById("tip").textContent'); r0 = J('FMA.S.res')
            pg.mouse.up(); pg.wait_for_timeout(150)
            m = re.search(r'資材 (\d+)', tip)
            ok(m and r0 - J('FMA.S.res') == int(m.group(1)), '%s：予告「%s」と実際に減った資材（%d）が同じ' % (name, tip, r0 - J('FMA.S.res')))
            pg.keyboard.press('Escape')
        # 滑車と掘る（はじめは思いついていないので、ここでは思いついたことにして確かめる）
        J('FMA.S.unlocked.lift = true; FMA.S.unlocked.dig = true; FM.UI.refreshTools(); FMA.S.res = 500'); pg.wait_for_timeout(200)
        lf = J('''(() => { for (let y = 99; y > 40; y--) for (let x = 20; x < 110; x++) { const c = FM.World.checkConnector(FMA.S.w, "lift", x, y, x, y - 6); if (c.ok) return [x, y]; } return null; })()''')
        dg = J('''(() => { for (let y = 97; y > 40; y--) for (let x = 20; x < 110; x++) { const c = FM.World.checkConnector(FMA.S.w, "dig", x, y, x + 2, y); if (c.ok && c.cost >= 4) return [x, y]; } return null; })()''')
        for name, a, c in [('滑車', (lf[0], lf[1]), (lf[0], lf[1] - 6)), ('掘る', (dg[0], dg[1]), (dg[0] + 2, dg[1]))]:
            J('FMA.cam(%d, %d, 2)' % ((a[0] + c[0]) // 2, (a[1] + c[1]) // 2)); pg.wait_for_timeout(250)
            pg.locator('#tools .tool', has_text=name).first.click(); pg.wait_for_timeout(100)
            x0, y0 = J('FMA.cellScreen(%d,%d)' % a); x1, y1 = J('FMA.cellScreen(%d,%d)' % c)
            n0 = J('FMA.S.w.structs.size')
            pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x1, y1, steps=8); pg.wait_for_timeout(200)
            tip = J('document.getElementById("tip").textContent'); r0 = J('FMA.S.res')
            pg.mouse.up(); pg.wait_for_timeout(150)
            m = re.search(r'資材 (\d+)', tip)
            ok(m and J('FMA.S.w.structs.size') == n0 + 1 and r0 - J('FMA.S.res') == int(m.group(1)), '%s：マウスで建ち、予告「%s」と実際に減った資材（%d）が同じ' % (name, tip, r0 - J('FMA.S.res')))
            pg.keyboard.press('Escape')
        # 撤去と返還・もとに戻す
        sid = J('[...FMA.S.w.structs.values()].find(s => s.kind === "ladder" && !s.nature && s.cells[0][0] === %d).id' % ld[0])
        cost = J('FMA.S.w.structs.get(%d).cost' % sid); r0 = J('FMA.S.res')
        J('FMA.cam(%d, %d, 2)' % (ld[0], ld[1] - 2)); pg.wait_for_timeout(200)
        pg.keyboard.press('x'); xy = J('FMA.cellScreen(%d, %d)' % (ld[0], ld[1] - 2)); pg.mouse.click(xy[0], xy[1]); pg.wait_for_timeout(150)
        ok(not J('FMA.S.w.structs.has(%d)' % sid) and J('FMA.S.res') - r0 == cost, '撤去：はしごが消え、資材が全額（%d）もどる' % cost)
        pg.keyboard.press('Escape'); pg.keyboard.press('Control+z'); pg.wait_for_timeout(150)
        ok(J('[...FMA.S.w.structs.values()].some(s => s.kind === "ladder" && !s.nature && s.cells[0][0] === %d)' % ld[0]) and J('FMA.S.res') == r0, 'もとに戻す（Ctrl+Z）：はしごがもどり、資材も戻る')
        pg.keyboard.press('Escape')
        # 追いかける・ふみあと表示
        gaze('piko'); pg.keyboard.press('f'); pg.wait_for_timeout(100)
        ok(J('FM.UI.UI.follow'), 'F：選んだ住民を追いかける')
        pg.keyboard.press('Escape'); pg.keyboard.press('t'); pg.wait_for_timeout(100)
        ok(J('FM.UI.UI.trailView'), 'T：ふみあと表示'); pg.keyboard.press('t')
        for _ in range(3): pg.keyboard.press('Escape')
        J('FM.UI.UI.follow = false; FMA.M.S.speed = 1'); pg.wait_for_timeout(100)
        # 重なった願いの切りかえ
        found = None
        for _ in range(120):
            found = J('(() => { const h = FM.Render.R.wishHits.find(h => h.ids.length >= 2); return h ? { x: (h.x0+h.x1)/2, y: (h.y0+h.y1)/2, ids: h.ids } : null; })()')
            if found: break
            d = J('''(() => { const L = FMA.S.agents.filter(a => !a.hidden && a.dream && !a.dream.done && !a.dream.muse);
              for (const a of L) for (const b of L) if (a !== b && Math.abs(a.x - b.x) < 14 && Math.abs(a.y - b.y) < 8) return { x: a.x / 16, y: a.y / 16 };
              return null; })()''')
            if d: J('FMA.cam(%f, %f, 2)' % (d['x'], d['y'] - 2)); pg.wait_for_timeout(150); continue
            J('FMA.sim(1.5)'); pg.wait_for_timeout(50)
        if found:
            J('FMA.M.S.speed = 0'); pg.wait_for_timeout(100)
            found = J('(() => { const h = FM.Render.R.wishHits.find(h => h.ids.length >= 2); return h ? { x: (h.x0+h.x1)/2, y: (h.y0+h.y1)/2, ids: h.ids } : null; })()')
        if found:
            pg.mouse.click(found['x'], found['y']); pg.wait_for_timeout(600)
            first = J('FM.UI.UI.sel'); h1 = J('document.querySelector("#panel h3").textContent'); g1 = J('FM.UI.UI.gaze && FM.UI.UI.gaze.agent')
            pg.click('#panel button[data-act="gnext"]'); pg.wait_for_timeout(600)
            second = J('FM.UI.UI.sel'); h2 = J('document.querySelector("#panel h3").textContent'); g2 = J('FM.UI.UI.gaze && FM.UI.UI.gaze.agent')
            nav = J('document.querySelector("#panel .grp b").textContent')
            ok(first != second and second in found['ids'] and g2 == second and h1 != h2, '重なった願い：▶ で次の人へ（%s → %s、目線も %s、表示 %s）' % (first, second, g2, nav))
            pg.click('#panel button[data-act="gprev"]'); pg.wait_for_timeout(400)
            ok(J('FM.UI.UI.sel') == first, '重なった願い：◀ で前の人へもどる')
            # 住民が歩いて散ったあとも、クリックしたときの顔ぶれで切りかわる
            J('FMA.M.S.speed = 1')
            dist = '(ids) => { const [a, b] = ids.map(id => FMA.S.agents.find(x => x.id === id)); return Math.round(Math.hypot(a.x - b.x, a.y - b.y)); }'
            for _ in range(24):   # 二人が十分はなれるまで（最大 120 秒）
                J('FMA.sim(5)')
                if J(dist, found['ids'][:2]) > 64: break
            pg.wait_for_timeout(300)
            apart = J(dist, found['ids'][:2])
            if pg.is_visible('#panel button[data-act="gnext"]'):
                pg.click('#panel button[data-act="gnext"]'); pg.wait_for_timeout(500)
                ok(J('FM.UI.UI.sel') in found['ids'] and J('FM.UI.UI.sel') != first, '重なった願い：時間が進んで二人が %s px（町の座標）はなれても、▶ はクリックしたときの顔ぶれの次の人（%s）' % (apart, J('FM.UI.UI.sel')))
            else:
                ok(J('(ids) => ids.filter(id => { const a = FMA.S.agents.find(x => x.id === id); return a && !a.dead; }).length', found['ids']) < 2, '重なった願い：◀ ▶ が消えたのは、顔ぶれが 2 人より少なくなったときだけ')
            J('FMA.M.S.speed = 0')
            J('FMA.select("%s")' % first)
            ok(not J('document.querySelector("#panel .grp")'), 'ほかの方法で選びなおすと、◀ ▶ は出ない（一人のときに操作をふやさない）')
        else:
            ok(False, '重なった願いが見つからなかった')
        ok(not errs and J('FMA.err()') is None, 'ページのエラーなし %s' % errs[:3])
        b.close()
    ng = [m for c, m in RESULTS if not c]
    print('NG %d 件' % len(ng) if ng else 'すべて OK')
    sys.exit(1 if ng else 0)


if __name__ == '__main__':
    main()
