from pathlib import Path
from playwright.sync_api import sync_playwright
import math,time,base64,os,sys,json
# Los puntos de corte se calculan en fotogramas de la misma secuencia del guion.
shots=[
 ('mapa',0,0,4.2,'Torreta y segmentos · Vista superior',.09),
 ('vacio',0,102.5,106.833,'Apertura · La tapa queda arriba y el cuerpo abajo',.86),
 ('polvo',0,171.5,176.5,'Dosificación · Tornillo de alimentación y disco',.86),
 ('libre6',0,224,233.333,'El cuerpo queda fuera del eje de rechazo',.69),
 ('alinea',0,276.75,280.5,'Alineación antes del cierre',.95),
 ('cierra',0,292.4,296.5,'Cuerpo introducido en la tapa',.9),
 ('limpia',0,329,333,'Conjunto de limpieza · Posición 12',.03),
 ('fallo',1,363.25,367.75,'Sin separar · La cápsula sigue entera',.84),
 ('estribo',1,444.5,452.333,'Estribo de rechazo · 8-104-308-177',.76),
 ('falta',2,468,472.583,'Cierre incompleto · Solo queda la tapa',.89)
]
folder=Path(os.getenv("GKF_TOMAS","/tmp/escenas"));folder.mkdir(exist_ok=True)
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
  page=b.new_page(viewport={'width':1440,'height':900})
  page.on('pageerror',lambda e:print('ERROR',str(e)[:200],flush=True))
  # Se usa el mismo controlador tridimensional del visor y se fija la cámara fotograma a fotograma.
  src=Path('visor.js').read_text().replace("return {setup,update,config}", """return {setup,update,config,capture(t,yaw){
    const prev=cam.position.clone()
    cam.position.sub(controls.target).applyAxisAngle(vec(0,1,0),yaw).add(controls.target)
    cam.lookAt(controls.target);cam.updateMatrixWorld();update(t);draw()
    const png = view.toDataURL('image/png')
    cam.position.copy(prev);cam.lookAt(controls.target);return png.split(',')[1]
   }}""").replace('await route();window.atlasReady=true',"""await route();window.grab3=await seguidor3D();window.acts=scriptES;window.atlasReady=true""")
  page.route('**/visor.js*',lambda route:route.fulfill(body=src,content_type='text/javascript'))
  page.goto(os.getenv("GKF_URL","http://127.0.0.1:3000/")+"#apertura");page.wait_for_function('window.atlasReady',timeout=120000)
  page.add_style_tag(content='#drawing{position:fixed!important;top:0!important;left:0!important;width:894px!important;height:588px!important;z-index:99!important}')
  start=time.time()
  for key,case,a,b1,caption,t in shots:
   dest=folder/key;dest.mkdir(exist_ok=True)
   n=round(b1*12)-round(a*12)
   page.evaluate('([key,c])=>window.grab3.setup(window.acts.find(k=>k[0]==key),c)',[key,case])
   page.wait_for_timeout(100)
   for j in range(n):
    f=dest/('%03d.png'%j)
    if f.is_file():continue
    yaw=(j/(n-1)-.5)*(.72 if key=='estribo' else .45)
    pos=t
    if key=='polvo':pos=.72+.23*j/n
    if key=='limpia':pos=.03+.17*j/n
    data=page.evaluate('([q,r])=>window.grab3.capture(q,r)',[pos,yaw]);f.write_bytes(base64.b64decode(data))
   print(key,n,round(time.time()-start,1),flush=True)
