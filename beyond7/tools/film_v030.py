# 動きの確認用に、ゲームの中の住民を連続コマで撮り、1枚に並べる（検証用）
# 使い方: python tools/film_v030.py OUT.png SAVE.json 動き [動き ...]
#   動きは「種類」または「種類=説明」。種類は下の FIND の名前
import io, os, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
KEY = 'fumiato_gakemachi_beyond7_save_v1'
OUT, SAVE, KINDS = sys.argv[1], sys.argv[2], sys.argv[3:]
N = int(os.environ.get('N', '8')); GAP = int(os.environ.get('GAP', '4')); CW, CH = 176, 176; Z = 4
# 住民 a がその動きをしているか（M はゲームの移動の種類）
FIND = '''(k) => { const S = FMA.S, D = FM.D; const M = FM.World.M || {};
  const mv = { walk: 0, climb: 4, down: 5, stairs: 9, ladder: 10, lift: 11 };
  const ok = (a) => { if (a.hidden) return false; if (k in mv) return a.moveM === mv[k] && a.path; const an = FM.Render.poseName(S, a); return an === k; };
  for (let t = 0; t < 9000; t++) { const a = S.agents.find(ok); if (a) return { id: a.id, name: a.name, t: S.time }; FM.Sim.tick(S, 0.1); }
  return null; }'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); J = pg.evaluate; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///' + HERE + '/index.html'); pg.wait_for_timeout(500)
    J('([k, v]) => localStorage.setItem(k, v)', [KEY, open(SAVE, encoding='utf-8').read()])
    sheet = Image.new('RGB', (CW * N, CH * len(KINDS))); dr = ImageDraw.Draw(sheet)
    for r, k in enumerate(KINDS):
        J('FMA.hold(false); FMA.continueGame(); FMA.hold(true); FMA.S.hint = null; document.getElementById("hud").style.visibility = "hidden"; document.getElementById("toast").style.display = "none"')
        q = J(FIND, k)
        if not q: print('見つからない', k); continue
        J('(id) => { const a = FM.Sim.agentById(FMA.S, id); FMA.cam(a.x / 16, a.y / 16 - 1, %d); FM.Render.flush(FMA.S); FMA.step(12, 1/30); }' % Z, q['id'])
        J('(id) => { const a = FM.Sim.agentById(FMA.S, id); FMA.cam(a.x / 16, a.y / 16 - 1, %d); FMA.step(1, 1/30); }' % Z, q['id'])
        for i in range(N):
            im = Image.open(io.BytesIO(pg.screenshot(clip={'x': 640 - CW / 2, 'y': 360 - CH / 2 - 14, 'width': CW, 'height': CH}))).convert('RGB'); sheet.paste(im, (i * CW, r * CH)); J('FMA.step(%d, 1/30)' % GAP)
        dr.text((4, r * CH + 2), k + ' ' + q['id'], fill=(255, 255, 255)); print(k, q)
    sheet.save(OUT)
    e = J('FMA.err()'); print(e or '', errs[:3]); b.close()
