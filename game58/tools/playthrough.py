# 札を実際にクリックして、表紙から結末まで通す。
#   python tools/playthrough.py a   … 結末その一
#   python tools/playthrough.py b   … 結末その二（別の解きかた・途中の再読み込みと「つづきから」も通す）
import sys, time
from common import Game, kana
which = sys.argv[1] if len(sys.argv) > 1 else 'a'
PLAN = {
 'a': [('s1', ['gat ra tio', 'mur ra tio']), ('s2', ['mur ra luk']), ('s3', ['gat ra bo']), ('s4', ['io ra tio']), ('s5', ['nu tio gat ra mur', 'tio gat ra pin']), ('s5', ['yom bo ra luk', 'yom nu bo nu luk ra tam']), ('s5', ['luk tio ra nu tio']), ('s6', ['gat bo ra tio']), ('s7', ['bo tam ra nu bo'])],
 'b': [('s1', ['gat ra tio', 'mur ra gat', 'mur ra tio']), ('s2', ['gat ra luk', 'mur ra luk']), ('s3', ['mur tio ra nu lil']), ('s4', ['gat bo ra nu bo']), ('s5', ['gat ra pin', 'nu tio gat ra mur', 'tio gat ra pin']), ('s5', ['yom bo ra luk', 'yom nu bo ra tam']), ('s5', ['luk tio ra io', 'luk tio ra nu tio']), ('s6', ['gat bo ra tam']), ('s7', ['io ra bo'])],
}[which]
g = Game(); p = g.page; t0 = time.time(); ok = True; total = 0
def clock(): return g.js('G.t')
p.click('#title .btns button:has-text("はじめる")'); p.wait_for_timeout(260); g.step(.2)
g.until("!document.querySelector('#letter').classList.contains('off')", 12); p.wait_for_timeout(600); g.shot(f'play_{which}_letter0.png'); p.click('#letter .ft button')
for k, (sc, lines) in enumerate(PLAN):
    if not g.until(f"G.scene==='{sc}'", 40): print('場面に来ない', sc, g.js('[G.scene,G.phase]')); ok = False; break
    start = clock(); ph = g.js('G.phase'); g.shot(f'play_{which}_{k}_0.png')
    for i, ln in enumerate(lines):
        if not g.ready(70): print('操作できるようにならない', sc, ph, ln); ok = False; break
        if sc == 's1' and i == 1: g.until("G.timers.b", 30); g.ready()
        if sc in ('s2', 's5') and i: g.step(3.5); g.ready()
        g.click_words(ln); p.click('#bBlow'); g.until('G.speaking', 2, .05); g.step(1.2)
        g.until('!G.speaking', 20, .1); g.step(.3); g.shot(f'play_{which}_{k}_{i+1}.png'); total += 1
        print(f'{sc}-{ph}', kana(ln), '→', g.js("G.log.length?G.log[G.log.length-1].kind+' '+G.log[G.log.length-1].n:''"), 'goal=', g.js("document.querySelector('#goal').textContent"))
    if not ok: break
    if sc != 's7':
        nx = PLAN[k + 1]; cond = f"G.scene==='{nx[0]}'&&(G.scene!=='{sc}'||G.phase!=={ph})"
        if True:
            if not g.until("!document.querySelector('#bGo').classList.contains('off')", 40): print('「先へ」が出ない', sc, ph, g.js("[Math.round(G.ent('me').x),World.reach(G.w),G.wishes.map(q=>[q.id,q.ok])]")); ok = False; g.shot(f'play_{which}_stuck.png'); break
            p.wait_for_timeout(400); g.shot(f'play_{which}_{k}_go.png'); p.click('#bGo')
        if not g.until(cond, 60): g.shot(f'play_{which}_stuck.png'); print('次へ進まない', sc, ph, g.js("[Math.round(G.ent('me').x),World.reach(G.w),G.wishes.map(q=>[q.id,q.ok])]")); ok = False; g.shot(f'play_{which}_stuck.png'); break
        print(f'   {sc}-{ph} 所要（待ちなし・物語時間） {clock()-start:.0f}秒')
    if which == 'b' and sc == 's4':
        # 途中で閉じて「つづきから」
        g.step(1); g.open(); p.wait_for_timeout(200); g.shot('play_b_title.png'); p.click('#title .btns button:has-text("つづきから")'); p.wait_for_timeout(300); g.step(.2); print('再読み込み後', g.js('[G.scene,G.phase,G.known.length]'))
if ok:
    for i in range(70):
        g.step(1)
        if not g.js("document.querySelector('#letter').classList.contains('off')"): break
    p.wait_for_timeout(500); g.shot(f'play_{which}_letter.png'); p.click('#letter .ft button'); g.step(5); g.shot(f'play_{which}_speak.png')
    g.step(4); g.shot(f'play_{which}_lift.png')
    ok = g.until("!document.querySelector('#end').classList.contains('off')", 40); p.wait_for_timeout(900); g.shot(f'play_{which}_end.png'); print('結末', g.js('[G.ending,G.cleared,G.ends]'))
    p.click('#end button:has-text("あそび野へ")'); p.wait_for_timeout(300); g.step(4); p.wait_for_timeout(700); g.shot(f'play_{which}_field.png'); print('そのあと', g.js('[G.scene,G.wishes.length]'))
print('合格' if ok and not g.errors else '不合格', 'JSエラー', g.errors, f'文の数 {total}  物語時間 {clock():.0f}秒  実時間 {time.time()-t0:.0f}秒'); g.close()
