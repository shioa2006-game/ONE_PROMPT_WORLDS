# 別解・寄り道・でたらめ操作の確認。先に playthrough.py <フォルダ> で各段階の記録を作っておく
#  python tools/routes.py <フォルダ> [組の名前,…]    組どうしは独立なので、同時に走らせてよい
import sys, os, time
sys.path.insert(0,os.path.dirname(__file__)); sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
from km import Game
D=sys.argv[1]; st=lambda n:open(f'{D}/{n}.json',encoding='utf-8').read()
L,HO,DO,RI='tika sura','horma sura','dorum sura','riran sura'
def run(pw,name,state,f):
    t=time.time(); g=Game(pw,state=st(state))
    try: g.title('つづきから'); m=f(g); g.idle(); assert not g.errs,g.errs[:3]; print('OK ',name,m or '',round(time.time()-t,1)); r=1
    except Exception as e: print('NG ',name,repr(e)[:420],g.errs[:3],g.log[-4:]); r=0
    g.close(); return r
def tower_gate(g): # 門のランタンの光で塔へ
    g.go('gate'); assert g.cast(L,'gateLamp','noe'); g.go('tower'); g.cast(L,'noe','globe'); assert not g.F('globe'); g.cast(L,'globe','kara'); g.go('hall'); g.cast(L,'candle','noe'); g.go('tower'); g.cast(L,'noe','globe'); assert g.phase()=='heat'
def heat_noe(g): assert g.cast(HO,'noe','kara'); assert g.F('karaWarm')
def mud_fly(g):
    for d in ['noe','boat','frogA']: g.cast(DO,'don',d)
    assert g.F('donFree') and g.F('donFly') and g.phase()=='fest'; return 'donFly=%s'%g.F('donFly')
def fest_mute(g): # 声をあげてしまい、唱えられなくなる → 鈴でもどる
    g.cast(RI,'noe','lantA'); assert not g.cast(RI,'corne','lantB'); g.bell(); g.cast(RI,'corne','lantA'); g.cast(RI,'cat','lantB'); g.cast(RI,'marta','kara'); assert g.phase()=='gorge'
def gorge_log(g):
    for i,d in enumerate(['grock','noe','corne','grock','noe']):
        if g.F('crossed'): break
        g.cast(DO,'log',d)
    assert g.F('logway') and g.F('crossed'); assert g.cast(RI,'don','sdoor'); assert g.F('doorOpen'); g.act(); assert g.phase()=='ruin'
def gorge_fly(g):
    g.cast(RI,'corne','sdoor'); assert g.F('doorOpen')
    g.cast(DO,'noe','grock'); g.cast(DO,'corne','grock')
    for i in range(3):
        if g.F('crossed'): break
        g.cast(DO,'don','grock')
    assert g.F('crossed'); g.act(); assert g.phase()=='ruin'
def gorge_order(g): # 先にドンを軽くしてから凍らせる、渡ってから扉
    g.cast(DO,'don','grock'); g.cast(HO,'fall','noe'); assert g.F('crossed') and not g.F('doorOpen'); g.cast(RI,'fall','sdoor'); g.act(); assert g.phase()=='ruin'
WM="KM.things.mural.pickable()"
def ruin_voice(g): # 声でおびきよせる
    g.cast(RI,'don','sconce'); g.pg.wait_for_function(WM,timeout=9000); g.cast(L,'rshroomC','mural'); assert g.F('mural'); assert not g.cast(L,'gui','noe'); g.cast('riran nosta','gui'); g.cast('dorum nosta','gui'); g.cast('tika nosta','gui'); assert g.phase()=='light'
def ruin_waste(g): # きのこの光をぜんぶ食べられても、また光る
    for i in range(3):
        for s in ['rshroomA','rshroomB','rshroomC']:
            if g.ev('(i)=>KM.lv(i,"L")',s): g.cast(L,s,'noe' if i else 'sconce')
        for _ in range(3): g.cast(HO,'noe','sconce'); g.cast(HO,'sconce','noe')
    a=g.ev("()=>['rshroomA','rshroomB','rshroomC'].map(i=>KM.lv(i,'L'))"); assert sum(a)>0,a; g.cast(L,[s for s,v in zip(['rshroomA','rshroomB','rshroomC'],a) if v][0],'sconce'); g.pg.wait_for_function(WM,timeout=9000); a=g.ev("()=>['rshroomA','rshroomB','rshroomC'].filter(i=>KM.lv(i,'L'))"); g.cast(L,a[0],'mural'); assert g.F('mural')
def sky(q,src):
    def f(g):
        if q==RI: g.cast(DO,'noe','kara'); assert not g.F('starUp')
        g.cast(q,src,'kara'); assert g.pg.query_selector('#end'); g.pg.click('#end >> text=表紙へ'); g.pg.wait_for_timeout(300); g.title('つづきから'); assert g.phase()=='end'; return g.ev('()=>JSON.stringify(KM.S.gift)')
    return f
def side(g): # 結末のあとの寄り道を ぜんぶ
    F=g.F; g.go('kitchen'); g.cast(HO,'juju','fish'); assert F('fish'); g.cast(HO,'oven','corn'); g.cast(HO,'oven','corn'); assert F('pop'); g.cast(HO,'oven','noe'); g.go('court'); g.cast(HO,'noe','fountain'); g.cast(HO,'corne','fountain'); g.cast(HO,'don','fountain') if not F('fountain') else 0; assert F('fountain'); g.cast(DO,'chick','noe'); assert F('chick'); g.cast('dorum nosta','boulder'); assert F('boulder'); g.bell()
    g.go('gate'); g.cast(DO,'crate','noe'); g.cast(DO,'crate','don'); g.cast(DO,'crate','corne'); g.tap('crate'); assert F('shard1'); g.cast(HO,'noe','vane'); assert F('vane'); g.cast(RI,'corne','gol'); assert F('manzai'); g.cast('riran nosta','gal'); assert F('galHome'); g.bell()
    g.go('lake'); g.tap('nushi'); g.cast(HO,'water','noe'); g.cast(HO,'water','kara') if g.ev("()=>KM.lv('water','H')") else 0; g.tap('shrine'); assert F('shard3'); g.go('court'); g.tap('tablet'); g.tap('tablet'); assert F('law3'); g.bell()
    g.go('town'); g.cast(RI,'pam','kara'); g.cast(RI,'pom','pam'); g.cast(RI,'kara','pom'); assert F('twins'),'twins'; assert g.ev("()=>KM.has('kurura')"); g.cast('riran kurura','cat','marta'); g.bell(); g.go('hall'); g.cast(RI,'corne','portrait'); assert F('portrait'); g.go('class'); g.cast(HO,'noe','tea'); g.cast(HO,'corne','tea'); assert F('teaWarm'); g.cast(L,'lamp','cup'); g.go('tower'); g.cast(HO,'don','tube'); g.tap('tube'); assert F('peeked'); g.cast(RI,'don','mbox'); g.tap('mbox')
    m=g.ev("()=>Object.keys(KM.CURIO).filter(k=>!KM.CURIO[k][3]())"); return '未解決の気になること: %s ／記録 %s'%(m,g.ev('()=>Object.keys(KM.S.found).length'))
MON="""async([seed,n])=>{let s=seed;const R=k=>{s=(s*1103515245+12345)&0x7fffffff;return Math.floor(s/65536)%k};KM.ui.auto=true;const T=KM.totalDrops();const start=KM.S.phase;let c=0;
 for(let i=0;i<n&&KM.S.phase===start;i++){while(KM.busy)await new Promise(r=>setTimeout(r,2));const ids=KM.stage.list().filter(o=>!o.d.ghost&&(!o.d.pickable||o.d.pickable())).map(o=>o.id);const k=R(20),a=ids[R(ids.length)],b=ids[R(ids.length)];
  if(k<13){const qs=KM.S.words.filter(w=>KM.WORDS[w].kind==='q'),vs=KM.S.words.filter(w=>KM.WORDS[w].kind==='v');if(!qs.length)continue;const q=[KM.WORDS[qs[R(qs.length)]].q];if(R(4)===0){const z=KM.WORDS[qs[R(qs.length)]].q;if(!q.includes(z))q.push(z)}KM.S.spell={q,v:vs[R(vs.length)]};await KM.play.cast(a,KM.S.spell.v==='nosta'?null:b);c++}
  else if(k<17)await KM.play.tap(a);else if(k===17){if(KM.F('bellGot'))await KM.play.bell()}else if(KM.from('tower')&&KM.S.place!=='sky'){const ps=KM.story.PLACES.filter(p=>KM.story.open(p));await KM.play.go(ps[R(ps.length)])}
  for(const id in KM.S.d)for(const q of KM.QS)for(const x of KM.S.d[id][q])if(!Array.isArray(x)||x.length!==2||!KM.things[x[0]])throw new Error('こわれた しずく '+id+q+JSON.stringify(x))}
 while(KM.busy)await new Promise(r=>setTimeout(r,2));KM.ui.auto=false;return [start,KM.S.phase,c,KM.S.place]}"""
def monkey(seed,n,solve): # でたらめに遊んだあとでも、鈴を鳴らせば ふつうに進めるか
    def f(g):
        r=g.ev(MON,[seed,n]); 
        if r[0]==r[1]:
            if g.F('bellGot'): g.bell()
            solve(g); assert g.phase()!=r[0],('進めない',g.info())
        return r
    return f
def s_tower(g):
    if not g.F('kara'): g.go('class'); g.cast(L,'lamp','noe'); g.go('tower'); g.cast(L,'noe','kara') if not g.F('kara') else 0; g.cast(L,'kara','globe')
    else: g.go('class'); g.cast(L,'lamp','noe'); g.go('tower'); g.cast(L,'noe','globe')
def s_heat(g):
    g.go('kitchen'); g.F('karaWarm') or g.cast(HO,'oven','kara'); g.go('lake')
def s_mud(g): g.go('lake'); g.cast(DO,'don','boat'); g.phase()=='mud' and g.cast(DO,'don','frogA')
def s_fest(g):
    g.go('town')
    for a,b in [('corne','pump'),('don','doll'),('cat','bell'),('marta','lantA')]:
        if g.phase()=='fest': g.cast(RI,a,b)
def s_gorge(g):
    g.go('gorge')
    if not g.F('doorOpen'): g.cast(RI,'fall','sdoor')
    if not g.F('crossed'): g.cast(HO,'fall','grock')
    if not g.F('crossed'): g.cast(DO,'don','grock')
    g.act()
def s_ruin(g):
    g.go('ruin')
    if not g.F('mural'):
        for k in range(6):
            a=g.ev("()=>['rshroomA','rshroomB','rshroomC'].filter(i=>KM.lv(i,'L'))")
            if g.ev('()=>'+WM) and a: g.cast(L,a[0],'mural'); break
            if a: g.cast(L,a[0],'sconce')
            else: g.cast(HO,'noe','sconce')
            try: g.pg.wait_for_function(WM,timeout=3000)
            except Exception: pass
    for w in ['tika','dorum','riran']:
        if g.phase()=='ruin' and g.ev("(q)=>KM.lv('gui',q)",{'tika':'L','dorum':'W','riran':'S'}[w]): g.cast(w+' nosta','gui')
def s_light(g): g.go('hall') if g.info()['place']!='sky' else 0; g.cast('tika nosta','eternal') if g.info()['place']!='sky' else 0; g.cast(HO,'noe','kara'); g.pg.click('#end >> text=学校を'); g.idle()
def monkey_end(g): return g.ev(MON,[77,200])
G={'tower':[('門の光で塔へ','tower',tower_gate),('自分のぬくもりで','heat2',heat_noe),('ドンを浮かす','mud',mud_fly),('声をなくす','fest2',fest_mute)],
 'gorge':[('丸太の道','gorge2',gorge_log),('みんなで浮く','gorge2',gorge_fly),('順番を変える','gorge2',gorge_order)],'ruin':[('声でおびく','ruin',ruin_voice),('光をむだにする','ruin',ruin_waste)],
 'sky':[('声を貸す','sky',sky(RI,'corne')),('光を貸す','sky',sky(HO,'don'))],'side':[('寄り道ぜんぶ','end',side)],
 'm1':[(f'でたらめ tower{i}','tower',monkey(i*77+5,110,s_tower)) for i in (1,2)]+[('でたらめ heat','heat2',monkey(31,110,s_heat))],'m2':[(f'でたらめ mud{i}','mud',monkey(i*31+2,60,s_mud)) for i in (1,2)]+[(f'でたらめ fest{i}','fest2',monkey(i*13+7,70,s_fest)) for i in (1,2)],
 'm3':[(f'でたらめ gorge{i}','gorge2',monkey(i*19+3,80,s_gorge)) for i in (1,2,3)],'m4':[(f'でたらめ ruin{i}','ruin',monkey(i*23+1,80,s_ruin)) for i in (1,2)]+[('でたらめ light','light',monkey(9,120,s_light)),('でたらめ end','end',monkey_end)]}
if __name__=='__main__':
    ks=sys.argv[2].split(',') if len(sys.argv)>2 else list(G)
    with sync_playwright() as pw: r=[run(pw,*t) for k in ks for t in G[k]]
    sys.exit(0 if all(r) else 1)
