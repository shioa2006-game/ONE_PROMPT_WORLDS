# 入力の取りこぼしと、再戦を重ねたときの資源の増え方: python tools/stable.py
import sys; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from pw import Game
g = Game().ready(); g.js("__G.startPractice('none')"); g.wait(500); k = g.pg.keyboard
g.js("(()=>{ window.__n={}; const o=__G.S.step.bind(__G.S); __G.S.step=I=>{ const e=o(I); for(const q of e) if(q.k==='move'&&q.i!==1&&(q.a?.i??q.who??0)!==1) __n[q.id||q.m?.a||'?']=(__n[q.id||q.m?.a||'?']||0)+1; return e; }; })()")
for key, want in (('KeyJ', 'h1'), ('KeyK', 'v1'), ('KeyL', 'k1')):
    g.js('window.__n={}'); N = 12
    for i in range(N): k.press(key, delay=3); g.wait(900)
    print(f'{key} を3ミリ秒だけ {N} 回 → 出た技', g.js('__n'))
g.js('window.__n={}')
for i in range(8): g.js("(()=>{const t=performance.now();while(performance.now()-t<120);})()"); k.press('KeyJ', delay=3); g.js("(()=>{const t=performance.now();while(performance.now()-t<120);})()"); g.wait(800)
print('120ms の引っかかりを挟んで J を8回 →', g.js('__n'))
m = "(()=>{const i=__G.V.R.info;return [i.memory.geometries,i.memory.textures,i.programs.length,Math.round((performance.memory?.usedJSHeapSize||0)/1e6)]})()"
print('形状/画像/質感/ヒープMB 再戦前', g.js(m))
for i in range(10): g.js("__G.startMatch('none')"); g.wait(150); g.js("__G.speed=4"); g.js("__G.bot('hard',%d)" % i); g.wait(1500)
g.js("__G.speed=1"); g.wait(500); print('10回再戦したあと', g.js(m)); g.close()
