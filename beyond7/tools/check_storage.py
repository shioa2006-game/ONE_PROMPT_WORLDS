# 検証用：原作 game49 と Beyond7 のセーブ・設定が別々に保存されることを確かめる
# 新しいブラウザの中（人のブラウザのデータには触れない）で、両方を同じ file:// の場所から開いて確かめる。
# GitHub Pages でも全作品が同じオリジンを共有するので、キーが分かれていることが大切。
# 使い方: python tools/check_storage.py [OUTDIR]
import json, os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
REPO = os.path.dirname(HERE)
B7 = 'file:///' + HERE + '/index.html'
G49 = 'file:///' + REPO + '/game49/index.html'
OUT = sys.argv[1] if len(sys.argv) > 1 else None
RESULTS = []

def ok(cond, msg):
    RESULTS.append((bool(cond), msg))
    print(('OK  ' if cond else 'NG  ') + msg, flush=True)

def keys(pg):
    return pg.evaluate("Object.keys(localStorage).sort()")

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        ctx = b.new_context(viewport={'width': 1280, 'height': 720})
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        # 1. 原作で遊んでセーブする（音量も変える）
        pg.goto(G49); pg.wait_for_timeout(900)
        pg.evaluate("FMA.newGame(7); FMA.skipHint(); FMA.sim(300); FM.Save.save(FMA.S)")
        pg.evaluate("localStorage.setItem('fumiato_gakemachi_settings', JSON.stringify({vol:{bgm:0.11,sfx:0.22},muted:true}))")
        g49 = pg.evaluate("localStorage.getItem('fumiato_gakemachi_save_v1')")
        g49set = pg.evaluate("localStorage.getItem('fumiato_gakemachi_settings')")
        ok(g49 and len(g49) > 1000, '原作 game49 のセーブがある（%d 文字）' % len(g49 or ''))
        # 2. Beyond7 を開く：原作のセーブは「つづきから」に出ない
        pg.goto(B7); pg.wait_for_timeout(900)
        # 原作はページを離れるときにも自動セーブするので、離れたあとの値を基準にする
        g49 = pg.evaluate("localStorage.getItem('fumiato_gakemachi_save_v1')")
        g49set = pg.evaluate("localStorage.getItem('fumiato_gakemachi_settings')")
        title = pg.evaluate("document.getElementById('edition').textContent")
        ok('BEYOND 07' in title, 'タイトル画面に版の表示：' + title)
        cont = pg.evaluate("document.getElementById('btnCont').disabled")
        ok(cont, 'Beyond7 の「つづきから」は原作のセーブを読まない（押せない）')
        vol = pg.evaluate("FM.Audio.A.vol.bgm")
        ok(vol != 0.11, 'Beyond7 は原作の音量設定を読まない（BGM %s）' % vol)
        if OUT:
            os.makedirs(OUT, exist_ok=True)
            pg.wait_for_timeout(1500)
            pg.screenshot(path=os.path.join(OUT, 'title_beyond7.png'))
        # 3. Beyond7 で遊んでセーブし、設定も変える
        pg.evaluate("FMA.newGame(11); FMA.skipHint(); FMA.sim(200); FM.Save.save(FMA.S)")
        pg.evaluate("FM.Audio.setVol('bgm', 0.33); document.getElementById('btnSet').click()")
        pg.wait_for_timeout(200)
        pg.evaluate("document.getElementById('sBgm').value = 40; document.getElementById('sBgm').dispatchEvent(new Event('input'))")
        pg.evaluate("FM.UI.closeModal()")
        b7 = pg.evaluate("localStorage.getItem('fumiato_gakemachi_beyond7_save_v1')")
        ok(b7 and json.loads(b7).get('ver'), 'Beyond7 のセーブは専用のキーに入り、版を記録する（ver %s）' % (json.loads(b7).get('ver') if b7 else None))
        ok(pg.evaluate("localStorage.getItem('fumiato_gakemachi_save_v1')") == g49, '原作のセーブは書きかわっていない')
        ok(pg.evaluate("localStorage.getItem('fumiato_gakemachi_settings')") == g49set, '原作の設定は書きかわっていない')
        ok(pg.evaluate("!!localStorage.getItem('fumiato_gakemachi_beyond7_settings')"), 'Beyond7 の設定は専用のキーに入る')
        # 4. Beyond7 のセーブを消しても原作のセーブは残る
        pg.evaluate("FM.Save.clear()")
        ok(not pg.evaluate("localStorage.getItem('fumiato_gakemachi_beyond7_save_v1')"), 'Beyond7 のセーブを消せる')
        ok(pg.evaluate("localStorage.getItem('fumiato_gakemachi_save_v1')") == g49, 'Beyond7 のセーブを消しても原作のセーブは残る')
        # 5. 原作に戻ると、原作の続きがそのまま遊べる
        pg.evaluate("FM.Save.save !== undefined")
        pg.goto(G49); pg.wait_for_timeout(900)
        info = pg.evaluate("document.getElementById('contInfo').textContent")
        ok('日目' in info, '原作の「つづきから」はそのまま：' + info)
        pg.evaluate("document.getElementById('btnCont').click()")
        pg.wait_for_timeout(400)
        ok(pg.evaluate("FMA.S && FMA.S.seed === 7"), '原作の続きを読みこめる（シード 7 の町）')
        print('keys', keys(pg))
        ok(not errs, 'ページのエラーなし ' + ('; '.join(errs[:3]) if errs else ''))
        b.close()
    bad = [m for c, m in RESULTS if not c]
    print('すべて OK' if not bad else 'NG あり: %d 件' % len(bad))

if __name__ == '__main__':
    main()
