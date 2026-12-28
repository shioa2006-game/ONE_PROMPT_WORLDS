"""人物画研究室 Phase 2.6 の回帰試験。python -B tools/check.py [--url 公開ページのURL]"""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SIZES = [(1280, 720), (1366, 768), (1920, 1080), (2560, 1440), (844, 390), (390, 844)]
TABS = ['group', 'one', 'faces', 'sheet', 'dialog', 'field', 'show', 'bench']

# 同じ入力に戻せるメモリー上の Canvas で、表情は頭部、装備は全身の描き分けを調べる。
ACTORS = """() => {
  const C=Cast, ids=C.groups.new, c=HV.pen.canvas(540,672).getContext('2d',{willReadFrequently:true});
  const check=(ok,why)=>{if(!ok)throw Error(why);};
  const count={faces:0,gearPairs:0,motions:0,maxMirrorError:0,maxLodError:0};
  const poses=Object.keys(C.poses), moods=Object.keys(C.moods);
  check(ids.length===6 && poses.length===10 && moods.length===11,'人数または表情・動作数');
  function stamp(id,lod,mood,gear,face){
    c.clearRect(0,0,540,672);
    C.actor(c,id,270,650,610,{t:0,lod,mood,still:true,gear,shadow:false});
    const pixels=new Uint32Array(c.getImageData(0,0,540,face?208:672).data.buffer);
    let opaque=0,n=0;
    for(const rgba of pixels){
      if((rgba>>>24)>127)opaque++;
      n=(Math.imul(31,n)+rgba)|0;
    }
    check(opaque>3000,id+' 面積不足');
    return n;
  }
  for(const id of ids) for(const lod of [2,1,0]){
    const seen=new Map();
    for(const mood of moods){
      const v=stamp(id,lod,mood,true,true);
      check(!seen.has(v),[id,lod,mood,seen.get(v),'表情重複'].join(' '));
      seen.set(v,mood);count.faces++;
    }
    check(stamp(id,lod,'normal',true,false)!==stamp(id,lod,'normal',false,false),id+' 装備差なし');
    count.gearPairs++;
  }

  // 支点の演算は描画と同じコードを通し、描画先は切り詰める。非単位変換・反転・描画品質も組み合わせる。
  c.save();c.beginPath();c.rect(0,0,1,1);c.clip();
  c.translate(7,12);c.rotate(.023);c.scale(.91,.93);
  c.lineWidth=3.37;c.fillStyle='#ab7210';c.globalAlpha=.86;
  const state=()=>JSON.stringify([Array.from(c.getTransform().toFloat64Array()),c.globalAlpha,
    c.globalCompositeOperation,c.fillStyle,c.strokeStyle,c.lineWidth,c.lineJoin,c.lineCap,c.font,c.filter]);
  const initial=state();
  for(const id of ids) for(const pose of poses) for(const gear of [true,false]){
    for(const t of [0,.75,1.8,2.45,3.31]){
      let front;
      for(const flip of [false,true]){
        let high;
        for(const lod of [2,1,0]){
          const p=C.actor(c,id,270,650,610,{t,gear,pose,flip,lod,turn:.66});
          const key=[id,pose,t,gear,flip,lod].join(' ');
          check(state()===initial,key+' Canvas状態');
          check(p.foot && p.eyes && p.tip,key+' 足・目・発射点');
          if(!front)front=p;
          if(!high)high=p;
          check(Object.keys(p).sort().join()===Object.keys(front).sort().join(),key+' 支点数');
          for(const [name,{x,y}] of Object.entries(p)){
            check(Number.isFinite(x)&&Number.isFinite(y),key+' '+name);
            count.maxLodError=Math.max(count.maxLodError,Math.hypot(x-high[name].x,y-high[name].y));
            const mirrorX=flip?540-front[name].x:front[name].x;
            count.maxMirrorError=Math.max(count.maxMirrorError,Math.hypot(x-mirrorX,y-front[name].y));
          }
          count.motions++;
        }
      }
    }
  }
  c.restore();
  check(count.maxLodError<.01 && count.maxMirrorError<.01,JSON.stringify(count));
  return count;
}"""

WATCH = """window.storageEvents=[];
for(const name of ['getItem','setItem','removeItem','clear','key']){
  const fn=Storage.prototype[name];
  Storage.prototype[name]=function(...args){storageEvents.push(name);return fn.apply(this,args);};
}"""

# 表示面を縮小して、単色・未描画・横方向のはみ出しを検知する。
PANEL = """() => {
  lab.paint();
  const cv=document.getElementById('picture');
  if(document.documentElement.scrollWidth>innerWidth+1)return '横幅超過';
  if(!cv.width||!cv.height||!cv.clientWidth||!cv.clientHeight)return '寸法不足';
  const g=HV.pen.canvas(120,84).getContext('2d',{willReadFrequently:true});
  g.drawImage(cv,0,0,120,84);
  const colors=new Set(new Uint32Array(g.getImageData(0,0,120,84).data.buffer));
  return colors.size<20?'色数不足 '+colors.size:'OK';
}"""

# 話者と聞き手が別の人物で、発話が終わると双方の口が閉じることを入力側で確認。
DIALOG = """() => {
  const {s,paint}=lab, scene=Cast.lines[s.pair], [side,mood,reaction]=scene[4][s.line];
  const actor=Cast.actor, logs=[];
  let speech=false;
  try{
    Cast.actor=(c,id,x,y,h,a)=>{
      logs.push([id,a.mood,a.talk,a.look]);
      return actor(c,id,x,y,h,a);
    };
    for(const t of [.15,.36,.59,3.2]){
      s.t=t;logs.length=0;paint();
      if(logs.length!==2)throw Error('会話人数');
      const [listener,speaker]=logs;
      if(speaker[0]!==scene[side]||listener[0]!==scene[1-side]||speaker[1]!==mood||listener[1]!==reaction
         ||listener[2]!==0||speaker[3]*listener[3]>=0)throw Error('会話 '+JSON.stringify(logs));
      if(t<3)speech ||= speaker[2]>0;
      else if(speaker[2]!==0)throw Error('発話終了');
    }
  }finally{Cast.actor=actor;}
  return speech;
}"""


def exercise(page, url, tmp):
    errors, images = [], []
    page.set_default_timeout(15000)
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('requestfailed', lambda req: errors.append(f'{req.failure} {req.url}'))
    page.on('response', lambda res: errors.append(f'{res.status} {res.url}') if res.status >= 400 else None)
    page.on('request', lambda req: images.append(req.url) if req.resource_type == 'image' else None)
    page.add_init_script(WATCH)
    res = page.goto(url, wait_until='load', timeout=60000)
    assert res is None or res.ok, url
    assert not errors, errors
    page.wait_for_function('!!window.lab')
    page.evaluate('lab.render()')
    assert page.evaluate('document.querySelector(".brand img").naturalWidth>0 && !HV.save && !HV.load && !HV.begin')
    assert page.evaluate("lab.s.roster.length===9 && lab.projection.hit.length===9")
    print('起動 OK', url)
    print('表情、装備、動作、支点', page.evaluate(ACTORS))

    def press(key, value):
        page.locator(f'button[data-key="{key}"][data-value="{value}"]').click()

    def check(label):
        result = page.evaluate(PANEL)
        assert result == 'OK', (label, result)
        assert not errors, errors

    def seek(value, selector='#time'):
        page.locator(selector).evaluate("""(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));}""", value)

    def point(key, value):
        return page.evaluate("""([key,value])=>{
          lab.paint();
          const {hit,k,ox,oy}=lab.projection;
          const p=hit.find(r=>r[key]===value);
          return {x:ox+k*(p.x+p.w/2),y:oy+k*(p.y+p.h/2)};
        }""", [key, value])

    canvas = page.locator('#picture')
    for group in ['students','teachers','adults','new','party','all']:
        press('group', group)
        check(group)
        assert page.evaluate("key=>lab.projection.hit.map(x=>x.id).join()===Cast.groups[key].join()", group)
    press('roster','student')
    press('roster','fin')
    press('align','!')
    press('names','!')
    assert page.evaluate("lab.s.align && !lab.s.names && lab.s.roster.includes('student') && !lab.s.roster.includes('fin')")
    press('group','all')
    press('mode','faces')
    page.select_option('#f-mood','unique')
    for view in ['gray','shadow','color']:
        press('view', view)
        check(view)
    canvas.click(position=point('id','brun'))
    assert page.evaluate("lab.s.mode==='one' && lab.s.id==='brun'")
    page.select_option('#f-id','mirea')
    for trim in ['face','upper','full']:
        press('trim', trim)
        check(trim)
    press('gear','!')
    press('flip','!')
    page.select_option('#f-turn','-1')
    page.select_option('#f-pose','unique')
    page.select_option('#f-mood','think')
    page.select_option('#speed','.25')
    page.locator('#rewind').click()
    assert page.evaluate("!lab.s.gear && lab.s.flip && lab.s.turn===-1 && lab.s.t===0")
    page.locator('#play').click()
    page.wait_for_function('lab.s.t>.05')
    page.locator('#play').click()
    t = page.evaluate('lab.s.t')
    page.wait_for_timeout(140)
    assert page.evaluate('lab.s.t') == t
    seek(2450)
    assert page.evaluate('lab.s.t===2.45')
    page.locator('#plus').click()
    assert page.evaluate('lab.s.z>1')
    page.locator('#fit').click()
    assert page.evaluate('lab.s.z===1')
    page.locator('#hide').click()
    assert page.locator('header').is_hidden()
    page.locator('#show').click()
    assert page.locator('header').is_visible()
    page.select_option('#f-bg','alpha')
    check('透過')
    assert canvas.evaluate("el=>el.getContext('2d').getImageData(0,0,1,1).data[3]===0")
    with page.expect_download() as download:
        page.locator('#png').click()
    fn = Path(tmp)/'sample.png'
    download.value.save_as(fn)
    assert fn.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n' and fn.stat().st_size>10000
    page.locator('#reset').click()
    press('mode','sheet')
    page.select_option('#f-id','axel')
    canvas.click(position=point('mood','angry'))
    assert page.evaluate("lab.s.mode==='one' && lab.s.trim==='face' && lab.s.mood==='angry' && lab.s.id==='axel'")
    print('集合・選択・白黒・影絵・切り抜き・反転・装備・向き・再生・時刻・倍率・UI・透過 PNG・表情拡大 OK')

    for w,h in SIZES:
        page.set_viewport_size({'width':w,'height':h})
        for mode in TABS:
            press('mode', mode)
            assert page.evaluate('lab.s.mode') == mode
            check((mode,w,h))
        print(f'{len(TABS)}画面 横幅と描画 {w}×{h} OK')
    page.set_viewport_size({'width':1280,'height':720})
    press('mode','dialog')
    speeches = 0
    for pair in range(7):
        page.select_option('#f-pair',str(pair))
        count = page.evaluate("Cast.lines[lab.s.pair][4].length")
        for line in range(count):
            if line:
                press('line',1)
            seek(150)
            assert page.evaluate('[lab.s.pair,lab.s.line]') == [pair,line]
            assert page.evaluate(DIALOG), ('発話',pair,line)
            check(('会話',pair,line))
            speeches += 1
    canvas.click()
    assert page.evaluate('lab.s.line===0')
    print(f'会話7組 {speeches}台詞・発話と聞き手の反応・台詞送り OK')

    press('mode','field')
    assert page.evaluate("lab.s.size===115")
    for place in ['court','class','library','town','forest']:
        page.select_option('#f-place',place)
        for size in [100,105,110,115,120]:
            press('size',size)
            check((place,size))
            assert page.evaluate("lab.projection.hit.length===10 && lab.projection.hit.find(p=>p.id==='fin').h===238*lab.s.size/100")
    for n in [3,9,6]:
        page.select_option('#f-people',str(n))
        check(n)
        assert page.evaluate("lab.projection.hit.length") == n+4
    canvas.click(position=point('id','obj0'))
    assert page.evaluate("lab.s.focus==='obj0'")
    pt = point('id','lotta')
    box = canvas.bounding_box()
    page.mouse.move(box['x']+pt['x'],box['y']+pt['y'])
    page.mouse.down()
    page.mouse.move(box['x']+pt['x']+28,box['y']+pt['y']+18)
    page.mouse.up()
    assert page.evaluate("lab.s.selected==='lotta' && lab.s.positions.lotta.x>299")
    seek(90,'input[data-key=space]')
    seek(380,'input[data-key=posX]')
    seek(550,'input[data-key=posY]')
    assert page.evaluate("lab.s.space===90 && lab.s.positions.lotta.x===380 && lab.s.positions.lotta.y===550")
    press('home',1)
    assert page.evaluate('lab.s.space===105 && !Object.keys(lab.s.positions).length')
    print('探索5か所×5倍率、3・6・9人、対象選択、ドラッグ、間隔、前後、配置復元 OK')

    press('mode','show')
    for show in range(4):
        page.select_option('#f-show',str(show))
        for t in [0,1600,2250,3100,3940]+([4200,5600,6100,6800,7850] if show==2 else []):
            seek(t)
            assert page.evaluate('lab.s.t')==t/1000
            check(('実演',show,t))
    print('授業・実技・決闘・花の教室 25時点 OK')
    press('mode','bench')
    page.select_option('#f-res','844×390')
    page.select_option('#f-n','12')
    for task in ['idle','mix','dialog','field','magic','duel','static']:
        page.select_option('#f-task',task)
        check(task)
    press('again',1)
    page.wait_for_function("document.getElementById('stats').textContent.includes('fps')")
    assert page.evaluate("lab.s.n===12 && Cast.stats().hits>0 && document.getElementById('picture').width===844")
    print('計測7条件の描画、12人静止の再利用・fps表示 OK')
    assert not errors, errors
    assert page.evaluate('storageEvents.length===0'), page.evaluate('storageEvents')
    assert all(im.endswith('crest.svg') for im in images), images
    print('Storageメソッド操作・JS例外・読込エラー・紋章以外の画像要求なし')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--url',default=(ROOT/'index.html').as_uri())
    args = parser.parse_args()
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        browser = pw.chromium.launch(channel='msedge')
        print('Edge', browser.version)
        exercise(browser.new_page(viewport={'width':1280,'height':720}),args.url,tmp)
        browser.close()
