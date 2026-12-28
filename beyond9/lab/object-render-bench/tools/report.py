"""docs/data の計測結果から、PERFORMANCE.md の表を書き直す。  python -B tools/report.py
文章は PERFORMANCE.md に直接書く。表は <!-- 表:名前 --> と <!-- /表 --> の間だけを置き換える。"""
import json
import re
import sys
from room import ROOT

NAMES = {'A': 'A 毎回コード', 'B': 'B 3.0-Bの保存', 'B2': 'B′ 場面単位の保存', 'C': 'C 書き出し', 'C2': 'C′ 書き出し・縮小', 'D': 'D 併用'}
load = lambda n: json.loads((ROOT / f'docs/data/{n}.json').read_text(encoding='utf-8'))['data']


def way(key):
    """「場面 方式」を（場面, 方式の名前）に分ける"""
    a, _, b = key.rpartition(' '); return a, NAMES[b]


def grid(head, rows):
    return '\n'.join(['| ' + ' | '.join(head) + ' |', '|' + '---|' * 2 + '---:|' * (len(head) - 2)] + ['| ' + ' | '.join(map(str, r)) + ' |' for r in rows])


def runs(name, split=way, sub=None):
    data = load(name); data = data[sub] if sub else data
    return grid(['条件', '方式', 'JS 平均（最小〜最大）', 'JS 遅い5%', '間隔 中央', '間隔 遅い5%', '間隔 最大', '平均fps', '1回以上逃した', '2回以上逃した', '入るまで', '最長の停止', '画像', '推定メモリ'],
                [[*split(k), f"{r['js']:.2f}（{r['js_span'][0]:.2f}〜{r['js_span'][1]:.2f}）", f"{r['js_p95']:.1f}", f"{r['gap']:.1f}", f"{r['gap_p95']:.1f}", f"{r['gap_max']:.1f}", f"{r['fps']:.0f}", f"{r['late1']:.0%}", f"{r['late2']:.0%}", f"{r['enter']:.0f}", f"{r['stop']:.0f}", f"{r['images']}枚", f"{r['mib']:.1f}"] for k, r in data['rows'].items()])


def weak(name):
    """「場面 方式 大きさ」の並び"""
    def split(k):
        s, w, z = k.split(' '); return f'{s}　{z}', NAMES[w]
    return runs(name, split)


def cache():
    return grid(['画面と基準値', '保存', '命中率', '使い回し', '作り直し', '直接描く', '捨てた', '保存枚数', '画素数', 'メモリ推定', 'JS 平均', 'fps'],
                [[f"{r['res']}・{r['base']}", {'lru': 'B 3.0-B', 'keep': 'B′ 場面単位', 'keep小': 'B′ 上限を400万に'}[r['mode']], f"{r['rate']:.0%}", *(f'{r[k]:.0f}' for k in ('hits', 'misses', 'direct', 'evicted')), f"{r['images']}枚", f"{r['pixels'] / 1e4:.0f}万", f"{r['pixels'] * 4 / 1048576:.1f} MiB", f"{r['js']:.1f}", f"{r['fps']:.0f}"] for r in load('cache')['runs']])


def reads():
    rows = []
    for k, r in load('load').items():
        if k.startswith('page'):
            continue
        s, w, net = k.split('|'); w, _, q = w.partition(' '); rows.append([s, NAMES[w] + (f'（{q}）' if q else ''), net, r['total'], f"{r['span'][0]}〜{r['span'][1]}", r['stop'], r['read'], r['decode_sum'], r['files'], f"{r['bytes'] / 1e6:.2f}"])
    return grid(['場面', '方式', '通信', '全体', '範囲', '最長の停止', '読み込み', '展開の合計', '枚数', 'MB'], rows)


def boot():
    rows = []
    for k, r in load('boot').items():
        s, w, net = k.split('|'); w, _, q = w.partition(' '); rows.append([s, NAMES[w] + (f'（{q}）' if q else ''), net, r['code'], r['total'], f"{r['span'][0]}〜{r['span'][1]}"])
    return grid(['場面', '方式', '通信', 'コードを読み終わる', '最初の場面が出る', '範囲'], rows)


def move():
    d = load('move')['switch']; steps = list(d['B'])
    return grid(['操作', '見る値', *(NAMES[w] for w in ('B', 'B2', 'C', 'D'))], [[s, '全体（最長の停止）', *(f"{d[w][s]['ms']}（{d[w][s]['stop']}）" for w in ('B', 'B2', 'C', 'D'))] for s in steps])


def magic():
    rows = []
    for k, r in load('magic').items():
        w, _, note = k.partition(' '); rows.append([NAMES[w] + (f'（{note}）' if note else ''), f"{r['mib']} MiB", *(f"{r[s]['mean']:.1f}／{r[s]['max']:.1f}" for s in ('still', 'start', 'during')), f"{r['late']}"])
    return grid(['方式', '画像', '変化なし 平均／最大', '変わり始め 平均／最大', '変化中 平均／最大', '25ms超（480枚中）'], rows)


def make():
    d = load('make'); names = {'rock': '大きな岩', 'stone': '石', 'bush': 'しげみ', 'log': '丸太', 'tree': '広葉樹'}
    return grid(['種類', '作り込み', '形の計算', '描画命令', '描き終わりまで', '平均の画素数'], [[names[k.split('|')[0]], ('Light', 'Standard', 'High')[int(k.split('|')[1])], *(f'{x:.2f}' for x in v[:3]), f'{v[3]:,.0f}'] for k, v in d.items() if isinstance(v, list) and not k.startswith('layer')])


def layers():
    d = load('make'); return grid(['層', '含むもの', 'High', 'Light'], [[k[6:].split('|')[0], {'back': '奥', 'mid': '中', 'front': '手前', 'sheet': '森を1枚に', 'sky': '空', 'land': '地面', 'canopy': '手前の枝'}[k.split('/')[1].split('|')[0]], f'{v[0]:.0f}＋{v[1]:.0f}', f"{d[k[:-1] + '0'][0]:.0f}＋{d[k[:-1] + '0'][1]:.0f}"] for k, v in d.items() if k.startswith('layer') and k.endswith('|2')])


def memory():
    rows = []
    for k, r in load('memory').items():
        s, pack, w, size = k.split(' '); rows.append([f"{s}　{size}", NAMES[w] + {'each': '・1本ずつ', 'sheet': '・森を1枚に', 'bands': ''}[pack], r['estimate'], r['added'], f"{r['span'][0]}〜{r['span'][1]}"])
    return grid(['場面', '方式', '画素数からの推定', '実測で増えた分', '範囲'], rows)


def idle():
    rows = []
    for k, r in load('idle').items():
        s, w, how = k.split(' '); rows.append([s, f'{NAMES[w]}・{how}', f"{r['renderer']}%", f"{r['GPU']}%"])
    return grid(['場面', '方式', '画面側', 'GPU側の処理'], rows)


TABLES = {'objects': lambda: runs('objects'), 'grove': lambda: runs('grove'), 'places': lambda: runs('places'), 'grand': lambda: runs('grand'), 'phone': lambda: runs('phone'), 'free': lambda: runs('free'), 'dpr2': lambda: runs('dpr2'), 'fit': lambda: runs('fit'), 'cpu4': lambda: weak('cpu4'), 'nogpu': lambda: weak('nogpu'),
          'cache': cache, 'load': reads, 'boot': boot, 'move': move, 'magic': magic, 'make': make, 'layers': layers, 'memory': memory, 'idle': idle}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); p = ROOT / 'PERFORMANCE.md'; s = p.read_text(encoding='utf-8'); used = re.findall(r'<!-- 表:(\w+) -->', s)
    s = re.sub(r'<!-- 表:(\w+) -->.*?<!-- /表 -->', lambda m: f'<!-- 表:{m[1]} -->\n{TABLES[m[1]]()}\n<!-- /表 -->', s, flags=re.S); p.write_text(s, encoding='utf-8', newline='\n'); print('書き直した表', len(used), '　使っていない表', sorted(set(TABLES) - set(used)))
