"""代表的な場面を screenshots/ に撮り直す（約90秒。Playwright・Pillow・Edge が必要）。
  python tools/shots.py          全部
  python tools/shots.py 05 10    番号で選ぶ"""
import base64, io, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent.parent; out = here / 'screenshots'
MORE = "document.querySelector('#cardActs .more')?.click();"
DINER = "(()=>{const o=Lab.board.list().find(o=>o.k==='diner');Lab.select({object:o});" + MORE + "})()"
# 川べりの同じ場所を、川の側から。二枚目は、3日目の朝にベンチを1台だけ置き（実験Aと同じ）、9日目からあとで、一番よく来る住民が昼間に座ったところ。
BENCH = """(()=>{const t=Lab.town;t.until(Clock.at(3,5));t.do({k:'put',what:'bench',i:16,j:13,f:2});const id=t.last;t.until(Clock.at(9,9));
 const top=()=>+Object.entries(t.uses[id].who).sort((a,b)=>b[1]-a[1])[0][0],sat=()=>t.hour>8&&t.hour<17&&t.people.find(p=>p.pos==='sit'&&p.on===id&&p.mode==='use'&&p.id===top());for(let n=0;!sat()&&n<40000;n++)t.step();
 Lab.select({object:t.board.objects.get(id)});Lab.jump(17,14);""" + MORE + "return Clock.day(t.t)+'日目 '+Clock.text(t.t)+' '+sat()?.name})()"
# 二人掛けの4方向×カメラの4方向×6つの状態。見本の場面（人を並べたもの）を、実際の描画のまま切り出して並べる。
GRID = r'''(async()=>{
 // ベンチの4方向×カメラの4方向×6つの状態を、実際の描画のまま切り出して並べる。
 Lab.sample();Lab.paused=true;document.getElementById('ui').hidden=true;const S=Scene.S,t=Lab.town,cv=document.querySelector('canvas'),d=devicePixelRatio,K=3;
 const W=40*K,H=46*K,L=92,T=50,out=document.createElement('canvas'),g=out.getContext('2d'),N=['空席','一人（左）','一人（右）','二人','着席の途中','離席の途中'],WAY=['南東','南西','北西','北東'];
 out.width=2*(L+6*W)+30;out.height=2*(T+4*H)+20;g.fillStyle='#16302b';g.fillRect(0,0,out.width,out.height);g.imageSmoothingEnabled=false;g.textBaseline='middle';
 const of=(f,n)=>t.board.obj(20+n*4,4+f*4),men=o=>t.people.filter(p=>p.on===o.id).sort((a,b)=>a.seat-b.seat);
 for(let v=0;v<4;v++){
  S.view=v;const X=(v&1)*(L+6*W+30),Y=(v>>1)*(T+4*H+20);g.fillStyle='#ffe9b8';g.font='bold 20px sans-serif';g.textAlign='left';g.fillText('カメラ '+['基本','右へ1回','右へ2回','右へ3回'][v],X+8,Y+15);
  g.font='15px sans-serif';g.textAlign='center';N.forEach((n,k)=>g.fillText(n,X+L+k*W+W/2,Y+37));
  for(let f=0;f<4;f++){
   g.fillStyle='#d9e8d8';g.textAlign='left';g.fillText('座面 '+WAY[f],X+8,Y+T+f*H+H/2-9);g.fillStyle='#8fb7a3';g.fillText(((f+v)&3)<2?'正面':'背面',X+8,Y+T+f*H+H/2+11);
   for(let k=0;k<6;k++){
    const o=of(f,[0,1,2,3,3,3][k]),l=men(o),p=l[0];if(k>3){p.mode=k===4?'enter':'leave';p.hold=k===4?2:4}
    Lab.jump(o.ci,o.cj);Scene.setScale(K/d);Crowd.before();Crowd.sync(1,0);if(k<4)for(const q of Crowd.list)q.turn=q.say=q.nod=false;Scene.render(Crowd.list,0);
    const c=Scene.toScreen(o.ci,o.cj),z=S.cam.scale,x=Math.round(cv.width/2+(c.x-innerWidth/2)/z)-20,y=Math.round(cv.height/2+(c.y-innerHeight/2)/z)-33;g.drawImage(cv,x,y,40,46,X+L+k*W,Y+T+f*H,W-2,H-2);
    if(k>3){p.mode='use';p.hold=0}
   }}}
 S.view=0;return out.toDataURL('image/png')})()'''
# 場面を並べて見比べる一枚。(場面, 開いてから行うこと, 見出し)
SIDE = {
    '12-bench-use': [('solo', '', '一人掛け'), ('duo', '', '二人掛けを一人で使う'), ('pair', '', '並んで座る（話していない）')],
    '13-talk-back': [('talk', 'TALK', '話している'), ('talk', 'QUIET', '同じ二人が、話し終えたあと'), ('back', '', '並んだ二人の後ろ姿')]}
TALK = "(async()=>{for(let n=0;n<60&&!Crowd.list.some(f=>f.say&&f.seat===Scene.S.selected?.object);n++)await new Promise(r=>setTimeout(r,100));Lab.paused=true;Lab.select(null)})()"
QUIET = "(()=>{const t=Lab.town,o=Scene.S.selected.object;for(let n=0;n<900&&t.people.some(p=>p.on===o.id&&Folk.chatting(t,p));n++)t.step();const l=t.people.filter(p=>p.on===o.id&&p.pos==='sit').length;Lab.paused=true;Lab.select(null);return l+'人'})()"
SHOTS = [
    ('01-morning', 'day=2&hour=7.4', ''), ('02-noon-market', 'day=3&hour=12.3&i=27&j=28', ''), ('03-work', 'day=2&hour=9.6&i=7&j=19', ''),
    ('04-river-rest', 'day=2&hour=15.4&i=20&j=27&zoom=3', ''), ('05-dusk', 'day=3&hour=17.5&i=18&j=27', ''), ('06-council-fire', 'town=camp&day=2&hour=20.75', ''),
    ('07-asleep', 'hour=23.7&auto=1', ''), ('08-person', 'day=9&hour=17.3&who=エルナ', MORE), ('09-facility', 'day=6&hour=12.4', DINER), ('10-bench', '', BENCH),
    ('11-bench-grid', 'scene=sample', GRID), *[(k, '', '') for k in SIDE], ('14-lord', 'scene=lord', ''), ('15-river', 'scene=river', ''), ('16-scenes', 'scene=talk', "document.getElementById('spots').click()")]

def take(pg, q, js):
    errors = []; pg.on('pageerror', lambda e: errors.append(e.message))
    pg.goto((here / 'index.html').as_uri() + '?' + q); pg.wait_for_function('Lab.ready||Lab.town.still', timeout=60000); pg.wait_for_timeout(900)
    r = pg.evaluate(js) if js else None; pg.wait_for_timeout(1500)
    if errors: raise SystemExit(f'{q}：{errors}')
    return Image.open(io.BytesIO(pg.screenshot())).convert('RGB'), r

def run(names):
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        for name, q, js in SHOTS:
            if name not in names: continue
            if name == '10-bench':
                img = Image.new('RGB', (1600, 800), '#12302f')
                for k, (s, w) in enumerate((('', 797), (js, 797))):
                    pg = b.new_page(viewport={'width': 797, 'height': 800}); one, r = take(pg, 'day=2&hour=16.6&auto=1&i=17&j=14&zoom=3&view=2', s); pg.close(); img.paste(one, (k * 803, 0))
            elif name == '11-bench-grid':
                pg = b.new_page(viewport={'width': 1280, 'height': 760}); _, r = take(pg, q, js); pg.close(); img = Image.open(io.BytesIO(base64.b64decode(r.split(',')[1]))).convert('RGB'); r = ''
            elif name in SIDE:
                img = Image.new('RGB', (1600, 640), '#12302f'); pen = ImageDraw.Draw(img); font = ImageFont.truetype('C:/Windows/Fonts/meiryob.ttc', 22); r = []
                for k, (s, j, title) in enumerate(SIDE[name]):
                    pg = b.new_page(viewport={'width': 530, 'height': 600}); one, x = take(pg, f'scene={s}&ui=0&zoom=4', {'TALK': TALK, 'QUIET': QUIET}.get(j, 'Lab.select(null)')); pg.close(); img.paste(one, (k * 535, 40)); pen.text((k * 535 + 12, 4), title, '#ffe9b8', font); r.append(x)
            else: pg = b.new_page(viewport={'width': 1600, 'height': 900}); img, r = take(pg, q, js); pg.close()
            img.save(out / f'{name}.webp', quality=86, method=6); print(name, r or '', flush=True)
        b.close()

if __name__ == '__main__':
    out.mkdir(exist_ok=True); want = [s[0] for s in SHOTS if not sys.argv[1:] or s[0][:2] in sys.argv[1:]]
    with ProcessPoolExecutor(3) as pool: list(pool.map(run, [want[k::3] for k in range(3) if want[k::3]]))
