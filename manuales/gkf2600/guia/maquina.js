// Escena 3D de la guía. Una sola máquina, una sola cinemática y una cámara que vuela.
// Las posiciones salen del modelo GLB del recorrido; el reparto del tiempo dentro de cada paso es ilustrativo.
import * as T from 'three'
import {OrbitControls} from 'orbit'
import {GLTFLoader} from 'loader'
import {mergeGeometries} from 'utils'
import {MeshoptDecoder} from './lib/meshopt.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,ARRIBA=V(0,1,0)
const lim=x=>Math.min(1,Math.max(0,x)),suave=x=>(x=lim(x),x*x*(3-2*x)),tramo=(t,a,b)=>suave((t-a)/(b-a)),pulso=(t,a,b,c,d)=>tramo(t,a,b)-tramo(t,c,d)
const punto=(n,r,h,dx=0)=>{const a=(2-n)*PI/6;return V(-Math.sin(a)*r+dx*Math.cos(a),h,-Math.cos(a)*r-dx*Math.sin(a))}
const R5=182.51,DES5=2.62,PASO=5.5
const mod12=n=>((n-1)%12+12)%12+1
const desInf=n=>{const i=mod12(n);return i===4?7.48:i>=5&&i<=8?20.16:0}
const desSup=n=>({4:4.2,5:-.64,6:4.42,7:6.69})[mod12(n)]||0
// Cierre: el empujador reposa en 23,2 y sube 12,59; el cuerpo solo se mueve cuando lo toca.
// El cabezal del modelo venía en el punto alto de su reglaje: aquí baja hasta dejar 0,5 mm sobre la cápsula cerrada (manual, pág. 499).
const PUNTA9=23.2,SUBE9=12.59,FONDO=6.81,JUEGO9=.18,BAJA9=-5.88,CABEZAL9=/Contrasoporte|Tapa del cabezal|Placa guía de palp|Palpadores|Sensores de cierre|reglaje del cabezal|Mando de apriete del cabezal|Manguera de cables/
// Separación: el pasador sube hasta el fondo de la cápsula cerrada, baja con el cuerpo y sale del segmento antes del giro.
// Largo 46 mm (manual, pág. 394). Punta arriba a 35,8: son 15 mm bajo el borde; el manual pide 15,8 para el tamaño 1.
const PUNTA1=35.79,ABRE=3.6,FUERA1=23
const separador=(p,mal)=>{const t=FUERA1+(PUNTA1-FUERA1)*tramo(p,.06,.22)-ABRE*tramo(p,.34,.52)-(PUNTA1-ABRE-FUERA1)*tramo(p,.52,.61);return mal?Math.min(t,27.5):t}
// Orden en que empiezan a fallar los huecos al mover el vacío: es un ejemplo, no un cálculo.
const TURNO=[.62,.35,.8,.48,.16,.7,.28,.9,.55]
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches

// Luz de estudio pintada en una esfera: se ve a metal pulido y no le cuesta nada al celular.
function superficie(rgb,metal,brillo=1){
 const c=document.createElement('canvas');c.width=c.height=192
 const g=c.getContext('2d'),im=g.createImageData(192,192)
 for(let y=0;y<192;y++)for(let x=0;x<192;x++){
  const u=(x-95.5)/96,v=(95.5-y)/96,z=Math.sqrt(Math.max(0,1-u*u-v*v)),rx=2*u*z,ry=2*v*z,rz=2*z*z-1
  const luz=(a,b,w,h)=>Math.exp(-(((rx-a)/w)**6+((ry-b)/h)**6))*Math.max(0,rz+.45)
  const br=.6*luz(-.46,.52,.32,.085)+.56*luz(.64,.21,.074,.52)+.31*luz(-.81,.15,.048,.52)
  const k=metal?.83+.14*ry+.12*Math.sin(5*rx+rz*3)+.1*v:.71+.22*z+.15*v-.08*u,i=(192*y+x)*4
  for(let j=0;j<3;j++)im.data[i+j]=rgb[j]*k+255*(brillo*br*(metal?.77:.57)+.13*(1-z)**3)
  im.data[i+3]=255
 }
 g.putImageData(im,0,0)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const mapas={inox:superficie([132,141,144],1),satin:superficie([172,177,177],1),oscuro:superficie([72,80,84],1),negro:superficie([44,49,51],1),
 bronce:superficie([176,128,80],1),mecanismo:superficie([98,108,112],1),polvo:superficie([232,214,184]),blanco:superficie([214,216,212]),
 crema:superficie([250,244,228]),tapa:superficie([63,70,70]),ambar:superficie([251,143,32]),choque:superficie([214,52,38]),vidrio:superficie([206,216,218])}
mapas.lamina=superficie([164,158,146],1,.3);mapas.perla=superficie([214,210,200]);mapas.rechazo=mapas.choque;mapas.capsula=mapas.crema

function mitad(r,h,s){
 const p=[];for(let j=0;j<=12;j++){const a=(1-j/12)*PI/2;p.push(new T.Vector2(r*Math.cos(a),s*(h+r*Math.sin(a))))}
 p.push(new T.Vector2(r,-s*.27),new T.Vector2(r-.08,-s*.33),new T.Vector2(r-.26,-s*.33),new T.Vector2(r-.26,s*h))
 return new T.LatheGeometry(s===1?p.reverse():p,26)
}
const script=src=>new Promise((ok,mal)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=mal;document.head.append(s)})
const datos={}
const cargar=k=>datos[k]||=script(k==='rechazo'?'../recorrido/dinamica7.js?v=1':'../recorrido/dinamica.js?v=1')

// Lo que se ve en las fotos de planta y no traen las láminas. El tamaño sale de comparar con las piezas vecinas: es aproximado.
function comoEnPlanta(){
 const r=[],pon=(est,mov,label,base,geos)=>{const m=new T.Mesh(geos.length>1?mergeGeometries(geos):geos[0],new T.MeshBasicMaterial({name:base}));m.userData={est,mov,label:label+(['sep','pasador','tornillo','flecha'].includes(mov)||/^(Ranura|Roscas)/.test(label)?'':' (según foto)')};r.push(m)}
 const en=(g,p,y=0)=>g.rotateY(y).translate(p.x,p.y,p.z),torno=(p,n=32)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n)
 const cabeza=()=>torno([[4.35,0],[4.35,1.5],[4,3],[3.1,4.4],[1.7,5.2],[0,5.4]],24)
 const sello=()=>torno([[0,.9],[3.3,.9],[4.3,0]],24),sellos=[]
 for(let s=1;s<=12;s++){
  pon(s,'upper','Cabezas de columna','perla',[-9.6,9.6].map(x=>en(cabeza(),punto(s,78.4,41.3+desSup(s),x))))
  for(const x of [-9.6,9.6])sellos.push(en(sello(),punto(s,78.4,35.6,x)))
 }
 pon(14,'torre','Sellos de columna','rechazo',sellos)
 pon(14,'torre','Tapa central','mecanismo',[torno([[0,42.4],[53.5,42.4],[56,39.4],[56,37]],96)])
 for(const s of [1,2])pon(s,'sep','Pasadores de separación','satin',Array.from({length:9},(_,i)=>en(torno([[0,-16.9],[.75,-16.9],[.75,-.25],[.5,0],[0,0]],14),punto(s,s===1?102.75:97.25,FUERA1,(i-4)*PASO))))
 const f=new T.Shape(),e=3;f.moveTo(-24.5+e,0);f.lineTo(24.5-e,0);f.quadraticCurveTo(24.5,0,24.5,e);f.lineTo(24.5,14);f.lineTo(12,42);f.quadraticCurveTo(10,46,6,46);f.lineTo(-6,46);f.quadraticCurveTo(-10,46,-12,42);f.lineTo(-24.5,14);f.lineTo(-24.5,e);f.quadraticCurveTo(-24.5,0,-24.5+e,0)
 const caja=new T.ExtrudeGeometry(f,{depth:40,bevelEnabled:true,bevelSize:1,bevelThickness:1,bevelSegments:3,curveSegments:8}).rotateX(-PI/2)
 // La cara recta mira al centro de la torreta.
 pon(3,'sense','Caja de exploración','oscuro',[en(caja,punto(3,71,57),(2-3)*PI/6)])
 pon(5,'','Collar de la tolva','rechazo',[en(torno([[11,0],[17,0],[17,11],[14,16],[11,16]],40),V(183,184,-32))])
 // Tolva: cono grande con tapa, proporción leída en la foto del 30/12/2026. Da los 17 litros del plano (manual, pág. 51).
 pon(5,'','Depósito de polvo','inox',[en(torno([[9.6,0],[11,0],[11,11],[72,141],[74,141],[74,144],[72,144],[72,146.5],[0,148]],72),V(183,205,-32))])
 // Pasadores de extracción (manual, pág. 420): dos, en huecos extremos y opuestos. Largo ilustrativo.
 for(const [i,k] of [[1,1],[2,4]]){
  const a=k*PI/3,x=122.91-R5,z=4*PASO*(i===1?1:-1)
  pon(5,'pasador','Pasador de extracción '+i,'perla',[en(torno([[0,0],[1,0],[1.3,.6],[1.3,71],[.9,72],[0,72]],16),V(R5+x*Math.cos(a)+z*Math.sin(a),46.5,-x*Math.sin(a)+z*Math.cos(a)))])
 }
 // Medido en las fotos del 31/12/2026 sin el disco: dos cámaras recuperadas con las correderas; difieren cerca de 1 unidad.
 const E5=V(R5,0,0),arco=(p,a,b)=>en(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),72,a,b),E5)
 pon(5,'','Cubo del dosificador','satin',[en(torno([[0,54],[24.6,54],[24.6,57.6],[10.9,57.6],[10.6,58.6],[10.6,81.6],[10.9,82],[10.7,83],[5.4,85.6],[0,85.6]],64),E5),en(torno([[0,84],[3.7,84],[3.7,113.6],[2.6,115.3],[0,115.3]],32),E5)])
 pon(5,'','Sello del eje','rechazo',[en(torno([[3.7,87.4],[5.2,85.4],[3.7,85.4]],32),E5)])
 // Seis tornillos del disco: radio medido en la foto (38,5). El número es el orden de apriete, cruzado.
 ;[0,3,1,4,2,5].forEach((h,i)=>{const a=(16+60*h)*PI/180;pon(5,'tornillo','Tornillo del disco '+(i+1),'satin',[en(new T.CylinderGeometry(2.7,2.7,3,6),V(R5+38.5*Math.cos(a),54.4,38.5*Math.sin(a))),en(new T.CylinderGeometry(1.45,1.45,14,16),V(R5+38.5*Math.cos(a),46,38.5*Math.sin(a)))])})
 // Manual, 421: la ranura de la parte de abajo va a 90° de las dos roscas del cubo.
 {const q=(a,r,y)=>V(R5+r*Math.cos(a*PI/180),y,r*Math.sin(a*PI/180));pon(5,'disk','Ranura del disco','negro',[en(new T.BoxGeometry(9,.3,2.6),q(46,36,52.95),-46*PI/180)]);pon(5,'','Roscas del cubo','negro',[136,-44].map(a=>en(new T.CylinderGeometry(1.5,1.5,.3,18),q(a,18,57.7))))}
 // Flechas de ayuda, siempre del lado de la cámara (22° en la mesa).
 {const g=PI/180,R=86,p=(a,r,y)=>V(R5+r*Math.cos(a*g),y,r*Math.sin(a*g)),punta=(a,s)=>{const c=new T.ConeGeometry(4.6,11,20).rotateX(s*PI/2);return c.rotateY(-a*g).translate(R5+R*Math.cos(a*g),52,R*Math.sin(a*g))}
  pon(5,'flecha','Flecha giro','ambar',[new T.TorusGeometry(R,1.5,10,48,64*g).rotateX(PI/2).rotateY(10*g).translate(R5,52,0),punta(-13,-1),punta(57,1)])
  pon(5,'flecha','Flecha baja','negro',[en(new T.CylinderGeometry(3.4,3.4,26,20),p(22,88,134)),en(new T.ConeGeometry(9,17,28).rotateX(PI),p(22,88,113))])}
 // Columnas: suben con los pistones; la camisa se queda quieta.
 const cols=[-113.7,113.7].map(z=>V(181.9,0,z))
 pon(5,'press','Columnas','satin',cols.map(c=>en(torno([[0,-138],[9.6,-138],[9.6,108],[9.2,108.4],[9.2,109.2],[9.6,109.6],[9.6,128.2],[11.1,128.4],[11.1,133.6],[10.6,134.4],[0,138]],48),c)))
 cols.forEach((c,i)=>{
  pon(5,'','Camisa de columna '+(i+1),'mecanismo',[en(torno([[29,-6],[29,22],[25.7,31],[25.7,84.4],[25,85.2],[16,85.2]],64),c)])
  pon(5,'','Aro de columna '+(i+1),'satin',[en(torno([[19,85],[19,86],[14.6,86.6],[14.6,89],[12.4,90],[9.8,90]],48),c)])
  pon(5,'','Sello de columna '+(i+1),'rechazo',[en(torno([[12.4,90],[12,91.4],[9.8,91.8]],48),c)])
 })
 // Anillo de apoyo (manual, págs. 412 y 417): cerrado abajo, recortado del lado de la torreta.
 const plano=(y0,y1,rad,int,abierto)=>{
  const f=new T.Shape(),a=abierto?.62:.61
  f.absarc(0,0,rad,-PI+a,PI-a,false)
  if(abierto){f.lineTo(-int*Math.cos(a),int*Math.sin(a));f.absarc(0,0,int,PI-a,-PI+a,true);f.closePath()}
  else{f.closePath();const h=new T.Path();h.absarc(0,0,int,0,2*PI,true);f.holes.push(h)}
  return new T.ExtrudeGeometry(f,{depth:y1-y0,bevelEnabled:false,curveSegments:64}).rotateX(-PI/2).translate(R5,y0,0)
 }
 pon(5,'','Anillo de apoyo · cuerpo','mecanismo',[plano(14.6,22,72.3,56,false),plano(22,33,72.3,56,true)])
 pon(5,'','Anillo de apoyo · bronce','bronce',[plano(33,41.6,72.3,56,true),plano(41.6,44.6,70.6,57,true)])
 pon(5,'','Anillo de apoyo · patas','satin',[0,57,90,121,-57,-90,-121].map(g=>en(torno([[0,14.6],[3,14.6],[3,10.5],[1.8,10.2],[1.8,6],[4.6,1.2],[4.6,.4],[0,.4]],20),V(R5+67*Math.cos(g*PI/180),0,67*Math.sin(g*PI/180)))))
 return r
}
const CAE=9.6 // lo que baja el pasador al entrar en el disco

export async function crearMaquina(lienzo,avance){
 const ren=new T.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true,powerPreference:'high-performance'})
 const escena=new T.Scene(),cam=new T.PerspectiveCamera(24,1,4,6000),mesa=new T.Group()
 // La mesa va a 45° de los ejes de la cabina. Dosificación atrás, salida de cápsulas al frente (manual, pág. 51; catálogo, C94).
 const giro=new T.Quaternion().setFromAxisAngle(ARRIBA,5*PI/12)
 mesa.quaternion.copy(giro);mesa.position.set(-4,0,45);escena.add(mesa);mesa.updateMatrixWorld()
 const orb=new OrbitControls(cam,lienzo);orb.enableDamping=true;orb.dampingFactor=.09;orb.rotateSpeed=.75;orb.screenSpacePanning=true;orb.zoomToCursor=true;orb.minDistance=30;orb.maxDistance=5600;orb.minPolarAngle=.12;orb.maxPolarAngle=1.95
 const cargador=new GLTFLoader();cargador.setMeshoptDecoder(MeshoptDecoder)
 const gltf=await new Promise((ok,mal)=>cargador.load('maquina.glb?v=1',ok,e=>avance(e.loaded/3989024),mal))
 for(const m of comoEnPlanta())gltf.scene.add(m)
 // El disco de planta es ajustable (catálogo, 1.3.5 a 1.3.8): dos partes. La de arriba se sujeta al cubo con dos tornillos y su altura da la dosis.
 {const d=gltf.scene.children.find(o=>o.userData.label==='Disco dosificador'),parte=(o,k,y,label)=>{const w=new T.Group(),f=new T.Group();w.add(o);w.scale.y=k;w.position.y=y;f.add(w);f.userData={...d.userData,label};return f}
  const alta=parte(d.clone(),.16,46.956,'Disco dosificador, arriba');gltf.scene.add(alta)
  let mat;d.traverse(m=>mat||=m.material)
  const placa=mergeGeometries([new T.LatheGeometry([[11.5,57.7],[30,57.7],[30,54.3],[31,54.3],[31,59.2],[11.5,59.2],[11.5,57.7]].map(q=>new T.Vector2(...q)),64),...[136,-44].map(a=>new T.CylinderGeometry(2.6,2.6,2.8,6).translate(18*Math.cos(a*PI/180),60.6,18*Math.sin(a*PI/180)))]).translate(R5,0,0)
  alta.add(new T.Mesh(placa,mat));gltf.scene.add(parte(d,.7,13.77,'Disco dosificador'))}
 const piezas=[]
 for(const o of [...gltf.scene.children]){
  const u=o.userData;if(!('est' in u)||u.label==='Depósito de polvo'||u.label==='Columnas')continue
  // La cuantización deja escala y posición en la malla: se mueve un grupo que la envuelve.
  const g=new T.Group();g.add(o)
  const mallas=[];o.traverse(m=>{if(m.isMesh){mallas.push(m);m.userData.pieza=g}})
  const vidrio=/vidrio/.test(mallas[0].material.name)
  Object.assign(g,{u,clave:u.est+'|'+(u.mov||'')+'|'+u.label,mallas,alfa:1,meta:1,tono:'',vidrio})
  for(const m of mallas){m.base=u.label==='Cubierta del embudo'?'lamina':m.material.name.split('.')[0];m.capa={}}
  ;(u.est===0?escena:mesa).add(g);piezas.push(g)
 }
 escena.updateMatrixWorld(true)
 for(const g of piezas)g.caja=new T.Box3().setFromObject(g)
 // Materiales: uno compartido por acabado y otro propio cuando la pieza es translúcida.
 const solidos={}
 const solido=k=>solidos[k]||=new T.MeshMatcapMaterial({matcap:mapas[k]||mapas.inox,side:T.DoubleSide})
 function vestir(g){
  const tope=g.vidrio?.13:1,a=g.alfa*tope
  g.visible=a>.012
  if(!g.visible)return
  for(const m of g.mallas){
   const k=g.tono||m.base
   if(a>.985){m.material=solido(k);m.renderOrder=0}
   else{
    const t=m.capa[k]||=new T.MeshMatcapMaterial({matcap:mapas[k]||mapas.inox,side:T.DoubleSide,transparent:true,depthWrite:false})
    t.opacity=a;m.material=t;m.renderOrder=2
   }
  }
 }
 // Cápsulas: 12 segmentos x 18 huecos. La del centro va en ámbar para poder seguirla.
 const gT=mitad(1.78,2.56,1),gC=mitad(1.56,5.25,-1),N=216
 const lote=(geo,k,n)=>{const m=new T.InstancedMesh(geo,solido(k),n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);mesa.add(m);return m}
 const tapas=lote(gT,'tapa',N),guias=lote(gT,'ambar',30),cuerpos=lote(gC,'crema',N),dosis=lote(new T.CylinderGeometry(1.23,1.23,4.8,16),'polvo',N),pastas=lote(new T.CylinderGeometry(1.32,1.32,1,16),'polvo',108)
 const M=new T.Matrix4(),Q=new T.Quaternion(),E=V(1,1,1),CERO=new T.Matrix4().makeScale(0,0,0)
 const poner=(m,i,p,q,s=E)=>m.setMatrixAt(i,p?M.compose(p,q||Q.identity(),s):CERO)

 let n=0,vel=1,marcha=true,paso={},vuelo=null,ancho=1,alto=1,margen={abajo:0,izq:0},desfase=0,ajuste=0,vacio=0,aplasta=0,choca=false,arrastre=0,anclas=null,fase=-1,abre=1,alza=0,reposo=0,tiempo=0,inicio=0,caida=[CAE,CAE]
 const periodo=4.2

 function girar5(g,a,z=0){g.rotation.y=a;g.position.x+=R5-R5*Math.cos(a)-z*Math.sin(a);g.position.z+=z+R5*Math.sin(a)-z*Math.cos(a)}
 function mover(){
  const modo=paso.modo||'ciclo',at=Math.floor(n);let p=n-at
  const r=modo==='ciclo'?suave((p-.62)/.38):0,f=modo==='ciclo'?pulso(p,.08,.27,.34,.54):0
  let sube7=0,sube10=0,filaR=null,filaS=null,e=0
  if(modo==='rechazo'&&typeof rechazo3D!=='undefined'){
   const D=rechazo3D,m=[[0,0],[.2,20],[.55,175],[.88,D.fin],[1,D.ms[D.frames]]],j=Math.max(1,m.findIndex(x=>p<=x[0])),a=m[j-1],b=m[j]
   const ms=a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0]);let k=D.ms.findIndex(x=>x>ms);k=k<1?D.frames-1:k-1
   e=lim((ms-D.ms[k])/(D.ms[k+1]-D.ms[k]));filaR=[D.datos.subarray(22*k,22*k+22),D.datos.subarray(22*k+22,22*k+44)]
   sube7=filaR[0][0]+(filaR[1][0]-filaR[0][0])*e
  }
  if(modo==='salida'&&typeof descarga!=='undefined'){
   const x=p*descarga.frames,k=Math.min(descarga.frames-1,Math.floor(x));e=x-k
   filaS=[descarga.datos.subarray(127*k,127*k+127),descarga.datos.subarray(127*k+127,127*k+254)];sube10=filaS[0][0]+(filaS[1][0]-filaS[0][0])*e
  }
  const corrido=desfase*PI/180
  // El punzón baja 8,9 unidades antes de tocar la cara del disco. Si el hueco no está, ahí se queda.
  const fuera=!paso.pasadores&&Math.abs(desfase)>.6,baja5=fuera?Math.min(13*f,8.9):13*f
  const golpe=fuera&&13*f>8.7;
  // Pasado el juego de 0,5 mm, lo que siga subiendo el empujador lo paga la cápsula.
  aplasta=Math.max(0,ajuste-JUEGO9);const apriete=aplasta>.2&&modo==='ciclo'&&p>.262&&p<.36;choca=golpe||apriete
  for(const g of piezas){
   if(!g.visible&&g.meta<.01)continue
   const {est,mov}=g.u;g.position.set(0,0,0);g.rotation.set(0,0,0)
   if(est===0)continue
   if(mov==='upper'||mov==='lower'||mov==='torre'){
    g.rotation.y=-(at+r)*PI/6
    if(mov==='upper')g.position.y=(1-r)*desSup(est+at)+r*desSup(est+at+1)-desSup(est)
    if(mov==='lower')g.position.copy(punto(est+at+r,(1-r)*desInf(est+at)+r*desInf(est+at+1)-desInf(est),0))
   }else if(mov==='lift'||mov==='opcional')g.position.y=est===7?(modo==='rechazo'?sube7:12.5*f):est===9?SUBE9*f+ajuste:est===12?19*f:modo==='salida'?sube10:32*f
   else if(mov==='sense')g.position.y=est===9?0:-6*f
   else if(mov==='mag')g.position.y=-3*pulso(p,.04,.16,.4,.58)
   else if(mov==='vac')g.position.y=1.4*pulso(p,.25,.32,.5,.6)
   else if(mov==='sep')g.position.y=separador(p,vacio>0)-FUERA1
   else if(mov==='slide')g.position.copy(punto(est,-7*pulso(p,.02,.16,.3,.5),0))
   else if(mov==='press')g.position.y=-baja5+(golpe?Math.sin(tiempo*70)*.25:0)
   else if(mov==='screw')girar5(g,n*2*PI,-26.3)
   else if(mov==='drive'){const a=n*2*PI/3;g.rotation.x=a;g.position.y=70*(Math.cos(a)-1);g.position.z=70*Math.sin(a)}
   if(est===9&&CABEZAL9.test(g.u.label))g.position.y=BAJA9+(/Palpadores/.test(g.u.label)?1.4:0)
   if(mov==='gate0')g.position.copy(punto(5,DES5*pulso(p,0,.07,.55,.61),0))
   if(mov==='pasador')g.position.y=caida[g.u.label.at(-1)-1]+(paso.tornillos==='aprietan'&&fase===2?5-5*Math.cos(tiempo*4):0)
   if(g.u.label==='Disco dosificador, arriba')g.position.y+=alza-(paso.ranura?1.4*(1-suave(lim((((tiempo-inicio)%((paso.sync||[9]).reduce((a,b)=>a+b)+1.4))-paso.sync[0]-.3)/1.6))):0)
   if(mov==='flecha'){if(/giro/.test(g.u.label))girar5(g,.13*Math.sin(tiempo*2.4));else g.position.y=6*Math.cos(tiempo*3.2)}
   if(mov==='tornillo'){const i=g.u.label.at(-1)-1,x=paso.tornillos;girar5(g,r*PI/3+corrido);g.position.y+=x==='entran'?1.6+42*(1-g.baja):x==='flojos'?1.6:x==='aprietan'?1.6*(1-g.baja):0}
   if(paso.capas){const i=paso.capas.findIndex(([x])=>x.test(g.clave));if(i>0)g.position.y+=paso.capas[i][1]*(1-suave(lim(abre*(paso.capas.length-1)*1.04-i+1)))}
   // Al cuadrar, los seis tornillos están flojos: gira el disco y lo de abajo se queda quieto.
   if(/^(disk|gate)/.test(mov))girar5(g,r*PI/3+(paso.pasadores&&!/Disco dosificador|Anillo de/.test(g.u.label)?0:corrido))
   if(g.viaje){const k=g.lejos||0;mov==='lower'?g.position.add(punto(est+at+r,46*k,0)):g.position.y+=(mov==='upper'?46:92)*k}
  }
  // Cápsulas en la torreta
  let a=0,b=0,c=0,d=0
  const falla=paso.falla,hayTorreta=!paso.fuera&&!['estribo','zapata','motor','motor5'].includes(paso.vista),haySalida=[0,10,10.5].includes(paso.cam?.[0])
  if(hayTorreta)for(let s=1;s<=12;s++){
   const S=mod12(s+at),st=S+r,rI=(1-r)*desInf(S)+r*desInf(S+1),yS=42.6+(1-r)*desSup(S)+r*desSup(S+1)
   for(let i=0;i<18;i++){
    const L=i<9?1:2,R=L===1?102.75:97.25,dx=(i%9-4)*PASO,guia=i===4,malo=S>=L&&Math.abs(vacio)>TURNO[i%9],entera=malo||(falla==='entera'&&guia)||(paso.modo==='rechazo'&&S===7)
    let yT=yS,yC=39,rC=R+rI,vT=S>=L&&S<=9+L,vC=vT,q=null,extra=null
    if(falla==='vacia'&&guia)vT=vC=false
    if(S===L){yT=60-17.4*tramo(p,.02,.24);yC=yT-ABRE*tramo(p,.34,.52);if(p<.02)vT=vC=false}
    if(S<L)vT=vC=false
    if(entera){yC=yT;rC=R}
    let forma=null
    if(malo&&vacio>0&&S===L){yC=yT-ABRE*tramo(p,.34,.41)+3.1*tramo(p,.42,.47)-.9*pulso(p,.47,.5,.5,.55);rC=R}
    if(S===9){yC=Math.max(39,PUNTA9+ajuste+SUBE9*tramo(p,.08,.27)+FONDO);const sobra=Math.max(0,yC-yS),alza=Math.min(JUEGO9,sobra),mella=sobra-alza;yT+=alza;yC=Math.min(yC,yT);if(mella>0)forma=V(1+.13*mella,1-mella/FONDO,1+.13*mella)}
    if(S>9)yC=yT+Math.min(0,ajuste)
    if(S===7&&paso.modo==='rechazo'&&filaR)vT=vC=false
    if(entera&&(falla||malo)&&S>=7){if(S===7&&p<.62){const v=tramo(p,.2,.5);yT=yC=yS+26*v;extra=2*v}else vT=vC=false}
    if(S===9+L&&vT){
     if(paso.modo==='salida'||!haySalida)vT=vC=false
     else{const u=tramo(p,.1,.3),w=lim((p-.27)/.33);yT=yC=42.6+16*u-30*w*w;extra=62*w;if(w>0)q=new T.Quaternion().setFromAxisAngle(punto(S+3,1,0),PI/2*suave(w*2));if(p>.6)vT=vC=false}
    }
    const o=extra||0
    if(vT)guia?poner(guias,b++,punto(st,R+o,yT,dx),q):poner(tapas,a++,punto(st,R+o,yT,dx),q)
    if(vC)poner(cuerpos,c++,punto(st,rC+o,yC,dx),q,forma||E)
    if(vC&&!entera&&!fuera&&S>=5&&S<9){const m=S===5?tramo(p,.12,.27):1;if(m>0)poner(dosis,d++,punto(st,rC,50.9-14.4*m,dx))}
   }
  }
  // Con los datos calculados, las cápsulas de la estación 7 y de la salida siguen la física del recorrido.
  if(filaR)for(let i=0,j=0;i<18;i++){
   const [P,U]=filaR,eje=-5*PI/6,base=new T.Quaternion().setFromAxisAngle(ARRIBA,eje),k=[4,11,15].indexOf(i)
   if(k<0){const L=i<9?102.75:97.25;poner(i===4?guias:tapas,i===4?b++:a++,punto(7,L,49.29,(i%9-4)*PASO));continue}
   const x=1+7*k,v=q=>P[x+q]+(U[x+q]-P[x+q])*e
   const pos=V(v(0),v(1),v(2)).applyAxisAngle(ARRIBA,eje)
   const q=base.clone().multiply(new T.Quaternion(...P.subarray(x+3,x+7)).slerp(new T.Quaternion(...U.subarray(x+3,x+7)),e))
   if(v(1)<-2.8)continue
   poner(k===0?guias:tapas,k===0?b++:a++,pos,q);poner(cuerpos,c++,pos,q)
  }
  if(filaS)for(let i=0;i<18;i++){
   const [P,U]=filaS,eje=(2-10.5)*PI/6,x=1+7*i,v=q=>P[x+q]+(U[x+q]-P[x+q])*e
   const q=new T.Quaternion().setFromAxisAngle(ARRIBA,eje).multiply(new T.Quaternion(...P.subarray(x+3,x+7)).slerp(new T.Quaternion(...U.subarray(x+3,x+7)),e))
   const pos=V(v(0),v(1),v(2)).applyAxisAngle(ARRIBA,eje).add(V(0,1.235,0).applyQuaternion(q))
   if(v(2)<-206)continue
   poner(i===4||i===13?guias:tapas,i===4||i===13?b++:a++,pos,q);poner(cuerpos,c++,pos,q)
  }
  // Pastillas de polvo que se van formando en los huecos del disco
  let z=0
  if(paso.vista==='dosis')for(let j=0;j<5;j++){
   const th=(j+1+r)*PI/3+corrido,h=[2.2,3,3.7,4.3,4.8][j]
   for(let i=0;i<18;i++){
    const vx=(i<9?122.91:117.41)-R5,vz=(i%9-4)*PASO,co=Math.cos(th),si=Math.sin(th),hh=j&&!fuera?h-(h-[2.2,3,3.7,4.3,4.8][j-1])*(1-f)*(p<.4?1:0):h
    poner(pastas,z++,V(R5+vx*co+vz*si,45.95+hh/2,-vx*si+vz*co),null,V(1,hh,1))
   }
  }
  for(const [m,k] of [[tapas,a],[guias,b],[cuerpos,c],[dosis,d],[pastas,z]]){m.count=k;m.instanceMatrix.needsUpdate=true}
  // Todo lo que choca se pone rojo en el instante del golpe.
  if(apriete!==mover.apriete){mover.apriete=apriete;for(const g of piezas)if(/Empujadores/.test(g.clave)){g.tono=apriete?'choque':paso.luz?.test(g.clave)?'ambar':'';vestir(g)}}
  if(paso.desfase||golpe!==mover.antes){
   mover.antes=golpe
   for(const g of piezas)if(/Compresión \d$|^5\|press\|Traspaso/.test(g.clave)){const t=golpe?'choque':paso.luz?.test(g.clave)?'ambar':'';if(t!==g.tono){g.tono=t;vestir(g)}}
  }
 }

 // Explorar libre: una parte sola, a través de las demás u oculta.
 const PARTES={
  entrada:g=>[1,2].includes(g.est)&&!/^(upper|lower|vac)$/.test(g.mov||''),separa:g=>g.mov==='vac',
  dosifica:g=>g.est===5&&!/^(upper|lower)$/.test(g.mov||'')&&!/Accionamiento · (correa|embrague|polea|reductor|rueda)/.test(g.label),
  rechazo:g=>g.est===7&&!/^(upper|lower)$/.test(g.mov||''),cierre:g=>g.est===9&&!/^(upper|lower)$/.test(g.mov||''),
  salida:g=>[10,11].includes(g.est)&&!/^(upper|lower)$/.test(g.mov||''),torreta:g=>/^(upper|lower|torre)$/.test(g.mov||''),
  motriz:g=>[13,14].includes(g.est)&&g.mov!=='torre'||/Accionamiento · (correa|embrague|polea|reductor|rueda)/.test(g.label),
  electrico:g=>g.est===0&&/Panel|Armario/.test(g.label)}
 const parteDe=u=>Object.keys(PARTES).find(k=>PARTES[k](u))||null
 let conPuertas=true
 // Qué se ve en cada paso
 function metaDe(g){
  const b=metaBase(g)
  if(!conPuertas&&paso.vista==='inicio'&&g.u.est===0&&/Protecciones|Marcos/.test(g.u.label))return 0
  const q=paso.libre&&paso.modoVer;if(!q||q==='normal'||['opcional','flecha','pasador','tornillo'].includes(g.u.mov)||g.u.label==='Vástago sin identificar')return b
  const mia=PARTES[paso.libre](g.u)
  return q==='sola'?(mia?1:0):q==='tras'?(mia?1:Math.min(b,.12)):mia?0:b
 }
 function metaBase(g){
  const {est,mov,label}=g.u,k=g.clave,v=paso.vista,turno=['upper','lower','torre'].includes(mov)
  if(label==='Vástago sin identificar')return 0
  if(mov==='pasador')return paso.pasadores?1:0
  if(mov==='flecha')return paso.flecha&&label.includes(paso.flecha)?1:0
  if(mov==='tornillo')return v==='montaje'&&paso.tornillos?1:0
  if(v==='montaje'&&paso.velo?.test(k))return .3
  if(paso.fuera?.some(x=>x.test(k)))return 0
  if(mov==='opcional')return v==='cilindros'&&est===10?1:0
  if(paso.sin?.test(k))return 0
  const luz=paso.luz?.test(k)
  if(paso.rayos&&(mov==='upper'||mov==='lower'))return luz?1:.2
  if(paso.solo&&est===5)return luz?1:/^(press|disk)/.test(mov)?.1:.16
  if(v==='entera')return est===0&&/Protecciones/.test(label)?1:1
  if(v==='inicio')return est===0?(/Bastidor|Mesa/.test(label)?1:/Protecciones|Panel|Armario/.test(label)?1:.5):1
  if(v==='panel')return est===0?(/Protecciones/.test(label)?1:/Panel|Bastidor|Mesa|Armario|Marcos|Montantes|Cubierta/.test(label)?1:0):1
  if(v==='motor')return est===13?1:est===0?(/Bastidor/.test(label)?.13:/Mesa/.test(label)?.16:0):est===14?(mov==='torre'?.3:.5):turno?.16:est===5?.08:0
  if(v==='motor5')return est===5?(/Accionamiento/.test(label)?1:/^(press|disk)/.test(mov)?.4:.13):0
  if(v==='torreta')return est===0?0:turno||est===14?1:est===13?0:/Depósito|Tubo|Conducto|Accionamiento|Manguera/.test(label)?.12:1
  if(v==='dosis')return est===5?(luz?1:/Disco dosificador|Anillo de (cubierta|junta)|Brida/.test(label)?.2:/^gate/.test(mov)?.75:mov==='press'&&/Compresión|Traspaso/.test(label)?1:/Guía de punzones|Portapunzones/.test(label)?.14:label==='Anillo base'?.5:0):turno?1:est===14?1:0
  if(v==='estacion5')return est===5?(/Accionamiento/.test(label)?.1:/(Camisa|Aro|Sello) de columna/.test(label)?.14:/Anillo de apoyo/.test(label)?.3:/Cubierta del disco|Anillo de polvo|Chapas/.test(label)?.3:/Depósito|Tubo/.test(label)?(luz?1:.35):1):turno||est===14?1:0
  if(v==='montaje')return est===5?(/Accionamiento/.test(label)?.1:1):turno||est===14?1:0
  if(v==='estribo'||v==='zapata')return luz?1:0
  if(v==='segmentos')return turno||est===14?1:0
  if(turno||est===14&&mov==='torre')return luz||est!==14?1:1
  const propias=paso.est===10.5||paso.cam?.[0]===10.5?[10,11]:paso.cam?.[0]===1?[1,2]:[paso.cam?.[0]]
  if(mov==='salidaComun')return propias.includes(10)?(paso.velo?.test(k)?.14:1):0
  if(!propias.includes(est))return 0
  return luz?1:paso.velo?.test(k)?.14:1
 }

 function encuadre(c){
  const [e,r,h,R,az,el,z]=c,centro=e?punto(e,r,h):V(r,h,z||0),dir=punto(e&&az<4&&az>-4?e+az:az,1,el).normalize()
  if(z===undefined)mesa.localToWorld(centro);dir.applyQuaternion(giro)
  // El tamaño útil descuenta la ficha de texto.
  const uh=Math.max(.3,1-margen.abajo/alto),uw=Math.max(.3,1-margen.izq/ancho),t=Math.tan(cam.fov*PI/360)
  return {centro,dir,dist:R/t/Math.min(uh,uw*ancho/alto)*1.12}
 }
 function volar(c,ms=1500){
  const f=encuadre(c),ini={centro:orb.target.clone(),dir:cam.position.clone().sub(orb.target),dist:0};ini.dist=ini.dir.length();ini.dir.normalize()
  // Al entrar directo a un paso la cámara aún no tiene sitio: se coloca sin vuelo.
  if(quieto||ms===0||!(ini.dist>.01)){orb.target.copy(f.centro);cam.position.copy(f.centro).addScaledVector(f.dir,f.dist);orb.update();vuelo=null;return}
  vuelo={ini,fin:f,t:0,ms};orb.enabled=false
 }
 const esf=new T.Spherical(),a1=new T.Spherical()
 function tick(dt){
  if(!vuelo)return
  vuelo.t+=dt*1000;const k=lim(vuelo.t/vuelo.ms),s=k<.5?4*k*k*k:1-(-2*k+2)**3/2,{ini,fin}=vuelo
  esf.setFromVector3(ini.dir);a1.setFromVector3(fin.dir)
  let da=a1.theta-esf.theta;da-=2*PI*Math.round(da/2/PI)
  const alza=Math.sin(PI*s)*Math.min(.35,ini.centro.distanceTo(fin.centro)/500)
  const dir=V().setFromSphericalCoords(1,esf.phi+(a1.phi-esf.phi)*s-alza*.4,esf.theta+da*s)
  orb.target.lerpVectors(ini.centro,fin.centro,s)
  cam.position.copy(orb.target).addScaledVector(dir,Math.exp(Math.log(ini.dist)*(1-s)+Math.log(fin.dist)*s)*(1+alza))
  cam.lookAt(orb.target)
  if(k===1){vuelo=null;orb.enabled=true}
 }
 function medir(){
  ancho=lienzo.clientWidth||innerWidth;alto=lienzo.clientHeight||innerHeight
  ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(ancho,alto,false)
  cam.aspect=ancho/alto;cam.setViewOffset(ancho,alto,-margen.izq/2,margen.abajo/2,ancho,alto);cam.updateProjectionMatrix()
 }
 function anclar(){
  anclas=null
  if(!paso.nombre||!paso.luz)return
  // Ancla el nombre a la pieza iluminada más cercana al centro de la vista.
  const c=encuadre(paso.cam).centro;let mejor=null,dm=1e9
  for(const g of piezas)if(g.meta>(paso.ancla?.01:.5)&&(paso.ancla||paso.luz).test(g.clave)){const q=g.caja.getCenter(V()),d=q.distanceTo(c);if(d<dm){dm=d;mejor=g}}
  if(mejor){const q=mejor.caja.getCenter(V());q.y=mejor.caja.max.y;anclas={g:mejor,q,y:mejor.caja.max.y}}
 }
 async function mostrar(p,ms){
  if(p.modo==='rechazo'||p.modo==='salida')await cargar(p.modo).catch(()=>{})
  const mv=p.saca||p.mete
  if(mv&&!p.luz)p={...p,luz:new RegExp(mv.map(x=>x.source).join('|'))}
  paso=p;fase=-1;abre=p.capas?0:1;alza=0;desfase=0;ajuste=0;vacio=0;inicio=tiempo+(ms?ms/1000-.3:0);caida=p.pasadores==='puestos'?[0,0]:[CAE,CAE]
  for(const g of piezas)g.viaje=mv?1+mv.findIndex(x=>x.test(g.clave)):0
  for(const g of piezas){g.meta=metaDe(g);g.tono=p.luz?.test(g.clave)?'ambar':'';if(ms===0)g.alfa=g.meta;else if(g.meta>.01&&g.alfa<.02)g.alfa=.02;vestir(g)}
  if(p.modo)n=Math.floor(n)
  if(p.hasta!=null){n=Math.floor(n);marcha=false}else if(p.fijo!=null){n=Math.floor(n)+p.fijo;marcha=false}else marcha=true
  volar(p.cam,ms);anclar()
 }
 let antes=performance.now(),alMover=()=>{},perdidos=0
 function cuadro(t){
  requestAnimationFrame(cuadro)
  const real=(t-antes)/1000,dt=Math.min(.05,real);antes=t;if(document.hidden)return
  tiempo+=dt
  const lento=paso.modo==='rechazo'?1.45:paso.modo==='salida'?2.4:paso.vista==='entera'||paso.vista==='inicio'?.62:1
  if(arrastre){n+=arrastre;arrastre=0;reposo=1.6}
  else if(reposo>0)reposo-=dt
  else if(marcha&&!quieto)n+=dt*vel/(periodo*lento)
  else if(paso.hasta!=null){const c=Math.max(0,tiempo-inicio)%6.5;n=Math.floor(n)+paso.hasta*(quieto?1:suave(lim((c-.5)/2.6)))}
  if(n<0)n+=120
  if(paso.pasadores)for(const i of [0,1]){const v=paso.pasadores,meta=v==='arriba'||v==='uno'&&i?CAE:v==='puestos'||Math.abs(desfase)<.3?0:CAE;caida[i]=meta?Math.min(CAE,caida[i]+dt*40):Math.max(0,caida[i]-dt*(26-7*i))}
  // Piezas que salen o entran, una detrás de otra, y se repite con calma.
  const mv=paso.saca||paso.mete,ritmo=paso.sync,vuelta=ritmo?ritmo.reduce((a,b)=>a+b)+(paso.hasta==null?1.4:0):0
  {
   const c=Math.max(0,tiempo-inicio)%(vuelta||1);let f=-1
   if(paso.capas)f=abre>.985?-1:Math.min(paso.capas.length-1,1+Math.floor(abre*(paso.capas.length-1)*1.04))
   else if(ritmo){f=0;let s=ritmo[0];while(f<ritmo.length-1&&(quieto||c>=s))s+=ritmo[++f]}
   if(f!==fase){fase=f;const re=paso.capas?paso.capas[f]?.[0]:paso.luces?.[f];if(paso.capas||paso.luces)for(const g of piezas){g.tono=re?.test(g.clave)?'ambar':'';vestir(g)}}
   if(ritmo&&paso.tornillos)for(const g of piezas)if(g.u.mov==='tornillo'){
    const i=g.u.label.at(-1)-1,k=quieto?1:lim(paso.tornillos==='entran'?(c-ritmo[0]-.2-.25*i)/.9:(c-ritmo[0]-.6*i)/.55);g.baja=suave(k)
    if(paso.tornillos==='entran'){const a=quieto?1:lim(k*4)*(1-lim((c-vuelta+.5)/.4));if(Math.abs(a-g.alfa)>.004){g.alfa=a;vestir(g)}}
   }
  }
  if(mv){
   const cada=mv.length>6?.22:.5,total=.5+cada*(mv.length-1)+1.5,fin=vuelta||total+3.2,c=Math.max(0,tiempo-inicio)%fin
   for(const g of piezas)if(g.viaje){
    const x=quieto?(paso.saca?.45:1):suave(lim((c-.5-cada*(g.viaje-1))/1.5)),vuelve=quieto?0:lim((c-fin+.5)/.5)
    g.lejos=paso.saca?(vuelve?0:x):(vuelve?0:1-x)
    const a=paso.saca?(vuelve||1-lim((x-.55)/.4)):(vuelve?1-vuelve:lim(x/.35)),v=g.vidrio?a*g.meta:a
    if(Math.abs(v-g.alfa)>.004){g.alfa=v;vestir(g)}
   }
  }
  for(const g of piezas)if(!g.viaje&&!(paso.tornillos==='entran'&&g.u.mov==='tornillo')&&Math.abs(g.meta-g.alfa)>.002){g.alfa+=(g.meta-g.alfa)*Math.min(1,dt*7);if(Math.abs(g.meta-g.alfa)<.01)g.alfa=g.meta;vestir(g)}
  mover();tick(dt)
  if(!vuelo){orb.autoRotate=!!paso.ronda&&!quieto;orb.autoRotateSpeed=.55;orb.update()}
  ren.render(escena,cam)
  let etiqueta=null
  if(anclas&&anclas.g.alfa>.25){const q=anclas.q.clone();q.y=anclas.y;q.add(anclas.g.position.clone().applyQuaternion(giro)).project(cam);if(q.z<1)etiqueta=[(q.x+1)*ancho/2,(1-q.y)*alto/2]}
  let numeros=null
  if(paso.numeros){const lado=V().setFromMatrixColumn(cam.matrixWorld,0);numeros=paso.numeros.map(([x,,borde])=>{
   const g=piezas.find(g=>x.test(g.clave)),q=g.caja.getCenter(V());if(borde)mesa.localToWorld(q.set(R5,(g.caja.min.y+g.caja.max.y)/2,0));else q.y=g.caja.max.y
   q.addScaledVector(lado,borde||0).add(g.position.clone().applyQuaternion(giro)).project(cam);return [(q.x+1)*ancho/2,(1-q.y)*alto/2,g.alfa,paso.tornillos==='aprietan'&&fase>0&&g.baja>.05]})}
  alMover({n,choca,etiqueta,volando:!!vuelo,fase,numeros,caida,desfase})
  // Si el celular va corto, se baja la resolución antes que la fluidez.
  if(real>.045&&!document.hidden)perdidos++;else perdidos=Math.max(0,perdidos-.5)
  if(perdidos>40&&ren.getPixelRatio()>1){ren.setPixelRatio(Math.max(1,ren.getPixelRatio()-.5));ren.setSize(ancho,alto,false);perdidos=0}
 }
 const rayo=new T.Raycaster()
 function tocar(x,y){
  rayo.setFromCamera({x:x/ancho*2-1,y:1-y/alto*2},cam)
  const m=piezas.filter(g=>g.visible&&g.alfa>.3&&!g.vidrio&&g.u.mov!=='flecha').flatMap(g=>g.mallas)
  // El rayo usa la cámara con desplazamiento de vista, igual que la imagen.
  const h=rayo.intersectObjects(m,false)[0];if(!h)return null
  const g=h.object.userData.pieza,{est,mov,label,ref}=g.u
  const S=['upper','lower'].includes(mov)?mod12(est+Math.floor(n)):est
  const tono=g.tono;g.tono='ambar';vestir(g);setTimeout(()=>{g.tono=tono===g.tono?tono:tono;vestir(g)},1400)
  return {est:S,label,ref,parte:parteDe(g.u),libre:paso.libre}
 }
 // Doble toque: se acerca al punto tocado.
 let ult=null
 lienzo.addEventListener('pointerup',e=>{const a=ult;ult=[e.clientX,e.clientY,e.timeStamp];if(!a||e.timeStamp-a[2]>340||Math.hypot(e.clientX-a[0],e.clientY-a[1])>24)return;ult=null
  rayo.setFromCamera({x:e.clientX/ancho*2-1,y:1-e.clientY/alto*2},cam);const h=rayo.intersectObjects(piezas.filter(g=>g.visible&&g.alfa>.3&&!g.vidrio).flatMap(g=>g.mallas),false)[0];if(!h)return
  const d=cam.position.clone().sub(orb.target),l=d.length();d.normalize();vuelo={ini:{centro:orb.target.clone(),dir:d,dist:l},fin:{centro:h.point.clone(),dir:d.clone(),dist:Math.max(45,l*.5)},t:0,ms:quieto?1:650};orb.enabled=false})
 // Cambia lo que se ve sin mover la cámara.
 const revisa=()=>{for(const g of piezas){g.meta=metaDe(g);if(g.meta>.01&&g.alfa<.02)g.alfa=.02;vestir(g)}}
 medir();new ResizeObserver(()=>{medir();if(paso.cam&&!vuelo)volar(paso.cam,0)}).observe(lienzo)
 for(const g of piezas)vestir(g)
 requestAnimationFrame(cuadro)
 return {mostrar,tocar,volar,piezas,aislable:k=>!!PARTES[k],ver(m){paso={...paso,modoVer:m};revisa()},puertas(v){conPuertas=v;revisa()},
  empujar(d){arrastre+=d},pausa(x){marcha=x??!marcha;return marcha},
  fase(x){n=x},get n(){return n},
  set desfase(x){desfase=x},set abre(x){abre=x},set alza(x){alza=x},set ajuste(x){ajuste=x},set vacio(x){vacio=x},get choca(){return choca},
  set alMover(f){alMover=f},
  margenes(m){margen=m;medir()},
  situar(c){volar(c,0)},
  adelanta(s){for(const g of piezas)if(!g.viaje){g.alfa=g.meta;vestir(g)}tiempo+=s;if(desfase===0)caida=paso.pasadores==='arriba'?[CAE,CAE]:[0,paso.pasadores==='uno'?CAE:0]}}
}
