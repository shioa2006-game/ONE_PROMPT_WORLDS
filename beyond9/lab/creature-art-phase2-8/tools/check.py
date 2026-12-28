"""Edge の実画面・作画領域・URL・保存・舞台。file: または --url 公開ディレクトリ。"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GUARD = """
window.access=[];
for (const k of ['localStorage','sessionStorage']){
  const slot=Object.getOwnPropertyDescriptor(window,k);
  Object.defineProperty(window,k,{get(){access.push(k);return slot.get.call(window)}});
}
"""
AUDIT = """()=>{
 const ok=(expr,text)=>{if(!expr)throw Error(text)};
 const {added,data,variants,all,places,fights,categories,measure,render,layout}=Book;
 ok(added.length===24&&new Set(all).size===47&&Object.keys(Atlas.data).length===24,'登録');
 ok(Folio.all.length===23&&categories.combat[1].length===12&&categories.six[1].length===6,'分類');
 const test=document.createElement('canvas');test.width=1500;test.height=1200;
 const c=test.getContext('2d',{willReadFrequently:true}),issues=[];
 let states=0;
 for(const key of [...added,...variants]){
   const d=data[key];
   let prev;
   for(const lod of [2,1,0]){
     c.clearRect(0,0,1500,1200);
     const pins=Atlas.draw(c,d.id,750,1000,d.height,{state:d.state,lod});
     ok(c.getTransform().isIdentity,key+' 筆の復帰');
     ok(pins.eye&&Object.values(pins).every(v=>Number.isFinite(v.x+v.y)),key+' 支点');
     if(prev)ok(JSON.stringify(pins)===prev,key+' 支点ずれ');
     prev=JSON.stringify(pins);
     const a=c.getImageData(0,0,1500,1200).data;
     let top=Infinity,ex=0,bottom=0,n=0;
     for(let i=3;i<a.length;i+=4)if(a[i]>10){
       const x=(i>>2)%1500,y=Math.floor(i/6000);
       n++;ex=Math.max(ex,Math.abs(x-750));top=Math.min(top,y);bottom=Math.max(bottom,y);
     }
     ok(n>1000,key+' 空白');
     if(ex>d.width/2+1||top<999-d.height||bottom>1002)issues.push([key,lod,ex-d.width/2,1000-top-d.height,bottom-1000]);
     states++;
   }
 }
 const s=gallery.state;
 for(const k of [...added,'cat:stone']){
   ok(measure(k).height>30,k+' 本編');
   for(const equal of [true,false])render(test,805,512,{...s,mode:'old',id:k,equal});
 }
 for(const id of all)for(const view of ['face','full'])render(test,420,330,{...s,mode:'one',id,view});
 for(const [group,[,ids]] of Object.entries(categories)){
   for(const dim of [[1060,720],[350,505],[2050,1210]])for(const equal of [true,false]){
     const boxes=layout(...dim,{...s,group,equal});
     ok(boxes.length===ids.length&&boxes.every(b=>b.size>0&&b.left>=0&&b.left+b.wide<dim[0]+1&&b.top>=0&&b.top+b.high<=dim[1]+3),group+'配置 '+dim);
   }
   for(const ink of ['color','gray','shadow'])render(test,1180,705,{...s,group,ink});
 }
 for(const [place,[,party]] of Object.entries(places))for(const size of [100,115,120])for(const shot of fights[place]?['field','battle']:['field']){
   const boxes=render(test,1600,900,{...s,mode:'stage',shot,size,party,place});
   ok(boxes.every(b=>b.left>=0&&b.top>=0&&b.top+b.high<=720&&b.left+b.wide<=1600),place+' '+shot+' '+size);
 }
 render(test,840,732,{...s,mode:'one',id:'libra',names:false,bg:'clear'});
 ok(!c.getImageData(0,0,1,1).data[3],'透過');
 return {states,issues,groups:Object.keys(categories).length,places:Object.keys(places).length,battle:Object.keys(fights).length};
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--url',default=(ROOT/'index.html').as_uri())
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge')
        pg = browser.new_page(viewport={'width':1363,'height':936},accept_downloads=True)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
        pg.add_init_script(GUARD)
        pg.set_default_timeout(60000)
        pg.goto(args.url)
        pg.wait_for_function('window.gallery && gallery.boxes.length===24')
        print(browser.version,args.url)
        # デモは挙動を読み込まない。検査時だけ別ページで本編の登録名とHPを照合する。
        registry=browser.new_page()
        for file in ['lexicon','things','battle','bestiary']:
            registry.add_script_tag(path=str(ROOT.parents[1]/'js'/(file+'.js')))
        names=registry.evaluate("()=>Object.fromEntries(Object.entries({...HV.things,...HV.beasts}).map(([k,d])=>[k,[d.name,d.hp]]))")
        enemies=registry.evaluate("Object.keys(HV.beasts).filter(k=>k!=='axel')")
        registry.close()
        assert sorted(enemies)==sorted(pg.evaluate("Book.categories.combat[1].concat('libra')"))
        for key, pair in pg.evaluate("Object.fromEntries(Book.added.map(k=>[k,[Book.data[k].name,Book.data[k].hp]]))").items():
            assert pair==names[key],(key,pair,names[key])
        assert names['stonecat'][0]=='ネコの石像'

        result = pg.evaluate(AUDIT)
        print(result)
        assert not result['issues'], result
        pg.wait_for_timeout(250)
        draws = pg.evaluate('gallery.draws')
        pg.wait_for_timeout(550)
        assert draws == pg.evaluate('gallery.draws')
        for w,h in [(1363,936),(1920,1080),(2560,1440),(844,390),(390,844)]:
            pg.set_viewport_size(dict(width=w,height=h))
            pg.wait_for_timeout(120)
            assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1 && gallery.boxes.length===24"),w
        pg.set_viewport_size(dict(width=1363,height=936))
        pg.wait_for_timeout(130)
        x,y=pg.evaluate('()=>{const r=page.getBoundingClientRect(),b=gallery.boxes[1];return [r.left+b.left+b.wide/2,r.top+b.top+b.high/2]}')
        pg.mouse.click(x,y)
        assert pg.evaluate("gallery.state.mode==='one'&&gallery.state.id==='hokori'")
        pg.keyboard.press('ArrowRight')
        assert pg.evaluate("gallery.state.id==='shimi'")
        click=lambda val:pg.locator(f'button[data-v="{val}"]').first.click()
        click('old')
        pg.select_option('[data-select=id]', 'cat:stone')
        click('one')
        click('cat:awake')
        click('paw')
        click('clear')
        pg.locator('[data-zoom="1"]').click()
        pg.mouse.move(500,370)
        pg.mouse.down()
        pg.mouse.move(578,321,steps=4)
        pg.mouse.up()
        state=pg.evaluate('gallery.state')
        assert state['id']=='cat:awake' and state['view']=='paw' and state['x']>0
        assert not pg.evaluate('access')
        pg.reload()
        pg.wait_for_function("window.gallery && gallery.draws>0")
        assert state==pg.evaluate("gallery.state")
        with pg.expect_download() as d:
            pg.click('#save')
        assert d.value.path().read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
        click('pick')
        pg.click('#clear')
        for k in ['fin','libra','cat:stone','cat:awake']:
            pg.click(f'[data-pick="{k}"]')
        pg.wait_for_function("gallery.boxes.length===4")
        click('stage')
        click('greenhouse')
        pg.reload()
        pg.wait_for_function("window.gallery && gallery.boxes.length===8")
        click('battle')
        pg.wait_for_function("gallery.boxes.length===9")
        click('ruin2')
        pg.wait_for_function("gallery.boxes.length===4")
        for k in ['0','1','2','gray','shadow','color']:
            pg.locator('[data-key=lod][data-v="'+k+'"]' if k.isdigit() else '#inks [data-v="'+k+'"]').click()
        assert not pg.evaluate('access') and not errors,errors
        if args.url.startswith('https'):
            for f in ('all','giant','stage/ruin2','full/libra'):
                resp=pg.request.get(args.url+'docs/'+f+'.jpg')
                assert resp.ok and resp.body().startswith(b'\xff\xd8'),f
        print('OK responsive ×5, idle, pick, variants, share, drag, PNG, field, battle, storage, console')
        browser.close()


if __name__=='__main__':
    main()
