"""python montar_rechazo.py recorrido_base.mp4 directorio_de_filmar_rechazo
Sustituye los capítulos 24 y 39 por las tomas calculadas. Conserva audio, capítulos,
subtítulos, duración y los instantes originales del resto de fotogramas.
"""
from pathlib import Path
import json,subprocess,sys
base,out=Path(sys.argv[1]),Path(sys.argv[2]);sim=out/'rechazo.mp4'
cap=[(round(float(c['start_time']),3),round(float(c['end_time']),3)) for c in json.loads(subprocess.check_output(['ffprobe','-v','error','-show_chapters','-of','json',base]))['chapters']]
(a0,a1),(b0,b1)=cap[24],cap[39];assert (a0,a1,b0,b1)==(412.5,431.917,629.583,642.)
def ff(*x):return subprocess.Popen(['ffmpeg','-nostdin','-y','-v','error',*map(str,x)])
e=.02
p=[ff('-i',base,'-i',sim,'-filter_complex',
    f"[0:v]settb=1/12000,select='not(between(t,{a0-e},{a1-e})+between(t,{b0-e},{b1-e}))'[r];[1:v]split[c][d];"
    f'[c]trim=end_frame=582,settb=1/12000,setpts=PTS-STARTPTS+{round(a0*12000)}[c0];'
    f'[d]trim=start_frame=583:end_frame=955,settb=1/12000,setpts=PTS-STARTPTS+{round(b0*12000)}[d0];'
    '[r][c0][d0]interleave=n=3[v]',
    '-map','[v]','-map','0:a','-map','0:s','-map_chapters','0','-map_metadata','0','-fps_mode','vfr','-enc_time_base','1:12000','-video_track_timescale','12000',
    '-c:v','libx264','-pix_fmt','yuv420p','-threads','3','-preset','veryfast','-crf','17','-c:a','copy','-c:s','copy','-movflags','+faststart',out/'GKF2600_Recorrido.mp4'),
 # Video corto: las tres tomas, con la voz de cada capítulo y la última sin voz.
 ff('-i',sim,'-i',base,'-filter_complex',
    f'[1:a]asplit[x][y];[x]atrim={a0}:{a0+583/30},asetpts=PTS-STARTPTS[x0];[y]atrim={b0}:{b0+373/30},asetpts=PTS-STARTPTS[y0];[x0][y0]concat=n=2:v=0:a=1,apad[au]',
    '-map','0:v','-map','[au]','-shortest','-c:v','copy','-c:a','aac','-b:a','112k','-metadata:s:a:0','language=spa','-movflags','+faststart',out/'GKF2600_Rechazo.mp4')]
assert all(x.wait()==0 for x in p)
