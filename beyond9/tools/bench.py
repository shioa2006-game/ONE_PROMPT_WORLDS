"""同一の保存段階を使い、ブラウザのフレーム間隔を比較。play.py main の後に実行。
python -B tools/bench.py [原作のフォルダ] [--width 1280 1920]
"""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright
from capture import ROOT, ARGS, load, before

CASES = [('村','v1',''),('町','t2',''),('大図書館','l2',''),
         ('複数対象','g1','greenhouse'),('戦闘','f1','forest'),('帰還','b2','')]
MEASURE = """([spell,ms])=>new Promise(resolve=>{
    let values=[],peak=0,targets=0,start,prev;
    const frame=t=>{
        const now=performance.now();
        if(!start){ start=now; if(spell) BOT.cast(['sil','non','ak'],['ak']); }
        else values.push(now-prev);
        peak=Math.max(peak, HV.fx.list().length);
        targets=Math.max(targets,(HV.sp.marks||[]).length);
        prev=now;
        if(now-start < ms) return requestAnimationFrame(frame);
        values.sort((a,b)=>a-b);
        const n=values.length;
        resolve([n, (n*1000/(now-start)).toFixed(1), values[Math.floor(n*.95)].toFixed(1),
          values[n-1].toFixed(1),HV.stage.quality,peak,targets]);
    };
    requestAnimationFrame(frame);
})"""

def run(browser, root, w, timing):
    errors=[]
    for name,step,place in CASES:
        pg=browser.new_page(viewport=dict(width=w,height=round(w*9/16)), device_scale_factor=1)
        pg.on('pageerror',lambda e:errors.append(str(e)))
        try:
            load(pg,root,step,place)
            if name=='戦闘':
                before(pg,12)
            if name=='帰還':
                pg.evaluate("()=>{HV.speed=15;HV.auto=1;BOT.cast('libra',['sana'])}")
                pg.wait_for_function("()=>HV.fx.list().some(q=>q.type==='home')")
                pg.evaluate("()=>{HV.speed=1;HV.auto=0}")
            stats=pg.evaluate(MEASURE,[name=='複数対象',timing])
            print(w,root.name,name,*stats,flush=True)
            if name=='帰還':
                assert stats[-2]>45, stats
            if name=='複数対象':
                assert stats[-1]>1, stats
            assert not errors,errors
        finally:
            pg.close()

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('base',nargs='?',type=Path)
    parser.add_argument('--width',nargs='+',type=int,default=[1280])
    parser.add_argument('--ms',type=int,default=3000)
    opts=parser.parse_args()
    with sync_playwright() as play:
        b=play.chromium.launch(channel='msedge',args=ARGS)
        p=b.new_page()
        print(b.version, p.evaluate("""()=>{
          const g=document.createElement('canvas').getContext('webgl');
          const ext=g && g.getExtension('WEBGL_debug_renderer_info');
          return ext && g.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        }"""))
        p.close()
        print('幅 作品 場所 フレーム数 fps p95(ms) 最大(ms) 品質 粒子最大 選択数最大')
        for width in opts.width:
            for target in [opts.base,ROOT]:
                if target:
                    run(b,target.resolve(),width,opts.ms)
        b.close()
