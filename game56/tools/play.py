"""実際のブラウザ画面を、押せるボタンだけで操作して通しで遊ぶ。
 python tools/play.py <出力フォルダ> [種] [方針 scheme|casual|bold] [演出の早回し倍率] [--shots]
 --cover を付けると、一度も通らなかったコードを調べる記録を cover.json に残す（tools/uncovered.py で読む）。
 内部状態は書きかえない。方針は画面に出ている見立ての一言と、自分の札だけを読む。"""
import sys, os, pathlib, random, time, json
from playwright.sync_api import sync_playwright
arg = [a for a in sys.argv[1:] if not a.startswith('--')]; SHOTS = '--shots' in sys.argv; COVER = '--cover' in sys.argv
out = pathlib.Path(arg[0]); out.mkdir(parents=True, exist_ok=True)
seed = arg[1] if len(arg) > 1 else '1'; plan = arg[2] if len(arg) > 2 else 'scheme'; speed = arg[3] if len(arg) > 3 else '1'
random.seed(int(seed)); url = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri() + f'?seed={seed}&speed={speed}'
POLL = """()=>{const v=q=>{const e=document.querySelector(q);return !!(e&&e.offsetParent!==null&&!e.closest('[hidden]'))};const T=q=>{const e=document.querySelector(q);return e?e.innerText:''};
return {over:v('#over .btn')?T('#over h2')||'-':'',talk:v('#talk'),endact:v('#endAct .btn'),endS:v('#endS .btn'),title:v('#titleBtns .btn'),town:v('#townUI .btn'),
acts:[...document.querySelectorAll('#acts .act')].map(e=>e.dataset.id),hand:[...document.querySelectorAll('#hand.on .card')].map(e=>+e.dataset.r),word:T('#notes .word'),prompt:T('#prompt'),hint:T('#hint'),banner:v('#banner')?T('#banner'):'',big:v('#big')}}"""
log = []; hints = []; res = []; banners = []; errs = []; ended = False; card = 5; n = 0; seen = ''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None);
    if COVER: cdp = pg.context.new_cdp_session(pg); cdp.send('Profiler.enable'); cdp.send('Profiler.startPreciseCoverage', {'callCount': True, 'detailed': True})
    pg.goto(url)
    def shot(name):
        global n
        if SHOTS: pg.screenshot(path=str(out / f'{n:03d}_{name}.png')); n += 1
    t0 = time.time(); idle = 0; limit = int(os.environ.get('LIMIT', '58'))
    while time.time() - t0 < limit and not errs:
        s = pg.evaluate(POLL); idle += 1
        if s['hint'] and s['hint'] not in hints: hints.append(s['hint'])
        if s['over']: shot('result'); res.append(s['over']); pg.click('#over .btn'); idle = 0
        elif s['talk']: shot('talk'); pg.click('#talk'); idle = 0; pg.wait_for_timeout(165)
        elif s['endact']: shot('endact'); pg.click('#endAct .btn'); idle = 0
        elif s['endS']: pg.wait_for_timeout(1500); shot('end'); ended = True; break
        elif s['title']: pg.wait_for_timeout(700 if SHOTS else 0); shot('title'); pg.click('#titleBtns .btn'); idle = 0
        elif s['town']: pg.wait_for_timeout(200 if SHOTS else 0); shot('town'); pg.click('#townUI .btn'); idle = 0
        elif s['acts']:
            ids, w = s['acts'], s['word']; rnd = random.random()
            if 'show' in ids: a = 'show' if (card <= 3 if plan == 'scheme' else rnd < .5) else 'hide'
            elif 'stay' in ids: a = 'raise' if (card >= 7 or (card <= 4 and w.startswith('降りそう')) or (plan == 'bold' and rnd < .6)) else 'stay'
            else: a = 'raise' if card >= 8 and 'raise' in ids else 'call' if card >= 5 or (plan == 'bold' and rnd < .4) else 'fold'
            if SHOTS: pg.hover(f'#acts .act[data-id={a}]'); pg.wait_for_timeout(260); shot('act_' + a)
            pg.click(f'#acts .act[data-id={a}]'); log.append((a, card, w)); idle = 0
        elif s['hand']:
            h, w = s['hand'], s['word']; big = [x for x in h if x >= 7]
            card = (max(h) if '結び' in s['prompt'] else min(h) if w.startswith('降りそう') else big[0] if big else max(h)) if plan == 'scheme' else random.choice(h)
            if SHOTS: pg.wait_for_timeout(450); shot('hand')
            pg.click(f'#hand.on .card[data-r="{card}"]'); idle = 0
        else:
            if s['banner'] and s['banner'] != seen: banners.append(s['banner'].replace('\n', '／')); shot('banner')
            elif s['big'] and SHOTS and idle % 6 == 1: shot('big')
            pg.wait_for_timeout(25)
            if idle > 1200: log.append(('止まった', pg.evaluate('NEZUMI.scene'))); shot('stuck'); break
        seen = s['banner']
    sv = pg.evaluate('({stats:NEZUMI.save.stats,pics:NEZUMI.save.pics,prog:NEZUMI.save.prog})')
    if COVER: (out / 'cover.json').write_text(json.dumps({x['url'].split('/')[-1]: [r for f in x['functions'] for r in f['ranges']] for x in cdp.send('Profiler.takePreciseCoverage')['result'] if '/js/' in x['url']}), encoding='utf8')
    print(json.dumps({'seed': seed, 'plan': plan, 'ended': ended, 'sec': round(time.time() - t0), 'results': res, 'errors': errs[:5], **sv, 'hints': hints, 'banners': banners, 'tail': log[-2:]}, ensure_ascii=False)); b.close()
