"""python montar_lote.py recorrido_base.mp4 directorio_de_filmar_lote
Conserva audio, capítulos y subtítulos del recorrido de 676,25 s.
"""
from pathlib import Path
import subprocess,sys,json
base=Path(sys.argv[1])
out=Path(sys.argv[2])
sim=out/'lote.mp4'
metadata=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_chapters','-of','json',base]))
assert all(abs(float(metadata['chapters'][i]['start_time'])-t)<.001 for i,t in [(17,296.5),(19,328.917),(-1,665.583)])
def ff(*args):
    subprocess.run(['ffmpeg','-nostdin','-y','-v','error',*map(str,args)],check=True)
ff('-i',sim,'-ss','296.5','-t','32.417','-i',base,'-map','0:v','-map','1:a','-map_chapters','-1','-c:v','copy','-c:a','aac','-b:a','112k','-metadata:s:a:0','language=spa','-movflags','+faststart',out/'GKF2600_Choques.mp4')
# Conserva la cadencia original de los capítulos anteriores. Los dos insertos
# tienen fotogramas propios a 30 Hz. El resumen acelera la primera vista 1,64×.
ff('-i',base,'-i',sim,'-filter_complex',
    '[0:v]split[a][b];[a]trim=end_frame=3558,setpts=PTS-STARTPTS[a0];'
    '[b]trim=start_frame=3947:end_frame=7987,setpts=PTS-STARTPTS[b0];'
    '[1:v]split[c][d];[c]trim=end_frame=972,setpts=PTS-STARTPTS[c0];'
    '[d]trim=end_frame=525,setpts=(PTS-STARTPTS)*320/525,fps=30,trim=end_frame=320[d0];'
    r'[a0][c0][b0][d0]concat=n=4:v=1:a=0,settb=1/600,setpts=PTS+10*gte(N\,4530)[out]',
    '-map','[out]','-map','0:a','-map','0:s','-map_chapters','0','-map_metadata','0',
    '-fps_mode','vfr','-enc_time_base','1:600','-video_track_timescale','12000',
    '-c:v','libx264','-pix_fmt','yuv420p','-threads','3','-preset','veryfast','-crf','16',
    '-c:a','copy','-c:s','copy','-movflags','+faststart',out/'GKF2600_Recorrido.mp4')
