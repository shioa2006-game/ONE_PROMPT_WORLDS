# 検証用の共通部品：ゲームを Edge（ヘッドレス）で開き、物語の時間を手で進める
# 使い方：python -m pip install playwright 済みの環境で、各 *_check.py / solve.py から読み込む
import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()
OUT = pathlib.Path(os.environ.get('G58_OUT', ROOT / 'tools' / '_out'))
sys.stdout.reconfigure(encoding='utf-8')

class Game:
    def __init__(self, w=1280, h=720, headless=True, manual=True):
        self.pw = sync_playwright().start()
        self.browser = self.pw.chromium.launch(channel='msedge', headless=headless)
        self.page = self.browser.new_page(viewport={'width': w, 'height': h})
        self.errors = []
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        self.page.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' else None)
        self.manual = manual
        self.open()
    def open(self):
        self.page.goto(URL); self.page.wait_for_timeout(250)
        if self.manual: self.js('G.hold=true;G.opt.mute=true;Sound.st.mute=true;G.fastWipe=true')
    def js(self, code, arg=None): return self.page.evaluate(code, arg)
    def step(self, sec):
        self.js('''async s=>{const n=Math.round(s*60);for(let i=0;i<n;i++){G.step(1,0,true);await 0;await 0;await 0;await 0;}G.step(0);}''', sec)
    def until(self, cond, limit=60, dt=0.5):
        t = 0
        while t < limit:
            if self.js(cond): return True
            self.step(dt); t += dt; self.page.wait_for_timeout(1)
        return self.js(cond)
    def ready(self, limit=60): return self.until('G.control&&!G.busy&&!G.speaking', limit)
    def click_words(self, words):
        for w in words.split(): self.page.click(f'#tiles .t[data-id={w}] .m')
    def shot(self, name): OUT.mkdir(parents=True, exist_ok=True); self.page.screenshot(path=str(OUT / name))
    def close(self): self.browser.close(); self.pw.stop()

def kana(tokens):
    K = dict(bo='ボー', tam='タム', gat='ガト', ra='ラ', tio='ティオ', mur='ムル', luk='ルカ', nu='ヌ', lil='リリ', hol='ホロ', io='イオ', yom='ヨモ', pin='ピノ')
    return ' '.join(K[t] for t in (tokens.split() if isinstance(tokens, str) else tokens))
