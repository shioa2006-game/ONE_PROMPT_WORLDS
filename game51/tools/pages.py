# 公開先と同じ階層のURL（http://localhost/ONE_PROMPT_WORLDS/game51/）で読めるか、ゲームパッドと一時停止が効くか: python tools/pages.py
# 通信はすべて手元のファイルで答える（サーバーは立てない）
import sys, mimetypes; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from pw import Game, root
g = Game(); req = []
def serve(r):
    u = r.request.url.split('?')[0]; p = u.split('/ONE_PROMPT_WORLDS/game51/')[-1] or 'index.html'; f = root / p; req.append((u, f.exists()))
    r.fulfill(status=200, body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'text/plain') if f.exists() else r.fulfill(status=404, body='')
g.cx.route('**/*', serve); g.pg.add_init_script("window.__gp=null; navigator.getGamepads=()=>[__gp];")
g.pg.goto('http://localhost/ONE_PROMPT_WORLDS/game51/?dev'); g.ready(); print('本編', [(u.split('/')[-1], ok) for u, ok in req])
pad = lambda b=(), x=0, y=0: g.js(f"(()=>{{ const on={list(b)}; __gp={{connected:true,axes:[{x},{y},0,0],buttons:Array.from({{length:17}},(_,i)=>({{pressed:on.includes(i),value:+on.includes(i)}}))}}; }})()")
def tap(b, ms=90): pad([b]); g.wait(ms); pad(); g.wait(200)
g.wait(700); tap(0); tap(0); g.wait(500); print('A2回で', g.js('__G.mode')); tap(0); g.until("__G.mode==='fight'&&__G.S.phase==='fight'", 25)
d0 = g.js('__G.S.dist()'); g.js("__G.ai={think:()=>({x:0,y:0})}"); pad((), -1); g.wait(400); pad(); print('左スティックで下がる', round(d0, 2), '→', round(g.js('__G.S.dist()'), 2))
for b, n in ((2, '横'), (3, '縦'), (1, '蹴り')): pad([b]); g.wait(70); pad(); print('ボタン', n, g.js("__G.S.f[0].st+' '+__G.S.f[0].id")); g.wait(1000)
pad([5]); g.wait(150); print('RB', g.js("__G.S.f[0].st")); pad(); g.wait(200); tap(9); t = g.js('__G.S.time'); g.wait(700); print('STARTで', g.js('__G.mode'), '時計は止まる', t == g.js('__G.S.time')); g.key('Escape'); g.wait(200); print('Escで', g.js('__G.mode'))
g.close(); req.clear()
g = Game('style.css'); g.cx.route('**/*', serve); g.pg.goto('http://localhost/ONE_PROMPT_WORLDS/game51/preview.html', wait_until='commit', timeout=10000); g.until('window.__P&&__P.ready'); print('確認ビュー', [(u.split('/')[-1], ok) for u, ok in req]); g.close()
