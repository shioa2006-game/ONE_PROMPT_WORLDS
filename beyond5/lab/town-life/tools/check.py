"""検証デモの自動検査。 python tools/check.py
Playwright（Python）と Edge を使う。二組の検査を別々のブラウザで同時に動かす。性能の測定（measure.py）とは同時に動かさないこと。"""
import pathlib, re, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
here = pathlib.Path(__file__).resolve().parent
SETS = {'check.js': 'stage=B&size=56', 'check_lab.js': 'town=port'}

def one(name):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); page = b.new_page(viewport={'width': 1280, 'height': 800}); errors = []
        page.on('pageerror', lambda e: errors.append(e.message)); page.goto((here.parent / 'index.html').as_uri() + '?' + SETS[name]); page.wait_for_timeout(1200)
        result = page.evaluate((here / name).read_text(encoding='utf-8')); b.close()
    for k, (good, note) in result.items(): print('OK ' if good else 'NG ', k, '—' if note else '', note)
    for e in errors: print('NG ', 'ページのエラー', e)

if len(sys.argv) > 1: one(sys.argv[1]); sys.exit()
jobs = [subprocess.Popen([sys.executable, __file__, n], stdout=subprocess.PIPE, stderr=subprocess.STDOUT) for n in SETS]
lines = [l for j in jobs for l in j.communicate()[0].decode('utf-8', 'replace').splitlines()]
# 描画の側が、計測や画面の部品を参照していないこと（依存は lab → render の一方向）。
back = [f.name for f in (here.parent / 'js/render').glob('*.js') if re.search(r'\b(Probe|Bench|Lab|Scenes|Towns|Folk)\b', re.sub(r'//.*|/\*.*?\*/', '', f.read_text(encoding='utf-8')))]
sim = [f.name for f in (here.parent / 'js/sim').glob('*.js') if re.search(r'\b(Probe|Bench|Lab|Scenes|Towns|Panels|Words|Crowd|Scene|Ground|Art|Kit|Looks|Buildings|View|document|window|localStorage|Date|Math\.random|performance)\b', re.sub(r'//.*|/\*.*?\*/', '', f.read_text(encoding='utf-8')))]
lines.append(('OK ' if not sim else 'NG ') + ' 街の計算が、画面・描画・実際の時計・ブラウザの乱数を参照していない ' + ' '.join(sim))
lines.append(('OK ' if not back else 'NG ') + ' 描画の部品が、計測・画面・行動の計算を参照していない ' + ' '.join(back))
print('\n'.join(lines))
bad = [l for l in lines if not l.startswith('OK ')]
print(f'{len(lines) - len(bad)} / {len(lines)} 件が合格'); sys.exit(bool(bad) or any(j.returncode for j in jobs))
