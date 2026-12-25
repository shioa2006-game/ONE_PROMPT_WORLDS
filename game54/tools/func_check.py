"""設定・地図・戻る・保存・キーだけの操作など、通し確認で触れない機能を実時間で確かめる。 python tools/func_check.py"""
import pathlib
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent.parent; U = H.as_uri() + '/index.html?debug'; ok = ng = 0
def t(n, c, x=''):
    global ok, ng
    if c: ok += 1
    else: ng += 1
    print('○' if c else '×', n, x if not c else '')
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge'); ctx = b.new_context(viewport={'width': 1280, 'height': 720}); pg = ctx.new_page(); err = []
    pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type == 'error' else None)
    ev = pg.evaluate; mode = lambda: ev('__mk.g.mode'); W = pg.wait_for_timeout
    def until(js, ms=9000):
        try: pg.wait_for_function(js, timeout=ms); return True
        except Exception: return False
    pg.goto(U); pg.wait_for_function('window.__mk'); W(400)
    t('保存がないとき「つづきから」は出ない', not pg.is_visible('#tCont'))
    pg.click('#title button:has-text("設定")'); W(300); t('タイトルから設定が開く', ev('document.getElementById("menu").classList.contains("on")'))
    ev('(()=>{const s=document.querySelectorAll("#menu input[type=range]")[0];s.value=s.min;s.dispatchEvent(new Event("input",{bubbles:true}))})()'); bgm = ev('__mk.g.opt.bgm'); pg.keyboard.press('Escape'); W(200); t('音楽を最小にできる', bgm == 0, bgm)
    pg.click('#tNew'); W(300); t('はじめから→導入', mode() == 'intro'); pg.mouse.move(640, 380); pg.mouse.down(); t('押しつづけると導入が早まり、ねらいへ', until('__mk.g.mode==="aim"', 6000)); pg.mouse.up()
    W(300); t('導入の押しっぱなしで投げてしまわない', mode() == 'aim' and ev('__mk.g.stats.throws') == 0)
    # キーだけで投げる
    h0 = ev('__mk.g.aimH'); pg.keyboard.down('ArrowLeft'); W(260); pg.keyboard.up('ArrowLeft'); W(80); t('←で左を向く', ev('__mk.g.aimH') < h0 - .02); pg.keyboard.down('KeyD'); W(260); pg.keyboard.up('KeyD'); W(80)
    pg.keyboard.down('Space'); W(300); pg.keyboard.press('Escape'); W(200); t('振りかぶり中に設定を開くと取り消される', mode() == 'aim' and not ev('__mk.g.charging')); pg.keyboard.up('Space'); pg.keyboard.press('Escape'); W(200); t('閉じても投げない', mode() == 'aim')
    n0 = ev('__mk.g.stats.throws'); pg.mouse.click(640, 380, delay=60); W(300); t('短いクリックでは投げない', mode() == 'aim' and ev('__mk.g.stats.throws') == n0)
    pg.mouse.move(60, 380); W(150); pg.mouse.move(1200, 380); W(200); t('はじめの一投の前は、灯が画面から出ない', ev('Math.abs(MK.M.wrap(__mk.g.aimH - MK.M.heading(MK.World.byId.frog.x - __mk.g.hare.x, MK.World.byId.frog.z - __mk.g.hare.z)))') < .5); pg.mouse.move(640, 380)
    ev('__mk.g.aimH=1.6'); pg.keyboard.down('Space'); W(250); pg.keyboard.up('Space'); W(200); t('Space の長押しで投げる', mode() == 'flight'); W(500); pg.keyboard.press('ArrowDown'); t('↓で石がとまる', until('__mk.g.mode!=="flight"', 2500))
    t('石が尽きると島へ戻り、手持ちが戻る', until('__mk.g.mode==="aim"&&!__mk.g.water', 9000) and ev('__mk.g.left()') == ev('__mk.g.owned.length'), ev('JSON.stringify(__mk.state())'))
    # 途中の状態から
    ev('__mk.setup({lit:["frog","sakura","lotus"],base:"lotus",h:1.2})'); until('__mk.g.mode==="aim"&&!__mk.g.busy()'); W(300)
    pg.keyboard.press('Digit3'); t('数字で石を選ぶ', ev('__mk.g.sel') == 2); pg.mouse.wheel(0, 100); t('ホイールで次の石', until('__mk.g.sel===3', 2000)); W(200); t('ホイールは一度に1つだけ進む', ev('__mk.g.sel') == 3)
    pg.keyboard.press('KeyN'); W(100); t('N で消音', ev('__mk.g.opt.mute') is True); pg.keyboard.press('KeyN')
    pg.mouse.move(640, 380); W(200); pg.mouse.down(); W(400); pg.mouse.up(); W(700); pg.mouse.down(button='right'); pg.mouse.up(button='right'); t('右クリックで石がとまり、水の上でねらえる', until('__mk.g.mode==="aim"&&!!__mk.g.water', 9000)); W(300)
    pg.mouse.move(1270, 380); W(100); ev('__mk.g.toAim(__mk.g.aimH)'); W(120); h1 = ev('__mk.g.aimH'); W(600); t('端にマウスが残っていても、勝手に回らない', abs(ev('__mk.g.aimH') - h1) < .01); pg.mouse.move(640, 380); W(100); pg.mouse.move(1270, 380); W(100); h1 = ev('__mk.g.aimH'); W(400); t('端へ動かすと、回りつづける', ev(f'MK.M.wrap(__mk.g.aimH - ({h1}))') > .1); pg.mouse.move(640, 380); W(100)
    left = ev('__mk.g.left()'); pg.keyboard.press('KeyB'); t('B で島へ戻る', until('__mk.g.mode==="aim"&&!__mk.g.water&&!__mk.g.busy()') and ev('__mk.g.left()') > left)
    t('選んでいた石が、島に着いても選ばれたまま', ev('__mk.g.hand[__mk.g.sel].k===__mk.g.pref'), ev('[__mk.g.sel,__mk.g.pref]'))
    # うず・拍の判定（石の動きだけを直接ためす）
    t('うずに乗った直後の押しでは飛び出さず、少し後の押しで飛び出す', ev('''(()=>{const S=__mk.S,w=__mk.W.whirls[4],F=S.launch({x:w.x+40,z:w.z,h:MK.M.heading(-1,0),power:1,stone:"flat",st:__mk.W.newState(),from:null});let n=0;while(F.phase!=="whirl"&&F.phase!=="end"&&n++<4000)S.step(F,{steer:0});if(F.phase!=="whirl")return false;for(let i=0;i<40;i++)S.step(F,{press:i===30});const a=F.phase==="whirl";for(let i=0;i<70;i++)S.step(F,{press:i===65});return a&&F.phase!=="whirl"})()'''))
    t('遅すぎる押しは「おそい」、早すぎる押しは「はやい」', ev('''(()=>{const S=__mk.S,go=q=>{const F=S.launch({x:0,z:60,h:Math.PI,power:1,stone:"flat",st:__mk.W.newState(),from:null});let r=[];for(let i=0;i<400&&!r.length;i++){const p=F.n===1&&(q>0?F.t-F.lastContact>=q:S.timeToWater(F)<=-q);S.step(F,{press:p});r=F.ev.splice(0).map(e=>e.type).filter(e=>e==="early"||e==="tooLate")}return r[0]};return go(.2)==="tooLate"&&go(-.3)==="early"})()'''))
    pg.keyboard.press('KeyM'); W(400); t('地図が開く', ev('document.getElementById("map").classList.contains("on")')); q = ev('(()=>{const r=document.getElementById("mapcv").getBoundingClientRect(),f=__mk.W.byId.frog,k=Math.min(r.width/1000,r.height/1275);return [r.left+r.width/2+f.x*k, r.top+r.height/2+(f.z+(-290+985)/2)*k]})()')
    pg.mouse.click(*q); t('地図で灯のともった島へ戻れる', until('__mk.g.base==="frog"&&__mk.g.mode==="aim"&&!__mk.g.busy()'))
    pg.reload(); pg.wait_for_function('window.__mk'); W(400); t('再読込で「つづきから」が出る', pg.is_visible('#tCont')); t('設定が残っている', ev('__mk.g.opt.bgm') == 0); pg.click('#tCont'); t('つづきから同じ島', until('__mk.g.mode==="aim"') and ev('__mk.g.base') == 'frog' and ev('Object.keys(__mk.g.st.lit).length') == 3)
    ev('localStorage.setItem("mk54_save_v1","{こわれた")'); pg.reload(); pg.wait_for_function('window.__mk'); W(300)
    if pg.is_visible('#tCont'): pg.click('#tCont'); W(1500)
    t('こわれた保存でも止まらない', ev('!__mk.g.err') and mode() in ('title', 'aim', 'intro'), mode())
    ev('window.dispatchEvent(new Event("blur"))'); t('ページのエラーなし', not err, err[:3]); print(f'{ok} 件よし / {ng} 件だめ'); b.close()
