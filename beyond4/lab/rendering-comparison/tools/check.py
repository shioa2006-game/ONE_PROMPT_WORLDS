"""Chrome・Playwrightで操作、起動、単独ベンチを再検査する。"""
from pathlib import Path
import argparse, json, platform
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = (ROOT/'index.html').as_uri()
OUT = ROOT/'results'
def write(name,data):
    (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2 if name!='benchmark.json' else None),encoding='utf-8')
def tests(page,url):
    log=[]
    def verify(condition,name):
        assert condition, name
        print('OK',name,flush=True)
        log.append(name)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    js=page.evaluate
    page.goto(url)
    page.wait_for_function("window.Lab && window.Bench")
    page.keyboard.press('Space')
    verify(js('Lab.s.paused'),'一時停止')
    for i,m in enumerate(['A','B','C','AB','BC','AC','ABC']):
        page.locator('#modes button').nth(i).click()
        verify(js("Lab.panels.map(p=>p.mode).join('')")==m,m+' 単独・分割')
    page.keyboard.press('e')
    verify(js('Lab.s.q===1&&Lab.s.a>1.5'),'A/C 同時回転')
    page.click('#lock')
    js('Lab.draw()')
    verify(js("Lab.panels.every(p=>!p.cam.theta)"),'基準方向の同期')
    page.click('#lock')
    page.keyboard.press('1')
    page.mouse.move(515,430)
    page.mouse.down(button='right')
    page.mouse.move(588,480,steps=3)
    page.mouse.up(button='right')
    verify(js('Lab.s.a>2'),'A 右ドラッグ')
    page.mouse.down()
    page.mouse.move(630,380,steps=3)
    page.mouse.up()
    state=js('[Lab.s.x,Lab.s.y,Lab.s.zoom]')
    page.keyboard.press('2')
    page.keyboard.press('q')
    js('Lab.draw()')
    verify(js('!Lab.panels[0].cam.theta') and js('[Lab.s.x,Lab.s.y,Lab.s.zoom]')==state,'B 固定・注目地点保持')
    page.mouse.wheel(0,160)
    page.wait_for_function('z=>Lab.s.zoom<z',arg=state[2])
    verify(True,'ホイール')
    page.keyboard.press('r')
    for i in range(3):
        page.locator('#stages button').nth(i).click()
        js('Lab.draw()')
        verify(js('Lab.s.stage')==i+1,'発展 '+str(i+1))
    for i in range(10):
        page.locator('#places button').nth(i).click()
        js('Lab.draw()')
        verify(js('Lab.s.point')==i,'視点 '+str(i))
    for k,prop in [('n','labels'),('m','armies'),('f','meter')]:
        page.keyboard.press(k)
        verify(js('Lab.s.'+prop)==(k!='m'),'表示切替 '+prop)
        page.keyboard.press(k)
    page.keyboard.press('u')
    verify(not page.locator('header').is_visible(),'UI 非表示')
    page.keyboard.press('u')
    page.keyboard.press('r')
    page.click('#gallery')
    for i in [1,2,3,0]:
        page.locator('#sub button').nth(i).click()
        js('Lab.draw()')
        verify(js('Lab.s.gallery')==i,'ギャラリー '+str(i))
    for m in '123':
        page.keyboard.press(m)
        for n,target in enumerate(['hidden','lot','forest','oda','smith','ambush'],1):
            page.keyboard.press('r')
            page.click('#panelBtn')
            page.select_option('#task',str(n))
            page.keyboard.press('h')
            # 画面に実際に描かれた目標札の中心にマウスを運ぶ。
            pos=js("""id=>{Lab.draw();const h=Lab.panels[0].cam.hits.find(a=>a.o.id===id&&!a.a&&a.h===22);
                     return h&&[h.l+h.w/2,h.t+h.h/2]}""",target)
            assert pos,(m,n,target,js('[Lab.s.help,Lab.s.task,Lab.s.mode]'))
            page.mouse.click(*pos)
            if n==4:
                page.mouse.click(730,570)
            verify(js('Lab.s.done&&(!Lab.s.task||Lab.s.task!==2||Lab.s.built)&& (Lab.s.task!==4||!!Lab.s.dest)'),m+' 課題 '+target)
    page.keyboard.press('r')
    with page.expect_download() as dl:
        page.keyboard.press('s')
    verify(dl.value.suggested_filename.endswith('.png'),'PNG 保存')
    verify(not errors,'JS・読み込みエラーなし '+str(errors))
    return {'passed':log,'counts':js('[1,2,3].map(n=>{const a=Render.getScene(n);return [n,a.buildings.length,a.units.length,a.people.length,a.trees.length]})')}
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('test',choices=['ui','bench','boot','preview'])
    ap.add_argument('--url',default=BASE)
    ap.add_argument('--chrome',default='C:/Program Files/Google/Chrome/Application/chrome.exe')
    args=ap.parse_args()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=args.chrome)
        options={'viewport':{'width':1280,'height':800},'device_scale_factor':1}
        page=b.new_page(**options)
        page.on('pageerror',lambda e:print('ERROR',e,flush=True))
        env={'platform':platform.platform(),'browser':b.version,'headless':True,'origin':args.url if args.url!=BASE else 'file:'}
        if args.test=='ui':
            write('checks.json',{**env,**tests(page,args.url)})
        elif args.test=='boot':
            runs=[]
            for mode in 'ABCCBA':
                tab=b.new_page(**options)
                tab.goto(args.url+'?mode='+mode)
                tab.wait_for_function("performance.getEntriesByType('paint').length>0")
                runs.append(tab.evaluate("""()=>({mode:Lab.s.mode,first:Lab.first,paint:performance.getEntriesByType('paint')[0].startTime})"""))
                tab.close()
            write('startup.json',{**env,'runs':runs})
        elif args.test=='bench':
            page.goto(args.url)
            page.click('#panelBtn')
            page.click('#benchBtn')
            page.wait_for_function('!Bench.running',timeout=420000)
            assert page.evaluate('!!Bench.result'),page.inner_text('#progress')
            with page.expect_download() as dl:
                page.click('#save')
            raw=json.loads(dl.value.path().read_text(encoding='utf8'))
            write('benchmark.json',{**env,**raw})
            page.click('#cancel')
            print(len(raw['runs']),'回、JSON保存確認')
        else:
            page.goto(args.url)
            page.keyboard.press('Space')
            for name,script in [('top',''),('three',"Lab.switchView('ABC')"),('panel',"document.getElementById('panelBtn').click()")]:
                page.evaluate("Lab.s.time=7;"+script+";Lab.draw()")
                page.screenshot(path=ROOT/'screenshots'/(name+'.png'))
        b.close()
if __name__=='__main__':
    main()
