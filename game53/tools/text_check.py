# 制作用：案内と話しことばの全文を、いろいろな大きさの画面に出し、画面からはみ出さないか・ほかの文字と重ならないかを調べる
import sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
from concurrent.futures import ThreadPoolExecutor
R = os.path.join(os.path.dirname(__file__), '..', 'js'); T = {'hint': set(), 'talk': set()}
src = {f: open(os.path.join(R, f), encoding='utf-8').read() for f in ('ui.js', 'main.js', 'maps.js')}
for m in re.finditer(r"text: '([^']+)'", src['maps.js']): T['hint'].add(m.group(1))
for f in ('ui.js', 'main.js'):
    for call, body in re.findall(r"\b(say|talk)\(((?:[^()]|\([^()]*\))*)\)", src[f]):
        for q in re.findall(r"'([^']*[ぁ-ん][^']*)'", body): T['hint' if call == 'say' else 'talk'].add(q)
for q in re.findall(r"'([^']*[ぁ-ん][^']*)'", src['ui.js'][src['ui.js'].index('lesson(dt) {'):src['ui.js'].index('hint(dt) {')]): T['hint'].add(q)
S = [(1280, 720), (1366, 768), (1920, 1080), (1024, 768), (800, 1280), (844, 390), (390, 844)]
JS = """([id,list])=>{ const e=document.getElementById(id), o=[]; e.classList.add('on'); const O=['counts','tools','place'].map(k=>[k,document.getElementById(k).getBoundingClientRect()]); for(const t of list){ e.innerHTML=t; const r=e.getBoundingClientRect(), pad=parseFloat(getComputedStyle(e).paddingLeft)*.8, x0=r.left+pad, x1=r.right-pad; if(x0<2||x1>innerWidth-2) o.push([t,'はみ出し',Math.round(x0),Math.round(x1)]); for(const [k,b] of O) if(x0<b.right&&x1>b.left&&r.top<b.bottom&&r.bottom>b.top) o.push([t,'重なり '+k]); } e.innerHTML=''; return o; }"""
def one(q):
    w, h = q; _, base = serve(); out = []; bad = 0
    with sync_playwright() as p:
        b = launch(p); pg = b.new_page(viewport={'width': w, 'height': h}); pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function('window.ready===true', timeout=60000); pg.evaluate('()=>{__yz.step(1.2)}'); pg.click('#bGo'); pg.evaluate("()=>{__yz.step(.2); const S=__yz.sim; for(let i=0;i<67;i++) S.addFollower('fish',0,0,0,true); S.gems=33; __yz.step(.6)}"); pg.wait_for_timeout(500)
        for k in T:
            r = pg.evaluate(JS, [k, sorted(T[k])]); bad += len(r); out.append('%dx%d %s %d文 %s' % (w, h, k, len(T[k]), '○' if not r else r[:5]))
        b.close()
    return bad, out
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex: R = list(ex.map(one, S))
    for b, o in R: print('\n'.join(o))
    print('不具合', sum(b for b, _ in R))
