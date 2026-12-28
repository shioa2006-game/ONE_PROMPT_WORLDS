"""資料用の比較画像を撮る。ゲームの素材には使わない。
  python -B tools/capture.py                 すべて
  python -B tools/capture.py base state tree scene   組ごと（互いに独立なので同時に実行できる）
場面は JPEG、無地の一覧は PNG（色数を減らして保存）。"""
import base64
import io
import sys
from PIL import Image
from lab import lab, ROOT

OUT = ROOT / 'docs'
VIEWS = {
    'base': {
        'set-new': {'tab': 'set', 't': 1}, 'set-old': {'tab': 'set', 'ver': 'old', 't': 1},
        'compare-rock': {'tab': 'compare', 'kind': 'rock'}, 'compare-stone': {'tab': 'compare', 'kind': 'stone'},
        'compare-bush': {'tab': 'compare', 'kind': 'bush', 'no': {'bush': 2}}, 'compare-log': {'tab': 'compare', 'kind': 'log'},
        'compare-tree': {'tab': 'trees', 'tview': 'former', 'no': {'tree': 12}},
        'scale': {'tab': 'scale'},
    },
    'tree': {
        'trees-12': {'tab': 'trees'}, 'trees-12-next': {'tab': 'trees', 'first': 13}, 'trees-ink': {'tab': 'trees', 'look': 'ink'}, 'trees-autumn': {'tab': 'trees', 'season': 'autumn'},
        'tree-fin': {'tab': 'trees', 'tview': 'one', 'no': {'tree': 9}},
        'forest-day': {'tab': 'trees', 'tview': 'forest', 'first': 21, 't': 1}, 'forest-dusk': {'tab': 'trees', 'tview': 'forest', 'first': 40, 'season': 'autumn', 'time': 'dusk', 't': 1}, 'forest-night': {'tab': 'trees', 'tview': 'forest', 'first': 21, 'time': 'night', 't': 1},
    },
    'scene': {
        **{f'scene-{p}': {'tab': 'scene', 'place': p, 't': 1} for p in ('court', 'hill', 'forest', 'gorge')},
        **{f'scene-{p}-old': {'tab': 'scene', 'place': p, 'ver': 'old', 't': 1} for p in ('court', 'gorge')},
        'scene-hill-dusk': {'tab': 'scene', 'place': 'hill', 'time': 'dusk', 'st': {'bush': 'bloom', 'log': 'bloom'}, 't': 1},
        'scene-forest-night': {'tab': 'scene', 'place': 'forest', 'time': 'night', 'st': {'log': 'fire', 'bush': 'bloom', 'rock': 'hot'}, 't': 1},
        'see-question': {'tab': 'see', 'place': 'court', 'quiz': 3}, 'see-answer': {'tab': 'see', 'place': 'court', 'quiz': 3, 'answer': True}, 'see-gray': {'tab': 'see', 'place': 'court', 'quiz': 3, 'look': 'gray'},
    },
}
# 状態の一覧：上段＝新しい絵、下段＝現行。フィンと同じ大きさ・同じ接地線・同じ影で並べる
SHEET = r'''([kind, states, mag, seed]) => {
  const W = ObjectArt.world, P = HV.pen, n = states.length, w = 1600, h = 900, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  c.fillStyle = '#f6f0df'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe7d0'; c.fillRect(0, h / 2, w, h / 2);
  const label = (t, x, y, size = 20, col = '#3a3048', al = 'center') => { c.font = `600 ${size}px "Yu Gothic UI",sans-serif`; c.textAlign = al; c.fillStyle = col; c.fillText(t, x, y); };
  ['new', 'old'].forEach((ver, r) => { const y = h / 2 * r + 372; label(ver === 'new' ? '新しい絵' : '現行', 36, h / 2 * r + 42, 22, '#3a3048', 'left');
    c.save(); c.translate(150, y); c.scale(1.12, 1.12); W.draw(c, { kind: 'fin', x: 0, y: 0, still: true }, 0, {}); c.restore();
    states.forEach((st, i) => { const x = 330 + (w - 360) * (i + .5) / n; c.save(); c.translate(x, y); c.scale(mag, mag); const it = { kind, seed, state: st, role: 'target', ver, still: true, flat: true, x: 0, y: 0 }; W.shadow(c, it, 0); W.draw(c, it, .6, { lod: 2, cache: false }); c.restore(); if (st !== null) label(W.STATES[kind][st][0], x, y + 58, 21, '#7a5a34'); }); });
  return cv.toDataURL();
}'''
SHEETS = {'state-rock': ['rock', ['normal', 'hurt', 'hot'], 2.2, 3], 'state-stone': ['stone', ['normal', 'up', 'big'], 2.2, 1], 'state-bush': ['bush', ['normal', 'bloom', 'burnt', 'stone'], 2.1, 2], 'state-log': ['log', ['normal', 'fire', 'burnt', 'bloom'], 1.5, 1]}
# 巨大化した石と岩：高さをそろえて並べる
PAIR = r'''() => {
  const W = ObjectArt.world, cv = document.createElement('canvas'); cv.width = 1600; cv.height = 640; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.fillStyle = '#f6f0df'; c.fillRect(0, 0, 1600, 640);
  const put = (it, x, m, t) => { c.save(); c.translate(x, 540); c.scale(m, m); const o = { role: 'target', ver: 'new', still: true, flat: true, x: 0, y: 0, ...it }; if (it.kind !== 'fin') W.shadow(c, o, 0); W.draw(c, o, 0, { lod: 2, cache: false }); c.restore(); c.font = '600 22px "Yu Gothic UI",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#7a5a34'; c.fillText(t, x, 604); };
  put({ kind: 'fin' }, 190, 1.5, 'フィン'); put({ kind: 'stone', state: 'normal', seed: 1 }, 440, 1.5, '石'); put({ kind: 'stone', state: 'big', seed: 1 }, 700, 1.5, '石を2回大きくした姿'); put({ kind: 'rock', state: 'normal', seed: 1 }, 1010, 1.5, '大きな岩'); put({ kind: 'rock', state: 'normal', seed: 4 }, 1350, 1.5, '大きな岩（別の番号）'); return cv.toDataURL(); }'''


def save(page, name, data=None):
    data = data or page.evaluate("(lab.paint(), document.getElementById('picture').toDataURL())")
    im = Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB')
    flat = name.startswith(('state-', 'compare-', 'trees-', 'big-', 'scale', 'set-')) or name == 'tree-fin'
    if flat:
        im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(OUT / f'{name}.png', optimize=True)
    else:
        im.save(OUT / f'{name}.jpg', quality=82, optimize=True, progressive=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); OUT.mkdir(exist_ok=True)
    for group in sys.argv[1:] or ('base', 'state', 'tree', 'scene'):
        with lab() as page:
            if group == 'state':
                for name, arg in SHEETS.items():
                    save(page, name, page.evaluate(SHEET, arg))
                save(page, 'big-stone-and-rock', page.evaluate(PAIR))
            else:
                for name, cond in VIEWS[group].items():
                    page.evaluate('o => lab.render(o)', cond); page.wait_for_timeout(120); save(page, name)
            print(group, 'エラー', page.errors)
