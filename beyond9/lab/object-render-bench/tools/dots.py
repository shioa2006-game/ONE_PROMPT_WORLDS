"""Dots の指摘のうち、選択判定に関わるものを確かめる。  python -B tools/dots.py [出力.json]
  1. 指摘された2点を、Phase 3.0-B の研究室と、この比較室で実際に押す
  2. 見えている画素を格子状に押し、押した物がそのまま選ばれる割合を、判定ごと・表示の大きさごとに数える"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from room import room

PLACES = ('court', 'hill', 'forest', 'gorge')
OLD = '/lab/object-art/index.html?tab=see&place=gorge&quiz=34&still=0'
# 倍率は、舞台の1単位が画面の何pxか。横1280で表示した100%・50%・25%
AUDIT = """([place, from, to]) => { const RB = RenderBench, KEYS = ['rect', 'stage', 'shape'], out = { on: { points: 0, things: 0 }, aim: {} }; for (let quiz = from; quiz <= to; quiz++) {
  const items = RB.scene.items(RB.scene.base({ scene: place, quiz, still: true })), r = RB.hit.audit(items, { scale: .8, step: 4 }), o = out.on; o.points += r.points; o.things += r.things; for (const k of KEYS) { const q = o[k] = o[k] || { ok: 0, wrong: 0, none: 0, bad: 0 }; for (const n in q) q[n] += r[k][n]; }
  for (const [name, scale] of [['100%', .8], ['50%', .4], ['25%', .2]]) { const a = RB.hit.aim(items, { scale }); for (const off in a) { const q = out.aim[name + ' ' + off + 'px'] = out.aim[name + ' ' + off + 'px'] || { n: 0, rect: 0, stage: 0, shape: 0 }; for (const n in q) q[n] += a[off][n]; } } } return out; }"""


def press_old():
    """元の研究室。表示領域 1363×936。押すたびに印を消してから、選ばれた番号を読む"""
    with room(1363, 936) as page:
        page.goto(page.home.replace('/lab/object-render-bench/index.html', OLD)); page.wait_for_function('() => window.lab && lab.projection'); out = []
        for x, y in ((344, 517), (345, 508)):
            page.evaluate('() => { lab.s.marks = []; }'); page.mouse.click(x, y)
            out.append({'point': [x, y], **page.evaluate("""([x, y]) => { const b = document.getElementById('picture').getBoundingClientRect(), p = lab.projection, u = (x - b.left - p.ox) / p.k, v = (y - b.top - p.oy) / p.k, over = p.hit.filter(r => u >= r.x && u < r.x + r.w && v >= r.y && v < r.y + r.h).map(r => r.it.kind + '#' + r.i); return { stage: [Math.round(u), Math.round(v)], overlapping: over, chosen: lab.s.marks.map(i => { const h = p.hit.find(q => q.i === i); return h.it.kind + '#' + i; }) }; }""", [x, y])})
        return out


def press_new(points):
    with room(1363, 936, '?tab=see&place=gorge&quiz=34') as page:
        page.evaluate("() => lab.render({ tab: 'see', place: 'gorge', quiz: 34 })")
        return page.evaluate("""points => points.map(([x, y]) => { const items = lab.place.items; return Object.fromEntries(Object.keys(RenderBench.hit.NAMES).map(k => { const i = RenderBench.hit.pick(k, items, x, y, { scale: .7 }); return [k, i < 0 ? null : items[i].kind + '#' + i]; })); })""", points)


def audit(job):
    with room(900, 600) as page:
        return page.evaluate(AUDIT, job)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    with ThreadPoolExecutor(4) as pool:  # 場所ごとに別のブラウザーで数える（時間は測らないので同時でよい）
        a = pool.submit(press_old); parts = list(pool.map(audit, [(p, 1, 15) for p in PLACES])); old = a.result()
    new = press_new([o['stage'] for o in old]); add = lambda x, y: {k: add(v, y[k]) if isinstance(v, dict) else v + y[k] for k, v in x.items()}; total = parts[0]
    for part in parts[1:]:
        total = add(total, part)
    for o, n in zip(old, new):
        print(o['point'], '舞台', o['stage'], '重なる矩形', o['overlapping'], '→ 元の研究室', o['chosen'], '／ 比較室', n)
    on = total['on']; print(f"見えている画素の上を押す（{on['things']}点・{on['points']}か所）", {k: f"正しい {on[k]['ok'] / on['points']:.2%} 別の物 {on[k]['wrong'] / on['points']:.2%} 選ばれない {on[k]['none'] / on['points']:.2%} 選びにくい物 {on[k]['bad']}点" for k in ('rect', 'stage', 'shape')})
    for name, a in total['aim'].items():
        print('真ん中からのずれ', name, f"{a['n']}回", {k: f"{a[k] / a['n']:.1%}" for k in ('rect', 'stage', 'shape')})
    if len(sys.argv) > 1:
        json.dump({'press': [{**o, 'new': n} for o, n in zip(old, new)], **total, 'quizzes': '4か所×問題1〜15'}, open(sys.argv[1], 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
