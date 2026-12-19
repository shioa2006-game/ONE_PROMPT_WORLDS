"""実際の GPU で、画面の止まり（1コマの最大時間）を測る。

ふつうの headless では GPU を使わず、CPU の時間しか見えないため、GPU で重い描き方（canvas の filter など）を見逃す。
ここでは Edge を GPU つきで動かし、requestAnimationFrame の間隔を測る。

使い方: python tools/gpu_check.py <途中の保存データのフォルダ（tools/make_states.js の出力）>
  start_exp.json（最初の旅：霧がいちばん多い）と late_party.json（終盤の丘）を使う。
  1コマが 100ms をこえたら問題として数える。
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file:///' + os.path.join(os.path.dirname(HERE), 'index.html').replace('\\', '/')
STATES = sys.argv[1] if len(sys.argv) > 1 else '.'
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
LIMIT_MS = 100

FRAMES = r'''async ([secs, setup]) => {
  if (setup) eval(setup);
  const ts = []; const t0 = performance.now();
  await new Promise((res) => { function f(t) { ts.push(t); if (t - t0 < secs * 1000) requestAnimationFrame(f); else res(); } requestAnimationFrame(f); });
  const d = ts.slice(1).map((t, i) => t - ts[i]).sort((a, b) => a - b);
  return { fps: +(d.length / secs).toFixed(1), max: Math.round(d[d.length - 1]) };
}'''

# 帰れる範囲で、いちばん北の見えているマス（3〜6歩）へ歩く
WALK_TARGET = r'''(function () {
  var S = __kj.state(), ex = S.exp, E = KJ.E, ab = E.abilities(S, ex.members), best = -1, by = 99;
  for (var id = 0; id < KJ.D.W * KJ.D.H; id++) {
    if (!S.map.rev[id] || id === ex.pos) continue;
    var p = E.findPath(S, ex.pos, id, ab);
    if (!p || p.length < 3 || p.length > 6) continue;
    var r = Math.floor(id / KJ.D.W);
    if (r < by) { by = r; best = id; }
  }
  return best;
})()'''

SIZES = [('1280x720 x1', 1280, 720, 1), ('1920x1080 x1', 1920, 1080, 1),
         ('1920x1080 x1.5', 1920, 1080, 1.5), ('2560x1440 x1.5', 2560, 1440, 1.5)]


def main():
    problems = []
    with sync_playwright() as p:
        for label, vw, vh, dsf in SIZES:
            b = p.chromium.launch(channel='msedge', args=GPU)
            ctx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=dsf)
            pg = ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)

            def load(name):
                pg.goto(URL)
                pg.evaluate("t => localStorage.setItem('kakeiju47_save_v1', t)", open(os.path.join(STATES, name), encoding='utf-8').read())
                pg.reload()
                pg.wait_for_timeout(800)
                pg.locator('button', has_text='つづきから').first.click()
                pg.wait_for_timeout(1500)
                for _ in range(3):
                    loc = pg.locator('.hint button')
                    if loc.count() and loc.first.is_visible():
                        loc.first.click()
                        pg.wait_for_timeout(200)

            pg.goto(URL)
            pg.wait_for_timeout(800)
            r = {'gpu': pg.evaluate("(function(){var g=document.createElement('canvas').getContext('webgl'); var e=g&&g.getExtension('WEBGL_debug_renderer_info'); return e? g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?';})()")[:40]}
            r['title'] = pg.evaluate(FRAMES, [2, None])
            load('start_exp.json')
            r['canvas'] = pg.evaluate('document.querySelector("canvas").width')
            r['map'] = pg.evaluate(FRAMES, [2, None])
            r['fog_redraw'] = pg.evaluate(FRAMES, [1.5, 'KJ.W.fogDirty = true;'])
            tgt = pg.evaluate(WALK_TARGET)
            pt = pg.evaluate('__kj.hex(%d)' % tgt)
            pg.mouse.click(pt['x'], pt['y'])
            r['walk'] = pg.evaluate(FRAMES, [3, None])
            load('late_party.json')
            r['hill'] = pg.evaluate(FRAMES, [2, None])
            b.close()
            for k, v in r.items():
                if isinstance(v, dict) and v['max'] > LIMIT_MS:
                    problems.append('%s %s: %dms' % (label, k, v['max']))
            problems += ['%s: %s' % (label, e[:120]) for e in errs]
            print(label, json.dumps(r, ensure_ascii=False))
    print('PROBLEMS:', len(problems))
    for x in problems:
        print('  ', x)


if __name__ == '__main__':
    main()
