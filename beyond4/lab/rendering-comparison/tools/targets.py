"""補助なしでクリックを受け取れる場所を5px間隔で調べる。人の探索時間は測らない。"""
from pathlib import Path
import argparse,json
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser()
ap.add_argument('--chrome',default='C:/Program Files/Google/Chrome/Application/chrome.exe')
args=ap.parse_args()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=args.chrome)
    page=b.new_page(viewport={'width':1280,'height':800},device_scale_factor=1)
    page.goto((ROOT/'index.html').as_uri())
    page.evaluate('Lab.stop();Lab.s.time=7')
    rows=[]
    for m in 'ABC':
        page.evaluate("m=>Lab.switchView(m)",m)
        for deg in range(0,360,{'A':30,'B':360,'C':90}[m]):
            rows.append(page.evaluate("""deg=>{
              const s=Lab.s;
              s.a=Math.PI*deg/180;s.q=deg/90;
              const row={mode:s.mode,degrees:deg};
              ['hidden','lot','forest','oda','smith','ambush'].forEach((id,i)=>{
                Lab.task(i+1); Lab.draw();
                const cam=Lab.panels[0].cam, hit=cam.hits.find(h=>h.o.id===id);
                let count=0, first=null;
                if(hit){
                  for(let y=2;y<735;y+=5)for(let x=2;x<1280;x+=5){
                    if(x<hit.l||y<hit.t||x>=hit.l+hit.w||y>=hit.t+hit.h||y<60)continue;
                    if(Render.pick(cam,x,y)?.id===id){
                      count++;if(!first)first=[x,y];
                    }
                  }
                }
                row[id]={count,first};
              });
              return row;
            }""",deg))
    print([(r['mode'],r['degrees'],*[r[k]['count'] for k in r if k not in ['mode','degrees']]) for r in rows])
    (ROOT/'results/targets.json').write_text(json.dumps(rows,indent=2),encoding='utf-8')
    b.close()
