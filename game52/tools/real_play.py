# 本物のマウスとキーボードの入力で、題名から結末まで通す。
#   python tools/real_play.py 出力フォルダ [--nopals] [--hop] [--reload] [--size WxH] [--speed 1]
# 「次に何を押すか」は tools/bot.js（内部の状態を全部知っている自動係）が決める。
# 操作は Playwright のマウス・キー操作で送る。人間の初見の代わりにはならない。
import sys, json, pathlib, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
A = sys.argv; out = pathlib.Path(A[1]); out.mkdir(parents=True, exist_ok=True)
W, H = 1280, 720
if '--size' in A: W, H = map(int, A[A.index('--size') + 1].split('x'))
here = pathlib.Path(__file__).resolve().parent
url = (here.parent / 'index.html').as_uri()
opt = {'pals': '--nopals' not in A, 'loose': True, 'hop': '--hop' in A}
INJECT = '''(opt)=>{ const app=__HO, HO=window.HO; app.noBlur=true;
 const w=window.__want={held:{},pulse:[],warp:-1,ride:0,done:null,log:[],aim:[0,0],dig:0,ev:[]}; const sim=app.sim;
 const px=new Proxy(sim,{get(t,k){ if(k==='goHead') return (n)=>{w.warp=n}; if(k==='startRide') return ()=>{w.ride=1}; const v=t[k]; return typeof v==='function'?v.bind(t):v; }});
 const it=HO.botPlay(px,opt,(...m)=>w.log.push(m.join(' '))); let last=sim.time; w.fr=[]; let pt=performance.now();
 const emit=sim.emit.bind(sim); sim.emit=(t,o)=>{ if(['wake','palout','headroom','ridestart','finale','rockbreak','placed','level','carry'].includes(t)) w.ev.push([t,+sim.stat.time.toFixed(1)]); return emit(t,o); };
 const f=()=>{ const n=performance.now(); w.fr.push(n-pt); pt=n; if(app.sim!==sim||w.stop) return; requestAnimationFrame(f); if(app.mode!=='play'||w.warp>=0||w.ride) { last=sim.time; w.held={}; w.dig=0; return; }
  let k=0; while(last<sim.time-1e-6&&k<40&&w.warp<0&&!w.ride&&!w.done){ last+=HO.DT; k++; const r=it.next(); if(r.done){w.done={ok:r.value};break;} const o=r.value; w.held={KeyA:o.left,KeyD:o.right,KeyS:o.down,Space:o.jumpHeld||o.jump}; if(o.jump&&w.lastHeld) w.pulse.push('Space'); w.lastHeld=o.jumpHeld||o.jump; if(o.roll) w.pulse.push('roll'); w.dig=o.dig; w.aim=[o.aimx,o.aimy]; }
 }; requestAnimationFrame(f); }'''
POLL = '''()=>{const w=__want,a=__HO,c=a.view.cam,cv=document.querySelector('#gl').getBoundingClientRect(); const p=w.pulse,l=w.log,e=w.ev; w.pulse=[];w.log=[];w.ev=[];
 return {h:w.held,p,l,e,d:w.dig,x:(w.aim[0]-c.x)/c.w*cv.width+cv.width/2,y:(w.aim[1]-c.y)/c.h*cv.height+cv.height/2,warp:w.warp,ride:w.ride,done:w.done,mode:a.mode,err:a.lastErr||null,ph:a.sim.phase,aw:[...a.sim.awake].filter(Boolean).length}}'''
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H}); logs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
    t0 = time.time(); T = lambda: f'{time.time() - t0:6.1f}s'
    def boot(txt):
        pg.goto(url); pg.wait_for_timeout(1300); pg.evaluate('()=>{__HO.noBlur=true}')
        pg.screenshot(path=str(out / f'title_{txt}.png'))
        pg.get_by_role('button', name=txt).first.click(); print(T(), 'ボタン', txt)
        n = 0
        while pg.evaluate('()=>__HO.mode') != 'play':
            pg.wait_for_timeout(200); n += 1
            if n > 300: print('始まらない'); return
        print(T(), '操作できるようになった'); pg.add_script_tag(path=str(here / 'bot.js')); pg.evaluate(INJECT, opt)
    boot('掘りはじめる')
    held = {}; dig = False; shots = 0; reloaded = '--reload' not in A; res = None; mode0 = ''
    def rel():
        global dig
        for k, v in list(held.items()):
            if v: pg.keyboard.up(k); held[k] = 0
        if dig: pg.mouse.up(); dig = False
    while time.time() - t0 < 900:
        s = pg.evaluate(POLL)
        for l in s['l']: print(T(), l)
        for e in s['e']:
            print(T(), '  >', e)
            if e[0] in ('wake', 'palout', 'finale', 'carry') and shots < 40: pg.screenshot(path=str(out / f'p{shots:02d}_{e[0]}.png')); shots += 1
        if s['err']: print('ERR', s['err']); break
        if s['mode'] == 'end': res = 'end'; break
        if s['done'] and not s['done']['ok']: res = 'botfail'; break
        if not reloaded and s['aw'] >= 2 and s['mode'] == 'play':
            rel(); pg.wait_for_timeout(1500); a = pg.evaluate('()=>[__HO.sim.amber,[...__HO.sim.awake],[...__HO.sim.palSt],__HO.sim.stat.time]'); print(T(), '読み込みなおす前', a)
            reloaded = True; boot('つづきから'); print(T(), '読み込みなおした後', pg.evaluate('()=>[__HO.sim.amber,[...__HO.sim.awake],[...__HO.sim.palSt],__HO.sim.stat.time]')); held = {}; continue
        if s['warp'] >= 0 and s['mode'] == 'play':
            rel(); pg.keyboard.press('KeyM'); pg.wait_for_timeout(180)
            q = pg.evaluate('(k)=>{const r=document.querySelector("#mapCv").getBoundingClientRect();const s=__HO.ui.spots.find(q=>q[2]===k);return s?[r.left+s[0]*r.width,r.top+s[1]*r.height]:null}', s['warp'])
            if q: pg.mouse.click(*q)
            else: print('地図に番号がない', s['warp']); pg.keyboard.press('KeyM')
            pg.wait_for_timeout(80); pg.evaluate('()=>{__want.warp=-1}'); continue
        if s['ride'] and s['mode'] == 'play': rel(); pg.keyboard.press('KeyE'); pg.wait_for_timeout(300); pg.evaluate('()=>{__want.ride=0}'); print(T(), 'E を押した', pg.evaluate('()=>[__HO.sim.phase,__HO.mode]')); continue
        if s['mode'] != 'play': rel(); pg.wait_for_timeout(30); continue
        pg.mouse.move(max(2, min(W - 2, s['x'])), max(2, min(H - 2, s['y'])))
        for k, v in s['h'].items():
            v = 1 if v else 0
            if held.get(k, 0) != v: (pg.keyboard.down if v else pg.keyboard.up)(k); held[k] = v
        if bool(s['d']) != dig: (pg.mouse.down if s['d'] else pg.mouse.up)(); dig = bool(s['d'])
        for p in s['p']:
            if p == 'roll': pg.mouse.click(max(2, min(W - 2, s['x'])), max(2, min(H - 2, s['y'])), button='right')
            else: pg.keyboard.up('Space'); pg.keyboard.down('Space'); held['Space'] = 1
    print(T(), '結果', res, pg.evaluate('()=>JSON.stringify(__HO.sim.stat)'))
    fr = pg.evaluate('()=>{const f=__want.fr.slice(5).sort((a,b)=>a-b),n=f.length;return {n,med:f[n>>1],p95:f[(n*.95)|0],p99:f[(n*.99)|0],max:f[n-1],over25:f.filter(x=>x>25).length}}'); print('こま間隔ms', json.dumps(fr))
    if res == 'end':
        pg.wait_for_timeout(1500); pg.screenshot(path=str(out / 'end.png')); print('終わりの画面', pg.evaluate('()=>[...document.querySelectorAll("button")].filter(b=>b.checkVisibility({visibilityProperty:true,opacityProperty:true})).map(b=>b.textContent)'))
    else: pg.screenshot(path=str(out / 'fail.png'))
    pg.evaluate('()=>{__want.stop=1}')
    bt = pg.evaluate('()=>[...document.querySelectorAll("button")].filter(b=>b.checkVisibility({visibilityProperty:true,opacityProperty:true})).map(b=>b.textContent)')
    if res == 'end' and bt:
        pg.get_by_role('button', name=bt[0]).first.click(); pg.wait_for_timeout(2500); print('一つ目のボタンのあと', pg.evaluate('()=>[__HO.mode,__HO.sim.phase,[...__HO.sim.awake]]')); pg.screenshot(path=str(out / 'after_end.png'))
    for l in logs[:20]: print(l[:400])
    b.close()
