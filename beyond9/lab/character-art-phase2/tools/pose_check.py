"""Dots の 45 組を再描画。--base は修正前の lab/character-art-phase2 ディレクトリ。"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--base', type=Path)
parser.add_argument('--url', default=(root / 'index.html').as_uri())
args = parser.parse_args()

# 別ページの同一条件で再現できるよう描画面は CPU 読み取り用に固定。
matrix = """old=>{
 lab.render();
 const U=old?Uniform.before:Uniform;
 const c=HV.pen.canvas(336,420).getContext('2d',{willReadFrequently:true});
 const times=Array.from({length:17},(_,j)=>j/4).concat(3.9);
 const stamps={};
 for(const pose of Object.keys(Uniform.poses))for(let i=0;i<3;i++)for(const t of times){
   c.clearRect(0,0,336,420);
   const marks=U.actor(c,i,'D',{pose,t,lod:2,mood:'normal',still:t===0},168,403,392);
   for(const p of Object.values(marks))if(!Number.isFinite(p.x+p.y))throw Error(pose+i+t);
   const data=new Uint32Array(c.getImageData(0,0,336,420).data.buffer);
   let n=0,h=0;
   for(const v of data){if(v)n++;h=Math.imul(h^v,16777619);}
   if(n<5000)throw Error('empty '+pose);
   stamps[i+'/'+pose+'/'+t]=[n,h];
 }
 return stamps;
}"""

extra = """()=>{
 const c=HV.pen.canvas(20,20).getContext('2d');
 const U=Uniform;
 let gear=0,lock=0,drift=0;
 for(const i of [0,1,2]){
   for(const mood of Object.keys(U.moods))if(mood!=='normal'){
     for(const t of [.12,1,3.4,3.61,3.99]){
       const f=U.frame(i,{t,pose:'down',mood});
       if(f.mood!==mood||f.lips||f.shade)throw Error('mood '+mood);
     }
   }
   for(const lod of [0,1,2])for(const flip of [true,false]){
     let prev;
     for(let j=0;j<=240;j++){
       const pin=U.actor(c,i,'D',{t:j/60,pose:'walk',lod},0,0,1000,flip);
       if(!(pin.leftSole.planted||pin.rightSole.planted))throw Error('air');
       for(const k of ['leftSole','rightSole']){
         const a=prev?.[k], b=pin[k];
         if(a?.planted&&b.planted)drift=Math.max(drift,Math.hypot(a.x-b.x,a.y-b.y));
       }
       prev=pin;lock++;
     }
     if(i===0)continue;
     const sets=i===2?['none','auto','closed','open'].map(book=>({book})):
       [true,false].flatMap(hat=>[true,false].map(hammer=>({hat,hammer})));
     for(const eq of sets)for(const pose of ['idle','study','watch','ready','cast'])
       for(const t of [0,.6,.7,.8,.9,1.1,1.15,1.2,1.25,1.3,1.35,1.4,2,2.5,3.1,3.2,3.4,3.5,4]){
         const p=U.actor(c,i,'D',{t,pose,lod,gear:eq},0,0,1000,flip);
         if(Object.values(p).some(pt=>!Number.isFinite(pt.x+pt.y)))throw Error('pin');
         gear++;
       }
   }
 }
 if(drift>.001)throw Error('drift '+drift);
 return {gear,lock,drift};
}"""


def controls(pg):
    for j, (pose, t) in enumerate(zip(['study', 'watch', 'ready', 'walk', 'down'], [2, 1.4, 2, .25, 3.5]), 1):
        pg.locator(f'[data-key="qa"][data-value="{j:03}"]').click()
        assert pg.evaluate("""()=>[lab.s.pose,lab.s.t,lab.panels().map(p=>p.v).join('')]""") == [pose, t, 'PD']
        assert pg.locator('#play').get_attribute('aria-label') == '再生'
        pg.evaluate("lab.paint()")
        assert pg.evaluate("""()=>{const [a,b]=lab.panels().map(p=>p.el);
           return a.width===b.width&&a.height===b.height&&a.width>0&&a.toDataURL()!==b.toDataURL()}""")
    pg.locator('[data-key="seek"][data-value="3.6"]').click()
    assert pg.evaluate('lab.s.t===3.6')
    for speed in ['1', '0.25']:
        pg.locator('#rate').select_option(speed)
        pg.locator('#rewind').click()
        pg.locator('#play').click()
        pg.wait_for_function('lab.s.t>0.05')
        pg.locator('#play').click()
        t = pg.evaluate('lab.s.t')
        pg.wait_for_timeout(100)
        assert pg.evaluate('lab.s.t') == t and pg.evaluate('lab.s.speed') == float(speed)
    pg.locator('#time').evaluate("el=>{el.value=3520; el.dispatchEvent(new Event('input'))}")
    assert pg.evaluate('lab.s.t') == 3.52
    pg.locator('#plus').click()
    assert pg.evaluate('lab.s.zoom') > 1
    print('001–005 / sync / 1x / 0.25x / pause / seek / zoom OK')


def check_shared(pg, base):
    # Phase 2.5 自身のファイルを変えず、共有コードだけを旧版と交換する。
    other = (root.parent / 'character-art-phase2-5/index.html').as_uri()
    pattern = '**/character-art-phase2/*.js'
    check = """()=>{
      const c=HV.pen.canvas(400,520).getContext('2d',{willReadFrequently:true}), stamps={};
      for(const id of Cast.ids)for(const pose of Object.keys(Cast.poses))
        for(const gear of [false,true])for(const t of [1.25,2]){
          c.clearRect(0,0,400,520);
          Cast.actor(c,id,200,492,450,{pose,t,gear,lod:2,mood:'normal'});
          let hash=0;
          for(const v of new Uint32Array(c.getImageData(0,0,400,520).data.buffer))
            hash=Math.imul(hash^v,16777619);
          stamps[[id,pose,gear,t].join('/')]=hash;
        }
      return stamps;
    }"""
    pg.route(pattern, lambda route: route.fulfill(path=base / route.request.url.split('/')[-1]))
    pg.goto(other)
    before = pg.evaluate(check)
    pg.unroute(pattern)
    pg.reload()
    after = pg.evaluate(check)
    diff = [k for k in after if before[k] != after[k]]
    print('Phase 2.5', len(after), 'changed', len(diff), diff[:10])
    assert len(after) == 400 and len(diff) == 8
    assert all(k.startswith(('lotta/think/', 'nils/unique/true/', 'nils/cast/true/')) for k in diff)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', args=['--disable-accelerated-2d-canvas'])
    pg = browser.new_page(viewport=dict(width=1363, height=936))
    errors = []
    pg.on('pageerror', lambda err: errors.append(str(err)))
    pg.route('**/reference.png', lambda route: route.abort())
    if args.base:
        pg.goto((args.base.resolve() / 'index.html').as_uri())
        baseline = pg.evaluate(matrix, False)
    pg.goto(args.url + '?pose=001', timeout=60000)
    controls(pg)
    before = pg.evaluate(matrix, True)
    if args.base:
        diff = [k for k in before if before[k] != baseline[k]]
        print('baseline', len(before), 'mismatches', len(diff), diff[:12])
        assert not diff
    after = pg.evaluate(matrix, False)
    expected = {'1/study', '1/ready', '2/watch', '2/ready', '2/cast'}
    changes = {k.rsplit('/', 1)[0] for k in before if before[k] != after[k]}
    assert len(after) == 810 and changes == expected | {f'{i}/{p}' for i in range(3) for p in ('walk', 'down')}, changes
    print('matrix', len(after), 'changed pairs', sorted(changes))
    print(pg.evaluate(extra))
    if args.base:
        check_shared(pg, args.base)
    assert not errors, errors
    browser.close()
