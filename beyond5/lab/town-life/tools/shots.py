"""代表的な場面を screenshots/ に撮り直す（約40秒。Playwright・Pillow・Edge が必要）。
  python tools/shots.py          全部
  python tools/shots.py 05 10    番号で選ぶ"""
import io, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent.parent; out = here / 'screenshots'
MORE = "document.querySelector('#cardActs .more')?.click();"
DINER = "(()=>{const o=Lab.board.list().find(o=>o.k==='diner');Lab.select({object:o});" + MORE + "})()"
# 川べりの同じ場所を、川の側から。二枚目は、3日目の朝にベンチを1台だけ置き（実験Aと同じ）、9日目からあとで、一番よく来る住民が昼間に座ったところ。
BENCH = """(()=>{const t=Lab.town;t.until(Clock.at(3,5));t.do({k:'put',what:'bench',i:16,j:13,f:2});const id=t.last;t.until(Clock.at(9,9));
 const top=()=>+Object.entries(t.uses[id].who).sort((a,b)=>b[1]-a[1])[0][0],sat=()=>t.hour>8&&t.hour<17&&t.people.find(p=>p.pos==='sit'&&p.on===id&&p.mode==='use'&&p.id===top());for(let n=0;!sat()&&n<40000;n++)t.step();
 Lab.select({object:t.board.objects.get(id)});Lab.jump(17,14);""" + MORE + "return Clock.day(t.t)+'日目 '+Clock.text(t.t)+' '+sat()?.name})()"
SHOTS = [
    ('01-morning', 'day=2&hour=7.4', ''), ('02-noon-market', 'day=3&hour=12.3&i=27&j=28', ''), ('03-work', 'day=2&hour=9.6&i=7&j=19', ''),
    ('04-river-rest', 'day=2&hour=15.4&i=20&j=27&zoom=3', ''), ('05-dusk', 'day=3&hour=17.5&i=18&j=27', ''), ('06-council-fire', 'town=camp&day=2&hour=20.75', ''),
    ('07-asleep', 'hour=23.7&auto=1', ''), ('08-person', 'day=9&hour=17.3&who=エルナ', MORE), ('09-facility', 'day=6&hour=12.4', DINER), ('10-bench', '', BENCH)]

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
            else: pg = b.new_page(viewport={'width': 1600, 'height': 900}); img, r = take(pg, q, js); pg.close()
            img.save(out / f'{name}.webp', quality=86, method=6); print(name, r or '', flush=True)
        b.close()

if __name__ == '__main__':
    out.mkdir(exist_ok=True); want = [s[0] for s in SHOTS if not sys.argv[1:] or s[0][:2] in sys.argv[1:]]
    with ProcessPoolExecutor(3) as pool: list(pool.map(run, [want[k::3] for k in range(3) if want[k::3]]))
