"""比較撮影。先に play.py main、free.py を実行。撮影以外のゲーム本体は変更しない。
python tools/capture.py 作業先 [原作のディレクトリ] [--only 01 02 ...]
"""
from io import BytesIO
from pathlib import Path
from tempfile import gettempdir
from argparse import ArgumentParser
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CK = Path(gettempdir()) / 'beyond9_ck'
SIZE = dict(width=1280, height=720)
# ID、保存段階、地図で移る先。場所の開放も同じセーブに従う。
SCENES = [
    ('01-title', '', ''), ('02-village','v1',''), ('03-academy','a1',''),
    ('04-hall','c1','hall'), ('05-lesson','k1','class'), ('06-friends','a1',''),
    ('07-town','t2',''), ('08-library','l2',''), ('09-forest','f1','forest'),
    ('10-sunset','p1',''), ('11-spell','k1','class'), ('12-battle','f1','forest'),
    ('13-book','l2',''), ('14-map','f1',''), ('15-reunion','b2',''),
    ('16-hill','h1','hill'), ('17-greenhouse','g1','greenhouse'), ('18-lounge','n1','lounge'),
    ('19-gorge','r1','gorge'), ('20-archive','i2',''), ('21-window','s2','court'),
    ('22-cast','k1','class'), ('23-targets','g1','greenhouse'), ('24-entrance','v2',''),
    ('25-expressions','',''), ('26-creatures','',''), ('27-return','b2',''),
    ('28-feast','e2',''), ('29-shadow','s1',''), ('30-end','s2','court'),
    ('31-combination','free','class'), ('32-shop','t2',''), ('33-gear','free','court'),
    ('34-rays','g1','greenhouse'), ('35-settings','','')
]
SPOILERS = {10, 15, 18, 19, 20, 21, 23, 26, 27, 28, 29, 30, 31, 33, 34}
ARGS = ['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-gpu-rasterization']

def load(pg, root, step='', place='', stop=''):
    pg.goto((root / 'index.html').as_uri())
    pg.add_script_tag(path=str(ROOT / 'tools' / 'bot.js'))
    if not step:
        return
    # セーブのコピーを渡して開始。ゲームの行送りを実際の台本の指定行だけで止める。
    pg.evaluate("""async ([state,place,stop])=>{
        HV.noSave=1; HV.speed=50; HV.auto=1; HV.autoPick=0;
        HV.S=JSON.parse(state);
        await HV.begin(HV.S);
        await BOT.idle();
        const line = HV.ui.line;
        HV.ui.line = function(k,m,s,o) {
            if(stop && s.includes(stop)){ HV.auto=0; HV.speed=1; }
            return line(k,m,s,o);
        };
        if(place){
            if(stop) BOT.go(place); else await BOT.go(place);
        }
    }""", [(CK / ('main_'+step+'.json')).read_text('utf8'), place, stop])
    if not stop:
        pg.evaluate('()=>{HV.auto=0;HV.speed=1}')
    pg.wait_for_timeout(390)

def before(pg, n):
    # 既存ツールの人物画と同じ呼び出し。専用の絵・表情は加えない。
    if n in (25,26):
        pg.evaluate("""n=>{
          const cv=document.createElement('canvas'); cv.width=1280; cv.height=720;
          document.body.replaceChildren(cv); const c=cv.getContext('2d');
          c.fillStyle='#f8eed5';c.fillRect(0,0,1280,720);
          const modes=['normal','laugh','wow','worry','cry','brave'];
          const names=['ふだん','笑う','おどろく','心配','涙','真剣'];
          const beasts=['hokori','shimi','usagi','kaeru','kabu','dake','hino','mogu','shika','yoroi','kage','libra'];
          function cell(i,who,text,mood,x,y,k){
            c.fillStyle='#392c47';c.textAlign='center';c.font='bold 17px Meiryo';
            if(text) c.fillText(text,x,n===25?29:y+30);
            c.save();c.translate(x,y);c.scale(k,k);
            HV.pen.e(c,0,1,40,8,'#4a305033');
            const f=HV.chars[who]||HV.beastArt[who];
            f(c,{t:1.4,mood,look:.1,staff:'plain',robe:'cape',s:{life:1,stone:1,shock:1,fire:who==='hino',light:1},d:{}});
            c.restore();
          }
          if(n===25) ['fin','lotta','nils'].forEach((k,r)=>modes.forEach((m,i)=>cell(i,k,r?'':names[i],m,108+i*213,242+r*224,.86)));
          else beasts.forEach((k,i)=>cell(i,k,HV.beasts[k].name,'mad',150+(i%4)*320,175+Math.floor(i/4)*245,i===11?.39:i===2?1.12:i===8?.8:i===9?.95:1.36));
        }""",n)
        return
    if n in (6,15,21,24,27,30):
        pg.evaluate("""a=>{HV.speed=12; HV.auto=1; BOT.cast(...a)}""",
                    {6:['trunk',['ruf']],24:['barrels',['ruf']],15:['libra',['sana']],
                     21:['shadow7',['non','nil']],27:['libra',['sana']],30:['shadow7',['non','nil']]}[n])
    if n in (5,6,15,21,24):
        pg.wait_for_function("()=>!HV.auto && !document.querySelector('#talk').hidden && !document.querySelector('.tb s:not(.v)')",timeout=10000)
        pg.wait_for_timeout(640)
    elif n==27:
        pg.wait_for_function("()=>HV.fx.list().filter(q=>q.type==='home').length>=50",timeout=10000)
        pg.evaluate("()=>{HV.speed=1}")
        pg.wait_for_timeout(910)
    elif n==30:
        pg.wait_for_function("()=>HV.stage.win7 && document.querySelector('#fade').classList.contains('on')")
        pg.evaluate("()=>{HV.auto=0}")
        pg.wait_for_selector('.credit',timeout=12000)
    elif n in (11,22):
        pg.evaluate("""()=>{BOT.cast('teacup',['ruf','ig'])}""")
        if n==11:
            pg.wait_for_function("()=>HV.world.get('teacup').s.fire")
            pg.wait_for_timeout(110)
        else:
            pg.wait_for_function("()=>HV.world.get('fin').cast")
            pg.wait_for_timeout(137)
    elif n==12:
        pg.evaluate("async()=>{HV.speed=40; HV.auto=1;await BOT.enc('d1');HV.auto=0;HV.speed=1}")
        pg.wait_for_function("()=>HV.world.fighting && !HV.busy()")
        pg.wait_for_timeout(600)
    elif n in (13,14):
        pg.evaluate("()=>{HV.book.open('word')}" if n==13 else "()=>{HV.book.map()}")
        pg.wait_for_timeout(340)
    elif n==31:
        pg.evaluate("""async()=>{
            HV.auto=1; HV.speed=8;
            await BOT.cast('cstone',['ak','non','ig']);
            await BOT.cast('pot',['sil','lumi']);
            await BOT.cast('teacup',['ruf','ig']);
            HV.auto=0; HV.speed=1;
        }""")
        pg.wait_for_function("()=>!document.querySelector('#log .ln,#toast .tst')")
        assert pg.evaluate("""()=>HV.world.get('cstone').s.ice &&
            HV.world.get('teacup').s.fire && HV.world.get('teacup').s.up""")
    elif n==32:
        pg.evaluate("async()=>{await BOT.card('borg');document.querySelector('#card [data-a=shop]').click()}")
        pg.wait_for_timeout(400)
    elif n==33:
        pg.evaluate("()=>{HV.book.open('gear')}")
        pg.wait_for_timeout(400)
    elif n==34:
        pg.evaluate("()=>{BOT.cast(['sil','non','ak'],['ak'])}")
        pg.wait_for_function("()=>HV.world.get('fin').cast")
        pg.wait_for_timeout(166)
    elif n==35:
        pg.click('[data-g=opt]')
        pg.wait_for_timeout(350)
    elif n==23:
        pg.evaluate("""()=>{const click=s=>document.querySelector(s).click();
          click('[data-sw=sel]'); for(const w of ['sil','non','ak']) click('.tile[data-w='+w+']');
          click('.box.fx');click('.tile[data-w=ak]')}""")
        pg.wait_for_timeout(400)
    else:
        pg.wait_for_timeout(430)

def capture(browser,root,work,only):
    errors=[]
    for name,step,place in SCENES:
        n=int(name[:2])
        if only and n not in only:
            continue
        pg=browser.new_page(viewport=SIZE)
        pg.on('pageerror',lambda x: errors.append(str(x)))
        stop={5:'さて、魔法とは',6:'あはははは！',15:'ドコカ、ベツノ',21:'ぽっ、と。',24:'塔が、六つ！'}.get(n,'')
        try:
            load(pg,root,step,place,stop)
            before(pg,n)
            assert not errors,errors
            img=Image.open(BytesIO(pg.screenshot()))
            img.save(work/(name+'.png'))
            print(name, pg.evaluate("()=>[HV.S.step,HV.world.place,HV.stage.quality]"),flush=True)
        finally:
            pg.close()

def compare(work,only):
    for name,_,_ in SCENES:
        n=int(name[:2])
        if only and n not in only:
            continue
        paths=[work/v/(name+'.png') for v in ['base','new']]
        if not all(p.exists() for p in paths):
            continue
        out=ROOT/'docs'/'visual-comparison'
        if n in SPOILERS:
            out=out/'spoilers'
        out.mkdir(parents=True,exist_ok=True)
        imgs=[Image.open(p) for p in paths]
        portrait=n==25
        pair=Image.new('RGB',(1280,1440) if portrait else (2560,720))
        pair.paste(imgs[0]); pair.paste(imgs[1],(0,720) if portrait else (1280,0))
        pair.save(out/(name+'.webp'),quality=90,method=5)
        if n==1:
            dest=ROOT.parent/'assets'/'thumbs'
            imgs[1].save(dest/'beyond9.webp',quality=92,method=5)
            imgs[1].resize((640,360),Image.Resampling.LANCZOS).save(dest/'beyond9-640.webp',quality=92,method=5)

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('work',type=Path)
    parser.add_argument('base',nargs='?',type=Path)
    parser.add_argument('--only',type=int,nargs='+')
    parser.add_argument('--side',choices=['base','new','both','pair'],default='both')
    args=parser.parse_args()
    if args.side!='pair':
        with sync_playwright() as p:
            b=p.chromium.launch(channel='msedge',args=ARGS)
            for key,root in [('base',args.base),('new',ROOT)]:
                if root and args.side in ('both',key):
                    folder=args.work/key
                    folder.mkdir(parents=True,exist_ok=True)
                    capture(b,root.resolve(),folder,args.only)
            b.close()
    if args.side in ('both','pair'):
        compare(args.work,args.only)
