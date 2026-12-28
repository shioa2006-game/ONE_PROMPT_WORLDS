"""原画を遮断した独立起動・操作・関節と描画のテスト。公開ページも --url で確認できる。"""
from pathlib import Path
from argparse import ArgumentParser
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = ArgumentParser()
parser.add_argument('--url',default=(root/'index.html').as_uri())
args=parser.parse_args()
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    page=browser.new_page(viewport={'width':1280,'height':720})
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    requests=[]
    page.on('request',lambda r: requests.append(r.url))
    page.add_init_script("""window.storageEvents=[];
        for(const key of ['getItem','setItem','clear','removeItem']){
          const real=Storage.prototype[key];
          Storage.prototype[key]=function(...args){storageEvents.push(key);return real.apply(this,args)};
        }""")
    def check_page():
        r=page.goto(args.url,wait_until='load')
        if r: assert r.ok
        page.wait_for_function('!!window.lab')
        page.evaluate("() => lab.render({})")
        assert page.get_by_role('heading',name='三人の見習い魔法使い').is_visible()
        assert page.evaluate("() => !HV.save && !HV.load && !HV.begin && !window.storageEvents.length")
    check_page()
    assert not any('reference.png' in r for r in requests)
    print('起動',args.url,browser.version)
    def single(v):
        page.locator(f'[data-key=v][data-value="{v}"]').click()
    def mode(k):
        page.locator(f'[data-key=mode][data-value="{k}"]').click()
    def panel():
        return page.evaluate("()=>{lab.paint(true);return lab.panels().at(-1).el.toDataURL()}")
    expected=panel()
    page.locator('[data-key=layout][data-value=split]').click()
    page.wait_for_function('lab.ref===1')
    assert page.locator('canvas').count()==2
    page.select_option('#f-left','B')
    assert page.input_value('#f-v')=='R'
    page.locator('[data-key=layout][data-value=single]').click()
    page.keyboard.press('b')
    page.locator('#plus').click()
    assert page.evaluate('lab.s.zoom')>1
    r=page.locator('canvas').bounding_box()
    page.mouse.move(r['x']+100,r['y']+100)
    page.mouse.down();page.mouse.move(r['x']+180,r['y']+120);page.mouse.up()
    assert page.evaluate('lab.s.dx')>0
    page.locator('#fit').click()
    assert page.evaluate('lab.s.dx===0&&lab.s.zoom===1')
    page.locator('#hide').click();assert page.locator('header').is_hidden()
    page.keyboard.press('Escape');assert page.locator('header').is_visible()
    mode('solo');single('D')
    page.select_option('#f-mood','cry')
    page.select_option('#f-pose','talk')
    page.wait_for_function('lab.s.t>0.05')
    page.locator('#play').click(); t=page.evaluate('lab.s.t')
    page.wait_for_timeout(130); assert t==page.evaluate('lab.s.t')
    page.locator('#rewind').click()
    assert page.evaluate('lab.s.t===0')
    for bg in ['white','gray','dark','court','forest','alpha']:
        page.locator(f'[data-key=bg][data-value={bg}]').click()
        page.evaluate('lab.paint(true)')
    assert page.evaluate("()=>lab.panels()[0].c.getImageData(0,0,1,1).data[3]===0")
    with page.expect_download() as download:
        page.locator('#png').click()
    fn=Path(tmp)/'proof.png'
    download.value.save_as(fn)
    assert fn.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n' and fn.stat().st_size>10000
    print('背景6種・透過PNG・倍率・ドラッグ・再生・停止・UI表示切替 OK')
    mode('sheet')
    page.locator('canvas').click(position={'x':20,'y':35})
    assert page.evaluate("lab.s.mode==='face' && lab.s.mood==='normal'")
    mode('field');single('A')
    page.locator('[data-key=layout][data-value=split]').click()
    assert page.input_value('#f-left')=='B' and page.input_value('#f-v')=='A'
    page.select_option('#f-v','B')
    assert page.input_value('#f-left')=='A'
    page.locator('[data-key=layout][data-value=single]').click()
    for w,h in [(1280,720),(1920,1080),(2560,1440),(390,844),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        for m in ['trio','solo','face','sheet','field','dialog','magic']:
            mode(m)
            page.evaluate('lab.paint(true)')
            assert page.evaluate("""()=>document.body.scrollWidth<=innerWidth && lab.panels().every(p=>p.el.width>0&&p.el.height>0)"""),(w,h,m)
        print('7画面の横幅・描画領域',w,h,'OK')
    page.set_viewport_size(dict(width=1280,height=720))
    print(page.evaluate("""()=>{
       const a=Atelier, c=HV.pen.canvas(460,520).getContext('2d',{willReadFrequently:true});
       let cases=0, anchors=0,worst=0;
       lab.render({});
       // 全身、低頭身、会話のいずれも同じ姿勢で異なる10表情になること。
       for(const v of 'BCD')for(let i=0;i<3;i++){
         const seen=new Set();
         for(const m of Object.keys(a.moods)){
           const o=a.frame(i,v,m,'idle',0,true);
           c.clearRect(0,0,460,520);a.actor(c,i,v,o,230,500,480,false,false);
           const data=c.getImageData(0,0,460,290).data;
           let stamp=0,opaque=0;
           for(let k=0;k<data.length;k+=4){
             if(data[k+3]>128)opaque++;
             stamp=Math.imul(stamp,31)+data[k]|0;
           }
           if(opaque<4000) throw Error('空の絵 '+i+v+m);
           seen.add(stamp);cases++;
         }
         if(seen.size!==10)throw Error('表情の重複 '+i+v);
         for(const pose of Object.keys(a.poses))for(let j=0;j<12;j++){
            const o=a.frame(i,v,'normal',pose,j*.3);
            const tip=a.actor(c,i,v,o,230,500,480,!!(j%2));
            if(!tip||!Number.isFinite(tip.x+tip.y)||!c.getTransform().isIdentity)
              throw Error('座標の不整合 '+v+i+pose);
            cases++;
         }
       }
       // 杖の結晶に実際に置いた光と、発射点の変換を別々に取得して照合。
       let crystal;
       const glow=HV.pen.glow;
       try{
         HV.pen.glow=(g,x,y,r,col,alpha)=>{
           if(col==='#affd56'&&x===80&&y===120)crystal=g.getTransform().transformPoint({x,y});
           glow(g,x,y,r,col,alpha);
         };
         for(const v of 'BCD')for(let j=0;j<36;j++){
            crystal=null;
            c.save(); c.translate(6,11);c.scale(.92,.91);c.rotate(.013);
            const tip=a.actor(c,0,v,a.frame(0,v,'normal','cast',j/10),240,502,465,!!(j%2));
            const q=c.getTransform().transformPoint(tip);c.restore();
            if(!crystal)throw Error('結晶が未描画');
            worst=Math.max(worst,Math.hypot(q.x-crystal.x,q.y-crystal.y));anchors++;
         }
       } finally {HV.pen.glow=glow;}
       if(worst>.01)throw Error('杖先にずれ '+worst);
       return {cases, anchors,worst};
    }"""))
    assert page.evaluate('!storageEvents.length')
    page.route('**/reference.png', lambda r:r.abort())
    check_page()
    assert panel()==expected
    page.locator('[data-key=layout][data-value=split]').click()
    page.wait_for_function('lab.ref===-1')
    for v in 'ABC':
        page.evaluate("v=>lab.render({v,mode:'trio',layout:'split',left:'R'})",v)
        assert len(panel())>10000
    page.evaluate("()=>lab.render({v:'D',mode:'solo'})")
    assert len(panel())>10000
    assert page.evaluate('!storageEvents.length')
    assert not errors, errors
    print('原画遮断時 A〜D 描画成功、B 全身 PNG は同一。storage 操作・JS例外とも0')
    browser.close()
