# 検証用の共通部品。実際のマウス操作で遊ぶ（位置の計算だけ、ゲーム内の情報を使う）
import os, time, json
URL='file:///'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')).replace('\\','/')
class Game:
    def __init__(s, pw, w=1280, h=720, fast=True, touch=False, state=None, url=URL):
        s.b=pw.chromium.launch(channel='msedge'); s.ctx=s.b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); s.errs=[]; s.fast=fast; s.url=url; s.log=[]
        s.pg=s.ctx.new_page(); s.pg.on('pageerror',lambda e:s.errs.append(str(e)+' '+(e.stack or '')[:300])); s.pg.on('console',lambda m:s.errs.append(m.text) if m.type=='error' else None)
        s.pg.goto(url)
        if state: s.ev("(t)=>localStorage.setItem(KM.SAVE_KEY,t)",state); s.pg.reload()
        s.pg.wait_for_function('window.KM&&KM.ui&&KM.ui.onTitle'); s.ev("(f)=>{KM.fast=f;KM.opts.fastText=f}",fast); s.pg.wait_for_timeout(60)
    def ev(s,js,a=None): return s.pg.evaluate(js,a)
    def close(s): s.b.close()
    def title(s,label): s.pg.click(f'#tbtn >> text={label}'); s.pg.wait_for_timeout(30); return s.idle()
    # できごとを読みすすめ、操作できるようになるまで待つ
    def idle(s,limit=40,each=None):
        t0=time.time()
        while time.time()-t0<limit:
            st=s.ev("()=>({busy:!!KM.busy,sl:KM.stage.sliding(),dlg:!!document.querySelector('#dlg,#letter,#learn'),end:!!document.querySelector('#end'),t:document.querySelector('#dtext')?.textContent})")
            if st['end']: return 'end'
            if st['dlg']:
                if each: each(st)
                s.pg.mouse.click(s.pg.viewport_size['width']/2,s.pg.viewport_size['height']*.3); s.pg.wait_for_timeout(4 if s.fast else 40); continue
            if not st['busy'] and not st['sl']: return 'ok'
            s.pg.wait_for_timeout(12 if s.fast else 60)
        raise Exception('とまった: '+json.dumps(s.info(),ensure_ascii=False))
    def info(s): return s.ev("()=>({phase:KM.S.phase,place:KM.S.place,busy:KM.busy,flags:Object.keys(KM.S.flags).join(),goal:KM.story.goal().t})")
    def css(s,id):
        for _ in range(60): # 歩いて移動している あいだは待つ
            if s.ev("(id)=>{const o=KM.stage.find(id),a=KM.stage.A[id];return !o||!a||a.x===null||Math.abs(a.x-o.x)+Math.abs(a.y-o.y)<3}",id): break
            s.pg.wait_for_timeout(25)
        p=s.ev("""(id)=>{const o=KM.stage.find(id);if(!o)return null;const [x,y]=KM.stage.center(o),b=KM.stage.box(o),R=KM.ui.R;const pts=[[x,y]];for(const fx of [.5,.3,.7,.15,.85])for(const fy of [.5,.25,.75,.1,.9])pts.push([b[0]+b[2]*fx,b[1]+b[3]*fy]);
          for(const q of pts){if(q[0]<-KM.stage.ox+6||q[0]>KM.stage.W-KM.stage.ox-6||q[1]<8||q[1]>712)continue;const h=KM.stage.pick(q[0],q[1]);if(!h||h.id!==id)continue;const c=KM.stage.toCss(...q),vx=R.cx+c[0],vy=R.cy+c[1];const X=R.rot?innerWidth-vy:vx,Y=R.rot?vx:vy;const e=document.elementFromPoint(X,Y);if(e&&e.id==='cv')return [X,Y];}return null;}""",id)
        if not p: raise Exception('さわれない: '+id+' '+json.dumps(s.info(),ensure_ascii=False))
        return p
    def tap(s,id): s.idle(); p=s.css(id); s.pg.mouse.click(*p); s.pg.wait_for_timeout(15); return s.idle()
    def spell(s,*ws):
        s.idle(); cur=s.ev("()=>[...KM.S.spell.q.map(q=>KM.wordOfQ(q)),KM.S.spell.v].filter(Boolean)")
        if cur==list(ws): return
        for w in cur: s.pg.click(f'#stones [data-w={w}]')
        qs=[w for w in ws if w not in('sura','kurura','nosta')]
        s.pg.click(f'#stones [data-w={qs[0]}]')
        if len(qs)>1: s.pg.click('.slot.plus'); s.pg.click(f'#stones [data-w={qs[1]}]')
        s.pg.click(f'#stones [data-w={ws[-1]}]'); got=s.ev("()=>[...KM.S.spell.q.map(q=>KM.wordOfQ(q)),KM.S.spell.v]"); assert got==list(ws),(got,ws)
    def cast(s,ws,src,dst=None):
        s.spell(*ws.split()); a=s.css(src); m=s.pg.mouse; n=s.ev("()=>KM.S.casts"); m.move(*a); m.down(); m.move(a[0]+16,a[1]+5)
        if dst: b=s.css(dst)
        else:
            q=s.ev("""()=>{const R=KM.ui.R;for(let y=90;y<560;y+=30)for(let x=40;x<1240;x+=40){if(KM.stage.pick(x,y))continue;const c=KM.stage.toCss(x,y),X=R.cx+c[0],Y=R.cy+c[1];const e=document.elementFromPoint(X,Y);if(e&&e.id==='cv')return [X,Y];}return null}"""); b=q
        m.move((a[0]+b[0])/2,(a[1]+b[1])/2); m.move(*b); s.tr=s.ev("()=>document.querySelector('#jp').textContent"); m.up(); s.pg.wait_for_timeout(20); r=s.idle(); ok=s.ev("()=>KM.S.casts")>n; s.log.append((ws,src,dst,ok,s.tr)); return ok
    def bell(s): s.idle(); s.pg.click('#bell'); s.pg.wait_for_timeout(20); return s.idle()
    def act(s): s.idle(); s.pg.click('#act'); s.pg.wait_for_timeout(20); return s.idle()
    def go(s,p):
        s.idle(); s.pg.click('#m_map'); s.pg.wait_for_timeout(20)
        for _ in range(4000):
            if s.pg.query_selector(f'#map [data-p={p}]'): break
            if s.pg.query_selector('#dlg,#letter,#learn'): s.pg.mouse.click(640,200)
            s.pg.wait_for_timeout(5)
        s.pg.click(f'#map [data-p={p}]'); s.pg.wait_for_timeout(30); return s.idle()
    def state(s): return s.ev("()=>{KM.save();return localStorage.getItem(KM.SAVE_KEY)}")
    def phase(s): return s.ev("()=>KM.S.phase")
    def F(s,k): return s.ev("(k)=>!!KM.S.flags[k]",k)
    def shot(s,f): s.pg.screenshot(path=f)
