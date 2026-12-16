from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 for url in sys.argv[1:] or [Path('index.html').resolve().as_uri(),'http://127.0.0.1:8765/']:
  h=b.new_page(viewport={'width':1440,'height':900});errors=[]
  h.on('pageerror',lambda e:errors.append(str(e)))
  h.goto(url);h.set_default_timeout(8000)
  h.wait_for_timeout(550);h.screenshot(path='/tmp/host.png')
  with h.expect_popup() as win:h.click('#open')
  a=win.value;a.on('pageerror',lambda e:errors.append(str(e)));a.set_viewport_size({'width':1920,'height':1080})
  a.wait_for_selector('.tile')
  h.on('dialog',lambda d:d.accept())
  assert h.is_enabled('#guess')
  h.fill('#guess','연습문자');h.click('#submit')
  h.wait_for_function("!document.querySelector('#guess').disabled")
  assert a.locator('.tile.c2').count()==3
  assert a.locator('.matched span').all_text_contents()==['연','습','문','']
  assert h.locator('.matched span').all_text_contents()==['연','습','문','']
  h.fill('#guess','연습문제');h.click('#submit');a.wait_for_selector('.win')
  h.click('[data-v="scores"]')
  a.wait_for_selector('.rank');assert a.get_by_text('0점',exact=True).count()==10
  h.click('#undo');h.select_option('#team','7')
  h.fill('#guess','연습문제');h.click('#submit');a.wait_for_selector('.win')
  assert '7조' in a.inner_text('body') and '+50점' in a.inner_text('body')
  h.click('#undo');h.click('[data-v="scores"]')
  a.wait_for_selector('.rank');assert a.get_by_text('0점',exact=True).count()==10
  h.click('[data-v="wheel"]')
  a.wait_for_selector('canvas' ,timeout=4000)
  assert a.locator('canvas').evaluate('''c=>{const d=c.getContext('2d').getImageData(0,0,1800,1800).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===255&&d[i+1]===255&&d[i+2]===255)n++;return n>500}''')
  assert '연습문제' not in a.inner_text('body')
  h.click('[data-tab="1"]');h.fill('#words','가방\nhello');h.click('#set')
  assert not a.locator('.matched .c2').count()
  h.click('#draw');h.wait_for_timeout(6600)
  assert h.is_enabled('#guess'),errors
  h.fill('#guess','방방');h.click('#submit');h.wait_for_timeout(1000)
  assert a.locator('.c2.tile').count()==1 and a.locator('.c0.tile').count()==1,errors
  h.click('#undo');h.fill('#guess','가방');h.click('#submit');h.wait_for_timeout(1200)
  assert '정답!' in a.inner_text('body'),errors
  h.click('[data-v="scores"]');assert '60점' in a.inner_text('body')
  h.click('#next');h.reload();assert h.inner_text('#answer')=='hello'
  a.close()
  with h.expect_popup() as reopened:h.click('#open')
  a=reopened.value;a.on('pageerror',lambda e:errors.append(str(e)));a.wait_for_selector('.tile')
  assert 'hello' not in a.inner_text('body')
  h.click('[data-tab="0"]');h.fill('#names','김하나,3\n김둘,4');h.click('#replace');assert h.locator('#people .row').count()==2
  h.click('#close');h.click('#config');h.fill('#seconds','1');h.fill('#award0','87');h.click('#settings')
  assert '87점' in h.inner_text('#info')
  assert h.evaluate("JSON.parse(localStorage.getItem('sit.orbit.v1')).awards")==[87,50,40,30,20,10]
  h.click('#draw');h.wait_for_timeout(7700);assert h.is_enabled('#guess') and h.inner_text('#status')=='직접 입력'
  assert '1명' in h.inner_text('#draw')
  before=h.evaluate("JSON.parse(localStorage.getItem('sit.orbit.v1'))")
  h.click('#restartWheel')
  after=h.evaluate("JSON.parse(localStorage.getItem('sit.orbit.v1'))")
  assert len(before['drawn'])==1 and not after['drawn']
  assert all(before[k]==after[k] for k in ('people','q','qs','scores','awards','rows'))
  assert '2명' in h.inner_text('#draw') and '87점' in h.inner_text('#info')
  h.click('#timer');h.wait_for_timeout(1500);assert h.is_enabled('#guess')
  h.fill('#guess','hello');h.click('#submit');a.wait_for_selector('.win');assert 'hello' in a.inner_text('body')
  assert not errors,errors
  print(url,'PASS',flush=True)
  h.context.close()
