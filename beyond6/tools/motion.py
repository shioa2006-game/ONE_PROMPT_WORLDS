"""実際の画面で演出時計、発音指示、再生と取り消しを検査する。テスト専用の保存領域を使用。"""
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
THREAD = 340
# 本体の変数には触れず、描画関数と音の入口を記録する。時計は Playwright に任せる。
PROBE = """() => {
    window.clearLog=()=>{ window.framesSeen=[]; window.cues=[]; window.echoes=[] };
    clearLog();
    const draw=Art.draw, echo=Actors.echo, battle=Music.battle;
    Art.draw=(canvas,v,t)=>{
        const a=v.active,m=v.motion;
        window.board=v.s;
        window.busy=!!m;
        if(m)framesSeen.push([a?.actor??-1,m.ms,v.off,m.fast,m.move]);
        return draw(canvas,v,t)
    };
    Actors.echo=(c,kind,...args)=>{ echoes.push(kind); return echo(c,kind,...args) };
    Music.battle=(key,a,...args)=>{ cues.push([key,a?.actor]); return battle(key,a,...args) };
    window.emptyFx=()=>{
        const c=document.querySelector('#effects');
        return !c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x)
    };
    window.saved=()=>JSON.parse(localStorage.getItem('onePromptWorlds.beyond6.v1'));
    window.expected=(i,src,d)=>ClockRules.play(ClockRules.start(Floors[i]),src,d).s;
}"""


def verify(p):
    def click(cmd):
        p.locator(f'[data-cmd="{cmd}"]:visible').last.evaluate('el=>el.click()')

    def cast(src, direction='Right'):
        p.evaluate('clearLog()')
        p.keyboard.press(str(src))
        p.keyboard.press('Arrow' + direction)

    def check_idle(path):
        p.clock.fast_forward(80)
        assert p.evaluate('!busy && emptyFx()')
        assert p.evaluate('saved().path') == path

    p.clock.install(time='2026-01-01T00:00:00Z')
    p.clock.pause_at('2026-01-01T00:00:05Z')
    p.goto((ROOT / 'index.html').as_uri())
    p.evaluate(PROBE)
    click('begin')
    click('first')
    p.clock.fast_forward(80)
    # 第1面。切替直前までの実時間を元の倍率で足し、切替後の予想時刻と照合する。
    for replay in (False, True):
        if replay:
            p.evaluate('clearLog()')
            click('replay')
        else:
            cast(1)
        # 等速換算。取得中2回、槍の着弾2ms前、敵の火球の直前などで切り替え。
        toggles = [64, 160, 580, 644, 884, 1012, 1140]
        at = 0
        fast = False
        while at < 1504:
            if not replay and toggles and at == toggles[0]:
                toggles.pop(0)
                click('speed')
                fast = not fast
            # 取得が100 ms延びたため、1コマだけ4 ms伸ばして命中2 ms前に合わせる。
            step = 20 if not replay and at == 560 else 16
            p.clock.fast_forward(step)
            at += step * (2 if fast else 1)
            if at >= 1504:
                break
            actor, ms, off, speed, move = p.evaluate('framesSeen.at(-1)')
            start, who = (817, 2) if at >= 817 else (THREAD, 0) if at >= THREAD else (0, -1)
            assert (actor, ms, off, speed) == (who, at-start, 1, fast), (at, actor, ms, speed)
            if actor < 0:
                assert p.evaluate('cues.filter(c=>c[0]==="pull").length') == int(at >= THREAD // 2)
            elif at <= (1044 if actor else 582):
                assert move == 0
        assert replay or not toggles
        check_idle([[1, 1]])
        assert p.evaluate('board') == p.evaluate('expected(0,1,1)')
        assert p.evaluate('saved().record[0]') == dict(gold=True, steps=1)
        assert p.evaluate('saved().fast')
        assert p.evaluate('cues.filter(c=>c[0]!=="ready")') == [
            ['pluck', 0], ['pull', 0], ['take', 0], ['launch', 0], ['impact', 0], ['unravel', 0],
            ['charge', 2], ['launch', 2], ['impact', 2]]
        assert p.evaluate('Array.from(new Set(echoes))') == ['push']
    print('7回の速度変更と倍速設定からの等速再生で進捗・発音指示・盤面・記録が一致')

    click('retry')
    # v0.2.0 の再現手順。倍速の112 msに等速の32 msを足した時点でも影は移動中。
    cast(1)
    p.clock.fast_forward(112)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [-1, 224]
    click('speed')
    p.clock.fast_forward(32)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [-1, 256]
    p.clock.fast_forward(100)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [0, 16]
    assert p.evaluate('cues.filter(c=>c[0]==="pull").length') == 1
    # 実タブの切り替えとは分け、非表示イベントと復帰の間の時間だけを模擬する。
    p.evaluate("""()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    p.clock.fast_forward(5000)
    p.evaluate("""()=>{
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    p.clock.fast_forward(32)
    assert p.evaluate('framesSeen.at(-1).slice(0,2)') == [0, 48]
    assert p.evaluate('cues.every(c=>c[0]!=="impact")')
    p.keyboard.press('z')
    check_idle([])
    # 中断後に時間を進めても古い技の音や分身は復活しない。
    for delay, key in [(128, 'z'), (250, 'r'), (548, 'r'), (660, 'z'), (932, 'r')]:
        cast(1)
        p.clock.fast_forward(delay)
        assert p.evaluate('busy')
        if delay > THREAD:
            assert not p.evaluate('emptyFx()')
        p.keyboard.press(key)
        p.evaluate('clearLog()')
        check_idle([])
        p.clock.fast_forward(1700)
        assert p.evaluate('!cues.length && !echoes.length && !busy && emptyFx()')
        assert p.evaluate('board') == p.evaluate('ClockRules.start(Floors[0])')

    # 空振りで行動を止め、次の手の提供元と鍵の対象を区別する。
    cast(1, 'Up')
    p.clock.fast_forward(490)
    p.keyboard.press('Space')
    check_idle([[1, 0]])
    assert p.evaluate('board') == p.evaluate('expected(0,1,0)')
    assert p.locator('.row.locked[data-id="1"]').count() == 1
    cast(2, 'Up')
    p.clock.fast_forward(120)
    assert p.evaluate('framesSeen.at(-1)[2]===2 && board.stolen===1')
    p.clock.fast_forward(2000)
    assert p.evaluate('board.out==="ko"')
    click('undo')
    check_idle([[1, 0]])
    click('replay')
    p.clock.fast_forward(510)
    p.keyboard.press('z')
    check_idle([])

    # 連続する敵行動の途中でも切り替える。最後に勝敗のつかない一手からメニューへ。
    cast(2)
    for delay in [268, 168, 168, 168, 168]:
        p.clock.fast_forward(delay)
        click('speed')
    p.clock.fast_forward(168)
    check_idle([[2, 1]])
    assert p.evaluate('board') == p.evaluate('expected(0,2,1)')
    assert p.evaluate('Array.from(new Set(framesSeen.map(f=>f[0])))') == [-1, 0, 1, 3]
    assert p.evaluate('cues.filter(c=>c[0]==="impact").map(c=>c[1])') == [0, 1]
    click('retry')
    cast(2)
    p.clock.fast_forward(180)
    click('menu')
    click('map')
    click('floor-1')
    check_idle([])
    assert p.evaluate('board') == p.evaluate('ClockRules.start(Floors[1])')
    p.keyboard.press('ArrowDown')
    p.clock.fast_forward(64)
    click('menu')
    click('backtitle')
    assert p.locator('#title').is_visible()
    click('begin')
    check_idle([[0, 2]])
    assert p.evaluate('board') == p.evaluate('expected(1,0,2)')
    print('中断、スキップ、休みと鍵、敗北、一手戻し、再挑戦、連続行動、面変更と再開を確認')


def verify_casts(p, speed):
    # 各面に対応する途中手順だけをテスト領域に置き、局面はゲーム自身に復元させる。
    for stage, path, src, direction, kind, hits, impact in [
        (1, [], 1, 1, 'push', 1, 242),
        (1, [], 1, 0, 'push', 0, 242),
        (2, [], 1, 1, 'gun', 1, 303),
        (3, [], 1, 0, 'hook', 1, 326),
        (5, [], 1, 1, 'swap', 1, 281),
        (10, [[1, 0], [3, 1]], 5, 4, 'king', 3, 291),
    ]:
        p.evaluate("""([index,path,fast])=>localStorage.setItem('onePromptWorlds.beyond6.v1',
            JSON.stringify({...saved(),index,path,fast,sound:false}))""", [stage-1, path, speed == 2])
        p.reload()
        p.evaluate(PROBE)
        p.locator('[data-cmd=begin]').evaluate('el=>el.click()')
        p.clock.fast_forward(80)
        event, final = p.evaluate("""([src,d])=>{
            const {events,s}=ClockRules.play(board,src,d);
            return [events[0],s]
        }""", [src, direction])
        assert event['kind'] == kind and len(event['hits']) == hits
        assert p.evaluate('a=>Motion.plan(a).impact', event) == impact
        p.keyboard.press(str(src))
        p.keyboard.press(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][direction])
        # 取得の中間点と分身への切替を、1コマ前と境界ちょうどで検査する。
        half = THREAD // (2 * speed)
        at = 0
        for delay in (half-16, 16) * 2:
            p.clock.fast_forward(delay)
            at += delay
            frame = p.evaluate('framesSeen.at(-1).slice(0,4)')
            actor, ms = (-1, at*speed) if at < 2*half else (0, 0)
            assert frame == [actor, ms, src, speed == 2], (kind, speed, at, frame)
            assert not p.evaluate('echoes.length')
            expected = ['pluck', 'pull', 'take'][:1 + at // half]
            assert p.evaluate('cues.map(c=>c[0]).filter(k=>k!=="ready")') == expected
        # 倍速で奇数 ms の接触を通る場合は、接触を超えた最初の整数 ms に指示が出る。
        arrival = (impact + speed - 1) // speed
        p.clock.fast_forward(arrival - 16)
        assert p.evaluate('echoes') == [kind]
        assert p.evaluate('framesSeen.at(-1)[4]===0 && !cues.some(c=>c[0]==="impact")')
        p.clock.fast_forward(16)
        assert p.evaluate('framesSeen.at(-1)[1]') == arrival * speed
        assert p.evaluate('cues.filter(c=>c[0]==="impact").length') == int(hits > 0)
        move = p.evaluate('framesSeen.at(-1)[4]')
        if kind == 'swap' and arrival * speed > impact:
            # 鏡渡りは接触後の停止がなく、倍速で281 msを越えた282 msには移動を始める。
            assert 0 < move < .001
        else:
            assert move == 0
        p.clock.fast_forward(110 // speed)
        if kind in ('hook', 'swap', 'push') and hits:
            assert 0 < p.evaluate('framesSeen.at(-1)[4]') < 1
        p.keyboard.press('Space')
        p.clock.fast_forward(80)
        assert p.evaluate('board') == final and p.evaluate('emptyFx()')
    print(f'{speed}倍速、取得{THREAD // speed} ms。5種類の分身・空振り・3体同時命中で、'
          '取得音・接触時刻と移動開始・確定結果を確認')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try:
            page = browser.new_page()
            page.set_default_timeout(4000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            verify(page)
            verify_casts(page, 1)
            verify_casts(page, 2)
            assert not errors, errors
        finally:
            browser.close()
