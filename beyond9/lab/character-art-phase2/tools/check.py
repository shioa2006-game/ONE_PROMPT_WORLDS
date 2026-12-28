"""Phase 2 のブラウザ試験。python -B tools/check.py [--url 公開ページのURL]"""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SIZES = [(1280, 720), (1366, 768), (1920, 1080), (2560, 1440), (844, 390), (390, 844)]
TABS = ['trio', 'solo', 'face', 'sheet', 'field', 'dialog', 'magic', 'battle', 'bench']

# 比較原画にはアクセスしない。検査用 Canvas へ独立して描き、異なる表情と装備が同じ絵にならないか調べる。
ACTOR_TEST = r"""() => {
  const U = Uniform, P = HV.pen, c = P.canvas(520, 702).getContext('2d', {willReadFrequently:true});
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const count = {moods:0, gear:0, motion:0, tips:0, maxLodError:0, maxTipError:0};
  const anchors = ['eyes','foot','grip','hand','elbow','elbow2','tip'];
  const distance = (p,q) => Math.hypot(p.x-q.x,p.y-q.y);
  function draw(i,opts,flip=false) {
    const p = U.actor(c,i,'D',opts,260,669,630,flip);
    for (const name of anchors) {
      const a=p[name];
      assert(a && Number.isFinite(a.x) && Number.isFinite(a.y), '支点 '+name+' '+i+' '+JSON.stringify(opts));
    }
    return p;
  }
  function pixels(i,opts,head=false) {
    c.clearRect(0,0,c.canvas.width,c.canvas.height);
    draw(i,{t:0,still:true,shadow:false,...opts});
    const data=c.getImageData(0,0,520,head?230:702).data;
    let opaque=0, mark=0;
    for (let k=0;k<data.length;k+=4) {
      opaque+=data[k+3]>128;
      mark=Math.imul(mark,31)+(data[k]|data[k+1]<<8|data[k+2]<<16|data[k+3]<<24)|0;
    }
    assert(opaque>4000,'描画面積不足 '+i);
    return mark;
  }
  const moods=Object.keys(U.moods);
  assert(moods.length===18,'表情数');
  for (const i of [0,1,2]) for (const lod of [2,1,0]) {
    const seen=new Map();
    for (const mood of moods) {
      const stamp=pixels(i,{mood,lod},true);
      assert(!seen.has(stamp),'表情重複 '+i+' LOD'+lod+' '+mood+' '+seen.get(stamp));
      seen.set(stamp,mood);
      count.moods++;
    }
  }
  assert(pixels(3,{})!==pixels(0,{}),'一般生徒がフィンと同じ');
  // 一か所ずつ変更して、静止時にも見分けられるか検査。自動開閉と明示した閉状態は同じなので片方だけ。
  for (const [i,key,values] of [
    [0,'staff',['none','crystal','mebae','kashi','hiuchi','kazakiri','inazuma']],
    [0,'robe',['seifuku','tabi','koke']], [0,'bag',[true,false]],
    [1,'hat',[true,false]], [1,'hammer',[true,false]], [2,'book',['none','open','closed']]
  ]) {
    const seen=new Set(values.map(v=>pixels(i,{gear:{[key]:v}})));
    assert(seen.size===values.length,'装備差分 '+key+' '+seen.size);
    count.gear+=values.length;
  }
  c.translate(7,12);c.rotate(.023);c.scale(.91,.93);
  c.lineWidth=3.37;c.fillStyle='#ab7210';c.globalAlpha=.86;
  const state=()=>JSON.stringify([Array.from(c.getTransform().toFloat64Array()), c.globalAlpha,
    c.globalCompositeOperation,c.fillStyle,c.strokeStyle,c.lineWidth,c.lineJoin,c.lineCap,c.font]);
  const initial=state();
  // 静止点だけでなく各周期の中間でも、三つの品質の支点を比較する。
  for (const i of [0,1,2,3]) for (const pose of Object.keys(U.poses)) for (const flip of [false,true]) {
    for (const t of [0,.47,1.07,1.68,2.2,2.54,3.19,3.89]) {
      let high;
      for (const lod of [2,1,0]) {
        const p=draw(i,{t,pose,lod,turn:flip?-.6:.6},flip);
        assert(initial===state(),'描画状態が戻らない '+i+' '+pose);
        if (!high) high=p;
        for (const k of anchors) count.maxLodError=Math.max(count.maxLodError,distance(high[k],p[k]));
        count.motion++;
      }
    }
  }
  assert(count.maxLodError<.01,'LODごとの支点のずれ '+count.maxLodError);
  // P.glow が drawImage で実際に配置する発光の中心を、呼び出し側で返された tip と別経路で取得する。
  const drawImage=c.drawImage;
  let flash;
  c.drawImage=function(image,x,y,w,h) {
    if (w===102 && h===102) flash=c.getTransform().transformPoint({x:x+w/2,y:y+h/2});
    return drawImage.apply(this,arguments);
  };
  try {
    for (const staff of ['crystal','mebae','kashi','hiuchi','kazakiri','inazuma']) {
      for (const lod of [0,1,2]) for (const flip of [false,true]) for(const t of [.89,1.54,2,2.19,2.64,3.44]) {
        flash=null;
        const {tip}=draw(0,{t,pose:'cast',lod,gear:{staff}},flip);
        assert(flash,'杖先の発光がない '+staff+' '+t);
        const expected=c.getTransform().transformPoint(tip);
        count.maxTipError=Math.max(count.maxTipError,distance(expected,flash));
        count.tips++;
      }
    }
  } finally { c.drawImage=drawImage; }
  assert(count.maxTipError<.01,'発射点と発光位置のずれ '+count.maxTipError);
  return count;
}"""

WATCH_STORAGE = """window.storageEvents=[];
for (const name of ['getItem','setItem','removeItem','clear']) {
  const fn=Storage.prototype[name];
  Storage.prototype[name]=function(...args){storageEvents.push(name);return fn.apply(this,args);};
}"""

# 比較ペインを縮小して標本を取り、空の Canvas や単色だけの画面を検知する。
CHECK_PANELS = """() => {
  if (document.documentElement.scrollWidth>innerWidth) return '横幅超過 '+document.documentElement.scrollWidth;
  const list=lab.panels();
  if (!list.length) return '空';
  const g=HV.pen.canvas(100,72).getContext('2d',{willReadFrequently:true});
  for (const {el,v} of list) {
    if (!el.width || !el.height || !el.clientWidth || !el.clientHeight) return '寸法不足';
    // 参考原画はロードイベントと寸法だけを確認し、画素の読み出しは行わない。
    if (v==='R') continue;
    g.clearRect(0,0,100,72);
    g.drawImage(el,0,0,100,72);
    const colors=new Set(new Uint32Array(g.getImageData(0,0,100,72).data.buffer));
    if (colors.size<20) return '描画不足 '+colors.size;
  }
  return 'OK';
}"""


def exercise(page, url, tmp):
    errors, requests = [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('request', lambda req: requests.append(req.url))
    page.on('response', lambda res: errors.append(f'{res.status} {res.url}') if res.status >= 400 else None)
    page.add_init_script(WATCH_STORAGE)
    page.set_default_timeout(20000)

    def start():
        response = page.goto(url, wait_until='load', timeout=60000)
        assert response is None or response.ok, url
        page.wait_for_function('!!window.lab')
        page.evaluate("lab.render({})")
        assert page.locator('header').is_visible()
        assert page.evaluate("document.querySelector('.brand img').naturalWidth>0")
        assert page.evaluate('!HV.save && !HV.load && !HV.begin && !storageEvents.length')
        assert page.evaluate(CHECK_PANELS) == 'OK'

    def press(key, value):
        page.locator(f'button[data-key="{key}"][data-value="{value}"]').click()

    def png():
        return page.evaluate('()=>{lab.paint();return lab.panels().at(-1).el.toDataURL()}')

    # 表示面の描画では、同一の絵でもごく少数の色成分が 1 変動し得る。
    # 画面そのものと、同じ人物関数を固定寸法の読出し用 Canvas に描いた結果の両方を見る。
    def code_png():
        return page.evaluate('''() => {
          const cv=HV.pen.canvas(1536,1024);
          const c=cv.getContext('2d',{willReadFrequently:true});
          for (const i of [0,1,2]) {
            Uniform.actor(c,i,'D',lab.s,Uniform.bodies[i].x,1004,1000);
          }
          return cv.toDataURL();
        }''')

    def compare_default():
        assert code_png() == expected_code, '固定条件の制服版PNGに差'
        diff = page.evaluate('''async before => {
          const image=new Image();
          image.src=before;
          await image.decode();
          lab.paint();
          const {el,c,v}=lab.panels()[0], {width:w,height:h}=el;
          if (v!=='D'||image.width!==w||image.height!==h) throw Error('制服版の画面寸法に差');
          const ref=HV.pen.canvas(w,h).getContext('2d',{willReadFrequently:true});
          ref.drawImage(image,0,0);
          const a=ref.getImageData(0,0,w,h).data, b=c.getImageData(0,0,w,h).data;
          let changed=0, max=0;
          for (let j=0;j<a.length;j++) if (a[j]!==b[j]) {
            changed++;
            max=Math.max(max,Math.abs(a[j]-b[j]));
          }
          return {changed, total:a.length, max};
        }''', expected)
        print('表示面の色成分差', diff)
        assert diff['max'] <= 2 and diff['changed'] <= diff['total'] * 0.0001, diff

    def check(label):
        page.evaluate('lab.paint()')
        result = page.evaluate(CHECK_PANELS)
        assert result == 'OK', (label, result)

    start()
    assert not any('reference.png' in req for req in requests)
    expected = png()
    expected_code = code_png()
    print('起動・セーブ機能の分離 OK', url)
    print('人物の画像差分、支点、発光', page.evaluate(ACTOR_TEST))

    press('layout', 'split')
    page.wait_for_function('lab.ref===1')
    assert page.locator('#panes canvas').count() == 2
    check('原画比較')
    press('layout', 'grid')
    assert page.evaluate("lab.panels().map(p=>p.v).join('')") == 'ABCD'
    check('歴代版')
    press('layout', 'lod')
    assert page.evaluate('lab.panels().map(p=>p.lod)') == [2, 1, 0]
    check('描画品質')
    press('layout', 'single')
    press('v', 'D')
    press('flip', '!')
    assert page.evaluate('lab.s.flip')
    press('flip', '!')
    press('align', '!')
    assert page.evaluate('lab.s.align')
    page.locator('#plus').click()
    assert page.evaluate('lab.s.zoom>1')
    box = page.locator('#panes canvas').bounding_box()
    page.mouse.move(box['x']+120, box['y']+120)
    page.mouse.down()
    page.mouse.move(box['x']+190, box['y']+130)
    page.mouse.up()
    assert page.evaluate('lab.s.dx>0')
    page.locator('#fit').click()
    assert page.evaluate('lab.s.dx===0 && lab.s.zoom===1')
    page.locator('#hide').click()
    assert page.locator('header').is_hidden()
    page.locator('#show').click()
    assert page.locator('header').is_visible()

    page.locator('#gear summary').click()
    page.select_option('#f-staff', 'kashi')
    page.select_option('#f-robe', 'tabi')
    for key in ['hat','hammer','bag']:
        press(key, '!')
    page.select_option('#f-book', 'open')
    assert page.evaluate("""()=>{const g=lab.s.gear;
        return g.staff==='kashi' && g.robe==='tabi' && !g.hat && !g.hammer && !g.bag && g.book==='open';}""")
    check('装備変更')
    page.evaluate('lab.render({mode:"solo",id:1})')
    page.select_option('#f-mood', 'cry')
    page.select_option('#f-pose', 'cast')
    page.locator('#rewind').click()
    page.select_option('#rate', '0.25')
    assert page.evaluate('Number(lab.s.speed)===.25')
    page.locator('#loop').click()
    assert not page.evaluate('lab.s.loop')
    page.locator('#play').click()
    page.wait_for_function('lab.s.t>.05')
    page.locator('#play').click()
    t = page.evaluate('lab.s.t')
    page.wait_for_timeout(140)
    assert page.evaluate('lab.s.t') == t
    page.locator('#time').evaluate("""el=>{el.value=1870;el.dispatchEvent(new Event('input',{bubbles:true}))}""")
    assert abs(page.evaluate('lab.s.t') - 1.870) < .01
    page.locator('#rewind').click()
    assert page.evaluate('lab.s.t===0')
    page.select_option('#f-bg', 'alpha')
    check('透過表示')
    assert page.evaluate('lab.panels()[0].c.getImageData(0,0,1,1).data[3]===0')
    with page.expect_download() as download:
        page.locator('#png').click()
    fn = Path(tmp) / 'output.png'
    download.value.save_as(fn)
    assert fn.read_bytes()[:8] == b'\x89PNG\r\n\x1a\n' and fn.stat().st_size > 10000
    print('原画・歴代・精度比較、反転、身長合わせ、倍率、ドラッグ、UI、装備、再生操作、PNG OK')

    for w, h in SIZES:
        page.set_viewport_size({'width': w, 'height': h})
        for mode in TABS:
            press('mode', mode)
            assert page.evaluate('lab.s.mode') == mode
            check((mode, w, h))
        print(f'{len(TABS)}画面 横幅・描画確認 {w}×{h} OK')

    page.set_viewport_size({'width': 1280, 'height': 720})
    page.evaluate("lab.render({mode:'dialog'})")
    for i in range(3):
        page.select_option('#f-pair', str(i))
        assert page.evaluate('lab.s.line') == 0
        size = page.evaluate('Uniform.dialogues[lab.s.pair].length')
        for j in range(size):
            if j > 0:
                press('line', 1)
            assert page.evaluate('lab.s.line') == j
            check(('会話', i, j))
    press('solo', '!')
    assert page.evaluate('lab.s.solo')
    check('一人表示')
    page.evaluate("lab.render({mode:'sheet',id:3})")
    assert not page.locator('#gear').count()
    page.evaluate("lab.render({mode:'sheet',id:1})")
    page.locator('#panes canvas').click(position={'x': 32, 'y': 32})
    assert page.evaluate("lab.s.mode==='face' && lab.s.mood==='normal' && lab.s.id===1")
    page.evaluate("lab.render({mode:'field',place:'court'})")
    canvas = page.locator('#panes canvas')
    pos = canvas.evaluate("""el=>{
        const r=el.getBoundingClientRect(),k=Math.min(r.width/1600,r.height/900),p=Uniform.targets[0];
        return {x:r.width/2+(p.x-800)*k, y:r.height/2+(p.y-450)*k};
    }""")
    canvas.click(position=pos)
    assert page.evaluate('lab.s.target===0')
    press('mode','bench')
    page.select_option('#f-task','field')
    page.select_option('#f-place','library')
    page.select_option('#f-task','idle')
    assert page.input_value('#f-place') == page.evaluate("lab.s.place") == 'library'
    page.select_option('#f-place','none')
    page.select_option('#f-n','6')
    page.select_option('#f-res','844×390')
    press('clone','!')
    press('run','1')
    page.wait_for_function("document.getElementById('stat').textContent.includes('fps')")
    assert page.evaluate("lab.s.clone && lab.s.n===6 && lab.panels()[0].el.width===844")
    print('三組の台詞送り、一人表示、表情拡大、小物選択、計測表示 OK')

    # 画像がない場合にも全モードを操作。遮断前後で同一条件の制服版を照合。
    assert page.evaluate('!storageEvents.length'), page.evaluate('storageEvents')
    assert not errors, errors
    blocked = []
    def block(route):
        blocked.append(route.request.url)
        route.abort()
    page.route('**/reference.png', block)
    start()
    compare_default()
    press('layout', 'split')
    page.wait_for_function('lab.ref===-1')
    assert blocked and len(png()) > 10000
    page.evaluate('lab.render({})')
    compare_default()
    for version in 'ABCD':
        page.evaluate('v=>lab.render({v})', version)
        check(version)
    for mode in TABS:
        page.evaluate('mode=>lab.render({mode})', mode)
        check(mode)
    for place in ['court','forest','class','library','town']:
        for size in [80,90,100,110,120,130]:
            page.evaluate("([place,size])=>lab.render({mode:'field', place,size})", [place,size])
            check((place,size))
    for spell in range(5):
        for t in [0, 1.42, 2.24, 2.85, 3.7]:
            page.evaluate("([spell,t])=>lab.render({mode:'magic',spell,t,still:false})", [spell,t])
            check(('魔法',spell,t))
    for t in [0, .57, 1.6, 2.16, 2.75, 3.42]:
        page.evaluate("t=>lab.render({mode:'battle',t,still:false})", t)
        check(('戦闘',t))
    assert page.evaluate('!storageEvents.length'), page.evaluate('storageEvents')
    assert not errors, errors
    print('原画遮断・通常の制服版PNG一致、全画面、探索5か所×6倍率、魔法5種×5時点、戦闘6時点 OK')
    print('Storage API 操作・未処理JS例外・HTTPエラーなし')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--url', default=(ROOT/'index.html').as_uri())
    with sync_playwright() as pw, TemporaryDirectory() as temp:
        browser = pw.chromium.launch(channel='msedge',
            args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        print('Edge', browser.version)
        exercise(browser.new_page(viewport={'width': 1280, 'height': 720}), parser.parse_args().url, temp)
        browser.close()
