"""研究室の実際の舞台で、描画命令とブラウザーのフレーム間隔を分けて測る。"""
import json
import sys
import platform
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs'
DATA.mkdir(exist_ok=True)
CASES = {
    'one': 'solo&id=fin',
    'three': 'trio',
    'six': 'group&group=fin,lotta,nils,uncle,borg,hegel',
    'nine': 'all&action=idle',
    'talk': 'trio&action=talk',
    'walk': 'trio&action=walk',
    'cast': 'trio&action=cast',
    'float': 'magic&state=float',
    'battle': 'group&group=shimi,shika,yoroi&action=hit',
    'sword': 'solo&id=yoroi&action=strike',
    'A': 'A', 'B': 'B', 'C': 'C'
}
MEASURE = """async ([seconds,n])=>{
 const s=lab.s,d=Stage.duration(s),frame=()=>new Promise(requestAnimationFrame);
 const heap=()=>performance.memory?performance.memory.usedJSHeapSize:null;
 const startHeap=heap(), intervals=[],js=[],memory=[];
 for(let i=0;i<12;i++){await frame();lab.paint()}
 let begin=await frame(),prev=begin;
 do {
   const now=await frame();
   intervals.push(now-prev);prev=now;
   s.t=n===0?(now-begin)/1000%d:d*((intervals.length-1)%n)/n;
   lab.paint();js.push(lab.cost);
   if(js.length%180===0)memory.push(heap());
 }while(n?intervals.length<n:prev-begin<seconds*1000);
 function stats(times){
    const a=times.slice().sort((a,b)=>a-b),k=a.length;
    const avg=a.reduce((u,v)=>u+v)/k;
    return {avg,median:(a[Math.floor(k/2)]+a[Math.ceil(k/2)-1])/2,p95:a[Math.ceil(.95*k)-1],max:a[k-1]};
 }
 const span=stats(intervals);
 return {frames:js.length,duration:(prev-begin)/1000,canvas:[stage.width,stage.height],
    init:lab.first,js:stats(js),interval:span,fps:1000/span.avg,late:intervals.filter(x=>x>33.3).length,
    heap:[startHeap,...memory,heap()],jsRaw:js.map(x=>+x.toFixed(2)),intervalRaw:intervals.map(x=>+x.toFixed(2))};
}"""
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',args=['--enable-precise-memory-info','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    out={'os':platform.platform(),'browser':browser.version,'cases':[]}
    for w,h,dpr,keys in [(1280,720,1,['nine','A']),(2560,1440,1,['nine','A']),
                         (844,390,2,['nine','A']),(1024,768,2,['nine','A']),
                         (1920,1080,1,list(CASES)+['standard','light','long'])]:
        if '--landscape' in sys.argv and w!=844: continue
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        for key in keys:
            case=CASES.get(key,CASES['nine'])
            lod={'standard':1,'light':0}.get(key,2)
            page.goto((ROOT/'index.html').as_uri()+f'?play=0&lod={lod}&mode='+case)
            if 'renderer' not in out:
                out['renderer']=page.evaluate("""()=>{const gl=document.createElement('canvas').getContext('webgl');
                const ext=gl?.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null}""")
            data=page.evaluate(MEASURE,[60,0 if key=='long' else 120])
            assert not errors,errors
            out['cases'].append(dict(label=key,viewport=[w,h,dpr],lod=lod,**data))
            print(w,key,round(data['fps'],1),round(data['js']['avg'],2),round(data['js']['p95'],2))
        page.close()
    browser.close()
    path='landscape.json' if '--landscape' in sys.argv else 'performance.json'
    (DATA/path).write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
