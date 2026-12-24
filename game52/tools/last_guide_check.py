# 終盤の案内（竜の頭 → 最後のひと転がり）の検査。準備だけ内部から行い、確かめる操作は本物のキーとマウスで行う。
#   python tools/last_guide_check.py [組の番号 1〜5。省くと全部] [--size 1280x720]
# 毎回まっさらな一時プロファイルで開くので、ふだんのセーブデータには触れない。
import sys, pathlib, argparse, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); here = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser(); ap.add_argument('groups', nargs='?', default='1,2,3,4,5'); ap.add_argument('--size', default='1280x720'); A = ap.parse_args(); W, H = map(int, A.size.split('x'))
URL = (here.parent / 'index.html').as_uri(); bad = 0; total = 0
PREP = """(phase)=>{T52.start();T52.at(5,true,[1,2]);const a=__HO,s=a.sim,g=s.g;g.loose.forEach((q,i)=>{s.looseSt[i]=2});g.rocks.forEach((r,i)=>{s.rockSt[i]=0});if(phase!=='dig')s.wake(5);s.ev.length=0;a.view.waves.length=0;a.tut={placed:1,woke:1,rolled:9,curl:1,drop:1,hop:1};s.p.x=1390;s.p.y=3290;s.p.vx=s.p.vy=0;if(phase==='head'){s.phase='head';s.p.x=1200;s.p.y=3300}a.view.settle();a.view.snap();
 window.C={start:0,swing:0,toast:0};const e0=a.event;a.event=(e)=>{if(e.t==='ridestart')C.start++;if(e.t==='swing')C.swing++;return e0(e)};const t0=a.ui.toast.bind(a.ui);a.ui.toast=(...q)=>{if(/たまご|ことり/.test(q[0]))C.toast++;return t0(...q)}}"""
LOOK = """()=>{const a=__HO,s=a.sim,vis=(q)=>{const e=document.querySelector(q);if(!e||!e.offsetWidth)return null;let o=1;for(let n=e;n&&n.id!=='app';n=n.parentElement){const c=getComputedStyle(n);if(c.visibility==='hidden')return null;o*=+c.opacity}return o>.05?{t:e.innerText.replace(/\\s+/g,' ').trim(),o:Math.round(o*100)/100,r:[...['left','top','right','bottom'].map(k=>Math.round(e.getBoundingClientRect()[k]))]}:null};
 return {mode:a.mode,phase:s.phase,ball:s.p.ball,x:Math.round(s.p.x),y:Math.round(s.p.y),goal:vis('#goal'),goalGo:vis('#goal .go'),egg:vis('#egg'),eggGo:vis('#egg .go'),hint:vis('#hint'),keys:vis('#keys'),c:window.C,eggT:a.view.eggT,cls:document.querySelector('#goal').className,err:a.lastErr||null}}"""


def ok(name, cond, info=''):
    global bad, total
    total += 1; bad += 0 if cond else 1; print('○' if cond else '×', name, '' if cond else info, flush=True)


with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])

    def page(phase, save=None):
        pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
        if save: pg.add_init_script(f"if(!sessionStorage.x){{sessionStorage.x=1;localStorage.setItem('opw.game52.honeokoshi.v1',{json.dumps(save)})}}")
        pg.goto(URL); pg.wait_for_timeout(1000); pg.add_script_tag(path=str(here / 'shot_lib.js')); pg.evaluate('()=>{__HO.noBlur=true}')
        if save is None: pg.locator('#title button').first.click(); pg.wait_for_timeout(250); pg.evaluate(PREP, phase); pg.wait_for_timeout(500)
        return pg
    look = lambda pg: pg.evaluate(LOOK)
    put = lambda pg, x, y, ms=900: (pg.evaluate('([x,y])=>{const p=__HO.sim.p;p.x=x;p.y=y;p.vx=p.vy=0;p.ball=false;__HO.view.snap()}', [x, y]), pg.wait_for_timeout(ms))
    egg = lambda pg: pg.evaluate('()=>__HO.view.toScreen(330,__HO.view.nestY-54)')
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)

    def click(pg, xy, n=1, gap=60, button='left'):
        pg.mouse.move(*xy)
        for _ in range(n): pg.mouse.down(button=button); pg.wait_for_timeout(40); pg.mouse.up(button=button); pg.wait_for_timeout(gap)

    def g1():  # 初めての到達・イベント・30秒の放置
        pg = page('arrive'); pg.keyboard.down('KeyA'); [pg.wait_for_timeout(50) for _ in range(60) if look(pg)['mode'] != 'cine']; pg.keyboard.up('KeyA'); q = look(pg); ok('竜の頭でイベントが始まる', q['mode'] == 'cine' and q['phase'] == 'head', q)
        pg.wait_for_timeout(700); q = look(pg); ok('イベント中は、案内もボタンも出ない', not q['goal'] and not q['egg'], q); r = pg.evaluate("()=>{const r=document.querySelector('#goal').getBoundingClientRect();return [r.left+r.width*.7,r.top+r.height/2]}"); pg.keyboard.press('KeyE'); click(pg, r); pg.wait_for_timeout(200); ok('イベント中の E とクリックでは始まらない', look(pg)['phase'] == 'head')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(900); q = look(pg); ok('イベントを飛ばしても、目標と E のボタンが出る', q['mode'] == 'play' and q['goalGo'] and '骨の音を届けよう' in q['goal']['t'] and '最後のひと転がり' in q['goal']['t'], q)
        ok('下の操作一覧にも E がある', 'E 最後のひと転がり' in q['keys']['t'], q['keys']); pg.wait_for_timeout(31000); q = look(pg); ok('31秒たっても、目標は薄くならない', q['goal'] and q['goal']['o'] == 1 and q['goalGo'], q); pg.keyboard.press('KeyE'); pg.wait_for_timeout(300); q = look(pg); ok('E で最後のひと転がりが始まる（1回だけ）', q['phase'] == 'ride' and q['c']['start'] == 1, q); ok('エラーなし', not pg.errs and not q['err'], pg.errs)

    def g2():  # たまご
        pg = page('head'); put(pg, 420, 3680, 1300); q = look(pg); ok('たまごのそばで吹き出しが出る', q['eggGo'] and '尾の先から、骨の音を届けよう' in q['egg']['t'], q); ok('E のボタンは、吹き出しの1つだけ', not q['goalGo'], q)
        pg.wait_for_timeout(6000); e = egg(pg); click(pg, e); pg.wait_for_timeout(400); q = look(pg); ok('たまごをクリックすると、次の行動が出る', '音を待っているみたいだ' in q['egg']['t'] and '尾の先から、骨の音を届けよう' in q['egg']['t'] and q['phase'] == 'head', q)
        click(pg, e, 25, 70); pg.wait_for_timeout(200); q = look(pg); ok('25回連打しても始まらず、言葉がたまらない', q['phase'] == 'head' and q['c']['toast'] == 0 and 'つついても' in q['egg']['t'], q)
        pg.wait_for_timeout(8500); q = look(pg); ok('反応の言葉は消え、案内は残る', 'つついても' not in q['egg']['t'] and q['eggGo'] and q['egg']['o'] == 1, q)
        s = pg.evaluate('()=>__HO.view.toScreen(600,3740)'); n = q['c']['swing']; pg.mouse.move(*s); pg.mouse.down(); pg.wait_for_timeout(700); q = look(pg); pg.mouse.up(); ok('たまごの外では、ふつうに掘れて、たまごは反応しない', q['c']['swing'] > n and q['eggT'] == 0, q)
        put(pg, 1100, 3300, 1200); q = look(pg); ok('離れると、上の目標に E が出る', not q['egg'] and q['goalGo'], q); put(pg, 430, 3680, 1200); q = look(pg); ok('戻ると、吹き出しがまた出る', q['eggGo'] and not q['goalGo'], q)
        put(pg, 640, 3700, 1200); click(pg, egg(pg)); pg.wait_for_timeout(200); q = look(pg); ok('少し離れてクリックしても、吹き出しで答える', q['egg'] and 'ことり' in q['egg']['t'] and not q['goalGo'], q); put(pg, 1150, 3300, 1000); q = look(pg); ok('たまごが画面の外へ出たら、吹き出しは残らない', not q['egg'] and q['goalGo'], q); put(pg, 430, 3680, 1200)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300); pg.keyboard.press('KeyE'); pg.wait_for_timeout(200); q = look(pg); ok('メニューの中では E で始まらない', q['phase'] == 'head' and q['mode'] == 'pause', q); ok('遊び方に E がある', 'E' in pg.locator('.howto').inner_text().split('\n') and '最後のひと転がり' in pg.locator('.howto').inner_text())
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300); q = look(pg); ok('メニューを閉じても案内が残る', q['mode'] == 'play' and q['eggGo'], q); x = q['x']; pg.wait_for_timeout(300); ok('メニューのあと、入力が押しっぱなしにならない', abs(look(pg)['x'] - x) < 2)
        pg.keyboard.press('KeyM'); pg.wait_for_timeout(400); ok('地図に「そろえなくても」がある', 'そろえなくても' in pg.locator('#panel').inner_text()); pg.keyboard.press('KeyM'); pg.wait_for_timeout(300); pg.keyboard.press('KeyE'); pg.wait_for_timeout(300); ok('たまごのそばで E', look(pg)['phase'] == 'ride'); ok('エラーなし', not pg.errs and not look(pg)['err'], pg.errs)

    def g3():  # ボタンのクリックと、掘る操作との取りちがえ
        pg = page('head'); put(pg, 420, 3680, 1300); g = mid(look(pg)['eggGo']['r']); s = pg.evaluate('()=>__HO.view.toScreen(600,3740)')
        pg.mouse.move(*s); pg.mouse.down(); pg.wait_for_timeout(300); pg.mouse.move(*g); pg.wait_for_timeout(200); pg.mouse.up(); pg.wait_for_timeout(200); q = look(pg); ok('掘ったままボタンの上で放しても始まらない', q['phase'] == 'head', q); ok('放したあと、掘りつづけない', not pg.evaluate('()=>__HO.mouse.l'))
        pg.wait_for_timeout(500); g = mid(look(pg)['eggGo']['r']); pg.evaluate("()=>document.querySelector('#hud').addEventListener('click',()=>{window.GAP=performance.now()-__HO.digAt},true)"); click(pg, (g[0], g[1] - 90), 1, 0); pg.mouse.move(*g); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(150); gap = pg.evaluate('()=>window.GAP'); q = look(pg)
        ok(f'掘る連打の直後のクリックは受けつけない（{gap:.0f}ミリ秒後）', q['phase'] == 'head' if gap < 400 else True, q)
        if q['phase'] != 'head': print('  検査の操作が遅れて0.4秒を過ぎた。空いているときにやり直すこと'); globals().__setitem__('bad', bad + 1); return
        pg.wait_for_timeout(700); n = look(pg)['c']['swing']; g = mid(look(pg)['eggGo']['r']); pg.mouse.move(*g); pg.mouse.down(); pg.wait_for_timeout(120); ok('ボタンを押しても、後ろで掘らない', not pg.evaluate('()=>__HO.mouse.l') and look(pg)['c']['swing'] == n); pg.mouse.up(); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(300); q = look(pg); ok('吹き出しのボタンで始まる（続けて2回押しても1回だけ）', q['phase'] == 'ride' and q['c']['start'] == 1, q); ok('吹き出しは消えている', not q['egg'], q)
        pg = page('head'); g = mid(look(pg)['goalGo']['r']); click(pg, g, 1, 50, 'right'); pg.wait_for_timeout(200); q = look(pg); ok('ボタンの上の右クリックは、いつもどおり転がる', q['ball'] and q['phase'] == 'head', q); click(pg, g, 1, 50, 'right'); pg.wait_for_timeout(300)
        pg.evaluate('()=>__HO.sim.goHead(3)'); pg.wait_for_timeout(1200); q = look(pg); ok('ほかの層では、小さめの目標になる', 'away' in q['cls'] and q['goalGo'] and q['goal']['o'] == 1, q); g = mid(q['goalGo']['r']); click(pg, g); pg.wait_for_timeout(300); q = look(pg); ok('ほかの層から、上のボタンのクリックで始まる', q['phase'] == 'ride' and q['c']['start'] == 1, q); pg.keyboard.press('Space'); pg.wait_for_timeout(200); ok('始めたあとの Space で、ボタンがもう一度押されない', look(pg)['c']['start'] == 1); ok('エラーなし', not pg.errs, pg.errs)

    def g4():  # 尾の先から転がり始めまで、地図からの移動
        pg = page('head'); pg.keyboard.press('KeyM'); pg.wait_for_timeout(400); r = pg.locator('#mapCv').bounding_box(); sp = pg.evaluate('()=>__HO.ui.spots.find(s=>s[2]===1)'); click(pg, (r['x'] + sp[0] * r['width'], r['y'] + sp[1] * r['height'])); pg.wait_for_timeout(1000); q = look(pg); ok('地図で二の節へ移っても、目標と E が残る', q['phase'] == 'head' and q['mode'] == 'play' and q['goalGo'] and 'away' in q['cls'], q)
        pg.keyboard.press('KeyE'); pg.wait_for_timeout(1500); q = look(pg); ok('着いてすぐ、転がり方が出る', q['hint'] and '右クリック' in q['hint']['t'] and 'Shift' in q['hint']['t'], q); ok('光が条件に見える書き方をしていない', 'うけとめた光' not in q['goal']['t'] and '/' not in q['goal']['t'], q); pg.wait_for_timeout(11000); q = look(pg); ok('12秒待っても、転がり方が残る', q['hint'] and '右クリック' in q['hint']['t'], q)
        pg.keyboard.press('ShiftLeft'); pg.wait_for_timeout(1300); q = look(pg); ok('転がりだすと、跳ね方に切りかわる', q['ball'] and q['hint'] and 'Space' in q['hint']['t'] and '右クリック' not in q['hint']['t'], q); pg.wait_for_timeout(600); pg.keyboard.press('Space'); pg.wait_for_timeout(1700); q = look(pg); ok('跳ねると、案内が消える', not q['hint'] or 'Space' not in q['hint']['t'], q)
        pg.keyboard.press('KeyR'); pg.wait_for_timeout(900); q = look(pg); ok('R で尾の先へもどると、転がり方がまた出る', not q['ball'] and q['hint'] and '右クリック' in q['hint']['t'], q); pg.mouse.click(W / 2, H * .6, button='right'); pg.wait_for_timeout(300); ok('右クリックで転がる', look(pg)['ball']); ok('エラーなし', not pg.errs, pg.errs)

    def g5():  # 再開・クリア後・まだ着いていないとき
        pg = page('head'); pg.wait_for_timeout(200); pg.evaluate('()=>__HO.save()'); sv = pg.evaluate("()=>localStorage.getItem('opw.game52.honeokoshi.v1')"); pg.evaluate('()=>{__HO.sim.cleared=1;__HO.save()}'); sc = pg.evaluate("()=>localStorage.getItem('opw.game52.honeokoshi.v1')")
        for name, s, word in (('竜の頭からの再開', sv, '竜に、骨の音を届けよう'), ('クリア済みの再開', sc, 'もういちど、竜に骨の音を届けよう')):
            p2 = page('', s); ok(name + '：題名の遊び方に E がある', (p2.locator('#title button', has_text='設定').click(), p2.wait_for_timeout(200), '最後のひと転がり' in p2.locator('.howto').inner_text())[2]); p2.keyboard.press('Escape'); p2.locator('#title button').first.click(); p2.wait_for_timeout(900); q = look(p2); ok(name + '：説明の場面なしで、目標と E が出る', q['mode'] == 'play' and q['goalGo'] and word in q['goal']['t'], q); p2.wait_for_timeout(300); p2.keyboard.press('KeyE'); p2.wait_for_timeout(400); ok(name + '：E で始まる', look(p2)['phase'] == 'ride'); ok(name + '：エラーなし', not p2.errs, p2.errs); p2.close()
        for bid, name in (('#eRest', '掘りのこしへもどる'), ('#eAgain', 'もういちど転がる')):
            pg.evaluate("()=>{const s=__HO.sim;s.phase='end';s.cleared=1;__HO.mode='cine';__HO.showEnd()}"); pg.wait_for_timeout(400); pg.locator(bid).click(); pg.wait_for_timeout(1300); q = look(pg)
            if bid == '#eRest': ok(name + '：目標と E が出る', q['phase'] == 'head' and q['goalGo'] and 'もういちど' in q['goal']['t'], q)
            else: ok(name + '：尾の先で、転がり方が出る', q['phase'] == 'ride' and q['hint'] and '右クリック' in q['hint']['t'], q)
        pg = page('dig'); q = look(pg); ok('竜の頭に着く前は、E の案内を出さない', not q['goalGo'] and not q['egg'] and ' E ' not in ' ' + q['keys']['t'] + ' ', q); pg.keyboard.press('KeyE'); pg.wait_for_timeout(200); ok('着く前の E は、何も起こさない', look(pg)['phase'] == 'dig'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); ok('着く前の遊び方に、終盤の説明を出さない', '最後のひと転がり' not in pg.locator('.howto').inner_text()); ok('エラーなし', not pg.errs, pg.errs)

    for k in A.groups.split(','): print('== 組', k, flush=True); {'1': g1, '2': g2, '3': g3, '4': g4, '5': g5}[k]()
    print(f'検査 {total}  不合格 {bad}'); b.close()
sys.exit(1 if bad else 0)
