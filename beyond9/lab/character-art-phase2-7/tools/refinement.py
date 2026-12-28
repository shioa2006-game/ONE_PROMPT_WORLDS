"""Phase 2.7.1。実際の図録と Git 上の修正前を同じ Edge で描き、画素・時間・図版を比較する。"""
import argparse
import base64
import statistics
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT.parents[1]
OUT = ROOT / 'docs' / 'refinement'
BASE = '3480125b7fbcb1da21096075622e1bfe275fd5f8'
PHASE_271 = '2ae62f9b7b0783a545ed80ab7475fdd0d6444bef'
ORIGIN = 'http://folio.test/'
TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml'}


def serve(route, *, base=BASE, current=PHASE_271):
    # 通信も作業ツリーの切替も行わない。図録の指定版のみ git show で読み、None は作業ツリーを使う。
    version, rel = urlsplit(route.request.url).path.lstrip('/').split('/', 1)
    f = (GAME / rel).resolve()
    if not (f.is_relative_to(GAME) and f.suffix in TYPES and f.is_file()):
        raise ValueError(rel)
    raw = f.read_bytes()
    revision = base if version == 'old' else current
    if revision and f.parent == ROOT:
        raw = subprocess.check_output(['git', 'show', f'{revision}:beyond9/{rel}'], cwd=ROOT)
    route.fulfill(body=raw, content_type=TYPES[f.suffix] + '; charset=utf-8')


# 一覧・舞台は上下、個人は左右。旧版、新版の順。人物の中心は原画上の座標で指定。
def plates():
    for id in ['uncle', 'borg', 'nils']:
        for gear in [True, False]:
            yield id + ('-full' if gear else '-off'), dict(id=id, gear=gear), [0, 500, 560 if id != 'nils' else 360, 705]
    for name, id, z, area in [
        ('grip2', 'uncle', 200, [-202, 540, 370, 316]),
        ('grip4', 'uncle', 400, [-202, 540, 415, 410]),
        ('hammer', 'uncle', 200, [-235, 586, 475, 574]),
        ('arms', 'borg', 200, [216, 514, 437, 705]),
        ('apron', 'borg', 200, [0, 785, 700, 615]),
        ('book', 'nils', 200, [-92, 536, 412, 400]),
        ('support', 'nils', 150, [-32, 444, 450, 505]),
    ]:
        yield name, dict(id=id, zoom=z), area
    yield 'upper', dict(id='borg', view='upper'), [0, 276, 808, 705]
    yield 'open-view', dict(mode='stage', place='library', shot='talk', party=['nils','fin'], names=False), None
    for group in ['all', 'chapter', 'added']:
        yield group, dict(mode='sheet', group=group), None
    workers = 'lotta inga uncle borg'
    for name, ids in [('workers', workers), ('mono', workers), ('tools', 'uncle hanne lamper'),
                      ('weapons', 'fin lotta uncle brun'), ('targets', 'uncle borg nils hegel')]:
        yield name, dict(mode='pick', line='strip', ids=ids.split(), ink='gray' if name == 'mono' else 'color'), None
    for name, place, party in [
        ('town', 'town', ''), ('library', 'library', ''),
        ('smith-talk', 'town', 'uncle lamper'), ('borg-talk', 'town', 'fin borg'),
        ('nils-talk', 'library', 'nils fin'), ('left', 'town', 'hegel mogo'),
        ('right', 'town', 'mogo hegel'), ('recommended', 'library', 'fin hegel'),
    ]:
        yield name, dict(mode='stage', place=place, shot='talk' if party else 'field',
                         party=party.split() or None), None


CAPTURE = """([opts,area,png,dimensions])=>{
 const [w,h,q]=dimensions||(opts.mode==='stage'?[1600,900,1]:[984,705,1.5]);
 const out=document.createElement('canvas');
 const W=Math.round((area?area[2]:w)*q),H=Math.round((area?area[3]:h)*q);
 out.width=area?W*2+4:W; out.height=area?H:H*2+4;
 const ctx=out.getContext('2d');ctx.fillStyle='#c6ac86';ctx.fillRect(0,0,out.width,out.height);
 [frames[0],window].forEach((win,i)=>{
   const s={...win.gallery.state,mode:'one',bg:'white',...opts};
   if(!s.party)s.party=win.Folio.places[s.place][1];
   if(area){
     const b=win.Folio.layout(w,h,s)[0],z=s.zoom/100;
     s.x=(.5-(b.x+area[0]*b.size)/w)*z;
     if(opts.zoom)s.y=(.5-(b.y+(area[1]-1004)*b.size)/h)*z;
   }
   const cv=win.document.createElement('canvas');
   win.Folio.render(cv,w,h,s,q);
   ctx.drawImage(cv,Math.floor((cv.width-W)/2),Math.floor((cv.height-H)/2),W,H,area?i*(W+4):0,area?0:i*(H+4),W,H);
 });
 return out.toDataURL(png?'image/png':'image/jpeg',.951).split(',')[1];
}"""


def capture(pg):
    OUT.mkdir(parents=True, exist_ok=True)
    # 各人の右手・左手を反転せず、画面で見える側のまま、同じ倍率で6人を比べる。
    close = pg.evaluate("""()=>{
      const cv=HV.pen.canvas(1960,764), c=cv.getContext('2d');
      c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
      const poses=[['uncle',-198,539],['hanne',181,539],['lamper',164,560],
                   ['fin',-148,577],['lotta',-152,591],['brun',163,501]];
      [frames[0],window].forEach((win,j)=>poses.forEach(([id,x,y],i)=>{
        const src=win.document.createElement('canvas');
        const box=win.Folio.layout(984,705,{...win.gallery.state,mode:'one',id})[0];
        win.Folio.render(src,984,705,{...win.gallery.state,mode:'one',id,bg:'white',zoom:300,
           x:(.5-(box.x+x*box.size)/984)*3,y:(.5-(box.y+(y-1004)*box.size)/705)*3},1.5);
        c.drawImage(src,578,343,320,372,i*328,386*j,320,372);
      }));
      c.fillStyle='#c6ac86';c.fillRect(0,377,1960,4);
      return cv.toDataURL('image/png').split(',')[1];
    }""")
    (OUT/'grips.png').write_bytes(base64.b64decode(close))
    for name, opts, area in plates():
        if name in ('left', 'right', 'recommended'):
            # 会話の席順は絵が変わらないので、入れ替え操作を含む画面を比較する。
            for fr in (pg.frames[1], pg.main_frame):
                fr.evaluate('s=>gallery.set(s)', {'bg':'white', **opts})
                fr.wait_for_function('gallery.boxes.length===2&&gallery.state.shot==="talk"')
            pg.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
            frame = pg.locator('iframe')
            frame.evaluate("e=>e.style.left='0'")
            pg.wait_for_timeout(150)
            old = base64.b64encode(pg.screenshot()).decode()
            frame.evaluate("e=>e.style.left='-1500px'")
            pg.wait_for_timeout(150)
            new = base64.b64encode(pg.screenshot()).decode()
            both = pg.evaluate("""async src=>{
              const out=HV.pen.canvas(1363,1872),c=out.getContext('2d');
              for(const [i,url] of src.entries()){
                const img=new Image();img.src='data:image/png;base64,'+url;await img.decode();
                c.drawImage(img,0,i*936);
              }
              return out.toDataURL('image/jpeg',.92).split(',')[1];
            }""", [old, new])
            (OUT/(name+'.jpg')).write_bytes(base64.b64decode(both))
            continue
        png = name in {'grip2', 'grip4', 'hammer', 'arms', 'book', 'support', 'apron'}
        file = OUT / (name + ('.png' if png else '.jpg'))
        file.write_bytes(base64.b64decode(pg.evaluate(CAPTURE, [opts, area, png])))
        print(file.name, file.stat().st_size)


DIFF = """()=>{
 const before=frames[0], result=[], canvases=[0,1].map(()=>HV.pen.canvas(900,1050).getContext('2d',{willReadFrequently:true}));
 for(const id of Folio.all)for(const lod of [2,1,0])for(const gear of [true,false]){
   const [a,b]=[before,window].map((v,i)=>{
     const c=canvases[i];c.clearRect(0,0,900,1050);
     v.Folio.actor(c,id,450,1020,1000,{gear,lod});
     return new Uint32Array(c.getImageData(0,0,900,1050).data.buffer);
   });
   let n=0,x0=900,x1=-450,y0=1050,y1=0;
   for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
     const x=i%900-450,y=Math.floor(i/900)-16;
     x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);n++;
   }
   if(n)result.push({id,lod,gear,n,x0,y0,x1,y1});
 }
 return result;
}"""


def audit(pg):
    changes = pg.evaluate(DIFF)
    print('原寸の差分', changes)
    assert len(changes) == 12
    for d in changes:
        assert d['id'] in ('uncle', 'nils', 'borg')
        assert d['id'] == 'borg' or d['gear']
        # 槌頭や顔まで変わっていないこと。実寸の輪郭に数単位の余白を許す。
        left, top, right, bottom = {'uncle': (-245, 480, -150, 585),
                                    'nils': (-175, 398, 18, 668),
                                    'borg': (-333, 248, 333, 1005)}[d['id']]
        assert left <= d['x0'] and top <= d['y0'] and right >= d['x1'] and bottom >= d['y1']
    backgrounds(pg)


def backgrounds(pg):
    checked = pg.evaluate("""()=>{
      const cv=HV.pen.canvas(412,540), s={...gallery.state,mode:'one',names:false};
      cv.getContext('2d',{willReadFrequently:true});
      let count=0;
      for(const id of Folio.all)for(const gear of [true,false])for(const view of ['full','upper','face']){
        let initial;
        for(const bg of ['white','ink','clear','white']){
          Folio.render(cv,412,540,{...s,id,gear,view,bg});
          const c=cv.getContext('2d'), a=c.getImageData(0,0,1,1).data.join();
          if(a!==({white:'255,255,255,255',ink:'39,41,63,255',clear:'0,0,0,0'})[bg])throw Error(id+bg);
          if(bg==='white'){
            const pixels=cv.toDataURL();
            if(initial&&initial!==pixels)throw Error(id+' 再描画の差分');
            initial=pixels;
          }
          count++;
        }
      }
      return count;
    }""")
    print('白・紺・透明・白', checked)
    assert checked == 552


def bench(pg, groups=('uncle', 'borg', 'nils', 'all'), labels=('2.7', '2.7.1')):
    # 同じページ中で実行順を交替。描画命令を計測した後に読み戻し、次の測定と分ける。
    for group in groups:
        result = pg.evaluate("""id=>{
          const p=[frames[0],window], t=[[],[]], cv=p.map(v=>v.document.createElement('canvas'));
          for(let i=-4;i<24;i++)for(const j of (i%2?[1,0]:[0,1])){
            const win=p[j],s={...win.gallery.state,...(id==='all'?{}:{mode:'one',id})};
            const start=performance.now();win.Folio.render(cv[j],984,705,s,1.5);
            if(i>=0)t[j].push(performance.now()-start);
            cv[j].getContext('2d').getImageData(0,0,1,1);
          }
          return t;
        }""", group)
        for lab, times in zip(labels, result):
            print(group, lab, '平均・中央値・最大 ms', *(round(f(times), 3) for f in
                                                   [statistics.mean, statistics.median, max]))


def run(*, source=serve, versions=('2.7', '2.7.1'), verify=audit, timing=bench, save=capture):
    parser = argparse.ArgumentParser()
    parser.add_argument('--capture', action='store_true')
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge')
        print('Edge', browser.version)
        pg = browser.new_page(viewport={'width': 1363, 'height': 936})
        errors = []
        pg.on('pageerror', lambda err: errors.append(str(err)))
        pg.route('**/*', lambda route: source(route))
        url = '/lab/character-art-phase2-7/index.html'
        pg.goto(ORIGIN + 'now' + url)
        pg.evaluate("""url=>{
          const frame=document.createElement('iframe');
          frame.style='position:absolute;left:-1500px;top:0;width:1363px;height:936px;border:none';
          frame.src=url;document.body.append(frame);
        }""", ORIGIN + 'old' + url)
        pg.wait_for_function('gallery.boxes.length===23 && frames[0].gallery?.boxes.length===23')
        assert pg.evaluate("([a,b])=>document.title.endsWith(b)&&frames[0].document.title.endsWith(a)", versions)
        verify(pg)
        timing(pg)
        if args.capture:
            save(pg)
        assert not errors, errors
        browser.close()
        print('PASS')


if __name__ == '__main__':
    run()
