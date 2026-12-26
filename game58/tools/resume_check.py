# 「つづきから」の確認（v1.1.1）。閉じて開く／メニューから表紙へもどる、のどちらでも、いちばん新しい場所から続けられるか
#   python tools/resume_check.py
import json
from common import Game
KEY = 'opw58-nee-botam-v1'; bad = []; g = Game(); p = g.page
def check(name, cond, info=''): print('○' if cond else '×', name, info if not cond else ''); cond or bad.append(name)
btns = lambda: g.js("[...document.querySelectorAll('#title .btns button')].map(b=>b.textContent)")
at = lambda: g.js('[G.scene,G.phase]')
raw = lambda: json.loads(g.js("k=>localStorage.getItem(k)", KEY))
def click(t): p.click(f'#title .btns button:has-text("{t}")'); p.wait_for_timeout(300); g.step(.3)
def title(): p.click('#bMenu'); p.click('#sheet button:has-text("表紙へ")'); p.wait_for_timeout(300); g.step(.4)
def go(n): g.js("n=>{G.next(n)}", n); p.wait_for_timeout(300); g.step(.2); g.ready()
def put(d): g.js("([k,d])=>{G.noSave=true;d===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(d))}", [KEY, d]); g.open()
def letter(): g.until("!document.querySelector('#letter').classList.contains('off')", 12); p.wait_for_timeout(300); p.click('#letter .ft button'); g.ready()
def new(): put(None); click('はじめる'); letter()
def resume(name, want): check(name + '：「つづきから」が出る', btns()[0] == 'つづきから', btns()); click('つづきから'); check('　行き先', at() == want, at()); g.ready()

check('はじめて開いたときは「はじめる」だけ', btns()[0] == 'はじめる', btns())
new(); title(); resume('一章で表紙へ', ['s1', 0])
go('s2'); g.js("G.memo.mur='もこ'"); n = g.js('[G.known.length,G.log.length]'); title(); resume('はじめてから二章まで進み、表紙へ', ['s2', 0]); check('　ことば・履歴・メモも残る', g.js('G.known.length') == n[0] and g.js('G.log.length') >= n[1] and g.js('G.memo.mur') == 'もこ')
title(); g.open(); resume('表紙へもどってから、閉じて開く', ['s2', 0]); s2 = raw()
go('s3'); title(); resume('つづきから始めて三章まで進み、表紙へ', ['s3', 0]); s3 = raw()
g.open(); resume('表紙へもどらずに、閉じて開く', ['s3', 0])
g.js("G.known='bo tam gat ra tio mur luk nu lil hol io yom pin'.split(' ');G.start('s5',1)"); g.ready(); title(); resume('五章の途中', ['s5', 1])
g.js("G.start('s7')"); g.ready(); g.js("G.cleared=true;G.ends.all=1;G.save();G.start('field')"); g.ready(); title(); resume('あそび野から表紙へ', ['s7', 0])
title(); p.click('#title .btns button:has-text("はじめから")'); p.wait_for_timeout(100); p.click('#sheet button:has-text("はい")'); p.wait_for_timeout(300); g.step(.3); check('「はじめから」は一章から', at() == ['s1', 0], at()); letter(); title(); resume('　そのあと表紙へ', ['s1', 0])
# v1.1.0 までに表紙へもどって、行き先が消えた・古くなった保存
d = {k: v for k, v in s2.items() if k != 'scene'}; put(d); resume('行き先が消えた保存', ['s2', 0]); check('　ことば・履歴・メモも残る', g.js('G.known.length') == len(s2['known']) and g.js('G.memo.mur') == 'もこ')
put(dict(s3, scene='s2')); resume('行き先が古い保存', ['s3', 0])
put(dict(d, seen={})); check('一章もまだ見ていない保存は「はじめる」', btns()[0] == 'はじめる', btns())
check('JSエラーなし', not g.errors, g.errors); print('不合格' if bad else '合格', bad); g.close(); raise SystemExit(bool(bad))
