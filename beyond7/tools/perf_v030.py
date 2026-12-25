# 描画の重さを測る（検証用）。前の版（FM_ROOT）と同じセーブ・同じ場面で、1コマの処理時間と画面の更新間隔を記録する。
# 使い方: python tools/perf_v030.py SAVEDIR [場面名の一部 ...]
#   FM_ROOT=前の版のフォルダ、GPU=0（ソフトウェア描画）、VW / VH / DPR、SEC=1場面の秒数
import json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
ROOT = os.environ.get('FM_ROOT', HERE).replace('\\', '/')
KEY = 'fumiato_gakemachi_beyond7_save_v1'
VW = int(os.environ.get('VW', '1920')); VH = int(os.environ.get('VH', '1080')); DPR = float(os.environ.get('DPR', '1')); SEC = float(os.environ.get('SEC', '3'))
SAVES = sys.argv[1]; WANT = sys.argv[2:]
# 名前, セーブ, 時刻, (x, y, 倍率), 追加
SC = [
    ('開始直後の浜', 'start', 9.5, (36, 90, 2), {}),
    ('発展した町', 'town', 11, (108, 20, 2), {}),
    ('坑道と家', 'town', 11, (92, 66, 2), {}),
    ('広域（等倍）', 'town', 14, (100, 60, 1), {}),
    ('最も寄った状態', 'town', 11, (106, 22, 99), {}),
    ('夜の町', 'town', 21.5, (108, 20, 2), {}),
    ('夜市', 'town', None, (86, 19, 2), {'market': 1}),
    ('夜市・広域', 'town', None, (100, 40, 1), {'market': 1}),
    ('高速スクロール', 'town', 11, (60, 60, 2), {'pan': 1}),
    ('最大速度', 'town', 11, (108, 20, 2), {'speed': 3}),
    ('鑑賞モード', 'town', 17.4, (108, 20, 2), {'view': 1}),
]
MEASURE = '''(o) => new Promise(done => {
  const R = FM.Render.R, js = [], gap = []; let last = 0, t0 = 0, n = 0, x0 = R.cam.x;
  if (o.speed) FM.UI.setSpeed(o.speed); else FM.UI.setSpeed(1);
  const f = (ts) => {
    if (!t0) t0 = ts; if (last) gap.push(ts - last); last = ts;
    if (o.pan) { const q = ((ts - t0) / 1000 * 900) % 4400; R.cam.x = q < 2200 ? q : 4400 - q; R.cam.y = 200 + Math.sin(ts / 900) * 300 + 300; FM.Render.clampCam(); }
    const a = performance.now(); FMA.step(1, 1 / 60); js.push(performance.now() - a); n++;
    if (ts - t0 < o.ms) requestAnimationFrame(f); else {
      const q = (v, p) => { const s = v.slice().sort((a, b) => a - b); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1); };
      done({ fps: +(1000 * gap.length / gap.reduce((a, b) => a + b, 0)).toFixed(1), js50: q(js, 0.5), js95: q(js, 0.95), jsMax: q(js, 1), gap95: q(gap, 0.95), gapMax: q(gap, 1), long: gap.filter(v => v > 34).length, zd: +R.zd.toFixed(2), mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 });
    }
  };
  requestAnimationFrame(f);
})'''
def main():
    args = ['--disable-gpu', '--disable-accelerated-2d-canvas'] if os.environ.get('GPU') == '0' else ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=args)
        ctx = b.new_context(viewport={'width': VW, 'height': VH}, device_scale_factor=DPR); pg = ctx.new_page(); J = pg.evaluate; logs = []
        pg.on('pageerror', lambda e: logs.append(str(e)))
        pg.goto('file:///' + ROOT + '/index.html'); pg.wait_for_timeout(600)
        print('描画:', J("(() => { const c = document.createElement('canvas').getContext('webgl'); if (!c) return 'WebGLなし'; const e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : '不明'; })()"), VW, 'x', VH, 'dpr', DPR)
        cur = None
        for name, save, hour, cam, o in SC:
            if WANT and not any(w in name for w in WANT): continue
            J('([k, v]) => localStorage.setItem(k, v)', [KEY, open(os.path.join(SAVES, save + '.json'), encoding='utf-8').read()])
            t = J('(() => { FMA.hold(false); FMA.continueGame(); FMA.hold(true); FMA.S.hint = null; return 0; })()')
            if hour is not None: J('''(h) => { const S = FMA.S; let t = Math.floor(S.time / 24) * 24 + h; if (t < S.time) t += 24; while (S.time < t) FM.Sim.tick(S, 0.1); }''', hour)
            if o.get('market'): J("() => { const S = FMA.S; for (let k = 0; k < 60000 && S.market.state !== 'on'; k++) FM.Sim.tick(S, 0.1); for (let k = 0; k < 10; k++) FM.Sim.tick(S, 0.1); }")
            z = cam[2] if cam[2] < 90 else J('Math.max.apply(null, FM.Render.zoomLevels ? FM.Render.zoomLevels() : [6])')
            J('FMA.cam(%f, %f, %f)' % (cam[0], cam[1], z * (DPR if cam[2] < 90 else 1)))
            first = J('(() => { const a = performance.now(); FMA.step(1, 1/60); return +(performance.now() - a).toFixed(1); })()')
            J('FMA.step(30, 1/60)'); pg.wait_for_timeout(300)
            if o.get('view'): J('if (FM.UI.setViewing) FM.UI.setViewing(true)')
            r = J(MEASURE, dict(o, ms=SEC * 1000)); r['first'] = first
            if o.get('view'): J('if (FM.UI.setViewing) FM.UI.setViewing(false)')
            print('%-10s fps %5.1f  JS 中央 %5.1f / 95%% %5.1f / 最大 %6.1f ms  間隔95%% %5.1f 最大 %6.1f  34ms超 %d  最初の1コマ %s  倍率 %s  JSメモリ %dMB' % (name, r['fps'], r['js50'], r['js95'], r['jsMax'], r['gap95'], r['gapMax'], r['long'], r['first'], r['zd'], r['mem']), flush=True)
        for l in logs[:5]: print(l[:300])
        b.close()
if __name__ == '__main__': main()
