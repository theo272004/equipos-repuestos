"""Exporta las dos capas y su superposición desde el mismo visor que se publica."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
folder=Path(os.getenv('GKF_CAPTURAS','/tmp/bosch-registro'))
folder.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1630,'height':1570},device_scale_factor=1.75)
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:print('Error',str(e),flush=True))
 p.goto(os.getenv('GKF_URL','http://127.0.0.1:3000/'))
 p.wait_for_function('window.atlasReady')
 p.locator('#homeCompare').click()
 p.wait_for_function("!document.getElementById('comparison').hidden")
 p.wait_for_timeout(400)
 p.add_style_tag(content='#cmpTop,#compare,#comparison,#trail{visibility:hidden!important}')
 for j,code in enumerate((os.getenv('GKF_VISTAS') or 'M66,C155,C105,E105,M105,M103,G92,B94,B96,D191,T79,A42').split(',')):
  p.locator('#cmpSelect').evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("change"))}',code)
  p.wait_for_function("k=>document.getElementById('cmpSelect').value===k&&document.getElementById('reference').complete && !document.getElementById('comparison').hidden",arg=code)
  p.locator('#reference').evaluate('im=>im.decode()')
  for pos in (0,100,50):
   p.locator('#mix').evaluate('(el,n)=>{el.value=n;el.dispatchEvent(new Event("input"))}',pos)
   p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))')
   bounds=p.locator('#refView').bounding_box()
   p.screenshot(path=folder/f'{code}_{pos}.png',clip=bounds,timeout=90000)
  print(code,bounds,flush=True)
 b.close()
