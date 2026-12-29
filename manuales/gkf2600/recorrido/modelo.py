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
 if n in [3,9]:
  grupo(n,'Exploración' if n==3 else 'Contrasoporte','C143' if n==3 else 'C109',ex=2)
  box(0,100,76,51,15,6,'inox',2);box(0,116,77,15,26,5,'inox');cyl(0,127,42,4,84)
  grupo(n,'Pasadores de exploración' if n==3 else 'Sensores de cierre','M74' if n==3 else 'C109','' if n==3 else '8-108-167-613','sense',1)
  for x,u in grid(100):
   pin(x,u,65,1.1,24);pin(x,u,79,1.85,10,'oscuro');pin(x,u,85,1,3,'bronce')
 if n==5:
  grupo(n,'Disco dosificador','M76',mov='disk',ex=1);cyl(0,168.16,43,61,10,'inox',100,18)
  grupo(n,'Anillo de polvo','C79','8-104-235-906',ex=1);cyl(0,168.16,56,61,16,'mecanismo',100,58)
  grupo(n,'Producto en anillo','M76',ex=1);cyl(0,168.16,50,57,3,'polvo',80,28)
  for j in range(6):
   T=station(n)@tr(0,168.16,0)@rot(j*pi/3)@tr(0,-48,0)
   grupo(5,'Correderas','C191','8-104-307-911','gates',-1);box(0,0,36.5,50,11,2,'oscuro',1)
   grupo(5,'Compresión '+str(j) if j else 'Traspaso','C186','8-104-233-801','press',2)
   box(0,0,94,48,14,6,'inox',2)
   for x,u in grid():
    pin(x,u,78,1.26,53);pin(x,u,88,2,8,'bronce');pin(x,u,105,1.75,4,'oscuro')
  T=station(n)
  grupo(5,'Guía de punzones','C92',ex=2);cyl(0,168.16,110,59,6,'satin',80,17);pernos(0,168.16,50,114,12)
  grupo(5,'Depósito de polvo','M76',ex=3);lat(0,168.16,122,[(12,0),(12,12),(42,52),(42,94),(40,94),(40,52),(10,12),(10,0)],'inox',64);brida(0,168.16,216,43)
  grupo(5,'Tornillo de transporte','C140','8-104-236-126','screw',2);cyl(0,168.16,138,3,132,'satin')
  vv=[];ff=[]
  for j in range(201):
   a=j*tau/32
   for r in [3,10]:vv.append((r*cos(a),168.16+r*sin(a),73+j*.48))
   if j:ff.append((2*j-2,2*j,2*j+1,2*j-1))
  mesh(vv,ff,'bronce')
  grupo(5,'Sensor de nivel','C100');cyl(0,218,67,3,24,'oscuro');box(0,217,79,7,8,6,'mecanismo')
 if n in [7,9,10,11,12]:
  pg={7:'C103',9:'C107',10:'C113',11:'C113',12:'C119'}[n]
  if n in [10,11]:
   grupo(n,'Árboles de guía',pg,'8-104-236-195','lift',-1)
   for i in range(-4,5):
    x=i*5.5;u=100+(2.75 if n==10 else -2.75);pin(x,u,-4,1.3,56);pin(x,u,-14,2.12,14,'oscuro');pin(x,u,9,2.12,10,'bronce')
   box(0,100,-35,49,12,7,'inox',1)
   grupo(n,'Guía de salida','C159','8-104-236-530',ex=2)
   box(0,103,76,50,16,4,'satin',2)
   for x in [-22,22]:cyl(x,114,38,2,76)
   T=station(n)@tr(0,117,57)@Matrix.Rotation(-.21,4,'X')
   slab([(-24,0),(24,0),(14,92),(-14,92)],0,2,'inox')
   for s in [-1,1]:slab([(s*24,0),(s*25,0),(s*15,92),(s*14,92)],6,13,'satin')
   T=station(n)
  else:
   grupo(n,'Biela con alojamiento' if n==7 else 'Accionamiento inferior',pg,'8-104-234-006' if n==7 else '','lift',-2)
   cyl(0,100,-24,3.5,77);box(0,100,-65,12,16,11,'inox',1);cyl(0,100,-65,5,16,'bronce',20,2,'X')
   grupo(n,'Escuadra de guía' if n==7 else 'Guía inferior',pg,'8-104-234-112' if n==7 else '',ex=-1)
   box(0,107,-13,22,26,5,'inox');box(0,119,-30,22,5,36);cyl(0,100,-17,6,25,'oscuro',26,5.05 if n==7 else 3.6)
   if n==7:
    grupo(7,'Estribo de expulsión','C105','8-104-308-177','lift',-1)
    # Aristas leídas en C105. El tope sobresale del extremo de la base y queda retrasado.
    atras=[(-24.6,97.4),(-24.1,96.75),(-22.6,96.25),(-18,95.35),(16,95.3),(24.2,96.65)]
    slab(redondo([(25.95,104.5,.25),(27.25,102.4),(27.25,96.8),*reversed(atras),(-24.6,104.5,.85)][::-1]),15.08,2.74,'mecanismo')
    slab(redondo([(25.4,96.8),(27.6,96.8),(27.6,102.45,1.1),(25.4,102.45,.5)]),18.94,4.98,'mecanismo')
    slab(redondo([(24.3,92.9),(27.6,92.9),(27.6,96.8),(25.4,96.8),(25.4,94.3,1),(24.3,94.3)]),20.28,2.3,'mecanismo')
    for x,u in grid(100):cyl(x,u,18.845,.65,4.79,"satin",32)
    grupo(7,'Embudo de aspiración','C105','8-104-307-336',ex=2)
    # Contorno visible del frente del embudo; las caras ocultas son aproximaciones.
    box(0,94,58,49,1.3,9,'inox')
    box(0,106,58,49,1.3,9,'inox')
    for side in [-1,1]:box(24*side,100,58,1.3,12,9,'inox')
    slab([(-24,93),(-18,89),(25,89),(25,107),(-24,107)],63,1.3,'inox')
    box(9,89,44,31,9,40,'inox',1)
    grupo(7,'Cubierta del embudo','C105','8-104-307-135',ex=3)
    slab([(-24,106),(-24,94),(0,94),(13,84),(32,84),(32,90),(19,90),(9,101)],66,1,'satin')
    grupo(7,'Perno de apriete','C105','8-104-307-136',ex=4)
    lat(20,87,63,[(0,-12),(2,-12),(2,3),(4,6),(4,7),(0,7)],'inox',28)
    grupo(7,'Tornillo prisionero','C105','8-108-130-637',ex=2)
    pin(20,87,48,1.3,6)
    grupo(7,'Corredera de rechazo','C105','8-104-307-333',ex=-1)
    box(10,86,22,37,11,2,'inox',1)
    grupo(7,'Pernos con resalto','C105','8-104-308-204',ex=2)
    for k in [8,15]:pin(k,86,61,1.1,4);cyl(k,86,63,1.75,.6,'satin')
   if n==9:
    grupo(9,'Pasadores de cierre','C111','8-104-227-073',mov='lift',ex=-1)
    box(0,100,15,49,12,4,'mecanismo')
    for x,u in grid(100):pin(x,u,21,1.32,9)
   if n==12:
    grupo(12,'Portatoberas','C119','8-104-237-408','lift',-1);box(0,100,11,49,14,6,'inox',2)
    for s in [-1,1]:
     grupo(12,'Punzones de limpieza','C121','8-104-237-405' if s<0 else '8-104-237-406','lift',-1)
     for i in range(-4,5):pin(i*5.5,100+s*2.75,14,1,17.75 if s<0 else 19.5)
    grupo(12,'Aspiración de limpieza','M82',ex=2);box(0,100,59,50,13,8,'mecanismo',2);brida(0,100,65,7)
T=I
# Subconjuntos de detalle en el mismo sistema relativo
T=station(7)
grupo(7,'Tornillo calibrado','C103','8-104-234-005','lift',-1)
cyl(0,100,18,2,2,'satin',6);pin(0,100,13,1.15,9)
grupo(7,'Arandela de ajuste','C103','8-104-234-012','lift',-1)
cyl(0,100,12,4,1,'satin',28,1.5)
grupo(7,'Anillo rascador','C103','8-104-234-336',ex=-1)
cyl(0,100,-2,5,3.2,'oscuro',28,3.58)
grupo(7,'Casquillos de bolas','C103','8-108-136-624',ex=-2)
for j in [-9,-24]:cyl(0,100,j,5,10.7,'inox',28,3.58)
grupo(7,'Rodamiento 6001-2RS','C103','8-105-054-040','lift',-2)
cyl(10,100,-65,5,2.86,'satin',32,2.14,'X')
grupo(7,'Conducto de aspiración','C103','8-108-160-149',ex=-1)
cyl(0,75,-12,6.5,68,'inox',32,5.96)
T=station(9)
grupo(9,'Dispositivo portaempujador','C111','8-104-234-133','lift',-1)
box(0,100,11,49,12,3,'satin',1)
T=station(12)
grupo(12,'Bloque de limpieza inferior','C123','8-104-307-161',ex=-2)
box(0,100,-6,51,15,8,'inox',1)
grupo(12,'Bloque de limpieza superior','C123','8-104-237-404',ex=2)
box(0,100,70,51,15,6,'inox',1)
T=station(5)
grupo(5,'Anillo de guía de pistón','C92','8-104-308-421',ex=2)
lat(0,168.16,84,[(47,-3),(53,-3),(53,3),(47,3)],'inox',6)
for j in range(6):
 T=station(5)@tr(0,168.16,0)@rot(j*pi/3)@tr(0,-48,0)
 grupo(5,'Campana de compresión' if j else 'Campana de traspaso','C96' if j else 'C94','8-104-233-607' if j else '8-104-233-610','press',2)
 box(0,0,99,47,14,4,'inox',2)
 grupo(5,'Peine de alojamiento','C96' if j else 'C94','8-104-233-609','press',2)
 box(0,0,83,47,2,2,'satin')
 for x,y in grid():box(x,y,83,1,5,2,'satin')
for (est,n,pg,ref,mov,ex,mat),(v,f,_) in buf.items():
 name='P%02d '%est+n
 if est not in cols:
  cols[est]=b.data.collections.new(name.split()[0]);b.context.scene.collection.children.link(cols[est])

 if est==5 and mov not in ['upper','lower']:v=[(x,y,z+6.5) for x,y,z in v]
 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(mats[mat]);me.update()
 o=b.data.objects.new(name,me);cols[est].objects.link(o)
 for k,a in dict(est=est,label=n,page=pg,ref=ref,code=P.get(ref,['']*8)[7],mov=mov,ex=ex,estado='Geometría pendiente de verificar').items():o[k]=a
# Taladros del patrón observado en el grupo de 108 pistones
T=station(5)
target=next(o for o in b.context.scene.objects if o.get('label')=='Disco dosificador')
vs=[];fs=[]
for j in range(6):
 t=T@tr(0,168.16,0)@rot(j*pi/3)@tr(0,-48,0)
 for x,y in grid():
  start=len(vs)
  for h in [40,59]:
   for i in range(20):vs.append(tuple(t@Vector((x+1.62*cos(i*tau/20),y+1.62*sin(i*tau/20),h))))
  fs.extend([tuple(start+i for i in reversed(range(20))),tuple(start+20+i for i in range(20))])
  for i in range(20):
   k=start+i;q=start+(i+1)%20;fs.append((k,q,q+20,k+20))
mm=b.data.meshes.new('Herramienta');mm.from_pydata(vs,[],fs);mm.update()
tmp=b.data.objects.new('Matriz',mm);b.context.collection.objects.link(tmp)
mod=target.modifiers.new('Taladros','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='EXACT';mod.object=tmp
b.context.view_layer.objects.active=target;b.ops.object.modifier_apply(modifier=mod.name)
b.data.objects.remove(tmp,do_unlink=True)
print('TALADROS',len(target.data.vertices))
for a in b.context.screen.areas:
 if a.type=='VIEW_3D':
  s=a.spaces.active;s.clip_end=6000;s.region_3d.view_distance=1100;s.region_3d.view_rotation=(.85,.4,.16,.29);s.overlay.show_overlays=False;s.shading.color_type='MATERIAL'
b.context.scene.unit_settings.system='NONE'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('GKF2600.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('GKF2600.glb'),export_extras=True)
