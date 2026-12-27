"""寸法、当たり判定、負荷。終盤の状態を直接作り、通常の通しプレイとは区別する。"""
from playwright.sync_api import sync_playwright
from pathlib import Path
from statistics import mean
import os
os.chdir(Path(__file__).resolve().parents[1])
with sync_playwright() as p:
 b=p.chromium.launch()
 a=b.new_page()
 a.on('pageerror',lambda e:print('ERROR',e))
 a.goto(Path('index.html').resolve().as_uri())
 a.evaluate("start(true);g.step=22;g.talk=[];g.lex=Object.keys(Tide.lex);g.translated=true;g.seen[15]=true;draw()")
 for x,y in [(320,568),(375,667),(390,844),(430,932),(568,320),(768,1024),(844,390),(1024,768),(1280,720),(1280,800),(1366,768),(1440,900),(1920,1080),(2560,1440)]:
  a.set_viewport_size({'width':x,'height':y})
  print(x,y,a.evaluate("""()=>{
   let outside=[],miss=[],maxH=0;
   for(const loc in Places){
    travel(loc);mode='where';g.spell.all=true;draw();
    const r=el=>el.getBoundingClientRect();
    maxH=Math.max(maxH,document.documentElement.scrollHeight);
    const buttons=document.querySelectorAll('button');
    for(const el of buttons){
     let q=r(el);
     if(q.width<=0)continue;
     if(q.left<-.1||q.right>innerWidth+.1)outside.push(loc+' '+el.dataset.act);
     if(el.matches('.badge')&&q.bottom<=innerHeight&&document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)?.closest('button')!==el)miss.push([loc,el.dataset.act]);
    }
   }
   return {maxH,outside,miss}
  }"""))
 a.evaluate("travel('gate');g.spell.all=true;g.spell.do=['light','air','rain'];cast();g.talk=[];draw()")
 a.wait_for_timeout(1400)
 print('描画間隔の秒換算',a.evaluate("""async ()=>{
  let t=last,c=0,start=performance.now();while(performance.now()<start+3200){
   await new Promise(requestAnimationFrame);if(last!==t){t=last;c++}
  }return c*1000/(performance.now()-start)
 }"""))
 a.evaluate("travel('class');restore(false);g.spell.all=true;g.spell.where=['stone','red','small'];g.spell.do=['air'];cast();draw()")
 for label in ['blue','teacher','red1','red2']:
  a.locator('.badge[data-act="pick-'+label+'"]').click()
  assert a.evaluate("focus") == label
 print('4名札の再選択 OK')
 b.close()
