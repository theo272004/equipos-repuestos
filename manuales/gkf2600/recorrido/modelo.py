import bpy as b,math,os,json
from mathutils.geometry import tessellate_polygon
from math import sin,cos,pi,tau,sqrt
from mathutils import Matrix,Vector
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
D=json.load(open('datos.json'));P={r[2]:r for r in D['rows']}
colors={'inox':(.46,.56,.63),'satin':(.73,.8,.83),'oscuro':(.065,.108,.145),'bronce':(.68,.38,.13),'mecanismo':(.025,.32,.36),'capsula':(.99,.52,.035),'polvo':(.99,.29,.03),'vidrio':(.27,.65,.77),'negro':(.018,.035,.045),'blanco':(.85,.9,.93),'rechazo':(.84,.06,.04)}
mats={}
for k,c in colors.items():
 c={'mecanismo':(.19,.24,.28),'bronce':(.34,.34,.32),'capsula':(.76,.75,.70),'polvo':(.68,.67,.61),'vidrio':(.52,.62,.65),'rechazo':(.22,.21,.21)}.get(k,c);m=b.data.materials.new(k);m.diffuse_color=(*c,.19 if k=='vidrio' else 1);m.metallic=.4 if k in ['inox','satin','bronce'] else .15;m.roughness=.32;mats[k]=m
def rot(t):return Matrix.Rotation(t,4,'Z')
def tr(x,y,z):return Matrix.Translation((x,y,z))
I=Matrix.Identity(4);T=I;buf={};cols={}
def grupo(est,n,page,ref='',mov='',ex=0):
 global key
 key=(est,n,page,ref,mov,ex)
def mesh(v,f,m,mat=I,smooth=False):
 vs,fs,sm=buf.setdefault((*key,m),([],[],[]));k=len(vs);q=T@mat
 vs.extend(tuple(q@Vector(p)) for p in v);fs.extend(tuple(i+k for i in face) for face in f);sm.extend([smooth]*len(f))
def slab(points,z,h,m):
 n=len(points);mesh([(x,y,z+s*h/2) for s in [-1,1] for x,y in points],[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],m)
def box(x,y,z,w,d,h,m='inox',c=0):
 a=w/2;l=d/2;pts=[(-a,-l),(a,-l),(a,l),(-a,l)] if not c else [(-a+c,-l),(a-c,-l),(a,-l+c),(a,l-c),(a-c,l),(-a+c,l),(-a,l-c),(-a,-l+c)]
 slab([(x+i,y+j) for i,j in pts],z,h,m)
def lat(x,y,z,prof,m,N=24,axis='Z'):
 mat=tr(x,y,z)@(I if axis=='Z' else Matrix.Rotation(pi/2,4,'Y' if axis=='X' else 'X'))
 v=[(r*cos(tau*i/N),r*sin(tau*i/N),h) for r,h in prof for i in range(N)]
 f=[]
 for j in range(len(prof)):
  k=(j+1)%len(prof)
  for i in range(N):
   l=(i+1)%N;f.append((j*N+i,j*N+l,k*N+l,k*N+i))
 mesh(v,f,m,mat)
def cyl(x,y,z,r,h,m='inox',N=20,inner=0,axis='Z'):
 lat(x,y,z,[(inner,-h/2),(r,-h/2),(r,h/2),(inner,h/2)],m,N,axis)
def pin(x,y,z,r,h,m='satin'):cyl(x,y,z,r,h,m,14)
# C155. Paso aparente en el plano del segmento, relativo al radio de referencia.
def grid(y=0):
 return [(i*5.5,y+s*2.75) for s in [-1,1] for i in range(-4,5)]
def redondo(pts,n=6):
 # Polígono con esquinas redondeadas. Cada vértice es (x, y) o (x, y, radio).
 out=[]
 for i,q in enumerate(pts):
  c=Vector(q[:2]);r=q[2] if len(q)>2 else 0
  if not r:out.append(tuple(c));continue
  a=(Vector(pts[i-1][:2])-c).normalized();d=(Vector(pts[(i+1)%len(pts)][:2])-c).normalized()
  half=a.angle(d)/2;k=c+(a+d).normalized()*(r/sin(half));t=r/math.tan(half)
  u=c+a*t-k;w=c+d*t-k;t0=math.atan2(u.y,u.x);dt=(math.atan2(w.y,w.x)-t0+pi)%tau-pi
  out.extend((k.x+r*cos(t0+dt*j/n),k.y+r*sin(t0+dt*j/n)) for j in range(n+1))
 return out
def aro(x,y,r,n=24):return [(x+r*cos(tau*i/n),y+r*sin(tau*i/n)) for i in range(n)]
def placa(ext,agujeros,z,h,m):
 # Placa de altura h centrada en z con taladros pasantes.
 lazos=[ext]+agujeros;pts=[q for l in lazos for q in l];n=len(pts);f=[]
 for t in tessellate_polygon([[Vector((x,y,0)) for x,y in l] for l in lazos]):
  a,c,d=[pts[i] for i in t]
  if (c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])<0:t=t[::-1]
  f.extend([(t[0]+n,t[1]+n,t[2]+n),(t[2],t[1],t[0])])
 k=0
 for i,l in enumerate(lazos):
  area=sum(l[j-1][0]*l[j][1]-l[j][0]*l[j-1][1] for j in range(len(l)))
  for j in range(len(l)):
   a,c=k+j,k+(j+1)%len(l)
   f.append((a,c,c+n,a+n) if (area>0)==(i==0) else (c,a,a+n,c+n))
  k+=len(l)
 mesh([(x,y,z+e*h/2) for e in [-1,1] for x,y in pts],f,m)
def tapas(lazos):
 pts=[q for l in lazos for q in l];f=[]
 for t in tessellate_polygon([[Vector((x,y,0)) for x,y in l] for l in lazos]):
  a,c,d=[pts[i] for i in t];f.append(t if (c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])>0 else t[::-1])
 return f
def loft(p0,z0,p1,z1,m):
 # Une dos contornos con igual número de vértices. Las alturas pueden ser función de (x, y).
 g=lambda z,x,y:z(x,y) if callable(z) else z
 if sum(p0[j-1][0]*p0[j][1]-p0[j][0]*p0[j-1][1] for j in range(len(p0)))<0:p0,p1=p0[::-1],p1[::-1]
 n=len(p0);mesh([(x,y,g(z0,x,y)) for x,y in p0]+[(x,y,g(z1,x,y)) for x,y in p1],[t[::-1] for t in tapas([p0])]+[tuple(i+n for i in t) for t in tapas([p1])]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],m)
def pared(linea,g,z0,z1,m,cerrada=False):
 # Pared de espesor g a la izquierda de la línea.
 v=[Vector(q) for q in linea];n=len(v);w=[]
 for i in range(n):
  d=[(v[(j+1)%n]-v[j%n]).normalized() for j in ([i-1,i] if cerrada or 0<i<n-1 else [0,0] if i==0 else [n-2,n-2])]
  nn=[Vector((-q.y,q.x)) for q in d];b_=(nn[0]+nn[1]).normalized();w.append(v[i]+b_*(g/max(.35,b_.dot(nn[1]))))
 for i in range(n if cerrada else n-1):
  j=(i+1)%n;q=[tuple(v[i]),tuple(v[j]),tuple(w[j]),tuple(w[i])];loft(q,z0,q,z1,m)
def tubo(eje,r,r0,m,N=36):
 # Barrido de un tubo por una línea de puntos.
 e=[Vector(q) for q in eje];vs=[];f=[];lado=None;K=len(e)
 for i,q in enumerate(e):
  d=(e[min(i+1,K-1)]-e[max(i-1,0)]).normalized()
  lado=(d.orthogonal() if lado is None else lado-d*lado.dot(d)).normalized();o=d.cross(lado)
  for R_ in [r,r0]:vs.extend(tuple(q+(lado*cos(tau*j/N)+o*sin(tau*j/N))*R_) for j in range(N))
 for i in range(K-1):
  for j in range(N):
   k=(j+1)%N;a=2*N*i;c=a+2*N
   f.append((a+j,a+k,c+k,c+j));f.append((a+N+k,a+N+j,c+N+j,c+N+k))
 for a,s_ in [(0,-1),(2*N*(K-1),1)]:
  for j in range(N):
   k=(j+1)%N;q=(a+j,a+k,a+N+k,a+N+j);f.append(q if s_>0 else q[::-1])
 mesh(vs,f,m)

def plate(y,z,h,m):
 # 18 taladros pasantes en dos filas alineadas y esquinas redondeadas según C155
 placa(redondo([(-24.7,y-5.5,2.4),(24.7,y-5.5,2.4),(24.7,y+5.5,2.4),(-24.7,y+5.5,2.4)]),[aro(x,cy,1.86) for x,cy in grid(y)],z,h,m)

def brida(x,y,z,r):
 cyl(x,y,z,r,2,'satin',40,r*.7);cyl(x,y,z+2,r*.85,2,'oscuro',40,r*.7)
def pernos(x,y,r,z,count):
 for j in range(count):
  a=tau*j/count;u=x+r*cos(a);v=y+r*sin(a);cyl(u,v,z,1.45,1.5,'oscuro',6)
def cap(x,y,z,sign,m):
 lat(x,y,z,[(0,0),(1.63,0),(1.63,sign*4),(1.46,sign*4.7),(.95,sign*5.25),(0,sign*5.5)],m,16)
def station(n):return rot((2-n)*pi/6)
# Salida de conformes. Alturas y radio de las alas provisionales.
RAMPA,ENTRADA,ALA=57.2,55.2,108
def desvio(fila):
 # C159, Pos. 2, y corte de M81: un canal por cápsula que sube recto detrás del
 # taladro y se curva hacia la canaleta. Semiejes y altura leídos del corte.
 A,B,z0=4.4,7.4,RAMPA+2.4;yc=fila-1.95+A;xs=[-24.05]
 for i in range(-4,5):xs+=[i*5.5+1.95*sin(pi/2*k/8) for k in range(-8,9)]
 xs.append(24.05)
 def sep(x):
  u=min(abs(x-i*5.5) for i in range(-4,5));return max(.86,sqrt(max(0,1.95**2-u*u)))
 perfil=[(0,RAMPA+.1),(0,z0)]+[(pi/2*k/16,None) for k in range(1,17)]
 M,N=len(xs),len(perfil);v=[]
 for x in xs:
  d=1.95-sep(x)
  v+=[(x,yc-(A-d)*cos(a),z if z is not None else z0+(B-d)*sin(a)) for a,z in perfil]
 for x in xs:v+=[(x,yc-(A+2.05)*cos(a),z if z is not None else z0+(B+1.8)*sin(a)) for a,z in perfil]
 K=M*N;f=[]
 for i in range(M-1):
  for j in range(N-1):
   a=i*N+j;f+=[(a,a+1,a+N+1,a+N),(a+K,a+N+K,a+N+1+K,a+1+K)]
  for j in (0,N-1):
   a=i*N+j;f.append((a,a+N,a+N+K,a+K) if j==0 else (a,a+K,a+N+K,a+N))
 for i in (0,M-1):
  for j in range(N-1):
   a=i*N+j;f.append((a,a+K,a+1+K,a+1) if i==0 else (a,a+1,a+1+K,a+K))
 mesh(v,f,'satin')
 # Montantes extremos con los que se apoya en la guía.
 for s in (-1,1):box(s*24.85,(fila-4+ALA)/2,(49.8+z0+B+1.8)/2,1.5,ALA-fila+4,z0+B+1.8-49.8,'satin',.3)
# M66. Coordenadas de dibujo de la vista recortada (96,150,523,512) a 3 px/pt.
# La proyección determina los contornos aparentes, no las cotas ni las caras ocultas.
# u crece a la derecha, d hacia el observador. (u, v) = (640 + x, 661 - z*c + d*s).
s66=.236
c66=sqrt(1-s66*s66)
def alto(v,d):return (661+d*s66-v)/c66
def montaje(u=640,d=0,a=0):
 global T
 T=rot(pi/4)@tr(u-640,-d,0)@rot(a)
def cara(u1,d1,u2,d2):
 dx=u2-u1;dy=d1-d2
 montaje((u1+u2)/2,(d1+d2)/2,math.atan2(dy,dx))
 return math.hypot(dx,dy)
def marco(frente,ext,esquina):
 return [(-frente,-ext),(frente,-ext),(283,-esquina),(283,esquina),(frente,ext),(-frente,ext),(-283,esquina),(-283,-esquina)]
montaje()
grupo(0,'Mesa de trabajo','C13')
slab(marco(24,305,46),7,15,'satin')
grupo(0,'Bastidor inferior','C13',ex=-1)
slab(marco(84,245,46),-136.2,271.4,'inox')
for lado in [-1,1]:
 L=cara(640+lado*84,245,640+lado*283,46)
 box(0,-lado,-136.2,L,3,271.4,'satin',.6)
 cyl(-108,lado*-3,-138.5,5,3,'inox',32,2,'Y');cyl(-108,lado*-5,-138.5,2,2,'oscuro',16,0,'Y')
montaje(639,246)
box(0,0,-136.2,120,2,271.4,'satin')
for x in [-44,44]:
 for z in [-14.8,-258.8]:cyl(x,-2,z,2.4,3,'oscuro',20,.9,'Y')
# Boca inferior. La elipse de M66 indica una abertura inclinada hacia el observador.
cyl(0,-20,-9,10.5,17,'inox',48,9.5)
T=T@tr(0,-24,-20.5)@Matrix.Rotation(math.radians(-56.5),4,'X')
cyl(0,0,0,12.9,7,'inox',48,10.5)
# Apoyos visibles y prolongación de los montantes según el contorno de la vista.
for u,d in [(639,223),(384,-39),(900,-37)]:
 montaje(u,d)
 T=T@tr(0,0,-11)
 lat(0,0,-288,[(0,-42),(20,-42),(20,-40),(6,-24),(6,-20),(7,-19),(7,-12),(6,-11),(6,14),(0,14)],'inox',40)
 cyl(0,0,-266,8,14,'inox',6);cyl(0,0,-275,6,4,'oscuro')
montaje(900,-37)
T=T@tr(0,0,-11)
cyl(0,0,-316,10,5,'satin',40);cyl(0,0,-329,18,4,'inox',40)
# Armario lateral. El ventilador, las orejetas y el conector se leen en M66.
grupo(0,'Armario eléctrico lateral','M66')
montaje(237,0)
box(0,0,107,240,146,742,'inox',1)
box(0,-74,106,238,3,741,'satin',1)
cyl(96,-77,105,5,3,'oscuro',28,0,'Y')
for x in [-113,114]:
 cyl(x,-39,493.3,9,4,'inox',32,5,'Y')
 cyl(x,-39,483,4,10,'inox')
box(-63,-63.7,486.1,94,4,16.3,'satin')
# Rejilla inclinada detrás de la placa. Solo se leen su frente y su cara superior.
for x,w,m in [(-94.5,2,'inox'),(-31.5,2,'inox')]+[(-94.5+63*j/6,1.6,'oscuro') for j in range(1,6)]:
 mesh([(x+e*w/2,-y,z) for e in [-1,1] for y,z in [(-8.5,478),(-8.5,483),(-45,494),(-45,478)]],[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
box(-63,9.5,480,64,2,4,'inox');box(-63,45,486,64,2,16,'inox')
for d,z in [(-20,486),(-32,489.6)]:box(-63,-d,z,63,1.4,1.4,'satin')
box(-129,-58,75,19,20,23,'satin')
box(-127,-58,1,14,16,31,'satin',1)
cyl(-129,-58,2,6,39,'inox',24)
cyl(-138,-58,1,7,17,'inox',24,0,'X')
box(-148,-58,1,12,17,30,'satin',1)
for z in [-12,14]:cyl(-148,-58,z,4,8,'oscuro',16)
# Cabina. Profundidades estimadas por simetría a partir de los dos paños visibles.
montaje()
techo=alto(198,0)
poly=marco(24,305,46)
for k,(x,y) in enumerate(poly):
 montaje()
 grupo(0,'Montantes de cabina','C25')
 box(x,y,214,5,6,402,'inox')
 u,v=poly[(k+1)%8];L=cara(640+x,-y,640+u,-v)
 grupo(0,'Protecciones transparentes','C25')
 box(0,0,215,L-3,2,403,'vidrio')
 grupo(0,'Marcos y tiradores','M66')
 for z in [15,410]:box(0,0,z,L,5,4,'satin')
 if k in [1,7,5]:
  offset,alto_t=(-8,35) if k==1 else (4,39)
  box(offset,-20,alto_t,122,9,7,'satin',2)
  for a in [-55,55]:box(offset+a,-10,alto_t,12,19,7,'inox',1)
montaje()
grupo(0,'Cubierta superior','M66',ex=2)
slab(marco(21,334,72),techo-31,62,'satin')
slab(marco(21,334,72),techo-1,2,'inox')
for x in [-261,267]:
 for d in [-38,36]:cyl(x,-d,techo+.4,3,.8,'oscuro',24)
box(0,0,techo+.2,562,1,.4,'oscuro')
# Pestaña perimetral. El paño posterior izquierdo es más alto y lleva dos soportes.
borde=marco(21,334,72)
for k,(x,y) in enumerate(borde):
 u,v=borde[(k+1)%8];L=cara(640+x,-y,640+u,-v);h=10.5 if k==5 else 2.3
 box(0,.8,techo+h/2,L,1.6,h,'satin')
 if k==5:
  for q in [-96,106]:box(q,-4,techo+7,18,8,9,'inox')
montaje()

# Los cinco cuellos se orientan como en M66. No se infieren conductos.
for u,d,r,h in [(553,-90,27,7),(646,-89.5,40,18),(731,-46,27,7),(567,42,27,18),(764,135,27,20)]:
 x=u-640
 if h>10:
  lat(x,-d,techo,[(r-8,0),(r,0),(r,3),(r-1,4.5),(r-3.5,5.5),(r-5.5,7.5),(r-5.5,h-3.5),(r-3.3,h-2.5),(r-3.3,h),(r-6,h),(r-8,h-2)],'inox',64)
  continue
 lat(x,-d,techo,[(r-6,0),(r,0),(r,3),(r-2,4),(r-4,h-3),(r-2,h-2),(r-2,h),(r-5,h),(r-5,0)],'inox',64)
for d in [186,-176]:
 c=4 if d<0 else 0
 for x in [-37,38]:box(x+c,-d,techo+10,5,10,20,'inox')
 box(c,-d,techo+18,80,9,4,'satin',1)
# Terminal y brazo. La orientación de la cara se obtiene de sus aristas proyectadas.
grupo(0,'Panel de operador y brazo','M66')
montaje(1069,143)
box(-72,0,480.4,153,24,60,'satin',2)
cyl(0,0,458.3,10,109.6,'inox',36)
cyl(0,0,593,8,165,'inox',32)
cyl(0,0,616,8.3,2,'satin',36);cyl(0,0,676,8.5,3,'satin',32,6)
lat(0,0,403,[(0,-12),(17,-12),(17,-3),(12,9),(0,9)],'inox',40)
a=math.atan2(148,87)
montaje(1069,143,a)
box(0,0,298,168,38,186,'inox',1)
box(0,-20,312,168,3,152,'satin',1)
box(-2,-20.6,312,121,3,95,'oscuro')
for i in range(6):
 x=-57+i*24
 cyl(x,-20,220,6,4,'negro',24,0,'Y')
 cyl(x,-22.5,220,4.5,3,'satin',24,0,'Y')
 if i==1:
  cyl(x,-29,220,7,18,'rechazo',24,0,'Y')
T=I
grupo(13,'Árbol principal','C37','8-104-307-395','drive')
cyl(0,0,-70,14,350,'inox',40,0,'X')
grupo(13,'Rueda dentada Z60','C37','8-104-238-307','drive')
cyl(0,0,-70,45,19,'oscuro',80,14,'X')
for i in range(60):
 T=tr(0,0,-70)@Matrix.Rotation(i*tau/60,4,'X');box(0,46,0,18,4,3,'inox')
T=I
for x in [-135,-84,84,135]:
 grupo(13,'Apoyos del árbol','C37');cyl(x,0,-70,24,12,'satin',36,14,'X');box(x,0,-110,12,24,42,'oscuro')
grupo(13,'Poleas dentadas Z64','C37','','drive')
for x in [-157,157]:
 cyl(x,0,-70,31,16,'mecanismo',64,14,'X')
 for j in range(64):
  T=tr(x,0,-70)@Matrix.Rotation(j*tau/64,4,'X');box(0,31,0,15,2,1.5,'satin')
 T=I
grupo(14,'Leva de desplazamiento','C51','8-104-307-027',ex=-1)
for z,r,h,m in [(6,83,9,'oscuro'),(13,84,4,'inox'),(16,80,2,'bronce')]:cyl(0,0,z,r,h,m,96,48)
grupo(14,'Plato de segmentos','C155',mov='torre')
# Radios y alturas ajustados sobre arcos de C155. Bajo los segmentos no se ve la pared.
lat(0,0,0,[(32.25,10),(32.25,37.1),(50.6,37.1),(50.6,38.6),(51.25,39),(54.25,38),(54.25,37.5),(73.75,36),(73.9,35.6),(83.8,35.6),(85,34),(90.2,20),(90.5,18.5),(90.5,3),(76,3),(76,10)][::-1],'inox',144)
def polar(r,e,rr):
 a=(2-e)*pi/6+pi/2;return aro(r*cos(a),r*sin(a),rr)
placa(aro(0,0,50.5,144),[aro(0,0,32.25,144)]+[polar(38.8,e,1.34) for e in [.5,1.5,2.5,4.5,6.5,7.5,8.5,10.5]]+[polar(34,1.5+2*j,.85) for j in range(6)]+[polar(48.85,j-.27,1.55) for j in range(12)],37.3,.4,'satin')
# Espárrago central con tuerca y tapa del fondo
cyl(0,0,29.3,1.9,20.6,'inox',40);cyl(0,0,28.5,3.6,5,'satin',6)
cyl(0,0,18,13,2,'satin',64);cyl(0,0,17,17.5,2,'inox',64,14)
for n in range(1,13):
 T=station(n)
 for x in [-9.5,9.5]:lat(x,78.7,36,[(0,-.4),(3.7,-.4),(3.7,1),(3.2,1.5),(0,1.5)],'satin',32)
 for y in [87.2,31.9]:cyl(0,y,27.4,5.3,.8,'satin',40,4.2,'Y')
T=I
grupo(14,'Caja del accionamiento de la torreta','C155',ex=-2)
lat(0,0,0,[(38,-37.7),(60,-37.7),(60,-31),(61.2,-30.3),(66.5,-24.3),(66.5,-22.5),(66,-21.5),(66,-9.5),(75,-9),(75,2.9),(38,2.9)],'satin',128)
grupo(14,'Chapa de protección','C155',ex=-2)
# Tramo de chapa visible entre las posiciones 6,5 y 7,7
az=[(2-(6.48+1.19*j/24))*pi/6+pi/2 for j in range(25)]
placa([(90*cos(a),90*sin(a)) for a in az]+[(89*cos(a),89*sin(a)) for a in reversed(az)],[],-5.6,13.2,'satin')
for e in [6.52,7.64]:
 T=station(e);cyl(0,90.8,-6,1.7,1.8,'oscuro',6,0,'Y')
T=I
grupo(14,'Caja del accionamiento de la torreta','C155',ex=-2)
# C155. Cara del reductor en el espacio de la torreta, nunca desplazada solo para comparar.
ang=pi/3-.037922404
T=rot(ang)@tr(-44.42,-116,2.3)@rot(math.radians(39.85))
# Cuerpo cerrado, dos platinas y cuatro orejas. El extremo derecho es concéntrico con el plato.
eje=(107.5,59.6);R=69.3;F=117.5
def extremo(r,y0):
 t=math.asin((y0-eje[1])/r);x=167;q=math.acos((x-eje[0])/r)
 return [(eje[0]+r*cos(t+(-q-t)*j/10),eje[1]+r*sin(t+(-q-t)*j/10)) for j in range(11)]
arco=extremo(R,0);espejo=[(x,F-y) for x,y in reversed(arco)]
for zc,ya,yb,tal in [(-44.6,25.8,91.7,[(5.6,18.4,2.65),(5.8,99,2.65),(143,5,2.1),(69.9,5.4,2.1)]),(-105.15,38.6,78.9,[(5.6,18.4,2.65),(5.8,99,2.65),(156,18,2.65)])]:
 ext=redondo([(0,0),*arco,*espejo,(0,F),(0,yb,5.5),(11.3,yb),(11.3,ya),(0,ya,5.5)])
 placa(ext,[aro(x,y,r) for x,y,r in tal],zc,9.17,'satin')
zm,hm=-74.87,51.6
curva=[(eje[0]+61*cos(a),eje[1]+61*sin(a)) for a in [-1.345+2.69*j/40 for j in range(41)]]
placa([(11.3,0),*curva,(11.3,F)],[],zm,hm,'inox')
for y in [4.6,F-4.6]:box(5.65,y,zm,11.3,9.2,hm,'inox')
for y in [5.8,111.3]:
 for z in [-47,-102.4]:cyl(-.1,y,z,2.1,.3,'inox',32,1.8,'X')
for x,y in [(5.6,18.4),(5.8,99)]:
 cyl(x,y,-40.5,1.9,17,'inox',28);cyl(x,y,-49.8,3.5,1.2,'inox',32)
cyl(47.6,-2.4,-76,7.5,4.6,'satin',48,5,'Y')
cyl(47.4,-19,-76,5.9,34,'inox',48,0,'Y')
T=I
for n in range(1,13):
 T=station(n)
 # Pose aparente de C155, separada de la cinemática y sin unidades físicas.
 y=107.48 if n==4 else 120.16 if 5<=n<=8 else 100
 T=T@tr(0,0,{4:4.2,5:-.64,6:4.42,7:6.69}.get(n,0))
 grupo(n,'Segmento superior','C155',mov='upper',ex=1);plate(100,43.65,4.7,'satin')
 # Soporte con escotadura, tornillo y dos taladros
 u0=[(4.4+3.7*cos(pi-pi*j/14),89.9+3.7*sin(pi-pi*j/14)) for j in range(15)]
 placa(redondo([(-16.1,95),(-13.9,94.2,1.5),(-13.9,86.5,1.3),(-.4,86.5,1),(.7,88.6),*u0,(8.1,88.6),(9.2,86.5,1),(13.9,86.5,1.3),(13.9,94.2,1.5),(16.1,95)]),[aro(x,88.8,1.05,18) for x in [-11.8,11.8]],42.55,2.3,'inox')
 cyl(-5.35,90,44.8,2.6,2.2,'satin',6)
 # Platina que abraza las dos columnas y columnas con cabeza abombada
 lob=[(-9.5+4.35*cos(pi+(pi+.14)*j/20),78.7+4.35*sin(pi+(pi+.14)*j/20)) for j in range(21)]
 hueco=[(5.3*cos(2.9-2.66*j/16),78+5.4*sin(2.9-2.66*j/16)) for j in range(17)]
 placa([(-13.85,91),*lob,*hueco,*[(-x,y) for x,y in reversed(lob)],(13.85,91)],[],40.1,1.8,'inox')
 for x in [-9.5,9.5]:
  lat(x,78.7,0,[(0,-9),(2.16,-9),(2.16,39.2),(3.6,39.2),(3.6,41.1),(4.15,41.1),(4.15,41.7),(3.95,41.9),(3.95,43.7),(3.5,44.5),(2.4,45.1),(1.2,45.4),(.55,45.45),(.5,45.55),(0,45.6)],'inox',32)
 # Corredera inferior que une ambas columnas. Se eleva con el segmento superior.
 for x0 in [-1,1]:slab([(x0*a,y) for a,y in ([(10.1,82.2),(10.1,75.9),(13.4,75.9),(13.4,79.5)][::x0])],-11.55,6.3,'inox')
 v=[(-10.1,-14.7),(-3.35,-14.7)]+[(3.35*cos(pi-pi*j/12),-12.35+3.35*sin(pi-pi*j/12)) for j in range(13)]+[(3.35,-14.7),(10.1,-14.7),(10.1,-8.4),(-10.1,-8.4)]
 k=len(v);mesh([(x,y,z) for y in [82.2,75.9] for x,z in v],[tuple(reversed(range(k))),tuple(range(k,2*k))]+[(j,(j+1)%k,(j+1)%k+k,j+k) for j in range(k)],'inox')
 cyl(0,81.2,-12.3,2,5,'satin',24,0,'Y');cyl(0,80.2,-12.3,2.8,2.5,'oscuro',6,0,'Y')
 # Vástago de punta redonda que C155 dibuja en la columna 9 de la hilera exterior. La lista
 # no lo identifica. No es la Pos. 3 (8-108-219-740), que es escalonada y de otro diámetro.
 grupo(n,'Vástago sin identificar','C155','','upper',1)
 lat(22,102.75,0,[(0,37.9),(.9,38.1),(1.6,39.3),(1.6,45.2),(1.4,45.5),(0,45.5)],'satin',28)
 T=station(n)
 grupo(n,'Segmento inferior','C155',mov='lower',ex=-1);plate(y,36.45,9.7,'inox')
 q=y-100
 placa([(-24.5,q+95),(-24.5,q+93.2),(-19,q+85.6),(19,q+85.6),(24.5,q+93.2),(24.5,q+95)],[aro(x,q+87.7,1.05,18) for x in [-16.5,16.5]],33.3,2.8,'inox')
 box(0,q+90,28.7,11,8,6.4,'inox',1)
 lat(0,0,27.4,[(0,-q-92),(3.8,-q-92),(3.8,-q-14),(2.9,-q-12.5),(0,-q-12.5)],'inox',32,'Y')
 if n in [1,2]:
  grupo(n,'Almacén de cápsulas','C157',mov='mag',ex=2)
  for i in range(-4,5):
   for s in [-1,1]:cyl(5.5*i,100+s*2.75,101,2.13,72,'inox',14,1.8)
  for z in [67,132]:box(0,100,z,50,15,5,'satin',2)
  grupo(n,'Depósito de alimentación','M70',ex=3)
  lat(0,100,137,[(26,0),(26,8),(29,41),(29,64),(27,64),(27,41),(24,8),(24,0)],'inox',48)
  brida(0,100,201,30)
  grupo(n,'Bloque orientador','M71',ex=1);box(0,103,55,49,19,11,'inox',1)
  grupo(n,'Corredera de clasificación','M71',mov='slide',ex=1);box(0,116,60,48,13,3,'mecanismo')
  grupo(n,'Guías de clasificación','C61')
  for x in [-18,18]:cyl(x,126,48,3,96);cyl(x,126,32,5,30,'oscuro')
  grupo(n,'Zapata de aspiración','M73',mov='vac',ex=-2);box(0,100,18,49,14,11,'mecanismo',2)
  for x,u in grid(100):pin(x,u,23,1,6)
  for s in [-1,1]:
   if s!=(1 if n==1 else -1):continue
   grupo(n,'Cápsulas en alimentación','M70',mov='feed')
   for i in range(-4,5):
    for z in [83,96,109,122]:cap(i*5.5,100+s*2.75,z,1,'capsula');cap(i*5.5,100+s*2.75,z,-1,'blanco')
 if n==3:
  grupo(n,'Exploración','C143',ex=2)
  box(0,100,76,51,15,6,'inox',2);box(0,116,77,15,26,5,'inox');cyl(0,127,42,4,84)
  grupo(n,'Pasadores de exploración','M74','','sense',1)
  for x,u in grid(100):
   pin(x,u,65,1.1,24);pin(x,u,79,1.85,10,'oscuro');pin(x,u,85,1,3,'bronce')
 if n in [10,11,12]:
  pg={10:'C113',11:'C113',12:'C119'}[n]
  if n in [10,11]:
   # C113. Montaje de dos filas. La cara alta de la placa se limita al
   # intradós del segmento (31.6 u), hasta medir el desfase mesa–torreta.
   fila=102.75 if n==10 else 97.25
   guia=30.9
   grupo(n,'Placa guía de expulsión','C113','8-104-238-009',ex=1)
   placa(redondo([(-26,fila-4,1.2),(26,fila-4,1.2),(26,fila+5,1.2),(-26,fila+5,1.2)]),
         [aro(i*5.5,fila,1.6) for i in range(-4,5)],guia-1.55,3.1,'inox')
   grupo(n,'Árboles de guía','C113','8-104-236-195','lift',-1)
   for i in range(-4,5):
    x=i*5.5
    lat(x,fila,0,[(0,-30),(1.18,-30),(1.18,20),(1.28,23),(1.28,26),(0,26)],'satin',24)
   grupo(n,'Bloque portacasquillos','C113','8-104-238-093','lift',-2)
   for z0 in [-22,-7]:
    placa(redondo([(-26,fila-4,1),(26,fila-4,1),(26,fila+8,1),(-26,fila+8,1)]),
          [aro(i*5.5,fila,2.23) for i in range(-4,5)],z0,3.4,'inox')
    for i in range(-4,5):cyl(i*5.5,fila,z0,2.2,7,'satin',20,1.23)
   box(0,fila+6,-14.5,51,3,18.5,'inox',.5)
   if n==10:
    grupo(n,'Pies de la guía','C113','8-104-307-160',ex=-1)
    for x in [-24,0,24]:
     lat(x,122.7,0,[(0,-12),(2,-12),(2,-6),(3.7,-6),(3.7,20),(2.45,22),(2.45,34),(0,34)],'inox',24)
   grupo(n,'Placa de soporte','C113','8-104-236-196',ex=-3)
   box(0,fila+14,-34,53,3.4,19,'inox',1.4)
   grupo(n,'Carril lineal','C113','8-108-149-512',ex=-2)
   box(0,fila+18,-40,5.5,4,47,'oscuro',.55)
   grupo(n,'Carro de guía','C113','8-108-149-511','lift',-2)
   box(0,fila+17,-27,10,7,12,'satin',.8)
   grupo(n,'Biela con cabezales articulados','C113',mov='lift',ex=-3)
   cyl(0,fila+10,-59,2.4,39,'inox',24)
   for z0 in [-79,-39]:cyl(0,fila+10,z0,4.5,4.2,'satin',24,1.65,'Y')
   # C159. Guía por formato. Se representa el perfil; confirmar formato montado.
   grupo(n,'Guía de cápsulas · formato CS 0','C159','8-104-236-530',ex=2)
   # Pletina con los nueve taladros y rampa hasta la canaleta (C159, M81).
   canto=fila+1.95
   placa([(-24.05,fila-4),(24.05,fila-4),(24.05,canto),(-24.05,canto)],
         [aro(i*5.5,fila,1.85) for i in range(-4,5)],(49.8+RAMPA)/2,RAMPA-49.8,'inox')
   q=[(-24.05,canto),(24.05,canto),(24.05,ALA-.05),(-24.05,ALA-.05)]
   loft(q,49.8,q,lambda x,y:RAMPA-(RAMPA-ENTRADA)*(y-canto)/(ALA-canto),'inox')
   grupo(n,'Desvío de cápsulas · formato CS 0','C159','8-104-236-540',ex=2)
   desvio(fila)
   # C115: equipo opcional, separado del básico en el visor.
   grupo(n,'Regleta de cilindros · variante individual','C115','8-104-236-329',mov='opcional',ex=-2)
   box(0,fila+10,-7,51,8,9,'mecanismo',1)
   for i in range(-4,5):cyl(i*5.5,fila+6,-7,2,12,'satin',24,0,'Y')
   grupo(n,'Sensores inductivos · variante individual','C115','8-109-516-270',mov='opcional',ex=-2)
   for i in range(-4,5):cyl(i*5.5,fila+12,-17,1.55,8,'oscuro',24,0,'Y')
   grupo(n,'Resorte de tracción · variante individual','C115','8-108-106-564',mov='opcional',ex=-3)
   for j in range(31):cyl(24,fila+9,-64+j*1.3,2.8,.55,'satin',16,2.2)
  else:
   grupo(n,'Accionamiento inferior',pg,'','lift',-2)
   cyl(0,100,-24,3.5,77);box(0,100,-65,12,16,11,'inox',1);cyl(0,100,-65,5,16,'bronce',20,2,'X')
   grupo(n,'Guía inferior',pg,'',ex=-1)
   box(0,107,-13,22,26,5,'inox');box(0,119,-30,22,5,36);cyl(0,100,-17,6,25,'oscuro',26,3.6)
   if n==12:
    grupo(12,'Portatoberas','C119','8-104-237-408','lift',-1);box(0,100,11,49,14,6,'inox',2)
    for s in [-1,1]:
     grupo(12,'Punzones de limpieza','C121','8-104-237-405' if s<0 else '8-104-237-406','lift',-1)
     for i in range(-4,5):pin(i*5.5,100+s*2.75,14,1,17.75 if s<0 else 19.5)
    grupo(12,'Aspiración de limpieza','M82',ex=2);box(0,100,59,50,13,8,'mecanismo',2);brida(0,100,65,7)
T=I
# C117. Una canaleta común con garganta y boca de salida. Las dos ramas
# reciben en torno al punto medio angular de 10 y 11.
T=station(10.5)
# El borde trasero sigue las dos alas de C117: una recta por estación, a ALA
# unidades del eje. Las dos aristas del fondo parten del vértice de la V.
VERT=ALA/cos(pi/12);PLIEGUE=(ENTRADA-35.2)/(174-VERT)
ESQ=(26*cos(pi/12)+ALA*sin(pi/12),ALA*cos(pi/12)-26*sin(pi/12))
def fondo(x,y):
 r=cos(pi/12)*y+sin(pi/12)*abs(x)-ALA
 return ENTRADA-max(PLIEGUE*(y-VERT),LADERA*r)
LADERA=(ENTRADA-35.2)/(cos(pi/12)*174+sin(pi/12)*13-ALA)
hueco=lambda x,y:13.2-5*min(1,max(0,(y-97)/77))
der=[ESQ,(13,174)];izq=[(-13,174),(-ESQ[0],ESQ[1])]
grupo(10,'Canaleta común en V','C117','8-104-307-122','salidaComun',2)
for q in [[(0,VERT),ESQ,(13,174)],[(0,VERT),(13,174),(-13,174)],[(0,VERT),(-13,174),(-ESQ[0],ESQ[1])],[(13,174),(9,187),(-9,187),(-13,174)]]:
 loft(q,lambda x,y:fondo(x,y)-1.7,q,fondo,'inox')
for lateral in [[ESQ,(13,174),(9,187)],[(-9,187),(-13,174),(-ESQ[0],ESQ[1])]]:
 pared(lateral,-1.3,lambda x,y:fondo(x,y)-1.7,lambda x,y:fondo(x,y)+hueco(x,y),'satin')
grupo(10,'Tapa ranurada de canaleta','C117','8-104-307-158','salidaComun',3)
# Dos alas con ranuras: marco cerrado y nervios que convergen en la garganta.
for s in [-1,1]:
 borde=lambda u,v:((1-v)*s*ESQ[0]*u+v*s*13*u,(1-v)*(VERT+(ESQ[1]-VERT)*u)+v*174)
 def paño(u0,u1,v0,v1):
  q=[borde(u0,v0),borde(u1,v0),borde(u1,v1),borde(u0,v1)]
  loft(q,lambda x,y:fondo(x,y)+hueco(x,y),q,lambda x,y:fondo(x,y)+hueco(x,y)+1,'satin')
 paño(0,1,0,.12);paño(0,1,.9,1);paño(0,.08,.12,.9);paño(.95,1,.12,.9)
 for k in range(1,9):paño(.08+k*.0967-.055,.08+k*.0967+.0,.12,.9)
grupo(10,'Barra de soporte de canaleta','C117','8-104-237-964','salidaComun',-1)
for s in [-1,1]:
 T=station(10.5)@rot(-s*pi/12);box(0,ALA+3,48.5,50,5,5,'inox',1.2)
T=station(10.5)
grupo(10,'Boca de salida de conformes','C117','8-104-307-196','salidaComun',2)
boca=[(-9,187),(9,187),(9,206),(-9,206)]
loft(boca,lambda x,y:fondo(x,y)-1.8,boca,fondo,'inox')
pared([boca[0],boca[3]],1.4,fondo,lambda x,y:fondo(x,y)+6,'satin')
pared([boca[2],boca[1]],1.4,fondo,lambda x,y:fondo(x,y)+6,'satin')
T=I
# Subconjuntos de detalle en el mismo sistema relativo
# Posición 7. Coordenadas obtenidas cruzando el detalle y la vista de la mesa de C105 y C103.
# Las láminas muestran el estribo arriba. SUBE lleva el conjunto fijo a su altura y REPOSO es la
# espera del estribo: su base pasa sobre el árbol del segmento inferior (cara en 31,3) y las puntas
# quedan bajo las cápsulas que llegan de la posición 6. Entre 17,6 y 18,9 cumple las dos cosas.
SUBE,REPOSO=22.7,18
T7=station(7)@tr(0,0,REPOSO);ALTO=station(7)@tr(0,0,SUBE)
T=T7@tr(0,100,0)@rot(pi)@tr(0,-100,0)
grupo(7,'Estribo de expulsión','C105','8-104-308-177','lift',-1)
# Aristas leídas en C105. El tope y el brazo quedan del lado contrario al pomo del embudo.
atras=[(-24.6,97.4),(-24.1,96.75),(-22.6,96.25),(-18,95.35),(16,95.3),(24.2,96.65)]
slab(redondo([(25.95,104.5,.25),(27.25,102.4),(27.25,96.8),*reversed(atras),(-24.6,104.5,.85)][::-1]),15.08,2.74,'mecanismo')
slab(redondo([(25.4,96.8),(27.6,96.8),(27.6,102.45,1.1),(25.4,102.45,.5)]),18.94,4.98,'mecanismo')
slab(redondo([(24.3,92.9),(27.6,92.9),(27.6,96.8),(25.4,96.8),(25.4,94.3,1),(24.3,94.3)]),20.28,2.3,'mecanismo')
for x,u in grid(100):cyl(x,u,18.845,.65,4.79,"satin",32)
T=T7
pie=redondo([(-27.9,105.6),(-24.3,105.9,.4),(-24.3,109.3),(-27.9,109.3)])
loft(pie,19,pie,24.4,'mecanismo')
borde=[(-24.59,106),(-24.27,106.42),(-24.31,119.06),(-24.28,121.89),(-23.47,126.08),(-22.04,130.02),(-21.93,142),(-23.3,144.37),(-27.3,144.4),(-29.38,142.1),(-29.28,129.86)]
abajo=borde+[(-29.1,126),(-28.2,121),(-27.9,118),(-27.9,105.84)]
arriba=borde+[(-26.72,124.4),(-25.7,120.17),(-25.55,118),(-25.63,105.84)]
EJE=(-25.62,133.99)
loft(abajo,24.4,arriba,29.78,'mecanismo')
for x,y,r in [(*EJE,1.86),(-25.75,141.66,1.4)]:cyl(x,y,29.79,r+.05,.06,'negro',32,r-.08)
T=ALTO
grupo(7,'Embudo de aspiración','C105','8-104-307-336',ex=2)
TAPA=lambda x,y:-.293*x-.490*y+99.12
BORDE=lambda x,y:TAPA(x,y)-.6
BAJO,PISO,REP0,REP1=-34.6,-8.72,24.3,31.4
# Cuerpo inferior con ranura para la corredera, taladro del pomo y paso de aspiración
cuerpo=redondo([(-12.1,127.75,.3),(25.8,127.75,.6),(25.8,175,.4),(-12.1,175,.4)]);HUECO=(-2.19,160.25);POMO=(18.6,152.75)
placa(cuerpo,[aro(*POMO,2.93),aro(*HUECO,7.35,40)],(PISO-31.85)/2,PISO+31.85,'inox')
for y0,y1 in [(127.75,145.34),(170.2,175)]:
 q=[(-12.1,y0),(25.8,y0),(25.8,y1),(-12.1,y1)];loft(q,BAJO,q,-31.85,'inox')
# Repisa de entrada. El arco es concéntrico con la torreta, radio 107,9 arriba y 108,9 abajo.
def repisa(r):
 x0,x1=-23.95,26.1;fila=[(x0+(x1-x0)*i/28) for i in range(29)]
 return [(x,sqrt(r*r-x*x)) for x in fila]+[(26.1,121.3),(15.4,127.75),(15.4,119.9),(14.7,116.5),(12.1,115),(-14.5,115),(-17.9,117.2),(-18.4,119.9),(-16.8,127.75),(-20.4,127.75)]
loft(repisa(108.9),REP0,repisa(107.9),REP1,'inox')
q=[(26.1,121.3),(26.1,127.75),(15.4,127.75)];loft(q,REP0,q,lambda x,y:min(REP1,BORDE(x,y)),'inox')
q=[(-20.4,127),(26.1,127),(26.1,128),(-20.4,128)];loft(q,REP0,q,REP0+1,'inox')
q=[(-12.1,127.75),(26.1,127.75),(26.1,128.7),(-12.1,128.7)];loft(q,PISO,q,REP0+.5,'inox')
# Conducto. Contorno de la tapa en la vista de la mesa; el interior oculto es una aproximación.
pared([(-24.1,106.9),(-21.9,111.2),(-16.6,143.65),(-14,149.64),(-14,157.4),(-11.7,169.4),(8,168.1),(4.3,143),(26,128.4),(26.1,105.7)][::-1],1.1,lambda x,y:min(REP1-.02,BORDE(x,y)-4),BORDE,'inox')
pared([(-12.1,128.6),(-12.1,169.4),(8,168.1),(4.3,143),(26,128.4)][::-1],1.1,PISO,lambda x,y:min(REP1,BORDE(x,y)),'inox')
q=[(-20.4,127.75),(-12.1,127.75),(-12.1,169.4),(-14,157.4),(-14,149.64),(-16.6,143.65)];fondo_=lambda x,y:min(REP0,BORDE(x,y)-3)
loft(q,fondo_,q,lambda x,y:fondo_(x,y)+1,'inox')
grupo(7,'Cubierta del embudo','C105','8-104-307-135',ex=3)
q=[(-25.03,105.2),(-17.13,143.65),(-14.2,149.64),(-14.2,157.4),(-11.94,169.6),(8.2,168.3),(4.4,142.9),(25.95,128.4),(26.2,105.2)]
loft(q,BORDE,q,TAPA,'satin')
loft([(-25.03,105.2),(16.2,105.2),(16.2,105.8),(-25.03,105.8)],41.9,[(-25.03,105.2),(16.2,105.2),(16.2,105.8),(-25.03,105.8)],lambda x,y:TAPA(x,y)-.1,'satin')
NORMAL=Vector((.293,.490,1)).normalized().to_track_quat('Z','Y').to_matrix().to_4x4()
grupo(7,'Pernos con resalto','C105','8-104-308-204',ex=2)
for x,y in [(-9.6,167.2),(22.55,119.9)]:
 T=ALTO@tr(x,y,TAPA(x,y))@NORMAL;cyl(0,0,-1.5,.95,4.4,'satin',24);cyl(0,0,.95,1.7,.45,'satin',28)
T=ALTO
grupo(7,'Perno de apriete','C105','8-104-307-136',ex=4)
cyl(*POMO,-21.1,2.75,24.5,'inox',36);cyl(*POMO,-4.9,3.86,7.9,'inox',40)
lob=[(POMO[0]+(8.3+.6*cos(7*tau*j/84))*cos(tau*j/84),POMO[1]+(8.3+.6*cos(7*tau*j/84))*sin(tau*j/84)) for j in range(84)]
loft(lob,-1,lob,.4,'inox');cyl(*POMO,.5,8.94,.3,'inox',56)
grupo(7,'Tornillo prisionero','C105','8-108-130-637',ex=-1);cyl(*POMO,-37,1.49,11.3,'inox',28)
grupo(7,'Corredera de rechazo','C105','8-104-307-333',ex=-1)
COR=(7.6,160.6);r=3.11
ran=[(11+r*cos(pi/2+pi*j/16),-7.9+r*sin(pi/2+pi*j/16)) for j in range(17)]+[(21.46+r*cos(-pi/2+pi*j/16),-7.9+r*sin(-pi/2+pi*j/16)) for j in range(17)]
asa=redondo([(31.4,-11.4,1.3),(34.2,-11.4,1.3),(34.2,4,1.3),(31.4,4,1.3)])
mov_=lambda l:[(x+COR[0],y+COR[1]) for x,y in l]
placa(mov_([(-23.3,-14.07),(-21.15,-16.23),(32.94,-16.37),(37.05,-11.58),(37.15,4.16),(32.78,8.6),(-21.34,8.4),(-23.33,6.43)]),[mov_(aro(0,0,7.35,40)),mov_(ran),mov_(asa)],-33.3,3,'inox')
for i in range(31):box(COR[0]+19.6+i*.3667,COR[1]-1.7,-31.79,.09,1.6 if i%10==0 else 1.1 if i%5==0 else .75,.03,'negro')
grupo(7,'Pasadores cilíndricos 6×24','C105','8-108-137-144',ex=-1)
# Solo se ve el delantero. El otro se dibuja en la esquina opuesta y su posición es estimada.
for x,y in [(22.4,132),(-9.2,170)]:cyl(x,y,-36.9,1.1,8.8,'satin',24)
# Biela, pinza y tornillos, en la pose inferior
T=T7
grupo(7,'Biela con alojamiento','C103','8-104-234-006','lift',-2)
placa(redondo([(-28.95,130.4,.8),(-22.35,130.4,.8),(-22.35,143.6,.8),(-28.95,143.6,.8)]),[aro(*EJE,1.86),aro(-25.75,141.66,1.4)],18.8,5.8,'inox')
cyl(*EJE,-39.8,3.667,111.8,'inox',40);cyl(*EJE,-97.6,3.3,3.8,'inox',40)
grupo(7,'Tornillo calibrado','C103','8-104-234-005','lift',-1)
cyl(*EJE,30.1,3.35,.7,'satin',36);cyl(*EJE,31.2,2.75,1.6,'satin',6);cyl(*EJE,25.8,1.86,8,'satin',28);cyl(*EJE,21.2,1.35,1.3,'satin',24);cyl(*EJE,19.1,1.86,3,'satin',28)
grupo(7,'Arandela de ajuste','C103','8-104-234-012','lift',-1);cyl(*EJE,22.35,3.72,1.26,'satin',36,1.9)
grupo(7,'Arandela de formato 3/0/00/000','C103','8-104-234-011','lift',-1);cyl(*EJE,23.43,3.72,.86,'satin',36,1.9)
T=ALTO
grupo(7,'Anillo rascador','C103','8-104-234-336',ex=-1)
lat(*EJE,-27.6,[(3.7,0),(5.54,0),(5.54,.8),(5.25,1),(5,2.6),(4.4,3.3),(3.7,3.3)],'oscuro',40)
grupo(7,'Casquillos de bolas','C103','8-108-136-624',ex=-2)
for z in [-33.1,-52.4]:cyl(*EJE,z,5.13,11,'inox',40,3.7)
RUMBO=-13.6*pi/180;PZ=tr(*EJE,0)@rot(RUMBO)
T=T7@PZ
grupo(7,'Pinza de accionamiento','C103','8-104-234-008','lift',-2)
arco=[(3.72*cos(.4+(tau-.8)*j/30),3.72*sin(.4+(tau-.8)*j/30)) for j in range(31)]
placa([(-5.4,-2.4),(-2.5,-5.45),(29.4,-5.45),(29.4,5.45),(-5.3,5.45)],[arco+[(15.6,-1.45),(16.7,-.9),(17.1,0),(16.7,.9),(15.6,1.45)]],-83.6,7.4,'inox')
cyl(5.4,.3,-83.6,1.5,11.4,'satin',24,0,'Y');cyl(5.4,6.6,-83.6,3,2.3,'satin',6,0,'Y')
grupo(7,'Rodamiento 6001-2RS','C103','8-105-054-040','lift',-2)
cyl(31.4,0,-83.6,5.13,2.93,'satin',40,2.2,'X')
grupo(7,'Tornillo de ajuste del rodamiento','C103','8-108-110-287','lift',-2)
cyl(30.4,0,-83.6,2.18,8,'satin',28,0,'X');cyl(35.8,0,-83.6,3.9,2.7,'satin',6,0,'X')
for x in [29.2,29.6,33.2]:cyl(x,0,-83.6,3.2,.35,'inox',32,2.2,'X')
T=ALTO@PZ
grupo(7,'Escuadra de guía','C103','8-104-234-112',ex=-1)
A0,Z0=30.43,-57.1
def ranurada(x0,x1,y0,y1,z0,z1):
 # Placa vertical con ranura abierta por arriba. Contorno en (y, z).
 c=(y0+y1)/2;R_=5.05;fondo=z0+7
 q=[(y0,z0),(y1,z0),(y1,z1),(c+R_,z1),(c+R_,fondo)]+[(c+R_*cos(-pi*j/20),fondo+R_*sin(-pi*j/20)) for j in range(1,20)]+[(c-R_,fondo),(c-R_,z1),(y0,z1)]
 k=len(q);f=tapas([q]);mesh([(x,y,z) for x in [x0,x1] for y,z in q],[t[::-1] for t in f]+[tuple(i+k for i in t) for t in f]+[(j,(j+1)%k,(j+1)%k+k,j+k) for j in range(k)],'inox')
ranurada(A0,A0+1.9,-9.65,8.7,Z0-36.9,Z0-1.9)
placa([(A0,-9.65),(A0+18.5,-9.65),(A0+18.5,8.3),(A0,8.3),(A0,4.2),(A0+6.3,4.2),(A0+6.3,-5.7),(A0,-5.7)],[aro(A0+13,-7.07,1.25),aro(A0+13,5.22,1.25)],Z0-.95,1.9,'inox')
grupo(7,'Tornillos M6×16','C103','8-105-050-901',ex=-2)
for y in [-7.07,5.22]:cyl(A0+13,y,Z0-.4,1.05,7.5,'satin',20);cyl(A0+13,y,Z0-4.8,1.9,1.5,'satin',6);cyl(A0+13,y,Z0-2.2,2,.5,'inox',28,1.1)
T=ALTO
grupo(7,'Conducto de aspiración','C103','8-108-160-149',ex=-1)
cyl(*HUECO,-52.8,11.04,.6,'inox',56,7);cyl(*HUECO,-61,10.7,15.9,'inox',56,7)
d=Vector((cos(RUMBO),sin(RUMBO),0));o=Vector((*HUECO,0));R_=45;z0=-226
eje_=[o+Vector((0,0,-69)),o+Vector((0,0,z0+R_))]+[o+d*(R_-R_*cos(j*pi/28))+Vector((0,0,z0+R_-R_*sin(j*pi/28))) for j in range(1,15)]+[o+d*88+Vector((0,0,z0))]
g0=eje_[-1]
for j in range(1,9):
 a=j*pi/36;v=d*cos(a)+Vector((d.y,-d.x,0))*sin(a);g0=g0+v*4.5;eje_.append(g0.copy())
tubo(eje_,8.31,7.05,'inox')
# Posición 9. C107 comparte cámara y mesa con C94. C109 tiene cámara propia y se ata al poste por la cara y=119,7.
# C107 dibuja la placa de cierre a z=22,8. Aquí se guarda abajo, BAJA por debajo de esa pose.
BAJA9=18.7
T9=station(9);T=T9@tr(0,0,-BAJA9)
grupo(9,'Placa de cierre con árbol','C107','8-104-234-136','lift',-1)
EJ9=(0,110.1)
placa([(-24.6,103.8),(-24.6,94.4),(24.6,94.4),(24.6,103.8)],[aro(x,u,1.72) for x,u in grid(100)]+[aro(-8.1,100,1.3)],20.63,4.34,'mecanismo')
q=[(-24.6,103.8),(24.6,103.8),(23.3,105.3),(11.05,119.56),(-11.05,119.56),(-23.3,105.3)];slab(q[::-1],23.7,10.4,'mecanismo')
for e in [-1,1]:
 q=[(-11.05*e,119.56),(-9.3*e,119.56),(-9.3*e,118.6),(-11.05*e,114),(-15.2*e,109.1),(-19.3*e,106.6),(-22.3*e,105.9)];loft(q,28.9,q,44.4,'mecanismo')
cyl(*EJ9,-37.8,4.56,112.6,'inox',40)
grupo(9,'Tornillo regulador de cierre','C107','8-104-234-103','lift',1)
for z,h_ in [(29.6,1.4),(30.8,.8)]:cyl(*EJ9,z,4.25,h_,'satin',36,2.2)
cyl(*EJ9,32.2,3.3,1.2,'satin',32);cyl(*EJ9,33.9,2.7,2.2,'satin',6)
grupo(9,'Pieza de apriete','C107','8-104-234-113','lift',-2)
placa([(-16.6,143.6),(-28.2,134.6),(-5,104.3),(-2.3,103.6),(2.9,99.5),(6.1,102.2),(12.1,106.3)],[aro(*EJ9,4.6,32)],-59.2,7.2,'inox')
grupo(9,'Pieza de unión','C107','8-104-234-101','lift',-2)
placa([(2.3,121),(11.1,109.4),(2.7,103.1),(-3.5,104),(-9.8,112.1)],[aro(*EJ9,4.6,32)],-94.2,41,'inox')
# Rodamiento en la cara extrema de la pieza de apriete. Corre por la ranura de la escuadra.
d9=Vector((-29.1,34.8,0)).normalized();T=T9@tr(-22.4,139.1,-BAJA9-59.2)@d9.to_track_quat('X','Z').to_matrix().to_4x4()
grupo(9,'Rodamiento 6001-2RS','C107','8-105-054-040','lift',-2);cyl(2,0,0,5.13,2.93,'satin',40,2.2,'X')
grupo(9,'Tornillo de ajuste del rodamiento','C107','8-108-110-287','lift',-2)
cyl(1.6,0,0,2.18,7,'satin',28,0,'X');cyl(6.4,0,0,3.9,2.7,'satin',6,0,'X')
T=T9
grupo(9,'Guía de cierre bajo la mesa','C107','8-104-234-138',ex=-1)
curva=[(-23.4,125.5),(-21.6,125),(-19.9,124),(-18.7,122.7)]
placa([(5.3,154.3),(-26.9,159.7),(-41.1,148.75),*curva,(0,98.4),(29.2,120.8)][::-1],[aro(*EJ9,6.45,40),aro(0,140.7,7.3,40),aro(-6.8,118.8,1.8),aro(-25.65,153.7,1.4),aro(-35.5,146.1,1.4)],-41.15,12.9,'inox')
grupo(9,'Casquillos de bolas de cierre','C107','8-108-136-625',ex=1);cyl(*EJ9,-20,6.42,29.4,'inox',44,4.6)
grupo(9,'Anillo rascador de cierre','C107','8-104-234-110',ex=2)
lat(*EJ9,-3.6,[(4.6,0),(6.6,0),(6.6,.9),(6.2,1.2),(6,2.8),(5.3,3.6),(4.6,3.6)],'oscuro',44)
grupo(9,'Escuadra de guía de cierre','C107','8-104-234-112',ex=-2)
placa([(-27.1,159.8),(-41.5,148.8),(-30.2,134.1),(-26.9,136.7),(-30.8,141.6),(-22.6,147.7),(-18.7,142.9),(-15.5,145.3)],[aro(-25.65,153.7,1.4),aro(-35.5,146.1,1.4)],-48.6,1.9,'inox')
# Ala vertical con ranura. (s, z) sobre la recta C-D de la planta, espesor hacia la pieza de apriete.
C9,D9=Vector((-32.1,136.7)),Vector((-18.5,147));lar=(D9-C9).length;w=(D9-C9)/lar;nn=Vector((w.y,-w.x));nn=nn if nn.y<0 else -nn
R_=5.2;c_=lar*.46;zb=-84.1;fo=zb+7
q=[(0,zb),(lar,zb),(lar,-49.5),(c_+R_,-49.5),(c_+R_,fo)]+[(c_+R_*cos(-pi*j/20),fo+R_*sin(-pi*j/20)) for j in range(1,20)]+[(c_-R_,fo),(c_-R_,-49.5),(0,-49.5)]
k_=len(q);f_=tapas([q]);b_=[C9+w*a_ for a_,_ in q];mesh([(p.x,p.y,z) for p,(_,z) in zip(b_,q)]+[(p.x+nn.x*3.1,p.y+nn.y*3.1,z) for p,(_,z) in zip(b_,q)],[t[::-1] for t in f_]+[tuple(i+k_ for i in t) for t in f_]+[(j,(j+1)%k_,(j+1)%k_+k_,j+k_) for j in range(k_)],'inox')
grupo(9,'Tornillos M6×50','C107','8-108-190-095',ex=-3)
for x,y in [(-25.65,153.7),(-35.5,146.1)]:cyl(x,y,-42,1.1,18.3,'satin',20);cyl(x,y,-52,1.9,1.5,'satin',6)
grupo(9,'Poste de cierre','C107','8-104-307-138',ex=1)
# El frente lleva una guía de 16 u y un vaciado para la pinza del cabezal. La forma del vaciado no se ve en la lámina.
fr=[(-11.2,119.7),(-8.1,119.7),(-8.1,121.7),(-1.6,121.7),(-1.6,134),(8.1,134),(8.1,121.7),(8.1,119.7),(11.2,119.7),(11.2,152.5),(-11.2,152.5)]
slab(fr,37.2,98.2,'inox');slab([(-11.2,119.7),(-8.1,119.7),(-8.1,121.7),(8.1,121.7),(8.1,119.7),(11.2,119.7),(11.2,152.5),(-11.2,152.5)],90.55,8.5,'inox')
for x,r_ in [(5.6,3.1),(-4.4,2.4)]:cyl(x,128,94.83,r_,.06,'negro',36,r_-.12)
for z0 in [21.4,63.6]:
 for i in range(31):cyl(-11.22,119.7+(1.6 if i%10==0 else 1)/2,z0+i*.367,.05,1.6 if i%10==0 else 1,'negro',4,0,'Y')
grupo(9,'Perno de apriete del poste','C107','8-104-307-337',ex=3);cyl(-4.4,128,95.4,3.2,1.1,'satin',36);cyl(-4.4,128,97.3,2.6,2.7,'satin',6)
grupo(9,'Tornillo de fijación M8','C107','8-104-307-469',ex=1)
cyl(0,156.4,54.8,2.4,7.6,'satin',28,0,'Y');lob=[((4.1+.9*abs(cos(tau*j/60)))*cos(tau*j/60)*.55,(5.9+.5*abs(sin(tau*j/60)))*sin(tau*j/60)) for j in range(60)]
T=T9@tr(0,161.8,54.8)@Matrix.Rotation(pi/2,4,'X');slab(lob,0,3.4,'oscuro');T=T9
grupo(9,'Tubo de aspiración D38','C107','8-108-160-149',ex=-2)
lat(0,140.7,-47.6,[(8.6,0),(8.6,-9),(7.1,-9),(7.1,0)],'inox',48)
def suave(p,n=8):
 v=[Vector(q) for q in p];v=[v[0]*2-v[1]]+v+[v[-1]*2-v[-2]];o=[]
 for i in range(1,len(v)-2):
  for j in range(n):
   t=j/n;o.append(.5*((2*v[i])+(v[i+1]-v[i-1])*t+(2*v[i-1]-5*v[i]+4*v[i+1]-v[i+2])*t*t+(3*v[i]-v[i-1]-3*v[i+1]+v[i+2])*t**3))
 return o+[v[-2]]
tubo(suave([(0,140.7,-56),(0,141.4,-85),(0,142.8,-120),(0,146,-155),(0,149,-188),(0,147.4,-222),(0,145.5,-265)]),8.2,7.1,'inox')
tubo(suave([(0,141,-216),(0,130,-211),(0,116,-206)]),8,7,'inox')
grupo(9,'Presostato diferencial','C107','8-108-168-189',ex=-3)
T=T9@tr(-35,124.4,-99)@rot(pi/4);box(0,0,0,25,25,16.1,'satin',1)
T=T9@tr(0,0,0)
tubo(suave([(-25.7,128.5,-41.7),(-28,104.1,-50.8),(-30,88.5,-57.7),(-32,80.3,-67.1),(-34,84,-76.6),(-35,95.3,-81.2),(-35,107.4,-85.3)]),.9,.55,'inox',16)
# Empujadores. C111 da la forma, con el pasador a otra escala, y la cota de 3,9 mm del extremo.
T=T9@tr(0,0,-BAJA9)
grupo(9,'Dispositivo portaempujador','C111','8-104-234-133','lift',1)
placa([(-24.3,95),(24.3,95),(24.3,105),(-24.3,105)],[aro(x,u,1.68) for x,u in grid(100)],26.25,6.9,'inox')
grupo(9,'Empujadores de cierre','C111','8-104-227-073','lift',2)
for x,u in grid(100):lat(x,u,18.5,[(0,0),(1.6,0),(1.6,5.5),(1.35,5.7),(1.35,6.3),(1.6,6.5),(1.6,10.9),(.72,12.4),(.72,23.4),(0,23.4)],'satin',20)
# Cabezal de sensores, C109. ALZA es el reglaje sobre el cero de la escala del poste.
ALZA=2.4;Z9=93.4+ALZA
T=T9
grupo(9,'Contrasoporte de cierre','C109','8-104-307-141','',2)
ext9=[(-25.55,95.8),(25.55,95.8),(25.55,119.7),(-25.55,119.7)]
u9=[(-25.55,95.8),(-22.5,95.8),(-22.5,113),(22.5,113),(22.5,95.8),(25.55,95.8),(25.55,119.7),(-25.55,119.7)]
placa(ext9,[aro(.5,110.5,3.7,40)],Z9-1.5,3,'inox');slab(u9,Z9-18.75,31.5,'inox')
placa(ext9,[aro(x,u,1.5) for x,u in grid(100)],Z9-36,3,'inox')
q=[(-7.9,119.7),(7.9,119.7),(7.9,121.6),(-7.9,121.6)];loft(q,Z9-37.5,q,Z9,'inox')
placa([(-1.1,121.6),(8,121.6),(8,133.2),(-1.1,133.2)],[aro(4.8,128.9,1.95)],Z9-22.3,10.3,'inox')
for i in range(11):cyl(-9.4,119.72,Z9-29.8+i*.61,.05,2.4,'negro',4,0,'X')
grupo(9,'Tapa del cabezal de sensores','C109','8-104-307-140','',3);box(0,94.75,Z9-17.8,51.1,2.1,38,'inox',0)
grupo(9,'Placa guía de palpadores','C109','8-104-307-139','',1)
placa([(-25,94.6),(25,94.6),(25,102.6),(22,106.3),(-25,106.3)],[aro(x,u,1.45) for x,u in grid(100)],Z9-40.15,5.3,'inox')
grupo(9,'Palpadores de cierre','C109','8-104-307-339','sense',1)
for x,u in grid(100):cyl(x,u,Z9-40.4,.72,7.6,'satin',18);cyl(x,u,Z9-36.4,1.35,.7,'satin',18)
grupo(9,'Sensores de cierre','C109','8-108-167-613','',2)
for x,u in grid(100):cyl(x,u,Z9-29,.9,9,'satin',16);cyl(x,u,Z9-28.5,1.35,1,'satin',6);lat(x,u,Z9-24.5,[(0,0),(1.3,0),(1.3,6),(.6,13),(.6,16),(0,16)],'oscuro',16)
grupo(9,'Tornillo de reglaje del cabezal','C109','8-104-307-338','',4)
cyl(4.8,128.9,Z9-24,1.9,14,'satin',28);cyl(4.8,128.9,Z9-2.2,2.95,29.8,'satin',36);cyl(4.8,128.9,Z9-6.2,3.35,6,'inox',36)
lob=[(4.8+(5.3+.25*cos(8*tau*j/96))*cos(tau*j/96),128.9+(5.3+.25*cos(8*tau*j/96))*sin(tau*j/96)) for j in range(96)];slab(lob,Z9+12.5,5.4,'oscuro')
grupo(9,'Mando de apriete del cabezal','C109','8-108-114-175','',2)
cyl(1,145,Z9-24.9,1.45,24,'satin',24,0,'Y');cyl(1,155.5,Z9-24.9,7.3,1.5,'inox',48,1.5,'Y')
T=T9@tr(1,163,Z9-24.9)@Matrix.Rotation(pi/2,4,'X');lob=[((7.6+1.1*cos(7*tau*j/112))*cos(tau*j/112),(7.6+1.1*cos(7*tau*j/112))*sin(tau*j/112)) for j in range(112)];slab(lob,0,5,'oscuro');cyl(0,0,4.5,3.7,5,'oscuro',32);T=T9
grupo(9,'Manguera de cables del cabezal','C109','8-108-002-471','',1)
z_=Z9-13.2;tubo([(18.6,119.7,z_),(18.6,123.5,z_)]+[(18.6,126.7+16.2*math.sin(a*pi/24),z_-16.2+16.2*cos(a*pi/24)) for a in range(13)]+[(18.6,142.9,z_-70.5)],3.87,3.1,'oscuro')
T=station(12)
grupo(12,'Bloque de limpieza inferior','C123','8-104-307-161',ex=-2)
box(0,100,-6,51,15,8,'inox',1)
grupo(12,'Bloque de limpieza superior','C123','8-104-237-404',ex=2)
box(0,100,70,51,15,6,'inox',1)
# Posición 5. C79, C80, C92, C94, C96, C191 y C42 comparten cámara y escala conocida.
# Eje del disco a R5 y centro de cada grupo de 18 punzones a RG. R5-RG es el radio del segmento inferior.
# CARRERA separa la pose dibujada, con los punzones dentro del disco, de la pose de reposo elegida.
RG=62.35;R5=120.16+RG;CARRERA=13;DES=2.62
EJE5=station(5)@tr(0,R5,0);PR=EJE5@tr(0,0,CARRERA)
def grupo5(j,z=0):return station(5)@tr(0,R5,z)@rot(j*pi/3)@tr(0,-RG,0)
def plano(X,Y):return (-.8660254*X-.5*Y,.5*X-.8660254*Y)
def polar(r,a):return (r*cos(a),r*sin(a))
def girar(l,j):c,q=cos(j*pi/3),sin(j*pi/3);return [(x*c-y*q,x*q+y*c) for x,y in l]
TODOS=[girar([(x,y-RG)],j)[0] for j in range(6) for x,y in grid()]
T=EJE5
grupo(5,'Disco dosificador','M76',mov='disk',ex=1)
placa(aro(0,0,75.5,120),[aro(0,0,30,72)]+[aro(x,y,1.62,18) for x,y in TODOS],50.9,10,'inox')
grupo(5,'Anillo de polvo','C79','8-104-235-906',ex=1);cyl(0,0,71.3,75.5,29.8,'mecanismo',120,73.4)
grupo(5,'Producto en anillo','M76',ex=1);cyl(0,0,57.6,73,3,'polvo',100,34)
# Correderas de cierre. Cada una se guía en la brida y gira con el disco.
grupo(5,'Brida de seis correderas','C191','8-109-608-203',mov='disk',ex=-2)
cyl(0,0,42.6,45.4,6.4,'inox',96,25.4);cyl(0,0,45.2,26.6,5,'inox',72,24.9);cyl(0,0,50.8,25.5,7.4,'inox',72,24.9);cyl(0,0,17,24.2,45.6,'inox',72,17)
for q in range(3):x,y=polar(20.4,q*tau/3+pi/2);cyl(x,y,16,1.83,40,'satin',20);cyl(x,y,38,3.1,4,'satin',24)
grupo(5,'Anillo de cubierta','C191','8-104-242-253',mov='disk',ex=-1);cyl(0,0,46.2,36.1,.9,'satin',96,27)
grupo(5,'Anillo de junta','C191','8-104-242-257',mov='disk',ex=-3);cyl(0,0,36.6,52.3,5,'mecanismo',96,40.8)
for q in range(6):
 T=grupo5(q);mv='gates' if q else 'gate0'
 grupo(5,'Correderas' if q else 'Corredera de traspaso','C191','8-104-307-911',mv,-1)
 g_=-DES;y_=lambda r:RG-r
 arco=[(75.45*sin(a),y_(75.45*cos(a))) for a in [(-29.3+58.6*k/24)*pi/180 for k in range(25)]]
 e=[(x,y) for x,y in arco+[(29.2,y_(52.7)),(21,y_(48.6)),(-21,y_(48.6)),(-29.2,y_(52.7))]]
 placa(e,[aro(x,y+g_,1.5,18) for x,y in grid()],45.5,.75,'satin')
 grupo(5,'Soporte de corredera','C191','8-104-235-368',mv,-2)
 for x in [-7.2,7.2]:cyl(x,y_(47),42,1.85,11,'satin',20,0,'Y')
 box(0,y_(50.5),42.4,27,3.6,5.2,'mecanismo',.5)
 for x in [-11.5,11.5]:cyl(x,y_(51),46.6,1.9,1.5,'satin',6)
T=EJE5
# Placa superior fija. Tiene cinco grupos de taladros y una abertura en el punto de traspaso.
grupo(5,'Cubierta del disco dosificador','C80','8-104-308-377',ex=2)
COL=110.7;a=math.acos((82-25.6)/COL)
borde=[polar(82,q) for q in [a+(pi-2*a)*k/30 for k in range(31)]]+[(-COL+25.6*cos(q),25.6*sin(q)) for q in [pi-a+2*a*k/24 for k in range(25)]]
borde+=[(-x,-y) for x,y in borde]
px=lambda l:[plano((x-1267)/4.263,(636-y)/2.461) for x,y in l]
ranura=px([(1018,535),(1032,551),(1115,530),(1220,640),(1240,665),(1325,648),(1310,625),(1285,610),(1187,510),(1255,482),(1240,460),(1190,466),(1135,481),(1080,502),(1040,520)])
ventana=redondo([(*q,1.6) for q in px([(1060,560),(1130,555),(1190,622),(1190,662),(1096,692),(1060,684)])])
TUBO=(-38.3,-.4);SONDA=plano(2.8,-41.9)
placa(borde,[aro(x,y,2.35,18) for x,y in TODOS[18:]]+[aro(-COL,0,15,40),aro(COL,0,15,40),aro(*TUBO,15.7,40),aro(*SONDA,10.2,32),ranura,ventana],87.75,3.1,'inox')
grupo(5,'Anillo base','C79','8-104-322-108',ex=-2);cyl(0,0,14,51,31,'inox',96,47);cyl(0,0,11,40.5,34,'inox',96,37.9)
grupo(5,'Chapas de protección','C80','8-104-308-375',ex=-1);cyl(0,0,24.8,77.3,45.6,'satin',120,76.8)
# Guía de punzones, sobre las dos columnas
T=PR
grupo(5,'Guía de punzones','C92','8-104-308-421','press',2)
v=[]
for q in range(6):
 g0=pi/2+q*pi/3
 for n0,a0,n1,a1 in [(77,g0-pi/3,81.1,g0-pi/6),(81.1,g0-pi/6,77,g0)]:
  d=cos(a0)*sin(a1)-sin(a0)*cos(a1);v.append(((n0*sin(a1)-n1*sin(a0))/d,(n1*cos(a0)-n0*cos(a1))/d))
def brazo(s):
 # Brazo con alojamiento abierto para la columna, en el lado de la torreta.
 q=[(-79,21.3,3),(-133.7,21.9),(-133.7,-7.6),(-122.5,-7.6)]
 q+=[(-COL+11.2*cos(k),11.2*sin(k)) for k in [pi+.72-(pi+1.44)*k/20 for k in range(21)]]
 q+=[(-98.5,-7.6),(-98.5,-20.9,2),(-79,-21,3)]
 q=[(s*z[0],*z[1:]) for z in q];return q if s>0 else q[::-1]
ext=[];pts=sorted(v,key=lambda z:math.atan2(z[1],z[0]))
for x,y in pts:
 ext.append((x,y))
# Los brazos entran por las dos caras de esquina situadas en ±x.
def unir(ext):
 der=[z for z in ext if z[0]>70];izq=[z for z in ext if z[0]<-70];sal=[]
 for k,z in enumerate(ext):
  if z in der:
   if z[1]<0:sal+=[(z[0],z[1])]+[q for q in brazo(-1)]
   else:sal.append(z)
  elif z in izq:
   if z[1]>0:sal+=[(z[0],z[1])]+[q for q in brazo(1)]
   else:sal.append(z)
  else:sal.append(z)
 return sal
ext=redondo(unir(ext))
hexa=redondo([(*polar(51.1/cos(pi/6),q*pi/3),7.5) for q in range(6)],8)
placa(ext,[hexa]+[aro(x,y,2.35,18) for x,y in TODOS]+[aro(*polar(71,q*pi/3),2.95,24) for q in range(6)],106.15,25.7,'inox')
for q in range(6):
 for d in [-1,1]:x,y=polar(79.8,q*pi/3+d*.089);cyl(x,y,119.6,1,1.4,'satin',16)
grupo(5,'Tapas de columna','C92','8-104-235-283','press',2)
for q in [-1,1]:
 box(q*115,-10.7,106.15,37,6,25.7,'mecanismo',.4);cyl(q*127,-15,106.15,3,4,'satin',24,0,'Y')
grupo(5,'Columnas','C191','','press',1)
for q in [-1,1]:cyl(q*COL,0,-13,10.9,276,'satin',48)
# Seis grupos de punzones con campana. El grupo 0 pasa la dosis a la cápsula.
def punzon(x,y,z,m='inox'):
 lat(x,y,z,[(0,0),(1.13,0),(1.13,10.7),(1.81,13.7),(1.81,75),(1.13,75.2),(1.13,82.8),(1.81,82.9),(1.81,85.2),(0,85.2)],m,16)
for q in range(6):
 T=grupo5(q,CARRERA);nom='Compresión %d'%q if q else 'Traspaso';pg='C96' if q else 'C94';pie=51.8 if q else 45.2
 grupo(5,nom,'C186','8-104-233-801','press',2)
 for x,y in grid():punzon(x,y,pie)
 grupo(5,'Campana de compresión %d'%q if q else 'Campana de traspaso',pg,'8-104-233-607' if q else '8-104-233-610','press',3)
 # Ranura de los pernos de bloqueo en los dos extremos
 e=[(-29.4,11.5)];cx,cy=-35.5,.85;u=Vector((-11,-19)).normalized()
 for k in range(13):
  w=-pi*k/12;d=-u;e.append((cx+3.2*(d.x*cos(-w)-d.y*sin(-w)),cy+3.2*(d.x*sin(-w)+d.y*cos(-w))))
 e+=[(-40.4,-7.5),(-29,-14.3)];der=[(-x,y) for x,y in e[::-1]]
 cav=[(-26.5,-10.4),(26.5,-10.4),(26.5,8),(-26.5,8)]
 if q:
  # Ventana abierta por abajo en la cara exterior
  h=[(-12.9,-14.3),(-12.9,-10.4),(-26.5,-10.4),(-26.5,8),(26.5,8),(26.5,-10.4),(12.8,-10.4),(12.8,-14.3)]
  placa(e+h+der,[],139.55,40.7,'inox');placa(e+der,[aro(2,-3,3.45,28)],162.15,4.5,'inox')
 else:
  placa(e+der,[cav],139.2,40,'inox');placa(e+der,[],161.8,5.2,'inox')
 grupo(5,'Perno de bloqueo %d'%q,pg,'8-104-233-665','press',4)
 cyl(cx,cy,140,2.95,57,'satin',28);lat(cx,cy,165.3,[(0,0),(9.1,0),(9.1,.7),(5,3.4),(3.7,4),(3.7,11),(0,11)],'inox',40)
 # Las manijas aparecen con la misma orientación en C94 y C96
 o=Vector(girar([(0,0)],0)[0]+(173.8,));o.x,o.y=cx,cy
 for w,z in [(-pi/4,0),(3*pi/4,.89)]:
  h=girar([plano(cos(w),sin(w))],-q)[0];d=Vector((*h,z)).normalized();tubo([o+d*3,o+d*17.5],1.9,.01,'satin',18)
 grupo(5,'Peine de alojamiento %d'%q,pg,'8-104-233-609','press',2)
 z=pie+81.2;pe=[(-26,7),(26,7),(26,-3),(23.9,-5.6)]
 for k in range(4,-5,-1):pe+=[(k*5.5+1.4,-5.6),(k*5.5+1.4,3)]+[(k*5.5+1.4*cos(w),3+1.4*sin(w)) for w in [pi*m/8 for m in range(1,8)]]+[(k*5.5-1.4,3),(k*5.5-1.4,-5.6)]
 pe+=[(-26,-3)];placa(pe,[],z,2,'satin')
 if q:
  grupo(5,'Portapunzones con resortes %d'%q,'C96','8-104-233-608','press',2)
  placa([(-25,-9.5),(-12.5,-9.5),(-12.5,-14),(12.4,-14),(12.4,-9.5),(25,-9.5),(25,7.4),(-25,7.4)],[aro(x,y,2,16) for x,y in grid()],143.8,13.4,'mecanismo')
  placa([(-25,-9.5),(25,-9.5),(25,7.4),(-25,7.4)],[aro(x,y,2,16) for x,y in grid()],129,6,'mecanismo')
  grupo(5,'Mirilla %d'%q,'C96','8-104-233-680','press',4)
  loft([(-18.5,-14.35),(15.8,-14.35),(15.8,-16.05),(-18.5,-16.05)],140.2,[(-18.5,-14.35),(15.8,-14.35),(15.8,-16.05),(-18.5,-16.05)],165.2,'vidrio' if 'vidrio' in mats else 'satin')
  loft([(-13.5,-14.35),(15.8,-14.35),(15.8,-16.05),(-13.5,-16.05)],113.8,[(-13.5,-14.35),(15.8,-14.35),(15.8,-16.05),(-13.5,-16.05)],140.2,'vidrio' if 'vidrio' in mats else 'satin')
  cyl(-6.3,-17.2,144.6,2.9,2.3,'satin',6,0,'Y');cyl(11.4,-16.4,145.5,1.1,1.2,'satin',18,0,'Y')
  grupo(5,'Tornillo de ajuste de compresión %d'%q,'C96','8-104-233-662','press',3)
  cyl(2,-3,161.5,3.35,18,'inox',28);cyl(2,-3,173,2.7,5,'inox',6);cyl(2,-3,154,4.5,1.2,'inox',28)
 else:
  grupo(5,'Placa de apoyo','C94','8-104-233-762','press',2)
  placa([(-25.5,7.4),(-30,1),(-30,-4),(-25.5,-7.4),(25.5,-7.4),(30,-4),(30,1),(25.5,7.4)],[aro(x,y,2,16) for x,y in grid()],123.45,7.1,'mecanismo')
# Depósito, tornillo y sensor. La vista de C191 solo da el eje y las alturas aparentes.
T=EJE5@tr(-26.3,0,0)
grupo(5,'Depósito de polvo','M76',ex=3);lat(0,0,205,[(11,0),(11,11),(62,68),(65,68),(65,70),(60,70),(9.6,11),(9.6,0)],'inox',64)
grupo(5,'Tubo de caída de polvo','C191','',ex=2)
cyl(0,0,186,11,38,'inox',48,9.8);cyl(0,0,171,16,22,'mecanismo',48,11)
eje_=[Vector((0,0,162)),Vector((0,0,150)),Vector((-3,0,136)),Vector((-9,0,112)),Vector((-12,0,98)),Vector((-12,0,68))];tubo(eje_,11,9.8,'inox',36)
grupo(5,'Tornillo de transporte','C140','8-104-236-126','screw',2)
cyl(0,0,220,2.6,120,'satin');vv=[];ff=[]
for q in range(161):
 a=q*tau/32
 for rr in [2.4,9.2]:vv.append((rr*cos(a),rr*sin(a),164+q*.5))
 if q:ff.append((2*q-2,2*q,2*q+1,2*q-1))
mesh(vv,ff,'bronce')
T=EJE5
grupo(5,'Sensor de nivel','C100');cyl(*SONDA,86,4.2,44,'oscuro',28);cyl(*SONDA,112,5.6,9,'mecanismo',28)
# Accionamiento bajo la mesa. C42 da una sola vista montada, por eso la profundidad es aproximada.
D='8-104-322-031';Z0=-5.8
grupo(5,'Accionamiento · reductor de pasos','C42','8-104-242-001',ex=-3)
cyl(0,0,Z0-2.8,10.9,5.6,'satin',40,4);cyl(0,0,Z0-8.9,23.6,6.6,'satin',64);cyl(0,0,Z0-14.8,34.3,5.4,'inox',72)
for q in range(6):x,y=polar(18,q*pi/3);cyl(x,y,Z0-5.4,1.7,.8,'oscuro',16)
T=EJE5@tr(25.5,3,0)@rot(6.8*pi/180);box(0,0,Z0-63.5,128,79,92.6,'mecanismo',1.5)
for x,y in [(-54,-30),(54,-30),(-54,30),(54,30)]:cyl(x,y,Z0-13.5,3,8,'satin',20)
T=EJE5@tr(0,0,0)@rot(6.8*pi/180);XE,ZE=49,-78
grupo(5,'Accionamiento · embrague de sobrecarga','C42','8-104-235-143',ex=-3);cyl(XE,55,ZE,7,26,'satin',32,0,'Y');cyl(XE,70,ZE,23,9,'inox',56,0,'Y');cyl(XE,77,ZE,14,7,'satin',40,0,'Y')
grupo(5,'Accionamiento · rueda dentada Z60','C42','8-104-235-146',ex=-3);cyl(XE,56,ZE,28,19,'oscuro',60,8,'Y')
grupo(5,'Accionamiento · polea tensora','C42','8-108-136-806',ex=-3);cyl(34,56,-136,22,22,'satin',56,4,'Y');cyl(34,74,-136,3,22,'satin',20,0,'Y')
grupo(5,'Accionamiento · levas','C42','8-104-235-197',mov='',ex=-4)
XL,ZL=2,-207
cyl(XL,10,ZL,9,130,'satin',40,0,'Y');cyl(XL,56,ZL,24,20,'oscuro',56,9,'Y');cyl(XL,-30,ZL,15,34,'satin',48,9,'Y')
lev=[((60+4*sin(2*w)+3*cos(3*w))*cos(w),(60+4*sin(2*w)+3*cos(3*w))*sin(w)) for w in [tau*k/90 for k in range(90)]]
G=T;T=G@tr(XL,-24,ZL)@Matrix.Rotation(pi/2,4,'X');placa(lev,[aro(0,0,15,40)],0,13,'inox')
grupo(5,'Accionamiento · leva de correderas','C42','8-104-235-196',ex=-4);placa(aro(0,0,46,72),[aro(0,0,15,40)],16,14,'inox');T=G
grupo(5,'Accionamiento · correa dentada','C42','8-108-136-291',ex=-3)
cen=[(XE,ZE,29),(XL,ZL,24)];d=Vector((XL-XE,ZL-ZE));ang=math.atan2(d.y,d.x);be=math.acos(5/d.length)
ruta=[(XE+29*cos(w),ZE+29*sin(w)) for w in [ang+be+(tau-2*be)*k/30 for k in range(31)]]+[(XL+24*cos(w),ZL+24*sin(w)) for w in [ang-be+2*be*k/24 for k in range(25)]]
G=T;T=G@tr(0,56,0)@Matrix.Rotation(pi/2,4,'X');cie=[(x,y) for x,y in ruta]
pared(cie,.9,-9,9,'oscuro',True);T=G
T=PR
grupo(5,'Accionamiento · yugo','C42','8-104-307-401','press',-3)
yug=[(-126,-13),(-COL+12,-15),(-78,-15),(-60,-11),(60,-11),(78,-15),(COL-12,-15),(126,-13),(126,13),(COL-12,15),(78,15),(60,11),(-60,11),(-78,15),(-COL+12,15),(-126,13)]
placa(yug,[aro(-COL,0,8.3,32),aro(COL,0,8.3,32)],-147,26,'mecanismo');cyl(-6,-20,-147,14.7,11,'satin',48,0,'Y')
for q in [-1,1]:cyl(q*COL,0,-133,14.6,2,'satin',48,8.3)
grupo(5,'Accionamiento · resortes de tracción','C42','8-104-235-237','',-3)
T=EJE5
for q in [-1,1]:
 for x,y in [(144.6,-3),(141.2,15.1)]:cyl(q*x,q*y,-103.5,6.5,107,'oscuro',32);cyl(q*x,q*y,-47,1.5,9,'satin',16);cyl(q*x,q*y,-160,1.5,9,'satin',16)
 box(q*132,q*5,-163.5,38,28,2.2,'satin',4)
for (est,n,pg,ref,mov,ex,mat),(v,f,_) in buf.items():
 name='P%02d '%est+n
 if est not in cols:
  cols[est]=b.data.collections.new(name.split()[0]);b.context.scene.collection.children.link(cols[est])

 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(mats[mat]);me.update()
 o=b.data.objects.new(name,me);cols[est].objects.link(o)
 for k,a in dict(est=est,label=n,page=pg,ref=ref,code=P.get(ref,['']*8)[7],mov=mov,ex=ex,estado='Geometría pendiente de verificar').items():o[k]=a
for a in b.context.screen.areas:
 if a.type=='VIEW_3D':
  s=a.spaces.active;s.clip_end=6000;s.region_3d.view_distance=1100;s.region_3d.view_rotation=(.85,.4,.16,.29);s.overlay.show_overlays=False;s.shading.color_type='MATERIAL'
b.context.scene.unit_settings.system='NONE'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('GKF2600.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('GKF2600.glb'),export_extras=True)
