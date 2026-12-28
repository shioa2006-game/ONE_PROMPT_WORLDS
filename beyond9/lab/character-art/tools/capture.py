"""デモのカメラと同じ描画を停止して撮る。--draft は制作中に保存した三枚の初稿がある場合のみ。"""
from pathlib import Path
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'docs'
out.mkdir(exist_ok=True)
parser=ArgumentParser()
parser.add_argument('--draft',type=Path)
args=parser.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1440,height=900))
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto((root/'index.html').as_uri())
    pg.evaluate("()=>lab.render({layout:'split'})")
    pg.wait_for_function("lab.ref===1")
    def snap(name,w,h,**params):
        pg.set_viewport_size(dict(width=w,height=h))
        pg.evaluate("""([data,name])=>{
            document.body.classList.toggle('clean',name!=='gallery');
            lab.render(data);
            const p=document.querySelector('#panes');
            p.style.gridTemplateColumns=name.startsWith('field-')||name==='magic'?'1fr':'';
        }""",[params,name])
        pg.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{lab.paint(true);r()})))')
        pg.screenshot(path=out/(name+'.jpg'),type='jpeg',quality=94)
        print(name,w,h)
    snap('gallery',1440,900)
    snap('trio',1536,1024)
    for k,a,z in [('reference','R','B'),('high','A','B'),('small','A','C')]:
        snap(k,2340,855,layout='split',left=a,v=z)
    for i,who in enumerate(['fin','lotta','nils']):
        snap('face-'+who,1450,965,mode='face',id=i,layout='grid')
        snap('expression-'+who,1640,824,mode='sheet',v='D',id=i)
    for place in ['court','forest']:
        snap('field-'+place,1152,2049,mode='field',place=place,layout='grid',size=100)
    snap('conversation',2048,1220,mode='dialog',layout='grid',id=1,place='forest',mood='wow',t=.44,still=False)
    snap('reading',1440,810,mode='dialog',v='D',id=2,place='forest',mood='smile',t=.28,still=False)
    snap('magic',1152,2049,mode='magic',layout='grid',t=2.08,still=False,size=125)
    snap('action',1820,890,pose='cast',bg='dark',t=1.92,still=False)
    pg.set_viewport_size(dict(width=390,height=844))
    pg.evaluate("lab.render({mode:'solo',layout:'split',id:1})")
    pg.evaluate("document.body.classList.remove('clean')")
    pg.wait_for_timeout(120)
    pg.screenshot(path=out/'phone.jpg',type='jpeg',quality=93,full_page=True)
    if args.draft:
        originals=[(args.draft/('initial-'+i+'.png')).resolve().as_uri() for i in ['fin','lotta','nils']]
        pg.set_viewport_size(dict(width=1560,height=2048))
        pg.evaluate("""async urls=>{
            lab.render({});
            const box=document.createElement('section');
            Object.assign(box.style,{position:'fixed',left:0,top:0,width:'1560px',height:'2048px',
             background:'#fffbf8',display:'grid',gridTemplateColumns:'repeat(3,520px)',zIndex:1000});
            for(const url of urls){
              const img=new Image();img.src=url;await img.decode();box.append(img);
            }
            for(let i=0;i<3;i++){
              const cv=document.createElement('canvas');cv.width=520;cv.height=1024;
              const c=cv.getContext('2d');c.translate(-[0,522,1016][i],0);
              Atelier[Atelier.ids[i]](c,Atelier.frame(i,'B','normal','idle',0,true));
              box.append(cv);
            }
            document.body.append(box);
        }""",originals)
        pg.screenshot(path=out/'draft.jpg',type='jpeg',quality=95)
    assert not errors, errors
    b.close()
