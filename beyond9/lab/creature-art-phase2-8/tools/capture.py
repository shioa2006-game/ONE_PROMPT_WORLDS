"""実画面と同じ描画関数からレビュー図版を出力する。"""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs'


def save(pg, name, w=1600, h=900, **settings):
    img = pg.evaluate("""([w,h,settings])=>{
      const cv=document.createElement('canvas');
      Book.render(cv,w,h,{...gallery.state,...settings},1);
      return cv.toDataURL('image/jpeg',.946);
    }""", [w, h, settings])
    path = DOC / (name + '.jpg')
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_bytes(base64.b64decode(img.split(',')[1]))


def main():
    DOC.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        pg = b.new_page(viewport={'width':1363, 'height':936})
        pg.on('pageerror', lambda e: print('ERROR', e))
        pg.goto((ROOT/'index.html').as_uri())
        pg.wait_for_function('gallery.boxes.length===24')
        pg.screenshot(path=DOC/'gallery.jpg', quality=93)
        for key, (_, ids) in pg.evaluate('Book.categories').items():
            if key=='libra':
                continue
            n = len(ids)
            size = (2580,1820) if n>8 else (1640,846)
            save(pg, key, *size, group=key, equal=key in ['all','animal','combat','relic','states'],
                 line='strip' if n<=6 else 'fit')
        save(pg, 'old/stonecat',1500,916,id='cat:stone',mode='old')
        for i in pg.evaluate('Book.added'):
            size = (1570,1020) if i=='libra' else (1050,930)
            save(pg, 'full/'+i, *size, id=i, mode='one', names=False)
            save(pg, 'old/'+i, 1500,916,id=i,mode='old')
        for i, part in [('shika','eye'),('yoroi','grip'),('kage','eye'),('dake','cap'),('libra','heart'),
                        ('libra','eye'),('cat:awake','paw'),('shika','horn'),('hino','tail')]:
            save(pg, 'details/'+i.replace(':','-')+'-'+part,810,712,id=i,mode='one',view=part,names=False)
        for k, (_, party) in pg.evaluate('Book.places').items():
            save(pg, 'stage/'+k, mode='stage',place=k,party=party)
        for k in pg.evaluate('Object.keys(Book.fights)'):
            save(pg, 'battle/'+k,mode='stage',place=k,shot='battle')
        for ink in ('gray','shadow'):
            save(pg,ink,2190,1600,ink=ink)
        save(pg,'gentle',1760,670,mode='pick',ids=['libra','libra:calm'],line='strip')
        pg.set_viewport_size({'width':390,'height':844})
        pg.goto((ROOT/'index.html').as_uri()+'?id=shika')
        pg.wait_for_function('gallery.boxes.length===1')
        pg.screenshot(path=DOC/'mobile.jpg',quality=92,full_page=True)
        print('plates',len(list(DOC.rglob('*.jpg'))))
        b.close()


if __name__ == '__main__':
    main()
