# 正解を知る制作者の回帰用。画面のボタンだけで操作し、保存データは読み取り検査に限る。
import sys,os
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
mobile='mobile' in sys.argv
alt='alt' in sys.argv
pictures='pictures' in sys.argv
post='post' in sys.argv
errors=[]
# http 指定ではこのフォルダだけをループバックに一時配信する。
url=Path('index.html').resolve().as_uri()
if 'http' in sys.argv:
 from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
 from threading import Thread
 class LocalGame(SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
 server=ThreadingHTTPServer(('127.0.0.1',0),LocalGame)
 Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:'+str(server.server_port)+'/index.html'
runner=sync_playwright().start()
browser=runner.chromium.launch()
page=browser.new_page(viewport={'width':390 if mobile else 1366,'height':844 if mobile else 768},has_touch=mobile,is_mobile=mobile)
page.set_default_timeout(3500)
page.on('pageerror',lambda err:errors.append(str(err)))
page.on('console',lambda msg:errors.append(msg.text[:140]) if msg.type=='error' else None)
page.goto(url)
def state():
 return page.evaluate("JSON.parse(localStorage.getItem('opw.game61.soratsuzuri.v1.auto'))")
def snap(n,delay=260):
 if pictures:
  page.wait_for_timeout(delay)
  page.screenshot(path='tools/'+('m' if mobile else 'd')+n+'.png')
def loc(s):
 return page.locator(('dialog ' if page.locator('dialog[open]').count() else '')+'[data-do="'+s+'"]').first
def click(*args):
 for s in args:
  el=loc(s)
  if s.startswith('target-'):el=el.locator('.tag' if mobile else '.hit')
  if mobile:el.tap()
  else:el.click()
  if errors:raise RuntimeError(errors)
def talk():
 while loc('next').is_visible() and not page.locator('dialog[open]').count():
  if '雲海郵便' in loc('next').inner_text():snap('envelope',40)
  click('next')
def expect(step):
 data=state()
 print('step',data['step'],data['place'],data['casts'],data['albums'],flush=True)
 assert data['step']==step
 assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
def go(s):
 click('map')
 if s=='class':snap('map')
 click('go-'+s)
 talk()
def cast(src,el,verb='add',dest=None,fail=False):
 before=state()
 if before['draft']['verb'] in ('send','swap') and before['draft']['src']:click('clear')
 if state()['draft']['src']!=src:click('target-'+src)
 if state()['draft']['el']!=el:click('word-'+el)
 if state()['draft']['verb']!=verb:click('word-'+verb)
 if dest:click('target-'+dest)
 if src=='chime' and dest:snap('give')
 if src=='mother' and dest:snap('heart')
 if verb=='swap':snap('swap'+src)
 click('chant')
 page.wait_for_timeout(290)
 after=state()
 if fail:assert before['field']==after['field'] and after['note']['fail']
 else:assert after['casts']==before['casts']+1,(src,el,verb,dest,after['note'])
 if after['won']:snap('win'+str(after['step']),100)
 talk()
def sub(x,y):cast(x,y,'sub')
def send(x,y,z):cast(x,y,'send',z)
def reload():
 a=state()
 page.reload()
 click('continue')
 z=state()
 for key in a:
  if key!='date':assert a[key]==z[key],key
try:
 snap('cover')
 click('sound')
 assert page.locator('.sound button').get_attribute('aria-label')=='消音'
 click('sound')
 click('new','next','next','next','next')
 snap('demo')
 page.wait_for_function('Sound.on')
 reload()
 talk()
 cast('light','l',fail=True)
 snap('bad')
 cast('invite','l')
 expect(1)
 assert '眠って' not in page.locator('.remark').inner_text()
 snap('after')
 if alt:go('garden')
 go('class')
 cast('bud','l')
 click('menu','save')
 cast('bud','l',fail=True)
 click('menu','load','read')
 assert state()['field']['bud']=='l'
 cast('bud','w')
 expect(2)
 sub('stars','l')
 click('undo')
 assert state()['field']['stars']=='wl'
 snap('class')
 sub('stars','w')
 expect(3)
 assert '水滴がびっしり' not in page.locator('.remark').inner_text()
 go('mill')
 click('hint','more','close')
 sub('chime','w');cast('chime','a')
 expect(4)
 cast('rotor','a',fail=True)
 send('chime','a','rotor')
 expect(5)
 if alt:
  cast('friend','l');cast('friend','a')
  go('gate');cast('light','w');cast('chest','a');cast('invite','a');send('invite','a','chest')
  assert '手帳' in page.locator('.remark').inner_text()
  go('class');cast('tutor','a');cast('tutor','w');cast('pip','l');send('stars','l','pip')
  reload()
 go('garden')
 if alt:cast('spring','w');send('decanter','w','spring')
 if alt and post:
  click('book','tab-post');snap('post');click('close')
  go('class');sub('pip','l');sub('pip','l');send('bud','w','pip')
  assert state()['parcel']
  reload()
  go('garden');send('pip','w','decanter')
  assert state()['mail']==2
  cast('decanter','l');cast('fruit','w');cast('fruit','a','swap','spring',True)
  sub('fruit','l');cast('fruit','a')
  assert state()['mail']==3
  go('mill')
  cast('pip','w')
  cast('pip','w','swap','friend')
  assert state()['mail']==4
  snap('gift')
  sub('pip','l');cast('pip','l');sub('friend','w');cast('friend','l');send('friend','l','pip')
  reload()
  go('garden')
 if not post:sub('fruit','l');cast('fruit','a');cast('fruit','w')
 expect(6)
 click('target-fruit')
 if loc('clear').is_visible():click('clear')
 click('target-fruit')
 assert '鞄' in page.locator('.remark').inner_text()
 go('pier')
 send('calf','w','beacon')
 sub('calf','w');cast('calf','l');cast('calf','a')
 expect(7)
 assert '翼は雨' not in page.locator('.remark').inner_text()
 sub('boat','w');cast('boat','a')
 if alt:sub('beacon','w')
 cast('beacon','l');send('calf','a','boat')
 if alt:send('calf','l','beacon')
 expect(8)
 go('ruins')
 cast('span','l',fail=True)
 sub('gem','l');sub('gem','l')
 click('menu','reset','restore')
 assert state()['field']['gem']=='ll'
 sub('glass','w')
 if alt:
  sub('gem','l');sub('gem','l');sub('glass','w')
  send('pip','l','gem');cast('gem','a');send('gem','l','glass');send('pip','l','glass')
  cast('span','a');send('gem','a','span')
 else:send('gem','l','glass');cast('span','w');cast('span','a')
 expect(9)
 go('storm')
 sub('silk','l');sub('silk','l')
 if alt:
  send('fog','a','silk');cast('silk','w');send('silk','w','fog');cast('pip','w');send('pip','w','fog')
 else:cast('fog','w')
 expect(10)
 if alt:
  sub('lock','a');cast('lock','l');cast('silk','l');send('silk','l','lock')
 else:send('fog','a','lock')
 expect(11)
 reload()
 if alt:go('garden');cast('pip','w');cast('pip','l')
 go('heart')
 if alt and not post:sub('pip','w')
 if post:
  cast('mother','l','swap','harp')
  cast('harp','l','swap','echo')
 else:send('mother','l','pip')
 if alt and not post:send('echo','a','mother');send('harp','w','echo')
 elif not post:send('harp','w','mother')
 if not post:send('echo','a','harp');send('pip','l','echo')
 expect(12)
 go('festival')
 cast('reply','l')
 if alt:cast('mate','l');send('mate','l','reply')
 else:cast('reply','w')
 expect(13)
 snap('end')
 assert page.locator('dialog[open]').count() and '配達完了' in page.locator('dialog').inner_text()
 if alt:assert len(state()['albums'])==8
 click('close','book','tab-work')
 snap('book')
 click('tab-journal','tab-stamps')
 snap('stamps')
 click('close','map')
 snap('fullmap')
 click('go-gate')
 reload()
 click('menu','leave','new','restart')
 talk()
 expect(0)
 assert not errors
 print('OK',page.evaluate("Array.from(document.querySelectorAll('button')).length"))
except Exception:
 print('errors',errors)
 print(page.locator('body').inner_text()[:500])
 page.screenshot(path='tools/'+('m' if mobile else 'd')+'fail.png')
 raise
finally:
 browser.close()
 runner.stop()
 if 'http' in sys.argv:server.shutdown();server.server_close()
