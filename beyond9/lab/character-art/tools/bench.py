"""描画だけを測る。python -B tools/bench.py --frames 60 （Edge、Playwright）"""
from argparse import ArgumentParser
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = ArgumentParser()
parser.add_argument('--frames',type=int,default=60)
parser.add_argument('--quick', action='store_true')
parser.add_argument('--out',type=Path,default=root/'docs'/'performance.json')
args = parser.parse_args()

# requestAnimationFrame の実際の間隔を測る。最初の1枚は readback で完了を待ち、継続時間と分ける。
bench = """async ({width:w,height:h,n,mode,frames,cache,version:v})=>{
 const A=Atelier;
 A.flush();A.clearBoards();A.fast=cache;
 const canvas=document.querySelector('#meter');
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');
 const raf=()=>new Promise(r=>requestAnimationFrame(r));
 const buf=mode==='static'&&cache?HV.pen.canvas(w,h):null;
 const phase=mode==='static'?'idle':mode==='field'?'idle':mode;
 function scene(g,t){
   g.fillStyle='#fffcf7';g.fillRect(0,0,w,h);
   if(mode==='field'){
     g.save();g.scale(w/1600,h/900);A.land(g,'forest',t);g.restore();
   }
   const height=Math.min(h*(mode==='field'?.32:.9),w/n*1.23);
   for(let j=0;j<n;j++){
     const i=j%3;
     const o=A.frame(i,v,'normal',phase,mode==='static'?0:t,mode==='static');
     const x=w*(j+.5)/n,y=mode==='field'?h*.68:(h+height)/2;
     const p=A.actor(g,i,v,o,x,y,height,false,true,mode==='field');
     if(mode==='cast'&&p&&i===0)A.spark(g,p,o,height/525);
   }
 }
 const draw=(t,initial=false)=>{
   if(mode==='static'&&cache){
     if(initial)scene(buf.getContext('2d'),0);
     c.drawImage(buf,0,0);
   }else scene(c,t);
 };
 const start=performance.now();draw(0,true);c.getImageData(0,0,1,1);
 const first=performance.now()-start;
 for(let i=0;i<7;i++){await raf();draw(i/60);}
 let prev=await raf(),elapsed=0;
 const dt=[],cost=[];
 for(let i=0;i<frames;i++){
   const a=performance.now();
   draw((i+.5)/frames*3.6);
   cost.push(performance.now()-a);
   const next=await raf();dt.push(next-prev);elapsed+=next-prev;prev=next;
 }
 dt.sort((a,b)=>a-b);
 const round=x=>+x.toFixed(2),quant=p=>round(dt[Math.ceil(p*frames)-1]);
 const mem=performance.memory;
 return {w,h,n,v,mode,cache,frames,firstMs:round(first),fps:round(1000*frames/elapsed),
   medianMs:quant(.5),p95Ms:quant(.95),maxMs:quant(1),cpuSubmitMs:round(cost.reduce((a,b)=>a+b,0)/frames),
   jsHeapMiB:mem?round(mem.usedJSHeapSize/1048576):null,
   cacheMiB:round((A.stats().bytes+A.boardBytes()+(mode==='static'&&cache?4*w*h:0))/1048576),hits:A.stats().hits};
}"""
results = []
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-precise-memory-info'])
    page = b.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((root/'index.html').as_uri())
    gpu = page.evaluate("""()=>{
        lab.render({});
        for(const el of document.querySelectorAll('main,header'))el.hidden=true;
        const meter=document.createElement('canvas');meter.id='meter';
        meter.style.display='block';document.body.appendChild(meter);
        const g=document.createElement('canvas').getContext('webgl');
        const ext=g && g.getExtension('WEBGL_debug_renderer_info');
        return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):null;
    }""")
    configs = [('B',n,m,True) for n in [1,3,6] for m in ['static','idle','talk','cast','field']]
    configs += [('B',3,'static',False),('B',3,'field',False),('B',6,'field',False),('C',3,'field',True),('C',3,'idle',True),('A',3,'idle',True)]
    print(b.version,gpu)
    for w,h in ([(1280,720)] if args.quick else [(1280,720),(1920,1080),(2560,1440),(844,390)]):
        page.set_viewport_size(dict(width=w,height=h))
        for v,n,mode,cache in configs:
            result = page.evaluate(bench,dict(width=w,height=h,mode=mode,n=n,frames=args.frames,version=v,cache=cache))
            results.append(result)
            print(w,v,n,mode,cache,result['fps'],result['p95Ms'],result['hits'])
    assert not errors, errors
    args.out.parent.mkdir(exist_ok=True)
    args.out.write_text(json.dumps(dict(edge=b.version,gpu=gpu,results=results),indent=2)+'\n',encoding='utf-8')
    b.close()
