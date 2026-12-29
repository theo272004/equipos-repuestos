"""Tomas del rechazo en la estación 7 con las poses de dinamica7.js.
python filmar_rechazo.py directorio aire.bin [prueba]. Requisitos de filmar_lote.py.
Escribe rechazo.mp4: capítulo 24 (19,417 s), contacto 39 (12,417 s) y ejemplo de baja aspiración (10 s).
"""
import base64,json,re,struct,subprocess,sys,time
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.spatial.transform import Rotation,Slerp
import filmar_lote as f
W,H,fps=f.W,f.H,30
text=Path('dinamica7.js').read_text()
def filas(n):return np.frombuffer(base64.b64decode(text.split(n+':')[1].split('atob("')[1].split('"')[0]),'<f4').reshape(-1,22).astype(float)
MS=np.array(json.loads(re.search(r'ms:(\[.*?\])',text)[1]))
ENT=json.loads(re.search(r'enteras:(\[.*?\])',text)[1])
CASOS=[filas('datos'),filas('baja')]
GIROS=[[Slerp(np.arange(len(P)),Rotation.from_quat(P[:,4+7*j:8+7*j])) for j in range(3)] for P in CASOS]
def modelo7():
    buf=Path('GKF2600.glb').read_bytes();size=struct.unpack_from('<I',buf,12)[0];g=json.loads(buf[20:size+20])
    def vals(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
        return np.frombuffer(buf,{5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],a['count']*(3 if a['type']=='VEC3' else 1),size+28+v.get('byteOffset',0)+a.get('byteOffset',0))
    rot=Rotation.from_euler('y',150,degrees=True)
    for n in g['nodes']:
        u=n.get('extras',{})
        if u.get('est')!=7 or 'mesh' not in n or u['label']=='Vástago sin identificar':continue
        for p in g['meshes'][n['mesh']]['primitives']:
            yield u['label'],3 if u.get('mov')=='lift' else 1 if u.get('mov') in ('upper','lower') else 0,f.vao(*(rot.apply(vals(p['attributes'][k]).reshape(-1,3)) for k in ('POSITION','NORMAL')),vals(p['indices']))
PARTES=list(modelo7())
A=np.fromfile(sys.argv[2],'<f4');LO,HH,N=A[:3],A[3],A[4:7].astype(int);V=A[7:].reshape(*N,3)
def lineas():
    out=[]
    for x in (-5,-1,3):
        for y0,r0 in [(56,82),(60,84),(64,88),(70,92),(76,98),(44,86)]:
            p=np.array([x,y0,-r0],float);q=[p.copy()]
            for _ in range(700):
                i=((p-LO)/HH).astype(int)
                if (i<0).any() or (i>=N).any():break
                v=V[tuple(i)];m=np.linalg.norm(v)
                if m<1:break
                p=p+v/m*.35;q.append(p.copy())
            if len(q)>120:out.append(np.array(q))
    return out
AIRE=lineas()
unit=lambda a:np.array(a,float)/np.linalg.norm(a)
def render(k,caso,vista,center,eye,size,t,aire=0):
    P=CASOS[caso];k=min(max(k,0),len(P)-1);a=int(k);b=min(a+1,len(P)-1);row=P[a]*(1-k+a)+P[b]*(k-a)
    eye=unit(eye);right=unit(np.cross([0,1,0],eye));axes=np.stack([right,np.cross(eye,right),eye])
    f.raw.use();f.raw.clear(1,1,1,1);pr=f.prog;f.shade.use(2)
    pr['axes'].write(axes.T.astype('f4',order='C'));pr['eye'].value=tuple(eye);pr['center'].value=tuple(center);pr['size'].value=size;pr['section'].value=vista
    pr['model'].write(np.eye(3,dtype='f4'))
    for label,mat,mesh in PARTES:
        if vista==0 and label in ('Cubierta del embudo','Pernos con resalto'):continue
        if vista==3 and label not in ('Segmento superior','Estribo de expulsión'):continue
        pr['origin'].value=(0,float(row[0]) if mat==3 else 0,0);pr['mat'].value=mat;mesh.render()
    for i in range(18):
        x,z=(i%9-4)*5.5,-102.75 if i<9 else -97.25
        if vista==3 and i>=9 or vista==4 and x>.1:continue
        if i in ENT:
            j=ENT.index(i);p=row[1+7*j:4+7*j];m=GIROS[caso][j](k).as_matrix()
            if p[1]<-1:continue
        else:p=np.array([x,49.27,z]);m=np.eye(3)
        pr['model'].write(m.T.astype('f4',order='C'));pr['origin'].value=tuple(p-1.235*m[:,1])
        pr['mat'].value=5 if i in ENT else 4;f.cap.render()
        if i in ENT:pr['mat'].value=6;f.body.render()
    f.final.use();f.final.clear();f.tex.use(0);f.depth.use(1);f.post['size'].value=size;f.quad.render(vertices=3)
    img=Image.frombytes('RGB',(W,H),f.final.read(components=3),'raw','RGB',0,-1)
    if aire:
        capa=Image.new('RGBA',(W,H));d=ImageDraw.Draw(capa)
        for n,l in enumerate(AIRE):
            q=(l-center)@axes.T;sx=W/2+q[:,0]*1.125/size*W/2;sy=H/2-q[:,1]*2/size*H/2
            for s in range(0,len(l),110):
                i=int((s+t*70+n*37)%len(l));e=min(i+34,len(l)-1)
                if e-i>8:
                    pts=list(zip(sx[i:e],sy[i:e]));d.line(pts,fill=(38,132,178,int(190*aire)),width=4)
                    dx,dy=sx[e]-sx[e-4],sy[e]-sy[e-4];m=max(1e-6,np.hypot(dx,dy));dx/=m;dy/=m
                    d.polygon([(sx[e]+dx*9,sy[e]+dy*9),(sx[e]-dy*7,sy[e]+dx*7),(sx[e]+dy*7,sy[e]-dx*7)],fill=(38,132,178,int(210*aire)))
        img=Image.alpha_composite(img.convert('RGBA'),capa).convert('RGB')
    return img
def letrero(img,x,y,txt,py):
    d=ImageDraw.Draw(img);fu=f.fonts[0];w=d.textlength(txt,font=fu)
    d.line((x,y,x,py+20),fill='#914b0c',width=3);d.rounded_rectangle((x-w/2-14,py-20,x+w/2+14,py+20),8,fill='#f9f9f6')
    d.text((x,py),txt,fill='#914b0c',font=fu,anchor='mm')
def frente(k,t):
    # A la izquierda queda una tapa correcta y a la derecha la cápsula entera.
    im=render(k,0,3,[8,46,-102.75],[.1,.10,-1],36,t)
    u=lambda x:int(W/2+(8-x)*1.125/36*W/2)
    letrero(im,u(16.5),int(H*.36),'Tapa correcta',70);letrero(im,u(0),int(H*.24),'Cápsula entera',70)
    return im
def partida(k,t,size,center,aire):
    a=render(k,0,3,[11,48,-102.75],[.1,.10,-1],27,t);b=render(k,0,4,center,[1,.10,.02],size,t,aire)
    n=int(W*.38);im=Image.new('RGB',(W,H),'white')
    im.paste(a.crop(((W-n)//2,0,(W-n)//2+n,H)),(0,0));x=int(W*.19);im.paste(b.crop((x,0,x+W-n-6,H)),(n+6,0))
    letrero(im,n//2,int(H*.30),'La tapa se queda',70);letrero(im,n+(W-n)//2,96,'La cápsula sale',70)
    return im
def toma(parte,t):
    # Los tiempos son milisegundos de la simulación.
    k=lambda xs,ms:np.interp(np.interp(t,xs,ms),MS,np.arange(len(MS)))
    if parte==0 and t<7:return frente(k([0,2,7],[20,45,140]),t),'El botador entra en la tapa y empuja solo la cápsula entera'
    if parte==0 and t<12.4:return partida(k([7,8,12.4],[95,150,345]),t,88,[0,36,-126],min(1,(t-7)/1.2)),'La aspiración inclina la cápsula y se la lleva'
    if parte==0:
        return render(k([12.4,19.4],[80,400]),0,0,[0,50,-117],[-.75,1.25,.8],74,t),'Tres cápsulas salen. Las quince tapas se quedan'
    if parte==1 and t<7.6:return frente(k([0,1,7.6],[20,40,140]),t),'El botador entra en la tapa y empuja solo la cápsula entera'
    if parte==1:return partida(k([7.6,8.4,12.4],[105,150,345]),t,88,[0,36,-126],1),'Empuje, giro y arrastre por el aire'
    return render(k([0,10],[80,430]),1,0,[0,50,-117],[-.75,1.25,.8],74,t),'Con la mitad del aire supuesto, dos cápsulas se quedan'
DUR=[583,373,300]
def rotular(img,cue,parte):
    d=ImageDraw.Draw(img);d.rectangle((0,H-72,W,H),fill='#f9f9f6');d.rectangle((0,H-72,12,H),fill='#b3620c')
    d.text((36,H-34),'Posición 7' if parte<2 else 'Ejemplo',fill='#914b0c',font=f.fonts[0],anchor='lm')
    d.text((186,H-34),cue,fill='#242827',font=f.fonts[0],anchor='lm')
    d.text((W-32,H-34),'Simulación con caudal supuesto · Manual 78',fill='#595e5b',font=f.fonts[2].font_variant(size=19),anchor='rm')
    return img
if __name__=='__main__':
    out=Path(sys.argv[1]);t0=time.time()
    if len(sys.argv)>3:
        for p,ts in enumerate([[0,3,5,6.8,8,9.5,10.8,12,13,14.5,16,17.5,19],[1,4,6,9,11],[1,3,5,7,9.5]]):
            for t in ts:im=rotular(*toma(p,t),p);im.resize((480,270)).save(out/f'r{p}-{t:04.1f}.jpg',quality=92)
    else:
        with subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-an','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-preset','veryfast','-crf','15',str(out/'rechazo.mp4')],stdin=subprocess.PIPE) as p:
            for parte,n in enumerate(DUR):
                for j in range(n):p.stdin.write(rotular(*toma(parte,j/fps),parte).tobytes())
        assert p.returncode==0
    print('segundos',round(time.time()-t0,1))
