"""解法を知る制作側の通常入力テスト。セーブは読み取りのみ。"""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
mobile='mobile' in sys.argv
alt='alt' in sys.argv
pictures='pictures' in sys.argv
url=Path('index.html').resolve().as_uri()
if 'http' in sys.argv:
 from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
 from threading import Thread
 class Quiet(SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
 server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
 Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:'+str(server.server_port)+'/index.html'
p=sync_playwright().start()
b=p.chromium.launch()
a=b.new_page(viewport={'width':390 if mobile else 1366,'height':844 if mobile else 768},has_touch=mobile,is_mobile=mobile)
a.set_default_timeout(2700)
errors=[]
a.on('pageerror',lambda e:errors.append(e.stack))
a.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
a.goto(url)
inputs=0
def save():
 return a.evaluate("JSON.parse(localStorage.getItem('opw63.finn.tide.v1'))")
def snap(n,delay=300):
 if pictures:
  a.wait_for_timeout(delay)
  a.screenshot(path='tools/'+('m' if mobile else 'd')+str(n)+'.png',full_page=True)
def loc(q):
 sel='dialog ' if a.locator('dialog[open]').count() else ''
 if q.startswith('pick-'):sel='.nametags ' if mobile else '#targets '
 return a.locator(sel+'[data-act="'+q+'"]:visible').first
def click(*keys):
 global inputs
 for q in keys:
  try:
   el=loc(q)
   if mobile:el.tap()
   else:el.click()
   inputs+=1
   assert not errors,errors
  except:
   print('failed',q,save()['step'] if save() else '',a.locator('body').inner_text()[:900],errors)
   a.screenshot(path='tools/error.png',full_page=True)
   raise
def read():
 while loc('next').is_visible():
  if pictures and save().get('endQueue') and len(save()['talk'])==11:snap('reunion')
  click('skip' if alt and loc('skip').is_visible() else 'next')
def resume():
 x=save()
 a.reload()
 click('continue')
 assert x==save()
def go(where):
 click('map','go-'+where);read()
def advance(n,where=None):
 assert save()['step']==n
 click('nextAct')
 read()
 if where:go(where)
 print('step',n+1,'xp',save()['xp'],'inputs',inputs,flush=True)
def cast(o,words):
 click('empty')
 if o.startswith('*'):click('where',*['word-'+w for w in o[1:].split()],'do')
 elif o:click('pick-'+o)
 click(*['word-'+w for w in words.split()],'cast')
 read()
def checkbattle(key):
 click('battle-'+key)
 if key=='dummy':
  click('tips','close')
  resume()
  if not alt and not save()['fights'].get('dummy'):
   cast('enemy0','fire')
   snap('double',50)
   click('assist-lev')
   cast('finn','air')
   assert '浮遊 1/3' in save()['note']
   snap('partial')
   click('assist-mina')
 if key=='crab' and not alt:
  click('assist-lev')
  for _ in range(36):
   if loc('retry').is_visible():break
   if _==0:cast('enemy0','clear')
   else:
    if save()['battle']['mp']<2:
     click('ink')
    else:click('cast')
  snap('defeat')
  click('retry')
 if key=='boss':snap('boss')
 if key=='wolf':snap('wolves')
 if alt:
  if key in ('crab','wolf','moth'):cast('rock','big air')
  elif key=='dummy':cast('enemy0','fire')
  elif key=='slime':cast('*foe','small voice')
  elif key=='boss':
   cast('*thing red','small air')
   cast('enemy0','light air cold')
 else:
  if key=='boss':cast('enemy0','light')
 for i in range(35):
  if loc('close').is_visible():break
  if loc('retry').is_visible():
   raise ValueError('defeat '+key)
  state=save()['battle']
  if state['hp']<30 and save()['tea'] and loc('tea').is_enabled():click('tea')
  if alt and state['mp']>5:
   cast('*foe','fire light' if key!='boss' else 'light air')
  else:click('attack')
 print('win',key,save()['note'],flush=True)
 click('close')
 read()
def play():
 print('browser',b.version,mobile,alt,url,flush=True)
 click('new','next')
 resume()
 read()
 click('cast','hint','answer','close')
 cast('teacher','light')
 click('undo')
 click('restore','empty','pick-cat','multi','pick-teacher','word-light','cast')
 assert all(save()['world']['gate.'+k].get('light') for k in ('cat','teacher'))
 click('multi','undo')
 cast('case','light')
 snap(0)
 advance(0)
 cast('case','air')
 click('history','reuse-0','book','tab-found','tab-log','close')
 advance(1,'class')
 cast('*stone','air')
 snap('wrong')
 click('undo')
 if alt:cast('*red stone small','air')
 else:
  cast('red1','air')
  click('pick-red2','cast')
 snap(2)
 if not mobile:
  for key in ('blue','red1','teacher','red2'):
   a.locator('.badge[data-act="pick-'+key+'"]').click()
   assert save()['spell']['ids']==[key]
 advance(2)
 cast('book','big air')
 advance(3,'dorm')
 assert not loc('pick-whale').is_visible()
 cast('flower','rain light')
 assert '花びら' in save()['note'] and '白い花に' in save()['history'][0]['tr']
 cast('pot','rain fire')
 advance(4)
 cast('whale','light rain')
 advance(5,'arena')
 click('empty','pick-rock','word-big','word-air','reverse')
 assert save()['spell']['do']==['air','big']
 checkbattle('dummy')
 advance(6,'town')
 checkbattle('crab')
 advance(7)
 cast('gear','rain small' if alt else 'air rain')
 advance(8)
 click('pick-girl','talk')
 read()
 advance(9,'wood')
 checkbattle('wolf')
 advance(10)
 cast('red' if alt else 'lamp','light cold')
 if alt:checkbattle('moth')
 advance(11,'tower')
 cast('mirror','voice')
 advance(12,'dorm')
 cast('whale','voice')
 advance(13,'tower')
 cast('book','heal voice')
 resume()
 snap(14)
 advance(14,'gate')
 if alt:cast('*friend','air light')
 else:
  for n in ['finn','lev','mina']:cast(n,'air light')
 advance(15,'cave')
 assert all(save()['world']['party.'+k].get('air') for k in ('finn','mina','lev'))
 checkbattle('slime')
 advance(16)
 cast('gate' if alt else 'blue','rain cold')
 cast('gate' if alt else 'blue','air light')
 snap(17)
 advance(17)
 cast('boat','heal big air')
 advance(18,'ruin')
 checkbattle('boss')
 advance(19)
 cast('boss','voice light')
 if alt:cast('*thing red','air small')
 else:
  cast('anchor1','air small')
  cast('anchor2','air small')
 snap(20)
 advance(20,'gate')
 cast('bell','voice heal cold' if alt else 'heal voice light')
 advance(21)
 snap('finish')
 click('close')
 resume()
 snap('after')
 if alt:
  plans={'class':{'blue':'rain cold','book':'voice'},'gate':{'cat':'voice light','lamp':'light rain'},'dorm':{'cup':'air cold','bread':'big fire'},'arena':{'chest':'big air'},'town':{'boat':'heal rain','shell':'voice small'},'wood':{'tree':'heal big','rock':'air small'},'tower':{'chest':'fire light'},'cave':{'shell':'cold voice'},'ruin':{'bell':'air light voice'}}
  for l,stuff in plans.items():
   go(l)
   for k,w in stuff.items():cast(k,w)
  print('quests',save()['quests'],len(save()['lex']))
  assert len(save()['quests'])==15 and len(save()['lex'])==18
  go('class')
  cast('*stone except red','big air')
  click('restore','empty','where','word-stone','word-air','do','word-light','echo','arm')
  resume()
  cast('*stone red small','air')
  assert 'twin' in save()['club']
  snap('echo')
  go('dorm')
  cast('flower','light rain')
  go('town')
  cast('boat','big air rain')
  go('tower')
  click('restore')
  cast('mirror','light rain cold')
  cast('mirror','air')
  cast('*friend','small voice')
  click('book','tab-club','close')
  assert len(save()['club'])==4,save()['club']
  print('studies',save()['club'])
  click('bag','equip-pearl','equip-brooch','close')
 go('arena')
 checkbattle('dummy')
 click('settings','mute','motion','title','continue')
 assert save()['step']==22
 click('settings','title','new','confirm')
 assert save()['step']==0
 print('PASS',inputs,errors)
try:play()
finally:b.close();p.stop()
