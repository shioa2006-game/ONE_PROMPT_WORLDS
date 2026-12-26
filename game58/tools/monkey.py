# でたらめに遊ばせて、止まらないか・エラーが出ないかを見る： python tools/monkey.py 種 場面...
import sys, random, time
from common import Game, kana
seed = int(sys.argv[1]); scs = sys.argv[2:] or ['s1']; R = random.Random(seed); g = Game(); bad = []; t0 = time.time(); n = 0
W = 'bo tam gat ra tio mur luk nu lil hol io yom pin'.split()
def sent():
    r = R.random(); L = [w for w in W if w not in ('ra', 'nu')]; q = lambda: (['nu'] if R.random() < .25 else []) + [R.choice(L)]
    if r < .12: return [R.choice(W) for _ in range(R.randint(1, 9))]
    return sum([q() for _ in range(R.choice([0, 1, 1, 1, 2]))], []) + ['ra'] + sum([q() for _ in range(R.choice([1, 1, 2]))], [])
for s in scs:
    sc, ph = (s.split(':') + ['0'])[:2]; g.js("([s,p])=>{G.known=Object.keys(Lang.WORDS);G.noSave=true;G.seen.letter=1;G.start(s,+p)}", [sc, ph]); c = 0; left = 0
    while c < 26 and time.time() - t0 < 50:
        if not g.ready(80):
            st = g.js("[G.scene,G.phase,G.busy,G.speaking,G.ending,document.querySelector('#letter').className,document.querySelector('#end').className]")
            if st[4]: left += 1; g.js("document.querySelector('#letter .ft button')&&document.querySelector('#letter .ft button').click()"); g.js("([s,p])=>G.start(s,+p)", [sc, ph]); continue
            bad.append(('操作が戻らない', st, last)); break
        if g.js("G.scene") != sc or g.js("G.phase") != int(ph): left += 1; g.js("([s,p])=>G.start(s,+p)", [sc, ph]); continue
        last = sent(); g.js("t=>G.speak(t)", last); g.step(R.choice([.3, 1.5, 4])); c += 1; n += 1
    print(sc, ph, f'{c}文  場面を抜けた{left}回', flush=True)
print('合格' if not bad and not g.errors else '不合格', n, '文', bad, g.errors[:3], f'{time.time()-t0:.0f}秒'); g.close()
