"""Añade un capítulo de práctica al video con los cortes del visor y voz Piper.
Uso: python video_contactos.py VIDEO_BASE MODELO_PIPER CARPETA_SALIDA
"""
import io
import json
import math
import subprocess
import sys
import textwrap
from pathlib import Path

import resvg_py
from PIL import Image, ImageDraw, ImageFont

base, voice, out = map(Path, sys.argv[1:4])
out.mkdir(parents=True, exist_ok=True)
fps, width, height = 12, 1440, 810
rate = 24000
faces = Path('/usr/share/fonts/truetype/liberation')
font_files = [str(faces / f'LiberationSans-{mode}.ttf') for mode in ('Regular', 'Bold')]
scenes = [
    ('vacio', 0, 'Apertura y vacío', 'Manual Bosch · PDF 73',
     'La zapata aplica vacío desde abajo. El cuerpo baja mientras la tapa queda apoyada en el segmento superior.'),
    ('traspaso', 0, 'Traspaso de la dosis', 'Manual Bosch · PDF 76',
     'La corredera se retira primero. El punzón toca la dosis y la empuja dentro del cuerpo abierto. Cuando el punzón se retira, la corredera vuelve a cerrar.'),
    ('retira', 1, 'Rechazo en la posición 7', 'Manual Bosch · PDF 78 · Catálogo · PDF 105',
     'Compara las dos cápsulas. El botador entra en la tapa abierta, que permanece en su sitio. En la cápsula entera, la punta empuja el fondo y la aspiración se la lleva.'),
    ('roce', 1, 'Roce lateral de un botador', 'Catálogo Bosch · PDF 105 · Reporte H20261203-2811',
     'Si un botador se desvía, la punta puede tocar el borde del alojamiento. La ubicación que ves es un ejemplo. El reporte no identifica el botador ni la causa.'),
    ('cierra', 0, 'Cierre de la cápsula', 'Manual Bosch · PDF 80 · Catálogo · PDF 107 y 109',
     'El pasador sube en contacto con el cuerpo lleno. La tapa se mantiene contra el contrasoporte mientras entra el cuerpo. Al bajar el pasador, la cápsula conserva el cierre.'),
    ('sale', 0, 'Salida por la canaleta común', 'Manual Bosch · PDF 81 · Catálogo · PDF 113 y 117',
     'El expulsor toca el fondo y eleva la cápsula recta. La cápsula libra el segmento, cae sobre la pendiente y se desliza. Las dos hileras usan la misma canaleta.'),
]

def ff(*args, **kw):
    return subprocess.run(['ffmpeg','-nostdin','-y','-v','error',*map(str,args)], check=True, **kw)

def stamp(seconds):
    ms = round(seconds * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

def caption(draw, xy, words, size, face=0, color='#222521'):
    draw.text(xy, words, fill=color, font=ImageFont.truetype(font_files[face], size), anchor='lt')

def chapter(start, end, name):
    return f'\n[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(start*1000)}\nEND={round(end*1000)}\ntitle={name}\n'

source_len = float(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
    '-show_entries','stream=duration','-of','csv=p=0',str(base)],text=True))

def crear_cortes():
    pcm = bytearray()
    srt = subprocess.check_output(['ffmpeg','-v','error','-i',str(base),'-map','0:s:0','-f','srt','-'],text=True)
    meta = subprocess.check_output(['ffmpeg','-v','error','-i',str(base),'-f','ffmetadata','-'],text=True)
    cue_count = len(srt.strip().split('\n\n'))
    seconds = source_len
    formats = Path('contacto_salida.js').read_text()+'\n'+Path('cortes.js').read_text()
    with subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',
        f'{width}x{height}','-r',str(fps),'-i','-','-an','-c:v','libx264','-preset','veryfast','-threads','3',
        '-pix_fmt','yuv420p','-crf','17','-video_track_timescale','12288',str(out/'cortes.mp4')], stdin=subprocess.PIPE) as render:
        for i,(key,case,title,source,speech) in enumerate(scenes,1):
            wav = out / 'voz.wav'
            subprocess.run(['piper','-m',str(voice),'-f',str(wav)],input=speech,text=True,
                           check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            audio = ff('-i',wav,'-ac',1,'-ar',rate,'-f','s16le','-',stdout=subprocess.PIPE).stdout
            samples_per_frame = rate * 2 // fps
            count = math.ceil(len(audio)/samples_per_frame) + 9
            pcm.extend(audio.ljust(count*samples_per_frame,b'\0'))
            meta += chapter(seconds, seconds+count/fps, 'Contactos · '+title)
            chunks = textwrap.wrap(speech, 72, break_long_words=False)
            for line in chunks:
                end = seconds + len(audio)/rate/2*len(line)/sum(map(len,chunks))
                cue_count += 1
                srt += f'{cue_count}\n{stamp(seconds)} --> {stamp(end)}\n{line}\n\n'
                seconds = end
            seconds += count/fps-len(audio)/rate/2
            command = f'for(let i=0;i<{count};i++){{const t=i/({count}-1);console.log(JSON.stringify(seccion({json.dumps(key)},t,{case})))}}'
            frames = subprocess.check_output(['node','-e',formats+command],text=True).splitlines()
            canvas = Image.new('RGB',(width,height),'#fbfaf7')
            d = ImageDraw.Draw(canvas)
            caption(d,(48,31),'GKF 2600   /   Farmacápsulas',22,1)
            caption(d,(1000,31),f'PUNTOS DE CONTACTO   {i:02} / {len(scenes):02}',21,1,'#884611')
            d.line((48,76,1392,76),fill='#d7d2c7',width=2)
            caption(d,(50,108),title,38,1)
            caption(d,(1010,237),'Observa la secuencia',26,1)
            for j,line in enumerate(textwrap.wrap(speech,29)):
                caption(d,(1010,285+j*34),line,23)
            caption(d,(50,757),source,18)
            caption(d,(1010,757),'Corte didáctico · Sin escala',18)
            for j,frame in enumerate(frames):
                image = canvas.copy()
                markup, note = json.loads(frame)
                data = resvg_py.svg_to_bytes(svg_string=markup,width=866,background='white',
                                             font_files=font_files,font_family='Liberation Sans',skip_system_fonts=True)
                image.paste(Image.open(io.BytesIO(data)).convert('RGB'),(53,149))
                draw = ImageDraw.Draw(image)
                caption(draw,(53,707),note,18,1)
                draw.line((52,735,52+int(860*(j+1)/count),735),fill='#99530e',width=2)
                if j==count//2:
                    image.resize((720,405),Image.Resampling.LANCZOS).save(out/f'muestra-{key}.jpg')
                render.stdin.write(image.tobytes())
            print(title,flush=True)
        render.stdin.close()
        if render.wait():
            raise RuntimeError('No se pudieron codificar los cortes')
    (out/'narracion.pcm').write_bytes(pcm)
    (out/'GKF2600_Recorrido.srt').write_text(srt)
    (out/'capitulos.txt').write_text(meta)
def montar_video():
    ff('-i',base,'-map','0:v','-map_chapters','-1','-c','copy',out/'recorrido-base.mp4')
    (out/'lista.txt').write_text('file recorrido-base.mp4\nfile cortes.mp4\n')
    ff('-f','concat','-safe','0','-i',out/'lista.txt','-i',base,'-f','s16le','-ar',rate,'-ac',1,
        '-i',out/'narracion.pcm','-i',out/'GKF2600_Recorrido.srt','-i',out/'capitulos.txt',
        '-filter_complex',f'[1:a]apad,atrim=0:{source_len}[base];[base][2:a]concat=n=2:v=0:a=1[a]',
        '-map','0:v','-map','[a]','-map','3:s','-map_chapters','4','-c:v','copy','-c:a','aac','-b:a',
        '112k','-c:s','mov_text','-metadata:s:a','language=spa','-metadata:s:s','language=spa',
        '-movflags','faststart',out/'GKF2600_Recorrido.mp4')

if "--solo-montaje" not in sys.argv[4:]:
    crear_cortes()
montar_video()
