# 描画の重さ： python tools/perf.py [幅 高さ] [gpu]   （gpu を付けないと、画像処理装置なしの悪い条件で測る）
import sys, os
sys.path.insert(0,os.path.dirname(__file__)); sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from km import URL
w=int(sys.argv[1]) if len(sys.argv)>1 else 1920; h=int(sys.argv[2]) if len(sys.argv)>2 else 1080
JS="""async()=>{const r=[];const S=KM.S=KM.newState();KM.fillDrops(S);S.phase='end';S.words=['tika','sura'];Object.assign(S.flags,{kara:1,globe:1,guiDone:1,mapUsed:1,bellGot:1});document.getElementById('title').remove();KM.ui.onTitle=false;KM.noSave=true;KM.ui.layout();
 const g=KM.stage.ctx();const run=async(sc,ph)=>{S.phase=ph;KM.F('guiDone')&&ph==='ruin'&&delete S.flags.guiDone;S.place=sc;KM.stage.show(sc,{cut:1});KM.stage.draw(.016);const a=[];for(let i=0;i<50;i++){const t=performance.now();KM.stage.draw(.016);g.getImageData(0,0,1,1);a.push(performance.now()-t);if(i%10===0)await new Promise(q=>setTimeout(q,0));}a.sort((x,y)=>x-y);r.push([sc,+a[25].toFixed(1),+a[45].toFixed(1)]);};
 for(const [s,p] of [['gate','tower'],['hall','tower'],['class','tower'],['court','tower'],['tower','tower'],['kitchen','heat'],['lake','mud'],['town','fest'],['gorge','gorge'],['ruin','ruin'],['sky','light']])await run(s,p);
 const cv=KM.stage.canvas();return {描画画素:cv.width+'x'+cv.height,'場面・中央値ms・90%ms':r.map(x=>x.join(' '))};}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=[] if 'gpu' in sys.argv else ['--disable-gpu']); pg=b.new_page(viewport={'width':w,'height':h}); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.goto(URL); pg.wait_for_timeout(600); print(w,h,pg.evaluate(JS),er[:2]); b.close()
