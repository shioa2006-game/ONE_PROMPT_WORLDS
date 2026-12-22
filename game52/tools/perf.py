# こま落ちの計測。窓の大きさ・画質ごとに、第4節を転がる場面と最後の転がりの、こま間隔(ms)を取る。
#   python tools/perf.py [秒]      ※ほかの重い処理を止めてから使う
import sys, json, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent; url = (here.parent / 'index.html').as_uri(); S = float(sys.argv[1]) if len(sys.argv) > 1 else 5
REC = '(ms)=>new Promise(ok=>{const f=[];let p=performance.now(),c=0;const t0=p;const o=__HO.frame;__HO.frame=(d)=>{const a=performance.now();o(d);c+=performance.now()-a;};const g=()=>{const n=performance.now();f.push(n-p);p=n;if(n-t0<ms)requestAnimationFrame(g);else{__HO.frame=o;f.shift();f.sort((a,b)=>a-b);const N=f.length;ok({n:N,med:+f[N>>1].toFixed(1),p95:+f[N*.95|0].toFixed(1),p99:+f[N*.99|0].toFixed(1),max:+f[N-1].toFixed(1),js:+(c/N).toFixed(2)})}};requestAnimationFrame(g)})'
ROLL = '()=>{let c=0;__HO.testInput=()=>{const i=HO.noInput(),s=__HO.sim;c++;if(!s.p.ball&&c>1)i.roll=1;const d=s.g.secs[Math.min(5,s.here())].dir;if(d>0)i.right=1;else i.left=1;return i}}'
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for (w, h, dpr, q) in [(1280, 720, 1, 1), (1920, 1080, 1, 1), (2560, 1440, 1, 1), (2560, 1440, 1, .6), (900, 700, 1, 1)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr); pg = ctx.new_page(); pg.goto(url); pg.wait_for_timeout(900)
        pg.add_script_tag(path=str(here / 'shot_lib.js')); pg.evaluate('(q)=>{__HO.noBlur=true;__HO.opt.quality=q;__HO.applyOpt();T52.start()}', q); pg.wait_for_timeout(400)
        pg.evaluate('()=>T52.at(3,true,[1,2,3,4,5])'); pg.wait_for_timeout(900); pg.evaluate(ROLL); r1 = pg.evaluate(REC, S * 1000)
        pg.evaluate('()=>{const s=__HO.sim;s.looseSt.fill(2);s.rockSt.fill(0);for(let j=0;j<6;j++){s.g.secs[j].bones.forEach(b=>s.expose(j,b.i));s.wake(j)}s.phase="head";s.startRide()}'); pg.wait_for_timeout(1500); r2 = pg.evaluate(REC, S * 1000)
        print(f'{w}x{h} 画質{q}', '第4節', json.dumps(r1), '最後', json.dumps(r2), 'err', pg.evaluate('()=>__HO.lastErr||null')); ctx.close()
    b.close()
