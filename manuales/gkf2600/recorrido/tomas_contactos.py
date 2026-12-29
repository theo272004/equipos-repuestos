"""Sustituye las tomas anteriores de cierre y salida por capturas del GLB actual."""
from pathlib import Path
import base64
import subprocess as sp
import os
import sys
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
if len(sys.argv)!=3:
 raise SystemExit('Uso: python tomas_contactos.py VIDEO_BASE CARPETA_SALIDA')
source=Path(sys.argv[1])
folder=Path(sys.argv[2]);folder.mkdir(parents=True,exist_ok=True)
shots=[('cierra',0,292.4167,296.5,.46,.76,'Pasador, cuerpo y contrasoporte'),
       ('sale',0,300,308,.04,.94,'Primera línea · Canaleta común C117'),
       ('linea2',0,317,325,.04,.94,'Segunda línea · La misma canaleta'),
       ('falta',2,468,472.583,.32,.78,'Faltante · El pasador sube sin cuerpo')]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport={'width':1360,'height':900})
 src=Path('visor.js').read_text().replace('await route();window.atlasReady=true',"""await route();window.grab3=await seguidor3D();window.acts=scriptES;window.atlasReady=true""")
 p.route('**/visor.js*',lambda r:r.fulfill(body=src,content_type='text/javascript'))
 p.goto(os.getenv('GKF_URL','http://127.0.0.1:3000/')+'#salida')
 p.wait_for_function('window.atlasReady',timeout=90000)
 p.add_style_tag(content='#drawing{position:fixed!important;top:0!important;left:0!important;width:888px!important;height:590px!important;z-index:99!important}')
 labels=[ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-'+f+'.ttf',n) for f,n in [('Regular',17),('Bold',22)]]
 for key,case,a,b,t0,t1,label in shots:
  dest=folder/key;dest.mkdir(exist_ok=True)
  p.evaluate('([key,c])=>grab3.setup(acts.find(k=>k[0]==key),c)',[key,case])
  for j in range(round((b-a)*6)):
   q=t0+(t1-t0)*j/max(1,round((b-a)*6)-1)
   p.evaluate('q=>{grab3.update(q);return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}',q)
   p.locator('#drawing').screenshot(path=dest/'frame.png',timeout=30000)
   image=Image.new('RGB',(956,668),'white')
   image.paste(Image.open(dest/'frame.png'),(34,22))
   d=ImageDraw.Draw(image)
   d.text((36,24),'3D  /  Geometría estimada',fill='#555850',font=labels[0],anchor='lt')
   d.text((478,643),label,fill='#222521',font=labels[1],anchor='mm')
   image.save(dest/f'{j:03d}.jpg',quality=86)
  print(key,flush=True)
inputs=[]
graph=[]
current='0:v'
for i,(key,_,a,b,*rest) in enumerate(shots,1):
 inputs.extend(['-framerate','6','-i',str(folder/key/'%03d.jpg')])
 graph.append(f'[{i}:v]fps=12,tpad=stop_mode=clone:stop_duration=0.17,setpts=PTS+{round(a*12)}[c{i}]')
 graph.append(f'[{current}][c{i}]overlay=0:74:eof_action=pass:repeatlast=0:enable=between(n\\,{round(a*12)}\\,{round(b*12)-1})[v{i}]')
 current=f'v{i}'
sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(source),*inputs,
 '-filter_complex_threads','2','-filter_complex',';'.join(graph),'-map',f'[{current}]','-map','0:a','-map','0:s',
 '-map_chapters','0','-c:a','copy','-c:s','copy','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17',
 '-pix_fmt','yuv420p','-video_track_timescale','12288',str(folder/'base-actualizada.mp4')],check=True)
