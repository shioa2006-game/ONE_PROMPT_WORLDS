# 目線の絵をなぞって、本物のマウス操作で建てられるかを確かめる（検証用）
# 使い方: python tools/sketch_ui.py [画像の保存先フォルダ]   専用の一時プロファイルで動かすので、遊んでいるセーブには触れない
import sys, os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file:///' + os.path.join(HERE, '..', 'index.html').replace(os.sep, '/')
OUT = sys.argv[1] if len(sys.argv) > 1 else None
sys.stdout.reconfigure(encoding='utf-8')
ng = 0
def ok(c, t):
    global ng
    print(('OK  ' if c else 'NG  ') + t)
    if not c: ng += 1
CASES = [('piko', 'piko_up', 2), ('oben', 'oben_sky', 2), ('bald', 'bald_up', 2), ('finn', 'finn_bees', 2), ('ilsa', 'ilsa_tunnel', 1), ('thomas', 'thomas_hooks', 1), ('thomas', 'thomas_hooks', 1)]
JS_PARTS = """(id)=>{const d=FM.Sim.agentById(FMA.S,id).dream;return d.sketch.filter(p=>['stairs','ladder','lift','bridge','dig'].includes(p.t)).map(p=>p.t==='stairs'?['stairs',...p.from,...p.to]:p.t==='bridge'?['plat',p.x0,p.y,p.x1,p.y]:p.t==='dig'?['dig',p.x0,p.y0,p.x1,p.y1]:[p.t,p.x,p.y0,p.x,p.y1])}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge')
    for vw, vh in [(1920, 1080), (1366, 768)]:
        for n, (who, key, zoom) in enumerate(CASES):
            cx = b.new_context(viewport={'width': vw, 'height': vh}); pg = cx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(URL); pg.wait_for_function('window.FMA && FM.UI'); pg.evaluate('FMA.newGame(7); FMA.hold(true); FMA.step(20,1/30)')
            lift = not (who == 'thomas' and n == len(CASES) - 1)
            pg.evaluate("""([who,lift])=>{const S=FMA.S;S.hint=null;S.res=9999;S.met.fire_fish=S.met.fish_fire=1;S.unlocked.dig=S.unlocked.forge=true;S.unlocked.lift=lift;
              if(who==='thomas'){const s=FM.World.findSite(S.w,'forge',79,70,10);FM.Sim.build(S,{kind:'building',type:'forge',x:s.x,y:s.y},{noUndo:true});const a=FM.Sim.agentById(S,who);a.dreamsDone.push('thomas_market');}
              const a=FM.Sim.agentById(S,who);a.dream=null;FM.Sim.setSpeed&&0;FM.UI.selectAgent(a);FM.UI.startGaze(a);}""", [who, lift])
            pg.evaluate('FMA.step(90,1/60)')
            got = pg.evaluate("(w)=>FM.Sim.agentById(FMA.S,w).dream.key", who)
            chk = pg.evaluate("(w)=>FM.Render.sketchCheck(FMA.S,FM.Sim.agentById(FMA.S,w).dream)", who)
            parts = pg.evaluate(JS_PARTS, who); built = 0; msgs = []
            for k, (kind, x0, y0, x1, y1) in enumerate(parts):
                pg.evaluate("([k,x,y,z])=>{FM.UI.selectTool(k);FMA.cam(x,y,z);FMA.step(2,1/60)}", [kind, (x0 + x1) / 2 + 6, (y0 + y1) / 2 + 3, zoom])
                P = lambda x, y: pg.evaluate("([x,y])=>{const R=FM.Render.R;return [((x*16+8)-R.cam.x)*R.zd/R.dpr,((y*16+8)-R.cam.y)*R.zd/R.dpr]}", [x, y])
                p, q = P(x0, y0), P(x1, y1); before = pg.evaluate('FMA.S.stats.builds')
                pg.mouse.move(*p); pg.mouse.down(); pg.mouse.move((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, steps=3); pg.evaluate('FMA.step(20,1/60)'); pg.mouse.move(*q, steps=3); pg.evaluate('FMA.step(20,1/60)')
                tip = pg.evaluate("(document.getElementById('tip')||{}).innerText||''")
                if OUT and vw == 1920 and k == 0: pg.screenshot(path=os.path.join(OUT, 'sketch_%d_%s.png' % (n, who)))
                pg.mouse.up(); pg.evaluate('FMA.step(4,1/60)')
                if pg.evaluate('FMA.S.stats.builds') == before + 1: built += 1
                else: msgs.append('%s %s %s' % (kind, (x0, y0, x1, y1), tip.replace('\n', ' ')))
            pg.evaluate("()=>{FMA.S.dreamCheckAll=true;FMA.step(60,1/20);FMA.S.dreamCheckAll=true;FMA.step(60,1/20)}")
            done = pg.evaluate("([w,k])=>FM.Sim.agentById(FMA.S,w).dreamsDone.includes(k)", [who, key])
            ok(got == key and chk['n'] == 0 and built == len(parts) and done and not errs, '%dx%d %s%s：絵 %d 本をなぞって %d 本建ち、願いが叶う %s %s' % (vw, vh, key, '' if lift else '（滑車なし）', len(parts), built, ' / '.join(msgs), errs or ''))
            cx.close()
    b.close()
print('NG が %d 件' % ng if ng else 'すべて OK'); sys.exit(1 if ng else 0)
