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
 if(h>.9999){gl_FragColor=vec4(1.);return;}
 float e=max(max(stroke(vec2(px.x,0.),a,h),stroke(vec2(0.,px.y),a,h)),max(stroke(vec2(-px.x,0.),a,h),stroke(vec2(0.,-px.y),a,h)));
 float value=.977+.023*dot(a,normalize(vec3(-.38,.8,.6)));
 gl_FragColor=vec4(mix(vec3(value),ink,e*.95),1.);}`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const hi=new T.MeshBasicMaterial({color:0xa86e31,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false,clippingPlanes:[plane]})
 let id=0,scale=1,last=0,clock=0,play=false,drawLater=true,cut=false,chosen='',localCenter,spread=0,dist=400,focus=null
 function resize(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 if(compareMode)placeRef(w,h);const ratio=Math.min(2,Math.max(1.3,devicePixelRatio),2400/w);ren.setPixelRatio(ratio);ren.setSize(w,h)
 rt.setSize(Math.floor(w*ratio),Math.floor(h*ratio));shader.uniforms.px.value.set(1/rt.width,1/rt.height)
 scale=Math.min(w/(dist*1.2),h/dist)
 cam.right=w/(scale*2);cam.left=-cam.right;cam.top=h/(scale*2);cam.bottom=-cam.top;cam.updateProjectionMatrix();drawLater=true}
 function angle(e){return (2-e)*Math.PI/6}
 function radial(e,r,h){return Vec(-Math.sin(angle(e))*r,h,-Math.cos(angle(e))*r)}
 function reset(isolated=''){
 id=zone;isolatedRef=isolated
 refSpec=isolated=='8-104-308-177'?['C105',54.9,150.55,68,25,1.17]:isolated?null:id==0?['M66',241,211,500,424,1.09]:id==14?['C155',99,122.5,149,162,1.05]:null
 $('compare').hidden=!refSpec
 if(compareMode)endCompare()
 clock=0;$('name').textContent=titles[zone];$('next').textContent='Restablecer';$('controls').hidden=!!isolated;cut=false;chosen='';play=false;$('spread').value=0;spread=0;$('cycle').textContent='Reproducir';$('cut').textContent='Corte'
 let bound=new T.Box3()
 for(let o of parts){
 let u=o.userData,e=u.est
 o.visible=id==0||e==id||id==14&&['lower','upper'].includes(u.mov)||id==15&&e==0&&/Cabina|cabina|Cubierta|Montantes|tiradores|Protecciones/.test(u.label)||id==16&&e==0&&/Bastidor|Mesa/.test(u.label)||id==17&&e==0&&/Panel/.test(u.label)||id==19&&e==0&&/Armario/.test(u.label)||id==18&&[1,2].includes(e)&&/Zapata|Segmento/.test(u.label)
 if(isolated)o.visible=o.visible&&u.ref==isolated; o.rotation.set(0,0,0);o.position.set(0,0,0)
 if(o.visible)bound.union(o.geometry.boundingBox)
 }
 localCenter=bound.getCenter(Vec(0,0,0));let size=bound.getSize(Vec(0,0,0))
 dist=Math.max(size.x*.94,size.z*.94,size.y,50)*1.35
 if(id==0){dist=1130;localCenter=Vec(0,95,0)};if(id==14){dist=324;localCenter=Vec(0,-20,0)}
 if(isolated){dist=Math.max(10,Math.hypot(size.x,size.z)*.95,size.y*1.3);if(isolated=='8-104-308-177')dist=38}
 let dir=id>0&&id<13?radial(id==7?8.08:id+1.15,1,id==5?.78:.52):Vec(1,.365,1)
 if(id==14)dir=radial(6,1,.59);if(isolated=='8-104-308-177')dir=radial(5.98,1,.265)
 orbit.target.copy(localCenter);cam.position.copy(localCenter).addScaledVector(dir,1100);cam.zoom=1;orbit.update();resize()
 }
 function frame(){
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
   if(m=='lower'){const ring=v=>((v-1)%12+1>=4&&(v-1)%12+1<=8)?24:0
   o.position.add(radial(e+at+r,(1-r)*ring(e+at)+r*ring(e+at+1)-ring(e),0))}
  }
  if(m=='lift')o.position.y+=f*({7:20,9:12,10:28,11:28,12:21}[e]||0)
  if(m=='sense')o.position.y-=4*f
  if(m=='mag')o.position.y-=3*f
  if(m=='vac')o.position.y+=1.4*f
  if(m=='slide')o.position.add(radial(e,-6*f,0))
  if(m=='press')o.position.y-=f*10
  if(m=='gates')o.position.z+=f*4
  if(m=='screw'||m=='disk'){let a=m=='screw'?clock*2*Math.PI:Math.max(0,(clock-.76)/.24)*Math.PI/3;o.rotation.y=a;o.position.x+=172*(1-Math.cos(a));o.position.z+=172*Math.sin(a)}
  if(m=='drive'){let a=clock*2*Math.PI;o.rotation.x=a;o.position.y+=70*(Math.cos(a)-1);o.position.z+=70*Math.sin(a)}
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
  else{openPanel('Vista reconstruida');let e=section(u.page,'<h2>'+esc(u.label)+'</h2><p class="note">Geometría pendiente de verificar</p>')
   if(u.est>0&&u.est!=zone)item(e,titles[u.est],'Aislar conjunto',async()=>{await jump(u.est,books[u.est][0]);await showCAD()})
   item(e,getk(u.page)||u.page,'Ver en la fuente original',()=>jump(u.est,u.page=='C121'?'C119':u.page))
   let g=byPage[u.page];if(g)item(e,'Piezas del grupo',g.id,()=>currentSet(g.name,rows.filter(a=>a[0]==g.key)))
  }
 }
 requestAnimationFrame(loop)
 return {resize,reset,orbit,isolate(k){reset(k)},clear(){chosen='';drawLater=true},highlight(key){if(!parts.some(o=>o.visible&&o.userData.ref==key))return;chosen=key;drawLater=true}}
}
let refSpec=null,compareMode='',isolatedRef=''
function placeRef(w,h){
 if(!refSpec)return
 const [src,x,y,rw,rh,ratio]=refSpec,originalW=src[0]=='C'?430:500
 let s=Math.min(w/1.2,h)*ratio/rw
 if(src=='M66')s=Math.min(w/1.2,h)*.915/424
 if(src=='C155')s=Math.min(w/1.2,h)*1.05/rh
 const v=$('refView'),im=$('reference')
 Object.assign(v.style,{width:rw*s+'px',height:rh*s+'px',left:(w-rw*s)/2+'px',top:(h-rh*s)/2+'px'})
 Object.assign(im.style,{width:originalW*s+'px',left:(rw/2-x)*s+'px',top:(rh/2-y)*s+'px'})
}
function endCompare(){
 compareMode='';$('cad').classList.remove('pair');$('comparison').hidden=$('sheetRef').hidden=true;$('controls').hidden=!!isolatedRef
 $('compare').textContent='Comparar';cad.orbit.enabled=true;cad.resize()
 $('source').textContent='Modelo 3D  /  Geometría estimada · sin escala'
}
function arrange(pair){
 compareMode=pair?'pair':'mix';$('cad').classList.toggle('pair',pair)
 $('sheetRef').style.opacity=pair?1:$('mix').value/100
 $('pair').textContent=pair?'Superponer':'En paralelo'
 $('mix').parentElement.hidden=pair;cad.resize()
}
$('mix').oninput=()=>arrange(false)
$('pair').onclick=()=>arrange(compareMode!='pair')
$('compare').onclick=()=>{
 if(compareMode){endCompare();return}
 closePanel();let name=$('name').textContent
 cad.reset(isolatedRef);cad.orbit.enabled=false;$('name').textContent=name
 $('controls').hidden=true;$('comparison').hidden=$('sheetRef').hidden=false;$('compare').textContent='Cerrar comparación'
 let src=refSpec[0];$('reference').src=asset('recursos/'+src+(src[0]=='M'?'.svg':'.png'))
 $('source').textContent=(src[0]=='M'?'Manual':'Catálogo')+' PDF '+src.slice(1)+' / Comparación visual · sin escala'
 if(isolatedRef)$('next').textContent='Montar'
 $('mix').value=48;arrange(true)
}
let pending=false
function leaveCAD(){if(compareMode)endCompare();$('compare').hidden=true;solid=false;$('cad').hidden=$('controls').hidden=true;layer.hidden=false;$('three').innerHTML=cube+'3D';$('hint').hidden=false;$('loading').hidden=true;title();origin()}
async function showCAD(){
 if(pending||zone==20)return
 closePanel();clearLabels();tip('');solid=true;layer.hidden=true;$('cad').hidden=false;$('hint').hidden=$('reset').hidden=true
 $('loading').hidden=false;$('loading').textContent='Preparando el modelo…'
 try{
 pending=true;if(!cad)cad=await createCAD()
 if(!solid)return
 cad.reset();$('loading').hidden=true;$('controls').hidden=false;$('three').textContent='Plano';$('source').textContent='Modelo 3D  /  Geometría estimada · sin escala';$('name').textContent=titles[zone];$('next').textContent='Restablecer';$('prev').hidden=false;$('trail').textContent='←  Plano Bosch'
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
 if(key=='asb'){guia.asb();return}
 const direct={apertura:[0,5],llenado:[0,9],compresion:[0,10],traspaso:[0,11],descarte:[1,11],fallo:[1,5],faltante:[2,16],salida:[0,18],limpieza:[0,20]}
 if(Object.hasOwn(direct,key)){guia.start(...direct[key]);return}
 if(['conforme','rechazo','cierre'].includes(key)){guia.start(['conforme','rechazo','cierre'].indexOf(key));return}
 guia.explore()
 if(key=='torreta'){await jump(14,'M67',false);return}
 if(key=='inspeccion'){await jump(0,'M66',false);agenda();return}
 if(/^([1-9]|1[0-2])$/.test(key)){let z=Number(key);await jump(z,[4,6,8].includes(z)?books[z][1]:books[z][0],false);return}
 if(key=='comparar'){await jump(0,'M66',false);await showCAD();if(solid)$('compare').click();return}
 let r=rows.find(r=>r[7].split(', ').includes(key)||r[2]==key)
 if(r){await piece(r);return}
 await jump(0,'M66',false)
}
window.addEventListener('hashchange',route)
await route();window.atlasReady=true
