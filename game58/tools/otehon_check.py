# お手本・さっきの できごと・ヒントの確認（v1.1.0）。実際のクリックで動かし、記録と世界を突きあわせる。
#   python tools/otehon_check.py [ch1|ch2|record|place|chapters|save|size]   （size は 1920 1366 のように幅をしぼって分けられる）
import sys, json, random
from common import Game, kana
which = sys.argv[1] if len(sys.argv) > 1 else 'ch1'; bad = []
ALL = 'bo tam gat ra tio mur luk nu lil hol io yom pin'.split(); KNOWN = dict(s1=5, s2=8, s3=9, s4=11, s5=13, s6=13, s7=13, field=13)
def check(name, cond, info=''): print('○' if cond else '×', name, info if (info != '' and (not cond or len(str(info)) < 90)) else ''); cond or bad.append(name)
def start(sc, ph=0, known=None):
    g.js("([s,p,k])=>{G.known=k;G.seen=Object.assign(G.seen||{},{letter:1,cfirst:1,cswap:1,cput:1});G.start(s,p)}", [sc, ph, ALL[:known or KNOWN[sc]]]); g.step(.1)
def blow(): p.click('#bBlow'); g.until('G.speaking', 2, .05)
def say(w, extra=.2): p.wait_for_timeout(5); g.js("document.querySelector('#bClear').click()"); g.click_words(w); blow(); g.until('!G.speaking&&!G.busy', 20, .1); g.step(extra)
line = lambda: g.js("UI.comp().w.join(' ')")
HOOK = "(()=>{window.HEARD=[];const f=UI.logged;UI.logged=(e,r)=>{HEARD.push(e.who+'|'+e.tokens.join(' '));return f(e,r)}})()"
L = lambda: g.js("(()=>{const l=Otehon.lists(),d=z=>{const q=Otehon.dec(z);return [q.sp,World.ATTRS.filter(k=>q.a[k]),q.size-q.base]},e=q=>({i:q.i,w:q.w,t:q.t,s:q.s,k:q.k,n:q.n,m:q.m,o:!!q.o,c:q.c.map(z=>z.map(d))});return {demo:l.demo.map(e),mine:l.mine.map(e),view:l.view,undone:l.undone,last:l.last.map(q=>({w:q.w,t:q.t.join(' '),k:q.k,n:q.n,m:q.m,miss:q.miss,c:q.list.map(z=>[d(z.b),d(z.s),z.ch])}))}})()")
slot = lambda k: g.js("k=>{const s=document.querySelector(`#oth .os[data-k=${k}]`);return s.style.display==='none'?null:{t:[...s.querySelectorAll('.ow .tx span')].map(e=>e.textContent).join(' '),tag:s.querySelector('.tg').textContent,pg:s.querySelector('.pg em')?s.querySelector('.pg em').textContent:'',pin:s.querySelector('.pin')?s.querySelector('.pin').textContent:'',star:!!s.querySelector('.fl'),two:s.querySelector('.ot')?s.querySelectorAll('.ot .oh').length:0,put:s.querySelector('.pu').textContent}}", k)
open_ = lambda: g.js("!document.querySelector('#oth').classList.contains('off')")
btn = lambda k, i: p.click(f'#oth .os[data-k={k}] .pg button >> nth={i}')
STATE = "JSON.stringify([G.w.ents.map(e=>[e.id,e.a,e.size,e.owner,e.x,e.y]),G.spoken,G.log.length,Object.keys(G.sk).length,G.known,G.wishes.map(q=>q.ok),G.timers,G.undo.length,G.scene,G.phase,G.ex.n,G.t])"
g = Game(*((1280, 720))); p = g.page; g.js("G.ex=Otehon.fresh()")

if which == 'ch1':
    p.click('#title .btns button:has-text("はじめる")'); p.wait_for_timeout(260); g.step(.2); check('はじめの物語のあいだは出ない', not open_())
    g.until("!document.querySelector('#letter').classList.contains('off')", 12); p.wait_for_timeout(300); p.click('#letter .ft button'); g.ready(); g.step(.3)
    d = slot('demo'); check('岩：開いた状態で、男の子の文が出ている', open_() and d['t'] == 'ガト ラ ティオ' and d['pg'] == '2／2', d); x = L(); r = x['demo'][1]
    check('　絵の中身：岩ひとつが、地面から空へ', r['c'] == [[['rock', ['stone'], 0], ['rock', ['sky', 'stone'], 0]]], r['c']); check('　まだ自分の記録はない', slot('mine') is None and slot('last') is None)
    btn('demo', 0); check('　ひとつ前のお手本（山への よびかけ）も見られる', slot('demo')['t'] == 'ボー タム'); btn('demo', 1); n = g.js('G.spoken')
    p.click('#oth .os[data-k=demo] .ow'); check('「ならべる」で文が入る', line() == 'gat ra tio'); g.step(4); check('　勝手に ふかない', g.js('G.spoken') == n and not g.js('G.speaking'))
    blow(); g.until('!G.speaking', 12, .1); g.step(.2); s = slot('last'); check('さっきの できごとに、自分の文と結果', s['t'] == 'ガト ラ ティオ' and '1つ かわった' in s['tag'], s); g.until('G.timers.b', 40); g.ready(); g.step(.4)
    d = slot('demo'); s = slot('last'); check('羊：女の子の ことばに切りかわる', d['t'] == 'ムル'); check('　岩を動かした文も同時に見えている', s and s['t'] == 'ガト ラ ティオ', s)
    r = L()['demo'][2]; check('　女の子の ことばに反応したもの（羊と雲）', sorted(z[0][0] for z in r['c']) == ['cloud', 'sheep'] and r['k'] == 'look', r); check('　岩の文に「すすんだ」しるし', L()['mine'][0]['o'])
    say('gat ra mur'); a, b, c = slot('demo'), slot('mine'), slot('last'); check('外れたあとも、二つの例が残り、直前の結果が加わる', a['t'] == 'ムル' and b['t'] == 'ガト ラ ティオ' and c['t'] == 'ガト ラ ムル' and '2つ かわった' in c['tag'] and c['pin'] == 'まだ', [a, b, c]); g.shot('ot_ch1.png')
    p.click('#oth .os[data-k=mine] .ow'); check('自分の文を ならべる', line() == 'gat ra tio'); p.locator('#slots .w').nth(0).click(); g.click_words('mur'); check('　一語だけ替えられる', line() == 'mur ra tio'); blow(); g.ready(); check('　それで先へ行ける', g.until('G.timers.arr', 20)); g.step(.5); check('　めあての表示も「できた」', slot('last')['pin'] == 'できた')
    X = 'ムル ラ ティオ'; check('「さっき」と同じ文は「できたこと」に重ねない', slot('last')['t'] == X and slot('mine')['t'] != X, slot('mine'))
    for _ in range(4): slot('mine')['t'] == X or btn('mine', 1)
    a = slot('mine')['t']; say('mur ra tio'); b = slot('mine')['t']; say('gat ra mur'); check('　自分でめくって出した例は、そのあと何を言っても動かない', a == b == slot('mine')['t'] == X, [a, b, slot('mine')['t']])
elif which == 'ch2':
    start('s2'); g.ready(); g.step(.3); r = L()['demo'][0]; lit = lambda c, a: sorted(z[a][0] for z in c if 'light' in z[a][1]); check('おばあさんの文と、消えた光（月と灯ろう）', r['w'] == 'granny' and lit(r['c'], 0) == ['lantern', 'moon'] and lit(r['c'], 1) == [], r)
    p.click('#oth .os[data-k=demo] .ow'); check('　その文を ならべられる', line() == 'luk ra nu luk'); p.locator('#slots .w').nth(2).click(button='right'); check('　一語ぬける', line() == 'luk ra luk')
    say('gat ra luk', .1); x = L()['last']; check('点けた直後：自分の ことばで光ったもの', len(x) == 1 and lit(x[0]['c'], 1) == ['lantern', 'rock'] and lit(x[0]['c'], 0) == [], x); check('　めあては、まだ', slot('last')['pin'] == 'まだ')
    g.until("Otehon.lists().last.length===2&&!G.speaking&&!G.busy", 14, .1); x = L()['last']; check('消されたあと：二つの別の できごと', len(x) == 2 and slot('last')['two'] == 2 and x[1]['w'] == 'granny' and lit(x[1]['c'], 0) == ['lantern', 'rock'] and lit(x[1]['c'], 1) == [], x); check('　舞台は もう暗い', g.js("!G.w.ents.some(e=>e.a.light)")); check('　自分の点灯の記録は そのまま', lit(x[0]['c'], 1) == ['lantern', 'rock'] and lit(L()['mine'][0]['c'], 1) == ['lantern', 'rock']); g.shot('ot_ch2.png')
    say('luk ra tio'); x = slot('last'); check('あてはまるものが無いとき', L()['last'][0]['miss'] == 'ルカ' and 'かわらなかった' in x['tag'], x); check('　お手本は変わらず出ている', slot('demo')['t'] == 'ルカ ラ ヌ ルカ')
    say('mur'); check('ゆびさしただけのとき', 'ゆびさした' in slot('last')['tag'], slot('last')); say('gat ra gat'); check('もう そうなっているとき', 'そうなっている' in slot('last')['tag'], slot('last'))
    H = lambda: (p.inner_text('#hint .ht i'), p.inner_text('#hint p'), p.is_disabled('#hint .hp'), p.is_disabled('#hint .hq'))
    p.click('#bHint'); h1 = H(); p.click('#hint .hq'); h2 = H(); p.click('#hint .hq'); h3 = H(); check('ヒント：1／3 → 2／3 → 3／3', '1／3' in h1[0] and '2／3' in h2[0] and '3／3' in h3[0] and len({h1[1], h2[1], h3[1]}) == 3, [h1[0], h2[0], h3[0]]); check('　はじめと さいごが分かる', h1[2] and not h1[3] and not h2[2] and h3[3] and p.inner_text('#hint .hq') == 'これで さいご')
    p.click('#hint .hp'); check('　前にもどれる', H() == h2); p.click('#hint .hx'); p.click('#bHint'); check('　閉じて開いても同じ段', H() == h2); g.shot('ot_hint.png'); say('mur ra luk', 1); p.click('#bHint'); check('　言ったあとも同じ段', '2／3' in H()[0]) if not g.js('G.timers.arr') else None; p.click('#hint .hx')
    check('羊の明かりで抜けられる（条件は前と同じ）', g.until('G.timers.arr', 30)); start('s3'); g.ready(); p.click('#bHint'); check('　べつの章では 1 から', '1／3' in H()[0]); p.click('#hint .hx')
elif which == 'record':  # でたらめな文で、記録・絵の元データ・世界が一致するか。見ていないものが混ざらないか
    R = random.Random(5); g.js(HOOK); n = ng = 0; first = {}
    CL = "(t)=>{const w=JSON.parse(JSON.stringify(G.w,(k,v)=>k==='vis'?undefined:v)),r=World.run(w,t,'me',Lang);return {k:r.kind,ids:r.targets.map(e=>e.id),ch:(r.changes||[]).filter(c=>c.changed).map(c=>[Otehon.enc(c.before),Otehon.enc(c.after)]).sort()}}"
    q = lambda: (['nu'] if R.random() < .3 else []) + [R.choice([w for w in ALL if w not in ('ra', 'nu')])]
    for sc, ph, m in [('field', 0, 16), ('s5', 2, 8), ('s3', 0, 8)]:
        start(sc, ph, 13); g.ready()
        for _ in range(m):
            t = sum([q() for _ in range(R.choice([0, 1, 1, 2]))], []) + (['ra'] if R.random() < .85 else []) + sum([q() for _ in range(R.choice([1, 1, 2]))], []); want = g.js(CL, t); g.js("t=>G.speak(t)", t); g.until('!G.speaking', 12, .1); e = g.js("(()=>{const l=Otehon.lists().last[0];return {k:l.k,n:l.n,t:l.t,ch:l.list.filter(z=>z.ch).map(z=>[z.b,z.s]).sort()}})()"); g.ready(30); n += 1
            same = e['t'] == t and e['k'] == want['k'] and e['ch'] == want['ch'] and (e['n'] == len(want['ids'])); ng += not same; same or print('  ちがい', t, want, e)
            for z in L()['mine']:
                k = (z['s'], z['t'], z['i']); ng += first.setdefault(k, z['c']) != z['c'] and z['o']
    check(f'言った文 {n} とおりで、記録＝規則どおりの結果', not ng, ng); heard = set(g.js('HEARD')); x = g.js("G.ex.demo.map(q=>q.w+'|'+q.t).concat(G.ex.mine.map(q=>'me|'+q.t))"); check('手本はすべて、実際に聞いた・言った文', set(x) <= heard, set(x) - heard)
    g.js("G.known=['gat','ra','tio']"); y = L(); check('知らない ことばを含む例は出さない', all(set(z['t'].split()) <= {'gat', 'ra', 'tio'} for z in y['demo'] + y['mine'])); check('数の上限', g.js('G.ex.mine.length') <= 48 and len(y['mine']) <= 16)
    z = g.js("(()=>{const a=JSON.stringify(G.ex);G.w.ents.forEach(e=>{e.size=2;e.a.light=!e.a.light;});return a===JSON.stringify(G.ex)})()"); check('あとで世界が変わっても、記録は変わらない', z)
elif which == 'place':  # ならべる・もどす・予約・見なおし・たたむ が、世界に触らないこと
    start('s2'); g.ready(); start('s3'); g.ready(); say('gat ra luk'); say('mur ra bo'); g.js("G.save();G.speed=0"); before = g.js(STATE); n = g.js("G.log.length")
    g.js("document.querySelector('#bClear').click()"); g.click_words('lil ra'); p.click('#oth .os[data-k=demo] .ow'); check('作りかけの文があっても ならべられる', line() == 'mur tio ra lil'); check('　「もとの文へ」に変わる', slot('demo')['put'] == 'もとの文へ')
    p.click('#oth .os[data-k=demo] .ow'); check('　もとの文に もどせる', line() == 'lil ra' and slot('demo')['put'] == 'ならべる'); p.click('#oth .os[data-k=demo] .ow'); p.locator('#slots .gap').nth(4).click(); g.click_words('nu bo'); check('ならべたあと、足せる', line() == 'mur tio ra lil nu bo'); p.locator('#slots .w').nth(1).click(); p.click('#slots .w .x'); check('　抜ける', line() == 'mur ra lil nu bo')
    for k in ('demo', 'mine'): btn(k, 1); btn(k, 1); btn(k, 0); p.click(f'#oth .os[data-k={k}] .op'); p.wait_for_timeout(350); check(f'　{k}：その場で見なおせる', g.js('Otehon.replaying()')); p.click(f'#oth .os[data-k={k}] .op'); check('　　もう一度おすと止まる', not g.js('Otehon.replaying()'))
    p.click('#oth .op >> nth=0'); p.wait_for_timeout(3400); check('　見なおしは ひとりでに終わる', not g.js('Otehon.replaying()')); p.click('#oth .fo'); check('たたむ', not open_() and g.js("!document.querySelector('#othTab').classList.contains('off')")); p.wait_for_timeout(350); p.click('#othTab'); check('　ひらく', open_()); p.keyboard.press('o'); check('　Oキーでも', not open_()); p.keyboard.press('o')
    check('ここまで、世界・回数・スケッチ・達成・時間は変わっていない', g.js(STATE) == before); g.js("G.speed=1"); g.step(3); check('　時間を進めても、ふかない', g.js('G.log.filter(q=>q.who==="me").length') == 2)
    g.js("document.querySelector('#bClear').click()"); g.click_words('gat ra bo'); blow(); g.step(.3); g.click_words('lil ra tio'); p.click('#bBlow'); check('予約中', g.js("document.querySelector('#bBlow').classList.contains('wait')")); p.click('#oth .os[data-k=demo] .ow'); check('　ならべると予約は消える', not g.js("document.querySelector('#bBlow').classList.contains('wait')")); put = line(); check('　入ったのは、いま見えている お手本の文', kana(put) == slot('demo')['t'], put); g.ready(); p.wait_for_timeout(60); g.step(2); check('　勝手に続けて ふかない', g.js('G.log.filter(q=>q.who==="me").length') == 3 and line() == put, line()); check('　作りかけだった文に もどせる', slot('demo')['put'] == 'もとの文へ')
    p.click('#bBlow'); g.until('G.speaking', 2, .05); p.click('#oth .os[data-k=mine] .ow'); check('反応を待つ間も ならべられる', kana(line()) == slot('mine')['t'] and line() != put, line()); g.ready(); p.wait_for_timeout(60); check('　ならべただけでは ふかない', not g.js('G.speaking')); p.click('#oth .os[data-k=demo] .ow'); p.keyboard.press('Enter'); g.until('G.speaking', 2, .05); check('Enterは「ふく」（パネルのボタンを おしなおさない）', g.js('G.speaking')); g.ready()
    say('gat ra nu bo'); p.click('#bUndo'); g.step(.2); check('もどす：もどしたと分かり、記録は残る', 'もどした' in slot('last')['tag'] and any(z['t'] == 'gat ra nu bo' for z in L()['mine']), slot('last')); g.js("G.lock()"); g.step(.1); check('物語のあいだは かくれる', not open_()); g.js("G.unlock()"); g.step(.1); check('　操作にもどると出る', open_())
elif which == 'chapters':  # 全章で、出る・読める・大事なものを隠さない
    HIDE = "(()=>{const r=Otehon.rect();return G.w.ents.filter(e=>!e.ghost&&e.sp!=='giant'&&!World.SPECIES[e.sp].fixed).map(e=>{const m=G.midOf(e),z=G.zf(e)*e.scl,B=Art.P[e.sp].bb,w=B[2]*z,h=Math.min(B[3],240)*z,ix=Math.min(m[0]+w/2,r[0]+r[2])-Math.max(m[0]-w/2,r[0]),iy=Math.min(m[1]+h/2,r[1]+r[3])-Math.max(m[1]-h/2,r[1]);return [e.id,ix>0&&iy>0?Math.round(100*ix*iy/(w*h)):0]}).filter(q=>q[1]>3)})()"
    DOM = "(()=>{const B=s=>{const e=document.querySelector(s);if(!e||e.classList.contains('off'))return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]},o=B('#oth');return ['#goal','#topbtn','#panel','#bGo','#narr','#skd'].filter(s=>{const b=B(s);return b&&b[0]<o[2]-1&&o[0]<b[2]-1&&b[1]<o[3]-1&&o[1]<b[3]-1})})()"
    WISH = "(()=>{const r=Otehon.rect();return G.wishes.map(q=>{const [hx,hy]=G.headOf(G.ent(q.by)),[x,y]=Otehon.avoid(Math.max(8,Math.min(1154,hx-59+(q.dx||0))),Math.max(40,Math.min(400,hy-112+(q.dy||0))),118,88);return x<r[0]+r[2]&&x+118>r[0]&&y<r[1]+r[3]&&y+88>r[1]}).some(b=>b)})()"
    SAY = dict(s1='tio', s2='gat', s3='mur ra nu lil', s4='hol ra io', s5='gat ra pin', s6='mur', s7='mur', field='luk ra nu luk')
    g.js(HOOK)
    for sc, ph in [('s1', 0), ('s2', 0), ('s3', 0), ('s4', 0), ('s5', 0), ('s5', 1), ('s5', 2), ('s6', 0), ('s7', 0), ('field', 0)]:
        start(sc, ph); check(f'{sc}-{ph} はじめの実演のあいだは かくれる', not open_()) if sc != 'field' and ph == 0 else None; g.ready(); g.step(.4); x = L(); a = slot('demo'); check(f'{sc}-{ph} 開いて出る', open_() and a['t'] != '', a); h = g.js(HIDE); say(SAY[sc], .6); g.ready(); p.wait_for_timeout(360); h += g.js(HIDE); d = g.js(DOM); check('　人や物・願い・ほかのボタンに重ならない', not h and not d and not g.js(WISH), [h, d]); g.shot(f'ot_{sc}_{ph}.png')
        if sc == 's4': check('　男の子の二つの発言を、順に', [z['t'] for z in x['demo'][:2]] == ['hol ra io', 'hol ra tio'] and a['pg'].startswith('1／'), a)
        if sc == 's5' and ph == 0: check('　住民の二つの発言', [z['w'] for z in x['demo'][:2]] == ['gardener', 'baker'])
        if sc in ('s6', 's7', 'field'): had = set(g.js('HEARD')); check('　これまでに聞いた お手本の文が すべて見返せる', {z['t'] for z in x['demo']} == {q.split('|')[1] for q in had if q[:3] != 'me|'}, len(x['demo'])); check('　できたことも見返せる（変化のあった自分の文）', len(x['mine']) >= 2 and {z['t'] for z in x['mine']} <= {q[3:] for q in had if q[:3] == 'me|'}, len(x['mine']))
    SKD = "(()=>{const e=document.querySelector('#skd'),r=document.getElementById('root').getBoundingClientRect(),k=1280/r.width,b=e.getBoundingClientRect(),B=G.w.ents.find(z=>z.sp==='bird'),m=G.midOf(B);return [!e.classList.contains('off'),(b.left-r.left)*k>m[0]+40||(b.right-r.left)*k<m[0]-40||(b.top-r.top)*k>m[1]+30]})()"
    for sc in ('s5', 's7'): g.js('G.sk={}'); start(sc); g.ready(); say('gat ra tio', .1); check(f'{sc}：スケッチの札が鳥を隠さない', g.js(SKD) == [True, True], g.js(SKD)); g.shot(f'ot_skd_{sc}.png')
    g.js("(()=>{const f=Otehon.avoid;Otehon.avoid=(x,y,w,h)=>{const o=f(x,y,w,h);(h===56?FUKI:NEGAI).push([o[0],o[1],w,h]);return o};window.FUKI=[];window.NEGAI=[]})()")
    for ph in (0, 1): start('s5', ph); g.ready(); g.step(1); g.js('FUKI.length=NEGAI.length=0'); say('gat ra pin'); g.step(.3); z = g.js('(()=>{let n=0;for(const a of FUKI)for(const b of NEGAI)if(a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3])n++;return [FUKI.length>0&&NEGAI.length>0,n]})()'); check(f's5-{ph}：自分のふきだしが、願いの絵に重ならない', z == [True, 0], z)
    start('s4'); g.ready(); say('io ra tio', 1); check('四章：がけの上に立っても、主人公を隠さない', g.until('G.timers.arr', 30)); g.step(.5); check('　', not g.js(HIDE), g.js(HIDE)); g.shot('ot_s4_top.png'); start('s6'); g.ready(); say('gat ra tio', 1); g.until('G.timers.arr', 30); g.ready(); g.step(1); check('六章：立ちあがった岩山を隠さない', g.js('Otehon.rect()[0]') < 300); g.shot('ot_s6_after.png')
elif which == 'save':
    load = "localStorage.getItem('opw58-nee-botam-v1')"
    start('s1'); g.ready(); say('gat ra tio'); g.until('G.timers.b', 40); g.ready(); say('mur ra tio'); g.until('G.timers.arr', 20); start('s2'); g.ready(); say('gat ra luk'); g.step(6); g.ready(); g.js("G.memo.mur='もこ';G.save()"); a = L(); sv = json.loads(g.js(load)); sk = g.js('Object.keys(G.sk).length'); nlog = g.js('G.log.length')
    def reopen(d=None):
        g.js("G.noSave=true"); d is not None and g.js("d=>localStorage.setItem('opw58-nee-botam-v1',typeof d==='string'?d:JSON.stringify(d))", d); g.open(); p.click('#title .btns button:has-text("つづきから")'); p.wait_for_timeout(300); g.step(.1); return L()
    b = reopen(); f = lambda x: [(z['t'], z['c'], z['o']) for z in x]; check('つづきから：お手本も できたことも残る', f(b['demo']) == f(a['demo']) and f(b['mine']) == f(a['mine'])); check('　進みぐあい・メモ・スケッチ・履歴も', g.js("[G.scene,G.memo.mur,Object.keys(G.sk).length,G.log.length]") == ['s2', 'もこ', sk, nlog])
    old = {k: v for k, v in sv.items() if k != 'ex'}; c = reopen(old); check('v1.0 の保存データ：進みぐあい・メモ・スケッチ・履歴がそのまま', g.js("[G.scene,G.memo.mur,Object.keys(G.sk).length,G.log.length,G.known.length]") == ['s2', 'もこ', sk, nlog, 8]); check('　実際に見た・言った文だけを引きつぐ', {(z['w'], z['t']) for z in c['demo'] + c['mine']} <= {(q['who'], ' '.join(q['tokens'])) for q in old['log']} and len(c['demo']) >= 4 and len(c['mine']) >= 2, [len(c['demo']), len(c['mine'])]); g.ready(); check('　そのまま遊べる', open_() and slot('demo')['t'] == 'ルカ ラ ヌ ルカ')
    c = reopen(dict(old, log=[])); g.ready(); check('履歴が空の v1.0：見ていないものは作らない', [z['t'] for z in L()['demo']] == ['luk ra nu luk'] and L()['mine'] == [])
    for name, d in [('ex がこわれている', dict(old, ex={'v': 1, 'n': 'x', 'demo': [{'t': 'zzz', 'c': [['a', 'b']]}, None, {'w': 'kid', 't': 'gat ra tio', 's': 's1', 'k': 'act', 'c': [['rock.32.0.0.0', 'nazo.1']]}], 'mine': 'no'})), ('ex が別の版', dict(old, ex={'v': 9})), ('履歴に欠けがある', dict(old, log=[{}, {'who': 'me', 'tokens': ['gat']}, {'who': 'kid', 'tokens': ['gat', 'ra', 'tio'], 'kind': 'act', 'pics': [{'s': None}]}] + old['log']))]: reopen(d); g.ready(); say('mur'); check(f'{name}ときも止まらない', open_() and not g.errors, g.errors)
    g.js("G.noSave=false"); say('gat ra luk'); g.step(6); g.ready(); p.click('#bMenu'); p.click('#sheet button:has-text("表紙へ")'); p.wait_for_timeout(300); g.step(.5); check('表紙では出ない', not open_() and g.js("document.querySelector('#othTab').classList.contains('off')")); p.click('#title .btns button:has-text("はじめから")'); p.wait_for_timeout(100); p.click('#sheet button:has-text("はい")'); p.wait_for_timeout(300); g.step(.3); check('はじめから：お手本も空になる', g.js('G.ex.demo.length+G.ex.mine.length') == 0 and g.js('Object.keys(G.sk).length') >= sk)
    start('s2'); g.ready(); p.click('#oth .fo'); g.js("G.start('s2')"); g.ready(); g.step(.2); check('同じ場面を見なおすときは、たたんだまま', not open_()); start('s3'); g.ready(); g.step(.2); check('新しい章では開く', open_())
else:
    p.add_style_tag(content='#oth button::after{display:none!important}')  # 押しやすくするための見えない広がりは、はみ出しに数えない
    for w, h in [z for z in [(1920, 1080), (1366, 768), (1280, 720), (1363, 936), (844, 390)] if len(sys.argv) < 3 or str(z[0]) in sys.argv[2:]]:
        g.page.set_viewport_size({'width': w, 'height': h}); p.wait_for_timeout(120)
        for sc, ln in [('s1', 'gat ra mur'), ('s2', 'gat ra luk'), ('s5', 'nu tio gat nu mur ra mur nu luk')]:
            start(sc, 0, 13); g.ready(); say(ln, 4); g.ready(); p.wait_for_timeout(2300)
            o = g.js("(()=>{const r=document.getElementById('root').getBoundingClientRect(),b=document.querySelector('#oth').getBoundingClientRect(),z=[...document.querySelectorAll('#oth .ow,#oth .ob,#oth .tx,#oth .oh,#oth .fo,#oth .pu')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+3)).map(e=>e.className+':'+e.textContent.slice(0,12)),t=[...document.querySelectorAll('#oth .oc')].filter(e=>e.offsetParent).map(e=>{const a=e.querySelector('.tx').getBoundingClientRect(),c=e.querySelector('.pu').getBoundingClientRect();return a.bottom<=c.top+1}).every(q=>q);return [b.left>=r.left&&b.right<=r.right&&b.top>=r.top,z,t]})()"); check(f'{w}x{h} {sc}：収まり・はみ出し・重なり', o[0] and not o[1] and o[2], o); g.shot(f'otsz_{w}_{sc}.png')
check('JSエラーなし', not g.errors, g.errors[:3]); g.close(); print(which, '合格' if not bad else '不合格 ' + str(bad))
