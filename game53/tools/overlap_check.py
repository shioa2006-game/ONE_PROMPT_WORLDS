# 自動操縦で通しながら、まんなかの文と下の案内が同時に出ていた秒数と、それぞれの文が出ていた長さを数える
# 使い方：python tools/overlap_check.py expert|novice 種 [操縦の設定] [秒数の上限]
import sys, json
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from shot import serve, launch
from playwright.sync_api import sync_playwright
kind, seed = sys.argv[1], int(sys.argv[2]); opt = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}; lim = float(sys.argv[4]) if len(sys.argv) > 4 else 600
s, base = serve()
JS = """(a)=>{ const Y=__yz, $=q=>document.getElementById(q), T=$('talk'), H=$('hint'); const B=a[0]==='expert'?new YZBOT.Expert(Y.sim,a[1]):new YZBOT.Novice(Y.sim,a[1],a[2]), G=B.run(), pair={}, tk={}, hk={}, runs=[]; let both=0, ct=0, ch=0, n=0, lt='', lh='', t0=0, h0=0;
 const close=(k,x,t)=>{ if(x) (k[x]=k[x]||[]).push(+t.toFixed(1)); };
 for(;Y.state()!=='end'&&n<a[3]*60;n++){ const p=Y.V.toScreen(B.out.x,B.out.y); Y.mouse.x=p.x; Y.mouse.y=p.y; Y.mouse.on=true; Y.mouse.key=Y.mouse.hold=Y.mouse.dock=false; Y.mouse.still=0; if(B.out.fire){Y.sim.pressFire();B.out.fire=false;} Y.tick(1/60); G.next();
  const a1=T.classList.contains('on')?T.textContent:'', b1=H.classList.contains('on')?H.textContent:'';
  if(a1) ct++; if(b1) ch++; if(a1&&b1){ both++; const k=a1.slice(0,18)+' ＋ '+b1.slice(0,18); pair[k]=(pair[k]||0)+1/60; }
  if(a1!==lt){ close(tk,lt,(n-t0)/60); lt=a1; t0=n; } if(b1!==lh){ close(hk,lh,(n-h0)/60); lh=b1; h0=n; } }
 return {sec:n/60, st:Y.state(), both:both/60, ct:ct/60, ch:ch/60, pair, tk, hk}; }"""
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={'width': 1280, 'height': 720}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300]))
    pg.goto(base + 'index.html?dev=1&hold=1'); pg.wait_for_function('window.ready===true', timeout=60000); pg.add_script_tag(url=base + 'tools/bot.js'); pg.evaluate('()=>__yz.step(1.2)'); pg.click('#bGo'); r = pg.evaluate(JS, [kind, seed, opt, lim]); b.close()
print('%s %d %s｜%.0f秒 %s｜まんなか %.0f秒・下 %.0f秒・同時 %.1f秒｜エラー %s' % (kind, seed, json.dumps(opt), r['sec'], r['st'], r['ct'], r['ch'], r['both'], err[:2]))
print('  同時:', '｜'.join('%s %.1f' % (k, v) for k, v in sorted(r['pair'].items(), key=lambda q: -q[1])))
print('  まんなか:', '｜'.join('%s %s' % (k[:22], v) for k, v in r['tk'].items())); print('  下:', '｜'.join('%s %s' % (k[:26], v) for k, v in r['hk'].items()))
