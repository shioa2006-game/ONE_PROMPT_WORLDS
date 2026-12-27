# 画面端の検査。ここではレイアウト負荷をかける目的で終盤の状態を直接設定する。
from playwright.sync_api import sync_playwright
import os,sys
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
with sync_playwright() as p:
 browser=p.chromium.launch()
 page=browser.new_page()
 page.set_default_timeout(3000)
 page.on('pageerror',lambda e:print('ERROR',e))
 page.goto(Path('index.html').resolve().as_uri())
 page.evaluate("""() => {
   const g=World.initial();
   Object.assign(g,{place:'heart',step:11,mail:4,gift:'a',visited:World.open(11),draft:{src:'mother',el:'l',verb:'swap',to:'echo'}});
   localStorage.setItem('opw.game61.soratsuzuri.v1.auto',JSON.stringify(g));
 }""")
 page.reload()
 page.locator('[data-do=continue]').click()
 for w,h in [(1366,768),(1280,720),(1920,1080),(2560,1440),(1024,768),(900,600),(820,1180),(768,1024),(390,844),(360,640),(320,568),(412,915),(844,390),(740,360),(667,375),(568,320)]:
  page.set_viewport_size({'width':w,'height':h})
  result=page.evaluate("""() => {
    const rect=e=>e.getBoundingClientRect();
    const el=selector=>document.querySelector(selector);
    const scan=Array.from(document.querySelectorAll('.word,.tag,.assist button,.chant,.icoBtn,.sentence,.aim'));
    const overflow=scan.filter(e=>rect(e).x<-1||rect(e).right>innerWidth+1||e.clientWidth+1<e.scrollWidth).map(e=>e.textContent);
    return [innerWidth,innerHeight,document.body.scrollHeight,Math.round(rect(el('#dock')).bottom),Math.round(rect(el('.word')).width),overflow];
  }""")
  print(result)
  if 'pictures' in sys.argv and w in [1280,900,820,390,360,320,844,667,568]:
   page.screenshot(path='tools/size'+str(w)+'.png',full_page=True)
 browser.close()
