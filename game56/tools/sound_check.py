"""音を実時間より速く書き出し、最大値と実効値だけを調べる（聴いて確かめるものではない）。"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
names = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri())
    al = pg.evaluate('Sound.names')
    for n in names or al['songs'] + al['se']:
        r = pg.evaluate('([n,s,e])=>Sound.render(n,s,e)', [n, 12 if n in al['songs'] else 2.5, n not in al['songs']]); print(n, r, '割れの疑い' if r['peak'] >= .99 else '小さすぎ' if r['peak'] < .015 else '')
    b.close()
