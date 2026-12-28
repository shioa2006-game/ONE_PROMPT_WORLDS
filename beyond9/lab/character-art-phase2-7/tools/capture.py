"""Edge の本番描画を使って図版を出力。人物画像の読み込みや別の作画処理は使わない。"""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / "docs"


def capture(pg, name, width, height, options):
    url = pg.evaluate("""([w,h,s])=>{
      const cv=document.createElement('canvas');
      Folio.render(cv,w,h,{...gallery.state,...s},1);
      return cv.toDataURL("image/jpeg",0.942);
    }""", [width, height, options])
    (DOC / f"{name}.jpg").write_bytes(base64.b64decode(url.split(",")[1]))


def main():
    DOC.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        pg = b.new_page(viewport={"width": 1363, "height": 936})
        pg.on('pageerror', lambda e: print('ERROR', e))
        pg.goto((ROOT / "index.html").as_uri())
        pg.wait_for_function("gallery.boxes.length===23")
        pg.screenshot(path=DOC / "gallery.jpg", quality=93)
        groups = pg.evaluate("Object.fromEntries(Object.entries(Folio.categories).map(([k,v])=>[k,v[1].length]))")
        for key, n in groups.items():
            wh = (2460, 1800) if n > 10 else (2100, 835) if n >= 7 else (1680, 930) if n >= 4 else (1440, 975)
            capture(pg, key, *wh, dict(group=key, line='fit' if n > 10 else 'strip'))
        for person in pg.evaluate("Folio.added"):
            for mode, view, width, height in [('old','full',1360,1020),('one','full',910,1120),('one','face',825,745)]:
                part = 'old' if mode == 'old' else view
                capture(pg, f"{person}-{part}", width, height,
                        dict(mode=mode, id=person, equal=True, view=view, names=mode=='old'))
        for place, (_, party) in pg.evaluate("Folio.places").items():
            capture(pg, "stage-"+place, 1600, 900, dict(mode='stage', place=place, party=party))
        for key, place, party in [('borg','town',['fin','borg']), ('odile','hall',['odile','fin']),
                                  ('hegel','library',['hegel','fin']), ('mogo','greenhouse',['mogo','lotta'])]:
            capture(pg, "talk-"+key, 1600, 900, dict(mode='stage', place=place, party=party, shot='talk'))
        capture(pg,'height',1600,900,dict(mode='stage',place='town',party=['fin','borg']))
        for key, ink, gear in [('faces','color',True),('silhouette','shadow',False),('gray','gray',False)]:
            capture(pg, key, 2120, 1430, dict(group='added', view='full' if ink=='shadow' else 'face', ink=ink, gear=gear))
        pg.set_viewport_size({"width":390,"height":844})
        pg.goto((ROOT / 'index.html').as_uri()+'?id=tilda')
        pg.wait_for_function("gallery.boxes.length===1")
        pg.screenshot(path=DOC/'mobile.jpg', quality=92, full_page=True)
        b.close()


if __name__ == "__main__":
    main()
