"""2周の標本を結合して集計する。単位はms、容量は十進MB。"""
import json, math, statistics
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
raw=json.loads((ROOT/'results/benchmark.json').read_text(encoding='utf-8'))
def dist(a):
    a=sorted(a)
    def q(p):
        return round(a[math.ceil(p*len(a))-1],2)
    return dict(n=len(a),median=q(.5),p95=q(.95),p99=q(.99),worst=q(1),over50=sum(x>50 for x in a))
def avg(a):
    return round(statistics.mean(a),2)
def row(f):
    a=[i['dt'] for i in f]
    return dict(fps=round(1000/statistics.mean(a),2),**dist(a),draw=avg([i['draw'] for i in f]))
print(raw['environment'])
summary={}
for mode in 'ABC':
    runs=[i for i in raw['runs'] if i['mode']==mode]
    allframes={k:[f for r in runs for f in r['cases'][k]['frames']] for k,v in runs[0]['cases'].items() if v}
    cases={k:row(f) for k,f in allframes.items()}
    common=row([f for k in ['still','pan','zoom','march','dense'] for f in allframes[k]])
    mem=[case['memory'] for r in runs for case in r['cases'].values() if case]+[r['first'] for r in runs]
    peak={k:round(max((v[k] or 0) for v in mem)/1e6,2) for k in ('image','cache','heap','stack')}
    cold={k:avg([r['cold'][k] for r in runs]) for k in ('draw','land','build','other','generated')}
    cold['cache']=avg([r['cold']['land']+r['cold']['build']+r['cold']['other'] for r in runs])
    chunks=[t for f in allframes['load'] for t in f['chunks']]
    totals=[sum(f['chunks']) for f in allframes['load'] if f['chunks']]
    new=[r['cases']['add']['frames'][6] for r in runs]
    if mode!='B':
        # Aは毎フレーム、Cは15フレームごとに向きが変わる。
        change=[f for i,f in enumerate(allframes['rotate']) if mode=='A' or i%15==14]
        rotation=dict(**row(change),build=avg([r['build'] for r in change]),
                      first=[r['cases']['rotate']['frames'][0 if mode=='A' else 14]['dt'] for r in runs])
    else:
        rotation=None
    summary[mode]=dict(common=common,cases=cases,changes=rotation,peakMB=peak,cold=cold,
        warmDraw=avg([r['warm']['draw'] for r in runs]),chunk=dist(chunks),frameChunks=dist(totals),
        firstFrame=avg([r['firstFrameMs'] for r in runs]),addDraw=[f['draw'] for f in new],addDt=[f['dt'] for f in new])
    print(mode,summary[mode])
(ROOT/'results/summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
