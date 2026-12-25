"""何本かの通し（tools/play.py --cover）を合わせて、一度も通らなかったコードを表示する。
 python tools/uncovered.py <cover.json>…"""
import sys, json, pathlib
js = pathlib.Path(__file__).resolve().parent.parent / 'js'; done = {}
for f in sys.argv[1:]:
    for name, rs in json.loads(pathlib.Path(f).read_text(encoding='utf8')).items():
        n = len((js / name).read_text(encoding='utf8')); hit = bytearray(n)
        for r in sorted(rs, key=lambda r: (r['startOffset'], -r['endOffset'])): hit[r['startOffset']:r['endOffset']] = bytes([1 if r['count'] else 0]) * (min(n, r['endOffset']) - r['startOffset'])
        old = done.get(name); done[name] = bytearray(a | b for a, b in zip(old, hit)) if old else hit
for name, hit in done.items():
    src = (js / name).read_text(encoding='utf8'); print(f'== {name} 通った割合 {sum(hit) / len(hit) * 100:.0f}%'); i = 0
    while i < len(hit):
        if hit[i]: i += 1; continue
        j = i
        while j < len(hit) and not hit[j]: j += 1
        s = ' '.join(src[i:j].split())
        if len(s) > 6: print(f"  {src.count(chr(10), 0, i) + 1}行 {s[:int(230)]}")
        i = j
