"""Git 上の旧版を使い、一時的なブラウザ内で途中・読了のセーブを作る。"""
import argparse
import json
import mimetypes
from pathlib import Path
from subprocess import check_output
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

REV = 'ead07b6197d62f44c0a19f933086682457089787'
ROOT = Path(__file__).resolve().parents[2]
KEY = 'beyond8.valley.1'


def collect(destination):
    source = {}
    files = check_output(['git', 'ls-tree', '-r', '--name-only', REV, 'beyond8/'], cwd=ROOT)
    for name in files.decode().splitlines():
        if name.endswith(('.html', '.js', '.css')) and '/tools/' not in name:
            source['/'+name] = check_output(['git', 'show', REV+':'+name], cwd=ROOT)

    def serve(route):
        path = urlsplit(route.request.url).path
        if path not in source:
            route.fulfill(status=404)
        else:
            mime = 'text/javascript' if path.endswith('.js') else mimetypes.guess_type(path)[0]
            route.fulfill(body=source[path], content_type=mime+'; charset=utf-8')

    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge')
        page = browser.new_page(viewport=dict(width=1280, height=720))
        page.route('**/*', serve)
        page.goto('https://valley.test/beyond8/index.html')
        click = page.click
        assert 'v0.1.0' in page.inner_text('.version')
        click('#actions button')
        click('#paper .primary')
        click('#copy')
        saves = {}

        def save(label):
            saves[label] = page.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)
            print(label, saves[label]['stage'], saves[label]['done'], flush=True)

        for n, text in enumerate(['gat ra tio', 'mur ra tio', 'gat ra mur',
                                  'tio ra luk', 'tio ra nu luk', 'mur ra luk'], 1):
            page.wait_for_selector('#hint:enabled')
            if n == 1:
                click('#settings')
                click('#paper button:text("早送り")')
                click('#closePaper')
                click('#audio')
            if n == 4:
                click('#notes')
                click('.jr-memo')
                page.fill('#jr-thought', '朝の谷で覚えたこと')
                click('.jr-stamp')
                page.keyboard.press('Escape')
            if n == 6:
                for word in ['gat', 'ra', 'luk']:
                    click('.tile[data-id="'+word+'"]')
                click('#blow')
                page.wait_for_selector('#hint:enabled')
                click('.tile[data-id="mur"]')
                save('mid')
                click('#erase')
            for word in text.split():
                click('.tile[data-id="'+word+'"]')
            click('#blow')
            page.wait_for_selector('#next:visible')
            click('#next')
        page.wait_for_selector('#paper[open]')
        save('end')
        assert saves['end']['done'] and saves['end']['latest'] == 6
        assert any(p['sure'] and p['note'] for p in saves['end']['book']['pages'].values())
        browser.close()
    destination.write_text(json.dumps(saves, ensure_ascii=False), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    collect(parser.parse_args().output)
