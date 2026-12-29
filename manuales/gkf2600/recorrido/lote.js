// Marco de la canaleta C117. Un solo reloj para pasadores, cápsulas y contactos.
const impactoSalida=descarga.choques.find(e=>e[1]<9&&e[2]>=9&&e[5]>-190)
const esLote=id=>id==='sale'||id==='linea2'
function crearLote(T,base,cam,controls,vec){
 const grupo=new T.Group(),eje=(2-10.5)*Math.PI/6
 grupo.rotation.y=eje;base.add(grupo);grupo.visible=false
 const foco=impactoSalida
 const film=descarga.datos,q=new T.Quaternion(),bolas=[],sombras=[]
 let seguir=false,seleccion=0,anterior=vec(),duo=false,instante=0
 function lienzo(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  return canvas.getContext('2d')
 }
 // Paneles de luz de estudio que se reflejan en las superficies curvas.
 // Mapa de iluminación en coordenadas de cámara, calculado una sola vez.
 // Evita generar cubos de reflexión por GPU en los dispositivos móviles.
 function superficie(rgb,metal=false){
  const ctx=lienzo(192,192),img=ctx.createImageData(192,192)
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){
   const u=(x-95.5)/96,v=(95.5-y)/96,z=Math.sqrt(Math.max(0,1-u*u-v*v))
   const rx=2*u*z,ry=2*v*z,rz=2*z*z-1
   const luz=(a,b,w,h)=>Math.exp(-(((rx-a)/w)**6+((ry-b)/h)**6))*Math.max(0,rz+.45)
   const brillos=.6*luz(-.46,.52,.32,.085)+.56*luz(.64,.21,.074,.52)+.31*luz(-.81,.15,.048,.52)
   let k=metal?.83+.14*ry+.12*Math.sin(5*rx+rz*3)+.1*v:.71+.22*z+.15*v-.08*u
   const idx=(192*y+x)*4
   for(let j=0;j<3;j++)img.data[idx+j]=rgb[j]*k+255*(brillos*(metal?.77:.57)+.13*(1-z)**3)
   img.data[idx+3]=255
  }
  ctx.putImageData(img,0,0)
  const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace
  return new T.MeshMatcapMaterial({matcap:map,side:T.DoubleSide})
 }
 const pulido=superficie([181,186,185],true),cepillado=superficie([190,194,194],true),oscuro=superficie([122,130,132],true)
 // El desvío C159 es un bloque cerrado. Se deja translúcido para ver el giro.
 const desvio=superficie([181,186,185],true);desvio.transparent=true;desvio.opacity=.3;desvio.depthWrite=false
 const material=u=>u.label.startsWith('Desvío')?desvio:u.mov=='lift'?pulido:u.mov=='salidaComun'||u.label.startsWith('Guía')?cepillado:oscuro
 const brillo=superficie([250,244,228])
 const tapa=[superficie([63,70,70]),superficie([251,143,32])]
 const halo=lienzo(128,128),g=halo.createRadialGradient(64,64,1,64,64,64)
 g.addColorStop(0,'rgba(17,12,8,.96)');g.addColorStop(.56,'rgba(17,12,8,.55)');g.addColorStop(1,'rgba(17,12,8,0)')
 halo.fillStyle=g;halo.fillRect(0,0,128,128)
 const textura=new T.CanvasTexture(halo.canvas)
 // Perfil continuo con radio de la tapa, pequeño reborde y cuerpo de menor diámetro.
 function perfil(r,h,sign){
  const points=[]
  for(let j=0;j<=16;j++){
   const a=(1-j/16)*Math.PI/2
   points.push(new T.Vector2(r*Math.cos(a),sign*(h+r*Math.sin(a))))
  }
  points.push(new T.Vector2(r,-sign*.27),new T.Vector2(r-.025,-sign*.32),new T.Vector2(r-.08,-sign*.33),new T.Vector2(r-.26,-sign*.33))
  return new T.LatheGeometry(sign===1?points.reverse():points,40)
 }
 const superior=perfil(1.78,2.56,1),inferior=perfil(1.56,5.25,-1)
 const plano=new T.PlaneGeometry(1,1)
 for(let i=0;i<18;i++){
  const obj=new T.Group(),cap=new T.Mesh(superior,tapa[0]),body=new T.Mesh(inferior,brillo)
  cap.position.y=body.position.y=1.235;obj.add(cap,body);grupo.add(obj);bolas.push(obj)
  const sombra=new T.Mesh(plano,new T.MeshBasicMaterial({transparent:true,map:textura,depthWrite:false}))
  grupo.add(sombra);sombras.push(sombra)
 }
 const normal=vec(0,1,-pliegueSalida).normalize(),arriba=vec(0,1,0)
 function setup(id){
  seguir=false;grupo.visible=esLote(id)
  seleccion=id==='sale'?foco[1]:foco[2]
  bolas.forEach((b,i)=>b.children[0].material=tapa[i===seleccion?1:0])
 }
 function mundial(p){return p.clone().applyAxisAngle(arriba,eje)}
 function encuadre(p,dir){
  controls.target.copy(mundial(p))
  cam.position.copy(controls.target).addScaledVector(mundial(dir),360)
  controls.update()
 }
 function update(t){
  const f=Math.min(descarga.frames,Math.max(0,t*descarga.frames)),k=Math.floor(f),d=f-k
  instante=f
  const m=127*k,n=127*Math.min(k+1,descarga.frames)
  const lerp=j=>film[m+j]+(film[n+j]-film[m+j])*d
  bolas.forEach((b,i)=>{
   const j=1+i*7
   b.position.set(lerp(j),lerp(j+1),lerp(j+2))
   b.quaternion.fromArray(film,m+j+3).slerp(q.fromArray(film,n+j+3),d)
   const {x,y,z}=b.position,s=sombras[i],{ala,y:h}=fondoSalida(x,z),v=arriba.clone().applyQuaternion(b.quaternion)
   const dist=y-h-3.8*Math.abs(v.dot(normal))-1.72
   s.visible=ala>0&&z> -206&&dist<12
   if(s.visible){
    const eje=v.projectOnPlane(normal).normalize()
    s.position.set(x,h+.04,z)
    s.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(eje.clone().cross(normal),eje,normal))
    s.scale.set(6.8,14,1);s.material.opacity=.74*Math.exp(-Math.max(0,dist)*.35)*Math.min(1,ala/6,(206+z)/6)
   }
  })
  if(seguir){
   const p=objetivo()
   cam.position.add(p.clone().sub(anterior));controls.target.copy(p);anterior=p;controls.update()
  }
  return lerp(0)
 }
 function objetivo(){
  const p=bolas[seleccion].position.clone()
  if(duo){
   const delta=p.distanceTo(vec(...foco.slice(3,6)))
   p.lerp(vec(...foco.slice(3,6)),Math.max(0,1-delta/12))
  }
  if(p.z< -205){
   const k=Math.min(1,(-p.z-205)/12)
   p.lerp(vec(0,26,-205),k)
  }
  return mundial(p)
 }
 function seguirCapsula(){
  seguir=true;duo=false;anterior=objetivo();controls.target.copy(anterior)
  cam.position.copy(anterior).addScaledVector(mundial(vec(-.5,1.4,-.33)),350)
  controls.update()
 }
 function centrarChoque(){
  seguir=true;duo=true;anterior=objetivo()
  encuadre(vec(...foco.slice(3,6)),vec(.28,1.5,.13))
 }
 return {setup,update,material,encuadre,seguirCapsula,centrarChoque,
  punto(){return {visible:duo&&seguir&&Math.abs(instante-Math.ceil(foco[0]))<.45,position:mundial(vec(...foco.slice(3,6)))}},
  libre(){seguir=false}}
}
