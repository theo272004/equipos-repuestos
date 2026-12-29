// La cámara sigue un orificio de la primera línea. Se conserva el sistema local del modelo.
// El ámbar es una ayuda de seguimiento en proyección, no un material de fabricación.
// C155. Coordenadas relativas de la proyección en reposo, no son carreras de leva.
// Eje del disco dosificador y su recorrido, medidos en C92, C94 y C191.
const R5=182.51,DES5=2.62
function girar5(o,a,z=0){o.rotation.y=a;o.position.x+=R5-R5*Math.cos(a)-z*Math.sin(a);o.position.z+=z+R5*Math.sin(a)-z*Math.cos(a)}
function desfaseInferior(n){const i=(n-1)%12+1;return i===4?7.48:i>=5&&i<=8?20.16:0}
function desfaseSuperior(n){return ({4:4.2,5:-.64,6:4.42,7:6.69})[(n-1)%12+1]||0}
let baseGLB
async function modeloCompartido(loader){
 if(!baseGLB)baseGLB=new loader().loadAsync(files['GKF2600.glb']||'GKF2600.glb?v=reposo1').catch(err=>{baseGLB=null;throw err})
 return (await baseGLB).scene.clone(true)
}
async function seguidor3D(){
 const [T,{OrbitControls},{GLTFLoader}]=await Promise.all([import('three'),import('orbit'),import('loader')])
 const machine=await modeloCompartido(GLTFLoader),stage=$('drawing'),base=new T.Scene(),mark=new T.Scene()
 const cam=new T.OrthographicCamera(-60,60,60,-60,.5,2000),renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
 const view=renderer.domElement,controls=new OrbitControls(cam,view),vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 controls.enableDamping=false;controls.minZoom=.2;controls.maxZoom=9;controls.screenSpacePanning=true
 renderer.setClearColor(0xffffff);renderer.autoClear=false
 const light=(scene)=>{let d=new T.DirectionalLight(0xffffff,2.05);d.position.set(-50,95,52);scene.add(new T.HemisphereLight(0xffffff,0xf4eee2,1.9),d)}
 light(base);light(mark);base.add(machine)
 const lote=crearLote(T,base,cam,controls,vec)
 let corteGuia=false
 const plano=new T.Plane()
 renderer.localClippingEnabled=true
 let stageParts=[],edge=new T.LineBasicMaterial({color:0x383d39,transparent:true,opacity:.72}),weak=new T.LineBasicMaterial({color:0x696d67,transparent:true,opacity:.3})
 const white=new T.MeshStandardMaterial({color:0xe1e3df,roughness:.95,metalness:.07,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
 const glass=new T.MeshStandardMaterial({color:0xe7e9e8,transparent:true,opacity:.21,depthWrite:false})
 const motion=new T.MeshStandardMaterial({color:0x92988f,roughness:.83,metalness:.12,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
 machine.traverse(o=>{if(o.isMesh){stageParts.push(o);o.visible=false;o.material=white}})
 
 function shell(r,cy,up,color){
  let profile=[]
  for(let i=0;i<=12;i++){let a=(1-i/12)*Math.PI/2;profile.push(new T.Vector2(r*Math.cos(a),up*(cy+r*Math.sin(a))))}
  profile.push(new T.Vector2(r,up*-.33),new T.Vector2(r-.13,up*-.33),new T.Vector2(r-.13,up*cy))
  let obj=new T.Mesh(new T.LatheGeometry(profile,48),new T.MeshStandardMaterial({color,roughness:.44,side:T.DoubleSide}))
  let rim=new T.Mesh(new T.TorusGeometry(r,.057,8,48),new T.MeshBasicMaterial({color:0x6a370c}))
  rim.rotation.x=Math.PI/2;rim.position.y=-.33*up;obj.add(rim)
  mark.add(obj);return obj
 }
 let tapa=shell(1.78,2.56,1,0xf5a032),cuerpo=shell(1.56,5.25,-1,0xf8c375)
 const otraTapa=shell(1.78,2.56,1,0xa4aaa2),otroCuerpo=shell(1.56,5.25,-1,0xd0d4ce)
 let dose=new T.Mesh(new T.CylinderGeometry(1.23,1.23,4.8,40),new T.MeshStandardMaterial({color:0x875821}));mark.add(dose)
 const station=(z,r,h,dx=0)=>{let a=(2-z)*Math.PI/6;return vec(-Math.sin(a)*r+dx*Math.cos(a),h,-Math.cos(a)*r-dx*Math.sin(a))}
 let id='',z=0,height=90,zoomCenter,active=[],pending=false,caseId=0
 let overlay=document.createElementNS('http://www.w3.org/2000/svg','svg')
 overlay.setAttribute('class','labels3d')
 function caption(obj,name,side,dy){
  if(!obj.visible)return ''
  let p=obj.position.clone().project(cam),w=stage.clientWidth,h=stage.clientHeight
  let x=(p.x+1)*w/2,y=(1-p.y)*h/2
  if(x<0||y<0||x>w||y>h)return ''
  let x2=side<0?Math.min(x-30,w*.22):Math.max(x+30,w*.78),y2=Math.min(h-15,Math.max(17,y+dy))
  if(x2<65||x2>w-65)return ''
  let align=side<0?'end':'start',at=x2+side*7
  return '<path d="M'+x+' '+y+'L'+(x2-side*16)+' '+y2+'H'+x2+'" fill="none" stroke="white" stroke-width="3"/><path d="M'+x+' '+y+'L'+(x2-side*16)+' '+y2+'H'+x2+'" fill="none" stroke="#874715" stroke-width="1.1"/><text x="'+at+'" y="'+(y2+5)+'" text-anchor="'+align+'" stroke="#fff" stroke-width="4" paint-order="stroke" fill="#68350a" font-size="'+(w<600?13:16)+'" font-weight="600">'+name+'</text>'
 }
 function draw(){
  if(!view.isConnected||!stage.clientWidth||!stage.clientHeight)return
  renderer.clear();renderer.render(base,cam);renderer.render(mark,cam)
  if(esLote(id)){
   overlay.innerHTML=caption(lote.punto(),'Contacto',1,-52)
   return
  }
  let whole=tapa.visible&&cuerpo.visible&&tapa.position.distanceTo(cuerpo.position)<1
  overlay.innerHTML=(whole?caption(tapa,'Cápsula',-1,-29):caption(tapa,'Tapa',-1,-38)+caption(cuerpo,'Cuerpo',1,34))+caption(dose,'Dosis',1,-40)+caption(otraTapa,'Línea 2',1,-55)
 }
 function flag(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw()})}}
 function resize(){
  if(!view.isConnected)return
  let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
  let hh=Math.max(height,height*1.27*h/w)
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio||1));renderer.setSize(w,h,false)
  cam.top=hh/2;cam.bottom=-hh/2;cam.left=-hh*w/h/2;cam.right=-cam.left;cam.updateProjectionMatrix();flag()
 }
 new ResizeObserver(resize).observe(stage);controls.addEventListener('change',flag)
 function config(){
  corteGuia=false;corteMetal(false)
  if(esLote(id)){
   lote.libre();height=114;cam.zoom=1
   lote.encuadre(vec(0,43,-143),vec(-.72,1.48,-.56));resize();return
  }
  let r=102.75,h=37,angle=.45,e=z+.98; height=58
  if(z==1){
   if(id=='tolva'){height=157;h=139}
   if(id=='bloqueo'){height=87;h=80}
   if(id=='orienta'||id=='asiento'){h=52;height=60}
  }
  if(z===3){h=54;height=76}
  if([4,6,8].includes(z)){height=76;r=114;angle=.82;e=z+1.69}
  if(z==5){
   r=119;e=z+2;h=44;height=57
   if(id=='polvo'){r=R5;h=152;height=288}
   if(id=='comprime'){e=8;r=R5;h=98;height=200;angle=1.23}
  }
  if(z==7){h=40;height=70;e=5.48;angle=.3}
  if(id=='retira'){r=118;h=38;height=88}
  if(id=='estribo'){h=35;r=100;height=42;e=5.98;angle=.28}
  if(z==9){h=43;angle=.31;height=62;e=10.72}
  if(z==10||z==11){e=z+2.4;r=129;h=42;height=145;if(z==11)angle=1.25}
  if(z==12){height=98;h=36;e=13.48}
  if(id=='mapa'){h=17;height=319;angle=2.6;e=8}
  zoomCenter=id=='mapa'?vec(0,h,0):station(z,r,h)
  cam.position.copy(zoomCenter).addScaledVector(station(e,1,angle),400)
  cam.zoom=1;controls.target.copy(zoomCenter);controls.update()
  resize()
 }
 const lidEdges=new T.LineBasicMaterial({color:0x777c76,transparent:true,opacity:.13})
 const lidGlass=new T.MeshStandardMaterial({color:0xe7e9e8,transparent:true,opacity:.12,depthWrite:false})
 function showThroughLid(enabled){
  for(const part of active){
   if(part.userData.ref!='8-104-307-158')continue
   part.material=enabled?lidGlass:esLote(id)?lote.material(part.userData):white
   if(part.edge)part.edge.material=enabled?lidEdges:edge
  }
  flag()
 }
 function setup(s,kind){
  id=s[0];z=s[1];caseId=kind;active=[];stage.replaceChildren(view,overlay)
  lote.setup(id)
  renderer.setClearColor(esLote(id)?0xe8e9e7:0xffffff)
  for(let o of stageParts){
   let {est,mov,label,ref}=o.userData
   o.visible=id=='mapa'?est==14||['upper','lower'].includes(mov):est==z
   if(z==11&&mov=='salidaComun')o.visible=true
   if(esLote(id))o.visible=est==10||est==11
   if(mov=='opcional')o.visible=false
   if(id=='estribo')o.visible=ref=='8-104-308-177'
   if(id=='linea')o.visible=est==2&&['upper','lower','vac'].includes(mov)
   if(z==1&&['asiento','orienta','bloqueo'].includes(id)&&label=='Guías de clasificación')o.visible=false
   if(z==1&&['vacio','fallo'].includes(id)&&!['upper','lower','vac'].includes(mov))o.visible=false
   if(z==5&&['traspaso','sin5'].includes(id)&&!['upper','lower','gates','gate0','disk'].includes(mov)&&label!='Traspaso')o.visible=false
   if(z==5&&id=='comprime'&&!(mov=='disk'||mov=='gates'||mov=='gate0'||mov=='press'&&/^(Compresión|Traspaso)/.test(label)))o.visible=false
   if(z==5&&(id=='polvo'&&mov=='press'||/^(Accionamiento|Columnas)/.test(label)))o.visible=false
   // C155 dibuja un vástago en el alojamiento 9B que la lista no identifica. Se omite en el ciclo.
   if(label=='Vástago sin identificar')o.visible=false
   if(!o.visible)continue
   active.push(o)
   if(o.edge)o.edge.visible=!esLote(id)
   if(esLote(id)){o.material=lote.material(o.userData);continue}
   const ghost=id!='mapa'&&(/Depósito|Embudo|Cubierta|Bloque orientador|Almacén|Guía de salida|Poste de cierre|Perno de apriete del poste|Manguera de cables|Mando de apriete del cabezal|Desvío de cápsulas/.test(label)||z==5&&mov=='disk'||z==5&&id=='comprime'&&mov=='press')
   o.material=ghost?glass:mov&&!['upper','lower','torre','feed'].includes(mov)?motion:white
   if(!o.edge&&o.geometry.attributes.position.count<100000){
    o.edge=new T.LineSegments(new T.EdgesGeometry(o.geometry,35),edge);o.add(o.edge)
   }
   if(o.edge)o.edge.material=ghost?weak:edge
  }
  showThroughLid($('lid3').getAttribute('aria-pressed')=='true')
  config()
 }
 function salida3D(t){
  // Descarga calculada de una cápsula sola, con las fases del corte.
  const s=salidaFases,marcas=[[0,0],[s.toque,24],[s.libera,descarga.tope],[s.aterriza,175],[s.fin,430],[1,460]]
  const j=Math.max(1,marcas.findIndex(m=>t<=m[0])),[a,b]=[marcas[j-1],marcas[j]]
  const f=Math.min(descarga.frames,a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])),k=Math.floor(f)
  const fila=i=>descarga.sola.subarray(8*i,8*i+8),p=fila(k),q=fila(Math.min(k+1,descarga.frames)),e=f-k
  const v=i=>p[i]+(q[i]-p[i])*e,eje=(2-10.5)*Math.PI/6,arriba=vec(0,1,0)
  const giro=new T.Quaternion(p[4],p[5],p[6],p[7]).slerp(new T.Quaternion(q[4],q[5],q[6],q[7]),e)
  const axis=arriba.clone().applyQuaternion(giro).applyAxisAngle(arriba,eje)
  return {position:vec(v(1),v(2),v(3)).applyAxisAngle(arriba,eje).addScaledVector(axis,1.235),axis,subida:v(0)}
 }
 function rechazo7(t){
  // Rechazo calculado. ms guarda el instante de cada cuadro; el paso lo recorre a cámara lenta.
  const D=rechazo3D,marcas=[[0,0],[.2,20],[.58,175],[.95,D.fin],[1,D.ms[D.frames]]]
  const j=Math.max(1,marcas.findIndex(m=>t<=m[0])),[a,b]=[marcas[j-1],marcas[j]]
  const ms=a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])
  let k=D.ms.findIndex(x=>x>ms);k=k<1?D.frames-1:k-1
  const e=Math.min(1,(ms-D.ms[k])/(D.ms[k+1]-D.ms[k])),p=D.datos.subarray(22*k,22*k+22),q=D.datos.subarray(22*k+22,22*k+44)
  const v=i=>p[i]+(q[i]-p[i])*e,eje=-5*Math.PI/6,arriba=vec(0,1,0),giro=new T.Quaternion().setFromAxisAngle(arriba,eje)
  return {subida:v(0),capsulas:[0,1].map(n=>{
   const i=1+7*n
   return {fuera:v(i+1)<-2.8,position:vec(v(i),v(i+1),v(i+2)).applyAxisAngle(arriba,eje),
    giro:giro.clone().multiply(new T.Quaternion(...p.subarray(i+3,i+7)).slerp(new T.Quaternion(...q.subarray(i+3,i+7)),e))}
  })}
 }
 function update(t){
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},f=(a,b)=>smooth((t-a)/(b-a)),pulse=(a,b,c,d)=>f(a,b)-f(c,d)
  const failed=caseId==1,late=caseId==2
  if(esLote(id)){
   for(const o of [tapa,cuerpo,dose,otraTapa,otroCuerpo])o.visible=false
   const dy=lote.update(t)
   seccionar(t)
   for(const o of active){
    o.position.set(0,o.userData.mov==='lift'?dy:0,0);o.rotation.set(0,0,0)
   }
   flag();return
  }
  const ascenso=z==11?salida3D(t).subida:0
  const expulsa=z==7&&id=='retira'?rechazo7(t):null
  const lift=expulsa?expulsa.subida:z==7?rechazo3D.carrera*pulse(.26,.58,.73,.94):id=='cierra'||id=='falta'?12.59*pulse(.17,.53,.68,.96):z==11?ascenso:z==12?19*pulse(.16,.41,.72,.94):0
  const map=id=='mapa',at=map?Math.max(0,Math.min(1,(t-.23)/.62))*(failed?6:11):0,from=Math.floor(at),step=from+smooth((at-from-.47)/.53),portion=step-from
  const ring=desfaseInferior
  for(let o of active){
   let {est,mov,label}=o.userData
   o.position.set(0,0,0);o.rotation.set(0,0,0)
   if(map&&['upper','lower','torre'].includes(mov)){
    o.rotation.y=-step*Math.PI/6
    if(mov=='upper')o.position.y=(1-portion)*desfaseSuperior(est+from)+portion*desfaseSuperior(est+from+1)-desfaseSuperior(est)
    if(mov=='lower')o.position.copy(station(est+step,(1-portion)*ring(est+from)+portion*ring(est+from+1)-ring(est),0))
   }
   if(mov=='upper'&&z==9&&id=='alinea')o.position.copy(station(z,-20*(1-f(.18,.74)),0))
   if(mov=='upper'&&z==4)o.position.copy(station(z,ring(4)*(1-f(.15,.8)),0))
   if(mov=='lift'&&id!='estribo')o.position.y=lift
   if(mov=='mag')o.position.y=-3*pulse(.04,.29,.81,.99)
   if(mov=='slide')o.position.copy(station(z,-7*pulse(.1,.58,.8,.97),0))
   if(mov=='sense'&&z==3)o.position.y=-6*pulse(.13,.48,.7,.91)
   if(/^(disk|gate)/.test(mov)&&id=='comprime'){
    const u=Math.min(4.999,f(.04,.93)*5),j=Math.floor(u),a=(j+(j===4?0:smooth((u-j-.8)/.2)))*Math.PI/3
    girar5(o,a)
   }
   if(mov=='screw')girar5(o,t*12*Math.PI,-26.3)
   if(mov=='press'&&id=='comprime'&&label.startsWith('Compresión')){
    let j=+label.slice(-1)-1,u=Math.min(4.999,f(.04,.93)*5)-j
    o.position.y=-13*(smooth((u-.15)/.31)-smooth((u-.53)/.26))
   }
   if(mov=='press'&&id=='traspaso'&&label=='Traspaso')o.position.y=-17*pulse(.31,.54,.58,.76)
   if(mov=='gate0'&&id=='traspaso')o.position.copy(station(5,DES5*pulse(.12,.29,.76,.9),0))
  }
  let upperR=102.75,lowerR=upperR+ring(z),yc=42.6+desfaseSuperior(z),yb=39,ang=0
  if(z==1){
   yc=id=='tolva'?185-f(.1,.9)*91:id=='bloqueo'?94-38*f(.15,.67):id=='orienta'?56:id=='asiento'?56-13.4*f(.32,.86):42.6
   ang=id=='tolva'||id=='bloqueo'?Math.PI:id=='orienta'?Math.PI+Math.PI*.5*f(.13,.7):id=='asiento'?-Math.PI*.5*(1-f(.29,.63)):0
   yb=yc-(id=='vacio'?3.6*f(.25,.71):0)
  }
  if(z==4)upperR+=ring(4)*(1-f(.15,.8))
  if(failed){yb=yc;lowerR=upperR}
  if(z==9&&id=='alinea')upperR-=20*(1-f(.18,.74))
  if(id=='cierra')yb=Math.max(39,23.2+12.59*f(.17,.53)+6.81)
  if(id=='aspira')yc+=12*f(.3,.75)
  if(map){
   upperR=102.75;lowerR=upperR+(failed?0:(1-portion)*ring(1+from)+portion*ring(2+from))
   yc=42.6+(1-portion)*desfaseSuperior(1+from)+portion*desfaseSuperior(2+from)
   yb=failed||step>8?yc:39
  }
  let place=map?step+1:z
  tapa.position.copy(station(place,upperR,yc));cuerpo.position.copy(station(place,lowerR,yb))
  tapa.visible=id!='estribo'&&!(id=='sale'&&t>=salidaFases.fin)&&!(id=='aspira'&&t>.78)&&!(z>10&&!late)
  cuerpo.visible=tapa.visible&&!(late&&z>=9)
  for(let obj of [tapa,cuerpo])obj.quaternion.setFromAxisAngle(station(z+3,1,0),ang)
  dose.visible=id=='comprime'||id=='traspaso'
  if(expulsa)for(const [n,pareja] of [[tapa,cuerpo],[otraTapa,otroCuerpo]].entries())for(const o of pareja){
   const c=expulsa.capsulas[n];o.visible=!c.fuera;o.position.copy(c.position);o.quaternion.copy(c.giro)
  }
  if(id=='traspaso')dose.position.copy(station(5,122.91,50.9-14.4*f(.31,.54)))
  if(id=='comprime'){
   let u=Math.min(4.999,f(.04,.93)*5),j=Math.floor(u),theta=(j+1+(j===4?0:smooth((u-j-.8)/.2)))*Math.PI/3
   dose.position.set(R5-59.6*Math.cos(theta),50.9,59.6*Math.sin(theta))
  }
  if(!expulsa)otraTapa.visible=otroCuerpo.visible=id=='linea'||z==11&&t<salidaFases.fin
  if(id=='linea'){
   otraTapa.position.copy(station(2,97.25,60-17.4*f(.16,.51)))
   otroCuerpo.position.copy(otraTapa.position);otroCuerpo.position.y-=3.6*f(.53,.85)
   otraTapa.rotation.set(0,0,0);otroCuerpo.rotation.set(0,0,0)
  }
  if(z==11){
   const {position,axis}=salida3D(t)
   for(const o of [otraTapa,otroCuerpo]){
    o.position.copy(position)
    o.quaternion.setFromUnitVectors(vec(0,1,0),axis)
   }
  }
  if(id=='comprime'){tapa.visible=false;cuerpo.visible=false}
  if(map){
   if(!failed&&step>8.9||failed&&step>5.9){tapa.visible=false;cuerpo.visible=false}
   if(late&&step>7.95){cuerpo.visible=false;tapa.visible=step<10.9}
  }
  flag()
 }
 function corteMetal(on){
  for(const o of active){
   if(o.userData.mov=='lift'||o.material===lidGlass)continue
   if(on!==!!o.material.clippingPlanes?.length)o.material.clippingPlanes=on?[plano]:null
  }
 }
 function seccionar(t){
  // La sección es óptica. No se modifica la malla que limita el movimiento.
  const nivel=t*descarga.frames
  if(!corteGuia||nivel>72){corteMetal(false);return}
  plano.set(station(z,-1,0),(z===10?102.75:97.25)+.04+Math.max(0,nivel-45)*2)
  corteMetal(true)
 }
 function foco(choque,t){
  corteGuia=!choque;seccionar(t)
  if(choque)lote.centrarChoque();else lote.seguirCapsula()
  height=choque?25:40;cam.zoom=1;resize()
 }
 return {setup,update,config,foco,showThroughLid,zoom(factor){cam.zoom=Math.max(.5,Math.min(9,cam.zoom*factor));cam.updateProjectionMatrix();flag()}}
}
