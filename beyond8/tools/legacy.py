"""Git 上の旧版を使い、一時的なブラウザ内で途中・読了のセーブを作る。"""
import argparse
import json
import mimetypes
from pathlib import Path
from subprocess import check_output
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

VERSIONS = {'0.1.0': 'ead07b6197d62f44c0a19f933086682457089787',
            '0.2.0': '36ac556f732027a7d143ab7d6b356e987821f27c',
            '0.3.0': '79cbb49afa684c584fd56f0a606db0c1d5d528d1'}
ROOT = Path(__file__).resolve().parents[2]
KEY = 'beyond8.valley.1'


def collect(destination, version):
    source = {}
    rev = VERSIONS[version]
    files = check_output(['git', 'ls-tree', '-r', '--name-only', rev, 'beyond8/'], cwd=ROOT)
    for name in files.decode().splitlines():
        if name.endswith(('.html', '.js', '.css')) and '/tools/' not in name:
            source['/'+name] = check_output(['git', 'show', rev+':'+name], cwd=ROOT)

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
        assert 'v'+version in page.inner_text('.version')
        click('#actions button')
        click('#paper .primary')
        click('#copy')
        saves = {}

        def save(label):
            saves[label] = page.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)
            print(label, saves[label]['stage'], saves[label]['done'], flush=True)

        lines=['gat ra tio', 'mur ra tio', 'gat ra mur',
               'tio ra luk', 'tio ra nu luk', 'mur ra luk']
        if version!='0.1.0':
            lines+=['mur tio ra luk','mur nu tio ra luk','gat ra nu lil','tam ra nu lil',
                    'gat ra bo','hol tam ra bo','hol ra io','io ra luk','io ra tio','ra pin']
        if version=='0.3.0':
            lines+=['yom ra lil','yom ra tam','gat tio ra pin','gat tio ra pin',
                    'yom bo ra luk','tio luk ra nu tio']
        for n, text in enumerate(lines, 1):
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
            if n in [2,10,14]:
                click('.tile[data-id="tam"]')
                save('mid'+str(n))
                click('#erase')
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
            if n in (20,21):
                page.wait_for_selector('#hint:enabled')
                click('.tile[data-id="yom"]')
                save('mid'+str(n))
                click('#erase')
                for word in ('gat nu tio ra mur' if n==20 else 'yom nu bo ra tam').split():
                    click('.tile[data-id="'+word+'"]')
                click('#blow')
            page.wait_for_selector('#next:visible')
            click('#next')
            if n == 15:
                click('#paper .primary')
        page.wait_for_selector('#paper[open]')
        save('end')
        assert saves['end']['done'] and saves['end']['latest'] == len(lines)
        assert any(p['sure'] and p['note'] for p in saves['end']['book']['pages'].values())
        browser.close()
    destination.write_text(json.dumps(saves, ensure_ascii=False), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    parser.add_argument('--version',choices=VERSIONS,default='0.3.0')
    options=parser.parse_args()
    collect(options.output,options.version)
