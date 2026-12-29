from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import subprocess as sp, json, textwrap
base=Path('../GKF2600_Ciclo_3D.mp4')
out=Path('../GKF2600_Recorrido.mp4')
src=Path('guion.js').read_text().split('const checks=')[1].split('const crop=')[0]
checks=json.loads(sp.check_output(['node','-e',f'console.log(JSON.stringify({src.strip()}))']))[:7]
audio=json.loads(Path('inspeccion/textos.json').read_text())
labels=['P. 07','P. 10 / 11','P. 05','P. 09','P. 01 / 02','Vacío','Transmisión']
def run(*args):
 sp.run(['ffmpeg','-y','-v','error',*args],check=True)
def stamp(t):
 a=round(t*1000);return '%02d:%02d:%02d,%03d'%(a//3600000,a//60000%60,a//1000%60,a%1000)
s=Path('../GKF2600_Paso_a_paso.srt').read_text().strip()+'\n\n'
m=Path('/tmp/gkf_meta.txt').read_text().rstrip()+'\n'
cnt=s.count('-->')
start=6209
secs=start/12
wav=bytearray();frames=[]
black='#202420';gray='#575c56';amber='#924907'
for i,(z,title,report,review,ids,ref) in enumerate(checks):
 t0=secs
 for j,words in enumerate(audio[i]):
  wav+=bytes(16000)
  secs=start/12+len(wav)/48000
  b=sp.check_output(['ffmpeg','-loglevel','error','-i',f'inspeccion/{i}{j}.mp3','-ar','24000','-ac','1','-f','s16le','-'])
  wav+=b
  a=0
  for phrase in textwrap.wrap(words,width=78):
   cnt+=1
   end=min(a+len(phrase)+1,len(words))
   tm=lambda x:stamp(secs+len(b)/48000*x/len(words))
   s+=f'{cnt}\n{tm(a)} --> {tm(end)}\n'+textwrap.fill(phrase,width=43)+'\n\n'
   a=end
 wav+=bytes(40000 if i<6 else 100000)
 wav+=bytes(-len(wav)%4000)
 secs=start/12+len(wav)/48000
 m+=f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(t0*1000)}\nEND={round(secs*1000)}\ntitle=Inspección · {title}\n'
 frames.append(round((secs-t0)*12))
 im=Image.new('RGB',(1440,810),'white');d=ImageDraw.Draw(im)
 def text(x,y,words,n=23,b=0,c=black,maxw=750):
  f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-'+('Bold' if b else 'Regular')+'.ttf',n)
  buf=''
  for word in words.split()+['']:
   if not word or f.getlength(buf+' '+word)>maxw:
    d.text((x,y),buf,font=f,fill=c,anchor='lt');y+=round(n*1.32);buf=''
   buf=(buf+' '+word).strip()
  return y
 text(45,24,'GKF 2600',25,1);text(191,27,'Farmacápsulas',19,0,gray);text(1000,27,'04   /   Inspección de mantenimiento',20,1)
 d.line((40,73,1400,73),fill='#d4d6d2',width=2)
 text(44,125,'Orden de inspección',36,1)
 for k,r in enumerate(checks):
  y=204+k*71
  if k==i:
   d.rectangle((39,y-18,573,y+41),fill='#f6f1e9');d.rectangle((39,y-18,42,y+41),fill=amber)
  text(61,y+2,('%02d'%(k+1)),20,1,amber if i==k else gray)
  text(117,y,r[1],23,int(i==k),black)
 d.rectangle((608,75,1439,742),fill='#f6f7f4')
 text(653,124,f'PRIORIDAD {i+1} / 7    ·    '+labels[i].upper(),18,1,amber)
 text(653,171,title,38,1)
 text(653,258,'Hecho documentado',23,1)
 y=text(653,302,report,24,0,black,720)
 y=max(457,y+35)
 text(653,y,'Qué revisar',23,1)
 y=text(653,y+43,review,24,0,black,713)
 assert y<680,(i,y)
 text(653,690,'Ficha de planta 17333005    /    Reportes por terminación    '+ids.replace(' ',' · '),16,0,gray)
 d.line((40,743,1400,743),fill='#d4d6d2',width=2)
 text(45,768,'Aplicar el aislamiento de energías de planta. Mantener protecciones y sensores operativos.',19,0,gray,1310)
 im.save(f'/tmp/plan{i}.png')
print(secs,cnt,frames,flush=True)
Path('/tmp/plan.pcm').write_bytes(wav)
Path('../GKF2600_Recorrido.srt').write_text(s)
Path('/tmp/meta_final.txt').write_text(m)
run('-i',str(base),'-map','0:v','-map_chapters','-1','-c:v','copy','/tmp/cuerpo.mp4')
p=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1440x810','-r','12','-i','-','-vcodec','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-video_track_timescale','12288','/tmp/plan.mp4'],stdin=sp.PIPE)
for i,n in enumerate(frames):
 b=Image.open(f'/tmp/plan{i}.png').tobytes()
 for _ in range(n):p.stdin.write(b)
p.stdin.close();assert p.wait()==0
Path('/tmp/partes.txt').write_text('file cuerpo.mp4\nfile plan.mp4\n')
run('-f','concat','-safe','0','-i','/tmp/partes.txt','-i','/tmp/gkf_voz.wav','-f','s16le','-ar','24000','-ac','1','-i','/tmp/plan.pcm','-i','../GKF2600_Recorrido.srt','-i','/tmp/meta_final.txt','-filter_complex','[1:a][2:a]concat=n=2:v=0:a=1[voz]','-map','0:v','-map','[voz]','-map','3:s','-map_chapters','4','-c:v','copy','-c:a','aac','-b:a','112k','-c:s','mov_text','-metadata:s:s:0','language=spa','-metadata:s:a:0','language=spa','-movflags','+faststart',str(out))
print('OK')
