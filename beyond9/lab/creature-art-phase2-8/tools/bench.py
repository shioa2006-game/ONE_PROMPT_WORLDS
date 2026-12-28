"""静止画の再描画コスト。フレームレートには換算しない。"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import platform
import json

ROOT = Path(__file__).resolve().parents[1]
BENCH = """async ()=>{
  const canvas=document.createElement('canvas'),w=1600,h=900;
  document.body.append(canvas);
  canvas.style.cssText='position:fixed;left:0;top:0;z-index:300';
  const c=canvas.getContext('2d');
  const samples={single:['shika'],three:['dake','usagi','mogu'],six:Array(6).fill('kabu'),
    nine:Book.trio.concat(Array(6).fill('kabu')),giant:Book.trio.concat('libra'),all:Book.added};
  const rows=[];
  function stats(t){
    const sorted=t.slice().sort((a,b)=>a-b);
    return [t.reduce((a,v)=>a+v,0)/t.length,sorted[sorted.length>>1],sorted.at(-1)].map(v=>Number(v.toFixed(2)));
  }
  const raf=()=>new Promise(f=>requestAnimationFrame(f));
  for(const lod of [2,1,0])for(const [mode,ids] of Object.entries(samples)){
    const opts={...gallery.state,mode:'pick',ids,equal:mode==='all',lod,names:true};
    const js=[],flush=[];
    for(let i=0;i<19;i++){
      await raf();
      const t0=performance.now();
      Book.render(canvas,w,h,opts);
      const t1=performance.now();
      c.getImageData(0,0,w,h);
      if(i>=4){flush.push(performance.now()-t0);js.push(t1-t0);}
    }
    rows.push([mode,lod,...stats(js),...stats(flush)]);
  }
  return rows;
}"""

if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge')
        pg=b.new_page(viewport={'width':1600,'height':900})
        pg.goto((ROOT/'index.html').as_uri())
        pg.wait_for_function('window.gallery && gallery.draws>0')
        print(platform.platform(),b.version)
        result=pg.evaluate(BENCH)
        print(json.dumps(result))
        (ROOT/'docs'/'bench.json').write_text(json.dumps(result,indent=1)+'\n','utf8')
        b.close()
