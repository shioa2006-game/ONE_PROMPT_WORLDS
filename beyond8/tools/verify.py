"""Edge で谷を歩く。実行例は検証記録を参照。保存先を指定した時だけ画面を記録する。"""
import argparse
import json
import sys
sys.stdout.reconfigure(encoding='utf-8')
from pathlib import Path
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument('--url', default=(Path(__file__).resolve().parents[1] / 'index.html').as_uri())
args.add_argument('--screens', type=Path)
args.add_argument('--legacy', type=Path, help='legacy.py で作った旧版セーブ')
args.add_argument('--festival', action='store_true', help='読了セーブから第5章だけを検査する')
args.add_argument('--stress',action='store_true',help='あそび野でさらに48手を重ねる')
args.add_argument('--finish',action='store_true',help='第5章読了からふたつの終幕とあそび野へ')
args.add_argument('--migration-only',action='store_true')
args.add_argument('--small', action='store_true')
args.add_argument('--wide-touch', action='store_true')
opt = args.parse_args()
widths = [(1920,1080), (1366,768), (1280,720), (844,390), (667,375)]
if opt.screens:
    opt.screens.mkdir(exist_ok=True, parents=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True)
    def new(w,h):
        page = browser.new_page(viewport=dict(width=w,height=h), has_touch=w<1000)
        page.on('pageerror',lambda exc: errors.append(str(exc)))
        page.set_default_timeout(12000)
        page.goto(opt.url)
        page.locator('#actions button').first.wait_for()
        return page
    errors = []
    opt.small = opt.small or opt.wide_touch
    page = new(844,390) if opt.wide_touch else new(667,375) if opt.small else new(1280,720)
    def click(sel):
        if opt.small:
            page.locator(sel).first.tap()
        else:
            page.locator(sel).first.click()
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('beyond8.valley.1'))")
    def snap(tag):
        page.wait_for_timeout(250)
        if opt.screens:
            page.screenshot(path=opt.screens / (('wide-' if opt.wide_touch else 'touch-' if opt.small else '')+tag+'.png'))
        assert not errors,errors[:3]
    def audit(tag):
        assert page.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
        ['#game','#rail','#blow','#desk','#top'].every(sel=>document.querySelector(sel).getBoundingClientRect().right<=innerWidth+1)"""), tag
        out=page.evaluate("""() => [...document.querySelectorAll('#result,#examples,#modelWords,#top,#desk,button,.message,#rail,#work,.tile em')].filter(b=>b.clientWidth&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2||b.matches('button')&&(b.offsetWidth<44||b.offsetHeight<44))).map(b=>[b.id||b.className,b.textContent.slice(0,12),b.clientWidth,b.scrollWidth,b.clientHeight,b.scrollHeight])""")
        if out: print('点検',tag,out,flush=True)
        if page.is_visible('#wish .requestTag'):
            assert page.evaluate("""() => [...document.querySelectorAll('#wish button,#tiles button')].every(b=>{
                const p=b.getBoundingClientRect();
                return p.width>=44 && p.height>=44 && p.left>=0 && p.right<=innerWidth &&
                       b.scrollWidth<=b.clientWidth+2 && b.scrollHeight<=b.clientHeight+2;
            })"""),tag
    def sizes(tag):
        if opt.small:
            audit(tag)
            return
        for w,h in widths:
            page.set_viewport_size(dict(width=w,height=h))
            snap(tag+str(w))
            audit(tag+str(w))
        page.set_viewport_size(dict(width=1280,height=720))
    def ready(n):
        page.wait_for_function("(n)=>document.querySelector('#hint:not(:disabled)') && JSON.parse(localStorage.getItem('beyond8.valley.1'))?.stage===n",arg=n)
        print('場面',n,flush=True)
    def blow(words):
        for k in words.split():click('.tile[data-id="'+k+'"]')
        click('#blow')
        page.wait_for_function("!document.querySelector('#hint').disabled")
        assert not errors,errors[:2]
    def clear():
        while not page.locator('#erase').is_disabled():click('#erase')
    def next_stage(n):
        click('#next')
        ready(n)
    def resume():
        page.reload()
        click('#actions button')
        page.wait_for_selector('#desk:visible')
    def migrate():
        data=json.loads(opt.legacy.read_text(encoding='utf-8'))
        last=data['end']['stage']
        for label,n in [('mid2',2),('mid',6),('mid10',10),('mid14',14),('mid20',20),('mid21',21),('end',last+1)]:
            if label not in data:continue
            old=data[label]
            page.evaluate("v=>localStorage.setItem('beyond8.valley.1',JSON.stringify(v))",old)
            if last==22 and label=='end':
                page.reload()
                assert '第六章から' in page.inner_text('#actions')
                snap('oldtitle')
            resume()
            ready(n)
            if label=='mid':
                assert page.inner_text('#line')=='ムル'
                click('#audio')
                click('#audio')
            current=state()
            assert current['format']==4 and not current['done']
            for field in ['history','mute','gloss','fast','still']+(['previous','line','undo','world'] if label!='end' else []):
                assert old[field]==current[field],field
            assert all(r in current['book']['records'] for r in old['book']['records'])
            for word,past in old['book']['pages'].items():
                present=current['book']['pages'][word]
                for k in ['note','sure','hint']:assert past[k]==present[k]
                for k in ['chosen','given','taken','signs']:assert set(past[k])<=set(present[k])
            if n==6:
                click('#undo')
                assert state()['line']==['gat','ra','luk']
            elif label=='end':
                assert {6:'S06',16:'S13',22:'S18'}[last] in current['cleared'] and current['latest']==last+1
                resume()
                assert state()==current
            print('旧版からの移行',label,'OK',flush=True)
        page.evaluate("localStorage.removeItem('beyond8.valley.1')")
        page.reload()
    def guided():
        click('#hint')
        click('#paper .primary')
        page.wait_for_selector('.answerline')
        click('#paper .primary')
        blow('')

    def festival():
        assert page.locator('.tile').count()==13 and len(state()['book']['pages'])==13
        if not opt.small:
            page.keyboard.press('y')
            assert state()['line']==['yom']
            clear()
        snap('straw')
        sizes('straw')
        blow('yom')
        assert {'flower','tree','scare'}=={t['id'] for t in state()['previous'][0]['targets']}
        blow('yom ra lil')
        snap('water')
        next_stage(18)
        blow('yom ra tam')
        snap('petals')
        next_stage(19)
        assert state()['models']['18:bow']['speaker']=='gardener'
        blow('gat ra pin')
        assert not page.is_visible('#next') and '岩' in page.inner_text('#result')
        snap('noisy')
        click('#undo')
        clear()
        blow('gat tio ra pin')
        assert state()['bellCall']['tokens']==['gat','tio','ra','pin']
        snap('tuning')
        next_stage(20)
        assert '見比べる' in page.inner_text('#result')
        snap('day')
        sizes('day')
        click('#examples')
        snap('copybell')
        if not opt.small:
            click('#closePaper')
            page.keyboard.press('3')
            page.keyboard.press('Enter')
            wait_for_blow="!document.querySelector('#hint').disabled && !document.querySelector('#paper').open"
            page.wait_for_function(wait_for_blow)
            assert state()['previous'][0]['tokens']==['gat']
            click('#examples')
        click('.reference button:text("前だけ写す")')
        assert state()['line']==['gat','tio']
        blow('ra pin')
        blow('gat ra mur')
        assert state()['previous'][0]['lost']==['bell'] and page.evaluate('Sound.st.muffled')
        assert not page.is_visible('#next')
        snap('muffled')
        sizes('muffled')
        before=state()
        resume()
        assert before==state()
        guided()
        assert page.is_visible('#next') and not page.evaluate('Sound.st.muffled')
        click('#settings')
        click('#paper button:text("この時刻")')
        ready(20)
        assert '見比べる' not in page.inner_text('#result') and not state()['undo']
        blow('gat ra pin')
        assert 'パン' in page.inner_text('#result')
        blow('gat nu tio ra nu gat')
        assert page.is_visible('#next')
        snap('bread')
        if opt.wide_touch:
            click('#settings')
            click('#paper button:text("早送り")')
            click('#closePaper')
            assert not state()['fast']
        next_stage(21)
        assert not page.locator('#land canvas[aria-hidden]').count()
        snap('sunset')
        sizes('sunset')
        click('#wish .requestTag')
        assert '木は根を張る' in page.inner_text('#paper')
        snap('dream')
        click('#closePaper')
        for t in 'yom nu bo tam ra nu lil luk pin'.split():click('.tile[data-id="'+t+'"]')
        sizes('festival9')
        assert page.evaluate("document.querySelector('#line').scrollWidth<=document.querySelector('#line').clientWidth+2")
        click('#line .word:last-child')
        click('.tile[data-id="yom"]')
        assert state()['line'][-1]=='yom'
        clear()
        blow('yom ra tam')
        assert state()['previous'][0]['lost']==['roots']
        assert page.text_content('#modelWords')=='ヨモラヌタム'
        click('#hint')
        click('#paper .primary')
        assert 'ヨモ ボー ラ ヌ タム' in page.inner_text('.answerline')
        click('#closePaper')
        blow('yom bo ra luk')
        assert page.locator('#wish .met').count()==2 and not page.is_visible('#next')
        snap('walking')
        click('#wish .requestTag')
        snap('roots')
        click('#closePaper')
        guided()
        assert state()['previous'][0]['tokens']==['yom','bo','ra','nu','tam']
        assert page.is_visible('#next')
        snap('glow')
        sizes('lit')
        click('#notes')
        snap('thirteen')
        page.keyboard.press('Escape')
        next_stage(22)
        assert not page.locator('#land canvas[aria-hidden]').count()
        if opt.wide_touch:
            click('#settings')
            click('#paper button:text("早送り")')
            click('#closePaper')
        snap('above')
        blow('luk ra nu luk')
        assert not page.is_visible('#next') and state()['previous'][0]['lost']==['light']
        snap('dark')
        guided()
        assert page.locator('#wish .met').count()==1
        blow('tio ra nu tio')
        assert page.is_visible('#next')
        snap('all')
        click('#undo')
        clear()
        click('#undo')
        clear()
        click('#undo')
        clear()
        assert not state()['undo']
        click('#settings')
        click('#paper button:text("動きを減らす")')
        click('#closePaper')
        assert state()['still']
        blow('tio luk ra nu tio')
        assert page.is_visible('#next')
        click('#undo')
        clear()
        click('#settings')
        click('#paper button:text("動きを減らす")')
        click('#paper button:text("早送り")')
        click('#closePaper')
        for k in 'tio luk ra nu tio'.split():click('.tile[data-id="'+k+'"]')
        click('#blow')
        page.wait_for_timeout(2400)
        snap('landing')
        ready(22)
        assert page.is_visible('#next') and page.evaluate('Sound.st.dancing')
        page.wait_for_timeout(850)
        snap('moon')
        sizes('ring')
        dt=page.evaluate("""async () => {
          const t=[];
          for(let i=0;i<=30;i++) t.push(await new Promise(requestAnimationFrame));
          return (t[30]-t[0])/30;
        }""")
        print('月の輪の30フレーム平均間隔',round(dt,1),'ms',flush=True)
    def ending(route,replay=False):
        def leaf(phase):
            page.wait_for_selector('#finale[data-phase="'+phase+'"]')
            page.wait_for_timeout(1300 if state()['fast'] else 2800)
            snap(route+phase)
            if phase in ('dance','reply'):sizes(route+phase)
            click('#turnLeaf')
        before=state()
        assert page.is_hidden('#game')
        leaf('meet')
        if not replay:
            click('#lastMenu')
            click('#lastMute')
            click('#lastMute')
            click('#lastStill')
            click('#lastStill')
            click('#lastMenu')
            if route=='A':
                page.reload()
                assert 'ふたりの続きへ' in page.inner_text('#actions')
                click('#actions button')
        for phase in ['dance','give','read']:leaf(phase)
        assert page.locator('.letterline').count()==3 and '手紙の読み方' not in page.inner_text('#paper')
        click('.letterline')
        snap('threeLines')
        click('#paper button:text("旅の声と重ねる")')
        snap('remember')
        assert page.locator('.remember section').count()==3
        click('#paper .primary')
        for phase in ['reply','ribbon','song']:leaf(phase)
        assert state()['done'] and route in state()['ends'] and not state().get('inFinale')
        for k in ['book','history','world','line','previous','undo']:
            assert before[k]==state()[k],k
        if replay:assert before['ends']==state()['ends']
        snap('after'+route)
        click('#paper button:text("手紙を読み返す")')
        click('#paper button:text("手紙の読み方")')
        snap('readAgain')
        click('#paper .primary')
    def meadow():
        def field():
            return page.evaluate("JSON.parse(localStorage.getItem('beyond8.meadow.1'))")
        before=state()
        click('#paper .primary')
        assert field()['world']['stage']==28 and page.locator('.tile').count()==13
        snap('wild')
        click('#audio')
        assert state()['mute']==field()['mute']!=before['mute']
        click('#audio')
        assert state()==before
        click('#examples')
        click('#paper button:text("この声を写す")')
        assert field()['line']
        blow('')
        assert field()['previous'][0].get('borrowed')
        click('#undo')
        clear()
        blow('gat ra tam')
        assert field()['encore']['0'] and page.is_hidden('#next')
        snap('wild-dance')
        click('#undo')
        clear()
        click('#settings')
        click('#paper button:text("水辺の家")')
        click('#settings')
        click('#paper button:text("お願いをしまう")')
        assert field()['skipped']['1']
        for t in 'ra bo tio tam luk mur pin lil pin'.split():click('.tile[data-id="'+t+'"]')
        click('#line .word:last-child')
        click('.tile[data-id=gat]')
        assert field()['line']==['ra','bo','tio','tam','luk','mur','pin','lil','gat']
        snap('edit9')
        blow('')
        snap('many')
        sizes('wild9')
        assert page.evaluate("""()=>{const el=document.querySelector('#modelWords');
            return el.scrollWidth<=el.clientWidth+2 && el.scrollHeight<=el.clientHeight+2}""")
        blow('pin luk ra nu bo nu tio')
        click('#undo')
        assert len(field()['line'])==7
        prior=field()
        click('#settings')
        click('#paper button:text("表紙へ戻る")')
        sizes('cleared')
        page.reload()
        click('#actions button:text("あそび野")')
        assert field()==prior
        click('#settings')
        click('#paper button:text("ここを初めに戻す")')
        assert not field()['undo'] and not field()['line']
        click('#settings')
        click('#paper button:text("小さな舞台")')
        blow('ra pin')
        snap('concert')
        if opt.stress:
            lines=['ra bo tio luk tam pin mur yom lil','ra bo bo hol gat io','ra nu bo nu bo nu bo nu bo',
                   'ra nu tio nu tam nu mur nu luk','ra nu lil nu gat nu hol nu pin','ra nu io nu yom']
            for i in range(48):
                page.evaluate("""words=>{
                    for(const id of words)document.querySelector('.tile[data-id='+id+']').click();
                    document.querySelector('#blow').click();
                }""",lines[i%6].split())
                page.wait_for_function("!document.querySelector('#hint').disabled")
                assert field()['previous'][0]['tokens']==lines[i%6].split()
                if i in (0,24,47):
                    length,dt=page.evaluate("""async()=>{
                        let t=[];
                        for(let n=0;n<=30;n++)t.push(await new Promise(requestAnimationFrame));
                        return [localStorage.getItem('beyond8.meadow.1').length,(t[30]-t[0])/30];
                    }""")
                    print(i+1,'手目 文字数',length,'30フレーム平均間隔',round(dt,1),'ms',flush=True)
                    snap('load'+str(i+1))
            assert len(field()['history'])==48 and len(field()['undo'])==20
            click('#undo')
            assert len(field()['undo'])==19
        click('#notes')
        snap('wildbook')
        page.keyboard.press('Escape')
        click('#settings')
        click('#paper button:text("本編に戻る")')
        assert before==state()
        assert len(state()['ends'])==2
    def summit():
        if not state()['fast']:
            click('#settings')
            click('#paper button:text("早送り")')
            click('#closePaper')
        ready(23)
        snap('shoulder')
        sizes('shoulder')
        assert state()['models']['23:0']['speaker']=='giant'
        click('#examples')
        snap('deepvoice')
        click('#closePaper')
        blow('io')
        assert state()['previous'][0]['speaker']=='me'
        blow('gat tio ra luk')
        next_stage(24)
        snap('shelter')
        sizes('shelter')
        click('#wish .requestTag')
        snap('listen')
        click('#closePaper')
        blow('hol ra nu lil')
        assert not page.is_visible('#next')
        snap('tooDry')
        click('#hint')
        snap('observe')
        click('#closePaper')
        click('#undo')
        clear()
        blow('hol nu tam ra nu lil')
        prior=state()
        resume()
        assert prior==state()
        click('#hint')
        click('#paper button:text("組み立て方")')
        assert 'しずく' in page.inner_text('#paper .hinttext')
        click('#closePaper')
        blow('hol lil ra luk')
        click('#hint')
        assert page.locator('#paper button:text("組み立て方")').count()==0
        click('#closePaper')
        next_stage(25)
        snap('before')
        sizes('weight')
        blow('gat bo ra tio')
        snap('free')
        assert page.is_visible('#next')
        if opt.small:
            click('#undo')
            clear()
            blow('bo tam ra bo')
        next_stage(26)
        snap('hand')
        assert state()['models']['26:1']['speaker']=='giant'
        blow('yom ra io')
        assert state()['previous'][0]['targets'][0]['before']['owner']=='giant'
        blow('io ra luk')
        snap('litHands')
        next_stage(27)
        snap('circle')
        blow('bo tam ra nu bo')
        assert page.is_visible('#next') and not state().get('inFinale')
        snap('preview')
        click('#undo')
        assert not page.is_visible('#next')
        blow('')
        click('#next')
        ending('A')
        click('#paper button:text("もう一度誘う")')
        ready(27)
        blow('io ra bo')
        snap('visit')
        click('#next')
        ending('B')
        click('#paper button:text("もう一度見る")')
        ending('A',True)
        click('#paper button:text("場面を選ぶ")')
        page.keyboard.press('Escape')
        click('#paper button:text("思い出に戻る")')
        meadow()
        snap('end')
        print('両方の終幕とあそび野',browser.version,'保存文字数',page.evaluate("localStorage.getItem('beyond8.valley.1').length"),'例外',errors,flush=True)
    try:
        if opt.finish:
            old=json.loads(opt.legacy.read_text(encoding='utf-8'))['end']
            page.evaluate("v=>localStorage.setItem('beyond8.valley.1',JSON.stringify(v))",old)
            resume()
            ready(23)
            summit()
            sys.exit(0)
        if opt.legacy and not opt.finish:migrate()
        if opt.migration_only:sys.exit(0)
        if opt.festival:
            old=json.loads(opt.legacy.read_text(encoding='utf-8'))['end']
            page.evaluate("v=>localStorage.setItem('beyond8.valley.1',JSON.stringify(v))",old)
            resume()
            ready(17)
            festival()
            click('#next')
            assert '第六章へ' in page.inner_text('#paper')
            snap('afterword')
            print('第5章完走',browser.version,errors)
            sys.exit(0)
        snap('title')
        sizes('title')
        click('#actions button')
        snap('letter')
        click('#paper .primary')
        ready(1)
        snap('meeting')
        sizes('first')
        click('#audio')
        assert page.evaluate('Sound.ready && Sound.st.mute')
        click('#audio')
        click('#examples')
        snap('model')
        click('#closePaper')
        click('#settings')
        click('#paper button:text("早送り")')
        click('#closePaper')
        click('#copy')
        audit('机')
        blow('')
        assert state()['previous'][0]['targets'][1]['changed']
        next_stage(2)
        snap('field')
        blow('mur')
        assert [t['id'] for t in state()['previous'][0]['targets']]==['cloud','sheep']
        snap('point')
        click('#copy')
        click('#line [data-id=gat]')
        blow('mur')
        assert state()['previous'][0]['tokens']==['mur','ra','tio']
        snap('sheep')
        sizes('float')
        click('#undo')
        clear()
        blow('mur ra gat')
        snap('stone')
        click('#undo')
        clear()
        blow('tam ra bo')
        assert page.locator('#next').is_visible()
        click('#undo')
        clear()
        blow('mur ra tio')
        next_stage(3)
        blow('gat ra tio')
        click('#hint')
        click('#paper .primary')
        assert '標準に戻す' in page.locator('#paper').inner_text()
        click('#paper .primary')
        ready(3)
        blow('gat ra mur')
        snap('cushion')
        click('#notes')
        snap('journal')
        sizes('notes')
        click('#b8-journal .jr-help')
        click('#b8-journal .jr-memo')
        page.locator('#b8-journal textarea').fill('雲の仲間？')
        page.keyboard.press('Escape')
        assert state()['book']['pages']['mur']['note']=='雲の仲間？'
        assert state()['book']['pages']['mur']['hint']
        next_stage(4)
        snap('dusk')
        blow('tio ra luk')
        snap('beacon')
        next_stage(5)
        snap('starry')
        blow('tio ra nu luk')
        snap('stars')
        next_stage(6)
        snap('forest')
        sizes('night')
        for _ in range(9):click('.tile[data-id="tio"]')
        snap('long')
        audit('九枚')
        sizes('nine')
        clear()
        click('.tile[data-id="luk"]')
        click('#settings')
        click('#paper button:text("表紙へ戻る")')
        snap('continue')
        click('#actions button')
        assert state()['line']==['luk']
        clear()
        blow('gat ra luk')
        assert [e['speaker'] for e in state()['previous']]==['me','granny']
        snap('granny')
        sizes('wake')
        before=state()
        resume()
        assert state()==before
        assert state()['book']['pages']['mur']['note']=='雲の仲間？'
        click('#result')
        snap('history')
        click('#closePaper')
        click('#undo')
        assert state()['line']==['gat','ra','luk'] and not state()['previous']
        clear()
        blow('tio ra luk')
        assert len(state()['previous'])==2
        click('#hint')
        click('#paper .primary')
        snap('hint')
        click('#paper .primary')
        blow('')
        snap('sheeplight')
        assert state()['book']['records'][0]['event']['helped']
        sizes('success')
        click('#undo')
        clear()
        blow('tam nu bo nu mur ra luk')
        assert 'きみ自身' in page.inner_text('#result') and page.is_visible('#next')
        next_stage(7)
        snap('farm')
        blow('mur tio')
        assert [t['id'] for t in state()['previous'][0]['targets']]==['cloud']
        blow('mur tio ra luk')
        next_stage(8)
        blow('mur nu tio ra luk')
        snap('mist')
        next_stage(9)
        snap('mill')
        click('#copy')
        click('#line [data-id=lil]')
        click('#editing button:text("前に挿す")')
        blow('nu')
        assert state()['previous'][0]['tokens']==['gat','ra','nu','lil']
        next_stage(10)
        snap('river')
        click('#examples')
        assert '霧の帰り道' in page.inner_text('#paper') and '水車のひと休み' in page.inner_text('#paper')
        snap('compare')
        sizes('references')
        click('.reference button:text("前だけ写す")')
        for t in ['ra','nu','lil']:click('.tile[data-id="'+t+'"]')
        sizes('six')
        click('#probe')
        ready(10)
        assert state()['line']==['mur','nu','tio','ra','nu','lil']
        assert [t['id'] for t in state()['previous'][0]['targets']]==['sheep']
        snap('aim')
        blow('')
        snap('dry')
        if opt.small:
            click('#undo')
            clear()
            blow('nu tio ra nu lil')
            assert '川まで' in page.inner_text('#result') and page.is_visible('#next')
            snap('riverbed')
        next_stage(11)
        assert page.evaluate('Sound.st.rain && Sound.st.stream')
        snap('flood')
        blow('tio ra nu lil')
        snap('clear')
        assert not page.evaluate('Sound.st.rain')
        click('#undo')
        clear()
        blow('gat ra bo')
        snap('steps')
        next_stage(12)
        snap('highland')
        blow('hol tam ra bo')
        assert state()['previous'][1]['speaker']=='kid'
        snap('big')
        next_stage(13)
        snap('child')
        click('#copy')
        blow('')
        t=state()['previous'][0]['targets'][0]
        assert (t['before']['owner'],t['after']['owner'])==('kid','me')
        snap('home')
        next_stage(14)
        blow('io')
        snap('string')
        click('#examples')
        assert '男の子のもの' in page.inner_text('#paper') and 'きみのもの' in page.inner_text('#paper')
        snap('owners')
        click('#closePaper')
        blow('io ra luk')
        snap('windows')
        before=state()
        resume()
        assert before==state()
        next_stage(15)
        snap('cliff')
        blow('gat bo ra nu bo' if opt.small else 'io ra tio')
        snap('fly')
        click('#next')
        page.wait_for_selector('.fold')
        snap('fold')
        if opt.small:
            assert state()['models']['15:echo']['speaker']=='kid'
            assert not any(e['tokens']==['io','ra','tio'] and e['speaker']=='me' for e in state()['history'])
        click('#paper .primary')
        ready(16)
        snap('duet')
        assert page.locator('.tile').count()==12 and page.locator('.tile[data-id=yom]').count()==0
        if not opt.small:
            for k in ['9','0','-','=']:page.keyboard.press(k)
            assert state()['line']==['lil','hol','io','pin']
            clear()
        for t in 'hol nu tio tam ra nu lil luk pin'.split():click('.tile[data-id="'+t+'"]')
        snap('nine-new')
        sizes('deck')
        assert page.evaluate("() => { const line=document.querySelector('#line'); return line.scrollWidth<=line.clientWidth+2 }")
        click('#line .word:last-child')
        click('.tile[data-id="tio"]')
        assert state()['line'][-1]=='tio'
        clear()
        blow('hol ra io')
        blow('io ra pin')
        assert page.is_visible('#next')
        snap('two')
        click('#undo')
        clear()
        blow('ra pin')
        assert set(page.evaluate('Sound.st.singers'))=={'giant','bird','kid','snail','me'}
        dt=page.evaluate("""async () => {
          const t=[];
          for(let i=0;i<=30;i++) t.push(await new Promise(requestAnimationFrame));
          return (t[30]-t[0])/30;
        }""")
        print('合唱中の30フレーム平均間隔',round(dt,1),'ms',flush=True)
        snap('choir')
        sizes('chorus')
        click('#notes')
        snap('twelve')
        page.keyboard.press('Escape')
        next_stage(17)
        festival()
        print('ブラウザ',browser.version,'音声の初期化',page.evaluate('Sound.ready'),'保存文字数',page.evaluate("localStorage.getItem('beyond8.valley.1').length"))
        click('#next')
        click('#paper .primary')
        ready(23)
        summit()
        assert state()['done']
        click('#paper button:text("ことば帖")')
        snap('lastbook')
        page.keyboard.press('Escape')
        click('#paper button:text("場面を選ぶ")')
        click('#paper button:text("大岩の向こう")')
        ready(1)
        assert state()['latest']==27 and not state()['done']
        print('完走',len(state()['book']['records']),'記録',len(errors),'例外')
    except Exception:
        print(page.url,page.locator('body').inner_text()[:500],errors[:3])
        if opt.screens:page.screenshot(path=opt.screens/'error.png')
        raise
    finally:
        browser.close()
