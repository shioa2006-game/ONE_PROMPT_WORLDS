"""実際のギャラリーで UI・高精細設定と魔法の軌跡を含めて測定する。"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
results=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-precise-memory-info'])
    p=b.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((root/'index.html').as_uri())
    for w,h in [(1280,720),(1920,1080),(2560,1440),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        for mode,v in [('trio','B'),('face','D'),('field','C'),('dialog','D'),('magic','B')]:
            row=p.evaluate("""async ([mode,v])=>{
              const raf=()=>new Promise(r=>requestAnimationFrame(r));
              const play=document.getElementById('play');
              const options={mode,v,place:'forest',id:1};
              const t=performance.now();
              lab.render(options);
              const ready=performance.now()-t;
              play.click();
              for(let i=0;i<12;i++)await raf();
              let last=await raf(),sum=0;
              const dt=[];
              for(let j=0;j<132;j++){const x=await raf();dt.push(x-last);sum+=x-last;last=x;}
              play.click();dt.sort((a,b)=>a-b);
              const r=x=>+x.toFixed(2), el=lab.panels()[0].el;
              return {w:innerWidth,h:innerHeight,mode,v,buffer:[el.width,el.height],
                switchMs:r(ready),fps:r(132000/sum),medianMs:r(dt[65]),p95Ms:r(dt[125]),maxMs:r(dt[131]),
                slow:dt.filter(x=>x>33.5).length,jsHeapMiB:r(performance.memory.usedJSHeapSize/1048576)};
            }""",[mode,v])
            print(w,h,mode,row['fps'],row['p95Ms'],row['maxMs'])
            results.append(row)
    assert not errors,errors
    (root/'docs').mkdir(exist_ok=True)
    (root/'docs'/'live.json').write_text(json.dumps(dict(edge=b.version,frames=132,results=results),indent=2)+'\n',encoding='utf-8')
    b.close()
