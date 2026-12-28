"""自由探索セーブから全語を使用し、13か所を巡回して選択範囲とヒープを調べる。先に free.py を実行。"""
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
from capture import ROOT, ARGS, load

SPELLS="""async()=>{
    HV.speed=6; HV.auto=1;
    const result=[];
    for (const word of HV.WORD_ORDER) {
        const target=word==='ami'||word==='som'?'lotta':'pot';
        const fx=word==='non'?['non','ruf']:[word];
        const n=HV.S.casts;
        const ok=await BOT.cast(target,fx,'cstone');
        if (!ok||HV.S.casts!==n+1) throw Error(word+' '+BOT.log);
        result.push(word);
        document.querySelector('[data-s=undo]').click();
        await BOT.idle();
    }
    return result;
}"""
LAP="""async()=>{
    HV.speed=40; HV.auto=1;
    const G=HV.stage,W=HV.world;
    let count=0, bad=[], centers=[];
    for (let id of Object.keys(HV.places)) {
        await BOT.go(id);
        await new Promise(r=>setTimeout(r,100));
        const hud=document.querySelector('#panel').offsetTop;
        for (let item of W.ents) {
            if(item.gone||item.noPick||item.ghost)continue;
            count++;
            const a=G.body(item);
            let hits=0;
            for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++) {
                const x=a.cx+a.w*i*.13,y=a.cy+a.h*j*.13;
                const t=G.screen(x,y);
                if(t.x>=0&&t.y>=0&&t.x<G.view.w&&t.y<hud&&G.pick(x,y,14)===item)hits++;
                else if(!i&&!j)centers.push(item.id);
            }
            if(!hits)bad.push(id+'/'+item.id);
        }
    }
    return {count,bad,centers};
}"""


def tour(pg,laps):
    errors=[]
    pg.on('pageerror',lambda err:errors.append(str(err)))
    load(pg,ROOT,'free','class')
    print('詠唱',pg.evaluate(SPELLS),flush=True)
    # JSヒープだけを記録。画像バッファやGPUメモリは別に扱う。
    cdp=pg.context.new_cdp_session(pg)
    for i in range(laps):
        result=pg.evaluate(LAP)
        pg.wait_for_timeout(500)
        cdp.send('HeapProfiler.collectGarbage')
        size=cdp.send('Runtime.getHeapUsage')['usedSize']
        print(i+1,result,'JS MiB',round(size/1048576,2),flush=True)
        assert not result['bad'], result
        assert not errors,errors


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--size',default='1280x720')
    parser.add_argument('--laps',type=int,default=4)
    args=parser.parse_args()
    w,h=map(int,args.size.split('x'))
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',args=ARGS)
        tour(b.new_page(viewport=dict(width=w,height=h)),args.laps)
        b.close()
