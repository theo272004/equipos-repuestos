async function createCAD(){
 const [T,{OrbitControls},{GLTFLoader}]=await Promise.all([import('three'),import('orbit'),import('loader')])
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,500,-500,1,4000),ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),host=$('cad'),Vec=(x,y,z)=>new T.Vector3(x,y,z)
 ren.localClippingEnabled=true;host.append(ren.domElement);let orbit=new OrbitControls(cam,ren.domElement);orbit.enableDamping=false;orbit.minZoom=.25;orbit.maxZoom=14
 const plane=new T.Plane(Vec(-1,0,0),1000),model=await modeloCompartido(GLTFLoader)
 scene.add(model)
 const parts=[],normal=new T.MeshNormalMaterial({side:T.DoubleSide,flatShading:true,clippingPlanes:[plane]})
 model.traverse(o=>{if(o.isMesh){o.material=normal;parts.push(o);o.geometry.computeBoundingBox()}})
 let rt=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 let screen=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),shader=new T.ShaderMaterial({uniforms:{n:{value:rt.texture},d:{value:rt.depthTexture},px:{value:new T.Vector2()},ink:{value:new T.Vector3(.1,.105,.1)}},vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 st;uniform sampler2D n;uniform sampler2D d;uniform vec2 px;uniform vec3 ink;
 float stroke(vec2 off,vec3 v,float h){
 vec3 b=texture2D(n,st+off).rgb*2.-1.;float z=texture2D(d,st+off).r;
 return max(smoothstep(.19,.40,1.-dot(v,b)),smoothstep(.00056,.0021,abs(z-2.*h+texture2D(d,st-off).r)));}
 void main(){vec3 a=texture2D(n,st).rgb*2.-1.;float h=texture2D(d,st).r;
 if(h>.9999){
   vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
   float nearest=min(min(texture2D(d,st+dx).r,texture2D(d,st-dx).r),min(texture2D(d,st+dy).r,texture2D(d,st-dy).r));
   gl_FragColor=vec4(nearest<.9999?mix(vec3(1.),ink,.78):vec3(1.),1.);return;
 }
 float e=max(max(stroke(vec2(px.x,0.),a,h),stroke(vec2(0.,px.y),a,h)),max(stroke(vec2(-px.x,0.),a,h),stroke(vec2(0.,-px.y),a,h)));
 float value=.977+.023*dot(a,normalize(vec3(-.38,.8,.6)));
 gl_FragColor=vec4(mix(vec3(value),ink,e*.95),1.);}`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const hi=new T.MeshBasicMaterial({color:0xa86e31,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false,clippingPlanes:[plane]})
 let id=0,scale=1,last=0,clock=0,play=false,drawLater=true,cut=false,chosen='',localCenter,spread=0,dist=400,focus=null,pose=0
 function resize(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 const ratio=Math.min(2.25,Math.max(compareMode?2:1.55,devicePixelRatio),3060/w);ren.setPixelRatio(ratio);ren.setSize(w,h)
 rt.setSize(Math.floor(w*ratio),Math.floor(h*ratio));const lineSize=compareMode&&w>1000&&ratio>1.6?1.55:1
 shader.uniforms.px.value.set(lineSize/rt.width,lineSize/rt.height)
 const reg=compareMode?placeRef(w,h):null
 scale=reg?reg.k:Math.min(w/(dist*1.2),h/dist)
 const x=reg?reg.x:w/2,y=reg?reg.y:h/2
 cam.left=-x/scale;cam.right=(w-x)/scale;cam.top=y/scale;cam.bottom=(y-h)/scale

 cam.updateProjectionMatrix();drawLater=true}
 function angle(e){return (2-e)*Math.PI/6}
 const CENTRO_TORRETA=Vec(-4,0,45),EJE_Y=Vec(0,1,0),GIRO_MESA=new T.Quaternion().setFromAxisAngle(EJE_Y,5*Math.PI/12)
 function radial(e,r,h){return Vec(-Math.sin(angle(e))*r,h,-Math.cos(angle(e))*r)}
 function reset(isolated=''){
 id=zone;isolatedRef=isolated
 const clave=registros[isolated]?isolated:isolated?Object.keys(registros).find(k=>registros[k].ref==isolated):id==0?'M66':id==14?'C155':''
 refSpec=registros[clave]||null;pose=refSpec?.pose||0
 $('compare').hidden=!refSpec
 if(compareMode)endCompare()
 clock=0;$('name').textContent=titles[zone];$('next').textContent='Restablecer';$('controls').hidden=!!isolated;cut=false;chosen='';play=false;$('spread').value=0;spread=0;$('cycle').textContent='Reproducir';$('cut').textContent='Corte'
 let bound=new T.Box3()
 for(let o of parts){
 let u=o.userData,e=u.est
 o.visible=id==0||e==id||id==14&&['lower','upper'].includes(u.mov)||id==15&&e==0&&/Cabina|cabina|Cubierta|Montantes|tiradores|Protecciones/.test(u.label)||id==16&&e==0&&/Bastidor|Mesa/.test(u.label)||id==17&&e==0&&/Panel/.test(u.label)||id==19&&e==0&&/Armario/.test(u.label)||id==18&&[1,2].includes(e)&&/Zapata|Segmento/.test(u.label)
 if(id==11&&u.mov=='salidaComun')o.visible=true
 if(u.mov=='opcional')o.visible=(id==10||id==11)&&page=='C115'&&e==id
 if(isolated)o.visible=o.visible&&(refSpec?.ver?refSpec.ver(u):u.ref==(refSpec?.ref||isolated)); o.rotation.set(0,0,0);o.position.set(0,0,0)
 if(o.visible&&(isolated||!/^(Conducto de aspiración|Accionamiento)/.test(u.label)))bound.union(o.geometry.boundingBox)
 }
 localCenter=bound.getCenter(Vec(0,0,0));let size=bound.getSize(Vec(0,0,0))
 dist=Math.max(size.x*.94,size.z*.94,size.y,50)*1.35
 if(id==0){dist=1175;localCenter=Vec(0,118/Math.sqrt(1-.236**2),0)};if(id==14){dist=320;localCenter=Vec(0,46-(2730-2157.93419)/10.72124/Math.sqrt(1-.515439419**2),0)}
 if(isolated){dist=Math.max(10,Math.hypot(size.x,size.z)*.95,size.y*1.3)}
 let dir=id>0&&id<13?radial(id==7?8.08:id+1.15,1,id==5?.78:.52):Vec(1,Math.SQRT2*.236/Math.sqrt(1-.236**2),1)
 if(id==14)dir=radial(6+.037922404*6/Math.PI,1,.515439419/Math.sqrt(1-.515439419**2))
 if(refSpec?.sen){
  // Cámara de la lámina. El punto p de la posición (x, y, z) cae en el píxel uv.
  const {sen,p,uv,x,y,scale:k,est}=refSpec,cs=Math.sqrt(1-sen*sen)
  dir=radial(refSpec.az||11.99839495,1,sen/cs)
  const a=angle(est),q=Vec(Math.cos(a)*p[0]-Math.sin(a)*p[1],p[2],-Math.sin(a)*p[0]-Math.cos(a)*p[1])
  const hacia=dir.clone().normalize(),derecha=new T.Vector3(0,1,0).cross(hacia).normalize(),arriba=hacia.clone().cross(derecha)
  localCenter=q.addScaledVector(derecha,(x-uv[0])/k).addScaledVector(arriba,(uv[1]-y)/k)
  dist=Math.max(refSpec.w/k,refSpec.h/k)
 }
 orbit.target.copy(localCenter);cam.position.copy(localCenter).addScaledVector(dir,1100);cam.zoom=1;orbit.update();resize()
 }
 function frame(){
 const tint=compareMode==='mix'?Math.min(1,+$('mix').value/22):0
 shader.uniforms.ink.value.set(.1+tint*.56,.105+tint*.165,.1-tint*.075)
 let f=Math.sin(clock*Math.PI)**2,spread=+$('spread').value/100,zoomSpread=spread*(id==0?100:dist*.098)
 plane.constant=cut?localCenter.x:1200
 for(let o of parts){
  if(!o.visible)continue
  const u=o.userData,e=u.est,m=u.mov,k=u.label
  o.position.set(0,u.ex*zoomSpread,0);o.rotation.set(0,0,0)
  if(id==0&&e==0){
   if(k=='Protecciones transparentes'||k=='Marcos y tiradores'||k=='Montantes de cabina')o.position.y=spread*810
   if(k=='Cubierta superior')o.position.y=spread*920
   if(k=='Armario eléctrico lateral')o.position.x=-spread*235
   if(k=='Bastidor inferior')o.position.y=-spread*310
   if(k=='Panel de operador y brazo')o.position.x=spread*166
  }
  if(id==14&&['lower','upper','torre'].includes(m)){
   let step=clock*12,at=Math.floor(step),r=Math.max(0,Math.min(1,(step-at-.57)/.43));r=r*r*(3-2*r)
   o.rotation.y=-(at+r)*Math.PI/6
   if(m=='upper')o.position.y+=(1-r)*desfaseSuperior(e+at)+r*desfaseSuperior(e+at+1)-desfaseSuperior(e)
   if(m=='lower'){const ring=desfaseInferior
   o.position.add(radial(e+at+r,(1-r)*ring(e+at)+r*ring(e+at+1)-ring(e),0))}
  }
  if(m=='lift')o.position.y+=(e==7||e==9?pose:0)+f*({7:12.5-pose,9:12-pose,10:32,11:32,12:21}[e]||0)
  if(m=='sense')o.position.y-=4*f
  if(m=='mag')o.position.y-=3*f
  if(m=='vac')o.position.y+=1.4*f
  if(m=='slide')o.position.add(radial(e,-6*f,0))
  if(m=='press')o.position.y+=e==5?pose-f*(13+pose):-f*10
  if(m=='gate0')o.position.add(radial(5,(refSpec?.abierta||f)*DES5,0))
  if(m=='screw')girar5(o,clock*2*Math.PI,-26.3)
  if(/^(disk|gate)/.test(m))girar5(o,Math.max(0,(clock-.76)/.24)*Math.PI/3)
  if(m=='drive'){let a=clock*2*Math.PI;o.rotation.x=a;o.position.y+=70*(Math.cos(a)-1);o.position.z+=70*Math.sin(a)}
  // La mesa va a 45° de los ejes de la cabina. Dosificación atrás y salida de cápsulas al frente (plano 8-104-324-207 y C94).
  if(id==0&&e>0){o.position.applyAxisAngle(EJE_Y,5*Math.PI/12).add(CENTRO_TORRETA);o.quaternion.premultiply(GIRO_MESA)}
 }
 ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(null);ren.render(screen,qc)
 if(chosen){
  let vis=parts.filter(o=>o.visible)
  ren.autoClear=false
  for(let o of vis)o.material=normal
  normal.colorWrite=false;ren.render(scene,cam);normal.colorWrite=true
  for(let o of vis){o.visible=(o.userData.ref||o.userData.label)==chosen;o.material=hi}
  ren.render(scene,cam);for(let o of vis){o.visible=true;o.material=normal}ren.autoClear=true
 }
 drawLater=false
 }
 function loop(now){if(solid){if(play){clock=(clock+Math.min(now-last,100)/(id==14?24000:5500))%1;drawLater=true;if(!id||id==15||id==16||id==17||id==18||id==19)$('spread').value=100*Math.sin(Math.PI*clock)**2}if(drawLater)frame()}last=now;requestAnimationFrame(loop)}
 orbit.addEventListener('change',()=>drawLater=true)
 $('spread').oninput=()=>{drawLater=true}
 $('cycle').onclick=()=>{play=!play;$('cycle').textContent=play?'Pausar':'Reproducir'}
 $('cut').onclick=()=>{cut=!cut;drawLater=true;$('cut').textContent=cut?'Cerrar corte':'Corte'}
 let down,ray=new T.Raycaster()
 ren.domElement.onpointerdown=e=>down=[e.clientX,e.clientY]
 ren.domElement.onclick=e=>{if(compareMode)return;
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  ray.setFromCamera({x:e.offsetX/host.clientWidth*2-1,y:1-e.offsetY/host.clientHeight*2},cam)
  let h=ray.intersectObjects(parts,false).find(a=>a.object.visible&&plane.distanceToPoint(a.point)>=0)
  if(!h)return
  let u=h.object.userData
  if(id==0&&u.label=='Protecciones transparentes'){ $('spread').value=100;play=false;$('cycle').textContent='Reproducir';drawLater=true;return }
  chosen=u.ref||u.label;drawLater=true;play=false;$('cycle').textContent='Reproducir'
  let r=rows.find(a=>a[2]==u.ref&&pagesOf(a).includes(u.page))||rec(u.ref)
  if(r)piece(r,null,null,true)
  else{openPanel('Vista reconstruida');let e=section(u.page,'<h2>'+esc(u.label)+'</h2><p class="note">'+(u.ref?'OEM '+esc(u.ref)+' · Rotulado en la lámina. No figura en la lista de repuestos.<br>':'')+'Geometría pendiente de verificar</p>')
   if(u.est>0&&u.est!=zone)item(e,titles[u.est],'Aislar conjunto',async()=>{await jump(u.est,books[u.est][0]);await showCAD()})
   item(e,getk(u.page)||u.page,'Ver en la fuente original',()=>jump(u.est,u.page=='C121'?'C119':u.page))
   let g=byPage[u.page];if(g)item(e,'Piezas del grupo',g.id,()=>currentSet(g.name,rows.filter(a=>a[0]==g.key)))
  }
 }
 requestAnimationFrame(loop)
 return {resize,reset,orbit,repaint(){drawLater=true},isolate(k){reset(k)},clear(){chosen='';drawLater=true},highlight(key){if(!parts.some(o=>o.visible&&o.userData.ref==key))return;chosen=key;drawLater=true}}
}
// Registro de cámara. Coordenadas sobre los píxeles originales, sin deformar el plano.
// M66 se expresa a 3 px/pt y las dos láminas en su trama nativa.
const registros={
 M66:{width:1281,x:640,y:543,w:1281,h:1086,scale:1,page:'Manual · 66',label:'Máquina'},
 C155:{width:9357,x:2182.26,y:2730,w:2800,h:3050,scale:10.72124,page:'Catálogo · 155',label:'Torreta'},
 // Posición 7. La pose sube el estribo hasta donde lo dibuja cada lámina.
 C105:{img:'C105',width:6620,x:850,y:2110,w:1160,h:820,scale:21.4852213,est:7,sen:.267298626,p:[0,100,39.24],uv:[871.75,2239.83333],ref:'8-104-308-177',page:'Catálogo · 105',label:'Estribo'},
 E105:{img:'C105',width:6620,x:1700,y:2470,w:1760,h:2000,scale:21.4852213,est:7,sen:.267298626,p:[0,100,43.94],uv:[1228.45,2294.97],ref:'8-104-307-336',page:'Catálogo · 105',label:'Embudo'},
 M105:{img:'C105',width:6620,x:5480,y:880,w:820,h:680,scale:7.15598,est:7,sen:.57735027,p:[0,100,43.94],uv:[5345,865],pose:4.7,ver:u=>u.page=='C105',page:'Catálogo · 105',label:'Estación 7 montada'},
 M103:{img:'C103',width:6622,x:5290,y:1040,w:560,h:1060,scale:7.15598,est:7,sen:.57735027,p:[0,100,43.94],uv:[5170,819],pose:8.4,ver:u=>u.page=='C103',page:'Catálogo · 103',label:'Biela y manguera'},
 // Posición 5. Estas láminas miran la mesa desde el lado opuesto a C105 y C103. Los punzones bajan hasta la pose dibujada, dentro del disco.
 G92:{img:'C92',width:4677,x:3745,y:1190,w:1230,h:580,scale:4.29466,est:5,az:5.99839495,sen:.57735027,p:[0,182.51,119],uv:[3738.3,1133],pose:-13,ver:u=>u.page=='C92',page:'Catálogo · 92',label:'Guía de punzones'},
 B94:{img:'C94',width:4677,x:3605,y:1000,w:450,h:680,scale:4.29466,est:5,az:5.99839495,sen:.57735027,p:[0,182.51,119],uv:[3729,1141.9],pose:-13,ver:u=>u.page=='C94'||u.label=='Traspaso',page:'Catálogo · 94',label:'Campana de traspaso'},
 B96:{img:'C96',width:7015,x:5740,y:1910,w:640,h:860,scale:6.44154,est:5,az:5.99839495,sen:.57735027,p:[0,182.51,119],uv:[5546,1678.8],pose:-13,ver:u=>u.page=='C96'&&/ 3$/.test(u.label)||u.label=='Compresión 3',page:'Catálogo · 96',label:'Campana de compresión'},
 D191:{img:'C191',width:6620,x:5340,y:2050,w:760,h:540,scale:4.29466,est:5,az:5.99839495,sen:.57735027,p:[0,182.51,119],uv:[5341.25,1772.9],abierta:1,ver:u=>u.page=='C191'&&/^(disk|gate)/.test(u.mov),page:'Catálogo · 191',label:'Brida y correderas'},
 T79:{img:'C79',width:4677,x:3675,y:1385,w:1130,h:770,scale:4.29466,est:5,az:5.99839495,sen:.57735027,p:[0,182.51,119],uv:[3676.3,1136.3],ver:u=>u.page=='C80',page:'Catálogo · 79',label:'Cubierta del disco'},
 A42:{img:'C42',width:6622,x:5640,y:1340,w:1560,h:1400,scale:5.36833,est:5,az:5.99839495,sen:.57735027,p:[0,182.51,-5.8],uv:[5630,849],pose:-13,ver:u=>u.page=='C42',page:'Catálogo · 42',label:'Accionamiento de dosificación'},
 // Posición 9. C107 usa la mesa de C94. C109 se dibuja suelto y se ata a la esquina superior del cabezal.
 Q107:{img:'C107',width:9362,x:7250,y:3960,w:640,h:1430,scale:4.29466,est:9,az:5.99839495,sen:.57735027,p:[0,100,0],uv:[7328.6,3669.3],pose:18.7,ver:u=>u.page=='C107',page:'Catálogo · 107',label:'Estación de cierre'},
 Q109:{img:'C109',width:9362,x:8510,y:4050,w:800,h:1280,scale:10.73665,est:9,az:10.4367,sen:.415,p:[25.55,119.7,95.8],uv:[8407,3714],ver:u=>u.page=='C109',page:'Catálogo · 109',label:'Cabezal de sensores de cierre'}
}
let refSpec=null,compareMode='',isolatedRef='',magnify=1,offX=0,offY=0
function placeRef(w,h){
 const r=refSpec
 const s=Math.min((w-12)/r.w,(h-(compareMode=='pair'&&innerWidth<=740?93:103))/r.h)*magnify
 const k=Math.max(.001,s),x=w/2+offX,y=h/2+offY-4
 const v=$('refView'),im=$('reference')
 Object.assign(v.style,{width:r.w*k+'px',height:r.h*k+'px',left:x-r.w*k/2+'px',top:y-r.h*k/2+'px'})
 Object.assign(im.style,{width:r.width*k+'px',left:(r.w/2-r.x)*k+'px',top:(r.h/2-r.y)*k+'px'})
 return {k:k*r.scale,x,y}
}
function endCompare(){
 drags.clear()
 compareMode='';$('cad').classList.remove('pair');$('comparison').hidden=$('sheetRef').hidden=$('cmpTop').hidden=true;$('controls').hidden=!!isolatedRef
 $('compare').textContent='Comparar';cad.orbit.enabled=true;cad.resize()
 $('source').textContent='Modelo 3D  /  Geometría estimada · sin escala'
}
function blend(){
 const v=Number($('mix').value)
 cad.repaint()
 $('sheetRef').style.opacity=compareMode=='pair'?1:v/100
 $('mix').setAttribute('aria-valuetext',v+' % plano Bosch')
}
function arrange(pair){
 compareMode=pair?'pair':'mix';$('cad').classList.toggle('pair',pair)
 $('pair').textContent=pair?'Superponer':'En paralelo'
 $('mix').parentElement.hidden=pair;blend();cad.resize()
}
function zoomRegistration(n,x=0,y=0){
 const z=Math.min(7,Math.max(1,n))
 offX=z===1?0:x+(offX-x)*z/magnify;offY=z===1?0:y+(offY-y)*z/magnify
 magnify=z;$('fitRegistration').textContent=Math.round(z*100)+' %'
 $('minusRegistration').disabled=z<=1;$('plusRegistration').disabled=z>=7
 cad.resize()
}
$('minusRegistration').onclick=()=>zoomRegistration(magnify/1.45)
$('plusRegistration').onclick=()=>zoomRegistration(magnify*1.45)
$('fitRegistration').onclick=()=>zoomRegistration(1)
const drags=new Map()
const onSheet=e=>compareMode&&!e.target.closest('button,input,select,label,#comparison,#cmpTop')
stage.addEventListener('wheel',e=>{
 if(!onSheet(e))return
 e.preventDefault()
 const rect=$('cad').getBoundingClientRect()
 const pos=(p,v,s)=>((p-v)%s+s)%s-s/2
 zoomRegistration(magnify*Math.exp(-e.deltaY*.0016),pos(e.clientX,rect.left,rect.width),pos(e.clientY,rect.top,rect.height))
},{passive:false,capture:true})
stage.addEventListener('pointerdown',e=>{
 if(!onSheet(e))return
 stage.setPointerCapture(e.pointerId);drags.set(e.pointerId,[e.clientX,e.clientY])
})
stage.addEventListener('pointermove',e=>{
 if(!compareMode||!drags.has(e.pointerId))return
 const [x,y]=drags.get(e.pointerId),u=e.clientX,v=e.clientY
 if(drags.size===2){
  const [a,b]=[...drags.entries()].find(([k])=>k!==e.pointerId)[1]
  zoomRegistration(magnify*Math.hypot(u-a,v-b)/Math.max(1,Math.hypot(x-a,y-b)))
 }else if(magnify>1){
  const limit=(value,max)=>Math.min(max,Math.max(value,-max))
  offX=limit(offX+u-x,$('refView').offsetWidth/2);offY=limit(offY+v-y,$('refView').offsetHeight/2);cad.resize()
 }
 drags.set(e.pointerId,[u,v])
})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>drags.delete(e.pointerId))
$('mix').oninput=blend
$('pair').onclick=()=>arrange(compareMode!='pair')
$('compare').onclick=()=>{
 if(compareMode){endCompare();return}
 closePanel();let name=$('name').textContent
 cad.reset(isolatedRef);cad.orbit.enabled=false;$('name').textContent=name
 $('controls').hidden=true;$('comparison').hidden=$('sheetRef').hidden=$('cmpTop').hidden=false;$('compare').textContent='Cerrar comparación'
 const src=Object.keys(registros).find(k=>registros[k]===refSpec)
 $('cmpSelect').value=src
 $('reference').src=asset('recursos/'+(refSpec.img?refSpec.img+'.png':src+(src=='M66'?'.svg':'.png')))
 $('source').textContent=refSpec.page+'   /   Ajuste visual · geometría pendiente de verificar'
 if(isolatedRef)$('next').textContent='Montar'
 $('mix').value=50;offX=offY=0;magnify=1;arrange(false);zoomRegistration(1)
}
async function cotejar(code){
 const n=code=='C155'?14:registros[code].est||0
 guia.explore();await jump(n,registros[code].img||code,false);await showCAD()
 if(!solid)return
 if(registros[code].est){const q=registros[code];cad.isolate(code);$('name').textContent=q.label+(q.ref?' · '+q.ref:'')}
 $('compare').click()
}
$('cmpSelect').onchange=e=>cotejar(e.target.value)
$('homeCompare').onclick=()=>cotejar('M66')
let pending=false
function leaveCAD(){if(compareMode)endCompare();$('compare').hidden=true;solid=false;$('cad').hidden=$('controls').hidden=true;layer.hidden=false;$('three').innerHTML=cube+'3D';$('hint').hidden=false;$('loading').hidden=true;title();origin()}
async function showCAD(){
 if(pending||zone==20)return
 closePanel();clearLabels();tip('');solid=true;layer.hidden=true;$('cad').hidden=false;$('hint').hidden=$('reset').hidden=true
 $('loading').hidden=false;$('loading').textContent='Preparando el modelo…'
 try{
 pending=true;if(!cad)cad=await createCAD()
 if(!solid)return
 cad.reset();$('loading').hidden=true;$('controls').hidden=false;$('three').textContent='Volver al plano';$('source').textContent='Modelo 3D  /  Geometría estimada · sin escala';$('name').textContent=titles[zone];$('next').textContent='Restablecer';$('prev').hidden=false;$('trail').textContent='←  Plano Bosch'
 $('cycle').hidden=[4,6,8,15,16,17,19].includes(zone)
 }catch(e){console.error(e);leaveCAD();$('hint').textContent='El modelo requiere WebGL 2. Las láminas originales siguen disponibles.'}
 finally{pending=false}
}
$('three').onclick=()=>solid?leaveCAD():showCAD()
$('trail').onclick=()=>solid?leaveCAD():enter(zone>0&&zone<=12?14:0)
async function route(){
 const key=location.hash.slice(1).toLowerCase()
 stack=[]
 if(!key||key=='inicio'){guia.home();return}
 if(key=='roce'){guia.roce();return}
 if(key=='asb'){guia.asb();return}
 const direct={apertura:[0,5],llenado:[0,9],compresion:[0,10],traspaso:[0,11],descarte:[1,11],fallo:[1,5],faltante:[2,16],choques:[0,18],salida:[0,18],limpieza:[0,20]}
 if(Object.hasOwn(direct,key)){guia.start(...direct[key]);return}
 if(['conforme','rechazo','cierre'].includes(key)){guia.start(['conforme','rechazo','cierre'].indexOf(key));return}
 guia.explore()
 if(key=='torreta'){await jump(14,'M67',false);return}
 if(key=='inspeccion'){await jump(0,'M66',false);agenda();return}
 if(/^([1-9]|1[0-2])$/.test(key)){let z=Number(key);await jump(z,[4,6,8].includes(z)?books[z][1]:books[z][0],false);return}
 const comparar={comparar:'M66','comparar-torreta':'C155','comparar-estribo':'C105','comparar-embudo':'E105','comparar-estacion7':'M105','comparar-biela':'M103','comparar-guia':'G92','comparar-traspaso':'B94','comparar-compresion':'B96','comparar-correderas':'D191','comparar-cubierta':'T79','comparar-accionamiento':'A42','comparar-cierre':'Q107','comparar-cabezal':'Q109'}
 if(Object.hasOwn(comparar,key)){await cotejar(comparar[key]);return}
 let r=rows.find(r=>r[7].split(', ').includes(key)||r[2]==key)
 if(r){await piece(r);return}
 await jump(0,'M66',false)
}
window.addEventListener('hashchange',route)
await route();window.atlasReady=true
