# 制作用：通しで動かし、カメラのなめらかさ（1コマの移動と、その変化の大きさ）と、主役が画面の外へ出ていないかを調べる
#   python tools/camera_check.py expert|novice 種 おわり秒
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
JS = """(a)=>{ const Y=__yz, V=Y.V, S=Y.sim; if(!window.B){ window.B=a.kind==='expert'?new YZBOT.Expert(S,a.seed):new YZBOT.Novice(S,a.seed,{want:6}); window.G=B.run(); window.R={jerk:[],out:[],zmin:9,n:0,fk:0,far:0}; window.P=null; }
 const t0=performance.now(); while(S.t<a.to&&performance.now()-t0<9000){ if(Y.state()==='end'||S.finale) return {done:true,R,t:S.t}; const p=V.toScreen(B.out.x,B.out.y); Y.mouse.x=p.x; Y.mouse.y=p.y; Y.mouse.on=true; Y.mouse.key=Y.mouse.hold=Y.mouse.dock=false; Y.mouse.still=0; if(B.out.fire){S.pressFire();B.out.fire=false;} Y.tick(1/60); G.next(); R.n++;
  const c=V.cam, h=S.head; if(P){ const vx=(c.x-P.x)*60, vy=(c.y-P.y)*60, vz=(c.z-P.z)/c.z*60, ax=vx-P.vx, ay=vy-P.vy, j=Math.hypot(ax,ay); if(P.ok&&S.mode==='play'){ if(j>90) R.jerk.push([+S.t.toFixed(2),Math.round(j),Math.round(h.x),Math.round(h.y)]); const dx=Math.abs(h.x-c.x)/V.halfW, dy=Math.abs(h.y-c.y)/V.halfH; R.far=Math.max(R.far,dx,dy); if(dx>.93||dy>.93) R.out.push([+S.t.toFixed(2),+dx.toFixed(2),+dy.toFixed(2)]); if(V.frm&&V.frm.k>.5) R.fk++; } R.zmin=Math.min(R.zmin,c.z); window.P={x:c.x,y:c.y,z:c.z,vx,vy,ok:true}; } else window.P={x:c.x,y:c.y,z:c.z,vx:0,vy:0}; }
 return {done:S.t>=a.to,R,t:S.t}; }"""
kind, seed, to = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); s, base = serve()
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function('window.ready===true', timeout=60000); pg.add_script_tag(url=base + 'tools/bot.js'); pg.evaluate('()=>__yz.step(1.2)'); pg.click('#bGo'); pg.evaluate('()=>__yz.step(1.5)')
    while True:
        r = pg.evaluate(JS, {'kind': kind, 'seed': seed, 'to': to})
        if r['done']: break
    b.close(); R = r['R']; print('%s%d %.0f秒 %dコマ  急な動き%d %s  画面の端のきわ（93％より外）%d %s  いちばん端に寄った所 %.0f％（100％をこえると画面の外）  いちばん引いた倍率%.2f  据えた時間%.0f秒' % (kind, seed, r['t'], R['n'], len(R['jerk']), R['jerk'][:6], len(R['out']), R['out'][:4], R['far'] * 100, R['zmin'], R['fk'] / 60))
