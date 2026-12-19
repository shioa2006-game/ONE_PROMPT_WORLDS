"""過去3版の記録を現行版で再開する。旧版はリポジトリの Git 履歴から取得。"""
import json
import subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BASES = {'0.1.0': '1213b2c:beyond6', '0.2.0': 'e47d6ea:beyond6', '0.3.0': '420a10d:beyond6'}
SAVE = 'onePromptWorlds.beyond6.v1'
TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript'}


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


def verify(server, page, version):
    def click(name):
        page.locator(f'[data-cmd="{name}"]:visible').last.click()

    def play(*keys):
        for key in keys:
            page.keyboard.press(key)
        page.keyboard.press('Space')

    def save():
        return json.loads(page.evaluate('key => localStorage.getItem(key)', SAVE))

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
    old = save()
    assert old == dict(record={'0': dict(steps=1, gold=True)}, index=1, path=[[0, 2]],
                       started=True, ended=False, sound=False, fast=True)

    # URL もブラウザの保存領域も変えずに配信内容を更新。
    server.files = {p.name: p.read_bytes() for p in ROOT.iterdir() if p.suffix in TYPES}
    page.reload()
    assert page.title() == '影縫いの少女'
    assert page.locator('html').get_attribute('data-version') == '0.3.1'
    assert save() == old
    click('begin')
    assert save() == old
    assert '02' in page.locator('#floorNo').inner_text()
    assert '×2' in page.locator('[data-cmd="speed"]').inner_text()
    assert '音を出す' in page.locator('nav .sound').get_attribute('title')
    assert 'リラ' in page.locator('[data-p="17"]').get_attribute('aria-label')
    click('undo')
    assert save() == dict(old, path=[])
    assert 'リラ' in page.locator('[data-p="12"]').get_attribute('aria-label')
    play('ArrowDown')
    assert save() == old
    play('ArrowLeft')
    assert '金の印を獲得' in page.locator('#dialog').inner_text()
    best = {'0': dict(steps=1, gold=True), '1': dict(steps=2, gold=True)}
    assert save()['record'] == best

    # 目標手数を超えて再挑戦しても、以前の最短記録・金の印は維持する。
    click('retry')
    for key in ['ArrowDown', 'ArrowUp', 'ArrowDown']:
        play(key)
    assert page.locator('#dialog .medal.dim').is_visible()
    click('next')
    page.reload()
    click('begin')
    assert save() == dict(old, index=2, path=[], record=best)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch()
        try:
            for version, base in BASES.items():
                names = git('ls-tree', '--name-only', base).decode().splitlines()
                server.files = {n: git('show', f'{base}/{n}') for n in names if Path(n).suffix in TYPES}
                page = browser.new_page(viewport={'width': 1366, 'height': 768})
                page.set_default_timeout(6000)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
                verify(server, page, version)
                page.close()
                assert not errors, errors
                print(f'v{version} からの再開、設定、一手戻し、最短手数と金の印の保持を確認')
        finally:
            browser.close()
            server.shutdown()
