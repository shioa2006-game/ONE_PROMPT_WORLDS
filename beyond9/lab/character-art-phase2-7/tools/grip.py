"""Phase 2.7.1 と現在の作業ツリーの図録を並べる。--capture で比較図版も保存。"""
import base64

import refinement as prior

OUT = prior.ROOT / 'docs' / 'grip272'
VERSIONS = ('2.7.1', '2.7.2')
CENTERS = {'uncle': (-196, 540), 'hanne': (181, 540), 'lamper': (164, 560)}
FIVE = 'fin lotta uncle hanne lamper'


def source(route):
    prior.serve(route, base=prior.PHASE_271, current=None)


def audit(pg):
    changes = pg.evaluate(prior.DIFF)
    print('原寸の差分', changes)
    assert len(changes) == 9
    assert {(d['id'], d['lod'], d['gear']) for d in changes} == {
        (id, lod, True) for id in CENTERS for lod in range(3)}
    # 片腕と柄に限定。短縮に伴い柄の縁のアンチエイリアスにも差が出る。同一色で変化のない画素は数えない。
    limits = {'uncle': (-265, 420, -136, 640),
              'hanne': (134, 380, 311, 725),
              'lamper': (130, 505, 200, 600)}
    for d in changes:
        x, y, r, b = limits[d['id']]
        assert x <= d['x0'] and y <= d['y0'] and r >= d['x1'] and b >= d['y1'], d
    prior.backgrounds(pg)


def timing(pg):
    prior.bench(pg, [*CENTERS, 'all'], VERSIONS)


def plates():
    # 個人の倍率は 984×705 の図版の 100% を基準に固定。切り出し枠は新旧で共通。
    for id, (x, y) in CENTERS.items():
        for gear in [True, False]:
            yield id + ('-full' if gear else '-off'), dict(id=id, gear=gear), [0, 500, 560 if id == 'uncle' else 440, 705]
        for k in (2, 4):
            yield f'{id}-{k}x', dict(id=id, zoom=k*100), [x, y, 364, 310]
        yield id+'-hands', dict(id=id, zoom=200), [0, y, 765, 260]
        yield id+'-arm', dict(id=id, zoom=160), [x, 485, 384, 705]
    for id, x, y, w, h, z in [('uncle', -236, 600, 476, 614, 200),
                              ('hanne', 211, 594, 376, 520, 225),
                              ('lamper', 184, 532, 318, 705, 175)]:
        yield id+'-tool', dict(id=id, zoom=z), [x, y, w, h]
    for group in ['added', 'chapter', 'all']:
        yield group, dict(mode='sheet', group=group), None
    for title, names in [('workers', 'uncle hanne lamper'), ('kin', 'fin lotta uncle'),
                         ('five', FIVE), ('gray', FIVE), ('shadow', FIVE)]:
        yield title, dict(mode='pick', line='strip', ids=names.split(), bg='paper',
                          ink=title if title in ('gray', 'shadow') else 'color'), None
    for size in [100, 115]:
        yield f'field{size}', dict(mode='stage', place='town', shot='field', party=None, size=size), None
    for title, people in [('smith', 'lotta uncle'), ('baker', 'hanne lamper')]:
        yield title, dict(mode='stage', place='town', shot='talk', party=people.split()), None
    yield 'no-label', dict(mode='stage', place='town', shot='talk', party=['hanne', 'lamper'], names=False), None


def capture(pg):
    OUT.mkdir(parents=True, exist_ok=True)
    # 本編背景の微細な描き込みまで同じ条件にする。テスト中の舞台のみ背景キャッシュを共有。
    pg.evaluate('()=>{frames[0].Atelier.land=Atelier.land}')
    assert pg.evaluate('frames[0].Atelier.land===Atelier.land')
    for name, opts, area in plates():
        png = area and 'zoom' in opts
        data = pg.evaluate(prior.CAPTURE, [opts, area, bool(png), [1710, 653, 1] if opts.get('ids') == FIVE.split() else None])
        file = OUT / (name + ('.png' if png else '.jpg'))
        file.write_bytes(base64.b64decode(data))
        print(file.name, file.stat().st_size)
    # 五人は実寸差を保ち、手元の比較は三人とも同じ原寸倍率で並べる。
    for name in ['lineup', 'detail', 'gear']:
        pixels = pg.evaluate("""([name, centers])=>{
          const cv=document.createElement('canvas');
          if(name==='lineup'){
            Folio.render(cv,1710,653,{...gallery.state,group:'tools',line:'strip'},1);
          }else{
            cv.width=1230;cv.height=764;
            const c=cv.getContext('2d');
            c.fillStyle='#fffaf1';c.fillRect(0,0,1230,764);
            c.fillStyle='#c6ac86';c.fillRect(0,380,1230,4);
            const rows=name==='detail'?[frames[0],window]:[window,window];
            rows.forEach((win,row)=>Object.entries(centers).forEach(([id,[x,y]],i)=>{
              c.save();c.beginPath();c.rect(i*410,row*384,410,380);c.clip();
              const gear=name==='detail'||row===1;
              win.Folio.actor(c,id,i*410+205-x*3,row*384+190+(1004-y)*3,3000,{gear});
              c.restore();
            }));
          }
          return cv.toDataURL().split(',')[1];
        }""", [name, CENTERS])
        (OUT / (name + '.png')).write_bytes(base64.b64decode(pixels))


if __name__ == '__main__':
    prior.run(source=source, versions=VERSIONS, verify=audit, timing=timing, save=capture)
