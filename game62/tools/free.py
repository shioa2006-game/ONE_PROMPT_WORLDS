# クリア後の寄り道（正解を知る手）： python tools/free.py [出力フォルダ]   … play.py main のあとに
import sys,os,time,tempfile,json
from playwright.sync_api import sync_playwright
out=sys.argv[1] if len(sys.argv)>1 else ''; H=os.path.dirname(os.path.abspath(__file__)); CK=os.path.join(tempfile.gettempdir(),'game62_ck'); u='file:///'+os.path.join(H,'..','index.html').replace('\\','/')
R="const rd=async w=>{const ks=[...new Set(HV.world.ents.filter(e=>!e.gone&&!e.s.hid&&HV.laws.has(e,w)).map(e=>e.id))];for(const i of ks)await B.card(i);const b=document.querySelector('#card [data-a=read][data-w='+w+']');if(b){b.click();await sl(40);document.querySelector('.opts [data-i=\"0\"]').click();await sl(40);await B.idle();return 1}return 0};"
ST=[
('言葉 ソム・テラ・ルミ',"for(const p of ['court','library','hill','town','forest','gorge','class','ruin1']){await B.go(p);for(const w of ['som','tera','lumi'])if(!HV.knows(w))await rd(w)}return HV.S.words.length"),
('獅子',"await B.go('court');await B.cast('lion',['non','som']);return HV.S.side.lion"),
('噴水',"await B.cast('fountain',['ak']);return HV.S.white.fountain"),
('決闘',"await B.card('axel');const t=document.querySelector('#card [data-a=talk]');t.click();await B.fight(B.ig);return HV.S.side.duel"),
('禁書とヴィタ',"await B.go('library');await B.cast('chainbook',['non','som']);await B.go('hill');await rd('vita');return HV.S.side.chainbook+' '+HV.knows('vita')"),
('大辞典',"await B.go('library');await B.cast('dict',['non','ruf']);return HV.S.white.dict"),
('街灯',"await B.go('town');await B.card('lamper');await B.act('talk');for(let i=1;i<7;i++)await B.cast('pole'+i,['ig']);return HV.S.side.lamps"),
('凧',"await B.card('petter');await B.act('talk');await B.cast('roofkite',['ruf']);return HV.S.side.kite"),
('生地',"await B.card('hanne');await B.act('talk');await B.cast('dough',['gran']);return HV.S.side.dough"),
('石のネコ',"await B.cast('stonecat',['non','tera']);return HV.S.side.stonecat"),
('店',"const c=HV.S.coin;await B.card('borg');document.querySelector('#card [data-a=shop]').click();await sl(60);const b=[...document.querySelectorAll('.sheet [data-e]:not(.no)')][0];if(b){b.click();await sl(60)}const x=document.querySelector('.sheet .x');if(x)x.click();await sl(60);await B.idle();return c+'→'+HV.S.coin+' '+HV.S.bag.join('/')"),
('風車・かかし',"await B.go('hill');await B.cast('windmill',['vel']);await B.cast('scarecrow',['vita']);return [HV.S.side.windmill,HV.S.white.windmill,HV.S.white.scarecrow].join()"),
('大広間の影・温室',"await B.go('hall');await B.cast([ 'nil'],['non','nil']);await B.go('class');await B.cast(['nil'],['non','nil']);await B.go('greenhouse');await B.cast(['nil'],['non','nil']);await B.cast('bigkabu',['gran']);await B.go('lounge');await B.cast(['nil'],['non','nil']);await B.cast('fireplace',['ig']);await B.cast('musicbox',['vel']);return Object.keys(HV.S.shade).join()+' '+Object.keys(HV.S.white).join()"),
('森：フクロウ・きのこの輪・箱',"await B.go('forest');await B.card('owl');await B.act('talk');await B.cast('mr1',['non','lumi']);await B.cast('mr2',['non','lumi']);await B.cast('mushring',['lumi']);await B.card('fbox');await B.act('open');return HV.S.side.owl+' '+HV.S.white.mushring"),
('カゲヒョウと墓石',"await B.cast(['nil'],['non','nil']);if(HV.world.fighting)await B.fight((b,f)=>f[0].s.hid?[['nil'],['non','nil']]:B.ig(b,f));else{await B.enc('kage');await B.fight((b,f)=>f[0].s.hid?[['nil'],['non','nil']]:B.ig(b,f))}await B.cast(['nil'],['non','nil']);return HV.F('g_kage')+' '+Object.keys(HV.S.shade).length"),
('谷',"await B.go('gorge');await B.cast('gpillar',['tera']);await B.cast(['nil'],['non','nil']);return Object.keys(HV.S.shade).length+' '+HV.S.white.gpillar+' 七つローブ:'+HV.S.bag.includes('seven')"),
('書庫のランプ・リブラ',"await B.go('ruin1');await B.cast('oldlamp',['lumi']);await B.go('ruin2');const e=HV.world.get('libra');await B.card('libra');await B.act('talk');return HV.S.white.oldlamp+' 敵か:'+HV.play.isFoe(e)"),
('村',"await B.go('village');await B.card('yorn');await B.act('talk');return HV.world.place"),
('まとめ',"HV.save();return JSON.stringify({lv:HV.gear.lvOf(HV.S.exp),exp:HV.S.exp,coin:HV.S.coin,white:Object.keys(HV.S.white).length,shade:Object.keys(HV.S.shade).length,side:HV.S.side,rec:Object.keys(HV.S.rec).length,beasts:Object.keys(HV.S.beasts).length,words:HV.S.words.length,goal:HV.story.goal(),g:['g10','g20','g30','w8','w12','seven'].filter(k=>HV.F(k))})")]
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':1280,'height':720}); pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500])); pg.goto(u)
    S0=json.load(open(f'{CK}/main_end.json',encoding='utf-8')); S0['sight'].pop('lumi',None) # ネムレズダケを いちども さわらずに 通りすぎた記録にする（それでも ルミが 読めること）
    pg.evaluate("s=>{HV.auto=1;HV.autoPick=0;HV.speed=50;HV.S=JSON.parse(s);HV.begin(HV.S)}",json.dumps(S0)); pg.add_script_tag(path=os.path.join(H,'bot.js')); time.sleep(.6); t0=time.time()
    for n,c in ST:
        try: r=pg.evaluate("async c=>{const B=BOT,sl=ms=>new Promise(r=>setTimeout(r,ms));await B.idle();const v=await eval('(async()=>{'+c+'})()');await B.idle();return v+'  '+B.log.splice(0).join(' ')}",R+c); print(f'{time.time()-t0:5.1f}s {n} → {r}')
        except Exception as e: print('✗',n,str(e)[:420]); pg.evaluate("()=>{document.querySelectorAll('.sheet .x').forEach(x=>x.click())}")
        if out: pg.screenshot(path=f'{out}/f_{ST.index((n,c))}.jpg',type='jpeg',quality=75)
    open(f'{CK}/main_free.json','w',encoding='utf-8').write(pg.evaluate("()=>JSON.stringify(HV.S)")); b.close()
