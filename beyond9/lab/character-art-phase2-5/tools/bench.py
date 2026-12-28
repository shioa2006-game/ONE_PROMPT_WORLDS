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
parser.add_argument('--out',type=Path)
parser.add_argument('--poses',action='store_true',help='2.6 の比較用に人数、固有、舞台の14条件だけを測る')
parser.add_argument('--dialog-run',action='store_true',help='High の会話を4秒×3周、同じ描画先で測る')
parser.add_argument('--source',type=Path,default=root,help='比較対象デモのディレクトリ')
args=parser.parse_args()
if args.poses or args.dialog_run:
    if not args.out or args.quick or args.part!='all' or (args.poses and args.dialog_run):
        parser.error('比較時は --poses または --dialog-run と、結果の保存先 --out を指定してください')
if not args.out:
    args.out=root/'docs'/'performance.json'

# 入力はベンチ画面と同じ。時刻だけは区間数に合わせて1周期を走査する。
test="""async s=>{
 const U=Cast,A=Atelier,raf=()=>new Promise(r=>requestAnimationFrame(r));
 const {frames,w,h,task}=s;
 // 読み戻し頻度によるブラウザ内部の描画方式の切替を他の条件へ波及させない。
 const cv=document.createElement('canvas');
 cv.width=w;cv.height=h;document.querySelector('canvas').replaceWith(cv);
 const c=cv.getContext('2d');

 const params=U.state({...s,names:false,still:false});
 const draw=t=>task==='unique'
    ? U.art(c,w,h,{...params,t,mode:'group',roster:U.groups.new,pose:'unique'})
    : U.bench(c,{...params,t});
 const now=()=>performance.now();
 const round=x=>+x.toFixed(3);
 U.clearBench();A.clearBoards();
 const start=now();
 draw(0);const submitted=now();
 c.getImageData(0,0,1,1);
 const first=now()-start;
 for(let i=0;i<4;i++){await raf();draw((i+1)/60)}
 const dt=[],cpu=[],slow=[];let prev=await raf(),elapsed=0;
 const initial=U.stats();
 const period=frames===720?240:frames;
 const duration=task==='duel'?8:task==='magic'?5:4;
 for(let j=0;j<frames;j++){
   const t=now();draw((j%period+.5)*duration/period);cpu.push(now()-t);
   const next=await raf();dt.push(next-prev);if(next-prev>33.3)slow.push([j,round(next-prev),round(cpu[j])]);elapsed+=next-prev;prev=next;
 }
 dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);
 const q=(arr,p)=>round(arr[Math.ceil(p*frames)-1]);
 const stats=U.stats(),mem=performance.memory;
 return {w,h,version:['Light','Standard','High'][s.lod],n:s.n,task,
    castType:s.castType,cache:s.cache,frames,
    firstMs:round(first),firstSubmitMs:round(submitted-start),
    fps:round(1000*frames/elapsed),medianMs:q(dt,.5),p95Ms:q(dt,.95),maxMs:q(dt,1),
    over33:dt.filter(d=>d>33.3).length,over33Pct:round(100*dt.filter(d=>d>33.3).length/frames),
    submitMs:round(cpu.reduce((a,b)=>a+b,0)/frames),submitP95Ms:q(cpu,.95),
    heapMiB:mem?round(mem.usedJSHeapSize/1048576):null,
    cacheMiB:round((stats.bytes)/1048576),
    reuse:stats.hits-initial.hits,...(frames>240?{slow}:{})};
}"""

def run():
    dims=[(1280,720),(1920,1080),(2560,1440),(844,390),(390,844)]
    actors=[(n,'idle','varied',False) for n in (1,3,6,9,12)]
    actors.extend([(9,'static','varied',False),(9,'static','varied',True),
                   (9,'idle','clone',False),(9,'idle','clone',True),
                   (9,'mix','varied',False),(9,'mix','previous',False),
                   (9,'idle','previous',False),(6,'idle','previous',False)])
    scenes=[(6,'field','varied',False),(2,'dialog','varied',False),
            (2,'duel','varied',False),(5,'magic','varied',False)]
    if args.poses:
        dims=[(1920,1080)]
        actors=[(n,'idle','varied',False) for n in (3,6,9)]+[(6,'unique','varied',False)]
        scenes=scenes[:3]
    if args.dialog_run:
        dims=[(1920,1080)]
        actors=[]
        scenes=[(2,'dialog','varied',False)]
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-precise-memory-info'])
        page=b.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        # 操作欄や自動再生との二重描画を避ける。依存は実際のページと同じ順に読み込む。
        srcs=re.findall(r'<script[^>]* src="([^"]+)"', (args.source/'index.html').read_text('utf-8'))
        page.set_content('<style>body{margin:0}canvas{display:block}</style><canvas></canvas>')
        for src in srcs:
            if src=='desk.js':continue
            page.add_script_tag(path=str(args.source/src))
            if src=='bench.js':break
        if 'bench.js' not in srcs:page.add_script_tag(path=str(args.source/'bench.js'))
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
            info['results']=[r for r in prior['results'] if (r['task'] in ('field','dialog','duel','magic'))==(args.part=='actors')]
        start=time.perf_counter()
        for mode,configs in [('actors',actors),('scenes',scenes)]:
            if args.part not in (mode,'all'):continue
            for w,h in dims[:1] if args.quick else dims:
                page.set_viewport_size(dict(width=w,height=h))
                frames=12 if args.quick else (60 if w==1920 else 24)
                lods=[2,1] if args.poses else [2,1,0]
                if args.dialog_run:
                    frames=720
                    lods=[2]
                for lod in lods:
                    for n,task,cast,cache in configs:
                        result=page.evaluate(test,dict(lod=lod,w=w,h=h,frames=frames,n=n,task=task,castType=cast,cache=cache))
                        info['results'].append(result)
                    assert not errors,errors
                    print(mode,w,lod,len(info['results']),round(time.perf_counter()-start,1),flush=True)
        args.out.parent.mkdir(exist_ok=True)
        # 極端に長い一行を避け、各条件を一行で読めるようにする。
        rows=info.pop('results')
        lines=[json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows]
        data=json.dumps(info,ensure_ascii=False)[:-1]+', "results": [\n'+',\n'.join(lines)+'\n]}\n'
        args.out.write_text(data,encoding='utf-8',newline='\n')
        b.close()

if __name__=='__main__':
    run()
