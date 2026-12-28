"""修正前と後を同じカメラで撮影。ギャラリーのモデル、舞台、時計を使用する。"""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = ArgumentParser()
parser.add_argument('--base', type=Path, help='旧版の character-art-phase2 フォルダ。旧画面の単独表示も記録')
parser.add_argument('--out', type=Path, default=root / 'docs/pose21')
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)

# 原寸座標での切り出し中心と幅。全身は靴底から頭頂まで。描画後の絵に補正は加えない。
board = """spec=>{
 const {cols,rows,w,h,box,labels}=spec;
 const pad=6, top=38, W=cols*(w+pad)+pad,H=rows.length*(top+h+pad)+pad;
 const cv=HV.pen.canvas(W,H), c=cv.getContext('2d');
 c.fillStyle='#eee6d9';c.fillRect(0,0,W,H);
 const [cx,cy,width]=box,k=w/width;
 rows.forEach(([i,pose,times,old,opts],row)=>{
  for(let j=0;j<cols;j++){
    const x=pad+(w+pad)*j,y=pad+(h+pad+top)*row;
    const t=times[j];
    c.fillStyle=old?'#5c5060':'#184e52';c.fillRect(x,y,w,top);
    c.font='bold 17px "Yu Gothic UI",sans-serif';c.textAlign='left';
    c.fillStyle='#ffedc1';c.fillText(old?'修正前':'修正後',x+11,y+25);
    c.fillStyle='#fffdf9';c.textAlign='right';
    c.fillText(labels?labels[j]:t.toFixed(2)+' s',x+w-11,y+25);
    c.save();c.translate(x,y+top);
    c.fillStyle='#fffaf6';c.fillRect(0,0,w,h);
    c.beginPath();c.rect(0,0,w,h);c.clip();
    c.translate(w/2,h/2);c.scale(k,k);c.translate(-cx,-cy);
    const s={...lab.s,...opts,pose,t,still:t===0,before:!!old};
    if(i==='field'){
      Uniform.stage(c,'D',{...s,mode:'field',place:'court',size:100});
    }else{
      const model=old?Uniform.before:Uniform;
      if(spec.guide){
        c.fillStyle='#bbac99';c.fillRect(-250,1004,500,1/k);
        for(let g=-6;g<=6;g++){
          c.fillStyle=g===0?'#70455a':'#b9a680';
          c.fillRect(g*40,1005,1/k,g%2?10:18);
        }
      }
      model.actor(c,i,'D',s,0,1004,1000,s.flip);
    }
    c.restore();
  }
 });
 document.querySelector('#plate21')?.remove();cv.id='plate21';document.body.appendChild(cv);
 document.body.style.cssText='background:white;margin:0;display:block;overflow:hidden';
 cv.style.cssText='width:'+W+'px;height:'+H+'px;display:block;position:fixed;left:0;top:0;z-index:501';
 return {width:W,height:H};
}"""


def shoot(name, rows, box, w, h, guide=False, labels=None):
    params = dict(cols=len(rows[0][2]), rows=rows, box=box, w=w, h=h, guide=guide, labels=labels)
    size = pg.evaluate(board, params)
    pg.set_viewport_size(size)
    pg.screenshot(path=args.out / (name + '.jpg'), type='jpeg', quality=95)
    assert not errors, errors


def pair(i, pose, times, opts=None):
    return [[i, pose, times, old, opts or {}] for old in (True, False)]


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    pg = browser.new_page(viewport=dict(width=1363, height=936))
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    for folder, prefix in ((args.base, "original"), (root, "current")):
        if folder is None:
            continue
        pg.goto((folder.resolve() / 'index.html').as_uri())
        for n, (pose, actor, t) in enumerate([('study',1,2), ('watch',2,1.4), ('ready',1,2),
                                             ('walk',0,.25), ('down',1,3.5), ('down',1,3.6)], 1):
            pg.evaluate("state=>lab.render(state)", dict(mode="solo" if n <= 3 else "trio",
                                                        id=actor, pose=pose, t=t, still=False))
            pg.screenshot(path=args.out / f'{prefix}-{n}.jpg', quality=94, type='jpeg')
            assert not errors, errors
    for k in range(1, 6):
        pg.goto((root/'index.html').as_uri()+'?pose=%03d' % k)
        pg.wait_for_function("lab.panels().length===2")
        pg.screenshot(path=args.out / ('ui-%03d.jpg' % k), quality=94, type='jpeg')
    pg.goto((root/'index.html').as_uri())
    pg.evaluate("lab.render()")
    # 固定時刻で撮影するため操作面を外す。各枠を同じ変換で再描画する。
    pg.evaluate("document.querySelector('main').style.visibility='hidden'")
    common = [.6, .8, 2, 3.1, 3.4]
    book = [.8, 1.1, 1.2, 1.4, 2, 3.2, 3.5]
    for name, pose, box in [('wrist','study',[94,482,344]),('hammer','ready',[-104,331,612])]:
        rows = pair(1, pose, common)
        shoot(name+'-full', rows, [0,510,630], 306, 530)
        shoot(name, rows, box, 360, 328)
    shoot('hip-ready', pair(1, 'ready', common), [94,482,344], 360, 328)
    shoot('book-full', pair(2, 'watch', book), [0,510,621], 244, 418)
    for pose in ('watch','ready','cast'):
        shoot('book-'+pose,pair(2, pose, book),[0,396,460],300,285)
    shoot('binding',pair(2,'watch',[1.1,1.15,1.2,1.25,1.3,1.35,1.4]),[0,413,432],310,263)
    shoot('book-poses',pair(2,'watch',[1.2,1.4,2,2.5,3.2]),[0,298,493],356,458)
    # 柄を返す瞬間、手を離していく時刻、逆向きと装備の切替も残す。
    shoot('grip',pair(1,'ready',[.58,.62,.66,.7,.74,.78]),[-120,424,418],318,301)
    shoot('release',pair(2,'watch',[2.72,2.95,3.06,3.22,3.36,3.56,3.72]),[0,434,480],292,317)
    for i,name in [(1,'lotta'),(2,'nils')]:
        rows = [[i,'ready',[.8,1.25,2,3.2,3.4],False,{'lod':lod,'flip':True}] for lod in [2,1,0]]
        shoot('mirror-'+name,rows,[0,341,622],315,315)
    shoot('book-gear',[[2,'watch',[.35,.85,1.2,2,3.45],False,{'gear':{'book':mode}}]
                        for mode in ('none','closed','auto','open')],[0,389,557],293,295)
    walk = [0,.25,.5,.75,1,1.25,1.5]
    for i, name in enumerate(('fin','lotta','nils')):
        shoot('feet-'+name,pair(i,'walk',walk),[0,867,420],288,260,True)
        shoot('loop-'+name,pair(i,'walk',[3.75,3.9,3.99,4,0,.01,.15]),[0,867,420],252,228,True)
        shoot('down-'+name,pair(i,'down',[3.3,3.4,3.5,3.6,3.7,3.8,3.9]),
              [0,[164,201,163][i],315],266,260)
    shoot('walk-field',pair('field','walk',walk),[307,469,489],304,231)
    for pose in ['study','watch','ready','cast']:
        shoot('field-'+pose,pair('field',pose,[.8,1.2,2,2.5,3.2]),[302,460,489],390,300)
    browser.close()
