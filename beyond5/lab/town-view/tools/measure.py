"""負荷とメモリの計測。 python tools/measure.py [frames|free|size|turns|people|memory|phone|sight]
ほかの処理と同時に走らせない。結果は標準出力へ表として出す。"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent.parent
what = sys.argv[1:] or ['frames', 'free', 'size', 'turns', 'people', 'memory', 'phone', 'sight']
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-precise-memory-info', '--js-flags=--expose-gc']
FREE = GPU + ['--disable-gpu-vsync', '--disable-frame-rate-limit']
SUM = 'Perf.summary()'
with sync_playwright() as p:
    def start(flags=GPU):
        return p.chromium.launch(channel='msedge', args=flags)
    def page(b, q, w=1920, h=1080, slow=0, **k):
        ctx = b.new_context(viewport={'width': w, 'height': h}, **k); pg = ctx.new_page(); pg.goto((here / 'index.html').as_uri() + '?' + q)
        pg.wait_for_function('typeof Lab!=="undefined"&&Perf.summary()', timeout=20000)
        if slow: ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': slow})
        return pg
    def run(pg, ms=1500, settle=900):
        pg.wait_for_timeout(settle); pg.evaluate('Perf.clear(2)'); pg.wait_for_timeout(ms); return pg.evaluate(SUM)
    def row(name, s, extra=''):
        print(f"| {name} | {s['fps']:.0f} | {s['gap']:.1f} | {s['gap95']:.1f} | {s['gapMax']:.1f} | {s['work']:.1f} | {s['work95']:.1f} | {s['workMax']:.1f} | {extra}", flush=True)
    HEAD = '| 条件 | FPS | 間隔 平均 | 間隔 95% | 間隔 最大 | 処理 平均 | 処理 95% | 処理 最大 | 備考'
    # free は垂直同期を外し、描画の余力まで含めて測る。
    for key, label, flags in [('frames', '同期あり', GPU), ('free', '同期なし', FREE)]:
        if key in what:
            b = start(flags); print(f"\n[{label}] GPU:", b.new_page().evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'なし'})()")); print(HEAD)
            for st in 'ABC':
                for z in ['2', 'fit']:
                    pg = page(b, f'stage={st}&zoom={z}')
                    for t in ['noon', 'night']:
                        pg.evaluate(f"Lab.setTime('{t}')"); s = run(pg, 1100, 3000 if t == 'night' else 900); n = pg.evaluate('[Scene.perf.objects,Scene.perf.people,Scene.perf.draw]')
                        row(f"{st} {'全体' if z == 'fit' else z + '倍'} {t}", s, f'物 {n[0]} 人 {n[1]}')
                    pg.context.close()
            b.close()
    if 'size' in what:
        b = start(FREE); print('\n[広さと表示方式] 昼・全体表示、同期なし'); print(HEAD)
        for st, sz in [('B', 48), ('B', 56), ('B', 64), ('C', 48), ('C', 56), ('C', 64)]:
            pg = page(b, f'stage={st}&size={sz}&zoom=fit'); s = run(pg, 900, 900); row(f'{st} {sz}×{sz} 全体', s, pg.evaluate('`物 ${Scene.S.board.objects.size} 棟 ${Towns.count(Scene.S.board)} 地面 ${Ground.chunks}区画 倍率 ${Scene.S.cam.scale.toFixed(2)}`')); pg.context.close()
        pg = page(b, 'stage=C')
        for m in ['normal', 'fade', 'low', 'peek']:
            pg.evaluate(f"Lab.setMode('{m}')"); pg.mouse.move(900, 500); s = run(pg, 900, 1500); row(f'C 2倍 {m}', s)
        pg.click('#shade'); s = run(pg, 900, 300); row('C 2倍 peek＋人影', s); b.close()
    if 'turns' in what:
        b = start(); print('\n[回転] 1920×1080・2倍。回した直後の一枚にかかった時間 ms')
        for st in 'ABC':
            for t in ['noon', 'night']:
                out = []
                for q in ['&cold', '']:
                    pg = page(b, f'stage={st}&time={t}' + q); pg.wait_for_timeout(1200 if q else 3800)
                    r = pg.evaluate('''async()=>{const one=()=>new Promise(r=>{Lab.turn(1);requestAnimationFrame(()=>requestAnimationFrame(()=>r(Perf.turns.last)))});const a=[],b=[];for(let n=0;n<4;n++)a.push(await one());for(let n=0;n<40;n++)b.push(await one());b.sort((x,y)=>x-y);return [a,b[20],b[38]]}''')
                    out.append(r); pg.context.close()
                f = lambda l: ' '.join(f'{x:.0f}' for x in l)
                print(f'{st} {t}: 作り置きなし 初回 {f(out[0][0][:3])} ／ 作り置きあり 初回 {f(out[1][0][:3])} ／ 2周目以降 中央値 {out[1][1]:.1f} 95% {out[1][2]:.1f}', flush=True)
        b.close()
    if 'people' in what:
        b = start(FREE); print('\n[人数] C・2倍・昼、同期なし'); print(HEAD)
        pg = page(b, 'stage=C')
        for n in [0, 30, 50, 75, 100, 150]:
            pg.evaluate(f'Folk.setCount({n});Folk.share=1'); s = run(pg, 900, 700); row(f'{n} 人（全員が出歩く）', s, f"計算 {pg.evaluate('Folk.perf.ms'):.2f}ms")
        pg.evaluate('Folk.gather(true)'); s = run(pg, 1500, 100); row('150 人が一斉に広場へ', s)
        sim = pg.evaluate('''()=>{const l=[];Folk.gather(false);for(let n=0;n<1500;n++){const t=performance.now();Folk.update(1/60);l.push(performance.now()-t)}l.sort((a,b)=>a-b);return [l.reduce((a,b)=>a+b)/l.length,l[1425],l.at(-1)]}'''); print('住民の計算 150人 平均/95%/最大 ms', [round(x, 2) for x in sim])
        ed = pg.evaluate('''()=>{const b=Scene.S.board,l=[];for(let n=0;n<30;n++){let o;for(;;){o=b.shape('cottage',Math.floor(Math.random()*44),Math.floor(Math.random()*38),n&3,0);if(!b.refuse(o))break}const t=performance.now();b.edit('put',o);Folk.update(1/60);Scene.render(Folk.list,0);l.push(performance.now()-t);b.undo()}l.sort((a,b)=>a-b);return [l[15],l.at(-1)]}'''); print('家を一軒置いた直後の一枚（経路・前後関係・地面の作り直し込み） 中央値/最大 ms', [round(x, 1) for x in ed]); 
        print('経路の場 1枚あたり ms', round(pg.evaluate('Board.stats.ms/Board.stats.fields'), 3)); b.close()
    if 'memory' in what:
        b = start(); pg = page(b, 'stage=C'); pg.wait_for_timeout(2500)
        M = '''()=>{gc();return {heap:+(performance.memory.usedJSHeapSize/1048576).toFixed(1),art:+(Art.bytes/1048576).toFixed(1),kinds:Art.kinds,canvas:Art.count,ground:+(Ground.bytes/1048576).toFixed(1),chunks:Ground.chunks,seats:Art.seats}}'''
        print('\n[メモリ] MB'); print('はじめ', pg.evaluate(M))
        pg.evaluate('async()=>{for(let n=0;n<200;n++){Lab.turn(n%5?1:-1);await new Promise(r=>requestAnimationFrame(r))}}'); print('200回転後', pg.evaluate(M))
        pg.evaluate('async()=>{for(let n=0;n<200;n++){Lab.turn(n%5?1:-1);await new Promise(r=>requestAnimationFrame(r))}}'); print('400回転後', pg.evaluate(M))
        for r in range(2):
            pg.evaluate('''async()=>{for(const t of ['morning','dusk','night','noon'])for(const m of ['low','fade','peek','normal'])for(let v=0;v<4;v++){Lab.setTime(t);Lab.setMode(m);Lab.turn(1);await new Promise(r=>requestAnimationFrame(r))}for(const [i,j] of Towns.SPOTS.C.map(e=>[e[1],e[2]]))for(let v=0;v<4;v++){Lab.jump(i,j);Lab.turn(1);await new Promise(r=>requestAnimationFrame(r))}}'''); print(f'全時刻×全表示×4方向＋名所巡り {r + 1}周', pg.evaluate(M))
        pg.evaluate('''async()=>{for(let n=0;n<6;n++){Lab.open('ABC'[n%3],56,true);for(let k=0;k<20;k++){Lab.turn(1);await new Promise(r=>requestAnimationFrame(r))}}Lab.open('C',56,true)}'''); pg.wait_for_timeout(800); print('街を6回作り直したあと', pg.evaluate(M)); b.close()
    if 'phone' in what:
        # 実機ではない。画面の大きさと CPU の遅さだけをまねた参考値。
        b = start(); print('\n[スマホ相当の参考値] 390×844・画素比3・CPU を 4分の1／6分の1 に制限（実機ではない）'); print(HEAD)
        for rate in [4, 6]:
            for st in 'BC':
                pg = page(b, f'stage={st}&cold', 390, 844, rate, device_scale_factor=3, is_mobile=True, has_touch=True)
                for t in ['noon', 'night']:
                    pg.evaluate(f"Lab.setTime('{t}')"); s = run(pg, 1500, 1800); row(f'{st} {t} CPU1/{rate}', s)
                tr = pg.evaluate('''async()=>{const a=[];for(let n=0;n<8;n++){Lab.turn(1);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));a.push(Math.round(Perf.turns.last))}return a}'''); print('  回転 初回4回／2周目', tr[:4], tr[4:]); pg.context.close()
        b.close()
    if 'sight' in what:
        # 建物から2マス以内の歩けるマス・入口・家具が、通常表示でどれだけ見えるか。
        b = start(); pg = page(b, 'stage=B&cold')
        print('\n[見通し] 通常表示。数字は、見える割合 %（基本の向きだけ／一つの向きの平均／4方向のどれかで見える）')
        print('| 段階 | 街の中の地面 | 立っている人の頭 | 入口が見える | 椅子・花・街灯など小物 | 小物がどの向きでも隠れる数')
        print(pg.evaluate('''()=>{const out=[];for(const st of ['A','B','C']){const b=Towns.make(st,56);Scene.use(b);
          const hid=(v,pts,r,skip)=>{Scene.S.view=v;const s=new Set();let n=0;for(const p of pts){const one=new Set();Scene.cover([p],r,skip,one);if(one.size)n++}return n/pts.length};
          const near=new Set();for(const o of b.list())if(Specs.of[o.k].kit&&Specs.of[o.k].h>=45)for(let j=o.j-2;j<o.j+o.h+2;j++)for(let i=o.i-2;i<o.i+o.w+2;i++)if(b.open(i,j))near.add(i+','+j);
          const cells=[...near].map(e=>e.split(',').map(Number)),T={g:[0,0,0],p:[0,0,0],d:[0,0,0],s:[0,0,0]},add=(k,vis)=>{T[k][0]+=vis.reduce((a,b)=>a+b)/4;T[k][1]+=vis.some(e=>e>0)?1:0;T[k][2]+=vis[0]};let nd=0,ns=0,dark=0;
          for(const [i,j] of cells){const g=[],p=[];for(let v=0;v<4;v++){Scene.S.view=v;const q=View.project(i,j,v),r=Scene.cellRank(i,j);g.push(hid(v,[[q.x,q.y]],r)?0:1);p.push(hid(v,[[q.x,q.y-20]],r)?0:1)}add('g',g);add('p',p)}
          for(const o of b.list()){const c=Specs.of[o.k];
           if(c.kit&&c.doors.length&&c.h>=45){for(const [i,j] of b.doors(o)){nd++;const l=[];for(let v=0;v<4;v++){const front=((o.f+v)&3)<2,q=View.project(i,j,v);l.push(front&&!hid(v,[[q.x,q.y-8]],Scene.cellRank(i,j))?1:0)}add('d',l)}}
           if(!c.kit&&!c.tall&&c.cat!=='開拓'){ns++;const l=[];for(let v=0;v<4;v++){Scene.S.view=v;const q=View.project(o.ci,o.cj,v),r=Scene.rank(v).obj.get(o.id);l.push(hid(v,[[q.x,q.y-2],[q.x-5,q.y-6],[q.x+5,q.y-6],[q.x,q.y-11]],r,new Set([o.id]))<.5?1:0)}add('s',l);if(!l.some(e=>e))dark++}}
          const f=(k,n)=>(100*T[k][2]/n).toFixed(0)+'／'+(100*T[k][0]/n).toFixed(0)+'／'+(100*T[k][1]/n).toFixed(0);out.push('| '+[st,f('g',cells.length),f('p',cells.length),f('d',nd),f('s',ns),dark+' / '+ns].join(' | '))}return out.join('\\n')}''')); b.close()
