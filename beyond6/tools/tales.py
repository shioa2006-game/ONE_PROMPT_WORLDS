"""絵本の全視聴と全送り、未読・既読・見返し、消音・復帰、手詰まりの操作を比較する。"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'onePromptWorlds.beyond6.v2'
PREFIX = 'onePromptWorlds.beyond6.story.'
# 各章の末尾だけ、攻略済みの手順を begin で復元。全24面の連続入力は browser.py で確認。
CHAPTERS = [
    ('N06', '441044', 'canal', 'O04'),
    ('N12', '00031331', 'sky', 'O07'),
    ('N18', '0033021242', 'castle', 'O10'),
    ('N24', '2340543040', 'epilogue', 'N24'),
]
NOTES = {
    'prologue': [(650, 'needle'), (2200, 'darkMoon'), (3600, 'tug'), (5600, 'paws'), (6900, 'takeNeedle')],
    'canal': [(1250, 'paws'), (2200, 'splash'), (3100, 'water')],
    'sky': [(250, 'water'), (1100, 'stairs'), (2400, 'wind')],
    'castle': [(400, 'tower'), (2800, 'stride'), (3450, 'stride')],
    'epilogue': [(1200, 'loose'), (2200, 'takeNeedle'), (3500, 'finch'), (5500, 'needle'), (6700, 'paws')]
}


def run(browser, w, h, watch):
    touch = w < 600
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch,
                            is_mobile=touch, device_scale_factor=2 if touch else 1)
    page.set_default_timeout(3500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.clock.install(time='2026-01-01T00:00:00Z')
    page.clock.pause_at('2026-01-01T00:00:05Z')
    ev, key, advance = page.evaluate, page.keyboard.press, page.clock.fast_forward
    page.goto((ROOT / 'index.html').as_uri())

    def save():
        return ev('k=>JSON.parse(localStorage.getItem(k))', KEY)

    def seen(name):
        return ev('k=>localStorage.getItem(k)', PREFIX + name)

    def click(command):
        page.locator(f'[data-cmd="{command}"]:visible').last.evaluate('b=>b.click()')

    def press(selector):
        r = page.locator(selector).last.bounding_box()
        (page.touchscreen.tap if touch else page.mouse.click)(r['x']+r['width']/2, r['y']+r['height']/2)

    def observe():
        ev("""()=>{
          const fx=Music.fx, paint=Tales.paint;
          window.notes=[];window.paintCount=0;
          Music.fx=(n,...a)=>{notes.push(n);return fx(n,...a)};
          Tales.paint=(c,k,t,f)=>{window.at=t;paintCount++;return paint(c,k,t,f)};
        }""")

    def seed(stage, path='', all_done=False):
        ev("""([key,id,path,done])=>{
          const record={};
          for(const l of Floors){
            if(!done && l.id===id)break;
            record[l.id]={steps:l.par,gold:true}
          }
          localStorage.setItem(key,JSON.stringify({id,record,unlocked:Floors.map(l=>l.id),
            started:true,fast:true,sound:true,honors:{clear:[],gold:[]},
            path:(path.match(/../g)||[]).map(m=>[+m[0],+m[1]])}))
        }""", [KEY, stage, path, all_done])
        page.reload()
        observe()

    def scene(name):
        return page.locator('.story[data-story="'+name+'"]').is_visible()

    def frame(label):
        assert ev("""()=>{const d=document.querySelector('#dialog'), r=d.getBoundingClientRect();
          return r.top>=-1 && r.bottom<=innerHeight+1 && d.scrollWidth<=d.clientWidth+1 &&
            d.scrollHeight<=d.clientHeight+1 && [...d.querySelectorAll('button,.words p')].every(b=>{
              const t=b.getBoundingClientRect();
              return t.left>=r.left && t.right<=r.right && t.bottom<=r.bottom+1
            })
        }"""), (w, label)
        if watch and os.getenv('SHOTS_DIR'):
            dest = Path(os.environ['SHOTS_DIR']) / str(w)
            dest.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=dest/(label+'.png'), scale='css')

    def play(name):
        assert scene(name) and not seen(name)
        before = save()
        total = 8000 if name in ('prologue', 'epilogue') else 4000
        if watch:
            frame(name + '-start')
            t = 0
            for when, sound in NOTES[name]:
                advance(when-t)
                t = when
                assert ev('at') == t and ev('notes.at(-1)') == sound, (name, t, ev('notes'))
                if when in (1250,1100,2800,3600,3500):
                    frame(name+'-mid')
            advance(total-40-t)
            assert scene(name) and not seen(name)
            frame(name+'-near')
            assert ev('notes.filter(n=>!["select","clear"].includes(n))') == [n for _, n in NOTES[name]]
            advance(40)
        elif name == 'prologue':
            key('Space')
        else:
            press('.story .print')
        assert seen(name)=='1'
        if name == 'epilogue':
            assert page.locator('.end.home').is_visible()
        else:
            assert page.locator('.story.is-still').is_visible()
            assert ev('at') == total
            count = ev('paintCount')
            advance(3000)
            assert ev('paintCount') == count
            assert save() == before
            press('.story .gold')
        assert not page.locator('.story').count()

    # 初めの絵を閉じた時点では未読。音声が切れた状態で送っても一手を使わない。
    observe()
    key('Enter')
    advance(350)
    key('Escape')
    assert not seen('prologue') and not save()
    click('begin')
    play('prologue')
    states = [save()]
    assert states[0]['id']=='O01' and not states[0]['path']
    click('menu')
    click('map')
    click('album')
    assert page.locator('.leaves button:disabled').count()==8
    assert '影の王' not in page.locator('#dialog').inner_text()
    click('close')
    click('close')
    click('close')
    assert save() == states[0]
    for boss, path, name, target in CHAPTERS:
        seed(boss)
        click('map')
        click('chapter-'+str(int(boss[1:])//6))
        n = int(boss[1:])-1
        click('floor-'+str(n))
        assert scene(boss) and not seen(boss)
        advance(270)
        frame(boss)
        before = save()
        key('Space')
        assert not scene(boss) and seen(boss)=='1' and save()==before
        if boss == 'N24':
            assert page.locator('#game.visiting').is_visible()
            key('Space')
        click('retry')
        assert not page.locator('.story').count()
        click('menu')
        click('map')
        click('chapter-'+str(int(boss[1:])//6))
        click('floor-'+str(n))
        assert not page.locator('.story').count()
        seed(boss,path)
        click('begin')
        assert page.locator('.win').is_visible() and not seen(name)
        click('next')
        assert save()['id']==target and save()['record'][boss]['gold']
        play(name)
        states.append(save())
        if name!='epilogue':
            assert not save()['path']
            # 結果画面から同じ章をまたいでも、読んだ挿絵は流れない。
            seed(boss,path)
            click('begin')
            click('next')
            assert save()==states[-1] and not page.locator('.story').count()
    assert len(ev('k=>Object.keys(localStorage).filter(s=>s.startsWith(k))', PREFIX))==9

    # 途中の盤面を失わず、地図から何度でも読める。非表示・消音・再表示の発音も検査。
    seed('N16','33',True)
    click('begin')
    before = save()
    click('menu')
    click('map')
    click('album')
    assert page.locator('.leaves button:enabled').count()==9
    click('read-prologue')
    advance(350)
    ev("""()=>{
      window.notes=[];window.started=0;
      const start=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...a){started++;return start.apply(this,a)};
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    advance(3400)
    assert ev('at')==350 and ev('notes.length')==0
    ev("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}""")
    key('m')
    ev('started=0')
    advance(300)
    assert ev('at')==650 and ev('notes')==['needle'] and ev('started')==0
    key('m')
    advance(1550)
    assert ev('at')==2200
    assert ev('notes.filter(n=>n==="darkMoon").length')==1
    press('.leafKey')
    assert ev('at')==8000
    press('.leafKey')
    assert ev('at')==0
    key('Escape')
    assert page.locator('.album').is_visible()
    click('read-epilogue')
    key('Space')
    click('resume')
    assert save()==before
    key('z')
    assert not save()['path'] and not page.locator('.story').count()
    key('3')
    key('ArrowUp')
    key('Space')
    click('hint')
    click('more')
    assert '空振り' in page.locator('#dialog').inner_text()
    press('#dialog [data-cmd=undo]')
    assert not save()['path'] and not page.locator('.story').count()
    assert not errors, errors
    page.close()
    return states


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        for size in [(375,667),(390,844),(1366,768),(1920,1080)]:
            full=run(b,*size,True)
            assert run(b,*size,False)==full
            print(size, '全視聴・全送りで記録一致。章の主、既読、見返し、非表示、消音、手戻り合格', flush=True)
        b.close()
