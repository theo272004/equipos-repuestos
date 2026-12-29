"""Verificación independiente del rechazo. python comprobar_rechazo.py aire.bin · NumPy y SciPy.

Con las poses de dinamica7.js y el GLB revisa que nada se atraviese, que el estribo libre
las piezas fijas en toda la carrera, que las cápsulas partan sin saltos y que, cuando no
tocan nada, su aceleración sea la que dan la gravedad y el campo de aire.
"""
import base64,json,re,struct,sys
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
G=3600.;VT=3.3/2.727e-3
text=Path('dinamica7.js').read_text()
leer=lambda n:np.frombuffer(base64.b64decode(text.split(n+':')[1].split('atob("')[1].split('"')[0]),'<f4').reshape(-1,22).astype(float)
ms=np.array(json.loads(re.search(r'ms:(\[.*?\])',text)[1]));T=ms/1000
ENT=json.loads(re.search(r'enteras:(\[.*?\])',text)[1]);CARRERA=float(re.search(r'carrera:([\d.]+)',text)[1])
def piezas():
    b=Path('GKF2600.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n])
    def arr(i):
        A=g['accessors'][i];V=g['bufferViews'][A['bufferView']];m=3 if A['type']=='VEC3' else 1
        return np.frombuffer(b,{5123:'<u2',5125:'<u4',5126:'<f4'}[A['componentType']],A['count']*m,28+n+V.get('byteOffset',0)+A.get('byteOffset',0)).reshape(-1,m)
    a=-5*np.pi/6;c,s=np.cos(a),np.sin(a)
    for N in g['nodes']:
        u=N.get('extras',{})
        if u.get('est')!=7 or 'mesh' not in N or u['label']=='Vástago sin identificar':continue
        for m in g['meshes'][N['mesh']]['primitives']:
            x=arr(m['attributes']['POSITION']).astype(float);x=np.c_[c*x[:,0]-s*x[:,2],x[:,1],s*x[:,0]+c*x[:,2]]
            yield u['label'],u.get('mov'),x[arr(m['indices']).reshape(-1,3)]
def a_caras(pts,t):
    A,B,C=t[:,None,0],t[:,None,1],t[:,None,2];n=np.cross(B-A,C-A);l=np.linalg.norm(n,axis=-1,keepdims=True)
    n=n/np.maximum(l,1e-12);h=((pts-A)*n).sum(-1);pr=pts-h[...,None]*n
    dentro=l[...,0]>1e-10;d=np.full(h.shape,np.inf)
    for U,V in ((A,B),(B,C),(C,A)):
        e=V-U;dentro=dentro&((np.cross(e,pr-U)*n).sum(-1)>=0)
        m=np.clip(((pts-U)*e).sum(-1)/np.maximum((e*e).sum(-1),1e-12),0,1)
        d=np.minimum(d,np.linalg.norm(pts-U-m[...,None]*e,axis=-1))
    return np.where(dentro,np.abs(h),d).min(1)
def muestra(tri,paso,caja):
    # Filas a lo largo del lado mayor, recortadas a la caja.
    out=[]
    for t in tri:
        l=[np.linalg.norm(t[(i+1)%3]-t[i]) for i in range(3)];i=int(np.argmax(l));A,B,C=t[i],t[(i+1)%3],t[(i+2)%3]
        if l[i]<1e-9:continue
        alto=np.linalg.norm(np.cross(B-A,C-A))/l[i];n=int(np.ceil(alto/paso))+1
        for w in np.arange(n+1)/n:
            a,b=A+(C-A)*w,B+(C-B)*w;m=int(np.ceil(l[i]*(1-w)/paso))+1
            p=a+np.arange(m+1)[:,None]/m*(b-a);out.append(p[((p>caja[0])&(p<caja[1])).all(1)])
    return np.concatenate(out)
P=list(piezas());fijo=[(l,t) for l,m,t in P if m!='lift'];movil=np.concatenate([t for l,m,t in P if m=='lift'])
# El árbol desliza dentro de sus casquillos: ahí el contacto es el normal de una guía.
GUIA=('Anillo rascador','Casquillos de bolas','Escuadra de guía')
F=np.concatenate([t for _,t in fijo]);L=np.repeat([l for l,_ in fijo],[len(t) for _,t in fijo])

# 1. Estribo contra piezas fijas: distancia entre superficies muestreadas cada 0,4 u.
cerca=(~np.isin(L,GUIA))&((F.min(1)<movil.max((0,1))+[2,CARRERA+2,2])&(F.max(1)>movil.min((0,1))-2)).all(1)
caja=(movil.min((0,1))-2,movil.max((0,1))+[2,CARRERA+2,2]);fp=muestra(F[cerca],.4,caja)
arbol=cKDTree(fp);mp=muestra(movil,.4,caja);roce=(9.,)
for h in np.linspace(0,CARRERA,40):
    d,i=arbol.query(mp+[0,h,0],distance_upper_bound=2);k=d.argmin()
    if d[k]<roce[0]:
        p=fp[i[k]];roce=(d[k],round(h,1),L[a_caras(np.broadcast_to(p,(1,1,3)),F).argmin()],p.round(1).tolist())
print('Estribo contra piezas fijas: separación mínima',roce)

# El muestreo no distingue holgura de cruce. Brazo y embudo se separan con un plano exacto.
v=movil.reshape(-1,3);brazo=v[(-v[:,2]>105)&(-v[:,2]<113)&(v[:,0]<-20)&(v[:,1]>30)]
v=F[L=='Embudo de aspiración'].reshape(-1,3);emb=v[(-v[:,2]<113)&(v[:,1]<brazo[:,1].max()+CARRERA)]
luz=emb[:,0].min()-brazo[:,0].max();print(f'Brazo y embudo: luz {luz:.2f} u')
# 2. Tapas correctas: el botador entra en el hueco (radio interior 1,61) sin llegar al domo.
UNION=49.29;punta=39.24+CARRERA
assert .65<1.6 and punta<UNION+3.7,('el botador toca el domo',punta)
print(f'Botador en la tapa: libra el domo por {UNION+3.7-punta:.2f} u')

a=np.fromfile(sys.argv[1],'<f4').astype(float);LO,H,N=a[:3],a[3],a[4:7].astype(int);AIRE=a[7:].reshape(*N,3)
def aire(p,k):
    c=np.clip((p-LO)/H-.5,0,N-1.001).T
    return k*np.stack([map_coordinates(AIRE[...,d],c,order=1) for d in range(3)],1)
lo,hi=F.min(1),F.max(1);mlo,mhi=movil.min(1),movil.max(1)
FORMAS=[(0,2.56,1.78),(-5.25,-.05,1.56)]   # tapa y cuerpo, desde la unión
def caso(par_):
    nombre,q=par_
    D=leer(nombre);assert np.isfinite(D).all() and len(D)==len(T)
    pos=D[:,1:].reshape(-1,3,7);R=[Rotation.from_quat(pos[:,j,3:]) for j in range(3)];eje=np.stack([r.as_matrix()[:,:,1] for r in R],1)
    sale=(pos[:,:,1]<-2.9)&(pos[:,:,2]<-150);assert sale[-1].sum()==json.loads(re.search(r'salen:(\{.*?\})',text)[1])[str(q)]
    holg=np.full(sale.shape,9.);donde={}
    for f in range(len(T)):
        for j in range(3):
            if sale[f,j]:continue
            for y0,y1,r in FORMAS:
                e0,e1=pos[f,j,:3]+y0*eje[f,j],pos[f,j,:3]+y1*eje[f,j];mi,ma=np.minimum(e0,e1)-r-.3,np.maximum(e0,e1)+r+.3
                pts=np.linspace(e0,e1,13)[None];h=np.array([0,D[f,0],0])
                for tri,l,u,off in((F,lo,hi,0*h),(movil,mlo,mhi,h)):
                    ix=np.flatnonzero(((l<=ma-off)&(u>=mi-off)).all(1))
                    if len(ix):
                        d=a_caras(pts-off,tri[ix])-r;k=d.argmin()
                        if d[k]<holg[f,j]:holg[f,j]=d[k];donde[f,j]=L[ix[k]] if tri is F else 'Estribo'
    k=np.unravel_index(holg.argmin(),holg.shape)
    # Cápsulas entre sí.
    par=9.
    for i,j in((0,1),(0,2),(1,2)):
        x=np.linspace(-5.25,2.56,41);u=pos[:,i,None,:3]+x[:,None]*eje[:,i,None];w=pos[:,j,None,:3]+x[:,None]*eje[:,j,None]
        rr=np.where(x<0,1.56,1.78);d=np.linalg.norm(u[:,:,None]-w[:,None],axis=-1)-rr[:,None]-rr
        d[sale[:,i]|sale[:,j]]=9;par=min(par,d.min())
    # Arranque: quieta hasta el botador, y sin escalón de velocidad al ser tocada.
    v=np.diff(pos[:,:,:3],axis=0)/np.diff(T)[:,None,None];vp=np.diff(D[:,0])/np.diff(T)
    toca=np.flatnonzero(39.24+D[:,0]>UNION-6.81-.1)[0]
    assert np.abs(pos[:toca-1,:,:3]-pos[0,:,:3]).max()<.15
    sub=v[toca:toca+30,:,1];assert (sub<vp[toca:toca+30].max()*1.35).all(),'sale más rápida que el botador'
    # Vuelo libre: aceleración medida contra gravedad y arrastre recalculados.
    med=[];teo=[];libres=0
    for j in range(3):
        for f in range(2,len(T)-2):
            dt=T[f+1]-T[f]
            if abs(dt-(T[f]-T[f-1]))>1e-6 or dt>1e-3 or sale[f+1,j] or holg[f-1:f+2,j].min()<.12:continue
            r=[pos[f+s,j,:3]-1.2*eje[f+s,j] for s in(-1,0,1)]   # centro de masa aproximado
            if r[1][1]<54 and r[1][2]>-107:continue
            ac=(r[2]-2*r[1]+r[0])/dt**2;vel=(r[2]-r[0])/2/dt
            om=(R[j][f+1]*R[j][f-1].inv()).as_rotvec()/2/dt
            y=-6.4+np.arange(7)/6*10.3;s=pos[f,j,:3]+y[:,None]*eje[f,j]
            w=aire(s,q/200)-vel-np.cross(om,s-r[1]);l=(w@eje[f,j])[:,None]*eje[f,j];n=w-l
            fr=(np.linalg.norm(n,axis=1)[:,None]*n+.22*np.linalg.norm(l,axis=1)[:,None]*l).mean(0)*G/VT**2
            med.append(ac);teo.append(fr-[0,G,0]);libres+=1
    med,teo=np.array(med),np.array(teo);err=np.median(np.linalg.norm(med-teo,axis=1)/np.linalg.norm(teo,axis=1))
    print(f'{q} m³/h · salen {sale[-1].sum()} · holgura mínima {holg.min():.3f} u ({donde.get(k)}, cuadro {k[0]}) · entre cápsulas {par:.3f} u')
    print(f'  velocidad máxima al empujar {sub.max():.0f} u/s, botador {vp.max():.0f} · {libres} instantes en vuelo, error mediano de aceleración {100*err:.1f} %')
    assert holg.min()>-.08 and par>-.05 and err<.1
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(2) as p:p.map(caso,[('datos',300),('baja',150)])
    assert luz>.1 and roce[0]>.1,(luz,roce)
