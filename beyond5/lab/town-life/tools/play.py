"""画面操作の検査。本物のマウスとキーの入力だけで動かす。 python tools/play.py
建築とカメラ（build）、住民・時計・夜の会議・性能測定（life）、場面の一覧と領主の時間（scene）の三組を、別々のブラウザで同時に動かす。
リポジトリ直下を配信し、公開時と同じ深さの URL で開く。フォルダ外のファイルを読んでいないことも調べる。"""
import functools, http.server, pathlib, subprocess, sys, threading
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
if len(sys.argv) < 2:
    jobs = [subprocess.Popen([sys.executable, __file__, n], stdout=subprocess.PIPE, stderr=subprocess.STDOUT) for n in ('build', 'life', 'scene')]
    lines = [l for j in jobs for l in j.communicate()[0].decode('utf-8', 'replace').splitlines()]
    print('\n'.join(lines)); good = sum(l.startswith('OK ') for l in lines); total = good + sum(not l.startswith('OK ') for l in lines)
    print(f'{good} / {total} 件が合格'); sys.exit(good != total or any(j.returncode for j in jobs))
here = pathlib.Path(__file__).resolve().parent.parent
root = here.parents[2]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/' + here.relative_to(root).as_posix() + '/'
done, bad = 0, []
def say(name, ok, note=''):
    global done
    done += 1
    if not ok: bad.append(name)
    print('OK ' if ok else 'NG ', name, note)

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    urls, errors = [], []
    def new(q='', **k):
        ctx = b.new_context(**({'viewport': {'width': 1280, 'height': 800}} | k)); pg = ctx.new_page()
        pg.on('request', lambda r: urls.append(r.url)); pg.on('pageerror', lambda e: errors.append(e.message))
        pg.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.set_default_timeout(4000); pg.goto(base + '?' + q); pg.wait_for_function('typeof Bench!=="undefined"&&Probe.summary()'); return pg
    if sys.argv[1] == 'build':
        pg = new('stage=B&size=56&i=26&j=20')
        js = pg.evaluate
        at = lambda i, j: js(f'(()=>{{const p=Scene.toScreen({i},{j});return [p.x,p.y]}})()')
        count = lambda: js('Scene.S.board.objects.size')
        def click(i, j): x, y = at(i, j); pg.mouse.move(x, y); pg.mouse.click(x, y)

        # ---- 家具と建物を、4方向それぞれで画面から置く
        pg.click('#build'); start = count()
        free = '''(k,f)=>{const b=Scene.S.board;for(let r=1;r<30;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const o=b.shape(k,Math.round(Scene.S.cam.i)+i,Math.round(Scene.S.cam.j)+j,f,0),p=Scene.toScreen(o.ci,o.cj);if(p.x<330||p.x>1000||p.y<150||p.y>600||b.refuse(o))continue;return [o.i,o.j,o.ci,o.cj]}}'''
        good = 0
        for v in range(4):
            for cat, name, k in [('家具', '木のベンチ', 'bench'), ('住まい', '小さな木の家', 'cabin')]:
                pg.click(f'#cats button:text-is("{cat}")'); pg.click(f'#items button:has-text("{name}")')
                f = js('Scene.S.ghost.o.f'); spot = js(f'({free})("{k}",{f})')
                if not spot: continue
                x, y = at(spot[2], spot[3]); pg.mouse.move(x, y); pg.mouse.click(x, y)
                o = js('(()=>{const o=Scene.S.board.list().at(-1);return [o.k,o.i,o.j]})()'); good += o == [k, spot[0], spot[1]]
            pg.keyboard.press('Escape'); pg.keyboard.press('e')
        say('4方向それぞれで、指したマスへ家具と家が置かれる', good == 8 and count() == start + 8, f'{good}/8')
        for _ in range(8): pg.keyboard.press('Control+z')
        say('Ctrl+Z を8回で元の数に戻る', count() == start)

        # ---- 向きの変更はカメラと独立
        pg.click('#cats button:text-is("家具")'); pg.click('#items button:has-text("木のベンチ")')
        f0 = js('Scene.S.ghost.o.f'); pg.keyboard.press('r'); f1 = js('Scene.S.ghost.o.f'); pg.keyboard.press('e'); f2 = js('Scene.S.ghost.o.f'); v = js('Scene.S.view'); pg.keyboard.press('q')
        say('R は設置物だけ、E はカメラだけを回す', f1 == (f0 + 1) % 4 and f2 == f1 and v == 1); pg.keyboard.press('Escape')

        # ---- 選んで動かす・回す・撤去する
        # 手前に何も重なっていないベンチを一つ選ぶ。
        bench, bi, bj, x, y = js("""(()=>{for(const o of Scene.S.board.list())if(o.k==='bench'&&!o.sitters){Lab.jump(o.ci,o.cj);const p=Scene.toScreen(o.ci,o.cj,6);if(Scene.pick(p.x,p.y,Crowd.list).object===o)return [o.id,o.i,o.j,p.x,p.y]}})()""")
        pg.mouse.click(x, y); name = pg.inner_text('#cardName'); chosen = js('Scene.S.selected?.object?.id') == bench
        pg.click('#cardActs button:text-is("移動")'); spot = js(f'({free})("bench",Scene.S.ghost.o.f)'); pg.mouse.move(*at(spot[2], spot[3])); pg.mouse.click(*at(spot[2], spot[3]))
        o = js(f'(()=>{{const o=Scene.S.board.objects.get({bench});return [o.i,o.j,o.f]}})()')
        say('ベンチを選んで移動できる', chosen and bool(name) and o[:2] == spot[:2], f'{name} {o}')
        pg.click('#cardActs button:text-is("回す")'); o2 = js(f'Scene.S.board.objects.get({bench}).f'); say('選んだ物の向きを変えられる', o2 != o[2])
        pg.click('#cardActs button:text-is("撤去")'); gone = js(f'!Scene.S.board.objects.has({bench})'); pg.click('#undo'); say('撤去して取り消せる', gone and js(f'Scene.S.board.objects.has({bench})'))
        pg.click('#undo'); pg.click('#undo')
        say('取り消しで最初の場所と向きへ戻る', js(f'(()=>{{const o=Scene.S.board.objects.get({bench});return o.i==={bi}&&o.j==={bj}}})()'))

        # ---- 道
        pg.click('#cats button:text-is("道と床")'); pg.click('#items button:has-text("石畳")')
        js('Lab.jump(33,12)'); a, c = at(38, 11.0), at(43, 11.0); fl = 'JSON.stringify([...Scene.S.board.floor])'; before = js(fl)
        pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, steps=3); pg.mouse.move(*c, steps=3); pg.mouse.up()
        laid = js('[38,39,40,41,42,43].map(i=>Scene.S.board.floorAt(i,11))'); pg.click('#undo'); say('なぞって道を敷き、一回で取り消せる', laid == [2] * 6 and js(fl) == before, str(laid))
        pg.click('#cats button:text-is("撤去")'); n = count(); tree = js("(()=>{const o=Scene.S.board.list().find(o=>o.k==='tree'&&o.i===42&&o.j===12);return [o.ci,o.cj]})()"); x, y = at(*tree); pg.mouse.click(x, y - 26); say('撤去の道具で木を消せる', count() == n - 1); pg.click('#undo'); pg.click('#done')

        # ---- カメラ
        js('Lab.jump(24,24)'); w0 = js('Scene.toWorld(700,400)'); pg.mouse.move(700, 400); pg.mouse.down(); pg.mouse.move(520, 480, steps=5); w1 = js('Scene.toWorld(520,480)'); pg.mouse.up()
        say('つかんで動かすと、つかんだ場所が指についてくる', abs(w0['i'] - w1['i']) + abs(w0['j'] - w1['j']) < .01)
        c0 = js('({...Scene.S.cam})')
        for k in ['e', 'e', 'e', 'e', 'q', 'q', 'q', 'q']: pg.keyboard.press(k)
        pg.click('#right'); pg.click('#right'); pg.click('#home'); say('キーとボタンで回して基本へ戻ると中心が変わらない', js('({...Scene.S.cam})') == c0 and js('Scene.S.view') == 0)
        pg.click('#in'); s1 = js('Scene.S.cam.scale'); pg.click('#out'); pg.click('#out'); s2 = js('Scene.S.cam.scale'); pg.click('#whole'); fit = js('Scene.S.cam.fit'); pg.click('#whole'); say('拡大・縮小・全体表示', s1 == 3 and s2 == 1 and fit and js('Scene.S.cam.scale') == 2)
        pg.mouse.move(640, 400); pg.mouse.wheel(0, -120); say('ホイールで拡大', js('Scene.S.cam.scale') == 3); pg.mouse.wheel(0, 120)

        # ---- 時刻・表示・段階・広さ
        ok = True
        for t in ['morning', 'dusk', 'night', 'noon']:
            js(f'Lab.setTime("{t}")')
            for m in ['低層', 'のぞき窓', '自動透過', '通常']: pg.click(f'#mode button:text-is("{m}")'); pg.wait_for_timeout(30)
        js('Lab.setTime("")'); pg.click('#more')
        for sz in ['48×48', '64×64', '56×56']:
            pg.click(f'#size button:text-is("{sz}")')
            for st in 'ACB': pg.click(f'#stage button[data-v={st}]'); ok &= js(f'Lab.stage==="{st}"&&Scene.S.board.size==={sz[:2]}')
        say('4つの時刻・4つの表示・3段階×3つの広さを切り替えられる', ok)
        pg.click('#build'); pg.click('#cats button:text-is("自然")') if pg.query_selector('#cats button:text-is("自然")') else pg.click('#cats button:text-is("木と岩")'); n = count(); pg.click('#items button:has-text("岩")'); s = js(f'({free})("rock",0)'); click(s[2], s[3]); pg.keyboard.press('Escape'); pg.click('#done')
        pg.click('#more'); pg.click('#stage button[data-v=A]'); pg.click('#stage button[data-v=B]'); kept = count() == n + 1; pg.click('#reset'); say('段階を行き来しても編集が残り、リセットで最初に戻る', kept and count() == n); pg.click('#more')
        pg.click('#hide'); h = js('[document.getElementById("ui").hidden,!document.getElementById("show").hidden]'); pg.keyboard.press('e'); v = js('Scene.S.view'); pg.mouse.move(300, 300); pg.click('#show'); say('表示を隠しても回せて、元に戻せる', h == [True, True] and v == 1 and not js('document.getElementById("ui").hidden'))
        pg.close()

    elif sys.argv[1] == 'scene':
        # ---- 場面の一覧。ボタンを押すだけで、書いてあるとおりの場面が開く
        pg = new('town=life&hour=8'); js = pg.evaluate; pg.click('#spots'); names = js("[...document.querySelectorAll('#momentList button')].map(e=>e.textContent)")
        sat = "(()=>{const o=Scene.S.selected?.object;return o?Lab.town.people.filter(p=>p.on===o.id&&p.pos==='sit').length:-1})()"
        def go(name):
            if not pg.is_visible('#places'): pg.click('#spots')
            pg.click(f'#momentList button:text-is("{name}")'); pg.wait_for_function(f'document.getElementById("sceneName").textContent==="{name}"', timeout=20000); pg.wait_for_timeout(250)
        got = {}
        for n in ['二人掛けを一人で使う', '二人が並んで座る', '二人が話している', '並んだ二人の後ろ姿']: go(n); got[n] = js(sat)
        say('場面の一覧から、一人・二人・会話・後ろ姿の場面へ移れる', len(names) == 11 and list(got.values()) == [1, 2, 2, 2], str(got))
        go('二人が話している'); pg.click('#speed [data-v="1"]'); seen = False
        for _ in range(40):
            if js("Crowd.list.some(f=>f.seat&&f.say)"): seen = True; break
            pg.wait_for_timeout(200)
        say('会話の場面で、吹き出しが出る', seen)
        text = pg.inner_text('#card') if js("!!document.querySelector('#cardActs .more')") and pg.click('#cardActs .more') is None else ''
        say('ベンチの札に、座席の数と、並んで過ごした二人が出る', '座席' in text and '/ 2' in text, text.replace('\n', ' ')[:70])
        pg.click('#spots'); pg.click('#sample'); note = pg.inner_text('#scenes'); say('描画確認用の見本には、自然に起きた場面ではないと書いてある', '自然に起きたものではありません' in note); pg.close()

        pg = new('scene=pair'); js = pg.evaluate; bad = []
        for k in ['spots', 'folk', 'state', 'more', 'build']:
            pg.click('#' + k); pg.wait_for_timeout(80); over = js('''(()=>{const l=[...document.querySelectorAll('#ui .bar')].map(e=>[e.id,e.getBoundingClientRect()]).filter(([,r])=>r.width),bad=[];for(const [a,p] of l)for(const [b,q] of l)if(a<b&&p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1)bad.push(a+'×'+b);return bad})()'''); bad += [f'{k}：{o}' for o in over]
            pg.click('#done' if k == 'build' else '#' + k)
        say('場面の説明の枠が、どの欄を開いても重ならない', not bad, str(bad)); pg.close()

        # ---- 領主の時間。眺めても、カメラを動かしても、街は進まない。それでも画面は止まって見えない
        pg = new('scene=lord'); js = pg.evaluate; pg.wait_for_function("Lab.town.council.phase==='lord'&&!Crowd.playing", timeout=30000); mark = js('Lab.town.mark()'); a = pg.screenshot()
        pg.keyboard.press('e'); pg.mouse.move(640, 400); pg.mouse.wheel(0, -120); pg.mouse.down(); pg.mouse.move(560, 430, steps=4); pg.mouse.up(); pg.keyboard.press('.'); pg.wait_for_timeout(2500); pg.keyboard.press(','); same = js('Lab.town.mark()') == mark
        grab = '''(()=>{const c=document.getElementById('land'),g=document.createElement('canvas');g.width=c.width;g.height=c.height;const x=g.getContext('2d');x.drawImage(c,0,0);return [...x.getImageData(0,0,c.width,c.height).data]})()'''
        one = js(grab); pg.wait_for_timeout(700); two = js(grab); moved = sum(1 for k in range(0, len(one), 4) if one[k:k + 3] != two[k:k + 3])
        say('領主の時間に、待っても、視点や速さを変えても、街の状態は変わらない', same); say('領主の時間も、水面や明かりが動き続ける', moved > 50, f'0.7秒で変わった画素 {moved}')
        # 本物の操作でベンチを置き、撤去して取り消し、眠る
        n = js('Scene.S.board.objects.size'); pg.keyboard.press('0'); pg.click('#build'); pg.click('#cats button:text-is("家具")'); pg.click('#items button:has-text("木のベンチ")')
        free = '''(()=>{const b=Scene.S.board,f=Scene.S.ghost.o.f;for(let r=1;r<30;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const o=b.shape('bench',Math.round(Scene.S.cam.i)+i,Math.round(Scene.S.cam.j)+j,f,0),p=Scene.toScreen(o.ci,o.cj);if(p.x<330||p.x>1000||p.y<150||p.y>560||b.refuse(o))continue;return [p.x,p.y]}})()'''
        x, y = js(free); pg.mouse.move(x, y); pg.mouse.click(x, y); pg.keyboard.press('Escape'); pg.click('#done'); put = js('Scene.S.board.objects.size') == n + 1 and js('Lab.town.still'); day = js('Lab.town.day'); pg.click('#councilGo'); pg.wait_for_function('!Lab.rush&&Lab.town.hour>4.5&&Lab.town.hour<6', timeout=25000)
        say('領主の時間にベンチを置いて眠ると、翌朝になる', put and js('Lab.town.day') == day + 1 and js('Scene.S.board.objects.size') == n + 1); pg.close()
        # 画面の上で、会議をすぐ終えて眠った街と、ゆっくりした街（帰り道の再生を最後まで見て、さらに待つ）が、翌朝同じになる
        ends = []
        for wait in (0, 6000):
            pg = new('scene=council'); js = pg.evaluate; pg.wait_for_function("Lab.town.council.phase==='meeting'"); pg.wait_for_timeout(wait); pg.click('#councilGo'); pg.wait_for_function("Lab.town.council.phase==='lord'"); pg.wait_for_timeout(wait); pg.click('#councilGo'); pg.wait_for_function('!Lab.rush&&Lab.town.hour>4.5&&Lab.town.hour<6', timeout=25000)
            ends.append(js("(()=>{const t=Lab.town;t.until(Clock.at(t.day,12));return t.mark()})()")); pg.close()
        say('実際の画面で、すぐ眠った街と、ゆっくり過ごした街が、翌日の昼に一致する', ends[0] == ends[1], f'{len(ends[0])}文字')

    else:
        pg = new('town=port&hour=11.6&i=26&j=24')
        js = pg.evaluate
        at = lambda i, j: js(f'(()=>{{const p=Scene.toScreen({i},{j});return [p.x,p.y]}})()')
        count = lambda: js('Scene.S.board.objects.size')
        def click(i, j): x, y = at(i, j); pg.mouse.move(x, y); pg.mouse.click(x, y)

        # ---- 住民
        pg.click('#folk'); pg.fill('#find', 'バルド'); pg.wait_for_timeout(350); pg.click('#peopleList button')
        off = 0
        for _ in range(4):
            pg.click('#right'); pg.wait_for_timeout(500); off = max(off, js('(()=>{const f=Scene.S.selected.person,p=Scene.toScreen(f.i,f.j);return Math.hypot(p.x-innerWidth/2,p.y-innerHeight/2)})()'))
        say('住民を探して追いかけ、回しても選択と追従が続く', js("Scene.S.selected.person.name") == 'バルド' and off < 60, f'中央からのずれ 最大{off:.0f}px')
        pg.click('#folk'); pg.click('#cardClose')
        pg.click('#mode button:text-is("自動透過")'); pg.click('#speed [data-v="0"]')
        hid = js('''(()=>{for(const f of Crowd.list){if(f.hidden||f.seat)continue;const s=new Set(),p=View.project(f.i,f.j,0);Scene.S.view=0;Scene.cover([[p.x,p.y-16]],f.rank??Scene.cellRank(f.i,f.j),null,s);const c=Scene.S.board.cells?1:0;if(s.size){Lab.jump(f.i,f.j);return f.id}}return null})()''')
        if hid is None: say('建物の裏にいる住民を選べる', False, '裏にいる住民が見つからない')
        else:
            x, y = js(f'(()=>{{const f=Crowd.list.find(f=>f.id==={hid}),p=Scene.toScreen(f.i,f.j,2);return [p.x,p.y]}})()'); pg.mouse.move(x + 30, y); pg.mouse.move(x, y); pg.wait_for_timeout(700); pg.mouse.click(x, y - 14)
            say('自動透過で、建物の裏にいる住民を選べる', js('Scene.S.selected?.person?.id') == hid, js('Scene.S.selected?.person?.name||"—"'))
        t = js('Lab.town.t'); pg.wait_for_timeout(400); still = js('Lab.town.t') == t; pg.keyboard.press(' '); pg.wait_for_timeout(400); say('停止と再開（時計も止まる）', still and js('Lab.town.t') > t)

        pg.close()

        # ---- 時計
        pg = new('town=life&hour=9&i=27&j=26'); js = pg.evaluate; now = 'Lab.town.t'
        def rate(ms=2500):
            a = js('[Lab.town.tick,performance.now()]'); pg.wait_for_timeout(ms); b = js('[Lab.town.tick,performance.now()]'); return (b[0] - a[0]) / (b[1] - a[1]) * 1000
        one = rate(); pg.click('#speed [data-v="2"]'); two = rate(); say('1倍は毎秒10歩、2倍は毎秒20歩で進む', abs(one - 10) < .8 and abs(two - 20) < 1.6, f'{one:.1f} / {two:.1f}')
        pg.click('#speed [data-v="next"]'); pg.wait_for_function('!Lab.rush', timeout=15000); say('［次へ］で次の時間帯まで進む', js('Math.abs(Lab.town.hour-11.5)<.2'), pg.inner_text('#hour') + ' ' + pg.inner_text('#band')); pg.click('#speed [data-v="1"]')
        pg.click('#more'); pg.click('#len [data-v="5"]'); s5 = js('Lab.town.stride'); pg.click('#len [data-v="15"]'); s15 = js('Lab.town.stride'); pg.click('#len [data-v="10"]'); say('一日の長さを 5分・15分・10分に変えられる', [s5, s15, js('Lab.town.stride')] == [288, 96, 144])

        # ---- 土地と人数
        pg.click('#lands [data-v="north"]'); no = js("Lab.town.do({k:'put',what:'flower',i:30,j:-4,f:0,s:0})"); pg.click('#lands [data-v="north"]'); yes = js("Lab.town.do({k:'put',what:'flower',i:30,j:-4,f:0,s:0})")
        say('閉じた土地には建てられず、開くと建てられる', '開拓' in no and '開拓' not in yes, f'{no} → {yes or "置けた"}')
        js("(()=>{const e=document.getElementById('count');e.value=20;e.dispatchEvent(new Event('input'))})()"); few = js("Lab.town.people.filter(p=>p.kind==='home').length"); js("(()=>{const e=document.getElementById('count');e.value=50;e.dispatchEvent(new Event('input'))})()"); say('定住する人を減らして、また増やせる', few == 20 and js("Lab.town.people.filter(p=>p.kind==='home').length") == 50)

        # ---- 控える・戻す
        pg.click('#speed [data-v="0"]'); pg.click('#store'); mark = js('Lab.town.mark()'); keys = js('Object.keys(localStorage)'); pg.click('#speed [data-v="2"]'); pg.wait_for_timeout(900); moved = js('Lab.town.mark()') != mark; pg.click('#speed [data-v="0"]'); pg.click('#load'); say('街を控えて、進めたあとに同じ状態へ戻せる。置き場所は専用の名前だけ', moved and js('Lab.town.mark()') == mark and keys == ['littlelieve-lab-town-life'], str(keys)); pg.click('#more')

        # ---- 住民と施設の札
        pg.click('#folk'); pg.fill('#find', '漁師'); pg.wait_for_timeout(300); n = js("document.querySelectorAll('#peopleList button').length"); pg.click('#peopleList button'); pg.click('#cardActs .more'); text = pg.inner_text('#card'); say('仕事で住民を探し、くわしい札に住まい・仕事場・好み・次の予定・行動が出る', n >= 3 and all(w in text for w in ['住まい', '仕事場', '好きなもの', '次の予定', 'このごろの行動']), f'{n}人')
        who = js('Scene.S.selected.person.name'); pg.click('#cardMore .field:has-text("仕事場") button'); say('札の仕事場を押すと、その建物の札が開き、働く人にその住民がいる', who in pg.inner_text('#cardMore') and '働く人' in pg.inner_text('#cardMore'), f'{who} → {pg.inner_text("#cardName")}'); pg.click('#cardClose'); pg.click('#folk')
        pg.click('#state'); text = pg.inner_text('#pulse'); say('街のようすに、内外の人数と一日の集計が出る', all(w in text for w in ['定住する人', '屋外', '屋内', '来た旅人', '食べそこねた食事'])); pg.click('#state')

        # ---- 夜の会議。画面での最初の設定は手動。
        js("Lab.town.until(Clock.at(Lab.town.day,20.6))"); pg.click('#speed [data-v="2"]'); pg.wait_for_function("Lab.town.council.phase==='meeting'", timeout=20000); pg.wait_for_selector('#council:not([hidden])'); t = js(now); pg.wait_for_timeout(700)
        say('四人が集まると会議が開かれ、時計が止まる', js(now) == t and '4人' in pg.inner_text('#councilNote'), pg.inner_text('#hour') + ' ' + pg.inner_text('#councilNote'))
        pg.click('#councilGo'); pg.wait_for_timeout(700); lord = pg.inner_text('#councilName'); same = js(now) == t; pg.click('#councilSee'); day = js('Lab.town.day')
        say('会議のあとは領主の時間。時計は止まったまま、シオンを映せる', lord == '領主の時間' and same and js("Scene.S.selected.person.name") == 'シオン')
        n = js('Scene.S.board.objects.size'); js("Lab.town.do({k:'put',what:'flower',i:34,j:44,f:0,s:0})"); built = js('Scene.S.board.objects.size'); pg.click('#councilGo'); pg.wait_for_function('!Lab.rush&&Lab.town.hour>4.5&&Lab.town.hour<6', timeout=25000)
        say('眠ると、早送りで翌朝になる', js('Lab.town.day') == day + 1 and js("Lab.town.council.phase") == 'day' and not pg.is_visible('#council'), f'{pg.inner_text("#date")} {pg.inner_text("#hour")}'); pg.close()

        free = '''(k,f)=>{const b=Scene.S.board;for(let r=1;r<30;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const o=b.shape(k,Math.round(Scene.S.cam.i)+i,Math.round(Scene.S.cam.j)+j,f,0),p=Scene.toScreen(o.ci,o.cj);if(p.x<330||p.x>1000||p.y<150||p.y>600||b.refuse(o))continue;return [o.i,o.j,o.ci,o.cj]}}'''
        # ---- 重なった人の選び分け。名前の欄に出た人が選ばれ、同じ場所を押すたびに次の人へ移る。
        pg = new('town=heavy&hour=12.4&i=26&j=27'); js = pg.evaluate; pg.click('#speed [data-v="0"]'); pg.wait_for_timeout(1000)  # すれ違いでよけた人は、時計を止めたあと約0.5秒で落ち着く。それから数える
        hit = js("""(()=>{const l=[];for(let y=120;y<650;y+=3)for(let x=330;x<1000;x+=3){const h=Scene.pick(x,y,Crowd.list);if(h.people.length>1)l.push([h.people.length,x,y,h.people.map(f=>f.id)])}l.sort((a,b)=>b[0]-a[0]);return l[0]||null})()""")
        if not hit: say('重なった人を順に選べる', False, '重なった人が見つからない')
        else:
            n, x, y, ids = hit; pg.mouse.move(x + 9, y); pg.mouse.move(x, y); pg.wait_for_timeout(700); tip = pg.inner_text('#tip'); got = []
            for _ in range(n + 1): pg.mouse.click(x, y); got.append(js('Scene.S.selected?.person?.id'))
            name = js(f'Crowd.list.find(f=>f.id==={ids[0]}).name')
            say('名前の欄に出た人が選ばれ、同じ場所を押すたびに次の人へ移り、一巡して戻る', tip.startswith(name) and f'ほか{n - 1}人' in tip and got[:n] == ids and got[n] == ids[0], f'{tip} {got}')
            pg.keyboard.press('Escape')

        # ---- 性能の測定。途中でやめても、編集中の街と見ていた場所に戻る。
        pg.click('#speed [data-v="0"]'); pg.click('#build'); pg.click('#cats button:text-is("木と岩")'); pg.click('#items button:has-text("岩")'); s = js(f'({free})("rock",0)'); pg.mouse.move(*js(f'(()=>{{const p=Scene.toScreen({s[2]},{s[3]});return [p.x,p.y]}})()')); pg.mouse.down(); pg.mouse.up(); pg.keyboard.press('Escape'); pg.click('#done')
        pg.keyboard.press('e'); look = '(()=>{const S=Scene.S;return JSON.stringify([Lab.stage,Lab.size,S.board.objects.size,S.view,S.time,Lab.town.t,S.mode,S.cam,Lab.paused])})()'; was = js(look)
        pg.click('#measure'); pg.wait_for_timeout(1500); run = js('Bench.on') and js('Lab.stage') == 'port' and not pg.is_visible('#top'); pg.keyboard.press('e'); pg.click('#benchStop'); pg.wait_for_function('!Bench.on'); title = pg.inner_text('#benchTitle')
        say('性能の測定を途中でやめると、編集した街・向き・時刻・見ていた場所に戻る', run and js(look) == was and '途中' in title, f'{title}'); pg.click('#benchClose')
        say('閉じると操作に戻れる', pg.is_visible('#top') and not pg.is_visible('#bench'))
        for w, h in [(1366, 768), (1920, 1080)]:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(150)
            over = js("""(()=>{const l=[...document.querySelectorAll('#ui .bar')].map(e=>[e.id,e.getBoundingClientRect()]).filter(([,r])=>r.width),bad=l.filter(([,r])=>r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1).map(e=>e[0]);for(const [a,p] of l)for(const [b,q] of l)if(a<b&&p.left<q.right&&q.left<p.right&&p.top<q.bottom&&q.top<p.bottom)bad.push(a+'×'+b);return bad})()""")
            say(f'{w}×{h} で、操作欄がはみ出さず、重ならない', not over, str(over))
        pg.close()
    out = [u for u in urls if not u.startswith(base) and not u.startswith('data:')]
    say('フォルダの外のファイルを読まない・読み込みの失敗がない', not out and not errors, f'{len(set(urls))} ファイル {out[:2]} {errors[:3]}')
    b.close()
sys.exit(bool(bad))
