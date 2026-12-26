# くり返しの一文にかかる時間（物語時間＝等速の実時間）：吹きはじめから、次を吹けるようになるまで
from common import Game, kana
g = Game(); g.js("(()=>{G.noSave=true;G.known=Object.keys(Lang.WORDS);G.start('field')})()"); g.ready()
for fast in (False, True):
    g.js('f=>{G.opt.fast=f}', fast)
    for s in ['mur', 'gat ra bo', 'gat ra nu bo', 'nu tio mur ra luk', 'ra tio', 'ra nu tio', 'gat mur', 'bo tam ra pin']:
        g.js("()=>{UI.comp().spent=true}"); t = g.js('G.t'); g.js("t=>G.speak(t)", s.split()); g.step(.1)
        while g.js('G.busy||G.speaking'): g.step(.05)
        print('てきぱき' if fast else 'ふつう　', kana(s), '%.1f秒' % (g.js('G.t') - t))
g.close()
