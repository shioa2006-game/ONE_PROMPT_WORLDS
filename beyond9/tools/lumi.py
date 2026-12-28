"""ルミの取り逃しの回帰テスト。先に python tools/play.py main を実行する。"""
import json
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CK = Path(gettempdir()) / 'beyond9_ck'


def start(page, step, clues):
    state = json.loads((CK / f'main_{step}.json').read_text(encoding='utf-8'))
    assert 'lumi' not in state['words']
    if clues:
        state['sight']['lumi'] = clues
    else:
        state['sight'].pop('lumi', None)
    # 前のプレイが終了時に自動保存するので、タイトルを開いてから検証用の記録を置く。
    page.goto((ROOT / 'index.html').as_uri())
    page.evaluate('s => localStorage.setItem(HV.SAVE_KEY, JSON.stringify(s))', state)
    page.reload()
    assert page.evaluate('() => HV.load().sight.lumi || []') == clues
    page.evaluate('() => { HV.auto = 1; HV.speed = 50; HV.autoPick = 0; }')
    page.add_script_tag(path=str(ROOT / 'tools/bot.js'))
    page.locator('[data-g=cont]').click()
    page.evaluate('() => BOT.idle()')


def check_book(page):
    assert not page.evaluate("() => HV.knows('lumi')")
    page.locator('.tool[data-k=book]').click()
    read = page.locator('[data-read=lumi]')
    assert '3/3' in read.locator('..').inner_text()
    read.click()
    assert sorted(page.locator('.read3 canvas').evaluate_all('a => a.map(e => e.dataset.k)')) == ['dake', 'mushroom', 'rlamp']
    page.locator('.opts button', has_text='光っている').click()
    page.evaluate('() => BOT.idle()')
    assert page.evaluate("() => HV.knows('lumi')")


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    pg = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.set_default_timeout(6000)
    for route in ('戦闘', '鎮静'):
        start(pg, 'f1', [])
        pg.evaluate("""async () => {
            await BOT.go('library'); await BOT.card('rl1'); await BOT.card('rl2');
            await BOT.go('forest'); await BOT.card('mr1'); await BOT.card('mr2');
            const info = HV.play.info;
            HV.play.info = e => {
                if (e.kind === 'dake') throw Error('ネムレズダケを直接選択した');
                return info(e);
            };
        }""")
        assert pg.evaluate('() => HV.S.sight.lumi') == ['rlamp', 'mushroom']
        if route == '戦闘':
            pg.evaluate("""async () => {
                await BOT.enc('d3');
                await BOT.fight((b, f) => f.some(t => t.kind === 'dake')
                    ? (b.voice >= 2 ? [['sil'], ['ig']] : 'breath') : BOT.ig(b, f));
            }""")
        else:
            pg.evaluate("() => BOT.cast(['sil'], ['sil', 'sil'])")
        assert pg.evaluate("() => HV.F('g_dake') && HV.S.step === 'f2' && !HV.world.fighting")
        check_book(pg)
        print(route, '→ 森を出る前に3/3、解読成功')

    for old in ([], ['mushroom', 'rlamp'], ['rlamp', 'dake', 'mushroom']):
        start(pg, 'end', old)
        expected = old if 'dake' in old else old + ['dake']
        assert pg.evaluate('() => HV.load().sight.lumi') == expected
        if not old:
            pg.evaluate("""async () => {
                await BOT.go('library'); await BOT.card('rl1');
                await BOT.go('forest'); await BOT.card('mr1');
            }""")
            assert pg.locator('#card [data-a=read][data-w=lumi]').is_visible()
            pg.evaluate('() => HV.ui.closeCard()')
        check_book(pg)
        pg.evaluate("""async () => {
            await BOT.go('forest'); await BOT.cast('mushring', ['lumi']);
            await BOT.go('ruin1'); await BOT.cast('oldlamp', ['lumi']);
        }""")
        saved = pg.evaluate('() => HV.load()')
        assert saved['white']['mushring'] == saved['white']['oldlamp'] == 'lumi'
        assert sorted(saved['sight']['lumi']) == ['dake', 'mushroom', 'rlamp']
        assert saved['words'].count('lumi') == 1
        print(f'クリア後 {len(old)}/3 → 解読成功、きのこの輪・古いランプを回収して保存')
    # 取り逃しがほかにないか、敵と白ぬけの復元に頼らず残る手がかりを数える。
    start(pg, 'end', [])
    counts = pg.evaluate("""() => {
        const optional = ['gran', 'som', 'tera', 'lumi', 'vita'];
        const s = HV.S;
        s.words = s.words.filter(w => !optional.includes(w));
        s.sight = {lumi: s.sight.lumi};
        s.white = {};
        s.f.vitaOpen = 1;
        for (const p of Object.values(HV.places)) {
            for (const d of p.ents().filter(Boolean)) {
                const e = HV.laws.make(d, d.id);
                if (!e.s.hid && !e.d.plan) HV.play.info(e);
            }
        }
        return Object.fromEntries(optional.map(w => [w, new Set(s.sight[w]).size]));
    }""")
    assert min(counts.values()) >= 3, counts
    print('寄り道の5語の手がかり', counts)
    assert not errors, errors
    browser.close()
