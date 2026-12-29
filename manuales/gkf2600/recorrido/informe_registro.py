"""Genera el informe tras ejecutar capturas_registro.py y comprobar_registro.py."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit, ImageReader
import os,csv,math
folder=Path(os.getenv('GKF_CAPTURAS','/tmp/bosch-registro'))
rows=list(csv.DictReader(open('Registro_proyecciones.csv',encoding='utf-8-sig'),delimiter=';'))
root='https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/'
W,H=1000,704
c=canvas.Canvas('GKF2600_Comparacion.pdf',pagesize=(W,H))
c.setTitle('Bosch GKF 2600 | Comparación del modelo con las láminas OEM')
c.setAuthor('Farmacápsulas · Equipo 17333005')
ink='#202420';grey='#565d57';ochre='#904711'
for f,file in [('reg','LiberationSans-Regular'),('bold','LiberationSans-Bold')]:
 pdfmetrics.registerFont(TTFont(f,'/usr/share/fonts/truetype/liberation/'+file+'.ttf'))
def text(x,y,t,size=12,font='reg',color=ink,align='left'):
 c.setFillColor(HexColor(color));c.setFont(font,size)
 assert x+pdfmetrics.stringWidth(t,font,size)<=W-19 or align=='right',t
 (c.drawString if align=='left' else c.drawRightString)(x,H-y,t)
def line(x,y,x1,y1):
 c.setStrokeColor(HexColor('#cdd0cb'));c.setLineWidth(.7);c.line(x,H-y,x1,H-y1)
def para(x,y,w,t,size=13):
 for row in simpleSplit(t,'reg',size,w):
  text(x,y,row,size);y+=size*1.37
 return y
def pic(code,value,x,y,w,h):
 im=ImageReader(str(folder/f'{code}_{value}.png'));iw,ih=im.getSize()
 k=min(w/iw,h/ih);ww=k*iw;hh=k*ih
 c.drawImage(im,x+(w-ww)/2,H-y-hh-(h-hh)/2,width=ww,height=hh)
def frame(i,b,title,src,link):
 n=2*i+b+1
 c.bookmarkPage('s%d'%n)
 c.addOutlineEntry(title+(' · Superposición' if b else ' · En paralelo'),'s%d'%n)
 text(35,34,'BOSCH   /   GKF 2600',13,'bold');text(202,34,'Serie 745632    ·    Equipo 17333005',11,'reg',grey)
 text(963,34,'COMPARACIÓN VISUAL      /      %02d  DE  06'%n,11,'bold',grey,'right')
 line(35,48,964,48)
 text(35,87,title,27,'bold')
 text(964,86,src,13,'bold',ochre,'right')
 line(35,649,964,649);text(36,678,'Abrir la comparación en el visor',12,'bold',ochre)
 c.linkURL(root+'#'+link,(33,17,231,45),relative=0)
 text(964,678,'Geometría pendiente de verificar    /    Sin validez dimensional',11,'reg',grey,'right')
items=[
('M66','Máquina completa','Manual de instrucciones   /   PDF 66','comparar',
 'Cubierta y protecciones','Compara las cinco aberturas de la cubierta y los dos tiradores frontales. Revisa después la junta central y las aristas del bastidor.',
 'Panel y armario','Las referencias principales son el eje del brazo, el borde del terminal y la puerta del armario. Persisten diferencias en herrajes, bisagras y tapas.',
 'La vista exterior se ajustó por proyección ortográfica. La página 25 del manual advierte que las ilustraciones pueden diferir del equipo entregado.'),
('C155','Torreta y segmentos','Catálogo de repuestos   /   PDF 155','comparar-torreta',
 'Centros de los orificios','Se evaluaron doce segmentos superiores y cinco inferiores visibles. Cada segmento tiene dos hileras de nueve orificios. Cuatro aros están tapados o unidos a otro trazo y no se leyeron.',
 'Caja de accionamiento','Compara orejas, platinas, columnas y correderas. Quedan diferencias en el chavetero del eje, los anillos bajo el plato y las tuercas.',
 'El ajuste representa la posición aparente de esta lámina. La imagen no establece la trayectoria ni la sincronización de las levas.'),
('C105','Estribo de expulsión','Catálogo de repuestos   /   PDF 105','comparar-estribo',
 'Posición 7','OEM 8-104-308-177   ·   Código 724002271. La referencia identifica el estribo completo.',
 'Lectura del despiece','Los trazos que se prolongan fuera de la pieza pertenecen al dibujo Bosch. El extremo oculto del tope lateral es una suposición.',
 'El reporte del 3 de diciembre registra roce y botadores doblados. No especifica cuáles ni la causa.')]
for i,(code,title,src,link,h1,t1,h2,t2,note) in enumerate(items):
 frame(i,0,title,src,link)
 if i<2:
  for x,v,t in [(35,100,'Plano Bosch'),(518,0,'Modelo 3D')]:
   text(x,130,t,15,'bold');pic(code,v,x,149,446,416)
  line(500,116,500,562)
  para(36,607,915,note)
 else:
  for y,v,t in [(124,100,'Plano Bosch'),(383,0,'Modelo 3D')]:
   text(35,y+39,t,15,'bold');para(35,y+68,170,t1 if v else t2,12)
   pic(code,v,223,y,727,243)
  line(35,374,964,374)
 c.showPage()
 frame(i,1,title+'   /   Superposición',src,link)
 text(36,119,'Gris   ·   Plano Bosch',12,'bold',grey);text(205,119,'Ocre   ·   Modelo 3D',12,'bold',ochre)
 text(965,119,'Opacidad del plano al 50 %',11,'reg',grey,'right')
 if i:
  group=[r for r in rows if r['Página catálogo']==code[1:]]
  err=[float(r['Distancia en píxeles']) for r in group if r['Distancia en píxeles']]
  metric='%d de %d centros    /    %.3f px'%(len(err),len(group),math.sqrt(sum(e*e for e in err)/len(err)))
  metric=metric.replace('.',',')
  txt='Raíz del error cuadrático medio en la imagen de origen, solo para los centros cotejados. La misma imagen se usó para ajustar la vista.'
 if i<2:
  pic(code,50,22,140,566,480)
  line(604,145,604,614)
  x=629;y=178
  for h,t in [(h1,t1),(h2,t2),(metric if i else 'Alcance',txt if i else note)]:
   text(x,y,h,15,'bold');y=para(x,y+25,320,t)+34
  assert y<695
 else:
  pic(code,50,35,143,930,343)
  for x,h,t in [(35,metric,txt),(523,'Reporte de planta',note)]:
   text(x,531,h,15,'bold');para(x,558,430,t)
 c.showPage()
c.save()
