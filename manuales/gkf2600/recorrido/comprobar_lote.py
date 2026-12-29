"""Verificación independiente de las poses que consume el visor. Requiere NumPy y SciPy.

Revisa que la cápsula no cambie de velocidad de golpe al dejar de estar guiada, que la
energía solo la aporten los pasadores, que nada atraviese las piezas del GLB y que las
cápsulas no se crucen entre sí. Las unidades son las del modelo.
"""
import base64
import json
import re
import struct
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation, Slerp

G=3600.;DT=20/9600
FORMAS=[(1.235,3.795,1.78),(-4.015,1.235,1.56)]
text=Path('dinamica.js').read_text()
poses=np.frombuffer(base64.b64decode(text.split('atob("')[1].split('"')[0]),'<f4').reshape(-1,127).astype(float)
hits=json.loads(text.split('choques:')[1].split(',datos:')[0])
entrega=float(re.search(r'entrega:([\d.]+)',text)[1])
assert np.isfinite(poses).all() and any(i<9<=j for t,i,j,*_ in hits)
P=poses[:,1:].reshape(-1,18,7);p,q=P[...,:3],P[...,3:];tip=26+poses[:,0];F=len(P)
ejes=np.stack([Rotation.from_quat(q[:,i]).as_matrix()[:,:,1] for i in range(18)],1)
assert np.all(p[-1,:,2]<-212),'No salen las 18'

# 1. Entrega: tramo guiado coaxial, y velocidad continua al soltarla.
k=int(entrega)
assert np.allclose(p[:k+1][:,:,[0,2]],p[0][:,[0,2]]) and np.allclose(ejes[:k+1],[0,1,0])
v=np.diff(p,axis=0)/DT;vpin=np.diff(tip)/DT
salto=np.abs(v[k+1]-v[k-1]).max()
assert salto<25,('salto de velocidad en la entrega',salto)
# El desplazamiento lateral empieza después, cuando la tapa toca el desvío.
lateral=np.linalg.norm((p-p[0])[...,[0,2]],axis=-1)
assert lateral[k+4].max()<.1

# 2. Energía por unidad de masa. Tras el retorno de los pasadores no puede crecer.
vm=(v[1:]+v[:-1])/2
giro=np.stack([(lambda r:(r[1:]*r[:-1].inv()).magnitude())(Rotation.from_quat(q[:,i])) for i in range(18)],1)/DT
E=.5*(vm**2).sum(-1)+G*p[1:-1,:,1]
libre=np.flatnonzero(vpin<-1)[0]+1
total=(E+.5*9.6*giro[1:]**2)[libre:].sum(1)   # inercia transversal/masa de un cuerpo de 11,15 u
sube=np.diff(total).max()/total[0]
assert sube<2e-3,('la energía crece',sube)
# Caída tras la boca: aceleración vertical igual a la gravedad.
a=np.diff(v,axis=0)/DT
fuera=(p[1:-1,:,2]<-216)
assert abs(np.median(a[...,1][fuera])+G)<40

# 3. Penetración contra las piezas fijas de las estaciones 10 y 11.
def piezas():
    b=Path('GKF2600.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n])
    def arr(i):
        A=g['accessors'][i];V=g['bufferViews'][A['bufferView']];m=3 if A['type']=='VEC3' else 1
        return np.frombuffer(b,{5123:'<u2',5125:'<u4',5126:'<f4'}[A['componentType']],A['count']*m,28+n+V.get('byteOffset',0)+A.get('byteOffset',0)).reshape(-1,m)
    ang=(2-10.5)*np.pi/6;c,s=np.cos(ang),np.sin(ang)
    for N in g['nodes']:
        u=N.get('extras',{})
        if u.get('est') not in (10,11) or 'mesh' not in N or u.get('mov') in ('lift','opcional') or u['label']=='Vástago sin identificar':continue
        for m in g['meshes'][N['mesh']]['primitives']:
            x=arr(m['attributes']['POSITION']).astype(float)
            x=np.c_[c*x[:,0]-s*x[:,2],x[:,1],s*x[:,0]+c*x[:,2]]
            yield u['label'],x[arr(m['indices']).reshape(-1,3)]
def a_caras(pts,t):
    A,B,C=t[:,None,0],t[:,None,1],t[:,None,2];n=np.cross(B-A,C-A);l=np.linalg.norm(n,axis=-1,keepdims=True)
    n=n/np.maximum(l,1e-12);h=((pts-A)*n).sum(-1);pr=pts-h[...,None]*n
    dentro=l[...,0]>1e-10;d=np.full(h.shape,np.inf)
    for U,V in ((A,B),(B,C),(C,A)):
        e=V-U;dentro=dentro&((np.cross(e,pr-U)*n).sum(-1)>=0)
        m=np.clip(((pts-U)*e).sum(-1)/np.maximum((e*e).sum(-1),1e-12),0,1)
        d=np.minimum(d,np.linalg.norm(pts-U-m[...,None]*e,axis=-1))
    return np.where(dentro,np.abs(h),d).min(1)
nombres,caras=zip(*piezas());T=np.concatenate(caras);L=np.repeat(nombres,[len(c) for c in caras])
lo,hi=T.min(1),T.max(1);peor=(9.,);tocan=set()
sola=np.frombuffer(base64.b64decode(text.split('sola:')[1].split('atob("')[1].split('"')[0]),'<f4').reshape(-1,8).astype(float)
assert np.allclose(sola[:,0],poses[:,0]) and sola[-1,3]<-212
ps=np.concatenate([p,sola[:,None,1:4]],1)
es=np.concatenate([ejes,Rotation.from_quat(sola[:,4:]).as_matrix()[:,None,:,1]],1)
for f in range(0,F,3):
    for i in range(19):
        for y0,y1,r in FORMAS:
            e0,e1=ps[f,i]+y0*es[f,i],ps[f,i]+y1*es[f,i]
            ix=np.flatnonzero(((lo<=np.maximum(e0,e1)+r)&(hi>=np.minimum(e0,e1)-r)).all(1))
            if len(ix):
                d=a_caras(np.linspace(e0,e1,13)[None],T[ix])-r;j=d.argmin()
                if d[j]<peor[0]:peor=(d[j],L[ix[j]],f,i)
                if L[ix[j]].startswith('Desvío') and d[j]<.1:tocan.add(i)
assert peor[0]>-.05,peor
assert len(tocan)==19,('sin contacto con el desvío',set(range(19))-tocan)

# 4. Cruces entre cápsulas: mínimo entre segmentos 3D, con interpolación a un cuarto de cuadro.
paso=np.arange(F);t=np.arange(4*(F-1)+1)/4
pp=np.stack([[np.interp(t,paso,p[:,i,d]) for d in range(3)] for i in range(18)]).transpose(2,0,1)
ax=np.stack([Slerp(paso,Rotation.from_quat(q[:,i]))(t).as_matrix()[:,:,1] for i in range(18)],1)
i,j=np.triu_indices(18,1);dot=lambda a,b:np.einsum('...k,...k->...',a,b)
u,w=ax[:,i],ax[:,j];d0=pp[:,i]-pp[:,j];k0=dot(u,w);s0=dot(d0,u);q0=dot(d0,w)
sep=np.full(k0.shape,np.inf)
for a0,b0,r in FORMAS:
    for c0,e0,h in FORMAS:
        x=np.clip((k0*q0-s0)/np.maximum(1-k0*k0,1e-15),a0,b0)
        for xx,yy in [(x,np.clip(q0+k0*x,c0,e0)),(a0,np.clip(q0+k0*a0,c0,e0)),(b0,np.clip(q0+k0*b0,c0,e0)),
                      (np.clip(k0*c0-s0,a0,b0),c0),(np.clip(k0*e0-s0,a0,b0),e0)]:
            delta=d0+u*np.asarray(xx)[...,None]-w*np.asarray(yy)[...,None]
            sep=np.minimum(sep,np.sqrt(dot(delta,delta))-r-h)
assert sep.min()>-.05,sep.min()
print(f'{F} poses × 18 cápsulas · {len(hits)} choques · 18 salidas')
print(f'Entrega: salto de velocidad {salto:.1f} u/s · las 18 tocan el desvío')
print(f'Energía: mayor subida entre cuadros {100*sube:.3f} %')
print(f'Piezas fijas: holgura mínima {peor[0]:.4f} u ({peor[1]}) · entre cápsulas {sep.min():.4f} u')
