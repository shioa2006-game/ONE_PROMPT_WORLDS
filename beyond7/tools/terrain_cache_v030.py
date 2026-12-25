# 地形の描きためが欠けないかの確認（検証用）
# 町を続けて読みこむ・大きく引く・たくさん掘る、のあとで、板の絵が実際の地形どおりに埋まっているかを数える
# 使い方: python tools/terrain_cache_v030.py SAVEDIR   （start.json / town.json / ending.json のあるフォルダ）
import os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
KEY = 'fumiato_gakemachi_beyond7_save_v1'; DIR = sys.argv[1]; R = []
def ok(c, t): R.append(bool(c)); print(('OK  ' if c else 'NG  ') + t, flush=True)
# 板ごとに、絵のあるマスの数と、地形から求めたマスの数を比べる。欠けている板の一覧を返す
CHECK = '''()=>{const c=FM.Render.chunks,T=FM.World.T||FM.D.T;const S=FMA.S||FMA.M.demo;const out=[];
 for(let k=0;k<c.length;k++){const q=c[k];if(!q||!q.lo&&!q.empty)continue;const t=document.createElement('canvas');t.width=16;t.height=16;const g=t.getContext('2d',{willReadFrequently:true});const cnt=(cv)=>{if(!cv)return -1;g.clearRect(0,0,16,16);g.drawImage(cv,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let n=0;for(let i=3;i<1024;i+=4)if(d[i]>128)n++;return n};
 const ci=k%13,cj=k/13|0;let s=0;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const X=ci*16+x,Y=cj*16+y;if(X<200&&Y<120){const i=Y*200+X;if(S.w.ter[i]!==T.AIR&&S.w.ter[i]!==T.WATER||S.w.bg[i])s++;}}
 const L=cnt(q.lo),H=cnt(q.hi);if(q.st>0&&(q.empty?s>8:L<s-20||(q.hi&&H<s-20)))out.push([k,ci,cj,'st'+q.st,q.empty?'EMPTY':'','lo'+L,'hi'+H,'want'+s]);}return out}'''
SEQ = [('start', 36, 90, 2), ('start', 40, 88, 2), ('town', 100, 60, 1), ('ending', 86, 25, 1), ('town', 100, 20, 2), ('start', 36, 60, 1), ('town', 60, 60, 1), ('town', 100, 60, 1), ('ending', 100, 60, 1)]
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
    pg.goto('file:///' + HERE + '/index.html'); pg.wait_for_timeout(500)
    def load(n):
        pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, open(os.path.join(DIR, n + '.json'), encoding='utf-8').read()]); pg.evaluate('FMA.hold(false); FMA.continueGame(); FMA.hold(true)')
    for n, x, y, z in SEQ:
        load(n); q = pg.evaluate(CHECK); pg.evaluate('([x, y, z]) => { FMA.cam(x, y, z); FM.Render.flush(FMA.S); FMA.step(40, 1 / 30); }', [x, y, z]); q2 = pg.evaluate(CHECK)
        ok(not q and not q2, '%s を読みこみ、(%d, %d)・倍率 %d で眺める：欠けた板 %d → %d' % (n, x, y, z, len(q), len(q2)))
    load('town'); pg.evaluate('FMA.S.res = 9999; FMA.S.unlocked.dig = 1; FMA.cam(100, 60, 1); FM.Render.flush(FMA.S)')
    n = pg.evaluate("() => { let n = 0; for (let y = 40; y < 100; y += 6) for (let x = 60; x < 140; x += 9) { if (FM.Sim.build(FMA.S, { kind: 'dig', x0: x, y0: y, x1: x + 3, y1: y + 2 }).ok) n++; } FMA.step(60, 1 / 30); return n; }"); q = pg.evaluate(CHECK)
    ok(n > 40 and not q, '広く見ながら %d か所を掘る：欠けた板 %d' % (n, len(q))); ok(not er, 'エラーなし %s' % er[:2]); b.close()
print('すべて OK' if all(R) else 'NG %d 件' % R.count(False)); sys.exit(0 if all(R) else 1)
