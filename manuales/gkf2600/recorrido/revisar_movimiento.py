"""Remonta los capítulos corregidos sin alterar los tiempos del video publicado.

Uso: python revisar_movimiento.py VIDEO MODELO_PIPER CARPETA_SALIDA
"""
import argparse
import functools
import io
import json
import subprocess as sp
import textwrap
from pathlib import Path

import resvg_py
from PIL import Image, ImageDraw, ImageFont

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('video',type=Path)
parser.add_argument('voz',type=Path)
parser.add_argument('salida',type=Path)
parser.add_argument('--reutilizar',type=int,nargs='*',default=[],
                    help='Índices de cortes ya renderizados y revisados en esta carpeta')
args=parser.parse_args()
source,voice,folder=(path.resolve() for path in (args.video,args.voz,args.salida))
folder.mkdir(parents=True, exist_ok=True)

def ff(*args, **kwargs):
    return sp.run(['ffmpeg','-nostdin','-y','-v','error',*map(str,args)],check=True,**kwargs)

chapters = json.loads(sp.check_output(['ffprobe','-v','error','-show_chapters','-of','json',source]))['chapters']
# El índice corresponde a la edición de 43 capítulos. Se verifica el título antes de editar.
scenes = {
    17: ('Salida por la primera línea','sale',0,'El expulsor mantiene el contacto con el fondo hasta que la cápsula libra el segmento.'),
    18: ('Salida por la segunda línea','linea2',0,'La segunda hilera usa el mismo trayecto hacia la canaleta común.'),
    24: ('Expulsión de la cápsula entera','retira',1,'El botador eleva la cápsula intacta. La aspiración la desplaza cuando el fondo libra el segmento.'),
    27: ('La tapa no va a la canaleta','retiene',2,'El expulsor queda abajo. La tapa permanece en el segmento.'),
    28: ('La segunda línea descarga','retenida',2,'Los expulsados de la segunda línea siguen la canaleta común.'),
    29: ('La limpieza retira el resto','aspira',2,'La tapa se levanta antes de desviarse hacia la aspiración.'),
    37: ('Contactos · Apertura y vacío','vacio',0,'La zapata aplica vacío desde abajo. El cuerpo desciende mientras la tapa queda apoyada en el segmento superior.'),
    39: ('Contactos · Rechazo en la posición 7','retira',1,'La punta del botador conserva el contacto hasta liberar la cápsula entera.'),
    42: ('Contactos · Salida por la canaleta común','sale',0,'La cápsula sube recta, libra el borde, cae sobre la pendiente y desliza por la canaleta.'),
}
for index,(title,*_) in scenes.items():
    if chapters[index]['tags']['title']!=title:
        raise ValueError(f'El capítulo {index} no corresponde a {title}')

font_dir = Path('/usr/share/fonts/truetype/liberation')
fonts = [str(font_dir/f'LiberationSans-{style}.ttf') for style in ('Regular','Bold')]

@functools.lru_cache
def font(size,bold=False):
    return ImageFont.truetype(fonts[int(bold)],size)

def raster(svg):
    image = Image.open(io.BytesIO(resvg_py.svg_to_bytes(svg_string=svg,width=760,
                      font_files=fonts,font_family='Liberation Sans',skip_system_fonts=True,
                      background='white'))).convert('RGB')
    return image.resize((890,round(890*image.height/image.width)),Image.Resampling.BILINEAR)

program = Path('contacto_salida.js').read_text()+'\n'+Path('cortes.js').read_text()
video_inputs=[]
graphs=[]
last='0:v'
for number,(index,(title,key,case,note)) in enumerate(scenes.items(),1):
    entry=chapters[index]
    begin,end=(round(12*float(entry[k])) for k in ('start_time','end_time'))
    count=round((end-begin)/2)
    clip=folder/f'corte-{index}.mp4'
    if index not in args.reutilizar:
        canvas=Image.new('RGB',(1440,810),'#fff')
        d=ImageDraw.Draw(canvas)
        d.rectangle((955,75,1440,743),fill='#f7f6f2')
        d.line((40,73,1400,73),fill='#d5d4cd',width=2)
        d.line((40,743,1400,743),fill='#d5d4cd',width=2)
        d.text((45,26),'GKF 2600   /   Farmacápsulas',font=font(24,True),fill='#222521')
        page = {'sale':81,'linea2':81,'retenida':81,'retiene':81,'retira':78,'aspira':82,'vacio':73}[key]
        station = {'sale':'10','linea2':'11','retenida':'11','retiene':'10','retira':'07','aspira':'12','vacio':'01 / 02'}[key]
        d.text((999,131),'POSICIÓN '+station,font=font(18,True),fill='#935019')
        short_title=title.removeprefix('Contactos · ')
        y=182
        for line in textwrap.wrap(short_title,22):
            d.text((999,y),line,font=font(37,True),fill='#222521')
            y+=45
        y+=22
        for line in textwrap.wrap(note,31):
            d.text((999,y),line,font=font(24),fill='#343932')
            y+=33
        d.text((45,770),f'Manual Bosch · PDF {page}',font=font(18),fill='#545851')
        d.text((999,770),'Corte didáctico · Sin escala',font=font(18),fill='#545851')
        cmd=program+f'\nfor(let i=0;i<{count};i++)console.log(JSON.stringify(seccion({json.dumps(key)},i/({count}-1),{case})))'
        frames=sp.check_output(['node','-e',cmd],text=True).splitlines()
        with sp.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1440x810',
                       '-r','6','-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','19',
                       '-pix_fmt','yuv420p',str(clip)],stdin=sp.PIPE) as writer:
            previous=None
            for i,frame in enumerate(frames):
                markup,cue=json.loads(frame)
                if markup!=previous:
                    rendered=raster(markup)
                    previous=markup
                image=canvas.copy()
                image.paste(rendered,(30,82))
                ImageDraw.Draw(image).text((55,706),cue,font=font(21,True),fill='#343932')
                if i in (count//3,2*count//3):
                    image.resize((720,405)).save(folder/f'{index}-{i}.jpg')
                writer.stdin.write(image.tobytes())
            writer.stdin.close()
            if writer.wait():
                raise RuntimeError(f'No se pudo guardar {title}')
    video_inputs.extend(['-threads','1','-i',clip])
    graphs.append(f'[{number}:v]fps=12,tpad=stop_mode=clone:stop_duration=0.25,setpts=PTS+{begin}[c{number}]')
    graphs.append(f'[{last}][c{number}]overlay=eof_action=pass:repeatlast=0:enable=between(n\\,{begin}\\,{end-1})[v{number}]')
    last=f'v{number}'
    print(title,flush=True)

# Conserva narración y subtítulos salvo el párrafo con la presentación personal.
speech=scenes[37][3]
wave=folder/'voz-sin-presentacion.wav'
sp.run(['piper','-m',voice,'-f',wave],input=speech,text=True,check=True,stdout=sp.DEVNULL)
start=float(chapters[37]['start_time'])
end=float(chapters[37]['end_time'])
seconds=end-start
voice_duration=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wave]))
tempo=max(1,voice_duration/(seconds-.25))
def stamp(t):
    ms=round(t*1000)
    return '%02d:%02d:%02d,%03d'%(ms//3600000,ms//60000%60,ms//1000%60,ms%1000)

subtitle=folder/'GKF2600_Recorrido.srt'
raw=sp.check_output(['ffmpeg','-v','error','-i',source,'-map','0:s:0','-f','srt','-'],text=True)
def srt_time(value):
    h,m,rest=value.replace(',','.').split(':')
    return 3600*int(h)+60*int(m)+float(rest)
entries=[]
for entry in raw.strip().split('\n\n'):
    _,timing,txt=entry.split('\n',2)
    t=srt_time(timing.split(' --> ')[0])
    if not start-.002<=t<end-.002:
        entries.append((t,timing,txt))
lines=textwrap.wrap(speech,65)
cursor=start
for line in lines:
    stop=cursor+(voice_duration/tempo)*len(line)/sum(map(len,lines))
    entries.append((cursor,f'{stamp(cursor)} --> {stamp(stop)}',line))
    cursor=stop
subtitle.write_text(''.join(f'{i}\n{timing}\n{txt}\n\n' for i,(_,timing,txt)
                           in enumerate(sorted(entries),1)).rstrip()+'\n')
audio=len(scenes)+1
graphs.extend([f'[0:a]atrim=end={start},asetpts=PTS-STARTPTS[a0]',
               f'[{audio}:a]aresample=24000,atempo={tempo},apad,atrim=duration={seconds},asetpts=PTS-STARTPTS[a1]',
               f'[0:a]atrim=start={end},asetpts=PTS-STARTPTS[a2]',
               '[a0][a1][a2]concat=n=3:v=0:a=1[voice]'])
ff('-threads','2','-i',source,*video_inputs,'-i',wave,'-i',subtitle,
   '-filter_complex_threads','2','-filter_complex',';'.join(graphs),
   '-map',f'[{last}]','-map','[voice]','-map',f'{audio+1}:s:0',
   '-map_chapters','0','-c:v','libx264','-threads','3','-preset','veryfast','-crf','18',
   '-c:a','aac','-b:a','112k','-c:s','mov_text','-metadata:s:a','language=spa',
   '-metadata:s:s','language=spa','-movflags','faststart',folder/'GKF2600_Recorrido.mp4')
