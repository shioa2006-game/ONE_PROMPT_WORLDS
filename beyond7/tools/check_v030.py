# v0.3.0 の確認（検証用）。毎回まっさらな一時プロファイルで行うので、ふだんのセーブには触れない
#   view  : 鑑賞モードの出入り（本物のマウスとキーボード）。建てられない・元の画面へもどる・知らせや夜市・エンディングを取りこぼさない
#   sizes : 画面の大きさ 7 種 × 文字の大きさ 3 種で、部品の重なりとはみ出し
#   state : 描画が町の中身（セーブ・乱数）を変えない、見た目が読みなおしても同じ、足もとがそろう
# 使い方: python tools/check_v030.py view|sizes|state SAVE.json [画像の出力先]
import json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
URL = 'file:///' + HERE + '/index.html'; KEY = 'fumiato_gakemachi_beyond7_save_v1'
PART, SAVE = sys.argv[1], sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else None
if OUT: os.makedirs(OUT, exist_ok=True)
R = []
def ok(c, t): R.append(bool(c)); print(('OK  ' if c else 'NG  ') + t, flush=True)

def boot(p, w, h):
    b = p.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': w, 'height': h}); pg.set_default_timeout(5000)
    pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.on('console', lambda m: pg.errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, open(SAVE, encoding='utf-8').read()]); pg.goto(URL); pg.wait_for_timeout(600)
    pg.click('#btnCont'); pg.wait_for_timeout(900); pg.evaluate('FMA.S.hint = null'); return b, pg

def view(p):
    b, pg = boot(p, 1366, 768); J = pg.evaluate; K = pg.keyboard; on = lambda: J('FM.Viewing.V.on'); n = lambda: J('FMA.S.w.structs.size')
    hud = lambda: J("getComputedStyle(document.getElementById('hud')).display")
    # 道具を持ったまま入る
    pg.click('.tool >> nth=0'); s0 = n(); K.press('c'); pg.wait_for_timeout(250)
    ok(on() and hud() == 'none' and J('FM.Render.R.clean') and J('FM.UI.UI.tool') is None, 'C で入る：道具・資材・灯の条件がしまわれ、道具は手からはなれる')
    ok(J('FM.UI.renderOpts().wish.on') is False, '願いの吹き出しもしまう')
    pg.mouse.move(500, 300); pg.mouse.down(); pg.mouse.move(620, 380, steps=6); pg.mouse.up(); pg.mouse.click(700, 400); pg.mouse.click(300, 500, button='right')
    for k in ('x', 'v', 'z', 'Control+z', 'p', 'h', 'g'): K.press(k)
    pg.wait_for_timeout(150)
    ok(on() and n() == s0 and J('FM.UI.UI.mode') is None and J("document.getElementById('modal').classList.contains('hidden')"), 'ドラッグ・クリック・X／V／Z／Ctrl+Z／P／H／G を押しても、建たない・こわれない・もどらない・窓が開かない')
    # 住民を追う
    q = J('''() => { const a = FMA.S.agents.find(a => !a.hidden && a.act && a.act.phase === 'do') || FMA.S.agents.find(a => !a.hidden); FMA.cam(a.x / 16 + 6, a.y / 16 - 4, 2); const r = FM.Render.R.dpr, s = FM.Render.worldToScreen(a.x, a.y - 8); return [a.id, s[0], s[1]]; }''')
    pg.mouse.move(q[1], q[2]); pg.wait_for_timeout(60); q2 = J('(id) => FMA.agentScreen(id)', q[0]); pg.mouse.click(q2[0], q2[1]); pg.wait_for_timeout(2600)
    who = J('FM.Viewing.V.who'); s = J('(id) => FMA.agentScreen(id)', who) if who else [0, 0]
    ok(who and abs(s[0] - 683) < 90 and 330 < s[1] < 560, '住民をクリックすると、その人を追いかける（%s・画面の %d, %d）' % (who, s[0], s[1]))
    K.press('Space'); pg.wait_for_timeout(100); t = J('FMA.S.time'); pg.wait_for_timeout(300); ok(J('FMA.S.speed') == 0 and J('FMA.S.time') == t, 'スペースで止まる')
    K.press('2'); ok(J('FMA.S.speedIdx') == 2, '2 で速さが変わる'); K.press('1')
    z = J('FM.Render.R.zd'); pg.mouse.wheel(0, -100); pg.wait_for_timeout(80); z1 = J('FM.Render.R.zd'); pg.mouse.wheel(0, 100); pg.mouse.wheel(0, 100); pg.wait_for_timeout(80); ok(z1 > z > J('FM.Render.R.zd'), 'ホイールで寄る・引く（%s → %s → %s）' % (z, z1, J('FM.Render.R.zd')))
    K.press('n'); pg.wait_for_timeout(700); w1 = J('FM.Viewing.V.who'); K.press('b'); pg.wait_for_timeout(700); ok(w1 != who and J('FM.Viewing.V.who') == who, 'N／B で次・前の住民へ（%s → %s → %s）' % (who, w1, J('FM.Viewing.V.who')))
    K.press('o'); pg.wait_for_timeout(900); ok(J('FM.Viewing.V.auto') and J('FM.Viewing.V.who'), 'O でおまかせが始まる'); pg.mouse.move(500, 300); pg.mouse.down(); pg.mouse.move(560, 330, steps=4); pg.mouse.up(); ok(not J('FM.Viewing.V.auto') and not J('FM.Viewing.V.who'), '手でカメラを動かすと、おまかせも追いかけもやめる')
    pg.wait_for_timeout(3700); ok(J("document.body.classList.contains('viewidle')"), '3秒ほど何もしないと、操作の帯も消える'); pg.mouse.move(400, 300); pg.wait_for_timeout(60); ok(not J("document.body.classList.contains('viewidle')"), 'マウスを動かすと帯がもどる')
    # 知らせ
    J("FMA.S.feed.push({ id: 900001, kind: 'lantern', big: true, title: 'ためしの灯', text: 'ためしの知らせ', cell: 5000 })"); pg.wait_for_timeout(200)
    ok(J("!document.getElementById('viewNote').classList.contains('hidden')") and J("document.getElementById('banner').classList.contains('hidden')"), '大事な知らせは、上に小さく出る（大きな板は出ない）')
    K.press('Escape'); pg.wait_for_timeout(400)
    ok(not on() and hud() != 'none' and J('FM.UI.UI.tool') == 'stairs' and not J('FM.Render.R.clean') and J("document.body.className.indexOf('view')") < 0, 'Esc でもどる：表示がそろい、持っていた道具もそのまま')
    ok('ためしの知らせ' in J("document.getElementById('feed').textContent"), '鑑賞中の知らせは、もどると左に並ぶ')
    # 板・目線・ふみあと表示の復元
    K.press('Escape'); J("FMA.select('piko')"); pg.wait_for_timeout(200); K.press('t'); pg.click('#btnView'); pg.wait_for_timeout(200); a = [J('FM.UI.UI.trailView'), J('!!FM.UI.UI.gaze'), J("document.getElementById('panel').offsetWidth")]
    pg.click('#viewBar [data-v=exit]'); pg.wait_for_timeout(300)
    ok(a == [False, False, 0] and J('FM.UI.UI.trailView') and J('FM.UI.UI.sel') == 'piko' and J("document.getElementById('panel').offsetWidth") > 0 and J('!!FM.UI.UI.gaze'), 'ボタンで出入り：住民の板・目線・ふみあと表示が、もとどおりになる')
    K.press('t'); K.press('Escape'); K.press('Escape')
    # 途中で朝のセーブ・夜市・エンディング（ここだけは、町の状態を直接変えて起こす）
    K.press('c'); J('FMA.S.wantSave = true'); pg.wait_for_timeout(200); ok(J('FMA.S.wantSave') is False and on(), '鑑賞中も、朝の自動セーブは行われる')
    J("(() => { const S = FMA.S; S.flags.marketSeen = 0; S.market.state = 'on'; S.market.count = 1; FMA.cam(40, 90, 2); })()"); pg.wait_for_timeout(2600); c = J('(FM.Render.R.cam.x + FM.Render.R.vw / FM.Render.R.zd / 2) / 16'); ok(on() and abs(c - 86) < 14, 'はじめての夜市が始まると、鑑賞のまま広場へ目が向く（x=%.0f）' % c)
    J('(() => { FMA.S.flags.ending = 1; FMA.S.flags.endingShown = 0; })()'); pg.wait_for_timeout(300); ok(not on() and J("document.body.classList.contains('cine')"), 'エンディングが始まると、鑑賞は自動で終わり、演出が始まる')
    K.press('c'); ok(not on(), 'エンディングの演出中は、鑑賞に入れない')
    pg.wait_for_timeout(14500); pg.click('#eCont'); pg.wait_for_timeout(300); ok(hud() != 'none' and not J("document.body.classList.contains('cine')"), '「町づくりをつづける」で、ふつうの画面にもどる')
    ok(not pg.errs and J('FMA.err()') is None, 'エラーなし %s' % pg.errs[:2]); b.close()

def sizes(p):
    b, pg = boot(p, 1280, 720); J = pg.evaluate
    J("FMA.S.hint = { id: 'x', text: 'ためしのヒント。二行くらいの長さがあると、板の大きさがわかる。' }")
    for w, h in ((1280, 720), (1363, 936), (1366, 768), (1536, 864), (1920, 1080), (2560, 1440), (1024, 640)):
        for u in (1, 1.15, 1.3):
            pg.set_viewport_size({'width': w, 'height': h}); J('(u) => { document.querySelector("#btnSet").click(); document.querySelector("button[data-ui=\'" + u + "\']").click(); FM.UI.closeModal(); if (FM.UI.UI.sel !== "piko") FMA.select("piko"); FM.UI.endGaze(); }', u); pg.wait_for_timeout(420)
            q = J('''() => { const g = (i) => { const e = document.getElementById(i); if (!e || e.classList.contains('hidden') || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
              const o = {}; for (const i of ['topL', 'lanterns', 'menuBtns', 'toolbar', 'miniWrap', 'panel', 'hint']) o[i] = g(i);
              const cut = [...document.querySelectorAll('#menuBtns button, #cats button, #ops button, .tool div')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent); return { o, cut, eff: FM.UI.UI.uiEff }; }''')
            o = q['o']; bad = []
            for k, r in o.items():
                if r and (r[0] < -1 or r[1] < -1 or r[2] > w + 1 or r[3] > h + 1): bad.append(k + 'がはみ出す' + str(r))
            hit = lambda a, c: a and c and a[0] < c[2] - 1 and c[0] < a[2] - 1 and a[1] < c[3] - 1 and c[1] < a[3] - 1
            for a, c in (('topL', 'lanterns'), ('topL', 'menuBtns'), ('toolbar', 'panel'), ('toolbar', 'miniWrap'), ('toolbar', 'hint'), ('panel', 'menuBtns'), ('topL', 'hint'), ('hint', 'panel')):
                if hit(o[a], o[c]): bad.append(a + '×' + c)
            J('FM.UI.setViewing(true)'); v = J("(() => { const r = document.getElementById('viewBar').getBoundingClientRect(); return [r.left, r.right, r.bottom]; })()"); J('FM.UI.setViewing(false)')
            if v[0] < 0 or v[1] > w or v[2] > h: bad.append('鑑賞の帯がはみ出す')
            ok(not bad and not q['cut'], '%d×%d・設定 %d%%（実際 %d%%）%s %s' % (w, h, round(u * 100), round(q['eff'] * 100), '／'.join(bad), q['cut'][:3]))
            if OUT and u in (1, 1.3): pg.wait_for_timeout(120); pg.screenshot(path=os.path.join(OUT, 'size_%dx%d_%d.jpg' % (w, h, round(u * 100))), type='jpeg', quality=80)
    ok(not pg.errs, 'エラーなし %s' % pg.errs[:2]); b.close()

def state(p):
    b, pg = boot(p, 1280, 720); J = pg.evaluate
    SER = "(() => { const d = JSON.parse(FM.Save.serialize(FMA.S)); delete d.savedAt; return JSON.stringify(d); })()"
    J("FMA.hold(true); FM.UI.setSpeed(0); FM.UI.UI.glide = null"); a = J(SER)
    J("(() => { const Z = FM.Render.zoomLevels(); for (let k = 0; k < 160; k++) { if (k % 20 === 0) FMA.cam(20 + k, 30 + (k * 7) % 70, Z[(k / 20) % Z.length]); FMA.step(1, 1 / 30); } FM.UI.setViewing(true); FMA.step(30, 1 / 30); FM.UI.setViewing(false); for (let k = 0; k < 6; k++) FM.Render.snapshot(FMA.S, 5000 + k * 900, 208, 130); })()"); c = J(SER)
    if a != c:
        A, C = json.loads(a), json.loads(c); print('  ちがう所:', [k for k in A if json.dumps(A[k]) != json.dumps(C.get(k))])
    ok(a == c, '止めたまま、カメラ・倍率・鑑賞・思い出帳の絵を動かしても、セーブの中身（乱数の状態をふくむ）が1文字も変わらない（%d 字）' % len(a))
    LOOK = '''() => { const h = (c) => { const s = c.toDataURL(); let n = 7; for (let k = 0; k < s.length; k += 3) n = (n * 31 + s.charCodeAt(k)) | 0; return n; }; const o = {};
      for (const s of FMA.S.w.structs.values()) if (s.kind === 'building') { const a = FM.Build.building(s, 0); for (const k of Object.keys(a)) if (a[k] instanceof HTMLCanvasElement) o[s.id + k] = h(a[k]); }
      for (const a of FMA.S.agents) { o[a.id] = h(FM.People.portrait(a, 'ok')); o[a.id + 'w'] = h(FM.People.sprite(a, 'walk', 0, '')); } return o; }'''
    l1 = J(LOOK); J('FM.Save.save(FMA.S)'); pg.goto(URL); pg.wait_for_timeout(500); pg.click('#btnCont'); pg.wait_for_timeout(500); l2 = J(LOOK); same = sum(1 for k in l1 if l1[k] == l2.get(k))
    ok(same == len(l1), 'セーブして読みなおしても、建物と住民の見た目が同じ（%d / %d 枚）' % (same, len(l1)))
    q = J('''() => { const o = {}; for (const a of FMA.S.agents) { const c = FM.People.sprite(a, 'idle', 0, ''), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let y = c.height - 1; for (; y > 0; y--) { let n = 0; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 200) n++; if (n > 4) break; } /* 杖の先や垂れた葉（2画素幅）は足に数えない */ o[a.id] = y - FM.People.FY; } return o; }''')
    ok(max(q.values()) - min(q.values()) <= 1, '立ち姿の足もとの高さが、全員そろっている（基準との差 %s〜%s 画素）' % (min(q.values()), max(q.values())))
    q = J('''() => { const S = FMA.S, D = []; const f = new Set(S.agents.map(a => { const c = FM.People.sprite(a, 'idle', 0, ''); return c.toDataURL().length + c.toDataURL().slice(200, 900); })); return [S.agents.length, f.size]; }'''); ok(q[0] == q[1], '住民 %d 人の姿が、すべてちがう（%d とおり）' % tuple(q))
    ok(not pg.errs, 'エラーなし %s' % pg.errs[:2]); b.close()

with sync_playwright() as p: {'view': view, 'sizes': sizes, 'state': state}[PART](p)
print('すべて OK' if all(R) else 'NG %d 件' % R.count(False)); sys.exit(0 if all(R) else 1)
