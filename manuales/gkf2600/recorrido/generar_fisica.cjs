// Ejecutar con Node y @dimforge/rapier3d-compat 0.19.3. No se necesita WASM en el visor.
// Unidades relativas del modelo. Gravedad, impulso de entrada, fricción, restitución
// y reloj son hipótesis de visualización. No representan consignas ni ensayos OEM.
const R=require('@dimforge/rapier3d-compat'),fs=require('fs')
const data=fs.readFileSync('GKF2600.glb'),size=data.readUInt32LE(12)
const glb=JSON.parse(data.toString('utf8',20,size+20))
function array(i){
 const a=glb.accessors[i],v=glb.bufferViews[a.bufferView]
 if(v.byteStride)throw Error('Se requiere acceso contiguo')
 return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType](data.buffer,data.byteOffset+28+size+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
const a=(2-10.5)*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const dt=1/9600,skip=20,steps=7100,start=1440
const tip=t=>58-32*smooth(t/.115)
async function run(){
 await R.init()
 const world=new R.World({x:0,y:-3600,z:0})
 world.timestep=dt;world.numSolverIterations=12;world.maxCcdSubsteps=4
 const names=new Map(),wall=world.createRigidBody(R.RigidBodyDesc.fixed())
 for(const node of glb.nodes){
  const u=node.extras||{}
  if(![10,11].includes(u.est)||node.mesh==null||['lift','opcional'].includes(u.mov)||u.label=='Vástago sin identificar')continue
  if(node.matrix||node.translation||node.rotation||node.scale)throw Error('Transformación local pendiente')
  for(const p of glb.meshes[node.mesh].primitives){
   const v=Float32Array.from(array(p.attributes.POSITION))
   for(let i=0;i<v.length;i+=3){
    const x=v[i],z=v[i+2];v[i]=c*x-s*z;v[i+2]=s*x+c*z
   }
   const col=world.createCollider(R.ColliderDesc.trimesh(v,Uint32Array.from(array(p.indices))).setContactSkin(.018).setFriction(.14).setRestitution(.18),wall)
   names.set(col.handle,u.label)
  }
 }
 const balls=[],pins=[],poses=[],hits=[],passed=new Set(),floor=new Set()
 for(let i=0;i<18;i++){
  const r=i<9?102.75:97.25,d=i<9?Math.PI/12:-Math.PI/12,dx=(i%9-4)*5.5
  const x=Math.cos(d)*dx-Math.sin(d)*r,z=-Math.cos(d)*r-Math.sin(d)*dx
  const pin=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(x,30,z))
  names.set(world.createCollider(R.ColliderDesc.cylinder(28,1.28),pin).handle,'Expulsor')
  pins.push(pin)
  const b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,63.575,z)
   .setLinvel(-x*2.95+10*Math.sin(i*13),12+6*Math.cos(i*9),-(112+z)/.061)
   .setAngvel({x:-25,y:0,z:x*.12}).setCcdEnabled(true).setAngularDamping(1.35))
  // Centro local a 1,235 por debajo de la unión. Dos envolventes solidarias.
  for(const [y0,y1,radius] of [[1.235,3.795,1.78],[-4.015,1.235,1.56]]){
   let col=world.createCollider(R.ColliderDesc.capsule((y1-y0)/2,radius).setTranslation(0,(y1+y0)/2,0)
    .setContactSkin(.012).setFriction(.13).setRestitution(.28).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),b)
   names.set(col.handle,i)
  }
  balls.push(b)
 }
 const events=new R.EventQueue(true),previous=new Map()
 for(let j=-start;j<=steps;j++){
  const t=j*dt
  if(j>0){
   for(const pin of pins)pin.setNextKinematicTranslation({...pin.translation(),y:tip(t)-28})
   world.step(events)
   events.drainCollisionEvents((h,g,on)=>{
    if(!on)return
    let l=names.get(h),r=names.get(g)
    if(typeof l!='number')[l,r]=[r,l]
    if(typeof r!='number'){
     if(r.startsWith('Canaleta'))floor.add(l)
     return
    }
    if(l>r)[l,r]=[r,l]
    const key=l*18+r
    if((previous.get(key)??-1000)>j-240)return
    world.contactPair(world.getCollider(h),world.getCollider(g),m=>{
     for(let k=0;k<m.numSolverContacts();k++){
      const {x,y,z}=m.solverContactPoint(k)
      if(m.contactImpulse(0)>0){
       hits.push([(j+start)/skip,l,r,+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+m.contactImpulse(0).toFixed(1)])
       previous.set(key,j);break
      }
     }
    })
   })
  }
  if(j%skip!==0)continue
  const push=(...n)=>poses.push(...n)
  const lift=j<0?26+9.79*smooth((j+start)/480)+22.21*smooth((j+start-480)/960):tip(t)
  push(lift-26)
  balls.forEach((b,i)=>{
   const {x,y,z}=b.translation(),q=b.rotation()
   if(z< -212)passed.add(i)
   push(x,j<0?Math.max(41.365,lift+5.575):y,z,q.x,q.y,q.z,q.w)
   if(j===steps)console.log(i,x.toFixed(1),y.toFixed(1),z.toFixed(1))
  })
 }
 console.log('salidas',passed.size,'apoyos',floor.size,'choques',hits.length,hits.sort((a,b)=>b[6]-a[6]).slice(0,4))
 if(passed.size!==18||floor.size!==18||!hits.some(h=>h[1]<9&&h[2]>=9))throw Error('Revisar la descarga')
 const encoded=Buffer.from(Float32Array.from(poses).buffer).toString('base64')
 fs.writeFileSync('dinamica.js','// Generado por generar_fisica.cjs\nconst descarga={frames:'+((steps+start)/skip)+',choques:'+JSON.stringify(hits)+',datos:new Float32Array(Uint8Array.from(atob("'+encoded+'"),c=>c.charCodeAt(0)).buffer)}\n')
 events.free();world.free()
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
