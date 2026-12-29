"""Verificación independiente de las poses que consume el visor. Requiere NumPy y SciPy."""
import base64
import json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation, Slerp

text=Path('dinamica.js').read_text()
poses=np.frombuffer(base64.b64decode(text.split('atob("')[1].split('"')[0]),'<f4').reshape(-1,127).astype(float)
hits=json.loads(text.split('choques:')[1].split(',datos:')[0])
assert len(hits)>0 and any(i<9<=j for t,i,j,*rest in hits)
assert np.isfinite(poses).all()
steps=np.arange(len(poses))
t=np.arange(4*steps[-1]+1)/4
data=poses[:,1:].reshape(-1,18,7)
tips=26+np.interp(t,steps,poses[:,0])
p=np.empty((len(t),18,3));axes=np.empty_like(p)
for i in range(18):
    for d in range(3):
        p[:,i,d]=np.interp(t,steps,data[:,i,d])
    axes[:,i]=Slerp(steps,Rotation.from_quat(data[:,i,3:]))(t).as_matrix()[:,:,1]
assert np.all(p[-1,:,2]<-212)
# Extremo inferior y pasador coaxial hasta abandonar la guía.
assert np.allclose(p[t<=72,:,1],np.maximum(tips[t<=72,None]+5.575,41.365),atol=1e-5)
assert np.allclose(p[t<=72][:,:,[0,2]],p[0][:,[0,2]])
assert np.allclose(axes[t<=72],[0,1,0])
# Distancia firmada al plano inclinado para los extremos de los dos ejes.
shapes=[(1.235,3.795,1.78),(-4.015,1.235,1.56)]
floor=np.full(18,np.inf)
for lo,hi,radius in shapes:
    for end in (lo,hi):
        x,y,z=(p+end*axes).transpose(2,0,1)
        distance=(y-56-.32*(z+109))/np.hypot(1,.32)-radius
        floor=np.minimum(floor,np.min(np.where((z<=-109)&(z>=-206),distance,np.inf),axis=0))
assert np.all((floor>=-1e-5)&(floor<.1)),floor
# Mínimo entre segmentos 3D, probando el interior de ambos y las cuatro fronteras.
i,j=np.triu_indices(18,1)
dot=lambda a,b:np.einsum('...k,...k->...',a,b)
u,v=axes[:,i],axes[:,j]
w=p[:,i]-p[:,j]
k=dot(u,v);s=dot(w,u);q=dot(w,v)
separation=np.full(k.shape,np.inf)
for a,b,r in shapes:
    for c,d,h in shapes:
        x=np.clip((k*q-s)/np.maximum(1-k*k,1e-15),a,b)
        for xx,yy in [(x,np.clip(q+k*x,c,d)),(a,np.clip(q+k*a,c,d)),(b,np.clip(q+k*b,c,d)),
                      (np.clip(k*c-s,a,b),c),(np.clip(k*d-s,a,b),d)]:
            delta=w+u*np.asarray(xx)[...,None]-v*np.asarray(yy)[...,None]
            separation=np.minimum(separation,np.sqrt(dot(delta,delta))-r-h)
assert separation.min()>-1e-5,separation.min()
contact=next(h for h in hits if h[1]<9<=h[2])
assert separation[4*int(np.ceil(contact[0])),(i==contact[1])&(j==contact[2])]<.08
print(f'{len(t)} poses × 18 cápsulas · {len(i)} pares · fondo mínimo {floor.min():.5f} u · separación mínima {separation.min():.5f} u · 18 salidas')
