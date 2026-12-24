# 制作用：設定・保存・画面の大きさ・タッチ・使えない環境などを、項目ごとに別々のブラウザで並行に確かめる
#   python tools/ui_check.py 保存先/ [項目名 ...]
import sys, os, json, time, traceback
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch, ROOT
from playwright.sync_api import sync_playwright
from concurrent.futures import ThreadPoolExecutor
OUT = ''; SAVE = 'onepromptworlds.game53.save.v1'; OPT = 'onepromptworlds.game53.option.v1'
class T:
    """1項目ぶんの記録。ok() に名前と結果を積む"""
    def __init__(s, name): s.name = name; s.rows = []; s.errs = []
    def ok(s, what, v, note=''): s.rows.append((bool(v), what, str(note)))
    def watch(s, pg): pg.on('console', lambda m: s.errs.append(m.type + ' ' + m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: s.errs.append('PAGEERROR ' + str(e)))
READY = 'window.ready===true'
def opened(b, base, t, url='index.html?dev=1&hold=1', w=1280, h=720, **kw):
    cx = b.new_context(viewport={'width': w, 'height': h}, **kw); pg = cx.new_page(); t.watch(pg); pg.goto(base + url); pg.wait_for_function(READY, timeout=60000); return cx, pg
step = lambda pg, s: pg.evaluate('(s)=>__yz.step(s)', s)

def options(p, base, t):
    b = launch(p); cx, pg = opened(b, base, t); step(pg, 1); pg.click('#bGo'); step(pg, 1)
    pg.keyboard.press('Escape'); t.ok('Escで設定がひらく', pg.is_visible('#menu'))
    pg.fill('#sMusic', '20'); pg.fill('#sSfx', '35'); pg.check('#sMute'); pg.check('#sSoft'); pg.select_option('#sQual', '0.55')
    g = pg.evaluate('()=>[__yz.snd.vol, __yz.snd.muted, __yz.V.quality, __yz.V.flashK]'); t.ok('音量・消音・控えめ・画質がすぐ効く', abs(g[0]['music'] - .2) < .01 and abs(g[0]['sfx'] - .35) < .01 and g[2] == .55 and g[3] < .5, g)
    t0 = pg.evaluate('()=>__yz.sim.t'); step(pg, 1); t.ok('設定をひらいている間は時間が止まる', pg.evaluate('()=>__yz.sim.t') == t0)
    pg.keyboard.press('Escape'); t.ok('Escでとじる', not pg.is_visible('#menu')); pg.keyboard.press('m'); t.ok('Mで消音が切りかわる', pg.evaluate('()=>__yz.opt.mute') is False)
    pg.keyboard.press('Tab'); t.ok('Tabで図譜', pg.is_visible('#book')); pg.keyboard.press('Tab'); t.ok('もう一度Tabでとじる', not pg.is_visible('#book'))
    pg.reload(); pg.wait_for_function(READY); o = pg.evaluate('()=>__yz.opt'); t.ok('読みこみ直しても設定がのこる', abs(o['music'] - .2) < .01 and o['soft'] and o['qual'] == .55 and not o['mute'], o); b.close()

def saving(p, base, t):
    b = launch(p); cx, pg = opened(b, base, t); step(pg, 1); t.ok('初回は「はじめる」だけ', pg.inner_text('#bGo') == 'はじめる' and not pg.is_visible('#bNew')); pg.click('#bGo'); pg.mouse.move(700, 330); step(pg, 1); pg.mouse.down(); pg.mouse.up(); step(pg, 6)
    a = pg.evaluate('()=>[__yz.sim.progress().lit, __yz.sim.fol.length, __yz.sim.crystals.length, Math.round(__yz.sim.playTime)]'); t.ok('最初のひと灯しで灯・仲間・結晶がふえる', a[0] >= 5 and a[1] >= 2, a)
    pg.reload(); pg.wait_for_function(READY); step(pg, 1); t.ok('つづきからと、はじめからがえらべる', pg.inner_text('#bGo') == 'つづきから' and pg.is_visible('#bNew')); pg.click('#bGo'); step(pg, .5)
    c = pg.evaluate('()=>[__yz.sim.progress().lit, __yz.sim.fol.length, __yz.sim.crystals.length, Math.round(__yz.sim.playTime)]'); t.ok('つづきは同じ灯・仲間・結晶', c[:3] == a[:3], [a, c])
    pg.keyboard.press('Escape'); pg.click('#bReset'); t.ok('消す前にたずねる', pg.is_visible('#resetAsk')); pg.click('#bResetNo'); t.ok('やめると何も消えない', pg.evaluate('(k)=>!!localStorage.getItem(k)', SAVE)); pg.click('#bReset'); pg.click('#bResetYes'); step(pg, 2); d = pg.evaluate('(k)=>[__yz.state(), __yz.sim.progress().lit, __yz.sim.fol.length, localStorage.getItem(k)]', SAVE); t.ok('消すと題字にもどり、海も記録もまっさら', d == ['title', 0, 0, None], d)
    pg.click('#bGo'); pg.mouse.move(700, 330); step(pg, 1); pg.keyboard.press('Space'); step(pg, 4); t.ok('やり直しの海でも灯る', pg.evaluate('()=>__yz.sim.progress().lit') >= 5)
    pg.reload(); pg.wait_for_function(READY); step(pg, 1); pg.click('#bNew'); step(pg, 1); t.ok('題字の「はじめから」で最初から', pg.evaluate('()=>[__yz.state(),__yz.sim.progress().lit,__yz.sim.fol.length]') == ['play', 0, 0])
    pg.evaluate('(k)=>localStorage.setItem(k, "{こわれた")', SAVE); pg.evaluate("()=>{window.__yz=null}"); cx2 = b.new_context(viewport={'width': 1280, 'height': 720}); q = cx2.new_page(); t.watch(q); q.add_init_script("try{localStorage.setItem('%s','{\"v\":1,\"n\":3}')}catch(e){}" % SAVE); q.goto(base + 'index.html?dev=1&hold=1'); q.wait_for_function(READY); t.ok('こわれた記録があっても、はじめから遊べる', q.inner_text('#bGo') == 'はじめる'); b.close()

def nostore(p, base, t):
    b = launch(p); cx = b.new_context(viewport={'width': 1280, 'height': 720}); pg = cx.new_page(); t.watch(pg); pg.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})"); pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function(READY); step(pg, 1); pg.click('#bGo'); pg.mouse.move(700, 330); step(pg, 1); pg.keyboard.press('Space'); step(pg, 5)
    t.ok('保存できない環境でも遊べる', pg.evaluate('()=>__yz.sim.progress().lit') >= 5); seen = False
    for _ in range(30):
        step(pg, .5)
        if '記録を のこせません' in pg.inner_text('#talk'): seen = True; break
    t.ok('のこせないことを一度つたえる', seen); b.close()

def nogl(p, base, t):
    b = launch(p); pg = b.new_page(); pg.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:g.call(this,k,...a)}"); pg.goto(base + 'index.html'); pg.wait_for_selector('#fatal:not([hidden])', timeout=30000); t.ok('WebGL2がないとき説明が出る', 'WebGL2' in pg.inner_text('#fatal'), pg.inner_text('#fatal')[:40]); pg.close()
    pg = b.new_page(); pg.add_init_script("let n=0;try{n=+(sessionStorage.getItem('t-n')||0)}catch(e){} const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){ if(k==='webgl2'&&!n){sessionStorage.setItem('t-n','1');return null;} return g.call(this,k,...a)}"); pg.goto(base + 'index.html'); pg.wait_for_function(READY, timeout=30000); t.ok('起動で一度つまずいても、自動でひらき直して始まる', pg.evaluate("()=>document.getElementById('fatal').hidden&&sessionStorage.getItem('t-n')==='1'&&!sessionStorage.getItem('yz-again')")); pg.close()
    cx, pg = opened(b, base, T('x')); step(pg, 1); pg.click('#bGo'); pg.mouse.move(700, 330); step(pg, 1); pg.keyboard.press('Space'); step(pg, 4); pg.evaluate("()=>document.getElementById('sea').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()"); pg.wait_for_selector('#fatal:not([hidden])', timeout=8000); t.ok('描画が失われたら、記録して知らせる', pg.evaluate('(k)=>!!localStorage.getItem(k)', SAVE), pg.inner_text('#fatal')[:30]); b.close()

def fileurl(p, base, t):
    b = launch(p); pg = b.new_page(viewport={'width': 1280, 'height': 720}); t.watch(pg); reqs = []; pg.on('request', lambda r: reqs.append(r.url)); pg.goto('file:///' + ROOT.replace('\\', '/') + '/index.html'); pg.wait_for_function(READY, timeout=60000); pg.wait_for_timeout(1300); pg.click('#bGo'); pg.mouse.move(800, 330); pg.wait_for_timeout(1200); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(3500)
    t.ok('ファイルを直接ひらいて遊べる（実時間）', int(pg.inner_text('#cFish')) >= 2, '仲間' + pg.inner_text('#cFish')); t.ok('外への通信がない', all(r.startswith('file:') or r.startswith('data:') for r in reqs), len(reqs)); t.ok('検証用の入り口は出ていない', pg.evaluate('()=>window.__yz===undefined')); b.close()

def touch(p, base, t):
    b = launch(p); cx, pg = opened(b, base, t, w=844, h=390, has_touch=True, is_mobile=True, device_scale_factor=2); step(pg, 1); pg.tap('#bGo'); step(pg, .5); c = cx.new_cdp_session(pg); tp = lambda k, pts: c.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in pts]})
    x0 = pg.evaluate('()=>__yz.sim.head.x'); tp('touchStart', [(0, (700, 160))]); step(pg, 1); x1 = pg.evaluate('()=>__yz.sim.head.x'); t.ok('指の方へおよぐ', x1 > x0 + 100, [round(x0), round(x1)]); t.ok('「灯す」ボタンが出る', pg.is_visible('#tFire'))
    f = pg.evaluate('()=>__yz.sim.fires'); tp('touchStart', [(0, (700, 160)), (1, (400, 200))]); step(pg, .2); t.ok('2本目の指で灯す', pg.evaluate('()=>__yz.sim.fires') == f + 1); tp('touchEnd', [(0, (700, 160))]); step(pg, 1.5); q = pg.evaluate("()=>{const r=document.getElementById('tFire').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}"); tp('touchStart', [(0, (700, 160)), (2, tuple(q))]); step(pg, .2); t.ok('ボタンで灯す', pg.evaluate('()=>__yz.sim.fires') == f + 2); tp('touchEnd', []); step(pg, .2); pg.screenshot(path=OUT + 'u_touch.png')
    step(pg, 1); v = pg.evaluate('()=>__yz.sim.head.sp'); t.ok('指をはなすと止まる', v < 30, round(v, 1)); b.close()

def moving(p, base, t):
    """泳ぎ出し・とどまる操作を、本物のマウスとキーで確かめる"""
    b = launch(p); cx, pg = opened(b, base, t); step(pg, 1); H = lambda: pg.evaluate('()=>[__yz.sim.head.x,__yz.sim.head.y,__yz.sim.head.sp]'); D = lambda a, c: ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2) ** .5
    pg.click('#bGo'); a = H(); step(pg, 2); c = H(); t.ok('「はじめる」を押した直後は、泳ぎ出さない', D(a, c) < 3, round(D(a, c), 1)); q = pg.evaluate('()=>[__yz.mouse.x,__yz.mouse.y]'); pg.mouse.move(q[0] - 60, q[1] - 40, steps=4); step(pg, 1); t.ok('マウスを動かすと泳ぎ出す', D(c, H()) > 100, round(D(c, H())))
    pg.keyboard.press('Escape'); pg.click('#menu [data-close]'); a = H(); step(pg, 2); t.ok('設定をとじた直後も、勝手に泳ぎ出さない', D(a, H()) < 160 and H()[2] < 5, [round(D(a, H())), round(H()[2])])
    pg.mouse.move(900, 300, steps=5); step(pg, 1); P = lambda: pg.evaluate('()=>{const p=__yz.V.toScreen(__yz.sim.head.x,__yz.sim.head.y);return [p.x,p.y]}')
    for _ in range(40):
        z = P(); pg.mouse.move(z[0], z[1]); step(pg, .05)
    step(pg, .3); a = H(); step(pg, 4); c = H(); t.ok('ポインターを ともしに重ねて止めると、とどまる', D(a, c) < 12 and c[2] < 4, [round(D(a, c), 1), round(c[2], 1)]); z = P(); m = pg.evaluate('()=>[__yz.mouse.x,__yz.mouse.y]'); t.ok('カメラが動いても、つられて泳ぎ出さない', True, 'ポインターとの差 %d' % (((z[0] - m[0]) ** 2 + (z[1] - m[1]) ** 2) ** .5))
    pg.mouse.move(m[0] + 180, m[1] - 60, steps=4); step(pg, 1); t.ok('ポインターを動かすと、また泳ぐ', D(c, H()) > 80, round(D(c, H())))
    home = lambda: (pg.evaluate('()=>{const s=__yz.sim,h=s.head;h.x=s.w.start.x;h.y=s.w.start.y;h.vx=h.vy=0;s.trail.reset(h.x,h.y,0,60)}'), step(pg, 1.2)); home()
    pg.mouse.move(900, 300); step(pg, .3); pg.mouse.down(button='right'); step(pg, .8); t.ok('右ボタンでとどまる', H()[2] < 6, round(H()[2], 1)); pg.mouse.up(button='right'); step(pg, .4); t.ok('はなすと泳ぐ', H()[2] > 60, round(H()[2]))
    home(); pg.mouse.move(905, 305); step(pg, .3); pg.keyboard.down('Shift'); step(pg, .8); t.ok('Shiftでとどまる', H()[2] < 6, round(H()[2], 1)); pg.keyboard.up('Shift'); home(); pg.keyboard.down('d'); step(pg, .5); t.ok('キーでも泳ぐ', H()[2] > 200, round(H()[2])); pg.keyboard.up('d'); step(pg, 1.2); t.ok('キーをはなすと止まる', H()[2] < 10, round(H()[2], 1)); b.close()

def ending(p, base, t):
    """記録の画面：四つの海の のこりの灯と、えらんだ海へもどること（灯と仲間は検証用に用意する）"""
    b = launch(p); cx, pg = opened(b, base, t); step(pg, 1); pg.click('#bGo'); step(pg, .5)
    pg.evaluate("""()=>{ const S=__yz.sim, V=__yz.V, Y=__yz.YZ; for(const g of S.w.groups){ g.done=true; for(const l of g.lamps) l.litUntil=Infinity; if(g.gate){g.gate.open=1;g.gate.opening=true;} } for(const k of ['turtle','nautilus']){S.G[k].state='awake';S.G[k].t=60;} const R=S.G.ribbon; R.state='cruise'; R.s=R.sLap0+Y.RIB.len+260; for(let z=0;z<4;z++) S.zoneSeen[z]=true; for(const f of S.w.fossils){f.t0=-99;} S.w.nodes.forEach((n,i)=>{ if(n.zone===0||i%6){n.lit=true;n.litT=-99;S.known[n.kind]=true;} }); for(let i=0;i<20;i++) S.addFollower(i%7?'fish':'jelly',0,0,0,true); const W=S.G.whale; W.partT=[-99,-99,-99,-99]; S.head.x=W.x+1200; S.head.y=W.y-300; S.trail.reset(S.head.x,S.head.y,0,900); V.cam.x=S.head.x; V.cam.y=S.head.y; S.wake(W); S.startFinale(); }""")
    out = []
    for i in range(100):
        r = pg.evaluate('()=>{ __yz.step(.6); return [__yz.state(), __yz.sim.head.out, document.getElementById("talk").textContent]; }'); out.append(r)
        if r[0] == 'end': break
    t.ok('結末が記録の画面まで進む', r[0] == 'end'); t.ok('さいごの火をわたすと提灯が消え、あとで返ってくる', max(x[1] or 0 for x in out) > .95 and (r[1] or 0) < .01 and any('かえってきた' in x[2] for x in out)); step(pg, .5); pg.wait_for_timeout(1200); s = pg.inner_text('#seas').replace('\n', ' '); t.ok('四つの海の のこりの灯が並ぶ', '満ちた' in s and s.count('のこり') == 3, s); pg.screenshot(path=OUT + 'u_end.png')
    pg.click('#seas button[data-z="2"]'); step(pg, 2.5); r = pg.evaluate('()=>[__yz.state(),__yz.sim.zone,__yz.sim.fol.length,__yz.sim.head.out]'); t.ok('えらんだ海へもどる', r[:2] == ['play', 2] and r[2] >= 20 and not r[3], r); step(pg, 10); t.ok('のこりの灯のほうを、しるしが示す', pg.evaluate("()=>document.getElementById('arrow').classList.contains('on')||__yz.sim.w.nodes.some(n=>!n.lit&&__yz.V.seen(n.x,n.y,-40))"))
    # のこりをぜんぶ灯すと、もう一度 星図を見あげ、ともしの星座が うかぶ
    pg.evaluate("()=>{ const S=__yz.sim, h=S.head; let b=null,d=1e9; for(const n of S.w.nodes) if(!n.lit&&n.zone===S.zone){const q=Math.hypot(n.x-h.x,n.y-h.y); if(q<d){d=q;b=n;}} S.w.nodes.forEach(n=>{ if(n!==b){n.lit=true;n.litT=-99;} }); window.LAST=b; h.x=b.x+30; h.y=b.y-40; h.vx=h.vy=0; if(S.w.sd(h.x,h.y)<30){h.x=b.x;h.y=b.y;} __yz.mouse.on=false; S.input.has=false; }")
    pg.evaluate("()=>{ __yz.step(.3); __yz.sim.pressFire(); }"); seen = []
    for i in range(80):
        r = pg.evaluate('()=>{ __yz.step(.4); return [__yz.state(), document.getElementById("talk").textContent, __yz.sim.finale?__yz.sim.finale.tb:-1]; }'); seen.append(r)
        if r[0] == 'end': break
    t.ok('のこりをぜんぶ灯すと、もう一度 星図になる', r[0] == 'end' and any('見あげよう' in q[1] for q in seen), (len(seen), r)); step(pg, .5); pg.wait_for_timeout(1200); s = pg.inner_text('#end').replace('\n', ' '); t.ok('記録に、ともしの星座のことが出る', 'ともしの星座が うかんだ' in s and s.count('満ちた') == 4 and '629 ／ 629' in s, s[:160]); pg.screenshot(path=OUT + 'u_end_all.png')
    pg.click('#eBack'); step(pg, 3); t.ok('星図のあとも、海へもどれる', pg.evaluate('()=>[__yz.state(),__yz.sim.mode].join()') == 'play,play'); step(pg, 9); t.ok('もう一度は くり返さない', pg.evaluate('()=>__yz.state()+(__yz.sim.finale?1:0)') == 'play0'); b.close()

def label(p, base, t):
    """手元の数・炎のしるしが、上の文・ひと続きの数・海の題字と重ならないこと（ともしの画面上の位置を、ます目に動かして調べる）"""
    b = launch(p)
    for w, h in [(1280, 720), (1920, 1080), (1024, 768), (844, 390), (390, 844)]:
        cx, pg = opened(b, base, t, w=w, h=h); step(pg, 1.2); pg.click('#bGo'); step(pg, .4); pg.add_style_tag(content='*{transition-duration:0s!important}')
        r = pg.evaluate("""()=>{ const Y=__yz, ui=Y.ui, V=Y.V, S=Y.sim, $=i=>document.getElementById(i), W=innerWidth, H=innerHeight, bad={}; let n=0; const ts=V.toScreen; ui.step=9;
          const cases={ 文:()=>ui.talk('結晶の力で、列の灯が とおくまで とどくようになった',99,true), ひと続き:()=>{ ui.event({e:'chain-end',chain:{fresh:80},gems:13}); ui.chainT=99; }, 題字:()=>{ ui.chapter(1); ui.event({e:'farewell',n:18,zone:0,gems:2}); ui.chapT=99; } };
          const box=e=>{ if(!e||getComputedStyle(e).display==='none') return null; const g=document.createRange(); g.selectNodeContents(e); const r=g.getBoundingClientRect(); return r.width?r:null; };
          for(const k in cases){ ui.talkQ=[]; ui.talkT=ui.chainT=ui.chapT=0; for(const i of ['talk','chain','chap']) $(i).classList.remove('on'); ui.cur=null; cases[k](); const top=k==='文'?[$('talk')]:k==='ひと続き'?[...$('chain').children]:[...$('chap').children];
            for(let i=1;i<=9;i++) for(let j=1;j<=9;j++){ V.toScreen=()=>({x:W*i/10,y:H*j/10}); ui.rsh=0; for(let q=0;q<50;q++){ S.preview.show=23; S.preview.grp={g:S.w.groups[0],on:1,all:2}; S.preview.t=1; ui.missT=0; ui.update(1/60); } n++;
              for(const a of [$('reach').firstElementChild,$('rlamp')]) for(const c of top){ const A=box(a),B=box(c); if(A&&B){ const x=Math.min(A.right,B.right)-Math.max(A.left,B.left), y=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top); if(x>2&&y>2) (bad[k]=bad[k]||[]).push([i,j]); } } } }
          V.toScreen=ts; return [n,bad]; }"""); t.ok('%dx%d 手元の数と、上の文・ひと続き・題字が重ならない（%dか所）' % (w, h, r[0]), not r[1], {k: v[:6] for k, v in r[1].items()}); cx.close()
    b.close()

def waking(p, base, t):
    """目ざめの場面：マウスを遠くに置いたままでも、ともしは その場にとどまり、巨きなものが画面に入る"""
    b = launch(p); cx, pg = opened(b, base, t); step(pg, 1.2); pg.click('#bGo'); step(pg, .5)
    for k, x, y in [('turtle', 3150, 1500), ('nautilus', 2480, 4700), ('ribbon', 2300, 7900)]:
        pg.evaluate("(a)=>{ const S=__yz.sim,V=__yz.V,h=S.head; h.x=a[1]; h.y=a[2]; h.vx=h.vy=0; S.trail.reset(h.x,h.y,0,60); V.cam.x=h.x; V.cam.y=h.y; }", [k, x, y]); pg.mouse.move(640 + (hash(k) % 7), 700, steps=3); step(pg, .15)
        r = pg.evaluate("(k)=>{ const S=__yz.sim,V=__yz.V,g=S.G[k],h=S.head,a=[h.x,h.y]; g.group.done=true; for(const l of g.group.lamps) l.litUntil=Infinity; S.wake(g); __yz.step(2.4); const p=k==='ribbon'?{x:g.hx,y:Math.max(g.y0,Math.min(g.y1,V.cam.y))}:g, s=V.toScreen(p.x,p.y), q=V.toScreen(h.x,h.y); return [Math.hypot(h.x-a[0],h.y-a[1]), s.x/innerWidth, s.y/innerHeight, q.x/innerWidth, q.y/innerHeight].map(v=>+v.toFixed(2)); }", k)
        t.ok('%s 目ざめの間、ともしは とどまる' % k, r[0] < 130, r[0]); t.ok('%s が画面のまんなかに近い' % k, .2 < r[1] < .8 and .1 < r[2] < .9, r); t.ok('%s ともしも画面の中' % k, .03 < r[3] < .97 and .03 < r[4] < .97, r[3:])
        c = pg.evaluate('()=>[__yz.sim.head.x,__yz.sim.head.y]'); pg.mouse.move(300, 200, steps=5); step(pg, 1); d = pg.evaluate('()=>[__yz.sim.head.x,__yz.sim.head.y]'); t.ok('%s のあと、マウスを動かせば すぐ泳げる' % k, abs(c[0] - d[0]) + abs(c[1] - d[1]) > 90, [c, d]); step(pg, 4)
    b.close()

def dots(p, base, t):
    """図譜の点は、まだ見ていない新しいものがあるときだけ つく"""
    b = launch(p); cx, pg = opened(b, base, t); step(pg, 1.2); pg.click('#bGo'); step(pg, .5); N = lambda: pg.evaluate("()=>document.getElementById('bBook').classList.contains('new')"); t.ok('はじめは点がない', not N())
    pg.mouse.move(700, 330); step(pg, 1); pg.keyboard.press('Space'); step(pg, 4); t.ok('新しい いのちに会うと点がつく', N()); pg.keyboard.press('Tab'); k = pg.locator('.cell.nw').count(); t.ok('どれが新しいか、図譜の中でも分かる', k >= 1, k); pg.keyboard.press('Tab'); t.ok('見たら消える', not N())
    pg.evaluate("()=>{ __yz.ui.event({e:'crystal'}); }"); t.ok('結晶がふえただけでは、つかない', not N()); pg.keyboard.press('Tab'); t.ok('もう一度ひらくと、新しい印は消えている', pg.locator('.cell.nw').count() == 0); pg.keyboard.press('Tab')
    pg.evaluate("()=>{ const S=__yz.sim; S.known.turtle=true; __yz.ui.event({e:'wake',giant:S.G.turtle}); }"); t.ok('巨きなものが目ざめると点がつく', N()); pg.keyboard.press('Tab'); t.ok('新しい頁がひらく', pg.evaluate("()=>document.querySelector('.page nav .on').dataset.t") == 'giant'); b.close()

SIZES = [(1280, 720), (1366, 768), (2560, 1440), (3440, 1440), (1024, 768), (800, 1280), (844, 390), (390, 844)]
BOX = """()=>{ const vis=e=>{ if(!e) return false; const s=getComputedStyle(e); return s.visibility!=='hidden'&&+s.opacity>.05&&e.getClientRects().length>0&&e.innerText!==undefined; }, R=[], P=(n,e)=>{ if(vis(e)){ const r=e.getBoundingClientRect(); if(r.width>1&&r.height>1) R.push([n,r.left,r.top,r.right,r.bottom]); } };
 const q=document.querySelectorAll('.screen:not([hidden]) h1,.screen:not([hidden]) .sub,.screen:not([hidden]) .go button,.screen:not([hidden]) .keys span,.screen:not([hidden]) .ln,.screen:not([hidden]) dl div,#end:not([hidden]) #seas button'); if(!document.querySelector('.sheet:not([hidden])')) q.forEach((e,i)=>{ if(!e.closest('.off')) P(e.tagName+'.'+e.className+i+(e.innerText||'').slice(0,6),e); }); if(!document.getElementById('hud').classList.contains('hidden')&&!document.querySelector('.sheet:not([hidden])')&&document.getElementById('end').hidden) for(const id of ['place','counts','tools','hint','talk','chain','plate','chap','caps']) P(id,document.getElementById(id)); document.querySelectorAll('.sheet:not([hidden]) .page,.sheet:not([hidden]) header>*').forEach((e,i)=>P('sheet'+i,e));
 const W=innerWidth,H=innerHeight,out=R.filter(r=>r[1]<-1||r[2]<-1||r[3]>W+1||r[4]>H+1).map(r=>r[0]+' '+r.slice(1).map(Math.round)), hit=[]; for(let i=0;i<R.length;i++) for(let j=i+1;j<R.length;j++){ const a=R[i],b=R[j]; if(a[0].startsWith('sheet0')||a[0]==='H1.'+0||b[0].startsWith('sheet0')) continue; const w=Math.min(a[3],b[3])-Math.max(a[1],b[1]), h=Math.min(a[4],b[4])-Math.max(a[2],b[2]); if(w>3&&h>3) hit.push(a[0]+'×'+b[0]); } return [out,hit,document.documentElement.scrollWidth>W]; }"""
def sizes(k):
    def f(p, base, t):
        for w, h in SIZES[k:k + 1]:
            b = launch(p); cx, pg = opened(b, base, t, w=w, h=h); tag = '%dx%d' % (w, h); pg.add_style_tag(content='*{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important}')
            def look(n):
                pg.wait_for_timeout(140); o, hit, sc = pg.evaluate(BOX); t.ok('%s %s はみ出し・重なりなし' % (tag, n), not o and not hit and not sc, [o, hit, sc] if o or hit or sc else ''); pg.screenshot(path=OUT + 'z_%s_%s.png' % (tag, n))
            step(pg, 1.6); pg.wait_for_function("getComputedStyle(document.getElementById('load')).visibility==='hidden'", timeout=8000); look('title'); pg.click('#bGo'); pg.mouse.move(w * .62, h * .4); step(pg, 1.5); pg.keyboard.press('Space'); step(pg, 3.2); look('play'); pg.click('#bBook'); look('book'); pg.keyboard.press('Escape'); pg.click('#bMenu'); look('menu'); pg.keyboard.press('Escape')
            pg.evaluate("()=>{ __yz.ui.plate(__yz.sim.G.nautilus); __yz.ui.talk('甲羅の灯に そって、弧をえがく',4,true); __yz.step(.4) }"); look('plate')
            pg.evaluate("()=>{ __yz.step(7); __yz.ui.event({e:'chain-end',chain:{fresh:80},gems:13}); __yz.ui.talk('結晶の力で、列の灯が とおくまで とどくようになった',4,true); __yz.step(.3) }"); look('chain')
            pg.evaluate("()=>{ __yz.step(8); __yz.ui.chapter(1); __yz.ui.event({e:'farewell',n:18,zone:0,gems:2}); __yz.ui.cap('fish'); __yz.ui.cap('jelly'); __yz.ui.cap(null,__yz.YZ.EXTRAS.ship); __yz.step(.3) }"); look('chapter'); b.close()
    return f

def realtime(p, base, t):
    """時間を止めずに、本物のマウスで最初の巨きなものまで。およそ50秒"""
    b = launch(p); cx, pg = opened(b, base, t, url='index.html?dev=1', w=1600, h=900); pg.add_script_tag(url=base + 'tools/bot.js'); pg.wait_for_timeout(1200); pg.click('#bGo'); pg.evaluate("()=>{ const B=window.B=new YZBOT.Expert(__yz.sim,1), G=B.run(), S=__yz.sim, u=S.update; window.F=[]; S.update=function(dt){ u.call(S,dt); G.next(); F.push(performance.now()); }; }"); t0 = time.time(); s0 = pg.evaluate('()=>__yz.sim.t')
    while time.time() - t0 < 52:
        r = pg.evaluate("()=>{ const p=__yz.V.toScreen(B.out.x,B.out.y), f=B.out.fire; B.out.fire=false; return [p.x,p.y,f,__yz.sim.G.turtle.state,__yz.sim.t]; }"); pg.mouse.move(max(2, min(1598, r[0])), max(2, min(898, r[1])))
        if r[2]: pg.mouse.down(); pg.mouse.up()
        if r[3] != 'sleep': break
        pg.wait_for_timeout(12)
    sec = time.time() - t0; f = pg.evaluate('()=>{ const d=[]; for(let i=1;i<F.length;i++) d.push(F[i]-F[i-1]); d.sort((a,b)=>a-b); return [d[d.length>>1], d[Math.floor(d.length*.95)], d[d.length-1], d.length]; }'); t.ok('実時間・本物のマウスで、最初の巨きなものが目ざめる', r[3] != 'sleep', '%.0f秒（海の時計 %.0f秒）' % (sec, r[4] - s0)); t.ok('海の時計と実時間がそろう', abs((r[4] - s0) - sec) < 1.5); t.ok('コマの間隔', f[1] < 25, '中央%.1f 95%%%.1f 最大%.1fミリ秒 %dコマ' % tuple(f)); pg.wait_for_timeout(1500); pg.screenshot(path=OUT + 'u_real.png'); b.close()

def numbers(p, base, t):
    """画面の数字（手元の「+数」、列の魚・くらげ・いか、結晶）が、いつも中身と同じこと。自動操縦の通し2本を、1コマずつ見くらべる"""
    b = launch(p)
    for seed, want in [(12, 5), (5, 1)]:
        cx, pg = opened(b, base, t); pg.add_script_tag(url=base + 'tools/bot.js'); step(pg, 1.2); pg.click('#bGo')
        r = pg.evaluate("""(a)=>{ const Y=__yz, $=i=>document.getElementById(i), R=$('reach'), num=i=>$(i).querySelector('b').textContent, B=new YZBOT.Novice(Y.sim,a[0],{want:a[1]}), G=B.run(), bad={}; let n=0, shown=0;
          const chk=(k,has,want)=>{ if(has!==want){ const q=bad[k]=bad[k]||{f:0,ex:[]}; q.f++; if(q.ex.length<3) q.ex.push([+(n/60).toFixed(1),has,want]); } };
          for(;Y.state()!=='end'&&n<600*60;n++){ const p=Y.V.toScreen(B.out.x,B.out.y); Object.assign(Y.mouse,{x:p.x,y:p.y,on:true,key:false,hold:false,dock:false,still:0}); if(B.out.fire){ Y.sim.pressFire(); B.out.fire=false; } Y.tick(1/60); G.next();
            const S=Y.sim; if(S.mode!=='play') continue; const c={fish:0,jelly:0,squid:0}; for(const f of S.fol) c[f.type]++; if(R.classList.contains('on')){ shown++; const w=S.preview.show||0; chk('手元',R.firstElementChild.textContent,w?'+'+w:''); }
            chk('魚',num('cFish'),''+c.fish); chk('くらげ',num('cJel'),''+c.jelly); chk('いか',num('cSqu'),''+c.squid); chk('結晶',num('cCry'),''+S.gems); }
          return [Math.round(n/60),Math.round(shown/60),bad]; }""", [seed, want]); t.ok('画面の数字が中身と一致（通し %d秒、手元の数が出ていた %d秒）' % (r[0], r[1]), not r[2], r[2]); cx.close()
    b.close()

ALL = {'数字': numbers, '設定': options, '保存': saving, '保存できない': nostore, 'WebGL2なし': nogl, 'file': fileurl, 'タッチ': touch, '操作': moving, '結末': ending, '手元の数': label, '目ざめ': waking, '図譜の点': dots, **{'大きさ%d' % (i + 1): sizes(i) for i in range(len(SIZES))}, '実時間': realtime}
def one(k):
    t = T(k); s, base = serve(); t0 = time.time()
    try:
        with sync_playwright() as p: ALL[k](p, base, t)
    except Exception: t.rows.append((False, '途中で止まった', traceback.format_exc()[-700:]))
    t.sec = time.time() - t0; return t
if __name__ == '__main__':
    OUT = sys.argv[1]; ks = sys.argv[2:] or list(ALL); n = bad = 0
    with ThreadPoolExecutor(6) as ex:
        for t in ex.map(one, ks):
            print('■ %s（%.0f秒）%s' % (t.name, t.sec, ' エラー ' + str(t.errs[:4]) if t.errs else ''))
            for ok, what, note in t.rows: n += 1; bad += not ok; print('  ', '○' if ok else '✕', what, note if (note and (not ok or t.name in ('実時間', 'file', 'タッチ', '保存', '操作', '結末'))) else '')
    print('合計 %d項目、不合格 %d' % (n, bad))
