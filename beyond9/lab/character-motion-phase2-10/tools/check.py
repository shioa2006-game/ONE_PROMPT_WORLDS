"""9対象の動作走査と、公開時にも再実行できる操作検査。"""
import argparse
import json
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
ap = argparse.ArgumentParser()
ap.add_argument('--url', default=(root/'index.html').as_uri())
ap.add_argument('--smoke',action='store_true')
opt=ap.parse_args()
SCAN="""id=>{
 const b=document.createElement('canvas');b.width=400;b.height=260;
 const c=b.getContext('2d',{willReadFrequently:true});
 const act=Motion.actions[id],d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let tested=0,lock=0,worst=0,checks=0,drift=0;
 const ensure=(v,k)=>{if(!v)throw Error(id+' '+k)};
 for(const action of act){
   let prior=null;
   for(let j=0;j<=60;j++){
     const t=j/10,gear=true,h=144;
     const {pts:p}=Motion.draw(c,id,200,207,h,{action,t,gear,lod:j%3,level:2,raw:true});
     ensure(p.eyes && p.head,action+' 顔 '+j);
     for(const [k,q] of Object.entries(p)){
       ensure(Number.isFinite(q.x+q.y),action+' '+k+' '+j);
       if(action==='walk'&&q.planted&&prior?.[k]?.planted)lock=Math.max(lock,d(q,prior[k]));
       if(prior?.[k]&&['wrist','hand','tip','grip'].includes(k))drift=Math.max(d(q,prior[k]),drift);
     }
     if(['fin','nils','lotta','uncle','yoroi','shika'].includes(id))ensure(p.tip,action+' 先端');
     if(id==='nils')ensure(p.support,action+' 下角');
     if(id==='uncle'){worst=Math.max(worst,d(p.shaft,p.grip));checks++}
     if(id==='yoroi'){worst=Math.max(worst,Math.abs(d(p.grip,p.tip)-277*h/535));checks++}
     if(id==='shimi'&&action==='eat'&&j===30){ensure(d(p.glyph,p.mouth)<.001,'食字点');checks++}
     prior=p;tested++;
     if(j%10===0)c.clearRect(0,0,400,260);
   }
   for(const gear of [false,true])for(const face of [0,1])for(const level of [0,1,2,3]){
     c.clearRect(0,0,400,260);
     const {pts:p}=Motion.draw(c,id,200,207,137,{action,t:3,gear,face,level,lod:level%3,raw:true,shadow:false});
     const a=c.getImageData(0,0,400,260).data;
     let ink=0;for(let n=3;n<a.length;n+=4)if(a[n]>96)ink++;
     ensure(ink>180,action+' 空画面');
     if(level&&id==='hegel'&&action==='talk'){
       ensure((p.bill.x-p.eyes.x)*(face?1:-1)>0,'嘴の向き');
       ensure(!!p.lens===gear,'片眼鏡');
     }
     tested++;
   }
 }
 ensure(worst<.001,'誤差 '+worst);ensure(lock<.02,'接地 '+lock);
 return {id,actions:act.length,tested,lock,worst,checks,drift};
}"""
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1363,'height':936},accept_downloads=True)
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.on('response',lambda res:errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
    pg.set_default_timeout(15000)
    def visit(query):
        pg.goto(opt.url+'?'+query,wait_until='load')
        assert not errors,errors
        pg.wait_for_function('window.lab && lab.models.length>0')
    visit('play=0&mode=all&t=3')
    js=pg.evaluate
    storage=js('localStorage.length')
    assert js('lab.models.length')==9
    ids=js('Motion.ids')
    report={'version':b.version,'tests':[]}
    if not opt.smoke:
        for who in ids:
            data=js(SCAN,who)
            report['tests'].append(data)
            print(data,flush=True)
        js("""()=>{
          const cv=document.createElement('canvas');cv.width=480;cv.height=270;
          const c=cv.getContext('2d');c.scale(.3,.3);
          for(const mode of Object.keys(Stage.modes)){
            const s={...lab.s,mode};
            const end=Stage.duration(s);
            for(let i=0;i<=Math.round(end*5);i++){
              s.t=i/5;const data=Stage.render(c,s);
              if(!data.length||data.some(a=>Object.values(a.pts).some(p=>!Number.isFinite(p.x+p.y))))throw Error(mode+' '+s.t);
            }
          }
        }""")
        for which,at in [('A',12.05),('B',2.98),('C',10.08)]:
            for speed in [1,0.25]:
                visit(f'mode={which}&play=1&t={at}&speed={speed}')
                before=js('lab.s.t')
                pg.wait_for_timeout(1650)
                after=js('lab.s.t')
                assert before<after and after-before<2.7*speed, (which,before,after)
        # 主役の装備の途中姿勢と顔を逆向き・各品質で再確認
        js("""()=>{
          const el=document.createElement('canvas');el.width=320;el.height=180;
          const c=el.getContext('2d');c.scale(.2,.2);
          for(const id of Motion.ids)for(const crop of ['full','upper','face'])for(const lod of [0,1,2]){
            for(const gear of [true,false])for(const face of [0,1]){
              Stage.render(c,{...lab.s,id,mode:'solo',t:2.72,action:'idle',face,crop,lod,gear});
            }
          }
        }""")
    for mode in js('Object.keys(Stage.modes)'):
        visit('play=0&t=1&mode='+mode)
        assert js('lab.s.mode')==mode
    for w,h in [(1280,720),(1920,1080),(2560,1440),(844,390),(390,844),(1024,768)]:
        pg.set_viewport_size(dict(width=w,height=h))
        assert js('document.documentElement.scrollWidth<=innerWidth+1 && stage.clientWidth>280'),(w,h)
    pg.set_viewport_size(dict(width=1363,height=936))
    pg.locator('nav [data-val=solo]').click()
    pg.select_option('#id','nils')
    pg.select_option('#action','page')
    pg.select_option('#mood','wow')
    pg.select_option('#face','1')
    pg.select_option('#bg','navy')
    pg.select_option('#lod','1')
    pg.locator('#guides').check()
    pg.locator('#gear').uncheck()
    pg.locator('[data-key=level][data-val="3"]').click()
    js("lab.seek(3.35)")
    pg.click('#next')
    assert abs(js('lab.s.t')-3.35-1/60)<1e-5
    pg.click('#prev')
    pg.locator('#stage').hover()
    pg.mouse.wheel(0,-240)
    pg.wait_for_function("lab.s.zoom>1.01")
    q=js('lab.stateUrl()').split('?')[1]
    visit(q)
    assert js("lab.s.t===3.35&&lab.s.id==='nils'&&!lab.s.gear&&lab.s.face===1&&lab.s.level===3&&lab.s.action==='page'&&lab.s.mood==='wow'&&lab.s.bg==='navy'&&!lab.s.play")
    for kind in ['png','strip']:
        with pg.expect_download() as dl:pg.click('#'+kind)
        f=Path(tmp)/(kind+'.png')
        dl.value.save_as(f)
        assert f.read_bytes()[:8]==bytes.fromhex('89504e470d0a1a0a')
        print(kind,f.stat().st_size)
    for rate in ['1','0.25']:
        visit('mode=all&play=1&speed='+rate)
        before=js('lab.s.t')
        pg.wait_for_timeout(1450)
        after=js('lab.s.t')
        assert after>before and (after-before)<2*float(rate),(before,after)
        pg.click('#play')
        pg.wait_for_timeout(90)
        t=js('lab.s.t')
        pg.wait_for_timeout(110)
        assert t==js('lab.s.t')
    visit('mode=A&t=22&play=0')
    assert js('lab.s.t')==22
    pg.click('#play')
    pg.wait_for_function('lab.s.t<1')
    visit('mode=B&loop=0&t=14.8&play=1')
    pg.wait_for_function('lab.s.t===15&&!lab.s.play')
    assert js('localStorage.length')==storage
    assert not errors,errors
    if not opt.smoke and opt.url.startswith('file:'):
        (root/'docs'/'checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('PASS',opt.url,b.version)
    b.close()
