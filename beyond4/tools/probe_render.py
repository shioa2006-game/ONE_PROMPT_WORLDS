"""Beyond の設計検討用の描画計測。内部状態を読む。ゲーム本体は変更しない。
python tools/probe_render.py で、地形画の生成時間と大きさ、建築模型の生成時間、縮尺ごとの描画時間を出す。"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    page.goto((root / 'index.html').as_uri())
    page.wait_for_selector('[data-act=start]', timeout=20000)
    result = page.evaluate("""()=>{
      const out={chrome:navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0],ratio:devicePixelRatio};
      // 地形画：章ごとに全面を一枚で描く現行方式
      out.paint=[1,2].map(chapter=>{
        const f=new Field(chapter),t=performance.now(),c=Geo.paint(f,32),ms=performance.now()-t;
        return {chapter,tiles:f.w*f.h,px:c.width+'x'+c.height,megapixel:+(c.width*c.height/1e6).toFixed(1),
          rgbaMB:Math.round(c.width*c.height*4/1048576),ms:Math.round(ms),msPerKiloTile:+(ms/(f.w*f.h)*1000).toFixed(1)};
      });
      // 建築模型：様式と種類ごとの断面生成と、一角度ぶんの投影
      const scratch=document.createElement('canvas').getContext('2d');
      out.models=[];
      for(const culture of ['jp','cn','kr','mn','ry','vn'])for(const kind of ['castle','farm','market','barracks','port','house']){
        const t=performance.now();Mini.draw(scratch,kind,culture,0,0,80,.1);const first=performance.now()-t;
        const u=performance.now();Mini.draw(scratch,kind,culture,0,0,80,.2);const turn=performance.now()-u;
        const v=performance.now();Mini.draw(scratch,kind,culture,0,0,80,.2);const again=performance.now()-v;
        out.models.push({id:kind+'/'+culture,firstMs:+first.toFixed(1),newAngleMs:+turn.toFixed(2),cachedMs:+again.toFixed(3)});
      }
      // 東アジアに全勢力の施設と軍を置いた負荷状態で、縮尺ごとの描画時間（回転あり＝投影像を作り直す、回転なし＝再利用）
      g=new Reign(null,new Reign());map.use(g);ui.title=false;select(g.town(0).key);
      for(const h of new Set(g.s.owners))for(const i of g.cities(h)){
        for(const kind of ['market','barracks','farm']){const t=g.sites(i,kind)[0];if(t)g.s.plots[t.key]=kind}
        const t=g.town(i).around.find(t=>t.town==null);
        g.s.armies.push({id:g.s.next++,k:t.key,h,n:85,route:[],base:i});
      }
      out.scene={plots:Object.keys(g.s.plots).length,armies:g.s.armies.length,towns:g.f.towns.length};
      out.draw=[];
      for(const z of [6,9,16,28,52,104]){
        map.x=g.f.w/2;map.y=g.f.h/2;map.z=z;map.angle=0;map.draw(ui,performance.now());
        const run=rotate=>{
          const times=[];
          for(let i=1;i<=24;i++){
            if(rotate)map.angle=i*.058;
            const t=performance.now();map.draw(ui,t);map.c.getImageData(0,0,1,1);times.push(performance.now()-t);
          }
          times.sort((a,b)=>a-b);return +times[12].toFixed(1);
        };
        out.draw.push({pxPerTile:z,tilesAcross:Math.round(innerWidth/z),still:run(false),rotating:run(true)});
      }
      return out;
    }""")
    print(json.dumps(result, ensure_ascii=False, indent=1))
    browser.close()
