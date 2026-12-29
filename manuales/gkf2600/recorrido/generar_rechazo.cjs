// Rechazo en la estación 7. node generar_rechazo.cjs aire.bin (de generar_aire.py)
// Node y @dimforge/rapier3d-compat 0.19.3. Unidades del modelo, 2,727 mm por unidad estimados.
// Hipótesis: carrera, reloj, caudal, masa y rozamiento. El arrastre usa la velocidad con la que
// una cápsula vacía cae en aire quieto (3,3 m/s, calculada con 0,1 g y su silueta).
const R=require('@dimforge/rapier3d-compat'),fs=require('fs')
const num=(k,v)=>Number(process.env[k]||v)
const data=fs.readFileSync('GKF2600.glb'),size=data.readUInt32LE(12),glb=JSON.parse(data.toString('utf8',20,size+20))
function array(i){
 const a=glb.accessors[i],v=glb.bufferViews[a.bufferView]
 return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType](data.buffer,data.byteOffset+28+size+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
const crudo=fs.readFileSync(process.argv[2]),A=new Float32Array(crudo.buffer.slice(crudo.byteOffset,crudo.byteOffset+crudo.length))
const [ax,ay,az,H,nx,ny,nz]=A,LIM=[nx,ny,nz],ORI=[ax,ay,az]
let K=1
function aire(p){ // interpolación trilineal
 const i=[],f=[]
 for(let d=0;d<3;d++){let x=(p[d]-ORI[d])/H-.5;x=Math.max(0,Math.min(LIM[d]-1.001,x));i[d]=Math.floor(x);f[d]=x-i[d]}
 const o=[0,0,0]
 for(let c=0;c<8;c++){
  let w=K,k=0
  for(let d=0;d<3;d++){const b=c>>d&1;w*=b?f[d]:1-f[d];k=k*LIM[d]+i[d]+b}
  for(let d=0;d<3;d++)o[d]+=w*A[7+3*k+d]
 }
 return o
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const g=3600,dt=1/9600,VT=num('VT',3.3)/2.727e-3,AXIAL=.22
const CARRERA=num('CARRERA',12.5),inicio=240,sube=num('SUBE',1300),espera=num('ESPERA',900),baja=1200,steps=num('PASOS',5800)
const alza=j=>j<inicio+sube+espera?CARRERA*smooth((j-inicio)/sube):CARRERA*(1-smooth((j-inicio-sube-espera)/baja))
const UNION=49.29,enteras=(process.env.ENTERAS||'4,11,15').split(',').map(Number)
function simular(caudal){
 K=caudal/200
 const w=new R.World({x:0,y:-g,z:0});w.timestep=dt;w.numSolverIterations=12;w.maxCcdSubsteps=4
 w.integrationParameters.contact_natural_frequency=num('RIGIDEZ',120)
 const c=Math.cos(-5*Math.PI/6),s=Math.sin(-5*Math.PI/6),fijo=w.createRigidBody(R.RigidBodyDesc.fixed()),nombre=new Map()
 const estribo=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
 for(const n of glb.nodes){
  const u=n.extras||{}
  if(u.est!==7||n.mesh==null)continue
  const sube=u.label==='Estribo de expulsión'
  if(!sube&&!['Embudo de aspiración','Cubierta del embudo','Segmento superior','Segmento inferior'].includes(u.label))continue
  for(const p of glb.meshes[n.mesh].primitives){
   const v=Float32Array.from(array(p.attributes.POSITION))
   for(let i=0;i<v.length;i+=3){const x=v[i],z=v[i+2];v[i]=c*x-s*z;v[i+2]=s*x+c*z}
   const col=w.createCollider(R.ColliderDesc.trimesh(v,Uint32Array.from(array(p.indices))).setContactSkin(.015).setFriction(.15).setRestitution(.2),sube?estribo:fijo)
   nombre.set(col.handle,u.label)
  }
 }
 const cuerpos=[]
 for(let i=0;i<18;i++){
  const x=(i%9-4)*5.5,z=i<9?-102.75:-97.25,todo=enteras.includes(i)
  // Escalón que retiene la tapa: existe en el segmento real, el GLB dibuja el taladro liso.
  for(let k=0;k<16;k++){
   const a=k*Math.PI/8,r=1.86
   nombre.set(w.createCollider(R.ColliderDesc.cuboid(.17,.1,.42).setTranslation(x+r*Math.cos(a),UNION-.33-.13,z+r*Math.sin(a)).setRotation({x:0,y:Math.sin(-a/2),z:0,w:Math.cos(-a/2)}).setFriction(.15),fijo).handle,'Escalón')
  }
  // El origen de cada cuerpo es la unión entre tapa y cuerpo.
  const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,UNION,z).setCcdEnabled(true))
  const pon=d=>nombre.set(w.createCollider(d.setContactSkin(.01).setFriction(.15).setRestitution(.25),b).handle,i)
  if(todo){
   const pts=[]
   for(let k=0;k<20;k++){const a=k*Math.PI/10;for(const [r,y] of [[1.78,-.33],[1.78,2.56],[1.6,3.34],[1.26,3.82],[.68,4.2],[.02,4.34]])pts.push(r*Math.cos(a),y,r*Math.sin(a))}
   pon(R.ColliderDesc.convexHull(new Float32Array(pts)))
   pon(R.ColliderDesc.capsule(2.6,1.56).setTranslation(0,-2.65,0))
  }else{ // Tapa hueca: pared y domo.
   for(let k=0;k<16;k++){
    const a=k*Math.PI/8,q={x:0,y:Math.sin(-a/2),z:0,w:Math.cos(-a/2)}
    pon(R.ColliderDesc.cuboid(.08,1.445,.335).setTranslation(1.69*Math.cos(a),1.115,1.69*Math.sin(a)).setRotation(q))
    pon(R.ColliderDesc.cuboid(.08,.6,.3).setTranslation(1.4*Math.cos(a),3.1,1.4*Math.sin(a)).setRotation({x:q.y*Math.sin(.3),y:q.y*Math.cos(.3),z:q.w*Math.sin(.3),w:q.w*Math.cos(.3)}))
   }
   pon(R.ColliderDesc.cylinder(.1,1.15).setTranslation(0,4.1,0))
  }
  b.recomputeMassPropertiesFromColliders()
  cuerpos.push(b)
 }
 const poses=[],tiempos=[],salen=new Map();let frames=0
 const fila=j=>{
  tiempos.push(+(j*dt*1000).toFixed(3));frames++
  poses.push(alza(j));for(const i of enteras){const b=cuerpos[i],t=b.translation(),q=b.rotation();poses.push(t.x,t.y,t.z,q.x,q.y,q.z,q.w)}
 }
 const largo=[0,.5,1,1.5,2,2.5,3]
 for(let j=0;j<=steps;j++){
  if(j){
   estribo.setNextKinematicTranslation({x:0,y:alza(j),z:0})
   cuerpos.forEach((b,i)=>{
    if(salen.has(i))return
    const e=enteras.includes(i),t=b.translation(),q=b.rotation(),v=b.linvel(),o=b.angvel(),m=b.mass(),cm=b.worldCom()
    const eje=[2*(q.x*q.y-q.w*q.z),1-2*(q.x*q.x+q.z*q.z),2*(q.y*q.z+q.w*q.x)]
    b.resetForces(false);b.resetTorques(false)
    for(const k of largo){
     const y=e?-6.4+k/3*10.3:k/3*3.9,p=[t.x+eje[0]*y,t.y+eje[1]*y,t.z+eje[2]*y]
     // Dentro del taladro la pared protege del flujo.
     if(p[1]<52.7&&p[1]>41.3&&p[2]>-106.5)continue
     const r=[p[0]-cm.x,p[1]-cm.y,p[2]-cm.z],u=aire(p)
     const d=[u[0]-v.x-(o.y*r[2]-o.z*r[1]),u[1]-v.y-(o.z*r[0]-o.x*r[2]),u[2]-v.z-(o.x*r[1]-o.y*r[0])]
     const l=d[0]*eje[0]+d[1]*eje[1]+d[2]*eje[2],n=d.map((x,k)=>x-l*eje[k]),mod=Math.hypot(...n)
     // La tapa sola pesa cerca del 40 % y ofrece cerca del 40 % de la silueta: misma relación.
     const F=n.map((x,k)=>m*g/VT**2*(mod*x+AXIAL*Math.abs(l)*l*eje[k])/7)
     b.addForceAtPoint({x:F[0],y:F[1],z:F[2]},{x:p[0],y:p[1],z:p[2]},true)
    }
    if(t.y<-3&&t.z<-150){salen.set(i,j);b.setBodyType(R.RigidBodyType.Fixed,false)}
   })
   w.step()
  }
  // Más fotogramas mientras vuela la cápsula. tiempos guarda el instante real de cada uno.
  if(j%(j<560||j>3000?40:8)===0)fila(j)
 }
 // Las tapas correctas deben quedarse: se guarda su mayor desplazamiento y se dibujan quietas.
 const mueve=Math.max(...cuerpos.map((b,i)=>{const t=b.translation();return enteras.includes(i)?0:Math.hypot(t.x-(i%9-4)*5.5,t.y-UNION,t.z+(i<9?102.75:97.25))}))
 console.log(caudal,'m³/h · salen',[...salen.keys()],'· tapas, desplazamiento máximo',mueve.toFixed(3))
 for(const i of enteras)if(!salen.has(i)){const t=cuerpos[i].translation();console.log('  queda',i,t.x.toFixed(1),t.y.toFixed(1),t.z.toFixed(1))}
 w.free()
 return {salida:+(1000*dt*Math.max(0,...[...salen].filter(([i])=>i!==enteras[2]).map(x=>x[1]))).toFixed(2),salen:[...salen.keys()],mueve,frames,tiempos,datos:'new Float32Array(Uint8Array.from(atob("'+Buffer.from(Float32Array.from(poses).buffer).toString('base64')+'"),c=>c.charCodeAt(0)).buffer)'}
}
// Un proceso por caudal. Con 250 m³/h o menos queda alguna cápsula: 300 es un valor elegido
// para que salgan las tres, no una medida de la aspiradora.
const CASOS=[150,200,250,300,400],os=require('os'),path=require('path'),{spawn}=require('child_process')
async function run(){
 await R.init()
 if(process.env.CAUDAL){const r=simular(num('CAUDAL'));if(process.env.DESTINO)fs.writeFileSync(process.env.DESTINO,JSON.stringify(r));return}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gkf-')),r={}
 await Promise.all(CASOS.map(q=>new Promise((ok,mal)=>spawn(process.execPath,[__filename,process.argv[2]],{stdio:'inherit',env:{...process.env,CAUDAL:q,DESTINO:path.join(dir,q+'.json')}}).on('exit',c=>c?mal(Error('caudal '+q)):ok()))))
 for(const q of CASOS)r[q]=JSON.parse(fs.readFileSync(path.join(dir,q+'.json')))
 fs.rmSync(dir,{recursive:true})
 const a=r[300],b=r[150]
 if(a.salen.length!==enteras.length||CASOS.some(q=>r[q].mueve>.35))throw Error('Revisar el rechazo')
 // Cada fila: elevación del estribo y siete datos por cápsula entera. ms es el instante real.
 fs.writeFileSync('dinamica7.js','// Generado por generar_rechazo.cjs\nconst rechazo3D={frames:'+(a.frames-1)+',carrera:'+CARRERA+',enteras:'+JSON.stringify(enteras)+',salen:'+JSON.stringify(Object.fromEntries(CASOS.map(q=>[q,r[q].salen.length])))+',fin:'+a.salida+',ms:'+JSON.stringify(a.tiempos)+',datos:'+a.datos+',baja:'+b.datos+'}\n')
}
run().catch(e=>{console.error(e);process.exitCode=1})
