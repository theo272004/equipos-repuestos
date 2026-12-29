from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import resvg_py as svg,subprocess as sp,json,io,wave,math,os,sys,time
from functools import lru_cache
fps=12
W,H=1440,810
src='\n'.join(Path(n+'.js').read_text() for n in ['historia','tiempos','contacto_salida','cortes'])
rc=json.loads(sp.check_output(['node','-e',src+'\nconsole.log(JSON.stringify([paths,duraciones]))']))
paths,times=rc
story=[(0,j) for j in paths[0] if j[0]!='estribo']+[(1,j) for j in paths[1] if j[0] in ('fallo','sin4','sin5','sin6','retira','estribo')]+[(2,j) for j in paths[2] if j[0] in ('falta','retiene','retenida','aspira')]
progress=0
fontdir='/usr/share/fonts/truetype/liberation/'
fonts=[fontdir+'LiberationSans-'+j+'.ttf' for j in ['Regular','Bold']]
ink='#202420';ochre='#95490d';sub='#555b54'
@lru_cache(None)
def ft(n,b):return ImageFont.truetype(fonts[b],n)
def txt(draw,x,y,s,n=21,b=0,c=ink):draw.text((x,y),s,font=ft(n,b),fill=c,anchor='lt')
def block(d,x,y,w,s,n=21,b=0,col=ink,gap=1.35):
 line=''
 for word in s.split():
  if ft(n,b).getlength(line+' '+word)>w:
   txt(d,x,y,line,n,b,col);y+=round(n*gap);line=''
  line=(line+' '+word).strip()
 if line:txt(d,x,y,line,n,b,col);y+=round(n*gap)
 return y
def render(s,w):
 return Image.open(io.BytesIO(svg.svg_to_bytes(svg_string=s,width=w,background='white',skip_system_fonts=True,font_files=fonts,font_family="Liberation Sans"))).convert('RGB')
orig=render(Path('recursos/M67.svg').read_text(),1000).convert('L').convert('RGB')
pin=[(282,159),(319,153),(346,161),(369,183),(373,215),(369,241),(350,263),(319,275),(284,267),(257,250),(248,217),(255,181)]
def mapimg(i):
 a=orig.copy();x,y=[v*2 for v in pin[i-1]];d=ImageDraw.Draw(a);d.ellipse((x-24,y-24,x+24,y+24),fill='#fbe2bc',outline=ochre,width=3);d.text((x,y),str(i),font=ft(26,1),anchor='mm',fill=ink)
 return a
def centered(bg,im,x,y):bg.paste(im,(int(x-im.width/2),int(y-im.height/2)))
def stamp(t):
 a=round(t*1000);return '%02d:%02d:%02d,%03d'%(a//3600000,a//60000%60,a//1000%60,a%1000)
frames=[];srt=[];markers=[]
with wave.open('/tmp/gkf_voz.wav','wb') as stream:
 stream.setparams((1,2,24000,0,'NONE','NONE'))
 for ix,(case,row) in enumerate(story):
  name=row[0];v=sp.check_output(['ffmpeg','-v','error','-i','voz/'+name+'.mp3','-f','s16le','-ac','1','-ar','24000','-'])
  count=round(times[name]*fps);frames.append(count);audio_len=24000*2*count//fps
  stream.writeframes((v+bytes(audio_len))[:audio_len])
  lines=[];line=''
  for word in row[-1].split():
   if len(line+' '+word)>71 or (len(line)>34 and line.endswith('.')):
    lines.append(line);line=''
   line=(line+' '+word).strip()
  lines.append(line)
  markers.append((progress,row[3]));start=progress
  for line in lines:
   end=start+len(v)/48000*len(line)/sum(map(len,lines))
   srt.append(str(len(srt)+1)+'\n'+stamp(start)+' --> '+stamp(end)+'\n'+line+'\n')
   start=end
  progress+=count/fps
Path('../GKF2600_Paso_a_paso.srt').write_text('\n'.join(srt))
with open('/tmp/gkf_meta.txt','w') as f:
 print(';FFMETADATA1',file=f)
 for i,(t,title) in enumerate(markers):print('[CHAPTER]\nTIMEBASE=1/1000\nSTART=%d\nEND=%d\ntitle=%s'%(round(1000*t),round(1000*(markers[i+1][0] if i+1<len(markers) else progress)),title),file=f)
print('video',progress,'segundos',flush=True)
out=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-r',str(fps),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-preset','ultrafast','-threads','2','-crf','16','/tmp/guia_sinvoz.mp4'],stdin=sp.PIPE)
started=time.time()
for ix,((case,row),n) in enumerate(zip(story,frames)):
 name,z,pg,title,state,desc,extra,spoken=row
 canvas=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(canvas)
 d.rectangle((957,74,W,742),fill='#f8f8f5')
 for y in (73,743):d.line((40,y,1400,y),fill='#cecec8',width=1)
 txt(d,46,26,'GKF 2600',25,1);txt(d,194,30,'Farmacápsulas',18,0,sub)
 txt(d,994,29,['01    /    Llenado y salida','02    /    Rechazo por falta de separación','03    /    Cierre incompleto'][case],19,1)
 txt(d,995,113,'POSICIÓN  %02d     /     12'%z if name!='mapa' else 'VISTA GENERAL',17,1,ochre)
 y=block(d,995,156,399,title,37,1,gap=1.15)
 y=block(d,995,y+14,395,desc,22,gap=1.32)
 if name=='mapa':extra='La torreta avanza por pasos. Cada parada permite que trabajen los mecanismos de una estación.'
 a=block(d,1010,y+20,379,extra,19,0,sub)
 d.line((995,y+18,995,a-9),fill='#acaba5',width=3)
 if name=='estribo':state='Rechazo completado'
 if a<565:
  sm=mapimg(z).crop((403,204,861,662)).resize((145,145),Image.Resampling.LANCZOS)
  centered(canvas,sm,1068,652)
  txt(d,1165,605,'SEGUIMIENTO',15,1,sub);block(d,1165,634,245,state,22,1)
 elif a<659:block(d,995,a+26,390,state,20,1,ochre)
 txt(d,45,770,('Catálogo Bosch   /   PDF 105     ·     8-104-308-177' if name=='estribo' else 'Manual Bosch   /   PDF %d     ·     Serie 745632'%pg),17,0,sub)
 txt(d,994,770,'Esquema didáctico   ·   Sin escala',17,0,sub)
 cache={};old=''
 if name=='estribo':
  fig=Image.open('recursos/C105.png');w=fig.width/430;fig=fig.crop(tuple(round(i*w)for i in (17,11,196,298))).convert('RGB');fig.thumbnail((765,590))
  centered(canvas,fig,475,393)
 if name not in ('mapa','estribo'):
  gen=sp.Popen(['node','-e',src+'\nfor(let i=0;i<'+str(n)+';i++)console.log(JSON.stringify(seccion("'+name+'",i/'+str(n-1)+','+str(case)+')))'],stdout=sp.PIPE,text=True)
 for i in range(n):
  if name=='mapa':
   k=1+round(11*min(1,max(0,(i/n-.23)/.62)));cue='El segmento avanza en sentido horario.'
   if k not in cache:cache[k]=mapimg(k).resize((686,584),Image.Resampling.LANCZOS)
   centered(canvas,cache[k],474,388)
  elif name=='estribo':cue='Rechazo de cápsulas no conformes · Grupo complementario'
  else:
   markup,cue=json.loads(gen.stdout.readline())
   if old!=markup:
    im=render(markup,875);centered(canvas,im,475,389);old=markup
  d.rectangle((12,688,940,737),fill='white')
  d.text((475,709),cue,anchor='mm',font=ft(21,1),fill=ink)
  d.line((42,744,42+int(1355*(i+1)/n),744),fill=ochre,width=2)
  if i==int(n*.47):canvas.save('/tmp/pasov_'+name+'.png')
  out.stdin.write(canvas.tobytes())
 if name not in ('mapa','estribo'):gen.wait()
 print(name,round(time.time()-started,1),flush=True)
out.stdin.close();assert out.wait()==0
sp.run(['ffmpeg','-v','error','-y','-i','/tmp/guia_sinvoz.mp4','-i','/tmp/gkf_voz.wav','-i','../GKF2600_Paso_a_paso.srt','-i','/tmp/gkf_meta.txt','-map','0:v','-map','1:a','-map','2:s','-map_chapters','3','-c:v','copy','-c:a','aac','-b:a','112k','-c:s','mov_text','-metadata:s:s:0','language=spa','-metadata:s:a:0','language=spa','-movflags','+faststart','../GKF2600_Paso_a_paso.mp4'],check=True)
