# 実ブラウザから撮影資料を作る: python tools/shots.py intro|model|fight|result|extra|gif （それぞれ独立。並べて走らせてよい）
import sys, io, time; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from pw import Game, root
from PIL import Image
D = root / 'shots'; D.mkdir(exist_ok=True); what = sys.argv[1]
def save(g, n, q=90): im = Image.open(io.BytesIO(g.pg.screenshot(type='png'))).convert('RGB'); im.save(D / (n + '.jpg'), quality=q); return im
W = dict(w=1600, h=900)
if what == 'intro':
    g = Game(**W).ready(); g.wait(1200); save(g, '01_題字'); g.key('Enter'); g.wait(300); g.key('Enter')
    for t, n in [(0.9, '02_導入_灯台とふたり'), (3.4, '03_導入_ルーチェの顔'), (5.4, '04_導入_ガランの顔'), (8.4, '05_導入_抜刀')]:
        while g.js('__G.mode') == 'intro' and g.js('__G.t') < t: g.wait(12)
        save(g, n)
    g.until("__G.mode==='fight'&&__G.S.phase==='ready'"); g.wait(700); save(g, '06_開始の合図'); g.close()
if what == 'model':
    g = Game('preview.html', **W); g.until('window.__P&&__P.ready'); g.wait(500); save(g, '30_確認ビュー'); g.js("(()=>{ document.querySelector('[data-a=v1]').click(); for(const k of ['hit','feet']) document.querySelector('#c_'+k).click(); __P.st.play=false; __P.seek(19); })()"); g.wait(250); save(g, '31_確認ビュー_当たり判定')
    g.js("(()=>{ for(const k of ['hit','feet']) document.querySelector('#c_'+k).click(); document.querySelectorAll('.p').forEach(e=>e.style.display='none'); __P.st.play=false; __P.st.from=''; })()")
    for w, nm in ((0, 'ルーチェ'), (1, 'ガラン')):
        g.js(f"(()=>{{ __P.setWho({w}); __P.pick('idle'); __P.st.play=false; __P.st.visor={w}; __P.seek(20); __P.view('face'); __P.st.yaw=0.35; __P.st.dist={1.55 if w else 1.2}; for(let i=0;i<40;i++) __P.show(1,1/60); }})()"); g.wait(200); save(g, f'1{w}_顔_{nm}')
        g.js(f"(()=>{{ __P.st.visor=0; __P.view('full'); for(let i=0;i<40;i++) __P.show(1,1/60); }})()"); ims = []
        for y in (0, 0.785, 1.571, 3.1416): g.js(f'__P.st.yaw={y}'); g.wait(150); im = Image.open(io.BytesIO(g.pg.screenshot(type='png'))).convert('RGB'); ims.append(im.crop((400, 0, 1200, 900)).resize((480, 540), Image.LANCZOS))
        s = Image.new('RGB', (1920, 540)); [s.paste(i, (k * 480, 0)) for k, i in enumerate(ims)]; s.save(D / f'1{w + 2}_全身4方向_{nm}.jpg', quality=90)
        # 動作の連続コマ（縦振り：足が滑らず、手が離れないことを見る）
        a = 'v1'; g.js(f"(()=>{{ __P.pick('{a}'); __P.st.play=false; __P.st.yaw=1.2; }})()"); ims = []
        for f in ((2, 7, 11, 15, 18, 22, 28, 38) if not w else (4, 12, 20, 27, 31, 35, 46, 64)): g.js(f'__P.seek({f})'); g.wait(110); im = Image.open(io.BytesIO(g.pg.screenshot(type='png'))).convert('RGB'); ims.append(im.crop((300, 0, 1300, 900)).resize((480, 432), Image.LANCZOS))
        s = Image.new('RGB', (1920, 864)); [s.paste(i, (k % 4 * 480, k // 4 * 432)) for k, i in enumerate(ims)]; s.save(D / f'1{w + 4}_連続コマ_{nm}.jpg', quality=88)
    g.close()
HOOK = """(()=>{ window.__want=null; const o=__G.events.bind(__G); __G.events=ev=>{ o(ev); if(__want&&!__want.hit) for(const e of ev) if(e.k===__want.k&&(__want.t===undefined||__want.t(e))){ __want.hit=1; let n=__want.f; const r=__G.run.bind(__G); __want.e=e; const id=setInterval(()=>{},1e9); __G.__left=n; } }; const r0=__G.run.bind(__G); __G.run=d=>{ r0(d); if(__want&&__want.hit&&__G.__left-->=0&&__G.__left<0) __G.speed=1e-7; }; })()"""
if what == 'fight':
    g = Game(**W).ready(); g.js(HOOK); g.js("(()=>{ __G.startMatch('none'); __G.ai.setLevel('hard'); __G.bot('hard',8); })()"); g.wait(3200); save(g, '20_通常の対戦画面')
    for n, k, t, f in [('21_命中', 'hit', "e=>e.i!==1&&!!e.m&&!!e.m.heavy", 4), ('22_防御', 'guard', 'e=>true', 3), ('23_弾き', 'parry', 'e=>true', 5), ('24_叩きつけ', 'slam', 'e=>true', 4), ('25_KO', 'ko', "e=>e.how==='ko'", 12)]:
        arm = f"window.__want={{k:'{k}',t:{t},f:{f}}};__G.speed=1.5"; g.js(arm); t0 = time.time(); ok = False
        while time.time() - t0 < 25 and not ok:
            ok = g.js('!!(__want&&__want.hit&&__G.speed<1e-3)')
            if not ok and g.js("__G.mode!=='fight'"): sd = int(time.time()) % 90; g.js(f"(()=>{{ __G.startMatch('none'); __G.ai.setLevel('hard'); __G.bot('hard',{sd}); {arm}; }})()") # 決着したら次の試合で続ける
            g.wait(30)
        if ok: g.wait(120); save(g, n); print(n, 'ok')
        else: print(n, '撮影できず')
    g.js("(()=>{ window.__want=null; __G.speed=1; __G.auto=null; __G.startPractice('v1'); })()"); g.wait(2100); save(g, '26_練習'); g.close()
if what == 'result':
    g = Game(**W).ready()
    for w, n in ((0, '27_勝ち'), (1, '28_負け')):
        g.js("__G.startMatch('none')"); g.until("__G.S.phase==='fight'&&__G.mode==='fight'"); g.js(f"(()=>{{ const S=__G.S; __G.stat.by={{t1:3,v1:1}}; S.f[{w}].wins=1; S.f[1-{w}].hp=0; S.setState(S.f[1-{w}],'kd','kd',{{blend:4}}); S.finish({w},'ko'); }})()"); g.until("__G.mode==='result'")
        for t, s in ((3.4, ''), (8.4, '_結果')):
            while g.js('__G.t') < t: g.wait(20)
            save(g, n + s)
    g.close()
if what == 'extra': # 守り崩しと時間切れ
    g = Game(**W).ready(); g.js(HOOK); g.js("__G.startMatch('none')"); g.until("__G.S.phase==='fight'")
    g.js("(()=>{ __G.ai={think:()=>({x:0,y:0,J:0,K:0,L:0,G:1,U:0,D:0}),reset(){}}; const S=__G.S; S.f[1].crack=99; S.f[0].x=-0.6; S.f[1].x=0.6; window.__want={k:'crush',f:16}; })()"); g.wait(400); g.key('KeyL')
    g.until('__want.hit&&__G.speed<1e-3', 8); g.wait(120); save(g, '29_守り崩し'); print('崩し', g.js("__G.S.f[1].st"))
    g.js("(()=>{ window.__want=null; __G.speed=1; __G.startMatch('none'); })()"); g.until("__G.S.phase==='fight'"); g.js("(()=>{ __G.ai={think:()=>({x:0,y:0,J:0,K:0,L:0,G:0,U:0,D:0}),reset(){}}; __G.S.f[1].hp=80; __G.S.time=40; })()"); g.until("__G.S.phase==='ko'", 6); g.wait(700); save(g, '29_時間切れ'); print('時間', g.js("[__G.S.how,__G.S.f.map(f=>f.wins)]")); g.until("__G.S.round===2", 9); print('次の本', g.js('__G.S.phase')); g.close()
if what == 'gif': # 1コマずつ進めて撮る（実時間の録画ではなく、30fps相当の連続コマ）
    g = Game(w=960, h=540).ready(); seed = int(sys.argv[2]) if len(sys.argv) > 2 else 8; g.js(f"(()=>{{ __G.startMatch('none'); __G.ai.setLevel('hard'); __G.bot('hard',{seed}); }})()"); g.wait(2600); g.js("(()=>{ window.__r=__G.run.bind(__G); __G.run=()=>{}; })()"); fr = []
    for i in range(120): g.js('__r(1/22)'); fr.append(Image.open(io.BytesIO(g.pg.screenshot(type='jpeg', quality=92))).convert('RGB').resize((480, 270), Image.LANCZOS))
    P = [f.quantize(96, dither=Image.Dither.NONE) for f in fr]; P[0].save(D / '40_対戦.gif', save_all=True, append_images=P[1:], duration=45, loop=0, optimize=True); g.close()
    s = Image.new('RGB', (1920, 1080)); [s.paste(f.resize((320, 180)), (k % 6 * 320, k // 6 * 180)) for k, f in enumerate(fr[::4][:36])]; s.save(root / 'tools/out/gif.png')
