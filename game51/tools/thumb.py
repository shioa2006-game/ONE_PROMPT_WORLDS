# ギャラリー用サムネイル（1280×720 と 640×360 の WebP）を題字の画面から作る: python tools/thumb.py
import sys, io; sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent))
from pw import Game, root
from PIL import Image
g = Game(w=1280, h=720).ready(); g.wait(1600); im = Image.open(io.BytesIO(g.pg.screenshot(type='png'))).convert('RGB'); g.close()
D = root.parent / 'assets/thumbs'; im.save(D / 'game51.webp', quality=88, method=6); im.resize((640, 360), Image.LANCZOS).save(D / 'game51-640.webp', quality=86, method=6); print(im.size)
