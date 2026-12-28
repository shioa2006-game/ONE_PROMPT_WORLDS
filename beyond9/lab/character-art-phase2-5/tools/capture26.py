"""2.5 と 2.6 を別フレームで実行して撮影。--base に旧デモのフォルダを指定する。"""
import argparse
import base64
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--base', type=Path, required=True)
parser.add_argument('--out', type=Path, default=root/'docs'/'phase26')
parser.add_argument('--legacy', action='store_true', help='同じソフトウェア描画で旧三人の画素だけを比較')
parser.add_argument('--video', action='store_true')
parser.add_argument('--review', action='store_true', help='0.1 秒ごとの一覧も出力する')
args = parser.parse_args()
out = args.out
out.mkdir(exist_ok=True, parents=True)

# 目の設計位置を基準に拡大する。前後で同じ画角を使い、頭頂の高さで揃え直さない。
board = """
window.drawBoard=({tiles,cols,w,h,bar})=>{
 const cv=document.getElementById('board'), c=cv.getContext('2d');
 const W=w*cols,H=(h+bar)*Math.ceil(tiles.length/cols);
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 c.fillStyle='#fffaf2';c.fillRect(0,0,W,H);
 tiles.forEach(({version,state,crop,caption},i)=>{
   const C=frames[version].Cast;
   const s=C.state(state);
   if(s.mode==='dialog')s.place=C.lines[s.pair][2];
   c.save();c.translate(i%cols*w,Math.floor(i/cols)*(h+bar));
   if(bar){
     c.fillStyle=version?'#105358':'#463849';c.fillRect(0,0,w,bar);
     c.font='bold 16px "Yu Gothic UI",sans-serif';c.fillStyle='#fff9e4';
     c.fillText('Phase 2.'+(version?6:5)+'   /   '+(caption||s.t.toFixed(2)+' s'),14,23);
   }
   c.translate(0,bar);c.beginPath();c.rect(0,0,w,h);c.clip();
   if(crop){
     const [span,dy,dx=0]=crop,k=w/span;
     C.actor(c,s.id,w*.5-dx*k,h*.5+(1004-C.roster[s.id].eye-dy)*k,1000*k,{...s,shadow:false});
   }else C.art(c,w,h,s);
   c.restore();
 });
}
"""

movie = """async spec=>{
 const cv=document.getElementById('board');
 const stream=cv.captureStream(30);
 const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:4800000});
 const chunks=[];rec.ondataavailable=e=>chunks.push(e.data);
 const done=new Promise(resolve=>rec.onstop=resolve);
 const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 await tick();rec.start();const start=await tick();
 for(let t=0;;t=Math.min(4,((await tick())-start)/1000)){
   spec.tiles.forEach(a=>a.state.t=t);
   drawBoard(spec);
   if(t===4)break;
 }
 await tick();rec.stop();await done;stream.getTracks().forEach(t=>t.stop());
 const blob=new Blob(chunks,{type:rec.mimeType});
 const file=new FileReader();file.readAsDataURL(blob);
 return new Promise(resolve=>file.onload=()=>resolve(file.result.split(',')[1]));
}"""


def tile(version, actor=None, time=0, crop=None, caption='', **s):
    if actor:
        s.update(id=actor)
        s.setdefault('pose', 'unique')
    return dict(version=version, state=dict(t=time, still=not time and not actor, **s),
                crop=crop, caption=caption)


def capture(name, tiles, cols, w, h, bar=34, video=False):
    width, height = cols*w, ((len(tiles)+cols-1)//cols)*(h+bar)
    page.set_viewport_size(dict(width=width, height=height))
    spec = dict(tiles=tiles, cols=cols, w=w, h=h, bar=bar)
    page.evaluate('spec=>drawBoard(spec)', spec)
    if video:
        (out/(name+'.webm')).write_bytes(base64.b64decode(page.evaluate(movie, spec)))
    else:
        page.screenshot(path=out/(name+'.jpg'), type='jpeg', quality=94)
    assert not errors, errors


def sequence(name, actor, times, crop, width=300, height=336, **kwargs):
    tiles = [tile(v, actor, t, crop, **kwargs) for v in (0, 1) for t in times]
    capture(name, tiles, len(times), width, height)


def comparisons():
    for trim, w, h in [('full', 592, 1040), ('face', 650, 640), ('upper', 660, 680)]:
        capture('mirea-'+trim, [tile(v, mode='one', id='mirea', trim=trim,
                                      caption='ミレア') for v in (0, 1)], 2, w, h)
    sequence('axel', 'axel', [.8, 1, 1.74, 2, 2.3, 2.8, 3], [370, -15, -29], 294, 335)
    sequence('mirea', 'mirea', [.8, 1.15, 1.65, 2, 2.55, 3.1], [510, 54, 58], 350, 375)
    sequence('morten', 'morten', [.9, 1.14, 1.34, 1.5, 2, 2.5], [468, 97, 32], 345, 357)
    sequence('tera', 'tera', [.7, 1.05, 2, 3.15, 3.45], [210, 156, 125], 320, 300)
    capture('tera-cast', [tile(v, 'tera', 2, [198, 132, -130 if flip else 130],
                               '構える・反転' if flip else '構える', flip=flip, pose='cast')
                          for v in (0, 1) for flip in (False, True)], 2, 500, 365)
    for actor in new:
        sequence('return-'+actor, actor, [3.1, 3.3, 3.4, 3.5, 3.6, 3.75, 3.9], [220, 5], 247, 199)
    capture('duel', [tile(v, time=t, mode='show', show=2)
                     for v in (0, 1) for t in (7.99, 8)], 2, 864, 486)
    if args.video:
        for actor, crop in [('axel', [473, 61, -42]), ('mirea', [538, 84, 57]),
                            ('morten', [555, 128, 31]), ('tera', [480, 106])]:
            capture(actor, [tile(v, actor, 0, crop) for v in (0, 1)], 2, 620, 660, video=True)
    if args.review:
        for actor in new:
            capture('review-'+actor, [tile(1, actor, j/10, [565, 103]) for j in range(41)],
                    7, 224, 228)


def screenshot(name, w, h, ui=False, **s):
    page.set_viewport_size(dict(width=w, height=h))
    page.evaluate("""async ([s,ui])=>{
        document.body.classList.toggle('clean',!ui);
        lab.render({...s,still:!s.t});
        await document.fonts.ready;
        await new Promise(r=>requestAnimationFrame(()=>{lab.paint();r()}));
    }""", [s, ui])
    page.screenshot(path=out/(name+'.jpg'), type='jpeg', quality=93)
    assert not errors, errors


with sync_playwright() as pw:
    flags = ['--disable-accelerated-2d-canvas'] if args.legacy else []
    browser = pw.chromium.launch(channel='msedge', args=flags)
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content('<style>body{margin:0;overflow:hidden}iframe{display:none}</style>'
                     '<canvas id="board"></canvas><iframe></iframe><iframe></iframe>')
    for fr, folder in zip(page.frames[1:], (args.base.resolve(), root)):
        for src in re.findall(r'<script[^>]* src="([^"]+)"', (folder/'index.html').read_text('utf-8')):
            if src != 'desk.js':
                fr.add_script_tag(path=str(folder/src))
    assert not errors, errors
    if args.legacy:
        result = page.evaluate("""()=>{
          const c=frames[1].HV.pen.canvas(276,334).getContext('2d',{willReadFrequently:true});
          let count=0;
          for(const id of ['fin','lotta','nils'])for(const pose of Object.keys(frames[1].Cast.poses))
            for(const gear of [true,false])for(const t of [.8,1.2,1.6,2,2.4,3.3,3.4,3.6,4]){
              const render=i=>{
                c.reset();c.save();
                frames[i].Cast.actor(c,id,138,314,298,{pose,mood:'normal',gear,t});
                c.restore();return c.getImageData(0,0,276,334).data;
              };
              const a=render(0),b=render(1);
              for(let j=0;j<a.length;j++)if(a[j]!==b[j])throw Error([id,pose,gear,t,j].join('/'));
              count++;
            }
          return count;
        }""")
        assert result == 540 and not errors, (result, errors)
        print('既存三人の描画一致', result)
        browser.close()
        raise SystemExit(0)
    page.add_script_tag(content=board)
    new = page.evaluate('frames[1].Cast.groups.new')
    comparisons()
    page.goto((root/'index.html').as_uri())
    ids = page.evaluate('Cast.all')
    screenshot('lineup', 1936, 1160)
    screenshot('students', 1740, 783, roster=ids[:5], arrange='row')
    screenshot('friends', 1500, 810, roster=ids[:3]+['mirea'], arrange='row')
    for view in ['color', 'gray', 'shadow']:
        screenshot('pair-'+view, 1340, 684, mode='faces', roster=['lotta', 'mirea'], view=view)
    for pair, line, t in [(0, 0, 1.61), (1, 4, 1.54), (3, 3, 2), (5, 2, 2)]:
        place = page.evaluate('i=>Cast.lines[i][2]', pair)
        screenshot('talk-'+str(pair), 1440, 810, mode='dialog', place=place, pair=pair, line=line, t=t)
    for place, n, size in [('court', 6, 115), ('class', 9, 110), ('forest', 3, 100)]:
        screenshot(place, 1440, 810, mode='field', place=place, people=n, size=size, lod=1, names=False)
    screenshot('desk', 1363, 936, ui=True, mode='one', trim='upper', id='mirea', pose='unique', t=2)
    browser.close()
    print('OK', out)
