"""Phase 2.1 動作単位の前後比較。表示中の Canvas 一枚、前後の順を入れ替えて2巡。"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--out', type=Path, default=root / 'docs/pose21/performance.json')
parser.add_argument('--frames', type=int, default=48)
args = parser.parse_args()
assert args.frames >= 12

bench = """async n=>{
 lab.render();
 const U=Uniform, original=U.actor, canvas=HV.pen.canvas(1280,720);
 document.body.appendChild(canvas);
 canvas.style.cssText='position:fixed;display:block;inset:0;width:1280px;height:720px;z-index:1000';
 const ctx=canvas.getContext('2d'), next=()=>new Promise(r=>requestAnimationFrame(r));
 const states=['idle','talk','walk','hammer','book','down','field','dialog','magic','battle'];
 const sums=new Map(), mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const q=(a,f)=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*f)-1];
 for(const lod of [2,1,0])for(const name of states){
   const stage=states.indexOf(name)>=6;
   const pose=({hammer:'ready',book:'watch',field:'walk'})[name]||name;
   const ids=name==='hammer'?[1]:name==='book'?[2]:[0,1,2];
   const s={...lab.s,mode:name,pose,lod,still:false,place:'forest',cache:false};
   function draw(j){
     s.t=(j+.5)*4/n;
     ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fffaf6';ctx.fillRect(0,0,1280,720);
     if(stage){
       ctx.scale(.8,.8);U.stage(ctx,'D',s);
     }else for(const i of ids)U.actor(ctx,i,'D',s,ids.length===1?640:640+(i-1)*410,668,580);
   }
   for(const old of [true,false,false,true]){
     const key=name+lod+old;
     if(!sums.has(key))sums.set(key,{name,lod,old,dt:[],js:[]});
     const {dt,js}=sums.get(key);
     U.actor=old?U.before.actor:original;
     try{
       for(let i=0;i<6;i++){await next();draw(4*i)}
       let prev=await next();
       for(let j=0;j<n;j++){
         const start=performance.now();draw(j);js.push(performance.now()-start);
         const now=await next();dt.push(now-prev);prev=now;
       }
     }finally{U.actor=original}
   }
 }
 return [...sums.values()].map(({name,lod,old,dt,js})=>({
   task:name,lod:['Light','Standard','High'][lod],version:old?'2':'2.1',
   submit:mean(js),p95Submit:q(js,.95),fps:1000/mean(dt),frame:mean(dt),median:q(dt,.5),
   p95:q(dt,.95),max:Math.max(...dt),slow:dt.filter(t=>t>33.3).length
 }));
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    page = browser.new_page(viewport=dict(width=1280, height=720))
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto((root / 'index.html').as_uri())
    gpu = page.evaluate("""()=>{
      const gl=document.createElement('canvas').getContext('webgl');
      const ext=gl?.getExtension('WEBGL_debug_renderer_info');
      return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null;
    }""")
    data = page.evaluate(bench, args.frames)
    assert not errors, errors
    browser.close()
    info = dict(browser='Edge ' + browser.version, gpu=gpu, frames=args.frames * 2, resolution=[1280, 720])
    print(info)
    rows = [{k: round(v, 4) if isinstance(v, float) else v for k, v in row.items()} for row in data]
    args.out.parent.mkdir(exist_ok=True, parents=True)
    args.out.write_text(json.dumps(dict(info=info, rows=rows), indent=2) + '\n', encoding='utf-8', newline='\n')
    print('conditions', len(rows))
