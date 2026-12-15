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
  a.wait_for_selector('canvas',timeout=4000)
  assert a.locator('canvas').evaluate('''c=>{const d=c.getContext('2d').getImageData(0,0,1800,1800).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===255&&d[i+1]===255&&d[i+2]===255)n++;return n>500}''')
  assert '연습문제' not in a.inner_text('body')
  h.on('dialog',lambda d:d.accept())
  h.click('[data-tab="1"]');h.fill('#words','가방\nhello');h.click('#set')
  h.click('#draw');h.wait_for_timeout(6600)
  assert h.is_enabled('#guess'),errors
  h.fill('#guess','방방');h.click('#submit');h.wait_for_timeout(1000)
  assert a.locator('.c2.tile').count()==1 and a.locator('.c0.tile').count()==1,errors
  h.click('#undo');h.fill('#guess','가방');h.click('#submit');h.wait_for_timeout(1200)
  assert '정답!' in a.inner_text('body'),errors
  h.click('[data-v="scores"]');assert '5점' in a.inner_text('body')
  h.click('#next');h.reload();assert h.inner_text('#answer')=='hello'
  h.click('[data-tab="0"]');h.fill('#names','김하나,3\n김둘,4');h.click('#replace');assert h.locator('#people .row').count()==2
  h.click('#close');h.click('#config');h.fill('#seconds','1');h.click('#settings')
  h.click('#draw');h.wait_for_timeout(7700);assert h.is_disabled('#guess')
  assert not errors,errors
  print(url,'PASS',flush=True)
  h.context.close()
