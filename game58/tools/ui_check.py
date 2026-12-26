# 画面の部品の確認（実際のクリックとキー操作）。 python tools/ui_check.py [line|panel|guide|size]
import sys
from common import Game
which = sys.argv[1] if len(sys.argv) > 1 else 'line'; bad = []
def check(name, cond, info=''):
    print('○' if cond else '×', name, info); cond or bad.append(name)
def begin(g, sc='s3', ph=0):
    g.js("([s,p])=>{G.known=Object.keys(Lang.WORDS);G.seen={cfirst:1,cswap:1,rumble:1,letter:1};G.start(s,p)}", [sc, ph]); g.ready()
line = lambda g: g.js("UI.comp().w.join(' ')")
if which == 'line':
    g = Game(); p = g.page; begin(g)
    g.click_words('gat ra tio'); check('札を押した順に文が並ぶ', line(g) == 'gat ra tio')
    p.locator('#slots .w').nth(2).click(); g.click_words('bo'); check('文のことばを押して入れ替え', line(g) == 'gat ra bo')
    p.locator('#slots .gap').nth(1).click(); g.click_words('nu tam'); check('すきまを押して続けて挿入', line(g) == 'gat nu tam ra bo')
    p.locator('#slots .w').nth(1).click(button='right'); check('右クリックで抜く', line(g) == 'gat tam ra bo')
    p.locator('#slots .w').nth(1).click(); p.click('#slots .w .x'); check('×で抜く', line(g) == 'gat ra bo')
    p.click('#bBlow'); g.until('G.speaking', 2, .05); check('ふいている間は「ふく」が押せない', p.is_disabled('#bBlow')); g.ready(); check('ふいた文が残る', line(g) == 'gat ra bo')
    sz = g.js("G.ent('steps').size"); check('とび石が大きくなった', sz == 1, sz); u = p.is_disabled('#bUndo')
    if not u: p.click('#bUndo'); check('もどすで元の大きさ', g.js("G.ent('steps').size") == 0)
    p.locator('#slots .w').nth(2).click(); g.click_words('mur'); check('ふいた後に一語だけ替えられる', line(g) == 'gat ra mur')
    g.js("UI.comp().spent=true"); g.click_words('io'); check('ふいた後に札を押すと新しい文', line(g) == 'io')
    p.click('#bClear'); check('けす', line(g) == '')
    p.keyboard.press('3'); p.keyboard.press('4'); p.keyboard.press('5'); check('数字キーで選ぶ', line(g) == 'gat ra tio'); p.keyboard.press('Backspace'); check('Backspaceで一語けす', line(g) == 'gat ra')
    p.keyboard.press('6'); p.keyboard.press('Enter'); g.until('G.speaking', 2, .05); check('Enterでふく', g.js('G.speaking')); g.ready(); p.keyboard.press('z'); check('Zでもどす', not g.js("G.ent('steps').a.fluffy"))
    g.js("UI.comp().w=[]"); g.click_words('gat ra bo'); p.click('#bBlow'); g.until('G.speaking', 2, .05); g.step(.3); g.click_words('gat ra nu bo'); p.click('#bBlow'); check('反応を待つ間に、次の文を予約できる', g.js("document.querySelector('#bBlow').classList.contains('wait')")); g.until("G.log.filter(q=>q.who==='me').pop().tokens.length===4", 12, .1); p.wait_for_timeout(50); g.ready(); check('予約した文が続けて吹かれた', g.js("G.ent('steps').size") == 0); p.click('#bClear')
    for w in ['bo'] * 12: p.keyboard.press('1')
    check('文は9語まで', len(line(g).split()) == 9, line(g)); g.shot('ui_long.png'); p.click('#bClear')
    for w, k in [('ra', 'raOnly'), ('gat nu', 'dangling'), ('gat ra tio ra mur', 'twice'), ('hol', 'none'), ('gat', 'look'), ('gat ra', 'noPred'), ('ra ra', 'twice'), ('nu nu gat', 'look')]:
        g.js("UI.comp().w=[]"); g.click_words(w); p.click('#bBlow'); g.until('G.speaking', 2, .05); g.ready(); kd = g.js("G.log.filter(q=>q.who==='me').pop().kind"); check(f'こわれた文でも止まらない：{w}', kd == k, kd)
    begin(g, 's3'); g.click_words('gat ra bo'); p.click('#bBlow'); check('渡りきると「先へ」が出る', g.until("!document.querySelector('#bGo').classList.contains('off')", 25)); g.ready(); g.js("UI.comp().w=[]"); g.click_words('lil ra gat'); p.click('#bBlow'); g.until('G.speaking', 2, .05); p.keyboard.press('ArrowRight'); g.step(.6); check('話の途中で「先へ」を押しても、結果を見せてから進む', g.js("G.scene==='s3'&&G.speaking")); check('そのあと次の章へ', g.until("G.scene==='s4'", 20)); check('途中の文は最後まで実行された', g.js("G.log.filter(q=>q.who==='me').pop().kind") == 'act')
    g.js("G.start('s3')"); g.step(.3); check('見たことのある実演は、はやおくりできる', 'はやおくり' in p.inner_text('#bGo')); p.click('#bGo'); check('はやおくり中', g.js('G.speed') == 6 and g.js('Sound.st.ff')); g.ready(); check('終わると元の速さ', g.js('G.speed') == 1 and not g.js('Sound.st.ff'))
    begin(g, 's5', 0); p.mouse.click(175, 450); check('谷の人を押すと前のことばが出る', g.js("!!G.bubble&&G.bubble.who==='baker'"), g.js("G.bubble&&G.bubble.who")); g.step(.2); g.shot('ui_replay.png')
elif which == 'panel':
    g = Game(); p = g.page; begin(g, 's3')
    for w in ['gat ra tio', 'mur ra luk', 'hol', 'mur']: g.js("UI.comp().w=[]"); g.click_words(w); p.click('#bBlow'); g.until('G.speaking', 2, .05); g.ready()
    p.click('#tiles .t[data-id=mur] .memo'); p.wait_for_timeout(200); p.fill('.memoed input', 'ふわふわ？'); g.shot('ui_note.png'); p.keyboard.press('Enter'); p.wait_for_timeout(150); check('メモが札に出る', p.inner_text('#tiles .t[data-id=mur] .memo') == 'ふわふわ？')
    p.keyboard.press('n'); p.wait_for_timeout(100); p.click('.tabs button:nth-child(2)'); g.shot('ui_sk.png'); p.click('.tabs button:nth-child(3)'); p.wait_for_timeout(300); g.shot('ui_letter.png'); p.keyboard.press('Escape'); check('Escで閉じる', p.eval_on_selector('#ov', 'e=>e.classList.contains("off")'))
    p.click('#bHint'); p.wait_for_timeout(350); g.shot('ui_hint.png'); a = p.inner_text('#hint p'); p.click('#bHint'); check('ヒントが段階的に進む', p.inner_text('#hint p') != a); p.click('#hint button')
    p.click('#bMenu'); p.wait_for_timeout(200); g.shot('ui_menu.png'); p.locator('#sheet input[type=checkbox]').nth(1).check(); check('てきぱき', g.js('G.opt.fast')); p.locator('#sheet input[type=range]').first.fill('0.2'); check('音量', abs(g.js('Sound.st.bgm') - .2) < .01); p.click('#sheet button:has-text("つづける")')
    p.keyboard.press('m'); check('Mで消音切替', g.js('G.opt.mute') is False)
    p.click('#bRestart'); p.wait_for_timeout(150); g.shot('ui_confirm.png'); p.click('#sheet button:has-text("はい")'); check('もう一度見る', not g.js('G.control')); g.ready(); check('やりなおし後に物が元どおり', not g.js("G.ent('steps').a.sky"))
    g.open(); p.click('#title .btns button:has-text("つづきから")'); p.wait_for_timeout(300); check('続きから・メモが残る', g.js("G.scene==='s3'&&G.memo.mur==='ふわふわ？'&&G.opt.fast"))
    g.ready(); p.click('#bMenu'); p.click('#sheet button:has-text("表紙へ")'); p.wait_for_timeout(300); g.step(1); g.shot('ui_title2.png'); p.click('#title .btns button:has-text("はじめから")'); p.wait_for_timeout(100); p.click('#sheet button:has-text("はい")'); p.wait_for_timeout(300); g.step(.5); check('はじめから', g.js("G.scene==='s1'&&G.known.length===0"))
elif which == 'guide':  # 通じなかった理由、進み具合に合わせたヒント、願いが戻ったときの説明、章のあとの寄り道
    g = Game(); p = g.page; narr = lambda: g.js("(e=>e.classList.contains('off')?'':e.textContent)(document.querySelector('#narr'))")
    def hint():
        p.click('#bHint'); t = p.inner_text('#hint p'); p.click('#hint button'); return t
    def say(w, wait=True):
        g.js("UI.comp().w=[]"); g.click_words(w); p.click('#bBlow'); g.until('G.speaking', 2, .05); g.until('!G.speaking&&!G.busy', 14, .1); g.step(.1)
    begin(g, 's2'); say('luk ra tio'); t = narr(); check('見つからないとき、どのことばかを言う', 'ルカ' in t and '見あたらない' in t, t); g.shot('gd_none.png')
    say('gat luk ra tio'); t = narr(); check('　二語のうち片方だけ見つからないとき', '《ルカ》' in t, t); say('gat mur ra tio'); t = narr(); check('　両方あるが重なりがないとき', '見くらべて' in t, t)
    say('gat ra'); t = narr(); check('つづきを待つとき', 'つづき' in t, t); say('gat ra tio ra mur'); t = narr(); check('こんがらがったとき', 'こんがら' in t, t)
    begin(g, 's5', 0); a = hint(); check('五章昼：はじめのヒントはパン', 'パン屋' in a, a); say('gat ra mur'); g.step(1); b = hint(); check('　パンがかなうと、鐘の話に変わる', 'パン屋さんは、石' not in b and '鐘つき' in b, b)
    say('gat tio ra pin'); g.step(.4); t = narr(); check('　くぐもった鐘のわけを言う', 'くぐもって' in t, t); c = hint(); check('　ヒントも、くぐもった鐘の話に変わる', 'くぐもって' in c, c); g.shot('gd_bell.png')
    say('gat tio ra nu mur'); check('　毛をとると「夕方へ」が出る', g.until("!document.querySelector('#bGo').classList.contains('off')", 10)); d = hint(); check('　かなったあとのヒントは、先へ行けること', '先へ' in d, d)
    begin(g, 's5', 1); say('yom ra luk'); g.step(1); e = hint(); check('五章夕：残りの願い（かかし）のヒント', '庭師' in e, e); say('yom ra tam'); g.step(.4); t = narr(); check('　かなった木の願いが戻ったわけを言う', '歩かない' in t, t); f_ = hint(); check('　ヒントも木の話に変わる', '木まで' in f_, f_); g.shot('gd_tree.png')
    begin(g, 's4'); say('io ra tio'); t = narr(); check('四章：手紙のことばだと気づかせる', '手紙' in t, t)
    begin(g, 's6'); g.js("G.ent('giant').a.sound"); say('gat ra tio'); check('六章：終わっても、自分で進むまで待つ', g.until("!document.querySelector('#bGo').classList.contains('off')", 30) and g.js("G.scene==='s6'")); g.ready()
    say('bo tam ra nu bo'); t = narr(); check('　寄り道：ボータムへの頼みに、つらそうにせず答える', 'まつりで' in t, t); g.shot('gd_s6.png'); say('gat ra lil'); g.step(3); check('　寄り道：岩山をぬらしても、背負いなおしにならない', '首を ふった' not in narr() and g.js("G.scene==='s6'")); p.click('#bGo'); check('　先へ', g.until("G.scene==='s7'", 20)); g.ready()
    g.js("UI.comp().w=[]"); [g.js("k=>dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))", k) for k in ['1', '0', '-', '^', '\\']]; check('札に書いてあるキーが全部きく', line(g) == 'bo hol io yom pin', line(g))
else:
    for w, h in [(1024, 640), (1366, 768), (1920, 1080), (900, 900)]:
        g = Game(w, h); begin(g, 's5', 0); g.click_words('nu tio gat ra mur'); g.page.wait_for_timeout(200); g.shot(f'size_{w}x{h}.png')
        r = g.js("(()=>{const r=document.getElementById('root').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)})()"); check(f'{w}x{h} で全体が収まる', r[0] >= -1 and r[1] >= -1 and r[2] <= w + 1 and r[3] <= h + 1, r)
        o = g.js("[...document.querySelectorAll('#tiles .t,#slots .w,#panel button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className+e.textContent.slice(0,6))"); check('  文字のはみ出しなし', not o, o); bad += g.errors; g.close()
    g = None
if g: check('JSエラーなし', not g.errors, g.errors); g.close()
print('合格' if not bad else '不合格 ' + str(bad))
