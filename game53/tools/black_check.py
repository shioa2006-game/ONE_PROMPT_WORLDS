# 制作用：通しで動かしながら毎コマ描き、画面が真っ黒・真っ白・数でない値（NaN）になっていないかを調べる
#   python tools/black_check.py expert|novice 種 はじめ秒 おわり秒 [何コマごとに描くか]
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
JS = """(a)=>{ const Y=__yz, V=Y.V, gl=V.G.gl, W=gl.drawingBufferWidth, H=gl.drawingBufferHeight, px=new Uint8Array(4*W), R=[];
 if(!window.B){ window.B=a.kind==='expert'?new YZBOT.Expert(Y.sim,a.seed):new YZBOT.Novice(Y.sim,a.seed,a.o||{}); window.G=B.run(); window.fr=0; }
 const bad=(n,x)=>{ if(typeof x==='number'&&!(x===x&&Math.abs(x)<1e9)) R.push([+Y.sim.t.toFixed(2),'NaN',n,String(x)]); };
 const t0=performance.now(); while(Y.sim.t<a.to&&performance.now()-t0<9000){ if(Y.state()==='end') return {R,done:true,t:Y.sim.t,n:fr}; const p=V.toScreen(B.out.x,B.out.y); Y.mouse.x=p.x; Y.mouse.y=p.y; Y.mouse.on=true; Y.mouse.key=Y.mouse.hold=Y.mouse.dock=false; Y.mouse.still=0; if(B.out.fire){Y.sim.pressFire();B.out.fire=false;} Y.tick(1/60); G.next(); fr++;
  if(Y.sim.t<a.from||fr%a.every) continue; V.render(Y.sim); let s=0,m=0,w=0; for(const q of [.2,.4,.6,.8]){ gl.readPixels(0,Math.floor(H*q),W,1,gl.RGBA,gl.UNSIGNED_BYTE,px); for(let i=0;i<W;i+=4){ const v=px[i*4]+px[i*4+1]+px[i*4+2]; s+=v; if(v>m)m=v; if(v>740)w++; } } const n=W; if(m<=6) R.push([+Y.sim.t.toFixed(2),'黒',Math.round(V.cam.x),Math.round(V.cam.y)]); else if(w>n*.55) R.push([+Y.sim.t.toFixed(2),'白',+(w/n).toFixed(2)]);
  bad('cam.x',V.cam.x); bad('cam.z',V.cam.z); bad('lan',V.lan.x); for(const f of Y.sim.fol){ bad('fol',f.x); bad('fol.ang',f.ang); } for(const u of Y.sim.w.gulpers){ bad('gul.x',u.x); bad('gul.ang',u.ang); bad('gul.vfy',u.vfy||0); }
  if(R.length>40) return {R,done:true,t:Y.sim.t,n:fr}; }
 return {R,done:Y.sim.t>=a.to,t:Y.sim.t,n:fr}; }"""
def run(kind, seed, a, b, every=1, w=1280, h=720):
    s, base = serve(); out = []; errs = []
    with sync_playwright() as p:
        br = launch(p); pg = br.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
        pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function('window.ready===true', timeout=60000); pg.add_script_tag(url=base + 'tools/bot.js'); pg.evaluate('()=>__yz.step(1.2)'); pg.click('#bGo')
        while True:
            r = pg.evaluate(JS, {'kind': kind, 'seed': seed, 'from': a, 'to': b, 'every': every}); out += r['R']
            if r['done']: break
        br.close()
    return kind, seed, r['t'], r['n'], out, errs
if __name__ == '__main__':
    k, s, t, n, out, errs = run(sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 1)
    print('%s%d %.0f秒まで %dコマ 異常%d エラー%s' % (k, s, t, n, len(out), errs[:3] or 'なし')); [print('  ', q) for q in out[:24]]
