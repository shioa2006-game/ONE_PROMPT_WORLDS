# 通しプレイ（正解を知る手）： python tools/play.py [道すじ] [出力フォルダ or -] [速さ] [途中から始める段] … 段ごとの記録は 一時フォルダに のこる
#   道すじ main＝すなおな解きかた / alt＝べつの解きかた（結末のあとの寄り道は main の後に free.py を実行）
import sys,os,time,json
from playwright.sync_api import sync_playwright
R=sys.argv[1] if len(sys.argv)>1 else 'main'; out=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='-' else ''; sp=sys.argv[3] if len(sys.argv)>3 else '40'; FROM=sys.argv[4] if len(sys.argv)>4 else ''

# 5番目以降： reload＝段ごとに ページを開きなおして「つづきから」 ／ fuzz=数＝段ごとに でたらめな魔法を その回数かけてから 正しい手 ／ seed=数
OPT=dict((a.split('=')+['1'])[:2] for a in sys.argv[5:]); FROM='' if FROM=='-' else FROM; FZ='_fz'+OPT.get('seed','1') if 'fuzz' in OPT else ''
import tempfile; CK=os.path.join(tempfile.gettempdir(),'beyond9_ck'); os.makedirs(CK,exist_ok=True)
H=os.path.dirname(os.path.abspath(__file__)); u='file:///'+os.path.join(H,'..','index.html').replace('\\','/')
MAIN={'v1':"await B.read('fluff','kite','bubble')",'v2':"await B.cast('barrels',['ruf'])",'a1':"await B.cast('trunk',['ruf'])",'c1':"await B.cast('candle',['ig'])",'c2':"await B.cast('odile',['ak'])",
'k1':"await B.cast('cstone',['ig','ak'])",'k2':"await B.cast(['ig'],['ak'])",'d1':"await B.fight(B.ig)",'h1':"await B.cast('pond',['ak'])",'t1':"await B.cast('forge',['ig'])",
't2':"await B.read('borg','pumpkin','well')",'l1':"",'l2':"await B.cast('bowl',['non','ig']);await B.fight(B.ig)",'l3':"await B.fight(B.ig)",'g1':"await B.cast(['sil','non','ak'],['ak']);await B.fight((b,f)=>b.voice>=2?[['sil'],['ig']]:'breath')",'g2':"",
'n1':"await B.cast('lotta',['sana'])",'n2':"await B.read('fin','lotta','nils')",'p1':"await B.cast('cst',['vel'],'mark')",'f1':"await B.card('d1');B.act('fight');await B.fight((b,f)=>b.voice>=1?[f[0].id,['ig']]:'breath')",'f2':"await B.cast('hedge',['ruf'])",
'r1':"await B.cast('gm1',['ruf']); if(HV.world.fighting) await B.fight(B.ig); if(HV.S.step==='r1'){await B.card('gh1');B.act('fight');await B.fight(B.ig)}",'r2':"await B.cast('river',['non','ig'])",'r3':"await B.enc('shika');await B.fight((b,f)=>f[0].s.shock||!f[0].s.wet?[f[0].id,['ak']]:[f[0].id,['sana']])",
'i1':"await B.cast('tor1',['ig']);await B.cast('tor2',['ig'])",'i2':"await B.card('ry1');B.act('fight');await B.fight(B.ig)",'i3':"await B.cast('door',['non','sana'])",
'b1':"await B.enc('libra');await B.fight((b,f)=>!b.eaten.ami?[f[0].id,['ig','ami']]:B.ig(b,f))",'b2':"await B.cast('libra',['sana'])",'e2':"HV.onStage(HV.world.get('odile'));await new Promise(r=>setTimeout(r,30));await B.idle()",'s1':"await B.card('nils');await B.card('shadow7');await B.go('hall');await B.card('hooks');await B.act; document.querySelector('#card [data-a=read]').click();await new Promise(r=>setTimeout(r,40));document.querySelector('.opts [data-i=\"0\"]').click();await new Promise(r=>setTimeout(r,40));await B.idle()",'s2':"await B.cast('shadow7',['non','nil'])"}
ALT=dict(MAIN,**{'a1':"await B.cast('lotta',['ruf']);await B.cast('trunk',['ruf'])",'c1':"await B.cast('fin',['ig']);await B.cast('candle',['ig'])",'c2':"await B.cast('odile',['ig']);await B.cast('odile',['ak'])",'k1':"await B.cast('teacup',['ruf','ig'])",'k2':"for(const e of HV.world.ents.filter(e=>e.s.fire)) {if(HV.S.step==='k2')await B.cast(e.id,['ak'])}",
'h1':"await B.cast('k1',['ak']);await B.cast('k2',['ak']);await B.cast('k3',['ak']);await B.cast('pond',['ak'])",'t2':"await B.go('court');await B.read('cst','grock'==='x'?'':'lion');await 0".replace("await B.go('court');await B.read('cst','grock'==='x'?'':'lion');await 0","await B.card('stonecat');await B.go('hill');if(HV.world.get('hu1'))await B.card('hu1');await B.go('court');await B.card('lion');await B.read('cst')"),
'l2':"await B.cast('lpile',['ak']);await B.cast('lpile',['non','ig']);await B.fight(B.ig)",'g1':"await B.cast([],['ak']);if(HV.world.get('sack'))await B.cast('sack',['non','ak']);await B.fight((b,f)=>b.voice>=3?[['sil'],['non','ruf']]:'breath')",
'f1':"await B.read('mr1','mushring','d1').catch(()=>0);await B.go('library');await B.card('rl1');const q=document.querySelector('#card [data-a=read]');if(q){q.click();await new Promise(r=>setTimeout(r,40));document.querySelector('.opts [data-i=\"0\"]').click();await new Promise(r=>setTimeout(r,40));await B.idle()}await B.go('forest');await B.cast(['lumi','ruf'].slice(0,1),['non','lumi']);if(HV.world.fighting)await B.fight((b,f)=>b.voice>=3&&f.some(e=>e.s.light)?[['lumi'],['non','lumi']]:B.ig(b,f))",
'f2':"await B.cast('hedge',['non','tera'])",'r1':"await B.cast('gh1',['ig']);if(HV.world.fighting)await B.fight(B.ig);if(HV.S.step==='r1'){await B.cast('gh2',['ig'])}if(HV.world.fighting)await B.fight(B.ig);if(HV.S.step==='r1'){await B.cast('gm1',['ruf'])}",'r2':"await B.cast('bridge',['sil'])",'r3':"await B.enc('shika');await B.fight(B.ig)",
'i3':"await B.cast('door',['ig','ak'])",'b1':"await B.enc('libra');await B.fight((b,f)=>b.voice>=4?[f[0].id,['ruf','ruf','non','ruf'].filter((w,i,a)=>!b.eaten[w])]:'breath')",'b2':"await B.cast('libra',['ig']);await B.cast('libra',['ami'])"})
PL=ALT if R=='alt' else MAIN
RUN="async ([id,code,at])=>{const B=BOT;if(at)await B.go(at);await B.idle();if(HV.S.step!==id)return 'skip '+HV.S.step;await eval('(async()=>{'+code+'})()');await B.idle();return HV.S.step+' '+HV.world.place+' Lv'+HV.gear.lvOf(HV.S.exp)+' exp'+HV.S.exp+' 語'+HV.S.words.length+(B.lost?' 負'+B.lost:'')+(B.log.length?'  '+B.log.splice(0).join(' '):'')}"
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror',lambda e:(errs.append(str(e)),print('ERR',e,(e.stack or '')[:500]))); pg.on('console',lambda m:print('LOG',m.text) if m.type=='error' else None)
    pg.goto(u); pg.evaluate("sp=>{HV.auto=1;HV.autoPick=0;HV.speed=sp}",float(sp)); pg.add_script_tag(path=os.path.join(H,'bot.js')); t0=time.time()
    if FROM: pg.evaluate("s=>{HV.S=JSON.parse(s);HV.begin(HV.S)}",open(f'{CK}/{R}_{FROM}.json',encoding='utf-8').read())
    else: pg.evaluate("()=>{document.querySelector('[data-g=new]').click()}")
    time.sleep(.6)
    last=''; n=0; stuck={}
    while n<60:
        n+=1; pg.evaluate("()=>BOT.idle()"); st=pg.evaluate("()=>HV.S.step"); at=pg.evaluate("()=>{const s=HV.story.cur();return s.at||HV.world.place}")
        if st=='zz': break
        if last!=st: open(f'{CK}/{R}{FZ}_{st}.json','w',encoding='utf-8').write(pg.evaluate("()=>{HV.save();return JSON.stringify(HV.S)}"))
        if out: pg.screenshot(path=f'{out}/p_{st}.jpg',type='jpeg',quality=78)
        if 'reload' in OPT and n>1:
            pg.evaluate("()=>HV.save()"); pg.reload(); pg.evaluate("sp=>{HV.auto=1;HV.autoPick=0;HV.speed=sp}",float(sp)); pg.add_script_tag(path=os.path.join(H,'bot.js')); pg.evaluate("()=>{document.querySelector('[data-g=cont]').click()}"); time.sleep(.35); pg.evaluate("()=>BOT.idle()"); s2=pg.evaluate("()=>HV.S.step")
            if s2!=st: print('✗ 再開すると 段が かわった',st,s2); break
        if 'fuzz' in OPT and not stuck.get(st):   # 「もとに もどす」の あとは、でたらめを はさまずに すすめるかを見る
            try: print('   でたらめ',st,pg.evaluate("async ([n,sd,at])=>{if(at)await BOT.go(at);return BOT.fuzz(n,sd)}",[int(OPT['fuzz']),int(OPT.get('seed','1'))*97+n,at]))
            except Exception as e: print('✗ でたらめ',st,str(e)[:400]); break
            if pg.evaluate("()=>HV.S.step")!=st: print('   （でたらめのまま 先へ進んだ）'); continue
        try: r=pg.evaluate(RUN,[st,PL.get(st,''),at])
        except Exception as e: print('✗',st,str(e)[:500]); print(pg.evaluate("()=>JSON.stringify({log:BOT.log,h:HV.ui.history.slice(-6),lock:HV.lock,f:HV.world.fighting,sp:HV.sp,who:HV.world.ents.map(e=>e.id+':'+Object.keys(e.s).filter(k=>e.s[k]).join('/')).join(' ')})")); break
        print(f'{time.time()-t0:5.1f}s {st} → {r}'); now=pg.evaluate("()=>HV.S.step")
        if now==st and 'fuzz' in OPT and last==st: pg.evaluate("()=>BOT.reset()"); last=''; stuck[st]=stuck.get(st,0)+1
        if stuck.get(st,0)>1: print('✗ すすまない（場所を もとに もどしても）',st,pg.evaluate("()=>JSON.stringify({log:BOT.log.slice(-6),h:HV.ui.history.slice(-8),f:HV.S.f,ents:HV.world.ents.map(e=>e.id+':'+(e.gone||'')+(e.calmed?'和':'')+Object.keys(e.s).filter(k=>e.s[k]).join('/')).join(' ')})")); break
        if now==st and last==st: print('✗ すすまない',st); break
        last=now==st and st or ''
    print('おわり',pg.evaluate("()=>[HV.S.step,HV.world.place,HV.S.casts,HV.S.wins,HV.S.calms,Object.keys(HV.S.rec).length,Object.keys(HV.S.white).join(),JSON.stringify(HV.S.bag)].join(' ')"),'誤り',len(errs))
    if out: pg.screenshot(path=f'{out}/p_end.jpg',type='jpeg',quality=78)
    open(f'{CK}/{R}{FZ}_end.json','w',encoding='utf-8').write(pg.evaluate("()=>{HV.save();return JSON.stringify(HV.S)}"))
    b.close()
