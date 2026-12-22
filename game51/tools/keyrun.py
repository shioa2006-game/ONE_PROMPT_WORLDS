# 本物のキー入力だけで 題字→難度→導入→対戦→決着→再戦 まで通す: python tools/keyrun.py 乱数の種（種 % 3 で難度が変わる）
import sys, random, time; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from pw import Game
g = Game().ready(); k = g.pg.keyboard; g.wait(900); log = []; seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1; random.seed(seed)
k.press('Enter', delay=50); g.wait(500); g.shot('難度'); 
for _ in range(seed % 3): k.press('KeyS', delay=50); g.wait(120)
print('選択', g.js("document.querySelector('.menu .on, #menu .on')?.textContent")); k.press('Enter', delay=50); t0 = time.time()
g.until("__G.mode==='fight'", 40); print('難度', g.js('__G.ai.level'), '操作可能まで', round(time.time() - t0, 1), 's'); st = "({m:__G.mode,p:__G.S.phase,d:__G.S.dist(),r:__G.S.round,w:__G.S.f.map(f=>f.wins),hp:__G.S.f.map(f=>Math.round(f.hp)),e:__G.S.f[1].st,ea:__G.S.f[1].at,ei:__G.S.f[1].id,f:__G.S.f[0].fire,me:__G.S.f[0].st})"; dn = set(); ph = None; shots = 0
def hold(*ks):
    global dn
    for x in dn - set(ks): k.up(x)
    for x in set(ks) - dn: k.down(x)
    dn = set(ks)
T = time.time()
while time.time() - T < 95:
    s = g.js(st)
    if (s['p'], s['r'], s['m']) != ph: ph = (s['p'], s['r'], s['m']); print(round(time.time() - T, 1), s)
    if s['m'] in ('over', 'result') or s['p'] == 'over': break
    if s['p'] != 'fight': hold(); g.wait(80); continue
    if s['e'] == 'atk' and s['ea'] < 30 and s['d'] < 2.8: hold('Space') if random.random() < .7 else hold('KeyW'); g.wait(120)
    elif s['d'] > 1.75: hold('KeyD'); g.wait(60)
    else:
        hold(); c = random.choice(['KeyJ', 'KeyJ', 'KeyK', 'KeyL'] + (['KeyU'] * 3 if s['f'] >= 100 else [])); k.press(c, delay=35); g.wait(130)
        if random.random() < .5: k.press('KeyJ' if c == 'KeyJ' else 'KeyK', delay=35); g.wait(120)
    if shots < 4 and random.random() < .03: g.shot('対戦'); shots += 1
hold(); g.until("__G.mode==='result'", 12); g.wait(1800); print(g.js(st), g.js('__G.mode')); g.shot('結果'); k.press('KeyR', delay=50); t = time.time(); g.until("__G.mode==='fight'", 5); print('再戦まで', round(time.time() - t, 2), 's', g.js(st)); g.wait(1500); g.shot('再戦'); g.sheet(f'run{seed}.png', 3, 853); g.close()
