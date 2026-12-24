#   python tools/perf.py 1920 1080 [場所の名前の一部]
# 制作用：実時間で動かし、起動時間・1コマの間隔・処理時間を測る（?dev=1 の入り口から場所を移して測るデバッグ計測）
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (1920, 1080)
MEASURE = """(sec)=>new Promise(done=>{ const f=[],c=[]; let last=performance.now(), t0=last; const y=__yz; const S=y.sim;
 const id=setInterval(()=>{ if(S.head.cool<=0) S.pressFire(); },700); let a=0; const mv=setInterval(()=>{ a+=.05; y.mouse.on=true; y.mouse.key=y.mouse.hold=y.mouse.dock=false; y.mouse.still=0; y.mouse.x=innerWidth/2+Math.cos(a)*300; y.mouse.y=innerHeight/2+Math.sin(a)*220; },50);
 const loop=t=>{ const n=performance.now(); f.push(n-last); last=n; if(n-t0<sec*1000) requestAnimationFrame(loop); else { clearInterval(id); clearInterval(mv); f.shift(); f.sort((p,q)=>p-q); done({fps:+(1000*f.length/f.reduce((p,q)=>p+q,0)).toFixed(1),p50:+f[f.length>>1].toFixed(1),p95:+f[Math.floor(f.length*.95)].toFixed(1),p99:+f[Math.floor(f.length*.99)].toFixed(1),max:+f[f.length-1].toFixed(1)}); } }; requestAnimationFrame(loop); })"""
JS = """()=>{ const y=__yz,S=y.sim; const t0=performance.now(); for(let i=0;i<120;i++) y.tick(1/60); const t1=performance.now(); for(let i=0;i<60;i++) y.V.render(S); const t2=performance.now(); return {tick:+((t1-t0)/120).toFixed(2), renderJS:+((t2-t1)/60).toFixed(2)} }"""
s, base = serve()
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={'width': W, 'height': H}); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(base + 'index.html?dev=1'); pg.wait_for_function('window.ready===true', timeout=60000)
    print('起動', pg.evaluate("()=>({ready:Math.round(performance.now()), mem:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null, gpu:(()=>{const g=__yz.V.G.gl,e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''})()})"))
    pg.evaluate("()=>{ __yz.play(); const s=__yz.sim; window.S=s; for(let i=0;i<60;i++) s.addFollower(i%10==9?'jelly':i%10==4?'squid':'fish', s.head.x, s.head.y, 0, true); s.zoneSeen={0:1,1:1,2:1,3:1}; window.tp=(x,y)=>{s.head.x=x;s.head.y=y;s.trail.reset(x,y,0,900);for(const f of s.fol){f.x=x-60;f.y=y;} const v=__yz.V; v.cam.x=x;v.cam.y=y;} }")
    for name, x, y in [('一の海', 900, 400), ('盆地と亀', 3150, 1900), ('藻の柱', 2300, 3600), ('時を巻くもの', 2480, 4500), ('大断崖', 2440, 7300), ('夜光虫の群れ', 3640, 8340), ('くじらの谷', 2560, 10700), ('さいごの組（全身）', 2400, 10980)]:
        if len(sys.argv) > 3 and sys.argv[3] not in name: continue
        if '全身' in name: pg.evaluate("()=>{ const W=S.G.whale; for(const p of W.parts){ p.done=true; for(const l of p.lamps) l.litUntil=Infinity; } W.round.locked=false; W.round.hold=.6; }") # つながりきらないように、すぐ消える灯にして測る
        pg.evaluate('([x,y])=>tp(x,y)', [x, y]); pg.wait_for_timeout(2500 if '全身' in name else 0); pg.wait_for_timeout(700); r = pg.evaluate(MEASURE, 5); r.update(pg.evaluate(JS)); r['quality'] = pg.evaluate('()=>__yz.V.quality'); r['fol'] = pg.evaluate('()=>S.fol.length'); print(name, json.dumps(r, ensure_ascii=False))
    print('エラー', errs); b.close()
