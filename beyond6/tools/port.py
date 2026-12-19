"""過去5版の記録を同一URLで移行する。各検査で隔離したブラウザ環境を使う。"""
import json
import subprocess
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BASES = {'0.1.0': '1213b2c:beyond6', '0.2.0': 'e47d6ea:beyond6',
         '0.3.0': '420a10d:beyond6', '0.3.1': 'db71f6b:beyond6',
         '0.4.0': '431bcc0:beyond6'}
OLD = 'onePromptWorlds.beyond6.v1'
SAVE = 'onePromptWorlds.beyond6.v2'
TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript'}
CURRENT_FILES = {p.name: p.read_bytes() for p in ROOT.iterdir() if p.suffix in TYPES}


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT.parent)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        name = urlsplit(self.path).path.removeprefix('/beyond6/') or 'index.html'
        data = self.server.files.get(name)
        if data is None:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', TYPES[Path(name).suffix] + '; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


@contextmanager
def session(browser):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    try:
        yield page
        assert not errors, errors
    finally:
        page.close()


def raw(page, key=SAVE):
    return page.evaluate('key => localStorage.getItem(key)', key)


def current(page):
    return json.loads(raw(page))


def click_button(page, name):
    page.locator(f'[data-cmd="{name}"]:visible').last.click()


def migrated(page, previous):
    old = json.loads(previous)
    data = current(page)
    assert data['id'] == f'O{old["index"]+1:02d}'
    assert data['record'] == {f'O{int(k)+1:02d}': v for k, v in old['record'].items()}
    for k in ['started', 'ended', 'path', 'sound', 'fast']:
        assert data[k] == old[k], k
    # 移行元を温存し、起動を繰り返しても新しい保存先を再変換しない。
    converted = raw(page)
    for _ in range(2):
        page.reload()
        assert raw(page, OLD) == previous and raw(page) == converted
    return data


def verify(server, page, version):
    def click(name):
        click_button(page, name)

    def play(*keys):
        for key in keys:
            page.keyboard.press(key)
        page.keyboard.press('Space')

    # 旧版を実際に操作して第2面の途中を保存。手順を直接注入しない。
    page.goto(f'http://127.0.0.1:{server.server_port}/beyond6/')
    assert page.locator('html').get_attribute('data-version') == version
    click('begin')
    click('first')
    click('speed')
    click('sound')
    play('1', 'ArrowRight')
    click('next')
    play('ArrowDown')
    previous = raw(page, OLD)
    old = json.loads(previous)
    assert raw(page) is None
    assert old == dict(record={'0': dict(steps=1, gold=True)}, index=1, path=[[0, 2]],
                       started=True, ended=False, sound=False, fast=True)

    # URL もブラウザの保存領域も変えずに配信内容を更新。
    server.files = CURRENT_FILES
    page.reload()
    assert page.title() == '影縫いの少女'
    assert page.locator('html').get_attribute('data-version') == '0.5.0'
    data = migrated(page, previous)
    assert set(data['unlocked']) == {'O01', 'O02'}
    assert not data['ending']
    click('begin')
    assert current(page) == data
    assert '02' in page.locator('#floorNo').inner_text()
    assert '×2' in page.locator('[data-cmd="speed"]').inner_text()
    assert '音を出す' in page.locator('nav .sound').get_attribute('title')
    assert 'リラ' in page.locator('[data-p="17"]').get_attribute('aria-label')
    click('undo')
    assert current(page) == dict(data, path=[])
    assert 'リラ' in page.locator('[data-p="12"]').get_attribute('aria-label')
    play('ArrowDown')
    assert current(page) == data
    play('ArrowLeft')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    best = {'O01': dict(steps=1, gold=True), 'O02': dict(steps=2, gold=True)}
    assert current(page)['record'] == best

    # 目標手数を超えて再挑戦しても、以前の最短記録・金の印は維持する。
    click('retry')
    for key in ['ArrowDown', 'ArrowUp', 'ArrowDown']:
        play(key)
    assert page.locator('#dialog .medal.dim').is_visible()
    click('next')
    page.reload()
    click('begin')
    after = current(page)
    assert after['id'] == 'O03' and after['path'] == [] and after['record'] == best
    assert set(after['unlocked']) == {'O01', 'O02', 'O03'}
    assert raw(page, OLD) == previous


def turn(page, src, d):
    if src != '0':
        page.keyboard.press(src)
    page.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][int(d)])
    page.keyboard.press('Space')


def checkpoints(server, page, version):
    """12面版と13面版を実操作で完走し、移行境界の旧記録を採取する。"""
    # 旧4面は奪った相手が生き残り、鍵を画面で確かめられる③の火球で始める。
    paths = ['11', '0203', '1044', '32021333', '112300', '1333214421',
             '11', '03205401', '32015441', '230131542202', '4020541020', '2033430143']
    key = OLD if version == '0.3.1' else SAVE
    if key == SAVE:
        paths.insert(3, '11')
    page.goto(f'http://127.0.0.1:{server.server_port}/beyond6/')
    assert page.locator('html').get_attribute('data-version') == version
    for cmd in ['begin', 'first', 'sound', 'speed']:
        click_button(page, cmd)
    for stage, path in enumerate(paths, 1):
        for n, (src, d) in enumerate(zip(path[::2], path[1::2]), 1):
            turn(page, src, d)
            if path == '32021333' and n == 1:
                middle = raw(page, key)
        assert '金の印を獲得' in page.locator('#dialog').inner_text(), stage
        if stage == len(paths):
            won = raw(page, key)
        click_button(page, 'next')
    ended = raw(page, key)
    assert f'{len(paths)} / {len(paths)}' in page.locator('#dialog').inner_text()
    click_button(page, 'map')
    if key == SAVE:
        click_button(page, 'chapter-4')
    click_button(page, f'floor-{len(paths)-1}')
    return middle, won, ended, raw(page, key)


def seed(server, page, previous, v2=None):
    # 新規コンテキストの空ページで保存値だけを復元。移行後は二度と注入しない。
    server.files = {**CURRENT_FILES, 'seed.html': b'<!doctype html>'}
    url = f'http://127.0.0.1:{server.server_port}/beyond6/'
    page.goto(url + 'seed.html')
    assert raw(page) is None and raw(page, OLD) is None
    if previous is not None:
        page.evaluate('([k,v]) => localStorage.setItem(k,v)', [OLD, previous])
    if v2 is not None:
        page.evaluate('([k,v]) => localStorage.setItem(k,v)', [SAVE, v2])
    return url


def resume(server, page, previous, v2):
    page.goto(seed(server, page, previous, v2))
    assert page.locator('html').get_attribute('data-version') == '0.5.0'
    if v2 is None:
        return migrated(page, previous)
    # v0.4.0 で N04 をクリアしていれば N05 だけを追加で開く。ほかは値も順序も維持。
    before = json.loads(v2)
    data = current(page)
    added = ['N05'] if 'N04' in before['record'] else []
    assert data == dict(before, unlocked=before['unlocked'] + added)
    converted = raw(page)
    for _ in range(2):
        page.reload()
        assert raw(page, OLD) == previous and raw(page) == converted
    return data


def verify_insert(server, page, previous, v2=None):
    data = resume(server, page, previous, v2)
    assert data['id'] == 'O04' and data['path'] == [[3, 2]]
    expected = {'O01', 'O02', 'O03', 'N04', 'O04'}
    if v2:
        expected.add('N05')
    assert set(data['unlocked']) == expected
    for cmd in ['begin', 'menu', 'map', 'chapter-2']:
        click_button(page, cmd)
    assert page.locator('[data-stage="O04"]').is_enabled()
    assert page.locator('[data-stage="O05"]').is_disabled()
    for cmd in ['chapter-0', 'chapter-1']:
        click_button(page, cmd)
    assert page.locator('[data-stage="N04"]').is_enabled()
    assert page.locator('[data-stage="N05"]').is_enabled() == bool(v2)
    assert page.locator('[data-stage="N06"]').is_disabled()
    # 章の閲覧だけなら途中の手順も鍵も変わらない。
    for _ in range(2):
        click_button(page, 'close')
    assert current(page) == data
    assert page.locator('#floorName').inner_text() == '水車の河原'
    assert '07 / 15' in page.locator('#floorNo').inner_text()
    assert page.locator('.row.locked').get_attribute('data-id') == '3'
    click_button(page, 'undo')
    assert current(page) == dict(data, path=[])
    for key in ['3', 'ArrowDown', 'Space']:
        page.keyboard.press(key)
    assert current(page) == data
    assert raw(page, OLD) == previous


def verify_last(server, page, previous, v2=None):
    data = resume(server, page, previous, v2)
    assert data['id'] == 'O12' and data['ending']
    size = 13 if v2 else 12
    missing = 'N05' if v2 else 'N04'
    assert len(data['record']) == size and missing not in data['record']
    assert data['honors'] == {'clear': [size], 'gold': [size]}
    assert len(data['unlocked']) == size + 1
    if data['ended']:
        assert page.locator('#title .gold').inner_text().strip() == '新しい面へ'
        page.keyboard.press('Enter')
        assert page.locator(f'[data-stage={missing}]').is_enabled()
        page.keyboard.press('Escape')
        assert current(page) == data
    click_button(page, 'map')
    click_button(page, 'ending')
    assert f'{size} / 15' in page.locator('#dialog').inner_text()
    click_button(page, 'map')
    click_button(page, 'chapter-1')
    page.locator(f'[data-stage={missing}]').click()
    added = [('N04', '兎の飛び石', '11'), ('N05', '木立の向こう', '2001'), ('N06', '角冠の広場', '441044')]
    records = dict(data['record'])
    for stage, name, path in added[size-12:]:
        assert page.locator('#floorName').inner_text() == name
        assert current(page)['honors'] == data['honors']
        assert ('N06' in current(page)['unlocked']) == (stage == 'N06')
        for src, d in zip(path[::2], path[1::2]):
            turn(page, src, d)
        assert '金の印を獲得' in page.locator('#dialog').inner_text()
        records[stage] = dict(steps=len(path)//2, gold=True)
        click_button(page, 'next')
    assert page.locator('#floorName').inner_text() == '水車の河原'
    page.reload()
    after = current(page)
    assert after['honors'] == {'clear': [size, 15], 'gold': [size, 15]}
    assert after['record'] == records
    assert after['id'] == 'O04' and len(set(after['unlocked'])) == 15
    assert raw(page, OLD) == previous


def verify_partial(server, browser, retry):
    # 達成履歴と閲覧権を別々に調べるため、旧版の実記録の一部を変えた標本も用意。
    old = json.loads(retry)
    old['record']['0']['gold'] = False
    for complete in (True, False):
        if not complete:
            old['record'] = {'11': old['record']['11']}
        previous = json.dumps(old)
        with session(browser) as page:
            page.goto(seed(server, page, previous))
            data = migrated(page, previous)
            assert data['honors'] == {'clear': [12] if complete else [], 'gold': []}
            assert data['ending'] and not data['ended']
            click_button(page, 'map')
            click_button(page, 'ending')
            assert 'ふたりの帰り道' in page.locator('#dialog').inner_text()
            assert raw(page, OLD) == previous
    print('旧全クリアで金が一部、旧最終面のみクリアの標本で終幕閲覧を確認')


def verify_chain(server, browser, page, previous, legacy):
    """旧キーを残したまま12面版→13面版→15面版と同じオリジンで遊び続ける。"""
    url = seed(server, page, previous)
    server.files = legacy
    page.goto(url)
    migrated(page, previous)
    # 旧12面を解放済みでも、13面版で兎の飛び石を飛ばしていれば先の2面は開かない。
    with session(browser) as other:
        pending = resume(server, other, previous, raw(page))
        assert set(pending['unlocked']) == set(pending['record']) | {'N04'}
        assert len(pending['record']) == 12 and 'N04' not in pending['record']
    server.files = legacy
    for cmd in ['map', 'chapter-1', 'floor-3']:
        click_button(page, cmd)
    turn(page, '1', '1')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    assert current(page)['honors'] == {'clear': [12, 13], 'gold': [12, 13]}
    click_button(page, 'next')
    turn(page, '3', '2')
    before = current(page)
    server.files = CURRENT_FILES
    page.reload()
    assert current(page) == dict(before, unlocked=before['unlocked'] + ['N05'])
    for cmd in ['begin', 'menu', 'map', 'chapter-1', 'floor-4']:
        click_button(page, cmd)
    turn(page, '2', '0')
    turn(page, '0', '1')
    click_button(page, 'next')
    turn(page, '4', '4')
    data = current(page)
    assert data['id'] == 'N06' and data['path'] == [[4, 4]]
    for _ in range(2):
        page.reload()
        click_button(page, 'begin')
        assert current(page) == data
        assert page.locator('.row.locked').get_attribute('data-id') == '4'
    turn(page, '1', '0')
    turn(page, '4', '4')
    after = current(page)
    assert after['honors'] == {'clear': [12, 13, 15], 'gold': [12, 13, 15]}
    assert after['record'] == dict(before['record'], N05=dict(steps=2, gold=True), N06=dict(steps=3, gold=True))
    assert raw(page, OLD) == previous
    print('12→13→15面の連続更新、第1章の主の途中再開、3世代の全金履歴を確認')


def verify_protection(server, browser, middle):
    old = json.loads(middle)
    damaged = [
        ('{', None), (json.dumps(dict(old, index=12)), None),
        (json.dumps(dict(old, path=[[5, 0]])), None),
        (json.dumps(dict(old, record={'0': {'steps': 3, 'gold': False}})), None),
        (middle, '{'), (middle, json.dumps({'id': 'N99', 'record': {}, 'path': []}))
    ]
    for i, (v1, v2) in enumerate(damaged):
        with session(browser) as page:
            page.goto(seed(server, page, v1, v2))
            assert '保存できません' in page.locator('#notice').text_content(), i
            page.keyboard.press('m')
            assert raw(page, OLD) == v1 and raw(page) == v2
    # 容量不足と、書き込んでも値が残らない場合。現在のタブでは続きを遊べる。
    for failure in ["throw new DOMException('容量不足', 'QuotaExceededError')", 'return']:
        with session(browser) as page:
            url = seed(server, page, middle)
            page.add_init_script('Storage.prototype.setItem = () => {' + failure + '}')
            page.goto(url)
            click_button(page, 'begin')
            assert page.locator('#floorName').inner_text() == '水車の河原'
            assert '保存できません' in page.locator('#notice').text_content()
            click_button(page, 'undo')
            assert raw(page, OLD) == middle and raw(page) is None
    print(f'無効な記録{len(damaged)}種、容量不足と書き込み失敗の模擬を確認')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch()
        try:
            for version, base in BASES.items():
                names = git('ls-tree', '--name-only', base).decode().splitlines()
                legacy = {n: git('show', f'{base}/{n}') for n in names if Path(n).suffix in TYPES}
                server.files = legacy
                if version == '0.4.0':
                    with session(browser) as page:
                        middle, won, ended, retry = checkpoints(server, page, version)
                    with session(browser) as page:
                        verify_insert(server, page, None, middle)
                    for v2 in [won, ended, retry]:
                        with session(browser) as page:
                            verify_last(server, page, None, v2)
                    print('13面版の途中再開、勝利直後・終幕後・再挑戦、開放順と全金履歴を確認')
                    with session(browser) as page:
                        verify_chain(server, browser, page, ended12, legacy)
                    continue
                with session(browser) as page:
                    verify(server, page, version)
                print(f'v{version} からの再開、設定、一手戻し、最短手数と金の印の保持を確認')
                if version == '0.3.1':
                    server.files = legacy
                    with session(browser) as page:
                        middle, won, ended, retry = checkpoints(server, page, version)
                        ended12 = ended
                    with session(browser) as page:
                        verify_insert(server, page, middle)
                    print('旧4面の途中手順、章の閲覧、開放状態を確認')
                    for previous in [won, ended, retry]:
                        with session(browser) as page:
                            verify_last(server, page, previous)
                    print('旧12面の勝利直後・終幕後・再挑戦、終幕閲覧と全金の達成履歴を確認')
                    verify_partial(server, browser, retry)
                    verify_protection(server, browser, middle)
        finally:
            browser.close()
            server.shutdown()
