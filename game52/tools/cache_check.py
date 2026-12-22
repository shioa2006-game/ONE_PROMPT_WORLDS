# 描画の使い回しの検査。自動操作で遊び進めた途中の絵と、覚えていたもの（型紙・升の仕分け・地形の写し）を全部捨てて一から作り直した絵が、
# 同じになるかを調べる（エンディングの全景は、もとから描くたびに粒が少しゆれるので、同じこまを2回描いた差も測り、それを超えたら失敗とする）。あわせて、画質の切りかえ・画面の大きさの変更・場所の移動・はじめから、も確かめる。
#   python tools/cache_check.py [節 0〜5 をカンマで] [--secs 節ごとに進める秒数]
import sys, pathlib, argparse
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); here = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser(); ap.add_argument('secs_', nargs='?', default='0,1,2,3,4,5'); ap.add_argument('--secs', type=int, default=60); A = ap.parse_args()
SEED = '(()=>{let a=1;window.__seed=(n)=>{a=n>>>0};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})()'   # 乱数を固定できるように差しかえる
LIB = '''()=>{const V=()=>__HO.view;const grab=()=>{const v=V(),G=v.gl,gl=G.gl,sh=v.shake;__seed(7);v.shake=0;const p=v.parts.length,r=v.runPh;v.draw();v.parts.length=p;v.runPh=r;v.shake=sh;const a=new Uint8Array(G.w*G.h*4);gl.readPixels(0,0,G.w,G.h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
 window.C52={dif(a,b){let n=0,m=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d>m)m=d;if(d>2)n++}return [n,m]},cmp(){const v=V(),a0=grab(),a=grab(),g=v.gl.ground,s=__HO.sim,yu=C52.dif(a0,a);g.fresh=true;g.setLayer(s.g);g.setField(s.g);g.wipe();const [n,m]=C52.dif(a,grab());return {ちがう:n,最大:m,描くたびのゆれ:yu[0],大きさ:v.gl.w+'x'+v.gl.h,GLエラー:v.gl.gl.getError()}},
 play(k,sec){const a=__HO;let it=C52.it;for(let i=0;i<sec*60;i++){if(a.sim.awake[k]&&C52.k!==k)break;a.frame(1/60)}},
 start(k){P52.scene('walk');const a=__HO;T52.at(k,false,k>1?[1,2]:[]);const it=HO.botPlay(a.sim,{},()=>0);a.testInput=()=>{const r=it.next();return r.done?HO.noInput():r.value}}}}'''
bad = 0
def show(name, r):
    global bad; ok = r['ちがう'] <= r['描くたびのゆれ'] * 1.3 and r['GLエラー'] == 0; bad += not ok; print(('○' if ok else '×'), name, r)
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page(); errs = []; pg.add_init_script(SEED); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((here.parent / 'index.html').as_uri()); pg.wait_for_timeout(900)
    for f in ('shot_lib.js', 'bot.js', 'perf_lib.js'): pg.add_script_tag(path=str(here / f))
    pg.evaluate('()=>{__HO.hold=true;__HO.noBlur=true;__HO.noSave=true}'); pg.evaluate(LIB)
    for k in [int(v) for v in A.secs_.split(',')]:
        pg.evaluate('(k)=>C52.start(k)', k)
        for part in range(3):
            pg.evaluate('([k,s])=>C52.play(k,s)', [k, A.secs / 3]); show(f'第{k + 1}節 {round((part + 1) * A.secs / 3)}秒 (いま第{pg.evaluate("()=>__HO.sim.here()+1")}節・目覚め{pg.evaluate("()=>__HO.sim.awake.filter(v=>v).length")})', pg.evaluate('()=>C52.cmp()'))
        pg.evaluate("()=>{__HO.view.quality=.5;for(let i=0;i<30;i++)__HO.frame(1/60)}"); show('  かるい に切りかえ', pg.evaluate('()=>C52.cmp()')); pg.evaluate("()=>{__HO.view.quality=.75;for(let i=0;i<30;i++)__HO.frame(1/60)}"); show('  ふつう に切りかえ', pg.evaluate('()=>C52.cmp()'))
        pg.set_viewport_size({'width': 1000, 'height': 800}); pg.wait_for_timeout(100); pg.evaluate("()=>{__HO.view.quality=1;for(let i=0;i<30;i++)__HO.frame(1/60)}"); show('  窓の大きさを変更', pg.evaluate('()=>C52.cmp()')); pg.set_viewport_size({'width': 1280, 'height': 720}); pg.wait_for_timeout(100)
    pg.evaluate("()=>{P52.scene('ride');for(let i=0;i<600;i++)__HO.frame(1/60)}"); show('最後の転がり', pg.evaluate('()=>C52.cmp()'))
    pg.evaluate("()=>P52.scene('ending')")
    for t in (200, 420, 700, 1100): pg.evaluate(f"()=>{{while((window.__e=(window.__e||0)+1)<{t})__HO.frame(1/60)}}"); show(f'エンディング {t}こま', pg.evaluate('()=>C52.cmp()'))
    pg.evaluate("()=>{P52.scene('title');for(let i=0;i<60;i++)__HO.frame(1/60)}"); show('題の画面にもどる', pg.evaluate('()=>C52.cmp()')); print('最後のエラー', pg.evaluate('()=>__HO.lastErr||null'), errs[:3], '失敗', bad); b.close()
sys.exit(1 if bad or errs else 0)
