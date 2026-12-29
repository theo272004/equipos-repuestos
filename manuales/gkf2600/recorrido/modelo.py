import bpy as b,math,os,json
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
def plate(y,z,h,m):
 # 18 taladros pasantes en dos filas alineadas según C155
 for x,cy in grid(y):
  s=1 if cy>y else -1
  N=16;v=[]
  for dz in [-h/2,h/2]:
   for outer in [0,1]:
    for i in range(N):
     a=tau*i/N;u=cos(a);w=sin(a);r=1.86
     if outer:r=min(2.75/max(.0001,abs(u)),2.75/max(abs(w),.0001))
     v.append((x+u*r,cy+w*r,z+dz))
  f=[]
  for k in range(N):
   l=(k+1)%N
   for a,b1 in [(0,1),(1,3),(3,2),(2,0)]:f.append((a*N+k,a*N+l,b1*N+l,b1*N+k))
  mesh(v,f,m)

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
slab(marco(84,302,101),-130,259,'inox')
for lado in [-1,1]:
 L=cara(640+lado*84,302,640+lado*280,106)
 box(0,-lado,-126,L,3,265,'satin',.6)
 cyl(-108,lado*-3,-128,5,3,'inox',32,2,'Y');cyl(-108,lado*-5,-128,2,2,'oscuro',16,0,'Y')
montaje(639,303)
box(0,0,-130,120,2,259,'satin')
for x in [-44,44]:
 for z in [-1,-245]:cyl(x,-2,z,2.4,3,'oscuro',20,.9,'Y')
cyl(0,-7,-11,13,21,'inox',48,10.5)
cyl(0,-7,-22,13,3,'inox',48,10)
# Apoyos visibles y prolongación de los montantes según el contorno de la vista.
for u,d in [(639,280),(384,18),(900,20)]:
 montaje(u,d)
 lat(0,0,-288,[(0,-42),(20,-42),(20,-40),(6,-24),(6,-20),(7,-19),(7,-12),(6,-11),(6,14),(0,14)],'inox',40)
 cyl(0,0,-266,8,14,'inox',6);cyl(0,0,-275,6,4,'oscuro')
montaje(900,20)
cyl(0,0,-316,10,5,'satin',40);cyl(0,0,-329,18,4,'inox',40)
# Armario lateral. El ventilador, las orejetas y el conector se leen en M66.
grupo(0,'Armario eléctrico lateral','M66')
montaje(237,0)
box(0,0,107,240,146,742,'inox',1)
box(0,-74,106,238,3,741,'satin',1)
cyl(96,-77,105,5,3,'oscuro',28,0,'Y')
for x in [-113,114]:
 cyl(x,-39,492,10,4,'inox',32,5,'Y')
 cyl(x,-39,485,4,14,'inox')
box(-63,19,482,94,62,12,'satin',1)
box(-63,19,490,61,39,5,'inox')
for j in range(7):box(-91+j*9.3,19,494,1.8,40,7,'oscuro')
for j in [-15,0,15]:box(-63,19+j,494,60,1.4,6,'satin')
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
  offset=-8 if k==1 else -10
  box(offset,-20,39,122,9,7,'satin',2)
  for a in [-55,55]:box(offset+a,-10,39,12,19,7,'inox',1)
montaje()
grupo(0,'Cubierta superior','M66',ex=2)
slab(marco(21,334,72),techo-31,62,'satin')
slab(marco(21,334,72),techo-1,2,'inox')
for x in [-267,267]:
 for d in [-38,36]:cyl(x,-d,techo+1,3,2,'oscuro',24)
box(0,0,techo+1,562,1,2,'oscuro')
# Los cinco cuellos se orientan como en M66. No se infieren conductos.
for u,d,r,h in [(553,-94,27,7),(646,-97,40,20),(731,-46,27,7),(567,42,27,18),(764,135,27,20)]:
 x=u-640
 lat(x,-d,techo,[(r-6,0),(r,0),(r,3),(r-2,4),(r-4,h-3),(r-2,h-2),(r-2,h),(r-5,h),(r-5,0)],'inox',64)
for d in [186,-176]:
 for x in [-37,38]:box(x,-d,techo+10,5,10,20,'inox')
 box(0,-d,techo+18,80,9,4,'satin',1)
# Terminal y brazo. La orientación de la cara se obtiene de sus aristas proyectadas.
grupo(0,'Panel de operador y brazo','M66')
montaje(1069,143)
box(-72,0,479,153,24,60,'satin',2)
cyl(0,0,470,10,133,'inox',36)
cyl(0,0,593,8,165,'inox',32)
cyl(0,0,616,8.3,2,'satin',36);cyl(0,0,676,8.5,3,'satin',32,6)
lat(0,0,403,[(0,-12),(17,-12),(17,-3),(12,9),(0,9)],'inox',40)
a=math.atan2(148,87)
montaje(1069,143,a)
box(0,0,298,168,38,186,'inox',1)
box(0,-20,312,168,3,152,'satin',1)
box(0,-25,312,121,4,95,'oscuro')
for i in range(6):
 x=-57+i*24
 cyl(x,-23,220,6,7,'negro',24,0,'Y')
 cyl(x,-28,220,4.5,5,'satin',24,0,'Y')
 if i==1:
  cyl(x,-35,220,7,18,'rechazo',24,0,'Y')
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
cyl(0,0,23,84,16,'inox',128,32);cyl(0,0,33,74,4,'satin',128,32)
cyl(0,0,35,54,1,'oscuro',128,51);pernos(0,0,37,35,12)
cyl(0,0,30,13,7,'satin',48,6)
cyl(0,0,34,2,22,'inox',40);cyl(0,0,37,4,4,'satin',6,3)
for i in range(8):
 T=rot(i*pi/4);lat(0,21,32,[(0,-10),(4,-10),(5,-7),(5,10),(0,10)],'inox',30,'Y')
T=I
grupo(14,'Caja del accionamiento de la torreta','C155',ex=-2)
cyl(0,0,-1,81,7,'inox',128,38)
cyl(0,0,-12,76,15,'satin',128,38)
cyl(0,0,-21,77,3,'mecanismo',128,38)
cyl(0,0,-31,66,18,'satin',128,38)
for j in range(12):
 T=rot(j*pi/6)
 box(0,75,-10,24,6,9,'inox',1)
 cyl(0,79,-10,2.7,2,'satin',20,0,'Y')
 cyl(0,80,-10,1.5,2,'oscuro',6,0,'Y')
# C155. Cara del reductor en el espacio de la torreta, nunca desplazada solo para comparar.
ang=pi/3-.037922404
T=rot(ang)@tr(-44.42,-116,2.3)@rot(math.radians(39.85))
# Dos platinas con alojamientos y sendos salientes en los extremos de la cara corta.
for z in [-44.5,-105.5]:
 slab([(0,0),(144,0),(151,13),(156,32),(156,85),(149,105),(140,117),(0,117),(0,91),(10,91),(10,22),(0,22)],z,9,'satin')
 for y in [12,105]:
  if z>-50:cyl(6,y,z+9,1.9,10,'inox',28)
  else:cyl(6,y,z+4.6,2.4,.3,'inox',28,1.95)
 for y in [6,111]:cyl(-.1,y,z,2,1,'inox',32,1.4,'X')
 for x,y in [(72,8),(146,16)]:cyl(x,y,z+4.6,2,.2,'satin',32,1.55)
for y in [4.5,112.5]:box(5,y,-75,10,9,52,'inox')
box(11,58.5,-75,2,116,54,'inox')
for y in [1.5,115.5]:box(65.5,y,-75,113,3,52,'inox')
box(120,58.5,-75,4,115,52,'satin')
cyl(47,-2.5,-76,7.5,5,'satin',48,5,'Y')
cyl(47,-19,-76,5.9,34,'inox',48,0,'Y')
T=I
for n in range(1,13):
 T=station(n)
 # Pose aparente de C155, separada de la cinemática y sin unidades físicas.
 y=107.48 if n==4 else 120.16 if 5<=n<=8 else 100
 T=T@tr(0,0,{4:4.2,5:-.64,6:4.42,7:6.69}.get(n,0))
 grupo(n,'Segmento superior','C155',mov='upper',ex=1);plate(100,44,4,'satin')
 box(0,90,42,32,9,5,'inox',1);cyl(-5,90,46,2.5,2,'satin',6)
 cyl(5,90,46,3.5,2,'satin',32,2.85)
 for x in [-10,10]:
  cyl(x,89,45,1.3,1,'oscuro',6)
  lat(x,80,43,[(0,-4),(3.2,-4),(3.2,0),(3.9,0),(3.9,1),(3.2,1),(3.2,2),(3.9,2),(3.9,3),(3.2,4),(0,4)],'inox',32)
  cyl(x,80,47,1,.5,'oscuro',6)
 T=station(n)
 grupo(n,'Segmento inferior','C155',mov='lower',ex=-1);plate(y,36.45,9.7,'inox');cyl(0,(y+75)/2,36.45,3.7,y-85,'inox',32,0,'Y');cyl(0,91,36.45,5,3,'satin',32,3.7,'Y')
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
    box(1.16,100,15.06,50.5,8.35,2.78,'mecanismo',.5)
    box(25.53,100,19.05,1.75,8.35,5.20,'mecanismo',.25)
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
