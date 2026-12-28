"""比較資料を実際のギャラリーと同じ描画で撮影。--draft は最初に保存したブラウザ出力を指定。"""
from pathlib import Path
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser=ArgumentParser()
parser.add_argument('--draft',type=Path)
parser.add_argument('--out',type=Path,default=root/'docs')
args=parser.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1440,height=900))
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto((root/'index.html').as_uri())
    pg.evaluate("()=>lab.render({layout:'split'})")
    pg.wait_for_function('lab.ref===1')
    def shoot(name,w,h,**state):
        pg.set_viewport_size({'width':w,'height':h})
        pg.evaluate("""([name,state])=>{
          document.body.classList.toggle('clean',name!=='gallery');
          lab.render(state);
        }""",[name,state])
        pg.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>{lab.paint();r()}))')
        pg.screenshot(path=args.out/(name+'.jpg'),quality=95,type='jpeg')
        print(name,flush=True)
    shoot('gallery',1440,900)
    shoot('trio',1536,1024)
    shoot('reference',2320,830,layout='split')
    shoot('history',2020,1390,layout='grid')
    shoot('aligned',1800,1220,layout='grid',align=True)
    for j,name in enumerate(['fin','lotta','nils']):
        shoot('face-'+name,1310,700,layout='split',mode='face',id=j)
        shoot('moods-'+name,1764,934,mode='sheet',id=j)
    shoot('quality',1434,886,mode='solo',id=1,layout='lod')
    shoot('iris',1752,650,mode='face',layout='lod')
    # 各コマはページの Canvas を希望の大きさで描き、同じ順序でタイル状に並べて撮影。
    def board(name,cols,w,h,frames):
        rows=(len(frames)+cols-1)//cols
        pg.set_viewport_size(dict(width=cols*w,height=rows*h))
        pg.evaluate("""async ([cols,w,h,frames])=>{
          const paper=document.createElement('article');
          paper.id='proof';
          Object.assign(paper.style,{display:'grid',position:'fixed',inset:0,zIndex:20,background:'#fefaf6',gridTemplateColumns:'repeat('+cols+',1fr)'});
          document.body.appendChild(paper);
          for(const item of frames){
            let tile;
            if(item.draft){
              tile=new Image();tile.src=item.draft;await tile.decode();
            }else{
              lab.render(item);
              const source=lab.panels()[0].el;
              source.style.width=w+'px';source.style.height=h+'px';lab.paint();
              tile=document.createElement('canvas');tile.width=w;tile.height=h;
              tile.getContext('2d').drawImage(source,0,0,w,h);
            }
            Object.assign(tile.style,{display:'block',width:w+'px',height:h+'px'});
            paper.appendChild(tile);
          }
        }""",[cols,w,h,frames])
        pg.screenshot(path=args.out/(name+'.jpg'),quality=95,type='jpeg')
        pg.evaluate("document.querySelector('#proof').remove()")
        print(name,flush=True)
    def moving(**opt):
        return dict(still=False,**opt)
    board('gear',2,940,630,[{},dict(gear=dict(staff='none',bag=False,hammer=False,hat=False,book='none')),
            dict(gear=dict(staff='hiuchi',robe='tabi',book='open')),dict(gear=dict(staff='kazakiri',robe='koke',book='closed'))])
    board('variants',4,378,754,[dict(mode='solo',id=i,gear=dict(staff=k)) for i,k in enumerate(['inazuma','crystal','crystal','none'])])
    board('action',2,960,600,[moving(pose=p,t=t,zoom=1) for p,t in [('walk',1.58),('study',1.41),('watch',1.44),('ready',1.4),('cast',1.84),('cast',2.22)]])
    board('scales',2,960,540,[dict(mode='field',size=k,lod=1,place='forest') for k in range(80,131,10)])
    board('field-lod',1,1056,594,[dict(mode='field',place='forest',lod=l,size=110,space=105) for l in [2,1,0]])
    board('places',2,960,540,[dict(mode='field',size=110,space=105,lod=1,place=p,target=j) for p,j in [('court',1),('forest',0),('class',1),('library',0),('town',5),('town',1)]])
    board('field',1,1056,594,[dict(mode='field',v=v,lod=1,size=110,space=105) for v in ['A','D']])
    board('dialog',2,1088,612,[moving(mode='dialog',pair=i,line=j,place=p,solo=one,t=3.14) for i,j,p,one in [(0,3,'court',False),(1,1,'forest',False),(2,3,'library',False),(0,2,'court',True)]])
    shoot('conversation',1600,900,mode='dialog',pair=2,line=2,place='court',still=False,t=3.25)
    board('magic',2,1024,576,[moving(mode='magic',spell=j,t=t) for j,t in [(0,1.75),(0,2.22),(1,3.2),(2,2.98),(3,3.45),(4,2.95)]])
    board('battle',2,1056,594,[moving(mode='battle',place='forest',t=t) for t in [.55,1.78,2.25,3.53]])
    if args.draft:
        board('draft',1,1428,952,[dict(draft=args.draft.resolve().as_uri()),{}])
    assert not errors,errors
    b.close()
