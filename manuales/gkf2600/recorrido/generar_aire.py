"""Campo de aire de la estación 7. python generar_aire.py salida.bin · NumPy y SciPy.

Flujo potencial (incompresible, sin viscosidad ni turbulencia) en una malla de vóxeles con
las paredes del GLB. El caudal, 200 m³/h, y la escala, 2,727 mm por unidad, son hipótesis:
no hay medida de la aspiradora ni de la boca instalada. Los alojamientos se toman tapados.
"""
import json,struct,sys
import numpy as np
from scipy import ndimage
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import cg
H=.8;LO=np.array([-32.,-8.,-177.]);N=np.array([80,123,126])   # x, altura, -radio
CAUDAL=200/3600/(2.727e-3)**3
def mallas():
    b=open('GKF2600.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n])
    a=(2-7)*np.pi/6;c,s=np.cos(a),np.sin(a)
    def arr(k):
        A=g['accessors'][k];V=g['bufferViews'][A['bufferView']];m=3 if A['type']=='VEC3' else 1
        return np.frombuffer(b,{5123:'<u2',5125:'<u4',5126:'<f4'}[A['componentType']],A['count']*m,28+n+V.get('byteOffset',0)+A.get('byteOffset',0)).reshape(-1,m)
    for q in g['nodes']:
        u=q.get('extras',{})
        if u.get('est')==7 and 'mesh' in q and u.get('label') in ('Embudo de aspiración','Cubierta del embudo','Segmento superior','Segmento inferior'):
            for m in g['meshes'][q['mesh']]['primitives']:
                x=arr(m['attributes']['POSITION']).astype(float)
                yield np.c_[c*x[:,0]-s*x[:,2],x[:,1],s*x[:,0]+c*x[:,2]][arr(m['indices']).reshape(-1,3)]
sol=np.zeros(N,bool)
for t in np.concatenate(list(mallas())):
    # Muestreo denso de cada triángulo, a menos de medio vóxel.
    k=int(np.ceil(max(np.linalg.norm(t[1]-t[0]),np.linalg.norm(t[2]-t[0]),np.linalg.norm(t[2]-t[1]))/(H*.45)))+1
    u,v=np.meshgrid(np.arange(k+1)/k,np.arange(k+1)/k);w=u+v<=1+1e-9
    p=t[0]+u[w][:,None]*(t[1]-t[0])+v[w][:,None]*(t[2]-t[0])
    i=np.floor((p-LO)/H).astype(int);i=i[((i>=0)&(i<N)).all(1)];sol[tuple(i.T)]=True
X,Y,Z=np.meshgrid(*[LO[d]+H*(np.arange(N[d])+.5) for d in range(3)],indexing='ij')
# Alojamientos tapados por tapas y cápsulas en reposo.
for r in (97.25,102.75):
    for i in range(-4,5):sol|=(np.hypot(X-5.5*i,Z+r)<2.1)&(Y>48)&(Y<53)
salida=(np.hypot(X+2.19,Z+160.25)<6.9)&(np.arange(N[1])[None,:,None]==0)
borde=np.zeros(N,bool);borde[0]=borde[-1]=True;borde[:,-1]=True;borde[:,:,0]=borde[:,:,-1]=True
borde&=~sol
# Solo el aire conectado con la salida.
et,_=ndimage.label(~sol);assert salida[~sol].any();e=et[salida&~sol][0]
libre=et==e;assert (borde&libre).any(),'la boca está cerrada'
phi=np.full(N,-1);num=libre&~borde&~salida;phi[num]=np.arange(num.sum())
diag=np.zeros(num.sum());rhs=np.zeros(num.sum());I=[];J=[]
for d in range(3):
    for a,b in ((slice(None,-1),slice(1,None)),(slice(1,None),slice(None,-1))):
        A=[slice(None)]*3;B=[slice(None)]*3;A[d]=a;B[d]=b;A,B=tuple(A),tuple(B)
        k=num[A]&libre[B];f=phi[A][k];np.add.at(diag,f,1)
        np.add.at(rhs,f,np.where(salida[B][k],-1.,0.))
        m=num[B][k];I.append(f[m]);J.append(phi[B][k][m])
I=np.concatenate(I);J=np.concatenate(J)
M=diags(diag)-coo_matrix((np.ones(len(I)),(I,J)),shape=(len(diag),)*2).tocsr()
sol_,info=cg(M,rhs,rtol=1e-6,maxiter=4000,M=diags(1/np.maximum(diag,1)));assert info==0
F=np.zeros(N);F[num]=sol_;F[salida]=-1
# Velocidad en el centro de celda; la cara contra una pared no deja pasar aire.
vel=np.zeros((*N,3));caras=np.zeros((*N,3))
for d in range(3):
    A=[slice(None)]*3;B=[slice(None)]*3;A[d]=slice(None,-1);B[d]=slice(1,None);A,B=tuple(A),tuple(B)
    g=np.where(libre[A]&libre[B],F[A]-F[B],0)
    vel[A+(d,)]+=g/2;vel[B+(d,)]+=g/2;caras[A+(d,)]=g
q=-caras[:,0,:,1][salida[:,0,:]].sum()*H*H
vel*=CAUDAL/q
np.concatenate([[*LO,H,*N],vel.reshape(-1)]).astype('<f4').tofile(sys.argv[1])
sp=np.linalg.norm(vel,axis=-1)*2.727e-3
def en(x,y,r):i=tuple(((np.array([x,y,-r])-LO)/H).astype(int));return np.round(vel[i]*2.727e-3,1),round(sp[i],1)
if __name__=='__main__':
    print('celdas de aire',num.sum())
    for n,p in {'boca':(0,59,107),'sobre fila exterior':(0,55,102.75),'sobre fila interior':(0,55,97.25),'embudo':(0,50,140),'conducto':(-2.2,5,160),'bajo segmento':(0,45,100)}.items():print(n,*en(*p),'m/s')
