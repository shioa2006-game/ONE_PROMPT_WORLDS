"""人物と舞台の短時間描画試験。Edge と Python Playwright が必要。
python -B tools/bench.py で人物・舞台の全条件を計測する。
"""
from argparse import ArgumentParser
from pathlib import Path
import json, platform, re, time
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
parser=ArgumentParser()
parser.add_argument('--part',choices=('actors','scenes','all'),default='all')
parser.add_argument('--quick',action='store_true',help='1280×720、各12区間の予備試験')
parser.add_argument('--out',type=Path,default=root/'docs'/'performance.json')
args=parser.parse_args()

# 入力はベンチ画面と同じ。時刻だけは区間数に合わせて1周期を走査する。
test="""async s=>{
 const U=Uniform,A=Atelier,raf=()=>new Promise(r=>requestAnimationFrame(r));
 const {frames,w,h,task}=s;
 // 読み戻し頻度によるブラウザ内部の描画方式の切替を他の条件へ波及させない。
 const cv=document.createElement('canvas');
 cv.width=w;cv.height=h;document.querySelector('canvas').replaceWith(cv);
 const c=cv.getContext('2d');
 const scene=['dialog','field','battle','magic'].includes(task);
 const draw=(t,offset=0)=>U.bench(c,{...s,t,offset});
 const now=()=>performance.now();
 const round=x=>+x.toFixed(3);
 U.clearBench();A.flush();A.clearBoards();
 const start=now();
 draw(0);const submitted=now();
 c.getImageData(0,0,1,1);
 const first=now()-start;
 let swap=null,change=null;
 if(!scene){
   const a=now();draw(0,1);swap=now()-a;
   U.clearBench();
 }else{
   // 絵と背景を保持した状態で別の舞台から戻るときの同期処理時間。
   U.bench(c,{...s,t:0,task:task==='field'?'dialog':'field'});
   await raf();
   const a=now();draw(0);change=now()-a;
 }
 for(let i=0;i<4;i++){await raf();draw((i+1)/60)}
 const dt=[],cpu=[];let prev=await raf(),elapsed=0;
 const initial=U.benchStats();
 for(let j=0;j<frames;j++){
   const t=now();draw((j+.5)*4/frames);cpu.push(now()-t);
   const next=await raf();dt.push(next-prev);elapsed+=next-prev;prev=next;
 }
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);
 const q=(arr,p)=>round(arr[Math.ceil(p*frames)-1]);
 const stats=U.benchStats(),mem=performance.memory;
 return {w,h,version:s.v==='D'?['Light','Standard','High'][s.lod]:s.v,n:s.n,task,
    clone:s.clone,cache:s.cache,place:s.place,frames,
    firstMs:round(first),firstSubmitMs:round(submitted-start),swapSubmitMs:swap===null?null:round(swap),changeSubmitMs:change===null?null:round(change),
    fps:round(1000*frames/elapsed),medianMs:q(dt,.5),p95Ms:q(dt,.95),maxMs:q(dt,1),
    over33:dt.filter(d=>d>33.3).length,over33Pct:round(100*dt.filter(d=>d>33.3).length/frames),
    submitMs:round(cpu.reduce((a,b)=>a+b,0)/frames),submitP95Ms:q(cpu,.95),
    heapMiB:mem?round(mem.usedJSHeapSize/1048576):null,
    cacheMiB:round((stats.bytes+A.boardBytes()+A.stats().bytes)/1048576),
    reuse:stats.hits-initial.hits};
}"""

def run():
    dims=[(1280,720),(1366,768),(1920,1080),(2560,1440),(844,390),(390,844)]
    targets=[('A',2),('B',2),('C',2),('D',2),('D',1),('D',0)]
    actors=[(n,'idle',False,False) for n in (1,3,6,10)]
    actors.extend([(3,'static',False,False),(3,'static',False,True),
                   (10,'idle',True,False),(10,'idle',True,True),
                   (3,'talk',False,False),(3,'cast',False,False)])
    scenes=[(3,'field',False,False),(2,'dialog',False,False),(3,'battle',False,False),(3,'magic',False,False)]
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-precise-memory-info'])
        page=b.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        # 操作欄や自動再生との二重描画を避ける。依存は実際のページと同じ順に読み込む。
        srcs=re.findall(r'<script[^>]* src="([^"]+)"', (root/'index.html').read_text('utf-8'))
        page.set_content('<style>body{margin:0}canvas{display:block}</style><canvas></canvas>')
        for src in srcs:
            if src=='gallery.js' or (args.part=='actors' and src=='scenes.js'):continue
            page.add_script_tag(path=str(root/src))
            if src=='bench.js':break
        if 'bench.js' not in srcs:page.add_script_tag(path=str(root/'bench.js'))
        assert not errors,errors
        gpu=page.evaluate("""()=>{
            const g=document.createElement('canvas').getContext('webgl');
            const e=g&&g.getExtension('WEBGL_debug_renderer_info');
            return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):null;
        }""")
        info=dict(edge=b.version,os=platform.system(),gpu=gpu,results=[])
        if args.part!='all' and args.out.exists():
            prior=json.loads(args.out.read_text('utf-8'))
            assert all(info[k]==prior[k] for k in ('edge','os','gpu'))
            info['results']=[r for r in prior['results'] if (r['task'] in ('field','dialog','battle','magic'))==(args.part=='actors')]
        start=time.perf_counter()
        for mode,configs in [('actors',actors),('scenes',scenes)]:
            if args.part not in (mode,'all'):continue
            for w,h in dims[:1] if args.quick else dims:
                page.set_viewport_size(dict(width=w,height=h))
                frames=12 if args.quick else (72 if w==1920 else 24)
                for v,lod in targets:
                    for n,task,clone,cache in configs:
                        result=page.evaluate(test,dict(v=v,lod=lod,w=w,h=h,frames=frames,n=n,task=task,clone=clone,cache=cache,place='forest' if mode=='scenes' else 'none'))
                        info['results'].append(result)
                    assert not errors,errors
                    print(mode,w,v,lod,len(info['results']),round(time.perf_counter()-start,1),flush=True)
        args.out.parent.mkdir(exist_ok=True)
        # 極端に長い一行を避け、各条件を一行で読めるようにする。
        rows=info.pop('results')
        lines=[json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows]
        data=json.dumps(info,ensure_ascii=False)[:-1]+', "results": [\n'+',\n'.join(lines)+'\n]}\n'
        args.out.write_text(data,encoding='utf-8',newline='\n')
        b.close()

if __name__=='__main__':
    run()
