# 制作用：実ブラウザの画面を、本物のマウス／キーボード入力だけで最初から最後まで通す。
#   python tools/play_browser.py 名前 [mouse|keys] [expert|novice] 種 幅 高さ 保存先/ [reload]
#   操縦の判断は tools/bot.js。時間は止めて3〜6コマずつ進める（ゲーム内の時間は等速）。ゲームの状態は読むだけで、書きかえない。
import sys, os, json, time, math
sys.path.insert(0, os.path.dirname(__file__))
from shot import serve, launch
from playwright.sync_api import sync_playwright
STEP = """(N)=>{ const Y=window.__yz, B=window.B, G=window.G; let r; for(let i=0;i<N;i++){ Y.tick(1/60); if(Y.state()==='end') break; r=G.next(); if(r.done) break; } Y.V.render(Y.sim); const h=Y.sim.head, p=Y.V.toScreen(B.out.x,B.out.y), f=B.out.fire; B.out.fire=false;
  const L=[]; for(const id of ['hint','talk','plate','chain']){ const e=document.getElementById(id); if(e.classList.contains('on')){ const t=e.innerText.replace(/\\s+/g,' ').trim(); if(t&&!W[id+t]){ W[id+t]=1; const q=e.getBoundingClientRect(); L.push([id,t,Math.round(q.left),Math.round(q.right)]); } } }
  return {x:p.x,y:p.y,dx:B.out.x-h.x,dy:B.out.y-h.y,f,done:!!(r&&r.done),st:Y.state(),t:Y.sim.t,L,n:B.log.length}; }"""
INIT = "(a)=>{ window.W=window.W||{}; window.B=a[0]==='expert'?new YZBOT.Expert(__yz.sim,a[1]):new YZBOT.Novice(__yz.sim,a[1]); window.G=B.run(); }"
def run(name, how='mouse', kind='expert', seed=1, w=1600, h=900, out='', reload=False):
    s, base = serve(); texts = []; errs = []; t0 = time.time(); shots = {}
    with sync_playwright() as p:
        b = launch(p, more=['--disable-frame-rate-limit', '--disable-gpu-vsync']); cx = b.new_context(viewport={'width': w, 'height': h}); pg = cx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ' ' + m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        def start():
            pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function('window.ready===true', timeout=60000); pg.add_script_tag(url=base + 'tools/bot.js'); pg.evaluate('()=>__yz.step(1.2)'); label = pg.inner_text('#bGo')
            if how == 'mouse': pg.click('#bGo')
            else: pg.keyboard.press('Enter')
            pg.evaluate(INIT, [kind, seed]); return label
        label = start(); down = set(); done_reload = []; N = 6 if kind == 'novice' else 3; mx = my = -99; res = None; marks = []; carry = []; lastT = 0
        while True:
            r = pg.evaluate(STEP, N)
            for q in r['L']: texts.append((round(r['t']), *q))
            if r['done'] or r['st'] == 'end': break
            if how == 'mouse':
                x, y = max(2, min(w - 2, r['x'])), max(2, min(h - 2, r['y']))
                if r['f'] or abs(x - mx) + abs(y - my) > 5: pg.mouse.move(x, y); mx, my = x, y
                if r['f']: pg.mouse.down(); pg.mouse.up()
            else:
                d = math.hypot(r['dx'], r['dy']); want = set()
                if d > 14:
                    a = math.atan2(r['dy'], r['dx'])
                    if math.cos(a) > .383: want.add('d')
                    if math.cos(a) < -.383: want.add('a')
                    if math.sin(a) > .383: want.add('s')
                    if math.sin(a) < -.383: want.add('w')
                for k in down - want: pg.keyboard.up(k)
                for k in want - down: pg.keyboard.down(k)
                down = want
                if r['f']: pg.keyboard.press('Space')
            if reload and how == 'mouse' and kind == 'novice':
                z = pg.evaluate('()=>__yz.sim.zone') if int(r['t']) != lastT else -1
                lastT = int(r['t'])
                if z >= 1 and z not in done_reload and pg.evaluate('()=>!__yz.sim.ride&&!__yz.sim.finale&&__yz.sim.fol.length>8'):
                    done_reload.append(z); before = pg.evaluate('()=>{const s=__yz.sim;return [s.progress().lit,s.fol.length,s.crystals.length,s.power,s.lv||0,Object.keys(s.known).length,s.w.groups.filter(g=>g.done).length,Math.round(s.playTime),s.w.gulpers.map(u=>u.belly.length).join("")]}'); carry += pg.evaluate('()=>B.log'); label = start(); after = pg.evaluate('()=>{const s=__yz.sim;return [s.progress().lit,s.fol.length,s.crystals.length,s.power,s.lv||0,Object.keys(s.known).length,s.w.groups.filter(g=>g.done).length,Math.round(s.playTime),s.w.gulpers.map(u=>u.belly.length).join("")]}')
                    marks.append('読みこみ直し（海%d）「%s」 前%s 後%s' % (z + 1, label, before, after))
        pg.evaluate('()=>__yz.step(2.5)'); pg.wait_for_timeout(1200)
        if out: pg.screenshot(path=out + name + '_end.png')
        end = pg.evaluate("()=>({st:__yz.state(), t:__yz.sim.playTime, rec:document.querySelector('#end').innerText.replace(/\\s+/g,' '), fires:__yz.sim.fires, full:document.querySelector('#end').hidden})")
        for k in down: pg.keyboard.up(k)
        # 記録画面から海へもどり、もう一度うごけるか
        pg.click('#eBack'); pg.evaluate('()=>__yz.step(3)'); a = pg.evaluate('()=>[__yz.state(),__yz.sim.head.x,__yz.sim.head.y]'); pg.mouse.move(w * .9, h * .5); pg.evaluate('()=>__yz.step(1)'); z = pg.evaluate('()=>[__yz.state(),__yz.sim.head.x,__yz.sim.head.y]')
        log = carry + pg.evaluate('()=>B.log'); b.close()
    return dict(name=name, how=how, kind=kind, sec=round(time.time() - t0), end=end, back=[a, z], texts=texts, errs=errs, marks=marks, log=log)
if __name__ == '__main__':
    a = sys.argv[1:]; r = run(a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5]), a[6], len(a) > 7 and a[7] == 'reload')
    m = lambda t: '%d:%02d' % (t // 60, t % 60)
    print('■', r['name'], r['how'], r['kind'], '%dx%d' % (int(a[4]), int(a[5])), '実時間%d秒' % r['sec'], '状態', r['end']['st'], '旅の時間', m(r['end']['t']), '灯した回数', r['end']['fires']); print('  記録:', r['end']['rec']); print('  もどる:', r['back']); print('  エラー:', r['errs'] or 'なし')
    for q in r['marks']: print('  ', q)
    json.dump(r, open(a[6] + r['name'] + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
    over = [t for t in r['texts'] if t[3] < 0 or t[4] > int(a[4])]; print('  画面からはみ出した文:', over or 'なし', ' 出た文の数', len(r['texts']))
