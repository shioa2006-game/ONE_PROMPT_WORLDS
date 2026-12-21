"""同じ投影・時刻でスプライトと合成結果を保存。画像の加工はしない。"""
from pathlib import Path
import argparse, base64, json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BROWSER = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
CASES = {
    'castle': (0, 0, 1.85, 88), 'village': (1, 3, 1.28, 35, 1),
    'town': (2, 3.2, 1.25, 47), 'army': (2, 4, 2.18, 25),
    'ridge': (3, -7, 1.45, 63), 'lake': (-2.4, 7.7, 1.68, 22),
    'dense': (5.9, 2.25, 2.05, 35), 'fields': (2, 11.6, 1.62, 16),
    'campaign': (2, 2, .58, 35, 3, 1.3), 'region': (0, 0, 1, 0, 3, .75),
    'world': (0, 0, 1, 0, 3, 0), 'china': (0, 0, 1, 0, 3, 2, 1),
    'dome': (0, 0, 1, 0, 3, 2, 2), 'europe': (0, 0, 1, 0, 3, 2, 3),
    'reverse': (0, 0, 1.85, 88, 3, 2, 0, 2),
}
def capture(page, phase, subset):
    folder = ROOT / 'screenshots' / phase
    folder.mkdir(exist_ok=True)
    page.evaluate("() => {window.Lab?.stop();window.shot=document.createElement('canvas');shot.width=960;shot.height=600}")
    for key, vals in CASES.items():
        if subset and key not in subset:
            continue
        for mode in 'ABC':
            image = page.evaluate("""([m,[x,y,scale,lift,stage=3,zoom=2,gallery=0,q=0]])=>{
              Render.paint(shot.getContext('2d'),m,{x,y,scale,lift,stage,zoom,gallery,q,a:q*Math.PI/2,time:7,px:0,py:0,armies:true},960,600);
              return shot.toDataURL();
            }""",[mode, vals])
            (folder/f'{key}-{mode}.png').write_bytes(base64.b64decode(image.split(',')[1]))
        print(key,flush=True)
if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('phase')
    p.add_argument('subset',nargs='*')
    p.add_argument('--chrome',default=BROWSER)
    args=p.parse_args()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=args.chrome)
        page=b.new_page(viewport={"width":1280,"height":800},device_scale_factor=1)
        page.on('pageerror',lambda e: print('ERROR', e))
        page.goto((ROOT/'index.html').as_uri())
        capture(page,args.phase,args.subset)
        b.close()
