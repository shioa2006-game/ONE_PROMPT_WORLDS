"""単独配信、冒頭4行の暗転、再開、保存先を検証。原作のパス指定時は同一オリジンでの共存も確認。"""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree, copyfile
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from capture import ROOT, SIZE, ARGS


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


def episode(pg, kind):
    pg.evaluate("""()=>{
      let run=true;
      window.opacity=[];
      const sample=()=>{
        if(HV.world.place==='village')opacity.push(+getComputedStyle(document.querySelector('#fade')).opacity);
        if(run)requestAnimationFrame(sample);
      };
      window.stopMeter=()=>run=false;
      sample();
    }""")
    pg.click('[data-g='+kind+']')
    for i in range(4):
        pg.wait_for_function("""i=>HV.ui.history.length===i+1 &&
          !document.querySelector('#talk').hidden && !document.querySelector('#talk p s:not(.v)')""",arg=i)
        if i<3:
            pg.keyboard.press('Space')
    stats=pg.evaluate("()=>{stopMeter();return [opacity.length,Math.min(...opacity)]}")
    print(kind,stats,'速さ',pg.evaluate('()=>HV.opts.fast'))
    assert stats[0]>5 and stats[1]>.999,stats
    pg.keyboard.press('Enter')
    pg.wait_for_function("()=>+getComputedStyle(document.querySelector('#fade')).opacity<.001")


def run(browser, folder, base):
    paths=[(ROOT,'beyond9')]
    if base:
        paths.append((base,'original'))
    for src,name in paths:
        sub=folder/name
        sub.mkdir()
        copyfile(src/'index.html',sub/'index.html')
        for k in ('css','js'):
            copytree(src/k,sub/k)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(folder)))
    th=Thread(target=server.serve_forever,daemon=True)
    th.start()
    try:
        url='http://127.0.0.1:'+str(server.server_port)
        for fast in [0,1]:
            bad=[]
            pg=browser.new_page(viewport=SIZE)
            pg.on('pageerror',lambda err:bad.append(str(err)))
            pg.on('request',lambda req:None if req.url.startswith(url+'/') else bad.append(req.url))
            if base:
                pg.goto(url+'/original/')
                keys=pg.evaluate("""()=>{
                  HV.S.coin=758; HV.save(); HV.opts.se=.05; HV.saveOpts();
                  return [HV.SAVE_KEY,HV.OPT_KEY];
                }""")
                saved=pg.evaluate('keys=>keys.map(k=>localStorage[k])',keys)
            pg.goto(url+'/beyond9/')
            assert not pg.query_selector('[data-g=cont]')
            assert pg.evaluate('()=>HV.opts.se===.8')
            pg.click('[data-g=opt]')
            pg.click('[data-c]')
            if fast:
                pg.click('[data-f]')
            pg.click('#over [data-x]')
            episode(pg,'new')
            progress=pg.evaluate('()=>JSON.parse(localStorage[HV.SAVE_KEY])')
            assert progress['v']==1 and progress['step']=='v1' and progress['coin']==10
            pg.reload()
            assert pg.evaluate('()=>[+HV.opts.calm,+HV.opts.fast]')==[1,fast]
            episode(pg,'cont')
            if base:
                assert pg.evaluate('keys=>keys.map(k=>localStorage[k])',keys)==saved
            assert not bad,bad
            pg.close()
    finally:
        server.shutdown()
        server.server_close()
        th.join()


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('base',nargs='?',type=Path)
    args=parser.parse_args()
    with TemporaryDirectory() as td, sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',args=ARGS)
        run(b,Path(td),args.base)
        b.close()
    print('OK')
