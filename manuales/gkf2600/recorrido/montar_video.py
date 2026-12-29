from tomas import shots,folder
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import subprocess as sp,time,sys,os,shutil
wait='--esperar' in sys.argv
tmp=folder/'capa'
tmp.mkdir(exist_ok=True)
font='/usr/share/fonts/truetype/liberation/LiberationSans-'
cap=ImageFont.truetype(font+'Bold.ttf',21);note=ImageFont.truetype(font+'Regular.ttf',17)
graph=[];inputs=[];src='0:v'
for k,(key,case,start,end,title,t) in enumerate(shots,1):
 n=round(end*12)-round(start*12)
 path=tmp/key;path.mkdir(exist_ok=True)
 for j in range(n):
  f=folder/key/('%03d.png'%j)
  out=path/f.name
  if wait:
   while not f.is_file():time.sleep(.25)
  if out.is_file() and out.stat().st_mtime>=f.stat().st_mtime:continue
  img=Image.new('RGB',(956,668),'white')
  frame=Image.open(f)
  img.paste(frame,(31,16))
  label=ImageDraw.Draw(img)
  label.text((478,634),title,fill='#22241f',font=cap,anchor='mm')
  label.text((35,26),'3D  /  Geometría estimada',fill='#555953',font=note,anchor='lm')
  img.save(out,compress_level=1)
 # El desfase de la entrada y eof_action=pass delimitan cada toma.
 # No usar enable=between(n,...): en ffmpeg 6.1 oculta las tomas posteriores a la primera.
 inputs.extend(['-itsoffset',repr(round(start*12)/12),'-framerate','12','-threads','1','-i',str(path/'%03d.png')])
 graph.extend([f'[{k}:v]format=yuv420p[v{k}]',f'[{src}][v{k}]overlay=0:74:eof_action=pass:repeatlast=0[idx{k}]'])
 src=f'idx{k}'
 print(key,n,flush=True)
source=Path('/tmp/cortes_original.mp4')
if not source.exists():source=Path('../GKF2600_Paso_a_paso.mp4')
cmd=['ffmpeg','-loglevel','error','-y','-threads','2','-i',str(source),*inputs,'-filter_complex_threads','2','-filter_complex',';'.join(graph),'-map',f'[{src}]','-map','0:a','-map','0:s','-map_chapters','0','-c:a','copy','-c:s','copy','-c:v','libx264','-preset','veryfast','-threads','2','-crf','16','-pix_fmt','yuv420p','-metadata','title=Bosch GKF 2600 · Recorrido de la cápsula','-movflags','faststart','../GKF2600_Ciclo_3D.mp4']
sp.run(cmd,check=True)
print('OK',flush=True)
