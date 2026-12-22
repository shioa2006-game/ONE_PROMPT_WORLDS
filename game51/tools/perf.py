# 描画負荷の実測: python tools/perf.py [幅 高さ] [--qs=high,mid,low]
# 通常時＝普通に戦っている間、重い時＝弾き・叩きつけ・崩し・奥義の効果を約0.3秒ごとに重ねた間。requestAnimationFrame の間隔と、GPU 側の時間（timer query）を別々に記録する
import sys, json, statistics as st, time; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from pw import Game
a = [x for x in sys.argv[1:] if not x.startswith('--')]; W, H = (int(a[0]), int(a[1])) if len(a) > 1 else (1920, 1080); qs = next((x[5:] for x in sys.argv if x.startswith('--qs=')), 'high,mid,low').split(','); SEC = 6; FREE = '--free' in sys.argv; SEC = 3 if FREE else SEC # --free: 垂直同期を外して余力を見る
t0 = time.time(); g = Game(w=W, h=H, args=['--disable-frame-rate-limit', '--disable-gpu-vsync'] if FREE else []).ready(); load = time.time() - t0
print(g.js("(()=>{const c=document.createElement('canvas').getContext('webgl2'),e=c.getExtension('WEBGL_debug_renderer_info');return [navigator.userAgent.match(/Edg\\/[\\d.]+/)[0],c.getParameter(e.UNMASKED_RENDERER_WEBGL)]})()"), f'{W}x{H}', f'起動から題字まで {load:.1f}s')
g.js("""(()=>{ const gl=__G.V.R.getContext(),x=gl.getExtension('EXT_disjoint_timer_query_webgl2'); window.__gpu=[]; window.__cpu=[]; const o=__G.run.bind(__G),Q=[]; __G.run=d=>{ let q; if(x&&Q.length<6){ q=gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT,q); } const t=performance.now(); o(d); __cpu.push(performance.now()-t); if(q){ gl.endQuery(x.TIME_ELAPSED_EXT); Q.push(q); } while(Q.length&&gl.getQueryParameter(Q[0],gl.QUERY_RESULT_AVAILABLE)){ if(!gl.getParameter(x.GPU_DISJOINT_EXT)) __gpu.push(gl.getQueryParameter(Q[0],gl.QUERY_RESULT)/1e6); gl.deleteQuery(Q.shift()); } }; })()""")
p95 = lambda v: sorted(v)[int(len(v) * .95)] if v else None; f = lambda v: 'n/a' if v is None else f'{v:.1f}'
for q in qs:
    g.js(f"(()=>{{ __G.startMatch('none'); __G.ai.setLevel('hard'); __G.S.need=99; __G.bot('hard',4); __G.V.setQuality('{q}'); }})()"); g.wait(2500)
    for kind in ('通常', '重い'):
        if kind == '重い': g.js("""window.__hv=setInterval(()=>{ const f=__G.V.fx,S=__G.S,p=S.f[0].chestW,e={p,v:[1,0,0],m:{heavy:1},heavy:1,ctr:1}; f.parry(e); f.crush(e); f.slam({p:[p[0],0,p[2]]},1); f.hit(e); __G.V.stage.scar(p[0]+Math.random(),p[2],1.1); for(const T of f.tr) for(let i=0;i<10;i++) T.push([p[0]+i*.05,1,p[2]],[p[0]+i*.05,1.9,p[2]+.4],1); },300)""")
        g.js("(()=>{ __G.S.f.forEach(F=>{F.hp=F.S.hp;}); __G.frames=[]; __gpu.length=0; __cpu.length=0; })()"); g.wait(SEC * 1000); r = g.js("({f:__G.frames,g:__gpu,c:__cpu,t:__G.V.R.info.render.triangles,d:__G.V.R.info.render.calls,w:__G.V.W,h:__G.V.H})"); F = r['f']
        print(f"{q:5}{kind} 描画 {r['w']}x{r['h']} 平均 {1000/st.mean(F):.1f}fps 間隔 平均{st.mean(F):.2f} 95%点{p95(F):.2f} 最大{max(F):.1f}ms | GPU 平均{f(st.mean(r['g']) if r['g'] else None)} 95%点{f(p95(r['g']))}ms | CPU 平均{st.mean(r['c']):.1f} 95%点{p95(r['c']):.1f}ms | 三角形{r['t']//1000}k 描画{r['d']} n={len(F)}")
    g.js("clearInterval(window.__hv)")
g.close()
