"""Phase 2.7.2 の描画・操作・保存検査。引数なしは file:、--url は公開ディレクトリ。"""
import argparse
import struct
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARGS = argparse.ArgumentParser()
ARGS.add_argument('--url', default=(ROOT / 'index.html').as_uri())
ARGS.add_argument('--channel', default='msedge')
args = ARGS.parse_args()

# 保存には一切触れず、ページ側からの読み書きが生じたら失敗させる。
GUARD = """
window.access=[];
for(const k of ['localStorage','sessionStorage']){
  const slot=Object.getOwnPropertyDescriptor(window,k);
  Object.defineProperty(window,k,{get(){access.push(k);return slot.get.call(window)}});
}
"""
AUDIT = """()=>{
 const {actor,all,added,chapter,measure,data,layout,places,categories}=Folio;
 function ok(k,id){if(!k)throw Error(id)}
 ok(all.length===23&&chapter.length===20&&added.length===14&&new Set(all).size===23&&!all.includes('student'),'roster');
 ok(Object.keys(categories).length===17,'groups');
 const cv=document.createElement('canvas');cv.width=600;cv.height=600;
 const c=cv.getContext('2d',{willReadFrequently:true});
 for(const id of all){
   const d=data[id];
   let prev;
   for(const lod of [2,1,0])for(const gear of [true,false]){
     c.clearRect(0,0,600,600);
     const a=actor(c,id,300,550,500,{gear,lod});
     ok(Math.abs(a.eyes.y-(550+(d.eye-1004)/2))<1,id+' eyes');
     if(added.includes(id))ok(a.grip&&a.hand,id+' hand');
     if(id==='odile')ok(a.crown,id+' crown');
     if(id==='uncle'){
       ok(Boolean(a.shaft)===gear,'柄と装備');
       if(gear)ok(Math.hypot(a.shaft.x-(300-(196+27*Math.sin(.42))/2),
                            a.shaft.y-(550+(518+27*Math.cos(.42)-1004)/2))<.01,'柄の中心');
     }
     if(id==='nils'){
       ok(Number.isFinite(a.tip.x+a.tip.y)&&a.grip&&a.elbow,'本の支点');
       ok(Boolean(a.support)===gear,'下端の指と装備');
       if(gear)ok(a.support.x===a.grip.x+16&&a.support.y===a.grip.y+38,'本の下端');
     }
     ok(c.getTransform().isIdentity,id+' transform');
     const frame=c.getImageData(0,0,600,600).data;
     let l=600,r=0,t=600,b=0,area=0,delta=0;
     for(let i=3;i<frame.length;i+=4){
       if(frame[i]>50){
         const x=(i>>2)%600,y=Math.floor(i/2400);
         area++;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
       }
       if(!gear&&Math.abs(frame[i-2]-prev[i-2])>15)delta++;
     }
     ok(area>15000&&b>=548&&b<=552&&t>=550+(d.top-1004)*.5-2,id+' ground '+[area,t,b]);
     ok(Math.max(300-l,r-300)<=d.width/4+2,id+' w '+[l,r]);
     if(!gear)ok(delta>15,id+' gear '+lod);
     prev=frame;
   }
 }
 for(const id of added)ok(measure(id).height>90&&measure(id).width>50,id+' old');
 // 実際の柄だけ別色にして、握りの内部では隠れ、外で見えることを確かめる。
 const props={
   uncle:{bar:[22,137],shaft:[-207.010,542.653],axis:[-240.658,618.002],tip:[-174.150,737.661]},
   hanne:{bar:[18,203],shaft:[189.944,544.004],axis:[206.637,570.220],tip:[302.027,720.029]},
   lamper:{bar:[12,545],shaft:[164.946,561.122],axis:[164.946,614.098],tip:[164.946,808.974],light:[222.652,423.006]}
 };
 let grips=0;
 const rr=HV.pen.rr;
 cv.width=900;cv.height=1050;
 for(const [id,spec] of Object.entries(props))for(const lod of [2,1,0])for(const flip of [false,true]){
   const draw=gear=>{
     c.clearRect(0,0,900,1050);
     const pins=actor(c,id,450,1020,1000,{gear,lod,flip});
     ok(c.getTransform().isIdentity,id+' transform after grip');
     return pins;
   };
   const bare=draw(false);
   ok(!bare.shaft&&!bare.axis&&!bare.wrist&&!bare.light&&!bare.tip,id+' 残った道具');
   const p=draw(true);
   for(const name of ['shaft','axis','tip','light'])if(spec[name]){
     const [x,y]=spec[name];
     ok(Math.hypot(p[name].x-450-(flip?-x:x),p[name].y-16-y)<.01,id+name);
   }
   function point(a,b,t){return [Math.floor(a.x+(b.x-a.x)*t),Math.floor(a.y+(b.y-a.y)*t)]}
   const pixels=c.getImageData(0,0,900,1050).data;
   function solid(a,b){
     const length=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y));
     for(let i=0;i<=length;i++){
       const [x,y]=point(a,b,i/length);
       ok(pixels[(900*y+x)*4+3]>245,id+' 隙間 '+[x,y]);
     }
   }
   solid(p.wrist,p.shaft);
   solid(p.shaft,p.axis);
   if(id==='lamper')solid({x:p.shaft.x,y:p.shaft.y-251},p.tip);
   if(id==='hanne')solid(p.axis,p.tip);
   const at=t=>point(p.shaft,p.axis,t);
   const rgb=xy=>c.getImageData(...xy,1,1).data.slice(0,3).join();
   const samples=[at(0),at(id==='lamper'?.74:.79)];
   if(id==='lamper')samples.push(at(-1));
   const original=samples.map(rgb);
   let bars=0;
   try{
     HV.pen.rr=(ctx,x,y,w,h,r,fill,...rest)=>{
       if(ctx===c&&w===spec.bar[0]&&h===spec.bar[1]){fill='#00ffff';bars++}
       rr(ctx,x,y,w,h,r,fill,...rest);
     };
     draw(true);
   }finally{HV.pen.rr=rr}
   ok(bars===1,id+' 柄の本数');
   samples.forEach((xy,i)=>ok((original[i]===rgb(xy))===(i===0),id+' 柄の前後 '+i));
   grips++;
 }
 const set={...gallery.state,mode:'sheet',names:true,line:'fit'};
 let count=0;
 for(const group in categories)for(const view of ['full','upper','face'])for(const equal of [false,true]){
   const opts={...set,group,view,equal},h=660,w=964;
   const boxes=Folio.render(cv,w,h,opts,.52);
   ok(boxes.length===categories[group][1].length,group+' length');
   const anchors={};
   for(const b of boxes){
     ok(b.left>=0&&b.top>=0&&b.left+b.wide<=w+.01&&b.top+b.high<=h+2&&b.size>0,group+' '+b.id);
     const k=view==='full'?b.y:b.y+(data[b.id].eye-1004)*b.size;
     anchors[b.top]??=k;ok(Math.abs(anchors[b.top]-k)<.01,group+' alignment');
   }
   count++;
 }
 for(const id of all)for(const view of ['full','upper','face'])for(const gear of [true,false])
   Folio.render(cv,412,540,{...set,id,view,gear,mode:'one'},.7);
 for(const id of added)for(const equal of [true,false])
   Folio.render(cv,800,640,{...set,mode:'old',id,equal},.6);
 for(const place in places)for(const k of [100,115,120,0])
   Folio.render(cv,960,540,{...set,mode:'stage',shot:k?'field':'talk',size:k||115,place,party:places[place][1]},.6);
 const samples=[];
 for(let i=0;i<13;i++){
   const t=performance.now();Folio.render(cv,984,705,set,1.5);
   samples.push(+(performance.now()-t).toFixed(2));
 }
 return {grips,group:count,people:all.length,stage:Object.keys(places).length,draw_ms:samples};
}"""


def run(pg):
    def wait():
        pg.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')

    def click(k,v):
        pg.locator(('nav ' if k=='mode' else '')+f'button[data-key="{k}"][data-v="{v}"]').click()
        wait()

    pg.goto(args.url, wait_until='load', timeout=90000)
    pg.wait_for_function('window.gallery && gallery.boxes.length===23')
    assert pg.title().endswith('2.7.2')
    print('audit',pg.evaluate(AUDIT))
    count=pg.evaluate('gallery.draws')
    pg.wait_for_timeout(1200)
    assert count==pg.evaluate('gallery.draws'), 'unnecessary render'
    for w,h in [(1363,936),(1920,1080),(2560,1440),(844,390),(390,844)]:
        pg.set_viewport_size(dict(width=w,height=h))
        wait()
        print(w,h,pg.evaluate('[page.width,page.height,document.body.scrollWidth]'))
        assert pg.evaluate('document.body.scrollWidth<=innerWidth && gallery.boxes.length===23')
        click('line','large')
        assert pg.evaluate("page.clientHeight>=document.getElementById('scroll').clientHeight")
        click('line','strip')
        assert pg.evaluate("page.clientWidth>document.getElementById('scroll').clientWidth")
        click('line','fit')
    pg.set_viewport_size(dict(width=1363,height=936))
    click('group','tools')
    assert 'group=tools' in pg.url
    pg.reload()
    pg.wait_for_function("gallery.boxes.map(b=>b.id).join()==='fin,lotta,uncle,hanne,lamper'")
    click('group','family')
    x,y=pg.evaluate("""()=>{const r=page.getBoundingClientRect(),b=gallery.boxes[2];return [r.left+b.x,r.top+b.y-85]}""")
    pg.mouse.click(x,y)
    wait()
    assert pg.evaluate("gallery.state.id==='tilda'&&gallery.state.mode==='one'")
    pg.keyboard.press('ArrowRight')
    assert pg.evaluate("gallery.state.id==='inga'")
    pg.keyboard.press('ArrowLeft')
    click('view','face')
    pg.locator('[data-zoom="1"]').click()
    pg.mouse.move(560,450)
    pg.mouse.down()
    pg.mouse.move(605,480,steps=4)
    pg.mouse.up()
    assert pg.evaluate("gallery.state.x>0&&gallery.state.y>0")
    pg.locator('[data-zoom="0"]').click()
    click('mode','old')
    assert pg.evaluate("gallery.boxes.length===2&&gallery.state.equal")
    click('equal','false')
    pg.locator('select[data-select=id]').select_option('hegel')
    pg.reload()
    pg.wait_for_function("gallery.boxes.length===2&&gallery.state.id==='hegel'&&!gallery.state.equal")
    click('mode','pick')
    pg.locator('#clear').click()
    for name in ['mogo','fin','borg']:
        pg.locator(f'[data-pick={name}]').click()
    click('view','face')
    click('ink','gray')
    click('ink','shadow')
    pg.locator('[data-pref=gear]').uncheck()
    pg.locator('[data-pref=names]').uncheck()
    click('bg','clear')
    assert pg.evaluate("page.getContext('2d').getImageData(0,0,1,1).data[3]===0")
    def download():
        with pg.expect_download() as dl:
            pg.locator('#save').click()
        with dl.value.path().open('rb') as handle:
            buf=handle.read(26)
        assert buf[:8]==bytes.fromhex('89504e470d0a1a0a') and buf[25]==6
        print('png',dl.value.suggested_filename, struct.unpack('>II',buf[16:24]))
    download()
    pg.reload()
    pg.wait_for_function("gallery.state.ids.join()==='mogo,fin,borg'&&!gallery.state.gear&&gallery.state.bg==='clear'")
    click('ink','color')
    click('mode','one')
    download()
    click('view','full')
    download()
    click('mode','sheet')
    click('group','all')
    download()
    click('mode','stage')
    click('place','library')
    click('size','120')
    click('shot','talk')
    pg.locator('[data-select=party0]').select_option('odile')
    pg.locator('#hide').click()
    pg.keyboard.press('Escape')
    wait()
    assert pg.evaluate("gallery.boxes.length===2&&gallery.boxes[0].id==='odile'&&!document.body.classList.contains('focus')")
    # 明示された左席は保存する。推薦・入れ替えでも3人目の名簿を保つ。
    click('place','library')
    assert pg.evaluate("gallery.state.party.join()==='fin,hegel,nils'")
    pg.locator('[data-select=party0]').select_option('hegel')
    pg.reload()
    pg.wait_for_function("gallery.boxes.length===2&&gallery.boxes[0].id==='hegel'")
    assert pg.locator('#swap').text_content()=='司書を右に配置'
    pg.locator('#swap').click()
    wait()
    assert pg.evaluate("gallery.state.party.join()==='fin,hegel,nils'&&gallery.boxes[1].id==='hegel'")
    pg.locator('#swap').click()
    click('shot','field')
    pg.locator('#less').click()
    pg.locator('#less').click()
    click('shot','talk')
    assert pg.evaluate("gallery.state.party.join()==='fin,hegel'")
    click('place','town')
    pg.locator('[data-select=party0]').select_option('hegel')
    pg.locator('[data-select=party1]').select_option('mogo')
    pg.locator('#swap').click()
    wait()
    assert pg.evaluate("gallery.state.party.slice(0,2).join()==='mogo,hegel'")
    click('shot','field')
    click('size','115')
    assert pg.evaluate("gallery.state.size===115&&gallery.boxes.length===6")
    assert not pg.evaluate('access')
    print('UI, URL, PNG, storage, idle OK')

with sync_playwright() as pw:
    b=pw.chromium.launch(channel=args.channel)
    pg=b.new_page(viewport=dict(width=1363,height=936),accept_downloads=True)
    pg.set_default_timeout(40000)
    errors=[]
    pg.on('pageerror',lambda e: errors.append(str(e)))
    pg.on('response',lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    pg.on('requestfailed',lambda r: errors.append((r.failure,r.url)))
    pg.add_init_script(GUARD)
    print(args.url,b.version)
    run(pg)
    assert not errors, errors
    b.close()
    print('PASS')
