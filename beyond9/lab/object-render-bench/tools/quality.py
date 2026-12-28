"""画質と見分けを数値で比べる。  python -B tools/quality.py [出力.json]
  差　　… 方式A（毎回コード）を基準にした、同じ場面の画素の差。平均と、はっきり違う（1色でも24を超える）画素の割合
  見分け … 物の輪郭の内側と、その周り14単位の帯との色の差（Lab 色空間の距離）。大きいほど周りから浮いて見える
  縁　　 … 輪郭のすぐ内側（2.5単位）と外側（4単位）の色の差を、輪郭に沿って平均した値"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from room import room

SETUP = """() => {
  const RB = RenderBench, S = RB.scene;
  window.draw = async (o, w, h, format = 'lossless') => { S.reset(); RB.files.format = format; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const s = S.base({ still: true, ...o }); await S.prepare(s, w); S.paint(cv.getContext('2d'), s); return cv; };
  const pixels = cv => { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, k.width, k.height).data; };
  window.differ = async (o, w, h, ways) => { const a = pixels(await draw({ ...o, way: 'A' }, w, h)), out = {}; for (const [way, format] of ways) { const b = pixels(await draw({ ...o, way }, w, h, format)); let sum = 0, big = 0, n = 0, top = 0; for (let i = 0; i < a.length; i += 4) { const x = Math.abs(a[i] - b[i]), y = Math.abs(a[i + 1] - b[i + 1]), z = Math.abs(a[i + 2] - b[i + 2]), m = Math.max(x, y, z); sum += (x + y + z) / 3; if (m > 24) big++; if (m > top) top = m; n++; } out[way + (format === 'lossy' ? ' 品質90' : '')] = { mean: +(sum / n).toFixed(3), big: +(big / n * 100).toFixed(2), max: top }; } return out; };
  const lab = (r, g, b) => { const f = v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }, [R, G, B] = [f(r), f(g), f(b)], q = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116, x = q((.4124 * R + .3576 * G + .1805 * B) / .95047), y = q(.2126 * R + .7152 * G + .0722 * B), z = q((.0193 * R + .1192 * G + .9505 * B) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  // 輪郭の内と外を、画面の画素で集めて平均の色を比べる
  window.standout = async (o, w, h, format) => { const cv = await draw(o, w, h, format), d = pixels(cv), k = Math.min(w / 1600, h / 900) * (o.z || 1), ox = w / 2 - 800 * k, oy = h / 2 - 450 * k, items = S.items(S.base({ still: true, ...o })), H = RB.hit, out = [];
    items.forEach((it, i) => { if (it.kind === 'fin') return; const q = H.place(it, 0), xs = [...q].filter((_, j) => !(j % 2)), ys = [...q].filter((_, j) => j % 2), a = [[0, 0, 0, 0], [0, 0, 0, 0]], st = Math.max(1, .5 / k); for (let y = Math.min(...ys) - 14; y < Math.max(...ys) + 14; y += Math.max(st, 2)) for (let x = Math.min(...xs) - 14; x < Math.max(...xs) + 14; x += Math.max(st, 2)) { const inside = H.within(q, x, y); if (!inside && H.away(q, x, y) > 14) continue; if (items.some((v, j) => j !== i && v.y > it.y && v.kind !== 'fin' && H.within(H.place(v, 0), x, y))) continue; const X = Math.floor(x * k + ox), Y = Math.floor(y * k + oy); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const p = (Y * w + X) * 4, s = a[inside ? 0 : 1]; s[0] += d[p]; s[1] += d[p + 1]; s[2] += d[p + 2]; s[3]++; } if (a[0][3] < 4 || a[1][3] < 4) return; const [m, n] = a.map(s => lab(s[0] / s[3], s[1] / s[3], s[2] / s[3])); let e = 0, en = 0; for (let j = 0; j < q.length; j += 2) { const l = (j + 2) % q.length, dx = q[l] - q[j], dy = q[l + 1] - q[j + 1], L = Math.hypot(dx, dy); if (L < 3) continue; const X = (q[j] + q[l]) / 2, Y = (q[j + 1] + q[l + 1]) / 2, at = (m, side) => { const P = [X + side * m * dy / L, Y - side * m * dx / L]; const p = (Math.floor(P[1] * k + oy) * w + Math.floor(P[0] * k + ox)) * 4; return [H.within(q, ...P), p >= 0 && p < d.length ? lab(d[p], d[p + 1], d[p + 2]) : null]; }; let a1 = at(2.5, 1), b1 = at(4, -1); if (!a1[0]) { a1 = at(2.5, -1); b1 = at(4, 1); } if (!a1[0] || b1[0] || !a1[1] || !b1[1]) continue; e += Math.hypot(a1[1][0] - b1[1][0], a1[1][1] - b1[1][1], a1[1][2] - b1[1][2]) * L; en += L; } out.push({ kind: it.kind, role: it.role, edge: en ? e / en : 0, d: Math.hypot(m[0] - n[0], m[1] - n[1], m[2] - n[2]) }); }); return out; };
}"""
WAYS = [['B', 'lossless'], ['B2', 'lossless'], ['C', 'lossless'], ['C', 'lossy'], ['C2', 'lossless'], ['D', 'lossless']]
SHOTS = {
    '木立 2560×1440 等倍': [{'scene': 'grove', 't': 5}, 2560, 1440], '木立 1920×1080 等倍': [{'scene': 'grove', 't': 5}, 1920, 1080], '木立 1920×1080 2倍に拡大': [{'scene': 'grove', 't': 5, 'z': 2, 'cx': 560, 'cy': 520}, 1920, 1080], '木立 1920×1080 4倍に拡大': [{'scene': 'grove', 't': 5, 'z': 4, 'cx': 560, 'cy': 560}, 1920, 1080],
    '木立 1920×1080 25%に縮小': [{'scene': 'grove', 't': 5, 'z': .25}, 1920, 1080], '学院の中庭 1920×1080 昼': [{'scene': 'court'}, 1920, 1080], '学院の中庭 1920×1080 夜': [{'scene': 'court', 'time': 'night'}, 1920, 1080], '石橋の谷 1920×1080 夕方': [{'scene': 'gorge', 'time': 'dusk'}, 1920, 1080],
}
QUIZ = [('court', 13), ('forest', 33), ('court', 52), ('gorge', 57), ('hill', 8), ('gorge', 34)]


def differ(names):
    with room(800, 600) as page:
        page.evaluate(SETUP); return {n: page.evaluate('([a, ways]) => differ(...a, ways)', [SHOTS[n], WAYS]) for n in names}


def fine():
    """作り込みを下げたときの差。すべて High を基準に、同じ場面・同じ方式で比べる"""
    with room(800, 600) as page:
        page.evaluate(SETUP); return {f'{i} {n}': page.evaluate("""async ([scene, lod, back, z]) => { const at = o => draw({ scene, way: 'B2', t: 5, z, ...o }, 1920, 1080), px = cv => { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const g = k.getContext('2d'); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, k.width, k.height).data; }; const a = px(await at({ lod: 2, back: 2 })), b = px(await at({ lod, back })); let s = 0, big = 0; const n = a.length / 4; for (let i = 0; i < a.length; i += 4) { const x = Math.abs(a[i] - b[i]), y = Math.abs(a[i + 1] - b[i + 1]), w = Math.abs(a[i + 2] - b[i + 2]); s += (x + y + w) / 3; if (Math.max(x, y, w) > 24) big++; } return { mean: +(s / n).toFixed(3), big: +(big / n * 100).toFixed(2) }; }""", [i, l, b, z]) for i, z in (('grove', 1), ('forest', 1), ('court', 1)) for n, l, b in (('すべて Standard', 1, 1), ('物 High・背景 Light', 2, 0), ('物 Light・背景 High', 0, 2), ('すべて Light', 0, 0))}


def standout(job):
    name, o, fmt = job
    with room(800, 600) as page:
        page.evaluate(SETUP); rows = [r for place, quiz in QUIZ for r in page.evaluate('([o, f]) => standout(o, 1920, 1080, f)', [{'scene': place, 'quiz': quiz, **o}, fmt])]
    pick = lambda role: sorted(r['d'] for r in rows if r['role'] == role); t = pick('target'); mean = lambda a: round(sum(a) / len(a), 1)
    return name, {'target': mean(t), 'weak': sum(d < 12 for d in t), 'low': round(t[0], 1), 'n': len(t), 'scenery': mean(pick('scenery')), 'edge': mean([r['edge'] for r in rows if r['role'] == 'target']), 'edge_scenery': mean([r['edge'] for r in rows if r['role'] == 'scenery']), 'weak_kinds': sorted(r['kind'] for r in rows if r['role'] == 'target' and r['d'] < 12)}


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); names = list(SHOTS)
    jobs = [(f'{t} {w}', {'time': k, 'way': w}, 'lossless') for k, t in (('day', '昼'), ('dusk', '夕方'), ('night', '夜')) for w in ('A', 'B2', 'C')] + [('夜 C 品質90', {'time': 'night', 'way': 'C'}, 'lossy'), ('夜 B2 補助あり', {'time': 'night', 'way': 'B2', 'aid': True}, 'lossless'), ('昼 25% A', {'z': .25, 'way': 'A'}, 'lossless'), ('昼 25% C', {'z': .25, 'way': 'C'}, 'lossless'), ('夜 25% C', {'z': .25, 'time': 'night', 'way': 'C'}, 'lossless')]
    with ThreadPoolExecutor(5) as pool:  # 絵の比較だけで時間は測らないので、同時に走らせてよい
        a = [pool.submit(differ, names[i::4]) for i in range(4)]; f = pool.submit(fine); b = list(pool.map(standout, jobs)); lod = f.result(); diff = {k: v for f in a for k, v in f.result().items()}
    for n in names if '-q' not in sys.argv else ():
        print(n, '　'.join(f"{w} 平均{r['mean']} はっきり{r['big']}%" for w, r in diff[n].items()))
    for n, r in b:
        print(f"{n:14} 調べられる物 {r['target']}（最小 {r['low']}、12未満 {r['weak']}/{r['n']}点）　背景の物 {r['scenery']}　縁 {r['edge']} ／ {r['edge_scenery']}　{r['weak_kinds']}")
    for n, r in lod.items():
        print(f"作り込み {n:22} 平均{r['mean']} はっきり{r['big']}%")
    if len(sys.argv) > 1:
        json.dump({'fine': lod, 'difference': {n: diff[n] for n in names}, 'standout': dict(b), 'quiz': QUIZ}, open(sys.argv[1], 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
