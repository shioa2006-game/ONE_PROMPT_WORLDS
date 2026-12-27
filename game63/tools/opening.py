"""タイトル、音量、キー入力と初期会話の復帰。"""
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 browser=w.chromium.launch(channel='msedge' if 'edge' in sys.argv else None,headless=True)
 page=browser.new_page(viewport={'width':1440,'height':900})
 page.set_default_timeout(4000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((root/'index.html').as_uri())
 page.wait_for_timeout(650)
 if 'pictures' in sys.argv:page.locator('main').screenshot(path=str(root/'tools'/'preview.png'))
 def play(s):page.locator(f'[data-act="{s}"]').first.click()
 play('settings')
 for k in ['sfx','music']:
  e=page.locator(f'input[data-volume={k}]')
  before=int(e.input_value())
  e.focus()
  e.press('ArrowRight')
  assert int(e.input_value())==before+1
 play('close')
 play('new')
 page.keyboard.press('Space')
 text=page.locator('.speech').inner_text()
 page.reload()
 play('continue')
 assert text==page.locator('.speech').inner_text()
 assert not errors
 print('OK',browser.version)
 browser.close()
