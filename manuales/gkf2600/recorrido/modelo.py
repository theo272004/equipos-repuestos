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
def grid(y=0):
 return [(i*5,y+s*2.65) for s in [-1,1] for i in range(-4,5)]
def plate(y,z,h,m):
 # 18 taladros pasantes en dos filas alineadas según C155
 for x,cy in grid(y):
  s=1 if cy>y else -1
  N=16;v=[]
  for dz in [-h/2,h/2]:
   for outer in [0,1]:
    for i in range(N):
     a=tau*i/N;u=cos(a);w=sin(a);r=1.86
     if outer:r=min(2.5/max(.0001,abs(u)),2.65/max(abs(w),.0001))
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
grupo(0,'Mesa de trabajo','C13')
box(15,0,-4,480,450,8,'satin',62)
grupo(0,'Bastidor inferior','C13',ex=-1)
box(15,0,-86,475,445,155,'inox',62)
for s in [-1,1]:
 box(15,s*223,-86,350,2,153,'satin',1)
 cyl(116,s*225,-64,4,4,'oscuro',24,0,'Y')
 box(15+s*238,0,-86,2,317,153,'satin')
 cyl(15+s*240,-104,-64,4,4,'oscuro',24,0,'X')
 for j in [-1,1]:
  x=15+175*s;y=161*j;cyl(x,y,-180,6,34,'oscuro');lat(x,y,-197,[(0,-2),(15,-2),(15,1),(8,6),(0,6)],'inox')
grupo(0,'Armario eléctrico lateral','M66')
T=rot(pi/4)@tr(-383,8,0)
box(0,0,47,246,88,432,'inox',3);box(0,-45,46,241,3,425,'satin');cyl(65,-49,5,5,5,'oscuro',24,0,'Y')
for x in [-113,113]:
 cyl(x,-39,267,6,6,'oscuro')
box(-65,-5,267,69,54,9,'satin',2)
for i in range(9):box(-95+i*7,-7,272,3,42,1,'oscuro')
for offset in [-39,-3]: 
 box(-127,-7,offset,8,23,14,'satin',1)
 if offset==-39:
  cyl(-134,-7,offset,6,12,'inox',24,0,'X')
  cyl(-142,-7,offset,8,5,'oscuro',24,0,'X')
T=I
grupo(0,'Montantes de cabina','C25')
poly=[(-184,-225),(214,-225),(255,-184),(255,184),(214,225),(-184,225),(-225,184),(-225,-184)]
for x,y in poly:box(x,y,128,9,9,256,'inox',1)
for i,(x,y) in enumerate(poly):
 u,v=poly[(i+1)%8];L=math.hypot(u-x,v-y);T=tr((x+u)/2,(y+v)/2,0)@rot(math.atan2(v-y,u-x))
 grupo(0,'Protecciones transparentes','C25');box(0,0,128,L-6,2,240,'vidrio')
 grupo(0,'Marcos y tiradores','M66')
 for z in [6,250]:box(0,0,z,L,6,8,'inox')
 if L>160 and i in [0,2,4]:
  box(0,-9,19,105,6,4,'satin',1)
  for a in [-50,50]:box(a,-5,19,6,11,4,'inox')
T=I;grupo(0,'Cubierta superior','M66',ex=2);box(15,0,260,467,441,17,'satin',41)
for x,y,r in [(-30,-3,40),(-120,8,25),(-53,-45,27),(81,72,25),(162,30,27)]:brida(x,y,270,r);cyl(x,y,275,r*.77,7,'inox',36,r*.67)
for x in [-30,30]:cyl(x,-152,273,2.5,8,'satin',20)
box(0,-152,277,65,5,3,'satin',1)
grupo(0,'Panel de operador y brazo','M66')
T=rot(pi/4)
box(361,8,244,168,24,32,'satin',1);cyl(433,8,251,8,126);cyl(433,8,327,7,54,'satin',24)
T=tr(314,302,0)@rot(-.075)
box(0,0,144,42,117,103,'satin',2);box(22,0,150,3,84,66,'oscuro');box(24,0,150,2,74,54,'mecanismo')

for i in range(5):cyl(24,-40+i*20,102,5,7,'rechazo' if i==4 else 'negro',16,0,'X')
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
cyl(0,0,27,86,18,'inox',128,29);cyl(0,0,38,72,4,'satin',128,29)
cyl(0,0,40,53,1,'oscuro',128,50);pernos(0,0,41,40,12)
cyl(0,0,30,13,7,'satin',48,6)
cyl(0,0,35,3,18,'inox',40);cyl(0,0,37,5,4,'satin',6,3)
for i in range(6):
 T=rot(i*pi/3);lat(0,21,32,[(0,-10),(4,-10),(5,-7),(5,10),(0,10)],'inox',30,'Y')
T=I
grupo(14,'Caja del accionamiento de la torreta','C155',ex=-2)
cyl(0,0,-2,81,6,'inox',128,38)
cyl(0,0,-10,76,10,'satin',128,38)
cyl(0,0,-16,77,2,'mecanismo',128,38)
cyl(0,0,-21,66,8,'satin',128,38)
for j in range(12):
 T=rot(j*pi/6)
 box(0,75,-10,24,6,9,'inox',1)
 cyl(0,79,-10,2.7,2,'satin',20,0,'Y')
 cyl(0,80,-10,1.5,2,'oscuro',6,0,'Y')
T=rot(7*pi/12)@tr(-26,10,-29)
for x in [-80,80]:box(x,0,-41,3,122,75,'inox',1)
for y in [-60,60]:box(0,y,-41,161,3,75,'inox',1)
for z in [-5,-78]:
 box(0,0,z,162,122,6,'inox',2)
 for y in [-46,46]:
  box(-85,y,z,22,29,7,'satin',2)
  cyl(-86,y,z+5 if z==-5 else z+3,2,10 if z==-5 else 6,'inox')
  cyl(-97,y,z,2,2,'oscuro',20,0,'X')
cyl(-33,-65,-52,7,9,'satin',36,5,'Y')
cyl(-33,-79,-52,5,34,'inox',36,0,'Y')
T=I
for n in range(1,13):
 T=station(n);y=124 if 4<=n<=8 else 100
 grupo(n,'Segmento superior','C155',mov='upper',ex=1);plate(100,44,4,'satin')
 box(0,90,42,27,9,5,'inox',1);cyl(0,90,46,3,2,'satin',6)
 for x in [-12,12]:
  cyl(x,89,45,1.3,1,'oscuro',6)
  lat(x,82,43,[(0,-4),(3.2,-4),(3.2,0),(3.9,0),(3.9,1),(3.2,1),(3.2,2),(3.9,2),(3.9,3),(3.2,4),(0,4)],'inox',32)
  cyl(x,82,47,1,.5,'oscuro',6)
 grupo(n,'Segmento inferior','C155',mov='lower',ex=-1);plate(y,30,9,'inox');cyl(0,(y+75)/2,30,3.7,y-85,'inox',32,0,'Y');cyl(0,91,30,5,3,'satin',32,3.7,'Y')
 if n in [1,2]:
  grupo(n,'Almacén de cápsulas','C157',mov='mag',ex=2)
  for i in range(-4,5):
   for s in [-1,1]:cyl(5*i,100+s*2.65,101,2.13,72,'inox',14,1.8)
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
    for z in [83,96,109,122]:cap(i*5,100+s*2.65,z,1,'capsula');cap(i*5,100+s*2.65,z,-1,'blanco')
 if n in [3,9]:
  grupo(n,'Exploración' if n==3 else 'Contrasoporte','C143' if n==3 else 'C109',ex=2)
  box(0,100,76,51,15,6,'inox',2);box(0,116,77,15,26,5,'inox');cyl(0,127,42,4,84)
  grupo(n,'Pasadores de exploración' if n==3 else 'Sensores de cierre','M74' if n==3 else 'C109','' if n==3 else '8-108-167-613','sense',1)
  for x,u in grid(100):
   pin(x,u,65,1.1,24);pin(x,u,79,1.85,10,'oscuro');pin(x,u,85,1,3,'bronce')
 if n==5:
  grupo(n,'Disco dosificador','M76',mov='disk',ex=1);cyl(0,172,43,61,10,'inox',100,18)
  grupo(n,'Anillo de polvo','C79','8-104-235-906',ex=1);cyl(0,172,56,61,16,'mecanismo',100,58)
  grupo(n,'Producto en anillo','M76',ex=1);cyl(0,172,50,57,3,'polvo',80,28)
  for j in range(6):
   T=station(n)@tr(0,172,0)@rot(j*pi/3)@tr(0,-48,0)
   grupo(5,'Correderas','C191','8-104-307-911','gates',-1);box(0,0,36.5,46,11,2,'oscuro',1)
   grupo(5,'Compresión '+str(j) if j else 'Traspaso','C186','8-104-233-801','press',2)
   box(0,0,94,48,14,6,'inox',2)
   for x,u in grid():
    pin(x,u,78,1.26,53);pin(x,u,88,2,8,'bronce');pin(x,u,105,1.75,4,'oscuro')
  T=station(n)
  grupo(5,'Guía de punzones','C92',ex=2);cyl(0,172,110,59,6,'satin',80,17);pernos(0,172,50,114,12)
  grupo(5,'Depósito de polvo','M76',ex=3);lat(0,172,122,[(12,0),(12,12),(42,52),(42,94),(40,94),(40,52),(10,12),(10,0)],'inox',64);brida(0,172,216,43)
  grupo(5,'Tornillo de transporte','C140','8-104-236-126','screw',2);cyl(0,172,138,3,132,'satin')
  vv=[];ff=[]
  for j in range(201):
   a=j*tau/32
   for r in [3,10]:vv.append((r*cos(a),172+r*sin(a),73+j*.48))
   if j:ff.append((2*j-2,2*j,2*j+1,2*j-1))
  mesh(vv,ff,'bronce')
  grupo(5,'Sensor de nivel','C100');cyl(0,233,67,3,24,'oscuro');box(0,232,79,7,8,6,'mecanismo')
 if n in [7,9,10,11,12]:
  pg={7:'C103',9:'C107',10:'C113',11:'C113',12:'C119'}[n]
  if n in [10,11]:
   grupo(n,'Árboles de guía',pg,'8-104-236-195','lift',-1)
   for i in range(-4,5):
    x=i*5;u=100+(2.65 if n==10 else -2.65);pin(x,u,-4,1.3,56);pin(x,u,-14,2.12,14,'oscuro');pin(x,u,9,2.12,10,'bronce')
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
    box(0,100,15,46,7.4,2.6,'mecanismo',.5)
    box(22.25,100,18.57,1.5,7.4,4.55,'mecanismo',.25)
    for x,u in grid(100):cyl(x,u,18.54,.59,4.48,"satin",32)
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
     for i in range(-4,5):pin(i*5,100+s*2.65,14,1,17.75 if s<0 else 19.5)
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
lat(0,172,84,[(47,-3),(53,-3),(53,3),(47,3)],'inox',6)
for j in range(6):
 T=station(5)@tr(0,172,0)@rot(j*pi/3)@tr(0,-48,0)
 grupo(5,'Campana de compresión' if j else 'Campana de traspaso','C96' if j else 'C94','8-104-233-607' if j else '8-104-233-610','press',2)
 box(0,0,99,47,14,4,'inox',2)
 grupo(5,'Peine de alojamiento','C96' if j else 'C94','8-104-233-609','press',2)
 box(0,0,83,47,2,2,'satin')
 for x,y in grid():box(x,y,83,1,5,2,'satin')
for (est,n,pg,ref,mov,ex,mat),(v,f,_) in buf.items():
 name='P%02d '%est+n
 if est not in cols:
  cols[est]=b.data.collections.new(name.split()[0]);b.context.scene.collection.children.link(cols[est])
 if est==0:v=[(x,y,z*1.67) for x,y,z in v]
 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(mats[mat]);me.update()
 o=b.data.objects.new(name,me);cols[est].objects.link(o)
 for k,a in dict(est=est,label=n,page=pg,ref=ref,code=P.get(ref,['']*8)[7],mov=mov,ex=ex,estado='Geometría pendiente de verificar').items():o[k]=a
# Taladros del patrón observado en el grupo de 108 pistones
T=station(5)
target=next(o for o in b.context.scene.objects if o.get('label')=='Disco dosificador')
vs=[];fs=[]
for j in range(6):
 t=T@tr(0,172,0)@rot(j*pi/3)@tr(0,-48,0)
 for x,y in grid():
  start=len(vs)
  for h in [34,52]:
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
